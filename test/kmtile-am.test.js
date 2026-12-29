const test = require('node:test'), assert = require('node:assert'), K = require('../dev/kmtile.js');
// Diem am (tang ti le) khong ap cho Tien Len, Dem La, Phom: ba tro khong co tran, chua chung minh nguoi gioi thu duoi 100%
const kho = diem => ({ q: sql => ({ run() {}, all: () => [], get: () => /FROM config/.test(sql) ? { json: JSON.stringify({ kmTile: { bat: true, diem } }) } : /nr_km/.test(sql) ? { co: 1 } : undefined }) });
test('điểm âm bị chặn ở ba trò bài không trần, điểm dương vẫn giảm', () => {
  for (const tro of ['tienlen', 'demla', 'phom']) {
    assert.equal(K.mucNguoi(kho(-5), {}, 1, tro), undefined, tro);
    assert.equal(K.mucNguoi(kho(5), {}, 1, tro), 90, tro);
    const d = K.kmBang({}, -5).bang.find(x => x.tro === tro); assert.deepEqual([d.moi, d.giam], [d.chung, 0], tro);
  }
  assert.equal(K.mucNguoi(kho(-2), {}, 1, 'lieng'), 97, 'trò khác giữ như cũ');
  assert.equal(K.kmCho(kho(-5), 1)?.tile.phom, undefined);
});
