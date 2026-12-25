// Cao Thap: bang he so va lich su doan khop voi cach tra
const test = require('node:test'), assert = require('node:assert');
const { load } = require('./load.js');

test('bảng hệ số trong luật đúng công thức đang trả', () => {
  const { run } = load();
  const html = run('ctBang()');
  for (let n = 1; n <= 12; n++) {
    const he = Math.max(1.01, .96 * 13 / n).toFixed(2);
    assert.ok(html.includes(`<td>${n}/13</td><td>x${he}</td>`), `${n} bậc`);
  }
});

test('lịch sử ghi lá đã ra, đoán gì, đúng/sai, hệ số; hòa vẫn biết đã đoán gì', () => {
  const { run } = load();
  // la mo 5, doan cao ra 9 (dung), doan thap ra 9 (bang nhau: thua); goi dung ham dien nhu ban choi va may chu
  run("w.live.caothap = { bet: 100, pot: 100, n: 0, c: [5, 0] }; ctDien('mo')");
  run("ctCu = [5, 0]; ctDoan = true; w.live.caothap.c = [9, 3]; ctDien('dung')");
  run("ctCu = [9, 3]; ctDoan = false; w.live.caothap.c = [9, 2]; w.live.caothap.done = true; ctDien('sai')");
  assert.deepEqual(JSON.parse(run('JSON.stringify(ctLich)')), [
    { c: [5, 0] }, { c: [9, 3], hi: true, ok: true, m: .96 * 13 / 9 }, { c: [9, 2], hi: false, ok: false, m: 0 }]);
  const o = run("ctLich.map(ctO).join('')");
  assert.ok(o.includes('▲✓ x1.39') && o.includes('▼✕ x0'), o);
});
