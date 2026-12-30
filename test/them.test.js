// Tỉ lệ chết từng con cá và nổ hũ: khóa 'ca:<trò>:<cá>', 'hu:<trò>' trong cfg.tile
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { nap } = require('../maychoi.js'), { create, setAdmin, blank } = require('../server.js');
const run = nap(), J = c => JSON.parse(run(`JSON.stringify(${c})`)), ap = c => run(`TILE.ap(${JSON.stringify(c)})`), kiem = c => run(`TILE.kiem(${JSON.stringify(c)})`);
const CA = ['luoi', 'longcung', 'bangcuc', 'mientay', 'vucsau', 'sanquai', 'khongchien', 'thietgiap'];

test('sáu trò bắn cá, mỗi con một dòng, mặc định y như cũ', () => {
  const t = J('TILE.bangThem({})'); assert.deepEqual(Object.keys(t.ca).sort(), [...CA].sort());
  for (const id of CA) {
    assert.deepEqual(t.ca[id].ds.map(f => f.id), J(`luLoai('${id}').map(f => f.id)`));
    for (const f of t.ca[id].ds) { assert.equal(f.chung * f.m, 955000); assert.ok(f.m * f.min >= 850000 && f.m * f.max <= 990000); assert.ok(fs.existsSync(path.join(__dirname, '..', f.anh)), f.anh); }
  }
  assert.equal(run("luRieng('com')"), undefined); assert.equal(run('luKhoang()'), '95,5%');
});

test('chỉnh một con: trò đọc đúng, con khác giữ nguyên, ngoài khoảng thì bỏ', () => {
  const k = { 'ca:longcung:quy': 6000 }; assert.equal(kiem(k), ''); ap(k); run("luVg = 'longcung'");
  assert.equal(run("luRoll(150, n => n === 1e6 ? 5999 : -1, 'quy')"), true); assert.equal(run("luRoll(150, n => n === 1e6 ? 6000 : -1, 'quy')"), false);
  assert.equal(run("luRoll(2, n => n === 2000 ? 954 : 1e9, 'cavang')"), true);
  assert.deepEqual(J('TILE.bang().longcung').map(x => x[1]), [.955, .9]);
  run("luVg = 'luoi'"); assert.equal(run("luRieng('rong')"), undefined, 'trò khác không đổi');
  for (const c of [5666, 6601, 6000.5, '6000']) assert.notEqual(kiem({ 'ca:longcung:quy': c }), '', String(c));
  assert.match(kiem({ 'ca:longcung:khongco': 6000 }), /Không có con cá/);
  ap({ 'ca:longcung:quy': 999999 }); assert.equal(run("window.caChet('longcung', 'quy')"), undefined);
  ap({}); assert.deepEqual(J('TILE.bang().longcung'), [['Mỗi viên trúng cá', .955]]);
});

test('mô phỏng một con chỉnh riêng: bắt đúng tỉ lệ đã đặt', () => {
  ap({ 'ca:luoi:com': 425000 }); run("luVg = 'luoi'");
  const n = 2e5, bat = run(`let n = 0; for (let i = 0; i < ${n}; i++) n += luRoll(2, rnd, 'com'); n`);
  assert.ok(Math.abs(bat / n - .425) < .006, String(bat / n)); ap({});
});

test('hũ: mặc định tắt, tổng tỉ lệ phải trong khoảng, rút không theo người', () => {
  assert.deepEqual(J('TILE.hu'), {});
  assert.equal(kiem({ 'hu:taixiu': { n: 10000, x: 100, bat: true } }), '');
  assert.match(kiem({ 'hu:taixiu': { n: 1000, x: 100, bat: true } }), /85% đến 99%/);
  assert.equal(kiem({ 'hu:taixiu': { n: 1000, x: 100, bat: false } }), '');
  assert.equal(kiem({ taixiu: 88, 'hu:taixiu': { n: 1000, x: 100, bat: true } }), '');
  assert.match(kiem({ 'hu:taixiu': { n: 5, x: 1, bat: true } }), /N từ 10/);
  ap({ 'hu:taixiu': { n: 1000, x: 100, bat: true } }); assert.deepEqual(J('TILE.hu'), {}, 'vượt khoảng thì không rút');
  for (const id of J('GAMES.map(g => g.id)')) assert.equal(kiem({ [`hu:${id}`]: { n: 100000, x: 100, bat: true } }) === '' || ['baccarat', 'tienlen', 'demla', 'lieng', 'samloc', 'maubinh'].includes(id), true, id);
  for (const id of ['tienlen', 'demla', 'lieng', 'samloc', 'maubinh']) {
    const c = { [`hu:${id}`]: { n: 100000, x: 100, bat: true } };
    assert.match(kiem(c), /tạm không bật hũ/); ap(c); assert.equal(J(`TILE.hu.${id} ?? null`), null, 'không rút hũ'); ap({});
    assert.equal(kiem({ [`hu:${id}`]: { n: 100000, x: 100, bat: false } }), '');
  }
  assert.match(kiem({ 'hu:baccarat': { n: 100000, x: 200, bat: true } }), /Baccarat/);
});

test('hũ: trúng thì cộng đúng bội số, chip khớp số đếm, không tắt được thì không cộng', () => {
  // N = 10 và x = 1 vượt khoảng ở mức 95,5, nên hạ trò còn 85
  const c = { taixiu: 85, 'hu:taixiu': { n: 10, x: 1, bat: true } }; assert.equal(kiem(c), '');
  ap(c); run("w = { chip: 1e9, live: {}, log: [], prog: {}, played: 0, calm: true }");
  const n = 4e4, hu = run(`let h = 0; for (let i = 0; i < ${n}; i++) { const t = w.chip; settle('taixiu', 100, 0); if (w.chip > t) { if (w.chip !== t + 100) throw new Error('sai thưởng'); h++; } } h`);
  assert.ok(Math.abs(hu / n - .1) < .01, String(hu / n)); assert.deepEqual(J('w.so.taixiu'), [100 * n, 100 * hu, n]); assert.equal(run('w.chip'), 1e9 + 100 * hu);
  ap({ taixiu: 85, 'hu:taixiu': { n: 10, x: 1, bat: false } }); const t = run('w.chip'); run("for (let i = 0; i < 2000; i++) settle('taixiu', 100, 0)"); assert.equal(run('w.chip'), t); ap({});
});

test('máy chủ: lưu cá và hũ, có lịch sử, lý do; chặn tổng quá khoảng từ cả hai mục', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'them-')), app = create({ dir, limits: { register: 1e5 } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`; let ck = '';
  const g = async (p, b) => { const r = await fetch(`${o}/api/${p}`, { method: b ? 'POST' : 'GET', headers: { cookie: ck, origin: o, ...(b ? { 'content-type': 'application/json' } : {}) }, body: b && JSON.stringify(b) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { status: r.status, j: await r.json() }; };
  assert.equal((await g('admin/qt/them')).status, 401);
  await setAdmin(app, 'quan_ly', 'mat-khau-thu-1'); await g('admin/login', { name: 'quan_ly', pass: 'mat-khau-thu-1' });
  const luu = (duong, doi, reason = 'thử mức') => g(`admin/qt/${duong}`, { doi, reason, key: crypto.randomUUID() });
  assert.equal((await luu('them', { 'ca:luoi:com': 425000 }, '')).status, 400);
  assert.equal((await luu('them', { taixiu: 90 })).status, 400);
  assert.equal((await luu('them', { 'ca:luoi:com': 600000 })).status, 400);
  assert.equal((await luu('them', { 'ca:luoi:com': 425000, 'hu:taixiu': { n: 10000, x: 100, bat: true } })).status, 200);
  assert.match((await luu('tile', { taixiu: 99 })).j.error, /tính cả hũ/);
  assert.equal((await g('state')).j.cfg.tile['ca:luoi:com'], 425000);
  const s = (await g('admin/qt/them')).j; assert.equal(s.lichsu.length, 2); assert.equal(s.lichsu[0].ai, 'quan_ly'); assert.equal(s.lichsu[0].lydo, 'thử mức');
  assert.equal((await g('admin/qt/tile')).j.bang.luoi.at(-1)[1], .85);
  assert.equal((await luu('them', { 'ca:luoi:com': null, 'hu:taixiu': null })).status, 200); assert.deepEqual((await g('state')).j.cfg.tile, {});
});
