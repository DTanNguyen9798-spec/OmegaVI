const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create, openDb } = require('../server.js'), { LUAT, NHA_CUNG_CAP, taoLive } = require('../live.js'), { load } = require('./load.js');
const PASS = 'mat-khau-thu-1', NHANH = { dat: 500, khoa: 40, xem: 60, dien: .01, gom: 10 };
const cho = ms => new Promise(r => setTimeout(r, ms));
const ma = () => crypto.randomUUID(), DANG_MO = new Map();

async function mo(t, { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-live-')), nhip = {}, rnd, mucBan = {} } = {}) {
  const app = create({ dir, limits: { register: 1000 }, live: { nhip: { ...NHANH, ...nhip }, mucBan, ...(rnd && { rnd }) } }); // mucBan {}: chi test muc chung cua ca sanh; muc tung ban test rieng ben duoi
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`; let tat = false;
  const dong = async () => { if (!tat) { tat = true; await app.close(); } };
  // Nhieu may chu co the mo chung mot thu muc: dong het roi moi xoa, Windows khong xoa duoc tep dang mo
  let ds = DANG_MO.get(dir);
  if (!ds) { DANG_MO.set(dir, ds = []); t.after(async () => { for (const d of ds) await d(); fs.rmSync(dir, { recursive: true, force: true }); }); }
  ds.push(dong);
  const khach = (jar = {}) => {
    const goi = (method, p, body) => new Promise((ok, no) => {
      const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, agent: false, headers: { cookie: Object.entries(jar).map(x => x.join('=')).join('; '), ...(method !== 'GET' && { origin, 'content-type': 'application/json' }) } }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => { for (const c of s.headers['set-cookie'] || []) { const [, k, v] = /^(\w+)=([^;]*)/.exec(c); jar[k] = v; } ok({ status: s.statusCode, ...JSON.parse(d) }); }); });
      r.on('error', no); r.end(body && JSON.stringify(body));
    });
    // Mot tab dang mo: giu moi goi SSE da nhan, cho(ten) doi goi ke tiep
    const nghe = ban => new Promise((ok, no) => {
      const r = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=' + ban, agent: false, headers: { cookie: Object.entries(jar).map(x => x.join('=')).join('; ') } }, s => {
        if (s.statusCode !== 200) { s.resume(); return ok({ status: s.statusCode }); }
        let d = ''; const goi = [], doi = [];
        const tab = { status: 200, goi, dong: () => r.destroy(), het: new Promise(x => s.on('close', x)), cho: (ten, loc = () => true, tu = goi.length) => new Promise((o, n) => { const h = setTimeout(() => n(new Error('khong thay goi ' + ten)), 5000), x = { ten, loc, tu, o: v => { clearTimeout(h); o(v); } }; const co = goi.slice(tu).find(g => g[0] === ten && loc(g[1])); if (co) x.o(co[1]); else doi.push(x); }) };
        s.setEncoding('utf8'); s.on('error', () => {});
        s.on('data', x => { d += x; for (let i; (i = d.indexOf('\n\n')) >= 0; d = d.slice(i + 2)) { const g = d.slice(0, i), e = /^event:(.*)$/m.exec(g)?.[1]; if (!e) continue; const v = JSON.parse(/^data:(.*)$/m.exec(g)[1]); goi.push([e, v]); for (const y of [...doi]) if (y.ten === e && y.loc(v)) { doi.splice(doi.indexOf(y), 1); y.o(v); } if (goi.length === 1) ok(tab); } });
      });
      r.on('error', no);
    });
    return { jar, get: p => goi('GET', p), post: (p, b) => goi('POST', p, b), put: (p, b) => goi('PUT', p, b), nghe };
  };
  // Nguoi choi co san chip trong vi va da mang mot phan vao ban
  const nguoi = async (ten, chip = 1000, nap = chip) => {
    const c = khach(), r = await c.post('register', { name: ten, pass: PASS, w: { chip } }); assert.equal(r.status, 200, r.error);
    Object.assign(c, { uid: r.user.id, ver: r.ver, w: r.w, ten });
    c.nap = async so => { const x = await c.post('live/nap', { uid: c.uid, ver: c.ver, so }); if (x.status === 200) { c.ver = x.ver; c.w.chip += x.chip; } return x; };
    c.rut = async () => { const x = await c.post('live/rut', { uid: c.uid, ver: c.ver }); if (x.status === 200) { c.ver = x.ver; c.w.chip += x.chip; } return x; };
    c.dat = (ban, van, cua, m = ma()) => c.post('live/dat', { uid: c.uid, ban, van, cua, ma: m });
    if (nap) assert.equal((await c.nap(nap)).status, 200);
    return c;
  };
  const chipO = pid => app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(pid)?.chip ?? 0;
  const tongChip = () => app.q("SELECT (SELECT TOTAL(json_extract(w, '$.chip')) FROM players) + (SELECT TOTAL(chip) FROM lv_vi) + (SELECT TOTAL(dat) FROM lv_cuoc WHERE tra IS NULL) t").get().t;
  return { app, dir, khach, nguoi, chipO, tongChip, dong, port };
}
const vanMoi = tab => tab.cho('van', () => true, 0); // goi dau tien ke tu luc noi, co the da toi cung goi chup

test('luat va ti le dung bang ban choi don, dat theo boi cua 10 thi tra luon la so nguyen', () => {
  const g = load('g/ban.js', 'g/so.js'), J = c => JSON.parse(g.run(`JSON.stringify(${c})`)), r = n => crypto.randomInt(n);
  for (const [id, l] of Object.entries(LUAT).filter(([id]) => id !== 'longhoni')) for (let i = 0; i < 400; i++) { // longhoni (chi DEV, khong co ban choi don): test/rongho.test.js
    const k = l.rut(r), b = Object.fromEntries([...l.cua].filter(() => r(3) === 0).map(c => [c, 10 * (1 + r(50))])), s = JSON.stringify(b);
    const don = { longho: () => `bnLhBack(${s}, '${k.win}')`, baccarat: () => `bnBacBack(${s}, ${JSON.stringify(k)})`, roulette: () => `Object.entries(${s}).reduce((t, [c, v]) => t + v * bnRouMul(c, ${k.n}), 0)`, sicbo: () => `sbBack(${s}, ${JSON.stringify(k.d)})`, xocdia: () => `Object.entries(${s}).reduce((t, [c, v]) => t + (XD[c][2](${k.d.reduce((a, x) => a + x, 0)}) ? Math.round(v * XD[c][1]) : 0), 0)` }[id]();
    const tra = l.tra(b, k); assert.equal(tra, J(don), `${id} ${s} ${JSON.stringify(k)}`); assert.ok(Number.isSafeInteger(tra) && tra >= 0);
    if (id === 'longho') assert.equal(k.win, J(`bnLhWin(${JSON.stringify(k.d)}, ${JSON.stringify(k.t)})`));
  }
  assert.deepEqual([...LUAT.sicbo.cua].sort(), J('Object.keys(SB).sort()')); assert.deepEqual([...LUAT.xocdia.cua].sort(), J('Object.keys(XD).sort()')); assert.equal(LUAT.roulette.cua.size, 49);
});

test('mot van: hai nguoi cung mot ket qua, may chu tru va cong chip, dat sau khi khoa bi tu choi', async t => {
  const { app, nguoi, chipO } = await mo(t);
  const a = await nguoi('Lan_A'), b = await nguoi('Binh_B'), ta = await a.nghe('roulette'), tb = await b.nghe('roulette');
  const v = await vanMoi(tb), r = await a.dat('roulette', v.van, { red: 100, n7: 10 });
  assert.equal(r.status, 200, r.error); assert.deepEqual([r.chip, r.dat, r.cua], [890, 110, { red: 100, n7: 10 }]);
  assert.equal((await b.dat('roulette', v.van, { black: 50 })).status, 200);
  assert.deepEqual((await tb.cho('doi', g => g.ds.some(x => x[0] === 'Lan_A' && x[1]), 0)).ds.find(x => x[0] === 'Lan_A'), ['Lan_A', 110, { red: 100, n7: 10 }]);
  await ta.cho('khoa', g => g.van === v.van, 0);
  assert.equal(app.casino.ban.roulette.kq, null, 'chua rut khi vua khoa');
  const m = await b.dat('roulette', v.van, { black: 50 }); assert.equal(m.status, 409); assert.ok(m.khoa);
  assert.equal((await a.post('live/xoa', { uid: a.uid, ban: 'roulette', van: v.van })).status, 409, 'khong rut lai cuoc sau khi khoa');
  const [ka, kb] = await Promise.all([ta.cho('mo', g => g.van === v.van, 0), tb.cho('mo', g => g.van === v.van, 0)]);
  assert.deepEqual(ka, kb); assert.ok(ka.kq.n >= 0 && ka.kq.n <= 36);
  const tra = LUAT.roulette.tra({ red: 100, n7: 10 }, ka.kq); assert.equal(chipO(a.uid), 890 + tra); assert.deepEqual(ka.ra.find(x => x[0] === 'Lan_A'), ['Lan_A', 110, tra]);
  assert.ok(!JSON.stringify(ta.goi.filter(g => g[0] !== 'toi')).includes('"chip"'), 'goi chung khong lo so chip cua ai');
  assert.equal((await a.dat('roulette', v.van, { red: 10 })).status, 409, 'van cu');
  assert.deepEqual(app.casino.kiem(), []);
});

test('khoa theo dong ho may chu, ke ca khi hen gio chay tre', async t => {
  const { app, nguoi } = await mo(t, { nhip: { dat: 3000 } }), a = await nguoi('Lan'), tab = await a.nghe('longho'), v = await vanMoi(tab);
  app.casino.ban.longho.den = Date.now() - 1; assert.equal((await a.dat('longho', v.van, { d: 10 })).status, 409);
});

test('dat qua chip va du lieu sai bi tu choi, khong mat chip', async t => {
  const { app, nguoi, chipO, khach } = await mo(t, { nhip: { dat: 4000 } }), a = await nguoi('Lan', 1000, 100), tab = await a.nghe('baccarat'), { van } = await vanMoi(tab);
  assert.equal((await a.dat('baccarat', van, { p: 110 })).status, 400);
  const l = await Promise.all(Array.from({ length: 8 }, () => a.dat('baccarat', van, { p: 30 })));
  assert.equal(l.filter(r => r.status === 200).length, 3, 'gui song song khong vuot so chip'); assert.equal(chipO(a.uid), 10);
  for (const cua of [null, [], {}, 'p', { x: 10 }, { constructor: 10 }, { __proto__: 10 }, { p: 5 }, { p: -10 }, { p: 0 }, { p: 1.5 }, { p: '10' }, { p: 1e300 }]) assert.equal((await a.dat('baccarat', van, cua)).status, 400, JSON.stringify(cua));
  assert.equal((await a.dat('baccarat', van, { p: 10 }, 'x')).status, 400); assert.equal((await a.dat('khongco', van, { p: 10 })).status, 404); assert.equal((await a.dat('constructor', van, { p: 10 })).status, 404);
  assert.equal((await a.post('live/dat', { uid: 999, ban: 'baccarat', van, cua: { p: 10 }, ma: ma() })).status, 409, 'tab con giu nguoi cu');
  assert.equal((await khach().nghe('baccarat')).status, 401);
  assert.equal(chipO(a.uid), 10); assert.deepEqual(app.casino.kiem(), []);
});

test('gui lap cung ma chi tru mot lan, ke ca gui lai sau khi khoa; xoa cuoc tra du chip', async t => {
  const { app, nguoi, chipO } = await mo(t), a = await nguoi('Lan'), tab = await a.nghe('sicbo'), { van } = await vanMoi(tab), m = ma();
  const l = await Promise.all(Array.from({ length: 6 }, () => a.dat('sicbo', van, { tai: 100 }, m)));
  assert.ok(l.every(r => r.status === 200 && r.dat === 100)); assert.equal(l.filter(r => r.lap).length, 5); assert.equal(chipO(a.uid), 900);
  const x = await a.post('live/xoa', { uid: a.uid, ban: 'sicbo', van }); assert.deepEqual([x.status, x.chip, x.dat], [200, 1000, 0]);
  assert.equal((await a.post('live/xoa', { uid: a.uid, ban: 'sicbo', van })).chip, 1000, 'xoa lap khong cong them');
  const m2 = ma(); await a.dat('sicbo', van, { le: 50 }, m2); await tab.cho('khoa', () => true, 0);
  assert.equal((await a.dat('sicbo', van, { le: 50 }, m2)).status, 200, 'cau tra loi bi mat: hoi lai van biet da nhan');
  await tab.cho('mo', () => true, 0); assert.equal(app.q('SELECT dat FROM lv_cuoc').get().dat, 50); assert.deepEqual(app.casino.kiem(), []);
});

test('hai tab: cung thay cuoc cua nhau, dem mot nguoi; ban luu cu khong xoa hay nhan doi chip', async t => {
  const { app, nguoi, chipO, tongChip } = await mo(t), a = await nguoi('Lan', 1000, 0), cu = { uid: a.uid, ver: a.ver, w: { ...a.w } };
  // Hai tab cung bam mang vao voi cung phien ban: chi mot lenh duoc nhan
  const l = await Promise.all([1, 2].map(() => a.post('live/nap', { uid: a.uid, ver: a.ver, so: 400 })));
  assert.deepEqual(l.map(r => r.status).sort(), [200, 409]); a.ver = l.find(r => r.status === 200).ver; a.w.chip = 600;
  assert.equal(chipO(a.uid), 400); assert.equal(tongChip(), 1000);
  assert.equal((await a.put('save', cu)).status, 409, 'ban luu 1000 chip truoc khi chuyen khong ghi de duoc'); assert.equal(tongChip(), 1000);
  const t1 = await a.nghe('xocdia'), t2 = await a.nghe('xocdia'), { van } = await vanMoi(t2);
  await a.dat('xocdia', van, { chan: 100 }); assert.deepEqual((await t2.cho('toi', g => g.dat === 100, 0)).cua, { chan: 100 }); await a.dat('xocdia', van, { le: 50 });
  assert.equal((await t1.cho('toi', g => g.dat === 150, 0)).chip, 250); { const b = (await a.get('live')).ban.find(b => b.id === 'xocdia'); assert.equal(b.n, 1); assert.ok(b.con >= 0, 'sảnh có giây còn lại của pha'); }
  // Choi don va luu binh thuong trong luc cuoc dang cho: khong dung toi chip o ban, khong bi 409
  const s = await a.put('save', { uid: a.uid, ver: a.ver, w: { ...a.w, chip: 555 } }); assert.equal(s.status, 200); a.ver = s.ver; a.w.chip = 555;
  const m = await t1.cho('mo', g => g.van === van, 0), con = 250 + (m.ra[0]?.[2] ?? 0); assert.equal(chipO(a.uid), con);
  assert.equal((await a.put('save', { uid: a.uid, ver: a.ver, w: a.w })).status, 200, 'tra chip o ban khong lam hong phien ban luu'); a.ver++;
  const cu2 = { uid: a.uid, ver: a.ver }, r = await Promise.all([1, 2].map(() => a.post('live/rut', cu2))); assert.deepEqual(r.map(x => x.status).sort(), [200, 409]);
  const w = (await a.get('state')).w; assert.equal(w.chip, 555 + con); assert.equal(chipO(a.uid), 0); assert.deepEqual(app.casino.kiem(), []);
  assert.equal((await a.post('live/nap', { uid: a.uid, ver: (await a.get('state')).ver, so: w.chip + 1 })).status, 400);
});

test('mat ket noi giua van: cuoc van tinh, noi lai thay dung trang thai va ket qua da lo', async t => {
  const { app, nguoi, chipO } = await mo(t, { nhip: { xem: 500, khoa: 150 } }), a = await nguoi('Lan'), b = await nguoi('Binh'), tb = await b.nghe('longho');
  let ta = await a.nghe('longho'); const { van } = await vanMoi(ta);
  await a.dat('longho', van, { d: 100 }); ta.dong(); await tb.cho('doi', g => g.n === 1, 0);
  ta = await a.nghe('longho'); const c = ta.goi[0][1]; assert.deepEqual([c.van, c.pha], [van, 'dat']); assert.ok(c.con > 0 && c.con <= 500); assert.deepEqual(c.ds.find(x => x[0] === 'Lan'), ['Lan', 100, { d: 100 }]);
  assert.deepEqual((await ta.cho('toi', () => true, 0)).cua, { d: 100 }); ta.dong();
  const m = await tb.cho('mo', g => g.van === van, 0); ta = await a.nghe('longho'); // vao dung luc dang mo
  assert.equal(ta.goi[0][1].pha, 'mo'); assert.deepEqual(ta.goi[0][1].kq, m.kq); assert.deepEqual(ta.goi[0][1].ra, m.ra);
  const tra = LUAT.longho.tra({ d: 100 }, m.kq), toi = await ta.cho('toi', () => true, 0); assert.deepEqual({ ...toi.cu }, { van, dat: 100, tra, hoan: 0 }); assert.equal(chipO(a.uid), 900 + tra);
  // Het nguoi thi ban chay not van roi nghi, khong ton may
  ta.dong(); tb.dong(); for (let i = 0; i < 60 && app.casino.ban.longho.pha !== 'nghi'; i++) await cho(50); assert.equal(app.casino.ban.longho.pha, 'nghi');
});

test('may chu khoi dong lai giua van: hoan du chip, dung mot lan', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-live-')), a1 = await mo(t, { dir, nhip: { dat: 5000 } }), a = await a1.nguoi('Lan'), b = await a1.nguoi('Binh');
  const ta = await a.nghe('baccarat'), { van } = await vanMoi(ta); await a.dat('baccarat', van, { p: 300 }); await a.dat('baccarat', van, { t: 40 }); await b.dat('baccarat', van, { b: 200 });
  assert.equal(a1.chipO(a.uid), 660); await a1.dong(); await ta.het;
  for (let i = 0; i < 2; i++) { const s = openDb(dir), l = taoLive({ store: s, env: {} }); assert.equal(l.daHoan, i ? 0 : 2); assert.deepEqual(s.q('SELECT chip FROM lv_vi ORDER BY pid').all().map(x => x.chip), [1000, 1000]); assert.deepEqual(l.kiem(), []); l.dong(); s.db.close(); }
  const a2 = await mo(t, { dir }), c = a2.khach(a.jar), tab = await c.nghe('baccarat'); assert.deepEqual({ ...(await tab.cho('toi', () => true, 0)).cu }, { van, dat: 340, tra: 340, hoan: 1 });
  assert.equal((await c.post('live/dat', { uid: a.uid, ban: 'baccarat', van, cua: { p: 10 }, ma: ma() })).status, 409, 'van cu khong song lai');
  assert.equal(a2.tongChip(), 2000);
});

test('loi khi chot: khong tra nua chung, hoan chip va ban chay tiep', async t => {
  const { app, nguoi, chipO } = await mo(t), a = await nguoi('Lan'), tab = await a.nghe('xocdia'), { van } = await vanMoi(tab), goc = LUAT.xocdia.tra, err = console.error;
  await a.dat('xocdia', van, { le: 100 }); console.error = () => {}; LUAT.xocdia.tra = () => { throw new Error('thu'); };
  t.after(() => { console.error = err; LUAT.xocdia.tra = goc; });
  await tab.cho('ngat', () => true, 0); LUAT.xocdia.tra = goc; assert.equal(chipO(a.uid), 1000); assert.deepEqual(app.casino.kiem(), []); assert.ok((await tab.cho('van', g => g.van > van, 0)).van);
});

test('khoa tai khoan va dong tro: moi ra khoi ban, khong nhan cuoc', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('Lan'), b = await nguoi('Binh'), ta = await a.nghe('sicbo'), tb = await b.nghe('sicbo'); await vanMoi(tb);
  app.q("DELETE FROM sessions WHERE uid = ?").run(a.uid); await ta.cho('het', () => true, 0); await ta.het;
  assert.equal((await a.dat('sicbo', 1, { tai: 10 })).status, 401);
  app.q('UPDATE config SET json = ?').run(JSON.stringify({ off: ['sicbo'], promos: [] })); assert.equal((await tb.cho('nghi', () => true, 0)).tam, true);
  assert.equal((await b.get('live')).ban.find(x => x.id === 'sicbo').pha, 'dong');
  for (let i = 0; i < 5; i++) await b.nghe('longho'); assert.equal((await b.nghe('longho')).status, 429, 'gioi han so tab');
});

test('cong ngoai: mac dinh tat; vi chip vui khong ap dung lenh hai lan', async t => {
  const { app, nguoi, chipO } = await mo(t), a = await nguoi('Lan'); assert.equal(app.casino.cong, null);
  const tao = env => taoLive({ store: app, env, Err: class extends Error { constructor(s, m) { super(m); this.status = s; } } });
  assert.throws(() => tao({ CASINO_NGOAI: 'chua_co' }), /chưa có bộ nối/); assert.throws(() => tao({ CASINO_NGOAI: 'constructor' }), /chưa có bộ nối/);
  NHA_CUNG_CAP.gia = () => ({ dsBan: async () => [], vaoBan: async () => ({ url: '' }) }); t.after(() => { delete NHA_CUNG_CAP.gia; });
  const l = tao({ CASINO_NGOAI: 'gia' }), g = l.cong, pid = a.uid, no = (f, s) => assert.throws(f, e => e.status === s);
  g.dat({ pid, ma: 'x1', so: 300 }); assert.ok(g.dat({ pid, ma: 'x1', so: 300 }).lap); assert.equal(chipO(pid), 700); no(() => g.dat({ pid, ma: 'x1', so: 5 }), 409); no(() => g.dat({ pid, ma: 'x2', so: 701 }), 400); no(() => g.dat({ pid, ma: 'x3', so: -5 }), 400);
  g.tra({ ma: 'x1', so: 600 }); g.tra({ ma: 'x1', so: 600 }); assert.equal(chipO(pid), 1300); no(() => g.huy({ pid, ma: 'x1' }), 409); no(() => g.tra({ ma: 'khong', so: 1 }), 404);
  g.dat({ pid, ma: 'y', so: 100 }); g.huy({ pid, ma: 'y' }); g.huy({ pid, ma: 'y' }); assert.equal(chipO(pid), 1300); no(() => g.tra({ ma: 'y', so: 5 }), 409);
  g.huy({ pid, ma: 'z' }); no(() => g.dat({ pid, ma: 'z', so: 10 }), 409); assert.deepEqual(l.kiem(), []); l.dong();
});

test('giao dien: cua o trinh duyet khop may chu, tep hinh co that, khong co may chu thi bao Can may chu', () => {
  const s = fs.readFileSync(path.join(__dirname, '../g/live.js'), 'utf8'); assert.match(s, /!COMAY\) return 'Cần máy chủ'/); assert.ok(!/Math\.random\(\)[^;]*(rut|kq)/.test(s));
  for (const [, f] of s.matchAll(/vat: '([^']+)'/g)) assert.ok(fs.existsSync(path.join(__dirname, '../assets/generated', f + '.webp')), f);
});

test('sanh: o ban ve day ket qua may chu gui, van moi nhat ben phai, co cau nhac', async () => {
  const g = load('g/ban.js', 'g/so.js'); let html = '';
  Object.assign(g.ctx, { AbortController, fetch: async () => ({ ok: true, status: 200, json: async () => ({ ban: [{ id: 'longho', pha: 'mo', n: 0, cau: ['d', 'h', 't'] }, { id: 'roulette', pha: 'dat', n: 2, cau: [0, 7] }], toi: null }) }) });
  g.ctx.document.documentElement = { dataset: { api: '' } };
  g.ctx.document.getElementById = g.ctx.ghi = () => ({ insertAdjacentHTML: (_, h) => { html = h; }, set innerHTML(_) {} });
  g.run('var tab = "game", cat = "all", onlyFav = false, lobby = () => {}');
  const s = fs.readFileSync(path.join(__dirname, '../g/live.js'), 'utf8').replaceAll("$('", "ghi('"); g.run(s);
  g.run('lobby()'); assert.match(html, /Kết quả trước không ảnh hưởng ván sau/); assert.match(html, /data-lvk="longho" aria-hidden="true"><\/span>/, 'chua co tin thi de trong');
  await cho(20); g.run('lobby()');
  const day = id => [...new RegExp(`data-lvk="${id}"[^>]*>(.*?)</span>`).exec(html)[1].matchAll(/<i[^>]*>(.*?)<\/i>/g)].map(x => x[1]);
  assert.deepEqual(day('longho'), ['H', '=', 'R']); assert.deepEqual(day('roulette'), ['7', '0']); assert.deepEqual(day('sicbo'), []);
});

test('baccarat cua phu: ban Live nhan dat, tra theo la bai cua van, dung mot lan', async t => {
  // rnd tra 0: xao mot phan giu nguyen thu tu giay, ket qua tinh duoc tu chinh goi mo van
  const { nguoi, chipO } = await mo(t, { nhip: { dat: 500 } }), a = await nguoi('Phu_A', 2000, 2000), tab = await a.nghe('baccarat'), { van } = await vanMoi(tab);
  const cua = { pp: 10, bp: 10, pf: 10, ep: 10, tai: 10, xiu: 10, t: 10 };
  for (const sai of [{ pair: 10 }, { pp: 9 }, { tai: 10.5 }, { pf: -10 }]) assert.equal((await a.dat('baccarat', van, sai)).status, 400);
  const d = await a.dat('baccarat', van, cua); assert.equal(d.status, 200, d.error); assert.equal(d.dat, 70);
  const m = await tab.cho('mo', x => x.van === van), g = load('g/ban.js'), tra = g.run(`bnBacBack(${JSON.stringify(cua)}, ${JSON.stringify(m.kq)})`);
  assert.deepEqual(m.ra.map(x => x.slice(1, 3)), [[70, tra]]);
  assert.equal(chipO(a.uid), 2000 - 70 + tra);
});

test('muc cuoc tung ban: cua duoi muc thi bi tu choi, tren muc toi da thi bi tu choi, dung muc thi nhan', async t => {
  const { MUC_BAN } = require('../live.js'), { app, nguoi } = await mo(t, { mucBan: MUC_BAN }), a = await nguoi('Lan', 2000000, 2000000);
  const rong = await a.nghe('longho'), vr = await vanMoi(rong);
  assert.equal((await a.dat('longho', vr.van, { d: 100 })).status, 400, 'Rong Ho duoi 1.000 bi tu choi');
  assert.equal((await a.dat('longho', vr.van, { d: 1000, t: 1000 })).status, 200, 'Rong Ho dung muc thi nhan');
  const xd = await a.nghe('xocdia'), vx = await vanMoi(xd);
  assert.equal((await a.dat('xocdia', vx.van, { chan: 5 })).status, 400, 'Xoc Dia duoi 10 bi tu choi');
  assert.equal((await a.dat('xocdia', vx.van, { chan: 100000, le: 10 })).status, 400, 'Xoc Dia vuot 100.000 mot van bi tu choi');
  assert.equal((await a.dat('xocdia', vx.van, { chan: 100000 })).status, 200, 'Xoc Dia dung trần van thi nhan');
});
