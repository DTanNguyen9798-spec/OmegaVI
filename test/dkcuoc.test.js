// Dieu kien cuoc cho chip thuong va tran rut tuan, thang (dkcuoc.js): chi ban DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { xoa } = require('./win.js');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), NR = require('../naprut.js'), DK = require('../dkcuoc.js'), { dongGoi } = require('../dong-goi.js');
const NH = 'Ngân hàng Hoa Gió (giả lập)', MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID(), cho = () => new Promise(r => setTimeout(r, 10));
const toiKhi = async (xet, ten) => { for (const het = Date.now() + 20000; !xet();) { assert.ok(Date.now() < het, 'chờ quá lâu: ' + ten); await cho(); } };

async function mo(t, tuy = {}) {
  const dir = tuy.dir ?? fs.mkdtempSync(path.join(os.tmpdir(), 'dk-')), app = (tuy.tao ?? taoDev)({ dir, limits: { register: 1e5, canDuyet: 1e7 }, live: { mucBan: {}, nhip: { dat: 400, khoa: 20, xem: 20, dien: 0, gom: 5 } } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  let tat = false; const dong = async () => { if (!tat) { tat = true; await app.close(); } };
  t.after(async () => { await dong(); xoa(dir); });
  const khach = (ck = '') => { const g = async (m, p, b) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { status: r.status, j: await r.json().catch(() => null) }; }; return { get: p => g('GET', p), post: (p, b) => g('POST', p, b), ck: () => ck }; };
  const nguoiCua = (c, id, ten) => {
    const dg = () => app.q('SELECT ver, w FROM players WHERE id = ?').get(id);
    return Object.assign(c, { id, ten, ver: () => dg().ver, w: () => JSON.parse(dg().w), o,
      choi: (tro, cuoc, ma = khoa()) => c.post('choi', { uid: id, ver: dg().ver, ma, tro, cuoc }),
      rut: (chip, x = {}) => c.post('nr/rut', { uid: id, ver: dg().ver, key: khoa(), chip, nh: 0, ...x }),
      dk: async () => (await c.get('nr')).j.dk, nap: async (chip = 15000) => { let r = null; for (let con = chip; con > 0;) { const n = Math.min(con, 10000), l = await c.post('nr/nap', { uid: id, key: khoa(), nh: NH, tien: n * 1000 }); const le = app.q('SELECT * FROM nr_lenh WHERE id = ?').get(l.j.id); r = await c.post('nr/chuyen', { uid: id, key: khoa(), tk: le.tk, tien: le.tien, nd: le.ma }); if (r.status !== 200) return r; con -= n; } return r; }, // nap qua lenh NAP-, 1.000 đ = 1 chip
      nhan: su => c.post('claim', { uid: id, ver: dg().ver, id: su }) });
  };
  const nguoi = async ten => { const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: blank() }); assert.equal(r.status, 200, JSON.stringify(r.j)); await c.post('ch/tuoi', { du18: true }); return nguoiCua(c, r.j.user.id, ten); };
  const quan = async (ten = 'quan_ly', vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200); const q = Object.assign(c, {
    lam: (p, b) => c.post('admin/nr/' + p, { reason: 'thử nghiệm', ...b }), xem: async () => (await c.get('admin/nr')).j,
    dkc: (x = {}, he = {}) => q.lam('dkc', { ...structuredClone(DK.CAU), ...x, he: { ...DK.CAU.he, ...he } }),
    qua: async (amount, type = 'gift') => { const r = await c.post('admin/promo', { promo: { on: true, type, title: 'Quà ' + khoa().slice(0, 6), desc: '', reward: 'chip', amount, start: '', end: '', goal: 1, suat: 5 } }); assert.equal(r.status, 200, JSON.stringify(r.j)); return JSON.parse(app.q('SELECT json FROM config').get().json).promos.find(p => p.amount === amount && p.type === type).id; },
    chinh: (id, so, viec = 'cong', dv = 'chip') => c.post('admin/qt/chinh', { id, viec, dv, so, reason: 'thử nghiệm', key: khoa() }) }); return q; };
  const h = pid => ({ can: 0, da: 0, ...app.q('SELECT can, da FROM nr_dk WHERE pid = ?').get(pid) });
  return { app, dir, nguoi, quan, khach, nguoiCua, h, dong };
}
const banSe = async (t, p, m, ban) => { const dung = new AbortController(), sse = await fetch(`${p.o}/api/live/nghe?ban=${ban}`, { headers: { cookie: p.ck() }, signal: dung.signal }); assert.equal(sse.status, 200); sse.body.pipeTo(new WritableStream()).catch(() => {}); t.after(() => dung.abort()); const b = m.app.casino.ban[ban]; await toiKhi(() => b.pha === 'dat', 'mở ván'); return { b, ngat: () => dung.abort() }; };

test('LIVE: không bảng, không trigger, không đường; gói không chứa mã này', async t => {
  const m = await mo(t, { tao: create });
  assert.equal(m.app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'nr!_%' ESCAPE '!'").get().n, 0);
  const ra = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'dk-goi-')), 'goi'); t.after(() => fs.rmSync(path.dirname(ra), { recursive: true, force: true }));
  dongGoi(ra);
  for (const f of fs.readdirSync(ra, { recursive: true }).map(String)) { assert.doesNotMatch(f, /dkcuoc/); if (/\.(js|html)$/.test(f)) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /dkcuoc|nr_dk|nr\/dkc/, f); }
});

test('quà sự kiện phải cược đủ 5 lần mới rút được; máy chủ chặn; gửi trùng, song song không tính hai lần', async t => {
  const m = await mo(t), p = await m.nguoi('nhan_qua'), q = await m.quan(); await p.nap();
  const id = await q.qua(10000), l = await Promise.all([1, 2, 3, 4].map(() => p.nhan(id))); await q.chinh(p.id, 100000); // đủ chip cho 10 ván
  assert.equal(l.filter(r => r.status === 200).length, 1); assert.deepEqual(m.h(p.id), { can: 50000, da: 0 });
  let r = await p.rut(10000); assert.equal(r.status, 400); assert.match(r.j.error, /Còn phải cược 50\.000 chip/);
  const ma = khoa(), lap = await Promise.all(Array.from({ length: 6 }, () => p.choi('taixiu', { cua: 'tai', muc: 10000 }, ma)));
  assert.ok(lap.every(x => x.status === 200)); assert.equal(m.h(p.id).da, 10000, 'một ván, tính một lần');
  assert.deepEqual(await p.dk(), { con: 40000, can: 50000, da: 10000, rutTuan: 2000000, daTuan: 0, rutThang: 5000000, daThang: 0 });
  for (let i = 0; i < 4; i++) assert.equal((await p.choi('taixiu', { cua: 'xiu', muc: 10000 })).status, 200);
  assert.equal((await p.dk()).con, 0); assert.equal((await p.rut(10000)).status, 200);
  // Du roi nhan thuong moi: tinh lai tu dau, khong cong don so cu
  assert.equal((await p.nhan(await q.qua(2000))).status, 200); assert.deepEqual(m.h(p.id), { can: 10000, da: 0 });
  assert.equal((await p.rut(10000)).status, 400);
});

test('đặt hai cửa đối nhau, hòa, rút sớm: chỉ tính phần thắng thua thật', async t => {
  const m = await mo(t), p = await m.nguoi('hai_cua'), q = await m.quan(); await p.nap(); await p.nhan(await q.qua(100000));
  const van = async (tro, cuoc) => { const truoc = m.h(p.id).da, r = await p.choi(tro, cuoc); assert.equal(r.status, 200, JSON.stringify(r.j)); return { r: r.j, them: m.h(p.id).da - truoc }; };
  for (const [tro, cua] of [['roulette', { red: 1000, black: 1000 }], ['sicbo', { tai: 1000, xiu: 1000 }], ['longho', { d: 1000, t: 1000 }], ['baccarat', { p: 1000, b: 1000 }]]) for (let i = 0; i < 8; i++) {
    const x = await van(tro, { cua }).catch(e => { throw new Error(`${tro}: ${e.message}`); });
    assert.equal(x.them, Math.min(x.r.dat, Math.abs(x.r.tra - x.r.dat)), tro); assert.ok(x.them <= x.r.dat);
  }
});

test('ván đang dở không tính; tắt máy giữa chừng thì còn nguyên, xong mới tính một lần', async t => {
  let m = await mo(t); const p = await m.nguoi('van_do'), q = await m.quan(); await p.nap(); await p.nhan(await q.qua(100000));
  const van = await p.choi('khobau', { viec: 'mo', muc: 1000, n: 3 }); assert.equal(van.status, 200, JSON.stringify(van.j)); assert.equal(m.h(p.id).da, 0, 'mở ván chưa tính');
  const ck = p.ck(), dir = m.dir; await m.dong();
  m = await mo(t, { dir }); const p2 = m.nguoiCua(m.khach(ck), p.id, 'van_do');
  assert.deepEqual(m.h(p.id), { can: 500000, da: 0 });
  // Lat tung o toi khi trung bay hoac duoc mot o roi lay
  const g = van.j.kq.live; let live = (await p2.choi('khobau', { viec: 'lat', i: 0, van: g.van, buoc: g.buoc })).j.kq.live;
  if (!live.done) { assert.equal(m.h(p.id).da, 0, 'lật ô chưa tính'); live = (await p2.choi('khobau', { viec: 'lay', van: g.van, buoc: live.buoc })).j.kq.live; }
  const mong = Math.min(1000, Math.abs((live.back ?? 0) - 1000)); assert.equal(live.done, true); assert.equal(m.h(p.id).da, mong);
  await p2.choi('khobau', { viec: 'lay', van: g.van, buoc: live.buoc }); assert.equal(m.h(p.id).da, mong, 'gửi lại ván đã xong không tính');
});

test('ván bị ép kết quả không tính', async t => {
  const m = await mo(t), p = await m.nguoi('van_ep'), q = await m.quan(); await p.nap(); await p.nhan(await q.qua(100000));
  assert.equal((await m.khach().post('dev/next', { tro: 'taixiu', kb: 'boba' })).status, 200);
  const r = await p.choi('taixiu', { cua: 'tai', muc: 1000 }); assert.equal(r.status, 200); assert.equal(r.j.kb, 'boba'); assert.equal(m.h(p.id).da, 0);
  await p.choi('taixiu', { cua: 'tai', muc: 1000 }); assert.equal(m.h(p.id).da, 1000);
});

test('bắn cá: chỉ tính khi kéo lưới, theo tiền đạn', async t => {
  const m = await mo(t), p = await m.nguoi('ban_ca'), q = await m.quan(); await p.nap(); await p.nhan(await q.qua(100000));
  const L = require('../maychoi.js').nap(); const ti = L("luVg = 'luoi'; luLoai().map(luChet)"), hu = L("(h => h ? { n: h.n, x: h.x } : null)(TILE.hu['luoi'])");
  const ban = await p.choi('luoi', { viec: 'ban', ti, hu, dan: Array(20).fill([100, 'com', 0]) }); assert.equal(ban.status, 200, JSON.stringify(ban.j));
  assert.equal(m.h(p.id).da, 0, 'mẻ chưa kéo');
  assert.equal((await p.choi('luoi', { viec: 'keo' })).status, 200); assert.equal(m.h(p.id).da, 2000);
  await p.choi('luoi', { viec: 'keo' }); assert.equal(m.h(p.id).da, 2000);
});

test('Casino Live: trả xong mới tính, phần thắng thua thật; xóa cược và hoàn khi tắt máy không tính', async t => {
  let m = await mo(t); const p = await m.nguoi('ban_live'), q = await m.quan(); await p.nap(); await p.nhan(await q.qua(100000));
  assert.equal((await p.post('live/nap', { uid: p.id, ver: p.ver(), so: 10000 })).status, 200);
  let { b, ngat } = await banSe(t, p, m, 'longho');
  // May ban thi lenh co the toi sau luc khoa cuoc (409): lam lai ca nhom lenh o van sau
  const dat = (van, cua) => p.post('live/dat', { uid: p.id, ma: khoa(), ban: 'longho', van, cua }), cuoc = v => m.app.q("SELECT dat, tra, hoan FROM lv_cuoc WHERE van = ? AND pid = ?").get(v, p.id);
  const trongVan = async (...lenh) => { for (const het = Date.now() + 20000; Date.now() < het;) { await toiKhi(() => b.pha === 'dat', 'mở ván'); const van = b.van; let r; for (const l of lenh) if ((r = await l(van)).status !== 200) break; if (r.status === 200) return van; assert.equal(r.status, 409, JSON.stringify(r.j)); await toiKhi(() => b.van !== van, 'ván sau'); } assert.fail('không kịp đặt ở ván nào'); };
  // Phan thang thua cua moi van da tra: thuong chi co mot van, them khi nhom lenh phai lam lai
  const tong = () => m.app.q("SELECT TOTAL(MIN(dat, ABS(tra - dat))) s FROM lv_cuoc WHERE pid = ? AND tra IS NOT NULL AND hoan = 0").get(p.id).s;
  const van = await trongVan(v => dat(v, { d: 1000 })); // mot cua: thang, thua hay hoa deu co phan chenh, tinh hai lan la lo ngay
  await toiKhi(() => cuoc(van).tra !== null, 'trả ván');
  const x = cuoc(van), mong = Math.min(x.dat, Math.abs(x.tra - x.dat)); assert.ok(mong > 0); assert.equal(m.h(p.id).da, mong, 'một ván Live chỉ tính một lần');
  let do_, lan = 0; do { // dung dong ho ban ngay khi van con nhan cuoc (app.close() lam viec khac truoc roi moi dung ban)
    assert.ok(lan++ < 20, 'không dừng kịp trong ván'); do_ = await trongVan(v => dat(v, { d: 500 }), v => p.post('live/xoa', { uid: p.id, ban: 'longho', van: v }), v => dat(v, { d: 700 }));
  } while (b.van !== do_ || b.pha !== 'dat');
  m.app.casino.dong(); const daTra = tong(); ngat(); const dir = m.dir; await m.dong();
  m = await mo(t, { dir }); const c = cuoc(do_);
  assert.equal(c.hoan, 1); assert.equal(c.tra, 700); assert.equal(m.h(p.id).da, daTra, 'ván hoàn, cược đã xóa không tính');
});

test('đổi điểm ra chip cũng là thưởng; hệ số theo loại chốt lúc nhận; quản trị cộng mặc định không tính; tắt thì không chặn', async t => {
  const m = await mo(t), p = await m.nguoi('doi_diem'), q = await m.quan(); await p.nap();
  await q.chinh(p.id, 5000); assert.deepEqual(m.h(p.id), { can: 0, da: 0 });
  await q.chinh(p.id, 100, 'cong', 'diem'); assert.deepEqual(m.h(p.id), { can: 0, da: 0 }, 'điểm chưa đổi chưa tính');
  assert.equal((await p.post('doidiem', { uid: p.id, ver: p.ver() })).status, 200); assert.deepEqual(m.h(p.id), { can: 500, da: 0 });
  assert.equal((await q.dkc({}, { doidiem: 2, quantri: 3 })).status, 200); assert.deepEqual(m.h(p.id), { can: 500, da: 0 }, 'đã nhận giữ hệ số cũ');
  await p.post('doidiem', { uid: p.id, ver: p.ver() }); assert.equal(m.h(p.id).can, 700); await q.chinh(p.id, 1000); assert.equal(m.h(p.id).can, 3700);
  await q.chinh(p.id, 1000, 'tru'); assert.equal(m.h(p.id).can, 3700, 'trừ chip không giảm điều kiện');
  assert.equal((await p.rut(10000)).status, 400);
  await q.dkc({ bat: false }); assert.equal((await p.dk()).con, 0); await q.chinh(p.id, 1000); assert.equal((await p.rut(10000)).status, 200);
  await q.dkc(); assert.equal((await p.dk()).con, 3700, 'bật lại vẫn còn'); assert.equal((await p.rut(10000)).status, 400);
  await q.dkc({}, { quantri: 0, doidiem: 0 }); await p.post('doidiem', { uid: p.id, ver: p.ver() }); assert.equal(m.h(p.id).can, 3700);
});

test('trần rút tuần, tháng: tính lệnh chờ và đã duyệt, không tính lệnh hủy, từ chối; gửi song song không vượt', async t => {
  const m = await mo(t), p = await m.nguoi('tran_rut'), q = await m.quan(); await p.nap(); await q.chinh(p.id, 100000); assert.equal((await q.lam('cau', { ...(await q.xem()).cau, rutNgay: 1000000 })).status, 200); // trần ngày để trần tuần, tháng là thứ được thử
  assert.equal((await q.dkc({ rutTuan: 50000, rutThang: 0 })).status, 200);
  const l = await Promise.all(Array.from({ length: 8 }, () => p.rut(20000))); assert.equal(l.filter(r => r.status === 200).length, 1, 'cùng phiên bản ví: một lệnh');
  assert.equal((await p.rut(20000)).status, 200); l.push(await p.rut(20000));
  assert.match(l.find(r => r.status === 400).j.error, /Mỗi tuần rút tối đa 50\.000 chip/);
  const ids = (await p.get('nr')).j.rut.map(r => r.id);
  await p.post('nr/rut/huy', { uid: p.id, id: ids[0] }); await q.lam('rut', { id: ids[1], duyet: false }); assert.equal((await p.dk()).daTuan, 0);
  const x = (await p.rut(40000)).j.id; await q.lam('rut', { id: x, duyet: true }); assert.equal((await p.rut(20000)).status, 400);
  await q.dkc({ rutTuan: 0, rutThang: 50000 }); assert.match((await p.rut(20000)).j.error, /Mỗi tháng rút tối đa 50\.000 chip/); assert.equal((await p.rut(10000)).status, 200);
  await q.dkc({ rutTuan: 0, rutThang: 0 }); assert.equal((await p.rut(20000)).status, 200);
});

test('quyền và kiểm dữ liệu: mặc định chỉ Chủ, Chủ giao được, ghi nhật ký; xóa tài khoản thì xóa điều kiện', async t => {
  const m = await mo(t), q = await m.quan(), p = await m.nguoi('khach_dk');
  assert.equal((await p.post('admin/nr/dkc', {})).status, 401);
  for (const vai of ['hotro', 'ketoan', 'quanly']) { const c = await m.quan('nv_' + vai, vai); assert.equal((await c.dkc()).status, 403, vai); assert.equal((await c.xem()).quyen.dk, false); }
  for (const [x, he] of [[{ bat: 1 }], [{}, { qua: -1 }], [{}, { qua: 101 }], [{}, { qua: 1.5 }], [{}, { qua: '5' }], [{ rutTuan: -1 }], [{ rutTuan: 50 }], [{ rutThang: 1e13 }], [{ he: null }]]) assert.equal((await q.lam('dkc', { ...structuredClone(DK.CAU), ...x, ...(he && { he: { ...DK.CAU.he, ...he } }) })).status, 400, JSON.stringify([x, he]));
  assert.equal((await q.lam('dkc', { ...DK.CAU, reason: '' })).status, 400);
  assert.equal((await q.dkc({}, { qua: 7 })).status, 200); assert.equal((await q.xem()).dk.he.qua, 7);
  assert.match(m.app.q("SELECT detail FROM audit WHERE action = 'Đổi điều kiện cược, trần rút (giả lập)' ORDER BY id DESC").get().detail, /he\.qua: 5 → 7/);
  await p.nhan(await q.qua(1000)); assert.equal(m.h(p.id).can, 7000);
  // Tai khoan chua co lich su bi xoa han (ma so co the dung lai)
  const moi = await m.nguoi('chua_choi'); m.app.q('INSERT INTO nr_dk VALUES(?, 5, 0)').run(moi.id);
  const x = await moi.post('dev/delete', { pid: moi.id }); assert.equal(x.status, 200, JSON.stringify(x.j)); assert.equal(x.j.han, true); assert.deepEqual(m.h(moi.id), { can: 0, da: 0 });
});

test('Casino Live và casino ngoài: thắng, thua, hòa đều tính đúng một lần; kho còn trigger bản đầu (tính hai lần) thì mở lại là hết', async t => {
  let m = await mo(t); const p = await m.nguoi('live_mot_lan'); let ma = 0;
  const thu = () => {
    m.app.q('INSERT OR REPLACE INTO nr_dk VALUES(?, 1000000, 0)').run(p.id);
    const them = (chay, mong, ten) => { const truoc = m.h(p.id).da; chay(++ma); assert.equal(m.h(p.id).da - truoc, mong, ten); };
    for (const [tra, mong] of [[0, 1000], [2000, 1000], [1000, 0], [500, 500], [9000, 1000]]) {
      them(i => { m.app.q("INSERT INTO lv_cuoc(van, ban, pid, cua, dat) VALUES(?, 'longho', ?, '{}', 1000)").run(i, p.id); m.app.q('UPDATE lv_cuoc SET tra = ? WHERE van = ?').run(tra, i); }, mong, `live trả ${tra}`);
      them(i => { m.app.q('INSERT INTO lv_ngoai(ma, pid, dat, luc) VALUES(?, ?, 1000, 1)').run('x:' + i, p.id); m.app.q('UPDATE lv_ngoai SET tra = ? WHERE ma = ?').run(tra, 'x:' + i); }, mong, `ngoài trả ${tra}`);
    }
    them(i => { m.app.q('INSERT INTO lv_ngoai(ma, pid, dat, luc) VALUES(?, ?, 1000, 1)').run('x:' + i, p.id); m.app.q('UPDATE lv_ngoai SET huy = 1 WHERE ma = ?').run('x:' + i); }, 0, 'hủy');
  };
  thu();
  m.app.q('CREATE TRIGGER nr_dk_live AFTER UPDATE OF tra ON lv_cuoc BEGIN UPDATE nr_dk SET da = da + NEW.dat WHERE pid = NEW.pid; END').run();
  const dir = m.dir; await m.dong(); m = await mo(t, { dir }); thu();
});

test('loại thưởng mới thêm vào mã: cấu hình đã lưu từ trước cũng có hệ số, trigger không bỏ sót', async t => {
  let m = await mo(t); const p = await m.nguoi('loai_moi'); const k = structuredClone(DK.CAU); delete k.he.qua; k.he.ma = 9;
  m.app.q('UPDATE nr_dk_cau SET json = ?').run(JSON.stringify(k)); const dir = m.dir; await m.dong(); m = await mo(t, { dir });
  m.app.q("INSERT INTO nguon_nguoi VALUES(?, '2026-01-01', 'qua', 'chip', 100, 0)").run(p.id); assert.equal(m.h(p.id).can, 500);
  m.app.q("INSERT INTO nguon_nguoi VALUES(?, '2026-01-01', 'ma', 'chip', 100, 0)").run(p.id); assert.equal(m.h(p.id).can, 1400, 'hệ số đã đặt giữ nguyên');
});

test('mọi nguồn chip đều đã xếp loại thưởng hay không thưởng: thêm nguồn mới phải quyết ở đây', () => {
  const KHONG = ['dau', 'diemdanh', 'vongquay', 'capmay', 'lech', 'dev', 'xoa', 'dautu', 'epbai', 'cuahang', 'napgia', 'rutgia', 'kmnap']; // kmnap: da cuoc du moi vao vi (khuyennap.js); diemdanh, vongquay chi ra diem: tinh luc doi diem
  assert.deepEqual(Object.keys(require('../quantri.js').NGUON).sort(), [...KHONG, ...Object.keys(DK.LOAI), 'chuyen'].sort());
});

test('mức rút tối thiểu không được đặt cao hơn trần tuần, tháng: không thì không ai rút được', async t => {
  const m = await mo(t), q = await m.quan(); assert.equal((await q.dkc({ rutTuan: 20000 })).status, 200);
  const cau = x => q.lam('cau', { ...(({ cau: k }) => k)(m.k), ...x }); m.k = await q.xem();
  const r = await cau({ rutMin: 30000, rutNgay: 40000 }); assert.equal(r.status, 400); assert.match(r.j.error, /trần rút mỗi tuần/);
  assert.equal((await cau({ rutMin: 20000, rutNgay: 40000 })).status, 200);
});
