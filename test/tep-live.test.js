// LIVE theo DANH SACH CHO PHEP: thua mot tep, mot duong API hay mot tep trong goi la bao loi
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), net = require('node:net'), vm = require('node:vm'), crypto = require('node:crypto');
const { spawn, spawnSync } = require('node:child_process'), { create } = require('../server.js'), { TRANG, G, MAYCHU, NGU_DEV } = require('../tep-live.js'), { dongGoi, CAM } = require('../dong-goi.js');
// Windows: tep co so du lieu vua dong co the con bi giu mot luc. Chi bo qua dung ba ma loi nay va chi o buoc don thu muc tam
const donTam = d => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) { if (!['EPERM', 'EBUSY', 'ENOTEMPTY'].includes(e.code)) throw e; } };
const ROOT = path.join(__dirname, '..'), tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-')); t.after(() => donTam(d)); return d; };

// Tep thu dat trong g/ that nen phai luon don: xong hay loi thi t.after, thoat ngang thi 'exit', bi giet han thi lan chay sau don (chi tep cua tien trinh da chet)
const xoaThu = f => fs.rmSync(f, { force: true, maxRetries: 5, retryDelay: 100 });
const conSong = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const donCu = () => { for (const f of fs.readdirSync(path.join(ROOT, 'g'))) { const m = /^thutep(\d+)\.js$/.exec(f); if (m && !conSong(+m[1])) xoaThu(path.join(ROOT, 'g', f)); } };
function tepThu(t) { donCu(); const f = path.join(ROOT, 'g', `thutep${process.pid}.js`), don = () => xoaThu(f); process.once('exit', don); t.after(() => { don(); process.off('exit', don); }); fs.writeFileSync(f, '1'); }

// Duong API da duyet cho LIVE. Them duong moi: hoi "nguoi choi that co can khong", roi them vao day
const DUONG = `GET /api/state|GET /api/suckhoe|GET /api/nohu|POST /api/loi|POST /api/register|POST /api/login|POST /api/logout|PUT /api/save|POST /api/claim|POST /api/code|POST /api/checkin|POST /api/matkhau|POST /api/xoataikhoan|POST /api/thoathet|GET /api/captcha|POST /api/captcha/doi|GET /api/kp/toi|POST /api/kp/cap|POST /api/kp/dat
GET /api/may-chu/trang-thai|GET /api/live|GET /api/live/nghe|POST /api/live/dat|POST /api/live/xoa|POST /api/live/nap|POST /api/live/rut|GET /api/bxh|GET /api/doithuong|POST /api/doithuong|GET /api/qc/hinh|POST /api/qc/dem
GET /api/admin/me|POST /api/admin/login|POST /api/admin/logout|GET /api/admin/config|POST /api/admin/promo|POST /api/admin/promo/order|POST /api/admin/promo/delete|POST /api/admin/game|POST /api/admin/feature|GET /api/admin/plays|GET /api/admin/players|GET /api/admin/player|POST /api/admin/player/lock|POST /api/admin/player/adjust|GET /api/admin/nghivan|GET /api/admin/audit|GET /api/admin/overview|GET /api/admin/loi
GET /api/admin/pt|POST /api/admin/pt/xem|POST /api/admin/pt/vai|POST /api/admin/pt/tao|POST /api/admin/pt/duoi|GET /api/admin/pt/quyen|POST /api/admin/pt/vaitro|POST /api/admin/pt/vaitro/macdinh|POST /api/admin/pt/vaitro/xoa|POST /api/admin/2lop/tao|POST /api/admin/2lop/bat|POST /api/admin/2lop/tat|POST /api/admin/matkhau
GET /api/admin/qt/nguoi|GET /api/admin/qt/chitiet|POST /api/admin/qt/chinh|POST /api/admin/qt/chuyen|POST /api/admin/qt/lech|GET /api/admin/qt/tile|POST /api/admin/qt/tile/bang|POST /api/admin/qt/tile/xem|POST /api/admin/qt/tile|GET /api/admin/qt/them|POST /api/admin/qt/them|GET /api/admin/qt/may|POST /api/admin/qt/may/tao|POST /api/admin/qt/may/cai|POST /api/admin/qt/may/bat|POST /api/admin/qt/may/cap|GET /api/admin/qt/mon|POST /api/admin/qt/mon
GET /api/admin/qt/sanh|POST /api/admin/qt/sanh|GET /api/admin/qt/phao|POST /api/admin/qt/phao|GET /api/admin/qt/qc|POST /api/admin/qt/qc/hinh|POST /api/admin/qt/qc|GET /api/admin/qt/sukien|GET /api/admin/qt/sukien/nhan|GET /api/admin/qt/bc|POST /api/admin/qt/phi|POST /api/admin/qt/phi/xoa|GET /api/admin/qt/baocao|GET /api/admin/qt/baocao/nguoi|GET /api/admin/qt/baocao/csv`.split(/[|\n]/);

async function mo(t, dir = tam(t)) { const app = create({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(() => app.close()); const goc = `http://127.0.0.1:${app.server.address().port}`; return { app, lay: async p => { const r = await fetch(goc + p); return [r.status, await r.text()]; } }; }

test('LIVE chỉ có đúng các đường API đã duyệt', async t => {
  const { app } = await mo(t); assert.deepEqual(Object.keys(app.routes).filter(k => !DUONG.includes(k)), [], 'đường lạ trên LIVE'); assert.deepEqual(DUONG.filter(k => !app.routes[k]), [], 'đường đã duyệt nhưng không còn');
});
test('LIVE chỉ phục vụ tệp trong danh sách; tệp nào khác trong kho mã đều 404', async t => {
  const { lay } = await mo(t), cho = new Set([...TRANG, ...G.map(f => 'g/' + f)]);
  for (const f of TRANG.filter(f => f.endsWith('.html'))) for (const [, u] of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/(?:src|href)="(?!http|#)([^"#]+)/g)) assert.ok(cho.has(u), `${f} gọi ${u} nhưng tep-live.js chưa khai`);
  tepThu(t);
  if (process.env.THU_LOI === 'nem') throw new Error('thu'); if (process.env.THU_LOI === 'thoat') process.exit(3); if (process.env.THU_LOI === 'giet') process.kill(process.pid, 'SIGKILL');
  const moi = [...fs.readdirSync(ROOT).filter(f => fs.statSync(path.join(ROOT, f)).isFile()), ...['g', 'dev', 'docs', 'test'].flatMap(d => fs.readdirSync(path.join(ROOT, d)).map(f => `${d}/${f}`))];
  for (const f of moi) assert.equal((await lay('/' + f))[0], cho.has(f) ? 200 : 404, f);
});
// index.html chi goi tep lop ngoai; CSS con goi tiep bang @import, url(), JS nap them bang ten 'g/...'. Thieu trong danh sach thi LIVE 404 ma khong ai thay
test('mọi tệp mà CSS, JS của LIVE gọi tiếp đều mở được trên LIVE', async t => {
  const { lay } = await mo(t), goi = new Map(), them = (u, f) => { if (!/^(?:data:|https?:|#|%23)/.test(u)) /* %23: tro trong chinh hinh SVG nhung */ goi.set(new URL(u, `http://x/${f}`).pathname, f); };
  for (const f of [...TRANG, ...G.map(x => 'g/' + x)]) {
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
    if (f.endsWith('.css')) for (const m of s.replace(/\/\*[^]*?\*\//g, '').matchAll(/@import\s+["']([^"']+)|url\(\s*["']?([^"')]+)/g)) them(m[1] ?? m[2], f);
    else for (const [, u] of s.matchAll(/["'`]((?:g\/[\w-]+\.(?:js|css))|(?:assets\/generated\/\w+\/lop\/\w+\.webp))["'`]/g)) them('/' + u, f); // JS: duong dan tinh theo trang
  }
  assert.equal(goi.get('/g/dien.css'), 'g/so.css'); assert.ok(goi.size > 50, 'bộ dò không còn thấy gì');
  const thieu = []; for (const [u, f] of goi) if ((await lay(u))[0] !== 200) thieu.push(`${f} gọi ${u}`);
  assert.deepEqual(thieu, [], 'thiếu trong tep-live.js hoặc không có tệp');
  // Ban dich nap theo ma ngon ngu: tep nao co trong g/ cung phai khai
  assert.deepEqual(fs.readdirSync(path.join(ROOT, 'g')).filter(f => /^ngu[a-z]+\.js$/.test(f) && !G.includes(f) && !NGU_DEV.includes(f)), []);
});
test('tệp thử của bài trên luôn được dọn, kể cả khi lỗi hay thoát giữa chừng', async t => {
  const con = () => fs.readdirSync(path.join(ROOT, 'g')).filter(f => /^thutep/.test(f)); assert.deepEqual(con(), [], 'tệp rác trong g/');
  const { NODE_TEST_CONTEXT: _, ...env } = process.env, rieng = tam(t);
  for (const loi of ['nem', 'thoat', 'giet']) {
    const r = spawnSync(process.execPath, ['--test-name-pattern', 'LIVE chỉ phục vụ tệp', __filename], { env: { ...env, THU_LOI: loi, TEMP: rieng, TMP: rieng, TMPDIR: rieng }, encoding: 'utf8' }); assert.notEqual(r.status, 0, loi + r.stdout);
    if (loi === 'giet') { assert.equal(con().length, 1, 'bị giết hẳn thì chưa kịp dọn'); donCu(); }
    assert.deepEqual(con(), [], loi);
  }
});
test('gói LIVE: đúng danh sách, không có mã DEV, tự chạy được; không ghi đè thư mục lạ', async t => {
  const ra = path.join(tam(t), 'goi'), { ds } = dongGoi(ra), co = fs.readdirSync(ra, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => fs.statSync(path.join(ra, f)).isFile());
  assert.deepEqual(co.sort(), [...ds, 'kiem-tra.txt'].sort());
  assert.deepEqual(co.filter(f => !f.endsWith('.webp') && ![...TRANG, ...G.map(x => 'g/' + x), ...MAYCHU, 'kiem-tra.txt'].includes(f)), []);
  assert.deepEqual(co.filter(f => /dev|test|docs|dautu|gioithieu|khuyenmai|daily|angian|kichban|banbai|dangky/.test(f)), []);
  for (const f of co.filter(f => f.endsWith('.js'))) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /DEV_KICHBAN|KICHBAN|\/api\/dev\/|require\('\.\/(dev|dautu|gioithieu|baocao-dev|dangky)/, f);
  const cong = await new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });
  const p = spawn(process.execPath, ['server.js'], { cwd: ra, env: { ...process.env, PORT: String(cong), HOST: '', OMEGAVI_DATA: tam(t) } }); let loi = ''; p.stderr.on('data', d => loi += d); t.after(() => p.kill());
  let s; for (let i = 0; i < 100 && !s; i++) { await new Promise(r => setTimeout(r, 200)); s = await fetch(`http://127.0.0.1:${cong}/api/state`).then(r => r.json(), () => null); }
  assert.equal(s?.moiTruong, 'LIVE', loi); for (const u of ['/', '/admin.html', '/g/net.js', '/api/live']) assert.equal((await fetch(`http://127.0.0.1:${cong}${u}`)).status, 200, u); for (const u of ['/dev', '/api/dev/trang', '/server.js', '/kiem-tra.txt']) assert.equal((await fetch(`http://127.0.0.1:${cong}${u}`)).status, 404, u);
  p.kill(); await new Promise(r => p.exitCode === null && p.signalCode === null ? p.once('exit', r) : r()); await new Promise(r => setTimeout(r, 300)); // Windows khong xoa duoc thu muc khi may chu con chay trong do
  dongGoi(ra); // ghi de goi cu thi duoc
  const khac = tam(t); fs.writeFileSync(path.join(khac, 'quan-trong.txt'), 'x'); assert.throws(() => dongGoi(khac), /đang có thứ khác/); assert.ok(fs.existsSync(path.join(khac, 'quan-trong.txt')));
  fs.mkdirSync(path.join(ra, 'data')); assert.equal(spawnSync(process.execPath, [path.join(ROOT, 'dong-goi.js'), ra]).status, 1, 'không xóa thư mục đang có dữ liệu');
});
test('gói LIVE chạy thật: tài khoản thứ tư cùng mạng bị hỏi captcha, CAPTCHA_DANG_KY=0 thì không; mã khôi phục dùng được ở cả hai chế độ giữ chip', async t => {
  const ra = path.join(tam(t), 'goi'); dongGoi(ra);
  for (const [cap, giu] of [['', ''], ['0', '1']]) {
    const cong = await new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); }), goc = `http://127.0.0.1:${cong}`;
    const p = spawn(process.execPath, ['server.js'], { cwd: ra, env: { ...process.env, PORT: String(cong), HOST: '', OMEGAVI_DATA: tam(t), CAPTCHA_DANG_KY: cap, MAY_CHU_GIU_CHIP: giu } }); let loi = ''; p.stderr.on('data', d => loi += d); t.after(() => p.kill());
    const goi = (u, b) => fetch(`${goc}/api/${u}`, b && { method: 'POST', headers: { origin: goc, 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(async r => ({ st: r.status, ...await r.json() }), () => null);
    let s; for (let i = 0; i < 100 && !s; i++) { await new Promise(r => setTimeout(r, 200)); s = await goi('state'); } assert.equal(!!s?.khoaVi, giu === '1', loi);
    const dk = []; for (let i = 0; i < 4; i++) dk.push(await goi('register', { name: `nguoi_${i}`, pass: 'mat-khau-thu-1' })); assert.deepEqual(dk.map(x => x.st), [200, 200, 200, cap === '0' ? 200 : 400]); assert.equal(!!dk[3].captcha, cap !== '0');
    const h = await goi('captcha'); if (cap === '0') assert.equal(h.tat, true); else assert.match(h.hinh, /^data:image\/png/);
    assert.equal((await goi('kp/dat', { name: 'nguoi_0', ma: dk[1].maKhoiPhuc, moi: 'mat-khau-moi-2' })).st, 400); assert.equal((await goi('kp/dat', { name: 'nguoi_0', ma: dk[0].maKhoiPhuc, moi: 'mat-khau-moi-2' })).st, 200); assert.equal((await goi('login', { name: 'nguoi_0', pass: 'mat-khau-moi-2' })).st, 200);
    p.kill(); await new Promise(r => p.exitCode === null && p.signalCode === null ? p.once('exit', r) : r());
  }
});
test('chốt chặn thứ hai: khai nhầm bất kỳ tệp DEV nào ở gốc hay dev/ vào tep-live.js thì dong-goi.js dừng lại', () => {
  const cho = new Set([...TRANG, ...MAYCHU]), rieng = [...fs.readdirSync(ROOT).filter(f => /\.(js|html|css|svg|webmanifest)$/.test(f) && !cho.has(f)), ...fs.readdirSync(path.join(ROOT, 'dev')).map(f => 'dev/' + f)]; assert.ok(rieng.length > 60);
  assert.deepEqual(rieng.filter(f => !CAM.test(f)), [], 'thêm tên tệp vào CAM trong dong-goi.js'); assert.deepEqual([...cho, ...G.map(f => 'g/' + f)].filter(f => CAM.test(f)), []);
});
test('gói LIVE: từ điển bỏ câu chỉ có ở trang DEV, giữ đủ câu LIVE dùng ở 16 ngôn ngữ, mã băm đúng tệp đã lọc', t => {
  const doc = f => fs.readFileSync(f, 'utf8'), dong = s => s.trim().split(/\r?\n/), khoa = l => l.slice(0, l.indexOf('|')), bam = b => crypto.createHash('sha256').update(b).digest('hex');
  const tu = (f, n) => dong(doc(path.join(ROOT, f)).match(new RegExp(`const ${n} = \`([^\`]*)\``))[1]).map(khoa), en = new Set(tu('g/en.js', 'EN_TU')), rieng = tu('vanhanh-dich.js', 'VH_TU').filter(k => !en.has(k)); assert.ok(rieng.length > 100);
  const ngu = G.filter(f => /^ngu\w+\.js$/.test(f)), nguon = () => ngu.map(f => bam(fs.readFileSync(path.join(ROOT, 'g', f)))), truoc = nguon(), ra = path.join(tam(t), 'goi'); dongGoi(ra); assert.equal(ngu.length, 16); assert.deepEqual(nguon(), truoc, 'tệp nguồn giữ nguyên');
  for (const l of dong(doc(path.join(ra, 'kiem-tra.txt')))) { const [ma, f] = l.split('  '); assert.equal(bam(fs.readFileSync(path.join(ra, f))), ma, f); }
  // Moi chuoi va chu trong trang nguoi choi, cung cau bao cua may chu, phai dich y nhu voi tep nguon. Trang quan tri khong nap tu dien
  const chuoi = new Set(); for (const f of [...TRANG, ...G.filter(f => !/^(en|ngu\w+)\.js$/.test(f)).map(f => 'g/' + f), ...MAYCHU].filter(f => /\.(js|html)$/.test(f) && !/^(admin|quantri|phongthu)/.test(f))) {
    let s = doc(path.join(ROOT, f)).replace(/\/\*\{DEV\*\/[^]*?\/\*LIVE:([^]*?)\}\*\//g, (_, t) => t); for (let i = 0; i < 2; i++) s = s.replace(/\$\{[^{}`]*\}/g, '5');
    for (const re of [/'([^'\n]{2,300})'/g, /"([^"\n]{2,300})"/g, /`([^`]{2,300})`/g, />([^<>`]{2,300})[<`]/g, /([^<>`'"\n]{2,300})</g]) for (const [, x] of s.matchAll(re)) chuoi.add(x.trim());
  }
  assert.ok(chuoi.has('Dữ liệu không hợp lệ') && chuoi.size > 2000);
  const mo = (goc, f) => { const c = { localStorage: { getItem: () => f.slice(3, -3) }, window: {} }; vm.createContext(c); vm.runInContext(doc(path.join(goc, 'g/en.js')).replace(/\/\*\{DEV\*\/[^]*?\/\*LIVE:([^]*?)\}\*\//g, (_, t) => t) + ';this.d = enDich; this.m = enMap;', c); c.nap = 0; vm.runInContext(`{ const g = nguNap; nguNap = b => { this.nap = b; g(b); }; }` + doc(path.join(goc, 'g', f)), c); return c; };
  for (const f of ngu) {
    const a = mo(ROOT, f), b = mo(ra, f), co = new Set(dong(b.nap).map(khoa));
    assert.deepEqual([...en].filter(k => !co.has(k)), [], f + ' thiếu câu LIVE'); assert.deepEqual(rieng.filter(k => co.has(k)), [], f + ' còn câu DEV');
    for (const k of en) assert.equal(b.m.get(k), a.m.get(k), f); for (const x of chuoi) assert.equal(b.d(x), a.d(x), f);
  }
});
