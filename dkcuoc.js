// Dieu kien cuoc cho chip thuong va tran rut theo tuan, thang. CHI ban DEV (naprut.js goi); LIVE khong chep tep nay va khong tep nao cua LIVE doi.
// Moi viec ghi so lam bang TRIGGER, nam trong cung giao dich voi vi: may tat giua chung thi lui ca hai, lenh gui trung khong ghi so lan hai.
//   Phat thuong: nguon_nguoi cot vao tang o mot nguon trong LOAI (chip) -> can += he so x so chip, chot theo he so luc nhan.
//   Tien do: chi tro_nguoi (van choi don da xong; ban Casino Live, casino ngoai da tra cung vao day qua trigger so_lv_c2, so_lv_n2 cua quantri.js,
//   nen KHONG dat them trigger len lv_cuoc, lv_ngoai: se tinh hai lan). Van bi ep ket qua khong vao tro_nguoi, van hoan hay huy,
//   van dang do, me ca chua keo khong co dong nao o day nen khong duoc tinh.
// Moi van tinh MIN(tien cuoc, |tra - cuoc|): dat hai cua doi nhau, hoa, rut som o he so sat 1 gan nhu khong dem duoc gi.
// Dang co khuyen mai nap (khuyennap.js) thi van vua xong khong tinh o day ma chep vao nr_km_cho, tinh cho khuyen mai nap truoc: mot chip cuoc khong tinh hai lan.
//   Van nhieu cua lay tu choi_van (co cua dat), Casino Live tu lv_cuoc; hai cho do khong tinh them lan nao vao nr_dk.
// Rieng ban ca tinh ca tien dan: tro_nguoi chi nhan tong ca me, lay phan chenh thi me dai gan nhu khong tinh.
const { CA_TRO, CA_THEM } = require('./choi.js'), { dauKy } = require('./dev/gioihan.js'), KN = require('./khuyennap.js'), { CUA_TRO } = require('./doicua.js');
// Loai thuong -> ten hien o trang quan tri. 'chuyen' (quan tri chuyen chip giua tai khoan) dung he so cua 'quantri'
const LOAI = { qua: 'Quà sự kiện', ma: 'Mã quà', khuyenmai: 'Mã khuyến mãi theo cấp', doidiem: 'Đổi điểm lấy chip (điểm danh, vòng quay)', doithuong: 'Đổi thưởng ra chip', gioithieu: 'Hoa hồng giới thiệu', quantri: 'Quản trị cộng hoặc chuyển chip' };
const HE_MAX = 100, TRAN_MAX = 1e12;
// rutTuan, rutThang: 0 la khong gioi han. Tuan tu thu Hai, thang theo lich, tinh nhu tran ngay: lenh dang cho va da duyet
// quantri mac dinh 0: quan tri cong chip thuong la bu loi; muon bat coi la thuong thi Chu tu dat he so
// Tran cu 2.000.000 / 5.000.000 chip la cua ti le cu; ha 25 lan nhu tran rut ngay (500.000 -> 20.000)
const TRAN_CU = { rutTuan: 2000000, rutThang: 5000000 };
const CAU = { bat: true, he: Object.fromEntries(Object.keys(LOAI).map(k => [k, k === 'quantri' ? 0 : 5])), rutTuan: 80000, rutThang: 200000 };

function gan({ db, q, tx }) {
  KN.taoBang(db);
  const ds = a => a.map(x => `'${x}'`).join(', ');
  const CA = [...CA_TRO, ...CA_THEM]; // ca tro dung may ban ca ngoai g/luoi.js (Xa Than); dev.js dang ky truoc khi mo may
  const themCan = n => `INSERT INTO nr_dk(pid, can, da) SELECT NEW.pid, MIN(9000000000000000, he * (${n})), 0 FROM (SELECT CASE WHEN json_extract(json, '$.bat') THEN json_extract(json, '$.he.' || CASE NEW.nguon WHEN 'chuyen' THEN 'quantri' ELSE NEW.nguon END) END he FROM nr_dk_cau) WHERE he > 0
    ON CONFLICT(pid) DO UPDATE SET can = CASE WHEN da >= can THEN excluded.can ELSE MIN(9000000000000000, can + excluded.can) END, da = CASE WHEN da >= can THEN 0 ELSE da END;`;
  const troTinh = (dat, tra) => `UPDATE nr_dk SET da = MIN(can, da + MAX(0, CASE WHEN NEW.tro IN (${ds(CA)}) THEN ${dat} ELSE MIN(${dat}, ABS((${tra}) - (${dat}))) END)) WHERE pid = NEW.pid AND da < can;`;
  const THUONG = `NEW.dv = 'chip' AND NEW.nguon IN (${ds([...Object.keys(LOAI), 'chuyen'])})`;
  const DANG = "EXISTS (SELECT 1 FROM nr_km WHERE pid = NEW.pid AND tt = 'dang')", CUA = ds([...CUA_TRO, ...Object.keys(require('./naprut.js').BAN)]);
  const vaoHang = (tro, van, cua, dat, tra) => `INSERT INTO nr_km_cho(pid, tro, van, cua, dat, tra) VALUES(NEW.pid, ${tro}, ${van}, ${cua}, ${dat}, ${tra});`;
  const NHAN = "NEW.dv = 'chip' AND NEW.nguon NOT IN ('napgia', 'rutgia', 'kmnap', 'dautu', 'epbai', 'lech', 'dau')"; // nap, rut bi tra, thuong da xong: khuyennap.js tu cong vao duoc; dautu la chip cua minh quay ve
  // Dan da ban trong me ca chua keo luoi: vi da tru ma so_chip chua, phai tru them
  const meCa = `COALESCE((SELECT SUM(json_extract(g, '$.me.bet') - json_extract(g, '$.me.back')) FROM choi_do d JOIN players p ON p.id = d.pid AND p.created = d.tao WHERE d.pid = NEW.pid AND d.tro IN (${ds(CA)})), 0)`;
  const giuLai = `UPDATE nr_km_dot SET duoc = MIN(duoc, MAX(0, (SELECT so_chip FROM so_du WHERE pid = NEW.pid) - ${meCa}) + ${KN.vonGoi('NEW.pid')}) WHERE pid = NEW.pid;`; // von dang nam trong goi dau tu van la chip cua minh
  const coEp = q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = 'ep'").get(); // van Live bi ep ket qua (live.js)
  // Vong chung mot cua (Tai Xiu, Lo To) vao hang qua tro_nguoi, noi khong co luc mo van. nr_dk_km_lv ghi ma van truoc khi trigger so_lv_c2 cong tro_nguoi, hai trigger do doc roi xoa
  const CHOT = `OLD.tra IS NULL AND NEW.tra IS NOT NULL AND NEW.hoan = 0${coEp ? ' AND NEW.ep = 0' : ''}`, VAN_LV = '(SELECT van FROM nr_km_lv WHERE pid = NEW.pid AND tro = NEW.tro)', XOA_LV = 'DELETE FROM nr_km_lv WHERE pid = NEW.pid AND tro = NEW.tro;';
  const TRIGGER = {
    nr_dk_thuong: `AFTER INSERT ON nguon_nguoi WHEN ${THUONG} AND NEW.vao > 0 BEGIN ${themCan('NEW.vao')} END`,
    nr_dk_thuong2: `AFTER UPDATE OF vao ON nguon_nguoi WHEN ${THUONG} AND NEW.vao > OLD.vao BEGIN ${themCan('NEW.vao - OLD.vao')} END`,
    nr_dk_van: `AFTER INSERT ON tro_nguoi WHEN NOT ${DANG} BEGIN ${troTinh('NEW.dat', 'NEW.tra')} END`,
    nr_dk_van2: `AFTER UPDATE OF dat, tra ON tro_nguoi WHEN NOT ${DANG} BEGIN ${troTinh('NEW.dat - OLD.dat', 'NEW.tra - OLD.tra')} END`,
    nr_dk_km_van: `AFTER INSERT ON tro_nguoi WHEN NEW.dat > 0 AND NEW.tro NOT IN (${CUA}) AND ${DANG} BEGIN ${vaoHang('NEW.tro', VAN_LV, 'NULL', 'NEW.dat', 'NEW.tra')} ${XOA_LV} END`,
    nr_dk_km_van2: `AFTER UPDATE OF dat, tra ON tro_nguoi WHEN NEW.dat > OLD.dat AND NEW.tro NOT IN (${CUA}) AND ${DANG} BEGIN ${vaoHang('NEW.tro', VAN_LV, 'NULL', 'NEW.dat - OLD.dat', 'NEW.tra - OLD.tra')} ${XOA_LV} END`,
    nr_dk_km_cua: `AFTER INSERT ON choi_van WHEN NEW.kb IS NULL AND NEW.dat > 0 AND NEW.tro IN (${CUA}) AND ${DANG} BEGIN ${vaoHang('NEW.tro', 'NULL', "json_extract(NEW.cuoc, '$.cua')", 'NEW.dat', 'NEW.tra')} END`,
    nr_dk_km_live: `AFTER UPDATE OF tra ON lv_cuoc WHEN ${CHOT} AND NEW.ban IN (${CUA}) AND ${DANG} BEGIN ${vaoHang('NEW.ban', 'NEW.van', 'NEW.cua', 'NEW.dat', 'NEW.tra')} END`,
    // Vong chung mot cua: chep o day nua la tinh hai lan, chi bao ma van de khuyennap.js bo van mo truoc luc nhan khuyen mai
    nr_dk_km_lv: `BEFORE UPDATE OF tra ON lv_cuoc WHEN ${CHOT} AND NEW.dat > 0 AND NEW.ban NOT IN (${CUA}) AND ${DANG} BEGIN INSERT OR REPLACE INTO nr_km_lv VALUES(NEW.pid, NEW.ban, NEW.van); END`,
    // Dang giu khuyen mai nap ma nhan them chip (qua, cua hang, quan tri...): phan rut duoc khong vuot so chip con truoc luc nhan, de chip moi bi giu toi khi xong.
    // duoc khong giam khi thua nen thieu buoc nay thi thua sach roi nhan qua la rut duoc qua. so_chip: ca chip trong van do va ban Live; quantri.js cong so_chip SAU nguon_nguoi
    nr_dk_giu: `AFTER INSERT ON nguon_nguoi WHEN ${NHAN} AND NEW.vao > 0 BEGIN ${giuLai} END`,
    nr_dk_giu2: `AFTER UPDATE OF vao ON nguon_nguoi WHEN ${NHAN} AND NEW.vao > OLD.vao BEGIN ${giuLai} END`,
    // Hoan don cua hang (cuahang.js) mua TRUOC khi nhan khuyen mai: chip do nam trong phan rut duoc, thu lai thi phan do giam theo, khong thi rut sang tien nap dang giu.
    // Don mua luc dang do khuyen mai da bi giu san (nr_dk_giu) nen khong tru
    nr_dk_hoan: `AFTER INSERT ON ch_hoan WHEN NEW.thu > 0 BEGIN UPDATE nr_km_dot SET duoc = MAX(0, duoc - NEW.thu) WHERE pid = (SELECT pid FROM ch_don WHERE id = NEW.don)
      AND (SELECT COALESCE(x.at, d.at) FROM ch_don d LEFT JOIN ch_xl x ON x.don = d.id WHERE d.id = NEW.don) < nr_km_dot.tu; END`,
    nr_dk_xoa: `AFTER DELETE ON players BEGIN ${['nr_dk', 'nr_km', 'nr_km_dot', 'nr_km_cho', 'nr_km_tv'].map(b => `DELETE FROM ${b} WHERE pid = OLD.id;`).join(' ')} END`, // ma so co the duoc dung lai
  };
  db.exec(`CREATE TABLE IF NOT EXISTS nr_dk(pid INTEGER PRIMARY KEY, can INTEGER NOT NULL, da INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS nr_km_lv(pid INTEGER NOT NULL, tro TEXT NOT NULL, van INTEGER NOT NULL, PRIMARY KEY(pid, tro)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS nr_dk_cau(id INTEGER PRIMARY KEY CHECK(id = 1), json TEXT NOT NULL);`);
  const cau = () => { const x = JSON.parse(q('SELECT json FROM nr_dk_cau').get().json); return { ...CAU, ...x, he: { ...CAU.he, ...x.he } }; };
  const ghiCau = x => q('UPDATE nr_dk_cau SET json = ?').run(JSON.stringify(x));
  // DB da luu dung mac dinh cu thi ha MOT LAN (sau do Chu dat lai dung so do thi giu). So khac la Chu tu dat: giu. Khong ha duoi muc rut toi thieu dang dat, khong thi khong ai rut duoc
  const haTran = () => {
    db.exec('CREATE TABLE IF NOT EXISTS nr_co(ma TEXT PRIMARY KEY)'); if (q("SELECT 1 FROM nr_co WHERE ma = 'dk-tran'").get()) return;
    const k = cau(), min = q("SELECT 1 FROM sqlite_master WHERE name = 'nr_cau'").get() && q("SELECT json_extract(json, '$.rutMin') n FROM nr_cau WHERE json_extract(json, '$.donvi') = 'dong'").get()?.n || 0;
    for (const i of Object.keys(TRAN_CU)) if (k[i] === TRAN_CU[i]) k[i] = Math.max(CAU[i], min);
    ghiCau(k); q("INSERT INTO nr_co VALUES('dk-tran')").run();
  };
  // Tao lai moi lan mo de ban moi cua luat co hieu luc; bo ca trigger ten cu khong con trong TRIGGER. Trigger doc thang json nen loai thuong moi them phai duoc ghi vao cau hinh da luu
  tx(() => {
    q('INSERT OR IGNORE INTO nr_dk_cau VALUES(1, ?)').run(JSON.stringify(CAU)); ghiCau(cau()); haTran();
    for (const { name } of q("SELECT name FROM sqlite_master WHERE type = 'trigger' AND name GLOB 'nr_dk_*'").all()) db.exec(`DROP TRIGGER ${name}`);
    for (const [ten, than] of Object.entries(TRIGGER)) if (q('SELECT 1 FROM sqlite_master WHERE name = ?').get(/ ON (\w+)/.exec(than)[1])) db.exec(`CREATE TRIGGER ${ten} ${than}`);
  });
  // Lenh rut tu ngay dau tuan, dau thang toi nay (dang cho hoac da duyet)
  function daRut(pid, nay = Date.now()) {
    const k = cau(), ngay = t => new Date(t).toLocaleDateString('sv'), ky = dauKy(ngay(nay)), ra = { tuan: 0, thang: 0 };
    for (const r of q("SELECT r.* FROM nr_rut r LEFT JOIN nr_rut_xl x ON x.rut = r.id WHERE r.pid = ? AND r.at > ? AND COALESCE(x.kq, 'duyet') = 'duyet'").all(pid, nay - 40 * 864e5)) {
      // Lenh don vi cu (xu) quy 1/25, cung ti le da ha tran: khong thi rut lon truoc nang cap chan het ky
      const d = ngay(r.at), n = c => r.dv === 'xu' && k[c] === CAU[c] ? Math.ceil(r.chip / 25) : r.chip; if (d >= ky.tuan) ra.tuan += n('rutTuan'); if (d >= ky.thang) ra.thang += n('rutThang'); // tran Chu tu dat (khong ha): dem du
    }
    return ra;
  }
  // Nguoi choi thay gi va may chu chan theo gi: cung mot ham
  function cua(pid) {
    const k = cau(), h = q('SELECT can, da FROM nr_dk WHERE pid = ?').get(pid), con = k.bat && h ? Math.max(0, h.can - h.da) : 0, r = daRut(pid);
    return { con, can: con ? h.can : 0, da: con ? h.da : 0, rutTuan: k.rutTuan, daTuan: r.tuan, rutThang: k.rutThang, daThang: r.thang };
  }
  const congDa = (pid, n) => q('UPDATE nr_dk SET da = MIN(can, da + ?) WHERE pid = ? AND da < can').run(n, pid); // khuyennap.js: phan cuoc khong dung toi khuyen mai nap
  return { cau, ghiCau, cua, congDa };
}
// Phong choi chung (dev/phong.js) o tro ma nhieu nguoi thong dong khong mat gi (Sam Loc): lam() ghi van vao so nhu thuong nhung khong day dieu kien cuoc nao di. Goi trong giao dich cua van
function khongTinh(q, pid, lam) {
  const da = q('SELECT da FROM nr_dk WHERE pid = ?').get(pid)?.da, id = q('SELECT COALESCE(MAX(id), 0) n FROM nr_km_cho').get().n;
  lam();
  if (da !== undefined) q('UPDATE nr_dk SET da = ? WHERE pid = ?').run(da, pid);
  q('DELETE FROM nr_km_cho WHERE pid = ? AND id > ?').run(pid, id);
}
module.exports = { gan, khongTinh, CAU, LOAI, HE_MAX, TRAN_MAX };
