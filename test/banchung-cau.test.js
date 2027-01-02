// Bang cau ban chung (chi DEV): ket qua that da mo con lai sau khi may chu khoi dong lai
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { blank } = require('../server.js'), { taoDev } = require('../dev.js');
const nghi = ms => new Promise(r => setTimeout(r, ms));

test('vào lại bàn sau khi khởi động lại vẫn thấy kết quả các ván trước', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cau-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
  const mo = async () => { const app = taoDev({ dir, limits: { register: 100 }, live: { nhip: { dat: 150, khoa: 30, xem: 30, dien: 0.01, gom: 20 } } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); return [app, `http://127.0.0.1:${app.server.address().port}`]; };
  const dong = async app => { app.server.closeAllConnections(); await app.close(); };
  let [app, g] = await mo();
  const r = await fetch(g + '/api/register', { method: 'POST', headers: { origin: g, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'cau_thu', pass: 'mat-khau-thu-1', w: blank() }) });
  const cookie = r.headers.getSetCookie().map(x => x.split(';')[0]).join('; ');
  const doc = async (n) => { // nghe ban Baccarat toi khi bang cau co it nhat n van
    const h = new AbortController(), res = await fetch(g + '/api/live/nghe?ban=baccarat', { headers: { cookie }, signal: h.signal }), d = res.body.getReader();
    let chu = '', cau = [];
    for (const het = Date.now() + 20000; Date.now() < het;) {
      const { value, done } = await d.read(); if (done) break; chu += Buffer.from(value).toString();
      for (const m of chu.matchAll(/^data:(.*"cau".*)$/gm)) { const c = JSON.parse(m[1]).cau; if (c.length >= cau.length) cau = c; }
      if (cau.length >= n) break;
    }
    h.abort(); return cau;
  };
  const truoc = await doc(2); assert.ok(truoc.length >= 2, 'st ' + r.status + ' cau ' + truoc);
  await nghi(100); await dong(app);
  [app, g] = await mo();
  const sau = await doc(truoc.length);
  assert.deepEqual(sau.slice(0, truoc.length), truoc);
  await dong(app);
});
