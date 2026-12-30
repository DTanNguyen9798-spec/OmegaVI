// Sung, de, dan chạm nổi (assets/generated/nguon/sungphu.py) và xu (xuthat.py) cho bắn cá
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { load } = require('./load.js');
const A = path.join(__dirname, '../assets/generated');
const co = f => { const b = fs.readFileSync(path.join(A, f)), k = b.toString('latin1', 12, 16); return k === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : k === 'VP8L' ? [(b.readUInt32LE(21) & 0x3fff) + 1, (b.readUInt32LE(21) >> 14 & 0x3fff) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
const TEN = [...JSON.parse(JSON.stringify(load('g/luoi.js').run('Object.keys(LU_VUNG)'))).flatMap(v => ['b0', 'b1', ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => ['s' + i, 'd' + i])].map(t => `${v}_${t}`)), 'phao'];

test('đủ ảnh súng, đế, đạn mọi vùng, mọi bậc: bản nét gấp đôi bản nhẹ', () => {
  for (const t of TEN) {
    const [w, h] = co(`bansung/lop/${t}.webp`), [nw, nh] = co(`bansungnho/lop/${t}.webp`);
    assert.deepEqual([w, h], [nw * 2, nh * 2], t);
  }
  for (const f of ['ca/lop/xu.webp', 'bansung/lop/xu.webp']) { const [w, h] = co(f); assert.equal(w / 16, h / 2, f); }
});
test('hình vẽ súng, đạn đổi thì dựng lại ảnh chạm nổi (sungphu.py)', () => {
  const js = fs.readFileSync(path.join(__dirname, '../g/luoi.js'), 'utf8');
  const doan = js.slice(js.indexOf('const LU_MUC ='), js.indexOf('// Phu dieu kim loai cham noi')) + js.slice(js.indexOf('const luSungVe ='), js.indexOf('function luDanVe('));
  assert.equal(require('node:crypto').createHash('sha256').update(doan).digest('hex').slice(0, 12), JSON.parse(fs.readFileSync(path.join(A, 'nguon/bansung.json'), 'utf8')).ve);
});

function man({ dpr = 3, tiet = 0 } = {}) {
  const g = load('g/luoi.js'), tao = [];
  g.ctx.Image = class { constructor() { tao.push(this); this.naturalWidth = 0; } };
  Object.assign(g.ctx, { innerWidth: 375, innerHeight: 667, devicePixelRatio: dpr, navigator: {}, DH: { cfg: () => ({ tiet }), dpr: () => 1 } });
  return { g, tao, lay: (t, net) => g.run(`luPhu('${t}', () => 'ma', ${net})`) };
}
const xong = i => { i.naturalWidth = i.naturalHeight = 8; i.onload?.(); };

test('chưa tải xong thì vẽ bằng mã, xong bản nhẹ thì dùng ảnh, màn dày điểm đổi tiếp sang bản nét', () => {
  const m = man(); assert.equal(m.lay('luoi_s0'), 'ma'); assert.match(m.tao[0].src, /bansungnho/);
  xong(m.tao[0]); assert.match(m.lay('luoi_s0').src, /bansungnho/); xong(m.tao[1]); assert.match(m.lay('luoi_s0').src, /bansung\/lop/);
});
test('màn thường hay đồ họa thấp không tải bản nét', () => {
  for (const o of [{ dpr: 1 }, { tiet: 1 }]) { const m = man(o); m.lay('luoi_s0'); xong(m.tao[0]); m.lay('luoi_s0'); assert.equal(m.tao.length, 1); }
});

// Mot khung ve: tang bo dem roi lay tung hinh; anh nao vua tao thi tai xong ngay sau khung
const khung = (m, ds) => { m.g.run('luPhuKhung++'); const co = m.tao.length; const ra = ds.map(t => m.lay(t)); for (const i of m.tao.slice(co)) xong(i); return ra; };
const giu = m => m.g.run('[...LU_PHU].filter(([, x]) => x.net).reduce((a, [t]) => a + luPhuByte(t), 0)');
const bo = v => [`${v}_s7`, `${v}_b1`, 'phao', ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => `${v}_d${i}`)];

test('đủ súng, đế, vành pháo và 8 loại đạn cùng lúc: tải một lần rồi thôi, không tải thả liên tục', () => {
  const m = man(); for (let k = 0; k < 3; k++) khung(m, bo('luoi'));
  const so = m.tao.length; for (let k = 0; k < 200; k++) khung(m, bo('luoi'));
  assert.equal(m.tao.length, so); assert.ok(khung(m, bo('luoi')).every(i => /bansung\/lop/.test(i.src))); assert.ok(giu(m) <= m.g.run('LU_PHU_TRAN'));
});
test('cần quá trần: phần thừa vẽ bản nhẹ, vẫn không thrash', () => {
  const m = man(), ds = [0, 1, 2, 3, 4, 5, 6, 7].map(i => `luoi_s${i}`);
  for (let k = 0; k < 3; k++) khung(m, ds);
  const so = m.tao.length; for (let k = 0; k < 200; k++) khung(m, ds);
  assert.equal(m.tao.length, so); assert.ok(giu(m) <= m.g.run('LU_PHU_TRAN')); assert.ok(khung(m, ds).some(i => /bansungnho/.test(i.src)));
});
test('đầy thì thả hình lâu không dùng nhất, giữ hình đang dùng', () => {
  const m = man(); for (const i of [0, 1, 2, 3]) for (let k = 0; k < 3; k++) khung(m, [`luoi_s${i}`]);
  for (let k = 0; k < 100; k++) khung(m, ['luoi_s0']);
  for (let k = 0; k < 3; k++) khung(m, ['luoi_s0', 'luoi_s4']);
  const co = t => m.g.run(`!!LU_PHU.get('${t}').net`);
  assert.deepEqual(['luoi_s0', 'luoi_s1', 'luoi_s2', 'luoi_s3', 'luoi_s4'].map(co), [true, false, true, true, true]);
});
test('ảnh nét đã thả mà giải mã xong muộn thì không làm súng nháy mất', async () => {
  const m = man(); m.lay('luoi_s0'); xong(m.tao[0]); m.lay('luoi_s0');
  const cu = m.tao[1]; let giai; cu.decode = () => new Promise(r => { giai = r; }); xong(cu);
  m.g.run("LU_PHU.get('luoi_s0').net = null"); m.lay('luoi_s0'); giai(); await null; await null;
  assert.match(m.lay('luoi_s0').src, /bansungnho/);
});
test('xu nét chưa tải xong: gọi nhiều lần vẫn trả xu thường', () => {
  const m = man(); m.g.run('luXuAnh()'); xong(m.tao[0]);
  for (let k = 0; k < 3; k++) assert.equal(m.g.run('luXuAnh().src'), 'assets/generated/ca/lop/xu.webp');
  xong(m.tao[1]); assert.match(m.g.run('luXuAnh().src'), /bansung\/lop\/xu/);
});
test('ô Chọn súng được vẽ lại khi ảnh súng tải xong', () => {
  const m = man(); m.g.run('lu = {}; var daVe = 0; luSungThe = () => daVe++');
  m.lay('luoi_s0'); xong(m.tao[0]); assert.equal(m.g.run('daVe'), 1, 'bản nhẹ tới');
  m.lay('luoi_s0'); xong(m.tao[1]); assert.equal(m.g.run('daVe'), 2, 'bản nét tới');
});
