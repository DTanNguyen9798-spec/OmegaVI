// Dieu kien cuoc cho chip thuong va tran rut theo tuan, thang. CHI ban DEV (naprut.js goi); LIVE khong chep tep nay va khong tep nao cua LIVE doi.
// Moi viec ghi so lam bang TRIGGER, nam trong cung giao dich voi vi: may tat giua chung thi lui ca hai, lenh gui trung khong ghi so lan hai.
//   Phat thuong: nguon_nguoi cot vao tang o mot nguon trong LOAI (chip) -> can += he so x so chip, chot theo he so luc nhan.
//   Tien do: tro_nguoi (van choi don da xong), lv_cuoc, lv_ngoai (ban Casino Live da tra). Van bi ep ket qua khong vao tro_nguoi, van hoan hay huy,
//   van dang do, me ca chua keo khong co dong nao o day nen khong duoc tinh.
// Moi van tinh MIN(tien cuoc, |tra - cuoc|): dat hai cua doi nhau, hoa, rut som o he so sat 1 gan nhu khong dem duoc gi.
// Rieng ban ca tinh ca tien dan: tro_nguoi chi nhan tong ca me, lay phan chenh thi me dai gan nhu khong tinh.
const { CA_TRO } = require('./choi.js'), { dauKy } = require('./dev/gioihan.js');
// Loai thuong -> ten hien o trang quan tri. 'chuyen' (quan tri chuyen chip giua tai khoan) dung he so cua 'quantri'
const LOAI = { qua: 'Quà sự kiện', ma: 'Mã quà', khuyenmai: 'Mã khuyến mãi theo cấp', doidiem: 'Đổi điểm lấy chip (điểm danh, vòng quay)', doithuong: 'Đổi thưởng ra chip', gioithieu: 'Hoa hồng giới thiệu', quantri: 'Quản trị cộng hoặc chuyển chip' };
const HE_MAX = 100, TRAN_MAX = 1e12;
// rutTuan, rutThang: 0 la khong gioi han. Tuan tu thu Hai, thang theo lich, tinh nhu tran ngay: lenh dang cho va da duyet
// quantri mac dinh 0: quan tri cong chip thuong la bu loi; muon bat coi la thuong thi Chu tu dat he so
const CAU = { bat: true, he: Object.fromEntries(Object.keys(LOAI).map(k => [k, k === 'quantri' ? 0 : 5])), rutTuan: 2000000, rutThang: 5000000 };

function gan({ db, q }) {
  const ds = a => a.map(x => `'${x}'`).join(', ');
  const themCan = n => `INSERT INTO nr_dk(pid, can, da) SELECT NEW.pid, MIN(9000000000000000, he * (${n})), 0 FROM (SELECT CASE WHEN json_extract(json, '$.bat') THEN json_extract(json, '$.he.' || CASE NEW.nguon WHEN 'chuyen' THEN 'quantri' ELSE NEW.nguon END) END he FROM nr_dk_cau) WHERE he > 0
    ON CONFLICT(pid) DO UPDATE SET can = CASE WHEN da >= can THEN excluded.can ELSE MIN(9000000000000000, can + excluded.can) END, da = CASE WHEN da >= can THEN 0 ELSE da END;`;
  const tinh = (dat, tra) => `UPDATE nr_dk SET da = MIN(can, da + MAX(0, MIN(${dat}, ABS((${tra}) - (${dat}))))) WHERE pid = NEW.pid AND da < can;`;
  const troTinh = (dat, tra) => `UPDATE nr_dk SET da = MIN(can, da + MAX(0, CASE WHEN NEW.tro IN (${ds(CA_TRO)}) THEN ${dat} ELSE MIN(${dat}, ABS((${tra}) - (${dat}))) END)) WHERE pid = NEW.pid AND da < can;`;
  const THUONG = `NEW.dv = 'chip' AND NEW.nguon IN (${ds([...Object.keys(LOAI), 'chuyen'])})`;
  const TRIGGER = {
    nr_dk_thuong: `AFTER INSERT ON nguon_nguoi WHEN ${THUONG} AND NEW.vao > 0 BEGIN ${themCan('NEW.vao')} END`,
    nr_dk_thuong2: `AFTER UPDATE OF vao ON nguon_nguoi WHEN ${THUONG} AND NEW.vao > OLD.vao BEGIN ${themCan('NEW.vao - OLD.vao')} END`,
    nr_dk_van: `AFTER INSERT ON tro_nguoi BEGIN ${troTinh('NEW.dat', 'NEW.tra')} END`,
    nr_dk_van2: `AFTER UPDATE OF dat, tra ON tro_nguoi BEGIN ${troTinh('NEW.dat - OLD.dat', 'NEW.tra - OLD.tra')} END`,
    nr_dk_live: `AFTER UPDATE OF tra ON lv_cuoc WHEN OLD.tra IS NULL AND NEW.tra IS NOT NULL AND NEW.hoan = 0 BEGIN ${tinh('NEW.dat', 'NEW.tra')} END`,
    nr_dk_ngoai: `AFTER UPDATE OF tra ON lv_ngoai WHEN OLD.tra IS NULL AND NEW.tra IS NOT NULL AND NEW.huy = 0 BEGIN ${tinh('NEW.dat', 'NEW.tra')} END`,
    nr_dk_xoa: 'AFTER DELETE ON players BEGIN DELETE FROM nr_dk WHERE pid = OLD.id; END', // ma so co the duoc dung lai
  };
  db.exec(`CREATE TABLE IF NOT EXISTS nr_dk(pid INTEGER PRIMARY KEY, can INTEGER NOT NULL, da INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS nr_dk_cau(id INTEGER PRIMARY KEY CHECK(id = 1), json TEXT NOT NULL);`);
  q('INSERT OR IGNORE INTO nr_dk_cau VALUES(1, ?)').run(JSON.stringify(CAU));
  for (const [ten, than] of Object.entries(TRIGGER)) db.exec(`DROP TRIGGER IF EXISTS ${ten}; CREATE TRIGGER ${ten} ${than}`); // tao lai moi lan mo de ban moi cua luat co hieu luc

  const cau = () => { const x = JSON.parse(q('SELECT json FROM nr_dk_cau').get().json); return { ...CAU, ...x, he: { ...CAU.he, ...x.he } }; };
  const ghiCau = x => q('UPDATE nr_dk_cau SET json = ?').run(JSON.stringify(x));
  // Lenh rut tu ngay dau tuan, dau thang toi nay (dang cho hoac da duyet)
  function daRut(pid, nay = Date.now()) {
    const ngay = t => new Date(t).toLocaleDateString('sv'), ky = dauKy(ngay(nay)), ra = { tuan: 0, thang: 0 };
    for (const r of q("SELECT r.at, r.chip FROM nr_rut r LEFT JOIN nr_rut_xl x ON x.rut = r.id WHERE r.pid = ? AND r.at > ? AND COALESCE(x.kq, 'duyet') = 'duyet'").all(pid, nay - 40 * 864e5)) {
      const d = ngay(r.at); if (d >= ky.tuan) ra.tuan += r.chip; if (d >= ky.thang) ra.thang += r.chip;
    }
    return ra;
  }
  // Nguoi choi thay gi va may chu chan theo gi: cung mot ham
  function cua(pid) {
    const k = cau(), h = q('SELECT can, da FROM nr_dk WHERE pid = ?').get(pid), con = k.bat && h ? Math.max(0, h.can - h.da) : 0, r = daRut(pid);
    return { con, can: con ? h.can : 0, da: con ? h.da : 0, rutTuan: k.rutTuan, daTuan: r.tuan, rutThang: k.rutThang, daThang: r.thang };
  }
  return { cau, ghiCau, cua };
}
module.exports = { gan, CAU, LOAI, HE_MAX, TRAN_MAX };
