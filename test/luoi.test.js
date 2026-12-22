const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const fresh = () => load('g/luoi.js');
const plain = v => JSON.parse(JSON.stringify(v));

test('xac suat bat dung bang 955 / (1000 * he so) cho moi loai', () => {
  const g = fresh();
  const rows = plain(g.run(`LU_FISH.map(f => { let n = 0; for (let i = 0; i < 1000 * f.m; i++) n += luRoll(f.m, () => i); return [f.m, n]; })`));
  assert.ok(rows.length >= 9);
  for (const [m, n] of rows) assert.equal(n * m / (1000 * m), .955);
  // mien ngau nhien dung bang 1000 * he so
  assert.equal(g.run(`let got; luRoll(150, n => (got = n, 0)); got`), 150000);
});

test('mo phong 100.000 vien: chip doi dung bang thu tru ban, lich su ghi dung', () => {
  const r = plain(fresh().run(`(() => {
    w.chip = 1e7; const start = w.chip; let spent = 0, won = 0, fired = 0, bad = 0;
    for (let i = 0; i < 100000; i++) {
      const bet = LU_BETS[rnd(4)], f = LU_FISH[rnd(LU_FISH.length)];
      if (!luShoot(bet)) { bad++; continue; }
      if (rnd(10) === 0) { luRefund(bet); continue; } // vien truot
      const win = luHit(bet, f); spent += bet; won += win; fired++;
      if (win && win !== bet * f.m) bad++;
    }
    const before = w.chip, L = luHaul();
    return { start, spent, won, fired, bad, before, end: w.chip, bet: L.bet, back: L.back, shots: L.shots, air: L.air, log: w.log, played: w.played };
  })()`));
  assert.equal(r.bad, 0);
  assert.equal(r.bet, r.spent); assert.equal(r.back, r.won); assert.equal(r.shots, r.fired); assert.equal(r.air, 0);
  assert.equal(r.end, r.before, 'dong me khong doi chip lan nua');
  assert.equal(r.end - r.start, r.won - r.spent);
  assert.deepEqual(r.log, [['luoi', r.won - r.spent]]);
  assert.equal(r.played, 1);
});

test('tra ve mo phong 100.000 vien vao ca nho nam quanh 95,5%', () => {
  const v = fresh().run(`(() => { w.chip = 1e7; for (let i = 0; i < 100000; i++) { luShoot(10); luHit(10, LU_FISH[i % 4]); } const L = luHaul(); return L.back / L.bet; })()`);
  assert.ok(v > .915 && v < .995, String(v));
});

test('het chip thi khong ban duoc, chip khong am', () => {
  const r = plain(fresh().run(`(() => { w.chip = 23; let n = 0; while (luShoot(5)) n++; const big = luShoot(50); return { n, chip: w.chip, big, ok: luShoot(1), air: w.live.luoi.air }; })()`));
  assert.deepEqual(r, { n: 4, chip: 3, big: false, ok: true, air: 21 });
});

test('chua ban thi khong tao me, me 0 vien khong settle', () => {
  const g = fresh();
  g.run('w.chip = 0');
  assert.equal(g.run('luShoot(1)'), false);
  assert.equal(g.run('w.live.luoi'), undefined);
  assert.equal(g.run('w.chip = 100; luShoot(10); luRefund(10); luHaul()'), null);
  assert.deepEqual(plain(g.run('[w.chip, w.log, w.played, w.live.luoi.done]')), [100, [], 0, true]);
});

test('tai lai trang giua chung: hoan vien dang bay, me tiep tuc, khong cong trung', () => {
  const g = fresh();
  g.run(`w.chip = 1000; for (let i = 0; i < 6; i++) luShoot(10); luHit(10, LU_FISH[0], () => 0); luHit(10, LU_FISH[0], () => 1e9);`);
  assert.equal(g.run('w.chip'), 960);
  const saved = g.run('JSON.stringify(w)');
  const h = fresh();
  h.run(`Object.assign(w, ${saved}); luRecover(); luRecover();`);
  assert.deepEqual(plain(h.run('[w.chip, w.live.luoi.bet, w.live.luoi.back, w.live.luoi.shots, w.live.luoi.air]')), [1000, 20, 20, 2, 0]);
  h.run('luHaul(); luHaul(); luRecover()');
  assert.deepEqual(plain(h.run('[w.chip, w.log, w.played]')), [1000, [['luoi', 0]], 1]);
});

test('thoat khi dan dang bay: duoc hoan, tien thang van dung', () => {
  const g = fresh();
  g.run(`w.chip = 10; luShoot(10); luHit(10, LU_FISH[1], () => 0); for (let i = 0; i < 3; i++) luShoot(10);`);
  assert.equal(g.run('w.chip'), 0);
  g.run('luHaul()');
  assert.deepEqual(plain(g.run('[w.chip, w.log]')), [30, [['luoi', 20]]]);
});

test('me moi sau khi keo luoi bat dau tu 0', () => {
  const g = fresh();
  g.run('w.chip = 100; luShoot(5); luHit(5, LU_FISH[0], () => 1e9); luHaul(); luShoot(5)');
  assert.deepEqual(plain(g.run('[w.live.luoi.bet, w.live.luoi.shots, w.live.luoi.done]')), [5, 1, false]);
});
