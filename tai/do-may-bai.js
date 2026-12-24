// Do may bai Tien Len / Dem La, co khoang tin cay 95% va so chenh tren CUNG bo bai. Chay 1 tien trinh, khong nam trong test.
//   node tai/do-may-bai.js <tl|dem> <van-dau> <phut> <nguoi:may> [<nguoi:may> ...]
//   nguoi, may: don (cach don gian), m4 (rut thu 60), m5 (rut thu 240), cu (m5 cua tep trong bien CU=duong-dan/tienlen.js cu)
// Ghe nguoi doi theo van; ba ghe kia cung mot may. So in ra la phan nguoi choi thu lai tren tien dat.
const fs = require('node:fs'), path = require('node:path');
const nap = tep => new Function('face', 'fmt', fs.readFileSync(tep, 'utf8').split('// ===== Giao dien')[0] + '\nreturn { tlNew, tlApply, tlBot, tlView, tlMayDi, tlKhon, tlDiem };')(x => x, String);
const L = nap(path.join(__dirname, '../g/tienlen.js')), CU = process.env.CU ? nap(process.env.CU) : null;
const khon = (lib, mau) => (g, p) => lib.tlMayDi(g, p, mau);
const P = { don: (g, p) => L.tlBot(L.tlView(g, p)), m4: khon(L, 60), m5: khon(L, 240), ...(CU && { cu: khon(CU, 240) }) };
const hat = h => () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function van(i, dem, nguoi, may) {
  const rd = hat(i * 7919 + 13), d = [...Array(52).keys()];
  for (let j = 51; j; j--) { const x = rd() * (j + 1) | 0, t = d[j]; d[j] = d[x]; d[x] = t; }
  const k = (i >> 2) % 4, g = L.tlNew(100, i % 4, d); if (dem) g.gia = 1;
  if (g.done) return null; // toi trang: khong may nao danh
  for (let n = 0; !g.done && n < 1000; n++) { const p = g.turn; if (!L.tlApply(g, p, (p === k ? nguoi : may)(g, p))) throw new Error('nuoc loi'); }
  const v = L.tlDiem(g.hands, g.win, k, dem);
  return dem ? 1 + v : 3.8 * v;
}
const [che, dau, phut, ...cap] = process.argv.slice(2);
if (!cap.length || cap.some(c => c.split(':').length !== 2 || c.split(':').some(x => !P[x]))) { console.error('Xem cach dung o dau tep.'); process.exit(1); }
const S = cap.map(() => []), HAN = Date.now() + phut * 60000;
const tb = a => { const n = a.length, m = a.reduce((s, x) => s + x, 0) / n; return `${(100 * m).toFixed(1)}±${(196 * Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1) / n)).toFixed(1)}`; };
const bao = () => console.log(S[0].length, 'van |', cap.map((c, j) => `${c} ${tb(S[j])}${j ? ` (chenh ${tb(S[j].map((x, q) => x - S[0][q]))})` : ''}`).join(' | '));
for (let i = +dau, t = Date.now(); Date.now() < HAN; i++) {
  const r = cap.map(c => { const [a, b] = c.split(':'); return van(i, che === 'dem', P[a], P[b]); });
  if (r[0] === null) continue;
  r.forEach((x, j) => S[j].push(x));
  if (Date.now() - t > 30000) { t = Date.now(); bao(); }
}
bao();
