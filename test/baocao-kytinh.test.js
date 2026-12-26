// So ky, do phu du lieu, du bao (baocao-kytinh.js) va duong qt/bc/kytinh chi co o DEV (baocao-dev.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { execFileSync } = require('node:child_process');
const KT = require('../baocao-kytinh.js'), DEV = require('../baocao-dev.js'), BC = require('../baocao-tinh.js'), { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js');

const k = x => [x.tu, x.den];
test('kỳ lịch: ranh giới tháng, quý, năm, năm nhuận', () => {
  assert.deepEqual(k(KT.ky('thang', '2028-02-10')), ['2028-02-01', '2028-02-29']);
  assert.deepEqual(k(KT.ky('quy', '2026-03-31')), ['2026-01-01', '2026-03-31']); assert.deepEqual(k(KT.ky('quy', '2026-04-01')), ['2026-04-01', '2026-06-30']);
  assert.deepEqual(k(KT.lienTruoc('thang', KT.ky('thang', '2027-01-15'))), ['2026-12-01', '2026-12-31']);
  assert.deepEqual(k(KT.lienTruoc('quy', KT.ky('quy', '2027-02-01'))), ['2026-10-01', '2026-12-31']);
  assert.deepEqual(k(KT.lienTruoc('nam', KT.ky('nam', '2027-07-01'))), ['2026-01-01', '2026-12-31']);
  assert.deepEqual(k(KT.namTruoc('thang', KT.ky('thang', '2029-02-01'))), ['2028-02-01', '2028-02-29']);
  assert.deepEqual(k(KT.ky('tuan', '2027-01-01')), ['2026-12-28', '2027-01-03']); // thu hai den chu nhat
});

test('hai kỳ: kỳ đang chạy cắt kỳ trước cùng số ngày, không vượt cuối kỳ trước; kỳ đã xong so trọn', () => {
  let x = KT.haiKy({ kieu: 'thang', moc: '2026-12-24' }, '2026-12-24');
  assert.deepEqual([k(x.ha), k(x.hb), x.cungKy], [['2026-12-01', '2026-12-24'], ['2026-11-01', '2026-11-24'], true]);
  x = KT.haiKy({ kieu: 'thang', moc: '2027-03-30' }, '2027-03-30'); assert.deepEqual(k(x.hb), ['2027-02-01', '2027-02-28']); assert.equal(x.cungKy, false);
  x = KT.haiKy({ kieu: 'thang', moc: '2026-02-05' }, '2026-12-24'); assert.deepEqual([k(x.ha), k(x.hb)], [['2026-02-01', '2026-02-28'], ['2026-01-01', '2026-01-31']]);
  x = KT.haiKy({ kieu: 'quy', moc: '2027-01-02', sanh: 'namtruoc' }, '2027-01-02'); assert.deepEqual(k(x.hb), ['2026-01-01', '2026-01-02']);
  x = KT.haiKy({ kieu: 'tuy', tu: '2026-12-30', den: '2027-01-02' }, '2027-01-10'); assert.deepEqual(k(x.hb), ['2026-12-26', '2026-12-29']);
});

test('chênh lệch: kỳ trước bằng 0 không có %, thiếu dữ liệu không có số', () => {
  assert.deepEqual(KT.gap(150, 100), { gap: 50, pt: .5, ly: '' }); assert.deepEqual(KT.gap(-50, -100), { gap: 50, pt: .5, ly: '' });
  assert.deepEqual(KT.gap(5, 0), { gap: 5, pt: null, ly: 'truoc0' }); assert.deepEqual(KT.gap(0, 0), { gap: 0, pt: null, ly: 'truoc0' });
  assert.deepEqual(KT.gap(5, undefined), { gap: null, pt: null, ly: 'thieu' });
  assert.deepEqual(['2026-10-01', '2026-11-20', '2026-12-05', '2027-01-01'].map((t, i) => KT.phu(t, ['2026-10-31', '2026-12-10', '2026-12-10', '2027-01-31'][i], '2026-12-01', '2026-12-24')), ['khong', 'motphan', 'du', 'tuonglai']);
});

const rong = batDau => ({ batDau, ten: { 1: 'a', 2: 'b' }, nguoi: [], tro: [], nguon: [], gio: [], moi: [] });
function them(d, day, pid, dat, tra, tro = 'taixiu') { d.nguoi.push({ day, pid, dat, tra, van: 1 }); d.tro.push({ day, tro, dat, tra, van: 1 }); }

test('so kỳ từ dữ liệu: tổng, người khác nhau, nhiều chiều, kỳ trước không có số thì báo thiếu', () => {
  const d = rong('2026-11-01'); them(d, '2026-11-02', 1, 100, 50); them(d, '2026-11-30', 2, 999, 0); them(d, '2026-12-01', 1, 200, 100); them(d, '2026-12-02', 1, 100, 100, 'baucua');
  d.nguon.push({ day: '2026-12-01', nguon: 'ma', vao: 40, ra: 0 }); d.moi.push({ day: '2026-12-01', pid: 1 });
  const s = KT.soKy(d, { kieu: 'thang', moc: '2026-12-24' }, '2026-12-24'), m = Object.fromEntries(s.bang.map(x => [x.c, x]));
  assert.deepEqual([m.dat.a, m.dat.b, m.dat.gap, m.dat.pt, m.dat.ca], [300, 100, 200, 2, 1099]); // cung 24 ngay: khong tinh 30/11
  assert.deepEqual([m.choi.a, m.choi.b, m.moi.a, m.phat.a, m.phat.pt, m.giu.a], [1, 1, 1, 40, null, 100]);
  assert.deepEqual(s.tro.map(x => [x.k, x.a.dat, x.b.dat, x.ly]), [['taixiu', 200, 100, ''], ['baucua', 100, 0, 'truoc0']]);
  assert.deepEqual(s.nhom.map(x => [x.k, x.a.dat, x.b.dat]), [['cu', 0, 100], ['moi', 300, 0]]); assert.deepEqual(s.thu.map(x => x.k), [1, 2, 3]);
  const t = KT.soKy(d, { kieu: 'thang', moc: '2026-11-15' }, '2026-12-24');
  assert.equal(t.phuB, 'khong'); assert.ok(t.bang.every(x => x.b === null && x.gap === null && x.ly === 'thieu')); assert.ok(t.tro.every(x => x.ly === 'thieu'));
  const e = KT.soKy(rong(null), { kieu: 'nam', moc: '2026-12-24' }, '2026-12-24'); assert.deepEqual([e.phuA, e.phuB], ['khong', 'khong']); assert.ok(e.bang.every(x => x.a === null));
});

test('xu hướng: % chỉ giữa hai kỳ trọn và đủ dữ liệu', () => {
  const d = rong('2026-09-15'); them(d, '2026-09-20', 1, 100, 0); them(d, '2026-10-05', 1, 200, 0); them(d, '2026-11-05', 1, 300, 0); them(d, '2026-12-05', 1, 900, 0);
  const l = KT.xuHuong(d, 'thang', '2026-08-01', '2026-12-24', '2026-12-24');
  assert.deepEqual(l.map(x => [x.phu, x.tron, x.so?.dat ?? null, x.pt?.dat ?? null]), [['khong', false, null, null], ['motphan', false, 100, null], ['du', true, 200, null], ['du', true, 300, .5], ['du', false, 900, null]]);
});

test('dự báo: thiếu dữ liệu thì không dự báo; chuỗi đều và chuỗi tăng cho đúng số', () => {
  assert.equal(KT.duBao(Array(13).fill(10), 1, 7).du, false); assert.equal(KT.duBao([...Array(20).fill(0), 1, 2], 1, 7).du, false);
  assert.equal(KT.duBao(Array(20).fill(10), 1, 21).du, false);
  const a = KT.duBao(Array(20).fill(10), 1, 7); assert.deepEqual([a.du, a.kieu, a.tong, a.thap, a.cao, a.saiSo, a.tin], [true, 'trungbinh', 70, 70, 70, 0, 'Thấp']);
  const b = KT.duBao(Array.from({ length: 60 }, (_, i) => 100 + i), 3, 7); assert.equal(b.kieu, 'xuhuong'); assert.ok(Math.abs(b.tong - 1141) < 20, String(b.tong)); assert.equal(b.tin, 'Cao');
  assert.ok(KT.duBao(Array.from({ length: 40 }, (_, i) => 400 - 10 * i), 0, 30).ngay.every(v => v >= 0));
  assert.equal(KT.duBao(Array.from({ length: 56 }, (_, i) => i % 3 ? 1 : 500), 0, 7).tin, 'Thấp');
});

test('tổng cả kỳ dự kiến = số thật tới hôm qua + dự báo từ hôm nay', () => {
  const d = rong('2026-11-01'); for (const day of BC.dsNgay('2026-11-01', '2026-12-23')) them(d, day, 1, 10, 0);
  d.moi.push({ day: '2026-12-02', pid: 1 });
  const r = KT.duBaoHet(d, '2026-12-24'), dat = r.find(x => x.c === 'dat'), choi = r.find(x => x.c === 'choi');
  assert.deepEqual(dat.cuoi.map(x => [x.kieu, Math.round(x.tong ?? -1)]), [['thang', 310], ['quy', 610], ['nam', 610]]);
  assert.match(dat.cuoi[2].thieu, /2026-11-01/); assert.ok(Math.abs(dat.tang) < 1e-9); assert.ok(Math.abs(choi.cuoi[0].tong - 1) < 1e-9); assert.equal(r.find(x => x.c === 'moi').ba.du, false);
});

test('múi giờ: cùng kết quả ở mọi múi giờ máy chủ', () => {
  const ma = `const K=require(${JSON.stringify(path.join(__dirname, '..', 'baocao-kytinh.js'))});console.log(JSON.stringify([K.haiKy({kieu:'quy',moc:'2027-01-01'},'2027-01-01'),K.ky('tuan','2026-03-29'),K.ky('thang','2026-03-01')]))`;
  const ra = ['UTC', 'Asia/Ho_Chi_Minh', 'America/Curacao', 'Pacific/Kiritimati', 'Europe/London'].map(TZ => execFileSync(process.execPath, ['-e', ma], { env: { ...process.env, TZ } }).toString());
  assert.equal(new Set(ra).size, 1);
});

test('dữ liệu mẫu: cố định theo ngày, đủ cho so năm và dự báo', () => {
  const a = DEV.duLieuMau('2026-12-24'); assert.deepEqual(a, DEV.duLieuMau('2026-12-24')); assert.ok(a.tro.every(x => x.day <= '2026-12-24' && x.day >= a.batDau));
  const s = KT.soKy(a, { kieu: 'nam', moc: '2026-12-24' }, '2026-12-24'); assert.equal(s.phuB, 'du'); assert.ok(KT.duBaoHet(a, '2026-12-24')[0].ba.du);
});

test('giữ chân: đúng ngày thứ 1, 7, 30, chưa đủ ngày thì null, bỏ tài khoản thử, dòng chung chỉ cộng nhóm đã đủ', () => {
  const d = rong('2026-11-01'), choi = (pid, ...l) => l.forEach(x => them(d, x, pid, 10, 5));
  d.moi.push({ day: '2026-11-23', pid: 1 }, { day: '2026-11-23', pid: 2 }, { day: '2026-11-24', pid: 3 }, { day: '2026-12-22', pid: 4 }, { day: '2026-12-23', pid: 5 }, { day: '2026-11-23', pid: 9 }, { day: '2026-11-01', pid: 8 });
  choi(1, '2026-11-23', '2026-11-24', '2026-11-24', '2026-12-23'); choi(2, '2026-11-25', '2026-11-30'); // chơi hai trò một ngày vẫn là một người; ngày thứ 2 không tính
  choi(3, '2026-11-25', '2026-12-24'); choi(4, '2026-12-23'); choi(5, '2026-12-24'); choi(9, '2026-11-24'); choi(8, '2026-11-02');
  const g = KT.giuChan(d, '2026-11-20', '2026-12-24', '2026-12-24', new Set([9]));
  assert.deepEqual(g.dong, [
    { day: '2026-12-23', nguoi: 1, ve: [null, null, null] }, // ngày thứ 1 là hôm nay, chưa trọn
    { day: '2026-12-22', nguoi: 1, ve: [1, null, null] },
    { day: '2026-11-24', nguoi: 1, ve: [1, 0, null] }, // ngày thứ 30 là hôm nay
    { day: '2026-11-23', nguoi: 2, ve: [1, 1, 1] }]);
  assert.deepEqual([g.moc, g.nguoi, g.chung], [[1, 7, 30], 5, [{ nguoi: 4, ve: 3 }, { nguoi: 3, ve: 1 }, { nguoi: 2, ve: 1 }]]);
  const e = KT.giuChan(rong(null), '2026-11-01', '2026-12-24', '2026-12-24'); assert.deepEqual([e.dong, e.chung[0]], [[], { nguoi: 0, ve: null }]);
});

async function may(t, tao) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bkt-')), app = tao({ dir, limits: { register: 1e5 } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`, khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; }; };
  const a = khach(); await setAdmin(app, 'quan_ly', 'mat-khau-thu-1'); await a('POST', 'api/admin/login', { name: 'quan_ly', pass: 'mat-khau-thu-1' });
  return { app, a, khach };
}

test('DEV: đường so kỳ đọc số thật, dữ liệu mẫu không ghi vào sổ, cần quyền quản trị', async t => {
  const { app, a, khach } = await may(t, o => taoDev(o)), p = khach();
  const r = await p('POST', 'api/register', { name: 'nguoi_mot', pass: 'mat-khau-thu-1', w: { ...blank(), chip: 1000 } });
  assert.equal(r.j.w?.chip ?? 0, 0, 'DEV: không mang chip khách vào tài khoản');
  if (r.status === 200) { const id = r.j.user.id, hom = new Date().toLocaleDateString('sv'); app.q("INSERT INTO tro_nguoi VALUES(?, ?, 'taixiu', 100, 60, 4)").run(id, hom); app.q("INSERT INTO tro_ngay VALUES(?, 'nguoi', 'taixiu', 100, 60, 4)").run(hom); } // ví khóa: PUT /api/save không ghi được số cược
  else { const id = Number(app.q("INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES('n1', 'n1', x'00', x'00', ?, ?, ?)").run(JSON.stringify(blank()), Date.now(), Date.now()).lastInsertRowid), hom = new Date().toLocaleDateString('sv'); app.q("INSERT INTO tro_nguoi VALUES(?, ?, 'taixiu', 100, 60, 4)").run(id, hom); app.q("INSERT INTO tro_ngay VALUES(?, 'nguoi', 'taixiu', 100, 60, 4)").run(hom); }
  const dem = () => ['tro_ngay', 'tro_nguoi', 'nguon_ngay', 'players'].map(b => app.q(`SELECT COUNT(*) n FROM ${b}`).get().n), truoc = dem();
  const x = (await a('GET', 'api/admin/qt/bc/kytinh')).j, dat = x.so.bang.find(y => y.c === 'dat');
  assert.deepEqual([x.mau, dat.a, dat.b === null || dat.b === 0], [false, 100, true]); assert.equal(x.duBao[0].ba.du, false);
  const m = (await a('GET', 'api/admin/qt/bc/kytinh?mau=1&kieu=quy&buoc=quy')).j; assert.equal(m.mau, true); assert.ok(m.so.bang[0].a > 1000);
  assert.deepEqual(dem(), truoc); assert.equal((await a('GET', 'api/admin/qt/bc/kytinh')).j.so.bang[0].a, 100);
  for (const q of ['kieu=x', 'moc=2026-02-31', 'kieu=tuy&tu=2026-02-02&den=2026-01-01', 'kieu=tuy&tu=2020-01-01&den=2026-01-01', 'moc=2099-01-01']) assert.equal((await a('GET', 'api/admin/qt/bc/kytinh?' + q)).status, 400, q);
  assert.equal((await khach()('GET', 'api/admin/qt/bc/kytinh')).status, 401);
  assert.match((await a('GET', 'admin.html')).chu, /baocao-them\.js/); assert.equal((await a('GET', 'baocao-them.js')).status, 200);
});

test('DEV: giữ chân chỉ tính người thật ở mọi bộ lọc, bỏ máy và tài khoản thử, không gửi tên hay mã người', async t => {
  const { app, a } = await may(t, o => taoDev(o)), truoc = n => new Date(Date.now() - n * 864e5), ngay = n => truoc(n).toLocaleDateString('sv');
  const tao = (ten, loai = 'nguoi') => { const id = Number(app.q("INSERT INTO players(name, key, salt, hash, w, created, seen, loai) VALUES(?, ?, x'00', x'00', ?, ?, 0, ?)").run(ten, ten, JSON.stringify(blank()), +truoc(10), loai).lastInsertRowid); app.q("INSERT INTO tro_nguoi VALUES(?, ?, 'taixiu', 100, 60, 4)").run(id, ngay(9)); return id; };
  tao('that_mot'); app.q("INSERT INTO tro_ngay VALUES(?, 'nguoi', 'taixiu', 100, 60, 4)").run(ngay(12));
  app.q('INSERT INTO players(name, key, salt, hash, w, created, seen) SELECT ?, ?, salt, hash, w, created, 0 FROM players WHERE key = ?').run('that_hai', 'that_hai', 'that_mot');
  tao('may_mot', 'may'); app.q('INSERT INTO dev_tk VALUES(1, ?)').run(tao('thu_001')); app.q('INSERT INTO dev_xoa VALUES(?)').run(tao('da_xoa_x'));
  for (const loai of ['nguoi', 'may', 'tatca']) {
    const r = await a('GET', 'api/admin/qt/bc/kytinh?loai=' + loai), g = r.j.giuChan;
    assert.deepEqual(g.dong, [{ day: ngay(10), nguoi: 2, ve: [1, 0, null] }], loai); assert.ok(!/that_|pid/.test(JSON.stringify(g)));
  }
  const m = (await a('GET', `api/admin/qt/bc/kytinh?mau=1&gt=${ngay(400)}`)).j.giuChan; assert.ok(m.nguoi > 5 && m.dong.every(x => x.day >= ngay(400)));
  for (const q of ['gt=x', 'gt=2026-02-02&gd=2026-01-01', 'gt=2020-01-01&gd=2026-01-01']) assert.equal((await a('GET', 'api/admin/qt/bc/kytinh?' + q)).status, 400, q);
});

test('LIVE: không có đường, tệp hay thẻ script so kỳ', async t => {
  const { a } = await may(t, o => create(o));
  assert.equal((await a('GET', 'api/admin/qt/bc/kytinh?mau=1')).status, 404); assert.equal((await a('GET', 'baocao-them.js')).status, 404); assert.equal((await a('GET', 'baocao-them.css')).status, 404);
  assert.ok(!(await a('GET', 'admin.html')).chu.includes('baocao-them'));
});
