// Nap, rut gia lap va VIP (naprut.js): chi ban DEV. Muc 8 cua dac ta trong docs/tham-khao/viec-do.md
// Don vi: chip (Viet Nam: 1.000 d = 1 chip, chu dự án chốt). Nap tu cong chi khi nguoi chuyen dung MA LENH (NAP-XXXXXX) cua chinh minh: nap() lap lenh roi chuyen theo ma; chuyen() chi gui ten (vao hang xem tay).
const { xoaSau } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto'), { spawn } = require('node:child_process');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js'), NR = require('../naprut.js');
const ROOT = path.join(__dirname, '..'), MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID(), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r/g, '');
const TEP = ['naprut.html', 'naprut-web.js', 'naprut.css', 'qt-naprut.html', 'qt-naprut.js', 'nganhang.html', 'nganhang-web.js', 'nganhang.webmanifest', 'nganhang.svg', 'banvip.html', 'banvip-web.js', 'banvip-ten.js'];
const DUONG = ['POST nr/km/nhan', 'POST nr/km/ma', 'POST nr/km/xacnhan', 'GET admin/nr/km', ...['km', 'kmcau', 'kmnghi', 'kmgo'].map(x => 'POST admin/nr/' + x), 'GET nr', 'GET nr/vip', 'GET nr/nganhang', 'POST nr/nap', 'POST nr/nap/huy', 'POST nr/chuyen', 'POST nr/the', 'POST nr/rut', 'POST nr/rut/huy', 'GET admin/nr', ...['gan', 'cong', 'tuchoi', 'rut', 'tk', 'vip', 'cau', 'the', 'dkc'].map(x => 'POST admin/nr/' + x)];
const NH = 'Ngân hàng Hoa Gió (giả lập)'; // mot trong 4 ngan hang gia; he thong chia tai khoan GIA- trong nhom nay

async function mo(t, dev = true, them = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-')), app = (dev ? taoDev : create)({ dir, limits: { register: 1e5 }, live: { mucBan: {} }, ...them });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu, h: r.headers }; }; return { raw: p => g('GET', p), get: p => g('GET', 'api/' + p), post: (p, b) => g('POST', 'api/' + p, b), ck: () => ck, o }; };
  // Gia 1 chip hien hanh (dong): doc tu bang cau, khong co thi mac dinh
  const giaNap = () => { const r = app.q('SELECT json FROM nr_cau').get(); return r ? JSON.parse(r.json).dongNap : NR.CAU.dongNap; };
  const nguoi = async (ten, tuoi = true) => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: blank() }); assert.equal(r.status, 200, r.chu);
    const id = r.j.user.id; if (tuoi && dev) await c.post('ch/tuoi', { du18: true });
    const dong = () => app.q('SELECT ver, w FROM players WHERE id = ?').get(id);
    // Lap lenh nap: may chu cap ma NAP-XXXXXX va tai khoan giu cho. Tra ve dong lenh de chuyen theo ma
    const lap = async (chip, x = {}) => { const r = await c.post('nr/nap', { uid: id, key: x.key ?? khoa(), nh: x.nh ?? NH, tien: chip * giaNap() }); return { r, le: r.status === 200 ? app.q('SELECT * FROM nr_lenh WHERE id = ?').get(r.j.id) : null }; };
    // Chuyen theo ma lenh: dung tai khoan, dung so tien, dung ma, cung nguoi lap lenh
    const chuyenMa = (le, x = {}) => c.post('nr/chuyen', { uid: id, key: khoa(), tk: le.tk, tien: le.tien, nd: le.ma, ...x });
    // Nap day du: lap lenh roi chuyen theo ma; tren 10.000 chip thi chia nhieu lenh
    const nap = async (chip, x = {}) => { let r = null; for (let con = chip; con > 0;) { const n = Math.min(con, 10000), l = await lap(n, x); if (!l.le) return l.r; r = await chuyenMa(l.le); if (r.status !== 200) return r; con -= n; } return r; };
    return Object.assign(c, { id, ten, chip: () => JSON.parse(dong().w).chip, lap, chuyenMa, nap, chuyen: (nd = ten, tien = 1000, x = {}) => c.post('nr/chuyen', { uid: id, key: khoa(), tk: 1, tien, nd, ...x }),
      rut: (chip, x = {}) => c.post('nr/rut', { uid: id, ver: dong().ver, key: khoa(), chip, nh: 0, ...x }), huy: rut => c.post('nr/rut/huy', { uid: id, id: rut }), toi: async () => (await c.get('nr')).j });
  };
  const quan = async (ten = 'quan_ly', vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200); const lam = (p, b) => c.post('admin/nr/' + p, { reason: 'thử nghiệm', ...(p === 'the' ? { dongNap: giaNap() } : {}), ...b }); return Object.assign(c, { lam, xem: async (s = '') => (await c.get('admin/nr' + s)).j, cau: x => lam('cau', { ...structuredClone(NR.CAU), ...x }) }); };
  // Tong so khop vi: so cai, so nguon, doi soat cua chinh tinh nang
  const khop = q => { const d = app.soCai.doiChieu(); assert.deepEqual([d.lech, d.dut, d.khongRo], [[], [], []]); return Promise.all([q.xem(), q.get('admin/qt/baocao')]).then(([x, b]) => { assert.equal(x.doiSoat.lech, 0); assert.deepEqual([b.j.tong.nguoi.lech, b.j.tong.nguoi.lechSo], [0, 0]); }); };
  return { app, khach, nguoi, quan, khop, dir, tat: () => app.close() };
}
const ma = l => l.map(x => x.status).sort();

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

test('nạp: đúng mã lệnh thì cộng một lần; gửi trùng và gửi cùng lúc không cộng thêm; mã đã dùng hoặc lệnh thứ hai vào xem tay', async t => {
  const m = await mo(t), p = await m.nguoi('Đặng_Hùng'), g = await m.nguoi('nguoi_gui'), q = await m.quan();
  const { le } = await p.lap(100), key = khoa(), l = await Promise.all([1, 2, 3, 4].map(() => p.chuyenMa(le, { key })));
  assert.deepEqual(ma(l), [200, 200, 200, 200]); assert.equal(new Set(l.map(x => x.j.ma)).size, 1); assert.equal(l.filter(x => !x.j.trung).length, 1); assert.equal(p.chip(), 100);
  assert.equal((await p.chuyenMa(le, { key, tien: le.tien + 1000 })).status, 409, 'cùng khóa, khác số tiền thì từ chối');
  assert.equal((await p.chuyenMa(le)).status, 200); assert.equal(p.chip(), 100, 'lệnh đã cộng, chuyển lại bằng mã cũ không cộng thêm');
  assert.equal((await q.xem()).gd[0].vi, 'lenhDung');
  const { le: le2 } = await p.lap(50); assert.equal((await p.chuyenMa(le2)).status, 200); assert.equal(p.chip(), 150);
  assert.equal((await g.toi()).gd.length, 0, 'không lộ giao dịch của người khác');
  assert.throws(() => m.app.q('DELETE FROM nr_xl').run(), /chi them/); assert.throws(() => m.app.q('UPDATE nr_gd SET tien = 1').run(), /chi them/);
  await m.khop(q);
});

test('nạp: không có mã lệnh thì vào hàng xem tay (tên đúng, tên gần giống, nhiều người khớp, thiếu nội dung) và không cộng chip', async t => {
  const m = await mo(t), a = await m.nguoi('hung01'), b1 = await m.nguoi('lan_anh'), b2 = await m.nguoi('Lân_Anh'), q = await m.quan();
  const gd0 = async () => (await q.xem()).gd[0];
  for (const [nd, v] of [['hung01', 'ten'], ['hung1', 'ten'], ['hung011', 'ten'], ['nap hung01', 'ten'], ['   ', 'thieu'], ['LAN_ANH', 'nhieu']]) { assert.equal((await a.chuyen(nd)).status, 200, nd); assert.equal((await gd0()).vi, v, nd); assert.equal((await gd0()).tt, 'xem', nd); }
  for (const p of [a, b1, b2]) assert.equal(p.chip(), 0, 'không có mã thì không cộng');
  // Ma dung nhung sai cach: sai so tien, sai tai khoan, khong phai nguoi lap lenh, lenh da huy, lenh het han, ma sai, ma cong them chu
  const x = await a.lap(10); assert.equal((await a.chuyenMa(x.le, { tien: x.le.tien + 1000 })).status, 200); assert.equal((await gd0()).vi, 'lenhSai');
  const y = await a.lap(10); assert.equal((await a.chuyenMa(y.le, { tk: y.le.tk === 1 ? 2 : 1 })).status, 200); assert.equal((await gd0()).vi, 'lenhSai');
  const z = await a.lap(10); assert.equal((await b1.chuyenMa(z.le)).status, 200); assert.equal((await gd0()).vi, 'lenhNguoi');
  const h = await a.lap(10); assert.equal((await a.post('nr/nap/huy', { uid: a.id, id: h.r.j.id })).status, 200); assert.equal((await a.chuyenMa(h.le)).status, 200); assert.equal((await gd0()).vi, 'lenhHuy');
  const k = await a.lap(10); m.app.q('DROP TRIGGER nr_lenh_upd').run(); m.app.q('UPDATE nr_lenh SET het = 0 WHERE id = ?').run(k.le.id); assert.equal((await a.chuyenMa(k.le)).status, 200); assert.equal((await gd0()).vi, 'lenhHet');
  assert.equal((await a.chuyen('NAP-ABCDEF')).status, 200); assert.equal((await gd0()).vi, 'maLa');
  const c = await a.lap(10); assert.equal((await a.chuyen(c.le.ma + ' chúc mừng')).status, 200); assert.equal((await gd0()).vi, 'maLenh');
  // Tai khoan khoa, ngan hang tat: lenh da lap truoc, nay moi chuyen
  const d = await b1.lap(10), nGd = () => m.app.q('SELECT COUNT(*) n FROM nr_gd').get().n, n0 = nGd(); m.app.q('UPDATE players SET locked = 1 WHERE id = ?').run(b1.id); assert.equal((await b1.chuyenMa(d.le)).status, 401, 'khóa thì phiên bị đóng, không chuyển được'); assert.equal(nGd(), n0, 'không ghi giao dịch nào');
  const e = await a.lap(10); m.app.q('UPDATE nr_tk SET bat = 0').run(); assert.equal((await a.chuyenMa(e.le)).status, 200); assert.equal((await gd0()).vi, 'tkTat'); m.app.q('UPDATE nr_tk SET bat = 1').run();
  assert.equal(a.chip(), 0); assert.equal(b1.chip(), 0); await m.khop(q);
});

test('trần mua, 18+ và tự khóa của cửa hàng áp cho nạp, kể cả cộng tay; hai bên tính chung', async t => {
  const m = await mo(t), p = await m.nguoi('co_tran'), tre = await m.nguoi('chua_tuoi', false), q = await m.quan();
  const mua = goi => p.post('ch/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi, key: khoa(), lan2: true }), dau = async () => (await q.xem()).gd[0];
  assert.equal((await tre.lap(10)).r.status, 400, 'dưới 18 không lập được lệnh nạp');
  await tre.chuyen('chua_tuoi', 10000); let g = await dau(); assert.equal(g.vi, 'ten'); assert.equal((await q.lam('cong', { gd: g.id, pid: tre.id })).status, 400);
  assert.equal((await mua('ratlon')).status, 200); assert.equal((await p.toi()).daMua.ngay, 500000);
  assert.equal((await p.nap(10000)).status, 200); assert.equal((await dau()).tt, 'cong'); assert.equal(p.chip(), 10500); assert.equal((await p.get('ch')).j.daMua.ngay, 10500000);
  assert.equal((await p.nap(9500)).status, 200); assert.equal((await p.get('ch')).j.daMua.ngay, 20000000); assert.equal((await mua('nho')).status, 400, 'cửa hàng thấy phần đã nạp');
  assert.equal((await p.nap(10)).status, 400, 'nạp thêm vượt trần ngày thì không lập lệnh'); assert.equal(p.chip(), 20000);
  // Chuyen tay qua tran: nhan vien khong cong duoc
  await p.chuyen('co_tran', 1000000); g = await dau(); assert.equal((await q.lam('cong', { gd: g.id, pid: p.id })).status, 400, 'cộng tay không vượt trần'); assert.equal(p.chip(), 20000);
  await q.lam('tuchoi', { gd: g.id });
  // Tu khoa dat cuoc: khong lap duoc lenh nap
  const k = await m.nguoi('tu_khoa'); await k.post('ch/khoa', { thoi: '24h' }); assert.equal((await k.lap(10)).r.status, 400); assert.equal(k.chip(), 0);
  // Han muc ngay ha xuong: lenh nap vuot han bi chan
  const h = await m.nguoi('ha_muc'); await h.post('ch/han', { ngay: 50000, thang: 100000000 }); assert.equal((await h.nap(100)).status, 400); assert.equal((await h.nap(10)).status, 200); assert.equal(h.chip(), 10);
  await m.khop(q);
});

test('cộng tay: trùng cộng tự động, hai nhân viên cùng lúc, gán lại giữa chừng, từ chối; ghi nhật ký', async t => {
  const m = await mo(t), a = await m.nguoi('khach_a'), b = await m.nguoi('khach_b'), q = await m.quan(), cs = await m.quan('nhan_vien', 'hotro');
  await a.nap(10); let g = (await q.xem()).gd[0]; assert.equal(g.tt, 'cong');
  assert.equal((await q.lam('cong', { gd: g.id, pid: a.id })).status, 409); assert.equal((await q.lam('tuchoi', { gd: g.id })).status, 409); assert.equal((await q.lam('gan', { gd: g.id, ten: 'khach_b' })).status, 409); assert.equal(a.chip(), 10);
  assert.throws(() => m.app.q("INSERT INTO nr_xl VALUES(?, 0, 'x', 'cong', ?, 1, 1, 'x')").run(g.id, a.id), /UNIQUE/);
  await a.chuyen('sai_ten', 10000); g = (await q.xem()).gd[0];
  assert.equal((await cs.lam('cong', { gd: g.id, pid: a.id })).status, 400, 'chưa gán'); assert.equal((await cs.lam('gan', { gd: g.id, ten: 'khong_co' })).status, 404); assert.equal((await cs.lam('gan', { gd: g.id, ten: 'khach_a', reason: '' })).status, 400);
  assert.equal((await cs.lam('gan', { gd: g.id, ten: 'khach_a' })).status, 200); assert.equal((await q.lam('gan', { gd: g.id, ten: 'khach_b' })).status, 200);
  assert.equal((await cs.lam('cong', { gd: g.id, pid: a.id })).status, 409, 'màn hình cũ còn thấy khach_a');
  assert.deepEqual(ma(await Promise.all([cs, q, cs].map(x => x.lam('cong', { gd: g.id, pid: b.id })))), [200, 409, 409]); assert.equal(b.chip(), 10); assert.equal(a.chip(), 10);
  await a.chuyen('sai_nua', 10000); g = (await q.xem()).gd[0]; assert.deepEqual(ma(await Promise.all([q.lam('tuchoi', { gd: g.id }), q.lam('tuchoi', { gd: g.id })])), [200, 409]); assert.equal((await a.toi()).gd[0].tt, 'tuchoi');
  const nk = m.app.q("SELECT admin, action FROM audit WHERE action LIKE '%(giả lập)'").all().map(x => x.admin + ':' + x.action); assert.ok(nk.includes('nhan_vien:Gán người chơi cho giao dịch (giả lập)')); assert.ok(nk.some(x => /Cộng nạp bằng tay/.test(x)));
  assert.equal(nk.filter(x => /Cộng nạp bằng tay/.test(x)).length, 1);
  await m.khop(q);
});

test('tỉ giá chốt lúc nhận giao dịch: đổi mức sau đó không đổi số chip của giao dịch đang chờ', async t => {
  const m = await mo(t), p = await m.nguoi('gia_cu'), q = await m.quan(); await q.cau({ tuDong: false }); const { le } = await p.lap(10); assert.equal((await p.chuyenMa(le)).status, 200);
  const g = (await q.xem()).gd[0]; assert.equal(g.tt, 'cho'); await q.cau({ tuDong: true, dongNap: 500, dongRut: 500 });
  await q.lam('cong', { gd: g.id, pid: p.id }); assert.equal(p.chip(), 10, 'giao dịch cũ vẫn 10 chip'); await p.nap(20); assert.equal(p.chip(), 30, 'nạp mới theo mức mới: 500 đ/chip, 20 chip = 10.000 đ (mức tối thiểu)');
});

test('thẻ cào giả lập: chỉ mã GIA-, dùng một lần, vướng trần thì thẻ chưa bị dùng', async t => {
  const m = await mo(t), a = await m.nguoi('the_a'), b = await m.nguoi('the_b'), q = await m.quan(), nap = (p, x) => p.post('nr/the', { uid: p.id, ma: x });
  const { ds } = (await q.lam('the', { tien: 20000, n: 2 })).j; assert.ok(ds.every(x => /^GIA(-[A-Z2-9]{4}){3}$/.test(x)));
  for (const x of ['1234567890123', 'GIA-1', 'GIA-AAAA-AAAA-AAAA', '', null]) assert.equal((await nap(a, x)).status, 400, String(x));
  assert.deepEqual(ma(await Promise.all([nap(a, ds[0]), nap(b, ds[0])])), [200, 400]); assert.equal(a.chip() + b.chip(), 20);
  const co = a.chip() ? a : b, kia = co === a ? b : a; assert.equal((await nap(co, ds[0].toLowerCase())).j.trung, true); assert.equal(co.chip(), 20);
  await co.post('ch/han', { ngay: 25000, thang: 100000000 }); assert.equal((await nap(co, ds[1])).status, 400, 'hết trần ngày'); assert.equal((await nap(kia, ds[1])).status, 200); assert.equal(kia.chip(), 20);
  assert.ok(!m.app.q('SELECT detail FROM audit').all().some(x => x.detail.includes(ds[0])), 'mã thẻ không nằm trong nhật ký');
  await m.khop(q);
});

test('rút: giữ chip ngay, quá số dư, tối thiểu, tối đa mỗi ngày, gửi trùng, hai lệnh cùng lúc', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_rut'), q = await m.quan(); await p.nap(5000); assert.equal(p.chip(), 5000);
  assert.equal((await p.rut(5001)).status, 400); assert.equal((await p.rut(99)).status, 400); assert.equal((await p.rut(2000, { nh: 9 })).status, 400); assert.equal((await p.rut(2000, { so: '0123456789' })).status, 400);
  for (const x of [0, -100, 100.5, '100', null]) assert.equal((await p.rut(x)).status, 400, String(x));
  assert.equal(p.chip(), 5000);
  const key = khoa(), l = await Promise.all([1, 2, 3].map(() => p.rut(1000, { key }))); assert.deepEqual(ma(l), [200, 200, 200]); assert.equal(p.chip(), 4000, 'cùng khóa chỉ trừ một lần'); assert.equal((await p.rut(2000, { key })).status, 409);
  assert.equal((await Promise.all([p.rut(1500), p.rut(1500)])).filter(x => x.status === 200).length, 1); assert.equal(p.chip(), 2500);
  await q.cau({ rutNgay: 6000 }); const c = await m.nguoi('rut_ngay'); await c.nap(10000); assert.equal((await c.rut(5000)).status, 200); assert.equal((await c.rut(2000)).status, 400);
  const id = (await c.toi()).rut[0].id; assert.equal((await c.huy(id)).status, 200); assert.equal((await c.rut(6000)).status, 200, 'lệnh đã hủy không tính vào mức ngày');
  assert.throws(() => m.app.q('DELETE FROM nr_rut').run(), /chi them/); await m.khop(q);
});

test('rút: duyệt hai lần, từ chối trả chip một lần, hủy cùng lúc với duyệt; duyệt xong hiện ở app ngân hàng', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_rut'), x = await m.nguoi('nguoi_khac'), q = await m.quan(), cs = await m.quan('nhan_vien', 'hotro'); await p.nap(1000);
  const xet = (ai, id, duyet) => ai.lam('rut', { id, duyet }), tao = async () => (await p.rut(100)).j.id;
  let id = await tao(); assert.equal((await x.huy(id)).status, 404); assert.deepEqual(ma(await Promise.all([xet(q, id, true), xet(cs, id, true)])), [200, 409]); assert.equal((await p.huy(id)).status, 409); assert.equal(p.chip(), 900);
  const sk = (await p.get('nr/nganhang')).j.ds; assert.equal(sk.filter(g => g.chieu === 'den' && g.ma === `RA-${id}` && g.tien === 100000).length, 1); assert.equal((await x.get('nr/nganhang')).j.ds.length, 0);
  id = await tao(); assert.deepEqual(ma(await Promise.all([xet(q, id, false), xet(cs, id, false), xet(q, id, true)])), [200, 409, 409]); assert.equal(m.app.q('SELECT COUNT(*) n FROM nr_rut_xl WHERE rut = ?').get(id).n, 1);
  let co = 900 - (m.app.q('SELECT kq FROM nr_rut_xl WHERE rut = ?').get(id).kq === 'duyet' ? 100 : 0); assert.equal(p.chip(), co);
  for (let i = 0; i < 6; i++) { id = await tao(); const l = await Promise.all(i % 2 ? [p.huy(id), xet(q, id, true)] : [xet(q, id, true), p.huy(id)]); assert.deepEqual(ma(l), [200, 409]); const kq = m.app.q('SELECT kq FROM nr_rut_xl WHERE rut = ?').get(id).kq; if (kq === 'duyet') co -= 100; assert.equal(p.chip(), co, kq); }
  id = await tao(); assert.deepEqual(ma(await Promise.all([p.huy(id), p.huy(id)])), [200, 409]); assert.equal(p.chip(), co);
  assert.throws(() => m.app.q("INSERT INTO nr_rut_xl VALUES(?, 0, 'x', 'tuchoi', 'x')").run(id), /UNIQUE/); await m.khop(q);
});

test('phân quyền: người chơi, hỗ trợ, kế toán, quản lý, chủ; hạn mức cộng mỗi ngày vẫn áp cho cộng tay', async t => {
  const m = await mo(t, true, { limits: { register: 1e5, hanMuc: 15000 } }), p = await m.nguoi('khach_q'), chu = await m.quan(); await p.chuyen('sai', 10000000); const gd = (await chu.xem()).gd[0].id;
  for (const v of ['gan', 'cong', 'tuchoi', 'rut', 'tk', 'vip', 'cau', 'the']) assert.equal((await p.post('admin/nr/' + v, { gd, reason: 'thử nghiệm' })).status, 401, v);
  const ht = await m.quan('nv_hotro', 'hotro'), kt = await m.quan('nv_ketoan', 'ketoan'), ql = await m.quan('nv_quanly', 'quanly'), cam = async (ai, ds) => { for (const v of ds) assert.equal((await ai.lam(v, { gd })).status, 403, v); };
  await cam(kt, ['gan', 'cong', 'tuchoi', 'rut', 'tk', 'vip', 'cau', 'the']); await cam(ht, ['tk', 'vip', 'cau', 'the']); await cam(ql, ['cau', 'the']);
  await chu.lam('the', { tien: 10000, n: 1 }); for (const ai of [ht, kt, ql]) assert.equal((await ai.xem()).the, null); assert.equal((await chu.xem()).the.length, 1);
  await ht.lam('gan', { gd, ten: 'khach_q' }); assert.equal((await ht.lam('cong', { gd, pid: p.id })).status, 200); await p.chuyen('sai', 10000000); const g2 = (await chu.xem()).gd[0].id; await ht.lam('gan', { gd: g2, ten: 'khach_q' });
  assert.equal((await ht.lam('cong', { gd: g2, pid: p.id })).status, 403, 'quá hạn mức ngày'); assert.equal(p.chip(), 10000); assert.equal((await chu.lam('cong', { gd: g2, pid: p.id })).status, 200); await m.khop(chu);
});

test('tài khoản nhận giả: bắt buộc tiền tố GIA- và chữ giả lập, chặn tên có thật; sửa, tắt, xóa giữ lịch sử', async t => {
  const m = await mo(t), p = await m.nguoi('khach_tk'), q = await m.quan(), tk = x => q.lam('tk', { ten: 'Ngân hàng Mây Hồng (giả lập)', so: 'GIA-123456', bat: true, ...x });
  for (const so of ['0123456789', 'gia-123456', 'GIA-12', 'GIA-12345678901', ' GIA-123456', 'GIA-12a456', 123456]) assert.equal((await tk({ so })).status, 400, String(so));
  for (const ten of ['Ngân hàng Mây Hồng', 'Vietcombank (giả lập)', 'V i e t c o m b a n k giả lập', 'VCB giả lập', 'MoMo giả lập', 'Ví Viettel (giả lập)', 'MB giả lập', 'Ngân hàng 0123456 (giả lập)']) assert.equal((await tk({ ten })).status, 400, ten);
  assert.equal((await tk()).status, 200); assert.equal((await tk()).status, 400, 'trùng số'); const nu = m.app.q("SELECT id FROM nr_tk WHERE so = 'GIA-123456'").get().id; await p.chuyen('khach_tk', 1000, { tk: nu });
  assert.equal((await tk({ id: nu, so: 'GIA-999999' })).status, 200); assert.equal((await q.lam('tk', { id: nu, xoa: true })).status, 200); assert.ok(!(await p.toi()).nh.flatMap(b => b.tk).some(x => x.id === nu), 'tài khoản đã xóa không còn trong danh sách'); assert.equal((await p.chuyen('khach_tk', 1000, { tk: nu })).status, 404);
  assert.match((await p.get('nr/nganhang')).j.ds[0].den, /GIA-123456/); assert.ok((await p.toi()).nhan.every(x => /^GIA-\d+$/.test(x.so) && /giả lập/.test(x.ten) && !NR.tenThat(x.ten)));
  for (const x of [{ toiDa: 2001 }, { toiThieu: 0 }, { dongNap: 0 }, { dongNap: 1.5 }, { muc: [] }, { muc: [500, 100] }, { rutMin: 6e5 }, { rutMin: 0 }, { vip: { ...NR.CAU.vip, bac: 1 } }, { vip: null }, { dongRut: 0 }, { dongRut: 1500.5 }, { dongRut: undefined }, { dongNap: 1, dongRut: 1, toiThieu: 1, muc: [100] }]) assert.equal((await q.cau(x)).status, 400, JSON.stringify(x));
});

test('VIP: hạng theo tổng nạp đã cộng, ưu tiên hỗ trợ, nhân viên phụ trách, bàn riêng cùng luật; không tặng chip, không nới trần', async t => {
  const m = await mo(t, true, { live: { mucBan: {}, nhip: { dat: 400, khoa: 20, xem: 20, dien: 0, gom: 5 } } }), p = await m.nguoi('khach_vip'), r = await m.nguoi('khach_thuong'), q = await m.quan(), hang = async () => (await p.get('nr/vip')).j.vip;
  const gui = async (ai, loai) => (await ai.post('ht/gui', { loai, tieude: 'Cần giúp một việc', noidung: 'Nội dung cần giúp đỡ.' })).j.id, phieu = id => m.app.q('SELECT muc, nguoi FROM ht_phieu WHERE id = ?').get(id);
  assert.equal(await hang(), null); await p.nap(990); assert.equal(await hang(), null); await p.nap(10); assert.equal((await hang()).ma, 'dong'); assert.equal(p.chip(), 1000, 'đúng tỉ giá, không cộng thêm');
  assert.equal((await q.lam('vip', { id: p.id, nv: 'quan_ly' })).status, 400, 'chưa đủ hạng'); assert.equal((await p.get('live/nghe?ban=longho-vip')).status, 403);
  await q.cau({ vip: { dong: 1000, bac: 2000, vang: 3000, kimcuong: 4000 } }); assert.equal((await hang()).ma, 'kimcuong'); assert.equal((await q.lam('vip', { id: p.id, nv: 'ai_do' })).status, 400); assert.equal((await q.lam('vip', { id: p.id, nv: 'quan_ly' })).status, 200);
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
  const m = await mo(t), p = await m.nguoi('sap_xoa'), q = await m.quan(); await p.nap(500);
  const tuXoa = () => p.post('xoataikhoan', { uid: p.id, pass: MK }), devXoa = id => p.post('dev/delete', { pid: id }), song = () => m.app.q('SELECT name, locked FROM players WHERE id = ?').get(p.id);
  const id = (await p.rut(200)).j.id;
  for (const f of [tuXoa, () => devXoa(p.id)]) { const r = await f(); assert.equal(r.status, 400, r.chu); assert.match(r.chu, /lệnh rút giả lập đang chờ. Hủy lệnh/); }
  assert.deepEqual({ ...song() }, { name: 'sap_xoa', locked: 0 }); assert.equal(p.chip(), 300);
  assert.equal((await p.huy(id)).status, 200); assert.equal(p.chip(), 500); assert.equal((await tuXoa()).status, 200); assert.equal(song().locked, 1); await m.khop(q);
  // Xoa o trang Dev: giao dich nap dang cho cung chan; xu ly xong thi giu lich su chu khong xoa han
  const a = await m.nguoi('gui_nham'); await a.chuyen('khong_ai_ca', 1000); let r = await devXoa(a.id); assert.equal(r.status, 400); assert.match(r.chu, /giao dịch nạp giả lập đang chờ/);
  await q.lam('tuchoi', { gd: (await q.xem()).gd[0].id }); r = await devXoa(a.id); assert.equal(r.status, 200); assert.equal(r.j.han, false, 'còn lịch sử giao dịch nên chỉ ẩn danh');
  const moi = await m.nguoi('chua_lam_gi', false); assert.equal((await devXoa(moi.id)).j.han, true);
});

test('V2: rút không lời hơn nạp hay gói tốt nhất; đổi mức hoặc giá gói làm rút có lời thì máy chủ từ chối', async t => {
  const m = await mo(t), p = await m.nguoi('mua_roi_rut'), q = await m.quan(), { GOI } = require('../cuahang.js'), goi = ds => q.post('admin/ch/goi', { goi: ds }), sua = (id, x) => GOI.map(g => g.id === id ? { ...g, ...x } : g);
  assert.equal((await p.post('ch/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi: 'lonnhat', key: khoa() })).status, 200); assert.equal(p.chip(), 1000);
  await p.rut(1000); assert.equal((await p.toi()).rut[0].tien, 1000000, 'mua 1.000.000 đ, rút được 1.000 chip x 1.000 đ'); assert.equal((await p.toi()).muc.dongRut, 1000);
  for (const x of [{ dongRut: 1001 }, { dongRut: 0 }, { dongRut: 999.5 }, { dongNap: 99 }]) assert.equal((await q.cau(x)).status, 400, JSON.stringify(x));
  assert.equal((await goi(sua('nho', { gia: 49000 }))).status, 400, 'gói nhỏ rẻ hơn mức rút: từ chối');
  assert.equal((await goi(sua('nho', { gia: 50000 }))).status, 200, 'vừa bằng mức rút');
  assert.equal((await goi(sua('nho', { gia: 49000, bat: false }))).status, 400, 'gói đang tắt cũng tính');
  // Nap le tung dong khong duoc lam tron len: 1.499 dong khong ra chip nao
  assert.equal((await q.cau({ dongNap: 1500, dongRut: 1000, toiThieu: 1500, muc: [1] })).status, 200); const n = await m.nguoi('nap_le');
  assert.equal((await n.chuyen('nap_le', 1499)).status, 400); const le = await n.lap(1); assert.equal(le.le.tien, 1500); assert.equal((await n.chuyenMa(le.le)).status, 200); assert.equal(n.chip(), 1);
});

test('V2: hoàn đơn thu thiếu chip thì trần mua chỉ trả lại theo phần chip thu được', async t => {
  const m = await mo(t), p = await m.nguoi('hoan_thieu'), d = await m.nguoi('hoan_du'), q = await m.quan(), ver = x => m.app.q('SELECT ver FROM players WHERE id = ?').get(x.id).ver;
  const mua = (x, goi, lan2) => x.post('ch/mua', { uid: x.id, ver: ver(x), goi, key: khoa(), ...(lan2 && { lan2 }) }), hoan = don => q.post('admin/ch/hoan', { don, ly: 'mot_phan', reason: 'khách yêu cầu' });
  const a = (await mua(p, 'lonnhat')).j.don, b = (await mua(d, 'lonnhat')).j.don; await q.lam('rut', { id: (await p.rut(750)).j.id, duyet: true });
  assert.deepEqual((await hoan(a)).j, { thu: 250, thieu: 750 }); await hoan(b);
  assert.equal((await p.toi()).daMua.ngay, 750000, 'thu 1/4 chip thì trần chỉ nhả 1/4 (250.000 đ), 3/4 (750.000 đ) còn tính'); assert.equal((await p.get('ch')).j.daMua.thang, 750000); assert.equal((await d.toi()).daMua.ngay, 0);
  await p.nap(500); assert.equal((await q.xem()).gd[0].tt, 'cong'); assert.equal((await mua(p, 'ratlon', true)).status, 200, 'đơn đã hoàn không tính là lần mua trong ngày'); assert.equal((await mua(d, 'lonnhat')).status, 200); await m.khop(q);
});

test('V3: rút rồi hủy hay bị từ chối không làm phồng chip phát ra, chip nhận; số ròng vẫn khớp, kể cả hủy sang ngày sau', async t => {
  const m = await mo(t), p = await m.nguoi('rut_huy'), q = await m.quan(); await p.nap(1000);
  const so = () => m.app.q("SELECT TOTAL(vao) vao, TOTAL(ra) ra FROM nguon_nguoi WHERE pid = ? AND nguon = 'rutgia'").get(p.id), ngay = () => m.app.q("SELECT TOTAL(vao) vao, TOTAL(ra) ra FROM nguon_ngay WHERE nguon = 'rutgia'").get();
  const truoc = (await q.get('admin/qt/baocao')).j;
  for (let i = 0; i < 3; i++) { const id = (await p.rut(500)).j.id; assert.deepEqual({ ...so() }, { vao: 0, ra: 500 }); await (i % 2 ? q.lam('rut', { id, duyet: false }) : p.huy(id)); }
  assert.deepEqual([{ ...so() }, { ...ngay() }], [{ vao: 0, ra: 0 }, { vao: 0, ra: 0 }]); const sau = (await q.get('admin/qt/baocao')).j; assert.deepEqual([sau.tong.nguoi.vao, sau.tong.nguoi.ra], [truoc.tong.nguoi.vao, truoc.tong.nguoi.ra]); await m.khop(q);
  // Lenh gui hom qua, huy hom nay: bot o cot "ra" cua hom qua, hom nay khong co dong nao
  const giu = (await p.rut(200)).j.id, id = (await p.rut(300)).j.id, hq = new Date(Date.now() - 864e5).toLocaleDateString('sv');
  m.app.q('DROP TRIGGER nr_rut_upd').run(); m.app.q('UPDATE nr_rut SET at = at - 864e5').run(); for (const b of ['nguon_nguoi', 'nguon_ngay']) m.app.q(`UPDATE ${b} SET day = ? WHERE nguon = 'rutgia'`).run(hq);
  assert.equal((await p.huy(id)).status, 200); assert.deepEqual(m.app.q("SELECT day, vao, ra FROM nguon_ngay WHERE nguon = 'rutgia'").all().map(x => ({ ...x })), [{ day: hq, vao: 0, ra: 200 }]); await m.khop(q);
  await q.lam('rut', { id: giu, duyet: true }); assert.deepEqual({ ...so() }, { vao: 0, ra: 200 }); await m.khop(q);
});

test('V4, N6: Hỗ trợ và Quản lý làm phiếu theo bảng quyền; mẫu chỉ Quản lý và Chủ sửa; phụ trách VIP phải mở được trang hỗ trợ; tên quản trị chỉ Quản lý và Chủ thấy', async t => {
  const m = await mo(t), p = await m.nguoi('khach_vip'), chu = await m.quan(), ht = await m.quan('nv_hotro', 'hotro'), ql = await m.quan('nv_quanly', 'quanly'), kt = await m.quan('nv_ketoan', 'ketoan');
  await chu.cau({ vip: { dong: 1000, bac: 2000, vang: 3000, kimcuong: 4000 } }); await p.nap(10); // 10 chip = 10.000 d, tren muc Kim cuong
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
  const m = await mo(t), a = await m.nguoi('ten_se_xoa'), b = await m.nguoi('ban_be'), q = await m.quan(); await a.chuyen('ten_se_xoa'); await b.chuyen('ten_se_xoa'); await b.chuyen('ban_be'); await a.chuyen('ten_se_xoaa'); await q.lam('tuchoi', { gd: (await q.xem()).gd[0].id });
  assert.equal((await q.xem('?q=ten_se_xoa')).gd.length, 4 - 1); assert.equal((await a.post('xoataikhoan', { uid: a.id, pass: MK })).status, 200);
  const x = await q.xem(); assert.doesNotMatch(JSON.stringify(x), /ten_se_xoa/); assert.deepEqual(x.gd.map(g => g.nd), ['(đã ẩn)', 'ban_be', '(đã ẩn)', '(đã ẩn)']); assert.equal((await q.xem('?q=ten_se_xoa')).gd.length, 0);
  assert.deepEqual((await b.get('nr/nganhang')).j.ds.map(g => g.nd), ['ban_be', '(đã ẩn)']); await m.khop(q);
  m.app.q("INSERT INTO tro_ngay(day, loai, tro, dat, tra, van) VALUES(?, 'nguoi', 'longho-vip', 100, 0, 1)").run(new Date().toLocaleDateString('sv')); assert.match((await q.get('admin/qt/baocao/csv?bang=tro')).chu, /Rồng Hổ bàn VIP/); assert.match((await b.raw('admin.html')).chu, /banvip-ten\.js"><\/script><script src="admin\.js"/);
});

test('N3: nội dung có dấu đúng nguyên văn thì vào thẳng tài khoản đó, dù có tên khác dấu; N5: nội dung có dãy số dài bị từ chối và không lưu', async t => {
  const m = await mo(t), a = await m.nguoi('lan_anh'), b = await m.nguoi('Lân_Anh'), so = await m.nguoi('so_12345678'), n = () => m.app.q('SELECT COUNT(*) n FROM nr_gd').get().n;
  await a.chuyen(' Lân_Anh ', 10000); assert.deepEqual([a.chip(), b.chip()], [0, 0], 'chuyển theo tên vào xem tay, không cộng');
  const cu = n(); for (const nd of ['0912345678', 'lan_anh 12345678', '1234 5678', '1234.56-78', '１２３４５６７８', '1234\u200b5678', 'SO_12345678', 'so_12345678 nap']) { const r = await a.chuyen(nd); assert.equal(r.status, 400, nd); assert.match(r.chu, /dãy số/); }
  assert.equal(n(), cu, 'nội dung bị từ chối thì không lưu dòng nào'); assert.equal((await a.chuyen('nap 1234567')).status, 200); assert.equal((await a.chuyen('so_12345678')).status, 200); assert.equal(so.chip(), 0);
  assert.deepEqual(m.app.q('SELECT pid FROM nr_gd WHERE nd = ?').all('so_12345678').map(x => x.pid), [so.id], 'gợi ý người chơi vẫn có, không tự cộng');
});

test('M1: lập tên không dấu không hứng được chip của người có dấu; tên chỉ khác hoa thường không đăng ký được', async t => {
  const m = await mo(t), v = await m.nguoi('Nguyễn_Hoa'), k = await m.nguoi('Nguyen_Hoa'), q = await m.quan(), chip = () => [v.chip(), k.chip()];
  for (const nd of ['nguyen_hoa', 'Nguyen_Hoa', 'NGUYEN_HOA', ' nguyen_hoa ']) { await v.chuyen(nd); assert.equal((await q.xem()).gd[0].vi, 'nhieu', nd); assert.deepEqual(chip(), [0, 0], nd); }
  await v.chuyen('Nguyễn_Hoa'); assert.equal((await q.xem()).gd[0].vi, 'ten', 'tên có dấu vẫn chỉ vào xem tay'); assert.deepEqual(chip(), [0, 0], 'không cộng tự động theo tên');
  const c = m.khach(); assert.equal((await c.post('register', { name: 'NGUYEN_HOA', pass: MK, w: blank() })).status, 409);
  const mot = await m.nguoi('Tran_Binh'); await mot.chuyen('tran_binh'); assert.equal(mot.chip(), 0, 'tên không có mã thì không tự cộng, kể cả một người'); await m.khop(q);
});

test('M2: còn lệnh rút chờ thì không hoàn được đơn, nên không giữ được cả chip lẫn trần', async t => {
  const m = await mo(t), p = await m.nguoi('giu_ca_hai'), q = await m.quan(), mua = await p.post('ch/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi: 'lonnhat', key: khoa() });
  const hoan = () => q.post('admin/ch/hoan', { don: mua.j.don, ly: 'nham', reason: 'thử hoàn' }), id = (await p.rut(1000)).j.id; assert.equal(p.chip(), 0);
  const r = await hoan(); assert.equal(r.status, 400); assert.match(r.chu, /còn lệnh rút giả lập đang chờ/); assert.equal((await p.toi()).daMua.ngay, 1000000); assert.equal(m.app.q('SELECT COUNT(*) n FROM ch_hoan').get().n, 0);
  assert.equal((await p.huy(id)).status, 200); assert.deepEqual((await hoan()).j, { thu: 1000, thieu: 0 }); assert.equal(p.chip(), 0); assert.equal((await p.toi()).daMua.ngay, 0); await m.khop(q);
});

test('M3: nội dung chưa gán mà là tên tài khoản đã xóa cũng bị che; không lưu tên; người mới dùng lại tên thì giao dịch mới của họ vẫn hiện', async t => {
  const m = await mo(t), v = await m.nguoi('Phạm_Hồng'), k = await m.nguoi('pham_hong'), b = await m.nguoi('ban_gui'), q = await m.quan(), nd = async () => (await q.xem()).gd.map(g => g.nd);
  await b.chuyen('PHAM_HONG'); await b.chuyen('pham_hongg'); assert.deepEqual(await nd(), ['pham_hongg', 'PHAM_HONG']);
  assert.equal((await v.post('xoataikhoan', { uid: v.id, pass: MK })).status, 200); assert.deepEqual(await nd(), ['pham_hongg', '(đã ẩn)']); assert.equal((await q.xem('?q=pham_hong')).gd.length, 1); assert.deepEqual((await b.get('nr/nganhang')).j.ds.map(g => g.nd), ['pham_hongg', '(đã ẩn)']);
  const an = m.app.q('SELECT * FROM nr_an').all(); assert.equal(an.length, 1); assert.match(an[0].bam, /^[0-9a-f]{64}$/); assert.notEqual(an[0].bam, crypto.createHash('sha256').update('pham_hong').digest('hex'));
  // Nguoi con lai van dung ten do: giao dich cua chinh ho khong bi che
  await new Promise(r => setTimeout(r, 5)); await k.chuyen('pham_hong'); assert.equal(k.chip(), 0); assert.equal((await nd())[0], 'pham_hong');
  // Xoa o trang Dev cung nho, va khi khong con ai mang ten do thi giao dich gui sau cung che
  await q.lam('tuchoi', { gd: (await q.xem()).gd[0].id }); assert.equal((await k.post('dev/delete', { pid: k.id })).status, 200); await new Promise(r => setTimeout(r, 5)); await b.chuyen('Pham_Hong'); assert.deepEqual(await nd(), ['(đã ẩn)', '(đã ẩn)', 'pham_hongg', '(đã ẩn)']); await m.khop(q);
});

const layBan = async (t, m, p, ban) => { // mo ban Live, tra ve ham dat vao van dang nhan cuoc
  const dung = new AbortController(), sse = await fetch(`${p.o}/api/live/nghe?ban=${ban}`, { headers: { cookie: p.ck() }, signal: dung.signal }); assert.equal(sse.status, 200); sse.body.pipeTo(new WritableStream()).catch(() => {}); t.after(() => dung.abort());
  const b = m.app.casino.ban[ban]; for (let i = 0; i < 100 && b.pha !== 'dat'; i++) await new Promise(x => setTimeout(x, 10));
  return so => p.post('live/dat', { uid: p.id, ma: khoa(), ban, van: b.van, cua: { d: so } });
};

test('tự khóa đặt cược: chặn chuyển khoản, thẻ cào, cộng tay và lệnh đang chờ duyệt; rút và hủy rút vẫn được; hết khóa thì nạp lại', async t => {
  const m = await mo(t, true, { limits: { register: 1e5, canDuyet: 60000 } }), p = await m.nguoi('tu_khoa'), q = await m.quan(), q2 = await m.quan('quan_hai');
  m.app.q("INSERT INTO pt_tu(luc, ai, so, dong) VALUES(?, 'quan_ly', 59800, 0)").run(Date.now()); // q gần chạm ngưỡng 60.000 chip: 200 chip nữa là vượt
  await p.nap(1000); // 1.000 chip, tự cộng vào ví
  const truocKhoa = await p.lap(10); // lệnh nạp lập trước khi khóa
  await p.chuyen('tu_khoa', 200000); const lon = (await q.xem()).gd[0].id; await q.lam('gan', { gd: lon, ten: 'tu_khoa' });
  const cho = (await q.lam('cong', { gd: lon, pid: p.id })).j.choDuyet; assert.ok(cho); // 59.800 + 200 >= 60.000: xin người thứ hai
  await p.chuyen('sai_ten'); const nho = (await q.xem()).gd[0].id; await q.lam('gan', { gd: nho, ten: 'tu_khoa' }); // gan roi, cong tay bi khoa
  assert.equal((await p.post('gioihan/khoa', { uid: p.id, ngay: 1, dongY: true })).status, 200); assert.ok((await p.toi()).khoaCuoc > Date.now());
  assert.equal((await p.chuyenMa(truocKhoa.le)).status, 200, 'ngân hàng vẫn chuyển, chip không vào'); assert.equal((await q.xem()).gd[0].vi, 'tuKhoaCuoc');
  const the = (await q.lam('the', { tien: 10000, n: 1 })).j.ds[0]; let r = await p.post('nr/the', { uid: p.id, ma: the }); assert.equal(r.status, 400); assert.match(r.chu, /tự khóa đặt cược/);
  r = await q.lam('cong', { gd: nho, pid: p.id }); assert.equal(r.status, 400); assert.match(r.chu, /tự khóa đặt cược/);
  r = await q2.post('admin/pt/duyet', { id: cho, ok: true }); assert.equal(r.status, 400, 'khóa sau khi xin duyệt cũng chặn'); assert.equal(p.chip(), 1000);
  const id = (await p.rut(200)).j.id; assert.ok(id); assert.equal((await p.huy(id)).status, 200); const id2 = (await p.rut(100)).j.id; assert.equal((await q2.lam('rut', { id: id2, duyet: true })).status, 200); assert.equal(p.chip(), 900);
  m.app.q('UPDATE gh SET khoa = ? WHERE pid = ?').run(Date.now() - 1, p.id); assert.equal((await p.toi()).khoaCuoc, 0);
  assert.equal((await p.post('nr/the', { uid: p.id, ma: the })).status, 200, 'thẻ chưa bị dùng'); assert.equal((await q2.post('admin/pt/duyet', { id: cho, ok: true })).status, 200); assert.equal(p.chip(), 900 + 10 + 200); await m.khop(q);
});

test('bàn VIP: tự khóa, giới hạn ván, ngày và thời gian chặn y như bàn Rồng Hổ thường, tính chung một sổ', async t => {
  const m = await mo(t, true, { live: { mucBan: {}, nhip: { dat: 20000, khoa: 20, xem: 20, dien: 0, gom: 5 } } }), p = await m.nguoi('khach_vip'), q = await m.quan();
  await q.cau({ vip: { dong: 1000, bac: 2000, vang: 3000, kimcuong: 4000 } }); await p.nap(5000); await p.post('live/nap', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, so: 5000 });
  const vip = await layBan(t, m, p, 'longho-vip'), thuong = await layBan(t, m, p, 'longho'), han = muc => p.post('gioihan', { uid: p.id, muc }), so = () => m.app.q('SELECT dat FROM gh_ngay WHERE pid = ?').get(p.id).dat;
  const chan = async re => { const l = [await vip(100), await thuong(100)]; for (const r of l) { assert.equal(r.status, 403, r.chu); assert.match(r.chu, re); assert.equal(r.j.gioiHan, true); } assert.equal(l[0].j.error, l[1].j.error); };
  assert.equal((await vip(300)).status, 200); assert.equal((await thuong(200)).status, 200); assert.equal(so(), 500, 'hai bàn cộng chung');
  await han({ thuaNgay: 550 }); await chan(/còn được thua 50 chip/); m.app.q('DELETE FROM gh').run();
  await han({ moiNgay: 550 }); await chan(/giới hạn cược trong ngày/); assert.equal((await vip(50)).status, 200); assert.equal(so(), 550);
  m.app.q('DELETE FROM gh').run(); await han({ moiVan: 250 }); await chan(/giới hạn mỗi ván/);
  m.app.q('DELETE FROM gh').run(); await han({ phutNgay: 10 }); m.app.q('UPDATE gh_ngay SET ms = 600000 WHERE pid = ?').run(p.id); await chan(/đủ 10 phút/);
  m.app.q('DELETE FROM gh').run(); await p.post('gioihan/khoa', { uid: p.id, ngay: 1, dongY: true }); await chan(/tự khóa đặt cược/); assert.equal(so(), 550); assert.equal(m.app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(p.id).chip, 4450);
});

test('người thứ hai duyệt: cộng tay lớn, duyệt rút lớn, tạo nhiều thẻ; không tự duyệt, áp đúng một lần, Quản lý duyệt được việc của mình', async t => {
  const m = await mo(t, true, { limits: { register: 1e5, canDuyet: 300 } }), _ = await m.nguoi('nguoi_so_1'), __ = await m.nguoi('nguoi_so_2'), p = await m.nguoi('khach_lon'), a = await m.quan(), ht = await m.quan('nv_hotro', 'hotro'), ql = await m.quan('nv_quanly', 'quanly'), ql2 = await m.quan('nv_quanly2', 'quanly'), kt = await m.quan('nv_ketoan', 'ketoan');
  const duyet = (ai, id, ok = true) => ai.post('admin/pt/duyet', { id, ok }), cho = async ai => (await ai.get('admin/pt')).j.cho ?? [], moi = async tien => { await p.chuyen('sai_ten', tien); const g = (await a.xem()).gd[0].id; await a.lam('gan', { gd: g, ten: 'khach_lon' }); return g; };
  // Cong tay: chia nho cung bi tinh don trong ngay
  const g1 = await moi(200000), g2 = await moi(200000); assert.equal((await ht.lam('cong', { gd: g1, pid: p.id })).status, 200); let r = await ht.lam('cong', { gd: g2, pid: p.id }); assert.equal(r.status, 409); const id = r.j.choDuyet; assert.ok(id); assert.match(r.chu, /người thứ hai/); assert.equal(p.chip(), 200); assert.equal((await a.xem()).gd[0].tt, 'cho');
  assert.equal((await ht.lam('cong', { gd: g2, pid: p.id })).j.choDuyet, id, 'gửi lại không tạo thêm'); assert.match((await cho(ql))[0].mota, /Cộng nạp giả lập GL\w+ cho khach_lon: 200 chip\. Chưa qua duyệt trong 24 giờ, kể cả lệnh này: người xin 400, người nhận 400\. Lý do/); assert.equal((await cho(kt)).length, 0);
  for (const ai of [ht, kt]) assert.equal((await duyet(ai, id)).status, 403); r = await Promise.all([duyet(ql, id), duyet(a, id)]); assert.deepEqual(ma(r), [200, 400]); assert.equal(p.chip(), 400); assert.equal((await duyet(ql, id)).status, 400); assert.equal(m.app.q("SELECT so FROM pt_chip WHERE ai = 'nv_hotro'").get().so, 400, 'hạn mức tính cho người xin');
  // Giao dich da xu ly trong luc cho thi duyet khong cong them
  const g3 = await moi(300000); const id3 = (await ql.lam('cong', { gd: g3, pid: p.id })).j.choDuyet; assert.equal((await duyet(ql, id3)).status, 403, 'tự duyệt'); await a.lam('tuchoi', { gd: g3 }); assert.equal((await duyet(ql2, id3)).status, 409); assert.equal(p.chip(), 400); assert.equal((await duyet(ql2, id3, false)).status, 200);
  // Rut: chi duyet moi can hai nguoi; nguoi choi huy truoc thi duyet khong con tac dung
  const r1 = (await p.rut(300)).j.id; r = await ql.lam('rut', { id: r1, duyet: true }); assert.equal(r.status, 409); assert.ok(r.j.choDuyet); assert.equal((await a.xem()).rut[0].tt, 'cho'); assert.equal((await p.huy(r1)).status, 200); assert.equal((await duyet(ql2, r.j.choDuyet)).status, 409); assert.equal(p.chip(), 400);
  const r2 = (await p.rut(300)).j.id, idr = (await ql.lam('rut', { id: r2, duyet: true })).j.choDuyet; assert.match((await cho(ql2)).find(x => x.id === idr).mota, /Duyệt rút giả lập RA-\d+ của khach_lon: 300 chip\. Chưa qua duyệt .* Lý do/); assert.equal((await duyet(ql2, idr)).status, 200); assert.equal((await a.xem()).rut[0].tt, 'duyet'); assert.equal(p.chip(), 100);
  const r3 = (await p.rut(100)).j.id; assert.equal((await ql.lam('rut', { id: r3, duyet: false })).status, 200, 'từ chối thì không cần'); assert.equal(p.chip(), 100);
  // The: tinh ca lo. Quan ly khong tao the nen cung khong duyet duoc
  assert.equal((await a.lam('the', { tien: 10000, n: 1 })).status, 200); r = await a.lam('the', { tien: 10000, n: 30 }); assert.equal(r.status, 409); assert.equal((await a.xem()).the.length, 1); assert.equal((await duyet(ql, r.j.choDuyet)).status, 403); assert.equal((await duyet(a, r.j.choDuyet)).status, 403);
  const b = await m.quan('chu_hai'); assert.equal((await duyet(b, r.j.choDuyet)).status, 200); assert.equal((await a.xem()).the.length, 31); await m.khop(a);
  // Don cho cua cua hang cung phai qua nguoi thu hai nhu bang o phongthu.js da ghi
  const c = await m.nguoi('khach_cho'), don = (await c.post('ch/mua', { uid: c.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(c.id).ver, goi: 'lonnhat', key: khoa(), kichban: 'cho' })).j.don;
  r = await ql2.post('admin/ch/cho', { don, duyet: true, reason: 'thử nghiệm' }); assert.ok(r.j.choDuyet, r.chu); assert.equal(c.chip(), 0); assert.equal((await duyet(ql, r.j.choDuyet)).status, 200); assert.equal(c.chip(), 1000); await m.khop(a);
});

test('thống kê đọc sổ cái: nạp và rút có tên riêng, không vào chip không rõ nguồn hay chip phát; hủy rút không hiện như chip phát', async t => {
  const m = await mo(t), p = await m.nguoi('khach_so'), q = await m.quan(), hq = new Date(Date.now() - 864e5).toLocaleDateString('sv'); m.app.q('UPDATE so_cai_moc SET day = ?').run(hq); // coi nhu so cai mo tu hom qua: hom nay doc so cai (rut toi thieu 100 chip)
  await p.nap(500); const a = (await p.rut(200)).j.id; await p.huy(a); const bc = async () => { const r = await q.get('admin/phat/bc'); assert.equal(r.status, 200, r.chu); return r.j; }, dong = (d, n) => d.nguon.find(x => x.nguon === n && x.loai === 'nguoi');
  let d = await bc(); assert.deepEqual([dong(d, 'napgia').ten, dong(d, 'napgia').nhom, dong(d, 'napgia').chip], ['Nạp giả lập', 'mua', 500]); { const x = dong(d, 'rutgia'); assert.deepEqual([x.ten, x.nhom, x.chip, x.raChip, x.phat, x.nguoi], ['Rút giả lập', 'mua', 0, 0, 0, 0]); }
  const b = (await p.rut(100)).j.id; await q.lam('rut', { id: b, duyet: true }); d = await bc(); assert.deepEqual([dong(d, 'rutgia').chip, dong(d, 'rutgia').raChip], [0, 100]);
  assert.equal(dong(d, 'khong_ro'), undefined); assert.deepEqual([d.tong.nguoi.phat, d.tong.nguoi.mua, d.tong.nguoi.lechViChip], [0, 400, 0]); // mua = nap 500 tru rut da duyet 100 (rong, khong phai chip phat) await m.khop(q);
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
  const m = await mo(t, true, { limits: { register: 1e5, canDuyet: 100000 } }), p = await m.nguoi('the_cu'), q = await m.quan(), b = await m.quan('chu_hai'), nap = x => p.post('nr/the', { uid: p.id, ma: x }), tao = (ai, x) => ai.lam('the', { tien: 10000, n: 1, ...x });
  const [a1, a2] = (await tao(q, { n: 2 })).j.ds, cho = (await tao(q, { n: 10, tien: 10000000 })).j.choDuyet; assert.ok(cho); // 10 x 10 trieu d = 100.000 chip: dung nguong
  assert.equal((await q.cau({ dongNap: 500, dongRut: 500 })).status, 200); assert.equal((await nap(a1)).status, 200); assert.equal(p.chip(), 10, 'đổi đồng cho 1 chip không làm thẻ cũ to ra');
  assert.equal((await b.post('admin/pt/duyet', { id: cho, ok: true })).status, 409, 'tỉ giá đổi thì lệnh đã xin không còn đúng số'); assert.equal((await tao(b, { dongNap: 1000 })).status, 409); assert.equal((await tao(b, { dongNap: undefined })).status, 409); assert.equal((await q.xem()).the.length, 2);
  const c1 = (await tao(b, { dongNap: 500 })).j.ds[0]; let r = await q.cau({}); assert.equal(r.status, 400); assert.match(r.chu, /đã chốt 500 đ cho 1 chip/); assert.equal((await q.cau({ dongRut: 500 })).status, 200);
  assert.equal((await nap(c1)).status, 200); assert.equal(p.chip(), 30, 'thẻ dùng rồi thì hạ được'); assert.equal((await q.cau({})).status, 200); await nap(a2); assert.equal(p.chip(), 40); await m.khop(q);
});

test('dữ liệu cũ: thẻ chưa có số chip được chốt một lần theo tỉ giá đang dùng, bảng vẫn chỉ ghi thêm', async t => {
  const m = await mo(t), p = await m.nguoi('the_xua'), q = await m.quan(), [a, b] = (await q.lam('the', { tien: 15000, n: 3 })).j.ds; await p.post('nr/the', { uid: p.id, ma: a }); await q.cau({ dongNap: 1000 });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-cu-')); m.app.db.exec(`VACUUM INTO '${path.join(dir, 'x.db').replace(/'/g, "''")}'`);
  const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(path.join(dir, 'x.db')); t.after(() => { db.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  db.exec('ALTER TABLE nr_the RENAME TO cu; CREATE TABLE nr_the(seri INTEGER PRIMARY KEY AUTOINCREMENT, ma TEXT NOT NULL UNIQUE, tien INTEGER NOT NULL, at INTEGER NOT NULL, ai TEXT NOT NULL); INSERT INTO nr_the SELECT seri, ma, tien, at, ai FROM cu; DROP TABLE cu');
  const qq = s => db.prepare(s), nr = () => NR.gan({ store: { db, q: qq, audit() {}, tx: fn => fn() }, admin: fn => ({ fn }), player: (max, fn) => ({ fn }), qt: { tenTro: {} }, cuaHang: { goiDs: () => [], tinhThem() {}, tinhTuCong() {}, khiDoiGoi() {}, khiHoan() {} } });
  const the = () => qq('SELECT chip, typeof(chip) k FROM nr_the ORDER BY seri').all().map(x => [x.chip, x.k]), khoaBang = () => assert.throws(() => db.exec('UPDATE nr_the SET chip = 1'), /chi them/), DUNG = [[15, 'integer'], [15, 'integer'], [15, 'integer']];
  nr(); nr(); assert.deepEqual(the(), DUNG, 'thẻ cũ được chốt theo 1.000 đ/chip'); khoaBang();
  // Ban truoc da chot so le: the chua dung tu chua, the da dung giu nguyen
  const { sql } = qq("SELECT sql FROM sqlite_master WHERE name = 'nr_the_upd'").get(); db.exec('DROP TRIGGER nr_the_upd; UPDATE nr_the SET chip = 18.5 WHERE seri = 2; UPDATE nr_the SET chip = 15.5 WHERE seri = 1; UPDATE nr_the SET chip = 0.5 WHERE seri = 3'); db.exec(sql);
  nr(); assert.deepEqual(the(), [[15.5, 'real'], [18, 'integer'], [1, 'integer']]); khoaBang();
});

test('thẻ mới: bảng chỉ nhận số chip nguyên; tỉ giá lẻ thì chip nạp, chip thẻ và ví đều nguyên', async t => {
  const m = await mo(t), p = await m.nguoi('ti_gia_le'), q = await m.quan(); await q.cau({ dongNap: 1234 }); const them = chip => m.app.q("INSERT INTO nr_the(ma, tien, at, ai, chip) VALUES(?, 100, 0, 'x', ?)").run('X' + chip, chip);
  for (const x of [18517.5, 0, -1, 'abc']) assert.throws(() => them(x), /CHECK/, String(x));
  const ds = (await q.lam('the', { tien: 12340, n: 1 })).j.ds; await p.post('nr/the', { uid: p.id, ma: ds[0] }); assert.equal(p.chip(), 10); await p.nap(150); assert.equal(p.chip(), 160); assert.equal((await p.rut(100)).status, 200); await m.khop(q);
  for (const b of ['nr_the', 'nr_gd', 'nr_xl', 'nr_rut']) assert.equal(m.app.q(`SELECT COUNT(*) n FROM ${b} WHERE typeof(chip) <> 'integer' OR typeof(tien) <> 'integer'`).get().n, 0, b);
});

test('hạ tỉ giá rút: giao dịch nạp chưa xử lý đã chốt tỉ giá cao thì chặn; xử lý xong hoặc không hạ thì lưu được', async t => {
  const m = await mo(t), p = await m.nguoi('cho_cong'), q = await m.quan(), cao = { dongNap: 500, dongRut: 500 }; await q.cau({ tuDong: false, ...cao }); const { le } = await p.lap(20); await p.chuyenMa(le); const gd = (await q.xem()).gd[0];
  let r = await q.cau({ tuDong: false, dongNap: 500, dongRut: 400 }); assert.equal(r.status, 200);
  r = await q.cau({ tuDong: false, dongNap: 500, dongRut: 600 }); assert.equal(r.status, 400, 'đồng rút cao hơn đồng nạp thì chặn');
  assert.equal((await q.lam('tuchoi', { gd: gd.id })).status, 200); assert.equal((await q.cau({ dongNap: 1000, dongRut: 1000 })).status, 200);
  assert.match(doc('qt-naprut.js'), /không tính chip đã ở trong ví/);
});

test('cộng tay nạp, duyệt rút và thẻ đếm theo cửa sổ 24 giờ và theo người nhận, chung với lệnh chỉnh số dư của mọi quản trị', async t => {
  const m = await mo(t, true, { limits: { register: 1e5, canDuyet: 30000 } }), p = await m.nguoi('khach_lon'), o = await m.nguoi('khach_kia'), a = await m.quan('chu_mot'), b = await m.quan('chu_hai'), c = await m.quan('chu_ba');
  const moi = async (ten, tien) => { await p.chuyen('sai_ten', tien); const g = (await a.xem()).gd[0].id; await a.lam('gan', { gd: g, ten }); return g; }, chinh = (ai, id, so) => ai.post('admin/qt/chinh', { id, viec: 'cong', dv: 'chip', so, reason: 'thử nghiệm', key: khoa() });
  const lui = gio => m.app.q('UPDATE pt_tu SET luc = luc - ?').run(gio * 36e5);
  // a chinh so du, b cong nap tay cho cung nguoi: tung nguoi duoi muc, gop lai thi phai duyet; nguoi nhan khac thi khong
  assert.equal((await chinh(a, p.id, 20000)).status, 200); const g = await moi('khach_lon', 10000000), kia = await moi('khach_kia', 10000000);
  let r = await b.lam('cong', { gd: g, pid: p.id }); assert.equal(r.status, 409, r.chu); assert.match((await c.get('admin/pt')).j.cho[0].mota, /người xin 10\.000, người nhận 30\.000 \(có phần của chu_mot\)/);
  assert.equal((await b.lam('cong', { gd: kia, pid: o.id })).status, 200); lui(23); assert.equal((await b.lam('cong', { gd: g, pid: p.id })).status, 409, 'qua nửa đêm vẫn tính'); lui(1.01); assert.equal((await b.lam('cong', { gd: g, pid: p.id })).status, 200); assert.equal(p.chip(), 30000);
  // Duyet rut cung dem theo nguoi nhan; the dem chung moi Chu
  const rut = (await p.rut(20000)).j.id; assert.equal((await c.lam('rut', { id: rut, duyet: true })).status, 409);
  lui(25); assert.equal((await a.lam('the', { tien: 200000, n: 1 })).status, 200); r = await b.lam('the', { tien: 10000000, n: 3 }); assert.equal(r.status, 409); assert.match((await c.get('admin/pt')).j.cho.find(x => x.id === r.j.choDuyet).mota, /mọi thẻ cào giả lập 30\.200 \(có phần của chu_mot\)/);
  await m.khop(a);
});

test('liên kết trang nạp, rút ở quản trị khai đúng các vai đọc được trang', async t => {
  const m = await mo(t), q = await m.quan(), vai = (await q.raw('admin.html')).chu.match(/href="qt-naprut\.html" data-vai="([a-z ]+)"/)[1].split(' ');
  for (const v of ['hotro', 'ketoan', 'quanly']) { const c = await m.quan('nv_' + v, v); assert.equal((await c.get('admin/nr')).status === 200, vai.includes(v), v); assert.equal((await c.get('admin/me')).j.lienKet.includes('qt-naprut.html'), vai.includes(v), v); } // trang an lien ket theo lienKet
});

test('bàn VIP với phần của cloud: cam kết băm chỉ cho người vào được bàn, biên lai mở được; canh sổ không ngừng nhầm vì nạp, rút giả lập', async t => {
  const m = await mo(t, true, { canSoi: true, live: { mucBan: {}, nhip: { dat: 400, khoa: 20, xem: 20, dien: 0, gom: 5 } } }), p = await m.nguoi('khach_vip'), r = await m.nguoi('khach_thuong'), q = await m.quan(), ver = () => m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver;
  await q.cau({ vip: { dong: 1000, bac: 2000, vang: 3000, kimcuong: 4000 } }); await p.nap(1500); const rut = (await p.rut(100)).j.id; await p.huy(rut); await q.lam('rut', { id: (await p.rut(100)).j.id, duyet: true });
  assert.equal((await r.get('congbang/live?ban=longho-vip')).status, 403); await p.post('live/nap', { uid: p.id, ver: ver(), so: 1000 });
  const dat = await layBan(t, m, p, 'longho-vip'), k = (await p.get('congbang/live?ban=longho-vip')).j; assert.match(k.camKet, /^[0-9a-f]{64}$/); const x = await dat(100); assert.equal(x.status, 200, x.chu);
  const mot = async () => (await p.get('bienlai/mot?van=live:longho-vip:' + k.van)).j; let v; for (let i = 0; i < 200 && !(v = await mot())?.congBang?.hat; i++) await new Promise(x => setTimeout(x, 10));
  assert.equal(v.congBang.camKet, k.camKet); assert.equal(crypto.createHash('sha256').update(v.congBang.hat).digest('hex'), k.camKet); assert.deepEqual([v.tro, v.dat, v.khop], ['longho', 100, true]);
  assert.ok((await p.get('bienlai')).j.ds.some(d => d.van === v.van)); assert.equal((await q.get('admin/dungcuoc')).j.dung, null); await m.khop(q);
});

test('tự cộng không né được người thứ hai: dồn trong ngày theo người nhận tới ngưỡng thì vào hàng xem tay; trần tỉ giá nạp', async t => {
  // Nguong 15.000 chip (canDuyet). Tran ngay 20 trieu d = 20.000 chip nen moi nguoi nap it lan, khong dung 10.000 chip moi lan
  const m = await mo(t, true, { limits: { register: 1e5, canDuyet: 15000 } }), p = await m.nguoi('nhan_lon'), k = await m.nguoi('nguoi_khac'), q = await m.quan(), b = await m.quan('chu_hai'), dau = async () => (await q.xem()).gd[0];
  await p.nap(10000); await k.nap(5000); await k.nap(5000); assert.equal((await dau()).tt, 'cong'); assert.equal(p.chip(), 10000); assert.equal(k.chip(), 10000);
  await k.nap(5000); let g = await dau(); assert.equal(g.vi, 'lon', 'dồn theo người nhận vượt ngưỡng thì vào xem tay'); assert.equal(k.chip(), 10000);
  const r = await q.lam('cong', { gd: g.id, pid: k.id }); assert.equal(r.status, 409); assert.equal((await b.post('admin/pt/duyet', { id: r.j.choDuyet, ok: true })).status, 200); assert.equal(k.chip(), 15000);
  // The da qua luat luc tao: khong bi dem, khong lam day muc tu cong. Sang ngay sau thi tinh lai
  const the = (await q.lam('the', { tien: 20000, n: 1 })).j.ds[0]; assert.equal((await p.post('nr/the', { uid: p.id, ma: the })).status, 200); assert.equal(p.chip(), 10020);
  m.app.q('DROP TRIGGER nr_xl_upd').run(); m.app.q('UPDATE nr_xl SET at = at - 23 * 36e5').run(); await p.nap(6000); assert.equal((await dau()).vi, 'lon', 'chưa đủ 24 giờ, kể cả qua nửa đêm'); m.app.q('UPDATE nr_xl SET at = at - 36e5 - 1000').run(); await p.nap(200); assert.equal((await dau()).tt, 'cong'); assert.equal(p.chip(), 10220); await m.khop(q);
  const z = await mo(t), c = await z.quan(); assert.equal((await c.cau({ dongNap: 100, dongRut: 100, toiThieu: 100, muc: [1] })).status, 200); await z.khop(c);
});

test('cửa hàng: mua gói đếm chung với nạp tự cộng, tới ngưỡng thì thành đơn chờ, giao tay phải có người thứ hai', async t => {
  const { GOI } = require('../cuahang.js'), m = await mo(t, true, { limits: { register: 1e5, canDuyet: 10000 } }), p = await m.nguoi('mua_to'), q = await m.quan(), b = await m.quan('chu_hai'), mua = (x, goi, k = khoa()) => x.post('ch/mua', { uid: x.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(x.id).ver, goi, key: k, lan2: true });
  const dat = chip => q.post('admin/ch/goi', { goi: GOI.map((g, i) => i ? g : { ...g, chip, gia: chip * 1000 }) }), nho = GOI[0].id, giao = (ai, don, duyet = true) => ai.post('admin/ch/cho', { don, duyet, reason: 'thử nghiệm' });
  assert.equal((await q.post('admin/nr/dkc', { ...require('../dkcuoc.js').CAU, rutTuan: 0, rutThang: 0, reason: 'thử nghiệm' })).status, 200);
  assert.equal((await q.cau({ dongRut: 1000, rutMin: 100, rutNgay: 1e9 })).status, 200); assert.equal((await dat(10000)).status, 200);
  const k = khoa(), r = (await mua(p, nho, k)).j; assert.deepEqual([r.tt, r.lon, p.chip()], ['cho', true, 0]); assert.deepEqual([(await mua(p, nho, k)).j.don, (await mua(p, nho)).j.tt, p.chip()], [r.don, 'cho', 0]); assert.equal((await p.get('ch')).j.daMua.ngay, 2 * 10000000, 'đơn chờ vẫn tính trần');
  const x = await giao(q, r.don); assert.equal(x.status, 409); assert.equal(p.chip(), 0); assert.equal((await q.post('admin/pt/duyet', { id: x.j.choDuyet, ok: true })).status, 403); assert.equal((await b.post('admin/pt/duyet', { id: x.j.choDuyet, ok: true })).status, 200); assert.equal(p.chip(), 10000);
  // Chia nho, va dem chung hai chieu voi nap
  await dat(4000); const c = await m.nguoi('chia_nho'); for (let i = 0; i < 2; i++) assert.equal((await mua(c, nho)).j.tt, 'ok'); assert.deepEqual([(await mua(c, nho)).j.tt, c.chip()], ['cho', 8000]);
  await q.cau({ dongNap: 500, dongRut: 500, rutMin: 100, rutNgay: 1e9 }); await c.nap(1000); assert.equal(c.chip(), 9000, '8.000 mua + 1.000 nạp, dưới ngưỡng 10.000 thì tự vào ví'); await c.nap(1000); assert.equal((await q.xem()).gd[0].vi, 'lon', 'nạp thứ hai đẩy tổng hai chiều tới 10.000: vào xem tay'); assert.equal(c.chip(), 9000);
  const n = await m.nguoi('nap_truoc'); await n.nap(20); await n.nap(20); assert.equal(n.chip(), 40); // 20 chip = 10.000 đ là mức tối thiểu await m.khop(q);
});

test('ngưỡng người thứ hai: phần tự vào ví và phần quản trị cộng tính chung ở cả hai chiều, không đếm trùng; rút không cộng dồn với chính số vừa nạp', async t => {
  const { GOI } = require('../cuahang.js'), m = await mo(t, true, { limits: { register: 1e5, canDuyet: 30000 } }), q = await m.quan(), b = await m.quan('chu_hai'), dau = async () => (await q.xem()).gd[0], mua = (x, k = 'ok') => x.post('ch/mua', { uid: x.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(x.id).ver, goi: 'nho', key: khoa(), kichban: k, lan2: true });
  const chinh = (id, amount) => q.post('admin/player/adjust', { id, field: 'chip', amount, reason: 'thử nghiệm' }), giao = don => q.post('admin/ch/cho', { don, duyet: true, reason: 'thử nghiệm' }), duyet = id => b.post('admin/pt/duyet', { id, ok: true });
  const moi = () => m.app.q('UPDATE pt_tu SET ai = ai || id').run(); // muc theo nguoi lam tinh rieng: tach ra de chi do muc theo nguoi nhan
  // Goi nho = 10.000 chip (10 trieu d) de cac con so phia duoi khop: 10.000 tu mua + 10.000 nap + 20.000 cong tay
  await q.post('admin/ch/goi', { goi: GOI.map(g => g.id === 'nho' ? { ...g, chip: 10000, gia: 10000000 } : g) });
  // Tu nap roi quan tri cong: 20.000 + 9.999 qua, them 1 la cham
  const a = await m.nguoi('nap_roi_cong'); await a.nap(20000); assert.equal((await chinh(a.id, 9999)).status, 200); let r = await chinh(a.id, 1); assert.equal(r.status, 409); assert.match((await b.get('admin/pt')).j.cho[0].mota, /người nhận 30\.000 \(có 20\.000 tự vào ví\)/); assert.equal(a.chip(), 29999);
  // Tu mua goi roi quan tri cong
  moi(); const g = await m.nguoi('mua_roi_cong'); for (let i = 0; i < 2; i++) assert.equal((await mua(g)).j.tt, 'ok'); assert.equal((await chinh(g.id, 10000)).status, 409);
  // Quan tri cong roi tu nap, tu mua
  moi(); const c = await m.nguoi('cong_roi_nap'); assert.equal((await chinh(c.id, 20000)).status, 200); await c.nap(10000); assert.deepEqual([(await dau()).tt, (await dau()).vi, c.chip()], ['xem', 'lon', 20000]); const don = (await mua(c)).j; assert.deepEqual([don.tt, don.lon, c.chip()], ['cho', true, 20000]);
  // Chu tu giao thu dang bi giu vi lon: phai co nguoi thu hai; duyet xong khong tinh vao muc nua
  moi(); for (const x of [await giao(don.don), await q.lam('cong', { gd: (await dau()).id, pid: c.id })]) { assert.equal(x.status, 409, x.chu); assert.equal((await duyet(x.j.choDuyet)).status, 200); } assert.equal(c.chip(), 40000); assert.equal((await chinh(c.id, 9999)).status, 200); assert.equal((await chinh(c.id, 1)).status, 409);
  // Don cho giao tay chi dem mot lan: 10.000 tu mua + 10.000 giao tay = 20.000, con 9.999
  moi(); const e = await m.nguoi('khong_trung'); assert.equal((await mua(e)).j.tt, 'ok'); const d2 = (await mua(e, 'cho')).j.don; assert.equal((await giao(d2)).status, 200); moi(); assert.equal((await chinh(e.id, 9999)).status, 200); moi(); assert.equal((await chinh(e.id, 1)).status, 409);
  // Nap 19.900 roi rut 19.900 (tran ngay 20 trieu d): van la 19.900 chip do, khong thanh 39.800
  moi(); const f = await m.nguoi('nap_roi_rut'); await f.nap(19900); assert.equal((await q.lam('rut', { id: (await f.rut(19900)).j.id, duyet: true })).status, 200); moi(); assert.equal((await chinh(f.id, 10000)).status, 200); await f.nap(100); assert.equal((await dau()).vi, 'lon');
  await m.khop(q);
});

test('nạp cho tài khoản đã tự xóa rồi bị mở khóa: không tự cộng, không cộng tay được', async t => {
  const m = await mo(t), p = await m.nguoi('se_xoa'), k = await m.nguoi('nguoi_gui'), q = await m.quan(); assert.equal((await p.post('xoataikhoan', { uid: p.id, pass: MK })).status, 200);
  assert.equal((await q.post('admin/player/lock', { id: p.id, locked: false, reason: 'mở nhầm' })).status, 200); const ten = m.app.q('SELECT name FROM players WHERE id = ?').get(p.id).name; assert.equal(ten, `da_xoa_${p.id}`);
  await k.chuyen(ten, 10000); const g = (await q.xem()).gd[0]; assert.deepEqual([g.tt, g.vi, p.chip()], ['xem', 'ten', 0]); const r = await q.lam('cong', { gd: g.id, pid: p.id }); assert.equal(r.status, 400); assert.match(r.j.error, /đã bị xóa/); assert.equal(p.chip(), 0); assert.equal((await q.lam('tuchoi', { gd: g.id })).status, 200); await m.khop(q);
});

test('hạ tỉ giá rút: đơn cửa hàng đang chờ đã chốt giá tốt thì chặn; hủy đơn rồi mới hạ được', async t => {
  const { GOI } = require('../cuahang.js'), m = await mo(t), p = await m.nguoi('don_cho'), q = await m.quan(), goi = g => q.post('admin/ch/goi', { goi: g }), to = gia => [{ id: 'to', ten: 'To', gia, chip: 9000, bat: true }];
  assert.equal((await q.cau({ dongRut: 900 })).status, 200); assert.equal((await goi(to(8100000))).status, 200, 'gói 900 đ/chip, rút 900 đ/chip không lời');
  const don = (await p.post('ch/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi: 'to', key: khoa(), kichban: 'cho', lan2: true })).j.don;
  assert.equal((await goi(to(9000000))).status, 200, 'đổi gói lên 1.000 đ/chip thì không lời, được phép');
  const r = await q.cau({ dongRut: 1000 }); assert.equal(r.status, 400); assert.match(r.j.error, /chưa xử lý đã chốt 900 đ cho 1 chip/);
  assert.equal((await q.post('admin/ch/cho', { don, duyet: false, reason: 'thử nghiệm' })).status, 200); assert.equal((await q.cau({ dongRut: 1000 })).status, 200);
});

test('mất hạng VIP giữa chừng: ván sau bị mời ra khỏi bàn riêng, không nhận sự kiện nữa; người còn hạng và bàn thường không bị', async t => {
  const m = await mo(t, true, { live: { mucBan: {}, nhip: { dat: 150, khoa: 20, xem: 20, dien: 0, gom: 5 } } }), p = await m.nguoi('khach_vip'), r = await m.nguoi('khach_lon'), q = await m.quan(), vip = x => q.cau({ vip: x });
  await vip({ dong: 1000, bac: 2000, vang: 3000, kimcuong: 4000 }); await p.nap(300); await r.nap(2000);
  const nghe = async (x, ban) => { const ac = new AbortController(), s = await fetch(`${x.o}/api/live/nghe?ban=${ban}`, { headers: { cookie: x.ck() }, signal: ac.signal }), o = { st: s.status, chu: '', het: false }; t.after(() => ac.abort()); (async () => { try { for await (const b of s.body) o.chu += Buffer.from(b); o.het = true; } catch {} })(); return o; };
  const a = await nghe(p, 'longho-vip'), b = await nghe(r, 'longho-vip'), c = await nghe(p, 'longho'), doi = async f => { for (let i = 0; i < 300 && !f(); i++) await new Promise(x => setTimeout(x, 10)); return f(); }; assert.deepEqual([a.st, b.st, c.st], [200, 200, 200]); assert.ok(await doi(() => /event:van/.test(a.chu)));
  assert.equal((await vip({ dong: 1000, bac: 2000, vang: 1500000, kimcuong: 40000000 })).status, 200); assert.ok(await doi(() => a.het), 'phải đóng kết nối'); assert.match(a.chu, /event:het/);
  const dem = x => (x.chu.match(/event:van/g) || []).length, [n, nb, nc] = [a, b, c].map(dem); assert.ok(await doi(() => dem(b) > nb && dem(c) > nc)); assert.deepEqual([dem(a), b.het, c.het], [n, false, false]); assert.equal(m.app.casino.ban['longho-vip'].ngoi.has(p.id), false);
});

test('giao dịch chờ có chip lẻ từ thẻ cũ: cộng tay làm tròn xuống ở cả sổ xử lý lẫn ví', async t => {
  const m = await mo(t), p = await m.nguoi('the_le'), q = await m.quan(); await q.cau({ tuDong: false, dongNap: 1000 }); const { le } = await p.lap(15); await p.chuyenMa(le);
  m.app.q('DROP TRIGGER nr_gd_upd').run(); m.app.q('UPDATE nr_gd SET chip = 18.5').run(); const g = (await q.xem()).gd[0]; assert.equal(g.chip, 18);
  const r = await q.lam('cong', { gd: g.id, pid: p.id }); assert.deepEqual([r.status, r.j.chip, p.chip()], [200, 18, 18]); assert.deepEqual({ ...m.app.q('SELECT chip, typeof(chip) k FROM nr_xl').get() }, { chip: 18, k: 'integer' }); await m.khop(q);
});

test('khớp với phần mới: DEV không gửi cảnh báo ra ngoài, Hỗ trợ và Quản lý không duyệt đặt lại mật khẩu, đối chiếu nền khớp, gói tĩnh không có nạp rút', async t => {
  const gui = [], m = await mo(t, true, { guiNgoai: (...a) => gui.push(a), limits: { register: 1e5, canDuyet: 15000 } }), p = await m.nguoi('khach_moi'), q = await m.quan(), ht = await m.quan('nv_hotro', 'hotro'), ql = await m.quan('nv_quanly', 'quanly');
  await p.nap(10000); await p.nap(10000); const g = (await q.xem()).gd[0]; assert.equal(g.vi, 'lon'); await ql.lam('cong', { gd: g.id, pid: p.id }); const r = await ql.lam('the', { tien: 10000000, n: 2 }); assert.equal(r.status, 403); assert.ok((await q.lam('the', { tien: 10000000, n: 2 })).j.choDuyet); // chuyen theo ten chi vao xem tay: phai nap theo ma lenh
  await new Promise(x => setTimeout(x, 20)); assert.ok(m.app.q("SELECT 1 FROM canh_bao WHERE khoa LIKE '%cho_duyet%'").get(), 'vẫn báo trong máy'); assert.deepEqual(gui, []);
  for (const ai of [ht, ql]) assert.equal((await ai.post('admin/kp/xu', { id: 1, duyet: true, reason: 'thử nghiệm' })).status, 403);
  const id = (await p.rut(100)).j.id; await p.huy(id); const s = (await q.get('admin/socai')).j; assert.deepEqual([s.lech, s.dut, s.khongRo], [[], [], []]); assert.ok(s.lyDo.some(x => x.lydo === 'rutgia') && s.lyDo.some(x => x.lydo === 'napgia')); await m.khop(q);
  const ra = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'nr-tinh-')), 'goi'); xoaSau(t, path.dirname(ra)); const { ds } = require('../tools/dong-goi-tinh.js').dongGoi(ra); assert.deepEqual(ds.filter(f => /naprut|nganhang|banvip|cuahang/.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html)$/.test(f) && !/goi-anh|^g\/ngu/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /naprut|api\/nr|napgia|longho-vip/, f);
});

test('tài khoản đã xóa rồi bị mở khóa nhầm: nội dung chuyển khoản cũ vẫn bị che', async t => {
  const m = await mo(t), p = await m.nguoi('se_xoa_ck'), q = await m.quan(); await p.chuyen('Nguyễn Văn Bí Mật'); await p.chuyen('sai chính tả'); await q.lam('gan', { gd: (await q.xem()).gd[0].id, ten: p.ten }); await q.lam('tuchoi', { gd: (await q.xem()).gd[0].id });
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
  const ds = []; for (let i = 0; i < 4; i++) { const r = await goi('', 'register', { name: `chet_${i}`, pass: MK, w: blank() }); assert.equal(r.st, 200); const id = r.j.user.id; await goi(r.ck, 'ch/tuoi', { du18: true }); ds.push({ id, ten: `chet_${i}`, ck: r.ck, nap: Array.from({ length: 15 }, khoa), rut: [] }); }
  let xong = 0; const chet = new Promise(r => con.on('exit', r));
  // Moi lenh nap: lap lenh roi chuyen theo ma; lenh cung khoa gui lai thi khong cong them
  const chay = ds.flatMap(p => [
    ...p.nap.map(async key => { const r = await goi(p.ck, 'nr/nap', { uid: p.id, key, nh: 'Ngân hàng Hoa Gió (giả lập)', tien: 1000 }); if (r.st === 200) { const l = (await goi(p.ck, 'nr')).j.lenh.find(x => x.id === r.j.id); if (l) await goi(p.ck, 'nr/chuyen', { uid: p.id, key: khoa(), tk: l.tk, tien: l.tien, nd: l.ma }); } if (++xong === 25) con.kill('SIGKILL'); }),
    (async () => { for (;;) { const s = (await goi(p.ck, 'nr')).j; if (s.chip < 10) continue; const key = khoa(); p.rut.push(key); const r = await goi(p.ck, 'nr/rut', { uid: p.id, ver: s.ver, key, chip: 10, nh: 0 }); if (r.st === 200 && p.rut.length % 2) await goi(p.ck, 'nr/rut/huy', { uid: p.id, id: r.j.id }); } })(),
  ]);
  await Promise.allSettled(chay); await chet;
  const app = taoDev({ live: { mucBan: {} }, dir, limits: { register: 1e5 } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(() => app.close());
  const o = `http://127.0.0.1:${app.server.address().port}`, gui = async (p, d, b) => { const r = await fetch(`${o}/api/${d}`, { method: 'POST', headers: { cookie: p.ck, origin: o, 'content-type': 'application/json' }, body: JSON.stringify({ uid: p.id, ...b }) }); return { st: r.status, j: await r.json() }; };
  const so = p => ({ chip: JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(p.id).w).chip, nap: app.q("SELECT TOTAL(chip) n FROM nr_xl WHERE pid = ? AND kq = 'cong'").get(p.id).n, giu: app.q("SELECT TOTAL(chip) n FROM nr_rut r WHERE pid = ? AND NOT EXISTS (SELECT 1 FROM nr_rut_xl x WHERE x.rut = r.id AND x.kq <> 'duyet')").get(p.id).n });
  const khop = () => { const d = app.soCai.doiChieu(); assert.deepEqual([d.lech, d.dut, d.khongRo], [[], [], []]); for (const p of ds) { const s = so(p); assert.equal(s.chip, s.nap - s.giu, p.ten); } };
  assert.equal(app.q('SELECT COUNT(*) n FROM nr_gd g WHERE NOT EXISTS (SELECT 1 FROM nr_xl x WHERE x.gd = g.id)').get().n, 0, 'nhận và cộng là một giao dịch'); khop();
  // Gui lai moi lenh chuyen da biet ma, cung khoa: khong cong them
  for (const p of ds) { const le = app.q('SELECT tk, tien, ma FROM nr_lenh WHERE pid = ?').all(p.id); for (const l of le) { const x = await gui(p, 'nr/chuyen', { key: khoa(), tk: l.tk, tien: l.tien, nd: l.ma }); assert.ok(x.st === 200 || x.st === 409); } }
  khop();
});

test('trang quản trị: tạo thẻ gửi tỉ giá đang hiện trên màn hình, không phải tỉ giá vừa tự cập nhật ngầm, nên máy chủ từ chối khi tỉ giá đã đổi', async () => {
  const D = { cau: structuredClone(NR.CAU), hang: NR.HANG, tran: { ngay: 2000 }, quyen: { cs: true, ql: true, chu: true }, dem: {}, doiSoat: {}, tk: [], the: [], vip: [], nv: [], gd: [], rut: [], lenh: [], dk: require('../dkcuoc.js').CAU, dkLoai: require('../dkcuoc.js').LOAI, ttTen: NR.TT, ttRut: NR.TTR, viTen: NR.VI };
  const o = {}, el = id => o[id] ??= { elements: {} }, gui = [], nut = { dataset: { tab: 'cai' } }; let hen; const cho = () => new Promise(r => setTimeout(r, 5));
  const c = vm.createContext({ Date, URLSearchParams, location: { pathname: '/qt-naprut.html' }, addEventListener() {}, setInterval: f => { hen = f; }, document: { hidden: false, getElementById: id => ['loc', 'ds', 'tuDong'].includes(id) ? null : el(id), querySelectorAll: s => s === '[data-tab]' ? [nut] : [] },
    fetch: async (u, b) => { if (b.body) gui.push([u, JSON.parse(b.body)]); return { ok: true, status: 200, json: async () => b.body ? { ds: [] } : structuredClone(D) }; } });
  vm.runInContext(doc('vanhanh-chung.js') + '\n' + doc('qt-naprut.js'), c); await cho(); nut.onclick(); await cho(); assert.match(o.trang.innerHTML, /name="dongNap" value="1000"/);
  D.cau.dongNap = 500; D.cau.dongRut = 500; hen(); await cho(); assert.match(o.trang.innerHTML, /name="dongNap" value="1000"/, 'ô đang hiện không bị thay');
  o.bao.scrollIntoView = () => {}; o.the.onsubmit({ preventDefault() {}, target: { elements: { tien: { value: '5000' }, n: { value: '2' } } } }); await cho(); assert.deepEqual(gui, [['/api/admin/nr/the', { dongNap: 1000, tien: 5000, n: 2 }]]);
});

test('tự hủy lệnh rút không chép tên người chơi vào sổ chỉ ghi thêm; dòng cũ giữ nguyên (chủ dự án chốt 25/12)', async t => {
  const m = await mo(t), p = await m.nguoi('ten_rieng'), q = await m.quan(), xl = app => app.q('SELECT ai, kq FROM nr_rut_xl ORDER BY rut').all().map(x => ({ ...x })); await p.nap(500);
  await p.huy((await p.rut(200)).j.id); await q.lam('rut', { id: (await p.rut(200)).j.id, duyet: false }); const dung = [{ ai: '(người chơi)', kq: 'huy' }, { ai: 'quan_ly', kq: 'tuchoi' }]; assert.deepEqual(xl(m.app), dung);
  assert.equal((await p.post('xoataikhoan', { uid: p.id, pass: MK })).status, 200); assert.doesNotMatch(JSON.stringify((await q.xem()).rut), /ten_rieng/); await m.khop(q);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-ten-')); m.app.db.exec(`VACUUM INTO '${path.join(dir, 'x.db').replace(/'/g, "''")}'`);
  const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(path.join(dir, 'x.db')), qq = s => db.prepare(s); t.after(() => { db.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  db.exec("DROP TRIGGER nr_rut_xl_upd; UPDATE nr_rut_xl SET ai = 'ten_rieng' WHERE kq = 'huy'");
  NR.gan({ store: { db, q: qq, audit() {}, tx: fn => fn() }, admin: fn => ({ fn }), player: (max, fn) => ({ fn }), qt: { tenTro: {} }, cuaHang: { goiDs: () => [], tinhThem() {}, tinhTuCong() {}, khiDoiGoi() {}, khiHoan() {} } });
  assert.equal(xl({ q: qq })[0].ai, 'ten_rieng'); assert.throws(() => db.exec("UPDATE nr_rut_xl SET ai = 'x'"), /chi them/);
});

// Trang chay trong hop gia: gui: cac lenh da gui, dang bi giu lai toi khi goi tha()
const hopTrang = (tep, D, nutDau = []) => {
  const o = {}, nut = { disabled: false }, el = id => o[id] ??= { elements: {}, scrollIntoView() {}, querySelector: () => nut }, gui = []; let hen, tha = () => {};
  const c = vm.createContext({ Date, URLSearchParams, crypto, confirm: () => true, location: { pathname: '/' }, addEventListener() {}, setInterval: f => { hen = f; }, document: { hidden: false, activeElement: null, getElementById: id => ['the', 'xmSo', 'xmMa', 'kmNap', 'kmDo', 'loc', 'tuDong'].includes(id) && !(tep === 'qt-naprut.js' && id === 'the') || (tep === 'naprut-web.js' && id === 'nap') ? null : el(id), querySelectorAll: s => s === '#trang button' ? [nut, ...nutDau] : s === '[data-tab]' ? o.tab ?? [] : [] },
    fetch: async (u, b) => { if (b.body) { gui.push([u, JSON.parse(b.body)]); if (await new Promise(r => { tha = r; })) return { ok: false, status: 400, json: async () => ({ error: 'Lỗi thử' }) }; } return { ok: true, status: 200, json: async () => b.body ? { ds: [], trung: false } : structuredClone(D) }; } });
  o.tab = [{ dataset: { tab: tep === 'qt-naprut.js' ? 'cai' : 'rut' } }]; vm.runInContext(doc('vanhanh-chung.js') + '\n' + doc(tep), c);
  return { o, nut, gui, nhip: () => hen(), tha: loi => tha(loi), cho: () => new Promise(r => setTimeout(r, 5)) };
};
test('trang quản trị: bấm Tạo thẻ hai lần liền chỉ gửi một lệnh, xong thì tạo tiếp được', async () => {
  const h = hopTrang('qt-naprut.js', { cau: structuredClone(NR.CAU), hang: NR.HANG, tran: { ngay: 2000 }, quyen: { cs: true, ql: true, chu: true }, dem: {}, doiSoat: {}, tk: [], the: [], vip: [], nv: [], gd: [], rut: [], lenh: [], dk: require('../dkcuoc.js').CAU, dkLoai: require('../dkcuoc.js').LOAI, ttTen: NR.TT, ttRut: NR.TTR, viTen: NR.VI });
  await h.cho(); h.o.tab[0].onclick(); await h.cho(); const bam = () => h.o.the.onsubmit({ preventDefault() {}, target: { elements: { tien: { value: '5000' }, n: { value: '2' } } } });
  bam(); bam(); await h.cho(); assert.equal(h.gui.length, 1); h.tha(); await h.cho(); bam(); await h.cho(); assert.equal(h.gui.length, 2); h.tha();
});
test('trang người chơi: đang gửi lệnh rút mà trang tự cập nhật thì nút vẫn khóa; lỗi thì không mở nút vốn đang khóa', async () => {
  const D = { ten: 'a', uid: 1, ver: 1, chip: 50000, tuoi: true, gd: [], lenh: [], nh: [], rut: [], tk: [], nhan: [], hang: [], vip: null, daMua: { ngay: 0, thang: 0 }, han: { ngay: 2000, thang: 10000 }, muc: { ...NR.CAU, ds: NR.CAU.muc, rutDa: 0 }, dk: { con: 0 }, km: null };
  const khoaSan = { disabled: true }, h = hopTrang('naprut-web.js', D, [khoaSan]); await h.cho(); h.o.tab[0].onclick(); h.o.rut.onsubmit({ preventDefault() {}, target: { elements: { chip: { value: '10000' }, nh: { value: '0' } } } }); await h.cho();
  assert.equal(h.gui.length, 1); assert.equal(h.nut.disabled, true); D.chip = 40000; h.nhip(); await h.cho(); assert.equal(h.nut.disabled, true, 'nút Gửi lệnh rút bị mở lại giữa chừng');
  h.tha(true); await h.cho(); assert.equal(h.o.bao.textContent, 'Lỗi thử'); assert.deepEqual([h.nut.disabled, khoaSan.disabled], [false, true]);
});

test('tiếng Anh: mọi câu người chơi gặp đều dịch được', () => {
  const c = { localStorage: { getItem: () => 'vi' }, window: {} }; vm.createContext(c); vm.runInContext(doc('g/en.js') + '\n' + doc('vanhanh-dich.js') + ';this.enDich = enDich;', c);
  const chu = s => [...s.matchAll(/'([^'\n]*[ăâđêôơưạ-ỹ][^'\n]*)'/gi)].map(x => x[1]).filter(x => !/[<>$]/.test(x)), the = s => [...s.matchAll(/>([^<>${}`]*[ăâđêôơưạ-ỹ][^<>${}`]*)</gi)].map(x => x[1]);
  const thu = [...Object.values(NR.VI), ...Object.values(NR.TT), ...Object.values(NR.TTR), ...NR.HANG.map(x => x.ten), 'Huy hiệu', 'Khung ảnh', 'Hỗ trợ ưu tiên', 'Bàn riêng', 'Nhân viên phụ trách', 'Rút ít nhất 100 chip.', 'Mỗi ngày rút tối đa 20.000 chip.', 'Khi rút, 1.000 đ cho 1 chip.', '(đã ẩn)', 'Tài khoản còn lệnh rút giả lập đang chờ. Hủy lệnh đó trong trang Nạp, rút và VIP rồi xóa.', 'Ví chỉ còn 5 chip.', 'Hôm nay đã rút 0 / 20.000 chip', 'Mỗi lần từ 10.000 đ đến 10.000.000 đ giả lập', '1.000 đ · 10 chip', 'Từ 10.000 đ giả lập', 'Tổng nạp giả lập: 10.000 đ', 'Giữ lại 10.000 chip.', 'Bạn đã tự khóa đặt cược tới 14:05:09 25/12/2026.', 'Vượt giới hạn mỗi ván bạn đã đặt: 250 chip.', 'Vượt giới hạn cược trong ngày bạn đã đặt: 1.000 chip, hôm nay đã cược 900.', 'Bạn đã chơi đủ 10 phút bạn đặt cho hôm nay.',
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
