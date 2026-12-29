// Khuyen mai giam ti le tra bat dau giua van o ban Live chung va ban VIP: khong nhan cuoc o muc nguoi choi chua thay, va khong ket o cau tu choi (live.js, g/live.js, banvip-web.js). Chi DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), { spawn } = require('node:child_process');
const { taoDev } = require('../dev.js'), NR = require('../naprut.js'), VIP = 'longho-vip';
const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/pw-browsers/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f => { try { return f && fs.statSync(f).isFile(); } catch { return false; } });
const nghi = ms => new Promise(r => setTimeout(r, ms)), MO = { skip: !CHROME && 'không có Chrome/Chromium', timeout: 120000 };
const doi = async (f, ten) => { for (let i = 0; i < 600; i++) { const x = await f(); if (x) return x; await nghi(25); } assert.fail(ten); };

// May chu DEV, mot nguoi hang VIP co 100.000 chip o ban
async function mo(t, dat = 6000) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmdm-')), app = taoDev({ dir, limits: { register: 1000 }, live: { mucBan: {}, nhip: { dat, khoa: 40, xem: 60, dien: .01, gom: 10 } } });
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const o = `http://127.0.0.1:${app.server.address().port}`, { q } = app;
  const goi = async (p, body, cookie = '') => { const r = await fetch(`${o}/api/${p}`, { method: body ? 'POST' : 'GET', headers: { origin: o, cookie, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); return { status: r.status, json: await r.json(), ck: r.headers.getSetCookie().at(-1)?.split(';')[0] }; };
  q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(q('SELECT json FROM config').get().json), kmTile: { bat: true, diem: 10 } }));
  await require('../server.js').setAdmin(app, 'quan_ly', 'mat-khau-thu-1'); const ad = await goi('admin/login', { name: 'quan_ly', pass: 'mat-khau-thu-1' });
  assert.equal((await goi('admin/nr/cau', { reason: 'thử nghiệm', ...structuredClone(NR.CAU), vip: { dong: 100000, bac: 200000, vang: 300000, kimcuong: 400000 } }, ad.ck)).status, 200);
  const r = await goi('register', { name: 'doi_muc', pass: 'mat-khau-thu-1' }), pid = r.json.user.id, a = (p, b) => goi(p, b && { uid: pid, ...b }, r.ck);
  await a('ch/tuoi', { du18: true }); const l = (await a('nr/nap', { key: crypto.randomUUID(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: 5000000 })).json.lenh; await a('nr/chuyen', { key: crypto.randomUUID(), tk: l.tk.id, tien: 5000000, nd: l.ma });
  q("UPDATE players SET w = json_set(w, '$.chip', 1000000) WHERE id = ?").run(pid);
  const nap = await a('live/nap', { ver: q('SELECT ver FROM players WHERE id = ?').get(pid).ver, so: 100000 }); assert.equal(nap.status, 200, nap.json.error);
  // Cac goi 'toi' cua mot ban
  const ngoi = async ban => { const s = await fetch(`${o}/api/live/nghe?ban=${ban}`, { headers: { cookie: r.ck } }), toi = []; assert.equal(s.status, 200); (async () => { let c = ''; for await (const x of s.body.pipeThrough(new TextDecoderStream())) { c += x; const l = c.split('\n\n'); c = l.pop(); for (const g of l) { const m = /event:toi\ndata:(.*)/.exec(g); if (m) toi.push(JSON.parse(m[1])); } } })().catch(() => {}); return toi; };
  const batDau = () => { const km = Number(q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, 1)").run().lastInsertRowid); q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1e9, 0, 'dang', ?)").run(crypto.randomInt(1e9), pid, km, Date.now()); };
  const sanSang = ban => doi(() => { const b = app.casino.ban[ban]; return b.pha === 'dat' && b.den - Date.now() > 3500 && b; }, 'bàn không mở ván');
  return { app, a, o, pid, ck: r.ck, ngoi, batDau, sanSang, cuoc: () => q('SELECT ban, tile, dat FROM lv_cuoc WHERE pid = ? ORDER BY van').all(pid).map(x => ({ ...x })), chip: () => q('SELECT chip FROM lv_vi WHERE pid = ?').get(pid).chip };
}

test('máy chủ: người đang có mức riêng phải gửi kèm tile; từ chối thì đẩy ngay mức đang áp cho trang; cược đã nhận giữ mức cũ', async t => {
  const m = await mo(t), toi = await m.ngoi(VIP), b = await m.sanSang(VIP); await doi(() => toi.length, 'chưa có gói toi');
  assert.equal(toi.at(-1).tile, null); const dat = them => m.a('live/dat', { ban: VIP, van: b.van, ma: crypto.randomUUID(), cua: { d: 100 }, ...them });
  m.batDau(); const n = toi.length; let r = await dat(); assert.deepEqual([r.status, r.json.doiMuc], [400, true], 'không kèm tile'); assert.equal(m.chip(), 1e5);
  await doi(() => toi.length > n, 'không đẩy mức mới'); const muc = toi.at(-1).tile; assert.ok(muc < 97); assert.equal(toi.at(-1).rieng, muc);
  r = await dat({ tile: null }); assert.deepEqual([r.status, r.json.doiMuc], [400, true]);
  r = await dat({ tile: muc }); assert.equal(r.status, 200, r.json.error); assert.equal(r.json.tile, muc);
  m.app.q("UPDATE nr_km SET tt = 'tra'").run(); r = await dat(); assert.equal(r.status, 400, 'ván này vẫn là mức riêng'); r = await dat({ tile: muc }); assert.equal(r.status, 200);
  assert.deepEqual(m.cuoc(), [{ ban: VIP, tile: muc, dat: 200 }]);
});

test('máy chủ: người không có mức riêng vẫn đặt được khi không kèm tile; mức chung quản trị đặt có trong gói toi', async t => {
  const m = await mo(t), { q } = m.app; q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(q('SELECT json FROM config').get().json), tile: { longho: 95 } }));
  const toi = await m.ngoi(VIP), b = await m.sanSang(VIP); await doi(() => toi.length, 'chưa có gói toi'); assert.ok(toi.every(x => x.tile === 95 && x.rieng === null));
  const r = await m.a('live/dat', { ban: VIP, van: b.van, ma: crypto.randomUUID(), cua: { d: 100 } }); assert.equal(r.status, 200, r.json.error);
});

async function moTrang(t, m, duong) {
  const hoSo = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-')), p = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-proxy-server', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${hoSo}`, 'about:blank'], { stdio: 'ignore' });
  t.after(async () => { if (p.exitCode === null) { p.kill('SIGKILL'); await new Promise(r => p.once('exit', r)); } try { fs.rmSync(hoSo, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch {} });
  const cong = await doi(() => { try { return fs.readFileSync(path.join(hoSo, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }, 'Chrome không mở cổng điều khiển');
  const tab = await doi(async () => (await (await fetch(`http://127.0.0.1:${cong}/json/list`)).json()).find(x => x.type === 'page'), 'không có tab');
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; }); t.after(() => ws.close());
  let so = 0; const cho = new Map(), loi = [];
  ws.onmessage = e => { const x = JSON.parse(e.data); if (x.method === 'Runtime.exceptionThrown') loi.push(x.params.exceptionDetails.exception?.description ?? x.params.exceptionDetails.text); cho.get(x.id)?.(x); cho.delete(x.id); };
  const lenh = (method, params = {}) => new Promise(r => { cho.set(++so, r); ws.send(JSON.stringify({ id: so, method, params })); });
  await lenh('Runtime.enable'); await lenh('Page.enable'); const [name, value] = m.ck.split('='); await lenh('Network.setCookie', { name, value, url: m.o });
  // ds: [ma trang thai, tile da gui] cua moi lenh dat
  await lenh('Page.addScriptToEvaluateOnNewDocument', { source: "localStorage.setItem('omegavi_tuoi', 'du'); { const g = window.fetch; window.ds = []; window.rut = 0; window.fetch = async (u, o) => { const r = await g(u, o); if (String(u).includes('live/dat')) ds.push([r.status, JSON.parse(o.body).tile]); if (String(u).includes('live/rut')) rut++; return r; }; }" });
  const chay = async x => { const r = await lenh('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.error || r.result.exceptionDetails) throw new Error(r.error?.message ?? r.result.exceptionDetails.exception?.description ?? 'loi'); return r.result.result.value; };
  // Muc Casino Live cua DEV chi con cong ngoai (dev/banchung.js). Bai nay thu ban Live dung san (ban LIVE van co): chan tep do lai
  await lenh('Network.enable'); await lenh('Network.setBlockedURLs', { urls: ['*/dev/banchung*'] });
  await lenh('Page.navigate', { url: m.o + duong });
  return { chay, loi, toiKhi: (x, ten) => doi(() => chay(x).catch(() => false), ten) };
}

test('Chromium: bàn VIP: khuyến mãi bắt đầu giữa ván thì cú bấm bị từ chối, trang ghi mức mới, bấm lại mới nhận', MO, async t => {
  const m = await mo(t), c = await moTrang(t, m, '/banvip.html'), nut = "document.querySelector('[data-cua=d]')";
  await c.toiKhi(`!!${nut} && !${nut}.disabled`, 'chưa đặt được'); await m.sanSang(VIP); await c.toiKhi(`!${nut}.disabled`, 'chưa đặt được');
  assert.equal(await c.chay("$('tyLe').hidden"), true); m.batDau(); await c.chay(`${nut}.click()`);
  await c.toiKhi("/^Tỉ lệ trả vừa đổi\\. Tỉ lệ trả thật của bạn/.test($('bao').textContent)", 'không báo mức mới'); await c.toiKhi('ds.length === 1', 'thừa lệnh');
  await c.chay(`${nut}.click()`); await nghi(150); assert.deepEqual([await c.chay('ds'), m.cuoc()], [[[400, null]], []], 'chạm đúp không tính');
  const chu = await c.chay("$('tyLe').hidden ? '' : $('tyLe').textContent"); assert.match(chu, /khoảng [\d,]+%/); const muc = Number(/khoảng ([\d,]+)%/.exec(chu)[1].replace(',', '.'));
  await nghi(900); assert.equal(await c.chay('ds.length'), 1, 'không tự gửi lại'); await c.toiKhi(`!${nut}.disabled`, 'nút khóa'); await c.chay(`${nut}.click()`); await c.toiKhi('ds.length === 2', 'chưa gửi');
  assert.deepEqual(await c.chay('ds'), [[400, null], [200, muc]]); assert.deepEqual(m.cuoc(), [{ ban: VIP, tile: muc, dat: 100 }]); assert.deepEqual(c.loi, []);
});

for (const het of [false, true]) test(`Chromium: bàn Live chung: khuyến mãi ${het ? 'hết' : 'bắt đầu'} lúc đang ngồi thì bàn tự mở lại ở mức mới, chip ở lại bàn, không tự đặt; bấm lại là được`, MO, async t => {
  const m = await mo(t); if (het) m.batDau(); const c = await moTrang(t, m, '/'), nut = "document.querySelector('.lvr [data-cua=d]')", tile = 'TILE.nay.longho ?? null';
  await c.toiKhi("!!window.taiKhoan?.nguoi() && !!document.querySelector('[data-live=longho]')", 'không vào được sảnh'); await c.chay("document.querySelector('[data-live=longho]').click()");
  await c.toiKhi("$('lvGio')?.dataset.pha === 'dat' && $('lvChip').textContent === '100.000'", 'không vào được bàn'); await m.sanSang('longho'); await c.toiKhi("$('lvGio').dataset.pha === 'dat'", 'chưa mở ván');
  const cu = await c.chay(tile), luat = await c.chay("document.querySelector('.lv-luat p').textContent"); assert.equal(cu === null, !het);
  if (het) m.app.q("UPDATE nr_km SET tt = 'tra'").run(); else m.batDau();
  await c.chay(`document.querySelector('.lvr').cu = 1; ${nut}.click()`); await c.toiKhi("$('lvTin')?.textContent.startsWith('Tỉ lệ trả vừa đổi.') && !document.querySelector('.lvr').cu", 'bàn không mở lại');
  const moi = await c.chay(tile); assert.notEqual(moi, cu); assert.notEqual(await c.chay("document.querySelector('.lv-luat p').textContent"), luat);
  assert.equal(await c.chay("$('lvTin').textContent"), het ? 'Tỉ lệ trả vừa đổi.' : `Tỉ lệ trả vừa đổi. Tỉ lệ trả thật của bạn ở trò này: khoảng ${String(moi).replace('.', ',')}%.`);
  await c.toiKhi("$('lvChip').textContent === '100.000' && $('lvGio').dataset.pha === 'dat'", 'mất chip ở bàn'); await nghi(600);
  assert.deepEqual([await c.chay('[ds, rut, $("dlg").open, $("lvNap").hidden]'), m.cuoc(), m.chip()], [[[[400, cu]], 0, true, true], [], 1e5]);
  await m.sanSang('longho'); await c.toiKhi("$('lvGio').dataset.pha === 'dat'", 'chưa mở ván'); await c.chay(`${nut}.click()`); await c.toiKhi('ds.length === 2', 'chưa gửi');
  assert.deepEqual(await c.chay('ds'), [[400, cu], [200, moi]]); assert.deepEqual(m.cuoc().map(x => [x.ban, x.tile]), [['longho', moi]]); assert.deepEqual(c.loi, []);
});
