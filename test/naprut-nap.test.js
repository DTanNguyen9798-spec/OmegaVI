// Nap bang lenh co ma (naprut.js): ma lenh, khop ma + so tien + tai khoan, ngan hang gia lap, lich su, quan tri, don vi dong.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), NR = require('../naprut.js');
const ROOT = path.join(__dirname, '..'), MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID();
const BANK = 'Ngân hàng Hoa Gió (giả lập)';
async function mo(t, dev = true, them = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-')), app = (dev ? taoDev : create)({ dir, limits: { register: 1e5 }, live: { mucBan: {} }, ...them });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu, h: r.headers }; }; return { raw: p => g('GET', p), get: p => g('GET', 'api/' + p), post: (p, b) => g('POST', 'api/' + p, b), ck: () => ck, o }; };
  const nguoi = async (ten, tuoi = true) => {
    const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: blank() }); assert.equal(r.status, 200, r.chu);
    const id = r.j.user.id; if (tuoi && dev) await c.post('ch/tuoi', { du18: true });
    const dong = () => app.q('SELECT ver, w FROM players WHERE id = ?').get(id);
    return Object.assign(c, { id, ten, chip: () => JSON.parse(dong().w).chip, chuyen: (nd = ten, tien = 100, x = {}) => c.post('nr/chuyen', { uid: id, key: khoa(), tk: 1, tien, nd, ...x }),
      rut: (chip, x = {}) => c.post('nr/rut', { uid: id, ver: dong().ver, key: khoa(), chip, nh: 0, ...x }), huy: rut => c.post('nr/rut/huy', { uid: id, id: rut }), toi: async () => (await c.get('nr')).j });
  };
  const quan = async (ten = 'quan_ly', vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200); const lam = (p, b) => c.post('admin/nr/' + p, { reason: 'thử nghiệm', ...b }); return Object.assign(c, { lam, xem: async (s = '') => (await c.get('admin/nr' + s)).j, cau: x => lam('cau', { ...structuredClone(NR.CAU), ...x }) }); };
  // Tong so khop vi: so cai, so nguon, doi soat cua chinh tinh nang
  const khop = q => { const d = app.soCai.doiChieu(); assert.deepEqual([d.lech, d.dut, d.khongRo], [[], [], []]); return Promise.all([q.xem(), q.get('admin/qt/baocao')]).then(([x, b]) => { assert.equal(x.doiSoat.lech, 0); assert.deepEqual([b.j.tong.nguoi.lech, b.j.tong.nguoi.lechSo], [0, 0]); }); };
  return { app, khach, nguoi, quan, khop, dir, tat: () => app.close() };
}
const napLenh = async (p, tien, nh = BANK) => { const r = await p.post('nr/nap', { uid: p.id, key: khoa(), nh, tien }); assert.equal(r.status, 200, r.chu); return r.j; };
const tkId = (m, so) => m.app.q('SELECT id FROM nr_tk WHERE so = ?').get(so).id;
const lenhCua = async (p, id) => (await p.toi()).lenh.find(x => x.id === id);

test('nạp: lập lệnh có mã, trang chờ có ngân hàng, số tài khoản GIA-, số tiền và mã; chuyển đúng thì cộng đúng chip, gửi lại cùng khóa không cộng hai lần', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_nap');
  const { id, ma } = await napLenh(p, 50000), l = await lenhCua(p, id);
  assert.match(ma, /^NAP-[A-Z2-9]{6}$/); assert.equal(l.tt, 'cho'); assert.equal(l.chip, 50); assert.equal(l.tien, 50000); assert.equal(l.nhTen, BANK); assert.match(l.nhSo, /^GIA-\d{6}$/);
  const k = khoa(), cuaTk = tkId(m, l.nhSo);
  assert.equal((await p.chuyen(ma, 50000, { tk: cuaTk, key: k })).status, 200);
  assert.equal(p.chip(), 50); assert.equal((await lenhCua(p, id)).tt, 'cong');
  const lai = await p.chuyen(ma, 50000, { tk: cuaTk, key: k }); assert.equal(lai.j.trung, true); assert.equal(p.chip(), 50);
  // Khoa moi, cung ma: lenh da cong roi, tien thu hai la xem tay, khong cong them
  assert.equal((await p.chuyen(ma, 50000, { tk: cuaTk })).status, 200); assert.equal(p.chip(), 50);
  assert.equal(m.app.q("SELECT vi FROM nr_gd WHERE nd = ? ORDER BY id DESC LIMIT 1").get(ma).vi, 'lenhDung');
  assert.equal(m.app.q('SELECT COUNT(*) n FROM nr_xl').get().n, 1);
});

test('khớp: sai số tiền, sai tài khoản, người khác gửi, thừa chữ, không có mã, lệnh đã hủy hay hết hạn đều vào hàng xem tay, không cộng', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_sai'), g = await m.nguoi('nguoi_khac'), q = await m.quan();
  const a = await napLenh(p, 10000), l = await lenhCua(p, a.id), tk = tkId(m, l.nhSo), tk2 = m.app.q("SELECT id FROM nr_tk WHERE ten = ? AND id <> ?").get(BANK, tk).id;
  assert.equal((await p.chuyen(a.ma, 9999, { tk })).status, 200); // sai tien
  assert.equal((await p.chuyen(a.ma, 10000, { tk: tk2 })).status, 200); // sai tai khoan (da co lenh gan, nen tien thu hai cung vao xem tay)
  const b = await napLenh(p, 20000), c = await napLenh(p, 30000), d = await napLenh(p, 40000);
  await g.chuyen(b.ma, 20000, { tk: tkId(m, (await lenhCua(p, b.id)).nhSo) }); // nguoi khac gui
  await p.chuyen(c.ma + ' chuyen tien', 30000, { tk: tkId(m, (await lenhCua(p, c.id)).nhSo) }); // thua chu
  await p.chuyen('ten nguoi_sai', 40000, { tk: tkId(m, (await lenhCua(p, d.id)).nhSo) }); // chi co ten
  const e = await napLenh(p, 50000); await p.post('nr/nap/huy', { uid: p.id, id: e.id }); // huy roi chuyen
  await p.chuyen(e.ma, 50000, { tk: tkId(m, (await lenhCua(p, e.id)).nhSo) });
  m.app.q("INSERT INTO nr_lenh(at, pid, key, ma, tk, den, tien, chip, het) VALUES(0, ?, 'het', 'NAP-HETHAN', ?, 'x', 60000, 60, 1)").run(p.id, tk);
  await p.chuyen('NAP-HETHAN', 60000, { tk });
  assert.equal(p.chip(), 0, 'khong lenh nao duoc cong');
  const vi = m.app.q('SELECT vi FROM nr_gd ORDER BY id').all().map(x => x.vi);
  assert.deepEqual(vi, ['lenhSai', 'lenhDung', 'lenhNguoi', 'maLenh', 'ten', 'lenhHuy', 'lenhHet']);
  assert.equal((await q.xem()).gd.filter(x => x.tt === 'xem').length, 7);
  assert.equal((await q.xem()).lenh.length, 1, 'chi lenh d (chi co ten) van cho chuyen tien');
});

test('mỗi lệnh chỉ cộng một lần; tối đa ba lệnh chờ; mức nạp ngoài khoảng bị từ chối; hủy lệnh thì không nạp nữa', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_cho');
  assert.equal((await p.post('nr/nap', { uid: p.id, key: khoa(), nh: BANK, tien: 5000 })).status, 400); // duoi toi thieu 10.000
  assert.equal((await p.post('nr/nap', { uid: p.id, key: khoa(), nh: BANK, tien: 11000000 })).status, 400); // tren 10 trieu
  assert.equal((await p.post('nr/nap', { uid: p.id, key: khoa(), nh: 'Ngân hàng không có (giả lập)', tien: 10000 })).status, 400);
  const x = [await napLenh(p, 10000), await napLenh(p, 10000), await napLenh(p, 10000)];
  assert.equal((await p.post('nr/nap', { uid: p.id, key: khoa(), nh: BANK, tien: 10000 })).status, 400, 'lenh thu tu bi tu choi');
  await p.post('nr/nap/huy', { uid: p.id, id: x[0].id }); assert.equal((await napLenh(p, 10000)).id > 0, true, 'huy xong lap duoc lenh moi');
});

test('ngân hàng: bốn ngân hàng giả lập, mỗi ngân hàng ba tài khoản GIA-; người chơi chọn ngân hàng, hệ thống chia tài khoản', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_nh');
  const nh = (await p.toi()).nh;
  assert.equal(nh.length, 4); for (const b of nh) { assert.equal(b.tk.length, 3); assert.match(b.ten, /giả lập/); for (const k of b.tk) assert.match(k.so, /^GIA-\d{4,10}$/); }
  assert.equal(new Set(nh.flatMap(b => b.tk.map(k => k.so))).size, 12);
  const ds = new Set(); for (let i = 0; i < 3; i++) ds.add((await lenhCua(p, (await napLenh(p, 10000, nh[1].ten)).id)).nhSo); assert.equal(ds.size, 3, 'chia deu ba tai khoan');
  assert.ok(nh[1].tk.some(k => ds.has(k.so)));
});

test('đơn vị đồng: chip = đồng / đồng cho 1 chip; rút tính theo đồng cho 1 chip; rút tối thiểu 100 chip; nạp không lời hơn rút', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_dv'), q = await m.quan();
  const a = await napLenh(p, 100000), l = await lenhCua(p, a.id); await p.chuyen(a.ma, 100000, { tk: tkId(m, l.nhSo) });
  assert.equal(p.chip(), 100);
  assert.equal((await p.rut(60, { nh: 0 })).status, 400, 'duoi 100 chip');
  const r = await p.rut(100, { nh: 0 }); assert.equal(r.status, 200, r.chu);
  assert.equal(m.app.q('SELECT tien FROM nr_rut WHERE pid = ?').get(p.id).tien, 100000);
  assert.equal((await q.cau({ dongNap: 1000, dongRut: 1001 })).status, 400, 'rut khong lai hon nap');
  assert.equal((await q.cau({ dongNap: 50 })).status, 400, 'dong cho 1 chip duoi san');
  assert.equal((await q.cau({ toiDa: 20000000 })).status, 400, 'mot lan toi da 10 trieu');
  assert.equal((await q.cau({ dongNap: 2000, dongRut: 1500 })).status, 400, 'goi 50 chip 50.000 dong: rut 1.500 dong moi chip se lai');
  assert.equal((await q.cau({ dongNap: 2000, dongRut: 1000 })).status, 200);
});

test('quản trị: xem tài khoản người chơi có lệnh đang chờ, lệnh đã cộng và giao dịch đến', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_qt'), q = await m.quan();
  const a = await napLenh(p, 10000), l = await lenhCua(p, a.id), b = await napLenh(p, 20000);
  await p.chuyen(a.ma, 10000, { tk: tkId(m, l.nhSo) });
  const ct = (await q.xem('?pid=' + p.id)).nguoi;
  assert.equal(ct.ten, 'nguoi_qt'); assert.equal(ct.chip, 10); assert.equal(ct.lenh.find(x => x.id === b.id).tt, 'cho'); assert.equal(ct.lenh.find(x => x.id === a.id).tt, 'cong');
  assert.equal(ct.gd.length, 1);
  assert.equal((await q.get('admin/nr?pid=999999')).status, 404);
});

test('dữ liệu DEV cũ tính bằng xu (cent): mở lại máy chủ thì chip giữ nguyên, lịch sử đổi 1 xu = 10.000 đ, cấu hình cũ đổi sang đồng', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-cu-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const opts = { dir, limits: { register: 1e5 }, live: { mucBan: {} } };
  let a1 = taoDev(opts);
  a1.q("INSERT INTO nr_gd(at, ma, nguon, gui, key, tk, den, tien, chip, nd, pid, dau) VALUES(0, 'GL-CU', 'nganhang', 1, 'cu1', 1, 'x', 100, 10000, 'x', NULL, 'ok')").run();
  a1.q("INSERT INTO nr_xl VALUES(1, 0, 'x', 'cong', NULL, 100, 10000, 'cu')").run();
  a1.q("INSERT INTO nr_cau(id, json) VALUES(1, '{\"tiGia\":10000}')").run();
  a1.q('DROP TABLE nr_dv').run(); // dung nhu may chu DEV cu chua co bang nr_dv
  await a1.close();
  const a2 = taoDev(opts); t.after(() => a2.close());
  assert.equal(a2.q('SELECT dv FROM nr_dv').get().dv, 'dong');
  assert.equal(a2.q("SELECT chip FROM nr_gd WHERE ma = 'GL-CU'").get().chip, 10000, 'chip giu nguyen');
  assert.equal(a2.q("SELECT tien FROM nr_gd WHERE ma = 'GL-CU'").get().tien, 1000000, '1 xu = 10.000 dong');
  assert.equal(a2.q('SELECT tien FROM nr_xl WHERE gd = 1').get().tien, 1000000);
  assert.equal(JSON.parse(a2.q('SELECT json FROM nr_cau').get().json).dongNap, 1000, 'cau cu (xu) doi sang dong, khong xoa');
  assert.equal(a2.q("SELECT COUNT(*) n FROM nr_tk_gieo").get().n, 12, 'da gieo du 12 tai khoan');
});

test('tài liệu quy ước khớp lệnh có trong docs/ và không có API nhận giao dịch từ ngoài', () => {
  const d = fs.readFileSync(path.join(ROOT, 'docs/nap-khop-lenh.md'), 'utf8');
  assert.match(d, /NAP-/); assert.match(d, /số tiền/i); assert.match(d, /tài khoản/i); assert.match(d, /xem tay/i);
  assert.ok(!Object.keys(NR).some(k => /webhook|inbound/i.test(k)));
  assert.ok(!Object.keys(require('../server.js')).some(k => /webhook/i.test(k)));
});
