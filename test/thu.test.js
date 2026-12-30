// "Thu ket qua" cua ban DEV tinh (dev/thu.js): chay ma that trong vm voi DOM gia, ep tung muc ket qua roi bam nut nhu nguoi choi.
// Cuoi tep: chung minh ban LIVE va server.js chay LIVE khong nap, khong phuc vu va khong goi duoc.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm'), http = require('node:http');
const { webcrypto } = require('node:crypto');
const ROOT = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// Sanh DEV dong goi tinh: index.html + khongmaychu, kichban, thu, sanh
function sanh() {
  const els = {}, nut = {}, kho = new Map([['omegavi_tuoi', 'du']]), nhan = [], loi = [];
  const gia = (o = {}) => new Proxy(Object.assign(() => {}, { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, innerHTML: '', className: '', children: [], elements: {}, isConnected: true, clientWidth: 0, clientHeight: 0 }, o), {
    get: (x, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? undefined : k === 'then' ? undefined : k in x && k !== 'length' && k !== 'name' ? x[k] : k === 'showModal' ? () => { x.open = true; } : k === 'close' ? () => { x.open = false; x.onclose?.(); } : /^on/.test(String(k)) ? undefined : gia(),
    set: (x, k, v) => (x[k] = v, true), apply: () => gia(),
  });
  const $ = id => id === 'side' ? null : els[id] ||= gia({ id, open: false });
  const tim = sel => { const m = /\[data-([\w-]+)\]$/.exec(sel); if (!m) return [];
    return [...($('body').innerHTML + '').matchAll(new RegExp(`data-${m[1]}="([^"]*)"`, 'g'))].map(x => nut[`${m[1]}:${x[1]}`] = gia({ dataset: { [m[1]]: x[1] } })); };
  let hoi;
  const XHR = class {}; XHR.prototype.open = XHR.prototype.setRequestHeader = XHR.prototype.send = () => assert.fail('goi may chu that');
  const ctx = vm.createContext({ console: { ...console, error: (...a) => loi.push(a.join(' ')) }, crypto: webcrypto, structuredClone, performance, Response, Path2D: class { arc() {} }, Event: class {}, CustomEvent: class {}, innerWidth: 800, innerHeight: 600, devicePixelRatio: 1,
    setTimeout: () => 0, clearTimeout() {}, setInterval: (f, ms) => { if (ms === 2000) hoi = f; return 0; }, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener() {},
    localStorage: { getItem: k => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, String(v)), removeItem: k => kho.delete(k) }, XMLHttpRequest: XHR, fetch: async () => assert.fail('goi may chu that'),
    document: { getElementById: $, documentElement: { dataset: {} }, querySelector: () => gia(), querySelectorAll: tim, addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, createElement: () => { const e = gia(); nhan.push(e); return e; }, head: gia(), body: gia(), hidden: false } });
  ctx.window = ctx;
  const html = doc('index.html').replace('</body>', '<script src="dev/khongmaychu.js"></script><script src="dev/kichban.js"></script><script src="dev/thu.js"></script><script src="dev/sanh.js"></script></body>');
  for (const [, f] of html.matchAll(/<script src="([^"]+)"/g)) vm.runInContext(doc(f), ctx, { filename: f });
  const run = c => vm.runInContext(c, ctx);
  run('w.calm = true; w.chip = 1e9; stake = 100;');
  return { run, loi, ctx, hoi: () => hoi(), bam: id => $(id).onclick(), cham: k => { assert.ok(nut[k], 'khong co nut ' + k); nut[k].onclick(); }, chu: () => $('body').innerHTML,
    bang: () => nhan.find(e => e.id === 'devBang'), nhan: () => nhan.find(e => e.id === 'devNhan').innerHTML, json: c => JSON.parse(run(`JSON.stringify((${c}) ?? null)`)) };
}

const dat = (k, ...l) => g => l.forEach(x => g.cham(`${k}:${x}`));
const ban = (...c) => g => { dat('bn', ...c)(g); g.bam('bnGo'); };
const quay = g => g.bam('act'), slot = g => g.run('slSpin()');
const dieu = x => g => { g.bam('dvFly'); g.run(x >= 1000 ? 'w.live.dieu.t0 -= 90000; PLAY.dieu()' : `w.live.dieu.t0 = Date.now() - Math.log(${x}) / DV_K; const n0 = Date.now(); Date.now = () => n0`); if (x < 1000) g.bam('dvTake'); };
const song = n => g => { g.bam('sail'); for (let i = 0; i < n && !g.json('w.live.thuyen.done'); i++) g.bam('next'); if (!g.json('w.live.thuyen.done')) g.bam('take'); };
// Cach choi moi tro cho tung muc
const CHOI = {
  taixiu: g => { g.ctx.DEV_CUA = 'xiu'; g.bam('xiu'); },
  baucua: g => { dat('bc', 'cua', 'tom')(g); g.bam('shake'); },
  xidach: (g, m) => { g.bam('deal'); if (m === 'nho') g.bam('stand'); }, // nha cai xi dach, minh xi bang: xong ngay luc chia
  caothap: (g, m) => { g.bam('start'); g.ctx.DEV_CUA = 'hi'; const n = m === 'hu' ? 12 : m === 'lon' ? 6 : 1; for (let i = 0; i < n; i++) g.bam('hi'); if (m !== 'thua') g.bam('take'); },
  xocdia: (g, m) => { dat('xd', ...m === 'hu' ? ['do4'] : ['do4', 'chan'])(g); g.bam('shake'); },
  baicao: g => g.bam('deal'), vongquay: g => g.bam('vqQuay'), loto: g => g.bam('loDo'), duathu: g => { dat('dt', 'bao', 'ho')(g); g.bam('dtGo'); }, pokerdoi: g => { g.bam('pdChia'); g.bam('pdDoi'); }, tienlen: g => g.bam('tl-deal'), demla: g => g.bam('tl-deal'), samloc: (g, m) => m === 'lon' ? (g => { g.bam('tl-deal'); g.run('smHoi(true); for (const la of [[48, 49, 50], [44, 45, 46], [40, 41, 42], [0]]) { tlAct(0, la); { const v = w.live.samloc; while (!v.done && v.turn) tlKieu.may(v); } }'); })(g) : g.bam('tl-deal'), phom: g => g.bam('pm-deal'), lieng: g => { g.bam('deal'); g.bam('lgTheo'); }, maubinh: g => { g.bam('deal'); g.bam('mbGoi'); g.bam('mbChot'); }, poker: g => g.bam('deal'),
  denlong: slot, trungthu: slot, thantai: quay, khongoc: quay, caoboi: quay, movang: quay, rongbien: quay, xuongkeo: quay, ruong: quay, vuontrai: quay,
  thabi: (g, m) => { if (m !== 'nho') g.cham('lv:gat'); quay(g); },
  dieu: (g, m) => dieu({ thua: 1.01, nho: 2, lon: 9, hu: 1000 }[m])(g),
  hainhip: g => { g.bam('xiu'); g.bam('xiu'); },
  caothe: g => { g.bam('ctMua'); g.bam('ctMoHet'); },
  leothap: (g, m) => { g.bam('ltGo'); for (let i = 0; i < (m === 'thua' ? 1 : 8) && !g.json('w.live.leothap.done'); i++) g.bam('ltO0'); },
  thuyen: (g, m) => song({ thua: 1, nho: 3, lon: 10, hu: 10 }[m])(g),
  khobau: (g, m) => { g.bam('kbGo'); if (m === 'thua') return g.cham('kb:12'); const n = m === 'nho' ? 3 : 22; for (let i = 0; i < n; i++) g.cham('kb:' + (24 - i)); if (!g.json('w.live.khobau.done')) g.run('kbCash()'); },
  sicbo: g => { dat('sb', 'tai', 'any')(g); g.bam('sbshake'); },
  roulette: ban('n8', 'red'), baccarat: ban('p', 't'), longho: ban('d', 'h'),
  keno: g => { g.run('knPicks = [3, 17, 40, 8, 22]; PLAY.keno()'); g.bam('knspin'); },
};
function van(tro, kb, m, lap) {
  const g = sanh();
  g.run(`play('${tro}')`);
  assert.equal(g.run(`DEV_THU.dat('${tro}', '${kb}', ${!!lap})`), true, `${tro}/${kb}`);
  const c0 = g.run('w.chip'); let bet = 0; const goc = g.ctx.pay; g.ctx.pay = n => { const ok = goc(n); if (ok) bet += n; return ok; };
  CHOI[tro](g, m);
  assert.deepEqual(g.loi, [], `${tro}/${kb}`);
  return { g, bet, tra: g.run('w.chip') - c0 + bet };
}

const KHONG_CA = () => sanh().json('Object.keys(DEV_THU.NHOM).filter(k => !LU_VUNG[k])');
test('moi tro deu co muc thua, thang va suyt; muc nao khai thi kich ban co that', () => {
  const g = sanh(), ids = g.json('GAMES.filter(x => x.ready).map(x => x.id)');
  assert.deepEqual(g.json('Object.keys(DEV_THU.NHOM)').sort(), [...ids].sort());
  for (const id of ids) {
    const n = g.json(`DEV_THU.NHOM.${id}`);
    assert.ok(n.thua && n.nho, id + ' thieu thua/thang');
    for (const kb of [...Object.values(n).filter(Boolean), 'suyt']) assert.equal(g.run(`!!DEV_THU.lay('${id}', '${kb}')`), true, `${id}/${kb}`);
  }
});

for (const tro of KHONG_CA()) test(`ep ket qua ${tro}`, () => {
  const n = sanh().json(`DEV_THU.NHOM.${tro}`);
  for (const [m, kb] of Object.entries(n)) {
    if (!kb) continue;
    for (let i = 0; i < 3; i++) {
      const r = van(tro, kb, m), x = r.tra / r.bet, ten = `${tro} ${m}: dat ${r.bet} tra ${r.tra}`;
      if (m === 'thua') assert.ok(x < 1, ten); else assert.ok(x > 1, ten);
      // Cua 1:1 hay mot muc thang: khong doi hoi hon. No hu: tu 10 lan (Thuyen o bien "Gon song" toi da khoang x3,4)
      if (m === 'hu' && !['thuyen', 'sicbo', 'roulette', 'baccarat', 'longho', 'keno', 'thabi'].includes(tro)) assert.ok(x >= 10, ten);
      if (m === 'lon' && ['denlong', 'trungthu', 'caoboi', 'movang', 'rongbien', 'xuongkeo', 'ruong', 'thantai', 'khongoc', 'vuontrai'].includes(tro)) assert.ok(x >= 10, ten);
      assert.ok(r.g.nhan().includes('VÁN SẮP SẴN'), ten);
      assert.equal(r.g.json('DEV_THU.xem().cho').hasOwnProperty(tro), false, ten + ' chi mot lan');
    }
  }
});

test('mat, cua cu the ra dung', () => {
  const thu = (tro, kb, choi, re) => { const g = sanh(); g.run(`play('${tro}')`); assert.equal(g.run(`DEV_THU.dat('${tro}', '${kb}')`), true, tro + kb); choi(g); assert.match(g.chu(), re, `${tro} ${kb}`); assert.deepEqual(g.loi, []); };
  thu('taixiu', 'mat:2,3,6', g => g.bam('tai'), /11 điểm, Tài/);
  thu('sicbo', 'mat:4,4,4', CHOI.sicbo, /bộ ba 4/);
  thu('baucua', 'mat:4,5,0', CHOI.baucua, /Gà, Nai, Bầu/);
  thu('xocdia', 'mat:3', CHOI.xocdia, /3 đỏ 1 trắng/);
  thu('roulette', 'mat:27', ban('red'), /Ra 27 đỏ/);
  thu('baccarat', 'mat:1', ban('p'), /Cái thắng/);
  thu('longho', 'mat:12,11', ban('d'), /Rồng Q, Hổ J: Rồng thắng/);
  thu('longho', 'mat:5,5', ban('d'), /Rồng 5, Hổ 5: Hòa/);
  thu('keno', 'mat:2', CHOI.keno, /Trúng 2\/5 số/);
  thu('poker', 'mat:6', CHOI.poker, /Cù lũ\. /);
  thu('dieu', 'mat:101', g => { g.bam('dvFly'); g.run('w.live.dieu.t0 -= 200; PLAY.dieu()'); }, /Dây đứt ở 1\.00x/);
  thu('thuyen', 'mat:1', CHOI.thuyen && song(1), /lật thuyền/);
  const g = sanh(); assert.equal(g.run("DEV_THU.dat('taixiu', 'mat:7,1,1')"), false); assert.equal(g.run("DEV_THU.dat('tienlen', 'mat:1')"), false);
});

test('lap lai, tra ve ngau nhien, dong bo voi nut Thu ket qua trong tro', async () => {
  const g = sanh(); g.run("play('taixiu')");
  g.run("DEV_THU.dat('taixiu', 'boba', true)"); // nhu trang quan tri dat
  await g.hoi(); assert.match(g.nhan(), /Ván kế \(lặp lại\): Bộ ba 6/);
  for (let i = 0; i < 3; i++) { g.bam('tai'); assert.match(g.chu(), /18 điểm, bộ ba/); }
  g.run("DEV_THU.dat('taixiu', 'xiu4', true)"); // doi sang kich ban khac: khong bi kich ban lap cu de len
  g.bam('xiu'); g.bam('xiu'); assert.match(g.chu(), /4 điểm/); assert.equal(g.json('DEV_THU.xem().cho.taixiu'), 'xiu4');
  g.run("DEV_THU.huy('taixiu')"); await g.hoi(); assert.doesNotMatch(g.nhan(), /Ván kế/);
  assert.deepEqual(g.json('DEV_THU.xem()'), { cho: {}, lap: {} });
  let khac = 0; for (let i = 0; i < 20; i++) { g.bam('xiu'); khac += !/ 4 điểm/.test(g.chu()); } assert.ok(khac > 10);
  // Nut trong tro ghi vao cung kho
  const bam = d => g.bang().onclick({ target: { closest: () => ({ dataset: d }) } });
  bam({ kb: 'tai17' }); assert.equal(g.json('DEV_THU.xem().cho.taixiu'), 'tai17');
  bam({ dev: 'lap' }); assert.equal(g.json('DEV_THU.xem().lap.taixiu'), true);
  bam({ dev: 'lap' }); assert.equal(g.json('DEV_THU.xem().lap.taixiu'), null);
  bam({ dev: 'huy' }); assert.deepEqual(g.json('DEV_THU.xem()'), { cho: {}, lap: {} });
});

test('ban ca: ca nam tro nhan kich ban theo vien', () => {
  for (const tro of ['luoi', 'mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc', 'khongchien', 'thietgiap']) for (const kb of ['batca', 'truot', 'suyt']) assert.equal(sanh().run(`!!DEV_THU.lay('${tro}', '${kb}')`), true, tro + kb);
});

// ===== Chi ban DEV =====
const LIVE_HTML = ['index.html', 'admin.html'];
const nap = f => [...doc(f).matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(m => m[1].replace(/^\//, '')).filter(x => !x.startsWith('http'));
test('goi LIVE va server.js khong nap ma thu ket qua', () => {
  const live = [...new Set(LIVE_HTML.flatMap(nap))];
  assert.ok(live.length > 20); assert.ok(!live.some(f => f.startsWith('dev')));
  for (const f of [...live, 'server.js', 'soi.js', 'live.js', 'quantri.js', 'choi.js', ...LIVE_HTML]) assert.ok(!/DEV_THU|omegavi_thu|qt\/nohu|huGoiY|dev\/thu|DEV_KICHBAN|data-moi="DEV"/.test(doc(f)), f);
  // Goi Live dong tu index.html (docs/dang-do/goi.py); chi buoc goi DEV moi chep tep dev/
  const sh = doc('docs/dang-do/donggoi.sh');
  assert.ok(!/pub\/goi\/dev/.test(sh)); assert.match(sh, /pub\/goidev\/dev\//);
  assert.match(doc('docs/dang-do/goidevqt.sh'), /đây không phải gói DEV/);
});

test('tep lo nap o trang khong phai DEV thi khong lam gi', () => {
  const ctx = vm.createContext({ document: { documentElement: { dataset: {} } }, DEV_KICHBAN: {} }); ctx.window = ctx;
  vm.runInContext(doc('dev/thu.js'), ctx); assert.equal(ctx.DEV_THU, undefined);
});

test('may chu LIVE khong phuc vu tep va khong co duong goi', async t => {
  const { create } = require('../server.js'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-thu-')), app = create({ dir });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const port = app.server.address().port, goi = (method, p) => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: p, agent: false, headers: { origin: `http://127.0.0.1:${port}`, 'content-type': 'application/json' } }, s => { s.resume(); s.on('end', () => ok(s.statusCode)); });
    r.on('error', no); r.end(method === 'POST' ? '{"tro":"taixiu","kb":"boba","lap":true}' : undefined);
  });
  for (const p of ['/dev/thu.js', '/dev/kichban.js', '/dev/sanh.js', '/dev/khongmaychu.js', '/api/dev/cho']) assert.equal(await goi('GET', p), 404, p);
  for (const p of ['/api/dev/next', '/api/dev/lay', '/api/dev/clear', '/api/nohu', '/api/admin/qt/nohu']) assert.equal(await goi('POST', p), 404, p);
});

// ===== Cho no hu: tim tai khoan theo ten hoac ma, cong chip trong du lieu DEV =====
function quanTri() {
  const els = {}, kho = new Map(), nghe = {}, note = [], thay = { pages: {} };
  const phanTu = id => els[id] ||= { id, value: '', innerHTML: '', hidden: true, disabled: false, focus() {}, setAttribute() {}, scrollIntoView() {} };
  const ctx = vm.createContext({ console, URL, Response, structuredClone, DEV_TINH: true, DEV_KICHBAN: {}, GAMES: [{ id: 'taixiu', name: 'Tài Xỉu', ready: true }], pages: thay.pages,
    localStorage: { getItem: k => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, String(v)), removeItem: k => kho.delete(k) },
    num: n => n.toLocaleString('vi-VN'), note: (t, loi) => note.push([t, !!loi]), render: async () => {}, addEventListener: (k, f) => (nghe[k] ||= []).push(f),
    document: { getElementById: id => id === 'side' ? {} : phanTu(id), querySelector: () => null, querySelectorAll: () => [], createElement: () => ({}), head: { append() {} }, documentElement: { dataset: {} }, addEventListener: (k, f) => (nghe['doc-' + k] ||= []).push(f) } });
  ctx.window = ctx;
  vm.runInContext(doc('dev/may.js'), ctx);
  // api cua trang quan tri: di qua fetch gia cua quantri-tinh.js
  vm.runInContext(doc('dev/quantri-tinh.js').replace('const API = {', 'window.API_THU = 0; const API = window.API_THU = {'), ctx);
  ctx.api = async (p, b) => ctx.API_THU[p](b || {}, new URL(p, 'http://x').searchParams);
  vm.runInContext(doc('dev/thu.js'), ctx);
  nghe.DOMContentLoaded.at(-1)();
  const phat = (k, e) => nghe['doc-' + k].forEach(f => f({ preventDefault() {}, ...e }));
  const go = chu => phat('input', { target: Object.assign(phanTu('huTim'), { value: chu }) });
  const bam = (d, id) => phat('click', { target: { closest: s => s === '[data-thu]' ? { dataset: d } : null, id } });
  return { ctx, kho, note, phanTu, go, bam, phim: key => phat('keydown', { key, target: phanTu('huTim') }), json: k => JSON.parse(kho.get(k) ?? 'null') };
}

test('tìm tài khoản theo tên hoặc mã, không phân biệt dấu và hoa thường', () => {
  const g = quanTri(), M = g.ctx.DEV_MAY, m = M.lay(1005), goi = () => g.phanTu('huGoiY').innerHTML;
  assert.equal(M.ma(1), 'K001'); assert.equal(m.ma, 'M005'); assert.equal(new Set(M.ds().map(x => x.ma)).size, 300);
  const khong = m.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  for (const chu of [khong.toUpperCase(), m.name.toLowerCase(), 'm005']) { g.go(chu); assert.match(goi(), /data-id="1005"/, chu); }
  g.go('khach'); assert.match(goi(), /data-id="1"/); assert.doesNotMatch(goi(), /nhanmay/);
  g.go('zzzz'); assert.match(goi(), /Không có tài khoản nào khớp/);
  // Ban phim: mui ten roi Enter
  g.go('m01'); g.phim('ArrowDown'); g.phim('ArrowDown'); g.phim('Enter');
  assert.match(g.phanTu('huChon').innerHTML, /M011/); assert.equal(g.phanTu('huNo').disabled, false); assert.equal(g.phanTu('huGoiY').hidden, true);
  g.go('m01x'); assert.equal(g.phanTu('huNo').disabled, true, 'gõ lại thì bỏ tài khoản đã chọn');
});

test('cho nổ hũ cộng đúng chip vào tài khoản đã chọn, ghi nhật ký [THỬ]', async () => {
  const g = quanTri(), M = g.ctx.DEV_MAY, cho = async (id, so) => { g.bam({ thu: 'chon', id: String(id) }); g.phanTu('huTro').value = 'taixiu'; g.phanTu('thuChip').value = so; g.bam({ thu: 'nohu' }); await new Promise(setImmediate); };
  const c = M.lay(1005).chip;
  await cho(1005, '500000');
  assert.equal(M.lay(1005).chip, c + 500000);
  assert.deepEqual([g.json('omegavi_thu_hu').ten, g.json('omegavi_thu_hu').tro, g.json('omegavi_thu_hu').chip], [`[THỬ] ${M.ten(1005)} (Máy)`, 'taixiu', 500000]);
  assert.match(g.json('omegavi_admin_log')[0].action, /^\[THỬ\]/);
  g.kho.set('omegavi', JSON.stringify({ chip: 2000 }));
  await cho(1, '100000');
  assert.equal(g.json('omegavi').chip, 102000); assert.equal(g.json('omegavi_thu_hu').ten, '[THỬ] Khách');
  for (const so of ['0', '1.5', '-5', '', '2000000000']) { await cho(1, so); assert.equal(g.note.at(-1)[1], true, so); }
  assert.equal(g.json('omegavi').chip, 102000); assert.equal(g.json('omegavi_admin_log').length, 2);
});
