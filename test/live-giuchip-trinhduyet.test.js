// Chromium that (khong giao dien, dieu khien qua DevTools, khong can goi ngoai): tab mo tu truoc khi chu trang bat hay tat MAY_CHU_GIU_CHIP.
// May khong co Chrome/Chromium thi bo qua; chi duong dan bang bien CHROME.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawn } = require('node:child_process');
const { create, openDb } = require('../server.js'), { chuyen } = require('../chuyenvi.js'), { saoLuu } = require('../saoluu.js');
const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/pw-browsers/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f => { try { return f && fs.statSync(f).isFile(); } catch { return false; } });
const nghi = ms => new Promise(r => setTimeout(r, ms)), MK = 'mat-khau-thu-1';

async function moChrome(t) {
  const hoSo = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-')), p = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-proxy-server', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${hoSo}`, 'about:blank'], { stdio: 'ignore' });
  t.after(async () => { if (p.exitCode === null) { p.kill('SIGKILL'); await new Promise(r => p.once('exit', r)); } try { fs.rmSync(hoSo, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch {} }); // tiến trình con của Chrome còn ghi vào thư mục tạm: dọn không được thì bỏ, không làm đỏ test
  const doi = async (f, ten) => { for (let i = 0; i < 300; i++) { const x = await f(); if (x) return x; await nghi(50); } assert.fail(ten); };
  const cong = await doi(() => { try { return fs.readFileSync(path.join(hoSo, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }, 'Chrome không mở cổng điều khiển');
  const tab = await doi(async () => (await (await fetch(`http://127.0.0.1:${cong}/json/list`)).json()).find(x => x.type === 'page'), 'không có tab');
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; }); t.after(() => ws.close());
  let so = 0; const cho = new Map(), loi = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') loi.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); cho.get(m.id)?.(m); cho.delete(m.id); };
  const lenh = (method, params = {}) => new Promise(r => { cho.set(++so, r); ws.send(JSON.stringify({ id: so, method, params })); });
  await lenh('Runtime.enable'); await lenh('Page.enable');
  const chay = async x => { const r = await lenh('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.error || r.result.exceptionDetails) throw new Error(r.error?.message ?? r.result.exceptionDetails.exception?.description ?? 'loi'); return r.result.result.value; };
  // Trang dang tai lai thi lenh hong giua chung: coi nhu chua toi luc
  const toiKhi = (x, ten) => doi(() => chay(x).catch(() => false), ten);
  return { lenh, chay, toiKhi, loi };
}

// May chu LIVE that tren mot cong co dinh, tat mo lai duoc nhu chu trang doi co roi khoi dong lai
async function mayChu(t, giuChip) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'td-')); let app, cong = 0;
  const doiCo = bat => chuyen({ dir, bat, create, openDb, Err: Error, ghiNghi() {}, saoLuu });
  const mo = async co => { app = create({ dir, giuChip: co, limits: { register: 1e5 } }); await new Promise(r => app.server.listen(cong, '127.0.0.1', r)); cong = app.server.address().port; };
  const tat = async () => { const a = app; app = null; if (a) { a.server.closeAllConnections(); await a.close(); } };
  t.after(async () => { await tat(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  if (giuChip) await doiCo(true); await mo(giuChip);
  return { goc: () => `http://127.0.0.1:${cong}/`, app: () => app, doi: async bat => { await tat(); const r = await doiCo(bat); await mo(bat); return r; },
    w: id => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w) };
}

const SAN = "document.readyState === 'complete' && !!window.taiKhoan?.nguoi() && typeof w === 'object'";
// Dang ky ngay tren trang, roi tai lai de sanh vao bang cookie nhu nguoi quay lai
async function dangNhap(c, m, ten) {
  await c.lenh('Page.navigate', { url: m.goc() }); await c.toiKhi("document.readyState === 'complete'", 'trang không tải');
  await c.chay("localStorage.setItem('omegavi_tuoi', 'du')");
  const r = await c.chay(`fetch('/api/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: ${JSON.stringify(JSON.stringify({ name: ten, pass: MK }))} }).then(async r => ({ st: r.status, j: await r.json() }))`);
  assert.equal(r.st, 200, JSON.stringify(r.j)); return r.j.user.id;
}
const taiLai = async (c, id) => { await c.chay('window.dau = 1'); await c.lenh('Page.reload'); await c.toiKhi(`!window.dau && ${SAN} && taiKhoan.nguoi().id === ${id}`, 'sảnh không vào được tài khoản'); };
// Tab cu: moc window.dau mat di la trang da tai lai
const choTaiLai = (c, ten) => c.toiKhi(`!window.dau && ${SAN}`, ten);
const coChoi = "[...document.scripts].some(s => s.getAttribute('src') === 'g/choi.js')";

for (const [ten, viec] of [
  ['đổi cài đặt (lưu gặp 409)', 'w.sound = !w.sound; save()'],
  ['tự sửa ví rồi lưu', 'w.chip += 9000000; save()'],
  ['có mạng lại (lần hỏi trạng thái)', "dispatchEvent(new Event('online'))"],
]) test(`Chromium: tab mở lúc cờ tắt, máy chủ bật cờ: ${ten} thì trang tự tải lại, có g/choi.js, chip theo máy chủ`, { skip: !CHROME && 'không có Chrome/Chromium', timeout: 90000 }, async t => {
  const m = await mayChu(t, false), c = await moChrome(t), id = await dangNhap(c, m, 'tab_cu');
  m.app().q("UPDATE players SET w = json_set(w, '$.chip', 3000, '$.live', json('{\"xidach\":{\"bet\":200,\"done\":false}}')), ver = ver + 1 WHERE id = ?").run(id);
  await taiLai(c, id); assert.equal(await c.chay(coChoi), false); assert.equal(await c.chay('w.chip'), 3000);
  await c.chay('window.dau = 1'); const r = await m.doi(true); assert.deepEqual([r.van, r.chip], [1, 200]); assert.equal(m.w(id).chip, 3200);
  await c.chay(viec).catch(() => {}); await choTaiLai(c, 'không tự tải lại');
  await c.toiKhi('!!window.choiMayChu?.co() && w.chip === 3200', 'sảnh mới không dùng ví máy chủ'); assert.equal(await c.chay(coChoi), true); assert.equal(m.w(id).chip, 3200);
  // Khong tai lai lan nua, va sanh moi dat duoc van that
  await c.chay("window.dau = 2; dispatchEvent(new Event('online'))"); await nghi(1000); assert.equal(await c.chay('window.dau'), 2, 'tải lại lặp');
  const van = await c.chay("choiMayChu.dat('taixiu', { cua: 'tai', muc: 100 }).then(r => ({ ok: r.ok, loi: r.error }))"); assert.equal(van.ok, true, van.loi); assert.equal(await c.chay('w.chip'), m.w(id).chip);
  assert.deepEqual(c.loi, []);
});

test('Chromium: tab mở lúc cờ bật, máy chủ tắt cờ: lần lưu kế tiếp tải lại trang, bỏ g/choi.js, chip giữ nguyên và lưu lại được', { skip: !CHROME && 'không có Chrome/Chromium', timeout: 90000 }, async t => {
  const m = await mayChu(t, true), c = await moChrome(t), id = await dangNhap(c, m, 'tab_bat');
  await taiLai(c, id); assert.equal(await c.chay(coChoi), true);
  const chip = m.w(id).chip; await c.chay('window.dau = 1'); await m.doi(false);
  await c.chay('w.sound = !w.sound; save()'); await choTaiLai(c, 'không tự tải lại');
  assert.equal(await c.chay(coChoi), false); assert.equal(await c.chay('w.chip'), chip); assert.equal(m.w(id).chip, chip);
  await c.chay('w.sound = false; save()'); for (let i = 0; i < 100 && m.w(id).sound !== false; i++) await nghi(50); assert.equal(m.w(id).sound, false);
  assert.deepEqual(c.loi, []);
});
