// Sam Loc: luat bo bai, bao Sam, chip vao ra mot lan, may khong nhin bai nguoi khac, mo phong ti le thu ve
const test = require('node:test'), assert = require('node:assert');
const { load } = require('./load.js'), { nap } = require('../maychoi.js'), { soi } = require('../soi.js');
const g = load('g/tienlen.js', 'g/samloc.js'), J = c => JSON.parse(g.run(`JSON.stringify((${c}) ?? null)`));
// la(bac, chat): bac 3..14, 2 la heo
const la = (bac, chat = 0) => (bac === 2 ? 12 : bac - 3) * 4 + chat;
const ds = c => JSON.stringify(c);
const beats = (a, b) => J(`smBeats(smType(${ds(a)}), smType(${ds(b)}))`);

test('bộ bài: không xét chất, không đôi thông, tứ quý chặt heo', () => {
  assert.equal(beats([la(9, 3)], [la(9, 0)]), false); assert.equal(beats([la(10)], [la(9, 3)]), true);
  assert.equal(beats([la(5, 2), la(5, 3)], [la(5, 0), la(5, 1)]), false);
  assert.equal(beats([la(4), la(5), la(6, 3)], [la(3), la(4), la(5)]), true);
  assert.equal(J(`smType(${ds([3, 3, 4, 4, 5, 5].map((r, i) => la(r, i % 2)))})`), null);
  const quy = [0, 1, 2, 3].map(s => la(7, s));
  assert.ok(beats(quy, [la(2)])); assert.ok(beats(quy, [la(2), la(2, 1)])); assert.ok(!beats(quy, [la(14)]));
  assert.ok(beats([0, 1, 2, 3].map(s => la(8, s)), quy));
  // doi thong trong cach chia cua may duoc tach thanh doi
  assert.ok(J(`smGroups(${ds([3, 3, 4, 4, 5, 5].map((r, i) => la(r, i % 2)))})`).every(x => J(`smType(${ds(x)})`)));
});

test('tới trắng: tứ quý heo, sảnh mười lá, năm đôi', () => {
  const w = h => J(`smWhite(${ds(h)})`);
  assert.equal(w([0, 1, 2, 3].map(s => la(2, s)).concat(3, 4, 5, 6, 20, 30)), 'Tứ quý heo');
  assert.equal(w([3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(r => la(r))), 'Sảnh mười lá');
  assert.equal(w([3, 5, 7, 9, 11].flatMap(r => [la(r), la(r, 1)])), 'Năm đôi');
  assert.equal(w([3, 4, 5, 6, 7, 8, 9, 10, 11, 13].map(r => la(r))), null);
});

// Van dung san: ghe 0 co 3..9 va A, A, 2; cac ghe khac tuy truyen
const van = `(hands, them) => Object.assign({ bet: 100, hands, turn: 0, table: null, by: -1, prev: null, passed: [false, false, false, false], sam: null, hoi: true, done: false }, them)`;

test('báo Sâm: bị chặn thì ván kết thúc ngay, trọn lọt nhận x4,75', () => {
  const tay = [[la(14), la(14, 1), la(3)], [la(2), la(4)], [la(5), la(6)], [la(7), la(8)]];
  g.run(`var v = (${van})(${ds(tay)}); smBao(v, true)`);
  assert.equal(g.run('v.sam'), 0); assert.ok(g.run(`smApply(v, 0, [${la(14)}, ${la(14, 1)}])`)); g.run('smApply(v, 1, null); smApply(v, 2, null); smApply(v, 3, null)');
  g.run(`smApply(v, 0, [${la(3)}])`);
  assert.deepEqual(J('[v.done, v.win, v.chan ?? false, smTra(v)]'), [true, 0, false, 475]);
  g.run(`v = (${van})(${ds(tay)}); smBao(v, true); smApply(v, 0, [${la(3)}]); smApply(v, 1, [${la(4)}])`);
  assert.deepEqual(J('[v.done, v.win, v.chan, smTra(v)]'), [true, 1, true, 0]);
  // May bao Sam, nguoi choi chan duoc thi an nhu thang thuong
  g.run(`v = (${van})(${ds(tay)}, { sam: 2, turn: 2, hoi: false }); smApply(v, 2, [${la(5)}]); smApply(v, 3, null); smApply(v, 0, [${la(14)}])`);
  assert.deepEqual(J('[v.done, v.win, v.chan, smTra(v)]'), [true, 0, true, 380]);
});

test('chưa trả lời báo Sâm thì không ai đánh được; trả lời một lần', () => {
  g.run(`v = smNew(100, 1, deck().map(tlCode)); while (v.done) v = smNew(100, 1, deck().map(tlCode))`);
  assert.equal(g.run('v.hoi && smApply(v, v.turn, v.hands[v.turn].slice(0, 1))'), null);
  assert.equal(g.run('smBao(v, false)'), true); assert.equal(g.run('smBao(v, true)'), false); assert.notEqual(g.run('v.sam'), 0);
});

test('máy chỉ nhìn bài mình: đổi bài người khác không đổi nước đi', () => {
  const sai = J(`(() => { let sai = 0, n = 0;
    for (let t = 0; t < 300; t++) { const a = smNew(100, rnd(4), deck().map(tlCode)); if (a.done) continue; smBao(a, false);
      while (!a.done) { const p = a.turn, b = structuredClone(a), an = [0, 1, 2, 3].filter(q => q !== p).flatMap(q => b.hands[q]).reverse();
        for (const q of [0, 1, 2, 3]) if (q !== p) b.hands[q] = an.splice(0, b.hands[q].length);
        const x = smBot(smView(a, p)), y = smBot(smView(b, p)); n++; if (String(x) !== String(y)) sai++; if (!smApply(a, p, x)) return 'nuoc loi'; } }
    return [sai, n > 1000]; })()`);
  assert.deepEqual(sai, [0, true]);
});

const moi = "w = { chip: 1e9, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100; const ds = [], goc = settle; settle = (i, b, t) => { ds.push([i, b, t]); goc(i, b, t); };";

test('thu một lần lúc chia, trả một lần khi xong; tải lại giữa lúc hỏi vẫn giữ ván; soi im', () => {
  const run = nap(); run(moi);
  const R = c => JSON.parse(run(`JSON.stringify(${c})`)), vi = () => ({ spins: 0, spun: '', free: 0, paid: 0, ...R('w') });
  run("PLAY.samloc(); do { w.chip = 1e9; delete w.live.samloc; ds.length = 0; w.log = []; w.played = 0; w.prog = {}; $('tl-deal').onclick(); } while (w.live.samloc.done)");
  assert.equal(run('w.chip'), 1e9 - 100); assert.equal(run('ds.length'), 0);
  const a = vi();
  run('w = JSON.parse(JSON.stringify(w)); PLAY.samloc()');
  assert.deepEqual(R('w.live.samloc'), a.live.samloc);
  run("$('tl-deal').onclick?.()"); assert.equal(run('w.chip'), 1e9 - 100, 'ván dở không chia ván mới');
  run('MAY.CHOI.samloc(); tlSettle(w.live.samloc); tlSettle(w.live.samloc)');
  assert.equal(run('w.live.samloc.done'), true); assert.equal(run('ds.length'), 1); assert.equal(run('w.chip'), 1e9 - 100 + run('smTra(w.live.samloc)'));
  assert.deepEqual(soi(a, vi()), []);
});

test('soi: hàng nghìn ván thật im, đổi người báo Sâm hay khai thắng thì ghi', () => {
  const run = nap(); run(moi);
  const vi = () => ({ spins: 0, spun: '', free: 0, paid: 0, ...JSON.parse(run('JSON.stringify(w)')) });
  run('MAY.CHOI.samloc()');
  for (let i = 0; i < 400; i++) { const a = vi(); run('MAY.CHOI.samloc()'); assert.deepEqual(soi(a, vi()), []); }
  run('do { w.live = {}; PLAY.samloc(); $("tl-deal").onclick(); } while (w.live.samloc.done); $("sm-khong").onclick()');
  const a = vi(), b = vi(); b.live.samloc.sam = 0; assert.ok(soi(a, b).some(x => x.ma === 'van_do'));
  assert.ok(run('ds.every(x => x[1] === 100 && [0, 380, 475].includes(x[2]))'));
});

// Mo phong: nguoi choi (ghe 0) choi theo mot chien thuat, ba may choi nhu that. Tra ve ti le thu ve.
// Gieo so co dinh de test khong chap chon; so o quy mo lon ghi trong docs/cloud/hang-cho.md
const run = nap();
run(`var hat = 7; rnd = n => (hat = hat * 48271 % 2147483647) % n;
  var big = m => Math.max(...m);
  var choi = (N, bao, di) => { let t = 0; for (let i = 0; i < N; i++) { const g = smNew(100, rnd(4), deck().map(tlCode)); if (!g.done) smBao(g, bao(g.hands[0]));
    while (!g.done) if (!smApply(g, g.turn, g.turn ? smBot(smView(g, g.turn)) : di(smView(g, 0)))) throw new Error('nuoc loi'); t += smTra(g) / 100; } return t / N; };
  var nhuMay = h => smChac(h) >= SM_NGUONG;`);
const N = 8000;

test('đánh như máy thu về khoảng 95%', () => {
  const x = run(`choi(${N}, nhuMay, smBot)`);
  assert.ok(x > .91 && x < .99, String(x));
});

test('cách chơi dễ không ăn quá 100%', () => {
  for (const [ten, bao, di] of [
    ['không bao giờ báo', 'h => false', 'smBot'],
    ['bao giờ cũng báo', 'h => true', 'smBot'],
    ['báo khi khá chắc', 'h => smChac(h) >= .3', 'smBot'],
    ['chặn nhỏ nhất', 'nhuMay', 'v => v.sam === 0 || !v.table ? smBot(v) : smLegal(v.hand, v.table).sort((a, b) => big(a) - big(b))[0] || null'],
    ['chặn to nhất', 'nhuMay', 'v => v.sam === 0 || !v.table ? smBot(v) : smLegal(v.hand, v.table).sort((a, b) => big(b) - big(a))[0] || null'],
    ['hay bỏ lượt', 'nhuMay', 'v => v.sam != null || !v.table ? smBot(v) : tlBot(v, smLegal(v.hand, v.table))'],
  ]) { const x = run(`choi(${N}, ${bao}, ${di})`); assert.ok(x < 1.01, `${ten}: ${x}`); }
});

// Chien thuat khon hon cho bao Sam: thu moi cach chia bai thanh bo, moi bo bi chan bao nhieu lan tren cac bo bai doi thu rut thu
test('báo Sâm khôn (rút thử bài đối thủ) vẫn dưới 100%', () => {
  run(`var chan = (h, b) => { const c = Array(13).fill(0); h.forEach(x => c[tlRank(x)]++); const r = tlRank(b.top);
      if (b.t === 'sanh') { let d = 0; for (let t = 0; t < 12; t++) { d = c[t] ? d + 1 : 0; if (d >= b.n && t > r) return true; } return false; }
      for (let t = r + 1; t < 13; t++) if (c[t] >= b.n) return true;
      return r === 12 && b.n <= 2 && c.includes(4); };
    var chia = hand => { if (!hand.length) return [[]]; const [a] = hand, out = [], seen = new Set();
      for (const m of tlMoves(hand)) { if (!m.includes(a) || !smType(m)) continue; const key = m.map(tlRank).join(); if (seen.has(key)) continue; seen.add(key);
        for (const rest of chia(hand.filter(c => !m.includes(c)))) out.push([m, ...rest]); } return out; };
    var khon = (hand, M) => { const rest = deck().map(tlCode).filter(c => !hand.includes(c)), mau = [];
      for (let n = 0; n < M; n++) { for (let i = rest.length - 1; i > 0; i--) { const j = rnd(i + 1); [rest[i], rest[j]] = [rest[j], rest[i]]; } mau.push([0, 1, 2].map(i => rest.slice(i * 10, i * 10 + 10))); }
      const memo = new Map(), bi = m => { const k = String(m); if (!memo.has(k)) { const b = smType(m); memo.set(k, mau.map(o => o.some(h => chan(h, b)))); } return memo.get(k); };
      let P = 0, plan = null;
      for (const c of chia(hand)) { if (c.length > 6) continue; const s = c.map(bi);
        for (let cuoi = 0; cuoi < c.length; cuoi++) { let ok = 0; for (let n = 0; n < M; n++) if (s.every((x, i) => i === cuoi || !x[n])) ok++; if (ok / M > P) { P = ok / M; plan = [...c.filter((x, i) => i !== cuoi), c[cuoi]]; } } }
      return { P, plan }; };`);
  // Bao khi kha nang tron lot >= .375 (nguong loi nhat khi quet 160.000 van); ra dung theo cach chia tim duoc
  const x = run(`(() => { let k; return choi(${N}, h => (k = khon(h, 100)).P >= .375, v => v.sam === 0 ? k.plan.find(m => m.every(c => v.hand.includes(c))) : smBot(v)); })()`);
  assert.ok(x < 1.01, String(x));
});
