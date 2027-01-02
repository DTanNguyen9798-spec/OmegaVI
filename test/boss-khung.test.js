// Boss Lon: moi loai ba dai khung that (di >= 48, trung don >= 20, bi ha >= 30), khop bang DAI cua client, khung khac nhau, nhe de tai tung con
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { BOSS_LOAI } = require('../dev/boss-lon.js');
const CU = BOSS_LOAI.filter(f => !f.moi); // 9 boss moi ve bang luoi (dev/boss-gl.js), khong co dai khung
const R = path.join(__dirname, '..'), B = path.join(R, 'assets/generated/boss');
const client = () => {
  const win = {};
  new Function('window', 'PLAY', 'GAMES', 'ART', 'TILE', 'LU_SANH', 'luLoai', 'luChet', 'luVg', fs.readFileSync(path.join(R, 'dev/bosslon.js'), 'utf8'))(win, {}, [{ id: 'luoi' }], {}, { caThem() { } }, [], () => [], () => 0, 'luoi');
  return win.BOSSLON;
};
// Kich thuoc anh tu dau tep WebP (VP8X, VP8 hoac VP8L)
const co = n => {
  const b = fs.readFileSync(path.join(B, n)), k = b.toString('ascii', 12, 16);
  if (k === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (k === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 16383) + 1, ((v >> 14) & 16383) + 1]; }
  return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383];
};
const CAN = { di: 48, dau: 20, ha: 30 };

test('11 boss đều có dải đi, trúng đòn, bị hạ đủ khung và đúng cỡ ảnh; mỗi con khoảng 1 MB', () => {
  const { DAI, KIEU } = client();
  assert.equal(Object.keys(DAI).length, 11);
  for (const f of CU) {
    const ten = f.id.slice(4); assert.ok(DAI[ten] && KIEU[ten], ten);
    let tong = 0;
    for (const [k, it] of Object.entries(CAN)) {
      const n = `dai-${ten}-${k}.webp`, [cot, so, w, h] = DAI[ten][k];
      assert.ok(so >= it, `${n}: ${so} khung`);
      assert.deepEqual(co(n), [cot * w, Math.ceil(so / cot) * h], n);
      tong += fs.statSync(path.join(B, n)).size;
    }
    const xu = DAI[ten].xu; // dong xu lon cua Coc Vang: lop rieng, co tam cho tung khung di va trung don
    if (xu) { assert.deepEqual([xu.di.length, xu.dau.length], [DAI[ten].di[1], DAI[ten].dau[1]], ten); tong += fs.statSync(path.join(B, `xu-${ten}.webp`)).size; }
    assert.ok(tong < 1.3 * 1048576, `${ten}: ${Math.round(tong / 1024)} KB`);
    assert.ok(KIEU[ten].co >= 1 / 3 && KIEU[ten].co <= (ten === 'bachtuoc' ? 1.1 : .9), ten); // to it nhat 1/3 be ngang dien thoai; bach tuoc chu du an muon to gap 2,5 lan
  }
});

let chromium; try { ({ chromium } = require('playwright')); } catch { }
test('khung trong từng dải khác nhau thật (giải mã bằng Chrome)', { skip: !chromium && 'khong co playwright' }, async t => {
  const b = await chromium.launch().catch(() => null);
  if (!b) return t.skip('khong mo duoc Chrome');
  t.after(() => b.close());
  const p = await b.newPage(), { DAI } = client();
  for (const [ten, d] of Object.entries(DAI)) for (const [k] of Object.entries(CAN)) {
    const [cot, so, w, h] = d[k], url = `data:image/webp;base64,${fs.readFileSync(path.join(B, `dai-${ten}-${k}.webp`)).toString('base64')}`;
    const lech = await p.evaluate(async ([url, cot, so, w, h]) => {
      const im = new Image(); im.src = url; await im.decode();
      const c = new OffscreenCanvas(48, 48).getContext('2d', { willReadFrequently: true });
      const ds = Array.from({ length: so }, (_, i) => { c.clearRect(0, 0, 48, 48); c.drawImage(im, i % cot * w, Math.floor(i / cot) * h, w, h, 0, 0, 48, 48); return c.getImageData(0, 0, 48, 48).data; });
      // do lech lon nhat giua hai khung lien tiep nho nhat trong dai (bo cac khung cuoi da tan het)
      return ds.slice(1).map((a, i) => { let m = 0; for (let j = 0; j < a.length; j++) m = Math.max(m, Math.abs(a[j] - ds[i][j])); return m; });
    }, [url, cot, so, w, h]);
    const xet = k === 'ha' ? lech.slice(0, 24) : lech; // cuoi dai ha: manh vo da tan, hai khung trong suot giong nhau la dung
    assert.ok(Math.min(...xet) > 12, `${ten}-${k}: co hai khung lien tiep gan nhu trung nhau (${Math.min(...xet)})`);
  }
});
