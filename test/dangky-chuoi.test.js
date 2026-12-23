const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, blank } = require('../server.js');

async function mo(t, o) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-ip-')), app = create({ dir, ...o });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  return (name, w, xff) => fetch(goc + '/api/register', { method: 'POST', headers: { origin: goc, 'content-type': 'application/json', ...(xff && { 'x-forwarded-for': xff }) }, body: JSON.stringify({ name, pass: 'mat-khau-thu-1', w }) });
}

test('dang ky: chuoi diem danh khai khong duoc tinh', async t => {
  const dk = await mo(t), nay = new Date().toLocaleDateString('sv');
  for (const [ten, day, muon] of [['nay_99', nay, 1], ['cu_99', '2020-01-01', 0]]) {
    const r = await (await dk(ten, { ...blank(), day, streak: 99 })).json();
    assert.deepEqual([r.w.streak, r.w.day], [muon, day]);
  }
});

test('gioi han theo IP: chi tin X-Forwarded-For khi bat proxy, va chi muc cuoi', async t => {
  const tat = await mo(t, { limits: { register: 1 } });
  assert.equal((await tat('a_1', null, '1.1.1.1')).status, 200);
  assert.equal((await tat('a_2', null, '2.2.2.2')).status, 429);
  const bat = await mo(t, { limits: { register: 1 }, proxy: true });
  assert.equal((await bat('b_1', null, '1.1.1.1')).status, 200);
  assert.equal((await bat('b_2', null, '2.2.2.2')).status, 200);
  assert.equal((await bat('b_3', null, '9.9.9.9, 1.1.1.1')).status, 429);
});
