// Nut Do hoa trong tung tro (g/dohoa.js): chi ban DEV bat; chua bat thi khong muc nao doi hoat canh cua tro
const test = require('node:test'), assert = require('node:assert'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
function nap() {
  const lop = new Set(), kho = {}, mo = [], nho = { getItem: k => kho[k] ?? null, setItem: (k, v) => { kho[k] = v; } };
  const the = tag => { const o = {}; return { tag, con: [], isConnected: false, querySelector: s => (o[s] ||= {}) }; };
  const p = { ...the('p'), append(n) { this.con.push(n); n.isConnected = true; } }, chon = [];
  const dlg = { open: false, className: '', classList: { contains: k => dlg.className.split(' ').includes(k) } }, than = { querySelector: s => (chon.push(s), p) };
  const ctx = vm.createContext({ console, performance, requestAnimationFrame: () => 0, localStorage: nho, sessionStorage: nho, devicePixelRatio: 2, views: { menu() {} },
    MutationObserver: class { constructor(f) { this.f = f; } observe(e) { mo.push([e, this.f]); } },
    document: { documentElement: { dataset: {}, classList: { add: k => lop.add(k), toggle() {} } }, addEventListener() {}, querySelectorAll: () => p.con.slice(-1), createElement: the, getElementById: id => ({ dlg, body: than })[id] ?? null } });
  ctx.window = ctx; vm.runInContext(doc('g/dohoa.js'), ctx);
  return { DH: ctx.DH, dlg, p, lop, veLai: () => mo.filter(m => m[0] === than).forEach(m => m[1]()), dat: () => p.con.at(-1) };
}
test('chưa bật (bản LIVE): mức Nhẹ không đổi độ nét, số khung, lượng hạt của trò, không có nút', () => {
  const g = nap(); g.DH.chon('nhe'); g.dlg.className = 'g-taixiu'; g.veLai();
  assert.equal(g.DH.giam(), null); assert.equal(g.DH.dprTro(2), 2); assert.equal(g.DH.nghiKhung('a', 0), false); assert.equal(g.DH.nghiKhung('a', 1), false);
  assert.equal(g.p.con.length, 0); assert.ok(!g.lop.has('dh-tro'));
});
test('đã bật: nút gắn vào trò, gắn lại khi trò vẽ lại, bỏ qua bắn cá và hộp thoại thường; chọn mức thì đổi thật', () => {
  const g = nap(); g.DH.batTrongTro(); g.DH.batTrongTro();
  g.veLai(); assert.equal(g.p.con.length, 0, 'hộp thoại thường');
  g.dlg.className = 'lu-tro g-luoi'; g.veLai(); assert.equal(g.p.con.length, 0, 'bắn cá có nút riêng');
  g.dlg.className = 'g-taixiu'; g.veLai(); g.veLai(); assert.equal(g.p.con.length, 1);
  const nut = g.dat(), sel = nut.querySelector('select'), bam = v => { sel.value = v; sel.onchange({ target: sel }); }; nut.isConnected = false; g.veLai(); assert.equal(g.p.con.length, 2); assert.equal(g.dat(), nut);
  assert.equal(g.DH.giam(), null, 'mức Cao giữ nguyên'); assert.equal(g.DH.dprTro(2), 2);
  assert.equal(nut.querySelector('.dh-muc').textContent, 'Tự động');
  bam('nhe'); assert.equal(nut.querySelector('.dh-muc').textContent, 'Nhẹ'); assert.equal(g.DH.cfg().ten, 'Nhẹ'); assert.match(sel.innerHTML, /value="nhe" selected/); assert.equal(g.DH.dprTro(2), .75);
  assert.deepEqual([0, 16, 33, 50, 66].map(t => g.DH.nghiKhung('a', t)), [false, true, false, true, false]);
  bam('auto'); assert.equal(g.DH.chonHien(), 'auto'); assert.equal(g.DH.cfg().ten, 'Cao');
});
test('chỉ bản DEV bật nút trong trò', () => {
  const { TRANG, G, MAYCHU } = require('../tep-live.js');
  for (const f of [...TRANG, ...G.map(x => 'g/' + x), ...MAYCHU]) if (/\.(js|html)$/.test(f) && fs.existsSync(path.join(__dirname, '..', f))) assert.ok(!/DH\??\.batTrongTro\??\.?\(\);/.test(doc(f)), f);
  assert.match(doc('dev/sanh.js'), /DH\?\.batTrongTro\?\.\(\)/);
});
// Bo cuc sau dot 26/12 (soi 45 tro ban DEV o 375x667, 667x375, 1366x768)
test('bố cục: thanh Thử kết quả, nút Đồ hoạ, chip đặt không đẩy hay che nút và chữ', () => {
  const ngang = doc('g/ngang.css'), dh = doc('g/dohoa.css'), sic = doc('g/sicbo.css'), cs = doc('g/cuaso.css'), tl = doc('g/tienlen.css'), kn = doc('g/khongoc.css');
  assert.match(ngang, /@media\(min-width:561px\)\{\n#dlg\.g-tienlen:has\(>#devBang:not\(:empty\)\)\{--db:0px\}\n#dlg\.g-tienlen>#devBang\{height:0;/, 'họ Tiến Lên: thanh Thử kết quả không chiếm hàng');
  assert.match(ngang, /\.g-keno\)>#devBang\{height:0;/, 'Keno: hàng chip và nút Quay bóng nằm trong màn');
  assert.doesNotMatch(tl, /devBang/, 'Tiến Lên nằm ngang: DEV và LIVE chung một hàng tên trò');
  assert.match(dh, /#dlg\.lu-tro:has\(\.dh-nut\)>\.xt-nut\{left:8px;width:44px/, 'bắn cá nằm ngang: Xem thử không che ô Chip');
  assert.match(dh, /#dlg\.g-baccarat \.bn-tren>\.dh-nut\{position:absolute/, 'Baccarat nằm ngang: Luật chơi không đè chữ CÁI');
  assert.match(kn, /#dlg\.g-khongoc \.chips\{gap:6px;flex-wrap:nowrap\}/, 'Kho Ngọc nằm ngang: ô Khác không chui dưới nút Quay');
  assert.doesNotMatch(sic, /@media\(max-width:699px\)( and \(max-height:\d+px\))?\{/, 'Hai Nhịp: luật màn dọc không áp cho điện thoại ngang 600-699px (đĩa bị ép mất)');
  assert.match(sic, /#dlg\.g-sicbo #body\{grid-template-columns:minmax\(0,1fr\) minmax\(348px,1\.05fr\)\}/, 'Sicbo nằm ngang: ba nút rộng từ 40px');
  assert.doesNotMatch(cs, /g-xocdia \.bc button:has\(\.cs-d\) small:not\(:empty\)\{right:-2px;left:auto;top:-4px\}/, 'Xóc Đĩa: số chip đặt không che tên cửa');
});
