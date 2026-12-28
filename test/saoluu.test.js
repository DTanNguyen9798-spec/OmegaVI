// Sao luu tu dong va canh bao ra ngoai. Chi dung thu muc tam va ham gui gia: khong gui gi ra mang
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawn, spawnSync } = require('node:child_process'), { taoDev, congCu, lichDev } = require('../dev.js');
const { create, openDb } = require('../server.js'), { chepDat, saoLuu, saoLuuPhu, chepThuHai, chepPhu, kiemBanSao, denHan, lenLich } = require('../saoluu.js'), { taoGui } = require('../canhbao.js'), { cauHinh } = require('../cauhinh.js');
const rac = []; process.on('exit', () => rac.forEach(d => fs.rmSync(d, { recursive: true, force: true }))); // Windows khong xoa duoc tep dang mo: don sau khi moi kho da dong
const tam = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'sl-')); rac.push(d); return d; };
const mo = (t, dir) => { const s = openDb(dir); t.after(() => s.db.close()); return s; };
const im = { log() {}, error() {} }, GIO = 36e5, T = Date.parse('2026-12-24T00:00:00Z');
const ds = dir => fs.readdirSync(path.join(dir, 'sao-luu')).sort();

test('sao lưu: khôi phục được, giữ đúng N bản, không đụng bản chép tay và dữ liệu đang chạy', t => {
  const dir = tam(t), store = mo(t, dir); store.audit('sep', 'Thử', 'một dòng');
  store.q('INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES(?, ?, ?, ?, ?, ?, ?)').run('an', 'an', Buffer.alloc(16), Buffer.alloc(32), '{}', T, T);
  fs.mkdirSync(path.join(dir, 'sao-luu')); const tay = 'omegavi-2020-01-01T00-00-00-000Z.db'; fs.writeFileSync(path.join(dir, 'sao-luu', tay), 'chep tay');
  const ra = [0, 1, 2, 3].map(i => saoLuu({ store, openDb, dir, giu: 2, now: T + i * GIO }));
  assert.deepEqual(ds(dir), [tay, path.basename(ra[2].tep), path.basename(ra[3].tep)]);
  assert.deepEqual([ra[3].ok, ra[3].nguoi, ra[3].nk.hong, ra[3].nk.so, ra[3].xoa.length], ['ok', 1, null, 1, 1]);
  assert.equal(kiemBanSao(openDb, ra[3].tep, dir).nguoi, 1);
  assert.equal(store.q('SELECT COUNT(*) n FROM players').get().n, 1);
});

test('sao lưu: tệp hỏng hay rỗng không qua được khôi phục thử', t => {
  const dir = tam(t), f = path.join(dir, 'hong.db');
  for (const nd of ['', 'không phải cơ sở dữ liệu '.repeat(100)]) { fs.writeFileSync(f, nd); assert.throws(() => kiemBanSao(openDb, f, dir)); }
});

test('--thu-khoi-phuc: tệp chép thiếu, rỗng hay lạ thì mã 1 và một câu dễ hiểu, không in vết lỗi của Node', t => {
  const dir = tam(t), store = mo(t, dir); store.audit('sep', 'Thử', ''); const { tep } = saoLuu({ store, openDb, dir, giu: 1, now: T }), f = path.join(dir, 'thieu.db'), nd = fs.readFileSync(tep);
  const thu = b => { fs.writeFileSync(f, b); return spawnSync(process.execPath, ['server.js', '--thu-khoi-phuc', f], { cwd: path.join(__dirname, '..'), env: { ...process.env, OMEGAVI_DATA: dir }, encoding: 'utf8' }); };
  assert.equal(thu(nd).status, 0);
  for (const b of [nd.subarray(0, nd.length >> 1), '', 'không phải cơ sở dữ liệu '.repeat(100)]) { const r = thu(b); assert.equal(r.status, 1); assert.match(r.stderr, /Bản sao này KHÔNG dùng được/); assert.doesNotMatch(r.stderr, /\n\s+at /); }
});

test('sao lưu: bản mới không đạt thì giữ nguyên bản cũ; nhật ký đứt thì không bỏ bản nào', t => {
  const dir = tam(t), store = mo(t, dir); store.audit('sep', 'Thử', '');
  saoLuu({ store, openDb, dir, giu: 1, now: T }); const cu = ds(dir);
  assert.throws(() => saoLuu({ store, openDb: () => { throw new Error('hỏng'); }, dir, giu: 1, now: T + GIO }), /hỏng/);
  assert.deepEqual(ds(dir), cu);
  store.db.exec("DROP TRIGGER audit_upd; UPDATE audit SET detail = 'sửa lén'");
  const r = saoLuu({ store, openDb, dir, giu: 1, now: T + 2 * GIO });
  assert.equal(r.nk.hong, 1); assert.equal(ds(dir).length, 2);
});

test('sao lưu: nhật ký bị sửa đúng dòng cuối thì bản cũ đứt cùng chỗ vẫn được dọn, bản lành còn nguyên', t => {
  const dir = tam(t), dich = tam(t), store = mo(t, dir); for (let i = 1; i <= 5; i++) store.audit('sep', 'Thử', String(i));
  const lan = i => { const r = saoLuu({ store, openDb, dir, giu: 2, now: T + i * GIO }); chepThuHai({ dir, tep: r.tep, dich, giu: 2, hong: r.nk.hong }); return r; };
  for (let i = 0; i < 3; i++) lan(i); const lanh = ds(dir); assert.equal(lanh.length, 2);
  store.db.exec("DROP TRIGGER audit_upd; UPDATE audit SET detail = 'sửa lén' WHERE id = 5"); let r; for (let i = 3; i < 9; i++) r = lan(i);
  assert.equal(r.nk.hong, 5); for (const d of [dir, dich]) { const con = tuDong(d === dir ? path.join(dir, 'sao-luu') : dich); assert.equal(con.length, 4); for (const x of lanh) assert.ok(con.includes(x)); }
});

test('sao lưu: theo lịch, chưa đến hạn thì không chép thêm, thất bại thì báo', t => {
  const dir = tam(t), store = mo(t, dir), bao = [];
  assert.equal(denHan(dir, 24), true);
  lenLich({ store, openDb, dir, gio: 24, giu: 3, bao: (...a) => bao.push(a), log: im })();
  assert.equal(ds(dir).length, 1); assert.equal(denHan(dir, 24), false); assert.equal(denHan(dir, 24, Date.now() + 25 * GIO), true);
  lenLich({ store, openDb, dir, gio: 24, giu: 3, bao: (...a) => bao.push(a), log: im })();
  assert.equal(ds(dir).length, 1); assert.deepEqual(bao, []);
  const d2 = tam(t); lenLich({ store, openDb: () => { throw new Error('đĩa đầy'); }, dir: d2, gio: 1, giu: 3, bao: (...a) => bao.push(a), log: im })();
  assert.equal(bao[0][0], 'sao_luu'); assert.deepEqual(ds(d2), []);
  const d3 = tam(t); lenLich({ store, openDb, dir: d3, gio: 0, giu: 3, bao: () => {} })(); assert.deepEqual(fs.readdirSync(d3), []);
});

test('cảnh báo ra ngoài: tắt mặc định, không lộ tên hay IP, có trần mỗi giờ, lỗi mạng không ném ra', async () => {
  assert.equal(taoGui(''), null); assert.equal(cauHinh({}, '/khong/co').canhBaoUrl, '');
  assert.throws(() => taoGui('http://vi-du.invalid/x'), /https/);
  const goi = [], loi = []; let now = T;
  const gui = taoGui('https://vi-du.invalid/khoa-mat', { goi: async (u, o) => { goi.push(JSON.parse(o.body).text); return { ok: true }; }, toiDa: 2, gio: () => now });
  assert.equal(await gui('ip_moi:sep:203.0.113.9', false), true); assert.equal(await gui('thang:7', true), true); assert.equal(await gui('thang:8', true), false);
  assert.equal(goi.length, 2); assert.doesNotMatch(goi.join(), /sep|203\.0|#7/); assert.match(goi[1], /GẤP: Có người thắng lớn/);
  now += GIO; assert.equal(await gui('thu', false), true);
  const hong = taoGui('https://vi-du.invalid/khoa-mat', { goi: async () => { throw new TypeError('khoa-mat'); }, log: { error: m => loi.push(m) } });
  assert.equal(await hong('thu', false), false); assert.doesNotMatch(loi.join(), /khoa-mat|vi-du/);
});

test('cảnh báo ra ngoài: nối vào cảnh báo của máy chủ, mỗi loại mỗi ngày một tin, lệnh bị hủy thì không gửi', async t => {
  const goi = [], app = create({ dir: tam(t), guiNgoai: (ma, nang) => goi.push([ma, nang]) }); t.after(() => app.close());
  const doi = () => new Promise(r => setImmediate(r));
  app.pt.bao('sao_luu', true, 'một'); app.pt.bao('sao_luu', true, 'hai'); await doi();
  assert.deepEqual(goi, [['sao_luu', true]]);
  assert.throws(() => app.tx(() => { app.pt.bao('chinh_lon:sep', true, 'x'); throw new Error('hủy'); })); await doi();
  assert.equal(goi.length, 1);
});

test('cấu hình sao lưu: tắt mặc định (chủ dự án chưa duyệt cho LIVE), giữ 14 bản, số sai thì báo lỗi', () => {
  const c = cauHinh({}, '/khong/co'); assert.deepEqual([c.saoLuuGio, c.saoLuuGiu], [0, 14]);
  assert.equal(cauHinh({ SAO_LUU_GIO: '0' }, '/khong/co').saoLuuGio, 0); assert.equal(cauHinh({ SAO_LUU_GIO: '24' }, '/khong/co').saoLuuGio, 24);
  for (const env of [{ SAO_LUU_GIU: '0' }, { SAO_LUU_GIO: 'x' }, { CANH_BAO_URL: 'abc' }]) assert.throws(() => cauHinh(env, '/khong/co'));
});

const nguoi = (s, ten) => s.q('INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES(?, ?, ?, ?, ?, ?, ?)').run(ten, ten, Buffer.alloc(16), Buffer.alloc(32), '{}', T, T);

test('sao lưu: dữ liệu đang chạy bị mất thì bản mới "lành" nhưng rỗng không đẩy bản tốt ra', t => {
  const dir = tam(t), cu = openDb(dir); nguoi(cu, 'an'); const tot = path.basename(saoLuu({ store: cu, openDb, dir, giu: 1, now: T }).tep); cu.db.close();
  for (const x of fs.readdirSync(dir).filter(x => x.startsWith('omegavi.db'))) fs.rmSync(path.join(dir, x));
  const store = mo(t, dir); let r; for (let i = 1; i < 4; i++) r = saoLuu({ store, openDb, dir, giu: 1, now: T + i * GIO });
  assert.equal(r.nk.hong, null); assert.equal(r.nguoi, 0); assert.deepEqual(r.giuLai, [tot]); assert.deepEqual(ds(dir), [tot, path.basename(r.tep)]);
  const bao = []; lenLich({ store, openDb, dir, gio: 1, giu: 1, bao: (...a) => bao.push(a), log: im, lam: () => r })();
  assert.match(bao[0]?.[2] ?? '', /Giữ lại 1 bản/);
});

test('sao lưu: đĩa sắp đầy thì không chép, không xóa bản cũ; báo lỗi cũng hỏng thì máy chủ không sập', t => {
  const dir = tam(t), store = mo(t, dir); saoLuu({ store, openDb, dir, giu: 1, now: T }); const cu = ds(dir);
  assert.throws(() => saoLuu({ store, openDb, dir, giu: 1, now: T + GIO, trong: () => 50 * 2 ** 20 }), /Ổ đĩa sắp đầy/); assert.deepEqual(ds(dir), cu);
  const loi = []; let lan = 0;
  assert.doesNotThrow(() => lenLich({ store, openDb, dir, gio: 1, giu: 1, bao: () => { throw new Error('database or disk is full'); }, log: { log() {}, error: e => loi.push(e.message) }, lam: () => { lan++; throw new Error('đầy'); } })());
  assert.equal(lan, 1); assert.deepEqual(loi, ['đầy', 'database or disk is full']);
});

test('sao lưu: chỉ dọn đồ dở của chính nó đã quá một giờ, tệp lạ tên gần giống thì để yên', t => {
  const dir = tam(t), store = mo(t, dir), ra = path.join(dir, 'sao-luu'), xua = new Date(Date.now() - 2 * GIO); fs.mkdirSync(ra);
  const tep = (d, x, cu) => { const f = path.join(d, x); fs.writeFileSync(f, 'x'); if (cu) fs.utimesSync(f, xua, xua); return f; };
  const bo = [tep(ra, 'tu-dong-2026-01-01T00-00-00-000Z.db.tam', true), tep(ra, 'tu-dong-2026-01-01T00-00-00-000Z.db.tam-journal', true)], giuNguyen = [tep(ra, 'tu-dong-2026-01-02T00-00-00-000Z.db.tam', false), tep(ra, 'cua-toi.tam', true), tep(ra, 'tu-dong-2026-01-01.db', true), tep(ra, 'tu-dong-2026-01-01T00-00-00-000Z.db.zip', true)];
  const d = path.join(dir, 'tam-tu-dong-abc123'); fs.mkdirSync(d); fs.utimesSync(d, xua, xua); bo.push(d);
  saoLuu({ store, openDb, dir, giu: 1, now: T });
  for (const f of bo) assert.equal(fs.existsSync(f), false, f); for (const f of giuNguyen) assert.equal(fs.existsSync(f), true, f);
});

test('sao lưu: chạy ở luồng phụ, vòng lặp máy chủ vẫn quay và vẫn ghi được; lỗi thì báo về', async t => {
  const dir = tam(t), store = mo(t, dir); nguoi(store, 'an'); store.audit('sep', 'Thử', '');
  let nhip = 0; const h = setInterval(() => { nhip++; store.q('UPDATE players SET ver = ver + 1').run(); }, 5); t.after(() => clearInterval(h));
  const r = await saoLuuPhu({ dir, giu: 2 }); clearInterval(h);
  assert.ok(nhip > 0); assert.deepEqual([r.ok, r.nguoi, r.nk.hong, r.nk.so], ['ok', 1, null, 1]); assert.deepEqual(ds(dir), [path.basename(r.tep)]);
  await assert.rejects(saoLuuPhu({ dir: path.join(dir, 'khong-co'), giu: 2 }));
});

test('cảnh báo ra ngoài: tin thường dồn dập không chiếm hết chỗ của tin gấp', async () => {
  const gui = taoGui('https://vi-du.invalid/x', { goi: async () => ({ ok: true }), toiDa: 4, gio: () => T }), kq = [];
  for (const nang of [false, false, false, true, true, true]) kq.push(await gui('dang_ky:x', nang));
  assert.deepEqual(kq, [true, true, false, true, true, false]);
});

test('sao lưu: chưa đến hạn chép vẫn dọn đồ dở của lần bị tắt ngang; đĩa đầy giữa chừng thì báo bằng tiếng Việt', t => {
  const dir = tam(t), store = mo(t, dir), ra = path.join(dir, 'sao-luu'), lich = o => lenLich({ store, openDb, dir, gio: 24, giu: 3, bao() {}, log: im, ...o })();
  lich(); const cu = ds(dir), d = path.join(ra, 'tu-dong-2026-01-01T00-00-00-000Z.db.tam'), xua = new Date(Date.now() - 2 * GIO); fs.writeFileSync(d, 'x'); fs.utimesSync(d, xua, xua);
  lich(); assert.deepEqual(ds(dir), cu);
  const bao = []; lenLich({ store, openDb, dir: tam(t), gio: 24, giu: 3, bao: (...a) => bao.push(a), log: im, lam: () => { throw new Error('database or disk is full'); } })(); assert.match(bao[0][2], /ổ đĩa đầy/);
});

test('sao lưu bản DEV: chép ở luồng phụ, giữ dấu DEV; xóa hẳn tài khoản thử không làm kẹt bản cũ; bản chép tay còn nguyên', async t => {
  const dir = tam(t), app = taoDev({ dir }), ra = path.join(dir, 'sao-luu'); t.after(() => app.close()); assert.equal(fs.existsSync(ra), false, 'taoDev() của test không tự sao lưu');
  const cc = congCu(app); cc.seed(3); const r1 = await saoLuuPhu({ dir, giu: 1, laDev: true }); assert.deepEqual([r1.ok, r1.nguoi], ['ok', app.q('SELECT COUNT(*) n FROM players').get().n]);
  fs.writeFileSync(path.join(ra, 'omegavi-2020-01-01T00-00-00-000Z.db'), 'chep tay'); assert.equal(cc.xoa(cc.tim('thu_003')).han, true);
  const r2 = await saoLuuPhu({ dir, giu: 1, laDev: true }); assert.equal(r2.nguoi, r1.nguoi - 1); assert.deepEqual([r2.giuLai, r2.xoa], [[], [path.basename(r1.tep)]]);
  assert.deepEqual(ds(dir), ['omegavi-2020-01-01T00-00-00-000Z.db', path.basename(r2.tep)]);
  const d2 = tam(t); fs.copyFileSync(r2.tep, path.join(d2, 'omegavi.db')); assert.throws(() => openDb(d2), /cơ sở dữ liệu Dev/); const s = openDb(d2, true); assert.equal(s.q('SELECT COUNT(*) n FROM players').get().n, r2.nguoi); s.db.close();
  await assert.rejects(saoLuuPhu({ dir, giu: 1 }), /cơ sở dữ liệu Dev/, 'lịch của bản thật không nhận dữ liệu DEV');
});

test('node dev.js: tự sao lưu ngay lần mở đầu, 0 là tắt, số sai thì không mở; không theo SAO_LUU_GIO của bản thật', async t => {
  assert.deepEqual(lichDev({}), { gio: 24, giu: 5 }); assert.deepEqual(lichDev({ DEV_SAO_LUU_GIO: '6', DEV_SAO_LUU_GIU: '2', SAO_LUU_GIO: '1' }), { gio: 6, giu: 2 });
  for (const env of [{ DEV_SAO_LUU_GIO: 'x' }, { DEV_SAO_LUU_GIO: '-1' }, { DEV_SAO_LUU_GIO: '1.5' }, { DEV_SAO_LUU_GIU: '0' }]) assert.throws(() => lichDev(env), /DEV_SAO_LUU/);
  const env = (dir, them) => ({ ...process.env, DEV_DATA: dir, PORT: '0', ...them }), DEV = path.join(__dirname, '..', 'dev.js');
  assert.equal(spawnSync(process.execPath, [DEV], { env: env(tam(t), { DEV_SAO_LUU_GIO: 'x' }), timeout: 20000 }).status, 1);
  const chay = (dir, them, doi) => new Promise((r, j) => { const p = spawn(process.execPath, [DEV], { env: env(dir, them) }); let s = ''; const h = setTimeout(() => p.kill('SIGKILL'), 30000); p.stdout.on('data', d => { s += d; if (doi.test(s)) p.kill(); }); p.on('error', j); p.on('close', () => { clearTimeout(h); r(s); }); });
  const co = tam(t), tat = tam(t), [a, b] = await Promise.all([chay(co, {}, /Đã sao lưu tự động/), chay(tat, { DEV_SAO_LUU_GIO: '0', SAO_LUU_GIO: '1' }, /đang tắt/)]);
  assert.match(a, /mỗi 24 giờ, giữ 5 bản/); assert.equal(ds(co).length, 1); assert.match(b, /DEV_SAO_LUU_GIO=0/); assert.equal(fs.existsSync(path.join(tat, 'sao-luu')), false);
});

const tuDong = d => fs.readdirSync(d).sort();
const thieuDich = d => path.join(d, 'khong-co');

test('thư mục thứ hai: chép đúng bản đã đạt, giữ N bản, không xóa tệp khác; dữ liệu mất bớt hay nhật ký đứt thì giữ bản cũ', t => {
  const dir = tam(t), dich = tam(t), store = mo(t, dir); nguoi(store, 'an'); store.audit('sep', 'Thử', '');
  const la = ['cua-toi.db', 'omegavi-2020-01-01T00-00-00-000Z.db', 'tu-dong-2020-01-01.db']; for (const x of la) fs.writeFileSync(path.join(dich, x), 'x');
  const lan = (i, them) => { const r = saoLuu({ store, openDb, dir, giu: 2, now: T + i * GIO }); return chepThuHai({ dir, tep: r.tep, dich, giu: 2, hong: r.nk.hong, ...them }); };
  const ra = [0, 1, 2].map(i => lan(i));
  assert.deepEqual(tuDong(dich), [...la, path.basename(ra[1].tep), path.basename(ra[2].tep)].sort()); assert.deepEqual(ra[2].xoa, [path.basename(ra[0].tep)]);
  assert.equal(kiemBanSao(openDb, ra[2].tep, dir).nguoi, 1);
  const truoc = tuDong(dich);
  assert.throws(() => lan(3, { trong: () => 50 * 2 ** 20 }), /Ổ đĩa đích sắp đầy/); assert.deepEqual(tuDong(dich), truoc);
  assert.equal(lan(4, { hong: 1 }).xoa.length, 0); assert.equal(tuDong(dich).length, truoc.length + 1);
  store.q('DELETE FROM players').run(); const r = lan(5); assert.deepEqual([r.xoa.length, r.giuLai.length], [0, 2]);
});

test('thư mục thứ hai: không tồn tại, là tệp, hay trùng thư mục gốc thì báo lỗi, không tạo, không xóa gì', t => {
  const dir = tam(t), store = mo(t, dir), r = saoLuu({ store, openDb, dir, giu: 1, now: T }), ra = path.join(dir, 'sao-luu');
  const chep = dich => () => chepThuHai({ dir, tep: r.tep, dich, giu: 1 }), ngoai = tam(t), thieu = path.join(ngoai, 'chua-gan'), tep = path.join(ngoai, 'tep'); fs.writeFileSync(tep, 'x');
  assert.throws(chep(thieu), /Không thấy thư mục/); assert.equal(fs.existsSync(thieu), false); assert.throws(chep(tep), /Không thấy thư mục/);
  const lienKet = path.join(ngoai, 'lk'); fs.symlinkSync(ra, lienKet, 'junction');
  for (const d of [ra, dir, lienKet]) assert.throws(chep(d), /trùng hoặc nằm trong/, d);
  assert.deepEqual(ds(dir), [path.basename(r.tep)]);
});

test('thư mục thứ hai: lịch chép sau khi bản chính đạt; lỗi đích thì cảnh báo, bản chính còn nguyên; bản chính hỏng thì không chép', t => {
  const dir = tam(t), store = mo(t, dir), dich = tam(t), bao = [], chep = chepThuHai;
  const lich = o => lenLich({ store, openDb, dir: tam(t), gio: 24, giu: 3, bao: (...a) => bao.push(a), log: im, chep, ...o })();
  lich({ dir, thuHai: dich }); assert.deepEqual(tuDong(dich), ds(dir)); assert.deepEqual(bao, []);
  const d2 = tam(t); lich({ dir: d2, thuHai: path.join(dich, 'khong-co') });
  assert.equal(ds(d2).length, 1); assert.equal(bao.length, 1); assert.match(bao[0][2], /thư mục thứ hai thất bại.*Không thấy thư mục/);
  lich({ thuHai: dich, chep: () => { throw new Error('ENOSPC: no space left on device'); } }); assert.match(bao[1][2], /ổ đĩa đích đầy/);
  let goi = 0; lich({ thuHai: dich, openDb: () => { throw new Error('hỏng'); }, chep: () => goi++ }); assert.equal(goi, 0);
  assert.doesNotThrow(() => lich({ thuHai: thieuDich(dich), bao: () => { throw new Error('đầy'); } }));
});

test('thư mục thứ hai: chép ở tiến trình riêng; lỗi thì báo về; lần trước còn treo thì không chép chồng mà cảnh báo', async t => {
  const dir = tam(t), dich = tam(t), store = mo(t, dir), r = saoLuu({ store, openDb, dir, giu: 1, now: T });
  const p = chepPhu({ dir, tep: r.tep, dich, giu: 1, hong: null }); assert.ok(p instanceof Promise); assert.deepEqual((await p).xoa, []); assert.deepEqual(tuDong(dich), ds(dir));
  await assert.rejects(chepPhu({ dir, tep: r.tep, dich: thieuDich(dich), giu: 1, hong: null }), /Không thấy thư mục/);
  const bao = []; let goi = 0, dung = 0;
  t.mock.timers.enable({ apis: ['setInterval', 'Date'], now: T });
  const tat = lenLich({ store, openDb, dir: tam(t), gio: 1, giu: 1, bao: (...a) => bao.push(a), log: im, thuHai: dich, moi: GIO, chep: () => { goi++; const treo = new Promise(() => {}); treo.dung = () => dung++; return treo; } });
  t.mock.timers.tick(GIO); tat();
  assert.deepEqual([goi, dung], [1, 1]); assert.match(bao[0][2], /vẫn chưa xong/);
});

test('thư mục thứ hai: bản chép hỏng hay rỗng thì bỏ, không chiếm chỗ của bản tốt; sao-luu là liên kết tới chính nơi đó thì từ chối', t => {
  const dir = tam(t), dich = tam(t), store = mo(t, dir); for (let i = 0; i < 100; i++) store.audit('sep', 'Thử', 'x'.repeat(200));
  const lan = (i, cat) => { const r = saoLuu({ store, openDb, dir, giu: 9, now: T + i * GIO }); if (cat) fs.truncateSync(r.tep, cat === 1 ? 0 : fs.statSync(r.tep).size - 4096 * 5); return chepThuHai({ dir, tep: r.tep, dich, giu: 2 }); };
  lan(0); lan(1); const tot = tuDong(dich);
  for (const [i, cat] of [[2, 1], [3, 2]]) { assert.throws(() => lan(i, cat), /bị hỏng.*còn nguyên/); assert.deepEqual(tuDong(dich), tot); }
  lan(4); assert.ok(tuDong(dich).includes(tot[1])); assert.equal(tuDong(dich).length, 2);
  const d2 = tam(t), s2 = mo(t, d2), noi = tam(t); fs.symlinkSync(noi, path.join(d2, 'sao-luu'), 'junction');
  const r = saoLuu({ store: s2, openDb, dir: d2, giu: 1, now: T }); assert.throws(() => chepThuHai({ dir: d2, tep: r.tep, dich: noi, giu: 1 }), /trùng hoặc nằm trong/);
});

test('thư mục thứ hai: cảnh báo không đè mất cảnh báo của bản chính trong ngày', t => {
  const dir = tam(t), app = create({ dir, saoLuuGio: 24 }); t.after(() => app.close());
  app.audit('sep', 'Thử', ''); app.db.exec("DROP TRIGGER audit_upd; UPDATE audit SET detail = 'sửa lén'");
  lenLich({ store: app, openDb, dir, gio: 24, giu: 1, bao: app.pt.bao, log: im, thuHai: thieuDich(dir), chep: chepThuHai })();
  const nd = app.q("SELECT nd FROM canh_bao WHERE khoa LIKE '%|sao_luu%' ORDER BY khoa").all().map(x => x.nd);
  assert.equal(nd.length, 2); assert.match(nd[0], /nhật ký đứt/); assert.match(nd[1], /Không thấy thư mục/);
});

test('thư mục thứ hai: ổ đích treo thì máy chủ vẫn tắt được', { skip: process.platform === 'win32' }, t => {
  const dir = tam(t), dich = tam(t), tep = path.join(dir, 'tu-dong-treo.db'); assert.equal(spawnSync('mkfifo', [tep]).status, 0); // doc ong khong ai ghi: treo mai nhu o mang mat ket noi
  const ma = `const p = require(${JSON.stringify(path.join(__dirname, '..', 'saoluu.js'))}).chepPhu(${JSON.stringify({ dir, tep, dich, giu: 1, hong: null })}); p.catch(() => {}); setTimeout(() => { p.dung(); process.exit(0); }, 1500);`;
  const r = spawnSync(process.execPath, ['-e', ma], { timeout: 15000, killSignal: 'SIGKILL' }); assert.deepEqual([r.status, r.signal], [0, null]);
});

test('chép tay: bị ngắt giữa chừng hay không đạt thì không để lại tệp mang tên thật; đồ dở quá một giờ mới dọn', { skip: process.platform === 'win32' }, async t => {
  const dir = tam(t), store = mo(t, dir), ra = path.join(dir, 'sao-luu'), env = { ...process.env, OMEGAVI_DATA: dir }, SV = path.join(__dirname, '..', 'server.js');
  store.db.exec('CREATE TABLE rac(x BLOB)'); for (let i = 0; i < 80; i++) store.q('INSERT INTO rac VALUES(randomblob(1000000))').run();
  const p = spawn(process.execPath, [SV, '--sao-luu'], { env, stdio: 'ignore' }), het = new Promise(r => p.on('exit', (_, th) => r(th)));
  const h = setInterval(() => { try { if (fs.readdirSync(ra).some(x => fs.statSync(path.join(ra, x)).size > 1e6)) p.kill('SIGKILL'); } catch {} }, 1);
  const th = await het; clearInterval(h); assert.equal(th, 'SIGKILL', 'phải ngắt được giữa chừng');
  const dodang = ds(dir); assert.ok(dodang.length); assert.deepEqual(dodang.filter(x => x.endsWith('.db')), []);
  assert.throws(() => chepDat({ store, openDb: () => { throw new Error('hỏng'); }, dir, dau: 'omegavi' }), /hỏng/); assert.deepEqual(ds(dir), dodang, 'tệp còn mới có thể đang được ghi: không dọn');
  const xua = new Date(Date.now() - 2 * GIO); for (const x of dodang) fs.utimesSync(path.join(ra, x), xua, xua);
  const r = spawnSync(process.execPath, [SV, '--sao-luu'], { env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr);
  assert.equal(ds(dir).length, 1); assert.match(ds(dir)[0], /^omegavi-.*Z\.db$/); assert.equal(kiemBanSao(openDb, path.join(ra, ds(dir)[0]), dir).ok, 'ok');
});

test('nhật ký đứt: bản cũ không tăng mãi, vẫn giữ N bản mới nhất, mọi bản còn liền mạch hay không chắc, bản chép tay và tệp lạ', t => {
  for (const matKhoa of [false, true]) {
    const dir = tam(t), dich = tam(t), la = ['omegavi-2020-01-01T00-00-00-000Z.db', 'tu-dong-2020-01-01.db']; let s = openDb(dir);
    const lan = i => { s.audit('sep', 'Thử', `dòng ${i}`); const r = saoLuu({ store: s, openDb, dir, giu: 2, now: T + i * GIO }); chepThuHai({ dir, tep: r.tep, dich, giu: 2, hong: r.nk.hong }); return r; };
    const lanh = [0, 1, 2].map(lan).slice(1).map(r => path.basename(r.tep)); for (const x of la) for (const d of [path.join(dir, 'sao-luu'), dich]) fs.writeFileSync(path.join(d, x), 'x');
    // Mat tep khoa: ban cu khong kiem duoc nua nen la "khong chac". Bi sua len: ban cu van lien mach
    if (matKhoa) { s.db.close(); fs.rmSync(path.join(dir, 'khoa-bi-mat')); s = openDb(dir); } else s.db.exec("DROP TRIGGER audit_upd; UPDATE audit SET detail = 'sửa lén' WHERE id = 1");
    const ra = [3, 4, 5, 6, 7, 8].map(lan); s.db.close(); assert.equal(ra[5].nk.hong, 1);
    const con = [...la, ...lanh, ...ra.slice(-2).map(r => path.basename(r.tep))].sort();
    assert.deepEqual(ds(dir), con, `mất khóa: ${matKhoa}`); assert.deepEqual(tuDong(dich), con);
    // Khong con tep khoa thi khong biet ban nao da dut: khong bo gi
    fs.rmSync(path.join(dir, 'khoa-bi-mat')); const moi = path.join(dich, 'tu-dong-2026-12-25T00-00-00-000Z.db'); fs.copyFileSync(ra[5].tep, path.join(dir, path.basename(moi)));
    assert.deepEqual(chepThuHai({ dir, tep: path.join(dir, path.basename(moi)), dich, giu: 1, hong: 1 }).xoa, []); assert.equal(fs.existsSync(path.join(dir, 'khoa-bi-mat')), false);
  }
});

test('thư mục thứ hai: tắt máy giữa lúc chép thì mở lại chép bù bản mới nhất một lần, đã có thì thôi, không bỏ bản nào', async t => {
  const dir = tam(t), dich = tam(t), store = mo(t, dir), bao = [], goi = []; fs.writeFileSync(path.join(dich, 'tu-dong-2020-01-01T00-00-00-000Z.db'), 'x');
  const lich = chep => lenLich({ store, openDb, dir, gio: 24, giu: 1, bao: (...a) => bao.push(a), log: im, thuHai: dich, chep: x => { goi.push(x); return chep(x); } })();
  lich(() => { const p = new Promise(() => {}); p.dung = () => {}; return p; }); assert.equal(tuDong(dich).length, 1);
  lich(chepThuHai); assert.deepEqual(tuDong(dich), ['tu-dong-2020-01-01T00-00-00-000Z.db', ...ds(dir)]); assert.deepEqual([goi.length, ds(dir).length, bao], [2, 1, []]);
  assert.equal((await chepPhu(goi[1])).roi, true);
});

test('chép sang thư mục thứ hai: không đụng tệp dở của tiến trình khác đang chép cùng bản, tệp dở cũ thì dọn', async t => {
  const dir = tam(t), dich = tam(t), store = mo(t, dir), r = saoLuu({ store, openDb, dir, giu: 3 }), ten = path.basename(r.tep);
  const dang = path.join(dich, ten + '.tam'), khac = path.join(dich, `${ten}.99999.tam`), cu = path.join(dich, `${ten}.88888.tam`); for (const f of [dang, khac, cu]) fs.writeFileSync(f, 'dang chep'); fs.utimesSync(cu, 1, 1);
  assert.equal(chepThuHai({ dir, tep: r.tep, dich }).tep, path.join(dich, ten)); for (const f of [dang, khac]) assert.equal(fs.readFileSync(f, 'utf8'), 'dang chep'); assert.equal(fs.existsSync(cu), false);
});

test('sao lưu: bản mang giờ tương lai (đồng hồ từng sai) không chiếm chỗ bản thật, được giữ và báo', t => {
  const dir = tam(t), store = mo(t, dir), sai = [T + 9e10, T + 9e10 + GIO].map(now => path.basename(saoLuu({ store, openDb, dir, giu: 3, now }).tep));
  const ra = [0, 1, 2, 3, 4].map(i => saoLuu({ store, openDb, dir, giu: 3, now: T + i * GIO }));
  assert.deepEqual(ds(dir), [...ra.slice(-3).map(r => path.basename(r.tep)), ...sai].sort()); assert.deepEqual(ra[4].giuLai.sort(), sai);
});

test('thư mục thứ hai: mở máy đúng lúc đến hạn mà bản chính hỏng thì vẫn chép bù bản tốt gần nhất', t => {
  const dir = tam(t), dich = tam(t), store = mo(t, dir), r = saoLuu({ store, openDb, dir, giu: 3, now: Date.now() - 48 * GIO }), bao = [];
  lenLich({ store, openDb, dir, gio: 24, giu: 3, bao: (...a) => bao.push(a), log: im, thuHai: dich, chep: chepThuHai, lam: () => { throw new Error('thử hỏng'); } })();
  assert.deepEqual(tuDong(dich), [path.basename(r.tep)]); assert.match(bao[0][2], /thử hỏng/);
});
