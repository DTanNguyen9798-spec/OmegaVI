// Bao cao nang chay o luong phu (baocao-dev-luong.js, chi DEV): so y nhu tinh tai cho, chi doc, mot luong moi luc, dung chung lan chay, qua gio thi don
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), wt = require('node:worker_threads'), { DatabaseSync } = require('node:sqlite');
// Dem luong cua chinh tep nay truoc khi no lay Worker
const TEP = path.join(__dirname, '..', 'baocao-dev-luong.js'), dem = { mo: 0, song: 0, nhieuNhat: 0 }, Goc = wt.Worker;
wt.Worker = class extends Goc { constructor(f, o) { super(f, o); if (f !== TEP) return; dem.mo++; dem.nhieuNhat = Math.max(dem.nhieuNhat, ++dem.song); this.once('exit', () => dem.song--); } };
const { moHang, moDoc } = require('../baocao-dev-luong.js'), { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), PHAT = require('../phat-dev.js'), KY = require('../baocao-dev.js'), { NGUON } = require('../quantri.js');
class Err extends Error { constructor(status, m) { super(m); this.status = status; } }
const ngay = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv'), thuong = x => JSON.parse(JSON.stringify(x)), hetLuong = async () => { for (let i = 0; i < 500 && dem.song; i++) await new Promise(r => setTimeout(r, 20)); assert.equal(dem.song, 0, 'luồng chưa được dọn'); };

async function may(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bcl-')), app = taoDev({ dir }); let dong = false; const tat = async () => { if (!dong) { dong = true; await app.close(); } };
  t.after(async () => { await tat(); await hetLuong(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const o = `http://127.0.0.1:${app.server.address().port}`; let ck = '';
  const lay = async (p, cookie = ck) => { const r = await fetch(`${o}/api/admin/${p}`, { headers: { cookie } }); return { status: r.status, j: await r.json() }; };
  await setAdmin(app, 'quan_ly', 'mat-khau-thu-1'); const r = await fetch(`${o}/api/admin/login`, { method: 'POST', headers: { origin: o, 'content-type': 'application/json' }, body: JSON.stringify({ name: 'quan_ly', pass: 'mat-khau-thu-1' }) }); ck = r.headers.getSetCookie().map(x => x.split(';')[0]).join('; ');
  const { q, tx } = app;
  tx(() => { for (let i = 1; i <= 30; i++) q('INSERT INTO players(name, key, salt, hash, w, created, seen, loai) VALUES(?, ?, ?, ?, ?, ?, 0, ?)').run('n' + i, 'n' + i, Buffer.alloc(16), Buffer.alloc(32), JSON.stringify({ ...blank(), chip: i * 100, free: i }), Date.now() - i * 864e5, i % 5 ? 'nguoi' : 'may'); });
  tx(() => { for (let i = 0; i < 300; i++) {
    const d = ngay(i % 40), pid = 1 + i % 30, loai = i % 5 ? 'nguoi' : 'may', nguon = ['diemdanh', 'vongquay', 'doidiem', 'epbai', 'cuahang', 'rutgia'][i % 6], dv = i % 4 ? 'chip' : 'diem';
    q('INSERT OR IGNORE INTO nguon_ngay VALUES(?, ?, ?, ?, ?, ?)').run(d, loai, nguon, dv, i * 7, i * 3); q('INSERT OR IGNORE INTO nguon_nguoi VALUES(?, ?, ?, ?, ?, ?)').run(pid, d, nguon, dv, i * 7, i * 3);
    q('INSERT OR IGNORE INTO tro_nguoi VALUES(?, ?, ?, ?, ?, ?)').run(pid, d, i % 2 ? 'taixiu' : 'poker', i * 10, i * 9, i); q('INSERT OR IGNORE INTO tro_ngay VALUES(?, ?, ?, ?, ?, ?)').run(d, loai, i % 2 ? 'taixiu' : 'poker', i * 10, i * 9, i);
    q("INSERT INTO sk_nhan(at, pid, promo, slot, reward, amount) VALUES(?, ?, 'chao', ?, 'chip', 50)").run(Date.now() - (i % 40) * 864e5, pid, 's' + i);
    q("INSERT INTO so_cai(at, pid, dv, so, lydo, sau) VALUES(?, ?, ?, ?, ?, 0)").run(Date.now() - (i % 40) * 864e5, pid, dv, i % 3 ? i : -i, nguon);
  } q('UPDATE so_cai_moc SET day = ?').run(ngay(20)); });
  // So lon hon 2^53: luong phu phai doc duoc nhu may chu
  q("INSERT INTO nguon_ngay VALUES(?, 'may', 'quantri', 'chip', 9007199254740993, 0)").run(ngay(2));
  return { app, lay, tat, dir };
}

test('số từ luồng phụ y như tính tại chỗ, mọi bộ lọc; hai báo cáo không bao giờ có hai luồng', async t => {
  const { app, lay } = await may(t), homNay = ngay(0), n0 = dem.mo; dem.nhieuNhat = 0; let n = 0;
  for (const s of [{}, { nhom: 'tuan', tu: ngay(35), den: ngay(1) }, { nhom: 'thang', tu: ngay(300) }]) {
    const { status, j } = await lay('phat/bc?' + new URLSearchParams(s)); assert.equal(status, 200, JSON.stringify(j)); n++;
    assert.deepEqual(j, thuong(PHAT.tinh(app.q, { tu: ngay(29), den: homNay, nhom: 'ngay', nguonTen: NGUON, ...s }))); assert.ok(j.nguon.length > 3 && j.tong.nguoi.phat > 0 && j.suKien.length);
  }
  for (const s of ['', 'loai=may&kieu=quy', 'loai=tatca&buoc=ngay', 'mau=1']) {
    const { status, j } = await lay('qt/bc/kytinh?' + s); assert.equal(status, 200, JSON.stringify(j)); n++;
    const { mau, loai, buoc, xt, xd, o, giuChan } = j; assert.deepEqual(j, thuong(KY.tinh(app.q, { mau, loai, buoc, xt, xd, gt: giuChan.tu, gd: giuChan.den, homNay, o, nguonTen: NGUON }))); assert.ok(j.so.bang[0].a > 0);
  }
  assert.equal(dem.mo - n0, n, 'mỗi lần hỏi chạy ở luồng phụ'); await Promise.all(['phat/bc', 'qt/bc/kytinh', 'phat/bc?nhom=tuan'].map(p => lay(p).then(r => assert.equal(r.status, 200)))); assert.equal(dem.nhieuNhat, 1);
});

test('hỏi trùng dùng chung một lần chạy; sau khi dữ liệu đổi thì lần hỏi mới thấy số mới; quyền xem giữ nguyên', async t => {
  const { app, lay } = await may(t); await hetLuong(); const n0 = dem.mo, u = { tu: ngay(5), den: ngay(0), nhom: 'ngay', nguonTen: NGUON };
  const hang = moHang({ q: app.q, Err }), l = Array.from({ length: 8 }, () => hang.hoi('phat', { ...u })), kq = await Promise.all(l); assert.equal(dem.mo - n0, 1); assert.ok(kq.every(x => x === kq[0]));
  const kq2 = await Promise.all(Array.from({ length: 8 }, () => lay('phat/bc'))); assert.ok(kq2.every(r => r.status === 200)); assert.ok(dem.mo - n0 <= 3, 'nhiều nhất thêm một lần kế tiếp');
  // Du lieu doi trong luc dang chay: ai hoi sau do phai thay so moi
  const a = lay('phat/bc'); await new Promise(r => setTimeout(r, 60)); app.q("INSERT INTO nguon_ngay VALUES(?, 'nguoi', 'epbai', 'chip', 1234567, 0)").run('2001-01-01'); app.q("UPDATE nguon_ngay SET vao = vao + 1000 WHERE day = ? AND nguon = 'epbai'").run(ngay(3));
  const b = (await lay('phat/bc')).j; await a; assert.deepEqual(b, thuong(PHAT.tinh(app.q, { tu: ngay(29), den: ngay(0), nhom: 'ngay', nguonTen: NGUON }))); assert.equal(b.batDau, '2001-01-01');
  const n1 = dem.mo; for (const p of ['phat/bc', 'qt/bc/kytinh']) assert.equal((await lay(p, '')).status, 401); for (const p of ['phat/bc?nhom=x', 'qt/bc/kytinh?kieu=x']) assert.equal((await lay(p)).status, 400); assert.equal(dem.mo, n1, 'không có quyền hay sai tham số thì không mở luồng');
  await hang.dong();
});

test('kết nối của luồng phụ chỉ đọc', async t => {
  const { app, dir } = await may(t), { db, q } = moDoc(path.join(dir, 'omegavi.db'));
  try { assert.equal(q('SELECT COUNT(*) n FROM players').get().n, 30); for (const s of ["UPDATE players SET w = '{}'", 'DELETE FROM sk_nhan', 'CREATE TABLE x(a)']) assert.throws(() => db.exec(s), /readonly/); } finally { db.close(); }
  assert.equal(app.q('SELECT COUNT(*) n FROM sk_nhan').get().n, 300);
});

test('quá giờ: báo lỗi rõ, luồng được dọn, việc xếp sau vẫn chạy; quá nhiều việc chờ thì từ chối; tắt máy chủ thì trả lỗi', async t => {
  const { app } = await may(t); await hetLuong(); const o = nhom => ({ tu: ngay(5), den: ngay(0), nhom, nguonTen: NGUON }), het = moHang({ q: app.q, Err }, { han: 1 }); dem.nhieuNhat = 0;
  const [a, b] = await Promise.allSettled([het.hoi('phat', o('ngay')), het.hoi('phat', o('tuan'))]);
  for (const x of [a, b]) { assert.equal(x.status, 'rejected'); assert.equal(x.reason.status, 503); assert.match(x.reason.message, /tính quá .* giây nên đã dừng/); } await hetLuong(); assert.equal(dem.nhieuNhat, 1);
  const h = moHang({ q: app.q, Err }, { toiDa: 2 }), l = [h.hoi('phat', o('ngay')), h.hoi('phat', o('tuan'))]; assert.throws(() => h.hoi('phat', o('thang')), e => e.status === 503 && /nhiều báo cáo/.test(e.message)); assert.equal((await Promise.all(l)).length, 2);
  // Loi trong luong: chi viec do hong, viec sau van chay
  const loi = h.hoi('phat', { ...o('ngay'), nguonTen: null }), sau = h.hoi('phat', o('ngay')); await assert.rejects(loi, /Luồng báo cáo lỗi/); assert.equal((await sau).nhom, 'ngay');
  const dangDo = h.hoi('phat', o('ngay')); const hong = assert.rejects(dangDo, e => e.status === 503 && /đang tắt/.test(e.message)); await h.dong(); await hong; await hetLuong(); assert.throws(() => h.hoi('phat', o('ngay')), /đang tắt/);
});

test('tắt máy chủ giữa lúc đang tính: không treo, không còn luồng', async t => { const { lay, tat } = await may(t), p = lay('phat/bc').catch(() => null); await new Promise(r => setTimeout(r, 40)); await tat(); await p; await hetLuong(); });

test('cơ sở dữ liệu trong bộ nhớ: tính ngay tại chỗ, không mở luồng', async t => {
  const { app } = await may(t), db = new DatabaseSync(':memory:'), n0 = dem.mo; t.after(() => db.close());
  for (const { sql } of app.q("SELECT sql FROM sqlite_master WHERE type IN ('table', 'view') AND sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY type").all()) db.exec(sql);
  db.prepare("INSERT INTO config VALUES(1, '{\"promos\":[]}')").run(); db.prepare('INSERT INTO so_cai_moc VALUES(1, ?)').run(ngay(1)); db.prepare("INSERT INTO nguon_ngay VALUES(?, 'nguoi', 'diemdanh', 'chip', 70, 0)").run(ngay(1));
  const x = moHang({ q: s => db.prepare(s), Err }).hoi('phat', { tu: ngay(5), den: ngay(0), nhom: 'ngay', nguonTen: NGUON }); assert.equal(x.tong.nguoi.phat, 70); assert.equal(dem.mo, n0);
});

test('LIVE không khai và không phục vụ tệp luồng báo cáo', async t => {
  const { TRANG, MAYCHU } = require('../tep-live.js'); assert.ok(![...TRANG, ...MAYCHU].includes('baocao-dev-luong.js'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bcl-')), app = create({ dir }); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); for (const p of ['baocao-dev-luong.js', 'api/admin/phat/bc', 'api/admin/qt/bc/kytinh']) assert.equal((await fetch(`http://127.0.0.1:${app.server.address().port}/${p}`)).status, 404, p);
});
