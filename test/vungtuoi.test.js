// Chan theo nuoc va hoi ngay sinh (vungtuoi.js, chi DEV)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js'), { xetNgaySinh } = require('../vungtuoi.js');
const MK = 'mat-khau-thu-1';

async function mo(t, o = {}, dev = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vt-')), app = (dev ? taoDev : create)({ dir, limits: { register: 100 }, ...o });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const khach = nuoc => { let ck = ''; return async (m, p, b) => {
    const r = await fetch(`${goc}${p}`, { method: m, headers: { cookie: ck, origin: goc, ...(nuoc && { 'cf-ipcountry': nuoc }), ...(b && { 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) });
    const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; ');
    const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { st: r.status, j, chu };
  }; };
  const quan = async (vai = 'chu', nuoc) => { const ten = 'nv_' + vai; await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(nuoc); assert.equal((await c('POST', '/api/admin/login', { name: ten, pass: MK })).st, 200); return c; };
  return { app, khach, quan };
}
const luu = (c, x) => c('POST', '/api/admin/vungtuoi', { ver: 0, nuoc: [], hoiNgaySinh: false, reason: 'thử', ...x });
const dk = (c, name, x) => c('POST', '/api/register', { name, pass: MK, ...x });
const tuoi = (nam, lechNgay = 0) => { const d = new Date(); d.setFullYear(d.getFullYear() - nam); d.setDate(d.getDate() + lechNgay); return d.toLocaleDateString('sv'); };

test('xét ngày sinh: đúng ngày sinh nhật 18, ngày sai', () => {
  assert.equal(xetNgaySinh('2008-12-26', '2026-12-26'), 'du');
  assert.equal(xetNgaySinh('2008-12-27', '2026-12-26'), 'chua');
  assert.equal(xetNgaySinh('2008-02-29', '2026-02-28'), 'chua');
  for (const v of [undefined, '', 5, '2001-02-30', '1899-12-31', '2027-01-01', '01/01/2000']) assert.equal(xetNgaySinh(v, '2026-12-26'), '', String(v));
});

test('mặc định: không chặn nước nào, không hỏi ngày sinh', async t => {
  const m = await mo(t, { proxy: true }), k = m.khach('VN'), chu = await m.quan();
  assert.equal((await k('GET', '/')).st, 200);
  assert.deepEqual((await k('GET', '/api/vungtuoi')).j, { hoi: false });
  assert.equal((await dk(k, 'nguoi_vn')).st, 200);
  const d = (await chu('GET', '/api/admin/vungtuoi')).j;
  assert.deepEqual([d.nuoc, d.hoiNgaySinh, d.ver], [[], false, 0]);
});

test('chặn nước: chặn người chơi, không bao giờ chặn quản trị; bỏ chặn là vào lại', async t => {
  const m = await mo(t, { proxy: true }), chu = await m.quan('chu', 'VN'), k = m.khach('VN');
  assert.equal((await dk(k, 'nguoi_cu')).st, 200);
  assert.equal((await luu(chu, { nuoc: ['VN'] })).st, 200);
  for (const [mt, p, b] of [['GET', '/'], ['GET', '/index.html'], ['GET', '/toi'], ['POST', '/api/login', { name: 'nguoi_cu', pass: MK }], ['POST', '/api/register', { name: 'nguoi_moi', pass: MK }], ['PUT', '/api/save', {}], ['GET', '/api/nohu']]) assert.equal((await k(mt, p, b)).st, 451, `${mt} ${p}`);
  for (const p of ['/admin.html', '/admin.js', '/qt-vungtuoi.html', '/qt-vungtuoi.js', '/riengtu.html', '/api/state', '/api/admin/me', '/api/admin/overview']) assert.equal((await chu('GET', p)).st, 200, p);
  await m.quan('quanly', 'VN'); // dang nhap quan tri tu nuoc bi chan van duoc
  assert.equal((await chu('GET', '/api/admin/vungtuoi')).j.nuocCuaBan, 'VN');
  for (const n of ['vn', 'US, VN', 'us, vn']) assert.equal((await m.khach(n)('GET', '/')).st, 451, n);
  for (const n of ['US', 'XX', 'xx', 'VN, US', 'VN,', 'VNM', undefined]) assert.equal((await m.khach(n)('GET', '/')).st, 200, String(n));
  assert.equal((await luu(chu, { ver: 1, nuoc: [] })).st, 200);
  assert.equal((await k('GET', '/')).st, 200);
});

test('không bật PROXY thì header nước do khách khai bị bỏ qua', async t => {
  const m = await mo(t), chu = await m.quan('chu', 'VN'), k = m.khach('VN');
  assert.equal((await luu(chu, { nuoc: ['VN'] })).st, 200);
  assert.equal((await k('GET', '/')).st, 200);
  assert.equal((await dk(k, 'nguoi_vn')).st, 200);
  assert.equal((await chu('GET', '/api/admin/vungtuoi')).j.nuocCuaBan, null);
});

test('hỏi ngày sinh: thiếu hay dưới 18 thì không tạo tài khoản, ngày sinh không được lưu', async t => {
  const m = await mo(t), chu = await m.quan(), k = m.khach();
  assert.equal((await luu(chu, { hoiNgaySinh: true })).st, 200);
  assert.deepEqual((await k('GET', '/api/vungtuoi')).j, { hoi: true });
  assert.equal((await dk(k, 'thieu')).st, 400);
  assert.equal((await dk(k, 'sai', { ns: '2000-13-01' })).st, 400);
  assert.equal((await dk(k, 'nho', { ns: tuoi(18, 1) })).st, 403);
  assert.equal(m.app.q('SELECT COUNT(*) n FROM players').get().n, 0);
  const ns = tuoi(30);
  assert.equal((await dk(k, 'du_tuoi', { ns })).st, 200);
  assert.doesNotMatch(JSON.stringify(m.app.q('SELECT name, w FROM players').all()), new RegExp(ns));
  assert.match((await k('GET', '/')).chu, /src="\/vungtuoi-sanh\.js"/);
});

// vungtuoi-sanh.js chay that tren form gia: xem() la mot lan form doi; cau bao khong doi thi khong hoi may chu them
test('sảnh: hỏi hụt hay quản trị bật sau khi mở form thì lần báo lỗi kế tiếp vẫn hiện ô ngày sinh', async () => {
  const chay = async tra => {
    let xem, lan = 0, o = 0; const msg = { textContent: '' }, f = { dataset: {}, elements: { pass: { autocomplete: 'new-password' } }, querySelector: s => s === '.msg' ? msg : { insertAdjacentHTML() { o++; f.elements.ns = {}; } } };
    require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname, '../vungtuoi-sanh.js'), 'utf8'), { document: { getElementById: () => ({ querySelector: () => f }) }, MutationObserver: class { constructor(g) { xem = g; } observe() {} },
      fetch: async () => { const x = tra[Math.min(lan++, tra.length - 1)]; if (x === null) throw new Error('rớt mạng'); return { ok: true, json: async () => ({ hoi: x }) }; } });
    await xem(); await xem(); const dau = [o, lan]; msg.textContent = 'Nhập ngày sinh của bạn để đăng ký.'; await Promise.all([xem(), xem()]); await xem(); return [...dau, o, lan];
  };
  assert.deepEqual(await chay([null, true]), [0, 1, 1, 2]);
  assert.deepEqual(await chay([false, true]), [0, 1, 1, 2]);
  assert.deepEqual(await chay([true]), [1, 1, 1, 1]);
});

test('quyền, kiểm dữ liệu, hai người sửa cùng lúc, nhật ký mỗi lần đổi', async t => {
  const m = await mo(t), chu = await m.quan(), ql = await m.quan('quanly');
  assert.equal((await m.khach()('GET', '/api/admin/vungtuoi')).st, 401);
  assert.equal((await ql('GET', '/api/admin/vungtuoi')).st, 403);
  assert.equal((await luu(ql, { nuoc: ['US'] })).st, 403);
  for (const x of [{ nuoc: ['vn'] }, { nuoc: ['VNM'] }, { nuoc: ['XX'] }, { nuoc: 'VN' }, { hoiNgaySinh: 'co' }, { reason: '' }]) assert.equal((await luu(chu, x)).st, 400, JSON.stringify(x));
  const dem = () => m.app.q("SELECT COUNT(*) n FROM audit WHERE action = 'Đổi chặn nước, hỏi ngày sinh'").get().n;
  assert.equal(dem(), 0);
  assert.equal((await luu(chu, { nuoc: ['US', 'VN', 'US'] })).st, 200);
  assert.equal((await luu(chu, { nuoc: [] })).st, 409);
  assert.equal((await luu(chu, { ver: 1, nuoc: ['VN', 'US'] })).st, 200); // khong doi gi thi khong ghi
  assert.equal(dem(), 1);
  assert.match(m.app.q("SELECT detail FROM audit WHERE action = 'Đổi chặn nước, hỏi ngày sinh'").get().detail, /Sau: chặn nước: US, VN; hỏi ngày sinh: tắt\. Lý do: thử/);
  assert.match((await chu('GET', '/admin.html')).chu, /href="qt-vungtuoi\.html"/);
});

test('LIVE: không có đường, trang hay bảng; header nước không chặn gì', async t => {
  const m = await mo(t, { proxy: true }, false), k = m.khach('VN');
  for (const u of ['/qt-vungtuoi.html', '/qt-vungtuoi.js', '/vungtuoi-sanh.js', '/vungtuoi.js', '/api/vungtuoi']) assert.equal((await k('GET', u)).st, 404, u);
  assert.ok(!Object.keys(m.app.routes).some(r => /vungtuoi/.test(r)));
  assert.doesNotMatch((await k('GET', '/')).chu, /vungtuoi/);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name = 'vung_tuoi'").get().n, 0);
  assert.equal((await dk(k, 'nguoi_vn')).st, 200);
});
