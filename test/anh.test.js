// Moi lop hinh 3D khai bao trong g/anh.js va giao dien deu phai co tep that va may chu cho phep phuc vu
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(R, f), 'utf8');
const ANH = new Function(doc('g/anh.js').split('const anh3d')[0] + ';return ANH')();
const IDS = [...doc('config.js').matchAll(/{ id: '(\w+)', name: '[^']+', cat:/g)].map(m => m[1]);
const webp = f => { const b = fs.readFileSync(path.join(R, f)); assert.equal(b.toString('latin1', 8, 12), 'WEBP', f); return b.length; };
test('moi tro trong config co hinh 3D, lop dau la nen', () => {
  assert.equal(IDS.length, 30);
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

// May chu chi phat hinh ten chu thuong va so: ten co gach duoi tra ve 404 (nut Cao Thap, o Tha Bi tung bi vay)
test('hinh trong assets/generated/*/lop deu duoc may chu phuc vu va CSS, JS tro dung tep', () => {
  const chan = /^[a-z0-9]+\.webp$/;
  for (const d of fs.readdirSync(path.join(R, 'assets/generated'))) {
    const lop = path.join(R, 'assets/generated', d, 'lop');
    if (fs.existsSync(lop)) for (const f of fs.readdirSync(lop)) if (f.endsWith('.webp')) assert.match(f, chan, `${d}/lop/${f}`);
  }
  for (const f of fs.readdirSync(path.join(R, 'g')).filter(f => f.endsWith('.css'))) for (const m of doc('g/' + f).matchAll(/url\(\.\.\/(assets\/generated\/[^)'"]+\.webp)\)/g)) webp(m[1]);
  const thabi = doc('g/thabi.js');
  for (const [, n] of thabi.split('const oTen')[1].split(';')[0].matchAll(/'(\w+)'/g)) webp(`assets/generated/thabi/lop/${n}.webp`);
});
