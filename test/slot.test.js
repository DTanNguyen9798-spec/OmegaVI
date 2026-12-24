const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const g = load('g/slot.js');
const get = expr => JSON.parse(g.run(`JSON.stringify(${expr})`));
// Bo sinh so co hat giong de mo phong lap lai duoc
g.run(`const slSeed = s => { let x = s >>> 0; return n => { x = (x + 0x6D2B79F5) >>> 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) % n; }; }`);

test('dong: den than thay duoc, li xi cat chuoi, lay muc cao nhat', () => {
  const r = get(`[['lan','lan','lan','xanh','lan'], ['wild','lan','wild','lan','lan'], ['wild','wild','wild','xanh','tim'],
    ['lixi','lixi','lixi','lixi','lixi'], ['wild','wild','lixi','lan','lan'], ['wild','wild','wild','wild','wild'], ['lan','lan','xanh','lan','lan']].map(slLine).map(x => [x.sym, x.n, x.pay])`);
  const p = get('SL_DL.p');
  assert.deepEqual(r[0], ['lan', 3, p.lan[0]]);
  assert.deepEqual(r[1], ['lan', 5, p.lan[2]]);
  assert.deepEqual(r[2], ['wild', 3, p.wild[0]]);
  for (const i of [3, 4, 6]) assert.equal(r[i][2], 0);
  assert.deepEqual(r[5], ['wild', 5, p.wild[2]]);
});

test('denlong: tong tra ve tinh chinh xac trong 94-97%', () => {
  const v = g.run(`(() => {
    const K = Object.keys(SL_DL.w), T = SL_DLBAG.length, c = [];
    let line = 0;
    (function go(d, p) { if (d === 5) { line += p * slLine(c).pay; return; } for (const k of K) { c[d] = k; go(d + 1, p * SL_DL.w[k] / T); } })(0, 1);
    const q = SL_DL.w.lixi / T, C = (n, k) => k ? C(n - 1, k - 1) * n / k : 1;
    let sc = 0, free = 0;
    for (let k = 3; k <= 15; k++) { const pb = C(15, k) * q ** k * (1 - q) ** (15 - k); sc += pb * SL_DL.scat[Math.min(k, 5)]; free += pb * SL_DL.free[Math.min(k, 5)]; }
    // 20 dong x muc dat/20: ky vong dong bang he so trung binh cua mot dong
    return (line + sc) * (1 + SL_DL.freeMul * free);
  })()`);
  assert.ok(v > .94 && v < .97, String(v));
});

test('trungthu: mo phong 200 nghin van nam trong 93-97%', () => {
  const v = g.run(`(() => { const r = slSeed(7); let s = 0; for (let i = 0; i < 2e5; i++) s += slTtRound(10, r).total; return s / 2e6; })()`);
  assert.ok(v > .93 && v < .97, String(v));
});

test('tien tra la so nguyen o moi muc cuoc, tong khop tung buoc', () => {
  assert.equal(g.run(`(() => {
    for (const bet of [10, 50, 100, 500]) {
      const r = slSeed(bet);
      for (let i = 0; i < 3000; i++) for (const [res, parts] of [slDlRound(bet, r), slTtRound(bet, r)].map(x => [x, x.spins || x.steps])) {
        if (!Number.isInteger(res.total) || res.total !== parts.reduce((s, p) => s + p.win, 0)) return 'sai ' + bet;
        if (!parts.every(p => Number.isInteger(p.win))) return 'le ' + bet;
      }
    }
    return 'ok';
  })()`), 'ok');
});

test('denlong: du luot mien phi, nhan 2, khong cong them', () => {
  assert.equal(g.run(`(() => {
    const r = slSeed(3);
    let seen = 0;
    for (let i = 0; i < 5000; i++) {
      const x = slDlRound(20, r), n = x.spins[0].sc.length;
      const want = n >= 3 ? SL_DL.free[Math.min(n, 5)] : 0;
      if (x.free !== want || x.spins.length !== want + 1) return 'so luot';
      if (!x.spins.slice(1).every(s => s.mul === 2)) return 'he so';
      seen += !!want;
    }
    return seen > 0 ? 'ok' : 'khong co luot mien phi';
  })()`), 'ok');
});

test('trungthu: hinh con lai roi xuong dung thu tu, he so tang dan', () => {
  assert.equal(g.run(`(() => {
    const r = slSeed(11);
    for (let i = 0; i < 3000; i++) {
      const { steps } = slTtRound(10, r);
      if (steps.at(-1).hits.length) return 'chua dung';
      for (let s = 0; s < steps.length - 1; s++) {
        const win = steps[s].hits.map(h => h.sym);
        if (steps[s].mult !== SL_TT.mul[Math.min(s, 4)]) return 'he so';
        for (let c = 0; c < 6; c++) {
          const keep = steps[s].grid[c].filter(k => !win.includes(k));
          if (keep.join() !== steps[s + 1].grid[c].slice(5 - keep.length).join()) return 'roi sai';
        }
      }
    }
    return 'ok';
  })()`), 'ok');
});

test('mo tro va ve o game khong loi', () => {
  g.run('PLAY.denlong(); PLAY.trungthu(); onLeave()');
  for (const id of ['denlong', 'trungthu']) assert.ok(g.run(`ART.${id}()`).length > 500);
  for (const k of get('Object.keys(SL_SYM)')) assert.ok(!/undefined|NaN/.test(g.run(`slIcon('${k}')`)), k);
});

test('mot van: tru muc dat, settle dung mot lan', async () => {
  for (const id of ['denlong', 'trungthu']) {
    const r = get(`(() => { w.chip = 1000; w.log = []; w.played = 0; slId = '${id}'; stake = 10; slSpin(); return [w.chip, w.log, w.played]; })()`);
    assert.equal(r[2], 1);
    assert.equal(r[0], 1000 + r[1][0][1]);
  }
});

test('nac he so: da qua, hien tai, ke tiep; giu o nac cuoi', () => {
  const bac = i => get(`SL_TT.mul.map((_, j) => slBac(j, ${i}))`);
  assert.deepEqual(bac(0), ['on', 'ke', '', '', '']);
  assert.deepEqual(bac(2), ['qua', 'qua', 'on', 'ke', '']);
  assert.deepEqual(bac(9), ['qua', 'qua', 'qua', 'qua', 'on']);
});

test('bang tra thuong: moi hinh mot hang, so dung voi muc dat', () => {
  for (const [id, n, unit] of [['denlong', 9, 5], ['trungthu', 8, 10]]) {
    const html = g.run(`slId = '${id}'; stake = 100; slPaytable()`), p = get(id === 'denlong' ? 'SL_DL.p' : 'SL_TT.p');
    assert.equal(html.match(/<em>/g).length, n);
    for (const v of Object.values(p)) assert.ok(html.includes(v.map(x => `<b>${x * unit}</b>`).join('')), id);
  }
});

test('tu quay: dung theo lua chon, muc lo khong bi vuot', () => {
  const thu = o => g.run(`tqDung(${JSON.stringify({ bet: 10, net: -10, bonus: false, chip: 1000, dau: 1000, ...o })})`);
  g.run('Object.assign(tq, { lo: 0, thuong: false, lon: false })');
  assert.equal(thu({ bonus: true, net: 500, chip: 0 }), '');
  g.run('tq.lo = 10'); assert.equal(thu({ chip: 910 }), ''); assert.match(thu({ chip: 900 }), /mức lỗ/); // da lo 100 = muc 10 lan muc dat 10
  g.run('tq.lo = 0; tq.thuong = true'); assert.match(thu({ bonus: true }), /vòng thưởng/);
  g.run('tq.thuong = false; tq.lon = true'); assert.match(thu({ net: 80 }), /thắng lớn/); assert.equal(thu({ net: 79 }), '');
  g.run('tq.lon = false');
});

test('phep tinh thang: so hang nhan he so ra dung tien cua buoc', () => {
  const chu = t => t.replace(/<[^>]+>/g, '');
  assert.equal(chu(g.run(`tqPhep([['A', 50], ['B', 30]], 3, 240)`)), '(A 50 + B 30) × hệ số nhân 3 = 240');
  assert.equal(chu(g.run(`tqPhep([['A', 60]], 1, 60)`)), 'A = 60');
  assert.equal(chu(g.run(`tqPhep([['A', 2.2]], 1, 3)`)), 'A 2.2 ≈ 3 (làm tròn)');
  assert.equal(g.run(`(() => { const r = slSeed(11); for (let i = 0; i < 4000; i++) for (const x of [slDlRound(20, r), slTtRound(20, r)]) { const t = slTinhVan(x); if (/undefined|NaN|≈/.test(t) || !!t !== x.total > 0) return 'sai ' + t; if (t && !t.replace(/<[^>]+>/g, '').endsWith('= ' + x.total)) return 'tong ' + t; } return 'ok'; })()`), 'ok');
});
test('doi muc dat thi dong bang Tu quay, khong de muc lo ghi theo muc cu', () => {
  assert.equal(g.run(`(() => { const o = { hidden: true }; let doi; new Function('$', 'onStake', 'return ' + slOpen)(k => k === 'slTq' ? o : $(k), f => doi = f)('denlong'); o.hidden = false; doi(); return o.hidden; })()`), true);
  g.run('onLeave()');
});
