// Ma ban cho cau bao "co ban moi", duong kiem suc khoe, canh bao mui gio, mau tep systemd
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), net = require('node:net'), { spawn } = require('node:child_process');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js');
const ROOT = path.join(__dirname, '..'), tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'sk-')); t.after(() => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })); return d; };
async function mo(t, tao, o = {}) { const app = tao({ dir: tam(t), ...o }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(() => app.close()); return { app, lay: p => fetch(`http://127.0.0.1:${app.server.address().port}${p}`) }; }
// Chay server.js that trong thu muc ra; tra ve ma ban va moi chu no in ra
async function chay(t, ra, env = {}) {
  const cong = await new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });
  const p = spawn(process.execPath, ['server.js'], { cwd: ra, env: { ...process.env, PORT: String(cong), HOST: '', OMEGAVI_DATA: tam(t), ...env } }); let chu = ''; for (const l of [p.stdout, p.stderr]) l.on('data', d => chu += d);
  let s; for (let i = 0; i < 100 && !s; i++) { await new Promise(r => setTimeout(r, 100)); s = await fetch(`http://127.0.0.1:${cong}/api/state`).then(r => r.json(), () => null); }
  p.kill(); await new Promise(r => p.exitCode === null && p.signalCode === null ? p.once('exit', r) : r()); assert.ok(s, chu); return { ban: s.ban, chu };
}

test('mã bản: trang và /api/state cùng một mã, cả LIVE và DEV', async t => {
  for (const tao of [create, taoDev]) {
    const { lay } = await mo(t, tao), { ban } = await (await lay('/api/state')).json(); assert.match(ban, /^[0-9a-f]{16}$/);
    assert.ok((await (await lay('/')).text()).includes(`data-ban="${ban}"`)); assert.equal((await (await lay('/api/state?ver=1')).json()).ban, ban);
  }
});
test('mã bản đổi khi một tệp của trang đổi, giữ nguyên khi mở lại hay chỉ đổi mã máy chủ; mở máy sai giờ Việt Nam thì cảnh báo', async t => {
  const ra = path.join(tam(t), 'goi'); dongGoi(ra); const VN = { TZ: 'Asia/Ho_Chi_Minh' }, them = (f, s) => fs.appendFileSync(path.join(ra, f), s);
  const a = await chay(t, ra, VN), b = await chay(t, ra, { TZ: 'UTC' }); assert.equal(a.ban, b.ban);
  assert.doesNotMatch(a.chu, /TZ=Asia/); assert.match(b.chu, /CẢNH BÁO: .*TZ=Asia\/Ho_Chi_Minh/);
  them('soi.js', '\n// x'); assert.equal((await chay(t, ra, VN)).ban, a.ban); them('g/quay.css', '\n/* x */'); assert.notEqual((await chay(t, ra, VN)).ban, a.ban);
});
test('/api/suckhoe: ổn, hỏng, không lộ gì thêm, có giới hạn gọi', async t => {
  const { app, lay } = await mo(t, create, { limits: { sucKhoe: 3 } }), loi = console.error; t.after(() => { console.error = loi; }); console.error = () => {};
  let r = await lay('/api/suckhoe'); assert.equal(r.status, 200); assert.equal(await r.text(), '{"trangThai":"on"}'); assert.equal(r.headers.get('cache-control'), 'no-store');
  app.db.exec('ALTER TABLE config RENAME TO config_mat'); r = await lay('/api/suckhoe'); assert.equal(r.status, 503); assert.equal(await r.text(), '{"trangThai":"hong"}'); app.db.exec('ALTER TABLE config_mat RENAME TO config');
  assert.equal((await lay('/api/suckhoe')).status, 200); assert.equal((await lay('/api/suckhoe')).status, 429); assert.equal((await lay('/api/state')).status, 200, 'hết lượt thử không chặn trang');
});
test('mẫu systemd: tự chạy lại, người dùng riêng, không quyền thừa', () => {
  const s = fs.readFileSync(path.join(ROOT, 'docs/omegavi.service'), 'utf8'), co = d => assert.ok(s.split(/\r?\n/).includes(d), d);
  ['Restart=always', 'User=omegavi', 'NoNewPrivileges=yes', 'CapabilityBoundingSet=', 'ProtectSystem=strict', 'ReadWritePaths=/srv/omegavi/data'].forEach(co); assert.doesNotMatch(s, /User=root|MemoryDenyWriteExecute=yes/); // V8 can bo nho vua ghi vua chay
  assert.match(fs.readFileSync(path.join(ROOT, 'HUONG-DAN.md'), 'utf8'), /docs\/omegavi\.service/);
});
