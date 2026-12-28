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
