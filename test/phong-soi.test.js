// Trang minh bach va do bat thuong doc van phong choi chung (dev/phong.js, minhbach.js, dev/cansoi-phong.js)
const test = require('node:test'), assert = require('node:assert');
const { mo, gieo } = require('./phong-do.js'), { doVan } = require('../minhbach.js'), { soiNhuong, cauNhuong, demVan } = require('../dev/cansoi-phong.js'), TL = require('../dev/phong-tienlen.js');
const { hopLuat } = require('../choi.js'), { tlLegal } = hopLuat('({ tlLegal })');

test('minh bạch: chỉ đo ván phòng có một người thật; ván hai người không tính, kể cả sau khi một người xóa tài khoản', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), do_ = () => doVan(m.app.q, { tienlen: 0 }, {}).tienlen;
  await a.vao(); await m.chia(); assert.equal(do_(), undefined, 'ván đang chơi chưa tính');
  await m.xong();
  const x = do_(), dong = m.app.q('SELECT dat, tra FROM pb_van_ng').get();
  assert.deepEqual([x.n, x.d, x.t], [1, dong.dat, dong.tra]); assert.deepEqual([...x.ai.keys()], [a.uid]);
  await m.chay(() => m.phong()[0].pha === 'cho');
  const b = await m.nguoi('binh_2'); await b.vao(); await a.san(); await m.chia(); await m.xong();
  assert.equal(m.app.q('SELECT MAX(nguoi) n FROM pb_van').get().n, 2); assert.equal(do_().n, 1);
  m.app.q('DELETE FROM pb_van_ng WHERE pid = ?').run(b.uid); // xoa tai khoan bo dong rieng cua ho
  assert.equal(do_().n, 1, 'ván hai người không thành ván một người');
  // Tai khoan thu, van hoan coc: khong tinh. Muc rieng: nhom rieng
  m.app.q('UPDATE pb_van_ng SET tile = 90 WHERE pid = ?').run(a.uid);
  assert.equal(do_(), undefined); assert.equal(doVan(m.app.q, { tienlen: 0 }, {})['tienlen:90'].n, 1);
  m.app.q('UPDATE pb_van_ng SET tile = NULL, hoan = 1').run(); assert.equal(do_(), undefined);
  m.app.q('UPDATE pb_van_ng SET hoan = 0').run(); m.app.q('INSERT INTO dev_tk VALUES(1, ?)').run(a.uid); assert.equal(do_(), undefined);
  // Trang cong khai: khong ten, khong ma van, khong ma so
  const r = await a.c('GET', 'minhbach'), chu = JSON.stringify(r.j); assert.equal(r.st, 200);
  for (const s of ['lan_1', 'binh_2', 'phong:', '"pid"']) assert.ok(!chu.includes(s), s);
});

// Van that theo luat Tien Len: ghe 0 va 1 la nguoi (ma so 1, 2), ghe 2, 3 la may. Ai cung danh bo nho nhat chan duoc, thinh thoang giu bai;
// nhuong: nguoi 1 luon bo luot khi nguoi 2 giu ban
function choiVan(rnd, nhuong) {
  const g = TL.chia(100, null, rnd), nuoc = [];
  while (!g.done && nuoc.length < 500) {
    const s = g.turn, ds = tlLegal(g.hands[s], g.table, g.must).sort((x, y) => Math.max(...x) - Math.max(...y));
    let la = ds[0] ?? null;
    if (g.table && (rnd(5) === 0 || nhuong && s === 0 && g.by === 1)) la = null;
    assert.ok(TL.di(g, s, { la }) !== null); nuoc.push([s, { la }]);
  }
  return { ...TL.xem(g, null), nuoc };
}

test('dò nhường nhau: người bỏ lượt trước bạn chơi nhiều hơn hẳn thì báo; chơi thật thì im; ít ván thì im', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), q = m.app.q, luc = Date.now();
  const nap = (nhuong, soVan, hat) => {
    q('DELETE FROM pb_van').run(); q('DELETE FROM pb_van_ng').run(); const rnd = gieo(hat);
    for (let i = 0; i < soVan; i++) {
      const van = `phong:thu-${i}`;
      q("INSERT INTO pb_van(van, tro, muc, luc, camKet, luat, kq, nguoi) VALUES(?, 'tienlen', 100, ?, '', '', ?, 2)").run(van, luc, JSON.stringify(choiVan(rnd, nhuong)));
      [a.uid, b.uid].forEach((pid, ghe) => q('INSERT INTO pb_van_ng(pid, van, luc, ghe, dat, tra) VALUES(?, ?, ?, ?, 100, 0)').run(pid, van, luc, ghe));
    }
  };
  nap(false, 200, 11); assert.deepEqual(await soiNhuong(q), [], 'chơi thật không bị ghi');
  nap(true, 5, 12); assert.deepEqual(await soiNhuong(q), [], 'ít ván thì không kết luận');
  nap(true, 200, 12); const l = await soiNhuong(q);
  assert.equal(l.length, 1); assert.deepEqual([l[0].a, l[0].b, l[0].k], [a.uid, b.uid, l[0].n]);
  assert.match(cauNhuong(q, l[0]), /lan_1 .*binh_2 .*Chỉ là dấu hiệu/); assert.ok(cauNhuong(q, l[0]).length <= 300);
  // Qua bo do bat thuong (dev/cansoi.js): bao quan tri muc thuong, khong ngung cuoc, khong dung vao tai khoan
  const bao = [], cs = require('../dev/cansoi.js').taoCanSoi({ store: m.app, Err: Error, admin: f => f, bao: (...x) => bao.push(x) }), cu = JSON.stringify(q('SELECT * FROM players').all());
  await cs.soiBan(); assert.equal(bao.length, 1); assert.deepEqual(bao[0].slice(0, 2), [`nhuong_ban:${a.uid}:${b.uid}`, false]); assert.match(bao[0][2], /dấu hiệu/);
  assert.equal(q('SELECT co FROM dung_cuoc').get().co, null); assert.equal(JSON.stringify(q('SELECT * FROM players').all()), cu);
  // Da bao roi ma chua co van moi: khong bao lai; co van moi sau lan bao thi bao
  q('INSERT INTO canh_bao(khoa, luc, nang, nd) VALUES(?, ?, 0, ?)').run(`2000-01-01|nhuong_ban:${a.uid}:${b.uid}`, luc + 36e5 + 1, 'cu');
  await cs.soiBan(); assert.equal(bao.length, 1);
  q('UPDATE pb_van SET luc = ?').run(luc + 2); await cs.soiBan(); assert.equal(bao.length, 2);
  // Thieu dong cua mot nguoi (tai khoan da xoa): bo ca van, khong coi ghe do la may
  q('DELETE FROM pb_van_ng WHERE pid = ?').run(b.uid); assert.deepEqual(await soiNhuong(q), []);
});

test('đếm lựa chọn: đi đầu vòng, không chặn được, trả lời báo Sâm thì không tính', () => {
  const ra = [], kq = { hands: [[], [4], [0], []], nuoc: [[3, { bao: false }], [0, { la: [8] }], [1, { la: null }], [2, { la: null }], [3, { la: [12] }], [0, { la: null }]] };
  demVan(kq, new Map([[0, 7], [1, 9]]), (tay, ban) => tay.some(c => c > ban[0]), (k, bo) => ra.push([k, bo]));
  // ghe 1 chi co la 4 (nho hon 8), ghe 2 la 0: khong chan duoc; ghe 3 chan (may truoc nguoi 7); ghe 0 khong con la
  assert.deepEqual(ra, [['b:7', false]]);
});
