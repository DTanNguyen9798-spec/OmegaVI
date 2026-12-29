// Nhom van muc rieng cua ban ca co loai chinh rieng (khoa ca:<tro>:<ca>): dev/caudao.js so voi muc that cua chinh nhom do (cb.ap.ca), khong ngung oan, van bat duoc tra cao that. Chi DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), MB = require('../minhbach.js'), CD = require('../dev/caudao.js'), L = require('../maychoi.js').nap();
const [c1] = JSON.parse(L("JSON.stringify(luLoai('luoi').map(f => ({ id: f.id, m: f.m })))")), K = `ca:luoi:${c1.id}`, muc = L('luSanhDs()[0].muc[0]'), V = r => Math.round(r * 1e4 / c1.m);
const CHUNG = { luoi: 85, [K]: V(97) }, PHAO = { luoi: { gia: 3, bat: 2, nhip: 3, phi: 0 } }; // phao kem hon sung thuong: muc phao khong che duoc muc cua vien thuong

async function mo(t, cfg0) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmdoca-')), app = taoDev({ dir, limits: { register: 1000 } }), { q } = app;
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const goc = `http://127.0.0.1:${app.server.address().port}`;
  const cfg = x => q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(q('SELECT json FROM config').get().json), ...x })); cfg({ tile: CHUNG, kmTile: { bat: true, diem: 5 }, ...cfg0 });
  const goi = async (p, body, cookie = '') => { const r = await fetch(`${goc}/api/${p}`, { method: 'POST', headers: { origin: goc, cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, json: await r.json(), ck: r.headers.getSetCookie().at(-1)?.split(';')[0] }; };
  const dk = await goi('register', { name: 'do_ca', pass: 'mat-khau-thu-1' }), id = dk.json.user.id;
  q("UPDATE players SET w = json_set(w, '$.chip', 2000000), ver = ver + 1 WHERE id = ?").run(id);
  const km = Number(q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, 1)").run().lastInsertRowid);
  q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(1, ?, ?, 1000, 1000, 1e9, 0, 'dang', ?)").run(id, km, Date.now());
  const choi = async cuoc => { const r = await goi('choi', { uid: id, ver: q('SELECT ver FROM players WHERE id = ?').get(id).ver, ma: crypto.randomUUID(), tro: 'luoi', cuoc }, dk.ck); assert.equal(r.status, 200, r.json.error); };
  // Mot me that o may chu voi muc tile; tra ve cb cua dong keo luoi
  const me = async tile => {
    const ti = JSON.parse(L(`TILE.ap(${JSON.stringify(tile)}, 'luoi'); { const x = JSON.stringify(luLoai().map(luChet)); TILE.ap({}, 'luoi'); x; }`));
    await choi({ viec: 'ban', dan: [[muc, c1.id, 0]], ti, hu: null }); await choi({ viec: 'keo' });
    const cb = q("SELECT cb FROM choi_van WHERE pid = ? AND json_extract(cuoc, '$.viec') = 'keo' ORDER BY ver DESC").get(id).cb; q('DELETE FROM choi_van').run(); return cb;
  };
  // n me cung cb, moi me dat 100, me le nhan 2 lan r: ti le do dung r%
  const chep = (cb, n, r) => { const ma = crypto.randomUUID(); q(`WITH RECURSIVE s(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM s WHERE i < ${n - 1})
    INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb, hu, cb, van) SELECT ?, ? || i, 'luoi', ?, '{}', 100, CASE WHEN i % 2 THEN ? ELSE 0 END, 0, 0, '{}', NULL, 0, ?, ? || i FROM s`).run(id, ma, Date.now(), 2 * r, cb, ma); };
  q('UPDATE ngung_tro_bat SET bat = 1').run();
  const tinh = () => MB.tinh(q, L), soi = async () => { const bao = [], kq = tinh(), cd = CD.gan({ store: app, them: [{ soDo: async () => kq }], bao: (...x) => bao.push(x) }); await cd.soi(); cd.dong(); return [bao, cd.ngungTro()]; };
  return { q, cfg, me, chep, tinh, soi, xoa: () => { for (const b of ['choi_van', 'ngung_tro', 'cau_dao']) q(`DELETE FROM ${b}`).run(); } };
}

test('loai dat 97 giam con 92: tra dung 92 thi khong bao, khong ngung; tra 97 (khuyen mai khong an) thi ngung', async t => {
  for (const phao of [PHAO, {}]) {
    const m = await mo(t, { phao }), cb = await m.me({ ...CHUNG, [K]: V(92) }); assert.deepEqual(JSON.parse(cb).ap.ca, { [c1.id]: V(92) });
    m.chep(cb, 100000, 92); assert.deepEqual(await m.soi(), [[], []]);
    const [r] = m.tinh().tho.luoi.rieng; assert.deepEqual(r.muc, [85, 92]); assert.equal(r.ten, '85%, loài chỉnh riêng 92%');
    m.xoa(); m.chep(cb, 100000, 97); const [bao, ngung] = await m.soi(); assert.deepEqual(ngung, ['luoi']); assert.match(bao[0][2], /cao hơn mức riêng: đo được 97%.*mức riêng cao nhất 92%/); assert.ok(bao[0][2].length < 300);
  }
});

test('hai so diem khac nhau, cung muc chung 85: hai nhom, nhom muc cao khong che nhom muc thap', async t => {
  const m = await mo(t, { phao: PHAO }), a = await m.me({ ...CHUNG, [K]: V(92) }); m.cfg({ kmTile: { bat: true, diem: 1 } }); const b = await m.me({ ...CHUNG, [K]: V(96) });
  m.chep(a, 100000, 92); m.chep(b, 100000, 96); assert.deepEqual(m.tinh().tho.luoi.rieng.map(r => r.muc[1]).sort(), [92, 96]); assert.deepEqual(await m.soi(), [[], []]);
  m.xoa(); m.chep(a, 100000, 96); m.chep(b, 100000, 96); const [bao, ngung] = await m.soi(); assert.deepEqual(ngung, ['luoi']); assert.equal(bao.filter(x => x[0].startsWith('tra_lech')).length, 1);
});

test('cong diem: loai 97 len 99 tra dung 99 thi khong ngung', async t => {
  const m = await mo(t, { phao: PHAO, kmTile: { bat: true, diem: -5 } }), cb = await m.me({ luoi: 90, [K]: V(99) });
  m.chep(cb, 200000, 99); assert.deepEqual(await m.soi(), [[], []]);
});

test('khong co loai chinh rieng: nhom ghi ca: {}, muc phao cong bo cao hon khong che tra cao that', async t => {
  const m = await mo(t, { tile: { luoi: 95 } }), cb = await m.me({ luoi: 90 }); assert.deepEqual(JSON.parse(cb).ap.ca, {});
  m.chep(cb, 100000, 90); assert.deepEqual(await m.soi(), [[], []]); const [r] = m.tinh().tho.luoi.rieng; assert.deepEqual([r.khoa, r.ten, r.muc, r.phao.muc], ['luoi:90:{}', '90%', [90, 90], [90, 90]]);
  m.xoa(); m.chep(cb, 100000, 95); assert.deepEqual((await m.soi())[1], ['luoi']);
});

test('me ghi truoc khi co cb.ap.ca: khong ngung oan, tra qua 99% van bat', async t => {
  const m = await mo(t, { phao: PHAO }), x = JSON.parse(await m.me({ ...CHUNG, [K]: V(92) })); delete x.ap.ca; const cb = JSON.stringify(x);
  m.chep(cb, 100000, 92); assert.deepEqual(await m.soi(), [[], []]);
  m.xoa(); m.chep(cb, 100000, 110); assert.deepEqual((await m.soi())[1], ['luoi']);
});
