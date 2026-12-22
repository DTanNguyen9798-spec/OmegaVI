const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const g = load();
test('poker xep dung bac', () => assert.equal(g.run('[[[10,0],[11,0],[12,0],[13,0],[14,0]],[[14,1],[2,1],[3,1],[4,1],[5,1]],[[9,0],[9,1],[9,2],[9,3],[2,0]],[[9,0],[9,1],[9,2],[2,3],[2,0]],[[2,0],[9,0],[4,0],[13,0],[6,0]],[[14,1],[2,1],[3,2],[4,1],[5,1]],[[9,0],[9,1],[9,2],[3,3],[2,0]],[[9,0],[9,1],[3,2],[3,3],[2,0]],[[11,0],[11,1],[3,2],[4,3],[2,0]],[[10,0],[10,1],[3,2],[4,3],[2,0]]].map(pkRank).join()'), '0,1,2,3,4,5,6,7,8,-1'));
test('tong tra ve 94-97%', () => {
  const v = g.run(`(() => { let s = 0; for (const a of RV_BAG) for (const b of RV_BAG) for (const d of RV_BAG) s += rvLine([a, b, d]);
    return [s / RV_BAG.length ** 3, ...Object.values(TB).map(t => t[1].reduce((x, m, i) => x + m * [1, 8, 28, 56, 70, 56, 28, 8, 1][i], 0) / 256), ...[1, 2, 3, 4, 5, 6].map(d => hnMul(d, true) * hnTai(d))]; })()`);
  for (const x of v) assert.ok(x > .935 && x <= .9701, String(x));
});
