// Chi ban DEV: tro Xa Than (ban phuong hoang). Ghi ten tro vao may ban ca san co (choi.js banCa): vung 'xathan' khong co `loai` rieng nen dung
// dung 12 cho, he so, ti le bat (LU_RTP) cua Me Luoi Day. Khong them luat hay xac suat nao. dev.js goi dangKy() khi mo may; server.js va goi LIVE khong nap tep nay.
// Khong them vao GAMES cua may chu: tai khoan may (quantri.js nhipMay) va bang khuyen mai duyet GAMES, ma may choi khong biet tro nay. dev.js dua vao troThem de quan tri dong, mo duoc.
const TRO = { id: 'xathan', name: 'Xạ Thần' };
// 12 loai goc cua Me Luoi Day, theo thu tu luMuoiHai() (g/luoi.js): ten va chieu dai, he so lay tu bang goc
const LOAI_XA_GOC = [['com', 'Cá cơm', 64], ['neon', 'Cá neon', 70], ['he', 'Cá hề', 86], ['xanh', 'Cá đuôi vàng', 92], ['buom', 'Cá bướm', 98], ['noc', 'Cá nóc', 106], ['duoi', 'Cá đuối', 170], ['rua', 'Rùa biển', 170], ['muc', 'Mực ống', 188], ['kiem', 'Cá kiếm', 246], ['map', 'Cá mập', 296], ['rong', 'Rồng biển', 150]];
// nhe/: ban 65% cua cac dai khung cho dien thoai va may yeu
const THU_MUC = require('node:path').join(__dirname, '../assets/generated/xathan'), webp = d => require('node:fs').readdirSync(require('node:path').join(THU_MUC, d)).filter(f => f.endsWith('.webp')).map(f => d + f);
const ANH = [...webp(''), ...webp('nhe/')];
const TEP = { '/dev/xathan.js': 'dev/xathan.js', '/dev/xathan-anh.js': 'dev/xathan-anh.js', '/dev/xathan.css': 'dev/xathan.css', ...Object.fromEntries(ANH.map(n => [`/dev/xathan/${n}`, `assets/generated/xathan/${n}`])) };
function dangKy() {
  const { CA_THEM, hopLuat } = require('../choi.js'), { LUAT } = require('../soi.js');
  if (CA_THEM.has(TRO.id)) return;
  // 12 cho nhu Me Luoi Day (muoiHai) cong them mot boss: phuong hoang lua (bang boss trong dev, chi doc), he so 300, trong so va max rieng cua tro nay
  hopLuat(`LU_VUNG.xathan = { ten: 'Xạ Thần', thu: 'xathan', muoiHai: 1, loai: ${JSON.stringify([...LOAI_XA_GOC, ['ldphuong', 'Phượng hoàng lửa', 220, { m: 300, wt: 2, max: 1, spd: 30, n: 1 }]])} }`);
  hopLuat(`TILE.caThem('xathan')`); // dang ky muc tra cho TILE.ap (g/tile.js): khong co thi muc rieng cua nguoi choi bi bo qua, ban van 95,5
  CA_THEM.add(TRO.id);
  LUAT.xathan = [300]; // soi.js: thang cao nhat mot van, nhu cac tro ban ca
}
module.exports = { TEP, TRO, dangKy };
