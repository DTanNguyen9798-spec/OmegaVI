const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const g = load('g/so.js');
const J = c => JSON.parse(g.run(`JSON.stringify(${c})`));
const ALL = [];
for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) for (let c = 1; c < 7; c++) ALL.push([a, b, c]);
const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };

test('sicbo: moi cua tra ve 94-97,3% tren 216 ket qua', () => {
  const rtp = J(`Object.fromEntries(Object.keys(SB).map(k => [k, ${JSON.stringify(ALL)}.reduce((s, d) => s + SB[k].mul(d), 0) / 216]))`);
  assert.strictEqual(Object.keys(rtp).length, 52);
  for (const [k, v] of Object.entries(rtp)) assert.ok(v >= .94 && v <= .973, `${k}: ${v}`);
});

test('sicbo: luat thang thua', () => {
  const back = (k, d) => g.run(`sbBack({ ${k}: 10 }, ${JSON.stringify(d)})`);
  for (const k of ['tai', 'xiu', 'chan', 'le']) assert.strictEqual(back(k, [4, 4, 4]), 0);
  assert.strictEqual(back('tai', [6, 4, 1]), 20);
  assert.strictEqual(back('xiu', [6, 3, 1]), 20);
  assert.strictEqual(back('le', [6, 4, 1]), 20);
  assert.strictEqual(back('t12', [4, 4, 4]), 84);
  assert.strictEqual(back('s2', [2, 1, 3]), 20);
  assert.strictEqual(back('s2', [2, 2, 3]), 30);
  assert.strictEqual(back('s2', [2, 2, 2]), 130);
  assert.strictEqual(back('s2', [1, 1, 3]), 0);
  assert.strictEqual(back('d5', [5, 5, 5]), 130);
  assert.strictEqual(back('d5', [5, 1, 2]), 0);
  assert.strictEqual(back('c25', [5, 2, 2]), 70);
  assert.strictEqual(back('c25', [5, 5, 3]), 0);
  assert.strictEqual(back('b6', [6, 6, 6]), 2100);
  assert.strictEqual(back('b6', [6, 6, 5]), 0);
  assert.strictEqual(back('any', [1, 1, 1]), 350);
});

test('sicbo va keno: tra so nguyen voi 10/50/100/500', () => {
  const mults = J(`[...Object.values(SB).map(s => s.m), ...SB_SINGLE, ...Object.values(KN_PAY).flatMap(t => Object.values(t))]`);
  for (const m of mults) for (const s of [10, 50, 100, 500]) assert.ok(Math.abs(s * m - Math.round(s * m)) < 1e-9, `${s} x ${m}`);
});

test('sicbo: settle dung mot lan, chip khop', () => {
  for (let i = 0; i < 200; i++) {
    const r = J(`(() => { w.chip = 1000; w.played = 0; sbBets = { tai: 10, s3: 50, t10: 100 }; const r = sbPlay(); const again = sbPlay(); return { ...r, again, chip: w.chip, played: w.played, check: sbBack(sbLast, r.d) }; })()`);
    assert.strictEqual(r.again, null);
    assert.strictEqual(r.played, 1);
    assert.strictEqual(r.back, r.check);
    assert.strictEqual(r.chip, 1000 - 160 + r.back);
  }
  assert.strictEqual(g.run(`w.chip = 5; sbBets = { tai: 10 }; sbPlay()`), null);
  assert.strictEqual(g.run('w.chip'), 5);
  g.run('sbBets = {}; w.chip = 100000');
});

test('keno: moi muc chon tra ve 94-97% (sieu boi)', () => {
  const pay = J('KN_PAY');
  assert.strictEqual(Object.keys(pay).length, 10);
  for (let k = 1; k <= 10; k++) {
    let p = 0, rtp = 0;
    for (let h = 0; h <= k; h++) { const q = comb(k, h) * comb(40 - k, 10 - h) / comb(40, 10); p += q; rtp += q * (pay[k][h] || 0); }
    assert.ok(Math.abs(p - 1) < 1e-9);
    assert.ok(rtp >= .94 && rtp <= .97, `${k}: ${rtp}`);
    // Trung nhieu hon thi khong duoc tra it hon
    const v = Array.from({ length: k + 1 }, (_, h) => pay[k][h] || 0);
    v.forEach((m, h) => h && assert.ok(m >= v[h - 1], `${k}/${h}`));
  }
});

test('keno: khong trung bong, phan phoi deu', () => {
  const N = 20000, count = J(`(() => { const c = Array(41).fill(0); for (let i = 0; i < ${N}; i++) { const b = knDraw(); if (b.length !== 10 || new Set(b).size !== 10) throw Error('trung bong'); b.forEach(n => c[n]++); } return c; })()`);
  assert.strictEqual(count[0], 0);
  // ky vong 5000 moi so, do lech chuan khoang 61
  for (let n = 1; n <= 40; n++) assert.ok(Math.abs(count[n] - N / 4) < 400, `${n}: ${count[n]}`);
});

test('sicbo: xuc xac phan phoi deu', () => {
  const c = J(`(() => { const c = Array(7).fill(0); w.chip = 1e9; for (let i = 0; i < 6000; i++) { sbBets = { tai: 10 }; sbPlay().d.forEach(n => c[n]++); } w.chip = 100000; return c; })()`);
  assert.strictEqual(c[0], 0);
  for (let n = 1; n <= 6; n++) assert.ok(Math.abs(c[n] - 3000) < 300, `${n}: ${c[n]}`);
});

test('keno: settle dung mot lan, chip khop', () => {
  for (let i = 0; i < 300; i++) {
    const k = i % 10 + 1;
    const r = J(`(() => { w.chip = 1000; w.played = 0; stake = 50; knPicks = knDraw(${k}); const r = knPlay(); return { ...r, picks: knPicks, chip: w.chip, played: w.played }; })()`);
    const hits = r.balls.filter(n => r.picks.includes(n)).length;
    assert.strictEqual(r.hits, hits);
    assert.strictEqual(r.back, Math.round(50 * g.run(`knMul(${k}, ${hits})`)));
    assert.strictEqual(r.played, 1);
    assert.strictEqual(r.chip, 950 + r.back);
  }
  assert.strictEqual(g.run('knPicks = []; knPlay()'), null);
  assert.strictEqual(g.run('knPicks = [1]; w.chip = 0; knPlay()'), null);
});

test('o game co hinh rieng', () => {
  for (const id of ['sicbo', 'keno']) assert.ok(g.run(`ART.${id}()`).includes('class="mas"'));
});

test('sicbo: cảnh bộ ba chỉ khi đặt cửa bộ ba, ra đúng ba viên và cả ván có lãi', () => {
  const b = load('g/ban.js', 'g/so.js'), cua = (d, cuoc) => {
    const net = b.run(`sbBack(${JSON.stringify(cuoc)}, ${JSON.stringify(d)}) - sbSum(${JSON.stringify(cuoc)})`);
    return b.run(`bnHiemCua('sicbo', ${JSON.stringify(d)}, ${JSON.stringify(cuoc)}, ${net})`);
  };
  for (const d of ALL) for (const [cuoc, k] of [[{ any: 10 }, 'any'], [{ b6: 10 }, 'b6'], [{ b6: 10, any: 10 }, d[0] === 6 ? 'b6' : 'any'], [{ s6: 10, d6: 10 }, null]]) {
    const ba = d[0] === d[1] && d[1] === d[2], trung = ba && k && (k === 'any' || d[0] === 6);
    assert.strictEqual(cua(d, cuoc), trung ? k : null, `${d} ${JSON.stringify(cuoc)}`);
  }
  assert.strictEqual(cua([2, 2, 2], { any: 10, tai: 500 }), null); // trúng bộ ba mà cả ván lỗ
  for (let n = 1; n < 7; n++) assert.doesNotMatch(b.run(`BN_HIEM.sicbo([${n}, ${n}, ${n}])`), /undefined|NaN/);
});
