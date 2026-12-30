// Nhac thoi gian choi moi 60 phut (dev/nhac-gio.js): so phut lay tu may chu that, trang la DOM gia, dong ho gia
const { xoaSau } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { FAQ } = require('../hotro.js'), { TRANG, G, MAYCHU } = require('../tep-live.js'), { dongGoi } = require('../dong-goi.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), PHUT = 60000;

async function mo(t, tao = taoDev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-ng-')), app = tao({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const nguoi = async name => {
    const r = await fetch(goc + '/api/register', { method: 'POST', headers: { origin: goc, 'content-type': 'application/json' }, body: JSON.stringify({ name, pass: 'mat-khau-thu-1' }) }), cookie = r.headers.getSetCookie().at(-1).split(';')[0], { id } = (await r.json()).user;
    return { id, lay: u => fetch(goc + u, { headers: { cookie } }), choi: phut => app.q('INSERT OR REPLACE INTO gh_ngay VALUES(?, ?, 0, ?, 0)').run(id, new Date().toLocaleDateString('sv'), phut * PHUT) };
  };
  return { goc, nguoi };
}

// Mot tab. kho: localStorage dung chung giua cac tab; p: nguoi dang dang nhap
function tab(p, kho = new Map()) {
  class El {
    constructor(ten) { Object.assign(this, { ten, con: [], cha: null, hidden: false, nghe: {}, dataset: {}, textContent: '' }); }
    get parentNode() { return this.cha; }
    get classList() { const ds = () => (this.className || '').split(' ').filter(Boolean); return { contains: c => ds().includes(c), toggle: (c, co) => { this.className = [...ds().filter(x => x !== c), ...(co ? [c] : [])].join(' '); } }; }
    setAttribute(k, v) { this[k] = v; } addEventListener(k, f) { this.nghe[k] = f; }
    append(...l) { for (const e of l) { if (e.cha) e.cha.con = e.cha.con.filter(x => x !== e); e.cha = this; this.con.push(e); } }
    replaceChildren(...l) { this.con = []; this.append(...l); }
  }
  const el = { dlg: Object.assign(new El('dialog'), { open: false, className: '' }), body: Object.assign(new El('div'), { inert: false }) }, body = new El('body'), hen = new Map(), nghe = {}; let nay = 1e12, so = 0;
  const o = { p, el, lan: 0, hidden: false };
  const c = vm.createContext({ $: id => el[id], fetch: u => { o.lan++; return o.hua = o.p.lay(u).then(async r => { const d = await r.json(); return { ok: r.ok, json: async () => d }; }); }, w: { live: {} }, Date: { now: () => nay }, setInterval: (f, ms) => (hen.set(++so, { f, ms, at: nay + ms }), so), clearInterval: i => hen.delete(i),
    localStorage: { getItem: k => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, v) }, taiKhoan: { nguoi: () => o.p && { id: o.p.id } },
    document: { get hidden() { return o.hidden; }, createElement: t => new El(t), head: new El('head'), body, querySelector: () => null, addEventListener: (k, f) => { nghe[k] = f; } } });
  c.window = c;
  vm.runInContext('let hdXong = null, hdChay = [], bnHiemDang = null, loBan = false, dtBan = false, slBusy = false, slAuto = 0, qyBusy = false, qyAuto = 0, vtBusy = false, vtAuto = 0, tlPhat = null, pmPhat = null, lu = null;' + /const xtRanh = .+/.exec(doc('g/xemthu.js'))[0], c);
  vm.runInContext(doc('dev/nhac-gio.js'), c);
  const hop = body.con.find(e => e.id === 'nhacGio');
  return Object.assign(o, { c, hop, nghe, dat: s => vm.runInContext(s, c), thay: () => hop.hidden ? null : hop.con[0].textContent, dong: () => hop.con[2].onclick(),
    async qua(ms) { for (const toi = nay + ms; nay < toi;) { nay += 250; for (const h of [...hen.values()]) if (h.at <= nay) { h.at += h.ms; const lan = o.lan; h.f(); if (o.lan > lan) { await o.hua.catch(() => {}); await new Promise(r => setTimeout(r, 5)); } } } } });
}
const VAO = 8000; // du de hoi may chu mot lan va cho ranh

test('chỉ có ở DEV: LIVE không có tệp, không gọi tới; câu trợ giúp trỏ tới /toi nằm ở phần LIVE không chép', async t => {
  const dev = await mo(t), live = await mo(t, create), lay = async (m, u) => { const r = await fetch(m.goc + u); return [r.status, await r.text()]; };
  assert.equal((await lay(dev, '/dev/nhac-gio.js'))[0], 200); assert.match((await lay(dev, '/'))[1], /\/dev\/nhac-gio\.js/);
  assert.equal((await lay(live, '/dev/nhac-gio.js'))[0], 404); assert.doesNotMatch((await lay(live, '/'))[1], /nhac-gio/); assert.equal((await lay(live, '/api/ht/faq'))[0], 404);
  const cau = FAQ.find(x => x[0] === 'Tôi muốn hạn chế hoặc dừng chơi?')[1]; assert.match(cau, /\/toi\b/); assert.match(cau, /giới hạn cược/); assert.match(cau, /tự khóa đặt cược/); assert.equal((await lay(dev, '/toi'))[0], 200);
  assert.ok(![...TRANG, ...G, ...MAYCHU].includes('hotro.js'));
  // Goi LIVE that: tu dien nguon co ca cau cua DEV, dong-goi.js phai loc bo
  const ra = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-ng-')), 'goi'); xoaSau(t, path.dirname(ra));
  const { ds } = dongGoi(ra); for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /["'(（]\/toi\b|nhac-gio/, f);
});

test('đủ 60 phút theo máy chủ mới hiện; có đường tới /toi và nút đóng, không mời chơi tiếp', async t => {
  const { nguoi } = await mo(t), p = await nguoi('ng_1'), a = tab(p);
  p.choi(59); await a.qua(VAO); assert.equal(a.thay(), null);
  p.choi(62); await a.qua(65000); assert.equal(a.thay(), 'Hôm nay bạn đã chơi 1 giờ 2 phút.');
  const [, link, nut] = a.hop.con; assert.deepEqual([link.href, link.target, nut.textContent], ['/toi', '_blank', 'Đóng']); assert.doesNotMatch(link.textContent, /tiếp/);
  a.dong(); assert.equal(a.thay(), null); await a.qua(130000); assert.equal(a.thay(), null, 'cùng mốc không hiện lại');
  p.choi(120); await a.qua(65000); assert.equal(a.thay(), 'Hôm nay bạn đã chơi 2 giờ.');
  assert.ok(a.lan < 8, 'hỏi máy chủ mỗi phút một lần');
});

test('tải lại trang hay mở hai tab: mỗi mốc chỉ một lần; tài khoản khác tính riêng; sang ngày mới tính lại', async t => {
  const { nguoi } = await mo(t), p = await nguoi('ng_2'), q = await nguoi('ng_3'), kho = new Map(), a = tab(p, kho), b = tab(p, kho);
  p.choi(61); a.el.dlg.open = b.el.dlg.open = true; await a.qua(VAO); await b.qua(VAO); // ca hai tab deu dang doi cung moc
  a.el.dlg.open = b.el.dlg.open = false; await a.qua(3000); await b.qua(3000);
  assert.deepEqual([a.thay(), b.thay()], ['Hôm nay bạn đã chơi 1 giờ 1 phút.', null]);
  const c = tab(p, kho); await c.qua(VAO); assert.equal(c.thay(), null, 'tải lại');
  q.choi(60); c.p = q; await c.qua(VAO); assert.equal(c.thay(), 'Hôm nay bạn đã chơi 1 giờ.');
  p.choi(58); const d = tab(p, kho); await d.qua(VAO); p.choi(61); await d.qua(65000); assert.equal(d.thay(), null, 'câu trả lời cũ đến chậm không mở lại mốc');
  p.choi(0); await d.qua(65000); p.choi(60); await d.qua(65000); assert.equal(d.thay(), 'Hôm nay bạn đã chơi 1 giờ.');
  d.p = null; await d.qua(500); assert.equal(d.thay(), null, 'đăng xuất thì cất');
});

test('không hiện lúc ván đang chạy, đang diễn, đang tự quay hay cửa sổ khác đang mở; không đụng ván dở', async t => {
  const { nguoi } = await mo(t), p = await nguoi('ng_4');
  const ban = tro => a => { a.el.dlg.open = true; a.el.dlg.className = 'g-' + tro; };
  const ca = {
    'ván dở': [a => { ban('xidach')(a); a.c.w.live.xidach = { bet: 100 }; }, a => { a.c.w.live.xidach.done = true; }],
    'đang diễn': [a => { ban('taixiu')(a); a.el.body.inert = true; }, a => { a.el.body.inert = false; }],
    'đang nặn': [a => { ban('taixiu')(a); a.el.body.className = 'nan'; }, a => { a.el.body.className = ''; }],
    'tự quay': [a => { ban('denlong')(a); a.dat('slAuto = 5'); }, a => a.dat('slAuto = 0')],
    'cửa sổ khác': [a => { a.el.dlg.open = true; a.el.dlg.className = 'sk'; }, a => { a.el.dlg.open = false; }],
    'Casino Live mở bài': [a => { ban('live')(a); a.el.lvGio = { dataset: { pha: 'mo' } }; }, a => { a.el.lvGio.dataset.pha = 'dat'; }],
    'tab ẩn': [a => { a.sau = true; }, a => { a.hidden = false; a.nghe.visibilitychange(); }],
  };
  p.choi(75);
  for (const [ten, [chay, xong]] of Object.entries(ca)) {
    const a = tab(p); chay(a); await a.qua(ten === 'tab ẩn' ? 5250 : VAO); if (a.sau) { a.hidden = true; await a.qua(VAO); }
    const vi = JSON.stringify(a.c.w); assert.equal(a.thay(), null, ten);
    xong(a); await a.qua(1000); assert.equal(a.thay(), null, ten + ': chờ yên một lúc');
    await a.qua(2000); assert.equal(a.thay(), 'Hôm nay bạn đã chơi 1 giờ 15 phút.', ten);
    assert.equal(a.hop.cha === a.el.dlg, a.el.dlg.open, ten); if (ten !== 'ván dở') assert.equal(JSON.stringify(a.c.w), vi);
  }
  // Van moi bat dau khi chua kip doc: an di roi hien lai; da hien du lau thi thoi han
  const a = tab(p); ban('xidach')(a); await a.qua(VAO); assert.ok(a.thay());
  a.c.w.live.xidach = { bet: 100 }; await a.qua(250); assert.equal(a.thay(), null); a.c.w.live.xidach.done = true; await a.qua(12000); assert.ok(a.thay());
  a.c.w.live.xidach = { bet: 100 }; await a.qua(250); a.c.w.live.xidach.done = true; await a.qua(12000); assert.equal(a.thay(), null);
});

test('bắn cá, cả 5 trò: mẻ dở không chặn; đang bắn thì đợi, bắn liên tục quá 3 phút thì vẫn hiện và không ngắt lượt bắn', async t => {
  const { nguoi } = await mo(t), p = await nguoi('ng_5'), VUNG = vm.runInNewContext(`(${/const LU_VUNG = (\{[^]*?\n(?:\/\*LIVE:\}\*\/)?\});/.exec(doc('g/luoi.js'))[1]})`, new Proxy({}, { has: (_, k) => typeof k === 'string', get: () => new Proxy(() => {}, { apply: () => 0 }) }));
  assert.deepEqual(Object.keys(VUNG).sort(), ['bangcuc', 'khongchien', 'longcung', 'luoi', 'mientay', 'sanquai', 'thietgiap', 'vucsau']); p.choi(65);
  for (const id of Object.keys(VUNG)) {
    const vao = sung => { const a = tab(p); a.el.dlg.open = true; a.el.dlg.className = `g-${id} lu-tro g-luoi`; a.el['lu-cam'] = { hidden: true }; a.c.w.live[id] = { bet: 100, back: 0, shots: 5, may: 1 }; a.dat(`lu = Object.assign({ hold: false, key: false, tu: 0, shots: [], ngam: null }, ${sung})`); return a; };
    let a = vao('{}'); await a.qua(VAO); assert.ok(a.thay(), id + ': mẻ dở, súng nghỉ'); assert.ok(a.hop.classList.contains('ca'));
    for (const sung of ['{ hold: true }', '{ key: true }', '{ tu: 50 }', '{ shots: [{}] }']) {
      a = vao(sung); const cu = a.dat('JSON.stringify(lu)'); await a.qua(180000); assert.equal(a.thay(), null, id + sung);
      await a.qua(10000); assert.ok(a.thay(), id + sung + ' quá 3 phút'); await a.qua(20000); assert.ok(a.thay(), 'vẫn bắn thì không nhấp nháy'); assert.equal(a.dat('JSON.stringify(lu)'), cu); a.dong(); await a.qua(5000); assert.equal(a.thay(), null);
    }
    a = vao('{ hold: true }'); await a.qua(VAO); a.dat('lu.hold = false'); await a.qua(2000); assert.ok(a.thay(), id + ': ngừng bắn');
    a = vao('{}'); a.el['lu-cam'].hidden = false; await a.qua(200000); assert.equal(a.thay(), null, id + ': đang đọc cẩm nang');
  }
});
