// Trung tam ho tro va cua hang chip mo phong (vanhanh.js, hotro.js, cuahang.js). Chi ban DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { coSoThe } = require('../vanhanh.js'), { LOAI, FAQ } = require('../hotro.js');
const MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID(), NGAY = 864e5;
const TEP = ['hotro.html', 'hotro-web.js', 'qt-hotro.html', 'qt-hotro.js', 'cuahang.html', 'cuahang-web.js', 'qt-cuahang.html', 'qt-cuahang.js', 'vanhanh.css', 'vanhanh-chung.js', 'vanhanh-dich.js', 'vanhanh-sanh.js'];
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

async function mo(t, dev = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vh-')), app = (dev ? taoDev : create)({ dir, limits: { register: 1e5 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; }; return { raw: p => g('GET', p), get: p => g('GET', 'api/' + p), post: (p, b) => g('POST', 'api/' + p, b) }; };
  const nguoi = async (ten, chip = 0) => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: { ...blank(), chip } }); assert.equal(r.status, 200, r.chu);
    const id = r.j.user.id, ver = () => app.q('SELECT ver FROM players WHERE id = ?').get(id).ver;
    const vi = () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip;
    return Object.assign(c, { id, chip: vi, mua: (goi = 'nho', them = {}) => c.post('ch/mua', { uid: id, ver: ver(), goi, key: khoa(), ...them }),
      datChip: n => app.q("UPDATE players SET w = json_set(w, '$.chip', ?), ver = ver + 1 WHERE id = ?").run(n, id) });
  };
  const quan = async () => { await setAdmin(app, 'quan_ly', MK); const c = khach(); assert.equal((await c.post('admin/login', { name: 'quan_ly', pass: MK })).status, 200); return c; };
  return { app, khach, nguoi, quan };
}
const nguon = m => m.app.q("SELECT TOTAL(vao) - TOTAL(ra) n FROM nguon_nguoi WHERE nguon = 'cuahang'").get().n;

test('LIVE: không có đường, không có trang, không có bảng, sảnh và quản trị không đổi', async t => {
  const m = await mo(t, false), p = await m.nguoi('nguoi_live', 5000);
  for (const u of [...TEP, 'vanhanh.js', 'hotro.js', 'cuahang.js']) assert.equal((await p.raw(u)).status, 404, u);
  for (const u of ['ht/faq', 'ht/toi', 'ch', 'admin/ht', 'admin/ch']) assert.equal((await p.get(u)).status, 404, u);
  for (const u of ['ht/gui', 'ch/tuoi', 'ch/mua', 'admin/ch/hoan']) assert.equal((await p.post(u)).status, 404, u);
  assert.ok(!Object.keys(m.app.routes).some(k => /\/(ht|ch)(\/|$)/.test(k)));
  for (const u of ['index.html', 'admin.html']) assert.ok(!/vanhanh|hotro|cuahang|Cửa hàng chip|Trợ giúp/.test((await p.raw(u)).chu), u);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'ht!_%' ESCAPE '!' OR name LIKE 'ch!_%' ESCAPE '!'").get().n, 0);
});

test('DEV: trang mở được, có chữ mô phỏng, không có ô nhập thẻ; khách và người thường không vào quản trị', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_dev'), k = m.khach();
  for (const u of TEP) assert.equal((await p.raw(u)).status, 200, u);
  assert.match((await p.raw('index.html')).chu, /vanhanh-sanh\.js/);
  assert.match((await p.raw('admin.html')).chu, /qt-hotro\.html[\s\S]*qt-cuahang\.html/);
  assert.match((await p.raw('cuahang.html')).chu, /MÔ PHỎNG, KHÔNG THU TIỀN/);
  assert.doesNotMatch(doc('cuahang-web.js') + doc('cuahang.html'), /autocomplete="cc|name="(card|so_the|sothe)|cvv|iban|stripe|paypal/i);
  for (const u of ['admin/ht', 'admin/ch', 'admin/ht/baocao']) assert.equal((await p.get(u)).status, 401, u);
  assert.equal((await k.get('ch')).status, 401); assert.equal((await k.get('ht/toi')).status, 401);
  assert.equal((await k.get('ht/faq')).status, 200);
});

test('cửa hàng: phải xác nhận 18+, không nhận thông tin trả tiền, khóa gửi trùng, kịch bản giả lập', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_mua'), q = await m.quan();
  assert.equal((await p.mua()).status, 403, 'chưa xác nhận tuổi');
  assert.equal((await p.post('ch/tuoi', { du18: false })).status, 403);
  assert.equal((await p.post('ch/tuoi', { du18: true })).status, 200);
  for (const la of [{ the: '4111111111111111' }, { cvv: '123' }, { gia: 1 }, { chip: 999999 }]) assert.equal((await p.mua('nho', la)).status, 400, JSON.stringify(la));
  assert.equal(p.chip(), 0); assert.equal(m.app.q('SELECT COUNT(*) n FROM ch_don').get().n, 0);
  const key = khoa(), kq = await Promise.all([1, 2, 3].map(() => p.mua('nho', { key })));
  assert.ok(kq.some(r => r.status === 200)); assert.equal(p.chip(), 50);
  assert.equal((await p.mua('nho', { key })).j.trung, true); assert.equal(p.chip(), 50);
  assert.equal((await p.mua('vua', { key })).status, 409);
  const lan2 = await p.mua(); assert.equal(lan2.status, 409); assert.equal(lan2.j.xacNhan, true);
  for (const kichban of ['huy', 'loi']) assert.equal((await p.mua('nho', { kichban, lan2: true })).status, 200);
  assert.equal(p.chip(), 50);
  const cho = (await p.mua('nho', { kichban: 'cho', lan2: true })).j; assert.equal(p.chip(), 50, 'đang chờ chưa cộng');
  const duyet = () => q.post('admin/ch/cho', { don: cho.don, duyet: true, reason: 'giả lập đã trả' });
  assert.equal((await duyet()).status, 200); assert.equal((await duyet()).status, 400); assert.equal(p.chip(), 100);
  assert.throws(() => m.app.q('DELETE FROM ch_don').run(), /chi them/);
  assert.equal(nguon(m), 100);
  const d = (await q.get('admin/ch')).j; assert.equal(d.doiSoat.lech, 0); assert.equal(d.tong.gop, 100000);
  const { tong } = (await q.get('admin/qt/baocao')).j; assert.deepEqual([tong.nguoi.lech, tong.nguoi.lechSo], [0, 0]);
});

test('cửa hàng: không giao đơn chờ cho tài khoản đã tự xóa, kể cả khi quản trị mở khóa tài khoản đó; hủy đơn vẫn được', async t => {
  const m = await mo(t), p = await m.nguoi('se_xoa'), q = await m.quan(); await p.post('ch/tuoi', { du18: true });
  const don = (await p.mua('nho', { kichban: 'cho' })).j.don, xl = duyet => q.post('admin/ch/cho', { don, duyet, reason: 'giả lập đã trả' }), soDu = () => m.app.q('SELECT chip FROM so_du WHERE pid = ?').get(p.id).chip;
  assert.equal((await p.post('xoataikhoan', { uid: p.id, pass: MK })).status, 200);
  const chan = async () => { const r = await xl(true); assert.equal(r.status, 400, r.chu); assert.match(r.j.error, /đã xóa tài khoản/); assert.deepEqual([p.chip(), soDu(), nguon(m)], [0, 0, 0]); assert.equal(m.app.q('SELECT COUNT(*) n FROM ch_xl').get().n, 0); };
  await chan(); assert.equal((await q.post('admin/player/lock', { id: p.id, locked: false, reason: 'mở nhầm' })).status, 200); await chan();
  assert.equal((await xl(false)).status, 200); assert.equal(p.chip(), 0); assert.equal((await q.get('admin/ch')).j.don.find(d => d.id === don).tt, 'huy');
});

test('cửa hàng: không giao đơn chờ khi tài khoản đang bị khóa; gỡ khóa thì giao được, còn khóa vẫn hủy được', async t => {
  const m = await mo(t), p = await m.nguoi('bi_khoa'), q = await m.quan(); await p.post('ch/tuoi', { du18: true });
  const don = async lan2 => (await p.mua('nho', { kichban: 'cho', lan2 })).j.don, d1 = await don(), d2 = await don(true), xl = (don, duyet) => q.post('admin/ch/cho', { don, duyet, reason: 'giả lập đã trả' }), khoaTk = locked => q.post('admin/player/lock', { id: p.id, locked, reason: 'thử khóa' });
  await khoaTk(true); const r = await xl(d1, true); assert.equal(r.status, 400, r.chu); assert.match(r.j.error, /đang bị khóa/); assert.deepEqual([p.chip(), nguon(m)], [0, 0]);
  assert.equal((await xl(d2, false)).status, 200); await khoaTk(false); assert.equal((await xl(d1, true)).status, 200); assert.deepEqual([p.chip(), nguon(m)], [50, 50]);
});

test('cửa hàng: hạn mức ngày, hạ ngay, nâng phải chờ 24 giờ, tự khóa không mở sớm', async t => {
  const m = await mo(t), p = await m.nguoi('han_muc');
  await p.post('ch/tuoi', { du18: true });
  assert.equal((await p.post('ch/han', { ngay: 20000001, thang: 100000000 })).status, 400, 'quá trần chung');
  assert.equal((await p.mua('lonnhat')).status, 200);
  assert.equal((await p.post('ch/han', { ngay: 1000000, thang: 5000000 })).status, 200); assert.equal((await p.mua('nho', { lan2: true })).status, 400, 'quá hạn mức ngày 1 triệu');
  assert.equal((await p.post('ch/han', { ngay: 100000, thang: 500000 })).status, 200);
  assert.deepEqual((await p.get('ch')).j.han, { ngay: 100000, thang: 500000 });
  assert.ok((await p.post('ch/han', { ngay: 20000000, thang: 100000000 })).j.cho);
  assert.ok((await p.post('ch/han', { ngay: 20000000, thang: 100000000 })).j.cho, 'gửi lại sớm vẫn chờ');
  assert.equal((await p.get('ch')).j.han.ngay, 100000);
  m.app.q('UPDATE ch_nguoi SET cho_luc = ? WHERE pid = ?').run(Date.now() - 1, p.id);
  await p.post('ch/han', { ngay: 20000000, thang: 100000000 });
  assert.equal((await p.get('ch')).j.han.ngay, 20000000);
  assert.equal((await p.post('ch/khoa', { thoi: '30d' })).status, 200);
  await p.post('ch/khoa', { thoi: '24h' });
  assert.ok((await p.get('ch')).j.khoaDen > Date.now() + 29 * NGAY, 'không rút ngắn');
  assert.equal((await p.mua('nho', { lan2: true })).status, 403);
});

test('hoàn đơn: thu đúng chip, không âm, không hoàn hai lần, dưới 18 thì khóa mua', async t => {
  const m = await mo(t), p = await m.nguoi('hoan_don'), q = await m.quan();
  await p.post('ch/tuoi', { du18: true });
  const a = (await p.mua()).j.don, b = (await p.mua('nho', { lan2: true })).j.don;
  const hoan = (don, ly = 'nham') => q.post('admin/ch/hoan', { don, ly, reason: 'khách yêu cầu' });
  const r = await Promise.all([hoan(a), hoan(a)]);
  assert.deepEqual(r.map(x => x.status).sort(), [200, 400]); assert.equal(p.chip(), 50);
  // Da choi mat mot phan: chi thu phan con lai, ghi phan thieu. Chip mat di do choi khong nam trong so cua hang
  p.datChip(15);
  assert.deepEqual((await hoan(b, 'duoi18')).j, { thu: 15, thieu: 35 });
  assert.equal(p.chip(), 0); assert.equal(nguon(m), 35);
  assert.equal((await p.mua('nho', { lan2: true })).status, 403);
  const d = (await q.get('admin/ch')).j;
  assert.equal(d.doiSoat.lech, 0); assert.equal(d.tong.thieu, 35); assert.equal(d.tong.hoan, 2);
  assert.match(JSON.stringify(m.app.q('SELECT * FROM audit').all()), /Hoàn đơn \(mô phỏng\)/);
});

test('quản trị đổi giá gói: kiểm dữ liệu, ghi nhật ký, đơn cũ giữ giá cũ', async t => {
  const m = await mo(t), p = await m.nguoi('mua_gia_cu'), q = await m.quan();
  await p.post('ch/tuoi', { du18: true }); await p.mua();
  assert.equal((await q.post('admin/ch/goi', { goi: [{ id: 'nho', ten: 'Gói Nhỏ', gia: 20000001, chip: 1, bat: true }] })).status, 400);
  assert.equal((await q.post('admin/ch/goi', { goi: [{ id: 'nho', ten: 'Gói Nhỏ', gia: 150000, chip: 150, bat: true }] })).status, 200);
  assert.equal((await p.get('ch')).j.don[0].gia, 50000);
  assert.ok(m.app.q("SELECT 1 FROM audit WHERE action = 'Đổi gói chip (mô phỏng)'").get());
});

test('số thẻ bị từ chối, số thường thì không', () => {
  for (const s of ['4111 1111 1111 1111', 'thẻ 5500-0000-0000-0004 nhé', '378282246310005']) assert.ok(coSoThe(s), s);
  for (const s of ['đơn số 12', 'mua 240000 chip lúc 24/12/2026', '1234567890123']) assert.ok(!coSoThe(s), s);
});

test('số thẻ đi kèm số khác vẫn bị từ chối; ngày tháng và số điện thoại thì không', () => {
  for (const s of ['4111 1111 1111 1111 12/27', '4111-1111-1111-1111 123', 'đơn 12 4111 1111 1111 1111', '4111/1111/1111/1111', '4111  1111  1111  1111', '4111 - 1111 - 1111 - 1111', 'số 2026 4111111111111111 456']) assert.ok(coSoThe(s), s);
  for (const s of ['từ 24/12/2026 - 25/12/2026', 'gọi 0912 345 678 hoặc 0987 654 321', 'đơn 12, 13, 14 ngày 24/12']) assert.ok(!coSoThe(s), s);
});

test('hỗ trợ: gửi, chỉ xem được của mình, ghi chú nội bộ không lộ, trạng thái, mở lại, đánh giá, nhật ký', async t => {
  const m = await mo(t), a = await m.nguoi('khach_a'), b = await m.nguoi('khach_b'), q = await m.quan();
  const gui = (p, them = {}) => p.post('ht/gui', { loai: 'loi', tieude: 'Trò bị đứng', noidung: 'Vòng quay đứng giữa chừng.', ...them });
  assert.equal((await gui(a, { noidung: 'thẻ của tôi 4111111111111111' })).status, 400);
  assert.equal((await gui(a, { loai: 'constructor' })).status, 400);
  const id = (await gui(a)).j.id;
  assert.equal((await b.get('ht/toi')).j.ds.length, 0);
  assert.equal((await b.post('ht/them', { id, noidung: 'chen vào' })).status, 404);
  assert.equal((await b.post('ht/danhgia', { id, sao: 1 })).status, 404);
  const tl = (noidung, noibo, tt) => q.post('admin/ht/traloi', { id, noidung, noibo, ...(tt && { tt }) });
  assert.equal((await tl('Khách này hay phàn nàn', true)).status, 200);
  assert.equal((await tl('Trò [tên] có lỗi.', false)).status, 400, 'còn chỗ trống của mẫu');
  assert.equal((await tl('Đã sửa rồi bạn nhé.', false, 'xong')).status, 200);
  let p = (await a.get('ht/toi')).j.ds[0];
  assert.equal(p.tt, 'xong'); assert.equal(p.tin.length, 2); assert.doesNotMatch(JSON.stringify(p), /phàn nàn|quan_ly/);
  assert.equal((await a.post('ht/danhgia', { id, sao: 5 })).status, 200);
  assert.equal((await a.post('ht/danhgia', { id, sao: 1 })).status, 400);
  assert.equal((await a.post('ht/them', { id, noidung: 'Vẫn còn bị.' })).status, 200);
  p = (await a.get('ht/toi')).j.ds[0]; assert.equal(p.tt, 'dang');
  assert.equal((await q.post('admin/ht/sua', { id, nguoi: 'khong_co' })).status, 400);
  assert.equal((await q.post('admin/ht/sua', { id, nguoi: 'quan_ly', muc: 'khan' })).status, 200);
  const x = (await q.get('admin/ht/phieu?id=' + id)).j;
  assert.equal(x.phieu.hanx - x.phieu.luc, NGAY); assert.equal(x.phieu.molai, 1); assert.ok(x.log.length >= 6);
  assert.throws(() => m.app.q('DELETE FROM ht_log').run(), /chi them/);
  assert.throws(() => m.app.q("UPDATE ht_tin SET nd = ''").run(), /chi them/);
  const bc = (await q.get('admin/ht/baocao')).j; assert.equal(bc.so, 1); assert.equal(bc.traDungHan, 100); assert.equal(bc.moLai, 100);
});

test('hỗ trợ: giới hạn gửi, hạn xử lý và quá hạn, tự đóng khi chờ quá 7 ngày, 20 phiếu mẫu', async t => {
  const m = await mo(t), a = await m.nguoi('khach_a'), q = await m.quan();
  let lan = 0; const gui = () => a.post('ht/gui', { loai: 'muaHang', tieude: `Chưa thấy chip ${++lan}`, noidung: 'Tôi mua mà chưa thấy chip.' });
  for (let i = 0; i < 5; i++) assert.equal((await gui()).status, 200);
  assert.equal((await gui()).status, 429);
  const [p] = (await q.get('admin/ht?tt=mo')).j.ds;
  assert.equal(p.muc, 'cao'); assert.equal(p.han1 - p.luc, 4 * 36e5); assert.equal(p.tre, false);
  m.app.q('UPDATE ht_phieu SET han1 = ? WHERE id = ?').run(Date.now() - 1, p.id);
  assert.equal((await q.get('admin/ht?tre=1')).j.ds.length, 1);
  await q.post('admin/ht/traloi', { id: p.id, noidung: 'Bạn gửi giúp mã đơn.', noibo: false });
  m.app.q('UPDATE ht_phieu SET cho_tu = ? WHERE id = ?').run(Date.now() - 8 * NGAY, p.id);
  assert.equal((await q.get('admin/ht/phieu?id=' + p.id)).j.phieu.tt, 'cho');
  await q.get('admin/ht');
  assert.equal((await q.get('admin/ht/phieu?id=' + p.id)).j.phieu.tt, 'dong');
  assert.equal((await q.post('admin/ht/phieumau')).j.so, 20);
  assert.equal((await q.post('admin/ht/phieumau')).status, 400);
  assert.equal((await q.get('admin/ht?muc=khan')).j.ds.length, 5, '2 dưới 18, 2 kiểm soát, 1 bị chiếm');
  assert.equal((await q.get('admin/ht/mau')).j.ds.length, 12);
});

test('tiếng Anh: mọi chuỗi của người chơi ở hai trang đều dịch được, không đè nghĩa của g/en.js', () => {
  const c = { localStorage: { getItem: () => 'vi' }, window: {} };
  vm.createContext(c);
  vm.runInContext(doc('g/en.js') + ';this.goc = new Map(enMap);', c);
  vm.runInContext(doc('vanhanh-dich.js') + ';this.enDich = enDich; this.tu = VH_TU;', c);
  const dong = c.tu.trim().split('\n');
  for (const l of dong) { const [vi, en, du] = l.split('|'); assert.ok(vi && en && du === undefined, l); assert.equal(vi.split('#').length, en.split('#').length, l); assert.ok(!c.goc.has(vi) || c.goc.get(vi) === en, 'đè: ' + vi); }
  assert.equal(new Set(dong.map(l => l.split('|')[0])).size, dong.length, 'khóa trùng');
  const thu = [...FAQ.flat(), ...Object.values(LOAI).map(x => x[0]), 'Hôm nay đã dùng 0 / 20.000.000 đ', 'Đã nhận yêu cầu số 12. Chúng tôi sẽ trả lời trước hạn ghi trong yêu cầu.', 'Đừng gửi số thẻ hay thông tin trả tiền. Hãy xóa dãy số đó rồi gửi lại.',
    ...['hotro.html', 'cuahang.html'].flatMap(f => [...doc(f).split('<main>')[1].matchAll(/>([^<>]+)</g)].map(x => x[1])),
    // Moi thong bao loi nguoi choi co the gap, lay thang tu ma may chu
    ...[...doc('cuahang.js').split("'GET /api/admin/ch'")[0].matchAll(/loi\(\d+, '([^']+)'/g)].map(x => x[1]), ...[...doc('hotro.js').split("'GET /api/admin/ht'")[0].matchAll(/loi\(\d+, '([^']+)'/g)].map(x => x[1])];
  for (const s of thu) assert.doesNotMatch(c.enDich(s), /[ăâđêôơưạ-ỹ]/i, s);
});

test('tự xóa tài khoản: tin và nhật ký hỗ trợ không còn giữ tên khách', async t => {
  const m = await mo(t), p = await m.nguoi('khach_xoa'), q = await m.quan();
  const id = (await p.post('ht/gui', { loai: 'khac', tieude: 'Câu hỏi thử', noidung: 'Nội dung câu hỏi thử.' })).j.id;
  const xem = async () => (await q.get('admin/ht/phieu?id=' + id)).j;
  assert.equal((await xem()).tin[0].ai, 'khach_xoa');
  assert.equal((await p.post('xoataikhoan', { uid: p.id, pass: MK })).status, 200);
  assert.doesNotMatch(JSON.stringify(m.app.q('SELECT ai FROM ht_tin UNION ALL SELECT ai FROM ht_log').all()), /khach_xoa/);
  const r = await xem();
  assert.doesNotMatch(JSON.stringify([r.tin, r.log, r.khach]), /khach_xoa/);
});

test('cửa hàng: không hoàn đơn khi khách đang gửi chip ở Casino Live mà ví không đủ để thu; trẻ em mua thì vẫn hoàn', async t => {
  const m = await mo(t), p = await m.nguoi('gui_live'), q = await m.quan(); await p.post('ch/tuoi', { du18: true });
  const don = (await p.mua('lonnhat')).j.don, ver = () => m.app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, hoan = (x, ly) => q.post('admin/ch/hoan', { don: x, ly, reason: 'khách yêu cầu' });
  const r = await p.post('live/nap', { uid: p.id, ver: ver(), so: 900 }); assert.equal(r.status, 200, r.chu); assert.equal(p.chip(), 100);
  const k = await hoan(don, 'nham'); assert.equal(k.status, 400); assert.match(k.j.error, /900 chip ở bàn Casino Live/); assert.equal(p.chip(), 100); assert.equal(m.app.q('SELECT COUNT(*) n FROM ch_hoan').get().n, 0);
  const v = await p.post('live/rut', { uid: p.id, ver: ver() }); assert.equal(v.status, 200, v.chu);
  const kq = await Promise.all([1, 2, 3].map(() => hoan(don, 'nham'))); assert.deepEqual(kq.map(x => x.status).sort(), [200, 400, 400]); assert.equal(p.chip(), 0);
  const hai = (await p.mua('lonnhat')).j.don; assert.equal((await p.post('live/nap', { uid: p.id, ver: ver(), so: 900 })).status, 200);
  assert.deepEqual((await hoan(hai, 'duoi18')).j, { thu: 100, thieu: 900 }); assert.equal((await q.get('admin/ch')).j.doiSoat.lech, 0);
});

test('giao đơn chờ gửi song song chỉ cộng một lần; không thấy đơn của người khác', async t => {
  const m = await mo(t), a = await m.nguoi('khach_a'), b = await m.nguoi('khach_b'), q = await m.quan(); await a.post('ch/tuoi', { du18: true });
  const don = (await a.mua('nho', { kichban: 'cho' })).j.don, xl = duyet => q.post('admin/ch/cho', { don, duyet, reason: 'giả lập đã trả' });
  assert.deepEqual((await Promise.all([xl(true), xl(true), xl(false)])).map(r => r.status).sort(), [200, 400, 400]); assert.equal(a.chip(), 50); assert.equal(nguon(m), 50);
  assert.equal((await b.get('ch')).j.don.length, 0); assert.equal((await b.post('ch/mua', { uid: a.id, ver: 0, goi: 'nho', key: khoa() })).status, 409);
});

test('trường chọn gửi dạng mảng thì báo 400, không thành lỗi máy chủ; mã gói phải là chuỗi', async t => {
  const m = await mo(t), p = await m.nguoi('gui_mang'), q = await m.quan(); await p.post('ch/tuoi', { du18: true });
  const don = (await p.mua()).j.don, ma = async r => assert.equal((await r).status, 400);
  await ma(p.mua('nho', { kichban: ['ok'], lan2: true })); await ma(p.post('ch/khoa', { thoi: ['mai'] })); assert.equal((await p.get('ch')).j.khoaDen, 0);
  await ma(p.post('ht/gui', { loai: ['loi'], tieude: 'Trò bị đứng', noidung: 'Vòng quay đứng giữa chừng.' }));
  const id = (await p.post('ht/gui', { loai: 'loi', tieude: 'Trò bị đứng', noidung: 'Vòng quay đứng giữa chừng.' })).j.id;
  await ma(q.post('admin/ch/hoan', { don, ly: ['nham'], reason: 'thử mảng' }));
  for (const x of [{ tt: ['xong'] }, { muc: ['khan'] }, { loai: ['khac'] }]) await ma(q.post('admin/ht/sua', { id, ...x }));
  await ma(q.post('admin/ht/traloi', { id, noidung: 'Đã sửa.', noibo: false, tt: ['xong'] }));
  for (const x of [['nho'], null, 12, undefined]) await ma(q.post('admin/ch/goi', { goi: [{ id: x, ten: 'Gói Nhỏ', gia: 99, chip: 10000, bat: true }] }));
});

test('trang hỗ trợ: vai chỉ xem không có nút trả lời, sửa phiếu; nút khóa trong lúc gửi', async () => {
  const phieu = { id: 1, tieude: '<img src=x onerror=1>', tt: 'moi', muc: 'cao', loai: 'loi', nguoi: '', luc: 1, han1: 2, hanx: 3 }, nut = [{ disabled: false }, { disabled: false }];
  const dung = quyen => {
    const o = {}, c = vm.createContext({ URLSearchParams, Date, location: { pathname: '/qt-hotro.html' }, document: { getElementById: id => o[id] ??= { elements: { mau: {}, id: {} }, scrollIntoView() {} }, querySelectorAll: s => s.startsWith('button') ? nut.filter(b => !b.disabled) : [] },
      fetch: async u => ({ ok: true, json: async () => /admin\/me/.test(u) ? { quyen } : /\/mau/.test(u) ? { ds: [] } : /\/phieu/.test(u) ? { phieu, khach: null, log: [], tin: [{ at: 1, vai: 'khach', ai: '<b>', nd: '<script>' }] } : { loai: { loi: ['Lỗi'] }, muc: { cao: 'Cao' }, tt: { moi: 'Mới' }, admin: [], toi: 'nv', suaMau: false, dem: {}, ds: [], tong: 0 } }) });
    vm.runInContext(doc('vanhanh-chung.js') + ';' + doc('giuchu.js') + ';' + doc('qt-hotro.js') + ';mo = 1; this.tai = tai; this.lam = lam;', c); return { o, c };
  };
  const xem = ['GET ht', 'GET ht/phieu', 'GET ht/mau', 'GET ht/baocao'];
  for (const [quyen, co] of [[xem, false], [[...xem, 'POST ht/sua', 'POST ht/traloi'], true], [undefined, true]]) {
    const { o, c } = dung(quyen); await c.tai(); const h = o.noi.innerHTML; assert.match(h, /&lt;script&gt;/); assert.doesNotMatch(h, /<script|<img/);
    for (const id of ['sua', 'tl', 'nhan']) assert.equal(h.includes(`id="${id}"`), co, `${id} ${quyen}`);
  }
  const { c } = dung(undefined); await c.tai(); let xong; const cho = c.lam(() => new Promise(r => { xong = r; }), 'Đã gửi.'); assert.deepEqual(nut.map(b => b.disabled), [true, true]); xong(); await cho; assert.deepEqual(nut.map(b => b.disabled), [false, false]);
});

test('khiếu nại ván: biên lai ghi phiên bản luật, chỉ chủ ván gửi được, không gửi đúp, giữ giới hạn sẵn có, hỗ trợ thấy mã ván', async t => {
  const { PHIEN } = require('../tinhlai.js');
  const m = await mo(t), a = await m.nguoi('chu_van', 1e6), b = await m.nguoi('nguoi_khac', 1e6), q = await m.quan();
  a.datChip(1e6);
  const ver = () => m.app.q('SELECT ver FROM players WHERE id = ?').get(a.id).ver;
  const dat = async () => { const r = await a.post('choi', { uid: a.id, ver: ver(), ma: khoa(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 } }); assert.equal(r.status, 200, r.chu); };
  await dat(); await dat();
  const [v1, v2] = (await a.get('bienlai')).j.ds.map(x => x.van);
  assert.equal((await a.get('bienlai/mot?van=' + v1)).j.phien, PHIEN);
  // Phien ban la cua luc mo van, khong phai cua may chu luc xem; van bi ep van ghi; van cu khong co thi null
  m.app.q("UPDATE choi_van SET cb = json_set(cb, '$.luat', 'cu', '$.ap.luat', 'cu', '$.ep', json('true')) WHERE van = ?").run(v2);
  assert.equal((await a.get('bienlai/mot?van=' + v2)).j.phien, 'cu');
  m.app.q('UPDATE choi_van SET cb = NULL WHERE van = ?').run(v2);
  assert.equal((await a.get('bienlai/mot?van=' + v2)).j.phien, null);

  const gui = (ai, them) => ai.post('ht/gui', { loai: 'khieuNai', tieude: 'Khiếu nại ván này', noidung: 'Tôi không đồng ý với kết quả.', ...them });
  assert.equal((await gui(m.khach(), { van: v1 })).status, 401);
  assert.equal((await gui(b, { van: v1 })).status, 404, 'ván của người khác');
  for (const van of ['khong-co', 'live:longho:1', '', 5, [v1], 'x'.repeat(101)]) assert.equal((await gui(a, { van })).status, 404, String(van));
  assert.equal((await gui(a, { van: v1, loai: 'khac' })).status, 400);
  assert.equal(m.app.q('SELECT COUNT(*) n FROM ht_phieu').get().n, 0);
  const kq = await Promise.all([1, 2, 3].map(() => gui(a, { van: v1 })));
  assert.deepEqual(kq.map(r => r.status).sort(), [200, 409, 409]);
  const { id } = kq.find(r => r.status === 200).j;
  assert.ok(kq.find(r => r.status === 409).j.error.includes(`số ${id}.`));
  assert.equal(m.app.q('SELECT COUNT(*) n FROM ht_phieu').get().n, 1);
  // Van Live cua minh: nhan; cua nguoi khac: khong
  m.app.q("INSERT INTO lv_cuoc(van, ban, pid, cua, dat) VALUES(123, 'longho', ?, '{}', 100)").run(a.id);
  assert.equal((await gui(b, { van: 'live:longho:123' })).status, 404);
  assert.equal((await gui(a, { van: 'live:longho:123' })).status, 200);
  for (const van of ['live:longho:0123', 'live:longho:0000000000000123']) assert.equal((await gui(a, { van })).status, 404, 'cách viết khác của cùng ván'); // khong lach duoc mot van mot phieu
  assert.equal((await gui(a, { van: 'live:longho:123' })).status, 409);

  assert.equal((await a.get('ht/toi')).j.ds.find(p => p.id === id).van, v1);
  assert.equal((await q.get('admin/ht/phieu?id=' + id)).j.phieu.van, v1);
  assert.deepEqual((await q.get('admin/ht?q=' + v1)).j.ds.map(p => p.id), [id]);
  // Gioi han 5 yeu cau cua ho tro tinh ca khieu nai van
  for (let i = 0; i < 3; i++) assert.equal((await gui(a, { loai: 'khac', tieude: `Hỏi thêm ${i}` })).status, 200);
  await dat();
  const v3 = (await a.get('bienlai')).j.ds[0].van;
  assert.equal((await gui(a, { van: v3 })).status, 429);
  // Chu moi co ban dich tieng Anh
  const c = { localStorage: { getItem: () => 'en' }, window: {}, NodeFilter: {}, document: { documentElement: {}, body: {}, createTreeWalker: () => ({ nextNode: () => false }), addEventListener() {} } };
  vm.createContext(c); vm.runInContext(doc('g/en.js').replace("if (NGU !== 'vi' && typeof document", "if (false && typeof document") + doc('vanhanh-dich.js') + ';this.enDich=enDich', c);
  for (const s of ['Phiên bản luật:', 'Ván này không ghi phiên bản luật.', 'Khiếu nại ván này', 'Ván này đã có yêu cầu số 7. Hãy trả lời thêm trong yêu cầu đó.', 'Không có ván này, hoặc ván đã quá hạn giữ.', 'Khiếu nại ván phải chọn loại Khiếu nại ván chơi.', 'Mã ván']) assert.doesNotMatch(c.enDich(s), /[ăâđêôơưạ-ỹ]/i, s);
});

test('trang cũ không đè cái mới: mua gói vừa đổi giá, quản trị lưu gói, nhân viên lưu phiếu khách vừa trả lời; gửi lại cùng nội dung không ra phiếu thứ hai', async t => {
  const m = await mo(t), a = await m.nguoi('khach_cu'), q = await m.quan(); await a.post('ch/tuoi', { du18: true });
  const g = (await a.get('ch')).j.goi.find(x => x.id === 'nho'), cu = (await q.get('admin/ch')).j, moi = cu.goi.map(x => x.id === 'nho' ? { ...x, gia: 100000, chip: 100 } : x);
  assert.equal((await q.post('admin/ch/goi', { cu: cu.cuGoi, goi: moi })).status, 200); assert.equal((await q.post('admin/ch/goi', { cu: cu.cuGoi, goi: cu.goi })).status, 409, 'trang quản trị cũ');
  let r = await a.mua('nho', { dau: g.dau }); assert.equal(r.status, 409); assert.match(r.j.error, /vừa đổi giá/); assert.equal(m.app.q('SELECT COUNT(*) n FROM ch_don').get().n, 0);
  const key = khoa(), dau = (await a.get('ch')).j.goi.find(x => x.id === 'nho').dau; assert.equal((await a.mua('nho', { dau, key })).status, 200);
  await q.post('admin/ch/goi', { goi: cu.goi }); assert.equal((await a.mua('nho', { dau, key })).j.trung, true, 'gửi lại đơn cũ sau khi đổi giá vẫn trả đơn cũ');
  const yc = { loai: 'muaHang', tieude: 'Chưa thấy chip', noidung: 'Tôi mua mà chưa thấy chip.' }, id = (await a.post('ht/gui', yc)).j.id; assert.equal((await a.post('ht/gui', yc)).j.id, id); assert.equal(m.app.q('SELECT COUNT(*) n FROM ht_phieu').get().n, 1);
  assert.equal((await q.post('admin/ht/traloi', { id, noidung: 'Bạn gửi giúp mã đơn.', noibo: false })).status, 200); const { thay } = (await q.get('admin/ht/phieu?id=' + id)).j.phieu;
  for (let i = 0; i < 2; i++) assert.equal((await a.post('ht/them', { id, noidung: 'Mã đơn là 12.' })).status, 200); assert.equal(m.app.q("SELECT COUNT(*) n FROM ht_tin WHERE vai = 'khach'").get().n, 2);
  assert.equal((await q.post('admin/ht/sua', { id, thay, tt: 'cho', muc: 'cao' })).status, 409); assert.equal((await q.post('admin/ht/traloi', { id, thay, noidung: 'Đã rõ, cảm ơn bạn.', noibo: false, tt: 'xong' })).status, 409);
  assert.equal((await q.get('admin/ht/phieu?id=' + id)).j.phieu.tt, 'dang'); assert.equal((await q.post('admin/ht/sua', { id, thay: (await q.get('admin/ht/phieu?id=' + id)).j.phieu.thay, tt: 'xong' })).status, 200);
  const mau = (await q.get('admin/ht/mau')).j.ds[0], cuMau = `${mau.ten}\n${mau.nd}`, luuMau = b => q.post('admin/ht/mau', { id: mau.id, cu: cuMau, ten: mau.ten, noidung: 'Nội dung vừa sửa.', ...b });
  assert.equal((await luuMau()).status, 200); assert.equal((await luuMau({ noidung: 'Từ trang cũ.' })).status, 409); assert.equal((await luuMau({ xoa: true })).status, 409);
  assert.equal((await q.get('admin/ht/mau')).j.ds.find(x => x.id === mau.id).nd, 'Nội dung vừa sửa.');
  // Hai nhan vien: nguoi kia vua luu thi trang mo tu truoc bi bao, phieu khong ve lai trang thai cu
  const x = (await q.get('admin/ht/phieu?id=' + id)).j.phieu.thay; assert.equal((await q.post('admin/ht/sua', { id, thay: x, muc: 'khan' })).status, 200); const y = (await q.get('admin/ht/phieu?id=' + id)).j.phieu.thay;
  await q.post('admin/ht/traloi', { id, noidung: 'Đã xem.', noibo: true }); assert.equal((await q.get('admin/ht/phieu?id=' + id)).j.phieu.thay, y, 'ghi chú nội bộ không làm người khác phải đọc lại');
  r = await q.post('admin/ht/sua', { id, thay: x, tt: 'cho' }); assert.equal(r.status, 409); assert.match(r.j.error, /người khác xử lý/); assert.equal((await q.get('admin/ht/phieu?id=' + id)).j.phieu.tt, 'xong');
});

test('hỗ trợ: mức 60 tin/giờ theo phiếu mở từ khung chat, đặt tiêu đề "Chat hỗ trợ" ở biểu mẫu thì vẫn 10', async t => {
  const m = await mo(t), a = await m.nguoi('khach_a'), b = await m.nguoi('khach_b');
  for (const [p, them, muoiMot] of [[a, {}, 429], [b, { chat: true }, 200]]) {
    const id = (await p.post('ht/gui', { loai: 'khac', tieude: 'Chat hỗ trợ', noidung: 'Chat hỗ trợ: chào bạn.', ...them })).j.id;
    assert.equal((await p.get('ht/toi')).j.ds[0].chat, !!them.chat);
    const tin = i => p.post('ht/them', { id, noidung: `tin số ${i}` }).then(r => r.status);
    for (let i = 1; i <= 10; i++) assert.equal(await tin(i), 200);
    assert.equal(await tin(11), muoiMot);
  }
  assert.match(doc('dev/khung.js'), /tieude: TIEUDE, chat: true/);
});

test('hỗ trợ: CSDL cũ chưa có cột chat thì phiếu mở từ khung chat được đánh dấu lại một lần', async t => {
  const { DatabaseSync } = require('node:sqlite'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vh-cu-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let app = taoDev({ dir });
  const them = (tieude, van) => app.q("INSERT INTO ht_phieu(pid, loai, muc, tieude, tt, luc, han1, hanx, capnhat, van) VALUES(1, 'khac', 'thuong', ?, 'dang', 0, 0, 0, 0, ?)").run(tieude, van);
  them('Chat hỗ trợ', null); them('Hỏi về điểm', null);
  await app.close();
  const d = new DatabaseSync(path.join(dir, 'omegavi.db')); d.exec('ALTER TABLE ht_phieu DROP COLUMN chat'); d.close();
  app = taoDev({ dir });
  assert.deepEqual(app.q('SELECT chat FROM ht_phieu ORDER BY id').all().map(x => x.chat), [1, 0]);
  await app.close();
});
