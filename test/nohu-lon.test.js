// No hu cua chinh minh: moi tro di qua TILE.anHu, hien chuc mung cu roi man huLon (g/nohu.js)
const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
test('anHu goi ca celebrate lan man no hu lon, dung so chip thuong', () => {
  const g = load('g/luoi.js', 'g/tile.js'); const cho = [];
  g.ctx.setTimeout = f => { cho.push(f); }; g.ctx.goi = [];
  g.run('document.querySelector = () => null'); // moi truong gia: khong con o nao aria-busy, tro da dien xong
  g.run('window.celebrate = (c, b) => goi.push(["mung", c, b]); window.huLon = c => goi.push(["lon", c]); TILE.anHu(5000, 100)');
  while (cho.length) cho.shift()();
  assert.equal(JSON.stringify(g.ctx.goi), JSON.stringify([['mung', 5000, 100], ['lon', 5000]]));
});
