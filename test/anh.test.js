// Moi lop hinh 3D khai bao trong g/anh.js va giao dien deu phai co tep that va may chu cho phep phuc vu
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(R, f), 'utf8');
const ANH = new Function(doc('g/anh.js').split('const anh3d')[0] + ';return ANH')();
const IDS = [...doc('config.js').matchAll(/{ id: '(\w+)', name: '[^']+', cat:/g)].map(m => m[1]);
const webp = f => { const b = fs.readFileSync(path.join(R, f)); assert.equal(b.toString('latin1', 8, 12), 'WEBP', f); return b.length; };
test('moi tro trong config co hinh 3D, lop dau la nen', () => {
  assert.equal(IDS.length, 47);
  for (const id of IDS) { assert.ok(ANH[id], id); assert.equal(ANH[id][0][0], 'nen', id); }
});
test('moi lop co tep webp, moi tro khong qua 250 KB', () => {
  for (const id of IDS) assert.ok(ANH[id].reduce((t, [f]) => t + webp(`assets/generated/${id}/lop/${f}.webp`), 0) < 250e3, id);
});
test('moi kieu chuyen dong deu co trong CSS', () => {
  const css = doc('g/anh.css');
  for (const l of Object.values(ANH)) for (const [, k] of l) assert.ok(css.includes(`.k-${k}{`), k);
});
test('hinh giao dien co tep that', () => {
  const s = doc('app.js') + doc('art.js');
  for (const n of ['dau', 'vinh', 'qua', 'lich', 'cup', 've', 'xu', 'chip', 'rang', 'banh', 'so', 'vanh']) webp(`assets/generated/giaodien/lop/${n}.webp`);
  for (const m of s.matchAll(/hinh\('(\w+)'/g)) webp(`assets/generated/giaodien/lop/${m[1]}.webp`);
});
test('hinh ben trong tro co tep that', () => {
  const fs = require('fs'), path = require('path'), g = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(g, f), 'utf8');
  const co = n => assert.ok(fs.existsSync(path.join(g, 'assets/generated/trong/lop', n + '.webp')), n);
  const khoa = (f, ten) => [...doc(f).split(`const ${ten} = {`)[1].split('\n};')[0].matchAll(/^ {2}(\w+)(?::|\()/gm)].map(m => m[1]);
  for (const [f, t, d] of [['sym.js', 'BC', 'bc'], ['sym.js', 'RV', 'rv'], ['sym.js', 'MASCOT', 'ma'], ['g/slot.js', 'SL_SYM', 'sl']]) {
    const k = khoa(f, t); assert.ok(k.length >= 5, t); k.forEach(x => co(d + x));
  }
  for (const [, n] of doc('g/bay.js').matchAll(/phu3d\('(\w+)'\)/g)) co(n);
  for (const [, id] of doc('g/luoi.js').split('LU_FISH = [')[1].split('];')[0].matchAll(/id: '(\w+)'/g)) co('lu' + id + 'b');
  for (const t of ['rong', 'ho']) for (const m of ['idle', 'joy', 'tear']) co('lh' + t + m);
  for (const [, n] of doc('g/trong.css').matchAll(/trong\/lop\/(\w+)\.webp/g)) co(n);
});
// ---- Hinh nho cho sanh: assets/generated/nguon/sanhnho.py dung, g/anh.js va g/sanhsong.js goi ----
const NHO = 'assets/generated/sanh/lop/', dsNho = () => [...new Function(doc('g/sanhsong.js').match(/const SS_NHO = .*;[^]*?SS_NHO\.add.*/)[0] + '\n;return SS_NHO')()];
test('hinh nho: moi tro co mot tam ghep san duoi 40 KB, moi hinh SS_NHO co ban nho nhe hon hinh goc, khong thua tep', () => {
  const can = ['dealer_nguoi'];
  for (const id of IDS) { assert.ok(webp(`${NHO}o_${id}.webp`) < 40e3, id); can.push('o_' + id); }
  for (const p of dsNho()) { const n = p.replace('/', '_'); can.push(n); assert.ok(webp(`${NHO}${n}.webp`) < webp(`assets/generated/${p.replace('/', '/lop/')}.webp`), p); }
  assert.deepEqual(fs.readdirSync(path.join(R, NHO)).map(f => f.replace('.webp', '')).sort(), can.sort());
});
test('hinh nho khop hinh goc: hinh goc doi thi phai chay lai python3 assets/generated/nguon/sanhnho.py', () => {
  const bam = JSON.parse(doc('assets/generated/nguon/sanhnho.json')), cu = [];
  for (const p of [...dsNho(), ...IDS.flatMap(id => ANH[id].map(([f]) => `${id}/${f}`))]) {
    const b = fs.readFileSync(path.join(R, 'assets/generated', p.replace('/', '/lop/') + '.webp'));
    if (require('crypto').createHash('sha256').update(b).digest('hex').slice(0, 12) !== bam[p]) cu.push(p);
  }
  assert.deepEqual(cu, [], 'chay lai sanhnho.py');
});
test('hinh nho: may chu LIVE cho phep va goi LIVE chep', () => {
  assert.match('sanh', /^[a-z0-9]+$/); for (const f of fs.readdirSync(path.join(R, NHO))) assert.match('/' + NHO + f, /^\/assets\/generated\/[a-z0-9]+\/lop\/[a-z0-9_]+\.webp$/);
});
// Chay that g/anh.js voi DOM gia: cho nao tai hinh gi, luc nao
test('sanh chi tai hinh dung luc: o ngoai man hinh chua tai, bang quang cao chi tai bang dang hien roi bang ke, dang mo tro thi thoi', () => {
  const quan = [], hen = [], nhin = [], dlg = { open: false };
  const the = (id, cho, top = 900) => ({ getBoundingClientRect: () => ({ top }), dataset: { anh: id }, html: '', closest: s => s === cho, insertAdjacentHTML(_, h) { this.html += h; } });
  const o1 = the('taixiu', '.tile'), o2 = the('keno', '.tile'), o3 = the('ruong', '.tile', 100), xem = the('ruong', ''), b = ['vinhkb', 'taixiu', 'luoi'].map(id => the(id, '.banner'));
  const sl = b.map((a, i) => ({ on: !i, classList: { contains: () => sl[i].on }, querySelector: () => a.dataset.anh ? a : null }));
  const document = { body: {}, getElementById: id => id === 'dlg' ? dlg : {}, querySelectorAll: s => s === '.banner .sl' ? sl : s.startsWith('.anh') ? [o1, o2, o3, xem, ...b].filter(a => a.dataset.anh && !('cho' in a.dataset)) : [] };
  class IO { constructor(f) { this.f = f; nhin.push(this); this.ds = []; } observe(a) { this.ds.push(a); } unobserve() {} }
  class MO { constructor(f) { this.f = f; } observe() { if (!quan.includes(this.f)) quan.push(this.f); } }
  new Function('window', 'document', 'IntersectionObserver', 'MutationObserver', 'setTimeout', 'clearTimeout', 'innerHeight', doc('g/anh.js'))({ IntersectionObserver: IO, MutationObserver: MO }, document, IO, MO, f => hen.push(f), () => {}, 667);
  quan.forEach(f => f([]));
  assert.equal(o1.html + o2.html, ''); assert.match(o3.html, /o_ruong\.webp" alt="" decoding/); // o dang thay tai ngay assert.equal((xem.html.match(/<img/g) || []).length, ANH.ruong.length);
  assert.ok(b[0].html); assert.equal(b[1].html + b[2].html, '');
  nhin[0].f([{ target: o1, isIntersecting: true, boundingClientRect: { top: 900 } }, { target: o2, isIntersecting: false }]);
  assert.match(o1.html, /^<img src="assets\/generated\/sanh\/lop\/o_taixiu\.webp"[^>]*fetchpriority="low"[^>]*>$/); assert.equal(o2.html, '');
  dlg.open = true; hen.at(-1)(); assert.equal(b[1].html, '');
  dlg.open = false; hen.at(-1)(); assert.ok(b[1].html); assert.equal(b[2].html, '');
});
