// Do Mau Binh voi nguoi choi gioi nhat: biet 13 la cua minh va luat xep cua nha cai; moi tay thu MOI cach xep khong lung, chon cach lai nhat.
// Nha cai chi nhin bai cua no nen day la nuoc dap tot nhat. Bai nha cai lay mau: moi dot rut san mot kho tay nha cai, voi moi tay nguoi choi lay
// tat ca tay trong kho khong trung la (doi ca 24 cach doi chat, vi luat xep khong phu thuoc chat nao) nen dung phan phoi 13 la tu 39 la con lai.
// Chay: node test/maubinh-do.js [so dot] [tay nguoi choi moi dot] [kho nha cai moi dot] [hat] [bang tra, vd 0,50,140,200] ...
// tren: chon cach xep va tinh tien tren cung mau (lech len, la chan tren). duoi: chon bang nua mau nay, tinh bang nua kia (lech xuong).
// goiY: xep bang nut Xep goi y. Khoang tin cay 95% tinh theo cac dot (moi dot mot kho rieng) nen gom ca sai so cua kho.
const { load } = require('./load.js');
const T975 = [0, 12.71, 4.30, 3.18, 2.78, 2.57, 2.45, 2.36, 2.31, 2.26, 2.23, 2.20, 2.18, 2.16, 2.14, 2.13, 2.12, 2.11, 2.10, 2.09, 2.09];
const G = load('g/maubinh.js'), xet = G.run('mbXet'), bang = G.run('mbBang'), TRA = JSON.parse(G.run('JSON.stringify(MB_TRA)'));
G.run('mbLap()');
const { nam, ba, cap } = G.run('mbCach'), NAM = Uint8Array.from(nam.flat()), BA = Uint8Array.from(ba.flat()), CAP = Uint16Array.from(cap);
const LA = []; for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) LA.push([r, s]);
// Bang tra san suc moi bo 5 la, 3 la (danh so to hop) cho nhanh; suc van do chinh mbXet cua tro tinh
const C = [1, 2, 3, 4, 5].map(k => Array.from({ length: 53 }, (_, n) => { let x = 1; for (let i = 0; i < k; i++) x = x * (n - i) / (i + 1); return x; }));
let S5, S3;
function lapBang() {
  if (S5) return; S5 = new Int32Array(2598960); S3 = new Int32Array(22100); let i5 = 0, i3 = 0;
  for (let e = 0; e < 52; e++) for (let d = 0; d < e; d++) for (let c = 0; c < d; c++) { S3[i3++] = xet([LA[c], LA[d], LA[e]]); for (let b = 0; b < c; b++) for (let a = 0; a < b; a++) S5[i5++] = xet([LA[a], LA[b], LA[c], LA[d], LA[e]]); }
}
const v5 = new Int32Array(1287), v3 = new Int32Array(286);
const suc = h => { // h: 13 so 0..51 tang dan
  for (let i = 0, j = 0; i < 1287; i++, j += 5) v5[i] = S5[C[0][h[NAM[j]]] + C[1][h[NAM[j + 1]]] + C[2][h[NAM[j + 2]]] + C[3][h[NAM[j + 3]]] + C[4][h[NAM[j + 4]]]];
  for (let i = 0, j = 0; i < 286; i++, j += 3) v3[i] = S3[C[0][h[BA[j]]] + C[1][h[BA[j + 1]]] + C[2][h[BA[j + 2]]]];
};
const ra = [0, 0, 0];
function nhaCai(h) { // giong mbGoiY, chi lay suc ba chi
  suc(h); let t0 = -1, d0 = 0, g0 = 0, c0 = 0; const [A, B, D] = bang;
  for (let k = 0; k < CAP.length; k += 3) {
    let d = v3[CAP[k]], c = v5[CAP[k + 1]], g = v5[CAP[k + 2]]; if (g > c) { const x = g; g = c; c = x; }
    if (d > g) continue;
    const t = A[d >> 16] + B[g >> 16] + D[c >> 16];
    if (t > t0 || t === t0 && (c > c0 || c === c0 && (g > g0 || g === g0 && d > d0))) { t0 = t; d0 = d; g0 = g; c0 = c; }
  }
  ra[0] = d0; ra[1] = g0; ra[2] = c0; return ra;
}
// Cac cach xep khong bi cach nao khac hon o ca ba chi (bo cac cach bi hon khong lam mat nuoc tot nhat)
function cachTot(h) {
  suc(h); const L = [];
  for (let k = 0; k < CAP.length; k += 3) {
    let d = v3[CAP[k]], c = v5[CAP[k + 1]], g = v5[CAP[k + 2]]; if (g > c) { const x = g; g = c; c = x; }
    if (d > g) continue;
    let bo = false;
    for (let i = 0; i < L.length; i++) { const x = L[i]; if (x[0] >= d && x[1] >= g && x[2] >= c) { bo = true; if (i) { L[i] = L[i - 1]; L[i - 1] = x; } break; } }
    if (bo) continue;
    let n = 0; for (const x of L) if (x[0] > d || x[1] > g || x[2] > c) L[n++] = x;
    L.length = n; L.push([d, g, c]);
  }
  return L;
}
const DOI = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) if (a !== b && a !== c && b !== c) DOI.push([a, b, c, 6 - a - b - c]);
function mayRut(hat) { // xorshift128, hat co dinh de do lai ra dung so cu
  let x = hat * 2654435761 | 1, y = 362436069 ^ hat, z = 521288629, w = 88675123;
  const n32 = () => { const t = x ^ x << 11; x = y; y = z; z = w; return (w = w ^ w >>> 19 ^ t ^ t >>> 8) >>> 0; }; for (let i = 0; i < 40; i++) n32();
  const bo = Uint8Array.from({ length: 52 }, (_, i) => i);
  return () => { for (let i = 0; i < 13; i++) { const j = i + Math.floor(n32() / 4294967296 * (52 - i)), t = bo[i]; bo[i] = bo[j]; bo[j] = t; } return bo.slice(0, 13).sort(); };
}
// Mot dot: tra ve voi moi bang tra: ti le thu cua nguoi gioi nhat (tren, duoi) va cua nut goi y, cung phan phoi so chi an
function dot(nTay, nKho, hat, tra) {
  lapBang(); const rut = mayRut(hat), lo = new Int32Array(nKho), hi = new Int32Array(nKho), K = new Int32Array(nKho * 3);
  for (let i = 0; i < nKho; i++) { const h = rut(); for (const c of h) if (c < 26) lo[i] |= 1 << c; else hi[i] |= 1 << c - 26; K.set(nhaCai(h), i * 3); }
  const R = tra.map(() => ({ tren: 0, duoi: 0, goiY: 0 })), pg = [0, 0, 0, 0], po = [0, 0, 0, 0]; let mau = 0, soCach = 0;
  let mang = new Int32Array(8 * 4000), toi = 0; // toi: tay co nhieu cach dang xet nhat
  for (let t = 0; t < nTay; t++) {
    const h = rut(), gy = [...nhaCai(h)], L = cachTot(h), nL = L.length; L.push(gy); soCach += nL; toi = Math.max(toi, nL);
    if (mang.length < 8 * L.length) mang = new Int32Array(16 * L.length);
    mang.fill(0, 0, 8 * L.length); const F = Int32Array.from(L.flat()); let n = 0;
    for (const p of DOI) {
      let a = 0, b = 0; for (const c of h) { const d = (c & ~3) + p[c & 3]; if (d < 26) a |= 1 << d; else b |= 1 << d - 26; }
      for (let i = 0; i < nKho; i++) if (!(lo[i] & a | hi[i] & b)) {
        const x = K[i * 3], y = K[i * 3 + 1], z = K[i * 3 + 2], nua = (n++ & 1) * 4;
        for (let j = 0, k = 0; k < F.length; j += 8, k += 3) mang[j + nua + (F[k] > x) + (F[k + 1] > y) + (F[k + 2] > z)]++;
      }
    }
    mau += n; const nA = n + 1 >> 1, nB = n >> 1, dt = (T, j, o) => T[0] * mang[j * 8 + o] + T[1] * mang[j * 8 + o + 1] + T[2] * mang[j * 8 + o + 2] + T[3] * mang[j * 8 + o + 3];
    tra.forEach((T, q) => {
      let m = -1, mA = -1, mB = -1, jA = 0, jB = 0, jm = 0;
      for (let j = 0; j < nL; j++) { const A = dt(T, j, 0), B = dt(T, j, 4); if (A + B > m) { m = A + B; jm = j; } if (A > mA) { mA = A; jA = j; } if (B > mB) { mB = B; jB = j; } }
      R[q].tren += m / n; R[q].duoi += (dt(T, jA, 4) / nB + dt(T, jB, 0) / nA) / 2; R[q].goiY += (dt(T, nL, 0) + dt(T, nL, 4)) / n;
      if (!q) for (let k = 0; k < 4; k++) { po[k] += (mang[jm * 8 + k] + mang[jm * 8 + 4 + k]) / n; pg[k] += (mang[nL * 8 + k] + mang[nL * 8 + 4 + k]) / n; }
    });
  }
  for (const r of R) for (const k in r) r[k] /= nTay;
  return { R, po: po.map(x => x / nTay), pg: pg.map(x => x / nTay), mau: mau / nTay, cach: soCach / nTay, toi };
}
const tom = a => { const n = a.length, tb = a.reduce((x, y) => x + y) / n, s = Math.sqrt(a.reduce((x, y) => x + (y - tb) ** 2, 0) / (n - 1) / n); return { tb, sai: (T975[n - 1] || 1.96 + 2.5 / n) * s }; };
function gom(D, tra) {
  const tb = k => [0, 1, 2, 3].map(i => D.reduce((s, d) => s + d[k][i], 0) / D.length);
  return { bang: tra.map((T, q) => ({ tra: T, ...Object.fromEntries(['tren', 'duoi', 'goiY'].map(k => [k, tom(D.map(d => d.R[q][k]))])) })), gioi: tb('po'), goiY: tb('pg'), mau: tb('po') && D.reduce((s, d) => s + d.mau, 0) / D.length, cach: D.reduce((s, d) => s + d.cach, 0) / D.length };
}
const do_ = (nDot, nTay, nKho, hat, tra = [TRA]) => gom(Array.from({ length: nDot }, (_, i) => dot(nTay, nKho, hat + i, tra)), tra);
const inRa = r => {
  const p = x => `${x.tb.toFixed(2)}% ±${x.sai.toFixed(2)}`, q = a => a.map((x, i) => `${i} chi ${(x * 100).toFixed(2)}%`).join(', ');
  console.log(`moi tay: ${r.cach.toFixed(0)} cach dang xet, ${r.mau.toFixed(0)} tay nha cai\nnguoi gioi nhat an: ${q(r.gioi)}\ngoi y an: ${q(r.goiY)}`);
  for (const b of r.bang) console.log(`tra ${b.tra}: gioi nhat ${p(b.duoi)} den ${p(b.tren)} · can tren ${(b.tren.tb + b.tren.sai).toFixed(2)}% · goi y ${p(b.goiY)}`);
};
module.exports = { do_, dot, gom, inRa, nhaCai, lapBang, LA };
if (require.main === module && !process.env.NODE_TEST_CONTEXT) {
  const [d, t, k, h, ...tra] = process.argv.slice(2), T = tra.length ? tra.map(x => x.split(',').map(Number)) : [TRA], D = [];
  for (let i = 0; i < (+d || 10); i++) { D.push(dot(+t || 800, +k || 10000, (+h || 1) + i, T)); if (process.env.MB_GHI) require('node:fs').appendFileSync(process.env.MB_GHI, JSON.stringify(D[i]) + '\n'); }
  if (D.length > 1) inRa(gom(D, T)); else console.log(JSON.stringify(D[0]));
}
