// Hu nhay so mo phong va suyt trung (dev/mophong*.js): chi DEV, chi doi hinh, goi LIVE khong duoc chua
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { dongGoi, gop, CAM } = require('../dong-goi.js');
const ROOT = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TEP = ['dev/mophong.js', 'dev/mophong-web.js', 'dev/mophong-quantri.js'];
// Chuoi canh: gap mot chuoi nay trong goi LIVE la da lot
const CANH = /MOPHONG_CHI_DEV|mophong|mp-hu\b|mp-truot|\bmpHu\b|\bmpTyLe\b|\bhuSo\b|HŨ LỚN · MÔ PHỎNG|\bmp_cai\b/i;

test('tệp chỉ DEV có chuỗi canh; gói LIVE và gói gộp tĩnh không chứa', t => {
  for (const f of TEP) { assert.match(doc(f), /MOPHONG_CHI_DEV/, f); assert.match(f, CAM, f); }
  const ra = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-')), 'goi');
  t.after(() => fs.rmSync(path.dirname(ra), { recursive: true, force: true }));
  const { ds } = dongGoi(ra);
  assert.ok(!ds.some(f => CANH.test(f)));
  for (const f of ds.filter(f => /\.(js|html|css|txt)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), CANH, f);
  for (const [f, s] of Object.entries(gop())) assert.doesNotMatch(s, CANH, f);
});

test('mã hiệu ứng không đụng kết quả, chip, ví', () => {
  const ma = doc('dev/mophong-web.js').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(ma, /\b(rnd|pay|settle|save|tronBuoc|tron)\s*\(|\bw\.\w|\bstake\b|localStorage|method:/);
  assert.doesNotThrow(() => new vm.Script(ma));
});

test('máy chủ DEV: công tắc mặc định bật, tắt được, lệnh lạ bị từ chối', () => {
  const rows = new Map(), store = {
    db: { exec() { } }, audit() { },
    q: sql => ({ get: k => rows.has(k) ? { bat: rows.get(k) } : undefined, run: (k, v) => rows.set(k, v) }),
  };
  class Err extends Error { }
  const m = require('../dev/mophong.js').gan({ store, Err, pub: (_, fn) => fn, admin: fn => fn }), dat = body => m.routes['POST /api/admin/mophong']({ body, admin: { name: 'chu' } });
  assert.deepEqual(m.routes['GET /api/dev/mophong'](), { hu: true, suyt: true });
  assert.deepEqual(dat({ suyt: false }), { hu: true, suyt: false });
  for (const xau of [{}, { khac: true }, { hu: 1 }]) assert.throws(() => dat(xau), Err);
  assert.match(m.html('index.html', '</body>'), /dev\/mophong-web\.js/);
  assert.equal(m.html('dieukhoan.html', '</body>'), '</body>');
});
