// Mat mang giua van khi da dang nhap (DEV): g/net.js va dev/choi.js that, noi vao may chu that. Cat o cac cho:
//   'di': yeu cau chua toi may chu; 've': may chu da lam xong nhung mat cau tra loi; 'treo': im lang, khong bao loi; so: cong trung gian tra ma do
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { taoDev } = require('../dev.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), nghi = ms => new Promise(r => setTimeout(r, ms));

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-nl-')), app = taoDev({ dir, limits: { register: 1000 } });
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
  return { app, id, ck: r.ck, vi, van, goi: (m, p, b) => goi(m, p, b, r.ck), sanh: () => sanh(goi, r.ck) };
}

// mang.hong(p, body): cat kieu nao; mang.gui: cac lenh da toi may chu; bao: cac cau bao hien ra; ve: cac lan ve lai tro
async function sanh(goi, ck) {
  const L = require('../maychoi.js').nap(), ctx = L('globalThis'), d = L('document'), nghe = {}, ngheW = {}, mang = { hong: null, gui: [] }, bao = [], ve = [];
  // Hen gio nhanh gap 100 lan
  ctx.setTimeout = (fn, ms) => { const h = setTimeout(fn, ms / 100); h.unref?.(); return h; }; ctx.clearTimeout = clearTimeout;
  ctx.AbortSignal = { timeout: ms => { const h = new AbortController(); setTimeout(() => h.abort(), ms / 50); return h.signal; } }; ctx.addEventListener = (k, f) => { ngheW[k] = f; };
  ctx.CustomEvent = class { constructor(t, o) { Object.assign(this, { type: t }, o); } };
  ctx.fetch = async (p, o = {}) => {
    const b = o.body && JSON.parse(o.body), k = mang.hong?.(p, b);
    if (k === 'di') throw new Error('mat mang');
    if (k === 'treo') return new Promise((_, no) => o.signal.addEventListener('abort', () => no(new Error('het gio'))));
    if (b) mang.gui.push([p, b]);
    const r = await goi(o.method || 'GET', p.replace(/^\/?api\//, ''), b, ck);
    if (k === 've') throw new Error('mat mang');
    if (typeof k === 'number') return { ok: false, status: k, json: async () => { throw new Error('trang loi HTML'); } };
    return { ok: r.status === 200, status: r.status, json: async () => r.json };
  };
  d.documentElement = { dataset: { api: '' } }; d.addEventListener = (k, f) => { nghe[k] = f; }; d.dispatchEvent = d.removeEventListener = () => {}; d.head = d.body;
  const hop = { open: false, lop: '', classList: { contains: x => hop.lop === x, add() {}, remove() {}, toggle() {} }, querySelectorAll: () => [], append() {}, close() { hop.open = false; hop.dong = (hop.dong || 0) + 1; } };
  d.createElement = () => ({ style: {}, setAttribute() {}, append() {}, set textContent(x) { bao.push(x); } });
  ctx.hopThu = hop; ctx.veThu = (tro, chu) => ve.push([tro, chu]);
  L('var views = {}, leave = () => {}, lobby = () => {}, applyCfg = c => { CFG = c; }; window.onSave = undefined');
  // Hop thoai doc duoc trang thai mo; save() cua maychoi.js la rong nen noi thang vao onSave nhu app.js
  L(doc('g/net.js').replace(/\$\('dlg'\)/g, 'hopThu').replace(/\bsave\(\)/g, 'window.onSave()'));
  L(doc('dev/choi.js'));
  await nghe.DOMContentLoaded(); await doi(() => L('choiMayChu.co()'));
  const dat = (tro, cuoc) => { ctx.cuocThu = cuoc; return L(`choiMayChu.dat('${tro}', cuocThu)`); };
  const moTro = tro => { hop.open = true; hop.lop = 'g-' + tro; L(`PLAY['${tro}'] = m => veThu('${tro}', m)`); };
  return { L, mang, bao, ve, hop, dat, moTro, chip: () => L('w.chip'), coMang: () => { mang.hong = null; ngheW.online(); } };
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
    assert.equal(n.bao.at(-1), tinh ? `Đã có mạng lại. Ván vừa rồi đã được tính. ${n.L(`outcome(${s.vi().chip - truoc})`)}.` : 'Đã có mạng lại. Lệnh vừa rồi chưa được tính, chip không bị trừ.', ten);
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
  const lenh = { uid: s.id, ban: b.id, van: b.van, ma: 'lenh-thu-0001', cua: { d: 100 } };
  for (let i = 0; i < 3; i++) { const x = await s.goi('POST', 'live/dat', lenh); assert.equal(x.status, 200, JSON.stringify(x.json)); }
  assert.equal(ban(), 1400);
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
