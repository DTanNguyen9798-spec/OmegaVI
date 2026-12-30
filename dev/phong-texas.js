// Chi ban DEV (dev/phong.js): Texas Hold'em khong gioi han o phong choi chung. Bon ghe, muc ban = mu lon, mu nho = nua mu lon.
// Luat thuan: chi dung so cua day da cam ket (rnd), khong Math.random, khong man hinh. Trang /toi nap dung tep nay de tinh lai (dev/tinhlai-tho.js).
//
// Chip: moi van mang vao ban nhieu nhat 100 mu lon (it chip hon thi mang het so dang co, it nhat 10 mu lon), phan khong cuoc tra lai khi xong van.
//
// TU HAI NGUOI THAT: chi nguoi that duoc chia bai, ghe tu dong ngoi ngoai. Pot chi co chip cua ho, phe lay tu pot, nha khong bao gio chi ra: biet bai nhau cung
// khong lay duoc chip cua nha. Cung cach voi Lieng (dev/phong-lieng.js).
// MOT NGUOI THAT: ban TAP. Van dien day du voi ba ghe tu dong nhung xong thi hoan du chip, khong an thua (noi.tap, dev/phong-chung.js). Poker khong gioi han
// voi doi thu co dinh thi nguoi choi gioi nao cung khai thac duoc (test/phong-texas-do.js do so that), nen khong cho an chip cua nha.
const { soNguoi } = require('./phong-chung.js');

const MAY = ['Quốc Bảo', 'Diễm My', 'Gia Huy'];
const BON = [0, 1, 2, 3], MUA = 100, IT = 10, PHE = 95;
const TEN = ['Mậu thầu', 'Một đôi', 'Hai đôi', 'Sám cô', 'Sảnh', 'Thùng', 'Cù lũ', 'Tứ quý', 'Thùng phá sảnh'];

// ---- So bai ----
// Diem cua dung nam la: hang * 15^5 roi toi cac la theo thu tu quan trong. Chat khong phan cao thap
function diem5(l) {
  const r = l.map(c => c[0]).sort((a, b) => b - a), thung = l.every(c => c[1] === l[0][1]);
  const dem = {}; for (const x of r) dem[x] = (dem[x] || 0) + 1;
  const nhom = Object.entries(dem).map(([x, n]) => [n, +x]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const sanh = nhom.length === 5 && (r[0] - r[4] === 4 ? r[0] : r[0] === 14 && r[1] === 5 ? 5 : 0);
  const hang = sanh && thung ? 8 : nhom[0][0] === 4 ? 7 : nhom[0][0] === 3 && nhom[1][0] === 2 ? 6 : thung ? 5 : sanh ? 4 : nhom[0][0] === 3 ? 3 : nhom[0][0] === 2 ? (nhom[1][0] === 2 ? 2 : 1) : 0;
  const khoa = sanh ? [sanh, 0, 0, 0, 0] : nhom.flatMap(([n, x]) => Array(n).fill(x));
  return khoa.reduce((s, x) => s * 15 + x, hang);
}
// Nam la manh nhat trong 5, 6 hay 7 la: { v, hang, ten, la }
function manhNhat(la) {
  let v = -1, chon = null;
  const n = la.length, duyet = (i, co) => {
    if (co.length === 5) { const d = diem5(co); if (d > v) { v = d; chon = co.slice(); } return; }
    for (let k = i; k <= n - (5 - co.length); k++) { co.push(la[k]); duyet(k + 1, co); co.pop(); }
  };
  duyet(0, []);
  const hang = Math.floor(v / 15 ** 5);
  return { v, hang, ten: hang === 8 && Math.floor(v / 15 ** 4) % 15 === 14 ? 'Sảnh rồng' : TEN[hang], la: chon };
}

// ---- Chia pot ----
// tong[i]: chip ghe i da bo vao ca van; up[i]: da up. Tra ve cac pot tu pot chinh toi pot phu: { so, ai: cac ghe duoc an }, va hoan[i]: phan khong ai theo (tra nguyen)
function chiaPot(tong, up) {
  const muc = [...new Set(tong.filter(x => x > 0))].sort((a, b) => a - b), pots = [], hoan = tong.map(() => 0);
  let truoc = 0;
  for (const m of muc) {
    const gop = tong.map((x, i) => x > truoc ? i : -1).filter(i => i >= 0), so = gop.reduce((s, i) => s + Math.min(tong[i], m) - truoc, 0);
    truoc = m;
    if (gop.length === 1) { hoan[gop[0]] += so; continue; }
    const ai = gop.filter(i => !up[i]), cuoi = pots.at(-1);
    if (cuoi && (!ai.length || String(cuoi.ai) === String(ai))) cuoi.so += so; else pots.push({ so, ai });
  }
  return { pots, hoan };
}

// ---- Van ----
const soLa = vong => [0, 3, 4, 5][vong];
const keSau = (g, i, dk) => BON.map(k => (i + 1 + k) % 4).find(j => dk(j));
const conBai = g => BON.filter(i => g.trong[i] && !g.up[i]);
const boChip = (g, i, so) => { const x = Math.min(so, g.con[i]); g.con[i] -= x; g.dat[i] += x; g.tong[i] += x; return x; };

function ketThuc(g) {
  g.done = true; g.turn = g.nut;
  const con = conBai(g), { pots, hoan } = chiaPot(g.tong, g.up);
  g.lat = con.length > 1;
  if (g.lat) g.vong = 3;
  const tay = g.lat ? Object.fromEntries(con.map(i => [i, manhNhat([...g.tay[i], ...g.bai])])) : {};
  g.pots = pots.map(p => {
    const ai = p.ai.length ? p.ai : con, cao = g.lat ? Math.max(...ai.map(i => tay[i].v)) : 0;
    return { so: p.so, ai, win: ai.length === 1 ? ai.slice() : ai.filter(i => tay[i].v === cao) };
  });
  g.hoan = hoan;
}
// Toi luot ai sau nuoc cua ghe i; het nguoi phai noi thi sang vong bai, het vong thi lat bai
function tiep(g, i) {
  if (conBai(g).length < 2) return ketThuc(g);
  for (;;) {
    const noi = conBai(g).filter(j => g.con[j] > 0);
    // Chi con mot nguoi con chip va ho khong thieu gi: khong con ai de cuoc voi nhau, lat not bai
    if (!(noi.length <= 1 && noi.every(j => g.dat[j] >= g.cao))) {
      const ke = keSau(g, i, j => noi.includes(j) && (!g.da[j] || g.dat[j] < g.cao));
      if (ke !== undefined) { g.turn = ke; return; }
    }
    if (g.vong === 3) return ketThuc(g);
    g.vong++; g.cao = 0; g.tang = g.muc; g.dat = [0, 0, 0, 0]; g.da = [false, false, false, false]; i = g.nut;
  }
}

// muc: mu lon. truoc: ghe giu nut van truoc. nguoi: ghe nao la nguoi that. mang: chip moi nguoi that mang vao van
function chia(muc, truoc, rnd, nguoi = [true], mang = []) {
  const bo = []; for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) bo.push([r, s]);
  for (let i = 51; i; i--) { const j = rnd(i + 1); [bo[i], bo[j]] = [bo[j], bo[i]]; }
  const mot = soNguoi(nguoi) < 2, trong = BON.map(i => mot || !!nguoi[i]);
  // Ghe tu dong (chi co o ban tap) mang 20 den 100 mu lon, de co pot phu
  const vao = BON.map(i => !trong[i] ? 0 : nguoi[i] ? mang[i] ?? MUA * muc : muc * (20 + rnd(MUA - 19)));
  const g = { muc, mot, trong, nguoi: BON.map(i => !!nguoi[i]), vao, con: vao.slice(), tong: [0, 0, 0, 0], dat: [0, 0, 0, 0], da: [false, false, false, false], up: trong.map(x => !x), cao: muc, tang: muc, vong: 0, done: false, lat: false, pots: null, hoan: null };
  const ke = i => keSau(g, i, j => trong[j]), dau = BON.filter(i => trong[i]);
  g.nut = truoc === null || truoc === undefined ? dau[rnd(dau.length)] : ke(truoc);
  g.sb = dau.length === 2 ? g.nut : ke(g.nut); g.bb = ke(g.sb);
  g.tay = BON.map(() => []);
  for (let v = 0, i = g.nut; v < 2; v++) for (let k = 0; k < dau.length; k++) { i = ke(i); g.tay[i].push(bo.pop()); }
  g.bai = [bo.pop(), bo.pop(), bo.pop(), bo.pop(), bo.pop()];
  boChip(g, g.sb, Math.floor(muc / 2)); boChip(g, g.bb, muc);
  g.turn = g.bb; tiep(g, g.bb);
  return g;
}
// Cac nuoc duoc phep cua ghe dang noi: theo = chip phai bo them (0 la duoc xem), toMin/toMax = tong cuoc cua vong sau khi to (null: khong duoc to)
function chon(g, i) {
  const theo = Math.min(g.cao - g.dat[i], g.con[i]), tran = g.dat[i] + g.con[i];
  // Da noi roi ma chi bi mot cu tat tay nho hon muc to toi thieu thi khong duoc to lai; khong con ai co chip de theo thi cung vay
  const duocTo = !g.da[i] && tran > g.cao && conBai(g).some(j => j !== i && g.con[j] > 0);
  return { theo: Math.max(0, theo), toMin: duocTo ? Math.min(g.cao + g.tang, tran) : null, toMax: duocTo ? tran : null };
}
// lenh: { viec: 'up' | 'xem' | 'theo' | 'to' | 'het', so } (so: tong cuoc cua vong nay sau khi to)
function di(g, ghe, lenh) {
  if (g.done || ghe !== g.turn) return null;
  let viec = lenh?.viec, so = lenh?.so;
  const c = chon(g, ghe);
  if (viec === 'het') {
    if (c.toMax !== null) { viec = 'to'; so = c.toMax; }
    else if (c.theo > 0 && c.theo === g.con[ghe]) viec = 'theo';
    else return null;
  }
  let say;
  if (viec === 'up') { g.up[ghe] = true; say = 'úp bài'; }
  else if (viec === 'xem') { if (c.theo) return null; say = 'xem bài'; }
  else if (viec === 'theo') { if (!c.theo) return null; boChip(g, ghe, c.theo); say = g.con[ghe] ? `theo ${c.theo}` : `tất tay ${g.dat[ghe]}`; }
  else if (viec === 'to') {
    if (c.toMax === null || !Number.isSafeInteger(so) || so < c.toMin || so > c.toMax) return null;
    const them = so - g.cao;
    boChip(g, ghe, so - g.dat[ghe]); g.cao = so;
    if (them >= g.tang) { g.tang = them; g.da = [false, false, false, false]; }
    say = g.con[ghe] ? `tố lên ${so}` : `tất tay ${so}`;
  } else return null;
  g.da[ghe] = true;
  tiep(g, ghe);
  return say;
}

// ---- Cach danh cua ghe tu dong va khi nguoi that het gio ----
// Suc bai 0..1 chi tu bai cua ghe do va bai chung da mo
function sucBai(g, i) {
  const [a, b] = g.tay[i].slice().sort((x, y) => y[0] - x[0]), chung = g.bai.slice(0, soLa(g.vong));
  if (!chung.length) {
    if (a[0] === b[0]) return Math.min(1, .5 + (a[0] - 2) / 22);
    return Math.max(0, (a[0] - 2) / 30 + (b[0] - 2) / 45 + (a[1] === b[1] ? .07 : 0) + (a[0] - b[0] === 1 ? .06 : a[0] - b[0] === 2 ? .03 : 0));
  }
  const m = manhNhat([a, b, ...chung]), bang = chung.length === 5 ? manhNhat(chung) : null;
  if (bang && m.v === bang.v) return .2;
  const tren = Math.max(...chung.map(c => c[0]));
  if (m.hang >= 3) return .9;
  if (m.hang === 2) return .8;
  if (m.hang === 1) return a[0] === b[0] && a[0] > tren || a[0] === tren || b[0] === tren ? .65 : .4;
  const chat = [0, 1, 2, 3].some(s => [a, b, ...chung].filter(c => c[1] === s).length === 4 && (a[1] === s || b[1] === s));
  return chung.length < 5 && chat ? .45 : .15;
}
function tuDong(g, ghe) {
  const c = chon(g, ghe);
  if (g.nguoi[ghe]) return { viec: c.theo ? 'up' : 'xem' }; // nguoi that het gio hay rot mang: khong tu bo them chip
  const s = sucBai(g, ghe), pot = g.tong.reduce((x, y) => x + y, 0), gia = c.theo / (pot + c.theo || 1);
  if (s >= .75 && c.toMax !== null) return { viec: 'to', so: Math.min(c.toMax, Math.max(c.toMin, g.cao + Math.floor(pot / 2))) };
  if (!c.theo) return { viec: 'xem' };
  return s >= .2 + gia && (c.theo <= g.con[ghe] / 4 || s >= .65) ? { viec: 'theo' } : { viec: 'up' };
}

// ---- Tra tien, man hinh ----
// Chip da cuoc: chip da bo vao tru phan khong ai theo (phan do chua bao gio roi tui: khong nam trong tra, khong tinh vao gioi han, lich su)
const dat = (g, ghe) => g.tong[ghe] - (g.hoan?.[ghe] ?? 0);
// Chip ghe nhan lai tu pot: phan thang chia deu (chip le cho ghe gan ben trai nut truoc) roi tru phe tren phan cua tung nguoi
function tra(g, ghe, muc, tile) {
  const pt = Math.min(99, tile ?? PHE);
  let ra = 0;
  for (const p of g.pots) {
    const ds = BON.map(k => (g.nut + 1 + k) % 4).filter(j => p.win.includes(j)), k = ds.indexOf(ghe);
    if (k >= 0) ra += Math.floor((Math.floor(p.so / ds.length) + (k < p.so % ds.length ? 1 : 0)) * pt / 100);
  }
  return ra;
}
// Van dang choi: bai cua nguoi khac, bai chung chua mo va bo bai khong bao gio nam trong day. Xong van thi LAT HET (tay moi ghe duoc chia, ke ca ghe da up, va du nam la
// chung): bien lai mo hat de kiem cong bang nen ai cung dung lai duoc, che o man chi lam nguoi ta tuong la con kin
function xem(g, ghe) {
  return {
    hand: ghe === null ? null : g.tay[ghe].slice(), mot: g.mot, muc: g.muc, trong: g.trong.slice(), up: g.up.slice(), vao: g.vao.slice(), con: g.con.slice(), dat: g.dat.slice(), tong: g.tong.slice(),
    cao: g.cao, vong: g.vong, chung: g.bai.slice(0, g.done ? 5 : soLa(g.vong)), nut: g.nut, sb: g.sb, bb: g.bb, turn: g.turn, done: g.done,
    ...(!g.done && ghe === g.turn && { chon: chon(g, ghe) }),
    ...(g.done && {
      lat: g.lat, pots: g.pots.map(p => ({ so: p.so, ai: p.ai.slice(), win: p.win.slice() })), hoan: g.hoan.slice(),
      hands: BON.map(i => g.trong[i] ? g.tay[i].slice() : null),
      ten: BON.map(i => g.lat && g.trong[i] && !g.up[i] ? manhNhat([...g.tay[i], ...g.bai]).ten : null),
    }),
  };
}

module.exports = {
  tro: 'texas', soGhe: 4, kmMotNguoi: true, tuGop: true, may: MAY, mucDs: [10, 20, 50, 100, 200, 500, 1000, 5000], MUA, IT,
  chia, di, xem, chon, tuDong, tra, manhNhat, chiaPot, sucBai,
  coc: muc => MUA * muc, toiThieu: muc => IT * muc, tap: g => g.mot, dat,
  luot: g => g.turn, xong: g => g.done, thang: g => g.nut, // nut chuyen sang ghe ke o van sau
};
