// Bon tro quay moi: so tung van voi script kiem trong docs/thiet-ke-slot.md (cung hat giong), roi doi chieu ti le tinh chinh xac
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), { load } = require('./load.js');
const doc = fs.readFileSync(path.join(__dirname, '..', 'docs/thiet-ke-slot.md'), 'utf8').replace(/\r\n/g, '\n'); // git tren Windows co the doi sang CRLF
const goc = vm.createContext({ process: { argv: [] } }), chay = c => vm.runInContext(c, goc);
chay(doc.split('```js kiem\n')[1].split('\nconst N = ')[0]);
const g = load('g/slot.js', 'g/quay.js'), get = e => JSON.parse(g.run(`JSON.stringify(${e})`));
g.run('const hat = s => { let seed = s; return n => { seed = (seed + 0x6D2B79F5) >>> 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) % n; }; };');
const TRO = { caoboi: ['CB', 'cb'], movang: ['MV', 'mv'], rongbien: ['RG', 'rg'], xuongkeo: ['KT', 'kt'] };
// Dong bang dau tai lieu: | `id` | ten | luoi | diem rieng | **96,630%** | 42,6% | 16,8% | ...
const BANG = Object.fromEntries([...doc.split('\n## 1.')[0].matchAll(/^\| `(\w+)` \|(.+)\|$/gm)].map(m => { const o = m[2].split('|').map(x => x.trim()), so = i => parseFloat(o[i].replace(/\*/g, '').replace(',', '.')); return [m[1], { ten: o[0], rtp: so(3), trung: so(4), du: so(5) }]; }));

for (const [id, [b, t]] of Object.entries(TRO)) {
  test(`${id}: bang trong so va bang tra dung nhu tai lieu`, () => {
    const p = get(`QY.${id}.T.p`), d = JSON.parse(chay(`JSON.stringify(${b}.p)`)); if (id === 'rongbien') delete d.wild; // rong khong tu thanh dong
    assert.deepEqual(p, d);
    for (const k of ['sc', 'free', 'freeMul']) assert.deepEqual(get(`QY.${id}.T.${k} ?? null`), JSON.parse(chay(`JSON.stringify(${b}.${k} ?? null)`)), k);
    assert.equal(get(`QY.${id}.name`), BANG[id].ten);
    // Bang markdown cua tai lieu cung khop: | Ten (`khoa`) | trong so | a · b · c |
    let n = 0;
    for (const s of doc.split(`(\`${id}\`)\n`)[1].split('\n## ')[0].matchAll(/^\| [^|]+\(`(\w+)`\)[^|]*\| (\d+) \| (\d+) · (\d+) · (\d+) \|/gm)) { assert.deepEqual(p[s[1]], [+s[3], +s[4], +s[5]], s[1]); assert.equal(get(`QY.${id}.T.w`)[s[1]], +s[2]); n++; }
    assert.equal(n, Object.keys(p).length);
  });
  test(`${id}: 100 nghin van trung khop tung van voi script tai lieu`, () => {
    g.run('var r0 = hat(2026)'); chay('seed = 2026');
    const minh = get(`Array.from({ length: 1e5 }, () => QY.${id}.round(10, r0).total)`), kia = JSON.parse(chay(`JSON.stringify(Array.from({ length: 1e5 }, () => Math.round(${t}Round() * 10)))`));
    assert.deepEqual(minh, kia);
    const tl = f => minh.filter(f).length / 1e3;
    assert.ok(Math.abs(tl(x => x > 0) - BANG[id].trung) < .8, 'van co nhan ' + tl(x => x > 0)); assert.ok(Math.abs(tl(x => x >= 10) - BANG[id].du) < .8, 'van du von ' + tl(x => x >= 10));
  });
  test(`${id}: tra ve tinh chinh xac bang so da cong bo`, () => {
    const v = chay(`${t}Exact().rtp`) * 100;
    assert.equal(v.toFixed(3), BANG[id].rtp.toFixed(3)); assert.equal(get(`QY.${id}.rtp`), v.toFixed(2).replace('.', ','));
  });
  test(`${id}: moi muc dat tra so nguyen, ti le nhu nhau, tong khop tung buoc`, () => {
    assert.equal(g.run(`(() => { for (const bet of [50, 100, 500]) { const a = hat(bet), b = hat(bet); for (let i = 0; i < 4000; i++) {
      const x = QY.${id}.round(bet, a), y = QY.${id}.round(10, b); if (!Number.isInteger(x.total) || x.total !== y.total * bet / 10) return 'ti le';
      if (x.total !== qySum(x.steps.map(s => s.win)) || !x.steps.every(s => Number.isInteger(s.win))) return 'tong';
      if (x.steps.some(s => s.grid && (s.win > 0) !== (s.marks.length + (s.scWin ? 1 : 0) > 0))) return 'danh dau';
    } } return 'ok'; })()`), 'ok');
  });
}

test('muc dat tu nhap (so nguyen tu 10): chip tung buoc nguyen, tong khop, lam tron khong lech', () => {
  for (const id of Object.keys(TRO)) assert.equal(g.run(`(() => { for (const bet of [11, 13, 27, 99, 1234, 9999999]) { const a = hat(bet), b = hat(bet); for (let i = 0; i < 3000; i++) {
    const x = QY.${id}.round(bet, a), le = QY.${id}.round(10, b).total * bet / 10;
    if (!Number.isSafeInteger(x.total) || Math.abs(x.total - le) >= 1) return 'lam tron ' + bet;
    if (x.total !== qySum(x.steps.map(s => s.win))) return 'tong ' + bet;
    if (!x.steps.every(s => [s.win, s.scWin ?? 0, s.goc ?? 0].every(v => Number.isInteger(v) && v >= 0 && v <= s.win))) return 'buoc ' + bet;
  } } return 'ok'; })()`), 'ok', id);
});

// Bo sinh theo danh sach hinh muon ra
const luoi = (id, l, them = []) => get(`(() => { const T = QY.${id}.T, h = ${JSON.stringify(l)}, q = h.map((k, i) => T.bags[Math.floor(i / (h.length / T.bags.length))].indexOf(k)).concat(${JSON.stringify(them)}); if (q.includes(-1)) throw Error('hinh sai cot'); return QY.${id}.round(10, n => q.length ? q.shift() : n - 1); })()`);
test('caoboi: huy hieu x2, x3 nhan so cach; tem khong bi thay', () => {
  const x = luoi('caoboi', ['chon', 'a', 'k', 'w2', 'chon', 'q', 'w3', 'a', 'a', 'noi', 'noi', 'noi', 'q', 'q', 'q']);
  // chon: 1 x (2+1) x 3 = 9 cach; a: 1 x 2 x (3+2) = 10 cach; k: 1 x 2 x 3 = 6 cach
  assert.deepEqual(x.steps[0].ways.map(y => [y.sym, y.n, y.x, y.win]), [['a', 3, 10, 10], ['k', 3, 6, 6], ['chon', 3, 9, 27]]); assert.equal(x.free, 0);
  const t = luoi('caoboi', ['tem', 'a', 'k', 'w2', 'noi', 'noi', 'tem', 'ngua', 'ngua', 'w3', 'q', 'q', 'q', 'q', 'q']); assert.equal(t.free, 0); assert.equal(t.steps[0].sc.length, 2); assert.equal(t.total, 0);
});
test('luot mien phi: dung so luot, nhan 2, khong cong them', () => {
  for (const [id, bang] of [['caoboi', [8, 12, 20]], ['rongbien', [8, 12, 15]]]) assert.equal(g.run(`(() => { const r = hat(5); let co = 0; for (let i = 0; i < 2e4; i++) { const x = QY.${id}.round(10, r), n = x.steps[0].sc.length, can = n < 3 ? 0 : ${JSON.stringify(bang)}[Math.min(n, 5) - 3];
    if (x.free !== can || x.steps.length !== can + 1 || x.steps.slice(1).some(s => s.mul !== 2)) return 'sai'; co += !!can; } return co > 50 ? 'ok' : 'it'; })()`), 'ok', id);
});
test('rongbien: rong phu cot, ngoc bi phu van duoc dem', () => {
  const x = luoi('rongbien', ['ngoc', 'sen', 'quat', 'ngoc', 'wild', 'tien', 'ngoc', 'sen', 'ho', 'quat', 'tien', 'ho', 'ho', 'ho', 'ho']), s = x.steps[0];
  assert.deepEqual(s.rong, [1]); assert.equal(s.scWin, 20); assert.equal(x.free, 8); assert.ok(s.lines.some(l => l.sym === 'sen' && l.n === 3 && l.i === 0));
  assert.throws(() => luoi('rongbien', ['wild', ...Array(14).fill('sen')]), /sai cot/);
});
test('movang: 5 cuc khong vao Giu Vang, 6 cuc thi vao; co cuc moi dem lai 3 luot; day 15 o thuong them', () => {
  const o = ['da', 'den', 'xe', 'mu'], it = n => Array.from({ length: 15 }, (_, i) => i < n ? 'vang' : o[(i + Math.floor(i / 3)) % 4]);
  assert.equal(luoi('movang', it(5)).steps.length, 1);
  // 6 cuc gia tri 5; luot 1 truot ca 9 o, luot 2 o dau ra vang (gia tri 5), roi truot 3 luot
  const x = luoi('movang', it(6), [...Array(6).fill(0), ...Array(9).fill(7), 6, 0]);
  assert.deepEqual(x.steps.slice(1).map(s => [s.kind, s.left, s.n, s.win]), [['khoa', 3, 6, 30], ['giu', 2, 6, 0], ['giu', 3, 7, 5], ['giu', 2, 7, 0], ['giu', 1, 7, 0], ['giu', 0, 7, 0]]);
  const d = luoi('movang', it(15), Array(15).fill(0)); assert.deepEqual(d.steps.map(s => s.kind ?? null), [null, 'khoa', 'day']); assert.equal(d.total, 75 + 8000);
});
test('xuongkeo: 5 hinh khong tra, sao cong he so, khong trung thi sao vo hieu', () => {
  const m = ['chanh', 'nho', 'dau', 'cam', 'dua', 'tao'], deu = Array.from({ length: 24 }, (_, i) => m[i % 6]); assert.equal(luoi('xuongkeo', ['sao', ...deu.slice(1)], [19]).total, 0);
  // 6 tim va hai sao x2, x10: 30 x 12
  const l = ['tim', 'tim', 'tim', 'tim', 'tim', 'tim', 'sao', 'sao', ...deu.slice(0, 16)], x = luoi('xuongkeo', l, [0, 19]); assert.deepEqual([x.steps[0].goc, x.steps[0].mul, x.total], [30, 12, 360]);
});
test('ket qua khong phu thuoc so du, lich su; round khong dung DOM hay Math.random', () => {
  const ma = g.run('[qyFreeRound, qyMvRound, qyXkRound, qyCbSpin, qyRbSpin, qyGrid, qyLine].join("\\n")'); assert.doesNotMatch(ma, /Math\.random|document|\$\(|w\.(chip|log|played|live)/);
});
test('mo tro, bang tra, mot van: tru muc dat va settle dung mot lan', () => {
  for (const id of Object.keys(TRO)) {
    g.run(`PLAY.${id}()`); assert.doesNotMatch(g.run(`QY.${id}.paytable()`), /undefined|NaN/); assert.ok(g.run(`ART.${id}()`).length > 500);
    const r = get(`(() => { w.chip = 1000; w.log = []; w.played = 0; stake = 10; qySpin(); return [w.chip, w.log, w.played]; })()`);
    assert.equal(r[2], 1); assert.equal(r[1][0][0], id); assert.equal(r[0], 1000 + r[1][0][1]); g.run('onLeave()');
    g.run('w.chip = 5; w.log = []; qySpin()'); assert.equal(g.run('w.chip'), 5); assert.equal(get('w.log').length, 0);
  }
});
test('du tep hinh cho moi bieu tuong, moi tro duoi 400 KB', () => {
  for (const id of Object.keys(TRO)) {
    const D = path.join(__dirname, '..', 'assets/generated', id, 'lop'), can = get(`Object.keys(QY.${id}.sym)`).map(k => 's' + k).concat('nen', id === 'rongbien' ? ['nv1', 'nv2', 'rongdoc'] : get(`QY.${id}.vat`));
    for (const f of can) assert.equal(fs.readFileSync(path.join(D, f + '.webp')).toString('latin1', 8, 12), 'WEBP', `${id}/${f}`);
    if (id === 'rongbien') assert.deepEqual([get('QY.rongbien.vat'), get('QY.rongbien.lon')], [['nv1'], 'nv2']); // mot con rong ta thuc, hinh ha mieng o man thang lon
    else { assert.equal(get(`QY.${id}.vat`).length, 2); assert.ok(!fs.existsSync(path.join(D, 'nv1.webp')) && !fs.existsSync(path.join(D, 'nv2.webp')), id); } // nhan vat cu da bo
    assert.ok(fs.readdirSync(D).reduce((t, f) => t + fs.statSync(path.join(D, f)).size, 0) < 400e3, id);
  }
});
test('phep tinh thang: ket thuc bang dung tong cua van, khong lech o muc chia het cho 10', () => {
  for (const id of Object.keys(TRO)) assert.equal(g.run(`(() => { const r = hat(9); for (let i = 0; i < 20000; i++) { const x = QY.${id}.round(10, r), t = qyTinhVan(x, '${id}'); if (/undefined|NaN|≈/.test(t) || !!t !== x.total > 0) return 'sai ' + t; if (t && !t.replace(/<[^>]+>/g, '').endsWith('= ' + x.total)) return 'tong ' + t; } return 'ok'; })()`), 'ok', id);
});
test('phep tinh 243 cach: so cach x chip moi cach x he so', () => {
  const s = { mul: 2, win: 156, ways: [{ sym: 'ung', n: 4, x: 12, win: 96 }, { sym: 'noi', n: 3, x: 6, win: 60 }] };
  assert.equal(g.run(`qyTinh(${JSON.stringify(s)}, 'caoboi')`).replace(/<[^>]+>/g, ''), '(Ủng da 4 cột: 12 cách × 4 + Nồi đậu 3 cột: 6 cách × 5) × hệ số nhân 2 = 156');
});
test('doi muc dat thi dong bang Tu quay, khong de muc lo ghi theo muc cu', () => {
  assert.equal(g.run(`(() => { const o = { hidden: true }; let doi; new Function('$', 'onStake', 'return ' + qyOpen)(k => k === 'qyTq' ? o : $(k), f => doi = f)('caoboi'); o.hidden = false; doi(); return o.hidden; })()`), true);
  g.run('onLeave()');
});
test('cau day luat: cho thi doi moi 5 giay, quay hoac tu quay thi dung, dong tro thi don', () => {
  const t = load('g/slot.js', 'g/quay.js'), hen = new Map(); let so = 0;
  Object.assign(t.ctx, { setInterval: (f, ms) => (hen.set(++so, { f, ms }), so), clearInterval: id => hen.delete(id) });
  const dang = () => [...hen.values()].filter(x => x.f === t.run('tqCauDoi')).map(x => x.ms);
  for (const id of Object.keys(TRO)) {
    t.run(`PLAY.${id}()`); assert.deepEqual(dang(), [5000], id);
    t.run('qyBusy = true; qyControls()'); assert.deepEqual(dang(), []);
    t.run('qyBusy = false; qyAuto = 3; qyControls()'); assert.deepEqual(dang(), []);
    t.run('qyAuto = 0; qyControls(); qyControls()'); assert.deepEqual(dang(), [5000]);
    t.run('onLeave()'); assert.deepEqual(dang(), []);
  }
});
test('cau day luat: 3-4 cau ngan, dung voi luat trong ma', () => {
  const cau = id => get(`QY.${id}.cau`);
  for (const id of Object.keys(TRO)) {
    const c = cau(id); assert.ok(c.length >= 3 && c.length <= 4);
    for (const x of c) { assert.ok(x.length <= 56, x); assert.doesNotMatch(x, /undefined|NaN|sắp|suýt|gần trúng|may mắn|thử lại|quay tiếp|chơi thêm/i); }
  }
  // 243 cach: cot 1, 2, 3 khop la trung, chi cot 1, 2 thi khong; huy hieu x2 tinh 2 o, x3 tinh 3 o
  const cb = l => luoi('caoboi', l).steps[0].ways.map(y => [y.sym, y.x]);
  assert.match(cau('caoboi')[0], /cột 1, 2 và 3 là trúng/);
  assert.deepEqual(cb(['chon', 'a', 'a', 'noi', 'chon', 'q', 'q', 'q', 'chon', 'k', 'k', 'k', 'k', 'k', 'k']), [['chon', 1]]);
  assert.deepEqual(cb(['chon', 'a', 'a', 'noi', 'chon', 'q', 'k', 'k', 'k', 'chon', 'k', 'k', 'chon', 'k', 'k']), []);
  assert.match(cau('caoboi')[2], /x2 tính là 2 ô, x3 tính là 3 ô/); assert.deepEqual(get(`['w2', 'w3', 'tem'].map(k => qyWays(k, 'chon'))`), [2, 3, 0]);
  // Dong: tu 3 hinh, bat dau o cot 1
  for (const id of ['movang', 'rongbien']) {
    const [a, b] = get(`Object.keys(QY.${id}.T.p).slice(0, 2)`), tra = l => g.run(`qyLine(${JSON.stringify(l)}, QY.${id}.T.p).pay`) > 0;
    assert.match(cau(id)[0], /từ 3 hình.*cột 1/); assert.deepEqual([tra([a, a, a, b, b]), tra([a, a, b, b, b]), tra([b, a, a, a, a])], [true, false, false]);
  }
  assert.equal(cau('movang')[2], 'Cục vàng không tính dòng; đủ 6 cục thì vào Giữ Vàng.'); assert.equal(g.run(`qyLine(Array(5).fill('vang'), QY_MV.p).pay`), 0); assert.equal(g.run(`qyLine(['wild', 'wild', 'vang', 'vang', 'vang'], QY_MV.p).pay`), 0);
  assert.equal(cau('rongbien')[2], '3 · 4 · 5 ngọc trở lên được 8 · 12 · 15 lượt miễn phí.');
  // Xuong Keo: du 6 hinh thi tra, sao khong tinh la hinh trung, tong so tren sao la he so
  const keo = ['chanh', 'nho', 'dau', 'cam', 'dua'], bu = n => Array.from({ length: n }, (_, i) => keo[i % 5]), sao = n => Array(n).fill(0);
  assert.match(cau('xuongkeo')[0], /^Đủ 6 hình/);
  assert.equal(luoi('xuongkeo', [...Array(6).fill('sao'), ...bu(18)], sao(6)).total, 0);
  const x = luoi('xuongkeo', ['sao', 'sao', ...Array(6).fill('tao'), ...bu(16)], sao(2)).steps[0]; assert.deepEqual([x.mul, x.win], [4, x.goc * 4]);
});
