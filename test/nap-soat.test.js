// Doi chieu loi ban lam song song da sua (28/12): cong tay theo tien thuc, chuyen don vi dut giua chung, cai dat va khuyen mai cu, nguong nguoi thu hai, tu cong tat, loc day so, trang quan tri
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), vm = require('node:vm');
const { setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), NR = require('../naprut.js');
const MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID(), NGAN = 'Ngân hàng Sao Biển (giả lập)', doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r/g, '');

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nst-')), m = { app: null, o: '' };
  const bat = async () => { m.app = taoDev({ dir, limits: { register: 1e5 }, live: { mucBan: {} } }); await new Promise(r => m.app.server.listen(0, '127.0.0.1', r)); m.o = `http://127.0.0.1:${m.app.server.address().port}`; };
  await bat(); t.after(async () => { await m.app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  m.lai = async () => { await m.app.close(); await bat(); };
  const khach = () => {
    let ck = ''; const g = async (kieu, p, b) => { const r = await fetch(`${m.o}/api/${p}`, { method: kieu, headers: { cookie: ck, origin: m.o, ...(b && { 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }), s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { status: r.status, j: await r.json() }; };
    return { get: u => g('GET', u), post: (u, b) => g('POST', u, b) };
  };
  m.nguoi = async ten => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: blank() }), id = r.j.user.id; await c.post('ch/tuoi', { du18: true });
    return Object.assign(c, { id, ten, chip: () => JSON.parse(m.app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip, toi: async () => (await c.get('nr')).j, lai: () => c.post('login', { name: ten, pass: MK }),
      lenh: async tien => (await c.post('nr/nap', { uid: id, key: khoa(), ngan: NGAN, tien })).j.lenh, gui: (l, tien, them = {}) => c.post('nr/chuyen', { uid: id, key: khoa(), tk: l.tk.id, tien, nd: l.ma, ...them }) });
  };
  m.quan = async (ten = 'quan_ly') => { await setAdmin(m.app, ten, MK); m.app.q("UPDATE admins SET vai = 'chu' WHERE name = ?").run(ten); const c = khach(); await c.post('admin/login', { name: ten, pass: MK });
    return Object.assign(c, { xem: async () => (await c.get('admin/nr')).j, lam: (p, b) => c.post('admin/nr/' + p, { reason: 'thử nghiệm', ...b }) }); };
  return m;
}
const LUU = 'INSERT INTO nr_cau VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json';
const cauCu = x => JSON.stringify({ tuDong: true, tiGia: 10000, tiGiaRut: 12500, toiThieu: 100, toiDa: 2000, muc: [100, 200, 500, 1000, 2000], rutMin: 10000, rutNgay: 500000, vip: { dong: 1000, bac: 5000, vang: 15000, kimcuong: 40000 }, ...x });

test('cộng tay khi không khớp đủ: chip, hạn mức và VIP theo tiền thực đã về, không theo số tiền của lệnh, ở mọi lý do', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_le'), g = await m.nguoi('nguoi_ho'), q = await m.quan(); let tong = 0;
  const thu = async (vi, lam, tien, chip) => {
    const truoc = p.chip(), r = await lam(); assert.equal(r.status, 200, vi); const gd = (await q.xem()).gd[0]; assert.equal(gd.vi, vi);
    if (gd.pid !== p.id) await q.lam('gan', { gd: gd.id, ten: p.ten });
    const c = await q.lam('cong', { gd: gd.id, pid: p.id, ...(vi === 'lenhDaCong' && { them: true }) }); assert.equal(c.status, 200, vi + JSON.stringify(c.j)); tong += tien;
    assert.equal(p.chip() - truoc, chip, vi); const j = await p.toi(); assert.deepEqual([j.tong, j.daMua.ngay], [tong, tong], vi);
  };
  const huy = l => p.post('nr/lenh/huy', { uid: p.id, id: l.id }), het = l => { m.app.db.exec(`DROP TRIGGER nr_lenh_upd; UPDATE nr_lenh SET han = 1 WHERE id = ${l.id}`); };
  let l = await p.lenh(5000000); await thu('saiTien', () => p.gui(l, 1500), 1500, 1); await thu('lenhDaCong', () => p.gui(l, 2500), 2500, 2);
  l = await p.lenh(5000000); await huy(l); await thu('lenhHuy', () => p.gui(l, 1500), 1500, 1);
  l = await p.lenh(5000000); het(l); await thu('lenhHet', () => p.gui(l, 1500), 1500, 1);
  l = await p.lenh(5000000); await thu('nguoiKhac', () => g.gui(l, 1500), 1500, 1);
  l = await p.lenh(5000000); await thu('saiTk', () => p.gui(l, 1500, { tk: l.tk.id + 3 }), 1500, 1);
  l = await p.lenh(5000000); await thu('ten', () => p.gui(l, 2500, { nd: l.ma + ' cam on' }), 2500, 2);
  assert.equal((await p.gui(l, 1)).status, 400, '1 đ chưa đổi được chip nào');
});

test('chuyển đơn vị đứt giữa chừng (mới một bảng có cột dv): mở lại thì làm nốt, số cũ không thành đồng, mở thêm lần nữa không đổi gì', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_dut');
  m.app.q("INSERT INTO nr_gd(id, at, ma, nguon, gui, tk, den, tien, chip, nd, pid, dau, dv) VALUES(900001, 5, 'GL-CU', 'nganhang', ?, 1, 'x', 1000, 100000, 'x', ?, 'cho', 'xu')").run(p.id, p.id);
  m.app.q("INSERT INTO nr_xl(gd, at, ai, kq, pid, tien, chip, lydo, dv) VALUES(900001, 5, 'x', 'cong', ?, 1000, 100000, 'cũ', 'xu')").run(p.id);
  for (const b of ['nr_xl', 'nr_rut', 'nr_the']) m.app.db.exec(`ALTER TABLE ${b} DROP COLUMN dv`);
  const chup = () => JSON.stringify(['nr_gd', 'nr_xl', 'ch_nguoi'].map(b => m.app.q(`SELECT * FROM ${b}`).all())); let truoc = null;
  for (let i = 0; i < 2; i++) {
    await m.lai(); await p.lai(); const j = await p.toi(), g = j.gd.find(x => x.id === 900001); assert.deepEqual([g.tien, g.dv, j.vip?.ma, j.tong], [1000, 'xu', 'dong', 1000000]);
    if (truoc) assert.equal(chup(), truoc); truoc = chup();
  }
});

test('nâng cấp từ xu: mức nạp tối thiểu quản trị đã đổi được giữ và quy đổi, mức gợi ý nằm trong khoảng; mặc định cũ dùng mặc định mới', async t => {
  const m = await mo(t), q = await m.quan(), dat = x => m.app.q(LUU).run(cauCu(x)), xem = async () => { const d = await q.xem(); assert.equal((await q.lam('cau', { ...d.cau, cu: d.cuCau })).status, 200, 'lưu lại y nguyên'); return [d.cau.toiThieu, d.cau.toiDa, d.cau.muc]; };
  dat({ toiThieu: 500 }); assert.deepEqual(await xem(), [5000000, 10000000, [5000000]]);
  dat({ toiThieu: 60, toiDa: 90 }); assert.deepEqual(await xem(), [600000, 900000, [900000]]);
  dat({}); assert.deepEqual(await xem(), [NR.CAU.toiThieu, NR.CAU.toiDa, NR.CAU.muc]);
});

// DB nang cap: mac dinh cot han muc con la so xu cu (cuahang.js). Bo co km-dong de lan mo sau doi khuyen mai
const nhuCu = (m, moc) => m.app.db.exec(`DROP TABLE ch_nguoi; CREATE TABLE ch_nguoi(pid INTEGER PRIMARY KEY, tuoi INTEGER, ngay INTEGER NOT NULL DEFAULT 2000, thang INTEGER NOT NULL DEFAULT 10000, cho_ngay INTEGER, cho_thang INTEGER, cho_luc INTEGER, khoa_den INTEGER NOT NULL DEFAULT 0, khoa_qt INTEGER NOT NULL DEFAULT 0, don INTEGER NOT NULL DEFAULT 1);
  DELETE FROM nr_co WHERE ma = 'km-dong'; UPDATE ch_co SET at = ${moc} WHERE ma = 'moc-dong'`);
const themKm = (m, at, tran = 100000, min = 50000) => Number(m.app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, phat, at) VALUES('khuyến mãi', 100, ?, ?, '', '', 1, 'ca', 0, 1, 10, 1, ?, ?)").run(tran, min, tran * 10, at).lastInsertRowid);
const soKm = (m, id) => { const x = m.app.q('SELECT min, tran FROM nr_km_ct WHERE id = ?').get(id); return [x.min, x.tran]; };

test('đổi khuyến mãi cũ: DB tạo mới bằng đồng không đổi gì dù mốc ghi muộn; DB nâng cấp ghi mốc muộn lấy dấu vết đồng sớm nhất; đã có cờ thì không đổi lại', async t => {
  const m = await mo(t), id = themKm(m, 5), co = () => !!m.app.q("SELECT 1 FROM nr_co WHERE ma = 'km-dong'").get();
  m.app.q("DELETE FROM nr_co WHERE ma = 'km-dong'").run(); await m.lai(); assert.deepEqual([soKm(m, id), co()], [[50000, 100000], true], 'DB tạo mới bằng đồng');
  const dauVet = { the: at => m.app.q("INSERT INTO nr_the(ma, tien, chip, at, ai, dv) VALUES('GIA-X', 50000, 50, ?, 'x', 'dong')").run(at), lenh: at => m.app.q("INSERT INTO nr_lenh(at, pid, key, tk, tien, chip, ma, han) VALUES(?, 1, 'k', 1, 50000, 50, 'NAPABCDEF', 1)").run(at), cau: at => m.app.q("INSERT INTO audit(at, admin, action, detail) VALUES(?, 'x', 'Đổi cấu hình nạp, rút, VIP (giả lập)', 'dongNap: 1000 → 1200')").run(at), donvi: at => m.app.q("INSERT INTO audit(at, admin, action, detail) VALUES(?, 'x', 'Đổi cấu hình nạp, rút, VIP (giả lập)', 'donvi: undefined → \"dong\"; rutMin: 100 → 200')").run(at) };
  for (const [i, [ten, f]] of Object.entries(dauVet).entries()) {
    const at = 3000 - i * 1000, a = themKm(m, at - 10), b = themKm(m, at + 10); nhuCu(m, 1e6); f(at); m.app.q('UPDATE nr_km_ct SET at = 1e9 WHERE id NOT IN (?, ?)').run(a, b);
    await m.lai(); assert.deepEqual([soKm(m, a), soKm(m, b)], [[5000, 10000], [50000, 100000]], ten);
  }
  const c = themKm(m, 1); await m.lai(); assert.deepEqual(soKm(m, c), [50000, 100000], 'cờ đã ghi thì không đổi nữa');
});

test('đổi khuyến mãi cũ khi cấu hình đã lưu bằng đồng: lấy tỉ giá cũ sau cùng trong nhật ký trước mốc, không có thì 10.000', async t => {
  const m = await mo(t), nk = (at, detail) => m.app.q("INSERT INTO audit(at, admin, action, detail) VALUES(?, 'x', 'Đổi cấu hình nạp, rút, VIP (giả lập)', ?)").run(at, detail), a = themKm(m, 5);
  m.app.q(LUU).run(JSON.stringify({ ...NR.CAU, donvi: 'dong' })); nhuCu(m, 1000); nk(10, 'tiGiaRut: 12500 → 300000'); await m.lai(); assert.deepEqual(soKm(m, a), [5000, 10000], 'chỉ có tiGiaRut: 10.000');
  const b = themKm(m, 5, 1000000, 500000); m.app.q('UPDATE nr_km_ct SET at = 1e9 WHERE id = ?').run(a);
  nhuCu(m, 1000); nk(20, 'tuDong: true → false; tiGia: 10000 → 50000'); nk(30, 'tiGia: 50000 → 100000; tiGiaRut: 300000 → 400000'); nk(40, 'rutMin: 1 → 2'); await m.lai(); assert.deepEqual(soKm(m, b), [5000, 10000]);
});

test('nâng cấp từ xu: khuyến mãi nạp cũ đổi mức tối thiểu, trần thưởng, số đã duyệt phát theo tỉ lệ nạp mới, một lần; cái tạo sau và số đã sửa sau nâng cấp giữ nguyên', async t => {
  const m = await mo(t), q = await m.quan(), moc = m.app.q("SELECT at FROM ch_co WHERE ma = 'moc-dong'").get().at;
  const them = (ten, at) => Number(m.app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, phat, at) VALUES(?, 100, 100000, 50000, '', '', 1, 'ca', 0, 1, 10, 1, 1000000, ?)").run(ten, at).lastInsertRowid);
  const a = them('khuyến mãi cũ', 5), b = them('moi', moc + 1), c = them('da sua', 5); nhuCu(m, moc);
  m.app.q("INSERT INTO audit(at, admin, action, detail) VALUES(?, 'x', 'Sửa khuyến mãi nạp', ?)").run(moc + 1, `#${c} da sua: tran: 700 → 100000`);
  m.app.q(LUU).run(cauCu());
  const so = id => { const x = m.app.q('SELECT min, tran, phat FROM nr_km_ct WHERE id = ?').get(id); return [x.min, x.tran, x.phat]; };
  for (let i = 0; i < 2; i++) { await m.lai(); assert.deepEqual([so(a), so(b), so(c)], [[5000, 10000, 100000], [50000, 100000, 1000000], [5000, 100000, 1000000]], `lần ${i}`); }
  // Nang tran sau do van bi dem la phat them
  const ct = m.app.q('SELECT * FROM nr_km_ct WHERE id = ?').get(a); await q.post('admin/login', { name: 'quan_ly', pass: MK });
  const r = await q.lam('km', { ...ct, don: false, bat: true, tran: 11000 }); assert.equal(r.status, 200, JSON.stringify(r.j)); assert.equal(r.j.them, 10000);
});

test('ngưỡng người duyệt thứ hai ở DEV mặc định: 25.000 chip thẻ trong 24 giờ', async t => {
  const m = await mo(t), q = await m.quan(), the = n => q.lam('the', { tien: 10000000, n, dongNap: 1000 });
  assert.equal((await the(2)).status, 200); const r = await the(1); assert.equal(r.status, 409); assert.ok(r.j.choDuyet);
});

test('tự cộng tắt: tiền về đúng lệnh thì lệnh thành cần xem tay, giao dịch chờ cộng chip, không còn báo chờ chuyển tiền; cộng tay đủ chip', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_tat'), q = await m.quan(); assert.equal((await q.lam('cau', { ...(await q.xem()).cau, tuDong: false })).status, 200);
  const l = await p.lenh(50000); await p.gui(l, 50000); const j = await p.toi(), d = await q.xem();
  assert.deepEqual([j.lenh[0].tt, j.lenh[0].ttTen, j.gd[0].ttTen, p.chip()], ['xem', 'Cần xem tay', 'Chờ cộng chip', 0]); assert.deepEqual([d.lenhCho.length, d.dem.cho], [0, 1]);
  assert.equal((await q.lam('cong', { gd: d.gd[0].id, pid: p.id })).status, 200); assert.equal(p.chip(), 50); assert.equal((await p.toi()).lenh[0].tt, 'cong');
});

test('lọc dãy số: không lách được bằng chuỗi giống mã lệnh hay bằng mã lệnh thật kèm số điện thoại', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_loc'), l = await p.lenh(50000);
  for (const nd of ['NAPAAAAAA 0912345678', 'NAP-AAAAAA 0912345678', `${l.ma} 0912345678`, `0912 345 678 ${l.ma}`]) assert.equal((await p.gui(l, 50000, { nd })).status, 400, nd);
  assert.equal((await p.gui(l, 50000)).status, 200); assert.equal(p.chip(), 50);
});

test('trang quản trị: tab nạp hiện lệnh đang chờ; tra cứu người chơi có ở cả tab nạp và tab rút; câu tự cộng, câu tỉ giá rút đúng luật', async () => {
  const o = {}, el = id => o[id] ??= {}, D = { quyen: { cs: true, chu: true }, thayKm: false, dem: { lenh: 1, cho: 0, xem: 0, rut: 0 }, doiSoat: {}, gd: [], rut: [], tk: [], hang: [], vip: [], nv: [], the: null, tran: { ngay: 1 }, cau: { ...NR.CAU }, dk: { he: {} }, dkLoai: {}, ttTen: {}, ttRut: {}, viTen: {}, lenhCho: [{ ma: 'NAPCHOABC', at: 0, han: 0, pid: 7, nguoi: 'nguoi_cho', tien: 50000, chip: 50, den: 'NH GIA-000001' }] };
  const c = vm.createContext({ Date, URLSearchParams, location: { pathname: '/qt-naprut.html' }, addEventListener() {}, setInterval() {}, document: { hidden: false, getElementById: el, querySelectorAll: () => [] }, fetch: async () => ({ ok: true, status: 200, json: async () => D }) });
  vm.runInContext(doc('vanhanh-chung.js') + '\n' + doc('qt-naprut.js'), c); await new Promise(r => setTimeout(r, 10));
  const ve = tab => { vm.runInContext(`tab = '${tab}'; ve()`, c); return o.trang.innerHTML; };
  assert.match(ve('nap'), /NAPCHOABC/); assert.match(ve('nap'), /id="tra"/); assert.match(ve('rut'), /id="tra"/);
  assert.match(ve('cai'), /Tự cộng khi khớp mã lệnh, số tiền và tài khoản nhận/); assert.match(ve('cai'), /Tăng đồng khi rút/); assert.doesNotMatch(ve('vip'), /id="tra"/);
});
