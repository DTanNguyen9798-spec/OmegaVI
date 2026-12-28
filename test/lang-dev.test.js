// Ngon ngu cua ban DEV: 10 ma (vi, en, zhcn, zhtw, ru, ja, ko, th, km, lo); km va lo la ban may dich, chua co nguoi ban ngu soat.
// Goi LIVE (dong-goi.js) giu du 18 ma nhu cu; km, lo khong duoc dua vao goi LIVE (tep g/ngukm.js, g/ngulo.js khong nam trong tep-live.js).
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { dongGoi } = require('../dong-goi.js');
const ROOT = path.join(__dirname, '..');
const doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const DEV = ['vi', 'en', 'zhcn', 'zhtw', 'ru', 'ja', 'ko', 'th', 'km', 'lo'];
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

test('DEV: bộ chọn có 10 mã (gồm km, lo), đúng thứ tự', () => {
  assert.deepEqual(nap(doc('g/en.js'), null).ds, DEV);
});
test('DEV: mỗi mã ngoài vi, en đều có tệp g/ngu<mã>.js', () => {
  for (const m of DEV.filter(x => x !== 'vi' && x !== 'en')) assert.ok(fs.existsSync(path.join(ROOT, 'g', `ngu${m}.js`)), m);
});
test('DEV: lưu một ngôn ngữ đã bỏ thì về tiếng Việt, ngôn ngữ còn lại vẫn giữ', () => {
  for (const m of ['de', 'pap', 'hi', 'fr']) assert.equal(nap(doc('g/en.js'), m).NGU, 'vi', m);
  for (const m of ['ja', 'ko', 'th', 'ru', 'zhtw']) assert.equal(nap(doc('g/en.js'), m).NGU, m, m);
});
test('DEV: trang Điều khoản hiện đúng 10 mã DEV', () => {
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
test('LIVE chạy thẳng từ mã nguồn (node server.js): đủ 18 mã, không còn khối DEV', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-ngon-ngu-')), app = require('../server.js').create({ dir });
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const lay = async p => { const r = await fetch(`http://127.0.0.1:${app.server.address().port}/${p}`); assert.equal(r.status, 200, p); return r.text(); };
  const en = await lay('g/en.js'), vb = await lay('vanban.js');
  for (const s of [en, vb]) assert.doesNotMatch(s, /\/\*\{DEV\*\/|\/\*LIVE:/);
  assert.deepEqual(nap(en, null).ds, LIVE);
  assert.deepEqual(chonVanBan(vb), LIVE);
});
for (const [m, chu] of [['km', /[\u1780-\u17ff]/], ['lo', /[\u0e80-\u0eff]/]]) test(`DEV ${m}: trang Điều khoản báo chưa có bản dịch, giữ tiếng Việt, không nạp g/vb${m}.js`, () => {
  const sau = [], tao = [], goc = { after: e => sau.push(e) };
  const c = { window: {}, localStorage: { getItem: () => m }, location: {}, Option: function (t, v) { this.value = v; },
    document: { getElementById: () => ({ append() {} }), querySelector: () => goc, head: { append: e => sau.push(e) }, createElement: ten => { const e = { ten, con: [], append(x) { this.con.push(x); }, setAttribute() {} }; tao.push(e); return e; } } };
  vm.runInNewContext(doc('vanban.js'), c);
  assert.deepEqual(tao.map(e => e.ten), ['p']); assert.deepEqual(sau, tao);
  assert.equal(tao[0].lang, m); assert.match(tao[0].con.join(''), chu);
});
// Khmer (km), Lao (lo): moi khoa cua EN_TU va VH_TU deu co, moi dong dung dinh dang vi|dich va dung so o # va @
const khoaGoc = () => {
  const c = { localStorage: { getItem: () => null }, window: {} };
  vm.createContext(c); vm.runInContext(doc('g/en.js') + ';this.enTu = EN_TU', c);
  return [...new Set((c.enTu.trim() + '\n' + /VH_TU = `([^`]*)`/.exec(doc('vanhanh-dich.js'))[1].trim()).split('\n').map(l => l.slice(0, l.indexOf('|'))))];
};
for (const m of ['km', 'lo']) test(`DEV ${m}: có tệp g/ngu${m}.js, đủ mọi khóa, đúng số ô # và @`, () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'g', `ngu${m}.js`)), m);
  const khoa = khoaGoc(); let bang;
  vm.runInNewContext(doc(`g/ngu${m}.js`), { nguNap: s => { bang = s; } });
  const thay = new Map();
  for (const l of bang.trim().split('\n')) {
    const i = l.indexOf('|'), vi = l.slice(0, i), dich = l.slice(i + 1);
    assert.ok(i > 0 && dich.trim() && !dich.includes('|'), l);
    assert.ok(!thay.has(vi), 'trùng: ' + vi);
    thay.set(vi, dich);
    assert.equal(dich.split('#').length, vi.split('#').length, l);
    assert.equal(dich.split('@').length, vi.split('@').length, l);
  }
  assert.deepEqual(khoa.filter(k => !thay.has(k)), [], 'thiếu khóa');
  assert.deepEqual([...thay.keys()].filter(k => !khoa.includes(k)), [], 'khóa thừa');
});
