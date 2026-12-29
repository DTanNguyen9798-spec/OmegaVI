// Dieu khoan, Chinh sach rieng tu: cau chu phai khop voi viec ma that su lam. Cuoi tep: cua 18+ cua trang mo rieng (vanhanh-chung.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { create, setAdmin } = require('../server.js'), { TRANG, G } = require('../tep-live.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), DK = doc('dieukhoan.html'), RT = doc('riengtu.html');
// Phan nguoi choi LIVE thay: bo cac khoi chi hien o DEV
const live = s => s.replace(/<(section|p|li) class="dev">[^]*?<\/\1>/g, '');
const mo = async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dk-')), app = create({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`; return { app, goc, goi: (duong, b, cookie = '') => fetch(`${goc}/api/${duong}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: goc, cookie }, body: JSON.stringify(b) }) };
};

test('hai trang viết đủ, ghi bản gốc, không còn ô chờ điền, không bịa liên hệ hay giấy phép', () => {
  for (const [f, s] of [['dieukhoan', DK], ['riengtu', RT]]) {
    assert.match(s, /Bản tiếng Việt này là bản gốc/, f); assert.match(s, /<time datetime="\d{4}-\d\d-\d\d">/, f);
    assert.doesNotMatch(s, /CẦN ĐIỀN|class="trong"|Bản nháp|bản nháp/, f);
    assert.doesNotMatch(s, /[\w.]+@[\w.]+|https?:|\d{9,}|được cấp phép|giấy phép số/, f);
  }
});
test('mục Tính năng dẫn tới hai trang (sảnh không còn chân trang), LIVE phục vụ được cùng mọi tệp chúng gọi', async t => {
  assert.doesNotMatch(doc('index.html'), /<footer>/); const chan = doc('app.js'), { goc } = await mo(t);
  for (const f of ['dieukhoan.html', 'riengtu.html']) {
    assert.ok(chan.includes(`href="${f}"`), f); const r = await fetch(`${goc}/${f}`), s = await r.text(); assert.equal(r.status, 200); assert.match(s, /<html data-api data-moi="LIVE"/);
    for (const [, u] of s.matchAll(/(?:src|href)="([^"#]+)/g)) assert.equal((await fetch(`${goc}/${u}`)).status, 200, `${f} gọi ${u}`);
  }
  assert.match(doc('dieukhoan.css'), /html:not\(\[data-moi=DEV\]\) \.dev,html\[data-moi=DEV\] \.live\{display:none\}/);
});
test('riêng tư: kể đủ mọi khóa trình duyệt mà LIVE ghi, đúng cookie và các hạn 30 ngày', () => {
  const khoa = new Set(); for (const f of [...TRANG, ...G.map(x => 'g/' + x)].filter(f => f.endsWith('.js'))) for (const [, k] of doc(f).matchAll(/['"](omegavi(?:_[a-z]+|\.[a-z]+\.)?|ov_[a-z]+)['"]/g)) khoa.add(k.endsWith('.') ? k + '*' : k);
  khoa.delete('omegavi_admin'); // trang chi doc, khong ghi
  assert.ok(khoa.has('omegavi.van.*')); assert.ok(khoa.size >= 5); assert.deepEqual([...khoa].filter(k => !live(RT).includes(`<code>${k}</code>`)), []);
  assert.ok(![...TRANG, ...G.map(x => 'g/' + x)].filter(f => f.endsWith('.js')).some(f => /setItem\(['"]omegavi_admin/.test(doc(f))));
  assert.match(doc('server.js'), /p: \['ov_choi' \+ DUOI, '\/api', 30 \* DAY\]/); assert.match(live(RT), /<code>ov_choi<\/code>[^<]*30 ngày/);
  assert.match(doc('nhatloi.js'), /GIU = 30 \* 864e5/); assert.match(doc('live.js'), /GIU = 30 \* NGAY/); assert.match(doc('server.js'), /phienChoi: 10,/);
});
test('riêng tư: nói đúng IP đăng nhập quản trị trong nhật ký và hạn giữ khi máy chủ giữ chip; không hứa số ngày trả lời', async t => {
  const { app, goi } = await mo(t); await setAdmin(app, 'chu_thu', 'mat khau dai 9x'); assert.equal((await goi('admin/login', { name: 'chu_thu', pass: 'sai' })).status, 401);
  assert.match(app.q("SELECT detail FROM audit WHERE action = 'Đăng nhập sai'").get().detail, /^Từ [\d.:]+$/); assert.match(live(RT), /ghi địa chỉ IP mỗi lần đăng nhập trang quản trị[^<]*kể cả lần gõ sai/);
  assert.match(doc('choi.js'), /GIU = 30 \* 864e5/); assert.doesNotMatch(doc('socai.js'), /DELETE FROM so_cai\b/); assert.match(live(RT), /chi tiết từng ván 30 ngày; sổ ghi từng lần chip thay đổi thì không tự xóa/); assert.match(live(RT), /Cũng còn giữ theo mã số đó: cược Casino Live/);
  for (const s of [DK, RT]) assert.doesNotMatch(s, /trả lời trong \d+ ngày/);
  assert.match(doc('dev/nhac-gio.js'), /KHO = 'ov_nhacgio'/); assert.match(RT, /<code>ov_nhacgio<\/code>/); assert.doesNotMatch(live(RT), /ov_nhacgio/);
});
test('riêng tư: xóa tài khoản thì mất và còn đúng như đã viết', async t => {
  const { app: { q }, goi } = await mo(t), r = await goi('register', { name: 'nguoithu', pass: 'mat khau dai 9' }), d = await r.json(); assert.equal(r.status, 200, d.error);
  const ck = r.headers.get('set-cookie').split(';')[0], truoc = q('SELECT * FROM players').get(); assert.ok(q('SELECT ip FROM sessions').get().ip);
  assert.equal((await goi('xoataikhoan', { uid: d.user.id, pass: 'mat khau dai 9' }, ck)).status, 200);
  const sau = q('SELECT * FROM players').get(); assert.equal(sau.name, `da_xoa_${truoc.id}`); assert.notDeepEqual(sau.hash, truoc.hash); assert.equal(sau.created, truoc.created); assert.equal(sau.seen, truoc.seen);
  assert.equal(q('SELECT COUNT(*) n FROM sessions').get().n, 0); assert.match(RT, /Còn giữ, gắn với một mã số thay cho tên: ngày tạo, lần dùng gần nhất/);
});
test('giới hạn tự đặt: chỉ nói có ở DEV, đúng như LIVE không có đường đó', async t => {
  const { app } = await mo(t); assert.ok(!Object.keys(app.routes).some(k => /gioihan|\/sdt|khoiphuc|\/nr\/|\/ch\//.test(k)));
  assert.match(live(DK), /chưa có chức năng tự đặt giới hạn/); assert.doesNotMatch(live(DK), /phải chờ 7 ngày/); assert.match(DK, /phải chờ 7 ngày/); assert.match(doc('dev/gioihan.js'), /CHO = 7 \* 864e5/);
});

// ---- Cua 18+ ----
function chay(pathname, tuoi) { // tuoi: gia tri dang nho, null la chua tra loi, 'chan' la localStorage bi chan
  const di = [], goi = [], ctx = vm.createContext({ location: { pathname, replace: u => di.push(u) }, document: { documentElement: { hidden: false } }, fetch: async u => { goi.push(u); return { ok: true, json: async () => ({}) }; },
    localStorage: { getItem: k => { if (tuoi === 'chan') throw new Error('SecurityError'); return k === 'omegavi_tuoi' ? tuoi : null; } } });
  vm.runInContext(doc('vanhanh-chung.js') + ';api("x");', ctx); return { di, goi, an: ctx.document.documentElement.hidden };
}
test('bàn riêng VIP: chưa trả lời đủ 18 thì về sảnh, không gọi máy chủ; đã trả lời thì vào thẳng', () => {
  for (const v of [null, 'chua', '', '1', 'chan']) assert.deepEqual(chay('/banvip.html', v), { di: ['index.html'], goi: [], an: true }, String(v));
  assert.deepEqual(chay('/banvip.html', 'du'), { di: [], goi: ['/api/x'], an: false });
});
test('trang quản trị, trợ giúp, khôi phục dùng chung tệp thì không bị đưa đi; sảnh không đưa ngược lại', () => {
  for (const p of ['/qt-hotro.html', '/qt-naprut.html', '/qt-cuahang.html', '/qt-khoiphuc.html', '/qt-marketing.html', '/hotro.html', '/khoiphuc.html']) assert.deepEqual(chay(p, null), { di: [], goi: ['/api/x'], an: false }, p);
  assert.doesNotMatch(doc('app.js'), /location\.(replace|assign|href)/);
});

test('hạn giữ 30 ngày ghi ở Chính sách riêng tư: chi tiết ván và báo lỗi quá hạn được dọn mỗi giờ, không chờ mở lại máy chủ', async t => {
  const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dk-')), goc = global.setInterval, gio = [];
  global.setInterval = (f, ms, ...x) => { if (ms === 36e5) gio.push(f); return goc(f, ms, ...x); };
  let app; try { app = require('../dev.js').taoDev({ dir }); } finally { global.setInterval = goc; }
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const cu = Date.now() - 31 * 864e5, moi = Date.now() - 29 * 864e5, cot = b => app.q(`SELECT name, type FROM pragma_table_info('${b}')`).all();
  const them = (b, luc, khac) => { const c = cot(b); app.q(`INSERT INTO ${b}(${c.map(x => x.name)}) VALUES(${c.map(() => '?')})`).run(...c.map(x => x.name in khac ? khac[x.name] : x.type === 'TEXT' ? '{}' + luc : luc)); };
  for (const l of [cu, moi]) { them('choi_van', l, { pid: 1, tro: 'taixiu' }); them('loi_js', l, {}); }
  for (const f of gio) f();
  assert.deepEqual(app.q('SELECT luc FROM choi_van').all().map(x => x.luc), [moi]); assert.deepEqual(app.q('SELECT cuoi FROM loi_js').all().map(x => x.cuoi), [moi]);
});
