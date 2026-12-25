// Do ti le thu ve cua nguoi choi Sam Loc truoc ba may, bang chinh ma cua tro (g/samloc.js). Moi bo bai choi 4 lan xoay ghe nen bot nhieu.
//   node test/samloc-do.js [kieu,kieu...] [phut] [hat] [so tien trinh]     (mac dinh: moi kieu, 1 phut, hat 1, 1 tien trinh)
//   don      danh don gian: chan duoc la chan, bo nho nhat it pha bai; khong bao Sam
//   channho  chan duoc la chan bang bo nho nhat, ke ca be bo
//   goiy     lam dung theo nut Goi y, khong bao Sam
//   may      danh va bao Sam y nhu may
//   gioi     nguoi gioi nhat dung duoc: dem bai, biet cach may danh (HOC: mo hinh hoc tu 400.000 nuoc cua may), tu moi nuoc da thay suy nguoc bai tung may,
//            choi thu 300 van cho moi nuoc voi may danh theo mo hinh do, va chon theo dung so chip nhan ve (ca phan hoan)
//   gioi2    nhu tren, 2000 the bai va 1000 van thu
// Doi luat, he so hay cach may danh thi do lai roi sua SM_DO va tran o g/samloc.js.
const fs = require('node:fs'), path = require('node:path'), { fork } = require('node:child_process');
const src = ['tienlen.js', 'samloc.js'].map(f => fs.readFileSync(path.join(__dirname, '../g', f), 'utf8').split('// ===== Giao dien')[0]).join('\n');
const G = new Function('face', 'fmt', 'rnd', 'tron', `${src}
  return { SM_GOC, SM_HOAN, SM_MAU, smTay, smThem, smChep, smBoRa, smChia, smNuoc, smNghi, smNenBao, smChanDuoc, smNhanh, smBuoc, smVanThu, smHat, smAn, smBoSo, smUngVien };`)(x => x, String, () => 0, x => x);
const { SM_GOC: [HE, HE_SAM], SM_HOAN, smTay, smThem, smChep, smBoRa, smChia, smNuoc, smChanDuoc, smBoSo } = G;

// ----- Mo hinh cach may danh: diem tuyen tinh cua tung nuoc, softmax. Hang 0: mo vong, hang 1: chan -----
const HOC = [
  [0, 0, 0, 0, 0, 0, 0, 0, -2.4654, .2646, -2.1731, 3.6879, 1.6426, -1.0561, .9472, -.1326, -.3619, .0514, 1.1405, -1.5425, 1.6988, .1281, -.2324, -.4650, .0469, -.8207],
  [-1.7432, -.5193, -.2988, .7026, .4814, -.6644, 2.2176, -.1709, -1.1655, .0819, -.9932, 1.6870, .2262, .3715, .9103, .6878, -.1747, -.0744, 1.1963, -.9690, 1.5209, .0374, -.2575, .9189, -.2230, .3785],
];
// Cung dang, hoc tu 52.804 nuoc cua chinh nguoi choi gioi: cach nguoi do di tiep trong van thu
const HOC_MINH = [
  [0, 0, 0, 0, 0, 0, 0, 0, -1.1172, -1.3308, -2.6043, 4.2816, .6759, -1.8197, .3599, .0707, -.6595, -.1793, 1.7993, -4.0072, 1.5785, 1.7269, -.0194, -.4004, .0345, .0677],
  [-.2056, -.9792, -.5090, .7974, .6316, -.8302, 1.2789, -.4800, -1.7405, .6516, -1.0378, .7093, .4186, 2.2940, .7459, .6954, -.5811, -.0610, 1.6018, -3.0811, 1.0583, 1.7591, -.0094, .9603, -.0208, .6569],
];
// q: { h: tay, n: [n1, n2, n3], ra, on, by, bo }
function dacTrung(q, v0, m) {
  const f = new Float64Array(26), [n1, n2, n3] = q.n, gap = Math.min(n1, n2, n3), h = q.h;
  if (m < 0) { f[0] = 1; f[1] = +(gap <= 2); f[2] = +(gap <= 4); f[3] = h.n / 10; f[4] = (q.on & 15) / 12; f[5] = +(q.by === 1); f[6] = (3 - (q.bo >> 1 & 1) - (q.bo >> 2 & 1) - (q.bo >> 3 & 1)) / 3; f[7] = +(h.n <= 4); return f; }
  const c = smChep(h); smBoRa(c, m); const a = smChia(c), r = m & 15, n = m >> 4 & 15, t = m >> 8, dv = a.v - v0;
  f[8] = dv / 100; f[9] = a.bo.length; f[10] = r / 12; f[11] = n / 5; f[12] = +(r === 12); f[13] = +(t === 3); f[14] = +(dv >= 100);
  let u = 0;
  if (t < 4) { for (let i = r + 1; i < 13; i++) { const k = 4 - h.c[i] - q.ra[i]; if (k >= n) u += t ? 1 : k; } u /= t ? 5 : 10; }
  else for (let i = 0, d = 0; i < 12; i++) { d = 4 - h.c[i] - q.ra[i] > 0 ? d + 1 : 0; if (d >= n && i > r) u += .2; }
  f[15] = u; f[16] = u * (gap <= 3); f[17] = +(u <= 0); f[18] = +(u <= 0 && f[9] <= 2); f[19] = n === 1 && n1 === 1 ? 1 - r / 12 : 0; f[20] = +(f[9] <= 1); f[21] = (gap <= 3) * n / 5; f[22] = +(t === 1); f[23] = +(t === 4); f[24] = f[8] * (gap <= 3); f[25] = +(r === 12 && h.n > 5);
  return f;
}
function diemNuoc(q, hoc = HOC) { // [cac nuoc], [diem]
  const l = smNuoc(q.h, q.on); if (!l.length) return [[-1], [0]];
  const het = l.find(m => (m >> 4 & 15) === q.h.n); if (het !== undefined) return [[het], [0]];
  if (q.on >= 0) l.push(-1); const W = hoc[q.on >= 0 ? 1 : 0], v0 = smChia(q.h).v;
  return [l, l.map(m => { const f = dacTrung(q, v0, m); let s = 0; for (let i = 0; i < 26; i++) s += W[i] * f[i]; return s; })];
}
function diHoc(q, rd, ngau) {
  const [l, s] = diemNuoc(q, ngau ? HOC : HOC_MINH); if (l.length === 1) return l[0];
  let b = 0, bv = -Infinity; for (let i = 0; i < l.length; i++) { const v = s[i] - (ngau ? Math.log(-Math.log(rd() * .999998 + 1e-6)) : 0); if (v > bv) { bv = v; b = i; } }
  return l[b];
}
const ghiRa = (ra, m) => { if (m < 0) return; const r = m & 15, n = m >> 4 & 15; if (m < 1024) ra[r] += n; else for (let i = 0; i < n; i++) ra[r - i]++; };
// So chip (lan muc dat) cua ghe 0 khi van thu xong
const nhan = s => s.thang === 0 ? s.sam === 0 ? HE_SAM : HE : s.sam === 0 ? 0 : SM_HOAN * (10 - s.h[0].n);
function hetHoc(s, rd, ra) {
  ra = ra.slice();
  for (let i = 0; i < 300; i++) {
    const q = s.luot, m = s.sam >= 0 ? G.smNhanh(s, q, rd) : diHoc({ h: s.h[q], n: [1, 2, 3].map(i => s.h[(q + i) & 3].n), ra, on: s.on, by: s.by < 0 ? -1 : (s.by - q) & 3, bo: (s.bo >> q | s.bo << 4 - q) & 15 }, rd, q !== 0);
    ghiRa(ra, m); if (G.smBuoc(s, q, m)) return nhan(s);
  }
  throw new Error('van khong dung');
}
// Kha nang (log) cac may da di dung nhu da thay neu dang cam cac tay bai tay[1..3]
function hopLy(v, tay) {
  const c = tay.map(smChep); let l = 0;
  for (let e = v.su.length - 1; e >= 0; e--) {
    const u = v.su[e], h = c[u.q], m = u.m;
    if (m >= 0) { const r = m & 15, n = m >> 4 & 15; for (let i = 0; i < n; i++) smThem(h, m < 1024 ? r : r - i); }
    if (v.sam >= 0) { if (m < 0 && smChanDuoc(h, u.on) >= 0) l -= 20; continue; }
    if (m < 0 && smChanDuoc(h, u.on) < 0) continue;
    const [ds, s] = diemNuoc({ h, n: u.n, ra: u.ra, on: u.on, by: u.by, bo: u.bo }); if (ds.length === 1) continue;
    const mx = Math.max(...s); l += s[Math.max(0, ds.indexOf(m))] - mx - Math.log(s.reduce((t, x) => t + Math.exp(x - mx), 0));
  }
  return l;
}
function chiaNgau(v, rd, an) {
  for (let i = an.length - 1; i > 0; i--) { const j = rd() * (i + 1) | 0, t = an[i]; an[i] = an[j]; an[j] = t; }
  rd(); let o = 0; return [v.h, ...[1, 2, 3].map(q => { const h = smTay(); for (let i = 0; i < v.n[q]; i++) smThem(h, an[o++]); return h; })];
}
function gioi(v, soBai, mau) {
  let con = G.smUngVien(v).map(m => ({ m, t: 0, n: 0 })); if (con.length === 1) return con[0].m;
  const rd = smBoSo(G.smHat({ ...v, muoi: 0x777 })), an = G.smAn(v), kho = [], w = []; if (v.n[1] + v.n[2] + v.n[3] <= 4) soBai = soBai / 3 | 0;
  for (let i = 0; i < soBai; i++) { const t = chiaNgau(v, rd, an); kho.push(t); w.push(hopLy(v, t)); }
  const mx = Math.max(...w); let tong = 0; for (let i = 0; i < soBai; i++) tong += w[i] = Math.exp(w[i] - mx);
  const vong = Math.ceil(Math.log2(con.length)), ngan = mau * Math.min(con.length, 6);
  for (let k = 0; k < vong; k++) {
    const lap = Math.max(4, Math.floor(Math.floor(ngan / vong) / con.length)), u0 = rd(); let cum = w[0], j = 0;
    for (let i = 0; i < lap; i++) {
      const u = (i + u0) / lap * tong; while (cum < u && j < soBai - 1) cum += w[++j];
      const h0 = rd() * 4294967296;
      for (const c of con) { const s = G.smVanThu(kho[j], v.on, v.by, v.bo, 0, v.sam), ra = v.ra.slice(); ghiRa(ra, c.m); c.t += G.smBuoc(s, 0, c.m) ? nhan(s) : hetHoc(s, smBoSo(h0), ra); c.n++; }
    }
    con.sort((a, b) => b.t * a.n - a.t * b.n); con = con.slice(0, (con.length + 1) >> 1);
  }
  return con[0].m;
}
function gioiBao(v, mau = 600) {
  if (smChia(v.h).bo.length > 6) return false;
  const rd = smBoSo(G.smHat({ ...v, muoi: 77 })), an = G.smAn(v), ra = new Int8Array(13); let a = 0, b = 0;
  for (let i = 0; i < mau; i++) { const t = chiaNgau(v, rd, an); a += hetHoc(G.smVanThu(t, -1, -1, 0, 0, 0), rd, ra); b += hetHoc(G.smVanThu(t, -1, -1, 0, v.dau, -1), rd, ra); }
  return a > b * 1.02;
}

// ----- Cac cach choi -----
function don(v) {
  const l = smNuoc(v.h, v.on); if (!l.length) return -1; let b = -1, bv = Infinity;
  for (const m of l) {
    const t = m >> 8, r = m & 15, n = m >> 4 & 15; if (n === v.h.n) return m;
    const c = smChep(v.h); smBoRa(c, m); let z = smChia(c).v;
    if (v.sam > 0) z = (t === 3 ? 1000 : 0) + r; else if (v.on >= 0) z += r * 4 + (t === 3 ? 30 : 0);
    else z += r * 6 + (r === 12 ? 150 * n : 0) + (t === 3 ? 100 : 0) - n * 15 + (v.n[1] === 1 && n === 1 ? 300 - 6 * r : 0);
    if (z < bv) { bv = z; b = m; }
  }
  return b;
}
const may = v => G.smNghi(v), khong = () => false;
const CACH = {
  don: [khong, don], channho: [G.smNenBao, v => v.on < 0 || v.sam === 0 ? may(v) : smChanDuoc(v.h, v.on)], goiy: [khong, v => G.smNghi(v, 12)], may: [G.smNenBao, may],
  gioi: [gioiBao, v => gioi(v, 600, 300)], gioi2: [gioiBao, v => gioi(v, 2000, 1000)],
};
function trang(h) { if (h.c[12] === 4) return 0; let d = 0, mx = 0, s = 0; for (let r = 0; r < 12; r++) mx = Math.max(mx, d = h.c[r] ? d + 1 : 0); for (const x of h.c) s += x >> 1; return mx >= 10 ? 1 : s >= 5 ? 2 : -1; }
// Mot van: nguoi choi ngoi ghe toi, ghe dau di truoc. Tra ve [thang thuong, Sam tron, phan hoan]
function van(tay, dau, toi, [bao, di]) {
  const w = [0, 1, 2, 3].map(i => (dau + i) & 3).map(q => [q, trang(tay[q])]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0];
  if (w) return [+(w[0] === toi), 0, 0];
  const s = { h: tay.map(smChep), p: [null, null, null, null], on: -1, by: -1, bo: 0, luot: dau, sam: -1, thang: -1 }, ra = new Int8Array(13);
  const nho = [0, 1, 2, 3].map(() => ({ bq: [], su: [] }));
  const thay = q => ({ h: s.h[q], n: [0, 1, 2, 3].map(i => s.h[(q + i) & 3].n), ra: ra.slice(), on: s.on, by: s.by < 0 ? -1 : (s.by - q) & 3, bo: (s.bo >> q | s.bo << 4 - q) & 15, sam: s.sam < 0 ? -1 : (s.sam - q) & 3, dau: (dau - q) & 3, muoi: 0, ...nho[q] });
  const q0 = [toi, ...[0, 1, 2, 3].map(i => (dau + i) & 3).filter(q => q !== toi)].find(q => (q === toi ? bao : G.smNenBao)(thay(q)));
  if (q0 !== undefined) s.sam = s.luot = q0;
  for (let i = 0; i < 400; i++) {
    const q = s.luot, v = thay(q), m = q === toi ? di(v) : may(v), on = s.on;
    nho.forEach((x, z) => { if (z === q) return; const k = (q - z) & 3; x.su.push({ q: k, m, on, n: v.n.slice(1), ra: v.ra, by: v.by, bo: v.bo }); if (m < 0) { const y = x.bq.find(y => y[0] === k && y[1] >> 4 === on >> 4); if (!y) x.bq.push([k, on]); else if (on < y[1]) y[1] = on; } });
    ghiRa(ra, m);
    if (G.smBuoc(s, q, m)) return s.thang === toi ? s.sam === toi ? [0, 1, 0] : [1, 0, 0] : [0, 0, s.sam === toi ? 0 : (10 - s.h[toi].n) / 10];
  }
  throw new Error('van khong dung');
}
function chay(kieu, ms, hat) {
  const rd = smBoSo(Math.imul(hat, 7919)), het = Date.now() + ms, o = { n: 0, t: [0, 0, 0], q: [0, 0, 0, 0, 0, 0] };
  while (Date.now() < het) {
    const d = Array.from({ length: 52 }, (_, i) => i >> 2); for (let i = 51; i > 0; i--) { const j = rd() * (i + 1) | 0, t = d[i]; d[i] = d[j]; d[j] = t; }
    const dau = rd() * 4 | 0, tay = [0, 1, 2, 3].map(q => { const h = smTay(); for (let i = 0; i < 10; i++) smThem(h, d[q * 10 + i]); return h; }), z = [0, 0, 0];
    for (let toi = 0; toi < 4; toi++) van(tay, dau, toi, CACH[kieu]).forEach((x, i) => { z[i] += x / 4; });
    o.n++; let k = 0; for (let i = 0; i < 3; i++) { o.t[i] += z[i]; for (let j = i; j < 3; j++) o.q[k++] += z[i] * z[j]; }
  }
  return o;
}
const gop = l => l.reduce((a, b) => ({ n: a.n + b.n, t: a.t.map((x, i) => x + b.t[i]), q: a.q.map((x, i) => x + b.q[i]) }));
// { van, thu, sai (95%), thang, sam, hoan }
function ket({ n, t, q }, he = [HE, HE_SAM, 1]) {
  const m = t.reduce((s, x, i) => s + x * he[i], 0) / n; let e = 0, k = 0;
  for (let i = 0; i < 3; i++) for (let j = i; j < 3; j++) e += (i === j ? 1 : 2) * he[i] * he[j] * q[k++];
  return { van: n * 4, thu: m, sai: 1.96 * Math.sqrt(Math.max(0, e / n - m * m) / n), thang: t[0] / n, sam: t[1] / n, hoan: t[2] / n };
}
module.exports = { chay, gop, ket, CACH, gioi, gioiBao, G };
if (require.main === module && process.send) process.on('message', ([k, ms, hat]) => { process.send(chay(k, ms, hat)); });
else if (require.main === module && !process.env.NODE_TEST_CONTEXT) (async () => {
  const [ds = Object.keys(CACH).join(), phut = 1, hat = 1, luong = 1] = process.argv.slice(2);
  for (const k of ds.split(',')) {
    if (!CACH[k]) { console.error('Không có kiểu ' + k); process.exit(1); }
    const l = await Promise.all(Array.from({ length: +luong }, (_, i) => new Promise((ok, no) => { const c = fork(__filename); c.on('message', x => { c.kill(); ok(x); }); c.on('error', no); c.send([k, phut * 60000, +hat + i * 1000]); })));
    const r = ket(gop(l)), p = x => (x * 100).toFixed(2);
    console.log(`${k.padEnd(8)} ${String(r.van).padStart(7)} ván | thu ${p(r.thu)}% ±${p(r.sai)} | về nhất ${p(r.thang)}%, Sâm trọn ${p(r.sam)}%, hoàn ${p(r.hoan)}% mức đặt`);
  }
})();
