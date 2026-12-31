// Chi ban DEV: bang boss lon (bach tuoc, phuong hoang, tau xanh x2, xe tang, rong bien, huyen quy, ngan ho, coc vang, hoang long, ca nha tang). Tep nay chua noi vao tro nao: khong dang ky, khong nap vao may chu, khong co trong goi LIVE.
// Cong thuc y nhu Me Luoi Day (g/luoi.js): xac suat bat = LU_RTP / (1000 * he so), tra he so * xac suat = 95,5% (RTP).
// Boss moi: he so cao hon ca cao nhat cua Me Luoi Day (rong 150), nen xac suat bat thap hon. hinh: ten tep phuc vu trong DEV (/dev/boss/<hinh>); nguon: duong dan tep that trong assets/generated/ (khong bia); luoi: [cot, hang] cua tep; o: kich thuoc mot o [rong, cao]; nen: 'trang' neu tep co nen trang dac (khu khi ve); hu: tep khi hong (null: khong co), luoiHu: luoi cua tep do.
// wt: trong so xuat hien tren san; max: so con toi da cung luc; len: chieu cao ve tren san (phan nghin cua U, can canh man).
const BOSS_LU_RTP = 955; // cung gia tri LU_RTP cua g/luoi.js
const BOSS_LOAI = [
  { id: 'bossbachtuoc', ten: 'Bạch tuộc khổng lồ', m: 200, wt: 30, max: 3, len: 200, hinh: 'bach-tuoc-khung-hinh.webp', nguon: 'boss/bach-tuoc-khung-hinh.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: null, luoiHu: null },
  { id: 'bossphuong', ten: 'Phượng hoàng lửa', m: 300, wt: 24, max: 2, len: 220, hinh: 'phuong-hoang-khung-hinh.webp', nguon: 'boss/phuong-hoang-khung-hinh.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: null, luoiHu: null },
  { id: 'bosstauxanh', ten: 'Tàu xanh chiến hạm', m: 400, wt: 17, max: 2, len: 110, hinh: 'tau-xanh-01.webp', nguon: 'boss/tau-xanh-01.webp', luoi: [2, 4], o: [576, 216], nen: 'trang', hu: 'tau-xanh-hu-hong-02.webp', luoiHu: [2, 4] },
  { id: 'bossxetang', ten: 'Xe tăng hạng nặng', m: 600, wt: 9, max: 1, len: 260, hinh: 'xe-tang-sheet.webp', nguon: 'boss/xe-tang-sheet.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: 'xe-tang-hu-hong-sheet.webp', luoiHu: [4, 2] },
  { id: 'bosstauxanh2', ten: 'Chiến hạm đuôi đỏ', m: 700, wt: 12, max: 2, len: 110, hinh: 'tau-xanh-02.webp', nguon: 'boss/tau-xanh-02.webp', luoi: [2, 4], o: [576, 216], nen: 'trang', hu: 'tau-xanh-hu-hong-01.webp', luoiHu: [2, 4] },
  { id: 'bossrongbien', ten: 'Rồng biển', m: 800, wt: 8, max: 1, len: 240, hinh: 'rong-bien.webp', nguon: 'rongbien/lop/rongdoc.webp', luoi: [1, 1], o: [224, 672], nen: null, hu: null, luoiHu: null },
  { id: 'bosshuyenquy', ten: 'Huyền Quy', m: 1000, wt: 7, max: 1, len: 240, hinh: 'huyen-quy.webp', nguon: 'xathan/rua.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null },
  { id: 'bossnganho', ten: 'Ngân Hổ', m: 1200, wt: 6, max: 1, len: 240, hinh: 'ngan-ho.webp', nguon: 'xathan/ho.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null },
  { id: 'bosscocvang', ten: 'Cóc Vàng', m: 1500, wt: 5, max: 1, len: 240, hinh: 'coc-vang.webp', nguon: 'xathan/coc.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null },
  { id: 'bosshoanglong', ten: 'Hoàng Long', m: 2000, wt: 4, max: 1, len: 260, hinh: 'hoang-long.webp', nguon: 'xathan/rong.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null },
  { id: 'bosscanhatang', ten: 'Cá Nhà Táng', m: 3000, wt: 2, max: 1, len: 200, hinh: 'ca-nha-tang.webp', nguon: 'chuga/ca-nha-tang.webp', luoi: [1, 1], o: [1200, 587], nen: null, hu: null, luoiHu: null },
];
// Xac suat bat (theo 1000 phan nghin nhu luRoll: r(1000 * m) < LU_RTP) va tra ve ly thuyet
const bossXacSuat = m => BOSS_LU_RTP / (1000 * m);
const bossRtp = m => m * bossXacSuat(m);
module.exports = { BOSS_LU_RTP, BOSS_LOAI, bossXacSuat, bossRtp };
