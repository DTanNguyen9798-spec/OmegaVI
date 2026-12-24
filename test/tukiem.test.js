// Trang "Van cua toi" (dev/toi.js) va cam ket trinh duyet tu luu (dev/choi.js, localStorage 'ov_camket'): may chu doi hat sau van thi phai lo ra.
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), vm = require('node:vm');
const { taoDev } = require('../dev.js'), { taoBienLai } = require('../dev/bienlai.js'), { bam, soThu } = require('../dev/congbang.js'), T = require('../dev/congbang-tinh.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-tk-')), app = taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  const r = await goi('POST', 'register', { name: 'tu_kiem', pass: 'mat-khau-thu-1' }), id = r.json.user.id;
  app.q("UPDATE players SET w = json_set(w, '$.chip', 1000000) WHERE id = ?").run(id);
  const lay = async (p, o = {}) => { const x = await goi(o.method || 'GET', p.replace(/^\/?api\//, ''), o.body && JSON.parse(o.body), r.ck); return { ok: x.status === 200, status: x.status, json: async () => x.json }; };
  return { app, id, lay, goi: (m, p, b) => goi(m, p, b, r.ck) };
}
const khoNho = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => m.delete(k), doc: () => JSON.parse(m.get('ov_camket') ?? '{}') }; };

// Sanh that: g/net.js va dev/choi.js, noi vao may chu that
async function sanh(lay, kho) {
  const L = require('../maychoi.js').nap(), ctx = L('globalThis'), nghe = {}, d = L('document');
  ctx.localStorage = kho; ctx.fetch = lay; ctx.clearTimeout = clearTimeout; ctx.setTimeout = (fn, ms) => { const h = setTimeout(fn, Math.min(ms, 5)); h.unref?.(); return h; };
  ctx.CustomEvent = class { constructor(t, o) { Object.assign(this, { type: t }, o); } };
  d.documentElement = { dataset: { api: '' } }; d.addEventListener = (k, f) => { nghe[k] = f; }; d.dispatchEvent = d.removeEventListener = () => {}; d.head = d.body;
  L('var views = {}, leave = () => {}, lobby = () => {}, applyCfg = c => { CFG = c; }; window.onSave = undefined');
  L(doc('g/net.js')); L(doc('dev/choi.js'));
  await nghe.DOMContentLoaded(); for (let i = 0; i < 200 && !L('choiMayChu.co()'); i++) await new Promise(r => setTimeout(r, 10));
  return { L, dat: async (tro, cuoc) => { ctx.cuocThu = cuoc; const r = await L(`choiMayChu.dat('${tro}', cuocThu)`); assert.ok(r.ok, `${tro}: ${r.error}`); return r; } };
}
// Trang /toi that, voi DOM vua du
async function trangToi(lay, kho) {
  class El { constructor() { this.con = []; this.chu = ''; } append(...x) { this.con.push(...x); } get children() { return this.con; } set textContent(v) { this.chu = v; this.con = []; } get textContent() { return this.chu + this.con.map(c => c.textContent).join('\n'); }
    tim(chu) { return this.chu === chu ? this : this.con.reduce((a, c) => a || c.tim(chu), null); } }
  const id = {}, ctx = vm.createContext({ console, crypto: crypto.webcrypto, TextEncoder, localStorage: kho, fetch: lay, dispatchEvent() {}, CustomEvent: class {}, document: { getElementById: k => id[k] ??= new El(), createElement: () => new El() } });
  ctx.window = ctx;
  vm.runInContext(doc('dev/congbang-tinh.js'), ctx); vm.runInContext(doc('dev/toi.js'), ctx);
  const doi = async f => { for (let i = 0; i < 300; i++) { const x = f(); if (x) return x; await new Promise(r => setTimeout(r, 10)); } assert.fail('doi qua lau: ' + id.loi?.textContent); };
  await doi(() => id.ds?.con.length);
  return async i => { // mo bien lai thu i, bam kiem lai neu co
    const li = id.ds.con[i]; li.tim('Xem biên lai').onclick(); await doi(() => li.textContent.includes('Mã ván'));
    const nut = li.tim('Kiểm lại trên máy này'); if (nut) { nut.onclick(); await doi(() => li.textContent.includes('Các số theo thứ tự')); }
    return li.textContent;
  };
}
const KHOP = 'khớp với bản máy này lưu', KHAC = 'KHÔNG KHỚP VỚI BẢN MÁY NÀY', KHONG = 'Không đối chiếu được';

test('may chu doi hat va cam ket sau van: tu kiem trong bien lai van dung, nhung /toi canh bao vi khac ban may nay da luu', async t => {
  const { app, id, lay } = await mo(t), kho = khoNho(), s = await sanh(lay, kho);
  await s.dat('taixiu', { cua: 'tai', muc: 100 });
  const x = app.q('SELECT ma, cb FROM choi_van WHERE pid = ?').get(id), cb = JSON.parse(x.cb);
  assert.deepEqual(kho.doc(), { [x.ma]: { c: cb.camKet, h: cb.hatKhach } });
  let chu = await (await trangToi(lay, kho))(0);
  assert.ok(chu.includes(KHOP)); assert.ok(!chu.includes(KHAC)); assert.match(chu, /chưa tính lại kết quả và tiền trả theo luật trò/);
  chu = await (await trangToi(lay, khoNho()))(0); assert.ok(chu.includes(KHONG)); assert.ok(!chu.includes(KHOP));
  const hat = 'hat-gian', gian = { ...cb, hat, camKet: bam(hat), rut: cb.rut.map(([n], i) => [n, soThu(hat, cb.hatKhach, i, n)]) };
  app.q('UPDATE choi_van SET cb = ? WHERE ma = ?').run(JSON.stringify(gian), x.ma);
  chu = await (await trangToi(lay, kho))(0);
  assert.match(chu, /số ngẫu nhiên tính lại đều khớp/, 'rieng bien lai thi khong thay gi la'); assert.ok(chu.includes(KHAC)); assert.ok(!chu.includes(KHOP)); assert.ok(chu.includes(cb.camKet));
  app.q('UPDATE choi_van SET cb = NULL WHERE ma = ?').run(x.ma); // giau luon cam ket
  assert.ok((await (await trangToi(lay, kho))(0)).includes(KHAC));
});

test('van nhieu buoc va me ca: doi chieu theo lenh mo van, loat ban sau khong ghi de', async t => {
  const { lay } = await mo(t), kho = khoNho(), s = await sanh(lay, kho), L = s.L;
  let r = await s.dat('khobau', { viec: 'mo', muc: 100, n: 3 });
  for (let i = 0; !r.kq.live.done; i++) r = await s.dat('khobau', { viec: 'lat', i, van: r.kq.live.van, buoc: r.kq.live.buoc });
  assert.equal(Object.keys(kho.doc()).length, 1);
  const ti = [...L('luLoai().map(luChet)')], dan = [[L('luSanhDs()[0].muc[0]'), L('luLoai()[0].id'), 0]];
  for (let i = 0; i < 3; i++) await s.dat('luoi', { viec: 'ban', ti, hu: null, dan });
  await s.dat('luoi', { viec: 'keo' });
  assert.equal(Object.keys(kho.doc()).length, 2);
  const xem = await trangToi(lay, kho);
  for (const i of [0, 1]) { const chu = await xem(i); assert.ok(chu.includes(KHOP), chu); assert.ok(!chu.includes(KHAC)); }
});

test('kho cam ket: giu 300 van moi nhat, kho hong hay bi chan thi van dat duoc', async t => {
  const { lay } = await mo(t), kho = khoNho(), s = await sanh(lay, kho);
  kho.setItem('ov_camket', JSON.stringify(Object.fromEntries(Array.from({ length: 300 }, (_, i) => ['van-' + i, { c: 'c', h: 'h' }]))));
  await s.dat('taixiu', { cua: 'tai', muc: 100 });
  const k = Object.keys(kho.doc()); assert.equal(k.length, 300); assert.equal(k[0], 'van-1'); assert.ok(!k[299].startsWith('van-'));
  kho.setItem('ov_camket', '{hong'); await s.dat('taixiu', { cua: 'tai', muc: 100 }); assert.equal(Object.keys(kho.doc()).length, 1);
  kho.setItem = () => { throw new Error('QuotaExceededError'); }; await s.dat('taixiu', { cua: 'tai', muc: 100 });
  kho.getItem = () => { throw new Error('SecurityError'); }; await s.dat('taixiu', { cua: 'tai', muc: 100 });
});

test('Casino Live: luu theo live:<ban>:<van>; lenh them bi tu choi thi tra lai ban luu cua lenh truoc', async t => {
  const { lay } = await mo(t), kho = khoNho(); let st = 200;
  const gia = async (p, o) => p.startsWith('/api/congbang/live') ? { ok: true, status: 200, json: async () => ({ van: 5, camKet: 'ck' }) } : p === '/api/live/dat' ? { ok: st === 200, status: st, json: async () => ({}) } : lay(p, o);
  const s1 = await sanh(gia, kho), dat = s => s.L("fetch('/api/live/dat', { body: JSON.stringify({ ban: 'sicbo', van: 5, cua: { tai: 10 } }) })");
  await dat(s1); const cu = kho.doc(); assert.deepEqual(Object.keys(cu), ['live:sicbo:5']); assert.equal(cu['live:sicbo:5'].c, 'ck');
  const s2 = await sanh(gia, kho); st = 403; await dat(s2); assert.deepEqual(kho.doc(), cu); // tai lai trang: hat moi
  st = 200; await dat(s2); assert.notDeepEqual(kho.doc(), cu);
  const l = cu['live:sicbo:5'], b = c => ({ live: true, congBang: { trangThai: 'kiem_duoc', camKet: 'ck', hatCuaBan: l.h, hatKhach: `${l.h}.khac`, ...c } });
  assert.equal(T.doiChieu(l, b()), 'khop'); assert.equal(T.doiChieu(l, b({ hatCuaBan: 'x' })), 'khac'); assert.equal(T.doiChieu(l, b({ trangThai: 'ep' })), null);
});

// ----- Duong bien lai -----
function themMe(app, pid, van, n, them = {}) {
  app.tx(() => { for (let i = 0; i < n; i++) {
    const v = { dat: 10, tra: i % 3 ? 0 : 25, kb: null, ...them };
    app.q("INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb, hu, cb, van) VALUES(?, ?, 'luoi', ?, '{}', ?, ?, 1, ?, ?, ?, 0, ?, ?)").run(pid, `${van}-${i}`, Date.now() - n + i, v.dat, v.tra, i + 1, JSON.stringify({ i }), i ? null : v.kb, JSON.stringify({ camKet: 'c', hatKhach: 'h', thay: true, ...(i === n - 1 && { hat: 'x', rut: [] }) }), van);
    if (v.tra !== v.dat) app.q("INSERT INTO so_cai(at, pid, dv, so, lydo, ma, sau) VALUES(1, ?, 'chip', ?, 'van:luoi', ?, ?)").run(pid, v.tra - v.dat, `${van}-${i}`, i);
  } });
}

test('me ca dai: danh sach gop bang SQL, so cau lenh khong theo so dong; chi tiet bi cat thi noi ro va tong van du', async t => {
  const { app, id, goi, lay } = await mo(t), N = 3000;
  let dem = 0; const q = s => { const c = app.q(s); return { all: (...a) => { dem++; return c.all(...a); }, get: (...a) => { dem++; return c.get(...a); }, run: (...a) => c.run(...a) }; };
  const bl = taoBienLai({ store: { db: { exec() {} }, q }, Err: Error, player: (_, f) => f }), ds = () => { dem = 0; return bl.routes['GET /api/bienlai']({ player: { id }, query: new URLSearchParams() }).ds; };
  themMe(app, id, 'ngan', 3); ds(); const it = dem;
  app.q('DELETE FROM choi_van').run();
  themMe(app, id, 'dai', N); const [v] = ds(); assert.equal(dem, it);
  const tra = 25 * Math.ceil(N / 3); assert.deepEqual([v.dat, v.tra, v.lai, v.khop, v.trangThai, v.soSau], [10 * N, tra, tra - 10 * N, true, 'kiem_duoc', N - 1]);
  assert.deepEqual((await goi('GET', 'bienlai')).json.ds, [v]);
  const x = (await goi('GET', 'bienlai/mot?van=dai')).json;
  assert.equal(x.cat, true); assert.equal(x.soBuoc, N); assert.equal(x.buoc.length, 200); assert.equal(x.dong.length, 200); assert.equal(x.buoc[0].ma, 'dai-0');
  assert.deepEqual([x.dat, x.tra, x.lai, x.khop, x.kq], [v.dat, v.tra, v.lai, true, { i: N - 1 }]); assert.equal(x.congBang.hat, 'x');
  assert.match(await (await trangToi(lay, khoNho()))(0), /Ván dài 3\.000 lượt: .* chỉ liệt kê 200 lượt đầu/);
  app.q('UPDATE choi_van SET tra = tra + 1 WHERE ma = ?').run(`dai-${N - 1}`); // lech o dong khong duoc liet ke van phai lo
  assert.equal((await goi('GET', 'bienlai/mot?van=dai')).json.khop, false); assert.equal((await goi('GET', 'bienlai')).json.ds[0].khop, false);
  themMe(app, id, 'ep', 5, { kb: 'epbai' }); // chi dong dau bi ep: ca van la van ep, khong dua ra hat
  assert.equal((await goi('GET', 'bienlai')).json.ds.find(d => d.van === 'ep').trangThai, 'ep'); assert.deepEqual((await goi('GET', 'bienlai/mot?van=ep')).json.congBang, { trangThai: 'ep' });
});

test('hai duong bien lai gioi han so lan goi theo tung nguoi', async t => {
  const { app } = await mo(t), dem = new Map();
  const lim = { take(k, max, ms) { assert.equal(ms, 60000); dem.set(k, (dem.get(k) ?? 0) + 1); if (dem.get(k) > max) throw new Error('429'); } };
  const { routes } = taoBienLai({ store: app, Err: Error, player: (_, f) => f, lim }), goi = (p, id, q = '') => routes['GET /api/' + p]({ player: { id }, query: new URLSearchParams(q) });
  for (let i = 0; i < 30; i++) goi('bienlai', 1);
  assert.throws(() => goi('bienlai', 1), /429/); goi('bienlai', 2);
  for (let i = 0; i < 60; i++) assert.throws(() => goi('bienlai/mot', 1, 'van=x'), e => !/429/.test(e.message));
  assert.throws(() => goi('bienlai/mot', 1, 'van=x'), /429/); assert.throws(() => goi('bienlai/mot', 1, 'van=live:sicbo:1'), e => !/429/.test(e.message));
});
