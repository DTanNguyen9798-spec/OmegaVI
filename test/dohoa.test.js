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
test('bố cục: Bánh Xe và Sicbo trên điện thoại, câu kết quả bàn Live nằm ngang, thẻ BẢN DEV', () => {
  const ngang = doc('g/ngang.css'), sic = doc('g/sicbo.css'), live = doc('g/live.css');
  assert.match(ngang, /@media \(max-height:500px\) and \(orientation:landscape\) and \(min-width:600px\)\{\n#dlg\.g-roulette \.bn-board\{grid-template-columns:repeat\(14,/, 'Bánh Xe 667x375: bàn 14 cột nằm cạnh vòng quay, không rơi xuống dưới màn');
  assert.match(sic, /\.sbgrid:is\(\.two,\.one\) \.sbdoor:not\(:has\(\.sbdice\)\)\{flex-flow:row wrap/, 'Sicbo 375x667: Ba bất kỳ không chui dưới thanh chip');
  assert.match(live, /\.lvr:is\(\.lv-sicbo,\.lv-xocdia,\.lv-roulette\) \.lv-tin:is\(\.kq,\.an\)\{height:auto;[^}]*white-space:normal/, 'bàn Live nằm ngang: không cắt mất số chip thắng thua');
  assert.match(doc('dev/sanh.js'), /@media\(max-width:819px\),\(max-height:500px\)\{#devThe\{position:static/, 'màn hẹp hay thấp: thẻ BẢN DEV không nổi đè nút');
});
// vanhanh-sanh.js, khoiphuc-sanh.js chay that tren trang gia: khach khong hoi, dang nhap thi hoi mot lan, tra loi cua nguoi truoc bi bo
test('sảnh DEV: khách không hỏi hạng VIP hay yêu cầu mật khẩu; đăng nhập thì hiện, đăng xuất thì gỡ', async () => {
  const goi = [], phan = {}, o = {}, lay = k => o[k] ||= { style: {}, insertAdjacentHTML() {}, after(e) { this.sau = e; } }; let ai = null;
  const ctx = vm.createContext({ lobby() {}, taiKhoan: { nguoi: () => ai }, document: { getElementById: lay, querySelector: lay, createElement: () => ({ style: {}, remove() { this.go = true; } }) },
    fetch: u => { goi.push(u); return new Promise(r => { phan[u] = j => r({ ok: true, json: async () => j }); }); } });
  ctx.window = ctx; for (const f of ['vanhanh-sanh.js', 'khoiphuc-sanh.js']) vm.runInContext(doc(f), ctx);
  const cho = () => new Promise(r => setTimeout(r, 5)), kp = lay('kpLink'), VIP = '/api/nr/vip', KP = '/api/kp/toi';
  ctx.lobby(); assert.deepEqual(goi, [], 'khách'); assert.equal(kp.textContent, 'Quên mật khẩu?');
  ai = { id: 1 }; ctx.lobby(); ctx.lobby(); assert.deepEqual(goi, [VIP, KP]);
  const cu = { ...phan }; ai = { id: 2 }; ctx.lobby(); assert.equal(goi.length, 4);
  cu[VIP]({ vip: { ma: 'dong', ten: 'Đồng' } }); cu[KP]({ yeuCau: [1] }); await cho();
  assert.equal(lay('lv').sau, undefined, 'câu trả lời của người trước'); assert.equal(kp.className, '');
  phan[VIP]({ vip: { ma: 'vang', ten: 'Vàng' } }); phan[KP]({ yeuCau: [1] }); await cho();
  assert.equal(lay('lv').sau.textContent, 'Vàng'); assert.ok(lay('.me .ava').style.boxShadow); assert.equal(kp.className, 'go');
  ai = null; ctx.lobby(); assert.ok(lay('lv').sau.go); assert.equal(lay('.me .ava').style.boxShadow, ''); assert.equal(kp.textContent, 'Quên mật khẩu?'); assert.equal(goi.length, 4);
});
test('bố cục 26/12: chấm bảng ảnh, Lô Tô, Thuyền Vượt Sóng, Phỏm, Sicbo không che hay đẩy nút chính', () => {
  assert.match(doc('g/anh.css'), /\n\.banner\{isolation:isolate\}/, 'sảnh nằm ngang: chấm chuyển ảnh không nổi đè nút Vòng quay, Đổi chip');
  assert.match(doc('g/loto.css'), /#body>\.lo-nut\{grid-row:4\}/, 'Lô Tô 740x360: nút Dò số nằm trong màn');
  assert.match(doc('g/loto.css'), /#body>\.msg\{grid-area:3\/2/, 'Lô Tô 740x360: câu kết quả nằm trong màn');
  assert.match(doc('g/hanhdong.css'), /\.g-thuyen \.sea\{max-width:calc\(\(100dvh - var\(--db,0px\) - 352px\)\*28\/13\)/, 'Thuyền 1280x720: nút Ra khơi nằm trong màn');
  assert.match(doc('g/ngang.css'), /@media\(max-width:560px\)\{\n#dlg:is\(\.g-khobau,\.g-leothap,\.g-phom\):has\(>#devBang:not\(:empty\)\)\{--db:0px\}/, 'Phỏm 375x667 bản DEV: hàng nút Bốc, Ăn, Đánh nằm trong màn');
  assert.match(doc('g/sicbo.css'), /#dlg\.g-sicbo>#devBang:not\(:empty\)\{margin-bottom:-6px\}/, 'Sicbo 740x360 bản DEV: Ba bất kỳ không chui dưới hàng chip');
});
test('bản DEV 360px: nút Thử kết quả thu hẹp, khách không gọi đường trả 401, hàng lọc Live chừa bong bóng chat', () => {
  assert.match(doc('dev/sanh.js'), /@media\(max-width:560px\)\{#dlg:is\(\.g-tienlen[^{]*>#devBang>button\.dv-nut\{width:62px!important/);
  assert.match(doc('dev/khung.js'), /fetch\('\/api\/state\?ver='\)/);
  assert.doesNotMatch(doc('dev/khung.js'), /fetch\('\/api\/ht\/toi'\)/);
  assert.match(doc('dev/khung.js'), /nguoi\(\) && !\(await goi\('state\?ver='\)\)\.user\) throw[^\n]*401[^\n]*\n\s*const ds = \(await goi\('ht\/toi'\)\)/, 'mở chat: khách được nhận ra trước khi gọi ht/toi');
  assert.match(doc('dev/khung.css'), /\.lvs \.lvc-loc\{margin-right:44px\}/);
});
test('bản DEV: bảng nổ hũ không đè nút Thử kết quả', () => {
  const css = doc('dev/khung.css');
  assert.match(css, /html body #dlg:has\(>#devBang:not\(:empty\)\)>#noHu\{position:absolute;top:8px;left:calc\(50% \+ 66px\)/, 'nằm cùng hàng với nút, bên phải');
  assert.match(css, />#devBang>button\.dv-nut\{margin-left:14px!important\}/, 'màn hẹp: nút dồn trái chừa chỗ cho bảng');
  assert.doesNotMatch(css, /\.g-keno[^{]*#noHu\{position:fixed;top:auto;bottom:6px/, 'Keno: bảng không nằm đáy màn đè nút Quay bóng');
  assert.match(css, /#dlg\.g-taixiu:has\(>#devBang:not\(:empty\)\)>#noHu\{top:130px;bottom:auto\}/, 'Tài Xỉu màn dọc: bảng không đè hàng chip, nút Đặt cược');
  assert.match(css, /#dlg\.g-keno:has\(>#devBang:not\(:empty\)\)>#noHu\{left:180px/, 'Keno nằm ngang: bảng không đè nút Đồ hoạ');
  assert.doesNotMatch(doc('dev/sanh.js'), /#noHu/, 'chỉ một nơi đặt vị trí bảng');
});
test('bản DEV điện thoại: Tài Xỉu, sảnh bàn chung, Baccarat 360px không đẩy hay che nút', () => {
  assert.match(doc('dev/banchung.css'), /orientation:landscape\) and \(min-width:600px\)\{#dlg\.bc-vong\.g-taixiu\{--db:18px!important\}\}/, 'Tài Xỉu bàn chung nằm ngang: nút Đặt cược nằm trong màn');
  assert.match(doc('dev/banchung.css'), /#dlg\.g-taixiu:has\(#body>\.bc-khach\) \.table:has\(>\.cube\)\{--k:/, 'khách màn dọc: hàng chip nằm trong màn');
  assert.match(doc('dev/phong.css'), /#dlg\.pb #body>#pb-rieng\{position:fixed;/, 'sảnh bàn chung nằm ngang: nút Chơi bàn riêng nằm trong màn');
  assert.match(doc('g/nohu.css'), /:has\(\.bn-tren>\.dh-nut\)>#noHu\{top:calc\(92px/, 'Baccarat 360px: biển nổ hũ không che nút Đồ hoạ');
});
