// Do Phom o phong chung khi nhieu nguoi that thong dong: biet bai nhau, tha la cho nguoi ngoi sau an, giu lai la ghe may an duoc. Moi van bon nha gop, nhat nhan 3,8.
// Cach choi duoi day chi la mot cach thong dong don gian nen so do la muc THAP NHAT ho dat duoc. Chay: node test/phong-phom-do.js [so van]
// moi: thu ve theo luat dang dung (dev/phong-chung.js: tu hai nguoi that thi chi an phan gop cua nhau); thu: ghe may gop nhu ban mot nguoi
const { hopLuat } = require('../choi.js'), { tinhTien } = require('../dev/phong-chung.js'), noi = require('../dev/phong-phom.js');
const L = hopLuat('({ pmDeal, pmTake, pmDiscard, pmDiscards, pmBotStep, pmBotEat, pmBotPick, pmView, pmEatable, pmCanEat, pmBest, pmDrop, pmHope, pmU, pmV, pmKey, pmPrize })');
function do_(doi, van, hat = 1, { mo = 2, chan = 14 } = {}) {
  let x = hat; const rnd = n => (x = (x * 48271) % 2147483647) % n, T = p => doi.includes(p); let thang = 0, truoc = 0, moi = 0;
  const kem = (h, e, table) => { const b = L.pmBest(h, e, table); return b.pts + (b.mom ? 30 : 0); };
  // Loi cho nguoi sau (cung nhom) neu an c: diem le giam bao nhieu
  const loi = (g, p, c) => {
    if (g.turns[p] >= 4 || !L.pmCanEat(g.hands[p], g.eaten[p], c)) return 0;
    const h = [...g.hands[p], c], e = [...g.eaten[p], c]; if (L.pmU(h, e)) return 100;
    return Math.max(0, kem(g.hands[p], g.eaten[p], []) - Math.min(...L.pmDiscards(h, e).map(i => kem(L.pmDrop(h, i), e, []))));
  };
  // Ghe may sau an duoc c khong: dem so cap con lai trong phan chua biet
  const nguy = (c, biet) => {
    const con = (v, s) => v >= 1 && v <= 13 && !biet.has((v === 1 ? 14 : v) * 4 + s), v = L.pmV(c); let n = 0;
    const s = [0, 1, 2, 3].filter(k => k !== c[1] && con(v, k)).length; n += s * (s - 1) / 2;
    for (const d of [-2, -1, 0]) n += [0, 1, 2].every(k => d + k === 0 || con(v + d + k, c[1])); return n;
  };
  function nuoc(g) {
    const p = g.turn, v = L.pmView(g);
    if (g.phase === 'take') return void L.pmTake(g, L.pmBotEat(v));
    const sau = (p + 1) % 4, seen = [...v.seen, ...doi.flatMap(q => g.hands[q])], biet = new Set(seen.map(L.pmKey)); let hay = -1, thap = Infinity;
    for (const i of L.pmDiscards(v.hand, v.eaten)) {
      const c = v.hand[i], h = L.pmDrop(v.hand, i), b = L.pmBest(h, v.eaten, v.final ? v.table : []);
      let d = b.pts + (b.mom ? 30 : 0) - (v.final ? 0 : 1.6 * L.pmHope(b.rest, seen)) - L.pmV(c) / 100;
      if (T(sau)) d -= mo * loi(g, sau, c); else if (g.turns[sau] < 4) d += chan * nguy(c, biet) / 3;
      if (d < thap) { thap = d; hay = i; }
    }
    L.pmDiscard(g, hay);
  }
  for (let k = 0; k < van; k++) {
    const la = []; for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) la.push([r, s]);
    for (let i = 51; i; i--) { const j = rnd(i + 1); [la[i], la[j]] = [la[j], la[i]]; }
    const g = L.pmDeal(100, truoc, la); while (!g.done) T(g.turn) && doi.length > 1 ? nuoc(g) : L.pmBotStep(g);
    thang += T(g.winner); for (const p of doi) moi += tinhTien(noi, g, p, 100, undefined, [0, 1, 2, 3].map(T)).tra; truoc = g.winner;
  }
  const p = thang / van, he = L.pmPrize(100) / 100 / doi.length; return { doi, van, thang: p, thu: p * he, moi: moi / van / 100 / doi.length, saiSo: 2 * he * Math.sqrt(p * (1 - p) / van) };
}
module.exports = { do_ };
if (require.main === module && !process.env.NODE_TEST_CONTEXT) for (const doi of [[0], [0, 1], [0, 2], [0, 1, 2], [0, 1, 2, 3]]) { const r = do_(doi, +process.argv[2] || 3000);
  console.log(`${doi.length} người thật (ghế ${doi.join(', ')}): đang dùng ${(r.moi * 100).toFixed(1)}%, luật cũ ${(r.thu * 100).toFixed(1)}% ± ${(r.saiSo * 100).toFixed(1)}`); }
