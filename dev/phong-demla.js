// Chi ban DEV: noi Tien Len Dem La vao khung phong chung. Luat danh, cach danh cua may nhu Tien Len; tien tinh bang chinh dlTra cua g/demla.js.
// muc la gia mot la; giu truoc 26 la, bang so thua nhieu nhat nen vi khong am (muc san cao nhat 384.615, config.js sanhGioi)
const { hopLuat } = require('../choi.js'), TL = require('./phong-tienlen.js');
const { DL_TOIDA, dlTra } = hopLuat('({ DL_TOIDA, dlTra })');

const coc = muc => DL_TOIDA * muc;
// dlTra tinh cho ghe 0: xoay van de ghe can tinh nam o 0
const tra = (g, ghe, muc, tile) => dlTra({ bet: coc(muc), gia: muc, tile, win: (g.win - ghe + 4) % 4, white: g.white, hands: g.hands.map((_, i) => g.hands[(ghe + i) % 4]) });

module.exports = { ...TL, tro: 'demla', theoLa: true, coc, tra, chia: (muc, truoc, rnd) => Object.assign(TL.chia(coc(muc), truoc, rnd), { gia: muc }) }; // gia: may tinh nuoc theo so la (tlMayDi)
