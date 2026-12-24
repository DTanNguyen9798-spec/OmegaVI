// Quyen tung vai tren trang ho tro, cua hang mo phong, phat chip; lenh cong lon phai co nguoi thu hai duyet (chi DEV)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), PT = require('../phongthu.js');
const MK = 'mat-khau-thu-1';
let so = 0; const khoa = () => `khoa-duyet-${++so}`;

async function mo(t, tao = taoDev, limits = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qd-')), app = tao({ dir, limits: { register: 1000, ...limits } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: o, 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { st: r.status, j: await r.json().catch(() => null) }; }; };
  const nguoi = async ten => { const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK, w: blank() }); assert.equal(r.st, 200, JSON.stringify(r.j)); return Object.assign(c, { id: r.j.user.id }); };
  const quan = async (ten, vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const c = khach(); assert.equal((await c('POST', 'admin/login', { name: ten, pass: MK })).st, 200); return c; };
  return { app, khach, nguoi, quan, chip: p => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(p.id).w).chip };
}

// [hotro, ketoan, quanly]; Chu lam duoc het
const BANG = {
  'GET ht': [1, 0, 1], 'GET ht/phieu': [1, 0, 1], 'GET ht/mau': [1, 0, 1], 'GET ht/baocao': [1, 0, 1], 'POST ht/traloi': [1, 0, 1], 'POST ht/sua': [1, 0, 1], 'POST ht/mau': [0, 0, 1], 'POST ht/phieumau': [0, 0, 1],
  'GET ch': [1, 1, 1], 'POST ch/khoa': [1, 0, 1], 'POST ch/cho': [0, 0, 1], 'POST ch/hoan': [0, 0, 1], 'POST ch/goi': [0, 0, 0],
  'GET phat': [0, 1, 1], 'GET phat/bc': [0, 1, 1], 'POST phat/uoc': [0, 1, 1], 'POST phat': [0, 0, 1], 'POST phat/huy': [0, 0, 1], 'POST pt/duyet': [0, 0, 1],
};

test('từng quyền: mọi đường hỗ trợ, cửa hàng, phát chip đúng theo vai, gọi thật trên DEV', async t => {
  const m = await mo(t), vai = ['hotro', 'ketoan', 'quanly'], nv = [];
  for (const v of vai) nv.push(await m.quan(`nv_${v}`, v));
  const coThat = Object.keys(m.app.routes).map(k => k.replace('/api/admin/', '')).filter(k => /^(GET|POST) (ht|ch|phat|pt\/duyet)(\/|$)/.test(k));
  assert.deepEqual(coThat.sort(), Object.keys(BANG).sort(), 'thêm đường mới thì khai quyền ở đây');
  for (const [duong, co] of Object.entries(BANG)) {
    const [cach, p] = duong.split(' ');
    assert.equal(PT.duocLam('chu', `${cach} /api/admin/${p}`), true);
    for (let i = 0; i < 3; i++) {
      const st = (await nv[i](cach, `admin/${p}`)).st; // than rong: co quyen thi qua cua kiem quyen, loi (neu co) la loi du lieu
      assert.equal(st !== 403, !!co[i], `${vai[i]} ${duong}: ${st}`);
    }
  }
});

test('cửa hàng: Hỗ trợ khóa mua được nhưng không mở khóa', async t => {
  const m = await mo(t), p = await m.nguoi('khach_a'), ht = await m.quan('nv_hotro', 'hotro'), ql = await m.quan('nv_quanly', 'quanly');
  const khoaMua = (c, k) => c('POST', 'admin/ch/khoa', { id: p.id, khoa: k, reason: 'thử khóa' });
  assert.equal((await khoaMua(ht, true)).st, 200); assert.equal((await khoaMua(ht, false)).st, 403);
  assert.equal(m.app.q('SELECT khoa_qt k FROM ch_nguoi WHERE pid = ?').get(p.id).k, 1);
  assert.equal((await khoaMua(ql, false)).st, 200);
});

test('DEV: lệnh cộng lớn chờ người thứ hai, không tự duyệt, áp đúng một lần, chia nhỏ không lách được', async t => {
  const m = await mo(t, taoDev, { canDuyet: 1000 }), p = await m.nguoi('khach_a'), a = await m.quan('sep'), b = await m.quan('pho'), ht = await m.quan('nv_hotro', 'hotro');
  const cong = (so, key = khoa(), viec = 'cong') => a('POST', 'admin/qt/chinh', { id: p.id, viec, dv: 'chip', so, reason: 'thử duyệt', key });
  const dau = m.chip(p), k = khoa(), r = await cong(5000, k);
  assert.equal(r.st, 409); const id = r.j.choDuyet; assert.ok(id); assert.equal(m.chip(p), dau, 'chưa áp dụng');
  assert.equal(m.app.q('SELECT COUNT(*) n FROM so_chinh').get().n, 0); assert.equal((await cong(5000, k)).j.choDuyet, id, 'gửi lại không tạo thêm');
  const duyet = (c, ok = true, i = id) => c('POST', 'admin/pt/duyet', { id: i, ok });
  assert.equal((await duyet(a)).st, 403, 'tự duyệt'); assert.equal((await duyet(ht)).st, 403); assert.equal((await duyet(m.khach())).st, 401);
  assert.equal((await b('GET', 'admin/pt')).j.cho.length, 1); assert.equal((await ht('GET', 'admin/pt')).j.cho.length, 0);
  assert.equal((await duyet(b)).st, 200); assert.equal(m.chip(p), dau + 5000);
  assert.equal((await duyet(b)).st, 400, 'duyệt lần hai'); assert.equal((await cong(5000, k)).j.trung, true); assert.equal(m.chip(p), dau + 5000);
  assert.ok(m.app.q("SELECT 1 FROM audit WHERE admin = 'pho' AND action = 'Duyệt lệnh lớn'").get());
  // Cong don trong ngay: 600 qua, them 400 la cham muc; tru khong can duyet
  assert.equal((await cong(600)).st, 200); const r2 = await cong(400); assert.equal(r2.st, 409);
  assert.equal((await cong(10, khoa(), 'tru')).st, 200);
  assert.equal((await a('POST', 'admin/player/adjust', { id: p.id, field: 'chip', amount: 400, reason: 'đường cũ' })).st, 409);
  assert.equal((await duyet(a, false, r2.j.choDuyet)).st, 200, 'tự rút lại được'); assert.equal((await duyet(b, true, r2.j.choDuyet)).st, 400);
  assert.equal((await a('POST', 'admin/qt/may/tao', { n: 2, chip: 600, key: khoa() })).st, 409); assert.equal(m.app.q('SELECT COUNT(*) n FROM may').get().n, 0);
  // Het han sau 24 gio
  const r3 = await cong(2000); m.app.q('UPDATE pt_duyet SET luc = ? WHERE id = ?').run(Date.now() - 864e5 - 1, r3.j.choDuyet);
  assert.equal((await duyet(b, true, r3.j.choDuyet)).st, 400);
  // Chuyen so du cung phai duyet
  const q = await m.nguoi('khach_b'), truoc = m.chip(q);
  assert.equal((await a('POST', 'admin/qt/chuyen', { tu: p.id, den: q.id, dv: 'chip', so: 1500, reason: 'thử chuyển', key: khoa() })).st, 409); assert.equal(m.chip(q), truoc);
});

test('DEV: người xin mất quyền thì không duyệt được; hạn mức ngày vẫn tính cho người xin', async t => {
  const m = await mo(t, taoDev, { canDuyet: 1000, hanMuc: 3000 }), p = await m.nguoi('khach_a'), ql = await m.quan('nv_quanly', 'quanly'), sep = await m.quan('sep');
  const cong = so => ql('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so, reason: 'thử', key: khoa() });
  assert.equal((await cong(3001)).st, 403, 'quá hạn mức thì từ chối luôn');
  const id = (await cong(2000)).j.choDuyet; assert.ok(id);
  m.app.q("UPDATE admins SET vai = 'hotro' WHERE key = 'nv_quanly'").run();
  assert.equal((await sep('POST', 'admin/pt/duyet', { id, ok: true })).st, 403);
  m.app.q("UPDATE admins SET vai = 'quanly' WHERE key = 'nv_quanly'").run();
  assert.equal((await sep('POST', 'admin/pt/duyet', { id, ok: true })).st, 200);
  assert.equal(m.app.q("SELECT so FROM pt_chip WHERE ai = 'nv_quanly'").get().so, 2000);
});

test('DEV: giao chip đơn chờ của cửa hàng cũng cộng dồn và chờ người thứ hai', async t => {
  const m = await mo(t, taoDev, { canDuyet: 1000 }), p = await m.nguoi('khach_a'), a = await m.quan('sep'), b = await m.quan('nv_quanly', 'quanly'), dau = m.chip(p);
  m.app.q('INSERT INTO ch_nguoi(pid, tuoi) VALUES(?, ?) ON CONFLICT DO UPDATE SET tuoi = excluded.tuoi').run(p.id, Date.now()); // don that chi co khi da xac nhan 18+
  const don = chip => Number(m.app.q("INSERT INTO ch_don(at, pid, key, goi, ten, chip, gia, dau) VALUES(?, ?, ?, 'thu', 'Thử', ?, 99, 'cho')").run(Date.now(), p.id, khoa(), chip).lastInsertRowid);
  const giao = (d, duyet = true) => a('POST', 'admin/ch/cho', { don: d, duyet, reason: 'thử giao' });
  assert.equal((await giao(don(600))).st, 200); assert.equal(m.chip(p), dau + 600);
  const d = don(400), r = await giao(d); assert.equal(r.st, 409, 'chia nhỏ qua cửa hàng'); assert.ok(r.j.choDuyet); assert.equal(m.chip(p), dau + 600);
  assert.equal(m.app.q('SELECT COUNT(*) n FROM ch_xl WHERE don = ?').get(d).n, 0);
  assert.equal((await b('POST', 'admin/pt/duyet', { id: r.j.choDuyet, ok: true })).st, 200); assert.equal(m.chip(p), dau + 1000);
  assert.equal((await giao(don(5000), false)).st, 200, 'hủy đơn không cộng chip nên không cần duyệt');
});

test('DEV: "đặt đúng số" không cộng quá số đã xin; lệnh đã áp dụng không duyệt lại; nhiều người nhận và gửi song song không lách được', async t => {
  const m = await mo(t, taoDev, { canDuyet: 1000 }), p = await m.nguoi('khach_a'), a = await m.quan('sep'), b = await m.quan('pho'), dau = 500;
  m.app.q("UPDATE players SET w = json_set(w, '$.chip', 500) WHERE id = ?").run(p.id);
  const gui = (x, key = khoa()) => a('POST', 'admin/qt/chinh', { id: p.id, dv: 'chip', reason: 'thử lách', key, ...x }), duyet = (id, ok = true) => b('POST', 'admin/pt/duyet', { id, ok });
  // Xin dat dung khi vi con day (cong 1000), roi rut can vi truoc khi duyet: khong duoc cong nhieu hon 1000
  const id = (await gui({ viec: 'dat', so: dau + 1000 })).j.choDuyet; assert.ok(id);
  assert.equal((await gui({ viec: 'tru', so: dau })).st, 200); assert.equal((await duyet(id)).st, 409); assert.equal(m.chip(p), 0);
  assert.equal(m.app.q('SELECT tt FROM pt_duyet WHERE id = ?').get(id).tt, 'cho'); assert.equal((await duyet(id, false)).st, 200);
  // Lenh cho roi sang ngay sau gui lai cung khoa va qua: duyet lenh cu khong cong them, khong ghi la da duyet
  assert.equal((await gui({ viec: 'cong', so: 600 })).st, 200); const k = khoa(), cu = (await gui({ viec: 'cong', so: 500 }, k)).j.choDuyet; assert.ok(cu);
  m.app.q('DELETE FROM pt_tu').run(); assert.equal((await gui({ viec: 'cong', so: 500 }, k)).st, 200);
  assert.equal((await duyet(cu)).st, 409); assert.equal(m.chip(p), 1100); assert.equal(m.app.q('SELECT tt FROM pt_duyet WHERE id = ?').get(cu).tt, 'cho');
  // Chia nho cho nhieu nguoi, gui cung luc: tong qua duoc luon duoi muc
  m.app.q('DELETE FROM pt_tu').run(); const ds = []; for (let i = 0; i < 4; i++) ds.push(await m.nguoi(`nhan_${i}`));
  const l = await Promise.all(Array.from({ length: 12 }, (_, i) => gui({ id: ds[i % 4].id, viec: 'cong', so: 300 })));
  assert.equal(l.filter(r => r.st === 200).length, 3); assert.equal(l.filter(r => r.st === 409).length, 9); assert.equal(ds.reduce((x, d) => x + m.chip(d) - blank().chip, 0), 900);
  // Duyet song song: ap dung mot lan
  const c = l.find(r => r.st === 409).j.choDuyet, tong = () => ds.reduce((x, d) => x + m.chip(d), 0), truoc = tong();
  assert.deepEqual((await Promise.all([1, 2, 3, 4].map(() => duyet(c)))).map(r => r.st).sort(), [200, 400, 400, 400]); assert.equal(tong(), truoc + 300);
});

test('DEV: chỉ có một quản trị thì nói rõ; người duyệt vừa tạo hay vừa đổi vai thì cảnh báo', async t => {
  const m = await mo(t, taoDev, { canDuyet: 1000 }), p = await m.nguoi('khach_a'), a = await m.quan('sep');
  const xin = () => a('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 2000, reason: 'thử một mình', key: khoa() });
  const canhBao = () => m.app.q("SELECT COUNT(*) n FROM canh_bao WHERE khoa LIKE '%duyet_moi:%'").get().n;
  let r = await xin(); assert.match(r.j.error, /chưa có ai khác/); assert.equal((await a('GET', 'admin/pt')).j.motMinh, true);
  const ht = await m.quan('sep_2', 'hotro'); assert.equal((await a('GET', 'admin/pt')).j.motMinh, true, 'Hỗ trợ không duyệt được'); assert.equal((await ht('GET', 'admin/pt')).j.motMinh, false);
  m.app.q("UPDATE admins SET vai = 'quanly' WHERE key = 'sep_2'").run(); assert.equal((await a('GET', 'admin/pt')).j.motMinh, false);
  assert.equal((await ht('POST', 'admin/pt/duyet', { id: r.j.choDuyet, ok: true })).st, 200); assert.equal(canhBao(), 1, 'tài khoản mới tạo');
  // Tai khoan da lau: khong bao; vua doi vai: bao
  const that = Date.now; try {
    Date.now = () => that() + 2 * 864e5; const c = m.khach(), d = m.khach(); for (const [x, ten] of [[c, 'sep'], [d, 'sep_2']]) assert.equal((await x('POST', 'admin/login', { name: ten, pass: MK })).st, 200);
    const lam = async () => { const y = await c('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 2000, reason: 'thử lần nữa', key: khoa() }); assert.doesNotMatch(y.j.error, /chưa có ai khác/); assert.equal((await d('POST', 'admin/pt/duyet', { id: y.j.choDuyet, ok: true })).st, 200); };
    await lam(); assert.equal(canhBao(), 1);
    assert.equal((await c('POST', 'admin/pt/vai', { ten: 'sep_2', vai: 'chu', reason: 'nâng quyền' })).st, 200); await lam(); assert.equal(canhBao(), 2);
  } finally { Date.now = that; }
});

test('LIVE không đổi: lệnh lớn áp ngay, không có đường duyệt hay bảng mới', async t => {
  const m = await mo(t, create, { canDuyet: 10 }), p = await m.nguoi('khach_a'), a = await m.quan('sep'), dau = m.chip(p);
  assert.equal((await a('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 5e7, reason: 'thử live', key: khoa() })).st, 200);
  assert.equal(m.chip(p), dau + 5e7); assert.equal((await a('POST', 'admin/pt/duyet', { id: 1, ok: true })).st, 404);
  assert.ok(!('cho' in (await a('GET', 'admin/pt')).j)); assert.ok(!m.app.q("SELECT 1 FROM sqlite_master WHERE name = 'pt_duyet'").get());
  for (const u of ['admin/ht', 'admin/ch', 'admin/phat']) assert.equal((await a('GET', u)).st, 404, u);
});
