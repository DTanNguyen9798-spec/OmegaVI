// Ban moi cua cac tro bai (dev/bansang.js, dev/bansang.css, assets/generated/bansang): chi Dev phuc vu va nap; LIVE khong co.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create } = require('../server.js'), { taoDev } = require('../dev.js');
const mo = async (t, app) => {
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(() => { app.server.closeAllConnections(); app.server.close(); app.dong?.(); });
  return `http://127.0.0.1:${app.server.address().port}`;
};
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'bsang-')); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; };

test('Bàn mới chỉ có ở DEV, hình dùng trong CSS đều tải được', async t => {
  const dev = await mo(t, taoDev({ dir: tam(t) })), live = await mo(t, create({ dir: tam(t) }));
  const css = fs.readFileSync(path.join(__dirname, '../dev/bansang.css'), 'utf8');
  const tep = ['/dev/bansang.js', '/dev/bansang.css', ...new Set([...css.matchAll(/url\((\/[^)]+)\)/g)].map(m => m[1]))];
  assert.ok(tep.length > 10, 'có hình trong CSS');
  for (const f of tep) {
    assert.equal((await fetch(dev + f)).status, 200, f);
    if (f.includes('bansang')) assert.equal((await fetch(live + f)).status, 404, f);
  }
  assert.match(await (await fetch(dev + '/')).text(), /\/dev\/bansang\.css.*\/dev\/bansang\.js/s);
  assert.doesNotMatch(await (await fetch(live + '/')).text(), /bansang/);
});
