// node dev.js --dienthoai: dien thoai cung wifi vao ban DEV qua cua rieng (dev/dienthoai.js)
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawn, spawnSync } = require('node:child_process');
const { setAdmin } = require('../server.js'), { taoDev, congCu } = require('../dev.js'), { taoCua, mangNha, cungMang, laRieng, duocMo, API, TEP } = require('../dev/dienthoai.js'), { dongGoi } = require('../dong-goi.js');
const ROOT = path.join(__dirname, '..'), MK = 'mat-khau-dai-cua-toi-9';
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-dt-')); t.after(() => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 })); return d; };
const goi = (port, method, p, headers = {}, body) => new Promise((ok, no) => {
  const r = http.request({ host: '127.0.0.1', port, method, path: p, headers, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ st: s.statusCode, h: s.headers, text: d, json: (() => { try { return JSON.parse(d); } catch { return null; } })() })); });
  r.on('error', no); r.end(body);
});
// Cua that, chi doi: dia chi nguoi goi do test khai (mac dinh mot dien thoai 127.0.0.x gia lam 192.168.1.20) va card la 127.0.0.1
async function mo(t) {
  const dir = tam(t), app = taoDev({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  congCu(app).seed(3);
  const x = { kia: '192.168.1.20', gio: Date.now() }, cua = taoCua({ app, ip: '192.168.1.5', bit: 24, diaChi: () => x.kia, nay: () => x.gio });
  await new Promise(r => cua.server.listen(0, '127.0.0.1', r)); t.after(async () => { await cua.dong(); await app.close(); });
  const port = cua.server.address().port, host = `192.168.1.5:${port}`, J = { 'content-type': 'application/json' };
  const g = (m, p, h = {}, b) => goi(port, m, p, { host, ...(m !== 'GET' && m !== 'HEAD' && { origin: `http://${host}`, ...J }), ...h }, b === undefined ? undefined : typeof b === 'string' ? b : JSON.stringify(b));
  const vao = async () => (await g('GET', '/?ma=' + cua.ma)).h['set-cookie'][0].split(';')[0];
  const chon = (cookie, pid) => g('POST', '/chon', { cookie, 'content-type': 'application/x-www-form-urlencoded' }, 'pid=' + pid);
  return { app, cua, x, g, vao, chon, host, port, dir, trong: (m, p, h, b) => goi(app.server.address().port, m, p, h, b) };
}

test('khong co co: van chi 127.0.0.1, nghe ra ngoai thi tu dong; trang Dev khong hoi ma', async t => {
  const app = taoDev({ dir: tam(t) }), e = await new Promise(r => { app.server.on('error', r); app.server.listen(0, '0.0.0.0'); });
  assert.match(e.message, /chỉ được nghe trên máy này/); await app.close().catch(() => {});
  const { ra, tat } = await chay(t, []); assert.doesNotMatch(ra, /ĐIỆN THOẠI|ma=/); assert.match(ra, /\[DEV\] Bản DEV, chỉ trên máy này/);
  const cong = +/localhost:(\d+)\/dev/.exec(ra)[1]; assert.equal((await goi(cong, 'GET', '/dev')).st, 200);
  for (const m of mangThat()) await assert.rejects(new Promise((ok, no) => { http.get({ host: m, port: cong, path: '/', agent: false }, ok).on('error', no); }), /ECONNREFUSED/);
  await tat();
});

test('dong lenh co co: in link du ma, vao duoc bang dia chi mang; dia chi la thi tu choi', async t => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'dev.js'), '--dienthoai', '8.8.8.8'], { encoding: 'utf8', timeout: 8000, env: { ...process.env, DEV_DATA: tam(t), PORT: '0' } });
  assert.equal(r.status, 1); assert.match(r.stderr, /không phải địa chỉ mạng nội bộ/);
  const hr = spawnSync(process.execPath, [path.join(ROOT, 'dev.js'), '--dienthoai'], { encoding: 'utf8', timeout: 8000, env: { ...process.env, DEV_DATA: tam(t), PORT: '0', HOST: '0.0.0.0' } }); assert.equal(hr.status, 1, 'co nay khong noi long HOST');
  if (!mangNha().length) { // may chay test khong co mang noi bo: phai noi ro va khong mo gi
    const k = spawnSync(process.execPath, [path.join(ROOT, 'dev.js'), '--dienthoai'], { encoding: 'utf8', timeout: 8000, env: { ...process.env, DEV_DATA: tam(t), PORT: '0' } });
    assert.equal(k.status, 1); assert.match(k.stderr, /Không thấy mạng nội bộ/); return t.diagnostic('khong co card mang noi bo: bo phan vao that');
  }
  const { ra, tat } = await chay(t, ['--dienthoai']), [, ip, cong, ma] = /http:\/\/([\d.]+):(\d+)\/\?ma=([a-z2-9]{12})\b/.exec(ra); assert.ok(laRieng(ip));
  const di = p => new Promise((ok, no) => http.get({ host: ip, port: cong, path: p, agent: false }, s => { s.resume(); ok(s); }).on('error', no));
  assert.equal((await di('/')).statusCode, 403); const v = await di('/?ma=' + ma); assert.equal(v.statusCode, 303); assert.match(v.headers['set-cookie'][0], /HttpOnly/);
  await tat();
});

test('chi nhan dia chi rieng, cung mang; bo card ao va VPN', async t => {
  for (const ip of ['10.0.0.1', '172.16.0.1', '172.31.255.1', '192.168.1.9', '169.254.3.4', '::ffff:192.168.1.9']) assert.ok(laRieng(ip), ip);
  for (const ip of ['8.8.8.8', '172.32.0.1', '172.15.0.1', '100.64.0.1', '192.169.0.1', '127.0.0.1', '0.0.0.0', '::1', 'fe80::1', '', undefined, 'abc']) assert.ok(!laRieng(ip), String(ip));
  const c = cungMang({ ip: '192.168.1.5', bit: 24 }); assert.ok(c('192.168.1.200')); assert.ok(!c('192.168.2.1')); assert.ok(!c('10.0.0.1')); assert.ok(!cungMang({ ip: '192.168.1.5', bit: 1 })('200.1.1.1'));
  const n = (address, cidr, internal = false) => [{ address, cidr, internal, family: 'IPv4' }];
  assert.deepEqual(mangNha({ 'Wi-Fi': n('192.168.1.5', '192.168.1.5/24'), 'vEthernet (WSL)': n('172.20.0.1', '172.20.0.1/20'), NordLynx: n('10.5.0.2', '10.5.0.2/16'), Tailscale: n('100.70.1.1', '100.70.1.1/32'), 'Ethernet 3': n('169.254.8.8', '169.254.8.8/16'), WAN: n('203.0.113.7', '203.0.113.7/24'), lo: n('127.0.0.1', '127.0.0.1/8', true) }), [{ ten: 'Wi-Fi', ip: '192.168.1.5', bit: 24 }]);
  const a = await mo(t), cookie = await a.vao();
  for (const kia of ['8.8.8.8', '192.168.2.20', '127.0.0.1', '::1', undefined]) { a.x.kia = kia; for (const p of ['/', '/?ma=' + a.cua.ma, '/chon']) assert.equal((await a.g('GET', p, { cookie })).st, 403, `${kia} ${p}`); }
});

test('proxy, duong ham, Host la, Origin la deu bi tu choi du co ma va cookie', async t => {
  const a = await mo(t), cookie = await a.vao(); assert.equal((await a.g('GET', '/chon', { cookie })).st, 200);
  for (const k of ['x-forwarded-for', 'x-forwarded-server', 'forwarded', 'via', 'cf-connecting-ip', 'cf-visitor', 'x-real-ip', 'true-client-ip', 'ngrok-trace-id']) for (const p of ['/chon', '/?ma=' + a.cua.ma]) assert.equal((await a.g('GET', p, { cookie, [k]: '1' })).st, 403, k);
  for (const host of ['ke-xau.example', `ke-xau.example:${a.port}`, 'localhost', `localhost:${a.port}`, `127.0.0.1:${a.port}`, '192.168.1.5', '192.168.1.5:1', `192.168.1.5.ke-xau.example:${a.port}`]) assert.equal((await a.g('GET', '/chon', { cookie, host })).st, 421, host);
  const pid = a.cua.dsThu()[0].id, F = { cookie, 'content-type': 'application/x-www-form-urlencoded' };
  for (const h of [{ origin: 'http://ke-xau.example' }, { origin: 'null' }, { origin: '' }, { 'sec-fetch-site': 'cross-site' }]) assert.equal((await a.g('POST', '/chon', { ...F, ...h }, 'pid=' + pid)).st, 403, JSON.stringify(h));
  await a.chon(cookie, pid); assert.equal((await a.g('PUT', '/api/save', { cookie, origin: 'http://ke-xau.example' }, {})).st, 403);
});

test('ma: bat buoc, doi thanh cookie HttpOnly khong chua ma, thu sai 5 lan thi khoa 10 phut', async t => {
  const a = await mo(t), b = await mo(t); assert.match(a.cua.ma, /^[a-z2-9]{12}$/); assert.notEqual(a.cua.ma, b.cua.ma);
  for (const p of ['/', '/index.html', '/chon', '/style.css', '/api/state', '/api/bxh', '/api/dev/trang', '/admin.html']) assert.equal((await a.g('GET', p)).st, 403, p);
  assert.equal((await a.g('GET', '/chon', { cookie: 'ov_dt=' + 'a'.repeat(43) })).st, 403);
  const v = await a.g('GET', '/?ma=' + a.cua.ma), sc = v.h['set-cookie'][0]; assert.equal(v.st, 303); assert.equal(v.h.location, '/'); assert.match(sc, /; HttpOnly; SameSite=Lax$/); assert.ok(!sc.includes(a.cua.ma));
  assert.equal((await b.g('GET', '/chon', { cookie: sc.split(';')[0] })).st, 403, 'cookie cua lan chay khac khong dung duoc');
  for (let i = 0; i < 5; i++) assert.equal((await a.g('GET', '/?ma=sai' + i)).st, 403);
  assert.equal((await a.g('GET', '/?ma=' + a.cua.ma)).st, 429, 'dung ma cung phai cho'); assert.equal((await a.g('GET', '/chon', { cookie: sc.split(';')[0] })).st, 200, 'may da vao thi khong sao');
  a.x.kia = '192.168.1.21'; assert.equal((await a.g('GET', '/?ma=' + a.cua.ma)).st, 303, 'may khac khong bi va lay');
  a.x.kia = '192.168.1.20'; a.x.gio += 10 * 60000 + 1; assert.equal((await a.g('GET', '/?ma=' + a.cua.ma.toUpperCase())).st, 303);
});

test('chi tai khoan thu: chon roi choi duoc; ten khac, da khoa, da xoa thi khong', async t => {
  const a = await mo(t), cookie = await a.vao(), { q } = a.app, [t1, t2, t3] = a.cua.dsThu();
  assert.equal((await a.g('GET', '/', { cookie })).h.location, '/chon'); assert.equal((await a.g('GET', '/api/state', { cookie })).st, 401);
  const thuong = Number(q("INSERT INTO players(name, key, salt, hash, w, created, seen) SELECT 'thu_900', 'thu_900', salt, hash, w, created, seen FROM players WHERE id = ?").run(t1.id).lastInsertRowid); // ten giong nhung khong do cong cu Dev tao
  congCu(a.app).rename(t3.id, 'Nguoi_quen');
  for (const pid of [thuong, t3.id, 0, 999, 'abc', '']) assert.equal((await a.chon(cookie, pid)).st, 403, String(pid));
  const v = await a.chon(cookie, t2.id); assert.equal(v.st, 303); assert.equal(v.h['set-cookie'], undefined, 'phien that khong toi dien thoai');
  const st = (await a.g('GET', '/api/state', { cookie })).json; assert.equal(st.user.name, 'thu_002');
  const r = await a.g('POST', '/api/choi', { cookie }, { uid: t2.id, ver: st.ver, ma: 'van-dien-thoai-0001', tro: 'taixiu', cuoc: { cua: 'tai', muc: 10 } }); assert.equal(r.st, 200, r.text);
  assert.equal(JSON.parse(q('SELECT w FROM players WHERE id = ?').get(t2.id).w).log[0][0], 'taixiu');
  // Phien that mat (dang xuat tu may tinh): mo lai sanh thi tu vao lai
  q("DELETE FROM sessions WHERE kind = 'p'").run(); assert.equal((await a.g('GET', '/api/state', { cookie })).json.user, null);
  const s = await a.g('GET', '/', { cookie }); assert.equal(s.st, 200); assert.match(s.text, /thu_002 · Đổi tài khoản/); assert.equal((await a.g('GET', '/api/state', { cookie })).json.user.name, 'thu_002');
  q('UPDATE players SET locked = 1 WHERE id = ?').run(t2.id); assert.equal((await a.g('GET', '/api/state', { cookie })).st, 401); assert.equal((await a.chon(cookie, t2.id)).st, 403);
  await a.chon(cookie, t1.id); assert.deepEqual((await a.g('POST', '/api/logout', { cookie }, {})).json, {}); assert.equal((await a.g('GET', '/api/state', { cookie })).st, 401);
  assert.equal(q("SELECT COUNT(*) n FROM sessions WHERE kind = 'p' AND uid = ?").get(t1.id).n, 0);
});

test('quan tri, /dev, /toi, chinh chip, ep ket qua, quan sat: 404 cho dien thoai, ke ca kem cookie quan tri', async t => {
  const a = await mo(t), cookie = await a.vao(), id = a.cua.dsThu()[0].id; await a.chon(cookie, id);
  await setAdmin(a.app, 'chu', MK); const o = `http://127.0.0.1:${a.app.server.address().port}`;
  const v = await a.trong('POST', '/api/admin/login', { origin: o, 'content-type': 'application/json' }, JSON.stringify({ name: 'chu', pass: MK })); assert.equal(v.st, 200, v.text);
  const ck = `${cookie}; ${v.h['set-cookie'].at(-1).split(';')[0]}`;
  assert.equal((await a.trong('GET', '/api/admin/me', { cookie: ck })).json.admin, 'chu');
  assert.equal((await a.g('POST', '/api/admin/login', { cookie }, { name: 'chu', pass: MK })).st, 404);
  const truoc = a.app.q('SELECT w FROM players WHERE id = ?').get(id).w;
  // Moi duong API cua ban DEV: khong co ten trong danh sach thi 404, va danh sach khong co duong nao cua quan tri hay cong cu
  for (const k of Object.keys(a.app.routes)) { const [m, p] = k.split(' '); if (API.has(k)) continue; if (k === 'POST /api/logout') continue; assert.equal((await a.g(m, p, { cookie: ck }, m === 'GET' ? undefined : { pid: id, n: 5, viec: 'credit', loai: 'chip', so: 5, key: 'khoa-dien-thoai' })).st, 404, k); }
  for (const k of API) { assert.ok(Object.hasOwn(a.app.routes, k), k + ' khong con'); assert.notEqual(a.app.routes[k].role, 'admin', k); assert.doesNotMatch(k, /\/(dev|admin|may-chu|register|login|nr|ch|dt|dl|kp)\b/, k); }
  assert.equal(a.app.q('SELECT w FROM players WHERE id = ?').get(id).w, truoc); assert.equal(a.app.q("SELECT COUNT(*) n FROM dev_so WHERE viec = 'credit'").get().n, 0);
  for (const p of ['/dev', '/dev/', '/dev/trang.js', '/dev/kichban.js', '/dev/sanh.js', '/dev/ban.js', '/dev/banbai.js', '/dev/quansat-web.js', '/dev/ban-quantri.js', '/toi', '/dev/toi.js', '/admin.html', '/admin.js', '/qt-naprut.html', '/naprut.html', '/dautu.html', '/dev.js', '/server.js', '/data/dev/omegavi.db',
    '//dev', '/./dev', '/g/../dev', '/%64ev', '/dev%2f', '/api/../dev', '/api/state/../dev/trang', '/api/dev/trang?x=/api/state', `http://${a.host}/dev`]) assert.equal((await a.g('GET', p, { cookie: ck })).st, 404, p);
  for (const m of ['DELETE', 'PATCH', 'OPTIONS', 'TRACE']) assert.ok([403, 404].includes((await a.g(m, '/api/state', { cookie })).st), m);
  assert.ok(!duocMo('POST', '/index.html')); assert.ok(!duocMo('GET', '/api/choi'));
});

test('sanh cho dien thoai: khong con the nao tro toi tep bi chan, moi tep con lai mo duoc', async t => {
  const a = await mo(t), cookie = await a.vao(); await a.chon(cookie, a.cua.dsThu()[0].id);
  const s = await a.g('GET', '/', { cookie }), l = [...s.text.matchAll(/<(?:script|link)[^>]*(?:src|href)="([^"]+)"/g)].map(m => '/' + m[1].replace(/^\//, '')); assert.ok(l.length > 90, String(l.length));
  assert.equal(l.shift(), '/dienthoai.js', 'phai nap truoc moi tep khac');
  const vm = require('node:vm'), hop = { crypto: { getRandomValues: x => crypto.getRandomValues(x) }, Uint8Array, addEventListener() {} }, ma = (await a.g('GET', '/dienthoai.js', { cookie })).text; vm.runInNewContext(ma, hop);
  for (let i = 0; i < 50; i++) assert.match(hop.crypto.randomUUID(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/); // http://<ip> khong co san crypto.randomUUID
  for (const f of l) { assert.ok(TEP.has(f), f); assert.equal((await a.g('GET', f, { cookie })).st, 200, f); }
  for (const f of ['/dev/choi.js', '/g/net.js', '/dev/banchung.js', '/dev/phong-web.js', '/dev/sanhmoi.js', '/dev/sanhmoi.css']) assert.ok(l.includes(f), f); assert.doesNotMatch(s.text, /kichban|dev\/(sanh|ban|banbai|khung)\.js|quansat|"toi"/);
  for (const f of TEP) assert.equal((await a.g('GET', f, { cookie })).st, 200, f + ' khong con');
  assert.match(s.h['content-security-policy'], /script-src 'self'/);
});

test('goi LIVE va may chu LIVE khong co gi cua che do nay', t => {
  const ra = path.join(tam(t), 'live'); dongGoi(ra); const l = fs.readdirSync(ra, { recursive: true }).map(String);
  assert.ok(!l.some(f => /dienthoai/.test(f)));
  for (const f of l.filter(f => /\.(js|html|txt)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /dienthoai|ov_dt/, f);
  assert.doesNotMatch(fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8'), /dienthoai/);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'server.js'), '--dienthoai'], { encoding: 'utf8', timeout: 8000, env: { ...process.env, OMEGAVI_DATA: tam(t), PORT: '0' } }); assert.equal(r.status, 1); assert.match(r.stderr, /Lệnh không có/);
});

const mangThat = () => Object.values(os.networkInterfaces()).flat().filter(x => x.family === 'IPv4' && !x.internal).map(x => x.address);
async function chay(t, args) {
  const cong = await new Promise(r => { const s = http.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });
  const p = spawn(process.execPath, [path.join(ROOT, 'dev.js'), ...args], { env: { ...process.env, DEV_DATA: tam(t), PORT: String(cong), HOST: '', DEV_SAO_LUU_GIO: '0' } }); let ra = '';
  t.after(() => p.kill('SIGKILL'));
  await new Promise((ok, no) => { const xem = d => { ra += d; if (args.length ? /Mã đổi mỗi lần chạy/.test(ra) : /Sao lưu tự động đang tắt/.test(ra)) setTimeout(ok, 200); }; p.stdout.on('data', xem); p.stderr.on('data', d => ra += d); p.on('exit', () => no(new Error(ra))); setTimeout(() => no(new Error('cham: ' + ra)), 20000).unref(); });
  return { ra, tat: () => new Promise(r => { p.removeAllListeners('exit'); p.on('exit', r); p.kill('SIGTERM'); }) };
}

test('mot may mo qua nhieu ket noi thi bi cat, khong chiem cho cua may khac', async t => {
  const a = await mo(t), ds = [];
  t.after(() => ds.forEach(s => s.destroy()));
  let dong = 0;
  for (let i = 0; i < 45; i++) await new Promise(ok => { const s = require('node:net').connect(a.port, '127.0.0.1', ok); s.on('error', () => {}); s.on('close', () => dong++); ds.push(s); });
  await new Promise(ok => setTimeout(ok, 500));
  assert.equal(dong, 5);
});
