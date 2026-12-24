const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js');
const PASS = 'mat-khau-thu-1', MOI = 'mat-khau-moi-2', ADMIN = 'quan-tri-thu-123';
async function mo(t, tao = taoDev, o = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-kp-')), app = tao({ dir, ...o });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { // moi khach mot hop cookie
    const ck = {};
    const goi = async (method, p, body, origin = goc) => {
      const r = await fetch(`${goc}/api/${p}`, { method, headers: { origin, cookie: Object.entries(ck).map(x => x.join('=')).join('; '), 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
      for (const s of r.headers.getSetCookie()) { const [k, v] = s.split(';')[0].split('='); ck[k] = v; }
      return { status: r.status, json: await r.json() };
    };
    return { post: (p, b, og) => goi('POST', p, b, og), get: p => goi('GET', p) };
  };
  const tk = async (name = 'nan_nhan') => { const k = khach(), r = await k.post('register', { name, pass: PASS }); assert.equal(r.status, 200); return { k, ma: r.json.maKhoiPhuc, id: r.json.user.id }; };
  const chu = async (ten = 'chu_1') => { await setAdmin(app, ten, ADMIN); const k = khach(); assert.equal((await k.post('admin/login', { name: ten, pass: ADMIN })).status, 200); return k; };
  return { app, goc, khach, tk, chu };
}
const vao = async (k, name, pass) => (await k.post('login', { name, pass })).status;

test('mã khôi phục: cấp lúc đăng ký, chỉ lưu băm, dùng một lần, đăng xuất máy cũ', async t => {
  const { app, khach, tk } = await mo(t), { k, ma, id } = await tk(), la = khach();
  assert.match(ma, /^[A-Z2-7]{5}(-[A-Z2-7]{5}){3}$/);
  assert.ok(!JSON.stringify(app.q('SELECT * FROM kp_ma').all()).includes(ma.replaceAll('-', '')));
  const r = await la.post('kp/dat', { name: 'NAN_NHAN', ma: ma.toLowerCase(), moi: MOI });
  assert.equal(r.status, 200); assert.notEqual(r.json.ma, ma);
  assert.equal((await k.get('kp/toi')).status, 401);
  assert.equal(await vao(la, 'nan_nhan', PASS), 401); assert.equal(await vao(la, 'nan_nhan', MOI), 200);
  assert.equal((await la.post('kp/dat', { name: 'nan_nhan', ma, moi: 'mat-khau-khac-3' })).status, 400);
  assert.equal((await la.post('kp/dat', { name: 'nan_nhan', ma: r.json.ma, moi: 'mat-khau-khac-3' })).status, 200);
  assert.ok(app.q('SELECT 1 FROM audit WHERE action = ? AND detail LIKE ?').get('Đặt lại mật khẩu', `#${id} %`));
});

test('chống lộ tài khoản: tên không có, tên bị khóa, mã sai trả lời y hệt nhau, kể cả khi bị giới hạn', async t => {
  const { app, khach, tk } = await mo(t), { ma, id } = await tk();
  await tk('bi_khoa'); app.q("UPDATE players SET locked = 1 WHERE key = 'bi_khoa'").run();
  for (const [duong, than] of [['kp/dat', { ma: 'A'.repeat(20) }], ['kp/dat-phieu', { phieu: 'A'.repeat(20) }]]) {
    const thu = async name => { const k = khach(), ra = []; for (let i = 0; i < 7; i++) ra.push(await k.post(duong, { name, ...than, moi: MOI })); return ra.map(r => [r.status, r.json.error.replace(/\d+ phút/, 'N phút')]); };
    const co = await thu('nan_nhan');
    assert.deepEqual(co.map(x => x[0]), [400, 400, 400, 400, 400, 429, 429]);
    assert.deepEqual(await thu('khong_co_ai'), co); assert.deepEqual(await thu('bi_khoa'), co);
  }
  // Bi gioi han vi do sai thi ma dung cung khong qua tu dia chi do
  assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma, moi: MOI })).status, 429);
  // Loi ve mat khau moi khong phu thuoc tai khoan
  for (const moi of ['ngan', '12345678']) assert.deepEqual((await khach().post('kp/dat', { name: 'bi_khoa', ma, moi })).json, (await khach().post('kp/dat', { name: 'khong_co_ai', ma, moi })).json);
  for (const name of ['nan_nhan', 'khong_co_ai']) { const r = await khach().post('kp/yeucau', { name, noidung: 'Tôi quên mật khẩu rồi, giúp tôi với' }); assert.equal(r.status, 200); assert.deepEqual(Object.keys(r.json), ['phieu']); }
  assert.equal(app.q('SELECT COUNT(*) n FROM kp_yc WHERE pid = ?').get(id).n, 1);
});

test('tấn công: mã của người khác, trang lạ, dò nhiều tên, mã cũ sau khi đổi mật khẩu', async t => {
  const { khach, tk, goc } = await mo(t), a = await tk(), b = await tk('ke_gian');
  assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma: b.ma, moi: MOI })).status, 400);
  assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma: a.ma, moi: MOI }, 'http://trang-la.example')).status, 403);
  for (const ma of [undefined, 12345, ['x'], { length: 20 }, "' OR 1=1 --"]) assert.equal((await khach().post('kp/dat', { name: 'ke_gian', ma, moi: MOI })).status, 400);
  // Cap lai ma: phai dang nhap va dung mat khau; dung tai khoan minh khong cap duoc cho nguoi khac
  assert.equal((await khach().post('kp/cap', { uid: a.id, pass: PASS })).status, 401);
  assert.equal((await b.k.post('kp/cap', { uid: a.id, pass: PASS })).status, 409);
  assert.equal((await a.k.post('kp/cap', { uid: a.id, pass: 'sai-mat-khau' })).status, 400);
  assert.equal((await a.k.post('matkhau', { uid: a.id, cu: PASS, moi: MOI })).status, 200);
  assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma: a.ma, moi: 'mat-khau-khac-3' })).status, 400);
  const ma = (await a.k.post('kp/cap', { uid: a.id, pass: MOI })).json.ma;
  assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma, moi: 'mat-khau-khac-3' })).status, 200);
  const k = khach(), ra = [];
  for (let i = 0; i < 32; i++) ra.push((await k.post('kp/dat', { name: `ten_${i}`, ma, moi: MOI })).status);
  assert.equal(ra.at(-1), 429, goc);
});

test('yêu cầu hỗ trợ: chỉ Chủ duyệt, người giữ mã phiếu mới dùng được, sau thời gian chờ', async t => {
  const { app, khach, tk, chu } = await mo(t), a = await tk(), qt = await chu(), la = khach();
  const gui = async () => (await la.post('kp/yeucau', { name: 'nan_nhan', noidung: 'Tài khoản tạo hôm nay, hay chơi Keno' })).json.phieu;
  const dat = (phieu, name = 'nan_nhan') => khach().post('kp/dat-phieu', { name, phieu, moi: MOI });
  const phieu = await gui(), id = app.q('SELECT MAX(id) id FROM kp_yc').get().id;
  assert.equal((await dat(phieu)).status, 400); // chua duyet
  assert.equal((await a.k.get('kp/toi')).json.yeuCau.length, 1); // chu tai khoan thay
  assert.equal((await a.k.post('admin/kp/xu', { id, duyet: true, reason: 'tự duyệt' })).status, 401);
  const hotro = await chu('ho_tro'); app.q("UPDATE admins SET vai = 'hotro' WHERE key = 'ho_tro'").run();
  for (const vai of ['hotro', 'quanly', 'ketoan']) {
    app.q("UPDATE admins SET vai = ? WHERE key = 'ho_tro'").run(vai);
    assert.equal((await hotro.get('admin/kp')).status, 403);
    assert.equal((await hotro.post('admin/kp/xu', { id, duyet: true, reason: 'thử quyền' })).status, 403);
  }
  assert.equal((await qt.post('admin/kp/xu', { id, duyet: true })).status, 400); // thieu ly do
  assert.equal((await qt.post('admin/kp/xu', { id, duyet: true, reason: 'đối chiếu khớp' })).status, 200);
  assert.equal((await dat(phieu)).status, 400); // con trong thoi gian cho
  app.q('UPDATE kp_yc SET tu = ? WHERE id = ?').run(Date.now() - 1000, id);
  await tk('ke_gian');
  assert.equal((await dat(phieu, 'ke_gian')).status, 400);
  assert.equal((await dat('A'.repeat(20))).status, 400);
  assert.equal((await dat(phieu)).status, 200);
  assert.equal(await vao(khach(), 'nan_nhan', MOI), 200);
  assert.equal((await dat(phieu)).status, 400); // mot lan
});

test('yêu cầu giả: chủ tài khoản còn hoạt động hoặc hủy thì không dùng được; bị chiếm thì đăng xuất ngay', async t => {
  const { app, khach, tk, chu } = await mo(t, taoDev, { limits: { kpCho: 0 } }), a = await tk(), qt = await chu();
  const gui = async () => { const phieu = (await khach().post('kp/yeucau', { name: 'nan_nhan', noidung: 'Kẻ gian giả làm chủ tài khoản' })).json.phieu; return { phieu, id: app.q('SELECT MAX(id) id FROM kp_yc').get().id }; };
  const xu = (id, o) => qt.post('admin/kp/xu', { id, duyet: true, reason: 'thử nghiệm', ...o });
  const dat = phieu => khach().post('kp/dat-phieu', { name: 'nan_nhan', phieu, moi: MOI });
  let y = await gui(); await xu(y.id);
  app.q('UPDATE players SET seen = ? WHERE id = ?').run(Date.now() + 1000, a.id);
  assert.equal((await dat(y.phieu)).status, 400);
  y = await gui(); await xu(y.id);
  assert.equal((await a.k.post('kp/huy', {})).status, 200);
  assert.equal((await dat(y.phieu)).status, 400);
  y = await gui(); assert.equal((await xu(y.id, { chiem: true })).status, 200);
  assert.equal((await a.k.get('kp/toi')).status, 401);
  assert.equal((await dat(y.phieu)).status, 200);
});

test('phiếu đã duyệt hết hiệu lực khi chủ tài khoản đổi mật khẩu, cấp mã mới, mở phiên mới hay đặt cược Casino Live', async t => {
  const { app, khach, tk, chu } = await mo(t, taoDev, { limits: { kpCho: 0 } }), qt = await chu(), { q } = app;
  const viec = {
    doi_mk: a => a.k.post('matkhau', { uid: a.id, cu: PASS, moi: 'mat-khau-chu-doi' }),
    cap_ma: a => a.k.post('kp/cap', { uid: a.id, pass: PASS }),
    thoat_het: a => a.k.post('thoathet', { uid: a.id }),
    cuoc_live: a => { q("INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra) VALUES(?, 'thu', ?, '{}', 1, 0)").run(Date.now() + 1000, a.id); return { status: 200 }; },
    khong_lam_gi: () => ({ status: 200 }),
  };
  let ip = 0;
  for (const [ten, lam] of Object.entries(viec)) {
    const a = await tk(ten), phieu = 'ABCDE'.repeat(3) + 'AAAA' + 'ABCDE'[ip++]; // ghi thang yeu cau: moi mang chi gui duoc 3 lan mot ngay
    q("INSERT INTO kp_yc(pid, bam, nd, tt, luc) VALUES(?, ?, 'kẻ gian giả làm chủ', 'cho', ?)").run(a.id, require('node:crypto').createHash('sha256').update(phieu).digest('hex'), Date.now());
    assert.equal((await qt.post('admin/kp/xu', { id: q('SELECT MAX(id) id FROM kp_yc').get().id, duyet: true, reason: 'bị lừa' })).status, 200);
    await new Promise(r => setTimeout(r, 5));
    assert.equal((await lam(a)).status, 200, ten);
    const r = await khach().post('kp/dat-phieu', { name: ten, phieu, moi: MOI });
    assert.equal(r.status, ten === 'khong_lam_gi' ? 200 : 400, ten);
  }
});

test('kẻ giữ phiên cũ đổi mật khẩu cùng lúc chủ đặt lại: không bao giờ đè lên được', async t => {
  const { khach, tk } = await mo(t, taoDev, { limits: { register: 100 } });
  for (let i = 0; i < 10; i++) {
    const a = await tk(`dua_${i}`), cho = ms => new Promise(r => setTimeout(r, ms));
    const [ke, chu] = await Promise.all([a.k.post('matkhau', { uid: a.id, cu: PASS, moi: 'mat-khau-ke-gian' }), cho(i * 8).then(() => khach().post('kp/dat', { name: `dua_${i}`, ma: a.ma, moi: MOI }))]);
    assert.ok(ke.status !== 200 || chu.status !== 200, `lần ${i}: cả hai cùng báo xong`);
    if (chu.status === 200) { assert.equal(await vao(khach(), `dua_${i}`, MOI), 200); assert.equal((await a.k.get('kp/toi')).status, 401); }
  }
});

test('xóa tài khoản thì xóa luôn mã khôi phục và mô tả trong yêu cầu', async t => {
  const { app, khach, tk } = await mo(t), a = await tk();
  await khach().post('kp/yeucau', { name: 'nan_nhan', noidung: 'Tôi tên thật là Nguyễn Văn A' });
  assert.equal((await a.k.post('xoataikhoan', { uid: a.id, pass: PASS })).status, 200);
  for (const b of ['kp_ma', 'kp_yc']) assert.equal(app.q(`SELECT COUNT(*) n FROM ${b}`).get().n, 0, b);
});

test('LIVE không có khôi phục mật khẩu', async t => {
  const { goc, khach } = await mo(t, create), k = khach(), r = await k.post('register', { name: 'nguoi_1', pass: PASS });
  assert.equal(r.status, 200); assert.ok(!('maKhoiPhuc' in r.json));
  for (const p of ['kp/dat', 'kp/yeucau', 'kp/dat-phieu', 'kp/cap']) assert.equal((await k.post(p, {})).status, 404);
  for (const p of ['kp/toi', 'admin/kp']) assert.equal((await k.get(p)).status, 404);
  for (const f of ['khoiphuc.html', 'khoiphuc.js', 'khoiphuc-web.js', 'khoiphuc-sanh.js', 'qt-khoiphuc.html', 'qt-khoiphuc.js']) assert.equal((await fetch(`${goc}/${f}`)).status, 404, f);
  assert.doesNotMatch(await (await fetch(goc)).text(), /khoiphuc/);
});
