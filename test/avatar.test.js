// Anh dai dien: bo co san, may chu chi nhan dung ma trong bo, ca LIVE lan DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { ANH_DD } = require('../quantri.js');
const R = path.join(__dirname, '..'), LOP = path.join(R, 'assets/generated/avatar/lop'), doc = f => fs.readFileSync(path.join(R, f), 'utf8');

async function mo(t, dev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-')), app = (dev ? taoDev : create)({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`; let ck = '';
  const goi = async (m, p, b) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(b && { 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }), s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { status: r.status, j: await r.json() }; };
  return { app, o, goi };
}

test('bộ ảnh: 12 đến 16 hình, sảnh và máy chủ cùng danh sách, tệp có thật và dưới 250 KB', () => {
  const sanh = Object.keys(new Function(`return ${doc('g/sanhqt.js').match(/const ANH_DD = ({.*?});/)[1]}`)());
  assert.deepEqual(sanh, ANH_DD); assert.ok(ANH_DD.length >= 12 && ANH_DD.length <= 16); assert.equal(new Set(ANH_DD).size, ANH_DD.length);
  assert.deepEqual(fs.readdirSync(LOP).sort(), ANH_DD.filter(m => m !== 'ho').map(m => m + '.webp').sort()); assert.ok(fs.existsSync(path.join(R, 'assets/generated/trong/lop/avaho.webp')));
  let tong = 0; for (const f of fs.readdirSync(LOP)) { const b = fs.readFileSync(path.join(LOP, f)); assert.equal(b.toString('latin1', 8, 12), 'WEBP', f); tong += b.length; } assert.ok(tong < 250e3, String(tong));
});

for (const dev of [false, true]) test(`${dev ? 'DEV' : 'LIVE'}: chọn được ảnh trong bộ, giá trị bịa bị bỏ, bảng xếp hạng hiện đúng`, async t => {
  const m = await mo(t, dev), r = await m.goi('POST', 'register', { name: 'chon_anh', pass: 'mat-khau-thu-1', w: { ...blank(), deo: { anh: '../../x' } } }); assert.equal(r.status, 200);
  const id = r.j.user.id, vi = () => JSON.parse(m.app.q('SELECT w FROM players WHERE id = ?').get(id).w); let { ver } = r.j; assert.equal(vi().deo?.anh, undefined);
  const luu = async deo => { const s = await m.goi('PUT', 'save', { uid: id, ver, w: { ...vi(), deo } }); if (s.status === 200) ver = s.j.ver; return s.status; };
  for (const anh of ANH_DD) { assert.equal(await luu({ anh }), 200); assert.deepEqual(vi().deo, { anh }); }
  for (const anh of ['khongco', '', 'HO', 'toString', '__proto__', 'https://a.b/c.png', '"><img src=x>']) { assert.equal(await luu({ anh, la: 'x' }), 200, anh); assert.deepEqual(vi().deo, {}, anh); }
  for (const anh of [['ho'], { a: 'ho' }, 5, null]) { const s = await luu({ anh }); assert.ok([200, 400].includes(s)); assert.equal(vi().deo?.anh, undefined, JSON.stringify(anh)); }
  assert.equal(await luu({ anh: 'trau', khung: 'vang' }), 200); assert.deepEqual(vi().deo, { anh: 'trau' }, 'khung chưa đổi thì không đeo được');
  assert.equal((await m.goi('GET', 'bxh')).j.list.find(x => x.ten === 'chon_anh').anh, 'trau');
  assert.equal((await fetch(`${m.o}/assets/generated/avatar/lop/trau.webp`)).status, 200);
});
