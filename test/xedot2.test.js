// Hinh dot 2 cua hai tro ban may bay, xe tang (nguon/xedot2.py, CHI DEV): so lieu trong g/luoi.js khop nguon/bienthe.json, du anh
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { load } = require('./load.js');
const A = path.join(__dirname, '../assets/generated');
const X30 = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(A, 'nguon/xe30.json'), 'utf8'))).map(([id, { len, tro, cao, ...v }]) => [id, Object.fromEntries(Object.entries(v).filter(([, z]) => !Array.isArray(z) || z.length))])); // lop roi (nguon/xe30.py) thay so lieu cu

test('loài mới đợt 2: LU_XE khớp nguon/bienthe.json, hộp va chạm không tính lửa khói', () => {
  const g = load('g/luoi.js'), J = JSON.parse(fs.readFileSync(path.join(A, 'nguon/bienthe.json'), 'utf8'));
  const ds = JSON.parse(JSON.stringify(g.run("['khongchien', 'thietgiap'].flatMap(v => Object.values(LU_BIENTHE[v]).flat()).map(([h]) => [h, LU_ANH[h], LU_XE[h], !!LU_DANG[h]])")));
  let moi = 0;
  for (const [h, anh, xe, dang] of ds) {
    assert.ok(anh && xe && dang, h);
    if (!xe.than) continue;
    moi++; const { anh: a, ...x } = X30[h] || J[h];
    assert.deepEqual(anh, a, h); assert.deepEqual(xe, x, h);
    assert.ok(xe.than[4] <= anh[4] + .01 && xe.than[4] <= 105, h);
  }
  assert.equal(moi, 31);
});
test('đợt 2: đủ dải nổ, mảnh vỡ, thẻ trùm cho hai trò', () => {
  for (const id of ['khongchien', 'thietgiap']) for (const n of ['no', 'noto', 'the']) assert.ok(fs.existsSync(path.join(A, id, 'lop', n + '.webp')), `${id} ${n}`);
  assert.ok(fs.existsSync(path.join(A, 'thietgiap/lop/manh.webp')));
  for (const n of ['khongchien/lop/chop', 'khongchien/lop/nodien', 'khongchien/lop/nocam', 'thietgiap/lop/chop', 'thietgiap/lop/nodien', 'thietgiap/lop/nocam', 'thietgiap/lop/radar', 'thietgiap/lop/chay']) assert.ok(fs.existsSync(path.join(A, n + '.webp')), n);
});
