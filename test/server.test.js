const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawnSync } = require('node:child_process'), { create, setAdmin } = require('../server.js');
const PASS = 'mat-khau-thu-1', today = new Date().toLocaleDateString('sv');

async function boot(t, limits = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-')), app = create({ dir, limits: { register: 1000, ...limits } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  // Goi thang bang http de gui duoc duong dan va header tho
  const raw = (method, p, { headers = {}, body } = {}) => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: p, headers, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, headers: s.headers, text: d, json: (() => { try { return JSON.parse(d); } catch { return null; } })() })); });
    r.on('error', no); r.end(body);
  });
  const client = () => {
    const jar = {};
    const call = async (method, p, body, headers = {}) => {
      const r = await raw(method, '/api/' + p, { headers: { ...(method === 'GET' ? {} : { origin, 'content-type': 'application/json' }), cookie: Object.entries(jar).map(x => x.join('=')).join('; '), ...headers }, body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body ?? {}) });
      for (const c of r.headers['set-cookie'] || []) { const [, k, v] = /^(\w+)=([^;]*)/.exec(c); jar[k] = v; }
      return r;
    };
    return { jar, get: p => call('GET', p), post: (p, b, h) => call('POST', p, b, h), put: (p, b) => call('PUT', p, b) };
  };
  const player = async (name, w) => { const c = client(), r = await c.post('register', { name, pass: PASS, w }); assert.equal(r.status, 200, r.text); return Object.assign(c, { uid: r.json.user.id, ver: r.json.ver, w: r.json.w }); };
  const admin = async () => { await setAdmin(app, 'sep', PASS); const c = client(); assert.equal((await c.post('admin/login', { name: 'sep', pass: PASS })).status, 200); return c; };
  return { app, dir, raw, client, player, admin, origin, port };
}

test('chi phuc vu tep cho phep, khong lo tep khac', async t => {
  const { raw } = await boot(t);
  for (const p of ['/', '/index.html', '/admin.html', '/app.js', '/style.css', '/g/net.js?v=1']) assert.equal((await raw('GET', p)).status, 200, p);
  // Moi tep hai trang goi toi deu phai nam trong danh sach cho phep
  for (const f of ['index.html', 'admin.html']) for (const [, u] of fs.readFileSync(path.join(__dirname, '..', f), 'utf8').matchAll(/(?:src|href)="(?!http)([^"]+)"/g)) assert.equal((await raw('GET', '/' + u)).status, 200, u);
  const h = await raw('GET', '/');
  assert.match(h.text, /<html data-api/); assert.match(h.headers['content-security-policy'], /script-src 'self';.*frame-ancestors 'none'/); assert.equal(h.headers['x-content-type-options'], 'nosniff');
  for (const p of ['/server.js', '/PLAN.md', '/README.md', '/.gitignore', '/.git/config', '/.claude/launch.json', '/data/omegavi.db', '/test/load.js', '/g/', '/g', '/g/../server.js', '/../server.js', '/g/..%2fserver.js', '/%2e%2e/server.js', '/..\\server.js', '/g/..\\..\\server.js', '/SERVER.JS', '/app.js/', '/app.js.', '/app.js::$DATA', '/app.js%00.html', '//server.js', '/./server.js', '/constructor', 'http://x/server.js'])
    assert.equal((await raw('GET', p)).status, 404, p);
  assert.equal((await raw('POST', '/app.js')).status, 405);
  assert.equal((await raw('GET', '/', { headers: { host: 'ke-xau.example' } })).status, 421);
});

test('tep tinh: nen, 304 va bo nho dem', async t => {
  const { port, raw } = await boot(t), zlib = require('node:zlib');
  const tho = (p, headers = {}, method = 'GET') => new Promise((ok, no) => http.request({ host: '127.0.0.1', port, method, path: p, headers, agent: false }, s => { const d = []; s.on('data', x => d.push(x)); s.on('end', () => ok({ status: s.statusCode, h: s.headers, d: Buffer.concat(d) })); }).on('error', no).end());
  const goc = await tho('/app.js'), dia = fs.readFileSync(path.join(__dirname, '..', 'app.js'));
  assert.ok(goc.d.equals(dia)); assert.equal(goc.h['content-encoding'], undefined); assert.equal(goc.h.vary, 'Accept-Encoding');
  for (const [ae, k, mo] of [['gzip, deflate, br', 'br', zlib.brotliDecompressSync], ['gzip', 'gzip', zlib.gunzipSync], ['br;q=0, gzip', 'gzip', zlib.gunzipSync]]) {
    const r = await tho('/app.js', { 'accept-encoding': ae });
    assert.equal(r.h['content-encoding'], k); assert.ok(r.d.length < dia.length / 2); assert.equal(+r.h['content-length'], r.d.length); assert.ok(mo(r.d).equals(dia));
  }
  assert.match(zlib.brotliDecompressSync((await tho('/', { 'accept-encoding': 'br' })).d).toString(), /<html data-api/);
  const lai = await tho('/app.js', { 'if-none-match': goc.h.etag, 'accept-encoding': 'br' });
  assert.equal(lai.status, 304); assert.equal(lai.d.length, 0); assert.match(lai.h['content-security-policy'], /default-src 'none'/);
  assert.equal((await tho('/app.js', { 'if-none-match': 'W/"cu"' })).status, 200);
  const thu = path.join(__dirname, '../assets/generated'), a = fs.readdirSync(thu).filter(d => fs.existsSync(path.join(thu, d, 'lop'))).flatMap(d => fs.readdirSync(path.join(thu, d, 'lop')).filter(f => /^[a-z0-9]+\.webp$/.test(f)).map(f => `/assets/generated/${d}/lop/${f}`))[0];
  const anh = await tho(a, { 'accept-encoding': 'br' });
  assert.equal(anh.status, 200); assert.match(anh.h['cache-control'], /max-age=3600/); assert.equal(anh.h['content-encoding'], undefined);
  assert.equal((await tho(a, { 'if-none-match': anh.h.etag })).status, 304);
  const dau = await tho(a, {}, 'HEAD'); assert.equal(+dau.h['content-length'], anh.d.length); assert.equal(dau.d.length, 0);
  assert.equal((await raw('GET', '/assets/generated/khongco/lop/x.webp')).status, 404);
  assert.match((await raw('GET', '/api/state')).headers['cache-control'], /no-store/);
});

test('moi anh trong cac thu muc lop/ deu phuc vu duoc', async t => {
  const { raw } = await boot(t), thu = path.join(__dirname, '../assets/generated');
  const anh = fs.readdirSync(thu).filter(d => fs.existsSync(path.join(thu, d, 'lop'))).flatMap(d => fs.readdirSync(path.join(thu, d, 'lop')).filter(f => f.endsWith('.webp')).map(f => `/assets/generated/${d}/lop/${f}`));
  assert.ok(anh.some(p => p.endsWith('/nut_cao.webp')));
  for (const p of anh) assert.equal((await raw('HEAD', p)).status, 200, p);
  // Cho '_' o ten tep khong mo them duong dan nao khac
  for (const p of ['/assets/generated/caothap/lop/../lop/nut_cao.webp', '/assets/generated/caothap/lop/..webp', '/assets/generated/caothap/lop/..%2fnut_cao.webp', '/assets/generated/caothap/lop/nut_cao.png', '/assets/generated/caothap/lop/nut_cao.webp/x'])
    assert.equal((await raw('GET', p)).status, 404, p);
});

test('dang ky, dang nhap, dang xuat, cookie va phien', async t => {
  const { app, client, player } = await boot(t);
  const a = await player('Lan_1');
  const c = client(), r = await c.post('login', { name: 'lan_1', pass: PASS });
  assert.equal(r.status, 200); assert.match(r.headers['set-cookie'].at(-1), /HttpOnly; SameSite=Strict/);
  const tok = c.jar.ov_choi, row = app.q('SELECT * FROM players').get();
  assert.ok(tok.length >= 43); assert.ok(!app.q('SELECT token FROM sessions').all().some(s => s.token === tok));
  assert.ok(!JSON.stringify(row).includes(PASS)); assert.equal(row.salt.length, 16);
  assert.equal((await client().post('register', { name: 'LAN_1', pass: PASS })).status, 409);
  for (const b of [{ name: 'a', pass: PASS }, { name: '<b>x</b>', pass: PASS }, { name: 'okok', pass: 'ngan' }, { name: ['okok'], pass: PASS }, { name: 'okok', pass: { a: 1 } }]) assert.equal((await client().post('register', b)).status, 400);
  const x = await client().post('login', { name: 'lan_1', pass: 'sai-mat-khau' }), y = await client().post('login', { name: 'khong_co', pass: 'sai-mat-khau' });
  assert.equal(x.status, 401); assert.equal(x.text, y.text);
  await c.post('logout'); c.jar.ov_choi = tok;
  assert.equal((await c.get('state')).json.user, null, 'dang xuat phai huy o may chu');
  assert.equal((await a.get('state')).json.user.name, 'Lan_1');
  app.q('UPDATE sessions SET expires = 1').run();
  assert.equal((await a.get('state')).json.user, null, 'het han');
});

test('moi duong quan tri va nguoi choi deu can dung quyen', async t => {
  const { app, client, player, admin } = await boot(t);
  const guest = client(), p = await player('dan_thuong'), a = await admin();
  let n = 0;
  for (const [k, r] of Object.entries(app.routes)) {
    const [m, u] = k.split(' '), go = c => m === 'GET' ? c.get(u.slice(5)) : m === 'PUT' ? c.put(u.slice(5), {}) : c.post(u.slice(5), {});
    if (u.startsWith('/api/admin/') && !['/api/admin/me', '/api/admin/login'].includes(u)) assert.equal(r.role, 'admin', k);
    if (r.role === 'public') continue;
    n++;
    assert.equal((await go(guest)).status, 401, 'khach ' + k);
    if (r.role === 'admin') {
      assert.equal((await go(p)).status, 401, 'nguoi choi ' + k);
      p.jar.ov_quantri = p.jar.ov_choi; assert.equal((await go(p)).status, 401, 'doi cookie ' + k); delete p.jar.ov_quantri;
    } else assert.equal((await go(a)).status, 401, 'quan tri ' + k);
  }
  assert.ok(n >= 14);
  assert.equal((await guest.get('admin/me')).json.admin, null);
});

test('chong CSRF va gioi han body', async t => {
  const { raw, origin, player, client } = await boot(t);
  const p = await player('nan_nhan'), cookie = `ov_choi=${p.jar.ov_choi}`, body = '{}', J = 'application/json';
  for (const headers of [{ 'content-type': J }, { 'content-type': J, origin: 'http://evil.example' }, { 'content-type': J, origin: 'null' }, { 'content-type': J, origin: 'http://127.0.0.1:1' }, { 'content-type': J, origin, 'sec-fetch-site': 'same-site' }])
    assert.equal((await raw('POST', '/api/logout', { headers: { cookie, ...headers }, body })).status, 403);
  assert.equal((await raw('POST', '/api/logout', { headers: { cookie, origin, 'content-type': 'text/plain' }, body })).status, 415);
  assert.ok((await p.get('state')).json.user);
  assert.equal((await client().post('login', { name: 'x'.repeat(5000), pass: 'y' })).status, 413);
  for (const b of ['[]', 'null', '{', '"x"']) assert.equal((await client().post('login', b)).status, 400);
  assert.equal((await raw('GET', '/api/state', { headers: { origin: 'http://evil.example' } })).headers['access-control-allow-origin'], undefined);
});

test('gioi han do mat khau, ke ca gui song song', async t => {
  const { client, player } = await boot(t, { loginIp: 12 });
  await player('bi_do');
  const l = await Promise.all(Array.from({ length: 9 }, () => client().post('login', { name: 'bi_do', pass: 'sai-mat-khau' })));
  assert.equal(l.filter(r => r.status === 401).length, 5); assert.equal(l.filter(r => r.status === 429).length, 4);
  assert.equal((await client().post('login', { name: 'bi_do', pass: PASS })).status, 429);
  const m = await Promise.all(Array.from({ length: 9 }, (_, i) => client().post('login', { name: 'ten_' + i, pass: 'sai-mat-khau' })));
  assert.ok(m.some(r => r.status === 429), 'gioi han theo IP');
});

test('ban luu: phien ban, dung nguoi, dung hinh dang', async t => {
  const { player, app } = await boot(t);
  const a = await player('mot', { chip: 700, played: 1, log: [['taixiu', 5]], day: today, streak: 3, claims: { chao: today } }), b = await player('hai');
  assert.equal(a.w.chip, 700); assert.equal(b.w.chip, 0);
  const w = { ...a.w, chip: 900, played: 3, log: [['baucua', -10], ['baucua', 20], ['taixiu', 5]], day: '', streak: 99, claims: {} };
  const l = await Promise.all([1, 2, 3, 4].map(() => a.put('save', { uid: a.uid, ver: a.ver, w })));
  assert.deepEqual(l.map(r => r.status).sort(), [200, 409, 409, 409]);
  const no = l.find(r => r.status === 409).json; assert.equal(no.ver, 2); assert.equal(no.w.chip, 900);
  assert.deepEqual([no.w.day, no.w.streak, no.w.claims], [today, 1, { chao: today }], 'may chu giu diem danh va qua; chuoi khach tu khai chi tinh 1 ngay');
  assert.deepEqual(app.q('SELECT * FROM plays ORDER BY game').all().map(x => [x.game, x.n]), [['baucua', 2], ['taixiu', 1]]);
  const o = await b.put('save', { uid: a.uid, ver: 1, w }); assert.equal(o.status, 409); assert.ok(o.json.other && !o.json.w);
  const deep = '['.repeat(20000) + ']'.repeat(20000);
  for (const x of [null, [], { chip: -1 }, { chip: 1.5 }, { chip: '5' }, { chip: 2 ** 53 }, { chip: null }, { free: true }, { day: 'hom nay' }, { fav: 'x' }, { log: [[1, 2]] }, { log: Array(21).fill(['a', 1]) }, { live: [] }, { prog: { a: -1 } }, { claims: { a: 1 } }, { sound: 1 }])
    assert.equal((await b.put('save', { uid: b.uid, ver: 1, w: x })).status, 400, JSON.stringify(x)?.slice(0, 60));
  assert.equal((await b.put('save', `{"uid":${b.uid},"ver":1,"w":{"live":{"a":${deep}}}}`)).status, 400);
  assert.equal((await b.put('save', { uid: b.uid, ver: 1, w: { x: 'y'.repeat(70000) } })).status, 413);
  // Khoa rieng cua tro choi va am thanh phai con nguyen, so chip lon phai luu duoc
  const own = { chip: 9e15, vol: .35, music: false, dvHist: [1.2, 30], laGi: { a: [1, { b: null }] }, live: { xidach: { bet: 10 }, luoi: [1, 2], keno: 5 } };
  assert.equal((await b.put('save', { uid: b.uid, ver: 1, w: own })).status, 200);
  const s = (await b.get('state')).json; for (const k in own) assert.deepEqual(s.w[k], own[k], k);
  assert.equal((await b.get('state?ver=2')).json.w, undefined);
});

test('khuyen mai: khong lo ma, moi nguoi mot lan ke ca song song', async t => {
  const { app, client, player, admin } = await boot(t);
  const a = await admin(), base = { on: true, desc: '', reward: 'chip', amount: 50, start: '', end: '', code: '', game: '', goal: 1 };
  await a.post('admin/promo', { promo: { ...base, type: 'code', title: 'Ma bi mat', code: 'bimat99' } });
  await a.post('admin/promo', { promo: { ...base, type: 'gift', title: 'Dang tat', on: false } });
  await a.post('admin/promo', { promo: { ...base, type: 'gift', title: 'Tuong lai', start: '2999-01-01' } });
  const cfg = (await a.get('admin/config')).json, off = cfg.promos.find(p => p.title === 'Dang tat').id;
  const text = (await client().get('state')).text;
  for (const s of ['BIMAT99', 'Ma bi mat', 'Dang tat', 'Tuong lai', '"type":"code"', cfg.promos.find(p => p.id === 'ma1').code]) assert.ok(!text.includes(s), s);
  assert.notEqual(cfg.promos.find(p => p.id === 'ma1').code, 'VINHDEM', 'ma trong config.js cong khai nen khong duoc dung');
  const p = await player('san_qua'), at = () => ({ uid: p.uid, ver: p.ver });
  for (const [u, b] of [['code', { code: 'bimat99' }], ['claim', { id: 'chao' }], ['checkin', {}], ['claim', { id: 'denngay' }]]) {
    const l = await Promise.all(Array.from({ length: 4 }, () => p.post(u, { ...at(), ...b }))), ok = l.filter(r => r.status === 200);
    assert.equal(ok.length, 1, u + (b.id ?? '')); p.ver = ok[0].json.ver;
    assert.equal((await p.post(u, { ...at(), ...b })).status, 400, 'nhan lai');
  }
  const s = (await p.get('state')).json; assert.equal(s.w.chip, 550); assert.equal(s.w.free, 1000); assert.equal(s.w.spins, 1); assert.equal(s.w.streak, 1);
  await p.put('save', { ...at(), w: { ...s.w, claims: {}, day: '' } }); p.ver++;
  assert.equal((await p.post('claim', { ...at(), id: 'chao' })).status, 400, 'xoa claims o may khach khong nhan lai duoc');
  assert.equal((await p.post('checkin', at())).status, 400);
  for (const id of [off, 'baucua10', cfg.promos.find(x => x.type === 'code').id, 'la', null]) assert.equal((await p.post('claim', { ...at(), id })).status, 400);
  const guess = await Promise.all(Array.from({ length: 12 }, () => p.post('code', { ...at(), code: 'DOAN1234' }))); assert.ok(guess.some(r => r.status === 429));
  const g = await player('khach_cu', { claims: { chao: today, ma1: today } }); assert.equal((await g.post('claim', { uid: g.uid, ver: 1, id: 'chao' })).status, 400);
  assert.equal(app.q("SELECT COUNT(*) n FROM claims WHERE promo = 'ma1'").get().n, 0);
});

test('khoa mat phien, chinh so du, nhat ky day du va chi them', async t => {
  const { app, client, player, admin } = await boot(t);
  const a = await admin(), p = await player('bi_khoa', { chip: 100, free: 5, paid: 5 }), id = p.uid;
  assert.equal((await a.post('admin/player/lock', { id, locked: true, reason: '' })).status, 400);
  assert.equal((await a.post('admin/player/lock', { id, locked: true, reason: 'thu khoa' })).status, 200);
  assert.equal((await p.put('save', { uid: id, ver: 1, w: p.w })).status, 401);
  assert.equal((await client().post('login', { name: 'bi_khoa', pass: PASS })).status, 403);
  assert.equal((await client().post('login', { name: 'bi_khoa', pass: 'sai-mat-khau' })).status, 401, 'sai mat khau thi khong noi la bi khoa');
  await a.post('admin/player/lock', { id, locked: false, reason: 'mo lai' });
  assert.equal((await p.get('state')).json.user, null, 'phien cu khong song lai');
  assert.equal((await p.post('login', { name: 'bi_khoa', pass: PASS })).status, 200);
  const adj = (field, amount, reason = 'boi thuong') => a.post('admin/player/adjust', { id, field, amount, reason });
  for (const r of [adj('chip', -101), adj('chip', 1.5), adj('chip', 0), adj('chip', '5'), adj('w', 5), adj('chip', 5, 'x'), adj('point', -11)]) assert.equal((await r).status, 400);
  assert.equal((await adj('chip', 50)).status, 200); assert.equal((await adj('point', -7)).status, 200);
  const c = await p.put('save', { uid: id, ver: 1, w: p.w }); assert.equal(c.status, 409); assert.deepEqual([c.json.w.chip, c.json.w.free, c.json.w.paid], [150, 0, 3]);
  const pr = (await a.post('admin/promo', { promo: { on: true, type: 'gift', title: '<img src=x>', desc: '', reward: 'chip', amount: 5, start: '', end: '' } })).json.promos[0];
  await a.post('admin/promo', { promo: { ...pr, amount: 9 } }); await a.post('admin/promo/delete', { id: pr.id });
  await a.post('admin/game', { id: 'taixiu', off: true }); assert.deepEqual((await client().get('state')).json.cfg.off, ['taixiu']);
  for (const x of [{ ...pr }, { ...pr, id: undefined, type: 'constructor' }, { ...pr, id: undefined, amount: 1e9 }, { ...pr, id: undefined, start: '2026-02-02', end: '2026-01-01' }]) assert.ok((await a.post('admin/promo', { promo: x })).status >= 400);
  await client().post('admin/login', { name: 'sep', pass: 'sai-mat-khau' });
  const l = (await a.get('admin/audit')).json.list.map(x => x.action).reverse();
  assert.deepEqual(l, ['Tạo quản trị', 'Đăng nhập', 'Khóa người chơi', 'Mở khóa người chơi', 'Chỉnh số dư', 'Chỉnh số dư', 'Tạo khuyến mãi', 'Sửa khuyến mãi', 'Xóa khuyến mãi', 'Tạm đóng trò chơi', 'Đăng nhập sai']);
  assert.throws(() => app.q('DELETE FROM audit').run(), /chi them/); assert.throws(() => app.q("UPDATE audit SET admin = 'x'").run(), /chi them/);
  const o = (await a.get('admin/overview')).json; assert.equal(o.players, 1);
  assert.equal((await a.get('admin/players?q=khoa')).json.list.length, 1); assert.equal((await a.get('admin/players?q=%25')).json.list.length, 0);
  assert.equal((await a.get(`admin/player?id=${id}`)).json.chip, 150);
  await setAdmin(app, 'sep', PASS + 'moi'); assert.equal((await a.get('admin/overview')).status, 401, 'doi mat khau thi dang xuat phien cu');
});

test('loi bat ngo khong lo chi tiet', async t => {
  const { app, client } = await boot(t), err = console.error; console.error = () => {};
  t.after(() => { console.error = err; });
  app.routes['GET /api/state'].fn = () => { throw new Error('bi mat C:/duong/dan'); };
  const r = await client().get('state'); assert.equal(r.status, 500); assert.ok(!r.text.includes('bi mat'));
});

test('dong lenh: tao admin qua stdin, sao luu', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const run = (args, input = '') => spawnSync(process.execPath, [path.join(__dirname, '..', 'server.js'), ...args], { input, encoding: 'utf8', env: { ...process.env, OMEGAVI_DATA: dir } });
  assert.equal(run(['--tao-admin', 'sep', PASS]).status, 1, 'khong nhan mat khau qua doi so');
  assert.equal(run(['--tao-admin', 'sep'], 'ngan\n').status, 1);
  const r = run(['--tao-admin', 'sep'], PASS + '\n'); assert.equal(r.status, 0, r.stderr); assert.ok(!(r.stdout + r.stderr).includes(PASS));
  assert.equal(run(['--sao-luu']).status, 0); assert.equal(fs.readdirSync(path.join(dir, 'sao-luu')).length, 1);
});

test('net.js: save() don dap van gui deu, moi luc mot yeu cau, dang xuat tra lai ban khach', async () => {
  const vm = require('node:vm'); let now = 0, id = 0, flying = 0, most = 0, ver = 1; const timers = new Map(), puts = [], store = {};
  const tick = async ms => { for (const end = now + ms; now < end;) { now += 50; for (const [k, x] of [...timers]) if (x.at <= now) { timers.delete(k); x.f(); } for (let i = 0; i < 12; i++) await null; } };
  const el = () => ({ style: {}, classList: { toggle() {} }, setAttribute() {}, append() {}, close() {}, showPopover() {}, hidePopover() {}, firstChild: {} });
  let ready; const els = {}, $ = k => els[k] ||= el();
  const reply = (status, d) => ({ ok: status < 400, status, json: async () => d });
  const ctx = vm.createContext({ console, setInterval() {}, setTimeout: (f, ms) => (timers.set(++id, { f, at: now + ms }), id), clearTimeout: k => timers.delete(k), addEventListener() {}, localStorage: { setItem: (k, v) => { store[k] = v; } },
    $, leave() {}, lobby() {}, applyCfg() {}, beep() {}, views: { promo() {}, checkin() {} },
    document: { documentElement: { dataset: { api: '' } }, head: el(), body: el(), createElement: el, querySelector: el, addEventListener: (k, f) => { if (k === 'DOMContentLoaded') ready = f; } },
    fetch: async (u, o) => {
      if (u.includes('state')) return reply(200, { cfg: {}, user: { id: 7, name: 'a' }, ver, w: { chip: 1 } });
      most = Math.max(most, ++flying); const b = JSON.parse(o.body); await new Promise(r => ctx.setTimeout(r, 300)); flying--;
      if (b.ver !== ver) return reply(409, { error: '', ver, w: b.w });
      puts.push([now, b.w.chip]); return reply(200, { ver: ++ver });
    } });
  ctx.window = ctx;
  vm.runInContext("let w = { chip: 5 }; const esc = String, save = () => { localStorage.setItem('omegavi', JSON.stringify(w)); window.onSave?.(); };", ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'g/net.js'), 'utf8'), ctx);
  ready(); await tick(100);
  for (let i = 0; i < 100; i++) { vm.runInContext('w.chip++; save()', ctx); await tick(200); } // 20 giay, 5 lan moi giay
  assert.ok(puts.length >= 9 && puts.length <= 14, String(puts.length)); assert.equal(most, 1);
  assert.ok(puts.every((p, i) => p[0] - (puts[i - 1]?.[0] ?? 0) <= 4000));
  await tick(4000); assert.equal(puts.at(-1)[1], 101, 'ban cuoi cung phai len'); assert.equal(ver, puts.length + 1, 'khong co 409');
  assert.equal(JSON.parse(store.omegavi).chip, 5, 'may nay chi giu ban khach');
});

for (const [ten, dev] of [['LIVE', false], ['DEV', true]]) test(`cong tru so du (${ten}): gui lai cung khoa khong ap lan nua; khoa dung cho lenh khac thi tu choi; thieu khoa thi chan lenh y het lien nhau`, async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-adj-')), app = (dev ? require('../dev.js').taoDev : create)({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`, goi = async (p, b, ck = '') => { const r = await fetch(`${o}/api/${p}`, { method: 'POST', headers: { origin: o, cookie: ck, 'content-type': 'application/json' }, body: JSON.stringify(b) }); return { st: r.status, j: await r.json(), ck: r.headers.getSetCookie().at(-1)?.split(';')[0] }; };
  await setAdmin(app, 'sep', PASS); const { ck } = await goi('admin/login', { name: 'sep', pass: PASS }), id = (await goi('register', { name: 'nhan_chip', pass: PASS })).j.user.id;
  const chip = () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip, adj = b => goi('admin/player/adjust', { id, field: 'chip', amount: 50, reason: 'thu gui lai', ...b }, ck), dau = chip();
  const l = await Promise.all([1, 2, 3, 4].map(() => adj({ key: 'khoa-cong-1' }))); assert.deepEqual(l.map(x => x.st), [200, 200, 200, 200]); assert.equal(l.filter(x => !x.j.trung).length, 1); assert.equal(chip(), dau + 50);
  assert.equal(app.q("SELECT so FROM pt_chip WHERE ai = 'sep'").get().so, 50, 'gui lai khong tinh vao han muc'); assert.equal(app.q("SELECT COUNT(*) n FROM audit WHERE action = 'Chỉnh số dư'").get().n, 1);
  assert.equal((await adj({ key: 'khoa-cong-1', amount: 60 })).st, 409); for (const key of ['ngan', 5, null, '', 'co dau cach']) assert.equal((await adj({ key })).st, 400, String(key));
  assert.equal((await adj({ key: 'khoa-cong-2' })).st, 200, 'khoa moi la lenh moi'); assert.equal(chip(), dau + 100);
  assert.equal((await adj({ amount: 7 })).st, 200, 'trang cu chua gui khoa van dung duoc'); assert.equal((await adj({ amount: 7 })).st, 409); assert.equal((await adj({ amount: 8 })).st, 200); assert.equal(chip(), dau + 115);
  app.db.exec('DROP TRIGGER lenh_upd'); app.q('UPDATE lenh SET at = at - 61000').run(); assert.equal((await adj({ amount: 7 })).st, 200, 'qua mot phut thi la lenh moi');
});
