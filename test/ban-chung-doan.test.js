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

test('đám đông mô phỏng: mỗi ván bắt đầu trống, dồn hơn về cuối; vào giữa ván thì đúng mức đang có', () => {
  const o = ma(), tong = n => o.so('taixiu', 5, 'tai', n) + o.so('taixiu', 5, 'xiu', n);
  o.moc('taixiu', 5, 15000, 15000, 100000); // dau van
  assert.equal(o.nhip('taixiu', 5, 'dat', 100000), 0);
  assert.deepEqual({ ...o.cong('taixiu', 5, 'dat', { tai: 0, xiu: 0 }) }, { tai: 0, xiu: 0 }); // dong ho cua vm dung o 0: chua troi nhip nao
  assert.equal(tong(0), 0); assert.equal(o.nguoi('taixiu', 5, 0), 0); assert.equal(o.nguoiCua('taixiu', 5, 'tai'), 0); assert.equal(o.day('taixiu', 5, 'tai'), 0);
  const cuoi = tong(41), dau = tong(10) - tong(0), sau = tong(41) - tong(31);
  assert.ok(sau > dau * 2, `${dau} ${sau}`);
  for (let n = 1; n <= 41; n++) assert.ok(tong(n) >= tong(n - 1), 'giam o nhip ' + n);
  assert.ok(tong(1) < cuoi * .02, 'nhip dau con nho');
  // Vao khi con 5 giay: dong ho lui ve dung so nhip da troi
  o.moc('taixiu', 6, 5000, 15000, 100000); assert.equal(o.nhip('taixiu', 6, 'dat', 100000), 28); assert.ok(o.tienDo() > .6 && o.tienDo() < .8);
  assert.ok(o.day('taixiu', 6, 'tai') > 0 && o.day('taixiu', 6, 'tai') <= 1);
});
