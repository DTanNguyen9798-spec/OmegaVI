// Chi ban DEV: bang boss lon moi (bach tuoc, phuong hoang, tau xanh, xe tang). Tep nay chua noi vao tro nao: khong dang ky, khong nap vao may chu, khong co trong goi LIVE.
// Cong thuc y nhu Me Luoi Day (g/luoi.js): xac suat bat = LU_RTP / (1000 * he so), tra he so * xac suat = 95,5% (RTP).
// Boss moi: he so cao hon ca cao nhat cua Me Luoi Day (rong 150), nen xac suat bat thap hon. hinh: tep chinh; luoi: [cot, hang] cua tep; o: kich thuoc mot o [rong, cao]; nen: 'trang' neu tep co nen trang dac (khu khi ve); hu: tep khi hong (null: khong co), luoiHu: luoi cua tep do.
// wt: trong so xuat hien tren san; max: so con toi da cung luc; len: chieu cao ve tren san (phan nghin cua U, can canh man).
const BOSS_LU_RTP = 955; // cung gia tri LU_RTP cua g/luoi.js
const BOSS_LOAI = [
  { id: 'bossbachtuoc', ten: 'Bạch tuộc khổng lồ', m: 200, wt: 30, max: 3, len: 200, hinh: 'bach-tuoc-khung-hinh.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: null, luoiHu: null },
  { id: 'bossphuong', ten: 'Phượng hoàng lửa', m: 300, wt: 24, max: 2, len: 220, hinh: 'phuong-hoang-khung-hinh.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: null, luoiHu: null },
  { id: 'bosstauxanh', ten: 'Tàu xanh chiến hạm', m: 400, wt: 17, max: 2, len: 110, hinh: 'tau-xanh-01.webp', luoi: [2, 4], o: [576, 216], nen: 'trang', hu: 'tau-xanh-hu-hong-01.webp', luoiHu: [2, 4] },
  { id: 'bossxetang', ten: 'Xe tăng hạng nặng', m: 600, wt: 9, max: 1, len: 260, hinh: 'xe-tang-sheet.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: 'xe-tang-hu-hong-sheet.webp', luoiHu: [4, 2] },
];
// Xac suat bat (theo 1000 phan nghin nhu luRoll: r(1000 * m) < LU_RTP) va tra ve ly thuyet
const bossXacSuat = m => BOSS_LU_RTP / (1000 * m);
const bossRtp = m => m * bossXacSuat(m);
module.exports = { BOSS_LU_RTP, BOSS_LOAI, bossXacSuat, bossRtp };
