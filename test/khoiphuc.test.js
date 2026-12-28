const { xoaSau } = require('./win.js');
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
  const { khach, tk, goc } = await mo(t, taoDev, { limits: { kpMang: 30 } }), a = await tk(), b = await tk('ke_gian');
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

test('người khác chuyển khoản, quản trị cộng trừ, giao đơn, hoàn đơn, từ chối rút không làm hỏng phiếu; chính chủ thao tác thì vẫn hỏng', async t => {
  const { app, khach, tk, chu } = await mo(t, taoDev, { limits: { canDuyet: 1e7 } }), a = await tk(), b = await tk('nguoi_khac'), qt = await chu(), { q } = app, ver = id => q('SELECT ver FROM players WHERE id = ?').get(id).ver, seen = id => q('SELECT seen FROM players WHERE id = ?').get(id).seen; let so = 0; const key = () => `khoa-phieu-${++so}`;
  const ok = async p => { const r = await p; assert.equal(r.status, 200, JSON.stringify(r.json)); return r.json; }, ly = { reason: 'thử nghiệm' };
  for (const x of [a, b]) await ok(x.k.post('ch/tuoi', { du18: true }));
  const mua = kichban => ok(a.k.post('ch/mua', { uid: a.id, ver: ver(a.id), goi: 'nho', key: key(), kichban, lan2: true })), rut = () => ok(a.k.post('nr/rut', { uid: a.id, ver: ver(a.id), key: key(), chip: 10000, nh: 0 }));
  const da = (await mua('ok')).don, cho = (await mua('cho')).don; await ok(qt.post('admin/player/adjust', { id: a.id, field: 'chip', amount: 50000, ...ly })); const l = (await rut()).id, l2 = (await rut()).id;
  const phieu = async () => { q('DELETE FROM kp_yc').run(); const y = (await khach().post('kp/yeucau', { name: 'nan_nhan', noidung: 'quên mật khẩu' })).json.phieu, id = q('SELECT MAX(id) id FROM kp_yc').get().id; await ok(qt.post('admin/kp/xu', { id, duyet: true, ...ly })); q('UPDATE kp_yc SET tu = ? WHERE id = ?').run(Date.now() - 1000, id); await new Promise(r => setTimeout(r, 5)); return y; };
  const dat = p => khach().post('kp/dat-phieu', { name: 'nan_nhan', phieu: p, moi: MOI }), cu = q('SELECT salt, hash FROM players WHERE id = ?').get(a.id);
  const y = await phieu(), luc = seen(a.id), dauVer = ver(a.id);
  const ngoai = [() => b.k.post('nr/chuyen', { uid: b.id, key: key(), tk: 1, tien: 1000, nd: 'nan_nhan' }), () => qt.post('admin/player/adjust', { id: a.id, field: 'chip', amount: 5, ...ly }), () => qt.post('admin/qt/chinh', { id: a.id, viec: 'cong', dv: 'chip', so: 5, key: key(), ...ly }), () => qt.post('admin/qt/chuyen', { tu: a.id, den: b.id, dv: 'chip', so: 5, key: key(), ...ly }),
    () => qt.post('admin/ch/cho', { don: cho, duyet: true, ...ly }), () => qt.post('admin/nr/rut', { id: l, duyet: false, ...ly }), () => qt.post('admin/nr/rut', { id: l2, duyet: false, ...ly }), () => qt.post('admin/ch/hoan', { don: da, ly: 'nham', ...ly })];
  for (const f of ngoai) { await ok(f()); assert.equal(seen(a.id), luc, String(f)); }
  assert.equal(ver(a.id), dauVer + ngoai.length - 1, 'ver vẫn tăng để trình duyệt đồng bộ'); // trừ chuyển khoản tên của người khác: vào lệnh chờ xem tay, không đụng ví nạn nhân await ok(dat(y));
  // Chinh chu: chuyen khoan cho minh, huy lenh rut. Mat khau tra ve cu, phien moi
  // chủ tự rút: ghi ví nên đánh dấu seen (chuyển theo tên vào xem tay thì không ghi ví)
  const chinhChu = [() => a.k.post('nr/rut', { uid: a.id, ver: ver(a.id), key: key(), chip: 1000, nh: 0 }), async () => { const id = q('SELECT MAX(id) id FROM nr_rut').get().id; return a.k.post('nr/rut/huy', { uid: a.id, id }); }];
  q('UPDATE players SET salt = ?, hash = ? WHERE id = ?').run(cu.salt, cu.hash, a.id); await ok(a.k.post('login', { name: 'nan_nhan', pass: PASS })); await rut();
  for (const f of chinhChu) { const p = await phieu(), n = seen(a.id); await ok(f()); assert.ok(seen(a.id) > n, String(f)); assert.equal((await dat(p)).status, 400, String(f)); }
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
  for (const b of ['kp_ma', 'kp_yc', 'kp_khoa']) assert.equal(app.q(`SELECT COUNT(*) n FROM ${b}`).get().n, 0, b);
});

// Gui yeu cau cho nan_nhan roi Chu duyet "bi chiem"
async function baoChiem(app, khach, qt, them = {}) {
  const r = await khach().post('kp/yeucau', { name: 'nan_nhan', noidung: 'Có người lấy mất tài khoản của tôi', ...them }), id = app.q('SELECT MAX(id) id FROM kp_yc').get().id;
  assert.equal(r.status, 200);
  assert.equal((await qt.post('admin/kp/xu', { id, duyet: true, chiem: true, reason: 'khách bị chiếm' })).status, 200);
  return { id, phieu: r.json.phieu };
}

test('bị chiếm: mật khẩu cũ và mã khôi phục không dùng được, không hủy được phiếu, tới khi đặt mật khẩu mới bằng phiếu', async t => {
  const { app, khach, tk, chu } = await mo(t, taoDev, { limits: { kpCho: 0 } }), a = await tk(), qt = await chu(), ke = khach();
  assert.equal(await vao(ke, 'nan_nhan', PASS), 200);
  const maKe = (await ke.post('kp/cap', { uid: a.id, pass: PASS })).json.ma; // ke chiem tu cap ma moi
  const y = await baoChiem(app, khach, qt);
  for (const k of [a.k, ke]) assert.equal((await k.get('kp/toi')).status, 401);
  const sai = await khach().post('login', { name: 'nan_nhan', pass: 'sai-mat-khau' }), dung = await ke.post('login', { name: 'nan_nhan', pass: PASS });
  assert.equal(sai.status, 401); assert.doesNotMatch(sai.json.error, /chiếm/); // go sai thi khong noi gi ve viec khoa
  assert.equal(dung.status, 403); assert.match(dung.json.error, /bị chiếm/);
  for (const [p, b] of [['kp/huy', {}], ['kp/cap', { uid: a.id, pass: PASS }], ['matkhau', { uid: a.id, cu: PASS, moi: 'mat-khau-ke-gian' }], ['thoathet', { uid: a.id }], ['xoataikhoan', { uid: a.id, pass: PASS }]]) assert.equal((await ke.post(p, b)).status, 401, p);
  const m = await khach().post('kp/dat', { name: 'nan_nhan', ma: maKe, moi: 'mat-khau-ke-gian' });
  assert.deepEqual([m.status, m.json.error], [400, (await khach().post('kp/dat', { name: 'khong_co_ai', ma: maKe, moi: 'mat-khau-ke-gian' })).json.error]);
  assert.equal(app.q('SELECT tt FROM kp_yc WHERE id = ?').get(y.id).tt, 'duyet');
  // Phieu het han thi van khoa: ke chiem khong ngoi doi duoc
  const { tu } = app.q('SELECT tu FROM kp_yc WHERE id = ?').get(y.id);
  app.q('UPDATE kp_yc SET tu = ? WHERE id = ?').run(tu - 4 * 864e5, y.id);
  assert.equal((await khach().post('kp/dat-phieu', { name: 'nan_nhan', phieu: y.phieu, moi: MOI })).status, 400);
  assert.equal(await vao(ke, 'nan_nhan', PASS), 403);
  app.q('UPDATE kp_yc SET tu = ? WHERE id = ?').run(tu, y.id);
  assert.equal((await khach().post('kp/dat-phieu', { name: 'nan_nhan', phieu: y.phieu, moi: MOI })).status, 200);
  assert.equal(await vao(ke, 'nan_nhan', PASS), 401); assert.equal(await vao(khach(), 'nan_nhan', MOI), 200);
  assert.equal(app.q('SELECT COUNT(*) n FROM kp_khoa').get().n, 0);
});

test('bị chiếm: kẻ đang đổi mật khẩu, đăng nhập hay xóa tài khoản đúng lúc Chủ duyệt cũng không lọt', async t => {
  const { app, khach, tk, chu } = await mo(t, taoDev, { limits: { register: 100, kpCho: 0 } }), qt = await chu();
  for (let i = 0; i < 12; i++) {
    const ten = `dua_${i}`, a = await tk(ten), ke = khach(), viec = [() => a.k.post('matkhau', { uid: a.id, cu: PASS, moi: 'mat-khau-ke-gian' }), () => ke.post('login', { name: ten, pass: PASS }), () => a.k.post('xoataikhoan', { uid: a.id, pass: PASS })][i % 3];
    app.q("INSERT INTO kp_yc(pid, bam, nd, tt, luc) VALUES(?, 'x', 'bị chiếm', 'cho', ?)").run(a.id, Date.now());
    const id = app.q('SELECT MAX(id) id FROM kp_yc').get().id, lam = viec();
    await new Promise(r => setTimeout(r, (i / 3 | 0) * 25));
    const d = await qt.post('admin/kp/xu', { id, duyet: true, chiem: true, reason: 'bị chiếm' }); await lam;
    if (d.status !== 200) continue; // ke lam xong truoc khi duyet: yeu cau da bi huy hay tai khoan da xoa
    for (const k of [a.k, ke]) assert.equal((await k.get('kp/toi')).status, 401, ten);
    assert.equal(app.q('SELECT tt FROM kp_yc WHERE id = ?').get(id).tt, 'duyet', ten); assert.equal(await vao(khach(), ten, PASS), 403, ten);
  }
});

test('báo giả để khóa người khác: gửi yêu cầu không khóa, phiếu phải chờ khi thiếu bằng chứng, chỉ Chủ mở lại', async t => {
  const { app, khach, tk, chu } = await mo(t), a = await tk(), qt = await chu(), q = app.q;
  await khach().post('kp/yeucau', { name: 'nan_nhan', noidung: 'Tài khoản này bị chiếm, khóa giúp tôi' });
  assert.equal((await a.k.get('kp/toi')).status, 200); assert.equal(await vao(khach(), 'nan_nhan', PASS), 200);
  const dat = phieu => khach().post('kp/dat-phieu', { name: 'nan_nhan', phieu, moi: MOI });
  let y = await baoChiem(app, khach, qt); // khong co so dien thoai: khoa nhung phieu van cho
  assert.equal((await dat(y.phieu)).status, 400);
  assert.deepEqual((await qt.get('admin/kp')).json.khoa.map(k => k.pid), [a.id]);
  // Thu hoi phieu khong tu mo khoa; mo lai la lenh rieng, chi Chu, phai co ly do
  const nv = await chu('nhan_vien'), mo1 = (k, o) => k.post('admin/kp/mo', { pid: a.id, reason: 'báo giả', ...o });
  for (const vai of ['hotro', 'quanly', 'ketoan']) { q("UPDATE admins SET vai = ? WHERE key = 'nhan_vien'").run(vai); assert.equal((await mo1(nv)).status, 403); }
  assert.equal((await mo1(khach())).status, 401); assert.equal((await mo1(qt, { reason: '' })).status, 400);
  assert.equal(await vao(khach(), 'nan_nhan', PASS), 403);
  assert.equal((await mo1(qt)).status, 200); assert.equal((await mo1(qt)).status, 404);
  assert.equal(await vao(a.k, 'nan_nhan', PASS), 200);
  q('UPDATE kp_yc SET tu = ? WHERE id = ?').run(Date.now() - 1000, y.id);
  assert.equal((await dat(y.phieu)).status, 400); // phieu cua nguoi bao gia da chet
  assert.ok(q('SELECT 1 FROM audit WHERE action = ?').get('Mở lại mật khẩu cũ'));
  // So dien thoai khop nhung moi luu (ke chiem vua doi so): van phai cho. Luu tu lau thi dung ngay
  const so = '0912345678'; assert.equal((await a.k.post('sdt', { so })).status, 200);
  q('DELETE FROM kp_yc').run(); y = await baoChiem(app, khach, qt, { sdt: so });
  assert.equal((await dat(y.phieu)).status, 400); assert.equal((await mo1(qt)).status, 200);
  q('UPDATE sdt SET at = ? WHERE pid = ?').run(Date.now() - 8 * 864e5, a.id);
  const phieu = 'ABCDE'.repeat(4); // ghi thang: mang nay da het luot gui trong ngay
  q("INSERT INTO kp_yc(pid, bam, nd, sdt, tt, luc) VALUES(?, ?, 'bị chiếm', 1, 'cho', ?)").run(a.id, require('node:crypto').createHash('sha256').update(phieu).digest('hex'), Date.now());
  assert.equal((await qt.post('admin/kp/xu', { id: q('SELECT MAX(id) id FROM kp_yc').get().id, duyet: true, chiem: true, reason: 'đúng số điện thoại' })).status, 200);
  assert.equal((await dat(phieu)).status, 200);
});

test('bị chiếm: số điện thoại kẻ chiếm để lại không được dùng để lấy lại tài khoản ngay, kể cả nhiều ngày sau', async t => {
  const { app, khach, tk, chu } = await mo(t, taoDev, { limits: { kpCho: 0 } }), a = await tk(), qt = await chu(), q = app.q, so = '0912345678', NGAY = 864e5;
  assert.equal((await a.k.post('sdt', { so })).status, 200); q('UPDATE sdt SET at = ?').run(Date.now() - 30 * NGAY); // ke chiem da luu so cua no tu lau
  const y = await baoChiem(app, khach, qt), dat = (phieu, moi) => khach().post('kp/dat-phieu', { name: 'nan_nhan', phieu, moi });
  assert.equal((await dat(y.phieu, MOI)).status, 200);
  await khach().post('kp/yeucau', { name: 'nan_nhan', noidung: 'Kẻ chiếm báo ngược lại', sdt: so });
  const tin = async () => (await qt.get('admin/kp')).json.ds[0];
  q('UPDATE kp_yc SET luc = ? WHERE id = (SELECT MAX(id) FROM kp_yc)').run(Date.now() + 5 * NGAY * 2); // muoi ngay sau
  let r = await tin(); assert.equal(r.sdt, 1); assert.equal(r.sdtTin, false);
  // Chu tai khoan tu luu lai so thi sau 7 ngay tinh nhu thuong
  const k = khach(); assert.equal(await vao(k, 'nan_nhan', MOI), 200); assert.equal((await k.post('sdt', { so })).status, 200);
  r = await tin(); assert.equal(r.sdtTin, true);
});

test('phá: dò sai từ nhiều mạng không chặn được chủ thật dùng mã khôi phục; yêu cầu tên không có không làm đầy hàng chờ', async t => {
  const { app, goc, khach, tk } = await mo(t), { ma } = await tk(), http = require('node:http');
  const tu = (ip, than) => new Promise((ok, loi) => { const r = http.request(`${goc}/api/kp/dat`, { method: 'POST', localAddress: ip, headers: { origin: goc, 'content-type': 'application/json' } }, x => { x.resume(); x.on('end', () => ok(x.statusCode)); }); r.on('error', loi); r.end(JSON.stringify(than)); });
  for (let i = 2; i < 14; i++) assert.deepEqual(await Promise.all(Array.from({ length: 5 }, () => tu(`127.0.0.${i}`, { name: 'nan_nhan', ma: 'A'.repeat(20), moi: MOI }))), [400, 400, 400, 400, 400]);
  assert.equal(await tu('127.0.0.2', { name: 'nan_nhan', ma, moi: MOI }), 429); // moi mang van bi gioi han
  assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma, moi: MOI })).status, 200);
  for (let i = 0; i < 600; i++) app.q("INSERT INTO kp_yc(pid, bam, nd, tt, luc) VALUES(NULL, 'x', 'tên không có thật', 'cho', ?)").run(Date.now());
  assert.equal((await khach().post('kp/yeucau', { name: 'nan_nhan', noidung: 'Tôi mất mật khẩu, giúp tôi với' })).status, 200);
  assert.equal(app.q('SELECT COUNT(*) n FROM kp_yc WHERE pid IS NULL').get().n, 500);
  // Tran cho yeu cau that van con
  const pid = app.q('SELECT id FROM players').get().id;
  for (let i = 0; i < 499; i++) app.q("INSERT INTO kp_yc(pid, bam, nd, tt, luc) VALUES(?, 'x', 'yêu cầu thật', 'cho', ?)").run(pid, Date.now());
  assert.equal((await khach().post('kp/yeucau', { name: 'khong_co_ai', noidung: 'Tôi mất mật khẩu, giúp tôi với' })).status, 503);
});

// ---- LIVE: chi co ma khoi phuc, khong co yeu cau ho tro va so dien thoai. Ca hai che do giu chip ----
async function moLive(t, giuChip, o = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-kpl-'));
  if (giuChip) await require('../chuyenvi.js').chuyen({ dir, bat: true, create, openDb: require('../server.js').openDb, Err: Error, ghiNghi() {}, saoLuu: require('../saoluu.js').saoLuu });
  return mo(t, () => create({ dir, giuChip, limits: { register: 100 }, ...o }));
}
test('LIVE không có yêu cầu hỗ trợ và số điện thoại', async t => {
  const { app, goc, khach } = await mo(t, create), k = khach(), r = await k.post('register', { name: 'nguoi_1', pass: PASS });
  assert.equal(r.status, 200); assert.match(r.json.maKhoiPhuc, /^[A-Z2-7]{5}(-[A-Z2-7]{5}){3}$/);
  for (const p of ['kp/yeucau', 'kp/dat-phieu', 'kp/huy', 'sdt', 'admin/kp/xu', 'admin/kp/mo']) assert.equal((await k.post(p, {})).status, 404, p);
  assert.equal((await k.get('admin/kp')).status, 404); assert.deepEqual(Object.keys((await k.get('kp/toi')).json), ['uid', 'maLuc']);
  for (const f of ['makhoiphuc.js', 'captcha.js', 'khoiphuc.html', 'khoiphuc.js', 'khoiphuc-web.js', 'khoiphuc-sanh.js', 'qt-khoiphuc.html', 'qt-khoiphuc.js']) assert.equal((await fetch(`${goc}/${f}`)).status, 404, f);
  assert.doesNotMatch(await (await fetch(goc)).text(), /khoiphuc/);
  assert.deepEqual(app.q("SELECT name FROM sqlite_master WHERE name LIKE 'kp%' OR name = 'sdt'").all().map(x => x.name), ['kp_ma']);
});
for (const giuChip of [false, true]) {
  const ten = `LIVE ${giuChip ? 'máy chủ' : 'trình duyệt'} giữ chip`;
  test(`${ten}: mã chỉ lưu dạng băm có muối, đặt lại xong thoát mọi phiên, ghi nhật ký, giữ nguyên ví, dùng hai lần không được`, async t => {
    const { app, khach, tk } = await moLive(t, giuChip), { k, ma, id } = await tk(), k2 = khach(), la = khach();
    assert.equal(await vao(k2, 'nan_nhan', PASS), 200);
    const { bam } = app.q('SELECT bam FROM kp_ma WHERE pid = ?').get(id), [kieu, salt, hash] = bam.split('.'), tho = ma.replaceAll('-', '');
    assert.equal(kieu, 'sha'); assert.equal(salt.length, 32); assert.equal(require('node:crypto').createHash('sha256').update(salt + tho).digest('hex'), hash); assert.ok(!bam.includes(tho));
    const vi = app.q('SELECT w FROM players WHERE id = ?').get(id).w, r = await la.post('kp/dat', { name: ' Nan_Nhan ', ma: tho.toLowerCase(), moi: MOI });
    assert.equal(r.status, 200); assert.equal(app.q('SELECT w FROM players WHERE id = ?').get(id).w, vi);
    for (const x of [k, k2]) assert.equal((await x.get('kp/toi')).status, 401);
    assert.equal(app.q("SELECT COUNT(*) n FROM sessions WHERE kind = 'p' AND uid = ?").get(id).n, 0);
    assert.equal(await vao(la, 'nan_nhan', PASS), 401); assert.equal((await la.post('kp/dat', { name: 'nan_nhan', ma, moi: 'mat-khau-khac-3' })).status, 400);
    assert.equal(await vao(la, 'nan_nhan', MOI), 200);
    const nk = app.q("SELECT detail FROM audit WHERE action = 'Đặt lại mật khẩu'").all(); assert.deepEqual(nk.map(x => x.detail), [`#${id} bằng mã khôi phục`]);
    assert.equal(app.kiemNhatKy().hong, null); if (giuChip) { const d = app.soCai.doiChieu(); assert.deepEqual([d.lech, d.dut, d.khongRo], [[], [], []]); }
  });
  test(`${ten}: gửi song song cùng một mã chỉ một lệnh được`, async t => {
    const { app, khach, tk } = await moLive(t, giuChip), { ma } = await tk();
    const r = await Promise.all([1, 2, 3, 4].map(i => khach().post('kp/dat', { name: 'nan_nhan', ma, moi: `mat-khau-song-${i}` })));
    assert.deepEqual(r.map(x => x.status).sort(), [200, 400, 400, 400]);
    const i = r.findIndex(x => x.status === 200) + 1; assert.equal(await vao(khach(), 'nan_nhan', `mat-khau-song-${i}`), 200);
    assert.equal(app.q("SELECT COUNT(*) n FROM audit WHERE action = 'Đặt lại mật khẩu'").get().n, 1);
    // Ma moi tra ve cho lenh thang la ma dang dung duoc
    assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma: r[i - 1].json.ma, moi: MOI })).status, 200);
  });
  test(`${ten}: tài khoản cũ chưa có mã tạo mã sau khi gõ lại mật khẩu; đổi mật khẩu thì mã chết; xóa tài khoản thì xóa mã`, async t => {
    const { app, khach, tk } = await moLive(t, giuChip), { k, id } = await tk(); app.q('DELETE FROM kp_ma').run();
    assert.deepEqual((await k.get('kp/toi')).json, { uid: id, maLuc: null });
    assert.equal((await khach().post('kp/cap', { uid: id, pass: PASS })).status, 401); assert.equal((await k.post('kp/cap', { uid: id + 1, pass: PASS })).status, 409);
    for (const pass of ['sai-mat-khau', undefined, 5]) assert.equal((await k.post('kp/cap', { uid: id, pass })).status, 400);
    const r = await k.post('kp/cap', { uid: id, pass: PASS }); assert.equal(r.status, 200); assert.ok((await k.get('kp/toi')).json.maLuc > 0);
    assert.equal((await k.post('matkhau', { uid: id, cu: PASS, moi: MOI })).status, 200); assert.equal((await k.get('kp/toi')).json.maLuc, null);
    assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma: r.json.ma, moi: 'mat-khau-khac-3' })).status, 400);
    assert.equal((await k.post('kp/cap', { uid: id, pass: MOI })).status, 200);
    assert.equal((await k.post('xoataikhoan', { uid: id, pass: MOI })).status, 200); assert.equal(app.q('SELECT COUNT(*) n FROM kp_ma').get().n, 0);
  });
}
test('LIVE dò mã: tên không có, bị khóa, chưa có mã, mã sai đều trả lời y hệt; giới hạn theo mạng và tên, gửi song song không lách được', async t => {
  const { app, khach, tk } = await moLive(t, false, { limits: { register: 100, kpMang: 30 } }), { ma } = await tk(); await tk('bi_khoa'); app.q("UPDATE players SET locked = 1 WHERE key = 'bi_khoa'").run();
  const c = await tk('chua_ma'); app.q('DELETE FROM kp_ma WHERE pid = ?').run(c.id);
  const thu = async name => (await Promise.all(Array.from({ length: 7 }, () => khach().post('kp/dat', { name, ma: 'A'.repeat(20), moi: MOI })))).map(r => `${r.status} ${r.json.error.replace(/\d+ phút/, 'N phút')}`).sort();
  const co = await thu('nan_nhan'); assert.deepEqual(co.map(x => x.slice(0, 3)), ['400', '400', '400', '400', '400', '429', '429']);
  for (const n of ['khong_co_ai', 'bi_khoa', 'chua_ma']) assert.deepEqual(await thu(n), co, n);
  assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma, moi: MOI })).status, 429);
  // Mat khau moi khong hop le: bao truoc, khong mat luot, khong phu thuoc ten
  for (const moi of ['ngan', '12345678', undefined]) assert.deepEqual(await khach().post('kp/dat', { name: 'nan_nhan', ma, moi }), await khach().post('kp/dat', { name: 'khong_co_ai', ma, moi }));
  // Ca mang co tran rieng du doi ten lien tuc. Tren kia da het 29, ke ca lan bi chan theo ten
  const ra = []; for (let i = 0; i < 12; i++) ra.push((await khach().post('kp/dat', { name: `ten_${i}`, ma, moi: MOI })).status); assert.deepEqual(ra, [400, ...Array(11).fill(429)]);
});
test('LIVE dữ liệu cũ chưa có bảng mã: mở lên tự thêm, mở lại nhiều lần được, bản sao cũ vẫn khôi phục thử được, tài khoản cũ vẫn vào được', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-kpc-')), { openDb } = require('../server.js'), { kiemBanSao } = require('../saoluu.js'); xoaSau(t, dir);
  const cu = await mo(t, () => create({ dir: path.join(dir, 'a') })), { id } = await cu.tk('nguoi_cu'); cu.app.db.exec('DROP TABLE kp_ma'); const sao = path.join(dir, 'cu.db'); cu.app.q('VACUUM INTO ?').run(sao);
  const k = kiemBanSao(openDb, sao, path.join(dir, 'a')); assert.deepEqual([k.ok, k.nguoi, k.nk.hong], ['ok', 1, null]);
  fs.mkdirSync(path.join(dir, 'b')); fs.copyFileSync(sao, path.join(dir, 'b', 'omegavi.db')); fs.copyFileSync(path.join(dir, 'a', 'khoa-bi-mat'), path.join(dir, 'b', 'khoa-bi-mat'));
  for (let i = 0; i < 2; i++) await create({ dir: path.join(dir, 'b') }).close();
  const m = await mo(t, () => create({ dir: path.join(dir, 'b') })), a = m.khach(); assert.equal(await vao(a, 'nguoi_cu', PASS), 200);
  const { ma } = (await a.post('kp/cap', { uid: id, pass: PASS })).json; assert.equal((await m.khach().post('kp/dat', { name: 'nguoi_cu', ma, moi: MOI })).status, 200); assert.equal(await vao(m.khach(), 'nguoi_cu', MOI), 200);
});

test('LIVE: người khác chung mạng gõ sai nhiều lần không chặn được chủ thật dùng mã đúng', async t => {
  const { khach, tk } = await moLive(t, false), { ma } = await tk();
  const r = await Promise.all(Array.from({ length: 45 }, (_, i) => khach().post('kp/dat', { name: `bua_${i}`, ma: 'X', moi: MOI }))); assert.deepEqual([...new Set(r.map(x => x.status))], [400]);
  assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma, moi: MOI })).status, 200);
});
test('LIVE: đặt lại thành công lặp mãi thì dừng ở 5 lần một ngày, không phình nhật ký, mã chưa dùng vẫn còn; tạo mã dừng ở 10 lần', async t => {
  const { app, khach, tk } = await moLive(t, false), a = await tk(), b = await tk('nguoi_khac'); let { ma } = a;
  for (let i = 0; i < 5; i++) { const r = await khach().post('kp/dat', { name: 'nan_nhan', ma, moi: `mat-khau-vong-${i}` }); assert.equal(r.status, 200, `lần ${i + 1}`); ma = r.json.ma; }
  const dong = () => app.q('SELECT * FROM kp_ma WHERE pid = ?').get(a.id), cu = dong();
  for (let i = 0; i < 3; i++) assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma, moi: MOI })).status, 429);
  assert.equal(app.q("SELECT COUNT(*) n FROM audit WHERE action = 'Đặt lại mật khẩu'").get().n, 5); assert.deepEqual(dong(), cu);
  assert.equal((await khach().post('kp/dat', { name: 'nguoi_khac', ma: b.ma, moi: MOI })).status, 200); // tran theo tai khoan
  const k = khach(); assert.equal(await vao(k, 'nan_nhan', 'mat-khau-vong-4'), 200);
  for (let i = 0; i < 10; i++) assert.equal((await k.post('kp/cap', { uid: a.id, pass: 'mat-khau-vong-4' })).status, 200);
  assert.equal((await k.post('kp/cap', { uid: a.id, pass: 'mat-khau-vong-4' })).status, 429);
});
test('dòng mã băm kiểu cũ coi như chưa có mã', async t => {
  const { app, khach, tk } = await moLive(t, false), { k, id, ma } = await tk(), h = app.q('SELECT hash FROM players WHERE id = ?').get(id).hash;
  const C = require('node:crypto'), salt = C.randomBytes(16), dau = C.createHash('sha256').update(h).digest('hex').slice(0, 32), cu = C.scryptSync(ma.replaceAll('-', ''), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
  app.q('UPDATE kp_ma SET bam = ? WHERE pid = ?').run(`${salt.toString('hex')}.${cu.toString('hex')}.${dau}`, id);
  assert.equal((await k.get('kp/toi')).json.maLuc, null); assert.equal((await khach().post('kp/dat', { name: 'nan_nhan', ma, moi: MOI })).status, 400);
});
