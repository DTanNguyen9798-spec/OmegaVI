// Khuyen mai nap tang ti le thua (chi ban DEV; thu muc dev/ khong chep vao ban LIVE).
// Cau hinh: cfg.kmTile = { bat: true|false, diem: so }. Mac dinh tat. diem duong = nha cai thu them, nguoi choi thua nhieu hon.
// Chi nguoi DANG co khuyen mai nap (nr_km tt = 'dang', cung dieu kien voi dangCua trong khuyennap.js) moi bi tinh.
// Cach tinh: moi lan dat cuoc bi tru them phi = cuoc x diem / 100 (lam tron chip). Tru phi thi ti le tra that giam dung diem, o ca ca thang lan thua.
// Ti le tra hien cho nguoi do = ti le chung - diem. Muc chung trong g/tile.js khong doi.
const KM_TOI_DA = 10, KM_BUOC = 0.5;

const { phiKm } = require('../choi.js');
// Gia tri ve dung khoang -10..+10. Khong phai so hoac gia tri la thi thanh 0 (khong tinh gi)
const kmDiem = v => (typeof v === 'number' && Number.isFinite(v) ? Math.max(-KM_TOI_DA, Math.min(KM_TOI_DA, v)) : 0);
// Cau hinh doc tu cfg, luon tra ve dang hop le
const kmCau = cfg => ({ bat: cfg?.kmTile?.bat === true, diem: kmDiem(cfg?.kmTile?.diem) });
// Diem ap cho mot nguoi choi luc nay: 0 khi tat, khong co khuyen mai dang chay, hoac diem 0
function diemNguoi(store, cfg, pid) {
  const k = kmCau(cfg);
  if (!k.bat || !k.diem) return 0;
  return store.q("SELECT 1 FROM nr_km WHERE pid = ? AND tt = 'dang'").get(pid) ? k.diem : 0;
}
// Doc cau hinh tu bang config roi tinh diem cho mot nguoi (dev.js goi moi lan dat cuoc va khi tai trang)
const diemTuDb = (store, pid) => diemNguoi(store, JSON.parse(store.q('SELECT json FROM config').get().json), pid);
// Phi tru them cho mot lan dat cuoc (chip nguyen). Diem am thi phi am: nha cai tra lai, chi dung khi quan tri chu dong dat
const phiCuoc = phiKm; // cong thuc chung trong choi.js (trang /toi tinh lai cung cong thuc)

// Duong quan tri (DEV, dev.js gan qua THEM): doc va bat tat. Ghi thang bang config nhu quantri.js setCfg; ghi nhat ky quan tri
function gan({ store, Err, admin, reason }) {
  const { q, audit } = store, bad = m => { throw new Err(400, m); };
  const doc = () => JSON.parse(q('SELECT json FROM config').get().json);
  const routes = {
    'GET /api/admin/qt/kmtile': admin(() => ({ kmTile: kmCau(doc()), gioiHan: { min: -KM_TOI_DA, max: KM_TOI_DA, buoc: KM_BUOC } })),
    'POST /api/admin/qt/kmtile': admin(c => {
      const lydo = reason(c), b = c.body || {};
      if (typeof b.bat !== 'boolean' || typeof b.diem !== 'number' || !Number.isFinite(b.diem)) bad('Cần bật/tắt và số điểm.');
      const moi = { bat: b.bat, diem: kmDiem(b.diem) }; // so ngoai -10..+10 thi lay muc gan nhat, khong bao loi
      const k = doc(); if (JSON.stringify(kmCau(k)) === JSON.stringify(moi)) bad('Mức mới giống mức đang chạy.');
      k.kmTile = moi; q('UPDATE config SET json = ?').run(JSON.stringify(k)); // route admin da mo giao dich san
      audit(c.admin.name, 'Đổi khuyến mãi tỉ lệ thua', `${moi.bat ? 'Bật' : 'Tắt'}, ${moi.diem} điểm, chỉ người đang nhận khuyến mãi nạp. Lý do: ${lydo}`);
      return { kmTile: moi };
    }),
  };
  return { routes, file: () => null, html: (f, s) => s, dong: () => {} }; // module nay khong co tep giao dien rieng: muc tro vao trang Ti le tra (admin-qt.js)
}

module.exports = { KM_TOI_DA, KM_BUOC, kmDiem, kmCau, diemNguoi, diemTuDb, phiCuoc, gan };
