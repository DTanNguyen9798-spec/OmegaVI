// DEV: bù chip thử (napThu, dev/sanh.js) không được làm giả số dư khi có máy chủ.
// Lỗi gốc: trình duyệt dưới 1 triệu, máy chủ đang nối (hoặc đang chờ nối) thì napThu bù cục bộ lên 5 triệu;
// máy chủ không biết, lệnh 'Liêng mở' bị 409 và hiện lỗi đỏ. Chạy dev/sanh.js thật trong vm, giả lập các toàn cục.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const SANH = fs.readFileSync(path.join(__dirname, '..', 'dev', 'sanh.js'), 'utf8');

// Phần tử DOM giả: đọc gì cũng được, gọi gì cũng được
const giaDom = () => { const la = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : la, set: () => true, apply: () => la, construct: () => la }); return la; };

// Chạy dev/sanh.js với ví có `chip`. may: { co } là trạng thái nối máy chủ (co); taiKhoan: có net.js hay không (không có = không có máy chủ nào)
function chay({ chip, taiKhoan = true, co = false, devChipTuMay = false }) {
  const luu = [], nap = [], dom = giaDom();
  const ctx = {
    DEV_KICHBAN: {}, w: { chip, live: {} }, $: () => dom, document: dom,
    rnd() {}, deck() {}, pay() {}, settle() {}, leave() {}, tlNew() {}, smNew() {}, pmDeal() {}, luFire() {}, luHit() {}, luRefund() {},
    save: () => luu.push(1), setInterval() {}, MutationObserver: class { observe() {} }, fetch: async () => ({ ok: false }), XMLHttpRequest: class {},
    crypto: { randomUUID: () => 'ma' },
  };
  ctx.window = ctx;
  if (devChipTuMay) ctx.devChipTuMay = true;
  ctx.choiMayChu = { co: () => co };
  if (taiKhoan) ctx.taiKhoan = { nguoi: () => (co ? { id: 1 } : null), chuyen: (path, body) => { nap.push([path, body]); return Promise.resolve({ ok: true }); } };
  vm.runInNewContext(SANH, ctx, { filename: 'dev/sanh.js' });
  return { chip: ctx.w.chip, luu: luu.length, nap };
}

test('không có máy chủ: vẫn bù cục bộ lên 5 triệu như trước', () => {
  const r = chay({ chip: 100000, taiKhoan: false });
  assert.equal(r.chip, 5e6); assert.equal(r.luu, 1); assert.deepEqual(r.nap, []);
});

test('đang nối hoặc chờ nối máy chủ, số dư dưới 1 triệu: không bù cục bộ, không làm giả chip', () => {
  const r = chay({ chip: 15, taiKhoan: true, co: false });
  assert.equal(r.chip, 15, 'không được thành 5 triệu'); assert.equal(r.luu, 0); assert.deepEqual(r.nap, []);
});

test('đã nối máy chủ, số dư dưới 1 triệu: chỉ nhờ máy chủ bù, trình duyệt giữ nguyên số của máy chủ', () => {
  const r = chay({ chip: 15, taiKhoan: true, co: true });
  assert.equal(r.chip, 15); assert.equal(r.luu, 0);
  assert.deepEqual(r.nap, [['dev/nap', { kieu: 'bu' }]]);
});

test('sau 409 đã nhận số dư của máy chủ: không bù nữa, số dư theo máy chủ', () => {
  const r = chay({ chip: 15, taiKhoan: true, co: true, devChipTuMay: true });
  assert.equal(r.chip, 15); assert.equal(r.luu, 0); assert.deepEqual(r.nap, []);
});

test('số dư từ 1 triệu trở lên: không gọi bù ở đâu cả', () => {
  assert.deepEqual([chay({ chip: 1e6 }).chip, chay({ chip: 1e6, co: true }).nap], [1e6, []]);
});
