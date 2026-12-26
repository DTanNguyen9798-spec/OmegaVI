// Hop "Tu dat so chip" o ban Live: khong nhan so chip duoi muc toi thieu cua ban (chu du an chot 26/12). Hai bai dau kiem ma nguon, bai sau chay hoiCuoc that voi DOM gia.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('hoiCuoc nhan muc toi thieu, mac dinh van la CUOC_MIN', () => {
  const s = doc('games.js');
  assert.match(s, /function hoiCuoc\(dau, co, xong, toiThieu = CUOC_MIN, toiDa = CUOC_MAX\)/);
  assert.match(s, /const lo = Math\.max\(CUOC_MIN, toiThieu\)/);
  assert.match(s, /if \(!Number\.isSafeInteger\(n\) \|\| n > max \|\| n < lo\)/);
});

test('o ban Live truyen muc cua ban vao hop chon so chip', () => {
  const s = doc('g/live.js');
  assert.match(s, /hoiCuoc\(chipL, conChip\(\), n => \{[^}]*\}, S\.muc\[0\], S\.muc\[1\]\);/);
  assert.match(s, /S\.muc = may \?\? DATL;/);
});

// moi: 'DEV' | 'LIVE'. Go so roi bam Dat muc nay, tra ve so duoc nhan (null la bi tu choi)
function hop(moi) {
  const vm = require('node:vm'), nut = {}, d = { showModal() {}, close() {}, remove() {}, addEventListener() {}, querySelectorAll: () => [], querySelector: s => nut[s] ||= {} };
  const ctx = vm.createContext({ performance, localStorage: { getItem: () => null, setItem() {} }, fmt: n => n.toLocaleString('vi-VN'), $: () => ({ append() {}, addEventListener() {} }), rand: () => 0, PLAY: {}, w: {}, reveal() {}, stopReveal() {}, celebrate() {},
    document: { documentElement: { dataset: { moi } }, createElement: () => d, addEventListener() {}, querySelectorAll: () => [] } });
  ctx.window = ctx; vm.runInContext(doc('games.js'), ctx);
  return (so, ...muc) => { let nhan = null; ctx.hoiCuoc(100, 5e9, n => { nhan = n; }, ...muc); nut.input.value = so; nut.form.onsubmit({ preventDefault() {} }); return [nhan, d.innerHTML]; };
}
test('ban DEV: ban Live nhan toi muc toi da cua ban; tro thuong va LIVE van dung o CUOC_MAX', () => {
  const dev = hop('DEV'), live = hop('LIVE');
  assert.equal(dev('1000000000', 1e4, 1e9)[0], 1e9);
  assert.equal(dev('1.000.000.000', 1e4, 1e9)[0], 1e9);
  assert.equal(dev('1000000001', 1e4, 1e9)[0], null);
  assert.match(dev('1', 1e4, 1e9)[1], /đến 1\.000\.000\.000.*maxlength="13"/s);
  assert.equal(dev('500001', 100, 5e5)[0], null, 'bàn mức thấp vẫn theo bàn');
  assert.deepEqual([dev('10000000')[0], dev('10000001')[0]], [1e7, null], 'trò thường');
  assert.deepEqual([live('10000000', 1e4, 1e9)[0], live('10000001', 1e4, 1e9)[0]], [1e7, null], 'LIVE');
  assert.match(live('1', 1e4, 1e9)[1], /maxlength="10"/);
});
