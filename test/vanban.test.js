// Ban may dich cua Dieu khoan, Rieng tu (vanban.js, g/vb*.js) va viec sua noi dung o trang quan tri DEV (vanban-qt.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js'), { dangChu, thanhHtml, NGU, baoGoc } = require('../vanban-qt.js'), { TRANG, G } = require('../tep-live.js'), { dongGoi } = require('../dong-goi.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), PASS = 'mat-khau-thu-1';
const hom = (cong = 0) => new Date(Date.now() + cong * 864e5).toLocaleDateString('sv');
const MA = 'en zhcn zhtw hi es fr ar bn pt ru id ja de ko th nl pap'.split(' ');

// Hinh dang tung dong: dau LIVE/DEV va loai khoi
const hinh = chu => chu.trim().split('\n').map(l => l === '@dev' ? l : /^[~^]?(## |- )?/.exec(l)[0]);
const ma = chu => [...chu.matchAll(/`([^`]*)`/g)].map(m => m[1]).sort();

test('mọi ngôn ngữ của trang đều có bản dịch đủ từng mục, từng dòng như bản tiếng Việt', () => {
  assert.deepEqual([...vm.runInNewContext(doc('g/en.js').replace(/\/\*\{DEV\*\/[^]*?\/\*LIVE:([^]*?)\}\*\//g, (_, t) => t) + ';NGU_DS.map(x => x[0])', { localStorage: { getItem: () => null } })], ['vi', ...MA]);
  for (const m of MA) assert.ok(G.includes(`vb${m}.js`), m);
  assert.ok(TRANG.includes('vanban.js')); for (const m of ['vi', ...MA]) assert.match(doc('vanban.js'), new RegExp(`\\['${m}', `));
  const khoa = [...new Set(['dieukhoan', 'riengtu'].flatMap(f => [...doc(f + '.html').matchAll(/data-k="(\w+)"/g)].map(x => x[1])).concat('cu', 'dv_ten', 'dv_diachi', 'dv_lienhe', 'dv_maychu'))];
  for (const m of MA) {
    let d; vm.runInNewContext(doc(`g/vb${m}.js`), { napVanBan: x => { d = x; } });
    for (const k of khoa) assert.ok(d[k]?.trim(), `${m}: thiếu ${k}`);
    for (const f of ['dieukhoan', 'riengtu']) {
      const vi = dangChu(doc(f + '.html'));
      assert.deepEqual(hinh(d.noi[f]), hinh(vi), `${m}: ${f}`);
      assert.deepEqual(ma(d.noi[f]), ma(vi), `${m}: ${f} tên khóa, cookie`);
    }
  }
});
test('dạng chữ thành HTML luôn thoát thẻ', () => {
  const h = thanhHtml('## <img src=x onerror=alert(1)>\n- "a" & `<script>`\nđoạn </article><script>x</script>');
  assert.doesNotMatch(h, /<img|<script|<\/article/); assert.match(h, /<h2>&lt;img/); assert.match(h, /<ul>\n<li>&quot;a&quot; &amp; <code>&lt;script&gt;<\/code><\/li>\n<\/ul>/);
});

async function mo(t, dev = true, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vb-'))) {
  const app = (dev ? taoDev : create)({ dir });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(b && { 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }), s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; }; return { raw: p => g('GET', p), get: p => g('GET', 'api/' + p), post: (p, b = {}) => g('POST', 'api/' + p, b) }; };
  const quan = async (vai = 'chu') => { const ten = 'nv_' + vai; await setAdmin(app, ten, PASS); app.q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: PASS })).status, 200); return c; };
  return { app, khach, quan };
}
const CHU = '## 1. Mục mới <b>\n- gạch một\nĐoạn văn đủ dài để qua được giới hạn tối thiểu của máy chủ.';
const gui = (c, x) => c.post('admin/vanban', { muc: 'dieukhoan', ver: 0, hieuluc: hom(), noidung: CHU, reason: 'thử', ...x });

test('LIVE: không có đường, trang quản trị, bảng hay liên kết; trang là bản tĩnh', async t => {
  const m = await mo(t, false), k = m.khach();
  for (const u of ['qt-vanban.html', 'qt-vanban.js', 'vanban-qt.js']) assert.equal((await k.raw(u)).status, 404, u);
  assert.ok(!Object.keys(m.app.routes).some(r => /vanban/.test(r))); assert.doesNotMatch((await k.raw('admin.html')).chu, /qt-vanban/);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name = 'vanban'").get().n, 0);
  assert.equal((await k.raw('dieukhoan.html')).chu.replace(/<html data-api[^>]*? lang/, '<html lang'), doc('dieukhoan.html'));
  for (const u of ['vanban.js', 'g/vben.js', 'g/vbpap.js']) assert.equal((await k.raw(u)).status, 200, u);
});
test('mặc định chỉ Chủ; Chủ giao quyền thì vai khác mới xem, sửa', async t => {
  const m = await mo(t), chu = await m.quan(), ql = await m.quan('quanly');
  assert.equal((await m.khach().get('admin/vanban')).status, 401);
  for (const c of [ql]) { assert.equal((await c.get('admin/vanban')).status, 403); assert.equal((await gui(c)).status, 403); }
  assert.match((await chu.raw('admin.html')).chu, /href="qt-vanban\.html"/);
  assert.equal((await chu.get('admin/vanban')).status, 200);
});
test('lưu, ngày hiệu lực, quay lại mặc định, ghi nhật ký, thoát HTML', async t => {
  const m = await mo(t), chu = await m.quan(), k = m.khach(), xem = async () => (await k.raw('dieukhoan.html')).chu, goc = await xem();
  const d = (await chu.get('admin/vanban')).j; assert.match(d.van[0].macDinh, /^Dùng OmegaVI[^]*## 1\./); assert.doesNotMatch(d.van[0].macDinh, /^[~^@]|Trang không bán chip/m);

  const r = await gui(chu); assert.equal(r.status, 200, r.chu);
  let s = await xem(); assert.match(s, /<article id="vb" data-tuy>\n<h2>1\. Mục mới &lt;b&gt;<\/h2>/); assert.doesNotMatch(s, /Ai vận hành/);
  assert.equal((await gui(chu)).status, 409, 'số phiên bản cũ');

  // Ban hen ngay sau chua hien
  assert.equal((await gui(chu, { ver: r.j.id, hieuluc: hom(3), noidung: CHU.replace('Mục mới', 'Bản hẹn') })).status, 200);
  s = await xem(); assert.match(s, /Mục mới/); assert.doesNotMatch(s, /Bản hẹn/);

  const ver = (await chu.get('admin/vanban')).j.van[0].ver;
  assert.equal((await chu.post('admin/vanban/macdinh', { muc: 'dieukhoan', ver, hieuluc: hom(), reason: 'quay lại' })).status, 200);
  const ngay = hom().split('-').reverse().join('/'); assert.equal(await xem(), goc.replace(/<time datetime="[^"]*">[^<]*<\/time>/, `<time datetime="${hom()}">${ngay}</time>`)); // ngay hieu luc la ngay doi ve
  assert.equal((await chu.get('admin/vanban')).j.van[0].lichSu.length, 3);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM audit WHERE action IN ('Sửa văn bản', 'Đưa văn bản về mặc định')").get().n, 3);
});
test('bản hẹn ngày cũ không tự hiện lên đè bản lưu sau; hẹn tiếp thì vẫn lần lượt có hiệu lực', async t => {
  const m = await mo(t), chu = await m.quan(), k = m.khach(); let ver = 0;
  const luu = async (chu_, cong) => { const r = await gui(chu, { ver, hieuluc: hom(cong), noidung: CHU.replace('Mục mới', chu_) }); assert.equal(r.status, 200, r.chu); return ver = r.j.id; };
  const qua = n => m.app.q('UPDATE vanban SET hieuluc = date(hieuluc, ?)').run(`-${n} days`), xem = async () => /<h2>1\. ([^&]*) &lt;/.exec((await k.raw('dieukhoan.html')).chu)[1];
  await luu('Bản hẹn sai', 3); await luu('Bản sửa', 0); assert.equal(await xem(), 'Bản sửa');
  qua(3); assert.equal(await xem(), 'Bản sửa');
  await luu('Hẹn một', 2); await luu('Hẹn hai', 4); assert.equal(await xem(), 'Bản sửa');
  qua(2); assert.equal(await xem(), 'Hẹn một'); qua(2); assert.equal(await xem(), 'Hẹn hai');
});
test('gói LIVE bỏ hẳn phần riêng bản DEV của Điều khoản, Riêng tư ở mọi ngôn ngữ, các dòng khác giữ nguyên', t => {
  const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'vbg-')), ra = path.join(goc, 'goi'); t.after(() => fs.rmSync(goc, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })); dongGoi(ra);
  const lay = f => fs.readFileSync(path.join(ra, f), 'utf8'), boDev = c => c.trim().split('\n@dev\n')[0].split('\n').filter(l => l[0] !== '^').join('\n');
  const nap = s => { let d; vm.runInNewContext(s, { napVanBan: x => { d = x; } }); return d; };
  for (const f of ['dieukhoan', 'riengtu']) { const s = lay(f + '.html'); assert.doesNotMatch(s, /DEV|ép bài|class="dev"/, f); assert.equal(dangChu(s), boDev(dangChu(doc(f + '.html')))); assert.match(s, /<\/article>\n<\/main><script src="vanban\.js">/); }
  for (const m of MA) {
    const s = lay(`g/vb${m}.js`), a = nap(s), b = nap(doc(`g/vb${m}.js`)); assert.doesNotMatch(s, /DEV|@dev/, m);
    for (const f of ['dieukhoan', 'riengtu']) { assert.equal(a.noi[f], boDev(b.noi[f]), m); b.noi[f] = a.noi[f]; } assert.equal(JSON.stringify(a), JSON.stringify(b), m);
  }
  assert.ok(!fs.existsSync(path.join(ra, 'vanban-qt.js')) && !fs.existsSync(path.join(ra, 'qt-vanban.js')));
});
test('trang sửa: lưu một form không làm mất chữ đang gõ ở form khác, và vẫn gửi số phiên bản lúc bắt đầu gõ', async () => {
  const o = (name, v) => ({ name, value: v, defaultValue: v }), gui = []; let lan = 0, form = [];
  const taoForm = (van, ds) => { const e = Object.assign(ds, Object.fromEntries(ds.map(x => [x.name, x]))); return { dataset: van ? { van } : {}, elements: e, querySelector: () => ({}) }; };
  const trang = { set innerHTML(_) { form = [taoForm(null, [o('ten', ''), o('reason', '')]), ...['dieukhoan', 'riengtu'].map(m => taoForm(m, [o('noidung', 'gốc ' + lan), o('hieuluc', '2030-01-01'), o('reason', '')]))]; } };
  const ctx = vm.createContext({ esc: String, fmt: String, goc: String, gio: String, bang: () => '', bao() {}, loiTrang(e) { throw e; }, confirm: () => true, $: id => id === 'trang' ? trang : form[0],
    document: { querySelectorAll: s => s === '[data-nap]' ? [] : s.startsWith('#donvi') ? form : form.slice(1) },
    api: async (p, b) => { if (b) return gui.push(b); lan++; return { sua: true, homNay: '2030-01-01', dai: [50, 30000], verDonVi: lan, ngu: 'vi', nguTen: { vi: 'Tiếng Việt' }, truong: { ten: '' }, truongTen: { ten: { ten: 'Tên', max: 9 } }, van: ['dieukhoan', 'riengtu'].map(muc => ({ muc, ten: muc, ver: lan * 10, verVi: lan * 10, dang: null, macDinh: '', lichSu: [], moc: ['2030-01-01'], tinh: {}, vi: [] })) }; } });
  const cho = () => new Promise(r => setImmediate(r)); vm.runInContext(doc('qt-vanban.js'), ctx); await cho();
  const nop = f => f.onsubmit({ preventDefault() {}, target: f });
  form[1].elements.noidung.value = 'đang gõ dở'; form[0].elements.ten.value = 'Tên mới'; nop(form[0]); await cho();
  assert.equal(gui[0].truong.ten, 'Tên mới'); assert.equal(form[1].elements.noidung.value, 'đang gõ dở'); assert.equal(form[2].elements.noidung.value, 'gốc 2'); assert.equal(form[0].elements.ten.value, '');
  nop(form[1]); await cho(); assert.equal(gui[1].ver, 10); assert.equal(gui[1].noidung, 'đang gõ dở');
  assert.equal(form[1].elements.noidung.value, 'gốc 3'); nop(form[2]); await cho(); assert.equal(gui[2].ver, 30);
});
test('bản dịch sửa ở quản trị: lưu riêng từng tiếng, báo thiếu và cũ, tiếng chưa sửa giữ cách cũ, thoát HTML, ghi nhật ký', async t => {
  assert.deepEqual(Object.keys(NGU), MA); for (const m of MA) { let d; vm.runInNewContext(doc(`g/vb${m}.js`), { napVanBan: x => { d = x; } }); assert.ok(baoGoc(m).length > 10 && d.may.endsWith(baoGoc(m)) && baoGoc(m) !== d.may, m); }
  const m = await mo(t), chu = await m.quan(), k = m.khach(), xem = async (f = 'dieukhoan') => (await k.raw(f + '.html')).chu, goc = await xem();
  const lay = async (ngu = 'vi') => { const r = await chu.get('admin/vanban?ngu=' + ngu); assert.equal(r.status, 200, r.chu); return r.j.van[0]; }, tinh = async n => (await lay()).tinh[n].join();
  const EN = '## 1. New <script>x</script>\n- one $& line\nA paragraph long enough to pass the minimum length.', dich = async (ngu, x = {}) => { const v = await lay(ngu); return gui(chu, { ngu, ver: v.ver, verVi: v.verVi, noidung: EN, ...x }); };
  const v = await lay('en'); assert.match(v.macDinh, /^By using OmegaVI/); assert.doesNotMatch(v.macDinh, /^[~^@]/m); assert.match(v.vi[0], /^Dùng OmegaVI/); assert.equal(await tinh('en'), 'may');

  // Tieng Viet con mac dinh: chi them ban tieng Anh, phan con lai cua trang nguyen ven
  assert.equal((await dich('en')).status, 200); let s = await xem();
  const mau = /<template data-ngu="en" data-bao="The Vietnamese version is the original and prevails\.">\n([^]*?)<\/template>\n/; assert.match(mau.exec(s)[1], /<h2>1\. New &lt;script&gt;x&lt;\/script&gt;<\/h2>\n<ul>\n<li>one \$&amp; line/);
  assert.equal(s.replace(mau, ''), goc); assert.doesNotMatch(await xem('riengtu'), /<template/); assert.equal(await tinh('en'), 'sua'); assert.equal(await tinh('fr'), 'may');
  assert.match(m.app.q("SELECT detail FROM audit WHERE action = 'Sửa văn bản'").get().detail, /^Điều khoản sử dụng \(Tiếng Anh\), phiên bản #1/);

  // Sua tieng Viet: ban tieng Anh thanh cu, khong dua ra nua; luu lai ban dich thi hien
  const lucCu = await lay('en'); assert.equal((await gui(chu)).status, 200); s = await xem(); assert.match(s, /data-tuy/); assert.doesNotMatch(s, /<template/); assert.equal(await tinh('en'), 'cu'); assert.equal(await tinh('fr'), 'thieu');
  assert.equal((await dich('en', { verVi: lucCu.verVi })).status, 409, 'tiếng Việt đổi sau lúc mở trang'); assert.equal((await dich('en', { ver: 0 })).status, 409);
  assert.equal((await dich('en')).status, 200); assert.equal((await dich('fr')).status, 200); s = await xem(); assert.match(s, mau); assert.match(s, /<template data-ngu="fr"/); assert.equal(await tinh('en'), 'sua');

  // Hen ngay: ban dich cho ngay toi la dich tu ban tieng Viet cua ngay do, hien dung ngay
  assert.equal((await gui(chu, { ver: (await lay()).ver, hieuluc: hom(3), noidung: CHU.replace('Mục mới', 'Bản hẹn') })).status, 200); assert.deepEqual((await lay()).moc, [hom(), hom(3)]); assert.equal(await tinh('en'), 'sua,cu'); assert.equal((await lay('en')).vi.length, 2);
  assert.equal((await dich('en', { hieuluc: hom(3), noidung: EN.replace('New', 'Later') })).status, 200); assert.equal(await tinh('en'), 'sua,sua'); assert.match(await xem(), /1\. New/); assert.doesNotMatch(await xem(), /Later/);
  m.app.q("UPDATE vanban SET hieuluc = date(hieuluc, '-3 days')").run(); s = await xem(); assert.match(s, /1\. Later/); assert.doesNotMatch(s, /data-ngu="fr"/); assert.equal(await tinh('fr'), 'cu');

  // Ve ban may dich
  const x = await lay('en'); assert.equal((await chu.post('admin/vanban/macdinh', { muc: 'dieukhoan', ngu: 'en', ver: x.ver, verVi: x.verVi, hieuluc: hom(), reason: 'bỏ bản dịch' })).status, 200); assert.equal(await tinh('en'), 'thieu'); assert.doesNotMatch(await xem(), /<template/);
  for (const ngu of ['xx', '__proto__', 5, null]) assert.equal((await gui(chu, { ngu })).status, 400); assert.equal((await chu.get('admin/vanban?ngu=xx')).status, 400);
  assert.equal((await (await m.quan('quanly')).post('admin/vanban', { muc: 'dieukhoan', ngu: 'en' })).status, 403);
});
test('kho có từ trước khi sửa được bản dịch: mở được, bản tiếng Việt đã sửa còn nguyên', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vbcu-')); let app = taoDev({ dir });
  app.q('DROP TABLE vanban').run(); app.q('CREATE TABLE vanban(id INTEGER PRIMARY KEY AUTOINCREMENT, muc TEXT NOT NULL, luc INTEGER NOT NULL, admin TEXT NOT NULL, hieuluc TEXT NOT NULL, noidung TEXT, lydo TEXT NOT NULL)').run();
  app.q("INSERT INTO vanban(muc, luc, admin, hieuluc, noidung, lydo) VALUES('dieukhoan', 1, 'cu', '2026-01-01', ?, 'cũ')").run(CHU); await app.close();
  const m = await mo(t, true, dir), chu = await m.quan(); assert.match((await m.khach().raw('dieukhoan.html')).chu, /data-tuy>\n<h2>1\. Mục mới/);
  const v = (await chu.get('admin/vanban?ngu=en')).j.van[0]; assert.equal(v.verVi, 1); assert.deepEqual(v.tinh.en, ['thieu']); assert.equal((await gui(chu, { ngu: 'en', verVi: 1 })).status, 200);
});
test('trang người xem: có bản dịch đã sửa thì hiện nó, không có thì như cũ', () => {
  const chay = (sua, tuy) => {
    const e = () => ({ children: [], append() {}, dataset: {}, set textContent(v) { this.chu = v; }, get textContent() { return this.chu ?? ''; } }), may = e(), bai = { dataset: tuy ? { tuy: '' } : {}, replaceChildren(...x) { this.co = x; }, append() { this.ve = true; } }, chon = e(), gio = Object.assign(e(), { dateTime: '2026-12-25' });
    const c = { localStorage: { getItem: () => 'en' }, Option: function () {}, location: { hash: '' }, document: { title: '', documentElement: {}, body: { dataset: { vb: 'dieukhoan' } }, head: e(), createElement: e, getElementById: id => id === 'vb' ? bai : chon, querySelectorAll: () => [], querySelector: s => s === 'time' ? gio : s === '[data-k="may"]' ? may : s === 'template[data-ngu="en"]' && sua ? { content: 'BAN SUA', dataset: { bao: 'goc' } } : null } };
    c.window = c; vm.runInNewContext(doc('vanban.js'), c); vm.runInNewContext(doc('g/vben.js'), c); return { bai, may };
  };
  for (const tuy of [false, true]) { const { bai, may } = chay(true, tuy); assert.deepEqual([...bai.co], ['BAN SUA']); assert.equal(may.chu, 'goc'); assert.ok(!bai.lang); }
  assert.equal(chay(false, false).bai.ve, true); const x = chay(false, true); assert.equal(x.bai.lang, 'vi'); assert.match(x.may.chu, /no translation yet/); assert.ok(!x.bai.co);
});
test('từ chối dữ liệu sai; thông tin đơn vị được thoát HTML và giới hạn độ dài', async t => {
  const m = await mo(t), chu = await m.quan(), k = m.khach();
  for (const x of [{ muc: 'khac' }, { muc: '__proto__' }, { noidung: 'ngắn' }, { noidung: 'a'.repeat(30001) }, { noidung: CHU + '\u0000' }, { noidung: 5 }, { hieuluc: hom(-1) }, { hieuluc: '2027-02-30' }, { hieuluc: '' }, { reason: '' }])
    assert.equal((await gui(chu, x)).status, 400, JSON.stringify(x).slice(0, 60));
  const dv = (truong, ver = 0) => chu.post('admin/vanban', { muc: 'donvi', ver, reason: 'điền', truong });
  assert.equal((await dv({ ten: 'a'.repeat(121) })).status, 400); assert.equal((await dv({ diachi: 'a\nb' })).status, 400);
  assert.equal((await dv({ ten: '"><script>x</script> $&', lienhe: 'kênh thử' })).status, 200);
  for (const f of ['dieukhoan.html', 'riengtu.html']) {
    const s = (await k.raw(f)).chu;
    assert.match(s, /<div class="donvi">/); assert.match(s, /&quot;&gt;&lt;script&gt;x&lt;\/script&gt; \$&amp;/); assert.doesNotMatch(s, /<script>x/); assert.doesNotMatch(s, /dv_diachi/);
  }
});
