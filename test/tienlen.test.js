const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const g = load('g/tienlen.js', 'g/phom.js');
// La viet tat: "3s 10h 2c" (s bich, c chuon, d ro, h co)
g.run(`const P = s => s.split(' ').map(x => tlCode([{ J: 11, Q: 12, K: 13, A: 14 }[x.slice(0, -1)] || +x.slice(0, -1), 'scdh'.indexOf(x.slice(-1))]));
  const T = s => tlType(P(s)), B = (a, b) => tlBeats(T(a), T(b));`);
const yes = c => assert.equal(g.run(c), true, c), no = c => assert.equal(g.run(c), false, c);
const is = (c, v) => assert.equal(g.run(c), v, c);

test('nhan dang bo', () => {
  const t = s => g.run(`T('${s}')?.t ?? null`);
  for (const [s, want] of [['3s', 'rac'], ['5s 5h', 'doi'], ['2s 2c 2d', 'ba'], ['9s 9c 9d 9h', 'quy'], ['3s 4c 5d', 'sanh'], ['Qs Kc Ad', 'sanh'],
    ['3s 3c 4s 4c 5s 5c', 'thong'], ['Ks As 2s', null], ['As Ac 2s 2c', null], ['Qs Qc Ks Kc As Ac 2s 2c', null], ['3s 4s', null], ['3s 3c 4s 4c', null], ['3s 4s 6s', null]])
    assert.equal(t(s), want, s);
});
test('so bai theo bac roi chat', () => {
  yes(`B('3c', '3s')`); yes(`B('3h', '3d')`); yes(`B('4s', '3h')`); yes(`B('2s', 'Ah')`);
  yes(`B('7s 7h', '7c 7d')`); no(`B('7c 7d', '7s 7h')`); yes(`B('4s 5s 6h', '4c 5c 6d')`); yes(`B('5s 6s 7s', '4h 5h 6h')`);
  no(`B('4s 5s 6s 7s', '3c 4c 5c')`); no(`B('8s 8c', '3h')`); no(`B('3s 4c 5d', 'Ah')`);
});
test('chat heo va chat chong', () => {
  const t3 = '3s 3c 4s 4c 5s 5c', t4 = '3s 3c 4s 4c 5s 5c 6s 6c', q = '7s 7c 7d 7h', q2 = '8s 8c 8d 8h';
  yes(`B('${t3}', '2h')`); no(`B('${t3}', '2s 2c')`); no(`B('${t3}', 'Ah')`); no(`B('${t3}', '${q}')`);
  yes(`B('${q}', '2h')`); yes(`B('${q}', '2d 2h')`); no(`B('${q}', 'Ks Kh')`); no(`B('${q}', '2s 2c 2d')`);
  yes(`B('${t4}', '2h')`); yes(`B('${t4}', '2d 2h')`); yes(`B('${t4}', '${q2}')`); no(`B('${q2}', '${t4}')`);
  yes(`B('${q2}', '${q}')`); no(`B('${q}', '${q2}')`);
});
test('van dau phai co 3 bich, van sau nguoi thang di truoc', () => {
  g.run(`var v = tlNew(10, null, [...Array(52).keys()].map(i => (i * 13 + Math.floor(i / 4)) % 52))`);
  g.run(`v = tlNew(10, null, deck().map(tlCode)); while (v.done) v = tlNew(10, null, deck().map(tlCode))`);
  yes(`v.hands[v.turn].includes(0) && v.must`);
  yes(`tlLegal(v.hands[v.turn], null, true).every(m => m.includes(0))`);
  is(`tlApply(v, v.turn, [v.hands[v.turn][12]])`, null);
  is(`tlApply(v, v.turn, null)`, null);
  yes(`!!tlApply(v, v.turn, [0]) && !v.must`);
  yes(`(() => { const u = tlNew(10, 2, deck().map(tlCode)); return u.done || (u.turn === 2 && !u.must); })()`);
});
test('bo luot la het vong, ca ba bo thi nguoi danh cuoi di tiep', () => {
  g.run(`var u = tlNew(10, 0, [...P('3s 4s 6s 8s 10s Qs As 3c 4c 6c 8c 10c Kd'), ...P('5s 7s 9s Js Ks 2s 5c 7c 9c Jc Kc Ac 3d'), ...P('4d 5d 6d 8d 9d 10d Qd Qc Ad 3h 4h 6h 8h'), ...P('7d Jd 2d 5h 7h 9h 10h Jh Qh Kh Ah 2h 2c')])`);
  yes(`!u.done && !!tlApply(u, 0, P('3s')) && !!tlApply(u, 1, null) && !!tlApply(u, 2, P('4d')) && !!tlApply(u, 3, P('7d'))`);
  yes(`u.turn === 0 && !!tlApply(u, 0, null) && u.turn === 2`);
  yes(`!!tlApply(u, 2, null) && u.turn === 3 && u.table === null && u.passed.every(x => !x)`);
});
test('toi trang', () => {
  const w = s => g.run(`tlWhite(P('${s}'))`);
  assert.equal(w('2s 2c 2d 2h 3s 4s 6s 8s 10s Qs As 3c 4c'), 'Tứ quý heo');
  assert.equal(w('3s 4s 5s 6s 7s 8s 9s 10s Js Qs Ks As 3c'), 'Sảnh rồng');
  assert.equal(w('3s 3c 5s 5c 7s 7c 9s 9c Js Jc Ks Kc As'), 'Sáu đôi');
  assert.equal(w('3s 3c 5s 5c 7s 7c 9s 9c Js Jc Ks Qc As'), null);
  // Ghe 1 toi trang: thang ngay, khong ai phai danh
  g.run(`var z = tlNew(10, 0, [...P('3s 4s 6s 8s 10s Qs As 3c 4c 6c 8c 10c Kd'), ...P('5s 5c 7s 7c 9s 9c Js Jc Ks Kc 2s 2c 3d'), ...P('4d 5d 6d 8d 9d 10d Qd Qc Ad 3h 4h 6h 8h'), ...P('7d Jd 2d 5h 7h 9h 10h Jh Qh Kh Ah 2h Ac')])`);
  yes(`z.done && z.win === 1`);
});
test('sinh nuoc hop le', () => {
  yes(`Array.from({ length: 300 }, () => tlNew(10, 0, deck().map(tlCode))).every(v => {
    const h = v.hands[0], all = tlMoves(h);
    if (!all.every(m => tlType(m) && m.every(c => h.includes(c)) && new Set(m).size === m.length)) return false;
    const t = v.hands[1].slice(0, 1);
    return tlLegal(h, t, false).every(m => tlBeats(tlType(m), tlType(t))) && h.every(c => tlLegal(h, t, false).some(m => m.length === 1 && m[0] === c) === (c > t[0]));
  })`);
  is(`tlMoves(P('3s 4c 5d 5h')).filter(m => m.length === 3).length`, 2);
});
test('xep bo giu du la', () => yes(`Array.from({ length: 300 }, () => deck().map(tlCode).slice(0, 13)).every(h => {
  const p = tlPlan(h); return p.every(x => tlType(x)) && tlSort(p.flat()).join() === tlSort(h).join(); })`));
test('may giu heo, khong pha bo khi chua gap', () => {
  is(`tlBot({ hand: P('4s 4c 9d 2h'), table: P('5s'), must: false, left: [10, 4 + 6, 10, 10], me: 1 }).join()`, g.run(`P('9d').join()`));
  is(`tlBot({ hand: P('3s 4s 6c 8d 10h Qs 2h'), table: P('Js'), must: false, left: [10, 7, 10, 10], me: 1 }).join()`, g.run(`P('Qs').join()`));
  is(`tlBot({ hand: P('3s 4c 5d 6h 8s 9c'), table: null, must: false, left: [10, 6, 10, 10], me: 1 }).length`, 4);
  is(`tlBot({ hand: P('7s 7c 7d 7h 9s 9c 3d'), table: P('2h'), must: false, left: [5, 7, 10, 10], me: 1 }).length`, 4);
});
test('2000 van bon may: luon co mot nguoi nhat, khong mat hay nhan la', () => {
  const r = g.run(`(() => {
    let lead = null, white = 0, chop = 0; const wins = [0, 0, 0, 0];
    for (let n = 0; n < 2000; n++) {
      const v = tlNew(10, lead, deck().map(tlCode)), out = [];
      let turns = 0;
      while (!v.done) {
        const p = v.turn, m = tlBot(tlView(v, p));
        const e = tlApply(v, p, m);
        if (!e) return 'nuoc sai o van ' + n;
        if (m) out.push(...m);
        if (e.chop) chop++;
        if (++turns > 400) return 'khong ket thuc ' + n;
        const all = [...out, ...v.hands.flat()];
        if (all.length !== 52 || new Set(all).size !== 52) return 'sai la o van ' + n;
      }
      if (v.white) white++;
      else if (v.hands.filter(h => !h.length).length !== 1 || v.hands[v.win].length) return 'sai nguoi nhat ' + n;
      wins[v.win]++; lead = v.win;
    }
    return { wins, white, chop };
  })()`);
  assert.equal(typeof r, 'object', String(r));
  assert.equal(r.wins.reduce((a, b) => a + b), 2000);
});
test('chot chip dung mot lan, ghe 0 nhan dung tien', () => {
  is(`tlPrize(10)`, 38); is(`tlPrize(50)`, 190); is(`tlPrize(500)`, 1900);
  const r = g.run(`(() => {
    const bad = [];
    for (let n = 0; n < 100; n++) {
      const chip = w.chip, played = w.played;
      tlDeal();
      const v = w.live.tienlen;
      while (!v.done) tlAct(v.turn, tlBot(tlView(v, v.turn)));
      tlAct(v.turn, null); tlSettle(v); PLAY.tienlen();
      if (w.played !== played + 1 || w.chip !== chip - stake + (v.win === 0 ? tlPrize(stake) : 0)) bad.push(n);
    }
    return bad.length;
  })()`);
  assert.equal(r, 0);
});
test('la bai tu ve va chong bai up dung so la', () => {
  yes(`[...Array(52).keys()].every(c => tlCard(c).includes('aria-label="' + tlName(c) + '"') && tlCard(c).includes('class="pc'))`);
  yes(`tlCard(null).includes('Bài úp') && tlCard(0) !== tlCard(null)`);
  g.run(`var y = tlNew(10, 1, deck().map(tlCode))`);
  yes(`[1, 2, 3].every(p => (tlSeat(y, p).match(/<i style="--i:/g) || []).length === y.hands[p].length && tlSeat(y, p).includes(tlWho(p)))`);
});
test('bang ket van: nhat dung dau, lat dung la con lai cua tung nha', () => {
  g.run(`var k = tlNew(10, 0, deck().map(tlCode)); Object.assign(k, { done: true, white: null, win: 2, table: [51], hands: [[0, 1, 2], [3], [], [4, 5]] })`);
  const li = g.run('tlKet(k)').split('<li').slice(1);
  assert.equal(li.length, 4);
  assert.ok(li[0].includes('tl-nhat') && li[0].includes(g.run('tlWho(2)')) && li[0].includes(g.run('tlName(51)')));
  assert.deepEqual(li.map(x => (x.match(/<svg /g) || []).length), [1, 3, 1, 2]);
  assert.deepEqual(li.slice(1).map(x => x.match(/<em>(.*?)<\/em>/)[1]), ['3 lá', '1 lá', '2 lá']);
});
