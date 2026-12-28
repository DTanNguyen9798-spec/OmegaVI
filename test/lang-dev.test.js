// Ngon ngu cua ban DEV: chi 8 ma co tep (vi, en, zhcn, zhtw, ja, ko, th, ru). Goi LIVE (dong-goi.js) giu du 18 ma nhu cu.
// Khmer, Lao chua co tep g/ngu*.js nen chua dua vao; khi co tep thi them vao ca hai danh sach.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { dongGoi } = require('../dong-goi.js');
const ROOT = path.join(__dirname, '..');
const doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const DEV = ['vi', 'en', 'zhcn', 'zhtw', 'ru', 'ja', 'ko', 'th'];
const LIVE = ['vi', 'en', 'zhcn', 'zhtw', 'hi', 'es', 'fr', 'ar', 'bn', 'pt', 'ru', 'id', 'ja', 'de', 'ko', 'th', 'nl', 'pap'];
// Chay g/en.js voi localStorage da cho; tra ve danh sach ma va ngon ngu dang dung
const nap = (src, ngu) => {
  const c = { localStorage: { getItem: () => ngu }, window: {} };
  vm.createContext(c); vm.runInContext(src + ';this.ds = NGU_DS.map(x => x[0]); this.NGU = NGU', c);
  return c;
};
// Trang Dieu khoan (vanban.js) tu dung danh sach cua no, chay tren gia lap DOM
const chonVanBan = src => {
  const mucs = [], chon = { hidden: true, onchange: null, append(o) { mucs.push(o.value); } };
  const c = { localStorage: { getItem: () => null }, Option: function (t, v) { this.value = v; }, document: { getElementById: () => chon } };
  vm.createContext(c); vm.runInContext(src, c);
  return mucs;
};

test('DEV: bộ chọn chỉ còn 8 mã có tệp, đúng thứ tự', () => {
  assert.deepEqual(nap(doc('g/en.js'), null).ds, DEV);
});
test('DEV: mỗi mã ngoài vi, en đều có tệp g/ngu<mã>.js', () => {
  for (const m of DEV.filter(x => x !== 'vi' && x !== 'en')) assert.ok(fs.existsSync(path.join(ROOT, 'g', `ngu${m}.js`)), m);
});
test('DEV: lưu một ngôn ngữ đã bỏ thì về tiếng Việt, ngôn ngữ còn lại vẫn giữ', () => {
  for (const m of ['de', 'pap', 'hi', 'fr']) assert.equal(nap(doc('g/en.js'), m).NGU, 'vi', m);
  for (const m of ['ja', 'ko', 'th', 'ru', 'zhtw']) assert.equal(nap(doc('g/en.js'), m).NGU, m, m);
});
test('DEV: trang Điều khoản chỉ hiện 8 mã', () => {
  assert.deepEqual(chonVanBan(doc('vanban.js')), DEV);
});
test('LIVE: gói đóng đủ 18 mã, 16 tệp g/ngu, không còn dấu DEV', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-ngon-ngu-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  dongGoi(path.join(dir, 'live'));
  const live = p => fs.readFileSync(path.join(dir, 'live', p), 'utf8');
  for (const p of ['g/en.js', 'vanban.js']) assert.doesNotMatch(live(p), /\/\*\{DEV\*\/|\/\*LIVE:/, p);
  assert.deepEqual(nap(live('g/en.js'), null).ds, LIVE);
  assert.deepEqual(chonVanBan(live('vanban.js')), LIVE);
  assert.equal(fs.readdirSync(path.join(dir, 'live', 'g')).filter(f => /^ngu\w+\.js$/.test(f)).length, 16);
});
