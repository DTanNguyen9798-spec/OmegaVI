// Cac cho nho review 25/12 de lai: nhan "tu ngung", may bo tro tu ngung, nut Khoa mua theo quyen, gui lai lenh rut, chep tay sang noi thu hai
const { xoaSau } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { spawn, spawnSync } = require('node:child_process'), { taoDev } = require('../dev.js');
const ROOT = path.join(__dirname, '..'), MK = 'mat-khau-thu-1', doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'rv-')); xoaSau(t, d); return d; };
const el = () => ({ style: {}, dataset: {}, elements: new Proxy({}, { get: (o, k) => o[k] ??= {} }), addEventListener() {}, appendChild: x => x, classList: { add() {} } });

test('trang Trò chơi: trò tự ngừng ghi "Tự ngừng", không ghi "Đang mở"', async () => {
  const nut = {}, cfg = { off: ['keno'], feat: [], tuNgung: ['taixiu', 'keno'] };
  const ctx = vm.createContext({ GAMES: ['taixiu', 'keno', 'xocdia'].map(id => ({ id, name: id, cat: 'x', ready: true })), CATS: {}, PROMO_TYPES: {}, REWARDS: {}, esc: String, window: {}, day: () => '', addEventListener() {}, setTimeout, clearTimeout, cfg,
    document: { documentElement: { dataset: {} }, title: '', head: el(), createElement: el, getElementById: id => nut[id] ??= el(), querySelectorAll: () => [], querySelector: s => /"(tile|loi)"/.test(s) ? null : {}, addEventListener() {} } });
  vm.runInContext(doc('admin.js'), ctx);
  vm.runInContext("api = async p => p === 'config' ? cfg : { list: [] };", ctx);
  const h = await vm.runInContext('pages.games()', ctx), o = id => h.split('<tr>').find(d => d.includes(`<b>${id}</b>`)).match(/<span class="st (\w*)">([^<]*)</).slice(1);
  assert.deepEqual([o('taixiu'), o('keno'), o('xocdia')], [['', 'Tự ngừng'], ['', 'Tạm đóng'], ['live', 'Đang mở']]);
});

test('DEV: trò tự ngừng có trong cấu hình quản trị, tài khoản máy không chơi trò đó; vai chỉ duyệt không khóa được mua', async t => {
  const app = taoDev({ dir: tam(t), limits: { register: 1000 } }); t.after(() => app.close()); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const o = `http://127.0.0.1:${app.server.address().port}`, { q } = app;
  const khach = () => { let ck = ''; return async (p, b) => { const r = await fetch(`${o}/api/${p}`, { method: b ? 'POST' : 'GET', headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, ...(b && { body: JSON.stringify(b) }) }), s = r.headers.getSetCookie(); if (s.length) ck = s.at(-1).split(';')[0]; return { st: r.status, j: await r.json() }; }; };
  await require('../server.js').setAdmin(app, 'sep', MK); const a = khach(); assert.equal((await a('admin/login', { name: 'sep', pass: MK })).st, 200);

  assert.deepEqual((await a('admin/config')).j.tuNgung, []);
  const GAMES = JSON.parse(vm.runInNewContext(doc('config.js') + '\n;JSON.stringify(GAMES)', { structuredClone }));
  for (const g of GAMES) if (g.id !== 'taixiu') q("INSERT INTO ngung_tro(tro, co, luc) VALUES(?, 'thử', 1)").run(g.id);
  const c = (await a('admin/config')).j; assert.ok(c.tuNgung.includes('keno') && !c.tuNgung.includes('taixiu')); assert.deepEqual(c.off, []);
  const tao = await a('admin/qt/may/tao', { n: 5, chip: 100000, key: require('node:crypto').randomUUID() }); assert.equal(tao.st, 200, JSON.stringify(tao.j)); assert.equal((await a('admin/qt/may/cai', { bat: true, giay: 3600, van: 5, moi: 50 })).st, 200);
  for (let i = 0; i < 4; i++) assert.ok(await app.qt.nhipMay() >= 1);
  assert.deepEqual(q("SELECT DISTINCT tro FROM tro_nguoi").all().map(x => x.tro), ['taixiu']);
  q("INSERT INTO ngung_tro(tro, co, luc) VALUES('taixiu', 'thử', 1)").run(); assert.equal(await app.qt.nhipMay(), 0, 'ngừng hết thì máy nghỉ');

  for (const [ten, quyen, duoc] of [['nv_duyet', ['cuahang.xem', 'cuahang.duyet'], false], ['nv_sua', ['cuahang.xem', 'cuahang.sua'], true]]) {
    const r = await a('admin/pt/vaitro', { ten: ten.replace('_', ' '), quyen, reason: 'thu nghiem' }); assert.equal(r.st, 200, JSON.stringify(r.j));
    await require('../server.js').setAdmin(app, ten, MK); q('UPDATE admins SET vai = ? WHERE key = ?').run(r.j.ma, ten);
    const b = khach(); await b('admin/login', { name: ten, pass: MK }); assert.equal((await b('admin/ch')).j.khoaDuoc, duoc, ten);
  }
  assert.equal((await a('admin/ch')).j.khoaDuoc, true);
  assert.match(doc('qt-cuahang.js'), /khoa = d\.khoaDuoc/);
});

test('gửi lại lệnh rút máy chủ nhận ra trùng thì trang không báo "Đã gửi lệnh rút"', async () => {
  let trung = false, them, bay = [], xong; const nut = {};
  const ctx = vm.createContext({ URLSearchParams, location: { search: '', href: '' }, $: id => nut[id] ??= { ...el(), elements: { chip: { value: '20000' }, nh: { value: '0' } } }, document: { querySelectorAll: () => [], hidden: false }, setInterval() {}, crypto: require('node:crypto'), confirm: () => true, dich: String, fmt: String, usd: String, esc: String, goc: String, gio: String, loiTrang(e) { throw e; }, bao: m => { bay.push(m); xong?.(); },
    api: async p => p === 'nr/rut' ? { trung, tt: them ? 'huy' : 'cho', ttTen: them } : { tuoi: true, uid: 1, ver: 1, chip: 0, gd: [], rut: [], hang: [], muc: { ds: [], tiGiaRut: 1, rutMin: 1, rutNgay: 1, rutDa: 0 }, dk: { con: 0 }, tk: [], nhan: [] } });
  vm.runInContext(doc('naprut-web.js'), ctx);
  vm.runInContext("tab = 'rut'; ", ctx);
  await new Promise(r => setImmediate(r));
  nut.bao = { ...el(), append: (...a) => bay.push(a.join('')) };
  for (const [v, ...cau] of [[false, 'Đã gửi lệnh rút, chip đang được giữ.'], [true, 'Lệnh rút này đã gửi từ trước, không giữ thêm chip.'], [true, 'Lệnh rút này đã gửi từ trước, không giữ thêm chip.', ' Đã hủy, đã trả chip']]) { trung = v; them = cau[1]?.slice(1); bay = []; await new Promise(r => { xong = r; nut.rut.onsubmit({ preventDefault() {}, target: nut.rut }); }); assert.deepEqual(bay, cau); }
});

test('SAO_LUU_THU_HAI: --sao-luu chép cả sang đó và không bỏ bản nào; thiếu SAO_LUU_GIO thì mở máy có cảnh báo', async t => {
  const dir = tam(t), hai = tam(t), cu = 'tu-dong-2020-01-01T00-00-00-000Z.db'; fs.writeFileSync(path.join(hai, cu), 'ban cu');
  const env = { ...process.env, OMEGAVI_DATA: dir, SAO_LUU_THU_HAI: hai, SAO_LUU_GIO: '', SAO_LUU_GIU: '1', PORT: '0' };
  const chay = (e = env) => spawnSync(process.execPath, [path.join(ROOT, 'server.js'), '--sao-luu'], { encoding: 'utf8', env: e });
  let r = chay(); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /Đã chép sang thư mục thứ hai/);
  const [f] = fs.readdirSync(path.join(dir, 'sao-luu')); assert.deepEqual(fs.readdirSync(hai).sort(), [f, cu].sort());
  r = chay({ ...env, SAO_LUU_THU_HAI: path.join(hai, 'khong-co') }); assert.equal(r.status, 1); assert.match(r.stderr, /thất bại: Không thấy thư mục/); assert.equal(fs.readdirSync(path.join(dir, 'sao-luu')).length, 2, 'bản chính vẫn có');
  const p = spawn(process.execPath, [path.join(ROOT, 'server.js')], { env }); t.after(() => p.kill('SIGKILL'));
  await new Promise((ok, hong) => { let s = ''; const hen = setTimeout(() => hong(new Error('không thấy cảnh báo: ' + s)), 20000); p.stderr.on('data', d => { s += d; if (/đã đặt SAO_LUU_THU_HAI nhưng chưa đặt SAO_LUU_GIO/.test(s)) { clearTimeout(hen); ok(); } }); });
});
