// Ban bau duc cua ban DEV (dev/banbau.js, dev/banbau.css): chi Dev phuc vu va nap; LIVE khong co. Co Playwright thi do them bo cuc that.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, blank } = require('../server.js'), { taoDev } = require('../dev.js');
let chromium;
for (const m of ['playwright', '/opt/node-tools/node_modules/playwright', '/opt/node22/lib/node_modules/playwright']) try { ({ chromium } = require(m)); break; } catch {}
const mo = async (t, app) => {
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(() => { app.server.closeAllConnections(); app.server.close(); app.dong?.(); });
  return `http://127.0.0.1:${app.server.address().port}`;
};
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'bbau-')); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; };

test('Bàn bầu dục chỉ nạp ở DEV, LIVE không phục vụ', async t => {
  const dev = await mo(t, taoDev({ dir: tam(t) })), live = await mo(t, create({ dir: tam(t) }));
  for (const f of ['/dev/banbau.js', '/dev/banbau.css']) {
    assert.equal((await fetch(dev + f)).status, 200, f);
    assert.equal((await fetch(live + f)).status, 404, f);
  }
  assert.match(await (await fetch(dev + '/')).text(), /\/dev\/banbau\.css.*\/dev\/banbau\.js/s);
  assert.doesNotMatch(await (await fetch(live + '/')).text(), /banbau/);
});

test('Liêng, Texas ở bàn chung: ghế quanh bàn, bàn nằm trong màn, không đè nút', { skip: !chromium && 'không có Playwright', timeout: 120000 }, async t => {
  const g = await mo(t, taoDev({ dir: tam(t), limits: { register: 100, login: 100, loginIp: 100, loginName: 100 } }));
  const b = await chromium.launch(); t.after(() => b.close());
  let n = 0;
  for (const [width, height] of [[1366, 768], [844, 390]]) for (const [tro, ghe] of [['lieng', '.lg-may'], ['texas', '.tx-doi>.tx-ghe']]) {
    const c = await b.newContext({ viewport: { width, height } }), ten = `${tro} ${width}x${height}`;
    await c.addInitScript(() => { localStorage.setItem('omegavi_tuoi', 'du'); sessionStorage.setItem('ov_dn', '1'); });
    await c.request.post(`${g}/api/register`, { headers: { origin: g }, data: { name: `bbau_${n++}`, pass: 'mat-khau-thu-1', w: blank() } });
    const p = await c.newPage(), loi = []; p.on('pageerror', e => loi.push(e.message));
    await p.goto(g + '/', { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.phongChung?.coPhong());
    const uid = await p.evaluate(() => window.taiKhoan.nguoi().id);
    await p.evaluate(uid => fetch('/api/dev/nap', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kieu: 'bu', uid }) }), uid);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.phongChung?.coPhong());
    await p.evaluate(id => play(id), tro);
    await p.click('#pcNgay');
    await p.waitForSelector('#pb-roi'); // bam ban thi linh vat dien chung 0,6 giay roi moi ngoi
    await p.waitForSelector(`${ghe} >> nth=2`);
    await p.waitForSelector('.bb-ban .bb-ava >> nth=2');
    const r = await p.evaluate(sel => {
      const hop = e => e.getBoundingClientRect(), ban = hop(document.querySelector('.bb-ban'));
      const [trai, tren, phai] = [...document.querySelectorAll(sel)].map(hop), roi = hop(document.getElementById('pb-roi'));
      const giao = o => o.left < roi.right && roi.left < o.right && o.top < roi.bottom && roi.top < o.bottom;
      return { ban: [ban.left, ban.right, ban.top, ban.bottom], xep: trai.right <= tren.left && tren.right <= phai.left && tren.top < trai.top, de: [trai, tren, phai].some(giao) };
    }, ghe);
    assert.ok(r.ban[0] >= 0 && r.ban[1] <= width && r.ban[2] >= 0 && r.ban[3] <= height, `${ten}: bàn ${r.ban}`);
    assert.ok(r.xep, `${ten}: ghế trái, trên, phải`);
    assert.ok(!r.de, `${ten}: nút Rời bàn đè ghế`);
    assert.deepEqual(loi, [], ten);
    await c.close();
  }
});
