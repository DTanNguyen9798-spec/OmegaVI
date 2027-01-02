// Dai khung ca nhe cho dien thoai (assets/generated/nguon/canho.py, luNho trong g/luoi.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { load } = require('./load.js');
const A = path.join(__dirname, '../assets/generated'), plain = v => JSON.parse(JSON.stringify(v));
const co = f => { const b = fs.readFileSync(path.join(A, f)), k = b.toString('latin1', 12, 16); return k === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : k === 'VP8L' ? [(b.readUInt32LE(21) & 0x3fff) + 1, (b.readUInt32LE(21) >> 14 & 0x3fff) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
const CA = plain(load('g/luoi.js').run('Object.entries(LU_VUNG).filter(([, v]) => !v.xe).flatMap(([id, v]) => luLoai(id).filter(f => !f.boss).map(f => [v.thu, f.id, f.len, ...(LU_MT_LIVE[f.id] ?? [LU_ANH[f.id], LU_QUANG.includes(f.id)])]))')).filter(c => c[1] !== 'rong'); // boss khong co ban nhe canho: tep o cadev

test('mọi loài đủ bản nhẹ, nửa số khung, khung không nhỏ hơn cỡ vẽ ở màn 375px, mỗi vùng nhẹ hơn 45% hình gốc', () => {
  const cang = [], nang = {};
  for (const [d, t, len, m, quang] of CA) for (const u of ['', 'b', ...(quang ? ['q'] : [])]) {
    const n = `canho/lop/${t}${u}.webp`, g = `${d}/lop/${t}${u}.webp`, [w, h] = co(n), [gw, gh] = co(g), hang = Math.ceil(m[0] / m[1]), hangNho = Math.ceil(m[0] / 2 / m[1]); cang.push(`${t}${u}.webp`);
    assert.equal(m[0] % 2, 0, t); assert.equal(w % m[1] + h % hangNho, 0, n); assert.ok(Math.abs(w / m[1] / (h / hangNho) / (gw / m[1] / (gh / hang)) - 1) < .015, `${n} lệch tỉ lệ`);
    if (!u) assert.ok(w === gw || w / m[1] >= m[4] / 100 * len * .62 * 1.5, `${n} mờ`); // luSize: s nho nhat .62; do net 1,5 la toi thieu chap nhan
    const x = nang[d] ||= [0, 0]; x[0] += fs.statSync(path.join(A, g)).size; x[1] += fs.statSync(path.join(A, n)).size;
  }
  for (const d in nang) assert.ok(nang[d][1] < nang[d][0] * .55, d); assert.deepEqual(fs.readdirSync(path.join(A, 'canho/lop')).sort(), cang.sort());
});
test('bản nhẹ khớp hình gốc: hình gốc đổi thì chạy lại python3 assets/generated/nguon/canho.py', () => {
  const bam = JSON.parse(fs.readFileSync(path.join(A, 'nguon/canho.json'), 'utf8')); assert.ok(Object.keys(bam).length > 100);
  for (const p in bam) assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(A, p.replace('/', '/lop/') + '.webp'))).digest('hex').slice(0, 12), bam[p], p);
});
function man(w, h, tiet = 0) {
  const g = load('g/luoi.js'), tao = []; g.ctx.Image = class { constructor() { tao.push(this); } }; g.ctx.innerWidth = w; g.ctx.innerHeight = h; g.ctx.DH = { cfg: () => ({ tiet }), dpr: () => 1 };
  return { g, tao, co: () => plain(g.run('luTai(); LU_CA.duoi.src')) };
}
test('chọn: điện thoại dọc, ngang và đồ họa thấp dùng bản nhẹ; máy tính dùng hình gốc; rồng luôn hình gốc', () => {
  for (const [w, h, t, nho] of [[375, 667, 0, 1], [740, 360, 0, 1], [1280, 720, 1, 1], [1280, 720, 0, 0], [768, 1024, 0, 0]]) assert.equal(man(w, h, t).co(), `assets/generated/${nho ? 'canho' : 'ca'}/lop/duoi.webp`, `${w}x${h} ${t}`);
  const m = man(375, 667); m.co(); assert.equal(m.g.run('LU_CA.rong.src'), 'assets/generated/cadev/lop/rongv.webp'); // DEV: Hac Long
});
test('bản nhẹ hỏng thì lấy hình gốc; màn rộng ra thì đổi sang hình gốc khi đã tải xong, không tải lặp', () => {
  const m = man(375, 667); m.co(); const i = m.g.run('LU_CA.duoi'); i.onerror(); assert.equal(i.src, 'assets/generated/ca/lop/duoi.webp'); assert.equal(i.nua, 0);
  const r = man(375, 667); r.co(); const n = r.tao.length, cu = r.g.run('LU_CA.duoi'); r.g.ctx.innerWidth = 1280; r.g.ctx.innerHeight = 720; r.co(); const n2 = r.tao.length; r.co(); assert.equal(r.tao.length, n2); assert.ok(n2 > n); assert.equal(r.g.run('LU_CA.duoi'), cu);
  const moi = r.tao.slice(n).find(x => x.src.endsWith('/ca/lop/duoi.webp')); moi.onload(); assert.equal(r.g.run('LU_CA.duoi'), moi); r.co(); assert.equal(r.tao.length, n2);
});
test('nửa số khung vẽ đúng ô: cùng pha thì cùng vị trí trong nhịp bơi, cùng cỡ vẽ', () => {
  const g = load('g/luoi.js'); g.ctx.DH = { cfg: () => ({ tiet: 0 }) };
  const ve = (i, pha) => { let a; g.ctx.i = i; g.ctx.c = { drawImage: (_, ...x) => a = x }; g.run(`luKhung(c, i, LU_ANH.duoi, ${pha}, .5)`); return a; };
  for (let k = 0; k < 68; k++) { const a = ve({ naturalWidth: 800, naturalHeight: 900 }, (k + .5) / 68), b = ve({ naturalWidth: 800, naturalHeight: 500, nua: 2 }, (k + .5) / 68); assert.equal(Math.round(a[0] / 100 + a[1] / 100 * 8), k); assert.equal(Math.round(b[0] / 100 + b[1] / 100 * 8), k >> 1); assert.deepEqual(a.slice(4), b.slice(4)); }
});
