// Sua theo review (DEV, khong doi LIVE): tran ban ca theo tung tro (soi.js TRAN_CA), tran 150 cho cac tro khac nhu main;
// hinh khung hong tau xanh dung tep; khong dung caChet o client cho Xa Than va Boss Lon; anh ldphuong tra HTTP 200.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { soi } = require('../soi.js'), { taoDev } = require('../dev.js');
const R = path.join(__dirname, '..');
const w = x => ({ chip: 0, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 0, log: [], prog: {}, live: {}, ...x });
const me = x => ({ done: false, bet: 0, back: 0, shots: 0, air: 0, airN: 0, got: {}, ...x });
// Mot ban ca xong: 1 con ca loai com (ca = 1), vien mac dinh 5000 (sanh rong), tra back chip
const banCa = (id, back) => soi(w({ chip: 10000 }), w({ chip: 10000 + back - 1000, played: 1, log: [[id, back - 1000]], live: { [id]: me({ done: true, bet: 1000, back, shots: 1, got: { com: 1 } }) } }), { now: Date.now() }).map(x => x.ma);

test('tran ban ca: vucsau 200: 1 vien 5.000 trung 1.000.000 (200 lan) khong bao oan', () => {
  assert.ok(!banCa('vucsau', 1000000).includes('van_do'), 'dung 200 lan vien khong bao');
  assert.ok(banCa('vucsau', 1000000 + 6000).includes('van_do'), 'vuot 200 lan vien phai bao');
});

test('tran ban ca: denlong (hinh me ca) van la 150 nhu main, khong nới theo he so 48.050', () => {
  assert.ok(banCa('denlong', 5000 * 150 + 2000).includes('van_do'), 'vuot 150 lan vien phai bi bao nghi van');
  assert.ok(!banCa('denlong', 5000 * 150 - 1000).includes('van_do'), 'duoi 150 lan vien thi khong bao');
});

test('tran ban ca: khongchien 400, thietgiap 600, xathan 300, bosslon 3000, vucsau 200 (chap nhan trần cua chung)', () => {
  const cac = { khongchien: 400, thietgiap: 600, xathan: 300, bosslon: 3000, vucsau: 200 };
  for (const [id, tran] of Object.entries(cac)) {
    assert.ok(!banCa(id, 5000 * tran - 1000).includes('van_do'), `${id}: trần ${tran} phải được chấp nhận`);
    assert.ok(banCa(id, 5000 * tran + 2000 * 3).includes('van_do'), `${id}: vượt trần ${tran} phải bị báo`);
  }
});

test('tran ban ca: LIVE co bang TRAN_CA rong, nen soi.js dung 150 cho moi id (kiem bang mau ma nguon)', () => {
  const s = fs.readFileSync(path.join(R, 'soi.js'), 'utf8');
  assert.match(s, /const TRAN_CA = \/\*\{DEV\*\/\{ khongchien: 400, thietgiap: 600, xathan: 300, bosslon: 3000, vucsau: 200 \}\/\*LIVE:\{\}\}\*\/;/);
  assert.match(s, /vucsau: \[\/\*\{DEV\*\/200\/\*LIVE:150\}\*\/\]/, 'LUAT vucsau: 200 DEV, 150 LIVE');
  assert.match(s, /const tranCa = id => Object\.hasOwn\(TRAN_CA, id\) \? TRAN_CA\[id\] : 150;/);
  assert.doesNotMatch(s, /LUAT\[(g|id)\]\?\.\[0\] \?\? 150/, 'khong con lay tran tu bang LUAT');
});

test('client Xa Than va Boss Lon khong doc caChet; may chu tu choi ca:xathan:*, ca:bosslon:*', () => {
  const xa = fs.readFileSync(path.join(R, 'dev/xathan.js'), 'utf8'), bl = fs.readFileSync(path.join(R, 'dev/bosslon.js'), 'utf8');
  assert.doesNotMatch(xa, /window\.caChet/); assert.doesNotMatch(bl, /window\.caChet/);
  assert.match(xa, /const tiGui = \(\) => THU\.map\(id => tile\(\) \* 1000 \/ HE\[id\]\.m\);/);
  assert.match(bl, /const chance = f => \(tile\(\) \* 1000 \/ f\.m\) \/ 1e4;/);
  const q = fs.readFileSync(path.join(R, 'quantri.js'), 'utf8');
  assert.match(q, /\/\*\{DEV\*\/if \(Object\.keys\(d\)\.some\(k => \/\^ca:\(xathan\|bosslon\):\/\.test\(k\) && d\[k\] !== null\)\) bad\(/); // khoa cu co the xoa (gia tri null)
  const qt = fs.readFileSync(path.join(R, 'dev/quantri-tinh.js'), 'utf8');
  assert.match(qt, /\/\^\(ca:\(\?!\(xathan\|bosslon\):\)\\w\+:\\w\+\|hu:\\w\+\)\$\//);
});

test('bang Boss Lon: tau xanh nhan khung hong dung tep (01 = dao do 02 hu, 02 = than xanh 01 hu)', () => {
  const { BOSS_LOAI } = require('../dev/boss-lon.js'), t = id => BOSS_LOAI.find(f => f.id === id);
  assert.equal(t('bosstauxanh').hu, 'tau-xanh-hu-hong-02.webp'); assert.deepEqual(t('bosstauxanh').luoiHu, [2, 4]);
  assert.equal(t('bosstauxanh2').hu, 'tau-xanh-hu-hong-01.webp'); assert.deepEqual(t('bosstauxanh2').luoiHu, [2, 4]);
  const bl = fs.readFileSync(path.join(R, 'dev/bosslon.js'), 'utf8');
  assert.match(bl, /id: 'bosstauxanh', [^\n]*hu: 'tau-xanh-hu-hong-02\.webp'/);
  assert.match(bl, /id: 'bosstauxanh2', [^\n]*hu: 'tau-xanh-hu-hong-01\.webp', luoiHu: \[2, 4\]/);
});

test('anh ldphuong cua bang quan tri duoc phuc vu (HTTP 200)', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lp-')), app = taoDev({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const r = await fetch(`${goc}/dev/xathan/ldphuong.webp`); assert.equal(r.status, 200); assert.match(r.headers.get('content-type') || '', /webp/);
  const g = fs.readFileSync(path.join(R, 'g/tile.js'), 'utf8');
  assert.match(g, /h === 'ldphuong' \? `\/dev\/xathan\/\$\{h\}\.webp` :/);
});
