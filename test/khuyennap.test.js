// Khuyen mai nap va chong bao khuyen mai (khuyennap.js, doicua.js, trigger nr_dk_km_* trong dkcuoc.js): chi ban DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { xoa } = require('./win.js');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), KN = require('../khuyennap.js'), DC = require('../doicua.js'), { dongGoi } = require('../dong-goi.js');
const MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID(), cho = ms => new Promise(r => setTimeout(r, ms ?? 10)), tr = 1e6;

async function mo(t, tuy = {}) {
  const dir = tuy.dir ?? fs.mkdtempSync(path.join(os.tmpdir(), 'kn-')), app = (tuy.tao ?? taoDev)({ dir, limits: { register: 1e5, canDuyet: 1e13, ...tuy.limits }, live: { nhip: { dat: 400, khoa: 20, xem: 20, dien: 0, gom: 5 } }, ...tuy.app });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`, q = app.q; if (!tuy.tao) q("INSERT OR REPLACE INTO nr_cau(id, json) VALUES(1, ?)").run(JSON.stringify({ donvi: 'dong', rutNgay: 1e9 })); // test: rut khong bi tran ngay chen vao cac kich ban khuyen mai
  let tat = false; const dong = async () => { if (!tat) { tat = true; await app.close(); } };
  t.after(async () => { await dong(); xoa(dir); });
  const khach = (ck = '') => { const g = async (m, p, b) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { status: r.status, j: await r.json().catch(() => null) }; }; return { get: p => g('GET', p), post: (p, b) => g('POST', p, b), ck: () => ck }; };
  const dangCho = () => { const n = app.q('SELECT COUNT(*) n FROM nr_km_cho').get().n; return n; };
  const nguoiCua = (c, id, ten) => {
    const dg = () => q('SELECT ver, w FROM players WHERE id = ?').get(id);
    const p = Object.assign(c, { id, ten, ver: () => dg().ver, w: () => JSON.parse(dg().w),
      choi: (tro, cuoc, ma = khoa()) => c.post('choi', { uid: id, ver: dg().ver, ma, tro, cuoc }),
      rut: (chip, x = {}) => c.post('nr/rut', { uid: id, ver: dg().ver, key: khoa(), chip, nh: 0, ...x }),
      nr: async () => (await c.get('nr')).j, km: async () => (await c.get('nr')).j.km, chip: () => JSON.parse(dg().w).chip,
      nhan: (gd, ds) => c.post('nr/km/nhan', { uid: id, gd, ds }),
      // Mot van da xong: ghi thang tro_nguoi nhu may chu, khong phu thuoc may rui
      van: (tro, dat, tra = 0) => q("INSERT INTO tro_nguoi VALUES(?, '2026-01-01', ?, ?, ?, 1) ON CONFLICT DO UPDATE SET dat = dat + excluded.dat, tra = tra + excluded.tra, van = van + 1").run(id, tro, dat, tra),
      dong: () => q('SELECT km, thuong, can, da, tt FROM nr_km WHERE pid = ? ORDER BY thuong DESC, id').all(id).map(x => ({ ...x })) });
    return p;
  };
  const nguoi = async ten => { const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: blank() }); assert.equal(r.status, 200, JSON.stringify(r.j)); await c.post('ch/tuoi', { du18: true }); q('INSERT INTO ch_nguoi(pid, ngay, thang) VALUES(?, 1e15, 1e15) ON CONFLICT(pid) DO UPDATE SET ngay = 1e15, thang = 1e15').run(r.j.user.id); return nguoiCua(c, r.j.user.id, ten); };
  let duyetNap = null; // quan ly thu hai: cong tay tren nguong 25.000 chip (naprut) can nguoi khac duyet
  const quan = async (ten = 'quan_ly', vai = 'chu') => { await setAdmin(app, ten, MK); q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200);
    const a = Object.assign(c, { lam: (p, b) => c.post('admin/nr/' + p, { reason: 'thử nghiệm', ...b }), xem: async () => (await c.get('admin/nr/km')).j,
      ct: async (x = {}) => { const r = await c.post('admin/nr/km', { ten: 'Khuyến mãi thử', pt: 100, tran: 1e10, min: 1, tu: '', den: '', tile: 1, tinh: 'ca', don: true, lan: 10, suat: 100, bat: true, ...x }); assert.equal(r.status, 200, JSON.stringify(r.j)); return r.j.id; },
      cau: async (x = {}) => { const { cau } = await a.xem(), r = await a.lam('kmcau', { ...cau, ...x, tyLe: { ...cau.tyLe, ...x.tyLe }, nghi: { ...cau.nghi, ...x.nghi } }); assert.equal(r.status, 200, JSON.stringify(r.j)); return r; },
      // Khoan nap dung so chip can thu, di qua duong cong tay cua quan tri
      nap: async (p, chip) => { const gd = Number(q("INSERT INTO nr_gd(at, ma, nguon, gui, key, tk, den, tien, chip, nd, pid, dau, vi, dv) VALUES(?, ?, 'nganhang', ?, ?, 1, 'x', ?, ?, ?, ?, 'xem', 'lon', 'dong')").run(Date.now(), 'T' + khoa(), p.id, khoa(), chip * 1000, chip, p.ten, p.id).lastInsertRowid), r = await a.lam('cong', { gd, pid: p.id }); if (r.status === 409 && r.j.choDuyet) { const b = duyetNap ??= await quan('nv_duyet_nap', 'quanly'); assert.equal((await b.post('admin/pt/duyet', { id: r.j.choDuyet, ok: true })).status, 200); } else assert.equal(r.status, 200, JSON.stringify(r.j)); return gd; } }); return a; };
  // Van Casino Live da chot, ghi thang bang nhu live.js: dat truoc, tra sau
  let van = Date.now() - 36e5; const lui = () => q('UPDATE nr_km SET tu = tu - 7200000').run(); // van thu nam trong mot gio vua qua, nen lui ca luc nhan khuyen mai
  const live = (ban, l, v = van += 22000) => { for (const [p, cua] of l) { const dat = Object.values(cua).reduce((a, b) => a + b); q('INSERT INTO lv_cuoc(van, ban, pid, cua, dat) VALUES(?, ?, ?, ?, ?)').run(v, ban, p.id, JSON.stringify(cua), dat); q('UPDATE lv_cuoc SET tra = 0 WHERE van = ? AND ban = ? AND pid = ?').run(v, ban, p.id); } return v; };
  const xong = async () => { for (let i = 0; i < 400; i++) { if (!q("SELECT 1 FROM nr_km_cho h WHERE NOT EXISTS (SELECT 1 FROM nr_km_tv t JOIN nr_km_nghi n ON n.id = t.nghi WHERE t.pid = h.pid AND n.tt = 'cho')").get()) return; await cho(); } assert.fail('hàng đợi không cạn'); };
  return { app, q, dir, o, khach, nguoi, nguoiCua, quan, dong, live, lui, xong, dangCho };
}

test('LIVE: không bảng, không đường, gói không chứa mã này', async t => {
  const m = await mo(t, { tao: create });
  assert.equal(m.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'nr!_%' ESCAPE '!'").get().n, 0); assert.deepEqual(Object.keys(m.app.routes).filter(k => /nr\//.test(k)), []);
  const ra = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kn-goi-')), 'goi'); t.after(() => fs.rmSync(path.dirname(ra), { recursive: true, force: true })); dongGoi(ra);
  for (const f of fs.readdirSync(ra, { recursive: true }).map(String)) { assert.doesNotMatch(f, /khuyennap|xacminhkm|guima|doicua|dkcuoc/); if (/\.(js|html)$/.test(f)) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /khuyennap|xacminhkm|guima|XAC_MINH_SDT|doicua|nr_km|kmnap|kmChan/, f); }
});

test('rủi ro thật của một ván nhiều cửa', () => {
  const r = (tro, c) => DC.ruiRo(tro, c, Object.values(c).reduce((a, b) => a + b));
  for (const [tro, a, b] of [['roulette', 'red', 'black'], ['roulette', 'even', 'odd'], ['sicbo', 'tai', 'xiu'], ['xocdia', 'chan', 'le'], ['longho', 'd', 't'], ['baccarat', 'p', 'b']]) {
    assert.equal(r(tro, { [a]: 100 }), 100, tro); assert.equal(r(tro, { [a]: 50, [b]: 50 }), 0, tro + ' 50-50'); assert.equal(r(tro, { [a]: 70, [b]: 30 }), 40, tro + ' 70-30');
  }
  assert.ok(r('roulette', Object.fromEntries(Array.from({ length: 35 }, (_, i) => ['n' + i, 10]))) <= 30, 'phủ 35 trên 37 số'); assert.ok(r('roulette', { red: 100, black: 100, n0: 5 }) <= 10);
  assert.ok(r('baucua', { bau: 100, cua: 100, tom: 100, ca: 100, ga: 100, nai: 100 }) <= 60, 'bầu cua phủ sáu cửa'); assert.equal(r('longho-vip', { d: 50, t: 50 }), 0, 'bàn VIP theo luật bàn chung');
});

test('mức cược: 15 + 13 + 11 = 39 triệu; cộng dồn 15 + 3 + 1 = 19 triệu; chọn cái nào được cộng dồn', () => {
  const ds = (don = [1, 1, 1], x = {}) => [1, 5, 3].map((n, i) => ({ thuong: n * tr, tile: 1, tinh: 'ca', don: !!don[i], ...x })), s = a => a.reduce((x, y) => x + y);
  assert.deepEqual(KN.tinhCan(ds(), 10 * tr, false), [11 * tr, 15 * tr, 13 * tr]); assert.equal(s(KN.tinhCan(ds(), 10 * tr, false)), 39 * tr);
  assert.deepEqual(KN.tinhCan(ds(), 10 * tr, true), [1 * tr, 15 * tr, 3 * tr]); assert.equal(s(KN.tinhCan(ds(), 10 * tr, true)), 19 * tr);
  assert.equal(s(KN.tinhCan(ds([1, 1, 0]), 10 * tr, true)), 29 * tr, 'cái 3 triệu không được cộng dồn: 16 + 13'); assert.equal(s(KN.tinhCan(ds([1, 1, 1], { tinh: 'thuong', tile: 2 }), 10 * tr, true)), 18 * tr, 'chỉ tính tiền thưởng');
});

const ba = async a => { const id = []; for (const [ten, tran] of [['Thưởng một', 1], ['Thưởng năm', 5], ['Thưởng ba', 3]]) id.push(await a.ct({ ten, tran: tran * tr })); return id; };
test('ví dụ của chủ dự án: nạp 10 triệu, ba khuyến mãi, phải cược 39 triệu, thưởng cao trước, xong cái nào trả và rút được cái đó', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('nap_muoi'), ds = await ba(a), gd = await a.nap(p, 10 * tr);
  let s = await p.km(); assert.equal(s.cho.length, 1); assert.deepEqual(s.cho[0].ds.map(x => x.thuong).sort((x, y) => x - y), [1 * tr, 3 * tr, 5 * tr]); assert.equal(s.dang.length, 0);
  const l = await Promise.all(Array.from({ length: 5 }, () => p.nhan(gd, ds))); assert.ok(l.every(r => r.status === 200), JSON.stringify(l)); assert.equal(l.filter(r => !r.j.trung).length, 1, 'gửi năm lần cùng lúc, nhận một lần'); assert.equal(l.find(r => !r.j.trung).j.can, 39 * tr);
  assert.equal((await p.nhan(gd, ds.slice(1))).status, 409); assert.equal(p.chip(), 10 * tr, 'thưởng để riêng, chưa vào ví');
  assert.deepEqual(p.dong().map(x => [x.thuong, x.can, x.da, x.tt]), [[5 * tr, 15 * tr, 0, 'dang'], [3 * tr, 13 * tr, 0, 'dang'], [1 * tr, 11 * tr, 0, 'dang']]);
  await a.lam('dkc', { bat: true, he: Object.fromEntries(Object.keys(require('../dkcuoc.js').LOAI).map(k => [k, 0])), rutTuan: 0, rutThang: 0 }); m.q("UPDATE nr_cau SET json = json_set(json, '$.donvi', 'dong', '$.rutNgay', 1000000000)").run(); if (!m.q('SELECT 1 FROM nr_cau').get()) m.q('INSERT INTO nr_cau VALUES(1, ?)').run(JSON.stringify({ donvi: 'dong', rutNgay: 1e9 }));
  let r = await p.rut(10000); assert.equal(r.status, 400); assert.match(r.j.error, /nhiều nhất 0 chip/);
  for (let i = 0; i < 20; i++) { p.van('taixiu', 750000, i % 2 ? 1.5 * tr : 0); if (i === 18) { await m.xong(); assert.equal(p.chip(), 10 * tr); assert.equal((await p.km()).dang[0].da, 14.25 * tr); } } await m.xong(); // thang hay thua deu tinh du tien cuoc
  assert.deepEqual(p.dong().map(x => [x.da, x.tt]), [[15 * tr, 'tra'], [0, 'dang'], [0, 'dang']]); assert.equal(p.chip(), 15 * tr);
  r = await p.rut(5 * tr + 1); assert.equal(r.status, 400); assert.match(r.j.error, /5\.000\.000/); r = await p.rut(5 * tr); assert.equal(r.status, 200, JSON.stringify(r.j)); assert.equal((await p.rut(10000)).status, 400, 'tiền nạp còn giữ');
  assert.equal((await p.post('nr/rut/huy', { uid: p.id, id: r.j.id })).status, 200); assert.equal((await p.km()).duoc, 5 * tr, 'hủy lệnh thì rút lại được');
  for (let i = 0; i < 42; i++) p.van('taixiu', i < 22 ? 600000 : 550000); await m.xong(); assert.deepEqual(p.dong().map(x => x.tt), ['tra', 'tra', 'tra']); assert.equal(p.chip(), 19 * tr); assert.equal((await p.km()).duoc, null);
  assert.equal((await p.rut(19 * tr)).status, 200, 'xong hết thì rút được cả tiền nạp');
  assert.equal(m.q("SELECT TOTAL(vao) n FROM nguon_nguoi WHERE pid = ? AND nguon = 'kmnap'").get(p.id).n, 9 * tr); assert.equal(m.q('SELECT COUNT(*) n FROM nr_dk WHERE pid = ? AND can > da').get(p.id).n, 0, 'thưởng nạp không bị nhân hệ số 5 nữa');
});

test('bật cộng dồn: 19 triệu cho cả ba, tiền nạp tính một lần', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('cong_don'), ds = await ba(a); await a.cau({ congDon: true, tranPt: 100 }); const gd = await a.nap(p, 10 * tr);
  assert.equal((await p.nhan(gd, ds)).j.can, 19 * tr); for (let i = 0; i < 19; i++) { assert.equal(p.dong().filter(x => x.tt === 'dang').length > 0, true); p.van('taixiu', tr); await m.xong(); } assert.deepEqual(p.dong().map(x => x.tt), ['tra', 'tra', 'tra']); assert.equal(p.chip(), 19 * tr);
});

test('không nhận khuyến mãi thì không có điều kiện; nhận muộn, đã rút, đã tiêu hết đều không được', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct({ min: 50000 }), p = await m.nguoi('khong_nhan');
  const g1 = await a.nap(p, 40000); assert.equal((await p.km()).cho.length, 0, 'dưới mức tối thiểu'); assert.equal((await p.nhan(g1, [id])).status, 409);
  const g2 = await a.nap(p, 100000); assert.equal((await p.rut(20000)).status, 200); assert.match((await p.nhan(g2, [id])).j.error, /Đã rút chip/);
  const p2 = await m.nguoi('tieu_het'), g3 = await a.nap(p2, 100000); assert.equal((await p2.choi('taixiu', { cua: 'tai', muc: 100 })).status, 200); m.q("UPDATE players SET w = json_set(w, '$.chip', 5) WHERE id = ?").run(p2.id); assert.match((await p2.nhan(g3, [id])).j.error, /ít hơn khoản nạp/);
  const p3 = await m.nguoi('nap_them'), g4 = await a.nap(p3, 100000); assert.equal((await p3.nhan(g4, [id])).status, 200); assert.equal((await p3.km()).duoc, 0);
  const g5 = await a.nap(p3, 60000); assert.equal((await p3.km()).duoc, 60000, 'nạp thêm không nhận khuyến mãi: rút được'); assert.equal((await p3.nhan(g5, [id])).status, 200); assert.equal((await p3.km()).duoc, 0);
  assert.equal((await p.nhan(g4, [id])).status, 404, 'khoản nạp của người khác');
});

test('chỉ tính rủi ro thật; hòa, trò kỹ năng, rút sớm; trần mỗi ván; phần cược thừa mới sang điều kiện hệ số 5', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('rui_ro'), gd = await a.nap(p, 100000); await p.nhan(gd, [id]); const da = async () => { await m.xong(); return p.dong()[0].da; };
  await a.post('admin/promo', { promo: { on: true, type: 'gift', title: 'Quà', desc: '', reward: 'chip', amount: 10000, start: '', end: '', goal: 1, suat: 5 } }); const qua = JSON.parse(m.q('SELECT json FROM config').get().json).promos.find(x => x.amount === 10000).id; assert.equal((await p.post('claim', { uid: p.id, ver: p.ver(), id: qua })).status, 200);
  const cu = () => ({ ...m.q('SELECT can, da FROM nr_dk WHERE pid = ?').get(p.id) }); assert.deepEqual(cu(), { can: 50000, da: 0 });
  assert.equal((await p.choi('roulette', { cua: { red: 1000, black: 1000 } })).status, 200); assert.equal(await da(), 0, '50-50'); assert.equal((await p.choi('roulette', { cua: { red: 700, black: 300 } })).status, 200); assert.equal(await da(), 400, '70-30');
  p.van('taixiu', 1000, 1000); assert.equal(await da(), 400, 'hòa'); p.van('tienlen', 5000); p.van('demla', 5000); assert.equal(await da(), 400, 'trò kỹ năng'); p.van('khobau', 1000, 1010); assert.equal(await da(), 410, 'rút ở sát 1'); p.van('khobau', 1000, 0); assert.equal(await da(), 1410); p.van('xidach', 1000, 2000); assert.equal(await da(), 1910, 'tính một nửa');
  p.van('taixiu', 50000); assert.equal(await da(), 11910, 'phần quá trần 10.000 không tính'); assert.deepEqual(cu(), { can: 50000, da: 0 }, 'chip đã dành cho khuyến mãi nạp không tính lần hai');
  let r = await p.choi('taixiu', { cua: 'tai', muc: 20000 }); assert.equal(r.status, 403); assert.match(r.j.error, /mỗi ván đặt nhiều nhất 10\.000 chip/);
  m.q('UPDATE nr_km SET da = can - 4000 WHERE pid = ?').run(p.id); p.van('taixiu', 10000); await m.xong(); assert.equal(p.dong()[0].tt, 'tra'); assert.deepEqual(cu(), { can: 50000, da: 6000 }, '4.000 cho khuyến mãi nạp, 6.000 thừa cho điều kiện cũ'); p.van('taixiu', 1000); assert.equal(cu().da, 7000);
});

test('ván hoàn, ván mở trước lúc nhận không tính; tắt máy giữa chừng không mất, không lặp', async t => {
  let m = await mo(t); const a = await m.quan(), id = await a.ct(), p = await m.nguoi('tat_may'), gd = await a.nap(p, 1 * tr), truoc = Date.now() - 5000; await p.nhan(gd, [id]);
  m.live('longho', [[p, { d: 5000 }]], truoc); await m.xong(); assert.equal(p.dong()[0].da, 0, 'bàn Live mở trước lúc nhận');
  m.q("INSERT INTO lv_cuoc(van, ban, pid, cua, dat) VALUES(1, 'longho', ?, '{\"d\":5000}', 5000)").run(p.id); m.q('UPDATE lv_cuoc SET tra = dat, hoan = 1 WHERE van = 1').run(); await m.xong(); assert.equal(p.dong()[0].da, 0, 'ván hoàn');
  m.live('longho', [[p, { d: 5000 }]], Date.now() + 5); p.van('taixiu', 7000); assert.equal(m.dangCho(), 2, 'đang chờ tính'); const dir = m.dir, ck = p.ck();
  // Gia lap mat dien: chep tep luc hang con hai van, mo lai tu ban chep
  const ban = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-mat-')); m.app.db.exec(`VACUUM INTO '${path.join(ban, 'tam.db')}'`); const ten = fs.readdirSync(dir).find(f => f.endsWith('.db')); for (const f of fs.readdirSync(dir)) if (!/\.db(-|$)/.test(f)) fs.cpSync(path.join(dir, f), path.join(ban, f), { recursive: true }); fs.renameSync(path.join(ban, 'tam.db'), path.join(ban, ten));
  await m.dong(); m = await mo(t, { dir: ban }); const p2 = m.nguoiCua(m.khach(ck), p.id, 'tat_may'); await m.xong(); assert.equal(p2.dong()[0].da, 12000); await cho(1200); assert.equal(p2.dong()[0].da, 12000);
  await m.dong(); m = await mo(t, { dir: ban }); assert.equal(m.nguoiCua(m.khach(ck), p.id, 'x').dong()[0].da, 12000);
});

test('hai người đặt hai cửa đối nhau: ngừng tính, giữ lệnh rút, báo kèm bằng chứng; bỏ nghi thì tính lại đủ, xác nhận thì không đụng ví', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct({ pt: 50 }), [x, y, z] = [await m.nguoi('mien_nam'), await m.nguoi('mien_bac'), await m.nguoi('nguoi_la')];
  for (const p of [x, y]) assert.equal((await p.nhan(await a.nap(p, 1 * tr), [id])).status, 200); await a.nap(z, 1 * tr); m.lui();
  for (let i = 0; i < 14; i++) { const n = i % 2 ? [30000, 70000] : [70000, 30000]; m.live('longho', [[x, { d: n[0] }], [y, { t: n[1] }], [z, { [i % 3 ? 'd' : 't']: 20000 }]]); }
  const nghi = () => m.q("SELECT id FROM nr_km_nghi WHERE tt = 'cho'").all(); for (let i = 0; i < 400 && !nghi().length; i++) await cho(); assert.equal(nghi().length, 1, 'lệch 70-30 rồi 30-70 vẫn thấy');
  const v = (await a.xem()).nghi[0]; assert.equal(v.kieu, 'cap'); assert.deepEqual(v.tv.map(p => p.pid).sort(), [x.id, y.id].sort(), 'người lạ cùng bàn không dính'); assert.ok(v.nd.mau.length >= 10 && v.nd.doi >= 10); assert.ok(m.q("SELECT 1 FROM canh_bao WHERE khoa LIKE '%km_nghi:%' AND nang = 1").get());
  const da = x.dong()[0].da; m.live('longho', [[x, { d: 50000 }]]); await cho(1300); assert.equal(x.dong()[0].da, da, 'đang nghi thì ngừng tính'); assert.equal((await x.km()).nghi, true); assert.equal(x.chip(), 1 * tr, 'không tịch thu');
  assert.equal((await a.lam('kmnghi', { id: v.id, dung: false, reason: '' })).status, 400); let r = await a.lam('kmnghi', { id: v.id, dung: false }); assert.equal(r.status, 200, JSON.stringify(r.j)); assert.equal((await a.lam('kmnghi', { id: v.id, dung: false })).status, 409, 'bấm hai lần');
  await m.xong(); assert.equal(x.dong()[0].da, 14 * 50000 + 50000, 'bỏ nghi thì tính đủ các ván đã giữ, theo đúng thứ tự');
  // Tai pham sau khi bo nghi: soi lai tu dau, lan nay xac nhan
  await cho(10); const t0 = Date.now() + 1e6; for (let i = 0; i < 12; i++) m.live('sicbo', [[x, { tai: 60000 }], [y, { xiu: 60000 }]], t0 + i * 22000); for (let i = 0; i < 1500 && !nghi().length; i++) await cho(); assert.equal(nghi().length, 1);
  r = await a.lam('kmnghi', { id: nghi()[0].id, dung: true, huy: [x.id] }); assert.equal(r.status, 200, JSON.stringify(r.j)); assert.equal(r.j.bo, 500000); assert.equal(x.dong()[0].tt, 'huy'); assert.equal(y.dong()[0].tt, 'dang', 'người không chọn thì giữ nguyên'); assert.equal(x.chip(), 1 * tr); assert.equal((await x.km()).duoc, null, 'tiền nạp rút được');
  assert.match(JSON.stringify(m.q('SELECT * FROM audit').all()), /Xác nhận bào khuyến mãi/);
});

test('lệnh rút của người đang nghi không duyệt được, kể cả khi vừa thấy lúc duyệt', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct({ pt: 10 }), x = await m.nguoi('rut_a'), y = await m.nguoi('rut_b'); await a.nap(x, 50000); const gd = await a.nap(x, 100000); await x.nhan(gd, [id]); await a.nap(y, 500000);
  assert.equal((await x.km()).duoc, 50000); let r = await x.rut(20000); assert.equal(r.status, 200, JSON.stringify(r.j)); m.q("UPDATE nr_km SET tt = 'tra', da = can WHERE pid = ?").run(x.id); // da xong, khong con hang doi: chi con lan soi luc duyet
  m.lui(); for (let i = 0; i < 12; i++) m.live('baccarat', [[x, { p: 5000 }], [y, { b: 5000 }]]); r = await a.lam('rut', { id: r.j.id, duyet: true }); assert.equal(r.status, 409); await cho(50);
  const v = (await a.xem()).nghi[0]; assert.equal(v.tt, 'cho'); assert.equal(v.tv.find(p => p.pid === x.id).rut, 20000); const l = m.q('SELECT id FROM nr_rut').get().id; assert.equal((await a.lam('rut', { id: l, duyet: true })).status, 409); assert.equal((await a.lam('kmnghi', { id: v.id, dung: false })).status, 200); const fin = await a.lam('rut', { id: l, duyet: true }); assert.equal(fin.status, 409); assert.ok(fin.j.choDuyet, 'người nhận có 150.000 chip cộng trong 24 giờ: rút phải có người thứ hai duyệt'); assert.equal((await (await m.quan('nv_duyet_rut', 'quanly')).post('admin/pt/duyet', { id: fin.j.choDuyet, ok: true })).status, 200);
});

test('cùng thiết bị: hai người đầu nhận được, không bị nghi; chuyển chip giữa tài khoản không lọt phần còn điều kiện', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), x = await m.nguoi('may_mot'), y = await m.nguoi('may_hai'); for (const p of [x, y]) { m.q("DELETE FROM dtk_dau WHERE pid = ?").run(p.id); m.q("INSERT INTO dtk_dau VALUES(?, 't', 'dau-chung', ?)").run(p.id, new Date().toLocaleDateString('sv')); }
  await x.nhan(await a.nap(x, 100000), [id]); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_nghi').get().n, 0); assert.equal((await y.nhan(await a.nap(y, 100000), [id])).status, 200); assert.equal((await a.xem()).nghi.length, 0);
  const g = so => a.post('admin/qt/chuyen', { tu: x.id, den: y.id, dv: 'chip', so, reason: 'thử nghiệm', key: khoa() }); let r = await g(50000); assert.equal(r.status, 400, JSON.stringify(r.j)); assert.match(r.j.error, /chỉ chuyển được 0 chip/); assert.equal(x.chip(), 100000); await a.nap(x, 30000); assert.equal((await g(20000)).status, 200); assert.equal((await x.km()).duoc, 10000);
});

test('quản trị: quyền chỉ Chủ, kiểm dữ liệu, nhật ký, tổng phát tính vào ngưỡng người thứ hai, suất và lượt', async t => {
  const m = await mo(t, { limits: { canDuyet: 1e7 } }), a = await m.quan(), nv = await m.quan('nhan_vien', 'quanly'), goc = { ten: 'Nạp lần đầu', pt: 50, tran: 10000, min: 1, tu: '', den: '', tile: 1, tinh: 'ca', don: false, lan: 1, suat: 2, bat: true };
  assert.equal((await nv.get('admin/nr/km')).status, 403); for (const [d, b] of [['km', goc], ['kmcau', KN.CAU], ['kmnghi', { id: 1, dung: false }]]) assert.equal((await nv.lam(d, b)).status, 403, d);
  for (const x of [{ ten: '<b>' }, { pt: 0 }, { tran: 1.5 }, { min: -1 }, { tu: '2026-02-31' }, { tu: '2026-02-02', den: '2026-02-01' }, { tile: 0 }, { tile: 1.25 }, { tinh: 'khac' }, { suat: 0 }, { bat: 1 }]) assert.equal((await a.lam('km', { ...goc, ...x })).status, 400, JSON.stringify(x));
  const r = await a.lam('km', goc); assert.equal(r.status, 200, JSON.stringify(r.j)); assert.equal(r.j.them, 20000); assert.equal((await a.lam('km', { ...goc, id: r.j.id })).j.them, 0, 'lưu lại không tính thêm'); assert.equal((await a.lam('km', { ...goc, id: r.j.id, cu: 'sai' })).status, 409);
  const lon = await a.lam('km', { ...goc, suat: 1000 }); assert.equal(lon.status, 409, 'có thể phát 10 triệu: cần người thứ hai'); assert.match(JSON.stringify(lon.j), /duyệt/); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_ct').get().n, 1);
  assert.equal((await a.lam('kmcau', { ...KN.CAU, tranPt: 0 })).status, 400); await a.cau({ tranPt: 10, tyLe: { taixiu: 50 }, nghi: { van: 12 } }); assert.match(m.q('SELECT * FROM audit ORDER BY id DESC').all().map(x => JSON.stringify(x)).join('\n'), /tranPt: 5 → 10.*tyLe\.taixiu: 100 → 50.*nghi\.van: 10 → 12/);
  const [x, y, z] = [await m.nguoi('suat_1'), await m.nguoi('suat_2'), await m.nguoi('suat_3')], g = await a.nap(x, 10000); assert.equal((await x.nhan(g, [r.j.id])).status, 200); assert.equal((await x.nhan(await a.nap(x, 10000), [r.j.id])).status, 409, 'mỗi người một lần');
  const gy = await a.nap(y, 10000), gz = await a.nap(z, 10000), l = await Promise.all([y.nhan(gy, [r.j.id]), z.nhan(gz, [r.j.id])]); assert.deepEqual(l.map(i => i.status).sort(), [200, 409], 'suất cuối chỉ một người');
});

test('Casino Live thật qua máy chủ: tính tiền cược thật một lần, chip ở bàn Live vẫn được coi là còn, trần mỗi ván chặn cả bàn Live', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('ban_live'), gd = await a.nap(p, 100000);
  assert.equal((await p.post('live/nap', { uid: p.id, ver: p.ver(), so: 50000 })).status, 200); assert.equal((await p.nhan(gd, [id])).status, 200);
  const dung = new AbortController(), s = await fetch(`${m.o}/api/live/nghe?ban=longho`, { headers: { cookie: p.ck() }, signal: dung.signal }); s.body.pipeTo(new WritableStream()).catch(() => {}); t.after(() => dung.abort());
  const b = m.app.casino.ban.longho, tu = m.q('SELECT tu FROM nr_km').get().tu; for (let i = 0; i < 400 && !(b.pha === 'dat' && b.van > tu); i++) await cho();
  const dat = cua => p.post('live/dat', { uid: p.id, ma: khoa(), ban: 'longho', van: b.van, cua }); let r = await dat({ d: 10001 }); assert.equal(r.status, 403, JSON.stringify(r.j)); assert.match(r.j.error, /nhiều nhất 10\.000 chip/);
  const v = b.van; assert.equal((await dat({ d: 7000, t: 3000 })).status, 200); for (let i = 0; i < 400 && m.q('SELECT tra FROM lv_cuoc WHERE van = ? AND pid = ?').get(v, p.id)?.tra == null; i++) await cho(); await m.xong();
  const { dat: d, tra } = m.q('SELECT dat, tra FROM lv_cuoc WHERE van = ? AND pid = ?').get(v, p.id); assert.equal(p.dong()[0].da, tra === d ? 0 : 4000);
});

test('vòng chung Tài Xỉu, Lô Tô (một cửa mỗi ván): cược vào khuyến mãi nạp đúng một lần', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('vong_1'), gd = await a.nap(p, 100000); assert.equal((await p.nhan(gd, [id])).status, 200); m.lui();
  m.live('taixiu', [[p, { tai: 700 }]]); await m.xong(); assert.equal(p.dong()[0].da, 700);
  m.live('loto', [[p, { '1.12.23.34.45.2.13.24.35.46.3.14.25.36.47': 300 }]]); await m.xong(); assert.equal(p.dong()[0].da, 1000);
  m.live('duathu', [[p, { bao: 500 }]]); await m.xong(); assert.equal(p.dong()[0].da, 1500);
});

// ===== Loi tim ra khi review doc lap 26/12 =====
test('review: mức phải cược không dư chip vì phép nhân số lẻ', () => {
  for (const [nap, thuong, tile, can] of [[10 * tr, 5 * tr, 1.1, 16500000], [50, 50, 1.1, 110], [70, 30, 2.3, 230], [1, 2, 1.1, 4]]) assert.deepEqual(KN.tinhCan([{ thuong, tile, tinh: 'ca', don: false }], nap, false), [can], `${nap} + ${thuong} x ${tile}`);
  assert.deepEqual(KN.tinhCan([{ thuong: 5 * tr, tile: 1.1, tinh: 'ca', don: true }, { thuong: 3 * tr, tile: 1, tinh: 'ca', don: true }], 10 * tr, true), [16500000, 3 * tr]);
});

test('review: Hai Nhịp đặt Tài rồi thêm Xỉu chỉ tính phần thắng thua thật', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct({ pt: 100 }), p = await m.nguoi('hai_nhip'); await p.nhan(await a.nap(p, 1 * tr), [id]);
  let phai = 0; for (let i = 0; i < 12; i++) {
    let r = await p.choi('hainhip', { viec: 'mo', cua: 'tai', muc: 1000 }); assert.equal(r.status, 200, JSON.stringify(r.j)); const g = r.j.kq.live;
    r = await p.choi('hainhip', { viec: 'them', cua: 'xiu', muc: 1000, van: g.van, buoc: g.buoc }); assert.equal(r.status, 200, JSON.stringify(r.j)); phai += Math.min(2000, Math.abs(r.j.tra + (r.j.hu ?? 0) - 2000));
  }
  await m.xong(); assert.equal(p.dong()[0].da, phai); assert.ok(phai < 24000, 'không được tính đủ 24.000');
});

test('review: còn ván hay mẻ cá đang dở thì chưa nhận được, để cược trước lúc nhận không lọt vào tiến độ', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('van_do'), gd = await a.nap(p, 1 * tr);
  const r = await p.choi('hainhip', { viec: 'mo', cua: 'tai', muc: 1000 }); assert.equal(r.status, 200); await a.nap(p, 5000);
  const n = await p.nhan(gd, [id]); assert.equal(n.status, 400, JSON.stringify(n.j)); assert.match(n.j.error, /ván đang dở/); assert.match((await p.km()).cho[0].vuong, /ván đang dở/);
  assert.equal((await p.choi('hainhip', { viec: 'xem', van: r.j.kq.live.van, buoc: r.j.kq.live.buoc })).status, 200); assert.equal((await p.nhan(gd, [id])).status, 200); await m.xong(); assert.equal(p.dong()[0].da, 0);
});

test('review: khuyến mãi phải cược ít không xong trong vài ván nhờ trần của khuyến mãi phải cược nhiều', async t => {
  const m = await mo(t), a = await m.quan(), nang = await a.ct({ ten: 'Tỉ lệ cao', pt: 50, tile: 5 }), nhe = await a.ct({ ten: 'Tỉ lệ thấp', pt: 100, tile: 1 }), p = await m.nguoi('tran_rieng');
  await p.nhan(await a.nap(p, 200000), [nang]); await p.nhan(await a.nap(p, 110000), [nhe]); assert.deepEqual(p.dong().map(x => [x.thuong, x.can]), [[110000, 220000], [100000, 1500000]]); assert.equal((await p.km()).tranVan, 75000);
  for (let i = 0; i < 3; i++) p.van('taixiu', 75000); await m.xong(); assert.deepEqual(p.dong().map(x => [x.da, x.tt]), [[33000, 'dang'], [192000, 'dang']], 'phần quá trần riêng chuyển sang cái sau, không mất');
  for (let i = 0; i < 17; i++) p.van('taixiu', 75000); await m.xong(); assert.deepEqual(p.dong().map(x => [x.da, x.tt]), [[220000, 'tra'], [1280000, 'dang']]); assert.equal(p.dong().reduce((s, x) => s + x.da, 0), 20 * 75000, 'mỗi chip cược tính đúng một lần');
});

test('review: máy vừa thấy vụ nghi đúng lúc bấm nhận thì không cho nhận, ván cũ không tính cho khuyến mãi mới', async t => {
  const m = await mo(t), a = await m.quan(), nho = await a.ct({ ten: 'Nhỏ', pt: 10 }), lon = await a.ct({ ten: 'Lớn', pt: 200 }), x = await m.nguoi('nghi_a'), y = await m.nguoi('nghi_b'); await a.cau({ tranPt: 10 });
  await x.nhan(await a.nap(x, 1 * tr), [nho]); await a.nap(y, 1 * tr); const gd = await a.nap(x, 1 * tr); m.lui();
  for (let i = 0; i < 12; i++) m.live('longho', [[x, { d: 110000 }], [y, { t: 110000 }]]); // chua kip doc hang: bam nhan ngay
  const r = await x.nhan(gd, [lon]); assert.equal(r.status, 400, JSON.stringify(r.j)); assert.match(r.j.error, /đang được xem xét/); for (let i = 0; i < 200 && !m.q('SELECT 1 FROM nr_km_nghi').get(); i++) await cho();
  assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_nghi').get().n, 1); assert.equal(x.dong().length, 1);
});

test('review: thêm ván vài chip ở bàn khác không che được hai người đặt đối nhau', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), x = await m.nguoi('dem_a'), y = await m.nguoi('dem_b'); await x.nhan(await a.nap(x, 1 * tr), [id]); await a.nap(y, 1 * tr); m.lui();
  for (let i = 0; i < 14; i++) { m.live('longho', [[x, { d: 50000 }], [y, { t: 50000 }]]); m.live('baccarat', [[x, { p: 10 }]]); m.live('sicbo', [[y, { tai: 10 }]]); }
  for (let i = 0; i < 300 && !m.q('SELECT 1 FROM nr_km_nghi').get(); i++) await cho(); assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_nghi').get().n, 1);
});

test('review: thua hết rồi nạp lại và nhận khuyến mãi mới thì tiền nạp mới vẫn bị giữ', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('nap_lai'), con = n => m.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(n, p.id);
  await a.nap(p, 50000); assert.equal((await p.nhan(await a.nap(p, 100000), [id])).status, 200); assert.equal((await p.km()).duoc, 50000); con(0);
  const gd = await a.nap(p, 100000); assert.equal((await p.nhan(gd, [id])).status, 200); assert.equal((await p.km()).duoc, 0); assert.match((await p.rut(50000)).j.error, /nhiều nhất 0 chip/);
});

test('review: nạp hai lần, thua mất một lần thì chỉ nhận khuyến mãi được cho một khoản', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('nap_doi'), g1 = await a.nap(p, 100000), g2 = await a.nap(p, 100000); m.q("UPDATE players SET w = json_set(w, '$.chip', 100000) WHERE id = ?").run(p.id);
  assert.equal((await p.nhan(g1, [id])).status, 200); const r = await p.nhan(g2, [id]); assert.equal(r.status, 400, JSON.stringify(r.j)); assert.match(r.j.error, /ít hơn khoản nạp/);
  const y = await m.nguoi('du_ca_hai'), h1 = await a.nap(y, 100000), h2 = await a.nap(y, 100000); for (const g of [h1, h2]) assert.equal((await y.nhan(g, [id])).status, 200, 'còn đủ thì nhận được cả hai'); assert.equal((await y.km()).duoc, 0);
});

test('review: chip nhận giữa lúc dở khuyến mãi bị giữ tới khi xong, kể cả sau khi đã thua sạch', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('thua_sach'), cong = so => a.post('admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so, reason: 'thử nghiệm', key: khoa() });
  await a.nap(p, 50000); await p.nhan(await a.nap(p, 100000), [id]); assert.equal((await cong(20000)).status, 200); assert.equal((await p.km()).duoc, 50000, 'còn đủ chip: phần của mình không đổi');
  assert.equal((await a.post('admin/qt/chinh', { id: p.id, viec: 'dat', dv: 'chip', so: 0, reason: 'thử nghiệm', key: khoa() })).status, 200); assert.equal((await cong(50000)).status, 200); assert.equal((await p.km()).duoc, 0); assert.match((await p.rut(50000)).j.error, /nhiều nhất 0 chip/);
  await a.nap(p, 30000); assert.equal((await p.km()).duoc, 30000, 'nạp thêm không nhận khuyến mãi vẫn rút được');
});

test('review: còn cược ở casino ngoài chưa trả thì chưa nhận được', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('ngoai_do'), gd = await a.nap(p, 100000); m.q("INSERT INTO lv_ngoai(ma, pid, dat, luc) VALUES('x:1', ?, 5000, ?)").run(p.id, Date.now());
  assert.match((await p.nhan(gd, [id])).j.error, /ván đang dở/); m.q("UPDATE lv_ngoai SET tra = 0 WHERE ma = 'x:1'").run(); assert.equal((await p.nhan(gd, [id])).status, 200); await m.xong(); assert.equal(p.dong()[0].da, 0);
});

test('review: còn ván ở phòng chơi chung thì chưa nhận được', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('phong_do'), gd = await a.nap(p, 100000); m.q("INSERT INTO pb_coc VALUES('v1', ?, 'tienlen', 5000, 5000, ?)").run(p.id, Date.now());
  assert.match((await p.nhan(gd, [id])).j.error, /ván đang dở/); m.q('DELETE FROM pb_coc').run(); assert.equal((await p.nhan(gd, [id])).status, 200);
});

for (const [tro, pt] of [['demla', 0], ['samloc', 10]]) test(`phòng chung ${tro}: ván vào trước khi nhận khuyến mãi không được tính, ván sau tính đúng tỉ lệ của trò, trần mỗi ván vẫn chặn`, async t => {
  let gio = Date.now(); const m = await mo(t, { app: { phong: { tick: 0, nay: () => gio, gom: 100, luot: 100, mayIt: 1, mayNhieu: 1, mat: 1e9, ket: 100, ngoi: 1e9 } } }), a = await m.quan(), id = await a.ct(), p = await m.nguoi('phong_that'), gd = (await a.nap(p, 100000), await a.nap(p, 100000)); // khoan dau: thua van dau van con du chip de nhan
  const P = () => [...m.app.phong.phong.values()][0], toi = async pha => { for (let i = 0; i < 2000; i++) { if (P()?.pha === pha) return; gio += 200; m.app.phong.nhip(); } assert.fail('chờ quá lâu'); }, dat = tro === 'demla' ? 2600 : 100;
  assert.equal((await p.post('phong/vao', { uid: p.id, tro, muc: 100 })).status, 200); await toi('choi');
  assert.match((await p.nhan(gd, [id])).j.error, /ván đang dở/);
  await toi('ket'); assert.equal((await p.nhan(gd, [id])).status, 200, 'xong ván thì nhận được'); await m.xong(); assert.equal(p.dong()[0].da, 0, 'ván vào trước không tính');
  await toi('cho'); assert.equal((await p.post('phong/san', { uid: p.id, tro })).status, 200); const chip = p.chip(); await toi('choi'); assert.equal(p.chip(), chip - dat); await toi('ket'); await m.xong();
  const [v] = m.q("SELECT TOTAL(dat) dat, TOTAL(van) van FROM tro_nguoi WHERE pid = ? AND tro = ?").all(p.id, tro); assert.equal(v.van, 2); assert.equal(v.dat, 2 * dat); assert.equal(p.dong()[0].da, dat * pt / 100);
  // Sam Loc tu hai nguoi that: thong dong khong mat gi nen khong tinh dieu kien nao (ca nr_dk cua thuong khac); so sach van ghi du
  if (tro === 'samloc') {
    const b = await m.nguoi('ban_thu_hai'), gd2 = await a.nap(b, 100000), da = p.dong()[0].da; assert.equal((await b.nhan(gd2, [id])).status, 200); m.q('INSERT OR REPLACE INTO nr_dk VALUES(?, 5000, 7)').run(p.id);
    await toi('cho'); assert.equal((await b.post('phong/vao', { uid: b.id, tro, muc: 100 })).status, 200); await p.post('phong/san', { uid: p.id, tro }); await toi('choi'); assert.equal(P().van.ai.filter(x => x.pid).length, 2); await toi('ket'); await m.xong();
    assert.equal(p.dong()[0].da, da); assert.equal(b.dong()[0].da, 0); assert.equal(m.q('SELECT da FROM nr_dk WHERE pid = ?').get(p.id).da, 7); assert.equal(m.q("SELECT TOTAL(van) n FROM tro_nguoi WHERE tro = 'samloc'").get().n, P().van.ai[P().van.g.win].pid ? 4 : 2, 'ghế tự động nhất thì ván hoàn chip, không ghi sổ');
  }
  // Tran moi van khi con khuyen mai tinh tren ca phan giu truoc (Dem La: 26 la)
  await p.post('phong/roi', { uid: p.id, tro }); m.q('UPDATE nr_km SET can = 2000').run(); const sau = p.chip();
  assert.equal((await p.post('phong/vao', { uid: p.id, tro, muc: tro === 'demla' ? 100 : 500 })).status, 200); for (let i = 0; i < 20; i++) { gio += 200; m.app.phong.nhip(); }
  assert.equal(p.chip(), sau); assert.match((await p.get('phong/xem?tro=' + tro)).j.tin, /khuyến mãi nạp: mỗi ván đặt nhiều nhất 100 chip/);
});

test('review: chip đang nằm trong gói đầu tư vẫn là chip của mình, nhận quà hay nhận khuyến mãi mới không làm mất phần rút được', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), cong = (p, so) => a.post('admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so, reason: 'thử nghiệm', key: khoa() });
  const mua = async p => { const g = (await p.get('dt')).j.goi[0], r = await p.post('dt/mua', { uid: p.id, ver: m.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, key: khoa(), goi: g.id, dau: g.dau }); assert.equal(r.status, 200, JSON.stringify(r.j)); return g.gia; };
  const p = await m.nguoi('dau_tu'), gia = (await p.get('dt')).j.goi[0].gia; await a.nap(p, gia); await p.nhan(await a.nap(p, gia), [id]); assert.equal((await p.km()).duoc, gia);
  await mua(p); m.q("UPDATE players SET w = json_set(w, '$.chip', 0) WHERE id = ?").run(p.id); m.q('UPDATE so_du SET so_chip = 0 WHERE pid = ?').run(p.id); assert.equal((await cong(p, 100)).status, 200); assert.equal((await p.km()).duoc, gia, 'thua phần còn lại, vốn trong gói vẫn còn');
  const y = await m.nguoi('dau_tu_hai'); await a.nap(y, gia); await mua(y); assert.equal((await y.nhan(await a.nap(y, gia), [id])).status, 200); assert.equal((await y.km()).duoc, gia, 'nhận khuyến mãi khi vốn đang trong gói');
  assert.equal((await y.nhan(await a.nap(y, gia), [id])).status, 200); assert.equal((await y.km()).duoc, gia, 'nhận thêm lần nữa');
});

test('review: hoàn đơn cửa hàng mua trước khi nhận khuyến mãi thì phần rút được giảm theo, không rút sang tiền nạp đang giữ', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('hoan_don');
  const mua = async () => { assert.equal((await p.post('ch/mua', { uid: p.id, ver: p.ver(), goi: 'nho', key: khoa(), lan2: true })).status, 200); return { ...m.q('SELECT id, chip FROM ch_don WHERE pid = ? ORDER BY id DESC').get(p.id) }; };
  const hoan = async d => { const r = await a.post('admin/ch/hoan', { don: d.id, ly: 'nham', reason: 'thử nghiệm' }); assert.equal(r.status, 200, JSON.stringify(r.j)); };
  const truoc = await mua(); await cho(5); assert.equal((await p.nhan(await a.nap(p, 20000), [id])).status, 200); assert.equal((await p.km()).duoc, truoc.chip); await cho(5);
  const sau = await mua(); assert.equal((await p.km()).duoc, truoc.chip, 'mua giữa chừng thì chip bị giữ'); await hoan(sau); assert.equal((await p.km()).duoc, truoc.chip, 'hoàn đơn đang bị giữ: phần của mình không đổi');
  await hoan(truoc); assert.equal(p.chip(), 20000); assert.equal((await p.km()).duoc, 0); assert.match((await p.rut(10000)).j.error, /nhiều nhất 0 chip/);
});

test('review: hoàn đơn mua lúc đang giữ không trừ phần rút được, kể cả khi khuyến mãi đầu đã xong và đang dở cái sau; kho cũ thiếu cột vẫn mở được', async t => {
  const m = await mo(t), a = await m.quan(), A = await a.ct({ ten: 'Khuyến mãi lớn', tran: 20000 }), B = await a.ct({ ten: 'Khuyến mãi nhỏ', tran: 1000 }), p = await m.nguoi('hoan_sau');
  await a.cau({ tranPt: 100 }); assert.equal((await p.nhan(await a.nap(p, 20000), [A])).status, 200); await cho(5);
  assert.equal((await p.post('ch/mua', { uid: p.id, ver: p.ver(), goi: 'nho', key: khoa(), lan2: true })).status, 200); const don = m.q('SELECT id FROM ch_don WHERE pid = ?').get(p.id).id; await cho(5);
  assert.equal((await p.nhan(await a.nap(p, 20000), [B])).status, 200); for (let i = 0; i < 2; i++) p.van('taixiu', 20000); await m.xong();
  assert.deepEqual(p.dong().map(x => x.tt), ['tra', 'dang']); assert.equal((await p.km()).duoc, 20000);
  assert.equal((await a.post('admin/ch/hoan', { don, ly: 'nham', reason: 'thử nghiệm' })).status, 200); assert.equal((await p.km()).duoc, 20000);
  // Kho mo tu ban truoc: them cot, dien gio bat dau giu theo khuyen mai dang do
  const db = new (require('node:sqlite').DatabaseSync)(':memory:'); KN.taoBang(db); db.exec("ALTER TABLE nr_km_dot DROP COLUMN tu; ALTER TABLE nr_km_cho DROP COLUMN cau; INSERT INTO nr_km_dot VALUES(7, 5); INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(1, 7, 1, 1, 1, 1, 0, 'tra', 10), (2, 7, 1, 1, 1, 1, 0, 'dang', 20)");
  KN.taoBang(db); KN.taoBang(db); assert.equal(db.prepare('SELECT tu FROM nr_km_dot').get().tu, 20); assert.ok(db.prepare("SELECT 1 FROM pragma_table_info('nr_km_cho') WHERE name = 'cau'").get()); db.close();
});

test('review: nạp trong ngày cuối, qua nửa đêm trang vẫn cho nhận trong 24 giờ', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('nua_dem'), hom = new Date(Date.now() - 864e5).toLocaleDateString('sv'), id = await a.ct({ den: hom }), gd = await a.nap(p, 100000);
  assert.equal((await p.km()).cho.length, 0, 'nạp sau ngày cuối thì không');
  const d = new Date(); d.setHours(0, 0, 0, 0); const cuoi = d - 1; if (Date.now() - cuoi > 864e5 - 6e4) return t.skip('sát nửa đêm');
  m.q('DROP TRIGGER nr_xl_upd').run(); m.q('UPDATE nr_xl SET at = ? WHERE gd = ?').run(cuoi, gd); const s = await p.km(); assert.equal(s.cho.length, 1); assert.equal(s.ct.length, 0, 'danh sách giới thiệu không còn'); assert.equal((await p.nhan(gd, [id])).status, 200);
});

test('review: ván bị giữ vì nghi tính theo luật lúc chơi, không theo luật quản trị sửa sau', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct({ tran: 100000 }), p = await m.nguoi('bi_nghi'); await p.nhan(await a.nap(p, 100000), [id]);
  const n = Number(m.q("INSERT INTO nr_km_nghi(luc, kieu, nd, tt) VALUES(?, 'cap', '{\"dau\":[],\"mau\":[]}', 'cho')").run(Date.now()).lastInsertRowid); m.q('INSERT INTO nr_km_tv VALUES(?, ?)').run(n, p.id);
  for (let i = 0; i < 5; i++) p.van('taixiu', 10000); await a.cau({ tyLe: { taixiu: 0 } }); await a.cau({ tyLe: { taixiu: 50 } }); for (let i = 0; i < 2; i++) p.van('taixiu', 10000);
  assert.equal((await a.lam('kmnghi', { id: n, dung: false })).status, 200); await m.xong(); assert.equal(p.dong()[0].da, 60000);
});

test('review: mua gói lúc mẻ cá còn mở thì gói vẫn bị giữ như khi đã kéo lưới', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct({ tran: 100000 }), p = await m.nguoi('me_ca'); await a.nap(p, 50000); assert.equal((await p.nhan(await a.nap(p, 100000), [id])).status, 200); assert.equal((await p.km()).duoc, 50000);
  // Me ca da ban het vi: vi 0, so_chip chua tru vi chua keo luoi
  m.q("UPDATE players SET w = json_set(w, '$.chip', 0) WHERE id = ?").run(p.id); m.q('INSERT INTO choi_do SELECT id, ?, created, ? FROM players WHERE id = ?').run('luoi', JSON.stringify({ me: { bet: 160000, back: 10000 } }), p.id);
  assert.equal((await a.post('admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 20000, reason: 'thử nghiệm', key: khoa() })).status, 200); assert.equal((await p.km()).duoc, 0);
});

test('xóa tài khoản lúc đang dở khuyến mãi: thưởng không rơi vào ví đã xóa', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('xoa_do'), gd = await a.nap(p, 100000); assert.equal((await p.nhan(gd, [id])).status, 200);
  m.q('UPDATE nr_km SET da = can WHERE pid = ?').run(p.id); p.van('taixiu', 5000); // xong van cuoi, may chua kip doc
  require('../naprut.js').nhoTenXoa(m.app, 'xoa_do', p.id); const truoc = p.chip(); await m.xong(); await cho(1200);
  assert.equal(p.chip(), truoc); assert.equal(p.dong()[0].tt, 'huy'); for (const b of ['nr_km_dot', 'nr_km_cho']) assert.equal(m.q(`SELECT COUNT(*) n FROM ${b} WHERE pid = ?`).get(p.id).n, 0, b);
});

test('quản trị sửa khuyến mãi ngay trước lúc bấm nhận: báo xem lại, không gắn điều kiện khác điều đang hiện', async t => {
  const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('doi_luat'), gd = await a.nap(p, 100000), dau = async () => (await p.km()).cho[0].ds.map(x => x.dau), nhan = d => p.post('nr/km/nhan', { uid: p.id, gd, ds: [id], dau: d });
  const cu = await dau(); m.q('UPDATE nr_km_ct SET tile = 20 WHERE id = ?').run(id); let r = await nhan(cu); assert.equal(r.status, 409); assert.match(r.j.error, /vừa đổi/); assert.equal(p.dong().length, 0);
  for (const sai of [[], 'x', [1, 2], [null]]) assert.equal((await nhan(sai)).status, 409);
  const moi = await dau(); assert.equal((await nhan(moi)).status, 200); assert.equal((await nhan(cu)).j.trung, true, 'gửi lại sau khi đã nhận thì trả kết quả cũ');
});

test('vòng chung Tài Xỉu, Lô Tô: ván mở trước lúc nhận khuyến mãi không tính, ván sau tính đúng một lần, ván chơi một mình vẫn tính', async t => {
  const to = '1.12.23.34.45.2.13.24.35.46.3.14.25.36.47';
  for (const [i, [ban, cua]] of [['taixiu', { tai: 4000 }], ['loto', { [to]: 4000 }], ['baucua', { bau: 4000 }]].entries()) {
    const m = await mo(t), a = await m.quan(), id = await a.ct(), p = await m.nguoi('vong_' + i), gd = await a.nap(p, 100000), v = Date.now() - 5000;
    // Da dat, chua mo van thi bam nhan; van chot sau luc nhan
    const dat = v => m.q('INSERT INTO lv_cuoc(van, ban, pid, cua, dat) VALUES(?, ?, ?, ?, 4000)').run(v, ban, p.id, JSON.stringify(cua)), chot = v => m.q('UPDATE lv_cuoc SET tra = 0 WHERE van = ? AND ban = ?').run(v, ban);
    dat(v); assert.equal((await p.nhan(gd, [id])).status, 200); chot(v); await m.xong(); assert.equal(p.dong()[0].da, 0, ban + ': ván mở trước lúc nhận');
    const sau = Date.now() + 1; dat(sau); chot(sau); await m.xong(); assert.equal(p.dong()[0].da, 4000, ban + ': đúng một lần');
    assert.equal(m.q('SELECT COUNT(*) n FROM nr_km_lv').get().n, 0);
    if (ban !== 'baucua') { p.van(ban, 1000); await m.xong(); assert.equal(p.dong()[0].da, 5000, ban + ': một mình'); }
    await m.dong();
  }
});
