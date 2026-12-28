const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { spawnSync, spawn } = require('node:child_process'), { webcrypto } = require('node:crypto');
const { create, openDb } = require('../server.js'), { taoDev, congCu, hangRao, KICHBAN } = require('../dev.js');
const ROOT = path.join(__dirname, '..');
// Don theo thu tu nguoc: dong may chu va co so du lieu truoc roi moi xoa thu muc
const viec = new WeakMap();
const don = (t, fn) => { if (!viec.has(t)) { viec.set(t, []); t.after(async () => { for (const f of viec.get(t).reverse()) await f(); }); } viec.get(t).push(fn); };
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-dev-')); don(t, () => fs.rmSync(d, { recursive: true, force: true })); return d; };
const kho = (t, dir = tam(t)) => { const s = openDb(dir, true); don(t, () => s.db.close()); return Object.assign(s, { cc: congCu(s) }); };

async function mo(t, app) {
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  don(t, () => app.close());
  const raw = (method, p, headers = {}, body) => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: p, headers, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, headers: s.headers, text: d, json: (() => { try { return JSON.parse(d); } catch { return null; } })() })); });
    r.on('error', no); r.end(body);
  });
  const post = (p, b, h = {}) => raw('POST', '/api/dev/' + p, { origin, 'content-type': 'application/json', ...h }, JSON.stringify(b));
  return { app, raw, post, origin, port };
}

test('may chu thuong khong lo /dev va khong mo du lieu co dau dev; dev khong mo du lieu thuong', async t => {
  const thuong = tam(t), dev = tam(t), a = await mo(t, create({ dir: thuong }));
  for (const p of ['/dev', '/dev/', '/dev.js', '/dev/index.html', '/dev/dev.css', '/dev/trang.js', '/dev/sanh.js', '/dev/kichban.js', '/dev/khongmaychu.js', '/api/dev/trang', '/api/dev/cho']) assert.equal((await a.raw('GET', p)).status, 404, p);
  for (const p of ['seed', 'chip', 'login', 'lay', 'next']) assert.equal((await a.post(p, { n: 1, pid: 1 })).status, 404, p);
  assert.ok(!(await a.raw('GET', '/')).text.includes('/dev/')); assert.ok(!Object.keys(a.app.routes).some(k => k.includes('/dev')));
  assert.throws(() => taoDev({ dir: thuong }), /không có dấu Dev/);
  taoDev({ dir: dev }).db.close();
  assert.throws(() => create({ dir: dev }), /cơ sở dữ liệu Dev/);
  for (const args of [[], ['--sao-luu']]) { const r = spawnSync(process.execPath, [path.join(ROOT, 'server.js'), ...args], { encoding: 'utf8', timeout: 8000, env: { ...process.env, OMEGAVI_DATA: dev, PORT: '0' } }); assert.equal(r.status, 1); assert.match(r.stderr, /cơ sở dữ liệu Dev/); }
  // Ban chep chi rieng tep chinh van con dau
  const chep = tam(t); fs.copyFileSync(path.join(dev, 'omegavi.db'), path.join(chep, 'omegavi.db')); assert.throws(() => create({ dir: chep }), /cơ sở dữ liệu Dev/);
});

test('hang rao moi truong', t => {
  for (const env of [{ HOST: '0.0.0.0' }, { HOST: '::' }, { HOST: '192.168.1.5' }, { HOST: 'vi.example' }, { HTTPS: '1' }, { TEN_MIEN: 'vi.example' }, { NODE_ENV: 'production' }]) {
    assert.throws(() => hangRao(env), undefined, JSON.stringify(env));
    if (env.HOST === '::') continue;
    const dir = tam(t), r = spawnSync(process.execPath, [path.join(ROOT, 'dev.js')], { encoding: 'utf8', timeout: 8000, env: { ...process.env, DEV_DATA: dir, PORT: '0', ...env } });
    assert.equal(r.status, 1, JSON.stringify(env)); assert.deepEqual(fs.readdirSync(dir), [], 'tu choi truoc khi dung du lieu');
  }
  for (const env of [{}, { HOST: '127.0.0.1' }, { HOST: '::1' }, { HOST: 'localhost', HTTPS: '0', TEN_MIEN: '' }]) hangRao(env);
});

test('trang Dev giu kiem Host, Origin, JSON; chi phuc vu tep cho phep', async t => {
  const a = await mo(t, taoDev({ dir: tam(t) }));
  for (const p of ['/dev', '/dev/', '/dev/dev.css', '/dev/trang.js', '/dev/sanh.js', '/dev/kichban.js', '/api/dev/trang', '/admin.css', '/']) assert.equal((await a.raw('GET', p)).status, 200, p);
  for (const p of ['/dev.js', '/dev/index.html', '/dev/../dev.js', '/dev/../server.js', '/dev/..%2fdev.js', '/data/dev/omegavi.db', '/dev/constructor', '/constructor']) assert.equal((await a.raw('GET', p)).status, 404, p);
  assert.match((await a.raw('GET', '/')).text, /g\/net\.js"><\/script>[^]*\/dev\/kichban\.js"><\/script><script src="\/dev\/sanh\.js"/);
  assert.ok(!(await a.raw('GET', '/admin.html')).text.includes('/dev/sanh.js'));
  for (const host of ['ke-xau.example', '192.168.1.5:80', 'abc.ngrok.io', 'localhost.ke-xau.example']) for (const p of ['/dev', '/api/dev/trang']) assert.equal((await a.raw('GET', p, { host })).status, 421, host);
  assert.equal((await a.raw('GET', '/dev', { host: `localhost:${a.port}` })).status, 200);
  for (const p of Object.keys(a.app.routes).filter(k => k.startsWith('POST /api/dev/')).map(k => k.slice(14))) {
    for (const h of [{ origin: 'http://evil.example' }, { origin: 'null' }, { 'sec-fetch-site': 'cross-site' }, { 'sec-fetch-site': 'same-site' }]) assert.equal((await a.post(p, { n: 1 }, h)).status, 403, p);
    assert.equal((await a.post(p, { n: 1 }, { 'content-type': 'text/plain' })).status, 415, p);
  }
  assert.equal(a.app.q('SELECT COUNT(*) n FROM players').get().n, 0);
});

test('tai khoan: tao khong trung, doi ten, xoa giu lich su, dang nhap nhanh', async t => {
  const a = await mo(t, taoDev({ dir: tam(t) })), { q } = a.app, ds = async () => (await a.raw('GET', '/api/dev/trang')).json.ds;
  for (const n of [0, 501, 1.5, '5', null, undefined]) assert.equal((await a.post('seed', { n })).status, 400);
  await Promise.all([1, 2, 3].map(() => a.post('seed', { n: 5 })));
  let l = await ds(); assert.deepEqual(l.map(p => [p.ten, p.chip]), [1, 2, 3, 4, 5].map(i => [`thu_00${i}`, 100000]));
  assert.deepEqual((await a.post('seed', { n: 6 })).json, { tao: 1, co: 5, trung: [] });
  const [p1, p2, p3] = l;
  assert.equal((await a.post('rename', { pid: p1.id, ten: 'THU_002' })).status, 409);
  assert.equal((await a.post('rename', { pid: p1.id, ten: '<b>' })).status, 400);
  assert.equal((await a.post('rename', { pid: p1.id, ten: 'Da_xoa_1' })).status, 400);
  assert.equal((await a.post('rename', { pid: p1.id, ten: 'Lan_test' })).status, 200);
  assert.equal((await a.post('seed', { n: 6 })).json.tao, 0, 'doi ten roi van khong tao lai');
  // dang nhap nhanh
  const v = await a.post('login', { pid: p2.id }), cookie = v.headers['set-cookie'].at(-1).split(';')[0];
  assert.match(v.headers['set-cookie'].at(-1), /HttpOnly; SameSite=Strict/); assert.ok(!v.text.includes(cookie.split('=')[1]));
  const st = (await a.raw('GET', '/api/state', { cookie })).json; assert.equal(st.user.name, 'thu_002'); assert.equal(st.w.chip, 100000);
  // xoa: chua co lich su thi mat han
  assert.deepEqual((await a.post('delete', { pid: p3.id })).json, { han: true }); assert.equal(q('SELECT 1 FROM players WHERE id = ?').get(p3.id), undefined);
  // da choi: giu lich su, mat ten va phien
  assert.equal((await a.raw('POST', '/api/choi', { cookie, origin: a.origin, 'content-type': 'application/json' }, JSON.stringify({ uid: p2.id, ver: st.ver, ma: 'van-thu-xoa-tk-0001', tro: 'taixiu', cuoc: { cua: 'tai', muc: 10 } }))).status, 200);
  assert.deepEqual((await a.post('delete', { pid: p2.id })).json, { han: false });
  const r = q('SELECT * FROM players WHERE id = ?').get(p2.id); assert.ok(!r.name.includes('thu_002') && !r.key.includes('thu_002')); assert.equal(r.locked, 1); assert.equal(JSON.parse(r.w).log[0][0], 'taixiu');
  assert.equal((await a.raw('GET', '/api/state', { cookie })).json.user, null);
  // chi co so chip cung la lich su; so khong con ten
  await a.post('chip', { viec: 'credit', pid: p1.id, loai: 'chip', so: 7, key: 'khoa-lich-su' });
  assert.deepEqual((await a.post('delete', { pid: p1.id })).json, { han: false });
  assert.equal(q('SELECT COUNT(*) n FROM dev_so WHERE pid = ?').get(p1.id).n, 3); assert.ok(!JSON.stringify(q('SELECT * FROM dev_so').all()).includes('Lan_test'));
  for (const [p, b] of [['login', {}], ['delete', {}], ['rename', { ten: 'abcabc' }], ['chip', { viec: 'credit', loai: 'chip', so: 1, key: 'khoa-moi-1' }]]) assert.equal((await a.post(p, { pid: p1.id, ...b })).status, 404, p);
  assert.throws(() => q('DELETE FROM dev_so').run(), /chi them/); assert.throws(() => q('UPDATE dev_so SET sau = 1').run(), /chi them/);
  assert.equal((await a.post('seed', { n: 6 })).json.tao, 3); // ba o da trong
});

test('chip: khoa chong trung ke ca gui song song, thieu so du, dat dung so, tab dang mo thay ban moi', async t => {
  const a = await mo(t, taoDev({ dir: tam(t) })), { q } = a.app; await a.post('seed', { n: 2 });
  const [p, o] = (await a.raw('GET', '/api/dev/trang')).json.ds, w = () => JSON.parse(q('SELECT w FROM players WHERE id = ?').get(p.id).w), so = () => q("SELECT COUNT(*) n FROM dev_so WHERE viec IN ('credit','burn','set')").get().n;
  const b = { viec: 'credit', pid: p.id, loai: 'chip', so: 500, key: 'khoa-0001' };
  const l = await Promise.all(Array.from({ length: 20 }, () => a.post('chip', b)));
  assert.ok(l.every(r => r.status === 200 && r.json.sau === 100500)); assert.equal(l.filter(r => !r.json.trung).length, 1); assert.equal(w().chip, 100500); assert.equal(so(), 1);
  for (const x of [{ so: 501 }, { viec: 'burn' }, { loai: 'diem' }, { pid: o.id }]) assert.equal((await a.post('chip', { ...b, ...x })).status, 409);
  const ver = q('SELECT ver FROM players WHERE id = ?').get(p.id).ver; assert.equal(ver, 2);
  assert.equal((await a.post('chip', { ...b, viec: 'burn', so: 100501, key: 'khoa-0002' })).status, 400); assert.equal(w().chip, 100500); assert.equal(so(), 1);
  assert.equal((await a.post('chip', { ...b, viec: 'burn', so: 100500, key: 'khoa-0002' })).json.sau, 0, 'lenh bi tu choi khong giu khoa');
  assert.equal((await a.post('chip', { ...b, viec: 'set', loai: 'diem', so: 42, key: 'khoa-0003' })).status, 200); assert.deepEqual([w().chip, w().free, w().paid, w().locked], [0, 42, 0, 0]);
  for (const x of [{ so: 0 }, { so: -1 }, { so: 1.5 }, { so: '5' }, { so: 1e15 + 1 }, { loai: 'paid' }, { loai: 'constructor' }, { viec: 'toString' }, { viec: null }, { key: 'ngan' }, { key: 'van:12345' }, { key: undefined }, { pid: '1' }, { pid: 999 }]) assert.ok([400, 404].includes((await a.post('chip', { ...b, key: 'khoa-0009', ...x })).status), JSON.stringify(x));
  assert.equal(so(), 3);
  for (let i = 0; i < 9; i++) assert.equal((await a.post('chip', { ...b, so: 1e15, key: 'khoa-lon-' + i })).status, 200);
  assert.equal((await a.post('chip', { ...b, so: 1e15, key: 'khoa-lon-9' })).status, 400, 'vuot so an toan'); assert.equal(w().chip, 9e15);
  // Tab dang giu phien ban cu thi bi 409 kem ban moi
  const v = await a.post('login', { pid: p.id }), cookie = v.headers['set-cookie'].at(-1).split(';')[0];
  const s = await a.raw('PUT', '/api/save', { cookie, origin: a.origin, 'content-type': 'application/json' }, JSON.stringify({ uid: p.id, ver: 1, w: {} })); assert.equal(s.status, 409); assert.equal(s.json.w.chip, 9e15);
});

test('dong lenh, ke ca khi may chu dang bat va chay song song', async t => {
  const dir = tam(t), a = await mo(t, taoDev({ dir })), env = { ...process.env, DEV_DATA: dir };
  const chay = (...args) => { const r = spawnSync(process.execPath, [path.join(ROOT, 'dev.js'), ...args], { encoding: 'utf8', env }); return { ma: r.status, ra: r.stdout + r.stderr }; };
  assert.match(chay('--help').ra, /Đặt đúng số[^]*Sắp ván kế/);
  assert.equal(chay('accounts', 'seed', '3').ma, 0); assert.match(chay('accounts', 'seed', '3').ra, /Tạo mới 0, đã có 3/);
  const c = chay('accounts', 'credit', 'thu_001', 'CHIP', '250'), key = /Khóa: (\S+)/.exec(c.ra)[1]; assert.match(c.ra, /100\.000 → 100\.250/);
  const l = await Promise.all(Array.from({ length: 4 }, () => new Promise(r => spawn(process.execPath, [path.join(ROOT, 'dev.js'), 'accounts', 'credit', 'thu_002', 'chip', '9', '--key', 'song-song-1'], { env }).on('close', r))));
  assert.deepEqual(l, [0, 0, 0, 0]); assert.match(chay('accounts', 'credit', 'thu_001', 'chip', '250', '--key', key).ra, /không áp dụng lại/);
  assert.equal(chay('accounts', 'credit', 'thu_001', 'chip', '251', '--key', key).ma, 1); assert.equal(chay('accounts', 'burn', 'thu_001', 'diem', '1').ma, 1); assert.equal(chay('accounts', 'credit', 'thu_001', 'chip', '1e3').ma, 1);
  assert.equal(chay('accounts', 'set', 'thu_003', 'diem', '77').ma, 0);
  assert.deepEqual((await a.raw('GET', '/api/dev/trang')).json.ds.map(p => [p.chip, p.diem]), [[100250, 0], [100009, 0], [100000, 77]]);
  assert.equal(chay('next', 'taixiu', 'boba').ma, 0); assert.match(chay('next', 'status').ra, /Tài Xỉu: Bộ ba 6/);
  assert.deepEqual((await a.raw('GET', '/api/dev/cho')).json.cho, { taixiu: 'boba' });
  assert.match(chay('next', 'clear').ra, /Đã hủy 1/); assert.equal(chay('next', 'taixiu', 'khong_co').ma, 1); assert.equal(chay('next', 'constructor', 'name').ma, 1); assert.equal(chay('la_gi').ma, 1);
  assert.match(chay('next', 'list', 'keno').ra, /trunghet/);
  assert.equal(chay('accounts', 'rename', 'thu_003', 'ten_moi').ma, 0); assert.match(chay('accounts', 'delete', 'ten_moi').ra, /ẩn danh/); assert.match(chay('accounts', 'list').ra, /đã xóa/);
});

// ===== Kich ban: chay ma that cua sanh trong vm voi DOM gia, bam dung nut nhu nguoi choi =====
function sanh(t) {
  const s = kho(t), app = { q: s.q, tx: s.tx, cc: s.cc }, nut = {}, els = {}, routes = {
    '/api/dev/lay': b => s.cc.batDau(b.tro, null), '/api/dev/chot': b => s.cc.ketThuc(b.id, b.bet, b.back), '/api/dev/cho': () => ({ cho: Object.fromEntries(s.cc.cho().map(x => [x.tro, x.kb])), ver: '' }),
  };
  const gia = (o = {}) => new Proxy(Object.assign(() => {}, { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, innerHTML: '', className: '', children: [], elements: {}, isConnected: true, clientWidth: 0, clientHeight: 0 }, o), {
    get: (x, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? undefined : k === 'then' ? undefined : k in x && k !== 'length' && k !== 'name' ? x[k] : k === 'showModal' ? () => { x.open = true; } : k === 'close' ? () => { x.open = false; x.onclose?.(); } : /^on/.test(String(k)) ? undefined : gia(),
    set: (x, k, v) => (x[k] = v, true), apply: () => gia(),
  });
  const $ = id => els[id] ||= gia({ id, open: false });
  const tim = sel => { const m = /\[data-([\w-]+)\]$/.exec(sel); if (!m) return [];
    return [...($('body').innerHTML + '').matchAll(new RegExp(`data-${m[1]}="([^"]*)"`, 'g'))].map(x => nut[`${m[1]}:${x[1]}`] = gia({ dataset: { [m[1]]: x[1] } })); };
  let hoi;
  const loi = [], ctx = vm.createContext({ console: { ...console, error: (...a) => loi.push(a.join(' ')) }, crypto: webcrypto, structuredClone, performance, Path2D: class { arc() {} }, Event: class {}, innerWidth: 800, innerHeight: 600, devicePixelRatio: 1,
    setTimeout: () => 0, clearTimeout() {}, setInterval: (f, ms) => { if (ms === 2000) hoi = f; return 0; }, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener() {}, localStorage: { getItem: k => k === 'omegavi_tuoi' ? 'du' : null, setItem() {}, removeItem() {} },
    XMLHttpRequest: class { open(m, p, bat) { assert.equal(bat, false); this.p = p; } setRequestHeader() {} send(b) { this.status = 200; this.responseText = JSON.stringify(routes[this.p](JSON.parse(b))); } },
    fetch: async (p, o) => { const d = routes[p](o && JSON.parse(o.body)); return { ok: true, json: async () => d }; },
    document: { getElementById: $, querySelector: () => gia(), querySelectorAll: tim, addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, createElement: () => gia(), head: gia(), body: gia(), hidden: false } });
  ctx.window = ctx;
  const nhan = []; ctx.document.createElement = () => { const e = gia(); nhan.push(e); return e; };
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace('</body>', '<script src="dev/kichban.js"></script><script src="dev/sanh.js"></script></body>');
  for (const [, f] of html.matchAll(/<script src="([^"]+)"/g)) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  const run = c => vm.runInContext(c, ctx);
  run('w.calm = true; w.chip = 1e6; w.played = 7; w.log = [["taixiu", 1]]; stake = 100;');
  return { run, app, loi, hoi: () => hoi(), bam: id => $(id).onclick(), cham: k => { assert.ok(nut[k], 'khong co nut ' + k); nut[k].onclick(); }, chu: () => $('body').innerHTML, nhan: () => nhan.find(e => e.id === 'devNhan').innerHTML, json: c => JSON.parse(run(`JSON.stringify((${c}) ?? null)`)) };
}

// [cach choi, tong dat, tong tra, kiem them]. Tong tra tinh tay tu luat, khong lay tu ma cua tro
const dat = (k, ...l) => g => l.forEach(x => g.cham(`${k}:${x}`));
const CHOI = {
  taixiu: { boba: [g => g.bam('tai'), 100, 0, /bộ ba/], tai17: [g => g.bam('tai'), 100, 200, /17 điểm/], xiu4: [g => g.bam('xiu'), 100, 200, /4 điểm/] },
  baucua: { bacon: [g => { dat('bc', 'cua', 'tom', 'tom')(g); g.bam('shake'); }, 300, 800, /Tôm, Tôm, Tôm/], truot: [g => { dat('bc', 'cua', 'tom')(g); g.bam('shake'); }, 200, 0] },
  xidach: { xidach: [g => g.bam('deal'), 100, 250, /Bạn: 21/], xiban: [g => g.bam('deal'), 100, 400, /<b class="xd-nhan xi">Xì bàng<\/b>/],
    ngulinh: [g => { g.bam('deal'); g.bam('hit'); g.bam('hit'); g.bam('hit'); assert.equal(g.json('w.live.xidach.me').length, 5); assert.equal(g.json('w.live.xidach.done'), true, 'du nam la tu het luot'); }, 100, 300, /Bạn: 20/], nhacai: [g => { g.bam('deal'); assert.equal(g.json('w.live.xidach.b').length, 2); }, 100, 0, /Nhà cái: 21/] },
  // Poker Doi Bai: chia roi doi ca nam la (khong giu la nao)
  pokerdoi: Object.fromEntries([['nho', 100, /Đôi J trở lên\./], ['haidoi', 200, /Hai đôi\./], ['culu', 700, /Cù lũ\./], ['sanhrong', 80000, /Sảnh rồng\./], ['truot', 0, /Không có bộ\./]].map(([k, tra, re]) => [k, [g => { g.bam('pdChia'); g.bam('pdDoi'); }, 100, tra, re]])),
  caothe: Object.fromEntries([['vuongmien', 10000, /Ba vương miện/], ['lon', 1000, /Ba chuông vàng/], ['nho', 200, /Ba cỏ bốn lá/], ['truot', 0, /Không trúng/]].map(([kb, tra, chu]) => [kb, [g => { g.bam('ctMua'); g.bam('ctMoHet'); }, 100, tra, chu]])),
  maubinh: Object.fromEntries([['thang', 210], ['nho', 120], ['thua', 0]].map(([k, tra]) => [k, [g => { g.bam('deal'); g.bam('mbGoi'); g.bam('mbChot'); }, 100, tra]])),
  lieng: Object.fromEntries([['thang', 760], ['thua', 0]].map(([k, tra]) => [k, [g => { g.bam('deal'); g.bam('lgTheo'); }, 200, tra]])),
  duathu: { nho: [g => { dat('dt', 'bao', 'ho')(g); g.bam('dtGo'); }, 200, 320, /Về nhất: Báo Đốm/], lon: [g => { dat('dt', 'bao', 'ho')(g); g.bam('dtGo'); }, 200, 1060, /Về nhất: Hổ Vằn/], truot: [g => { dat('dt', 'bao')(g); g.bam('dtGo'); }, 100, 0], suyt: [g => { dat('dt', 'ho')(g); g.bam('dtGo'); }, 100, 0] },
  loto: { kinhsom: [g => g.bam('loDo'), 100, 10000, /bi thứ 5!/], nho: [g => g.bam('loDo'), 100, 200, /bi thứ 50!/], hoanvon: [g => g.bam('loDo'), 100, 100, /bi thứ 55!/], truot: [g => g.bam('loDo'), 100, 0, /Chưa kinh/] },
  vongquay: { lon: [g => g.bam('vqQuay'), 100, 800, /Ô x8\./], nho: [g => g.bam('vqQuay'), 100, 200, /Ô x2\./], truot: [g => g.bam('vqQuay'), 100, 0, /Ô x0\./] },
  baicao: { batay: [g => g.bam('deal'), 100, 300, /Ba Tây/], hoa: [g => g.bam('deal'), 100, 100, /Bằng điểm/] },
  // 100 * tich (0.96 * 13 / so la cao hon), 12 buoc tu bac 2 toi K
  caothap: { leo: [g => { g.bam('start'); for (let i = 0; i < 12; i++) g.bam('hi'); assert.equal(g.json('w.live.caothap.n'), 12); g.bam('take'); }, 100, Math.floor([12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].reduce((p, n) => p * Math.max(1.01, .96 * 13 / n), 100))], bang: [g => { g.bam('start'); g.bam('lo'); }, 100, 0] },
  xocdia: { bondo: [g => { dat('xd', 'do4', 'chan', 'le')(g); g.bam('shake'); }, 300, 1690, /4 đỏ 0 trắng/], bontrang: [g => { dat('xd', 'trang4', 'do4')(g); g.bam('shake'); }, 200, 1500, /0 đỏ 4 trắng/], bado: [g => { dat('xd', 'do3', 'le')(g); g.bam('shake'); }, 200, 570, /3 đỏ 1 trắng/] },
  tienlen: { toitrang: [g => g.bam('tl-deal'), 100, 380, /Sảnh rồng! Bạn về nhất/], tuquyheo: [g => g.bam('tl-deal'), 100, 380, /Tứ quý heo! Bạn về nhất/],
    chatheo: [g => { g.bam('tl-deal'); const may = () => g.run('(() => { const g = w.live.tienlen; while (!g.done && g.turn) tlAct(g.turn, tlBot(tlView(g, g.turn))); })()'); may();
      assert.equal(g.run('tlRank(w.live.tienlen.table[0])'), 12); assert.equal(g.json('w.live.tienlen.table').length, 1); g.run('tlAct(0, [16, 17, 18, 19])'); assert.match(g.json('w.live.tienlen.say'), /CHẶT HEO/); assert.match(g.nhan(), /VÁN SẮP SẴN: Chặt heo/);
      while (!g.json('w.live.tienlen.done')) { g.run('tlAct(0, tlBot(tlView(w.live.tienlen, 0)))'); may(); } }, 100, 380, /Bạn về nhất/] },
  // Giu truoc 26 x 100; toi trang thu 3 x 13 x 100 tru 5%
  samloc: { toitrang: [g => g.bam('tl-deal'), 100, 210, /Sảnh mười lá! Bạn về nhất/], sam: [g => { g.bam('tl-deal'); g.run('smHoi(true); for (const la of [[48, 49, 50], [44, 45, 46], [40, 41, 42], [0]]) { tlAct(0, la); { const v = w.live.samloc; while (!v.done && v.turn) tlKieu.may(v); } }'); }, 100, 230, /Bạn báo Sâm thành công/] },
  demla: { toitrang: [g => g.bam('tl-deal'), 2600, 2600 + 3900 - 195, /Sảnh rồng! Bạn về nhất/] },
  phom: { u: [g => g.bam('pm-deal'), 100, 380, /Bạn ù!/], mayu: [g => g.bam('pm-deal'), 100, 0, /Tuyết Lan ù!/] },
  poker: { sanhrong: [g => g.bam('deal'), 100, 100000, /Sảnh rồng\. /], tuquy: [g => g.bam('deal'), 100, 15000, /Tứ quý\. /], sanhnho: [g => g.bam('deal'), 100, 1500, /Sảnh\. /] },
  // 20 dong, moi dong 1500 phan 20 muc dat
  denlong: { denthan: [g => g.run('slSpin()'), 100, 150000], lixi5: [g => { g.run('const r0 = slDlRound; slDlRound = (...a) => window.kq = r0(...a); SL_GAME.denlong.round = slDlRound; slSpin()'); assert.deepEqual([g.json('kq.free'), g.json('kq.spins').length, g.json('kq.spins[0].win'), g.json('kq.spins[0].sc').length], [15, 16, 5000, 5]); }, 100, g => g.json('kq.total')] },
  // 1 x 3 x 3 x 3 moi o: 3 * 9^3 * 3 = 6561 cach, moi cach 30 phan muoi muc dat
  caoboi: { canhtruong: [g => g.bam('act'), 100, 6561 * 30 * 10], tem5: [g => { g.run('const r0 = QY.caoboi.round; QY.caoboi.round = (...a) => window.kq = r0(...a)'); g.bam('act'); assert.deepEqual([g.json('kq.free'), g.json('kq.steps').length, g.json('kq.steps[0].scWin')], [20, 21, 5000]); }, 100, g => g.json('kq.total')], truot: [g => g.bam('act'), 100, 0] },
  // Phan muoi muc dat: 15 cuc x 5 + 8000; 7 cuc x 5; 10 dong x 800
  movang: { daylo: [g => g.bam('act'), 100, 80750], giuvang: [g => g.bam('act'), 100, 350], cuocbac: [g => g.bam('act'), 100, 80000] },
  rongbien: { barong: [g => g.bam('act'), 100, 25000], ngoc5: [g => { g.run('const r0 = QY.rongbien.round; QY.rongbien.round = (...a) => window.kq = r0(...a)'); g.bam('act'); assert.deepEqual([g.json('kq.free'), g.json('kq.steps').length, g.json('kq.steps[0].scWin')], [15, 16, 5000]); }, 100, g => g.json('kq.total')], truot: [g => g.bam('act'), 100, 0] },
  xuongkeo: { timsao: [g => g.bam('act'), 100, 600 * 20 * 10], truot: [g => g.bam('act'), 100, 0] },
  ruong: { ngoc: [g => g.bam('act'), 100, 10000, /5 đường trúng/], sao: [g => g.bam('act'), 100, 3000, /5 đường trúng/], truot: [g => g.bam('act'), 100, 0, /0 đường trúng/] },
  thantai: { than: [g => g.bam('act'), 100, 5 * 200 * 20, /5 đường trúng/], truot: [g => g.bam('act'), 100, 0, /Chưa trúng/] },
  // 243 cach x 190 phan 20 muc dat
  khongoc: { bi: [g => g.bam('act'), 100, 243 * 190 * 5], truot: [g => g.bam('act'), 100, 0, /Chưa trúng/] },
  dieu: { dutngay: [g => { g.bam('dvFly'); g.run('w.live.dieu.t0 -= 200; PLAY.dieu()'); }, 100, 0, /Dây đứt ở 1\.00x/],
    bay10: [g => { g.bam('dvFly'); assert.equal(g.json('w.live.dieu.c'), 1000); g.run('w.live.dieu.t0 = Date.now() - Math.log(9.9) / DV_K; const n0 = Date.now(); Date.now = () => n0'); g.bam('dvTake'); }, 100, g => { const m = g.json('w.live.dieu.out'); assert.ok(m >= 988 && m <= 992, m); return m; }], tran: [g => { g.bam('dvFly'); g.run('w.live.dieu.t0 -= 90000; PLAY.dieu()'); }, 100, 100000] },
  thabi: { trai: [g => g.bam('act'), 100, 500], phai: [g => { g.cham('lv:gat'); g.bam('act'); }, 100, 2900], giua: [g => { g.cham('lv:em'); g.bam('act'); }, 100, 60] },
  hainhip: { latkeo: [g => { g.bam('xiu'); assert.match(g.chu(), /Viên đầu ra 6/); g.bam('xiu'); }, 200, 194 + 582, /8 điểm, Xỉu/], bao6: [g => { g.bam('tai'); g.bam('open2'); }, 100, 194, /18 điểm, Tài/] },
  // Muc Vua (mac dinh): 0,96 x 1,5^8 = 24,6038 (tien le nho: tron)
  leothap: { dinh: [g => { g.bam('ltGo'); for (let i = 0; i < 8; i++) g.bam('ltO0'); }, 100, g => { const t = g.json('w.live.leothap.back'); assert.ok(t === 2460 || t === 2461, String(t)); return t; }, /Xuống tháp ở tầng 8/], roi: [g => { g.bam('ltGo'); g.bam('ltO1'); }, 100, 0, /Sập bẫy/] },
  thuyen: { quahet: [g => { g.bam('sail'); for (let i = 0; i < 10; i++) g.bam('next'); }, 100, Math.floor(100 * Math.floor(96 / .88 ** 10) / 100), /Cập bến sau 10 sóng/], lat: [g => { g.bam('sail'); g.bam('next'); }, 100, 0, /lật thuyền/] },
  // Muc phan muoi: trang 250 nhan he so 1; chuoi 10, 12, 15, 25, 30 nhan 1, 2, 3, 5, 8
  trungthu: { trang30: [g => g.run('slSpin()'), 100, 2500], chuoi5: [g => g.run('slSpin()'), 100, 10 * (10 + 12 * 2 + 15 * 3 + 25 * 5 + 30 * 8)], truot: [g => g.run('slSpin()'), 100, 0] },
  // 10 day nam trai, moi day 1000 phan muoi muc dat
  vuontrai: { duahau: [g => g.bam('act'), 100, 100000], truot: [g => g.bam('act'), 100, 0] },
  // 3 bay: he so 0.96 * C(25,3) = 0.96 * 2300 khi mo het 22 o
  khobau: { hangdau: [g => { g.bam('kbGo'); for (let i = 24; i > 2; i--) g.cham('kb:' + i); }, 100, 220800, /22 viên ngọc/], giua: [g => { g.bam('kbGo'); g.cham('kb:12'); }, 100, 0, /Trúng bẫy/] },
  roulette: { so0: [g => { dat('bn', 'n0', 'red', 'even')(g); g.bam('bnGo'); }, 300, 3600, /Ra 0 xanh/], trungso: [g => { dat('bn', 'n8', 'n23', 'n23', 'red', 'red', 'red')(g); g.bam('bnGo'); }, 600, 7200 + 600, /Ra 23 đỏ/] },
  baccarat: { hoa: [g => { dat('bn', 't', 'p')(g); g.bam('bnGo'); }, 200, 1000, /Con 9, Cái 9: Hòa/], laba: [g => { dat('bn', 'b', 'p')(g); g.bam('bnGo'); }, 200, 195, /Con 7, Cái 8: Cái thắng/], hoalaba: [g => { dat('bn', 't')(g); g.bam('bnGo'); }, 100, 900, /Con 9, Cái 9: Hòa/] },
  longho: { hoa: [g => { dat('bn', 'h', 'd')(g); g.bam('bnGo'); }, 200, 1350, /Rồng K, Hổ K: Hòa/], rong: [g => { dat('bn', 'd')(g); g.bam('bnGo'); }, 100, 200, /Rồng K, Hổ A: Rồng thắng/] },
  sicbo: { boba: [g => { dat('sb', 'tai', 'chan', 'any')(g); g.bam('sbshake'); }, 300, 3500, /bộ ba 6/], tong4: [g => { g.cham('tabsb:tong'); g.cham('sb:t4'); g.bam('sbshake'); }, 100, 7000, /4 điểm/] },
  keno: { trunghet: [g => { dat('kn', 3, 17, 40, 8, 22)(g); g.bam('knspin'); }, 100, 35000, /Trúng 5\/5 số/], truothet: [g => { dat('kn', 3, 17, 40)(g); g.bam('knspin'); }, 100, 0, /Trúng 0\/3 số/] },
};
// Suyt trung: van thua (hoac chi tra phan da trung that theo bang), khong duoc tu cong them gi
const SUYT = {
  maubinh: [g => { g.bam('deal'); g.bam('mbGoi'); g.bam('mbChot'); }, 100, 0, /Nhà cái ăn cả ba chi/],
  lieng: [g => { g.bam('deal'); g.bam('lgTheo'); }, 200, 0, /Máy thắng ván/],
  duathu: [g => { dat('dt', 'ho')(g); g.bam('dtGo'); }, 100, 0],
  loto: [g => g.bam('loDo'), 100, 0, /Chưa kinh/],
  taixiu: [g => g.bam('tai'), 100, 0, /10 điểm/], baucua: [g => { dat('bc', 'cua', 'tom', 'tom')(g); g.bam('shake'); }, 300, 600],
  xidach: [g => { g.bam('deal'); g.bam('hit'); }, 100, 0, /Bạn: 22/], caothap: [g => { g.bam('start'); for (let i = 0; i < 12; i++) g.bam('hi'); }, 100, 0],
  caothe: [g => { g.bam('ctMua'); g.bam('ctMoHet'); }, 100, 0, /Không trúng/], vuontrai: [g => g.bam('act'), 100, 0],
  baicao: [g => g.bam('deal'), 100, 0, /Nhà cái hơn điểm/], vongquay: [g => g.bam('vqQuay'), 100, 0, /Ô x0\./], pokerdoi: [g => { g.bam('pdChia'); g.bam('pdDoi'); }, 100, 0, /Không có bộ/], poker: [g => g.bam('deal'), 100, 0], denlong: [g => g.run('slSpin()'), 100, 0], trungthu: [g => g.run('slSpin()'), 100, 0],
  caoboi: [g => g.bam('act'), 100, 0], movang: [g => g.bam('act'), 100, 0], rongbien: [g => g.bam('act'), 100, 0], xuongkeo: [g => g.bam('act'), 100, 0],
  ruong: [g => g.bam('act'), 100, 0, /0 đường trúng/], thantai: [g => g.bam('act'), 100, 0, /Chưa trúng/], khongoc: [g => g.bam('act'), 100, 0, /Chưa trúng/], dieu: [g => { g.bam('dvFly'); g.run('w.live.dieu.t0 -= 60000; PLAY.dieu()'); }, 100, 0, /Dây đứt ở 9\.99x/],
  thabi: [g => { g.cham('lv:gat'); g.bam('act'); }, 100, 400], hainhip: [g => { g.bam('tai'); g.bam('open2'); }, 100, 0, /10 điểm, Xỉu/],
  leothap: [g => { g.bam('ltGo'); for (let i = 0; i < 8; i++) g.bam('ltO0'); }, 100, 0, /Sập bẫy/],
  thuyen: [g => { g.bam('sail'); for (let i = 0; i < 10; i++) g.bam('next'); }, 100, 0, /lật thuyền/],
  roulette: [g => { dat('bn', 'n23')(g); g.bam('bnGo'); }, 100, 0, /Ra 10 đen/], baccarat: [g => { dat('bn', 'p')(g); g.bam('bnGo'); }, 100, 0, /Con 8, Cái 9/],
  longho: [g => { dat('bn', 'd')(g); g.bam('bnGo'); }, 100, 0, /Rồng Q, Hổ K/], sicbo: [g => { dat('sb', 'any')(g); g.bam('sbshake'); }, 100, 0],
  keno: [g => { dat('kn', 3, 17, 40, 8, 22)(g); g.bam('knspin'); }, 100, 2800, /Trúng 4\/5 số/],
  xocdia: [g => { dat('xd', 'do4')(g); g.bam('shake'); }, 100, 0, /3 đỏ 1 trắng/],
  tienlen: [g => { g.bam('tl-deal'); assert.equal(g.run('tlWhite(w.live.tienlen.hands[0])'), null); }, 100, 0, /Tứ quý heo! Bảy Phong về nhất/],
  samloc: [g => g.bam('tl-deal'), 100, 0, /Tứ quý heo! Bảy Phong về nhất/],
  demla: [g => g.bam('tl-deal'), 2600, 1300, /Bạn 13 lá/],
  phom: [g => { g.bam('pm-deal'); assert.equal(g.run('pmBest(w.live.phom.hands[0]).rest.length'), 3); assert.ok(g.run('!!pmU([...w.live.phom.hands[0], [11, 2]])')); }, 100, 0, /Tuyết Lan ù!/],
  // 3 bay o 22-24: mo 21 o ngoc dau roi giam bay
  khobau: [g => { g.bam('kbGo'); for (let i = 0; i <= 21; i++) g.cham('kb:' + i); assert.equal(g.json('w.live.khobau.open.length'), 21); }, 100, 0, /Trúng bẫy/],
};
for (const [tro, x] of Object.entries(SUYT)) CHOI[tro].suyt = x;
test('suyt trung chi co o ban Dev', () => {
  assert.deepEqual(Object.keys(KICHBAN).filter(k => KICHBAN[k].suyt).sort(), [...Object.keys(SUYT), 'luoi'].sort()); // luoi kiem o bai rieng
  const live = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/src="([^"]+\.js)"/g)].map(m => m[1]);
  assert.ok(live.length > 5); assert.ok(!live.some(f => f.startsWith('dev') || f.includes('/dev')));
  for (const f of live) assert.ok(!/DEV_KICHBAN|DEV_TINH|api\/dev/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f);
});

for (const [tro, l] of Object.entries(KICHBAN)) if (tro !== 'luoi') test(`kich ban ${tro}`, t => {
  assert.deepEqual(Object.keys(CHOI[tro]), Object.keys(l), 'moi kich ban deu co bai kiem'); assert.ok(Object.keys(l).length >= 2);
  for (const kb of Object.keys(l)) {
    const g = sanh(t), [choi, bet, back, chu] = CHOI[tro][kb], ten = `${tro}/${kb}`, luu = () => g.json('[w.played, w.log, w.prog]');
    g.app.cc.dat(tro, kb); g.run(`play('${tro}')`);
    const cu = luu(); choi(g);
    const tra = typeof back === 'function' ? back(g) : back;
    assert.equal(g.run('w.chip'), 1e6 - bet + tra, ten + ' chip');
    if (chu) assert.match(g.chu(), chu, ten);
    assert.deepEqual(luu(), cu, ten + ' khong tinh thong ke'); assert.deepEqual(g.loi, [], ten);
    assert.ok(g.nhan().includes(`VÁN SẮP SẴN: ${l[kb].ten}`), ten + ' nhan');
    assert.deepEqual(g.app.cc.cho(), []); const so = g.app.cc.so();
    assert.match(so[0].nd, /^Ván sắp sẵn xong/); assert.ok(so[0].nd.endsWith(`Đặt ${bet.toLocaleString('vi-VN')}, trả ${tra.toLocaleString('vi-VN')}`), `${ten}: ${so[0].nd}`);
    assert.equal(so.filter(x => x.sapSan).length, 2, ten);
  }
});

test('kich ban luoi: vien ban truoc do khong an, vien hoan chip khong mat kich ban', async t => {
  for (const [kb, thang] of [['batca', 15000], ['truot', 0], ['suyt', 0]]) {
    const g = sanh(t); g.run("play('luoi'); luBet = 100; Object.assign(lu, { W: 500, H: 500, s: 1, cap: 0, filling: false, bossIn: 1e9 }); const ca = () => ({ sp: LU_FISH[9], u: .5, t: 0, hit: 0, dead: 0, waves: 0, amp: 0, ph: 0, L: 1000, rate: 0, p: [.5, .3, .5, .3, .5, .3, .5, .3] }), ban = () => { lu.cool = 0; luFire(); }, chay = n => { for (let i = 0; i < n; i++) luStep(.02); }; const h0 = luHit; window.trung = []; luHit = (...a) => { const r = h0(...a); trung.push(r); return r; };");
    g.run('ban()'); g.app.cc.dat('luoi', kb); await g.hoi(); // sanh.js hoi dinh ky, o day goi tay
    g.run('ban(); lu.fish = []; chay(300)'); // ca hai vien khong trung ca: hoan chip
    assert.equal(g.run('w.chip'), 1e6); assert.equal(g.app.cc.cho().length, 1, 'chua dung den');
    g.run('ban(); lu.fish = [ca()]; luPlace(lu.fish[0]); chay(60)');
    assert.deepEqual(g.json('trung'), [thang], kb); assert.equal(g.run('w.chip'), 1e6 - 100 + thang); assert.equal(g.app.cc.cho().length, 0);
    assert.ok(g.nhan().includes(`VÁN SẮP SẴN: ${KICHBAN.luoi[kb].ten}`), kb); assert.match(g.app.cc.so()[0].nd, new RegExp(`Đặt 100, trả ${thang.toLocaleString("vi-VN")}$`));
    g.bam('lu-haul'); assert.equal(g.run('w.chip'), 1e6 - 100 + thang); assert.equal(g.run('w.played'), 7); assert.deepEqual(g.loi, []);
  }
});

test('chi van moi moi nhan kich ban; van do khong doi; tai lai trang van di tiep; sau do ngau nhien lai', t => {
  const g = sanh(t);
  g.run("play('xidach')"); for (let x; !(x = g.json('w.live.xidach')) || x.done || g.run('xdDiem(w.live.xidach.me)') < 16;) g.bam(x && !x.done ? 'hit' : 'deal'); // du 16 moi dan duoc
  const do_ = g.json('w.live.xidach'), cu = g.run('w.played'); g.app.cc.dat('xidach', 'xidach'); g.bam('stand');
  assert.deepEqual(g.json('w.live.xidach.me'), do_.me); assert.equal(g.run('w.played'), cu + 1, 'van thuong van tinh'); assert.equal(g.app.cc.cho().length, 1);
  assert.ok(!g.nhan().includes('SẮP SẴN')); g.bam('deal'); assert.match(g.chu(), /Bạn: 21/); assert.equal(g.app.cc.cho().length, 0);
  // van nhieu buoc: phan con lai cua kich ban nam trong ban luu
  g.app.cc.dat('caothap', 'leo'); g.run("play('caothap')"); g.bam('start'); g.bam('hi');
  g.run('w = JSON.parse(JSON.stringify(w)); play("caothap"); save()'); assert.match(g.nhan(), /Leo từ 2/); g.bam('hi'); g.bam('hi'); assert.equal(g.json('w.live.caothap.c')[0], 5); g.bam('take');
  const n = g.run('w.played'); g.bam('start'); assert.equal(g.json('w.live.caothap.dev || null'), null); assert.ok(!g.nhan().includes('SẴN')); g.bam('hi');
  // kich ban cua tro khac khong bi lay nham, thieu chip thi khong mat kich ban
  g.app.cc.dat('taixiu', 'boba'); g.run("play('poker')"); g.bam('deal'); assert.equal(g.app.cc.cho().length, 1);
  g.run("w.chip = 5; play('taixiu')"); g.bam('tai'); assert.equal(g.app.cc.cho().length, 1); assert.equal(g.run('w.chip'), 5);
  g.run('w.chip = 1e6'); g.bam('tai'); assert.match(g.chu(), /bộ ba/);
  let khac = 0; for (let i = 0; i < 20; i++) { g.bam('tai'); khac += !/18 điểm/.test(g.chu()); } assert.ok(khac > 10, 'ngau nhien tro lai'); assert.ok(g.run('w.played') >= n + 20);
  assert.deepEqual(g.loi, []);
});

test('hai tab: chi mot ben nhan kich ban; ket qua chi ghi mot lan', async t => {
  const a = await mo(t, taoDev({ dir: tam(t) }));
  await a.post('next', { tro: 'taixiu', kb: 'boba' });
  const l = (await Promise.all(Array.from({ length: 8 }, () => a.post('lay', { tro: 'taixiu' })))).map(r => r.json).filter(x => x.kb); assert.equal(l.length, 1);
  await Promise.all([1, 2, 3].map(() => a.post('chot', { id: l[0].id, bet: 10, back: 0 }))); assert.equal(a.app.q("SELECT COUNT(*) n FROM dev_so WHERE viec = 'chot'").get().n, 1);
  for (const b of [{ id: 999, bet: 1, back: 1 }, { id: l[0].id, bet: -1, back: 0 }, { id: 'x' }]) assert.equal((await a.post('chot', b)).status, 400);
  for (const b of [{ tro: 'taixiu', kb: 'constructor' }, { tro: '__proto__', kb: 'toString' }, {}]) assert.equal((await a.post('next', b)).status, 400);
  await a.post('next', { tro: 'keno', kb: 'trunghet' }); assert.equal((await a.post('clear', { tro: 'keno' })).json.n, 1); assert.equal((await a.post('clear', { tro: 'la' })).status, 400);
});

test('tao-admin: tao quan tri tren du lieu Dev, chay truoc hay sau khi co du lieu deu duoc', t => {
  const dir = tam(t), env = { ...process.env, DEV_DATA: dir };
  const chay = (args, input) => spawnSync(process.execPath, [path.join(ROOT, 'dev.js'), ...args], { encoding: 'utf8', env, input, timeout: 20000 });
  for (const thong of [/Đã tạo/, /Đã đặt lại/]) {
    const r = chay(['tao-admin', 'chu'], 'mat-khau-thu-12345\n');
    assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, thong);
  }
  assert.equal(chay(['accounts', 'list']).status, 0);
  const s = openDb(dir, true);
  try { assert.equal(s.q('SELECT COUNT(*) n FROM admins').get().n, 1); } finally { s.db.close(); }
});
