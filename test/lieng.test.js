// Lieng: thu tu bai, tra chip dung luat, nguoi choi gioi nhat thu duoi 100%
const test = require('node:test'), assert = require('node:assert');
const { load } = require('./load.js'), { do_ } = require('./lieng-do.js');
const g = load('g/lieng.js'), J = c => JSON.parse(g.run(`JSON.stringify(${c})`));
const ten = h => J(`lgXet(${JSON.stringify(h)})`).ten, v = h => J(`lgXet(${JSON.stringify(h)})`).v;

test('thứ tự bài: Sáp > Liêng > Ảnh > điểm; bằng điểm so lá to rồi chất', () => {
  const day = [
    [[2, 0], [3, 1], [5, 2]], // 0 diem
    [[10, 0], [13, 1], [9, 0]], // 9 diem, to nhat K
    [[14, 0], [4, 1], [4, 0]], // 9 diem co At
    [[11, 0], [11, 1], [12, 0]], // Anh
    [[14, 0], [2, 1], [3, 2]], // Lieng nho nhat
    [[2, 0], [3, 1], [4, 2]],
    [[12, 0], [13, 1], [14, 2]], // Lieng lon nhat
    [[2, 0], [2, 1], [2, 2]], [[14, 0], [14, 1], [14, 2]],
  ];
  assert.deepEqual(day.map(ten), ['0 điểm', '9 điểm', '9 điểm', 'Ảnh', 'Liêng', 'Liêng', 'Liêng', 'Sáp', 'Sáp']);
  day.reduce((a, b) => (assert.ok(v(b) > v(a), JSON.stringify(b)), b));
  assert.ok(v([[13, 3], [10, 0], [9, 0]]) > v([[13, 2], [10, 1], [9, 1]]), 'cơ hơn rô');
});

test('trả chip: úp mất gà; theo, tố nhận 19/20 cả gà làm tròn xuống, máy úp mất phần gà', () => {
  const bo = (me, may) => { const d = []; for (let i = 2; i >= 0; i--) d.push(may[2][i], may[1][i], may[0][i], me[i]); return JSON.stringify(d); };
  const sapA = [[14, 0], [14, 1], [14, 2]], anh = r => [[r, 0], [r, 1], [11 + (r - 10) % 3, 2]], bu = [[2, 3], [3, 3], [5, 3]];
  const van = (me, may, nuoc, muc = 101) => J(`(() => { const x = lgMoi(${muc}, ${bo(me, may)}); const back = lgDi(x, '${nuoc}'); return { back, bet: x.bet, win: x.win, theo: x.theo, me: x.me }; })()`);
  assert.deepEqual(van(sapA, [anh(11), anh(12), anh(13)], 'up'), { back: 0, bet: 101, win: -1, theo: [false, false, false], me: sapA });
  assert.equal(van(sapA, [anh(11), anh(12), anh(13)], 'theo').back, Math.floor(8 * 101 * 19 / 20));
  assert.equal(van(sapA, [anh(11), anh(12), anh(13)], 'to').back, Math.floor(16 * 101 * 19 / 20));
  const mot = van(sapA, [anh(11), bu, [[2, 0], [3, 0], [5, 0]]], 'theo');
  assert.deepEqual(mot.theo, [true, false, false]); assert.equal(mot.back, Math.floor(6 * 101 * 19 / 20));
  const thua = van(bu, [sapA, anh(12), anh(13)], 'to');
  assert.equal(thua.back, 0); assert.equal(thua.bet, 404); assert.equal(thua.win, 1);
});

test('người chơi giỏi nhất thu dưới 100% ở cấp đang chạy và tổ hợp cấp lỏng nhất (đo đủ: test/lieng-do.js)', () => {
  for (const r of do_([[3, 3, 3], [1, 1, 1]], 3000, 7)) assert.ok(r.tren < 0 && r.thu < 1, `${r.cap}: ${r.tren} ${r.thu}`);
});

test('chia bài: mức quá 2.500.000 hay còn dưới 2 lần mức thì không chia, không trừ chip, báo rõ', () => {
  const { nap } = require('../maychoi.js');
  const chia = (muc, chip) => { const run = nap(); return JSON.parse(run(`w = { chip: ${chip}, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = ${muc}; const cu = PLAY.lieng; let cau = ''; PLAY.lieng = m => { if (m) cau = m; cu(m); }; PLAY.lieng(); $('deal').onclick(); JSON.stringify({ chip: w.chip, co: !!w.live.lieng, cau })`)); };
  for (const [muc, chip] of [[100, 200], [2500000, 5000000], [2500000, 1e8]]) assert.deepEqual(chia(muc, chip), { chip: chip - muc, co: true, cau: '' });
  for (const muc of [2500001, 5e6, 1e7]) { const r = chia(muc, 1e8); assert.deepEqual([r.chip, r.co], [1e8, false]); assert.match(r.cau, /tối đa 10\.000\.000.*mức cao nhất là 2\.500\.000/); }
  for (const chip of [100, 150, 199]) { const r = chia(100, chip); assert.deepEqual([r.chip, r.co], [chip, false]); assert.match(r.cau, /ít nhất 2 lần mức.*200 chip/); }
  assert.match(chia(100, 99).cau, /Không đủ chip/);
});

test('soi.js: úp, theo, tố đúng luật thì im, kể cả mức sảnh riêng; mức đặt không khớp nước đi vẫn bị ghi', () => {
  const { soi } = require('../soi.js'), w = x => ({ chip: 0, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 0, log: [], prog: {}, live: {}, ...x }), sanh = { lieng: [100, 1000] }, DAU = 1e5;
  // sua(b): sua van da xong truoc khi gui; giua: co luu luc van dang do khong
  const van = (nuoc, { muc = 100, sua = () => {}, giua = true, o = {} } = {}) => {
    const a = J(`(globalThis.x = lgMoi(${muc}, deck()))`), b = JSON.parse(g.run(`lgDi(x, '${nuoc}'); JSON.stringify(x)`)); sua(b);
    return soi(w(giua ? { chip: DAU - muc, live: { lieng: a } } : { chip: DAU }), w({ chip: DAU + b.back - b.bet, played: 1, log: [['lieng', b.back - b.bet]], live: { lieng: b } }), o).map(x => x.ma);
  };
  for (const nuoc of ['up', 'theo', 'to']) for (const giua of [true, false]) for (const o of [{}, { sanh }]) assert.deepEqual(van(nuoc, { giua, o }), [], `${nuoc} ${giua} ${JSON.stringify(o)}`);
  assert.ok(van('to', { muc: 200, giua: false, o: { sanh } }).includes('dat_la'), 'mức ngoài sảnh'); assert.ok(van('up', { muc: 400, giua: false, o: { sanh } }).includes('dat_la'));
  const lai = b => { b.back = b.win === 0 ? Math.floor((b.bet * (1 + b.theo.filter(Boolean).length) + b.muc * (3 - b.theo.filter(Boolean).length)) * 19 / 20) : 0; };
  for (const giua of [true, false]) for (const [nuoc, bet] of [['up', 200], ['theo', 100], ['theo', 300], ['theo', 400], ['to', 200], ['to', 500]]) assert.ok(van(nuoc, { giua, sua: b => { b.bet = bet; lai(b); } }).includes('van_do'), `${nuoc} ${bet} ${giua}`);
  for (const nuoc of ['', 'x', undefined, 'constructor']) assert.ok(van('theo', { sua: b => { b.nuoc = nuoc; } }).includes('van_do'), String(nuoc));
  assert.ok(van('theo', { sua: b => { b.muc = 50; b.bet = 100; lai(b); } }).includes('van_do'), 'đổi mức giữa ván');
  // Van dang do ma tong cuoc da khac mot muc
  const a = J('lgMoi(100, deck())'); assert.ok(soi(w({ chip: 900, live: { lieng: a } }), w({ chip: 800, live: { lieng: { ...a, bet: 200 } } })).map(x => x.ma).includes('van_do'));
});

test('soi.js: tính lại người thắng và máy theo hay úp từ bốn tay bài; khai thắng sai thì ghi, ván thật và ván thiếu trường thì im', () => {
  const { soi, lgSo } = require('../soi.js'), w = x => ({ chip: 0, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 0, log: [], prog: {}, live: {}, ...x }), DAU = 1e5, muc = 100;
  // Ca 22.100 tay bai: thu tu va suc manh giong het luat cua tro
  const kho = J(`(() => { const la = [], ra = []; for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) la.push([r, s]); for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) for (let k = j + 1; k < 52; k++) { const h = [la[i], la[j], la[k]]; ra.push([h, lgXet(h).v, [1, 2, 3, 4, 5].flatMap(c => ['theo', 'to'].map(n => +lgMayTheo(h, c, n))).join('')]); } return ra; })()`);
  assert.equal(kho.length, 22100); for (const [h, v, theo] of kho) { assert.equal(lgSo.diem(h), v); assert.equal([1, 2, 3, 4, 5].flatMap(c => ['theo', 'to'].map(n => +lgSo.theo(h, c, n))).join(''), theo); }
  const thu = (nuoc, sua = () => {}, { cap = [3, 3, 3], giua = true, truoc = () => {} } = {}) => {
    const a = J(`(globalThis.x = lgMoi(${muc}, deck(), ${JSON.stringify(cap)}))`), b = JSON.parse(g.run(`lgDi(x, '${nuoc}'); JSON.stringify(x)`)), goc = structuredClone(b); truoc(a); if (sua(b) === false) return null;
    return { ma: soi(w(giua ? { chip: DAU - muc, live: { lieng: a } } : { chip: DAU }), w({ chip: DAU + b.back - b.bet, played: 1, log: [['lieng', b.back - b.bet]], live: { lieng: b } })).map(x => x.ma), goc };
  };
  for (let i = 0; i < 600; i++) { const cap = [1 + i % 5, 1 + (i >> 2) % 5, 1 + (i >> 4) % 5], r = thu(['up', 'theo', 'to'][i % 3], undefined, { cap, giua: i % 2 > 0 }); assert.deepEqual(r.ma, [], JSON.stringify(r.goc)); }
  // Ban cu: van thieu cap may (khong tinh lai duoc may theo hay up), van da xong thieu bai may
  for (let i = 0; i < 60; i++) for (const bo of [['capMay'], ['capMay', 'tay'], ['tay']]) { const xoa = x => { for (const k of bo) delete x[k]; }; assert.deepEqual(thu(['up', 'theo', 'to'][i % 3], xoa, { truoc: xoa }).ma, []); }
  const lai = b => { b.back = b.win === 0 ? Math.floor((b.bet * (1 + b.theo.filter(Boolean).length) + b.muc * (3 - b.theo.filter(Boolean).length)) * 19 / 20) : 0; };
  let n = 0;
  for (let i = 0; i < 200; i++) for (const giua of [true, false]) {
    for (const f of [b => { if (b.win <= 0) return false; b.win = 0; lai(b); }, b => { const k = b.theo.indexOf(true); if (k < 0 || b.win !== k + 1) return false; b.theo[k] = false; b.win = 0; lai(b); }, b => { const k = b.theo.indexOf(false); if (k < 0 || b.win !== 0) return false; b.theo[k] = true; lai(b); }]) {
      const r = thu(i % 2 ? 'to' : 'theo', f, { giua }); if (!r) continue; n++; assert.ok(r.ma.includes('sai_ket_qua') || r.ma.includes('van_do'), JSON.stringify(r));
    }
    const r = thu('up', b => { b.win = 0; lai(b); }, { giua }); assert.ok(r.ma.length, 'úp mà khai thắng');
  }
  assert.ok(n > 200);
  // Chi mien cho chinh van do cu von thieu truong: van khac chia sau do ma thieu cap may, hay bo cap may cua van dang co, deu bi ghi
  for (let i = 0; i < 20; i++) {
    const a = J(`lgMoi(${muc}, deck())`), b = JSON.parse(g.run(`(() => { const x = lgMoi(${muc}, deck()); lgDi(x, 'to'); delete x.capMay; return JSON.stringify(x); })()`)), a2 = structuredClone(a); delete a2.capMay;
    for (const cu of [a, a2]) assert.ok(soi(w({ chip: DAU - muc, live: { lieng: cu } }), w({ chip: DAU - muc + b.back - b.bet, played: 2, log: [['lieng', b.back - b.bet], ['lieng', -muc]], live: { lieng: b } })).some(x => x.ma === 'van_do' && /thiếu bài/.test(x.nd)), 'ván hai thiếu cấp máy');
  }
  assert.ok(thu('theo', b => { delete b.capMay; }).ma.includes('van_do'));
  assert.ok(thu('theo', b => { delete b.tay; b.win = 0; lai(b); }).ma.includes('van_do'), 'xóa bài máy của ván đang dở'); assert.ok(thu('theo', b => { b.capMay = [null, 1, 1, 1]; }).ma.includes('van_do'), 'đổi cấp máy giữa ván');
  assert.ok(thu('theo', b => { b.me = b.tay[0]; }, { giua: false }).ma.includes('van_do'), 'hai người cầm cùng lá');
});
