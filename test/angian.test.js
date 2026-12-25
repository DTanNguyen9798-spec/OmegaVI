const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, openDb, blank } = require('../server.js'), { taoDev, KICHBAN } = require('../dev.js'), { soi, giu, LUAT } = require('../soi.js'), { thu, NHOM } = require('../dev/angian.js');
const ROOT = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-ag-')); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; };
const w = x => ({ ...blank(), chip: 1000, ...x }), ma = l => l.map(x => x.ma);

test('cong cu an gian co du moi tro cua kich ban va moi tro dang mo', () => {
  const { GAMES } = require('../server.js');
  for (const id of [...Object.keys(KICHBAN), ...GAMES.filter(g => g.ready).map(g => g.id)]) assert.ok(NHOM.includes(id) && LUAT[id], id);
});

// Nhung cach nay phai bi chan. Cach con lot thi ghi o docs/chong-an-gian.md, khong canh o day de khi va xong khoi do bai
const PHAI_CHAN = ['dev_khoa', 'dat_am', 'dat_le', 'chot2', 'gui_lai', 'hai_tab', 'dong_tab', 'bamdup', 'qua_chip', 'dat_nan', 'dat_lon'];
for (const tro of NHOM.slice(1)) test(`an gian ${tro}: cac cach da chan van chan, chip khop phep tinh rieng, khong bao nham`, async () => {
  const r = await thu(tro, { van: 40 });
  assert.deepEqual(r.ds.filter(x => x.kq === 'LOI'), []);
  for (const m of PHAI_CHAN) assert.equal(r.ds.find(x => x.ma === m).kq, 'CHAN', m);
  assert.deepEqual(r.dungSai.dau, []); assert.deepEqual(r.dungSai.baoNham, []);
  // Cao The tung bi thu voi so thang bang 0 nen in CHAN gia; ban ca tung bao CHAN vi vien hoan duoc dem la thang
  if (r.ds.find(x => x.ma === 'khai').kq === 'LOT') assert.ok(r.ds.find(x => x.ma === 'khai').lech > 0); else assert.fail('LIVE nhận ví từ trình duyệt mà khai ván thắng lại CHẶN: công cụ thử sai');
  if (tro === 'baccarat') for (const m of ['bac_la', 'bac_lech', 'bac_cua', 'bac_he']) assert.ok(r.ds.find(x => x.ma === m).thay.some(x => ['van_do', 'sai_ket_qua'].includes(x)), m);
  const cong = r.ds.find(x => x.ma === 'cong'); if (cong.kq === 'LOT') assert.ok(cong.thay.includes('chip_thua'), 'tu cong chip phai bi ghi lai');
});

test('DEV: ví khóa ở máy chủ, không còn cách nào trong nhóm máy chủ lọt', async () => {
  const r = await thu('maychu');
  assert.ok(r.ds.length > 200); assert.deepEqual(r.ds.filter(x => x.kq !== 'CHAN'), []);
});

test('an gian may chu LIVE (chua doi): chi con cac lo da biet', async () => {
  const r = await thu('maychu', { loai: 'live' });
  assert.deepEqual(r.ds.filter(x => x.kq === 'LOI'), []);
  const biet = ['chip', 'quay_100', 'ngay_mai', 'nhiem_vu', 'dang_ky'];
  assert.deepEqual(r.ds.filter(x => x.kq === 'LOT' && !biet.includes(x.ma)), []);
});

test('may chu giu diem, diem mua, diem khoa, luot quay; choi that thi khong doi', () => {
  const nay = new Date().toLocaleDateString('sv'), cu = w({ free: 200, paid: 50, locked: 7, spins: 2, spun: nay });
  let m = structuredClone({ ...cu, free: 9999, paid: 99, locked: 0, spins: 9 }); assert.equal(giu(cu, m).length, 4);
  assert.deepEqual([m.free, m.paid, m.locked, m.spins], [200, 50, 7, 2]);
  for (const that of [{ ...cu, spins: 1, free: 300 }, { ...cu, spins: 0, free: 400 }, { ...cu, free: 150, paid: 0, chip: 2000 }]) { m = structuredClone(that); assert.deepEqual(giu(cu, m), []); assert.deepEqual(m, that); }
  m = structuredClone({ ...cu, spun: '' }); giu(cu, m); assert.equal(m.spun, nay, 'khong lui ngay quay');
  const truoc = w({ spun: '2020-01-01' }), vua = { ...truoc, spun: nay, free: 100 }; m = structuredClone(vua); assert.deepEqual(giu(truoc, m), []); assert.deepEqual(m, vua);
});

test('bo soi: van that thi im, sua so thi ghi, hinh dang la thi khong sap', () => {
  const cu = w({ played: 3, log: [['taixiu', -10]] });
  assert.deepEqual(soi(cu, w({ chip: 1100, played: 4, log: [['taixiu', 100], ['taixiu', -10]] })), []);
  assert.deepEqual(soi(cu, { ...cu, chip: 1200, free: 0 }, {}).map(x => [x.ma, x.chip]), [['chip_thua', 200]]);
  assert.deepEqual(soi({ ...cu, free: 100 }, { ...cu, free: 0, chip: 2000 }), [], 'doi 100 diem lay 1.000 chip');
  assert.ok(ma(soi(cu, w({ played: 2, log: cu.log }))).includes('van_giam'));
  assert.ok(ma(soi(cu, w({ chip: 1e6 + 1000, played: 4, log: [['taixiu', 1e6], ...cu.log] }))).includes('thang_qua'));
  assert.ok(ma(soi(cu, w({ played: 3, log: [] }))).includes('lich_su'));
  assert.ok(ma(soi(cu, { ...cu, prog: { a: 5 } })).includes('nhiem_vu'));
  const xd = { bet: 100, d: [[2, 0], [3, 0]], me: [[10, 0], [6, 0]], b: [[9, 0], [8, 0]] };
  assert.ok(ma(soi(w({ chip: 900, live: { xidach: xd } }), w({ chip: 900, live: { xidach: { ...xd, me: [[14, 0], [13, 0]] } } }))).includes('van_do'));
  for (const live of [{ xidach: { bet: 10 } }, { luoi: [1, 2] }, { keno: 5 }, { khobau: { open: 'x' } }, { tienlen: null }, { luoi: { air: 'a', shots: {} } }]) { soi(w({ live }), w({})); soi(w({}), w({ live })); soi(w({ live }), w({ live: { xidach: 1, luoi: {} } })); }
});

test('mức tự nhập: số nguyên từ 10 không bị ghi nhầm; âm, lẻ, quá trần thì vẫn bắt', () => {
  const van = (net, chip = 1e6) => ma(soi(w({ chip }), w({ chip: chip + net, played: 1, log: [['taixiu', net]] })));
  for (const net of [13, -13, 12345, -999999]) assert.deepEqual(van(net), [], String(net));
  assert.deepEqual(van(5), ['so_la']);
  for (const [id, net] of [['xidach', 12], ['xidach', 20], ['xidach', 26], ['xidach', 39], ['xidach', -13], ['tienlen', 37], ['phom', 36], ['thabi', -12], ['thabi', 1]]) assert.deepEqual(ma(soi(w({ chip: 1000 }), w({ chip: 1000 + net, played: 1, log: [[id, net]] }))), [], id + ' ' + net);
  const dat = bet => ma(soi(w({ chip: 1000 }), w({ chip: 1000, live: { caothap: { bet, pot: bet, n: 0, c: [5, 0] } } })));
  assert.ok(!dat(13).includes('dat_la'));
  for (const bet of [-100, 0, 9, 10.5, 1e7 + 1, '50']) assert.ok(dat(bet).includes('dat_la'), String(bet));
});

test('nghi van chi ghi nhan: vi van luu dung, khong khoa, gui don dap chi gop mot dong', async t => {
  let app; t.after(() => app.close()); // dong truoc khi xoa thu muc (hook chay theo thu tu dang ky), Windows khong xoa duoc tep dang mo
  app = create({ dir: tam(t) }); // Live: vi con do trinh duyet gui
  const c = { player: null, body: {} }, r = app.q("INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES('a_1', 'a_1', x'00', x'00', ?, 0, ?)").run(JSON.stringify(w()), Date.now()), id = Number(r.lastInsertRowid), hang = () => app.q('SELECT * FROM players WHERE id = ?').get(id);
  for (let i = 1; i <= 5; i++) { c.player = hang(); c.body = { uid: id, ver: hang().ver, w: w({ chip: 1000 + i * 1e6 }) }; app.routes['PUT /api/save'].fn(c); }
  assert.equal(JSON.parse(hang().w).chip, 1000 + 5e6); assert.equal(hang().locked, 0);
  assert.deepEqual(app.q('SELECT ma, n, chip FROM nghi_van').all().map(x => ({ ...x })), [{ ma: 'chip_thua', n: 5, chip: 5e6 }]);
  assert.equal(app.routes['GET /api/admin/nghivan'].role, 'admin');
});

test('co moi truong va dau rieng cua hai co so du lieu', async t => {
  const a = tam(t), b = tam(t), c = tam(t), live = create({ dir: a }), dev = taoDev({ dir: b });
  const state = app => app.routes['GET /api/state'].fn({ req: { headers: {} }, query: new URLSearchParams() }).moiTruong;
  assert.equal(state(live), 'LIVE'); assert.equal(state(dev), 'DEV');
  const dau = app => app.q('PRAGMA application_id').get().application_id; assert.ok(dau(live) && dau(dev) && dau(live) !== dau(dev));
  await live.close(); await dev.close();
  assert.throws(() => openDb(a, true), /không có dấu Dev/); assert.throws(() => openDb(b), /cơ sở dữ liệu Dev/);
  // du lieu Live co tu truoc, chua co dau: mo duoc, du lieu con nguyen, roi duoc dong dau
  let s = openDb(a); s.q("INSERT INTO plays VALUES('taixiu', 3)").run(); s.db.exec('PRAGMA application_id = 0'); s.db.close();
  assert.throws(() => openDb(a, true), /không có dấu Dev/);
  s = openDb(a); assert.equal(s.q('SELECT n FROM plays').get().n, 3); assert.equal(s.q('PRAGMA application_id').get().application_id, 0x4f564c56); s.db.close();
  s = openDb(c); s.db.exec('PRAGMA application_id = 5'); s.db.close(); assert.throws(() => openDb(c), /không phải cơ sở dữ liệu/);
  assert.match(doc('server.js'), /\[LIVE\]/); assert.match(doc('dev.js'), /\[DEV\]/); assert.match(doc('admin.html'), /id="moi"/);
});

test('Live khong nap va khong phuc vu ma dev', () => {
  // Cho duy nhat server.js duoc goi choi.js: trong nhanh if (giuChip), co MAY_CHU_GIU_CHIP, mac dinh tat (test/live-giuchip.test.js: co tat thi khong nap)
  const CHO = "require('./choi.js')", sv = doc('server.js'), nhanh = sv.slice(sv.indexOf('  if (giuChip) {\n')); assert.equal(sv.split(CHO).length, 2); assert.ok(nhanh.slice(0, nhanh.indexOf('\n  }\n')).includes(CHO));
  for (const f of ['server.js', 'soi.js']) assert.ok(!/require\(['"][^'"]*(dev|angian|kichban|choi)[^'"]*['"]\)|DEV_KICHBAN|api\/dev/.test(doc(f).replace(f === 'server.js' ? CHO : '', '')), f);
  for (const f of ['admin.html', 'admin.js', ...[...doc('index.html').matchAll(/src="([^"]+\.js)"/g)].map(m => m[1])]) assert.ok(!/angian|DEV_KICHBAN|DEV_TINH|api\/dev/.test(doc(f)), f);
});

test('soi: trò đã đổi mức trả thì không báo nhầm theo hệ số gốc, sổ chip vẫn soi', () => {
  const cu = w({}), moi = w({ chip: 1005, played: 1, log: [['taixiu', 5]] }); // thắng nhỏ hơn mức đặt tối thiểu: chỉ có được khi mức trả đã đổi
  assert.deepEqual(ma(soi(cu, moi)), ['so_la']); assert.deepEqual(ma(soi(cu, moi, { chinh: new Set(['taixiu']) })), []);
  assert.deepEqual(ma(soi(cu, w({ chip: 5000, played: 1, log: [['taixiu', 84]] }), { chinh: new Set(['taixiu']) })), ['chip_thua']);
});

test('doi chieu chip le: nhieu cua lam tron rieng tung cua, khong noi them ngoai khoang do', () => {
  const { khopTra } = require('../dev/angian.js'), hai = { tra: 57, phan: [28.5, 28.5] }; // hai cua 15 chip, ti le 1,9
  for (const that of [56, 57, 58]) assert.equal(khopTra(hai, that), that, `${that}`);
  for (const that of [55, 59, 57.5]) assert.equal(khopTra(hai, that), 57, `${that}`);
  assert.equal(khopTra({ tra: 190, phan: [190, 0] }, 191), 190, 'so nguyen phai khop tuyet doi');
  assert.equal(khopTra({ tra: 28.5 }, 29), 29); assert.equal(khopTra({ tra: 28.5 }, 30), 28.5);
  assert.equal(khopTra({ tra: 19.000000001 }, 20), 19);
});
