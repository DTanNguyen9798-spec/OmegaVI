// Ai duoc nhan khuyen mai nap (xacminhkm.js, guima.js): nho may khi xoa tai khoan, xac minh so, hai nguoi mot may, canh cao, khoa. Chi ban DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), { DatabaseSync } = require('node:sqlite');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { cauGui, guiMa, NHA } = require('../guima.js'), XM = require('../xacminhkm.js');
const { xoa } = require('./win.js');
const MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID(), MAY = /ov_may_dev=[\w-]+/;

// env: co DEV_XAC_MINH_SDT, DEV_GUI_MA doc mot lan luc mo may
async function mo(t, env = {}, { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xm-')), tao = taoDev } = {}) {
  const cu = {}; for (const k of ['DEV_XAC_MINH_SDT', 'DEV_GUI_MA']) { cu[k] = process.env[k]; delete process.env[k]; } Object.assign(process.env, env);
  let app; try { app = tao({ dir, limits: { register: 1e5, canDuyet: 1e13 } }); } finally { for (const k in cu) if (cu[k] === undefined) delete process.env[k]; else process.env[k] = cu[k]; }
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const o = `http://127.0.0.1:${app.server.address().port}`, q = app.q;
  let tat = false; const dong = async () => { if (!tat) { tat = true; await app.close(); } }; t.after(async () => { await dong(); xoa(dir); });
  const khach = (ck = '') => { const g = async (m, p, b) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }), h = new Map(ck.split('; ').filter(Boolean).map(x => x.split('=')));
    for (const x of r.headers.getSetCookie()) { const [k, v] = x.split(';')[0].split('='); if (/Max-Age=0/.test(x)) h.delete(k); else h.set(k, v); } ck = [...h].map(x => x.join('=')).join('; '); return { status: r.status, j: await r.json().catch(() => null) }; }; return { get: p => g('GET', p), post: (p, b) => g('POST', p, b), may: () => MAY.exec(ck)?.[0] ?? '', bo: () => { ck = ck.split('; ').filter(x => !MAY.test(x)).join('; '); } }; };
  // may: cookie may cua nguoi khac, tuc la ngoi cung trinh duyet
  const nguoi = async (ten, may = '') => { const c = khach(may), r = await c.post('register', { name: ten, pass: MK, w: blank() }); assert.equal(r.status, 200, JSON.stringify(r.j)); await c.post('ch/tuoi', { du18: true }); const id = r.j.user.id; q('INSERT INTO ch_nguoi(pid, ngay, thang) VALUES(?, 1e15, 1e15) ON CONFLICT(pid) DO UPDATE SET ngay = 1e15, thang = 1e15').run(id);
    return Object.assign(c, { id, ten, nhan: (gd, ds) => c.post('nr/km/nhan', { uid: id, gd, ds }), ma: so => c.post('nr/km/ma', { uid: id, so }), xn: ma => c.post('nr/km/xacnhan', { uid: id, ma }), km: async () => (await c.get('nr')).j.km, xoa: () => c.post('xoataikhoan', { uid: id, pass: MK }),
      khoa: () => !!q('SELECT locked FROM players WHERE id = ?').get(id).locked, xacMinh: async so => { lui(); const r = await c.ma(so); assert.equal(r.status, 200, JSON.stringify(r.j)); const x = await c.xn(r.j.maGia); assert.equal(x.status, 200, JSON.stringify(x.j)); } }); };
  let duyetNap = null; // quan ly thu hai: cong tay tren nguong 25.000 chip (naprut) can nguoi khac duyet
  const quan = async (ten = 'quan_ly', vai = 'chu') => { await setAdmin(app, ten, MK); q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200);
    const a = Object.assign(c, { lam: (p, b) => c.post('admin/nr/' + p, { reason: 'thử nghiệm', ...b }), xem: async () => (await c.get('admin/nr/km')).j, ct: async (x = {}) => { const r = await a.lam('km', { ten: 'Khuyến mãi thử', pt: 100, tran: 1e10, min: 1, tu: '', den: '', tile: 1, tinh: 'ca', don: true, lan: 1, suat: 100, bat: true, ...x }); assert.equal(r.status, 200, JSON.stringify(r.j)); return r.j.id; },
      nap: async (p, chip = 100000) => { const gd = Number(q("INSERT INTO nr_gd(at, ma, nguon, gui, key, tk, den, tien, chip, nd, pid, dau, vi, dv) VALUES(?, ?, 'nganhang', ?, ?, 1, 'x', ?, ?, ?, ?, 'xem', 'lon', 'dong')").run(Date.now(), 'T' + khoa(), p.id, khoa(), chip * 1000, chip, p.ten, p.id).lastInsertRowid), r = await a.lam('cong', { gd, pid: p.id }); if (r.status === 409 && r.j.choDuyet) { const b = duyetNap ??= await quan('nv_duyet_nap', 'quanly'); assert.equal((await b.post('admin/pt/duyet', { id: r.j.choDuyet, ok: true })).status, 200); } else assert.equal(r.status, 200, JSON.stringify(r.j)); return gd; } }); return a; };
  const lui = (ms = 6 * 60000) => { for (const b of ['nr_km_vp', 'nr_km_ma']) q(`UPDATE ${b} SET luc = luc - ?`).run(ms); }; // gia lap thoi gian troi qua
  const vp = pid => q('SELECT loai, viec FROM nr_km_vp WHERE pid = ? AND go IS NULL ORDER BY id').all(pid).map(x => `${x.loai}:${x.viec}`);
  return { app, q, dir, nguoi, quan, khach, dong, lui, vp };
}
const SDT = { DEV_XAC_MINH_SDT: '1' };

test('cờ: DEV mặc định tắt; ngoài DEV luôn bật, không biến nào tắt được, chưa có nhà cung cấp', async t => {
  assert.deepEqual([cauGui(true, {}).bat, cauGui(true, {}).nha.ma], [false, 'gia']); assert.equal(cauGui(true, SDT).bat, true); assert.equal(cauGui(true, { DEV_GUI_MA: 'khong_co' }).nha.ma, 'chua'); assert.equal(cauGui(true, { DEV_GUI_MA: 'constructor' }).nha.ma, 'chua');
  for (const env of [{}, { DEV_XAC_MINH_SDT: '0', DEV_GUI_MA: 'gia' }, SDT]) { const c = cauGui(false, env); assert.equal(c.bat, true); assert.equal(c.nha.ma, 'chua'); assert.equal(c.nha.sanSang, false); }
  await assert.rejects(guiMa(NHA.chua, {})); await assert.rejects(guiMa({ gui: () => new Promise(() => {}) }, {}, 20), /không trả lời/);
  // Lop kiem khi co so du lieu khong mang dau DEV: khong nhan duoc khuyen mai
  const db = new DatabaseSync(':memory:'); t.after(() => db.close()); db.exec("CREATE TABLE players(id INTEGER PRIMARY KEY, name TEXT, locked INTEGER); CREATE TABLE nr_km(pid INTEGER, km INTEGER)");
  class Err extends Error { constructor(s, m) { super(m); this.status = s; } } const xm = XM.gan({ store: { db, q: s => db.prepare(s), tx: f => f(), khoa: 'x', audit() {} }, Err, player: (n, fn) => fn, viec: (v, fn) => fn, dung() {}, env: { DEV_XAC_MINH_SDT: '0', DEV_GUI_MA: 'gia' } }); t.after(xm.dong);
  assert.throws(() => xm.kiem({}, { id: 1 }, []), e => e.status === 503 && /chưa có dịch vụ/.test(e.message)); assert.throws(() => xm.routes['POST /api/nr/km/ma']({ player: { id: 1 }, body: {} }), /chưa có dịch vụ/); assert.deepEqual([xm.cua(1).can, xm.cua(1).san], [true, false]);
});

test('LIVE: không bảng, không đường', async t => {
  const m = await mo(t, SDT, { tao: create }); assert.equal(m.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'nr!_%' ESCAPE '!'").get().n, 0); assert.deepEqual(Object.keys(m.app.routes).filter(k => /nr\//.test(k)), []);
});

test('cờ tắt: nhận khuyến mãi không hỏi số; nhà cung cấp chưa cấu hình cũng không sao', async t => {
  const m = await mo(t, { DEV_GUI_MA: 'chua' }), a = await m.quan(), id = await a.ct(), p = await m.nguoi('co_tat'); assert.deepEqual([(await p.km()).xm.can, (await a.xem()).sms.bat], [false, false]);
  assert.equal((await p.ma('0912345678')).status, 400); assert.equal((await p.nhan(await a.nap(p), [id])).status, 200); assert.equal((await p.km()).dang.length, 1);
});

test('cờ bật, chưa có nhà cung cấp: báo rõ, không ai nhận được; chơi và nạp vẫn bình thường', async t => {
  const m = await mo(t, { ...SDT, DEV_GUI_MA: 'chua' }), a = await m.quan(), id = await a.ct(), p = await m.nguoi('chua_co'), gd = await a.nap(p);
  for (const r of [await p.nhan(gd, [id]), await p.ma('0912345678')]) { assert.equal(r.status, 503); assert.match(r.j.error, /chưa có dịch vụ gửi mã/); } assert.deepEqual(m.vp(p.id), []); assert.equal((await a.xem()).sms.sanSang, false);
  assert.equal((await p.post('choi', { uid: p.id, ver: m.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, ma: khoa(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 } })).status, 200, 'không hỏi số của người chỉ chơi');
});

test('cờ bật: xác minh rồi mới nhận; chỉ lưu mã băm; số của người khác, mã sai, mã cũ đều không qua', async t => {
  const m = await mo(t, SDT), a = await m.quan(), id = await a.ct(), p = await m.nguoi('xac_minh'), y = await m.nguoi('nguoi_hai'), gd = await a.nap(p);
  let r = await p.nhan(gd, [id]); assert.equal(r.status, 403); assert.equal(r.j.canSdt, true); assert.equal((await p.ma('123')).status, 400);
  r = await p.ma('+84 912 345 678'); assert.equal(r.status, 200); assert.equal(r.j.duoi, '678'); const ma = r.j.maGia; assert.match(ma, /^\d{6}$/); assert.equal((await p.ma('0912345678')).status, 429, 'chưa đủ một phút');
  assert.equal((await y.xn(ma)).status, 400, 'mã của tài khoản khác'); const sai = String((+ma + 1) % 1e6).padStart(6, '0'); assert.equal((await p.xn(sai)).status, 400); assert.equal(m.q('SELECT sai FROM nr_km_ma').get().sai, 1, 'lần sai vẫn được đếm dù giao dịch lùi');
  await Promise.all(Array.from({ length: 6 }, () => p.xn(sai))); assert.equal((await p.xn(ma)).status, 400, 'sai 5 lần thì mã hết dùng, kể cả gửi song song');
  m.lui(); r = await p.ma('0912345678'); m.lui(11 * 60000); assert.equal((await p.xn(r.j.maGia)).status, 400, 'mã quá 10 phút'); await p.xacMinh('0912345678'); assert.equal((await p.nhan(gd, [id])).status, 200); assert.deepEqual(m.vp(p.id), []);
  r = await y.ma('0912345678'); assert.equal(r.status, 200); assert.equal((await y.xn(r.j.maGia)).status, 409, 'số đang ở tài khoản khác'); assert.equal((await y.xn(r.j.maGia)).status, 400);
  const luu = ['nr_km_sdt', 'nr_km_ma', 'nr_km_nho', 'nr_km_so', 'nr_km_vp', 'audit', 'canh_bao'].map(b => JSON.stringify(m.q(`SELECT * FROM ${b}`).all())).join(); assert.ok(!luu.includes('912345678') && !luu.includes(ma) && !luu.includes(p.may().split('=')[1]));
  assert.equal(m.q('SELECT COUNT(*) n FROM sdt').get().n, 0);
});

for (const [ten, env] of [['cờ tắt', {}], ['cờ bật', SDT]]) test(`xóa rồi đăng ký lại cùng máy không nhận lại được; dấu còn lại không chỉ ra ai (${ten})`, async t => {
  let m = await mo(t, env); const a = await m.quan(), id = await a.ct(), moi = await a.ct({ ten: 'Khuyến mãi khác' }), p = await m.nguoi('ban_dau'); if (env === SDT) await p.xacMinh('0912345678');
  assert.equal((await p.nhan(await a.nap(p), [id])).status, 200); assert.equal((await p.xoa()).status, 200); assert.equal(m.q('SELECT COUNT(*) n FROM dtk_dau WHERE pid = ?').get(p.id).n, 0);
  const nho = m.q('SELECT * FROM nr_km_nho').all(); assert.equal(nho.length, 1); assert.equal(nho[0].xoa, 1); assert.deepEqual(Object.keys(nho[0]).sort(), ['km', 'lan', 'luc', 'may', 'so', 'xoa']); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_sdt').get().n, 0); for (const b of ['nr_km_ma', 'nr_km_vp']) assert.equal(m.q(`SELECT COUNT(*) n FROM ${b} WHERE pid = ?`).get(p.id).n, 0);
  const p2 = await m.nguoi('lam_lai', p.may()); if (env === SDT) await p2.xacMinh('0912345678'); const gd = await a.nap(p2); assert.deepEqual((await p2.km()).cho[0].ds.map(x => x.id), [moi], 'trang không mời nhận lại');
  const r = await p2.nhan(gd, [id]); assert.equal(r.status, 403, JSON.stringify(r.j)); assert.match(r.j.error, /đã được nhận.*cảnh cáo/); assert.deepEqual(m.vp(p2.id), ['nghi:lai']); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km WHERE pid = ?').get(p2.id).n, 0);
  assert.equal((await p2.nhan(gd, [moi])).status, 200, 'khuyến mãi chưa nhận thì được');
  if (env === SDT) { await p2.xoa(); const p3 = await m.nguoi('so_hai', p.may()); await p3.xacMinh('0987654321'); assert.equal((await p3.nhan(await a.nap(p3), [id])).status, 200, 'số thứ hai trên cùng máy là người thứ hai'); const p4 = await m.nguoi('may_khac'); await p4.xacMinh('0912345678'); assert.equal((await p4.nhan(await a.nap(p4), [id])).status, 403, 'cùng số, máy khác'); }
});

test('xóa bằng công cụ Dev, xóa sau 30 ngày, đăng nhập máy khác rồi mới xóa: vẫn nhớ; chưa nhận khuyến mãi thì không giữ dấu', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('hai_may'), la = await m.nguoi('chua_nhan'); await p.nhan(await a.nap(p), [id]);
  const kia = m.khach(); assert.equal((await kia.post('login', { name: 'hai_may', pass: MK })).status, 200); m.q('DELETE FROM dtk_dau WHERE dau = (SELECT may FROM nr_km_nho)').run(); // dau 30 ngay cua may dau da het han
  assert.equal((await p.post('dev/delete', { pid: p.id })).status, 200); await la.xoa(); assert.equal(m.q('SELECT COUNT(DISTINCT may) n FROM nr_km_nho').get().n, 2);
  for (const [ten, may] of [['lai_mot', p.may()], ['lai_hai', kia.may()]]) { const x = await m.nguoi(ten, may); assert.equal((await x.nhan(await a.nap(x), [id])).status, 403, ten); } const x = await m.nguoi('lai_ba', la.may()); assert.equal((await x.nhan(await a.nap(x), [id])).status, 200);
});

test('một máy hai người; người thứ ba bị nhắc, cảnh cáo hai lần rồi khóa; hai người đầu không bị đụng', async t => {
  let m = await mo(t); let a = await m.quan(); const id = await a.ct(), x = await m.nguoi('nguoi_1'), y = await m.nguoi('nguoi_2', x.may()), z = await m.nguoi('nguoi_3', x.may()), w = await m.nguoi('nguoi_4', x.may()), g = []; for (const p of [x, y, z, w]) g.push(await a.nap(p));
  const l = await Promise.all([x, y, z].map((p, i) => p.nhan(g[i], [id]))); assert.deepEqual(l.map(r => r.status).sort(), [200, 200, 403], 'bấm cùng lúc cũng chỉ hai người'); const thua = [x, y, z][l.findIndex(r => r.status === 403)], gd = g[[x, y, z].indexOf(thua)], duoc = [x, y, z].filter(p => p !== thua);
  assert.match(l.find(r => r.status === 403).j.error, /đã đủ 2 người/); assert.deepEqual(m.vp(thua.id), ['nghi:vuot']); assert.equal((await a.xem()).nghi.length, 0); assert.match((await thua.km()).xm.nhac[0], /đủ 2 người.*lần 3 khóa/); assert.ok(m.q("SELECT 1 FROM canh_bao WHERE khoa LIKE '%km_vp:%'").get());
  await Promise.all(Array.from({ length: 8 }, () => thua.nhan(gd, [id]))); assert.deepEqual(m.vp(thua.id), ['nghi:vuot'], 'bấm dồn ngay sau lời nhắc không bị cảnh cáo');
  for (const n of [1, 2]) { m.lui(); const r = await Promise.all(Array.from({ length: 5 }, () => thua.nhan(gd, [id]))); assert.ok(r.every(i => i.status === 403 && i.j.error.includes(`Cảnh cáo lần ${n} trên 3`)), JSON.stringify(r)); assert.equal(m.vp(thua.id).length, n + 1, 'năm lệnh song song là một lần'); assert.equal(thua.khoa(), false); }
  // Tai khoan khac cung may: cung dem theo may. Duoc nhac truoc, roi lan toi la lan ba
  let r = await w.nhan(g[3], [id]); assert.match(r.j.error, /Cảnh cáo lần 2 trên 3/); assert.equal(w.khoa(), false);
  m.lui(); r = await thua.nhan(gd, [id]); assert.match(r.j.error, /Tài khoản bị khóa/); assert.equal(thua.khoa(), true); assert.equal((await thua.get('nr')).status, 401); assert.equal(m.q('SELECT w FROM players WHERE id = ?').get(thua.id).w.includes('"chip":100000'), true, 'chip giữ nguyên'); for (const p of duoc) { assert.equal(p.khoa(), false); assert.equal((await p.km()).dang.length, 1); }
  assert.match(JSON.stringify(m.q('SELECT * FROM audit').all()), /Tự khóa tài khoản/); assert.ok(m.q("SELECT 1 FROM canh_bao WHERE khoa LIKE '%km_khoa:%' AND nang = 1").get());
  // Tat mo lai may: van con. Quan tri go thi mo khoa, co nhat ky; vai khac khong lam duoc
  await m.dong(); m = await mo(t, {}, { dir: m.dir }); a = await m.quan(); const nv = await m.quan('nhan_vien', 'quanly'); assert.equal((await nv.lam('kmgo', { pid: thua.id })).status, 403); assert.equal((await a.lam('kmgo', { pid: thua.id, reason: '' })).status, 400); for (const b of [{}, { id: 1, pid: 1 }, { id: 'x' }]) assert.equal((await a.lam('kmgo', b)).status, 400);
  const k = await a.xem(); assert.deepEqual(k.khoa.map(i => i.pid), [thua.id]); assert.ok(k.vp.every(v => !('so' in v) && (v.may === null || v.may.length === 6)));
  r = await a.lam('kmgo', { id: k.vp.find(v => v.pid === thua.id && v.loai === 'canh').id }); assert.deepEqual([r.status, r.j.mo], [200, true], 'còn hai lần thì mở'); assert.equal(m.q('SELECT locked FROM players WHERE id = ?').get(thua.id).locked, 0); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_khoa').get().n, 0);
  assert.equal((await a.lam('kmgo', { pid: thua.id })).j.go, 3); assert.equal((await a.lam('kmgo', { pid: thua.id })).status, 404); assert.match(m.q("SELECT detail FROM audit WHERE action = 'Gỡ cảnh cáo khuyến mãi' ORDER BY id").get().detail, /Mở khóa.*Lý do: thử nghiệm/);
});

test('gỡ cảnh cáo không mở tài khoản do quản trị khóa', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('khoa_tay'); for (let i = 0; i < 3; i++) m.q("INSERT INTO nr_km_vp(luc, pid, so, loai, viec) VALUES(?, ?, 'tk:x', 'canh', 'vuot')").run(Date.now(), p.id); await a.post('admin/player/lock', { id: p.id, locked: true, reason: 'việc khác' });
  assert.deepEqual((await a.lam('kmgo', { pid: p.id })).j, { go: 3, mo: false }); assert.equal(p.khoa(), true);
});

test('xóa tài khoản không xóa được cảnh cáo của máy', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), x = await m.nguoi('m_1'), y = await m.nguoi('m_2', x.may()), z = await m.nguoi('m_3', x.may()); for (const p of [x, y]) await p.nhan(await a.nap(p), [id]);
  const gd = await a.nap(z); await z.nhan(gd, [id]); for (let i = 0; i < 2; i++) { m.lui(); await z.nhan(gd, [id]); } assert.equal((await z.xoa()).status, 200); const v = m.q('SELECT * FROM nr_km_vp').all(); assert.equal(v.length, 3); assert.ok(v.every(i => i.pid === null));
  const z2 = await m.nguoi('m_4', x.may()), g2 = await a.nap(z2); assert.match((await z2.nhan(g2, [id])).j.error, /Cảnh cáo lần 2 trên 3/); assert.equal(z2.khoa(), false); m.lui(); await z2.nhan(g2, [id]); assert.equal(z2.khoa(), true);
});

test('cờ bật: đổi số liên tục, xin mã quá nhiều: nhắc, cảnh cáo, khóa; máy đủ hai số thì không gửi mã cho số thứ ba', async t => {
  const m = await mo(t, SDT), a = await m.quan(), id = await a.ct(), p = await m.nguoi('doi_so'); let r;
  for (const s of ['0912000001', '0912000002', '0912000003']) { assert.equal((await p.ma(s)).status, 200); m.lui(); } r = await p.ma('0912000004'); assert.equal(r.status, 403); assert.match(r.j.error, /quá nhiều số/); for (const n of [1, 2]) { m.lui(); r = await p.ma('091200001' + n); assert.match(r.j.error, new RegExp(`lần ${n} trên 3`)); } m.lui(); r = await p.ma('0912000015'); assert.equal(p.khoa(), true); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_ma').get().n, 3, 'không gửi thêm mã nào');
  const s = await m.nguoi('gui_lai'); const l = await Promise.all(Array.from({ length: 6 }, () => s.ma('0913000001'))); assert.equal(l.filter(i => i.status === 200).length, 1, 'gửi trùng cùng lúc chỉ một tin'); assert.deepEqual(m.vp(s.id), []);
  for (let i = 0; i < 4; i++) { m.lui(); assert.equal((await s.ma('0913000001')).status, 200); } m.lui(); assert.match((await s.ma('0913000001')).j.error, /quá nhiều lần/); assert.deepEqual(m.vp(s.id), ['nghi:guilai']);
  const la = await m.nguoi('nguoi_la'); m.lui(); assert.equal((await la.ma('0913000001')).status, 429, 'số đã nhận 5 mã trong ngày, tài khoản khác cũng không gửi thêm được'); assert.deepEqual(m.vp(la.id), []);
  const x = await m.nguoi('sdt_1'), y = await m.nguoi('sdt_2', x.may()), z = await m.nguoi('sdt_3', x.may()); await x.xacMinh('0914000001'); await y.xacMinh('0914000002'); for (const i of [x, y]) assert.equal((await i.nhan(await a.nap(i), [id])).status, 200);
  m.lui(); const dem = m.q('SELECT COUNT(*) n FROM nr_km_ma').get().n; assert.match((await z.ma('0914000003')).j.error, /đủ 2 người/); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_ma').get().n, dem);
  // Xac minh o may khac roi quay lai may day: van khong nhan duoc
  const kia = m.khach(); await kia.post('login', { name: 'sdt_3', pass: MK }); assert.equal((await z.nhan(await a.nap(z), [id])).status, 403);
});

test('bật cờ sau khi đã nhận: số đầu tiên thay cho mã tài khoản, không thành hai người', async t => {
  let m = await mo(t); let a = await m.quan(); const id = await a.ct(), p = await m.nguoi('truoc_co'), ck = p.may(); await p.nhan(await a.nap(p), [id]); await m.dong(); m = await mo(t, SDT, { dir: m.dir }); a = await m.quan();
  const c = m.khach(ck); await c.post('login', { name: 'truoc_co', pass: MK }); const r = await c.post('nr/km/ma', { uid: p.id, so: '0912345678' }); assert.equal((await c.post('nr/km/xacnhan', { uid: p.id, ma: r.j.maGia })).status, 200);
  assert.equal(m.q('SELECT COUNT(DISTINCT so) n FROM nr_km_nho').get().n, 1); assert.equal(m.q('SELECT lan FROM nr_km_so').get().lan, 1);
});

test('gỡ cookie máy lúc nhận: vẫn tính theo máy đã đăng nhập', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), x = await m.nguoi('ck_1'), y = await m.nguoi('ck_2', x.may()), z = await m.nguoi('ck_3', x.may()); for (const p of [x, y]) await p.nhan(await a.nap(p), [id]); z.bo(); assert.equal((await z.nhan(await a.nap(z), [id])).status, 403);
});

test('xác nhận bào cố tình ba lần thì khóa; không cố tình không đếm; vụ cùng đợt không đếm hai lần; tiền giữ nguyên', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct({ lan: 10 }), p = await m.nguoi('bao_km'), vu = () => { const n = Number(m.q("INSERT INTO nr_km_nghi(luc, kieu, nd, tt) VALUES(?, 'cap', '{}', 'cho')").run(Date.now()).lastInsertRowid); m.q('INSERT INTO nr_km_tv VALUES(?, ?)').run(n, p.id); return n; }, qua = () => new Promise(r => setTimeout(r, 5));
  assert.equal((await p.nhan(await a.nap(p), [id])).status, 200); const chip = () => JSON.parse(m.q('SELECT w FROM players WHERE id = ?').get(p.id).w).chip, xn = (v, coTinh = true) => a.lam('kmnghi', { id: v, dung: true, huy: [p.id], coTinh });
  assert.equal((await xn(vu(), false)).status, 200); assert.deepEqual(m.vp(p.id), []); assert.equal(chip(), 100000); assert.equal((await p.km()).duoc, null, 'tiền nạp rút được ngay'); assert.equal((await a.lam('kmnghi', { id: vu(), dung: true, huy: [p.id], coTinh: 1 })).status, 400); m.q("UPDATE nr_km_nghi SET tt = 'bo' WHERE tt = 'cho'").run();
  const v1 = vu(), v2 = vu(); await qua(); const l = await Promise.all([xn(v1), xn(v1), xn(v1)]); assert.deepEqual(l.map(r => r.status).sort(), [200, 409, 409], 'bấm ba lần cùng lúc'); await xn(v2); assert.equal(m.vp(p.id).length, 1, 'vụ mở trước lần xác nhận là cùng đợt'); assert.match((await p.km()).xm.nhac[0], /Cảnh cáo lần 1 trên 3/);
  await qua(); await xn(vu()); assert.equal(p.khoa(), false); await qua(); await xn(vu()); assert.equal(p.khoa(), true); assert.equal(chip(), 100000); assert.match(m.q("SELECT detail FROM audit WHERE action = 'Xác nhận bào khuyến mãi' ORDER BY id DESC").get().detail, /Cố tình: #\d+ lần 3, đã khóa/);
  assert.equal((await a.lam('kmgo', { pid: p.id })).j.mo, true); assert.equal(p.khoa(), false);
  // Xoa roi dang ky lai cung may: lan bao cu van dem
  await p.nhan(await a.nap(p), [id]); const c = m.khach(p.may()); await c.post('login', { name: 'bao_km', pass: MK }); await qua(); await xn(vu()); assert.equal((await c.post('xoataikhoan', { uid: p.id, pass: MK })).status, 200); const p2 = await m.nguoi('bao_lai', p.may()); assert.match((await p2.km()).xm.nhac[0], /lần 1 trên 3/);
});

// ===== Loi tim thay luc review doc lap 26/12 =====
const vuCho = (m, p) => { const n = Number(m.q("INSERT INTO nr_km_nghi(luc, kieu, nd, tt) VALUES(?, 'cap', '{}', 'cho')").run(Date.now()).lastInsertRowid); m.q('INSERT INTO nr_km_tv VALUES(?, ?)').run(n, p.id); return n; };

test('đã khóa thì lệnh rút gửi từ trước cũng không duyệt được; gỡ khóa rồi mới duyệt; từ chối thì chip về ví', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('khoa_rut'); await a.nap(p, 50000);
  const rut = async () => { const x = (await p.get('nr')).j, r = await p.post('nr/rut', { uid: p.id, ver: x.ver, key: khoa(), chip: 10000, nh: 0 }); assert.equal(r.status, 200, JSON.stringify(r.j)); return r.j.id; }, r1 = await rut(), r2 = await rut();
  await p.nhan(await a.nap(p), [id]); for (let i = 0; i < 2; i++) m.q("INSERT INTO nr_km_vp(luc, pid, so, loai, viec) VALUES(?, ?, 'tk:x', 'bao', 'bao')").run(Date.now() - 1000, p.id);
  assert.equal((await a.lam('kmnghi', { id: vuCho(m, p), dung: true, huy: [p.id], coTinh: true })).status, 200); assert.equal(p.khoa(), true);
  const r = await a.lam('rut', { id: r1, duyet: true }); assert.equal(r.status, 409, JSON.stringify(r.j)); assert.match(r.j.error, /đang bị khóa/); assert.equal(m.q('SELECT COUNT(*) n FROM nr_rut_xl').get().n, 0);
  const chip = () => JSON.parse(m.q('SELECT w FROM players WHERE id = ?').get(p.id).w).chip, cu = chip(); assert.equal((await a.lam('rut', { id: r2, duyet: false })).status, 200); assert.equal(chip(), cu + 10000);
  assert.equal((await a.lam('kmgo', { pid: p.id })).j.mo, true); const fin = await a.lam('rut', { id: r1, duyet: true }); assert.equal(fin.status, 409); assert.ok(fin.j.choDuyet, 'người nhận có 50.000 chip cộng trong 24 giờ: rút phải có người thứ hai duyệt'); assert.equal((await (await m.quan('nv_duyet_rut', 'quanly')).post('admin/pt/duyet', { id: fin.j.choDuyet, ok: true })).status, 200);
});

test('gỡ một dòng: còn đủ ba lần ở loại kia thì chưa mở khóa', async t => {
  const m = await mo(t), a = await m.quan();
  for (const [ten, vi, kia] of [['hai_loai_a', 'canh', 'bao'], ['hai_loai_b', 'bao', 'canh']]) {
    const p = await m.nguoi(ten), them = l => Number(m.q("INSERT INTO nr_km_vp(luc, pid, so, loai, viec) VALUES(?, ?, 'tk:x', ?, ?)").run(Date.now(), p.id, l, l === 'bao' ? 'bao' : 'vuot').lastInsertRowid); let x, y; for (let i = 0; i < 3; i++) { x = them(vi); y = them(kia); }
    m.q('UPDATE players SET locked = 1 WHERE id = ?').run(p.id); m.q('INSERT INTO nr_km_khoa VALUES(?, ?, ?)').run(p.id, Date.now(), vi);
    assert.equal((await a.lam('kmgo', { id: x })).j.mo, false, ten); assert.equal(p.khoa(), true); assert.equal((await a.lam('kmgo', { id: y })).j.mo, true); assert.equal(p.khoa(), false);
  }
});

test('quản trị khóa tay đè lên khóa của máy: gỡ cảnh cáo không mở', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('khoa_de'); for (let i = 0; i < 3; i++) m.q("INSERT INTO nr_km_vp(luc, pid, so, loai, viec) VALUES(?, ?, 'tk:x', 'canh', 'vuot')").run(Date.now(), p.id);
  m.q('UPDATE players SET locked = 1 WHERE id = ?').run(p.id); m.q("INSERT INTO nr_km_khoa VALUES(?, ?, 'canh')").run(p.id, Date.now());
  assert.equal((await a.post('admin/player/lock', { id: p.id, locked: true, reason: 'việc khác' })).status, 200); assert.equal((await a.lam('kmgo', { pid: p.id })).j.mo, false); assert.equal(p.khoa(), true);
});

for (const [ten, env] of [['cờ tắt', {}], ['cờ bật', SDT]]) test(`xóa tài khoản khi vụ nghi đang chờ xem không trốn được lần bào cố tình (${ten})`, async t => {
  const m = await mo(t, env), a = await m.quan(), id = await a.ct(), p = await m.nguoi('tron_1'); if (env === SDT) await p.xacMinh('0912345678'); assert.equal((await p.nhan(await a.nap(p), [id])).status, 200);
  const v = vuCho(m, p); assert.equal((await p.xoa()).status, 200); assert.equal((await a.lam('kmnghi', { id: v, dung: true, huy: [p.id], coTinh: true })).status, 200);
  const p2 = await m.nguoi('tron_2', p.may()); if (env === SDT) await p2.xacMinh('0912345678'); assert.match((await p2.km()).xm.nhac[0] ?? '', /Cảnh cáo lần 1 trên 3/);
  assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_vp WHERE pid = ?').get(p.id).n, 0); assert.equal(m.q("SELECT COUNT(*) n FROM sqlite_master WHERE name = 'nr_km_treo'").get().n && m.q('SELECT COUNT(*) n FROM nr_km_treo').get().n, 0, 'xử lý xong vụ thì không giữ gì nối số với tài khoản');
});

// ===== Chốt 26/12: máy có hai tài khoản bị khóa vì bào thì không ai trên máy đó nhận khuyến mãi nữa; một tài khoản thì vẫn nhận =====
test('máy có một tài khoản bị khóa vì bào vẫn nhận được; máy có hai thì không ai nhận được', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct({ lan: 10 });
  const x = await m.nguoi('bao_m1'), w = await m.nguoi('bao_m2', x.may()), y = await m.nguoi('bao_m3', x.may()), z = await m.nguoi('bao_m4', x.may());
  assert.equal((await x.nhan(await a.nap(x), [id])).status, 200);
  const may = m.q('SELECT may FROM nr_km_nho WHERE xoa = 0 LIMIT 1').get().may; // ma may thuc te cua may nay trong so
  const khoaBao = p => { m.q('UPDATE players SET locked = 1 WHERE id = ?').run(p.id); m.q("INSERT OR REPLACE INTO nr_km_khoa VALUES(?, ?, 'bao')").run(p.id, Date.now()); m.q("INSERT INTO nr_km_vp(luc, pid, may, so, loai, viec) VALUES(?, ?, ?, 'tk:x', 'bao', 'bao')").run(Date.now(), p.id, may); };
  khoaBao(x);
  assert.equal((await w.nhan(await a.nap(w), [id])).status, 200, 'một tài khoản bị khóa vì bào thì máy vẫn nhận được');
  khoaBao(y);
  const r = await z.nhan(await a.nap(z), [id]);
  assert.equal(r.status, 403); assert.match(r.j.error, /hai tài khoản bị khóa vì bào/);
});

// ===== Loi tim thay luc review doc lap commit 0a77a6c =====
for (const [ten, env] of [['cờ tắt', {}], ['cờ bật', SDT]]) test(`máy chung đã đủ hai người: về máy nhà vẫn thấy nút và nhận được, ở máy chung thì ẩn nút (${ten})`, async t => {
  const m = await mo(t, env), a = await m.quan(), id = await a.ct();
  for (let i = 0; i < 4; i++) { // may luu theo ma bam nen thu tu ngau nhien: lap lai de khong dung nho may
    const x = await m.nguoi(`chung_a${i}`), y = await m.nguoi(`chung_b${i}`, x.may()), z = await m.nguoi(`ve_nha${i}`, x.may());
    if (env === SDT) { await x.xacMinh(`091200${i}001`); await y.xacMinh(`091200${i}002`); } for (const p of [x, y]) assert.equal((await p.nhan(await a.nap(p), [id])).status, 200);
    const nha = m.khach(); assert.equal((await nha.post('login', { name: z.ten, pass: MK })).status, 200); const gd = await a.nap(z);
    assert.equal((await z.km()).xm.full, true, 'ở máy chung'); assert.equal((await nha.get('nr')).j.km.xm.full, false, 'ở máy nhà');
    if (env === SDT) { m.lui(); const r = await nha.post('nr/km/ma', { uid: z.id, so: `091200${i}003` }); assert.equal(r.status, 200, JSON.stringify(r.j)); assert.equal((await nha.post('nr/km/xacnhan', { uid: z.id, ma: r.j.maGia })).status, 200); }
    assert.equal((await nha.post('nr/km/nhan', { uid: z.id, gd, ds: [id] })).status, 200); assert.deepEqual(m.vp(z.id), []);
  }
});

test('hai người chỉ đăng nhập ở máy chung rồi nhận ở nhà không chiếm chỗ của máy chung', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), x = await m.nguoi('ghe_1'), y = await m.nguoi('ghe_2', x.may()), z = await m.nguoi('chu_may', x.may());
  for (const p of [x, y]) { const nha = m.khach(); await nha.post('login', { name: p.ten, pass: MK }); assert.equal((await nha.post('nr/km/nhan', { uid: p.id, gd: await a.nap(p), ds: [id] })).status, 200); }
  const gd = await a.nap(z); assert.equal((await z.km()).xm.full, false); const r = await z.nhan(gd, [id]); assert.equal(r.status, 200, JSON.stringify(r.j));
});

test('gỡ cookie máy: xét mọi máy đã dùng, không né được máy chung bằng một máy khác còn chỗ', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct();
  for (let i = 0; i < 6; i++) {
    const x = await m.nguoi(`gck_a${i}`), y = await m.nguoi(`gck_b${i}`, x.may()), z = await m.nguoi(`gck_c${i}`, x.may()); for (const p of [x, y]) await p.nhan(await a.nap(p), [id]);
    await m.khach().post('login', { name: z.ten, pass: MK }); z.bo(); assert.equal((await z.km()).xm.full, true); assert.equal((await z.nhan(await a.nap(z), [id])).status, 403);
  }
});

test('hai tài khoản bị khóa vì bào từng nhận ở hai máy: cả hai máy đều tính, dù lần bào chỉ ghi một máy', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct({ lan: 10 }), x = await m.nguoi('hm_1'), y = await m.nguoi('hm_2', x.may()), hai = m.khach(); await hai.post('login', { name: 'hm_1', pass: MK });
  const y2 = m.khach(hai.may()); await y2.post('login', { name: 'hm_2', pass: MK });
  for (const [p, c] of [[x, hai], [y, y2]]) { assert.equal((await p.nhan(await a.nap(p), [id])).status, 200); assert.equal((await c.post('nr/km/nhan', { uid: p.id, gd: await a.nap(p), ds: [id] })).status, 200); }
  for (const p of [x, y]) { for (let i = 0; i < 2; i++) m.q("INSERT INTO nr_km_vp(luc, pid, so, loai, viec) VALUES(?, ?, 'tk:x', 'bao', 'bao')").run(Date.now() - 1000, p.id); assert.equal((await a.lam('kmnghi', { id: vuCho(m, p), dung: true, huy: [p.id], coTinh: true })).status, 200); assert.equal(p.khoa(), true); }
  for (const [ten, may] of [['hm_3', x.may()], ['hm_4', hai.may()]]) { const z = await m.nguoi(ten, may), r = await z.nhan(await a.nap(z), [id]); assert.equal(r.status, 403); assert.match(r.j.error, /hai tài khoản bị khóa vì bào/, ten); assert.deepEqual(m.vp(z.id), []); }
});

test('cờ bật: nhận xong đổi số, xóa tài khoản, đăng ký lại bằng số vừa đổi thì không nhận lại được', async t => {
  const m = await mo(t, SDT), a = await m.quan(), id = await a.ct(), p = await m.nguoi('doi_so'); await p.xacMinh('0912345671'); assert.equal((await p.nhan(await a.nap(p), [id])).status, 200); await p.xacMinh('0912345672'); const may = p.may(); assert.equal((await p.xoa()).status, 200);
  const y = await m.nguoi('doi_so_hai', may); await y.xacMinh('0912345672'); const r = await y.nhan(await a.nap(y), [id]); assert.equal(r.status, 403, JSON.stringify(r.j)); assert.match(r.j.error, /đã được nhận/);
});

test('cờ bật: bị báo bào cố tình rồi đổi số, xóa tài khoản, đăng ký lại thì số lần vẫn theo, bằng số mới hay số cũ', async t => {
  const m = await mo(t, SDT), a = await m.quan(), id = await a.ct({ lan: 50 }), so = i => '09123456' + (10 + i), lanCua = async p => /Cảnh cáo lần (\d)/.exec((await p.km()).xm.nhac.join(' '))?.[1] ?? '0';
  const bao = async p => { const r = await p.nhan(await a.nap(p), [id]); assert.equal(r.status, 200, JSON.stringify(r.j)); m.q('UPDATE nr_km_vp SET luc = luc - 1000').run(); assert.equal((await a.lam('kmnghi', { id: vuCho(m, p), dung: true, huy: [p.id], coTinh: true })).status, 200); };
  const p = await m.nguoi('bao_1'); await p.xacMinh(so(1)); await bao(p); await p.xacMinh(so(2)); assert.equal(await lanCua(p), '1'); await p.xoa();
  const y = await m.nguoi('bao_2'); await y.xacMinh(so(2)); assert.equal(await lanCua(y), '1', 'số mới'); await y.xacMinh(so(3)); assert.equal(await lanCua(y), '1', 'đổi số lần nữa'); await bao(y); assert.equal(await lanCua(y), '2'); await y.xoa();
  for (const [ten, s] of [['bao_3', 2], ['bao_4', 3]]) { const z = await m.nguoi(ten); await z.xacMinh(so(s)); assert.equal(await lanCua(z), '2', 'số ' + s); if (s === 2) await z.xoa(); else { await bao(z); assert.equal(z.khoa(), true, 'lần ba khóa'); } }
  const la = await m.nguoi('nguoi_la'); await la.xacMinh('0987654321'); assert.equal(await lanCua(la), '0', 'người khác không dính'); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_vp').get().n, 3, 'mỗi lần báo vẫn là một dòng');
});

test('cờ bật: đổi số, xóa tài khoản lúc vụ nghi còn chờ xem thì lần bào ghi cho cả hai số, rồi bỏ mã tài khoản', async t => {
  const m = await mo(t, SDT), a = await m.quan(), p = await m.nguoi('cho_xem'); await p.xacMinh('0912345671'); await p.xacMinh('0912345672'); const v = vuCho(m, p); await p.xoa();
  assert.equal((await a.lam('kmnghi', { id: v, dung: true, huy: [p.id], coTinh: true })).status, 200); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_ma WHERE pid = ?').get(p.id).n, 0); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_treo').get().n, 0);
  for (const s of [1, 2]) { const y = await m.nguoi('lai_' + s); await y.xacMinh('091234567' + s); assert.match((await y.km()).xm.nhac.join(' '), /Cảnh cáo lần 1/, 'số ' + s); }
});

test('cờ bật: lần bào của người khác từng dùng chung máy không theo số của mình', async t => {
  const m = await mo(t, SDT), may = (await m.nguoi('mo_may')).may(), p = await m.nguoi('chung_may', may), dau = m.q("SELECT dau FROM dtk_dau WHERE pid = ? AND loai = 't'").get(p.id)?.dau; assert.ok(dau);
  m.q("INSERT INTO nr_km_vp(luc, pid, may, so, loai, viec) VALUES(?, NULL, ?, 'tk:x', 'bao', 'bao')").run(Date.now(), dau); await p.xacMinh('0912345671'); await p.xacMinh('0912345672'); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_vpso').get().n, 0);
});
