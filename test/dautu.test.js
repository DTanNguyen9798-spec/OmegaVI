// "Dau tu cung chung toi": tro mo phong bang chip (dautu.js). Chi ban DEV
const { xoaSau } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { MAC_DINH } = require('../dautu.js');
const MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID();

async function mo(t, dev = true, limits = {}, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-'))) {
  const app = (dev ? taoDev : create)({ dir, limits: { register: 1e5, ...limits } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; }; const get = p => g('GET', 'api/' + p), tho = (p, b) => g('POST', 'api/' + p, b);
    // Như trang thật: gửi kèm bản đang thấy (cu). Thử thiếu cu thì dùng tho
    const post = async (p, b) => tho(p, (p === 'admin/dt/cau' || p === 'admin/dt/goi') && !(b && 'cu' in b) ? { ...b, cu: (await get('admin/dt')).j?.dau } : b);
    return { raw: p => g('GET', p), get, post, tho }; };
  const nguoi = async (ten, chip) => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: { ...blank(), chip } }); assert.equal(r.status, 200, r.chu);
    if (dev) assert.equal((await c.post('dev/chip', { viec: 'set', pid: r.j.user.id, loai: 'chip', so: chip, key: khoa() })).status, 200); // Dev: đăng ký không mang chip khách
    const id = r.j.user.id, ver = () => app.q('SELECT ver FROM players WHERE id = ?').get(id).ver;
    return Object.assign(c, { id, chip: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip, mua: async (goi, key = khoa()) => { const dau = (await c.get('dt')).j?.goi.find(g => g.id === goi)?.dau ?? 'x'; return c.post('dt/mua', { uid: id, ver: ver(), goi, key, dau }); }, nhan: () => c.post('dt/nhan', { uid: id, ver: ver() }) });
  };
  const quan = async (ten = 'quan_ly', vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200); return c; };
  // Lui gio mua de toi han, khong phai cho
  const troi = ms => { app.db.exec('DROP TRIGGER dt_mua_upd'); app.q('UPDATE dt_mua SET at = at - ?').run(ms); app.db.exec("CREATE TRIGGER dt_mua_upd BEFORE UPDATE ON dt_mua BEGIN SELECT RAISE(ABORT, 'so chi them'); END"); };
  return { app, khach, nguoi, quan, troi };
}
const NGAY = 864e5;

test('LIVE: không có đường, không có trang, không hiện mục', async t => {
  const m = await mo(t, false), p = await m.nguoi('nguoi_live', 5000);
  for (const u of ['dautu.html', 'qt-dautu.html', 'dautu-web.js', 'dautu-bieudo.js', 'dautu-sanh.js', 'qt-dautu.js', 'dautu.js', 'gioithieu.css']) assert.equal((await p.raw(u)).status, 404, u);
  assert.equal((await p.get('dt')).status, 404); assert.equal((await p.get('dt/nen?tu=0&phut=1&lech=0')).status, 404); assert.equal((await p.post('dt/mua')).status, 404); assert.equal((await p.get('admin/dt')).status, 404);
  assert.ok(!Object.keys(m.app.routes).some(k => /\/dt\b/.test(k)));
  for (const u of ['index.html', 'admin.html']) assert.ok(!/dautu|Đầu tư/.test((await p.raw(u)).chu), u);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'dt!_%' ESCAPE '!'").get().n, 0);
});

test('DEV: mua trừ đúng giá, trả đúng gói từng kỳ, không trả hai lần, không mua trùng', async t => {
  const m = await mo(t), p = await m.nguoi('nha_dau_tu', 10000), q = await m.quan();
  assert.match((await p.raw('index.html')).chu, /dautu-sanh\.js/);
  assert.match((await p.raw('dautu.html')).chu, /Trò mô phỏng bằng chip, không phải đầu tư thật, không đổi ra tiền\./);
  const k = khoa(), mua = await Promise.all([p.mua('mam', k), p.mua('mam', k), p.mua('mam', k)]);
  assert.ok(mua.every(r => r.status === 200 || r.status === 409), mua.map(r => r.status).join());
  assert.equal(p.chip(), 9000); assert.equal(m.app.q('SELECT COUNT(*) n FROM dt_mua').get().n, 1);
  assert.equal((await p.nhan()).status, 400, 'chưa tới hạn');
  m.troi(NGAY + 1000);
  const n = await Promise.all([p.nhan(), p.nhan(), p.nhan()]);
  assert.equal(n.filter(r => r.status === 200).length, 1); assert.equal(p.chip(), 9340);
  m.troi(10 * NGAY);
  assert.equal((await p.nhan()).j.so, 680); assert.equal(p.chip(), 10020); // tong tra 1020, khong hon
  assert.equal((await p.nhan()).status, 400);
  assert.throws(() => m.app.q('DELETE FROM dt_tra').run(), /chi them/);
  const b = (await q.get('admin/dt')).j.baoCao; assert.deepEqual([b.vao, b.daTra, b.conPhaiTra, b.phinh], [1000, 1020, 0, 20]);
  const { tong } = (await q.get('admin/qt/baocao')).j; assert.deepEqual([tong.nguoi.lech, tong.nguoi.lechSo], [0, 0]);
});

test('giới hạn, tạm dừng, đổi gói không đổi hợp đồng cũ, đẩy đồ thị có nhật ký và không đổi mức trả', async t => {
  const m = await mo(t), p = await m.nguoi('nha_dau_tu', 100000), q = await m.quan();
  assert.equal((await p.mua('mam')).status, 200); assert.equal((await p.mua('mam')).status, 200);
  assert.equal((await p.mua('mam')).status, 400, 'tối đa 2');
  assert.equal((await q.post('admin/dt/goi', { id: 'choi', bat: false })).status, 200);
  assert.equal((await p.mua('choi')).status, 400);
  assert.ok(!(await p.get('dt')).j.goi.some(g => g.id === 'choi'));
  const cau = structuredClone(MAC_DINH); cau.goi[0].moiKy = 400; cau.tranNo = 3000;
  assert.equal((await q.post('admin/dt/cau', { cau })).status, 200);
  assert.equal((await p.mua('choi')).status, 400, 'vượt trần còn phải trả');
  const truoc = (await p.get('dt')).j.do.at(-1);
  assert.equal((await q.post('admin/dt/day', { so: 10 })).status, 200);
  assert.ok((await p.get('dt')).j.do.at(-1) > truoc + 5);
  m.troi(3 * NGAY + 1000); assert.equal((await p.nhan()).j.so, 2040, 'hai hợp đồng Mầm theo mức lúc mua');
  for (const a of ['Đẩy đồ thị đầu tư', 'Tạm dừng gói đầu tư', 'Đổi gói đầu tư mô phỏng']) assert.ok(m.app.q('SELECT 1 FROM audit WHERE action = ?').get(a), a);
  for (const x of [{ gia: 0 }, { moiKy: -1 }, { cuoi: 1e6 }, { ky: 0 }]) { const c = structuredClone(MAC_DINH); Object.assign(c.goi[0], x); assert.equal((await q.post('admin/dt/cau', { cau: c })).status, 400, JSON.stringify(x)); }
  for (const so of [0, 100, 1.5]) assert.equal((await q.post('admin/dt/day', { so })).status, 400);
});

test('đường quản trị đầu tư cần đăng nhập quản trị; không đủ chip thì không mua', async t => {
  const m = await mo(t), p = await m.nguoi('ngheo', 100);
  assert.equal((await p.mua('mam')).status, 400); assert.equal(p.chip(), 100);
  for (const [k, r] of Object.entries(m.app.routes).filter(([k]) => k.includes('/admin/dt'))) {
    assert.equal(r.role, 'admin', k); const [g, d] = k.split(' ');
    for (const c of [m.khach(), p]) assert.equal((await (g === 'GET' ? c.get(d.slice(5)) : c.post(d.slice(5)))).status, 401, k);
  }
});

test('tự khóa cược: không mua gói mới, gói đang có vẫn chạy và nhận được; ví sát trần thì chưa trả, không mất kỳ nào', async t => {
  const m = await mo(t), p = await m.nguoi('nha_dau_tu', 10000), k = khoa();
  assert.equal((await p.mua('mam', k)).status, 200);
  assert.equal((await p.post('gioihan/khoa', { uid: p.id, ngay: 1, dongY: true })).status, 200);
  const r = await p.mua('mam'); assert.equal(r.status, 403, r.chu); assert.match(r.j.error, /tự khóa/); assert.equal(p.chip(), 9000);
  assert.equal((await p.mua('mam', k)).j.trung, true, 'gửi lại lệnh đã mua trước lúc khóa vẫn nhận câu trả lời cũ');
  m.troi(NGAY + 1000); assert.equal((await p.get('dt')).j.hd.length, 1); assert.equal((await p.nhan()).j.so, 340); assert.equal(p.chip(), 9340);
  const dat = so => m.app.tx(() => { m.app.lyDo(p.id, 'chip', so - p.chip(), 'dev'); m.app.q("UPDATE players SET w = json_set(w, '$.chip', ?), ver = ver + 1 WHERE id = ?").run(so, p.id); });
  m.troi(NGAY); dat(Number.MAX_SAFE_INTEGER - 5); const day = await p.nhan(); assert.equal(day.status, 400, day.chu); assert.match(day.j.error, /quá lớn/); assert.equal(p.chip(), Number.MAX_SAFE_INTEGER - 5);
  dat(100); assert.equal((await p.nhan()).j.so, 340); assert.equal(p.chip(), 440);
  dat(5000); m.app.q('UPDATE gh SET khoa = 1').run(); assert.equal((await p.mua('mam')).status, 200, 'hết hạn khóa thì mua lại được');
});

// Doi so hop dong va chip that: vi, so cai, va hai bang cua goi phai khop nhau
async function khopSo(m, q, ds, dau) {
  const { tong } = (await q.get('admin/qt/baocao')).j; assert.deepEqual([tong.nguoi.lech, tong.nguoi.lechSo], [0, 0]);
  for (const p of ds) {
    const vao = m.app.q('SELECT TOTAL(gia) n FROM dt_mua WHERE pid = ?').get(p.id).n, tra = m.app.q('SELECT TOTAL(so) n FROM dt_tra WHERE pid = ?').get(p.id).n;
    assert.equal(p.chip(), dau - vao + tra, 'ví = lúc đầu - đã mua + đã nhận');
    assert.equal(m.app.q("SELECT TOTAL(so) n FROM so_cai WHERE pid = ? AND dv = 'chip'").get(p.id).n, p.chip(), 'sổ cái = ví');
    assert.equal(m.app.q("SELECT TOTAL(so) n FROM so_cai WHERE pid = ? AND dv = 'chip' AND lydo = 'dautu'").get(p.id).n, tra - vao);
  }
}

test('chỉ Chủ: Quản lý, Kế toán, Hỗ trợ gọi đường nào của đầu tư và hoa hồng cũng bị 403', async t => {
  const m = await mo(t), chu = await m.quan(), duong = Object.keys(m.app.routes).filter(k => /\/api\/admin\/(dt|gt)(\/|$)/.test(k));
  for (const k of ['GET /api/admin/dt', 'POST /api/admin/dt/cau', 'POST /api/admin/dt/xem', 'POST /api/admin/dt/goi', 'POST /api/admin/gt/cau', 'POST /api/admin/gt/xem']) assert.ok(duong.includes(k), k);
  for (const vai of ['quanly', 'ketoan', 'hotro']) {
    const c = await m.quan('nv_' + vai, vai);
    for (const k of duong) { const [g, d] = k.split(' '); assert.equal((await (g === 'GET' ? c.get(d.slice(5)) : c.post(d.slice(5), { cau: MAC_DINH, id: 'mam', bat: false }))).status, 403, `${vai} ${k}`); }
  }
  assert.equal(m.app.q('SELECT COUNT(*) n FROM dt_cau').get().n, 0, 'không ai đổi được gì');
  assert.equal((await chu.get('admin/dt')).status, 200);
});

test('lãi theo %: làm tròn xuống, chia kỳ không sinh thêm chip, mở ra lưu lại không đổi gì', async t => {
  const m = await mo(t), q = await m.quan(), g0 = { id: 'thu', ten: 'Gói Thử', phut: 1440, toiDa: 1, suat: 5, bat: true };
  const xem = async g => { const r = await q.post('admin/dt/xem', { cau: { bat: true, tranNo: 1e9, goi: [{ ...g0, ...g }] } }); return r.status === 200 ? r.j.goi[0] : r; };
  let ng = 7; const rut = n => (ng = Math.imul(ng, 48271) >>> 0) % n;
  for (let i = 0; i < 150; i++) {
    const gia = 10 + rut(i % 2 ? 1000 : 999991), ky = 1 + rut(365), lai = (rut(1490000) - 490000) / 1e4; // -49% toi 100%
    const g = await xem({ gia, ky, lai }), dung = Number(BigInt(gia) + (() => { const a = BigInt(gia) * BigInt(Math.round(lai * 1e4)), b = 1000000n; return a >= 0n ? a / b : -((-a + b - 1n) / b); })());
    if (g.status === 400) { assert.ok(lai < 0 && dung * 2 < gia, g.chu); continue; } // duoi nua gia do lam tron
    assert.equal(g.tong, dung, `${gia} ${lai}`); assert.equal(g.ky * g.moiKy + g.cuoi, g.tong); assert.ok(g.cuoi >= 0 && g.cuoi < ky);
    assert.equal(g.sinh, 5 * Math.max(0, g.tong - gia));
    const lai2 = await xem({ gia, ky, lai: g.lai, moiKy: g.moiKy }); assert.deepEqual([lai2.tong, lai2.cuoi, lai2.lai], [g.tong, g.cuoi, g.lai], 'gửi lại đúng % đang hiện');
  }
  assert.equal((await xem({ gia: 33, ky: 4, lai: 1 })).tong, 33, 'lãi 0,33 chip thì bằng 0');
  for (const x of [{ lai: 100.01 }, { lai: -51 }, { lai: 1.23456 }, { lai: '5' }, { lai: null }, { lai: 2, moiKy: 400 }, { lai: 1, suat: -1 }, { lai: 1, suat: undefined }, { lai: 1, gia: 9 }, { lai: 1, gia: 1000001 }, { lai: 1, phut: 10080, ky: 60 }, { lai: 50, gia: 1e6, suat: 1e6 }, { moiKy: 100, cuoi: 0 }]) assert.equal((await xem({ gia: 1000, ky: 3, ...x })).status, 400, JSON.stringify(x));
  assert.equal(m.app.q('SELECT COUNT(*) n FROM dt_cau').get().n, 0, 'xem trước không lưu');
});

test('đổi gói: chip có thể sinh thêm tính vào ngưỡng người thứ hai, chia nhỏ không lách, chung mức với sự kiện', async t => {
  const m = await mo(t, true, { canDuyet: 300000 }), a = await m.quan('sep'), b = await m.quan('pho'), p = await m.nguoi('nha_dau_tu', 1e6);
  const goi = (x = {}) => { const c = structuredClone(MAC_DINH); Object.assign(c.goi[0], x); return c; }, dang = async () => (await a.get('admin/dt')).j;
  const luu = async (c, q = a) => q.post('admin/dt/cau', { cau: c, cu: (await dang()).dau }), moiKy = async () => (await dang()).cau.goi[0].moiKy;
  assert.equal((await dang()).sinh, 1000 * (20 + 200 + 1420));
  // Lai Mam 2% -> 32%: them 300 x 1.000 suat = 300.000
  const x = (await a.post('admin/dt/xem', { cau: goi({ moiKy: 440 }) })).j; assert.deepEqual([x.them, x.canDuyet], [300000, true]); assert.match(x.khac.join(), /lãi 2% → 32%/);
  const r = await luu(goi({ moiKy: 440 })); assert.equal(r.status, 409, r.chu); const id = r.j.choDuyet; assert.ok(id); assert.equal(await moiKy(), 340, 'chưa áp dụng');
  assert.equal((await a.post('admin/pt/duyet', { id, ok: true })).status, 403, 'không tự duyệt');
  assert.match((await b.get('admin/pt')).j.cho[0].mota, /300\.000 chip/);
  // Co nguoi mua va nhan trong luc cho: van duyet duoc, tong khong tang
  assert.equal((await p.mua('mam')).status, 200);
  assert.equal((await b.post('admin/pt/duyet', { id, ok: true })).status, 200); assert.equal(await moiKy(), 440);
  // Chia nho: 200.000 qua, 100.000 nua thi cham muc. Ha roi nang lai cung tinh
  assert.equal((await luu(goi({ moiKy: 440, suat: 1625 }))).status, 200); // 625 x 320 = 200.000
  assert.equal((await luu(goi({ moiKy: 440, suat: 1000 }))).status, 200);
  assert.equal((await luu(goi({ moiKy: 440, suat: 1313 }))).status, 409, '313 × 320 = 100.160');
  assert.equal((await b.post('admin/dt/cau', { cau: goi({ moiKy: 440, suat: 1313 }) })).status, 409, 'người khác làm nốt phần còn lại cũng cộng chung');
  // Su kien cong chung mot muc
  const sk = (await a.post('admin/promo', { promo: { id: '', type: 'code', title: 'Mã thử', sub: '', emoji: '🎁', on: true, start: '', end: '', goal: 0, reward: 'chip', amount: 1000, suat: 101, code: 'MATHU' } }));
  assert.equal(sk.status, 409, sk.chu); assert.match(sk.j.error, /người thứ hai/);
  // Tat, mo lai: da tinh roi nen khong tinh nua. Bot suat, bot lai thi khong can ai
  assert.equal((await a.post('admin/dt/goi', { id: 'cay', bat: false })).status, 200); assert.equal((await a.post('admin/dt/goi', { id: 'cay', bat: true })).status, 200);
  assert.equal((await luu(goi({ moiKy: 334, suat: 10 }))).status, 200);
  assert.ok(m.app.db.prepare('SELECT 1 FROM audit WHERE action = ? AND detail LIKE ?').get('Đổi gói đầu tư mô phỏng', '%lãi 2% → 32%%'), 'nhật ký có trước và sau');
});

test('trang cũ, lệnh chờ cũ không đè lên bản mới; người mua thấy điều kiện cũ thì không bị mua nhầm', async t => {
  const m = await mo(t, true, { canDuyet: 300000 }), a = await m.quan('sep'), b = await m.quan('pho'), p = await m.nguoi('nha_dau_tu', 100000);
  const doi = x => { const c = structuredClone(MAC_DINH); Object.assign(c.goi[0], x); return c; }, { dau } = (await a.get('admin/dt')).j;
  const kq = await Promise.all([a.post('admin/dt/cau', { cau: doi({ gia: 1010 }), cu: dau }), b.post('admin/dt/cau', { cau: doi({ gia: 1020 }), cu: dau })]);
  assert.deepEqual(kq.map(r => r.status).sort(), [200, 409], 'hai người lưu cùng lúc chỉ một người được');
  assert.equal((await a.post('admin/dt/goi', { id: 'mam', bat: true, cu: dau })).status, 409); assert.equal((await a.post('admin/dt/goi', { id: 'mam', bat: false, cu: dau })).status, 200, 'tắt thì luôn được');
  // Lenh cho duyet, roi co nguoi tat goi: duyet khong bat lai goi
  assert.equal((await a.post('admin/dt/goi', { id: 'mam', bat: true })).status, 200);
  const { choDuyet: id } = (await a.post('admin/dt/cau', { cau: doi({ moiKy: 600, gia: 1000 }) })).j; assert.ok(id);
  assert.equal((await b.post('admin/dt/goi', { id: 'mam', bat: false })).status, 200);
  assert.equal((await b.post('admin/pt/duyet', { id, ok: true })).status, 409); assert.equal((await a.get('admin/dt')).j.cau.goi[0].bat, false);
  // Nguoi mua
  assert.equal((await b.post('admin/dt/goi', { id: 'mam', bat: true })).status, 200);
  const thay = (await p.get('dt')).j.goi.find(g => g.id === 'choi'), c = (await a.get('admin/dt')).j.cau; c.goi[1].gia = 6000; assert.equal((await a.post('admin/dt/cau', { cau: c })).status, 200);
  const mua = d => p.post('dt/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi: 'choi', key: khoa(), dau: d });
  assert.equal((await mua(thay.dau)).status, 409); assert.equal(p.chip(), 100000);
  assert.equal((await mua((await p.get('dt')).j.goi.find(g => g.id === 'choi').dau)).status, 200); assert.equal(p.chip(), 94000);
});

test('hết suất thì thôi, kể cả nhiều người mua cùng lúc; xóa gói tạo lại cùng mã không có thêm suất', async t => {
  const m = await mo(t), q = await m.quan(), ds = []; for (let i = 0; i < 6; i++) ds.push(await m.nguoi('khach_' + i, 5000));
  const c = structuredClone(MAC_DINH); Object.assign(c.goi[0], { suat: 4 }); assert.equal((await q.post('admin/dt/cau', { cau: c })).status, 200);
  const kq = await Promise.all(ds.map(p => p.mua('mam'))); assert.equal(kq.filter(r => r.status === 200).length, 4); assert.equal(m.app.q('SELECT COUNT(*) n FROM dt_mua').get().n, 4);
  assert.equal((await ds[0].get('dt')).j.goi[0].het, true); assert.equal((await q.get('admin/dt')).j.goi[0].sinh, 0);
  const bo = { ...c, goi: c.goi.slice(1) }; assert.equal((await q.post('admin/dt/cau', { cau: bo })).status, 200); assert.equal((await q.post('admin/dt/cau', { cau: c })).status, 200);
  assert.equal((await ds.find((p, i) => kq[i].status !== 200).mua('mam')).status, 400);
  m.troi(3 * NGAY + 1000); for (const p of ds) await p.nhan(); await khopSo(m, q, ds, 5000);
});

test('nhiều ngày giả: mua, nhận, đổi gói xen kẽ; mỗi hợp đồng trả đúng điều kiện lúc mua, chip khớp sổ cái', async t => {
  const m = await mo(t), q = await m.quan(), ds = []; for (let i = 0; i < 4; i++) ds.push(await m.nguoi('khach_' + i, 200000));
  let ng = 11; const rut = n => (ng = Math.imul(ng, 48271) >>> 0) % n, luc = new Map(); // hop dong -> tong tra luc mua
  for (let ngay = 0; ngay < 40; ngay++) {
    const { cau } = (await q.get('admin/dt')).j;
    if (ngay % 5 === 2) { // doi gia, lai, so ky giua chung
      const g = cau.goi[rut(3)]; Object.assign(g, { gia: 500 + rut(9000), ky: 1 + rut(9), lai: rut(3000) / 100 - 5, moiKy: null, suat: 500 });
      const r = await q.post('admin/dt/cau', { cau }); assert.equal(r.status, 200, r.chu);
    }
    const goi = (await q.get('admin/dt')).j.goi;
    await Promise.all(ds.flatMap(p => { const g = goi[rut(3)], k = khoa(); return [p.mua(g.id, k), p.mua(g.id, k), p.nhan()]; }));
    for (const x of m.app.q('SELECT id, goi FROM dt_mua').all()) if (!luc.has(x.id)) luc.set(x.id, goi.find(g => g.id === x.goi).tong);
    m.troi(NGAY * (rut(4) ? 1 : 3) + 1000);
    if (ngay % 10 === 9) await khopSo(m, q, ds, 200000);
  }
  assert.ok(luc.size > 40, `mới ${luc.size} hợp đồng`);
  m.troi(400 * NGAY); for (const p of ds) { await p.nhan(); assert.equal((await p.nhan()).status, 400); }
  for (const [id, tong] of luc) assert.equal(m.app.q('SELECT TOTAL(so) n FROM dt_tra WHERE mua = ?').get(id).n, tong, `hợp đồng ${id}`);
  await khopSo(m, q, ds, 200000);
  const b = (await q.get('admin/dt')).j.baoCao; assert.equal(b.conPhaiTra, 0); assert.equal(b.phinh, ds.reduce((s, p) => s + p.chip() - 200000, 0), 'chip sinh ra báo cho Chủ đúng bằng chip người chơi lời');
});

test('kho cũ chưa có số suất: hợp đồng giữ nguyên, gói nhỏ bán tiếp, gói quá ngưỡng bị tắt và báo; mở lại máy không đổi nữa', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-cu-')); xoaSau(t, dir);
  const cu = taoDev({ dir }), cauCu = structuredClone(MAC_DINH); cauCu.goi.forEach(g => { delete g.suat; }); cauCu.goi[1].bat = false; cauCu.goi[2].moiKy = 600; // Cay: lai 13.000 moi hop dong
  cu.q('INSERT INTO dt_cau VALUES(1, ?)').run(JSON.stringify(cauCu)); cu.db.exec('DROP INDEX dt_mua_goi');
  cu.q("INSERT INTO players(id, name, key, salt, hash, w, created, seen) VALUES(1, 'nguoi_cu', 'nguoi_cu', x'00', x'00', '{}', 1, 1)").run();
  cu.q("INSERT INTO dt_mua(pid, key, goi, ten, gia, ky, phut, moiKy, cuoi, at) VALUES(1, 'khoa-cu-1', 'cay', 'Gói Cây', 20000, 30, 1440, 600, 15000, ?)").run(Date.now() - 2 * NGAY); await cu.close();
  const m = await mo(t, true, {}, dir), q = await m.quan(), d = (await q.get('admin/dt')).j;
  assert.deepEqual(d.cau.goi.map(g => [g.id, g.bat, g.suat]), [['mam', true, 1000], ['choi', false, 0], ['cay', false, 1]]); assert.equal(d.sinh, 20000);
  assert.deepEqual([d.hd.length, d.hd[0].conNo], [1, 33000]); assert.ok((await q.get('admin/pt')).j.canhBao.some(x => /Gói đầu tư có từ trước/.test(x.nd)));
  const truoc = m.app.q('SELECT json FROM dt_cau').get().json, n = m.app.q('SELECT COUNT(*) n FROM audit').get().n;
  const lai = taoDev({ dir }); assert.equal(lai.q('SELECT json FROM dt_cau').get().json, truoc); assert.equal(lai.q('SELECT COUNT(*) n FROM audit').get().n, n); await lai.close();
  // Mo lai goi lon phai qua nguoi thu hai
  d.cau.goi[2].bat = true; d.cau.goi[2].suat = 1001; assert.ok((await q.post('admin/dt/cau', { cau: d.cau, cu: d.dau })).j.choDuyet);
});

test('thiếu bản đang thấy thì từ chối: lưu gói, mở bán, mua; tắt gói thì vẫn được', async t => {
  const m = await mo(t), q = await m.quan(), p = await m.nguoi('nha_dau_tu', 50000), thieu = r => { assert.equal(r.status, 409, r.chu); assert.match(r.j.error, /Tải lại trang/); };
  const cau = structuredClone(MAC_DINH); cau.goi[0].gia = 40000; cau.goi[0].moiKy = 14000;
  for (const cu of [undefined, null, '']) { thieu(await q.tho('admin/dt/cau', { cau, cu })); thieu(await q.tho('admin/dt/goi', { id: 'mam', bat: true, cu })); }
  assert.equal(m.app.q('SELECT COUNT(*) n FROM dt_cau').get().n, 0); assert.equal((await q.post('admin/dt/cau', { cau })).status, 200);
  for (const dau of [undefined, null, '']) thieu(await p.post('dt/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi: 'mam', key: khoa(), dau }));
  assert.equal(p.chip(), 50000, 'không bị trừ giá mới'); assert.equal((await q.tho('admin/dt/goi', { id: 'mam', bat: false })).status, 200);
});

test('gói cũ ngoài giới hạn mới (lỗ quá nửa, dài hơn 365 ngày) không chặn việc sửa gói khác; đổi chính nó thì phải theo giới hạn', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-lo-')); xoaSau(t, dir);
  const cu = taoDev({ dir }), c0 = structuredClone(MAC_DINH); c0.goi.push({ id: 'lo', ten: 'Gói Lỗ', gia: 1000, ky: 1, phut: 1440, moiKy: 300, cuoi: 0, toiDa: 1, bat: true }, { id: 'dai', ten: 'Gói Dài', gia: 1000, ky: 100, phut: 10080, moiKy: 10, cuoi: 10, toiDa: 1, bat: true });
  c0.goi.forEach(g => { delete g.suat; }); cu.q('INSERT INTO dt_cau VALUES(1, ?)').run(JSON.stringify(c0)); await cu.close();
  const m = await mo(t, true, {}, dir), q = await m.quan(), d = (await q.get('admin/dt')).j;
  const trang = fn => { const c = structuredClone(d.cau); c.goi = c.goi.map((g, i) => { const { cuoi, ...x } = g; return { ...x, lai: d.goi[i].lai }; }); fn(c.goi); return c; }; // như trang gửi: lãi %, trả mỗi kỳ
  for (const fn of [g => { g[3].gia = 2000; }, g => { g[3].lai = -60; }, g => { g[4].ky = 101; }, g => { g[3].id = 'lomoi'; }]) assert.equal((await q.post('admin/dt/xem', { cau: trang(fn) })).status, 400);
  const r = await q.post('admin/dt/cau', { cau: trang(g => { g[0].lai = 3; g[3].suat = 5; g[4].ten = 'Gói Rất Dài'; }) }); assert.equal(r.status, 200, r.chu);
  assert.deepEqual(r.j.cau.goi.slice(3).map(g => [g.gia, g.moiKy, g.cuoi]), [[1000, 300, 0], [1000, 10, 10]]);
});

test('hơn 50 hợp đồng: nút Nhận vẫn thấy hết chip đến hạn, hợp đồng còn nợ xếp trước', async t => {
  const m = await mo(t), p = await m.nguoi('nha_dau_tu', 100000), them = (goi, ky, luc) => m.app.q('INSERT INTO dt_mua(pid, key, goi, ten, gia, ky, phut, moiKy, cuoi, at) VALUES(?, ?, ?, ?, 100, ?, 1440, 10, 100, ?)').run(p.id, khoa(), goi, goi, ky, luc);
  const cu = Number(them('cu', 1, Date.now() - NGAY - 5000).lastInsertRowid); for (let i = 0; i < 60; i++) them('moi', 5, Date.now());
  const d = (await p.get('dt')).j; assert.equal(d.cho, 110); assert.equal(d.hd.length, 50); assert.equal(d.hd[0].id, cu, 'đến hạn thì lên đầu');
  assert.equal((await p.nhan()).j.so, 110); const sau = (await p.get('dt')).j; assert.equal(sau.cho, 0); assert.ok(sau.hd.every(h => h.tong > h.daTra), 'xong rồi thì xuống cuối');
  assert.match((await p.raw('dautu-web.js')).chu, /d\.cho/);
});

test('lịch sử chỉ số cho biểu đồ: nến gộp đúng từ chuỗi từng phút, khớp giờ người xem, không trả tương lai, chỉ đọc', async t => {
  const m = await mo(t), p = await m.nguoi('nha_dau_tu', 5000), q = await m.quan(), P = 60000, nen = (tu, phut, lech = -420) => p.get(`dt/nen?tu=${tu}&phut=${phut}&lech=${lech}`);
  assert.equal((await m.khach().get('dt/nen?tu=0&phut=1&lech=0')).status, 401);
  if (Date.now() % P > 50000) await new Promise(r => setTimeout(r, P - Date.now() % P + 50)); // cả bài nằm trong một phút
  assert.equal((await q.post('admin/dt/day', { so: 7 })).status, 200);
  const truoc = JSON.stringify([p.chip(), m.app.q('SELECT COUNT(*) n FROM dt_day').get().n]);
  const { do: chuoi } = (await p.get('dt')).j, mot = (await nen(Date.now() - 119 * P, 1)).j;
  assert.deepEqual(mot.nen.map(x => x[3]), chuoi, 'đóng nến 1 phút = đúng chuỗi chỉ số'); assert.ok(chuoi.at(-1) - chuoi.at(-2) > 0, 'lần đẩy vào đúng phút');
  const cuoi = mot.tu + (mot.nen.length - 1) * P; assert.ok(cuoi <= mot.nay && mot.nay - cuoi < P, 'dừng ở phút hiện tại');
  const theo = new Map((await nen(Date.now() - 1440 * P, 1)).j.nen.map((x, i, a) => [cuoi - (a.length - 1 - i) * P, x]));
  for (const phut of [5, 15, 30, 60, 240, 1440]) for (const lech of [-420, 240, -330]) {
    const r = (await nen(Date.now() - 1000 * P, phut, lech)).j; assert.equal((r.tu / P - lech) % phut, 0, 'mốc nến chẵn theo giờ người xem');
    r.nen.forEach((x, i) => {
      const con = []; for (let k = 0; k < phut; k++) { const y = theo.get(r.tu + (i * phut + k) * P); if (y) con.push(y); }
      if (r.tu + i * phut * P < Math.min(...theo.keys())) return;
      assert.deepEqual(x, [con[0][0], Math.max(...con.map(y => y[1])), Math.min(...con.map(y => y[2])), con.at(-1)[3]]); if (i) assert.equal(x[0], r.nen[i - 1][3], 'mở = đóng nến trước');
    });
  }
  assert.equal((await nen(Date.now() - 30 * NGAY, 60)).j.nen.length, 721);
  const xa = (await nen(Date.now() + 5 * NGAY, 5)).j; assert.equal(xa.nen.length, 1); assert.ok(xa.tu <= xa.nay, 'hỏi tương lai chỉ được nến hiện tại');
  for (const [a, b, c] of [[0, 1440], [Date.now() - 3 * NGAY, 1], [Date.now(), 7], [Date.now(), 0], ['x', 5], ['', 5], [Date.now(), 5, 1.5], [Date.now(), 5, 1e6], [Date.now(), 5, '']]) assert.equal((await nen(a, b, c)).status, 400, `${a} ${b} ${c}`);
  assert.equal(JSON.stringify([p.chip(), m.app.q('SELECT COUNT(*) n FROM dt_day').get().n]), truoc);
  const web = (await p.raw('dautu-bieudo.js')).chu; assert.match(web, /không ảnh hưởng mức trả của gói/); assert.doesNotMatch(web, /https?:\/\//);
});

test('hợp đồng của tài khoản đã tự xóa không còn chiếm trần phải trả; bị khóa thì vẫn tính', async t => {
  const m = await mo(t), q = await m.quan(), a = await m.nguoi('se_xoa', 100000), k = await m.nguoi('bi_khoa', 100000), n = await m.nguoi('nguoi_moi', 100000), c = structuredClone(MAC_DINH); c.tranNo = 64260;
  assert.equal((await q.post('admin/dt/cau', { cau: c })).status, 200); for (const p of [a, a, k]) assert.equal((await p.mua('cay')).status, 200);
  assert.equal((await q.post('admin/player/lock', { id: k.id, locked: true, reason: 'thử khóa' })).status, 200); assert.match((await n.mua('mam')).j.error, /hết suất/);
  assert.equal((await a.post('xoataikhoan', { uid: a.id, pass: MK })).status, 200);
  const d = (await q.get('admin/dt')).j; assert.deepEqual([d.baoCao.hopDong, d.baoCao.dangChay, d.baoCao.conPhaiTra, d.baoCao.vao, d.hd.length], [3, 1, 21420, 60000, 1]);
  assert.equal((await n.mua('mam')).status, 200); m.troi(4 * NGAY); assert.equal((await n.nhan()).j.so, 1020);
  assert.equal((await q.get('admin/dt')).j.baoCao.denHan, 4 * 214);
  const no = async () => (await q.get('admin/dt')).j.baoCao.conPhaiTra, truoc = await no(); m.app.db.exec('PRAGMA foreign_keys = OFF'); m.app.q('DELETE FROM players WHERE id = ?').run(k.id); assert.equal(truoc - await no(), 21420, 'xóa hẳn cũng không còn nợ');
});
