// Hinh chu du an gui (dev/chuga.js, assets/generated/chuga): chi DEV, chua ra quyen dung
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js'), R = path.join(__dirname, '..');
const mo = async (t, tao) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cg-')), app = tao({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  return async p => { const r = await fetch(`http://127.0.0.1:${app.server.address().port}/${p}`); return { st: r.status, chu: await r.text() }; };
};
const HINH = ['bach-tuoc', 'ca-nha-tang', 'chia-aodai', 'chia-do', 'coc-vang', 'logo-me-luoi', 'khung-hu', 'chia-ao-do', 'chia-vay-do', 'linh-quy', 'linh-ho', 'linh-rong', 'linh-phuong', 'linh-phuong-dung'];
test('DEV nạp hình và mã; máy chủ LIVE và gói LIVE không có', async t => {
  const dev = await mo(t, taoDev), live = await mo(t, create), tep = [...HINH.map(h => `dev/chuga/${h}.webp`), 'dev/chuga.js', 'dev/chuga.css'];
  assert.match((await dev('')).chu, /dev\/chuga\.js/); assert.doesNotMatch((await live('')).chu, /chuga/);
  for (const f of tep) { assert.equal((await dev(f)).st, 200, f); assert.equal((await live(f)).st, 404, f); }
  for (const h of [...HINH, 'phao-dai-bay', 'phao-dai-xich']) assert.equal((await live(`assets/generated/chuga/${h}.webp`)).st, 404, h);
  const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'cg-goi-')), ra = path.join(goc, 'goi'); t.after(() => fs.rmSync(goc, { recursive: true, force: true })); dongGoi(ra);
  for (const f of fs.readdirSync(ra, { recursive: true })) { assert.doesNotMatch(f, /chuga/); if (/\.(js|css|html)$/.test(f)) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /chuga|luXich/, f); }
});
test('dải xích: số mắt nguyên, lặp liền mạch; ảnh rộng đúng số mắt', () => {
  const j = JSON.parse(fs.readFileSync(path.join(R, 'assets/generated/nguon/xe.json'), 'utf8')).bphaoxich, [p, n, lo] = j.xi;
  assert.ok(Number.isInteger(n) && p > 0); assert.equal(lo.length, 4);
  for (const [x, y, rong, cao] of lo) { const [, , ax, ay, aw, ah] = j.anh; assert.ok(x >= ax && y >= ay && x + rong <= ax + aw && y + cao <= ay + ah); assert.ok(rong > p); }
});
