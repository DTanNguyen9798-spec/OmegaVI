// Chi ban DEV: tro Xa Than (ban phuong hoang). Ghi ten tro vao may ban ca san co (choi.js banCa): vung 'xathan' khong co `loai` rieng nen dung
// dung 12 cho, he so, ti le bat (LU_RTP) cua Me Luoi Day. Khong them luat hay xac suat nao. dev.js goi dangKy() khi mo may; server.js va goi LIVE khong nap tep nay.
// Khong them vao GAMES cua may chu: tai khoan may (quantri.js nhipMay) va bang khuyen mai duyet GAMES, ma may choi khong biet tro nay. dev.js dua vao troThem de quan tri dong, mo duoc.
const TRO = { id: 'xathan', name: 'Xạ Thần' };
const ANH = require('node:fs').readdirSync(require('node:path').join(__dirname, '../assets/generated/xathan')).filter(f => f.endsWith('.webp'));
const TEP = { '/dev/xathan.js': 'dev/xathan.js', '/dev/xathan-anh.js': 'dev/xathan-anh.js', '/dev/xathan.css': 'dev/xathan.css', ...Object.fromEntries(ANH.map(n => [`/dev/xathan/${n}`, `assets/generated/xathan/${n}`])) };
function dangKy() {
  const { CA_THEM, hopLuat } = require('../choi.js'), { LUAT } = require('../soi.js');
  if (CA_THEM.has(TRO.id)) return;
  hopLuat(`LU_VUNG.xathan = { ten: 'Xạ Thần', thu: 'xathan' }`);
  hopLuat(`TILE.caThem('xathan')`); // dang ky muc tra cho TILE.ap (g/tile.js): khong co thi muc rieng cua nguoi choi bi bo qua, ban van 95,5
  CA_THEM.add(TRO.id);
  LUAT.xathan = [150]; // soi.js: thang cao nhat mot van, nhu cac tro ban ca
}
module.exports = { TEP, TRO, dangKy };
