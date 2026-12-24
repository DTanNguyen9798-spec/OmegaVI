// Nap, rut gia lap va VIP (naprut.js): chi ban DEV. Muc 8 cua dac ta trong docs/tham-khao/viec-do.md
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js'), NR = require('../naprut.js');
const ROOT = path.join(__dirname, '..'), MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID(), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r/g, '');
const TEP = ['naprut.html', 'naprut-web.js', 'naprut.css', 'qt-naprut.html', 'qt-naprut.js', 'nganhang.html', 'nganhang-web.js', 'nganhang.webmanifest', 'nganhang.svg', 'banvip.html', 'banvip-web.js'];
const DUONG = ['GET nr', 'GET nr/vip', 'GET nr/nganhang', 'POST nr/chuyen', 'POST nr/the', 'POST nr/rut', 'POST nr/rut/huy', 'GET admin/nr', ...['gan', 'cong', 'tuchoi', 'rut', 'tk', 'vip', 'cau', 'the'].map(x => 'POST admin/nr/' + x)];

async function mo(t, dev = true, them = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-')), app = (dev ? taoDev : create)({ dir, limits: { register: 1e5 }, ...them });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu, h: r.headers }; }; return { raw: p => g('GET', p), get: p => g('GET', 'api/' + p), post: (p, b) => g('POST', 'api/' + p, b), ck: () => ck, o }; };
  const nguoi = async (ten, tuoi = true) => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: blank() }); assert.equal(r.status, 200, r.chu);
    const id = r.j.user.id; if (tuoi && dev) await c.post('ch/tuoi', { du18: true });
    const dong = () => app.q('SELECT ver, w FROM players WHERE id = ?').get(id);
    return Object.assign(c, { id, ten, chip: () => JSON.parse(dong().w).chip, chuyen: (nd = ten, tien = 100, x = {}) => c.post('nr/chuyen', { uid: id, key: khoa(), tk: 1, tien, nd, ...x }),
      rut: (chip, x = {}) => c.post('nr/rut', { uid: id, ver: dong().ver, key: khoa(), chip, nh: 0, ...x }), huy: rut => c.post('nr/rut/huy', { uid: id, id: rut }), toi: async () => (await c.get('nr')).j });
  };
  const quan = async (ten = 'quan_ly', vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200); const lam = (p, b) => c.post('admin/nr/' + p, { reason: 'thử nghiệm', ...b }); return Object.assign(c, { lam, xem: async (s = '') => (await c.get('admin/nr' + s)).j, cau: x => lam('cau', { ...structuredClone(NR.CAU), ...x }) }); };
  // Tong so khop vi: so cai, so nguon, doi soat cua chinh tinh nang
  const khop = q => { const d = app.soCai.doiChieu(); assert.deepEqual([d.lech, d.dut, d.khongRo], [[], [], []]); return Promise.all([q.xem(), q.get('admin/qt/baocao')]).then(([x, b]) => { assert.equal(x.doiSoat.lech, 0); assert.deepEqual([b.j.tong.nguoi.lech, b.j.tong.nguoi.lechSo], [0, 0]); }); };
  return { app, khach, nguoi, quan, khop, dir };
}
const ma = l => l.map(x => x.status).sort();

test('LIVE: không đường API, không trang, không bảng, không bàn riêng; gói LIVE không chứa mã này', async t => {
  const m = await mo(t, false), p = await m.nguoi('nguoi_live');
  for (const f of [...TEP, 'naprut.js', 'api/live/nghe?ban=longho-vip']) assert.equal((await p.raw(f)).status, 404, f);
  for (const d of DUONG) { const [k, u] = d.split(' '); assert.equal((await (k === 'GET' ? p.get(u) : p.post(u, { uid: p.id }))).status, 404, d); }
  assert.deepEqual(Object.keys(m.app.routes).filter(k => /\/nr(\/|$)/.test(k)), []);
  assert.ok(!Object.values(m.app.routes).some(r => r.vai || r.dem), 'LIVE không có đường nào tự khai quyền');
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'nr!_%' ESCAPE '!'").get().n, 0);
  for (const u of ['index.html', 'admin.html']) assert.doesNotMatch((await p.raw(u)).chu, /naprut|nganhang|banvip|giả lập/i, u);
  assert.doesNotMatch((await p.raw('index.html')).h.get('content-security-policy'), /manifest/);
  assert.equal((await p.get('live')).j.ban.length, 5);
  const ra = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'nr-goi-')), 'goi'); t.after(() => fs.rmSync(path.dirname(ra), { recursive: true, force: true }));
  dongGoi(ra);
  const ds = fs.readdirSync(ra, { recursive: true }).map(String); assert.deepEqual(ds.filter(f => /naprut|nganhang|banvip|cuahang|vanhanh/.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /naprut|nr_gd|nr_rut|napgia|rutgia|GIA-|longho-vip|api\/nr/, f);
});

test('DEV: đúng danh sách đường, trang ghi rõ giả lập, không gọi ra ngoài, app cài được', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_dev'), k = m.khach();
  assert.deepEqual(Object.keys(m.app.routes).filter(x => /\/nr(\/|$)/.test(x)).map(x => x.replace('/api/', '')).sort(), [...DUONG].sort());
  for (const f of TEP) { assert.equal((await p.raw(f)).status, 200, f); assert.doesNotMatch(doc(f).replace('http://www.w3.org/2000/svg', ''), /https?:\/\//, f); }
  for (const f of ['naprut.html', 'nganhang.html', 'qt-naprut.html']) assert.match(doc(f), /GIẢ LẬP, KHÔNG CÓ TIỀN THẬT/, f);
  assert.doesNotMatch(doc('naprut.js'), /\bfetch\(|require\('node:(http|https|net|tls|dgram|child_process)'\)|webhook|WebSocket/i);
  const r = await p.raw('nganhang.webmanifest'); assert.equal(r.j.display, 'standalone'); assert.match(r.h.get('content-type'), /manifest\+json/); assert.match((await p.raw('nganhang.html')).h.get('content-security-policy'), /manifest-src 'self'/);
  for (const u of ['nr', 'nr/nganhang', 'nr/vip', 'admin/nr']) assert.equal((await k.get(u)).status, 401, u);
  assert.equal((await k.post('nr/chuyen', { nd: 'nguoi_dev', tien: 100, tk: 1, key: khoa() })).status, 401);
});

test('nạp: khớp bỏ dấu, hoa thường, khoảng trắng thừa; cộng một lần, gửi trùng và gửi cùng lúc', async t => {
  const m = await mo(t), p = await m.nguoi('Đặng_Hùng'), g = await m.nguoi('nguoi_gui'), q = await m.quan();
  assert.equal((await g.chuyen('  dang_HUNG ')).status, 200); assert.equal(p.chip(), 10000); assert.equal(g.chip(), 0);
  const key = khoa(), l = await Promise.all([1, 2, 3, 4].map(() => g.chuyen('ĐẶNG_hùng', 100, { key })));
  assert.deepEqual(ma(l), [200, 200, 200, 200]); assert.equal(new Set(l.map(x => x.j.ma)).size, 1); assert.equal(l.filter(x => !x.j.trung).length, 1); assert.equal(p.chip(), 20000);
  assert.equal((await g.chuyen('ĐẶNG_hùng', 200, { key })).status, 409);
  await Promise.all([p.chuyen('dang_hung', 100), p.chuyen('dang_hung', 100)]); assert.equal(p.chip(), 40000, 'hai giao dịch khác nhau thì cộng cả hai');
  assert.ok((await p.toi()).gd.every(x => x.tt === 'cong')); assert.equal((await g.toi()).gd.length, 0, 'không lộ giao dịch của người khác');
  assert.throws(() => m.app.q('DELETE FROM nr_xl').run(), /chi them/); assert.throws(() => m.app.q('UPDATE nr_gd SET tien = 1').run(), /chi them/);
  await m.khop(q);
});

test('nạp: tên gần giống, thiếu nội dung, khớp nhiều người, ngoài mức, tài khoản khóa hay tắt thì vào hàng xem tay', async t => {
  const m = await mo(t), a = await m.nguoi('hung01'), b1 = await m.nguoi('lan_anh'), b2 = await m.nguoi('Lân_Anh'), q = await m.quan();
  const vi = async () => (await q.xem()).gd[0].vi;
  for (const [nd, v, tien] of [['hung1', 'ten'], ['hung011', 'ten'], ['nap hung01', 'ten'], ['hung0l', 'ten'], ['   ', 'thieu'], ['lan_anh', 'nhieu'], ['hung01', 'muc', 2001], ['hung01', 'muc', 99]]) { assert.equal((await a.chuyen(nd, tien ?? 100)).status, 200, nd); assert.equal(await vi(), v, nd); }
  m.app.q('UPDATE players SET locked = 1 WHERE id = ?').run(b2.id); await a.chuyen('lan_anh'); assert.equal(await vi(), 'nhieu', 'tài khoản khóa vẫn tính là trùng tên');
  m.app.q('UPDATE players SET locked = 1 WHERE id = ?').run(b1.id); m.app.q("UPDATE players SET name = 'khac_han', key = 'khac_han' WHERE id = ?").run(b2.id); await a.chuyen('lan_anh'); assert.equal(await vi(), 'khoa');
  await q.lam('tk', { id: 1, ten: 'Ngân hàng Sao Biển (giả lập)', so: 'GIA-000001', bat: false }); await a.chuyen(); assert.equal(await vi(), 'tkTat');
  for (const p of [a, b1, b2]) assert.equal(p.chip(), 0);
  assert.equal((await a.chuyen('4111 1111 1111 1111')).status, 400); assert.equal((await a.chuyen('hung01', 100, { nguon: 'ngoai' })).status, 400);
  for (const tien of [0, -5, 1.5, '100', null]) assert.equal((await a.post('nr/chuyen', { uid: a.id, key: khoa(), tk: 1, tien, nd: 'hung01' })).status, 400, String(tien));
  await m.khop(q);
});

test('trần mua, 18+ và tự khóa của cửa hàng áp cho nạp, kể cả cộng tay; hai bên tính chung', async t => {
  const m = await mo(t), p = await m.nguoi('co_tran'), tre = await m.nguoi('chua_tuoi', false), q = await m.quan();
  const mua = goi => p.post('ch/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi, key: khoa(), lan2: true }), dau = async () => (await q.xem()).gd[0];
  await tre.chuyen(); let g = await dau(); assert.equal(g.vi, 'tuoi'); assert.equal((await q.lam('cong', { gd: g.id, pid: tre.id })).status, 400);
  assert.equal((await mua('ratlon')).status, 200); assert.equal((await p.toi()).daMua.ngay, 999);
  await p.chuyen('co_tran', 1000); assert.equal((await dau()).tt, 'cong'); assert.equal((await p.get('ch')).j.daMua.ngay, 1999);
  assert.equal((await mua('nho')).status, 400, 'cửa hàng thấy phần đã nạp');
  await p.chuyen('co_tran', 100); g = await dau(); assert.equal(g.vi, 'ngay'); const truoc = p.chip();
  assert.equal((await q.lam('cong', { gd: g.id, pid: p.id })).status, 400, 'cộng tay không vượt trần'); assert.equal(p.chip(), truoc);
  // Hai giao dich cung luc quanh tran: chi mot cai lot
  const z = await m.nguoi('hai_lan'); await Promise.all([z.chuyen('hai_lan', 1500), z.chuyen('hai_lan', 1500)]); assert.equal(z.chip(), 150000);
  // Cung cho cong tay: tat tu cong, hai giao dich moi cai vua du tran
  const y = await m.nguoi('cong_tay2'); await q.cau({ tuDong: false }); await y.chuyen('cong_tay2', 1500); await y.chuyen('cong_tay2', 1500);
  const hai = (await q.xem('?q=cong_tay2')).gd; assert.deepEqual(hai.map(x => x.tt), ['cho', 'cho']); assert.deepEqual(ma(await Promise.all(hai.map(x => q.lam('cong', { gd: x.id, pid: y.id })))), [200, 400]); assert.equal(y.chip(), 150000);
  await q.cau({});
  const k = await m.nguoi('tu_khoa'); await k.post('ch/khoa', { thoi: '24h' }); await k.chuyen(); assert.equal((await dau()).vi, 'tuKhoa'); assert.equal(k.chip(), 0);
  const h = await m.nguoi('ha_muc'); await h.post('ch/han', { ngay: 50, thang: 100 }); await h.chuyen(); assert.equal((await dau()).vi, 'ngay');
  await m.khop(q);
});

test('cộng tay: trùng cộng tự động, hai nhân viên cùng lúc, gán lại giữa chừng, từ chối; ghi nhật ký', async t => {
  const m = await mo(t), a = await m.nguoi('khach_a'), b = await m.nguoi('khach_b'), q = await m.quan(), cs = await m.quan('nhan_vien', 'hotro');
  await a.chuyen(); let g = (await q.xem()).gd[0]; assert.equal(g.tt, 'cong');
  assert.equal((await q.lam('cong', { gd: g.id, pid: a.id })).status, 409); assert.equal((await q.lam('tuchoi', { gd: g.id })).status, 409); assert.equal((await q.lam('gan', { gd: g.id, ten: 'khach_b' })).status, 409); assert.equal(a.chip(), 10000);
  assert.throws(() => m.app.q("INSERT INTO nr_xl VALUES(?, 0, 'x', 'cong', ?, 1, 1, 'x')").run(g.id, a.id), /UNIQUE/);
  await a.chuyen('sai_ten'); g = (await q.xem()).gd[0];
  assert.equal((await cs.lam('cong', { gd: g.id, pid: a.id })).status, 400, 'chưa gán'); assert.equal((await cs.lam('gan', { gd: g.id, ten: 'khong_co' })).status, 404); assert.equal((await cs.lam('gan', { gd: g.id, ten: 'khach_a', reason: '' })).status, 400);
  assert.equal((await cs.lam('gan', { gd: g.id, ten: 'khach_a' })).status, 200); assert.equal((await q.lam('gan', { gd: g.id, ten: 'khach_b' })).status, 200);
  assert.equal((await cs.lam('cong', { gd: g.id, pid: a.id })).status, 409, 'màn hình cũ còn thấy khach_a');
  assert.deepEqual(ma(await Promise.all([cs, q, cs].map(x => x.lam('cong', { gd: g.id, pid: b.id })))), [200, 409, 409]); assert.equal(b.chip(), 10000); assert.equal(a.chip(), 10000);
  await a.chuyen('sai_nua'); g = (await q.xem()).gd[0]; assert.deepEqual(ma(await Promise.all([q.lam('tuchoi', { gd: g.id }), q.lam('tuchoi', { gd: g.id })])), [200, 409]); assert.equal((await a.toi()).gd[0].tt, 'tuchoi');
  const nk = m.app.q("SELECT admin, action FROM audit WHERE action LIKE '%(giả lập)'").all().map(x => x.admin + ':' + x.action); assert.ok(nk.includes('nhan_vien:Gán người chơi cho giao dịch (giả lập)')); assert.ok(nk.some(x => /Cộng nạp bằng tay/.test(x)));
  assert.equal(nk.filter(x => /Cộng nạp bằng tay/.test(x)).length, 1);
  await m.khop(q);
});

test('tỉ giá chốt lúc nhận giao dịch: đổi mức sau đó không đổi số chip của giao dịch đang chờ', async t => {
  const m = await mo(t), p = await m.nguoi('gia_cu'), q = await m.quan(); await q.cau({ tuDong: false }); await p.chuyen(); await q.cau({ tuDong: true, tiGia: 20000 });
  const g = (await q.xem()).gd[0]; assert.equal(g.tt, 'cho'); await q.lam('cong', { gd: g.id, pid: p.id }); assert.equal(p.chip(), 10000); await p.chuyen(); assert.equal(p.chip(), 30000);
});

test('thẻ cào giả lập: chỉ mã GIA-, dùng một lần, vướng trần thì thẻ chưa bị dùng', async t => {
  const m = await mo(t), a = await m.nguoi('the_a'), b = await m.nguoi('the_b'), q = await m.quan(), nap = (p, x) => p.post('nr/the', { uid: p.id, ma: x });
  const { ds } = (await q.lam('the', { tien: 2000, n: 2 })).j; assert.ok(ds.every(x => /^GIA(-[A-Z2-9]{4}){3}$/.test(x)));
  for (const x of ['1234567890123', 'GIA-1', 'GIA-AAAA-AAAA-AAAA', '', null]) assert.equal((await nap(a, x)).status, 400, String(x));
  assert.deepEqual(ma(await Promise.all([nap(a, ds[0]), nap(b, ds[0])])), [200, 400]); assert.equal(a.chip() + b.chip(), 200000);
  const co = a.chip() ? a : b, kia = co === a ? b : a; assert.equal((await nap(co, ds[0].toLowerCase())).j.trung, true); assert.equal(co.chip(), 200000);
  assert.equal((await nap(co, ds[1])).status, 400, 'hết trần ngày'); assert.equal((await nap(kia, ds[1])).status, 200); assert.equal(kia.chip(), 200000);
  assert.ok(!m.app.q('SELECT detail FROM audit').all().some(x => x.detail.includes(ds[0])), 'mã thẻ không nằm trong nhật ký');
  await m.khop(q);
});

test('rút: giữ chip ngay, quá số dư, tối thiểu, tối đa mỗi ngày, gửi trùng, hai lệnh cùng lúc', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_rut'), q = await m.quan(); await p.chuyen('nguoi_rut', 500); assert.equal(p.chip(), 50000);
  assert.equal((await p.rut(50001)).status, 400); assert.equal((await p.rut(9999)).status, 400); assert.equal((await p.rut(20000, { nh: 9 })).status, 400); assert.equal((await p.rut(20000, { so: '0123456789' })).status, 400);
  for (const x of [0, -20000, 20000.5, '20000', null]) assert.equal((await p.rut(x)).status, 400, String(x));
  assert.equal(p.chip(), 50000);
  const key = khoa(), l = await Promise.all([1, 2, 3].map(() => p.rut(20000, { key }))); assert.deepEqual(ma(l), [200, 200, 200]); assert.equal(p.chip(), 30000); assert.equal((await p.rut(10000, { key })).status, 409);
  assert.equal((await Promise.all([p.rut(30000), p.rut(30000)])).filter(x => x.status === 200).length, 1); assert.equal(p.chip(), 0);
  await q.cau({ rutNgay: 60000 }); const c = await m.nguoi('rut_ngay'); await c.chuyen('rut_ngay', 1000); assert.equal((await c.rut(50000)).status, 200); assert.equal((await c.rut(20000)).status, 400);
  const id = (await c.toi()).rut[0].id; assert.equal((await c.huy(id)).status, 200); assert.equal((await c.rut(60000)).status, 200, 'lệnh đã hủy không tính vào mức ngày');
  assert.throws(() => m.app.q('DELETE FROM nr_rut').run(), /chi them/); await m.khop(q);
});

test('rút: duyệt hai lần, từ chối trả chip một lần, hủy cùng lúc với duyệt; duyệt xong hiện ở app ngân hàng', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_rut'), x = await m.nguoi('nguoi_khac'), q = await m.quan(), cs = await m.quan('nhan_vien', 'hotro'); await p.chuyen('nguoi_rut', 1000);
  const xet = (ai, id, duyet) => ai.lam('rut', { id, duyet }), tao = async () => (await p.rut(10000)).j.id;
  let id = await tao(); assert.equal((await x.huy(id)).status, 404); assert.deepEqual(ma(await Promise.all([xet(q, id, true), xet(cs, id, true)])), [200, 409]); assert.equal((await p.huy(id)).status, 409); assert.equal(p.chip(), 90000);
  const sk = (await p.get('nr/nganhang')).j.ds; assert.equal(sk.filter(g => g.chieu === 'den' && g.ma === `RA-${id}` && g.tien === 100).length, 1); assert.equal((await x.get('nr/nganhang')).j.ds.length, 0);
  id = await tao(); assert.deepEqual(ma(await Promise.all([xet(q, id, false), xet(cs, id, false), xet(q, id, true)])), [200, 409, 409]); assert.equal(m.app.q('SELECT COUNT(*) n FROM nr_rut_xl WHERE rut = ?').get(id).n, 1);
  let co = 90000 - (m.app.q('SELECT kq FROM nr_rut_xl WHERE rut = ?').get(id).kq === 'duyet' ? 10000 : 0); assert.equal(p.chip(), co);
  for (let i = 0; i < 6; i++) { id = await tao(); const l = await Promise.all(i % 2 ? [p.huy(id), xet(q, id, true)] : [xet(q, id, true), p.huy(id)]); assert.deepEqual(ma(l), [200, 409]); const kq = m.app.q('SELECT kq FROM nr_rut_xl WHERE rut = ?').get(id).kq; if (kq === 'duyet') co -= 10000; assert.equal(p.chip(), co, kq); }
  id = await tao(); assert.deepEqual(ma(await Promise.all([p.huy(id), p.huy(id)])), [200, 409]); assert.equal(p.chip(), co);
  assert.throws(() => m.app.q("INSERT INTO nr_rut_xl VALUES(?, 0, 'x', 'tuchoi', 'x')").run(id), /UNIQUE/); await m.khop(q);
});

test('phân quyền: người chơi, hỗ trợ, kế toán, quản lý, chủ; hạn mức cộng mỗi ngày vẫn áp cho cộng tay', async t => {
  const m = await mo(t, true, { limits: { register: 1e5, hanMuc: 15000 } }), p = await m.nguoi('khach_q'), chu = await m.quan(); await p.chuyen('sai'); const gd = (await chu.xem()).gd[0].id;
  for (const v of ['gan', 'cong', 'tuchoi', 'rut', 'tk', 'vip', 'cau', 'the']) assert.equal((await p.post('admin/nr/' + v, { gd, reason: 'thử nghiệm' })).status, 401, v);
  const ht = await m.quan('nv_hotro', 'hotro'), kt = await m.quan('nv_ketoan', 'ketoan'), ql = await m.quan('nv_quanly', 'quanly'), cam = async (ai, ds) => { for (const v of ds) assert.equal((await ai.lam(v, { gd })).status, 403, v); };
  await cam(kt, ['gan', 'cong', 'tuchoi', 'rut', 'tk', 'vip', 'cau', 'the']); await cam(ht, ['tk', 'vip', 'cau', 'the']); await cam(ql, ['cau', 'the']);
  await chu.lam('the', { tien: 100, n: 1 }); for (const ai of [ht, kt, ql]) assert.equal((await ai.xem()).the, null); assert.equal((await chu.xem()).the.length, 1);
  await ht.lam('gan', { gd, ten: 'khach_q' }); assert.equal((await ht.lam('cong', { gd, pid: p.id })).status, 200); await p.chuyen('sai'); const g2 = (await chu.xem()).gd[0].id; await ht.lam('gan', { gd: g2, ten: 'khach_q' });
  assert.equal((await ht.lam('cong', { gd: g2, pid: p.id })).status, 403, 'quá hạn mức ngày'); assert.equal(p.chip(), 10000); assert.equal((await chu.lam('cong', { gd: g2, pid: p.id })).status, 200); await m.khop(chu);
});

test('tài khoản nhận giả: bắt buộc tiền tố GIA- và chữ giả lập, chặn tên có thật; sửa, tắt, xóa giữ lịch sử', async t => {
  const m = await mo(t), p = await m.nguoi('khach_tk'), q = await m.quan(), tk = x => q.lam('tk', { ten: 'Ngân hàng Mây Hồng (giả lập)', so: 'GIA-123456', bat: true, ...x });
  for (const so of ['0123456789', 'gia-123456', 'GIA-12', 'GIA-12345678901', ' GIA-123456', 'GIA-12a456', 123456]) assert.equal((await tk({ so })).status, 400, String(so));
  for (const ten of ['Ngân hàng Mây Hồng', 'Vietcombank (giả lập)', 'V i e t c o m b a n k giả lập', 'VCB giả lập', 'MoMo giả lập', 'Ví Viettel (giả lập)', 'MB giả lập', 'Ngân hàng 0123456 (giả lập)']) assert.equal((await tk({ ten })).status, 400, ten);
  assert.equal((await tk()).status, 200); assert.equal((await tk()).status, 400, 'trùng số'); await p.chuyen('khach_tk', 100, { tk: 2 });
  assert.equal((await tk({ id: 2, so: 'GIA-999999' })).status, 200); assert.equal((await q.lam('tk', { id: 2, xoa: true })).status, 200); assert.equal((await p.toi()).tk.length, 1); assert.equal((await p.chuyen('khach_tk', 100, { tk: 2 })).status, 404);
  assert.match((await p.get('nr/nganhang')).j.ds[0].den, /GIA-123456/); assert.ok((await p.toi()).nhan.every(x => /^GIA-\d+$/.test(x.so) && /giả lập/.test(x.ten) && !NR.tenThat(x.ten)));
  for (const x of [{ toiDa: 2001 }, { toiThieu: 0 }, { tiGia: 0 }, { tiGia: 1.5 }, { muc: [] }, { muc: [500, 100] }, { rutMin: 6e5 }, { rutMin: 1 }, { vip: { ...NR.CAU.vip, bac: 1 } }, { vip: null }]) assert.equal((await q.cau(x)).status, 400, JSON.stringify(x));
});

test('VIP: hạng theo tổng nạp đã cộng, ưu tiên hỗ trợ, nhân viên phụ trách, bàn riêng cùng luật; không tặng chip, không nới trần', async t => {
  const m = await mo(t, true, { live: { nhip: { dat: 400, khoa: 20, xem: 20, dien: 0, gom: 5 } } }), p = await m.nguoi('khach_vip'), r = await m.nguoi('khach_thuong'), q = await m.quan(), hang = async () => (await p.get('nr/vip')).j.vip;
  const gui = async (ai, loai) => (await ai.post('ht/gui', { loai, tieude: 'Cần giúp một việc', noidung: 'Nội dung cần giúp đỡ.' })).j.id, phieu = id => m.app.q('SELECT muc, nguoi FROM ht_phieu WHERE id = ?').get(id);
  assert.equal(await hang(), null); await p.chuyen('khach_vip', 999); assert.equal(await hang(), null); await p.chuyen('khach_vip', 100); assert.equal((await hang()).ma, 'dong'); assert.equal(p.chip(), 109900, 'đúng tỉ giá, không cộng thêm');
  assert.equal((await q.lam('vip', { id: p.id, nv: 'quan_ly' })).status, 400, 'chưa đủ hạng'); assert.equal((await p.get('live/nghe?ban=longho-vip')).status, 403);
  await q.cau({ vip: { dong: 100, bac: 200, vang: 300, kimcuong: 400 } }); assert.equal((await hang()).ma, 'kimcuong'); assert.equal((await q.lam('vip', { id: p.id, nv: 'ai_do' })).status, 400); assert.equal((await q.lam('vip', { id: p.id, nv: 'quan_ly' })).status, 200);
  assert.doesNotMatch(JSON.stringify(await p.toi()), /quan_ly/); assert.equal((await p.toi()).vip.nv, true);
  assert.deepEqual({ ...phieu(await gui(p, 'loi')) }, { muc: 'cao', nguoi: 'quan_ly' }); assert.equal(phieu(await gui(p, 'kiemSoat')).muc, 'khan'); assert.deepEqual({ ...phieu(await gui(r, 'loi')) }, { muc: 'thuong', nguoi: '' });
  assert.deepEqual((await p.toi()).han, { ngay: 2000, thang: 10000 }); assert.equal((await p.post('ch/han', { ngay: 2001, thang: 10000 })).status, 400);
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

test('tiếng Anh: mọi câu người chơi gặp đều dịch được', () => {
  const c = { localStorage: { getItem: () => 'vi' }, window: {} }; vm.createContext(c); vm.runInContext(doc('g/en.js') + '\n' + doc('vanhanh-dich.js') + ';this.enDich = enDich;', c);
  const chu = s => [...s.matchAll(/'([^'\n]*[ăâđêôơưạ-ỹ][^'\n]*)'/gi)].map(x => x[1]).filter(x => !/[<>$]/.test(x)), the = s => [...s.matchAll(/>([^<>${}`]*[ăâđêôơưạ-ỹ][^<>${}`]*)</gi)].map(x => x[1]);
  const thu = [...Object.values(NR.VI), ...Object.values(NR.TT), ...Object.values(NR.TTR), ...NR.HANG.map(x => x.ten), 'Huy hiệu', 'Khung ảnh', 'Hỗ trợ ưu tiên', 'Bàn riêng', 'Nhân viên phụ trách', 'Rút ít nhất 10.000 chip.', 'Mỗi ngày rút tối đa 500.000 chip.', 'Ví chỉ còn 5 chip.', 'Hôm nay đã rút 0 / 500.000 chip', 'Mỗi lần từ 1,00 đến 20,00 USD giả lập', '1,00 USD · 10.000 chip', 'Từ 10,00 USD giả lập', 'Tổng nạp giả lập: 10,00 USD', 'Giữ lại 10.000 chip.',
    ...['naprut.html', 'nganhang.html', 'banvip.html'].flatMap(f => the(doc(f).split('<main>')[1])), ...['naprut-web.js', 'nganhang-web.js', 'banvip-web.js'].flatMap(f => { const s = doc(f).replace(/^\/\/.*$/gm, '').replace(/ \/\/ .*$/gm, ''); return [...chu(s), ...the(s)]; }),
    ...[...doc('naprut.js').split("'GET /api/admin/nr'")[0].matchAll(/loi\(\d+, '([^']+)'/g)].map(x => x[1])].filter(x => !/chep\(|Không có người chơi này|ngân hàng từ 5|ngân hàng, ví hay|Số tài khoản giả phải/.test(x));
  assert.deepEqual([...new Set(thu.filter(s => /[ăâđêôơưạ-ỹ]/i.test(c.enDich(s.trim()))))], []);
});
