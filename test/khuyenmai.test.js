// Ma khuyen mai theo cap dai ly va bao cao nhanh (khuyenmai.js). Chi ban DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js');
const MK = 'mat-khau-thu-1';

async function mo(t, dev = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'km-')), app = (dev ? taoDev : create)({ dir, limits: { register: 1e5, code: 1e5, codeIp: 1e5 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; }; return { raw: p => g('GET', p), get: p => g('GET', 'api/' + p), post: (p, b) => g('POST', 'api/' + p, b) }; };
  const nguoi = async (ten, gt) => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK, ...(gt && { gt }) }); assert.equal(r.status, 200, r.chu);
    const id = r.j.user.id;
    return Object.assign(c, { id, ten, ma: dev ? (await c.get('gt/toi')).j.ma : undefined, chip: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip, doi: code => c.post('code', { code, uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver }) });
  };
  const quan = async () => { await setAdmin(app, 'quan_ly', MK); const c = khach(); assert.equal((await c.post('admin/login', { name: 'quan_ly', pass: MK })).status, 200); return c; };
  return { app, khach, nguoi, quan };
}
const BO = { ten: 'Bo thu', reward: 'chip', amount: 100, luot: 3, moiDaiLy: 2, tong: 10, moiNguoi: 1, tu: '', den: '', chiNhanh: true, bat: true, caps: [], dl: ['dai_ly'] };
// Cay: dai_ly -> con_a -> chau; dai_ly_2 -> con_b
async function dung(m) {
  const a = await m.nguoi('dai_ly'), a2 = await m.nguoi('dai_ly_2'), con = await m.nguoi('con_a', a.ma), chau = await m.nguoi('chau', con.ma), ngoai = await m.nguoi('con_b', a2.ma), q = await m.quan();
  for (const x of [a, a2]) assert.equal((await q.post('admin/km/daily', { id: x.id, chon: true, reason: 'thử đại lý' })).status, 200);
  const r = await q.post('admin/km/bo', { bo: BO }); assert.equal(r.status, 200, r.chu);
  return { a, a2, con, chau, ngoai, q, bo: r.j.id };
}

test('LIVE: không có đường, trang hay bảng của đại lý; ô nhập mã như cũ', async t => {
  const m = await mo(t, false), p = await m.nguoi('nguoi_live');
  for (const u of ['daily.html', 'daily-web.js', 'qt-khuyenmai.html', 'qt-khuyenmai.js', 'khuyenmai.js']) assert.equal((await p.raw(u)).status, 404, u);
  assert.equal((await p.get('dl')).status, 404);
  assert.ok(!Object.keys(m.app.routes).some(k => /\/(dl|km)\b/.test(k)));
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'km%'").get().n, 0);
  assert.equal((await p.doi('ABCDEFGHJK')).status, 400);
  const v = await p.doi(JSON.parse(m.app.q('SELECT json FROM config').get().json).promos.find(x => x.type === 'code').code); assert.equal(v.status, 200, v.chu);
});

test('đại lý tạo mã không vượt bộ; đổi đúng một lần, đúng người, đúng số lượt', async t => {
  const m = await mo(t), { a, con, chau, ngoai, q, bo } = await dung(m), tao = (x, b) => x.post('dl/tao', { bo, so: 1, luot: 1, ...b });
  assert.equal((await tao(a, { so: 3 })).status, 400, 'quá số mã mỗi đại lý');
  assert.equal((await tao(a, { luot: 4 })).status, 400, 'quá lượt mỗi mã');
  assert.equal((await tao(con, {})).status, 403, 'chưa là đại lý');
  const r = await tao(a, { luot: 2 }); assert.equal(r.status, 200, r.chu); const [ma] = r.j.ds;
  assert.equal((await ngoai.doi(ma)).status, 400, 'ngoài nhánh');
  assert.equal((await a.doi(ma)).status, 400, 'đại lý không tự đổi mã mình');
  const truoc = con.chip();
  assert.equal((await con.doi(ma.toLowerCase())).status, 200); assert.equal(con.chip(), truoc + 100);
  assert.equal((await con.doi(ma)).status, 400, 'dùng lại'); assert.equal(con.chip(), truoc + 100);
  const [ma2] = (await tao(a, {})).j.ds;
  assert.equal((await con.doi(ma2)).status, 400, 'mỗi người một lần trong bộ');
  assert.equal((await chau.doi(ma)).status, 200);
  assert.equal((await tao(a, {})).status, 400, 'đã đủ 2 mã');
  assert.equal(m.app.q('SELECT COUNT(*) n FROM km_dung').get().n, 2);
  assert.equal(m.app.q("SELECT TOTAL(amount) n FROM sk_nhan WHERE promo LIKE 'km-%'").get().n, 200, 'đi qua sổ quà chung');
  // Quản trị khóa mã: đại lý không mở lại được
  assert.equal((await q.post('admin/km/khoa', { ma: ma2, khoa: true })).status, 200);
  assert.equal((await chau.doi(ma2)).status, 400);
  assert.equal((await a.post('dl/khoa', { ma: ma2, khoa: false })).status, 403);
  const nk = m.app.q('SELECT group_concat(DISTINCT viec) v, MIN(at) t FROM km_nk').get();
  for (const v of ['Tạo bộ mã', 'Tạo mã', 'Đổi mã', 'Khóa mã', 'Nhập mã sai']) assert.ok(nk.v.includes(v), v);
  assert.ok(nk.t > 0);
  assert.throws(() => m.app.q('DELETE FROM km_nk').run(), /chi them/);
  const bc = (await q.get('admin/km')).j.baoCao;
  assert.deepEqual([bc.maTao, bc.luot, bc.nguoi, bc.chip, bc.theoDaiLy[0].ten], [2, 2, 2, 200, 'dai_ly']);
});

test('hạn mã đã qua bị từ chối, không tốn hạn mức; hạn hôm nay thì được', async t => {
  const m = await mo(t), { a, q, bo } = await dung(m), ngay = n => new Date(Date.now() + n * 864e5).toLocaleDateString('sv');
  for (const han of [ngay(-1), '2000-01-01']) {
    assert.equal((await a.post('dl/tao', { bo, so: 1, luot: 1, han })).status, 400, han);
    assert.equal((await q.post('admin/km/tao', { bo, so: 1, luot: 1, han })).status, 400, han);
  }
  assert.equal(m.app.q('SELECT COUNT(*) n FROM km_ma').get().n, 0);
  const r = await a.post('dl/tao', { bo, so: 2, luot: 1, han: ngay(0) }); assert.equal(r.status, 200, r.chu);
});

test('đại lý chỉ thấy nhánh của mình; chip đã dùng và doanh thu đúng sổ', async t => {
  const m = await mo(t), { a, a2, con, chau, ngoai } = await dung(m);
  // Van ban Live: dat cuoc roi chot, so theo ngay (tro_nguoi) do trigger ghi luc chot
  const van = (p, dat, tra) => { const van = Date.now() - Math.floor(Math.random() * 1e6); m.app.q('INSERT INTO lv_cuoc(van, ban, pid, cua, dat) VALUES(?, ?, ?, ?, ?)').run(van, 'baccarat', p.id, '{}', dat); m.app.q('UPDATE lv_cuoc SET tra = ? WHERE van = ? AND pid = ?').run(tra, van, p.id); };
  van(con, 1000, 400); van(chau, 500, 800); van(ngoai, 9000, 0);
  const r = await a.get('dl'); assert.equal(r.status, 200, r.chu);
  const b = r.j.baoCao;
  assert.deepEqual([b.tong.nguoi, b.tong.dat, b.tong.thu], [2, 1500, 300]);
  assert.deepEqual(b.f1.map(x => [x.ten, x.rieng.dat, x.nhanh.dat, x.tatCa]), [['con_a', 1000, 1500, 1000]]);
  assert.ok(!r.chu.includes('con_b'));
  assert.equal((await a.get(`dl?id=${con.id}`)).j.baoCao.tong.dat, 500);
  for (const id of [a2.id, ngoai.id, 999999, 'x']) assert.equal((await a.get(`dl?id=${id}`)).status, 403, String(id));
  assert.equal((await con.get('dl')).j.baoCao, undefined, 'chưa là đại lý thì không có báo cáo');
  assert.equal((await a.get('dl?tu=2000-01-01&den=2000-02-01')).j.baoCao.tong.dat, 0);
  // Mã riêng cho người ngoài nhánh bị từ chối
  const bo = r.j.bo[0].id;
  assert.equal((await a.post('dl/tao', { bo, so: 1, luot: 1, nhan: 'con_b' })).status, 403);
});

test('mã quản trị đưa xuống đúng người thấy và đổi được; đường quản trị cần đăng nhập', async t => {
  const m = await mo(t), { a, con, chau, q, bo } = await dung(m);
  const [ma] = (await q.post('admin/km/tao', { bo, so: 1, luot: 1, nhan: 'dai_ly' })).j.ds;
  assert.deepEqual((await a.get('dl')).j.cuaToi.map(x => x.ma), [ma]);
  assert.deepEqual((await con.get('dl')).j.cuaToi, []);
  assert.equal((await chau.doi(ma)).status, 400);
  assert.equal((await a.doi(ma)).status, 200);
  assert.equal((await a.get('admin/km')).status, 401);
  assert.equal((await a.post('admin/km/bo', { bo: BO })).status, 401);
  assert.equal((await q.post('admin/km/bo', { bo: { ...BO, id: bo, amount: 999999 } })).status, 400);
  { const thay = (await q.get('admin/km')).j.bo.find(x => x.id === bo); assert.equal((await q.post('admin/km/bo', { bo: { ...BO, id: bo, bat: false, cu: thay.cu } })).status, 200); assert.equal((await q.post('admin/km/bo', { bo: { ...BO, id: bo, ten: 'Tên khác', cu: thay.cu } })).status, 409, 'trang cũ không bật lại bộ vừa tắt'); assert.equal((await q.post('admin/km/bo', { bo: { ...BO, id: bo } })).status, 200); }
});

test('tự xóa tài khoản: nhật ký mã không còn giữ tên người đó', async t => {
  const m = await mo(t), { a, con, q, bo } = await dung(m);
  const [ma] = (await a.post('dl/tao', { bo, so: 1, luot: 1, nhan: 'con_a' })).j.ds;
  assert.equal((await con.doi(ma)).status, 200);
  const nk = async () => (await q.get('admin/km/nk')).j.list.filter(d => d.vai !== 'qt');
  assert.ok((await nk()).some(d => d.ai === 'dai_ly' && d.nd.includes('cho con_a')), 'trước khi xóa vẫn thấy tên');
  assert.equal((await con.post('xoataikhoan', { uid: con.id, pass: MK })).status, 200);
  assert.doesNotMatch(JSON.stringify(m.app.q("SELECT ai, nd FROM km_nk WHERE vai <> 'qt'").all()), /con_a|dai_ly/, 'sổ chỉ giữ mã số');
  assert.doesNotMatch(JSON.stringify(await nk()), /con_a/);
});

test('đại lý bị khóa tài khoản thì mã đã phát không đổi được nữa; mở khóa thì đổi lại được', async t => {
  const m = await mo(t), { a, con, q, bo } = await dung(m);
  const [ma] = (await a.post('dl/tao', { bo, so: 1, luot: 1 })).j.ds, truoc = con.chip();
  const khoa = locked => q.post('admin/player/lock', { id: a.id, locked, reason: 'nghi gian lận' });
  assert.equal((await khoa(true)).status, 200);
  assert.equal((await con.doi(ma)).status, 400); assert.equal(con.chip(), truoc);
  assert.equal((await khoa(false)).status, 200);
  assert.equal((await con.doi(ma)).status, 200); assert.equal(con.chip(), truoc + 100);
});

test('nhật ký của quản trị chỉ giữ mã số; lý do và tên bộ tự gõ có #số không bị đổi thành tên người khác', async t => {
  const m = await mo(t), { a, con, q, bo } = await dung(m);
  assert.equal((await q.post('admin/km/tao', { bo, so: 1, luot: 1, chu: 'dai_ly', nhan: 'con_a' })).status, 200);
  const lyDo = `trùng với #${a.id}, xem #${con.id}: phiếu 9`;
  assert.equal((await q.post('admin/km/daily', { id: con.id, chon: true, reason: lyDo })).status, 200);
  assert.equal((await q.post('admin/km/bo', { bo: { ...BO, ten: `Bo #${con.id}` } })).status, 200);
  const so = () => JSON.stringify(m.app.q("SELECT nd FROM km_nk WHERE vai = 'qt'").all()), nk = async viec => (await q.get('admin/km/nk')).j.list.find(d => d.vai === 'qt' && d.viec === viec).nd;
  assert.doesNotMatch(so(), /con_a|dai_ly/, 'sổ chỉ giữ mã số');
  assert.match(await nk('Tạo mã'), /^1 mã, giao đại lý dai_ly, cho con_a: \w{10}$/);
  assert.equal(await nk('Đổi quyền đại lý'), `con_a: chỉ định đại lý, mở quyền mã. Lý do: ${lyDo}`);
  assert.equal(JSON.parse(await nk('Tạo bộ mã')).ten, `Bo #${con.id}`);
  assert.equal((await con.post('xoataikhoan', { uid: con.id, pass: MK })).status, 200);
  assert.doesNotMatch(JSON.stringify((await q.get('admin/km/nk')).j), /con_a/);
});

test('người đang tự khóa cược: không gán được mã riêng, câu từ chối gửi đại lý không lộ lý do; hết khóa thì gán được', async t => {
  const m = await mo(t), { a, con, chau, q, bo } = await dung(m), tao = nhan => a.post('dl/tao', { bo, so: 1, luot: 1, nhan });
  assert.equal((await con.post('gioihan/khoa', { uid: con.id, ngay: 1, dongY: true })).status, 200);
  m.app.q('UPDATE players SET locked = 1 WHERE id = ?').run(chau.id);
  const r = await tao('con_a'); assert.equal(r.status, 403); assert.doesNotMatch(r.chu, /khóa|giới hạn|cược/i);
  for (const ten of ['con_b', 'chau']) { const x = await tao(ten); assert.deepEqual([x.status, x.chu], [r.status, r.chu], ten); }
  const v = await q.post('admin/km/tao', { bo, so: 1, luot: 1, nhan: 'con_a' }); assert.equal(v.status, 403); assert.match(v.j.error, /đang tự khóa/);
  assert.equal(m.app.q('SELECT COUNT(*) n FROM km_ma').get().n, 0, 'không mã nào được tạo');
  assert.ok(!(await a.get('dl')).chu.includes('khoaCuoc'));
  m.app.q('UPDATE gh SET khoa = ? WHERE pid = ?').run(Date.now() - 1, con.id);
  assert.equal((await tao('con_a')).status, 200);
  assert.equal((await q.post('admin/km/tao', { bo, so: 1, luot: 1, nhan: 'con_a' })).status, 200);
});

test('mã gán từ trước: đang tự khóa cược thì ẩn khỏi trang Đại lý, không hủy; tự nhập vẫn đổi được, hết khóa hiện lại', async t => {
  const m = await mo(t), { a, con, q, bo } = await dung(m), rieng = async nhan => (await q.post('admin/km/tao', { bo, so: 1, luot: 1, nhan })).j.ds[0];
  const cua = async x => { const { cuaToi, anMa } = (await x.get('dl')).j; return [cuaToi.map(y => y.ma), anMa]; };
  const ma = await rieng('con_a'), maA = await rieng('dai_ly'); assert.deepEqual(await cua(con), [[ma], false]);
  for (const x of [con, a]) { assert.equal((await x.post('gioihan/khoa', { uid: x.id, ngay: 1, dongY: true })).status, 200); assert.deepEqual(await cua(x), [[], true]); }
  assert.ok((await a.get('dl')).j.baoCao, 'đại lý đang khóa vẫn xem được báo cáo');
  const truoc = con.chip(); assert.equal((await con.doi(ma)).status, 200, 'mã đã biết không mất quyền lợi'); assert.equal(con.chip(), truoc + 100);
  m.app.q('UPDATE gh SET khoa = ?').run(Date.now() - 1);
  assert.deepEqual(await cua(a), [[maA], false]); assert.equal((await a.doi(maA)).status, 200);
});

test('vai được xem Sự kiện và Phát chip không thấy mã khuyến mãi đại lý còn dùng được', async t => {
  const m = await mo(t), { a, con, q, bo } = await dung(m), k = await a.post('dl/tao', { bo, so: 1, luot: 2 }); assert.equal(k.status, 200, k.chu);
  const [ma] = k.j.ds; assert.equal((await con.doi(ma)).status, 200);
  for (const u of ['admin/qt/sukien', 'admin/phat/bc']) { const r = await q.get(u); assert.equal(r.status, 200, u); assert.ok(!r.chu.includes(ma), u); assert.match(r.chu, /km-\*/, u); }
});

test('trang đại lý: ô chọn hạn mã không cho chọn ngày đã qua', async () => {
  const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), o = {};
  const d = { daiLy: true, cap: 1, cuaToi: [], ma: [], bo: [{ id: 1, ten: 'Bộ thử', amount: 1, reward: 'chip', daTao: 0, hanMuc: 5, con: 5, luot: 1, den: '2099-12-31' }], baoCao: { tu: '', den: '', hoaHong: 0, maPhat: 0, tong: {}, tang: [], f1: [], capCon: [], theoKy: [] } };
  const nut = id => o[id] ||= { innerHTML: '', elements: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../daily-web.js'), 'utf8'), { URLSearchParams, localStorage: { getItem: () => 'du' }, document: { getElementById: nut, querySelectorAll: () => [] }, fetch: async () => ({ ok: true, json: async () => d }) });
  await new Promise(r => setImmediate(r));
  assert.match(nut('trang').innerHTML, new RegExp(`name="han" type="date" min="${new Date().toLocaleDateString('sv')}" max="2099-12-31"`));
});

test('trang quản trị mã: nhật ký có nút Xem thêm, tải tiếp tới hết, không lặp không sót', async t => {
  const vm = require('node:vm'), m = await mo(t), q = await m.quan();
  for (let i = 1; i <= 120; i++) m.app.q("INSERT INTO km_nk(at, vai, ai, viec, nd) VALUES(?, 'qt', 'quan_ly', 'Thử', ?)").run(i, `dòng <${i}>.`);
  const o = {}, hong = { lan: 0 }, nut = id => { const x = o[id] ||= { elements: {}, scrollIntoView() {}, isConnected: true }; return x; };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../qt-khuyenmai.js'), 'utf8'), { URLSearchParams, document: { getElementById: nut, querySelectorAll: () => [] }, fetch: async u => { if (hong.lan-- > 0) throw new Error('x'); const r = await q.get(u.slice(5)); return { ok: r.status === 200, status: r.status, json: async () => r.j }; } });
  for (const het = Date.now() + 10000; !nut('nk').innerHTML && Date.now() < het;) await new Promise(r => setTimeout(r, 10));
  const co = () => [...nut('nk').innerHTML.matchAll(/dòng &lt;(\d+)&gt;/g)].map(x => +x[1]), bam = () => { const b = nut('nkThem'); return b.onclick({ currentTarget: b }); };
  assert.equal(co().length, 50); assert.match(nut('nk').innerHTML, /Xem thêm/);
  hong.lan = 1; await bam(); assert.equal(co().length, 50); assert.equal(nut('nkThem').disabled, false, 'lỗi thì bấm lại được'); assert.match(nut('bao').textContent, /Không nối được/);
  await bam(); assert.equal(co().length, 100); await bam(); assert.deepEqual(co(), Array.from({ length: 120 }, (_, i) => 120 - i)); assert.doesNotMatch(nut('nk').innerHTML, /Xem thêm/);
});

test('trường chữ gửi lên là đối tượng không đổi được ra chuỗi: báo lỗi thường, không 500', async t => {
  const m = await mo(t), { a, q, bo } = await dung(m), x = { toString: 1, valueOf: 1 };
  for (const r of [await a.post('dl/khoa', { ma: x }), await a.post('dl/tao', { bo, so: 1, luot: 1, nhan: x }), await q.post('admin/km/khoa', { ma: x, reason: 'thử nghiệm' }), await q.post('admin/km/tao', { bo, so: 1, luot: 1, chu: x, reason: 'thử nghiệm' }), await q.post('admin/km/daily', { ten: x, chon: true, reason: 'thử nghiệm' }), await q.post('dev/chip', { viec: x, loai: x })]) assert.ok(r.status >= 400 && r.status < 500, `${r.status} ${r.chu}`);
});
