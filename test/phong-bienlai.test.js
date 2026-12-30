// Bien lai, kiem van cong bang, lich su van cua phong choi chung (chi DEV: dev/phong.js, dev/bienlai.js, dev/tinhlai-tho.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), vm = require('node:vm');
const { create } = require('../server.js'), { mo, MK } = require('./phong-do.js'), { bam, soThu } = require('../congbang.js'), { GOI } = require('../tinhlai.js'), T = require('../congbang-tinh.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), J = x => JSON.parse(JSON.stringify(x)), hatMoi = () => crypto.randomBytes(16).toString('hex');
const gop = (x, d, h, them = {}) => x.c('POST', 'phong/hat', { uid: x.uid, tro: 'tienlen', van: d.cb.van, camKet: d.cb.camKet, hatKhach: h, ...them });
const bl = async (x, van) => (await x.c('GET', 'bienlai/mot?van=' + van)), ds = async x => (await x.c('GET', 'bienlai')).j.ds;
const csdl = m => JSON.stringify(m.app.q("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all().map(({ name }) => m.app.q(`SELECT * FROM "${name}"`).all()));

let luong, ra; // luong phu that cua trang /toi trong mot hop vm
function tinhLai(b) {
  if (!luong) {
    const ctx = vm.createContext({ console, crypto: crypto.webcrypto, performance, structuredClone }); ctx.self = ctx;
    ctx.importScripts = (...l) => l.forEach(u => vm.runInContext(u.startsWith('/api/tinhlai?tep=') ? GOI[u.slice(17)] : doc(u), ctx, { filename: u }));
    ctx.postMessage = x => { ra = J(x); }; vm.runInContext(doc('dev/tinhlai-tho.js'), ctx, { filename: 'tinhlai-tho' }); luong = ctx;
  }
  luong.onmessage({ data: J(b) }); return ra;
}

test('cam kết trước khi chia, hạt chỉ mở sau ván; mỗi người một biên lai của mình, tính lại khớp', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), c = await m.nguoi('cuc_3'), ha = hatMoi(), hb = hatMoi();
  await a.vao(); await b.vao();
  const da = await a.xem(), van = da.cb.van, camKet = da.cb.camKet;
  assert.equal(da.pha, 'cho'); assert.equal((await b.xem()).cb.camKet, camKet, 'cả bàn thấy cùng cam kết');
  for (const sai of [{ hatKhach: 'Nguyen-Van-A' }, { hatKhach: 5 }, { camKet: 'x' }]) assert.equal((await gop(a, da, ha, sai)).st, 400);
  assert.equal((await gop(a, da, ha)).j.cb.hat, ha); assert.equal((await gop(a, da, hatMoi())).j.cb.hat, ha, 'giữ lần góp đầu');
  assert.equal((await gop(b, da, hb)).st, 200); assert.ok(!JSON.stringify(await a.xem()).includes(hb), 'chưa thấy hạt người khác');
  await m.chia();
  const P = m.phong()[0], hat = P.van.hat; assert.equal(P.van.id, van); assert.equal(bam(hat), camKet);
  // Dang choi: khong duong nao, khong bang nao co hat hay day so
  const luc = JSON.stringify([await a.xem(), await b.xem(), (await bl(a, van)).j, (await bl(b, van)).j, await ds(a), csdl(m)]);
  assert.ok(!luc.includes(hat), 'lộ hạt giữa ván'); assert.ok(!luc.includes(P.sau.hat), 'lộ hạt ván kế');
  const do1 = (await bl(a, van)).j; assert.equal(do1.congBang.trangThai, 'dang_choi'); assert.equal(do1.kq, null); assert.equal(do1.khop, true); assert.equal(do1.congBang.rut, undefined);
  assert.equal(do1.congBang.hatKhach, undefined); assert.ok(!JSON.stringify(do1).includes(hb));
  assert.notEqual((await a.xem()).cb.van, van); assert.equal((await a.xem()).cb.hat, undefined);
  await m.xong();
  const lat = await a.xem(), gheHat = P.van.ai.map((x, i) => [x.pid === a.uid ? ha : x.pid === b.uid ? hb : null, i]).filter(x => x[0]).map(x => x[0]).join('.');
  for (const [x, h] of [[a, ha], [b, hb]]) {
    const v = (await bl(x, van)).j, cb = v.congBang, dong = (await ds(x));
    assert.equal(dong.length, 1); assert.equal(dong[0].van, van); assert.equal(dong[0].trangThai, 'kiem_duoc'); assert.equal(dong[0].lai, v.lai);
    assert.equal(cb.trangThai, 'kiem_duoc'); assert.equal(cb.camKet, camKet); assert.equal(bam(cb.hat), camKet); assert.equal(cb.hatKhach, gheHat); assert.equal(cb.hatCuaBan, h); assert.equal(cb.thay, true);
    cb.rut.forEach(([n, so], i) => assert.equal(soThu(cb.hat, cb.hatKhach, i, n), so)); assert.equal(cb.rut.length, 51);
    assert.equal(v.khop, true); assert.equal(v.dong[0].so, -100); assert.deepEqual(v.kq.nguoi, P.van.ai.map(y => !!y.pid)); assert.equal(v.tra, !v.kq.nguoi[v.kq.win] ? 100 : v.kq.win === v.buoc[0].cuoc.ghe ? 190 : 0); assert.equal(v.lai, v.tra - 100);
    assert.deepEqual(v.kq.hands, lat.g.hands, 'chỉ những gì bàn đã lật'); assert.equal(v.kq.nuoc.length, P.van.buoc);
    assert.equal(T.doiChieu({ c: camKet, h }, { ...v, live: true }), 'khop');
    const chu = JSON.stringify([v, dong]); for (const ten of ['lan_1', 'binh_2', '"pid"', ...P.van.ai.filter(y => !y.pid).map(y => y.ten)]) assert.ok(!chu.includes(ten), ten);
    const r = tinhLai(v); assert.equal(r.tt, 'khop', JSON.stringify(r)); assert.equal(r.luatDoi, false);
    // Sua bien lai thi phai lo ra (toi trang: van khong co nuoc nao, khong co gi de bo)
    for (const sua of [y => { y.kq.win = (y.kq.win + 1) % 4; }, y => { y.tra += 1; }, ...(v.kq.nuoc.length ? [y => { y.kq.nuoc.pop(); }] : []), y => { y.congBang.rut[3][0] ^= 1; }, y => { y.buoc[0].cuoc.ghe = y.kq.nguoi.indexOf(false); }]) { const y = J(v); sua(y); assert.equal(tinhLai(y).tt, 'lech', sua.toString()); }
  }
  assert.equal((await bl(c, van)).st, 404, 'người ngoài không xem được'); assert.deepEqual(await ds(c), []);
  assert.equal((await m.khach()('GET', 'bienlai/mot?van=' + van)).st, 401);
  // Khieu nai: chi van cua minh
  const kn = x => x.c('POST', 'ht/gui', { loai: 'khieuNai', tieude: 'Xem lại ván này', noidung: 'Nhờ xem lại ván này giúp tôi.', van, uid: x.uid });
  assert.equal((await kn(a)).st, 200); assert.equal((await kn(c)).st, 404);
  assert.equal(m.app.q('SELECT COUNT(*) n FROM choi_van').get().n, 0, 'thống kê từ choi_van không đổi');
});

test('nhiều ván liền: mỗi ván một hạt, không góp hạt vẫn kiểm được, trường lạ trong lệnh không vào biên lai người khác', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), van = new Set(), hat = new Set();
  await a.vao(); await b.vao();
  for (let i = 0; i < 5; i++) {
    await m.chia();
    await m.chay(async () => { for (const x of [a, b]) { const d = await x.xem(); if (d.pha === 'choi' && d.choi && !d.g.done && d.g.turn === d.toi) {
      const la = require('../dev/phong-tienlen.js').tuDong(m.phong()[0].van.g, d.toi).la; assert.equal((await x.lenh(d, { la, viecla: 'NHAN-TIN' })).st, 200); } } return m.phong()[0].pha !== 'choi'; });
    const id = m.phong()[0].van.id, v = (await bl(b, id)).j; van.add(id); hat.add(v.congBang.hat);
    assert.equal(v.congBang.hatKhach, ''); assert.equal(v.congBang.thay, false); assert.ok(!JSON.stringify([v, await b.xem()]).includes('NHAN-TIN'));
    const r = tinhLai(v); assert.equal(r.tt, 'khop', JSON.stringify(r)); if (i) assert.notEqual(v.kq.truoc, null, 'người về nhất đi trước');
    await m.chay(() => m.phong()[0].pha === 'cho'); await a.san(); await b.san();
  }
  assert.equal(van.size, 5); assert.equal(hat.size, 5); assert.equal((await ds(a)).filter(x => x.trangThai === 'kiem_duoc').length, 5);
});

test('tắt máy giữa ván: biên lai ghi hoàn chip, không mở hạt; quá 30 ngày thì dọn', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'); await a.vao(); await m.chia();
  const { id: van, hat } = m.phong()[0].van; await m.tat();
  const n = await mo(t, m.dir), c = n.khach(); assert.equal((await c('POST', 'login', { name: 'lan_1', pass: 'mat-khau-thu-1' })).st, 200);
  const v = (await c('GET', 'bienlai/mot?van=' + van)).j;
  assert.equal(v.congBang.trangThai, 'hoan'); assert.equal(v.khop, true); assert.equal(v.lai, 0); assert.equal(v.dong.length, 2); assert.ok(!JSON.stringify([v, csdl(n)]).includes(hat));
  n.gio(31 * 864e5); n.app.phong.nhip();
  for (const b of ['pb_van', 'pb_van_ng']) assert.equal(n.app.q(`SELECT COUNT(*) n FROM ${b}`).get().n, 0);
});

test('xóa tài khoản thì phần riêng trong pb_van_ng mất theo; người cùng ván vẫn xem và kiểm được biên lai của mình', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), c = await m.nguoi('cuc_3'), con = x => m.app.q('SELECT COUNT(*) n FROM pb_van_ng WHERE pid = ?').get(x.uid).n;
  for (const x of [a, b, c]) await x.vao();
  await m.chia(); const van = m.phong()[0].van.id; await m.xong(); assert.deepEqual([a, b, c].map(con), [1, 1, 1]);
  await a.roi(); const r = await a.c('POST', 'xoataikhoan', { uid: a.uid, pass: MK }); assert.equal(r.st, 200, JSON.stringify(r.j)); assert.deepEqual([a, b, c].map(con), [0, 1, 1]);
  m.app.db.exec('PRAGMA foreign_keys = OFF'); m.app.q('DELETE FROM players WHERE id = ?').run(c.uid); assert.deepEqual([b, c].map(con), [1, 0]);
  const v = (await bl(b, van)).j; assert.equal(v.congBang.trangThai, 'kiem_duoc'); assert.equal(tinhLai(v).tt, 'khop');
});

test('trang: máy tự góp hạt một lần, lưu cam kết theo ván và tài khoản, xác nhận khi máy chủ giữ đúng hạt', async () => {
  const goi = [], cho = [], kho = new Map(), w = { console, crypto: crypto.webcrypto, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, performance, AbortSignal, addEventListener() {}, onLeave: null,
    localStorage: { getItem: k => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, v) }, document: { hidden: false, documentElement: { dataset: { api: '' } } }, taiKhoan: { nguoi: () => ({ id: 7 }), napViMay: async () => true }, choiMayChu: { co: () => true },
    fetch: (u, o) => new Promise(r => { goi.push([u, o.body && JSON.parse(o.body)]); cho.push(d => r({ ok: true, status: 200, json: async () => d })); }) };
  w.window = w; vm.runInNewContext(doc('dev/phong-web.js'), w);
  const doi = () => new Promise(r => setImmediate(r)), luu = () => JSON.parse(kho.get('ov_camket')), cb = { van: 'phong:v1', camKet: 'ck' }; let ve = 0;
  w.phongChung.mo('tienlen', () => { ve++; }, () => {}); const ve0 = ve;
  cho[0]({ phong: 'x', ver: 1, pha: 'cho', cb }); await doi();
  assert.equal(goi[1][0], '/api/phong/hat'); const h = goi[1][1].hatKhach; assert.match(h, /^[0-9a-f]{32}$/); assert.deepEqual(luu()['phong:v1:7'], { c: 'ck', h, x: 1 });
  cho[1]({ cb: { ...cb, hat: h } }); await doi(); await doi(); assert.deepEqual(luu()['phong:v1:7'], { c: 'ck', h }); assert.equal(goi.length, 2); assert.equal(ve, ve0 + 1, 'góp hạt không vẽ lại màn');
});

test('LIVE: không có bảng biên lai phòng chung', async t => {
  const m = await mo(t, undefined, create); assert.deepEqual(m.app.q("SELECT name FROM sqlite_master WHERE name LIKE 'pb_%'").all(), []);
});
