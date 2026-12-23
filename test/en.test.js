const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const c = { localStorage: { getItem: () => 'vi' }, window: {} };
vm.createContext(c); vm.runInContext(doc('g/en.js') + ';this.enDich=enDich;this.enTu=EN_TU;this.enNgu=NGU', c);

test('mặc định là tiếng Việt', () => assert.equal(c.enNgu, 'vi'));
test('từ điển: không trùng, đủ hai vế, số lượng # khớp nhau', () => {
  const thay = new Set();
  for (const l of c.enTu.trim().split('\n')) {
    const [vi, en, du] = l.split('|');
    assert.ok(vi && en && du === undefined, l); assert.ok(!thay.has(vi), 'trùng: ' + vi); thay.add(vi);
    assert.equal(vi.split('#').length, en.split('#').length, l);
  }
});
test('dịch câu ghép, giữ đúng số', () => {
  const thu = {
    'Thắng 1.250 chip': 'Won 1,250 chips',
    '13 điểm, Tài. Thua 100 chip': '13 points, Big. Lost 100 chips',
    'Trả về trung bình: Rồng, Hổ 96,27% · Hòa 97,11%.': 'Average return: Dragon, Tiger 96.27% · Tie 97.11%.',
    'Khỉ Tếu đánh 9♠. Đến lượt bạn: bốc nọc': 'Jolly Monkey plays 9♠. Your turn: draw',
    'Út Diễm đánh đôi 4. Tới bạn chặn': 'Ut Diem plays pair of 4. Your turn to beat it', 'Bảy Phong: CHẶT HEO!': 'Bay Phong: TWO CHOPPED!',
    'Năm Khôi bỏ lượt. Bạn được đánh tự do': 'Nam Khoi passes. Play anything you like', 'Tới lượt Năm Khôi': "Nam Khoi's turn",
    'Nhịp 1: Tài 12 x1,95 · Nhịp 2: Xỉu 4 x2': 'Beat 1: Big 12 x1.95 · Beat 2: Small 4 x2',
    'Tổng 11-18 là Tài, 3-10 là Xỉu, tính cả bộ ba.': 'Totals 11-18 are Big and 3-10 are Small, triples included.',
    '7♥': '7♥', 'Cua': 'Crab', 'Quay': 'Spin', 'N3': 'D3', '+1 lượt quay': '+1 spin', '11 lá': '11 cards', '+500 chip': '+500 chips',
  };
  for (const [vi, en] of Object.entries(thu)) assert.equal(c.enDich(vi), en);
});
test('cột quay, Cao Thấp, Keno: câu ghép không sót tiếng Việt', () => {
  for (const vi of ['9 Thỏ ngọc', '6 Kẹo nho', '3 Tem thư', '3 lì xì', '1 dòng trúng', 'Quân A gỗ 2 cách', 'Nồi đậu 6 cách', 'trúng 11/13 bậc', 'Cao hơn', 'Thấp hơn', '✓ Đúng', '✕ Chưa đúng', 'Dừng, lấy', 'Xác suất', 'Kết quả gần nhất của bạn', 'Đang trúng 2/8 số', 'Các lá đã ra trong lượt'])
    assert.doesNotMatch(c.enDich(vi), /[ăâđêôơưàáạảãìíịỉĩùúụủũ]/i, vi);
});
test('tên mọi trò và khuyến mãi mẫu đều có tiếng Anh', () => {
  for (const [, t] of doc('config.js').matchAll(/(?:name|title|sub|desc): ?'([^']+)'/g)) assert.doesNotMatch(c.enDich(t), /[ăâđêôơưạ-ỹ]/i, t);
});
