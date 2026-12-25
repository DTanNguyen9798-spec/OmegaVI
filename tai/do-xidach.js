// Do ti le tra cua Xi Dach luat Viet (xi bang, ngu linh, nguong dan) truoc khi doi luat. Chay 1 tien trinh, khong nam trong test, khong dung ma cua tro.
//   node tai/do-xidach.js              do cac bang de xuat bang ba cach (khoang mot phut)
//   node tai/do-xidach.js quet         quet nguong nha cai, cach tinh A va muc an (chi cach A)
//   VAN=20000000 node tai/do-xidach.js  doi so van mo phong moi bang
// Cach A: quy hoach dong chinh xac, bo 52 la khong hoan lai, la up cua nha cai coi nhu chua biet cho toi luc so bai.
// Cach B: quy hoach dong viet rieng, xet truoc hai la dac biet roi giu rieng ket qua cho tung la up co the co.
// Cach C: mo phong tren 52 la that, hat co dinh, danh theo bang nuoc di lay tu cach A.
// A va B phai trung nhau toi 1e-9; C phai nam trong sai so.
const assert = require('node:assert');
// La: 0 = A, 1..8 = 2..9, 9 = 10/J/Q/K
const BO = [4, 4, 4, 4, 4, 4, 4, 4, 4, 16], BANG = 22, NGU = 23, XD = 24, XB = 25; // nhom bai: 0 quac, 1..21 diem thuong

// Luat: con/cai = diem it nhat de dan, a = cach tinh A, ngua = thay la dau cua nha cai, quacHoa = hai ben cung quac thi hoan
// hoa = tra ve khi bang diem thuong (1 = hoan, 0 = nha cai an); hai bai dac biet cung bac luon hoan
// an = tong tra ve cho 1 chip dat (ke ca von). viet: false = khong co xi bang, ngu linh (luat ban dang chay, chi cach A)
const LUAT = { con: 16, cai: 17, a: '1-10-11', ngua: true, quacHoa: false, hoa: 1, viet: true, an: { thuong: 2, ngu: 3, xd: 2.5, xb: 4 } };
const luat = o => ({ ...LUAT, ...o, an: { ...LUAT.an, ...o.an } });

// ===== Cach A =====
// t: tong khi moi A la 1; coA; n: so la
function diemA(L, t, coA, n) {
  if (!coA || (L.a === 'dangian' && n > 3)) return t;
  if (t + 10 <= 21) return t + 10;
  return L.a !== '1-11' && t + 9 <= 21 ? t + 9 : t;
}
const nhomHai = (L, x, y) => x + y === 0 ? L.viet ? XB : 0 : (!x && y === 9) || (!y && x === 9) ? XD : 0;
const traA = (L, me, b) => me === b ? me < NGU ? L.hoa : 1 : me > b ? me === XB ? L.an.xb : me === XD ? L.an.xd : me === NGU ? L.an.ngu : L.an.thuong : 0;
function cachA(L, nuoc) { // nuoc(diem, n): true = rut. Bo trong = toi uu
  const con = BO.slice(), nhoCai = L.nho ||= new Map(), bang = new Map(), vua = new Map(), NAM = L.viet ? 5 : 99;
  let conLai = 52;
  const lay = i => { con[i]--; conLai--; }, bo = i => { con[i]++; conLai++; };
  // Phan bo nhom bai nha cai khi con lai con[], la ngua u
  const cai = (khoa, u) => {
    let p = nhoCai.get(khoa); if (p) return p;
    p = new Float64Array(26);
    const di = (xs, t, coA, n) => {
      const d = diemA(L, t, coA, n);
      if (t > 21) { p[0] += xs; return; }
      if (n === NAM) { p[NGU] += xs; return; }
      if (d >= L.cai) { p[d] += xs; return; }
      const m = conLai;
      for (let i = 0; i < 10; i++) if (con[i]) { const q = xs * con[i] / m; lay(i); di(q, t + i + 1, coA || !i, n + 1); bo(i); }
    };
    const m = conLai;
    for (let h = 0; h < 10; h++) if (con[h]) {
      const q = con[h] / m, k = nhomHai(L, u, h); lay(h);
      if (k) p[k] += q; else di(q, u + h + 2, !u || !h, 2);
      bo(h);
    }
    nhoCai.set(khoa, p); return p;
  };
  // Gia tri mot the bai khi biet la ngua u (hoac ca phan bo khi la ngua bi giau: u = -1)
  const caiDay = (khoa, u) => {
    if (u >= 0) return cai(khoa, u);
    const k = khoa - 1; let p = nhoCai.get(k + .5); if (p) return p; // khoa rieng cho luc giau ca hai la
    p = new Float64Array(26); const m = conLai;
    for (let i = 0; i < 10; i++) if (con[i]) { const q = con[i] / m; lay(i); const r = cai(khoa + i + 1, i); bo(i); for (let j = 0; j < 26; j++) p[j] += q * r[j]; }
    nhoCai.set(k + .5, p); return p;
  };
  const so = (me, p) => { let s = 0; for (let b = 0; b < 26; b++) if (p[b]) s += p[b] * traA(L, me, b); return s; };
  const MU = [...Array(10)].map((_, i) => 6 ** i * 11);
  const V = (ma, u, t, coA, n) => { // tra ve gia tri
    const khoa = ma + u + 1; let v = vua.get(khoa); if (v !== undefined) return v;
    const d = diemA(L, t, coA, n);
    if (t > 21) v = L.quacHoa ? caiDay(khoa, u)[0] : 0;
    else if (n === NAM) v = so(NGU, caiDay(khoa, u));
    else {
      const dan = d >= L.con ? so(d, caiDay(khoa, u)) : -1;
      if (d === 21) v = dan; // 21 thi tu dung nhu ban dang chay
      else {
        let rut = 0; const m = conLai;
        for (let i = 0; i < 10; i++) if (con[i]) { const q = con[i] / m; lay(i); rut += q * V(ma + MU[i], u, t + i + 1, coA || !i, n + 1); bo(i); }
        const r = dan < 0 || (nuoc ? nuoc(d, n) : rut > dan);
        if (dan >= 0) bang.set(khoa, r);
        v = r ? rut : dan;
      }
    }
    vua.set(khoa, v); return v;
  };
  let tong = 0;
  for (const u of L.ngua ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [-1]) {
    const pu = u < 0 ? 1 : con[u] / 52; if (u >= 0) lay(u);
    for (let i = 0; i < 10; i++) { const pi = con[i] / conLai; lay(i);
      for (let j = 0; j < 10; j++) { const pj = con[j] / conLai; if (!pj) continue; lay(j);
        const k = nhomHai(L, i, j), ma = MU[i] + MU[j], x = pu * pi * pj;
        tong += x * (k ? so(k, caiDay(ma + u + 1, u)) : V(ma, u, i + j + 2, !i || !j, 2));
        bo(j); }
      bo(i); }
    if (u >= 0) bo(u);
  }
  return { tra: tong, bang };
}

// ===== Cach B ===== (khong dung ham nao cua cach A)
const tongB = (L, la) => { // moi cach gan gia tri cho tung la A
  let s = [0];
  for (const x of la) {
    const gia = x !== 0 ? [Math.min(x + 1, 10)] : L.a === '1-11' ? [1, 11] : L.a === 'dangian' && la.length > 3 ? [1] : [1, 10, 11];
    s = [...new Set(s.flatMap(a => gia.map(g => a + g)))];
  }
  return Math.max(0, ...s.filter(a => a < 22)); // 0 = quac
};
function cachB(L) {
  const nhoDiem = new Map(), diem = la => { const k = [...la].sort().join(''); let v = nhoDiem.get(k); if (v === undefined) nhoDiem.set(k, v = tongB(L, la)); return v; };
  const dem = la => { const c = BO.slice(); for (const x of la) c[x]--; return c; };
  const { thuong, ngu, xd, xb } = L.an, dacBiet = la => la.every(x => x === 0) ? 2 : la.includes(0) && la.includes(9) ? 1 : 0;
  const thang = (me, b, meNgu, bNgu) => { // gia tri tra khi nha cai dan
    if (!me) return L.quacHoa && !b ? 1 : 0;
    if (!b) return meNgu ? ngu : thuong;
    if (meNgu || bNgu) return meNgu && bNgu ? 1 : meNgu ? ngu : 0;
    return me > b ? thuong : me < b ? 0 : L.hoa;
  };
  function caiB(me, meNgu, la, c, m) {
    const b = diem(la);
    if (!b || la.length === 5 || b >= L.cai) return thang(me, b, meNgu, la.length === 5);
    let s = 0;
    for (let x = 9; x >= 0; x--) if (c[x]) { const n = c[x]; c[x]--; s += n * caiB(me, meNgu, [...la, x], c, m - 1); c[x]++; }
    return s / m;
  }
  // Vecto theo cap bai nha cai; nguoi choi chi quyet theo tong co trong so
  const giai = (u, nho, la) => {
    const khoa = [...la].sort().join(''); let r = nho.get(khoa); if (r) return r;
    const cap = u === null ? CAP : HO[u], goc = dem(la), me = diem(la), n5 = la.length === 5;
    const ts = cap.map(([x, y]) => { goc[x]--; const a = goc[x] + 1, b = goc[y]; goc[x]++; return a > 0 && b > 0 && !dacBiet([x, y]) ? a * b : 0; });
    const tinhCai = () => cap.map(([x, y], i) => { if (!ts[i]) return 0; const c = dem([...la, x, y]); return caiB(me, n5 && me > 0, [x, y], c, 50 - la.length); });
    if (!me) r = L.quacHoa ? tinhCai() : cap.map(() => 0);
    else if (n5 || me === 21) r = tinhCai();
    else {
      const rut = cap.map(() => 0);
      for (let x = 0; x < 10; x++) {
        if (goc[x] < 1) continue;
        const sau = giai(u, nho, [...la, x]);
        cap.forEach(([p, q], i) => { if (ts[i]) rut[i] += (goc[x] - (p === x) - (q === x)) / (50 - la.length) * sau[i]; });
      }
      r = rut;
      if (me >= L.con) { const dan = tinhCai(), g = v => v.reduce((s, z, i) => s + z * ts[i], 0); if (g(dan) >= g(rut)) r = dan; }
    }
    nho.set(khoa, r); return r;
  };
  const CAP = []; for (let x = 0; x < 10; x++) for (let y = 0; y < 10; y++) CAP.push([x, y]);
  const HO = [...Array(10)].map((_, u) => CAP.filter(c => c[0] === u));
  let s = 0, dayDu = 0;
  for (const u of L.ngua ? HO.keys() : [null]) {
    const nho = new Map(), cap = u === null ? CAP : HO[u];
    for (const [i, j] of CAP) {
      const c = BO.slice(), w0 = c[i]-- * c[j]--, mb = dacBiet([i, j]), v = mb ? null : giai(u, nho, [i, j]);
      cap.forEach(([x, y], k) => {
        const a = c[x]--, b = c[y]; c[x]++; if (a < 1 || b < 1) return;
        const w = w0 * a * b, bb = dacBiet([x, y]); dayDu += w;
        s += w * (mb || bb ? mb === bb ? 1 : mb > bb ? mb === 2 ? xb : xd : 0 : v[k]);
      });
    }
  }
  assert.equal(dayDu, 52 * 51 * 50 * 49);
  return s / dayDu;
}

// ===== Cach C =====
const hat = h => () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function cachC(L, bang, van, h) {
  const rd = hat(h), d = Uint8Array.from({ length: 52 }, (_, i) => i), dem = { xb: 0, xd: 0, ngu: 0, quac: 0, hoa: 0, thang: 0 };
  const la = i => Math.min(i % 13, 9), MU = [...Array(10)].map((_, i) => 6 ** i * 11);
  let s = 0, s2 = 0, vt = 0;
  const boc = () => { const j = vt + (rd() * (52 - vt) | 0), x = d[j]; d[j] = d[vt]; d[vt++] = x; return la(x); };
  const T = { t: 0, a: 0, n: 0, ma: 0 }, C = { t: 0, a: 0, n: 0, ma: 0 };
  const them = (o, x) => { o.t += x + 1; if (!x) o.a = 1; o.n++; o.ma += MU[x]; };
  const diem = o => { let v = o.t; if (o.a && !(L.a === 'dangian' && o.n > 3)) for (const g of L.a === '1-11' ? [10] : [9, 10]) if (o.t + g < 22) v = o.t + g; return v; };
  const hai = (x, y) => !x && !y ? 2 : x + y === 9 && (!x || !y) ? 1 : 0;
  for (let i = 0; i < van; i++) {
    vt = 0; T.t = T.a = T.n = T.ma = C.t = C.a = C.n = C.ma = 0;
    const a = boc(), u = boc(), b = boc(), up = boc(), m = hai(a, b), n = hai(u, up); let r;
    if (m || n) { r = m === n ? 1 : m > n ? m === 2 ? L.an.xb : L.an.xd : 0; if (m) dem[m === 2 ? 'xb' : 'xd']++; }
    else {
      them(T, a); them(T, b); them(C, u); them(C, up);
      while (T.t < 22 && T.n < 5) { const x = diem(T); if (x === 21 || (x >= L.con && !bang.get(T.ma + (L.ngua ? u + 1 : 0)))) break; them(T, boc()); }
      const quac = T.t > 21, ngu = !quac && T.n === 5; dem.quac += quac; dem.ngu += ngu;
      if (quac && !L.quacHoa) r = 0;
      else {
        while (C.t < 22 && C.n < 5 && diem(C) < L.cai) them(C, boc());
        const cq = C.t > 21, cn = !cq && C.n === 5, x = diem(T), y = diem(C);
        r = quac ? +cq : ngu ? cn ? 1 : L.an.ngu : cq ? L.an.thuong : cn ? 0 : x > y ? L.an.thuong : x === y ? L.hoa : 0;
      }
    }
    s += r; s2 += r * r; if (r === 1) dem.hoa++; else if (r > 1) dem.thang++;
  }
  const tb = s / van, dl = Math.sqrt(s2 / van - tb * tb);
  return { tra: tb, sai: 1.96 * dl / Math.sqrt(van), dl, dem };
}

// Kieu nguoi thuong, khong nhin la cua nha cai: (diem, so la) => rut? Duoi nguong dan thi luat bat rut
const KIEU = [
  ['dan ngay khi du diem', () => false],
  ['dan tu 17', d => d < 17],
  ['dan tu 18', d => d < 18],
  ['bon la duoi 18 thi thu ngu linh', (d, n) => n === 4 && d < 18],
];
const DE_XUAT = [
  ['Bang 1: nha cai 17, thuong 1:1', luat({ an: { thuong: 2, xd: 2.2, ngu: 2.5, xb: 3 } })],
  ['Bang 2: nha cai 17, thuong x1,9', luat({ an: { thuong: 1.9, xd: 2.5, ngu: 3, xb: 4 } })],
  ['Bang 3: nha cai 16, nha cai an hoa', luat({ cai: 16, hoa: 0, an: { thuong: 2, xd: 3, ngu: 2.5, xb: 4 } })],
];
const HIEN = luat({ con: 0, viet: false, a: '1-11', an: { thuong: 2, xd: 2.5 } });
const pt = (x, k = 3) => (100 * x).toFixed(k) + '%';
const giay = t => ((Date.now() - t) / 1000).toFixed(1) + ' s';

if (require.main !== module) module.exports = { cachA, DE_XUAT, diemA, nhomHai, traA }; // test/xidach.test.js so voi ma that cua tro
else if (process.argv[2] === 'quet') {
  const MUC = [[2, 2, 2, 2], [2, 3, 2, 2], [2, 2, 3, 2], [2, 2, 2, 3], [2, 3, 3, 4], [1.9, 3, 2.5, 4], [1.9, 3, 3, 4]];
  console.log('muc tra thuong/ngu linh/xi dach/xi bang:', MUC.map(m => m.join('/')).join('  '));
  for (const ngua of [true, false]) for (const a of ['1-10-11', '1-11', 'dangian']) for (const cai of [15, 16, 17]) {
    const nho = new Map();
    for (const [quacHoa, hoa] of [[false, 1], [false, 0], [true, 1], [true, 0]]) console.log(`la ngua ${ngua ? 'mo' : 'giau'} | A ${a} | cai ${cai} | hai quac ${quacHoa ? 'hoan' : 'thua'} | hoa ${hoa ? 'hoan' : 'thua'} |`,
      MUC.map(([thuong, ngu, xd, xb]) => pt(cachA({ ...luat({ a, cai, quacHoa, hoa, ngua, an: { thuong, ngu, xd, xb } }), nho }).tra, 2)).join(' '));
  }
} else {
  const VAN = +process.env.VAN || 4e6, dau = Date.now();
  console.log('Luat ban dang chay, toi uu:', pt(cachA(HIEN).tra), '| dung tu 17:', pt(cachA(HIEN, d => d < 17).tra));
  DE_XUAT.forEach(([ten, L], i) => {
    L.nho = new Map();
    const a = cachA(L), b = cachB(L), c = cachC(L, a.bang, VAN, 20261224 + i);
    console.log(`\n${ten} ${JSON.stringify({ ...L, nho: undefined })}\n  toi uu: A ${pt(a.tra, 6)} | B ${pt(b, 6)} | C ${pt(c.tra)} ± ${pt(c.sai)} (${VAN} van, do lech ${c.dl.toFixed(3)})`);
    console.log('  tan suat:', Object.entries(c.dem).map(([k, n]) => `${k} ${pt(n / VAN, 2)}`).join(', '));
    for (const [k, nuoc] of KIEU) console.log(`  ${k}: ${pt(cachA(L, nuoc).tra)}`);
    const g = cachA({ ...L, nho: new Map(), ngua: false }); console.log('  neu giau ca hai la nha cai, toi uu:', pt(g.tra));
    assert.ok(Math.abs(a.tra - b) < 1e-9, 'A va B lech nhau'); assert.ok(Math.abs(c.tra - a.tra) < c.sai * 2, 'C ngoai sai so');
  });
  console.log('\nA va B trung nhau, C trong sai so.', giay(dau));
}
