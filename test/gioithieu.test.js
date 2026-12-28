// Ma gioi thieu, cap bac, hoa hong (gioithieu.js). Chi ban DEV
const { xoa, xoaSau } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { MAC_DINH, nangHon } = require('../gioithieu.js');
const MK = 'mat-khau-thu-1', HOM_NAY = new Date().toLocaleDateString('sv');

async function mo(t, dev = true, limits = {}, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gt-'))) {
  const app = (dev ? taoDev : create)({ dir, limits: { register: 1e5, canDuyet: 1e7, ...limits } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  let tat; const dong = () => tat ??= app.close(); // test tu dong de mo lai cung kho
  t.after(async () => { await dong(); xoa(dir); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; }; const get = p => g('GET', 'api/' + p), tho = (p, b) => g('POST', 'api/' + p, b);
    // Như trang thật: gửi kèm bản đang thấy (cu). Thử thiếu cu thì dùng tho
    return { raw: p => g('GET', p), get, tho, post: async (p, b) => tho(p, p === 'admin/gt/cau' && !(b && 'cu' in b) ? { ...b, cu: (await get('admin/gt')).j?.phienBan } : b) }; };
  const nguoi = async (ten, gt, w) => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK, ...(gt && { gt }), ...(w && { w: { ...blank(), ...w } }) });
    assert.equal(r.status, 200, r.chu);
    if (dev && w?.chip) assert.equal((await c.post('dev/chip', { viec: 'set', pid: r.j.user.id, loai: 'chip', so: w.chip, key: require('node:crypto').randomUUID() })).status, 200); // Dev: đăng ký không mang chip khách
    const id = r.j.user.id, ma = dev ? (await c.get('gt/toi')).j.ma : undefined;
    return Object.assign(c, { id, ma, ver: () => app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, chip: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip, nhan: () => c.post('gt/nhan', { uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver }) });
  };
  // Mot van ban Live da chot, nhu live.js ghi
  let n = 0;
  const gocVan = Date.now() - 1000; // mốc cố định: tính lại mỗi lần thì đồng hồ nhích 1 ms là trùng mã ván
  const van = (p, dat, tra, kb = null) => app.q('INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra) VALUES(?, ?, ?, ?, ?, ?)').run(gocVan - ++n, 'baccarat', p.id, '{}', dat, tra);
  const quan = async (ten = 'quan_ly') => { await setAdmin(app, ten, MK); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200); return c; };
  const so = (pid, loai) => app.q('SELECT TOTAL(so) n FROM gt_so WHERE pid = ?' + (loai ? ' AND loai = ?' : '')).get(...loai ? [pid, loai] : [pid]).n;
  const cay = async () => { const a = await nguoi('ong_a'), b = await nguoi('ong_b', a.ma), c = await nguoi('ong_c', b.ma), d = await nguoi('ong_d', c.ma), e = await nguoi('ong_e', d.ma); return { a, b, c, d, e }; };
  return { app, dong, khach, nguoi, van, quan, so, cay };
}
const capDu = (them = {}) => ({ ...structuredClone(MAC_DINH), cap: [{ ten: 'Thanh vien', f1: 0, nhom: 0, heSo: 1, tang: 3, ql: 0 }], ...them });

test('LIVE: không có đường, không có trang, không có ô mã; đăng ký bỏ qua mã', async t => {
  const m = await mo(t, false), p = await m.nguoi('nguoi_live', 'BATKY12');
  for (const u of ['gioithieu.html', 'qt-gioithieu.html', 'gioithieu-sanh.js', 'gioithieu-web.js', 'qt-gioithieu.js', 'gioithieu.css', 'gioithieu.js']) assert.equal((await p.raw(u)).status, 404, u);
  assert.equal((await p.get('gt/toi')).status, 404); assert.equal((await p.post('gt/nhan')).status, 404);
  assert.ok(!Object.keys(m.app.routes).some(k => /\/gt\b/.test(k)));
  for (const u of ['index.html', 'admin.html']) assert.ok(!/gioithieu/.test((await p.raw(u)).chu), u);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'gt%'").get().n, 0);
});

test('DEV: mã riêng mỗi người, mã sai bị từ chối, không tự giới thiệu, không vòng', async t => {
  const m = await mo(t), { a, b, c } = await m.cay(), q = await m.quan();
  assert.match(a.ma, /^[A-Z2-9]{7}$/); assert.notEqual(a.ma, b.ma);
  assert.equal((await m.khach().post('register', { name: 'sai_ma', pass: MK, gt: 'KHONGCO' })).status, 400);
  assert.equal(m.app.q("SELECT 1 FROM players WHERE key = 'sai_ma'").get(), undefined);
  assert.equal((await b.get('gt/toi')).j.cha, 'ong_a');
  assert.match((await a.raw('index.html')).chu, /gioithieu-sanh\.js/); assert.equal((await a.raw('gioithieu.html')).status, 200);
  const gan = (id, cha) => q.post('admin/gt/gan', { id, cha, reason: 'thử gắn' });
  assert.equal((await gan(a.id, 'ong_a')).status, 400, 'tự giới thiệu');
  assert.equal((await gan(a.id, 'ong_c')).status, 400, 'vòng A -> C -> B -> A');
  assert.equal((await gan(a.id, 'ong_b')).status, 400, 'vòng A <-> B');
  assert.equal((await gan(c.id, 'ong_a')).status, 200);
  assert.equal((await c.get('gt/toi')).j.cha, 'ong_a');
});

test('chip cộng đúng theo tầng; chốt lại và nhận lại không cộng hai lần', async t => {
  const m = await mo(t), { a, b, c, d, e } = await m.cay(), q = await m.quan();
  assert.equal((await q.post('admin/gt/cau', { cau: capDu() })).status, 200);
  m.van(b, 100000, 0); m.van(c, 50000, 100000); m.van(d, 20000, 0); m.van(e, 1000000, 0);
  await q.post('admin/gt/chot'); 
  // a: 0,3% B + 0,1% C + 0,05% D; E o tang 4 khong tinh
  assert.equal(m.so(a.id, 'cuoc'), 300 + 50 + 10);
  assert.equal(m.so(b.id, 'cuoc'), 150 + 20 + 500);
  for (let i = 0; i < 3; i++) assert.equal((await q.post('admin/gt/chot')).j.them, 0);
  assert.equal(m.so(a.id, 'cuoc'), 360);
  const tong = m.so(a.id), truoc = a.chip(), kq = await Promise.all([a.nhan(), a.nhan(), a.nhan()]);
  assert.deepEqual(kq.map(r => r.status).sort(), [200, 400, 400]); assert.equal(a.chip(), truoc + tong);
  assert.equal((await a.nhan()).status, 400);
  // Choi them roi chot: chi them phan moi
  m.van(b, 100000, 0); await q.post('admin/gt/chot'); assert.equal(m.so(a.id, 'cuoc'), 660);
  // Doi nguoi gioi thieu khong lam cung mot doanh so duoc tra lai lan nua
  const n = m.app.q('SELECT TOTAL(so) n FROM gt_so WHERE tu = ? AND loai = ? AND tang = 1').get(b.id, 'cuoc').n;
  await q.post('admin/gt/gan', { id: b.id, cha: '', reason: 'gỡ ra' }); await q.post('admin/gt/gan', { id: b.id, cha: 'ong_e', reason: 'sang E' }); await q.post('admin/gt/chot');
  assert.equal(m.app.q('SELECT TOTAL(so) n FROM gt_so WHERE tu = ? AND loai = ? AND tang = 1').get(b.id, 'cuoc').n, n);
  assert.throws(() => m.app.q('DELETE FROM gt_so').run(), /chi them/);
  const { tong: t2 } = (await q.get('admin/qt/baocao')).j; assert.deepEqual([t2.nguoi.lech, t2.nguoi.lechSo], [0, 0]);
});

test('cược hai cửa đối nhau và ván hòa gần như không tính; ván quản trị sắp sẵn bị bỏ', async t => {
  const m = await mo(t), a = await m.nguoi('ong_a'), b = await m.nguoi('ong_b', a.ma), q = await m.quan();
  m.van(b, 20000, 19500); // dat hai cua: chi lech 500
  m.van(b, 10000, 10000); // hoa hoan tien
  m.van(b, 100, 3600); // trung so: chi tinh toi da bang chip dat
  m.app.q("INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb) VALUES(?, 'ma-sap-san-0000001', 'taixiu', ?, '{}', 100000, 0, 0, 1, '[]', 'bao')").run(b.id, Date.now());
  await q.post('admin/gt/chot');
  assert.equal(m.app.q('SELECT ds FROM gt_ds WHERE pid = ? AND ngay = ?').get(b.id, HOM_NAY).ds, 600);
});

test('không vượt trần người, trần hệ thống; khóa hoa hồng thì không cộng và không nhận', async t => {
  const m = await mo(t, true, { canDuyet: 1e12 }), { a, b, c } = await m.cay(), q = await m.quan();
  await q.post('admin/gt/cau', { cau: capDu({ tran: { nguoiNgay: 100, heThongNgay: 130 } }) });
  m.van(b, 1000000, 0); m.van(c, 1000000, 0);
  await q.post('admin/gt/chot'); await q.post('admin/gt/chot');
  assert.equal(m.so(a.id), 100); assert.equal(m.so(b.id), 30);
  await q.post('admin/gt/cau', { cau: capDu({ tran: { nguoiNgay: 1e6, heThongNgay: 1e9 } }) });
  assert.equal((await q.post('admin/gt/khoa', { id: a.id, khoa: true, reason: 'nghi cày' })).status, 200);
  await q.post('admin/gt/chot'); assert.equal(m.so(a.id), 100);
  assert.equal((await a.nhan()).status, 403);
  await q.post('admin/gt/khoa', { id: a.id, khoa: false, reason: 'xong' }); await q.post('admin/gt/chot');
  assert.equal(m.so(a.id), 3000 + 1000 + 1000); assert.equal((await a.nhan()).status, 200); // tang 1, tang 2, moc doanh so F1 500.000
});

test('trần hệ thống khớp sổ: hoàn tác giữa lượt chốt, chốt song song, qua ngày, hạ rồi nâng trần, kho cũ chưa có chỉ mục', async t => {
  const m = await mo(t, true, { canDuyet: 1e12 }), { a, b, c } = await m.cay(), q = await m.quan(), db = m.app.db;
  // Lùi lịch sử cấu hình 2 ngày: như bản này đã chạy từ trước hôm qua, nên hôm qua cũng chốt theo nó
  const lui = () => { db.exec('DROP TRIGGER gt_cau_ls_upd'); m.app.q('UPDATE gt_cau_ls SET at = at - ?').run(2 * 864e5); db.exec("CREATE TRIGGER gt_cau_ls_upd BEFORE UPDATE ON gt_cau_ls BEGIN SELECT RAISE(ABORT, 'so chi them'); END"); };
  const tran = async (nguoiNgay, heThongNgay) => { assert.equal((await q.post('admin/gt/cau', { cau: capDu({ mocDs: [], tran: { nguoiNgay, heThongNgay } }) })).status, 200); lui(); };
  const chot = async () => { const r = await q.post('admin/gt/chot'); assert.equal(r.status, 200, r.chu); return r.j.them; };
  const [nay, qua] = [0, 1].map(i => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); return d.toLocaleDateString('sv'); });
  const ngay = d => m.app.q('SELECT TOTAL(so) n FROM gt_so WHERE ngay = ?').get(d).n, dem = () => m.app.q('SELECT COUNT(*) n FROM gt_so').get().n;
  const ds = (d, p, n) => m.app.q('INSERT INTO gt_ds VALUES(?, ?, ?, 0) ON CONFLICT DO UPDATE SET ds = excluded.ds').run(d, p.id, n);
  // Kho cu: chua co chi muc moi thi ket qua van the
  db.exec('DROP INDEX gt_ds_pid; DROP INDEX gt_so_pid_tu; DROP INDEX gt_so_ngay_pid');
  await tran(1e6, 500); // muon moi ngay: B -> A 300; C -> B 300, C -> A 100
  for (const d of [qua, nay]) { ds(d, b, 100000); ds(d, c, 100000); }
  // Hong o dong thu ba: ca luot bi hoan tac, so trong; lan sau khong nho tong cua luot hong
  db.exec("CREATE TRIGGER thu_hong BEFORE INSERT ON gt_so WHEN (SELECT COUNT(*) FROM gt_so) >= 2 BEGIN SELECT RAISE(ABORT, 'thu hong'); END");
  assert.equal((await q.post('admin/gt/chot')).status, 500); assert.equal(dem(), 0);
  db.exec('DROP TRIGGER thu_hong');
  // Gui song song: tong them bang dung so da ghi; moi ngay mot tran rieng
  const kq = await Promise.all([chot(), chot(), chot(), a.get('gt/toi')]);
  assert.deepEqual([ngay(qua), ngay(nay)], [500, 500]);
  assert.equal(kq.slice(0, 3).reduce((s, n) => s + n, 0), 1000);
  // Ha tran duoi so da ghi: khong ghi them, khong ghi am. Nang lai: chi bu phan thieu
  await tran(1e6, 100); ds(nay, c, 200000); assert.equal(await chot(), 0); assert.equal(ngay(nay), 500);
  await tran(1e6, 650); assert.equal(await chot(), 300); assert.deepEqual([ngay(qua), ngay(nay)], [650, 650]);
  await tran(1e6, 1e9); await chot(); assert.deepEqual([ngay(qua), ngay(nay)], [700, 1100]);
  assert.equal(m.so(a.id) + m.so(b.id), 1800); assert.equal(await chot(), 0);
});

test('cấp bậc, thưởng doanh số, thưởng quản lý, chip nhận từ sự kiện', async t => {
  const m = await mo(t), a = await m.nguoi('ong_a'), b = await m.nguoi('ong_b', a.ma), c = await m.nguoi('ong_c', b.ma), q = await m.quan();
  const cau = { ...structuredClone(MAC_DINH), cap: [{ ten: 'Thanh vien', f1: 0, nhom: 0, heSo: 1, tang: 1, ql: 0 }, { ten: 'Vang', f1: 1, nhom: 100000, heSo: 2, tang: 3, ql: 10 }] };
  assert.equal((await q.post('admin/gt/cau', { cau })).status, 200);
  m.van(b, 100000, 0); m.van(c, 10000, 0);
  m.app.q("INSERT INTO sk_nhan(at, pid, promo, slot, reward, amount) VALUES(?, ?, 'x', '', 'chip', 1000)").run(Date.now(), b.id);
  await q.post('admin/gt/chot');
  assert.equal((await a.get('gt/toi')).j.cap, 1);
  assert.equal(m.so(a.id, 'cuoc'), 600 + 20); // 0,3% x2 tren B, 0,1% x2 tren C
  assert.equal(m.so(a.id, 'nhan'), 20); // 1% x2 tren 1000 chip qua
  assert.equal(m.so(a.id, 'doanhso'), 200); // moc 100.000
  assert.equal(m.so(b.id, 'cuoc'), 30); assert.equal(m.so(a.id, 'quanly'), 3); // 10% cua 30
  await q.post('admin/gt/chot'); assert.equal(m.so(a.id), 620 + 20 + 200 + 3);
});

test('trang người chơi: mã, hoa hồng từng người được giới thiệu, tổng, và mức hưởng đúng cái máy chủ trả', async t => {
  const m = await mo(t), a = await m.nguoi('ong_a'), b = await m.nguoi('ong_b', a.ma), c = await m.nguoi('ong_c', a.ma), d = await m.nguoi('ong_d', b.ma), q = await m.quan();
  const cau = { ...structuredClone(MAC_DINH), cap: [{ ten: 'Thanh vien', f1: 0, nhom: 0, heSo: 2, tang: 1, ql: 0 }, { ten: 'Vang', f1: 9, nhom: 900000, heSo: 3, tang: 3, ql: 5 }] };
  await q.post('admin/gt/cau', { cau });
  m.van(b, 100000, 0); m.van(c, 50000, 0); m.van(d, 70000, 0); await q.post('admin/gt/chot');
  const x = (await a.get('gt/toi')).j;
  assert.equal(x.ma, a.ma);
  assert.deepEqual(x.ds.map(k => [k.cuoc, k.nhan, k.ql]), [[[0.6, 0, 0], [2], 0], [[0.9, 0.3, 0.15], [3], 5]]);
  assert.deepEqual(x.f1.map(y => [y.ten, y.hh, y.hoatDong]), [['ong_b', 600, true], ['ong_c', 300, true]]); // dung muc 0,6% hien o cap dang giu
  assert.deepEqual([x.nguon.tang, x.nguon.doanhso, x.nguon.tong, x.cho], [[900, 0, 0], 200, 1100, 1100]);
  assert.equal(x.dsThang, 150000);
});

test('trò nhiều bước: tính theo cả ván, rút non không cày được hoa hồng; ván sắp sẵn bị bỏ', async t => {
  const m = await mo(t), a = await m.nguoi('ong_a'), b = await m.nguoi('ong_b', a.ma, { chip: 100000 }), q = await m.quan();
  const buoc = async cuoc => { const r = await b.post('choi', { uid: b.id, ver: b.ver(), ma: crypto.randomUUID(), tro: 'dieu', cuoc }); assert.equal(r.status, 200, r.chu); return r.j; };
  const doanhSo = async () => { await q.post('admin/gt/chot'); return m.app.q('SELECT TOTAL(ds) n FROM gt_ds WHERE pid = ?').get(b.id).n; };
  // Dieu tu thu o x1.01: dat 1.000, nhan 1.010. Dong dat (tra 0) va dong tra (dat 0) la cua cung mot van
  let r;
  for (let i = 0; i < 50 && (!r || r.kq.live.done); i++) r = await buoc({ viec: 'mo', muc: 1000, auto: 101 });
  const g = JSON.parse(m.app.q("SELECT g FROM choi_do WHERE pid = ? AND tro = 'dieu'").get(b.id).g);
  m.app.q("UPDATE choi_do SET g = ? WHERE pid = ? AND tro = 'dieu'").run(JSON.stringify({ ...g, c: 5000, t0: Date.now() - 10000 }), b.id);
  const truoc = await doanhSo(); // van chua chot: chua tinh
  r = await buoc({ viec: 'xem', van: r.kq.live.van, buoc: r.kq.live.buoc });
  assert.equal(r.tra, 1010);
  const xong = m.app.q("SELECT TOTAL(MIN(1000, ABS(json_extract(kq, '$.live.back') - 1000))) n FROM choi_van WHERE pid = ? AND json_extract(kq, '$.live.done') AND json_extract(kq, '$.live.back') IS NOT NULL").get(b.id).n;
  assert.equal(await doanhSo(), xong); // moi van lo tinh ca 1.000, van thang x1.01 chi tinh 10
  assert.equal(xong - truoc, 10);
  // Me luoi ban ca, nhu choi.js ghi: phi phao, mot loat dan, keo luoi. Tong dat 300, nhan 280: chi tinh 20
  const dong = (dat, tra, kq, kb = null) => m.app.q('INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb) VALUES(?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)').run(b.id, crypto.randomUUID(), 'luoi', Date.now(), '{}', dat, tra, JSON.stringify(kq), kb);
  const me = (kb = null) => {
    dong(100, 0, { nhieu: 1, tong: 0, live: { done: false, bet: 100, back: 0 } }, kb);
    dong(200, 280, { nhieu: 1, tong: 0, live: { done: false, bet: 300, back: 280 } }, kb);
    dong(0, 0, { nhieu: 1, tong: 300, thu: 280, live: { done: true, bet: 300, back: 280 } }, kb);
  };
  me(); assert.equal(await doanhSo(), xong + 20);
  me('sap'); assert.equal(await doanhSo(), xong + 20, 'mẻ có viên sắp sẵn bị bỏ');
});

test('ván bàn bị ép bài (dev/ban-may-chu.js) không tính doanh số', async t => {
  const m = await mo(t), a = await m.nguoi('ong_a'), b = await m.nguoi('ong_b', a.ma, { chip: 100000 }), q = await m.quan(), ban = 'may00001-xidach';
  assert.equal((await b.post('dev/ban/nhip', { ban, tro: 'xidach', tt: {}, may: true, nguoi: 'ong_b' })).status, 200);
  assert.equal((await q.post('admin/ban/vao', { ban })).status, 200);
  assert.equal((await q.post('admin/ban/dat', { ban, ghe: { 0: { la: [[10, 0], [10, 1]] }, 1: { la: [[10, 2], [7, 0]] } } })).status, 200);
  const choi = async cuoc => { const r = await b.post('choi', { uid: b.id, ver: b.ver(), ma: crypto.randomUUID(), tro: 'xidach', cuoc }); assert.equal(r.status, 200, r.chu); return r.j; };
  let r = await choi({ viec: 'mo', muc: 100 });
  r = await choi({ viec: 'dung', van: r.kq.live.van, buoc: r.kq.live.buoc });
  assert.deepEqual([r.kb, r.tra], ['epbai', 190]);
  await q.post('admin/gt/chot');
  assert.equal(m.app.q('SELECT TOTAL(ds) n FROM gt_ds WHERE pid = ?').get(b.id).n, 0);
  assert.equal(m.so(a.id), 0);
});

test('cấu hình vô lý bị từ chối; đường quản trị cần đăng nhập quản trị', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_thuong'), q = await m.quan();
  for (const x of [{ tyLe: [6] }, { tyLe: [3, 2, 1] }, { tyLe: [-1] }, { cap: [] }, { tran: { nguoiNgay: -1, heThongNgay: 0 } }, { mocDs: [{ ds: 1000, thuong: 1000 }] }]) assert.equal((await q.post('admin/gt/cau', { cau: { ...structuredClone(MAC_DINH), ...x } })).status, 400, JSON.stringify(x));
  for (const [k, r] of Object.entries(m.app.routes).filter(([k]) => k.includes('/admin/gt'))) {
    assert.equal(r.role, 'admin', k); const [g, d] = k.split(' ');
    for (const c of [m.khach(), p]) assert.equal((await (g === 'GET' ? c.get(d.slice(5)) : c.post(d.slice(5)))).status, 401, k);
  }
});

test('nghi tài khoản ảo: hai địa chỉ IPv6 cùng /64 tính là một mạng; khác /64 thì không', async t => {
  const m = await mo(t), app = m.app, khong = () => {};
  const gt = require('../gioithieu.js').gan({ store: app, Err: Error, mine: khong, putW: khong, player: () => ({}), admin: () => ({}), getPlayer: khong, reason: khong, lim: { take: khong }, qt: app.qt });
  const a = await m.nguoi('ong_a'), b = await m.nguoi('ong_b'), c = await m.nguoi('ong_c'), nghi = p => app.q('SELECT nghi FROM gt_tv WHERE pid = ?').get(p.id).nghi;
  gt.dangKy({ ip: '2001:db8:1:2::1', body: {} }, a.id);
  gt.dangKy({ ip: '2001:db8:1:2:aaaa:bbbb:cccc:dddd', body: { gt: a.ma } }, b.id);
  gt.dangKy({ ip: '2001:db8:1:3::1', body: { gt: a.ma } }, c.id);
  assert.deepEqual([nghi(b), nghi(c)], [1, 0]);
  gt.dong();
});

test('nghi tài khoản ảo: người giới thiệu ghi địa chỉ kiểu cũ (trước khi băm có khóa) vẫn bị kiểm cùng mạng', async t => {
  const m = await mo(t), app = m.app, khong = () => {};
  const gt = require('../gioithieu.js').gan({ store: app, Err: Error, mine: khong, putW: khong, player: () => ({}), admin: () => ({}), getPlayer: khong, reason: khong, lim: { take: khong }, qt: app.qt });
  const a = await m.nguoi('ong_a'), b = await m.nguoi('ong_b'), c = await m.nguoi('ong_c'), nghi = p => app.q('SELECT nghi FROM gt_tv WHERE pid = ?').get(p.id).nghi;
  app.q('UPDATE gt_tv SET ip = ? WHERE pid = ?').run(crypto.createHash('sha256').update('gt|203.0.113.7').digest('hex').slice(0, 24), a.id);
  gt.dangKy({ ip: '203.0.113.7', body: { gt: a.ma } }, b.id);
  gt.dangKy({ ip: '203.0.113.8', body: { gt: a.ma } }, c.id);
  assert.deepEqual([nghi(b), nghi(c)], [1, 0]);
  gt.dong();
});

test('sảnh DEV: ô mã giới thiệu hiện ở form đăng ký dù không có ô chuyển tiến độ, không hiện ở form đăng nhập', () => {
  const doc = f => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', f), 'utf8');
  assert.match(doc('g/net.js'), /name="pass" type="password"[^>]*autocomplete="\$\{reg \? 'new-password' : 'current-password'\}"/); // dau hieu gioithieu-sanh.js dua vao
  const thu = autocomplete => {
    let doi; const o = {}, els = { pass: { autocomplete } };
    const f = { elements: els, querySelector: () => ({ insertAdjacentHTML: (_, h) => { o.html = h; els.ma_gt = {}; } }) };
    const body = { querySelector: s => s === 'form.tkf' ? f : null };
    require('node:vm').runInNewContext(doc('gioithieu-sanh.js'), { URLSearchParams, location: { search: '?gt=MOI123' }, document: { getElementById: id => id === 'body' ? body : { insertAdjacentHTML() {} } }, MutationObserver: class { constructor(g) { doi = g; } observe() {} } });
    doi(); doi(); return { html: o.html, gt: els.ma_gt?.value };
  };
  const r = thu('new-password'); assert.match(r.html, /name="ma_gt"/); assert.equal(r.gt, 'MOI123');
  assert.equal(thu('current-password').html, undefined);
});

test('so hai cấu hình: mọi kiểu nới đều tính là nâng, siết thì không', () => {
  const goc = structuredClone(MAC_DINH), doi = fn => { const c = structuredClone(MAC_DINH); fn(c); return c; };
  for (const [ten, fn] of Object.entries({
    'tỉ lệ F1': c => { c.tyLe[0] = 0.31; }, 'thêm tầng': c => { c.tyLe.push(0.01); }, 'chip nhận': c => { c.tyLeNhan.push(0.1); }, 'hệ số cấp': c => { c.cap[2].heSo = 1.21; }, 'tới tầng': c => { c.cap[0].tang = 2; }, 'quản lý': c => { c.cap[3].ql = 6; },
    'hạ điều kiện cấp': c => { c.cap[1].nhom = 40000; c.cap[1].tang = 2; }, 'hạ F1': c => { c.cap[4].f1 = 19; }, 'mốc rẻ hơn': c => { c.mocDs[0].ds = 90000; }, 'thưởng mốc': c => { c.mocDs[2].thuong++; }, 'thêm mốc': c => { c.mocDs.push({ ds: 3e6, thuong: 5000 }); },
    'trần người': c => { c.tran.nguoiNgay++; }, 'trần máy': c => { c.tran.heThongNgay++; }, 'bỏ chặn mạng': c => { c.chanCungMang = false; }, 'F1 hoạt động': c => { c.f1Toi--; }, 'giữ cấp lâu hơn': c => { c.giuNgay++; },
  })) assert.equal(nangHon(goc, doi(fn)), true, ten);
  for (const [ten, fn] of Object.entries({ 'y nguyên': () => {}, 'hạ tỉ lệ': c => { c.tyLe = [0.1, 0.1]; }, 'bỏ cấp cao': c => { c.cap.pop(); }, 'khó lên hơn': c => { c.cap[4].f1 = 30; }, 'bỏ mốc': c => { c.mocDs.pop(); }, 'hạ trần': c => { c.tran.heThongNgay = 5; }, 'đổi tên': c => { c.cap[1].ten = 'Đồng Mới'; }, tắt: c => { c.bat = false; c.tyLe = [1]; } })) assert.equal(nangHon(goc, doi(fn)), false, ten);
  assert.equal(nangHon(doi(c => { c.bat = false; }), goc), true, 'bật lại');
});

test('nâng hoa hồng tính trần × 30 ngày vào ngưỡng người thứ hai; trang cũ và lệnh chờ cũ không đè; hạ thì không cần duyệt', async t => {
  const m = await mo(t), a = await m.quan('sep'), b = await m.quan('pho'), doi = (f1, tran = 100000) => { const c = structuredClone(MAC_DINH); c.tyLe[0] = f1; c.tran.heThongNgay = tran; return c; };
  const dang = async () => (await a.get('admin/gt')).j, dau = (await dang()).phienBan;
  const x = (await a.post('admin/gt/xem', { cau: doi(0.4) })).j; assert.deepEqual([x.them, x.canDuyet], [3000000, false]); assert.match(x.khac.join(), /F1 trên cược 0,3% → 0,4%/); assert.equal((await dang()).cau.tyLe[0], 0.3, 'xem trước không lưu');
  const kq = await Promise.all([a.post('admin/gt/cau', { cau: doi(0.4), cu: dau }), b.post('admin/gt/cau', { cau: doi(0.5), cu: dau })]); assert.deepEqual(kq.map(r => r.status).sort(), [200, 409]);
  assert.equal((await a.post('admin/gt/cau', { cau: doi(0.2) })).status, 200, 'hạ');
  assert.equal((await a.post('admin/gt/cau', { cau: doi(0.3) })).status, 200); assert.equal((await b.post('admin/gt/cau', { cau: doi(0.31) })).status, 200);
  const r = await a.post('admin/gt/cau', { cau: doi(0.32) }); assert.equal(r.status, 409, 'lần nâng thứ tư: 12 triệu'); assert.ok(r.j.choDuyet); assert.equal((await dang()).cau.tyLe[0], 0.31);
  assert.equal((await b.post('admin/pt/duyet', { id: r.j.choDuyet, ok: true })).status, 200); assert.equal((await dang()).cau.tyLe[0], 0.32);
  const r2 = await a.post('admin/gt/cau', { cau: doi(0.33, 400000) }); assert.ok(r2.j.choDuyet); assert.equal((await b.post('admin/gt/cau', { cau: doi(0.1) })).status, 200);
  assert.equal((await b.post('admin/pt/duyet', { id: r2.j.choDuyet, ok: true })).status, 409); assert.equal((await dang()).cau.tyLe[0], 0.1);
  assert.match((await dang()).lichSu[0].detail, /F1 trên cược 0,32% → 0,1%/);
});

test('đổi tỉ lệ không tính lại ngày đã qua; phần cược trước lúc hạ mức vẫn hưởng mức cũ; xem trước khớp số chốt thật', async t => {
  const m = await mo(t, true, { canDuyet: 1e12 }), a = await m.nguoi('ong_a'), b = await m.nguoi('ong_b', a.ma), c = await m.nguoi('ong_c', b.ma), q = await m.quan(), app = m.app, khong = () => {};
  const gt = require('../gioithieu.js').gan({ store: app, Err: Error, mine: khong, putW: khong, player: () => ({}), admin: () => ({}), getPlayer: khong, reason: khong, lim: { take: khong }, qt: app.qt }); t.after(() => gt.dong());
  const cau = (tyLe, them = {}) => capDu({ tyLe, mocDs: [], tran: { nguoiNgay: 1e6, heThongNgay: 1e9 }, ...them }), luu = async x => { const r = await q.post('admin/gt/cau', { cau: x }); assert.equal(r.status, 200, r.chu); };
  const ngayLui = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv'); };
  await luu(cau([0.3, 0.1]));
  // Lui lich su ve 40 ngay truoc: nhu may da chay ban nay tu lau
  app.db.exec('DROP TRIGGER gt_cau_ls_upd'); app.q('UPDATE gt_cau_ls SET at = at - ?').run(40 * 864e5); app.db.exec("CREATE TRIGGER gt_cau_ls_upd BEFORE UPDATE ON gt_cau_ls BEGIN SELECT RAISE(ABORT, 'so chi them'); END");
  for (let i = 7; i >= 1; i--) { app.q('INSERT INTO gt_ds VALUES(?, ?, ?, ?)').run(ngayLui(i), b.id, 10000 * i + 333, 555); app.q('INSERT INTO gt_ds VALUES(?, ?, ?, 0)').run(ngayLui(i), c.id, 7777); }
  const chotCu = () => app.tx(() => gt.chotGan(7)), tong = () => app.q('SELECT TOTAL(so) n FROM gt_so WHERE ngay < ?').get(ngayLui(0)).n;
  chotCu(); const n = tong(); assert.ok(n > 0); assert.equal(gt.uoc(cau([0.3, 0.1])).tong, n, 'xem trước = số chốt thật của các ngày đó');
  const xem = (await q.post('admin/gt/xem', { cau: cau([0.9, 0.3]) })).j; assert.equal(xem.cu.tong, n); assert.ok(xem.moi.tong > 2.5 * n);
  m.van(b, 100000, 0); await luu(cau([0.1])); // van nay cuoc luc con 0,3%
  assert.equal(app.q("SELECT TOTAL(so) n FROM gt_so WHERE ngay = ? AND pid = ? AND loai = 'cuoc'").get(HOM_NAY, a.id).n, 300);
  await luu(cau([0.9, 0.3], { cap: [{ ten: 'Mot', f1: 0, nhom: 0, heSo: 1, tang: 3, ql: 0 }, { ten: 'Hai', f1: 1, nhom: 1, heSo: 1.5, tang: 3, ql: 10 }] }));
  assert.equal(chotCu() > 0, true); assert.equal(tong(), n, 'ngày đã qua giữ mức của ngày đó, kể cả khi thêm cấp');
  await luu({ ...cau([0.9, 0.3]), bat: false }); assert.equal(chotCu(), 0, 'tắt là ngừng');
  assert.throws(() => app.q('DELETE FROM gt_cau_ls').run(), /chi them/);
  const cho = (await a.get('gt/toi')).j.cho, truoc = a.chip(); assert.equal((await a.nhan()).status, 200); assert.equal(a.chip(), truoc + cho); await b.nhan();
  const { tong: t2 } = (await q.get('admin/qt/baocao')).j; assert.deepEqual([t2.nguoi.lech, t2.nguoi.lechSo], [0, 0]);
});

test('kho cũ vừa nâng cấp: nâng hoa hồng không trả bù cho ngày đã qua, kể cả sau khi mở lại máy', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gt-cu-')); xoaSau(t, dir);
  let m = await mo(t, true, {}, dir); const a = await m.nguoi('ong_a'), b = await m.nguoi('ong_b', a.ma);
  for (let i = 7; i >= 1; i--) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); m.app.q('INSERT INTO gt_ds VALUES(?, ?, 500000, 0)').run(d.toLocaleDateString('sv'), b.id); }
  const tatLau = () => m.app.q('UPDATE gt_chot SET ngay = ?').run(new Date(Date.now() - 7 * 864e5).toLocaleDateString('sv')); // như máy tắt 7 ngày
  m.app.db.exec('DROP TABLE gt_cau_ls'); tatLau(); await m.dong(); // kho cu chua co lich su
  m = await mo(t, true, {}, dir); const tong = () => m.app.q("SELECT TOTAL(so) n FROM gt_so WHERE loai = 'cuoc'").get().n; assert.equal(tong(), 7 * 1500, 'bản đang chạy: 0,3%');
  const q = await m.quan(), cau = structuredClone(MAC_DINH); cau.tyLe = [2, 0.1, 0.05]; const r = await q.post('admin/gt/cau', { cau }); assert.equal(r.status, 200, r.chu);
  await q.post('admin/gt/chot'); assert.equal(tong(), 10500); tatLau(); await m.dong(); m = await mo(t, true, {}, dir); assert.equal(tong(), 10500, 'mở lại máy chốt 7 ngày cũng không bù');
});

test('lưu hoa hồng thiếu bản đang thấy thì từ chối, không đè bản người khác vừa lưu', async t => {
  const m = await mo(t), q = await m.quan(), c = structuredClone(MAC_DINH); c.tyLe[0] = 0.1; assert.equal((await q.post('admin/gt/cau', { cau: c })).status, 200);
  for (const cu of [undefined, null, '']) { const r = await q.tho('admin/gt/cau', { cau: { ...structuredClone(MAC_DINH), f1Toi: 1500 }, cu }); assert.equal(r.status, 409, r.chu); assert.match(r.j.error, /Tải lại trang/); }
  assert.equal((await q.get('admin/gt')).j.cau.tyLe[0], 0.1);
});

const ngayTruoc = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv'); };
test('mở lại máy không trả bù ngày đã chốt cho người vừa lên cấp; kho cũ chưa có mốc cũng vậy; máy tắt thật thì bù đúng số ngày', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gt-bu-')); xoaSau(t, dir);
  let m = await mo(t, true, {}, dir); const a = await m.nguoi('ong_a'), f1 = []; for (let i = 0; i < 3; i++) f1.push(await m.nguoi('con_' + i, a.ma)); const f2 = await m.nguoi('chau_x', f1[0].ma);
  // Bảy ngày qua F2 của A cược nhiều, lúc đó A chưa được hưởng tầng 2. Hôm nay A lên Đồng
  for (let i = 7; i >= 1; i--) m.app.q('INSERT INTO gt_ds VALUES(?, ?, 1000000, 0)').run(ngayTruoc(i), f2.id);
  for (const p of f1) m.van(p, 20000, 0);
  const q = await m.quan(); for (let i = 0; i < 3; i++) await q.post('admin/gt/chot');
  assert.equal((await a.get('gt/toi')).j.cap, 1); const n = m.so(a.id); assert.equal(n, 180 + 1000, 'hôm nay và tầng 2 của hôm qua');
  const moLai = async truoc => { truoc?.(); await m.dong(); m = await mo(t, true, {}, dir); return m.so(a.id); };
  assert.equal(await moLai(), n); assert.equal(await moLai(() => m.app.db.exec('DROP TABLE gt_chot')), n, 'kho cũ chưa có mốc');
  assert.equal(await moLai(() => m.app.q('UPDATE gt_chot SET ngay = ?').run(ngayTruoc(3))), n + 2000, 'tắt từ 3 ngày trước: bù thêm hai ngày'); assert.equal(await moLai(), n + 2000);
});

test('hoa hồng chờ nhiều hơn trần phát ngày: nhận phần còn trong trần, phần dư vẫn chờ, không mất, không trả hai lần', async t => {
  const m = await mo(t), { a, b } = await m.cay(), q = await m.quan(); m.van(b, 1000000, 0); await q.post('admin/gt/chot');
  const tong = m.so(a.id), tran = async (capNguoi, capMay = null, bat = true) => assert.equal((await q.post('admin/phat', { khoa: 'hd:gioithieu', muc: { bat, muc: null, capNguoi, capMay }, reason: 'thử trần' })).status, 200), cho = async () => (await a.get('gt/toi')).j.cho;
  assert.equal(tong, 4000); await tran(1000);
  const kq = await Promise.all([a.nhan(), a.nhan(), a.nhan()]); assert.equal(kq.filter(r => r.status === 200).length, 1); assert.deepEqual([a.chip(), await cho()], [1000, 3000]);
  const het = await a.nhan(); assert.equal(het.status, 400); assert.match(het.j.error, /Hôm nay bạn đã nhận đủ mức/);
  await tran(null, 1500); assert.equal((await a.nhan()).j.so, 500); assert.match((await a.nhan()).j.error, /đã phát hết mức/);
  await tran(null, null, false); assert.match((await a.nhan()).j.error, /tạm dừng/); assert.equal(await cho(), 2500);
  await tran(null); const r = await a.nhan(); assert.deepEqual([r.j.so, r.j.con, a.chip(), await cho()], [2500, 0, tong, 0]); assert.equal((await a.nhan()).status, 400);
  const { tong: t2 } = (await q.get('admin/qt/baocao')).j; assert.deepEqual([t2.nguoi.lech, t2.nguoi.lechSo], [0, 0]); assert.deepEqual(m.app.soCai.doiChieu().lech, []);
});

test('đổi người giới thiệu: thưởng quản lý không trả lại phần cha cũ đã hưởng, cha mới chỉ tính từ lúc gắn', async t => {
  const m = await mo(t, true, { canDuyet: 1e12 }), a = await m.nguoi('cha_cu'), z = await m.nguoi('cha_moi'), b = await m.nguoi('con_b', a.ma), c = await m.nguoi('chau_c', b.ma), q = await m.quan();
  await q.post('admin/gt/cau', { cau: capDu({ mocDs: [], cap: [{ ten: 'Quan ly', f1: 0, nhom: 0, heSo: 1, tang: 1, ql: 10 }] }) });
  m.app.db.exec('DROP TRIGGER gt_cau_ls_upd'); m.app.q('UPDATE gt_cau_ls SET at = at - ?').run(3 * 864e5); // hôm qua cũng chốt theo bản này
  const gan = async cha => assert.equal((await q.post('admin/gt/gan', { id: b.id, cha, reason: 'thử gắn' })).status, 200), ql = () => [m.so(a.id, 'quanly'), m.so(z.id, 'quanly')];
  m.app.q('INSERT INTO gt_ds VALUES(?, ?, 1000000, 0)').run(ngayTruoc(1), c.id); m.van(c, 100000, 0); await q.post('admin/gt/chot'); assert.deepEqual(ql(), [330, 0]);
  await gan(''); await gan('cha_cu'); await q.post('admin/gt/chot'); assert.deepEqual(ql(), [330, 0], 'gỡ rồi gắn lại đúng cha cũ');
  await gan('cha_moi'); await q.post('admin/gt/chot'); assert.deepEqual(ql(), [330, 0]);
  m.van(c, 100000, 0); await q.post('admin/gt/chot'); assert.deepEqual(ql(), [330, 30], 'phần mới phát sinh thuộc cha mới');
  // Kho cũ: bảng chưa có cột hh vẫn mở được
  m.app.db.exec('ALTER TABLE gt_gan DROP COLUMN hh'); const khong = () => {};
  require('../gioithieu.js').gan({ store: m.app, Err: Error, mine: khong, putW: khong, player: () => ({}), admin: () => ({}), getPlayer: khong, reason: khong, lim: { take: khong }, qt: m.app.qt }).dong(); assert.equal(m.app.q('SELECT hh FROM gt_gan WHERE pid = ?').get(b.id).hh, 0);
});

test('đổi người giới thiệu: hoa hồng của người mới chỉ tính phần cược có từ lúc gắn, kể cả tầng dưới; người cũ giữ phần đã có', async t => {
  const m = await mo(t, true, { canDuyet: 1e12 }), cu = await m.nguoi('cha_cu'), moi = await m.nguoi('cha_moi'), b = await m.nguoi('con_b', cu.ma), c = await m.nguoi('chau_c', b.ma), x = await m.nguoi('khong_cha'), q = await m.quan();
  await q.post('admin/gt/cau', { cau: capDu({ mocDs: [], cap: [{ ten: 'Thường', f1: 0, nhom: 0, heSo: 1, tang: 3, ql: 0 }, { ten: 'Cao', f1: 50, nhom: 0, heSo: 3, tang: 3, ql: 0 }] }) });
  m.app.db.exec('DROP TRIGGER gt_cau_ls_upd'); m.app.q('UPDATE gt_cau_ls SET at = at - ?').run(3 * 864e5); m.app.q('UPDATE gt_tv SET cap = 1, cap_luc = ? WHERE pid = ?').run(Date.now(), moi.id); // hệ số cao hơn: không được bù phần chênh
  for (const p of [b, c, x]) { m.app.q('INSERT INTO gt_ds VALUES(?, ?, 100000, 0)').run(ngayTruoc(1), p.id); m.van(p, 100000, 0); }
  const so = () => [m.so(cu.id, 'cuoc'), m.so(moi.id, 'cuoc')], gan = async (id, cha) => assert.equal((await q.post('admin/gt/gan', { id, cha, reason: 'thử gắn' })).status, 200), chot = () => q.post('admin/gt/chot');
  await chot(); assert.deepEqual(so(), [800, 0], 'hai ngày, mỗi ngày 300 của B và 100 của C');
  await gan(b.id, 'cha_moi'); await gan(x.id, 'cha_moi'); await chot(); await chot(); assert.deepEqual(so(), [800, 0], 'không ai cược thêm thì không ai được thêm');
  m.van(b, 100000, 0); m.van(c, 100000, 0); m.van(x, 100000, 0); await chot(); await chot(); assert.deepEqual(so(), [800, 900 + 300 + 900], 'phần mới tính đủ, không bị trừ phần người cũ đã nhận');
  await gan(b.id, 'cha_cu'); await chot(); assert.deepEqual(so(), [800, 2100]); m.van(b, 100000, 0); await chot(); assert.deepEqual(so(), [1100, 2100], 'chuyển về người cũ cũng chỉ tính phần mới');
  await gan(c.id, ''); m.van(c, 100000, 0); await gan(b.id, 'cha_moi'); await gan(c.id, 'con_b'); await chot(); assert.deepEqual(so(), [1100, 2100], 'cháu tạm gỡ lúc cha nó đổi chỗ: phần cược trước đó không trả cho người mới');
  m.van(c, 100000, 0); await chot(); assert.deepEqual(so(), [1100, 2400]);
});
