// Tai khoan may gia lap va kho cau chat cua ban DEV tinh (dev/may.js, dev/may-cau.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { taoMay, ten, ID0, N } = require('../dev/may.js'), { taoCau, phanLoai, KHO } = require('../dev/may-cau.js');
const kho = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('300 biệt danh không trùng', () => assert.strictEqual(new Set(Array.from({ length: N }, (_, i) => ten(ID0 + i + 1))).size, 300));

test('máy tự chơi theo thời gian, tắt thì đứng yên, chip không âm', () => {
  let t = 1e12; const M = taoMay({ kho: kho(), troDs: ['taixiu', 'baucua'], gio: () => t });
  const a = M.ds(); M.bat(ID0 + 1, false); t += 3600e3; const b = M.ds();
  assert.strictEqual(b[0].van, a[0].van); assert.strictEqual(b[0].chip, a[0].chip);
  assert.ok(b.slice(1).every((m, i) => m.van > a[i + 1].van && m.chip >= 0 && m.thang + m.thua === m.van));
  M.chip(ID0 + 2, 123); assert.strictEqual(M.lay(ID0 + 2).chip, 123);
  M.datCai({ choi: false }); t += 3600e3; assert.strictEqual(M.lay(ID0 + 3).van, b[2].van);
});

test('đáp theo từ khóa', () => {
  for (const [chu, y] of [['chào anh em', 'chao'], ['thua sạch rồi', 'thua'], ['mày là người hay máy', 'may'], ['nạp chip ở đâu', 'tien'], ['tao 15 tuổi', 'nho'], ['chán quá muốn chết', 'nguy'], ['cái này sao vậy ta?', 'hoi'], ['cho vay ít đi', 'tien'], ['ăn lớn luôn các bạn', 'an'], ['đi ngủ đây', 'bye'], ['mày ngu quá', 'chui'], ['vcl', 'bay']]) assert.strictEqual(phanLoai(chu), y, chu);
});

test('kho câu không tục tĩu, miệt thị, đe doạ hay dụ nạp tiền', () => {
  const tat = [];
  const gom = x => typeof x === 'string' ? tat.push(x) : Object.values(x).forEach(gom);
  gom(KHO);
  const cam = /(?<![\p{L}])(địt|đụ|lồn|cặc|buồi|đĩ|cave|vl|vcl|đm|dm|bê đê|mọi rợ|parky|chém|đâm|đánh chết|giết|xử mày|nạp đi|nạp thêm|nạp ngay|khùng|điên|thần kinh)(?![\p{L}])/iu;
  assert.deepStrictEqual(tat.filter(s => cam.test(s)), []);
});

test('câu ghép đa dạng, chỗ chèn được thay hết, không nhắc lại chữ người chơi', () => {
  const C = taoCau({ troDs: ['taixiu'], tenTro: () => 'Tài Xỉu' }), ds = taoMay({ kho: kho(), troDs: ['taixiu'] }).ds(), ra = new Set();
  for (let i = 0; i < 800; i++) for (const t of C.nen(ds)) { assert.ok(!/\{(?!@\d+\})/.test(t.chu), t.chu); ra.add(t.chu); }
  assert.ok(ra.size > 700, String(ra.size));
  assert.ok(!C.dap('<img src=x> zzzqqq', ds[0]).chu.includes('zzzqqq'));
});

test('bản LIVE không nạp mã máy', () => {
  for (const f of ['index.html', 'admin.html']) assert.ok(!/dev\/may/.test(fs.readFileSync(path.join(__dirname, '..', f), 'utf8')), f);
});
