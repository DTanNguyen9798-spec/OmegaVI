// Ba loi tim duoc khi review: hoan don bo sot chip o van do va goi dau tu; ma muc su kien gan theo vi tri; chuyen cha thi thuong moc hai lan
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { setAdmin } = require('../server.js'), { taoDev } = require('../dev.js');
const MK = 'mat-khau-thu-1', NAY = new Date().toLocaleDateString('sv');

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rv-')), app = taoDev({ dir, canSoi: true, limits: { register: 1e5, code: 1e5, codeIp: 1e5 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const u = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${u}/api/${p}`, { method: m, headers: { cookie: ck, origin: u, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { st: r.status, j: await r.json().catch(() => null) }; }; return { get: p => g('GET', p), post: (p, b) => g('POST', p, b) }; };
  const nguoi = async ten => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK }); assert.equal(r.st, 200); const id = r.j.user.id;
    const g = (d, b) => c.post(d, { uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, ...b });
    return Object.assign(c, { id, ten, g, chip: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip, choi: (tro, cuoc) => g('choi', { ma: crypto.randomUUID(), tro, cuoc }), cong: so => c.post('dev/chip', { viec: 'credit', pid: id, loai: 'chip', so, key: crypto.randomUUID() }) });
  };
  await setAdmin(app, 'sep', MK); app.q("UPDATE admins SET vai = 'chu' WHERE key = 'sep'").run();
  const qt = khach(); assert.equal((await qt.post('admin/login', { name: 'sep', pass: MK })).st, 200);
  return { app, nguoi, qt };
}
const mua = async p => { await p.post('ch/tuoi', { du18: true }); const r = await p.g('ch/mua', { goi: 'lonnhat', key: crypto.randomUUID() }); assert.equal(r.st, 200); return r.j.don; };
const hoan = (qt, don, ly = 'nham') => qt.post('admin/ch/hoan', { don, ly, reason: 'khách yêu cầu' });
const chinhCong = (m, p, so) => m.qt.post('admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so, reason: 'thử nghiệm', key: crypto.randomUUID() }); // gói đầu tư là chip cọc, lấy thêm chip cho đủ mua

test('hoàn đơn: chip đang nằm trong ván dở thì chưa hoàn được, xong ván hoàn đủ', async t => {
  const m = await mo(t), p = await m.nguoi('van_do'), don = await mua(p);
  const g = (await p.choi('khobau', { viec: 'mo', muc: 500, n: 1 })).j.kq.live; assert.equal(p.chip(), 500);
  const r = await hoan(m.qt, don); assert.equal(r.st, 400, JSON.stringify(r.j)); assert.match(r.j.error, /ván/);
  assert.equal(m.app.q('SELECT COUNT(*) n FROM ch_hoan').get().n, 0);
  assert.equal((await hoan(m.qt, don, 'nganhang')).st, 200, 'đòi tiền qua ngân hàng vẫn hoàn ngay'); assert.ok(g);
});

test('hoàn đơn: chip đã mua gói đầu tư chưa trả hết thì chưa hoàn được', async t => {
  const m = await mo(t), p = await m.nguoi('dau_tu'), don = await mua(p); await chinhCong(m, p, 9000); // 1.000 + 9.000 chip: hai gói đầu tư hết ví, lúc hoàn thì thiếu
  const goi = (await p.get('dt')).j.goi.find(x => x.id === 'choi');
  for (let i = 0; i < 2; i++) assert.equal((await p.g('dt/mua', { goi: goi.id, dau: goi.dau, key: crypto.randomUUID() })).st, 200);
  assert.ok(p.chip() < 10000);
  const r = await hoan(m.qt, don); assert.equal(r.st, 400, JSON.stringify(r.j)); assert.match(r.j.error, /đầu tư/);
  assert.equal((await hoan(m.qt, don, 'duoi18')).st, 200);
});

const cfgSk = async (m, id) => (await m.qt.get('admin/config')).j.promos.find(y => y.id === id);
const luu = async (m, promo) => { const r = await m.qt.post('admin/promo', { promo }); assert.equal(r.st, 200, JSON.stringify(r.j)); return r; };
const M = (goal, amount, game = '') => ({ ten: '', game, goal, reward: 'chip', amount });

test('sự kiện nhiều mức: chèn, bỏ, thêm lại mức không làm nhận hai lần', async t => {
  const m = await mo(t), p = await m.nguoi('nhan_muc'); await p.cong(10000);
  for (let i = 0; i < 30; i++) await p.choi('taixiu', { cua: 'tai', muc: 10 });
  const nhan = ma => p.g('claim', { id: 'mau-muc', moc: ma });
  for (const i of [1, 2]) assert.equal((await nhan('mau-muc-m' + i)).st, 200);
  const goc = await cfgSk(m, 'mau-muc');
  await luu(m, { ...goc, suat: 100, moc: [M(5, 50), ...goc.moc] });
  assert.equal((await nhan('mau-muc-m1')).st, 400); assert.equal((await nhan('mau-muc-m2')).st, 400);
  const sau = await cfgSk(m, 'mau-muc'); assert.deepEqual(sau.moc.map(x => x.so), [5, 1, 2, 3, 4]);
  assert.equal((await nhan('mau-muc-m5')).st, 200, 'mức mới nhận được một lần');
  // Bo muc dau roi them lai: van la muc cu. Muc khac han lay so chua tung dung. Doi so van cua muc dang co thi giu ma
  await luu(m, { ...sau, moc: sau.moc.filter(x => x.so !== 1) });
  const bo = await cfgSk(m, 'mau-muc');
  await luu(m, { ...bo, moc: [bo.moc[0], M(10, 200), M(20, 1), { ...bo.moc[1], goal: 31 }, ...bo.moc.slice(2)] });
  assert.deepEqual((await cfgSk(m, 'mau-muc')).moc.map(x => x.so), [5, 1, 6, 2, 3, 4]);
  assert.equal((await nhan('mau-muc-m1')).st, 400);
  // Doi sang cach trinh bay khong co muc roi doi lai
  const c = await cfgSk(m, 'mau-muc');
  await luu(m, { ...c, kieu: 'anh', moc: undefined }); await luu(m, { ...c, cu: (await cfgSk(m, 'mau-muc')).cu, moc: c.moc.map(({ so, ...x }) => x) });
  assert.deepEqual((await cfgSk(m, 'mau-muc')).moc.map(x => x.so), [5, 1, 6, 2, 3, 4]);
});

test('danh sách nhiệm vụ: nhiệm vụ mới chèn đầu không ăn tiến độ cũ; LIVE cũng cấp mã cố định', async t => {
  const m = await mo(t), p = await m.nguoi('nhiem_vu'); await p.cong(1000);
  for (let i = 0; i < 5; i++) await p.choi('taixiu', { cua: 'tai', muc: 10 });
  const nv = await cfgSk(m, 'mau-nv');
  await luu(m, { ...nv, suat: 100, moc: [M(5, 900, 'xidach'), ...nv.moc] });
  const r = await p.g('claim', { id: 'mau-nv', moc: 'mau-nv-m4' }); assert.equal(r.st, 400, JSON.stringify(r.j));
  assert.equal((await p.g('claim', { id: 'mau-nv', moc: 'mau-nv-m1' })).j.amount, 200);
});

test('chuyển người được giới thiệu sang cha khác: cha mới chỉ tính doanh số từ lúc gắn', async t => {
  const m = await mo(t), a = await m.nguoi('cha_a'), b = await m.nguoi('cha_b'), f = await m.nguoi('con_f');
  const gan = async cha => assert.equal((await m.qt.post('admin/gt/gan', { id: f.id, cha, reason: 'thử gắn' })).st, 200);
  const chot = async () => assert.equal((await m.qt.post('admin/gt/chot', { reason: 'thử chốt' })).st, 200);
  const moc = id => m.app.q("SELECT TOTAL(so) n FROM gt_so WHERE pid = ? AND loai = 'doanhso'").get(id).n;
  // Van Ban Live da chot: chot() doc doanh so tu day
  let n = 0; const van = dat => m.app.q('INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra) VALUES(?, ?, ?, ?, ?, ?)').run(Date.now() - ++n, 'baccarat', f.id, '{}', dat, 0);
  await gan('cha_a'); van(100000); await chot(); assert.equal(moc(a.id), 200);
  await gan('cha_b'); await chot(); assert.equal(moc(b.id), 0, 'doanh số trước lúc gắn đã thưởng cho cha cũ');
  van(100000); await chot(); assert.equal(moc(b.id), 200, 'doanh số sau lúc gắn thì tính');
  await gan('cha_b'); await chot(); assert.equal(moc(b.id), 200);
  // Du lieu cu (khong co ngay gan) tinh nhu truoc
  van(300000); await chot(); assert.equal(moc(b.id), 200, 'mới có 400.000 từ lúc gắn');
  m.app.q('DELETE FROM gt_gan WHERE pid = ?').run(f.id); await chot(); assert.equal(moc(b.id), 1000, 'dữ liệu cũ: đủ 500.000 cả tháng');
});

test('sự kiện: gõ lại các hàng để chèn mức thấp, mức đã nhận giữ nguyên mã', async t => {
  const m = await mo(t), goc = await cfgSk(m, 'mau-muc');
  // Trang chi them o cuoi: hang i giu so cu, noi dung duoc go lai
  await luu(m, { ...goc, suat: 100, moc: [M(5, 50), ...goc.moc].map((x, i) => ({ ...x, so: goc.moc[i]?.so })) });
  assert.deepEqual((await cfgSk(m, 'mau-muc')).moc.map(x => [x.goal, x.so]), [[5, 5], [10, 1], [30, 2], [80, 3], [150, 4]]);
});

const vanLive = (m, x, dat, luc = Date.now()) => m.app.q('INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra) VALUES(?, ?, ?, ?, ?, ?)').run(luc - ++soVan, 'baccarat', x.id, '{}', dat, 0);
let soVan = 0;
const ganCha = async (m, x, cha) => assert.equal((await m.qt.post('admin/gt/gan', { id: x.id, cha, reason: 'thử gắn' })).st, 200);
const thuongMoc = (m, x) => m.app.q("SELECT TOTAL(so) n FROM gt_so WHERE pid = ? AND loai = 'doanhso'").get(x.id).n;

test('chốt ngày trước ngày gắn: F1 mới chuyển tính 0, không trừ âm vào doanh số của người khác', async t => {
  const m = await mo(t), a = await m.nguoi('cha_a'), b = await m.nguoi('cha_b'), f = await m.nguoi('con_f'), g = await m.nguoi('con_g');
  await ganCha(m, f, 'cha_a'); await ganCha(m, g, 'cha_b'); m.app.q('DELETE FROM gt_gan').run();
  const qua = new Date(); qua.setDate(0); qua.setHours(12, 0, 0, 0); // ngay cuoi thang truoc
  vanLive(m, g, 100000, +qua); vanLive(m, f, 90000); await ganCha(m, f, 'cha_b');
  const k = () => { throw Error(); }, gt = require('../gioithieu.js').gan({ store: m.app, Err: Error, mine: k, putW: k, player: () => ({}), admin: () => ({}), getPlayer: k, reason: k, lim: { take() {} }, qt: m.app.qt });
  t.after(() => gt.dong()); m.app.tx(() => gt.chot(qua.toLocaleDateString('sv')));
  assert.equal(thuongMoc(m, b), 200);
});

test('chuyển cha: doanh số chưa chốt vẫn về cha cũ; gỡ rồi gắn lại đúng cha cũ giữ nguyên doanh số tháng', async t => {
  const m = await mo(t), a = await m.nguoi('cha_a'), b = await m.nguoi('cha_b'), f = await m.nguoi('con_f');
  const chot = async () => assert.equal((await m.qt.post('admin/gt/chot', { reason: 'thử chốt' })).st, 200);
  const dsThang = async x => (await x.get('gt/toi')).j.dsThang;
  await ganCha(m, f, 'cha_a'); await chot();
  vanLive(m, f, 100000); await ganCha(m, f, 'cha_b'); await chot();
  assert.equal(thuongMoc(m, a), 200, 'cha cũ'); assert.equal(thuongMoc(m, b), 0, 'cha mới');
  vanLive(m, f, 70000); await ganCha(m, f, ''); await ganCha(m, f, 'cha_b'); assert.equal(await dsThang(b), 70000);
  await ganCha(m, f, ''); await ganCha(m, f, 'cha_a'); assert.equal(await dsThang(a), 0, 'qua cha khác rồi quay lại là gắn mới');
});

test('hoàn đơn: tài khoản đã bị khóa hay đã xóa thì không chặn vì ván dở, gói đầu tư', async t => {
  const m = await mo(t), dt = async p => { const goi = (await p.get('dt')).j.goi.find(x => x.id === 'choi'); assert.equal((await p.g('dt/mua', { goi: goi.id, dau: goi.dau, key: crypto.randomUUID() })).st, 200); };
  const p = await m.nguoi('bi_khoa'), don = await mua(p); await chinhCong(m, p, 10000); await dt(p);
  assert.equal((await m.qt.post('admin/player/lock', { id: p.id, locked: true, reason: 'thử khóa' })).st, 200);
  const r = await hoan(m.qt, don); assert.equal(r.st, 200, JSON.stringify(r.j));
  const x = await m.nguoi('tu_xoa'), d2 = await mua(x); await chinhCong(m, x, 10000); await dt(x);
  assert.equal((await x.post('xoataikhoan', { uid: x.id, pass: MK })).st, 200);
  const r2 = await hoan(m.qt, d2); assert.equal(r2.st, 200, JSON.stringify(r2.j));
});
