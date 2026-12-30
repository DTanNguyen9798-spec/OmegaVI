// Chi ban DEV (dev/phong.js, dev/cansoi.js): hai nguoi that nao khong duoc ngoi chung ban o phong choi chung, de khong bat tay an chip cua nguoi thu ba.
// Chi XEP KHAC BAN: khong tru chip, khong khoa, khong bao cho nguoi choi biet vi sao hay vi ai. Nguoi choi that bi trung (chung nha, chung may) van choi binh thuong o ban khac.
// Ba dau hieu:
//   - Cung thiet bi: cookie may dang gui, hay dau may trong 30 ngay qua (dtk_dau cua datk.js, chi la ma bam).
//   - Cung dia chi mang luc ngoi vao (IPv6 gop /64). Bo qua loopback: ban DEV chay tren may nay thi ai cung mot dia chi.
//   - Cap da bi bo do nhuong nhau danh dau (pb_cap, dev/cansoi.js ghi). Tu het sau 30 ngay khong co van moi bi do.
// Danh doi: 4G (nha mang cho nhieu thue bao chung mot dia chi) hay wifi quan thi nguoi la cung bi tach ban. Ban dat sau duong ham hay proxy ma khong bat PROXY=1 thi
// ai cung mang dia chi cua proxy (loopback la bo qua): dau dia chi mang mat tac dung, chi con dau thiet bi va cap bi do.
// Con lach duoc: hai may, hai mang khac nhau va chua bi do; xoa cookie roi dang nhap lai (thanh may moi); nhom ba bon nguoi ma khong cap nao co dau hieu.
const { mang, tuMayNay } = require('../phongthu.js'), XM = require('../xacminhkm.js');
const CAP_GIU = 30 * 864e5;

function taoBang(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS pb_cap(a INTEGER NOT NULL, b INTEGER NOT NULL, luc INTEGER NOT NULL, PRIMARY KEY(a, b)) WITHOUT ROWID;
    CREATE TRIGGER IF NOT EXISTS pb_cap_andanh AFTER UPDATE OF name ON players WHEN NEW.locked = 1 AND NEW.name LIKE 'da\\_xoa\\_%' ESCAPE '\\' BEGIN DELETE FROM pb_cap WHERE a = NEW.id OR b = NEW.id; END;
    CREATE TRIGGER IF NOT EXISTS pb_cap_xoatk AFTER DELETE ON players BEGIN DELETE FROM pb_cap WHERE a = OLD.id OR b = OLD.id; END;`);
}
// luc: gio van moi nhat cua dau hieu
const ghiCap = (q, a, b, luc) => q('INSERT INTO pb_cap VALUES(?, ?, ?) ON CONFLICT DO UPDATE SET luc = max(luc, excluded.luc)').run(Math.min(a, b), Math.max(a, b), luc);

// Dau cua mot yeu cau vao ban; chi nam trong bo nho cung cho ngoi
const dauVet = c => ({ may: (c.req && XM.docMay(c.req)) || null, mang: c.ip && !tuMayNay(c.ip) ? mang(c.ip) : null });

// x, y: { pid, dau }
function khongChung({ q, khoa }, x, y, luc) {
  if (x.pid === y.pid) return false;
  if (x.dau?.mang && x.dau.mang === y.dau?.mang) return true;
  if (q('SELECT 1 FROM pb_cap WHERE a = ? AND b = ? AND luc > ?').get(Math.min(x.pid, y.pid), Math.max(x.pid, y.pid), luc - CAP_GIU)) return true;
  const coDau = !!q("SELECT 1 FROM sqlite_master WHERE name = 'dtk_dau'").get();
  const may = z => {
    const s = new Set(coDau ? q("SELECT dau FROM dtk_dau WHERE pid = ? AND loai = 't'").all(z.pid).map(r => r.dau) : []);
    if (z.dau?.may) s.add(XM.bamDau(khoa, 't', z.dau.may));
    return s;
  };
  const a = may(x);
  return [...may(y)].some(m => a.has(m));
}
module.exports = { taoBang, ghiCap, dauVet, khongChung, CAP_GIU };
