const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const g = load('g/ban.js');
const j = code => JSON.parse(g.run(`JSON.stringify(${code})`));
const near = (a, b, eps) => assert.ok(Math.abs(a - b) <= eps, `${a} khác ${b}`);

const RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

test('roulette: đủ 37 số, đúng thứ tự châu Âu và màu', () => {
  assert.deepEqual(j('BN_WHEEL'), [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]);
  assert.equal(new Set(j('BN_WHEEL')).size, 37);
  for (let n = 0; n <= 36; n++) assert.equal(g.run(`bnColor(${n})`), !n ? 'xanh' : RED.includes(n) ? 'đỏ' : 'đen', String(n));
  // Trên bánh xe đỏ đen xen kẽ
  const c = j('BN_WHEEL.slice(1).map(bnColor)');
  c.forEach((x, i) => i && assert.notEqual(x, c[i - 1]));
});

test('roulette: trả đúng mọi loại cửa, RTP chính xác 36/37', () => {
  const rule = {
    low: [2, n => n >= 1 && n <= 18], high: [2, n => n >= 19], even: [2, n => n && n % 2 === 0], odd: [2, n => n % 2 === 1],
    red: [2, n => RED.includes(n)], black: [2, n => n && !RED.includes(n)],
    d1: [3, n => n >= 1 && n <= 12], d2: [3, n => n >= 13 && n <= 24], d3: [3, n => n >= 25],
    c1: [3, n => n && n % 3 === 1], c2: [3, n => n && n % 3 === 2], c3: [3, n => n && n % 3 === 0],
  };
  for (let i = 0; i <= 36; i++) rule['n' + i] = [36, n => n === i];
  assert.equal(Object.keys(rule).length, 49);
  assert.deepEqual(j('Object.keys(BN_OUT).sort()'), Object.keys(rule).filter(k => k[0] !== 'n').sort());
  for (const [k, [m, hit]] of Object.entries(rule)) {
    let sum = 0;
    for (let n = 0; n <= 36; n++) { const got = g.run(`bnRouMul('${k}', ${n})`); assert.equal(got, hit(n) ? m : 0, `${k} ${n}`); sum += got; }
    assert.equal(sum, 36, k);
  }
});

// Bảng rút của nhà Cái viết độc lập: hàng là điểm Cái 0-7, cột là lá thứ ba của Con 0-9
const TABLEAU = ['DDDDDDDDDD', 'DDDDDDDDDD', 'DDDDDDDDDD', 'DDDDDDDDSD', 'SSDDDDDDSS', 'SSSSDDDDSS', 'SSSSSSDDSS', 'SSSSSSSSSS'];
test('baccarat: mọi trường hợp rút lá thứ ba', () => {
  g.ctx.TABLEAU = TABLEAU;
  const bad = g.run(`(() => {
    const card = v => [v === 0 ? 10 : v === 1 ? 14 : v, 0];
    let bad = 0, n = 0;
    for (let code = 0; code < 1e6; code++) {
      const v = String(code).padStart(6, '0').split('').map(Number), [p1, b1, p2, b2] = v;
      const ps = (p1 + p2) % 10, bs = (b1 + b2) % 10, natural = ps >= 8 || bs >= 8, pd = !natural && ps <= 5;
      const bd = !natural && (pd ? bs <= 7 && TABLEAU[bs][v[4]] === 'D' : bs <= 5);
      let i = 0; const r = bnBacPlay(() => card(v[i++]));
      const pe = (ps + (pd ? v[4] : 0)) % 10, be = (bs + (bd ? v[pd ? 5 : 4] : 0)) % 10;
      if (r.p.length !== 2 + pd || r.b.length !== 2 + bd || r.ps !== pe || r.bs !== be || r.win !== (pe > be ? 'p' : be > pe ? 'b' : 't')) bad++;
    }
    return bad; })()`);
  assert.equal(bad, 0);
});

test('baccarat: trả thưởng, Cái làm tròn xuống, hòa thì hoàn', () => {
  assert.deepEqual(j(`['p','b','t'].map(x => bnBacBack({ p: 10, b: 10, t: 10 }, x))`), [20, 19, 110]);
  assert.deepEqual(j(`[10, 20, 50, 100, 500, 510].map(v => bnBacBack({ b: v }, 'b'))`), [19, 39, 97, 195, 975, 994]);
});

test('giày 8 bộ: 416 lá, rút không trùng vị trí', () => {
  assert.equal(j('BN_SHOE').length, 416);
  g.run('bnShoe(6)');
  const count = j('BN_SHOE.reduce((o, c) => (o[c.join()] = (o[c.join()] || 0) + 1, o), {})');
  assert.equal(Object.keys(count).length, 52);
  assert.ok(Object.values(count).every(x => x === 8));
});

test('baccarat: RTP mô phỏng 3 triệu ván gần số chuẩn', () => {
  const r = j(`(() => {
    let s = 12345; const r = n => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n); };
    const N = 3e6, sum = [0, 0, 0];
    for (let k = 0; k < N; k++) {
      let i = 0; const c = bnShoe(6, r), x = bnBacPlay(() => c[i++]).win;
      sum[0] += bnBacBack({ p: 100 }, x); sum[1] += bnBacBack({ b: 100 }, x); sum[2] += bnBacBack({ t: 100 }, x);
    }
    return sum.map(v => v / N / 100); })()`);
  near(1 - r[0], .0124, .0022);
  near(1 - r[1], .0106, .0022);
  near(1 - r[2], .1436, .006); // Hoa 8:1 theo anh mau, ngoai le trong PLAN.md
});

test('baccarat: RTP chính xác khớp số ghi trong luật', () => {
  const r = j(`(() => {
    const left = [128, 32, 32, 32, 32, 32, 32, 32, 32, 32], sum = { p: 0, b: 0, t: 0 }, v = [];
    const card = x => [x === 0 ? 10 : x === 1 ? 14 : x, 0];
    // Duyệt cây: thử lá kế tiếp cho tới khi ván không cần thêm lá
    const walk = (prob, total) => {
      let i = 0, short = false;
      const res = bnBacPlay(() => i < v.length ? card(v[i++]) : (short = true, card(0)));
      if (!short) return void (sum[res.win] += prob);
      for (let x = 0; x < 10; x++) { const c = left[x]; left[x]--; v.push(x); walk(prob * c / total, total - 1); v.pop(); left[x]++; }
    };
    walk(1, 416);
    return sum; })()`);
  near(r.p + r.b + r.t, 1, 1e-9);
  near(2 * r.p + r.t, .9876, 5e-5);
  near(1.95 * r.b + r.t, .9894, 5e-5);
  near(9 * r.t, .8564, 5e-5);
  near(1.9 * r.b + r.t, .9665, 5e-5);
});

test('rồng hổ: A nhỏ nhất, K lớn nhất, trả đúng', () => {
  assert.equal(g.run('bnLhWin([14,0],[2,1])'), 't');
  assert.equal(g.run('bnLhWin([13,0],[12,1])'), 'd');
  assert.equal(g.run('bnLhWin([7,0],[7,3])'), 'h');
  assert.deepEqual(j(`['d','t','h'].map(x => bnLhBack({ d: 10, t: 50, h: 10 }, x))`), [20, 100, 160]);
  assert.equal(g.run(`bnLhBack({ d: 15, t: 25 }, 'h')`), 7 + 12);
});

test('rồng hổ: RTP chính xác bằng liệt kê', () => {
  const r = j(`(() => { let d = 0, h = 0, t = 0, n = 0;
    for (let a = 0; a < 416; a++) for (let b = 0; b < 416; b++) if (a !== b) {
      const x = bnLhWin(BN_SHOE[a], BN_SHOE[b]); n++;
      d += bnLhBack({ d: 100 }, x); t += bnLhBack({ t: 100 }, x); h += bnLhBack({ h: 100 }, x);
    }
    return [d / n / 100, t / n / 100, h / n / 100]; })()`);
  near(r[0], 1 - 31 / 415 / 2, 1e-9);
  near(r[1], r[0], 1e-9);
  near(r[2], 13 * 31 / 415, 1e-9);
  near(r[0], .9627, 5e-5);
  near(r[2], .9711, 5e-5);
});

test('một ván: trừ và settle đúng một lần, số nguyên, nhớ cửa và lịch sử 10 ván', () => {
  for (const [id, bets] of [['roulette', { n7: 10, red: 50, d2: 10, c3: 10 }], ['baccarat', { p: 10, b: 50, t: 10 }], ['longho', { d: 10, t: 50, h: 10 }]]) {
    const total = Object.values(bets).reduce((a, b) => a + b, 0);
    for (let i = 0; i < 40; i++) {
      const before = g.run('w.chip'), played = g.run('w.played');
      g.run(`bnBets.${id} = ${JSON.stringify(bets)}`);
      const r = j(`bnRound('${id}')`);
      assert.equal(r.bet, total);
      assert.ok(Number.isInteger(r.back) && r.back >= 0, `${id} ${r.back}`);
      assert.equal(g.run('w.chip'), before - total + r.back);
      assert.equal(g.run('w.played'), played + 1);
      assert.deepEqual(j('w.log[0]'), [id, r.back - total]);
      // Cửa đã được dọn: bấm lần nữa không trừ, không trả
      assert.equal(g.run(`bnRound('${id}')`), null);
      assert.equal(g.run('w.played'), played + 1);
    }
    assert.equal(j(`w.live.${id}.hist`).length, 10);
    assert.deepEqual(j(`w.live.${id}.last`), bets);
    assert.equal(g.run(`w.live.${id}.done`), true);
  }
});

test('thiếu chip thì không mất cửa đặt, không trừ', () => {
  const chip = g.run('w.chip');
  g.run('w.chip = 5; bnBets.roulette = { red: 10 }');
  assert.equal(g.run(`bnRound('roulette')`), null);
  assert.equal(g.run('w.chip'), 5);
  assert.deepEqual(j('bnBets.roulette'), { red: 10 });
  g.run(`w.chip = ${chip}; bnBets.roulette = {}`);
});

test('vẽ được ô sảnh', () => {
  for (const id of ['roulette', 'baccarat', 'longho']) assert.ok(!/undefined|NaN/.test(g.run(`ART.${id}()`)), id);
  // Ô sảnh không có CSS ẩn nét mặt nên chỉ được vẽ một nét mặt
  assert.ok(!/bn-(joy|tear)/.test(g.run('ART.longho()')));
});

test('baccarat hiển thị: lá thứ ba nằm ngang, điểm hai lá đầu hiện trước, bên thắng và thua có lớp riêng', () => {
  const ba = g.run(`bnTay([[[2,0],.1,1],[[2,1],.7,2],[[4,0],5,5.5]], 8, 'trai', 'thang')`);
  assert.match(ba, /bn-tay bn-trai bn-thang/);
  assert.equal(ba.match(/bn-ngang/g).length, 1);
  assert.match(ba, /class="bn-truoc">4<\/i><i class="bn-sau">8</);
  assert.match(ba, /<output style="--tl:2s;--t3:5.5s">/);
  const hai = g.run(`bnTay([[[9,0],.1,1],[[13,1],.7,2]], 9, 'phai', 'thua')`);
  assert.ok(/bn-thua/.test(hai) && !/bn-ngang|bn-truoc|--t3/.test(hai));
});

test('cầu lớn Baccarat: lúc đang mở bài vẽ bỏ ván cuối, ván Hòa không lộ qua vạch trên ô ván trước', () => {
  const look = `[['p','Con','#1','Con'],['b','Cái','#2','Cái'],['t','Hòa','#3','H']]`;
  const ve = h => g.run(`bnMem('baccarat').cau = ${JSON.stringify(h)}; bnCau('baccarat', ${look})`);
  const ban = (s, lop) => s.split(`class="${lop}">`)[1].split('</b>')[0];
  const hoa = ve(['p', 'b', 't']);
  assert.equal(ban(hoa, 'bn-lon-du').match(/class="hoa"/g).length, 1);
  assert.doesNotMatch(ban(hoa, 'bn-lon-cho'), /hoa/);
  assert.equal(ban(hoa, 'bn-lon-cho').match(/<i /g).length, 2, 'ô ván trước vẫn còn');
  // đủ 18 cột: bản chờ không chứa ván cuối, bản đủ có
  const dai = Array.from({ length: 19 }, (_, i) => i % 2 ? 'b' : 'p'), day = ve(dai);
  assert.equal(ban(day, 'bn-lon-du').match(/<i /g).length, 18);
  assert.equal(ban(day, 'bn-lon-cho').match(/<i /g).length, 18);
  assert.match(ban(day, 'bn-lon-du'), /--k:#1;grid-area:1\/18/);
  assert.match(ban(day, 'bn-lon-cho'), /--k:#2;grid-area:1\/18/);
  g.run("delete bnMem('baccarat').cau");
});

test('cửa hiếm: chỉ nhận khi đặt đúng cửa đó và cả ván có lãi, không nhận khi thua hay suýt trúng', () => {
  const cua = (...a) => j(`bnHiemCua(${a.map(x => JSON.stringify(x)).join()})`);
  assert.equal(cua('baccarat', { win: 't' }, { t: 10 }, 90), 't');
  assert.equal(cua('baccarat', { win: 't' }, { p: 10 }, 0), null); // hoàn chip, không đặt Hòa
  assert.equal(cua('baccarat', { win: 'p' }, { p: 100, t: 10 }, 90), null);
  assert.equal(cua('longho', { win: 'h' }, { h: 10, d: 500 }, -130), null); // trúng Hòa mà cả ván lỗ
  assert.equal(cua('longho', { win: 'h' }, { h: 10, d: 10 }, 115), 'h');
  assert.equal(cua('roulette', 0, { n0: 10 }, 350), 'n0');
  assert.equal(cua('roulette', 17, { n17: 10, n4: 350 }, 0), null);
  for (let n = 0; n <= 36; n++) if (n !== 17) assert.equal(cua('roulette', n, { n17: 10, red: 10 }, 10), null); // kể cả ô sát bên
  assert.equal(cua('xocdia', [1, 1, 1, 1], { do4: 10 }, 140), 'do4');
  assert.equal(cua('xocdia', [0, 0, 0, 0], { trang4: 10, chan: 10 }, 149), 'trang4');
  assert.equal(cua('xocdia', [0, 0, 0, 0], { do4: 10, chan: 100 }, 80), null);
  assert.equal(cua('xocdia', [1, 1, 1, 0], { do4: 10, le: 100 }, 80), null);
  assert.equal(cua('taixiu', [6, 6, 6], { any: 10 }, 10), null);
});

test('cửa hiếm: tắt khi giảm chuyển động, hình vẽ đủ mọi kết quả', () => {
  g.run(`bnHiemDat('roulette', 5, { n5: 10 }, 350, 10)`);
  assert.equal(g.run('bnHiemCho'), null);
  assert.ok(g.run('BN_HIEM_MS') < 2000);
  const ve = [...Array.from({ length: 37 }, (_, n) => `BN_HIEM.roulette(${n})`), 'BN_HIEM.baccarat({ ps: 0, bs: 0 })', 'BN_HIEM.longho({ d: [10, 1], t: [10, 2] })', 'BN_HIEM.xocdia([1, 1, 1, 1])', 'BN_HIEM.xocdia([0, 0, 0, 0])'];
  for (const v of ve) assert.doesNotMatch(g.run(v), /undefined|NaN/, v);
});
