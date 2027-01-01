// Van do MAY CHU rut ket qua va giu chip. DEV gan vao (dev.js); LIVE chi khi bat MAY_CHU_GIU_CHIP (server.js), mac dinh khong co duong nay.
// Trinh duyet chi gui cua va muc dat. May chu kiem, rut bang crypto, tru va tra chip, ghi van trong MOT giao dich roi moi tra loi.
//   ma: ma van do trinh duyet dat, giu nguyen khi gui lai. Da co ma do thi tra lai ket qua cu, khong tinh lan nua.
// CHUA DU de chan sua chip: PUT /api/save van nhan nguyen vi vi cac tro khac con tinh o trinh duyet. Chuyen het roi moi khoa duong do.
const crypto = require('node:crypto');
const { nap } = require('./maychoi.js');
const { hopCuoc } = require('./soi.js'), GIU = 30 * 864e5;

// He so theo muc quan tri dat (CFG.tile), cung cong thuc voi g/tile.js; khong dat thi x2
const heTaiXiu = p => p === undefined ? 2 : Math.round(p / 100 / (105 / 216) * 100) / 100;
// Chip le lam tron len voi co hoi dung bang phan le, nhu tron() o games.js
let nguon = n => crypto.randomInt(n); // voiNguon() doi tam sang so cua van (cam ket bam, DEV)
const tron = x => { const n = Math.round(x); return Math.abs(x - n) < 1e-6 ? n : Math.floor(x) + (nguon(2 ** 32) / 2 ** 32 < x - Math.floor(x)); };
// Dung lai dung luat va bang tra cua ban choi o trinh duyet: nap ca bo tro nhu sanh (maychoi.js), nhu live.js
const L = nap();
const { BC, XD, SB, bnShoe, bnBacPlay, bnBacBack, BN_BAC_CUA, bnLhWin, bnLhBack, sbBack } = L('({ BC, XD, SB, bnShoe, bnBacPlay, bnBacBack, BN_BAC_CUA, bnLhWin, bnLhBack, sbBack })');
const { BN_WHEEL, BN_OUT, PK, pkRank, RV_BAG, RV_LINES, rvLine, TB, knMul } = L('({ BN_WHEEL, BN_OUT, PK, pkRank, RV_BAG, RV_LINES, rvLine, TB, knMul })');
// Bo 416 la cua Baccarat, Rong Ho giu thu tu tu van truoc: xep lai nhu moi de ket qua chi phu thuoc so cua van
const SHOE_MOI = L('BN_SHOE.slice()');
const xepLaiShoe = () => L('BN_SHOE').splice(0, SHOE_MOI.length, ...SHOE_MOI);
// Chay fn() voi so lay tu r. caHop: ca phan lam tron chip trong hop luat (tron cua games.js) cung lay tu r; ban bai thi khong, vi may nghi nuoc bang so rieng
function voiNguon(r, fn, caHop) {
  const cu = nguon, hop = caHop && L('window'), cr = hop && hop.crypto;
  nguon = r;
  xepLaiShoe();
  if (hop) hop.crypto = { getRandomValues: a => { for (let i = 0; i < a.length; i++) a[i] = r(2 ** 32); return a; } };
  try { return fn(); } finally { nguon = cu; if (hop) hop.crypto = cr; }
}
// Quan tri doi muc tra thi tinh bang chinh g/tile.js roi tra bang ve mac dinh ngay
function theoTile(id, tile, tinh) {
  if (tile === undefined) return tinh();
  const i = JSON.stringify(id);
  L(`TILE.ap(${JSON.stringify({ [id]: tile })}, ${i})`);
  try { return tinh(); } finally { L(`TILE.ap({}, ${i})`); }
}
// No hu: rut rieng sau ket qua, khong nhin nguoi choi, cung dieu kien voi g/tile.js (muc sai hay vuot khoang thi khong rut)
function mucHu(tro, cfg, tile) {
  const h = cfg.tile?.[`hu:${tro}`];
  if (!h) return null;
  const i = JSON.stringify(tro);
  L(`TILE.ap(${JSON.stringify({ ...(tile !== undefined && { [tro]: tile }), [`hu:${tro}`]: h })}, ${i})`);
  try { const x = L(`TILE.hu[${i}]`); return x ? { n: x.n, x: x.x } : null; } finally { L(`TILE.ap({}, ${i})`); }
}
// Trinh duyet gui muc hu dang hien cho nguoi choi: khac voi muc dang ap thi khong nhan cuoc
const khacHu = (c, h) => 'hu' in c && (c.hu?.n !== h?.n || c.hu?.x !== h?.x);
// Tro dat nhieu cua: cuoc.cua = { cua: chip }. Moi cua la tong cac lan bam (moi lan 10..10 trieu, games.js) nen chi chan duoi, nhu ban choi. Tra ve tong dat
function tongCua(c, ds) {
  const o = c.cua;
  if (o === null || typeof o !== 'object' || Array.isArray(o)) return 0;
  let s = 0;
  for (const [k, v] of Object.entries(o)) { if (!ds.has(k) || !Number.isSafeInteger(v) || v < 10) return 0; s += v; }
  return s;
}
const nhieuCua = (id, ds, rut, tra) => { const tap = new Set(ds); return { kiem: c => tongCua(c, tap), rut, tra: (c, kq, tile) => theoTile(id, tile, () => tra(c.cua, kq)) }; };
const tong = a => a.reduce((s, x) => s + x, 0);
const MUC_CU = 3600000;
// Baccarat: moi cua la tong cac lan bam nen khong co tran, chi can ghep duoc tu cac muc. Dung ghepMuc (config.js) trong hop luat nhu g/ban.js, soi.js; goi DEV tinh cung co hop nay
const dungCua = (ds, n) => L('ghepMuc')(n, ds);
// Tro mot muc dat: cuoc.muc; dung(cuoc) kiem phan lua chon con lai
const motMuc = (id, rut, tra, dung = () => true) => ({ kiem: c => hopCuoc(c.muc) && dung(c) ? c.muc : 0, rut, tra: (c, kq, tile) => theoTile(id, tile, () => tra(c, kq)) });
// Keno: 1 den 10 so khac nhau trong 1..40
const soKeno = c => Array.isArray(c.so) && c.so.length >= 1 && c.so.length <= 10 && new Set(c.so).size === c.so.length && c.so.every(n => Number.isInteger(n) && n >= 1 && n <= 40);
// Tro quay hinh: ca van (chuoi no, luot mien phi) rut mot lan bang chinh ham round cua ban choi, duoi muc tra dang dat
const quayHinh = (id, ten) => motMuc(id, (r, bai, c, tile) => theoTile(id, tile, () => L(ten).round(c.muc, r)), (c, kq) => kq.total);
// Xao 52 la nhu deck() o games.js
function xaoBai(r) {
  const d = [];
  for (let v = 2; v < 15; v++) for (let s = 0; s < 4; s++) d.push([v, s]);
  for (let i = 51; i; i--) { const j = r(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
const BC_CON = Object.keys(BC);
// Moi tro: kiem(cuoc) tra ve tong dat, 0 la khong hop le; rut(r, bai, cuoc, tile): r(n) la so deu trong [0, n), bai la bo bai sap san cua DEV; tra(cuoc, kq, tile): tong nhan lai
const LUAT = {
  taixiu: {
    kiem: c => (c.cua === 'tai' || c.cua === 'xiu') && hopCuoc(c.muc) ? c.muc : 0,
    rut: r => [r(6) + 1, r(6) + 1, r(6) + 1],
    tra: (c, d, tile) => { const s = d[0] + d[1] + d[2], ba = d[0] === d[1] && d[1] === d[2]; return !ba && (s >= 11) === (c.cua === 'tai') ? tron(c.muc * heTaiXiu(tile)) : 0; },
  },
  baucua: nhieuCua('baucua', BC_CON, r => [1, 2, 3].map(() => BC_CON[r(6)]),
    (b, kq) => Object.entries(b).reduce((s, [k, v]) => { const n = kq.filter(x => x === k).length; return s + (n ? tron(v * (L('window.tile')('baucua')?.[n] ?? n + 1)) : 0); }, 0)),
  xocdia: nhieuCua('xocdia', Object.keys(XD), r => [1, 2, 3, 4].map(() => r(2)),
    (b, kq) => Object.entries(b).reduce((s, [k, v]) => s + (XD[k][2](tong(kq)) ? tron(v * XD[k][1]) : 0), 0)),
  longho: nhieuCua('longho', ['d', 't', 'h'], (r, bai) => { const [d, t] = bai ?? bnShoe(2, r); return { d, t, win: bnLhWin(d, t) }; }, (b, kq) => bnLhBack(b, kq.win)),
  baccarat: nhieuCua('baccarat', BN_BAC_CUA, (r, bai) => { const l = bai ?? bnShoe(6, r); let i = 0; return bnBacPlay(() => l[i++]); }, (b, kq) => bnBacBack(b, kq)),
  sicbo: nhieuCua('sicbo', Object.keys(SB), r => [r(6) + 1, r(6) + 1, r(6) + 1], (b, kq) => sbBack(b, kq)),
  // r(37) la vi tri o tren banh xe, khong phai so (kich ban DEV cung tinh theo vi tri)
  roulette: nhieuCua('roulette', [...Array.from({ length: 37 }, (_, i) => 'n' + i), ...Object.keys(BN_OUT)], r => ({ n: BN_WHEEL[r(37)] }), (b, kq) => L('TILE.ban')('roulette', b, kq)),
  keno: motMuc('keno', r => { const a = Array.from({ length: 40 }, (_, i) => i + 1); for (let i = 0; i < 10; i++) { const j = i + r(40 - i); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, 10); },
    (c, kq) => tron(c.muc * knMul(c.so.length, kq.filter(n => c.so.includes(n)).length)), soKeno),
  poker: motMuc('poker', (r, bai) => (bai ?? xaoBai(r)).slice(0, 5), (c, kq) => { const k = pkRank(kq); return k < 0 ? 0 : tron(c.muc * PK[k][1]); }),
  loto: motMuc('loto', r => ({ bi: L('loRut')(r) }), (c, kq) => tron(c.muc * L('loXet')(c.to, kq.bi).he), c => L('loHopTo')(c.to)),
  duathu: nhieuCua('duathu', L('DT.map(x => x[0])'), r => ({ thu: L('dtRut')(r) }), (b, kq) => L('dtTra')(b, kq.thu)),
  thabi: motMuc('thabi', r => { const p = [0]; for (let i = 0; i < 8; i++) p.push(p[i] + r(2)); return p; },
    (c, kq) => tron(c.muc * TB[c.lv][1][kq[8]]), c => typeof c.lv === 'string' && Object.hasOwn(TB, c.lv)),
  ...Object.fromEntries(['denlong', 'trungthu'].map(id => [id, quayHinh(id, `SL_GAME.${id}`)])),
  ...Object.fromEntries(['caoboi', 'movang', 'rongbien', 'xuongkeo'].map(id => [id, quayHinh(id, `QY.${id}`)])),
  ruong: motMuc('ruong', r => Array.from({ length: 9 }, () => RV_BAG[r(RV_BAG.length)]),
    (c, kq) => tron(tong(RV_LINES.map(l => rvLine(l.map(i => kq[i])))) * c.muc / 5)),
  // Lo 5: tro mot buoc
  baicao: motMuc('baicao', (r, bai) => { const d = bai ? [...bai] : xaoBai(r), me = [], cai = []; for (let i = 0; i < 3; i++) { me.push(d.pop()); cai.push(d.pop()); } return { me, cai }; },
    (c, kq) => { const he = L('bcXet')(kq.me, kq.cai).he; return he === 1 ? c.muc : tron(c.muc * he); }),
  vongquay: motMuc('vongquay', r => ({ i: r(L('VQ_HE').length) }), (c, kq) => tron(c.muc * L('VQ_HE')[kq.i])),
  ...Object.fromEntries([['thantai', 'tnVan'], ['khongoc', 'ncVan']].map(([id, van]) => [id, motMuc(id, (r, bai, c, tile) => theoTile(id, tile, () => L(van)(c.muc, r)), (c, kq) => kq.total)])),
  vuontrai: quayHinh('vuontrai', 'VT'),
  // The cao: may chu ghi luon tam the (song) de lan luu sau cua trinh duyet khong khac gi
  caothe: {
    ...motMuc('caothe', (r, bai, c, tile) => theoTile('caothe', tile, () => { const k = L('ctHang')(r); return { o: L('ctXep')(k, r), he: k < 0 ? 0 : L('CT_HE')[k] }; }), (c, kq) => tron(c.muc * kq.he)),
    song: (c, kq, tra) => ({ bet: c.muc, o: kq.o, he: kq.he, back: tra, done: true, mo: false }),
  },
};

// ===== Tro nhieu buoc: may chu giu van do trong bang choi_do, trinh duyet chi nhan phan nguoi choi duoc thay (xem) =====
const { XD_LUAT, xdDuDan, xdHet, xdKet, ctMul, hnDau, hnMul, TV, TV_MAX, tvMul, KB_TRAPS, kbMul } = L('({ XD_LUAT, xdDuDan, xdHet, xdKet, ctMul, hnDau, hnMul, TV, TV_MAX, tvMul, KB_TRAPS, kbMul })');
const { pkRank: bacBai, PD_HE, pdRut, LT, LT_TANG, ltRut, ltMul } = L('({ pkRank, PD_HE, pdRut, LT, LT_TANG, ltRut, ltMul })');
const ltTra = g => tron(g.bet * ltMul(g.lv, g.n));
const mucHop = c => hopCuoc(c.muc) ? c.muc : 0, tai = c => c.cua === 'tai' || c.cua === 'xiu';
const bocLa = r => [r(13) + 2, r(4)];
// mo.dat(c): chip phai dat, 0 la cuoc sai; mo.lam(c, r, bai) tra ve van moi. xong(g): van vua mo da ngã ngu (tra ve chip nhan)
// mo.loi(c, chip): cau bao vi sao khong mo duoc du chip du dat, '' la duoc; mo.itNhat(c): tong dat it nhat de choi tiep duoc, gioi han cua nguoi choi xet theo so nay (Lieng)
// viec[ten](g, c, r): null la khong hop le, undefined la van con, so la van xong voi chip nhan. them: viec nay dat them chip
// Moi phep tinh he so chay duoi muc tra ghi luc mo van (g.tile), nhu g/tile.js
function doanCaoThap(g, cao, r) {
  const n = cao ? 14 - g.c[0] : g.c[0] - 2;
  if (!n) return null;
  const m = ctMul(n), c = bocLa(r), dung = cao ? c[0] > g.c[0] : c[0] < g.c[0];
  g.c = c;
  if (!dung) return 0;
  g.pot *= m; g.n++;
}
function moHaiNhip(g, r) {
  g.d.push(r(6) + 1, r(6) + 1);
  const t = tong(g.d) >= 11;
  return tong(g.bets.map(b => b.tai === t ? Math.floor(b.n * b.m + 1e-6) : 0));
}
const capBen = g => Math.floor(g.bet * tvMul(g.lv, g.n) + 1e-6), layKho = g => Math.floor(g.bet * kbMul(g.n, g.open.length) / 100);
const NHIEU = {
  xidach: {
    mo: { dat: mucHop, lam: (c, r, bai) => { const d = bai ? [...bai] : xaoBai(r); return { bet: c.muc, d, me: [d.pop(), d.pop()], b: [d.pop(), d.pop()], luat: XD_LUAT }; } },
    xong: g => xdHet(g) ? xdKet(g, tron) : undefined,
    // Chua du 16 diem thi khong duoc dan (van chia theo luat cu khong co nguong nay)
    viec: { rut: g => { g.me.push(g.d.pop()); if (xdHet(g)) return xdKet(g, tron); }, dung: g => xdDuDan(g) ? xdKet(g, tron) : null },
    // La up cua nha cai va bo bai khong roi may chu khi van chua xong
    xem: g => ({ bet: g.bet, me: g.me, b: g.done ? g.b : [g.b[0], null], ...(g.luat && { luat: g.luat }), ...(g.done && { back: g.back }) }),
  },
  caothap: {
    mo: { dat: mucHop, lam: (c, r) => ({ bet: c.muc, pot: c.muc, n: 0, c: bocLa(r) }) },
    viec: { cao: (g, c, r) => doanCaoThap(g, true, r), thap: (g, c, r) => doanCaoThap(g, false, r), lay: g => g.n ? Math.floor(g.pot) : null },
    xem: g => ({ bet: g.bet, pot: g.pot, n: g.n, c: g.c }),
  },
  hainhip: {
    mo: { dat: c => tai(c) ? mucHop(c) : 0, lam: (c, r) => { const m = hnDau(); return { d: [r(6) + 1], bets: [{ tai: c.cua === 'tai', n: c.muc, m }] }; } },
    viec: {
      them: (g, c, r) => { const t = c.cua === 'tai'; g.bets.push({ tai: t, n: c.muc, m: hnMul(g.d[0], t) }); return moHaiNhip(g, r); },
      xem: (g, c, r) => moHaiNhip(g, r),
    },
    them: { them: c => tai(c) ? mucHop(c) : 0 },
    tong: g => tong(g.bets.map(b => b.n)),
    xem: g => ({ d: g.d, bets: g.bets }),
  },
  thuyen: {
    mo: { dat: c => typeof c.lv === 'string' && Object.hasOwn(TV, c.lv) ? mucHop(c) : 0, lam: c => ({ bet: c.muc, lv: c.lv, n: 0 }) },
    viec: {
      song: (g, c, r) => { if (r(100) >= Math.round(TV[g.lv][1] * 100)) { g.sunk = true; return 0; } if (++g.n === TV_MAX) return capBen(g); },
      ben: g => g.n ? capBen(g) : null,
    },
    xem: g => ({ bet: g.bet, lv: g.lv, n: g.n, ...(g.sunk && { sunk: true }) }),
  },
  khobau: {
    mo: { dat: c => KB_TRAPS.includes(c.n) ? mucHop(c) : 0, lam: (c, r) => {
      const all = Array.from({ length: 25 }, (_, i) => i);
      for (let i = 0; i < c.n; i++) { const j = i + r(25 - i); [all[i], all[j]] = [all[j], all[i]]; }
      return { bet: c.muc, n: c.n, traps: all.slice(0, c.n), open: [] };
    } },
    viec: {
      lat: (g, c) => {
        const i = c.i;
        if (!Number.isInteger(i) || i < 0 || i > 24 || g.open.includes(i)) return null;
        if (g.traps.includes(i)) { g.hit = i; return 0; }
        g.open.push(i);
        if (g.open.length === 25 - g.n) return layKho(g);
      },
      lay: g => g.open.length ? layKho(g) : null,
    },
    // Vi tri bay chi gui khi van da xong
    xem: g => ({ bet: g.bet, n: g.n, open: g.open, traps: g.done ? g.traps : [], ...(g.hit >= 0 && { hit: g.hit }), ...(g.done && { back: g.back }) }),
  },
  // La thay chi rut luc Doi (nhu ban choi): trong van dang do khong co ket qua nao de doc truoc
  pokerdoi: {
    mo: { dat: mucHop, lam: (c, r, bai) => ({ bet: c.muc, c: (bai ? [...bai] : xaoBai(r)).slice(0, 5), giu: [0, 0, 0, 0, 0], he: [...PD_HE], done: false }) },
    viec: { doi: (g, c, r) => {
      if (!Array.isArray(c.giu) || c.giu.length !== 5 || !c.giu.every(x => x === 0 || x === 1)) return null;
      g.giu = [...c.giu]; g.c = pdRut(g.c, g.giu, r);
      const k = bacBai(g.c);
      return k < 0 ? 0 : tron(g.bet * g.he[k]);
    } },
    xem: g => ({ bet: g.bet, c: g.c, giu: g.giu, he: g.he, done: !!g.done, ...(g.done && { back: g.back }) }),
  },
  // Bay cua mot tang chi rut luc chon o
  leothap: {
    mo: { dat: c => typeof c.lv === 'string' && Object.hasOwn(LT, c.lv) ? mucHop(c) : 0, lam: c => ({ bet: c.muc, lv: c.lv, n: 0, h: [] }) },
    viec: {
      chon: (g, c, r) => {
        const o = c.o;
        if (!Number.isInteger(o) || o < 0 || o >= LT[g.lv][1]) return null;
        const b = ltRut(g.lv, o, r);
        g.h.push({ c: o, b });
        if (b.includes(o)) { g.fell = true; return 0; }
        if (++g.n === LT_TANG) return ltTra(g);
      },
      lay: g => g.n ? ltTra(g) : null,
    },
    xem: g => ({ bet: g.bet, lv: g.lv, n: g.n, h: g.h, ...(g.fell && { fell: true }), ...(g.done && { back: g.back }) }),
  },
};
// Dieu bay theo gio may chu: diem dut c rut luc tha, khong roi may chu khi dieu con bay
const { dvPoint, dvMul, dvResolve, DV_N, DV_MIN, DV_MAX } = L('({ dvPoint, dvMul, dvResolve, DV_N, DV_MIN, DV_MAX })');
const dvKetVan = (g, res) => { g.out = res.win ? res.m : 0; return res.win ? Math.floor(g.bet * res.m / 100) : 0; };
NHIEU.dieu = {
  mo: { dat: c => c.auto === 0 || (Number.isInteger(c.auto) && c.auto >= DV_MIN && c.auto <= DV_MAX) ? mucHop(c) : 0, lam: (c, r) => ({ bet: c.muc, auto: c.auto, c: dvPoint(r(DV_N) + 1), t0: Date.now() }) },
  xong: g => g.c < DV_MIN ? dvKetVan(g, { win: false }) : undefined,
  viec: {
    xem: g => { const res = dvResolve(g, Date.now()); if (res) return dvKetVan(g, res); },
    lay: g => {
      const now = Date.now(); let res = dvResolve(g, now);
      if (!res) { const m = dvMul(now - g.t0); if (m < DV_MIN) return null; res = { win: true, m }; }
      return dvKetVan(g, res);
    },
  },
  xem: g => ({ bet: g.bet, auto: g.auto, ms: Date.now() - g.t0, ...(g.done && { c: g.c, t0: g.t0, out: g.out, back: g.back }) }),
};
// Ban ca: trinh duyet gui tung loat vien DA TRUNG ca (vien truot khong gui, khong tru); may chu tru gia tung vien va rut bat hay khong.
// Vi tri ca van o trinh duyet: khai trung con nao cung vay, vi moi loai deu co ti le tra rieng cua no va moi vien deu tra tien
const CA_TRO = L('Object.keys(LU_VUNG)').map(String), CA_LOAT = 40; // so vien nhieu nhat mot loat/*{DEV*/
// CA_THEM: tro dung may ban ca nhung khong phai vung cua g/luoi.js (dev/xathan-may-chu.js). Khong dua vao CA_TRO: danh sach do phai khop g/choi.js
const CA_THEM = new Set(), laCa = tro => CA_TRO.includes(tro) || CA_THEM.has(tro);/*LIVE:}*/
const caMe = () => ({ done: false, bet: 0, back: 0, shots: 0, air: 0, airN: 0, got: {}, may: 1 }); // cung hinh voi luFresh (g/luoi.js); air luon 0: vien dang bay chua tru chip
// Chay tinh() duoi dung cau hinh dang ap cua tro (muc tra, tung loai ca, hu, sanh, phao) roi tra hop ve mac dinh
function theoCa(tro, cfg, tinh) {
  const i = JSON.stringify(tro), muc = Object.fromEntries(Object.entries(cfg.tile || {}).filter(([k]) => k === tro || k.split(':')[1] === tro));
  L(`CFG.sanh = ${JSON.stringify(cfg.sanh || {})}; CFG.phao = ${JSON.stringify(cfg.phao || {})}; luVg = ${i}; TILE.ap(${JSON.stringify(muc)}, ${i})`);
  try { return tinh(); } finally { L(`TILE.ap({}, ${i}); luVg = 'luoi'; CFG.sanh = {}; CFG.phao = {}`); }
}
// Bai doi khang: may chu chia, giu bai ba may va noc, danh luon cac nuoc cua may sau moi nuoc cua nguoi choi.
// g.di: [[nuoc, ban nguoi choi thay sau nuoc do], ...] gui kem cau tra loi de trinh duyet dien lai, khong luu. nho(g): ghe di truoc van sau
const { tlNew, tlDanh, tlMayDi, tlCode, tlPrize, DL_TOIDA, dlTra } = L('({ tlNew, tlDanh, tlMayDi, tlCode, tlPrize, DL_TOIDA, dlTra })');
const { smNew, smBao, smDanh, smMay, smTra } = L('({ smNew, smBao, smDanh, smMay, smTra })');
const { pmDeal, pmTake, pmDiscard, pmBotStep, pmKey, pmPrize } = L('({ pmDeal, pmTake, pmDiscard, pmBotStep, pmKey, pmPrize })');
const up = l => l.map(() => null), cheTay = g => g.hands.map((h, p) => p && !g.done ? up(h) : h); // bai cua may chi con so la khi van chua xong
// nguoi(g): ban DEV co quan tri ngoi ghe may thi tra ve nuoc quan tri chon { viec, la }, hoac 'cho' de dung van lai doi (dev/ban-may-chu.js); null thi may tu di
function doiKhang({ mo, viec, may, thay, tra, xem, nho }) {
  const ghi = (g, nuoc) => { if (!nuoc) throw new Error('Máy đi nước sai'); (g.di ||= []).push([nuoc, JSON.parse(JSON.stringify(xem(g)))]); };
  const toi = (g, nguoi) => {
    for (let i = 0; !g.done && g.turn; i++) {
      if (i > 300) throw new Error('Ván không dừng');
      const l = nguoi?.(g); if (l === 'cho') break;
      ghi(g, (l && thay(g, l)) || may(g));
    }
    return g.done ? tra(g) : undefined;
  };
  return {
    mo: { dat: mo.dat, lam: (c, r, bai, truoc, nguoi, cap) => { const g = mo.lam(c, bai ? [...bai] : xaoBai(r), truoc, r); if (cap) g.cap = cap; ghi(g, { deal: 1 }); toi(g, nguoi); return g; } },
    xong: g => g.done ? tra(g) : undefined,
    viec: {
      ...Object.fromEntries(Object.entries(viec).map(([k, f]) => [k, (g, c, r, nguoi) => { const nuoc = g.turn ? null : f(g, c); if (!nuoc) return null; ghi(g, nuoc); return toi(g, nguoi); }])),
      may: (g, c, r, nguoi) => { if (!g.turn) return null; const back = toi(g, nguoi); return g.di ? back : null; }, // van dang dung cho ghe quan tri: di tiep
    },
    thay, xem, nho,
  };
}
// Cach danh cua ba ghe may, goi khi toi luot may: nhan ca van, tu danh mot nuoc cho ghe g.turn roi tra ve nuoc do. Doi cach nghi cua may thi doi o day
const MAY_BAI = { tienlen: g => tlDanh(g, g.turn, tlMayDi(g, g.turn)), demla: g => tlDanh(g, g.turn, tlMayDi(g, g.turn)), samloc: g => smMay(g), phom: pmBotStep };
const tienLen = (id, dat, lam, tra) => doiKhang({
  mo: { dat, lam: (c, bai, truoc) => lam(c, bai.map(tlCode), truoc ?? null) }, tra, nho: g => g.win,
  may: g => MAY_BAI[id](g), thay: (g, l) => tlDanh(g, g.turn, l.viec === 'bo' ? null : l.la.map(tlCode)),
  viec: { danh: (g, c) => Array.isArray(c.la) && c.la.length <= 13 && c.la.every(Number.isInteger) ? tlDanh(g, 0, [...c.la]) : null, bo: g => tlDanh(g, 0, null) },
  xem: g => ({ bet: g.bet, ...(g.gia && { gia: g.gia }), hands: cheTay(g), turn: g.turn, must: g.must, table: g.table, by: g.by, prev: g.prev, passed: g.passed, say: g.say, done: g.done, ...(g.done && { win: g.win, white: g.white }) }),
});
NHIEU.tienlen = tienLen('tienlen', mucHop, (c, bai, truoc) => tlNew(c.muc, truoc, bai), g => g.win === 0 ? tlPrize(g.bet/*{DEV*/, g.tile/*LIVE:}*/) : 0);
// Dem La: muc la gia mot la, giu truoc 26 la la so thua nhieu nhat nen vi khong bao gio am; bo ngang thi chip giu truoc van nam trong van do
NHIEU.demla = tienLen('demla', c => mucHop(c) && DL_TOIDA * c.muc <= 1e7 ? DL_TOIDA * c.muc : 0, (c, bai, truoc) => Object.assign(tlNew(DL_TOIDA * c.muc, truoc, bai), { gia: c.muc }), dlTra);
// Sam Loc: nguoi di truoc rut bang so cua van. Tra loi bao Sam cung la mot nuoc: nguoi choi (turn 0) truoc, roi tung may. he: he so luc chia. muoi (so rieng cho may nghi) khong gui ra
const smNuocCua = (g, l) => g.hoi ? ['bao', 'khong'].includes(l.viec) ? smBao(g, g.turn, l.viec === 'bao') : null : ['danh', 'bo'].includes(l.viec) ? smDanh(g, g.turn, l.viec === 'bo' ? null : l.la) : null;
NHIEU.samloc = doiKhang({
  mo: { dat: mucHop, lam: (c, bai, truoc, r) => smNew(c.muc, truoc ?? r(4), bai.map(tlCode), r(2 ** 31)) }, tra: g => smTra(g, tron),
  may: g => MAY_BAI.samloc(g), thay: (g, l) => smNuocCua(g, { viec: l.viec, la: l.la && l.la.map(tlCode) }),
  viec: { danh: (g, c) => Array.isArray(c.la) && c.la.length <= 10 && c.la.every(Number.isInteger) ? smNuocCua(g, { viec: 'danh', la: [...c.la] }) : null, bo: g => smNuocCua(g, { viec: 'bo' }), bao: g => smNuocCua(g, { viec: 'bao' }), khong: g => smNuocCua(g, { viec: 'khong' }) },
  xem: g => ({ bet: g.bet, he: g.he, hands: cheTay(g), dau: g.dau, turn: g.turn, hoi: g.hoi, sam: g.sam, table: g.table, by: g.by, prev: g.prev, ra: g.ra, passed: g.passed, bq: g.bq, say: g.say, done: g.done, ...(g.done && { win: g.win, white: g.white, chan: g.chan, back: g.back }) }),
});
// Mot nuoc Phom cua ghe g.turn. got chi gui cho chinh nguoi choi (ghe 0), la may boc thi khong lo
function phomDi(g, viec, la) {
  const p = g.turn, c = viec === 'boc' ? g.stock.at(-1) : viec === 'an' ? g.last?.c : null;
  if (viec === 'danh') { const i = g.hands[p].findIndex(x => pmKey(x) === la), x = g.hands[p][i]; return i >= 0 && pmDiscard(g, i) && { p, type: 'out', c: x, lay: g.turns[p] === 4 }; }
  return pmTake(g, viec === 'an') && (p ? { p, type: viec === 'an' ? 'eat' : 'draw', c: viec === 'an' ? c : null } : { p, type: viec === 'an' ? 'eat' : 'draw', got: pmKey(c) });
}
NHIEU.phom = doiKhang({
  mo: { dat: mucHop, lam: (c, bai, truoc) => pmDeal(c.muc, truoc ?? 0, bai) }, may: g => MAY_BAI.phom(g), thay: (g, l) => phomDi(g, l.viec, l.la && pmKey(l.la[0])), tra: g => g.winner === 0 ? pmPrize(g.bet/*{DEV*/, g.tile/*LIVE:}*/) : 0, nho: g => g.winner,
  viec: { boc: g => phomDi(g, 'boc'), an: g => phomDi(g, 'an'), danh: (g, c) => phomDi(g, 'danh', c.la) },
  xem: g => ({ bet: g.bet, first: g.first, turn: g.turn, phase: g.phase, stock: up(g.stock), hands: cheTay(g), eaten: g.eaten, discards: g.discards, melds: g.melds, sent: g.sent, order: g.order, turns: g.turns, last: g.last, done: g.done, ...(g.done && { winner: g.winner, ...(g.u !== undefined && { u: g.u }) }) }),
});
// Lieng: ba may chi quyet sau nuoc cua nguoi choi nen khong can dienBai. MAY_BAI.lieng: cap cua ba ghe, ghi vao van luc chia (dev/maycap.js doi)
const { lgMoi, lgDi, lgLoi, LG_TRAN } = L('({ lgMoi, lgDi, lgLoi, LG_TRAN })');
MAY_BAI.lieng = () => [3, 3, 3];
const lgNuoc = nuoc => (g, c) => nuoc === 'up' || c.muc === g.muc ? lgDi(g, nuoc) : null;
NHIEU.lieng = {
  mo: { dat: mucHop, loi: (c, chip) => lgLoi(c.muc, chip), itNhat: c => 2 * c.muc, lam: (c, r, bai) => lgMoi(c.muc, bai ? [...bai] : xaoBai(r), MAY_BAI.lieng()) },
  viec: { up: lgNuoc('up'), theo: lgNuoc('theo'), to: lgNuoc('to') },
  them: { theo: c => hopCuoc(c.muc) ? c.muc : 0, to: c => hopCuoc(c.muc) && c.muc <= LG_TRAN ? 3 * c.muc : 0 },
  // Bai cua may chi con so la khi van chua xong
  xem: g => ({ bet: g.bet, muc: g.muc, me: g.me, tay: g.done ? g.tay : g.tay.map(h => h.map(() => null)), ...(g.done && { nuoc: g.nuoc, theo: g.theo, win: g.win, back: g.back }) }),
};
// Mau Binh: nha cai xep bang luat co dinh luc chot, chi nhin bai cua no. Bai nha cai chi gui khi van da xong; binh lung thi tu choi, van con nguyen
const { mbMoi, mbChot } = L('({ mbMoi, mbChot })');
NHIEU.maubinh = {
  mo: { dat: mucHop, lam: (c, r, bai) => mbMoi(c.muc, bai ? [...bai] : xaoBai(r)) },
  viec: { chot: (g, c) => mbChot(g, c.xep) },
  xem: g => ({ bet: g.bet, me: g.me, xep: g.xep, cai: g.done ? g.cai : g.cai.map(() => null), done: !!g.done, ...(g.done && { caiChi: g.caiChi, an: g.an, back: g.back }) }),
};
const tongDat = (luat, g) => luat.tong ? luat.tong(g) : g.bet;
const xemVan = (luat, g) => ({ ...luat.xem(g), van: g.van, buoc: g.buoc, may: 1, ...(g.done && { done: true, /*{DEV*/...(g.sap?.kb === 'epbai' && { ep: 1 })/*LIVE:}*/ }), ...(g.tile !== undefined && { tile: g.tile }) });

// No hu cua mot van, r la day so cua van. Dieu thu o x1.00 khong chiu rui ro nen khong rut. Van sap san cua DEV khong rut
const rutHu = (tro, h, dat, tra, r) => h && dat > 0 && !(tro === 'dieu' && tra === dat) && r(h.n) === 0 ? dat * h.x : 0;

// Phan tren ham taoChoi la luat: tinhlai.js gui nguyen van cho trang /toi tinh lai van. Dung de bi mat hay viec cua may chu o tren do
function taoChoi({ store, skTien, Err, player, mine, putW, countPlays, publicCfg, /*{DEV*/cuDev = null, /*LIVE:}*//*{DEV*/mucNguoi = null, cfgCa = null, bossPhong = null, /*LIVE:}*/chot = () => {}, onHu = () => {}, lim = null, cb = null, chan = () => {}, baoTri = () => {}, traVe = () => {}, ghiNghi = () => {}, nghi = null, rnd = n => crypto.randomInt(n) }) { // nghi: maynghi.js, may nghi nuoc o luong phu; khong truyen thi may nghi ngay trong giao dich. cb: congbang.js; chan(pid, them, van): dev.js chan dat cuoc (gioi han, ngung khi lech so)
/*{DEV*/  // cuDev { sap, tay, epSo, xong }: cong cu ep bai, chi dev.js va dev/may-gia.js truyen. Khong truyen thi khong co duong nao ep duoc ket qua: van nao cung rut ngau nhien, kb luon null
  //   epSo(pid, so): lai lo cua van bi ep ket qua (kich ban, ep bai), ghi vao so rieng; van do khong vao w.so nen khong vao bao cao ti le tra
  //   tay: cong cu ban bai cua DEV (dev/ban-may-chu.js): buoc(pid, tro, g, viec, cuoc) xep la sap ra truoc mot buoc, may(pid, tro, g) nuoc cua ghe quan tri, sau(pid, tro, kq, ep) bai vua ra
  //   sap(tro, pid, cuoc, truoc): kich ban thu cua DEV, tra ve { q: [so hoac ham n => so], bai, kb, id } hoac null; xong(sap, dat, tra) goi khi van chot
  const { sap = () => null, tay = null, epSo = () => {}, xong: xong_ = () => {} } = cuDev ?? {};
/*LIVE:}*/  const { db, q } = store, loi = (st, m, them) => { throw new Err(st, m, them); };
  db.exec(`CREATE TABLE IF NOT EXISTS choi_van(pid INTEGER NOT NULL, ma TEXT NOT NULL, tro TEXT NOT NULL, luc INTEGER NOT NULL, cuoc TEXT NOT NULL, dat INTEGER NOT NULL, tra INTEGER NOT NULL, chip INTEGER NOT NULL, ver INTEGER NOT NULL, kq TEXT NOT NULL, kb TEXT, PRIMARY KEY(pid, ma)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS choi_van_luc ON choi_van(luc);
    CREATE TABLE IF NOT EXISTS choi_do(pid INTEGER NOT NULL, tro TEXT NOT NULL, tao INTEGER NOT NULL, g TEXT NOT NULL, PRIMARY KEY(pid, tro)) WITHOUT ROWID;`); // tao: ngay tao tai khoan, de pid dung lai khong thua van cua nguoi truoc
  // cb: cam ket va hat da lo (JSON); van: ma van (van nhieu buoc va me ca gom nhieu dong) cho bien lai
  for (const cot of ['cb', 'van']) if (!q('PRAGMA table_info(choi_van)').all().some(x => x.name === cot)) db.exec(`ALTER TABLE choi_van ADD COLUMN ${cot} TEXT`);
  // hu: phan thuong no hu nam trong cot tra
  if (!q('PRAGMA table_info(choi_van)').all().some(x => x.name === 'hu')) db.exec('ALTER TABLE choi_van ADD COLUMN hu INTEGER NOT NULL DEFAULT 0');
  // Vi se vuot 2^53: huy ca lenh, khong tru chip. sau: viec ghi lai, noi goi (server.js, dev/may-gia.js) chay NGAY khi giao dich vua huy, truoc moi lenh khac, de ket qua vua lo ra khong ai dung duoc. chot: buoc nay da chot ket qua vao treo
  const QUA_LON = 'Ví đã quá lớn.';
  function kiemVi(w, sau, chot = false) {
    if (Number.isSafeInteger(w.chip) && w.chip >= 0) return;
    if (!(w.chip > Number.MAX_SAFE_INTEGER)) throw new Error(`Số chip sai: ${w.chip}`);
    throw Object.assign(new Err(400, QUA_LON), { sau, chot });
  }
  // Van mo ra bi tu choi: bo hat vua rut. Giu lai thi ai cung biet van ke thang, bot chip roi dat lon
  const boHat = (pid, tro, st) => () => { if (st) q('DELETE FROM cb_cam WHERE pid = ? AND tro = ? AND hat = ?').run(pid, tro, st.hat); };
  const ghiDo = (pid, tro, cu, g) => q('UPDATE choi_do SET g = ? WHERE pid = ? AND tro = ? AND g = ?').run(JSON.stringify(g), pid, tro, cu);
  // Muc cuoc cua tung sanh do quan tri dat (CFG.sanh, luat o config.js). Trinh duyet chi hien dung cac muc do; goi thang thi may chu tu choi va ghi nghi van.
  // Giao dich cua van se huy nen ghi sau. Muc con chay trong MUC_CU truoc thi chi tu choi: ban dang mo chua kip thay muc moi
  const mucChay = (tro, c) => c && !L('kiemSanh')(tro, c) ? Object.values(c).flat() : null;
  function ngoaiSanh(pid, tro, la, trongDs, m) {
    const cu = q('SELECT truoc FROM sanh_so WHERE tro = ? AND at > ?').all(tro, Date.now() - MUC_CU).map(x => mucChay(tro, JSON.parse(x.truoc)) ?? (CA_TRO.includes(tro) ? L('SANH')[tro].flatMap(s => s.muc) : null));
    if (!cu.some(ds => !ds || la.every(n => trongDs(ds, n)))) setImmediate(() => { try { ghiNghi(store, pid, [{ ma: 'dat_la', nd: `${tro}: gửi thẳng mức đặt ${la.slice(0, 5).map(n => typeof n === 'number' ? n.toLocaleString('vi-VN') : 'lạ').join(', ')} không có trong sảnh, máy chủ đã từ chối`, chip: 0 }]); } catch (e) { console.error(e); } });
    loi(400, m);
  }
  const dungMuc = (ds, n) => ds.includes(n);
  function kiemMuc(pid, tro, cuoc, cfg) {
    const ds = mucChay(tro, cfg.sanh?.[tro]);
    if (!ds) return;
    const cua = tro === 'baccarat', la = cua ? Object.values(cuoc.cua) : [cuoc.muc], dung = cua ? dungCua : dungMuc; // Dem La: cuoc.muc la gia mot la
    if (!la.every(n => dung(ds, n))) ngoaiSanh(pid, tro, la, dung, 'Mức đặt này không còn trong sảnh. Đóng trò rồi mở lại.');
  }
  // Dong ma may dang nghi do (ghiCho) con phai cap nhat luc lam not (ghiThem): xoa thi van ket mai, chip khong ve
  const donVan = () => q(`DELETE FROM choi_van WHERE luc < ? AND NOT EXISTS (SELECT 1 FROM choi_do d WHERE d.pid = choi_van.pid AND d.tro = choi_van.tro AND json_extract(d.g, '$.nghi.ma') = choi_van.ma)`).run(Date.now() - GIU); donVan();
  const henDon = globalThis.setInterval?.(() => { if (db.isOpen === false) return clearInterval(henDon); try { donVan(); } catch (e) { console.error('choi_van', e); } }, 36e5); henDon?.unref?.(); // goi tinh chay tep nay trong trinh duyet: khong co unref. May it van chay lau van dung han 30 ngay da ghi o Chinh sach rieng tu
  const ra = (v, lap) => ({ tro: v.tro, kq: JSON.parse(v.kq), dat: v.dat, tra: v.tra - v.hu, ...(v.hu && { hu: v.hu }), chip: v.chip, ver: v.ver, kb: v.kb, ...(v.cb && { cb: JSON.parse(v.cb) }), lap }); // tra: tien cua tro, hu: tach rieng

  const bocSo = (hang, goc = rnd) => n => { let v = hang.shift(); if (typeof v === 'function') v = v(n); return Number.isInteger(v) && v >= 0 && v < n ? v : goc(n); };
  const soCua = st => st ? n => cb.so(st, n) : rnd;
  let soGhi = 0; // ban ca ghi nhieu dong: don dong qua han ca trong luc chay
  const ghiVan = (p, ma, tro, cuoc, dat, tra, w, kq, kb, hu = 0, { cbv = null, van = null } = {}) => {
    if (++soGhi % 1000 === 0) donVan();
    store.lyDo?.(p.id, 'chip', tra + hu - dat, (/*{DEV*/kb ? 'epbai:' : /*LIVE:}*/'van:') + tro, ma);
    const v = { tro, kq: JSON.stringify(kq), dat, tra: tra + hu, hu, chip: w.chip, ver: putW(p, w), kb, cb: cbv && JSON.stringify(cbv) };
    q('INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb, hu, cb, van) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(p.id, ma, tro, Date.now(), JSON.stringify(cuoc), dat, v.tra, v.chip, v.ver, v.kq, v.kb, hu, v.cb, van);
    // Tien tra tinh vao ngay mo van; ban ca thi moi loat tu dat tu tra nen tinh ngay luc ban
    if (tra) traVe(p.id, tra, /*{DEV*/laCa(tro)/*LIVE:CA_TRO.includes(tro)}*/ || van === null || van === ma ? Date.now() : q('SELECT luc FROM choi_van WHERE pid = ? AND van = ? ORDER BY luc LIMIT 1').get(p.id, van).luc);
    if (hu) onHu(p.name, tro, hu); // sau khi ghi van: loi truoc do thi giao dich huy va khong phat tin
    return ra(v, false);
  };
  // Dien not dong van ma ghiCho da ghi: moi lenh van chi mot dong, chip dat giu nguyen nhu luc tru
  const ghiThem = (p, ma, tro, cuoc, _, tra, w, kq, kb, hu, { cbv, van }) => {
    store.lyDo?.(p.id, 'chip', tra + hu, (/*{DEV*/kb ? 'epbai:' : /*LIVE:}*/'van:') + tro, ma);
    q('UPDATE choi_van SET tra = ?, hu = ?, chip = ?, ver = ?, kq = ?, kb = ?, cb = ? WHERE pid = ? AND ma = ?').run(tra + hu, hu, w.chip, putW(p, w), JSON.stringify(kq), kb, cbv ? JSON.stringify(cbv) : null, p.id, ma);
    if (tra) traVe(p.id, tra, q('SELECT luc FROM choi_van WHERE pid = ? AND van = ? ORDER BY luc LIMIT 1').get(p.id, van).luc);
    if (hu) onHu(p.name, tro, hu);
    return ra(q('SELECT * FROM choi_van WHERE pid = ? AND ma = ?').get(p.id, ma), false);
  };

  // ----- May nghi o luong phu -----
  // Buoc cua nguoi choi ghi NGAY va khong rut lai duoc: tru chip, chia bai, nuoc vua danh. Phan con lai (nuoc cua may, ket van, tra chip) nam trong choi_do o truong nghi: { ma, cuoc, g, di }.
  // Vi vay khong ai doan duoc bai qua thoi gian cho roi huy lenh de chia lai hay danh nuoc khac. Trong luc cho, moi lenh khac cua van do xep sau; may chu tat ngang thi lenh ke tiep (cung ma hay ma khac) lam not.
  // Nhin tu ngoai thi truong nghi giong treo: g ngoai la van truoc buoc nay, rieng van vua mo la chinh van do
  const dangNghi = new Map(), xepSau = new Map(), CHO_TOIDA = 6; // van dang nghi: Promise ket qua; so lenh cua moi nguoi dang doi van do
  const docDo = (pid, tro) => { const h = q('SELECT d.g FROM choi_do d JOIN players p ON p.id = d.pid AND p.created = d.tao WHERE d.pid = ? AND d.tro = ?').get(pid, tro); return h && JSON.parse(h.g); };
  function lamNot(pid, tro) {
    const k = `${pid}|${tro}`; let v = dangNghi.get(k);
    if (!v) {
      v = (async () => {
        for (let i = 0; i < 100; i++) { // ghe quan tri (DEV) chen vao giua thi nghi lai tu cho moi
          const n = docDo(pid, tro)?.nghi; if (!n) return null;
          const { cb: _, /*{DEV*/sap: __, /*LIVE:}*/...g } = n.g; // hat cam ket khong can roi luong chinh
          const kq = await nghi.hoi(pid, { tro, g, cap: nghi.cap?.() });
          let r; try { r = store.tx(() => ghiNot(pid, tro, n.ma, kq)); } catch (e) { if (e.sau) store.tx(e.sau); throw e; }
          if (r !== undefined) return r;
        }
        throw new Error('Ván không dừng');
      })().finally(() => dangNghi.delete(k));
      dangNghi.set(k, v); v.catch(() => {}); // giao dich mo dau hong thi khong ai doi Promise nay
    }
    return v;
  }
  // Lenh toi luc van con dang nghi: doi xong roi chay lai tu dau (kiem phien, ma, phien ban nhu lenh moi)
  function doiNghi(c, tro) {
    const pid = c.player.id, n = xepSau.get(pid) ?? 0;
    if (n >= CHO_TOIDA) loi(429, 'Máy đang nghĩ nước, đợi một chút.');
    if (!dangNghi.has(`${pid}|${tro}`)) nghi.xem(pid);
    xepSau.set(pid, n + 1);
    return lamNot(pid, tro).finally(() => { const m = xepSau.get(pid) - 1; if (m) xepSau.set(pid, m); else xepSau.delete(pid); }).then(() => c.lai());
  }
  // Trang tai lai luc may dang nghi, hay mat cau tra loi: ver no giu la ver truoc hay sau ghiCho, chi lech dung phan may vua lam not (nghiVer: { cu, moi }, ghi kem van).
  // Khong 409 dong tro, cung KHONG chay lenh (nuoc do chon tren man cu): chi tra man hinh dung kem phan vi ma van nay da doi
  function veLai(c, tro) {
    const p = c.player, v = docDo(p.id, tro)?.nghiVer; if (c.body.uid !== p.id || v?.moi !== p.ver || !v.cu.includes(c.body.ver)) return null;
    const w = JSON.parse(p.w), { chip, so, played, /*{DEV*/log, prog, devBu } = w;/*LIVE:log, prog } = w;}*/
    return ghiVan(p, c.body.ma, tro, c.body.cuoc, 0, 0, w, { nhieu: 1, lai: 1, live: w.live[tro] ?? null, tong: 0, vi: { chip, so, played, log, prog/*{DEV*/, ...(devBu !== undefined && { devBu })/*LIVE:}*/ } }, null);
  }
  // Ghi cac nuoc may vua nghi xong. undefined: chua co ket qua, xem lai choi_do (con phai nghi tiep, hay van da khac)
  function ghiNot(pid, tro, ma, kq) {
    const p = q('SELECT * FROM players WHERE id = ?').get(pid), hang = p && q('SELECT g FROM choi_do WHERE pid = ? AND tro = ? AND tao = ?').get(pid, tro, p.created), cu = hang && JSON.parse(hang.g);
    if (cu?.nghi?.ma !== ma) return;
    const { nghi: n, ...ngoai } = cu, { g, cuoc } = n, luat = NHIEU[tro], w = JSON.parse(p.w), /*{DEV*/s = g.sap, goc/*LIVE:s = null, goc}*/ = soCua(g.cb), may = ngheMay(pid, tro, kq.di);
    g.di = n.di; if (kq.capMay) g.capMay = kq.capMay;
    const back = voiNguon(goc, () => theoTile(tro, g.tile, () => luat.viec.may(g, cuoc, bocSo(/*{DEV*/cuDev && s ? s.q : /*LIVE:}*/[], goc), may.di)));
/*{DEV*/    if (may.tay) g.canThiep = true;
/*LIVE:}*/    if (may.can) { const di = g.di; delete g.di; ghiDo(pid, tro, hang.g, { ...ngoai, /*{DEV*/...(g.canThiep && { canThiep: true }), /*LIVE:}*/nghi: { ...n, g, di } }); return; }
    // Vi khong chua noi: ket qua nam trong treo nhu buoc thuong. Chip dat da tru tu truoc nen them la 0; bo dong van chua xong de lenh nay coi nhu bi tu choi
    const nghiVer = { cu: n.ver === p.ver ? [p.ver - 1, p.ver] : [p.ver], moi: p.ver + 1 };
    const sau = treo => () => { ghiDo(pid, tro, hang.g, { ...ngoai, treo, nghiVer }); const w0 = JSON.parse(p.w); w0.live = { ...w0.live, [tro]: xemVan(luat, ngoai) }; putW(p, w0); q('DELETE FROM choi_van WHERE pid = ? AND ma = ? AND dat = 0').run(pid, ma); };
    return chotBuoc({ p, ma, tro, cuoc, luat, w, g, back, s, st: g.cb, goc, them: 0/*{DEV*/, canThiep: !!g.canThiep, sau, nghiVer/*LIVE:, sau, nghiVer}*/ });
  }
  // Nuoc cua ghe may cho doiKhang(): ghe quan tri (DEV) truoc, roi cac nuoc da nghi san, het thi dung van lai (can). Quan tri da chen mot nuoc thi cac nuoc nghi san khong con dung the bai
  function ngheMay(pid, tro, san) {
    const m = { /*{DEV*/tay: false, /*LIVE:}*/can: false, di: x => {
/*{DEV*/      const l = tay?.may(pid, tro, x);
      if (l) { san = null; if (l !== 'cho') m.tay = x.canThiep = true; return l; } // co len van ngay: nuoc nay co the ket van ngay trong buoc (dev/maycap.js xet luc do)
/*LIVE:}*/      if (!nghi?.can(tro, x)) return null;
      if (san?.length) return san.shift();
      m.can = true; return 'cho';
    } };
    return m;
  }

  // Mot buoc cua van nhieu buoc. Buoc gui lai cua van da khac (tab khac, mat mang) chi nhan lai man hinh hien tai, khong tinh
  function nhieuBuoc(c, p, ma, tro, cuoc) {
    const luat = NHIEU[tro], cfg = publicCfg(), viec = cuoc?.viec, w = mine(c), truoc = w.played, vi0 = JSON.parse(p.w);
    const hang = q('SELECT g FROM choi_do WHERE pid = ? AND tro = ? AND tao = ?').get(p.id, tro, p.created);
    let g = hang ? JSON.parse(hang.g) : null, them = 0, back, truoc1;
    if (g && 'nho' in g) { truoc1 = g.nho; g = null; } // khong co van do, chi nho ai di truoc
    const lai = () => { // khong tinh gi, chi dua man hinh ve dung van may chu dang giu
      const live = g ? xemVan(luat, g) : null;
      if (live) w.live = { ...w.live, [tro]: live }; else if (w.live[tro]?.may) delete w.live[tro];
      return ghiVan(p, ma, tro, cuoc, 0, 0, w, { nhieu: 1, lai: 1, live, tong: 0 }, null);
    };
    if (viec === 'mo') {
      if (g) return lai(); // truoc kiem tra tat tro: van do van phai lay lai duoc de choi not
      if (cfg.off.includes(tro)) loi(403, 'Trò này đang tạm đóng.');
      baoTri(); // chi chan van moi: van do va lenh gui lap da di qua o tren
      const cuTrinhDuyet = w.live[tro]; // van do cu do trinh duyet giu: ghi de la mat chip dang cuoc
      if (cuTrinhDuyet && !cuTrinhDuyet.done && !cuTrinhDuyet.may) loi(400, 'Còn ván đang dở, chơi nốt đã.');
      them = luat.mo.dat(cuoc);
      if (!them) loi(400, 'Cửa hoặc mức đặt không hợp lệ.');
      kiemMuc(p.id, tro, cuoc, cfg);
    } else {
      if (typeof viec !== 'string' || !Object.hasOwn(luat.viec, viec)) loi(400, 'Nước đi không hợp lệ.');
      if (!g || cuoc.van !== g.van || cuoc.buoc !== g.buoc) return lai();
      if (!g.treo && luat.them?.[viec]) { them = luat.them[viec](cuoc); if (!them) loi(400, 'Cửa hoặc mức đặt không hợp lệ.'); }
    }
    // Buoc truoc da xong van nhung vi khong chua noi: ket qua chot san trong treo. Bam nut nao cung tra dung ket qua do, khong rut, khong nhan cuoc khac
    const treo = g?.treo; if (treo) them = treo.them;
    const tile = viec === 'mo' ? /*{DEV*/mucNguoi?.(store, cfg, p.id, tro) ?? /*LIVE:}*/cfg.tile?.[tro] : g.tile;
    const muc = viec === 'mo' ? mucHu(tro, cfg, tile) : g.hu;
    if (viec === 'mo' && (('tile' in cuoc && cuoc.tile !== (tile ?? null)) || khacHu(cuoc, muc))) loi(400, 'Tỉ lệ trả vừa đổi. Đóng trò rồi mở lại để xem mức mới.'/*{DEV*/, { doiMuc: true }/*LIVE:}*/);
    if (!treo && w.chip < them) loi(400, 'Không đủ chip.', { thieu: true }); // treo: chip thang luon nhieu hon cuoc them
    const khongMo = viec === 'mo' && luat.mo.loi?.(cuoc, w.chip); if (khongMo) loi(400, khongMo);
    // Gioi han phai con cho cho buoc sau. Chi xet roi tra lai: so da cuoc trong ngay chi ghi phan that su dat. Xet truoc khi ghi muc dat that de cau bao ghi dung so da cuoc
    const itNhat = viec === 'mo' ? luat.mo.itNhat?.(cuoc) ?? 0 : 0;
    if (itNhat > them) {
      db.exec('SAVEPOINT xet');
      try {
        chan(p.id, them, them); db.exec('ROLLBACK TO xet'); // rieng muc dat da vuot thi bao nhu moi tro
        try { chan(p.id, itNhat, itNhat); } catch (e) { e.message += ' Trò này cần 2 lần mức mới chơi tiếp được.'; throw e; }
      } finally { db.exec('ROLLBACK TO xet; RELEASE xet'); }
    }
    // Cuoc cua van treo da duoc nhan tu truoc: gioi han dat sau do khong giu chip thang lai, nhung van phai vao so cuoc ngay (dev/gioihan.js), vi traVe se ghi ca tien tra
    if (treo && them > 0) try { chan(p.id, them, tongDat(luat, g) + them); }
    catch (e) { if (!e.extra?.gioiHan && !e.extra?.dungCuoc) throw e; q('INSERT INTO gh_ngay VALUES(?, ?, ?, 0, 0) ON CONFLICT DO UPDATE SET dat = dat + excluded.dat').run(p.id, new Date().toLocaleDateString('sv'), them); }
    else if (them > 0) chan(p.id, them, (g ? tongDat(luat, g) : 0) + them);
    let s;
/*{DEV*/    if (viec === 'mo') { const x = sap(tro, p.id, cuoc, truoc1); s = x && { id: x.id, kb: x.kb, q: [...x.q], bai: x.bai, truoc: x.truoc, cap: x.cap }; } else s = g.sap;
    // Quan tri DEV chon la sap ra: tu buoc nay van la van ep, cac buoc truoc cua van cung bo khoi so cuoc
    const chon = viec === 'mo' || treo ? null : tay?.buoc(p.id, tro, g, viec, cuoc);
    const epTu = treo ? treo.epTu : !!chon && !s; // van thanh van ep tu dung buoc nay
    if (epTu) { s = g.sap = { id: null, kb: 'epbai', q: [] }; w.devBu = (w.devBu || 0) - tongDat(luat, g); q("UPDATE choi_van SET kb = 'epbai' WHERE pid = ? AND tro = ? AND kb IS NULL AND json_extract(kq, '$.live.van') = ?").run(p.id, tro, g.van); }
    if (chon) s.q.unshift(...chon.q);
/*LIVE:}*/    // Hat cam ket luc mo van, giu trong g (chi may chu thay) toi khi van xong
    const st = viec === 'mo' ? cb?.lay(p.id, tro, cuoc, { tile: tile ?? null, hu: muc ?? null/*{DEV*/, ...(tile !== cfg.tile?.[tro] && { rieng: true })/*LIVE:}*/ }) : g.cb, goc = soCua(st);
/*{DEV*/    let canThiep = !!g?.canThiep; // quan tri ngoi ghe may danh thay: van bi ep, du bai chia ngau nhien
/*LIVE:}*/    const r = bocSo(/*{DEV*/cuDev && s ? s.q : /*LIVE:}*/[], goc), may = ngheMay(p.id, tro), nguoi = may.di;
    if (treo) ({ g, back } = treo);
    else voiNguon(goc, () => theoTile(tro, tile, () => {
      if (viec === 'mo') {
        g = { ...luat.mo.lam(cuoc, r, /*{DEV*/s?.bai, s?.truoc ?? truoc1, nguoi, s?.cap/*LIVE:undefined, truoc1, nguoi}*/), van: crypto.randomUUID(), buoc: 0, ...(muc && { hu: muc }), ...(tile !== undefined && { tile })/*{DEV*/, ...(s && { sap: s }) };/*LIVE: };}*/
        back = luat.xong?.(g);
      } else {
        back = luat.viec[viec](g, cuoc, r, nguoi);
        if (back === null && !may.can) loi(400, 'Nước đi không hợp lệ.');
        g.buoc++;
      }
    }));
/*{DEV*/    canThiep ||= may.tay;
/*LIVE:}*/    if (st && !treo) g.cb = st;
/*{DEV*/    if (canThiep) g.canThiep = true; else canThiep = !!g.canThiep;
/*LIVE:}*/    if (may.can) return ghiCho({ c, p, ma, tro, cuoc, luat, w, vi0, g, s, /*{DEV*/them, canThiep, hang });/*LIVE:them, hang });}*/
    // Van moi: bo hat. Van do: giu man hinh va buoc cu, cat ket qua vao treo de lan sau tra (dieu dut day hay may danh lai cung khong mat)
    const sau = viec === 'mo' ? () => boHat(p.id, tro, st) : treo ? undefined : t => () => ghiDo(p.id, tro, hang.g, { ...JSON.parse(hang.g), treo: /*{DEV*/{ ...t, epTu }/*LIVE:t}*/ });
    return chotBuoc({ p, ma, tro, cuoc, luat, w, vi0, g, back, treo, s, st, /*{DEV*/goc, them, canThiep, sau, chot: viec/*LIVE:goc, them, sau, chot: viec}*/ !== 'mo' && !treo });
  }
  // Buoc cua nguoi choi da xong, toi luot may ma may phai nghi lau: ghi lai roi nghi o luong phu
  function ghiCho({ c, p, ma, tro, cuoc, luat, w, vi0, g, s, /*{DEV*/them, canThiep, hang }) {/*LIVE:them, hang }) {}*/
    const di = g.di ?? []; delete g.di;
    const moi = cuoc.viec === 'mo', ngoai = moi ? g : { ...JSON.parse(hang.g), /*{DEV*/...(s && { sap: s }), ...(canThiep && { canThiep: true }) }/*LIVE:}}*/;
    w.chip -= them;/*{DEV*/ if (s) w.devBu = (w.devBu || 0) - them;/*LIVE:}*/
    // Trang tai lai giua chung thay van o luot may kem nghi: g/choi.js hien "May dang nghi" va tu gui viec 'may' de nhan man hinh dung (veLai)
    w.live = { ...w.live, [tro]: { ...xemVan(luat, g), nghi: 1 } };
    q('INSERT OR REPLACE INTO choi_do VALUES(?, ?, ?, ?)').run(p.id, tro, p.created, JSON.stringify({ ...ngoai, nghi: { ma, cuoc, g, di, ver: p.ver + 1 } }));
    chot(p, vi0, w);
    ghiVan(p, ma, tro, cuoc, them, 0, w, { nhieu: 1, dang: 1, live: null, tong: tongDat(luat, g) }, /*{DEV*/s?.kb ?? null, 0, {/*LIVE:null, 0, {}*/ cbv: g.cb && cb.dong(g.cb, /*{DEV*/!!s || canThiep), van/*LIVE:false), van}*/: g.van });
    return lamNot(p.id, tro).then(r => r ?? c.lai()); // null: van bi don mat trong luc nghi (xoa tai khoan)
  }
  // Tinh tien va ghi mot buoc. treo: ket qua da chot tu lan truoc; sau(treo): viec ghi lai khi vi khong chua noi; nghiVer: lenh nay da co dong van tu ghiCho (xem veLai)
  function chotBuoc({ p, ma, tro, cuoc, luat, w, vi0 = JSON.parse(p.w), g, back, treo, s, st, /*{DEV*/goc, them, canThiep, sau, chot: laChot/*LIVE:goc, them, sau, chot: laChot}*/ = true, nghiVer = null }) {
    const cfg = publicCfg(), truoc = w.played;
    const di = treo ? treo.di : g.di; delete g.di; if (di?.length && !treo) di.at(-1).length = 1; // ban sau nuoc cuoi la live. Rong: quan tri (DEV) cam lai ghe luc may dang nghi, chua ai di nuoc nao
    delete g.nghiVer;
    const xong = back !== undefined, tong = tongDat(luat, g);
    if (xong) { g.done = true; g.back = back; }
    const tra = back ?? 0, hu = treo ? treo.hu : /*{DEV*/xong && !s ? rutHu/*LIVE:xong ? rutHu}*/(tro, g.hu, tong, tra, goc) : 0;
    /*{DEV*/const ep = !!s || canThiep, cbv/*LIVE:const ep = false, cbv}*/ = st && (xong ? cb.mo(p.id, tro, g.cb, ep) : cb.dong(st, ep));
    w.chip += tra + hu - them;
    kiemVi(w, sau?.({ g, back, hu, them, di }), laChot);
    const live = xemVan(luat, g);
    w.live = { ...w.live, [tro]: live };
/*{DEV*/    if (s) w.devBu = (w.devBu || 0) + tra - them; // van sap san: khong vao lich su, so van, nhiem vu
/*LIVE:}*/    if (xong) {
      /*{DEV*/if (!s) { w.played++/*LIVE:{ w.played++}*/; w.log = [[tro, tra + hu - tong], ...w.log].slice(0, 20); skTien(w.prog, cfg.promos, tro); countPlays(truoc, w); }
/*{DEV*/      if (s) epSo(p.id, tra - tong); else {/*LIVE:      {}*/ const so = w.so?.[tro] || [0, 0, 0]; w.so = { ...w.so, [tro]: [so[0] + tong, so[1] + tra + hu, so[2] + 1] }; }
      if (luat.nho || nghiVer) q('INSERT OR REPLACE INTO choi_do VALUES(?, ?, ?, ?)').run(p.id, tro, p.created, JSON.stringify({ nho: luat.nho?.(g) ?? null, /* null: tro rut lai nguoi di truoc */ ...(nghiVer && { nghiVer }) })); else q('DELETE FROM choi_do WHERE pid = ? AND tro = ?').run(p.id, tro);
    } else q('INSERT OR REPLACE INTO choi_do VALUES(?, ?, ?, ?)').run(p.id, tro, p.created, JSON.stringify(nghiVer ? { ...g, nghiVer } : g));
    chot(p, vi0, w);
    const kq = (nghiVer ? ghiThem : ghiVan)(p, ma, tro, cuoc, them, tra, w, { nhieu: 1, /*{DEV*/live, tong }, s?.kb ?? null/*LIVE:live, tong }, null}*/, hu, { cbv, van: g.van });
    if (di?.length) kq.kq.di = di; // gui lap thi khong co: trinh duyet ve thang ban cuoi
/*{DEV*/    if (xong && s) xong_(s, tong, tra);
/*LIVE:}*/    return kq;
  }

  // Ban ca. Bang choi_do giu { me, phao }: me la me luoi dang do, phao la gia va ti le bat luc nguoi choi tra phi doi phao
  //   ban: { dan: [[muc, ca, phao 0|1], ...] } mot loat vien trung ca; phao: tra phi; keo: dong me, ghi lich su, rut hu (roi: 1 la roi ban, bo phao)
/*{DEV*/  const choHa = new Map(); // ma boss -> [pid, ma van] cua loat vua boc trung, cho toi khi phong Boss Lon cap nhat
/*LIVE:}*/  function banCa(c, p, ma, tro, cuoc) {
/*{DEV*/    // Boss Lon: cuoc.con[i] (bat buoc) la ma boss trong phong san (dev/phong-boss.js) ma vien dan[i] nham toi. Xac suat khong doc thanh mau.
    // Dan toi boss DA BI HA thi mat (chu du an chot): van tru chip, khong boc so, khong tra; nen ti le tra thuc te cua Boss Lon thap hon 95,5%
    const baoPhong = [];
/*LIVE:}*/    const viec = cuoc?.viec;
    if (!['ban', 'phao', 'keo'].includes(viec)) loi(400, 'Nước đi không hợp lệ.');
    lim?.take(`ban:${p.id}`, 600, 60000); // ca keo luoi: moi lan goi ghi mot dong choi_van
    const cfg = /*{DEV*/cfgCa?.(store, publicCfg(), p.id, tro) ?? /*LIVE:}*/publicCfg(), w = mine(c), truoc = w.played, vi0 = JSON.parse(p.w), cu = w.live[tro];
    const hang = q('SELECT g FROM choi_do WHERE pid = ? AND tro = ? AND tao = ?').get(p.id, tro, p.created), g = hang ? JSON.parse(hang.g) : {};
    let dat = 0, tra = 0, hu = 0, s = null/*{DEV*/, vien1, cbv = null/*LIVE:, cbv = null}*/, van = null, kq = { nhieu: 1, tong: 0 };/*{DEV*/ // vien1: [dat, tra] cua vien sap san; moi me/*LIVE: // moi me}*/ mot hat cam ket (g.cb)
    const luuDo = () => { if (g.me || g.phao) q('INSERT OR REPLACE INTO choi_do VALUES(?, ?, ?, ?)').run(p.id, tro, p.created, JSON.stringify(g)); else q('DELETE FROM choi_do WHERE pid = ? AND tro = ?').run(p.id, tro); };
    if (viec === 'keo') {
      const me = g.me, st = g.cb; g.me = null; delete g.cb; delete g.treo; /*{DEV*/delete g.mucCa; /*LIVE:}*/if (cuoc.roi) g.phao = null;
      van = g.van ?? null; delete g.van;
      luuDo();
      if (!me) { if (cu?.may && !cu.done) delete w.live[tro]; return ghiVan(p, ma, tro, { viec }, 0, 0, w, { ...kq, lai: 1, live: null }, null); }
      const { hu: muc, ...live } = me; live.done = true;
      /*{DEV*/hu = me.dev ? 0 : /*LIVE:hu = }*/rutHu(tro, muc, me.bet, me.back, soCua(st));
      cbv = st && cb.mo(p.id, tro, st/*{DEV*/, !!me.dev)/*LIVE:)}*/;
      w.chip += hu; w.live = { ...w.live, [tro]: live };
/*{DEV*/      if (me.dev) w.devBu = (w.devBu || 0) + me.back - me.bet; // me co vien sap san: khong vao lich su, so van, nhiem vu
      else /*LIVE:      }*/{ w.played++; w.log = [[tro, me.back + hu - me.bet], ...w.log].slice(0, 20); skTien(w.prog, cfg.promos, tro); countPlays(truoc, w); }
/*{DEV*/      if (me.dev) epSo(p.id, me.back - me.bet); else {/*LIVE:      {}*/ const so = w.so?.[tro] || [0, 0, 0]; w.so = { ...w.so, [tro]: [so[0] + me.bet, so[1] + me.back + hu, so[2] + 1] }; }
      kq = { ...kq, live, tong: me.bet, thu: me.back, bu: me.back - me.bet }; // thu: tong nhan cua me, chip da cong tung loat
    } else {
      if (g.treo) loi(400, QUA_LON); // no hu cua me chua tra duoc: phai keo luoi nhan truoc, ban tiep la doi cho rut hu trong day so
      if (cfg.off.includes(tro)) loi(403, 'Trò này đang tạm đóng.');
      baoTri(); // keo luoi thi van duoc
      if (cu && !cu.done && !cu.may) loi(400, 'Còn ván đang dở, chơi nốt đã.'); // me cu do trinh duyet giu
      theoCa(tro, cfg, () => {
/*{DEV*/        // Bien lai va thong ke ghi mot muc cho ca me: muc rieng (khuyen mai, ti le rieng) bat dau, doi hay het giua me thi phai keo luoi truoc. Muc chung doi thi nhu cu.
        // Xet truoc bang ti le: con me thi trinh duyet tinh theo muc ghi trong me, bao "keo luoi" moi dung viec phai lam
        // Muc gom ca tung loai ca (ca:<tro>:<ca>): muc chung da o san thi khuyen mai chi giam loai chinh rieng. g.mucCa: bo muc cua me; me mo truoc khi co truong nay chi so muc chung
        const boMuc = t => JSON.stringify(Object.entries(t || {}).filter(([k]) => k === tro || k.startsWith(`ca:${tro}:`)).sort(([a], [b]) => a < b ? -1 : 1)), mucCa = boMuc(cfg.tile), rieng = mucCa !== boMuc(publicCfg().tile);
        if (g.me && (g.mucCa === undefined ? g.me.tile !== cfg.tile?.[tro] : g.mucCa !== mucCa) && (rieng || g.cb?.ap?.rieng)) loi(400, 'Tỉ lệ trả vừa đổi. Kéo lưới, đóng trò rồi mở lại.', { doiMuc: true });
/*LIVE:}*/        const muc = L(`(h => h ? { n: h.n, x: h.x } : null)(TILE.hu[${JSON.stringify(tro)}])`);
        if (JSON.stringify([cuoc.ti, cuoc.hu]) !== JSON.stringify([L('luLoai().map(luChet)'), muc])) loi(400, 'Tỉ lệ trả vừa đổi. Đóng trò rồi mở lại để xem mức mới.'/*{DEV*/, { doiMuc: true }/*LIVE:}*/);
        // Hu rut tren tong dat cua ca me: muc hu doi giua me thi phai keo luoi truoc, khong cho van cu huong muc moi
        if (g.me && JSON.stringify(g.me.hu ?? null) !== JSON.stringify(muc)) loi(400, 'Nổ hũ vừa đổi. Kéo lưới, đóng trò rồi mở lại.');
        const me = g.me || caMe();
        if (!g.me) { g.van = crypto.randomUUID(); if (cb) g.cb = cb.lay(p.id, tro, cuoc/*{DEV*/, rieng ? { tile: cfg.tile[tro], hu: muc, rieng: true, ca: Object.fromEntries(JSON.parse(mucCa).filter(([k]) => k !== tro).map(([k, v]) => [k.split(':')[2], v])) } : undefined/*LIVE:}*/); }
        const goc = soCua(g.cb);
        if (viec === 'phao') {
          const { gia, bat, phi } = L('luPhaoSo()'), x = cuoc.phao, lan = cuoc.lan;
          if (typeof lan !== 'string' || !/^[\w-]{16,40}$/.test(lan)) loi(400, 'Nước đi không hợp lệ.');
          if (x?.gia !== gia || x.bat !== bat || x.phi !== phi) loi(400, 'Giá pháo vừa đổi. Bấm Đổi Pháo lại để xem giá mới.');
          // lan: ma cua lan doi nay. Phi da tru ma mat cau tra loi thi bam lai khong tru nua
          if (g.phao?.lan !== lan || g.phao.gia !== gia || g.phao.bat !== bat) dat = phi;
          g.phao = { gia, bat, lan };
          if (dat) { me.bet += dat; me.phi = (me.phi || 0) + dat; }
        } else {
          const { dan } = cuoc, loai = new Map(L('luLoai()').map(f => [f.id, f])), sanh = new Set(L('luSanhDs().flatMap(x => x.muc)')), gia = L('luGia'), roll = L('luRoll');
/*{DEV*/          const con = tro === 'bosslon' && bossPhong ? cuoc.con : undefined, tiTra = con === undefined ? 0 : L('luTile()');
/*LIVE:}*/          if (!Array.isArray(dan) || !dan.length || dan.length > CA_LOAT || !dan.every(v => Array.isArray(v) && v.length === 3 && loai.has(v[1]) && (v[2] === 0 || v[2] === 1))) loi(400, 'Loạt đạn không hợp lệ.');
          if (!dan.every(v => sanh.has(v[0]))) ngoaiSanh(p.id, tro, [...new Set(dan.map(v => v[0]))].filter(n => !sanh.has(n)), dungMuc, 'Mức đạn này không còn trong sảnh. Đóng trò rồi mở lại.');
          if (!g.phao && dan.some(v => v[2])) loi(400, 'Chưa đổi sang pháo.');
/*{DEV*/          const coPhong = tro === 'bosslon' && !!bossPhong;
          if (coPhong ? !(Array.isArray(con) && con.length === dan.length && con.every(Number.isSafeInteger)) : cuoc.con !== undefined) loi(400, 'Loạt đạn không hợp lệ.');
          // choHa: con vua bi mot loat khac boc trung ma phong chua kip cap nhat; chi tinh la chet khi van do da ghi that (giao dich bi huy thi khong co dong van)
          const daGhi = x => !!x && !!q('SELECT 1 FROM choi_van WHERE pid = ? AND ma = ?').get(...x);
          const trang = coPhong ? dan.map(([m, ca], i) => { const t = bossPhong.xet(con[i], ca, m); return t === 'song' && daGhi(choHa.get(con[i])) ? 'chet' : t; }) : [];
          if (trang.includes(null)) loi(400, bossPhong.cauMat, { boss: true }); // cau o dev/bosslon-may-chu.js: chi DEV, khong can ban dich
          const dau = coPhong ? trang.indexOf('song') : 0, daHa = new Set(); // dau: vien dau tien con duoc boc so
/*LIVE:}*/          // Phao da mua theo muc cu: quan tri doi gia hay ti le bat thi thoi dung muc cu
          const nay = L('luPhaoSo()');
          if (dan.some(v => v[2]) && (nay.gia !== g.phao.gia || nay.bat !== g.phao.bat)) loi(400, 'Giá pháo vừa đổi. Đóng trò rồi mở lại.');
          for (const [m, , ph] of dan) dat += ph ? gia(m, g.phao) : m;
          if (w.chip < dat) loi(400, 'Không đủ chip.', { thieu: true });
          if (!Number.isSafeInteger(w.chip - dat + tong(dan.map(([m, ca]) => m * loai.get(ca).m)))) loi(400, QUA_LON); // xet nhu trung ca loat, truoc khi rut
          /*{DEV*/s = dau < 0 ? null : sap(tro, p.id, cuoc); const r1 = bocSo(s ? [...s.q] : [], goc); // kich ban DEV chi cho vien dau duoc boc so cua loat
          if (coPhong) kq.mat = []; // chi so cac vien bay vao boss da bi ha/*LIVE:}*/
          kq.trung = [];
          dan.forEach(([m, ca, ph], i) => {
            const f = loai.get(ca);
/*{DEV*/            if (coPhong && (trang[i] === 'chet' || daHa.has(con[i]))) return void kq.mat.push(i); // boss da bi ha: mat vien, khong boc so
            const trung = roll(f.m, i !== dau ? goc : r1, ca, ph ? g.phao.bat : 1);
            if (coPhong && trung) daHa.add(con[i]);
            if (con) { const bat = ph ? g.phao.bat : 1; baoPhong.push([con[i], Math.min(1, (bat === 1 ? tiTra : Math.round(tiTra * bat)) / (1000 * f.m)), ph ? gia(m, g.phao) : m, trung, trung ? m * f.m : 0]); } // co may ha: dung nhu luRoll
            if (!trung) return;
/*LIVE:            if (!roll(f.m, goc, ca, ph ? g.phao.bat : 1)) return;
}*/            tra += m * f.m; me.got[ca] = (me.got[ca] || 0) + 1; kq.trung.push([i, m * f.m]);
          });
          me.bet += dat; me.back += tra; me.shots += dan.length;
/*{DEV*/          if (s) { me.dev = { id: s.id, kb: s.kb }; const [m, , ph] = dan[dau]; vien1 = [ph ? gia(m, g.phao) : m, kq.trung[0]?.[0] === dau ? kq.trung[0][1] : 0]; }
/*LIVE:}*/        }
        // Muc dang ap da khop voi muc nguoi choi thay nen me theo muc moi nhat
        delete me.tile; if (cfg.tile?.[tro] !== undefined) me.tile = cfg.tile[tro];
        me.hu = muc;
        if (me.shots || me.phi) /*{DEV*/{ g.mucCa = mucCa; g.me = me; }/*LIVE:g.me = me;}*/
      });
      if (w.chip < dat) loi(400, 'Không đủ chip.', { thieu: true });
      if (dat > 0) chan(p.id, dat, g.me.bet); // mot me la mot van: gioi han moi van tinh ca me
      w.chip += tra - dat; luuDo();
      van = g.me ? g.van : null; cbv = g.me && g.cb ? cb.dong(g.cb, /*{DEV*/!!g.me.dev/*LIVE:false}*/) : null;
      if (g.me) { const { hu: _, ...live } = g.me; w.live = { ...w.live, [tro]: live }; }
      kq = { ...kq, live: g.me ? w.live[tro] : null, bu: 0 };/*{DEV*/ // bu: van sap san cong vao devBu mot lan luc keo luoi/*LIVE:}*/
    }
    kiemVi(w, viec === 'keo' ? () => ghiDo(p.id, tro, hang.g, { ...JSON.parse(hang.g), treo: 1 }) : undefined);
    chot(p, vi0, w);
    const { ti: _, ...ghi } = cuoc, ra1 = ghiVan(p, ma, tro, ghi, dat, tra, w, kq, /*{DEV*/viec === 'keo' ? kq.live.dev?.kb ?? null : s?.kb ?? null/*LIVE:null}*/, hu, { cbv, van });
/*{DEV*/    if (s) xong_(s, ...vien1);
    // Bao phong SAU khi giao dich da ghi xong: viec nay chay khi giao dich (dong bo) da dong; bi huy thi khong co dong van nao va phong khong doi.
    // Gui trung ma khong toi day (choi tra lai van cu) nen phong khong cong hai lan
    // Chi nho "da boc trung" khi van da duoc nhan (qua moi lenh chan): loat bi tu choi khong duoc de lai dau, neu khong lenh khac cung ma bien no thanh that
    for (const x of baoPhong) if (x[3]) choHa.set(x[0], [p.id, ma]);
    if (baoPhong.length) queueMicrotask(() => {
      try { if (db.isOpen !== false && q('SELECT 1 FROM choi_van WHERE pid = ? AND ma = ?').get(p.id, ma)) for (const [cid, xs, muc, trung, thang] of baoPhong) bossPhong.vien(cid, xs, p.name, muc, trung, thang); } catch (e) { console.error('boss', e); }
      for (const [cid] of baoPhong) { const x = choHa.get(cid); if (x?.[0] === p.id && x[1] === ma) choHa.delete(cid); }
    });
/*LIVE:}*/    return ra1;
  }

  function choi(c) {
    const { ma, tro, cuoc } = c.body, p = c.player;
    if (c.body.uid !== p.id) mine(c); // bao loi doi tai khoan
    if (typeof ma !== 'string' || !/^[\w-]{16,40}$/.test(ma)) loi(400, 'Thiếu mã ván.');
    // Xem ma truoc khi xem ver: van da tinh ma mat tra loi thi ver da tang
    const cu = q('SELECT * FROM choi_van WHERE pid = ? AND ma = ?').get(p.id, ma);
    if (cu && !(nghi && JSON.parse(cu.kq).dang && docDo(p.id, cu.tro)?.nghi?.ma === ma)) return ra(cu, true);
    if (cu) return doiNghi(c, cu.tro); // ma nay dang cho may nghi, du gui kem tro khac
    if (nghi && typeof tro === 'string' && Object.hasOwn(MAY_BAI, tro)) {
      if (docDo(p.id, tro)?.nghi) return doiNghi(c, tro);
      if (c.body.ver !== p.ver) { const v = veLai(c, tro); if (v) return v; }
      if (nghi.can(tro)) nghi.xem(p.id); // het cho thi tu choi truoc khi chia bai hay nhan nuoc
    }
    if (typeof tro === 'string' && Object.hasOwn(NHIEU, tro)) return nhieuBuoc(c, p, ma, tro, cuoc);
    if (/*{DEV*/laCa(tro)/*LIVE:CA_TRO.includes(tro)}*/) return banCa(c, p, ma, tro, cuoc);
    const luat = typeof tro === 'string' && Object.hasOwn(LUAT, tro) ? LUAT[tro] : loi(404, 'Trò này chưa chạy ở máy chủ.');
    const cfg = publicCfg(); if (cfg.off.includes(tro)) loi(403, 'Trò này đang tạm đóng.');
    baoTri();
    const dat = cuoc !== null && typeof cuoc === 'object' ? luat.kiem(cuoc) : 0;
    if (!dat) loi(400, 'Cửa hoặc mức đặt không hợp lệ.');
    const w = mine(c), truoc = w.played, vi0 = JSON.parse(p.w), tile = /*{DEV*/mucNguoi?.(store, cfg, p.id, tro) ?? /*LIVE:}*/cfg.tile?.[tro];
    kiemMuc(p.id, tro, cuoc, cfg);
    const muc = mucHu(tro, cfg, tile);
    if (('tile' in cuoc && cuoc.tile !== (tile ?? null)) || khacHu(cuoc, muc)) loi(400, 'Tỉ lệ trả vừa đổi. Đóng trò rồi mở lại để xem mức mới.'/*{DEV*/, { doiMuc: true }/*LIVE:}*/);
    if (w.chip < dat) loi(400, 'Không đủ chip.', { thieu: true });
    chan(p.id, dat);
    const /*{DEV*/s = sap(tro, p.id, cuoc), st/*LIVE:st}*/ = cb?.lay(p.id, tro, cuoc, { tile: tile ?? null, hu: muc/*{DEV*/, ...(tile !== cfg.tile?.[tro] && { rieng: true })/*LIVE:}*/ }), goc = soCua(st);
    const [kq, tra] = voiNguon(goc, () => { const kq = luat.rut(bocSo(/*{DEV*/s ? [...s.q] : [], goc), s?.bai, cuoc/*LIVE:[], goc), undefined, cuoc}*/, tile); return [kq, luat.tra(cuoc, kq, tile)]; }, true);
    /*{DEV*/const hu = s ? 0 : /*LIVE:const hu = }*/rutHu(tro, muc, dat, tra, goc);
    w.chip += tra + hu - dat;
    kiemVi(w, boHat(p.id, tro, st));
/*{DEV*/    if (s) w.devBu = (w.devBu || 0) + tra - dat; // van sap san: khong vao lich su, so van, nhiem vu
    else {
/*LIVE:    {
}*/      w.played++; w.log = [[tro, tra + hu - dat], ...w.log].slice(0, 20);
      skTien(w.prog, cfg.promos, tro);
      countPlays(truoc, w);
    }
/*{DEV*/    if (s) epSo(p.id, tra - dat); else {/*LIVE:    {}*/ const so = w.so?.[tro] || [0, 0, 0]; w.so = { ...w.so, [tro]: [so[0] + dat, so[1] + tra + hu, so[2] + 1] }; }
/*{DEV*/    tay?.sau(p.id, tro, kq, s?.kb === 'epbai');
/*LIVE:}*/    const song = luat.song?.(cuoc, kq, tra);
    if (song) { w.live = { ...w.live, [tro]: song }; kq.live = song; }
    chot(p, vi0, w); // so chip theo tro (quantri.js)
    const kqGhi = ghiVan(p, ma, tro, cuoc, dat, tra, w, kq, /*{DEV*/s?.kb ?? null, hu, { cbv: st && cb.mo(p.id, tro, st, !!s)/*LIVE:null, hu, { cbv: st && cb.mo(p.id, tro, st)}*/, van: ma });
/*{DEV*/    if (s) xong_(s, dat, tra);
/*LIVE:}*/    return kqGhi;
  }
  // Trinh duyet hoi dieu con bay khong: chi doc, khong ghi gi. Het bay thi trinh duyet gui viec 'xem' de chot
  function dieuHoi(c) {
    const p = c.player, hang = q('SELECT g FROM choi_do WHERE pid = ? AND tro = ? AND tao = ?').get(p.id, 'dieu', p.created);
    if (!hang) return { bay: false };
    const g = JSON.parse(hang.g), now = Date.now();
    return dvResolve(g, now) ? { bay: false } : { bay: true, van: g.van, ms: now - g.t0 };
  }
  // Cam ket cua van ke: trinh duyet hoi truoc khi dat
  const hoiCamKet = c => {
    const tro = c.query.get('tro');
    if (!Object.hasOwn(LUAT, tro) && !Object.hasOwn(NHIEU, tro) && !/*{DEV*/laCa(tro)/*LIVE:CA_TRO.includes(tro)}*/) loi(404, 'Trò này chưa chạy ở máy chủ.');
    return { camKet: cb.camKet(c.player.id, tro) };
  };
/*{DEV*/  // Bai quan tri xep va la da chon nam trong bo nho (dev/ban-may-chu.js), khong theo giao dich: lenh bi tu choi thi tra lai nhu truoc. Rieng buoc da chot vao treo (e.chot) la da dung bai: tra lai thi van sau bi ep
  const choiGiuBai = c => { const tra = tay?.chup?.(c.player.id, c.body.tro); try { return choi(c); } catch (e) { if (!e.chot) tra?.(); throw e; } };
/*LIVE:}*/  return { routes: { 'POST /api/choi': /*{DEV*/player(4096, choiGiuBai)/*LIVE:player(4096, choi)}*/, 'GET /api/choi/dieu': player(0, dieuHoi), ...(cb && { 'GET /api/congbang/camket': player(0, hoiCamKet) }) } };
}
module.exports = { taoChoi, LUAT, NHIEU, tongDat, MAY_BAI, CA_TRO, theoCa, heTaiXiu, tron, xepLaiShoe, hopLuat: L, mucHu/*{DEV*/, rutHu, CA_THEM/*LIVE:}*/ };
