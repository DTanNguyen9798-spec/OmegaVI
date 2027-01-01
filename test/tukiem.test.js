// Trang "Van cua toi" (dev/toi.js) va cam ket trinh duyet tu luu (g/choi.js, localStorage 'ov_camket'): may chu doi hat sau van thi phai lo ra.
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), vm = require('node:vm');
const { taoDev } = require('../dev.js'), { taoBienLai } = require('../dev/bienlai.js'), { bam, soThu } = require('../congbang.js'), T = require('../congbang-tinh.js'), { GOI } = require('../tinhlai.js'), { LUAT, NHIEU, hopLuat } = require('../choi.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

async function mo(t, them) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-tk-')), app = taoDev({ live: { mucBan: {} }, dir, limits: { register: 1000 }, ...them });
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
  const nguoi = async name => { // them mot tai khoan tren cung may chu
    const x = await goi('POST', 'register', { name, pass: 'mat-khau-thu-1' });
    return { id: x.json.user.id, ck: x.ck, lay: async (p, o = {}) => { const y = await goi(o.method || 'GET', p.replace(/^\/?api\//, ''), o.body && JSON.parse(o.body), x.ck); return { ok: y.status === 200, status: y.status, json: async () => y.json }; } };
  };
  return { app, id, lay, ck: r.ck, port, nguoi, goi: (m, p, b) => goi(m, p, b, r.ck) };
}
const khoNho = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => m.delete(k), doc: () => JSON.parse(m.get('ov_camket') ?? '{}') }; };

// Sanh that: g/net.js va g/choi.js, noi vao may chu that
async function sanh(lay, kho) {
  const L = require('../maychoi.js').nap(), ctx = L('globalThis'), nghe = {}, d = L('document');
  ctx.localStorage = kho; ctx.fetch = lay; ctx.clearTimeout = clearTimeout; ctx.setTimeout = (fn, ms) => { const h = setTimeout(fn, Math.min(ms, 5)); h.unref?.(); return h; };
  ctx.CustomEvent = class { constructor(t, o) { Object.assign(this, { type: t }, o); } };
  d.documentElement = { dataset: { api: '' } }; d.addEventListener = (k, f) => { nghe[k] = f; }; d.dispatchEvent = d.removeEventListener = () => {}; d.head = d.body;
  L('var views = {}, leave = () => {}, lobby = () => {}, applyCfg = c => { CFG = c; }; window.onSave = undefined');
  L(doc('g/net.js')); L(doc('g/choi.js'));
  await nghe.DOMContentLoaded(); for (let i = 0; i < 200 && !L('choiMayChu.co()'); i++) await new Promise(r => setTimeout(r, 10));
  return { L, dat: async (tro, cuoc) => { ctx.cuocThu = cuoc; const r = await L(`choiMayChu.dat('${tro}', cuocThu)`); assert.ok(r.ok, `${tro}: ${r.error}`); return r; } };
}
// Luong phu that cua trang /toi (dev/tinhlai-tho.js) trong mot hop vm; importScripts doc tep luat nhu may chu DEV dua ra
function luongTinh(gui) {
  const ctx = vm.createContext({ console, crypto: crypto.webcrypto, performance, structuredClone }); ctx.self = ctx;
  const phien = {}; ctx.importScripts = (...ds) => ds.forEach(u => vm.runInContext(u.startsWith('/api/tinhlai?tep=') ? GOI[u.slice(17)] : doc(u), ctx, { filename: u }));
  ctx.postMessage = x => gui(JSON.parse(JSON.stringify(x))); vm.runInContext(doc('dev/tinhlai-tho.js'), ctx, { filename: 'tinhlai-tho' });
  return b => ctx.onmessage({ data: JSON.parse(JSON.stringify(b)) });
}
let luongChung, raChung; const tinhLai = b => { luongChung ??= luongTinh(x => { raChung = x; }); luongChung(b); return raChung; };
// Trang /toi that, voi DOM vua du
async function trangToi(lay, kho) {
  class El { constructor() { this.con = []; this.chu = ''; this.dataset = {}; } append(...x) { this.con.push(...x); } get children() { return this.con; } set textContent(v) { this.chu = v; this.con = []; } get textContent() { return this.chu + this.con.map(c => c.textContent).join('\n'); }
    tim(chu) { return this.chu === chu ? this : this.con.reduce((a, c) => a || c.tim?.(chu), null); } }
  const id = {}, ctx = vm.createContext({ console, crypto: crypto.webcrypto, TextEncoder, setTimeout, clearTimeout, Worker: class { postMessage(b) { this.onmessage({ data: tinhLai(b) }); } terminate() {} }, localStorage: kho, fetch: lay, dispatchEvent() {}, CustomEvent: class {}, structuredClone, document: { getElementById: k => id[k] ??= new El(), createElement: () => new El() } });
  ctx.window = ctx;
  vm.runInContext(doc('congbang-tinh.js'), ctx); vm.runInContext(doc('config.js'), ctx); vm.runInContext(doc('dev/toi.js'), ctx);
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
  assert.ok(chu.includes(KHOP)); assert.ok(!chu.includes(KHAC)); assert.match(chu, /Tính lại theo luật trò: kết quả, tiền trả và nổ hũ đều khớp/);
  chu = await (await trangToi(lay, khoNho()))(0); assert.ok(chu.includes(KHONG)); assert.ok(!chu.includes(KHOP));
  const hat = 'hat-gian', gian = { ...cb, hat, camKet: bam(hat), rut: cb.rut.map(([n], i) => [n, soThu(hat, cb.hatKhach, i, n)]) };
  app.q('UPDATE choi_van SET cb = ? WHERE ma = ?').run(JSON.stringify(gian), x.ma);
  chu = await (await trangToi(lay, kho))(0);
  assert.match(chu, /số ngẫu nhiên tính lại đều khớp/, 'rieng hat va day so thi khong thay gi la'); assert.ok(chu.includes(KHAC)); assert.ok(!chu.includes(KHOP)); assert.ok(chu.includes(cb.camKet));
  app.q('UPDATE choi_van SET cb = NULL WHERE ma = ?').run(x.ma); // giau luon cam ket
  assert.ok((await (await trangToi(lay, kho))(0)).includes(KHAC));
});

test('lich su van o /toi: ten tro nhu o sanh va de bo dich dich, ma la giu nguyen', async t => {
  const { app, id, lay } = await mo(t), kho = khoNho(), s = await sanh(lay, kho);
  await s.dat('taixiu', { cua: 'tai', muc: 100 });
  let chu = await (await trangToi(lay, kho))(0);
  assert.match(chu, /^Tài Xỉu\n · /); assert.ok(!chu.startsWith('taixiu'));
  app.q("UPDATE choi_van SET tro = 'tro_la' WHERE pid = ?").run(id);
  assert.match(await (await trangToi(lay, kho))(0), /^tro_la\n · /);
  assert.match(doc('dev/toi.html'), /src="\/config\.js"><\/script>\s*<script src="\/dev\/toi\.js"/);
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
  await dat(s1); const cu = kho.doc(); assert.deepEqual(Object.keys(cu), ['live:sicbo:5:undefined']); assert.equal(cu['live:sicbo:5:undefined'].c, 'ck'); assert.equal(cu['live:sicbo:5:undefined'].x, undefined);
  const s2 = await sanh(gia, kho); st = 403; await dat(s2); assert.deepEqual(kho.doc(), cu); // tai lai trang: hat moi
  st = 200; await dat(s2); assert.notDeepEqual(kho.doc(), cu);
  const l = cu['live:sicbo:5:undefined'], b = c => ({ live: true, congBang: { trangThai: 'kiem_duoc', camKet: 'ck', hatCuaBan: l.h, hatKhach: `${l.h}.khac`, ...c } });
  assert.equal(T.doiChieu(l, b()), 'khop'); assert.equal(T.doiChieu(l, b({ hatCuaBan: 'x' })), 'khac'); assert.equal(T.doiChieu(l, b({ trangThai: 'ep' })), null);
});

// Ban Long Ho that: moi nguoi co chip o ban va mot kenh nghe; dat(may, nguoi) dat o van dang nhan cuoc
async function banLive(t) {
  const m = await mo(t, { live: { mucBan: {}, nhip: { dat: 4000, khoa: 10, xem: 60, dien: .05, gom: 10 } } }), b = m.app.casino.ban.longho, cho = ms => new Promise(r => setTimeout(r, ms));
  const vao = async p => {
    m.app.q('INSERT INTO lv_vi(pid, chip, nap) VALUES(?, 10000, 10000)').run(p.id);
    await new Promise(ok => { const r = http.get({ host: '127.0.0.1', port: m.port, path: '/api/live/nghe?ban=longho', agent: false, headers: { cookie: p.ck } }, s => { s.on('data', ok); s.on('error', () => {}); }); r.on('error', () => {}); t.after(() => r.destroy()); });
  };
  const moVan = async () => { for (let i = 0; i < 1500 && !(b.pha === 'dat' && b.den - Date.now() > 3000); i++) await cho(10); return b.van; };
  const dat = async (may, p, van, lenh = crypto.randomUUID()) => { may.L('globalThis').lenhThu = JSON.stringify({ uid: p.id, ban: 'longho', van, ma: lenh, cua: { d: 100 } }); return (await may.L("fetch('/api/live/dat', { method: 'POST', body: lenhThu })")).status; };
  const moHat = async (p, van) => { for (let i = 0; i < 1500; i++) { if ((await (await p.lay(`/api/bienlai/mot?van=live:longho:${van}`)).json()).congBang?.hat) return; await cho(10); } assert.fail('chua mo hat'); };
  return { ...m, vao, moVan, dat, moHat };
}
// Duong lenh dat Casino Live bi cat: 'di' chua toi may chu, 've' may chu nhan roi nhung mat cau tra loi
const cat = (lay, kieu) => async (p, o) => { if (p !== '/api/live/dat') return lay(p, o); if (kieu() === 'di') throw new Error('mat mang'); const r = await lay(p, o); if (kieu() === 've') throw new Error('mat mang'); return r; };

test('Casino Live: lenh mat mang truoc khi toi may chu, may khac cung tai khoan dat van do: khong bao oan la khong khop', async t => {
  const s = await banLive(t), p = { id: s.id, ck: s.ck, lay: s.lay }; await s.vao(p);
  const khoA = khoNho(), khoB = khoNho(), khoC = khoNho(); let kieu = 'di';
  const A = await sanh(cat(p.lay, () => kieu), khoA), B = await sanh(p.lay, khoB), C = await sanh(cat(p.lay, () => kieu), khoC), van = await s.moVan(), khoa = `live:longho:${van}:${p.id}`;
  await assert.rejects(s.dat(A, p, van)); assert.equal(khoA.doc()[khoa].x, 1, 'chua xac nhan');
  assert.equal(await s.dat(B, p, van), 200); assert.equal(khoB.doc()[khoa].x, undefined);
  // May C: mat cau tra loi roi gui lai cung ma thi duoc xac nhan
  const lenh = crypto.randomUUID(); kieu = 've'; await assert.rejects(s.dat(C, p, van, lenh)); assert.equal(khoC.doc()[khoa].x, 1);
  kieu = ''; assert.equal(await s.dat(C, p, van, lenh), 200); assert.equal(khoC.doc()[khoa].x, undefined);
  // Tai lai may B roi dat them ma mat mang: muc da xac nhan giu nguyen
  const daNhan = khoB.doc()[khoa]; await assert.rejects(s.dat(await sanh(cat(p.lay, () => 'di'), khoB), p, van)); assert.deepEqual(khoB.doc()[khoa], daNhan);
  await s.moHat(p, van);
  const xem = async kho => (await trangToi(p.lay, kho))(0);
  let chu = await xem(khoA); assert.ok(chu.includes(KHONG), chu); assert.ok(!chu.includes(KHAC)); assert.ok(!chu.includes(KHOP));
  for (const k of [khoB, khoC]) { chu = await xem(k); assert.ok(chu.includes(KHOP), chu); }
  const cu = khoNho(); cu.setItem('ov_camket', JSON.stringify({ [`live:longho:${van}`]: daNhan })); assert.ok((await xem(cu)).includes(KHOP), 'muc ghi truoc khi khoa co uid van doc duoc');
});

test('Casino Live: hai tai khoan lan luot dat cung van tren mot trinh duyet co tai lai trang: moi nguoi doi chieu dung hat cua minh', async t => {
  const s = await banLive(t), p = { id: s.id, ck: s.ck, lay: s.lay }, q = await s.nguoi('nguoi_hai'), kho = khoNho(); await s.vao(p); await s.vao(q);
  const van = await s.moVan();
  assert.equal(await s.dat(await sanh(p.lay, kho), p, van), 200);
  assert.equal(await s.dat(await sanh(q.lay, kho), q, van), 200);
  await s.moHat(q, van);
  for (const x of [p, q]) { const chu = await (await trangToi(x.lay, kho))(0); assert.ok(chu.includes(KHOP), chu); assert.ok(!chu.includes(KHAC)); }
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

// ----- Tinh lai ket qua va tien tra theo luat -----
const MOT = { taixiu: i => ({ cua: i % 2 ? 'tai' : 'xiu', muc: 105 }), baucua: () => ({ cua: { bau: 105, ga: 33 } }), xocdia: () => ({ cua: { chan: 105, do3: 11 } }), longho: () => ({ cua: { d: 105, h: 11 } }), baccarat: () => ({ cua: { p: 105, b: 33, t: 11 } }), sicbo: () => ({ cua: { tai: 105, s1: 11 } }),
  roulette: () => ({ cua: { red: 105, n5: 11, d1: 33 } }), duathu: () => ({ cua: { bao: 105 } }), keno: i => ({ muc: 105, so: [1, 2, 3, 4, 5].slice(0, 1 + i % 5) }), thabi: i => ({ muc: 105, lv: Object.keys(hopLuat('TB'))[i % 3] }), loto: () => ({ muc: 105, to: [[1, 12, 23, 34, 45], [2, 13, 24, 35, 46], [3, 14, 25, 36, 47]] }) };
const NHIEU_MO = { hainhip: { cua: 'tai' }, thuyen: { lv: Object.keys(hopLuat('TV'))[0] }, khobau: { n: 3 }, leothap: { lv: 'vua' }, dieu: { auto: 0 } };
const BUOC = { maubinh: (g, i, L) => ({ viec: 'chot', xep: L(`mbGoiY(${JSON.stringify(g.me)})`).flat().map(c => g.me.findIndex(x => x[0] === c[0] && x[1] === c[1])) }), xidach: (g, i, L) => g.me.length < 3 && i % 2 ? { viec: 'rut' } : L('xdDuDan')(g) ? { viec: 'dung' } : { viec: 'rut' }, caothap: (g, i) => g.n >= 2 && i % 2 ? { viec: 'lay' } : { viec: g.c[0] < 8 ? 'cao' : 'thap' }, hainhip: (g, i) => i % 2 ? { viec: 'xem' } : { viec: 'them', cua: 'xiu', muc: 55 },
  thuyen: (g, i) => g.n >= 2 && i % 2 ? { viec: 'ben' } : { viec: 'song' }, khobau: (g, i) => g.open.length >= 3 && i % 2 ? { viec: 'lay' } : { viec: 'lat', i: g.open.length }, pokerdoi: () => ({ viec: 'doi', giu: [1, 0, 1, 0, 0] }), leothap: (g, i) => g.n >= 2 && i % 2 ? { viec: 'lay' } : { viec: 'chon', o: 0 } };
async function banDo(t) {
  const m = await mo(t), { app, id } = m, goc = JSON.parse(app.q('SELECT json FROM config').get().json), { mot } = taoBienLai({ store: app, Err: Error, player: (_, f) => f });
  app.q("UPDATE players SET w = json_set(w, '$.chip', 1000000000) WHERE id = ?").run(id);
  const choi = async (tro, cuoc) => { const r = await m.goi('POST', 'choi', { uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, ma: crypto.randomUUID(), tro, cuoc }); assert.equal(r.status, 200, `${tro}: ${r.json.error}`); return r.json; };
  return { ...m, choi, bl: van => JSON.parse(JSON.stringify(mot(id, van))), cuoi: () => app.q('SELECT van FROM choi_van WHERE pid = ? AND van IS NOT NULL ORDER BY ver DESC LIMIT 1').get(id).van, muc: tile => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...goc, tile })) };
}
const tachLech = r => r.lech.map(x => x.k);
// Sua bien lai tung cho mot: cho nao cung phai lo
function thuSua(b, tro) {
  const sua = f => { const x = structuredClone(b); f(x); return tinhLai(x); };
  for (const [ten, f] of Object.entries({
    tra: x => { x.tra += 1; }, mat: x => { x.tra = b.tra ? 0 : 50; }, hu: x => { x.hu += 100; x.tra += 100; }, dat: x => { x.dat += 1; },
    kq: x => { if (x.kq.nhieu) x.kq.tong += 1; else if (Array.isArray(x.kq)) x.kq.push(0); else x.kq.la = 1; }, so: x => { x.congBang.rut.push([6, 0]); }, thieuSo: x => { x.congBang.rut.pop(); },
  })) assert.equal(sua(f).tt, 'lech', `${tro}: sửa ${ten}`);
}

test('tro mot lenh: moi van that tinh lai dung ket qua, tien tra, no hu o muc mac dinh va muc quan tri dat; sua bien lai thi lo', async t => {
  const { choi, bl, cuoi, muc, app } = await banDo(t); let hu = 0;
  for (const tile of [undefined, 90]) {
    muc(tile ? Object.fromEntries(Object.keys(LUAT).flatMap(k => [[k, tile], [`hu:${k}`, { bat: true, n: 20, x: 1 }]])) : {});
    for (const tro of Object.keys(LUAT)) for (let i = 0; i < 12; i++) {
      const r = await choi(tro, MOT[tro]?.(i) ?? { muc: 105 }), b = bl(cuoi()), k = tinhLai(b); hu += r.hu > 0;
      assert.equal(k.tt, 'khop', `${tro} ${tile}: ${JSON.stringify(k)}`); assert.deepEqual([k.dat, k.tra, k.hu, k.luatDoi], [r.dat, r.tra, r.hu ?? 0, false]);
      assert.equal(b.congBang.ap.tile, tile && hopLuat('TILE.TRO')[tro] ? tile : tile ?? null); if (tile && hopLuat('TILE.TRO')[tro]) assert.deepEqual(b.congBang.ap.hu, { n: 20, x: 1 });
      if (!i) thuSua(b, tro);
    }
  }
  assert.ok(hu > 3);
  assert.equal(app.q("SELECT COUNT(*) n FROM choi_van WHERE json_extract(cb, '$.ap.luat') IS NULL").get().n, 0);
});

test('tro nhieu buoc: moi van that tinh lai dung; sua thi lo; van do khong lo gi ngoai muc tra', async t => {
  const { choi, bl, muc } = await banDo(t), ds = Object.keys(BUOC); let thang = 0;
  for (const tile of [undefined, 90]) {
    muc(tile ? Object.fromEntries(ds.flatMap(k => [[k, tile], [`hu:${k}`, { bat: true, n: 10, x: 1 }]])) : {});
    for (const tro of ds) for (let i = 0; i < 12; i++) {
      let r = await choi(tro, { viec: 'mo', muc: 105, ...NHIEU_MO[tro] }), dat = r.dat; const van = r.kq.live.van;
      if (!r.kq.live.done) { const c = bl(van).congBang; assert.deepEqual(Object.keys(c).sort(), ['ap', 'camKet', 'hatKhach', 'thay', 'trangThai']); assert.deepEqual(Object.keys(c.ap).sort(), ['hu', 'luat', 'tile']); }
      while (!r.kq.live.done) { const g = r.kq.live; r = await choi(tro, { van, buoc: g.buoc, ...BUOC[tro](g, i, hopLuat) }); dat += r.dat; }
      const b = bl(van), k = tinhLai(b); assert.equal(k.tt, 'khop', `${tro} ${tile}: ${JSON.stringify(k)} ${JSON.stringify(b)}`); assert.deepEqual([k.dat, k.tra, k.hu], [dat, r.tra, r.hu ?? 0]); thang += r.tra > 0;
      if (!i) { thuSua(b, tro); const x = structuredClone(b); x.buoc.splice(1, 1); if (b.buoc.length > 1) assert.equal(tinhLai(x).tt, 'lech', 'bớt một lệnh'); }
    }
  }
  assert.ok(thang > 10);
});

test('Dieu: diem dut tinh lai tu hat; thu day, tu thu, dut deu khop; doi diem dut hay tien thi lo', async t => {
  const { choi, bl, app, id } = await banDo(t), { dvPoint, DV_N } = hopLuat('({ dvPoint, DV_N })'), diem = h => dvPoint(soThu(h, '', 0, DV_N) + 1);
  const hat = (a, z) => { for (let i = 0; ; i++) if (diem('h' + i) >= a && diem('h' + i) <= z) return 'h' + i; };
  for (const [kieu, a, z, auto] of [['thu', 300, 1e5, 0], ['tu', 300, 1e5, 103], ['dut', 102, 103, 0], ['dut', 102, 103, 500], ['dut', 100, 100, 0]]) {
    app.q("INSERT OR REPLACE INTO cb_cam VALUES(?, 'dieu', ?)").run(id, hat(a, z));
    let r = await choi('dieu', { viec: 'mo', muc: 105, auto }); const van = r.kq.live.van;
    for (let j = 0; !r.kq.live.done; j++) { await new Promise(x => setTimeout(x, j ? 600 : 5)); r = await choi('dieu', { viec: kieu === 'thu' && j ? 'lay' : 'xem', van, buoc: r.kq.live.buoc }); }
    const b = bl(van), k = tinhLai(b), g = r.kq.live; assert.equal(k.tt, 'khop', JSON.stringify([k, b])); assert.equal(k.kieu, 'dieu'); assert.equal(g.out > 0, kieu !== 'dut'); assert.equal(k.tra, r.tra);
    for (const f of [x => { x.kq.live.c += 5; }, x => { x.tra += 1; }, x => { x.kq.live.out = 900000; x.kq.live.back = x.tra = 945000; }]) { const x = structuredClone(b); f(x); assert.equal(tinhLai(x).tt, 'lech'); }
  }
});

test('trang /toi: sua ket qua, tien tra hay no hu trong co so du lieu ma giu hat thi bao KHONG KHOP; van cu va tro chua phu thi khong bao khop', async t => {
  const { app, choi, bl, cuoi, lay } = await banDo(t), KHOPL = /Tính lại theo luật trò: kết quả, tiền trả và nổ hũ đều khớp/, xem = async () => (await trangToi(lay, khoNho()))(0);
  await choi('taixiu', { cua: 'tai', muc: 100 }); const ma = cuoi(), goc = app.q('SELECT * FROM choi_van WHERE ma = ?').get(ma), dat = (cot, v) => app.q(`UPDATE choi_van SET ${cot} = ? WHERE ma = ?`).run(v, ma);
  assert.match(await xem(), KHOPL);
  const thu = async (cot, v, cau) => { dat(cot, v); const chu = await xem(); dat(cot, goc[cot]); assert.match(chu, /KHÔNG KHỚP: tính lại theo luật trò thì khác biên lai/); assert.match(chu, cau); assert.doesNotMatch(chu, KHOPL); assert.match(chu, /số ngẫu nhiên tính lại đều khớp/); };
  await thu('kq', goc.kq === '[1,1,2]' ? '[6,6,5]' : '[1,1,2]', /Kết quả tính lại khác/); // gia tri sua phai khac ket qua that, khong thi (1/216) chang sua gi await thu('tra', goc.tra + 95, new RegExp(`Tiền trả: tính lại ra ${goc.tra}, biên lai ghi ${goc.tra + 95}\\.`));
  await thu('cuoc', JSON.stringify({ cua: 'tai', muc: 100, tile: 85, hu: null }), /khác mức màn chơi gửi/); await thu('cuoc', '{"cua":"tai"}', /không chạy được theo luật/);
  const cb = JSON.parse(goc.cb), { ap: _, ...cu } = cb;
  dat('cb', JSON.stringify({ ...cb, ap: { ...cb.ap, luat: 'cu' } })); assert.match(await xem(), KHOPL); dat('tra', goc.tra + 1); assert.match(await xem(), /KHÔNG KHỚP: [\s\S]*Mã trò trên máy chủ đã đổi/); dat('tra', goc.tra);
  dat('cb', JSON.stringify(cu)); let chu = await xem(); assert.match(chu, /không ghi mức trả lúc mở ván/); assert.doesNotMatch(chu, KHOPL);
  // Doi mot so trong day: luat chay theo day gia nhung khong duoc bao khop
  const rut = structuredClone(cb.rut); rut[0][1] = (rut[0][1] + 1) % 6; const kq = rut.map(x => x[1] + 1), s = kq[0] + kq[1] + kq[2], tra = s >= 11 && new Set(kq).size > 1 ? 200 : 0;
  dat('cb', JSON.stringify({ ...cb, rut })); dat('kq', JSON.stringify(kq)); dat('tra', tra); chu = await xem(); assert.match(chu, /1 số KHÔNG khớp/); assert.match(chu, /không có giá trị/); assert.doesNotMatch(chu, KHOPL);
  app.q('DELETE FROM choi_van').run();
  let r = await choi('lieng', { viec: 'mo', muc: 100 }); r = await choi('lieng', { viec: 'up', van: r.kq.live.van, buoc: r.kq.live.buoc }); assert.ok(r.kq.live.done);
  chu = await xem(); assert.match(chu, /Chưa tính lại được trò này/); assert.doesNotMatch(chu, KHOPL);
  for (const tro of ['tienlen', 'demla', 'samloc', 'phom', 'lieng', 'luoi', 'mientay', 'khong-co', 'toString']) assert.equal(tinhLai({ ...bl(r.kq.live.van), tro }).tt, 'chua');
  assert.deepEqual([...Object.keys(BUOC), 'dieu', 'tienlen', 'demla', 'samloc', 'phom', 'lieng'].sort(), Object.keys(NHIEU).sort(), 'tro moi thi them vao bai thu');
});

test('Casino Live: tinh lai tung ban theo muc luc mo van; chip le lam tron ngoai day so thi noi ro khoang; sua thi lo', () => {
  const V = require('../live.js'), { PHIEN } = require('../tinhlai.js'); let le = 0;
  const cua = { longho: { d: 105, h: 11 }, longhoni: { d: 105, h: 11 }, baccarat: { p: 105, b: 33, t: 11 }, roulette: { red: 105, n5: 11 }, sicbo: { tai: 105, s1: 11 }, xocdia: { chan: 105, do3: 11 } };
  for (const ban of Object.keys(V.LUAT)) for (const tile of [undefined, 90]) for (const hu of [null, { n: 10, x: 2 }]) for (let i = 0; i < 12; i++) {
    const hat = `${ban}-${tile}-${!hu}-${i}`, rut = [], so = n => { const v = soThu(hat, 'h', rut.length, n); rut.push([n, v]); return v; }, dat = Object.values(cua[ban]).reduce((a, b) => a + b);
    V.xepLaiShoe(); const kq = V.LUAT[ban].rut(so), tra = tile ? V.traTheo(ban, tile, cua[ban], kq) : V.LUAT[ban].tra(cua[ban], kq);
    let h = 0, huThu; if (hu) { so(10); h = so(10) === 0 ? dat * hu.x : 0; huThu = rut.length; so(10); }
    const b = JSON.parse(JSON.stringify({ van: `live:${ban}:1`, tro: ban, live: true, dat, tra: tra + h, hu: h, kq, buoc: [{ cuoc: { cua: cua[ban] } }], congBang: { rut, ap: { tile: tile ?? null, hu, luat: PHIEN }, ...(hu && { huThu }) } })), k = tinhLai(b);
    assert.equal(k.tt, 'khop', `${ban} ${tile}: ${JSON.stringify([k, b])}`); le += k.kieu === 'live'; assert.ok(k.traMax - k.tra <= Object.keys(cua[ban]).length);
    for (const f of [x => { x.tra += 5; }, x => { x.tra -= 5; }, x => { x.hu += 10; x.tra += 10; }, x => { x.kq.la = 1; }, x => { x.congBang.rut.shift(); }, ...(hu ? [x => { delete x.congBang.huThu; }, x => { x.congBang.ap.hu = null; }] : [])]) { const x = structuredClone(b); f(x); assert.equal(tinhLai(x).tt, 'lech', `${ban}: ${f}`); }
  }
  assert.ok(le > 0);
  // Muc rieng cong hu vuot 99%: luot rut van nam trong day nhung cuoc do khong an hu. Van khong trung thi rieng hay chung deu khop
  const rut = [[13, 5], [4, 0], [13, 2], [4, 1], [10, 0]], thu = (rieng, tile, hu) => { V.xepLaiShoe(); let i = 0; const kq = V.LUAT.longho.rut(n => { rut[i][0] = n; return rut[i++][1] % n; }), day = [...rut.slice(0, i), [10, 0]].map(([n, v]) => [n, v % n]);
    const tra = V.traTheo('longho', tile, { d: 100 }, kq); return tinhLai({ van: 'live:longho:1', tro: 'longho', live: true, dat: 100, tra: tra + hu, hu, kq, buoc: [{ cuoc: { cua: { d: 100 } } }], congBang: { rut: day, huThu: day.length, ap: { tile, hu: { n: 10, x: 1 }, luat: PHIEN, ...(rieng && { rieng }) } } }).tt; };
  assert.equal(thu(true, 99, 0), 'khop'); assert.equal(thu(true, 99, 100), 'lech'); assert.equal(thu(true, 85, 100), 'khop'); assert.equal(thu(true, 85, 0), 'lech');
});

test('may chu dua du tep cho luong tinh lai; phan luat gui di khong co viec cua may chu', async t => {
  const { app, goi } = await mo(t), dau = `http://127.0.0.1:${app.server.address().port}`, tep = JSON.parse(/tep: (\[.*?\])/.exec(GOI.goi)[1]);
  for (const u of ['/dev/tinhlai-tho.js', '/g/en.js', '/vanhanh-dich.js', ...tep.filter(u => !u.startsWith('/api/'))]) { const r = await fetch(dau + u); assert.equal(r.status, 200, u); assert.match(r.headers.get('content-type'), /javascript/); }
  assert.equal((await fetch(dau + '/api/tinhlai?tep=goi')).status, 401); assert.equal((await goi('GET', 'tinhlai?tep=khac')).status, 404); assert.equal((await goi('GET', 'tinhlai?tep=toString')).status, 404);
  const ck = (await fetch(dau + '/api/dev/login', { method: 'POST', headers: { origin: dau, 'content-type': 'application/json' }, body: JSON.stringify({ pid: app.q('SELECT id FROM players').get().id }) })).headers.getSetCookie().at(-1).split(';')[0];
  for (const k of ['goi', 'nen']) assert.equal(await (await fetch(`${dau}/api/tinhlai?tep=${k}`, { headers: { cookie: ck } })).text(), GOI[k]);
  assert.doesNotMatch(GOI.goi, /function taoChoi|function taoLive|INSERT INTO|SELECT /);
});
