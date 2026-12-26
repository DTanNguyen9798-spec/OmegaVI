// Nhan "May" canh ten o ghe may: Tien Len, Dem La, Phom, Lieng. Nguoi choi phai thay ro doi thu khong phai nguoi that.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { load } = require('./load.js');
const g = load('g/tienlen.js', 'g/phom.js', 'g/demla.js', 'g/samloc.js');
const NHAN = '<span class="nhan-may">Máy</span>', dem = s => s.split(NHAN).length - 1;

test('Tiến Lên, Đếm Lá: ba ghế máy và bảng kết ván có nhãn, dòng "Bạn" thì không', () => {
  for (const p of [1, 2, 3]) assert.equal(dem(g.run(`tlSeat(null, ${p})`)), 1, 'chưa chia, ghế ' + p);
  g.run(`var v; do v = tlNew(10, 1, deck().map(tlCode)); while (v.done)`);
  for (const p of [1, 2, 3]) assert.equal(dem(g.run(`tlSeat(v, ${p})`)), 1, 'đang chơi, ghế ' + p);
  for (const win of [0, 2]) {
    const dong = g.run(`v.done = true; v.win = ${win}; tlKet(v)`).split('<li').slice(1);
    assert.equal(dong.length, 4);
    for (const d of dong) assert.equal(dem(d), d.includes('<b>Bạn') ? 0 : 1, d.slice(0, 80));
  }
});
test('Sâm Lốc: bảng kết ván và ba ghế máy có nhãn, kể cả lúc hỏi báo Sâm', () => {
  g.run('tlKieu = TL_SAMLOC; do v = smNew(10, 1, deck().map(tlCode)); while (v.done)');
  for (const p of [1, 2, 3]) assert.equal(dem(g.run(`tlSeat(v, ${p})`)), 1);
  assert.equal(dem(g.run('v.done = true; v.win = 2; tlKet(v)')), 3); g.run('tlKieu = TL_THUONG');
});
test('Phỏm: ba ghế máy có nhãn trước, trong và sau ván', () => {
  g.run(`var m; do m = pmDeal(10, 0, deck()); while (m.done)`);
  for (const p of [1, 2, 3]) for (const van of ['null', 'm', '{ ...m, done: true, winner: 1, order: [1, 2, 3, 0] }']) assert.equal(dem(g.run(`pmSeat(${van}, ${p})`)), 1, `ghế ${p}, ${van}`);
});
test('Liêng: ba ghế máy có nhãn, chỗ của bạn thì không', () => {
  // Nap g/lieng.js trong khoi co $ rieng de giu lai HTML cua so
  const l = load(); l.ctx.o = {};
  l.run(`{ const $ = () => o; ${fs.readFileSync(path.join(__dirname, '../g/lieng.js'), 'utf8')}
    globalThis.veLieng = van => { w.live.lieng = van; PLAY.lieng(); return o.innerHTML; }; }`);
  const v = 'lgMoi(10, deck())';
  for (const van of ['undefined', v, `(x => (lgDi(x, 'theo'), x))(${v})`]) {
    const ghe = l.run(`veLieng(${van})`).split(/<div class="(?=lg-may|lg-toi)/).slice(1);
    assert.deepEqual(ghe.map(dem), [1, 1, 1, 0], van);
  }
});
test('CSS: không ghi hai nhãn một chỗ; bản DEV có quản trị ngồi ghế thì ẩn nhãn', () => {
  const css = fs.readFileSync(path.join(__dirname, '../g/hanhdong.css'), 'utf8');
  assert.match(css, /:is\(\.tl-seat,\.pm-seat\) b::after\{content:none\}/);
  assert.match(css, /:has\(#devBan i\) \.nhan-may\{display:none\}/);
  assert.match(fs.readFileSync(path.join(__dirname, '../dev/ban.js'), 'utf8'), /nhan\.id = 'devBan'[^]*<i>Quản trị, /, 'dấu hiệu có người ngồi ghế máy');
});
