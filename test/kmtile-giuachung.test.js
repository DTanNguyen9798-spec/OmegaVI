// Khuyen mai nap bat dau (hay het) luc dang mo tro, tren Chromium that va may chu DEV tam: nguoi choi khong gap cau tu choi "Dong tro roi mo lai",
// tro tu mo lai o muc moi, noi ro muc do, khong tru chip va khong tu dat thay; bam lai la choi duoc. Khong van nao duoc tinh o muc cu.
// May khong co Chrome/Chromium thi bo qua; chi duong dan bang bien CHROME.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawn } = require('node:child_process');
const { taoDev } = require('../dev.js');
const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/pw-browsers/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f => { try { return f && fs.statSync(f).isFile(); } catch { return false; } });
const nghi = ms => new Promise(r => setTimeout(r, ms)), MO = { skip: !CHROME && 'không có Chrome/Chromium', timeout: 120000 };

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
async function moSanh(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmgc-')), app = taoDev({ dir, limits: { register: 1000 } });
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), kmTile: { bat: true, diem: 10 } }));
  const c = await moChrome(t);
  // Muc Casino Live cua DEV chi con cong ngoai (dev/banchung.js). Bai nay thu ban Live dung san (ban LIVE van co): chan tep do lai
  await c.lenh('Network.enable'); await c.lenh('Network.setBlockedURLs', { urls: ['*/dev/banchung*'] });
  await c.lenh('Page.navigate', { url: `http://127.0.0.1:${app.server.address().port}/` }); await c.toiKhi("document.readyState === 'complete'", 'trang không tải');
  const pid = await c.chay(`(async () => { localStorage.setItem('omegavi_tuoi', 'du'); const r = await fetch('/api/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'giua_chung', pass: 'mat-khau-thu-1' }) }); return (await r.json()).user.id; })()`);
  const doiVi = so => app.q("UPDATE players SET w = json_set(w, '$.chip', ?), ver = ver + 1 WHERE id = ?").run(so, pid); doiVi(1e6);
  await c.chay('window.cu = 1'); await c.lenh('Page.reload');
  await c.toiKhi("!window.cu && document.readyState === 'complete' && !!window.taiKhoan?.nguoi() && w.chip === 1e6", 'không vào được sảnh');
  // Ghi moi cau tra loi cua lenh choi: [ma trang thai, muc da gui]
  await c.chay("(() => { const g = window.fetch; window.ds = []; window.fetch = async (u, o) => { const r = await g(u, o); if (u === '/api/choi') ds.push([r.status, JSON.parse(o.body).cuoc.tile]); return r; }; })()");
  let gd = 0;
  const batDau = () => { const km = Number(app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, 1)").run().lastInsertRowid); app.q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1e9, 0, 'dang', ?)").run(++gd, pid, km, Date.now()); };
  const het = () => app.q("UPDATE nr_km SET tt = 'tra' WHERE pid = ?").run(pid);
  const muc = () => app.q("SELECT tro, json_extract(cb, '$.ap.tile') tile FROM choi_van WHERE pid = ? ORDER BY ver").all(pid).map(x => [x.tro, x.tile]);
  return { app, c, pid, doiVi, batDau, het, muc, tin: () => c.chay("document.querySelector('#body .msg').textContent"), chip: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(pid).w).chip };
}
const bam = (c, s) => c.chay(`document.querySelector('#body ${s}').click()`);

// [tro, dat cua truoc khi bam, nut dat, muc giam, tro nhieu buoc]
for (const [tro, truoc, nut, muc, buoc] of [['taixiu', '', '#tai', 87], ['baucua', "bets = { bau: 100 }; PLAY.baucua()", '#shake', 82], ['caothap', '', '#start', 86, 1], ['caothe', '', '#ctMua', 86], ['denlong', '', '#act', 86], ['vuontrai', '', '#act', 85]])
  test(`Chromium: ${tro}: khuyến mãi bắt đầu lúc đang mở trò thì trò tự mở lại, báo mức mới, không trừ chip; bấm lại là chơi được`, MO, async t => {
    const m = await moSanh(t), { c } = m; const cho = n => c.toiKhi(`ds.length >= ${n}`, 'chưa gửi lệnh');
    await c.chay(`play('${tro}'); stake = 100; ${truoc || `PLAY.${tro}()`}`);
    // Cham dup: bam ngay trong trang luc cau bao vua hien. Bam tu ngoai vao thi may nang tai de qua 800 ms chan cham dup (g/choi.js) va thanh mot cu bam that
    await c.chay(`new MutationObserver((_, o) => { if (!document.querySelector('#body .msg')?.textContent.startsWith('Tỉ lệ trả vừa đổi')) return; o.disconnect(); document.querySelector('#body ${nut}').click(); window.daDup = 1; }).observe(document.body, { childList: true, subtree: true, characterData: true })`);
    m.batDau(); await bam(c, nut); await cho(1);
    await c.toiKhi("/^Tỉ lệ trả vừa đổi\\. Tỉ lệ trả thật của bạn/.test(document.querySelector('#body .msg')?.textContent)", 'không báo mức mới');
    const e = await c.chay(`CFG.kmTile.tile.${tro}`), s = await m.tin();
    assert.equal(s, `Tỉ lệ trả vừa đổi. Tỉ lệ trả thật của bạn ở trò này: khoảng ${String(e).replace('.', ',')}%${buoc ? ' mỗi bước' : ''}.`);
    assert.deepEqual(await c.chay(`[TILE.nay.${tro}, $('dlg').open, stake, !!document.querySelector('#body .km-chu')]`), [e, true, 100, true], 'bảng trả đang hiện đúng mức mới');
    // Cu cham dup tu man cu khong duoc tinh la dong y muc moi
    await c.toiKhi('window.daDup', 'chưa chạm đúp'); await nghi(200); assert.deepEqual([(await c.chay('ds')).map(x => x[0]), m.chip(), m.muc()], [[400], 1e6, []]);
    // Bau Cua: dong ho tu lac nen mo lai tro thi cua dat da duoc cat, khong tu lac o muc moi; nguoi choi dat lai
    await nghi(800); if (truoc) { assert.deepEqual(await c.chay('bets'), {}); await c.chay(truoc); } await bam(c, nut); await cho(2);
    assert.deepEqual(await c.chay('ds'), [[400, null], [200, e]]); assert.deepEqual(m.muc(), [[tro, e]]); assert.deepEqual(c.loi, []);
  });

test('Chromium: khuyến mãi hết lúc đang mở trò: trò mở lại ở mức chung, bấm lại là chơi được', MO, async t => {
  const m = await moSanh(t), { c } = m; m.batDau(); await c.chay("dispatchEvent(new Event('online'))"); await c.toiKhi('!!CFG.kmTile', 'chưa có mức riêng');
  await c.chay("play('taixiu'); stake = 100"); m.het(); await bam(c, '#tai'); await c.toiKhi("document.querySelector('#body .msg')?.textContent === 'Tỉ lệ trả vừa đổi.'", 'không báo');
  assert.equal(await c.chay('TILE.nay.taixiu ?? null'), null); await nghi(900); await bam(c, '#tai'); await c.toiKhi('ds.length >= 2', 'chưa gửi'); assert.deepEqual(m.muc(), [['taixiu', null]]);
});

test('Chromium: Tiến Lên, Đếm Lá, Sâm Lốc, Phỏm: đổi mức cược thì dòng mức riêng vẫn còn, câu luật ghi đúng phế', MO, async t => {
  const m = await moSanh(t), { c } = m; m.batDau(); await c.chay("dispatchEvent(new Event('online'))"); await c.toiKhi('!!CFG.kmTile', 'chưa có mức riêng');
  for (const [tro, dong, phe] of [['tienlen', /thật của bạn ở trò này: khoảng 85%/, 'trừ 15% phế'], ['demla', /Mức phế của bạn ở trò này: 15% trên chip thắng/, 'trừ 15% phế'], ['samloc', /thật của bạn ở trò này: khoảng 85%/], ['phom', /thật của bạn ở trò này: khoảng 85%/, 'trừ 15% phế']]) {
    await c.chay(`play('${tro}')`); const xem = () => c.chay("[[...document.querySelectorAll('#body .km-chu')].map(x => x.textContent), document.querySelector('#body').textContent, stake]");
    const [a, , cu] = await xem(); assert.equal(a.length, 1, tro); assert.match(a[0], dong);
    await c.chay("[...document.querySelectorAll('#body [data-stake]')].find(b => +b.dataset.stake !== stake).click()");
    const [b, chu, moi] = await xem(); assert.notEqual(moi, cu, tro); assert.deepEqual(b, a, tro); if (phe) assert.ok(chu.includes(phe), tro);
  }
  assert.deepEqual(c.loi, []);
});

test('Chromium: đang tự quay mà khuyến mãi bắt đầu: dừng tự quay, không ván nào tính ở mức người chơi chưa thấy', MO, async t => {
  const m = await moSanh(t), { c } = m; await c.chay("play('denlong'); stake = 100; slAuto = 50; slSpin()"); await c.toiKhi('ds.length >= 1', 'chưa quay'); m.batDau();
  // Van dau co khi trung vong quay mien phi (khoang 2%), dien lau hon thoi gian cho: cham khung de bo qua phan dien, nhu nguoi choi
  await c.toiKhi("(slBusy && $('slBoard')?.onclick(), /^Tỉ lệ trả vừa đổi/.test(document.querySelector('#body .msg')?.textContent))", 'không báo mức mới');
  assert.deepEqual(await c.chay('[slAuto, slBusy]'), [0, false]); const n = m.muc().length; await nghi(2500); assert.equal(m.muc().length, n); assert.ok(m.muc().every(x => x[1] === null));
});

test('Chromium: nạp rồi nhận khuyến mãi ở nơi khác (ví đổi phiên bản): chỉ nạp lại ví một lần, mở lại trò là đúng mức mới, không bị từ chối thêm vì mức', MO, async t => {
  const m = await moSanh(t), { c } = m; await c.chay("play('taixiu'); stake = 100"); m.doiVi(2e6); m.batDau();
  await bam(c, '#tai'); await c.toiKhi("ds.length === 1 && !$('dlg').open && w.chip === 2e6", 'không nạp ví mới'); await c.chay("play('taixiu')");
  assert.match(await c.chay("document.querySelector('#body .km-chu').textContent"), /Tỉ lệ trả thật của bạn ở trò này: khoảng 87%/);
  await bam(c, '#tai'); await c.toiKhi('ds.length >= 2', 'chưa gửi'); assert.deepEqual(await c.chay('ds'), [[409, null], [200, 87]]);
});

test('Chromium: bàn Live: khuyến mãi bắt đầu lúc đang mở bàn thì lần bị từ chối đồng bộ mức ngay, mở lại bàn là đặt được', MO, async t => {
  const m = await moSanh(t), { c } = m;
  await c.chay("(() => { const g = window.fetch; window.lv = []; window.fetch = async (u, o) => { const r = await g(u, o); if (u === '/api/live/dat') lv.push([r.status, JSON.parse(o.body).tile]); return r; }; })()");
  const vaoBan = async () => {
    await c.chay("play('live')").catch(() => {});
    await c.toiKhi("!!document.querySelector('[data-live=xocdia]')", 'không thấy sảnh Live'); await c.chay("document.querySelector('[data-live=xocdia]').click()");
    await c.toiKhi("!!document.querySelector('.lvr [data-cua=chan]')", 'không vào được bàn');
  };
  const dat = async n => {
    await c.toiKhi("(() => { const b = document.querySelector('.lvr [data-cua=chan]'); if (lv.length >= " + n + ") return true; if (b && !b.disabled && !(Date.now() - window.bamLuc < 700)) { window.bamLuc = Date.now(); b.click(); } return false; })()", 'không gửi được lệnh đặt');
  };
  await vaoBan();
  await c.chay("taiKhoan.chuyen('live/nap', { so: 5000 })");
  m.batDau(); await dat(1);
  await c.toiKhi('!!CFG.kmTile?.tile?.xocdia', 'không đồng bộ mức sau khi bị từ chối');
  assert.deepEqual(await c.chay('lv[0]'), [400, null]);
  await c.chay("$('dlg').close()"); await nghi(500);
  await vaoBan(); await c.chay("taiKhoan.chuyen('live/nap', { so: 5000 })"); await c.chay('lv.length = 0'); await dat(1); // roi ban thi chip tu ve vi
  assert.deepEqual(await c.chay('lv[0]'), [200, await c.chay('CFG.kmTile.tile.xocdia')]); assert.deepEqual(c.loi, []);
});

test('Chromium: Đếm Lá: vẽ lại bàn sau khi chia và đánh vẫn ghi mức phế của người đó, không quay về 5%', MO, async t => {
  const m = await moSanh(t), { c } = m; m.batDau(); await c.chay("dispatchEvent(new Event('online'))"); await c.toiKhi('!!CFG.kmTile', 'chưa có mức riêng');
  await c.chay("play('demla'); document.querySelector('#pb-rieng').click(); stake = 10"); // ban mot nguoi, khong phai phong chung
  const ghi = "[[...document.querySelectorAll('#body .tl-rules li')].map(x => x.textContent).find(x => x.includes('phế')), document.querySelectorAll('#body .km-chu').length, /Mức phế của bạn ở trò này: 15%/.test(document.querySelector('#body .km-chu')?.textContent)]";
  const dung = async () => { const [li, n, co] = await c.chay(ghi); assert.match(li, /trừ 15% phế/); assert.deepEqual([n, co], [1, true]); };
  await dung();
  await bam(c, '#tl-deal'); await c.toiKhi("!!w.live.demla?.van && !!document.querySelector('#body .tl-felt .tl-pot')", 'chưa chia bài'); await dung();
  await c.chay('tlRender()'); await dung(); assert.deepEqual(c.loi, []);
});

test('Chromium: Phỏm, Liêng, Mậu Binh: chia, đánh, xong ván rồi vẽ lại vẫn ghi đúng một dòng mức riêng', MO, async t => {
  const m = await moSanh(t), { c } = m; m.batDau(); await c.chay("dispatchEvent(new Event('online'))"); await c.toiKhi('!!CFG.kmTile', 'chưa có mức riêng');
  // [tro, nut chia, cac nut de di het van]
  for (const [tro, chia, di] of [['lieng', '#deal', ['#lgTheo']], ['maubinh', '#deal', ['#mbGoi', '#mbChot']], ['phom', '#pm-deal', ['#pm-draw', '#pm-out']]]) {
    await c.chay(`play('${tro}'); document.querySelector('#pb-rieng')?.click(); stake = 10`);
    const dung = async buoc => (x => assert.ok(x.length === 1 && /thật của bạn ở trò này/.test(x[0]), `${tro}: ${buoc}: ${JSON.stringify(x)}`))(await c.chay("[...document.querySelectorAll('#body .km-chu')].map(x => x.textContent)"));
    await dung('mở trò');
    await bam(c, chia); await c.toiKhi(`!!w.live.${tro} && !!document.querySelector('#body ${di[0]}')`, `${tro}: chưa chia bài`); await dung('vừa chia');
    for (let i = 0; i < 300 && !(await c.chay(`w.live.${tro}.done && !!document.querySelector('#body ${chia}')`)); i++) {
      // Phom: la dau tien con danh duoc; Lieng, Mau Binh: bam lan luot cac nut cua van
      await c.chay(`(() => { const ds = ${JSON.stringify(di)}; if (document.querySelector('#body #pm-out')?.disabled) for (const b of document.querySelectorAll('#body [data-pm]')) { if (!document.querySelector('#body #pm-out').disabled) break; document.querySelector('#body [data-pm="' + b.dataset.pm + '"]')?.click(); }
        for (const s of ds) { const b = document.querySelector('#body ' + s); if (b && !b.disabled) { b.click(); break; } } })()`);
      if (tro === 'maubinh') await c.chay("document.querySelector('#body #mbChot:not([disabled])')?.click()");
      await nghi(400); await dung(`đang đánh, nước ${i}`);
    }
    assert.ok(await c.chay(`w.live.${tro}.done`), `${tro}: ván chưa xong`); await nghi(1500); await dung('xong ván');
    await c.chay(`[...document.querySelectorAll('#body [data-stake]')].find(b => +b.dataset.stake !== stake)?.click()`); await dung('đổi mức cược');
  }
  assert.deepEqual(c.loi, []);
});
