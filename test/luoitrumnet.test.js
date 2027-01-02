// Ban net cua trum ca (assets/generated/cadevn, nguon/ca_trum_net.py; g/luoi.js: luTrumNet)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { load } = require('./load.js');
const A = path.join(__dirname, '../assets/generated');
const co = f => { const b = fs.readFileSync(path.join(A, f)), k = b.toString('latin1', 12, 16); return k === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : k === 'VP8L' ? [(b.readUInt32LE(21) & 0x3fff) + 1, (b.readUInt32LE(21) >> 14 & 0x3fff) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };

test('ảnh nét của trùm: cùng lưới khung và tỉ lệ với bản cadev, to hơn ít nhất 1,5 lần', () => {
  const g = load('g/luoi.js'), ds = fs.readdirSync(path.join(A, 'cadevn/lop')).map(f => f.slice(0, -5));
  assert.equal(ds.length, 21);
  for (const n of ds) {
    const [so, cot] = g.run(`LU_ANH.${n}`), hang = Math.ceil(so / cot), [w, h] = co(`cadevn/lop/${n}.webp`), [cw, ch] = co(`cadev/lop/${n}.webp`);
    assert.equal(w % cot + h % hang, 0, n); assert.ok(w / cw > 1.5, `${n} ${w / cw}`); assert.ok(Math.abs(h / ch / (w / cw) - 1) < .02, n + ' lệch tỉ lệ');
  }
});

