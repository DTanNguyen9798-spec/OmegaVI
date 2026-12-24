const test = require('node:test'), assert = require('node:assert');
const { load } = require('./load.js');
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
