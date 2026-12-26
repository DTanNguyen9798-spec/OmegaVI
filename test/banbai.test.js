// Cong cu "Ban bai" cua ban DEV: mau bai, xep bo, kenh ban, ghe quan tri, moc trong tro, va LIVE khong co gi.
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { spawnSync } = require('node:child_process'), { webcrypto } = require('node:crypto');
const { create, openDb, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js');
const B = require('../dev/banbai.js'), { taoBan } = require('../dev/ban-may-chu.js'), { load } = require('./load.js');
const ROOT = path.join(__dirname, '..');
const G = load('g/tienlen.js', 'g/phom.js', 'g/ban.js', 'g/demla.js', 'g/baicao.js', 'g/pokerdoi.js', 'g/lieng.js', 'g/maubinh.js');
const run = (ham, ...a) => { G.ctx.__a = JSON.stringify(a); return JSON.parse(G.run(`JSON.stringify((${ham})(...JSON.parse(__a)))`)); };
const du52 = d => { assert.equal(d.length, 52); assert.equal(new Set(d.map(B.khoa)).size, 52); };
const BO = () => run('deck');

test('mau bai dung luat cua tro, khong trung la, du 52 la, va toi dung ghe', () => {
  for (let lan = 0; lan < 40; lan++) {
    for (const [mau, kiem] of [['3thong', h => run('h => tlMoves(h.map(tlCode)).some(m => tlType(m).t === "thong" && m.length >= 6)', h)], ['4thong', h => run('h => tlMoves(h.map(tlCode)).some(m => tlType(m).t === "thong" && m.length >= 8)', h)],
      ['tuquy', h => run('h => tlMoves(h.map(tlCode)).some(m => tlType(m).t === "quy")', h)], ['3heo', h => h.filter(c => c[0] === 2).length >= 3], ['4heo', h => run('h => tlWhite(h.map(tlCode)) === "Tứ quý heo"', h)],
      ['rong', h => run('h => !!tlWhite(h.map(tlCode))', h)], ['6doi', h => run('h => !!tlWhite(h.map(tlCode))', h)]]) {
      const ghe = 1 + lan % 3, r = B.chonBai('tienlen', { [ghe]: { mau } });
      assert.ok(r.ghe, `${mau}: ${r.loi}`);
      const d = B.chia('tienlen', r.ghe, BO()); du52(d);
      assert.ok(kiem(d.slice(ghe * 13, ghe * 13 + 13)), mau);
    }
    // 3 doi thong cho ca ba may cung luc
    const ba = B.chonBai('demla', { 1: { mau: '3thong' }, 2: { mau: '3thong' }, 3: { mau: '3thong' } }); assert.ok(ba.ghe, ba.loi);
    const d = B.chia('demla', ba.ghe, BO()); du52(d);
    for (const i of [1, 2, 3]) assert.ok(run('h => tlMoves(h.map(tlCode)).some(m => tlType(m).t === "thong")', d.slice(i * 13, i * 13 + 13)));
    // Phom: u that su, o ca ghe di truoc (10 la) lan ghe khac
    for (const first of [0, 1]) {
      const r = B.chonBai('phom', { 1: { mau: 'u' } }), p = B.chia('phom', r.ghe, BO(), { first }); du52(p);
      const g = run('(d, first) => pmDeal(100, first, d)', p, first);
      assert.equal(g.stock.length + g.hands.flat().length + g.melds.flat(2).length + g.discards.flat().length, 52);
      if (first === 1) assert.equal(g.u, 1, 'ghe 1 di truoc thi u ngay'); else assert.ok(run('h => { for (const c of [[2,0],[9,1],[13,2]]) if (pmU(h)) return true; return !!pmU(h); }', g.hands[1]));
    }
    assert.ok(B.chonBai('phom', { 2: { mau: 'ganu' }, 3: { mau: 'u' } }).ghe);
    for (const [mau, kiem] of [['xidach', h => run('h => h.length === 2 && score(h) === 21', h)], ['hai0', h => run('h => score(h) === 20', h)], ['xiban', h => h.every(c => c[0] === 14)]]) {
      const x = B.chonBai('xidach', { 1: { mau } }), e = B.chia('xidach', x.ghe, BO()); du52(e);
      const nguoi = [e.pop(), e.pop()], cai = [e.pop(), e.pop()]; assert.ok(kiem(cai), mau); assert.equal(nguoi.length, 2);
    }
    for (const [mau, diem] of [['batay', 10], ['chin', 9]]) {
      const x = B.chonBai('baicao', { 1: { mau } }), e = B.chia('baicao', x.ghe, BO()), me = [], cai = []; du52(e);
      for (let i = 0; i < 3; i++) { me.push(e.pop()); cai.push(e.pop()); }
      assert.equal(run('h => bcDiem(h)', cai), diem);
    }
    // Lieng: dung hang bai o dung ghe theo cach chia that cua tro, ca khi ep ca ba may
    for (const [mau, ten] of [['sap', 'Sáp'], ['lieng', 'Liêng'], ['anh', 'Ảnh'], ['chin', '9 điểm']]) {
      const x = B.chonBai('lieng', { 1: { mau }, 2: { mau }, 3: { mau } }); assert.ok(x.ghe, x.loi);
      const e = B.chia('lieng', x.ghe, BO()); du52(e);
      const g = run('d => lgMoi(100, d)', e); assert.deepEqual(g.tay, [1, 2, 3].map(i => x.ghe[i]));
      for (const h of g.tay) assert.equal(run('h => lgXet(h).ten', h), ten, JSON.stringify(h));
    }
    // Mau Binh: dung mau o nha cai, la ep cua ca hai ben ra dung khi chia that
    for (const [mau, loai, so] of [['tps', 8, 1], ['tuquy', 7, 1], ['haiquy', 7, 2]]) {
      const x = B.chonBai('maubinh', { 1: { mau } }), e = B.chia('maubinh', x.ghe, BO()); du52(e);
      const g = run('d => mbMoi(100, d)', e), co = l => l.every(c => g.cai.some(y => String(y) === String(c)));
      assert.ok(co(x.ghe[1]), mau); assert.equal(g.me.length, 13); assert.equal(g.cai.length, 13);
      if (loai === 8) assert.equal(run('h => mbXet(h) >> 20', x.ghe[1]), 8); else assert.equal(x.ghe[1].length, 4 * so);
    }
    const bac = B.chia('baccarat', B.chonBai('baccarat', { 1: { mau: 'cai9' } }).ghe, BO()); assert.equal(run('h => bnSum(h)', [bac[1], bac[3]]), 9);
    assert.equal(B.chia('longho', B.chonBai('longho', { 1: { mau: 'hok' } }).ghe, BO())[1][0], 13);
  }
});

test('tu chon la: dung ghe, dung cho; tu choi khi khong the', () => {
  const bon = { 0: { la: [[14, 0], [14, 1], [14, 2]] }, 1: { la: [[2, 0]] }, 3: { la: [[9, 1], [7, 1]] } }, lg = run('d => lgMoi(100, d)', B.chia('lieng', B.chonBai('lieng', bon).ghe, BO()));
  assert.deepEqual(lg.me, bon[0].la); assert.deepEqual(lg.tay[0][0], [2, 0]); assert.deepEqual(lg.tay[2].slice(0, 2), bon[3].la); assert.ok([lg.me, ...lg.tay].every(h => h.length === 3));
  assert.match(B.chonBai('lieng', { 1: { la: [[2, 0], [3, 0], [4, 0], [5, 0]] } }).loi, /từ 1 đến 3 lá/);
  const tay = [[14, 3], [13, 2], [2, 0]];
  for (const mau of Object.keys(B.TRO.samloc.mau)) { // Sam Loc: ghe may dung mau, moi ghe 10 la lien tiep
    const r = B.chonBai('samloc', { 2: { mau } }), d = B.chia('samloc', r.ghe, BO()); du52(d); const k = l => l.map(String); assert.ok(r.ghe[2].every(c => k(d.slice(20, 30)).includes(String(c))), mau);
  }
  for (const tro of ['tienlen', 'samloc', 'xidach', 'baicao', 'poker', 'pokerdoi']) {
    const l = tay.slice(0, B.TRO[tro].la[0]), r = B.chonBai(tro, { 0: { la: l } }), d = B.chia(tro, r.ghe, BO());
    const cua = tro === 'xidach' ? [d[51], d[50]] : tro === 'baicao' ? [d[51], d[49], d[47]] : d.slice(0, l.length);
    assert.deepEqual(cua, l, tro); du52(d);
  }
  const hai = B.chonBai('tienlen', { 1: { mau: '3heo' }, 2: { mau: '3heo' } }); assert.match(hai.loi, /không đủ lá/);
  for (const yc of [{ 1: { mau: '3heo' }, 2: { mau: '4heo' } }, { 1: { la: [[5, 0]] }, 2: { la: [[5, 0]] } }, { 1: { la: [[5, 0], [5, 0]] } }, { 0: { mau: '3heo' } }, { 4: { la: [[5, 0]] } }, { 1: { mau: 'constructor' } }, { 1: { la: [[15, 0]] } }, {}]) assert.ok(B.chonBai('tienlen', yc).loi, JSON.stringify(yc));
  assert.ok(B.chonBai('toString', { 1: {} }).loi);
  const noc = [[3, 0], [4, 0], [5, 0], [6, 0]];
  assert.deepEqual(B.dayLen(noc, [[4, 0], [3, 0], [9, 0]]), [[9, 0]]); assert.deepEqual([noc.pop(), noc.pop()], [[4, 0], [3, 0]]);
});

// ----- May chu -----
const viec = new WeakMap();
const don = (t, fn) => { if (!viec.has(t)) { viec.set(t, []); t.after(async () => { for (const f of viec.get(t).reverse()) await f(); }); } viec.get(t).push(fn); };
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-ban-')); don(t, () => fs.rmSync(d, { recursive: true, force: true })); return d; };
async function mo(t, app) {
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  don(t, () => app.close());
  const goi = (method, p, body, cookie) => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: p, headers: { ...(method === 'GET' ? {} : { origin, 'content-type': 'application/json' }), ...(cookie ? { cookie } : {}) }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, headers: s.headers, text: d, json: (() => { try { return JSON.parse(d); } catch { return null; } })() })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  return { app, goi };
}
const quanTri = async (m, ten) => { await setAdmin(m.app, ten, 'mat-khau-quan-tri-123'); const r = await m.goi('POST', '/api/admin/login', { name: ten, pass: 'mat-khau-quan-tri-123' }); assert.equal(r.status, 200); return r.headers['set-cookie'].at(-1).split(';')[0]; };
const TT = { xong: false, luot: 1, ma: 'x1', bai: [[], [], [], []] };

test('nhieu quan tri cung vao mot ban: moi nguoi mot ghe may, het ghe thi bao day', async t => {
  const m = await mo(t, taoDev({ dir: tam(t) })), ban = 'may00001-tienlen';
  const qt = [];
  for (const n of ['qt_mot', 'qt_hai', 'qt_ba', 'qt_bon', 'qt_nam']) qt.push(await quanTri(m, n));
  const nhip = (tt = TT, b = ban, tro = 'tienlen') => m.goi('POST', '/api/dev/ban/nhip', { ban: b, tro, tt, nguoi: 'thu_001' });
  assert.equal((await nhip()).status, 200);
  // Chua dang nhap quan tri thi khong xem, khong vao
  for (const [p, b] of [['/api/admin/ban/vao', { ban }], ['/api/admin/ban/dat', { ban, ghe: null }]]) assert.equal((await m.goi('POST', p, b)).status, 401);
  assert.equal((await m.goi('GET', '/api/admin/ban/ds')).status, 401); assert.equal((await m.goi('GET', '/api/admin/ban/xem?ban=' + ban)).status, 401);
  // Hai quan tri vao cung luc: hai ghe khac nhau
  const [a, b] = await Promise.all([0, 1].map(i => m.goi('POST', '/api/admin/ban/vao', { ban }, qt[i])));
  assert.deepEqual([a.json.ghe, b.json.ghe].sort(), [1, 2]);
  assert.equal((await m.goi('POST', '/api/admin/ban/vao', { ban }, qt[0])).json.ghe, a.json.ghe, 'vao lai giu ghe cu');
  assert.equal((await m.goi('POST', '/api/admin/ban/vao', { ban }, qt[2])).json.ghe, 3);
  const day = await Promise.all([3, 4].map(i => m.goi('POST', '/api/admin/ban/vao', { ban }, qt[i])));
  for (const r of day) { assert.equal(r.status, 409); assert.equal(r.json.error, 'Các máy trong phòng đã đầy.'); }
  assert.equal((await m.goi('GET', '/api/admin/ban/xem?ban=' + ban, null, qt[3])).status, 403, 'khong co ghe thi khong xem bai');
  assert.deepEqual((await nhip()).json.ghe, { 1: { qt: a.json.ghe === 1 ? 'qt_mot' : 'qt_hai', tu: true }, 2: { qt: a.json.ghe === 2 ? 'qt_mot' : 'qt_hai', tu: true }, 3: { qt: 'qt_ba', tu: true } });
  // Roi ban thi ghe tra ve may, nguoi cho vao duoc
  await m.goi('POST', '/api/admin/ban/ra', { ban }, qt[2]);
  assert.equal((await m.goi('POST', '/api/admin/ban/vao', { ban }, qt[3])).json.ghe, 3);
  // Sang ban khac thi tra ghe o ban cu
  await nhip(TT, 'may00002-phom', 'phom');
  await m.goi('POST', '/api/admin/ban/vao', { ban: 'may00002-phom' }, qt[3]);
  assert.equal((await nhip()).json.ghe[3], undefined);
  const ds = (await m.goi('GET', '/api/admin/ban/ds', null, qt[4])).json.list; assert.equal(ds.length, 2);
  assert.ok(!JSON.stringify(ds).includes('"bai"'), 'danh sach ban khong kem bai');
  assert.ok(m.app.q("SELECT COUNT(*) n FROM audit WHERE action = 'Vào bàn (DEV)'").get().n >= 5);
});

test('cong tac tu danh, danh thay may, ep bai va la sap ra', async t => {
  const m = await mo(t, taoDev({ dir: tam(t) })), ban = 'may00003-tienlen', qt = await quanTri(m, 'qt_mot'), qt2 = await quanTri(m, 'qt_hai');
  const nhip = async (tt = TT, b = ban, tro = 'tienlen') => (await m.goi('POST', '/api/dev/ban/nhip', { ban: b, tro, tt })).json;
  const post = (p, body, c = qt) => m.goi('POST', '/api/admin/ban/' + p, body, c);
  await nhip(); await post('vao', { ban }); await post('vao', { ban }, qt2);
  const nuoc = { ban, ma: 'x1', viec: 'danh', la: [[3, 0]] };
  assert.equal((await post('nuoc', nuoc, qt2)).status, 409, 'khong phai luot ghe minh');
  assert.equal((await post('nuoc', { ...nuoc, ma: 'cu' })).status, 409);
  assert.equal((await post('nuoc', { ...nuoc, la: [[99, 0]] })).status, 400);
  assert.equal((await post('che', { ban, tu: false })).status, 200);
  assert.equal((await nhip()).ghe[1].tu, false);
  assert.equal((await post('nuoc', nuoc)).status, 409, 'dang de may tu choi');
  await post('che', { ban, tu: true }); assert.equal((await post('nuoc', nuoc)).status, 200);
  assert.deepEqual((await nhip()).nuoc, { ghe: 1, ma: 'x1', viec: 'danh', la: [[3, 0]] }); assert.equal((await nhip()).nuoc, null, 'lenh chi giao mot lan');
  // Ep bai: kiem ngay, giao dung mot lan
  const loi = await post('dat', { ban, ghe: { 1: { mau: '3heo' }, 2: { mau: '3heo' } } }); assert.equal(loi.status, 400); assert.match(loi.json.error, /không đủ lá/);
  assert.equal((await post('dat', { ban, ghe: { 1: { mau: '3thong' }, 2: { la: [[2, 0], [2, 1], [2, 2]] } } })).status, 200);
  assert.equal((await nhip()).ep, true);
  const x = (await m.goi('GET', '/api/admin/ban/xem?ban=' + ban, null, qt)).json; assert.equal(x.ep, true); assert.equal(x.toi, 1); assert.equal(x.dat.qt, 'qt_mot'); assert.deepEqual(x.tt.bai, TT.bai);
  const lay = async (loai, b = ban, n) => (await m.goi('POST', '/api/dev/ban/lay', { ban: b, loai, n })).json;
  assert.ok((await lay('chia')).dat[1]); assert.equal((await lay('chia')).dat, null); assert.deepEqual(await lay('chia', 'khong-co-ban'), {});
  assert.equal((await post('rut', { ban, la: [[3, 0]] })).status, 400, 'Tien Len khong boc');
  const p = 'may00004-phom'; await nhip(TT, p, 'phom'); await post('vao', { ban: p });
  assert.equal((await post('rut', { ban: p, la: [[3, 0], [3, 0]] })).status, 400);
  assert.equal((await post('rut', { ban: p, la: [[3, 0], [4, 0]] })).status, 200);
  assert.deepEqual((await lay('rut', p, 1)).rut, [[3, 0]]); assert.deepEqual((await lay('rut', p)).rut, [[4, 0]]); assert.deepEqual((await lay('rut', p)).rut, []);
  // Nha cai theo luat co dinh: khong co cong tac tu danh
  const xd = 'may00005-xidach'; await nhip(TT, xd, 'xidach'); assert.equal((await post('vao', { ban: xd })).json.ghe, 1);
  assert.equal((await nhip(TT, xd, 'xidach')).ghe[1].tu, false);
  assert.equal((await post('che', { ban: xd, tu: true })).status, 400); assert.equal((await post('vao', { ban: xd }, qt2)).status, 409);
  for (const b of [{ ban: '<x>', tro: 'tienlen', tt: {} }, { ban, tro: 'constructor', tt: {} }, { ban, tro: 'phom', tt: {} }]) assert.equal((await m.goi('POST', '/api/dev/ban/nhip', b)).status, 400);
});

test('quan tri khong con xem thi ghe tra ve may; ban dong thi an', () => {
  let gio = 1e9;
  class Err extends Error { constructor(s, m) { super(m); this.status = s; } }
  const { routes } = taoBan({ audit() {}, Err, pub: (max, fn) => ({ fn }), nay: () => gio });
  const nhip = () => routes['POST /api/dev/ban/nhip'].fn({ body: { ban: 'may00006-tienlen', tro: 'tienlen', tt: TT } });
  const c = ten => ({ admin: { name: ten }, body: { ban: 'may00006-tienlen' }, query: new URLSearchParams({ ban: 'may00006-tienlen' }) });
  nhip(); routes['POST /api/admin/ban/vao'].fn(c('a'));
  for (let i = 0; i < 4; i++) { gio += 5000; nhip(); routes['GET /api/admin/ban/xem'].fn(c('a')); }
  assert.ok(nhip().ghe[1]);
  gio += 16000; assert.deepEqual(nhip().ghe, {});
  gio += 16000; assert.deepEqual(routes['GET /api/admin/ban/ds'].fn(c('a')).list, []);
});

// ----- Moc trong tro: chay ma that cua tro + dev/ban.js, noi voi may chu trong cung tien trinh -----
function sanh() {
  class Err extends Error { constructor(s, m) { super(m); this.status = s; } }
  const srv = taoBan({ audit() {}, Err, pub: (max, fn) => ({ fn }) }), goi = (p, body, admin) => JSON.parse(JSON.stringify(srv.routes[p].fn({ body: JSON.parse(JSON.stringify(body)), admin, query: new URLSearchParams(body) })));
  const tao = [], nut = new Map(), nhipDs = [], hen = new Map(); let soHen = 0;
  const el = () => new Proxy(function () {}, { get: (o, k) => k === Symbol.toPrimitive ? () => '' : k === 'classList' ? { add() {}, remove() {}, toggle() {}, contains: () => false } : k === 'dataset' || k === 'style' ? {} : k === 'querySelectorAll' ? () => [] : k in o ? o[k] : el(), set: (o, k, v) => (o[k] = v, true), apply: () => el() });
  const theoId = id => { if (!nut.has(id)) nut.set(id, el()); return nut.get(id); };
  const ctx = vm.createContext({ console, crypto: webcrypto, structuredClone, URLSearchParams, performance, addEventListener() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    setTimeout: (f, ms) => { hen.set(++soHen, { f, ms }); return soHen; }, clearTimeout: i => hen.delete(i), setInterval: f => (nhipDs.push(f), 0), clearInterval() {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => 'maythu01', setItem() {} },
    fetch: async (url, o) => ({ ok: true, json: async () => goi(`POST ${url}`, JSON.parse(o.body)) }),
    XMLHttpRequest: class { open(m, u) { this.u = u; } setRequestHeader() {} send(b) { this.responseText = JSON.stringify(goi(`POST ${this.u}`, JSON.parse(b))); this.status = 200; } } });
  ctx.window = ctx;
  ctx.document = { getElementById: theoId, querySelector: el, querySelectorAll: () => [], addEventListener() {}, createElement: () => { const e = el(); tao.push(e); return e; }, head: el(), body: el() };
  const nap = c => vm.runInContext(c, ctx);
  const tep = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  tep('config.js');
  nap(`const $ = document.getElementById, PLAY = {}, fmt = String; let onLeave = null;
    const w = { chip: 1e6, live: {}, log: [], prog: {}, played: 0, calm: true };
    function rnd(n) { return crypto.getRandomValues(new Uint32Array(1))[0] % n; }
    const save = () => {}, beep = () => {}, still = () => true, reveal = () => {}, stopReveal = () => {}, celebrate = () => {}, rain = () => {}, dieCube = () => '', bcCube = () => '', cube = () => '';`);
  ['art.js', 'sym.js', 'games.js', 'mini.js', 'g/tienlen.js', 'g/phom.js', 'g/ban.js', 'g/demla.js', 'g/baicao.js', 'g/pokerdoi.js', 'g/lieng.js', 'g/maubinh.js', 'g/samloc.js', 'dev/banbai.js', 'dev/ban.js'].forEach(tep);
  const dlg = theoId('dlg');
  return {
    nap, hen, goi, theoId, nhan: () => tao.find(e => e.id === 'devBan').innerHTML,
    mo(tro) { dlg.open = true; dlg.className = `g-${tro}`; nap(`PLAY.${tro}()`); },
    async nhip() { for (const f of nhipDs) await f(); },
    qt: (p, body, ten = 'qt') => goi(`POST /api/admin/ban/${p}`, body, { name: ten }),
    xem: (ban, ten = 'qt') => goi('GET /api/admin/ban/xem', { ban }, { name: ten }),
    chayHen() { const l = [...hen]; for (const [i, h] of l) { hen.delete(i); h.f(); } return l.map(x => x[1].ms); },
  };
}
const lay = s => JSON.parse(s);

test('trong tro Tien Len: ep bai dung luc chia, may nhuong luot cho quan tri, qua gio thi may danh', async () => {
  const s = sanh(), ban = 'maythu01-tienlen';
  s.mo('tienlen'); await s.nhip();
  assert.equal(s.qt('vao', { ban }).ghe, 1);
  let g;
  do { // phan bai con lai ngau nhien, hiem khi ra toi trang (van xong ngay): chia lai
    s.nap('if (w.live.tienlen) { w.live.tienlen = null; tlRender(""); }');
    s.qt('dat', { ban, ghe: { 0: { la: [[9, 0]] }, 1: { la: [[3, 0], [2, 0], [2, 1], [2, 2]] } } });
    await s.nhip();
    s.theoId('tl-deal').onclick();
    g = lay(s.nap('JSON.stringify(w.live.tienlen)'));
  } while (g.white);
  assert.equal(g.devEp, true, 'van bi ep duoc danh dau de khong tinh vao viec hoc');
  assert.ok(g.hands[0].includes(24)); for (const c of [0, 48, 49, 50]) assert.ok(g.hands[1].includes(c));
  assert.equal(g.turn, 1, 'ghe 1 giu 3 bich di truoc');
  await s.nhip();
  const x = s.xem(ban); assert.equal(x.ep, true); assert.equal(x.tt.bai[0].length, 13); assert.equal(x.tt.bai[3].length, 13);
  // Quan tri giu luot: hen gio cho, may chua danh
  assert.ok([...s.hen.values()].some(h => h.ms > 15000));
  assert.equal(lay(s.nap('JSON.stringify(w.live.tienlen)')).table, null);
  s.qt('nuoc', { ban, ma: x.tt.ma, viec: 'danh', la: [[3, 0]] }); await s.nhip();
  g = lay(s.nap('JSON.stringify(w.live.tienlen)'));
  assert.deepEqual(g.table, [0]); assert.equal(g.hands[1].length, 12); assert.equal(g.turn, 2);
  // Toi luot may thuong (ghe 2, 3) van chay nhip cu; quay lai ghe 1 thi cho, qua gio may danh ho
  s.nap('w.live.tienlen.turn = 1; tlRun()');
  assert.ok([...s.hen.values()].some(h => h.ms > 15000));
  s.chayHen(); g = lay(s.nap('JSON.stringify(w.live.tienlen)'));
  assert.notEqual(g.turn, 1, 'het gio thi may danh ho');
  // Chuyen sang may tu choi: khong cho nua
  s.nap('clearTimeout(tlT); w.live.tienlen.turn = 1'); s.qt('che', { ban, tu: false }); s.hen.clear(); await s.nhip();
  assert.ok(s.hen.size && [...s.hen.values()].every(h => h.ms < 2000), 'may tu choi theo nhip thuong');
  // Van sau khong co lenh thi khong bi danh dau
  s.nap('clearTimeout(tlT); w.live.tienlen.done = true; tlRender("")'); s.theoId('tl-deal').onclick();
  assert.equal(s.nap('w.live.tienlen.devEp'), undefined);
});

test('trong tro Phom: chon la boc, quan tri boc va danh thay may', async () => {
  const s = sanh(), ban = 'maythu01-phom';
  s.mo('phom'); await s.nhip(); assert.equal(s.qt('vao', { ban }).ghe, 1); await s.nhip();
  s.theoId('pm-deal').onclick();
  // Nguoi choi danh la dau duoc phep, sang luot ghe 1
  s.nap('pmDiscard(w.live.phom, pmDiscards(w.live.phom.hands[0], [])[0]); pmAfter({})');
  await s.nhip();
  let x = s.xem(ban); assert.equal(x.tt.luot, 1); assert.equal(x.tt.buoc, 'take');
  assert.ok([...s.hen.values()].some(h => h.ms > 15000), 'may cho quan tri');
  const muon = x.tt.ke[4];
  s.qt('rut', { ban, la: [muon] }); s.qt('nuoc', { ban, ma: x.tt.ma, viec: 'boc', la: null }); await s.nhip();
  let g = lay(s.nap('JSON.stringify(w.live.phom)'));
  if (!g.done) {
    assert.deepEqual(g.hands[1].at(-1), muon, 'boc dung la da chon'); assert.equal(g.devEp, true); assert.equal(g.phase, 'discard');
    await s.nhip(); x = s.xem(ban);
    s.qt('nuoc', { ban, ma: x.tt.ma, viec: 'danh', la: [x.tt.duocDanh[0]] }); await s.nhip();
    g = lay(s.nap('JSON.stringify(w.live.phom)')); assert.equal(g.turn, 2); assert.deepEqual(g.last.c, x.tt.duocDanh[0]);
  }
});

test('trong tro Xi Dach, Bai Cao, Poker Doi Bai, Baccarat, Rong Ho: ra dung bai da chon', async () => {
  const s = sanh();
  s.mo('xidach'); await s.nhip(); s.qt('vao', { ban: 'maythu01-xidach' });
  s.qt('dat', { ban: 'maythu01-xidach', ghe: { 0: { la: [[2, 0], [3, 0]] }, 1: { la: [[10, 0], [6, 0]] } } });
  s.qt('rut', { ban: 'maythu01-xidach', la: [[4, 0], [5, 3]] });
  s.theoId('deal').onclick();
  let g = lay(s.nap('JSON.stringify(w.live.xidach)'));
  assert.deepEqual([g.me, g.b, g.devEp], [[[2, 0], [3, 0]], [[10, 0], [6, 0]], true]);
  s.theoId('hit').onclick(); assert.deepEqual(lay(s.nap('JSON.stringify(w.live.xidach.me.at(-1))')), [4, 0]);
  assert.deepEqual(lay(s.nap('JSON.stringify(w.live.xidach.d.at(-1))')), [5, 3], 'la tiep theo nha cai se rut');
  s.mo('baicao'); await s.nhip(); s.qt('vao', { ban: 'maythu01-baicao' }); s.qt('dat', { ban: 'maythu01-baicao', ghe: { 1: { mau: 'batay' } } });
  s.theoId('deal').onclick(); assert.equal(s.nap('bcDiem(bcCu.cai)'), 10);
  s.mo('pokerdoi'); await s.nhip(); s.qt('vao', { ban: 'maythu01-pokerdoi' }); const nam = [[14, 0], [14, 1], [3, 2], [4, 3], [6, 0]];
  s.qt('dat', { ban: 'maythu01-pokerdoi', ghe: { 0: { la: nam } } }); s.theoId('pdChia').onclick();
  assert.deepEqual(lay(s.nap('JSON.stringify(w.live.pokerdoi.c)')), nam);
  s.qt('rut', { ban: 'maythu01-pokerdoi', la: [[14, 2], [14, 3]] }); s.nap('w.live.pokerdoi.giu = [1, 1, 0, 1, 0]');
  s.theoId('pdDoi').onclick(); g = lay(s.nap('JSON.stringify(w.live.pokerdoi.c)')); assert.deepEqual([g[2], g[4]], [[14, 2], [14, 3]]);
  for (const [tro, mau, kiem] of [['baccarat', 'cai9', 'r.res.bs === 9'], ['longho', 'hok', 'r.res.t[0] === 13']]) {
    s.mo(tro); await s.nhip(); s.qt('vao', { ban: 'maythu01-' + tro }); s.qt('dat', { ban: 'maythu01-' + tro, ghe: { 1: { mau } } });
    assert.ok(s.nap(`bnBets.${tro} = { ${tro === 'baccarat' ? 'b' : 't'}: 100 }; const r_${tro} = bnRound('${tro}'); ((r) => ${kiem})(r_${tro})`), tro);
  }
});

test('trong tro Mau Binh: ghe nha cai xem du 13 la, ep bai dung luc chia, khong danh tay, van sau khong bi danh dau', async () => {
  const s = sanh(), ban = 'maythu01-maubinh', van = () => lay(s.nap('JSON.stringify(w.live.maubinh)')), xep = l => l.map(String).sort();
  s.mo('maubinh'); await s.nhip(); assert.equal(s.qt('vao', { ban }, 'a').ghe, 1); assert.throws(() => s.qt('vao', { ban }, 'b'), /đã đầy/);
  assert.throws(() => s.qt('che', { ban, tu: true }, 'a'), /Nhà cái/); assert.throws(() => s.qt('rut', { ban, la: [[3, 0]] }, 'a'), /không bốc/);
  const toi = Array.from({ length: 13 }, (_, i) => [2 + (i >> 2), i % 4]); // ba bo tu va mot la le: con du cho hai tu quy
  s.qt('dat', { ban, ghe: { 0: { la: toi }, 1: { mau: 'haiquy' } } }, 'a'); s.theoId('deal').onclick();
  const g = van(); assert.equal(g.devEp, true); assert.deepEqual(xep(g.me), xep(toi));
  await s.nhip(); const x = s.xem(ban, 'a'); assert.equal(x.ep, true); assert.equal(x.tt.xong, false); assert.deepEqual(x.tt.bai, [g.me, g.cai]); assert.match(s.nhan(), /BÀN ĐANG ÉP BÀI/);
  s.nap('{ const g = w.live.maubinh; mbChot(g, mbGoiY(g.me).flat().map(c => g.me.findIndex(x => String(x) === String(c)))); PLAY.maubinh(); }'); await s.nhip(); assert.equal(s.xem(ban, 'a').tt.xong, true); s.theoId('deal').onclick(); assert.equal(van().devEp, undefined); await s.nhip(); assert.equal(s.xem(ban, 'a').ep, false);
});

test('trong tro Lieng: ngoi ghe may xem du bon tay bai, ep bai dung luc chia, van sau khong bi danh dau', async () => {
  const s = sanh(), ban = 'maythu01-lieng', van = () => lay(s.nap('JSON.stringify(w.live.lieng)'));
  s.mo('lieng'); await s.nhip();
  assert.deepEqual(['a', 'b', 'c'].map(ten => s.qt('vao', { ban }, ten).ghe), [1, 2, 3]); assert.throws(() => s.qt('vao', { ban }, 'd'), /đã đầy/);
  assert.throws(() => s.qt('rut', { ban, la: [[3, 0]] }, 'a'), /không bốc/);
  s.qt('dat', { ban, ghe: { 0: { la: [[14, 0], [14, 1], [14, 2]] }, 1: { mau: 'anh' }, 2: { la: [[2, 0], [3, 1], [5, 2]] } } }, 'a');
  s.theoId('deal').onclick();
  let g = van(); assert.equal(g.devEp, true); assert.deepEqual([g.me, g.tay[1]], [[[14, 0], [14, 1], [14, 2]], [[2, 0], [3, 1], [5, 2]]]);
  await s.nhip(); let x = s.xem(ban, 'a'); assert.equal(x.ep, true); assert.equal(x.tt.xong, false); assert.deepEqual(x.tt.bai, [g.me, ...g.tay]);
  s.theoId('lgTo').onclick(); g = van(); assert.deepEqual([g.done, g.win, g.theo[1]], [true, 0, false]);
  await s.nhip(); x = s.xem(ban, 'a'); assert.equal(x.tt.xong, true); assert.match(x.nk.at(-1), /^Người chơi tố; Tuyết Lan (theo|úp), Tám Nghĩa úp, Hai Thành (theo|úp); Người chơi thắng$/);
  s.theoId('deal').onclick(); assert.equal(van().devEp, undefined); await s.nhip(); assert.equal(s.xem(ban, 'a').ep, false);
});

test('trong tro Lieng: nuoc quan tri chon san ap dung luc bam Theo hay To, ghe khac van may quyet; van sau khong con', async () => {
  const s = sanh(), ban = 'maythu01-lieng', van = () => lay(s.nap('JSON.stringify(w.live.lieng)')), chon = (ten, khi, viec) => s.qt('nuoc', { ban, ma: s.xem(ban, ten).tt.ma, khi, viec }, ten);
  s.mo('lieng'); await s.nhip(); s.qt('vao', { ban }, 'a'); s.qt('vao', { ban }, 'b');
  const ep = () => s.qt('dat', { ban, ghe: { 0: { la: [[13, 0], [13, 1], [13, 2]] }, 1: { la: [[14, 0], [14, 1], [14, 2]] }, 2: { la: [[2, 0], [3, 1], [5, 2]] }, 3: { la: [[2, 1], [3, 2], [5, 3]] } } }, 'a');
  for (const [nut, khi] of [['lgTheo', 'theo'], ['lgTo', 'to']]) {
    ep(); s.theoId('deal').onclick(); await s.nhip(); assert.deepEqual(s.xem(ban, 'a').tt.mayTheo, [[true, true], [false, false], [false, false]]);
    chon('a', khi, 'up'); chon('b', khi, 'theo'); s.theoId(nut).onclick();
    const g = van(); assert.deepEqual([g.theo, g.win, g.devEp], [[false, true, false], 0, true], 'ba at up, bai thap theo'); await s.nhip();
  }
  ep(); s.theoId('deal').onclick(); await s.nhip(); s.theoId('lgTheo').onclick(); assert.deepEqual([van().theo, van().win], [[true, false, false], 1], 'cung bai, chua chon lai thi may quyet');
  s.nap('window.choiMayChu = { co: () => true }; w.live.lieng = lgMoi(100, deck())'); assert.equal(s.nap('lgDi(w.live.lieng, "theo"); w.live.lieng.devEp'), undefined);
});

test('trong tro Sam Loc: may nhuong buoc bao Sam cho quan tri, qua gio thi may tra loi', async () => {
  const s = sanh(), ban = 'maythu01-samloc', van = () => lay(s.nap('JSON.stringify(w.live.samloc)'));
  s.mo('samloc'); await s.nhip(); s.qt('vao', { ban }, 'a'); await s.nhip();
  const chia = () => { s.hen.clear(); s.nap('do w.live.samloc = smNew(100, 1, deck().map(tlCode)); while (w.live.samloc.done); smHoi(false)'); assert.deepEqual([van().hoi, van().turn], [2, 1]); };
  for (const [viec, sam] of [['bao', 1], ['khong', null]]) {
    chia(); assert.ok([...s.hen.values()].some(h => h.ms > 15000)); await s.nhip(); const x = s.xem(ban, 'a'); assert.equal(x.tt.hoi, 2);
    assert.throws(() => s.qt('nuoc', { ban, ma: x.tt.ma, viec: 'bo' }, 'a'), /không hợp lệ/); s.qt('nuoc', { ban, ma: x.tt.ma, viec }, 'a'); await s.nhip();
    const g = van(); assert.equal(g.devEp, true); assert.equal(g.sam, sam); assert.equal(g.turn, sam ?? 2);
  }
  chia(); s.chayHen(); assert.notDeepEqual([van().hoi, van().turn], [2, 1]); assert.equal(van().devEp, undefined);
});

test('nhan "May": chi an o dung ghe quan tri tu danh; chi xem thi khong an', async () => {
  const s = sanh(), ban = 'maythu01-tienlen', NHAN = '<span class="nhan-may">Máy</span>', an = () => (s.nhan().match(/data-tu="([^"]*)"/) || [])[1];
  s.mo('tienlen'); await s.nhip(); assert.equal(s.nhan(), '');
  s.nap('var v; do v = tlNew(10, 1, deck().map(tlCode)); while (v.done); v.done = true; v.win = 2');
  const co = () => s.nap('tlKet(v)').split('<li').slice(1).map(d => d.includes(NHAN)); // dong: nguoi thang (ghe 2), roi ghe 0, 1, 3
  assert.deepEqual(co(), [true, false, true, true]);
  s.qt('vao', { ban }, 'a'); await s.nhip(); assert.equal(an(), '1'); assert.ok(!s.nhan().includes('<i>'), 'the i lam g/hanhdong.css an ca ba ghe'); assert.deepEqual(co(), [true, false, false, true]);
  s.qt('vao', { ban }, 'b'); await s.nhip(); assert.equal(an(), '1 2'); assert.deepEqual(co(), [false, false, false, true]);
  s.qt('che', { ban, tu: false }, 'a'); await s.nhip(); assert.equal(an(), '2'); assert.match(s.nhan(), /Bảy Phong: a \(xem\)/); assert.deepEqual(co(), [false, false, true, true]);
  s.qt('che', { ban, tu: false }, 'b'); await s.nhip(); assert.equal(an(), '');
  s.qt('che', { ban, tu: true }, 'a'); s.qt('che', { ban, tu: true }, 'b'); s.qt('vao', { ban }, 'c'); await s.nhip(); assert.match(s.nhan(), /<i>Quản trị, /, 'ca ba ghe co nguoi'); assert.deepEqual(co(), [false, false, false, false]);
});

// ----- LIVE -----
test('LIVE: khong co route, khong phuc vu va khong nap ma ep bai', async t => {
  const m = await mo(t, create({ dir: tam(t) })), qt = await quanTri(m, 'quan_tri');
  for (const p of ['nhip', 'lay']) assert.equal((await m.goi('POST', '/api/dev/ban/' + p, { ban: 'may00001-tienlen', tro: 'tienlen', tt: {} })).status, 404, p);
  for (const p of ['vao', 'ra', 'che', 'dat', 'rut', 'nuoc']) assert.equal((await m.goi('POST', '/api/admin/ban/' + p, { ban: 'may00001-tienlen' }, qt)).status, 404, p);
  for (const p of ['/api/admin/ban/ds', '/api/admin/ban/xem?ban=x']) assert.equal((await m.goi('GET', p, null, qt)).status, 404, p);
  for (const p of ['/dev/ban.js', '/dev/banbai.js', '/dev/ban-quantri.js', '/dev/ban-quantri.css', '/dev/ban-may-chu.js']) assert.equal((await m.goi('GET', p)).status, 404, p);
  for (const p of ['/', '/admin.html']) assert.ok(!/\/dev\/|banbai|ban-quantri/.test((await m.goi('GET', p)).text), p);
  assert.ok(!Object.keys(m.app.routes).some(k => /\/ban\/|\/dev\//.test(k)));
  // May chu that khong nap tep nao trong dev/
  const r = spawnSync(process.execPath, ['-e', `const { create } = require('./server.js'); const a = create({ dir: ${JSON.stringify(tam(t))} }); process.stdout.write(Object.keys(require.cache).join('\\n')); process.exit(0)`], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /server\.js/); assert.ok(!/[\\/]dev[\\/]|dev\.js/.test(r.stdout));
  // Ma trang va may chu that khong nhac toi cong cu nay
  for (const f of ['server.js', 'index.html', 'admin.html', 'admin.js', 'app.js', 'games.js', 'mini.js', 'g/tienlen.js', 'g/phom.js', 'g/demla.js', 'g/lieng.js', 'g/lieng.css', 'g/maubinh.js', 'g/maubinh.css', 'maychoi.js', 'quantri.js']) assert.ok(!/banbai|DEV_BAN|ban-quantri|ban-may-chu|devEp/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f);
});

test('trang Dev phuc vu tep ban bai va gan vao sanh, quan tri', async t => {
  const m = await mo(t, taoDev({ dir: tam(t) }));
  for (const p of ['/dev/ban.js', '/dev/banbai.js', '/dev/ban-quantri.js', '/dev/ban-quantri.css']) assert.equal((await m.goi('GET', p)).status, 200, p);
  assert.match((await m.goi('GET', '/')).text, /\/dev\/banbai\.js"><\/script><script src="\/dev\/ban\.js"/);
  assert.match((await m.goi('GET', '/admin.html')).text, /\/dev\/ban-quantri\.css[^]*\/dev\/ban-quantri\.js/);
  assert.equal((await m.goi('GET', '/dev/ban-may-chu.js')).status, 404);
});
