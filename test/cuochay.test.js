// Lop hieu ung cuoc va dam dong mo phong (chi DEV: dev/cuochay.js, dev/cuocao.js): LIVE khong co, chi la hinh, khong phu thuoc ket qua
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { dongGoi } = require('../dong-goi.js'), { xoaSau } = require('./win.js');
const ROOT = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('gói LIVE không có lớp hiệu ứng cược hay đám đông mô phỏng', t => {
  const ra = fs.mkdtempSync(path.join(os.tmpdir(), 'cuoc-')); xoaSau(t, ra);
  const { ds } = dongGoi(path.join(ra, 'live'));
  assert.deepEqual(ds.filter(f => /cuochay|cuocao|^dev/.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, 'live', f), 'utf8'), /cuochay|cuocAo|cuocao|bcBan\b/, f);
});

function dam() {
  let nay = 1000;
  const ctx = vm.createContext({ BC: { bau: 1, cua: 1, tom: 1, ca: 1, ga: 1, nai: 1 }, DT: [['a'], ['b']], performance: { now: () => nay } });
  ctx.window = ctx; vm.runInContext(doc('dev/cuocao.js'), ctx);
  return { ao: ctx.cuocAo, cho: ms => { nay += ms; } };
}
test('đám đông mô phỏng: tăng dần khi còn nhận cược, đứng yên khi khóa, không sửa cược thật', () => {
  const { ao, cho } = dam(), that = { tai: 500 };
  let truoc = ao.cong('taixiu', 7, 'dat', that);
  for (let i = 0; i < 40; i++) {
    cho(500); const moi = ao.cong('taixiu', 7, 'dat', that);
    for (const k of ['tai', 'xiu']) assert.ok(moi[k] >= truoc[k] && Number.isSafeInteger(moi[k]), k);
    truoc = moi;
  }
  assert.ok(truoc.tai > 200000 && truoc.tai < 2e9, String(truoc.tai));
  cho(9000); assert.deepEqual({ ...ao.cong('taixiu', 7, 'khoa', that) }, { ...truoc }); cho(9000); assert.deepEqual({ ...ao.cong('taixiu', 7, 'mo', that) }, { ...truoc });
  assert.deepEqual(that, { tai: 500 });
});
test('đám đông mô phỏng: chỉ tính từ bàn, số ván, cửa và thời gian; không nhận kết quả hay lịch sử', () => {
  const a = dam().ao, b = dam().ao;
  assert.equal(a.so.length, 4); assert.equal(a.cong.length, 4); // (tro, van, k, n) va (tro, van, pha, cuoc that)
  for (const tro of ['longho', 'baccarat', 'taixiu', 'sicbo', 'xocdia', 'roulette', 'baucua', 'duathu', 'loto'])
    for (const k in a.cua(tro)) assert.equal(a.so(tro, 3, k, 20), b.so(tro, 3, k, 20), tro + k);
  assert.doesNotMatch(doc('dev/cuocao.js').replace(/\/\/.*$/gm, ''), /\bkq\b|\.cau\b|\bfetch\b|localStorage|\bw\.|save\(/);
  // Hai cua doi nhau: qua nhieu van ben nao cung co luc dong hon
  let tai = 0; for (let v = 1; v <= 200; v++) tai += a.so('taixiu', v, 'tai', 30) > a.so('taixiu', v, 'xiu', 30);
  assert.ok(tai > 60 && tai < 140, String(tai));
});
test('hiệu ứng cược: chỉ chuyển động transform/opacity, nháy không quá 3 lần một giây, không nhận cú chạm', () => {
  const css = doc('dev/cuochay.css');
  for (const [, than] of css.matchAll(/@keyframes \w+\{((?:[^{}]*\{[^{}]*\})+)\}/g))
    for (const [, khai] of than.matchAll(/\{([^{}]*)\}/g)) for (const d of khai.split(';').filter(Boolean)) assert.match(d.split(':')[0].trim(), /^(transform|translate|scale|opacity)$/, than);
  // chTho chay qua lai nen mot chu ky bang hai lan thoi gian
  for (const [, s] of css.matchAll(/\.ch-tho\{[^}]*?animation-duration:([\d.]+)s/g)) assert.ok(+s * 2 >= 1 / 3, s);
  assert.match(css, /\.ch-lop \*\{pointer-events:none\}/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});
