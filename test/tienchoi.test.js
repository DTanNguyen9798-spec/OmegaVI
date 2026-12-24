// Loat van tu dong cua Tha Bi, Mini Poker (loat... trong mini.js) va nut Gap doi cua Sicbo (g/sicbo.js).
// Chay ma that cua trinh duyet voi mot trang gia; phan DEV noi g/net.js, g/choi.js that vao may chu that.
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), vm = require('node:vm'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { webcrypto } = require('node:crypto');
const { taoDev } = require('../dev.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), nghi = ms => new Promise(r => setTimeout(r, ms));
const TEP = [...doc('maychoi.js').match(/const TEP = \[([^\]]*)\]/)[1].matchAll(/'([^']*)'/g)].map(m => m[1]);
const TRO = { thabi: 'act', poker: 'deal' };

function trang(chip = 100000) {
  const S = { lop: '', mo: true, kq: [], nghe: {} }, nut = new Map();
  const rong = (rieng = {}) => new Proxy(function () {}, {
    get: (t, k) => k in rieng ? rieng[k] : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? () => [][Symbol.iterator]() : k === 'classList' ? { add() {}, remove() {}, toggle() {}, contains: c => c === S.lop } : k === 'dataset' || k === 'style' ? {}
      : k === 'querySelectorAll' ? () => [] : k === 'insertAdjacentHTML' ? (cho, h) => { if (/loat-kq/.test(h)) S.kq.push(h.replace(/<[^>]*>/g, '').trim()); } : k in t ? t[k] : rong(),
    set: (t, k, v) => (rieng[k] = v, true), apply: () => rong() });
  const id = k => { if (!nut.has(k)) nut.set(k, k === 'dlg' ? rong({ get open() { return S.mo; } }) : k === 'body' ? rong({ inert: false }) : rong()); return nut.get(k); };
  const ctx = vm.createContext({ console, crypto: webcrypto, structuredClone, performance, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener: (k, f) => { (S.nghe[k] ||= []).push(f); },
    setTimeout: (f, ms) => { const h = setTimeout(f, Math.min(ms || 0, 2)); h.unref?.(); return h; }, clearTimeout, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, CustomEvent: class {}, AbortSignal, location: {} });
  ctx.window = ctx;
  ctx.document = { hidden: false, documentElement: { dataset: { api: '' } }, getElementById: id, querySelector: () => rong(), querySelectorAll: () => [], addEventListener: (k, f) => { (S.nghe[k] ||= []).push(f); }, removeEventListener() {}, dispatchEvent() {}, createElement: () => rong(), body: rong(), head: rong() };
  const L = c => vm.runInContext(c, ctx);
  const NEN = `const $ = document.getElementById, PLAY = {}, fmt = String, views = {}; let onLeave = null, w = { chip: ${chip}, live: {}, log: [], prog: {}, played: 0, calm: true };
    const rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n, rand = (a, b) => a + Math.random() * (b - a), save = () => window.onSave?.(), beep = () => {}, still = () => true;
    function lobby() {} function applyCfg(c) { CFG = c; } function celebrate() {} function reveal() {} function stopReveal() {} const rain = () => {}, dieCube = () => '', bcCube = () => '', cube = () => '';
    function leave() { const f = onLeave; onLeave = null; f?.(); }`;
  for (const f of TEP) vm.runInContext(f ? doc(f) : NEN, ctx, { filename: f || 'nen' });
  // Dem tung van di qua dung duong tru va tra
  L('var soPay = 0, soTra = 0; { const p = pay, s = settle; pay = n => { const r = p(n); if (r) soPay++; return r; }; settle = (...a) => { soTra++; s(...a); }; }');
  const chay = (tro, n = 10, them = '') => { S.lop = 'g-' + tro; S.kq.length = 0; L(`Object.assign(loatChon, { n: ${n}, lo: 0, lon: false }); ${them}; PLAY.${tro}(); $('body').inert = false; loatBatDau('${tro}', '${TRO[tro]}')`); };
  const het = async () => { for (let i = 0; i < 4000; i++) { if (L('loat === null')) return; await nghi(2); } assert.fail('loat khong dung'); };
  return { S, L, ctx, chay, het };
}
// Trang noi vao may chu DEV that. mang.hong(duong, than): 'di' mat lenh, 've' mat cau tra loi
async function trangDev(t, chip = 100000) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-tienchoi-')), app = taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  const r = await goi('POST', 'register', { name: 'tien_choi', pass: 'mat-khau-thu-1' }), id = r.json.user.id;
  app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip, id);
  const m = trang(), mang = { dang: 0, nhieu: 0, lenh: 0 };
  m.ctx.fetch = async (p, o = {}) => {
    const b = o.body && JSON.parse(o.body), choi = p.endsWith('/choi'), k = mang.hong?.(p, b);
    if (k === 'di') throw new Error('mat mang');
    if (choi) { mang.lenh++; mang.nhieu = Math.max(mang.nhieu, ++mang.dang); mang.sau?.(mang.lenh); }
    const x = await goi(o.method || 'GET', p.replace(/^\/?api\//, ''), b, r.ck).finally(() => { if (choi) mang.dang--; });
    if (k === 've') throw new Error('mat mang');
    return { ok: x.status === 200, status: x.status, json: async () => x.json };
  };
  m.S.mo = false; m.L(doc('g/net.js')); m.L(doc('g/choi.js'));
  for (const f of m.S.nghe.DOMContentLoaded) f();
  for (let i = 0; i < 500 && !m.L('choiMayChu.co()'); i++) await nghi(5);
  assert.ok(m.L('choiMayChu.co()')); m.S.mo = true;
  return { ...m, mang, goi, ck: r.ck, id, app, w: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w), so: () => app.q('SELECT COUNT(*) n, COALESCE(SUM(tra - dat), 0) s FROM choi_van').get() };
}

test('LIVE: 10, 25, 50 ván; mỗi ván trừ và trả đúng một lần, lãi lỗ của loạt khớp ví, không tự chạy lại', async () => {
  for (const tro of ['thabi', 'poker']) for (const n of [10, 25, 50]) {
    const m = trang(); m.chay(tro, n); await m.het();
    assert.equal(m.L('soPay'), n); assert.equal(m.L('soTra'), n); assert.equal(m.L('w.played'), n);
    const net = m.L('w.chip') - 100000, chu = net > 0 ? `Thắng ${net} chip` : net < 0 ? `Thua ${-net} chip` : 'Huề vốn';
    assert.deepEqual(m.S.kq, [`Đã dừng: đủ số ván. Đã chơi ${n}/${n} ván. ${chu}.`]);
    await nghi(20); assert.equal(m.L('soPay'), n);
  }
});

test('LIVE: từng ván một, ván trước chưa diễn xong thì chưa trừ chip ván sau', async () => {
  const m = trang(); m.L('var dienThat = loatXong, choXong = []; loatXong = (...a) => { choXong.push(a); }');
  m.chay('poker'); await nghi(30); assert.equal(m.L('soPay'), 1); assert.equal(m.L('loat.pha'), 'dien'); assert.equal(m.L('loat.lai'), 0, 'chưa lộ lãi lỗ lúc đang diễn');
  m.L("loatBatDau('poker', 'deal')"); assert.equal(m.L('soPay'), 1, 'bấm Bắt đầu lần nữa không mở loạt thứ hai');
  m.L('dienThat(...choXong.shift())'); await nghi(30); assert.equal(m.L('soPay'), 2);
});

test('LIVE: dừng khi hết chip, bấm Dừng, đóng cửa sổ, đổi trò, ẩn trang, mất mạng, chưa lưu được, đổi mức', async () => {
  const CA = {
    'không đủ chip': m => m.L('w.chip = 5'),
    'bạn bấm Dừng': m => m.L("loatDung('bạn bấm Dừng')"),
    'trang đang ẩn': m => { m.ctx.document.hidden = true; m.S.nghe.visibilitychange.forEach(f => f()); },
    'mất mạng': m => m.S.nghe.offline.forEach(f => f()),
    'mất kết nối máy chủ': m => { m.ctx.chuaLuu = () => true; },
    'mức đặt vừa đổi': m => m.L('stake = 50'),
  };
  for (const tro of ['thabi', 'poker']) for (const [ly, lam] of Object.entries(CA)) {
    const m = trang(); let lan = 0; m.ctx.sauVan = () => { if (++lan === 3) lam(m); };
    m.L('{ const s = settle; settle = (...a) => { s(...a); sauVan(); }; }'); m.chay(tro, 25); await m.het();
    assert.equal(m.L('soPay'), 3, ly); assert.match(m.S.kq[0], new RegExp(`^Đã dừng: ${ly}\\. Đã chơi 3/25 ván\\.`)); assert.equal(m.S.kq.length, 1);
    // Het ly do dung roi cung khong tu bat lai
    m.ctx.document.hidden = false; m.ctx.chuaLuu = undefined; m.L('w.chip = 1000'); m.S.nghe.visibilitychange.forEach(f => f()); await nghi(20); assert.equal(m.L('soPay'), 3, ly);
  }
  for (const roi of [m => m.L('leave()'), m => { m.S.mo = false; }, m => { m.S.lop = 'g-sicbo'; }]) {
    const m = trang(); let lan = 0; m.ctx.sauVan = () => { if (++lan === 3) roi(m); };
    m.L('{ const s = settle; settle = (...a) => { s(...a); sauVan(); }; }'); m.chay('thabi', 25); await m.het(); await nghi(20);
    assert.equal(m.L('soPay'), 3); assert.equal(m.S.kq.length, 0);
  }
});

test('LIVE: thiếu chip thì không bắt đầu; mức lỗ đã chọn không bị vượt; dừng khi thắng lớn', async () => {
  let m = trang(5); m.chay('poker'); assert.equal(m.L('loat'), null); assert.equal(m.L('soPay'), 0);
  m = trang(); m.chay('poker', 50, 'pkRank = () => -1; loatChon.lo = 10'); await m.het(); // luon thua
  assert.equal(m.L('w.chip'), 100000 - 10 * 10); assert.match(m.S.kq[0], /chạm mức lỗ đã chọn/);
  m = trang(); m.chay('poker', 50, 'pkRank = () => 5; loatChon.lon = true'); await m.het();
  assert.equal(m.L('soPay'), 1); assert.match(m.S.kq[0], /thắng lớn/);
});

test('Mini Poker: lịch sử giữ 10 ván mới nhất; chơi nhanh không đổi kết quả hay chip', async () => {
  const m = trang(); m.chay('poker', 25, 'pkNhanh = true; const g0 = settle; var net = []; settle = (i, b, r) => { net.unshift(r - b); g0(i, b, r); }'); await m.het();
  assert.equal(m.L('pkLs.length'), 10); assert.equal(m.L('JSON.stringify(pkLs.map(x => x[1]))'), m.L('JSON.stringify(net.slice(0, 10))'));
  assert.equal(m.L('w.chip'), 100000 + m.L('net.reduce((a, b) => a + b, 0)'));
});

test('DEV: 10 ván qua máy chủ thật, không chồng lệnh, chip trang, ví và sổ khớp', async t => {
  const m = await trangDev(t); let van = 0;
  for (const tro of ['thabi', 'poker']) {
    m.chay(tro); await m.het(); van += 10;
    assert.match(m.S.kq[0], /đủ số ván\. Đã chơi 10\/10/); assert.equal(m.mang.nhieu, 1); assert.equal(m.mang.lenh, van);
    assert.equal(m.w().chip, m.L('w.chip')); assert.equal(m.w().played, van); assert.equal(m.so().n, van); assert.equal(m.w().chip, 100000 + m.so().s);
    assert.equal(m.L('soPay'), 0, 'trình duyệt không tự trừ');
  }
});

test('DEV: máy chủ từ chối (giới hạn cược ngày, tự khóa) thì dừng ngay, không gửi tiếp', async t => {
  const m = await trangDev(t);
  assert.equal((await m.goi('POST', 'gioihan', { uid: m.id, muc: { moiNgay: 40 } }, m.ck)).status, 200);
  m.chay('thabi'); await m.het(); await nghi(30);
  assert.match(m.S.kq[0], /Đã chơi 4\/10 ván/); assert.equal(m.mang.lenh, 5); assert.equal(m.so().n, 4); assert.equal(m.w().chip, m.L('w.chip'));
  assert.equal((await m.goi('POST', 'gioihan/khoa', { uid: m.id, ngay: 1, dongY: true }, m.ck)).status, 200);
  m.chay('poker'); await m.het(); await nghi(30); assert.match(m.S.kq[0], /Đã chơi 0\/10 ván/); assert.equal(m.mang.lenh, 6); assert.equal(m.so().n, 4);
});

test('DEV: mất mạng giữa loạt thì dừng; ván mất câu trả lời không tính hai lần, có mạng lại không tự chạy', async t => {
  const m = await trangDev(t); m.mang.hong = p => m.mang.lenh >= 3 && /choi$|state/.test(p) ? 've' : null;
  m.chay('poker'); await m.het(); assert.match(m.S.kq[0], /Đã chơi 3\/10 ván/); assert.equal(m.mang.nhieu, 1);
  m.mang.hong = null; const lenh = () => m.so().n; await nghi(300);
  assert.equal(lenh(), 4, 'ván thứ tư máy chủ đã tính đúng một lần'); assert.equal(m.w().chip, 100000 + m.so().s); assert.equal(m.w().chip, m.L('w.chip'));
});

test('DEV: đóng trò hay bấm Dừng lúc lệnh đang bay: ván đó vẫn tính, không có ván sau', async t => {
  const m = await trangDev(t); m.mang.sau = n => { if (n === 2) m.L('leave()'); };
  m.chay('thabi'); await m.het(); await nghi(80); assert.equal(m.so().n, 2); assert.equal(m.w().chip, m.L('w.chip')); assert.equal(m.S.kq.length, 0);
  m.mang.sau = n => { if (n === 4) m.L("loatDung('bạn bấm Dừng')"); };
  m.chay('thabi'); await m.het(); await nghi(80); assert.match(m.S.kq[0], /bạn bấm Dừng\. Đã chơi 2\/10 ván/); assert.equal(m.so().n, 4); assert.equal(m.w().chip, 100000 + m.so().s);
});

test('Sicbo: Gấp đôi chỉ xếp lại cửa, thiếu chip hay quá mức thì giữ nguyên', () => {
  const m = trang(100); m.S.lop = 'g-sicbo'; m.ctx.taoNut = [];
  m.ctx.document.createElement = () => { const e = {}; m.ctx.taoNut.push(e); return e; };
  m.ctx.document.querySelector = s => s === '#body .sbtable' ? { classList: { add() {} }, insertAdjacentHTML() {} } : null;
  m.L('$("sbshake").parentNode = { insertBefore() {} }'); m.L(doc('g/sicbo.js'));
  const nut = () => m.ctx.taoNut.filter(e => e.id === 'sbdoi').at(-1), dat = () => JSON.parse(m.L('JSON.stringify(sbBets)'));
  m.L('sbBets = {}; PLAY.sicbo()'); assert.equal(nut().disabled, true);
  m.L('sbBets = { tai: 10, b6: 15 }; PLAY.sicbo()'); assert.equal(nut().disabled, false); nut().onclick(); assert.deepEqual(dat(), { tai: 20, b6: 30 });
  nut().onclick(); assert.deepEqual(dat(), { tai: 40, b6: 60 }, 'vừa đúng 100 chip'); nut().onclick(); assert.deepEqual(dat(), { tai: 40, b6: 60 }, 'không đủ chip');
  assert.equal(m.L('w.chip'), 100); assert.equal(m.L('soPay'), 0);
  m.L('w.chip = 1e9; sbBets = { tai: 1e7, xiu: 10 }; PLAY.sicbo()'); nut().onclick(); assert.deepEqual(dat(), { tai: 2e7, xiu: 20 });
  nut().onclick(); assert.deepEqual(dat(), { tai: 2e7, xiu: 20 }, 'thêm quá 10 triệu một cửa trong một lần');
});
