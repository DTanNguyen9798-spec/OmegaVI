// Soi cac lan luu vi cua nguoi choi. server.js goi ham nay moi khi nhan PUT /api/save. Dung cho ca ban Live va ban Dev.
//   giu(cu, moi): chan cac muc may chu tinh lai duoc chac chan (diem, luot quay, diem khoa). Sua thang vao ban moi.
//   soi(cu, moi): CHI GHI NHAN dau hieu la, khong tru chip, khong khoa ai.
// May chu khong rut ket qua van choi nen khong biet van nao that. O day chi doi chieu so sach va luat:
// ai khai mot van thang hop le ma khong he choi thi soi() KHONG thay. Xem docs/chong-an-gian.md.
const DAY = 864e5, MAT = 1e5;
let gm; const ghepMuc = (...a) => (gm ??= require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname, 'config.js'), 'utf8') + ';ghepMuc', { structuredClone, localStorage: { getItem: () => null } }))(...a); // nap khi can: goi DEV tinh chay soi.js trong trinh duyet, khong co node:vm
// Muc dat nguoi choi tu nhap duoc: so nguyen 10..10 trieu (games.js). TRAN: tran cua tro mot cua
const CUOC_MIN = 10, TRAN = 1e7;
const hopCuoc = n => Number.isSafeInteger(n) && n >= CUOC_MIN && n <= TRAN;
// Lai lo net co ra duoc tu mot muc dat hop le (toi da max) voi he so h khong. Tien le lam tron len hoac xuong nen lech duoi 1 chip
function khopHe(net, h, max) {
  if (h === 1) return net === 0;
  const a = (net - 1) / (h - 1), b = (net + 1) / (h - 1);
  for (let m = Math.max(CUOC_MIN, Math.ceil(Math.min(a, b))), i = 0; i < 200 && m <= Math.min(max, TRAN, Math.max(a, b)); m++, i++) if (Math.abs(m * h - m - net) < 1) return true;
  return false;
}
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const nat = v => Number.isSafeInteger(v) && v >= 0;
const vi = n => n.toLocaleString('vi-VN');
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ngay = t => new Date(t).toLocaleDateString('sv');
const tong = a => a.reduce((s, x) => s + x, 0);

// [he so tra cao nhat, tong dat cao nhat mot van, danh sach he so neu tro chi co mot muc dat]
// MAT: tro khong co tran theo luat; thang tren 100.000 lan muc dat thi xac suat duoi 1 phan 100.000
// Leo Thap: moi he so = 0,96 / xac suat qua n tang (4 o 1 bay, 3 o 1 bay, 2 o 1 bay, 3 o 2 bay), 8 tang
const LT_HE = [0, ...[4 / 3, 3 / 2, 2, 3].flatMap(r => Array.from({ length: 8 }, (_, i) => Math.round(9600 * r ** (i + 1)) / 1e4))];
// Van nhieu buoc ghi muc tra luc mo (g.tile, phan tram, g/tile.js) va tinh theo muc do toi het van, ke ca khi quan tri da tra ve mac dinh.
// BUOC: muc goc cua tung tro. Chi tin muc cua van do da luu tu truoc; van moi mang muc khac luc bang goc dang chay thi bi ghi
const BUOC = { caothap: 96, hainhip: 97, thuyen: 96, khobau: 96, leothap: 96 };
const mucCua = (id, g) => { const p = g?.tile; return typeof p === 'number' && p >= 85 && p <= 99 && Number.isInteger(p * 2) ? p : BUOC[id]; };
const hnCao = p => Math.floor(6 * p + 1e-6) / 100; // he so Hai Nhip cao nhat: cua 1/6
const ltBac = p => [0, ...[4 / 3, 3 / 2, 2, 3].flatMap(r => Array.from({ length: 8 }, (_, i) => Math.round(1e4 * (p / 100) * r ** (i + 1)) / 1e4))];
// [cao, tran, he] cua LUAT theo muc p cua van do
const luatTheo = (g, p) => { const [cao, tran, he] = LUAT[g]; return p === BUOC[g] ? LUAT[g] : g === 'caothap' ? LUAT[g] : g === 'leothap' ? [ltBac(p).at(-1), tran, ltBac(p)] : [g === 'hainhip' ? hnCao(p) : cao * p / BUOC[g], tran, he]; };
// Cao The: 9 hinh (0..6), hang trung la hinh co du 3 cai
const CT_HE = [100, 25, 10, 5, 3, 2, 1];
// Poker Doi Bai: bang goc cung thu tu bo voi PK (mini.js). pdBac tra ve vi tri bo, -1 la khong co gi
const PD_HE = [800, 50, 25, 7, 5, 4, 3, 2, 1];
// Bang ghi trong van do cu: chi nhan dung bang goc nhan deu (g/pokerdoi.js), muc 85 den 99, buoc 0,5 nhu quantri.js. Khac thi tinh theo bang goc
function pdBang(he) {
  if (!Array.isArray(he) || he.length !== PD_HE.length || !he.every(Number.isFinite)) return PD_HE;
  const k = he[0] / PD_HE[0], p = k * 96.1472, dung = p > 84.99 && p < 99.01 && Math.abs(p * 2 - Math.round(p * 2)) < .001;
  return dung && he.every((x, i) => Math.abs(x - PD_HE[i] * k) < .001) ? he : PD_HE;
}
function pdBac(h) {
  const r = h.map(c => c[0]).sort((a, b) => a - b), dem = {};
  r.forEach(x => dem[x] = (dem[x] || 0) + 1);
  const c = Object.values(dem).sort((a, b) => b - a), thung = h.every(x => x[1] === h[0][1]);
  const sanh = c.length === 5 && (r[4] - r[0] === 4 || r.join() === '2,3,4,5,14');
  if (sanh && thung) return r[0] === 10 ? 0 : 1;
  if (c[0] === 4) return 2;
  if (c[0] === 3) return c[1] === 2 ? 3 : 6;
  if (thung) return 4;
  if (sanh) return 5;
  return c[0] !== 2 ? -1 : c[1] === 2 ? 7 : Object.keys(dem).some(k => dem[k] === 2 && +k >= 11) ? 8 : -1;
}
// Lieng: cung luat xep bai va nguong may theo voi g/lieng.js (test/lieng.test.js so het 22.100 tay bai)
const LG_CAP = [null, [.45, .65], [.5, .7], [.55, .7], [.55, .75], [.6, .75]];
let lgBang; // diem cua moi tay bai, tang dan
const lgSo = {
  diem(h) {
    const r = h.map(c => c[0]).sort((a, b) => a - b), top = Math.max(...h.map(c => c[0] * 4 + c[1])), at = r[0] === 2 && r[1] === 3 && r[2] === 14;
    if (r[0] === r[2]) return 40000 + r[0];
    if (at || (r[1] === r[0] + 1 && r[2] === r[1] + 1)) { const cao = at ? 3 : r[2]; return 30000 + cao * 4 + h.find(c => c[0] === cao)[1]; }
    return r[0] >= 11 && r[2] <= 13 ? 20000 + top : tong(r.map(x => x === 14 ? 1 : x < 10 ? x : 0)) % 10 * 1000 + top;
  },
  theo(h, cap, nuoc) { // may theo khi phan tay bai yeu hon tu nguong tro len
    if (!lgBang) {
      const la = Array.from({ length: 52 }, (_, i) => [2 + (i >> 2), i & 3]); lgBang = [];
      for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) for (let k = j + 1; k < 52; k++) lgBang.push(lgSo.diem([la[i], la[j], la[k]]));
      lgBang.sort((a, b) => a - b);
    }
    const v = lgSo.diem(h); let a = 0, b = lgBang.length; while (a < b) { const m = a + b >> 1; if (lgBang[m] < v) a = m + 1; else b = m; }
    return a / lgBang.length >= LG_CAP[cap][nuoc === 'to' ? 1 : 0];
  },
  du: g => Array.isArray(g.me) && Array.isArray(g.tay) && g.tay.length === 3 && [g.me, ...g.tay].every(h => Array.isArray(h) && h.length === 3 && h.every(Array.isArray)),
  capDu: g => Array.isArray(g.capMay) && g.capMay.length === 4 && g.capMay.slice(1).every(c => Number.isInteger(c) && c >= 1 && c <= 5),
  // Tinh lai van da xong tu bon tay bai. Van do tu ban cu thieu cap may thi tin phan theo, up da ghi
  tinh(g) {
    if (g.nuoc === 'up') return { win: -1, theo: [false, false, false], lai: -g.bet };
    const theo = lgSo.capDu(g) ? g.tay.map((h, i) => lgSo.theo(h, g.capMay[i + 1], g.nuoc)) : g.theo, vao = theo.filter(Boolean).length;
    const win = [g.me, ...g.tay].reduce((n, h, i, a) => (!i || theo[i - 1]) && lgSo.diem(h) > lgSo.diem(a[n]) ? i : n, 0);
    return { win, theo, lai: win ? -g.bet : Math.floor((g.bet * (1 + vao) + g.muc * (3 - vao)) * 19 / 20) - g.bet };
  },
};
// Mau Binh: tinh lai van bang chinh phan luat cua g/maubinh.js (nap mot lan, khong giao dien)
let mbLuat;
const mbSoi = () => mbLuat ??= require('node:vm').runInNewContext(`${require('node:fs').readFileSync(require('node:path').join(__dirname, 'g/maubinh.js'), 'utf8')};({ mbChot, mbXepDung })`, { PLAY: {}, ART: {} });
const mbLa = l => Array.isArray(l) && l.length === 13 && l.every(c => Array.isArray(c) && c.length === 2 && Number.isInteger(c[0]) && c[0] > 1 && c[0] < 15 && Number.isInteger(c[1]) && c[1] >= 0 && c[1] < 4); // van do trinh duyet gui: la hong thi khong dua vao ham xet
// Nho theo van trong mot lan soi: soi() thu toi 21 cach khop lich su, tinh lai moi lan thi mot tai khoan chiem gan het mot nhan
let mbNho = new WeakMap();
const mbTinh = g => { if (!mbLa(g.me) || !mbLa(g.cai)) return null; const x = { bet: g.bet, me: g.me, cai: g.cai, done: false }; return mbSoi().mbChot(x, g.xep) === null ? null : x; };
const mbLai = g => { if (!mbNho.has(g)) mbNho.set(g, mbTinh(g)); return mbNho.get(g); };
// Tien tra le lam tron len hoac xuong: nhan so trong van neu lech duoi 1 chip so voi muc x he so
const lech1 = (back, dung) => Math.abs(back - dung) < 1 ? back : Math.floor(dung);
const SM_HE = [2.1, 2.3]; // Sam Loc: ve nhat, bao Sam tron lot (SM_GOC o g/samloc.js); thua duoc hoan 1/10 muc cho moi la da ra
// Van do giu he so luc chia: chi nhan cap he so ma mot muc quan tri hop le sinh ra duoc (hai so le, cung ti le voi goc, muc 85 den 98). Khac thi tinh theo goc
const smBang = he => Array.isArray(he) && he.length === 2 && he.every(x => Number.isFinite(x) && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6) && he[0] >= 1.7 && he[0] <= 2.3 && Math.abs(he[1] - he[0] * SM_HE[1] / SM_HE[0]) < .0115 ? he : SM_HE;
const smLuat = he => [he[1], TRAN, [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, ...he]];
const smTrang = h => { const c = Array(13).fill(0); for (const x of h) c[x >> 2]++; return c[12] === 4 ? 'Tứ quý heo' : c.slice(0, 12).map(x => x ? 1 : 0).join('').includes('1111111111') ? 'Sảnh mười lá' : c.reduce((t, x) => t + (x >> 1), 0) >= 5 ? 'Năm đôi' : null; };
const LUAT = {
  taixiu: [2, TRAN, [0, 2]], baucua: [4], xidach: [4, TRAN, [0, 1, 1.9, 2.5, 3, 4]], caothap: [MAT, TRAN], baicao: [3, TRAN, [0, 1, 1.9, 3]], lieng: [3.8, TRAN], maubinh: [2.1, TRAN, [0, .6, 1.2, 2.1]], vongquay: [8, TRAN, [0, .5, 1, 1.5, 2, 3, 8]], loto: [100, TRAN, [0, 1, 2, 4, 9, 25, 100]], duathu: [20], pokerdoi: [800, TRAN, [0, 1, 2, 3, 4, 5, 7, 25, 50, 800]], xocdia: [15], leothap: [6298.56, TRAN, LT_HE], caothe: [100, TRAN, [0, ...CT_HE]],
  samloc: smLuat(SM_HE), demla: [3.85, TRAN], tienlen: [3.8, TRAN, [0, 3.8]], phom: [3.8, TRAN, [0, 3.8]], poker: [1000, TRAN, [0, 2, 6, 9, 15, 25, 45, 150, 400, 1000]],
  denlong: [48050, TRAN], caoboi: [MAT * 10, TRAN], movang: [1975, TRAN], rongbien: [9300, TRAN], xuongkeo: [8400, TRAN], trungthu: [MAT, TRAN], vuontrai: [MAT, TRAN],
  thantai: [500, TRAN], khongoc: [2500, TRAN], ruong: [100, TRAN], luoi: [150], longcung: [150], bangcuc: [150], mientay: [150], vucsau: [/*{DEV*/200/*LIVE:150}*/], sanquai: [150], /*{DEV*/khongchien: [400], thietgiap: [600], /*LIVE:}*/dieu: [1000, TRAN],
  thabi: [29, TRAN, [.1, .3, .6, .7, .9, 1.1, 1.3, 1.4, 2, 2.8, 4, 5, 13, 29]], hainhip: [5.82, TRAN * 2], thuyen: [159, TRAN], khobau: [3138010, TRAN],
  roulette: [36], baccarat: [26], longho: [13], sicbo: [210], keno: [10000, TRAN],
};
// Tran he so cua tung tro ban ca. Chi ban DEV co bang nay; goi LIVE thanh {} nen moi id tro ve 150 nhu ban chinh (Me Luoi Day va cac tro khac)
const TRAN_CA = /*{DEV*/{ khongchien: 400, thietgiap: 600, xathan: 300, bosslon: 3000, vucsau: 200 }/*LIVE:{}}*/;
const tranCa = id => Object.hasOwn(TRAN_CA, id) ? TRAN_CA[id] : 150;
// Xi Dach doi sang luat Viet: van moi mang luat = 2. Van chia truoc do khong co dau nay, choi not theo luat va bang cu
const XD_CU = [2.5, TRAN, [0, 1, 2, 2.5]];
const laLuoi = g => isObj(g) && 'air' in g && 'shots' in g;
const mo = g => isObj(g) && !g.done;
// Chip dang nam trong van do: da tru khoi vi nhung chua ghi lich su
const giam = g => !mo(g) ? 0 : laLuoi(g) ? g.bet - g.back : Array.isArray(g.bets) ? tong(g.bets.map(b => b.n)) : g.bet;

const diemXd = h => { let t = tong(h.map(c => c[0] === 14 ? 11 : Math.min(c[0], 10))), a = h.filter(c => c[0] === 14).length; while (t > 21 && a--) t -= 10; return t; };
// Luat Viet, viet rieng voi games.js. bac: 3 xi bang, 2 xi dach, 1 ngu linh, 0 diem thuong
const xdSo = {
  diem(h) { const t = tong(h.map(c => c[0] === 14 ? 1 : Math.min(c[0], 10))); return h.some(c => c[0] === 14) ? [t + 10, t + 9, t].find(x => x <= 21) ?? t : t; },
  bac(h) { const a = h.filter(c => c[0] === 14).length; return h.length === 2 ? a === 2 ? 3 : a && h.some(c => c[0] >= 10 && c[0] <= 13) ? 2 : 0 : h.length === 5 && xdSo.diem(h) <= 21 ? 1 : 0; },
  he({ me, b }) {
    const x = xdSo.diem(me), y = xdSo.diem(b), i = xdSo.bac(me), j = xdSo.bac(b);
    if (x > 21 || (y <= 21 && (i < j || (!i && !j && x < y)))) return 0;
    return y <= 21 && i === j && (i || x === y) ? 1 : [1.9, 3, 2.5, 4][i];
  },
  // Van da xong thi hai ben phai dung dung cho: het luot dung luc, du 16 moi dan, nha cai rut toi 17
  sai(g) {
    const la = [...g.me, ...g.b], qua = (h, n) => h.some((_, i) => i > 1 && xdSo.diem(h.slice(0, i)) >= n);
    if (g.me.length < 2 || g.b.length < 2 || g.me.length > 5 || g.b.length > 5 || new Set(la.map(String)).size !== la.length || !la.every(([r, c]) => Number.isInteger(r) && r >= 2 && r <= 14 && Number.isInteger(c) && c >= 0 && c <= 3)) return 'lá bài không hợp lệ';
    if (Math.max(xdSo.bac(g.me.slice(0, 2)), xdSo.bac(g.b.slice(0, 2))) > 1) return la.length > 4 ? 'hai lá đầu đã phân thắng thua mà vẫn rút thêm' : '';
    const x = xdSo.diem(g.me), y = xdSo.diem(g.b);
    if (qua(g.me, 21) || (x < 16 && g.me.length < 5)) return 'dằn khi chưa đủ 16 điểm hoặc rút sau khi hết lượt';
    return x > 21 ? g.b.length > 2 ? 'nhà cái rút sau khi người chơi quắc' : '' : qua(g.b, 17) || (y < 17 && g.b.length < 5) ? 'nhà cái rút không đúng luật' : '';
  },
};
// Lai lo dung cua mot van da xong, tinh lai tu chinh van do. undefined: khong tinh duoc
const TINH = {
  xidach(g) { if (g.luat) return lech1(g.back, g.bet * xdSo.he(g)) - g.bet; const a = diemXd(g.me), b = diemXd(g.b), n = h => h.length === 2 && diemXd(h) === 21; return a > 21 ? -g.bet : n(g.me) ? n(g.b) ? 0 : Math.floor(g.bet * 2.5) - g.bet : n(g.b) ? -g.bet : b > 21 || a > b ? g.bet : a === b ? 0 : -g.bet; },
  hainhip(g) { const tai = tong(g.d) >= 11; return tong(g.bets.map(b => (b.tai === tai ? Math.floor(b.n * b.m + 1e-6) : 0) - b.n)); },
  dieu: g => g.out ? Math.floor(g.bet * g.out / 100) - g.bet : -g.bet,
  thuyen(g, muc = 96) { const p = { em: .95, vua: .88, dong: .75, bao: .6 }[g.lv]; return g.sunk ? -g.bet : Math.floor(g.bet * (g.n ? Math.floor(100 * (muc / 100) / p ** g.n) / 100 : 1) + 1e-6) - g.bet; },
  khobau(g, muc = 96) {
    if (g.hit >= 0) return -g.bet;
    // So bay va so o mo do trinh duyet gui: khong chan thi n = 1e12 lam may chu lap mai
    if (!(g.n >= 0 && g.n <= 25 && g.open.length <= 25)) return NaN;
    const c = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
    return Math.floor(g.bet * Math.floor(muc * c(25, g.n) / c(25 - g.open.length, g.n)) / 100) - g.bet;
  },
  tienlen: g => g.win === 0 ? g.bet * 4 - Math.floor(g.bet / 5) - g.bet : -g.bet,
  demla(g) { const la = p => p === g.win ? 0 : g.white ? 13 : g.hands[p].length === 13 ? 26 : Math.min(26, g.hands[p].length + 2 * g.hands[p].filter(c => c >= 48).length); const thu = (la(0) + la(1) + la(2) + la(3)) * g.gia; return g.win === 0 ? thu - Math.floor(thu / 20) : -la(0) * g.gia; },
  samloc: (g, he = SM_HE) => lech1(g.back, g.bet * (g.win ? g.sam === 0 ? 0 : (10 - g.hands[0].length) / 10 : he[+(g.sam === 0)])) - g.bet,
  phom: g => g.winner === 0 ? Math.floor(g.bet * 3.8) - g.bet : -g.bet,
  lieng: g => lgSo.du(g) ? lgSo.tinh(g).lai : g.win === 0 ? Math.floor((g.bet * (1 + g.theo.filter(Boolean).length) + g.muc * (3 - g.theo.filter(Boolean).length)) * 19 / 20) - g.bet : -g.bet,
  maubinh: g => { const x = mbLai(g); return x ? x.back - g.bet : NaN; },
  pokerdoi: (g, he = PD_HE) => lech1(g.back, g.bet * (he[pdBac(g.c)] || 0)) - g.bet,
  leothap(g, muc = 96) { if (g.fell) return -g.bet; const r = { de: 4 / 3, vua: 3 / 2, kho: 2, ac: 3 }[g.lv]; return lech1(g.back, g.bet * (Math.round(1e4 * (muc / 100) * r ** g.n) / 1e4)) - g.bet; },
  caothe(g) { const k = CT_HE.findIndex((_, i) => g.o.filter(x => x === i).length === 3); return lech1(g.back, g.bet * (CT_HE[k] || 0)) - g.bet; },
};
// Ban cuoc chung (g/ban.js): khong co van do, chi de lai cua dat cua van gan nhat (last) va ket qua o cuoi bang cau (hist). Tra ve tong nhan lai; undefined: ket qua la
const RL_DO = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]), RL = {
  low: n => n && n < 19 ? 2 : 0, high: n => n > 18 ? 2 : 0, even: n => n && n % 2 === 0 ? 2 : 0, odd: n => n % 2 ? 2 : 0, red: n => RL_DO.has(n) ? 2 : 0, black: n => n && !RL_DO.has(n) ? 2 : 0,
  d1: n => n && n < 13 ? 3 : 0, d2: n => n > 12 && n < 25 ? 3 : 0, d3: n => n > 24 ? 3 : 0, c1: n => n % 3 === 1 ? 3 : 0, c2: n => n % 3 === 2 ? 3 : 0, c3: n => n && n % 3 === 0 ? 3 : 0,
};
// Cua phu Baccarat: tong nhan lai tren 100 chip theo la hai ben (0 la thua), viet rieng voi g/ban.js de doi chieu
const doi = h => h[0][0] === h[1][0], hao = h => doi(h) && h[0][1] === h[1][1], soLa = ([p, b]) => p.length + b.length;
const BC_PHU = { pp: ([p]) => doi(p) ? 1200 : 0, bp: ([, b]) => doi(b) ? 1200 : 0, ep: ([p, b]) => doi(p) || doi(b) ? 600 : 0, pf: ([p, b]) => hao(p) || hao(b) ? 2600 : 0, tai: l => soLa(l) > 4 ? 154 : 0, xiu: l => soLa(l) === 4 ? 250 : 0 };
// Hai ben cua mot van Baccarat ([Con, Cai]) co rut dung luat khong, viet rieng voi g/ban.js. '' la dung.
// Hai la dau co ben 8, 9 diem thi dung; Con rut khi 0-5; Con dung thi Cai rut khi 0-5, Con rut thi Cai nhin la thu ba cua Con
const bcDiem = h => tong(h.map(([r]) => r === 14 ? 1 : r >= 10 ? 0 : r)) % 10;
const bcKq = la => { const [x, y] = la.map(bcDiem); return x > y ? 'p' : y > x ? 'b' : 't'; };
const bcLaDung = la => Array.isArray(la) && la.length === 2 && la.every(h => Array.isArray(h) && (h.length === 2 || h.length === 3) && h.every(c => Array.isArray(c) && c.length === 2 && Number.isInteger(c[0]) && c[0] >= 2 && c[0] <= 14 && Number.isInteger(c[1]) && c[1] >= 0 && c[1] <= 3));
const BC_CAI = ['0123456789', '0123456789', '0123456789', '012345679', '234567', '4567', '67', '']; // diem Cai 0..7: rut khi la thu ba cua Con co diem nay
function bcSai(la) {
  if (!bcLaDung(la)) return 'lá hai bên không hợp lệ';
  const [p, b] = la, x = bcDiem(p.slice(0, 2)), y = bcDiem(b.slice(0, 2)), du = x > 7 || y > 7, con = !du && x < 6;
  if (con !== (p.length === 3)) return `Con ${x} điểm, Cái ${y} điểm ở hai lá đầu mà Con ${con ? 'không rút' : 'rút'} lá thứ ba`;
  const cai = !du && (con ? BC_CAI[y].includes(bcDiem([p[2]])) : y < 6);
  return cai === (b.length === 3) ? '' : `Cái ${y} điểm${con ? `, lá thứ ba của Con ${bcDiem([p[2]])} điểm,` : ''} mà ${cai ? 'không rút' : 'rút'} lá thứ ba`;
}
const BAN = {
  longho: { cua: k => ['d', 't', 'h'].includes(k), tra: ({ d = 0, t = 0, h = 0 }, k) => ({ d: d * 2, t: t * 2, h: h * 13 + Math.floor(d / 2) + Math.floor(t / 2) })[k] },
  // la: la hai ben cua van gan nhat ([Con, Cai]), chi can khi co dat cua phu; phai ra dung ket qua ghi o bang cau
  baccarat: { cua: k => ['p', 'b', 't'].includes(k) || Object.hasOwn(BC_PHU, k), tra({ p = 0, b = 0, t = 0, ...phu }, k, la) {
    const chinh = { p: p * 2, b: b + Math.floor(b * 19 / 20), t: t * 9 + p + b }[k];
    if (chinh === undefined || !Object.keys(phu).length) return chinh;
    if (!bcLaDung(la) || k !== bcKq(la)) return undefined;
    return chinh + tong(Object.entries(phu).map(([c, v]) => Math.floor(v * BC_PHU[c](la) / 100)));
  } },
  roulette: { cua: k => Object.hasOwn(RL, k) || /^n([0-9]|[12][0-9]|3[0-6])$/.test(k), tra: (o, n) => Number.isInteger(n) && n >= 0 && n <= 36 ? tong(Object.entries(o).map(([k, v]) => v * (Object.hasOwn(RL, k) ? RL[k](n) : k === 'n' + n ? 36 : 0))) : undefined },
};
// Van do luc truoc (a) va chinh van do luc sau (b): nhung gi luat khong cho doi. Tra ve cau mo ta, '' la on
const dau = (a, b) => bang(b.slice(0, a.length), a);
const DO = {
  lieng: (a, b) => a.muc !== b.muc || !bang(a.me, b.me) || !bang(a.tay, b.tay) || !bang(a.capMay, b.capMay) ? 'bài đã chia hoặc cấp máy bị đổi' : '',
  maubinh: (a, b) => !bang(a.me, b.me) || !bang(a.cai, b.cai) ? 'bài đã chia bị đổi' : '',
  xidach(a, b) { if (a.luat !== b.luat) return 'dấu luật của ván bị đổi'; const r = a.d.slice(b.d.length).reverse(), them = [...b.me.slice(a.me.length), ...b.b.slice(a.b.length)]; return !dau(a.me, b.me) || !dau(a.b, b.b) || !dau(b.d, a.d) || !bang(r, them) ? 'lá bài đã chia bị đổi' : ''; },
  caothap: (a, b) => b.n < a.n || (b.n === a.n && !b.done && (b.pot !== a.pot || !bang(a.c, b.c))) ? 'lá đang mở hoặc số bước bị đổi' : b.pot > a.pot * (13 * mucCua('caothap', a) / 100) ** (b.n - a.n) * 1.000001 ? 'số chip đang giữ tăng quá luật' : '',
  hainhip: (a, b) => a.d[0] !== b.d[0] || !bang(a.bets[0], b.bets[0]) ? 'viên đầu hoặc cửa đặt đầu bị đổi' : '',
  dieu: (a, b) => a.c !== b.c || a.t0 !== b.t0 || a.auto !== b.auto ? 'điểm đứt dây hoặc giờ thả bị đổi' : '',
  thuyen: (a, b) => a.lv !== b.lv || b.n < a.n ? 'mức biển hoặc số sóng bị đổi' : '',
  khobau: (a, b) => a.n !== b.n || !bang(a.traps, b.traps) || !dau(a.open, b.open) ? 'vị trí bẫy hoặc ô đã mở bị đổi' : '',
  tienlen: (a, b) => b.hands.some((h, p) => { const co = new Set(a.hands[p]); return h.some(c => !co.has(c)); }) ? 'bài trên tay có lá lạ' : '',
  demla: (a, b) => a.gia !== b.gia ? 'giá một lá bị đổi' : b.hands.some((h, p) => { const co = new Set(a.hands[p]); return h.some(c => !co.has(c)); }) ? 'bài trên tay có lá lạ' : '',
  samloc(a, b) {
    // Bai do trinh duyet gui: qua 4 tay, 10 la mot tay hay 40 la da ra thi ghi luon, khong dem ra so
    if (![a, b].every(g => g.hands.length <= 4 && g.hands.every(h => h.length <= 10) && g.ra.length <= 40)) return 'số lá không hợp lệ';
    if (!bang(a.he, b.he) || a.dau !== b.dau) return 'hệ số trả hoặc người đi trước bị đổi';
    if (!a.hoi && (b.hoi || b.sam !== a.sam)) return 'việc báo Sâm bị đổi';
    if (b.hands.some((h, p) => { const co = new Set(a.hands[p]); return h.some(c => !co.has(c)); })) return 'bài trên tay có lá lạ';
    const ra = new Set(b.ra.slice(a.ra.length));
    return a.ra.some((c, i) => b.ra[i] !== c) || a.hands.some((h, p) => { const con = new Set(b.hands[p]); return h.some(c => !con.has(c) && !ra.has(c)); }) ? 'lá rời tay mà không ra bàn' : '';
  },
  pokerdoi: (a, b) => !bang(a.he, b.he) || a.c.some((x, i) => (!b.done || b.giu[i]) && !bang(x, b.c[i])) ? 'bài đã chia hoặc bảng trả bị đổi' : '',
  leothap: (a, b) => a.lv !== b.lv || b.n < a.n || !dau(a.h, b.h) ? 'độ khó hoặc các tầng đã leo bị đổi' : '',
  phom: (a, b) => !dau(b.stock, a.stock) || a.first !== b.first ? 'bài nọc bị đổi' : '',
};
// Loi cua chinh van do. a: ban truoc cua van dang do (neu co), chi de biet van tu ban cu von thieu truong nao
const LG_LAN = { __proto__: null, up: 1, theo: 2, to: 4 }; // tong cuoc theo nuoc, tinh bang lan muc
const TU = {
  lieng(g, a) {
    if (g.bet !== g.muc * (g.done ? LG_LAN[g.nuoc] : 1)) return `tổng cược ${g.bet} không khớp mức ${g.muc} và nước đã đi`;
    // Ban cu co van thieu truong: chi mien khi ban truoc la CHINH van nay va von da thieu dung truong do
    const cu = mo(a) && a.muc === g.muc && bang(a.me, g.me) && bang(a.tay, g.tay) ? a : null, thieu = k => !lgSo[k](g) && !(cu && !lgSo[k](cu)); if (thieu('du') || thieu('capDu')) return 'thiếu bài hoặc cấp của máy';
    if (!lgSo.du(g)) return '';
    const la = [g.me, ...g.tay].flat(); if (new Set(la.map(String)).size !== 12 || !la.every(([b, c]) => Number.isInteger(b) && b >= 2 && b <= 14 && Number.isInteger(c) && c >= 0 && c <= 3)) return 'mười hai lá không hợp lệ';
    if (!g.done) return '';
    const x = lgSo.tinh(g); return g.win !== x.win || !bang(g.theo, x.theo) ? `người thắng ghi ${g.win}, tính lại từ bốn tay bài là ${x.win}, hoặc máy theo, úp không đúng` : '';
  },
  maubinh(g) {
    const la = [...g.me, ...g.cai]; if (g.me.length !== 13 || g.cai.length !== 13 || new Set(la.map(String)).size !== 26 || !la.every(([b, c, ...du]) => !du.length && Number.isInteger(b) && b >= 2 && b <= 14 && Number.isInteger(c) && c >= 0 && c <= 3)) return 'hai mươi sáu lá không hợp lệ';
    if (!mbSoi().mbXepDung(g.xep)) return 'cách xếp không đủ mười ba lá';
    if (!g.done) return '';
    const x = mbLai(g); return !x ? 'binh lủng mà vẫn chốt' : !bang(x.an, g.an) || !bang(x.caiChi, g.caiChi) || x.back !== g.back ? 'số chi ăn hoặc bài nhà cái không khớp cách xếp' : '';
  },
  // a la van do cu dang choi (neu b chinh la van do): chi van do moi duoc mang luat cu
  xidach: (g, a, tiep) => g.luat ? g.luat !== 2 ? 'dấu luật lạ' : g.done ? xdSo.sai(g) : '' : tiep ? '' : 'ván mới chia theo luật cũ (trang mở từ trước khi đổi luật, hoặc dữ liệu bị sửa)',
  pokerdoi: g => g.c.length !== 5 || new Set(g.c.map(String)).size !== 5 || !g.c.every(([b, c]) => b >= 2 && b <= 14 && c >= 0 && c <= 3) ? 'năm lá không hợp lệ' : '',
  demla: g => g.gia * 26 !== g.bet ? 'giá một lá không khớp số chip giữ trước' : g.done && !g.white && g.hands[g.win].length ? 'người thắng vẫn còn bài' : '',
  samloc: g => g.hands.length !== 4 || g.hands.some(h => h.length > 10) || g.hands.flat().length + g.ra.length !== 40 || new Set([...g.hands.flat(), ...g.ra]).size !== 40 ? 'số lá không hợp lệ' : g.white ? g.ra.length || smTrang(g.hands[g.win]) !== g.white ? 'tới trắng không đúng bài' : '' : !g.done ? '' : g.chan ? g.sam == null || g.win === g.sam || g.by !== g.win || g.ra.length < 2 ? 'bị chặn Sâm mà không có người báo hay nước chặn' : '' : g.hands[g.win].length ? 'người thắng vẫn còn bài' : g.sam != null && g.win !== g.sam ? 'có người báo Sâm nhưng người khác ra hết bài' : '',
  dieu: g => g.done && g.out > g.c ? 'thu dây ở hệ số cao hơn điểm đứt' : '',
  khobau: g => { const t = new Set(g.traps); return g.open.some(i => t.has(i)) ? 'mở trúng bẫy mà vẫn tính là ngọc' : ''; },
  tienlen: g => g.done && !g.white && g.hands[g.win].length ? 'người thắng vẫn còn bài' : '',
  hainhip: (g, a, tiep) => g.bets.some(b => b.m > hnCao(mucCua('hainhip', tiep ? a : null))) ? 'hệ số cao hơn bảng' : '',
  leothap: g => g.n > 8 || g.n !== g.h.length - (g.fell ? 1 : 0) || g.h.slice(0, g.n).some(x => x.b.includes(x.c)) ? 'số tầng đã qua không khớp các ô đã chọn' : '',
  thuyen: g => g.n > 10 ? 'quá 10 sóng' : '',
  // Van chi dat cua chinh cung ghi la. Tab mo tu ban cu khong biet ghi la: thieu la, hay la cua van truoc con nguyen, thi bo qua (dat cua phu ma thieu la thi BAN.baccarat.tra van bat)
  baccarat: (g, a) => g.la === undefined || bang(g.la, a?.la) ? '' : bcSai(g.la) || (g.hist.at(-1) !== bcKq(g.la) ? 'lá hai bên không ra kết quả ghi ở bảng cầu' : ''),
  caothe: g => { const n = CT_HE.map((_, i) => g.o.filter(x => x === i).length); return g.o.length !== 9 || tong(n) !== 9 || n.some(x => x > 3) || n.filter(x => x === 3).length > 1 ? 'thẻ xếp sai luật' : ''; },
};

// Van do la du lieu trinh duyet gui va bi duyet lai moi vong k: qua co thi ghi roi bo, truoc khi duyet. Van that chi vai tram toi vai nghin ky tu,
// got va last la object vai chuc khoa (chuoi dua vao Object.values se thanh hang chuc nghin phan tu)
const VAN_TOI_DA = 8192, KHOA_TOI_DA = 100, itKhoa = o => isObj(o) && Object.keys(o).length <= KHOA_TOI_DA;
const quaCo = (id, g) => isObj(g) && (JSON.stringify(g).length > VAN_TOI_DA || (laLuoi(g) && !itKhoa(g.got)) || (Object.hasOwn(BAN, id) && isObj(g.last) && !itKhoa(g.last)));

// sanh: { tro: [muc duoc phep] } cua cac tro quan tri da dat muc rieng (quantri.js mucHop). giaPhao: { tro: gia vien phao / muc dan }
// chinh: cac tro dang hay vua doi muc tra (quantri.js), bang he so goc o tren khong con dung nen bo qua cac phep so theo he so
function soi(cu, moi, { bu = 0, now = Date.now(), chinh = new Set(), sanh = {}, giaPhao = {}, dev = false } = {}) {
  mbNho = new WeakMap();
  const ra = [], bao = (ma, nd, chip = 0) => ra.push({ ma, nd, chip: Number.isSafeInteger(Math.round(chip)) ? Math.round(chip) : 0 });
  try {
    const van = moi.played - cu.played;
    if (van < 0) bao('van_giam', `Số ván đã chơi giảm từ ${vi(cu.played)} xuống ${vi(moi.played)}: có thể nạp lại ví cũ`, moi.chip - cu.chip);
    if (van > 20) bao('qua_nhieu_van', `${vi(van)} ván trong một lần lưu, lịch sử chỉ giữ 20 nên không đối chiếu được (mất mạng lâu cũng có thể ra vậy)`, moi.chip - cu.chip);
    for (const id of Object.keys(moi.prog)) if (moi.prog[id] - (cu.prog[id] || 0) > Math.max(0, van)) { bao('nhiem_vu', `Tiến độ nhiệm vụ ${id} tăng ${vi(moi.prog[id] - (cu.prog[id] || 0))} nhưng chỉ thêm ${vi(Math.max(0, van))} ván`); break; }

    const la = new Set([cu.live, moi.live].flatMap(l => Object.keys(l).filter(id => quaCo(id, l[id]))));
    if (la.size) {
      for (const id of la) bao('van_do', `${id}: ván quá cỡ hoặc hình dạng lạ`);
      const bo = v => ({ ...v, live: Object.fromEntries(Object.entries(v.live).filter(([id]) => !la.has(id))) });
      cu = bo(cu); moi = bo(moi);
    }

    // Tim so dong lich su moi them. Nhieu cach khop thi lay cach it dau hieu la nhat
    const L = moi.log, C = cu.log; let nhat = null;
    for (let k = 0; k <= L.length; k++) {
      const cuoi = L.slice(k);
      if (cuoi.length !== Math.min(C.length, 20 - k) || !bang(cuoi, C.slice(0, cuoi.length))) continue;
      const l = soiVan(cu, moi, L.slice(0, k), { bu, now, chinh, sanh, giaPhao, dev, du: k < 20 || van <= 20, van });
      if (!nhat || l.length < nhat.length) nhat = l;
      if (!l.length) break;
    }
    if (nhat) nhat.forEach(x => bao(...x));
    else bao('lich_su', 'Lịch sử ván cũ bị sửa hoặc bị xóa', moi.chip - cu.chip);
  } catch { bao('hinh_dang', 'Ván đang dở có hình dạng lạ, không đọc được', (moi.chip || 0) - (cu.chip || 0)); }
  return ra;
}
function soiVan(cu, moi, them, { bu, now, du, van, chinh, sanh, giaPhao, dev }) {
  // Van dat duoi 10 chip khong tang so van: chi ban ca co. Lai lo cua dong phai vua voi muc dat duoi 10 (cao nhat 150 lan); me vua xong con do thi xem dung so chip da ban
  const ra = [], nho = them.filter(([g, net], i) => { const b = moi.live[g]; return laLuoi(b) && net > -10 && net < 10 * tranCa(g) && !(b.done && b.bet >= 10 && them.findIndex(l => l[0] === g) === i); }).length;
  if (van >= 0 && van <= 20 && (them.length < van || them.length - van > nho)) ra.push(['so_van', `Số ván tăng ${van} nhưng lịch sử thêm ${them.length} dòng`]);

  // So chip: vi moi = vi cu + lai lo cac van + chip doi tu diem + chip cua van do cu - chip cua van do moi
  const doCu = tong(Object.values(cu.live).map(giam)), doMoi = tong(Object.values(moi.live).map(giam));
  const luot = Math.max(0, cu.spins - moi.spins) + (moi.spun !== cu.spun ? 1 : 0);
  const tieu = cu.free + cu.paid - moi.free - moi.paid; // diem da tieu, chua ke diem trung vong quay
  const lech = moi.chip - cu.chip - tong(them.map(l => l[1])) - doCu + doMoi - bu - 10 * tieu;
  if (!Number.isFinite(lech)) throw new Error('hinh dang la');
  if (du && (luot ? lech < 0 || lech > 1000 * luot || lech % 100 : lech)) ra.push([lech > 0 ? 'chip_thua' : 'chip_thieu', `Chip ${lech > 0 ? 'nhiều' : 'ít'} hơn sổ ${vi(Math.abs(lech))}: ví ${vi(cu.chip)} → ${vi(moi.chip)}, ${them.length} ván mới`, lech]);

  // Tung van: khong thang qua muc cao nhat cua tro, khong dat qua so chip dang co
  // Poker Doi Bai: van do giu bang tra luc chia, ke ca khi quan tri da tra muc ve mac dinh tu lau. Chi dong cu nhat (ket qua cua chinh van do do) duoc tinh theo bang cu
  let pdCu = mo(cu.live.pokerdoi) ? pdBang(cu.live.pokerdoi.he) : PD_HE; const pdHe = pdCu;
  let smCu = mo(cu.live.samloc) ? smBang(cu.live.samloc.he) : SM_HE; const smHe = smCu; // Sam Loc cung vay
  const buocCu = {}; for (const id in BUOC) buocCu[id] = mucCua(id, mo(cu.live[id]) ? cu.live[id] : null); // van nhieu buoc cung vay
  const buocHe = { ...buocCu };
  // Xi Dach: dong cu nhat la ket qua cua van do chia theo luat cu
  let xdCu = mo(cu.live.xidach) && !cu.live.xidach.luat;
  let co = cu.chip + doCu + Math.max(0, bu) + 10 * Math.max(0, tieu) + 1000 * luot;
  for (const [g, net] of [...them].reverse()) {
    const [cao, tran = Infinity, he] = chinh.has(g) ? [Infinity, LUAT[g]?.[1]] : g === 'pokerdoi' ? [pdCu[0], TRAN, [0, ...pdCu]] : g === 'samloc' ? smLuat(smCu) : g === 'xidach' && xdCu ? XD_CU : Object.hasOwn(BUOC, g) ? luatTheo(g, buocCu[g]) : LUAT[g] || [Infinity], dat = Math.min(co, tran);
    if (g === 'xidach') xdCu = false;
    if (Object.hasOwn(BUOC, g)) buocCu[g] = BUOC[g];
    if (g === 'pokerdoi') pdCu = PD_HE;
    if (g === 'samloc') smCu = SM_HE;
    if (-net > dat) ra.push(['dat_qua', `${g}: thua ${vi(-net)} trong khi chỉ đặt được tối đa ${vi(dat)}`, net]);
    else if (net > dat * (cao - 1) + .999) ra.push(['thang_qua', `${g}: thắng ${vi(net)}, cao nhất theo luật là ${vi(Math.floor(dat * (cao - 1)))}`, net]);
    else if (he && !he.some(h => khopHe(net, h, dat))) ra.push(['so_la', `${g}: lãi lỗ ${vi(net)} không khớp mức đặt và hệ số nào`, net]);
    else if (he && sanh[g] && ![...sanh[g], cu.live[g]?.bet].some(m => he.some(h => Math.abs(m * h - m - net) < 1))) ra.push(['so_la', `${g}: lãi lỗ ${vi(net)} không khớp mức nào của sảnh`, net]);
    co += net;
  }

  for (const [id, a] of Object.entries(cu.live)) {
    const b = moi.live[id];
    if (!mo(a) || (dev && (a.dev || b?.dev))) continue; // chi tin dau nay o ban DEV, o LIVE nguoi choi tu gan duoc. dev: van sap san o ban Dev, khong ghi lich su
    if (bang(a, b)) continue; // khong doi gi (van do may chu giu thi trinh duyet chi co phan duoc thay, khong tinh lai duoc)
    const xong = them.filter(l => l[0] === id).length, sua = nd => ra.push(['van_do', `${id}: ${nd}`]);
    if (!isObj(b)) { sua('ván đang dở biến mất'); continue; }
    if (!xong && !(b.done && laLuoi(b) && !b.shots) && b.done) { sua('ván đang dở kết thúc mà không ghi lịch sử'); continue; }
    if (xong > 1 || (xong && !b.done)) continue; // da sang van khac, khong con ban cu de so
    if (laLuoi(a)) {
      if (b.done && !b.shots && (xong || a.shots === a.airN)) continue; // me hoan het dan thi dong ma khong ghi lich su
      if (b.shots < a.shots - a.airN || b.bet < a.bet - a.air || b.back < a.back) sua('số viên hoặc số chip của mẻ bị giảm'); continue;
    }
    // Lieng: theo, to lam tong cuoc tang, TU.lieng kiem
    if (a.bet !== b.bet && id !== 'lieng') { sua(`mức đặt đổi từ ${a.bet} thành ${b.bet}`); continue; }
    if (Object.hasOwn(BUOC, id) && a.tile !== b.tile) sua('mức trả của ván bị đổi');
    const loi = chinh.has(id) && ['caothap'].includes(id) ? '' : DO[id]?.(a, b); if (loi) sua(loi);
  }
  // Ban cuoc chung: van moi nao cung them mot ket qua vao bang cau
  for (const id of Object.keys(BAN)) if (them.some(l => l[0] === id) && (!isObj(moi.live[id]) || bang(moi.live[id], cu.live[id]))) ra.push(['van_do', `${id}: có ván mới nhưng bảng cầu không thêm kết quả`]);
  for (const [id, b] of Object.entries(moi.live)) {
    if (!isObj(b) || (dev && b.dev) || bang(b, cu.live[id])) continue;
    // Tro nhieu buoc khong bao gio mang hinh me ca: gan vao la de tron phep kiem muc tra ben duoi
    if (Object.hasOwn(BUOC, id) && laLuoi(b)) ra.push(['van_do', `${id}: ván mang hình dạng mẻ cá`]);
    if (laLuoi(b)) {
      const ca = tong(Object.values(b.got)), vien = Math.max(...sanh[id] || [5000]), phi = b.phi ?? 0; // phi: phi doi sang phao, nam trong b.bet
      const gia = Math.ceil(vien * (giaPhao[id] || 1)); // gia x1,5 voi muc le: trinh duyet lam tron len (luGia)
      // Me do tu truoc khi quan tri ha muc: phan da ghi so giu nguyen, chi vien moi theo muc moi
      const a = cu.live[id], tiep = mo(a) && laLuoi(a) && !them.some(l => l[0] === id && !b.done), cuCa = tiep ? tong(Object.values(a.got)) : 0;
      const tran = tranCa(id); // tran: he so cao nhat cua tro ban ca (150 cho Me Luoi Day; xem TRAN_CA)
      const maxBan = Math.max(b.shots * gia, tiep ? a.bet - (a.phi ?? 0) + Math.max(0, b.shots - a.shots + a.airN) * gia : 0), maxThu = Math.max(ca * vien * tran, tiep ? a.back + Math.max(0, ca - cuCa) * vien * tran : 0);
      if (![b.bet, b.back, b.shots, b.air, b.airN, phi].every(nat) || b.air > b.bet || b.bet - phi > maxBan || ca > b.shots || b.back > maxThu) ra.push(['van_do', `${id}: số viên, số chip bắn và số chip thu không khớp nhau`, b.back - b.bet]);
      // Dung cung mot me: chi so voi phan moi them tu lan luu truoc. Vien dang bay luc do (air) co the da trung hay duoc hoan. Me rong da dong la me khac
      else if (mo(a) && laLuoi(a) && !(b.done && !b.shots) && them.filter(l => l[0] === id).length === (b.done ? 1 : 0)) {
        const vienMoi = b.shots - a.shots + a.airN, banMoi = b.bet - phi - (a.bet - (a.phi ?? 0)) + a.air, thuMoi = b.back - a.back; // moi con ca tra nhieu nhat 150 lan muc, gia vien khong thap hon muc x min(1, gia phao)
        if (banMoi < Math.max(0, vienMoi) || banMoi > Math.max(0, vienMoi) * gia || (thuMoi && ca <= cuCa) || thuMoi * Math.min(1, giaPhao[id] || 1) > banMoi * tran || Object.entries(a.got).some(([k, n]) => (b.got[k] ?? 0) < n)) ra.push(['van_do', `${id}: chip bắn, chip thu thêm không khớp số viên và số cá mới của mẻ`, thuMoi]);
      }
      // Me sau me vua xong ma vien nao cung duoc hoan thi dong khong ghi lich su: dong moi nhat la cua me truoc
      const l = them.find(l => l[0] === id); if (b.done && l && (b.shots || b.bet) && !chinh.has(id) && l[1] !== b.back - b.bet) ra.push(['sai_ket_qua', `${id}: mẻ ra ${vi(b.back - b.bet)} nhưng lịch sử ghi ${vi(l[1])}`, l[1] - b.back + b.bet]);
      continue;
    }
    const loi = chinh.has(id) && id === 'hainhip' ? '' : TU[id]?.(b, cu.live[id], mo(cu.live[id]) && them.filter(l => l[0] === id).length === (b.done ? 1 : 0)); if (loi) ra.push(['van_do', `${id}: ${loi}`]);
    if (mo(b) && !(Array.isArray(b.bets) ? b.bets.every(x => hopCuoc(x.n)) : hopCuoc(b.bet))) ra.push(['dat_la', `${id}: mức đặt ${vi(giam(b))} không có trên bàn`]);
    else if (sanh[id] && (id === 'lieng' ? cu.live[id]?.muc !== b.muc : cu.live[id]?.bet !== b.bet) && !sanh[id].includes(id === 'demla' ? b.gia : id === 'lieng' ? b.muc : b.bet)) ra.push(['dat_la', `${id}: mức đặt ${vi(+(id === 'lieng' ? b.muc : b.bet) || 0)} không có trong sảnh`]);
    if (id === 'dieu' && b.done && b.out && Math.log(b.out / 100) / 8e-5 > now - b.t0 + 60000) ra.push(['dong_ho', `dieu: thu ở ${b.out / 100}x sớm hơn thời gian bay cần có`]);
    const moiNhat = them.find(l => l[0] === id);
    // Van vua chia khi bang goc dang chay thi phai mang bang goc: ghi ngay luc chia, vi luc xong se tinh theo bang nay
    if (id === 'pokerdoi' && mo(b) && !chinh.has(id) && (moiNhat || !mo(cu.live[id])) && !bang(b.he, PD_HE)) ra.push(['van_do', `${id}: ván mới chia mang bảng trả khác bảng đang chạy`]);
    if (id === 'samloc' && !chinh.has(id) && (mo(b) ? moiNhat || !mo(cu.live[id]) : moiNhat && (!mo(cu.live[id]) || them.filter(l => l[0] === id).length > 1)) && !bang(b.he, SM_HE)) ra.push(['van_do', `${id}: ván mới chia mang hệ số khác hệ số đang chạy`]);
    if (Object.hasOwn(BUOC, id) && mo(b) && !chinh.has(id) && (moiNhat || !mo(cu.live[id])) && b.tile !== undefined && b.tile !== BUOC[id]) ra.push(['van_do', `${id}: ván mới chia mang mức trả khác mức đang chạy`]);
    // Baccarat khong co van do, chi giu cua dat cua van gan nhat (last). Chi xet khi lan luu nay co van moi: "van truoc" cu nam yen thi khong tinh
    if (id === 'baccarat' && sanh[id] && moiNhat && isObj(b.last)) { const la = Object.keys(b.last).filter(k => BAN.baccarat.cua(k) && !ghepMuc(b.last[k], sanh[id])); if (la.length) ra.push(['dat_la', `${id}: đặt ${la.map(k => vi(+b.last[k] || 0)).join(', ')} không ghép được từ các mức của sảnh`]); }
    // Cao Thap: thua mat muc dat, dung thi lay so dang giu lam tron xuong. La mo khong luu lai het nen khong biet van nao dang ra phai thua
    if (id === 'caothap' && b.done && moiNhat && !chinh.has(id) && moiNhat[1] !== -b.bet && !(b.n > 0 && moiNhat[1] === Math.floor(b.pot) - b.bet)) ra.push(['sai_ket_qua', `${id}: đang giữ ${vi(Math.floor(b.pot))}, đặt ${vi(b.bet)} nhưng lịch sử ghi ${vi(moiNhat[1])}`, moiNhat[1] + b.bet]);
    if (BAN[id] && moiNhat && !chinh.has(id)) {
      const l = isObj(b.last) && Object.entries(b.last), hop = l && l.length && l.every(([k, v]) => BAN[id].cua(k) && nat(v)), kq = hop ? BAN[id].tra(b.last, Array.isArray(b.hist) ? b.hist.at(-1) : undefined, b.la) : undefined;
      if (kq === undefined) ra.push(['van_do', `${id}: cửa đặt hoặc kết quả của ván gần nhất không đọc được`]);
      else { const net = kq - tong(l.map(x => x[1])); if (net !== moiNhat[1]) ra.push(['sai_ket_qua', `${id}: ván ra ${vi(net)} nhưng lịch sử ghi ${vi(moiNhat[1])}`, moiNhat[1] - net]); }
    }
    if (b.done && moiNhat && TINH[id] && !chinh.has(id)) {
      const mot = them.filter(l => l[0] === id).length === 1, kq = id === 'pokerdoi' && mot ? TINH[id](b, pdHe) : id === 'samloc' && mot ? TINH[id](b, smHe) : Object.hasOwn(BUOC, id) && mot ? TINH[id](b, buocHe[id]) : TINH[id](b);
      if (kq !== moiNhat[1]) ra.push(['sai_ket_qua', `${id}: ván ra ${vi(kq)} nhưng lịch sử ghi ${vi(moiNhat[1])}`, moiNhat[1] - kq]);
    }
  }
  return ra;
}

// Nguoi choi that chi tang diem luc luu bang vong quay (cao nhat 100 diem moi luot); qua va diem danh do may chu cong.
// paid, locked chi may chu duoc tang. Lech thi keo ve muc cao nhat hop le, luong choi binh thuong khong bao gio cham toi.
// thay: lan cuoi may chu gap nguoi nay, de may mat mang nhieu ngay van giu du diem moi ngay mot luot
function giu(cu, moi, { now = Date.now(), thay = now } = {}) {
  const ra = [], keo = (k, max, ten) => { if (moi[k] > max) { ra.push({ ma: 'diem', nd: `${ten} gửi lên ${vi(moi[k])}, cao nhất hợp lệ ${vi(max)}: máy chủ giữ mức hợp lệ`, chip: 0 }); moi[k] = max; } };
  let ngayMoi = 0;
  if (moi.spun !== cu.spun) {
    if (moi.spun < cu.spun && cu.spun <= ngay(now + DAY)) { ra.push({ ma: 'vong_quay', nd: `Ngày quay lùi từ ${cu.spun} về ${moi.spun || 'trống'}: máy chủ giữ ngày cũ`, chip: 0 }); moi.spun = cu.spun; }
    // Nhay toi tuong lai roi lui ve hom nay thi moi vong lai duoc them mot luot: giu ngay cu
    else if (moi.spun > ngay(now + DAY)) { ra.push({ ma: 'vong_quay', nd: `Ngày quay ${moi.spun} ở tương lai: máy chủ giữ ngày cũ`, chip: 0 }); moi.spun = cu.spun; }
    else if (moi.spun >= ngay(now - DAY)) ngayMoi = 1 + Math.max(0, Math.floor((now - thay) / DAY));
  }
  keo('spins', cu.spins, 'Lượt quay');
  keo('free', cu.free + 100 * (ngayMoi + cu.spins - moi.spins), 'Điểm');
  keo('paid', cu.paid, 'Điểm mua');
  if (moi.locked !== cu.locked) { ra.push({ ma: 'diem', nd: `Điểm khóa đổi từ ${vi(cu.locked)} thành ${vi(moi.locked)}: máy chủ giữ số cũ`, chip: 0 }); moi.locked = cu.locked; }
  return ra;
}
module.exports = { soi, giu, LUAT, hopCuoc, lgSo, BAN, bcSai };
