// Khuyen mai bat dau hay het giua me ca (choi.js banCa): bien lai ghi mot muc cho ca me nen phai keo luoi truoc khi ban o muc moi; hu ghi dung.
// Thuyen o muc giam: cap ben som nhan it hon tien dat thi man choi phai noi ro (mini.js). Chi DEV. Phan Chromium bo qua khi may khong co trinh duyet
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawn } = require('node:child_process');
const crypto = require('node:crypto'), { taoDev } = require('../dev.js'), { nap } = require('../maychoi.js');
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
async function mo(t, cfg0 = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmme-')), app = taoDev({ dir, limits: { register: 1000 } });
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const cfg = x => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), ...x })), goc = `http://127.0.0.1:${app.server.address().port}`;
  cfg({ kmTile: { bat: true, diem: 5 }, ...cfg0 });
  let gd = 0;
  const batDau = pid => { const km = Number(app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, 1)").run().lastInsertRowid); app.q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1e9, 0, 'dang', ?)").run(++gd, pid, km, Date.now()); };
  const het = pid => app.q("UPDATE nr_km SET tt = 'tra' WHERE pid = ?").run(pid), /* tren 1 trieu: duoi muc do trang DEV tu bu chip */ chip = pid => app.q("UPDATE players SET w = json_set(w, '$.chip', 2000000), ver = ver + 1 WHERE id = ?").run(pid);
  const cb = pid => JSON.parse(app.q("SELECT cb FROM choi_van WHERE pid = ? AND cb IS NOT NULL AND json_extract(cuoc, '$.viec') = 'keo' ORDER BY ver DESC").get(pid).cb);
  return { app, cfg, goc, batDau, het, chip, cb };
}

const L = nap(), ca = L('luLoai()[0].id'), muc = L('luSanhDs()[0].muc[0]'), HU = { n: 1000, x: 10 };
const ti = tile => JSON.parse(L(`TILE.ap(${JSON.stringify(tile === undefined ? {} : { luoi: tile })}, 'luoi'); { const x = JSON.stringify(luLoai().map(luChet)); TILE.ap({}, 'luoi'); x; }`));
async function khach(m) {
  const goi = async (method, p, body, cookie = '') => { const r = await fetch(`${m.goc}/api/${p}`, { method, headers: { origin: m.goc, cookie, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); return { status: r.status, json: await r.json(), ck: r.headers.getSetCookie().at(-1)?.split(';')[0] }; };
  const r = await goi('POST', 'register', { name: 'me_ca', pass: 'mat-khau-thu-1' }), id = r.json.user.id; m.chip(id);
  const choi = cuoc => goi('POST', 'choi', { uid: id, ver: m.app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, ma: crypto.randomUUID(), tro: 'luoi', cuoc }, r.ck);
  const vi = () => JSON.parse(m.app.q('SELECT w FROM players WHERE id = ?').get(id).w);
  return { id, vi, keo: () => choi({ viec: 'keo' }), ban: async (tile, hu = null) => { const r = await choi({ viec: 'ban', dan: [[muc, ca, 0]], ti: ti(tile), hu }); return [r.status, r.json.error]; } };
}
const DOI = [400, 'Tỉ lệ trả vừa đổi. Kéo lưới, đóng trò rồi mở lại.'], DUOC = [200, undefined];

test('me ca o muc rieng: bien lai ghi muc hu that, khong phai null', async t => {
  const m = await mo(t, { tile: { 'hu:luoi': { ...HU, bat: true } } }), a = await khach(m); m.batDau(a.id);
  assert.deepEqual(await a.ban(90.5, HU), DUOC); assert.equal((await a.keo()).status, 200);
  const { ap } = m.cb(a.id); assert.deepEqual([ap.tile, ap.hu, ap.rieng], [90.5, HU, true]);
});

test('khuyen mai bat dau, doi diem, het giua me: tu choi va khong tru chip; keo luoi roi ban duoc, moi me mot muc', async t => {
  const m = await mo(t), a = await khach(m);
  assert.deepEqual(await a.ban(), DUOC); m.batDau(a.id);
  let v = a.vi(); assert.deepEqual(await a.ban(90.5), DOI); assert.deepEqual(a.vi(), v);
  assert.equal((await a.keo()).status, 200); assert.equal(m.cb(a.id).ap?.rieng, undefined);
  assert.deepEqual(await a.ban(90.5), DUOC); assert.deepEqual(await a.ban(90.5), DUOC, 'muc khong doi thi ban tiep duoc');
  m.cfg({ kmTile: { bat: true, diem: 3 } }); assert.deepEqual(await a.ban(92.5), DOI);
  assert.equal((await a.keo()).status, 200); assert.equal(m.cb(a.id).ap.tile, 90.5);
  assert.deepEqual(await a.ban(92.5), DUOC); m.het(a.id);
  v = a.vi(); assert.deepEqual(await a.ban(), DOI); assert.deepEqual(a.vi(), v);
  assert.equal((await a.keo()).status, 200); assert.equal(m.cb(a.id).ap.tile, 92.5);
  assert.deepEqual(await a.ban(), DUOC);
});

test('nguoi khong co khuyen mai: quan tri doi muc chung giua me van ban tiep duoc nhu cu', async t => {
  const m = await mo(t), a = await khach(m); assert.deepEqual(await a.ban(), DUOC);
  m.cfg({ tile: { luoi: 93 } }); assert.deepEqual(await a.ban(93), DUOC); m.cfg({ tile: {} }); assert.deepEqual(await a.ban(), DUOC);
});

async function moTrang(t) {
  const m = await mo(t), c = await moChrome(t);
  await c.lenh('Page.navigate', { url: m.goc + '/' }); await c.toiKhi("document.readyState === 'complete'", 'trang không tải');
  const pid = await c.chay(`(async () => { localStorage.setItem('omegavi_tuoi', 'du'); const r = await fetch('/api/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'giua_me', pass: 'mat-khau-thu-1' }) }); return (await r.json()).user.id; })()`); m.chip(pid);
  const taiLai = async () => {
    await c.chay('window.cu = 1'); await c.lenh('Page.reload'); await c.toiKhi("!window.cu && document.readyState === 'complete' && !!window.taiKhoan?.nguoi() && w.chip > 1e6", 'không vào được sảnh');
    await c.chay("(() => { const g = window.fetch; window.ds = []; window.fetch = async (u, o) => { const r = await g(u, o); if (u === '/api/choi') { const j = await r.clone().json(); ds.push([JSON.parse(o.body).cuoc.viec, r.status, j.error]); } return r; }; })()");
  };
  await taiLai();
  const ban = async () => { const n = await c.chay('ds.length'); await c.chay('luShoot(luBet); luHit(luBet, luLoai()[0], undefined, null)'); await c.toiKhi(`ds.length > ${n}`, 'chưa gửi loạt'); await nghi(150); return c.chay('ds.at(-1)'); };
  const sach = async () => { assert.equal(await c.chay('w.chip - luChip()'), 0, 'còn chip bị giữ chỗ'); assert.equal(await c.chay('w.chip'), JSON.parse(m.app.q('SELECT w FROM players WHERE id = ?').get(pid).w).chip); assert.deepEqual(c.loi, []); };
  return { ...m, c, pid, taiLai, ban, sach };
}

test('Chromium: ban ca: khuyen mai bat dau roi het giua me: dong tro mo lai la ban duoc, khong giu chip treo', MO, async t => {
  const m = await moTrang(t), { c } = m; await c.chay("play('luoi')"); assert.equal((await m.ban())[1], 200);
  for (const doi of [m.batDau, m.het]) {
    doi(m.pid); const r = await m.ban(); assert.deepEqual(r, ['ban', ...DOI]); await c.toiKhi(`$('lu-msg').textContent === ${JSON.stringify(DOI[1])}`, 'không hiện lời từ chối'); await m.sach();
    await c.chay("$('dlg').close()"); await nghi(100); await c.chay("play('luoi')"); await c.toiKhi("ds.at(-1)[0] === 'keo'", 'chưa kéo lưới'); assert.equal((await m.ban())[1], 200); await m.sach();
  }
});

test('Chromium: ban ca: tai lai trang con me o muc cu: bao keo luoi, bam nut Keo luoi la ban duoc', MO, async t => {
  const m = await moTrang(t), { c } = m; await c.chay("play('luoi')"); assert.equal((await m.ban())[1], 200);
  m.batDau(m.pid); await m.taiLai(); await c.toiKhi('!!CFG.kmTile', 'chưa có mức riêng'); await c.chay("$('dlg').close()"); await c.toiKhi('TILE.nay.luoi === 90.5', 'mức riêng chưa áp'); await c.chay("play('luoi')");
  assert.deepEqual(await m.ban(), ['ban', ...DOI]); await c.toiKhi(`$('lu-msg').textContent === ${JSON.stringify(DOI[1])}`, 'không hiện lời từ chối'); await m.sach();
  await c.chay("$('lu-haul').click()"); await c.toiKhi("ds.at(-1)[0] === 'keo'", 'nút không kéo lưới'); await nghi(150);
  assert.equal((await m.ban())[1], 200); await m.sach(); assert.equal(m.cb(m.pid).ap?.rieng, undefined);
});

test('Chromium: thuyen: cap ben luc he so khong qua 1 thi co canh bao, muc thuong thi khong', MO, async t => {
  const { c } = await moTrang(t);
  const xem = (tile, n) => c.chay(`w.live.thuyen = { bet: 100, lv: 'em', n: ${n}${tile ? `, tile: ${tile}` : ''} }; play('thuyen'); PLAY.thuyen(); [document.querySelector('#body .msg').textContent, $('take').disabled, $('take').textContent]`);
  let r = await xem(90, 1); assert.match(r[0], /đang giữ 94 chip\. Cập bến lúc này nhận ít hơn tiền đặt/); assert.deepEqual(r.slice(1), [false, 'Cập bến, lấy 94']);
  assert.match((await xem(90, 2))[0], /ít hơn tiền đặt/); assert.doesNotMatch((await xem(90, 3))[0], /tiền đặt/);
  assert.match((await xem(95, 1))[0], /đúng bằng tiền đặt/); // 0,95 / 0,95 = 1
  assert.doesNotMatch((await xem(0, 1))[0], /tiền đặt/); assert.doesNotMatch((await xem(90, 0))[0], /tiền đặt/);
  assert.match(await c.chay("w.live.thuyen = null; TILE.ap({ thuyen: 90 }); tvLv = 'em'; PLAY.thuyen(); document.querySelector('#body .rule').textContent"), /Cập bến trước sóng 3 thì không lãi/);
  assert.doesNotMatch(await c.chay("TILE.ap({}); PLAY.thuyen(); document.querySelector('#body .rule').textContent"), /không lãi/);
  assert.deepEqual(c.loi, []);
});

// Dau ma /*{DEV*/ nam trong chuoi mau thi khong con la chu thich: ban DEV gui tep nguyen van nen nguoi choi doc thay
test('Chromium: luat Mau Binh va ban ca khong lo dau ma, cau theo muc rieng dung', MO, async t => {
  const { c } = await moTrang(t);
  const doc = x => c.chay(`${x}; document.querySelector('#body').textContent`);
  for (const tile of ['{}', '{ maubinh: 92, luoi: 90 }']) {
    await c.chay(`CFG.kmTile = { tile: ${tile} }; TILE.ap(${tile}); w.live.maubinh = null`);
    const rieng = tile !== '{}';
    let chu = await doc("play('maubinh'); PLAY.maubinh()");
    assert.doesNotMatch(chu, /DEV\*|LIVE:|\}\*\//); assert.equal(chu.split('Đo bằng máy').length, 2);
    assert.match(chu, rieng ? /xếp giỏi nhất khoảng 92% tổng đặt/ : /xếp giỏi nhất khoảng 97% tổng đặt/);
    chu = await doc("$('dlg').close(); play('luoi')");
    assert.doesNotMatch(chu, /DEV\*|LIVE:|\}\*\//);
    // DEV khong con doan chu thich duoi ban: luat va he so nam trong bang noi mo bang nut
    const bang = await c.chay("$('lu-hoi').click(); $('lu-cam').textContent");
    assert.match(bang, /Luật và hệ số/); assert.doesNotMatch(bang, /DEV\*|LIVE:|\}\*\//);
    assert.doesNotMatch(chu + bang, /không phụ thuộc người chơi/);
    assert.equal(/Tỉ lệ trả thật của bạn/.test(bang), rieng); // cau muc rieng chi hien cho nguoi co muc rieng
    await c.chay("$('dlg').close()");
  }
  assert.deepEqual(c.loi, []);
});
