// Phong choi chung (chi DEV) khi chon tieng khac: chi ten nguoi nam trong data-goc, phan chu quanh ten duoc dich
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { taoDev } = require('../dev.js'), { blank } = require('../server.js'), { gieo } = require('./phong-do.js'); // bai co dinh: van toi trang thi khong co nuoc nao de xem
let chromium;
for (const m of ['playwright', '/opt/node-tools/node_modules/playwright']) try { ({ chromium } = require(m)); break; } catch {}
const ROOT = path.join(__dirname, '..');

const MANH = ['vừa đánh @', 'vừa đánh @ và hạ bài', 'vừa bỏ lượt', 'vừa bốc nọc', 'vừa bốc nọc và ù', 'vừa ăn @', 'vừa ăn @ và ù', 'ù!', 'về nhất', 'vừa đánh', 'vào ván sau', 'Tới lượt', 'Đang xét báo Sâm',
  'Không báo thì bạn đi trước', 'Không báo thì người đi trước là', 'Chặn được Sâm', 'Người báo Sâm', 'Báo Sâm thành công',
  'vừa báo Sâm', 'vừa không báo Sâm', 'vừa úp bài', 'vừa theo gà', 'vừa xem bài', 'vừa tố', 'thắng ván', 'Ghế tự động về nhất: hoàn chip'];
test('mảnh câu đứng cạnh tên người có đủ ở mọi ngôn ngữ', () => {
  const tep = ['vanhanh-dich.js', ...fs.readdirSync(path.join(ROOT, 'g')).filter(f => /^ngu[a-z]+\.js$/.test(f)).map(f => 'g/' + f)]; assert.equal(tep.length, 19);
  for (const f of tep) { const co = new Set(fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').map(l => l.slice(0, l.indexOf('|')))); assert.deepEqual(MANH.filter(k => !co.has(k)), [], f); }
});

test('hai tài khoản, tiếng Anh: câu ở bàn Tiến Lên và lịch sử ván được dịch, tên người giữ nguyên và không thành HTML', { skip: !chromium && 'không có Playwright', timeout: 120000 }, async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phong-dich-'));
  const app = taoDev({ dir, limits: { register: 100, login: 100, loginIp: 100, loginName: 100 }, phong: { rnd: gieo(7), tick: 100, gom: 300, luot: 1500, mayIt: 200, mayNhieu: 300, ket: 60000, mat: 60000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
  let b; t.after(async () => { await b?.close(); app.server.closeAllConnections(); await app.close(); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {} });
  b = await chromium.launch(); const loi = [];
  const nguoi = async (ten, tenDb) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.addInitScript(() => localStorage.setItem('omegavi_lang', 'en'));
    const r = await c.request.post(`${g}/api/register`, { headers: { origin: g }, data: { name: ten, pass: 'mat-khau-thu-1', w: blank() } }), { user } = await r.json();
    app.q('UPDATE players SET w = ?, ver = ver + 1 WHERE id = ?').run(JSON.stringify({ ...blank(), chip: 2e6 }), user.id);
    if (tenDb) app.q('UPDATE players SET name = ? WHERE id = ?').run(tenDb, user.id); // ten la (khong dang ky duoc) de thu chen HTML
    const p = await c.newPage(); p.on('pageerror', e => loi.push(e.message));
    await p.goto(g); await p.waitForFunction(() => window.phongChung && window.taiKhoan?.nguoi?.() && window.choiMayChu?.co());
    await p.evaluate(() => { document.querySelector('#tuoi button')?.click(); play('tienlen'); }); await p.waitForSelector('#pb-vao');
    return p;
  };
  const A = await nguoi('Đỗ_đánh'), B = await nguoi('nguoi_hai', '<img src=x>Bạn');
  for (const p of [A, B]) await p.click('#pcVao'); // man chon muc cuoc (dev/phongcuoc-web.js) mo truoc, chon xong thi tu vao ban
  // Chu con dau tieng Viet ma khong nam trong data-goc (bo qua chu cai dau ten o huy hieu va phan Luat choi)
  const soat = p => p.evaluate(() => {
    const sot = [], d = document.createTreeWalker(document.getElementById('body'), NodeFilter.SHOW_TEXT);
    while (d.nextNode()) { const n = d.currentNode; if (!n.parentElement.closest('[data-goc], details, .pb-chu') && /[à-ỹđ]/i.test(n.data)) sot.push(n.data); }
    return { sot, img: document.querySelectorAll('#body img[src=x]').length, msg: document.querySelector('#tl-msg')?.textContent ?? '', xong: !!document.querySelector('.tl-ket') };
  });
  const cau = new Set();
  for (let i = 0, xong = false; !xong; i++) {
    assert.ok(i < 300, 'ván không xong');
    for (const p of [A, B]) { const s = await soat(p); assert.deepEqual(s.sot, []); assert.equal(s.img, 0); cau.add(s.msg); xong ||= s.xong; }
    await A.waitForTimeout(200);
  }
  assert.ok([...cau].some(s => / (plays|passes)\b/.test(s)), [...cau].join('\n'));
  await A.goto(`${g}/toi`); await A.waitForSelector('#ds li button');
  assert.match(await A.textContent('#ds li > div'), /^Shared table · Tien Len · /);
  assert.deepEqual(loi, []);
});
