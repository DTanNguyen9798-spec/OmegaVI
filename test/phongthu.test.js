// Phong thu: thu tan cong that tren may chu tam o may nay. Giai thich tung duong: docs/phong-thu.md
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawnSync } = require('node:child_process');
const { create, setAdmin, openDb, blank } = require('../server.js'), { taoDev } = require('../dev.js'), PT = require('../phongthu.js'), { soi } = require('../soi.js');
// Windows: tep co so du lieu vua dong co the con bi giu mot luc. Chi bo qua dung ba ma loi nay va chi o buoc don thu muc tam
const donTam = d => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) { if (!['EPERM', 'EBUSY', 'ENOTEMPTY'].includes(e.code)) throw e; } };
const MK = 'mat-khau-thu-1', tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-')); t.after(() => donTam(d)); return d; };

async function mo(t, o = {}, tao = create) {
  const dir = o.dir ?? fs.mkdtempSync(path.join(os.tmpdir(), 'pt-')), app = tao({ dir, ...o, limits: { register: 1000, ...o.limits } }); let dong = false;
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const tat = async () => { if (!dong) { dong = true; await app.close(); } }; t.after(async () => { await tat(); if (!o.dir) donTam(dir); });
  const port = app.server.address().port, origin = `http${o.https ? 's' : ''}://127.0.0.1:${port}`;
  const raw = (m, p, h = {}, b) => new Promise((ok, no) => { const r = http.request({ host: '127.0.0.1', port, method: m, path: p, headers: { ...(m === 'GET' ? {} : { origin, 'content-type': 'application/json' }), ...h }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ st: s.statusCode, h: s.headers, j: (() => { try { return JSON.parse(d); } catch { return null; } })() })); }); r.on('error', no); r.end(m === 'GET' ? undefined : JSON.stringify(b ?? {})); });
  const khach = (h = {}) => { let ck = ''; return async (m, p, b) => { const r = await raw(m, '/api/' + p, { cookie: ck, ...h }, b), s = (r.h['set-cookie'] || []).map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return r; }; };
  const nguoi = async (name, w) => { const c = khach(), r = await c('POST', 'register', { name, pass: MK, w: { ...blank(), ...w } }); assert.equal(r.st, 200, JSON.stringify(r.j)); return Object.assign(c, { id: r.j.user.id, ver: r.j.ver }); };
  const quan = async (ten, vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const c = khach(), r = await c('POST', 'admin/login', { name: ten, pass: MK }); assert.equal(r.st, 200, JSON.stringify(r.j)); return c; };
  return { app, dir, raw, khach, nguoi, quan, tat, canh: ma => app.q('SELECT * FROM canh_bao WHERE khoa LIKE ?').all(`%|${ma}%`) };
}

test('TOTP đúng mẫu thử của RFC 6238, mã cũ và mã lệch giờ xa bị từ chối', () => {
  const bi = Buffer.from('12345678901234567890');
  for (const [giay, ma] of [[59, '287082'], [1111111109, '081804'], [1234567890, '005924'], [20000000000, '353130']]) assert.equal(PT.maTotp(bi, Math.floor(giay / 30)), ma);
  assert.equal(PT.b32(bi), 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
  const t = 1234567890000, b = PT.buocNay(t);
  assert.equal(PT.khopTotp(bi, PT.maTotp(bi, b), 0, t), b); assert.equal(PT.khopTotp(bi, PT.maTotp(bi, b - 1), 0, t), b - 1);
  assert.equal(PT.khopTotp(bi, PT.maTotp(bi, b), b, t), 0, 'không dùng lại'); assert.equal(PT.khopTotp(bi, PT.maTotp(bi, b - 3), 0, t), 0); for (const x of [null, 123456, '12345', {}, '']) assert.equal(PT.khopTotp(bi, x, 0, t), 0);
});

test('hai lớp: bật, đăng nhập cần mã, không dùng lại mã, chặn dò mã, mã dự phòng một lần, đang bị dò thì không tắt được', async t => {
  const m = await mo(t), a = await m.quan('sep'), may2 = m.khach(); await may2('POST', 'admin/login', { name: 'sep', pass: MK });
  const { ma: khoa, uri } = (await a('POST', 'admin/2lop/tao')).j; assert.match(uri, /^otpauth:\/\/totp\//);
  const bi = Buffer.from([...khoa].map(c => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join('').match(/.{8}/g).map(x => parseInt(x, 2)));
  const ma = (lech = 0) => PT.maTotp(bi, PT.buocNay() + lech);
  assert.equal((await a('POST', 'admin/2lop/bat', { ma: ma(), pass: 'sai-mat-khau-ne' })).st, 400, 'chiếm được phiên mà không có mật khẩu thì không bật được');
  const r = await a('POST', 'admin/2lop/bat', { ma: ma(-1), pass: MK }); assert.equal(r.st, 200, JSON.stringify(r.j)); assert.equal(r.j.du.length, 8);
  assert.equal((await may2('GET', 'admin/overview')).st, 401, 'phiên cũ bị đuổi'); assert.equal((await a('GET', 'admin/overview')).st, 200);
  const db = Buffer.from(m.app.q('SELECT bi FROM admin_2lop').get().bi); assert.ok(!db.includes(bi), 'khóa trong cơ sở dữ liệu đã mã hóa');
  const vao = x => m.khach()('POST', 'admin/login', { name: 'sep', pass: MK, ma: x });
  let k = await vao(); assert.equal(k.st, 401); assert.equal(k.j.can2, true); assert.equal((await m.khach()('POST', 'admin/login', { name: 'sep', pass: 'sai-mat-khau', ma: ma() })).j.can2, undefined, 'sai mật khẩu thì không lộ là có hai lớp');
  const x = ma(); assert.equal((await vao(x)).st, 200); assert.equal((await vao(x)).st, 401, 'mã nghe lén được không dùng lại');
  assert.equal((await vao(r.j.du[0])).st, 200); assert.equal((await vao(r.j.du[0])).st, 401);
  let n = 0; for (let i = 0; i < 12; i++) if ((k = await vao('000000')).st === 401) n++; assert.ok(n <= 8); assert.equal(k.st, 429); assert.equal(m.canh('hai_sai').length, 1);
  assert.equal((await a('POST', 'admin/2lop/tat', { pass: MK, ma: r.j.du[1] })).st, 429, 'đang bị khóa dò thì cũng không tắt được');
});

test('bản HTTPS bắt buộc hai lớp: chưa cài thì chỉ mở được mục Bảo vệ; có HSTS và cookie Secure', async t => {
  const m = await mo(t, { https: true }), a = await m.quan('sep');
  const e = await a('GET', 'admin/overview'); assert.equal(e.st, 403); assert.equal(e.j.cai2, true);
  for (const p of ['admin/qt/chinh', 'admin/pt/vai', 'admin/promo']) assert.equal((await a('POST', p)).st, 403, p);
  const p = (await a('GET', 'admin/pt')).j; assert.equal(p.nguoi, null); assert.equal(p.canhBao, null); assert.equal((await a('POST', 'admin/2lop/tao')).st, 200);
  const h = (await m.raw('GET', '/')).h; assert.match(h['strict-transport-security'], /max-age=\d{8}/); assert.match(h['content-security-policy'], /default-src 'none'; script-src 'self';/); assert.match(h['permissions-policy'], /camera=\(\)/);
  assert.match((await m.khach()('POST', 'login', { name: 'x', pass: 'y' })).h['strict-transport-security'], /max-age/); assert.match((await m.khach()('POST', 'admin/login', { name: 'sep', pass: MK })).h['set-cookie'][0], /HttpOnly; SameSite=Strict; Secure/);
});

test('vai trò: đường không khai thì chỉ Chủ làm được; hạn mức cộng chip; luôn còn một Chủ', async t => {
  const m = await mo(t, { limits: { hanMuc: 1000, baoChinh: 5000 } }), p = await m.nguoi('khach_a'), chu = await m.quan('sep'), ql = await m.quan('quanly1', 'quanly'), kt = await m.quan('ketoan1', 'ketoan'), ht = await m.quan('hotro1', 'hotro');
  const CHI_CHU = ['POST /api/admin/qt/tile', 'POST /api/admin/qt/them', 'POST /api/admin/pt/vai', 'POST /api/admin/pt/duoi', 'POST /api/admin/pt/tao', 'POST /api/admin/qt/may/tao', 'POST /api/admin/qt/may/cai', 'POST /api/admin/qt/lech'];
  for (const k of CHI_CHU) { const [g, d] = k.split(' '); for (const c of [ql, kt, ht]) assert.equal((await c(g, d.slice(5))).st, 403, k); assert.notEqual((await chu(g, d.slice(5))).st, 403, k); }
  for (const k of Object.keys(m.app.routes).filter(k => m.app.routes[k].role === 'admin')) for (const v of ['ketoan', 'hotro']) if (/chinh|chuyen|adjust|promo|game|feature|tile|them|may\/|pt\/|mon$/.test(k) && k.startsWith('POST')) assert.equal(PT.duocLam(v, k), false, `${v} ${k}`);
  for (const v of ['quanly', 'ketoan', 'hotro', 'la', undefined]) assert.equal(PT.duocLam(v, 'POST /api/admin/duong-moi'), false); assert.equal(PT.duocLam('hotro', 'GET /api/admin/config'), false, 'config có mã quà');
  const chinh = (c, so, i, viec = 'cong') => c('POST', 'admin/qt/chinh', { id: p.id, viec, dv: 'chip', so, reason: 'thử hạn mức', key: `khoa-thu-${i}` }), chip = async () => (await p('GET', 'state')).j.w.chip;
  assert.equal((await chinh(ql, 900, 1)).st, 200); assert.equal((await chinh(ql, 900, 1)).j.trung, true, 'gửi lại không tính hạn mức hai lần');
  assert.equal((await chinh(ql, 200, 2)).st, 403); assert.equal(await chip(), 900, 'quá hạn mức thì không cộng đồng nào'); assert.equal((await chinh(ql, 5000, 3, 'dat')).st, 403);
  assert.equal((await ql('POST', 'admin/player/adjust', { id: p.id, field: 'chip', amount: 101, reason: 'lách' })).st, 403, 'đường cũ cũng tính vào hạn mức');
  assert.equal((await chinh(chu, 6000, 4)).st, 200); assert.equal(m.canh('chinh_lon').length, 1);
  assert.equal((await chu('POST', 'admin/pt/vai', { ten: 'sep', vai: 'hotro', reason: 'thử' })).st, 400, 'chủ cuối cùng');
  assert.equal((await chu('POST', 'admin/pt/vai', { ten: 'ketoan1', vai: 'quanly', reason: 'lên chức' })).st, 200); assert.equal((await kt('GET', 'admin/config')).st, 200, 'đổi có hiệu lực ngay');
  assert.equal((await ht('GET', 'admin/pt')).j.canhBao, null); assert.equal((await ht('POST', 'admin/pt/xem', { id: 1 })).st, 403);
  assert.equal((await chu('POST', 'admin/pt/duoi', { ten: 'hotro1', reason: 'nghỉ việc' })).st, 200); assert.equal((await ht('GET', 'admin/overview')).st, 401);
});

test('phiên: quản trị bỏ quên thì hết, người chơi đổi mật khẩu thì máy khác bị đuổi, tối đa 10 phiên', async t => {
  const m = await mo(t, { limits: { phienChoi: 3 } }), a = await m.quan('sep'), p = await m.nguoi('khach_a'), vao = async (pass = MK) => { const c = m.khach(); c.r = await c('POST', 'login', { name: 'khach_a', pass }); return c; };
  m.app.q("UPDATE sessions SET seen = ? WHERE kind = 'a'").run(Date.now() - 50 * 60000); assert.equal((await a('GET', 'admin/overview')).st, 200);
  m.app.q("UPDATE sessions SET seen = ? WHERE kind = 'a'").run(Date.now() - 61 * 60000); assert.equal((await a('GET', 'admin/overview')).st, 401);
  const b = await vao(), doi = (c, x) => c('POST', 'matkhau', { uid: p.id, ...x });
  assert.equal((await doi(p, { cu: 'sai-mat-khau', moi: 'mot-cau-moi-dai' })).st, 400); assert.equal((await doi(p, { cu: MK, moi: '12345678' })).st, 400); assert.equal((await doi(p, { cu: MK, moi: MK })).st, 400);
  assert.equal((await doi(m.khach(), { cu: MK, moi: 'mot-cau-moi-dai' })).st, 401); assert.equal((await p('POST', 'matkhau', { uid: 999, cu: MK, moi: 'mot-cau-moi-dai' })).st, 409);
  assert.equal((await doi(p, { cu: MK, moi: 'mot-cau-moi-dai' })).st, 200);
  assert.ok((await p('GET', 'state')).j.user); assert.equal((await b('GET', 'state')).j.user, null); assert.equal((await vao()).r.st, 401); assert.equal((await vao('mot-cau-moi-dai')).r.st, 200);
  for (let i = 0; i < 4; i++) await vao('mot-cau-moi-dai'); assert.equal(m.app.q("SELECT COUNT(*) n FROM sessions WHERE kind = 'p'").get().n, 3);
  const c = await vao('mot-cau-moi-dai'), d = await vao('mot-cau-moi-dai'); assert.equal((await c('POST', 'thoathet', { uid: p.id })).st, 200); assert.ok((await c('GET', 'state')).j.user); assert.equal((await d('GET', 'state')).j.user, null);
  const e = await m.nguoi('khach_do'); let n = 0, k; for (let i = 0; i < 8; i++) if ((k = await e('POST', 'matkhau', { uid: e.id, cu: 'doan-thu-' + i, moi: 'mot-cau-moi-dai' })).st === 400) n++; assert.equal(n, 5); assert.equal(k.st, 429);
});

test('xóa tài khoản: cần mật khẩu, bỏ tên và số điện thoại, sổ vẫn khớp, không vào lại được', async t => {
  const m = await mo(t, {}, taoDev), p = await m.nguoi('khach_xoa');
  for (const [loai, so] of [['chip', 600], ['diem', 20]]) await p('POST', 'dev/chip', { viec: 'credit', pid: p.id, loai, so, key: 'nap-thu-' + loai });
  p.ver = (await p('GET', 'state')).j.ver; const van = await p('POST', 'choi', { uid: p.id, ver: p.ver, ma: 'van-dang-do-de-xoa-1', tro: 'caothap', cuoc: { viec: 'mo', muc: 100 } }); assert.equal(van.st, 200); p.ver = van.j.ver; // ván dở giữ 100 chip
  await p('POST', 'sdt', { so: '0912345678' }); assert.equal((await p('POST', 'xoataikhoan', { uid: p.id, pass: 'sai-mat-khau' })).st, 400);
  assert.equal((await p('POST', 'live/nap', { uid: p.id, ver: p.ver, so: 100 })).st, 200); assert.equal((await p('POST', 'xoataikhoan', { uid: p.id, pass: MK })).st, 400, 'còn chip ở bàn Live');
  await p('POST', 'live/rut', { uid: p.id, ver: p.ver + 1 }); const r = await p('POST', 'xoataikhoan', { uid: p.id, pass: MK }); assert.equal(r.st, 200, JSON.stringify(r.j));
  assert.equal((await p('GET', 'state')).j.user, null); assert.equal((await m.khach()('POST', 'login', { name: 'khach_xoa', pass: MK })).st, 401);
  const x = m.app.q('SELECT * FROM players WHERE id = ?').get(p.id); assert.equal(x.name, `da_xoa_${p.id}`); assert.equal(x.locked, 1); assert.equal(JSON.parse(x.w).chip, 0); assert.equal(m.app.q('SELECT COUNT(*) n FROM sdt').get().n, 0);
  const s = m.app.q('SELECT * FROM so_du WHERE pid = ?').get(p.id); assert.equal(s.chip + s.cho + s.live - s.so_chip, 0); assert.equal(s.diem - s.so_diem, 0); const sc = m.app.soCai.doiChieu(); assert.deepEqual([sc.lech, sc.khongRo], [[], []]);
  assert.ok((await m.nguoi('khach_xoa')).id !== p.id, 'tên dùng lại được, là tài khoản khác');
});

test('nhật ký nối chuỗi: sửa, xóa giữa, chèn thẳng vào cơ sở dữ liệu đều bị phát hiện', async t => {
  const dir = tam(t), s = openDb(dir); for (let i = 0; i < 5; i++) s.audit('sep', 'Việc ' + i, 'x'); s.db.close();
  const thu = (sql) => { const d2 = fs.mkdtempSync(path.join(dir, 'c')); for (const f of ['omegavi.db', PT.TEP_KHOA]) fs.copyFileSync(path.join(dir, f), path.join(d2, f)); const x = openDb(d2); if (sql) x.db.exec(sql); const k = x.kiemNhatKy(); x.db.close(); return k; };
  assert.deepEqual([thu().hong, thu().so], [null, 5]); assert.match(thu().cuoi, /^[0-9a-f]{16}$/); const bo = 'DROP TRIGGER audit_upd; DROP TRIGGER audit_del; DROP TRIGGER audit_bam_del;';
  assert.equal(thu(`${bo} UPDATE audit SET detail = 'y' WHERE id = 3`).hong, 3); assert.equal(thu(`${bo} DELETE FROM audit WHERE id = 2`).hong, 3); assert.equal(thu(`${bo} DELETE FROM audit WHERE id = 5`).hong, 5);
  assert.equal(thu("INSERT INTO audit(at, admin, action, detail) VALUES(1, 'x', 'y', 'z')").hong, 6);
  assert.notEqual(thu(`${bo} DELETE FROM audit WHERE id = 5; DELETE FROM audit_bam WHERE id = 5`).cuoi, thu().cuoi, 'cắt đoạn cuối: chỉ thấy khi so dấu cuối đã chép ra ngoài');
  assert.throws(() => { const x = openDb(dir); try { x.db.exec('DELETE FROM audit_bam'); } finally { x.db.close(); } }, /chi them/);
  fs.writeFileSync(path.join(dir, PT.TEP_KHOA), 'hỏng'); assert.throws(() => openDb(dir), /bị hỏng/);
});

test('cơ sở dữ liệu cũ: nhật ký có sẵn được nối, quản trị có sẵn là Chủ, phiên cũ vẫn dùng được', async t => {
  const dir = tam(t), s = openDb(dir); s.audit('a', 'b', 'c'); await setAdmin(s, 'sep', MK);
  s.db.exec('DROP TABLE audit_bam; ALTER TABLE sessions DROP COLUMN seen; ALTER TABLE sessions DROP COLUMN ip'); s.db.close(); fs.rmSync(path.join(dir, PT.TEP_KHOA));
  const m = await mo(t, { dir }); assert.deepEqual([m.app.kiemNhatKy().hong, m.app.kiemNhatKy().so], [null, 2]); assert.equal(m.app.q('SELECT vai FROM admins').get().vai, 'chu');
  const c = m.khach(); assert.equal((await c('POST', 'admin/login', { name: 'sep', pass: MK })).st, 200); m.app.q('UPDATE sessions SET seen = NULL').run(); assert.equal((await c('GET', 'admin/overview')).st, 200); await m.tat();
});

test('giới hạn tần suất: theo người, theo mạng (IPv6 gộp /64), hàng đợi băm mật khẩu', async t => {
  const m = await mo(t, { limits: { nguoi: 5, ip: 40 } }), p = await m.nguoi('khach_a'), st = [];
  for (let i = 0; i < 8; i++) st.push((await p('GET', 'doithuong')).st); assert.deepEqual(st, [200, 200, 200, 200, 200, 429, 429, 429]);
  let k; for (let i = 0; i < 45; i++) k = await m.khach()('GET', 'state'); assert.equal(k.st, 429); assert.equal((await m.raw('GET', '/')).st, 200, 'trang vẫn mở');
  assert.equal(PT.mang('2001:db8:1:2:3:4:5:6'), '2001:db8:1:2::/64'); assert.equal(PT.mang('2001:db8:1:2::9'), '2001:db8:1:2::/64'); assert.equal(PT.mang('2001:0db8:1:2:ffff::'), '2001:db8:1:2::/64'); assert.equal(PT.mang('::1'), '0:0:0:0::/64'); assert.notEqual(PT.mang('2001:db8:1:3::9'), PT.mang('2001:db8:1:2::9')); assert.equal(PT.mang('1.2.3.4'), '1.2.3.4');
  const h = await mo(t, { limits: { loginIp: 1e4, loginName: 1e4, login: 1e4 } }), l = await Promise.all(Array.from({ length: 150 }, () => h.khach()('POST', 'login', { name: 'ai_do', pass: 'sai-mat-khau' }))), d = n => l.filter(x => x.st === n).length;
  assert.ok(d(503) > 0 && d(401) >= 64, `${d(401)} băm, ${d(503)} từ chối`); assert.equal(d(401) + d(503), 150); assert.equal((await h.khach()('POST', 'login', { name: 'ai_do', pass: 'sai-mat-khau' })).st, 401, 'hết đợt thì chạy lại bình thường');
});

test('đăng ký: chặn tên giả nhân viên và mật khẩu dễ đoán', async t => {
  const m = await mo(t), dk = (name, pass = MK) => m.khach()('POST', 'register', { name, pass });
  for (const n of ['admin', 'Quản_Trị_Viên', 'ho_tro_24h', 'CSKH01', 'OmegaVI_team', 'daxoa_1']) assert.equal((await dk(n)).st, 400, n); for (const n of ['hoang_an', 'quan_ngoc', 'hoa_sen']) assert.equal((await dk(n)).st, 200, n);
  for (const p of ['12345678', 'PASSWORD', 'aaaaaaaaaa', 'khach_thu_1']) assert.equal((await dk('khach_thu_1', p)).st, 400, p);
});

test('cảnh báo: dò mật khẩu quản trị, địa chỉ lạ, tài khoản ảo hàng loạt, thắng bất thường, nhật ký đứt, thiếu PROXY=1', async t => {
  const m = await mo(t, { proxy: true, limits: { baoDangKy: 3, baoThang: 1000, baoSai: 6 } }), tu = ip => m.khach({ 'x-forwarded-for': ip }); await setAdmin(m.app, 'sep', MK);
  const a = tu('203.0.113.1'); await a('POST', 'admin/login', { name: 'sep', pass: MK }); assert.equal(m.canh('ip_moi').length, 0); await tu('203.0.113.2')('POST', 'admin/login', { name: 'sep', pass: MK }); assert.equal(m.canh('ip_moi').length, 1);
  for (let i = 0; i < 6; i++) await tu(`198.51.100.${i}`)('POST', 'admin/login', { name: 'sep', pass: 'sai-mat-khau' }); assert.equal(m.canh('do_qt').length, 1); assert.equal(m.canh('do_mat_khau').length, 1);
  for (let i = 0; i < 4; i++) await tu('192.0.2.7')('POST', 'register', { name: 'ao_so_' + i, pass: MK }); assert.equal(m.canh('dang_ky').length, 1);
  const id = m.app.q('SELECT id FROM players LIMIT 1').get().id; m.app.q("INSERT INTO tro_nguoi VALUES(?, ?, 'taixiu', 100, 5000, 1)").run(id, new Date().toLocaleDateString('sv')); m.app.pt.quet(); m.app.pt.quet(); assert.equal(m.canh('thang').length, 1); assert.equal(m.canh('nhat_ky').length, 0);
  m.app.db.exec("INSERT INTO audit(at, admin, action, detail) VALUES(1, 'x', 'y', 'z')"); const s = new Date().toLocaleDateString('sv'); assert.ok(m.app.kiemNhatKy().hong, s);
  const { canhBao, nhatKy } = (await a('GET', 'admin/pt')).j; assert.ok(canhBao.length >= 5); assert.ok(nhatKy.hong); assert.equal((await a('POST', 'admin/pt/xem', { id: canhBao[0].id })).st, 200); assert.equal(m.app.q('SELECT xem FROM canh_bao WHERE id = ?').get(canhBao[0].id).xem, 'sep');
  const n = await mo(t); await n.raw('GET', '/api/state', { 'x-forwarded-for': '203.0.113.9' }); assert.equal(n.canh('proxy').length, 1);
});

test('DEV: từ chối yêu cầu qua đường hầm hay proxy, và không cho nghe ở địa chỉ ngoài máy', async t => {
  const m = await mo(t, {}, taoDev); assert.equal((await m.raw('GET', '/api/dev/trang')).st, 200);
  for (const k of ['x-forwarded-for', 'cf-connecting-ip', 'forwarded', 'x-real-ip', 'x-forwarded-host', 'via']) for (const p of ['/', '/dev', '/api/dev/trang', '/admin.html']) assert.equal((await m.raw('GET', p, { host: 'localhost', [k]: '203.0.113.9' })).st, 403, `${k} ${p}`);
  const d = taoDev({ dir: tam(t) }), e = await new Promise(r => { d.server.on('error', r); d.server.listen(0, '0.0.0.0'); }); assert.match(e.message, /chỉ được nghe trên máy này/); assert.equal(d.server.listening, false); await d.close().catch(() => {});
  const r = spawnSync(process.execPath, [path.join(__dirname, '../dev.js')], { encoding: 'utf8', timeout: 8000, env: { ...process.env, DEV_DATA: tam(t), PORT: '0', PROXY: '1' } }); assert.equal(r.status, 1);
});

test('LIVE: gắn dấu "dev" vào ván dở không qua mặt được bộ soi', () => {
  const g = { bet: 100, pot: 100, n: 0, c: [[5, 0]] }, w = x => ({ ...blank(), chip: 900, ...x }), cu = w({ live: { caothap: g } }), moi = w({ live: { caothap: { ...g, bet: 5000, dev: 1 } } });
  assert.ok(soi(cu, moi).some(x => x.ma === 'van_do')); assert.ok(!soi(cu, moi, { dev: true }).some(x => x.ma === 'van_do'));
});

test('dòng lệnh: sao lưu, thử khôi phục, kiểm nhật ký, vai trò, tắt hai lớp', async t => {
  const dir = tam(t), chay = (...a) => spawnSync(process.execPath, ['--no-warnings', path.join(__dirname, '../server.js'), ...a], { encoding: 'utf8', input: MK + '\n', env: { ...process.env, OMEGAVI_DATA: dir } });
  assert.equal(chay('--tao-admin', 'sep').status, 0); assert.equal(chay('--sao-luu').status, 0); const f = path.join(dir, 'sao-luu', fs.readdirSync(path.join(dir, 'sao-luu'))[0]);
  let r = chay('--thu-khoi-phuc', f); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /Tệp lành.*Nhật ký 1 dòng, liền mạch/);
  const hong = path.join(dir, 'hong.db'); fs.writeFileSync(hong, 'không phải cơ sở dữ liệu, chỉ là chữ '.repeat(50)); assert.equal(chay('--thu-khoi-phuc', hong).status, 1);
  r = chay('--kiem-nhat-ky'); assert.equal(r.status, 0); assert.match(r.stdout, /Dấu cuối: [0-9a-f]{16}/);
  r = chay('--vai-tro', 'sep', 'hotro', '--ha-chu-cuoi'); assert.equal(r.status, 0, r.stderr); assert.equal(chay('--vai-tro', 'sep', 'vua').status, 1); assert.equal(chay('--tat-2lop', 'ai_do').status, 1); assert.equal(chay('--tat-2lop', 'sep').status, 0);
  const s = openDb(dir); assert.equal(s.q('SELECT vai FROM admins').get().vai, 'hotro'); assert.equal(s.kiemNhatKy().hong, null); s.db.close();
});

test('thêm quản trị trên trang: chỉ Chủ, phải gõ lại mật khẩu, không đè tài khoản đã có', async t => {
  const m = await mo(t), chu = await m.quan('sep'), ql = await m.quan('quanly1', 'quanly');
  const tao = (c, o) => c('POST', 'admin/pt/tao', { ten: 'phuta', pass: 'cau-mat-khau-dai-9', vai: 'quanly', cua: MK, ...o });
  assert.equal((await tao(ql)).st, 403);
  assert.equal((await tao(m.khach())).st, 401);
  assert.equal((await tao(chu, { cua: 'sai-mat-khau-ne' })).st, 400);
  assert.equal((await tao(chu, { vai: 'vua' })).st, 400);
  assert.equal((await tao(chu, { pass: 'ngan' })).st, 400);
  assert.equal((await tao(chu, { ten: 'SEP' })).st, 409);
  assert.equal(m.app.q('SELECT COUNT(*) n FROM admins').get().n, 2);
  assert.equal((await tao(chu)).st, 200);
  assert.equal((await tao(chu)).st, 409);
  const moi = await m.khach()('POST', 'admin/login', { name: 'phuta', pass: 'cau-mat-khau-dai-9' }); assert.equal(moi.st, 200); assert.equal(moi.j.vai, 'quanly');
  assert.equal((await m.khach()('POST', 'admin/login', { name: 'sep', pass: MK })).st, 200);
  assert.equal(m.app.q("SELECT detail FROM audit WHERE action = 'Tạo quản trị' ORDER BY id DESC LIMIT 1").get().detail, 'phuta');
  assert.equal(m.canh('tao_qt:phuta').length, 1);
});

test('thêm quản trị: đã bật hai lớp thì thiếu mã là không tạo được', async t => {
  const m = await mo(t), a = await m.quan('sep');
  const { ma: khoa } = (await a('POST', 'admin/2lop/tao')).j;
  const bi = Buffer.from([...khoa].map(c => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join('').match(/.{8}/g).map(x => parseInt(x, 2)));
  const du = (await a('POST', 'admin/2lop/bat', { ma: PT.maTotp(bi, PT.buocNay() - 1), pass: MK })).j.du;
  const o = { ten: 'phuta', pass: 'cau-mat-khau-dai-9', vai: 'chu', cua: MK };
  assert.equal((await a('POST', 'admin/pt/tao', o)).st, 401);
  assert.equal(m.app.q('SELECT COUNT(*) n FROM admins').get().n, 1);
  assert.equal((await a('POST', 'admin/pt/tao', { ...o, ma: du[0] })).st, 200);
});

test('thêm quản trị: đổi mật khẩu cùng lúc thì phiên cũ không tạo được tài khoản', async t => {
  const m = await mo(t), a = await m.quan('sep'), cu = m.khach(); await cu('POST', 'admin/login', { name: 'sep', pass: MK });
  const [doi, tao] = await Promise.all([a('POST', 'admin/matkhau', { cu: MK, moi: 'cau-mat-khau-moi-7' }), cu('POST', 'admin/pt/tao', { ten: 'phuta', pass: 'cau-mat-khau-dai-9', vai: 'chu', cua: MK })]);
  assert.equal(doi.st, 200);
  // Tao xong truoc khi doi mat khau xong thi la lenh hop le cua phien con song; xong sau thi phai bi tu choi
  const l = m.app.q("SELECT action FROM audit WHERE action IN ('Đổi mật khẩu', 'Tạo quản trị') ORDER BY id").all().map(x => x.action);
  assert.ok(!l.slice(l.indexOf('Đổi mật khẩu') + 1).includes('Tạo quản trị'), `tạo quản trị sau khi đổi mật khẩu (trả ${tao.st})`);
});

test('sau proxy: IPv4 viết dạng ::ffff:1.2.3.4 vẫn là từng mạng riêng', async t => {
  const m = await mo(t, { proxy: true, limits: { sucKhoe: 1 } }), goi = async ip => (await fetch(`http://127.0.0.1:${m.app.server.address().port}/api/suckhoe`, { headers: { 'x-forwarded-for': ip } })).status;
  assert.deepEqual([await goi('::ffff:10.0.0.1'), await goi('::FFFF:10.0.0.2'), await goi('10.0.0.1'), await goi('2001:db8::1')], [200, 200, 429, 200]);
  assert.deepEqual([await goi('10.0.0.9:5000'), await goi('10.0.0.9:5001'), await goi('[2001:db8:9::1]:443'), await goi('2001:db8:9::2')], [200, 429, 200, 429], 'kèm cổng vẫn là một mạng');
});

test('kẻ có hàng vạn mạng gọi đường công khai không đẩy được bộ đếm đăng nhập sai ra', async t => {
  const m = await mo(t, { proxy: true }), sai = () => fetch(`${goc}/api/login`, { method: 'POST', headers: { origin: goc, 'content-type': 'application/json', 'x-forwarded-for': '5.5.5.5' }, body: '{"name":"ai_do","pass":"sai-mat-khau"}' }).then(r => r.status), goc = `http://127.0.0.1:${m.app.server.address().port}`;
  const ds = []; for (let i = 0; i < 6; i++) ds.push(await sai()); assert.deepEqual(ds, [401, 401, 401, 401, 401, 429]);
  let xong = 0; const ip = i => `2001:db8:1:${i.toString(16)}::1`, res = { setHeader() {}, writeHead() {}, end() { xong++; } }, loi = m.app.routes['POST /api/loi'].fn, dk = m.app.routes['POST /api/register'].fn; await m.nguoi('da_co'); let trung = 0;
  for (let i = 0; i < 20100; i++) { m.app.server.emit('request', { method: 'GET', url: '/api/suckhoe', complete: true, headers: { host: 'localhost', 'x-forwarded-for': ip(i) }, socket: { remoteAddress: '127.0.0.1' } }, res); assert.throws(() => loi({ ip: ip(i), body: {}, req: { headers: {} } })); }
  for (let i = 0; i < 20100; i++) await dk({ ip: ip(i), body: { name: 'da_co', pass: MK }, req: { headers: {} }, res }).catch(e => { trung += e.status === 409; }); assert.equal(trung, 20100); // ten da co: bi tu choi truoc khi bam mat khau, nen goi rat re
  for (let i = 0; i < 100 && xong < 20100; i++) await new Promise(r => setTimeout(r, 20)); assert.equal(xong, 20100);
  assert.equal(await sai(), 429);
});
