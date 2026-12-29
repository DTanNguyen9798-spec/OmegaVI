// Nap, rut gia lap va VIP (naprut.js): chi ban DEV. Muc 8 cua dac ta trong docs/tham-khao/viec-do.md
// Don vi: tien luu bang dong, 1 chip = 1.000 dong (ti gia mac dinh). Test viet theo chip: chuyen(nd, chip) gui tien = chip * 1.000
const { xoaSau } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto'), { spawn } = require('node:child_process');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js'), NR = require('../naprut.js');
const ROOT = path.join(__dirname, '..'), MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID(), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r/g, '');
const TEP = ['naprut.html', 'naprut-web.js', 'naprut.css', 'qt-naprut.html', 'qt-naprut.js', 'nganhang.html', 'nganhang-web.js', 'nganhang.webmanifest', 'nganhang.svg', 'banvip.html', 'banvip-web.js', 'banvip-ten.js', 'naprut-cho.html', 'naprut-cho-web.js'];
const DUONG = ['POST nr/km/nhan', 'POST nr/km/ma', 'POST nr/km/xacnhan', 'GET admin/nr/km', ...['km', 'kmcau', 'kmnghi', 'kmgo'].map(x => 'POST admin/nr/' + x), 'GET nr', 'GET nr/vip', 'GET nr/nganhang', 'POST nr/chuyen', 'POST nr/the', 'POST nr/rut', 'POST nr/rut/huy', 'POST nr/nap', 'POST nr/lenh', 'POST nr/lenh/huy', 'GET admin/nr', 'GET admin/nr/nguoi', 'POST admin/nr/gan', 'POST admin/nr/cong', 'POST admin/nr/tuchoi', 'POST admin/nr/rut', 'POST admin/nr/tk', 'POST admin/nr/vip', 'POST admin/nr/cau', 'POST admin/nr/dkc', 'POST admin/nr/the'];
const DL = chip => chip * 1000; // 1 chip = 1.000 dong

async function mo(t, dev = true, them = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-')), app = (dev ? taoDev : create)({ dir, limits: { register: 1e5 }, live: { mucBan: {} }, ...them });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu, h: r.headers }; }; return { raw: p => g('GET', p), get: p => g('GET', 'api/' + p), post: (p, b) => g('POST', 'api/' + p, b), ck: () => ck, o }; };
  const nguoi = async (ten, tuoi = true) => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: blank() }); assert.equal(r.status, 200, r.chu);
    const id = r.j.user.id; if (tuoi && dev) await c.post('ch/tuoi', { du18: true });
    const dong = () => app.q('SELECT ver, w FROM players WHERE id = ?').get(id);
    return Object.assign(c, { id, ten, chip: () => JSON.parse(dong().w).chip, chuyen: (chip = 1000, x = {}) => nap(c, id, chip, x), chuyenTho: (nd = ten, chip = 1000, x = {}) => c.post('nr/chuyen', { uid: id, key: khoa(), tk: 1, tien: DL(chip), nd, ...x }), nap: (chip = 1000, x = {}) => nap(c, id, chip, x),
      rut: (chip, x = {}) => c.post('nr/rut', { uid: id, ver: dong().ver, key: khoa(), chip, nh: 0, ...x }), huy: rut => c.post('nr/rut/huy', { uid: id, id: rut }), toi: async () => (await c.get('nr')).j });
  };
  const quan = async (ten = 'quan_ly', vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200); const lam = (p, b) => c.post('admin/nr/' + p, { reason: 'thử nghiệm', ...b }); return Object.assign(c, { lam, xem: async (s = '') => (await c.get('admin/nr' + s)).j, cau: x => lam('cau', { ...structuredClone(NR.CAU), ...x }) }); };
  // Tong so khop vi: so cai, so nguon, doi soat cua chinh tinh nang
  const khop = q => { const d = app.soCai.doiChieu(); assert.deepEqual([d.lech, d.dut, d.khongRo], [[], [], []]); return Promise.all([q.xem(), q.get('admin/qt/baocao')]).then(([x, b]) => { assert.equal(x.doiSoat.lech, 0); assert.deepEqual([b.j.tong.nguoi.lech, b.j.tong.nguoi.lechSo], [0, 0]); }); };
  return { app, khach, nguoi, quan, khop, dir, tat: () => app.close() };
}
const ma = l => l.map(x => x.status).sort();
// Nap that: tao lenh nap, roi chuyen dung ma, dung so tien, dung tai khoan cua lenh
const nap = async (c, id, chip = 1000, x = {}) => { const r = await c.post('nr/nap', { uid: id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(chip) }); if (r.status !== 200) return r; return c.post('nr/chuyen', { uid: id, key: khoa(), tk: r.j.lenh.tk.id, tien: DL(chip), nd: r.j.lenh.ma, ...x }); };

test('LIVE: không đường API, không trang, không bảng, không bàn riêng; gói LIVE không chứa mã này', async t => {
  const m = await mo(t, false), p = await m.nguoi('nguoi_live');
  for (const f of [...TEP, 'naprut.js', 'api/live/nghe?ban=longho-vip']) assert.equal((await p.raw(f)).status, 404, f);
  for (const d of DUONG) { const [k, u] = d.split(' '); assert.equal((await (k === 'GET' ? p.get(u) : p.post(u, { uid: p.id }))).status, 404, d); }
  assert.deepEqual(Object.keys(m.app.routes).filter(k => /\/nr(\/|$)/.test(k)), []);
  assert.ok(!Object.values(m.app.routes).some(r => r.vai || r.dem || r.lenh), 'LIVE không có đường nào tự khai quyền');
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'nr!_%' ESCAPE '!'").get().n, 0);
  for (const u of ['index.html', 'admin.html']) assert.doesNotMatch((await p.raw(u)).chu, /naprut|nganhang|banvip|giả lập/i, u);
  assert.doesNotMatch((await p.raw('index.html')).h.get('content-security-policy'), /manifest/);
  assert.equal((await p.get('live')).j.ban.length, 5);
  const ra = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'nr-goi-')), 'goi'); xoaSau(t, path.dirname(ra));
  dongGoi(ra);
  const ds = fs.readdirSync(ra, { recursive: true }).map(String); assert.deepEqual(ds.filter(f => /naprut|nganhang|banvip|cuahang|vanhanh/.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /naprut|nr_gd|nr_rut|napgia|rutgia|GIA-|longho-vip|api\/nr/, f);
  // admin-bc.js: nhan 'giả lập' cua bao cao mau DEV, co truoc tinh nang nay va chi hien khi may chu bao la DEV
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f) && f !== 'admin-bc.js')) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /giả lập/i, f);
});

test('DEV: đúng danh sách đường, trang ghi rõ giả lập, không gọi ra ngoài, app cài được', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_dev'), k = m.khach();
  assert.deepEqual(Object.keys(m.app.routes).filter(x => /\/nr(\/|$)/.test(x)).map(x => x.replace('/api/', '')).sort(), [...DUONG].sort());
  for (const f of TEP) { assert.equal((await p.raw(f)).status, 200, f); assert.doesNotMatch(doc(f).replace('http://www.w3.org/2000/svg', ''), /https?:\/\//, f); }
  for (const f of ['naprut.html', 'nganhang.html', 'qt-naprut.html']) assert.match(doc(f), /GIẢ LẬP, KHÔNG CÓ TIỀN THẬT/, f);
  assert.doesNotMatch(doc('naprut.js'), /\bfetch\(|require\('node:(http|https|net|tls|dgram|child_process)'\)|webhook|WebSocket/i);
  const r = await p.raw('nganhang.webmanifest'); assert.equal(r.j.display, 'standalone'); assert.match(r.h.get('content-type'), /manifest\+json/); assert.match((await p.raw('nganhang.html')).h.get('content-security-policy'), /manifest-src 'self'/);
  for (const u of ['nr', 'nr/nganhang', 'nr/vip', 'admin/nr']) assert.equal((await k.get(u)).status, 401, u);
  assert.equal((await k.post('nr/chuyen', { nd: 'nguoi_dev', tien: 1000, tk: 1, key: khoa() })).status, 401);
});

test('nạp: mã lệnh bỏ dấu, hoa thường, khoảng trắng thừa vẫn khớp; cộng một lần, gửi trùng và gửi cùng lúc', async t => {
  const m = await mo(t), g = await m.nguoi('nguoi_gui'), q = await m.quan(), n2 = await m.nguoi('nhan_hai');
  assert.equal((await g.chuyen()).status, 200); assert.equal(g.chip(), 1000);
  const lenh = async () => (await g.post('nr/nap', { uid: g.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(1000) })).j.lenh;
  const l1 = await lenh(), key = khoa(), gui = (l, x = {}) => g.post('nr/chuyen', { uid: g.id, key: khoa(), tk: l.tk.id, tien: DL(1000), nd: l.ma, ...x });
  const l = await Promise.all([1, 2, 3, 4].map(() => g.post('nr/chuyen', { uid: g.id, key, tk: l1.tk.id, tien: DL(1000), nd: l1.ma })));
  assert.deepEqual(ma(l), [200, 200, 200, 200]); assert.equal(new Set(l.map(x => x.j.ma)).size, 1); assert.equal(l.filter(x => !x.j.trung).length, 1); assert.equal(g.chip(), 2000);
  assert.equal((await g.post('nr/chuyen', { uid: g.id, key, tk: l1.tk.id, tien: DL(2000), nd: l1.ma })).status, 409);
  const viMa = ma => m.app.q('SELECT vi FROM nr_gd WHERE ma = ?').get(ma).vi; assert.equal(viMa((await gui(l1, { nd: '  ' + l1.ma.toLowerCase() + '  ' })).j.ma), 'lenhDaCong', 'lệnh đã cộng không cộng lần hai');
  assert.equal(g.chip(), 2000);
  const l2 = await lenh(); await gui(l2, { nd: '  ' + l2.ma.toLowerCase() + ' ' }); assert.equal(g.chip(), 3000, 'mã viết thường có khoảng trắng vẫn khớp');
  const l3 = await lenh(); assert.equal(viMa((await gui(l3, { nd: n2.ten })).j.ma), 'chiTen', 'chỉ có tên thì không tự cộng'); assert.equal(g.chip(), 3000);
  assert.equal(n2.chip(), 0, 'không cộng cho người có tên trong nội dung');
  assert.throws(() => m.app.q('DELETE FROM nr_xl').run(), /chi them/); assert.throws(() => m.app.q('UPDATE nr_gd SET tien = 1').run(), /chi them/);
  await m.khop(q);
});

test('nạp: tên gần giống, thiếu nội dung, khớp nhiều người, ngoài mức, tài khoản khóa hay tắt thì vào hàng xem tay', async t => {
  const m = await mo(t), a = await m.nguoi('hung01'), b1 = await m.nguoi('lan_anh'), b2 = await m.nguoi('Lân_Anh'), q = await m.quan();
  const vi = async () => (await q.xem()).gd[0].vi;
  for (const [nd, v, chip] of [['hung1', 'ten'], ['hung011', 'ten'], ['nap hung01', 'ten'], ['hung0l', 'ten'], ['   ', 'thieu'], ['LAN_ANH', 'nhieu'], ['hung01', 'chiTen', 10001], ['hung01', 'chiTen', 5]]) { assert.equal((await a.chuyenTho(nd, chip ?? 1000)).status, 200, nd); assert.equal(await vi(), v, nd); }
  m.app.q('UPDATE players SET locked = 1 WHERE id = ?').run(b2.id); await a.chuyenTho('LAN_ANH'); assert.equal(await vi(), 'nhieu', 'tài khoản khóa vẫn tính là trùng tên');
  m.app.q('UPDATE players SET locked = 1 WHERE id = ?').run(b1.id); m.app.q("UPDATE players SET name = 'khac_han', key = 'khac_han' WHERE id = ?").run(b2.id); await a.chuyenTho('LAN_ANH'); assert.equal(await vi(), 'chiTen', 'khớp tài khoản khóa vẫn chỉ vào hàng xem tay');
  await q.lam('tk', { id: 1, ten: 'Ngân hàng Sao Biển (giả lập)', so: 'GIA-000001', bat: false }); await a.chuyenTho('hung01'); assert.equal(await vi(), 'chiTen', 'tên thì chỉ xem tay');
  for (const p of [a, b1, b2]) assert.equal(p.chip(), 0);
  assert.equal((await a.post('nr/chuyen', { uid: a.id, key: khoa(), tk: 1, tien: DL(1000) })).status, 400, 'thiếu nội dung');
  assert.equal((await a.chuyenTho('hung01', 1000, { nguon: 'ngoai' })).status, 400);
  for (const tien of [0, -5, 1.5, '100', null]) assert.equal((await a.post('nr/chuyen', { uid: a.id, key: khoa(), tk: 1, tien, nd: 'hung01' })).status, 400, String(tien));
  await m.khop(q);
});

test('trần mua, 18+ và tự khóa của cửa hàng áp cho nạp, kể cả cộng tay; hai bên tính chung', async t => {
  const m = await mo(t), p = await m.nguoi('co_tran'), tre = await m.nguoi('chua_tuoi', false), q = await m.quan();
  const mua = goi => p.post('ch/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi, key: khoa(), lan2: true }), dau = async () => (await q.xem()).gd[0];
  const napRaw = (x, chip) => x.post('nr/nap', { uid: x.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(chip) });
  assert.equal((await napRaw(tre, 1000)).status, 400, 'chưa đủ 18 tuổi thì không nạp được');
  assert.equal((await mua('ratlon')).status, 200); assert.equal((await p.toi()).daMua.ngay, 500000);
  await p.chuyen(9000); await p.chuyen(9000); assert.equal((await p.get('ch')).j.daMua.ngay, 18500000, 'cửa hàng và nạp cộng chung trần ngày');
  assert.equal((await mua('nho')).status, 200, 'còn trong trần ngày 20 triệu'); assert.equal((await mua('lonnhat')).status, 200, 'còn trong trần ngày'); assert.equal((await mua('ratlon')).status, 400, 'vượt trần ngày');
  assert.equal((await napRaw(p, 2000)).status, 400, 'nạp vượt trần ngày bị từ chối ngay khi tạo lệnh');
  // Hai giao dich cung luc: ca hai van trong tran
  const z = await m.nguoi('hai_lan'); await Promise.all([z.chuyen(1500), z.chuyen(1500)]); assert.equal(z.chip(), 3000);
  // Cong tay: tat tu cong, hai lenh 9000 chip (18 trieu) cho duyet; cong tay ca hai duoc
  const y = await m.nguoi('cong_tay2'); await q.cau({ tuDong: false }); await y.chuyen(9000); await y.chuyen(9000);
  const ba = (await q.xem('?q=cong_tay2')).gd; assert.deepEqual(ba.map(x => x.tt), ['cho', 'cho']); assert.deepEqual(ma(await Promise.all(ba.map(x => q.lam('cong', { gd: x.id, pid: y.id })))), [200, 200]); assert.equal(y.chip(), 18000);
  await q.cau({});
  const k = await m.nguoi('tu_khoa'); await k.post('ch/khoa', { thoi: '24h' }); assert.equal((await napRaw(k, 1000)).status, 400, 'tự khóa thì không nạp được'); assert.equal(k.chip(), 0);
  const h = await m.nguoi('ha_muc'); await h.post('ch/han', { ngay: 500, thang: 1000 }); assert.equal((await napRaw(h, 1000)).status, 400, 'vượt hạn mức ngày của chính mình');
  await m.khop(q);
});

test('cộng tay: trùng cộng tự động, hai nhân viên cùng lúc, gán lại giữa chừng, từ chối; ghi nhật ký', async t => {
  const m = await mo(t), a = await m.nguoi('khach_a'), b = await m.nguoi('khach_b'), q = await m.quan(), cs = await m.quan('nhan_vien', 'hotro');
  await a.chuyen(); let g = (await q.xem()).gd[0]; assert.equal(g.tt, 'cong');
  assert.equal((await q.lam('cong', { gd: g.id, pid: a.id })).status, 409); assert.equal((await q.lam('tuchoi', { gd: g.id })).status, 409); assert.equal((await q.lam('gan', { gd: g.id, ten: 'khach_b' })).status, 409); assert.equal(a.chip(), 1000);
  assert.throws(() => m.app.q("INSERT INTO nr_xl(gd, at, ai, kq, pid, tien, chip, lydo, dv) VALUES(?, 0, 'x', 'cong', ?, 1, 1, 'x', 'dong')").run(g.id, a.id), /UNIQUE/);
  await q.cau({ tuDong: false }); await a.chuyenTho('khong_co_ai'); g = (await q.xem()).gd[0];
  assert.equal((await cs.lam('cong', { gd: g.id, pid: a.id })).status, 400, 'chưa gán'); assert.equal((await cs.lam('gan', { gd: g.id, ten: 'khong_co' })).status, 404); assert.equal((await cs.lam('gan', { gd: g.id, ten: 'khach_a', reason: '' })).status, 400);
  assert.equal((await cs.lam('gan', { gd: g.id, ten: 'khach_a' })).status, 200); assert.equal((await q.lam('gan', { gd: g.id, ten: 'khach_b' })).status, 200);
  assert.equal((await cs.lam('cong', { gd: g.id, pid: a.id })).status, 409, 'màn hình cũ còn thấy khach_a');
  assert.deepEqual(ma(await Promise.all([cs, q, cs].map(x => x.lam('cong', { gd: g.id, pid: b.id })))), [200, 409, 409]); assert.equal(b.chip(), 1000); assert.equal(a.chip(), 1000);
  await a.chuyenTho('khach_a'); g = (await q.xem()).gd[0]; assert.deepEqual(ma(await Promise.all([q.lam('tuchoi', { gd: g.id }), q.lam('tuchoi', { gd: g.id })])), [200, 409]); assert.equal((await a.toi()).gd[0].tt, 'tuchoi');
  const nk = m.app.q("SELECT admin, action FROM audit WHERE action LIKE '%(giả lập)'").all().map(x => x.admin + ':' + x.action); assert.ok(nk.includes('nhan_vien:Gán người chơi cho giao dịch (giả lập)')); assert.ok(nk.some(x => /Cộng nạp bằng tay/.test(x)));
  assert.equal(nk.filter(x => /Cộng nạp bằng tay/.test(x)).length, 1);
  await m.khop(q);
});

test('tỉ giá chốt lúc nhận giao dịch: đổi mức sau đó không đổi số chip của giao dịch đang chờ', async t => {
  const m = await mo(t), p = await m.nguoi('gia_cu'), q = await m.quan(); await q.cau({ tuDong: false }); await p.chuyen(); await q.cau({ tuDong: true, dongNap: 2000 });
  const g = (await q.xem()).gd[0]; assert.equal(g.tt, 'cho'); await q.lam('cong', { gd: g.id, pid: p.id }); assert.equal(p.chip(), 1000, 'giao dịch cũ giữ 1.000 chip'); await p.chuyen(); assert.equal(p.chip(), 1500, 'từ nay 2.000 đ một chip');
});

test('thẻ cào giả lập: chỉ mã GIA-, dùng một lần, vướng trần thì thẻ chưa bị dùng', async t => {
  const m = await mo(t), a = await m.nguoi('the_a'), b = await m.nguoi('the_b'), q = await m.quan(), nap = (p, x) => p.post('nr/the', { uid: p.id, ma: x });
  const { ds } = (await q.lam('the', { dongNap: 1000, tien: 1000000, n: 2 })).j; assert.ok(ds.every(x => /^GIA(-[A-Z2-9]{4}){3}$/.test(x)));
  for (const x of ['1234567890123', 'GIA-1', 'GIA-AAAA-AAAA-AAAA', '', null]) assert.equal((await nap(a, x)).status, 400, String(x));
  assert.deepEqual(ma(await Promise.all([nap(a, ds[0]), nap(b, ds[0])])), [200, 400]); assert.equal(a.chip() + b.chip(), 1000);
  const co = a.chip() ? a : b, kia = co === a ? b : a; assert.equal((await nap(co, ds[0].toLowerCase())).j.trung, true); assert.equal(co.chip(), 1000);
  await q.lam('the', { dongNap: 1000, tien: 10000000, n: 1 }).then(r => assert.equal(r.status, 200));
  assert.ok(!m.app.q('SELECT detail FROM audit').all().some(x => x.detail.includes(ds[0])), 'mã thẻ không nằm trong nhật ký');
  await m.khop(q);
});

test('rút: giữ chip ngay, quá số dư, tối thiểu, tối đa mỗi ngày, gửi trùng, hai lệnh cùng lúc', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_rut'), q = await m.quan(); await p.chuyen(500); assert.equal(p.chip(), 500);
  assert.equal((await p.rut(501)).status, 400); assert.equal((await p.rut(99)).status, 400); assert.equal((await p.rut(200, { nh: 9 })).status, 400); assert.equal((await p.rut(200, { so: '0123456789' })).status, 400);
  for (const x of [0, -200, 200.5, '200', null]) assert.equal((await p.rut(x)).status, 400, String(x));
  assert.equal(p.chip(), 500);
  const key = khoa(), l = await Promise.all([1, 2, 3].map(() => p.rut(200, { key }))); assert.deepEqual(ma(l), [200, 200, 200]); assert.equal(p.chip(), 300, 'cùng khóa chỉ giữ chip một lần'); assert.equal((await p.rut(100, { key })).status, 409);
  assert.equal((await Promise.all([p.rut(150), p.rut(150)])).filter(x => x.status === 200).length, 1); assert.equal(p.chip(), 150);
  await q.cau({ rutNgay: 600 }); const c = await m.nguoi('rut_ngay'); await c.chuyen(1000); assert.equal((await c.rut(500)).status, 200); assert.equal((await c.rut(200)).status, 400);
  const id = (await c.toi()).rut[0].id; assert.equal((await c.huy(id)).status, 200); assert.equal((await c.rut(600)).status, 200, 'lệnh đã hủy không tính vào mức ngày');
  assert.throws(() => m.app.q('DELETE FROM nr_rut').run(), /chi them/); await m.khop(q);
});

test('rút: duyệt hai lần, từ chối trả chip một lần, hủy cùng lúc với duyệt; duyệt xong hiện ở app ngân hàng', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_rut'), x = await m.nguoi('nguoi_khac'), q = await m.quan(), cs = await m.quan('nhan_vien', 'hotro'); await p.chuyen(10000);
  const xet = (ai, id, duyet) => ai.lam('rut', { id, duyet }), tao = async () => (await p.rut(1000)).j.id;
  let id = await tao(); assert.equal((await x.huy(id)).status, 404); assert.deepEqual(ma(await Promise.all([xet(q, id, true), xet(cs, id, true)])), [200, 409]); assert.equal((await p.huy(id)).status, 409); assert.equal(p.chip(), 9000);
  const sk = (await p.get('nr/nganhang')).j.ds; assert.equal(sk.filter(g => g.chieu === 'den' && g.ma === `RA-${id}` && g.tien === 1000000).length, 1); assert.equal((await x.get('nr/nganhang')).j.ds.length, 0);
  id = await tao(); assert.deepEqual(ma(await Promise.all([xet(q, id, false), xet(cs, id, false), xet(q, id, true)])), [200, 409, 409]); assert.equal(m.app.q('SELECT COUNT(*) n FROM nr_rut_xl WHERE rut = ?').get(id).n, 1);
  let co = 9000 - (m.app.q('SELECT kq FROM nr_rut_xl WHERE rut = ?').get(id).kq === 'duyet' ? 1000 : 0); assert.equal(p.chip(), co);
  for (let i = 0; i < 6; i++) { id = await tao(); const l = await Promise.all(i % 2 ? [p.huy(id), xet(q, id, true)] : [xet(q, id, true), p.huy(id)]); assert.deepEqual(ma(l), [200, 409]); const kq = m.app.q('SELECT kq FROM nr_rut_xl WHERE rut = ?').get(id).kq; if (kq === 'duyet') co -= 1000; assert.equal(p.chip(), co, kq); }
  id = await tao(); assert.deepEqual(ma(await Promise.all([p.huy(id), p.huy(id)])), [200, 409]); assert.equal(p.chip(), co);
  assert.throws(() => m.app.q("INSERT INTO nr_rut_xl VALUES(?, 0, 'x', 'tuchoi', 'x')").run(id), /UNIQUE/); await m.khop(q);
});

test('phân quyền: người chơi, hỗ trợ, kế toán, quản lý, chủ; hạn mức cộng mỗi ngày vẫn áp cho cộng tay', async t => {
  const m = await mo(t, true, { limits: { register: 1e5, hanMuc: 1500 } }), p = await m.nguoi('khach_q'), chu = await m.quan(); await p.chuyenTho('khach_q'); const gd = (await chu.xem()).gd[0].id;
  for (const v of ['gan', 'cong', 'tuchoi', 'rut', 'tk', 'vip', 'cau', 'the']) assert.equal((await p.post('admin/nr/' + v, { gd, reason: 'thử nghiệm' })).status, 401, v);
  const ht = await m.quan('nv_hotro', 'hotro'), kt = await m.quan('nv_ketoan', 'ketoan'), ql = await m.quan('nv_quanly', 'quanly'), cam = async (ai, ds) => { for (const v of ds) assert.equal((await ai.lam(v, { gd })).status, 403, v); };
  await cam(kt, ['gan', 'cong', 'tuchoi', 'rut', 'tk', 'vip', 'cau', 'the']); await cam(ht, ['tk', 'vip', 'cau', 'the']); await cam(ql, ['cau', 'the']);
  await chu.lam('the', { dongNap: 1000, tien: 1000000, n: 1 }); for (const ai of [ht, kt, ql]) assert.equal((await ai.xem()).the, null); assert.equal((await chu.xem()).the.length, 1);
  await ht.lam('gan', { gd, ten: 'khach_q' }); assert.equal((await ht.lam('cong', { gd, pid: p.id })).status, 200); await p.chuyenTho('khach_q'); const g2 = (await chu.xem()).gd[0].id; await ht.lam('gan', { gd: g2, ten: 'khach_q' });
  assert.equal((await ht.lam('cong', { gd: g2, pid: p.id })).status, 403, 'quá hạn mức ngày'); assert.equal(p.chip(), 1000); assert.equal((await chu.lam('cong', { gd: g2, pid: p.id })).status, 200); await m.khop(chu);
});


test('tài khoản nhận giả: bắt buộc tiền tố GIA- và chữ giả lập, chặn tên có thật; sửa, tắt, xóa giữ lịch sử', async t => {
  const m = await mo(t), p = await m.nguoi('khach_tk'), q = await m.quan(), tk = x => q.lam('tk', { ten: 'Ngân hàng Mây Hồng (giả lập)', so: 'GIA-123456', bat: true, ...x });
  for (const so of ['0123456789', 'gia-123456', 'GIA-12', 'GIA-12345678901', ' GIA-123456', 'GIA-12a456', 123456]) assert.equal((await tk({ so })).status, 400, String(so));
  for (const ten of ['Ngân hàng Mây Hồng', 'Vietcombank (giả lập)', 'V i e t c o m b a n k giả lập', 'VCB giả lập', 'MoMo giả lập', 'Ví Viettel (giả lập)', 'MB giả lập', 'Ngân hàng 0123456 (giả lập)']) assert.equal((await tk({ ten })).status, 400, ten);
  assert.equal((await tk()).status, 200); assert.equal((await tk()).status, 400, 'trùng số'); await p.chuyen(1000, { tk: 13 });
  assert.equal((await tk({ id: 13, so: 'GIA-999999' })).status, 200); assert.equal((await q.lam('tk', { id: 13, xoa: true })).status, 200); assert.equal((await p.toi()).tk.length, 12, '12 tài khoản gieo sẵn còn bật, tài khoản vừa xóa không hiện'); assert.equal((await p.chuyen(1000, { tk: 13 })).status, 404);
  assert.match((await p.get('nr/nganhang')).j.ds[0].den, /GIA-123456/); assert.ok((await p.toi()).nhan.every(x => /^GIA-9\d{7}$/.test(x.so) && /giả lập/.test(x.ten) && !NR.tenThat(x.ten)));
  assert.equal((await p.toi()).nhan.length, 4, 'rút chọn được trong bốn ví và ngân hàng giả');
  for (const x of [{ dongNap: 0 }, { toiDa: 20000001 }, { toiThieu: 0 }, { dongNap: 1.5 }, { dongNap: 999 }, { muc: [] }, { muc: [500000, 100000] }, { rutMin: 6e5 }, { rutMin: 0 }, { vip: { ...NR.CAU.vip, bac: 1 } }, { vip: null }, { dongRut: 0 }, { dongRut: 1000.5 }, { dongRut: undefined }, { dongNap: 1000, dongRut: 1001 }, { dongNap: 1000, dongRut: 1000, toiThieu: 999, muc: [100000] }]) assert.equal((await q.cau(x)).status, 400, JSON.stringify(x));
  await m.khop(q);
});

test('VIP: hạng theo tổng nạp đã cộng, ưu tiên hỗ trợ, nhân viên phụ trách, bàn riêng cùng luật; không tặng chip, không nới trần', async t => {
  const m = await mo(t, true, { live: { mucBan: {}, nhip: { dat: 400, khoa: 20, xem: 20, dien: 0, gom: 5 } } }), p = await m.nguoi('khach_vip'), r = await m.nguoi('khach_thuong'), q = await m.quan(), hang = async () => (await p.get('nr/vip')).j.vip;
  const gui = async (ai, loai) => (await ai.post('ht/gui', { loai, tieude: 'Cần giúp một việc', noidung: 'Nội dung cần giúp đỡ.' })).j.id, phieu = id => m.app.q('SELECT muc, nguoi FROM ht_phieu WHERE id = ?').get(id);
  assert.equal(await hang(), null); await p.chuyen(999); assert.equal(await hang(), null); await p.chuyen(10); assert.equal((await hang()).ma, 'dong'); assert.equal(p.chip(), 1009, 'đúng tỉ giá, không cộng thêm');
  assert.equal((await q.lam('vip', { id: p.id, nv: 'quan_ly' })).status, 400, 'chưa đủ hạng'); assert.equal((await p.get('live/nghe?ban=longho-vip')).status, 403);
  await q.cau({ vip: { dong: 100000, bac: 200000, vang: 300000, kimcuong: 400000 } }); assert.equal((await hang()).ma, 'kimcuong'); assert.equal((await q.lam('vip', { id: p.id, nv: 'ai_do' })).status, 400); assert.equal((await q.lam('vip', { id: p.id, nv: 'quan_ly' })).status, 200);
  assert.doesNotMatch(JSON.stringify(await p.toi()), /quan_ly/); assert.equal((await p.toi()).vip.nv, true);
  assert.deepEqual({ ...phieu(await gui(p, 'loi')) }, { muc: 'cao', nguoi: 'quan_ly' }); assert.equal(phieu(await gui(p, 'kiemSoat')).muc, 'khan'); assert.deepEqual({ ...phieu(await gui(r, 'loi')) }, { muc: 'thuong', nguoi: '' });
  assert.deepEqual((await p.toi()).han, { ngay: 20000000, thang: 100000000 }); assert.equal((await p.post('ch/han', { ngay: 20000001, thang: 100000000 })).status, 400);
  // Ban rieng: chung ham luat va muc tra voi ban chung, khong hien o sanh, nguoi khong co hang khong vao va khong dat duoc
  const b = m.app.casino.ban; assert.equal(b['longho-vip'].luat, b.longho.luat); assert.equal(b['longho-vip'].goc, 'longho'); assert.ok(!(await p.get('live')).j.ban.some(x => x.id === 'longho-vip')); assert.equal((await r.get('live/nghe?ban=longho-vip')).status, 403);
  await p.post('live/nap', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, so: 1000 });
  const dung = new AbortController(), sse = await fetch(`${p.o}/api/live/nghe?ban=longho-vip`, { headers: { cookie: p.ck() }, signal: dung.signal }); assert.equal(sse.status, 200); sse.body.pipeTo(new WritableStream()).catch(() => {});
  for (let i = 0; i < 100 && b['longho-vip'].pha !== 'dat'; i++) await new Promise(x => setTimeout(x, 10));
  const van = b['longho-vip'].van, dat = ai => ai.post('live/dat', { uid: ai.id, ma: khoa(), ban: 'longho-vip', van, cua: { d: 100 } }); assert.equal((await dat(r)).status, 403); assert.equal((await dat(p)).status, 200);
  const cuoc = () => m.app.q("SELECT dat, tra FROM lv_cuoc WHERE ban = 'longho-vip' AND van = ?").get(van); for (let i = 0; i < 200 && cuoc().tra === null; i++) await new Promise(x => setTimeout(x, 10));
  const kq = JSON.parse(m.app.q("SELECT kq FROM lv_van WHERE ban = 'longho-vip' AND van = ?").get(van).kq); assert.equal(cuoc().tra, b.longho.luat.tra({ d: 100 }, kq)); assert.deepEqual(m.app.casino.kiem(), []);
  dung.abort(); await m.khop(q);
});

test('V1: còn lệnh rút chờ thì không xóa được tài khoản, cả tự xóa lẫn xóa ở trang Dev; hủy lệnh rồi mới xóa được', async t => {
  const m = await mo(t), p = await m.nguoi('sap_xoa'), q = await m.quan(); await p.chuyen(500);
  const tuXoa = () => p.post('xoataikhoan', { uid: p.id, pass: MK }), devXoa = id => p.post('dev/delete', { pid: id }), song = () => m.app.q('SELECT name, locked FROM players WHERE id = ?').get(p.id);
  const id = (await p.rut(200)).j.id;
  for (const f of [tuXoa, () => devXoa(p.id)]) { const r = await f(); assert.equal(r.status, 400, r.chu); assert.match(r.chu, /lệnh rút giả lập đang chờ. Hủy lệnh/); }
  assert.deepEqual({ ...song() }, { name: 'sap_xoa', locked: 0 }); assert.equal(p.chip(), 300);
  assert.equal((await p.huy(id)).status, 200); assert.equal(p.chip(), 500); assert.equal((await tuXoa()).status, 200); assert.equal(song().locked, 1); await m.khop(q);
  // Xoa o trang Dev: giao dich nap dang cho cung chan; xu ly xong thi giu lich su chu khong xoa han
  const a = await m.nguoi('gui_nham'); await a.chuyenTho('gui_nham'); let r = await devXoa(a.id); assert.equal(r.status, 400); assert.match(r.chu, /giao dịch nạp giả lập đang chờ/);
  await q.lam('tuchoi', { gd: (await q.xem()).gd[0].id }); r = await devXoa(a.id); assert.equal(r.status, 200); assert.equal(r.j.han, false, 'còn lịch sử giao dịch nên chỉ ẩn danh');
  const moi = await m.nguoi('chua_lam_gi', false); assert.equal((await devXoa(moi.id)).j.han, true);
});

test('V2: rút không lời hơn nạp hay gói tốt nhất; đổi mức hoặc giá gói làm rút có lời thì máy chủ từ chối', async t => {
  const m = await mo(t), p = await m.nguoi('mua_roi_rut'), q = await m.quan(), { GOI } = require('../cuahang.js'), goi = ds => q.post('admin/ch/goi', { goi: ds }), sua = (id, x) => GOI.map(g => g.id === id ? { ...g, ...x } : g);
  assert.equal((await p.post('ch/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi: 'lonnhat', key: khoa() })).status, 200); assert.equal(p.chip(), 1000);
  await p.rut(1000); assert.equal((await p.toi()).rut[0].tien, 1000000, 'mua 1.000.000 đ, rút được 1.000.000 đ'); assert.equal((await p.toi()).muc.dongRut, 1000);
  for (const x of [{ dongNap: 1000, dongRut: 1001 }, { dongRut: 1500 }]) assert.equal((await q.cau(x)).status, 400, JSON.stringify(x));
  assert.equal((await q.cau({ dongNap: 2000, dongRut: 1000 })).status, 200, 'nạp 2.000 đ, rút 1.000 đ: không lời'); assert.equal((await q.cau({})).status, 200);
  assert.equal((await goi(sua('lonnhat', { gia: 999999 }))).status, 400, 'rút lời khi đồng khi rút cao hơn giá gói chia số chip'); assert.equal((await goi(sua('lonnhat', { gia: 1000000 }))).status, 200, 'vừa bằng đồng khi rút');
  assert.equal((await goi(sua('nho', { gia: 49000, bat: false }))).status, 400, 'gói đang tắt cũng tính'); assert.equal((await goi(sua('nho', { gia: 50000 }))).status, 200);
  // Nap le: tien khong chia het cho dong moi chip thi lam tron xuong, khong lam tron len
  assert.equal((await q.cau({ dongNap: 1500, dongRut: 1000, toiThieu: 1500, muc: [1500] })).status, 200); const n = await m.nguoi('nap_le'), napRaw = (x, chip) => x.post('nr/nap', { uid: x.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: chip * 1000 });
  assert.equal((await napRaw(n, 1)).status, 400, 'dưới mức nạp tối thiểu'); const ln = (await n.post('nr/nap', { uid: n.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: 3500 })).j.lenh; assert.equal((await n.post('nr/chuyen', { uid: n.id, key: khoa(), tk: ln.tk.id, tien: 3500, nd: ln.ma })).status, 200); assert.equal(n.chip(), 2);
  // Du lieu cu (cau hinh bang xu, khong co dau donvi): bi bo, dung mac dinh. Goi cu bang xu cung bi bo
  m.app.q('UPDATE nr_cau SET json = ?').run(JSON.stringify({ tuDong: true, tiGia: 10000, tiGiaRut: 12500 })); m.app.q('INSERT INTO ch_cau VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json').run(JSON.stringify([{ id: 'nho', ten: 'Gói Nhỏ', gia: 99, chip: 10000, bat: true }]));
  assert.equal((await p.toi()).muc.dongRut, 1000); assert.equal((await p.get('ch')).j.goi.find(g => g.id === 'nho').gia, 50000); await m.khop(q);
});

test('V2: hoàn đơn thu thiếu chip thì trần mua chỉ trả lại theo phần chip thu được', async t => {
  const m = await mo(t), p = await m.nguoi('hoan_thieu'), d = await m.nguoi('hoan_du'), q = await m.quan(), ver = x => m.app.q('SELECT ver FROM players WHERE id = ?').get(x.id).ver;
  const mua = (x, goi, lan2) => x.post('ch/mua', { uid: x.id, ver: ver(x), goi, key: khoa(), ...(lan2 && { lan2 }) }), hoan = don => q.post('admin/ch/hoan', { don, ly: 'mot_phan', reason: 'khách yêu cầu' });
  const a = (await mua(p, 'lonnhat')).j.don, b = (await mua(d, 'lonnhat')).j.don; await q.lam('rut', { id: (await p.rut(750)).j.id, duyet: true });
  assert.deepEqual((await hoan(a)).j, { thu: 250, thieu: 750 }); await hoan(b);
  assert.equal((await p.toi()).daMua.ngay, 750000, 'thu 1/4 chip thì phần thiếu 3/4 vẫn tính vào trần'); assert.equal((await p.get('ch')).j.daMua.thang, 750000); assert.equal((await d.toi()).daMua.ngay, 0);
  await p.chuyen(10000); assert.equal(p.chip(), 10000);  assert.equal((await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: 10000000 })).status, 400, 'vượt trần ngày nên không tạo được lệnh'); assert.equal((await mua(p, 'lonnhat', true)).status, 200, 'đơn đã hoàn không tính là lần mua trong ngày (lần nạp trước đó vẫn cần xác nhận)'); assert.equal((await mua(d, 'lonnhat')).status, 200); await m.khop(q);
});

test('V3: rút rồi hủy hay bị từ chối không làm phồng chip phát ra, chip nhận; số ròng vẫn khớp, kể cả hủy sang ngày sau', async t => {
  const m = await mo(t), p = await m.nguoi('rut_huy'), q = await m.quan(); await p.chuyen(1000);
  const so = () => m.app.q("SELECT TOTAL(vao) vao, TOTAL(ra) ra FROM nguon_nguoi WHERE pid = ? AND nguon = 'rutgia'").get(p.id), ngay = () => m.app.q("SELECT TOTAL(vao) vao, TOTAL(ra) ra FROM nguon_ngay WHERE nguon = 'rutgia'").get();
  const truoc = (await q.get('admin/qt/baocao')).j;
  for (let i = 0; i < 3; i++) { const id = (await p.rut(300)).j.id; assert.deepEqual({ ...so() }, { vao: 0, ra: 300 }); await (i % 2 ? q.lam('rut', { id, duyet: false }) : p.huy(id)); }
  assert.deepEqual([{ ...so() }, { ...ngay() }], [{ vao: 0, ra: 0 }, { vao: 0, ra: 0 }]); const sau = (await q.get('admin/qt/baocao')).j; assert.deepEqual([sau.tong.nguoi.vao, sau.tong.nguoi.ra], [truoc.tong.nguoi.vao, truoc.tong.nguoi.ra]); await m.khop(q);
  // Lenh gui hom qua, huy hom nay: bot o cot "ra" cua hom qua, hom nay khong co dong nao
  const giu = (await p.rut(200)).j.id, id = (await p.rut(300)).j.id, hq = new Date(Date.now() - 864e5).toLocaleDateString('sv');
  m.app.q('DROP TRIGGER nr_rut_upd').run(); m.app.q('UPDATE nr_rut SET at = at - 864e5').run(); for (const b of ['nguon_nguoi', 'nguon_ngay']) m.app.q(`UPDATE ${b} SET day = ? WHERE nguon = 'rutgia'`).run(hq);
  assert.equal((await p.huy(id)).status, 200); assert.deepEqual(m.app.q("SELECT day, vao, ra FROM nguon_ngay WHERE nguon = 'rutgia'").all().map(x => ({ ...x })), [{ day: hq, vao: 0, ra: 200 }]); await m.khop(q);
  await q.lam('rut', { id: giu, duyet: true }); assert.deepEqual({ ...so() }, { vao: 0, ra: 200 }); await m.khop(q);
});


test('V4, N6: Hỗ trợ và Quản lý làm phiếu theo bảng quyền; mẫu chỉ Quản lý và Chủ sửa; phụ trách VIP phải mở được trang hỗ trợ; tên quản trị chỉ Quản lý và Chủ thấy', async t => {
  const m = await mo(t), p = await m.nguoi('khach_vip'), chu = await m.quan(), ht = await m.quan('nv_hotro', 'hotro'), ql = await m.quan('nv_quanly', 'quanly'), kt = await m.quan('nv_ketoan', 'ketoan');
  await chu.cau({ vip: { dong: 100000, bac: 200000, vang: 300000, kimcuong: 400000 } }); await p.chuyen(500);
  assert.equal((await ql.lam('vip', { id: p.id, nv: 'nv_ketoan' })).status, 400); assert.equal((await ql.lam('vip', { id: p.id, cu: '', nv: 'nv_hotro' })).status, 200); assert.equal((await ql.lam('vip', { id: p.id, cu: '', nv: '' })).status, 409, 'trang cũ'); assert.equal((await ql.lam('vip', { id: p.id, cu: 'nv_hotro', nv: 'nv_hotro' })).status, 200);
  let lan = 0; const gui = async () => (await p.post('ht/gui', { loai: 'loi', tieude: `Cần giúp việc ${++lan}`, noidung: 'Nội dung cần giúp đỡ.' })).j.id, id = await gui(), nguoi = i => m.app.q('SELECT nguoi FROM ht_phieu WHERE id = ?').get(i).nguoi; assert.equal(nguoi(id), 'nv_hotro');
  for (const ai of [ht, ql]) { for (const u of ['', '/phieu?id=' + id, '/mau']) assert.equal((await ai.get('admin/ht' + u)).status, 200, u); assert.equal((await ai.post('admin/ht/traloi', { id, noidung: 'Chào bạn, chúng tôi đang xem.', noibo: false })).status, 200); }
  for (const u of ['', '/phieu?id=' + id, '/mau', '/baocao']) assert.equal((await kt.get('admin/ht' + u)).status, 403, u); assert.equal((await kt.post('admin/ht/traloi', { id, noidung: 'Chào bạn.', noibo: false })).status, 403);
  for (const ai of [ht, ql]) { assert.equal((await ai.post('admin/ht/sua', { id, muc: 'khan' })).status, 200); assert.equal((await ai.get('admin/ht/baocao')).status, 200); assert.equal((await ai.post('admin/ch/goi', { goi: [] })).status, 403); }
  for (const u of ['mau', 'phieumau']) assert.equal((await ht.post('admin/ht/' + u, { ten: 'Mẫu thử', noidung: 'Nội dung mẫu' })).status, 403, u); assert.equal((await ql.post('admin/ht/mau', { ten: 'Mẫu thử', noidung: 'Nội dung mẫu' })).status, 200); assert.deepEqual([(await ht.get('admin/ht')).j.suaMau, (await ql.get('admin/ht')).j.suaMau], [false, true]);
  const ten = ['nv_hotro', 'nv_quanly', 'quan_ly']; for (const ai of [chu, ql]) { assert.deepEqual((await ai.xem()).nv, ten); assert.deepEqual((await ai.get('admin/ht')).j.admin, ten); }
  for (const ai of [ht, kt]) assert.deepEqual((await ai.xem()).nv, []); assert.deepEqual((await ht.get('admin/ht')).j.admin, []);
  assert.equal((await chu.post('admin/ht/sua', { id, nguoi: 'nv_ketoan' })).status, 400);
  m.app.q("UPDATE admins SET vai = 'ketoan' WHERE name = 'nv_hotro'").run(); assert.equal(nguoi(await gui()), '', 'đổi vai rồi thì không giao phiếu cho người đó nữa');
});

test('N1: che nội dung chuyển khoản của tài khoản đã xóa, tìm cũng không ra; N4: báo cáo có tên bàn riêng', async t => {
  const m = await mo(t), a = await m.nguoi('ten_se_xoa'), b = await m.nguoi('ban_be'), q = await m.quan(); await a.chuyenTho(); await b.chuyenTho(); await b.chuyenTho(); await a.chuyenTho(); await q.lam('tuchoi', { gd: (await q.xem()).gd[0].id });
  assert.equal((await q.xem('?q=ten_se_xoa')).gd.length, 2); assert.equal((await a.post('xoataikhoan', { uid: a.id, pass: MK })).status, 200);
  const x = await q.xem(); assert.doesNotMatch(JSON.stringify(x), /ten_se_xoa/); assert.deepEqual(x.gd.map(g => g.nd), ['(đã ẩn)', 'ban_be', 'ban_be', '(đã ẩn)']); assert.equal((await q.xem('?q=ten_se_xoa')).gd.length, 0);
  assert.deepEqual((await b.get('nr/nganhang')).j.ds.map(g => g.nd), ['ban_be', 'ban_be']); await m.khop(q);
  m.app.q("INSERT INTO tro_ngay(day, loai, tro, dat, tra, van) VALUES(?, 'nguoi', 'longho-vip', 100, 0, 1)").run(new Date().toLocaleDateString('sv')); assert.match((await q.get('admin/qt/baocao/csv?bang=tro')).chu, /Rồng Hổ bàn VIP/); assert.match((await b.raw('admin.html')).chu, /banvip-ten\.js"><\/script><script src="admin\.js"/);
});

test('N3: nội dung có dấu đúng nguyên văn thì vào thẳng tài khoản đó, dù có tên khác dấu; N5: nội dung có dãy số dài bị từ chối và không lưu', async t => {
  const m = await mo(t), a = await m.nguoi('lan_anh'), b = await m.nguoi('Lân_Anh'), so = await m.nguoi('so_12345678'), n = () => m.app.q('SELECT COUNT(*) n FROM nr_gd').get().n;
  await a.chuyen(); assert.deepEqual([a.chip(), b.chip()], [1000, 0]); for (const nd of ['lan_anh', 'LAN_ANH', 'Lan_Anh', 'LÂN_ANH']) { await b.chuyenTho(nd); assert.deepEqual([a.chip(), b.chip()], [1000, 0], nd); }
  const cu = n(); for (const nd of ['0912345678', 'lan_anh 12345678', '1234 5678', '1234.56-78', '１２３４５６７８', '1234\u200b5678', 'SO_12345678', 'so_12345678 nap']) { const r = await a.chuyenTho(nd); assert.equal(r.status, 400, nd); assert.match(r.chu, /dãy số/); }
  assert.equal(n(), cu); assert.equal((await a.chuyen()).status, 200); assert.equal((await a.chuyen()).status, 200); assert.equal(a.chip(), 3000); assert.equal(so.chip(), 0, 'tên có số không tự cộng');
});

test('M1: lập tên không dấu không hứng được chip của người có dấu; tên chỉ khác hoa thường không đăng ký được', async t => {
  const m = await mo(t), v = await m.nguoi('Nguyễn_Hoa'), k = await m.nguoi('Nguyen_Hoa'), q = await m.quan(), chip = () => [v.chip(), k.chip()];
  for (const nd of ['nguyen_hoa', 'Nguyen_Hoa', 'NGUYEN_HOA', ' nguyen_hoa ']) { await v.chuyenTho(nd); assert.equal((await q.xem()).gd[0].vi, 'nhieu', nd); assert.deepEqual(chip(), [0, 0], nd); }
  await v.chuyen(); assert.deepEqual(chip(), [1000, 0]);
  const c = m.khach(); assert.equal((await c.post('register', { name: 'NGUYEN_HOA', pass: MK, w: blank() })).status, 409);
  const mot = await m.nguoi('Tran_Binh'); await mot.chuyen(); assert.equal(mot.chip(), 1000, 'chỉ một người thì không dấu vẫn tự cộng'); await m.khop(q);
});

test('M2: còn lệnh rút chờ thì không hoàn được đơn, nên không giữ được cả chip lẫn trần', async t => {
  const m = await mo(t), p = await m.nguoi('giu_ca_hai'), q = await m.quan(), mua = await p.post('ch/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi: 'lonnhat', key: khoa() });
  const hoan = () => q.post('admin/ch/hoan', { don: mua.j.don, ly: 'nham', reason: 'thử hoàn' }), id = (await p.rut(1000)).j.id; assert.equal(p.chip(), 0);
  const r = await hoan(); assert.equal(r.status, 400); assert.match(r.chu, /còn lệnh rút giả lập đang chờ/); assert.equal((await p.toi()).daMua.ngay, 1000000); assert.equal(m.app.q('SELECT COUNT(*) n FROM ch_hoan').get().n, 0);
  assert.equal((await p.huy(id)).status, 200); assert.deepEqual((await hoan()).j, { thu: 1000, thieu: 0 }); assert.equal(p.chip(), 0); assert.equal((await p.toi()).daMua.ngay, 0); await m.khop(q);
});

test('M3: nội dung chưa gán mà là tên tài khoản đã xóa cũng bị che; không lưu tên; người mới dùng lại tên thì giao dịch mới của họ vẫn hiện', async t => {
  const m = await mo(t), v = await m.nguoi('Phạm_Hồng'), k = await m.nguoi('pham_hong'), b = await m.nguoi('ban_gui'), q = await m.quan(), nd = async () => (await q.xem()).gd.map(g => g.nd);
  await b.chuyenTho('PHAM_HONG'); await b.chuyenTho('pham_hongg'); assert.deepEqual(await nd(), ['pham_hongg', 'PHAM_HONG']);
  assert.equal((await v.post('xoataikhoan', { uid: v.id, pass: MK })).status, 200); assert.deepEqual(await nd(), ['pham_hongg', '(đã ẩn)']); assert.equal((await q.xem('?q=pham_hong')).gd.length, 1); assert.deepEqual((await b.get('nr/nganhang')).j.ds.map(g => g.nd), ['pham_hongg', '(đã ẩn)']);
  const an = m.app.q('SELECT * FROM nr_an').all(); assert.equal(an.length, 1); assert.match(an[0].bam, /^[0-9a-f]{64}$/); assert.notEqual(an[0].bam, crypto.createHash('sha256').update('pham_hong').digest('hex'));
  // Nguoi con lai van dung ten do: giao dich cua chinh ho khong bi che
  await new Promise(r => setTimeout(r, 5)); await k.chuyenTho('pham_hong'); assert.equal(k.chip(), 0, 'tên không tự cộng'); assert.equal((await nd())[0], 'pham_hong');
  // Xoa o trang Dev cung nho, va khi khong con ai mang ten do thi giao dich gui sau cung che
  assert.equal((await k.post('dev/delete', { pid: k.id })).status, 400, 'còn giao dịch chờ thì chưa xóa'); await q.lam('tuchoi', { gd: (await q.xem()).gd[0].id }); assert.equal((await k.post('dev/delete', { pid: k.id })).status, 200); await new Promise(r => setTimeout(r, 5)); await b.chuyenTho('pham_hong'); assert.deepEqual(await nd(), ['(đã ẩn)', '(đã ẩn)', 'pham_hongg', '(đã ẩn)']); await m.khop(q);
});

const layBan = async (t, m, p, ban) => { // mo ban Live, tra ve ham dat vao van dang nhan cuoc
  const dung = new AbortController(), sse = await fetch(`${p.o}/api/live/nghe?ban=${ban}`, { headers: { cookie: p.ck() }, signal: dung.signal }); assert.equal(sse.status, 200); sse.body.pipeTo(new WritableStream()).catch(() => {}); t.after(() => dung.abort());
  const b = m.app.casino.ban[ban]; for (let i = 0; i < 100 && b.pha !== 'dat'; i++) await new Promise(x => setTimeout(x, 10));
  return so => p.post('live/dat', { uid: p.id, ma: khoa(), ban, van: b.van, cua: { d: so } });
};

test('tự khóa đặt cược: chặn chuyển khoản, thẻ cào, cộng tay và lệnh đang chờ duyệt; rút và hủy rút vẫn được; hết khóa thì nạp lại', async t => {
  const m = await mo(t, true, { limits: { register: 1e5, canDuyet: 3000 } }), p = await m.nguoi('tu_khoa'), q = await m.quan(), q2 = await m.quan('quan_hai');
  await p.chuyen(500); await p.chuyen(); await p.chuyen(200); await p.chuyen(3000);
  const [lon, gd] = [(await q.xem()).gd[0].id, (await q.xem()).gd[1].id]; assert.equal((await q.xem()).gd[0].vi, 'lon');
  const the = (await q.lam('the', { dongNap: 1000, tien: 1000000, n: 1 })).j.ds[0]; for (const g of [gd, lon]) await q.lam('gan', { gd: g, ten: 'tu_khoa' });
  const cho = (await q.lam('cong', { gd: lon, pid: p.id })).j.choDuyet; assert.ok(cho);
  assert.equal((await p.post('gioihan/khoa', { uid: p.id, ngay: 1, dongY: true })).status, 200); assert.ok((await p.toi()).khoaCuoc > Date.now());
  assert.equal((await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(1000) })).status, 400, 'tự khóa thì không tạo được lệnh nạp'); const cuChip = p.chip(); await p.chuyenTho('tu_khoa', 1000); const gId = (await q.xem()).gd[0].id; await q.lam('gan', { gd: gId, ten: 'tu_khoa' });
  let r = await p.post('nr/the', { uid: p.id, ma: the }); assert.equal(r.status, 400); assert.match(r.chu, /tự khóa đặt cược/);
  r = await q.lam('cong', { gd: gId, pid: p.id }); assert.equal(r.status, 400); assert.match(r.chu, /tự khóa đặt cược/);
  r = await q2.post('admin/pt/duyet', { id: cho, ok: true }); assert.equal(r.status, 400, 'khóa sau khi xin duyệt cũng chặn'); assert.equal(p.chip(), cuChip);
  const id = (await p.rut(200)).j.id; assert.ok(id); assert.equal((await p.huy(id)).status, 200); const id2 = (await p.rut(100)).j.id; assert.equal((await q2.lam('rut', { id: id2, duyet: true })).status, 200); assert.equal(p.chip(), cuChip - 100);
  m.app.q('UPDATE gh SET khoa = ? WHERE pid = ?').run(Date.now() - 1, p.id); assert.equal((await p.toi()).khoaCuoc, 0);
  assert.equal((await p.post('nr/the', { uid: p.id, ma: the })).status, 200, 'thẻ chưa bị dùng'); assert.equal((await q2.post('admin/pt/duyet', { id: cho, ok: true })).status, 200); assert.equal(p.chip(), cuChip + 3900); await m.khop(q);
});


test('bàn VIP: tự khóa, giới hạn ván, ngày và thời gian chặn y như bàn Rồng Hổ thường, tính chung một sổ', async t => {
  const m = await mo(t, true, { live: { mucBan: {}, nhip: { dat: 20000, khoa: 20, xem: 20, dien: 0, gom: 5 } } }), p = await m.nguoi('khach_vip'), q = await m.quan();
  await q.cau({ vip: { dong: 100000, bac: 200000, vang: 300000, kimcuong: 400000 } }); await p.chuyen(500); await p.post('live/nap', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, so: 500 });
  const vip = await layBan(t, m, p, 'longho-vip'), thuong = await layBan(t, m, p, 'longho'), han = muc => p.post('gioihan', { uid: p.id, muc }), so = () => m.app.q('SELECT dat FROM gh_ngay WHERE pid = ?').get(p.id).dat;
  const chan = async re => { const l = [await vip(30), await thuong(30)]; for (const r of l) { assert.equal(r.status, 403, r.chu); assert.match(r.chu, re); assert.equal(r.j.gioiHan, true); } assert.equal(l[0].j.error, l[1].j.error); };
  assert.equal((await vip(30)).status, 200); assert.equal((await thuong(20)).status, 200); assert.equal(so(), 50, 'hai bàn cộng chung');
  await han({ thuaNgay: 55 }); await chan(/còn được thua 5 chip/); m.app.q('DELETE FROM gh').run();
  await han({ moiNgay: 60 }); await chan(/giới hạn cược trong ngày/); assert.equal((await vip(10)).status, 200); assert.equal(so(), 60);
  m.app.q('DELETE FROM gh').run(); await han({ moiVan: 25 }); await chan(/giới hạn mỗi ván/);
  m.app.q('DELETE FROM gh').run(); await han({ phutNgay: 10 }); m.app.q('UPDATE gh_ngay SET ms = 600000 WHERE pid = ?').run(p.id); await chan(/đủ 10 phút/);
  m.app.q('DELETE FROM gh').run(); await p.post('gioihan/khoa', { uid: p.id, ngay: 1, dongY: true }); await chan(/tự khóa đặt cược/); assert.equal(so(), 60); assert.equal(m.app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(p.id).chip, 440);
});

test('người thứ hai duyệt: cộng tay lớn, duyệt rút lớn, tạo nhiều thẻ; không tự duyệt, áp đúng một lần, Quản lý duyệt được việc của mình', async t => {
  const m = await mo(t, true, { limits: { register: 1e5, canDuyet: 3000 } }), _ = await m.nguoi('nguoi_so_1'), __ = await m.nguoi('nguoi_so_2'), p = await m.nguoi('khach_lon'), a = await m.quan(), ht = await m.quan('nv_hotro', 'hotro'), ql = await m.quan('nv_quanly', 'quanly'), ql2 = await m.quan('nv_quanly2', 'quanly'), kt = await m.quan('nv_ketoan', 'ketoan');
  const duyet = (ai, id, ok = true) => ai.post('admin/pt/duyet', { id, ok }), cho = async ai => (await ai.get('admin/pt')).j.cho ?? [], moi = async chip => { await p.chuyenTho('khach_lon', chip); const g = (await a.xem()).gd[0].id; await a.lam('gan', { gd: g, ten: 'khach_lon' }); return g; };
  // Cong tay: chia nho cung bi tinh don trong ngay
  const g1 = await moi(2000), g2 = await moi(2000); assert.equal((await ht.lam('cong', { gd: g1, pid: p.id })).status, 200); let r = await ht.lam('cong', { gd: g2, pid: p.id }); assert.equal(r.status, 409); const id = r.j.choDuyet; assert.ok(id); assert.match(r.chu, /người thứ hai/); assert.equal(p.chip(), 2000); assert.equal((await a.xem()).gd[0].tt, 'cho');
  assert.equal((await ht.lam('cong', { gd: g2, pid: p.id })).j.choDuyet, id, 'gửi lại không tạo thêm'); assert.match((await cho(ql))[0].mota, /Cộng nạp giả lập GL\w+ cho khach_lon: 2\.000 chip\. Chưa qua duyệt trong 24 giờ, kể cả lệnh này: người xin 4\.000, người nhận 4\.000\. Lý do/); assert.equal((await cho(kt)).length, 0);
  for (const ai of [ht, kt]) assert.equal((await duyet(ai, id)).status, 403); r = await Promise.all([duyet(ql, id), duyet(a, id)]); assert.deepEqual(ma(r), [200, 400]); assert.equal(p.chip(), 4000); assert.equal((await duyet(ql, id)).status, 400); assert.equal(m.app.q("SELECT so FROM pt_chip WHERE ai = 'nv_hotro'").get().so, 4000, 'hạn mức tính cho người xin');
  // Giao dich da xu ly trong luc cho thi duyet khong cong them
  const g3 = await moi(3000); const id3 = (await ql.lam('cong', { gd: g3, pid: p.id })).j.choDuyet; assert.equal((await duyet(ql, id3)).status, 403, 'tự duyệt'); await a.lam('tuchoi', { gd: g3 }); assert.equal((await duyet(ql2, id3)).status, 409); assert.equal(p.chip(), 4000); assert.equal((await duyet(ql2, id3, false)).status, 200);
  // Rut: chi duyet moi can hai nguoi; nguoi choi huy truoc thi duyet khong con tac dung
  const r1 = (await p.rut(3000)).j.id; r = await ql.lam('rut', { id: r1, duyet: true }); assert.equal(r.status, 409); assert.ok(r.j.choDuyet); assert.equal((await a.xem()).rut[0].tt, 'cho'); assert.equal((await p.huy(r1)).status, 200); assert.equal((await duyet(ql2, r.j.choDuyet)).status, 409); assert.equal(p.chip(), 4000);
  const r2 = (await p.rut(3000)).j.id, idr = (await ql.lam('rut', { id: r2, duyet: true })).j.choDuyet; assert.match((await cho(ql2)).find(x => x.id === idr).mota, /Duyệt rút giả lập RA-\d+ của khach_lon: 3\.000 chip\. Chưa qua duyệt .* Lý do/); assert.equal((await duyet(ql2, idr)).status, 200); assert.equal((await a.xem()).rut[0].tt, 'duyet'); assert.equal(p.chip(), 1000);
  const r3 = (await p.rut(1000)).j.id; assert.equal((await ql.lam('rut', { id: r3, duyet: false })).status, 200, 'từ chối thì không cần'); assert.equal(p.chip(), 1000);
  // The: tinh ca lo. Quan ly khong tao the nen cung khong duyet duoc
  assert.equal((await a.lam('the', { dongNap: 1000, tien: 1000000, n: 1 })).status, 200); r = await a.lam('the', { dongNap: 1000, tien: 1000000, n: 3 }); assert.equal(r.status, 409); assert.equal((await a.xem()).the.length, 1); assert.equal((await duyet(ql, r.j.choDuyet)).status, 403); 
  const b = await m.quan('chu_hai'); assert.equal((await duyet(b, r.j.choDuyet)).status, 200); assert.equal((await a.xem()).the.length, 4); await m.khop(a);
});

test('thống kê đọc sổ cái: nạp và rút có tên riêng, không vào chip không rõ nguồn hay chip phát; hủy rút không hiện như chip phát', async t => {
  const m = await mo(t), p = await m.nguoi('khach_so'), q = await m.quan(), hq = new Date(Date.now() - 864e5).toLocaleDateString('sv'); m.app.q('UPDATE so_cai_moc SET day = ?').run(hq); // coi nhu so cai mo tu hom qua: hom nay doc so cai
  await p.chuyen(1000); const a = (await p.rut(300)).j.id; await p.huy(a); const bc = async () => { const r = await q.get('admin/phat/bc'); assert.equal(r.status, 200, r.chu); return r.j; }, dong = (d, n) => d.nguon.find(x => x.nguon === n && x.loai === 'nguoi');
  let d = await bc(); assert.deepEqual([dong(d, 'napgia').ten, dong(d, 'napgia').nhom, dong(d, 'napgia').chip], ['Nạp giả lập', 'mua', 1000]); { const x = dong(d, 'rutgia'); assert.deepEqual([x.ten, x.nhom, x.chip, x.raChip, x.phat, x.nguoi], ['Rút giả lập', 'mua', 0, 0, 0, 0]); }
  const b = (await p.rut(200)).j.id; await q.lam('rut', { id: b, duyet: true }); d = await bc(); assert.deepEqual([dong(d, 'rutgia').chip, dong(d, 'rutgia').raChip], [0, 200]);
  assert.equal(dong(d, 'khong_ro'), undefined); assert.deepEqual([d.tong.nguoi.phat, d.tong.nguoi.mua, d.tong.nguoi.lechViChip], [0, 800, 0]); await m.khop(q);
});

test('tự khóa đặt cược: cửa hàng không bán gói, không giao đơn chờ; hủy đơn chờ và hoàn đơn vẫn được; hết khóa thì mua lại', async t => {
  const m = await mo(t), p = await m.nguoi('khoa_mua'), q = await m.quan(), mua = (goi, x = {}) => p.post('ch/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi, key: khoa(), lan2: true, ...x }), cho = (don, duyet) => q.post('admin/ch/cho', { don, duyet, reason: 'thử nghiệm' });
  const da = (await mua('nho')).j.don, d1 = (await mua('nho', { kichban: 'cho' })).j.don, d2 = (await mua('nho', { kichban: 'cho' })).j.don, chip = p.chip(); assert.ok(chip > 0 && d1 && d2);
  await p.post('gioihan/khoa', { uid: p.id, ngay: 1, dongY: true }); assert.ok((await p.get('ch')).j.khoaCuoc > Date.now());
  let r = await mua('nho'); assert.equal(r.status, 403); assert.match(r.chu, /tự khóa đặt cược/); r = await cho(d1, true); assert.equal(r.status, 400); assert.match(r.chu, /tự khóa đặt cược/); assert.equal(p.chip(), chip);
  assert.equal((await cho(d2, false)).status, 200); assert.equal((await q.post('admin/ch/hoan', { don: da, ly: 'mot_phan', reason: 'khách yêu cầu' })).status, 200); assert.equal(p.chip(), 0);
  m.app.q('UPDATE gh SET khoa = ? WHERE pid = ?').run(Date.now() - 1, p.id); assert.equal((await cho(d1, true)).status, 200, 'đơn chờ còn nguyên'); assert.equal(p.chip(), chip); assert.equal((await mua('nho')).status, 200); await m.khop(q);
});

test('thẻ cào chốt chip lúc tạo: đổi tỉ giá không đổi thẻ cũ; rút không lời hơn thẻ chưa dùng; duyệt đúng số đã xin', async t => {
  const m = await mo(t, true, { limits: { register: 1e5, canDuyet: 30000 } }), p = await m.nguoi('the_cu'), q = await m.quan(), b = await m.quan('chu_hai'), nap = x => p.post('nr/the', { uid: p.id, ma: x }), tao = (ai, x) => ai.lam('the', { tien: 1000000, n: 1, dongNap: 1000, ...x });
  const [a1, a2] = (await tao(q, { n: 2 })).j.ds, cho = (await tao(q, { n: 40 })).j.choDuyet; assert.ok(cho);
  assert.equal((await q.cau({ dongNap: 2000, dongRut: 1000 })).status, 200); assert.equal((await nap(a1)).status, 200); assert.equal(p.chip(), 1000, 'đổi đồng nạp không làm thẻ cũ to ra');
  assert.equal((await b.post('admin/pt/duyet', { id: cho, ok: true })).status, 409, 'đồng nạp đổi thì lệnh đã xin không còn đúng số'); assert.equal((await tao(b)).status, 409); assert.equal((await tao(b, { dongNap: undefined })).status, 409); assert.equal((await q.xem()).the.length, 2);
  const c1 = (await tao(b, { dongNap: 2000 })).j.ds[0]; let r = await q.cau({ dongRut: 1000 }); assert.equal(r.status, 200);
  assert.equal((await nap(c1)).status, 200); assert.equal(p.chip(), 1500); assert.equal((await q.cau({})).status, 200, 'thẻ dùng rồi thì hạ được'); await nap(a2); assert.equal(p.chip(), 2500); await m.khop(q);
});

test('dữ liệu cũ: thẻ chưa có số chip được chốt một lần theo tỉ lệ cũ (xu × 100), bảng vẫn chỉ ghi thêm', async t => {
  const m = await mo(t), p = await m.nguoi('the_xua'), q = await m.quan(), [a, b] = (await q.lam('the', { dongNap: 1000, tien: 1000000, n: 2 })).j.ds; await p.post('nr/the', { uid: p.id, ma: a });
  // Ban cu: tien theo xu va chua co cot chip. Lam o ban sao roi dung ham gan() de chot chip
  m.app.q('DROP TRIGGER nr_the_upd').run(); m.app.q('UPDATE nr_the SET tien = 150 WHERE ma = ?').run(b);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-cu-')); m.app.db.exec(`VACUUM INTO '${path.join(dir, 'x.db').replace(/'/g, "''")}'`);
  const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(path.join(dir, 'x.db')); t.after(() => { db.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  db.exec('ALTER TABLE nr_the RENAME TO cu; CREATE TABLE nr_the(seri INTEGER PRIMARY KEY AUTOINCREMENT, ma TEXT NOT NULL UNIQUE, tien INTEGER NOT NULL, at INTEGER NOT NULL, ai TEXT NOT NULL); INSERT INTO nr_the SELECT seri, ma, tien, at, ai FROM cu; DROP TABLE cu');
  const qq = s => db.prepare(s), nr = () => NR.gan({ store: { db, q: qq, audit() {}, tx: fn => fn() }, admin: fn => ({ fn }), player: (max, fn) => ({ fn }), qt: { tenTro: {} }, cuaHang: { goiDs: () => [], tinhThem() {}, tinhTuCong() {}, khiDoiGoi() {}, khiHoan() {} } });
  const the = () => qq('SELECT chip, typeof(chip) k, dv FROM nr_the ORDER BY seri').all().map(x => [x.chip, x.k, x.dv]), khoaBang = () => assert.throws(() => db.exec('UPDATE nr_the SET chip = 1'), /chi them/);
  nr(); assert.deepEqual(the(), [[1000, 'integer', 'xu'], [15000, 'integer', 'xu']], 'thẻ đã dùng giữ số chip cũ, thẻ chưa dùng chốt theo xu × 100, cả hai đánh dấu đơn vị cũ'); khoaBang();
  nr(); assert.deepEqual(the(), [[1000, 'integer', 'xu'], [15000, 'integer', 'xu']], 'chạy lại không đổi gì'); khoaBang();
});

test('hạ tỉ giá rút: giao dịch nạp chưa xử lý đã chốt đồng khi rút quá cao thì chặn; xử lý xong hoặc không tăng thì lưu được', async t => {
  const { GOI } = require('../cuahang.js'), m = await mo(t), p = await m.nguoi('cho_cong'), q = await m.quan(); await q.cau({ tuDong: false }); await p.chuyen(2000); const gd = (await q.xem()).gd[0]; // giao dich cho: chot 1.000 dong cho 1 chip
  assert.equal((await q.post('admin/ch/goi', { goi: GOI.map(g => ({ ...g, gia: g.gia * 2 })) })).status, 200); await q.cau({ dongNap: 2000, dongRut: 1000 });
  let r = await q.cau({ dongNap: 2000, dongRut: 1500 }); assert.equal(r.status, 400); assert.match(r.j.error, new RegExp(`Giao dịch ${gd.ma} chưa xử lý đã chốt 1\\.000 đ cho 1 chip`));
  assert.equal((await q.cau({ dongRut: 1000 })).status, 200, 'không tăng thì lưu được'); assert.equal((await q.lam('tuchoi', { gd: gd.id })).status, 200); assert.equal((await q.cau({ dongNap: 2000, dongRut: 1500 })).status, 200, 'xử lý xong thì tăng được');
  assert.match(doc('qt-naprut.js'), /không tính chip đã ở trong ví/);
});

test('đổi tỉ giá khi còn lệnh nạp chờ: lệnh còn mở đã chốt chip theo đồng cũ thì không nâng đồng rút; hủy, hết hạn hay đã chuyển xong thì nâng được', async t => {
  const { GOI } = require('../cuahang.js'), m = await mo(t), p = await m.nguoi('lenh_cho'), q = await m.quan(), lenh = async () => (await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(1000) })).j.lenh; // 1.000.000 đ = 1.000 chip
  assert.equal((await q.post('admin/ch/goi', { goi: GOI.map(g => ({ ...g, gia: g.gia * 2 })) })).status, 200); // goi khong chan nang dong rut len 2.000 truoc kiem lenh
  const L = await lenh(); assert.equal(L.chip, 1000);
  let r = await q.cau({ dongNap: 2000, dongRut: 2000 }); assert.equal(r.status, 400, 'lệnh chờ 1.000 đ/chip: nâng đồng rút lên 2.000 là lời'); assert.match(r.j.error, new RegExp(`Lệnh nạp ${L.ma} chưa xong đã chốt 1\\.000 đ cho 1 chip`));
  assert.equal((await q.cau({ dongNap: 2000, dongRut: 1000 })).status, 200, 'không nâng đồng rút thì lưu được');
  assert.equal((await p.post('nr/lenh/huy', { uid: p.id, id: L.id })).status, 200); assert.equal((await q.cau({ dongNap: 2000, dongRut: 2000 })).status, 200, 'lệnh đã hủy thì nâng được');
  await q.cau({ dongNap: 1000, dongRut: 1000 }); const L2 = await lenh(); m.app.q('DROP TRIGGER nr_lenh_upd').run(); m.app.q('UPDATE nr_lenh SET han = 0 WHERE id = ?').run(L2.id); m.app.q("CREATE TRIGGER nr_lenh_upd BEFORE UPDATE ON nr_lenh BEGIN SELECT RAISE(ABORT, 'so chi them'); END").run();
  assert.equal((await q.cau({ dongNap: 2000, dongRut: 2000 })).status, 200, 'lệnh đã hết hạn thì nâng được');
  await q.cau({ dongNap: 1000, dongRut: 1000 }); await p.chuyen(1000); assert.equal(p.chip(), 1000, 'lệnh đã chuyển đủ và cộng');
  assert.equal((await q.cau({ dongNap: 2000, dongRut: 2000 })).status, 200, 'lệnh đã có kết quả thì nâng được'); await m.khop(q);
});

test('cộng tay: mỗi mã lệnh chỉ cộng một lần, kể cả khi lệnh đã hủy hay đã từ chối một giao dịch sai tiền', async t => {
  const m = await mo(t), p = await m.nguoi('lenh_huy'), q = await m.quan(), lenh = async () => (await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  const gui = async (L, chip = 100) => { const r = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: L.tk.id, tien: DL(chip), nd: L.ma }); assert.equal(r.status, 200, r.chu); return r.j.ma; }, gdCua = async ma => (await q.xem()).gd.find(g => g.ma === ma).id;
  // Lenh da huy: hai giao dich dung ma, cong tay dau duoc, dau sau bi chan
  const A = await lenh(); assert.equal((await p.post('nr/lenh/huy', { uid: p.id, id: A.id })).status, 200);
  const a1 = await gui(A), a2 = await gui(A);
  assert.equal((await q.lam('cong', { gd: await gdCua(a1), pid: p.id })).status, 200); assert.equal((await q.lam('cong', { gd: await gdCua(a2), pid: p.id })).status, 409, 'lệnh đã hủy: cộng lần hai bị chặn');
  assert.equal(p.chip(), 100);
  // Lenh bi tu choi giao dich sai tien: hai giao dich dung ma con lai chi cong mot
  const B = await lenh(); const sai = await gui(B, 99); assert.equal((await q.lam('tuchoi', { gd: await gdCua(sai) })).status, 200);
  const b1 = await gui(B), b2 = await gui(B);
  assert.equal((await q.lam('cong', { gd: await gdCua(b1), pid: p.id })).status, 200); assert.equal((await q.lam('cong', { gd: await gdCua(b2), pid: p.id })).status, 409, 'lệnh đã từ chối một giao dịch: cộng lần hai bị chặn');
  assert.equal(p.chip(), 200); await m.khop(q);
});

test('người gửi hộ đã xóa tài khoản: giao dịch dùng mã lệnh của người khác vẫn không cộng tay thêm khi lệnh đã cộng', async t => {
  const m = await mo(t), a = await m.nguoi('chu_lenh'), b = await m.nguoi('gui_ho'), q = await m.quan();
  const L = (await a.post('nr/nap', { uid: a.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  const r1 = await b.post('nr/chuyen', { uid: b.id, key: khoa(), tk: L.tk.id, tien: DL(100), nd: L.ma }); assert.equal(r1.status, 200, r1.chu); assert.equal(a.chip(), 0, 'chuyển hộ mã của người khác: không tự cộng cho ai');
  assert.equal((await b.post('xoataikhoan', { uid: b.id, pass: MK })).status, 200, 'người gửi hộ xóa tài khoản');
  assert.equal((await a.post('nr/chuyen', { uid: a.id, key: khoa(), tk: L.tk.id, tien: DL(100), nd: L.ma })).status, 200);
  assert.equal(a.chip(), 100, 'đúng mã của chính mình thì tự cộng');
  const gB = (await q.xem()).gd.find(g => g.ma === r1.j.ma); assert.equal(gB.nd, '(đã ẩn)');
  const r = await q.lam('cong', { gd: gB.id, pid: a.id }); assert.equal(r.status, 409, 'lệnh đã cộng rồi: giao dịch của người đã xóa không cộng thêm'); assert.equal(a.chip(), 100); await m.khop(q);
});

test('cộng tay giao dịch của người gửi hộ đã xóa: lệnh được đánh dấu đã cộng, chủ lệnh chuyển lại không được cộng thêm', async t => {
  const m = await mo(t), a = await m.nguoi('chu_lenh_2'), b = await m.nguoi('gui_ho_2'), q = await m.quan();
  const L = (await a.post('nr/nap', { uid: a.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  const r1 = await b.post('nr/chuyen', { uid: b.id, key: khoa(), tk: L.tk.id, tien: DL(100), nd: L.ma }); assert.equal(r1.status, 200, r1.chu);
  assert.equal((await b.post('xoataikhoan', { uid: b.id, pass: MK })).status, 200, 'người gửi hộ xóa tài khoản');
  const gB = (await q.xem()).gd.find(g => g.ma === r1.j.ma); assert.equal(gB.nd, '(đã ẩn)');
  assert.equal((await q.lam('cong', { gd: gB.id, pid: a.id })).status, 200, 'cộng tay giao dịch của người đã xóa cho chủ lệnh');
  assert.equal(a.chip(), 100);
  const r2 = await a.post('nr/chuyen', { uid: a.id, key: khoa(), tk: L.tk.id, tien: DL(100), nd: L.ma }); assert.equal(r2.status, 200, r2.chu);
  assert.equal(a.chip(), 100, 'lệnh đã cộng bằng tay thì chuyển lại đúng mã không cộng thêm'); assert.equal((await a.toi()).lenh.find(x => x.id === L.id).tt, 'cong', 'lệnh ghi đã cộng');
  await m.khop(q);
});

test('DB cũ chỉ có GIA-000001 (đã có cờ seed của bản trước): khởi động thêm đủ 12 tài khoản giả; số đã có và số đã xóa không bị ghi đè hay thêm lại', async t => {
  const m = await mo(t), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-tk-'));
  m.app.db.exec(`VACUUM INTO '${path.join(dir, 'x.db').replace(/'/g, "''")}'`);
  const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(path.join(dir, 'x.db')); t.after(() => { db.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const qq = s => db.prepare(s), nr = () => NR.gan({ store: { db, q: qq, audit() {}, tx: fn => fn() }, admin: fn => ({ fn }), player: (max, fn) => ({ fn }), qt: { tenTro: {} }, cuaHang: { goiDs: () => [], tinhThem() {}, tinhTuCong() {}, khiDoiGoi() {}, khiHoan() {} } });
  const dem = () => qq('SELECT COUNT(*) n FROM nr_tk WHERE xoa = 0').get().n;
  // DB sau 24bc083: có cờ 'tk-seed' (dấu cũ), chỉ còn GIA-000001
  db.exec("DELETE FROM nr_tk WHERE so <> 'GIA-000001'; DELETE FROM nr_co; INSERT INTO nr_co VALUES('tk-seed')"); assert.equal(qq('SELECT COUNT(*) n FROM nr_tk').get().n, 1, 'DB cũ: chỉ có GIA-000001, cờ seed vẫn còn');
  nr(); assert.equal(dem(), 12, 'thêm đủ 12 số còn thiếu'); assert.equal(qq('SELECT COUNT(*) n FROM nr_tk').get().n, 12, 'không trùng số');
  assert.equal(new Set(qq('SELECT so FROM nr_tk').all().map(x => x.so)).size, 12);
  // Quan tri da sua va da xoa: lan khoi dong sau khong ghi de, khong them lai
  db.exec("UPDATE nr_tk SET ten = 'Ngân hàng Tự Đặt (giả lập)' WHERE so = 'GIA-000001'; UPDATE nr_tk SET xoa = 1, bat = 0 WHERE so = 'GIA-000005'");
  nr(); nr();
  assert.equal(qq("SELECT ten FROM nr_tk WHERE so = 'GIA-000001'").get().ten, 'Ngân hàng Tự Đặt (giả lập)', 'không ghi đè tên quản trị đã sửa');
  assert.deepEqual(qq("SELECT xoa, bat FROM nr_tk WHERE so = 'GIA-000005'").get(), { xoa: 1, bat: 0 }, 'số đã xóa không thêm lại');
  assert.equal(qq('SELECT COUNT(*) n FROM nr_tk').get().n, 12); assert.equal(dem(), 11);
});

test('thẻ mới: bảng chỉ nhận số chip nguyên; đồng nạp lẻ thì chip nạp, chip thẻ và ví đều nguyên', async t => {
  const m = await mo(t), p = await m.nguoi('ti_gia_le'), q = await m.quan(); await q.cau({ dongNap: 1234 }); const them = chip => m.app.q("INSERT INTO nr_the(ma, tien, at, ai, chip, dv) VALUES(?, 1000000, 0, 'x', ?, 'dong')").run('X' + chip, chip);
  for (const x of [810.5, 0, -1, 'abc']) assert.throws(() => them(x), /CHECK/, String(x));
  const ds = (await q.lam('the', { dongNap: 1234, tien: 1500000, n: 1 })).j.ds; await p.post('nr/the', { uid: p.id, ma: ds[0] }); assert.equal(p.chip(), 1215, 'làm tròn xuống: 1.500.000 / 1.234 = 1.215 chip'); await p.chuyen(1000); assert.equal(p.chip(), 2025, "810 chip từ 1.000.000 đ"); assert.equal((await p.rut(1000)).status, 200); await m.khop(q);
  for (const b of ['nr_the', 'nr_gd', 'nr_xl', 'nr_rut']) assert.equal(m.app.q(`SELECT COUNT(*) n FROM ${b} WHERE typeof(chip) <> 'integer' OR (typeof(tien) <> 'integer' AND dv = 'dong')`).get().n, 0, b);
});

test('cộng tay nạp, duyệt rút và thẻ đếm theo cửa sổ 24 giờ và theo người nhận, chung với lệnh chỉnh số dư của mọi quản trị', async t => {
  const m = await mo(t, true, { limits: { register: 1e5, canDuyet: 3000 } }), p = await m.nguoi('khach_lon'), o = await m.nguoi('khach_kia'), a = await m.quan('chu_mot'), b = await m.quan('chu_hai'), c = await m.quan('chu_ba');
  const moi = async (ten, chip) => { await p.chuyen(chip); const g = (await a.xem()).gd[0].id; await a.lam('gan', { gd: g, ten }); return g; }, chinh = (ai, id, so) => ai.post('admin/qt/chinh', { id, viec: 'cong', dv: 'chip', so, reason: 'thử nghiệm', key: khoa() });
  const lui = gio => m.app.q('UPDATE pt_tu SET luc = luc - ?').run(gio * 36e5);
  assert.equal((await chinh(a, p.id, 2000)).status, 200); const g = await moi('khach_lon', 1000), kia = await moi('khach_kia', 1000);
  let r = await b.lam('cong', { gd: g, pid: p.id }); assert.equal(r.status, 409, r.chu); assert.match((await c.get('admin/pt')).j.cho[0].mota, /người xin 1\.000, người nhận 3\.000 \(có phần của chu_mot\)/);
  assert.equal((await b.lam('cong', { gd: kia, pid: o.id })).status, 200); lui(23); assert.equal((await b.lam('cong', { gd: g, pid: p.id })).status, 409, 'qua nửa đêm vẫn tính'); lui(1.01); assert.equal((await b.lam('cong', { gd: g, pid: p.id })).status, 200); assert.equal(p.chip(), 3000);
  const rut = (await p.rut(2000)).j.id; assert.equal((await c.lam('rut', { id: rut, duyet: true })).status, 409);
  lui(25); assert.equal((await a.lam('the', { dongNap: 1000, tien: 2000000, n: 1 })).status, 200); r = await b.lam('the', { dongNap: 1000, tien: 1000000, n: 1 }); assert.equal(r.status, 409); assert.match((await c.get('admin/pt')).j.cho.find(x => x.id === r.j.choDuyet).mota, /mọi thẻ cào giả lập 3\.000/);
  await m.khop(a);
});

test('liên kết trang nạp, rút ở quản trị khai đúng các vai đọc được trang', async t => {
  const m = await mo(t), q = await m.quan(), vai = (await q.raw('admin.html')).chu.match(/href="qt-naprut\.html" data-vai="([a-z ]+)"/)[1].split(' ');
  for (const v of ['hotro', 'ketoan', 'quanly']) { const c = await m.quan('nv_' + v, v); assert.equal((await c.get('admin/nr')).status === 200, vai.includes(v), v); assert.equal((await c.get('admin/me')).j.lienKet.includes('qt-naprut.html'), vai.includes(v), v); } // trang an lien ket theo lienKet
});

test('bàn VIP với phần của cloud: cam kết băm chỉ cho người vào được bàn, biên lai mở được; canh sổ không ngừng nhầm vì nạp, rút giả lập', async t => {
  const m = await mo(t, true, { canSoi: true, live: { mucBan: {}, nhip: { dat: 400, khoa: 20, xem: 20, dien: 0, gom: 5 } } }), p = await m.nguoi('khach_vip'), r = await m.nguoi('khach_thuong'), q = await m.quan(), ver = () => m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver;
  await q.cau({ vip: { dong: 100000, bac: 200000, vang: 300000, kimcuong: 400000 } }); await p.chuyen(500); const rut = (await p.rut(100)).j.id; await p.huy(rut); await q.lam('rut', { id: (await p.rut(100)).j.id, duyet: true });
  assert.equal((await r.get('congbang/live?ban=longho-vip')).status, 403); await p.post('live/nap', { uid: p.id, ver: ver(), so: 400 });
  const dat = await layBan(t, m, p, 'longho-vip'), k = (await p.get('congbang/live?ban=longho-vip')).j; assert.match(k.camKet, /^[0-9a-f]{64}$/); const x = await dat(10); assert.equal(x.status, 200, x.chu);
  const mot = async () => (await p.get('bienlai/mot?van=live:longho-vip:' + k.van)).j; let v; for (let i = 0; i < 200 && !(v = await mot())?.congBang?.hat; i++) await new Promise(x => setTimeout(x, 10));
  assert.equal(v.congBang.camKet, k.camKet); assert.equal(crypto.createHash('sha256').update(v.congBang.hat).digest('hex'), k.camKet); assert.deepEqual([v.tro, v.dat, v.khop], ['longho', 10, true]);
  assert.ok((await p.get('bienlai')).j.ds.some(d => d.van === v.van)); assert.equal((await q.get('admin/dungcuoc')).j.dung, null); await m.khop(q);
});


test('tự cộng không né được người thứ hai: dồn trong ngày theo người nhận tới ngưỡng thì vào hàng xem tay; trần một lần', async t => {
  const m = await mo(t, true, { limits: { register: 1e5, canDuyet: 3000 } }), p = await m.nguoi('nhan_lon'), k = await m.nguoi('nguoi_khac'), q = await m.quan(), b = await m.quan('chu_hai'), dau = async () => (await q.xem()).gd[0];
  await p.chuyen(2000); await p.chuyen(2000); let g = await dau(); assert.deepEqual([g.tt, g.vi], ['xem', 'lon'], 'dồn trong ngày theo người nhận'); assert.equal(p.chip(), 2000); await k.chuyen(1000); assert.equal(k.chip(), 1000, 'người khác không dồn sang');
  await k.chuyen(3000); g = await dau(); assert.equal(g.vi, 'lon');
  const r = await q.lam('cong', { gd: g.id, pid: k.id }); assert.equal(r.status, 409); assert.equal((await b.post('admin/pt/duyet', { id: r.j.choDuyet, ok: true })).status, 200); assert.equal(k.chip(), 4000);
  // The da qua luat luc tao: khong bi dem, khong lam day muc tu cong. Sang ngay sau thi tinh lai
  const the = (await q.lam('the', { dongNap: 1000, tien: 2000000, n: 1 })).j.ds[0]; assert.equal((await p.post('nr/the', { uid: p.id, ma: the })).status, 200); assert.equal(p.chip(), 4000);
  m.app.q('DROP TRIGGER nr_xl_upd').run(); m.app.q('UPDATE nr_xl SET at = at - 23 * 36e5').run(); await p.chuyen(1000); assert.equal((await dau()).vi, 'lon', 'chưa đủ 24 giờ, kể cả qua nửa đêm'); m.app.q('UPDATE nr_xl SET at = at - 36e5 - 1000').run(); await p.chuyen(2000); assert.equal((await dau()).tt, 'cong'); assert.equal(p.chip(), 6000); await m.khop(q);
  // Tran mot lan: dong cao nhat khong vuot 10 trieu, dong nap khong duoi 1.000 hay tren 1.000.000 dong cho mot chip
  const z = await mo(t), n = await z.nguoi('toi_da'), c = await z.quan(); assert.equal((await c.cau({ dongNap: 999 })).status, 400); assert.equal((await c.cau({ dongNap: 1000001 })).status, 400); assert.equal((await c.cau({ toiDa: 20000001 })).status, 400);
  await n.chuyen(10000); assert.equal(n.chip(), 10000); await z.khop(c);
});

test('cửa hàng: mua gói đếm chung với nạp tự cộng, tới ngưỡng thì thành đơn chờ, giao tay phải có người thứ hai', async t => {
  const { GOI } = require('../cuahang.js'), m = await mo(t, true, { limits: { register: 1e5, canDuyet: 3000 } }), p = await m.nguoi('mua_to'), q = await m.quan(), b = await m.quan('chu_hai'), mua = (x, goi, k = khoa()) => x.post('ch/mua', { uid: x.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(x.id).ver, goi, key: k, lan2: true });
  const dat = chip => q.post('admin/ch/goi', { goi: GOI.map((g, i) => i ? g : { ...g, chip, gia: chip * 1000 }) }), nho = GOI[0].id, giao = (ai, don, duyet = true) => ai.post('admin/ch/cho', { don, duyet, reason: 'thử nghiệm' });
  assert.equal((await q.post('admin/nr/dkc', { ...require('../dkcuoc.js').CAU, rutTuan: 0, rutThang: 0, reason: 'thử nghiệm' })).status, 200);
  assert.equal((await dat(10000)).status, 200);
  const k = khoa(), r = (await mua(p, nho, k)).j; assert.deepEqual([r.tt, r.lon, p.chip()], ['cho', true, 0]); assert.deepEqual([(await mua(p, nho, k)).j.don, (await mua(p, nho)).j.tt, p.chip()], [r.don, 'cho', 0]); assert.equal((await p.get('ch')).j.daMua.ngay, 20000000, 'đơn chờ vẫn tính trần');
  const x = await giao(q, r.don); assert.equal(x.status, 409); assert.equal(p.chip(), 0); assert.equal((await b.post('admin/pt/duyet', { id: x.j.choDuyet, ok: true })).status, 200); assert.equal(p.chip(), 10000);
  // Trần ngày đã đầy bởi đơn chờ: nạp sau đó cũng bị chặn, chỉ hiện là trần ngày
  assert.equal((await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: 1000000 })).status, 400, 'đơn chờ đã đầy trần ngày nên không tạo được lệnh nạp'); await m.khop(q);
});

test('nạp cho tài khoản đã tự xóa rồi bị mở khóa: không tự cộng, không cộng tay được', async t => {
  const m = await mo(t), p = await m.nguoi('se_xoa'), k = await m.nguoi('nguoi_gui'), q = await m.quan(); assert.equal((await p.post('xoataikhoan', { uid: p.id, pass: MK })).status, 200);
  assert.equal((await q.post('admin/player/lock', { id: p.id, locked: false, reason: 'mở nhầm' })).status, 200); const ten = m.app.q('SELECT name FROM players WHERE id = ?').get(p.id).name; assert.equal(ten, `da_xoa_${p.id}`);
  await k.chuyenTho(ten); const g = (await q.xem()).gd[0]; assert.deepEqual([g.tt, g.vi, p.chip()], ['xem', 'chiTen', 0]); const r = await q.lam('cong', { gd: g.id, pid: p.id }); assert.equal(r.status, 400); assert.match(r.j.error, /đã bị xóa/); assert.equal(p.chip(), 0); assert.equal((await q.lam('tuchoi', { gd: g.id })).status, 200); await m.khop(q);
});

test('hạ tỉ giá rút: đơn cửa hàng đang chờ đã chốt giá tốt thì chặn; hủy đơn rồi mới hạ được', async t => {
  const m = await mo(t), p = await m.nguoi('don_cho'), q = await m.quan(), goi = g => q.post('admin/ch/goi', { goi: g });
  assert.equal((await goi([{ id: 'to', ten: 'To', gia: 1000000, chip: 1000, bat: true }])).status, 200); assert.equal((await q.cau({ dongNap: 1000, dongRut: 1000 })).status, 200);
  const don = (await p.post('ch/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi: 'to', key: khoa(), kichban: 'cho', lan2: true })).j.don; // don cho: 1.000 dong cho 1 chip
  assert.equal((await goi([{ id: 'to', ten: 'To', gia: 2000000, chip: 1000, bat: true }])).status, 200, 'gói đổi giá: giá mới không làm đơn cũ đổi');
  const r = await q.cau({ dongNap: 2000, dongRut: 1500 }); assert.equal(r.status, 400); assert.match(r.j.error, new RegExp(`Đơn #${don} .*1\\.000 đ cho 1 chip`));
  assert.equal((await q.post('admin/ch/cho', { don, duyet: false, reason: 'thử nghiệm' })).status, 200); assert.equal((await q.cau({ dongNap: 2000, dongRut: 1500 })).status, 200, 'hủy đơn rồi mới hạ được');
  await m.khop(q);
});

test('mất hạng VIP giữa chừng: ván sau bị mời ra khỏi bàn riêng, không nhận sự kiện nữa; người còn hạng và bàn thường không bị', async t => {
  const m = await mo(t, true, { live: { mucBan: {}, nhip: { dat: 150, khoa: 20, xem: 20, dien: 0, gom: 5 } } }), p = await m.nguoi('khach_vip'), r = await m.nguoi('khach_lon'), q = await m.quan(), vip = x => q.cau({ vip: x });
  await vip({ dong: 100000, bac: 200000, vang: 300000, kimcuong: 400000 }); await p.chuyen(500); await r.chuyen(2000);
  const nghe = async (x, ban) => { const ac = new AbortController(), s = await fetch(`${x.o}/api/live/nghe?ban=${ban}`, { headers: { cookie: x.ck() }, signal: ac.signal }), o = { st: s.status, chu: '', het: false }; t.after(() => ac.abort()); (async () => { try { for await (const b of s.body) o.chu += Buffer.from(b); o.het = true; } catch {} })(); return o; };
  const a = await nghe(p, 'longho-vip'), b = await nghe(r, 'longho-vip'), c = await nghe(p, 'longho'), doi = async f => { for (let i = 0; i < 300 && !f(); i++) await new Promise(x => setTimeout(x, 10)); return f(); }; assert.deepEqual([a.st, b.st, c.st], [200, 200, 200]); assert.ok(await doi(() => /event:van/.test(a.chu)));
  assert.equal((await vip({ dong: 100000, bac: 200000, vang: 1500000, kimcuong: 40000000 })).status, 200); assert.ok(await doi(() => a.het), 'phải đóng kết nối'); assert.match(a.chu, /event:het/);
  const dem = x => (x.chu.match(/event:van/g) || []).length, [n, nb, nc] = [a, b, c].map(dem); assert.ok(await doi(() => dem(b) > nb && dem(c) > nc)); assert.deepEqual([dem(a), b.het, c.het], [n, false, false]); assert.equal(m.app.casino.ban['longho-vip'].ngoi.has(p.id), false);
});

test('giao dịch chờ có chip lẻ từ thẻ cũ: cộng tay làm tròn xuống ở cả sổ xử lý lẫn ví', async t => {
  const m = await mo(t), p = await m.nguoi('the_le'), q = await m.quan(); await q.cau({ tuDong: false, dongNap: 1234 }); await p.chuyen(1000);
  m.app.q('DROP TRIGGER nr_gd_upd').run(); m.app.q('UPDATE nr_gd SET chip = 810.5').run(); const g = (await q.xem()).gd[0]; assert.equal(g.chip, 810);
  const r = await q.lam('cong', { gd: g.id, pid: p.id }); assert.deepEqual([r.status, r.j.chip, p.chip()], [200, 810, 810]); assert.deepEqual({ ...m.app.q('SELECT chip, typeof(chip) k FROM nr_xl').get() }, { chip: 810, k: 'integer' }); await m.khop(q);
});

test('khớp với phần mới: DEV không gửi cảnh báo ra ngoài, Hỗ trợ và Quản lý không duyệt đặt lại mật khẩu, đối chiếu nền khớp, gói tĩnh không có nạp rút', async t => {
  const gui = [], m = await mo(t, true, { guiNgoai: (...a) => gui.push(a), limits: { register: 1e5, canDuyet: 1500 } }), p = await m.nguoi('khach_moi'), q = await m.quan(), ht = await m.quan('nv_hotro', 'hotro'), ql = await m.quan('nv_quanly', 'quanly');
  await p.chuyen(); await p.chuyen(); const g = (await q.xem()).gd[0]; assert.equal(g.vi, 'lon'); await ql.lam('cong', { gd: g.id, pid: p.id }); const r = await ql.lam('the', { dongNap: 1000, tien: 1000000, n: 2 }); assert.equal(r.status, 403); assert.ok((await q.lam('the', { dongNap: 1000, tien: 1000000, n: 2 })).j.choDuyet);
  await new Promise(x => setTimeout(x, 20)); assert.ok(m.app.q("SELECT 1 FROM canh_bao WHERE khoa LIKE '%cho_duyet%'").get(), 'vẫn báo trong máy'); assert.deepEqual(gui, []);
  for (const ai of [ht, ql]) assert.equal((await ai.post('admin/kp/xu', { id: 1, duyet: true, reason: 'thử nghiệm' })).status, 403);
  const id = (await p.rut(100)).j.id; await p.huy(id); const s = (await q.get('admin/socai')).j; assert.deepEqual([s.lech, s.dut, s.khongRo], [[], [], []]); assert.ok(s.lyDo.some(x => x.lydo === 'rutgia') && s.lyDo.some(x => x.lydo === 'napgia')); await m.khop(q);
  const ra = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'nr-tinh-')), 'goi'); xoaSau(t, path.dirname(ra)); const { ds } = require('../tools/dong-goi-tinh.js').dongGoi(ra); assert.deepEqual(ds.filter(f => /naprut|nganhang|banvip|cuahang/.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html)$/.test(f) && !/goi-anh|^g\/ngu/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /naprut|api\/nr|napgia|longho-vip/, f);
});

test('tài khoản đã xóa rồi bị mở khóa nhầm: nội dung chuyển khoản cũ vẫn bị che', async t => {
  const m = await mo(t), p = await m.nguoi('se_xoa_ck'), q = await m.quan(); await p.chuyen(); await p.chuyen(); await q.lam('gan', { gd: (await q.xem()).gd[0].id, ten: p.ten }); await q.lam('tuchoi', { gd: (await q.xem()).gd[0].id });
  assert.equal((await p.post('xoataikhoan', { uid: p.id, pass: MK })).status, 200); const nd = async () => (await q.xem()).gd.map(g => g.nd); assert.deepEqual(await nd(), ['(đã ẩn)', '(đã ẩn)']);
  assert.equal((await q.post('admin/player/lock', { id: p.id, locked: false, reason: 'mở nhầm' })).status, 200); assert.deepEqual(await nd(), ['(đã ẩn)', '(đã ẩn)']); assert.equal((await q.xem('?q=bi mat')).gd.length, 0);
});

test('máy chủ bị giết giữa lúc nạp, rút, hủy: mở lại không lệch sổ; gửi lại mọi lệnh cùng khóa thì chip vẫn chỉ cộng, trừ một lần', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-chet-')); xoaSau(t, dir);
  // Chay o tien trinh rieng de SIGKILL that: khong co buoc dong co so du lieu
  const ma0 = `const { taoDev } = require('./dev.js'), a = taoDev({ live: { mucBan: {} }, dir: process.argv[1], limits: { register: 1e5 } }); a.server.listen(0, '127.0.0.1', () => console.log('CONG ' + a.server.address().port));`;
  const con = spawn(process.execPath, ['-e', ma0, dir], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }); t.after(() => con.kill('SIGKILL'));
  const cong = await new Promise((r, e) => { let s = ''; con.stdout.on('data', d => { s += d; const x = /CONG (\d+)/.exec(s); if (x) r(x[1]); }); con.on('exit', () => e(new Error('máy chủ con không mở được'))); });
  const goi = async (ck, p, b) => { const o = `http://127.0.0.1:${cong}`, r = await fetch(`${o}/api/${p}`, { method: b ? 'POST' : 'GET', headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: b && JSON.stringify(b) }); return { st: r.status, j: await r.json(), ck: r.headers.getSetCookie().map(x => x.split(';')[0]).join('; ') }; };
  const ds = []; for (let i = 0; i < 4; i++) { const r = await goi('', 'register', { name: `chet_${i}`, pass: MK, w: blank() }); assert.equal(r.st, 200); const id = r.j.user.id; await goi(r.ck, 'ch/tuoi', { du18: true }); ds.push({ id, ten: `chet_${i}`, ck: r.ck, nap: Array.from({ length: 15 }, khoa), rut: [], ord: {} }); }
  let xong = 0; const chet = new Promise(r => con.on('exit', r));
  const chay = ds.flatMap(p => [
    (async () => { for (const key of p.nap) { const l = (await goi(p.ck, 'nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: 1000000 })).j.lenh; if (!l) continue; p.ord[key] = { tk: l.tk.id, ma: l.ma }; await goi(p.ck, 'nr/chuyen', { uid: p.id, key, tk: l.tk.id, tien: 1000000, nd: l.ma }); if (++xong === 25) con.kill('SIGKILL'); } })(),
    (async () => { for (;;) { const s = (await goi(p.ck, 'nr')).j; if (s.chip < 1000) continue; const key = khoa(); p.rut.push(key); const r = await goi(p.ck, 'nr/rut', { uid: p.id, ver: s.ver, key, chip: 1000, nh: 0 }); if (r.st === 200 && p.rut.length % 2) await goi(p.ck, 'nr/rut/huy', { uid: p.id, id: r.j.id }); } })(),
  ]);
  await Promise.allSettled(chay); await chet;
  const app = taoDev({ live: { mucBan: {} }, dir, limits: { register: 1e5 } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(() => app.close());
  const o = `http://127.0.0.1:${app.server.address().port}`, gui = async (p, d, b) => { const r = await fetch(`${o}/api/${d}`, { method: 'POST', headers: { cookie: p.ck, origin: o, 'content-type': 'application/json' }, body: JSON.stringify({ uid: p.id, ...b }) }); return { st: r.status, j: await r.json() }; };
  const so = p => ({ chip: JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(p.id).w).chip, nap: app.q("SELECT TOTAL(chip) n FROM nr_xl WHERE pid = ? AND kq = 'cong'").get(p.id).n, giu: app.q("SELECT TOTAL(chip) n FROM nr_rut r WHERE pid = ? AND NOT EXISTS (SELECT 1 FROM nr_rut_xl x WHERE x.rut = r.id AND x.kq <> 'duyet')").get(p.id).n });
  const khop = () => { const d = app.soCai.doiChieu(); assert.deepEqual([d.lech, d.dut, d.khongRo], [[], [], []]); for (const p of ds) { const s = so(p); assert.equal(s.chip, s.nap - s.giu, p.ten); } };
  const ordem = async (p, key) => { if (!p.ord[key]) { const rr = await gui(p, 'nr/nap', { key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: 1000000 }); if (!rr.j.lenh) throw new Error(JSON.stringify(rr.j)); const l = rr.j.lenh; p.ord[key] = { tk: l.tk.id, ma: l.ma }; assert.equal((await gui(p, 'nr/chuyen', { key, tk: l.tk.id, tien: 1000000, nd: l.ma })).st, 200); } return p.ord[key]; };
  assert.ok(app.q('SELECT COUNT(*) n FROM nr_gd').get().n >= 25); assert.equal(app.q('SELECT COUNT(*) n FROM nr_gd g WHERE NOT EXISTS (SELECT 1 FROM nr_xl x WHERE x.gd = g.id)').get().n, 0, 'nhận và cộng là một giao dịch'); khop();
  for (const p of ds) for (let l = 0; l < 2; l++) { for (const key of p.nap) await ordem(p, key); for (const x of await Promise.all(p.nap.map(key => gui(p, 'nr/chuyen', { key, tk: p.ord[key].tk, tien: 1000000, nd: p.ord[key].ma })))) { assert.equal(x.st, 200); if (l) assert.equal(x.j.trung, true); } }
  for (const p of ds) { assert.equal(so(p).nap, 15000); const truoc = so(p).chip; for (const key of p.rut) if (app.q('SELECT 1 FROM nr_rut WHERE pid = ? AND key = ?').get(p.id, key)) assert.equal((await gui(p, 'nr/rut', { ver: 1, key, chip: 1000, nh: 0 })).j.trung, true); assert.equal(so(p).chip, truoc); }
  khop();
});


// Trang chay trong hop gia: gui: cac lenh da gui, dang bi giu lai toi khi goi tha()
const hopTrang = (tep, D, nutDau = []) => {
  const o = {}, nut = { disabled: false }, el = id => o[id] ??= { elements: {}, scrollIntoView() {}, querySelector: () => nut }, gui = []; let hen, tha = () => {};
  const c = vm.createContext({ Date, URLSearchParams, crypto, confirm: () => true, location: { pathname: '/' }, addEventListener() {}, setInterval: f => { hen = f; }, document: { hidden: false, activeElement: null, getElementById: id => ['the', 'xmSo', 'xmMa', 'kmNap', 'kmDo', 'loc', 'tuDong'].includes(id) && !(tep === 'qt-naprut.js' && id === 'the') ? null : el(id), querySelectorAll: s => s === '#trang button' ? [nut, ...nutDau] : s === '[data-tab]' ? o.tab ?? [] : [] },
    fetch: async (u, b) => { if (b.body) { gui.push([u, JSON.parse(b.body)]); if (await new Promise(r => { tha = r; })) return { ok: false, status: 400, json: async () => ({ error: 'Lỗi thử' }) }; } return { ok: true, status: 200, json: async () => b.body ? { ds: [], trung: false } : structuredClone(D) }; } });
  o.tab = [{ dataset: { tab: tep === 'qt-naprut.js' ? 'cai' : 'rut' } }]; vm.runInContext(doc('vanhanh-chung.js') + '\n' + doc(tep), c);
  return { o, nut, gui, nhip: () => hen(), tha: loi => tha(loi), cho: () => new Promise(r => setTimeout(r, 5)) };
};
const DKC_D = () => ({ cau: structuredClone(NR.CAU), hang: NR.HANG, tran: { ngay: 20000000 }, quyen: { cs: true, ql: true, chu: true }, dem: {}, doiSoat: {}, tk: [], the: [], vip: [], nv: [], gd: [], rut: [], dk: require('../dkcuoc.js').CAU, dkLoai: require('../dkcuoc.js').LOAI, ttTen: NR.TT, ttRut: NR.TTR, viTen: NR.VI });
test('trang quản trị: bấm Tạo thẻ hai lần liền chỉ gửi một lệnh, xong thì tạo tiếp được', async () => {
  const h = hopTrang('qt-naprut.js', DKC_D());
  await h.cho(); h.o.tab[0].onclick(); await h.cho(); const bam = () => h.o.the.onsubmit({ preventDefault() {}, target: { elements: { tien: { value: '5000' }, n: { value: '2' } } } });
  bam(); bam(); await h.cho(); assert.equal(h.gui.length, 1); h.tha(); await h.cho(); bam(); await h.cho(); assert.equal(h.gui.length, 2); h.tha();
});
test('trang người chơi: đang gửi lệnh rút mà trang tự cập nhật thì nút vẫn khóa; lỗi thì không mở nút vốn đang khóa', async () => {
  const D = { ten: 'a', uid: 1, ver: 1, chip: 5000, tuoi: true, gd: [], rut: [], lenh: [], ngan: ['Ngân hàng Sao Biển (giả lập)'], tk: [], nhan: [], hang: [], vip: null, daMua: { ngay: 0, thang: 0 }, han: { ngay: 20000000, thang: 100000000 }, muc: { ...NR.CAU, ds: NR.CAU.muc, rutDa: 0 }, dk: { con: 0 }, km: null };
  const khoaSan = { disabled: true }, h = hopTrang('naprut-web.js', D, [khoaSan]); await h.cho(); h.o.tab[0].onclick(); h.o.rut.onsubmit({ preventDefault() {}, target: { elements: { chip: { value: '1000' }, nh: { value: '0' } } } }); await h.cho();
  assert.equal(h.gui.length, 1); assert.equal(h.nut.disabled, true); D.chip = 4000; h.nhip(); await h.cho(); assert.equal(h.nut.disabled, true, 'nút Gửi lệnh rút bị mở lại giữa chừng');
  h.tha(true); await h.cho(); assert.equal(h.o.bao.textContent, 'Lỗi thử'); assert.deepEqual([h.nut.disabled, khoaSan.disabled], [false, true]);
});
test('trang quản trị: tạo thẻ gửi đồng nạp đang hiện trên màn hình, không phải đồng vừa tự cập nhật ngầm, nên máy chủ từ chối khi đã đổi', async () => {
  const D = DKC_D();
  const o = {}, el = id => o[id] ??= { elements: {} }, gui = [], nut = { dataset: { tab: 'cai' } }; let hen; const cho = () => new Promise(r => setTimeout(r, 5));
  const c = vm.createContext({ Date, URLSearchParams, location: { pathname: '/qt-naprut.html' }, addEventListener() {}, setInterval: f => { hen = f; }, document: { hidden: false, getElementById: id => ['loc', 'ds', 'tuDong'].includes(id) ? null : el(id), querySelectorAll: s => s === '[data-tab]' ? [nut] : [] },
    fetch: async (u, b) => { if (b.body) gui.push([u, JSON.parse(b.body)]); return { ok: true, status: 200, json: async () => b.body ? { ds: [] } : structuredClone(D) }; } });
  vm.runInContext(doc('vanhanh-chung.js') + '\n' + doc('qt-naprut.js'), c); await cho(); nut.onclick(); await cho(); assert.match(o.trang.innerHTML, /name="dongNap" value="1000"/);
  D.cau.dongNap = 2000; D.cau.dongRut = 1000; hen(); await cho(); assert.match(o.trang.innerHTML, /name="dongNap" value="1000"/, 'ô đang hiện không bị thay');
  o.bao.scrollIntoView = () => {}; o.the.onsubmit({ preventDefault() {}, target: { elements: { tien: { value: '5000' }, n: { value: '2' } } } }); await cho(); assert.deepEqual(gui, [['/api/admin/nr/the', { dongNap: 1000, tien: 5000, n: 2 }]]);
});
test('tự hủy lệnh rút không chép tên người chơi vào sổ chỉ ghi thêm; dòng cũ giữ nguyên (chủ dự án chốt 25/12)', async t => {
  const m = await mo(t), p = await m.nguoi('ten_rieng'), q = await m.quan(), xl = app => app.q('SELECT ai, kq FROM nr_rut_xl ORDER BY rut').all().map(x => ({ ...x })); await p.chuyen(500);
  await p.huy((await p.rut(200)).j.id); await q.lam('rut', { id: (await p.rut(200)).j.id, duyet: false }); const dung = [{ ai: '(người chơi)', kq: 'huy' }, { ai: 'quan_ly', kq: 'tuchoi' }]; assert.deepEqual(xl(m.app), dung);
  assert.equal((await p.post('xoataikhoan', { uid: p.id, pass: MK })).status, 200); assert.doesNotMatch(JSON.stringify((await q.xem()).rut), /ten_rieng/); await m.khop(q);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-ten-')); m.app.db.exec(`VACUUM INTO '${path.join(dir, 'x.db').replace(/'/g, "''")}'`);
  const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(path.join(dir, 'x.db')), qq = s => db.prepare(s); t.after(() => { db.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  db.exec("DROP TRIGGER nr_rut_xl_upd; UPDATE nr_rut_xl SET ai = 'ten_rieng' WHERE kq = 'huy'");
  NR.gan({ store: { db, q: qq, audit() {}, tx: fn => fn() }, admin: fn => ({ fn }), player: (max, fn) => ({ fn }), qt: { tenTro: {} }, cuaHang: { goiDs: () => [], tinhThem() {}, tinhTuCong() {}, khiDoiGoi() {}, khiHoan() {} } });
  assert.equal(xl({ q: qq })[0].ai, 'ten_rieng'); assert.throws(() => db.exec("UPDATE nr_rut_xl SET ai = 'x'"), /chi them/);
});
test('tiếng Anh: mọi câu người chơi gặp đều dịch được', () => {
  const c = { localStorage: { getItem: () => 'vi' }, window: {} }; vm.createContext(c); vm.runInContext(doc('g/en.js') + '\n' + doc('vanhanh-dich.js') + ';this.enDich = enDich;', c);
  const chu = s => [...s.matchAll(/'([^'\n]*[ăâđêôơưạ-ỹ][^'\n]*)'/gi)].map(x => x[1]).filter(x => !/[<>$]/.test(x)), the = s => [...s.matchAll(/>([^<>${}`]*[ăâđêôơưạ-ỹ][^<>${}`]*)</gi)].map(x => x[1]);
  const thu = [...Object.values(NR.VI), ...Object.values(NR.TT), ...Object.values(NR.TTR), ...NR.HANG.map(x => x.ten), 'Huy hiệu', 'Khung ảnh', 'Hỗ trợ ưu tiên', 'Bàn riêng', 'Nhân viên phụ trách', 'Rút ít nhất 100 chip.', 'Mỗi ngày rút tối đa 20.000 chip.', 'Khi rút, 1 chip đổi 1.000 đ.', '(đã ẩn)', 'Tài khoản còn lệnh rút giả lập đang chờ. Hủy lệnh đó trong trang Nạp, rút và VIP rồi xóa.', 'Ví chỉ còn 5 chip.', 'Hôm nay đã rút 0 / 20.000 chip', 'Mỗi lần từ 10.000 đ đến 10.000.000 đ', 'Từ 1.000.000 đ', 'Tổng nạp giả lập: 1.000.000 đ', 'Giữ lại 1.000 chip.', 'Bạn đã tự khóa đặt cược tới 14:05:09 25/12/2026.', 'Vượt giới hạn mỗi ván bạn đã đặt: 250 chip.', 'Vượt giới hạn cược trong ngày bạn đã đặt: 1.000 chip, hôm nay đã cược 900.', 'Bạn đã chơi đủ 10 phút bạn đặt cho hôm nay.',
    ...['naprut.html', 'nganhang.html', 'banvip.html'].flatMap(f => the(doc(f).split('<main>')[1])), ...['naprut-web.js', 'nganhang-web.js', 'banvip-web.js'].flatMap(f => { const s = doc(f).replace(/^\/\/.*$/gm, '').replace(/ \/\/ .*$/gm, ''); return [...chu(s), ...the(s)]; }),
    ...[...doc('naprut.js').split("'GET /api/admin/nr'")[0].matchAll(/loi\(\d+, '([^']+)'/g)].map(x => x[1]),
    ...(k => [...k.matchAll(/loi\(\d+, '([^']+)'/g), ...k.matchAll(/return '([^']+)';/g)].map(x => x[1]))(doc('khuyennap.js').split('// ===== Quan tri')[0]), 'Đang có khuyến mãi nạp: mỗi ván đặt nhiều nhất 100 chip.', 'Đang có khuyến mãi nạp chưa xong: lúc này rút được nhiều nhất 0 chip. Phần còn lại rút được khi xong hết điều kiện.', 'Khuyến mãi này không còn nhận được.', 'Chọn ít nhất một khuyến mãi.', 'Không có khoản nạp này.', 'Khoản nạp này đã nhận khuyến mãi rồi.',
    'Khoản nạp 1.000 chip nhận được khuyến mãi', 'Thưởng 100%, nhiều nhất 5.000 chip', 'Thưởng 5.000 chip', 'Nạp từ 10 chip', 'Tổng phải cược 39.000.000 chip', 'Đã cược 1 / 2 chip', 'Lúc này rút được nhiều nhất 0 chip', 'Mỗi ván đặt nhiều nhất 100 chip khi còn điều kiện', 'Casino ngoài'].filter(x => !/chep\(|Không có người chơi này|ngân hàng từ 5|ngân hàng, ví hay|Số tài khoản giả phải/.test(x));
  assert.deepEqual([...new Set(thu.filter(s => /[ăâđêôơưạ-ỹ]/i.test(c.enDich(s.trim()))))], []);
});
test('trang quản trị cũ không đè mức nạp rút và điều kiện cược người khác vừa đổi', async t => {
  const m = await mo(t), q = await m.quan(), x = async () => (await q.get('admin/nr')).j, cu = await x(), DKC = require('../dkcuoc.js').CAU;
  const cau = (them, dau) => q.post('admin/nr/cau', { ...cu.cau, ...them, cu: dau, reason: 'thử nghiệm' }), dkc = (them, dau) => q.post('admin/nr/dkc', { ...DKC, ...them, cu: dau, reason: 'thử nghiệm' });
  assert.equal((await cau({ tuDong: false }, cu.cuCau)).status, 200); let r = await cau({ rutNgay: 400000 }, cu.cuCau); assert.equal(r.status, 409); assert.match(r.j.error, /người khác sửa/); assert.equal((await x()).cau.tuDong, false);
  assert.equal((await cau({ tuDong: false, rutNgay: 400000 }, (await x()).cuCau)).status, 200);
  assert.equal((await dkc({ rutTuan: 20000 }, cu.cuDk)).status, 200); r = await dkc({ bat: false }, cu.cuDk); assert.equal(r.status, 409); assert.equal((await x()).dk.rutTuan, 20000);
  const tk = (await x()).tk[0], luuTk = b => q.post('admin/nr/tk', { id: tk.id, ten: tk.ten, so: tk.so, cu: tk.dau, reason: 'thử nghiệm', ...b });
  assert.equal((await luuTk({ bat: false })).status, 200); assert.equal((await luuTk({ bat: true })).status, 409); assert.equal(!!(await x()).tk.find(i => i.id === tk.id).bat, false);
  const km = (await q.get('admin/nr/km')).j, luat = (them, dau) => q.post('admin/nr/kmcau', { ...km.cau, ...them, cu: dau, reason: 'thử nghiệm' });
  assert.equal((await luat({ tranPt: 1 }, km.cuCau)).status, 200); assert.equal((await luat({ congDon: true }, km.cuCau)).status, 409); assert.equal((await q.get('admin/nr/km')).j.cau.tranPt, 1);
});

test('xu cũ: giao dịch, lệnh rút và sao kê trả kèm đơn vị; trang rút hiện "đơn vị cũ", không hiện thành đồng', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_xu_cu');
  // Dữ liệu cũ không ghi cột dv: mặc định là 'xu' (đơn vị cũ, 100 xu = 1 USD giả lập)
  m.app.q("INSERT INTO nr_gd(at, ma, nguon, gui, tk, den, tien, chip, nd, pid, dau) VALUES(?, 'GL-XUCU1', 'nganhang', ?, 1, 'Ngân hàng Sao Biển (giả lập) GIA-000001', 100, 100, 'cu', ?, 'cho')").run(Date.now(), p.id, p.id);
  m.app.q("INSERT INTO nr_rut(at, pid, key, chip, tien, nh, den) VALUES(?, ?, 'khoa-xu-cu-1', 100, 100, 0, 'Ngân hàng Sao Biển (giả lập) GIA-900000000001')").run(Date.now(), p.id);
  const j = (await p.get('nr')).j, gd = j.gd.find(g => g.ma === 'GL-XUCU1'), rut = j.rut[0];
  assert.equal(gd.dv, 'xu'); assert.equal(rut.dv, 'xu');
  const ng = (await p.get('nr/nganhang')).j.ds.find(x => x.ma === 'GL-XUCU1'); assert.equal(ng.dv, 'xu');
  const h = hopTrang('naprut-web.js', j); await h.cho(); h.o.tab[0].onclick(); await h.cho();
  assert.match(h.o.ds.innerHTML, /1,00 USD giả lập \(đơn vị cũ\)/); assert.doesNotMatch(h.o.ds.innerHTML, />100 đ</);
});

test('lịch sử nạp: mỗi lệnh một dòng, chuyển khoản đúng mã đã nằm trong dòng lệnh nên không lặp như nạp hai lần', async t => {
  const m = await mo(t), p = await m.nguoi('lich_su_nap');
  await p.chuyen(1000); // lenh va chuyen dung ma: tu cong
  await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(500) }); // lenh cho, chua chuyen
  const h = hopTrang('naprut-web.js', (await p.get('nr')).j); await h.cho(); // tab Nạp là mặc định
  const s = h.o.ds.innerHTML;
  assert.equal((s.match(/<details/g) || []).length, 2, 'hai lệnh, mỗi lệnh đúng một dòng');
  assert.equal((s.match(/Chuyển khoản giả lập/g) || []).length, 0, 'chuyển đúng mã đã nằm trong dòng lệnh, không hiện thêm dòng giao dịch');
});

test('cấu hình xu cũ: tự cộng tắt vẫn tắt; gói cửa hàng đã tắt vẫn tắt, không bật lại', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_cau_cu'), q = await m.quan();
  // Cau hinh cu (khong co donvi, tinh bang xu): tu cong tat, va goi nho da tat
  m.app.q("INSERT INTO nr_cau VALUES(1, ?)").run(JSON.stringify({ tuDong: false, tiGia: 10000, toiDa: 2000, vip: { dong: 1000 } }));
  m.app.q("INSERT INTO ch_cau VALUES(1, ?)").run(JSON.stringify(['nho', 'vua', 'lon', 'ratlon', 'lonnhat'].map((id, i) => ({ id, ten: 'Gói ' + i, gia: 99, chip: 10000, bat: id !== 'nho' }))));
  assert.equal((await q.xem()).cau.tuDong, false, 'tuDong không bị đổi thành bật');
  assert.equal((await p.nap(1000)).status, 200); assert.equal(p.chip(), 0, 'tự cộng đang tắt: chưa cộng chip');
  assert.equal((await p.toi()).gd[0].tt, 'cho');
  const goi = (await p.get('ch')).j.goi.map(g => g.id); assert.deepEqual(goi, ['vua', 'lon', 'ratlon', 'lonnhat'], 'gói đã tắt không hiện cho người chơi');
  assert.equal((await q.get('admin/ch')).j.goi.find(g => g.id === 'nho').bat, false, 'quản trị vẫn thấy gói tắt là tắt');
});

test('coLichSu: DB cũ có nr_gd, nr_xl nhưng chưa có nr_lenh, nr_rut vẫn thấy lịch sử nạp (không đòi đủ bộ bảng)', () => {
  const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(':memory:'), q = s => db.prepare(s);
  db.exec('CREATE TABLE nr_gd(id INTEGER, gui INTEGER, pid INTEGER); CREATE TABLE nr_xl(gd INTEGER, pid INTEGER); CREATE TABLE nr_gan(pid INTEGER)');
  db.exec('INSERT INTO nr_xl(gd, pid) VALUES(1, 7)'); assert.equal(NR.coLichSu(q, 7), true, 'có kết quả nạp ở bảng cũ thì báo có lịch sử');
  db.exec('DELETE FROM nr_xl'); db.exec('INSERT INTO nr_gd(id, gui, pid) VALUES(2, 9, NULL)'); assert.equal(NR.coLichSu(q, 9), true, 'người gửi ở nr_gd thì báo có'); assert.equal(NR.coLichSu(q, 8), false);
});

test('coLichSu: thiếu bảng thì trả không, không văng lỗi (kiểm bảng như coBangNr)', () => {
  const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(':memory:'), q = s => db.prepare(s);
  assert.equal(NR.coLichSu(q, 1), false, 'chưa có bảng nào');
  db.exec('CREATE TABLE nr_rut_xl(rut INTEGER)'); // có một bảng nhưng thiếu phần còn lại
  assert.doesNotThrow(() => NR.coLichSu(q, 1)); assert.ok(!NR.coLichSu(q, 1));
  db.exec('CREATE TABLE nr_gd(id INTEGER, gui INTEGER, pid INTEGER); CREATE TABLE nr_gan(pid INTEGER); CREATE TABLE nr_xl(pid INTEGER); CREATE TABLE nr_lenh(pid INTEGER); CREATE TABLE nr_rut(pid INTEGER)');
  db.exec('INSERT INTO nr_rut(pid) VALUES(7)'); assert.ok(NR.coLichSu(q, 7), 'có lịch sử thì báo có'); assert.ok(!NR.coLichSu(q, 8));
});

test('tài khoản nhận giả tự thêm một lần: quản trị đổi GIA-000001 thì khởi động lại không mọc lại số cũ', async t => {
  const m = await mo(t), q = await m.quan(), id = m.app.q("SELECT id FROM nr_tk WHERE so = 'GIA-000001'").get().id;
  assert.equal((await q.lam('tk', { id, ten: 'Ngân hàng Sao Biển (giả lập)', so: 'GIA-000099', bat: true })).status, 200);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-seed-')); m.app.db.exec(`VACUUM INTO '${path.join(dir, 'x.db').replace(/'/g, "''")}'`);
  const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(path.join(dir, 'x.db')), qq = s => db.prepare(s); t.after(() => { db.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const chay = () => NR.gan({ store: { db, q: qq, audit() {}, tx: fn => fn() }, admin: fn => ({ fn }), player: (max, fn) => ({ fn }), qt: { tenTro: {} }, cuaHang: { goiDs: () => [], tinhThem() {}, tinhTuCong() {}, khiDoiGoi() {}, khiHoan() {} } });
  const so = () => qq('SELECT so FROM nr_tk ORDER BY id').all().map(x => x.so);
  const truoc = so(); chay(); chay();
  assert.deepEqual(so(), truoc, 'khởi động lại không thêm lại GIA-000001, không thêm số lạ');
  assert.equal(qq("SELECT COUNT(*) n FROM nr_tk WHERE so = 'GIA-000001'").get().n, 0); assert.equal(qq("SELECT COUNT(*) n FROM nr_tk WHERE so = 'GIA-000099'").get().n, 1);
  // DB cu chi co tai khoan goc: lan dau them du cac so con thieu, khong xoa so goc
  db.exec("DROP TRIGGER audit_del; DELETE FROM audit WHERE action LIKE '%tài khoản nhận giả lập'; DELETE FROM nr_tk; DELETE FROM nr_co; INSERT INTO nr_tk(ten, so) VALUES('Goc (giả lập)', 'GIA-777777')"); chay(); // DB cu nay chua tung co cac so kia: bo nhat ky sua, xoa cu cua chinh DB nay
  assert.equal(so().length, 13); assert.ok(so().includes('GIA-777777')); assert.ok(so().includes('GIA-000012'));
});

test('chip hứa chốt lúc tạo lệnh: đổi đồng cho 1 chip trước khi chuyển vẫn cộng đúng số chip đã hứa', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_ti_gia'), q = await m.quan();
  const l = (await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  assert.equal(l.chip, 100, 'lệnh ghi 100 chip theo 1.000 đ');
  assert.equal((await q.cau({ dongNap: 2000 })).status, 200, 'chủ đổi đồng cho 1 chip khi nạp');
  const r = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: l.tk.id, tien: DL(100), nd: l.ma });
  assert.equal(r.status, 200, r.chu); assert.equal(p.chip(), 100, 'cộng đúng 100 chip đã hứa, không còn 50');
  assert.equal(m.app.q('SELECT chip FROM nr_gd WHERE ma = ?').get(r.j.ma).chip, 100);
  await m.khop(q);
});

test('cộng hai lần: chuyển sai số tiền rồi đúng số tiền thì cộng tay giao dịch sai không cộng thêm được', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_cong_hai'), q = await m.quan(), ten = 'nguoi_cong_hai';
  const l = (await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  const sai = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: l.tk.id, tien: DL(90), nd: l.ma }); assert.equal(sai.status, 200);
  const gdSai = (await q.xem()).gd.find(g => g.ma === sai.j.ma); assert.equal(gdSai.tt, 'xem');
  assert.equal((await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: l.tk.id, tien: DL(100), nd: l.ma })).status, 200);
  assert.equal(p.chip(), 100, 'đúng 100 chip, tự cộng một lần');
  await q.lam('gan', { gd: gdSai.id, ten }); assert.equal((await q.xem()).gd.find(g => g.id === gdSai.id).tt, 'cho', 'đã gán, chờ cộng tay');
  const r = await q.lam('cong', { gd: gdSai.id, pid: p.id });
  assert.equal(r.status, 409); assert.match(r.chu, /đã được cộng rồi/); assert.equal(p.chip(), 100, 'không cộng thêm 90 chip');
  assert.equal((await p.toi()).lenh[0].tt, 'cong');
  await m.khop(q);
});

test('lệnh nạp bị từ chối hay đang xem tay không chiếm suất; từ chối đóng lệnh và người chơi thấy lý do; xóa tài khoản không kẹt bởi lệnh đã kết thúc', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_nhieu_lenh'), q = await m.quan(), ngan = 'Ngân hàng Sao Biển (giả lập)';
  const nap = () => p.post('nr/nap', { uid: p.id, key: khoa(), ngan, tien: DL(100) });
  const ls = []; for (let i = 0; i < 5; i++) ls.push((await nap()).j.lenh);
  const thu6 = await nap(); assert.equal(thu6.status, 400); assert.match(thu6.chu, /5 lệnh nạp/);
  // Gui sai so tien: lenh thanh Can xem tay, khong con chiem suat
  const sai = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: ls[0].tk.id, tien: DL(90), nd: ls[0].ma }); assert.equal(sai.status, 200);
  assert.equal((await p.toi()).lenh.find(l => l.id === ls[0].id).tt, 'xem');
  const lenhMoi = await nap(); assert.equal(lenhMoi.status, 200, 'lệnh xem tay không chiếm suất'); const ls6 = lenhMoi.j.lenh;
  // Nhan vien tu choi giao dich sai: lenh dong, nguoi choi thay ly do
  const gdSai = (await q.xem()).gd.find(g => g.ma === sai.j.ma).id; assert.equal((await q.lam('tuchoi', { gd: gdSai })).status, 200);
  const lenh0 = (await p.toi()).lenh.find(l => l.id === ls[0].id); assert.equal(lenh0.tt, 'tuchoi'); assert.equal(lenh0.ttTen, 'Từ chối'); assert.equal(lenh0.lydo, 'thử nghiệm');
  assert.equal((await p.post('nr/lenh/huy', { uid: p.id, id: ls[0].id })).status, 409, 'lệnh đã đóng thì không hủy nữa');
  // Xoa tai khoan: lenh dang cho chan lai, lenh da dong thi khong
  const cho = (await p.toi()).lenh.filter(l => l.tt === 'cho');
  assert.equal(cho.length, 5, 'bốn lệnh cũ và lệnh mới còn chờ');
  assert.match(NR.dangCho(m.app.q, p.id), /Hủy lệnh/, 'lệnh còn chờ chặn xóa');
  for (const l of cho) assert.equal((await p.post('nr/lenh/huy', { uid: p.id, id: l.id })).status, 200);
  assert.equal(NR.dangCho(m.app.q, p.id), null, 'lệnh đã kết thúc không chặn xóa tài khoản');
  assert.equal((await p.post('xoataikhoan', { uid: p.id, pass: MK })).status, 200);
  assert.ok(ls6);
});

test('lịch sử nạp: chuyển khoản cũ, chuyển chỉ ghi tên (cần xem tay), lệnh và giao dịch từ chối đều hiện trạng thái và lý do', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_lich_su'), q = await m.quan();
  // Chuyen chi ghi ten khong ton tai: vao hang xem tay, ly do ghi ro
  const ten = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: 1, tien: DL(50), nd: 'ten_khong_ton_tai' }); assert.equal(ten.status, 200);
  // Lenh nap gui sai so tien roi bi tu choi: lenh co ly do
  const l = (await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  const sai = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: l.tk.id, tien: DL(90), nd: l.ma }); assert.equal(sai.status, 200);
  assert.equal((await q.lam('tuchoi', { gd: (await q.xem()).gd.find(g => g.ma === sai.j.ma).id })).status, 200);
  // Chuyen khoan cu (don vi xu) cung hien don vi cu
  m.app.q("INSERT INTO nr_gd(at, ma, nguon, gui, tk, den, tien, chip, nd, pid, dau) VALUES(?, 'GL-LSCU1', 'nganhang', ?, 1, 'Ngân hàng Sao Biển (giả lập) GIA-000001', 100, 100, 'cu', ?, 'cho')").run(Date.now(), p.id, p.id);
  const j = (await p.get('nr')).j, h = hopTrang('naprut-web.js', j); await h.cho();
  const ds = h.o.ds.innerHTML;
  assert.match(ds, /Cần xem tay/); assert.match(ds, /Không có tài khoản nào khớp nội dung\./, 'lý do cần xem tay hiện');
  assert.match(ds, /Từ chối/); assert.match(ds, /Lý do từ chối<\/span>: <span data-goc>thử nghiệm/, 'lý do từ chối hiện cho lệnh và giao dịch');
  assert.match(ds, /ten_khong_ton_tai/); assert.match(ds, /1,00 USD giả lập \(đơn vị cũ\)/);
});

test('quy đổi cũ thống nhất (1 xu = 10.000 đ): hạn mức cũ cùng tỉ lệ với phần đã dùng, VIP cũ giữ nguyên, giao dịch cũ trên 20.000 chip bị chặn đúng hạn mức', async t => {
  const m = await mo(t), q = await m.quan(), pm = await m.nguoi('nguoi_han_cu'), pv = await m.nguoi('nguoi_vip_cu'), pg = await m.nguoi('nguoi_gd_cu');
  // (a) Hạn mức cá nhân cũ (xu) khi lên đồng: 100 xu = 1 triệu đ, 2.000 xu = 20 triệu đ
  m.app.q('UPDATE ch_nguoi SET ngay = 100, thang = 2000, cho_ngay = NULL WHERE pid = ?').run(pm.id);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ch-cu-')); m.app.db.exec(`VACUUM INTO '${path.join(dir, 'x.db').replace(/'/g, "''")}'`);
  const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(path.join(dir, 'x.db')), qq = s => db.prepare(s); t.after(() => { db.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  db.exec('ALTER TABLE ch_nguoi DROP COLUMN don'); // ban truoc khi quy doi: chua co cot don, se quy doi mot lan
  require('../cuahang.js').gan({ store: { db, q: qq, audit() {}, tx: fn => fn() }, Err: Error, mine() {}, putW() {}, player() {}, admin() {}, getPlayer() {}, reason() {}, qt: { nguon() {} } });
  const han = id => qq('SELECT ngay, thang FROM ch_nguoi WHERE pid = ?').get(id);
  assert.deepEqual([han(pm.id).ngay, han(pm.id).thang], [1000000, 20000000], '100 xu = 1 triệu đ ngày; 2.000 xu tháng = 20 triệu đ');
  assert.equal(han(pg.id).ngay, 20000000, '2.000 xu là 200 triệu đ, kẹp về trần 20 triệu đ ngày');
  // (b) VIP cũ giữ nguyên hạng: 400 USD cũ (40.000 xu) đúng mức Kim cương cũ thì vẫn Kim cương (1.000 xu = 1 triệu đ, cùng tỉ lệ với ngưỡng)
  m.app.q("INSERT INTO nr_xl(gd, at, ai, kq, pid, tien, chip, lydo) VALUES(900001, ?, '(cũ)', 'cong', ?, 40000, 4000000, 'cũ')").run(Date.now(), pv.id);
  const vip = (await pv.get('nr')).j.vip; assert.equal(vip.ma, 'kimcuong'); assert.equal(vip.tong, 40000000);
  // (c) Giao dịch cũ chờ 30.000 chip (30 triệu đ) vượt hạn mức ngày 20 triệu: chặn; 20.000 chip đúng bằng hạn mức: cộng được
  m.app.q("INSERT INTO nr_gd(at, ma, nguon, gui, tk, den, tien, chip, nd, pid, dau) VALUES(?, 'GL-CUQUA1', 'nganhang', ?, 1, 'x', 300, 30000, 'ten', ?, 'cho')").run(Date.now(), pg.id, pg.id);
  m.app.q("INSERT INTO nr_gd(at, ma, nguon, gui, tk, den, tien, chip, nd, pid, dau) VALUES(?, 'GL-CUVUA1', 'nganhang', ?, 1, 'x', 200, 20000, 'ten', ?, 'cho')").run(Date.now(), pg.id, pg.id);
  const idGd = ma => m.app.q('SELECT id FROM nr_gd WHERE ma = ?').get(ma).id;
  const lon = await q.lam('cong', { gd: idGd('GL-CUQUA1'), pid: pg.id }); assert.equal(lon.status, 400); assert.match(lon.chu, /Vượt hạn mức trong ngày/); assert.equal(pg.chip(), 0);
  assert.equal((await q.lam('cong', { gd: idGd('GL-CUVUA1'), pid: pg.id })).status, 200); assert.equal(pg.chip(), 20000, 'đúng 20.000 chip được cộng');
});

test('người duyệt thứ hai cho thẻ, cộng tay và duyệt rút: ngưỡng 25.000 chip (đúng ngưỡng nạp), không theo 10 triệu chip của LIM', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_nguong'), ht = await m.quan('nv_hotro', 'hotro'), ql = await m.quan('nv_quanly', 'quanly'), ql2 = await m.quan('nv_quanly2', 'quanly'), a = await m.quan('chu_nguong', 'chu');
  m.app.q('UPDATE ch_nguoi SET ngay = 1000000000, thang = 10000000000 WHERE pid = ?').run(p.id);
  const duyet = (ai, id) => ai.post('admin/pt/duyet', { id, ok: true }), idGd = async () => (await a.xem()).gd[0].id;
  // Cong tay: 24.000 chip thi chua can nguoi thu hai; them 2.000 chip nua thi tong vuot 25.000 va phai co nguoi duyet
  await p.chuyenTho(p.ten, 20000); assert.equal((await ht.lam('cong', { gd: await idGd(), pid: p.id })).status, 200);
  await p.chuyenTho(p.ten, 4000); assert.equal((await ht.lam('cong', { gd: await idGd(), pid: p.id })).status, 200, '24.000 chip không cần duyệt');
  await p.chuyenTho(p.ten, 2000); const r = await ht.lam('cong', { gd: await idGd(), pid: p.id }); assert.equal(r.status, 409); assert.ok(r.j.choDuyet, 'tổng 26.000 cần người thứ hai');
  assert.equal((await duyet(ql, r.j.choDuyet)).status, 200); assert.equal(p.chip(), 26000);
  // Duyet rut: 25.000 chip can nguoi thu hai (rut lon hon tran rut ngay mac dinh, nen noi tran len truoc)
  assert.equal((await a.cau({ rutNgay: 100000 })).status, 200);
  const rid = (await p.rut(25000)).j.id, rr = await ql.lam('rut', { id: rid, duyet: true }); assert.equal(rr.status, 409); assert.ok(rr.j.choDuyet, 'duyệt rút 25.000 chip cần người thứ hai');
  assert.equal((await duyet(ql2, rr.j.choDuyet)).status, 200); assert.equal((await a.xem()).rut[0].tt, 'duyet');
  // The: 20.000 chip thi duoc, them 10.000 chip nua thi tong trong 24 gio vuot nguong
  assert.equal((await a.lam('the', { dongNap: 1000, tien: 10000000, n: 2 })).status, 200);
  const th = await a.lam('the', { dongNap: 1000, tien: 10000000, n: 1 }); assert.equal(th.status, 409); assert.ok(th.j.choDuyet, 'tạo thẻ tổng 30.000 chip cần người thứ hai');
});

test('lệnh có giao dịch sai tiền vẫn chốt chip: nâng đồng rút bị chặn, chuyển đúng tiền vẫn cộng theo chip đã chốt', async t => {
  const { GOI } = require('../cuahang.js'), m = await mo(t), p = await m.nguoi('lenh_sai_tien'), q = await m.quan();
  assert.equal((await q.post('admin/ch/goi', { goi: GOI.map(g => ({ ...g, gia: g.gia * 2 })) })).status, 200); // goi khong chan nang dong rut
  const L = (await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(1000) })).j.lenh; assert.equal(L.chip, 1000); // 1.000.000 đ = 1.000 chip
  assert.equal((await q.cau({ dongNap: 2000, dongRut: 1000 })).status, 200);
  // Gui dung ma nhung sai tien: giao dich 2.000.000 đ = 1.000 chip theo dong nap 2.000, khong bi chan
  const sai = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: L.tk.id, tien: DL(2000), nd: L.ma }); assert.equal(sai.status, 200, sai.chu);
  assert.equal((await q.xem()).gd.find(g => g.ma === sai.j.ma).tt, 'xem');
  const nang = await q.cau({ dongNap: 2000, dongRut: 2000 });
  assert.equal(nang.status, 400, 'lệnh còn cộng được chốt 1.000 đ/chip: không nâng đồng rút lên 2.000');
  assert.match(nang.j.error, new RegExp(`Lệnh nạp ${L.ma} chưa xong đã chốt 1\\.000 đ`));
  assert.equal((await q.xem()).cau.dongRut, 1000, 'cấu hình không đổi');
  // Chuyen dung tien van cong theo chip da chot (1.000 chip), khong theo ti gia moi
  assert.equal((await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: L.tk.id, tien: DL(1000), nd: L.ma })).status, 200);
  assert.equal(p.chip(), 1000, 'đúng 1.000 chip đã chốt, cộng một lần');
  await m.khop(q);
});

test('lệnh đã hủy hay hết hạn: chuyển đúng tiền không dùng chip đã chốt, vào xem tay theo tỉ giá hiện tại; cộng tay đúng số đó', async t => {
  const { GOI } = require('../cuahang.js'), m = await mo(t), p = await m.nguoi('lenh_het_huy'), q = await m.quan();
  assert.equal((await q.post('admin/ch/goi', { goi: GOI.map(g => ({ ...g, gia: g.gia * 2 })) })).status, 200);
  const lenh = async () => (await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(1000) })).j.lenh; // chot 1.000 chip
  const gui = async L => { const r = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: L.tk.id, tien: DL(1000), nd: L.ma }); assert.equal(r.status, 200, r.chu); return (await q.xem()).gd.find(g => g.ma === r.j.ma); };
  // Lenh da huy: doi dong khi nap len 2.000, chuyen dung tien thi vao xem tay voi 500 chip (1.000.000 đ / 2.000), khong phải 1.000 chip cũ
  const A = await lenh(); assert.equal((await p.post('nr/lenh/huy', { uid: p.id, id: A.id })).status, 200);
  assert.equal((await q.cau({ dongNap: 2000, dongRut: 2000 })).status, 200, 'lệnh đã hủy không chặn nâng đồng rút');
  const gA = await gui(A); assert.equal(gA.tt, 'xem'); assert.equal(gA.vi, 'lenhHuy', 'lý do: lệnh đã bị hủy'); assert.equal(gA.chip, 500, 'chip theo tỉ giá hiện tại');
  assert.equal((await q.lam('cong', { gd: gA.id, pid: p.id })).status, 200); assert.equal(p.chip(), 500, 'cộng tay đúng 500 chip');
  // Lenh het han: cung ket qua
  await q.cau({ dongNap: 1000, dongRut: 1000 }); const B = await lenh(); m.app.q('DROP TRIGGER nr_lenh_upd').run(); m.app.q('UPDATE nr_lenh SET han = 0 WHERE id = ?').run(B.id); m.app.q("CREATE TRIGGER nr_lenh_upd BEFORE UPDATE ON nr_lenh BEGIN SELECT RAISE(ABORT, 'so chi them'); END").run();
  await q.cau({ dongNap: 2000, dongRut: 2000 }); const gB = await gui(B); assert.equal(gB.tt, 'xem'); assert.equal(gB.chip, 500, 'lệnh hết hạn: chip theo tỉ giá hiện tại');
  assert.equal((await q.lam('cong', { gd: gB.id, pid: p.id })).status, 200); assert.equal(p.chip(), 1000); await m.khop(q);
});

test('mã lệnh có ký tự khoảng trắng lạ (tab, dọc, tab dọc): JS và SQL cùng một quy tắc, nên không lách được chống cộng hai lần', async t => {
  const m = await mo(t), p = await m.nguoi('ma_tab'), q = await m.quan(), z = await m.nguoi('ma_tab_b');
  const L = (await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  const gui = async (nd, chip = 90) => { const r = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: L.tk.id, tien: DL(chip), nd }); assert.equal(r.status, 200, r.chu); return (await q.xem()).gd.find(g => g.ma === r.j.ma); };
  const a = await gui('NAP\t' + L.ma.slice(3)), b = await gui('NAP\v' + L.ma.slice(3)); assert.equal(a.tt, 'xem'); assert.equal(b.tt, 'xem');
  assert.equal((await q.lam('gan', { gd: a.id, ten: 'ma_tab_b' })).status, 200); assert.equal((await q.lam('cong', { gd: a.id, pid: z.id })).status, 200, 'giao dịch đầu cộng tay được');
  assert.equal((await q.lam('gan', { gd: b.id, ten: 'ma_tab_b' })).status, 200);
  const hai = await q.lam('cong', { gd: b.id, pid: z.id }); assert.equal(hai.status, 409, 'cùng mã lệnh, khác khoảng trắng: không cộng lần hai'); assert.match(hai.chu, /đã được cộng rồi/);
  assert.equal(z.chip(), 90);
  await m.khop(q);
});

test('nội dung "nap gia lap" không phải mã lệnh thật: không khóa mã NAPGIALAP, người khác dùng cùng nội dung vẫn cộng được', async t => {
  const m = await mo(t), a = await m.nguoi('nap_gia_a'), b = await m.nguoi('nap_gia_b'), q = await m.quan();
  const gui = async (c, nd) => { const r = await c.post('nr/chuyen', { uid: c.id, key: khoa(), tk: 1, tien: DL(100), nd }); assert.equal(r.status, 200, r.chu); return (await q.xem()).gd.find(g => g.ma === r.j.ma); };
  const ga = await gui(a, 'nap gia lap'), gb = await gui(b, 'nap gia lap');
  assert.equal((await q.lam('gan', { gd: ga.id, ten: 'nap_gia_a' })).status, 200); assert.equal((await q.lam('cong', { gd: ga.id, pid: a.id })).status, 200); assert.equal(a.chip(), 100);
  assert.equal((await q.lam('gan', { gd: gb.id, ten: 'nap_gia_b' })).status, 200); assert.equal((await q.lam('cong', { gd: gb.id, pid: b.id })).status, 200, 'không phải mã lệnh: không bị 409 mãi');
  assert.equal(b.chip(), 100); await m.khop(q);
});

test('giao dịch sai tiền của A gán cho B rồi cộng: chuyển đúng của A sau đó không cộng thêm, kể cả tự cộng', async t => {
  const m = await mo(t), a = await m.nguoi('ma_gan_a'), b = await m.nguoi('ma_gan_b'), q = await m.quan();
  const L = (await a.post('nr/nap', { uid: a.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  const sai = await a.post('nr/chuyen', { uid: a.id, key: khoa(), tk: L.tk.id, tien: DL(50), nd: L.ma }); assert.equal(sai.status, 200);
  const gSai = (await q.xem()).gd.find(g => g.ma === sai.j.ma); assert.equal(gSai.tt, 'xem');
  assert.equal((await q.lam('gan', { gd: gSai.id, ten: 'ma_gan_b' })).status, 200); assert.equal((await q.lam('cong', { gd: gSai.id, pid: b.id })).status, 200);
  assert.equal(b.chip(), 50, 'B nhận 50 chip theo giao dịch sai tiền');
  const dung = await a.post('nr/chuyen', { uid: a.id, key: khoa(), tk: L.tk.id, tien: DL(100), nd: L.ma }); assert.equal(dung.status, 200, dung.chu);
  const gDung = (await q.xem()).gd.find(g => g.ma === dung.j.ma);
  assert.equal(gDung.vi, 'lenhDaCong', 'mã đã cộng cho B: chuyển đúng không tự cộng cho A'); assert.equal(a.chip(), 0, 'A không được cộng 100 chip');
  assert.equal((await q.lam('cong', { gd: gDung.id, pid: a.id })).status, 409, 'cộng tay cũng không cộng lần hai');
  assert.equal((await a.toi()).lenh.find(l => l.id === L.id).tt, 'congKhac', 'lệnh đã có kết quả nhưng cộng cho người khác: trạng thái riêng, không ghi là đã cộng cho A');
  assert.equal(b.chip(), 50); await m.khop(q);
});

test('DB cũ chưa có bảng mã đã cộng: khởi động lại thì điền từ giao dịch cũ, mã đã cộng vẫn không cộng lần hai', async t => {
  const m = await mo(t), a = await m.nguoi('ma_cu_a'), q = await m.quan();
  const L = (await a.post('nr/nap', { uid: a.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  assert.equal((await a.post('nr/chuyen', { uid: a.id, key: khoa(), tk: L.tk.id, tien: DL(100), nd: L.ma })).status, 200); assert.equal(a.chip(), 100);
  m.app.q('DROP TRIGGER nr_macong_del').run(); m.app.q('DELETE FROM nr_macong').run(); m.app.q("DELETE FROM nr_co WHERE ma = 'macong1'").run();
  await m.app.close(); const b = taoDev({ dir: m.dir, limits: { register: 1e5 }, live: { mucBan: {} } }); m.app.close = () => b.close();
  assert.deepEqual(b.q('SELECT ma FROM nr_macong').all().map(x => x.ma), [L.ma], 'mã đã cộng được điền lại');
  assert.equal(b.q("SELECT 1 FROM nr_co WHERE ma = 'macong1'").get() ? 1 : 0, 1);
});

test('lịch sử nạp: chi tiết lệnh liệt kê mọi giao dịch cùng mã (đã hủy rồi cộng tay, sai tiền được cộng, chuyển thêm đang xem tay) với số tiền, chip, trạng thái thật', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_lich_su_6'), q = await m.quan();
  const lenh = async () => (await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  const gui = async (L, chip, nd = L.ma) => { const r = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: L.tk.id, tien: DL(chip), nd }); assert.equal(r.status, 200, r.chu); return (await q.xem()).gd.find(g => g.ma === r.j.ma); };
  // (a) lenh da huy, chuyen dung tien roi cong tay
  const A = await lenh(); assert.equal((await p.post('nr/lenh/huy', { uid: p.id, id: A.id })).status, 200);
  const gA = await gui(A, 100); assert.equal((await q.lam('cong', { gd: gA.id, pid: p.id })).status, 200);
  // (b) gui sai tien 50 duoc cong tay, lenh van cho
  const B = await lenh(); const gB = await gui(B, 50); assert.equal((await q.lam('cong', { gd: gB.id, pid: p.id })).status, 200);
  // (c) chuyen them lan nua cung ma, sai tien, dang xem tay
  const gC = await gui(B, 30);
  const h = hopTrang('naprut-web.js', (await p.get('nr')).j); await h.cho();
  const ds = h.o.ds.innerHTML;
  const chu = ds.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.match(chu, /Lệnh nạp 100\.000 đ 100 chip Đã cộng chip/, 'lệnh đã hủy rồi cộng tay cho chính chủ: chip đã vào ví nên hiện đã cộng');
  assert.match(chu, /100\.000 đ 100 chip Đã cộng chip/, 'giao dịch cộng tay của lệnh đã hủy hiện trong chi tiết');
  assert.match(chu, /Lệnh nạp 100\.000 đ 50 chip Đã cộng chip/, 'gửi sai tiền được cộng 50: lệnh hiện 50 chip đã nhận, không hiện 100');
  assert.match(chu, /50\.000 đ 50 chip Đã cộng chip/, 'dòng giao dịch 50 đ đã cộng');
  assert.match(chu, /30\.000 đ 30 chip Cần xem tay/, 'chuyển thêm cùng mã đang xem tay có dòng riêng');
  assert.match(chu, /Lý do cần xem tay : Lệnh nạp này đã được cộng rồi/, 'ghi rõ lý do');
  assert.equal(h.o.ds.innerHTML.split('Chuyển lúc').length - 1, 3, 'ba giao dịch, mỗi giao dịch một dòng');
});

test('DB chỉ có số gốc đã đổi, còn nhật ký: khởi động thêm đúng 11 số còn thiếu, không mọc lại GIA-000001 đã đổi đi', async t => {
  const m = await mo(t), q = await m.quan(), id = m.app.q("SELECT id FROM nr_tk WHERE so = 'GIA-000001'").get().id;
  assert.equal((await q.lam('tk', { id, ten: 'Ngân hàng Sao Biển (giả lập)', so: 'GIA-777777', bat: true })).status, 200);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-11-')); m.app.db.exec(`VACUUM INTO '${path.join(dir, 'x.db').replace(/'/g, "''")}'`);
  const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(path.join(dir, 'x.db')), qq = s => db.prepare(s); t.after(() => { db.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  db.exec("DELETE FROM nr_tk WHERE so <> 'GIA-777777'; DELETE FROM nr_co"); // chi con so goc da doi, nhat ky sua van con
  assert.equal(qq('SELECT COUNT(*) n FROM nr_tk').get().n, 1); assert.ok(qq("SELECT 1 FROM audit WHERE detail LIKE '%GIA-000001%'").get(), 'nhật ký còn ghi GIA-000001');
  NR.gan({ store: { db, q: qq, audit() {}, tx: fn => fn() }, admin: fn => ({ fn }), player: (max, fn) => ({ fn }), qt: { tenTro: {} }, cuaHang: { goiDs: () => [], tinhThem() {}, tinhTuCong() {}, khiDoiGoi() {}, khiHoan() {} } });
  const so = qq('SELECT so FROM nr_tk ORDER BY id').all().map(x => x.so);
  assert.equal(so.length - 1, 11, 'thêm đúng 11 số');
  const thieu = Array.from({ length: 11 }, (_, i) => 'GIA-' + String(i + 2).padStart(6, '0'));
  assert.deepEqual(so.filter(x => x !== 'GIA-777777').sort(), thieu, 'đúng GIA-000002 đến GIA-000012');
  assert.equal(so.includes('GIA-000001'), false, 'GIA-000001 đã đổi đi không mọc lại');
});

test('DB chạy bản trước (chưa có cờ tk-seed2): quản trị đã đổi GIA-000005 hoặc xóa GIA-000006 thì khởi động lại không thêm lại số đó', async t => {
  const m = await mo(t), q = await m.quan(), id = so => m.app.q('SELECT id FROM nr_tk WHERE so = ?').get(so).id;
  assert.equal((await q.lam('tk', { id: id('GIA-000005'), ten: 'Ngân hàng Trăng Vịnh (giả lập)', so: 'GIA-777777', bat: false })).status, 200);
  assert.equal((await q.lam('tk', { id: id('GIA-000006'), xoa: true })).status, 200);
  m.app.q("DELETE FROM nr_co WHERE ma = 'tk-seed2'").run(); // DB dang o ban 24bc083: co cong 'tk-seed' nhung chua co 'tk-seed2'
  const truoc = m.app.q('SELECT so, bat, xoa FROM nr_tk ORDER BY id').all();
  await m.app.close(); const b = taoDev({ dir: m.dir, limits: { register: 1e5 }, live: { mucBan: {} } }); m.app.close = () => b.close();
  assert.deepEqual(b.q('SELECT so, bat, xoa FROM nr_tk ORDER BY id').all(), truoc, 'khởi động lại không thêm dòng nào');
  assert.equal(b.q("SELECT COUNT(*) n FROM nr_tk WHERE so = 'GIA-000005'").get().n, 0, 'GIA-000005 đã đổi đi không mọc lại');
  assert.deepEqual(b.q("SELECT bat, xoa FROM nr_tk WHERE so = 'GIA-777777'").get(), { bat: 0, xoa: 0 }, 'số quản trị đổi giữ nguyên');
  assert.equal(b.q("SELECT COUNT(*) n FROM nr_tk WHERE so = 'GIA-000006'").get().n, 1, 'GIA-000006 đã xóa không thêm lại');
  assert.equal(b.q("SELECT 1 FROM nr_co WHERE ma = 'tk-seed2'").get() ? 1 : 0, 1);
});

test('mã lệnh: SQL và JS cho cùng kết quả với mọi ký tự khoảng trắng và chữ thường, nối mã ở giữa', () => {
  const { DatabaseSync } = require('node:sqlite'), d = new DatabaseSync(':memory:');
  const mau = [...Array.from({ length: 0x10000 }, (_, i) => String.fromCharCode(i)).filter(c => /\s/u.test(c)), 'nap\tabcdef', 'NAP\u2028ABCDEF', 'nap\u3000 abc\vdef', 'nap gia lap', 'NapĐ\u00a0ABCDEF', 'nap\u200babcdef'];
  const sql = NR.MA_SQL('?1'), st = d.prepare(`SELECT ${sql} v`);
  for (const x of mau) assert.equal(st.get(x).v, NR.CHUAN_MA(x), JSON.stringify(x));
  assert.equal(NR.CHUAN_MA('nap\tabc\u2028d'), 'NAPABCD');
});

test('lệnh gửi sai tiền rồi cộng cho chính chủ: người nhận thấy đúng chip thực nhận (50, không phải 100), kể cả khi giao dịch đã bị cắt khỏi 50 dòng đầu', async t => {
  const m = await mo(t), a = await m.nguoi('nguoi_nhan_sai'), b = await m.nguoi('nguoi_gui_sai'), q = await m.quan();
  const L = (await a.post('nr/nap', { uid: a.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  const r = await b.post('nr/chuyen', { uid: b.id, key: khoa(), tk: L.tk.id, tien: DL(50), nd: L.ma }); assert.equal(r.status, 200, r.chu);
  const gB = (await q.xem()).gd.find(g => g.ma === r.j.ma); assert.equal(gB.vi, 'nguoiKhac', 'gửi lệnh của người khác thì vào xem tay');
  assert.equal((await q.lam('cong', { gd: gB.id, pid: a.id })).status, 200); assert.equal(a.chip(), 50, 'ví +50');
  for (let i = 0; i < 50; i++) assert.equal((await a.chuyenTho('ghi chu ' + i, 1)).status, 200); // 50 dòng mới của chính A đẩy giao dịch cũ khỏi danh sách
  const toi = (await a.toi()).lenh.find(x => x.id === L.id);
  assert.equal((await a.toi()).gd.some(g => g.ma === r.j.ma), false, 'giao dịch đã bị cắt khỏi danh sách');
  assert.deepEqual([toi.tt, toi.chip, toi.nhan], ['cong', 100, 50], 'máy chủ trả chip thực nhận 50, không phải chip chốt 100');
  const h = hopTrang('naprut-web.js', await a.toi()); await h.cho();
  assert.match(h.o.ds.innerHTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), /Lệnh nạp 100\.000 đ 50 chip Đã cộng chip/, 'giao diện hiện 50 chip');
  await m.khop(q);
});

test('lệnh được cộng cho người khác: người có lệnh thấy trạng thái riêng, 0 chip, không thấy tên người nhận; người nhận thấy đúng số chip của mình', async t => {
  const m = await mo(t), a = await m.nguoi('nguoi_co_lenh_2'), b = await m.nguoi('nguoi_gui_2'), c = await m.nguoi('nguoi_duoc_cong'), q = await m.quan();
  const L = (await a.post('nr/nap', { uid: a.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  const r = await b.post('nr/chuyen', { uid: b.id, key: khoa(), tk: L.tk.id, tien: DL(50), nd: L.ma }); assert.equal(r.status, 200, r.chu);
  const gB = (await q.xem()).gd.find(g => g.ma === r.j.ma);
  assert.equal((await q.lam('gan', { gd: gB.id, ten: c.ten })).status, 200);
  assert.equal((await q.lam('cong', { gd: gB.id, pid: c.id })).status, 200); assert.equal(c.chip(), 50, 'người được cộng nhận 50');
  const toi = (await a.toi()).lenh.find(x => x.id === L.id);
  assert.deepEqual([toi.tt, toi.ttTen, toi.nhan], ['congKhac', 'Đã cộng cho người khác', 0], 'không ghi là đã cộng chip cho mình');
  assert.ok(!JSON.stringify(toi).includes(c.ten), 'không lộ tên người được cộng');
  assert.equal(a.chip(), 0);
  const h = hopTrang('naprut-web.js', await a.toi()); await h.cho();
  const chu = h.o.ds.innerHTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.match(chu, /Lệnh nạp 100\.000 đ 0 chip Đã cộng cho người khác/); assert.ok(!chu.includes(c.ten), 'giao diện không lộ tên');
  const hc = hopTrang('naprut-web.js', await c.toi()); await hc.cho();
  assert.equal((await c.toi()).lenh.length, 0, 'người được cộng không có lệnh nào');
  assert.doesNotMatch(doc('qt-naprut.js'), /fmt\(l\.chip\), esc\(l\.tk/, 'trang quản trị không in chip chốt cho lệnh đã cộng');
  await m.khop(q);
});

test('thẻ cào không khóa mã lệnh: người đặt tên trùng mã lệnh thật nạp thẻ, người có lệnh vẫn chuyển đúng mã và được cộng', async t => {
  const m = await mo(t), a = await m.nguoi('nguoi_co_lenh_3'), q = await m.quan();
  const L = (await a.post('nr/nap', { uid: a.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(100) })).j.lenh;
  const x = await m.nguoi(L.ma); // tên người này trùng đúng mã lệnh của A
  const the = (await q.lam('the', { tien: 10000, n: 1, dongNap: 1000 })).j.ds[0];
  const nap = await x.post('nr/the', { uid: x.id, ma: the }); assert.equal(nap.status, 200, nap.chu);
  assert.equal(x.chip(), 10, 'thẻ cộng đúng 10 chip cho người nạp thẻ');
  assert.equal((await a.toi()).lenh.find(l => l.id === L.id).tt, 'cho', 'thẻ không làm lệnh của A đã cộng hay bị khóa');
  const r = await a.post('nr/chuyen', { uid: a.id, key: khoa(), tk: L.tk.id, tien: DL(100), nd: L.ma }); assert.equal(r.status, 200, r.chu);
  assert.equal(a.chip(), 100, 'A chuyển đúng mã, đúng tiền thì được cộng 100 chip');
  assert.equal((await a.toi()).lenh.find(l => l.id === L.id).tt, 'cong');
  await m.khop(q);
});

test('ký tự NUL trong nội dung chuyển khoản: mã kèm \\0 vẫn khớp lệnh như mã thường, nội dung lưu không có NUL, cộng một lần', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_co_nul'), q = await m.quan();
  const L = (await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: DL(1000) })).j.lenh;
  const r = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: L.tk.id, tien: DL(1000), nd: L.ma + '\0' }); assert.equal(r.status, 200, r.chu);
  assert.equal(m.app.q('SELECT nd FROM nr_gd WHERE ma = ?').get(r.j.ma).nd, L.ma, 'lưu đúng mã, không có NUL');
  assert.equal(p.chip(), 1000, 'khớp mã lệnh, cộng đúng một lần');
  assert.equal((await p.toi()).lenh.find(x => x.id === L.id).tt, 'cong');
  const r2 = await p.post('nr/chuyen', { uid: p.id, key: khoa(), tk: L.tk.id, tien: DL(1000), nd: '\0' + L.ma.toLowerCase() + '\0 ' }); assert.equal(r2.status, 200, r2.chu);
  assert.equal(p.chip(), 1000, 'mã lệnh đã cộng không cộng lần hai');
  await m.khop(q);
});

test('gửi lại cùng khóa: máy chủ trả trạng thái thật của lệnh cũ (chuyển, thẻ, rút), số dư không đổi', async t => {
  const m = await mo(t), p = await m.nguoi('gui_lai'), q = await m.quan(); await p.chuyen();
  const b = { uid: p.id, key: khoa(), tk: 1, tien: DL(10), nd: 'khong_co_ai' }, gui = async () => (await p.post('nr/chuyen', b)).j, tt = x => [x.trung, x.tt, x.ttTen];
  const dau = await gui(); assert.equal(dau.trung, false); assert.deepEqual(tt(await gui()), [true, 'xem', 'Cần xem tay']);
  await q.lam('tuchoi', { gd: (await q.xem()).gd[0].id }); assert.deepEqual(tt(await gui()), [true, 'tuchoi', 'Từ chối']);
  await q.cau({ tuDong: false });
  const [the] = (await q.lam('the', { dongNap: 1000, tien: 1000000, n: 1 })).j.ds, nap = async () => (await p.post('nr/the', { uid: p.id, ma: the })).j;
  assert.equal((await nap()).trung, false); assert.deepEqual(tt(await nap()), [true, 'cho', 'Chờ cộng chip']);
  await q.lam('tuchoi', { gd: (await q.xem()).gd[0].id }); assert.deepEqual(tt(await nap()), [true, 'tuchoi', 'Từ chối']);
  const key = khoa(), rut = await p.rut(100, { key }); assert.equal(rut.status, 200, rut.chu);
  assert.deepEqual(tt((await p.rut(100, { key })).j), [true, 'cho', 'Chờ duyệt, đang giữ chip']);
  await p.huy(rut.j.id); const chip = p.chip(); assert.deepEqual(tt((await p.rut(100, { key })).j), [true, 'huy', 'Đã hủy, đã trả chip']); assert.equal(p.chip(), chip);
  await m.khop(q);
});
