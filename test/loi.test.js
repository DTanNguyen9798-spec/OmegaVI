// Nhat ky loi JavaScript cua nguoi choi: g/loi.js (gui), nhatloi.js (loc, gop, giu), admin-pt.js (xem)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { create, setAdmin } = require('../server.js'), { sach, boSo, may } = require('../nhatloi.js');
const ROOT = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
async function mo(t, limits = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'loi-')), app = create({ dir, limits }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => { let ck = ''; return async (p, body, h = {}) => { const r = await fetch(goc + p, { ...(body && { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }), headers: { origin: goc, 'content-type': 'application/json', cookie: ck, ...h } }); const c = r.headers.get('set-cookie'); if (c) ck = c.split(';')[0]; return { s: r.status, d: await r.json() }; }; };
  return { app, goc, khach, dong: () => app.q('SELECT * FROM loi_js ORDER BY rowid').all() };
}
const loi = (nd, them) => ({ loai: 'error', nd, vet: 'at f (http://x.vn/g/app.js:10:5)', ...them });

test('lọc: tham số, tên máy chủ, số điện thoại mọi kiểu viết, email, mã phiên, dữ liệu trong lỗi JSON; giữ dòng và cột', () => {
  assert.equal(sach('at f (https://omegavi.vn:8443/g/app.js?ma=ABC&sdt=1:120:33)'), 'at f (/g/app.js:120:33)');
  assert.equal(sach('f@http://x/g/a.js#abc:1:2'), 'f@/g/a.js:1:2');
  for (const so of ['0901234567', '+84 901 234 567', '090.123.4567', '(090) 123-4567', '090\u2013123\u20134567', '090\u00a0123\u00a04567', '०९०१२३४५६७', '090\u200b1234567']) { const r = sach(`gọi ${so} nhé`); assert.equal(r, 'gọi [số] nhé', so); }
  assert.equal(sach('thư a.b+c@mail.com đó'), 'thư [email] đó'); assert.equal(sach('ov_choi=' + 'aB3_-'.repeat(8)), 'ov_choi=[mã]');
  assert.equal(sach(`Unexpected token 'x', "x{"name":"An","chip":5}" is not valid JSON`), `Unexpected token 'x', "…" is not valid JSON`);
  assert.equal(sach(`Unexpected token 'a', ..."me":"An Ng"... is not valid JSON`), `Unexpected token 'a', ..."…"... is not valid JSON`);
  assert.equal(sach("Cannot read properties of undefined (reading 'chip')"), "Cannot read properties of undefined (reading 'chip')"); assert.equal(sach('a?.b is not a function'), 'a?.b is not a function');
  assert.equal(boSo('ví 12.500 và 98765, lỗi 404'), 'ví [số] và [số], lỗi 404');
  assert.equal(may('Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36'), 'Chrome 140, Android'); assert.equal(may('<script>'), '');
  const t = performance.now(); for (const x of ['?', '1', ':1', '"', 'a@', '-1', 'a.']) sach(x.repeat(450)); assert.ok(performance.now() - t < 500, 'chuỗi ác ý không làm nghẽn');
});
test('gộp trùng; không lưu tên, IP, cookie hay cột lạ; tên người đang đăng nhập bị xóa', async t => {
  const m = await mo(t), a = m.khach(), r = await a('/api/register', { name: 'NguyễnVănAn', pass: 'mat khau rat dai 9' }); assert.equal(r.s, 200);
  for (let i = 0; i < 3; i++) assert.equal((await a('/api/loi', loi(`Error: chào nguyễnvănan còn ${12000 + i} chip`, { tro: 'taixiu', ban: 'a'.repeat(16), ten: 'Lộ', chip: 5 }))).s, 200);
  const d = m.dong(); assert.equal(d.length, 1); assert.equal(d[0].n, 3); assert.equal(d[0].nd, 'Error: chào [tên] còn [số] chip'); assert.equal(d[0].vet, 'at f (/g/app.js:10:5)'); assert.equal(d[0].tro, 'taixiu');
  assert.deepEqual(Object.keys(d[0]), ['dau', 'loai', 'nd', 'vet', 'tro', 'ban', 'may', 'n', 'luc', 'cuoi']); assert.doesNotMatch(JSON.stringify(d), /Nguy|127\.0|ov_choi|Lộ|x\.vn/i);
  await m.khach()('/api/loi', { nd: 'x', vet: 'bí mật của tôi\nat g (/a.js:1:2)', tro: '<b>', ban: 'x' }); const x = m.dong()[1]; assert.equal(x.vet, 'at g (/a.js:1:2)'); assert.equal(x.tro + x.ban, '');
});
test('giới hạn: theo mạng, thân nhỏ, sai kiểu, trang khác gửi', async t => {
  const m = await mo(t, { loi: 3 }), k = m.khach();
  assert.equal((await k('/api/loi', loi('a', { them: 'x'.repeat(5000) }))).s, 413); assert.equal((await k('/api/loi', loi('a'), { origin: 'http://khac.vn' })).s, 403);
  assert.equal((await k('/api/loi', { nd: { a: 1 } })).s, 400); assert.equal((await k('/api/loi', {})).s, 400); assert.equal((await k('/api/loi', loi('a'))).s, 200); assert.equal((await k('/api/loi', loi('b'))).s, 429);
  assert.equal(m.dong().length, 1); assert.equal((await k('/api/state')).s, 200, 'hết lượt ghi lỗi không chặn trang');
});
test('trần số dòng: bỏ lỗi hiếm và cũ trước; quá 30 ngày tự xóa', async t => {
  const m = await mo(t, { loi: 100, loiDong: 4 }), k = m.khach(); await k('/api/loi', loi('hay gặp')); await k('/api/loi', loi('hay gặp'));
  for (const c of 'abcdef') { await k('/api/loi', loi('lỗi ' + c)); assert.ok(m.dong().length <= 4); }
  const con = m.dong().map(x => x.nd); assert.ok(con.includes('hay gặp') && con.includes('lỗi f') && !con.includes('lỗi a'), con.join());
  m.app.q('UPDATE loi_js SET cuoi = ? WHERE nd = ?').run(Date.now() - 31 * 864e5, 'hay gặp'); await k('/api/loi', loi('mới')); assert.ok(!m.dong().some(x => x.nd === 'hay gặp'));
});
test('chỉ Chủ xem được; khách và vai trò khác bị từ chối', async t => {
  const m = await mo(t), k = m.khach(); await k('/api/loi', loi('<img src=x onerror=alert(1)>')); assert.equal((await k('/api/admin/loi')).s, 401);
  await setAdmin(m.app, 'chutrang', 'mat khau quan tri 1'); await setAdmin(m.app, 'nguoikhac', 'mat khau quan tri 2');
  const c = m.khach(), n = m.khach(); assert.equal((await c('/api/admin/login', { name: 'chutrang', pass: 'mat khau quan tri 1' })).s, 200); await n('/api/admin/login', { name: 'nguoikhac', pass: 'mat khau quan tri 2' });
  m.app.q("UPDATE admins SET vai = 'chu' WHERE name = 'chutrang'").run();
  const r = await c('/api/admin/loi'); assert.equal(r.s, 200); assert.equal(r.d.list.length, 1); assert.ok(!('dau' in r.d.list[0]));
  for (const vai of ['quanly', 'ketoan', 'hotro']) { m.app.q("UPDATE admins SET vai = ? WHERE name = 'nguoikhac'").run(vai); assert.equal((await n('/api/admin/loi')).s, 403, vai); }
});

// Trang gia cho g/loi.js
function trang({ api = true, gui = async () => ({}) } = {}) {
  const nghe = {}, goi = [], ctx = vm.createContext({ location: { origin: 'http://o.vn' }, addEventListener: (k, f) => { nghe[k] = f; }, fetch: (u, o) => { goi.push([u, JSON.parse(o.body), o]); return gui(); },
    document: { documentElement: { dataset: { ...(api && { api: '' }), ban: 'b'.repeat(16) } }, getElementById: () => ({ open: true, className: 'g-taixiu' }) } });
  ctx.window = ctx; vm.runInContext(doc('g/loi.js'), ctx); return { nghe, goi };
}
const E = (m, ten = 'TypeError', noi = 'http://o.vn/g/a.js:1:2') => Object.assign(new Error(m), { name: ten, stack: `${ten}: ${m}\n    at f (${noi})` });
test('g/loi.js: gửi một lần mỗi lỗi, tối đa 5 mỗi trang, bỏ lỗi của tiện ích và máy từ chối phát tiếng', () => {
  const { nghe, goi } = trang(); for (let i = 0; i < 9; i++) nghe.error({ error: E('hỏng'), filename: 'http://o.vn/g/a.js' });
  assert.equal(goi.length, 1); assert.deepEqual(goi[0].slice(0, 2), ['/api/loi', { loai: 'error', nd: 'TypeError: hỏng', vet: 'at f (http://o.vn/g/a.js:1:2)', tro: 'taixiu', ban: 'b'.repeat(16) }]);
  nghe.error({ error: E('x'), filename: 'chrome-extension://abc/a.js' }); nghe.unhandledrejection({ reason: E('x', 'TypeError', 'chrome-extension://abc/a.js:1:1') }); nghe.unhandledrejection({ reason: E('play', 'NotAllowedError') }); nghe.error({ message: 'Script error.', filename: '' });
  assert.equal(goi.length, 1); nghe.unhandledrejection({ reason: { ten: 'An', chip: 9 } }); assert.equal(goi[1][1].nd, 'Không phải Error: object');
  for (let i = 0; i < 50; i++) nghe.unhandledrejection({ reason: E('lỗi ' + i) }); assert.equal(goi.length, 5);
  const dai = trang(); dai.nghe.error({ error: E('ế'.repeat(5000), 'Error', 'http://o.vn/' + 'ế'.repeat(5000) + ':1:1') }); assert.ok(Buffer.byteLength(dai.goi[0][2].body) <= 4096, 'thân lọt trần của máy chủ');
  assert.deepEqual(trang({ api: false }).nghe, {}, 'trang tĩnh không nghe gì');
});
test('g/loi.js: gửi hỏng không sinh lỗi mới, không lặp', async () => {
  const la = []; const f = e => la.push(e); process.on('unhandledRejection', f);
  for (const gui of [async () => { throw E('mất mạng'); }, () => { throw E('fetch hỏng'); }]) { const { nghe, goi } = trang({ gui }); nghe.error({ error: E('a') }); nghe.error({ get error() { return { get message() { throw E('bẫy'); } }; } }); assert.equal(goi.length, 1); }
  await new Promise(r => setTimeout(r, 30)); process.off('unhandledRejection', f); assert.deepEqual(la, []);
});
test('index.html nạp g/loi.js trước mọi tệp khác, không async', () => { assert.equal(/<script [^>]*>/.exec(doc('index.html'))[0], '<script src="g/loi.js">'); });
