// Ban gop JS, CSS cua goi LIVE (dong-goi.js gop, g/gop.js, g/loi.js): dung thu tu, dung noi dung, dung dong cho vet loi, tep hong thi con duong nap rieng
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { gop } = require('../dong-goi.js'), { TRANG, G } = require('../tep-live.js');
const ROOT = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), GOI = gop(), HTML = doc('index.html');
const JS = [...HTML.slice(HTML.indexOf('<body')).matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), CSS = [...HTML.matchAll(/rel="stylesheet" href="([^"]+)"/g)].map(m => m[1]);
const khai = () => JSON.parse(GOI['g/gop.js'].match(/JS = (\[\[.*?\]\]),/)[1]);

test('bản gộp đủ mọi script và CSS của index.html, đúng thứ tự; dòng thứ n của mỗi tệp vẫn tìm lại được', () => {
  assert.ok(JS.length > 40 && CSS.length > 35); assert.deepEqual(khai().map(x => x[1]), JS); assert.deepEqual(JSON.parse(GOI['g/gop.js'].match(/CSS = (\[.*?\]);/)[1]), CSS);
  const ma = GOI['g/gopma.js'].split(/\r?\n/), khac = [];
  for (const [d, f] of khai()) doc(f).split(/\r?\n/).forEach((l, i) => { const g = ma[d - 1 + i]; if (g !== l && !(g === '' && /^\s*\/\//.test(l))) khac.push(`${f}:${i + 1}`); });
  assert.deepEqual(khac, [], 'chỉ dòng chú thích được bỏ trống'); assert.match(GOI['g/gopma.js'], /GOP\.xong = true;\n$/);
  new vm.Script(GOI['g/gopma.js']); // khong trung ten const, let giua cac tep
});
test('trang trong gói: g/loi.js chạy đầu tiên, chỉ còn thẻ gộp, ngôn ngữ và trang quản trị vẫn nạp riêng, không có mã nằm trong trang (CSP)', () => {
  const h = GOI['index.html'], the = [...h.matchAll(/<script([^>]*)>([^<]*)/g)]; assert.deepEqual(the.map(m => m[1].trim()), ['src="g/loi.js"', 'src="phong.js" async', 'src="g/gop.js"']); assert.ok(the.every(m => !m[2].trim()));
  assert.deepEqual([...h.matchAll(/rel="(?:stylesheet|preload)" href="([^"]+)"/g)].map(m => m[1]), ['g/gopma.css', 'g/gopma.js']); assert.ok(h.indexOf('g/loi.js') < h.indexOf('g/gopma'));
  assert.equal(h.slice(h.indexOf('<body>'), h.indexOf('<script src="g/gop.js"')), HTML.slice(HTML.indexOf('<body>'), HTML.indexOf('<script src="g/en.js"')), 'thân trang giữ nguyên'); assert.match(h, /<script src="g\/gop\.js"><\/script>\s*<\/body>/);
  assert.ok(!JS.some(f => /ngu\w+\.js$/.test(f))); assert.deepEqual(Object.keys(GOI).filter(f => ![...TRANG, ...G.map(x => 'g/' + x)].includes(f)), []); assert.doesNotMatch(HTML, /gop/); assert.doesNotMatch(doc('admin.html'), /gop/);
});
test('CSS gộp: mọi url() trỏ tới tệp có thật, @import chèn đúng chỗ, số ngoặc không đổi', () => {
  const c = GOI['g/gopma.css']; let n = 0; assert.doesNotMatch(c, /@import/);
  for (const [, u] of c.matchAll(/url\(\s*["']?([^"')]+)/g)) if (!/^(data:|#|%23)/.test(u)) { n++; assert.ok(fs.existsSync(path.join(ROOT, 'g', u)), u); }
  assert.ok(n > 100); const dem = s => (s.replace(/\/\*[^]*?\*\//g, '').match(/{/g) || []).length; assert.equal(dem(c), dem([...CSS, 'g/dien.css'].map(doc).join('')));
  const thu = gop(f => f === 'style.css' ? '.a{background:url(assets/x.webp)}.b{content:"/* giữ */"} /* bỏ */' : f === 'g/dien.css' ? '.d{}' : f === 'g/so.css' ? '@import "dien.css"; /* x */\n.s{}' : doc(f))['g/gopma.css'];
  assert.ok(thu.startsWith('.a{background:url(../assets/x.webp)}.b{content:"/* giữ */"}\n')); assert.match(thu, /\.d\{\}[\s;]*\.s\{\}/);
});
test('không gộp khi gộp sẽ đổi nghĩa: trùng tên, sai cú pháp, thẻ có thuộc tính, CSS thiếu ngoặc; dòng // trong chuỗi giữ nguyên', () => {
  const voi = (f, them) => () => gop(x => x === f ? doc(x) + them : doc(x));
  assert.throws(voi('fx.js', '\nconst PLAY = 1;'), /trùng tên/); assert.throws(voi('g/thu.js', '\nfunction luTai() {}'), /hàm luTai khai ở cả/); assert.throws(voi('g/bay.js', '\n}'), /g\/bay\.js/); assert.throws(voi('g/bay.css', '\n.a{'), /g\/bay\.css/);
  assert.throws(() => gop(f => doc(f).replace('<script src="g/en.js">', '<script src="g/en.js" data-cho>')), /Không gộp được/);
  assert.ok(gop(f => f === 'g/bay.js' ? doc(f) + '\nconst thuCT = `a\n// trong chuoi\n`;' : doc(f))['g/gopma.js'].includes('// trong chuoi'));
});
// g/gop.js chay that voi trang gia
function nap(url, kieu = { sheet: {} }) {
  const ra = { viet: '', doi: null, nghe: [] }, location = { href: url, replace: u => ra.doi = String(u) }, window = {};
  const ctx = vm.createContext({ window, location, URL, history: { state: null, replaceState: (_, __, u) => ra.sach = String(u) }, document: { querySelector: () => kieu, write: s => ra.viet += s, addEventListener: (_, f) => ra.nghe.push(f) } });
  Object.defineProperty(ctx, 'GOP', { get: () => window.GOP }); vm.runInContext(GOI['g/gop.js'], ctx); ra.src = [...ra.viet.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]); return Object.assign(ra, { window, kieu });
}
test('nạp: thường thì một tệp; tệp gộp hỏng thì mở lại đúng một lần và nạp từng tệp; CSS gộp hỏng thì nạp từng CSS', () => {
  const a = nap('https://x.vn/?gt=ab#c'); assert.deepEqual(a.src, ['g/gopma.js']); a.window.GOP.xong = true; a.nghe.forEach(f => f()); assert.equal(a.doi, null);
  const b = nap('https://x.vn/?gt=ab#c'); b.nghe.forEach(f => f()); assert.equal(b.doi, 'https://x.vn/?gt=ab&roi=1#c');
  const c = nap(b.doi); assert.deepEqual(c.src, JS); assert.equal(c.sach, 'https://x.vn/?gt=ab#c'); assert.equal(c.nghe.length, 0, 'không lặp'); assert.equal(c.window.GOP, undefined);
  const d = nap('https://x.vn/', { sheet: null }); assert.deepEqual([...d.kieu.outerHTML.matchAll(/href="([^"]+)"/g)].map(m => m[1]), CSS); assert.equal(a.kieu.outerHTML, undefined);
});
test('vết lỗi: g/loi.js đổi dòng trong bản gộp về tệp và dòng gốc', () => {
  const gui = [], nghe = {}, dong = khai(), [d, f] = dong[10], win = { GOP: { dong }, fetch: async (_, o) => { gui.push(JSON.parse(o.body)); } };
  vm.runInNewContext(GOI['g/loi.js'] || doc('g/loi.js'), { window: win, GOP: win.GOP, document: { documentElement: { dataset: { api: '' } }, getElementById: () => null }, location: { origin: 'http://x' }, addEventListener: (k, h) => nghe[k] = h });
  const e = new Error('a'); e.stack = `Error: a\n    at f (http://x/g/gopma.js:${d + 6}:9)\n    at g (http://x/g/gopma.js:${dong[11][0]}:3)\n    at h (http://x/g/choi.js:5:1)`; nghe.error({ error: e, message: 'a', filename: '' });
  assert.equal(gui[0].vet, `at f (http://x/${f}:7:9)\nat g (http://x/${dong[11][1]}:1:3)\nat h (http://x/g/choi.js:5:1)`);
  nghe.error({ message: 'b', filename: 'http://x/g/gopma.js', lineno: 1, colno: 2 }); assert.equal(gui[1].vet, `http://x/${JS[0]}:1:2`);
});
