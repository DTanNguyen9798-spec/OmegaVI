// Bo anh net cho dien thoai man hinh day diem (assets/generated/nguon/hd.py, luHD trong g/luoi.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { load } = require('./load.js');
const A = path.join(__dirname, '../assets/generated'), plain = v => JSON.parse(JSON.stringify(v));
const co = f => { const b = fs.readFileSync(path.join(A, f)), k = b.toString('latin1', 12, 16); return k === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : k === 'VP8L' ? [(b.readUInt32LE(21) & 0x3fff) + 1, (b.readUInt32LE(21) >> 14 & 0x3fff) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
const VUNG = plain(load('g/luoi.js').run('Object.values(LU_VUNG).filter(v => !v.xe).map(v => v.thu)'));
const CA = plain(load('g/luoi.js').run('Object.entries(LU_VUNG).filter(([, v]) => !v.xe).flatMap(([id, v]) => luLoai(id).filter(f => !f.boss).map(f => [v.thu, f.id, LU_MT_LIVE[f.id]?.[0] ?? LU_ANH[f.id]]))')).filter(c => c[1] !== 'rong'); // boss khong co ban net canhd: tep o cadev

test('mọi loài (trừ rồng) và mọi vùng đủ ảnh nét, cùng bố cục khung với bản nhẹ, to hơn ít nhất 1,7 lần', () => {
  for (const [, t, m] of CA) {
    const [w, h] = co(`canhd/lop/${t}.webp`), [nw, nh] = co(`canho/lop/${t}.webp`), k = w / nw;
    assert.ok(k > 1.7 && k < 2.05, `${t} ${k}`); assert.ok(Math.abs(h / nh / k - 1) < .02, `${t} lệch tỉ lệ`);
    assert.equal(w % m[1] + h % Math.ceil(m[0] / 2 / m[1]), 0, t);
  }
  for (const v of VUNG) for (const h of ['nendoc', 'nenngang']) { const [w] = co(`canhd/lop/${v}_${h}.webp`), [gw] = co(`${v}/lop/${h}.webp`); assert.equal(w, Math.round(gw * 1.5), `${v} ${h}`); }
});
test('ảnh nét khớp hình gốc: hình gốc đổi thì chạy lại assets/generated/nguon/hd.py', () => {
  const bam = JSON.parse(fs.readFileSync(path.join(A, 'nguon/canhd.json'), 'utf8'));
  assert.deepEqual(Object.keys(bam).sort(), fs.readdirSync(path.join(A, 'canhd/lop')).map(f => f.slice(0, -5)).sort());
  for (const k in bam) { const m = k.match(/^(\w+)_(nendoc|nenngang)$/), d = m ? m[1] : VUNG.find(v => fs.existsSync(path.join(A, v, 'lop', k + '.webp'))); assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(A, d, 'lop', (m ? m[2] : k) + '.webp'))).digest('hex').slice(0, 12), bam[k], k); }
});

// Trinh duyet gia: anh tai xong khi goi tai()
function man({ dpr = 3, tiet = 0, navigator = {}, rong = 375, cao = 667, to = 800 } = {}) {
  const g = load('g/luoi.js'), tao = [];
  g.ctx.Image = class { constructor() { tao.push(this); this.naturalWidth = 0; } };
  Object.assign(g.ctx, { innerWidth: rong, innerHeight: cao, devicePixelRatio: dpr, navigator, DH: { cfg: () => ({ tiet: g.ctx.tiet ?? tiet }), dpr: () => 1 } });
  g.run('lu = {}; luTai()');
  const tai = (i, loi) => { if (loi) return i.onerror(); i.naturalWidth = i.naturalHeight = i.src.includes('canhd40') ? to * 1.5 : i.src.includes('canhd') ? to * 1.75 : to; i.onload?.(); };
  return { g, tao, tai, nhe: () => tao.filter(i => i.src.includes('canho/')), net: () => tao.filter(i => /canhd\/lop\/[a-z]+\.webp$/.test(i.src)), ca: n => g.run(`LU_CA.${n}.src`), ids: () => plain(g.run('luLoai().map(f => f.id)')) };
}
const chayHet = m => { for (const i of m.nhe()) m.tai(i); for (let k = 0; k < m.net().length; k++) if (!m.net()[k].naturalWidth) m.tai(m.net()[k]); };

test('điện thoại màn dày điểm: bản nhẹ hiện trước, rồi đổi từng loài sang ảnh nét, mỗi lần tải một ảnh', () => {
  const m = man(); assert.equal(m.net().length, 0); const dau = m.ids()[0];
  for (const i of m.nhe()) m.tai(i);
  assert.equal(m.net().length, 1); assert.match(m.ca(dau), /canho/);
  m.tai(m.net()[0]); assert.match(m.ca(dau), /canhd/); assert.equal(m.g.run(`LU_CA.${dau}.nua`), 2); assert.equal(m.net().length, 2);
});
test('ảnh nét hỏng thì giữ bản nhẹ và đi tiếp', () => {
  const m = man(); const dau = m.ids()[0]; for (const i of m.nhe()) m.tai(i);
  m.tai(m.net()[0], 1); assert.match(m.ca(dau), /canho/); assert.equal(m.net().length, 2);
  m.g.run('luTai()'); assert.equal(m.net().length, 2);
});
test('điện thoại không tải ảnh nét khi màn 1x, đồ họa thấp, tiết kiệm dữ liệu', () => {
  for (const o of [{ dpr: 1 }, { tiet: 1 }, { navigator: { connection: { saveData: true } } }]) { const m = man(o); chayHet(m); assert.equal(m.net().length, 0, JSON.stringify(o)); }
});
test('có trần bộ nhớ, máy ít RAM trần thấp hơn', () => {
  const nang = m => m.g.run('Object.values(LU_HD).reduce((a, x) => a + x.b, 0)');
  const a = man({ to: 1000 }); chayHet(a); const b = man({ to: 1000, navigator: { deviceMemory: 4 } }); chayHet(b);
  assert.ok(nang(a) > 0 && nang(a) <= 200e6); assert.ok(nang(b) <= 110e6 && nang(b) < nang(a));
});
test('trùm rồng: dải gốc 40 khung tải trước, rồi đổi sang bản nét 20 khung và không bị tải đè lại; hết điều kiện thì về dải gốc', () => {
  const m = man(); m.g.run('luTai()'); const goc = m.tao.find(i => i.src.endsWith('ca/lop/rong.webp')); m.tai(goc);
  const net = m.net()[0]; assert.match(net.src, /canhd\/lop\/rong\.webp/); m.tai(net); assert.match(m.ca('rong'), /canhd/); assert.equal(m.g.run('LU_CA.rong.nua'), 2);
  m.g.run('luTai()'); assert.match(m.ca('rong'), /canhd/); assert.equal(m.tao.filter(i => /rong\.webp$/.test(i.src)).length, 2);
  m.g.ctx.tiet = 1; m.g.run('luTai()'); assert.equal(m.g.run('LU_CA.rong.src'), goc.src);
});
test('đổi vùng hoặc hạ đồ họa thì thả ảnh nét, dùng lại bản nhẹ', () => {
  const m = man(); chayHet(m); const dau = m.ids()[0]; assert.match(m.ca(dau), /canhd/);
  m.g.ctx.tiet = 1; m.g.run('luTai()'); assert.match(m.ca(dau), /canho/); assert.equal(m.g.run('Object.keys(LU_HD).length'), 0);
  m.g.ctx.tiet = 0; chayHet(m); m.g.run("luVg = 'longcung'; luTai()"); assert.match(m.ca(dau), /canho/);
});

const net40 = m => m.tao.filter(i => /canhd40\/lop\/[a-z]+\.webp$/.test(i.src));
const chayMayTinh = m => { for (const i of m.tao.filter(x => !x.src.includes('canhd'))) m.tai(i); for (let k = 0; k < net40(m).length; k++) if (!net40(m)[k].naturalWidth) m.tai(net40(m)[k]); };
test('máy tính màn 1x: đổi sang bản nét đủ khung, trùm rồng giữ dải gốc, không quá trần', () => {
  const m = man({ dpr: 1, rong: 1280, cao: 720 }); chayMayTinh(m); const dau = m.ids()[0];
  assert.match(m.ca(dau), /canhd40/); assert.equal(m.g.run(`LU_CA.${dau}.nua`), 0); assert.ok(!net40(m).some(i => i.src.includes('rong'))); assert.equal(m.net().length, 0);
  assert.ok(m.g.run('Object.values(LU_HD).reduce((a, x) => a + x.b, 0)') <= 400e6);
});
test('máy tính: ảnh nét tới trước dải gốc thì dải gốc về sau không đè lên', () => {
  const m = man({ dpr: 1, rong: 1280, cao: 720 }); chayMayTinh(m); const dau = m.ids()[0];
  m.g.ctx.tiet = 1; m.g.run('luTai()'); m.g.ctx.tiet = 0; // ha roi nang do hoa: dang dung ban nhe, dai goc va ban net tai cung luc
  const truoc = net40(m).length; m.g.run('luTai()'); for (const i of m.tao.filter(x => x.src.endsWith(`canho/lop/${dau}.webp`))) m.tai(i);
  m.g.run(`luTai(); luHD()`); for (let k = truoc; k < net40(m).length; k++) if (!net40(m)[k].naturalWidth) m.tai(net40(m)[k]);
  assert.match(m.ca(dau), /canhd40/);
  for (const i of m.tao.filter(x => x.src.endsWith(`ca/lop/${dau}.webp`) && !x.naturalWidth)) m.tai(i);
  assert.match(m.ca(dau), /canhd40/);
});
