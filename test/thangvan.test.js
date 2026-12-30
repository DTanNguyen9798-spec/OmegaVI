// Hieu ung thang van chung (chi DEV: dev/thangvan.js, dev/phong-web.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm'), { spawnSync } = require('node:child_process');
const { mo } = require('./phong-do.js'), { xoaSau } = require('./win.js');
const ROOT = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), nghi = ms => new Promise(r => setTimeout(r, ms));
const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/pw-browsers/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f => { try { return f && fs.statSync(f).isFile(); } catch { return false; } });
const CAN_CHROME = { skip: !CHROME && 'không có Chrome/Chromium', timeout: 60000 };

for (const tro of ['lieng', 'demla'])
  test(`phòng chung ${tro}: kết quả mỗi ghế có tiền đặt thật, khớp sổ`, async t => {
    const m = await mo(t, undefined, undefined, tro), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'); await a.vao(); await b.vao(); await m.chia();
    const V = m.phong()[0].van; await m.xong();
    for (const [i, g] of V.ai.entries()) {
      const k = V.ket.find(x => x.ghe === i); assert.ok(Number.isInteger(k.dat) && k.dat >= (g.pid ? 1 : 0), JSON.stringify(k)); // Lieng: ghe tu dong khong co bai thi 0
      if (g.pid) { const so = m.app.q('SELECT dat, tra FROM pb_van_ng WHERE pid = ? AND van = ?').get(g.pid, V.id); assert.deepEqual([k.dat, k.lai], [so.dat, so.tra - so.dat]); }
    }
    assert.ok([a, b].every(x => V.ai.some(g => g.pid === x.uid)));
  });

// dev/phong-web.js trong hop vm: cau tra loi 1 dang choi, cau 2 van xong
function trang(ket) {
  const goi = [], nap = [], tra = [{ pha: 'choi' }, { pha: 'ket', ket: [ket] }].map((x, i) => ({ van: 'v1', choi: true, toi: 0, muc: 100, ver: i, con: 0, ...x }));
  const ctx = vm.createContext({
    document: { documentElement: { dataset: { api: '' } }, hidden: false }, performance, AbortSignal, clearTimeout, clearInterval, setInterval: () => 0, addEventListener() {},
    setTimeout: (f, ms) => ms === 900 ? 0 : setTimeout(f, 0), // khong tu hoi lai; hen 650 ms chay ngay
    fetch: async () => ({ ok: true, status: 200, json: async () => tra.shift() ?? {} }), TILE: { anHu: (hu, dat) => goi.push(['hu', hu, dat]) },
  });
  ctx.window = ctx; ctx.taiKhoan = { nguoi: () => ({ id: 1 }), napViMay: () => new Promise(r => nap.push(r)) }; ctx.celebrate = (...a) => goi.push(a);
  vm.runInContext(doc('dev/phong-web.js'), ctx);
  return { goi, nap, async xong() { ctx.phongChung.mo('lieng', () => {}); await nghi(20); await ctx.phongChung.gui('san'); await nghi(20); } };
}
test('phòng chung: celebrate nhận đúng tiền đặt, và chỉ sau khi nạp ví xong', async () => {
  const p = trang({ ghe: 0, lai: 570, dat: 400 }); await p.xong();
  assert.deepEqual(p.goi, [], 'ví chưa nạp xong thì chưa báo'); p.nap.forEach(r => r(true)); await nghi(20);
  assert.deepEqual(p.goi, [[570, 400]]);
  const hong = trang({ ghe: 0, lai: 570, dat: 400 }); await hong.xong(); hong.nap.forEach(r => r(false)); await nghi(20); assert.deepEqual(hong.goi, [], 'nạp ví không được thì không ghi đè số dư');
});
test('phòng chung: chỉ có tiền đặt thì không coi là nổ hũ; có hũ thì diễn hũ, không diễn thắng', async () => {
  const hu = trang({ ghe: 0, lai: 90, dat: 100, hu: 300 }); await hu.xong(); hu.nap.forEach(r => r(true)); await nghi(20); assert.deepEqual(hu.goi, [['hu', 300, 100]]);
  const thuong = trang({ ghe: 0, lai: -100, dat: 100 }); await thuong.xong(); thuong.nap.forEach(r => r(true)); await nghi(20); assert.deepEqual(thuong.goi, [[-100, 100]]);
});

// Chromium: trang nho chi co style.css, thangvan.css, thangvan.js va khung hop tro choi
function chrome(t, ma) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tv-')); xoaSau(t, dir);
  const u = f => require('node:url').pathToFileURL(path.join(ROOT, f)).href, f = path.join(dir, 't.html');
  fs.writeFileSync(f, `<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="${u('style.css')}"><link rel="stylesheet" href="${u('dev/thangvan.css')}">
<dialog id="dlg"><button id="close">×</button><div id="body"></div></dialog><pre id="ra"></pre>
<script>const $ = id => document.getElementById(id), w = { calm: true }, fmt = String; function celebrate() {} function stopReveal() {}</script>
<script src="${u('dev/thangvan.js')}"></script><script>$('dlg').showModal(); const ra = []; ${ma}; $('ra').textContent = JSON.stringify(ra);</script>`);
  const r = spawnSync(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', `--user-data-dir=${path.join(dir, 'ho-so')}`, '--window-size=360,800', '--virtual-time-budget=2000', '--dump-dom', require('node:url').pathToFileURL(f).href], { encoding: 'utf8', timeout: 45000 });
  const m = /<pre id="ra">([^<]+)<\/pre>/.exec(r.stdout); assert.ok(m, r.stderr); return JSON.parse(m[1]);
}
test('ván hoà, lỗ hay chia bài gỡ bảng thắng của ván trước', CAN_CHROME, t => {
  const ra = chrome(t, `for (const a of [[-10, 10], [0, 10], []]) { celebrate(1000, 10); ra.push(document.querySelectorAll('.tvan').length); celebrate(...a); ra.push(document.querySelectorAll('.tvan').length); }`);
  assert.deepEqual(ra, [1, 0, 1, 0, 1, 0]);
});
test('nút đóng nằm trên lớp phủ ở mọi bậc thắng', CAN_CHROME, t => {
  // lop phu khong nhan cu cham nen bat len de elementFromPoint soi dung thu tu ve. Nen chi co tu bac 2 (bac 3 toi dam), man quay hu nhan cham that
  const ra = chrome(t, `for (const net of [100, 1000]) { celebrate(net, 10); for (const e of document.querySelectorAll('.tv-nen, .tv-bang')) e.style.pointerEvents = 'auto';
      const r = $('close').getBoundingClientRect(); ra.push(!!document.querySelector('.tv-nen'), document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.id); }`);
  assert.deepEqual(ra, [true, 'close', true, 'close']);
});
