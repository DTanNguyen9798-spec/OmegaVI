const test = require('node:test'), assert = require('node:assert');
const { load } = require('./load.js'), { nap } = require('../maychoi.js');
const g = load('g/baicao.js'), J = c => JSON.parse(g.run(`JSON.stringify(${c})`));

test('điểm: Ba Tây trên 9 nút, 10 không phải lá Tây, A tính 1', () => {
  const d = h => g.run(`bcDiem(${JSON.stringify(h.map(r => [r, 0]))})`);
  assert.deepEqual([d([11, 12, 13]), d([13, 13, 13]), d([10, 12, 13]), d([14, 4, 4]), d([9, 9, 2]), d([14, 14, 14])], [10, 10, 0, 9, 0, 3]);
});
test('tổng trả tính đúng trên cả bộ bài: mọi cặp tay ba lá không trùng lá', () => {
  // Liet ke 22.100 tay, so tung cap khong chung la (mat na 2 x 26 bit)
  const d = J('deck()').map(([r]) => r), tay = [];
  assert.equal(d.length, 52);
  const bit = i => i < 26 ? [1 << i, 0] : [0, 1 << (i - 26)];
  for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) for (let k = j + 1; k < 52; k++) {
    const l = [d[i], d[j], d[k]], [a, b, c] = [bit(i), bit(j), bit(k)];
    tay.push([a[0] | b[0] | c[0], a[1] | b[1] | c[1], l.every(r => r >= 11 && r <= 13) ? 10 : l.reduce((s, r) => s + (r === 14 ? 1 : r < 10 ? r : 0), 0) % 10]);
  }
  const n = tay.length, A = Int32Array.from(tay, t => t[0]), B = Int32Array.from(tay, t => t[1]), D = Uint8Array.from(tay, t => t[2]);
  let thang = 0, batay = 0, hoa = 0, tong = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (A[i] & A[j] || B[i] & B[j]) continue;
    tong += 2; // hai chieu: tay i la cua ban, hoac cua nha cai
    if (D[i] === D[j]) hoa += 2; else if (D[i] === 10 || D[j] === 10) batay++; else thang++;
  }
  assert.equal(tong, 22100 * 18424);
  const rtp = (thang * 1.9 + batay * 3 + hoa) / tong;
  assert.deepEqual(J('bcDem()'), { thang, batay, hoa, tong });
  assert.ok(Math.abs(g.run('bcRtp()') - rtp) < 1e-12);
  assert.equal(rtp.toFixed(6), '0.965802');
});
test('một ván: chốt chip một lần trước hoạt cảnh, trả đúng kết quả lá đã chia', () => {
  const r = JSON.parse(nap()(`JSON.stringify((() => {
    w = { chip: 1e6, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100;
    const ds = [], goc = settle, rv = reveal; let dung = true;
    settle = (id, bet, back) => { ds.push([id, bet, back]); goc(id, bet, back); };
    for (let i = 0; i < 2000; i++) {
      PLAY.baicao(); $('deal').onclick();
      const x = bcXet(bcCu.me, bcCu.cai);
      dung &&= ds.length === i + 1 && ds[i][0] === 'baicao' && ds[i][1] === 100 && ds[i][2] === 100 * x.he && new Set([...bcCu.me, ...bcCu.cai].map(String)).size === 6;
    }
    return { dung, chip: w.chip === 1e6 + ds.reduce((s, x) => s + x[2] - x[1], 0) };
  })())`));
  assert.deepEqual(r, { dung: true, chip: true });
});
test('thiếu chip thì không chia; quản trị đổi mức trả vẫn sát mức đặt', () => {
  assert.equal(nap()("w = { chip: 5, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 10; PLAY.baicao(); $('deal').onclick(); w.chip + w.log.length"), 5);
  const t = load('g/tile.js', 'g/baicao.js');
  for (let p = 85; p <= 99; p += .5) { t.run(`TILE.ap({ baicao: ${p} })`); assert.ok(Math.abs(t.run('bcRtp()') * 100 - p) < .25, String(p)); }
  t.run('TILE.ap({})'); assert.equal(t.run('BC3_HE.thang'), 1.9);
});
