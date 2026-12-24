// Marketing mo phong (marketing.js): chi ban DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js'), MK = require('../marketing.js'), { cong } = require('../baocao-tinh.js');
const PASS = 'mat-khau-thu-1', hom = () => new Date().toLocaleDateString('sv');

async function mo(t, dev = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mk-')), app = (dev ? taoDev : create)({ dir });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(b && { 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }), s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; }; return { raw: p => g('GET', p), get: p => g('GET', 'api/' + p), post: (p, b = {}) => g('POST', 'api/' + p, b) }; };
  const quan = async (vai = 'chu') => { const ten = 'nv_' + vai; await setAdmin(app, ten, PASS); app.q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: PASS })).status, 200); return Object.assign(c, { mk: (p, b) => c.post('admin/mk/' + p, b), xem: async () => (await c.get('admin/mk')).j }); };
  return { app, khach, quan };
}
const CD = x => ({ ten: 'Thử kênh một', kenh: 'google', nuoc: 'CA', tuoi: 18, nsNgay: 10000, tu: cong(hom(), -40), den: cong(hom(), 5), mau: 'Sảnh 39 trò giải trí cho người lớn.', ...x });
const DUYET = { ma: 'CA', luat: true, moBan: true, kenh: ['google'], reason: 'thử nghiệm' };
const DUONG = ['cd', 'bat', 'xoa', 'ngay', 'mau', 'nuoc'];
const loi = async (p, re) => { const r = await p; assert.equal(r.status, 400, r.chu); assert.match(r.j.error, re); };
const dong = (day, x) => ({ day, chi: 0, moi: 0, ve: [null, null, null], thu: 0, ns: 1000, ...x });

test('LIVE: không có đường, trang, bảng hay liên kết', async t => {
  const m = await mo(t, false), k = m.khach();
  for (const u of ['qt-marketing.html', 'qt-marketing.js', 'marketing.js']) assert.equal((await k.raw(u)).status, 404, u);
  assert.ok(!Object.keys(m.app.routes).some(r => /\/mk(\/|$)/.test(r))); assert.doesNotMatch((await k.raw('admin.html')).chu, /marketing/i);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'mk!_%' ESCAPE '!'").get().n, 0);
});

test('quyền: Chủ, Quản lý sửa; Kế toán chỉ xem; Hỗ trợ, khách không vào', async t => {
  const m = await mo(t), k = m.khach(), [ql, kt, ht] = [await m.quan('quanly'), await m.quan('ketoan'), await m.quan('hotro')];
  assert.match((await k.raw('qt-marketing.html')).chu, /MÔ PHỎNG[^]*phong\.js|phong\.js[^]*MÔ PHỎNG/); assert.match((await k.raw('admin.html')).chu, /href="qt-marketing\.html" data-vai="quanly ketoan"/);
  assert.equal((await k.get('admin/mk')).status, 401); assert.equal((await ht.get('admin/mk')).status, 403);
  for (const d of DUONG) { assert.equal((await k.post('admin/mk/' + d)).status, 401, d); for (const x of [kt, ht]) assert.equal((await x.mk(d, {})).status, 403, d); assert.equal((await ql.mk(d, {})).status, 400, d); }
  assert.equal((await kt.xem()).sua, false); assert.equal((await ql.xem()).sua, true); assert.equal((await ql.mk('cd', CD())).status, 200); assert.equal((await (await m.quan()).mk('cd', CD())).status, 200);
});

test('nước: cấm thì không lưu, chưa đủ ba điều thì không bật, rút duyệt thì dừng ngay', async t => {
  const m = await mo(t), q = await m.quan();
  await loi(q.mk('cd', CD({ nuoc: 'VN' })), /Việt Nam/); await loi(q.mk('cd', CD({ nuoc: 'TH' })), /Thái Lan/); await loi(q.mk('cd', CD({ nuoc: 'JP' })), /danh sách cho phép/); await loi(q.mk('cd', CD({ nuoc: '__proto__' })), /danh sách cho phép/);
  await loi(q.mk('nuoc', { ...DUYET, ma: 'VN' }), /Việt Nam/);
  const { id } = (await q.mk('cd', CD())).j, bat = () => q.mk('bat', { id, bat: true });
  await loi(bat(), /luật sư chưa duyệt, chưa mở bán, kênh Google Ads/);
  for (const thieu of [{ luat: false }, { moBan: false }, { kenh: ['meta'] }]) { assert.equal((await q.mk('nuoc', { ...DUYET, ...thieu })).status, 200); await loi(bat(), /chưa được duyệt/); }
  await loi(q.mk('ngay', { id, day: hom(), chi: 1, moi: 0, ve: [null, null, null], thu: 0 }), /chưa từng bật/);
  await q.mk('nuoc', DUYET); assert.equal((await bat()).status, 200); assert.equal((await q.xem()).cd[0].tt, 'Đang chạy');
  await loi(q.mk('cd', CD({ id, nuoc: 'AU' })), /không đổi kênh, nước/); await loi(q.mk('xoa', { id }), /chưa từng bật/);
  assert.deepEqual((await q.mk('nuoc', { ...DUYET, luat: false })).j.dung, [id]); assert.equal((await q.xem()).cd[0].bat, false); await loi(bat(), /luật sư/);
  const cu = (await q.mk('cd', CD({ den: cong(hom(), -1) }))).j.id; await q.mk('nuoc', DUYET); await loi(q.mk('bat', { id: cu, bat: true }), /hết ngày/); assert.equal((await q.mk('xoa', { id: cu })).status, 200);
});

test('duyệt nước chỉ Chủ; Quản lý không thêm được điều nào nhưng bỏ duyệt được', async t => {
  const m = await mo(t), chu = await m.quan(), ql = await m.quan('quanly'), { id } = (await ql.mk('cd', CD())).j, xem = async () => (await ql.xem()).nuoc.find(n => n.ma === 'CA'), khong = { ...DUYET, luat: false, moBan: false, kenh: [] };
  for (const x of [{ luat: true }, { moBan: true }, { kenh: ['google'] }]) assert.equal((await ql.mk('nuoc', { ...khong, ...x })).status, 403); assert.equal((await xem()).at, null);
  assert.equal((await chu.mk('nuoc', DUYET)).status, 200); assert.equal((await ql.mk('bat', { id, bat: true })).status, 200);
  assert.equal((await ql.mk('nuoc', { ...DUYET, moBan: false, kenh: ['google', 'meta'] })).status, 403, 'bỏ một điều kèm thêm điều khác'); assert.equal((await xem()).moBan, true);
  assert.deepEqual((await ql.mk('nuoc', { ...DUYET, luat: false })).j.dung, [id]); assert.equal((await ql.mk('nuoc', DUYET)).status, 403, 'bỏ rồi thì không tự duyệt lại');
});

test('nội dung: không nhắm dưới 18, người tự khóa, không hứa tiền', async t => {
  for (const s of ['Trò vui cho trẻ em', 'cho hoc sinh', 'Dành cho 16 tuổi', 'từ 13-20 tuổi', 'Kids love it', 'TRẺ\u200b EM', 'Mời người đang tự khóa quay lại', 'mời bạn tự  khoá', 'Chơi là có tiền', 'kiem tien moi ngay', 'Trẻ em'.normalize('NFD')]) assert.ok(MK.loiNoiDung(s), s);
  for (const s of ['Sảnh 39 trò cho người từ 18 tuổi', 'Tìm từ khóa OmegaVI', 'Eighteen plus, canteen', 'Tiến Lên, Phỏm, Bầu Cua']) assert.equal(MK.loiNoiDung(s), '', s);
  const m = await mo(t), q = await m.quan();
  for (const tuoi of [17, 0, '18', null]) await loi(q.mk('cd', CD({ tuoi })), /từ 18 tuổi/);
  await loi(q.mk('cd', CD({ mau: 'Trò chơi cho học sinh' })), /dưới 18/); await loi(q.mk('cd', CD({ ten: 'Gọi người tự khóa' })), /tự khóa/);
});

test('phép tính khớp tính tay: quay lại, chi phí mỗi người mới, hoàn vốn', () => {
  const nay = '2026-12-24', ds = [dong('2026-11-01', { chi: 1000, moi: 10, ve: [4, 2, 1] }), dong('2026-11-02', { chi: 2000, moi: 20, ve: [5, null, 0] }), dong('2026-12-23', { chi: 600, moi: 6 })];
  const r = MK.tinh(ds, nay); assert.equal(r.giaMoi, 100); assert.equal(r.hoi, 0);
  assert.deepEqual(r.giu, [{ nguoi: 30, ve: 9, thieu: 0 }, { nguoi: 10, ve: 2, thieu: 1 }, { nguoi: 30, ve: 1, thieu: 0 }]); // 23/12 chua qua mot ngay; 02/11 chua nhap so 7 ngay nen khong tinh la 0
  assert.deepEqual(MK.tinh([], nay).giu.map(g => g.ve), [null, null, null]); assert.equal(MK.tinh([], nay).giaMoi, null);
  assert.deepEqual(MK.hoanVon([], '2026-11-01'), { tt: 'chua' }); assert.deepEqual(MK.hoanVon(ds, '2026-11-01'), { tt: 'khong' });
  // Chi 850, thu 1000 tru phi 15% = 850: vua du o ngay thu 3
  const du = [dong('2026-11-01', { chi: 850 }), dong('2026-11-03', { thu: 1000 })]; assert.deepEqual(MK.hoanVon(du, '2026-11-01'), { tt: 'xong', ngay: 3 });
  assert.equal(MK.hoanVon([...du, dong('2026-11-04', { chi: 1 })], '2026-11-01').tt, 'uoc', 'chi tiếp thì chưa hoàn vốn');
  // Con thieu 850, thu 100 trong 2 ngay = 42,5 moi ngay: them 20 ngay
  assert.deepEqual(MK.hoanVon([dong('2026-11-01', { chi: 935 }), dong('2026-11-02', { thu: 100 })], '2026-11-01'), { tt: 'uoc', ngay: 22 });
});

test('cảnh báo vượt ngân sách theo mức lúc ghi; luật dừng sau 30 ngày', async t => {
  const c = (x, tu = '2026-12-20') => MK.canhBao([dong('2026-12-24', x)], tu, '2026-12-24').map(y => y.nd);
  assert.deepEqual(c({ chi: 799 }), []); assert.match(c({ chi: 800 })[0], /sắp chạm/); assert.match(c({ chi: 1000 })[0], /sắp chạm/); assert.match(c({ chi: 1001 })[0], /^Vượt ngân sách 1 ngày/);
  assert.equal(c({ chi: 100 }, '2026-11-25').length, 0); assert.equal(c({ chi: 100 }, '2026-11-24').length, 2);
  const m = await mo(t), q = await m.quan(), { id } = (await q.mk('cd', CD())).j; await q.mk('nuoc', DUYET); await q.mk('bat', { id, bat: true });
  const so = x => q.mk('ngay', { id, day: hom(), chi: 12000, moi: 5, ve: [null, null, null], thu: 0, ...x });
  await loi(so({ ve: [1, null, null] }), /Chưa qua 1 ngày/); await loi(so({ day: cong(hom(), 1) }), /Ngày phải/); await loi(so({ day: cong(hom(), -41) }), /Ngày phải/); await loi(so({ day: cong(hom(), -5), ve: [6, null, null] }), /quay lại/); await loi(so({ chi: -1 }), /Chi phí/); await loi(so({ chi: 1.5 }), /Chi phí/);
  assert.equal((await so()).status, 200); assert.equal((await q.mk('cd', CD({ id, nsNgay: 50000 }))).status, 200); assert.equal((await so({ thu: 1 })).status, 200);
  const x = (await q.xem()).cd[0]; assert.match(x.canh[0].nd, /Vượt ngân sách/, 'nâng ngân sách sau không che ngày đã vượt'); assert.equal(x.dong[0].nguon, 'tay'); assert.equal(x.giaMoi, 2400);
});

test('số mẫu: bấm lại ra như cũ, không đè số nhập tay, ba kịch bản xếp đúng thứ tự; gộp kênh và nước khớp tổng; không đụng chip', async t => {
  const m = await mo(t), q = await m.quan(), { id } = (await q.mk('cd', CD())).j; await q.mk('nuoc', DUYET); await loi(q.mk('mau', { id, kb: 'vua' }), /chưa từng bật/); await q.mk('bat', { id, bat: true });
  await q.mk('ngay', { id, day: cong(hom(), -3), chi: 777, moi: 7, ve: [3, null, null], thu: 5 });
  const ra = {}; for (const kb of ['xau', 'vua', 'tot', 'tot']) { assert.equal((await q.mk('mau', { id, kb })).j.n, 40); const d = await q.xem(); if (ra[kb]) assert.deepEqual(d.cd, ra[kb].cd); ra[kb] = d; assert.equal(d.cd[0].dong.find(x => x.nguon === 'tay').chi, 777); }
  assert.ok(ra.xau.tong.giaMoi > ra.vua.tong.giaMoi && ra.vua.tong.giaMoi > ra.tot.tong.giaMoi && ra.xau.tong.hoi < ra.vua.tong.hoi && ra.vua.tong.hoi < ra.tot.tong.hoi);
  assert.ok(ra.tot.tong.giu.every(g => g.ve > 0) && Math.abs(ra.tot.tong.giu[2].ve / ra.tot.tong.giu[2].nguoi - .04) < .01);
  for (const k of ['theoKenh', 'theoNuoc']) { const { ten, so, ...x } = ra.tot[k][0]; assert.equal(so, 1); assert.deepEqual(x, ra.tot.tong); }
  await loi(q.mk('mau', { id, kb: 'constructor' }), /kịch bản/);
  assert.equal(m.app.q('SELECT COUNT(*) n FROM players').get().n, 0); assert.ok(m.app.q("SELECT COUNT(*) n FROM audit WHERE action LIKE '%mô phỏng%'").get().n >= 7);
});
