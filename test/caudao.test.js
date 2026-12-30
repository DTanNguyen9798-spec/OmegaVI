// Bao khi ti le tra lech muc cong bo (dev/caudao.js, chi DEV): dung nguong, mot dot bao mot lan, tu het, khong lo nguoi choi, khong dung toi chip. Tu ngung nhan cuoc tung tro: tat san, chi Chu bat va mo lai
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-')), app = taoDev({ live: { mucBan: {} }, dir });
  try {
    const x = Object.fromEntries(MB.tinh(app.q, require('../maychoi.js').nap()).tro.map(g => [g.id, CD.khoang(g)]));
    assert.deepEqual(Object.keys(x).filter(id => !x[id]).sort(), [...require('../quantri.js').KHONG_CHINH].sort());
    assert.deepEqual(Object.keys(x).filter(id => x[id]?.thap === null).sort(), ['bangcuc', 'caothap', 'dieu', 'khobau', 'khongchien', 'leothap', 'longcung', 'luoi', 'mientay', 'pokerdoi', 'sanquai', 'thietgiap', 'thuyen', 'vucsau'], 'trò mới: thêm vào DAO_DONG, hoặc vào đây nếu người chơi tự quyết');
    assert.ok(Math.abs(x.taixiu.thap - .9722) < 1e-9 && x.taixiu.cao === x.taixiu.thap); assert.ok(x.baccarat.thap < .952 && x.baccarat.cao > .989); assert.equal(x.pokerdoi.cao, .9615);
    const g = { id: 'taixiu', muc: [97.22, 97.22], hu: { them: .5 } }; assert.equal(CD.khoang(g).thap, .9722); assert.ok(Math.abs(CD.khoang(g).cao - .9772) < 1e-9, 'hũ chỉ cộng vào đầu cao');
  } finally { return app.close().then(() => fs.rmSync(dir, { recursive: true, force: true })); }
});

test('báo ở mục Cảnh báo một lần cho một đợt, giữ qua lần mở máy, tự hết; không nêu người chơi, không dừng trò, trang công khai không lộ số thô', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-')), app = taoDev({ live: { mucBan: {} }, dir, canSoi: true }); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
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

test('ngưỡng tự ngừng chặt hơn ngưỡng báo: đủ 5.000 ván quy đổi, 6 sai số chuẩn, 2 điểm, sai số không nhỏ hơn dao động của trò', () => {
  const k = { thap: .97, cao: .97, dao: 1 };
  assert.equal(CD.phaiNgung(mau(4999, 0), k), 0, 'chưa đủ ván'); assert.equal(CD.phaiNgung(mau(5000, 0), k), -1); assert.equal(CD.phaiNgung(mau(5000, 1.2), k), 1);
  assert.equal(CD.xet(mau(32000, .94), k), -1); assert.equal(CD.phaiNgung(mau(32000, .94), k), 0, 'mới tới mức báo: 5,4 sai số'); assert.equal(CD.phaiNgung(mau(45000, .94), k), -1);
  assert.equal(CD.phaiNgung(mau(1e6, .952), k), 0, 'mẫu rất lớn nhưng lệch dưới 2 điểm'); assert.equal(CD.phaiNgung(mau(1e6, .95 - .002), k), -1);
  assert.equal(CD.phaiNgung({ ...mau(50000, 0), dd: 50000 ** 2 * 1e4 / 100 }, k), 0, 'vài ván cược lớn không tính là nhiều ván');
  // Giai hiem 210 lan, dang le trung 28 lan moi trung 6: khong ngung; khong bao gio trung thi ngung
  assert.equal(CD.phaiNgung(mau(6000, .21, 210), { ...k, dao: 14.5 }), 0); assert.equal(CD.phaiNgung(mau(9000, 0, 210), { ...k, dao: 14.5 }), -1);
  // Khach trung lon hop le: 6.000 van binh thuong va them mot lan trung 1.000 lan
  const lon = [mau(6000, .97), { n: 1, d: 100, t: 1e5, dd: 1e4, tt: 1e10, dt: 1e7 }].reduce((a, b) => Object.fromEntries(Object.keys(a).map(x => [x, a[x] + b[x]]))); assert.equal(CD.phaiNgung(lon, { ...k, dao: 15 }), 0); assert.equal(CD.phaiNgung(lon, { ...k, dao: undefined }), 0);
  assert.equal(CD.phaiNgung(mau(50000, .5), { ...k, thap: null }), 0, 'trò tự quyết trả thấp là do cách chơi'); assert.equal(CD.phaiNgung(mau(50000, 1.2), { ...k, thap: null, dao: undefined }), 1);
});

test('tự ngừng: tắt sẵn, chỉ Chủ bật và mở lại; ngừng đúng một trò, ván đang dở chơi nốt, chip đủ, có nhật ký; mở lại thì chỉ xét ván mới', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-')); let app = taoDev({ live: { mucBan: {} }, dir, canSoi: true, limits: { register: 1000 } }), o; t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  const nghe = async () => { await new Promise(r => app.server.listen(0, '127.0.0.1', r)); o = `http://127.0.0.1:${app.server.address().port}`; }; await nghe(); const q = s => app.q(s);
  const khach = () => { let ck = ''; return async (p, b) => { const r = await fetch(`${o}/api/${p}`, { method: b ? 'POST' : 'GET', headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, ...(b && { body: JSON.stringify(b) }) }), s = r.headers.getSetCookie(); if (s.length) ck = s.at(-1).split(';')[0]; return { st: r.status, j: await r.json() }; }; };
  const quan = async (ten, vai) => { await setAdmin(app, ten, 'mat-khau-thu-1'); if (vai) q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const g = khach(); assert.equal((await g('admin/login', { name: ten, pass: 'mat-khau-thu-1' })).st, 200); return g; };
  const chu = await quan('sep'), ql = await quan('nv_ql', 'quanly'), a = khach(), id = (await a('register', { name: 'cd_a', pass: 'mat-khau-thu-1' })).j.user.id;
  assert.equal((await a('dev/chip', { viec: 'set', pid: id, loai: 'chip', so: 100000, key: 'cap-chip-cd-a' })).st, 200);
  const choi = (tro, cuoc) => a('choi', { uid: id, ver: q('SELECT ver FROM players WHERE id = ?').get(id).ver, ma: crypto.randomUUID(), tro, cuoc }), txi = () => choi('taixiu', { cua: 'tai', muc: 100 });
  const chip = () => JSON.parse(q('SELECT w FROM players WHERE id = ?').get(id).w).chip, off = async () => (await a('state')).j.cfg.off, khop = () => assert.deepEqual(app.soCai.doiChieu().lech, []);
  const soi = async () => { const mb = MB.gan({ store: app, Err, pub: (_, fn) => fn, cfg: () => JSON.parse(q('SELECT json FROM config').get().json) }), cd = CD.gan({ store: app, them: [{}, mb], bao: app.pt.bao }); try { await cd.soi(); return mb; } finally { cd.dong(); mb.dong(); } };
  const them = (tro, n, R, luc = Date.now() - NGAY) => app.tx(() => { const thang = Math.round(n * R / 2); for (let i = 0; i < n; i++) q("INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb, van) VALUES(?, ?, ?, ?, '{}', 100, ?, 0, 1, '{}', NULL, ?)").run(id, crypto.randomUUID(), tro, luc, i < thang ? 200 : 0, crypto.randomUUID()); });
  const LY = 'thử tự ngừng', nk = v => q('SELECT COUNT(*) n FROM audit WHERE action = ?').get(v).n;

  // Tat san: lech rat xa van chi bao
  them('khobau', 6000, 1.6); them('taixiu', 6000, .97); await soi(); assert.deepEqual((await chu('admin/caudao')).j.ngung, []); assert.equal((await chu('admin/caudao')).j.bat, false); assert.equal(q("SELECT COUNT(*) n FROM cau_dao WHERE tro = 'khobau'").get().n, 1);
  // Chi Chu
  for (const [p, b] of [['caudao'], ['caudao/bat', { bat: true, reason: LY }], ['caudao/mo', { tro: 'khobau', reason: LY }]]) { assert.equal((await ql(`admin/${p}`, b)).st, 403, p); assert.equal((await khach()(`admin/${p}`, b)).st, 401, p); }
  assert.equal((await chu('admin/caudao/bat', { bat: true, reason: '' })).st, 400); assert.equal((await chu('admin/caudao/bat', { bat: 1, reason: LY })).st, 400);
  // Van do mo truoc luc ngung
  const mo = await choi('khobau', { viec: 'mo', muc: 100, n: 3 }); assert.equal(mo.st, 200); const { van, buoc } = mo.j.kq.live;
  assert.equal((await chu('admin/caudao/bat', { bat: true, reason: LY })).j.bat, true); assert.equal(nk('Bật tự ngừng trò trả lệch'), 1); const mb = await soi();
  let d = (await chu('admin/caudao')).j; assert.deepEqual(d.ngung.map(x => x.tro), ['khobau']); assert.match(d.ngung[0].nd, /^đang trả cao hơn mức công bố: đo được 160%/); assert.equal(nk('Tự ngừng nhận cược một trò'), 1); assert.equal(mb.denTra().muc, 'do'); assert.deepEqual(mb.denTra().tro, ['khobau']);
  assert.match(q("SELECT nd FROM canh_bao WHERE khoa LIKE '%|lech_so_tra:khobau'").get().nd, /ở mục Tự ngừng trò\.$/, 'câu báo không bị cắt');
  assert.deepEqual(await off(), ['khobau'], 'sảnh thấy trò tạm đóng'); assert.deepEqual(JSON.parse(q('SELECT json FROM config').get().json).off, [], 'không ghi vào cấu hình');
  await soi(); assert.equal(nk('Tự ngừng nhận cược một trò'), 1, 'đã ngừng thì không ghi lại');
  // Tro khac van choi; nguoi co quyen dong mo tro khong mo duoc
  assert.equal((await txi()).st, 200); assert.equal((await ql('admin/game', { id: 'khobau', off: false })).st, 200); assert.deepEqual(await off(), ['khobau']);
  // Giu qua lan mo may; van do choi not, tra dung; van moi bi tu choi va khong mat chip
  await app.close(); app = taoDev({ live: { mucBan: {} }, dir, canSoi: true, limits: { register: 1000 } }); await nghe();
  const bay = JSON.parse(q("SELECT g FROM choi_do WHERE pid = ? AND tro = 'khobau'").get(id).g).traps, i = [0, 1, 2, 3].find(x => !bay.includes(x)), c0 = chip();
  let r = await choi('khobau', { viec: 'lat', i, van, buoc }); assert.equal(r.st, 200); r = await choi('khobau', { viec: 'lay', van, buoc: r.j.kq.live.buoc }); assert.equal(r.st, 200); assert.ok(r.j.kq.live.done && r.j.kq.live.back > 0); assert.equal(chip() - c0, r.j.kq.live.back + (r.j.hu ?? 0)); khop();
  const c1 = chip(); r = await choi('khobau', { viec: 'mo', muc: 100, n: 3 }); assert.equal(r.st, 403); assert.match(r.j.error, /tạm đóng/); assert.equal(chip(), c1); khop();
  // Tat cong tac khong mo tro dang ngung
  await chu('admin/caudao/bat', { bat: false, reason: LY }); assert.deepEqual(await off(), ['khobau']); await chu('admin/caudao/bat', { bat: true, reason: LY });
  // Mo lai: can ly do, dung tro; van cu con trong 28 ngay khong lam ngung lai
  assert.equal((await chu('admin/caudao/mo', { tro: 'khobau', reason: '' })).st, 400); assert.equal((await chu('admin/caudao/mo', { tro: 'taixiu', reason: LY })).st, 400); assert.deepEqual((await chu('admin/caudao/mo', { tro: 'khobau', reason: LY })).j.ngung, []); assert.equal(nk('Mở lại nhận cược một trò'), 1);
  assert.deepEqual(await off(), []); assert.equal((await choi('khobau', { viec: 'mo', muc: 100, n: 3 })).st, 200); await new Promise(x => setTimeout(x, 5));
  await soi(); assert.deepEqual(await off(), []);
  // Van moi tu luc mo lai van lech: ngung lan nua
  them('khobau', 6000, 1.6, Date.now()); await new Promise(x => setTimeout(x, 5)); await soi(); d = (await chu('admin/caudao')).j; assert.deepEqual(d.ngung.map(x => x.tro), ['khobau']); assert.match(d.ngung[0].nd, /qua 6\.00[01] ván/, 'chỉ đếm ván từ lúc mở lại');
});

test('bắn cá và Casino Live: ngừng giữa mẻ, giữa ván thì mẻ và ván đó vẫn chốt đủ, không nhận cái mới', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-')), app = taoDev({ dir, limits: { register: 1000 }, live: { mucBan: {}, nhip: { dat: 700, khoa: 50, xem: 100, dien: 0 } } }), { q } = app; t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const o = `http://127.0.0.1:${app.server.address().port}`; let ck = '';
  const goi = async (p, b) => { const r = await fetch(`${o}/api/${p}`, { method: b ? 'POST' : 'GET', headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, ...(b && { body: JSON.stringify(b) }) }), s = r.headers.getSetCookie(); if (s.length) ck = s.at(-1).split(';')[0]; return { st: r.status, j: await r.json() }; };
  const id = (await goi('register', { name: 'cd_b', pass: 'mat-khau-thu-1' })).j.user.id; await goi('dev/chip', { viec: 'set', pid: id, loai: 'chip', so: 1e6, key: 'cap-chip-cd-b' });
  const ver = () => q('SELECT ver FROM players WHERE id = ?').get(id).ver, choi = (tro, cuoc) => goi('choi', { uid: id, ver: ver(), ma: crypto.randomUUID(), tro, cuoc });
  const ngung = tro => q("INSERT INTO ngung_tro(tro, co, luc) VALUES(?, 'thử', 1)").run(tro);
  const L = require('../maychoi.js').nap(), ca = JSON.parse(L("luVg = 'luoi'; JSON.stringify({ ti: luLoai().map(luChet), muc: luSanhDs()[0].muc[0], ca: luLoai()[0].id })")), ban = { viec: 'ban', ti: ca.ti, hu: null, dan: [[ca.muc, ca.ca, 0]] };
  assert.equal((await choi('luoi', ban)).st, 200); ngung('luoi');
  let r = await choi('luoi', ban); assert.equal(r.st, 403); r = await choi('luoi', { viec: 'keo' }); assert.equal(r.st, 200); assert.equal(r.j.kq.live.done, true); assert.equal(r.j.kq.tong, ca.muc);
  // Live: dat roi moi ngung; van do van mo, tra xong, roi ban nghi
  assert.equal((await goi('live/nap', { uid: id, ver: ver(), so: 1000 })).st, 200); const nghe = new AbortController(), tab = await fetch(`${o}/api/live/nghe?ban=longho`, { headers: { cookie: ck }, signal: nghe.signal }); tab.body.pipeTo(new WritableStream()).catch(() => {});
  const b = app.casino.ban.longho, cho = async (f, m) => { for (let i = 0; i < 400; i++) { if (f()) return; await new Promise(x => setTimeout(x, 10)); } assert.fail(m); };
  await cho(() => b.pha === 'dat', 'bàn không mở ván'); const v = b.van; await goi('congbang/live?ban=longho');
  r = await goi('live/dat', { uid: id, ma: 'lenh-thu-01', ban: 'longho', van: v, cua: { d: 100 } }); assert.equal(r.st, 200, JSON.stringify(r.j)); ngung('longho');
  await cho(() => b.pha === 'nghi', 'bàn không nghỉ'); assert.equal(b.van, v, 'không mở ván mới'); const c = q('SELECT dat, tra, hoan FROM lv_cuoc WHERE van = ? AND pid = ?').get(v, id); assert.equal(c.dat, 100); assert.ok(c.tra !== null && !c.hoan); assert.deepEqual(app.casino.kiem(), []); assert.deepEqual(app.soCai.doiChieu().lech, []);
  nghe.abort();
});

test('chỉ bản DEV có phần này', async t => {
  for (const [tao, co] of [[taoDev, 1], [create, 0]]) { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-')), app = tao({ dir }); assert.equal(app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name = 'cau_dao'").get().n, co); assert.equal(app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'ngung_tro%'").get().n, 2 * co); assert.equal(Object.keys(app.routes).filter(k => k.includes('admin/caudao')).length, 3 * co); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
});
