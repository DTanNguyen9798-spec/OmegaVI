// Bau Cua: ban DEV nha cai tu lac theo dong ho 10 giay, ban LIVE giu nut Lac (chu du an chot 26/12). Dong ho gia, ma that cua games.js, g/baucua.js, g/choi.js
const test = require('node:test'), assert = require('node:assert'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

// may: ham tra loi lenh dat, gia lap may chu giu chip; khong dua thi trinh duyet tu rut (khach)
function mo(moi, { may, calm = true, nan = false } = {}) {
  let gio = 0, so = 0; const hen = new Map(), els = {}, tam = { hop: false }, nhan = [], gui = [];
  const the = () => { const lop = new Set(), con = {}, e = { dataset: {}, style: {}, children: [], hidden: false, inert: false, disabled: false, firstChild: { textContent: '' }, matches: () => false,
    classList: { contains: k => lop.has(k), add: k => lop.add(k), toggle: (k, v) => v ? lop.add(k) : lop.delete(k) }, setAttribute() {}, removeAttribute() {}, insertAdjacentHTML() {}, append() {}, remove() {}, insertBefore(n) { if (n.id) els[n.id] = n; },
    before(n) { nhan.push(n); }, querySelector: s => con[s] ||= the(), querySelectorAll: () => [], addEventListener() {}, animate: () => ({ finish() {} }), offsetWidth: 100 };
  Object.defineProperty(e, 'className', { get: () => [...lop].join(' '), set: v => { lop.clear(); v.split(' ').filter(Boolean).forEach(k => lop.add(k)); } }); return e; };
  const $ = id => els[id] ||= the();
  let bat = the(); const acts = the();
  const nut = {}, dat = (f, ms, lap) => (hen.set(++so, { f, at: gio + ms, lap }), so);
  const ctx = vm.createContext({ console, structuredClone, crypto: require('node:crypto').webcrypto, performance: { now: () => gio }, CustomEvent: class {}, AbortSignal,
    setTimeout: (f, ms = 0) => dat(f, ms), clearTimeout: k => hen.delete(k), setInterval: (f, ms) => dat(f, ms, ms), clearInterval: k => hen.delete(k), requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    localStorage: { getItem: () => null, setItem() {} }, fetch: async () => ({ json: async () => ({}) }), chipsRow: () => '',
    document: { hidden: false, documentElement: { dataset: { moi } }, getElementById: $, createElement: the, addEventListener() {}, dispatchEvent() {},
      querySelector: s => s === '#body .acts' ? acts : s === '#body .bcdh' ? nhan.at(-1) ?? null : s === '#body .batup' ? bat : s.startsWith('dialog') ? tam.hop || tam.xemThu && s.split(',').includes('#dlg>.xt') ? the() : null : s === '#body .vls input' ? the() : null,
      querySelectorAll: s => s === '[data-bc]' ? ['nai', 'bau', 'ga', 'ca', 'cua', 'tom'].map(k => nut[k] = Object.assign(the(), { dataset: { bc: k } })) : s === '#body button' ? Object.values(els).filter(e => e.id) : [] } });
  ctx.window = ctx;
  const run = c => vm.runInContext(c, ctx);
  run(`const $ = document.getElementById, PLAY = {}, fmt = String, rand = a => a, TILE = { nay: {}, hu: {} }; let onLeave = null, luu = 0; const w = { chip: 1000, live: {}, log: [], prog: {}, played: 0, calm: ${calm}, bcNan: ${nan} };
    const still = () => w.calm, save = () => { luu++; }, beep = () => {}, rnd = () => 0, activePromos = () => [], skTien = () => {}, bcIcon = () => '', dieCube = () => '', bcCube = () => '', BC = { nai: ['Nai'], bau: ['Bầu'], ga: ['Gà'], ca: ['Cá'], cua: ['Cua'], tom: ['Tôm'] };
    let rvT, rvTick; function stopReveal() { clearTimeout(rvT); clearInterval(rvTick); $('body').className = ''; $('body').inert = false; } function celebrate() {}
    function reveal(ms, kind) { stopReveal(); if (still()) return; $('body').className = 'busy ' + kind; $('body').inert = true; rvT = setTimeout(stopReveal, ms); }`);
  run(doc('games.js')); run(doc('g/baucua.js'));
  if (may) { // chi doan dau cua g/choi.js (gui, gan, Bau Cua): cac tro khac can ca bo tep
    const s = doc('g/choi.js'), dau = s.indexOf("  gan('taixiu'"), bc = s.indexOf("  gan('baucua'"), cuoi = s.indexOf("  gan('xocdia'"); assert.ok(dau > 0 && bc > dau && cuoi > bc);
    ctx.choiMayChu = { co: () => true, dat: (tro, cuoc) => { gui.push(structuredClone(cuoc.cua)); return may(gui.length, cuoc, run); } };
    run(s.slice(0, dau) + s.slice(bc, cuoi) + '})();');
  }
  $('shake').id = 'shake';
  const moTro = () => { $('dlg').className = 'g-baucua'; $('body').className = ''; run('PLAY.baucua()'); $('dlg').open = true; };
  const roi = () => { $('dlg').open = false; run('{ const f = onLeave; onLeave = null; f?.(); stopReveal(); }'); $('dlg').className = ''; };
  const chay = async (ms, buoc = 50) => { for (const den = gio + ms; gio < den;) { gio += buoc; for (const [k, h] of [...hen]) if (hen.has(k) && h.at <= gio) { h.lap ? h.at = gio + h.lap : hen.delete(k); h.f(); } await new Promise(setImmediate); } };
  moTro();
  return { run, $, chay, moTro, roi, gui, tam, ctx, cham: k => nut[k].onclick(), chu: () => nhan.at(-1)?.firstChild.textContent, chip: () => run('w.chip'), van: () => run('w.played'), cua: () => run('({ ...bets })'), hen, moBat: () => bat.onkeydown({ key: 'Enter', preventDefault() {} }) };
}

test('LIVE: giữ nút Lắc, không có đồng hồ, để lâu không tự trừ', async () => {
  for (const moi of ['LIVE', undefined]) {
    const g = mo(moi); g.cham('bau');
    assert.match(g.$('body').innerHTML, /id="shake" >Lắc \(10\)/); assert.match(g.$('body').innerHTML, /Đặt thêm hoặc bấm Lắc/);
    assert.equal(g.$('shake').hidden, false); assert.equal(g.chu(), undefined); assert.equal(g.hen.size, 0); assert.equal(g.run('onLeave'), null);
    await g.chay(60000); assert.equal(g.chip(), 1000); assert.equal(g.run('bcLac()'), false); assert.equal(g.chip(), 1000);
    g.roi(); g.moTro(); assert.equal(g.cua().bau, 10, 'LIVE vẫn giữ cửa đặt như cũ');
    g.$('shake').onclick(); assert.equal(g.chip(), 990); assert.equal(g.van(), 1);
  }
});
test('gói tĩnh DEV không có data-moi: cờ goiDev bật đồng hồ, chỉ tệp dev/ được đặt cờ', () => {
  const g = mo(undefined); g.run('window.goiDev = true; PLAY.baucua()'); assert.equal(g.$('shake').hidden, true);
  assert.match(doc('dev/thu.js'), /window\.goiDev = true;/);
  const { TRANG, G, MAYCHU } = require('../tep-live.js');
  for (const f of [...TRANG, ...G.map(x => 'g/' + x), ...MAYCHU]) if (/\.(js|html)$/.test(f) && fs.existsSync(path.join(__dirname, '..', f))) assert.doesNotMatch(doc(f), /goiDev\s*=[^=]/, f);
});
test('DEV: ẩn nút Lắc, đếm từ 10; đặt thêm không đếm lại; hết giờ trừ đúng một lần, ván sau không tự lặp cược', async () => {
  const g = mo('DEV'); assert.equal(g.$('shake').hidden, true); assert.equal(g.chu(), 'Lắc sau 10 giây');
  await g.chay(4000); g.cham('bau'); g.cham('bau'); g.cham('cua'); assert.equal(g.chu(), 'Lắc sau 6 giây');
  assert.match(g.$('body').innerHTML, /hết giờ nhà cái tự lắc/);
  await g.chay(5600); assert.equal(g.chip(), 1000); await g.chay(800);
  assert.equal(g.chip(), 970); assert.equal(g.van(), 1); assert.deepEqual({ ...g.cua() }, {});
  await g.chay(45000); assert.equal(g.chip(), 970); assert.equal(g.van(), 1);
  g.$('bclai').onclick(); await g.chay(10500); assert.equal(g.chip(), 940, 'bấm Cược lại thì tính'); assert.equal(g.van(), 2);
});
test('DEV: chưa đặt hay đã Xóa đặt thì không trừ; Gấp đôi vẫn dùng được; bcLac() lắc ngay', async () => {
  const g = mo('DEV'); await g.chay(25000); assert.equal(g.chip(), 1000);
  g.cham('ga'); g.$('clear').onclick(); await g.chay(11000); assert.equal(g.chip(), 1000);
  g.cham('ga'); g.$('bcdoi').onclick(); assert.equal(g.run('bcLac()'), true); assert.equal(g.chip(), 980); assert.equal(g.run('bcLac()'), false); assert.equal(g.chip(), 980);
});
test('DEV: đóng trò thì dừng đồng hồ, không trừ; mở lại không tự đặt cửa cũ', async () => {
  const g = mo('DEV'); g.cham('bau'); await g.chay(9000); g.roi(); assert.equal(g.hen.size, 0);
  await g.chay(20000); assert.equal(g.chip(), 1000); g.moTro(); assert.equal(g.chu(), 'Lắc sau 10 giây'); await g.chay(15000); assert.equal(g.chip(), 1000);
  g.$('bclai').onclick(); await g.chay(10500); assert.equal(g.chip(), 990);
});
test('DEV: thẻ bị ẩn hay máy ngủ thì không lắc, quay lại đếm đủ 10 giây; mở hộp chọn số chip thì đồng hồ đứng', async () => {
  const g = mo('DEV'); g.cham('bau'); await g.chay(8000); g.ctx.document.hidden = true; await g.chay(60000, 1000); assert.equal(g.chip(), 1000);
  g.ctx.document.hidden = false; await g.chay(9500); assert.equal(g.chip(), 1000); await g.chay(900); assert.equal(g.chip(), 990);
  g.cham('bau'); await g.chay(5000); await g.chay(60000, 60000); assert.equal(g.chip(), 990, 'nhịp cách nhau quá xa'); await g.chay(10500); assert.equal(g.chip(), 980);
  g.cham('bau'); await g.chay(5000); g.tam.hop = true; await g.chay(30000); assert.equal(g.chip(), 980); g.tam.hop = false; await g.chay(5600); assert.equal(g.chip(), 970);
});
test('DEV: cảnh Xem thử che kín màn thì đồng hồ đứng, không lắc lúc người chơi không thấy bàn', async () => {
  const g = mo('DEV'); g.cham('bau'); await g.chay(8000); g.tam.xemThu = true; await g.chay(5500); assert.equal(g.chip(), 1000); assert.equal(g.van(), 0); assert.equal(g.cua().bau, 10);
  g.tam.xemThu = false; await g.chay(2600); assert.equal(g.chip(), 990); assert.equal(g.van(), 1);
  assert.match(doc('g/xemthu.js'), /e\.className = 'xt'[^]*\$\('dlg'\)\.append\(e\)/, 'cảnh Xem thử nằm ngay trong #dlg, lớp xt');
});
test('DEV: đang lắc thì khóa, nặn bát thì chờ mở rồi mới đếm lại', async () => {
  const g = mo('DEV', { calm: false }); g.cham('bau'); await g.chay(10200); assert.equal(g.chu(), 'Đang lắc'); assert.equal(g.$('body').inert, true);
  await g.chay(2200); assert.equal(g.$('body').inert, false); assert.match(g.chu(), /Lắc sau (9|10) giây/);
  const n = mo('DEV', { calm: false, nan: true }); n.cham('bau'); await n.chay(10200); assert.equal(n.chu(), 'Kéo bát để mở');
  await n.chay(40000); assert.equal(n.chu(), 'Kéo bát để mở'); assert.equal(n.van(), 1); n.moBat(); await n.chay(400); assert.match(n.chu(), /Lắc sau 10 giây/);
});
test('DEV, máy chủ giữ chip: trả lời chậm 40 giây vẫn chỉ một lệnh; lệnh hỏng thì không tự gửi lại', async () => {
  let tra; const g = mo('DEV', { may: () => new Promise(ok => { tra = ok; }) });
  g.cham('bau'); await g.chay(10500); assert.equal(g.gui.length, 1); assert.equal(g.chu(), 'Đang lắc');
  await g.chay(40000); assert.equal(g.gui.length, 1); g.run('PLAY.baucua()'); assert.equal(g.$('bclai').disabled, true, 'khóa đặt khi chờ');
  tra({ ok: true, kq: ['bau', 'cua', 'ca'], dat: 10, tra: 20 }); await g.chay(12000); assert.equal(g.gui.length, 1);
  const h = mo('DEV', { may: async () => ({ ok: false, error: 'Mất kết nối.' }) }); h.cham('ca'); await h.chay(45000); assert.equal(h.gui.length, 1); assert.match(h.$('body').innerHTML, /Mất kết nối/);
  h.$('bclai').onclick(); await h.chay(10500); assert.deepEqual(h.gui, [{ ca: 10 }, { ca: 10 }]);
});
test('DEV, máy chủ giữ chip: rời trò lúc đang chờ rồi mở lại, lệnh hỏng cũng không gửi lại; thiếu chip thì không gửi', async () => {
  let tra; const g = mo('DEV', { may: () => new Promise(ok => { tra = ok; }) }); g.cham('bau'); await g.chay(10500); g.roi(); await g.chay(1000); g.moTro();
  await g.chay(5000); tra({ ok: false, error: 'Không nối được máy chủ' }); await g.chay(30000); assert.equal(g.gui.length, 1);
  const h = mo('DEV', { may: async () => ({ ok: true }) }); h.cham('bau'); h.run('w.chip = 5'); await h.chay(30000); assert.equal(h.gui.length, 0); assert.match(h.$('body').innerHTML, /Không đủ chip/);
});
