// may-chu.json (cauhinh-may.js), bao tri, trang Cau hinh may chu (maychu-qt.js)
const PT = require('../phongthu.js'), test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), { spawn } = require('node:child_process');
const { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js'), { taoMayChu, THONG_BAO } = require('../cauhinh-may.js'), { cauHinh } = require('../cauhinh.js'), { NAP_MOI } = require('../maychu-qt.js'), { xoa, xoaSau } = require('./win.js');
const ROOT = path.join(__dirname, '..'), PASS = 'mat-khau-thu-1', LY = 'thử cấu hình', tam = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cauhinh-')), doi = ms => new Promise(r => setTimeout(r, ms));
const ghi = (dir, o) => fs.writeFileSync(path.join(dir, 'may-chu.json'), typeof o === 'string' ? o : JSON.stringify(o));

test('tệp: mặc định, giá trị sai và JSON hỏng thì giữ giá trị đang dùng, mục nóng đổi ngay, mục khác chờ mở lại', async t => {
  const dir = tam(), log = []; xoaSau(t, dir); const moi = (o = {}) => taoMayChu({ dir, env: {}, ghiLog: m => log.push(m), ...o });
  const a = moi(); assert.deepEqual(a.mo, { tenMien: '', cong: 8123, host: '127.0.0.1', https: false, proxy: false, cdn: '', cacheAnhGiay: 3600, nen: true, baoTri: false, thongBaoBaoTri: '', dangKyMoiGio: 10 }); assert.deepEqual(a.choEnv(), {}); assert.equal(log.length, 0);
  ghi(dir, { cong: 9000, cacheAnhGiay: 60, baoTri: true, tenMien: 'A.vn, www.a.vn' }); await doi(1050);
  assert.equal(a.lay('cacheAnhGiay'), 60); assert.equal(a.baoTri(), THONG_BAO); assert.equal(a.lay('cong'), 8123, 'cổng chờ mở lại'); assert.equal(a.trang().muc.find(x => x.k === 'cong').cho, true);
  ghi(dir, '{ "baoTri": fal'); await doi(1050); assert.equal(a.baoTri(), THONG_BAO); assert.match(log.at(-1), /không phải JSON hợp lệ/); assert.ok(a.trang().hong);
  ghi(dir, { cacheAnhGiay: -1, baoTri: 'yes', nen: false, la: 1 }); await doi(1050); assert.deepEqual([a.lay('cacheAnhGiay'), a.lay('baoTri'), a.lay('nen')], [60, true, false]); assert.ok(log.some(m => /cacheAnhGiay/.test(m)) && log.some(m => /mục lạ la/.test(m)));
  fs.rmSync(path.join(dir, 'may-chu.json')); await doi(1050); assert.deepEqual([a.lay('cacheAnhGiay'), a.baoTri(), a.lay('nen')], [3600, '', true]);
  for (const [k, ds] of Object.entries({ cong: [1023, 65536, '9000', 1.5], host: ['a b', 1], tenMien: ['https://a.vn', 'a.vn:80', 'a_b'], cdn: ['http://a.vn', 'https://a.vn/x', 'https://u:p@a.vn', 'x'], cacheAnhGiay: [31536001], thongBaoBaoTri: ['x'.repeat(201), 'a\nb'], dangKyMoiGio: [0, 1001], https: [1] })) for (const v of ds) { ghi(dir, { [k]: v }); assert.deepEqual(moi().mo, a.mo, `${k}=${v}`); }
  ghi(dir, { host: '0.0.0.0' }); assert.equal(moi().mo.host, '0.0.0.0'); assert.equal(moi({ laDev: true }).mo.host, '127.0.0.1', 'DEV chỉ nghe trên máy này');
  const khac = path.join(dir, 'khac.json'); fs.writeFileSync(khac, '\ufeff{"cong":9100}'); assert.equal(moi({ env: { CAU_HINH: khac } }).mo.cong, 9100);
});
test('LIVE: biến môi trường thắng may-chu.json, may-chu.json thắng may-chu.env', t => {
  const dir = tam(), env = path.join(dir, 'may-chu.env'); xoaSau(t, dir); fs.writeFileSync(env, 'PORT=9001\nHTTPS=1\nTEN_MIEN=cu.vn\nTZ=Asia/Ho_Chi_Minh'); ghi(dir, { cong: 9002, https: false, tenMien: 'moi.vn, www.moi.vn' });
  const json = taoMayChu({ dir, env: {} }).choEnv(), c = cauHinh({}, env, json); assert.deepEqual([c.port, c.https, c.hosts, c.tz], [9002, false, ['moi.vn', 'www.moi.vn'], 'Asia/Ho_Chi_Minh']); assert.equal(cauHinh({ PORT: '9003' }, env, json).port, 9003);
});

const maTai = dir => ({ 'x-omegavi-tai-cho': PT.maTaiCho(dir) });
async function mo(t, { tao = taoDev, json, ...o } = {}) {
  const dir = tam(); if (json) ghi(dir, json); const app = tao({ dir, ...o }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(async () => { await app.close(); xoa(dir); });
  const g = `http://127.0.0.1:${app.server.address().port}`, khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { ...(p === 'may-chu/trang-thai' && maTai(dir)), cookie: ck, origin: g, ...(b && { 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }), s = r.headers.getSetCookie().at(-1)?.split(';')[0]; if (s) ck = s; return { st: r.status, j: await r.json() }; }; };
  const quan = async (ten, vai) => { await setAdmin(app, ten, PASS); app.q('UPDATE admins SET vai = ? WHERE name = ?').run(vai, ten); const c = khach(); assert.equal((await c('POST', 'admin/login', { name: ten, pass: PASS })).st, 200); return c; };
  const nguoi = async (ten, chip = 100000) => { const c = khach(), r = await c('POST', 'register', { name: ten, pass: PASS }), id = r.j.user.id; app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip, id);
    const p = () => { const x = app.q('SELECT w, ver FROM players WHERE id = ?').get(id); return { ver: x.ver, w: JSON.parse(x.w) }; }; return { c, id, p, choi: (tro, cuoc, ma = crypto.randomUUID()) => c('POST', 'choi', { uid: id, ver: p().ver, ma, tro, cuoc }) }; };
  return { app, dir, g, khach, quan, nguoi, bat: async on => { ghi(dir, { baoTri: on, thongBaoBaoTri: 'Nghỉ tới 9 giờ' }); await doi(1050); } };
}
test('bảo trì: chặn cược và nạp mới, ván dở chơi xong được trả đúng, lệnh gửi lặp vẫn có kết quả cũ, quản trị vẫn vào', async t => {
  const m = await mo(t), a = await m.nguoi('nguoi_a'), chu = await m.quan('sep', 'chu');
  const ma = crypto.randomUUID(), xong = await a.choi('taixiu', { cua: 'tai', muc: 100 }, ma); assert.equal(xong.st, 200);
  // Mo toi khi con van xi dach dang do
  let v; for (let i = 0; i < 50 && !(v && !v.done); i++) { const r = await a.choi('xidach', { viec: 'mo', muc: 100 }); assert.equal(r.st, 200, JSON.stringify(r.j)); v = a.p().w.live.xidach; } assert.ok(v && !v.done);
  await m.bat(true);
  for (const [tro, cuoc] of [['taixiu', { cua: 'tai', muc: 100 }], ['baucua', { cua: { bau: 100 } }], ['poker', { viec: 'mo', muc: 100 }]]) { const truoc = a.p(), r = await a.choi(tro, cuoc); assert.equal(r.st, 403, tro + JSON.stringify(r.j)); assert.equal(r.j.error, 'Nghỉ tới 9 giờ', tro); assert.equal(r.j.baoTri, true); assert.deepEqual(a.p(), truoc); }
  assert.equal((await a.choi('taixiu', { cua: 'tai', muc: 100 }, ma)).st, 200, 'gửi lặp');
  // Chua du 16 diem thi luat khong cho dan: rut toi khi dan duoc hoac van tu xong
  const chip = a.p().w.chip; for (let i = 0; i < 12 && !a.p().w.live.xidach.done; i++) {
    const { van, buoc } = JSON.parse(m.app.q("SELECT g FROM choi_do WHERE pid = ? AND tro = 'xidach'").get(a.id).g); let r = await a.choi('xidach', { viec: 'dung', van, buoc });
    if (r.st === 400) r = await a.choi('xidach', { viec: 'rut', van, buoc }); assert.equal(r.st, 200, JSON.stringify(r.j));
  }
  assert.equal(a.p().w.live.xidach.done, true); assert.equal(a.p().w.chip, chip + a.p().w.live.xidach.back); assert.deepEqual(m.app.soCai.doiChieu().lech, []);
  const s = (await a.c('GET', 'state')).j; assert.equal(s.baoTri, 'Nghỉ tới 9 giờ'); assert.equal((await chu('GET', 'admin/overview')).st, 200); await m.quan('sep2', 'chu'); // dang nhap quan tri giua luc bao tri
  const tt = (await m.khach()('GET', 'may-chu/trang-thai')).j; assert.deepEqual(Object.keys(tt).sort(), ['ban', 'baoTri', 'chayGiay', 'moiTruong', 'thongBao']); assert.equal(tt.baoTri, true);
  for (const d of NAP_MOI) assert.ok(m.app.routes[d], d);
  { const truoc = a.p(), n = await a.c('POST', 'dev/nap', { uid: a.id, ver: truoc.ver, kieu: 'cong' }); assert.equal(n.j.baoTri, true, JSON.stringify(n.j)); assert.deepEqual(a.p(), truoc); }
  await m.bat(false); assert.equal((await a.choi('taixiu', { cua: 'tai', muc: 100 })).st, 200); assert.equal((await a.c('GET', 'state')).j.baoTri, undefined);
});
test('bảo trì: nạp giả lập và mua gói bị từ chối, không để lại dòng nào, chip không đổi; gửi lặp lệnh đã xong thì vẫn trả kết quả', async t => {
  const m = await mo(t), a = await m.nguoi('nguoi_b'), tk = (await a.c('GET', 'nr/nganhang')).j.tk[0]; assert.ok(tk);
  const lenh = key => a.c('POST', 'nr/chuyen', { uid: a.id, key, tk: tk.id, tien: 100000, nd: 'nguoi_b' });
  assert.equal((await lenh('khoa-lan-1')).st, 200); const goi = (await a.c('GET', 'ch')).j; await a.c('POST', 'ch/tuoi', { uid: a.id, du18: true }); await m.bat(true);
  const dem = () => ['nr_gd', 'nr_lenh', 'ch_don', 'dt_mua'].map(b => m.app.q(`SELECT COUNT(*) n FROM ${b}`).get().n), truoc = [dem(), a.p()];
  const r = await lenh('khoa-lan-2'); assert.equal(r.st, 403); assert.equal(r.j.baoTri, true); assert.equal((await lenh('khoa-lan-1')).j.trung, true);
  const n = await a.c('POST', 'nr/nap', { uid: a.id, key: 'khoa-nap-1', ngan: tk.ten, tien: 100000 }); assert.equal(n.j.baoTri, true, JSON.stringify(n.j));
  const g = (goi.goi ?? [])[0]; assert.ok(g, JSON.stringify(goi).slice(0, 300)); const r2 = await a.c('POST', 'ch/mua', { uid: a.id, ver: a.p().ver, key: 'khoa-mua-1', goi: g.id }); assert.equal(r2.j.baoTri, true, JSON.stringify(r2.j));
  assert.deepEqual([dem(), a.p()], truoc);
});
test('bảo trì: lệnh nạp bị từ chối không trừ lượt giới hạn; lệnh, thẻ đã xong gửi lại vẫn có kết quả', async t => {
  const m = await mo(t), a = await m.nguoi('nguoi_e'), tk = (await a.c('GET', 'nr/nganhang')).j.tk[0]; await a.c('POST', 'ch/tuoi', { uid: a.id, du18: true });
  const nap = key => a.c('POST', 'nr/nap', { uid: a.id, key, ngan: tk.ten, tien: 100000 }), chuyen = key => a.c('POST', 'nr/chuyen', { uid: a.id, key, tk: tk.id, tien: 100000, nd: 'nguoi_e' }), the = ma => a.c('POST', 'nr/the', { uid: a.id, ma });
  const them = ma => m.app.q("INSERT INTO nr_the(ma, tien, at, ai, chip) VALUES(?, 100000, ?, 'thu', 1000)").run(ma, Date.now());
  them('GIA-AAAA-AAAA-AAAA'); them('GIA-BBBB-BBBB-BBBB'); const t1 = await the('GIA-AAAA-AAAA-AAAA'); assert.equal(t1.st, 200, JSON.stringify(t1.j)); assert.equal((await nap('khoa-nap-0')).st, 200); await m.bat(true);
  for (let i = 0; i < 21; i++) for (const r of [await nap(`khoa-nap-x${i}`), await the('GIA-BBBB-BBBB-BBBB')]) assert.equal(r.j.baoTri, true, `${i} ${JSON.stringify(r.j)}`);
  for (let i = 0; i < 61; i++) { const r = await chuyen(`khoa-chuyen-x${i}`); assert.equal(r.j.baoTri, true, `${i} ${JSON.stringify(r.j)}`); }
  assert.equal((await nap('khoa-nap-0')).j.trung, true); assert.equal((await the('GIA-AAAA-AAAA-AAAA')).j.trung, true); await m.bat(false);
  for (const r of [await nap('khoa-nap-1'), await chuyen('khoa-chuyen-1'), await the('GIA-BBBB-BBBB-BBBB')]) assert.equal(r.st, 200, JSON.stringify(r.j));
});
test('bảo trì: Casino Live không nhận cược thêm, cược đã đặt vẫn trả', async t => {
  const m = await mo(t, { live: { nhip: { dat: 2500, khoa: 50, xem: 50, dien: .01 } } }), a = await m.nguoi('nguoi_c'), ngat = new AbortController(); t.after(() => ngat.abort());
  const p = () => ({ uid: a.id, ver: a.p().ver }); assert.equal((await a.c('POST', 'live/nap', { ...p(), so: 50000 })).st, 200);
  // Noi SSE bang chinh phien do de ban mo van
  const casino = m.app.casino, b = casino.ban.taixiu ?? Object.values(casino.ban)[0], dn = await fetch(`${m.g}/api/login`, { method: 'POST', headers: { origin: m.g, 'content-type': 'application/json' }, body: JSON.stringify({ name: 'nguoi_c', pass: PASS }) });
  fetch(`${m.g}/api/live/nghe?ban=${b.id}`, { headers: { cookie: dn.headers.getSetCookie().at(-1).split(';')[0] }, signal: ngat.signal }).then(async r => { for await (const _ of r.body); }).catch(() => {});
  for (let i = 0; i < 100 && b.pha !== 'dat'; i++) await doi(20); assert.equal(b.pha, 'dat');
  const cua = { [[...b.luat.cua][0]]: 10000 }, dat = () => a.c('POST', 'live/dat', { uid: a.id, ban: b.id, van: b.van, ma: crypto.randomUUID(), cua }), van = b.van;
  const d1 = await dat(); assert.equal(d1.st, 200, JSON.stringify(d1.j)); await m.bat(true); assert.equal(b.van, van); const d2 = await dat(); assert.equal(d2.j.baoTri, true, JSON.stringify(d2.j));
  let x; for (let i = 0; i < 200 && (x = m.app.q('SELECT dat, tra FROM lv_cuoc WHERE van = ? AND pid = ?').get(van, a.id)).tra === null; i++) await doi(20); assert.equal(x.dat, 10000); assert.notEqual(x.tra, null); assert.deepEqual(casino.kiem(), []);
  // Doi muc cuoc ban (dev/mucban.js) giua luc bao tri: van moi theo muc moi nhung van khong nhan cuoc
  const chu = await m.quan('sep', 'chu'); assert.equal((await chu('POST', 'admin/mucban', { doi: { [b.id]: [500, 2e6] }, reason: LY })).st, 200);
  for (let i = 0; i < 300 && !(b.pha === 'dat' && b.muc[0] === 500); i++) await doi(20); assert.deepEqual(b.muc, [500, 2e6]); const d3 = await dat(); assert.equal(d3.st, 403); assert.equal(d3.j.baoTri, true, JSON.stringify(d3.j));
});
test('trang quản trị: chỉ Chủ; kiểm giá trị ở máy chủ; nhật ký cũ → mới; không đè lên người vừa sửa; giữ mục lạ của công cụ khác', async t => {
  const m = await mo(t, { json: { cuaCongCu: 7 } }), chu = await m.quan('sep', 'chu'), ql = await m.quan('nv_ql', 'quanly'), gui = (doi, them) => chu('GET', 'admin/maychu').then(r => chu('POST', 'admin/maychu', { ver: r.j.ver, doi, reason: LY, ...them }));
  for (const c of [ql, m.khach()]) { assert.ok([401, 403].includes((await c('GET', 'admin/maychu')).st)); assert.ok([401, 403].includes((await c('POST', 'admin/maychu', { ver: '', doi: { baoTri: true }, reason: LY })).st)); }
  const dem = () => m.app.q("SELECT COUNT(*) n FROM audit WHERE action = 'Đổi cấu hình máy chủ'").get().n, tep = () => JSON.parse(fs.readFileSync(path.join(m.dir, 'may-chu.json'), 'utf8'));
  for (const d of [{ cong: 80 }, { cong: '9000' }, { cacheAnhGiay: 31536001 }, { dangKyMoiGio: 0 }, { host: '0.0.0.0' }, { cdn: 'http://x.vn' }, { la: 1 }, { toString: 1 }, {}, null, [1]]) assert.equal((await gui(d)).st, 400, JSON.stringify(d));
  assert.equal((await gui({ baoTri: true }, { reason: '' })).st, 400); assert.equal((await gui({ baoTri: true }, { ver: 'cu' })).st, 409); assert.equal(dem(), 0); assert.deepEqual(tep(), { cuaCongCu: 7 });
  const r = await gui({ baoTri: true, cong: 8165 }); assert.equal(r.st, 200, JSON.stringify(r.j)); assert.equal(r.j.muc.find(x => x.k === 'cong').cho, true); assert.deepEqual(tep(), { cuaCongCu: 7, baoTri: true, cong: 8165 }); assert.equal((await m.khach()('GET', 'may-chu/trang-thai')).j.baoTri, true, 'có hiệu lực ngay');
  const nk = m.app.q("SELECT admin, detail FROM audit WHERE action = 'Đổi cấu hình máy chủ'").all(); assert.equal(nk.length, 1); assert.match(nk[0].detail, /Bảo trì: false → true; Cổng: 8130 → 8165\. Lý do: thử cấu hình/);
  assert.equal((await gui({ baoTri: false })).st, 200); ghi(m.dir, '{'); assert.equal((await gui({ baoTri: true })).st, 409); assert.equal(dem(), 2); assert.deepEqual(fs.readdirSync(m.dir).filter(f => f.endsWith('.tmp')), []);
  assert.match(await (await fetch(m.g + '/admin.html')).text(), /href="qt-cauhinh\.html"/); for (const f of ['qt-cauhinh.html', 'qt-cauhinh.js']) assert.equal((await fetch(`${m.g}/${f}`)).status, 200);
});
test('hình, nén, giới hạn đăng ký; LIVE không có trang hay đường quản trị này', async t => {
  const hinh = '/assets/generated/baucua/lop/' + fs.readdirSync(path.join(ROOT, 'assets/generated/baucua/lop')).find(f => f.endsWith('.webp')), h = async (m, u) => { const r = await fetch(m.g + u, { headers: { 'accept-encoding': 'gzip' } }); await r.arrayBuffer(); return [r.headers.get('cache-control'), r.headers.get('content-encoding')]; };
  const live = await mo(t, { tao: create }), dev = await mo(t); assert.deepEqual([await h(live, hinh), await h(live, '/app.js')], [['public, max-age=3600', null], ['no-cache', 'gzip']]); assert.deepEqual([await h(dev, hinh), await h(dev, '/app.js')], [['no-cache', null], ['no-cache', null]], 'DEV như cũ');
  for (const tao of [create, taoDev]) { const m = await mo(t, { tao, json: { cacheAnhGiay: 120, nen: tao === taoDev, dangKyMoiGio: 1 } }); assert.deepEqual([await h(m, hinh), await h(m, '/app.js')], [['public, max-age=120', null], ['no-cache', tao === taoDev ? 'gzip' : null]]);
    const dk = ten => m.khach()('POST', 'register', { name: ten, pass: PASS }).then(r => r.st); assert.deepEqual([await dk('ten_mot'), await dk('ten_hai')], [200, 429]); }
  assert.deepEqual(Object.keys(live.app.routes).filter(k => /maychu/.test(k)), []); for (const f of ['qt-cauhinh.html', 'qt-cauhinh.js', 'maychu-qt.js', 'cauhinh-may.js']) assert.equal((await fetch(`${live.g}/${f}`)).status, 404, f);
  assert.equal((await live.khach()('GET', 'may-chu/trang-thai')).j.moiTruong, 'LIVE');
  { const d = `http://127.0.0.1:${live.app.server.address().port}/api/may-chu/trang-thai`; // qua proxy, duong ham: nguoi ngoai khong duoc biet ban, thoi gian chay, bao tri
    for (const h of ['x-forwarded-for', 'x-real-ip', 'cf-connecting-ip']) { const r = await fetch(d, { headers: { ...maTai(live.dir), [h]: '203.0.113.9' } }); assert.equal(r.status, 404, h); assert.deepEqual(Object.keys(await r.json()), ['error']); }
    // proxy cung may khong them header chuyen tiep nao (nginx mac dinh): thieu hay sai ma cua thu muc du lieu thi van 404
    for (const h of [{}, { 'x-omegavi-tai-cho': '' }, { 'x-omegavi-tai-cho': 'a'.repeat(64) }, maTai(dev.dir)]) assert.equal((await fetch(d, { headers: h })).status, 404, JSON.stringify(h)); }
});
test('LIVE giữ chip ở máy chủ: bảo trì cũng chặn cược mới', async t => {
  const m = await mo(t, { tao: o => { const { openDb } = require('../server.js'), s = openDb(o.dir); s.db.exec("CREATE TABLE IF NOT EXISTS giu_chip(id INTEGER PRIMARY KEY CHECK(id = 1), bat INTEGER NOT NULL, luc INTEGER NOT NULL)"); s.q('INSERT INTO giu_chip VALUES(1, 1, ?)').run(Date.now()); s.db.close(); return create({ ...o, giuChip: true }); }, json: { baoTri: true } }), a = await m.nguoi('nguoi_d');
  const r = await a.choi('taixiu', { cua: 'tai', muc: 100 }); assert.equal(r.st, 403); assert.equal(r.j.error, THONG_BAO); assert.equal(a.p().w.chip, 100000);
});
test('chạy thật: dev.js và server.js mở đúng cổng trong may-chu.json; PORT thắng', async t => {
  const chay = async (tep, bien, dir, cong, them = {}) => {
    const { NODE_TEST_CONTEXT: _, PORT: _p, HOST: _h, ...env } = process.env, p = spawn(process.execPath, [tep], { cwd: ROOT, env: { ...env, [bien]: dir, ...them } }); let ra = ''; p.stdout.on('data', d => ra += d); p.stderr.on('data', d => ra += d);
    try { let s; for (let i = 0; i < 150 && !s && p.exitCode === null; i++) { await doi(100); s = await fetch(`http://127.0.0.1:${cong}/api/may-chu/trang-thai`, { headers: fs.existsSync(path.join(dir, 'khoa-bi-mat')) ? maTai(dir) : {} }).then(r => r.ok ? r : Promise.reject()).then(r => r.json(), () => null); } assert.equal(s?.baoTri, true, ra); return s; } finally { const het = new Promise(r => p.once('exit', r)); if (p.exitCode === null) { p.kill(); await het; } }
  };
  const d1 = tam(), d2 = tam(); xoaSau(t, d1); xoaSau(t, d2); ghi(d1, { cong: 8161, baoTri: true, host: '0.0.0.0', https: true }); ghi(d2, { cong: 8162, baoTri: true });
  assert.equal((await chay('dev.js', 'DEV_DATA', d1, 8161, { DEV_SAO_LUU_GIO: '0' })).moiTruong, 'DEV'); assert.equal((await chay('server.js', 'OMEGAVI_DATA', d2, 8162)).moiTruong, 'LIVE'); await chay('server.js', 'OMEGAVI_DATA', d2, 8163, { PORT: '8163' });
});
test('mở máy khi tệp hỏng hoặc baoTri sai kiểu: coi như đang bảo trì, sửa tệp thì mở lại', async t => {
  const dir = tam(); xoaSau(t, dir); const moi = () => taoMayChu({ dir, env: {}, ghiLog() {} });
  for (const x of ['{ "baoTri": tr', '[]', { baoTri: 'true' }, { baoTri: 1 }]) { ghi(dir, x); assert.equal(moi().baoTri(), THONG_BAO, JSON.stringify(x)); }
  for (const x of [{}, { baoTri: false }, { baoTri: null }, { cong: 'x' }]) { ghi(dir, x); assert.equal(moi().baoTri(), '', JSON.stringify(x)); }
  ghi(dir, '{'); const a = moi(); ghi(dir, { baoTri: 'sai' }); await doi(1050); assert.equal(a.baoTri(), THONG_BAO); ghi(dir, { nen: false }); await doi(1050); assert.equal(a.baoTri(), '');
  ghi(dir, '{ hỏng'); await doi(1050); assert.equal(a.baoTri(), '', 'đang chạy thì giữ giá trị cũ');
});
test('LIVE trình duyệt giữ chip: bảo trì chặn ván mới ở mọi trò dù trò khác còn ván dở; ván dở đúng trò đặt thêm được; bắn cá ngừng bắn, vẫn kéo lưới', async () => {
  const L = require('../maychoi.js').nap(), ctx = L('globalThis'), d = L('document'), bao = []; let chu = 'Nghỉ chút';
  Object.assign(ctx, { setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, addEventListener() {}, AbortSignal: { timeout: () => undefined }, fetch: async () => ({ ok: true, status: 200, json: async () => ({ cfg: {}, user: null, ...(chu && { baoTri: chu }) }) }) });
  let hoi; d.documentElement = { dataset: { api: '', moi: 'LIVE' } }; d.addEventListener = (k, f) => { if (k === 'visibilitychange') hoi = f; }; d.head = d.body;
  d.createElement = () => ({ dataset: {}, style: {}, setAttribute() {}, append() {}, remove() {}, querySelector: () => ({}), set textContent(x) { bao.push(x); } });
  L('var views = { checkin() {} }, leave = () => {}, lobby = () => {}, applyCfg = () => {}; w.chip = 100000; w.live = {}; stake = 100');
  L(fs.readFileSync(path.join(ROOT, 'g/net.js'), 'utf8')); hoi(); await doi(50); assert.ok(bao.includes('Nghỉ chút'));
  L('w.live = { xidach: { bet: 100 }, lieng: { bet: 100 } }');
  assert.deepEqual([L('pay(100)'), L("pay(100, 'hainhip')"), L('w.chip')], [false, false, 100000]); assert.deepEqual([L("pay(100, 'lieng')"), L('w.chip')], [true, 99900]);
  L('w.live.lieng.done = true'); assert.equal(L("pay(100, 'lieng')"), false);
  // Me luoi dang do
  L('w.live[luVg] = Object.assign(luFresh(), { bet: 200, shots: 2, back: 50 })'); assert.equal(L('luShoot(100)'), false); assert.equal(L('luPhi(100)'), false); assert.equal(L('w.chip'), 99900); assert.ok(L('luHaul()')); assert.equal(L('w.chip'), 99900); assert.equal(L('w.live[luVg].done'), true);
  chu = ''; hoi(); await doi(50); assert.equal(L('pay(100)'), true);
});
test('trạng thái máy chủ chỉ trả cho yêu cầu từ chính máy đó', () => {
  const { cungMay } = require('../phongthu.js'), hoi = (remoteAddress, localAddress, headers = {}) => cungMay({ socket: { remoteAddress, localAddress }, headers });
  assert.equal(hoi('127.0.0.1', '127.0.0.1'), true); assert.equal(hoi('::1', '::1'), true); assert.equal(hoi('192.168.1.5', '192.168.1.5'), true, 'HOST là địa chỉ LAN, công cụ cùng máy');
  assert.equal(hoi('203.0.113.9', '192.168.1.5'), false); assert.equal(hoi('127.0.0.1', '127.0.0.1', { 'x-forwarded-for': '203.0.113.9' }), false, 'proxy cùng máy'); assert.equal(hoi(undefined, undefined), false);
});
