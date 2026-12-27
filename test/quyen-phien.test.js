// Phien dang nhap: huy, het han, dung nham loai, va khoa hay doi mat khau ngay trong luc may chu dang bam mat khau
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, setAdmin } = require('../server.js');
const MK = 'mat-khau-thu-1';

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qp-')), app = create({ dir, limits: { register: 100 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => {
    const jar = {};
    const goi = async (m, p, b) => {
      const r = await fetch(`${goc}/api/${p}`, { method: m, headers: { cookie: Object.entries(jar).map(x => x.join('=')).join('; '), origin: goc, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) });
      for (const c of r.headers.getSetCookie()) { const [, k, v] = /^(\w+)=([^;]*)/.exec(c); jar[k] = v; }
      return { st: r.status, j: await r.json() };
    };
    return Object.assign(goi, { jar });
  };
  const nguoi = async ten => { const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK }); assert.equal(r.st, 200, JSON.stringify(r.j)); return Object.assign(c, { id: r.j.user.id }); };
  const vao = async (duong, ten) => { const c = khach(), r = await c('POST', duong, { name: ten, pass: MK }); assert.equal(r.st, 200, JSON.stringify(r.j)); return c; };
  const quan = async (ten = 'sep') => { await setAdmin(app, ten, MK); return vao('admin/login', ten); };
  return { app, khach, nguoi, vao, quan };
}
const conVao = async c => (await c('GET', 'state')).j.user?.name ?? null;
const conQuan = async c => (await c('GET', 'admin/config')).st;

test('quản trị đăng xuất: mã phiên cũ gửi lại không dùng được, phiên ở máy khác còn nguyên', async t => {
  const m = await mo(t), a = await m.quan(), b = await m.vao('admin/login', 'sep'), cu = a.jar.ov_quantri;
  assert.equal((await a('POST', 'admin/logout')).st, 200);
  a.jar.ov_quantri = cu;
  assert.equal(await conQuan(a), 401);
  assert.equal(await conQuan(b), 200);
});

test('quản trị: hết hạn tuyệt đối thì vào lại, dù vừa thao tác xong', async t => {
  const m = await mo(t), a = await m.quan();
  m.app.q("UPDATE sessions SET expires = ?, seen = ? WHERE kind = 'a'").run(Date.now() - 1000, Date.now());
  assert.equal(await conQuan(a), 401);
});

test('phiên quản trị đem làm phiên người chơi thì không được, dù trùng số tài khoản', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_dau'), a = await m.quan();
  assert.equal(p.id, m.app.q('SELECT id FROM admins').get().id, 'tiền đề: hai bảng trùng id');
  const gia = m.khach(); gia.jar.ov_choi = a.jar.ov_quantri;
  assert.equal(await conVao(gia), null);
  assert.equal((await gia('PUT', 'save', {})).st, 401);
});

test('đăng nhập lại trên cùng trình duyệt hủy mã phiên cũ, mã lạ cài sẵn không được dùng lại', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_dau'), cu = p.jar.ov_choi;
  assert.equal((await p('POST', 'login', { name: 'nguoi_dau', pass: MK })).st, 200);
  assert.notEqual(p.jar.ov_choi, cu);
  const ke = m.khach(); ke.jar.ov_choi = cu;
  assert.equal(await conVao(ke), null);
  const cai = m.khach(); cai.jar.ov_choi = 'ma-do-ke-xau-chon';
  assert.equal((await cai('POST', 'login', { name: 'nguoi_dau', pass: MK })).st, 200);
  assert.notEqual(cai.jar.ov_choi, 'ma-do-ke-xau-chon');
});

test('khóa người chơi và đặt lại mật khẩu quản trị chỉ đuổi đúng loại phiên', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_dau'), khac = await m.nguoi('nguoi_hai'), a = await m.quan();
  assert.equal((await a('POST', 'admin/player/lock', { id: p.id, locked: true, reason: 'thử khóa' })).st, 200);
  assert.equal(await conVao(p), null); assert.equal(await conVao(khac), 'nguoi_hai'); assert.equal(await conQuan(a), 200, 'quản trị trùng id không bị đuổi');
  // Sai mat khau thi khong cho biet tai khoan dang bi khoa
  const sai = await m.khach()('POST', 'login', { name: 'nguoi_dau', pass: 'sai-mat-khau' }), khong = await m.khach()('POST', 'login', { name: 'khong_co', pass: 'sai-mat-khau' });
  assert.deepEqual([sai.st, sai.j], [khong.st, khong.j]);
  assert.equal((await m.khach()('POST', 'login', { name: 'nguoi_dau', pass: MK })).st, 403);
  assert.equal((await a('POST', 'admin/player/lock', { id: p.id, locked: false, reason: 'thử mở' })).st, 200);
  assert.equal(await conVao(p), null, 'mở khóa không làm sống lại phiên cũ');
  const p2 = await m.vao('login', 'nguoi_dau');
  await setAdmin(m.app, 'sep', 'mat-khau-moi-12');
  assert.equal(await conQuan(a), 401); assert.equal(await conVao(p2), 'nguoi_dau');
});

// fn cua duong dang nhap chay dong bo toi luc cho bam xong, nen sua du lieu ngay sau khi goi la dung khe ho do
function vaoDangDo(app, duong, ten) {
  const cookie = [], c = { body: { name: ten, pass: MK }, ip: '127.0.0.1', req: { headers: {} }, res: { once() {}, off() {}, setHeader: (k, v) => cookie.push(v) } };
  return { kq: app.routes[duong].fn(c), cookie };
}
for (const [ten, sua, st] of [
  ['bị khóa', q => q('UPDATE players SET locked = 1').run(), 403],
  ['bị đổi mật khẩu', q => q('UPDATE players SET hash = randomblob(32)').run(), 401],
]) test(`người chơi ${ten} trong lúc đang đăng nhập thì không được cấp phiên`, async t => {
  const m = await mo(t); await m.nguoi('nguoi_dau'); m.app.q('DELETE FROM sessions').run();
  const v = vaoDangDo(m.app, 'POST /api/login', 'nguoi_dau'); sua(m.app.q);
  await assert.rejects(v.kq, { status: st });
  assert.equal(m.app.q('SELECT COUNT(*) n FROM sessions').get().n, 0); assert.deepEqual(v.cookie, []);
});

test('quản trị bị đặt lại mật khẩu trong lúc đang đăng nhập thì mật khẩu cũ không vào được', async t => {
  const m = await mo(t); await setAdmin(m.app, 'sep', MK);
  const v = vaoDangDo(m.app, 'POST /api/admin/login', 'sep');
  m.app.q('UPDATE admins SET hash = randomblob(32)').run();
  await assert.rejects(v.kq, { status: 401 });
  assert.equal(m.app.q('SELECT COUNT(*) n FROM sessions').get().n, 0); assert.deepEqual(v.cookie, []);
});

test('đuổi hay hạ vai lúc lệnh đổi tỉ lệ, hệ số, pháo còn chờ luồng phụ tính: lệnh không được áp', async t => {
  const m = await mo(t), cfg = () => m.app.q('SELECT json FROM config').get().json, dem = () => m.app.q("SELECT COUNT(*) n FROM audit WHERE admin = 'sep_b' AND action <> 'Đăng nhập'").get().n;
  for (const [duong, doi] of [['tile', { taixiu: 90 }], ['them', { 'hu:taixiu': { bat: true, n: 100000, x: 100 } }], ['phao', { luoi: { gia: 2, bat: 2, nhip: 3, phi: 6000 } }]]) for (const kieu of ['duoi', 'ha', 'giu']) {
    const b = await m.quan('sep_b'), r0 = m.app.routes[`POST /api/admin/qt/${duong}`], goc = r0.fn, truoc = cfg(), n = dem(); m.app.q("UPDATE admins SET vai = 'chu' WHERE name = 'sep_b'").run();
    r0.fn = c => { const cho = goc(c); // da qua cua dau, dang doi luong phu
      if (kieu === 'duoi') m.app.q("DELETE FROM sessions WHERE kind = 'a' AND uid = ?").run(c.admin.id); if (kieu === 'ha') m.app.q("UPDATE admins SET vai = 'hotro' WHERE id = ?").run(c.admin.id); return cho; };
    const r = await b('POST', `admin/qt/${duong}`, { doi, key: require('node:crypto').randomUUID(), reason: 'thử nghiệm', xacnhan: true }); r0.fn = goc;
    assert.equal(r.st, { duoi: 401, ha: 403, giu: 200 }[kieu], `${duong} ${kieu} ${JSON.stringify(r.j)}`); if (kieu !== 'giu') { assert.equal(cfg(), truoc); assert.equal(dem(), n); }
  }
});
