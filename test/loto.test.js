const test = require('node:test'), assert = require('node:assert');
const { load } = require('./load.js'), { nap } = require('../maychoi.js');
const g = load('g/loto.js'), J = c => JSON.parse(g.run(`JSON.stringify(${c})`));
const C = (n, k) => { if (k < 0 || k > n) return 0n; let r = 1n; for (let i = 1n; i <= BigInt(k); i++) r = r * (BigInt(n) - BigInt(k) + i) / i; return r; };
const hat = 'const hat = s => { let x = s; return n => { x = (x + 0x6D2B79F5) >>> 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) % n; }; };';
g.run(hat);

test('tỉ lệ trả tính chính xác bằng tổ hợp: 96,39%', () => {
  // So cach chon 60 bi (khong ke thu tu) ma co hang du trong k bi dau, tren tong so cach: bao ham - loai tru tren 3 hang
  const p = k => [1, 2, 3].reduce((s, j) => s + (j === 2 ? -1 : 1) * Number([1, 3, 3, 1][j] * 1) * Number(C(90 - 5 * j, k - 5 * j) * 10n ** 15n / C(90, k)) / 1e15, 0);
  const bac = J('LO_BAC'), rtp = bac.reduce((s, [k, he], i) => s + (p(k) - (i ? p(bac[i - 1][0]) : 0)) * he, 0);
  for (const [k] of bac) assert.ok(Math.abs(g.run(`loP(${k})`) - p(k)) < 1e-9, String(k));
  assert.ok(Math.abs(g.run('loRtp()') - rtp) < 1e-9);
  assert.equal((rtp * 100).toFixed(2), '96.39');
});
test('tờ: 3 hàng, mỗi hàng 5 số ở 5 cột khác nhau, 15 số không trùng', () => {
  assert.equal(g.run(`(() => { const r = hat(1); for (let i = 0; i < 5000; i++) { const t = loTaoTo(r); if (!loHopTo(t) || t.some(h => new Set(h.map(loCot)).size !== 5)) return JSON.stringify(t); } return 'ok'; })()`), 'ok');
  for (const xau of ['null', '[]', '[[1,2,3,4,5],[6,7,8,9,10]]', '[[1,2,3,4,5],[6,7,8,9,10],[11,12,13,14,14]]', '[[1,2,3,4,5],[6,7,8,9,10],[11,12,13,14,91]]', '[[1,2,3,4,5],[6,7,8,9,10],[11,12,13,14,"15"]]', '[[1,2,3,4],[5,6,7,8,9],[11,12,13,14,15]]']) assert.equal(g.run(`loHopTo(${xau})`), false, xau);
});
test('rút 60 bi không lặp; kinh tính đúng bi thứ mấy; mô phỏng khớp xác suất', () => {
  const to = '[[1,12,23,34,45],[2,13,24,35,46],[3,14,25,36,47]]', khac = '[5,6,7,8,9,15,16,17,18,19]';
  assert.deepEqual(J(`loXet(${to}, [${khac.slice(1, -1)}, 2, 13, 24, 35, 46, 1, 12, 23, 34, 45])`), { k: 15, hang: 1, he: 100 });
  assert.deepEqual(J(`loXet(${to}, [1,12,23,34,2,13,24,35,3,14,25,36])`), { k: 0, hang: -1, he: 0 });
  assert.equal(g.run(`(() => { const r = hat(9); for (let i = 0; i < 2000; i++) { const b = loRut(r); if (b.length !== 60 || new Set(b).size !== 60 || b.some(n => n < 1 || n > 90)) return 'sai'; } return 'ok'; })()`), 'ok');
  const n = 2e5, co = g.run(`(() => { const r = hat(77); let co = 0; for (let i = 0; i < ${n}; i++) if (loXet(${to}, loRut(r)).k) co++; return co; })()`);
  assert.ok(Math.abs(co / n - g.run('loP(60)')) < .006, String(co / n));
});
test('bấm Dò số: trừ mức đặt, trả đúng hệ số một lần; thiếu chip thì không chơi', () => {
  assert.equal(g.run(`(() => { w.chip = 1e6; w.log = []; w.played = 0; stake = 100; for (let i = 0; i < 300; i++) { PLAY.loto(); const c = w.chip; $('loDo').onclick = null; const bi = loRut(), back = loXet(loTo, bi).he * 100; if (!pay(100)) return 'pay'; settle('loto', 100, back); loDien(bi, loTo, 100, back); if (w.chip !== c - 100 + back) return 'chip'; } return w.played; })()`), 300);
});
test('quản trị đổi mức trả: tổng trả vẫn sát mức đặt, bỏ đặt thì về mặc định', () => {
  const t = load('g/tile.js', 'g/loto.js'), goc = t.run('loRtp()');
  for (let p = 85; p <= 99; p += .5) { t.run(`TILE.ap({ loto: ${p} })`); assert.ok(Math.abs(t.run('loRtp()') * 100 - p) < .5, String(p)); }
  t.run('TILE.ap({})'); assert.equal(t.run('loRtp()'), goc);
});
test('bấm nút thật: chip trừ và trả một lần; đang kêu số thì khóa, số dư chưa lộ thưởng; đóng giữa chừng chip vẫn đúng', () => {
  const r = JSON.parse(nap()(`JSON.stringify((() => {
    w = { chip: 1e6, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100; PLAY.loto(); loTo = [[1, 2, 3, 4, 5], [16, 17, 18, 19, 20], [31, 32, 33, 34, 35]];
    const ds = [], goc = settle, rutCu = loRut, dienCu = loDien; settle = (...a) => { ds.push(a); goc(...a); }; loRut = () => Array.from({ length: 60 }, (_, i) => i + 1);
    try {
      loDien = eval('(' + dienCu.toString().replace('still()', 'false') + ')'); // bat hoat canh
      PLAY.loto(); const nut = $('loDo').onclick; nut(); nut(); $('loDoi').onclick();
      const giua = { ban: loBan, html: $('body').innerHTML, chip: w.chip, n: ds.length, to: loTo[0] };
      onLeave(); PLAY.loto(); const mo = { ban: loBan, chip: w.chip, n: ds.length };
      w.chip = 99; $('loDo').onclick();
      return { ds, giua, mo, thieu: [w.chip, ds.length] };
    } finally { settle = goc; loRut = rutCu; loDien = dienCu; loStop(); }
  })())`));
  assert.deepEqual(r.ds, [['loto', 100, 10000]]);
  assert.equal(r.giua.ban, true); assert.equal(r.giua.chip, 1e6 + 9900); assert.equal(r.giua.n, 1); assert.deepEqual(r.giua.to, [1, 2, 3, 4, 5]);
  assert.match(r.giua.html, /Chip: <b>999\D?900</);
  assert.deepEqual(r.mo, { ban: false, chip: 1e6 + 9900, n: 1 }); assert.deepEqual(r.thieu, [99, 1]);
});
test('nổ hũ khi đang kêu số: số dư chưa cộng, bàn báo đang diễn, tin và biển thắng đợi kêu xong', () => {
  const r = JSON.parse(nap()(`JSON.stringify((() => {
    w = { chip: 1e6, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100;
    const hen = [], tin = [], mung = [], rutCu = loRut, dienCu = loDien, henCu = setTimeout, rndCu = rnd, timCu = document.querySelector;
    window.noHu = x => tin.push(x.chip); window.celebrate = (...a) => mung.push(a); setTimeout = (f, ms = 0, ...a) => { hen.push([f, a]); return hen.length; };
    document.querySelector = s => s.includes('aria-busy=true') && $('body').innerHTML.includes('aria-busy="true"') ? {} : null;
    const chayHen = () => hen.splice(0).forEach(([f, a]) => f(...a));
    $('body').inert = false; loRut = () => Array.from({ length: 60 }, (_, i) => i + 1); PLAY.loto(); loTo = [[1, 2, 3, 4, 85], [16, 17, 18, 19, 90], [31, 32, 33, 34, 80]]; rnd = () => 0;
    try {
      TILE.ap({ loto: 85, 'hu:loto': { n: 10, x: 1, bat: true } });
      loDien = eval('(' + dienCu.toString().replace('still()', 'false') + ')');
      PLAY.loto(); $('loDo').onclick();
      for (let i = 0; i < 5; i++) chayHen();
      const giua = { ban: loBan, html: $('body').innerHTML, chip: w.chip, mung: mung.length };
      for (let i = 0; i < 70; i++) chayHen();
      return { giua, html: $('body').innerHTML, tin, mung };
    } finally { TILE.ap({}); loRut = rutCu; loDien = dienCu; setTimeout = henCu; rnd = rndCu; document.querySelector = timCu; delete window.noHu; loStop(); }
  })())`));
  assert.equal(r.giua.ban, true); assert.equal(r.giua.chip, 1e6); assert.equal(r.giua.mung, 0);
  assert.match(r.giua.html, /Chip: <b>999\D?900</); assert.match(r.giua.html, /aria-busy="true"/);
  assert.match(r.html, /Chip: <b>1\D?000\D?000</); assert.match(r.html, /aria-busy="false"/);
  assert.deepEqual(r.tin, [100]); assert.ok(r.mung.some(x => x[0] === 100));
});
test('soi.js dùng đúng bảng hệ số của trò', () => {
  const { soi } = require('../soi.js'), w = x => ({ chip: 1000, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 0, log: [], prog: {}, live: {}, ...x });
  const thu = he => soi(w({}), w({ chip: 900 + 100 * he, played: 1, log: [['loto', 100 * he - 100]] })).map(x => x.ma);
  for (const he of [0, ...J('LO_GOC').map(x => x[1])]) assert.deepEqual(thu(he), [], String(he));
  assert.ok(thu(500).length);
});
