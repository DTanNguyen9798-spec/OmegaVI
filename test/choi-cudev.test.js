// choi.js khong co cong cu ep bai (cuDev), cach LIVE se goi (docs/live-may-chu-giu-chip.md). Tep rieng va khong nap dev.js: may 5 cap cua DEV thay cach danh cua may trong choi.js cho ca tien trinh
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create } = require('../server.js'), { LUAT, NHIEU, hopLuat, CA_TRO, theoCa, taoChoi } = require('../choi.js');

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-choi-')), app = create({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  const nguoi = async (name, chip = 1000) => {
    const r = await goi('POST', 'register', { name, pass: 'mat-khau-thu-1' }), id = r.json.user.id;
    app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip, id);
    const o = { id, ck: r.ck, ver: r.json.ver, w: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w) };
    o.dat = (them = {}) => goi('POST', 'choi', { uid: id, ver: o.ver, ma: crypto.randomUUID(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 }, ...them }, r.ck);
    return o;
  };
  return { app, goi, nguoi };
}

// Gan van do may chu giu vao may chu LIVE that, qua HTTP; moi lenh rut so tu hat dat truoc (may.hat)
const EP_LA = { kb: 'thang', sap: { q: [0, 0, 0, 0, 0, 0], kb: 'thang', id: 1, bai: Array.from({ length: 52 }, (_, i) => [2 + i % 13, i >> 2 & 3]) }, bai: Array.from({ length: 52 }, (_, i) => [14 - (i >> 2), i & 3]), q: [0, 0, 0], tay: 1, epSo: 1, cuDev: { sap: 1 }, truoc: 2, cap: 1, dev: { kb: 'thang' }, ep: 1, treo: { back: 1e6 } };
const CA_LIVE = CA_TRO.filter(id => !['khongchien', 'thietgiap'].includes(id)); // hai tro chi co o DEV: test/xeban.test.js
async function khongCuDev(t, them = {}, tao = taoChoi) {
  const m = await mo(t), { app } = m, may = { hat: 1 }; let h = 1;
  const rnd = n => { h = h + 0x6D2B79F5 | 0; let x = Math.imul(h ^ h >>> 15, 1 | h); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return Math.floor(((x ^ x >>> 14) >>> 0) / 2 ** 32 * n); };
  const { routes } = tao({ store: app, Err: class extends Error { constructor(status, msg, x) { super(msg); this.status = status; this.extra = x; } }, player: (max, fn) => ({ role: 'player', max, fn: c => { h = may.hat; return fn(c); } }), skTien() {}, countPlays() {}, rnd,
    mine: c => JSON.parse(c.player.w), putW: (p, w) => { app.q('UPDATE players SET w = ?, ver = ver + 1 WHERE id = ?').run(JSON.stringify(w), p.id); return p.ver + 1; }, publicCfg: () => ({ off: [], promos: [] }), ...them });
  Object.assign(app.routes, routes); return { ...m, may };
}
const CUOC_THU = () => {
  const m = { muc: 100 }, mot = { taixiu: { cua: 'tai', muc: 100 }, baucua: { cua: { bau: 100 } }, xocdia: { cua: { chan: 100 } }, longho: { cua: { d: 100 } }, baccarat: { cua: { p: 100 } }, sicbo: { cua: { tai: 100 } }, roulette: { cua: { red: 100 } }, duathu: { cua: { bao: 100 } }, keno: { muc: 100, so: [1, 2, 3] }, thabi: { muc: 100, lv: hopLuat('Object.keys(TB)[0]') }, loto: { muc: 100, to: [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10], [11, 12, 13, 14, 15]] } };
  const nhieu = { hainhip: { muc: 100, cua: 'tai' }, thuyen: { muc: 100, lv: hopLuat('Object.keys(TV)[0]') }, khobau: { muc: 100, n: hopLuat('KB_TRAPS[0]') }, leothap: { muc: 100, lv: hopLuat('Object.keys(LT)[0]') }, dieu: { muc: 100, auto: 0 } };
  return { mot: Object.fromEntries(Object.keys(LUAT).map(k => [k, mot[k] ?? m])), nhieu: Object.fromEntries(Object.keys(NHIEU).map(k => [k, { viec: 'mo', ...nhieu[k] ?? m }])) };
};
const BUOC_THU = { xidach: { viec: 'rut' }, caothap: { viec: 'cao' }, hainhip: { viec: 'xem' }, thuyen: { viec: 'song' }, khobau: { viec: 'lat', i: 3 }, pokerdoi: { viec: 'doi', giu: [0, 1, 0, 1, 0] }, leothap: { viec: 'chon', o: 1 }, lieng: { viec: 'up', muc: 100 } };

test('khong truyen cuDev: moi tro deu khong ep duoc, gui them kb, sap, bai khong doi gi; tham so dat sai cho cung bi bo qua', async t => {
  const goi = [], bay = ten => (...a) => { goi.push([ten, a[0]]); return null; };
  // Truyen theo kieu cu, ngoai cuDev: khong duoc goi toi
  const { app, nguoi, may } = await khongCuDev(t, { sap: bay('sap'), xong: bay('xong'), epSo: bay('epSo'), tay: { buoc: bay('buoc'), may: bay('may'), sau: bay('sau'), chup: bay('chup') } });
  const a = await nguoi('sach_1', 1e8), b = await nguoi('ep_1', 1e8), { mot, nhieu } = CUOC_THU();
  const gon = r => { const { ver, chip, ...x } = JSON.parse(JSON.stringify(r.json)); delete x.kq?.live?.van; delete x.kq?.live?.t0; delete x.kq?.live?.ms; // t0, ms: gio that luc choi (Dieu), hai lan goi lech nhau vai mili giay
   return x; };
  // Gui cung lenh voi cung day so: a sach, b kem moi thu trong nhu lenh ep, o than lenh va trong cuoc
  const haiBen = async (tro, ca, cb = ca) => { may.hat++; const x = await a.dat({ tro, cuoc: ca }), y = await b.dat({ tro, ...EP_LA, cuoc: { ...EP_LA, ...cb } }); assert.equal(x.status, 200, `${tro} ${x.json.error}`); assert.equal(y.status, 200, `${tro} ${y.json.error}`); assert.equal(x.json.kb, null); assert.equal(y.json.kb, null, tro); return [x, y]; };
  for (const [tro, cuoc] of Object.entries(mot)) for (let i = 0; i < 5; i++) { const [x, y] = await haiBen(tro, cuoc); assert.deepEqual(gon(y), gon(x), tro); }
  for (const [tro, cuoc] of Object.entries(nhieu)) {
    let [x, y] = await haiBen(tro, cuoc); const bai = ['tienlen', 'demla', 'samloc', 'phom'].includes(tro); // cac tro nay may nghi nuoc bang so rieng: chi so bai cua nguoi choi
    if (!bai) assert.deepEqual(gon(y), gon(x), tro);
    else { const chia = p => { const g = JSON.parse(app.q('SELECT g FROM choi_do WHERE pid = ? AND tro = ?').get(p.id, tro).g); return [g.hands[0], g.deal]; }; assert.deepEqual(chia(b), chia(a), tro); }
    if (BUOC_THU[tro] && !x.json.kq.live.done) { const nay = r => ({ ...BUOC_THU[tro], van: r.json.kq.live.van, buoc: r.json.kq.live.buoc }); [x, y] = await haiBen(tro, nay(x), nay(y)); assert.deepEqual(gon(y), gon(x), tro + ' buoc 2'); }
  }
  for (const tro of CA_LIVE) {
    const cuoc = theoCa(tro, {}, () => JSON.parse(hopLuat("luVg = '" + tro + "'; JSON.stringify({ viec: 'ban', ti: luLoai().map(luChet), hu: null, dan: Array.from({ length: 5 }, () => [luSanhDs()[0].muc[0], luLoai()[0].id, 0]) })")));
    for (const c of [cuoc, { viec: 'keo' }]) { const [x, y] = await haiBen(tro, c); assert.deepEqual(gon(y), gon(x), tro); }
  }
  assert.deepEqual(goi, []); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van WHERE kb IS NOT NULL').get().n, 0); assert.ok(app.q('SELECT COUNT(*) n FROM choi_van').get().n > 300);
  for (const p of [a, b]) assert.equal(p.w().devBu, undefined); assert.ok(app.q('SELECT g FROM choi_do').all().every(x => { const g = JSON.parse(x.g); return !g.sap && !g.canThiep && !g.me?.dev; }));
});

test('khong truyen cuDev: van do con ghi kich ban tu truoc cung khong rut theo day so da sap', async t => {
  const { app, nguoi, may } = await khongCuDev(t), a = await nguoi('sach_2', 1e6), b = await nguoi('cu_2', 1e6), ra = [];
  for (const p of [a, b]) {
    may.hat = 7; const r = await p.dat({ tro: 'hainhip', cuoc: { viec: 'mo', muc: 100, cua: 'tai' } }), { van, buoc } = r.json.kq.live;
    if (p === b) app.q("UPDATE choi_do SET g = json_set(g, '$.sap', json(?)) WHERE pid = ?").run(JSON.stringify({ id: null, kb: 'epbai', q: Array(20).fill(0) }), p.id);
    may.hat = 8; const x = (await p.dat({ tro: 'hainhip', cuoc: { viec: 'xem', van, buoc } })).json; delete x.kq.live.van; delete x.kq.live.ep; ra.push([x.kq, x.tra]);
  }
  assert.deepEqual(ra[1], ra[0]);
});

// Goi LIVE: ma ep bai bi bo han khoi choi.js (dong-goi.js boEpBai), khong chi khong truyen cuDev. Ban trong goi phai choi, tra tien y het ban goc cung day so
test('goi LIVE: choi.js khong con ma ep bai, truyen cuDev cung khong ai goi; moi tro ra dung ket qua va tien nhu ban goc', async t => {
  const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-ep-')), ra = path.join(goc, 'goi'); t.after(() => fs.rmSync(goc, { recursive: true, force: true }));
  require('../dong-goi.js').dongGoi(ra);
  for (const f of ['choi.js', 'quantri.js']) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /cuDev|epbai|epSo|devBu|canThiep|\{DEV\*/, f);
  const G = require(path.join(ra, 'choi.js')), goi = [], bay = ten => () => { goi.push(ten); return { q: [0, 0, 0], kb: 'thang', id: 1 }; }, cuDev = { sap: bay('sap'), xong: bay('xong'), epSo: bay('epSo'), tay: { buoc: bay('buoc'), may: bay('may'), sau: bay('sau'), chup: bay('chup') } };
  const x = await khongCuDev(t), y = await khongCuDev(t, { cuDev }, G.taoChoi), a = await x.nguoi('goc_1', 1e8), b = await y.nguoi('goi_1', 1e8), { mot, nhieu } = CUOC_THU(); let hat = 100;
  const gon = r => { const { ver, ...v } = JSON.parse(JSON.stringify(r.json)); for (const k of ['van', 't0', 'ms']) delete v.kq?.live?.[k]; return v; };
  const ca = async (tro, c, d = c) => { x.may.hat = y.may.hat = ++hat; const r = await a.dat({ tro, cuoc: c }), s = await b.dat({ tro, cuoc: d }); a.ver = r.json.ver ?? a.ver; b.ver = s.json.ver ?? b.ver; assert.equal(r.status, 200, `${tro} ${r.json.error}`); assert.equal(s.status, 200, `${tro} ${s.json.error}`); return [r, s]; };
  for (const [tro, cuoc] of Object.entries(mot)) for (let i = 0; i < 3; i++) { const [r, s] = await ca(tro, cuoc); assert.deepEqual(gon(s), gon(r), tro); }
  for (const tro of CA_LIVE) { // may DEV co them loai boss (x); may LIVE (y) chi co loai goc: moi may nhan ti rieng
    const cuoc = theoCa(tro, {}, () => JSON.parse(hopLuat("luVg = '" + tro + "'; JSON.stringify({ viec: 'ban', ti: luLoai().map(luChet), hu: null, dan: Array.from({ length: 5 }, () => [luSanhDs()[0].muc[0], luLoai()[0].id, 0]) })"))), cuocLive = theoCa(tro, {}, () => JSON.parse(hopLuat("luVg = '" + tro + "'; JSON.stringify({ viec: 'ban', ti: luLoai().filter(f => !f.boss).map(luChet), hu: null, dan: Array.from({ length: 5 }, () => [luSanhDs()[0].muc[0], luLoai()[0].id, 0]) })")));
    for (const [c, d] of [[cuoc, cuocLive], [{ viec: 'keo' }, { viec: 'keo' }]]) { const [r, s] = await ca(tro, c, d); assert.deepEqual(gon(s), gon(r), tro); }
  }
  const boBai = ['tienlen', 'demla', 'samloc', 'phom']; // cac tro nay may nghi nuoc bang so rieng: so sau cung, chi xet khong ai goi cuDev
  for (const [tro, cuoc] of Object.entries(nhieu).sort(([p], [q]) => boBai.includes(p) - boBai.includes(q))) {
    let [r, s] = await ca(tro, cuoc); if (boBai.includes(tro)) continue;
    assert.deepEqual(gon(s), gon(r), tro);
    if (BUOC_THU[tro] && !r.json.kq.live.done) { const nay = v => ({ ...BUOC_THU[tro], van: v.json.kq.live.van, buoc: v.json.kq.live.buoc }); [r, s] = await ca(tro, nay(r), nay(s)); assert.deepEqual(gon(s), gon(r), tro + ' buoc 2'); }
  }
  assert.deepEqual(goi, []); assert.equal(y.app.q('SELECT COUNT(*) n FROM choi_van WHERE kb IS NOT NULL').get().n, 0);
});
