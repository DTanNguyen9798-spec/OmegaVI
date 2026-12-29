// Chat gon trong tung tro (chi DEV, dev/chatbn*.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js');
const MK = 'mat-khau-thu-1';

async function mo(t, tao = taoDev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-')), app = tao({ dir, limits: { register: 1000, login: 1000, loginIp: 1000, loginName: 1000 } });
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }), s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { st: r.status, j: await r.json().catch(() => null) }; }; };
  const quan = async (ten, vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const c = khach(); assert.equal((await c('POST', 'admin/login', { name: ten, pass: MK })).st, 200); return c; };
  const nguoi = async ten => { const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK, w: blank() }); assert.equal(r.st, 200, JSON.stringify(r.j)); c.id = r.j.user.id; return c; };
  return { app, g, khach, quan, nguoi };
}
const gui = (c, tro, nd) => c('POST', 'chat/gui', { tro, nd });
const doc = async (c, tro) => (await c('GET', `chat?tro=${tro}`)).j;

test('mỗi trò một phòng; phải đăng nhập; cắt ký tự điều khiển; chặn dài, rỗng, trò lạ, trò tạm đóng', async t => {
  const m = await mo(t), a = await m.nguoi('Lan_A'), b = await m.nguoi('Tu_B');
  assert.equal((await gui(a, 'tienlen', '  chào\u0000 cả <b>bàn</b>‮  ')).st, 200);
  assert.deepEqual((await doc(b, 'tienlen')).tin.map(x => [x.ten, x.nd, x.toi]), [['Lan_A', 'chào cả <b>bàn</b>', false]]);
  assert.equal((await doc(a, 'tienlen')).tin[0].toi, true);
  assert.deepEqual((await doc(b, 'phom')).tin, []);
  const la = m.khach();
  assert.equal((await gui(la, 'tienlen', 'hi')).st, 401);
  assert.equal((await la('GET', 'chat?tro=tienlen')).st, 401);
  for (const [tro, nd] of [['tienlen', ''], ['tienlen', '   '], ['tienlen', 'x'.repeat(201)], ['khong-co', 'hi'], ['tienlen', 5]]) assert.equal((await gui(a, tro, nd)).st, 400, `${tro} ${nd}`);
  m.app.q("UPDATE config SET json = json_set(json, '$.off', json('[\"phom\"]'))").run();
  assert.equal((await gui(a, 'phom', 'hi')).st, 403);
});

test('giới hạn tần suất, chỉ giữ 50 tin mỗi phòng và trả về 30 tin mới nhất', async t => {
  const m = await mo(t), a = await m.nguoi('Lan_A');
  let i = 0, r; while ((r = await gui(a, 'lieng', 'tin ' + i)).st === 200) i++;
  assert.equal(r.st, 429); assert.equal(i, 8);
  for (let k = 0; k < 60; k++) m.app.q('INSERT INTO tro_chat(tro, pid, nd, at) VALUES(?, ?, ?, ?)').run('phom', a.id, 'cu ' + k, Date.now());
  const b = await m.nguoi('Tu_B'); await gui(b, 'phom', 'moi');
  assert.equal(m.app.q("SELECT COUNT(*) n FROM tro_chat WHERE tro = 'phom'").get().n, 50);
  const d = (await doc(b, 'phom')).tin; assert.equal(d.length, 30); assert.equal(d.at(-1).nd, 'moi');
});

test('khóa tài khoản và bảo trì: không gửi được, tin của người bị khóa bị ẩn', async t => {
  const m = await mo(t), chu = await m.quan('sep'), a = await m.nguoi('Lan_A'), b = await m.nguoi('Tu_B');
  await gui(a, 'tienlen', 'hi');
  assert.equal((await chu('POST', 'admin/player/lock', { id: a.id, locked: true, reason: 'thử chat' })).st, 200);
  assert.equal((await gui(a, 'tienlen', 'hi nữa')).st, 401);
  assert.deepEqual((await doc(b, 'tienlen')).tin, []);
  m.app.mayChu.baoTri = () => 'Đang bảo trì.';
  assert.equal((await gui(b, 'tienlen', 'hi')).st, 403);
});

test('quản trị xóa tin, cấm chat: cần quyền, ghi nhật ký', async t => {
  const m = await mo(t), chu = await m.quan('sep'), ht = await m.quan('nhanvien', 'ketoan'), a = await m.nguoi('Lan_A');
  await gui(a, 'tienlen', 'tin xấu');
  const id = (await doc(a, 'tienlen')).tin[0].id;
  for (const [mt, p, body] of [['GET', 'admin/chatbn'], ['POST', 'admin/chatbn/xoa', { id, reason: 'thử quyền' }], ['POST', 'admin/chatbn/cam', { pid: a.id, phut: 10, reason: 'thử quyền' }]]) {
    assert.equal((await ht(mt, p, body)).st, 403, p); assert.equal((await a(mt, p, body)).st, 401, p);
  }
  assert.equal((await chu('GET', 'admin/chatbn')).j.list[0].nd, 'tin xấu');
  assert.equal((await chu('POST', 'admin/chatbn/xoa', { id })).st, 400, 'phải ghi lý do');
  assert.equal((await chu('POST', 'admin/chatbn/xoa', { id, reason: 'chửi bậy' })).st, 200);
  assert.deepEqual((await doc(a, 'tienlen')).tin, []);
  assert.equal((await chu('POST', 'admin/chatbn/cam', { pid: a.id, phut: 10, reason: 'chửi bậy' })).st, 200);
  assert.equal((await gui(a, 'phom', 'hi')).st, 403);
  assert.ok((await doc(a, 'phom')).cam > Date.now());
  assert.equal((await chu('POST', 'admin/chatbn/cam', { pid: a.id, phut: 0, reason: 'gỡ cấm' })).st, 200);
  assert.equal((await gui(a, 'phom', 'hi')).st, 200);
  const nk = m.app.q("SELECT action, detail FROM audit WHERE action LIKE '%chat%' ORDER BY id").all();
  assert.deepEqual(nk.map(x => x.action), ['Xóa tin chat (DEV)', 'Cấm chat (DEV)', 'Gỡ cấm chat (DEV)']);
  assert.match(nk[0].detail, /Lan_A.*tin xấu.*chửi bậy/s);
});

test('xóa tài khoản (tự xóa hoặc công cụ Dev) thì tin chat và lệnh cấm của người đó mất theo', async t => {
  const m = await mo(t), chu = await m.quan('sep'), a = await m.nguoi('Lan_A'), b = await m.nguoi('Tu_B'), c = await m.nguoi('Hoa_C');
  for (const x of [a, b, c]) assert.equal((await gui(x, 'tienlen', 'số của tôi 0900')).st, 200);
  assert.equal((await chu('POST', 'admin/chatbn/cam', { pid: a.id, phut: 10, reason: 'thử xóa' })).st, 200);
  const dem = id => ['tro_chat', 'tro_chat_cam'].map(b => m.app.q(`SELECT COUNT(*) n FROM ${b} WHERE pid = ?`).get(id).n);
  assert.equal((await a('POST', 'xoataikhoan', { uid: a.id, pass: MK })).st, 200);
  assert.deepEqual(dem(a.id), [0, 0]); assert.deepEqual(dem(b.id), [1, 0]);
  assert.equal((await m.khach()('POST', 'dev/delete', { pid: b.id })).st, 200);
  assert.deepEqual(dem(b.id), [0, 0]); assert.deepEqual(dem(c.id), [1, 0]);
  m.app.q("UPDATE players SET name = 'Hoa_D' WHERE id = ?").run(c.id); // doi ten thuong thi giu tin
  assert.deepEqual(dem(c.id), [1, 0]);
});

test('LIVE không có chat: không có đường API, không phát tệp', async t => {
  const m = await mo(t, create);
  assert.ok(!Object.keys(m.app.routes).some(k => /\/chat/.test(k)));
  for (const p of ['/dev/chatbn-web.js', '/dev/chatbn-quantri.js']) assert.equal((await fetch(m.g + p)).status, 404, p);
  assert.doesNotMatch(await (await fetch(m.g + '/')).text(), /chatbn/);
});
