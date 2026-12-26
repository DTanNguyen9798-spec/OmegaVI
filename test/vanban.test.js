// Ban may dich cua Dieu khoan, Rieng tu (vanban.js, g/vb*.js) va viec sua noi dung o trang quan tri DEV (vanban-qt.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js'), { dangChu, thanhHtml } = require('../vanban-qt.js'), { TRANG, G } = require('../tep-live.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), PASS = 'mat-khau-thu-1';
const hom = (cong = 0) => new Date(Date.now() + cong * 864e5).toLocaleDateString('sv');
const MA = 'en zhcn zhtw hi es fr ar bn pt ru id ja de ko th nl pap'.split(' ');

// Hinh dang tung dong: dau LIVE/DEV va loai khoi
const hinh = chu => chu.trim().split('\n').map(l => l === '@dev' ? l : /^[~^]?(## |- )?/.exec(l)[0]);
const ma = chu => [...chu.matchAll(/`([^`]*)`/g)].map(m => m[1]).sort();

test('mọi ngôn ngữ của trang đều có bản dịch đủ từng mục, từng dòng như bản tiếng Việt', () => {
  assert.deepEqual([...vm.runInNewContext(doc('g/en.js') + ';NGU_DS.map(x => x[0])', { localStorage: { getItem: () => null } })], ['vi', ...MA]);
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

async function mo(t, dev = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vb-')), app = (dev ? taoDev : create)({ dir });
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
  assert.equal(await xem(), goc);
  assert.equal((await chu.get('admin/vanban')).j.van[0].lichSu.length, 3);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM audit WHERE action IN ('Sửa văn bản', 'Đưa văn bản về mặc định')").get().n, 3);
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
