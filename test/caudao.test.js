// Bao khi ti le tra lech muc cong bo (dev/caudao.js, chi DEV): dung nguong, mot dot bao mot lan, tu het, khong lo nguoi choi, khong dung tro hay chip
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), MB = require('../minhbach.js'), CD = require('../dev/caudao.js');
class Err extends Error { constructor(status, m) { super(m); this.status = status; } }
const NGAY = 864e5, gop = l => l.reduce((o, [d, t]) => ({ n: o.n + 1, d: o.d + d, t: o.t + t, dd: o.dd + d * d, tt: o.tt + t * t, dt: o.dt + d * t }), { n: 0, d: 0, t: 0, dd: 0, tt: 0, dt: 0 });
// n van cuoc deu 100, ti le tra dung bang R, moi van thang duoc he lan
const mau = (n, R, he = 2) => { const thang = Math.round(n * R / he); return gop(Array.from({ length: n }, (_, i) => [100, i < thang ? 100 * he : 0])); };

test('ngưỡng: báo cả hai chiều, cần đủ ván, đã báo thì chỉ hết khi về hẳn, giải lớn chưa ra không bị coi là trả thấp', () => {
  const k = { thap: .97, cao: .97, dao: 1 };
  assert.equal(CD.xet(mau(50000, .94), k), -1); assert.equal(CD.xet(mau(50000, 1), k), 1); assert.equal(CD.xet(mau(50000, .97), k), 0);
  assert.equal(CD.xet(mau(3000, .94), k), 0, 'ít ván thì 3 điểm chưa nói gì'); assert.equal(CD.xet(mau(1999, 0), k), null); assert.equal(CD.xet(mau(2000, 0), k), -1, 'không bao giờ trả');
  assert.equal(CD.xet(mau(5e5, .962), k), 0, 'dưới 1 điểm thì thôi'); assert.equal(CD.xet(mau(5e5, .962), k, -1), -1); assert.equal(CD.xet(mau(5e5, .967), k, -1), 0);
  assert.equal(CD.xet(mau(50000, .94), k, 1), -1, 'đổi chiều là đợt khác');
  assert.equal(CD.xet({ ...mau(50000, .94), dd: 50000 ** 2 * 1e4 / 100 }, k), null, 'vài ván cược lớn không tính là nhiều ván');
  // Cua tra 210 lan, dang le trung khoang 28 lan trong 6.000 van, moi trung 6: sai so cua mau nho hon that
  const it = mau(6000, .21, 210); assert.equal(CD.xet(it, { ...k, dao: 14.5 }), 0); assert.equal(CD.xet(it, k), -1); assert.equal(CD.xet(mau(20000, 0, 210), { ...k, dao: 14.5 }), -1);
  // Tro bo phan le: cuoc 10 chip tra 19 thay cho 19,4
  const le = gop(Array.from({ length: 1e5 }, (_, i) => [10, i % 2 ? 19 : 0])); assert.equal(CD.xet(le, k), -1); assert.equal(CD.xet(le, { ...k, le: true }), 0);
  assert.equal(CD.xet(mau(50000, .5), { ...k, thap: null }), 0);
});

test('mỗi trò: khoảng đúng từ mức công bố; trò tự quyết và bắn cá chỉ có mức cao nhất; trò đối kháng thì không xét', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-')), app = taoDev({ dir });
  try {
    const x = Object.fromEntries(MB.tinh(app.q, require('../maychoi.js').nap()).tro.map(g => [g.id, CD.khoang(g)]));
    assert.deepEqual(Object.keys(x).filter(id => !x[id]).sort(), [...require('../quantri.js').KHONG_CHINH].sort());
    assert.deepEqual(Object.keys(x).filter(id => x[id]?.thap === null).sort(), ['bangcuc', 'caothap', 'dieu', 'khobau', 'leothap', 'longcung', 'luoi', 'mientay', 'pokerdoi', 'sanquai', 'thuyen', 'vucsau'], 'trò mới: thêm vào DAO_DONG, hoặc vào đây nếu người chơi tự quyết');
    assert.ok(Math.abs(x.taixiu.thap - .9722) < 1e-9 && x.taixiu.cao === x.taixiu.thap); assert.ok(x.baccarat.thap < .952 && x.baccarat.cao > .989); assert.equal(x.pokerdoi.cao, .9615);
    const g = { id: 'taixiu', muc: [97.22, 97.22], hu: { them: .5 } }; assert.equal(CD.khoang(g).thap, .9722); assert.ok(Math.abs(CD.khoang(g).cao - .9772) < 1e-9, 'hũ chỉ cộng vào đầu cao');
  } finally { return app.close().then(() => fs.rmSync(dir, { recursive: true, force: true })); }
});

test('báo ở mục Cảnh báo một lần cho một đợt, giữ qua lần mở máy, tự hết; không nêu người chơi, không dừng trò, trang công khai không lộ số thô', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-')), app = taoDev({ dir, canSoi: true }); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const o = `http://127.0.0.1:${app.server.address().port}`, { q, tx } = app; let ck = '';
  const goi = async (p, b) => { const r = await fetch(`${o}/api/${p}`, { method: b ? 'POST' : 'GET', headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, ...(b && { body: JSON.stringify(b) }) }), s = r.headers.getSetCookie(); if (s.length) ck = s[0].split(';')[0]; return r.json(); };
  await setAdmin(app, 'sep', 'mat-khau-thu-1'); await goi('admin/login', { name: 'sep', pass: 'mat-khau-thu-1' });
  const cfg = () => JSON.parse(q('SELECT json FROM config').get().json);
  // Moi lan do la mot lan mo may moi: chi con bang cau_dao nho dot dang bao
  const soi = async () => { const mb = MB.gan({ store: app, Err, pub: (_, fn) => fn, cfg }), cd = CD.gan({ store: app, them: [{}, mb], bao: app.pt.bao }); try { await cd.soi(); return JSON.stringify(await mb.routes['GET /api/minhbach']()); } finally { cd.dong(); mb.dong(); } };
  const canh = async () => (await goi('admin/pt')).canhBao.filter(x => /mức công bố/.test(x.nd)), xoa = () => q('DELETE FROM choi_van').run();
  const them = (pid, tro, n, R, x = {}) => tx(() => { const thang = Math.round(n * R / 2); for (let i = 0; i < n; i++) q("INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb, van) VALUES(?, ?, ?, ?, '{}', 100, ?, 0, 1, '{}', ?, ?)").run(pid, crypto.randomUUID(), tro, x.luc ?? Date.now() - NGAY, i < thang ? 200 : 0, x.kb ?? null, crypto.randomUUID()); });
  for (const [id, loai] of [[1, 'nguoi'], [2, 'may']]) q('INSERT INTO players(id, name, key, salt, hash, w, created, seen, loai) VALUES(?, ?, ?, ?, ?, ?, 0, 0, ?)').run(id, 'bimat' + id, 'bimat' + id, Buffer.alloc(16), Buffer.alloc(32), JSON.stringify(blank()), loai);

  them(1, 'taixiu', 3000, .97); them(1, 'pokerdoi', 3000, .5); them(2, 'baucua', 3000, 2); them(1, 'baucua', 3000, 2, { kb: 'epbai' }); // tai khoan may va van ep khong tinh; Poker Doi Bai tra thap la do cach giu
  await soi(); assert.deepEqual(await canh(), []);
  xoa(); them(1, 'taixiu', 3000, .5); them(1, 'pokerdoi', 3000, 1.6); const vi = q('SELECT w FROM players WHERE id = 1').get().w, chu = await soi();
  assert.doesNotMatch(chu, /"(tho|dd|doi|khoa)"/); assert.match(chu, /"thieu":"nguoi"/, 'trang công khai vẫn giấu khi chỉ một người chơi');
  let l = await canh(); assert.equal(l.length, 2); assert.ok(l.every(x => x.nang && x.n === 1)); const tx1 = l.find(x => x.nd.startsWith('Tài Xỉu'));
  assert.match(tx1.nd, /^Tài Xỉu đang trả thấp hơn mức công bố: đo được 50% \(sai số 3,1%\) qua 3\.000 ván, mức công bố 97,22%\./); assert.match(l.find(x => x !== tx1).nd, /^Poker Đổi Bài đang trả cao hơn .* cao nhất 96,15%/); assert.doesNotMatch(JSON.stringify(l), /bimat|#1/);
  assert.equal((await fetch(o)).status, 200); assert.deepEqual(cfg().off, []); assert.equal(q('SELECT co FROM dung_cuoc').get().co, null, 'vẫn nhận cược'); assert.equal(q('SELECT w FROM players WHERE id = 1').get().w, vi);
  await soi(); await soi(); assert.ok((await canh()).every(x => x.n === 1), 'cùng một đợt không báo lại');
  // Sang ngay khac dot cu van con: van khong bao them dong nao
  q("UPDATE canh_bao SET khoa = '2000-01-01|' || id WHERE nd LIKE '%mức công bố%'").run(); await soi(); assert.equal((await canh()).length, 2);
  // Ve binh thuong: het dot, co mot tin nhe; lech lai thi la dot moi
  xoa(); them(1, 'taixiu', 3000, .97); them(1, 'pokerdoi', 3000, 1.6); await soi(); assert.equal(q("SELECT COUNT(*) n FROM cau_dao WHERE tro = 'taixiu'").get().n, 0);
  l = await canh(); assert.equal(l.length, 3); assert.ok(l.some(x => !x.nang && /^Tỉ lệ trả của Tài Xỉu đã về gần mức công bố/.test(x.nd)));
  xoa(); them(1, 'taixiu', 3000, .5); await soi(); assert.equal((await canh()).length, 4);
  assert.equal(q("SELECT COUNT(*) n FROM cau_dao WHERE tro = 'pokerdoi'").get().n, 1, 'tạm thiếu ván thì giữ đợt cũ, khỏi báo lại');
  // Doi ti le: dot cu bo, do lai tu dau
  await goi('admin/qt/tile', { doi: { taixiu: 90 }, reason: 'thu', lydo: 'thu', key: crypto.randomUUID() }); assert.equal(cfg().tile.taixiu, 90); q("UPDATE cau_dao SET luc = luc - 1000").run();
  await soi(); assert.equal(q("SELECT COUNT(*) n FROM cau_dao WHERE tro = 'taixiu'").get().n, 0); assert.equal((await canh()).length, 4);
});

test('chỉ bản DEV có phần này', async t => {
  for (const [tao, co] of [[taoDev, 1], [create, 0]]) { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-')), app = tao({ dir }); assert.equal(app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name = 'cau_dao'").get().n, co); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
});
