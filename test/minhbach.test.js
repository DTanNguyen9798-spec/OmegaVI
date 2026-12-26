// Trang minh bach (minhbach.js, chi DEV): so gop dung, sai so theo phuong sai that, khong lo du lieu, co bo nho dem, LIVE khong co
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), wt = require('node:worker_threads'), crypto = require('node:crypto');
const TEP = path.join(__dirname, '..', 'minhbach.js'), dem = { mo: 0 }, Goc = wt.Worker;
wt.Worker = class extends Goc { constructor(f, o) { super(f, o); if (f === TEP) { dem.mo++; this.once('message', () => dem.khiXong?.()); } } };
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { gan, uocLuong } = require('../minhbach.js');
class Err extends Error { constructor(status, m) { super(m); this.status = status; } }
const NGAY = 864e5, MK = 'mat-khau-thu-1';

async function mo(t, dev = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mb-')), app = (dev ? taoDev : create)({ dir }); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const o = `http://127.0.0.1:${app.server.address().port}`; let ck = '';
  const goi = async (p, b) => { const r = await fetch(`${o}/${p}`, { method: b ? 'POST' : 'GET', headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, ...(b && { body: JSON.stringify(b) }) }); const s = r.headers.getSetCookie(); if (s.length) ck = s.map(x => x.split(';')[0]).join('; '); const chu = await r.text(); let j; try { j = JSON.parse(chu); } catch {} return { status: r.status, chu, j }; };
  const { q, tx } = app;
  const nguoi = (id, loai = 'nguoi') => q('INSERT INTO players(id, name, key, salt, hash, w, created, seen, loai) VALUES(?, ?, ?, ?, ?, ?, 0, 0, ?)').run(id, 'bimat' + id, 'bimat' + id, Buffer.alloc(16), Buffer.alloc(32), JSON.stringify(blank()), loai);
  const dong = (pid, tro, dat, tra, { luc = Date.now() - NGAY, van = crypto.randomUUID(), kb = null, cb = null } = {}) => q("INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb, cb, van) VALUES(?, ?, ?, ?, '{}', ?, ?, 0, 1, '{}', ?, ?, ?)").run(pid, crypto.randomUUID(), tro, luc, dat, tra, kb, cb, van);
  const cua = async id => (await goi('api/minhbach')).j.tro.find(x => x.id === id);
  return { app, q, tx, goi, nguoi, dong, cua };
}

test('sai số: bằng công thức phương sai của ước lượng tỉ số, phủ khoảng 95%; không tính được thì trả null', () => {
  const gop = l => l.reduce((o, [d, t]) => ({ n: o.n + 1, d: o.d + d, t: o.t + t, dd: o.dd + d * d, tt: o.tt + t * t, dt: o.dt + d * t }), { n: 0, d: 0, t: 0, dd: 0, tt: 0, dt: 0 });
  // Cuoc bang nhau thi phai ra dung do lech chuan mau quen thuoc
  const deu = Array.from({ length: 2000 }, (_, i) => [100, i % 2 ? 190 : 0]), r = uocLuong(gop(deu)), s = Math.sqrt(deu.reduce((a, [, t]) => a + (t / 100 - .95) ** 2, 0) / 1999);
  assert.equal(r.tiLe, .95); assert.ok(Math.abs(r.sai - 1.96 * s / Math.sqrt(2000)) < 1e-12);
  // Cuoc lon nho khac nhau: mo phong 2.000 lan, ti le that .95 phai nam trong khoang gan 95% so lan
  let h = 7; const rnd = () => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 2 ** 32; let trung = 0;
  for (let k = 0; k < 2000; k++) { const x = uocLuong(gop(Array.from({ length: 1000 }, () => { const d = [10, 50, 100, 500][Math.floor(rnd() * 4)]; return [d, rnd() < .475 ? 2 * d : 0]; }))); trung += Math.abs(x.tiLe - .95) <= x.sai; }
  assert.ok(trung > 1860 && trung < 1940, `phủ ${trung / 20}%`);
  assert.equal(uocLuong(gop(Array.from({ length: 2000 }, () => [100, 95]))).sai, null, 'ván nào cũng trả y nhau');
  assert.deepEqual(uocLuong(gop([...deu, [1e9, 0]])), { tiLe: null, sai: null }, 'một ván cược lớn quyết định cả con số');
  assert.equal(uocLuong(gop([])).tiLe, null);
});

test('chỉ tính ván thật của người thật; đủ ván mới hiện số; ván nhiều bước là một ván; không lộ dữ liệu', async t => {
  const { q, tx, goi, nguoi, dong } = await mo(t);
  tx(() => {
    for (let i = 1; i <= 7; i++) nguoi(i, i === 5 ? 'may' : 'nguoi');
    q('INSERT INTO dev_tk VALUES(1, 6)').run(); q('INSERT INTO dev_xoa VALUES(7)').run();
    for (let i = 0; i < 1234; i++) dong(1 + i % 4, 'taixiu', 100, i % 2 ? 190 : 0);
    for (const pid of [5, 6, 7]) for (let i = 0; i < 500; i++) dong(pid, 'taixiu', 100, 5000); // may, tai khoan thu, tai khoan thu da xoa
    for (let i = 0; i < 300; i++) { dong(1, 'taixiu', 100, 5000, { kb: 'epbai' }); dong(1, 'taixiu', 100, 5000, { cb: '{"camKet":"x","ep":true}' }); dong(1, 'taixiu', 100, 5000, { luc: Date.now() - 29 * NGAY }); }
    for (let i = 0; i < 999; i++) dong(1 + i % 4, 'baucua', 100, 100 * (i % 2));
    for (let i = 0; i < 1500; i++) dong(1 + i % 2, 'poker', 100, 200 * (i % 2)); // du van nhung chi hai nguoi
    // 600 van hai buoc la 600 van, khong phai 1.200
    for (let i = 0; i < 600; i++) { const van = crypto.randomUUID(); dong(1 + i % 4, 'caothap', 100, 0, { van }); dong(1 + i % 4, 'caothap', 0, 190, { van }); }
    // 1.000 van du, them van con do: khong duoc tinh
    for (let i = 0; i < 1000; i++) { const van = crypto.randomUUID(); dong(1 + i % 4, 'leothap', 100, 0, { van }); dong(1 + i % 4, 'leothap', 0, i % 2 ? 192 : 0, { van }); }
    const van = crypto.randomUUID(); dong(1, 'leothap', 1e6, 0, { van }); q('INSERT INTO choi_do VALUES(1, ?, 0, ?)').run('leothap', JSON.stringify({ van }));
    // Live: 1.000 van ban, moi van ba nguoi cung ket qua; van hoan khong tinh. Ban VIP gop vao tro goc
    for (let i = 0; i < 1000; i++) for (const pid of [1, 2, 3]) q("INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra) VALUES(?, ?, ?, '{}', 100, ?)").run(Date.now() - NGAY + i, i % 2 ? 'longho' : 'longho-vip', pid, i % 4 < 2 ? 192 : 0);
    for (let i = 0; i < 500; i++) q("INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra, hoan) VALUES(?, 'longho', 1, '{}', 100, 100, 1)").run(Date.now() - 2 * NGAY + i);
  });
  const { status, chu, j } = await goi('api/minhbach'), x = Object.fromEntries(j.tro.map(g => [g.id, g])); assert.equal(status, 200, chu);
  assert.equal(x.taixiu.do.van, 1200); assert.equal(x.taixiu.do.tiLe, 95);
  const nua = 196 * .95 / Math.sqrt(1234); assert.ok(Math.abs(x.taixiu.do.khoang[1] - 95 - nua) < .11 && Math.abs(95 - x.taixiu.do.khoang[0] - nua) < .11, JSON.stringify(x.taixiu.do));
  assert.deepEqual(x.baucua.do, { thieu: 'van' }); assert.deepEqual(x.poker.do, { thieu: 'nguoi' }); assert.deepEqual(x.caothap.do, { thieu: 'van' }); assert.deepEqual(x.xidach.do, { thieu: 'van' });
  assert.equal(x.leothap.do.van, 1000); assert.equal(x.leothap.do.tiLe, 96);
  assert.equal(x.longho.do.van, 1000); assert.equal(x.longho.do.tiLe, 96); assert.ok(x.longho.do.khoang[1] - 96 > 5.8, 'ba người cùng bàn không làm sai số hẹp đi'); assert.ok(!x['longho-vip']);
  assert.doesNotMatch(chu, /bimat|"(pid|dat|ai|khoa)"/); assert.ok(!/:1234\b/.test(chu), 'số ván phải làm tròn');
  // Tro khong chinh duoc noi dung nhu vay, dung bang KHONG_CHINH cua quan tri
  assert.deepEqual(j.tro.filter(g => !g.chinh).map(g => g.id).sort(), [...require('../quantri.js').KHONG_CHINH].sort()); assert.ok(j.tro.filter(g => !g.chinh).every(g => !g.muc && !g.cua));
  assert.deepEqual(x.taixiu.muc, [97.22, 97.22]); assert.deepEqual(x.baccarat.muc, [85.64, 98.94]); // cua Hoa va cua phu theo anh mau, ngoai le trong PLAN.md
});

test('không lộ kết quả của một người: ván cược lớn át cả mẫu, hoặc một người chiếm quá nửa số ván hay tiền cược', async t => {
  const { q, tx, goi, nguoi, dong } = await mo(t);
  const live = (ban, i, pid, dat) => q("INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra) VALUES(?, ?, ?, '{}', ?, ?)").run(Date.now() - NGAY + i, ban, pid, dat, i % 2 ? 2 * dat : 0);
  tx(() => {
    for (let i = 1; i <= 5; i++) nguoi(i);
    for (let i = 0; i < 1200; i++) dong(1 + i % 4, 'taixiu', 10, i % 2 ? 19 : 0); dong(5, 'taixiu', 1e7, 1.94e7);
    for (let i = 0; i < 1500; i++) dong(1, 'baucua', 100, i % 3 ? 0 : 200); dong(2, 'baucua', 10, 0); dong(3, 'baucua', 10, 0);
    for (let i = 0; i < 1200; i++) dong(i % 10 < 4 ? 1 : 2 + i % 4, 'xocdia', i % 10 < 4 ? 1000 : 100, i % 2 ? 190 : 0); // it van hon nua nhung qua nua tien
    for (let i = 0; i < 1200; i++) dong(i % 10 < 6 ? 1 : 2 + i % 4, 'poker', i % 10 < 6 ? 10 : 100, i % 2 ? 19 : 0); // it tien nhung qua nua so van
    for (let i = 0; i < 1200; i++) dong(1 + i % 4, 'keno', 100, i % 2 ? 190 : 0); // chia deu: van hien
    for (let i = 0; i < 1200; i++) { live('roulette', i, 1, 1000); live('roulette', i, 2, 10); live('roulette', i, 3, 10); for (const pid of [1, 2, 3]) live('sicbo', i, pid, 100); }
  });
  const x = Object.fromEntries((await goi('api/minhbach')).j.tro.map(g => [g.id, g.do]));
  assert.deepEqual(x.taixiu, { thieu: 'van' }); for (const id of ['baucua', 'xocdia', 'poker', 'roulette']) assert.deepEqual(x[id], { thieu: 'nguoi' }, id);
  assert.equal(x.keno.tiLe, 95); assert.equal(x.sicbo.tiLe, 100); assert.equal(x.sicbo.van, 1200);
});

test('đổi tỉ lệ trong lúc đang tính: người hỏi nhận mức mới; đổi mãi thì tính lại tối đa hai lần rồi 503', async t => {
  const { app, q } = await mo(t), cfg = () => JSON.parse(q('SELECT json FROM config').get().json), dat = m => { const c = cfg(); c.tile = { taixiu: m }; q('UPDATE config SET json = ?').run(JSON.stringify(c)); };
  t.after(() => { dem.khiXong = null; });
  const g = gan({ store: app, Err, pub: (_, fn) => fn, cfg }), xem = g.routes['GET /api/minhbach'], muc = r => r.tro.find(x => x.id === 'taixiu').muc[0];
  dat(95); let n0 = dem.mo; dem.khiXong = () => { dem.khiXong = null; dat(90); };
  const [a, b] = await Promise.all([xem(), xem()]); assert.ok(Math.abs(muc(a) - 90) < 1 && Math.abs(muc(b) - 90) < 1, `${muc(a)} ${muc(b)}`); assert.equal(dem.mo - n0, 2);
  let m = 90; dem.khiXong = () => dat(m = m === 90 ? 91 : m + 1); dat(89); n0 = dem.mo; await assert.rejects(async () => xem(), { status: 503 }); assert.equal(dem.mo - n0, 3);
  dem.khiXong = null; assert.ok(Math.abs(muc(await xem()) - m) < 1); g.dong();
});

test('lịch sử đổi tỉ lệ: ngày, cũ, mới; không có tên quản trị, lý do, giờ; đổi xong thì đo lại từ đầu và không đưa số cũ', async t => {
  const m = await mo(t), { app, q, tx, goi, nguoi, dong, cua } = m;
  tx(() => { for (let i = 1; i <= 3; i++) nguoi(i); for (let i = 0; i < 1200; i++) dong(1 + i % 3, 'taixiu', 100, i % 2 ? 190 : 0); });
  assert.equal((await cua('taixiu')).do.van, 1200); assert.equal((await cua('taixiu')).suN, 0);
  await setAdmin(app, 'sep_bi_mat', MK); assert.equal((await goi('api/admin/login', { name: 'sep_bi_mat', pass: MK })).status, 200);
  const doi = async (p, d, lydo = 'ly do noi bo') => { const r = await goi('api/admin/qt/' + p, { doi: d, reason: lydo, lydo, key: crypto.randomUUID() }); assert.equal(r.status, 200, r.chu); };
  await doi('tile', { taixiu: 96 }); await doi('tile', { taixiu: 94.5 }); await doi('tile', { taixiu: null });
  await doi('them', { 'ca:luoi:com': 480000, 'hu:taixiu': { n: 1000, x: 5, bat: true } }); await doi('phao', { luoi: { gia: 2, bat: 1.9, nhip: 3, phi: 1000 } });
  const { chu, j } = await goi('api/minhbach'), x = j.tro.find(g => g.id === 'taixiu'), l = j.tro.find(g => g.id === 'luoi'), nay = new Date().toLocaleDateString('sv');
  assert.deepEqual(x.do, { thieu: 'van' }, 'ván trước lần đổi không đo mức mới');
  assert.deepEqual(x.su, [{ ngay: nay, loai: 'hu', cu: null, moi: { n: 1000, x: 5 } }, { ngay: nay, loai: 'chung', cu: 94.5, moi: null }, { ngay: nay, loai: 'chung', cu: 96, moi: 94.5 }, { ngay: nay, loai: 'chung', cu: null, moi: 96 }]);
  assert.deepEqual(x.hu, { n: 1000, x: 5, them: .5 }); assert.deepEqual(x.muc, [97.22, 97.22]);
  assert.deepEqual(l.su, [{ ngay: nay, loai: 'phao', cu: { gia: 2, bat: 2, phi: 5000 }, moi: { gia: 2, bat: 1.9, phi: 1000 } }, { ngay: nay, loai: 'ca', con: 'Cá cơm', cu: null, moi: 96 }]);
  assert.deepEqual(l.muc, [95.5, 96]); assert.equal(l.phao.phi, 1000); assert.ok(l.phao.muc[1] < 95.5);
  assert.doesNotMatch(chu, /sep_bi_mat|noi bo|lydo|"at"|reason/);
});

test('gọi dồn dập chỉ tính một lần; quá hạn thì trả số cũ ngay rồi tính lại phía sau; lỗi thì nghỉ, không mở luồng liên tục', async t => {
  const { app, goi } = await mo(t), n0 = dem.mo;
  const l = await Promise.all(Array.from({ length: 30 }, () => goi('api/minhbach'))); assert.ok(l.every(r => r.status === 200 && r.chu === l[0].chu)); await goi('api/minhbach'); assert.equal(dem.mo - n0, 1);
  const pub = (_, fn) => fn, cfg = () => JSON.parse(app.q('SELECT json FROM config').get().json), g = gan({ store: app, Err, pub, cfg }, { giu: 1 }), xem = g.routes['GET /api/minhbach'];
  const a = await xem(); await new Promise(r => setTimeout(r, 5)); const n1 = dem.mo, b = await xem(); assert.equal(b.luc, a.luc); assert.equal(dem.mo - n1, 1);
  for (let i = 0; i < 200 && (await xem()).luc === a.luc; i++) await new Promise(r => setTimeout(r, 20)); assert.notEqual((await xem()).luc, a.luc); g.dong(); await assert.rejects(async () => xem(), { status: 503 });
  const cu = console.error; console.error = () => {}; t.after(() => { console.error = cu; });
  const h = gan({ store: app, Err, pub, cfg }, { han: 1 }), n2 = dem.mo; for (let i = 0; i < 5; i++) await assert.rejects(async () => h.routes['GET /api/minhbach'](), { status: 503 }); assert.equal(dem.mo - n2, 1); h.dong();
});

test('DEV có trang, khách xem được nhưng sảnh không có lối vào; LIVE không có trang, đường hay lối vào', async t => {
  const d = await mo(t), l = await mo(t, false);
  for (const f of ['minhbach.html', 'minhbach-web.js']) { assert.equal((await d.goi(f)).status, 200); assert.equal((await l.goi(f)).status, 404); }
  assert.equal((await d.goi('minhbach.js')).status, 404); assert.equal((await l.goi('api/minhbach')).status, 404); assert.doesNotMatch((await d.goi('')).chu, /minhbach/); assert.doesNotMatch((await l.goi('')).chu, /minhbach/);
  const html = (await d.goi('minhbach.html')).chu; assert.match(html, /<script src="phong\.js" async>/); assert.doesNotMatch(html, /fonts\.googleapis/); assert.match(html, /trung bình dài hạn/);
  for (const f of [...require('../tep-live.js').TRANG, ...require('../tep-live.js').MAYCHU]) assert.doesNotMatch(f, /minhbach/);
});
