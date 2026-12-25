// Quang cao doi tac: nhan, lich chay, dem luot hien va bam, lien ket an toan, thoat HTML, quyen (g/quangcao.js, quantri.js, admin-qt.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js');
const MK = 'mat-khau-thu-1', PHUT = 6e4, NGAY = 864e5, X = '<img src=x onerror=alert(1)>"\'', js = x => JSON.parse(JSON.stringify(x));
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ngay = (lui = 0) => new Date(Date.now() - lui * NGAY).toLocaleDateString('sv');

// ===== Trinh duyet gia: chi du cho g/quangcao.js. Gan innerHTML la loi, de chu quan tri nhap khong the thanh the HTML =====
class The {
  constructor(ten) { Object.assign(this, { ten, con: [], cha: null, dataset: {}, className: '', textContent: '' }); }
  set innerHTML(_) { throw new Error('không được ghép HTML'); }
  get children() { return this.con; }
  get isConnected() { return this.goc || !!this.cha?.isConnected; }
  contains(x) { for (; x; x = x.cha) if (x === this) return true; return false; }
  dat(i, l) { for (const x of l) { x.remove(); x.cha = this; } this.con.splice(i, 0, ...l); }
  append(...l) { this.dat(this.con.length, l); }
  prepend(...l) { this.dat(0, l); }
  before(...l) { this.cha.dat(this.cha.con.indexOf(this), l); }
  remove() { if (this.cha) this.cha.con = this.cha.con.filter(x => x !== this); this.cha = null; }
  querySelectorAll(s) { return this.con.flatMap(x => [...((s === '[data-qc]' ? 'qc' in x.dataset : s === `${x.ten}.${x.className}`) ? [x] : []), ...x.querySelectorAll(s)]); }
}
function trang(qc, { api = true, lang = 'vi', soMuc = 2 } = {}) {
  const the = (ten, cls = '') => Object.assign(new The(ten), { className: cls }), nghe = {}, gui = [], hen = new Map(), xem = new Set(); let gio = 1e12, so = 0, io = null;
  const than = Object.assign(the('body'), { goc: true }), id = { lobby: the('main'), dlg: Object.assign(the('dialog'), { open: false }) }; than.append(id.lobby, id.dlg);
  const on = (k, f) => (nghe[k] ||= []).push(f), xep = () => { for (const x of [...id.lobby.con]) x.remove(); for (let i = 0; i < soMuc; i++) id.lobby.append(the('h2', 'sec'), the('div', 'luoi')); };
  const ctx = vm.createContext({
    CFG: { qc }, tab: 'game', lobby: xep, views: { promo: () => { for (const x of [...id.dlg.con]) x.remove(); id.codeForm = the('form'); id.dlg.append(the('h2'), id.codeForm); } }, $: k => id[k],
    document: { documentElement: { dataset: api ? { api: '' } : {}, lang }, hidden: false, createElement: k => the(k), addEventListener: on, querySelectorAll: s => than.querySelectorAll(s) },
    Image: function () { return the('img'); }, IntersectionObserver: function (f) { io = f; return { observe: a => { if (!xem.has(a)) { xem.add(a); a.moi = true; } }, unobserve: a => xem.delete(a) }; },
    Date: { now: () => gio }, setTimeout: (f, ms) => (hen.set(++so, { f, luc: gio + ms }), so), clearTimeout: i => hen.delete(i), addEventListener: on,
    fetch: async (u, o) => { gui.push([u, js(JSON.parse(o.body))]); },
  });
  ctx.window = ctx; vm.runInContext(doc('g/quangcao.js'), ctx, { filename: 'g/quangcao.js' });
  const o = {
    ctx, id, gui, xem, qc: () => than.querySelectorAll('[data-qc]'), ban: k => (nghe[k] || []).forEach(f => f()), troi: ms => { const den = gio + ms; for (;;) { const [i, h] = [...hen].filter(([, h]) => h.luc <= den).sort((a, b) => a[1].luc - b[1].luc)[0] || []; if (!i) break; hen.delete(i); gio = h.luc; h.f(); } gio = den; },
    hien: (a, co = true) => { a.moi = false; io([{ target: a, isIntersecting: co }]); }, // bo quan sat bao hinh vao, ra man hinh
    moiXem: () => { const l = [...xem].filter(a => a.moi); l.forEach(a => o.hien(a)); return l.length; }, // vua goi observe thi bo quan sat bao ngay mot lan
    dem: loai => gui.flatMap(([, b]) => b[loai]), an: v => { ctx.document.hidden = v; o.ban('visibilitychange'); },
  };
  return o;
}
const mau = (id, x) => ({ id, ten: 'Đối tác ' + id, hinh: 'ma' + id, link: 'https://example.com/' + id, vitri: 'dau', ...x });

test('sảnh: có nhãn, đúng vị trí, liên kết an toàn, không có quảng cáo thì không chừa chỗ', () => {
  const g = trang([mau(1), mau(2, { vitri: 'giua' }), mau(3, { vitri: 'khuyenmai' }), mau(4, { vitri: 'la' })]); g.ctx.lobby();
  assert.deepEqual(g.qc().map(a => a.dataset.qc), [1, 2]); const l = g.id.lobby.con; assert.equal(l[0].className, 'qc-day'); assert.equal(l.at(-3).className, 'qc-day'); assert.equal(l.at(-2).ten, 'h2', 'giữa sảnh nằm trước mục cuối');
  g.ctx.views.promo('chào'); assert.deepEqual(g.qc().map(a => a.dataset.qc), [1, 2, 3]); assert.deepEqual(g.id.dlg.con.map(x => x.className || x.ten), ['h2', 'qc-day', 'form']);
  for (const a of g.qc()) {
    const [i, s] = a.con; assert.equal(s.ten, 'small'); assert.equal(s.textContent, 'Quảng cáo'); assert.equal(i.src, `/api/qc/hinh?ma=ma${a.dataset.qc}`);
    assert.equal(a.target, '_blank'); for (const r of ['noopener', 'noreferrer', 'sponsored']) assert.ok(a.rel.split(' ').includes(r), r);
  }
  g.ctx.tab = 'khac'; g.ctx.lobby(); assert.equal(g.id.lobby.querySelectorAll('[data-qc]').length, 0, 'chỉ ở thẻ trò chơi');
  const en = trang([mau(1)], { lang: 'en' }); en.ctx.lobby(); assert.equal(en.qc()[0].con[1].textContent, 'Ad');
  const mot = trang([mau(1, { vitri: 'giua' })], { soMuc: 1 }); mot.ctx.lobby(); assert.equal(mot.id.lobby.con.at(-1).className, 'qc-day');
  for (const ds of [[], undefined]) { const r = trang(ds); r.ctx.lobby(); r.ctx.views.promo(); assert.equal(r.id.lobby.con.length, 4); assert.equal(r.id.dlg.con.length, 2); }
  const tinh = trang([mau(1)], { api: false }); tinh.ctx.lobby(); assert.equal(tinh.qc().length, 0, 'bản tĩnh không có máy chủ thì không hiện'); assert.equal(tinh.ctx.qcDem, undefined);
});

test('sảnh: chặn link lạ, tên và mã hình không thành HTML, hình hỏng thì gỡ cả khung', () => {
  const g = trang(['javascript:alert(1)', ' javascript:alert(1)//https://', 'JaVaScRiPt:alert(1)', 'data:text/html,x', 'http://example.com', '//example.com', '', undefined, null].map((link, i) => mau(i + 1, { link }))); g.ctx.lobby(); assert.equal(g.qc().length, 0); assert.equal(g.id.lobby.con.length, 4);
  const h = trang([mau(1, { ten: X, hinh: 'a&b="' + X }), mau(2)]); h.ctx.lobby(); const [a, b] = h.qc(); assert.equal(a.con[0].alt, X, 'tên chỉ là chữ thay hình'); assert.equal(a.con[1].textContent, 'Quảng cáo'); assert.match(a.con[0].src, /^\/api\/qc\/hinh\?ma=[\w%.!'()*~-]+$/);
  a.con[0].onerror(); assert.equal(h.qc().length, 1); b.con[0].onerror(); assert.equal(h.id.lobby.con.length, 4, 'không để khung trống');
});

test('sảnh: chỉ đếm hiện khi thấy đủ một giây, không đếm khi bị che, không lặp', () => {
  const g = trang([mau(1), mau(2)]); g.ctx.lobby(); let [a, b] = g.qc();
  g.hien(a); g.troi(900); g.hien(a, false); g.troi(9000); assert.equal(g.gui.length, 0, 'lướt qua thì không tính');
  g.hien(a); g.hien(b); g.troi(1000); assert.equal(g.gui.length, 0, 'gom lại rồi mới gửi'); g.troi(3000); assert.deepEqual(g.gui, [['/api/qc/dem', { hien: [1, 2], bam: [], skXem: [], skBam: [] }]]);
  for (let i = 0; i < 5; i++) { g.ctx.lobby(); g.moiXem(); g.troi(5 * PHUT); } assert.deepEqual(g.dem('hien'), [1, 2], 'vẽ lại sảnh không đếm thêm'); assert.equal(g.xem.size, 2, 'bỏ quan sát hình cũ');
  g.troi(6 * PHUT); g.ctx.lobby(); g.moiXem(); g.troi(4000); assert.deepEqual(g.dem('hien'), [1, 2, 1, 2], 'qua 30 phút thì tính lại');
  const c = trang([mau(1), mau(3, { vitri: 'khuyenmai' })]); c.ctx.lobby(); c.id.dlg.open = true; c.ctx.views.promo(); assert.equal(c.moiXem(), 2); c.troi(9000); assert.deepEqual(c.dem('hien'), [3], 'cửa sổ đang mở thì hình ở sảnh bị che');
  const d = trang([mau(1)]); d.ctx.lobby(); d.moiXem(); d.ctx.lobby(); d.troi(9000); assert.equal(d.gui.length, 0, 'hình đã gỡ thì không tính'); d.moiXem(); d.troi(1000); d.ban('pagehide'); assert.deepEqual(d.dem('hien'), [1], 'rời trang thì gửi nốt');
});

test('sảnh: chuyển thẻ trong giây đầu rồi quay lại vẫn được đếm', () => {
  const g = trang([mau(1)]); g.ctx.lobby(); g.moiXem(); g.troi(300); g.an(true); g.troi(9000); assert.equal(g.gui.length, 0, 'thẻ đang ẩn thì không tính');
  g.an(false); g.moiXem(); g.troi(4000); assert.deepEqual(g.dem('hien'), [1]);
  g.an(true); g.an(false); g.moiXem(); g.troi(4000); assert.deepEqual(g.dem('hien'), [1], 'không đếm lại');
});

test('sảnh: bấm chuột trái hay giữa đếm một lần trong một giờ, gửi ngay', () => {
  const g = trang([mau(1)]); g.ctx.lobby(); const [a] = g.qc(); a.onauxclick({ button: 2 }); assert.equal(g.gui.length, 0, 'chuột phải không phải là bấm');
  a.onclick(); assert.deepEqual(g.gui, [['/api/qc/dem', { hien: [], bam: [1], skXem: [], skBam: [] }]]); a.onclick(); a.onauxclick({ button: 1 }); g.ctx.lobby(); g.qc()[0].onclick(); g.troi(59 * PHUT); g.qc()[0].onclick(); assert.deepEqual(g.dem('bam'), [1]);
  g.troi(2 * PHUT); g.qc()[0].onauxclick({ button: 1 }); assert.deepEqual(g.dem('bam'), [1, 1]);
});

// ===== May chu =====
async function mo(t, them) {
  t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 4, 20, 12) }); // giua trua, de khong hong khi chay luc nua dem
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qc-')), app = create({ dir, limits: { register: 1e5 }, ...them }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`, khach = (ua = 'may-thu') => { let ck = ''; return async (m, p, b, h) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie: ck, origin: o, 'user-agent': ua, 'content-type': 'application/json', ...h }, body: b && JSON.stringify(b) }), s = r.headers.getSetCookie(); if (s.length) ck = s.map(x => x.split(';')[0]).join('; '); return { status: r.status, j: await r.json().catch(() => null) }; }; };
  const quan = async (ten, vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const c = khach(); assert.equal((await c('POST', 'admin/login', { name: ten, pass: MK })).status, 200); return c; };
  const ma = 'a'.repeat(40); app.q('INSERT INTO qc_hinh VALUES(?, ?, 400, 100, ?)').run(ma, 'image/png', Buffer.from('hinh')); // buoc kiem hinh da co o quantri.test.js
  const goc = x => ({ ten: 'Đối tác', hinh: ma, link: 'https://example.com/a', vitri: 'dau', tu: '', den: '', thutu: 0, bat: true, cach: 'bam', gia: 1000, ...x });
  const a = await quan('sep'), so = async ten => { const x = (await a('GET', 'admin/qt/qc')).j.list.find(y => y.ten === ten); return x && [x.hien, x.bam]; }, dangHien = async () => (await khach()('GET', 'state')).j.cfg.qc;
  return { app, a, khach, quan, goc, so, dangHien, luu: (x, c = a) => c('POST', 'admin/qt/qc', { qc: goc(x) }), nhich: ms => t.mock.timers.setTime(Date.now() + ms) };
}

test('máy chủ: chỉ gửi quảng cáo đang bật và trong ngày chạy, kể cả khi qua nửa đêm', async t => {
  const m = await mo(t), ds = { 'Không hạn': {}, 'Hôm nay': { tu: ngay(), den: ngay() }, 'Đang tắt': { bat: false }, 'Ngày mai': { tu: ngay(-1) }, 'Hôm qua': { den: ngay(1) } }; for (const [ten, x] of Object.entries(ds)) assert.equal((await m.luu({ ten, ...x })).status, 200, ten);
  const ten = async () => (await m.dangHien()).map(x => x.ten); assert.deepEqual(await ten(), ['Không hạn', 'Hôm nay']); assert.deepEqual(Object.keys((await m.dangHien())[0]).sort(), ['hinh', 'id', 'link', 'ten', 'vitri'], 'không lộ đơn giá, lịch chạy');
  const id = Object.fromEntries(m.app.q('SELECT ten, id FROM qc').all().map(x => [x.ten, x.id])), c = m.khach(); assert.equal((await c('POST', 'qc/dem', { hien: Object.values(id), bam: Object.values(id) })).j.n, 4, 'không đếm cho quảng cáo không chạy'); for (const k of ['Đang tắt', 'Ngày mai', 'Hôm qua']) assert.deepEqual(await m.so(k), [0, 0], k);
  m.nhich(12 * 36e5 + 1000); assert.deepEqual(await ten(), ['Không hạn', 'Ngày mai']);
  const a = await m.quan('sep_2'); assert.equal((await m.luu({ id: id['Không hạn'], ten: 'Không hạn', bat: false }, a)).status, 200); assert.deepEqual(await ten(), ['Ngày mai'], 'tắt là mất ngay');
});

test('máy chủ: đếm một lần mỗi người trong 30 phút (hiện) và một giờ (bấm); dữ liệu lạ bị từ chối', async t => {
  const m = await mo(t); await m.luu({}); const [{ id }] = await m.dangHien(), c = m.khach(), dem = (b = { hien: [id], bam: [id] }, k = c, h) => k('POST', 'qc/dem', b, h);
  const r = await Promise.all(Array.from({ length: 20 }, () => dem({ hien: Array(40).fill(id), bam: Array(40).fill(id) }))); assert.ok(r.every(x => x.status === 200)); assert.equal(r.reduce((s, x) => s + x.j.n, 0), 2); assert.deepEqual(await m.so('Đối tác'), [1, 1]);
  await dem(undefined, m.khach()); assert.deepEqual(await m.so('Đối tác'), [1, 1], 'bỏ cookie không thành người mới'); await dem(undefined, c, { 'x-forwarded-for': '9.9.9.9' }); assert.deepEqual(await m.so('Đối tác'), [1, 1], 'tự khai địa chỉ không ăn');
  const p = m.khach(); assert.equal((await p('POST', 'register', { name: 'xem_qc', pass: MK, w: blank() })).status, 200); await dem(undefined, p); await dem(undefined, p, { 'user-agent': 'may-khac' }); assert.deepEqual(await m.so('Đối tác'), [2, 2], 'người đã đăng nhập tính theo tài khoản');
  m.nhich(29 * PHUT); assert.equal((await dem()).j.n, 0); m.nhich(2 * PHUT); assert.equal((await dem()).j.n, 1, 'chỉ lượt hiện'); m.nhich(30 * PHUT); assert.equal((await dem()).j.n, 2);
  for (const b of [{ hien: id }, { bam: 'abc' }, { hien: null }, { hien: [null] }, { bam: [{}] }, { hien: [[id]] }, { bam: Array(41).fill(id) }]) assert.equal((await dem(b)).status, 400, JSON.stringify(b));
  assert.equal((await dem({ hien: [id + 1, -1, 0.5, String(id), '__proto__'] })).j.n, 0); assert.equal((await dem({ hien: ['x'.repeat(2000)] })).status, 413, 'gói quá lớn');
  assert.equal((await dem(undefined, c, { origin: 'https://la.example' })).status, 403, 'trang khác không gửi hộ được');
});

test('máy chủ: khách đổi User-Agent không thổi được số: mỗi mạng tối đa 10 lượt bấm một giờ, 30 lượt hiện 30 phút', async t => {
  const m = await mo(t); await m.luu({}); await m.luu({ ten: 'Khác' }); const [{ id }, { id: id2 }] = await m.dangHien(); let so = 0;
  const doi = async (b, n = 50) => { for (let i = 0; i < n; i++) await m.khach('may-' + so++)('POST', 'qc/dem', b); }; await doi({ hien: [id], bam: [id] }); assert.deepEqual(await m.so('Đối tác'), [30, 10]);
  await doi({ bam: [id2] }, 3); assert.deepEqual(await m.so('Khác'), [0, 3], 'trần tính riêng từng quảng cáo');
  const p = m.khach(); await p('POST', 'register', { name: 'nguoi_that', pass: MK, w: blank() }); await p('POST', 'qc/dem', { hien: [id], bam: [id] }); assert.deepEqual(await m.so('Đối tác'), [31, 11], 'người đã đăng nhập không vướng trần của mạng');
  m.nhich(31 * PHUT); m.app.qt.qcDon(); await doi({ hien: [id], bam: [id] }); assert.deepEqual(await m.so('Đối tác'), [61, 11], 'lượt bấm chưa đủ một giờ'); m.nhich(30 * PHUT); m.app.qt.qcDon(); await doi({ bam: [id] }); assert.deepEqual(await m.so('Đối tác'), [61, 21]);
});

test('máy chủ: IPv6 cùng dải /64 là một mạng, khác dải thì tính riêng', async t => {
  const m = await mo(t, { proxy: true }); await m.luu({}); const [{ id }] = await m.dangHien(), dem = (ip, ua = 'may-thu') => m.khach(ua)('POST', 'qc/dem', { hien: [id], bam: [id] }, { 'x-forwarded-for': ip });
  for (let i = 1; i <= 20; i++) await dem('2001:db8:1:2::' + i.toString(16)); assert.deepEqual(await m.so('Đối tác'), [1, 1], 'đổi địa chỉ trong dải không thành người mới');
  for (let i = 1; i <= 40; i++) await dem('2001:db8:1:2:a::' + i.toString(16), 'may-' + i); assert.deepEqual(await m.so('Đối tác'), [30, 10]);
  await dem('2001:db8:1:3::1'); await dem('198.51.100.7'); assert.deepEqual(await m.so('Đối tác'), [32, 12]);
  assert.match(doc('quantri.js'), /mang = PT\.mang\(c\.ip\); lim\.take\(`qc:\$\{mang\}`, 3000, 600000\)/, 'giới hạn số lệnh cũng gộp theo dải (gọi thật 3.000 lệnh thì test quá lâu)');
});

test('máy chủ: nhiều người thật chung một mạng vẫn được đếm riêng', async t => {
  const m = await mo(t); await m.luu({}); const [{ id }] = await m.dangHien(), b = { hien: [id], bam: [id] };
  for (let v = 0; v < 2; v++) for (let i = 0; i < 8; i++) await m.khach('dien-thoai-' + i)('POST', 'qc/dem', b); assert.deepEqual(await m.so('Đối tác'), [8, 8], 'tám máy khác nhau, mỗi máy một lần');
  for (let i = 0; i < 15; i++) { const c = m.khach(); assert.equal((await c('POST', 'register', { name: 'chung_mang_' + i, pass: MK, w: blank() })).status, 200); await c('POST', 'qc/dem', b); await c('POST', 'qc/dem', b); } assert.deepEqual(await m.so('Đối tác'), [23, 23], 'có tài khoản thì không bị trần');
});

test('máy chủ: chỉ Chủ và Quản lý sửa được, có nhật ký; link lạ bị từ chối', async t => {
  const m = await mo(t); await m.luu({}); const [{ id }] = await m.dangHien(), nguoi = m.khach(); await nguoi('POST', 'register', { name: 'nguoi_choi', pass: MK, w: blank() });
  for (const c of [m.khach(), nguoi]) { assert.equal((await m.luu({ id, ten: 'Phá' }, c)).status, 401); assert.equal((await c('POST', 'admin/qt/qc/hinh', { data: 'AAAA' })).status, 401); assert.equal((await c('GET', 'admin/qt/qc')).status, 401); }
  for (const [vai, xem, sua] of [['hotro', 403, 403], ['ketoan', 200, 403], ['quanly', 200, 200]]) {
    const c = await m.quan('nv_' + vai, vai); assert.equal((await c('GET', 'admin/qt/qc')).status, xem, vai); assert.equal((await m.luu({ id, ten: 'Của ' + vai }, c)).status, sua, vai); assert.equal((await c('POST', 'admin/qt/qc/hinh', { data: 'AAAA' })).status, sua === 200 ? 400 : 403, vai);
  }
  assert.deepEqual((await m.dangHien()).map(x => x.ten), ['Của quanly']); assert.deepEqual(m.app.q("SELECT admin FROM audit WHERE action = 'Sửa quảng cáo'").all().map(x => x.admin), ['nv_quanly']);
  for (const link of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', 'http://example.com', '//example.com', 'https://a:b@example.com', '']) assert.equal((await m.luu({ id, link })).status, 400, JSON.stringify(link)); assert.equal((await m.luu({ id: id + 99 })).status, 404);
  assert.equal((await m.luu({ id, link: 'https://example.com/"><script>x</script>' })).status, 200); assert.doesNotMatch((await m.dangHien())[0].link, /["<>]/);
});

test('trang quản trị: tên và link đối tác được thoát HTML ở danh sách và ô sửa', async () => {
  const s = doc('admin-qt.js'), dau = s.indexOf('  let dsQc = null;'), cuoi = s.indexOf('  // ===== Su kien =====', dau); assert.ok(dau > 0 && cuoi > dau);
  const ra = [], x = { ...mau(1, { ten: X, link: 'https://example.com/' + X, hinh: X }), tu: '', den: '', thutu: 0, bat: 1, cach: 'bam', gia: 1, hien: 2, bam: 1, tien: 0, chay: true }, c = vm.createContext({ localStorage: { getItem: () => null }, structuredClone });
  vm.runInContext(doc('config.js'), c); Object.assign(c, { ra, pages: {}, num: String, pt: String, tien: String, api: async () => ({ vitri: { dau: 'Đầu sảnh' }, cach: { bam: 'Theo lượt bấm' }, list: [x] }), mo: h => ra.push(h), gui() {}, $: () => ({ elements: { tep: {} }, set innerHTML(h) { ra.push(h); } }) });
  await vm.runInContext(`(async () => { ${s.slice(dau, cuoi)}; ra.push(await pages.qc()); suaQc(1); })()`, c);
  assert.equal(ra.length, 3); for (const h of ra) { assert.ok(!h.includes('<img src=x')); assert.ok(!h.includes('onerror=alert(1)>')); } for (const h of ra.slice(0, 2)) assert.equal(h.split('&#60;img src=x onerror=alert(1)&#62;&#34;&#39;').length, 3, 'tên và link');
});
