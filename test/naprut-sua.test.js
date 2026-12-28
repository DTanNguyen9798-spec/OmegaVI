// Hoi quy cac loi review nap gia lap: cong tay theo tien thuc, chuyen don vi du lieu cu, nguoi duyet thu hai, lenh het han, trang thai, trang quan tri.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), NR = require('../naprut.js');
const vm = require('node:vm'), doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r/g, '');
const ROOT = path.join(__dirname, '..'), MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID();
const BANK = 'Ngân hàng Hoa Gió (giả lập)';
async function mo(t, dev = true, them = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-')), app = (dev ? taoDev : create)({ dir, limits: { register: 1e5 }, live: { mucBan: {} }, ...them });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu, h: r.headers }; }; return { raw: p => g('GET', p), get: p => g('GET', 'api/' + p), post: (p, b) => g('POST', 'api/' + p, b), ck: () => ck, o }; };
  const nguoi = async (ten, tuoi = true) => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: blank() }); assert.equal(r.status, 200, r.chu);
    const id = r.j.user.id; if (tuoi && dev) await c.post('ch/tuoi', { du18: true });
    const dong = () => app.q('SELECT ver, w FROM players WHERE id = ?').get(id);
    return Object.assign(c, { id, ten, chip: () => JSON.parse(dong().w).chip, chuyen: (nd = ten, tien = 100, x = {}) => c.post('nr/chuyen', { uid: id, key: khoa(), tk: 1, tien, nd, ...x }),
      rut: (chip, x = {}) => c.post('nr/rut', { uid: id, ver: dong().ver, key: khoa(), chip, nh: 0, ...x }), huy: rut => c.post('nr/rut/huy', { uid: id, id: rut }), toi: async () => (await c.get('nr')).j });
  };
  const quan = async (ten = 'quan_ly', vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200); const lam = (p, b) => c.post('admin/nr/' + p, { reason: 'thử nghiệm', ...b }); return Object.assign(c, { lam, xem: async (s = '') => (await c.get('admin/nr' + s)).j, cau: x => lam('cau', { ...structuredClone(NR.CAU), ...x }) }); };
  // Tong so khop vi: so cai, so nguon, doi soat cua chinh tinh nang
  const khop = q => { const d = app.soCai.doiChieu(); assert.deepEqual([d.lech, d.dut, d.khongRo], [[], [], []]); return Promise.all([q.xem(), q.get('admin/qt/baocao')]).then(([x, b]) => { assert.equal(x.doiSoat.lech, 0); assert.deepEqual([b.j.tong.nguoi.lech, b.j.tong.nguoi.lechSo], [0, 0]); }); };
  return { app, khach, nguoi, quan, khop, dir, tat: () => app.close() };
}
const napLenh = async (p, tien, nh = BANK) => { const r = await p.post('nr/nap', { uid: p.id, key: khoa(), nh, tien }); assert.equal(r.status, 200, r.chu); return r.j; };
const tkId = (m, so) => m.app.q('SELECT id FROM nr_tk WHERE so = ?').get(so).id;
const lenhCua = async (p, id) => (await p.toi()).lenh.find(x => x.id === id);

const tienVe = async (m, p, l, tien, nd = l.ma) => { const r = await p.chuyen(nd, tien, { tk: tkId(m, l.nhSo) }); assert.equal(r.status, 200, r.chu); };
// Cong tay giao dich moi nhat cho nguoi p
const congTay = async (q, p) => { const g = (await q.xem()).gd[0]; if (!g.pid) await q.lam('gan', { gd: g.id, ten: p.ten }); return q.lam('cong', { gd: g.id, pid: p.id }); };
const nguong = { limits: { register: 1e5, canDuyet: 1e7 } };

test('cộng tay khi không khớp đúng: chip theo tiền thực đã về, hạn mức và VIP theo tiền thực (mọi lý do)', async t => {
  const m = await mo(t, true, nguong), p = await m.nguoi('nguoi_le'), g = await m.nguoi('nguoi_ho'), q = await m.quan();
  const moi = async () => { const a = await napLenh(p, 5000000); return lenhCua(p, a.id); };
  const thu = async (ten, lam, tien = 1500, chip = 1) => {
    const truoc = p.chip(); await lam(); const r = await congTay(q, p); assert.equal(r.status, 200, ten + ' ' + r.chu); assert.equal(p.chip() - truoc, chip, ten); assert.equal(m.app.q('SELECT tien FROM nr_xl ORDER BY gd DESC LIMIT 1').get().tien, tien, ten);
  };
  let l = await moi(); await thu('lenhSai', () => tienVe(m, p, l, 1500)); assert.equal((await lenhCua(p, l.id)).chip, 1, 'lịch sử lệnh hiện số thực đã cộng');
  await thu('lenhDung', () => tienVe(m, p, l, 1500));
  l = await moi(); await p.post('nr/nap/huy', { uid: p.id, id: l.id }); await thu('lenhHuy', () => tienVe(m, p, l, 1500));
  l = await moi(); m.app.q('DROP TRIGGER nr_lenh_upd').run(); m.app.q(`UPDATE nr_lenh SET het = 1 WHERE id = ${l.id}`).run(); await thu('lenhHet', () => tienVe(m, p, l, 1500));
  l = await moi(); await thu('lenhNguoi', () => tienVe(m, g, l, 1500));
  l = await moi(); await thu('maLenh', () => tienVe(m, p, l, 2500, l.ma + ' cam on'), 2500, 2);
  assert.equal((await p.toi()).tong, 10000);
  l = await moi(); const r = await p.chuyen(l.ma, 1, { tk: tkId(m, l.nhSo) }); assert.equal(r.status, 400, '1 đ chưa đổi được chip nào');
});

// May chu DEV cu (don vi xu): dung du lieu roi dat lai trang thai "chua doi". moi(q): chen du lieu; tra ve may chu mo lai
async function doiCu(t, chen) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-cu-')), opts = { dir, limits: { register: 1e5 }, live: { mucBan: {} } };
  const a1 = taoDev(opts); chen(a1.q.bind(a1)); a1.q('DELETE FROM nr_dv').run(); // bang co, dong dau chua ghi: tat may giua luc dang doi
  await a1.close();
  const a2 = taoDev(opts); t.after(async () => { await a2.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  return a2;
}
const cauCu = x => JSON.stringify({ tuDong: true, tiGia: 10000, tiGiaRut: 12500, toiThieu: 100, toiDa: 2000, muc: [100, 200, 500, 1000, 2000], rutMin: 10000, rutNgay: 500000, vip: { dong: 1000, bac: 5000, vang: 15000, kimcuong: 40000 }, ...x });
const napCu = (q, id, pid, xu) => { q(`INSERT INTO nr_gd(at, ma, nguon, gui, key, tk, den, tien, chip, nd, pid, dau) VALUES(0, 'GL-${id}', 'nganhang', ${pid}, 'k${id}', 1, 'x', ${xu}, ${xu * 100}, 'x', ${pid}, 'cho')`).run(); q(`INSERT INTO nr_xl VALUES(${id}, 0, 'x', 'cong', ${pid}, ${xu}, ${xu * 100}, 'cu')`).run(); };

test('chuyển đơn vị bị tắt máy giữa chừng (bảng nr_dv có, chưa có dòng): mở lại vẫn đổi, và chỉ đổi một lần', async t => {
  const a = await doiCu(t, q => napCu(q, 1, 1, 100));
  assert.equal(a.q('SELECT dv FROM nr_dv WHERE id = 1').get()?.dv, 'dong'); assert.equal(a.q('SELECT tien FROM nr_xl').get().tien, 1000000);
});

test('chuyển đơn vị giữ cài đặt quản trị, không nâng hạng VIP, đổi khuyến mãi nạp và tắt gói vượt trần', async t => {
  const a = await doiCu(t, q => {
    napCu(q, 1, 1, 1000); napCu(q, 2, 2, 999);
    q(`INSERT INTO nr_cau VALUES(1, '${cauCu({ tuDong: false, rutNgay: 123456, toiThieu: 500 })}')`).run();
    q(`INSERT INTO ch_cau VALUES(1, '${JSON.stringify([{ id: 'nho', ten: 'Nhỏ', gia: 99, chip: 10000, bat: true }, { id: 'lon', ten: 'Lớn', gia: 1999, chip: 240000, bat: true }])}')`).run();
    q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, phat, at) VALUES('cu', 100, 100000, 50000, '', '', 1, 'ca', 0, 1, 10, 1, 1000000, 0)").run();
  });
  const k = JSON.parse(a.q('SELECT json FROM nr_cau').get()?.json ?? '{}');
  assert.deepEqual([k.tuDong, k.rutNgay, k.rutMin, k.dongNap, k.toiThieu, k.toiDa], [false, 123456, 10000, 1000, 5000000, 10000000]);
  assert.deepEqual(k.vip, { dong: 10000000, bac: 50000000, vang: 150000000, kimcuong: 400000000 });
  const tong = pid => a.q(`SELECT tien FROM nr_xl WHERE pid = ${pid}`).get().tien;
  assert.ok(tong(1) >= k.vip.dong && tong(1) < k.vip.bac, '10 USD vẫn hạng Đồng'); assert.ok(tong(2) < k.vip.dong, '9,99 USD vẫn chưa có hạng');
  const goi = JSON.parse(a.q('SELECT json FROM ch_cau').get().json);
  assert.deepEqual(goi.map(g => [g.gia, g.bat]), [[10000000, true], [240000000, false]]);
  assert.deepEqual({ ...a.q('SELECT min, tran, phat FROM nr_km_ct').get() }, { min: 5000, tran: 10000, phat: 100000 });
  // Trang cua hang van luu duoc khi con goi vuot tran dang tat
  await setAdmin(a, 'chu_cua_hang', MK); a.q("UPDATE admins SET vai = 'chu' WHERE name = 'chu_cua_hang'").run();
  await new Promise(r => a.server.listen(0, '127.0.0.1', r)); const o = `http://127.0.0.1:${a.server.address().port}`;
  const goiApi = async (p, b, ck = '') => fetch(`${o}/api/${p}`, { method: b ? 'POST' : 'GET', headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: b && JSON.stringify(b) });
  const ck = (await goiApi('admin/login', { name: 'chu_cua_hang', pass: MK })).headers.getSetCookie().map(x => x.split(';')[0]).join('; ');
  const d = await (await goiApi('admin/ch', null, ck)).json(), r = await goiApi('admin/ch/goi', { goi: d.goi, cu: d.cuGoi, reason: 'thử nghiệm' }, ck);
  assert.equal(r.status, 200, await r.text());
});

test('ngưỡng người duyệt thứ hai: 25.000 chip (25 triệu đ) ở bản DEV', async t => {
  const m = await mo(t), q = await m.quan(), the = n => q.lam('the', { tien: 10000000, n, dongNap: 1000 });
  assert.equal((await the(2)).status, 200);
  const r = await the(1); assert.equal(r.status, 409, r.chu); assert.ok(r.j.choDuyet);
});

test('lệnh nạp hết hạn không chặn đổi tỉ giá', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_han'), q = await m.quan(), doi = async n => q.lam('cau', { ...(await q.xem()).cau, dongNap: n, dongRut: n, muc: [50, 100] });
  assert.equal((await doi(500)).status, 200); await napLenh(p, 50000);
  assert.equal((await doi(1000)).status, 400, 'lệnh còn hạn vẫn giữ giá');
  m.app.q('DROP TRIGGER nr_lenh_upd').run(); m.app.q('UPDATE nr_lenh SET het = 1').run();
  const r = await doi(1000); assert.equal(r.status, 200, r.chu);
});

test('tự cộng tắt: lệnh và giao dịch ghi đã nhận tiền, chờ xem tay', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_tat'), q = await m.quan();
  await q.lam('cau', { ...(await q.xem()).cau, tuDong: false });
  const a = await napLenh(p, 50000); await tienVe(m, p, await lenhCua(p, a.id), 50000);
  const d = await p.toi(); assert.equal(d.lenh[0].tt, 'nhan'); assert.match(d.lenh[0].ttTen, /nhận tiền.*xem tay/i); assert.match(d.gd[0].ttTen, /nhận tiền.*xem tay/i);
});

test('lọc số điện thoại không lách được bằng chuỗi giống mã lệnh', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_loc');
  assert.equal((await p.chuyen('NAP-AAAAAA 0912345678', 1000)).status, 400);
  const a = await napLenh(p, 50000); assert.equal((await p.chuyen(a.ma + ' 0912345678', 50000)).status, 400);
});

test('trang quản trị: tab nạp hiện lệnh đang chờ, tab rút mở được tài khoản, câu cảnh báo tỉ giá rút đúng chiều', () => {
  const c = vm.createContext({ Date, URLSearchParams, location: { pathname: '/qt-naprut.html' }, addEventListener() {}, setInterval() {}, document: { hidden: false, getElementById: () => null, querySelectorAll: () => [] }, fetch: () => new Promise(() => {}) });
  vm.runInContext(doc('vanhanh-chung.js') + '\n' + doc('qt-naprut.js'), c);
  vm.runInContext(`D = { quyen: { cs: true }, gd: [], rut: [], ttTen: {}, ttRut: {}, viTen: {}, lenh: [{ ma: 'NAP-CHOABC', at: 0, pid: 7, nguoi: 'nguoi_cho', tien: 50000, chip: 50, nhTen: 'NH', nhSo: 'GIA-000001', tt: 'cho' }] };
    xemPid = 7; chiTietDl = { id: 7, ten: 'tk_dang_xem', chip: 0, tong: 0, lenh: [], gd: [], rut: [] };`, c);
  assert.match(vm.runInContext('bangNap()', c), /NAP-CHOABC/);
  assert.match(vm.runInContext('bangRut()', c), /tk_dang_xem/);
  assert.match(doc('qt-naprut.js'), /Tăng đồng khi rút/); assert.doesNotMatch(doc('qt-naprut.js'), /Hạ đồng khi rút/);
});
