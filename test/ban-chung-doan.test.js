// Ban chung (chi DEV): may doan chi doan MOT cua moi van. Bam lai trong van van ra cua cu, tai lai trang van do cung vay; sang van moi moi doan lai
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ma = () => { const win = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../dev/cuocao.js'), 'utf8'), { window: win, performance: { now: () => 0 }, matchMedia: () => ({ matches: false }) }); return win.cuocAo; };
const CAC = ['bau', 'cua', 'tom', 'ca', 'ga', 'nai'];

test('May doan: cung van thi bam lai ra dung mot cua, ke ca khi doc lai nho da luu', () => {
  const c = ma(); let nho = null, k1 = null;
  // Nhieu lan bam, ngau nhien khac nhau moi lan: van giu cua dau tien
  for (let i = 0; i < 20; i++) {
    const r = c.chonDoan('phong1|7', CAC, nho, () => Math.random());
    if (k1 === null) k1 = r.k; assert.equal(r.k, k1, `lan ${i}`);
    nho = JSON.parse(JSON.stringify(r.nho)); // mo lai tro / tai trang: doc tu bo nho
  }
  const sau = c.chonDoan('phong1|7', CAC, nho, () => 0.999);
  assert.equal(sau.k, k1, 'tai lai trang van do van ra cung cua');
});

test('May doan: sang van moi thi doan lai, cua co the khac', () => {
  const c = ma(); const a = c.chonDoan('phong1|7', CAC, null, () => 0); // cua dau
  const b = c.chonDoan('phong1|8', CAC, a.nho, () => 0.99); // van moi, ngau nhien khac
  assert.notEqual(b.k, a.k); assert.equal(b.k, CAC[CAC.length - 1]);
  assert.equal(b.nho.khoa, 'phong1|8');
});

test('May doan: phong khac cung so van khong dung chung cua da chon', () => {
  const c = ma(); const a = c.chonDoan('phong1|7', CAC, null, () => 0);
  const b = c.chonDoan('phong2|7', CAC, a.nho, () => 0.99);
  assert.equal(b.k, CAC[5]);
});

test('May doan: nho hong (cua khong co trong tro) thi chon lai', () => {
  const c = ma(); const r = c.chonDoan('phong1|7', CAC, { khoa: 'phong1|7', k: 'khong-co' }, () => 0);
  assert.ok(CAC.includes(r.k)); assert.equal(r.k, CAC[0]);
});

test('Hieu ung ban chung goi may doan voi van va nho sessionStorage, khong chon lai trong van', () => {
  const src = fs.readFileSync(path.join(__dirname, '../dev/banchung-hieuung.js'), 'utf8');
  assert.match(src, /function doan\(ten, van\)/);
  assert.match(src, /chonDoan\(`\$\{id\}\|\$\{van\}`/);
  assert.match(src, /sessionStorage\.setItem\(DOAN_NHO/);
  assert.match(fs.readFileSync(path.join(__dirname, '../dev/banchung.js'), 'utf8'), /bcHieuUng\.doan\(k => tenCua\(s\.id, k\), s\.van\)/);
});
