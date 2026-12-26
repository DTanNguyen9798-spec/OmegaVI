// Tong cuoc tung cua: so mo phong va no hu gia chi co o ban DEV; goi LIVE khong chua; so khong dung toi ket qua hay chip
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { dongGoi } = require('../dong-goi.js');
const ROOT = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('gói LIVE có lớp vẽ nhưng không có số mô phỏng hay nổ hũ giả', t => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-')), ra = path.join(d, 'goi');
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  const { ds } = dongGoi(ra);
  assert.ok(ds.includes('g/cuaso.js') && ds.includes('g/cuaso.css'));
  assert.ok(!ds.some(f => /gialap/.test(f)), ds.filter(f => /gialap/.test(f)).join());
  for (const f of ds.filter(f => /\.(js|html)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /cuaso-gialap|soGiaLap|noHuGia|bac_ty_phu/, f);
  assert.doesNotMatch(doc('g/cuaso.js'), /Math\.random|rnd\(|w\.chip|pay\(|settle\(/, 'lớp vẽ không tự bịa số, không đụng chip');
});

function chay() {
  const goi = [], hen = [], cam = () => { throw new Error('số mô phỏng không được đụng ván chơi'); };
  const ctx = vm.createContext({ rnd: cam, pay: cam, settle: cam, save: cam, fetch: cam, setInterval: () => 0, setTimeout: f => hen.push(f), document: { hidden: false, getElementById: () => null } });
  ctx.window = ctx; ctx.cuaSo = { nguon: f => goi.push(f) }; ctx.noHu = x => goi.push(x);
  vm.runInContext(doc('dev/cuaso-gialap.js'), ctx);
  return { ctx, goi, hen };
}

test('số mô phỏng: đủ cửa, trong một ván chỉ tăng, hết giờ thì đứng yên, cùng giờ cùng số', () => {
  const { ctx, goi } = chay(), so = goi[0];
  assert.equal(so, ctx.soGiaLap); assert.equal(so('keno'), null);
  assert.deepEqual(Object.keys(so('baucua', 0).cua), ['nai', 'bau', 'ga', 'ca', 'cua', 'tom']);
  const t0 = 38000 * 1000; // taixiu khong lech nhip: day la dau mot van
  let truoc;
  for (let ms = 0; ms < 38000; ms += 350) {
    const s = so('taixiu', t0 + ms);
    assert.equal(s.con === null, ms >= 30000);
    for (const [k, [tong, nguoi]] of Object.entries(s.cua)) {
      assert.ok(Number.isSafeInteger(tong) && tong > 0 && nguoi > 0);
      if (truoc) assert.ok(tong >= truoc.cua[k][0], `${k} giảm ở ${ms}`);
      if (ms > 31000) assert.equal(tong, truoc.cua[k][0]);
    }
    assert.deepEqual(so('taixiu', t0 + ms), s);
    truoc = s;
  }
});

test('nổ hũ giả chỉ gọi biển báo, không đụng chip', () => {
  const { goi, hen } = chay();
  hen.shift()();
  const x = goi[1];
  assert.ok(x.ten && x.tro && Number.isSafeInteger(x.chip) && x.chip > 0 && /^gia/.test(x.id));
});

test('chạm ô Tài, Xỉu giữa bàn đi chung một đường với nút dưới: nút khóa thì thôi, chống bấm đúp', () => {
  const o = {}, $ = id => o[id] ||= {}, w = { chip: 1000, live: {} };
  const ctx = vm.createContext({ $, w, PLAY: { taixiu() {} }, save() {}, still: () => true, stake: 10, document: { querySelector: () => null, querySelectorAll: () => [] } }); ctx.window = ctx;
  vm.runInContext(doc('g/taixiu.js'), ctx); ctx.PLAY.taixiu();
  const nut = $('tai'); let bam = 0, khoa = false;
  nut.click = () => bam++; nut.closest = () => khoa ? {} : null;
  $('txt').onclick(); assert.equal(bam, 1);
  khoa = true; $('txt').onclick(); assert.equal(bam, 1, 'nút đang inert (đang nặn)');
  khoa = false; nut.disabled = true; $('txt').onclick(); assert.equal(bam, 1);
  assert.equal(w.chip, 1000, 'ô chỉ gọi nút, không tự trừ chip');
  assert.match(doc('games.js'), /NUT_DAT = \[[^\]]*'txt', 'txx'/); assert.match(doc('games.js'), /closest\?\.\('#body button, #body \.txben'\)/);
});
