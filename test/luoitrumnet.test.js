// Ban net cua trum ca (assets/generated/cadevn, nguon/ca_trum_net.py; g/luoi.js: luTrumNet)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { load } = require('./load.js');
const A = path.join(__dirname, '../assets/generated');
const co = f => { const b = fs.readFileSync(path.join(A, f)), k = b.toString('latin1', 12, 16); return k === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : k === 'VP8L' ? [(b.readUInt32LE(21) & 0x3fff) + 1, (b.readUInt32LE(21) >> 14 & 0x3fff) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };

test('ảnh nét của trùm: cùng lưới khung và tỉ lệ với bản cadev, to hơn ít nhất 1,5 lần', () => {
  const g = load('g/luoi.js'), ds = fs.readdirSync(path.join(A, 'cadevn/lop')).map(f => f.slice(0, -5));
  assert.equal(ds.length, 28); // them rong (Hac Long), ldbachtuoc, ldxetang (nguon/boss_net.py)
  for (const n of ds) {
    const [so, cot] = g.run(`LU_ANH.${n}`), hang = Math.ceil(so / cot), [w, h] = co(`cadevn/lop/${n}.webp`), [cw, ch] = co(`cadev/lop/${n}.webp`);
    assert.equal(w % cot + h % hang, 0, n); assert.ok(w / cw > 1.5, `${n} ${w / cw}`); assert.ok(Math.abs(h / ch / (w / cw) - 1) < .02, n + ' lệch tỉ lệ');
  }
});


test('bản nét của trùm chỉ lấy ở Cao hoặc Tự động, máy yếu bỏ bớt; tên hàm không đè lên hàm vẽ lưới', () => {
  const g = load('g/luoi.js');
  const co = (o = {}) => { g.ctx.DH = { cfg: () => ({ tiet: o.tiet || 0 }), chonHien: () => o.chon || 'cao' }; g.ctx.navigator = { deviceMemory: o.ram }; return g.run("['quyv', 'quyh', 'quy'].map(luCoNet)"); };
  assert.deepEqual([...co()], [true, true, false]);
  assert.deepEqual([...co({ tiet: 1, chon: 'vua' })], [false, false, false]);
  assert.deepEqual([...co({ tiet: 2, chon: 'auto' })], [true, false, false]);
  assert.deepEqual([...co({ ram: 4 })], [true, false, false]);
  assert.deepEqual([...co({ ram: 2 })], [false, false, false]);
  assert.equal(g.run('luNet.length'), 5); // luNet van la ham ve luoi
});

// Loi "hai con rua rong chong nhau": o khung cua cadevn phai giong o khung cung so cua cadev (hinh bong, thu ve 48x48)
let chromium;
for (const m of ['playwright', '/opt/node22/lib/node_modules/playwright']) try { ({ chromium } = require(m)); break; } catch {}
const CHROME = [process.env.CHROME, '/opt/pw-browsers/chromium'].find(f => f && fs.existsSync(f));
test('mỗi ô khung bản nét chỉ có một con, trùng hình với bản cadev', { skip: !chromium && 'không có playwright', timeout: 120000 }, async t => {
  const g = load('g/luoi.js'), br = await chromium.launch(CHROME ? { executablePath: CHROME, args: ['--no-sandbox'] } : {}); t.after(() => br.close());
  const p = await br.newPage(), url = f => 'data:image/webp;base64,' + fs.readFileSync(path.join(A, f)).toString('base64');
  for (const f of fs.readdirSync(path.join(A, 'cadevn/lop'))) {
    const n = f.slice(0, -5), [so, cot] = g.run(`LU_ANH.${n}`), hang = Math.ceil(so / cot);
    if (n === 'casau') continue; // dai cu 68 khung da thay bang 48 khung khi chay
    const lech = await p.evaluate(async ([a, b, so, cot, hang, dau]) => {
      const doc = async u => createImageBitmap(await (await fetch(u)).blob()), [x, y] = [await doc(a), await doc(b)], c = new OffscreenCanvas(48, 48).getContext('2d', { willReadFrequently: true });
      const o = (i, k) => { const w = i.width / cot, h = i.height / hang; c.clearRect(0, 0, 48, 48); c.drawImage(i, k % cot * w, Math.floor(k / cot) * h, w, h, 0, 0, 48, 48); return c.getImageData(0, 0, 48, 48).data; };
      let te = 0;
      for (let k = 0; k < Math.min(so, dau); k++) { const u = o(x, k), v = o(y, k); let s = 0; for (let i = 3; i < u.length; i += 4) s += Math.abs(u[i] - v[i]); te = Math.max(te, s / 2304); }
      return te;
    }, [url(`cadev/lop/${f}`), url(`cadevn/lop/${f}`), so, cot, hang, n.endsWith('z') ? 10 : so]); // manh vo cua dai chet la ngau nhien theo co anh: chi so phan truoc khi no
    assert.ok(lech < 14, `${n}: lệch ${lech.toFixed(1)}`);
  }
});
