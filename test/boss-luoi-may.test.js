// Boss may moc (dev/boss-cu-2.js) khop voi luoi assets/generated/boss/luoi-<ten>.json: du khop, so huu han, cu dong that, co xich lan / canh quat quay.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const G = path.join(__dirname, '..'), TEN = ['tauxanh', 'tauxanh2', 'xetang', 'xeden', 'tiemkich', 'phaodai'];
const BOSS_GL = { CU: {}, LOAI: {}, nhieu: x => Math.sin(x * 1.7), mem: v => Math.max(0, Math.min(1, v)) };
vm.runInNewContext(fs.readFileSync(path.join(G, 'dev/boss-cu-2.js'), 'utf8'), { window: { BOSS_GL } });
const chay = (ten, t) => { const ra = {}; const b = { t, p: t * BOSS_GL.LOAI[ten].nhip, h: 0, g: 0, n: () => 0, giat: l => { const u = ((t * .42 + l) % 1 + 1) % 1; return u < .025 ? u / .025 : Math.exp(-(u - .025) * 11); } };
  BOSS_GL.CU[ten](b, (k, d, kx = 1, ky = 1, tx = 0, ty = 0) => { ra[k] = [d, kx, ky, tx, ty]; }, (k, ...a) => { ra[k] = a; }); return ra; };
for (const ten of TEN) test(`luoi ${ten}`, () => {
  const j = JSON.parse(fs.readFileSync(path.join(G, `assets/generated/boss/luoi-${ten}.json`)));
  assert.ok(fs.statSync(path.join(G, `assets/generated/boss/luoi-${ten}.webp`)).size < 400 * 1024);
  assert.ok(j.lop.reduce((s, l) => s + Buffer.from(l.d, 'base64').length / 4, 0) < 65536);
  const khop = new Set(j.lop.flatMap(l => l.khop.map(k => k.k))), a = chay(ten, 1.03), b = chay(ten, 1.03 + 1 / 60);
  assert.deepStrictEqual([...khop].sort(), Object.keys(a).sort());
  assert.ok(Object.values(a).flat().every(Number.isFinite));
  // moi khop (tru hai phep xoay dung yen cua ngon lua) phai doi trong 3 giay
  const mau = Array.from({ length: 180 }, (_, i) => chay(ten, 1.03 + i / 60));
  const yen = Object.keys(a).filter(k => mau.every(m => m[k].every((v, i) => Math.abs(v - a[k][i]) < 1e-3)) && !/^(f\d*|h)[ac]$|^qa$|^w\d+a$/.test(k));
  assert.deepStrictEqual(yen, [], `khop dung yen: ${yen}`);
});
