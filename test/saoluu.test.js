// Sao luu tu dong va canh bao ra ngoai. Chi dung thu muc tam va ham gui gia: khong gui gi ra mang
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, openDb } = require('../server.js'), { saoLuu, saoLuuPhu, kiemBanSao, denHan, lenLich } = require('../saoluu.js'), { taoGui } = require('../canhbao.js'), { cauHinh } = require('../cauhinh.js');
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

test('sao lưu: bản mới không đạt thì giữ nguyên bản cũ; nhật ký đứt thì không bỏ bản nào', t => {
  const dir = tam(t), store = mo(t, dir); store.audit('sep', 'Thử', '');
  saoLuu({ store, openDb, dir, giu: 1, now: T }); const cu = ds(dir);
  assert.throws(() => saoLuu({ store, openDb: () => { throw new Error('hỏng'); }, dir, giu: 1, now: T + GIO }), /hỏng/);
  assert.deepEqual(ds(dir), cu);
  store.db.exec("DROP TRIGGER audit_upd; UPDATE audit SET detail = 'sửa lén'");
  const r = saoLuu({ store, openDb, dir, giu: 1, now: T + 2 * GIO });
  assert.equal(r.nk.hong, 1); assert.equal(ds(dir).length, 2);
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
  const bo = [tep(ra, 'tu-dong-2026-01-01T00-00-00-000Z.db.tam', true)], giuNguyen = [tep(ra, 'tu-dong-2026-01-02T00-00-00-000Z.db.tam', false), tep(ra, 'cua-toi.tam', true), tep(ra, 'tu-dong-2026-01-01.db', true), tep(ra, 'tu-dong-2026-01-01T00-00-00-000Z.db.zip', true)];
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
