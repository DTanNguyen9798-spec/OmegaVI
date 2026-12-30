// Phong choi chung (chi DEV): hai nguoi co dau hieu bat tay thi xep khac ban (dev/phong-chan.js), khong mat chip, khong lo du lieu cua nguoi khac
const test = require('node:test'), assert = require('node:assert');
const { mo } = require('./phong-do.js'), CHAN = require('../dev/phong-chan.js'), XM = require('../xacminhkm.js');

const banCua = (m, x) => m.phong().find(P => P.ghe.some(s => s?.pid === x.uid));
// Danh dau hai tai khoan tung dung chung mot may (nhu datk.js ghi luc dang nhap)
const chungMay = (m, a, b) => { for (const x of [a, b]) m.app.q("INSERT INTO dtk_dau VALUES(?, 't', 'may-chung', date('now'))").run(x.uid); };

test('cùng thiết bị: xếp hai bàn khác nhau, vẫn chơi và trả chip bình thường, câu trả lời không nhắc tới người kia', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), c = await m.nguoi('cuc_3');
  chungMay(m, a, b);
  await a.vao(); const r = await b.vao(); assert.equal(r.st, 200);
  assert.equal(m.phong().length, 2); assert.notEqual(banCua(m, a), banCua(m, b));
  const chu = JSON.stringify(r.j); assert.doesNotMatch(chu, /lan_1|may-chung/); assert.ok(!r.j.thongBao && !r.j.tin);
  await c.vao(); assert.equal(m.phong().length, 2, 'người không dính vẫn vào bàn đã có');
  const lech = [a, b, c].map(x => x.lech());
  await m.chia(); assert.equal(m.coc(), 3); await m.xong(); assert.equal(m.coc(), 0);
  for (const [i, x] of [a, b, c].entries()) { assert.equal(x.live(), 0); assert.equal(x.lech(), lech[i]); }
});

test('dấu hiệu có sau khi đã ngồi chung: trước khi chia, người vào sau được chuyển bàn, chưa bị trừ chip', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), truoc = b.chip();
  await a.vao(); m.gio(50); await b.vao(); assert.equal(m.phong().length, 1);
  CHAN.ghiCap(m.app.q, b.uid, a.uid, Date.now());
  await m.chia(); assert.equal(m.phong().length, 2); assert.equal(m.coc(), 2);
  for (const x of [a, b]) assert.equal(banCua(m, x).van.ai.filter(y => y.pid).length, 1);
  const d = await b.xem(); assert.equal(d.choi, true); assert.ok(!d.tin); assert.equal(d.chip, truoc - 100);
});

test('người đã rời ghế nhưng còn cầm bài trong ván: người bị kiêng không chen vào bàn đó', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), c = await m.nguoi('cuc_3');
  chungMay(m, a, b);
  await a.vao(); await c.vao(); await m.chia(); const P = banCua(m, a); await a.roi();
  await b.vao(); assert.notEqual(banCua(m, b), P); await a.vao(); assert.equal(banCua(m, a), P, 'quay lại ván của mình');
});

test('cùng địa chỉ mạng thì kiêng, loopback thì không; cặp bị dò tự hết sau 30 ngày; xóa tài khoản thì xóa cặp', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), store = m.app, q = m.app.q, t0 = Date.now();
  const nguoi = (x, ip, cookie) => ({ pid: x.uid, dau: CHAN.dauVet({ ip, req: { headers: { cookie } } }) }), khong = (x, y, luc = t0) => CHAN.khongChung(store, x, y, luc);
  q('DELETE FROM dtk_dau').run();
  assert.equal(khong(nguoi(a, '127.0.0.1'), nguoi(b, '127.0.0.1')), false);
  assert.equal(khong(nguoi(a, '203.0.113.7'), nguoi(b, '203.0.113.7')), true);
  assert.equal(khong(nguoi(a, '203.0.113.7'), nguoi(b, '203.0.113.8')), false);
  assert.equal(khong(nguoi(a, '2001:db8:1:2::1'), nguoi(b, '2001:db8:1:2:9::2')), true, 'cùng /64');
  assert.equal(khong(nguoi(a, '203.0.113.7'), nguoi(a, '203.0.113.7')), false);
  // Cookie may dang gui khop dau may da luu cua nguoi kia
  const may = 'A'.repeat(22); q("INSERT INTO dtk_dau VALUES(?, 't', ?, date('now'))").run(b.uid, XM.bamDau(store.khoa, 't', may));
  assert.equal(khong(nguoi(a, '127.0.0.1', `${XM.COOKIE}=${may}`), nguoi(b, '127.0.0.1')), true);
  assert.equal(khong(nguoi(a, '127.0.0.1'), nguoi(b, '127.0.0.1')), false);
  CHAN.ghiCap(q, a.uid, b.uid, t0); CHAN.ghiCap(q, b.uid, a.uid, t0 - 5000);
  assert.equal(khong(nguoi(a), nguoi(b)), true); assert.equal(khong(nguoi(a), nguoi(b), t0 + CHAN.CAP_GIU + 1), false);
  q("UPDATE players SET name = 'da_xoa_9', locked = 1 WHERE id = ?").run(a.uid);
  assert.equal(q('SELECT COUNT(*) n FROM pb_cap').get().n, 0);
});

test('không chọn được bạn cùng bàn: rời rồi vào lại thì về đúng bàn cũ', async t => {
  const m = await mo(t), ds = []; for (let i = 0; i < 6; i++) ds.push(await m.nguoi(`nguoi_${i}`));
  for (const x of ds.slice(0, 5)) await x.vao(); // bàn 4 ghế: thành hai bàn
  assert.equal(m.phong().length, 2); const x = ds[5]; await x.vao(); const P = banCua(m, x);
  await ds[0].roi(); // bàn đầu có chỗ trống
  for (let i = 0; i < 12; i++) { await x.roi(); await x.vao(); assert.equal(banCua(m, x), P); }
});

test('trần số bàn: một thiết bị, một mạng không mở hết bàn của máy chủ; người khác mạng và bàn đang có vẫn vào được', async t => {
  const m = await mo(t), ds = []; for (let i = 0; i < 26; i++) ds.push(await m.nguoi(`nguoi_${i}`));
  m.app.q('DELETE FROM dtk_dau').run();
  // Goi thang duong vao ban de dat dia chi mang va cookie may
  const vao = (x, ip, may) => m.app.routes['POST /api/phong/vao'].fn({ player: m.app.q('SELECT * FROM players WHERE id = ?').get(x.uid), body: { uid: x.uid, tro: 'tienlen', muc: 100 }, ip, req: { headers: may ? { cookie: `${XM.COOKIE}=${may}` } : {} } });
  const may = 'B'.repeat(22);
  for (let i = 0; i < 4; i++) vao(ds[i], '127.0.0.1', may);
  assert.equal(m.phong().length, 4);
  assert.throws(() => vao(ds[4], '127.0.0.1', may), /Đang đầy bàn/);
  vao(ds[0], '127.0.0.1', may); // nguoi dang ngoi hoi lai ban cua minh
  // Cung mang: moi nguoi mot ban. Bon nguoi dau lap vao bon ban dang co, khong mo them
  for (let i = 4; i < 24; i++) vao(ds[i], '203.0.113.7');
  assert.equal(m.phong().length, 20);
  assert.throws(() => vao(ds[24], '203.0.113.7'), /Đang đầy bàn/);
  vao(ds[25], '203.0.113.8'); assert.equal(m.phong().length, 20, 'người mạng khác vào bàn đang có');
});
