const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const fresh = () => load('g/bay.js');
const state = g => JSON.parse(g.run('JSON.stringify({ chip: w.chip, played: w.played, live: w.live, hist: w.dvHist || [] })'));

test('diem dut: cong thuc roi rac P(C >= m) = floor(96N/m)/N <= 96/m voi moi moc', () => {
  const g = fresh();
  // dvPoint giam theo u, nen so u cho C >= m dung bang u lon nhat thoa: kiem hai ben bien cho MOI m
  const bad = g.run(`(() => { for (let m = DV_MIN; m <= DV_MAX; m++) { const u = Math.floor(96 * DV_N / m);
    if (dvPoint(u) < m || dvPoint(u + 1) >= m || u / DV_N > 96 / m || 96 / m - u / DV_N > 1 / DV_N) return m; } return 0; })()`);
  assert.equal(bad, 0);
  assert.equal(g.run('dvPoint(DV_N)'), 100);
  assert.equal(g.run('dvPoint(1)'), g.run('DV_MAX'));
  // ky vong moi moc thu, tinh ca lam tron chip, khong vuot 0,96
  const worst = g.run(`(() => { let hi = 0, lo = 1; for (let m = DV_MIN; m <= DV_MAX; m++) { const p = Math.floor(96 * DV_N / m) / DV_N, ev = m / 100 * p; hi = Math.max(hi, ev); lo = Math.min(lo, ev);
    for (const bet of STAKES) if (Math.floor(bet * m / 100) * p / bet > .96) return [9, 9]; } return [lo, hi]; })()`);
  assert.ok(worst[1] <= .96 && worst[0] > .9599, String(worst));
});

test('diem dut: 1 trieu mau dung phan phoi', () => {
  const g = fresh(), N = 1e6, marks = [101, 150, 200, 500, 1000, 5000];
  const [below, ...hits] = g.run(`(() => { const marks = [${marks}], hit = marks.map(() => 0); let below = 0;
    for (let i = 0; i < ${N}; i++) { const c = dvPoint(rnd(DV_N) + 1); if (!Number.isInteger(c)) throw Error('le'); if (c === 100) below++; marks.forEach((m, j) => { if (c >= m) hit[j]++; }); }
    return [below, ...hit]; })()`);
  marks.forEach((m, j) => { const p = 96 / m, sd = Math.sqrt(p * (1 - p) / N); assert.ok(Math.abs(hits[j] / N - p) < 5 * sd, `${m}: ${hits[j] / N} vs ${p}`); });
  assert.ok(Math.abs(below / N - (1 - 96 / 101)) < .002, String(below / N));
});

test('dieu: phan dinh theo gio bat dau', () => {
  const g = fresh(), r = (c, auto, ms) => JSON.parse(g.run(`JSON.stringify(dvResolve({ c: ${c}, auto: ${auto}, t0: 0 }, ${ms}))`));
  assert.equal(r(200, 0, 0), null);
  assert.deepEqual(r(100, 0, 1000), { win: false, m: 100 });
  assert.deepEqual(r(200, 0, 1e7), { win: false, m: 200 });
  assert.deepEqual(r(200, 150, 1e7), { win: true, m: 150 });
  assert.deepEqual(r(200, 200, 1e7), { win: true, m: 200 });
  assert.deepEqual(r(200, 201, 1e7), { win: false, m: 200 });
  assert.deepEqual(r(100000, 0, 1e7), { win: true, m: 100000 });
  assert.equal(g.run('dvParseAuto("")'), 0);
  assert.equal(g.run('dvParseAuto("2,5")'), 250);
  for (const s of ['1', '1.004', '-3', 'abc']) assert.equal(g.run(`dvParseAuto('${s}')`), -1, s);
});

test('dieu: tru chip, thu day, settle dung mot lan, chip nguyen', () => {
  const g = fresh();
  assert.equal(g.run('dvStart(10, 0, 1000)'), true);
  assert.equal(g.run('dvStart(10, 0, 1000)'), false);
  g.run('w.live.dieu.c = 500');
  assert.equal(state(g).chip, 99990);
  assert.equal(g.run('dvCash(1000)'), false, 'chua toi 1.01 thi khong thu duoc');
  const m = g.run('dvMul(5000)');
  assert.equal(g.run('dvCash(6000)'), true);
  assert.equal(g.run('dvCash(6000)'), false);
  const s = state(g);
  assert.equal(s.chip, 99990 + Math.floor(10 * m / 100));
  assert.ok(Number.isInteger(s.chip));
  assert.equal(s.played, 1);
  assert.deepEqual(s.hist, [[500, m]]);
});

test('dieu: tai lai giua van khong duoc loi', () => {
  const run = (c, auto, ago) => { const g = fresh(); g.run(`w.live.dieu = { bet: 100, c: ${c}, auto: ${auto}, t0: Date.now() - ${ago} }; PLAY.dieu(); PLAY.dieu(); dvCash(); PLAY.dieu()`); return state(g); };
  let s = run(150, 0, 60000);
  assert.equal(s.chip, 100000); assert.equal(s.played, 1); assert.equal(s.live.dieu.out, 0);
  s = run(300, 250, 600000);
  assert.equal(s.chip, 100250); assert.equal(s.played, 1); assert.equal(s.live.dieu.out, 250);
  // con bay thi giu nguyen diem dut va gio bat dau
  const g = fresh(); g.run('w.live.dieu = { bet: 100, c: 100000, auto: 0, t0: Date.now() - 2000 }; PLAY.dieu()');
  s = state(g); assert.ok(!s.live.dieu.done); assert.equal(s.live.dieu.c, 100000); assert.equal(s.played, 0);
});

test('dieu: lich su giu 10 ket qua', () => {
  const g = fresh();
  g.run('for (let i = 0; i < 14; i++) { dvStart(10, 0, 0); dvCash(1e9); }');
  assert.equal(state(g).hist.length, 10); assert.equal(state(g).played, 14);
});

test('dieu: bang trang thai cho, bay, da thu, dut', () => {
  const g = fresh(), t = x => JSON.parse(g.run(`JSON.stringify(dvTrangThai(${x}).slice(0, 2))`));
  assert.deepEqual(t('null'), ['Sẵn sàng thả', '']);
  assert.deepEqual(t('{ auto: 0 }'), ['Đang bay', '']);
  assert.deepEqual(t('{ auto: 250 }'), ['Đang bay', 'Tự thu ở 2.50x']);
  assert.deepEqual(t('{ done: true, out: 250, back: 250 }'), ['Đã thu dây', 'Nhận 250 chip']);
  assert.deepEqual(t('{ done: true, out: 0, back: 0 }'), ['Đứt dây!', '']);
});

test('khobau: he so khop xac suat, ky vong moi k va so bay trong 0,94-0,96', () => {
  const g = fresh();
  for (const n of [1, 3, 5, 10]) {
    let p = 1;
    for (let k = 1; k <= 25 - n; k++) {
      p *= (25 - n - k + 1) / (25 - k + 1);
      const m = g.run(`kbMul(${n}, ${k})`);
      assert.ok(Number.isInteger(m));
      assert.equal(m, Math.floor(96 / p + 1e-6), `n=${n} k=${k}`);
      const ev = m / 100 * p;
      assert.ok(ev >= .94 && ev <= .96 + 1e-12, `n=${n} k=${k} ev=${ev}`);
      if (k > 1) assert.ok(m > g.run(`kbMul(${n}, ${k - 1})`));
      for (const bet of [10, 50, 100, 500]) assert.ok(Math.floor(bet * m / 100) * p / bet <= .96 + 1e-12);
    }
  }
});

test('khobau: dat bay dung so luong va deu', () => {
  const g = fresh();
  const count = g.run(`(() => { const c = Array(25).fill(0); w.chip = 1e9; for (let i = 0; i < 20000; i++) { w.live.khobau = null; kbStart(10, 5); const t = w.live.khobau.traps; if (new Set(t).size !== 5) throw Error('trung'); t.forEach(x => c[x]++); } return c.join(); })()`).split(',').map(Number);
  assert.equal(count.reduce((a, b) => a + b), 100000);
  for (const c of count) assert.ok(Math.abs(c - 4000) < 300, String(c));
});

test('khobau: lat, lay thuong, trung bay, tai lai, settle mot lan', () => {
  let g = fresh();
  g.run('kbStart(100, 3); w.live.khobau.traps = [0, 1, 2]');
  assert.equal(g.run('kbStart(100, 3)'), false);
  assert.equal(g.run('kbCash()'), false, 'chua lat thi khong lay');
  assert.equal(g.run('kbOpen(5)'), 'gem');
  assert.equal(g.run('kbOpen(5)'), null);
  assert.equal(g.run('kbOpen(25)'), null);
  // tai lai giua van: ve lai khong doi gi
  g.run('PLAY.khobau(); PLAY.khobau()');
  assert.deepEqual(state(g).live.khobau.open, [5]); assert.equal(state(g).played, 0);
  assert.equal(g.run('kbCash()'), true);
  assert.equal(g.run('kbCash()'), false);
  assert.equal(g.run('kbOpen(6)'), null);
  assert.equal(state(g).chip, 99900 + g.run('kbMul(3, 1)')); assert.equal(state(g).played, 1);

  g = fresh(); g.run('kbStart(100, 10); w.live.khobau.traps = [0,1,2,3,4,5,6,7,8,9]');
  assert.equal(g.run('kbOpen(3)'), 'trap');
  assert.equal(g.run('kbCash()'), false);
  assert.equal(state(g).chip, 99900); assert.equal(state(g).played, 1);

  g = fresh(); g.run('kbStart(10, 10); w.live.khobau.traps = [0,1,2,3,4,5,6,7,8,9]');
  let last; for (let i = 10; i < 25; i++) last = g.run(`kbOpen(${i})`);
  assert.equal(last, 'all'); assert.equal(state(g).played, 1);
  assert.equal(state(g).chip, 99990 + Math.floor(10 * g.run('kbMul(10, 15)') / 100));
  assert.ok(Number.isSafeInteger(state(g).chip));
});

test('khong du chip thi khong mo van', () => {
  const g = fresh(); g.run('w.chip = 5');
  assert.equal(g.run('dvStart(10, 0)'), false); assert.equal(g.run('kbStart(10, 3)'), false);
  assert.equal(state(g).chip, 5); assert.deepEqual(state(g).live, {});
});

test('art ve duoc', () => {
  const g = fresh();
  for (const id of ['dieu', 'khobau']) { const s = g.run(`ART.${id}()`); assert.ok(s.length > 500 && !/undefined|NaN/.test(s), id); }
});

test('dieu: bam that ngay sau khi day dut khong tha van moi', () => {
  const g = fresh();
  g.run('w.live.dieu = { bet: 100, c: 100, auto: 0, t0: Date.now() - 1000 }; PLAY.dieu()');
  g.run("$('dvFly').onclick({ isTrusted: true })");
  assert.equal(state(g).played, 1);
  assert.ok(state(g).live.dieu.done);
});
