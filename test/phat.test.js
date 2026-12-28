// Muc phat chip mien phi (phat-dev.js, chi DEV): may chu ap muc va tran, gui song song khong vuot, thong ke khong dem hai lan, LIVE giu nguyen
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { quaTran } = require('../phat-dev.js'), { docPhat, mocSoCai } = require('../phat-so.js');

async function may(t, tao) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phat-')), app = tao({ dir, limits: { register: 1e5, canDuyet: 1e7 } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`, khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; }; };
  const a = khach(); await setAdmin(app, 'quan_ly', 'mat-khau-thu-1'); await a('POST', 'api/admin/login', { name: 'quan_ly', pass: 'mat-khau-thu-1' });
  // Tai khoan thu: tao thang trong co so du lieu (ban DEV dang ky can ma xac nhan), dang nhap bang phien
  let so = 0;
  const nguoi = () => {
    const n = 'thu' + ++so, id = Number(app.q('INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES(?, ?, ?, ?, ?, ?, ?)').run(n, n, Buffer.alloc(16), Buffer.alloc(32), JSON.stringify(blank()), Date.now(), Date.now()).lastInsertRowid), tk = crypto.randomBytes(32).toString('base64url');
    app.q('INSERT INTO sessions(token, kind, uid, expires) VALUES(?, ?, ?, ?)').run(crypto.createHash('sha256').update(tk).digest('hex'), 'p', id, Date.now() + 1e7);
    const cookie = `ov_choi${tao === taoTest ? '' : '_dev'}=${tk}`, goi = async (m, p, b = {}) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie, origin: o, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify({ uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, ...b }) }); return { status: r.status, j: await r.json() }; };
    return { id, goi, vi: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w) };
  };
  const dat = (khoa, muc, them = {}) => a('POST', 'api/admin/phat', { khoa, muc: { bat: true, muc: null, capNguoi: null, capMay: null, ...muc }, reason: 'thử mức', ...them });
  // Nang muc cua nguon khong co tran: phai co nguoi thu hai duyet
  const datDuyet = async (...x) => { const r = await dat(...x); assert.equal(r.status, 409, r.chu); const b = khach(); await setAdmin(app, 'nguoi_hai', 'mat-khau-thu-1'); await b('POST', 'api/admin/login', { name: 'nguoi_hai', pass: 'mat-khau-thu-1' }); return b('POST', 'api/admin/pt/duyet', { id: r.j.choDuyet, ok: true }); };
  return { app, a, khach, nguoi, dat, datDuyet };
}
const taoTest = o => create(o), taoD = o => taoDev(o);
const hom = () => new Date().toLocaleDateString('sv');

test('mô phỏng trần: theo người, theo máy chủ, tắt', () => {
  const ds = [{ day: 'a', pid: 1, n: 100 }, { day: 'a', pid: 1, n: 100 }, { day: 'a', pid: 2, n: 100 }, { day: 'b', pid: 1, n: 100 }];
  assert.equal(quaTran(ds, {}), 400); assert.equal(quaTran(ds, { capNguoi: 100 }), 300); assert.equal(quaTran(ds, { capMay: 200 }), 300); assert.equal(quaTran(ds, { bat: false }), 0);
});

test('điểm danh theo mức từng ngày; gửi song song không vượt trần máy chủ', async t => {
  const m = await may(t, taoD), { app, a, dat } = m;
  assert.equal((await dat('hd:diemdanh', { muc: [200, 300, 300, 300, 300, 300, 900], capMay: 3 * 2000 })).status, 200);
  const l = Array.from({ length: 12 }, m.nguoi), kq = await Promise.all(l.map(p => p.goi('POST', 'checkin')));
  assert.equal(kq.filter(r => r.status === 200).length, 3, JSON.stringify(kq[0].j)); assert.ok(kq.filter(r => r.status !== 200).every(r => r.status === 400 && /hết mức/.test(r.j.error)));
  assert.equal(app.q("SELECT TOTAL(vao) n FROM nguon_ngay WHERE nguon = 'diemdanh'").get().n, 600);
  assert.deepEqual(l.map(p => p.vi().free).filter(Boolean), [200, 200, 200]); assert.ok(l.filter(p => !p.vi().free).every(p => p.vi().day === ''), 'bị từ chối thì chưa tính là đã điểm danh');
  // Cung mot nguoi gui song song: mot lan
  await dat('hd:diemdanh', { muc: [200, 300, 300, 300, 300, 300, 900] });
  const p = m.nguoi(), lap = await Promise.all(Array.from({ length: 6 }, () => p.goi('POST', 'checkin')));
  assert.equal(lap.filter(r => r.status === 200).length, 1); assert.equal(p.vi().free, 200);
  assert.equal((await a('GET', 'api/state')).j.cfg.phat.diemdanh.muc[0], 200);
});

test('sự kiện: mức riêng, trần mỗi người mỗi ngày, trần máy chủ khi song song, tắt thì ẩn khỏi sảnh', async t => {
  const m = await may(t, taoD), { app, a, dat } = m;
  assert.equal((await dat('sk:chao', { muc: [700], capMay: 1400 })).status, 200);
  assert.equal((await a('GET', 'api/state')).j.cfg.promos.find(p => p.id === 'chao').amount, 700);
  const kq = await Promise.all(Array.from({ length: 10 }, m.nguoi).map(p => p.goi('POST', 'claim', { id: 'chao' })));
  assert.deepEqual([kq.filter(r => r.status === 200).length, app.q("SELECT TOTAL(amount) n FROM sk_nhan WHERE promo = 'chao'").get().n, app.q("SELECT COUNT(*) n FROM claims WHERE promo = 'chao'").get().n], [2, 1400, 2]);
  // Tran nhom hoat dong tinh chip quy doi: ma 50 diem = 500 chip
  const p = m.nguoi(), ma = (await a('GET', 'api/admin/config')).j.promos.find(x => x.id === 'ma1').code; // may chu sinh ma ngau nhien cho ma mac dinh
  await dat('hd:maqua', { capNguoi: 499 }); assert.match((await p.goi('POST', 'code', { code: ma })).j.error, /đủ mức/);
  await dat('hd:maqua', { capNguoi: 500 }); assert.equal((await p.goi('POST', 'code', { code: ma })).status, 200);
  await dat('sk:chao', { bat: false });
  assert.ok(!(await a('GET', 'api/state')).j.cfg.promos.some(x => x.id === 'chao')); assert.match((await p.goi('POST', 'claim', { id: 'chao' })).j.error, /tạm dừng/);
});

test('đổi mức: cần lý do, có nhật ký từ mấy lên mấy, hẹn giờ và hủy hẹn, chặn dữ liệu sai', async t => {
  const m = await may(t, taoD), { app, a, dat, datDuyet } = m;
  const mai = Date.now() + 864e5, muc7 = n => Array(7).fill(n);
  assert.equal((await datDuyet('hd:diemdanh', { muc: muc7(5000) }, { tu: mai })).status, 200);
  assert.equal((await a('GET', 'api/state')).j.cfg.phat.diemdanh.muc[0], 1000, 'chưa tới giờ thì giữ mức cũ');
  const cho = (await a('GET', 'api/admin/phat')).j.lichSu[0];
  assert.equal((await a('POST', 'api/admin/phat/huy', { id: cho.id })).status, 200); assert.equal((await a('POST', 'api/admin/phat/huy', { id: cho.id })).status, 400);
  assert.match(app.q("SELECT detail FROM audit WHERE action = 'Đổi mức phát chip'").get().detail, /1\.000.*→.*5\.000.*thử mức/);
  for (const [khoa, muc, them] of [['hd:diemdanh', { muc: muc7(-1) }], ['hd:diemdanh', { muc: [1] }], ['hd:diemdanh', { muc: muc7(1.5) }], ['hd:vongquay', { muc: [15, 20, 30, 50, 80, 100] }], ['hd:sukien', { capMay: -1 }], ['hd:sukien', { capMay: 5 }, { reason: '' }]])
    assert.equal((await dat(khoa, muc, them)).status, 400, JSON.stringify([khoa, muc, them]));
  assert.equal((await dat('hd:khong', {})).status, 404); assert.equal((await dat('sk:khong', {})).status, 404);
  assert.equal((await m.khach()('POST', 'api/admin/phat', { khoa: 'hd:sukien' })).status, 401);
});

test('vòng quay ở máy chủ: ô theo mức đặt, trần máy chủ khi song song, tắt thì không quay', async t => {
  const m = await may(t, taoD), { app, dat, datDuyet } = m, muc = [500, 500, 500, 500, 500, 500];
  assert.equal((await dat('hd:vongquay', { muc, capMay: 10000 })).status, 200);
  const l = Array.from({ length: 8 }, m.nguoi), kq = await Promise.all(l.map(p => p.goi('POST', 'quay')));
  assert.equal(kq.filter(r => r.status === 200).length, 2, JSON.stringify(kq[0].j)); assert.ok(kq.filter(r => r.status !== 200).every(r => /hết mức/.test(r.j.error)));
  assert.equal(app.q("SELECT TOTAL(vao) n FROM nguon_ngay WHERE nguon = 'vongquay'").get().n, 1000);
  assert.ok(l.filter(p => !p.vi().free).every(p => !p.vi().spun), 'bị từ chối thì không mất lượt');
  // Tran kiem theo o cao nhat: con it hon o cao nhat thi khong quay
  assert.equal((await datDuyet('hd:vongquay', { muc: [10, 10, 10, 10, 10, 500], capNguoi: 4999 })).status, 200); assert.match((await m.nguoi().goi('POST', 'quay')).j.error, /đủ mức/);
  await dat('hd:vongquay', { bat: false, muc }); assert.match((await m.nguoi().goi('POST', 'quay')).j.error, /tạm dừng/);
});

test('thống kê: theo nguồn, hoạt động, sự kiện; đổi điểm sang chip không đếm hai lần; ước tính', async t => {
  const m = await may(t, taoD), { app, a } = m, p = m.nguoi();
  await p.goi('POST', 'checkin'); await p.goi('POST', 'claim', { id: 'chao' });
  for (let i = 0; i < 100; i++) assert.equal((await p.goi('POST', 'doidiem')).status, 200); // doi 1.000 diem lay 10.000 chip
  const x = (await a('GET', 'api/admin/phat/bc')).j, t1 = x.tong.nguoi;
  assert.equal(t1.phat, 10000 + 500); assert.equal(t1.phatTatCa, 10500); assert.equal(t1.luuHanhChip, 10500); assert.equal(t1.luuHanhDiem, 0); assert.equal(t1.phinh, 10500);
  const dd = x.hoatDong.find(y => y.id === 'diemdanh'); assert.deepEqual([dd.diem, dd.quy, dd.nguoi, dd.lan, dd.tb], [1000, 10000, 1, 1, 10000]);
  assert.deepEqual(x.suKien.map(y => [y.id, y.chip, y.nguoi]), [['chao', 500, 1]]); assert.equal(x.cot.at(-1).nguoi.phat, 10500);
  assert.equal(x.nguon.find(y => y.nguon === 'doidiem').phat, 0);
  for (const q of ['tu=2026-02-31', 'tu=2030-01-02&den=2030-01-01', 'nhom=x', 'tu=2020-01-01']) assert.equal((await a('GET', 'api/admin/phat/bc?' + q)).status, 400, q);
  // Van bi ep (nguon 'epbai'): tinh rieng, khong vao phat mien phi hay chip phinh
  app.q("INSERT INTO nguon_ngay VALUES(?, 'nguoi', 'epbai', 'chip', 900, 100)").run(hom());
  const t2 = (await a('GET', 'api/admin/phat/bc')).j.tong.nguoi; assert.deepEqual([t2.epThang, t2.epThua, t2.phat, t2.phinh], [900, 100, t1.phat, t1.phinh]);
  // Uoc tinh: chua co ngay nao tron
  const u = (await a('POST', 'api/admin/phat/uoc', { khoa: 'hd:diemdanh', muc: { bat: true, muc: Array(7).fill(2000), capNguoi: null, capMay: null } })).j; assert.equal(u.ngay, 0);
  const hq = new Date(Date.now() - 864e5).toLocaleDateString('sv');
  app.q("INSERT INTO nguon_ngay VALUES(?, 'nguoi', 'diemdanh', 'diem', 2000, 0)").run(hq); app.q("INSERT INTO nguon_nguoi VALUES(?, ?, 'diemdanh', 'diem', 1000, 0)").run(p.id, hq);
  const v = (await a('POST', 'api/admin/phat/uoc', { khoa: 'hd:diemdanh', muc: { bat: true, muc: Array(7).fill(2000), capNguoi: null, capMay: null } })).j;
  assert.deepEqual([v.ngay, v.nay, v.moi], [1, 10000, 20000]);
});

test('mã đại lý: bị chặn bởi mức của mã khuyến mãi theo cấp, ghi riêng nguồn khuyến mãi', async t => {
  const m = await may(t, taoD), { app, a, dat } = m;
  const bo = await a('POST', 'api/admin/km/bo', { bo: { ten: 'Bộ thử', reward: 'chip', amount: 300, luot: 5, moiDaiLy: 10, tong: 10, moiNguoi: 1, tu: '', den: '', han: 30, chiNhanh: false, bat: true, caps: [], dl: [] }, reason: 'thử trần' });
  assert.equal(bo.status, 200, bo.chu); const tao = await a('POST', 'api/admin/km/tao', { bo: bo.j.id, so: 1, luot: 5, han: '', reason: 'thử trần' }); assert.equal(tao.status, 200, tao.chu);
  const ma = app.q('SELECT ma FROM km_ma').get().ma, p = m.nguoi();
  await dat('hd:khuyenmai', { capMay: 200 }); assert.match((await p.goi('POST', 'code', { code: ma })).j.error, /hết mức/);
  await dat('hd:khuyenmai', { capMay: 300 }); assert.equal((await p.goi('POST', 'code', { code: ma })).status, 200);
  assert.equal((await m.nguoi().goi('POST', 'code', { code: ma })).status, 400);
  const x = (await a('GET', 'api/admin/phat/bc')).j;
  assert.deepEqual(x.nguon.map(y => [y.nguon, y.phat]), [['khuyenmai', 300]]); assert.deepEqual(x.hoatDong.map(y => [y.id, y.quy]), [['khuyenmai', 300]]);
});

test('hai nguồn: sổ cái khớp sổ nguồn cũ và khớp ví; ngày mở sổ lấy sổ cũ; đổi ví lạ lộ ra', async t => {
  const m = await may(t, taoD), { app, a } = m, p = m.nguoi(), p2 = m.nguoi(), ok = async r => { const x = await r; assert.equal(x.status, 200, JSON.stringify(x.j)); };
  await ok(p.goi('POST', 'checkin')); await ok(p.goi('POST', 'claim', { id: 'chao' })); await ok(p.goi('POST', 'quay')); await ok(p.goi('POST', 'doidiem'));
  await ok(p.goi('POST', 'dev/nap', { kieu: 'cong' })); await ok(p.goi('POST', 'dt/mua', { goi: 'mam', dau: require('../dautu.js').dauGoi(require('../dautu.js').MAC_DINH.goi[0]), key: crypto.randomUUID() }));
  for (const [id, dv, so, viec] of [[p.id, 'chip', 700, 'cong'], [p2.id, 'diem', 40, 'cong'], [p.id, 'chip', 300, 'tru']])
    assert.equal((await a('POST', 'api/admin/qt/chinh', { id, viec, dv, so, reason: 'so hai nguồn', key: crypto.randomUUID() })).status, 200);
  await ok(p.goi('POST', 'choi', { ma: crypto.randomUUID(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 } }));
  // Tai khoan may co san chip (nguon 'capmay'), va tai khoan bi xoa han (nguon 'xoa', so cai phai con nho loai)
  app.tx(() => app.q("INSERT INTO players(name, key, salt, hash, w, created, seen, loai) VALUES('m1', 'm1', x'00', x'00', ?, 0, 0, 'may')").run(JSON.stringify({ ...blank(), chip: 400 })));
  app.tx(() => app.q("DELETE FROM players WHERE key = 'm1'").run());
  // Gop ve cung dang: (ngay, ai hoac loai, nguon, dv) -> vao, ra
  const bang = ds => Object.fromEntries(ds.filter(x => x.vao || x.ra).map(x => [[x.day, x.pid ?? '', x.loai, x.nguon, x.dv].join('|'), [x.vao, x.ra]]).sort());
  const cu = docPhat(app.q, { tran: true }); assert.deepEqual(cu.ngay.filter(y => y.loai === 'may').map(y => y.nguon).sort(), ['capmay', 'xoa']); assert.equal(mocSoCai(app.q), hom()); assert.deepEqual(bang(docPhat(app.q).ngay), bang(cu.ngay), 'ngày mở sổ còn đọc sổ cũ');
  app.q("UPDATE so_cai_moc SET day = ''").run(); // tu day ca hom nay doc tu so cai
  assert.equal(mocSoCai(app.q), '');
  const moi = docPhat(app.q); assert.ok(moi.nguoi.length >= 6, 'sổ cái có dòng');
  assert.deepEqual(bang(moi.ngay), bang(cu.ngay)); assert.deepEqual(bang(moi.nguoi), bang(cu.nguoi)); assert.deepEqual(bang(docPhat(app.q, { pid: p.id }).nguoi), bang(cu.nguoi.filter(x => x.pid === p.id)));
  const bc = async () => (await a('GET', 'api/admin/phat/bc')).j;
  let x = (await bc()).tong.nguoi; const vi = [p, p2].reduce((s, y) => s + y.vi().chip, 0);
  assert.deepEqual([x.luuHanhChip, x.lechViChip, x.lechViDiem], [vi, 0, 0]);
  // Sua thang vi: so cu khong biet, so cai ghi 'khong_ro' o giao dich sau, khong tinh la phat mien phi
  app.q("UPDATE players SET w = json_set(w, '$.chip', json_extract(w, '$.chip') + 777) WHERE id = ?").run(p.id);
  assert.equal((await bc()).tong.nguoi.lechViChip, 777, 'sổ cái chưa ghi thì báo lệch ví');
  const y = await bc(); assert.deepEqual([y.tong.nguoi.lechViChip, y.tong.nguoi.phat, y.tong.nguoi.luuHanhChip - x.luuHanhChip], [0, x.phat, 777]); const kr = y.nguon.find(n => n.nguon === 'khong_ro'); assert.deepEqual([kr.chip, kr.phat, kr.mang], [777, 0, 777]);
  // Du lieu cu khong co trong so cai: dong so nguon cua ngay truoc khi mo so van duoc tinh
  const hq = new Date(Date.now() - 864e5).toLocaleDateString('sv');
  app.q("INSERT INTO nguon_ngay VALUES(?, 'nguoi', 'qua', 'chip', 5000, 0)").run(hq); app.q('UPDATE so_cai_moc SET day = ?').run(hq);
  x = await bc(); assert.equal(x.tong.nguoi.phat, y.tong.nguoi.phat + 5000); assert.equal(x.mocSoCai, hq);
});

test('ván ép nhiều bước: báo cáo tính lãi lỗ ròng cả ván, không cộng riêng bước đặt và bước trả', async t => {
  const m = await may(t, taoD), { app, a } = m, p = m.nguoi(), ok = async r => { const x = await r; assert.equal(x.status, 200, JSON.stringify(x.j)); return x.j; };
  await ok(p.goi('POST', 'dev/nap', { kieu: 'cong' })); const v0 = p.vi().chip;
  await ok(p.goi('POST', 'dev/next', { tro: 'xidach', kb: 'ngulinh' })); let g = (await ok(p.goi('POST', 'choi', { ma: crypto.randomUUID(), tro: 'xidach', cuoc: { viec: 'mo', muc: 100 } }))).kq.live;
  for (const viec of ['rut', 'rut', 'rut']) if (!g.done) g = (await ok(p.goi('POST', 'choi', { ma: crypto.randomUUID(), tro: 'xidach', cuoc: { viec, van: g.van, buoc: g.buoc } }))).kq.live;
  assert.ok(g.done); const lai = p.vi().chip - v0; assert.equal(lai, 200);
  const ep = async () => { const x = (await a('GET', 'api/admin/phat/bc')).j.tong.nguoi; return [x.epThang, x.epThua]; };
  assert.deepEqual(await ep(), [lai, 0]); app.q("UPDATE so_cai_moc SET day = ''").run(); assert.deepEqual(await ep(), [lai, 0], 'đọc từ sổ cái vẫn ra lãi ròng');
  assert.deepEqual(docPhat(app.q, { pid: p.id }).nguoi.filter(x => x.nguon === 'epbai').map(x => [x.vao, x.ra]), [[lai, 0]]);
});

test('LIVE: không có đường, tệp hay cấu hình phát; điểm danh giữ 1.000', async t => {
  const m = await may(t, taoTest), { a } = m;
  assert.equal((await a('GET', 'api/admin/phat')).status, 404); assert.equal((await a('GET', 'phat-sanh.js')).status, 404); assert.equal((await a('GET', 'phat-them.js')).status, 404);
  assert.ok(!(await a('GET', 'admin.html')).chu.includes('phat-them')); assert.ok(!(await a('GET', 'index.html')).chu.includes('phat-sanh'));
  assert.equal((await a('GET', 'api/state')).j.cfg.phat, undefined);
  const p = m.nguoi(), r = await p.goi('POST', 'checkin'); assert.deepEqual([r.status, r.j.amount], [200, 1000]);
  await p.goi('PUT', 'save', { w: { ...p.vi(), free: 99999, spun: hom() } }); assert.equal(p.vi().free, 1100);
});

test('lệnh hẹn chờ người thứ hai: có người hẹn thêm trong lúc chờ thì vẫn duyệt được', async t => {
  const { a, dat, khach, app } = await may(t, taoD), xem = async () => (await a('GET', 'api/admin/phat')).j.hoatDong.find(x => x.khoa === 'hd:vongquay'), hen = h => Date.now() + h * 36e5, x = await xem();
  const r = await dat('hd:vongquay', { muc: x.muc.map(v => v * 2) }, { cu: x.cu, tu: hen(24) }); assert.equal(r.status, 409); assert.ok(r.j.choDuyet);
  assert.equal((await dat('hd:vongquay', { muc: x.muc, capMay: 5000000 }, { cu: (await xem()).cu, tu: hen(72) })).status, 200);
  const b = khach(); await setAdmin(app, 'nguoi_hai', 'mat-khau-thu-1'); await b('POST', 'api/admin/login', { name: 'nguoi_hai', pass: 'mat-khau-thu-1' });
  const d = await b('POST', 'api/admin/pt/duyet', { id: r.j.choDuyet, ok: true }); assert.equal(d.status, 200, d.chu);
});

test('hai quản trị cùng chỉnh mức phát: trang cũ không bật lại hoạt động vừa tắt', async t => {
  const { a, dat } = await may(t, taoD), xem = async () => JSON.parse((await a('GET', 'api/admin/phat')).chu).hoatDong.find(x => x.khoa === 'hd:vongquay'), cu = await xem();
  assert.equal((await dat('hd:vongquay', { bat: false, muc: cu.muc }, { cu: cu.cu })).status, 200);
  const r = await dat('hd:vongquay', { muc: cu.muc, capMay: 5000 }, { cu: cu.cu }); assert.equal(r.status, 409); assert.match(r.chu, /vừa được người khác đổi/); assert.equal((await xem()).bat, false);
  assert.equal((await dat('hd:vongquay', { bat: false, muc: cu.muc, capMay: 5000 }, { cu: (await xem()).cu })).status, 200);
  // Hen doi chua toi gio cung tinh: trang mo truoc luc hen thi phai tai lai
  const y = await xem(), hen = h => Date.now() + h * 36e5; assert.equal((await dat('hd:vongquay', { muc: cu.muc }, { cu: y.cu, tu: hen(1) })).status, 200); assert.equal((await dat('hd:vongquay', { muc: cu.muc, capMay: 6000 }, { cu: y.cu, tu: hen(2) })).status, 409);
});
