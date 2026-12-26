// Mat mang giua van khi da dang nhap (DEV): g/net.js va g/choi.js that, noi vao may chu that. Cat o cac cho:
//   'di': yeu cau chua toi may chu; 've': may chu da lam xong nhung mat cau tra loi; 'treo': im lang, khong bao loi; so: cong trung gian tra ma do
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { taoDev } = require('../dev.js'), { create } = require('../server.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), nghi = ms => new Promise(r => setTimeout(r, ms));

async function mo(t, live) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-nl-')), app = live ? create({ dir, limits: { register: 1000 } }) : taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  const r = await goi('POST', 'register', { name: 'noi_lai', pass: 'mat-khau-thu-1' }), id = r.json.user.id;
  app.q("UPDATE players SET w = json_set(w, '$.chip', 100000) WHERE id = ?").run(id);
  const vi = () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w), van = () => app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ? AND dat > 0').get(id).n;
  return { app, id, ck: r.ck, vi, van, goi: (m, p, b) => goi(m, p, b, r.ck), goiThang: goi, sanh: (ban, o) => sanh(goi, r.ck, live, ban, o) };
}

// mang.hong(p, body): cat kieu nao; mang.gui: cac lenh da toi may chu; bao: cac cau bao hien ra; ve: cac lan ve lai tro
// choi: co nap g/choi.js khong; kho: sessionStorage cua tab; sua(p, json): doi cau tra loi cua may chu
async function sanh(goi, ck, live, ban, { choi = !live, kho, sua } = {}) {
  const L = require('../maychoi.js').nap(), ctx = L('globalThis'), d = L('document'), nghe = {}, ngheW = {}, mang = { hong: null, gui: [], ck }, bao = [], ve = [];
  // Hen gio nhanh gap 100 lan
  ctx.setTimeout = (fn, ms) => { const h = setTimeout(fn, ms / 100); h.unref?.(); return h; }; ctx.clearTimeout = clearTimeout;
  ctx.AbortSignal = { timeout: ms => { const h = new AbortController(); setTimeout(() => h.abort(), ms / 50); return h.signal; } }; ctx.addEventListener = (k, f) => { ngheW[k] = f; };
  ctx.CustomEvent = class { constructor(t, o) { Object.assign(this, { type: t }, o); } };
  ctx.fetch = async (p, o = {}) => {
    const b = o.body && JSON.parse(o.body), k = mang.hong?.(p, b);
    if (k === 'di' || o.signal?.aborted) throw new Error('mat mang');
    if (k === 'treo') return new Promise((_, no) => o.signal?.addEventListener('abort', () => no(new Error('het gio'))));
    if (b) mang.gui.push([p, b]);
    const r = await goi(o.method || 'GET', p.replace(/^\/?api\//, ''), b, mang.ck);
    if (k === 've') throw new Error('mat mang');
    sua?.(p, r.json);
    if (typeof k === 'number') return { ok: false, status: k, json: async () => { throw new Error('trang loi HTML'); } };
    return { ok: r.status === 200, status: r.status, json: async () => r.json };
  };
  d.documentElement = { dataset: { api: '', ban } }; const canh = []; ctx.MutationObserver = class { constructor(f) { canh.push(f); } observe() {} }; ctx.location = { lan: 0, reload() { this.lan++; } }; d.addEventListener = (k, f) => { nghe[k] = f; }; d.dispatchEvent = d.removeEventListener = () => {}; d.head = d.body;
  const hop = { open: false, lop: '', classList: { contains: x => hop.lop === x, add() {}, remove() {}, toggle() {} }, querySelectorAll: () => [], append() {}, close() { hop.open = false; hop.dong = (hop.dong || 0) + 1; } };
  let the; d.createElement = () => the = ({ dataset: {}, style: {}, setAttribute() {}, append() {}, querySelector() { return this.nut ??= {}; }, set textContent(x) { bao.push(x); } });
  ctx.hopThu = hop; ctx.veThu = (tro, chu) => ve.push([tro, chu]);
  L('var views = { checkin() {} }, leave = () => {}, lobby = () => {}, applyCfg = c => { CFG = c; }; window.onSave = undefined');
  // Hop thoai doc duoc trang thai mo; save() cua maychoi.js la rong nen noi thang vao onSave nhu app.js
  L(doc('g/net.js').replace(/\$\('dlg'\)/g, 'hopThu').replace(/\bsave\(\)/g, 'window.onSave()'));
  if (kho) ctx.sessionStorage = kho; if (choi) L(doc('g/choi.js'));
  await nghe.DOMContentLoaded(); await doi(() => L('choiMayChu.co()'));
  const dat = (tro, cuoc) => { ctx.cuocThu = cuoc; return L(`choiMayChu.dat('${tro}', cuocThu)`); };
  const moTro = tro => { hop.open = true; hop.lop = 'g-' + tro; L(`PLAY['${tro}'] = m => veThu('${tro}', m)`); };
  return { L, mang, bao, ve, hop, dat, moTro, the: () => the, canh, taiLai: () => ctx.location.lan, hoi: () => ngheW.online(), chip: () => L('w.chip'), coMang: () => { mang.hong = null; ngheW.online(); } };
}
const doi = async (f, ten = 'doi qua lau') => { for (let i = 0; i < 400; i++) { if (f()) return; await nghi(10); } assert.fail(ten); };
const MOT = { taixiu: { cua: 'tai', muc: 100 }, baucua: { cua: { bau: 100, cua: 50 } } }, NOI = /^Đã có mạng lại\. /;
// Lenh choi dau tien hong theo kieu, roi mat han
const mat = (kieu, duong = '/choi') => { let da = 0; return p => p.endsWith(duong) && !da ? (da = 1, kieu) : 'di'; };

test('tro mot lenh: mat mang han roi co lai, chip khop, bao dung ket qua van da tinh, khong tru hai lan', async t => {
  const s = await mo(t), n = await s.sanh(); let van = 0;
  for (const [tro, cuoc] of Object.entries(MOT)) for (const kieu of ['di', 've', 'treo', 502]) {
    const ten = `${tro} ${kieu}`, truoc = s.vi().chip, tinh = kieu === 've' || kieu === 502; n.moTro(tro); n.bao.length = 0;
    n.mang.hong = mat(kieu); const r = await n.dat(tro, cuoc); assert.equal(r.ok, false, ten); assert.ok(r.error, ten);
    van += tinh; assert.equal(s.van(), van, ten); assert.ok(n.bao.includes('Mất kết nối, đang thử lại…'), ten);
    assert.equal((await n.dat(tro, cuoc)).ok, false); assert.equal(s.van(), van, 'chua co mang ma da dat van moi');
    n.bao.length = 0; n.coMang(); await doi(() => n.bao.some(x => NOI.test(x)), ten);
    assert.equal(n.chip(), s.vi().chip, ten); assert.equal(s.van(), van, ten);
    assert.equal(n.bao.at(-1), tinh ? `Đã có mạng lại. Ván vừa rồi đã được tính. ${n.L(`outcome(${s.vi().chip - truoc})`)}.` : 'Đã có mạng lại. Máy chủ chưa nhận lệnh vừa rồi.', ten);
    assert.equal(n.hop.dong, undefined, 'khong dong tro dang mo');
    const r3 = await n.dat(tro, cuoc); assert.equal(r3.ok, true, `${ten}: ${r3.error}`); van++; assert.equal(s.van(), van); assert.equal(n.chip(), s.vi().chip);
  }
  assert.deepEqual(JSON.parse(n.L('JSON.stringify([w.log, w.so, w.played])')), [s.vi().log, s.vi().so, s.vi().played]);
});

test('mat cau tra loi thoang qua: gui lai cung ma, nhan dung ket qua, chi tinh mot van', async t => {
  const s = await mo(t), n = await s.sanh(); let k = 0;
  n.mang.hong = p => p.endsWith('/choi') && k++ < 2 ? 've' : null;
  const r = await n.dat('taixiu', MOT.taixiu); assert.equal(r.ok, true); assert.equal(r.lap, true); assert.equal(s.van(), 1); assert.equal(n.chip(), s.vi().chip);
  const ma = n.mang.gui.filter(([p]) => p.endsWith('/choi')).map(([, b]) => b.ma); assert.equal(ma.length, 3); assert.equal(new Set(ma).size, 1);
});

test('vua co mang da bam: van truoc da tinh thi bao ket qua chu khong dat them; chua tinh thi dat luon', async t => {
  const s = await mo(t), n = await s.sanh(); n.moTro('taixiu');
  n.L('var hen0 = setTimeout; setTimeout = (f, ms) => /queue\\(sync\\)/.test(f) ? 0 : hen0(f, ms)'); // tat tu hoi lai, de lan bam toi truoc
  n.mang.hong = mat('ve'); await n.dat('taixiu', MOT.taixiu); assert.equal(s.van(), 1); n.mang.hong = null;
  let r = await n.dat('taixiu', MOT.taixiu); assert.equal(r.ok, false); assert.match(r.error, /^Đã có mạng lại\. Ván vừa rồi đã được tính\. /); assert.equal(s.van(), 1); assert.equal(n.chip(), s.vi().chip);
  assert.equal((await n.dat('taixiu', MOT.taixiu)).ok, true); assert.equal(s.van(), 2);
  n.mang.hong = mat('di'); await n.dat('taixiu', MOT.taixiu); n.mang.hong = null;
  r = await n.dat('taixiu', MOT.taixiu); assert.equal(r.ok, true, r.error); assert.equal(s.van(), 3);
});

test('tro nhieu buoc: mat mang luc mo va luc di, co mang thi ve lai dung van may chu dang giu', async t => {
  const s = await mo(t), n = await s.sanh();
  const DI = { xidach: [{}, 'rut'], leothap: [{ lv: 'de' }, 'chon', { o: 0 }], lieng: [{}, 'theo', { muc: 100 }], pokerdoi: [{}, 'doi', { giu: [1, 1, 1, 1, 1] }] };
  const lam = async (tro, cuoc) => {
    n.ve.length = 0; n.mang.hong = mat('ve');
    assert.equal((await n.dat(tro, cuoc)).ok, false, tro); n.coMang(); await doi(() => n.ve.length, `${tro}: khong ve lai`);
    assert.equal(n.ve.length, 1); assert.equal(n.ve[0][0], tro); assert.match(n.ve[0][1], NOI);
    assert.equal(n.chip(), s.vi().chip, tro); assert.deepEqual(JSON.parse(n.L(`JSON.stringify(w.live.${tro})`)), s.vi().live[tro]); return s.vi().live[tro];
  };
  for (const [tro, [them, viec, di]] of Object.entries(DI)) {
    n.moTro(tro); let v, chip;
    do { chip = s.vi().chip; v = await lam(tro, { viec: 'mo', muc: 100, ...them }); } while (v.done);
    assert.equal(s.vi().chip, chip - 100, `${tro}: chi tru mot lan`);
    const buoc = v.buoc; v = await lam(tro, { viec, van: v.van, buoc, ...di }); assert.equal(v.buoc, buoc + 1, tro);
    if (!v.done) { const r = await n.dat(tro, { viec, van: v.van, buoc, ...di }); assert.equal(r.kq.lai, 1, 'bam lai nuoc cu thi khong di them'); assert.equal(s.vi().live[tro].buoc, buoc + 1); }
    assert.equal(s.vi().chip, 100000 + s.app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
  }
  // Tai lai trang giua van: vao lai dung van dang do
  let r; do r = await n.dat('leothap', { viec: 'mo', muc: 100, lv: 'de' }); while (r.kq.live.done);
  const m = await s.sanh(); assert.equal(m.L('w.live.leothap.van'), r.kq.live.van); assert.equal(m.chip(), s.vi().chip);
});

test('ban ca: mat mang han thi nha giu cho, co mang tu nap dung vi, khong dong tro', async t => {
  const s = await mo(t), n = await s.sanh();
  n.L("var rand = (a, b) => a + Math.random() * (b - a), luThumb = () => '', luSize = () => {}; PLAY.luoi(); luRun(false); lu.loai = luLoai(); lu.W = 800; lu.H = 500; lu.s = 1; var luCatch = f => { f.dead = 1; }, ban = () => { luShoot(100); luHit(100, lu.loai[0], undefined, { sp: lu.loai[0], x: 50, y: 50, dead: 0 }); }");
  n.hop.open = true; n.hop.lop = 'g-luoi';
  for (const kieu of ['di', 've']) {
    const v = s.van(), chip = s.vi().chip; n.bao.length = 0;
    n.mang.hong = mat(kieu); n.L('ban()'); assert.equal(n.L('luChip()'), chip - 100);
    await doi(() => n.L('luChip() === w.chip'), 'chip giu cho khong duoc nha'); assert.equal(s.van(), v + (kieu === 've'));
    n.coMang(); await doi(() => n.bao.some(x => NOI.test(x))); assert.equal(n.chip(), s.vi().chip, kieu); assert.equal(n.hop.dong, undefined);
    n.L('ban()'); await doi(() => s.van() === v + (kieu === 've') + 1 && n.chip() === s.vi().chip);
  }
  assert.equal(s.vi().chip, 100000 + s.app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
});

test('Casino Live: mang chip vao ban mat cau tra loi thi khong nap hai lan; lenh dat gui lai cung ma khong tru them', async t => {
  const s = await mo(t), n = await s.sanh(), nap = so => n.L(`taiKhoan.chuyen('live/nap', { so: ${so} })`), ban = () => s.app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(s.id)?.chip ?? 0;
  n.hop.open = true; n.hop.lop = 'g-live'; n.mang.hong = mat('ve', '/nap');
  assert.equal((await nap(1000)).ok, false); assert.equal(ban(), 1000); assert.equal((await nap(1000)).ok, false); assert.equal(ban(), 1000);
  n.coMang(); await doi(() => n.chip() === 99000, 'vi khong tu cap nhat'); assert.equal(s.vi().chip, 99000); assert.equal(n.hop.dong, undefined, 'khong dong ban');
  const r = await nap(500); assert.equal(r.ok, true, r.error); assert.equal(ban(), 1500); assert.equal(n.chip(), 98500);
  const b = s.app.casino.ban.longho, ngoi = http.get({ host: '127.0.0.1', port: s.app.server.address().port, path: '/api/live/nghe?ban=longho', headers: { cookie: s.ck }, agent: false }, x => x.resume()); ngoi.on('error', () => {}); t.after(() => ngoi.destroy());
  await doi(() => b.pha === 'dat', 'ban khong mo van');
  const lenh = { uid: s.id, ban: b.id, van: b.van, ma: 'lenh-thu-0001', cua: { d: 1000 } }; // Rong Ho: muc toi thieu 1.000 chip moi cua
  for (let i = 0; i < 3; i++) { const x = await s.goi('POST', 'live/dat', lenh); assert.equal(x.status, 200, JSON.stringify(x.json)); }
  assert.equal(ban(), 500);
});

test('lan luu mat cau tra loi: khong coi la noi khac sua, khong dong tro; noi khac sua that thi van nap ban moi', async t => {
  const s = await mo(t), n = await s.sanh(), hong = () => n.bao.filter(x => x.startsWith('Mất kết nối máy chủ')).length; n.moTro('taixiu');
  n.mang.hong = p => p.endsWith('/save') ? 've' : null; n.L('w.fav = ["taixiu"]; window.onSave()'); await doi(() => s.vi().fav.length && hong());
  n.L('w.fav = ["taixiu", "baucua"]; window.onSave()'); n.mang.hong = null; await doi(() => s.vi().fav.length === 2);
  assert.equal(n.hop.dong, undefined); assert.ok(!n.bao.some(x => x.includes('nơi khác'))); assert.equal((await n.dat('taixiu', MOT.taixiu)).ok, true);
  const k = hong(); n.mang.hong = p => p.endsWith('/save') ? 'di' : null; n.L('w.fav = []; window.onSave()'); await doi(() => hong() > k);
  s.app.q("UPDATE players SET ver = ver + 1, w = json_set(w, '$.chip', 777) WHERE id = ?").run(s.id); n.mang.hong = null;
  await doi(() => n.bao.some(x => x.includes('nơi khác'))); assert.equal(n.chip(), 777);
});

test('lay cam ket hay hoi dieu ma mang im lang: het gio thi van di tiep, nut khong ket, dieu khong chot sai', async t => {
  const s = await mo(t), n = await s.sanh(), co = (ten, p) => Promise.race([p, nghi(3000).then(() => assert.fail(`${ten}: ket`))]);
  n.mang.hong = p => p.includes('congbang/camket') ? 'treo' : null;
  const r = await co('camket', n.dat('taixiu', MOT.taixiu)); assert.equal(r.ok, true, r.error); assert.equal(s.van(), 1); assert.equal(n.mang.gui.at(-1)[1].cuoc.camKet, undefined);
  // Dieu dang bay: het gio thi tha cho, khong gui lenh nao, lan sau hoi lai duoc
  const m = await n.dat('dieu', { viec: 'mo', muc: 100, auto: 0 }); assert.equal(m.ok, true, m.error); n.moTro('dieu'); const gui = n.mang.gui.length, chip = s.vi().chip; let hoi = 0;
  n.L("w.live.dieu = { may: true, van: 'van-thu', bet: 100 }; var dhThu = 1e6; performance = { now: () => dhThu }");
  n.mang.hong = p => p === 'api/choi/dieu' ? (hoi++, 'treo') : null; await co('dvHoi', n.L('dvHoi(w.live.dieu)')); assert.equal(hoi, 1); assert.equal(n.mang.gui.length, gui, 'khong chot khi chua biet'); assert.equal(s.vi().chip, chip);
  n.L('dhThu += 5000'); await co('dvHoi', n.L('dvHoi(w.live.dieu)')); assert.equal(hoi, 2, 'tu hoi lai duoc'); assert.equal(n.mang.gui.length, gui);
  // Casino Live: cam ket im lang thi lenh dat van toi may chu, truoc khi chinh lenh dat het gio
  const g0 = n.mang.gui.length; n.mang.hong = p => p.includes('congbang/live') ? 'treo' : null;
  await co('live', n.L("window.fetch('/api/live/dat', { method: 'POST', signal: AbortSignal.timeout(10000), body: JSON.stringify({ uid: 1, ban: 'longho', van: 1, ma: 'lenh-thu-0009', cua: { d: 1000 } }) })"));
  assert.deepEqual(n.mang.gui.slice(g0).map(([p, b]) => [p, b.camKet]), [['/api/live/dat', undefined]]);
});

// Tai khoan B dang nhap o tab khac cua cung trinh duyet (chung cookie). lech: so phien ban cua B hon A bao nhieu
async function them(s, lech) {
  const r = await s.goiThang('POST', 'register', { name: 'nguoi_b', pass: 'mat-khau-thu-2' }), b = r.json.user.id;
  s.app.q("UPDATE players SET ver = (SELECT ver FROM players WHERE id = ?) + ?, w = json_set(w, '$.chip', 5000, '$.free', 500) WHERE id = ?").run(s.id, lech, b);
  const vi = () => { const p = s.app.q('SELECT w, ver FROM players WHERE id = ?').get(b), w = JSON.parse(p.w); return [w.chip, w.free, w.day, p.ver, s.app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ?').get(b).n]; };
  return { ck: r.ck, id: b, vi };
}
const tatHoi = n => n.L('var hen0 = setTimeout; setTimeout = (f, ms) => /queue\\(sync\\)/.test(f) ? 0 : hen0(f, ms)');
const het = (ten, p) => Promise.race([p, nghi(3000).then(() => assert.fail(`${ten}: treo mai`))]);

test('doi tai khoan o tab khac luc dang treo: lenh bam bang nguoi cu khong tinh vao vi nguoi moi, ke ca khi trung so phien ban', async t => {
  const LENH = { dat: n => n.dat('taixiu', MOT.taixiu), nap: n => n.L("taiKhoan.chuyen('live/nap', { so: 100 })"), quay: n => n.L('quayMayChu()'), doi: n => n.L("doiThuong.doi('x')"),
    diemdanh: async n => { n.L('var nutThu = document.getElementById("act"); nutThu.disabled = false; views.checkin()'); await n.L('nutThu.onclick()'); } };
  for (const lech of [0, 3]) {
    const s = await mo(t), b = await them(s, lech);
    for (const [ten, lam] of Object.entries(LENH)) {
      const n = await s.sanh(); tatHoi(n); n.moTro('taixiu');
      n.mang.hong = mat('di'); await n.dat('taixiu', MOT.taixiu); n.mang.hong = null; n.mang.ck = b.ck; n.bao.length = 0;
      const truoc = b.vi(), r = await het(ten, lam(n)); assert.deepEqual(b.vi(), truoc, `${ten}, lech ${lech}: vi nguoi B bi dung toi`);
      assert.ok([r?.error, ...n.bao].includes('Bạn vừa đổi tài khoản ở tab khác.') || r === -1, `${ten}: ${JSON.stringify([r, n.bao])}`);
      assert.equal(n.L('taiKhoan.nguoi().id'), b.id); assert.equal(n.chip(), 5000);
    }
  }
});

test('trung so phien ban khi doi tai khoan, khong co lenh treo: dong bo xong, hang doi khong tu cho chinh no', async t => {
  const s = await mo(t), b = await them(s, 0), n = await s.sanh(); n.mang.ck = b.ck; n.coMang();
  const r = await het('dat', n.dat('taixiu', MOT.taixiu)); assert.equal(r.ok, false); assert.equal(n.L('taiKhoan.nguoi().id'), b.id); assert.equal(b.vi()[4], 0);
  assert.equal((await het('dat lai', n.dat('taixiu', MOT.taixiu))).ok, true); assert.equal(b.vi()[4], 1);
});

test('LIVE: choi tiep luc mat mang roi vi bi doi thi dong tro va noi ro, khong thay vi duoi tro dang mo', async t => {
  const s = await mo(t, true), n = await s.sanh(), nap = () => n.L("taiKhoan.chuyen('live/nap', { so: 100 })"); assert.equal(n.L('quayMayChu()'), undefined, 'LIVE khong khoa vi');
  // Con van do trinh duyet tinh
  n.mang.hong = mat('ve', '/nap'); await nap(); n.moTro('xidach'); n.L('w.live.xidach = { bet: 100, done: false }; w.chip -= 100; window.onSave()');
  n.bao.length = 0; n.coMang(); await doi(() => n.hop.dong); assert.ok(n.bao.includes('Tiến độ vừa được cập nhật ở nơi khác. Đã nạp bản mới nhất.')); assert.equal(n.ve.length, 0); assert.equal(n.chip(), s.vi().chip); assert.equal(n.chip(), 99900);
  // Khong choi gi them thi van nap tai cho
  n.hop.dong = undefined; n.mang.hong = mat('ve', '/nap'); await nap(); n.hop.open = true; n.hop.lop = 'g-live'; n.coMang(); await doi(() => n.chip() === 99800); assert.equal(n.hop.dong, undefined);
});

test('hoi lai ma van ma bi 429 hay bi tu choi kieu khac: khong noi "chua nhan", hoi toi khi biet ket qua', async t => {
  const s = await mo(t), n = await s.sanh(), KQ = /^Đã có mạng lại\. Ván vừa rồi đã được tính\. /; n.moTro('taixiu');
  n.mang.hong = mat('ve'); await n.dat('taixiu', MOT.taixiu); n.bao.length = 0; let k = 0; n.mang.hong = p => p.endsWith('/choi') && ++k < 4 ? 429 : null;
  await doi(() => n.bao.some(x => NOI.test(x))); assert.equal(k, 4); assert.deepEqual(n.bao.filter(x => NOI.test(x)).map(x => KQ.test(x)), [true]); assert.equal(n.chip(), s.vi().chip);
  // 429 ngay o lan thu lai cua lenh dat
  k = 0; n.mang.hong = p => p.endsWith('/choi') ? k++ ? 429 : 've' : null; const r = await n.dat('taixiu', MOT.taixiu); assert.equal(r.ok, false); assert.match(r.error, /^Mất kết nối\. /); assert.equal(s.van(), 2);
  n.bao.length = 0; n.coMang(); await doi(() => n.bao.some(x => NOI.test(x))); assert.match(n.bao.at(-1), KQ); assert.equal(n.chip(), s.vi().chip); assert.equal(n.hop.dong, undefined);
  // Bi tu choi mai (tro vua tam dong): khong khoa nguoi choi lai, nap vi dung, khong doan
  n.mang.hong = mat('ve'); await n.dat('taixiu', MOT.taixiu); n.bao.length = 0; n.mang.hong = p => p.endsWith('/choi') ? 403 : null;
  await doi(() => n.bao.some(x => NOI.test(x))); assert.equal(n.bao.at(-1), 'Đã có mạng lại. Số chip đã khớp với máy chủ.'); assert.equal(n.chip(), s.vi().chip); n.mang.hong = null; assert.equal((await n.dat('taixiu', MOT.taixiu)).ok, true);
});

test('hai tab: lenh cua tab nay chua toi nhung tab kia da di tiep thi ve lai ban moi', async t => {
  const s = await mo(t), n = await s.sanh(), k = await s.sanh(); n.moTro('leothap'); let v;
  do v = (await n.dat('leothap', { viec: 'mo', muc: 100, lv: 'de' })).kq.live; while (v.done);
  const di = { viec: 'chon', van: v.van, buoc: v.buoc, o: 0 }; n.mang.hong = mat('di'); await n.dat('leothap', di);
  k.coMang(); await doi(() => k.L('w.live.leothap?.van') === v.van); assert.equal((await k.dat('leothap', di)).ok, true);
  n.ve.length = 0; n.coMang(); await doi(() => n.ve.length, 'khong ve lai'); assert.deepEqual(n.ve, [['leothap', 'Đã có mạng lại. Máy chủ chưa nhận lệnh vừa rồi.']]); assert.equal(n.L('w.live.leothap.buoc'), v.buoc + 1);
});

test('trang bi an dung luc co mang lai, con cai dat chua luu: van noi lai xong va ve lai van dang do', async t => {
  const s = await mo(t), n = await s.sanh(); n.moTro('leothap'); let v;
  do v = (await n.dat('leothap', { viec: 'mo', muc: 100, lv: 'de' })).kq.live; while (v.done);
  n.mang.hong = mat('ve'); await n.dat('leothap', { viec: 'chon', van: v.van, buoc: v.buoc, o: 0 }); n.ve.length = 0;
  n.L('w.fav = ["taixiu"]; window.onSave(); document.hidden = true'); n.coMang(); await doi(() => n.ve.length, 'khong ve lai');
  assert.equal(n.ve.at(-1)[0], 'leothap'); assert.equal(n.chip(), s.vi().chip);
  n.L('document.hidden = false; window.onSave()'); await doi(() => JSON.stringify(s.vi().fav) === '["taixiu"]', 'chua luu'); // luu xong de tab khong con hen gio thu lai
});
test('Cao The: mat cau tra loi thi ve lai the chua cao, khong noi truoc thang thua', async t => {
  const s = await mo(t), n = await s.sanh(); n.moTro('caothe'); n.mang.hong = mat('ve'); assert.equal((await n.dat('caothe', { muc: 100 })).ok, false); assert.equal(s.van(), 1);
  n.bao.length = 0; n.coMang(); await doi(() => n.ve.length, 'khong ve lai the'); assert.deepEqual(n.ve, [['caothe', 'Đã có mạng lại. Ván đang dở vẫn còn, bạn chơi tiếp được.']]); assert.equal(n.L('w.live.caothe.mo'), false); assert.ok(!n.bao.some(x => /Thắng|Thua|Huề/.test(x)));
});

test('Casino Live: gui lai cung ma thi gui dung than lenh lan dau, /toi khong bao oan la khong khop', async t => {
  const s = await mo(t), n = await s.sanh(), T = require('../congbang-tinh.js'), kho = {}; n.L('globalThis').localStorage = { getItem: k => kho[k] ?? null, setItem: (k, v) => { kho[k] = v; } };
  const luu = () => JSON.parse(kho.ov_camket ?? '{}'), gui = (ma, van = 7) => n.L(`window.fetch('/api/live/dat', { method: 'POST', signal: AbortSignal.timeout(10000), body: JSON.stringify({ uid: 1, ban: 'longho', van: ${van}, ma: '${ma}', cua: { d: 1000 } }) })`);
  let hoi = 0;
  n.mang.hong = p => p.includes('congbang/live') ? (hoi++, hoi === 1 ? 'treo' : null) : null;
  // Lan 1: hoi cam ket treo, lenh toi noi khong kem cam ket. Lan 2 cung ma: than phai y het, khong ghi cam ket vao may
  const than = () => n.mang.gui.filter(([p]) => p === '/api/live/dat').map(([, b]) => JSON.stringify(b));
  await gui('lenh-lai-0001').catch(() => {}); await gui('lenh-lai-0001').catch(() => {});
  assert.equal(than().length, 2); assert.equal(than()[0], than()[1]); assert.deepEqual(luu(), {}); assert.equal(hoi, 1, 'gui lai thi khong hoi cam ket nua');
  assert.equal(T.doiChieu(luu()['live:longho:7'], { live: true, congBang: { trangThai: 'kiem_duoc', camKet: 'x', hatCuaBan: '' } }), 'khong_luu');
  await gui('lenh-moi-0002').catch(() => {}); assert.equal(hoi, 2, 'lenh khac van hoi cam ket');
});

for (const live of [false, true]) test(`trang mở từ trước lần cập nhật (${live ? 'LIVE' : 'DEV'}): chỉ báo ở sảnh khi không có ván dở, không tự tải lại, lưu xong mới tải lại`, async t => {
  const s = await mo(t, live), ban = (await s.goi('GET', 'state')).json.ban; assert.match(ban, /^[0-9a-f]{16}$/);
  const cu = await s.sanh(ban); cu.hoi(); await nghi(100); assert.notEqual(cu.the().id, 'banMoi', 'cùng bản thì không báo');
  const n = await s.sanh('ban-cu'); await doi(() => n.the().id === 'banMoi'); const b = n.the(); assert.equal(b.hidden, false);
  n.hop.open = true; n.canh.forEach(f => f()); assert.equal(b.hidden, true, 'đang mở trò');
  n.hop.open = false; n.L("w.live.poker = { done: false }"); n.canh.forEach(f => f()); assert.equal(b.hidden, true, 'còn ván dở');
  n.L("w.live.poker = { done: true, mo: false }; window.onSave()"); assert.equal(b.hidden, true, 'thẻ chưa cào');
  n.L("w.live.poker = { done: true }; window.onSave()"); assert.equal(b.hidden, false); assert.equal(n.taiLai(), 0, 'không tự tải lại');
  n.mang.hong = () => 'di'; n.L('w.sound = !w.sound; window.onSave()'); b.nut.onclick(); await doi(() => !b.nut.disabled); assert.equal(n.taiLai(), 0, 'chưa lưu được thì không tải lại');
  n.mang.hong = null; b.nut.onclick(); await doi(() => n.taiLai() === 1); assert.equal(s.vi().sound, n.L('w.sound'));
});

test('tab mở từ trước khi máy chủ giữ chip (có khoaVi, thiếu g/choi.js): tự tải lại đúng một lần, không lặp; tải rồi vẫn thiếu thì chỉ báo ở sảnh', async t => {
  const s = await mo(t), ban = (await s.goi('GET', 'state')).json.ban, m = new Map(), kho = { getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } };
  let bat = false; const sua = (p, j) => { if (!bat) delete j.khoaVi; }, hoiMai = async n => { for (let i = 0; i < 4; i++) { n.hoi(); await nghi(40); } };
  const cu = await s.sanh('ban-cu', { choi: false, kho, sua }); await hoiMai(cu); assert.equal(cu.taiLai(), 0, 'chưa khóa ví thì để yên'); assert.equal(m.size, 0);
  cu.moTro('taixiu'); bat = true; cu.hoi(); await doi(() => cu.taiLai() === 1, 'không tải lại'); await hoiMai(cu); assert.equal(cu.taiLai(), 1, 'tải lại nhiều lần');
  // Tai lai roi ma g/choi.js van hong
  const hong = await s.sanh(ban, { choi: false, kho, sua }); await hoiMai(hong); assert.equal(hong.taiLai(), 0, 'lặp vô hạn'); assert.equal(hong.the().id, 'banMoi'); assert.equal(hong.the().hidden, false);
  hong.the().nut.onclick(); await doi(() => hong.taiLai() === 1);
  // Tai du tep thi thoi bao, lan sau can thi lai tai duoc
  const du = await s.sanh(ban, { kho, sua }); await hoiMai(du); assert.equal(du.taiLai(), 0); assert.notEqual(du.the().id, 'banMoi'); assert.equal(m.size, 0);
  // Trinh duyet chan sessionStorage: khong nho duoc thi khong tu tai lai
  const nem = () => { throw new Error('bi chan'); };
  for (const k of [{ getItem: nem, setItem: nem, removeItem: nem }, { getItem: () => null, setItem() {}, removeItem() {} }]) { const n = await s.sanh(ban, { choi: false, kho: k, sua }); await hoiMai(n); assert.equal(n.taiLai(), 0); assert.equal(n.the().id, 'banMoi'); }
});

test('bắn cá: chỉ hỏi cam kết lúc mở mẻ, không hỏi lại cho mỗi loạt; mẻ vẫn kiểm được, mẻ sau hỏi cam kết mới', async t => {
  const s = await mo(t), n = await s.sanh(), hoi = []; n.mang.hong = p => { if (p.includes('congbang/camket')) hoi.push(p); return null; };
  const ban = () => { n.L('luVg = "luoi"'); return n.dat('luoi', JSON.parse(n.L('JSON.stringify({ viec: "ban", ti: luLoai().map(luChet), hu: TILE.hu.luoi ? { n: TILE.hu.luoi.n, x: TILE.hu.luoi.x } : null, dan: [[100, luLoai()[0].id, 0]] })'))); };
  const cam = [];
  for (let me = 1; me <= 2; me++) {
    for (let i = 0; i < 4; i++) { const r = await ban(); assert.equal(r.ok, true, r.error); if (!i) cam.push(r.cb.camKet); assert.equal(r.cb.camKet, cam.at(-1)); assert.equal(r.cb.thay, true); assert.equal(hoi.length, me, `mẻ ${me}, loạt ${i}`); }
    const k = await n.dat('luoi', { viec: 'keo' }); assert.equal(k.ok, true, k.error); assert.equal(k.cb.thay, true); assert.equal(k.cb.camKet, cam.at(-1)); assert.equal(hoi.length, me, 'kéo lưới không hỏi');
  }
  assert.notEqual(cam[0], cam[1]); assert.equal(n.chip(), s.vi().chip);
  await n.dat('taixiu', MOT.taixiu); await n.dat('taixiu', MOT.taixiu); assert.equal(hoi.length, 4, 'trò khác vẫn hỏi mỗi ván');
});
