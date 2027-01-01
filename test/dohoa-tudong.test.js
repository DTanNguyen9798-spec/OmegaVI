// Tu dong chinh do hoa (g/dohoa.js): doan muc dau theo may, ha nhanh khi giat, nang lai chung muc, khong dong toi muc chon tay
const test = require('node:test'), assert = require('node:assert'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const NGUON = fs.readFileSync(path.join(__dirname, '..', 'g/dohoa.js'), 'utf8');
const UHD = 'ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)';
const ROI = 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)';
function nap({ gpu = ROI, loi = 8, ram = 8, saveData = false, kho = {}, phien = {} } = {}) {
  let gio = 0, cho = null; const bao = [];
  const o = k => ({ getItem: x => k[x] ?? null, setItem: (x, v) => { k[x] = String(v); } });
  const gl = { RENDERER: 1, getExtension: n => n === 'WEBGL_debug_renderer_info' ? { UNMASKED_RENDERER_WEBGL: 2 } : null, getParameter: () => gpu };
  const dataset = {};
  const ctx = vm.createContext({ console, setTimeout: () => 0, performance: { now: () => gio }, requestAnimationFrame: f => { cho = f; return 1; }, localStorage: o(kho), sessionStorage: o(phien), devicePixelRatio: 1, views: { menu() {} },
    navigator: { hardwareConcurrency: loi, deviceMemory: ram, connection: { saveData } },
    document: { documentElement: { dataset, classList: { add() {}, toggle() {} } }, addEventListener() {}, getElementById: () => null, body: { append: e => bao.push(e.textContent) },
      createElement: t => t === 'canvas' ? { getContext: () => gl } : { remove() {} } } });
  ctx.window = ctx; vm.runInContext(NGUON, ctx);
  // Chay khung hinh: moi khung cach nhau ms, trong giay giay. Tra ve so mili giay toi lan doi muc dau tien
  const chay = (ms, giay) => { const dau = gio, cu = ctx.DH.cfg().ten; let doi = null; while (gio - dau < giay * 1000) { gio += ms; const f = cho; cho = null; f?.(gio); if (doi === null && ctx.DH.cfg().ten !== cu) doi = gio - dau; } return doi; };
  return { DH: ctx.DH, chay, bao, dataset, kho, phien, ten: () => ctx.DH.cfg().ten };
}
test('đoán mức đầu theo card đồ hoạ và cấu hình: chip onboard không bắt đầu ở Cao', () => {
  assert.equal(nap().ten(), 'Cao');
  assert.equal(nap({ gpu: UHD }).ten(), 'Vừa');
  assert.equal(nap({ gpu: 'Mesa Intel(R) HD Graphics 4000 (IVB GT2)', loi: 4, ram: 4 }).ten(), 'Nhẹ');
  assert.equal(nap({ gpu: 'ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11)' }).ten(), 'Vừa');
  assert.equal(nap({ gpu: 'ANGLE (Intel, Intel(R) Arc(TM) A770 Graphics Direct3D11)' }).ten(), 'Cao');
  assert.equal(nap({ gpu: 'Apple GPU', loi: 4, ram: undefined }).ten(), 'Cao');
  assert.equal(nap({ loi: 2 }).ten(), 'Nhẹ'); assert.equal(nap({ saveData: true }).ten(), 'Nhẹ'); assert.equal(nap({ loi: 4 }).ten(), 'Vừa');
  assert.equal(nap({ gpu: UHD }).bao.length, 0);
  for (const gpu of ['Google SwiftShader', 'llvmpipe (LLVM 15.0.7, 256 bits)', 'Microsoft Basic Render Driver']) {
    const g = nap({ gpu }); assert.equal(g.ten(), 'Rất nhẹ', gpu); assert.match(g.bao.join(), /tăng tốc phần cứng/);
    assert.equal(g.dataset.dohoa, 'nhe'); assert.equal(g.dataset.dohoaRat, ''); assert.equal(g.DH.cfg().tiet, 3);
  }
});
test('giật thì hạ trong 0,5 đến 1 giây kể cả lúc chưa có gì tự vẽ; báo một lần; nhớ cho lần sau', () => {
  const g = nap(); assert.equal(g.chay(16.7, 3), null);
  const t = g.chay(42, 1.2); assert.ok(t >= 300 && t <= 1000, String(t)); assert.equal(g.ten(), 'Vừa');
  g.chay(42, 3); assert.equal(g.ten(), 'Rất nhẹ'); assert.equal(g.bao.length, 1); assert.match(g.bao[0], /giảm đồ hoạ xuống Vừa/);
  assert.equal(nap({ kho: g.kho }).ten(), 'Rất nhẹ', 'nhớ mức đã đo');
  assert.equal(nap({ kho: g.kho, gpu: UHD }).ten(), 'Vừa', 'đổi card thì đo lại');
});
test('tụt nặng thì xuống thẳng mức thấp', () => {
  const a = nap(); a.chay(16.7, 2); const t = a.chay(60, 1.2); assert.ok(t <= 1000, String(t)); assert.equal(a.bao[0].includes('Nhẹ'), true);
  const b = nap(); b.chay(16.7, 2); assert.ok(b.chay(130, 1.5) <= 1200); assert.equal(b.ten(), 'Rất nhẹ');
});
test('một hai khung đứng (tải hình) hay máy khoá 30 khung thì không hạ', () => {
  const g = nap(); g.chay(16.7, 2); g.chay(600, .6); g.chay(16.7, 2); g.chay(250, .25); g.chay(16.7, .3); g.chay(250, .25); g.chay(16.7, 2);
  assert.equal(g.ten(), 'Cao'); g.chay(33.4, 10); assert.equal(g.ten(), 'Cao'); assert.equal(g.bao.length, 0);
});
test('mượt 20 giây mới nâng một mức, không quá mức của máy; nâng xong giật lại thì thôi', () => {
  const g = nap(); g.chay(16.7, 2); g.chay(42, 1.2); assert.equal(g.ten(), 'Vừa');
  g.chay(16.7, 18); assert.equal(g.ten(), 'Vừa'); g.chay(16.7, 5); assert.equal(g.ten(), 'Cao');
  g.chay(42, 1.2); assert.equal(g.ten(), 'Vừa'); g.chay(16.7, 120); assert.equal(g.ten(), 'Vừa', 'không nhảy qua lại');
  const u = nap({ gpu: UHD }); u.chay(16.7, 120); assert.equal(u.ten(), 'Vừa', 'chip onboard không tự lên Cao');
});
test('người chọn tay không bị đổi; chọn lại Tự động thì đoán từ đầu', () => {
  const g = nap(); g.DH.chon('cao'); g.chay(16.7, 1); g.chay(200, 5); assert.equal(g.ten(), 'Cao'); assert.equal(g.bao.length, 0);
  g.DH.chon('ratnhe'); g.chay(16.7, 60); assert.equal(g.ten(), 'Rất nhẹ');
  g.DH.chon('auto'); assert.equal(g.ten(), 'Cao'); assert.equal(g.dataset.dohoaRat, undefined);
});
test('mức Nhẹ trở xuống tắt nền động, vòng vẽ ô sảnh và vòng lặp animation toàn trang', () => {
  const g = nap(); let n = 0; g.DH.vong(() => { n++; }, () => g.DH.cfg().song);
  for (const m of ['nhe', 'ratnhe']) { g.DH.chon(m); n = 0; g.chay(16.7, 2); assert.equal(n, 0, m); assert.equal(g.DH.cfg().nen, 0); }
  g.DH.chon('vua'); g.chay(16.7, 2); assert.ok(n > 20);
  const css = fs.readFileSync(path.join(__dirname, '..', 'g/dohoa.css'), 'utf8');
  assert.match(css, /html\[data-dohoa=nhe\] :not\(#body\.busy \*\)[^{]*\{animation-iteration-count:1!important/);
  assert.match(css, /html\[data-dohoa-rat\] #sky\{display:none\}/);
});
