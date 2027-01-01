// Dat hai cua doi nhau: mot nguoi (ruiRo) va nhieu tai khoan cung van (soiDoi). CHI ban DEV: khuyennap.js goi, LIVE khong chep tep nay.
// Khong viet tay bang "cua nao doi cua nao": lay chinh luat tro (choi.js LUAT), liet ke moi ket qua roi xem moi cua an thua ra sao. Tro them cua moi thi tu dung.
const { LUAT, xepLaiShoe } = require('./choi.js'), { VONG } = require('./dev/banchung-luat.js'), PHU = require('./dev/rongho-luat.js'); // PHU: cua phu Rong Ho
const CUA_TRO = ['baucua', 'xocdia', 'longho', 'baccarat', 'sicbo', 'roulette', 'duathu', 'longhoni']; // tro mot van dat duoc nhieu cua
const DOC = 1e4, LAY_MAU = 4000, nho = new Map();
const gocTro = tro => tro === 'longhoni' ? 'longho' : require('./naprut.js').BAN[tro] ?? tro; // ban VIP theo luat ban chung. Goi muon: naprut.js nap tep nay

// Moi ket qua cua tro voi xac suat bang nhau. It ket qua thi liet ke het; nhieu (xao bai) thi lay mau co dinh, khong doi giua cac lan chay
function ketQua(rut) {
  const ds = [], chon = [];
  for (;;) {
    let i = 0; const muc = [];
    ds.push(rut(n => { muc.push(n); return chon[i++] ?? (chon.push(0), 0); }));
    let k = muc.length - 1; while (k >= 0 && chon[k] === muc[k] - 1) k--;
    if (k < 0) return ds;
    chon[k]++; chon.length = k + 1;
    if (ds.length > LAY_MAU) break;
  }
  let s = 20261226; const r = n => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor(s / 2 ** 32 * n); };
  return Array.from({ length: LAY_MAU }, () => rut(r));
}
// lai[cua][k]: lai cua 1 chip dat o cua do khi ra ket qua k. C[cua][cua]: hiep phuong sai cua hai cua
function bang(tro) {
  tro = gocTro(tro); if (nho.has(tro)) return nho.get(tro);
  if (tro === 'loto') { const b = { n: 1, them: () => [0], hiep: () => 0 }; nho.set(tro, b); return b; } // moi nguoi mot to rieng, khong co cua nao doi cua nao
  xepLaiShoe(); const L = VONG[tro] ? { rut: VONG[tro].rut, tra: (c, k) => VONG[tro].tra(c.cua, k) } : tro === 'longho' ? { rut: LUAT.longho.rut, tra: (c, k) => LUAT.longho.tra(c, k) + PHU.tra(c.cua, k) } : LUAT[tro], kq = ketQua(r => L.rut(r)), lai = {}, C = {};
  const them = cua => { if (lai[cua]) return lai[cua]; const v = Float64Array.from(kq, k => L.tra({ cua: { [cua]: DOC } }, k) / DOC - 1); v.tb = v.reduce((a, b) => a + b, 0) / v.length; return lai[cua] = v; };
  const hiep = (x, y) => { const k = x < y ? x + '|' + y : y + '|' + x; if (C[k] !== undefined) return C[k]; const a = them(x), b = them(y); let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - a.tb) * (b[i] - b.tb); return C[k] = s / a.length; };
  xepLaiShoe(); const b = { n: kq.length, them, hiep }; nho.set(tro, b); return b;
}
// Phan that su chiu rui ro cua mot van nhieu cua. Hai cua gan nhu trai nhau han (tuong quan tu -0,85) thi tru cho nhau: 50 den 50 con 0, 70 den 30 con 40.
// Con lai mot cua: tinh tron so chip con. Con nhieu cua: muc thang thua trung binh |nhan - dat| tren moi ket qua, khong qua so con lai, nen phu gan het cua (35 so roulette moi so 10 chip, dat 350) chi con 28.
const TRAI = -.85;
function ruiRo(tro, cua, dat) {
  const b = bang(tro), ds = Object.entries(cua).filter(([, v]) => v > 0), lech = k => Math.sqrt(b.hiep(k, k)); let con = 0;
  for (const x of ds) for (const y of ds) if (x[0] < y[0] && x[1] > 0 && y[1] > 0 && lech(x[0]) > 0 && lech(y[0]) > 0 && b.hiep(x[0], y[0]) <= TRAI * lech(x[0]) * lech(y[0])) { const n = Math.min(x[1], y[1]); x[1] -= n; y[1] -= n; }
  const du = ds.filter(([, v]) => v > 0); for (const [, v] of du) con += v;
  if (du.length < 2) return Math.min(dat, con);
  const lai = du.map(([k, v]) => [b.them(k), v]); let t = 0;
  for (let i = 0; i < b.n; i++) { let s = 0; for (const [v, c] of lai) s += v[i] * c; t += Math.abs(s); }
  return Math.min(dat, con, Math.round(t / b.n));
}
const hiepCuoc = (b, x, y) => { let s = 0; for (const i in x) for (const j in y) s += x[i] * y[j] * b.hiep(i, j); return s; };


// ===== Nhieu tai khoan om hai ben =====
// Moi van chung cua A va B tren mot ban Casino Live cho mot tuong quan r giua tien an thua cua hai nguoi: -1 la doi nhau han (rong, ho), +1 la cung ben, gan 0 la khong lien quan.
// Chi tinh van co |r| >= .2, va coi do lon cuoc la do lech chuan cua tien an thua (cua an 1 gan bang tien dat).
const XA = .2, QUANH = 15 * 60000;
// Can tren xac suat hai nguoi chon cua doc lap ma lech ve phia doi nhau it nhat nhu vay (Chernoff). w: co cua tung van, s: tong doi - tong cung
function lnMayRui(w, s) {
  if (s <= 0) return 0;
  const m = Math.max(...w); let tot = 0;
  for (let i = -8; i <= 12; i++) { const l = 2 ** (i / 2) / m; let g = -l * s; for (const x of w) { const y = l * x; g += y + Math.log1p(Math.exp(-2 * y)) - Math.LN2; } if (g < tot) tot = g; }
  return tot;
}
// van: cac van Live cua A theo thu tu [{ van, ban, cua, khac: [{ pid, cua }] }]; lucCua(pid): Map (van + ban) -> { van, ban, cua } cua nguoi do; quen(pid): cung thiet bi hay gioi thieu nhau.
// ng (%, tru van): van it nhat bao nhieu van doi nhau; doi phan chip nam doi nhau; che phan cuoc cua A duoc ben kia do; chung cung vao cung ra; saiSo phan nghin, xac suat chon cua doc lap ma trung.
// Ba kieu, tra ve kieu dau tien thay (null: khong nghi):
//   cap:  mot nguoi om ben kia, lech 30-70 roi 70-30 cung thay vi xet TONG hai ben qua nhieu van, khong xet tung van.
//   nhom: hai den tam nguoi ngoi cung nhau ma cong lai thi gan het rui ro (100 = 50 + 50, hay doi vai nhau moi van).
//   xoay: nguoi den vai van roi thoi, lan nao cung o ben kia, het nguoi nay toi nguoi khac.
const NHOM_MAX = 8, SOT = .25, tongCua = (a, b) => { const o = { ...a }; for (const k in b) o[k] = (o[k] || 0) + b[k]; return o; };
function soiDoi({ van, lucCua, quen = () => false, ng }) {
  const cap = new Map(), A = []; let tongA = 0;
  for (const v of van) {
    const b = bang(v.ban), aa = Math.sqrt(hiepCuoc(b, v.cua, v.cua)); if (!(aa > 0)) continue;
    tongA += aa; const i = A.push({ ...v, b, aa }) - 1;
    for (const o of v.khac) {
      const bb = Math.sqrt(hiepCuoc(b, o.cua, o.cua)); if (!(bb > 0)) continue;
      const x = cap.get(o.pid) ?? cap.set(o.pid, { b: o.pid, n: 0, nDoi: 0, tA: 0, tB: 0, a: 0, bT: 0, doi: 0, cung: 0, w: [], luc: [], cua: new Map(), bang: 0 }).get(o.pid), r = hiepCuoc(b, v.cua, o.cua) / aa / bb;
      x.n++; x.tA += aa; x.tB += bb; x.luc.push(v.van); x.cua.set(i, o.cua); if (Math.abs(r) < XA) continue;
      const w = Math.min(aa, bb) * Math.min(1, Math.abs(r)); x.w.push(w);
      if (r < 0) { x.nDoi++; x.doi += w; x.a += aa; x.bT += bb; if (Math.abs(aa - bb) <= .1 * Math.max(aa, bb)) x.bang++; } else x.cung += w;
    }
  }
  const M = Math.max(1, cap.size), sai = Math.log(ng.saiSo / 1000), pt = (x, k) => x >= ng[k] / 100;
  // Cung vao cung ra: van chung tren moi van cua ca hai, tu van chung dau toi van chung cuoi, noi them 15 phut moi dau.
  // Can theo do lon cuoc, khong dem dau van: dem thi chi can them mot van 10 chip o ban khac la xuong duoi nguong. rieng: tong do lon cuoc cua B
  const chungCua = x => { if (x.chung !== undefined) return x.chung; const tu = x.luc[0] - QUANH, den = x.luc.at(-1) + QUANH, trong = v => v.van >= tu && v.van <= den, s = (x.tA + x.tB) / 2; let a = 0; x.rieng = 0; for (const v of A) if (trong(v)) a += v.aa; for (const v of lucCua(x.b).values()) if (trong(v)) { const b = bang(v.ban); x.rieng += Math.sqrt(Math.max(0, hiepCuoc(b, v.cua, v.cua))); }
    return x.chung = s / (s + Math.max(0, a - x.tA) + Math.max(0, x.rieng - x.tB)); };

  let hon = null;
  for (const x of cap.values()) {
    const q = quen(x.b); if (x.nDoi < (q ? Math.min(4, ng.van) : ng.van)) continue;
    const phan = x.doi / (x.doi + x.cung), can = Math.min(x.a, x.bT) / Math.max(x.a, x.bT), che = Math.min(x.a, x.bT) / tongA;
    if (!pt(phan, 'doi') || !pt(che, 'che') || !pt(can, 'che') || !pt(chungCua(x), 'chung')) continue;
    const ln = lnMayRui(x.w, x.doi - x.cung) + Math.log(M); if (!q && ln > sai) continue;
    if (!hon || ln < hon.ln) hon = { kieu: 'cap', ds: [x.b], n: x.n, doi: x.nDoi, phan, che, can, chung: x.chung, bang: x.bang / x.nDoi, ln, quen: q };
  }
  if (hon) return hon;
  if (A.length < ng.van) return null;

  // Nhom: gom dan nguoi lam tong rui ro cua ca nhom giam nhieu nhat
  const ung = [...cap.values()].filter(x => x.nDoi >= ng.van / 2 && x.tA >= tongA * .5 && pt(chungCua(x), 'chung')), nhom = [], cua = A.map(v => v.cua);
  let E = A.reduce((s, v) => s + v.aa ** 2, 0), tong2 = E;
  while (nhom.length < NHOM_MAX - 1 && ung.length) {
    let tot = null;
    for (const x of ung) { let g = 0, r = 0; for (const [i, c] of x.cua) { const vr = hiepCuoc(A[i].b, c, c); r += vr; g += vr + 2 * hiepCuoc(A[i].b, cua[i], c); } if (g < 0 && (!tot || g < tot.g)) tot = { x, g, r }; }
    if (!tot || -tot.g < .3 * tot.r) break;
    ung.splice(ung.indexOf(tot.x), 1); nhom.push(tot.x); E += tot.g; tong2 += tot.r; for (const [i, c] of tot.x.cua) cua[i] = tongCua(cua[i], c);
  }
  // Doi vai va doi cap nhau thi khong ai rieng le doi han voi A, gom dan khong thay: bat dau tu ca dam cung ngoi roi bot dan nguoi lam lech nhieu nhat
  if (!(nhom.length > 1 && E <= SOT * tong2)) {
    const ds = [...cap.values()].filter(x => x.tA >= tongA * .5 && pt(chungCua(x), 'chung')).sort((x, y) => y.chung - x.chung).slice(0, 14);
    nhom.length = 0; A.forEach((v, i) => { cua[i] = v.cua; for (const x of ds) if (x.cua.has(i)) cua[i] = tongCua(cua[i], x.cua.get(i)); });
    E = A.reduce((s, v, i) => s + hiepCuoc(v.b, cua[i], cua[i]), 0); tong2 = A.reduce((s, v) => s + v.aa ** 2, 0); const r = new Map(ds.map(x => [x, [...x.cua].reduce((s, [i, c]) => s + hiepCuoc(A[i].b, c, c), 0)])); for (const v of r.values()) tong2 += v;
    while (ds.length > 1 && (E > SOT * tong2 || ds.length > NHOM_MAX - 1)) {
      let tot = null; for (const x of ds) { let e = E; for (const [i, c] of x.cua) e += hiepCuoc(A[i].b, c, c) - 2 * hiepCuoc(A[i].b, cua[i], c); const k = e / (tong2 - r.get(x)); if (!tot || k < tot.k) tot = { x, e, k }; }
      E = tot.e; tong2 -= r.get(tot.x); ds.splice(ds.indexOf(tot.x), 1); for (const [i, c] of tot.x.cua) cua[i] = tongCua(cua[i], Object.fromEntries(Object.entries(c).map(([k, v]) => [k, -v])));
    }
    if (ds.length > 1) nhom.push(...ds);
  }
  if (nhom.length > 1 && E <= SOT * tong2) return { kieu: 'nhom', ds: nhom.map(x => x.b), n: A.length, sot: E / tong2, chung: Math.min(...nhom.map(x => x.chung)), quen: nhom.some(x => quen(x.b)) };

  // Xoay: chi dem nguoi ma gan het van cua ho la de choi voi A
  let ln = 0, a = 0, bT = 0; const xoay = [];
  for (const x of cap.values()) { if (x.n < 3 || x.nDoi < .9 * x.n) continue; chungCua(x); const d = x.nDoi * Math.LN2 - Math.log(M); if (d <= 0 || x.tB < .9 * x.rieng) continue; ln -= d; a += x.a; bT += x.bT; xoay.push(x); }
  const phu = new Set(xoay.flatMap(x => [...x.cua.keys()])).size, luot = xoay.reduce((s, x) => s + x.n, 0); // thay nhau ngoi: moi van gan nhu chi mot nguoi trong dam nay
  const che = Math.min(a, bT) / tongA, can = Math.min(a, bT) / Math.max(a, bT);
  return xoay.length > 1 && luot <= 1.2 * phu && ln < sai && pt(che, 'che') && pt(can, 'che') ? { kieu: 'xoay', ds: xoay.map(x => x.b), n: A.length, doi: xoay.reduce((s, x) => s + x.nDoi, 0), che, can, ln, quen: false } : null;
}

module.exports = { soiDoi, lnMayRui, CUA_TRO, bang, ruiRo, hiepCuoc, gocTro };
