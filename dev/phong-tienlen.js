// Chi ban DEV: noi Tien Len mien Nam vao khung phong chung (dev/phong.js). Luat, cach danh cua may lay nguyen tu g/tienlen.js (choi.js).
const { hopLuat } = require('../choi.js');
const { tlNew, tlApply, tlMayDi, tlPrize, tlLabel, tlCode } = hopLuat('({ tlNew, tlApply, tlMayDi, tlPrize, tlLabel, tlCode })');
const MAY = ['Bảy Phong', 'Út Diễm', 'Năm Khôi']; // trung ten voi chan dung TL_MAT; moi van nhieu nhat ba may
const MAU = 60; // so van choi thu moi nuoc cua may: du manh, nhanh tren luong chinh

function boBai(rnd) { // cung thu tu xep ban dau va cach xao voi xaoBai() cua choi.js: trang /toi dung lai bo bai theo do
  const d = []; for (let v = 2; v < 15; v++) for (let s = 0; s < 4; s++) d.push(tlCode([v, s]));
  for (let i = 51; i; i--) { const j = rnd(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
const chia = (muc, truoc, rnd) => tlNew(muc, truoc, boBai(rnd));
// lenh: { la: [ma la] } hay { la: null } (bo luot)
function di(g, ghe, lenh) {
  const la = lenh?.la;
  if (la !== null && !(Array.isArray(la) && la.length > 0 && la.length <= 13 && la.every(c => Number.isInteger(c) && c >= 0 && c < 52))) return null;
  const ev = tlApply(g, ghe, la);
  return ev ? ev.chop ? `${ev.chop} ${tlLabel(ev.cards)}` : ev.cards ? `đánh ${tlLabel(ev.cards)}` : 'bỏ lượt' : null;
}
// Phan cua ghe: chi bai cua minh. Xong van thi lat het
function xem(g, ghe) {
  return {
    hand: ghe === null ? null : g.hands[ghe].slice(), table: g.table && g.table.slice(), prev: g.prev && g.prev.slice(), by: g.by, turn: g.turn,
    must: g.must, left: g.hands.map(h => h.length), passed: g.passed.slice(), done: g.done,
    ...(g.done && { win: g.win, ...(g.white && { white: g.white }), hands: g.hands.map(h => h.slice()) }),
  };
}

module.exports = {
  tro: 'tienlen', soGhe: 4, kmMotNguoi: true, may: MAY, chia, di, xem,
  coc: muc => muc, tra: (g, ghe, muc, tile) => g.win === ghe ? tlPrize(muc, tile) : 0,
  luot: g => g.turn, xong: g => g.done, thang: g => g.win,
  tuDong: (g, ghe) => ({ la: tlMayDi(g, ghe, MAU) }), MAY, boBai,
};
