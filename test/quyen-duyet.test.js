// Quyen tung vai tren trang ho tro, cua hang mo phong, phat chip; lenh cong lon phai co nguoi thu hai duyet (chi DEV)
const { xoaSau } = require('./win.js');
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
  assert.equal((await duyet(ht)).st, 403); assert.equal((await duyet(m.khach())).st, 401);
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

test('DEV: Chủ tự duyệt được lệnh của mình (một mình vẫn thử được), áp đúng một lần, kiểm hạn và số, nhật ký ghi rõ; vai khác không tự duyệt', async t => {
  const m = await mo(t, taoDev, { canDuyet: 1000 }), p = await m.nguoi('khach_a'), a = await m.quan('sep'), dau = m.chip(p);
  const cong = c => c('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 5000, reason: 'thử duyệt', key: khoa() }), duyet = (c, id) => c('POST', 'admin/pt/duyet', { id, ok: true });
  let r = await cong(a); assert.equal(r.st, 409); assert.match(r.j.error, /tự duyệt được/); assert.equal((await a('GET', 'admin/pt')).j.motMinh, false, 'Chủ không cần người thứ hai');
  assert.doesNotMatch(r.j.error, /người thứ hai/, 'chưa có ai khác đủ quyền thì không bảo Chủ chờ người thứ hai');
  const haiQt = await m.quan('nv_hai', 'quanly'); assert.match((await cong(a)).j.error, /tự duyệt được, hoặc chờ người thứ hai\./); assert.ok(haiQt);
  assert.equal((await duyet(a, r.j.choDuyet)).st, 200); assert.equal(m.chip(p), dau + 5000); assert.equal((await duyet(a, r.j.choDuyet)).st, 400); assert.equal(m.chip(p), dau + 5000);
  assert.match(m.app.q("SELECT detail FROM audit WHERE admin = 'sep' AND action = 'Duyệt lệnh lớn'").get().detail, /tự duyệt lệnh của mình/);
  assert.equal(m.app.q('SELECT COUNT(*) n FROM canh_bao WHERE khoa LIKE ?').get('%|duyet_moi:%').n, 0, 'không báo nhầm hai tài khoản');
  r = await cong(a); m.app.q('UPDATE pt_duyet SET luc = ? WHERE id = ?').run(Date.now() - 864e5 - 1, r.j.choDuyet); assert.equal((await duyet(a, r.j.choDuyet)).st, 400, 'hết hạn');
  const ql = await m.quan('nv_quanly', 'quanly'); r = await cong(ql); assert.equal((await duyet(ql, r.j.choDuyet)).st, 403, 'Quản lý không tự duyệt'); assert.equal((await duyet(a, r.j.choDuyet)).st, 200);
  // Chủ tạo thêm một Chủ khác ở "Thêm quản trị"
  assert.equal((await a('POST', 'admin/pt/tao', { ten: 'chu_moi', pass: 'mat-khau-dai-cho-chu-2', vai: 'chu', cua: MK })).st, 200);
  assert.equal(m.app.q("SELECT vai FROM admins WHERE key = 'chu_moi'").get().vai, 'chu');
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
  // Lenh xin tu ban cu, chua co cot n: tu choi dung ly do, chua ap dung gi, van tu choi duoc
  const xua = (await gui({ viec: 'cong', so: 5000 })).j.choDuyet; m.app.q('UPDATE pt_duyet SET n = NULL WHERE id = ?').run(xua);
  const rx = await duyet(xua); assert.equal(rx.st, 409); assert.match(rx.j.error, /xin từ bản cũ/); assert.doesNotMatch(rx.j.error, /Số dư đã đổi/); assert.equal(m.chip(p), 1100); assert.equal((await duyet(xua, false)).st, 200);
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
  // Chủ tự duyệt được nên không cảnh báo "một mình"; vai khác thì có
  assert.match((await xin()).j.error, /tự duyệt được/); assert.equal((await a('GET', 'admin/pt')).j.motMinh, false);
  const vaiSep = v => m.app.q("UPDATE admins SET vai = ? WHERE key = 'sep'").run(v); vaiSep('quanly');
  let r = await xin(); assert.match(r.j.error, /chưa có ai khác/); assert.equal((await a('GET', 'admin/pt')).j.motMinh, true);
  const ht = await m.quan('sep_2', 'hotro'); assert.equal((await a('GET', 'admin/pt')).j.motMinh, true, 'Hỗ trợ không duyệt được'); assert.equal((await ht('GET', 'admin/pt')).j.motMinh, false);
  m.app.q("UPDATE admins SET vai = 'quanly' WHERE key = 'sep_2'").run(); assert.equal((await a('GET', 'admin/pt')).j.motMinh, false);
  assert.equal((await ht('POST', 'admin/pt/duyet', { id: r.j.choDuyet, ok: true })).st, 200); assert.equal(canhBao(), 1, 'tài khoản mới tạo');
  vaiSep('chu');
  // Tai khoan da lau: khong bao; vua doi vai: bao
  const that = Date.now; try {
    Date.now = () => that() + 2 * 864e5; const c = m.khach(), d = m.khach(); for (const [x, ten] of [[c, 'sep'], [d, 'sep_2']]) assert.equal((await x('POST', 'admin/login', { name: ten, pass: MK })).st, 200);
    const lam = async () => { const y = await c('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 2000, reason: 'thử lần nữa', key: khoa() }); assert.doesNotMatch(y.j.error, /chưa có ai khác/); assert.equal((await d('POST', 'admin/pt/duyet', { id: y.j.choDuyet, ok: true })).st, 200); };
    await lam(); assert.equal(canhBao(), 1);
    assert.equal((await c('POST', 'admin/pt/vai', { ten: 'sep_2', vai: 'chu', reason: 'nâng quyền', cua: MK })).st, 200); await lam(); assert.equal(canhBao(), 2);
  } finally { Date.now = that; }
});

test('DEV: cửa sổ 24 giờ trượt và tính theo người nhận: chia qua nửa đêm, chia hai quản trị, trường thừa đều không lách được', async t => {
  const m = await mo(t, taoDev, { canDuyet: 1000, hanMuc: 900 }), p = await m.nguoi('khach_a'), o = await m.nguoi('khach_b'), a = await m.quan('sep'), b = await m.quan('pho'), ql = await m.quan('nv_quanly', 'quanly');
  const cong = (c, so, x = {}) => c('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so, reason: 'thử cửa sổ', key: khoa(), ...x });
  // Lui moi dong ve truoc bay nhieu gio; so theo ngay lich coi nhu da sang ngay moi
  const lui = gio => { m.app.q('UPDATE pt_tu SET luc = luc - ?').run(gio * 36e5); m.app.q("UPDATE pt_chip SET day = '2000-01-01' WHERE day <> '2000-01-01'").run(); }, sach = () => ['pt_tu', 'pt_chip'].forEach(x => m.app.q(`DELETE FROM ${x}`).run()), dau = m.chip(p);
  // Qua nua dem: 600 luc 23 gio truoc van tinh; qua 24 gio thi thoi
  assert.equal((await cong(a, 600)).st, 200); lui(23); assert.equal((await cong(a, 600)).st, 409, 'qua nửa đêm'); lui(1.01); assert.equal((await cong(a, 600)).st, 200); assert.equal(m.chip(p), dau + 1200);
  // Han muc rieng cua Quan ly cung theo cua so 24 gio, tinh ca lenh tru
  sach(); assert.equal((await cong(ql, 500)).st, 200); lui(23); assert.equal((await cong(ql, 500, { viec: 'tru' })).st, 403); lui(1.01); assert.equal((await cong(ql, 500, { id: o.id })).st, 200);
  // Hai quan tri cung cong cho mot nguoi, moi nguoi duoi muc
  sach(); assert.equal((await cong(a, 600)).st, 200); const r = await cong(b, 400); assert.equal(r.st, 409, 'chia hai quản trị'); assert.equal((await cong(b, 400, { id: o.id })).st, 200, 'người nhận khác');
  assert.match((await a('GET', 'admin/pt')).j.cho.find(x => x.id === r.j.choDuyet).mota, /cho khach_a\..*người nhận 1\.000 \(có phần của sep\)/);
  // Moi duong cong cho cung mot nguoi deu dem chung: chuyen so du, duong cu, don cua hang
  assert.equal((await b('POST', 'admin/qt/chuyen', { tu: o.id, den: p.id, dv: 'chip', so: 400, reason: 'thử chuyển', key: khoa() })).st, 409);
  assert.equal((await b('POST', 'admin/player/adjust', { id: p.id, field: 'chip', amount: 400, reason: 'đường cũ' })).st, 409);
  m.app.q('INSERT INTO ch_nguoi(pid, tuoi) VALUES(?, ?) ON CONFLICT DO UPDATE SET tuoi = excluded.tuoi').run(p.id, Date.now()); // don that chi co khi da xac nhan 18+
  const don = Number(m.app.q("INSERT INTO ch_don(at, pid, key, goi, ten, chip, gia, dau) VALUES(?, ?, 'don-24h', 'thu', 'Thử', 400, 99, 'cho')").run(Date.now(), p.id).lastInsertRowid);
  assert.equal((await b('POST', 'admin/ch/cho', { don, duyet: true, reason: 'thử giao' })).st, 409);
  // Truong thua khong do cho nguoi khac, khong lam sai mo ta cho nguoi duyet
  const g = await cong(b, 400, { den: o.id, tu: o.id, don: 9, mon: { id: 99 } }); assert.equal(g.st, 409);
  const mt = (await a('GET', 'admin/pt')).j.cho.find(x => x.id === g.j.choDuyet).mota; assert.match(mt, /^Cộng số dư: 400 chip cho khach_a\./); assert.doesNotMatch(mt, /khach_b|đơn|món/);
  // Hai quan tri gui song song cho cung mot nguoi
  sach(); const truoc = m.chip(p), l = await Promise.all(Array.from({ length: 12 }, (_, i) => cong(i % 2 ? a : b, 300))); assert.equal(l.filter(x => x.st === 200).length, 3); assert.equal(m.chip(p), truoc + 900);
  // Lenh da co nguoi thu hai duyet thi khong tinh vao muc cua ai
  sach(); const d = (await cong(a, 5000)).j.choDuyet; assert.equal((await b('POST', 'admin/pt/duyet', { id: d, ok: true })).st, 200); assert.equal((await cong(b, 600)).st, 200);
  // May tao, cap hang loat: hai quan tri dem chung
  sach(); assert.equal((await a('POST', 'admin/qt/may/tao', { n: 1, chip: 600, key: khoa() })).st, 200); assert.equal((await b('POST', 'admin/qt/may/tao', { n: 1, chip: 600, key: khoa() })).st, 409);
});

test('DEV: món đổi thưởng: hai quản trị đếm chung; bản sửa cũ hay lệnh chờ cũ không đè lên món vừa đổi', async t => {
  const m = await mo(t, taoDev, { canDuyet: 1000 }), a = await m.quan('sep'), b = await m.quan('pho');
  const luu = (c, x) => c('POST', 'admin/qt/mon', { mon: { ten: 'Món thử', loai: 'chip', gia: 10, giatri: 100, bat: true, thutu: 0, ...x } }), mon = () => ({ ...m.app.q('SELECT gia, bat, tran FROM mon WHERE id = 1').get() });
  assert.equal((await luu(a, { tran: 600 })).st, 200); assert.equal((await luu(b, { tran: 600 })).st, 409, 'món thứ hai'); assert.equal((await luu(b, { id: 1, tran: 1000 })).st, 409, 'nâng món của người kia'); assert.equal((await luu(b, { tran: 300 })).st, 200);
  // Trang cu: b mo danh sach, a doi gia, b bam Tat voi du lieu cu
  const cu = (await b('GET', 'admin/qt/mon')).j.mon.find(x => x.id === 1).cu; assert.equal((await luu(a, { id: 1, gia: 50 })).st, 200);
  assert.equal((await luu(b, { id: 1, bat: false, cu })).st, 409); assert.deepEqual(mon(), { gia: 50, bat: 1, tran: 600 });
  const moi = (await b('GET', 'admin/qt/mon')).j.mon.find(x => x.id === 1).cu; assert.equal((await luu(b, { id: 1, gia: 50, cu: moi })).st, 200);
  // a xin nang muc, b tat mon khan cap, roi duyet nham lenh cu: khong duoc bat lai mon
  const id = (await luu(a, { id: 1, gia: 50, tran: 5000 })).j.choDuyet; assert.ok(id); assert.equal((await luu(b, { id: 1, gia: 50, bat: false })).st, 200);
  assert.equal((await b('POST', 'admin/pt/duyet', { id, ok: true })).st, 409); assert.deepEqual(mon(), { gia: 50, bat: 0, tran: 600 });
  // Khong ai sua thi duyet binh thuong
  const id2 = (await luu(a, { id: 1, gia: 50, tran: 5000 })).j.choDuyet; assert.notEqual(id2, id); assert.equal((await b('POST', 'admin/pt/duyet', { id: id2, ok: true })).st, 200); assert.deepEqual(mon(), { gia: 50, bat: 1, tran: 5000 });
});

test('DEV: cơ sở dữ liệu cũ đếm theo ngày: hôm qua và hôm nay vẫn được tính sau khi nâng cấp, mở lại không nhân đôi', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qd-')); xoaSau(t, dir);
  let app = taoDev({ dir }); const ngay = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv');
  app.db.exec('DROP TABLE pt_tu; CREATE TABLE pt_tu(ai TEXT NOT NULL, day TEXT NOT NULL, so INTEGER NOT NULL, PRIMARY KEY(ai, day)) WITHOUT ROWID');
  for (const [n, so] of [[0, 300], [1, 400], [5, 9999]]) for (const x of ['pt_tu', 'pt_chip']) app.q(`INSERT INTO ${x} VALUES('sep', ?, ?)`).run(ngay(n), so); await app.close();
  app = taoDev({ dir }); await app.close();
  const m = await mo(t, o => taoDev({ ...o, dir }), { canDuyet: 1000 }), tong = m.app.q('SELECT SUM(so) so, SUM(dong) dong FROM pt_tu').get(); assert.deepEqual({ ...tong }, { so: 700, dong: 700 });
  const p = await m.nguoi('khach_a'), a = await m.quan('sep'), cong = so => a('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so, reason: 'thử nâng cấp', key: khoa() });
  assert.equal((await cong(300)).st, 409); assert.equal((await cong(299)).st, 200);
});

test('LIVE không đổi: hạn mức vẫn theo ngày lịch, không có sổ 24 giờ, danh sách món không có dấu', async t => {
  const m = await mo(t, create, { hanMuc: 1000 }), p = await m.nguoi('khach_a'), ql = await m.quan('nv_quanly', 'quanly');
  const cong = () => ql('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 600, reason: 'thử live', key: khoa() });
  assert.equal((await cong()).st, 200); const r = await cong(); assert.equal(r.st, 403); assert.match(r.j.error, /mỗi ngày/); m.app.q("UPDATE pt_chip SET day = '2000-01-01'").run(); assert.equal((await cong()).st, 200);
  assert.ok(!m.app.q("SELECT 1 FROM sqlite_master WHERE name = 'pt_tu'").get());
  const mon = { ten: 'Món thử', loai: 'chip', gia: 1, giatri: 5, bat: true, thutu: 0, tran: 50 }; assert.equal((await ql('POST', 'admin/qt/mon', { mon })).st, 200);
  assert.ok(!('cu' in (await ql('GET', 'admin/qt/mon')).j.mon[0])); assert.equal((await ql('POST', 'admin/qt/mon', { mon: { ...mon, id: 1, cu: 'khác' } })).st, 200);
});

test('LIVE không đổi: lệnh lớn áp ngay, không có đường duyệt hay bảng mới', async t => {
  const m = await mo(t, create, { canDuyet: 10 }), p = await m.nguoi('khach_a'), a = await m.quan('sep'), dau = m.chip(p);
  assert.equal((await a('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 5e7, reason: 'thử live', key: khoa() })).st, 200);
  assert.equal(m.chip(p), dau + 5e7); assert.equal((await a('POST', 'admin/pt/duyet', { id: 1, ok: true })).st, 404);
  assert.ok(!('cho' in (await a('GET', 'admin/pt')).j)); assert.ok(!m.app.q("SELECT 1 FROM sqlite_master WHERE name = 'pt_duyet'").get());
  for (const u of ['admin/ht', 'admin/ch', 'admin/phat']) assert.equal((await a('GET', u)).st, 404, u);
});

test('DEV: món đổi thưởng cho chip có mức phát, tính vào hạn mức và người thứ hai duyệt; các cách lách đều bị chặn', async t => {
  const m = await mo(t, taoDev, { canDuyet: 1000, hanMuc: 5000 }), p = await m.nguoi('khach_a'), ql = await m.quan('nv_quanly', 'quanly'), sep = await m.quan('sep');
  const luu = (x, c = ql) => c('POST', 'admin/qt/mon', { mon: { ten: 'Món thử', loai: 'chip', gia: 10, giatri: 100, bat: true, thutu: 0, ...x } }), ngayMoi = () => ['pt_tu', 'pt_chip'].forEach(b => m.app.q(`DELETE FROM ${b}`).run());
  const mon = id => m.app.q('SELECT * FROM mon WHERE id = ?').get(id), soMon = () => m.app.q('SELECT COUNT(*) n FROM mon').get().n, duyet = (id, ok = true) => sep('POST', 'admin/pt/duyet', { id, ok });
  // Khong khai muc, muc nho hon mot lan doi: tu choi. Qua han muc ngay cua Quan ly: tu choi. Tu muc duyet: cho, chua co mon nao
  for (const tran of [undefined, null, 0, -5, 99, 1.5, '500', 1e9 + 1]) assert.equal((await luu({ tran })).st, 400, String(tran));
  assert.equal((await luu({ gia: 1, giatri: 1e9, tran: 1e9 })).st, 403); assert.equal(soMon(), 0);
  let r = await luu({ gia: 1, giatri: 2000, tran: 4000 }); assert.equal(r.st, 409); assert.ok(r.j.choDuyet); assert.equal(soMon(), 0);
  const cho = (await sep('GET', 'admin/pt')).j.cho[0]; assert.match(cho.mota, /4\.000 chip.*món mới "Món thử": 1 điểm đổi 2\.000 chip/); // nguoi duyet thay gia va tong
  assert.equal((await ql('POST', 'admin/pt/duyet', { id: r.j.choDuyet, ok: true })).st, 403, 'tự duyệt');
  // Tao luc tat cung dem du; chia nhieu mon thi cong don, ca voi lenh cong chip
  assert.equal((await luu({ bat: false, tran: 2000 })).st, 409, 'tạo món tắt');
  assert.equal((await luu({ tran: 600 })).st, 200); const a = m.app.q('SELECT MAX(id) id FROM mon').get().id;
  assert.equal((await luu({ tran: 400 })).st, 409, 'chia nhiều món'); assert.equal((await ql('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 400, reason: 'thử cộng dồn', key: khoa() })).st, 409);
  // Tat, bat, doi ten, lap lai khong khai muc: khong tinh them
  for (const bat of [false, true, false, true]) assert.equal((await luu({ id: a, bat })).st, 200); assert.equal(m.app.q("SELECT so FROM pt_tu WHERE ai = 'nv_quanly'").get().so, 600);
  // Nang muc, ha gia, tang so chip, ha muc roi nang lai
  assert.equal((await luu({ id: a, tran: 1000 })).st, 409, 'nâng mức'); assert.equal((await luu({ id: a, gia: 1 })).st, 409, 'hạ giá'); assert.equal((await luu({ id: a, giatri: 600 })).st, 409, 'tăng chip');
  assert.equal((await luu({ id: a, tran: 100 })).st, 200); assert.equal((await luu({ id: a, tran: 600 })).st, 409, 'hạ rồi nâng'); assert.deepEqual([mon(a).tran, mon(a).gia, mon(a).giatri], [100, 10, '100']);
  // Xin nang muc theo gia cao, roi nang gia: duyet lenh cu la tra ve gia re hon, tinh lai toan bo nen khong duoc
  ngayMoi(); assert.equal((await luu({ id: a, tran: 800 })).st, 200); ngayMoi(); const cu = (await luu({ id: a, tran: 1800 })).j.choDuyet; assert.ok(cu);
  assert.equal((await luu({ id: a, gia: 1000 })).st, 200); assert.equal((await duyet(cu)).st, 409); assert.equal(mon(a).tran, 800); assert.equal((await duyet(cu, false)).st, 200);
  // Nguoi khac duyet thi ap dung dung mot lan
  assert.equal((await duyet(r.j.choDuyet)).st, 200); assert.equal((await duyet(r.j.choDuyet)).st, 400); const b = m.app.q('SELECT MAX(id) id FROM mon').get().id; assert.deepEqual([mon(b).tran, mon(b).gia, mon(b).giatri], [4000, 1, '2000']);
  // Khung anh, danh hieu khong phat chip: khong can muc
  assert.deepEqual((await luu({ loai: 'khung', giatri: 'vang' })).st, 200);
  // Doi that: gui song song cung khong phat qua muc, het muc thi an
  m.app.q("UPDATE players SET w = json_set(w, '$.free', 1000) WHERE id = ?").run(p.id); const dau = m.chip(p), ver = () => m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver;
  const doi = () => p('POST', 'doithuong', { uid: p.id, ver: ver(), id: b, key: khoa() }); assert.ok((await p('GET', 'doithuong')).j.mon.some(x => x.id === b));
  await Promise.all(Array.from({ length: 6 }, doi)); for (let i = 0; i < 4; i++) r = await doi();
  assert.equal(r.st, 400); assert.match(r.j.error, /phát hết mức/); assert.equal(m.chip(p), dau + 4000); assert.equal(mon(b).da, 4000); assert.ok(!(await p('GET', 'doithuong')).j.mon.some(x => x.id === b));
  // Het muc: nang muc chi tinh phan them; bat lai hay ha muc duoi so da phat khong tao them cho
  ngayMoi(); assert.equal((await luu({ id: b, gia: 1, giatri: 2000, tran: 2000 })).j.them, 0); assert.equal((await luu({ id: b, gia: 1, giatri: 2000, tran: 6000 })).st, 409);
});

test('DEV: món chip có từ trước chưa đặt mức thì không đổi được, vẫn tắt được; đặt mức thì tính cả phần còn lại', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qd-')); xoaSau(t, dir);
  let app = taoDev({ dir }); app.q("INSERT INTO mon(ten, loai, gia, giatri, bat) VALUES('Món cũ', 'chip', 1, '5000', 1)").run();
  app.q("INSERT INTO mon_doi(at, pid, mon, ten, loai, gia, giatri, key) VALUES(1, 1, 1, 'Món cũ', 'chip', 1, '5000', 'k')").run(); app.q('ALTER TABLE mon DROP COLUMN tran').run(); app.q('ALTER TABLE mon DROP COLUMN da').run(); await app.close();
  const m = await mo(t, o => taoDev({ ...o, dir }), { canDuyet: 6000 }), p = await m.nguoi('khach_a'), a = await m.quan('sep'), goc = { id: 1, ten: 'Món cũ', loai: 'chip', gia: 1, giatri: 5000, bat: true, thutu: 0 };
  assert.deepEqual({ ...m.app.q('SELECT tran, da FROM mon').get() }, { tran: null, da: 5000 }); assert.equal((await p('GET', 'doithuong')).j.mon.length, 0);
  m.app.q("UPDATE players SET w = json_set(w, '$.free', 1000) WHERE id = ?").run(p.id); const ver = m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver;
  assert.match((await p('POST', 'doithuong', { uid: p.id, ver, id: 1, key: khoa() })).j.error, /phát hết mức/);
  assert.equal((await a('POST', 'admin/qt/mon', { mon: { ...goc, bat: false } })).st, 200);
  assert.equal((await a('POST', 'admin/qt/mon', { mon: { ...goc, tran: 11000 } })).st, 409); assert.equal((await a('POST', 'admin/qt/mon', { mon: { ...goc, tran: 10000 } })).j.them, 5000);
});

test('LIVE: Chủ lưu món không cần mức phát, áp ngay, không có người thứ hai; người khác xem test phanquyen', async t => {
  const m = await mo(t, create, { canDuyet: 10, hanMuc: 10 }), ql = await m.quan('sep');
  const r = await ql('POST', 'admin/qt/mon', { mon: { ten: 'Món thử', loai: 'chip', gia: 1, giatri: 1e9, bat: true, thutu: 0 } }); assert.equal(r.st, 200); assert.deepEqual(r.j, { them: 0 });
  const x = (await ql('GET', 'admin/qt/mon')).j; assert.equal(x.tuyTran, true); assert.equal(x.mon[0].tran, null);
});

test('DEV: sự kiện phát thưởng phải có tổng số suất, tính vào hạn mức và người thứ hai duyệt; các cách lách đều bị chặn', async t => {
  const m = await mo(t, taoDev, { canDuyet: 10000, hanMuc: 50000 }), p = await m.nguoi('khach_a'), ql = await m.quan('nv_quanly', 'quanly'), sep = await m.quan('sep');
  const goc = { on: true, type: 'gift', title: 'Thử', desc: '', reward: 'chip', amount: 100, start: '', end: '', goal: 1 }, ds = () => JSON.parse(m.app.q('SELECT json FROM config').get().json).promos, lay = id => ds().find(x => x.id === id);
  const gui = (x, c = ql) => c('POST', 'admin/promo', { promo: { ...goc, ...x } }), ngayMoi = () => ['pt_tu', 'pt_chip'].forEach(b => m.app.q(`DELETE FROM ${b}`).run()), duyet = (id, ok = true) => sep('POST', 'admin/pt/duyet', { id, ok });
  const dau = ds().length;
  // Khong tran tong: khong tinh duoc nen khong luu, ca voi Chu, ca khi tao luc tat
  for (const c of [ql, sep]) for (const x of [{}, { suat: 0 }, { on: false }, { type: 'daily' }, { type: 'code', code: 'THUMA1' }, { reward: 'point' }, { reward: 'spin' }]) { const r = await gui(x, c); assert.equal(r.st, 400, JSON.stringify(x)); assert.match(r.j.error, /Tổng số suất/); }
  assert.equal((await gui({ suat: 501 })).st, 403, 'quá hạn mức của Quản lý'); assert.equal(ds().length, dau);
  // Toi muc duyet: cho nguoi khac, chua co su kien nao
  let r = await gui({ suat: 200 }); assert.equal(r.st, 409); assert.ok(r.j.choDuyet); assert.equal(ds().length, dau);
  assert.match((await sep('GET', 'admin/pt')).j.cho[0].mota, /20\.000 chip hay điểm.*sự kiện mới "Thử".*200 suất/);
  assert.equal((await ql('POST', 'admin/pt/duyet', { id: r.j.choDuyet, ok: true })).st, 403); assert.equal((await duyet(r.j.choDuyet)).st, 200); assert.equal(ds().length, dau + 1); assert.equal(ds()[0].suat, 200); assert.equal((await duyet(r.j.choDuyet)).st, 400);
  // Luot quay tinh theo o cao nhat (100 diem); nhieu muc tinh theo muc cao nhat
  ngayMoi(); assert.equal((await gui({ reward: 'spin', amount: 1, suat: 100 })).st, 409);
  const moc = [{ ten: '', goal: 1, reward: 'chip', amount: 1 }, { ten: '', goal: 2, reward: 'chip', amount: 1000 }]; assert.equal((await gui({ type: 'mission', kieu: 'muc', moc, amount: 1, suat: 10 })).st, 409);
  // Chia nhieu su kien, hai quan tri, cong voi lenh cong chip
  ngayMoi(); r = await gui({ suat: 60 }); assert.equal(r.st, 200); assert.ok(r.j.promos); const a = ds()[0].id;
  assert.equal((await gui({ suat: 40 })).st, 409); assert.equal((await gui({ suat: 40 }, sep)).st, 409, 'hai quản trị'); assert.equal((await ql('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 4000, reason: 'thử cộng dồn', key: khoa() })).st, 409);
  // Doi ten, tat, bat, ha roi khong tinh them; nang suat, nang thuong, doi dieu kien nhan thi tinh
  const sua = (x, c) => gui({ ...lay(a), ...x }, c);
  for (const x of [{ title: 'Tên khác' }, { on: false }, { on: true }]) assert.equal((await sua(x)).st, 200); assert.equal(m.app.q('SELECT SUM(so) n FROM pt_tu').get().n, 6000);
  for (const x of [{ suat: 100 }, { amount: 200 }, { type: 'daily' }, { reward: 'point' }]) assert.equal((await sua(x)).st, 409, JSON.stringify(x)); assert.equal((await sua({ reward: 'spin' })).st, 403, 'đổi sang lượt quay: gấp 100 lần, quá cả hạn mức'); assert.equal((await sua({ suat: 0 })).st, 400, 'bỏ trần');
  // Phan da nhan khong tinh lai
  assert.equal((await p('POST', 'claim', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, id: a })).st, 200); ngayMoi();
  assert.equal((await sua({ amount: 200 })).st, 200); assert.equal(m.app.q('SELECT SUM(so) n FROM pt_tu').get().n, 59 * 100);
  // Lenh cho cu khong de len su kien vua bi nguoi khac tat
  ngayMoi(); const cu = (await sua({ suat: 200 })).j.choDuyet; assert.ok(cu); assert.equal((await sua({ on: false }, sep)).st, 200); assert.equal((await duyet(cu)).st, 409); assert.deepEqual([lay(a).on, lay(a).suat], [false, 60]);
  const lai = (await sua({ suat: 200 })).j.choDuyet; assert.notEqual(lai, cu); assert.equal((await duyet(lai)).st, 200); assert.equal(lay(a).suat, 200);
  // Su kien co tu truoc, khong tran: doi chu, tat duoc; bat lai, tang thuong, keo dai ngay thi phai dat tran. Dat tran thi tinh ca phan con lai
  ngayMoi(); const chao = x => gui({ ...lay('chao'), ...x }); assert.ok(!lay('chao').suat);
  assert.equal((await chao({ title: 'Quà mới' })).st, 200); for (const x of [{ amount: 501 }, { type: 'daily' }, { end: '2999-01-01' }, { reward: 'point' }]) assert.equal((await chao(x)).st, 400, JSON.stringify(x));
  assert.equal((await chao({ on: false })).st, 200); assert.equal((await chao({ on: true })).st, 400); assert.equal((await chao({ on: true, suat: 20 })).st, 409); assert.equal((await chao({ on: true, suat: 10 })).st, 200); assert.equal(m.app.q('SELECT SUM(so) n FROM pt_tu').get().n, 5000);
});

test('DEV: đổi mức phát làm sự kiện đang chạy phát được nhiều hơn thì tính phần thêm vào hạn mức và người thứ hai duyệt', async t => {
  const m = await mo(t, taoDev, { canDuyet: 13000, hanMuc: 50000, diemChip: 1 }), p = await m.nguoi('khach_a'), ql = await m.quan('nv_quanly', 'quanly'), sep = await m.quan('sep');
  const ngayMoi = () => ['pt_tu', 'pt_chip'].forEach(b => m.app.q(`DELETE FROM ${b}`).run()), tong = () => m.app.q('SELECT TOTAL(so) n FROM pt_tu').get().n, duyet = id => sep('POST', 'admin/pt/duyet', { id, ok: true }), ds = () => JSON.parse(m.app.q('SELECT json FROM config').get().json).promos;
  const tao = async x => { const r = await ql('POST', 'admin/promo', { promo: { on: true, type: 'gift', title: 'Thử', desc: '', reward: 'spin', amount: 1, start: '', end: '', goal: 1, suat: 20, ...x } }); assert.equal(r.st, 200, JSON.stringify(r.j)); return ds()[0].id; };
  const phat = (khoaP, muc, c = ql, them = {}) => c('POST', 'admin/phat', { khoa: khoaP, muc: { bat: true, muc: null, capNguoi: null, capMay: null, ...muc }, reason: 'thử mức', ...them }), vq = (n, ...a) => phat('hd:vongquay', { muc: [10, 20, 30, 50, 80, n], capMay: 100 }, ...a); // có trần ngày 100: mỗi lần nâng tính thêm 30 ngày, 3.000
  const nay = khoaP => { const x = m.app.q('SELECT sau FROM phat_doi WHERE khoa = ? ORDER BY id DESC LIMIT 1').get(khoaP); return x && JSON.parse(x.sau).muc; };
  const spin = await tao({}); assert.equal(tong(), 2000); assert.equal((await p('POST', 'claim', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, id: spin })).st, 200); // con 19 suat
  // Ha muc thi khong tinh. O cao nhat 100 len 500: 19 x 400 = 7.600, cong tran 100 x 30 ngay
  ngayMoi(); assert.equal((await phat('hd:diemdanh', { muc: Array(7).fill(900) })).st, 200); assert.equal((await phat('hd:vongquay', { muc: [10, 10, 10, 10, 10, 100] })).st, 200); assert.equal(tong(), 0);
  let r = await vq(500); assert.equal(r.st, 200, JSON.stringify(r.j)); assert.equal(r.j.them, 10600); assert.equal(tong(), 10600);
  // Them nua la cham muc duyet, quan tri khac cung vay; chua duyet thi muc giu nguyen
  r = await vq(700); assert.equal(r.st, 409, JSON.stringify(r.j)); const don = r.j.choDuyet; assert.ok(don); assert.equal((await vq(800, sep)).st, 409); assert.equal(nay('hd:vongquay').at(-1), 500);
  assert.match((await sep('GET', 'admin/pt')).j.cho.find(x => x.id === don).mota, /6\.800 chip hay điểm.*Vòng quay.*500.*→.*700/);
  assert.equal((await duyet(don)).st, 200); assert.equal(nay('hd:vongquay').at(-1), 700); assert.equal(tong(), 10600, 'đã duyệt thì không cộng vào mức');
  // Ha muc khong tinh; vuot han muc 24 gio cua Quan ly thi Chu lam
  ngayMoi(); assert.equal((await vq(300)).j.them, 0); assert.equal((await vq(5000)).st, 403); assert.equal(tong(), 0);
  // Hen gio: tinh ngay luc hen, va su kien tao sau do tinh theo muc da hen
  ngayMoi(); r = await vq(400, ql, { tu: Date.now() + 864e5 }); assert.equal(r.j.them, 4900); ngayMoi(); await tao({ suat: 10 }); assert.equal(tong(), 4000);
  // Tat vong quay khong lam su kien moi bi tinh thieu
  assert.equal((await phat('hd:vongquay', { bat: false, muc: [10, 10, 10, 10, 10, 500] })).j.them, 2900); ngayMoi(); await tao({ suat: 10 }); assert.equal(tong(), 5000);
  // Muc rieng cua tung su kien: tang thi tinh; roi tang suat thi tinh theo muc rieng
  ngayMoi(); const chip = await tao({ reward: 'chip', amount: 10, suat: 20 }); assert.equal(tong(), 200); r = await phat('sk:' + chip, { muc: [110] }); assert.equal(r.j.them, 2000);
  assert.equal((await phat('sk:' + chip, { muc: [1100] })).st, 409); ngayMoi();
  assert.equal((await ql('POST', 'admin/promo', { promo: { ...ds().find(x => x.id === chip), suat: 40 } })).j.them, 2200); assert.equal((await phat('sk:' + chip, {})).j.them, 0, 'bỏ mức riêng là hạ');
});

test('DEV: nguồn không có trần (điểm danh, vòng quay, sự kiện không suất): nâng mức luôn cần người thứ hai, có trần ngày thì tính theo trần; hạ, tắt thì không', async t => {
  const m = await mo(t, taoDev, { canDuyet: 3000000, hanMuc: 1500000 }), ql = await m.quan('nv_quanly', 'quanly'), sep = await m.quan('sep'), ngayMoi = () => ['pt_tu', 'pt_chip'].forEach(b => m.app.q(`DELETE FROM ${b}`).run());
  const phat = (khoaP, muc, c = ql, them = {}) => c('POST', 'admin/phat', { khoa: khoaP, muc: { bat: true, muc: null, capNguoi: null, capMay: null, ...muc }, reason: 'thử mức', ...them }), duyet = id => sep('POST', 'admin/pt/duyet', { id, ok: true }), so = () => m.app.q('SELECT COUNT(*) n FROM phat_doi').get().n;
  const bay = n => Array(7).fill(n), sau = n => [10, 20, 30, 50, 80, n];
  for (const [k, muc] of [['sk:chao', [501]], ['hd:diemdanh', [...bay(1000).slice(1), 1001]], ['hd:vongquay', sau(110)]]) for (const c of [ql, sep]) for (const x of [{}, { capNguoi: 5 }]) { const r = await phat(k, { muc, ...x }, c); assert.equal(r.st, 409, k + JSON.stringify(r.j)); assert.ok(r.j.choDuyet); }
  assert.equal(so(), 0); assert.equal((await phat('sk:chao', { muc: [1e6] }, sep, { tu: Date.now() + 864e5 })).st, 409, 'hẹn giờ cũng vậy');
  const mota = (await sep('GET', 'admin/pt')).j.cho.map(x => x.mota); assert.ok(mota.some(x => /Điểm danh.*1\.000.*→.*1\.001.*không có trần/.test(x)), mota.join('\n'));
  // Ha, tat, siet tran: mot minh lam duoc. Tat kem muc cao roi bat lai van la nang
  assert.equal((await phat('sk:chao', { muc: [400] })).st, 200); assert.equal((await phat('sk:chao', { bat: false })).st, 200); assert.equal((await phat('sk:chao', { bat: false, muc: [1e6] })).st, 200); assert.equal((await phat('sk:chao', { muc: [1e6] })).st, 409);
  assert.equal((await phat('sk:chao', {})).st, 200, 'về đúng mức gốc'); assert.equal((await phat('hd:diemdanh', { muc: bay(500) })).st, 200);
  // Co tran ngay: tinh theo tran do; noi hay bo tran la nang
  ngayMoi(); let r = await phat('hd:diemdanh', { muc: bay(5000), capMay: 30000 }); assert.equal(r.st, 200, JSON.stringify(r.j)); assert.equal(r.j.them, 900000, 'trần 30.000 × 30 ngày');
  assert.equal((await phat('hd:diemdanh', { muc: bay(5000), capMay: 60000 })).st, 403, 'quá hạn mức 24 giờ của Quản lý'); assert.equal((await phat('hd:diemdanh', { muc: bay(5000), capMay: 80000 }, sep)).st, 409);
  assert.equal((await phat('hd:diemdanh', { muc: bay(5000), capMay: 20000 })).j.them, 0); r = await phat('hd:diemdanh', { muc: bay(5000) }); assert.equal(r.st, 409);
  const n = so(); assert.equal((await ql('POST', 'admin/pt/duyet', { id: r.j.choDuyet, ok: true })).st, 403); assert.equal((await duyet(r.j.choDuyet)).st, 200); assert.equal(so(), n + 1);
  assert.equal((await phat('hd:diemdanh', { muc: bay(4000) })).st, 200, 'dưới mức vừa được duyệt'); assert.equal((await phat('hd:nhiemvu', { capMay: 5 })).st, 200); assert.equal((await phat('hd:nhiemvu', {})).st, 200, 'trần chung của nhóm không tự phát gì');
});

test('DEV: lệnh sự kiện chờ duyệt: mô tả đúng phần thưởng thật; giảm thưởng, tăng suất vẫn duyệt được khi có người nhận sau lúc xin', async t => {
  const m = await mo(t, taoDev, { canDuyet: 1e6 }), a = await m.quan('sep'), b = await m.quan('pho'), p = await m.nguoi('khach_a'), ds = () => JSON.parse(m.app.q('SELECT json FROM config').get().json).promos;
  const gui = (x, c = a) => c('POST', 'admin/promo', { promo: { on: true, type: 'gift', title: 'Quà', desc: '', reward: 'chip', amount: 1000, start: '', end: '', goal: 1, suat: 1000, ...x } }), ngayMoi = () => ['pt_tu', 'pt_chip'].forEach(x => m.app.q(`DELETE FROM ${x}`).run()), duyet = id => b('POST', 'admin/pt/duyet', { id, ok: true });
  const mota = async id => (await b('GET', 'admin/pt')).j.cho.find(x => x.id === id).mota;
  let r = await gui({ kieu: 'anh', moc: [{ amount: 1, reward: 'chip' }] }); assert.equal(r.st, 409); assert.match(await mota(r.j.choDuyet), /mỗi lượt tối đa 1\.000 chip, 1\.000 suất/);
  r = await gui({ moc: [{ reward: 'chip' }] }); assert.equal(r.st, 409, JSON.stringify(r.j)); assert.match(await mota(r.j.choDuyet), /tối đa 1\.000 chip/);
  r = await gui({ title: { toString: 1 } }); assert.equal(r.st, 400);
  assert.equal((await gui({ suat: 900 })).st, 200); const id = ds()[0].id; ngayMoi();
  const claim = async q => assert.equal((await q('POST', 'claim', { uid: q.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(q.id).ver, id })).st, 200);
  r = await gui({ ...ds()[0], amount: 900, suat: 20000 }); assert.equal(r.st, 409); await claim(p); await claim(await m.nguoi('khach_b'));
  assert.equal((await duyet(r.j.choDuyet)).st, 200); assert.deepEqual([ds()[0].amount, ds()[0].suat], [900, 20000]);
  // Tong lon hon luc xin (muc rieng vua duoc nang o trang Phat chip) thi van khong duyet duoc
  ngayMoi(); r = await gui({ ...ds()[0], suat: 30000 }); assert.equal(r.st, 409); const don = r.j.choDuyet; const n = await a('POST', 'admin/phat', { khoa: 'sk:' + id, muc: { bat: true, muc: [901], capNguoi: null, capMay: null }, reason: 'thử mức' }); assert.equal(n.st, 200, JSON.stringify(n.j)); assert.equal((await duyet(don)).st, 409); assert.equal(ds()[0].suat, 20000);
});

test('DEV: bộ mã khuyến mãi: sức chứa tính vào hạn mức và mức cần duyệt lúc tạo, nâng; đại lý tạo mã trong bộ đã duyệt không phải xin; bộ có từ trước tính lúc quản trị tạo mã', async t => {
  const m = await mo(t, taoDev, { canDuyet: 100000, code: 1e5, codeIp: 1e5, diemChip: 1 }), a = await m.quan('sep'), b = await m.quan('pho'), dl = await m.nguoi('dai_ly'), ngayMoi = () => ['pt_tu', 'pt_chip'].forEach(x => m.app.q(`DELETE FROM ${x}`).run());
  const BO = { ten: 'Bộ thử', reward: 'chip', amount: 100, luot: 10, moiDaiLy: 100, tong: 50, moiNguoi: 1, tu: '', den: '', chiNhanh: false, bat: true, caps: [], dl: ['dai_ly'] }, bo = (x, c = a) => c('POST', 'admin/km/bo', { bo: { ...BO, ...x } }), tao = (id, so, luot = 10) => a('POST', 'admin/km/tao', { bo: id, so, luot }), duyet = id => b('POST', 'admin/pt/duyet', { id, ok: true }), so = () => m.app.q('SELECT COUNT(*) n FROM km_bo').get().n;
  assert.equal((await a('POST', 'admin/km/daily', { id: dl.id, chon: true, reason: 'thử đại lý' })).st, 200);
  let r = await bo({}); assert.equal(r.st, 200, JSON.stringify(r.j)); assert.equal(r.j.them, 50000); const id = r.j.id;
  assert.equal((await tao(id, 10)).j.them, 0, 'mã trong bộ đã tính rồi'); assert.equal((await dl('POST', 'dl/tao', { bo: id, so: 5, luot: 10 })).st, 200);
  r = await bo({ tong: 100 }); assert.equal(r.st, 409); assert.equal(so(), 1); assert.match((await b('GET', 'admin/pt')).j.cho[0].mota, /Tạo bộ mã khuyến mãi "Bộ thử".*100 chip.*10 lượt.*100 mã.*100\.000 chip/s);
  assert.equal((await duyet(r.j.choDuyet)).st, 200); assert.equal(so(), 2); const lon = m.app.q('SELECT MAX(id) i FROM km_bo').get().i;
  assert.equal((await dl('POST', 'dl/tao', { bo: lon, so: 100, luot: 10 })).st, 200, 'đại lý dùng hết bộ đã duyệt, không phải xin');
  // Doi ten, tat, bat, ha roi nang lai trong muc da tinh: khong tinh. Nang qua thi tinh phan them; cong chung voi su kien
  ngayMoi(); for (const x of [{ ten: 'Tên khác' }, { bat: false }, { bat: true }, { tong: 20 }, { tong: 50 }]) { r = await bo({ id, ...x }); assert.equal(r.st, 200, JSON.stringify(r.j)); assert.equal(r.j.them, 0, JSON.stringify(x)); }
  assert.equal((await bo({ id, tong: 60 })).j.them, 10000); r = await bo({ id, tong: 160 }); assert.equal(r.st, 409); assert.equal((await a('POST', 'admin/promo', { promo: { on: true, type: 'gift', title: 'Quà', desc: '', reward: 'chip', amount: 90, start: '', end: '', goal: 1, suat: 1000 } })).st, 409);
  // Lenh cho cu khong de len bo vua bi tat
  assert.equal((await bo({ id, tong: 60, bat: false }, b)).st, 200); assert.equal((await duyet(r.j.choDuyet)).st, 409); assert.equal(m.app.q('SELECT bat FROM km_bo WHERE id = ?').get(id).bat, 0);
  // Ma da phat voi nhieu luot roi ha luot, nang so ma: tinh ca luot cua ma da phat
  ngayMoi(); r = await bo({ luot: 100, tong: 5 }); const c = r.j.id; assert.equal(r.j.them, 50000); assert.equal((await tao(c, 5, 100)).st, 200); assert.equal((await bo({ id: c, luot: 1, tong: 405 })).j.them, 40000);
  // Luot quay tinh theo o cao nhat; nang o cao nhat thi tinh them phan luot quay con trong bo
  ngayMoi(); r = await bo({ reward: 'spin', amount: 1, luot: 1, tong: 100 }); assert.equal(r.j.them, 10000); r = await a('POST', 'admin/phat', { khoa: 'hd:vongquay', muc: { bat: true, muc: [10, 20, 30, 50, 80, 200], capNguoi: null, capMay: 0 }, reason: 'thử mức' }); assert.equal(r.j.them, 10000, JSON.stringify(r.j));
  // Bo co tu truoc ban nay (chua tinh): quan tri tao ma thi tinh phan ma do; tat, doi ten khi tat thi khong
  ngayMoi(); m.app.q('INSERT INTO km_bo(ten, reward, amount, luot, moiDaiLy, tong, moiNguoi, tu, den, chiNhanh, bat, caps, dl, at) SELECT ten, reward, amount, 1000, moiDaiLy, 1000, moiNguoi, tu, den, chiNhanh, 1, caps, dl, at FROM km_bo WHERE id = ?').run(id); const cu = m.app.q('SELECT MAX(id) i FROM km_bo').get().i;
  assert.equal((await tao(cu, 1, 500)).j.them, 50000); assert.equal((await tao(cu, 1, 500)).st, 409); assert.equal((await dl('POST', 'dl/tao', { bo: cu, so: 1, luot: 1 })).st, 200); assert.equal((await bo({ id: cu, luot: 1000, tong: 1000, bat: false })).j.them, 0); assert.equal((await bo({ id: cu, luot: 1000, tong: 1000 })).st, 409, 'bật lại bộ chưa tính');
});

test('DEV nâng cấp: bộ mã cũ vượt mức cần duyệt bị tạm tắt, ghi nhật ký, báo quản trị, bật lại phải qua duyệt; bộ nhỏ, bộ đã tắt, bộ đã dùng hết giữ nguyên', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qd-')); xoaSau(t, dir); const lim = { canDuyet: 100000 }, app = taoDev({ dir, limits: lim }), them = (ten, luot, tong, x = {}) => Number(app.q("INSERT INTO km_bo(ten, reward, amount, luot, moiDaiLy, tong, moiNguoi, tu, den, chiNhanh, bat, caps, dl, at) VALUES(?, ?, 100, ?, 5, ?, 1, '', '', 0, ?, '[]', '[]', 1)").run(ten, x.reward || 'chip', luot, tong, x.bat ?? 1).lastInsertRowid);
  const lon = them('Lớn', 100, 10), nho = them('Nhỏ', 10, 10), tat = them('Tắt', 1000, 10, { bat: 0 }), quay = them('Quay', 10, 1, { reward: 'spin' }), het = them('Hết', 1000, 1);
  app.q("INSERT INTO km_ma(ma, bo, luot, han, at) VALUES('HETROI2222', ?, 1000, '', 1)").run(het); for (let i = 0; i < 1000; i++) app.q("INSERT INTO km_dung(at, pid, ma, bo, reward, amount) VALUES(1, ?, 'HETROI2222', ?, 'chip', 100)").run(i, het);
  app.q('ALTER TABLE km_bo DROP COLUMN tinh').run(); await app.close();
  const m = await mo(t, o => taoDev({ ...o, dir }), lim), a = await m.quan('sep'), b = await m.quan('pho'), bat = () => Object.fromEntries(m.app.q('SELECT id, bat FROM km_bo').all().map(x => [x.id, x.bat]));
  assert.deepEqual(bat(), { [lon]: 0, [nho]: 1, [tat]: 0, [quay]: 0, [het]: 1 }); assert.equal(m.app.q("SELECT COUNT(*) n FROM audit WHERE action = 'Tạm tắt bộ mã khuyến mãi'").get().n, 2); assert.match(m.app.q("SELECT GROUP_CONCAT(nd) s FROM canh_bao WHERE khoa LIKE '%|km_cu%'").get().s, /Lớn.*100\.000 chip/s);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM km_nk WHERE viec = 'Tạm tắt bộ mã'").get().n, 2);
  const BO = { id: lon, ten: 'Lớn', reward: 'chip', amount: 100, luot: 100, moiDaiLy: 5, tong: 10, moiNguoi: 1, tu: '', den: '', chiNhanh: false, bat: true, caps: [], dl: [] }, r = await a('POST', 'admin/km/bo', { bo: BO }); assert.equal(r.st, 409); assert.equal(bat()[lon], 0);
  assert.equal((await b('POST', 'admin/pt/duyet', { id: r.j.choDuyet, ok: true })).st, 200); assert.equal(bat()[lon], 1);
  await m.app.close(); const k = taoDev({ dir, limits: lim }); assert.equal(k.q('SELECT bat FROM km_bo WHERE id = ?').get(lon).bat, 1, 'đã duyệt thì mở máy lại không bị tắt nữa'); m.app.close = () => k.close();
});

test('DEV nâng cấp: nhiều bộ mã cũ nhỏ cộng lại vượt mức thì tắt từ bộ lớn nhất cho tới khi dưới mức; bộ hết hạn không tính; mở máy lại không tắt thêm', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qd-')); xoaSau(t, dir); const mo2 = () => taoDev({ dir, limits: { canDuyet: 100000 } }); let app = mo2();
  const them = (ten, luot, den = '', tinh = 0) => app.q("INSERT INTO km_bo(ten, reward, amount, luot, moiDaiLy, tong, moiNguoi, tu, den, chiNhanh, bat, caps, dl, at, tinh) VALUES(?, 'chip', 100, ?, 5, 1, 1, '', ?, 0, 1, '[]', '[]', 1, ?)").run(ten, luot, den, tinh);
  for (const [i, luot] of [400, 990, 300, 500, 200].entries()) them('Bộ ' + i, luot); them('Hết hạn', 5000, '2026-01-01'); them('Đã duyệt', 5000, '', 5000); await app.close();
  for (let lan = 0; lan < 3; lan++) { app = mo2(); assert.deepEqual(app.q('SELECT ten FROM km_bo WHERE bat = 0 ORDER BY id').all().map(x => x.ten), ['Bộ 1', 'Bộ 3']); assert.equal(app.q("SELECT COUNT(*) n FROM audit WHERE action = 'Tạm tắt bộ mã khuyến mãi'").get().n, 2); await app.close(); }
});

test('DEV nâng cấp: lượt của mã đã quá hạn không tính vào tổng, nên không tắt nhầm bộ đang chạy; mã bị khóa vẫn tính', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qd-')); xoaSau(t, dir); const mo2 = () => taoDev({ dir, limits: { canDuyet: 100000 } }); let app = mo2();
  const them = (ten, luot, han, khoa = 0) => { const id = +app.q("INSERT INTO km_bo(ten, reward, amount, luot, moiDaiLy, tong, moiNguoi, tu, den, chiNhanh, bat, caps, dl, at, tinh) VALUES(?, 'chip', 100, ?, 5, 1, 1, '', '', 0, 1, '[]', '[]', 1, 0)").run(ten, luot).lastInsertRowid; app.q('INSERT INTO km_ma(ma, bo, luot, han, khoa, at) VALUES(?, ?, ?, ?, ?, 1)').run('MA' + id, id, luot, han, khoa); };
  const tat = () => app.q('SELECT ten FROM km_bo WHERE bat = 0 ORDER BY id').all().map(x => x.ten);
  them('Đang chạy', 600, ''); them('Mã quá hạn', 500, '2026-01-01'); await app.close();
  app = mo2(); assert.deepEqual(tat(), []); them('Mã khóa', 500, '', 1); await app.close();
  app = mo2(); assert.deepEqual(tat(), ['Đang chạy']); await app.close();
});

test('DEV: hai quản trị cùng sửa một sự kiện: trang cũ không đè lên bản vừa đổi; trang quản trị gửi lại dấu', async t => {
  const m = await mo(t), a = await m.quan('sep'), b = await m.quan('pho'), lay = async (c, id) => (await c('GET', 'admin/config')).j.promos.find(x => x.id === id), gui = (c, promo) => c('POST', 'admin/promo', { promo }), kho = id => JSON.parse(m.app.q('SELECT json FROM config').get().json).promos.find(x => x.id === id);
  const tao = await gui(a, { on: true, type: 'gift', title: 'Quà chung', desc: '', reward: 'chip', amount: 100, start: '', end: '', goal: 1, suat: 10 }); assert.equal(tao.st, 200); const id = tao.j.promos[0].id;
  const cua = await lay(b, id), cuaA = await lay(a, id); assert.match(cua.cu, /^[0-9a-f]{64}$/); assert.equal(cua.cu, cuaA.cu); assert.equal(tao.j.promos[0].cu, cua.cu);
  assert.equal((await gui(a, { ...cuaA, on: false })).st, 200); assert.ok(!('cu' in kho(id)), 'dấu không lưu vào cấu hình');
  const r = await gui(b, { ...cua, title: 'Đè lên' }); assert.equal(r.st, 409); assert.match(r.j.error, /vừa được người khác sửa/); assert.deepEqual([kho(id).title, kho(id).on], ['Quà chung', false]);
  // Hai nguoi luu cung luc voi cung dau: chi mot nguoi duoc. Tai lai thi luu duoc; doi thu tu khong lam cu dau
  const nay = await lay(b, id); assert.deepEqual((await Promise.all([gui(a, { ...nay, title: 'Của A' }), gui(b, { ...nay, title: 'Của B' })])).map(x => x.st).sort(), [200, 409]);
  const moi = await lay(b, id); const x = await a('POST', 'admin/promo/order', { id, huong: 1 }); assert.equal(x.j.promos.find(p => p.id === id).cu, moi.cu); assert.equal((await gui(b, { ...moi, title: 'Của B' })).st, 200); assert.equal(kho(id).title, 'Của B');
  // Nguoi choi khong thay dau; form sua gui dau luc mo form, ban sao thi khong
  assert.ok(!(await m.khach()('GET', 'state')).j.cfg.promos.some(p => 'cu' in p)); assert.ok(fs.readFileSync(path.join(__dirname, '..', 'admin-qt.js'), 'utf8').includes("...(id && !ban ? { id, ...(v.cu && { cu: v.cu }) } : {}), type: loai"));
  const l = await mo(t, create), q = await l.quan('sep'); assert.ok(!(await q('GET', 'admin/config')).j.promos.some(p => 'cu' in p), 'LIVE không đổi');
});

test('LIVE: Chủ lưu sự kiện không cần tổng số suất, không vướng hạn mức; người khác xem test phanquyen', async t => {
  const m = await mo(t, create, { canDuyet: 10, hanMuc: 10 }), ql = await m.quan('sep');
  const r = await ql('POST', 'admin/promo', { promo: { on: true, type: 'gift', title: 'Thử', desc: '', reward: 'chip', amount: 100000, start: '', end: '', goal: 1 } }); assert.equal(r.st, 200); assert.equal(r.j.them, 0);
  assert.equal(m.app.q('SELECT TOTAL(so) n FROM pt_chip').get().n, 0);
});
