// Rung nhe khi ket qua dung: chay dung doan ma trong fx.js
const test = require('node:test'), assert = require('node:assert'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const MA = fs.readFileSync(path.join(__dirname, '../fx.js'), 'utf8'), doan = (a, b) => MA.slice(MA.indexOf(a), MA.indexOf(b));
function nap(w, navigator) {
  const ctx = vm.createContext({ w, navigator, beep() {}, chime() {}, rain() {}, fmt: String, setTimeout() {}, $: () => ({ append() {} }), document: { createElement: () => ({}) } });
  vm.runInContext(doan('const still', 'const rand') + doan('const rung', '// ===== Cho ket qua'), ctx);
  return ctx.celebrate;
}
const dem = (w, ...a) => { const l = []; nap(w, { vibrate: n => l.push(n) })(...a); return l; };

test('ket qua dung thi rung 20 ms mot lan, thang hay thua nhu nhau; chia bai chua co ket qua thi khong', () => {
  for (const net of [500, 10, 0, -10]) assert.deepEqual(dem({ sound: true, calm: false }, net, 10), [20], String(net));
  assert.deepEqual(dem({ sound: true, calm: false }), []);
});
test('giam chuyen dong hoac tat am thanh thi khong rung; may khong co ham rung thi bo qua', () => {
  assert.deepEqual(dem({ sound: true, calm: true }, 10), []); assert.deepEqual(dem({ sound: false, calm: false }, 10), []);
  assert.doesNotThrow(() => nap({ sound: true, calm: false }, {})(10));
});
