const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

// anHu lay thang tu g/tile.js, chay voi dong ho gia: man no hu khong duoc hien khi da dong tro hay tro chua dien xong
const nguon = fs.readFileSync(path.join(__dirname, '..', 'g', 'tile.js'), 'utf8');
const ma = nguon.slice(nguon.indexOf('function anHu('), nguon.indexOf('function baoHu('));
function thu({ dongLuc, dang }) {
  const hen = [], ra = [], dlg = { open: true, className: 'g-caothe' };
  const w = { celebrate: () => ra.push('mung'), huLon: () => ra.push('hu'), huDien: () => dang };
  const anHu = vm.runInNewContext(`(${ma.trim()})`, { window: w, document: {}, $: id => id === 'dlg' ? dlg : null, setTimeout: (f, ms, x) => hen.push([f, x]) });
  anHu(5000, 100);
  for (let n = 0; hen.length; n++) { if (n === dongLuc) dlg.open = false; const [f, x] = hen.shift(); f(x); }
  return ra;
}

test('nổ hũ: trò diễn xong thì hiện; đóng trò hoặc thẻ còn chưa cào thì không hiện', () => {
  assert.deepEqual(thu({ dang: false }), ['mung', 'hu']);
  assert.deepEqual(thu({ dang: false, dongLuc: 0 }), []);
  assert.deepEqual(thu({ dang: true, dongLuc: 3 }), []);
  assert.deepEqual(thu({ dang: true }), []);
});
