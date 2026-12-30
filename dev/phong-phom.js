// Chi ban DEV: noi Phom vao khung phong chung (dev/phong.js). Luat, cach danh cua may, tien thuong lay nguyen tu g/phom.js (choi.js).
// Bon nha gop, nguoi nhat nhan 4 phan tru phe: bon nguoi that nhuong nhau van mat phe. Hai, ba nguoi thong dong (biet bai nhau) thi an phan cua ghe may,
// nen van tu hai nguoi that chi an phan gop cua nhau (dev/phong-chung.js).
const { hopLuat } = require('../choi.js');
const { pmDeal, pmTake, pmDiscard, pmBotEat, pmBotPick, pmView, pmKey, pmName, pmPrize } = hopLuat('({ pmDeal, pmTake, pmDiscard, pmBotEat, pmBotPick, pmView, pmKey, pmName, pmPrize })');
const MAY = ['Tuyết Lan', 'Tám Nghĩa', 'Hai Thành']; // trung ten voi chan dung PM_MAT

function boBai(rnd) {
  const d = []; for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) d.push([r, s]);
  for (let i = 51; i; i--) { const j = rnd(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
// Van dau: ban mot nguoi thi nguoi choi di truoc (10 la). O day rut deu trong bon ghe, de roi ban roi vao lai khong gianh duoc luot dau
const chia = (muc, truoc, rnd) => pmDeal(muc, truoc ?? rnd(4), boBai(rnd));
// lenh: { viec: 'boc' | 'an' } dau luot, { viec: 'danh', la: ma la (pmKey) } cuoi luot
function di(g, ghe, lenh) {
  if (g.done || ghe !== g.turn) return null;
  const viec = lenh?.viec;
  if (viec === 'danh') {
    const i = g.hands[ghe].findIndex(c => pmKey(c) === lenh.la), c = g.hands[ghe][i];
    return i >= 0 && pmDiscard(g, i) ? `đánh ${pmName(c)}${g.turns[ghe] === 4 ? ' và hạ bài' : ''}` : null;
  }
  if (viec !== 'boc' && viec !== 'an') return null;
  const c = viec === 'an' && g.last?.c; // la boc thi khong noi ra
  return pmTake(g, viec === 'an') ? (c ? `ăn ${pmName(c)}` : 'bốc nọc') + (g.u === ghe ? ' và ù' : '') : null;
}
// Bai cua minh va nhung gi ca ban deu thay (nhu xem() cua ban mot nguoi): noc va bai nha khac chi con so la. Xong van thi lat het
const xem = (g, ghe) => ({
  hand: ghe === null ? null : g.hands[ghe].slice(), left: g.hands.map(h => h.length), noc: g.stock.length, first: g.first, turn: g.turn, phase: g.phase,
  eaten: g.eaten, discards: g.discards, melds: g.melds, sent: g.sent, order: g.order, turns: g.turns, last: g.last, done: g.done,
  ...(g.done && { winner: g.winner, ...(g.u !== undefined && { u: g.u }), hands: g.hands }),
});

module.exports = {
  tro: 'phom', soGhe: 4, kmMotNguoi: true, may: MAY, chia, di, xem,
  coc: muc => muc, tra: (g, ghe, muc, tile) => g.winner === ghe ? pmPrize(muc, tile) : 0,
  luot: g => g.turn, xong: g => g.done, thang: g => g.winner,
  tuDong: g => { const v = pmView(g); return g.phase === 'take' ? { viec: pmBotEat(v) ? 'an' : 'boc' } : { viec: 'danh', la: pmKey(v.hand[pmBotPick(v)]) }; },
};
