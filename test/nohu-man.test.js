// Man no hu (g/nohu.js) tren trinh duyet that: doi tro dien xong, go khi dong hop tro choi, khong rung khi tat tieng, khong chan bam, khong chong bien bao.
// May khong co Playwright thi bo qua
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create } = require('../server.js');
let chromium;
for (const m of ['playwright', '/opt/node-tools/node_modules/playwright']) try { ({ chromium } = require(m)); break; } catch {}

test('Màn nổ hũ lớn: không lộ sớm, không kẹt, dọn khi rời trò', { skip: !chromium && 'không có Playwright', timeout: 90000 }, async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-human-')), app = create({ dir });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch();
  t.after(async () => { await b.close(); await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  for (const [width, height] of [[360, 740], [844, 390]]) {
    const p = await b.newPage({ viewport: { width, height } }), loi = [];
    p.on('pageerror', e => loi.push(e.message));
    await p.addInitScript(() => localStorage.setItem('omegavi_tuoi', 'du'));
    await p.goto(`http://127.0.0.1:${app.server.address().port}/`); await p.waitForFunction(() => window.huLon && typeof TILE !== 'undefined' && document.readyState === 'complete');
    await p.evaluate(() => { window.rungLan = 0; navigator.vibrate = () => (window.rungLan++, true); });
    await p.locator('[data-game="denlong"]').first().click(); await p.locator('#slBoard').waitFor();
    // Tro dang quay (slBusy, khong khoa #body): chua hien man, chua co bien bao
    await p.evaluate(() => { slBusy = true; TILE.anHu(1234567890, 100); noHu({ id: 'a', ten: 'Bạn', tro: 'denlong', chip: 5000 }); });
    await p.waitForTimeout(2600);
    assert.equal(await p.locator('#huLon').count(), 0, 'lộ lúc trò đang quay');
    assert.equal(await p.locator('#noHu.hien').count(), 0, 'biển báo lộ lúc trò đang quay');
    await p.evaluate(() => { slBusy = false; });
    await p.locator('#huLon').waitFor({ timeout: 5000 });
    // Khong chan bam, chu khong tran ngang, bien bao khong chong len man
    const r = await p.evaluate(() => { const s = document.querySelector('#huLon strong').getBoundingClientRect(), n = $('close').getBoundingClientRect();
      return { trai: s.left, phai: s.right, bam: !!document.elementFromPoint(n.x + n.width / 2, n.y + n.height / 2)?.closest('#close'), bien: getComputedStyle($('noHu')).visibility }; });
    assert.ok(r.bam, 'màn che nút Đóng'); assert.ok(r.trai >= 0 && r.phai <= width, `số chip tràn: ${r.trai}..${r.phai}`); assert.equal(r.bien, 'hidden');
    await p.locator('#close').click();
    await p.locator('#huLon').waitFor({ state: 'detached', timeout: 1000 });
    // Tat tieng thi khong rung; bat lai thi rung
    const rung = await p.evaluate(() => { rungLan = 0; w.calm = false; w.sound = false; huLon(500); const tat = rungLan; w.sound = true; huLon(500); return [tat, rungLan, document.querySelectorAll('#huLon').length]; });
    assert.deepEqual(rung, [0, 1, 1]);
    assert.deepEqual(loi, []);
    await p.close();
  }
});
