// Sua loi sau review nap gia lap (ca 28/12): han muc tren DB nang cap, chuyen them cung ma, VIP va cai dat cu, nguong he thong, danh sach lenh cho
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js');
const MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID(), NGAN = 'Ngân hàng Sao Biển (giả lập)', TRAN = { ngay: 20000000, thang: 100000000 };

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-'));
  const m = { app: null, o: '' };
  const bat = async () => { m.app = taoDev({ dir, limits: { register: 1e5 }, live: { mucBan: {} } }); await new Promise(r => m.app.server.listen(0, '127.0.0.1', r)); m.o = `http://127.0.0.1:${m.app.server.address().port}`; };
  await bat();
  t.after(async () => { await m.app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  m.lai = async () => { await m.app.close(); await bat(); };
  m.khach = () => {
    let ck = '';
    const g = async (kieu, p, b) => { const r = await fetch(`${m.o}/${p}`, { method: kieu, headers: { cookie: ck, origin: m.o, ...(kieu === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: kieu === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j; try { j = JSON.parse(chu); } catch { j = chu; } return { status: r.status, j }; };
    return { get: u => g('GET', 'api/' + u), post: (u, b) => g('POST', 'api/' + u, b) };
  };
  m.nguoi = async (ten, tuoi = true) => {
    const c = m.khach(), r = await c.post('register', { name: ten, pass: MK, w: blank() }); assert.equal(r.status, 200);
    const id = r.j.user.id; if (tuoi) await c.post('ch/tuoi', { du18: true });
    return Object.assign(c, { id, ten, chip: () => JSON.parse(m.app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip, toi: async () => (await c.get('nr')).j,
      lai: async () => { assert.equal((await c.post('login', { name: ten, pass: MK })).status, 200); },
      lenh: async tien => (await c.post('nr/nap', { uid: id, key: khoa(), ngan: NGAN, tien })).j.lenh,
      gui: (l, tien) => c.post('nr/chuyen', { uid: id, key: khoa(), tk: l.tk.id, tien, nd: l.ma }) });
  };
  m.quan = async (ten = 'quan_ly') => { await setAdmin(m.app, ten, MK); m.app.q("UPDATE admins SET vai = 'chu' WHERE name = ?").run(ten); const c = m.khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200);
    return Object.assign(c, { xem: async () => (await c.get('admin/nr')).j, lam: (p, b) => c.post('admin/nr/' + p, { reason: 'thử nghiệm', ...b }) }); };
  return m;
}
// ch_nguoi nhu DB nang cap: mac dinh cot con la so xu cu. daDoi: da co cot don (da quy doi)
function bangCu(app, daDoi) {
  app.db.exec(`DROP TABLE ch_nguoi; DROP TABLE IF EXISTS ch_co;
    CREATE TABLE ch_nguoi(pid INTEGER PRIMARY KEY, tuoi INTEGER, ngay INTEGER NOT NULL DEFAULT 2000, thang INTEGER NOT NULL DEFAULT 10000, cho_ngay INTEGER, cho_thang INTEGER, cho_luc INTEGER, khoa_den INTEGER NOT NULL DEFAULT 0, khoa_qt INTEGER NOT NULL DEFAULT 0${daDoi ? ', don INTEGER NOT NULL DEFAULT 1' : ''})`);
}

test('DB nâng cấp: người mới và người chưa có dòng nhận hạn mức mới, không phải 2.000 đ; dòng đã tạo sai được sửa, hạn mức tự chọn giữ nguyên', async t => {
  const m = await mo(t), a = await m.nguoi('da_tao_sai', false), b = await m.nguoi('tu_chon', false), c = await m.nguoi('chua_co_dong', false);
  bangCu(m.app, true);
  m.app.q('INSERT INTO ch_nguoi(pid) VALUES(?)').run(a.id); m.app.q('INSERT INTO ch_nguoi(pid, ngay, thang) VALUES(?, 500, 10000)').run(b.id);
  await m.lai(); await a.lai(); await b.lai(); await c.lai();
  assert.deepEqual((await a.toi()).han, TRAN, 'dòng tạo sai được sửa');
  assert.deepEqual((await b.toi()).han, { ngay: 500, thang: 10000 }, 'hạn mức tự chọn giữ nguyên');
  assert.deepEqual((await c.toi()).han, TRAN, 'người chưa có dòng');
  const d = await m.nguoi('nguoi_moi_sau'); assert.deepEqual((await d.toi()).han, TRAN);
});

test('chuyển thiếu rồi bù, hay chuyển đúng hai lần cùng mã: khoản thêm cộng được theo số tiền thật khi nhân viên xác nhận, mỗi giao dịch một lần', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_bu_tien'), q = await m.quan();
  const L = await p.lenh(100000);
  await p.gui(L, 10000); await p.gui(L, 90000); assert.equal(p.chip(), 0);
  const [bu, thieu] = (await q.xem()).gd;
  assert.equal((await q.lam('cong', { gd: thieu.id, pid: p.id })).status, 200);
  assert.equal((await q.lam('cong', { gd: bu.id, pid: p.id })).status, 409, 'chưa xác nhận thì không cộng');
  assert.equal((await q.xem()).gd.find(g => g.id === bu.id).daCong, true);
  assert.equal((await q.lam('cong', { gd: bu.id, pid: p.id, them: true })).status, 200);
  assert.equal(p.chip(), 100); assert.equal((await q.lam('cong', { gd: bu.id, pid: p.id, them: true })).status, 409, 'cùng giao dịch không cộng hai lần'); assert.equal(p.chip(), 100);
  assert.equal((await p.toi()).lenh[0].nhan, 100);
  const L2 = await p.lenh(50000); await p.gui(L2, 50000); await p.gui(L2, 50000); assert.equal(p.chip(), 150, 'tự cộng chỉ một lần');
  const thua = (await q.xem()).gd[0]; assert.equal(thua.vi, 'lenhDaCong');
  assert.equal((await q.lam('cong', { gd: thua.id, pid: p.id, them: true })).status, 200); assert.equal(p.chip(), 200);
});

test('nâng cấp từ xu: hạng VIP giữ nguyên, nạp cũ không lấp đầy hạn mức, ngưỡng VIP, mức rút và tên gói quản trị đặt được giữ', async t => {
  const m = await mo(t), a = await m.nguoi('vip_dong_cu'), b = await m.nguoi('chua_hang'), nay = () => Date.now() - 5000;
  const xl = (gd, pid, xu) => m.app.q("INSERT INTO nr_xl(gd, at, ai, kq, pid, tien, chip, lydo) VALUES(?, ?, '(cũ)', 'cong', ?, ?, ?, 'cũ')").run(gd, nay(), pid, xu, xu * 100);
  xl(900001, a.id, 1000); xl(900002, b.id, 999);
  assert.equal((await a.toi()).vip?.ma, 'dong', '10 USD cũ vẫn là Đồng'); assert.equal((await b.toi()).vip, null);
  assert.deepEqual((await a.toi()).daMua.ngay, 10000000, '1.000 xu = nửa trần ngày cũ 2.000 xu');
  assert.ok(await a.lenh(1000000), 'vẫn nạp tiếp được');
  const cau = { tuDong: true, tiGia: 10000, tiGiaRut: 12500, toiThieu: 100, toiDa: 2000, muc: [100], rutMin: 15000, rutNgay: 18000, vip: { dong: 2000, bac: 10000, vang: 30000, kimcuong: 80000 } };
  m.app.q('INSERT INTO nr_cau VALUES(1, ?)').run(JSON.stringify(cau));
  m.app.q('INSERT INTO ch_cau VALUES(1, ?)').run(JSON.stringify([{ id: 'vua', ten: 'Gói chủ đặt', gia: 199, chip: 21000, bat: true }]));
  const j = await a.toi(), ch = (await a.get('ch')).j;
  assert.deepEqual(j.hang.map(h => h.tu), [2000000, 10000000, 30000000, 80000000]);
  assert.deepEqual([j.muc.rutMin, j.muc.rutNgay], [15000, 18000]);
  assert.equal(ch.goi.find(g => g.id === 'vua').ten, 'Gói chủ đặt');
  // muc cu mac dinh: dung mac dinh moi, khong giu 10.000 va 500.000 chip
  m.app.q('UPDATE nr_cau SET json = ?').run(JSON.stringify({ ...cau, rutMin: 10000, rutNgay: 500000 }));
  const k = (await a.toi()).muc; assert.deepEqual([k.rutMin, k.rutNgay], [100, 20000]);
});

test('DEV: đường nạp có ngưỡng cả hệ thống 24 giờ bằng 5 lần mức một người (125.000 chip): quá thì không tự cộng, cộng tay cần người thứ hai; ngưỡng chung giữ nguyên', async t => {
  const m = await mo(t), q = await m.quan(), p = await m.nguoi('nguoi_he'), o = await m.nguoi('nguoi_he_hai');
  // 5 nguoi khac da tu vao vi tong 124.500 chip trong 24 gio
  for (let i = 0; i < 5; i++) m.app.q("INSERT INTO ch_don(at, pid, key, goi, ten, chip, gia, dau, dv) VALUES(?, ?, ?, 'x', 'x', 24900, 1, 'ok', 'dong')").run(Date.now(), 9000 + i, 'khoa' + i);
  const L = await p.lenh(100000); await p.gui(L, 100000); assert.equal(p.chip(), 100, 'còn dưới 125.000: tự cộng');
  const L2 = await o.lenh(500000); await o.gui(L2, 500000); assert.equal(o.chip(), 0, 'vượt 125.000 chip cả hệ thống: không tự cộng');
  const gd = (await q.xem()).gd[0]; assert.equal(gd.vi, 'lon');
  const r = await q.lam('cong', { gd: gd.id, pid: o.id }); assert.equal(r.status, 409); assert.ok(r.j.choDuyet, 'cộng tay cần người thứ hai');
  assert.equal((await q.get('admin/pt')).j.nguongHe.tong, 5e7, 'ngưỡng chung của quản trị không đổi');
});

test('trang quản trị có danh sách lệnh nạp đang chờ chuyển tiền', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_cho'), q = await m.quan(), L = await p.lenh(100000);
  let d = await q.xem(); assert.deepEqual(d.lenhCho.map(l => [l.ma, l.nguoi, l.tien, l.chip]), [[L.ma, 'nguoi_cho', 100000, 100]]); assert.equal(d.dem.lenh, 1);
  await p.gui(L, 100000); d = await q.xem(); assert.deepEqual(d.lenhCho, []);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'qt-naprut.js'), 'utf8'), /D\.lenhCho/);
});

// ===== Review 28/12, dot hai =====
const vm = require('node:vm'), NR = require('../naprut.js'), DK = require('../dkcuoc.js'), doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r/g, '');
const xlCu = (m, gd, pid, xu, chip = xu * 100, at = Date.now() - 5000) => m.app.q("INSERT INTO nr_xl(gd, at, ai, kq, pid, tien, chip, lydo) VALUES(?, ?, '(tự động)', 'cong', ?, ?, ?, 'cũ')").run(gd, at, pid, xu, chip);

test('A: nâng cấp từ xu, hạn mức tự đặt cùng tỉ lệ với phần đã dùng: đã dùng hết thì vẫn hết', async t => {
  const m = await mo(t), p = await m.nguoi('het_han_muc'); bangCu(m.app, false);
  m.app.q('INSERT INTO ch_nguoi(pid, tuoi, ngay, thang) VALUES(?, 1, 100, 500)').run(p.id); xlCu(m, 900001, p.id, 100);
  await m.lai(); await p.lai(); const j = await p.toi();
  assert.deepEqual([j.han, j.daMua.ngay], [{ ngay: 1000000, thang: 5000000 }, 1000000]);
  assert.equal((await p.post('nr/nap', { uid: p.id, key: khoa(), ngan: NGAN, tien: 10000 })).status, 400, 'hạn mức đã dùng hết không mở lại');
});

test('A: DB bản trước đã quy đổi lỏng gấp 10: mở lại thì hạ đúng một lần, không đụng trần, số lẻ và người tạo sau nâng cấp', async t => {
  const m = await mo(t), ds = []; for (const x of ['long_muoi', 'bang_tran', 'so_le', 'nguoi_sau']) ds.push(await m.nguoi(x, false));
  const [a, b, c, d] = ds; bangCu(m.app, true); m.app.db.exec("CREATE TABLE ch_co(ma TEXT PRIMARY KEY, at INTEGER NOT NULL); INSERT INTO ch_co VALUES('moc-dong', 0), ('han-macdinh', 0)"); // nhu ban truoc de lai: chua co han-xutran
  const dat = (p, ngay, thang, cho = null) => m.app.q('INSERT INTO ch_nguoi(pid, ngay, thang, cho_ngay, cho_thang, cho_luc) VALUES(?, ?, ?, ?, ?, ?)').run(p.id, ngay, thang, cho, cho && 100000000, cho && 1);
  dat(a, 10000000, 50000000, 20000000); dat(b, TRAN.ngay, TRAN.thang); dat(c, 1234567, 50000000); dat(d, 5000000, 50000000);
  m.app.q("UPDATE ch_co SET at = ? WHERE ma = 'moc-dong'").run(Date.now()); m.app.q('UPDATE players SET created = ? WHERE id = ?').run(Date.now() + 1000, d.id);
  const mong = [{ ngay: 1000000, thang: 5000000 }, TRAN, { ngay: 1234567, thang: 50000000 }, { ngay: 5000000, thang: 50000000 }];
  for (let i = 0; i < 2; i++) { await m.lai(); for (const [k, p] of ds.entries()) { await p.lai(); assert.deepEqual((await p.toi()).han, mong[k], `${p.ten} lần ${i}`); } }
  assert.equal((await a.get('ch')).j.cho, null, 'yêu cầu nâng theo số cũ bị bỏ');
});

test('B, D: mức nạp tối đa đã siết được giữ và quy đổi; ngưỡng VIP cũ cao nhất vẫn lưu lại được', async t => {
  const m = await mo(t), q = await m.quan(), vip = { dong: 1000, bac: 5000, vang: 15000, kimcuong: 1e8 };
  const dat = x => m.app.q('INSERT INTO nr_cau VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json').run(JSON.stringify({ tuDong: true, vip, ...x }));
  for (const [toiDa, dong, muc] of [[50, 500000, [50000, 100000, 200000, 500000]], [2, 20000, [20000]], [0.5, 10000000, NR.CAU.muc], [2000, 10000000, NR.CAU.muc]]) { dat({ toiDa }); const c = (await q.xem()).cau; assert.deepEqual([c.toiDa, c.muc], [dong, muc], String(toiDa)); }
  dat({ toiDa: 50 }); const d = await q.xem(); assert.equal(d.cau.vip.kimcuong, 1e11);
  assert.equal((await q.lam('cau', { ...d.cau, cu: d.cuCau })).status, 200, 'lưu lại y nguyên');
  assert.equal((await q.lam('cau', { ...d.cau, vip: { ...d.cau.vip, kimcuong: 1e11 + 1 } })).status, 400);
});

test('C: ngưỡng hệ thống 125.000 chip không tính giao dịch trước mốc nâng cấp; sau mốc thì tính', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_moc');
  m.app.q("UPDATE ch_co SET at = ? WHERE ma = 'moc-dong'").run(Date.now() - 60000); xlCu(m, 900001, 9001, 2000, 200000, Date.now() - 120000);
  m.app.q("INSERT INTO nr_the(ma, tien, chip, at, ai) VALUES('GIA-CU', 2000, 200000, ?, 'cu')").run(Date.now() - 120000);
  await m.lai(); await p.lai(); const L = await p.lenh(100000); await p.gui(L, 100000); assert.equal(p.chip(), 100, 'chip cũ không chặn cả hệ thống');
  m.app.q("INSERT INTO nr_the(ma, tien, chip, at, ai, dv) VALUES('GIA-MOI', 1, 125000, ?, 'x', 'dong')").run(Date.now());
  const L2 = await p.lenh(100000); await p.gui(L2, 100000); assert.equal(p.chip(), 100, 'thẻ tạo sau mốc vẫn tính');
});

test('E: cấu hình gói cũ thiếu mã nào thì gói đó tắt; chưa từng lưu cấu hình thì mọi gói bật', async t => {
  const m = await mo(t), p = await m.nguoi('goi_thieu'), ds = async () => (await p.get('ch')).j.goi.map(g => g.id);
  assert.equal((await ds()).length, 5);
  m.app.q('INSERT INTO ch_cau VALUES(1, ?)').run(JSON.stringify([{ id: 'nho', ten: 'Nhỏ', gia: 99, chip: 1, bat: true }, { id: 'vua', ten: 'Vừa', gia: 99, chip: 1, bat: false }]));
  assert.deepEqual(await ds(), ['nho']);
  m.app.q('UPDATE ch_cau SET json = ?').run(JSON.stringify([{ id: 'tet', ten: 'Tết', bat: false }])); assert.deepEqual(await ds(), []);
  m.app.q('UPDATE ch_cau SET json = ?').run(JSON.stringify([{ id: 'tet', ten: 'Tết', bat: true }])); assert.equal((await ds()).length, 5);
});

test('F: trần rút tuần, tháng đúng mặc định cũ thì hạ một lần; số chủ tự đặt giữ, kể cả đặt lại đúng số cũ sau đó', async t => {
  const m = await mo(t), q = await m.quan(); assert.deepEqual([DK.CAU.rutTuan, DK.CAU.rutThang], [80000, 200000]);
  const dat = x => m.app.q('UPDATE nr_dk_cau SET json = ?').run(JSON.stringify({ ...DK.CAU, ...x })), doi = () => { const k = JSON.parse(m.app.q('SELECT json FROM nr_dk_cau').get().json); return [k.rutTuan, k.rutThang]; }, bo = () => m.app.q("DELETE FROM nr_co WHERE ma = 'dk-tran'").run();
  dat({ rutTuan: 2000000, rutThang: 5000000 }); bo(); await m.lai(); assert.deepEqual(doi(), [80000, 200000]);
  dat({ rutTuan: 2000000, rutThang: 5000000 }); await m.lai(); assert.deepEqual(doi(), [2000000, 5000000], 'chỉ một lần');
  dat({ rutTuan: 300000, rutThang: 5000000 }); bo(); await m.lai(); assert.deepEqual(doi(), [300000, 200000]);
  m.app.q('INSERT INTO nr_cau VALUES(1, ?)').run(JSON.stringify({ ...NR.CAU, donvi: 'dong', rutMin: 100000, rutNgay: 1000000 })); dat({ rutTuan: 2000000, rutThang: 5000000 }); bo(); await m.lai();
  assert.deepEqual(doi(), [100000, 200000], 'không hạ dưới mức rút tối thiểu đang đặt'); assert.ok(q);
});

test('G: chip đã vào ví chủ lệnh thì lệnh hiện đã cộng, dù trước đó từ chối, hủy hay cộng cho người khác', async t => {
  const m = await mo(t), p = await m.nguoi('chu_lenh'), o = await m.nguoi('nguoi_khac'), q = await m.quan();
  const cuoi = async () => (await q.xem()).gd[0], xem = async L => { const l = (await p.toi()).lenh.find(x => x.id === L.id); return [l.tt, l.nhan, l.lydo]; }, cong = async x => { const g = await cuoi(); assert.equal((await q.lam('cong', { gd: g.id, pid: p.id, ...x })).status, 200); };
  const L1 = await p.lenh(100000); await p.gui(L1, 90000); await q.lam('tuchoi', { gd: (await cuoi()).id }); assert.deepEqual(await xem(L1), ['tuchoi', 0, 'thử nghiệm']); await p.gui(L1, 100000); await cong(); assert.deepEqual(await xem(L1), ['cong', 100, null]);
  const L2 = await p.lenh(100000); await p.post('nr/lenh/huy', { uid: p.id, id: L2.id }); assert.deepEqual(await xem(L2), ['huy', 0, null]); await p.gui(L2, 100000); await cong(); assert.deepEqual(await xem(L2), ['cong', 100, null]);
  const L3 = await p.lenh(100000); await p.gui(L3, 99000); const g = await cuoi(); await q.lam('gan', { gd: g.id, ten: 'nguoi_khac' }); await q.lam('cong', { gd: g.id, pid: o.id }); assert.deepEqual(await xem(L3), ['congKhac', 0, null]); await p.gui(L3, 100000); await cong({ them: true }); assert.deepEqual(await xem(L3), ['cong', 100, null]);
});

test('H: đọc danh sách lệnh dùng chỉ mục theo mã, số câu truy vấn không tăng theo số lệnh', async t => {
  const m = await mo(t), p = await m.nguoi('nhieu_lenh'), S = Object.getPrototypeOf(m.app.db.prepare('SELECT 1')), goc = S.all, goc1 = S.get; let n = 0;
  S.all = function (...a) { n++; return goc.apply(this, a); }; S.get = function (...a) { n++; return goc1.apply(this, a); }; t.after(() => { S.all = goc; S.get = goc1; });
  const dem = async () => { n = 0; const j = await p.toi(); return [n, j.lenh.length]; };
  const them = (tu, den) => { for (let i = tu; i < den; i++) { const ma = 'NAPYYY' + 'ABCDEFGHJK'[i / 10 | 0] + 'ABCDEFGHJK'[i % 10] + 'A'; m.app.q('INSERT INTO nr_lenh(at, pid, key, tk, tien, chip, ma, han) VALUES(?, ?, ?, 1, 10000, 10, ?, ?)').run(Date.now(), p.id, 'k' + i, ma, Date.now() + 1e7);
    m.app.q("INSERT INTO nr_gd(at, ma, nguon, gui, key, tk, den, tien, chip, nd, pid, dau, vi, dv) VALUES(?, ?, 'nganhang', ?, ?, 1, 'x', 1, 1, ?, ?, 'xem', 'saiTien', 'dong')").run(Date.now(), 'GLX' + i, p.id, 'g' + i, ' ' + ma.toLowerCase(), p.id); } };
  them(0, 1); await dem(); const [mot, l1] = await dem(); them(1, 50); const [nhieu, l50] = await dem(); assert.deepEqual([l1, l50], [1, 50]); assert.equal(nhieu, mot);
  assert.ok((await p.toi()).lenh.every(l => l.tt === 'xem'));
  const ke = m.app.q(`EXPLAIN QUERY PLAN SELECT 1 FROM nr_lenh l WHERE NOT EXISTS (SELECT 1 FROM nr_gd g WHERE ${NR.MA_SQL('g.nd')} = +l.ma)`).all().map(x => x.detail).join(); assert.match(ke, /nr_gd_ma/);
  assert.match(doc('naprut.js'), /MA_SQL\('g\.nd'\)\} = \+l\.ma/);
});

test('I: tìm lệnh chờ ra cả lệnh cũ hơn 200 lệnh mới nhất', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_dau'), q = await m.quan(), L = await p.lenh(100000);
  for (let i = 0; i < 200; i++) m.app.q('INSERT INTO nr_lenh(at, pid, key, tk, tien, chip, ma, han) VALUES(?, ?, ?, 1, 1000, 1, ?, ?)').run(Date.now(), 9000 + i, 'k' + i, 'NAPZ' + [...String(i).padStart(5, '0')].map(c => 'ABCDEFGHJK'[c]).join(''), Date.now() + 8e7);
  assert.equal((await q.xem()).lenhCho.length, 200); assert.deepEqual((await q.get('admin/nr?q=' + L.ma)).j.lenhCho.map(l => l.ma), [L.ma]);
});

test('J: tạo lệnh cùng khóa: giống hệt thì trả lệnh cũ, khác số tiền hay ngân hàng thì 409', async t => {
  const m = await mo(t), p = await m.nguoi('cung_khoa'), key = khoa(), nap = (tien, ngan = NGAN) => p.post('nr/nap', { uid: p.id, key, ngan, tien });
  const a = await nap(100000), b = await nap(100000); assert.deepEqual([b.status, b.j.trung, b.j.lenh.id], [200, true, a.j.lenh.id]);
  assert.equal((await nap(5000000)).status, 409); assert.equal((await nap(100000, 'Ngân hàng Núi Ngọc (giả lập)')).status, 409); assert.equal((await p.toi()).lenh.length, 1);
});

test('K: biểu mẫu khuyến mãi mới dùng số mặc định theo đơn vị mới', () => {
  const s = doc('qt-naprut.js'); assert.match(s, /x\.tran \?\? 1000,/); assert.match(s, /x\.min \?\? 100,/);
});

// Chay trang trong DOM gia: chi du de xem HTML va cac nut
const trang = (tep, tra, { tim = '', chon = () => [] } = {}) => {
  const o = {}, el = id => o[id] ??= { elements: {}, scrollIntoView() {}, querySelector: () => ({}) }, gui = []; let hen;
  const c = vm.createContext({ Date, URLSearchParams, crypto, confirm: () => true, setTimeout() {}, location: { pathname: '/', search: tim }, addEventListener() {}, setInterval: f => { hen = f; },
    document: { hidden: false, activeElement: null, getElementById: id => ['the', 'xmSo', 'xmMa', 'kmNap', 'kmDo', 'dk', 'rut', 'tuoi'].includes(id) ? null : el(id), querySelector: () => null, querySelectorAll: s => chon(s, o) },
    fetch: async (u, b) => { if (b.body) gui.push(u); return { ok: true, status: 200, json: async () => structuredClone(tra(u.replace('/api/', ''), b.body && JSON.parse(b.body))) }; } });
  vm.runInContext(doc('vanhanh-chung.js') + '\n' + doc(tep), c); return { o, el, gui, nhip: () => hen(), cho: () => new Promise(r => setTimeout(r, 10)) };
};
const trangCho = async lenh => { const h = trang('naprut-cho-web.js', u => u === 'nr' ? { uid: 1 } : { lenh }, { tim: '?id=' + lenh.id }); await h.cho(); return h.o.trang.innerHTML; };
const LENH = (tt, them = {}) => ({ id: 7, at: 1, ma: 'NAPABCDEF', tien: 1500000, chip: 1500, nhan: 0, han: 864e5, tk: { id: 1, ten: NGAN, so: 'GIA-000001' }, tt, ttTen: { cho: 'Chờ chuyển tiền', huy: 'Đã hủy', xem: 'Cần xem tay', het: 'Hết hạn', tuchoi: 'Từ chối' }[tt], lydo: null, ...them });

test('L: lịch sử tự cập nhật không đóng chi tiết đang mở', async () => {
  const D = { ten: 'a', uid: 1, ver: 1, chip: 5, tuoi: true, gd: [], rut: [], lenh: [LENH('cho'), LENH('huy', { id: 8, ma: 'NAPABCDEG' })], ngan: [NGAN], tk: [], nhan: [], hang: [], vip: null, daMua: { ngay: 0, thang: 0 }, han: TRAN, muc: { ...NR.CAU, ds: NR.CAU.muc, rutDa: 0 }, dk: { con: 0 }, km: null };
  let cu = null, ds = []; const h = trang('naprut-web.js', () => D, { chon: (s, o) => { if (s !== '#ds details') return []; if (o.ds?.innerHTML !== cu) { cu = o.ds?.innerHTML; ds = [...(cu ?? '').matchAll(/<details[^>]* data-lenh="(\d+)"/g)].map(x => ({ dataset: { lenh: x[1] }, open: false })); } return ds; } });
  await h.cho(); assert.deepEqual(ds.map(x => x.open), [false, false]); ds[1].open = true; D.chip = 6; D.lenh[0].ttTen = 'Cần xem tay'; const truoc = cu; h.nhip(); await h.cho();
  assert.notEqual(cu, truoc, 'lịch sử đã vẽ lại'); assert.deepEqual(ds.map(x => [x.dataset.lenh, x.open]), [['7', false], ['8', true]]);
});

test('M: nút mức nạp có CSS riêng thắng luật input chung, cao ít nhất 40px', () => {
  const s = doc('naprut.css'); assert.match(s, /body:not\(\.qt\) \.muc label>input\[type=radio\]\{[^}]*flex:none;width:18px;height:18px;min-height:0/);
  assert.ok(+/\.muc label\.tt\{[^}]*min-height:(\d+)px/.exec(s)[1] >= 40); assert.match(s, /\.muc\{display:grid;grid-template-columns:repeat\(auto-fill,minmax\(min\(100%,130px\),1fr\)\)/);
});

test('O: chỉ lệnh còn chờ mới hiện hướng dẫn chuyển; số tiền có dấu chấm phân nghìn, nút chép vẫn chép số trơn', async () => {
  const cho = await trangCho(LENH('cho')); assert.match(cho, /<b>1\.500\.000 đ<\/b>/); assert.match(cho, /data-chep="1500000"/); assert.match(cho, /nganhang\.html\?lenh=7/); assert.match(cho, /data-huy/);
  for (const tt of ['huy', 'xem', 'het', 'tuchoi']) { const s = await trangCho(LENH(tt, tt === 'tuchoi' ? { lydo: 'sai tiền' } : {})); assert.doesNotMatch(s, /data-chep|nganhang\.html|Ghi đúng|Nhận |Hết hạn lúc|data-huy/, tt); assert.match(s, /Đừng chuyển tiền vào lệnh này nữa/); assert.match(s, /naprut\.html/); if (tt === 'tuchoi') assert.match(s, /sai tiền/); }
});

const nganHang = async (trung, ttTen) => {
  const h = trang('nganhang-web.js', (u, b) => u === 'nr/nganhang' ? { ten: 'a', uid: 1, tk: [{ id: 1, ten: NGAN, so: 'GIA-000001' }], ds: [{ at: 1, ma: 'GL1', den: 'Ngân hàng Núi Ngọc (giả lập) GIA-000010', tien: 5000, dv: 'dong', nd: 'x', chieu: 'di' }] } : u === 'nr/lenh' ? { lenh: LENH('cho') } : { ma: 'GL1', trung, ttTen }, { tim: '?lenh=7' });
  const them = []; h.el('bao').append = (...a) => them.push(a.join(''));
  h.el('ck').elements = { tk: {}, tien: {}, nd: {} }; await h.cho(); const dien = h.o.bao.textContent, f = h.el('ck'); f.elements.tk.value = '1';
  await f.onsubmit({ preventDefault() {}, target: { elements: f.elements, querySelector: () => ({}) } }); return { dien, bao: h.o.bao.textContent, them: them.join(''), html: h.o.trang.innerHTML };
};
test('Q: app ngân hàng: máy chủ báo lệnh đã gửi từ trước thì nói rõ là không chuyển thêm', async () => {
  assert.equal((await nganHang(false)).bao, 'Đã chuyển (giả lập).'); assert.equal((await nganHang(true)).bao, 'Khoản này đã gửi từ trước, không chuyển thêm.');
  assert.equal((await nganHang(true, 'Từ chối')).them, ' Từ chối'); assert.equal((await nganHang(false, 'Từ chối')).them, '');
});

test('N: trang nạp, trang chờ, app ngân hàng: mọi đoạn chữ đều dịch hết ở mọi thứ tiếng', async () => {
  const D = { ten: 'a', uid: 1, ver: 1, chip: 5, tuoi: true, rut: [], lenh: [LENH('cho')], ngan: ['Sao Biển', 'Trăng Vịnh', 'Mây Xanh', 'Núi Ngọc'].map(x => `Ngân hàng ${x} (giả lập)`), tk: [], nhan: [], hang: [], vip: null, daMua: { ngay: 0, thang: 0 }, han: TRAN, muc: { ...NR.CAU, ds: NR.CAU.muc, rutDa: 0 }, dk: { con: 0 }, km: null,
    gd: [{ id: 1, at: 1, ma: 'GL1', nguon: 'nganhang', tien: 5000, dv: 'dong', chip: 5, tt: 'xem', ttTen: 'Cần xem tay', den: 'Ngân hàng Mây Xanh (giả lập) GIA-000007', nd: 'x', lenh: null, vi: NR.VI.ten }, { id: 2, at: 1, ma: 'GL2', nguon: 'nganhang', tien: 5000, dv: 'dong', chip: 5, tt: 'xem', ttTen: 'Cần xem tay', den: 'x', nd: 'x', lenh: 'NAPABCDEF', vi: NR.VI.saiTien }] };
  const h = trang('naprut-web.js', () => D); await h.cho(); const nh = await nganHang(true);
  const html = [h.o.trang.innerHTML, h.o.ds.innerHTML, nh.html, doc('naprut-cho.html').split('<main>')[1].split('<script')[0]]; for (const tt of ['cho', 'huy', 'xem', 'het', 'tuchoi']) html.push(await trangCho(LENH(tt)));
  const chu = [...new Set([nh.dien, nh.bao, 'Đã chuyển (giả lập).', ...html.flatMap(s => s.replace(/<(\w+)[^>]* data-goc>[^<]*<\/\1>/g, '<i></i>').split(/<[^>]*>/).map(x => x.trim())).filter(Boolean)])]; assert.ok(chu.length > 40, String(chu.length));
  const vh = doc('vanhanh-dich.js'), nap = m => { const c = vm.createContext({ localStorage: { getItem: () => m }, window: {} }); vm.runInContext(doc('g/en.js') + '\n' + vh.slice(0, vh.indexOf('if (NGU ===')) + ';this.enDich = enDich; this.ngu = NGU;', c); if (m !== 'en') vm.runInContext(doc(`g/ngu${m}.js`), c); assert.equal(c.ngu, m); return c; };
  for (const m of ['en', 'zhcn', 'zhtw', 'ja', 'ko', 'th', 'ru', 'km', 'lo']) { const c = nap(m); assert.deepEqual(chu.filter(s => /[đơưăạ-ỹ]/i.test(c.enDich(s))).map(s => [s, c.enDich(s)]), [], m); }
  const en = nap('en').enDich; assert.equal(en('Lệnh nạp'), 'Deposit order'); assert.equal(en('Nhận 1.500 chip khi tiền về đúng số tiền, đúng mã và đúng tài khoản.'), 'You get 1,500 chips once the money arrives with the right amount, code and account.');
});

test('rút đơn vị cũ quy 1/25 vào trần tuần, tháng: rút lớn trước nâng cấp không chặn hết kỳ', async t => {
  const m = await mo(t), p = await m.nguoi('rut_cu'), dk = async () => (await p.get('nr')).j.dk;
  await dk();
  const cot = m.app.q("SELECT name, type, \"notnull\" nn, dflt_value d, pk FROM pragma_table_info('nr_rut')").all();
  const gia = { pid: m.app.q("SELECT id FROM players WHERE name = 'rut_cu'").get().id, at: Date.now(), chip: 400000, dv: 'xu' };
  const can = cot.filter(c => !c.pk && (c.name in gia || (c.nn && c.d === null)));
  m.app.q(`INSERT INTO nr_rut(${can.map(c => c.name)}) VALUES(${can.map(() => '?')})`).run(...can.map(c => gia[c.name] ?? (c.type === 'TEXT' ? 'x' : 1)));
  assert.equal((await dk()).daThang, 16000);
  m.app.q('UPDATE nr_dk_cau SET json = ?').run(JSON.stringify({ ...DK.CAU, rutThang: 500000 }));
  assert.equal((await dk()).daThang, 400000, 'trần Chủ tự đặt thì đếm đủ');
});
