// Khoa chip theo muc cuoc tung ban Casino Live, xem bang hanh vi trong Chromium that tren may chu DEV tam.
// Muc it nhat cua moi ban doc tu chu tren o sanh, khong ghi hang so: muc co doi thi bai van dung.
// May khong co Chrome/Chromium thi bo qua; chi duong dan bang bien CHROME.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawn } = require('node:child_process');
const { taoDev } = require('../dev.js');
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
  const toiKhi = (x, ten) => doi(() => chay(x).catch(() => false), ten);
  return { lenh, chay, toiKhi, loi };
}

// Sanh DEV da dang nhap bang tai khoan thu co du chip. Tra ve ban kem muc it nhat doc tu o sanh
async function moSanh(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-')), app = taoDev({ dir });
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const c = await moChrome(t);
  // Muc Casino Live cua DEV chi con cong ngoai (dev/banchung.js). Bai nay thu ban Live dung san (ban LIVE van co): chan tep do lai
  await c.lenh('Network.enable'); await c.lenh('Network.setBlockedURLs', { urls: ['*/dev/banchung*'] });
  await c.lenh('Page.navigate', { url: `http://127.0.0.1:${app.server.address().port}/` }); await c.toiKhi("document.readyState === 'complete'", 'trang không tải');
  await c.chay(`(async () => {
    localStorage.setItem('omegavi_tuoi', 'du');
    const gui = async (u, b) => { const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }); if (!r.ok) throw new Error(u + ' ' + r.status); };
    await gui('/api/dev/seed', { n: 1 });
    const pid = (await (await fetch('/api/dev/trang')).json()).ds[0].id;
    await gui('/api/dev/chip', { viec: 'credit', pid, loai: 'chip', so: 5e7, key: crypto.randomUUID() });
    await gui('/api/dev/login', { pid });
    window.cu = 1;
  })()`);
  await c.lenh('Page.reload');
  await c.toiKhi("!window.cu && document.readyState === 'complete' && !!window.taiKhoan?.nguoi() && !!document.querySelector('.lvc-muc')", 'không vào được sảnh');
  // "1.000", "10k", "1,5tr", "1tỷ" -> so
  const ban = await c.chay(`[...document.querySelectorAll('.lvc-o')].map(o => {
    const [, so, dv] = /^([\\d.,]+)(k|tr|tỷ)?/.exec(o.querySelector('.lvc-muc').textContent);
    return { id: o.dataset.lvo, min: Math.round(Number(so.replaceAll('.', '').replace(',', '.')) * ({ k: 1e3, tr: 1e6, 'tỷ': 1e9 }[dv] ?? 1)) };
  })`);
  assert.ok(ban.length >= 5 && ban.every(b => b.min > 0), JSON.stringify(ban));
  ban.sort((a, b) => a.min - b.min);
  return { c, ban };
}

const dongHop = "(() => { const d = document.getElementById('dlg'); if (d.open) d.close(); })()";
async function vao(c, id) {
  // Roi ban thi chip tu ve vi: doi ve xong moi vao ban ke, khong thi ban moi thay vi trong
  await c.chay(dongHop); await c.toiKhi('w.chip > 4e7', `${id}: chip chưa về ví`);
  await c.chay(`document.querySelector('[data-live=${id}]').click()`);
  await c.toiKhi("/\\d/.test(document.querySelector('.lvr #lvChip')?.textContent ?? '')", `${id}: không vào được bàn`);
  await c.chay("document.querySelector('.lvr #lvNap:not([hidden]) [data-so]:last-of-type')?.click()");
  await c.toiKhi("document.querySelector('.lvr #lvChip').textContent !== '0' && document.querySelector('.lvr #lvNap').hidden", `${id}: không mang được chip vào bàn`);
}
const docChip = c => c.chay("[...document.querySelectorAll('.lvr [data-lvchip]')].map(x => ({ n: +x.dataset.lvchip, tu: x.dataset.tu !== undefined, khoa: x.disabled, chon: x.getAttribute('aria-pressed') === 'true' }))");
const bam = (c, n) => c.chay(`document.querySelector('.lvr [data-lvchip="${n}"]:not([data-tu])').click()`);

test('Chromium: chip dưới mức của bàn bị khóa, chip đang chọn nhảy lên mức đủ', { skip: !CHROME && 'không có Chrome/Chromium', timeout: 90000 }, async t => {
  const { c, ban } = await moSanh(t), thap = ban[0];
  for (const b of ban) {
    // Chon chip nho nhat o ban re nhat truoc, de sang ban sau phai nhay len
    await vao(c, thap.id); const nho = (await docChip(c)).find(x => !x.tu && !x.khoa).n; await bam(c, nho);
    await vao(c, b.id);
    const l = await docChip(c), san = l.filter(x => !x.tu), chon = l.filter(x => x.chon);
    for (const x of san) assert.equal(x.khoa, x.n < b.min, `${b.id}: chip ${x.n}, mức ít nhất ${b.min}`);
    assert.equal(chon.length, 1, `${b.id}: phải có đúng một chip đang chọn ${JSON.stringify(l)}`);
    assert.equal(chon[0].khoa, false, `${b.id}: chip đang chọn bị khóa`);
    assert.equal(chon[0].n, nho >= b.min ? nho : san.find(x => x.n >= b.min)?.n ?? b.min, `${b.id}: chip đang chọn`);
  }
  assert.deepEqual(c.loi, []);
});

test('Chromium: "Tự đặt số chip" mở được ở mọi bàn, từ chối số dưới mức, nhận đúng mức', { skip: !CHROME && 'không có Chrome/Chromium', timeout: 90000 }, async t => {
  const { c, ban } = await moSanh(t);
  for (const b of ban) {
    await vao(c, b.id);
    assert.equal((await docChip(c)).find(x => x.tu).khoa, false, `${b.id}: nút tự đặt bị khóa`);
    await c.chay("document.querySelector('.lvr [data-tu]').click()");
    await c.toiKhi("!!document.querySelector('.cuoc-hop[open]')", `${b.id}: hộp tự đặt không mở`);
    const nhap = n => c.chay(`(() => { const d = document.querySelector('.cuoc-hop'); d.querySelector('input').value = '${n}'; d.querySelector('.cuoc-ok').click(); return { mo: d.isConnected && d.open, loi: d.querySelector('.cuoc-loi').textContent }; })()`);
    const duoi = await nhap(b.min - 1);
    assert.ok(duoi.mo && duoi.loi, `${b.id}: nhận số ${b.min - 1} dưới mức ${b.min}`);
    assert.equal((await nhap(b.min)).mo, false, `${b.id}: không nhận đúng mức ${b.min}`);
    const chon = (await docChip(c)).filter(x => x.chon);
    assert.equal(chon.length, 1, b.id); assert.equal(chon[0].n, b.min, b.id);
  }
  assert.deepEqual(c.loi, []);
});

test('Chromium: mạng chậm, cược của ván cũ không đặt sang ván mới; Xóa rồi đóng bàn thì lệnh Xóa vẫn tới máy chủ; đóng bàn bằng Esc thì focus về ô bàn', { skip: !CHROME && 'không có Chrome/Chromium', timeout: 90000 }, async t => {
  const { c } = await moSanh(t);
  // Giu lenh /dat lai cho toi khi goi tha(); ghi moi lenh dat, xoa; giu luong nghe de tu phat goi 'chup'
  await c.chay(`(() => {
    const goc = window.fetch, ES = window.EventSource; window.lenhGui = []; window.giu = null;
    window.fetch = async (u, o) => { if (/\\/api\\/live\\/(dat|xoa)$/.test(u)) { lenhGui.push([u.split('/').at(-1), JSON.parse(o.body).van]); if (u.endsWith('dat') && giu) await giu; } return goc(u, o); };
    window.EventSource = class extends ES { constructor(u) { super(u); window.nguon = this; this.addEventListener('chup', e => { window.chup = JSON.parse(e.data); }); } };
    window.EventSource.CLOSED = 2; window.khoaLai = () => { lenhGui = []; giu = new Promise(r => { window.tha = r; }); };
  })()`);
  const cho = () => c.toiKhi("(() => { const g = document.getElementById('lvGio'); return g?.dataset.pha === 'dat' && +g.querySelector('b').textContent >= 6 && document.getElementById('lvTong').textContent === 'Đặt 0'; })()", 'chưa tới lúc nhận cược');
  const cua = k => c.chay(`document.querySelector('.lvr [data-cua=${k}]').click()`), gui = n => c.toiKhi(`lenhGui.length >= ${n}`, 'chưa gửi lệnh ' + n);
  await vao(c, 'longho'); await cho(); await c.chay('khoaLai()'); await cua('d'); await gui(1); await c.chay("document.getElementById('lvXoa').click()"); await c.chay(dongHop); await c.chay('tha()'); await gui(2);
  const l = await c.chay('lenhGui'); assert.deepEqual(l.map(x => x[0]), ['dat', 'xoa']); assert.equal(l[0][1], l[1][1]);
  // Dong ban luc lenh con dang gui thi chip o lai ban (sanh co nut ve vi): mo lai khong can mang them
  await c.chay("document.querySelector('[data-live=longho]').click()"); await c.toiKhi("/[1-9]/.test(document.querySelector('.lvr #lvChip')?.textContent ?? '')", 'chip không còn ở bàn');
  await cho(); await c.chay('khoaLai()'); await cua('d'); await gui(1); await cua('t');
  await c.chay("nguon.dispatchEvent(new MessageEvent('chup', { data: JSON.stringify({ ...chup, van: lenhGui[0][1] + 1, pha: 'dat', con: 9000, lau: 9000 }) }))");
  await c.chay('tha()'); await nghi(900);
  assert.equal((await c.chay('lenhGui')).length, 1, 'cược chờ gửi của ván cũ không được gửi vào ván mới');
  await c.chay(dongHop);
  await c.chay("document.querySelector('[data-live=longho]').focus()"); const phim = async (key, code) => { for (const type of ['keyDown', 'keyUp']) await c.lenh('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: code, ...(key === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) }); };
  await phim('Enter', 13); await c.toiKhi("document.getElementById('dlg').open && !!document.querySelector('.lvr')", 'Enter không mở bàn'); await phim('Escape', 27);
  await c.toiKhi("document.activeElement?.dataset?.live === 'longho'", 'focus không về ô bàn');
  assert.deepEqual(c.loi, []);
});
