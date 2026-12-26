// Su kien le (lehoi.js, chi DEV): ngay am lich tung nam, mac dinh tat, phan quyen, tai hinh, LIVE khong co gi
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js');
const { amSangDuong, khoang, LE } = require('../lehoi-lich.js'), { TRANG, G, MAYCHU } = require('../tep-live.js');
const MK = 'mat-khau-thu-1';

test('Tết Nguyên Đán và Trung Thu theo âm lịch Việt Nam đúng từng năm', () => {
  // 2007, 2030: lich Viet Nam lech lich Trung Quoc mot ngay; 1985 lech ca thang
  const tet = { 1985: '1985-01-21', 2007: '2007-02-17', 2020: '2020-01-25', 2023: '2023-01-22', 2024: '2024-02-10', 2025: '2025-01-29', 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13', 2030: '2030-02-02', 2033: '2033-01-31' };
  const thu = { 2020: '2020-10-01', 2023: '2023-09-29', 2024: '2024-09-17', 2025: '2025-10-06', 2026: '2026-09-25', 2027: '2027-09-15', 2028: '2028-10-03', 2029: '2029-09-22', 2030: '2030-09-12' };
  for (const [y, d] of Object.entries(tet)) assert.equal(amSangDuong(1, 1, +y), d, `Tết ${y}`);
  for (const [y, d] of Object.entries(thu)) assert.equal(amSangDuong(15, 8, +y), d, `Trung Thu ${y}`);
});

test('khoảng hiện: đang chạy hoặc sắp tới, qua năm mới, ngày riêng hết hạn thì tự tính lại', () => {
  assert.equal(Object.keys(LE).length, 7);
  assert.deepEqual(khoang('tettay', '2026-12-28'), { ngay: '2027-01-01', tu: '2026-12-27', den: '2027-01-04', rieng: false });
  assert.equal(khoang('tettay', '2027-01-04').ngay, '2027-01-01');
  assert.equal(khoang('tettay', '2027-01-05').ngay, '2028-01-01');
  assert.equal(khoang('noel', '2026-12-26').den, '2026-12-26');
  assert.equal(khoang('tetta', '2026-03-01').ngay, '2027-02-06');
  const rieng = { tu: '2027-03-01', den: '2027-03-03' };
  assert.deepEqual(khoang('l29', '2027-02-01', rieng), { tu: rieng.tu, den: rieng.den, rieng: true });
  assert.equal(khoang('l29', '2027-03-04', rieng).ngay, '2027-09-02');
});

async function mo(t, tao) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'le-')), app = tao({ dir, limits: { register: 1000, login: 1000, loginIp: 1000, loginName: 1000 } });
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const g = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(g + p, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]).filter(x => !x.endsWith('=')); if (s.length) ck = s.join('; '); const text = await r.text(); let j; try { j = JSON.parse(text); } catch {} return { st: r.status, j, text, h: r.headers }; }; };
  const quan = async (ten, vai) => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const c = khach(); assert.equal((await c('POST', '/api/admin/login', { name: ten, pass: MK })).st, 200); return c; };
  return { app, khach, quan };
}
const png = (r, c, them = 0) => { const b = Buffer.alloc(64 + them); b.writeUInt32BE(0x89504e47, 0); b.write('\r\n\x1a\n', 4, 'latin1'); b.write('IHDR', 12); b.writeUInt32BE(r, 16); b.writeUInt32BE(c, 20); return b; };

test('mặc định tắt; chỉ Chủ sửa; bật thì người chơi thấy; không đụng chip; ghi nhật ký', async t => {
  const { app, khach, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), ql = await quan('qly', 'quanly'), k = khach();
  const ds = (await chu('GET', '/api/admin/lh')).j.ds;
  assert.equal(ds.length, 7); assert.ok(ds.every(x => !x.bat && !x.dangHien));
  assert.deepEqual((await k('GET', '/api/lh')).j, { ds: [], qc: [] });
  for (const [m, p] of [['GET', '/api/admin/lh'], ['POST', '/api/admin/lh'], ['POST', '/api/admin/lh/hinh']]) { assert.equal((await ql(m, p, m === 'POST' ? {} : undefined)).st, 403, p); assert.equal((await k(m, p, m === 'POST' ? {} : undefined)).st, 401, p); }

  const nay = new Date().toLocaleDateString('sv'), gui = { ma: 'noel', bat: true, ten: 'Giáng Sinh', loi: 'Lời <b>riêng</b>', tu: nay, den: nay, truoc: 7, sau: 1, hinh: '', thutu: 10 };
  for (const sai of [{ ma: 'x' }, { ma: 'constructor' }, { ten: '' }, { loi: 'a'.repeat(241) }, { tu: '' }, { den: '2000-01-01' }, { tu: '2026-02-30', den: '2026-03-01' }, { truoc: 31 }, { sau: -1 }, { thutu: 1000 }, { hinh: 'khong-co' }, { bat: 'co' }]) assert.equal((await chu('POST', '/api/admin/lh', { ...gui, ...sai })).st, 400, JSON.stringify(sai));
  const truoc = app.q('SELECT COUNT(*) n FROM audit').get().n;
  assert.equal((await chu('POST', '/api/admin/lh', gui)).st, 200);
  assert.ok(app.q('SELECT COUNT(*) n FROM audit').get().n > truoc);
  const thay = (await k('GET', '/api/lh')).j.ds;
  assert.equal(thay.length, 1); assert.equal(thay[0].ma, 'noel'); assert.equal(thay[0].tenRieng, false); assert.equal(thay[0].loiRieng, true);

  const nguoi = khach(); assert.equal((await nguoi('POST', '/api/register', { name: 'le1', pass: MK, w: blank() })).st, 200);
  const w = () => app.q("SELECT w FROM players WHERE key = 'le1'").get().w, cu = w();
  assert.equal((await nguoi('GET', '/api/lh')).j.ds.length, 1); assert.equal(w(), cu);
  // dang tu khoa cuoc: khong nhan loi moi
  app.q('INSERT INTO gh(pid, muc, cho, khoa) VALUES((SELECT id FROM players WHERE key = ?), \'{}\', \'{}\', ?)').run('le1', Date.now() + 864e5);
  assert.deepEqual((await nguoi('GET', '/api/lh')).j, { ds: [], qc: [] });
});

test('tải hình: chỉ PNG, JPEG, WebP theo chữ ký tệp; giới hạn dung lượng; máy chủ đặt tên; phục vụ với nosniff', async t => {
  const { khach, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), len = b => chu('POST', '/api/admin/lh/hinh', { data: b.toString('base64') });
  for (const b of [Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240"><script>alert(1)</script></svg>'), Buffer.from('GIF89a'.padEnd(64)), Buffer.from('<html>'.padEnd(64)), png(10, 10), png(640, 240, 401 * 1024)]) assert.equal((await len(b)).st, 400);
  const b = png(640, 240), r = await len(b); assert.equal(r.st, 200, JSON.stringify(r.j));
  assert.equal(r.j.ma, crypto.createHash('sha256').update(b).digest('hex').slice(0, 40));
  const h = await khach()('GET', '/api/qc/hinh?ma=' + r.j.ma);
  assert.equal(h.st, 200); assert.equal(h.h.get('content-type'), 'image/png'); assert.equal(h.h.get('x-content-type-options'), 'nosniff');
  const x = (await chu('GET', '/api/admin/lh')).j.ds[0];
  assert.equal((await chu('POST', '/api/admin/lh', { ma: x.ma, bat: false, ten: x.ten, loi: x.loi, tu: '', den: '', truoc: x.truoc, sau: x.sau, thutu: x.thutu, hinh: r.j.ma })).st, 200);
});

test('DEV chèn tệp vào sảnh và trang quản trị; LIVE không phục vụ, không khai, không có đường nào', async t => {
  const dev = await mo(t, taoDev), live = await mo(t, create), d = dev.khach(), l = live.khach(), TEP = ['lehoi-web.js', 'lehoi.css', 'lehoi-qc-quantri.js', 'qt-lehoi.html', 'qt-lehoi.js'];
  assert.match((await d('GET', '/index.html')).text, /lehoi\.css[^]*lehoi-web\.js/);
  assert.ok(!(await l('GET', '/index.html')).text.includes('lehoi'));
  assert.ok(!(await l('GET', '/admin.html')).text.includes('lehoi'));
  for (const f of TEP) { assert.equal((await d('GET', '/' + f)).st, 200, f); assert.equal((await l('GET', '/' + f)).st, 404, f); }
  assert.ok(!Object.keys(live.app.routes).some(k => /\/(lh|qct)\b/.test(k)));
  assert.ok(![...TRANG, ...G, ...MAYCHU].some(f => f.includes('lehoi')));
});

test('quảng cáo của trang: chỉ Chủ, liên kết trong trang, ngày chạy, lọc nội dung, người tự khóa không thấy', async t => {
  const { app, khach, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), ql = await quan('qly', 'quanly'), k = khach();
  const gui = { ten: 'Đêm hội Baccarat', loi: 'Bàn mới mở tối nay.', hinh: '', lienket: 'game:baccarat', cho: 'ca', tu: '', den: '', thutu: 5, moiNgay: 2, bat: true };
  for (const p of ['qct', 'qct/xoa', 'qct/hinh']) { assert.equal((await ql('POST', '/api/admin/' + p, {})).st, 403, p); assert.equal((await k('POST', '/api/admin/' + p, {})).st, 401, p); }
  assert.equal((await ql('GET', '/api/admin/qct')).st, 403);
  for (const sai of [{ lienket: 'https://vi.du' }, { lienket: 'page:../dev.js' }, { lienket: 'constructor' }, { lienket: 'game:khong-co' }, { cho: 'dau' }, { ten: '' }, { loi: '' }, { loi: 'Chơi là kiếm tiền thật' }, { loi: 'Mời các bạn 16 tuổi' }, { moiNgay: 0 }, { moiNgay: 11 }, { thutu: -1 }, { tu: '2027-01-02', den: '2027-01-01' }, { hinh: 'khong-co' }, { id: 99 }, { bat: 1 }])
    assert.equal((await chu('POST', '/api/admin/qct', { ...gui, ...sai })).st, 400, JSON.stringify(sai));
  for (const x of [gui, { ...gui, ten: 'Đã hết', den: '2000-01-01' }, { ...gui, ten: 'Chưa tới', tu: '2099-01-01' }, { ...gui, ten: 'Đang tắt', bat: false }, { ...gui, ten: 'Trước nhất', thutu: 1, cho: 'popup', lienket: 'page:minhbach.html' }])
    assert.equal((await chu('POST', '/api/admin/qct', x)).st, 200, x.ten);
  const thay = async c => (await c('GET', '/api/lh')).j.qc.map(x => x.ten);
  assert.deepEqual(await thay(k), ['Trước nhất', 'Đêm hội Baccarat']);
  const nguoi = khach(); assert.equal((await nguoi('POST', '/api/register', { name: 'qc1', pass: MK, w: blank() })).st, 200);
  assert.equal((await thay(nguoi)).length, 2);
  app.q('INSERT INTO gh(pid, muc, cho, khoa) VALUES((SELECT id FROM players WHERE key = ?), \'{}\', \'{}\', ?)').run('qc1', Date.now() + 864e5);
  assert.deepEqual(await thay(nguoi), []);
  const { id } = (await chu('GET', '/api/admin/qct')).j.ds[0];
  assert.equal((await chu('POST', '/api/admin/qct/xoa', { id })).st, 200);
  assert.deepEqual(await thay(k), ['Đêm hội Baccarat']);
  assert.ok(app.q("SELECT COUNT(*) n FROM audit WHERE action LIKE '%quảng cáo của trang'").get().n >= 6);
  assert.match((await k('GET', '/admin.html')).text, /lehoi-qc-quantri\.js/);
});
