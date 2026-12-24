// "Dau tu cung chung toi": tro mo phong bang chip (dautu.js). Chi ban DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { MAC_DINH } = require('../dautu.js');
const MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID();

async function mo(t, dev = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-')), app = (dev ? taoDev : create)({ dir, limits: { register: 1e5 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; }; return { raw: p => g('GET', p), get: p => g('GET', 'api/' + p), post: (p, b) => g('POST', 'api/' + p, b) }; };
  const nguoi = async (ten, chip) => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: { ...blank(), chip } }); assert.equal(r.status, 200, r.chu);
    if (dev) assert.equal((await c.post('dev/chip', { viec: 'set', pid: r.j.user.id, loai: 'chip', so: chip, key: khoa() })).status, 200); // Dev: đăng ký không mang chip khách
    const id = r.j.user.id, ver = () => app.q('SELECT ver FROM players WHERE id = ?').get(id).ver;
    return Object.assign(c, { id, chip: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip, mua: (goi, key = khoa()) => c.post('dt/mua', { uid: id, ver: ver(), goi, key }), nhan: () => c.post('dt/nhan', { uid: id, ver: ver() }) });
  };
  const quan = async () => { await setAdmin(app, 'quan_ly', MK); const c = khach(); assert.equal((await c.post('admin/login', { name: 'quan_ly', pass: MK })).status, 200); return c; };
  // Lui gio mua de toi han, khong phai cho
  const troi = ms => { app.db.exec('DROP TRIGGER dt_mua_upd'); app.q('UPDATE dt_mua SET at = at - ?').run(ms); app.db.exec("CREATE TRIGGER dt_mua_upd BEFORE UPDATE ON dt_mua BEGIN SELECT RAISE(ABORT, 'so chi them'); END"); };
  return { app, khach, nguoi, quan, troi };
}
const NGAY = 864e5;

test('LIVE: không có đường, không có trang, không hiện mục', async t => {
  const m = await mo(t, false), p = await m.nguoi('nguoi_live', 5000);
  for (const u of ['dautu.html', 'qt-dautu.html', 'dautu-web.js', 'dautu-sanh.js', 'qt-dautu.js', 'dautu.js', 'gioithieu.css']) assert.equal((await p.raw(u)).status, 404, u);
  assert.equal((await p.get('dt')).status, 404); assert.equal((await p.post('dt/mua')).status, 404); assert.equal((await p.get('admin/dt')).status, 404);
  assert.ok(!Object.keys(m.app.routes).some(k => /\/dt\b/.test(k)));
  for (const u of ['index.html', 'admin.html']) assert.ok(!/dautu|Đầu tư/.test((await p.raw(u)).chu), u);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'dt!_%' ESCAPE '!'").get().n, 0);
});

test('DEV: mua trừ đúng giá, trả đúng gói từng kỳ, không trả hai lần, không mua trùng', async t => {
  const m = await mo(t), p = await m.nguoi('nha_dau_tu', 10000), q = await m.quan();
  assert.match((await p.raw('index.html')).chu, /dautu-sanh\.js/);
  assert.match((await p.raw('dautu.html')).chu, /Trò mô phỏng bằng chip, không phải đầu tư thật, không đổi ra tiền\./);
  const k = khoa(), mua = await Promise.all([p.mua('mam', k), p.mua('mam', k), p.mua('mam', k)]);
  assert.ok(mua.every(r => r.status === 200 || r.status === 409), mua.map(r => r.status).join());
  assert.equal(p.chip(), 9000); assert.equal(m.app.q('SELECT COUNT(*) n FROM dt_mua').get().n, 1);
  assert.equal((await p.nhan()).status, 400, 'chưa tới hạn');
  m.troi(NGAY + 1000);
  const n = await Promise.all([p.nhan(), p.nhan(), p.nhan()]);
  assert.equal(n.filter(r => r.status === 200).length, 1); assert.equal(p.chip(), 9340);
  m.troi(10 * NGAY);
  assert.equal((await p.nhan()).j.so, 680); assert.equal(p.chip(), 10020); // tong tra 1020, khong hon
  assert.equal((await p.nhan()).status, 400);
  assert.throws(() => m.app.q('DELETE FROM dt_tra').run(), /chi them/);
  const b = (await q.get('admin/dt')).j.baoCao; assert.deepEqual([b.vao, b.daTra, b.conPhaiTra, b.phinh], [1000, 1020, 0, 20]);
  const { tong } = (await q.get('admin/qt/baocao')).j; assert.deepEqual([tong.nguoi.lech, tong.nguoi.lechSo], [0, 0]);
});

test('giới hạn, tạm dừng, đổi gói không đổi hợp đồng cũ, đẩy đồ thị có nhật ký và không đổi mức trả', async t => {
  const m = await mo(t), p = await m.nguoi('nha_dau_tu', 100000), q = await m.quan();
  assert.equal((await p.mua('mam')).status, 200); assert.equal((await p.mua('mam')).status, 200);
  assert.equal((await p.mua('mam')).status, 400, 'tối đa 2');
  assert.equal((await q.post('admin/dt/goi', { id: 'choi', bat: false })).status, 200);
  assert.equal((await p.mua('choi')).status, 400);
  assert.ok(!(await p.get('dt')).j.goi.some(g => g.id === 'choi'));
  const cau = structuredClone(MAC_DINH); cau.goi[0].moiKy = 400; cau.tranNo = 3000;
  assert.equal((await q.post('admin/dt/cau', { cau })).status, 200);
  assert.equal((await p.mua('choi')).status, 400, 'vượt trần còn phải trả');
  const truoc = (await p.get('dt')).j.do.at(-1);
  assert.equal((await q.post('admin/dt/day', { so: 10 })).status, 200);
  assert.ok((await p.get('dt')).j.do.at(-1) > truoc + 5);
  m.troi(3 * NGAY + 1000); assert.equal((await p.nhan()).j.so, 2040, 'hai hợp đồng Mầm theo mức lúc mua');
  for (const a of ['Đẩy đồ thị đầu tư', 'Tạm dừng gói đầu tư', 'Đổi gói đầu tư mô phỏng']) assert.ok(m.app.q('SELECT 1 FROM audit WHERE action = ?').get(a), a);
  for (const x of [{ gia: 0 }, { moiKy: -1 }, { cuoi: 1e6 }, { ky: 0 }]) { const c = structuredClone(MAC_DINH); Object.assign(c.goi[0], x); assert.equal((await q.post('admin/dt/cau', { cau: c })).status, 400, JSON.stringify(x)); }
  for (const so of [0, 100, 1.5]) assert.equal((await q.post('admin/dt/day', { so })).status, 400);
});

test('đường quản trị đầu tư cần đăng nhập quản trị; không đủ chip thì không mua', async t => {
  const m = await mo(t), p = await m.nguoi('ngheo', 100);
  assert.equal((await p.mua('mam')).status, 400); assert.equal(p.chip(), 100);
  for (const [k, r] of Object.entries(m.app.routes).filter(([k]) => k.includes('/admin/dt'))) {
    assert.equal(r.role, 'admin', k); const [g, d] = k.split(' ');
    for (const c of [m.khach(), p]) assert.equal((await (g === 'GET' ? c.get(d.slice(5)) : c.post(d.slice(5)))).status, 401, k);
  }
});

test('tự khóa cược: không mua gói mới, gói đang có vẫn chạy và nhận được; ví sát trần thì chưa trả, không mất kỳ nào', async t => {
  const m = await mo(t), p = await m.nguoi('nha_dau_tu', 10000), k = khoa();
  assert.equal((await p.mua('mam', k)).status, 200);
  assert.equal((await p.post('gioihan/khoa', { uid: p.id, ngay: 1, dongY: true })).status, 200);
  const r = await p.mua('mam'); assert.equal(r.status, 403, r.chu); assert.match(r.j.error, /tự khóa/); assert.equal(p.chip(), 9000);
  assert.equal((await p.mua('mam', k)).j.trung, true, 'gửi lại lệnh đã mua trước lúc khóa vẫn nhận câu trả lời cũ');
  m.troi(NGAY + 1000); assert.equal((await p.get('dt')).j.hd.length, 1); assert.equal((await p.nhan()).j.so, 340); assert.equal(p.chip(), 9340);
  const dat = so => m.app.tx(() => { m.app.lyDo(p.id, 'chip', so - p.chip(), 'dev'); m.app.q("UPDATE players SET w = json_set(w, '$.chip', ?), ver = ver + 1 WHERE id = ?").run(so, p.id); });
  m.troi(NGAY); dat(Number.MAX_SAFE_INTEGER - 5); const day = await p.nhan(); assert.equal(day.status, 400, day.chu); assert.match(day.j.error, /quá lớn/); assert.equal(p.chip(), Number.MAX_SAFE_INTEGER - 5);
  dat(100); assert.equal((await p.nhan()).j.so, 340); assert.equal(p.chip(), 440);
  dat(5000); m.app.q('UPDATE gh SET khoa = 1').run(); assert.equal((await p.mua('mam')).status, 200, 'hết hạn khóa thì mua lại được');
});
