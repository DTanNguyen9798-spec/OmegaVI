// Canh thang rieng cua Keno, Tha Bi, Ruong Vinh Biec, Thuyen Vuot Song, Xi Dach (canhDat, canhDien trong mini.js).
// Chay dung ham dien cua tung tro voi dong ho gia va mot trang gia vua du: dem canh, loi chuc mung, hen gio con treo.
const test = require('node:test'), assert = require('node:assert'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path'), { webcrypto } = require('node:crypto');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

function mo({ calm = false, giam = false } = {}) {
  const S = { gio: 0, hen: new Map(), canh: [], nghe: new Map(), mung: [], calm, giam }; let so = 0;
  const rong = (rieng = {}) => new Proxy(function () {}, {
    get: (t, k) => k in rieng ? rieng[k] : k === Symbol.toPrimitive ? () => 1 : k === Symbol.iterator ? () => [][Symbol.iterator]() : k === 'classList' ? { add() {}, remove() {}, toggle() {}, contains: () => false } : k === 'dataset' ? {} : k === 'style' ? { setProperty() {} } : k === 'querySelectorAll' ? () => [] : k === 'insertAdjacentHTML' ? chen : k === 'children' ? Array.from({ length: 16 }, () => rong()) : k in t ? t[k] : rong(),
    set: (t, k, v) => (rieng[k] = v, true), apply: () => rong(),
  });
  // Moi lan chen co lop canh la mot phan tu canh
  function chen(cho, html) { if (/class="canh /.test(html)) { const e = { html, remove() { S.canh = S.canh.filter(x => x !== e); } }; S.canh.push(e); } }
  const body = rong({ inert: false, className: '', set innerHTML(v) { S.canh = []; } });
  const dlg = rong({ open: true, className: '', id: 'dlg', addEventListener: (k, f) => { if (k === 'click') S.nghe.set(f, 1); }, removeEventListener: (k, f) => S.nghe.delete(f), classList: { contains: c => S.lop === c, add() {}, remove() {}, toggle() {} } });
  const theoId = new Map([['body', body], ['dlg', dlg]]), id = k => { if (!theoId.has(k)) theoId.set(k, rong()); return theoId.get(k); };
  const hen = (f, ms, lap) => { S.hen.set(++so, { f, luc: S.gio + ms, lap }); return so; };
  class Element {} Element.prototype.animate = () => {};
  const ctx = vm.createContext({ console, crypto: webcrypto, structuredClone, Element, S, setTimeout: (f, ms = 0) => hen(f, ms), clearTimeout: i => S.hen.delete(i), setInterval: (f, ms) => hen(f, ms, ms), clearInterval: i => S.hen.delete(i),
    requestAnimationFrame: () => 0, cancelAnimationFrame() {}, performance: { now: () => S.gio }, addEventListener() {}, innerWidth: 375, innerHeight: 667, devicePixelRatio: 1, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    matchMedia: q => ({ matches: S.giam && /reduce/.test(q) }) });
  ctx.window = ctx;
  ctx.document = { getElementById: id, querySelector: s => rong(), querySelectorAll: s => s === '.canh' ? [...S.canh] : [], addEventListener() {}, createElement: () => rong(), createElementNS: () => rong(), body: rong() };
  const run = c => vm.runInContext(c, ctx);
  run(doc('config.js'));
  // reveal, stopReveal lay dung tu fx.js; loi chuc mung goc chi dem
  const fx = doc('fx.js'), a = fx.indexOf('let rvT, rvTick;'), b = fx.indexOf('// ===== Khoi xuc xac 3D');
  assert.ok(a > 0 && b > a);
  run(`const $ = document.getElementById, PLAY = {}, fmt = String; let onLeave = null, w = { chip: 100000, live: {}, log: [], prog: {}, played: 0 };
    const still = () => S.calm, rnd = n => 0, save = () => {}, beep = () => {}, rand = a => a, dieCube = () => '', bcCube = () => '', cube = () => '';
    function rain() {} function celebrate(net, bet) { S.mung.push(net); } ${fx.slice(a, b)}
    function leave() { const f = onLeave; onLeave = null; f?.(); stopReveal(); } // nhu app.js`);
  for (const f of ['art.js', 'sym.js', 'games.js', 'mini.js', 'g/so.js', 'g/thabi.js']) vm.runInContext(doc(f), ctx, { filename: f });
  // Dong ho gia: chay het hen gio toi moc ms, theo dung thu tu
  const chay = ms => {
    const den = S.gio + ms;
    for (;;) {
      const x = [...S.hen].filter(([, h]) => h.luc <= den).sort((p, q) => p[1].luc - q[1].luc || p[0] - q[0])[0];
      if (!x) break;
      const [i, h] = x; S.gio = Math.max(S.gio, h.luc); if (h.lap) h.luc += h.lap; else S.hen.delete(i); h.f();
    }
    S.gio = den;
  };
  const choi = (tro, ma) => { S.lop = 'g-' + tro; dlg.className = S.lop; run(ma); };
  return { S, run, chay, choi, body, dlg, cham: (den = 'x') => [...S.nghe.keys()].forEach(f => f({ target: { id: den } })), dang: () => run('!!canhDang') };
}
// Van da chot cua tung tro, chip dat 10. so: muc chip nhan lai
const xd = (me, tra) => ['xidach', `w.live.xidach = { bet: 10, me: ${JSON.stringify(me)}, b: [[10, 1], [8, 3]], d: [], luat: 2, done: true }; xiXong(${me.length}, ${tra}, 10)`];
const keno = (hits, tra, so = [1, 2, 3, 4]) => ['keno', `knPicks = [${so}]; knLast = { balls: [${so.slice(0, hits)}${hits ? ',' : ''}${[20, 21, 22, 23, 24, 25, 26, 27, 28, 29].slice(hits)}], hits: ${hits}, back: ${tra}, bet: 10, k: ${so.length} }; knDien(knLast)`];
const bi = (o, lv, tra) => ['thabi', `tbLv = '${lv}'; tbDien([0, ${Array.from({ length: 8 }, (_, i) => Math.min(o, i + 1))}], 10, ${tra})`];
const ruong = (g, tra) => ['ruong', `ruongDien(${JSON.stringify(g)}, 10, ${tra})`], S3 = ['song', 'song', 'song'], KO = ['sao', 'oc', 'sanho'], KO2 = ['oc', 'sanho', 'sao'];
const thuyen = (n, lv, tra) => ['thuyen', `w.live.thuyen = { bet: 10, lv: '${lv}', n: ${n}, done: true }; tvDien('ben', ${tra})`];
const VAN = {
  1: [keno(2, 17), bi(2, 'em', 11), ruong([...S3, ...KO, ...KO2], 12), thuyen(4, 'em', 11), xd([[10, 0], [9, 2]], 19)],
  2: [keno(2, 30, [1, 2, 3]), bi(1, 'vua', 28), ruong(['sao', 'sao', 'sao', ...KO2, ...KO], 60), thuyen(5, 'dong', 40), xd([[14, 0], [13, 2]], 25), xd([[2, 0], [3, 2], [5, 1], [4, 3], [6, 0]], 30)],
  3: [keno(4, 1000), bi(0, 'gat', 290), ruong(['trai', 'trai', 'trai', ...KO, ...KO2], 200), thuyen(10, 'bao', 1500), xd([[14, 0], [14, 2]], 40)],
};
const KHONG_LAI = [keno(0, 0), keno(1, 0), keno(2, 10), bi(4, 'em', 6), bi(3, 'em', 9), bi(2, 'em', 10), ruong([...KO, ...KO2, 'song', 'oc', 'sao'], 0), ruong([...S3, ...KO, ...KO2], 8), ruong([...S3, ...KO, ...KO2], 10), thuyen(1, 'em', 10),
  ['thuyen', `w.live.thuyen = { bet: 10, lv: 'em', n: 3, done: true, sunk: true }; tvDien('lat')`], xd([[10, 0], [8, 2]], 10), xd([[10, 0], [7, 2]], 0)];
// Chay toi luc canh mo ra
const toiCanh = m => { for (let i = 0; i < 600 && !m.dang(); i++) m.chay(10); return m.dang(); };

test('ngưỡng mức: chỉ lãi mới có, dưới 1 lần mức đặt, từ 1 lần, từ 8 lần; Xì Dách từ 1,5 và 3', () => {
  const m = mo(), bac = (...a) => m.run(`canhBac(${a.map(x => JSON.stringify(x) ?? 'undefined').join()})`);
  for (const [net, b] of [[-10, 0], [0, 0], [1, 1], [9, 1], [10, 2], [79, 2], [80, 3], [99990, 3]]) assert.equal(bac(net, 10), b, `lai ${net}`);
  for (const [net, b] of [[0, 0], [9, 1], [14, 1], [15, 2], [29, 2], [30, 3]]) assert.equal(bac(net, 10, [1.5, 3]), b, `xi dach lai ${net}`);
  assert.equal(bac(undefined, 10), 0); assert.equal(bac(5, 0), 0);
});

test('cả năm trò: có lãi thì hiện đúng mức, chúc mừng đúng một lần, hết giờ tự dọn', () => {
  for (const b of [1, 2, 3]) for (const [tro, ma] of VAN[b]) {
    const m = mo(), ten = `${tro} muc ${b}: ${ma}`; m.choi(tro, ma);
    assert.ok(toiCanh(m), ten);
    assert.equal(m.run('canhDang.bac'), b, ten); assert.ok(m.S.canh.length, ten);
    for (const c of m.S.canh) assert.doesNotMatch(c.html, /undefined|NaN|\[object/, ten);
    assert.equal(m.body.inert, b > 1, ten); assert.equal(m.S.mung.length, b > 1 ? 0 : 1, ten + ': lai nho mung ngay, lai lon mung sau canh');
    m.chay(m.run(`CANH_MS[${b}]`));
    assert.equal(m.S.canh.length, 0, ten); assert.ok(!m.dang() && !m.body.inert, ten); assert.equal(m.S.nghe.size, nenNghe, ten);
    m.chay(5000); assert.equal(m.S.mung.length, 1, ten); assert.ok(m.S.mung[0] > 0);
  }
});
// So trinh nghe click san co cua dlg (mini.js), khong tinh trinh nghe cua canh
const nenNghe = mo().S.nghe.size;

test('thua hoặc hoàn chip: không bao giờ có cảnh, cảnh ván trước không lọt sang', () => {
  for (const [tro, ma] of KHONG_LAI) {
    const m = mo(); m.choi(tro, ma);
    for (let i = 0; i < 700; i++) { m.chay(10); assert.ok(!m.S.canh.length && !m.dang(), ma); }
    assert.equal(m.run('canhCho'), null); assert.equal(m.S.mung.length, 1, ma); assert.ok(m.S.mung[0] <= 0, ma);
  }
});

test('giảm chuyển động trong game hoặc của máy: không có cảnh, vẫn chúc mừng', () => {
  for (const o of [{ calm: true }, { giam: true }]) for (const b of [1, 2, 3]) for (const [tro, ma] of VAN[b]) {
    const m = mo(o); m.choi(tro, ma);
    for (let i = 0; i < 700; i++) { m.chay(10); assert.ok(!m.S.canh.length && !m.dang(), ma); }
    assert.equal(m.S.mung.length, 1, ma); assert.equal(m.body.inert, false, ma);
  }
});

test('đóng cửa sổ giữa cảnh: gỡ cảnh, hẹn giờ, trình nghe, mở khóa bàn, không chúc mừng muộn', () => {
  for (const b of [1, 2, 3]) for (const [tro, ma] of VAN[b]) {
    const m = mo(); m.choi(tro, ma); assert.ok(toiCanh(m), ma);
    const hen = m.run('canhDang.hen'), mung = m.S.mung.length; assert.ok(m.S.hen.has(hen), ma);
    m.run('leave()'); m.dlg.open = false;
    assert.ok(!m.S.canh.length && !m.dang() && !m.body.inert, ma); assert.ok(!m.S.hen.has(hen), ma + ': hen gio cua canh'); assert.equal(m.S.nghe.size, nenNghe, ma);
    m.chay(5000); assert.equal(m.S.mung.length, mung, ma); assert.equal(m.S.canh.length, 0, ma);
  }
});

test('ván mới lúc cảnh cũ còn chạy: cảnh cũ dọn ngay, hẹn giờ cũ không đụng ván mới', () => {
  for (const [i, [tro, ma]] of VAN[1].entries()) {
    const m = mo(); m.choi(tro, ma); assert.ok(toiCanh(m), ma);
    const hen = m.run('canhDang.hen');
    m.run(`PLAY.${tro}()`); assert.ok(!m.S.canh.length && !m.dang() && !m.S.hen.has(hen), ma + ': ve lai ban');
    m.choi(...VAN[3][i]); assert.ok(toiCanh(m), ma); assert.equal(m.run('canhDang.bac'), 3);
    m.chay(1700); assert.ok(m.dang(), ma + ': hen gio cu khong duoc cat canh moi');
  }
});

test('chạm để bỏ qua: 250 ms đầu không tính, nút Đóng không tính, chúc mừng đúng một lần', () => {
  for (const [tro, ma] of [...VAN[2], ...VAN[3]]) {
    const m = mo(); m.choi(tro, ma); assert.ok(toiCanh(m), ma);
    m.chay(100); m.cham(); assert.ok(m.dang(), ma);
    m.chay(300); m.cham('close'); assert.ok(m.dang(), ma);
    m.cham(); assert.ok(!m.dang() && !m.S.canh.length && !m.body.inert, ma); assert.equal(m.S.mung.length, 1, ma);
    m.chay(5000); assert.equal(m.S.mung.length, 1, ma);
  }
});
