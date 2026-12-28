// Khuyen mai nap giam ti le tra (dev/kmtile.js, chi DEV). Nguoi dang nhan khuyen mai duoc giam diem tren ti le chung cua tro;
// nguoi khac, va khi tat, khong doi gi. Tren LIVE khong co phan nao (test/kmtile-live.test.js).
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), KT = require('../dev/kmtile.js');
class ErrTest extends Error { constructor(s, m) { super(m); this.status = s; } }

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmtile-')), app = taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => {
      let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d || 'null'), ck: (s.headers['set-cookie'] || []).map(x => x.split(';')[0]).join('; ') }));
    });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  const nguoi = async name => {
    const r = await goi('POST', 'register', { name, pass: 'mat-khau-thu-1' }), id = r.json.user.id;
    app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(1000000, id);
    const ck = r.ck;
    return {
      id, ck,
      state: async () => (await goi('GET', 'state', null, ck)).json,
      // Dat cuoc taixiu; tile la muc nguoi choi thay tren trang (tileMoi), goi duoc khi muc do da khop
      dat: async (tile) => goi('POST', 'choi', { uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, ma: crypto.randomUUID(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 100, ...(tile !== undefined && { tile }) } }, ck),
    };
  };
  // Cau hinh khuyen mai giam (ghi thang vao config, nhu quan tri luu)
  const cau = kmTile => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), kmTile }));
  // Cap mot khuyen mai nap dang chay cho nguoi choi (cung dieu kien dangCua trong khuyennap.js)
  const congKm = pid => {
    const km = Number(app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, ?)").run(Date.now()).lastInsertRowid);
    app.q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1000, 0, 'dang', ?)").run(crypto.randomInt(1e9), pid, km, Date.now());
  };
  const ketThuc = pid => app.q("UPDATE nr_km SET tt = 'tra' WHERE pid = ?").run(pid);
  return { app, nguoi, cau, congKm, ketThuc };
}

test('diem bi kep -10..+10 va lam tron ve luoi 0,5', () => {
  assert.equal(KT.kmDiem(15), 10); assert.equal(KT.kmDiem(-99), -10); assert.equal(KT.kmDiem('x'), 0);
  assert.equal(KT.luoi(87.22), 87); assert.equal(KT.luoi(96.75), 97); assert.equal(KT.luoi(120), 99); assert.equal(KT.luoi(60), 85);
});

test('muc mac dinh: tro co mot muc chung co so, ban ca va tro nhieu muc khong co', () => {
  const m = KT.macDinh();
  assert.equal(m.taixiu, 97.22); assert.equal(m.baccarat, null); assert.equal(m.keno, null);
  assert.equal(Object.hasOwn(m, 'luoi'), false, 'ban ca khong co trong danh sach');
});

test('tat: khong ai co kmTile, ca khi co khuyen mai nap', async t => {
  const { nguoi, cau, congKm } = await mo(t), a = await nguoi('km_tat_a');
  congKm(a.id); cau({ bat: false, diem: 10 });
  assert.equal((await a.state()).cfg.kmTile, undefined);
  assert.equal((await a.dat(undefined)).status, 200, 'tat thi cuoc o muc chung');
});

test('bat: nguoi dang nhan khuyen mai thay muc giam va may chu tinh theo muc do; nguoi khac khong doi', async t => {
  const { nguoi, cau, congKm } = await mo(t), a = await nguoi('km_bat_a'), b = await nguoi('km_bat_b');
  congKm(a.id); cau({ bat: true, diem: 10 });
  const kt = (await a.state()).cfg.kmTile;
  assert.equal(kt.diem, 10); assert.equal(kt.tile.taixiu, 87); assert.equal(kt.chung.taixiu, 97.22);
  assert.equal((await b.state()).cfg.kmTile, undefined, 'nguoi khong co khuyen mai khong co gi');
  // Muc may chu tinh cho a la 87; gui muc chung 97,22 thi bi tu choi
  assert.equal((await a.dat(97.22)).status, 400, 'muc chung khong duoc dung cho nguoi dang giam');
  { const r = await a.dat(87); assert.equal(r.status, 200, r.json?.error); }
  { const r = await b.dat(undefined); assert.equal(r.status, 200, r.json?.error); }
});

test('khuyen mai het: lan dat tiep theo ve muc chung', async t => {
  const { nguoi, cau, congKm, ketThuc } = await mo(t), a = await nguoi('km_het_a');
  congKm(a.id); cau({ bat: true, diem: 10 });
  assert.ok((await a.state()).cfg.kmTile);
  ketThuc(a.id);
  assert.equal((await a.state()).cfg.kmTile, undefined);
  assert.equal((await a.dat(undefined)).status, 200, 'het khuyen mai: cuoc o muc chung');
});

// Ti le rieng tung tai khoan (DEV, chi quyen Chu): dat rieng cho mot tai khoan, khong anh huong tai khoan khac; nguoi do thay ti le that cua minh
test('ti le rieng: chi tai khoan duoc chinh doi; tai khoan khac van theo ti le chung; tra ve chung thi het', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('rieng_a'), b = await nguoi('rieng_b');
  const audit = [], store = { q: app.q, audit: (...x) => audit.push(x) };
  const routes = KT.gan({ store, Err: ErrTest, admin: f => c => f(c), reason: () => 'thử' }).routes;
  const luu = muc => routes['POST /api/admin/qt/tk']({ body: { pid: a.id, tro: 'taixiu', muc }, admin: { name: 'chu' } });
  assert.equal(luu(90).muc, 90);
  const sa = await a.state(), sb = await b.state();
  assert.equal(sa.cfg.kmTile.tile.taixiu, 90, 'tai khoan duoc chinh thay ti le rieng');
  assert.deepEqual(sa.cfg.kmTile.rieng, ['taixiu']);
  assert.equal(sb.cfg.kmTile, undefined, 'tai khoan khac khong bi doi');
  assert.equal((await a.dat(97.22)).status, 400, 'muc chung khong duoc dung cho tai khoan co muc rieng');
  assert.equal((await a.dat(90)).status, 200, 'may chu tinh theo muc rieng');
  assert.equal((await b.dat(undefined)).status, 200, 'tai khoan khac cuoc o muc chung');
  assert.equal(audit.length, 1, 'moi lan doi duoc ghi nhat ky');
  assert.throws(() => luu(90), /giống/, 'muc khong doi thi bao loi');
  assert.throws(() => luu(90.3), /85 đến 99/, 'le khong thuoc luoi thi bao loi');
  assert.throws(() => routes['POST /api/admin/qt/tk']({ body: { pid: a.id, tro: 'lieng', muc: 90 }, admin: { name: 'chu' } }), /không chỉnh/, 'tro khong co muc co dinh khong chinh duoc');
  assert.equal(luu(null).muc, null, 'tra ve muc chung');
  assert.equal((await a.state()).cfg.kmTile, undefined, 'het rieng thi khong con gi de bao');
  assert.equal((await a.dat(undefined)).status, 200);
});

test('ti le rieng cong voi khuyen mai: goc la ti le rieng, roi giam diem', async t => {
  const { app, nguoi, cau, congKm } = await mo(t), a = await nguoi('rieng_km');
  const store = { q: app.q, audit: () => {} };
  KT.gan({ store, Err: ErrTest, admin: f => c => f(c), reason: () => 'thử' }).routes['POST /api/admin/qt/tk']({ body: { pid: a.id, tro: 'taixiu', muc: 95 }, admin: { name: 'chu' } });
  congKm(a.id); cau({ bat: true, diem: 2 });
  assert.equal((await a.state()).cfg.kmTile.tile.taixiu, 93, '95 giam 2 diem = 93');
});

test('khuyen mai nap: cac ham kiem chung dung muc (tu may chu, khong co ban LIVE)', () => {
  const m = KT.macDinh();
  assert.equal(m.keno, null, 'tro nhieu muc khong co muc co dinh');
  assert.equal(Object.hasOwn(m, 'luoi'), false, 'ban ca khong tinh');
});

// ----- Sua sau review -----
const datCuoc = (app, p, goiChoi, tro, cuoc) => goiChoi(p, { uid: p.id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(p.id).ver, ma: crypto.randomUUID(), tro, cuoc });
const goiChoi = app => async (p, body) => { const o = `http://127.0.0.1:${app.server.address().port}`, r = await fetch(o + '/api/choi', { method: 'POST', headers: { origin: o, cookie: p.ck, 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, json: await r.json() }; };
const datRieng = (app, pid, tro, muc) => { KT.tkMuc({ q: app.q }, pid, tro); app.q('INSERT OR REPLACE INTO nr_tile_tk VALUES(?, ?, ?)').run(pid, tro, muc); };
const cauTile = (app, tile) => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), tile }));

test('ti le rieng dung bang muc chung (mac dinh hay quan tri dat): trinh duyet gui muc chung thi nhan, khong bi tu choi mai', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('bang_md'), b = await nguoi('bang_md2'), choi = goiChoi(app);
  for (const tro of ['caothap', 'caothe']) datRieng(app, a.id, tro, 96);
  assert.equal((await a.state()).cfg.kmTile, undefined);
  for (const [tro, them] of [['caothap', { viec: 'mo' }], ['caothe', {}]]) { const r = await datCuoc(app, a, choi, tro, { ...them, muc: 100, tile: null, hu: null }); assert.equal(r.status, 200, `${tro}: ${r.json?.error}`); }
  datRieng(app, b.id, 'taixiu', 90); cauTile(app, { taixiu: 90 });
  assert.equal((await b.state()).cfg.kmTile, undefined); assert.equal((await b.dat(90)).status, 200);
  cauTile(app, {}); assert.equal((await b.state()).cfg.kmTile.tile.taixiu, 90); assert.equal((await b.dat(null)).status, 400); assert.equal((await b.dat(90)).status, 200);
});

test('tu choi vi muc vua doi thi kem dau doiMuc de trinh duyet lay cau hinh moi ngay', async t => {
  const { app, nguoi, cau, congKm, ketThuc } = await mo(t), a = await nguoi('doi_muc'), choi = goiChoi(app); cau({ bat: true, diem: 10 });
  assert.equal((await a.dat(null)).status, 200); congKm(a.id);
  let r = await a.dat(null); assert.deepEqual([r.status, r.json.doiMuc], [400, true]); assert.equal((await a.dat(87)).status, 200);
  r = await datCuoc(app, a, choi, 'caothap', { viec: 'mo', muc: 100, tile: null }); assert.deepEqual([r.status, r.json.doiMuc], [400, true]);
  ketThuc(a.id); r = await a.dat(87); assert.deepEqual([r.status, r.json.doiMuc], [400, true]);
  r = await a.dat(null); assert.equal(r.status, 200);
});

test('trinh duyet (g/net.js): bi tu choi vi muc vua doi thi lay cau hinh moi truoc khi bao loi; tu choi khac thi khong', async t => {
  const L = require('../maychoi.js').nap(), ctx = L('globalThis'), goi = [], nghe = {}; let kmTile, tra;
  ctx.setTimeout = (fn, ms) => { const h = setTimeout(fn, Math.min(ms, 5)); h.unref?.(); return h; }; ctx.clearTimeout = clearTimeout;
  ctx.fetch = async p => { goi.push(p.replace(/^\/?api\//, '').split('?')[0]); const j = p.includes('choi') ? { error: 'x', ...tra } : { cfg: { off: [], ...(kmTile && { kmTile }) }, user: { id: 1, name: 'a' }, ver: 1, w: { chip: 1000, live: {}, log: [], prog: {}, played: 0 } }; return { ok: !p.includes('choi'), status: p.includes('choi') ? 400 : 200, json: async () => j }; };
  L('document').documentElement = { dataset: { api: '' } }; L('document').addEventListener = (k, f) => { nghe[k] = f; }; L('document').dispatchEvent = L('document').removeEventListener = () => {}; L('document').head = L('document').body;
  L('var views = {}, leave = () => {}, lobby = () => {}, applyCfg = c => { CFG = c; }; window.onSave = undefined'); L(fs.readFileSync(path.join(__dirname, '../g/net.js'), 'utf8'));
  await nghe.DOMContentLoaded(); await new Promise(r => setTimeout(r, 60)); assert.ok(L('choiMayChu.co()'));
  kmTile = { diem: 10, tile: { taixiu: 87 }, chung: { taixiu: 97.22 }, rieng: [] };
  goi.length = 0; tra = {}; await L("choiMayChu.dat('taixiu', { cua: 'tai', muc: 100, tile: null })"); assert.deepEqual(goi, ['choi']); assert.equal(L('CFG.kmTile'), undefined);
  goi.length = 0; tra = { doiMuc: true }; const r = await L("choiMayChu.dat('taixiu', { cua: 'tai', muc: 100, tile: null })");
  assert.equal(r.ok, false); assert.deepEqual(goi, ['choi', 'state']); assert.equal(L('CFG.kmTile.tile.taixiu'), 87, 'da co muc moi luc bao loi');
});

test('van muc rieng khong vao phep do muc chung: khong tu ngung tro; van muc chung van do', async t => {
  const { app, nguoi, cau, congKm } = await mo(t), a = await nguoi('do_a'), b = await nguoi('do_b'), choi = goiChoi(app), MB = require('../minhbach.js'), CD = require('../dev/caudao.js');
  congKm(a.id); cau({ bat: true, diem: 10 });
  assert.equal((await a.dat(87)).status, 200); assert.equal((await b.dat(null)).status, 200);
  // Van nhieu buoc: dau rieng nam o moi dong cua van
  let r = await datCuoc(app, a, choi, 'caothap', { viec: 'mo', muc: 100, tile: 86 }); assert.equal(r.status, 200, r.json.error);
  const g = r.json.kq.live; r = await datCuoc(app, a, choi, 'caothap', { viec: g.c[0] <= 8 ? 'cao' : 'thap', van: g.van, buoc: g.buoc }); assert.equal(r.status, 200, r.json.error);
  const cb = (p, tro) => app.q('SELECT cb FROM choi_van WHERE pid = ? AND tro = ?').all(p.id, tro).map(x => JSON.parse(x.cb).ap.rieng);
  assert.deepEqual(cb(a, 'taixiu'), [true]); assert.deepEqual(cb(a, 'caothap'), [true, true]); assert.deepEqual(cb(b, 'taixiu'), [undefined]);
  assert.equal(MB.doVan(app.q, { taixiu: 0, caothap: 0 }, {}).taixiu.n, 1); assert.equal(MB.doVan(app.q, { taixiu: 0, caothap: 0 }, {}).caothap, undefined);
  // 40.000 van dung ti le 87% cua nguoi dang nhan khuyen mai (chep nguyen dong that, chi doi ma, chip)
  const chep = (p, he = 179) => { app.db.exec('BEGIN'); app.q(`WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM s WHERE i < 40000)
    INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb, hu, cb, van) SELECT v.pid, 'chep-' || v.pid || '-' || i, v.tro, v.luc, '{}', 100, CASE WHEN i % 1000 < 487 THEN ${he} ELSE 0 END, 0, 0, '{}', NULL, 0, v.cb, 'chep-' || v.pid || '-' || i FROM s, choi_van v WHERE v.pid = ? AND v.tro = 'taixiu'`).run(p.id); app.db.exec('COMMIT'); };
  app.q('UPDATE ngung_tro_bat SET bat = 1').run(); const run = require('../maychoi.js').nap();
  const soi = async () => { const bao = [], cd = CD.gan({ store: app, them: [{ soDo: async () => MB.tinh(app.q, run, { luc: Date.now() }) }], bao: (...x) => bao.push(x) }); await cd.soi(); cd.dong(); return [bao.length, cd.ngungTro()]; };
  chep(a); assert.deepEqual(await soi(), [0, []]);
  // Trang cong khai khong dem van rieng; nhom rieng do dung muc cua no
  const kq = MB.tinh(app.q, run, { luc: Date.now() }); assert.equal(kq.tho.taixiu.n, 1); assert.deepEqual(kq.tho.taixiu.rieng.map(x => [x.khoa, x.n, x.muc]), [['taixiu:87', 40001, [87.01, 87.01]]]);
  chep(b); const [n, ngung] = await soi(); assert.ok(n > 0); assert.deepEqual(ngung, ['taixiu'], 'van o muc chung ma tra 87% thi van phai bat duoc');
});

test('van muc rieng tra lech muc cua chinh no: bao va tu ngung tro, du nhieu van thuong tra dung; dung muc thi khong', async t => {
  const { app, nguoi, cau, congKm } = await mo(t), a = await nguoi('lech_a'), b = await nguoi('lech_b'), MB = require('../minhbach.js'), CD = require('../dev/caudao.js'), run = require('../maychoi.js').nap();
  congKm(a.id); cau({ bat: true, diem: 10 }); assert.equal((await a.dat(87)).status, 200); assert.equal((await b.dat(null)).status, 200); app.q('UPDATE ngung_tro_bat SET bat = 1').run();
  // n van chep tu dong that, moi 1.000 van co 500 van thang duoc he chip: ti le tra he / 200
  const chep = (p, n, he) => app.q(`WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM s WHERE i < ${n})
    INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb, hu, cb, van) SELECT v.pid, 'chep-' || v.pid || '-' || i, v.tro, v.luc, '{}', 100, CASE WHEN i % 2 THEN ${he} ELSE 0 END, 0, 0, '{}', NULL, 0, v.cb, 'chep-' || v.pid || '-' || i FROM s, choi_van v WHERE v.pid = ? AND v.tro = 'taixiu' AND v.ma NOT LIKE 'chep-%'`).run(p.id);
  const xoa = p => app.q("DELETE FROM choi_van WHERE pid = ? AND ma LIKE 'chep-%'").run(p.id), dot = () => app.q('SELECT tro FROM cau_dao').all().map(x => x.tro);
  const soi = async () => { const bao = [], mb = MB.tinh(app.q, run, { luc: Date.now() }), cd = CD.gan({ store: app, them: [{ soDo: async () => mb }], bao: (...x) => bao.push(x) }); await cd.soi(); cd.dong(); return [bao, cd.ngungTro()]; };
  chep(b, 100000, 194); chep(a, 40000, 174); assert.deepEqual(await soi(), [[], []]);
  xoa(a); chep(a, 6000, 240); let [bao, ngung] = await soi(); assert.deepEqual(ngung, ['taixiu'], 'tra 120% o muc rieng 87%'); assert.deepEqual(dot(), ['taixiu:87']);
  assert.match(bao[0][2], /Tài Xỉu \(các ván ở mức riêng 87%\) .*cao hơn mức riêng: đo được 1(19,98|20,01)%.* qua 6\.001 ván, mức riêng 87,01%/); assert.match(bao[1][2], /đang trả cao hơn mức riêng/); assert.doesNotMatch(JSON.stringify(bao), /lech_a/);
  assert.deepEqual([(await soi())[0], MB.tinh(app.q, run).tho.taixiu.rieng.length], [[], 1], 'cung mot dot khong bao lai');
  // Mo lai: chi xet van sau luc mo
  app.q('UPDATE ngung_tro SET co = NULL, mo = ?').run(Date.now()); await new Promise(x => setTimeout(x, 5)); assert.deepEqual((await soi())[1], []);
  // Tra thap hon muc rieng cung bat; het van rieng thi dot cu bo
  app.q('DELETE FROM ngung_tro').run(); xoa(a); chep(a, 40000, 100); [bao, ngung] = await soi(); assert.deepEqual(ngung, ['taixiu']); assert.match(bao.at(-1)[2], /thấp hơn mức riêng/);
  app.q('DELETE FROM choi_van WHERE pid = ?').run(a.id); await soi(); assert.deepEqual(dot(), []);
});

test('nghi thang qua may (datk.js): van mo o muc rieng cao hon thi so voi muc cua van do, khong bao oan', () => {
  const { luatSoi, soiNguoi, chinhMay } = require('../datk.js'), run = require('../maychoi.js').nap(), luat = luatSoi(() => ({ get: () => ({ json: '{}' }), all: () => [] }), run, 0);
  const cao = luat.rMuc('baucua', 99); assert.ok(cao > .985 && cao < 1 && luat.R.baucua < .925); assert.equal(luat.rMuc('baucua', 85), luat.R.baucua, 'thap hon thi giu muc chung'); assert.equal(luat.rMuc('tienlen', 90), undefined);
  assert.equal(run('TILE.nay.baucua'), undefined, 'tra lai muc');
  const van = Array.from({ length: 60000 }, (_, i) => ({ van: 'v' + i, tro: 'baucua', luc: i, dat: 100, tra: i % 2 ? 198 : 0, kb: null })), rieng = new Map(van.map(x => [x.van, cao]));
  assert.ok(chinhMay(soiNguoi(van, [], luat).thu[0], 1), 'doi chieu muc chung thi bi nghi');
  assert.equal(chinhMay(soiNguoi(van, [], luat, new Set(), rieng).thu[0], 1), null);
});

test('kep dung tran cua tro (Sam Loc 98), diem ve luoi 0,5; bang cho quan tri ghi so giam that va tro khong doi', async t => {
  assert.equal(KT.luoi(120, 'samloc'), 98); assert.equal(KT.luoi(120, 'taixiu'), 99); assert.equal(KT.kmDiem(.2), 0); assert.equal(KT.kmDiem(.3), .5);
  const { app, nguoi, cau, congKm } = await mo(t), a = await nguoi('tran_a'); congKm(a.id); cauTile(app, { samloc: 97, taixiu: 90, baucua: 85, baccarat: 95 }); cau({ bat: true, diem: -10 });
  let k = (await a.state()).cfg.kmTile; assert.equal(k.tile.samloc, 98); assert.equal(k.giam.samloc, -1); assert.equal(require('../maychoi.js').nap()(`TILE.kiem(${JSON.stringify(k.tile)})`), '');
  cau({ bat: true, diem: 10 }); k = (await a.state()).cfg.kmTile;
  assert.equal(k.tile.taixiu, 85); assert.equal(k.giam.taixiu, 5, 'cham san: giam that 5 diem'); assert.equal(k.tile.baucua, undefined);
  const qt = KT.gan({ store: { q: app.q, audit() {} }, Err: ErrTest, admin: f => c => f(c), reason: () => 'thử' }).routes['GET /api/admin/qt/kmtile'], r = qt({ query: new URLSearchParams() }), dong = id => r.bang.find(x => x.tro === id);
  assert.deepEqual(dong('taixiu'), { tro: 'taixiu', chung: 90, moi: 85, giam: 5 }); assert.equal(dong('baucua').giam, 0); assert.equal(dong('baccarat').moi, 85, 'quan tri dat muc chung thi co muc de giam');
  for (const id of ['keno', 'tienlen', 'xidach', 'luoi', 'longho']) assert.ok(r.khong.includes(id), id);
  assert.equal(r.bang.length + r.khong.length, require('../server.js').GAMES.length, 'khong sot tro nao');
  for (const x of r.bang) assert.equal(k.tile[x.tro] ?? x.chung, x.moi, `${x.tro}: bang khop muc may chu tinh`);
  assert.equal(qt({ query: new URLSearchParams('diem=2') }).bang.find(x => x.tro === 'taixiu').giam, 2, 'xem truoc so diem chua luu');
});

// Cau chu duoi luat (g/tile.js) theo muc cua van dang do
test('chu duoi luat: van dang do ghi muc luc mo; khac muc chung thi khong con cau "nhu nhau cho moi nguoi"; ban Live theo muc chung', () => {
  const L = require('../maychoi.js').nap();
  L("var ghi = [], luatP = { innerHTML: '', after: x => ghi.push(x) }, than = { querySelectorAll: s => s.startsWith('.rule') ? [luatP] : [], querySelector: s => ghi.find(x => x.className.includes(s.slice(1))) ?? null }; document.createElement = () => ({});");
  // Hop khong co leave/applyCfg nen nap lai g/tile.js sau khi co hai ham do, nhu tren trang
  L("var leave = () => {}, applyCfg = c => { CFG = c; }"); L(fs.readFileSync(path.join(__dirname, '../g/tile.js'), 'utf8').replace('const TILE = (() =>', 'var TILE_MOI = (() =>').replaceAll("$('body')", 'than'));
  L("$('dlg').open = false");
  const chu = (id, cfg, live, dangMo) => { L(`ghi = []; $('dlg').open = ${!!dangMo}; applyCfg(${JSON.stringify({ off: [], ...cfg })}); $('dlg').open = false; w.live = ${JSON.stringify(live ? { [id]: live } : {})}; PLAY.${id}()`); return L("ghi.map(x => x.textContent).join(' | ')"); };
  const km = { diem: 10, tile: { caothap: 86, taixiu: 87 }, chung: { caothap: 96, taixiu: 97.22 }, giam: { caothap: 10, taixiu: 10.22 }, rieng: [] }, van = tile => ({ bet: 100, pot: 100, n: 0, c: [7, 0], may: 1, van: 'v', buoc: 0, ...(tile && { tile }) }), CHUNG = /như nhau cho mọi người/;
  let s = chu('caothap', { kmTile: km }, van()); assert.match(s, /Ván đang dở giữ tỉ lệ trả lúc mở ván: khoảng 96%/); assert.match(s, /Tỉ lệ trả thật của bạn ở trò này: khoảng 86%/); assert.doesNotMatch(s, CHUNG);
  s = chu('caothap', {}, van(86)); assert.match(s, /lúc mở ván: khoảng 86%/); assert.match(s, /Ván sau theo tỉ lệ chung của trò: khoảng 96%/); assert.doesNotMatch(s, CHUNG);
  s = chu('caothap', { kmTile: km }, van(86)); assert.match(s, /lúc mở ván: khoảng 86%/); assert.match(s, /giảm 10 điểm/); assert.doesNotMatch(s, CHUNG);
  s = chu('taixiu', { kmTile: km }); assert.match(s, /khoảng 87%, tỉ lệ chung của trò là 97,22% \(giảm 10,22 điểm/); assert.doesNotMatch(s, CHUNG);
  s = chu('taixiu', {}, null, true); assert.match(s, /vừa đổi/, 'khuyen mai het luc dang mo tro: bang con theo muc cu'); assert.doesNotMatch(s, CHUNG);
  s = chu('taixiu', { tile: { taixiu: 90 } }); assert.match(s, CHUNG); assert.doesNotMatch(s, /của bạn/);
  assert.equal(chu('caothap', {}, van()), ''); s = chu('caothap', { tile: { caothap: 90 } }, van(90)); assert.match(s, CHUNG);
  // Casino Live: bang va muc gui kem la muc chung
  L(`applyCfg({ off: [], kmTile: ${JSON.stringify({ ...km, tile: { roulette: 87.5 } })} })`); assert.equal(L('TILE_MOI.nay.roulette'), 87.5);
  assert.equal(L("TILE_MOI.luatLive('roulette', 'Luật.')"), 'Luật.'); assert.equal(L('TILE_MOI.nay.roulette'), undefined); L('leave()'); assert.equal(L('TILE_MOI.nay.roulette'), 87.5);
});
