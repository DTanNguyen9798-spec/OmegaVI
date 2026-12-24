// May Sam: bai la 13 so dem theo bac (khong xet chat). Nuoc: t*256 + n*16 + bac tren cung; -1 la bo luot. t 0..3 = rac, doi, ba, quy; 4 = sanh
const M = (t, n, r) => t * 256 + n * 16 + r, mT = m => m >> 8, mN = m => m >> 4 & 15, mR = m => m & 15;
const chan = (m, on) => (m >> 4 === on >> 4 && (m & 15) > (on & 15)) || (mT(m) === 3 && (on & 15) === 12 && mT(on) <= 1);
function nuocCua(h, on, out) {
  out.length = 0;
  for (let r = 0; r < 13; r++) for (let k = 1; k <= h[r]; k++) { const m = M(k - 1, k, r); if (on < 0 || chan(m, on)) out.push(m); }
  for (let r = 0, d = 0; r < 12; r++) { d = h[r] ? d + 1 : 0; for (let L = 3; L <= d; L++) { const m = M(4, L, r); if (on < 0 || chan(m, on)) out.push(m); } }
  return out;
}
const bo_ = (h, m) => { const r = mR(m), n = mN(m); if (mT(m) < 4) h[r] -= n; else for (let i = 0; i < n; i++) h[r - i]--; };
const soLa = h => { let s = 0; for (let r = 0; r < 13; r++) s += h[r]; return s; };

// ===== Chia tay bai thanh bo "nhe" nhat (nho ket qua theo so dem co so 5) =====
const P5 = Array.from({ length: 13 }, (_, i) => 5 ** i);
const nang = (r, len, k) => len > 1 ? 1 : r === 12 ? (k === 1 ? .25 : .3) : k === 1 ? 1 + (11 - r) * .05 : k === 2 ? 1 + (11 - r) * .02 : k === 3 ? .95 : .4;
const nho = new Map([[0, { v: 0, bo: [] }]]);
function tach(c, key) {
  let best = nho.get(key);
  if (best) return best;
  let r = 0; while (!c[r]) r++;
  let v = Infinity, m = 0, con = null;
  const thu = (len, k, mm) => {
    let kk = key;
    for (let i = 0; i < len; i++) { c[r + i] -= k; kk -= k * P5[r + i]; }
    const x = tach(c, kk), tong = nang(r, len, k) + x.v;
    for (let i = 0; i < len; i++) c[r + i] += k;
    if (tong < v) { v = tong; m = mm; con = x; }
  };
  for (let k = 1; k <= c[r]; k++) thu(1, k, M(k - 1, k, r));
  for (let len = 1; r + len <= 12 && c[r + len - 1]; len++) if (len >= 3) thu(len, 1, M(4, len, r + len - 1));
  best = { v, bo: [m, ...con.bo] };
  if (nho.size > 400000) { nho.clear(); nho.set(0, { v: 0, bo: [] }); }
  nho.set(key, best);
  return best;
}
const khoa = h => { let k = 0; for (let r = 0; r < 13; r++) k += h[r] * P5[r]; return k; };
const chia = h => tach(h, khoa(h));

// ===== Cach danh nhanh dung trong van choi thu =====
// s: { h: 4 mang dem, n: so la, on, by, bo: mat na da bo luot, luot, sam }
const tam = [];
function nhanh(s, q, rd) {
  const h = s.h[q], on = s.on, plan = chia(h).bo;
  let gap = 14; for (let i = 0; i < 4; i++) if (i !== q && s.n[i] < gap) gap = s.n[i];
  if (on < 0) {
    if (plan.length === 1) return plan[0];
    const ke = s.n[(q + 1) & 3];
    let best = 0, bv = 1e9;
    for (const m of plan) {
      const t = mT(m), r = mR(m), v = s.sam === q ? -r - (t === 3 ? 20 : 0) + rd() : r - mN(m) * .9 + (r === 12 ? 14 : 0) + (t === 3 ? 9 : 0) + (ke === 1 && mN(m) === 1 ? 16 - r : 0) + rd() * 3;
      if (v < bv) { bv = v; best = m; }
    }
    return best;
  }
  let best = -1;
  for (const m of plan) if (chan(m, on) && (best < 0 || mR(m) < mR(best))) best = m;
  if (best >= 0) {
    if (mT(best) !== 3 && mR(best) === 12 && s.sam < 0 && gap > 5 && s.n[q] > 6 && mR(on) < 10 && rd() < .5) return -1;
    return best;
  }
  nuocCua(h, on, tam);
  if (!tam.length) return -1;
  let v = 1e9;
  for (const m of tam) { const x = mR(m) + mT(m) * (mT(m) === 3 ? 10 : 0); if (x < v) { v = x; best = m; } }
  return best;
}
// Di mot nuoc; tra ve true neu xong van (s.thang)
function di(s, q, m) {
  if (m >= 0) {
    bo_(s.h[q], m); s.n[q] -= mN(m); s.on = m; s.by = q;
    if (!s.n[q] || (s.sam >= 0 && q !== s.sam)) { s.thang = q; return true; }
  } else s.bo |= 1 << q;
  let r = q; do r = (r + 1) & 3; while (s.bo >> r & 1);
  s.luot = r;
  if (r === s.by) { s.on = -1; s.bo = 0; }
  return false;
}
function choiHet(s, rd) { for (let i = 0; i < 200; i++) { const q = s.luot; if (di(s, q, nhanh(s, q, rd))) return s.thang; } throw new Error('van khong dung'); }

function boSo(hat) { return () => { hat = (hat + 0x6D2B79F5) | 0; let t = Math.imul(hat ^ hat >>> 15, 1 | hat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Co bo nao chan duoc on (khong dung mang tam)
function chanDuoc(h, on) {
  const t = mT(on), r = mR(on), n = mN(on);
  if (r === 12 && t <= 1) for (let i = 0; i < 12; i++) if (h[i] === 4) return true;
  if (t < 4) { for (let i = r + 1; i < 13; i++) if (h[i] >= n) return true; return false; }
  for (let i = 0, d = 0; i < 12; i++) { d = h[i] ? d + 1 : 0; if (d >= n && i > r) return true; }
  return false;
}
// Rut thu bai con an. v: { h: dem bai minh, n: so la 4 nha, ra: dem da danh, me, boQua: [[ghe, nuoc tren ban]] }
function rutBai(v, rd, an, phat) {
  for (let lan = 0; ; lan++) {
    for (let i = an.length - 1; i > 0; i--) { const j = rd() * (i + 1) | 0, t = an[i]; an[i] = an[j]; an[j] = t; }
    const tay = [null, null, null, null]; let o = 0;
    for (let q = 0; q < 4; q++) {
      if (q === v.me) { tay[q] = v.h; continue; }
      const c = new Int8Array(13); for (let i = 0; i < v.n[q]; i++) c[an[o++]]++; tay[q] = c;
    }
    // nha da bo luot truoc mot bo thi it kha nang dang cam bai chan duoc bo do
    let w = 1;
    for (const [q, on] of v.boQua) if (q !== v.me && chanDuoc(tay[q], on)) w *= phat;
    if (lan >= 3 || rd() < w) return tay;
  }
}
const CFG = { mau: 240, mo: 9, phat: .35 };
// Chon nuoc. v: { h, n, ra, on, by, bo, me, sam, boQua }. tien(thang) cho diem cua minh
function chon(v, hat, cfg = CFG) {
  const moves = nuocCua(v.h, v.on, []);
  if (!moves.length) return -1;
  const tong = soLa(v.h);
  for (const m of moves) if (mN(m) === tong) return m;
  const rd = boSo(hat);
  if (v.sam === v.me) { // dang bao Sam: ra bo nao cung khong duoc de bi chan
    if (v.on >= 0) return moves[0];
  }
  let xep = moves.map(m => { const c = v.h.slice(); bo_(c, m); return { m, v: chia(c).v + mR(m) * .06 - mN(m) * .15 }; }).sort((a, b) => a.v - b.v).slice(0, cfg.mo).map(o => o.m);
  if (v.on >= 0) {
    let nhoNhat = moves[0]; for (const m of moves) if (mR(m) + (mT(m) === 3 ? 20 : 0) < mR(nhoNhat) + (mT(nhoNhat) === 3 ? 20 : 0)) nhoNhat = m;
    if (!xep.includes(nhoNhat)) xep.push(nhoNhat);
    xep.push(-1);
  } else for (const m of chia(v.h).bo) if (!xep.includes(m)) xep.push(m);
  if (xep.length === 1) return xep[0];
  const an = [];
  for (let r = 0; r < 13; r++) for (let i = v.h[r] + v.ra[r]; i < 4; i++) an.push(r);
  let con = xep.map(m => ({ m, tong: 0, n: 0 }));
  const vong = Math.ceil(Math.log2(con.length)), ngan = cfg.mau * Math.min(con.length, 6);
  for (let k = 0; k < vong; k++) {
    const lap = Math.max(4, Math.floor(ngan / vong / con.length));
    for (let i = 0; i < lap; i++) {
      const tay = rutBai(v, rd, an, cfg.phat), h0 = rd() * 4294967296 | 0;
      for (const c of con) {
        const s = { h: tay.map(x => x.slice()), n: v.n.slice(), on: v.on, by: v.by, bo: v.bo, luot: v.me, sam: v.sam, thang: -1 };
        const r2 = boSo(h0);
        const thang = di(s, v.me, c.m) ? s.thang : choiHet(s, r2);
        c.tong += thang === v.me ? 1 : 0; c.n++;
      }
    }
    con.sort((a, b) => b.tong / b.n - a.tong / a.n);
    con = con.slice(0, Math.ceil(con.length / 2));
  }
  return con[0].m;
}
// Kha nang bao Sam tron lot va kha nang thang khi khong bao, deu bang choi thu
function doSam(h, me, turn, hat, mau) {
  const rd = boSo(hat), an = [];
  for (let r = 0; r < 13; r++) for (let i = h[r]; i < 4; i++) an.push(r);
  let bao = 0, khong = 0;
  const v = { h, n: [10, 10, 10, 10], me, boQua: [] };
  for (let i = 0; i < mau; i++) {
    const tay = rutBai(v, rd, an, 1);
    for (const sam of [me, -1]) {
      const s = { h: tay.map(x => x.slice()), n: [10, 10, 10, 10], on: -1, by: -1, bo: 0, luot: sam < 0 ? turn : me, sam, thang: -1 };
      if (choiHet(s, rd) === me) sam < 0 ? khong++ : bao++;
    }
  }
  return { bao: bao / mau, khong: khong / mau };
}
module.exports = { M, mT, mN, mR, chan, nuocCua, bo_, soLa, chia, nhanh, di, choiHet, boSo, chon, doSam, CFG };
