// Trang quan tri va trang phu (DEV): khoang ngay sai khong lam ket trang, giu chu dang go, het phien, vai chi xem, nhan o nhap
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), MK = 'mat-khau-thu-1';

async function mo(t, tao = taoDev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-')), app = tao({ dir });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const quan = async ten => {
    await setAdmin(app, ten, MK); let ck = '';
    const goi = async (p, b) => { const r = await fetch(goc + p, { method: b ? 'POST' : 'GET', headers: { cookie: ck, origin: goc, ...(b && { 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }); ck = r.headers.getSetCookie().map(x => x.split(';')[0])[0] ?? ck; return { st: r.status, j: await r.json().catch(() => null) }; };
    assert.equal((await goi('/api/admin/login', { name: ten, pass: MK })).st, 200); return goi;
  };
  return { app, goc, quan };
}

test('báo cáo và phát chip: khoảng ngày ngược thì báo rồi vẽ lại khoảng trước, không kẹt trang', async t => {
  const m = await mo(t), chu = await m.quan('chu_bc');
  const ho = {}, bao = [], cho = [];
  const c = vm.createContext({ URLSearchParams, URL, Date, Intl, console, setTimeout: () => {}, scrollY: 0, scrollTo() {}, MOI: 'DEV', GAMES: [], $: () => null, FormData: function (f) { return Object.entries(f.o); },
    num: n => String(n), esc: String, dateVi: String, gameName: String, when: String, day: (lui = 0) => new Date(Date.now() - lui * 864e5).toLocaleDateString('sv'), table: () => '', pages: {}, note: s => bao.push(s), render() {}, act() {},
    document: { addEventListener: (k, f) => (ho[k] ??= []).push(f), createElement: () => ({ style: {} }), body: { append() {} }, head: { append() {}, appendChild: x => x }, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: { dataset: {} } },
    api: async p => { const r = await chu('/api/admin/' + p); if (r.st !== 200) throw new Error(r.j.error); return r.j; } });
  c.window = c; c.addEventListener = () => {};
  vm.runInContext(doc('baocao-tinh.js') + ';var QT = { DV: {}, bang: () => "", so: String, tien: String, lech: String };', c);
  vm.runInContext(doc('admin-bc.js'), c); vm.runInContext(doc('baocao-them.js'), c); vm.runInContext(doc('phat-them.js'), c);
  const gui = (ten, o) => ho.submit.forEach(f => f({ preventDefault() {}, target: { dataset: { [ten]: '' }, o, elements: { ...o, ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }])) } } }));
  const bam = data => ho.click.forEach(f => f({ target: { closest: s => s === `[data-${Object.keys(data)[0]}]` ? { dataset: data } : null } }));
  const nguoc = { tu: '2026-12-27', den: '2026-12-01' }, LOI = 'Ngày bắt đầu phải trước ngày kết thúc.';
  bam({ ph: 'the', v: 'tk' });
  for (const [trang, form, o, dau] of [['phat', 'phf', { ...nguoc, nhom: 'ngay' }, () => {}], ['baocao', 'kybc', nguoc, () => bam({ bc: 'ky', v: 'tuy' })], ['baocao', 'bktf', { ...nguoc, kieu: 'tuy' }, () => bam({ bkt: 'the', v: 'ky' })]]) {
    dau(); bao.length = 0; assert.match(await c.pages[trang](), new RegExp(`data-${form}`), form);
    gui(form, o); assert.match(await c.pages[trang](), new RegExp(`data-${form}`), `${form}: còn form`); assert.deepEqual(bao, [LOI], form);
    await c.pages[trang](); assert.equal(bao.length, 1, `${form}: vào lại không còn lỗi`);
  }
  c.api = async () => { throw new Error('mất mạng'); }; await assert.rejects(c.pages.phat(), /mất mạng/); await assert.rejects(c.pages.baocao(), /mất mạng/);
});

test('giuChu: giữ chữ đang gõ, trừ form vừa lưu và mật khẩu; phiếu khác không nhận nhầm', () => {
  const o = (name, value, them) => ({ name, type: 'text', value, defaultValue: '', disabled: false, ...them }), form = (giu, ...elements) => ({ dataset: { giu }, elements, closest: () => null });
  let ds; const c = vm.createContext({ document: { querySelectorAll: () => ds }, Event: class {} }); vm.runInContext(doc('giuchu.js') + ';this.giuChu = giuChu', c);
  const veMoi = () => [form('a', o('nd', ''), o('mk', '', { type: 'password' }), o('gia', 'moi', { defaultValue: 'moi' }), o('c', 'on', { type: 'checkbox', checked: false, defaultChecked: false }), o('c', 'on', { type: 'checkbox', checked: false, defaultChecked: false })), form('b', o('nd', ''))], gt = () => ds.map(f => f.elements.map(x => x.type === 'checkbox' ? x.checked : x.value));
  const go = () => { ds = veMoi(); const [a, b] = ds; a.elements[0].value = 'dở'; a.elements[1].value = 'bí mật'; a.elements[4].checked = true; b.elements[0].value = 'gửi'; return ds; };
  const cu = go(); let lai = c.giuChu(cu[1]); ds = veMoi(); lai();
  assert.deepEqual(gt(), [['dở', '', 'moi', false, true], ['']]);
  // Mo phieu khac: form a khong hien thi chu cho o do, khong roi sang form khac; hien lai thi con; gui xong thi het
  lai = c.giuChu(); ds = [form('khac', o('nd', ''))]; lai(); assert.deepEqual(gt(), [['']]);
  lai = c.giuChu(); ds = veMoi(); lai(); assert.equal(ds[0].elements[0].value, 'dở');
  lai = c.giuChu(ds[0]); ds = veMoi(); lai(); assert.equal(ds[0].elements[0].value, '');
  // Tep da chon: dua chinh o cu vao form moi, bao lai cho cho canh dung luong
  const tep = { name: 'tep', type: 'file', files: [1], dispatchEvent() { this.bao = true; } }; let thay; ds = [form('t', tep)]; lai = c.giuChu(); ds = [form('t', { name: 'tep', type: 'file', files: [], replaceWith: x => { thay = x; } })]; lai(); assert.equal(thay, tep); assert.ok(tep.bao);
});

test('mọi trang vẽ lại cả khối đều nạp giuchu.js và đánh dấu form; LIVE không có tệp', async t => {
  for (const f of ['hotro.html', 'qt-hotro.html', 'qt-lehoi.html', 'qt-khuyenmai.html']) assert.match(doc(f), /<script src="giuchu\.js"><\/script>/, f);
  for (const f of ['hotro-web.js', 'qt-hotro.js', 'qt-lehoi.js', 'qt-khuyenmai.js', 'lehoi-qc-quantri.js']) assert.match(doc(f), /data-giu="/, f);
  const d = await mo(t), l = await mo(t, create);
  assert.equal((await fetch(d.goc + '/giuchu.js')).status, 200); assert.equal((await fetch(l.goc + '/giuchu.js')).status, 404);
  assert.match(await (await fetch(d.goc + '/admin.html')).text(), /giuchu\.js/); assert.doesNotMatch(await (await fetch(l.goc + '/admin.html')).text(), /giuchu/);
});

test('hết phiên giữa chừng: báo tiếng Việt, không phải lỗi của trình duyệt', async () => {
  const thay = async (f, chay) => { const o = {}, bao = []; const c = vm.createContext({ crypto, api: async () => ({ user: null, ver: 0 }), bao: s => bao.push(s), tai: async s => s && bao.push(s), document: { querySelectorAll: () => [] }, $: id => o[id] ??= { scrollIntoView() {} }, kichban: 'ok' }); vm.runInContext(chay(doc(f)), c); await c.thu(); return bao[0]; };
  const lay = (s, re) => { const m = re.exec(s); assert.ok(m, String(re)); return m[0]; }, CAU = 'Phiên đã hết, hãy đăng nhập lại.';
  assert.equal(await thay('cuahang-web.js', s => `${lay(s, /^async function mua[\s\S]*?\n}/m)}; this.thu = () => mua({ id: 'nho' }).catch(e => bao(e.message))`), CAU);
  assert.equal(await thay('dautu-web.js', s => `${lay(s, /^async function lenh[\s\S]*?\n}/m)}; this.thu = () => lenh('dt/nhan', {}, () => '')`), CAU);
  assert.equal(await thay('gioithieu-web.js', s => `${lay(s, /\$\('nhan'\)\.onclick = async[\s\S]*?\n    };/)}; this.thu = () => $('nhan').onclick()`), CAU);
  assert.equal(await thay('banvip-web.js', s => `${lay(s, /^const viToi = .*$/m)}\n${lay(s, /^async function chuyen.*$/m)}; this.thu = () => chuyen('live/nap', {})`), CAU);
});

test('chọn hình ở form sự kiện, đối tác quảng cáo (không có chỗ cảnh báo) không ném lỗi', async () => {
  let nghe; vm.runInNewContext(doc('lehoi-truong.js'), { document: { addEventListener: (k, f) => { nghe = f; } } });
  await nghe({ target: { name: 'tep', files: [{}], form: { elements: {}, querySelector: () => null } } });
});

test('điều khoản, chặn nước: máy chủ nói vai có sửa được không, trang chỉ xem không có nút lưu', async t => {
  const m = await mo(t), chu = await m.quan('chu_v'), xem = await m.quan('nv_xem');
  const r = await chu('/api/admin/pt/vaitro', { ten: 'Chỉ xem', quyen: ['vanban.xem', 'vungtuoi.xem'], reason: 'thử' }); assert.equal(r.st, 200, JSON.stringify(r.j));
  m.app.q("UPDATE admins SET vai = (SELECT ma FROM vai_tro WHERE ten = 'Chỉ xem') WHERE name = 'nv_xem'").run();
  for (const [ai, sua] of [[chu, true], [xem, false]]) for (const p of ['vanban', 'vungtuoi']) {
    const d = await ai('/api/admin/' + p); assert.equal(d.st, 200); assert.equal(d.j.sua, sua, p);
    const o = {}, c = vm.createContext({ Date, location: { pathname: '/' }, document: { getElementById: id => o[id] ??= { scrollIntoView() {} }, querySelectorAll: () => [] }, fetch: async () => ({ ok: true, json: async () => d.j }) });
    vm.runInContext(doc('vanhanh-chung.js') + ';' + doc(`qt-${p}.js`), c); await new Promise(x => setTimeout(x, 10));
    const h = o.trang.innerHTML; assert.match(h, /<form/); assert.equal(/class="main"|name="reason"|data-macdinh/.test(h), sua, p); assert.equal(/disabled/.test(h), !sua, p);
  }
});

test('trang quản trị phụ: ô nhập nào cũng có nhãn', () => {
  for (const f of ['qt-khuyenmai.js', 'qt-gioithieu.js', 'qt-cuahang.js', 'qt-hotro.js', 'qt-naprut.js', 'dev/maynghi-quantri.js']) {
    // Bo cac o nam trong <label>, con lai phai co aria-label
    const s = doc(f).replace(/<label[\s\S]*?<\/label>/g, '');
    for (const [the] of s.matchAll(/<(?:input|select|textarea) [^\n]*?>/g)) assert.ok(/aria-label=|type="hidden"/.test(the) || /\$\{ten\}"\$\{NHAN/.test(the), `${f}: ${the.slice(0, 120)}`);
  }
  assert.match(doc('dev/toi-gioihan.js'), /ariaLabel = /);
});
