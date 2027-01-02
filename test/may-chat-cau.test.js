// Kho cau them cua khung chat may (chi DEV, dev/may-chat-cau.js): dem cau, khong trung, khong tu cam, boc quanh kho cu
const test = require('node:test'), assert = require('node:assert');
const X = require('../dev/may-chat-cau.js'), { taoCau } = require('../dev/may-cau.js'), { taoMay } = require('../dev/may.js');
const kho = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('có ít nhất 300 câu, không câu nào trùng', () => {
  const tat = []; const gom = o => typeof o === 'string' ? tat.push(o) : Object.values(o).forEach(gom);
  gom(X.KHO);
  assert.ok(tat.length >= 300, String(tat.length));
  assert.strictEqual(new Set(tat).size, tat.length);
});

test('kho câu thô mà không tục tĩu tình dục, miệt thị, đe doạ, hứa thắng hay dụ nạp', () => {
  const tat = []; const gom = o => typeof o === 'string' ? tat.push(o) : Object.values(o).forEach(gom);
  gom(X.KHO);
  const cam = /(?<![\p{L}])(địt|đụ|lồn|cặc|buồi|đĩ|cave|vl|vcl|đm|dm|bê đê|mọi rợ|parky|chém|đâm|đánh chết|giết|xử mày|nạp đi|nạp thêm|nạp ngay|khùng|điên|thần kinh|chắc thắng|ăn chắc|đảm bảo)(?![\p{L}])/iu;
  assert.deepStrictEqual(tat.filter(s => cam.test(s)), []);
});

test('boc quanh kho cũ: chỗ chèn đều thay hết, không lộ chữ {…}; thắng lớn trả về y = an', () => {
  const ds = taoMay({ kho: kho(), troDs: ['taixiu'] }).ds();
  const C = X.taoThem(taoCau({ troDs: ['taixiu'], tenTro: () => 'Tài Xỉu' }), { tenTro: () => 'Tài Xỉu' });
  const ra = new Set(); let an = 0;
  for (let i = 0; i < 400; i++) for (const t of C.nen(ds)) { assert.ok(!/\{(?!@\d+\})/.test(t.chu), t.chu); ra.add(t.chu); if (t.y === 'an') an++; }
  assert.ok(ra.size > 200, String(ra.size));
  assert.ok(an > 0);
  const d = C.dap('chơi không', ds[0]);
  assert.ok(d.chu && !/\{/.test(d.chu.replace(/\{@\d+\}/g, '')), d.chu);
});
