// So chip, chinh va chuyen, ti le tra, tai khoan may, doi thuong, quang cao, bao cao (quantri.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), zlib = require('node:zlib');
const { DatabaseSync } = require('node:sqlite');
const { create, setAdmin, blank, openDb } = require('../server.js'), { taoDev, congCu } = require('../dev.js'), { heTaiXiu } = require('../choi.js'), { docHinh, dangGiu } = require('../quantri.js'), thuLai = require('./thu-lai.js');
const MK = 'mat-khau-thu-1', khoa = () => crypto.randomUUID(), ngay = (lui = 0) => new Date(Date.now() - lui * 864e5).toLocaleDateString('sv');

async function mo(t, { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qt-')), dev, live } = {}) {
  const app = (dev ? taoDev : create)({ dir, limits: { register: 1e5 }, live }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`; let dong = false;
  const tat = async () => { if (dong) return; dong = true; await app.close(); };
  t.after(async () => { await tat(); fs.rmSync(dir, { recursive: true, force: true }); });
  const khach = () => { let ck = ''; const g = async (m, p, b) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie: ck, origin: o, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); const buf = Buffer.from(await r.arrayBuffer()); let j = null; try { j = JSON.parse(buf); } catch {} return { status: r.status, j, buf, headers: r.headers }; }; return { nghe: async b => { const h = new AbortController(), r = await fetch(`${o}/api/live/nghe?ban=${b}`, { headers: { cookie: ck }, signal: h.signal }); (async () => { try { for await (const _ of r.body); } catch {} })(); return () => h.abort(); }, get: p => g('GET', p), post: (p, b) => g('POST', p, b), put: (p, b) => g('PUT', p, b) }; };
  const nguoi = async (ten, w) => { const c = khach(), r = await c.post('register', { name: ten, pass: MK, w: { ...blank(), ...w } }); assert.equal(r.status, 200, JSON.stringify(r.j)); if (dev && w?.chip) { await c.post('dev/chip', { viec: 'set', pid: r.j.user.id, loai: 'chip', so: w.chip, key: khoa() }); Object.assign(r.j, (await c.get('state')).j); } return Object.assign(c, { id: r.j.user.id, ver: r.j.ver, w: r.j.w, luu: async w => { const s = await c.put('save', { uid: c.id, ver: c.ver, w }); if (s.status === 200) { c.ver = s.j.ver; c.w = w; } return s; } }); };
  const quan = async (ten = 'quan_ly') => { await setAdmin(app, ten, MK); const c = khach(); assert.equal((await c.post('admin/login', { name: ten, pass: MK })).status, 200); return c; };
  const vi = id => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w);
  return { app, dir, o, khach, nguoi, quan, vi, tat };
}
const khop = async a => { const { tong } = (await a.get('admin/qt/baocao')).j; for (const l of ['nguoi', 'may']) assert.deepEqual([tong[l].lech, tong[l].lechDiem, tong[l].lechSo, tong[l].nlech], [0, 0, 0, 0], l); return tong; };

test('chỉnh số dư: cộng, trừ, đặt; bắt buộc lý do và khóa; gửi hai lần chỉ áp một lần', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('nguoi_mot', { chip: 500, free: 5, paid: 10, locked: 7 });
  const goi = (x, k = khoa()) => a.post('admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 100, reason: 'tặng thử', key: k, ...x });
  assert.equal((await goi({ reason: '' })).status, 400); assert.equal((await goi({ key: '' })).status, 400);
  for (const so of [0, -5, 1.5, '9', 2e9]) assert.equal((await goi({ so })).status, 400, String(so));
  assert.equal((await goi({ viec: 'xoa' })).status, 400); assert.equal((await goi({ dv: 'tien' })).status, 400);
  const k = khoa(), dong = await Promise.all(Array.from({ length: 12 }, () => goi({}, k)));
  assert.ok(dong.every(r => r.status === 200 && r.j.truoc === 500 && r.j.sau === 600)); assert.equal(dong.filter(r => !r.j.trung).length, 1); assert.equal(m.vi(p.id).chip, 600);
  assert.equal((await goi({ so: 101 }, k)).status, 409); assert.equal(m.vi(p.id).chip, 600);
  assert.equal((await goi({ viec: 'tru', so: 601 })).status, 400); assert.equal(m.vi(p.id).chip, 600);
  await goi({ viec: 'dat', so: 50 }); assert.equal(m.vi(p.id).chip, 50);
  await goi({ viec: 'tru', dv: 'diem', so: 12 }); let w = m.vi(p.id); assert.deepEqual([w.free, w.paid, w.locked], [0, 3, 7]);
  assert.equal((await goi({ viec: 'tru', dv: 'diem', so: 4 })).status, 400, 'điểm khóa không bị trừ');
  const so = (await a.get('admin/qt/chitiet?id=' + p.id)).j.so; assert.deepEqual(so.map(x => [x.viec, x.dv, x.so, x.truoc, x.sau, x.ai]), [['tru', 'diem', -12, 15, 3, 'quan_ly'], ['dat', 'chip', -550, 600, 50, 'quan_ly'], ['cong', 'chip', 100, 500, 600, 'quan_ly']]);
  for (const b of ['so_chinh', 'lenh', 'tile_so', 'mon_doi']) if (m.app.q(`SELECT 1 FROM ${b}`).get()) { assert.throws(() => m.app.q(`DELETE FROM ${b}`).run(), /chi them/); assert.throws(() => m.app.q(`UPDATE ${b} SET ${b === 'lenh' ? 'at' : 'at'} = 0`).run(), /chi them/); }
  await khop(a);
});

test('chuyển: một giao dịch, nhật ký hai đầu, không áp hai lần, không âm', async t => {
  const m = await mo(t), a = await m.quan(), x = await m.nguoi('ben_a', { chip: 300 }), y = await m.nguoi('ben_b', { chip: 1 });
  const goi = (b, k = khoa()) => a.post('admin/qt/chuyen', { tu: x.id, den: y.id, dv: 'chip', so: 200, reason: 'chuyển thử', key: k, ...b }), k = khoa();
  const r = await Promise.all([goi({}, k), goi({}, k), goi({}, k)]); assert.ok(r.every(z => z.status === 200)); assert.deepEqual([m.vi(x.id).chip, m.vi(y.id).chip], [100, 201]);
  assert.equal((await goi({})).status, 400, 'không đủ'); assert.equal((await goi({ den: x.id })).status, 400); assert.equal((await goi({ den: 9999, so: 1 })).status, 404);
  assert.deepEqual([m.vi(x.id).chip, m.vi(y.id).chip], [100, 201]);
  assert.deepEqual(m.app.q('SELECT pid, viec, so, kia FROM so_chinh ORDER BY id').all().map(z => ({ ...z })), [{ pid: x.id, viec: 'chuyendi', so: -200, kia: y.id }, { pid: y.id, viec: 'chuyenden', so: 200, kia: x.id }]);
  const song = await Promise.all([goi({ so: 60 }), goi({ so: 60 })]); assert.deepEqual(song.map(z => z.status).sort(), [200, 400]); assert.equal(m.vi(x.id).chip, 40);
  await khop(a);
});

test('quyền: không đăng nhập hoặc người chơi thường không dùng được đường nào của quản trị', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_thuong');
  for (const [k, r] of Object.entries(m.app.routes).filter(([k]) => k.includes('/admin/qt/'))) {
    assert.equal(r.role, 'admin', k); const [g, d] = k.split(' '), u = d.slice(5);
    for (const c of [m.khach(), p]) assert.equal((await (g === 'GET' ? c.get(u) : c.post(u, {}))).status, 401, k);
  }
});

test('sổ: lưu ví có đặt, trả, chip trong ván, vòng quay, đổi chip thì khớp; sửa ví thì báo lệch', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('nguoi_choi', { chip: 1000, free: 50 });
  let w = { ...p.w, chip: 900, played: 0, live: { xidach: { bet: 100, a: [], b: [] } } }; await p.luu(w); await khop(a);
  w = { ...w, chip: 1100, played: 1, live: {}, so: { xidach: [100, 200, 1] } }; await p.luu(w); await khop(a);
  w = { ...w, free: 130, spun: ngay() }; await p.luu(w); w = { ...w, free: 120, chip: 1200, doi: 10 }; await p.luu(w); const tong = await khop(a);
  assert.deepEqual([tong.nguoi.dat, tong.nguoi.tra, tong.nguoi.chip], [100, 200, 1200]);
  // Doi so dem lui hay sai kieu thi khong nhan
  w = { ...w, so: { xidach: [0, 1e9, 1], la: [1, 2, 3], taixiu: [-5, 1, 1] } }; await p.luu(w); assert.deepEqual(m.vi(p.id).so, { xidach: [100, 200, 1] }); await khop(a);
  w = { ...w, so: { xidach: [100, 200, 1] }, chip: 999200 }; await p.luu(w); // tu cho minh chip
  let b = (await a.get('admin/qt/baocao')).j.tong.nguoi; assert.deepEqual([b.lech, b.nlech], [998000, 1]);
  assert.equal((await a.get('admin/qt/nguoi?tt=lech')).j.list[0].lech, 998000);
  const k = khoa(); await a.post('admin/qt/lech', { id: p.id, reason: 'đã xem xét', key: k }); assert.equal((await a.post('admin/qt/lech', { id: p.id, reason: 'đã xem xét', key: k })).j.trung, true);
  b = await khop(a); assert.equal(b.nguoi.chip, 999200, 'xác nhận lệch không đổi số dư');
  assert.equal(dangGiu({ hainhip: { bets: [{ n: 10 }, { n: 20 }] }, luoi: { bet: 50, back: 20, airN: 0 }, xong: { bet: 9, done: true } }), 60);
});

test('quà, mã quà, điểm danh vào đúng nguồn', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('nhan_qua');
  for (const x of [{ type: 'gift', reward: 'chip', amount: 70, code: '' }, { type: 'code', reward: 'point', amount: 30, code: 'THUMA1' }]) assert.equal((await a.post('admin/promo', { promo: { on: true, title: 'Thử', desc: '', game: '', goal: 1, start: '', end: '', ...x } })).status, 200);
  const st = (await p.get('state')).j, id = st.cfg.promos.find(x => x.type === 'gift' && x.amount === 70).id;
  let r = await p.post('claim', { uid: p.id, ver: p.ver, id }); assert.equal(r.status, 200); r = await p.post('code', { uid: p.id, ver: r.j.ver, code: 'thuma1' }); assert.equal(r.status, 200); r = await p.post('checkin', { uid: p.id, ver: r.j.ver }); assert.equal(r.status, 200);
  const n = Object.fromEntries((await a.get('admin/qt/baocao')).j.nguon.map(x => [`${x.nguon}.${x.dv}`, x.vao])); assert.deepEqual(n, { 'qua.chip': 70, 'ma.diem': 30, 'diemdanh.diem': 1000 }); await khop(a);
});

test('tỉ lệ: mức sai và trò không chỉnh được bị từ chối; lưu chung, có lịch sử, về mặc định', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('xem_tile'), goi = (doi, k = khoa()) => a.post('admin/qt/tile', { doi, reason: 'thử mức', key: k });
  const s = (await a.get('admin/qt/tile')).j; assert.deepEqual(s.muc, {}); assert.deepEqual(Object.keys(s.khong).sort(), ['demla', 'lieng', 'longhoni', 'maubinh', 'phom', 'tienlen', 'xidach']); assert.equal(Object.keys(s.bang).length, require('../server.js').GAMES.length - 6);
  for (const d of [{ taixiu: 84 }, { taixiu: 99.5 }, { taixiu: 90.2 }, { taixiu: '90' }, { tienlen: 90 }, { khongco: 90 }, {}]) assert.equal((await goi(d)).status, 400, JSON.stringify(d));
  const x = (await a.post('admin/qt/tile/xem', { id: 'taixiu', muc: 90 })).j; assert.ok(Math.abs(x.cua[0][1] - .9) < .005); assert.ok(Math.abs(x.thu.ti - .9) < 5 * x.thu.sai + .005, JSON.stringify(x.thu));
  assert.deepEqual((await p.get('state')).j.cfg.tile, {}, 'xem trước không áp');
  const k = khoa(); await goi({ taixiu: 90, keno: 88.5 }, k); assert.equal((await goi({ taixiu: 90, keno: 88.5 }, k)).j.trung, true);
  assert.deepEqual((await p.get('state')).j.cfg.tile, { taixiu: 90, keno: 88.5 }); assert.deepEqual((await m.khach().get('state')).j.cfg.tile, { taixiu: 90, keno: 88.5 }, 'ai cũng cùng mức');
  await goi({ taixiu: null }); const c = (await a.get('admin/qt/tile')).j; assert.deepEqual(c.muc, { keno: 88.5 }); assert.deepEqual(c.lichsu.map(h => [h.tro, h.truoc, h.sau]), [['taixiu', 90, null], ['keno', null, 88.5], ['taixiu', null, 90]]);
  for (let L = 85; L <= 99; L += .5) assert.ok(Math.abs(heTaiXiu(L) * 105 / 216 - L / 100) < .005); assert.equal(heTaiXiu(undefined), 2);
});

test('máy: tạo, chơi theo luật, sổ khớp, không tính vào người thật', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('nguoi_that', { chip: 100 }), k = khoa();
  const tao = () => a.post('admin/qt/may/tao', { n: 12, chip: 5000, key: k }); await Promise.all([tao(), tao()]); assert.equal((await a.get('admin/qt/may')).j.n, 12);
  assert.equal(await m.app.qt.nhipMay(), 0, 'chưa bật thì không chơi');
  assert.equal((await a.post('admin/qt/may/cai', { bat: true, giay: 3600, van: 5, moi: 50 })).status, 200);
  const l = (await a.get('admin/qt/may')).j.list; await a.post('admin/qt/may/bat', { id: l[0].id, bat: false });
  for (let i = 0; i < 4; i++) assert.ok(await m.app.qt.nhipMay() >= 1); assert.equal(m.vi(l[0].id).played, 0, 'máy đã tắt không chơi');
  const tong = await khop(a); assert.ok(tong.may.van > 50); assert.equal(tong.nguoi.van, 0); assert.equal(tong.nguoi.n, 1); assert.equal(tong.nguoi.chip, 100); assert.equal(tong.may.n, 12);
  const o = (await a.get('admin/overview')).j; assert.deepEqual([o.players, o.active, o.played, o.games.length], [1, 1, 0, 0]);
  assert.equal((await m.khach().post('login', { name: l[1].name, pass: MK })).status, 401, 'không đăng nhập được vào tài khoản máy');
  assert.equal((await a.get('admin/qt/nguoi?loai=may')).j.list.length, 12); assert.deepEqual((await a.get('admin/qt/nguoi?loai=nguoi')).j.list.map(x => x.id), [p.id]);
  await a.post('admin/qt/chinh', { id: l[1].id, viec: 'dat', dv: 'chip', so: 0, reason: 'cho hết chip', key: khoa() }); assert.ok((await a.post('admin/qt/may/cap', { chip: 777, key: khoa() })).j.n >= 1); assert.equal(m.vi(l[1].id).chip, 777); await khop(a);
});

test('tên máy: LIVE luôn ghi "Máy", DEV thì không; quản trị luôn đánh dấu', async t => {
  for (const dev of [false, true]) {
    const m = await mo(t, { dev }), a = await m.quan(); await m.nguoi('that_1', { chip: 9 });
    await a.post('admin/qt/may/tao', { n: 3, chip: 5000, key: khoa() }); const l = (await m.khach().get('bxh')).j.list, may = l.filter(x => x.chip === 5000);
    assert.equal(may.length, 3); assert.ok(may.every(x => x.ten.endsWith(' (Máy)') !== dev && ('may' in x) !== dev)); assert.equal(l.at(-1).ten, 'that_1');
    assert.equal((await m.khach().get('state')).j.cfg.dev, dev); assert.ok((await a.get('admin/qt/nguoi')).j.list.filter(x => x.loai === 'may').length === 3);
  }
});

test('DEV: tài khoản thử, cộng trừ ở trang Dev, ván máy chủ rút theo mức đã đặt đều vào sổ', async t => {
  const m = await mo(t, { dev: true }), a = await m.quan(), cc = congCu(m.app); cc.seed(3); await khop(a); const l = cc.list();
  cc.chip({ viec: 'credit', pid: l[0].id, loai: 'chip', so: 500, key: khoa() }); cc.chip({ viec: 'set', pid: l[1].id, loai: 'diem', so: 40, key: khoa() }); cc.xoa(l[2].id); await khop(a);
  await a.post('admin/qt/tile', { doi: { taixiu: 85 }, reason: 'thử', key: khoa() });
  const p = await m.nguoi('choi_dev', { chip: 1e6 }), dat = tile => p.post('choi', { uid: p.id, ver: p.ver, ma: khoa(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 100, tile } });
  assert.equal((await dat(null)).status, 400, 'mức đang xem đã cũ thì không đặt'); let thang = 0;
  for (let i = 0; i < 40; i++) { const r = await dat(85); assert.equal(r.status, 200); p.ver = r.j.ver; if (r.j.tra) { thang++; assert.equal(r.j.tra, 175); } }
  assert.ok(thang > 5); const g = await khop(a); assert.deepEqual([g.nguoi.dat, g.nguoi.van], [4000, 40]);
  p.w = m.vi(p.id); await p.luu({ ...p.w, chip: p.w.chip + 1e6, devCong: 1e6 }); assert.equal(m.vi(p.id).chip, p.w.chip - 1e6, 'ví khóa: PUT /api/save không cộng được chip'); await khop(a);
  const n = await p.post('dev/nap', { uid: p.id, ver: p.ver, kieu: 'cong' }); assert.equal(n.status, 200); assert.equal(m.vi(p.id).chip, p.w.chip); await khop(a);
});

test('Casino Live: chip ở bàn, cược treo, ván đã chốt đều vào sổ; trả theo mức lúc mở ván', async t => {
  const m = await mo(t, { live: { nhip: { dat: 1500, khoa: 20, xem: 60, dien: .01, gom: 10 } } }), a = await m.quan(), p = await m.nguoi('ngoi_live', { chip: 5000 }), b = m.app.casino.ban.xocdia, doi = async f => { for (let i = 0; i < 400 && !f(); i++) await new Promise(r => setTimeout(r, 10)); assert.ok(f()); };
  assert.equal((await p.post('live/nap', { uid: p.id, ver: p.ver, so: 4000 })).status, 200); let g = await khop(a); assert.deepEqual([g.nguoi.chip, g.nguoi.live], [1000, 4000]);
  await a.post('admin/qt/tile', { doi: { xocdia: 85 }, reason: 'thử', key: khoa() }); const thoi = await p.nghe('xocdia'); await doi(() => b.pha === 'dat');
  let van = 0, dat = 0, tra = 0;
  for (let i = 0; i < 6; i++) {
    await doi(() => b.pha === 'dat' && b.van !== van && b.den - Date.now() > 1000); van = b.van; // con du 1 giay de gui cuoc tren may cham
    if (!i) assert.equal((await p.post('live/dat', { uid: p.id, ban: 'xocdia', ma: khoa(), van, cua: { le: 100 }, tile: null })).status, 400, 'mức đang xem đã cũ');
    const r = await p.post('live/dat', { uid: p.id, ban: 'xocdia', ma: khoa(), van, cua: { le: 100, chan: 100 }, tile: 85 }); assert.equal(r.status, 200, JSON.stringify(r.j));
    if (!i) { g = await khop(a); assert.equal(g.nguoi.live, 4000, 'cược treo vẫn tính'); }
    await doi(() => m.app.q('SELECT tra FROM lv_cuoc WHERE van = ?').get(van)?.tra != null); const c = m.app.q('SELECT dat, tra FROM lv_cuoc WHERE van = ?').get(van); dat += c.dat; tra += c.tra; assert.equal(c.tra, 170);
  }
  thoi(); g = await khop(a); assert.deepEqual([g.nguoi.dat, g.nguoi.tra, g.nguoi.van, g.nguoi.live], [dat, tra, 6, 4000 - dat + tra]);
  assert.deepEqual((await a.get('admin/qt/baocao')).j.tro.map(x => [x.loai, x.tro, x.dat]), [['nguoi', 'xocdia', dat]]); assert.deepEqual(m.app.casino.kiem(), []);
  const { LUAT, traTheo } = require('../live.js'), cuoc = { longho: [{ d: 100 }, 'd'], baccarat: [{ b: 1000 }, 'b'], roulette: [{ n7: 100 }], sicbo: [{ tai: 100 }], xocdia: [{ do4: 100 }] }, kq = { longho: { win: 'd' }, baccarat: { win: 'b' }, roulette: { n: 7 }, sicbo: { d: [6, 5, 4] }, xocdia: { d: [1, 1, 1, 1] } };
  for (const id in cuoc) { assert.equal(traTheo(id, undefined, cuoc[id][0], kq[id]), LUAT[id].tra(cuoc[id][0], kq[id]), id); assert.ok(traTheo(id, 85, cuoc[id][0], kq[id]) < LUAT[id].tra(cuoc[id][0], kq[id]), id); }
});

test('đổi thưởng: trừ điểm, giao món một lần, không cho món có giá trị thật', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('doi_qua', { free: 100, paid: 50, tui: { danhhieu: ['Tự Phong'] }, deo: { danhhieu: 'Tự Phong' } });
  assert.equal(m.vi(p.id).tui, undefined); assert.equal(m.vi(p.id).deo, undefined);
  const mon = x => a.post('admin/qt/mon', { mon: { ten: 'Món thử', loai: 'chip', gia: 60, giatri: 900, bat: true, thutu: 0, ...x } });
  for (const x of [{ ten: 'Thẻ cào 50k' }, { ten: 'Voucher ăn uống' }, { ten: 'Tiền mặt' }, { ten: 'Nhận 20.000 đồng' }, { loai: 'tien' }, { loai: 'khung', giatri: 'la' }, { loai: 'danhhieu', giatri: '<b>x' }, { gia: 0 }]) assert.equal((await mon(x)).status, 400, JSON.stringify(x));
  assert.equal((await mon({})).status, 200); assert.equal((await mon({ ten: 'Khung Vàng', loai: 'khung', giatri: 'vang', gia: 70 })).status, 200); assert.equal((await mon({ ten: 'Danh hiệu Vua Biển', loai: 'danhhieu', giatri: 'Vua Biển', gia: 10, bat: false })).status, 200);
  const ds = (await p.get('doithuong')).j.mon; assert.equal(ds.length, 2);
  const goi = (id, ver, key = khoa()) => p.post('doithuong', { uid: p.id, ver, id, key }), k = khoa();
  const r = await Promise.all([goi(ds[0].id, p.ver, k), goi(ds[0].id, p.ver, k)]); assert.ok(r.every(x => x.status === 200)); assert.deepEqual([m.vi(p.id).chip, m.vi(p.id).free], [900, 40]);
  let v = Math.max(...r.map(x => x.j.ver)), z = await goi(ds[1].id, v); assert.equal(z.status, 200); assert.deepEqual(z.j.w.tui, { khung: ['vang'] }); assert.equal(z.j.w.deo.khung, 'vang'); assert.deepEqual([z.j.w.free, z.j.w.paid], [0, 20]);
  assert.equal((await goi(ds[1].id, z.j.ver)).status, 400, 'đã có'); assert.equal((await goi(ds[0].id, z.j.ver)).status, 400, 'không đủ điểm'); assert.equal((await goi(ds[1].id + 1, z.j.ver)).status, 400, 'đang tắt');
  p.ver = z.j.ver; await p.luu({ ...z.j.w, tui: { khung: ['vang', 'lua'] }, deo: { khung: 'lua', danhhieu: 'Giả' } }); assert.deepEqual([m.vi(p.id).tui, m.vi(p.id).deo], [{ khung: ['vang'] }, {}], 'không tự thêm đồ được');
  assert.equal((await a.get('admin/qt/mon')).j.so.length, 2); await khop(a);
});

function png(r, c) { const k = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), s = Buffer.alloc(4); l.writeUInt32BE(d.length); s.writeUInt32BE(zlib.crc32 ? zlib.crc32(b) : 0); return Buffer.concat([l, b, s]); }, h = Buffer.alloc(13); h.writeUInt32BE(r, 0); h.writeUInt32BE(c, 4); h[8] = 8; h[9] = 2; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), k('IHDR', h), k('IDAT', zlib.deflateSync(Buffer.alloc((r * 3 + 1) * c, 120))), k('IEND', Buffer.alloc(0))]); }
test('quảng cáo: kiểm hình và link, đếm không trùng, tiền theo số đếm và đơn giá lúc đó', async t => {
  const m = await mo(t), a = await m.quan(), hinh = b => a.post('admin/qt/qc/hinh', { data: b.toString('base64') });
  for (const b of [Buffer.from('<svg onload=alert(1)>'), png(100, 40), png(3000, 100), Buffer.concat([png(400, 100), Buffer.alloc(410 * 1024)])]) assert.equal((await hinh(b)).status, 400);
  assert.equal(docHinh(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 17, 8, 0, 90, 1, 44, 3, 0, 0, 0, 0])).r, 300);
  const h = (await hinh(png(400, 100))).j, them = x => a.post('admin/qt/qc', { qc: { ten: 'Đối tác A', hinh: h.ma, link: 'https://example.com/a', vitri: 'dau', tu: '', den: '', thutu: 1, bat: true, cach: 'nghin', gia: 50000, ...x } });
  for (const x of [{ link: 'http://example.com' }, { link: 'javascript:alert(1)' }, { link: 'https://a:b@example.com' }, { hinh: 'khongco' }, { hinh: '' }, { vitri: 'giuavan' }, { gia: -1 }, { gia: 1.5 }, { tu: '2026-02-02', den: '2026-02-01' }]) assert.equal((await them(x)).status, 400, JSON.stringify(x));
  assert.equal((await them({})).status, 200); assert.equal((await them({ ten: 'Đối tác B', cach: 'bam', gia: 2000, vitri: 'giua' })).status, 200); assert.equal((await them({ ten: 'Hết hạn', den: ngay(1) })).status, 200); assert.equal((await them({ ten: 'Tháng', cach: 'thang', gia: 3100000 })).status, 200);
  const k = m.khach(), qc = (await k.get('state')).j.cfg.qc; assert.deepEqual(qc.map(x => x.ten).sort(), ['Tháng', 'Đối tác A', 'Đối tác B']); assert.ok(!('gia' in qc[0]), 'không lộ đơn giá');
  const im = await k.get('qc/hinh?ma=' + h.ma); assert.equal(im.headers.get('content-type'), 'image/png'); assert.equal((await k.get('qc/hinh?ma=la')).status, 404);
  const A = qc.find(x => x.ten === 'Đối tác A').id, B = qc.find(x => x.ten === 'Đối tác B').id;
  for (let i = 0; i < 5; i++) await k.post('qc/dem', { hien: [A, A, B, 999], bam: [B] }); const p = await m.nguoi('xem_qc'); await p.post('qc/dem', { hien: [A], bam: [B] });
  let l = (await a.get('admin/qt/qc')).j.list, f = t => l.find(x => x.ten === t); assert.deepEqual([f('Đối tác A').hien, f('Đối tác A').tien, f('Đối tác B').hien, f('Đối tác B').bam, f('Đối tác B').tien], [2, 100000, 1, 2, 4000000]);
  await a.post('admin/qt/qc', { qc: { ...f('Đối tác B'), bat: true, gia: 9000 } }); l = (await a.get('admin/qt/qc')).j.list; assert.equal(f('Đối tác B').tien, 4000000, 'đổi giá không tính lại phần đã đếm');
  const d = new Date(), so = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); assert.equal(f('Tháng').tien, Math.round(3100000000 / so)); m.app.qt.qcDon(); assert.equal((await a.get('admin/qt/qc')).j.list.find(x => x.ten === 'Tháng').tien, Math.round(3100000000 / so), 'mỗi ngày chỉ tính một lần');
  assert.ok(!JSON.stringify(m.app.q('SELECT * FROM qc_ngay').all()).includes('127.0.0.1'));
});

test('CSV: đủ bảng, có dấu nhận UTF-8, chặn công thức', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('_ten', { chip: 100 }); await p.luu({ ...p.w, chip: 60, so: { taixiu: [40, 0, 4] } });
  for (const b of ['ngay', 'tro', 'nguon', 'nguoi', 'quangcao']) { const r = await a.get('admin/qt/baocao/csv?bang=' + b); assert.equal(r.status, 200, b); assert.deepEqual([...r.buf.subarray(0, 3)], [0xef, 0xbb, 0xbf]); assert.match(r.headers.get('content-disposition'), /attachment/); }
  assert.match((await a.get('admin/qt/baocao/csv?bang=nguoi')).buf.toString(), /_ten,Người thật,60,40,0,40,0,4/); assert.equal((await a.get('admin/qt/baocao/csv?bang=constructor')).status, 400);
  m.app.q("INSERT INTO qc(ten, hinh, link, vitri, tu, den, thutu, bat, cach, gia) VALUES('=1+1', '', 'https://a.vn', 'dau', '', '', 0, 0, 'bam', 1)").run(); m.app.q('INSERT INTO qc_ngay VALUES(1, ?, 1, 0, 0)').run(ngay()); assert.match((await a.get('admin/qt/baocao/csv?bang=quangcao')).buf.toString(), /'=1\+1/);
  assert.equal((await a.get('admin/qt/baocao?tu=2026-05-05&den=2026-05-01')).status, 400);
});

test('nâng cấp cơ sở dữ liệu cũ: giữ nguyên người chơi và ví, sổ khớp ngay', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qt-cu-')), cu = openDb(dir), w = JSON.stringify({ ...blank(), chip: 1234, free: 5, played: 9, live: { xidach: { bet: 50 } } });
  for (let i = 0; i < 3; i++) cu.q('INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES(?, ?, ?, ?, ?, 1, 1)').run('Cu' + i, 'cu' + i, Buffer.alloc(16), Buffer.alloc(32), w); const truoc = JSON.stringify(cu.q('SELECT * FROM players').all()); cu.db.close();
  const m = await mo(t, { dir }), a = await m.quan(); assert.equal(JSON.stringify(m.app.q('SELECT * FROM players').all().map(({ loai, ...x }) => x)), truoc);
  let g = await khop(a); assert.deepEqual([g.nguoi.n, g.nguoi.chip, g.nguoi.cho], [3, 3702, 150]); await m.tat();
  const db = new DatabaseSync(path.join(dir, 'omegavi.db')), n = db.prepare('SELECT SUM(vao) v FROM nguon_ngay').get().v; db.close(); const m2 = create({ dir }); assert.equal(m2.q('SELECT SUM(vao) v FROM nguon_ngay').get().v, n, 'mở lại không ghi sổ hai lần'); await m2.close();
});

test('300 người cùng lưu, cùng đếm quảng cáo: không lỗi, sổ khớp', async t => {
  const m = await mo(t), a = await m.quan(), salt = Buffer.alloc(16), { q } = m.app, ds = [];
  for (let i = 0; i < 300; i++) { const id = Number(q('INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES(?, ?, ?, ?, ?, 1, 1)').run('tai' + i, 'tai' + i, salt, salt, JSON.stringify({ ...blank(), chip: 1000 })).lastInsertRowid), tk = crypto.randomBytes(32).toString('base64url'); ds.push([id, tk]); }
  // Phien dang nhap that cho mot nguoi de biet dang luu, roi nhan ra
  const mau = await m.nguoi('mau_1'), s = q("SELECT * FROM sessions WHERE kind = 'p' AND uid = ?").get(mau.id); assert.ok(s);
  const cot = Object.keys(s), them = q(`INSERT INTO sessions(${cot.join(',')}) VALUES(${cot.map(() => '?').join(',')})`), sha = x => crypto.createHash('sha256').update(x).digest('hex'); for (const [id, tk] of ds) them.run(...cot.map(k => k === 'uid' ? id : typeof s[k] === 'string' && s[k].length === 64 ? sha(tk) : s[k]));
  const goi = async ([id, tk]) => { let ver = null; for (let v = 1; v <= 5; v++) { ver ??= q('SELECT ver FROM players WHERE id = ?').get(id).ver; const r = await thuLai(() => fetch(m.o + '/api/save', { method: 'PUT', headers: { cookie: `ov_choi=${tk}`, origin: m.o, 'content-type': 'application/json' }, body: JSON.stringify({ uid: id, ver, w: { ...blank(), chip: 1000 - v * 10, played: v, so: { taixiu: [v * 10, 0, v] } } }) })); assert.equal(r.status, 200, await r.clone().text()); ver = (await r.json()).ver; } };
  await Promise.all(ds.map(goi)); const g = await khop(a); assert.equal(g.nguoi.dat, 300 * 50);
});
