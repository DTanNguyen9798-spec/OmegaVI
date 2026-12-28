// Chay lai tron bo choi, vi, noilai tren may chu LIVE bat MAY_CHU_GIU_CHIP (giuchip-nap.js thay taoDev), tru cac bai dua vao thu chi ban DEV co.
// Them: cac bai sanh va so cai cua vi.test.js can duong DEV, viet lai cho LIVE bat co.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), { execFile } = require('node:child_process');
const { create, openDb, setAdmin } = require('../server.js'), { chuyen } = require('../chuyenvi.js'), ROOT = path.join(__dirname, '..');

// Ten bai (dau ten la du) va ly do bo
const KB = 'kịch bản / ván sắp sẵn (dev/next) chỉ DEV';
const BO = {
  choi: [
    ['van sap san cua DEV', KB], ['lo 1: van sap san', KB], ['lo 2: van sap san', KB], ['lo 3: van sap san', KB], ['lo 4: van sap san', KB], ['lo 5: van sap san', KB],
    ['ban ca: kich ban DEV', KB], ['muc sanh doi giua van', KB], ['bai doi khang: van sap san', KB], ['vi sat tran: la quan tri xep', 'dev/ban'],
    ['lieng: muc qua', 'bảng gh (dev/gioihan)'], ['vi sat tran: cuoc them cua van treo', 'bảng gh (dev/gioihan)'],
  ],
  vi: [
    ['DEV: PUT /api/save', 'LIVE trả 409 thay vì bỏ qua trường lạ: live-giuchip.test.js'], ['sổ cái: mỗi lần đổi', 'dev/nap, đầu tư: viết lại dưới đây'], ['mở lại dữ liệu DEV cũ', 'lệnh node dev.js'],
    ['sảnh thật ở DEV: chơi Bầu Cua', 'đăng nhập nhanh DEV: viết lại dưới đây'], ['sảnh thật ở DEV: nút Quay', 'đăng nhập nhanh DEV: viết lại dưới đây'],
  ],
  noilai: [['Casino Live: gui lai cung ma', 'LIVE chưa có cam kết cho Casino Live']],
};
const thoat = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

for (const [ten, bo] of Object.entries(BO)) test(`cờ bật: chạy lại ${ten}.test.js, bỏ ${bo.length} bài riêng của DEV`, { timeout: 900000 }, async () => {
  const tep = `test/${ten}.test.js`, ma = fs.readFileSync(path.join(ROOT, tep), 'utf8');
  for (const [b] of bo) assert.ok(ma.includes(`test('${b}`), `${tep} không còn bài "${b}": sửa danh sách bỏ`);
  const { NODE_TEST_CONTEXT: _, ...env } = process.env;
  const r = await new Promise(ok => execFile(process.execPath, ['--require', './test/giuchip-nap.js', '--test', '--test-reporter=tap', '--test-timeout=300000', ...bo.map(([b]) => `--test-skip-pattern=^${thoat(b)}`), tep],
    { cwd: ROOT, env: { ...env, GIUCHIP_CHAYLAI: '1' }, maxBuffer: 1 << 27 }, (e, ra, loi) => ok({ ma: e ? e.code ?? e.signal : 0, ra: ra + loi })));
  const hong = r.ra.split('\n').flatMap((d, i, l) => /^\s*not ok/.test(d) ? l.slice(i, i + 14) : []).join('\n');
  assert.equal(r.ma, 0, hong || r.ra.slice(-3000)); assert.match(r.ra, /^# fail 0$/m); assert.ok(+/^# pass (\d+)$/m.exec(r.ra)[1] >= 10, 'chạy quá ít bài');
});

// ---- Viet lai cho LIVE bat co ----
async function may(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cl-')); await chuyen({ dir, bat: true, create, openDb, Err: Error, ghiNghi() {}, saoLuu: require('../saoluu.js').saoLuu });
  const app = create({ dir, giuChip: true, limits: { register: 1e5, ip: 1e9, nguoi: 1e9 } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const goi = async (method, p, body, { cookie = '' } = {}) => { const r = await fetch(goc + p, { method, headers: { cookie, origin: goc, 'content-type': 'application/json' }, body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body ?? {}) }), text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {} return { status: r.status, text, json, cookie: r.headers.getSetCookie()[0]?.split(';')[0] }; };
  const q = (...a) => app.q(...a), vi = id => JSON.parse(q('SELECT w FROM players WHERE id = ?').get(id).w), ver = id => q('SELECT ver FROM players WHERE id = ?').get(id).ver;
  let so = 0;
  const moi = async ({ chip = 0, free = 0 } = {}) => {
    const r = await goi('POST', '/api/register', { name: `cl_${++so}`, pass: 'mat-khau-thu-1' }); assert.equal(r.status, 200, r.text); const id = r.json.user.id, { cookie } = r;
    if (chip || free) app.tx(() => { const w = vi(id); if (chip) { app.lyDo(id, 'chip', chip - w.chip, 'quantri'); app.qt.nguon(id, 'thu', 'chip', 0); q('UPDATE so_du SET so_chip = so_chip + ? WHERE pid = ?').run(chip - w.chip, id); w.chip = chip; } if (free) { app.lyDo(id, 'diem', free - w.free, 'quantri'); app.qt.nguon(id, 'thu', 'diem', 0); q('UPDATE so_du SET so_diem = so_diem + ? WHERE pid = ?').run(free - w.free, id); w.free = free; } q('UPDATE players SET w = ?, ver = ver + 1 WHERE id = ?').run(JSON.stringify(w), id); });
    return { id, cookie, vi: () => vi(id), xin: (d, b = {}) => goi('POST', '/api/' + d, { uid: id, ver: ver(id), ...b }, { cookie }) };
  };
  return { app, goi, moi };
}
const khop = app => { const r = app.soCai.doiChieu(); assert.deepEqual([r.lech, r.dut, r.khongRo], [[], [], []]); };
// Sanh gia cua dev/angian.js nap dung cac tep cua index.html; may chu bat co chen them g/choi.js
async function sanh(m, ng) {
  const c = await require('../dev/angian.js').moSanh(m, ng); c.run('globalThis.CustomEvent = class { constructor(type, o) { Object.assign(this, { type }, o); } }'); c.run(fs.readFileSync(path.join(ROOT, 'g/choi.js'), 'utf8')); assert.equal(c.run('choiMayChu.co()'), true); return c;
}

test('cờ bật: sổ cái ghi đúng lý do cho mọi nguồn đổi chip của LIVE, chỉ ghi thêm, admin xem khớp ví', async t => {
  const m = await may(t), p = await m.moi({ chip: 50000 }), key = () => crypto.randomUUID();
  await setAdmin(m.app, 'quan_ly', 'mat-khau-thu-1'); const ck = (await m.goi('POST', '/api/admin/login', { name: 'quan_ly', pass: 'mat-khau-thu-1' })).cookie, quan = (k, u, b) => m.goi(k, '/api/' + u, b, { cookie: ck });
  for (const [dv, so] of [['chip', 100], ['diem', 30]]) assert.equal((await quan('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv, so, reason: 'tặng thử', key: key() })).status, 200);
  const ma = JSON.parse(m.app.q('SELECT json FROM config').get().json).promos.find(x => x.type === 'code').code;
  for (const [d, b] of [['checkin'], ['claim', { id: 'chao' }], ['code', { code: ma }], ['quay'], ['doidiem'], ['live/nap', { so: 100 }], ['live/rut']]) { const r = await p.xin(d, b); assert.equal(r.status, 200, d + r.text); }
  for (let i = 0; i < 5; i++) assert.equal((await p.xin('choi', { ma: key(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 } })).status, 200);
  // Hoa ngay luc chia (hai ben cung xi dach) thi vi khong doi nen so cai khong co dong nao: mo van khac
  for (let i = 0, hoa = true; hoa && i < 20; i++) { const r = await p.xin('choi', { ma: key(), tro: 'xidach', cuoc: { viec: 'mo', muc: 100 } }); assert.equal(r.status, 200, r.text); const x = JSON.parse(r.text); hoa = !!x.kq.live.done && x.tra === x.dat; }
  const dong = (await quan('GET', `admin/socai/nguoi?id=${p.id}`)).json.dong, co = new Set(dong.map(x => x.lydo)); for (const l of ['quantri', 'diemdanh', 'qua', 'ma', 'vongquay', 'doidiem', 'live', 'van:taixiu', 'van:xidach']) assert.ok(co.has(l), l + ' thiếu trong ' + [...co]);
  assert.equal(dong.find(x => x.dv === 'chip').sau, p.vi().chip); const r = (await quan('GET', 'admin/socai')).json; assert.deepEqual([r.lech, r.dut, r.khongRo], [[], [], []]); khop(m.app);
  assert.throws(() => m.app.q('DELETE FROM so_cai').run(), /chi them/); assert.throws(() => m.app.q('UPDATE so_cai SET so = 1').run(), /chi them/);
});

test('cờ bật, sảnh thật: Bầu Cua, Xóc Đĩa rồi mở lại trang còn lịch sử và ô Nặn bát; ví đúng như máy chủ', async t => {
  const m = await may(t), ng = await m.moi({ chip: 1e5 }), c = await sanh(m, ng); c.run('w.xdNan = w.bcNan = true; save()'); await c.luu();
  for (let i = 0; i < 3; i++) for (const [tro, dat] of [['xocdia', 'xdBets = { chan: 100 }'], ['baucua', 'bets = { bau: 100 }']]) { c.run(`${dat}; PLAY.${tro}()`); c.run("$('dlg').classList.contains = () => true; $('dlg').open = true"); c.bam('shake'); await c.yen(); await c.chay(9000); await c.yen(); }
  await c.luu(); const w = ng.vi(); assert.equal(m.app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ?').get(ng.id).n, 6, 'ván phải do máy chủ rút'); assert.equal(c.run('w.chip'), w.chip); assert.equal(w.chip, 1e5 + m.app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
  assert.deepEqual([w.live.xocdia.ls.length, w.live.baucua.ls.length], [3, 3]);
  const d = await sanh(m, ng); assert.deepEqual([d.run('w.xdNan'), d.run('w.bcNan'), d.live('xocdia'), d.live('baucua'), d.run('w.chip')], [true, true, w.live.xocdia, w.live.baucua, w.chip]); assert.deepEqual([...c.loi, ...d.loi], []); khop(m.app);
});

test('cờ bật, sảnh thật: nút Quay, Đổi điểm và lưu cài đặt chạy qua máy chủ, bản lưu không kèm tiền', async t => {
  const VI = require('../vi.js'), m = await may(t), ng = await m.moi({ free: 30 }), c = await sanh(m, ng);
  c.run('views.spin()'); c.bam('act'); await c.yen(); const w = ng.vi(); assert.ok(VI.PRIZES.includes(w.free - 30)); assert.equal(c.run('w.free'), w.free); assert.equal(c.run('spinsLeft()'), 0); await c.chay(4000); assert.match(c.run("$('out').textContent"), /Trúng \d+ điểm/);
  c.run('views.shop()'); c.bam('act'); await c.yen(); assert.equal(ng.vi().chip, w.chip + 100); assert.equal(c.run('w.chip'), ng.vi().chip);
  c.goi.length = 0; c.run('w.vol = .3; w.chip += 5; save()'); await c.luu(); assert.equal(c.goi.length, 1); const g = JSON.parse(c.goi[0]).w; assert.equal(g.vol, .3); assert.ok(!('chip' in g) && !('log' in g) && !('free' in g)); assert.equal(ng.vi().chip, w.chip + 100); assert.equal(ng.vi().vol, .3);
  assert.deepEqual(c.loi, []); khop(m.app);
});
