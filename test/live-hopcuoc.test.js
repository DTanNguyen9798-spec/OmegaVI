// Hop "Tu dat so chip" o ban Live: khong nhan so chip duoi muc toi thieu cua ban (chu du an chot 26/12). Kiem tra ma nguon, khong chay trinh duyet.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('hoiCuoc nhan muc toi thieu, mac dinh van la CUOC_MIN', () => {
  const s = doc('games.js');
  assert.match(s, /function hoiCuoc\(dau, co, xong, toiThieu = CUOC_MIN, toiDa = CUOC_MAX\)/);
  assert.match(s, /const lo = Math\.max\(CUOC_MIN, toiThieu\)/);
  assert.match(s, /if \(!hopCuoc\(n\) \|\| n > max \|\| n < lo\)/);
});

test('o ban Live truyen muc cua ban vao hop chon so chip', () => {
  const s = doc('g/live.js');
  assert.match(s, /hoiCuoc\(chipL, conChip\(\), n => \{[^}]*\}, S\.muc\[0\], S\.muc\[1\]\);/);
  assert.match(s, /S\.muc = may \?\? DATL;/);
});
