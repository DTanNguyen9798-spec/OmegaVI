// Van nhieu buoc bo do lau qua lan quan tri doi muc tra: soi.js tinh theo muc ghi luc mo van, khong ghi oan; muc tu che van bi ghi
const test = require('node:test'), assert = require('node:assert'), { soi } = require('../soi.js');
const w = x => ({ chip: 0, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 0, log: [], prog: {}, live: {}, ...x });
const ma = (a, b, o) => soi(a, b, o).map(x => x.ma);
// Van do g luc truoc, lan luu sau ket thuc voi tong nhan lai back
const xong = (id, g, them, back, bet = 1000) => ma(w({ chip: 9000, live: { [id]: g } }), w({ chip: 9000 + back, played: 1, log: [[id, back - bet]], live: { [id]: { ...g, done: true, back, ...them } } }));
const tra = he => Math.floor(1000 * he + 1e-6);
const lt = p => Math.round(1e4 * (p / 100) * 3 ** 8) / 1e4, tv = p => Math.floor(100 * (p / 100) / .6 ** 10) / 100, kb = p => Math.floor(p * 25 / 15) / 100, hn = p => Math.floor(6 * p) / 100;
const o = n => Array.from({ length: n }, () => ({ c: 0, b: [1, 2, 3] }));
const VAN = {
  leothap: p => [{ bet: 1000, lv: 'ac', n: 8, h: o(8), done: false, tile: p }, {}, tra(lt(p))],
  thuyen: p => [{ bet: 1000, lv: 'bao', n: 10, tile: p }, {}, tra(tv(p))],
  khobau: p => [{ bet: 1000, n: 10, traps: [20, 21], open: [0], tile: p }, {}, tra(kb(p))],
  hainhip: p => [{ d: [1], bets: [{ tai: true, n: 1000, m: hn(p) }], tile: p }, { d: [1, 6, 6] }, tra(hn(p))],
};

test('ván dở mở ở mức khác, kết thúc sau khi quản trị đã trả về mặc định từ lâu: không bị ghi', () => {
  for (const [id, van] of Object.entries(VAN)) for (const p of [85, 90, 99]) {
    const [g, them, back] = van(p);
    assert.deepEqual(xong(id, g, them, back), [], `${id} ${p}`);
  }
  // Cao Thap: mot buoc doan dung o cua mot bac, muc 99 nhan x12,87
  const g = { bet: 1000, pot: 1000, n: 0, c: [13, 0], tile: 99 };
  assert.deepEqual(ma(w({ live: { caothap: g } }), w({ live: { caothap: { ...g, n: 1, pot: 12870, c: [14, 0] } } })), []);
});

test('không nới: trả quá mức của ván, đổi mức giữa ván, ván mới mang mức lạ đều bị ghi', () => {
  for (const [id, van] of Object.entries(VAN)) {
    const [g, them, back] = van(90), [, , hon] = van(99);
    if (id !== 'hainhip') assert.ok(xong(id, g, them, hon).includes('sai_ket_qua'), `${id}: trả theo mức cao hơn mức của ván`);
    assert.ok(xong(id, g, { ...them, tile: 99 }, hon).includes('van_do'), `${id}: đổi mức giữa ván`);
    // Muc ngoai khoang quan tri dat duoc thi tinh theo goc
    const [xau, t2, b2] = van(150); assert.ok(xong(id, xau, t2, b2).length, `${id}: mức 150`);
    const moi = van(99)[0], chia = chinh => ma(w({ chip: 10000 }), w({ chip: 9000, live: { [id]: moi } }), { chinh });
    assert.ok(chia().includes('van_do'), `${id}: ván mới mang mức lạ`); assert.ok(!chia(new Set([id])).includes('van_do'), `${id}: đang chỉnh mức`);
    // Xong van cu roi mo va xong van moi trong cung mot lan luu: van sau tinh theo goc
    const [g9, th9, bk] = van(99), cuoi = { ...g9, ...th9, done: true, back: bk };
    assert.ok(ma(w({ chip: 9000, live: { [id]: g9 } }), w({ chip: 9000 + 2 * bk - 1000, played: 2, log: [[id, bk - 1000], [id, bk - 1000]], live: { [id]: cuoi } })).length, `${id}: ván thứ hai dùng ké mức cũ`);
  }
  const g = { bet: 1000, pot: 1000, n: 0, c: [13, 0], tile: 90 };
  assert.deepEqual(ma(w({ live: { caothap: g } }), w({ live: { caothap: { ...g, n: 1, pot: 12870, c: [14, 0] } } })), ['van_do']);
});

test('gắn hình dạng mẻ cá vào ván nhiều bước để lọt phép kiểm mức trả: bị ghi', () => {
  for (const [id, van] of Object.entries(VAN)) {
    const g = { ...van(99)[0], bet: 1000, air: 0, airN: 0, shots: 2, got: {}, back: 0 };
    assert.ok(ma(w({ chip: 10000 }), w({ chip: 9000, live: { [id]: g } })).includes('van_do'), id);
  }
});
