// Chi ban DEV: noi Sam Loc vao khung phong chung. Luat, he so, cach danh cua may lay nguyen tu g/samloc.js (choi.js). Moi ghe an thua voi nha nhu ban mot nguoi:
// ve nhat x2,1, bao Sam tron lot x2,3, thua thi hoan 1/10 muc dat moi la da ra. He so do voi MOT nguoi va ba may: bon nguoi thong dong cung ban
// (nhuong nhau ra het la) thu ve khoang 106% (do 29/12), nen van tu hai nguoi that chi an thua voi nhau (dev/phong-chung.js, mat o duoi).
const { hopLuat, tron } = require('../choi.js'), { MAY, boBai } = require('./phong-tienlen.js');
const { smNew, smBao, smDanh, smMayDi, smNenBao, smView, smTra, tlLabel } = hopLuat('({ smNew, smBao, smDanh, smMayDi, smNenBao, smView, smTra, tlLabel })');

// He so theo muc cua nguoi do, nhu theoTile() o choi.js: dat bang g/tile.js, doc roi tra ve mac dinh
function heCua(tile) {
  const doc = () => [...hopLuat('SM_HE')];
  if (tile === undefined) return doc();
  hopLuat(`TILE.ap(${JSON.stringify({ samloc: tile })}, "samloc")`);
  try { return doc(); } finally { hopLuat('TILE.ap({}, "samloc")'); }
}
// Hoi bao Sam: ban mot nguoi hoi nguoi choi truoc roi tung may tu ghe di dau. O day nguoi that truoc, may sau, moi nhom xep tu ghe di dau
function chia(muc, truoc, rnd, nguoi = []) {
  const g = smNew(muc, rnd(4), boBai(rnd), rnd(2 ** 31)), vong = [0, 1, 2, 3].map(i => (g.dau + i) % 4);
  g.nguoi = [0, 1, 2, 3].map(i => !!nguoi[i]); g.thu = [...vong.filter(i => g.nguoi[i]), ...vong.filter(i => !g.nguoi[i])];
  if (!g.done) g.turn = g.thu[0];
  return g;
}
// lenh: { bao: true|false } khi dang hoi, sau do { la: [ma la] } hay { la: null } (bo luot)
function di(g, ghe, lenh) {
  if (g.done || ghe !== g.turn) return null;
  if (g.hoi) {
    if (typeof lenh?.bao !== 'boolean') return null;
    if (lenh.bao) return smBao(g, ghe, true) && 'báo Sâm';
    const ke = g.thu[g.thu.indexOf(ghe) + 1];
    if (ke === undefined) Object.assign(g, { hoi: 0, turn: g.dau }); else g.turn = ke;
    return 'không báo Sâm';
  }
  const la = lenh?.la;
  if (la !== null && !(Array.isArray(la) && la.length > 0 && la.length <= 10 && la.every(c => Number.isInteger(c) && c >= 0 && c < 52))) return null;
  const ev = smDanh(g, ghe, la);
  return ev ? ev.chop ? `${ev.chop} ${tlLabel(ev.cards)}` : ev.cards ? `đánh ${tlLabel(ev.cards)}` : 'bỏ lượt' : null;
}
// Chi bai cua minh va nhung gi ca ban deu thay (nhu xem() cua ban mot nguoi). Khong gui muoi. Xong van thi lat het
const xem = (g, ghe) => ({
  hand: ghe === null ? null : g.hands[ghe].slice(), table: g.table && g.table.slice(), prev: g.prev && g.prev.slice(), by: g.by, turn: g.turn, dau: g.dau, hoi: g.hoi ? 1 : 0, sam: g.sam,
  ra: g.ra.slice(), bq: g.bq.map(x => x.slice()), left: g.hands.map(h => h.length), passed: g.passed.slice(), done: g.done,
  ...(g.done && { win: g.win, ...(g.white && { white: g.white }), ...(g.chan && { chan: true }), hands: g.hands.map(h => h.slice()) }),
});
// smTra tinh cho ghe 0 va nho so vao g.back: dua ban sao da xoay. Khung phong goi mot lan cho moi ghe
const tra = (g, ghe, muc, tile) => smTra({ bet: muc, he: heCua(tile), win: (g.win - ghe + 4) % 4, sam: g.sam === null ? null : (g.sam - ghe + 4) % 4, hands: [g.hands[ghe]] }, tron);

// Van tu hai nguoi that: ghe khong ve nhat mat bao nhieu. Nguoi khac bao Sam tron lot hay minh bao hong thi mat ca muc, con lai moi la chua ra mat 1/10 muc
const mat = (g, ghe, muc) => g.sam !== null && (g.sam === ghe || g.sam === g.win) ? muc : Math.ceil(muc * g.hands[ghe].length / 10);

module.exports = {
  tro: 'samloc', theoLa: true, mat, soGhe: 4, kmMotNguoi: true, may: MAY, chia, di, xem, tra, coc: muc => muc,
  luot: g => g.turn, xong: g => g.done, thang: g => g.win,
  // Nguoi that het gio hay rot mang thi khong bao gio tu bao Sam (bao hong la mat ca muc dat)
  tuDong: (g, ghe) => g.hoi ? { bao: !g.nguoi[ghe] && smNenBao(smView(g, ghe)) } : { la: smMayDi(g, ghe) },
};
