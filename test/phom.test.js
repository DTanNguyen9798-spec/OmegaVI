const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const g = load('g/phom.js');
// Viet bai: 'AS 10H KD' (chat S C D H)
g.run(`const C = s => s ? s.split(' ').map(t => { const r = t.slice(0, -1); return [{ A: 14, J: 11, Q: 12, K: 13 }[r] || +r, 'SCDH'.indexOf(t.slice(-1))]; }) : [];
const N = h => h.map(c => ({ 14: 'A', 11: 'J', 12: 'Q', 13: 'K' }[c[0]] || c[0]) + 'SCDH'[c[1]]).sort().join(' ');
// Ban thu: dat san bai, khong chia
const T = o => Object.assign({ bet: 10, turn: 0, phase: 'discard', stock: [], hands: [[], [], [], []], eaten: [[], [], [], []], discards: [[], [], [], []], melds: [[], [], [], []], sent: [], order: [], turns: [0, 0, 0, 0], last: null, done: false }, o);`);
const run = c => JSON.parse(g.run(`JSON.stringify((() => { ${c} })())`));

test('nhan phom: bo cung bac va day cung chat, A la nho nhat', () => {
  const n = h => run(`return pmMelds(C('${h}')).length`);
  assert.equal(n('7S 7C 7D'), 1);
  assert.equal(n('7S 7C 7D 7H'), 5);
  assert.equal(n('AS 2S 3S'), 1);
  assert.equal(n('QS KS AS'), 0, 'A khong noi sau K');
  assert.equal(n('JS QS KS'), 1);
  assert.equal(n('4S 5S 6C'), 0);
  assert.equal(n('4S 5S 6S 7S'), 3);
  assert.equal(n('8S 8C'), 0);
});

test('ghep toi uu: diem le thap nhat', () => {
  // 7S dung trong bo 7 hay day 5-6-7: phai chon day de 7C 7D thanh le it nhat
  const b = run(`const b = pmBest(C('5S 6S 7S 7C 7D 8S 9S KH 2D')); return { pts: b.pts, n: b.melds.length }`);
  assert.deepEqual(b, { pts: 7 + 7 + 13 + 2, n: 1 });
  assert.equal(run(`return pmBest(C('4S 5S 6S 4C 4D 4H 9H')).pts`), 9);
});

test('la da an bat buoc nam trong phom', () => {
  assert.equal(run(`return pmBest(C('5S 6S 7S 7C 7D'), C('7C')).pts`), 5 + 6);
  assert.equal(run(`return pmBest(C('5S 6S 9D'), C('9D'))`), null);
  // Khong duoc danh la da an, cung khong duoc pha phom chua la da an
  assert.equal(run(`const h = C('5S 6S 7S KD 2C'); return pmDiscards(h, C('7S')).map(i => N([h[i]])).join()`), 'KD,2C');
});

test('an hop le', () => {
  const eat = (h, c, e = '') => run(`return pmCanEat(C('${h}'), C('${e}'), C('${c}')[0])`);
  assert.ok(eat('5S 6S KD 9C 2H 3D JH QC 8D', '7S'));
  assert.ok(eat('9H 9D KD 5C 2H 3D JH QC 8D', '9S'));
  assert.ok(!eat('5S 6C KD 9C 2H 3D JH QC 8D', '7S'));
  // 7S da dung cho phom cu thi khong tinh hai lan
  assert.ok(!eat('5S 6S 7S 7C KD 2H JH QC 9D', '7D', '5S'), '7D chi ghep duoc khi pha day co la da an');
  const t = run(`const t = T({ turn: 1, phase: 'take', hands: [[], C('5S 6S KD'), [], []], discards: [C('7S'), [], [], []], last: { c: C('7S')[0], p: 0 } });
    const ok = pmTake(t, true); return { ok, pile: t.discards[0].length, ate: N(t.eaten[1]) }`);
  assert.deepEqual(t, { ok: true, pile: 0, ate: '7S' });
  assert.equal(run(`const t = T({ turn: 1, phase: 'take', hands: [[], C('5C 6S KD'), [], []], discards: [C('7S'), [], [], []], last: { c: C('7S')[0], p: 0 } }); return pmTake(t, true)`), false);
});

test('mom thua du it diem', () => {
  const r = run(`const t = T({ hands: [C('AS 2C'), C('KS KC'), C('QD'), C('JD')], melds: [[], [C('3S 3C 3D')], [], []], order: [0, 1, 2, 3] });
    pmScore(t); return { w: t.winner, mom: pmRank(t).map(x => x.mom) }`);
  assert.deepEqual(r, { w: 1, mom: [false, true, true, true] });
});

test('bang diem thi nguoi ha truoc thang', () => {
  const w = run(`const m = () => [C('3S 3C 3D')]; const t = T({ hands: [C('5S'), C('5C'), C('9D'), C('9H')], melds: [m(), m(), m(), m()], order: [2, 3, 1, 0] }); pmScore(t); return t.winner`);
  assert.equal(w, 1);
});

test('u: het la le thi thang ngay', () => {
  const t = run(`const t = T({ turn: 2, phase: 'take', hands: [[], [], C('AS 2S 3S 4C 4D 4H 9D 10D KC'), []], stock: C('JD') });
    pmTake(t, false); return { done: t.done, w: t.winner, u: t.u, left: t.hands[2].length, out: N(t.discards[2]), n: t.melds[2].length }`);
  assert.deepEqual(t, { done: true, w: 2, u: 2, left: 0, out: 'KC', n: 3 });
  // 10 la nguoi di dau da u ngay khi chia
  assert.ok(run(`const d = [...C('2H 3H 4H 5H 6H 7H 8H 9H 10H'), ...C('2S 3S 4S 5S 6S 7S 8S 9S 10S'), ...C('2C 3C 4C 5C 6C 7C 8C 9C 10C'), ...C('AS AC AD AH KS KC KD QS QC QD')];
    const t = pmDeal(10, 0, d); return t.done && t.u === 0`));
});

test('gui la vao phom da ha, noi day nhieu la; mom khong duoc gui', () => {
  const b = run(`const b = pmBest(C('JS JC JD 8H 9H 3C KS'), [], [C('5H 6H 7H'), C('3S 3D 3H')]); return { pts: b.pts, sent: N(b.sent.map(s => s.c)) }`);
  assert.deepEqual(b, { pts: 13, sent: '3C 8H 9H' });
  assert.equal(run(`return pmBest(C('8H KS'), [], [C('5H 6H 7H')]).pts`), 21);
  const t = run(`const t = T({ turn: 1, turns: [4, 3, 3, 3], hands: [[], C('9S 9C 9D 8H KD QC'), [], []], melds: [[C('5H 6H 7H')], [], [], []], order: [0] });
    pmDiscard(t, 4); return { table: N(t.melds[0][0]), rest: N(t.hands[1]), order: t.order }`);
  assert.deepEqual(t, { table: '5H 6H 7H 8H', rest: 'QC', order: [0, 1] });
});

test('may khong nhin bai nguoi khac', () => {
  assert.ok(run(`for (let k = 0; k < 40; k++) {
    const t = pmDeal(10, 1); if (t.done) continue;
    const a = pmBotPick(pmView(t));
    const all = [...t.hands[0], ...t.hands[2], ...t.hands[3], ...t.stock].reverse();
    [0, 2, 3].forEach(p => t.hands[p] = all.splice(0, t.hands[p].length)); t.stock = all;
    if (pmBotPick(pmView(t)) !== a) return false;
  } return true;`));
});

test('loi nhan moi trang thai deu dung duoc, ke ca khi may di dau', () => {
  assert.equal(run(`let t; do t = pmDeal(10, 2); while (t.done); return pmMessage(t, { p: 2, deal: true })`), 'Tám Nghĩa đang tính…');
  assert.ok(run(`for (let k = 0; k < 100; k++) {
    const t = pmDeal(10, k % 4); pmMessage(t, { p: t.turn, deal: true });
    while (!t.done) pmMessage(t, pmBotStep(t));
    pmMessage(t);
  } return true;`));
});

test('tien ban: nhat an 4 phan tru 5% phe', () => {
  assert.deepEqual(run(`return [10, 50, 100, 500].map(pmPrize)`), [38, 190, 380, 1900]);
});

test('2000 van bon may: chay het, dung mot nguoi nhat, du 52 la', () => {
  const r = run(`const st = { u: 0, mom: 0, eat: 0, sent: 0, bad: [] };
    for (let k = 0; k < 2000; k++) {
      const t = pmDeal(10, k % 4); let steps = 0;
      const check = () => {
        const all = [...t.stock, ...t.hands.flat(), ...t.discards.flat(), ...t.melds.flat(2)];
        if (all.length !== 52 || new Set(all.map(pmKey)).size !== 52) st.bad.push('bai ' + k);
      };
      check();
      while (!t.done && steps++ < 60) { const a = pmBotStep(t); if (a.type === 'eat') st.eat++; check(); }
      if (!t.done || ![0, 1, 2, 3].includes(t.winner)) st.bad.push('ket ' + k);
      if (pmRank(t)[0].p !== t.winner) st.bad.push('hang ' + k);
      t.melds.forEach((m, p) => {
        const keys = new Set(m.flat().map(pmKey));
        if ((t.order.includes(p) || t.u === p) && t.eaten[p].some(c => !keys.has(pmKey(c)))) st.bad.push('an ' + k);
        if (m.some(x => x.length < 3 || !(x.every(c => c[0] === x[0][0]) || (x.every(c => c[1] === x[0][1]) && Math.max(...x.map(pmV)) - Math.min(...x.map(pmV)) === x.length - 1)))) st.bad.push('phom ' + k);
      });
      if (t.u !== undefined) st.u++; else st.mom += t.melds.filter(m => !m.length).length;
      st.sent += t.sent.length;
    }
    return st;`);
  assert.deepEqual(r.bad.slice(0, 5), []);
  console.log('thong ke 2000 van:', JSON.stringify({ u: r.u, mom: r.mom, an: r.eat, gui: r.sent }));
  assert.ok(r.eat > 0 && r.sent > 0);
});

test('bo bai moi: la, lung va lung luc lat deu khong con la SVG cu', () => {
  const b = load('g/ban.js', 'g/phom.js');
  const [k, bay, lung, du] = JSON.parse(b.run(`JSON.stringify([pmLa([13, 3]), pmLa([7, 0]), pmLa(null), deck().every(c => pmLa(c).includes('class="bn-la pc"') && pmLa(c).includes('aria-label="' + pmName(c) + '"'))])`));
  assert.match(k, /kdo\.webp/);
  assert.doesNotMatch(bay, /<image/, 'la so khong tai anh, ve lai nhe');
  assert.match(lung, /class="pc".*lung\.webp/);
  assert.ok(du);
  // hdLat (mini.js) dat lung cu; pmLat phai thay bang lung moi
  assert.ok(b.run(`(() => { const l = { innerHTML: cardSvg(null) }; pmLat({ querySelector: s => s === '.hd-lung' ? l : null }); return l.innerHTML === pmLa(null); })()`));
});
