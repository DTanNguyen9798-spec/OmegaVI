// Khung tro quay man ngang (chi DEV: dev/slotkhung.js, dev/slotkhung.css)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('LIVE không nạp khung trò quay của DEV', () => {
  for (const f of ['index.html', 'admin.html', 'server.js', 'app.js', 'games.js']) assert.doesNotMatch(doc(f), /slotkhung/, f);
});

test('dev.js và gói DEV tĩnh có đủ hai tệp', () => {
  const dev = doc('dev.js'), goi = doc('tools/dong-goi-tinh.js');
  for (const f of ['dev/slotkhung.js', 'dev/slotkhung.css']) {
    assert.ok(dev.includes(`'/${f}': '${f}'`), f);
    assert.ok(dev.includes(`"/${f}"`), f);
    assert.ok(goi.includes(`chep('${f}')`), f);
  }
});

test('khung không đụng tới tiền, kết quả hay tỉ lệ trả', () => {
  assert.doesNotMatch(doc('dev/slotkhung.js'), /\b(pay|settle|rnd|tron)\s*\(|\bw\.(chip|free|paid)\b|Math\.random|\bTILE\b/);
});

test('linh vật dùng ảnh có sẵn trong dự án', () => {
  for (const f of ['dealer/lop/nguoi', 'nguoichia/lop/nguoi', 'rongbien/lop/nv1', 'linhthu/lop/phuong']) assert.ok(fs.existsSync(path.join(ROOT, `assets/generated/${f}.webp`)), f);
  for (const id of ['denlong', 'trungthu', 'thantai', 'khongoc', 'vuontrai', 'caoboi', 'movang', 'rongbien', 'xuongkeo']) assert.ok(fs.existsSync(path.join(ROOT, `assets/generated/${id}/lop/nen.webp`)), id);
});
