// Boss may moc (dev/boss-cu-2.js, ghi de boi dev/boss-v3-may.js) khop voi luoi assets/generated/boss/luoi-<ten>.json: du khop, so huu han, cu dong that va muot.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const G = path.join(__dirname, '..'), TEN = ['mapmay', 'tauxanh', 'tauxanh2', 'xetang', 'xeden', 'tiemkich', 'phaodai', 'xedo'];
const BOSS_GL = { CU: {}, LOAI: {}, nhieu: x => Math.sin(x * 1.7), mem: v => Math.max(0, Math.min(1, v)) };
const ctx = { window: { BOSS_GL } };
for (const f of ['boss-cu-2', 'boss-v3-may']) vm.runInNewContext(fs.readFileSync(path.join(G, `dev/${f}.js`), 'utf8'), ctx);
const chay = (ten, t) => { const ra = {}; const b = { M: { ten }, t, p: t * BOSS_GL.LOAI[ten].nhip, h: 0, hat: .37, n: () => 0 };
  BOSS_GL.CU[ten](b, (k, d, kx = 1, ky = 1, tx = 0, ty = 0) => { ra[k] = [d, kx, ky, tx, ty]; }, (k, ...a) => { ra[k] = a; }); return ra; };
for (const ten of TEN) test(`luoi ${ten}`, () => {
  const j = JSON.parse(fs.readFileSync(path.join(G, `assets/generated/boss/luoi-${ten}.json`)));
  assert.ok(fs.statSync(path.join(G, `assets/generated/boss/luoi-${ten}.webp`)).size < 400 * 1024);
  assert.ok(j.tw * j.th * 4 <= 10e6 && j.lop.reduce((s, l) => s + Buffer.from(l.d, 'base64').length / 4, 0) < 65536);
  const khop = new Set(j.lop.flatMap(l => l.khop.map(k => k.k))), a = chay(ten, 1.03);
  assert.deepStrictEqual([...khop].sort(), Object.keys(a).sort());
  const mau = Array.from({ length: 1200 }, (_, i) => chay(ten, 1.03 + i / 60));
  assert.ok(mau.every(m => Object.values(m).flat().every(Number.isFinite)));
  // moi khop (tru hai phep xoay dung yen cua lua, dia quay) phai doi trong 20 giay
  const yen = Object.keys(a).filter(k => mau.every(m => m[k].every((v, i) => Math.abs(v - a[k][i]) < 1e-3)) && !/^(f\d*|h)[ac]$|^(q|v)a$|^w\d+a$/.test(k));
  assert.deepStrictEqual(yen, [], `khop dung yen: ${yen}`);
  // muot: nong phao, than, thap khong doi van toc dot ngot (goc <= .5 do, dich <= 1,5 px moi khung^2)
  for (const k of Object.keys(a).filter(k => /^(khung|thap|g\d|n[12]|canh\d?|duoi|dau|sung|ham)$/.test(k)))
    for (let i = 2; i < mau.length; i++) for (const [c, tran] of [[0, .5], [3, 1.5], [4, 1.5]]) {
      const v = mau[i][k][c] - 2 * mau[i - 1][k][c] + mau[i - 2][k][c];
      assert.ok(Math.abs(v) <= tran, `${ten} ${k}[${c}] giat ${v.toFixed(2)} o khung ${i}`);
    }
});
