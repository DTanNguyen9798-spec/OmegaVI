// Bo do nhuong nhau o Phom, Lieng (dev/cansoi-phong.js): bat duoc cap bat tay, khong bao oan nguoi choi that. Van mo phong (test/phong-nhuong-do.js), hat co dinh
const test = require('node:test'), assert = require('node:assert');
const { taoVan, soi } = require('./phong-nhuong-do.js'), { cauNhuong, soiNhuong, dangKy } = require('../dev/cansoi-phong.js'), { mo, gieo } = require('./phong-do.js');

const q = () => ({ get: () => ({ name: 'lan_1' }) });
for (const [tro, loai, soNguoi, soVan] of [['phom', 'tha', 2, 300], ['phom', 'tha', 4, 400], ['lieng', 'to', 3, 1000]]) {
  test(`dò ${tro}, ${soNguoi} người thật: chơi thật thì im, bắt tay thì báo đúng cặp, ít ván thì im`, async () => {
    for (const hat of [11, 12, 13]) assert.deepEqual(await soi(tro, taoVan(tro, { soNguoi, soVan, hat })), [], `hạt ${hat}`);
    assert.deepEqual(await soi(tro, taoVan(tro, { soNguoi, soVan: 8, p: 1, hat: 21 })), []);
    const l = await soi(tro, taoVan(tro, { soNguoi, soVan, p: 1, hat: 21 }));
    assert.ok(l.length, 'phải bắt được'); for (const x of l) { assert.deepEqual([x.a, x.b].sort(), [1, 2]); assert.equal(x.loai, loai); const c = cauNhuong(q, x); assert.match(c, /Chỉ là dấu hiệu/); assert.doesNotMatch(c, /NaN|undefined/); assert.ok(c.length <= 300); }
  });
}

test('dò Liêng: người hay tố lại khi đã có người tố không bị báo oan; người ngoài ngồi cùng cặp bắt tay cũng không', async () => {
  // Nguoi 1 hay to lai, nhung nguoi khac chi to khi bai manh: cu to cua ho lo bai, nen so khong cung tinh huong la bao oan
  for (const soNguoi of [3, 4]) {
    const rieng = [{ toLai: 90, to: .7, lieu: 0 }, ...Array(soNguoi - 1).fill({ toLai: 0, to: .7, lieu: 0 })];
    for (const hat of [7919, 15838, 23757]) assert.deepEqual(await soi('lieng', taoVan('lieng', { soNguoi, soVan: 600, hat, rieng })), [], `${soNguoi} người, hạt ${hat}`);
  }
  for (const hat of [5, 104734, 209463, 314192]) for (const x of await soi('lieng', taoVan('lieng', { soNguoi: 4, soVan: 1000, p: 1, hat }))) assert.deepEqual([x.a, x.b].sort(), [1, 2], `hạt ${hat}`);
});

test('nhiều người, hàng trăm nghìn cặp: dò xong nhanh, không quét lại cả bảng cho từng cặp', async () => {
  const mau = taoVan('tienlen', { soNguoi: 4, soVan: 50, hat: 5 }), rnd = gieo(9);
  const ds = Array.from({ length: 1250 }, (_, i) => { const s = new Set(); while (s.size < 4) s.add(1 + rnd(200)); return { ...mau[i % 50], ghe: [...s].map((p, g) => [g, p]) }; });
  const t = Date.now(); await soi('tienlen', ds);
  assert.ok(Date.now() - t < 10000, `${Date.now() - t} ms`); // cach cu: hon 30 giay
});

test('câu cảnh báo: mốc gộp cả người thật thì không ghi là đối thủ tự động', () => {
  const x = { a: 1, b: 2, loai: 'bo', van: 30, n: 50, k: 40, rieng: .1, may: .2 };
  assert.match(cauNhuong(q, x), /Với đối thủ tự động: 10%; đối thủ tự động trước/);
  for (const loai of ['bo', 'tha']) { const c = cauNhuong(q, { ...x, loai, gopA: true, gopB: true }); assert.doesNotMatch(c, /tự động/); assert.match(c, /Với người khác: 10%; người khác trước/); assert.ok(c.length <= 300); }
});

test('dò Liêng: hai người thật thì không xét (không có người thứ ba)', async () => {
  assert.deepEqual(await soi('lieng', taoVan('lieng', { soNguoi: 2, soVan: 800, p: 1, hat: 3 })), []);
});

test('ván không dựng lại được (luật đổi) thì bỏ, không dừng lần soi', async t => {
  t.mock.method(console, 'error', () => {});
  const ds = taoVan('phom', { soNguoi: 2, soVan: 300, p: 1, hat: 21 });
  for (const v of ds.slice(0, 20)) v.rut = [];
  assert.ok((await soi('phom', ds)).length);
});

test('bộ nối đăng ký cách đo riêng qua trường nhuong; ván thật ở máy chủ có đủ dữ liệu để dò Phỏm', async t => {
  // Tro moi: khung phong goi dangKy(tro, noi.nhuong)
  const thay = []; dangKy('tro_thu', { dem: (v, nguoi, cong) => { thay.push([v.tro, v.muc, v.rut, v.kq, [...nguoi.keys()]]); cong('n:1:2', true); } });
  const van = [{ muc: 5, rut: [[2, 1]], kq: { x: 1 }, ghe: [[0, 1], [3, 2]] }];
  assert.deepEqual(await soi('tro_thu', van), []); assert.deepEqual(thay, [['tro_thu', 5, [[2, 1]], { x: 1 }, [0, 3]]]);
  // Van that: dung lai duoc tu muc, day so da rut, bien ban
  const m = await mo(t, undefined, undefined, 'phom'), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), loi = t.mock.method(console, 'error');
  await a.vao(); await b.vao(); await m.chia(); await m.xong();
  const v = m.app.q('SELECT muc, kq, rut FROM pb_van').get(), kq = JSON.parse(v.kq), rut = JSON.parse(v.rut), noi = require('../dev/phong-phom.js');
  let i = 0; const g = noi.chia(v.muc, kq.truoc, () => rut[i++][1]);
  for (const [s, l] of kq.nuoc) assert.notEqual(noi.di(g, s, l), null);
  assert.equal(g.done, true); assert.equal(g.winner, kq.winner);
  assert.deepEqual(await soiNhuong(m.app.q), []); assert.equal(loi.mock.callCount(), 0);
});
