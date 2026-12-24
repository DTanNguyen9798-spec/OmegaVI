// Do ti le thu ve: nguoi choi ngoi ghe 0, moi bo bai choi 4 lan xoay ghe
const A = require('./may.js');
const { nuocCua, di, mT, mR, mN, chia, boSo, chon, doSam } = A;
const BOT = { mau: +process.env.BOT_MAU || 240, mo: 9, phat: +(process.env.PHAT ?? .35), bao: +(process.env.BAO ?? 1) };
function white(h) { if (h[12] === 4) return 0; let du = true, s = 0; let run = 0, mx = 0; for (let r = 0; r < 12; r++) { run = h[r] ? run + 1 : 0; mx = Math.max(mx, run); } for (let r = 0; r < 13; r++) s += h[r] >> 1; return mx >= 10 ? 1 : s >= 5 ? 2 : -1; }
const view = (g, q) => ({ h: g.h[q].slice(), n: g.n.slice(), ra: g.ra.slice(), on: g.on, by: g.by, bo: g.bo, me: q, sam: g.sam, boQua: g.boQua });
const hatCua = v => { let x = 2166136261; for (const a of [...v.h, ...v.n, ...v.ra, v.on, v.by, v.bo, v.me, v.sam]) x = Math.imul(x ^ a, 16777619) >>> 0; return x; };
// may: bao Sam khi kha nang tron lot du cao so voi khong bao
const botBao = (h, q, turn) => { if (chia(h.slice()).bo.length > 5) return false; const x = doSam(h, q, turn, hatCua({ h, n: [], ra: [], on: 0, by: 0, bo: 0, me: q, sam: turn }), 120); return x.bao > x.khong * BOT.bao && x.bao > .2; };
const BOT_DI = v => chon(v, hatCua(v), BOT);
function van(deal, rot, turn0, p) {
  const h = [0, 1, 2, 3].map(i => Int8Array.from(deal[(i + rot) & 3])), turn = (turn0 - rot + 4) & 3;
  const g = { h, n: [10, 10, 10, 10], ra: new Int8Array(13), on: -1, by: -1, bo: 0, luot: turn, sam: -1, boQua: [], thang: -1 };
  const w = [0, 1, 2, 3].map(i => (turn + i) & 3).map(q => [q, white(h[q])]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0];
  if (w) return w[0] === 0 ? 3.8 : 0;
  if (p.bao(h[0].slice(), turn)) g.sam = 0;
  else for (let i = 0; i < 4; i++) { const q = (turn + i) & 3; if (q && botBao(h[q].slice(), q, turn)) { g.sam = q; break; } }
  if (g.sam >= 0) g.luot = g.sam;
  if (g.sam >= 0) p.st.sam[g.sam === 0 ? 0 : 1]++;
  for (let i = 0; i < 200; i++) {
    const q = g.luot, on = g.on, v = view(g, q), m = q ? BOT_DI(v) : p.di(v);
    if (m >= 0) { if (!nuocCua(g.h[q], on, []).includes(m)) throw new Error('nuoc loi'); if (mT(m) < 4) g.ra[mR(m)] += mN(m); else for (let k = 0; k < mN(m); k++) g.ra[mR(m) - k]++; }
    else if (on < 0) throw new Error('bo luot khi mo');
    else if (!g.boQua.some(([a, b]) => a === q && b >> 4 === on >> 4 && b <= on)) g.boQua = [...g.boQua.filter(([a, b]) => a !== q || b >> 4 !== on >> 4), [q, on]];
    if (di(g, q, m)) { if (g.thang !== 0) return 0; if (g.sam === 0) { p.st.sam[2]++; return 4.75; } return 3.8; }
  }
  throw new Error('van khong dung');
}
const doiBai = rd => { const d = []; for (let r = 0; r < 13; r++) for (let i = 0; i < 4; i++) d.push(r); for (let i = 51; i > 0; i--) { const j = rd() * (i + 1) | 0; [d[i], d[j]] = [d[j], d[i]]; } return [0, 1, 2, 3].map(q => { const c = Array(13).fill(0); for (const r of d.slice(q * 10, q * 10 + 10)) c[r]++; return c; }); };
// ===== Cac cach choi =====
const big = (l, s) => l.slice().sort((a, b) => s * ((mT(a) === 3) - (mT(b) === 3) || mR(a) - mR(b)))[0];
const samMay = (h, turn) => botBao(h, 0, turn);
const chanKieu = s => v => v.on < 0 || v.sam === 0 ? BOT_DI(v) : (l => l.length ? big(l, s) : -1)(nuocCua(v.h, v.on, []));
const sim = (mau, phat) => v => chon(v, hatCua(v) ^ 0x5a5a5a5a, { mau, mo: 14, phat });
// bao Sam theo loi nhat: so thu ve cua bao va khong bao
const samSim = k => (h, turn) => { if (chia(h.slice()).bo.length > 6) return false; const x = doSam(h, 0, turn, hatCua({ h, n: [], ra: [], on: 1, by: 0, bo: 0, me: 0, sam: turn }), 400); return 4.75 * x.bao > 3.8 * x.khong * k; };
const CACH = {
  nhuMay: { bao: samMay, di: BOT_DI },
  nhanh: { bao: samSim(1), di: v => (v.on >= 0 || v.sam === 0 || true) ? A.nhanh({ h: [v.h, v.h, v.h, v.h], n: v.n, on: v.on, by: v.by, bo: v.bo, luot: 0, sam: v.sam }, 0, boSo(hatCua(v))) : 0 },
  chanNho: { bao: samMay, di: chanKieu(1) },
  chanTo: { bao: samMay, di: chanKieu(-1) },
  luonBao: { bao: () => true, di: BOT_DI },
  khongBao: { bao: () => false, di: BOT_DI },
  moPhong: { bao: samSim(1), di: sim(480, .35) },
  moPhongManh: { bao: samSim(1), di: sim(1500, .6) },
};
const [ten, soBo = 1000, hat = 1] = process.argv.slice(2);
const p = { ...CACH[ten], st: { sam: [0, 0, 0] } }, rd = boSo(+hat * 7919);
let n = 0, s = 0, s2 = 0, t0 = Date.now(), moc = t0;
const bao = () => { const tb = s / n, se = Math.sqrt((s2 / n - tb * tb) / (n - 1 || 1)); console.log(`${ten} ${(tb * 100).toFixed(2)}% ±${(se * 196).toFixed(2)} (${n * 4} van, ${((Date.now() - t0) / n / 4).toFixed(0)}ms/van; Sam minh/may/tron ${p.st.sam})`); };
while (n < +soBo) {
  const deal = doiBai(rd), turn = rd() * 4 | 0;
  let t = 0; for (let rot = 0; rot < 4; rot++) t += van(deal, rot, turn, p);
  t /= 4; n++; s += t; s2 += t * t;
  if (Date.now() - moc > 60000) { moc = Date.now(); bao(); }
}
bao();
