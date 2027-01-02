// Sanh chinh kieu moi (dev/sanhmoi.js): chi DEV. Phan trinh duyet chay Chrome that; may khong co Chrome thi bo qua
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawn } = require('node:child_process');
const { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js'), tinh = require('../tools/dong-goi-tinh.js');
const tam = (t, ten) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), ten)); t.after(() => fs.rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })); return d; };
const mo = async (t, tao, o = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sm-')), app = tao({ dir, ...o }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  return `http://127.0.0.1:${app.server.address().port}/`;
};

test('DEV nạp sảnh mới; máy chủ LIVE và gói LIVE không có; gói DEV tĩnh có', async t => {
  const dev = await mo(t, taoDev), live = await mo(t, create);
  assert.match(await (await fetch(dev)).text(), /dev\/chuga\.js[^]*dev\/sanhmoi\.css[^]*dev\/sanhmoi\.js/);
  assert.doesNotMatch(await (await fetch(live)).text(), /sanhmoi/);
  for (const f of ['dev/sanhmoi.js', 'dev/sanhmoi.css']) { assert.equal((await fetch(dev + f)).status, 200, f); assert.equal((await fetch(live + f)).status, 404, f); }
  const goi = path.join(tam(t, 'sm-goi-'), 'live'); dongGoi(goi);
  for (const f of fs.readdirSync(goi, { recursive: true })) { assert.doesNotMatch(f, /sanhmoi/); if (/\.(js|css|html)$/.test(f)) assert.doesNotMatch(fs.readFileSync(path.join(goi, f), 'utf8'), /sanhmoi|sm-than/, f); }
  const ra = path.join(tam(t, 'sm-tinh-'), 'tinh'); tinh.dongGoi(ra);
  assert.match(fs.readFileSync(path.join(ra, 'index.html'), 'utf8'), /dev\/chuga\.js"[^]*dev\/sanhmoi\.js"/);
  assert.ok(fs.existsSync(path.join(ra, 'dev/sanhmoi.js')) && fs.existsSync(path.join(ra, 'dev/sanhmoi.css')));
});

test('khung dọc (dev/khungdoc.js): chỉ DEV nạp và cho tự nhúng cùng nguồn; LIVE vẫn cấm nhúng', async t => {
  const dev = await mo(t, taoDev), live = await mo(t, create), d = await fetch(dev), l = await fetch(live);
  assert.match(await d.text(), /<head>(<link[^>]*cho\.css"><script[^>]*cho\.js"><\/script>)?<script src="\/dev\/khungdoc\.js">/); assert.doesNotMatch(await l.text(), /khungdoc/);
  assert.match(d.headers.get('content-security-policy'), /frame-ancestors 'self'.*frame-src 'self'/); assert.equal(d.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.match(l.headers.get('content-security-policy'), /frame-ancestors 'none'/); assert.equal(l.headers.get('x-frame-options'), 'DENY');
  assert.equal((await fetch(dev + 'dev/khungdoc.js')).status, 200); assert.equal((await fetch(live + 'dev/khungdoc.js')).status, 404);
});

const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/pw-browsers/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f => { try { return f && fs.statSync(f).isFile(); } catch { return false; } });
const nghi = ms => new Promise(r => setTimeout(r, ms));
async function moChrome(t) {
  const hoSo = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-')), p = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-proxy-server', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${hoSo}`, 'about:blank'], { stdio: 'ignore' });
  t.after(async () => { if (p.exitCode === null) { p.kill('SIGKILL'); await new Promise(r => p.once('exit', r)); } try { fs.rmSync(hoSo, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch {} });
  const doi = async (f, ten) => { for (let i = 0; i < 300; i++) { const x = await f(); if (x) return x; await nghi(50); } assert.fail(ten); };
  const cong = await doi(() => { try { return fs.readFileSync(path.join(hoSo, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }, 'Chrome không mở cổng điều khiển');
  const tab = await doi(async () => (await (await fetch(`http://127.0.0.1:${cong}/json/list`)).json()).find(x => x.type === 'page'), 'không có tab');
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; }); t.after(() => ws.close());
  let so = 0; const cho = new Map(), loi = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') loi.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); cho.get(m.id)?.(m); cho.delete(m.id); };
  const lenh = (method, params = {}) => new Promise(r => { cho.set(++so, r); ws.send(JSON.stringify({ id: so, method, params })); });
  await lenh('Runtime.enable'); await lenh('Page.enable');
  const chay = async x => { const r = await lenh('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.error || r.result.exceptionDetails) throw new Error(r.error?.message ?? r.result.exceptionDetails.exception?.description ?? 'loi'); return r.result.result.value; };
  return { lenh, chay, toiKhi: (x, ten) => doi(() => chay(x).catch(() => false), ten), loi };
}

// Phan nhin thay duoc cua cac khoi; tra ve danh sach loi bo cuc
const BO_CUC = `(() => {
  const hop = s => { const e = document.querySelector(s); if (!e || e.hidden || !e.getClientRects().length) return null; return e.getBoundingClientRect(); };
  const loi = [], ds = ['.sm-dinh', '.sm-thang', '.sm-chao', '.sm-cot', '.sm-noi', '.sm-hang>.mp-hu', '#lobby', '.bottom'].map(s => [s, hop(s)]).filter(x => x[1]);
  for (const [s, r] of ds) if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) loi.push('tràn màn ' + s);
  ds.forEach(([a, x], i) => ds.slice(i + 1).forEach(([b, y]) => { if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1) loi.push('đè ' + a + ' ' + b); }));
  if (document.documentElement.scrollWidth > innerWidth) loi.push('cuộn ngang cả trang');
  const ke = hop('#lobby'), o = document.querySelector('.sm-o>.tile').getBoundingClientRect();
  if (o.top < ke.top - 1 || o.bottom > ke.bottom + 1 || o.height < 80) loi.push('ô trò bị cắt ' + Math.round(o.height));
  for (const b of document.querySelectorAll('.sm-dinh button, .sm-dinh a')) { const r = b.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) loi.push('nút ngoài màn ' + b.textContent); }
  return loi;
})()`;

test('Chrome: đủ trò, đúng bố cục ba cỡ màn, loại, yêu thích, tìm kiếm, mở trò', { skip: !CHROME, timeout: 120000 }, async t => {
  const url = await mo(t, taoDev), c = await moChrome(t);
  await c.lenh('Page.navigate', { url }); await c.toiKhi("document.readyState === 'complete'", 'trang không tải');
  await c.chay("localStorage.setItem('omegavi_tuoi', 'du'); window.cu = 1"); await c.lenh('Page.reload');
  await c.toiKhi("!window.cu && document.readyState === 'complete' && !!document.querySelector('.sm-o>.tile')", 'không có sảnh mới');
  const dong = "document.getElementById('dlg').open && document.getElementById('dlg').close()";
  for (const [width, height, mobile] of [[1366, 768, false], [1920, 1080, false], [844, 390, true], [667, 375, true], [390, 844, true], [360, 640, true]]) {
    await c.lenh('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile }); await nghi(700);
    await c.chay(dong); await nghi(100);
    assert.deepEqual(await c.chay(BO_CUC), [], `${width}x${height}`);
  }
  await c.lenh('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false }); await nghi(500);
  const idO = "[...document.querySelectorAll('.sm-o>.tile>.play')].map(b => b.dataset.game)";
  const tat = await c.chay(idO);
  assert.deepEqual([...tat].sort(), (await c.chay('GAMES.map(g => g.id)')).sort(), 'đủ mọi trò, không lặp');
  for (const id of ['khongchien', 'thietgiap', 'texas']) assert.ok(tat.includes(id), id);
  // Cot loai
  await c.chay("document.querySelector('.sm-cot [data-cat=card]').click()");
  assert.deepEqual((await c.chay(idO)).sort(), (await c.chay("GAMES.filter(g => g.cat === 'card').map(g => g.id)")).sort());
  assert.equal(await c.chay("document.querySelector('.sm-cot [data-cat=card]').getAttribute('aria-pressed')"), 'true');
  // Yeu thich: bam sao tren o, roi loc
  await c.chay("document.querySelector('.sm-o [data-fav=texas]').click(); document.querySelector('.sm-cot [data-sm=thich]').click()");
  assert.deepEqual(await c.chay(idO), ['texas']);
  await c.chay("document.querySelector('.sm-cot [data-tab=daily]').click()");
  assert.equal(await c.chay("document.querySelectorAll('#lobby .cell').length"), 4);
  await c.chay("document.querySelector('.sm-cot [data-cat=all]').click()");
  // Cuon ngang giu cho khi sanh ve lai
  await c.chay("document.querySelector('.sm-o').scrollLeft = 600; lobby()");
  assert.ok(await c.chay("document.querySelector('.sm-o').scrollLeft > 500"), 'giữ chỗ cuộn');
  // Tim kiem
  await c.chay("document.querySelector('.bottom [data-open=search]').click()");
  await c.chay("const q = document.getElementById('q'); q.value = 'texas'; q.dispatchEvent(new Event('input'))");
  assert.equal(await c.chay("document.querySelector('#res [data-game]').dataset.game"), 'texas');
  await c.chay(dong);
  // Mo tro tu ke, tu logo canh nguoi don khach
  for (const [chon, id] of [['.sm-o [data-game=taixiu]', 'taixiu'], ['.sm-o [data-game=khongchien]', 'khongchien'], ['.sm-o [data-game=texas]', 'texas'], ['.sm-logo', 'luoi']]) {
    await c.chay(`document.querySelector('${chon}').click()`);
    await c.toiKhi(`document.getElementById('dlg').open && document.getElementById('dlg').classList.contains('g-${id}')`, `không mở được ${id}`);
    await c.chay(dong); await nghi(150);
  }
  // Dai nguoi thang: tin gia lap ghi ro, tin that cua may chu thi khong
  assert.ok(await c.chay("document.querySelectorAll('.sm-tin small').length >= 4"));
  await c.chay("noHu({ id: 7, ten: 'nguoichoi', tro: 'thantai', chip: 1234000 })");
  assert.equal(await c.chay("document.querySelector('.sm-tin').querySelector('small')"), null);
  assert.match(await c.chay("document.querySelector('.sm-tin').textContent"), /nguoic\*\*\*.*1\.234\.000/);
  assert.deepEqual(c.loi, []);
});

// Su kien le bat that (quan tri bat qua API), chip rat lon, thanh "BAN DEV" cua cua dien thoai, man rat nho
const vaoSanh = async (t, url, ngu) => {
  const c = await moChrome(t);
  await c.lenh('Page.navigate', { url }); await c.toiKhi("document.readyState === 'complete'", 'trang không tải');
  await c.chay(`localStorage.setItem('omegavi_tuoi', 'du'); ${ngu ? `localStorage.setItem('omegavi_lang', '${ngu}');` : ''} window.cu = 1`); await c.lenh('Page.reload');
  await c.toiKhi("!window.cu && document.readyState === 'complete' && !!document.querySelector('.sm-o>.tile')", 'không có sảnh mới');
  return c;
};
const co = async (c, width, height) => { await c.lenh('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 900 }); await nghi(700); };
const CO_NHO = [[1366, 768], [844, 390], [667, 375], [568, 320], [390, 844], [360, 640], [320, 568]];
// Moi nut cot loai, thanh duoi, hang tren phai nam tron trong man va trong khoi chua
const DU_NUT = `(() => {
  const loi = [], cot = document.querySelector('.sm-cot').getBoundingClientRect();
  for (const b of document.querySelectorAll('.sm-cot>.sm-loai')) { const r = b.getBoundingClientRect(); if (r.top < cot.top - 1 || r.bottom > cot.bottom + 1) loi.push('khuất loại ' + b.textContent); }
  for (const b of document.querySelectorAll('.sm-dinh .wallet button, .sm-dinh .wallet, .sm-dinh .tuoi18, .bottom button')) { const r = b.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)) loi.push('ngoài màn ' + (b.textContent || b.className).trim()); }
  return loi;
})()`;

test('Chrome: sự kiện lễ, quảng cáo ở đầu kệ, không bóp kệ; chip rất lớn; thanh BẢN DEV; màn rất nhỏ', { skip: !CHROME, timeout: 120000 }, async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sm-le-')), app = taoDev({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  const g = `http://127.0.0.1:${app.server.address().port}`, MK = 'mat-khau-dai-12345';
  await setAdmin(app, 'sep', MK); app.q("UPDATE admins SET vai = 'chu' WHERE key = 'sep'").run();
  const gui = async (p, b, cookie = '') => { const r = await fetch(g + p, { method: 'POST', headers: { origin: g, cookie, 'content-type': 'application/json' }, body: JSON.stringify(b) }); assert.equal(r.status, 200, p); return r.headers.getSetCookie().map(x => x.split(';')[0]).join('; '); };
  const ck = await gui('/api/admin/login', { name: 'sep', pass: MK }), nay = new Date().toLocaleDateString('sv');
  await gui('/api/admin/lh', { ma: 'noel', bat: true, ten: 'Giáng Sinh', loi: 'Đêm hội bên vịnh', tu: nay, den: nay, truoc: 7, sau: 1, hinh: '', thutu: 10, bia: '', lienket: '', nut: '' }, ck);
  const c = await vaoSanh(t, g + '/');
  await c.toiKhi("!!document.querySelector('.sm-o>.dle-sanh')", 'thẻ sự kiện không vào kệ');
  await c.chay("document.querySelector('.dle-pop .dle-dong')?.click()");
  assert.equal(await c.chay("document.querySelector('.sm-o').firstElementChild.className"), 'dle-sanh');
  await c.toiKhi("!!document.querySelector('.sm-le')", 'chữ sự kiện không lên dải');
  assert.match(await c.chay("document.querySelector('.sm-le').textContent"), /Giáng Sinh: Đêm hội bên vịnh$/);
  // Quang cao dau sanh cung dung dau ke
  assert.match(await c.chay("CFG.qc = [{ id: 1, ten: 'x', hinh: 'm', link: 'https://vi.du.example', vitri: 'dau' }]; lobby(); new Promise(r => queueMicrotask(() => r([...document.querySelector('.sm-o').children].slice(0, 2).map(e => e.className).join())))"), /qc-day/);
  await c.chay('CFG.qc = []; lobby()');
  // Chip, diem rat lon; ke khong bi bop; du nut
  await c.chay('w.chip = 2500000000; w.free = 1800000000; save()');
  const thu = async nhan => {
    for (const [width, height] of CO_NHO) {
      await co(c, width, height);
      await c.chay("document.querySelector('.dle-pop .dle-dong')?.click(); w.chip = 2500000000; w.free = 1800000000; save()"); await nghi(150);
      assert.deepEqual([...await c.chay(BO_CUC), ...await c.chay(DU_NUT)], [], `${nhan} ${width}x${height}`);
      assert.ok(await c.chay("document.querySelector('.sm-o').clientHeight") >= 100, `${nhan} kệ quá thấp ${width}x${height}`);
    }
  };
  await thu('sảnh');
  // Cua dien thoai chen thanh 33px len dau body
  await c.chay("document.body.insertAdjacentHTML('afterbegin', '<a id=\"thanhDt\" style=\"display:block;height:33px\">BẢN DEV</a>')");
  await thu('có thanh BẢN DEV');
  assert.deepEqual(c.loi, []);
});

test('Chrome: Yêu thích ở cột loại không lọc ngầm theo loại; chữ riêng của sảnh được dịch', { skip: !CHROME, timeout: 120000 }, async t => {
  const url = await mo(t, taoDev), c = await vaoSanh(t, url, 'en');
  await co(c, 1366, 768);
  await c.chay("w.fav = ['texas', 'taixiu']; save(); document.querySelector('.sm-cot [data-cat=card]').click(); document.querySelector('.sm-cot [data-sm=thich]').click()");
  assert.deepEqual((await c.chay("[...document.querySelectorAll('.sm-o>.tile>.play')].map(b => b.dataset.game)")).sort(), ['taixiu', 'texas']);
  const bat = "[...document.querySelectorAll('.sm-cot>[aria-pressed=true]')].map(b => b.dataset.sm || b.dataset.cat)";
  assert.deepEqual(await c.chay(bat), ['thich']);
  // Nut Yeu thich o thanh duoi van loc trong loai dang chon nhu app.js: phai to sang ca loai do
  await c.chay("document.querySelector('.sm-cot [data-cat=card]').click(); document.getElementById('fav').click()");
  assert.deepEqual(await c.chay(bat), ['card', 'thich']);
  assert.deepEqual(await c.chay("[document.querySelector('.sm-loi').textContent, document.querySelector('.sm-thang>b').textContent, document.querySelector('.sm-tin small').textContent]"), ['Take a seat at the table', 'Winners', 'simulated']);
});
