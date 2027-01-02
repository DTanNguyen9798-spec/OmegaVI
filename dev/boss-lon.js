// Chi ban DEV: bang 20 boss lon (11 cu + 9 moi, moi: 1), dev/bosslon-may-chu.js noi vao tro Boss Lon. Khong co trong goi LIVE. canh: canh nen cua dot ra san; dat: xe chay duoi dat (duong di thap).
// Cong thuc y nhu Me Luoi Day (g/luoi.js): xac suat bat = LU_RTP / (1000 * he so), tra he so * xac suat = 95,5% (RTP).
// Boss moi: he so cao hon ca cao nhat cua Me Luoi Day (rong 150), nen xac suat bat thap hon. hinh: ten tep phuc vu trong DEV (/dev/boss/<hinh>); nguon: duong dan tep that trong assets/generated/ (khong bia); luoi: [cot, hang] cua tep; o: kich thuoc mot o [rong, cao]; nen: 'trang' neu tep co nen trang dac (khu khi ve); hu: tep khi hong (null: khong co), luoiHu: luoi cua tep do.
// wt: trong so xuat hien tren san; max: so con toi da cung luc; len: chieu cao ve tren san (phan nghin cua U, can canh man).
const BOSS_LU_RTP = 955; // cung gia tri LU_RTP cua g/luoi.js
const BOSS_LOAI = [
  { id: 'bossbachtuoc', ten: 'Bạch tuộc khổng lồ', m: 200, wt: 30, max: 3, len: 200, hinh: 'bach-tuoc-khung-hinh.webp', nguon: 'boss/bach-tuoc-khung-hinh.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: null, luoiHu: null, canh: 'bien' },
  { id: 'bossphuong', ten: 'Phượng hoàng lửa', m: 300, wt: 24, max: 2, len: 220, hinh: 'phuong-hoang-khung-hinh.webp', nguon: 'boss/phuong-hoang-khung-hinh.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: null, luoiHu: null, canh: 'lua' },
  { id: 'bosstauxanh', ten: 'Tàu xanh chiến hạm', m: 400, wt: 17, max: 2, len: 290, hinh: 'tau-xanh-01.webp', nguon: 'boss/tau-xanh-01.webp', luoi: [2, 4], o: [576, 216], nen: 'trang', hu: 'tau-xanh-hu-hong-02.webp', luoiHu: [2, 4], canh: 'tran' },
  { id: 'bosstre', ten: 'Cá Trê Pha Lê', m: 450, wt: 14, max: 1, len: 240, hinh: 'tinh-trephale.webp', nguon: 'boss/tinh-trephale.webp', luoi: [1, 1], o: [420, 167], nen: null, hu: null, luoiHu: null, canh: 'tuyet', moi: 1 },
  { id: 'bosslongden', ten: 'Quỷ Lồng Đèn', m: 500, wt: 13, max: 1, len: 240, hinh: 'long-den-to.webp', nguon: 'chuga/ca/long-den-to.webp', luoi: [1, 1], o: [1024, 1024], nen: null, hu: null, luoiHu: null, canh: 'bien', moi: 1 },
  { id: 'bosstiemkich', ten: 'Tiêm Kích Bão Lửa', m: 550, wt: 12, max: 1, len: 240, hinh: 'mb-tiem-kich.webp', nguon: 'chuga/xe/mb-tiem-kich.webp', luoi: [1, 1], o: [1024, 1024], nen: null, hu: null, luoiHu: null, canh: 'tran', moi: 1 },
  { id: 'bossxetang', ten: 'Xe tăng hạng nặng', m: 600, wt: 9, max: 1, len: 260, hinh: 'xe-tang-sheet.webp', nguon: 'boss/xe-tang-sheet.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: 'xe-tang-hu-hong-sheet.webp', luoiHu: [4, 2], canh: 'tran', dat: 1 },
  { id: 'bossbangphuong', ten: 'Băng Phượng', m: 650, wt: 10, max: 1, len: 240, hinh: 'chim-02.webp', nguon: 'chuga/dot2/chim/chim-02.webp', luoi: [1, 1], o: [1344, 756], nen: null, hu: null, luoiHu: null, canh: 'tuyet', moi: 1 },
  { id: 'bosstauxanh2', ten: 'Chiến hạm đuôi đỏ', m: 700, wt: 12, max: 2, len: 110, hinh: 'tau-xanh-02.webp', nguon: 'boss/tau-xanh-02.webp', luoi: [2, 4], o: [576, 216], nen: 'trang', hu: 'tau-xanh-hu-hong-01.webp', luoiHu: [2, 4], canh: 'tran' },
  { id: 'bossrongbien', ten: 'Rồng biển', m: 800, wt: 8, max: 1, len: 240, hinh: 'rong-bien.webp', nguon: 'rongbien/lop/rongdoc.webp', luoi: [1, 1], o: [224, 672], nen: null, hu: null, luoiHu: null, canh: 'bien' },
  { id: 'bossphaodai', ten: 'Pháo Đài Bay', m: 850, wt: 8, max: 1, len: 240, hinh: 'phao-dai-bay.webp', nguon: 'chuga/phao-dai-bay.webp', luoi: [1, 1], o: [661, 698], nen: null, hu: null, luoiHu: null, canh: 'tran', moi: 1 },
  { id: 'bossmapmay', ten: 'Cá Mập Máy', m: 900, wt: 8, max: 1, len: 240, hinh: 'map-may-to.webp', nguon: 'chuga/ca/map-may-to.webp', luoi: [1, 1], o: [1024, 1024], nen: null, hu: null, luoiHu: null, canh: 'bien', moi: 1 },
  { id: 'bosshuyenquy', ten: 'Huyền Quy', m: 1000, wt: 7, max: 1, len: 240, hinh: 'huyen-quy.webp', nguon: 'xathan/rua.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null, canh: 'bien' },
  { id: 'bosskimphuong', ten: 'Kim Phượng', m: 1000, wt: 7, max: 1, len: 240, hinh: 'chim-01.webp', nguon: 'chuga/dot2/chim/chim-01.webp', luoi: [1, 1], o: [1344, 756], nen: null, hu: null, luoiHu: null, canh: 'lua', moi: 1 },
  { id: 'bossnganho', ten: 'Ngân Hổ', m: 1200, wt: 6, max: 1, len: 240, hinh: 'ngan-ho.webp', nguon: 'xathan/ho.webp', sieu: 1, luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null, canh: 'tuyet' },
  { id: 'bossxeden', ten: 'Hắc Long Chiến Xa', m: 1300, wt: 5, max: 1, len: 240, hinh: 'trum-xe-den.webp', nguon: 'chuga/xe/trum-xe-den.webp', luoi: [1, 1], o: [1024, 1024], nen: null, hu: null, luoiHu: null, canh: 'tran', dat: 1, moi: 1 },
  { id: 'bosscocvang', ten: 'Cóc Vàng', m: 1500, wt: 5, max: 1, len: 240, hinh: 'coc-vang.webp', nguon: 'xathan/coc.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null, canh: 'vang' },
  { id: 'bossxedo', ten: 'Trùm Xích Long', m: 1600, wt: 4, max: 1, len: 240, hinh: 'trum-xe-do.webp', nguon: 'chuga/xe/trum-xe-do.webp', luoi: [1, 1], o: [1024, 1024], nen: null, hu: null, luoiHu: null, canh: 'lua', dat: 1, moi: 1 },
  { id: 'bosshoanglong', ten: 'Hoàng Long', m: 2000, wt: 4, max: 1, len: 260, hinh: 'hoang-long.webp', nguon: 'xathan/rong.webp', sieu: 1, luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null, canh: 'vang' },
  { id: 'bosskimlong', ten: 'Kim Long', m: 2000, wt: 4, max: 1, len: 260, hinh: 'tinh-kimlong.webp', nguon: 'boss/tinh-kimlong.webp', luoi: [1, 1], o: [420, 169], nen: null, hu: null, luoiHu: null, canh: 'vang', moi: 1 },
  { id: 'bosscanhatang', ten: 'Cá Nhà Táng', m: 3000, wt: 2, max: 1, len: 200, hinh: 'ca-nha-tang.webp', nguon: 'chuga/ca-nha-tang.webp', luoi: [1, 1], o: [1200, 587], nen: null, hu: null, luoiHu: null, canh: 'bien' },
];
// Xac suat bat (theo 1000 phan nghin nhu luRoll: r(1000 * m) < LU_RTP) va tra ve ly thuyet
const bossXacSuat = m => BOSS_LU_RTP / (1000 * m);
const bossRtp = m => m * bossXacSuat(m);
module.exports = { BOSS_LU_RTP, BOSS_LOAI, bossXacSuat, bossRtp };
