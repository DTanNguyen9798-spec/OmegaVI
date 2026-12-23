// Trang Bao cao: phep tinh (baocao-tinh.js), lich su gia lap cua DEV tinh, va duong qt/bc, qt/phi cua may chu
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const BC = require('../baocao-tinh.js'), GL = require('../dev/bc-gialap.js'), { create, setAdmin, blank } = require('../server.js');
const goc = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(goc, f), 'utf8');

test('ngày và kỳ trước: cùng số ngày, qua tháng, qua năm', () => {
  assert.equal(BC.cong('2026-03-01', -1), '2026-02-28'); assert.equal(BC.soNgay('2026-12-30', '2027-01-02'), 4);
  assert.deepEqual(BC.kyTruoc('2027-01-01', '2027-01-07'), ['2026-12-25', '2026-12-31']); assert.deepEqual(BC.kyTruoc('2026-05-05', '2026-05-05'), ['2026-05-04', '2026-05-04']);
});

test('chỉ số: ngày trống bằng 0, tỉ lệ trả, trung bình, so kỳ trước', () => {
  const c = BC.chuoi([{ day: '2026-05-02', dat: 1000, tra: 950, van: 10, choi: 2, moi: 1 }], '2026-05-01', '2026-05-03');
  assert.deepEqual(c.map(x => [x.day, x.dat, x.lech]), [['2026-05-01', 0, 0], ['2026-05-02', 1000, 50], ['2026-05-03', 0, 0]]);
  assert.deepEqual(BC.chiSo(c, 2), { choi: 2, moi: 1, van: 10, dat: 1000, tra: 950, lech: 50, tiLe: .95, datMoiNguoi: 500, vanMoiNguoi: 5 });
  const r = BC.chiSo(BC.chuoi([], '2026-05-01', '2026-05-01'), 0); assert.deepEqual([r.tiLe, r.datMoiNguoi], [null, null]);
  assert.equal(BC.doi(120, 100), .2); assert.equal(BC.doi(5, 0), null); assert.equal(BC.doi(-50, -100), .5);
});

test('mức đặt: ưu tiên mức quản trị, không có thì trung bình mặc định, tính theo chip đặt', () => {
  const md = { a: [['x', .9], ['y', .98]], b: [['x', .96]] };
  assert.equal(BC.mucTro('a', {}, md), .94); assert.equal(BC.mucTro('a', { a: 97.5 }, md), .975); assert.equal(BC.mucTro('phom', {}, md), null);
  assert.ok(Math.abs(BC.mucChung([{ tro: 'a', dat: 100 }, { tro: 'b', dat: 300 }, { tro: 'phom', dat: 999 }], {}, md) - .955) < 1e-9);
});

test('tiền thật: doanh thu theo ngày và đối tác, chi phí chia theo tháng, lãi lỗ', () => {
  const qc = [{ day: '2026-04-01', ten: 'A', hien: 10, bam: 1, tien: 100000000 }, { day: '2026-04-02', ten: 'B', hien: 5, bam: 0, tien: 25000000 }, { day: '2026-03-01', ten: 'A', hien: 1, bam: 1, tien: 9e9 }];
  const phi = [{ day: '2026-04-20', tien: 300000, thang: 1 }, { day: '2026-04-02', tien: 40000, thang: 0 }, { day: '2026-05-01', tien: 1e6, thang: 0 }];
  const t = BC.tienThat(qc, phi, '2026-04-01', '2026-04-03');
  assert.deepEqual(t.ngay.map(x => [x.doanhThu, x.chiPhi, x.lai]), [[100000, 10000, 90000], [25000, 50000, -25000], [0, 10000, -10000]]);
  assert.deepEqual([t.doanhThu, t.chiPhi, t.lai], [125000, 70000, 55000]); assert.deepEqual(t.doiTac.map(x => [x.ten, x.tien, x.ngay]), [['A', 100000, [100000, 0, 0]], ['B', 25000, [0, 25000, 0]]]);
});

test('gộp nhật ký: người khác nhau trong kỳ, kỳ trước, giờ, người mới, thắng thua', () => {
  const d = (day, pid, dat, tra, tro = 'a', gio = 8) => ({ day, gio, pid, tro, dat, tra, van: 1 });
  const r = BC.gop([d('2026-05-03', 1, 100, 300), d('2026-05-04', 1, 100, 0), d('2026-05-04', 2, 500, 100, 'b', 20), d('2026-05-02', 3, 50, 50), d('2026-04-01', 4, 9, 9)],
    new Map([[1, '2026-05-03'], [3, '2026-05-01']]), id => 'n' + id, '2026-05-03', '2026-05-04', '2026-05-01', '2026-05-02');
  assert.deepEqual(r.choi, [2, 1]); assert.deepEqual(r.ngay.map(x => [x.day, x.choi, x.moi, x.dat]), [['2026-05-01', 0, 1, 0], ['2026-05-02', 1, 0, 50], ['2026-05-03', 1, 1, 100], ['2026-05-04', 2, 0, 600]]);
  assert.deepEqual(r.tro.map(x => [x.tro, x.dat, x.nguoi]), [['b', 500, 1], ['a', 200, 1]]); assert.deepEqual(r.gio.map(x => [x.gio, x.van]), [[8, 2], [20, 1]]);
  assert.deepEqual(r.thang.map(x => [x.name, x.tra - x.dat]), [['n1', 100]]); assert.deepEqual(r.thua.map(x => x.name), ['n2']);
});

test('CSV: dấu UTF-8, bọc dấu phẩy, chặn công thức, số âm giữ nguyên', () => {
  assert.equal(BC.csv(['a', 'b'], [['=1+1', -5], ['x,y', 'n"']]), '\ufeffa,b\r\n\'=1+1,-5\r\n"x,y","n"""\r\n');
});

test('giả lập: cố định, 60 ngày, không quá giờ hiện tại, trả quanh 98%', () => {
  const g = { N: 300, ID0: 1000, troDs: ['a', 'b', 'c'], homNay: '2026-12-23', gio: 14, cong: BC.cong }, l = GL.lichSu(g);
  assert.deepEqual(l, GL.lichSu(g)); assert.equal(new Set(l.dong.map(x => x.day)).size, 60);
  assert.ok(l.dong.every(x => x.day >= '2026-10-25' && x.day <= g.homNay && (x.day < g.homNay || x.gio <= 14) && x.dat > 0 && x.tra >= 0 && x.day >= l.vao.get(x.pid)));
  const t = k => l.dong.reduce((s, x) => s + x[k], 0); assert.ok(t('tra') / t('dat') > .95 && t('tra') / t('dat') < 1.01, String(t('tra') / t('dat')));
  assert.ok(GL.quangCao({ ...g, soNguoi: { '2026-12-22': 100 } }).some(x => x.tien > 0));
});

test('bản thật không nạp được số giả: máy chủ và admin.html không có bc-gialap, chỉ gói DEV thêm vào', () => {
  for (const f of ['server.js', 'admin.html', 'admin-bc.js', 'quantri.js']) assert.ok(!/bc-gialap|BC_GIALAP\.(?!lichSu|quangCao)/.test(doc(f)), f);
  assert.match(doc('docs/dang-do/goidevqt.sh'), /bc-gialap/);
});

test('máy chủ: qt/bc tách người thật và máy, ghi theo giờ, chi phí có nhật ký và không thêm hai lần', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bc-')), app = create({ dir, limits: { register: 1e5 } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`, khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { status: r.status, j: await r.json() }; }; };
  const a = khach(); await setAdmin(app, 'quan_ly', 'mat-khau-thu-1'); await a('POST', 'admin/login', { name: 'quan_ly', pass: 'mat-khau-thu-1' });
  const p = khach(), r = (await p('POST', 'register', { name: 'nguoi_mot', pass: 'mat-khau-thu-1', w: { ...blank(), chip: 1000 } })).j;
  const w = { ...r.w, chip: r.w.chip - 40, so: { taixiu: [100, 60, 4] } }; assert.equal((await p('PUT', 'save', { uid: r.user.id, ver: r.ver, w })).status, 200);
  const hom = new Date().toLocaleDateString('sv'), bc = async q => (await a('GET', 'admin/qt/bc' + q)).j;
  const x = await bc('');
  assert.deepEqual(x.ngay, [{ day: hom, dat: 100, tra: 60, van: 4, choi: 1, moi: 1 }]); assert.deepEqual(x.choi, [1, 0]);
  assert.deepEqual(x.tro, [{ tro: 'taixiu', dat: 100, tra: 60, van: 4, nguoi: 1 }]); assert.equal(x.gio.length, 1); assert.deepEqual([x.gio[0].dat, x.gio[0].van], [100, 4]);
  assert.deepEqual(x.thua.map(y => [y.name, y.dat - y.tra]), [['nguoi_mot', 40]]); assert.deepEqual(x.thang, []); assert.equal(x.giaLap, undefined); assert.ok(x.macdinh.taixiu);
  assert.deepEqual((await bc('?loai=may')).ngay, []);
  assert.equal((await a('GET', 'admin/qt/bc?tu=2020-01-01&den=2026-01-01')).status, 400); assert.equal((await p('GET', 'admin/qt/bc')).status, 401);
  const them = { key: crypto.randomUUID(), day: hom, ten: 'Máy chủ', tien: 200000, thang: false };
  for (const sai of [{ tien: 0 }, { tien: 1.5 }, { day: 'x' }, { ten: ' ' }, { thang: 1 }]) assert.equal((await a('POST', 'admin/qt/phi', { ...them, ...sai, key: crypto.randomUUID() })).status, 400, JSON.stringify(sai));
  assert.equal((await a('POST', 'admin/qt/phi', them)).status, 200); await a('POST', 'admin/qt/phi', them);
  const phi = (await bc('')).phi; assert.equal(phi.length, 1); assert.equal((await a('POST', 'admin/qt/phi/xoa', { id: phi[0].id })).status, 200); assert.equal((await bc('')).phi.length, 0);
  assert.deepEqual(app.q("SELECT action FROM audit WHERE action LIKE '%chi phí' ORDER BY id").all().map(y => y.action), ['Thêm chi phí', 'Xóa chi phí']);
});
