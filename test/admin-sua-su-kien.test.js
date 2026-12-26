// Form sua khuyen mai cua admin.js (dung khi admin-qt.js khong nap duoc): khong duoc lam mat cach trinh bay, cac muc va phan khac cua su kien. Chay form that voi may chu LIVE
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { create, setAdmin } = require('../server.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), MK = 'mat-khau-thu-1';

test('form sửa ở admin.js giữ nguyên các mức và điều kiện của sự kiện', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ask-')), app = create({ dir });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  await setAdmin(app, 'sep', MK);
  const u = `http://127.0.0.1:${app.server.address().port}`; let ck = '';
  const goi = async (p, o = {}) => { const r = await fetch(u + p, { ...o, headers: { ...o.headers, origin: u, cookie: ck } }); ck = r.headers.getSetCookie()[0]?.split(';')[0] ?? ck; return r; };
  const gui = async (p, b) => { const r = await goi('/api/admin/' + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }), j = await r.json(); assert.equal(r.status, 200, JSON.stringify(j)); return j; };
  await gui('login', { name: 'sep', pass: MK });
  const muc = (goal, amount) => ({ ten: '', game: '', goal, reward: 'chip', amount });
  await gui('promo', { promo: { on: true, type: 'mission', title: 'Nhiều mức', reward: 'chip', amount: 1, goal: 1, kieu: 'muc', moc: [muc(10, 200), muc(30, 500)], noi: 'popup', noidung: 'Chi tiết', dk: 'moi', dkn: 7, gioihan: 2, suat: 50 } });

  // DOM gia vua du cho form
  const nut = {}, moc = () => ({ style: {}, dataset: {}, elements: new Proxy({}, { get: (o, k) => o[k] ??= {} }), appendChild: x => x, addEventListener() {}, querySelector() { return this.nut ??= {}; }, close() {}, showModal() {} });
  const c = vm.createContext({ window: {}, localStorage: { getItem: () => null }, structuredClone, addEventListener() {}, setTimeout: () => 0, clearTimeout() {}, fetch: goi,
    document: { documentElement: { dataset: {} }, title: '', head: moc(), createElement: moc, getElementById: id => nut[id] ??= moc(), querySelectorAll: () => [], querySelector: () => null, addEventListener() {} } });
  vm.runInContext(doc('config.js') + '\n' + doc('admin.js'), c);
  const sk = async () => { await vm.runInContext('pages.promos()', c); return JSON.parse(vm.runInContext('JSON.stringify(CFG.promos.find(p => /^Nhiều mức/.test(p.title)))', c)); };
  const luu = async f => { vm.runInContext("edit(CFG.promos.find(p => /^Nhiều mức/.test(p.title)))", c); f(nut.form.elements); await nut.form.onsubmit({ preventDefault() {} }); assert.equal(nut.err.textContent, ''); return sk(); };

  const goc = await sk(); assert.deepEqual(goc.moc.map(m => [m.so, m.goal]), [[1, 10], [2, 30]]);
  assert.deepEqual(await luu(x => { x.title.value = 'Nhiều mức, tên mới'; }), { ...goc, title: 'Nhiều mức, tên mới' });
  // Doi sang loai khac thi bo phan rieng cua nhiem vu, van luu duoc
  const ma = await luu(x => { x.type.value = 'code'; x.code.value = 'QUA2026'; });
  assert.deepEqual([ma.type, ma.kieu, ma.moc, ma.noi, ma.code, ma.suat], ['code', 'anh', undefined, '', 'QUA2026', 50]);
});
