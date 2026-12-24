// Trang quan tri an nut va lien ket ma vai khong co quyen: may chu gui kem danh sach quyen, trang khai duong cho tung nut
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const PT = require('../phongthu.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('quyền gửi cho trang khớp đúng quyền máy chủ kiểm', () => {
  assert.equal(PT.quyenCua('chu'), undefined);
  for (const v of ['quanly', 'ketoan', 'hotro']) for (const d of PT.quyenCua(v)) assert.equal(PT.duocLam(v, d), true, `${v} ${d}`);
  assert.deepEqual(PT.quyenCua('la'), []);
});

test('mỗi đường ghi khai cho nút đều là đường quản trị có thật', () => {
  const maChu = ['server.js', 'quantri.js', 'phat-dev.js'].map(doc).join('\n'), khai = [...doc('admin-pt.js').matchAll(/'(POST [a-z/]+)'/g)].map(x => x[1]);
  assert.ok(khai.length > 20);
  for (const d of new Set(khai)) assert.ok(maChu.includes(`'${d.replace('POST ', 'POST /api/admin/')}'`), d);
});
