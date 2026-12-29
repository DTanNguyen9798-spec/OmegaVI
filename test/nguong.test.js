// He so dem diem va nguong ca he thong trong 24 gio cua lenh can nguoi thu hai duyet (chi DEV). Luat: docs/phong-thu.md
const { xoaSau } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), PT = require('../phongthu.js');
const MK = 'mat-khau-thu-1';
let so = 0; const khoa = () => `khoa-nguong-${++so}`, tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ng-')); xoaSau(t, d); return d; };

async function mo(t, limits = {}, { tao = taoDev, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ng-')) } = {}) {
  const app = tao({ dir, limits: { register: 1000, ...limits } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: o, 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { st: r.status, j: await r.json().catch(() => null) }; }; };
  const nguoi = async ten => { const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK, w: blank() }); assert.equal(r.st, 200, JSON.stringify(r.j)); return Object.assign(c, { id: r.j.user.id }); };
  const quan = async (ten, vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const c = khach(); assert.equal((await c('POST', 'admin/login', { name: ten, pass: MK })).st, 200); return c; };
  const cong = (c, p, n, dv = 'chip', x = {}) => c('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv, so: n, reason: 'thử ngưỡng', key: khoa(), ...x });
  const xem = async c => (await c('GET', 'admin/pt')).j.nguongHe, dat = async (c, x, cu) => c('POST', 'admin/pt/nguong', { heSo: 10, tong: 5e7, reason: 'thử đổi ngưỡng', cu: cu ?? (await xem(c)).cu, ...x });
  return { app, khach, nguoi, quan, cong, xem, dat, duyet: (c, id, ok = true) => c('POST', 'admin/pt/duyet', { id, ok }), w: p => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(p.id).w) };
}
const ma = async r => { const x = await r; assert.equal(x.st, 409, JSON.stringify(x.j)); assert.ok(x.j.choDuyet, JSON.stringify(x.j)); return x.j.choDuyet; }, qua = async r => { const x = await r; assert.equal(x.st, 200, JSON.stringify(x.j)); return x.j; };

test('phần chip và điểm của một lệnh: lấy bên lớn hơn sau khi nhân hệ số, số thô giữ như cũ', () => {
  const p = { type: 'gift', on: true, suat: 10, goal: 1, reward: 'chip', amount: 100, moc: [{ goal: 1, reward: 'chip', amount: 100 }, { goal: 2, reward: 'point', amount: 50 }] };
  const ds = PT.phanThem(p, null, 4, 100); assert.deepEqual(ds, [[600, 300]]); assert.equal(PT.phatThem(p, null, 4, 100), 600); assert.equal(PT.giaPhan(ds, 10), 3000);
  const cao = { ...p, moc: [p.moc[0], { ...p.moc[1], amount: 80 }] }; // tang muc diem ma so tho khong doi: he so 10 van thay
  assert.equal(PT.phatThem(cao, p, 0, 100), 0); assert.equal(PT.giaPhan(PT.phanThem(cao, p, 0, 100), 10), 3000);
  assert.equal(PT.giaPhan(PT.phanThem({ ...p, moc: null, reward: 'spin', amount: 2 }, null, 0, 100), 10), 20000); assert.equal(PT.giaPhan([[5], [0, 5]], 10), 55); assert.equal(PT.giaPhan([], 10), 0);
  assert.ok(Number.isNaN(PT.phatThem({ ...p, suat: 0 }, null, 0, 100)));
});

test('mặc định: 1 điểm tính 10 chip, chip và điểm cộng chung một mức, mọi đường cộng điểm đều nhân', async t => {
  const m = await mo(t), p = await m.nguoi('khach_a'), o = await m.nguoi('khach_b'), a = await m.quan('sep'), b = await m.quan('pho'), sach = () => m.app.q('DELETE FROM pt_tu').run();
  const x = await m.xem(a); assert.deepEqual([x.heSo, x.tong, x.dung.tong, x.sua], [10, 5e7, 0, true]);
  const id = await ma(m.cong(a, p, 1e6, 'diem')); await qua(m.cong(a, p, 999999, 'diem')); assert.equal((await m.xem(a)).toi, 9999990);
  assert.match((await a('GET', 'admin/pt')).j.cho.find(x => x.id === id).mota, /1\.000\.000 điểm cho khach_a\. Tính là 10\.000\.000 chip \(1 điểm = 10 chip\)/);
  await ma(m.cong(b, p, 10)); await qua(m.cong(b, o, 10)); // chip cong chung voi diem cho cung nguoi nhan
  sach(); await ma(a('POST', 'admin/player/adjust', { id: p.id, field: 'point', amount: 1e6, reason: 'đường cũ', key: khoa() })); await qua(a('POST', 'admin/player/adjust', { id: p.id, field: 'chip', amount: 1e6, reason: 'đường cũ', key: khoa() })); assert.equal((await m.xem(a)).toi, 1e6);
  sach(); m.app.q("UPDATE players SET w = json_set(w, '$.free', 5000000) WHERE id = ?").run(p.id); await ma(a('POST', 'admin/qt/chuyen', { tu: p.id, den: o.id, dv: 'diem', so: 1e6, reason: 'thử chuyển', key: khoa() }));
  const promo = x => a('POST', 'admin/promo', { promo: { on: true, type: 'gift', title: 'Quà', desc: '', start: '', end: '', goal: 1, reward: 'point', amount: 1000, suat: 999, ...x } });
  sach(); await ma(promo({ suat: 1000 })); await qua(promo({})); assert.equal((await m.xem(a)).toi, 9990000); sach(); await qua(promo({ reward: 'chip', suat: 9000 })); assert.equal((await m.xem(a)).toi, 9e6);
  const bo = x => a('POST', 'admin/km/bo', { bo: { ten: 'Bộ thử', reward: 'point', amount: 100, luot: 100, moiDaiLy: 1, tong: 100, moiNguoi: 1, tu: '', den: '', chiNhanh: false, bat: true, caps: [], dl: [], ...x } });
  sach(); await ma(bo({})); await qua(bo({ tong: 99 })); assert.equal((await m.xem(a)).toi, 9900000);
  // Muc rieng cua su kien diem
  sach(); await qua(promo({ suat: 500 })); const sk = JSON.parse(m.app.q('SELECT json FROM config').get().json).promos[0].id; sach();
  await ma(a('POST', 'admin/phat', { khoa: 'sk:' + sk, muc: { bat: true, muc: [3000], capNguoi: null, capMay: null }, reason: 'thử mức' })); await qua(a('POST', 'admin/phat', { khoa: 'sk:' + sk, muc: { bat: true, muc: [2000], capNguoi: null, capMay: null }, reason: 'thử mức' })); assert.equal((await m.xem(a)).toi, 5e6);
});

test('ngưỡng cả hệ thống: cộng mọi quản trị, người nhận, nguồn, kể cả lệnh đã duyệt; chạm thì lệnh kế chờ duyệt chứ không chặn hẳn', async t => {
  const m = await mo(t, { canDuyet: 1000, tongHe: 2000 }), a = await m.quan('sep'), b = await m.quan('pho'), d = await m.quan('sep_ba'), ds = []; for (let i = 0; i < 5; i++) ds.push(await m.nguoi(`nhan_${i}`));
  await qua(m.cong(a, ds[0], 900)); await qua(m.cong(b, ds[1], 900)); const id = await ma(m.cong(d, ds[2], 200));
  assert.match((await a('GET', 'admin/pt')).j.cho.find(x => x.id === id).mota, /Cả hệ thống trong 24 giờ, kể cả lệnh đã duyệt: 2\.000, ngưỡng 2\.000/);
  await qua(m.cong(d, ds[2], 199)); assert.equal((await m.xem(a)).dung.tong, 1999); await ma(m.cong(d, ds[3], 1)); await ma(d('POST', 'admin/qt/may/tao', { n: 1, chip: 1, key: khoa() })); await ma(d('POST', 'admin/qt/mon', { mon: { ten: 'Món thử', loai: 'chip', gia: 1, giatri: 1, bat: true, thutu: 0, tran: 1 } }));
  await qua(m.cong(d, ds[2], 5, 'chip', { viec: 'tru' })); assert.equal((await m.xem(a)).dung.tong, 1999, 'trừ không bù lại');
  // Lenh duyet xong: khong vao muc rieng, van vao tong; tong qua nguong thi lenh nao cung cho, va duyet van chay
  await qua(m.duyet(a, id)); const x = await m.xem(d); assert.deepEqual([x.dung.tong, x.toi], [2199, 199]); assert.deepEqual(x.nguon.map(({ chua, daDuyet }) => [chua, daDuyet]), [[1999, 200]]);
  await qua(m.duyet(b, await ma(m.cong(a, ds[4], 1)))); assert.equal((await m.xem(d)).dung.tong, 2200);
  // Cua so truot 24 gio
  m.app.q('UPDATE pt_tu SET luc = luc - ?').run(864e5 + 1000); assert.equal((await m.xem(d)).dung.tong, 0); await qua(m.cong(a, ds[4], 900));
  // Gui song song, ba quan tri, nam nguoi nhan: tong ap ngay luon duoi nguong
  m.app.q('DELETE FROM pt_tu').run(); const l = await Promise.all(Array.from({ length: 30 }, (_, i) => m.cong([a, b, d][i % 3], ds[i % 5], 150))); assert.equal(l.filter(r => r.st === 200).length, 13); assert.equal(l.filter(r => r.j.choDuyet).length, 17); assert.equal((await m.xem(a)).dung.tong, 1950);
});

test('sự kiện: tính theo sức chứa lúc đặt, người chơi nhận quà thì không đếm lần hai', async t => {
  const m = await mo(t, { canDuyet: 1000, tongHe: 5000 }), p = await m.nguoi('khach_a'), a = await m.quan('sep'), b = await m.quan('pho');
  await qua(m.duyet(b, await ma(a('POST', 'admin/promo', { promo: { on: true, type: 'gift', title: 'Quà', desc: '', reward: 'point', amount: 20, start: '', end: '', goal: 1, suat: 10 } }))));
  assert.equal((await m.xem(a)).dung.tong, 2000); const id = JSON.parse(m.app.q('SELECT json FROM config').get().json).promos[0].id;
  await qua(p('POST', 'claim', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, id })); assert.equal(m.w(p).free, blank().free + 20); assert.equal((await m.xem(a)).dung.tong, 2000);
});

test('chip tự vào ví cũng vào tổng hệ thống; chạm ngưỡng thì đơn mua vào hàng chờ; nạp rồi rút không đếm hai lần', async t => {
  const m = await mo(t, { canDuyet: 60000, tongHe: 40000 }), a = await m.quan('sep'), ds = [await m.nguoi('khach_a'), await m.nguoi('khach_b'), await m.nguoi('khach_c'), await m.nguoi('khach_d')];
  const mua = async p => { await p('POST', 'ch/tuoi', { du18: true }); return qua(p('POST', 'ch/mua', { uid: p.id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, goi: 'nho', key: khoa() })); };
  const { GOI } = require('../cuahang.js'); await qua(a('POST', 'admin/ch/goi', { goi: GOI.map((g, i) => i ? g : { ...g, chip: 10000, gia: 10000000 }), reason: 'thử ngưỡng' })); // đơn vị đồng: gói 10.000 chip = 10 triệu đ, giữ đúng thang ngưỡng của bài test
  for (let i = 0; i < 3; i++) assert.equal((await mua(ds[i])).tt, 'ok'); let x = await m.xem(a); assert.deepEqual([x.dung.tu, x.dung.tong], [30000, 30000]);
  const don = await mua(ds[3]); assert.equal(don.tt, 'cho'); assert.equal(don.lon, true); assert.equal(m.w(ds[3]).chip, blank().chip);
  m.app.q("INSERT INTO pt_tu(luc, ai, nhan, so, dong, phan, quy) VALUES(?, 'sep', 'r:1', 20000, 0, '[[20000]]', 20000)").run(Date.now()); assert.equal((await m.xem(a)).dung.tong, 30000);
  await qua(m.cong(a, ds[0], 9999)); await ma(m.cong(a, ds[1], 1)); await ma(a('POST', 'admin/ch/cho', { don: don.don, duyet: true, reason: 'giao tay' }));
});

test('đổi hai số: chỉ Chủ; siết áp ngay, nới hay vừa nới vừa siết phải qua duyệt (Chủ tự duyệt được); bản cũ không đè; nhật ký trước và sau', async t => {
  const m = await mo(t, { tongHe: 1e6 }), a = await m.quan('sep'), b = await m.quan('pho'), ql = await m.quan('nv_quanly', 'quanly'), ht = await m.quan('nv_hotro', 'hotro'), hai = async () => { const x = await m.xem(a); return [x.heSo, x.tong]; };
  for (const c of [ql, ht]) assert.equal((await m.dat(c, { heSo: 20 }, '10:1000000')).st, 403); assert.equal((await m.dat(m.khach(), { heSo: 20 }, '10:1000000')).st, 401); assert.equal(await m.xem(ht), undefined); assert.equal((await m.xem(ql)).sua, false);
  for (const x of [{ heSo: 0 }, { heSo: 1.5 }, { heSo: '20' }, { heSo: 1001 }, { heSo: null }, { tong: 0 }, { tong: -5 }, { tong: 1e12 + 1 }, { tong: Infinity }, { reason: '' }, { heSo: 10, tong: 1e6 }]) assert.equal((await m.dat(a, { tong: 1e6, ...x })).st, 400, JSON.stringify(x));
  for (const cu of ['', '9:1000000', 5]) assert.equal((await m.dat(a, { heSo: 20, tong: 1e6 }, cu)).st, 409); assert.deepEqual(await hai(), [10, 1e6]);
  assert.deepEqual(await qua(m.dat(a, { heSo: 20, tong: 1e6 })), { noi: false }); await qua(m.dat(a, { heSo: 20, tong: 9e5 })); assert.deepEqual(await hai(), [20, 9e5]);
  const nk = v => m.app.q('SELECT detail FROM audit WHERE action = ? ORDER BY id DESC').all(v).map(x => x.detail); assert.match(nk('Đổi ngưỡng duyệt')[1], /1 điểm tính 10 → 20 chip.*1\.000\.000 → 1\.000\.000.*siết.*Đã dùng trong 24 giờ qua: 0 → 0 chip.*Lý do: thử đổi ngưỡng/);
  // Noi: cho duyet, chua doi gi, Quan ly khong duyet duoc
  const n1 = await ma(m.dat(a, { heSo: 19, tong: 9e5 })), n2 = await ma(m.dat(a, { heSo: 20, tong: 900001 })), n3 = await ma(m.dat(a, { heSo: 30, tong: 1e6 })); assert.deepEqual(await hai(), [20, 9e5]); assert.equal(nk('Đổi ngưỡng duyệt').length, 2);
  assert.equal((await m.duyet(ql, n1)).st, 403); assert.ok(!(await ql('GET', 'admin/pt')).j.cho.some(x => x.id === n1));
  assert.match((await b('GET', 'admin/pt')).j.cho.find(x => x.id === n3).mota, /^Đổi ngưỡng duyệt lệnh lớn: 1 điểm tính 20 → 30 chip, ngưỡng cả hệ thống trong 24 giờ 900\.000 → 1\.000\.000 chip\. Đã dùng/);
  await qua(m.duyet(b, n3)); assert.deepEqual(await hai(), [30, 1e6]); assert.match(nk('Đổi ngưỡng duyệt')[0], /20 → 30.*nới/); assert.match(nk('Duyệt lệnh lớn')[0], /của sep.*20 → 30/);
  for (const n of [n1, n2]) assert.equal((await m.duyet(b, n)).st, 409, 'lệnh chờ cũ'); assert.deepEqual(await hai(), [30, 1e6]);
  await qua(m.duyet(a, await ma(m.dat(a, { heSo: 30, tong: 1000001 })))); assert.deepEqual(await hai(), [30, 1000001], 'Chủ tự duyệt được');
  // Hai Chu siet cung luc: mot nguoi vao, nguoi kia phai tai lai
  const cu = (await m.xem(a)).cu; assert.deepEqual((await Promise.all([m.dat(a, { heSo: 40, tong: 1e6 }, cu), m.dat(b, { heSo: 30, tong: 5e5 }, cu)])).map(r => r.st).sort(), [200, 409]);
});

test('đổi hệ số thì lệnh trong 24 giờ qua tính lại ngay, cả lệnh đã duyệt; lệnh chờ xin theo hệ số cũ vẫn duyệt đúng số', async t => {
  const m = await mo(t, { canDuyet: 1000, tongHe: 1e5 }), p = await m.nguoi('khach_a'), o = await m.nguoi('khach_b'), q = await m.nguoi('khach_c'), a = await m.quan('sep'), b = await m.quan('pho');
  await qua(m.cong(a, p, 40, 'diem')); await qua(m.cong(a, o, 100)); await qua(m.duyet(b, await ma(m.cong(a, q, 200, 'diem')))); let x = await m.xem(a); assert.deepEqual([x.toi, x.dung.tong], [500, 2500]);
  const cho = await ma(m.cong(a, q, 150, 'diem')); await qua(m.dat(a, { heSo: 20, tong: 1e5 })); x = await m.xem(a); assert.deepEqual([x.toi, x.dung.tong], [900, 4900]); await ma(m.cong(a, o, 100)); await qua(m.cong(a, o, 99)); await ma(m.cong(b, p, 200));
  await qua(m.duyet(b, cho)); assert.equal(m.w(q).free, blank().free + 350); assert.equal((await m.xem(a)).dung.tong, 7999);
  await qua(m.duyet(b, await ma(m.dat(a, { heSo: 1, tong: 1e5 })))); x = await m.xem(a); assert.deepEqual([x.toi, x.dung.tong], [239, 589]);
});

test('lệnh sự kiện chờ duyệt: mức điểm bị nâng sau lúc xin thì từ chối, dù số thô không đổi', async t => {
  const m = await mo(t, { canDuyet: 1e5, tongHe: 1e9 }), a = await m.quan('sep'), b = await m.quan('pho'), lay = () => JSON.parse(m.app.q('SELECT json FROM config').get().json).promos[0];
  const gui = x => a('POST', 'admin/promo', { promo: { on: true, type: 'mission', kieu: 'muc', title: 'Quà', desc: '', reward: 'chip', amount: 1, start: '', end: '', goal: 1, suat: 10, moc: [{ ten: '', goal: 1, reward: 'chip', amount: 1000 }, { ten: '', goal: 2, reward: 'point', amount: 10 }], ...x } });
  await qua(gui({})); m.app.q('DELETE FROM pt_tu').run(); const id = await ma(gui({ ...lay(), suat: 500 }));
  await qua(a('POST', 'admin/phat', { khoa: 'sk:' + lay().id, muc: { bat: true, muc: [1000, 900], capNguoi: null, capMay: null }, reason: 'nâng mức điểm' })); assert.equal((await m.xem(a)).toi, 80000);
  assert.equal((await m.duyet(b, id)).st, 409); assert.equal(lay().suat, 10);
});

test('nâng cấp kho cũ: lệnh điểm tra lại được từ sổ lệnh, lệnh đã duyệt vào tổng, mở lại không nhân đôi, hai số đã đặt giữ nguyên', async t => {
  const dir = tam(t); let app = taoDev({ dir }); const nay = Date.now(), dong = (ai, nhan, n, luc = nay) => app.q('INSERT INTO pt_tu(luc, ai, nhan, so, dong) VALUES(?, ?, ?, ?, ?)').run(luc, ai, nhan, n, n);
  app.db.exec('DROP TABLE pt_nguong; ALTER TABLE pt_tu DROP COLUMN phan; ALTER TABLE pt_tu DROP COLUMN quy; ALTER TABLE pt_tu DROP COLUMN duyet; ALTER TABLE pt_duyet DROP COLUMN phan');
  const lenh = nd => app.q("INSERT INTO lenh VALUES(?, ?, 'sep', ?, '{}')").run(khoa(), nay, JSON.stringify(nd));
  dong('sep', 'p:1', 100); lenh(['chinh', [1, 'cong', 'diem', 100]]); dong('sep', 'p:2', 100); lenh(['chinh', [2, 'cong', 'chip', 100]]); dong('sep', 'p:3', 7); lenh(['adjust', [3, 'point', 7]]); dong('sep', 'p:4', 3); lenh(['chuyen', [1, 4, 'diem', 3]]);
  dong('sep', 'mon', 1000); dong('sep', 'sk', 5); dong('sep', 'p:1', 99999, nay - 2 * 864e5);
  const duyet = (duong, body, n, luc = nay) => app.q("INSERT INTO pt_duyet(luc, aid, ai, duong, body, mota, tt, ai2, luc2, n) VALUES(?, 1, 'sep', ?, ?, 'x', 'duyet', 'pho', ?, ?)").run(luc, '/api/admin/'.replace(/^/, 'POST ') + duong, JSON.stringify(body), luc, n);
  duyet('qt/chinh', { dv: 'diem' }, 2000); duyet('qt/chinh', { dv: 'chip' }, 3000); duyet('qt/chinh', { dv: 'chip' }, 77777, nay - 2 * 864e5); await app.close();
  const tong = { chua: 1000 + 100 + 1000 + 70 + 30 + 50, duyet: 20000 + 3000 }, do_ = () => ({ ...app.q('SELECT TOTAL(CASE duyet WHEN 0 THEN quy END) chua, TOTAL(CASE duyet WHEN 1 THEN quy END) duyet FROM pt_tu WHERE luc > ?').get(nay - 864e5) });
  for (let i = 0; i < 3; i++) { app = taoDev({ dir }); assert.deepEqual(do_(), tong, `lần ${i}`); if (i < 2) await app.close(); }
  app.q('INSERT INTO pt_nguong VALUES(1, 20, 7000000)').run(); await app.close(); app = taoDev({ dir }); assert.deepEqual(do_(), { chua: 1100 + 2 * 1150, duyet: 43000 }, 'mở máy tính lại theo hệ số đang đặt'); await app.close();
  const m = await mo(t, {}, { dir }), a = await m.quan('sep'); assert.deepEqual([(await m.xem(a)).heSo, (await m.xem(a)).tong], [20, 7000000]);
});

test('LIVE không đổi: không đường, không bảng, không số liệu ngưỡng; cộng lớn áp ngay', async t => {
  const m = await mo(t, { canDuyet: 10, tongHe: 10 }, { tao: create }), p = await m.nguoi('khach_a'), a = await m.quan('sep'); const dau = m.w(p).free;
  assert.equal((await m.dat(a, { heSo: 20 }, '10:10')).st, 404); const j = (await a('GET', 'admin/pt')).j; for (const k of ['nguongHe', 'nguong', 'cho']) assert.ok(!(k in j), k);
  await qua(m.cong(a, p, 5e6, 'diem')); assert.equal(m.w(p).free, dau + 5e6); assert.ok(!m.app.q("SELECT 1 FROM sqlite_master WHERE name IN ('pt_nguong', 'pt_tu')").get());
});
