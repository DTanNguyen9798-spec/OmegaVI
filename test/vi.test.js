// Ví khóa ở máy chủ (vi.js) và sổ cái (socai.js): chỉ ở DEV. Hai đường docs/danh-gia-he-thong.md đã thử được phải bị chặn.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), { DatabaseSync } = require('node:sqlite'), { spawnSync } = require('node:child_process');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), VI = require('../vi.js'), ROOT = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// Windows: tep co so du lieu vua dong co the con bi giu mot luc. Chi bo qua dung ba ma loi nay va chi o buoc don thu muc tam
const donTam = d => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) { if (!['EPERM', 'EBUSY', 'ENOTEMPTY'].includes(e.code)) throw e; } };
const MK = 'mat-khau-thu-1', ngay = () => new Date().toLocaleDateString('sv');
async function mo(t, { dev = true, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vi-')) } = {}) {
  const app = (dev ? taoDev : create)({ dir, limits: { register: 1e5 } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); let dong = false;
  const tat = async () => { if (!dong) { dong = true; await app.close(); } }; t.after(async () => { await tat(); donTam(dir); });
  const o = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; }; };
  const vi = id => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w), ver = id => app.q('SELECT ver FROM players WHERE id = ?').get(id).ver;
  const nguoi = async (name, chip = 0, w) => {
    const g = khach(), r = await g('POST', 'api/register', { name, pass: MK, ...(w && { w }) }); assert.equal(r.status, 200, r.chu); const id = r.j.user.id;
    if (chip) await g('POST', 'api/dev/chip', { viec: 'credit', pid: id, loai: 'chip', so: chip, key: crypto.randomUUID() });
    return { id, g, vi: () => vi(id), ver: () => ver(id), xin: (p, b) => g('POST', 'api/' + p, { uid: id, ver: ver(id), ...b }), luu: w => g('PUT', 'api/save', { uid: id, ver: ver(id), w }) };
  };
  const quan = async () => { await setAdmin(app, 'quan_ly', MK); const g = khach(); await g('POST', 'api/admin/login', { name: 'quan_ly', pass: MK }); return g; };
  return { app, dir, khach, nguoi, quan, vi, tat };
}
const khop = app => { const r = app.soCai.doiChieu(); assert.deepEqual([r.lech, r.dut, r.khongRo], [[], [], []]); return r; };
const lyDo = (app, id) => app.soCai.cua(id, 200).reverse().map(x => [x.lydo, x.dv, x.so, x.sau]);

test('DEV: PUT /api/save không ghi được chip, điểm, số ván hay ván đang dở; cài đặt vẫn lưu', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_mot', 1000), cu = p.vi();
  const r = await p.luu({ ...cu, chip: 9e9, free: 1e6, paid: 5, locked: 5, spins: 99, spun: '', doi: 100, devCong: 1e6, devBu: 1e6, played: 50, streak: 7, day: ngay(), claims: {}, prog: { a: 9 }, so: { taixiu: [1, 1e6, 1] }, log: [['taixiu', 1e6]], tui: { khung: ['vang'] },
    live: { xidach: { bet: 1e6, done: true, back: 1e6 }, luoi: { bet: 0, back: 1e6, shots: 1, air: 0, airN: 0, got: {} }, roulette: { done: false, bet: 1e6 } }, fav: ['taixiu'], sound: false, vol: .4, lung_tung: 1 });
  assert.equal(r.status, 200); const w = p.vi();
  for (const k of ['chip', 'free', 'paid', 'locked', 'spins', 'spun', 'played', 'streak', 'day', 'claims', 'prog', 'log', 'live', 'devCong', 'devBu']) assert.deepEqual(w[k], cu[k], k);
  assert.deepEqual([w.so, w.tui, w.lung_tung, w.doi || 0], [{}, undefined, undefined, 0]); assert.deepEqual([w.fav, w.sound, w.vol], [['taixiu'], false, .4]);
  assert.match(m.app.q("SELECT nd FROM nghi_van WHERE ma = 'ghi_vi'").get().nd, /chip = 9000000000/);
  for (const x of [null, [], 'x', { vol: 5 }, { fav: [1] }, { fav: '__proto__' }, { sound: 1 }, { dvHist: [[1]] }]) assert.equal((await p.luu(x)).status, 400, JSON.stringify(x));
  // Bang cau cua ban cuoc va dau giu la van luu duoc, khong kem chip
  await p.luu({ live: { roulette: { done: true, hist: [1, 2], last: { n1: 10 }, bet: 5e6, back: 9 } } }); assert.deepEqual(p.vi().live.roulette, { done: true, hist: [1, 2], last: { n1: 10 } });
  khop(m.app);
});

test('DEV: đăng ký mang chip giả thì không vào tài khoản, không nạp được vào Casino Live', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_gia', 0, { ...blank(), chip: 5e8, free: 1e6, spins: 50, claims: { chao: '2020-01-01' } });
  assert.deepEqual([p.vi().chip, p.vi().free, p.vi().spins], [0, 0, 0]);
  const nap = so => p.xin('live/nap', { so }); assert.equal((await nap(1000)).status, 400);
  await p.luu({ ...p.vi(), chip: 5e8 }); assert.equal((await nap(1000)).status, 400, 'tự ghi chip rồi nạp cũng không được');
  assert.equal(m.app.q('SELECT TOTAL(chip) n FROM lv_vi').get().n, 0);
  assert.equal((await p.xin('claim', { id: 'chao' })).status, 200, 'tài khoản mới nhận quà chào'); assert.equal(p.vi().chip, 500);
  assert.equal((await nap(200)).status, 200); assert.equal((await p.xin('live/rut', {})).status, 200); assert.equal(p.vi().chip, 500);
  assert.deepEqual(lyDo(m.app, p.id).filter(x => x[1] === 'chip'), [['dau', 'chip', 0, 0], ['qua', 'chip', 500, 500], ['live', 'chip', -200, 300], ['live', 'chip', 200, 500]]); khop(m.app);
});

test('LIVE chưa đổi: ví vẫn do trình duyệt gửi, khách mang chip vào, không có đường, bảng hay cờ nào của ví khóa', async t => {
  const m = await mo(t, { dev: false }), p = await m.nguoi('nguoi_live', 0, { ...blank(), chip: 700 }); assert.equal(p.vi().chip, 700);
  assert.equal((await p.luu({ ...p.vi(), chip: 650, played: 1, log: [['taixiu', -50]] })).status, 200); assert.equal(p.vi().chip, 650);
  for (const x of ['quay', 'doidiem', 'dev/nap', 'choi']) assert.equal((await p.xin(x)).status, 404, x);
  assert.equal((await p.g('GET', 'api/state')).j.khoaVi, undefined); assert.equal((await p.g('GET', 'api/admin/socai')).status, 404);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'so!_cai%' ESCAPE '!'").get().n, 0);
  for (const f of ['vi.js', 'socai.js', 'choi.js']) assert.equal((await p.g('GET', f)).status, 404, f);
});

test('vòng quay và đổi điểm: máy chủ rút, đúng lượt, gửi cùng lúc chỉ tính một lần', async t => {
  assert.ok(doc('app.js').includes(`const PRIZES = ${JSON.stringify(VI.PRIZES).replaceAll(',', ', ')};`));
  const m = await mo(t), p = await m.nguoi('nguoi_quay'), v = p.ver();
  const r = await Promise.all(Array.from({ length: 6 }, () => p.xin('quay', { ver: v, i: 5, diem: 1e6 }))), ok = r.filter(x => x.status === 200); assert.equal(ok.length, 1);
  assert.equal(ok[0].j.diem, VI.PRIZES[ok[0].j.i]); assert.deepEqual([p.vi().free, p.vi().spun], [ok[0].j.diem, ngay()]); assert.equal((await p.xin('quay')).status, 400, 'hết lượt');
  await p.luu({ spun: '' }); assert.equal((await p.xin('quay')).status, 400, 'xóa ngày quay không có tác dụng');
  m.app.tx(() => { const w = p.vi(); w.spins = 1; w.free = 5; w.paid = 10; w.locked = 90; m.app.lyDo(p.id, 'diem', 105 - ok[0].j.diem, 'thu'); m.app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify(w), p.id); });
  const q2 = await p.xin('quay'); assert.equal(q2.status, 200); assert.equal(p.vi().spins, 0); m.app.tx(() => { const w = p.vi(); w.free = 5; m.app.lyDo(p.id, 'diem', -q2.j.diem, 'thu'); m.app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify(w), p.id); });
  const v2 = p.ver(), d = await Promise.all([1, 2, 3].map(() => p.xin('doidiem', { ver: v2 }))); assert.equal(d.filter(x => x.status === 200).length, 1);
  assert.deepEqual([p.vi().chip, p.vi().free, p.vi().paid, p.vi().locked], [100, 0, 5, 90]); assert.equal((await p.xin('doidiem')).status, 400, 'điểm khóa không đổi được');
  khop(m.app);
});

test('sổ cái: mỗi lần đổi chip một dòng có lý do, chỉ ghi thêm, tổng khớp ví qua mọi nguồn', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('nguoi_so', 50000), key = () => crypto.randomUUID();
  await a('POST', 'api/admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 100, reason: 'tặng thử', key: key() }); await a('POST', 'api/admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'diem', so: 30, reason: 'tặng thử', key: key() });
  await p.xin('checkin'); await p.xin('claim', { id: 'chao' }); await p.xin('code', { code: JSON.parse(m.app.q('SELECT json FROM config').get().json).promos.find(x => x.type === 'code').code }); await p.xin('quay'); await p.xin('doidiem'); await p.xin('dev/nap', { kieu: 'cong' }); await p.xin('dt/mua', { goi: 'mam', dau: require('../dautu.js').dauGoi(require('../dautu.js').MAC_DINH.goi[0]), key: key() });
  for (let i = 0; i < 5; i++) assert.equal((await p.xin('choi', { ma: key(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 } })).status, 200);
  // Xi dach chia ra hoa ngay thi chip khong doi, so khong co dong: chia lai
  for (let i = 0; i < 5 && !lyDo(m.app, p.id).some(x => x[0] === 'van:xidach'); i++) assert.equal((await p.xin('choi', { ma: key(), tro: 'xidach', cuoc: { viec: 'mo', muc: 100 } })).status, 200);
  const co = new Set(lyDo(m.app, p.id).map(x => x[0])); for (const l of ['dau', 'dev', 'quantri', 'diemdanh', 'qua', 'ma', 'vongquay', 'doidiem', 'dautu', 'van:taixiu', 'van:xidach']) assert.ok(co.has(l), l + ' thiếu trong ' + [...co]);
  khop(m.app); assert.throws(() => m.app.q('DELETE FROM so_cai').run(), /chi them/); assert.throws(() => m.app.q('UPDATE so_cai SET so = 1').run(), /chi them/);
  // Giao dich hong thi so va vi cung lui
  const n = m.app.soCai.doiChieu().dong; assert.throws(() => m.app.tx(() => { m.app.lyDo(p.id, 'chip', 5, 'x'); m.app.q("UPDATE players SET w = json_set(w, '$.chip', 5) WHERE id = ?").run(p.id); throw new Error('hong'); }), /hong/); assert.equal(m.app.soCai.doiChieu().dong, n); khop(m.app);
  // Sua thang vi trong co so du lieu: chua ghi thi lech, giao dich sau ghi thanh dong khong ro nguon
  const chip = p.vi().chip; m.app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip + 777, p.id); assert.deepEqual(m.app.soCai.doiChieu().lech.map(x => [x.id, x.vi - x.so]), [[p.id, 777]]);
  await p.xin('dev/nap', { kieu: 'cong' }); const r = (await a('GET', 'api/admin/socai')).j; assert.deepEqual([r.lech, r.khongRo], [[], [{ id: p.id, dv: 'chip', n: 1, so: 777 }]]);
  assert.equal((await a('GET', `api/admin/socai/nguoi?id=${p.id}`)).j.dong[0].sau, p.vi().chip); assert.equal((await p.g('GET', 'api/admin/socai')).status, 401);
});

test('đối chiếu: ra đúng như cách đếm bằng SQL trên sổ bị phá; máy chủ đếm ở luồng phụ, không đứng', async t => {
  const m = await mo(t), a = await m.quan(), { app } = m, { q, db } = app, ds = []; for (let i = 0; i < 5; i++) ds.push(await m.nguoi('nguoi_dc' + i, 1000 + i));
  const them = db.prepare("INSERT INTO so_cai(at, pid, dv, so, lydo, ma, sau) VALUES(1, ?, 'chip', ?, ?, NULL, ?)"); db.exec('BEGIN');
  const du = ds.map(p => p.vi().chip); for (let k = 0; k < 25000; k++) { const i = k % 5, n = k % 7 - 3; du[i] += n; them.run(ds[i].id, n, k % 9000 ? 'van:taixiu' : 'khong_ro', du[i]); }
  ds.forEach((p, i) => q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(du[i], p.id)); q('DELETE FROM so_cai_cho').run(); db.exec('COMMIT');
  assert.deepEqual([app.soCai.doiChieu().lech, app.soCai.doiChieu().dut], [[], []]);
  // Pha: sua mot dong o giua, xoa mot dong, doi vi, bo so du cua mot nguoi
  db.exec('DROP TRIGGER so_cai_upd; DROP TRIGGER so_cai_del'); const giua = q('SELECT id FROM so_cai WHERE pid = ? AND dv = ? ORDER BY id LIMIT 1 OFFSET 2000');
  q('UPDATE so_cai SET so = so + 5 WHERE id = ?').run(giua.get(ds[0].id, 'chip').id); q('DELETE FROM so_cai WHERE id = ?').run(giua.get(ds[1].id, 'chip').id + 5); q("DELETE FROM so_cai WHERE pid = ? AND dv = 'diem'").run(ds[2].id);
  q("UPDATE players SET w = json_set(w, '$.chip', 9007199254740991) WHERE id = ?").run(ds[3].id); q("UPDATE players SET w = json_remove(json_set(w, '$.free', 7), '$.locked') WHERE id = ?").run(ds[4].id); q('DELETE FROM so_cai_cho').run();
  const vi = { chip: "json_extract(p.w, '$.chip')", diem: "json_extract(p.w, '$.free') + json_extract(p.w, '$.paid') + COALESCE(json_extract(p.w, '$.locked'), 0)" }; // cach dem cu
  const chuan = { dong: q('SELECT COUNT(*) n FROM so_cai').get().n, nguoi: 5,
    lech: Object.entries(vi).flatMap(([dv, x]) => q(`SELECT p.id, p.name ten, '${dv}' dv, ${x} vi, COALESCE(s.so, 0) so FROM players p LEFT JOIN (SELECT pid, SUM(so) so FROM so_cai WHERE dv = '${dv}' GROUP BY pid) s ON s.pid = p.id WHERE s.so IS NULL OR s.so <> ${x} ORDER BY p.id LIMIT 100`).all()),
    dut: q('SELECT id, pid, dv FROM (SELECT id, pid, dv, so, sau, LAG(sau, 1, 0) OVER (PARTITION BY pid, dv ORDER BY id) truoc FROM so_cai) WHERE truoc + so <> sau ORDER BY pid, dv, id LIMIT 100').all(),
    khongRo: q("SELECT pid id, dv, COUNT(*) n, SUM(so) so FROM so_cai WHERE lydo = 'khong_ro' GROUP BY pid, dv ORDER BY MAX(id) DESC LIMIT 100").all(),
    lyDo: q('SELECT dv, lydo, COUNT(*) n, TOTAL(MAX(so, 0)) vao, TOTAL(MAX(-so, 0)) ra FROM so_cai GROUP BY dv, lydo ORDER BY dv, lydo').all() };
  const thuong = x => JSON.parse(JSON.stringify(x)); assert.deepEqual(thuong(app.soCai.doiChieu()), thuong(chuan));
  assert.ok(chuan.dut.length >= 2 && chuan.khongRo.length && ['0chip', '1chip', '2diem', '3chip', '4diem'].every(k => chuan.lech.some(x => x.id === ds[k[0]].id && x.dv === k.slice(1))), JSON.stringify(chuan.lech));
  // Duong quan tri: khong dem o luong chinh; hoi don dap thi chi them mot lan dem nua, ai cung nhan ket qua dung
  await new Promise(r => setTimeout(r, 100)); // phan dem o tren chiem luong lau: de ket noi giu san da het han kip dong
  const p0 = db.prepare; let quet = 0; db.prepare = s => { if (/FROM so_cai ORDER BY id$/.test(s)) quet++; return p0.call(db, s); };
  const kq = await Promise.all(Array.from({ length: 6 }, () => a('GET', 'api/admin/socai').catch(e => { throw e.cause ?? e; }))); db.prepare = p0;
  for (const r of kq) { assert.equal(r.status, 200); assert.deepEqual(r.j, thuong(chuan)); } assert.equal(quet, 0, 'máy chủ không quét cả sổ ở luồng chính');
  // Vi vua bi sua thang, chua giao dich nao ghi so: lan hoi nay phai bao lech du no duoc ghi 'khong_ro' ngay sau do
  q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(du[2] + 55, ds[2].id); const r = (await a('GET', 'api/admin/socai')).j; assert.deepEqual(r.lech.filter(x => x.id === ds[2].id && x.dv === 'chip').map(x => x.vi - x.so), [55]);
});

test('đối chiếu: sổ có dòng số lẻ từ bản cũ thì báo đúng dòng đó, không ném lỗi, không sửa sổ', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('nguoi_le', 1000), q2 = await m.nguoi('nguoi_nguyen', 500), { q, soCai } = m.app, goc = p.vi().chip;
  const them = (so, lydo, sau) => q("INSERT INTO so_cai(at, pid, dv, so, lydo, ma, sau) VALUES(1, ?, 'chip', ?, ?, NULL, ?) RETURNING id").get(p.id, so, lydo, sau).id;
  const le = [them(18517.5, 'napgia', goc + 18517.5), them(-0.5, 'khong_ro', goc + 18517)], sau = them(100, 'van:taixiu', goc + 18617); q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(goc + 18617, p.id); q('DELETE FROM so_cai_cho').run();
  const so = () => JSON.stringify(q('SELECT *, typeof(so) k FROM so_cai ORDER BY id').all()), truoc = so();
  const xem = r => { assert.deepEqual(r.dut, [{ id: le[0], pid: p.id, dv: 'chip', le: 18517.5 }, { id: le[1], pid: p.id, dv: 'chip', le: -0.5 }]); assert.ok(!r.dut.some(x => x.id === sau)); assert.deepEqual(r.lech, []); assert.deepEqual(r.lyDo.find(x => x.lydo === 'napgia'), { dv: 'chip', lydo: 'napgia', n: 1, vao: 18517, ra: 0 }); };
  xem(soCai.doiChieu()); xem(await soCai.doiChieuNen()); const r = await a('GET', 'api/admin/socai'); assert.equal(r.status, 200, r.chu); xem(r.j);
  // Gia tri hong han (chu, vo cuc) cung chi bao dong, khong lam hong ca lan dem
  const hong = [them('abc', 'x', 0), them(Infinity, 'x', 0)]; assert.deepEqual(soCai.doiChieu().dut.map(x => x.id).filter(x => hong.includes(x)), hong);
  assert.ok(so().startsWith(truoc.slice(0, -1)), 'dòng sổ giữ nguyên'); assert.ok(!soCai.doiChieu().dut.some(x => x.pid === q2.id));
});

test('sổ cái theo tùy chọn: LIVE không truyền thì không có; nối lại ghi phần đổi lúc tắt là luc_tat, không lẫn khong_ro, không ghi hai lần', async t => {
  const { openDb } = require('../server.js'), soCai = require('../socai.js').moSoCai, m = await mo(t, { dev: false }), dir = m.dir;
  const ten = ['nguoi_doi', 'nguoi_yen', 'nguoi_xoa'], id = []; for (const x of ten) id.push((await m.nguoi(x, 0, { ...blank(), chip: 1000, free: 50 })).id); await m.tat();
  const mo2 = (tuy, viec) => { const s = openDb(dir, tuy); try { return viec(s); } finally { s.db.close(); } }, bang = s => s.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'so!_cai%' ESCAPE '!'").get().n;
  const dong = (s, pid) => s.soCai.cua(pid, 200).reverse().map(x => [x.lydo, x.dv, x.so, x.sau]), dat = (s, pid, k, v) => s.q(`UPDATE players SET w = json_set(w, '$.${k}', ?) WHERE id = ?`).run(v, pid);
  for (const tuy of [undefined, false, {}, { laDev: false }, { noiLai: true }]) mo2(tuy, s => { assert.equal(s.soCai, undefined); assert.equal(s.lyDo, undefined); assert.equal(bang(s), 0); });
  mo2({ soCai }, s => { for (const p of id) assert.deepEqual(dong(s, p), [['dau', 'chip', 1000, 1000], ['dau', 'diem', 50, 50]]); });
  // Tat: may chu LIVE thuong, vi do trinh duyet khai; trigger mat (dung lai bang) thi van phai thay
  let moi; { const k = await mo(t, { dev: false, dir }); dat(k.app, id[0], 'chip', 700); k.app.db.exec('DROP TRIGGER so_cai_doi'); dat(k.app, id[0], 'free', 90); k.app.q('DELETE FROM so_cai_cho').run();
    moi = (await k.nguoi('nguoi_moi', 0, { ...blank(), chip: 20 })).id; k.app.q('DELETE FROM players WHERE id = ?').run(id[2]); assert.equal(k.app.soCai, undefined); await k.tat(); }
  const xem = s => {
    assert.deepEqual(dong(s, id[0]), [['dau', 'chip', 1000, 1000], ['dau', 'diem', 50, 50], ['luc_tat', 'chip', -300, 700], ['luc_tat', 'diem', 40, 90]]); assert.equal(dong(s, id[1]).length, 2);
    assert.deepEqual(dong(s, moi), [['dau', 'chip', 20, 20], ['dau', 'diem', 0, 0]]); assert.deepEqual(dong(s, id[2]).slice(2), [['xoa', 'chip', -1000, 0], ['xoa', 'diem', -50, 0]]); khop(s);
  };
  // Hong giua chung: lui het, mo lai ghi du tu dau
  mo2({}, s => s.db.exec("CREATE TRIGGER hong BEFORE INSERT ON so_cai WHEN NEW.lydo = 'xoa' BEGIN SELECT RAISE(ABORT, 'hong giua chung'); END")); assert.throws(() => openDb(dir, { soCai, noiLai: true }), /hong giua chung/);
  mo2({}, s => { assert.equal(s.q("SELECT COUNT(*) n FROM so_cai WHERE lydo = 'luc_tat'").get().n, 0); s.db.exec('DROP TRIGGER hong'); });
  mo2({ soCai, noiLai: true }, xem); mo2({ soCai, noiLai: true }, xem); mo2({ soCai }, xem);
  // Khong noi lai (so van bat): sua thang vi van lo ra la khong ro
  mo2({}, s => dat(s, id[1], 'chip', 1777)); mo2({ soCai }, s => assert.deepEqual(dong(s, id[1]).at(-1), ['khong_ro', 'chip', 777, 1777]));
  // Du lieu DEV va LIVE van khong mo nham, ke ca khi truyen tuy chon
  assert.throws(() => openDb(dir, { laDev: true, soCai }), /không có dấu Dev/);
});
test('đóng máy chủ thì tự dừng luồng đối chiếu đang chạy', async t => {
  const m = await mo(t); await m.nguoi('nguoi_dong', 100); const dang = m.app.soCai.doiChieuNen().then(() => 'xong', e => e.message);
  let lan = 0; const { dong } = m.app.soCai; m.app.soCai.dong = () => { lan++; assert.ok(m.app.db.isOpen, 'dừng luồng trước khi đóng dữ liệu'); return dong(); };
  await m.tat(); assert.equal(lan, 1); assert.ok(['xong', 'Luồng đối chiếu đã dừng'].includes(await dang));
});

test('mở lại dữ liệu DEV cũ: ví vào sổ bằng số dư đầu, ván dở của trình duyệt được trả chip một lần', async t => {
  let m = await mo(t); const p = await m.nguoi('nguoi_cu', 3000); m.app.qt; await m.tat();
  const db = new DatabaseSync(path.join(m.dir, 'omegavi.db')); // nhu ban truoc khi co so cai
  for (const x of ['so_cai_moi', 'so_cai_doi', 'so_cai_xoa']) db.exec(`DROP TRIGGER ${x}`); db.exec('DROP TABLE so_cai; DROP TABLE so_cai_cho');
  const w = p => ({ ...JSON.parse(p.w), chip: 2800, live: { xidach: { bet: 200, me: [], b: [], d: [] }, taixiu: { done: true } } }), h = db.prepare('SELECT w FROM players WHERE id = ?').get(p.id);
  db.prepare('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify(w(h)), p.id); db.prepare('UPDATE so_du SET cho = 200 WHERE pid = ?').run(p.id); db.close();
  const cu = m.dir; m = await mo(t, { dir: cu }); assert.equal(m.vi(p.id).chip, 3000); assert.equal(m.vi(p.id).live.xidach, undefined);
  assert.deepEqual(lyDo(m.app, p.id).filter(x => x[1] === 'chip'), [['dau', 'chip', 2800, 2800], ['hoanvan', 'chip', 200, 3000]]); khop(m.app);
  const s = m.app.q('SELECT chip, cho, live, so_chip FROM so_du WHERE pid = ?').get(p.id); assert.equal(s.chip + s.cho + s.live, s.so_chip);
  await m.tat(); m = await mo(t, { dir: cu }); assert.equal(m.vi(p.id).chip, 3000); assert.equal(m.app.soCai.cua(p.id).filter(x => x.dv === 'chip').length, 2);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'dev.js'), 'doichieu'], { encoding: 'utf8', env: { ...process.env, DEV_DATA: cu } }); assert.match(r.stdout, /tổng sổ khớp ví/);
});

// Me ca do trinh duyet giu (g/luoi.js: ban la tru ngay, trung la cong ngay): luc mo may chi vien con bay duoc hoan
const caDo = x => ({ done: false, bet: 0, back: 0, shots: 0, air: 0, airN: 0, got: {}, ...x });
async function moVanDo(t, chip, live, sua = {}) {
  let m = await mo(t); const p = await m.nguoi('nguoi_ca', 10000); await m.tat();
  const { dangGiu } = require('../quantri.js'), db = new DatabaseSync(path.join(m.dir, 'omegavi.db')), cho = dangGiu(live);
  for (const x of ['so_cai_moi', 'so_cai_doi', 'so_cai_xoa']) db.exec(`DROP TRIGGER ${x}`); db.exec('DROP TABLE so_cai; DROP TABLE so_cai_cho'); // ban truoc khi khoa vi
  db.prepare('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify({ ...JSON.parse(db.prepare('SELECT w FROM players WHERE id = ?').get(p.id).w), chip, live, ...sua }), p.id);
  db.prepare('UPDATE so_du SET cho = ?, so_chip = ? WHERE pid = ?').run(cho, chip + cho, p.id); db.close(); // so_du can luc trinh duyet con giu van
  const moLai = async () => { await m.tat(); m = await mo(t, { dir: m.dir }); };
  await moLai();
  return { id: p.id, moLai, vi: () => m.vi(p.id), so: () => lyDo(m.app, p.id).filter(x => x[1] === 'chip').map(x => [x[0], x[2]]),
    tro: () => m.app.q('SELECT tro, dat, tra, van FROM tro_nguoi WHERE pid = ? ORDER BY tro').all(p.id).map(x => Object.values(x)), nghi: () => m.app.q("SELECT nd, chip FROM nghi_van WHERE pid = ? AND ma = 'van_ket'").all(p.id),
    lech: () => { khop(m.app); const s = m.app.q('SELECT chip, cho, live, so_chip FROM so_du WHERE pid = ?').get(p.id); return [s.chip + s.cho + s.live - s.so_chip, s.cho]; } };
}
test('mở máy: mẻ cá dở chỉ hoàn đạn còn bay, phần đã bắn vào thống kê đặt, trả; sổ cân, mở lần hai không đổi', async t => {
  // [ten, vi, me, hoan, thong ke]: vi la so chip SAU khi da tru va cong tung vien
  for (const [ten, chip, me, hoan, dat, tra] of [
    ['thua', 7000, { bet: 3000, shots: 30 }, 0, 3000, 0],
    ['thắng', 14000, { bet: 1000, back: 5000, shots: 10, got: { buom: 10 } }, 0, 1000, 5000],
    ['có đạn bay', 8200, { bet: 2000, back: 200, shots: 20, air: 300, airN: 3, got: { com: 1 } }, 300, 1700, 200],
    ['có phí pháo', 4600, { bet: 5400, shots: 2, air: 200, airN: 1, phi: 5000 }, 200, 5200, 0],
    ['chỉ có phí pháo', 5000, { bet: 5000, phi: 5000 }, 0, 5000, 0],
    ['mọi viên còn bay', 9800, { bet: 200, shots: 2, air: 200, airN: 2 }, 200, 0, 0],
  ]) await t.test(ten, async t => {
    const k = await moVanDo(t, chip, { luoi: caDo(me) }), xem = () => {
      const w = k.vi(); assert.equal(w.chip, chip + hoan); assert.equal(w.live.luoi, undefined);
      assert.deepEqual(k.so(), [['dau', chip], ...(hoan ? [['hoanvan', hoan]] : [])]); assert.deepEqual(k.tro(), dat || tra ? [['luoi', dat, tra, 1]] : []);
      assert.deepEqual([w.so?.luoi, w.played, w.log], dat || tra ? [[dat, tra, 1], 1, [['luoi', tra - dat]]] : [undefined, 0, []]); assert.deepEqual(k.lech(), [0, 0]);
    };
    xem(); await k.moLai(); xem();
  });
});
test('mở máy: số đạn bay bịa (âm, lẻ, chữ, lớn hơn phần đạn) thì không hoàn, cả mẻ tính là đã bắn', async t => {
  for (const air of [-500, 0.5, 1001, 9e15, 1e300, '300', null, [300], { n: 1 }]) await t.test(JSON.stringify(air), async t => {
    const k = await moVanDo(t, 9000, { luoi: caDo({ bet: 1000, shots: 10, air, airN: 1 }) });
    assert.equal(k.vi().chip, 9000); assert.deepEqual(k.tro(), [['luoi', 1000, 0, 1]]); assert.deepEqual(k.lech(), [0, 0]);
  });
  await t.test('phí pháo không phải đạn bay', async t => { const k = await moVanDo(t, 4000, { luoi: caDo({ bet: 6000, phi: 5000, shots: 1, air: 6000, airN: 1 }) }); assert.equal(k.vi().chip, 4000); assert.deepEqual(k.lech(), [0, 0]); });
  for (const [ten, me] of [['đặt âm', { bet: -1000, air: -1000 }], ['đặt lẻ', { bet: 10.5, air: 10.5 }], ['thu âm', { bet: 1000, back: -5000, air: 1000 }]]) await t.test(ten, async t => {
    const k = await moVanDo(t, 9000, { luoi: caDo({ shots: 1, airN: 1, ...me }) }); assert.equal(k.vi().chip, 9000); assert.deepEqual(k.vi().live, {}); assert.deepEqual(k.tro(), []);
  });
});
test('mở máy: nhiều ván dở lẫn trò thường, mẻ thắng không ăn vào phần hoàn của trò khác, ván máy chủ giữ thì để yên', async t => {
  const may = { may: 1, bet: 400, done: false }, k = await moVanDo(t, 9000, { luoi: caDo({ bet: 1000, back: 6000, shots: 10, air: 100, airN: 1, got: { map: 1 } }), vucsau: caDo({ bet: 700, shots: 7, air: 0 }), xidach: { bet: 200, me: [], b: [], d: [] }, sicbo: { bets: [{ n: 100 }, { n: 50 }] }, taixiu: { done: true }, leothap: may });
  const xem = () => { const w = k.vi(); assert.equal(w.chip, 9000 + 100 + 200 + 150); assert.deepEqual(w.live, { taixiu: { done: true }, leothap: may }); assert.deepEqual(k.so(), [['dau', 9000], ['hoanvan', 450]]);
    assert.deepEqual(k.tro(), [['luoi', 900, 6000, 1], ['vucsau', 700, 0, 1]]); assert.equal(w.played, 2); assert.deepEqual(k.lech(), [0, 400]); };
  xem(); await k.moLai(); xem();
});
test('mở máy: ván dở có số quá lớn thì đóng ván, không cộng, báo quản trị; ván khác vẫn hoàn, không kẹt mãi', async t => {
  const to = Number.MAX_SAFE_INTEGER, k = await moVanDo(t, 5000, { xidach: { bet: to }, leothap: { bet: 300 } });
  const xem = () => { assert.equal(k.vi().chip, 5300); assert.deepEqual(k.vi().live, {}); assert.deepEqual(k.so(), [['dau', 5000], ['hoanvan', 300]]); const n = k.nghi(); assert.equal(n.length, 1); assert.match(n[0].nd, /xidach/); assert.equal(n[0].chip, to); };
  xem(); await k.moLai(); xem();
});

test('Bầu Cua, Xóc Đĩa: nặn bát và lịch sử lưu được khi ví khóa; giá trị lạ, ván dở và chip thì không', async t => {
  const { hopLuat } = require('../choi.js'), m = await mo(t), p = await m.nguoi('nguoi_nan', 1000), chip = p.vi().chip;
  for (const k of ['bau', 'cua', 'tom', 'ca', 'ga', 'nai']) assert.ok(hopLuat('Object.keys(BC)').includes(k)); assert.equal(hopLuat('Object.keys(BC).length'), 6);
  const bc = { done: true, ls: [['bau', 'cua', 'ca'], ['nai', 'nai', 'nai']] }, xd = { done: true, ls: [0, 1, 2, 3, 4] }, luu = live => p.luu({ live });
  assert.equal((await p.luu({ xdNan: true, bcNan: true, live: { baucua: bc, xocdia: xd } })).status, 200);
  assert.deepEqual([p.vi().xdNan, p.vi().bcNan, p.vi().live.baucua, p.vi().live.xocdia], [true, true, bc, xd]);
  for (const x of [{ xdNan: 1 }, { bcNan: 'true' }, { bcNan: null }]) assert.equal((await p.luu(x)).status, 400, JSON.stringify(x));
  const n = (k, v) => Array(k).fill(v), van = ['bau', 'cua', 'ca'];
  for (const v of [{ done: false, ls: [1] }, { done: 1, ls: [1] }, { ls: [1] }, { done: true }, { done: true, ls: 'x' }, { done: true, ls: { 0: 1 } }, { done: true, ls: n(21, 1) }, { done: true, ls: [5] }, { done: true, ls: [-1] }, { done: true, ls: [1.5] }, { done: true, ls: ['1'] }, { done: true, ls: [null] }, { done: true, ls: [[1]] }, { done: true, ls: [1], bet: 5e6 }, { done: false, bet: 1e6, ls: [] }, { done: true, ls: [1], may: 1 }]) { assert.equal((await luu({ xocdia: v })).status, 200); assert.deepEqual(p.vi().live.xocdia, xd, JSON.stringify(v)); }
  for (const v of [{ done: false, ls: [van] }, { done: true, ls: n(21, van) }, { done: true, ls: ['bau'] }, { done: true, ls: [['bau', 'cua']] }, { done: true, ls: [[...van, 'ga']] }, { done: true, ls: [['bau', 'cua', 'voi']] }, { done: true, ls: [['bau', 'cua', 'constructor']] }, { done: true, ls: [['bau', 'cua', ['ca']]] }, { done: true, ls: [['bau', 'cua', 1]] }, { done: true, ls: [van], back: 1e6 }]) { assert.equal((await luu({ baucua: v })).status, 200); assert.deepEqual(p.vi().live.baucua, bc, JSON.stringify(v)); }
  await luu({ baucua: { done: true, ls: n(20, van) }, xocdia: { done: true, ls: n(20, 4) } }); assert.deepEqual([p.vi().live.baucua.ls.length, p.vi().live.xocdia.ls.length], [20, 20]);
  assert.equal(p.vi().chip, chip); assert.equal(p.vi().played, 0); khop(m.app);
});

test('sảnh thật ở DEV: chơi Bầu Cua, Xóc Đĩa rồi mở lại trang thì còn lịch sử và ô Nặn bát', async () => {
  const { mayTam, moSanh } = require('../dev/angian.js'), may = await mayTam('dev');
  try {
    const ng = await may.moi({ chip: 1e5 }), c = await moSanh(may, ng); c.run('w.xdNan = w.bcNan = true; save()');
    for (let i = 0; i < 3; i++) for (const [tro, dat] of [['xocdia', "xdBets = { chan: 100 }"], ['baucua', "bets = { bau: 100 }"]]) { c.run(`${dat}; PLAY.${tro}()`); c.run("$('dlg').classList.contains = () => true; $('dlg').open = true"); c.bam('shake'); await c.yen(); await c.chay(9000); await c.yen(); }
    await c.luu(); const w = ng.vi(); assert.equal(w.chip, 1e5, 'lưu lịch sử không kèm chip'); assert.deepEqual([w.live.xocdia, w.live.baucua], [c.live('xocdia'), c.live('baucua')]); assert.deepEqual([w.live.xocdia.ls.length, w.live.baucua.ls.length], [3, 3]);
    const d = await moSanh(may, ng); assert.deepEqual([d.run('w.xdNan'), d.run('w.bcNan'), d.live('xocdia'), d.live('baucua')], [true, true, w.live.xocdia, w.live.baucua]); assert.equal(d.run('w.chip'), w.chip); assert.deepEqual([...c.loi, ...d.loi], []);
  } finally { await may.dong(); }
});

test('sảnh thật ở DEV: nút Quay, Đổi điểm và lưu cài đặt chạy qua máy chủ; form đăng ký không hỏi chuyển chip', async () => {
  const { mayTam, moSanh } = require('../dev/angian.js'), may = await mayTam('dev');
  try {
    const ng = await may.moi({ free: 30 }), c = await moSanh(may, ng);
    c.run('views.spin()'); c.bam('act'); await c.yen(); const w = ng.vi(); assert.ok(VI.PRIZES.includes(w.free - 30)); assert.equal(c.run('w.free'), w.free); assert.equal(c.run('spinsLeft()'), 0); await c.chay(4000); assert.match(c.run("$('out').textContent"), /Trúng \d+ điểm/);
    c.run('views.shop()'); c.bam('act'); await c.yen(); assert.equal(ng.vi().chip, w.chip + 100); assert.equal(c.run('w.chip'), ng.vi().chip); c.bam('act'); await c.yen(); assert.equal(ng.vi().chip, w.chip + 200);
    c.goi.length = 0; c.run("w.vol = .3; w.chip += 5; save()"); await c.luu(); assert.equal(c.goi.length, 1); const g = JSON.parse(c.goi[0]).w; assert.equal(g.vol, .3); assert.ok(!('chip' in g) && !('log' in g) && !('free' in g)); assert.equal(ng.vi().chip, w.chip + 200);
    assert.deepEqual(c.loi, []);
  } finally { await may.dong(); }
  assert.match(doc('g/net.js'), /khoa \? '<p class="rule">Chip chơi kiểu khách ở lại máy này/);
});
