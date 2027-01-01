// Khung hinh loai CA (sau vung nuoc, DEV): loai thuong >= 24 khung boi, boss va trum (he so >= 100) boi >= 48, trung don >= 20, chet >= 30; cac khung khac nhau that
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { load } = require('./load.js');
const A = path.join(__dirname, '../assets/generated'), plain = v => JSON.parse(JSON.stringify(v));
const g = load('g/luoi.js');
const CA = plain(g.run(`Object.entries(LU_VUNG).filter(([, v]) => !v.xe).flatMap(([vg, v]) => [...luLoai(vg).map(f => [f.id, f.m, v.thu]), ...Object.entries(LU_BIENTHE[vg] || {}).flatMap(([goc, ds]) => ds.map(([h]) => [h, luLoai(vg).find(f => f.id === goc).m, 'cadev']))])`));
const ANH = plain(g.run('LU_ANH')), TRUM = plain(g.run('[...LU_TRUMCA]'));
const duong = (n, thu) => [path.join(A, 'cadev/lop', n + '.webp'), path.join(A, thu, 'lop', n + '.webp')].find(p => fs.existsSync(p));
const boiCua = id => ANH[id + 'v'] ? id + 'v' : id; // boss ve bang dai <id>v (bach tuoc, bien the: dai chinh)

test('moi loai ca: boi du khung (thuong >= 24, boss va trum >= 48); boss va trum co trung don >= 20 va chet >= 30 khung, tach khoi vong boi', () => {
  assert.ok(CA.length >= 95, `${CA.length}`);
  for (const [id, m, thu] of CA) {
    const b = boiCua(id);
    assert.ok(duong(b, thu), b);
    assert.ok(ANH[b][0] >= (m >= 100 ? 48 : 24), `${b} x${m}: ${ANH[b][0]} khung`);
    if (m < 100) continue;
    for (const [hau, it] of [['h', 20], ['z', 30]]) {
      assert.ok(ANH[id + hau]?.[0] >= it, `${id + hau}: ${ANH[id + hau]?.[0]}`); assert.ok(duong(id + hau, thu), id + hau);
    }
  }
  for (const id of TRUM) assert.ok(CA.some(c => c[0] === id && c[1] >= 100), id);
});

test('cac khung khac nhau that (khong chep lap cho du so): giai ma tung dai trong Chrome', { timeout: 240000 }, async t => {
  let chromium; try { ({ chromium } = require('playwright')); } catch { return t.skip('khong co playwright'); }
  const br = await chromium.launch(); t.after(() => br.close());
  const page = await br.newPage();
  const ds = CA.flatMap(([id, m, thu]) => [boiCua(id), ...(m >= 100 ? [id + 'h', id + 'z'] : [])].map(n => [n, thu]));
  for (const [n, thu] of ds) {
    const [so, cot] = ANH[n], src = 'data:image/webp;base64,' + fs.readFileSync(duong(n, thu)).toString('base64');
    const r = await page.evaluate(async ([src, so, cot]) => {
      const i = new Image(); i.src = src; await i.decode();
      const w = i.width / cot, h = i.height / Math.ceil(so / cot), c = document.createElement('canvas'); c.width = 48; c.height = 48;
      const x = c.getContext('2d', { willReadFrequently: true }), khung = [];
      for (let k = 0; k < so; k++) { x.clearRect(0, 0, 48, 48); x.drawImage(i, k % cot * w, Math.floor(k / cot) * h, w, h, 0, 0, 48, 48); khung.push(x.getImageData(0, 0, 48, 48).data); }
      let it = 1e9; // cap khung khac nhau it nhat: so diem anh lech ro
      for (let a = 0; a < so; a++) for (let b = a + 1; b < so; b++) { let d = 0; for (let p = 0; p < 9216; p += 4) if (Math.abs(khung[a][p + 1] * khung[a][p + 3] - khung[b][p + 1] * khung[b][p + 3]) > 2000 || Math.abs(khung[a][p + 3] - khung[b][p + 3]) > 10) { d++; } if (d < it) it = d; }
      return { w, h, it };
    }, [src, so, cot]);
    assert.ok(Number.isInteger(r.w) && Number.isInteger(r.h), `${n}: dai khong chia het`);
    if (!n.endsWith('z')) assert.ok(r.it >= 2, `${n}: co hai khung giong nhau (${r.it})`); // khung cuoi dai chet tan het nen khong so
  }
});
