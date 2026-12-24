// Tien len dem la: cach tinh la phat, chip vao ra, phe 5%, khong anh huong Tien Len thuong
const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const g = load('g/tienlen.js', 'g/demla.js'), J = c => JSON.parse(g.run(`JSON.stringify(${c})`));
const la = (bac, chat = 0) => (bac === 2 ? 12 : bac - 3) * 4 + chat;

test('số lá phải trả: cóng 26, heo tính thêm 2 lá, trần 26', () => {
  const tay = (n, heo = 0) => [...Array.from({ length: n - heo }, (_, i) => la(3 + i % 11, 0)), ...Array.from({ length: heo }, (_, i) => la(2, i))];
  assert.deepEqual(J(`[${JSON.stringify([[], tay(5), tay(5, 1), tay(12, 4), tay(12), tay(13)])}].flat().map(dlPhat)`), [0, 5, 7, 20, 12, 26]);
});
test('người nhất thu tiền ba nhà, trừ 5% làm tròn xuống; người thua chỉ mất phần lá của mình', () => {
  const v = `{ bet: 2600, gia: 100, done: true, hands: [[], [0, 4, 8], [1], [2, 5]], win: 0 }`;
  assert.equal(J(`dlTra(${v})`), 2600 + 600 - 30);
  assert.equal(J(`dlTra({ bet: 2600, gia: 100, win: 1, hands: [[0, 4, 8], [], [1], [2]] })`), 2300);
  assert.equal(J(`dlTra({ bet: 260, gia: 10, win: 2, white: 'Sáu đôi', hands: [[], [], [], []] })`), 130);
});
test('nhiều ván máy đánh trọn: chip vào ra khớp, không lỗ quá số giữ trước', () => {
  const run = require('../maychoi.js').nap();
  run('w = { chip: 1e9, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100; for (let i = 0; i < 300; i++) MAY.CHOI.demla()');
  const [d, t, n] = JSON.parse(run('JSON.stringify(w.so.demla)'));
  assert.equal(n, 300); assert.equal(d, 300 * 2600); assert.equal(run('w.chip'), 1e9 + t - d);
  assert.equal(run('JSON.stringify(w.log.every(x => x[1] >= -2600))'), 'true');
  // Choi Tien Len thuong ngay sau do van tra theo hu cu
  run('w.log = []; for (let i = 0; i < 20; i++) MAY.CHOI.tienlen()');
  assert.equal(run('JSON.stringify(w.log.every(x => x[1] === 280 || x[1] === -100))'), 'true');
});

test('máy chỉ dùng thông tin công khai: đổi bài người khác không đổi nước đi', () => {
  g.run('var xao = () => { const c = [...Array(52).keys()]; for (let i = 51; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [c[i], c[j]] = [c[j], c[i]]; } return c; }');
  const kq = J(`(() => { let sai = 0, n = 0;
    for (let t = 0; t < 12; t++) { const a = tlNew(100, null, xao()); if (t % 2) a.gia = 1;
      while (!a.done) { const p = a.turn, b = structuredClone(a), an = [0, 1, 2, 3].filter(q => q !== p).flatMap(q => b.hands[q]).reverse();
        for (const q of [0, 1, 2, 3]) if (q !== p) b.hands[q] = an.splice(0, b.hands[q].length);
        const x = tlMayDi(a, p, 16), y = tlMayDi(b, p, 16); n++; if (String(x) !== String(y)) sai++; if (!tlApply(a, p, x)) return 'nuoc loi'; } }
    return [sai, n > 200]; })()`);
  assert.deepEqual(kq, [0, true]);
});
