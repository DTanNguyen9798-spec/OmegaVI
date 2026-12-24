// Lieng: thu tu bai, tra chip dung luat, nguoi choi gioi nhat thu duoi 100%
const test = require('node:test'), assert = require('node:assert');
const { load } = require('./load.js'), { do_ } = require('./lieng-do.js');
const g = load('g/lieng.js'), J = c => JSON.parse(g.run(`JSON.stringify(${c})`));
const ten = h => J(`lgXet(${JSON.stringify(h)})`).ten, v = h => J(`lgXet(${JSON.stringify(h)})`).v;

test('thứ tự bài: Sáp > Liêng > Ảnh > điểm; bằng điểm so lá to rồi chất', () => {
  const day = [
    [[2, 0], [3, 1], [5, 2]], // 0 diem
    [[10, 0], [13, 1], [9, 0]], // 9 diem, to nhat K
    [[14, 0], [4, 1], [4, 0]], // 9 diem co At
    [[11, 0], [11, 1], [12, 0]], // Anh
    [[14, 0], [2, 1], [3, 2]], // Lieng nho nhat
    [[2, 0], [3, 1], [4, 2]],
    [[12, 0], [13, 1], [14, 2]], // Lieng lon nhat
    [[2, 0], [2, 1], [2, 2]], [[14, 0], [14, 1], [14, 2]],
  ];
  assert.deepEqual(day.map(ten), ['0 điểm', '9 điểm', '9 điểm', 'Ảnh', 'Liêng', 'Liêng', 'Liêng', 'Sáp', 'Sáp']);
  day.reduce((a, b) => (assert.ok(v(b) > v(a), JSON.stringify(b)), b));
  assert.ok(v([[13, 3], [10, 0], [9, 0]]) > v([[13, 2], [10, 1], [9, 1]]), 'cơ hơn rô');
});

test('trả chip: úp mất gà; theo, tố nhận 19/20 cả gà làm tròn xuống, máy úp mất phần gà', () => {
  const bo = (me, may) => { const d = []; for (let i = 2; i >= 0; i--) d.push(may[2][i], may[1][i], may[0][i], me[i]); return JSON.stringify(d); };
  const sapA = [[14, 0], [14, 1], [14, 2]], anh = r => [[r, 0], [r, 1], [11 + (r - 10) % 3, 2]], bu = [[2, 3], [3, 3], [5, 3]];
  const van = (me, may, nuoc, muc = 101) => J(`(() => { const x = lgMoi(${muc}, ${bo(me, may)}); const back = lgDi(x, '${nuoc}'); return { back, bet: x.bet, win: x.win, theo: x.theo, me: x.me }; })()`);
  assert.deepEqual(van(sapA, [anh(11), anh(12), anh(13)], 'up'), { back: 0, bet: 101, win: -1, theo: [false, false, false], me: sapA });
  assert.equal(van(sapA, [anh(11), anh(12), anh(13)], 'theo').back, Math.floor(8 * 101 * 19 / 20));
  assert.equal(van(sapA, [anh(11), anh(12), anh(13)], 'to').back, Math.floor(16 * 101 * 19 / 20));
  const mot = van(sapA, [anh(11), bu, [[2, 0], [3, 0], [5, 0]]], 'theo');
  assert.deepEqual(mot.theo, [true, false, false]); assert.equal(mot.back, Math.floor(6 * 101 * 19 / 20));
  const thua = van(bu, [sapA, anh(12), anh(13)], 'to');
  assert.equal(thua.back, 0); assert.equal(thua.bet, 404); assert.equal(thua.win, 1);
});

test('người chơi giỏi nhất thu dưới 100% ở cấp đang chạy và tổ hợp cấp lỏng nhất (đo đủ: test/lieng-do.js)', () => {
  for (const r of do_([[3, 3, 3], [1, 1, 1]], 3000, 7)) assert.ok(r.tren < 0 && r.thu < 1, `${r.cap}: ${r.tren} ${r.thu}`);
});
