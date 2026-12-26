// Su kien le (lehoi.js, chi DEV): ngay am lich tung nam, mac dinh tat, phan quyen, tai hinh, LIVE khong co gi
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const http = require('node:http');
const { create, setAdmin, blank } = require('../server.js'), { xet, CAU_HINH, saoLuuTep, kemTep } = require('../lehoi-tep.js'), { taoDev } = require('../dev.js');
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
  const khach = () => { let ck = ''; const goi = async (m, p, b, h) => { const tho = Buffer.isBuffer(b) || b instanceof ReadableStream; const r = await fetch(g + p, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': tho ? 'application/octet-stream' : 'application/json' }), ...h }, body: !b ? undefined : tho ? b : JSON.stringify(b), duplex: 'half' }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]).filter(x => !x.endsWith('=')); if (s.length) ck = s.join('; '); const text = await r.text(); let j; try { j = JSON.parse(text); } catch {} return { st: r.status, j, text, h: r.headers }; }; goi.ck = () => ck; return goi; };
  const quan = async (ten, vai) => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const c = khach(); assert.equal((await c('POST', '/api/admin/login', { name: ten, pass: MK })).st, 200); return c; };
  return { app, khach, quan };
}
const png = (r, c, them = 0) => { const b = Buffer.alloc(64 + them); b.writeUInt32BE(0x89504e47, 0); b.write('\r\n\x1a\n', 4, 'latin1'); b.write('IHDR', 12); b.writeUInt32BE(r, 16); b.writeUInt32BE(c, 20); return b; };

test('mặc định tắt; chỉ Chủ sửa; bật thì người chơi thấy; không đụng chip; ghi nhật ký', async t => {
  const { app, khach, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), ql = await quan('qly', 'quanly'), k = khach();
  const ds = (await chu('GET', '/api/admin/lh')).j.ds;
  assert.equal(ds.length, 7); assert.ok(ds.every(x => !x.bat && !x.dangHien));
  assert.deepEqual((await k('GET', '/api/lh')).j, { ds: [], qc: [] });
  for (const [m, p] of [['GET', '/api/admin/lh'], ['POST', '/api/admin/lh'], ['GET', '/api/admin/lh/xem']]) { assert.equal((await ql(m, p, m === 'POST' ? {} : undefined)).st, 403, p); assert.equal((await k(m, p, m === 'POST' ? {} : undefined)).st, 401, p); }

  const nay = new Date().toLocaleDateString('sv'), gui = { ma: 'noel', bat: true, ten: 'Giáng Sinh', loi: 'Lời <b>riêng</b>', tu: nay, den: nay, truoc: 7, sau: 1, hinh: '', thutu: 10, bia: '', lienket: '', nut: '' };
  for (const sai of [{ ma: 'x' }, { ma: 'constructor' }, { ten: '' }, { loi: 'a'.repeat(241) }, { tu: '' }, { den: '2000-01-01' }, { tu: '2026-02-30', den: '2026-03-01' }, { truoc: 31 }, { sau: -1 }, { thutu: 1000 }, { hinh: 'khong-co' }, { lienket: 'javascript:alert(1)' }, { bat: 'co' }]) assert.equal((await chu('POST', '/api/admin/lh', { ...gui, ...sai })).st, 400, JSON.stringify(sai));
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

// Gui tep dang tho; tra ma trang thai va than
const gui = (c, duong = 'lh/tep') => (b, h) => c('POST', '/api/admin/' + duong, b, h);
const gif = (them = 0) => { const b = Buffer.alloc(64 + them); b.write('GIF89a', 0, 'latin1'); b.writeUInt16LE(640, 6); b.writeUInt16LE(240, 8); return b; };
const mp4 = (them = 0) => { const b = Buffer.alloc(64 + them); b.writeUInt32BE(24, 0); b.write('ftypisom', 4, 'latin1'); return b; };
const webm = () => { const b = Buffer.alloc(64); b.writeUInt32BE(0x1a45dfa3, 0); b.write('webm', 31, 'latin1'); return b; };
const webp = dong => { const b = Buffer.alloc(64); b.write('RIFF', 0); b.write('WEBPVP8X', 8); b[20] = dong ? 2 : 0; b.writeUIntLE(639, 24, 3); b.writeUIntLE(239, 27, 3); return b; };
const apng = () => { const b = png(640, 240, 40); b.writeUInt32BE(13, 8); b.writeUInt32BE(8, 33); b.write('acTL', 37, 'latin1'); return b; };
const thuMuc = app => path.join(path.dirname(app.q('PRAGMA database_list').all().find(x => x.name === 'main').file), 'le-tep');

test('chữ ký tệp: hình, hình động, video được nhận đúng loại; SVG, HTML, MOV, MKV bị loại', () => {
  const loai = b => xet(b) && `${xet(b).kieu} ${xet(b).loai}`;
  assert.deepEqual([png(640, 240), apng(), gif(), webp(false), webp(true), mp4(), webm()].map(loai),
    ['image/png anh', 'image/png dong', 'image/gif dong', 'image/webp anh', 'image/webp dong', 'video/mp4 video', 'video/webm video']);
  const mov = mp4(); mov.write('qt  ', 8, 'latin1'); const mkv = webm(); mkv.write('matr', 31, 'latin1');
  for (const b of [Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240"></svg>'), Buffer.from('<!doctype html><script>alert(1)</script>'), mov, mkv, Buffer.alloc(64), Buffer.from('MZ'.padEnd(64))]) assert.equal(xet(b), null);
});

test('tải tệp: kiểm quyền trước khi đọc thân, máy chủ đặt tên, Range, nosniff, không lưu vào SQLite', async t => {
  const { app, khach, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), ql = await quan('qly', 'quanly'), k = khach();
  for (const d of ['lh/tep', 'qct/tep']) { assert.equal((await gui(k, d)(mp4())).st, 401, d); assert.equal((await gui(ql, d)(mp4())).st, 403, d); }
  assert.equal(fs.readdirSync(thuMuc(app)).length, 0);
  assert.equal((await chu('POST', '/api/admin/lh/tep', { data: 'AAAA' })).st, 415);
  assert.equal((await gui(chu)(mp4(), { origin: 'https://ke-xau.example' })).st, 403);
  for (const b of [Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), Buffer.from('<html>'.padEnd(64)), png(10, 10), Buffer.alloc(0)]) assert.equal((await gui(chu)(b)).st, 400);
  const b = mp4(1000), r = await gui(chu)(b); assert.equal(r.st, 200, JSON.stringify(r.j));
  assert.deepEqual(r.j, { ma: crypto.createHash('sha256').update(b).digest('hex').slice(0, 40), loai: 'video', byte: b.length });
  assert.ok(fs.readFileSync(path.join(thuMuc(app), r.j.ma)).equals(b));
  assert.equal(app.q('SELECT COUNT(*) n FROM qc_hinh').get().n, 0);
  const lay = (h = {}, ma = r.j.ma) => khach()('GET', '/api/le/tep?ma=' + ma, undefined, h);
  const ca = await lay(); assert.equal(ca.st, 200); assert.equal(ca.h.get('content-type'), 'video/mp4'); assert.equal(ca.h.get('x-content-type-options'), 'nosniff'); assert.equal(ca.h.get('accept-ranges'), 'bytes'); assert.match(ca.h.get('cache-control'), /immutable/); assert.equal(+ca.h.get('content-length'), b.length);
  const mot = await lay({ range: 'bytes=0-1' }); assert.equal(mot.st, 206); assert.equal(mot.h.get('content-range'), `bytes 0-1/${b.length}`); assert.equal(+mot.h.get('content-length'), 2);
  assert.equal((await lay({ range: 'bytes=-10' })).h.get('content-range'), `bytes ${b.length - 10}-${b.length - 1}/${b.length}`);
  assert.equal((await lay({ range: 'bytes=999999-' })).st, 416);
  for (const ma of ['../omegavi.db', '..%2Fomegavi.db', 'a'.repeat(40), '']) assert.equal((await lay({}, ma)).st, 404, ma);
});

test('giới hạn dung lượng: trần theo loại, tổng kho, lượt tải cùng lúc, ổ đĩa, tệp dở được dọn; chỉ Chủ đổi mức, có trần cứng', async t => {
  const { app, khach, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), ql = await quan('qly', 'quanly');
  assert.deepEqual((await chu('GET', '/api/admin/qct')).j.tran, { anh: 10, dong: 20, video: 60, kho: 3072 });
  const muc = { anh: 1, dong: 2, video: 3, kho: 6 };
  assert.equal((await ql('POST', '/api/admin/qct/tran', muc)).st, 403);
  for (const sai of [{ anh: 26 }, { dong: 51 }, { video: 201 }, { kho: 20481 }, { anh: 0 }, { video: 1.5 }]) assert.equal((await chu('POST', '/api/admin/qct/tran', { ...muc, ...sai })).st, 400, JSON.stringify(sai));
  assert.equal((await chu('POST', '/api/admin/qct/tran', muc)).st, 200);
  assert.ok(app.q("SELECT 1 FROM audit WHERE action = 'Đổi trần dung lượng tệp quảng cáo'").get());
  const tai = gui(chu), mb = 1024 * 1024;
  for (const [b, st] of [[png(640, 240, mb), 413], [gif(2 * mb), 413], [mp4(3 * mb), 413], [mp4(2 * mb), 200], [gif(mb + 5), 200]]) assert.equal((await tai(b)).st, st, `${b.length}`);
  assert.equal((await tai(mp4(3 * mb - 64))).st, 413); // tong kho 6 MB, da dung hon 3 MB
  // khong khai do dai (chunked): van cat khi vuot
  const dong = new ReadableStream({ start(c) { c.enqueue(mp4()); for (let i = 0; i < 4; i++) c.enqueue(new Uint8Array(mb)); c.close(); } });
  assert.equal((await tai(dong)).st, 413);
  // cung luc toi da 2 luot; ngat giua chung thi khong de lai tep do
  const g = `http://127.0.0.1:${app.server.address().port}`, cho = [];
  for (let i = 0; i < 2; i++) { const q = http.request(g + '/api/admin/lh/tep', { method: 'POST', headers: { cookie: chu.ck(), origin: g, 'content-type': 'application/octet-stream', 'content-length': 100000 } }); q.on('error', () => {}); q.write(mp4(5000)); cho.push(q); }
  const doi = async f => { for (let i = 0; i < 200 && !f(); i++) await new Promise(r => setTimeout(r, 20)); assert.ok(f()); };
  await doi(() => fs.readdirSync(thuMuc(app)).filter(x => x.endsWith('.tam')).length === 2);
  assert.equal((await tai(mp4())).st, 429);
  cho.forEach(q => q.destroy());
  await doi(() => !fs.readdirSync(thuMuc(app)).some(x => x.endsWith('.tam')));
  const cu = CAU_HINH.duTru; CAU_HINH.duTru = Number.MAX_SAFE_INTEGER;
  try { assert.equal((await tai(mp4(7))).st, 507); } finally { CAU_HINH.duTru = cu; }
  assert.equal((await tai(mp4(7))).st, 200);
});

test('gắn tệp, hình bìa; liên kết nguy hiểm bị chặn; xem trước; đếm bấm; dọn tệp không dùng', async t => {
  const { app, khach, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), k = khach(), tai = gui(chu, 'qct/tep');
  const video = (await tai(mp4(10))).j.ma, bia = (await tai(png(640, 240))).j.ma, thua = (await tai(gif())).j.ma, to = (await tai(png(640, 240, 1100 * 1024))).j.ma;
  const x = { ten: 'Đêm hội', loi: 'Mời xem.', hinh: video, bia, lienket: 'https://vi.du.example/a?b=1', nut: 'Vào xem', cho: 'ca', tu: '', den: '', thutu: 5, moiNgay: 1, bat: false };
  for (const lienket of ['javascript:alert(1)', 'JAVASCRIPT:alert(1)', ' https://a.example', 'data:text/html,<b>', 'http://a.example', '//a.example', 'https:a.example', 'https://u:p@a.example', 'https://a.example/"onmouseover="1', 'https://a.example/\n', 'https://localhost', 'vbscript:x', 'https://' + 'a'.repeat(600) + '.example'])
    assert.equal((await chu('POST', '/api/admin/qct', { ...x, lienket })).st, 400, lienket);
  for (const sai of [{ bia: video }, { bia: to }, { bia: thua }, { nut: 'n'.repeat(31) }, { hinh: '../x' }]) assert.equal((await chu('POST', '/api/admin/qct', { ...x, ...sai })).st, 400, JSON.stringify(sai));
  assert.equal((await chu('POST', '/api/admin/qct', x)).st, 200);
  const { id, loai } = (await chu('GET', '/api/admin/qct')).j.ds[0]; assert.equal(loai, 'video');
  // chua bat: nguoi choi khong thay, quan tri xem truoc dung du lieu nguoi choi se nhan
  assert.deepEqual((await k('GET', '/api/lh')).j.qc, []);
  assert.equal((await k('GET', '/api/admin/qct/xem?id=' + id)).st, 401);
  const xem = (await chu('GET', '/api/admin/qct/xem?id=' + id)).j.qc;
  assert.equal((await k('POST', '/api/lh/bam', { khoa: `qc${id}` })).j.n, 0);
  assert.equal((await chu('POST', '/api/admin/qct', { ...x, id, bat: true })).st, 200);
  assert.deepEqual((await k('GET', '/api/lh')).j.qc, xem);
  assert.equal((await k('POST', '/api/lh/bam', { khoa: `qc${id}` })).j.n, 1);
  assert.equal((await k('POST', '/api/lh/bam', { khoa: `qc${id}` })).j.n, 0);
  for (const khoa of ['qc999', 'constructor', 'noel', 5]) assert.equal((await k('POST', '/api/lh/bam', { khoa })).j.n, 0);
  assert.equal((await chu('GET', '/api/admin/qct')).j.ds[0].bam, 1);
  // don: chi tep khong ai tro toi va da qua 10 phut
  app.q('UPDATE le_tep SET at = 0').run();
  assert.equal((await chu('GET', '/api/admin/qct')).j.kho.thua, 2);
  assert.equal((await chu('POST', '/api/admin/qct/don', {})).j.so, 2);
  assert.deepEqual(app.q('SELECT ma FROM le_tep ORDER BY ma').all().map(r => r.ma), [video, bia].sort());
  assert.equal((await k('GET', '/api/le/tep?ma=' + thua)).st, 404);
});

test('DEV chèn tệp vào sảnh và trang quản trị; LIVE không phục vụ, không khai, không có đường nào', async t => {
  const dev = await mo(t, taoDev), live = await mo(t, create), d = dev.khach(), l = live.khach(), TEP = ['lehoi-web.js', 'lehoi.css', 'lehoi-truong.js', 'lehoi-qc-quantri.js', 'qt-lehoi.html', 'qt-lehoi.js'];
  assert.match((await d('GET', '/index.html')).text, /lehoi\.css[^]*lehoi-web\.js/);
  assert.ok(!(await l('GET', '/index.html')).text.includes('lehoi'));
  assert.ok(!(await l('GET', '/admin.html')).text.includes('lehoi'));
  for (const f of TEP) { assert.equal((await d('GET', '/' + f)).st, 200, f); assert.equal((await l('GET', '/' + f)).st, 404, f); }
  assert.ok(!Object.keys(live.app.routes).some(k => /\/(lh|qct|le)\b/.test(k)));
  assert.ok(![...TRANG, ...G, ...MAYCHU].some(f => f.includes('lehoi')));
});

test('quảng cáo của trang: chỉ Chủ, liên kết trong trang, ngày chạy, lọc nội dung, người tự khóa không thấy', async t => {
  const { app, khach, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), ql = await quan('qly', 'quanly'), k = khach();
  const gui = { ten: 'Đêm hội Baccarat', loi: 'Bàn mới mở tối nay.', hinh: '', bia: '', nut: '', lienket: 'game:baccarat', cho: 'ca', tu: '', den: '', thutu: 5, moiNgay: 2, bat: true };
  for (const p of ['qct', 'qct/xoa', 'qct/don']) { assert.equal((await ql('POST', '/api/admin/' + p, {})).st, 403, p); assert.equal((await k('POST', '/api/admin/' + p, {})).st, 401, p); }
  assert.equal((await ql('GET', '/api/admin/qct')).st, 403);
  for (const sai of [{ lienket: 'http://vi.du.example' }, { lienket: 'page:../dev.js' }, { lienket: 'constructor' }, { lienket: 'game:khong-co' }, { cho: 'dau' }, { ten: '' }, { loi: '' }, { loi: 'Chơi là kiếm tiền thật' }, { loi: 'Mời các bạn 16 tuổi' }, { moiNgay: 0 }, { moiNgay: 11 }, { thutu: -1 }, { tu: '2027-01-02', den: '2027-01-01' }, { hinh: 'khong-co' }, { id: 99 }, { bat: 1 }])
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

// ---- Review bao mat: luot tai hong khong duoc chiem cho mai mai hay de lai tep hong ----
const cho = async f => { for (let i = 0; i < 200 && !f(); i++) await new Promise(r => setTimeout(r, 20)); assert.ok(f()); };
const tep = app => fs.readdirSync(thuMuc(app));
// Mo mot yeu cau tai tep, chua ket thuc
const moTai = (app, c, h = {}) => { const g = `http://127.0.0.1:${app.server.address().port}`, q = http.request(g + '/api/admin/lh/tep', { method: 'POST', headers: { cookie: c.ck(), origin: g, 'content-type': 'application/octet-stream', ...h } }); q.on('error', () => {}); return q; };

test('khách ngắt ngay sau khi gửi đủ thân: lượt tải được trả lại, không để tệp dở', async t => {
  const { app, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), goc = fs.promises.statfs;
  t.after(() => { fs.promises.statfs = goc; });
  for (let i = 0; i < CAU_HINH.cungLuc; i++) {
    let dong; const daDong = new Promise(ok => { dong = ok; }), b = mp4(100); let q;
    app.server.once('request', req => req.once('close', dong));
    // Than da toi du ma chua ai doc, khach ngat luc may chu con dang hoi cho trong tren dia
    fs.promises.statfs = async d => { await cho(() => q.writableFinished); await new Promise(r => setTimeout(r, 50)); q.destroy(); await daDong; return goc(d); };
    q = moTai(app, chu, { 'content-length': b.length }); q.end(b); await daDong;
    await new Promise(r => setTimeout(r, 100));
  }
  fs.promises.statfs = goc;
  assert.equal((await gui(chu)(mp4(5))).st, 200);
  assert.ok(!tep(app).some(x => x.endsWith('.tam')));
});

test('ổ đĩa lỗi lúc ghi đoạn cuối: báo lỗi, không nhận tệp cụt', async t => {
  const { app, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), goc = fs.createWriteStream;
  t.after(() => { fs.createWriteStream = goc; });
  t.mock.method(console, 'error', () => {});
  fs.createWriteStream = (f, o) => goc(f, { ...o, fs: { open: fs.open, close: fs.close, write: (fd, b, tu, dai, vt, cb) => setTimeout(cb, 100, Object.assign(new Error('ENOSPC'), { code: 'ENOSPC' })) } });
  assert.equal((await gui(chu)(mp4(100))).st, 500);
  fs.createWriteStream = goc;
  assert.deepEqual(tep(app), []); assert.equal(app.q('SELECT COUNT(*) n FROM le_tep').get().n, 0);
  assert.equal((await gui(chu)(mp4(100))).st, 200);
});

test('thân bị chẻ thành mẩu rất nhỏ: không chép lại phần đầu theo từng mẩu', async t => {
  const { app, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), b = mp4(20000), goc = Buffer.concat; let chep = 0;
  t.after(() => { Buffer.concat = goc; });
  // http.request gop cac mau lai nen gui thang qua socket, moi byte mot khoi chunked
  const { port } = app.server.address(), s = require('node:net').connect(port, '127.0.0.1');
  const xong = new Promise((ok, no) => { s.on('error', no); s.once('data', d => ok(+String(d).split(' ')[1])); });
  const than = goc([...Array.from(b, x => Buffer.from([0x31, 13, 10, x, 13, 10])), Buffer.from('0\r\n\r\n')]);
  Buffer.concat = (l, n) => { const x = goc(l, n); chep += x.length; return x; };
  s.write(`POST /api/admin/lh/tep HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nOrigin: http://127.0.0.1:${port}\r\nCookie: ${chu.ck()}\r\nContent-Type: application/octet-stream\r\nTransfer-Encoding: chunked\r\nConnection: close\r\n\r\n`); s.write(than);
  assert.equal(await xong, 200); Buffer.concat = goc;
  assert.ok(chep < 20 * b.length, `đã chép ${chep} byte cho tệp ${b.length} byte`);
});

test('phiên bị hủy trong lúc đang tải: tệp không được nhận', async t => {
  const { app, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), b = mp4(100), q = moTai(app, chu, { 'content-length': b.length });
  const st = new Promise(ok => q.on('response', r => { r.resume(); ok(r.statusCode); }));
  q.write(b.subarray(0, 50)); await cho(() => tep(app).length === 1);
  app.q("DELETE FROM sessions WHERE kind = 'a'").run(); q.end(b.subarray(50));
  assert.equal(await st, 401); await cho(() => !tep(app).length);
  assert.equal(app.q('SELECT COUNT(*) n FROM le_tep').get().n, 0);
});

test('chữ trên nút cũng qua bộ lọc nội dung; mã bấm lạ không làm máy chủ lỗi', async t => {
  const { quan, khach } = await mo(t, taoDev), chu = await quan('chu', 'chu');
  const x = { ten: 'Đêm hội', loi: 'Mời xem.', hinh: '', bia: '', lienket: '', nut: 'Kiếm tiền thật', cho: 'ca', tu: '', den: '', thutu: 5, moiNgay: 1, bat: true };
  assert.equal((await chu('POST', '/api/admin/qct', x)).st, 400);
  assert.equal((await chu('POST', '/api/admin/qct', { ...x, nut: 'Vào xem' })).st, 200);
  t.mock.method(console, 'error', () => {});
  for (const khoa of [{ toString: 1, valueOf: 1 }, ['noel'], null]) assert.equal((await khach()('POST', '/api/lh/bam', { khoa })).st, 200, JSON.stringify(khoa));
});

test('sao lưu DEV chép kèm le-tep/; khôi phục theo HUONG-DAN thì hình, video còn đủ; tệp hết bản nào cần mới bỏ', async t => {
  const { app, quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), tai = gui(chu, 'qct/tep'), dir = path.dirname(thuMuc(app));
  assert.deepEqual(await saoLuuTep(dir), { chep: 0, xoa: 0 });
  const video = (await tai(mp4(10))).j.ma, b = fs.readFileSync(path.join(thuMuc(app), video));
  const ban = path.join(dir, 'sao-luu', 'tu-dong-2026-01-01T00-00-00-000Z.db'), dich = path.join(dir, 'sao-luu', 'le-tep');
  fs.mkdirSync(path.join(dir, 'sao-luu'), { recursive: true }); app.q('VACUUM INTO ?').run(ban);
  assert.deepEqual(await saoLuuTep(dir), { chep: 1, xoa: 0 });
  assert.ok(fs.readFileSync(path.join(dich, video)).equals(b));
  assert.deepEqual(await saoLuuTep(dir), { chep: 0, xoa: 0 });
  app.q('UPDATE le_tep SET at = 0').run();
  assert.equal((await chu('POST', '/api/admin/qct/don', {})).j.so, 1);
  assert.deepEqual(await saoLuuTep(dir), { chep: 0, xoa: 0 }); // ban cu con tro toi
  // khoi phuc: ban .db + sao-luu/le-tep vao thu muc moi
  const moi = fs.mkdtempSync(path.join(os.tmpdir(), 'le-kp-'));
  fs.copyFileSync(ban, path.join(moi, 'omegavi.db')); fs.cpSync(dich, path.join(moi, 'le-tep'), { recursive: true });
  const kp = taoDev({ dir: moi }); t.after(async () => { await kp.close(); fs.rmSync(moi, { recursive: true, force: true }); });
  await new Promise(r => kp.server.listen(0, '127.0.0.1', r));
  const r = await fetch(`http://127.0.0.1:${kp.server.address().port}/api/le/tep?ma=${video}`);
  assert.equal(r.status, 200); assert.ok(Buffer.from(await r.arrayBuffer()).equals(b));
  fs.writeFileSync(path.join(dir, 'sao-luu', 'hong.db'), 'khong phai co so du lieu');
  fs.rmSync(ban);
  assert.deepEqual(await saoLuuTep(dir), { chep: 0, xoa: 0 }); // con ban khong doc duoc: giu het
  fs.rmSync(path.join(dir, 'sao-luu', 'hong.db')); app.q('VACUUM INTO ?').run(ban);
  assert.deepEqual(await saoLuuTep(dir), { chep: 0, xoa: 1 });
  // noi sau lan sao luu co so du lieu: giu p.dung, loi chep tep thi bao ro
  const p = Promise.resolve('xong'); p.dung = () => 'dung'; const q = kemTep(p, dir); assert.equal(q.dung(), 'dung'); assert.equal(await q, 'xong');
  fs.rmSync(dich, { recursive: true }); fs.writeFileSync(dich, ''); await assert.rejects(kemTep(Promise.resolve(1), dir), /Cơ sở dữ liệu đã sao lưu/);
});

test('cột bảng sự kiện lễ, quảng cáo đổi thì tạo bảng mới; cột không đổi thì giữ', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'le-cu-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let app = taoDev({ dir });
  app.q('DROP TABLE le_sk').run(); app.q('DROP TABLE le_qc').run();
  app.q('CREATE TABLE le_sk(ma TEXT PRIMARY KEY, bat INTEGER NOT NULL, hinh TEXT NOT NULL)').run();
  app.q("INSERT INTO le_sk VALUES('noel', 1, '')").run();
  app.q('CREATE TABLE le_qc(id INTEGER PRIMARY KEY AUTOINCREMENT, ten TEXT NOT NULL)').run();
  await app.close();
  app = taoDev({ dir });
  assert.equal(app.q('SELECT COUNT(*) n FROM le_sk').get().n, 0);
  assert.ok(app.q("SELECT name FROM pragma_table_info('le_qc')").all().some(x => x.name === 'nut'));
  app.q("INSERT INTO le_qc(ten, loi, hinh, lienket, cho, tu, den, thutu, moiNgay, bat, bia, nut) VALUES('a','b','','','ca','','',1,1,0,'','')").run();
  await app.close();
  app = taoDev({ dir });
  assert.equal(app.q('SELECT COUNT(*) n FROM le_qc').get().n, 1);
  await app.close();
});

test('sự kiện lễ: tên, lời, chữ nút cũng qua bộ lọc nội dung; lời mẫu của bảy sự kiện lưu được', async t => {
  const { quan } = await mo(t, taoDev), chu = await quan('chu', 'chu'), ds = (await chu('GET', '/api/admin/lh')).j.ds;
  const gui_ = x => ({ ma: x.ma, bat: false, ten: x.ten, loi: x.loi, tu: '', den: '', truoc: x.truoc, sau: x.sau, thutu: x.thutu, hinh: '', bia: '', lienket: '', nut: '' });
  for (const x of ds) assert.equal((await chu('POST', '/api/admin/lh', gui_(x))).st, 200, x.ma);
  for (const sai of [{ ten: 'Kiếm tiền thật' }, { loi: 'Chơi là kiếm tiền thật' }, { loi: 'Mời các bạn 16 tuổi' }, { nut: 'Kiếm tiền thật' }]) assert.equal((await chu('POST', '/api/admin/lh', { ...gui_(ds[0]), ...sai })).st, 400, JSON.stringify(sai));
  assert.equal((await chu('POST', '/api/admin/lh', { ...gui_(ds[0]), nut: 'Vào xem' })).st, 200);
});

test('tệp mất khỏi đĩa thì coi như không có, dung lượng theo tệp thật; tệp không có dòng DB được dọn khi mở máy', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'le-mat-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const chay = async () => {
    const app = taoDev({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
    const g = `http://127.0.0.1:${app.server.address().port}`;
    const l = await fetch(g + '/api/admin/login', { method: 'POST', headers: { origin: g, 'content-type': 'application/json' }, body: JSON.stringify({ name: 'chu', pass: MK }) });
    const ck = l.headers.getSetCookie().map(x => x.split(';')[0]).filter(x => !x.endsWith('=')).join('; ');
    const goi = async (p, b, tho) => { const r = await fetch(g + p, { method: b ? 'POST' : 'GET', headers: { cookie: ck, ...(b && { origin: g, 'content-type': tho ? 'application/octet-stream' : 'application/json' }) }, body: b && (tho ? b : JSON.stringify(b)) }); return { st: r.status, j: await r.json() }; };
    return { app, goi };
  };
  let app = taoDev({ dir }); await setAdmin(app, 'chu', MK); app.q("UPDATE admins SET vai = 'chu'").run(); await app.close();
  let m = await chay();
  const video = (await m.goi('/api/admin/qct/tep', mp4(10), true)).j.ma, bia = (await m.goi('/api/admin/qct/tep', png(640, 240), true)).j.ma;
  const x = { ten: 'Đêm hội', loi: 'Mời xem.', hinh: video, bia, lienket: '', nut: '', cho: 'ca', tu: '', den: '', thutu: 5, moiNgay: 1, bat: true };
  assert.equal((await m.goi('/api/admin/qct', x)).st, 200);
  const day = (await m.goi('/api/admin/qct')).j.kho.dung; assert.equal(day, mp4(10).length + png(640, 240).length);
  fs.rmSync(path.join(dir, 'le-tep', video));
  assert.equal((await m.goi('/api/admin/qct')).j.kho.dung, png(640, 240).length);
  assert.equal((await m.goi('/api/admin/qct', x)).st, 400); // khong gan lai duoc tep da mat
  const thay = (await m.goi('/api/lh')).j.qc[0]; assert.deepEqual([thay.hinh, thay.loai, thay.bia], ['', '', bia]);
  assert.equal((await m.goi('/api/admin/qct/tep', mp4(10), true)).st, 200); // tai lai thi dung duoc
  assert.equal((await m.goi('/api/lh')).j.qc[0].hinh, video);
  await m.app.close();
  const mo_coi = 'f'.repeat(40), khac = 'ghi-chu.txt';
  for (const f of [mo_coi, 'a.tam', khac]) fs.writeFileSync(path.join(dir, 'le-tep', f), 'x');
  m = await chay();
  assert.deepEqual(fs.readdirSync(path.join(dir, 'le-tep')).sort(), [video, bia, khac].sort());
  await m.app.close();
});

// ---- Review doc lap 8f682ec: mo nham co so du lieu hay ban ma khac khong duoc mat du lieu ----
test('mở cơ sở dữ liệu trống cạnh kho tệp cũ: tệp không mất, mở lại cơ sở dữ liệu đúng thì hình hiện lại; quá 30 ngày mới xóa', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'le-trong-')), db = path.join(dir, 'omegavi.db'), kho = path.join(dir, 'le-tep'), thua = path.join(dir, 'le-tep-thua'), ma = 'a'.repeat(40); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const chay = async f => { const app = taoDev({ dir }); try { return f?.(app); } finally { await app.close(); } };
  await chay(app => { app.q("INSERT INTO le_tep VALUES(?, 'video/mp4', 'video', 3, 0)").run(ma); fs.writeFileSync(path.join(kho, ma), 'abc'); });
  const lui = new Date(Date.now() - 90 * 864e5); fs.utimesSync(path.join(kho, ma), lui, lui); // tep tai len da lau: 30 ngay tinh tu luc doi di
  fs.renameSync(db, db + '.cat'); for (const d of ['-wal', '-shm']) fs.rmSync(db + d, { force: true });
  await chay(); await chay(); assert.deepEqual([fs.existsSync(path.join(kho, ma)), fs.existsSync(path.join(thua, ma))], [false, true]);
  for (const d of ['', '-wal', '-shm']) fs.rmSync(db + d, { force: true }); fs.renameSync(db + '.cat', db);
  await chay(); assert.equal(fs.readFileSync(path.join(kho, ma), 'utf8'), 'abc'); assert.equal(fs.existsSync(path.join(thua, ma)), false);
  await chay(app => app.q('DELETE FROM le_tep').run()); await chay(); assert.ok(fs.existsSync(path.join(thua, ma)));
  const cu = new Date(Date.now() - 31 * 864e5); fs.utimesSync(path.join(thua, ma), cu, cu); await chay(); assert.equal(fs.existsSync(path.join(thua, ma)), false);
});

test('bảng sự kiện lễ, quảng cáo đổi cột: dòng cũ được giữ ở bảng đổi tên, không xóa', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'le-giu-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true })); t.mock.method(console, 'log', () => {});
  let app = taoDev({ dir }); app.q("INSERT INTO le_qc(ten, loi, hinh, lienket, cho, tu, den, thutu, moiNgay, bat, bia, nut) VALUES('Đêm hội', 'b', '', '', 'ca', '', '', 1, 1, 0, '', '')").run(); app.q('ALTER TABLE le_qc ADD COLUMN them TEXT').run(); app.q('ALTER TABLE le_sk ADD COLUMN them TEXT').run(); await app.close();
  app = taoDev({ dir }); const cu = app.q("SELECT name FROM sqlite_master WHERE name LIKE 'le!___!_cu!_%' ESCAPE '!'").all().map(x => x.name);
  assert.equal(cu.length, 1); assert.match(cu[0], /^le_qc_cu_\d+$/); assert.equal(app.q(`SELECT ten FROM ${cu[0]}`).get().ten, 'Đêm hội'); assert.equal(app.q('SELECT COUNT(*) n FROM le_qc').get().n, 0); await app.close();
});

// ---- Review doc lap 26/12 ----
test('ngày riêng kết thúc sớm hơn khoảng tự tính: hết ngày riêng là thôi, không hiện tiếp tới hết khoảng tự tính', () => {
  const x = { truoc: 7, sau: 6, tu: '2027-01-25', den: '2027-02-07' }; // tu tinh: 30/01 den 12/02/2027
  assert.equal(khoang('tetta', '2027-02-07', x).rieng, true);
  assert.deepEqual(khoang('tetta', '2027-02-08', x), { ngay: '2028-01-26', tu: '2028-01-19', den: '2028-02-01', rieng: false });
  assert.equal(khoang('tettay', '2026-12-29', { tu: '2026-12-27', den: '2026-12-28' }).ngay, '2028-01-01');
  // ngay rieng o xa dip le thi dip le van tu tinh
  assert.equal(khoang('tetta', '2027-01-10', { tu: '2027-01-02', den: '2027-01-05' }).ngay, '2027-02-06');
});

test('lượt bấm: mã qc01, qc001 không đếm lại; khách đổi User-Agent tối đa 10 lượt một giờ', async t => {
  const { quan, khach } = await mo(t, taoDev), chu = await quan('chu', 'chu'), k = khach();
  const x = { ten: 'Đêm hội', loi: 'Mời xem.', hinh: '', bia: '', lienket: '', nut: '', cho: 'ca', tu: '', den: '', thutu: 5, moiNgay: 1, bat: true };
  assert.equal((await chu('POST', '/api/admin/qct', x)).st, 200); const dem = async () => (await chu('GET', '/api/admin/qct')).j.ds[0].bam;
  for (const khoa of ['qc1', 'qc01', 'qc001', 'qc000000001']) await k('POST', '/api/lh/bam', { khoa });
  assert.equal(await dem(), 1);
  for (let i = 0; i < 15; i++) await k('POST', '/api/lh/bam', { khoa: 'qc1' }, { 'user-agent': `may-${i}` });
  assert.equal(await dem(), 10);
});

// Bieu mau chung cua hai trang quan tri, chay ngoai trinh duyet
function truong({ bia = { size: 1000 }, tra = () => ({ st: 200, j: { ma: 'b'.repeat(40), loai: 'anh' } }) } = {}) {
  const nghe = {}, ve = {}, gui = [];
  const document = { addEventListener: (l, f) => { nghe[l] = f; }, createElement: ten => ten === 'canvas' ? Object.assign(ve, { getContext: () => ({ drawImage() {} }), toBlob: ok => ok(bia) }) : { tagName: 'IMG', naturalWidth: 1000, naturalHeight: 4000, set src(_) { setImmediate(() => this.onload()); } } };
  const fetch = async (u, o) => { gui.push(o.body); const r = tra(gui.length, o.body); return { ok: r.st === 200, json: async () => r.j }; };
  const L = require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname, '../lehoi-truong.js'), 'utf8') + ';LeTruong', { document, fetch, URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} }, setTimeout: (f, n) => setTimeout(f, n).unref() });
  const form = (o = {}) => ({ elements: { tep: { files: [] }, tepbia: { files: [] }, lienket: { value: '' }, ngoai: { value: '' }, nut: { value: '' }, ...o } });
  return { L, nghe, ve, gui, form };
}
test('hình bìa máy tự lấy: hình đứng thu theo cạnh dài; bìa quá nặng hay bị từ chối thì vẫn lưu tệp chính', async () => {
  const f = { type: 'image/jpeg', size: 5e6 }, cu = { hinh: '', bia: '' }, chon = { tep: { files: [f] } };
  let m = truong(); const tot = await m.L.doc(m.form(chon), cu, 'qct/tep');
  assert.deepEqual([m.ve.width, m.ve.height, tot.bia], [320, 1280, 'b'.repeat(40)]);
  m = truong({ bia: { size: 2 * 1024 * 1024 } }); assert.deepEqual([(await m.L.doc(m.form(chon), cu, 'qct/tep')).bia, m.gui.length], ['', 1]);
  m = truong({ tra: n => n === 1 ? { st: 200, j: { ma: 'a'.repeat(40), loai: 'anh' } } : { st: 400, j: { error: 'Hình 1280 x 20 điểm.' } } });
  const kq = await m.L.doc(m.form(chon), cu, 'qct/tep'); assert.deepEqual([kq.hinh, kq.bia], ['a'.repeat(40), '']);
  // tu chon bia ma bi tu choi thi phai bao
  await assert.rejects(m.L.doc(m.form({ ...chon, tepbia: { files: [f] } }), cu, 'qct/tep'));
});
test('đang có link ngoài mà chọn mục trong trang thì mục vừa chọn được lưu, và ngược lại', async () => {
  const m = truong(), f = m.form({ lienket: { name: 'lienket', value: 'open:spin' }, ngoai: { name: 'ngoai', value: 'https://vi.du/a' } }), x = f.elements; x.lienket.form = x.ngoai.form = f;
  await m.nghe.change({ target: x.lienket }); assert.equal((await m.L.doc(f, { hinh: '', bia: '' }, 'x')).lienket, 'open:spin');
  x.ngoai.value = 'https://vi.du/b'; await m.nghe.change({ target: x.ngoai }); assert.equal(x.lienket.value, ''); assert.equal((await m.L.doc(f, { hinh: '', bia: '' }, 'x')).lienket, 'https://vi.du/b');
});
