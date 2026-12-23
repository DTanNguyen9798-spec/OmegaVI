const test = require('node:test'), assert = require('node:assert');
const { load } = require('./load.js'), { nap } = require('../maychoi.js');
const g = load('g/vongquay.js'), J = c => JSON.parse(g.run(`JSON.stringify(${c})`));

test('24 ô bằng nhau, tổng trả đúng 23/24', () => {
  const he = J('VQ_HE');
  assert.equal(he.length, 24);
  assert.equal(he.reduce((s, x) => s + x, 0), 23);
  assert.equal(g.run('vqRtp()'), 23 / 24);
  assert.deepEqual([8, 3, 2, 1.5, 1, .5, 0].map(m => he.filter(x => x === m).length), [1, 1, 3, 2, 2, 2, 13]);
});
test('từng ô: chốt chip đúng một lần ngay khi bấm Quay, trả đúng hệ số, kim dừng giữa đúng ô đã rút', () => {
  const r = JSON.parse(nap()(`JSON.stringify((() => {
    w = { chip: 1e6, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100;
    const ds = [], goc = settle, dem = Array(24).fill(0), loi = []; let truoc = 0;
    settle = (id, bet, back) => { ds.push([id, bet, back]); goc(id, bet, back); };
    for (let k = 0; k < 4800; k++) {
      PLAY.vongquay(); const c0 = w.chip; $('vqQuay').onclick();
      const d = ds[k], i = vqCu.i, goc360 = vqGoc % 360;
      dem[i]++;
      if (!(ds.length === k + 1 && d[0] === 'vongquay' && d[1] === 100 && d[2] === 100 * VQ_HE[i] && w.chip === c0 - 100 + d[2])) loi.push('tra ' + k);
      if ((360 - goc360) % 360 !== i * 15) loi.push('goc ' + k);
    }
    // Moi o trung binh 200 lan; lech qua 6 do lech chuan la sai
    return { loi, deu: dem.every(n => Math.abs(n - 200) < 84), lai: w.chip === 1e6 + ds.reduce((s, x) => s + x[2] - x[1], 0) };
  })())`));
  assert.deepEqual(r, { loi: [], deu: true, lai: true });
});
test('thiếu chip thì không quay; quản trị đổi mức trả vẫn sát mức đặt', () => {
  assert.equal(nap()("w = { chip: 5, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 10; PLAY.vongquay(); $('vqQuay').onclick(); w.chip + w.log.length"), 5);
  const t = load('g/tile.js', 'g/vongquay.js');
  for (let p = 85; p <= 99; p += .5) { t.run(`TILE.ap({ vongquay: ${p} })`); assert.ok(Math.abs(t.run('vqRtp()') * 100 - p) < .5, String(p)); }
  t.run('TILE.ap({})'); assert.equal(t.run('vqRtp()'), 23 / 24);
});
