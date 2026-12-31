// Chi ban DEV: bang boss lon moi (bach tuoc, phuong hoang, tau xanh, xe tang). Tep nay chua noi vao tro nao: khong dang ky, khong nap vao may chu, khong co trong goi LIVE.
// Cong thuc y nhu Me Luoi Day (g/luoi.js): xac suat bat = LU_RTP / (1000 * he so), tra he so * xac suat = 95,5% (RTP).
// Boss moi: he so cao hon ca cao nhat cua Me Luoi Day (rong 150), nen xac suat bat thap hon. Hinh: assets/generated/boss/ (chua co thong so khung cho LU_ANH).
const BOSS_LU_RTP = 955; // cung gia tri LU_RTP cua g/luoi.js
const BOSS_LOAI = [
  { id: 'bossbachtuoc', ten: 'Bạch tuộc khổng lồ', m: 200, hinh: 'bach-tuoc-01.webp', khung: 'bach-tuoc-khung-hinh.webp' },
  { id: 'bossphuong', ten: 'Phượng hoàng lửa', m: 300, hinh: 'phuong-hoang-01.webp', khung: 'phuong-hoang-khung-hinh.webp' },
  { id: 'bosstauxanh', ten: 'Tàu xanh chiến hạm', m: 400, hinh: 'tau-xanh-01.webp', khung: 'tau-xanh-hu-hong-01.webp' },
  { id: 'bossxetang', ten: 'Xe tăng hạng nặng', m: 600, hinh: 'xe-tang-sheet.webp', khung: 'xe-tang-hu-hong-sheet.webp' },
];
// Xac suat bat (theo 1000 phan nghin nhu luRoll: r(1000 * m) < LU_RTP) va tra ve ly thuyet
const bossXacSuat = m => BOSS_LU_RTP / (1000 * m);
const bossRtp = m => m * bossXacSuat(m);
module.exports = { BOSS_LU_RTP, BOSS_LOAI, bossXacSuat, bossRtp };
