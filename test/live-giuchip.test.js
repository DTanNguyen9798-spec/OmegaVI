// LIVE bat MAY_CHU_GIU_CHIP: dung danh sach duong, khong cong cu DEV, vi chi doi o may chu. Va goi dong that (dong-goi.js) chay voi co tat, bat, tat
const { xoaSau } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http'), net = require('node:net'), crypto = require('node:crypto'), { spawn, spawnSync } = require('node:child_process');
const { create, openDb, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { LUAT, NHIEU, CA_TRO, hopLuat: L, theoCa } = require('../choi.js'), { TRANG, G, GIU_CHIP } = require('../tep-live.js'), { moMau, buocMau } = require('../dev/angian.js'), ROOT = path.join(__dirname, '..');
const J = x => JSON.parse(JSON.stringify(x)), ma = () => crypto.randomUUID(), MAX = Number.MAX_SAFE_INTEGER, MK = 'mat-khau-thu-1';
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gc-')); xoaSau(t, d); return d; };
const { chuyen } = require('../chuyenvi.js'), bat = dir => chuyen({ dir, bat: true, create, openDb, Err: Error, ghiNghi() {}, saoLuu: require('../saoluu.js').saoLuu });
async function mo(t, giuChip = true) {
  const dir = tam(t); if (giuChip) await bat(dir); const app = create({ dir, giuChip, limits: { register: 1e5 }, live: { nhip: { dat: 60000 } } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(() => app.close());
  const goc = `http://127.0.0.1:${app.server.address().port}`, goi = async (m, p, b, ck = '') => { const r = await fetch(`${goc}/${p}`, { method: m, headers: { cookie: ck, origin: goc, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }), s = await r.text(); let j; try { j = JSON.parse(s); } catch {} return { st: r.status, j, s, ck: r.headers.getSetCookie()[0]?.split(';')[0] }; };
  const hang = id => app.q('SELECT * FROM players WHERE id = ?').get(id);
  const nguoi = async (ten, chip = 0, w) => { const r = await goi('POST', 'api/register', { name: ten, pass: MK, ...(w && { w }) }); assert.equal(r.st, 200, r.s); const id = r.j.user.id, p = { id, ck: r.ck, r: r.j, w: () => JSON.parse(hang(id).w), ver: () => hang(id).ver, xin: (d, b, m = 'POST') => goi(m, 'api/' + d, { uid: id, ver: hang(id).ver, ...b }, r.ck) }; if (chip) datVi(p, chip); return p; };
  const datVi = (p, n) => app.tx(() => { const c = n - p.w().chip; app.lyDo(p.id, 'chip', c, 'quantri'); app.qt.nguon(p.id, 'thu', 'chip', 0); app.q('UPDATE so_du SET so_chip = so_chip + ? WHERE pid = ?').run(c, p.id); app.q("UPDATE players SET w = json_set(w, '$.chip', ?), ver = ver + 1 WHERE id = ?").run(n, p.id); });
  return { app, dir, goi, nguoi, datVi, goc };
}
const khop = app => { const r = app.soCai.doiChieu(); assert.deepEqual([r.lech, r.dut, r.khongRo], [[], [], []]); assert.deepEqual(app.q('SELECT * FROM so_du WHERE chip <> so_chip - cho - live OR diem <> so_diem').all(), []); };
const THEM = ['POST /api/choi', 'GET /api/choi/dieu', 'GET /api/congbang/camket', 'POST /api/quay', 'POST /api/doidiem', 'GET /api/admin/socai', 'GET /api/admin/socai/nguoi'];

test('cờ tắt: không đường, bảng, tệp nào mới, không nạp mã của chế độ này; trang phát ra không nhắc g/choi.js', async t => {
  const m = await mo(t, false); for (const k of THEM) assert.equal(m.app.routes[k], undefined, k); assert.equal((await m.goi('GET', 'g/choi.js')).st, 404); assert.doesNotMatch((await m.goi('GET', '')).s, /choi\.js/); assert.equal((await m.goi('GET', 'api/state')).j.khoaVi, undefined);
  assert.deepEqual(m.app.q("SELECT name FROM sqlite_master WHERE name LIKE 'so!_cai%' ESCAPE '!' OR name LIKE 'choi!_%' ESCAPE '!' OR name IN ('giu_chip', 'cb_cam', 'gh_ngay')").all(), []); const p = await m.nguoi('khach_mang', 0, { ...blank(), chip: 700 }); assert.equal(p.w().chip, 700); assert.equal(p.r.khoaVi, undefined); assert.equal(p.r.ban, undefined);
  const r = spawnSync(process.execPath, ['-e', `const a = require('./server.js').create({ dir: ${JSON.stringify(tam(t))} }); a.close().then(() => console.log(JSON.stringify(Object.keys(require.cache).map(f => require('node:path').basename(f)))))`], { cwd: ROOT, encoding: 'utf8' }); const nap = JSON.parse(r.stdout);
  assert.ok(nap.includes('server.js')); for (const f of ['vi.js', 'choi.js', 'socai.js', 'congbang.js', 'tinhlai.js', 'chuyenvi.js', 'dev.js']) assert.ok(!nap.includes(f), f);
});
test('cờ bật: thêm đúng bảy đường và một tệp; /dev, /api/dev/* 404; không đi cùng bản DEV; mã bản khác lúc tắt', async t => {
  const m = await mo(t), tat = await mo(t, false), cu = Object.keys(tat.app.routes); assert.deepEqual(Object.keys(m.app.routes).filter(k => !cu.includes(k)).sort(), [...THEM].sort()); assert.deepEqual(cu.filter(k => !m.app.routes[k]), []);
  for (const u of ['dev', 'dev/', 'dev/choi.js', 'dev/kichban.js', 'toi', 'choi.js', 'vi.js', 'socai.js', 'chuyenvi.js', 'congbang.js', 'congbang-tinh.js', 'tinhlai.js']) assert.equal((await m.goi('GET', u)).st, 404, u);
  for (const [k, u] of [['GET', 'trang'], ['POST', 'nap'], ['POST', 'chip'], ['POST', 'next'], ['POST', 'login']]) assert.equal((await m.goi(k, 'api/dev/' + u)).st, 404, u); for (const u of ['api/congbang/live?ban=longho', 'api/bienlai', 'api/gioihan', 'api/sdt', 'api/admin/ban/xem']) assert.equal((await m.goi('GET', u)).st, 404, u);
  assert.deepEqual(GIU_CHIP, ['g/choi.js']); for (const f of [...TRANG, ...G.map(f => 'g/' + f), ...GIU_CHIP]) assert.equal((await fetch(`${m.goc}/${f}`)).status, 200, f);
  const trang = (await m.goi('GET', '')).s, js = [...trang.matchAll(/<script src="([^"]+)"/g)].map(x => x[1]); assert.equal(js.at(-1), 'g/choi.js'); assert.ok(js.indexOf('g/net.js') >= 0); assert.match(trang, /data-moi="LIVE"/);
  const a = (await m.goi('GET', 'api/state')).j, b = (await tat.goi('GET', 'api/state')).j; assert.ok(a.khoaVi.cai.includes('sound') && !a.khoaVi.cai.includes('chip')); assert.notEqual(a.ban, b.ban); assert.ok(trang.includes(`data-ban="${a.ban}"`)); assert.equal(a.moiTruong, 'LIVE');
  assert.throws(() => taoDev({ dir: tam(t), giuChip: true }), /chỉ dành cho bản LIVE/); const la = tam(t); assert.throws(() => create({ dir: la, giuChip: true }), /MAY_CHU_GIU_CHIP đang bật/); await create({ dir: la }).close();
  await setAdmin(m.app, 'quan_ly', MK); const q = await m.goi('POST', 'api/admin/login', { name: 'quan_ly', pass: MK }); assert.deepEqual((await m.goi('GET', 'api/admin/socai', null, q.ck)).j.lech, []); assert.equal((await m.goi('GET', 'api/admin/socai')).st, 401);
});
test('ví chỉ đổi ở máy chủ: đăng ký không mang chip; bản lưu có số tiền khác thì 409 kèm ví thật và ghi nghi vấn; cài đặt vẫn lưu', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_gia', 0, { ...blank(), chip: 5e8, free: 1e6 }); assert.deepEqual([p.w().chip, p.w().free], [0, 0]); assert.ok(p.r.khoaVi); assert.equal((await p.xin('claim', { id: 'chao' })).st, 200); assert.equal(p.w().chip, 500);
  for (const x of [{ chip: 9e9 }, { ...p.w(), chip: 501 }, { free: 5 }, { spins: 3 }, { played: 9, sound: false }]) { const cu = p.w(), v = p.ver(), r = await p.xin('save', { w: x }, 'PUT'); assert.equal(r.st, 409, JSON.stringify(x)); assert.deepEqual(r.j.w, cu); assert.equal(r.j.ver, v); assert.equal(r.j.user.id, p.id); assert.ok(r.j.khoaVi); assert.deepEqual(p.w(), cu); assert.equal(p.ver(), v); }
  const n = m.app.q("SELECT n, nd FROM nghi_van WHERE ma = 'ghi_vi'").get(); assert.equal(n.n, 5);
  assert.equal((await p.xin('save', { w: { ...p.w(), sound: false } }, 'PUT')).st, 200); assert.equal(p.w().sound, false); assert.equal((await p.xin('save', { w: { vol: .3, live: {} } }, 'PUT')).st, 200); assert.deepEqual([p.w().chip, p.w().vol], [500, .3]);
  assert.equal((await p.xin('quay')).st, 200); assert.equal((await p.xin('live/nap', { so: 200 })).st, 200); assert.equal((await p.xin('live/rut')).st, 200); khop(m.app);
});
const CUOC = { taixiu: { cua: 'tai', muc: 100 }, baucua: { cua: { bau: 100 } }, xocdia: { cua: { chan: 100 } }, longho: { cua: { d: 100 } }, baccarat: { cua: { p: 100 } }, sicbo: { cua: { tai: 100 } }, roulette: { cua: { red: 100 } }, keno: { muc: 100, so: [1, 2, 3] }, thabi: { muc: 100, lv: 'vua' } };
test('chơi được mọi trò, không ai ép được kết quả; ví, sổ cái, sổ dư khớp', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_choi', 1e6), choi = (tro, cuoc, x) => p.xin('choi', { ma: ma(), tro, cuoc, ...x }), dem = {};
  for (const tro of Object.keys(LUAT)) for (let i = 0; i < 3; i++) {
    const c = tro === 'duathu' ? { cua: { [L('DT')[0][0]]: 100 } } : tro === 'loto' ? { muc: 100, to: J(L('loTaoTo()')) } : CUOC[tro] ?? { muc: 100 };
    const r = await choi(tro, { ...c, kb: 'thang', sap: [1], bai: [[2, 0]] }, { kb: 'thang', sap: { q: [0] } }); if (r.st !== 200) { dem[tro] = r.j.error; break; } assert.equal(r.j.kb, null, tro); assert.equal(r.j.chip, p.w().chip); dem[tro] = 'ok';
  }
  assert.deepEqual(Object.entries(dem).filter(([, v]) => v !== 'ok'), []);
  // Buoc hai cua moi tro nhieu buoc phai duoc nhan va tinh that (200, khong phai chi ve lai man hinh). Van vua mo da nga ngu (toi trang, xi dach, dieu dut ngay) thi mo van khac.
  // Khong tro nao duoc mien; Dieu phai cho qua 1,01x (200 ms, trong buocMau) vi duoi muc do may chu chua cho thu
  for (const tro of Object.keys(NHIEU)) {
    let v; for (let i = 0; i < 60 && (!v || v.done); i++) { const r = await choi(tro, moMau(tro)); assert.equal(r.st, 200, tro + r.s); v = r.j.kq.live; khop(m.app); } assert.ok(!v.done, `${tro}: 60 ván đều xong ngay khi mở`);
    const k = await choi(tro, await buocMau(tro, v)); assert.equal(k.st, 200, tro + k.s); assert.ok(!k.j.kq.lai, `${tro}: bước hai không được tính`); const s = k.j.kq.live; assert.equal(s.van, v.van); assert.ok(s.done || s.buoc === v.buoc + 1, tro); assert.equal(k.j.chip, p.w().chip); khop(m.app);
    if (['maubinh', 'pokerdoi', 'lieng', 'hainhip', 'dieu'].includes(tro)) assert.equal(s.done, true, tro);
  }
  for (const tro of CA_TRO.filter(x => !['khongchien', 'thietgiap'].includes(x))) { /* hai tro chi co o DEV: test/xeban.test.js */ const c = J(theoCa(tro, {}, () => ({ ti: L('luLoai().map(luChet)'), hu: L(`TILE.hu.${tro} ?? null`) }))); assert.equal((await choi(tro, { viec: 'ban', ...c, dan: Array.from({ length: 20 }, () => [100, L(`luVg = '${tro}'; luLoai()[0].id`), 0]) })).st, 200, tro); assert.equal((await choi(tro, { viec: 'keo' })).st, 200); }
  khop(m.app); assert.equal(m.app.q('SELECT COUNT(*) n FROM choi_van WHERE kb IS NOT NULL').get().n, 0);
});
test('ván đã chốt mà ví chưa chứa nổi: LIVE không có bảng gh_ngay, bấm lại vẫn nhận đủ chip một lần', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_treo', 1e6); assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'gh!_%' ESCAPE '!'").get().n, 0);
  for (;;) {
    m.datVi(p, 1e6); const v = (await p.xin('choi', { ma: ma(), tro: 'hainhip', cuoc: { viec: 'mo', muc: 100, cua: 'tai' } })).j.kq.live, them = { viec: 'them', cua: 'tai', muc: 500, van: v.van, buoc: v.buoc };
    m.datVi(p, MAX - 5); if ((await p.xin('choi', { ma: ma(), tro: 'hainhip', cuoc: them })).st === 200) continue;
    m.datVi(p, 1000); const r = await p.xin('choi', { ma: ma(), tro: 'hainhip', cuoc: them }); assert.equal(r.st, 200, r.s); assert.ok(r.j.tra > 0); assert.equal(p.w().chip, 1000 - 500 + r.j.tra); assert.equal((await p.xin('choi', { ma: ma(), tro: 'hainhip', cuoc: them })).j.kq.lai, 1); assert.equal(p.w().chip, 500 + r.j.tra); break;
  }
  khop(m.app);
});

// Trinh duyet: g/net.js va g/choi.js that. goc: { moi, choi }
function trang(goi, ck, { choi, sua = () => {} }) {
  const X = require('../maychoi.js').nap(), ctx = X('globalThis'), d = X('document'), nghe = {}, ngheW = {}, gui = [], nho = new Map(), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  ctx.setTimeout = (f, ms) => { const h = setTimeout(f, ms / 100); h.unref(); return h; }; ctx.clearTimeout = clearTimeout; ctx.addEventListener = (k, f) => { ngheW[k] = f; }; ctx.location = { lan: 0, reload() { this.lan++; } }; ctx.sessionStorage = { getItem: k => nho.get(k) ?? null, setItem: (k, v) => nho.set(k, String(v)), removeItem: k => nho.delete(k) }; ctx.MutationObserver = class { observe() {} }; ctx.CustomEvent = class {};
  ctx.fetch = async (p, o = {}) => { const b = o.body && JSON.parse(o.body); gui.push([p, b]); const r = await goi(o.method || 'GET', p.replace(/^\//, ''), b, ck); return { ok: r.st === 200, status: r.st, json: async () => r.j }; };
  d.documentElement = { dataset: { api: '', moi: 'LIVE', ban: 'ban-cu' } }; d.addEventListener = (k, f) => { nghe[k] = f; }; d.dispatchEvent = () => {}; d.head = d.body;
  X('var views = { checkin() {} }, leave = () => {}, lobby = () => {}, applyCfg = c => { CFG = c; }; window.onSave = undefined'); X(doc('g/net.js').replace(/\bsave\(\)/g, 'window.onSave()')); if (choi) X(doc('g/choi.js'));
  return { X, gui, tai: () => ctx.location.lan, vao: () => nghe.DOMContentLoaded(), hoi: () => ngheW.online() };
}
const cho = async (f, ten) => { for (let i = 0; i < 300; i++) { if (f()) return; await new Promise(r => setTimeout(r, 10)); } assert.fail(ten); };
test('trình duyệt ở LIVE bật cờ: Casino Live không gọi đường cam kết không có, chơi được', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_duyet', 10000), n = trang(m.goi, p.ck, { choi: true }); await n.vao(); await cho(() => n.X('choiMayChu.co()'), 'chưa vào'); assert.equal(n.tai(), 0);
  n.X("var kqThu; choiMayChu.dat('taixiu', { cua: 'tai', muc: 100 }).then(r => { kqThu = r; })"); await cho(() => n.X('kqThu')); assert.equal(n.X('kqThu.ok'), true, n.X('kqThu.error')); assert.equal(n.X('w.chip'), p.w().chip); assert.ok(n.gui.some(([u]) => u.includes('congbang/camket')));
  await n.X("window.fetch('/api/live/dat', { method: 'POST', body: JSON.stringify({ uid: 1, ban: 'longho', van: 7, ma: 'lenh-thu-0001', cua: { d: 100 } }) })"); assert.ok(!n.gui.some(([u]) => u.includes('congbang/live'))); assert.equal(n.gui.find(([u]) => u === '/api/live/dat')[1].camKet, undefined);
});
test('tab mở từ trước khi đổi cờ: gặp 409 hay đăng nhập là tải lại ngay, không chờ lần hỏi kế tiếp; không gửi ví thiếu chip', async t => {
  // Tab cu cua luc TAT (khong co g/choi.js), may chu nay da BAT
  const m = await mo(t), p = await m.nguoi('tab_cu', 3000), giau = { ...p.w(), chip: 9e6 }; let che = true;
  const goi = async (k, u, b, ck) => { const r = await m.goi(k, u, b, ck); if (che && r.j) { delete r.j.khoaVi; } return r; }, n = trang(goi, p.ck, { choi: false }); await n.vao(); await cho(() => n.X('choiMayChu.co()')); assert.equal(n.tai(), 0);
  che = false; m.app.q('UPDATE players SET ver = ver + 1').run(); n.X(`w.chip = ${giau.chip}; window.onSave()`); await cho(() => n.tai() === 1, 'không tải lại sau 409'); assert.ok(n.gui.some(([u, b]) => u === '/api/save' && b.w.chip === giau.chip)); assert.equal(p.w().chip, 3000);
  // Tab cua luc BAT (co g/choi.js), may chu nay da TAT
  const k = await mo(t, false), q = await k.nguoi('tab_moi', 0, { ...blank(), chip: 4000 }); let bat = true;
  const goi2 = async (a, u, b, ck) => { const r = await k.goi(a, u, b, ck); if (bat && r.j) r.j.khoaVi = { cai: ['sound'], ve: [] }; return r; }, x = trang(goi2, q.ck, { choi: true }); await x.vao(); await cho(() => x.X('choiMayChu.co()')); assert.equal(x.tai(), 0);
  bat = false; k.app.q('UPDATE players SET ver = ver + 1').run(); x.X('w.sound = !w.sound; window.onSave()'); await cho(() => x.tai() === 1, 'không tải lại khi đã tắt'); assert.equal(q.w().chip, 4000);
});

test('gói đóng thật từ dong-goi.js: tắt, bật, tắt trên cùng dữ liệu; lệnh tay theo đúng cờ; sao lưu hỏng thì không mở máy', async t => {
  const goi = path.join(tam(t), 'goi'), dir = tam(t); require('../dong-goi.js').dongGoi(goi); for (const f of ['g/choi.js', 'choi.js', 'chuyenvi.js']) assert.ok(fs.existsSync(path.join(goi, f)), f);
  const env = co => { const { NODE_TEST_CONTEXT: _, ...e } = process.env; return { ...e, HOST: '', OMEGAVI_DATA: dir, MAY_CHU_GIU_CHIP: co }; }, lenh = (co, ...a) => spawnSync(process.execPath, ['server.js', ...a], { cwd: goi, env: { ...env(co), PORT: '0' }, input: 'mat-khau-quan-tri-1\n', encoding: 'utf8', timeout: 60000 });
  const chay = async co => {
    const cong = await new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); }), p = spawn(process.execPath, ['server.js'], { cwd: goi, env: { ...env(co), PORT: String(cong) } }), o = { ra: '', loi: '' }; p.stdout.on('data', x => { o.ra += x; }); p.stderr.on('data', x => { o.loi += x; }); t.after(() => p.kill('SIGKILL'));
    const goc = `http://127.0.0.1:${cong}`; let s; for (let i = 0; i < 150 && !s && p.exitCode === null; i++) { await new Promise(r => setTimeout(r, 100)); s = await fetch(goc + '/api/state').then(r => r.json(), () => null); } assert.equal(s?.moiTruong, 'LIVE', o.loi);
    return { s, o, xin: async (m, u, b, ck = '') => { const r = await fetch(goc + u, { method: m, headers: { cookie: ck, origin: goc, 'content-type': 'application/json' }, body: b && JSON.stringify(b) }); return { st: r.status, j: await r.json().catch(() => null), ck: r.headers.getSetCookie()[0]?.split(';')[0] }; }, tat: () => new Promise(r => { p.once('exit', r); p.kill('SIGTERM'); }) };
  };
  let a = await chay('0'); assert.equal(a.s.khoaVi, undefined); assert.equal((await a.xin('GET', '/g/choi.js')).st, 404); assert.equal((await a.xin('POST', '/api/choi', {})).st, 404); assert.doesNotMatch(a.o.ra, /Đã chuyển/);
  const r = await a.xin('POST', '/api/register', { name: 'nguoi_goi', pass: MK, w: { ...blank(), chip: 2000, live: { xidach: { bet: 300 } } } }), id = r.j.user.id; let ver = r.j.ver;
  const khoa = lenh('1'); assert.equal(khoa.status, 1); assert.match(khoa.stderr, /chương trình khác đang mở dữ liệu/); await a.tat(); // may chu cu con chay
  assert.equal(lenh('0', '--tao-admin', 'sep').status, 0); assert.equal(lenh('0', '--vai-tro', 'sep', 'hotro', '--ha-chu-cuoi').status, 0); const lech = lenh('1', '--vai-tro', 'sep', 'chu'); assert.equal(lech.status, 1); assert.match(lech.stderr, /MAY_CHU_GIU_CHIP đang bật/);
  fs.writeFileSync(path.join(dir, 'sao-luu'), 'x'); const hong = lenh('1'); assert.equal(hong.status, 1); assert.ok(hong.stderr); fs.rmSync(path.join(dir, 'sao-luu')); assert.equal(lenh('la').status, 1);
  a = await chay('1'); assert.match(a.o.ra, /Đã chuyển sang chế độ máy chủ giữ chip: đóng 1 ván dở, hoàn 300 chip/); assert.ok(a.s.khoaVi); assert.equal((await a.xin('GET', '/g/choi.js')).st, 200); for (const u of ['/dev', '/api/dev/trang', '/choi.js']) assert.equal((await a.xin('GET', u)).st, 404, u);
  let w = (await a.xin('GET', '/api/state', null, r.ck)).j; assert.equal(w.w.chip, 2300); assert.ok(w.ver > ver); const c = await a.xin('POST', '/api/choi', { uid: id, ver: w.ver, ma: ma(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 } }, r.ck); assert.equal(c.st, 200, JSON.stringify(c.j)); await a.tat();
  assert.equal(lenh('1', '--vai-tro', 'sep', 'chu').status, 0); assert.match(lenh('0', '--vai-tro', 'sep', 'chu').stderr, /MAY_CHU_GIU_CHIP đang tắt/); for (const [x, y] of [['1', '--sao-luu'], ['0', '--kiem-nhat-ky']]) assert.equal(lenh(x, y).status, 0, y);
  a = await chay('1'); assert.doesNotMatch(a.o.ra, /Đã chuyển/); await a.tat(); a = await chay(''); assert.match(a.o.ra, /Đã chuyển sang chế độ trình duyệt giữ chip/); w = (await a.xin('GET', '/api/state', null, r.ck)).j; assert.equal(w.w.chip, c.j.chip); assert.equal((await a.xin('PUT', '/api/save', { uid: id, ver: w.ver, w: { ...w.w, chip: 5 } }, r.ck)).st, 200); await a.tat();
});
