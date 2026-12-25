// Nhieu tai khoan, thong dong va cac cach lach (datk.js). Chi ban DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js');
const MK = 'mat-khau-thu-1';

async function mo(t, dev = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dtk-')), app = (dev ? taoDev : create)({ dir, limits: { register: 1e5, code: 1e5, codeIp: 1e5 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  // Moi khach la mot trinh duyet: co hop cookie rieng
  const khach = () => {
    const hop = new Map(), g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: [...hop].map(x => x.join('=')).join('; '), origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); for (const s of r.headers.getSetCookie()) { const [k, v] = s.split(';')[0].split('='); hop.set(k, v); } const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; };
    return { hop, raw: p => g('GET', p), get: p => g('GET', 'api/' + p), post: (p, b) => g('POST', 'api/' + p, b) };
  };
  const nguoi = async (ten, gt, may = khach()) => {
    const r = await may.post('register', { name: ten, pass: MK, ...(gt && { gt }) }); assert.equal(r.status, 200, r.chu);
    const id = r.j.user.id, ver = () => app.q('SELECT ver FROM players WHERE id = ?').get(id).ver;
    return { id, ten, may, ma: dev ? (await may.get('gt/toi')).j.ma : undefined, chip: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip, goi: (p, b) => may.post(p, { uid: id, ver: ver(), ...b }) };
  };
  const quan = async () => { await setAdmin(app, 'quan_ly', MK); const c = khach(); assert.equal((await c.post('admin/login', { name: 'quan_ly', pass: MK })).status, 200); return c; };
  // May DEV chi nghe 127.0.0.1: gia dia chi ngoai bang cach goi thang ham ghi dau
  let ghi; const mang = (p, ip) => (ghi ??= require('../datk.js').gan({ store: app, Err: Error, admin: f => f, qt: { phat: {} } }).thay)({ ip, req: { headers: {} }, res: { getHeader() {}, setHeader() {} } }, p.id);
  // Van Live da chot: cua cua tung nguoi
  let soVan = Date.now() - 100000;
  const van = (ban, ...ds) => { soVan++; for (const [p, cua] of ds) { app.q('INSERT INTO lv_cuoc(van, ban, pid, cua, dat) VALUES(?, ?, ?, ?, 100)').run(soVan, ban, p.id, JSON.stringify(cua)); app.q('UPDATE lv_cuoc SET tra = 0 WHERE van = ? AND ban = ? AND pid = ?').run(soVan, ban, p.id); } };
  const vu = async q => (await q.get('admin/datk')).j.vu, cua = (ds, ...ps) => ds.find(v => v.nguoi.map(n => n.id).join() === ps.map(p => p.id).sort((a, b) => a - b).join());
  return { app, khach, nguoi, quan, mang, van, vu, cua };
}

test('cùng trình duyệt: đổi mạng, đăng xuất hay đăng nhập lại vẫn thấy', async t => {
  const m = await mo(t), may = m.khach(), a = await m.nguoi('mot_a', undefined, may);
  await may.post('logout');
  const b = await m.nguoi('mot_b', undefined, may), rieng = await m.nguoi('nguoi_khac'), q = await m.quan();
  m.mang(a, '203.0.113.1'); m.mang(b, '198.51.100.9');
  const ds = await m.vu(q), v = m.cua(ds, a, b);
  assert.equal(v?.muc, 'cao'); assert.ok(!ds.some(x => x.nguoi.some(n => n.id === rieng.id)));
  assert.equal(m.app.q("SELECT COUNT(*) n FROM canh_bao WHERE nd LIKE '%chung thiết bị%'").get().n, 1);
  // Chi luu ma bam, khong co dia chi hay ma cookie
  const luu = JSON.stringify(m.app.q('SELECT * FROM dtk_dau').all());
  assert.ok(!luu.includes('203.0.113') && !luu.includes(may.hop.get('ov_may_dev')));
  // Qua 30 ngay thi xoa
  m.app.q("UPDATE dtk_dau SET ngay = '2000-01-01'").run();
  assert.deepEqual(await m.vu(q), []); assert.equal(m.app.q('SELECT COUNT(*) n FROM dtk_dau').get().n, 0);
});

test('xóa cookie nhưng cùng mạng: chỉ báo khi có giới thiệu hay cùng quà; một nhà thì không', async t => {
  const m = await mo(t), a = await m.nguoi('chu_a'), b = await m.nguoi('tay_b', a.ma), c = await m.nguoi('nha_c'), d = await m.nguoi('nha_d'), q = await m.quan();
  m.mang(a, '2001:db8:1:2::1'); m.mang(b, '2001:db8:1:2:ffff::9'); // IPv6 cung dai /64
  m.mang(c, '203.0.113.7'); m.mang(d, '203.0.113.7');
  const ds = await m.vu(q);
  assert.equal(m.cua(ds, a, b)?.muc, 'vua'); assert.equal(m.cua(ds, c, d), undefined);
  for (const p of [c, d]) m.app.q("INSERT INTO sk_nhan(at, pid, promo, slot, reward, amount) VALUES(?, ?, 'qua', '', 'chip', 100)").run(Date.now(), p.id);
  assert.equal(m.cua(await m.vu(q), c, d)?.muc, 'vua');
});

test('đổi cả mạng lẫn trình duyệt: hai cửa đối nhau vẫn lộ, đặt thêm ít chip bên kia không che được', async t => {
  const m = await mo(t), a = await m.nguoi('keo_a'), b = await m.nguoi('keo_b', a.ma), x = await m.nguoi('la_x'), y = await m.nguoi('la_y'), h = await m.nguoi('theo_h'), k = await m.nguoi('theo_k'), q = await m.quan();
  for (let i = 0; i < 3; i++) m.van('baccarat', [a, { p: 100, b: 10 }], [b, { b: 100 }]);
  for (let i = 0; i < 9; i++) m.van('xocdia', [x, { chan: 100 }], [y, { le: 100 }]); // nguoi la: chua du 10 van
  for (let i = 0; i < 20; i++) m.van('longho', [h, { d: 100 }], [k, { [i < 12 ? 't' : 'd']: 100 }]); // tinh co doi nhau 60%
  let ds = await m.vu(q);
  assert.equal(m.cua(ds, a, b)?.muc, 'cao'); assert.equal(m.cua(ds, x, y), undefined); assert.equal(m.cua(ds, h, k), undefined);
  m.van('sicbo', [x, { tai: 50 }], [y, { xiu: 50 }]);
  assert.equal(m.cua(await m.vu(q), x, y)?.muc, 'cao');
});

test('bàn VIP: hai cửa đối nhau cũng lộ như bàn Rồng Hổ thường', async t => {
  const m = await mo(t), a = await m.nguoi('vip_a'), b = await m.nguoi('vip_b'), q = await m.quan();
  for (let i = 0; i < 20; i++) m.van('longho-vip', [a, { d: 100 }], [b, { t: 100 }]);
  assert.equal(m.cua(await m.vu(q), a, b)?.muc, 'cao');
});

test('cày quà: nhiều người được giới thiệu chỉ nhận quà mà không chơi', async t => {
  const m = await mo(t), a = await m.nguoi('dau_nau'), q = await m.quan(), ds = [];
  for (let i = 0; i < 3; i++) { const p = await m.nguoi('clone_' + i, a.ma); ds.push(p); m.app.q("INSERT INTO sk_nhan(at, pid, promo, slot, reward, amount) VALUES(?, ?, 'qua', '', 'chip', 100)").run(Date.now(), p.id); }
  assert.equal(m.cua(await m.vu(q), a, ...ds)?.muc, 'vua');
  m.van('baccarat', [ds[0], { p: 100 }]); // con 2 nguoi chua choi: duoi nguong
  assert.equal(m.cua(await m.vu(q), a, ds[1], ds[2]), undefined);
});

test('khóa thưởng chặn quà, mã, điểm danh, nhận hoa hồng; không trừ chip; mở lại được', async t => {
  const m = await mo(t), p = await m.nguoi('bi_khoa'), q = await m.quan(), ma = JSON.parse(m.app.q('SELECT json FROM config').get().json).promos.find(x => x.type === 'code').code;
  m.app.q("INSERT INTO gt_so(at, ngay, pid, loai, tu, tang, khoa, goc, so) VALUES(?, '2000-01-01', ?, 'cuoc', 0, 1, '', 1, 50)").run(Date.now(), p.id);
  assert.equal((await q.post('admin/datk/khoa', { id: p.id, khoa: true, reason: 'x' })).status, 400, 'phải ghi lý do');
  assert.equal((await q.post('admin/datk/khoa', { id: p.id, khoa: true, reason: 'nghi cày quà' })).status, 200);
  assert.equal((await p.may.post('admin/datk/khoa', { id: p.id, khoa: false, reason: 'tự mở' })).status, 401);
  const truoc = p.chip();
  for (const [u, b] of [['code', { code: ma }], ['checkin'], ['gt/nhan']]) assert.equal((await p.goi(u, b)).status, 403, u);
  assert.equal(p.chip(), truoc); assert.equal((await q.get('admin/datk')).j.khoa[0].id, p.id);
  assert.equal((await q.post('admin/datk/khoa', { id: p.id, khoa: false, reason: 'xác minh xong' })).status, 200);
  for (const [u, b] of [['code', { code: ma }], ['gt/nhan']]) assert.equal((await p.goi(u, b)).status, 200, u);
});

test('hết hạn 30 ngày thật: tự dọn khi mở máy, không cần ai đăng nhập hay mở trang; tài khoản xóa bằng công cụ Dev cũng hết dấu', async t => {
  const m = await mo(t), may = m.khach(), a = await m.nguoi('han_a', undefined, may), b = await m.nguoi('han_b', undefined, may), c = await m.nguoi('han_c');
  const ngay = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv'), con = () => m.app.q('SELECT DISTINCT pid FROM dtk_dau ORDER BY pid').all().map(x => x.pid);
  const bao = () => m.app.q("SELECT COUNT(*) n FROM canh_bao WHERE khoa LIKE '%|datk:%'").get().n, moMay = () => require('../datk.js').gan({ store: m.app, Err: Error, admin: f => f, qt: { phat: {} } }).dong();
  m.app.q('UPDATE dtk_dau SET ngay = ? WHERE pid = ?').run(ngay(30), a.id); m.app.q('UPDATE dtk_dau SET ngay = ? WHERE pid = ?').run(ngay(29), b.id);
  assert.equal(bao(), 1); moMay(); assert.deepEqual(con(), [b.id, c.id]); assert.equal(bao(), 1);
  // Dong canh bao cung noi hai tai khoan voi nhau nen het han theo; canh bao khac giu nguyen
  m.app.q("INSERT INTO canh_bao(khoa, luc, nang, nd) VALUES('2000-01-01|khac', 0, 0, 'giữ')").run(); m.app.q("UPDATE canh_bao SET luc = ? WHERE khoa LIKE '%|datk:%'").run(Date.now() - 31 * 864e5);
  moMay(); assert.equal(bao(), 0); assert.equal(m.app.q("SELECT COUNT(*) n FROM canh_bao WHERE khoa = '2000-01-01|khac'").get().n, 1);
  assert.equal((await b.may.post('dev/delete', { pid: b.id })).status, 200); moMay(); assert.deepEqual(con(), [c.id]);
});

test('không báo oan: quán đông chỉ nêu người có dấu hiệu; người quen ngồi cùng bàn đặt tự do thì không', async t => {
  const m = await mo(t), a = await m.nguoi('quan_a'), b = await m.nguoi('quan_b', a.ma), kh = [], q = await m.quan();
  for (let i = 0; i < 4; i++) kh.push(await m.nguoi('khach_' + i));
  for (const p of [a, b, ...kh]) m.mang(p, '203.0.113.50');
  let ds = await m.vu(q);
  assert.equal(m.cua(ds, a, b)?.muc, 'vua'); assert.equal(m.cua(ds, a, b, ...kh)?.muc, 'thap');
  assert.ok(!ds.some(v => v.muc !== 'thap' && v.nguoi.some(n => kh.some(k => k.id === n.id))));
  // Nua so van tinh co doi nhau
  for (let i = 0; i < 20; i++) m.van('longho', [a, { d: 100 }], [b, { [i % 2 ? 't' : 'd']: 100 }]);
  assert.equal(m.cua(await m.vu(q), a, b)?.muc, 'vua');
  // Co y doi nhau roi chen nhieu van nho cung cua: van lo
  const [x, y] = kh;
  for (let i = 0; i < 4; i++) m.van('baccarat', [x, { p: 100 }], [y, { b: 100 }]);
  for (let i = 0; i < 20; i++) { m.van('baccarat', [x, { p: 1 }], [y, { p: 1 }]); m.app.q('UPDATE lv_cuoc SET dat = 1 WHERE van = (SELECT MAX(van) FROM lv_cuoc)').run(); }
  assert.equal(m.cua(await m.vu(q), x, y)?.muc, 'cao');
});

test('chỉ Chủ xem và khóa được; khách, người chơi và vai khác bị từ chối', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_thuong'), q = await m.quan(), lenh = { id: p.id, khoa: true, reason: 'thử quyền' };
  for (const [c, st] of [[m.khach(), 401], [p.may, 401]]) { assert.equal((await c.get('admin/datk')).status, st); assert.equal((await c.post('admin/datk/khoa', lenh)).status, st); }
  for (const vai of ['quanly', 'ketoan', 'hotro']) {
    m.app.q('UPDATE admins SET vai = ?').run(vai);
    assert.equal((await q.get('admin/datk')).status, 403, vai); assert.equal((await q.post('admin/datk/khoa', lenh)).status, 403, vai);
  }
  assert.equal(m.app.q('SELECT COUNT(*) n FROM dtk_khoa').get().n, 0);
});

test('LIVE: không có đường, trang, bảng hay cookie của phần này', async t => {
  const m = await mo(t, false), p = await m.nguoi('nguoi_live');
  for (const u of ['qt-datk.html', 'qt-datk.js', 'datk.js']) assert.equal((await p.may.raw(u)).status, 404, u);
  assert.ok(!Object.keys(m.app.routes).some(k => k.includes('datk')));
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'dtk%'").get().n, 0);
  assert.ok(!p.may.hop.has('ov_may_dev'));
});
