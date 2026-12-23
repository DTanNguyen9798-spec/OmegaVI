// Vet can cach giu bai toi uu cua Poker Doi Bai. Dung cho test/pokerdoi.test.js.
// Ca C(52,5) tay bai, moi tay 32 cach giu, moi cach xet het cac la co the rut.
// Gop chat dang cau (134.459 tay dai dien) va dung bao ham loai tru: N[T] = so tay nam la chua tap T theo tung bo,
// so lan rut ra bo c khi giu S va bo D = tong (-1)^|U-S| N[U] voi S <= U <= tay dau.
const C = Array.from({ length: 53 }, (_, n) => { const r = [1]; for (let k = 1; k <= 5; k++) r[k] = r[k - 1] * (n - k + 1) / k; return r; });
const BO = 9; // so bo co tra, dung thu tu bang PK
const chiSo = a => a.reduce((s, x, i) => s + C[x][i + 1], 0); // a tang dan
const HOAN = (() => { const ra = []; const di = (dau, con) => con.length ? con.forEach(x => di([...dau, x], con.filter(y => y !== x))) : ra.push(dau); di([], [0, 1, 2, 3]); return ra; })();
function moiTay(fn) { for (let a = 0; a < 48; a++) for (let b = a + 1; b < 49; b++) for (let c = b + 1; c < 50; c++) for (let d = c + 1; d < 51; d++) for (let e = d + 1; e < 52; e++) fn([a, b, c, d, e]); }
const la = x => [2 + (x >> 2), x & 3];

// xet(tay) tra ve vi tri bo trong bang (-1 la truot). Tra ve bang dem N va danh sach tay dai dien kem trong so
function dungBang(xet) {
  const N = Array.from({ length: 6 }, (_, k) => k < 5 ? new Int32Array(C[52][k] * BO) : null), bo = new Int8Array(C[52][5]), nang = new Int32Array(C[52][5]), t = [0, 0, 0, 0, 0];
  moiTay(h => {
    const i = chiSo(h), k = xet(h.map(la));
    bo[i] = k;
    if (k >= 0) for (let m = 0; m < 31; m++) { let n = 0, id = 0; for (let j = 0; j < 5; j++) if (m >> j & 1) id += C[h[j]][++n]; N[n][id * BO + k]++; }
    let nho = Infinity;
    for (const p of HOAN) {
      for (let j = 0; j < 5; j++) { const v = h[j] - (h[j] & 3) + p[h[j] & 3]; let q = j; while (q && t[q - 1] > v) { t[q] = t[q - 1]; q--; } t[q] = v; }
      const id = chiSo(t); if (id < nho) nho = id;
    }
    nang[nho]++;
  });
  const dd = [];
  moiTay(h => { const n = nang[chiSo(h)]; if (n) dd.push([h, n]); });
  return { N, bo, dd };
}

// Dem so lan ra tung bo cho ca 32 cach giu cua tay h (chi so 0..51 tang dan). f[m * BO + c], m la mat na la giu
function demGiu({ N, bo }, h, f = new Float64Array(32 * BO)) {
  f.fill(0);
  for (let m = 0; m < 32; m++) {
    let n = 0, id = 0; for (let j = 0; j < 5; j++) if (m >> j & 1) id += C[h[j]][++n];
    if (n === 5) { if (bo[id] >= 0) f[m * BO + bo[id]] = 1; } else for (let c = 0; c < BO; c++) f[m * BO + c] = N[n][id * BO + c];
  }
  for (let j = 0; j < 5; j++) for (let m = 0; m < 32; m++) if (!(m >> j & 1)) for (let c = 0; c < BO; c++) f[m * BO + c] -= f[(m | 1 << j) * BO + c];
  return f;
}
const soLa = Array.from({ length: 32 }, (_, m) => [0, 1, 2, 3, 4].filter(j => m >> j & 1).length);

// Ti le tra khi giu toi uu voi bang he so he, va xac suat tung bo theo dung cach giu do
function toiUu(bang, he) {
  const p = new Float64Array(BO), f = new Float64Array(32 * BO);
  let rtp = 0, tong = 0;
  for (const [h, w] of bang.dd) {
    demGiu(bang, h, f);
    let nhat = -1, mat = 0;
    for (let m = 0; m < 32; m++) { let s = 0; for (let c = 0; c < BO; c++) s += f[m * BO + c] * he[c]; const ev = s / C[47][5 - soLa[m]]; if (ev > nhat + 1e-12) { nhat = ev; mat = m; } }
    rtp += w * nhat; tong += w;
    for (let c = 0; c < BO; c++) p[c] += w * f[mat * BO + c] / C[47][5 - soLa[mat]];
  }
  return { rtp: rtp / tong, p: [...p].map(x => x / tong), tong, daiDien: bang.dd.length };
}
module.exports = { dungBang, demGiu, toiUu, la, BO };
