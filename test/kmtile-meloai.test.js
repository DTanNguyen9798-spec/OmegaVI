// Me ca: muc chung da o san 85 nen khuyen mai chi giam loai chinh rieng (khoa ca:<tro>:<ca>). Me do van la me o muc rieng: bien lai co dau rieng, muc loai doi giua me thi phai keo luoi.
// Va: soi() khong tinh lai Lieng, Mau Binh o muc rieng vi o DEV PUT /api/save la cua vi.js, khong goi soi()
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), { nap } = require('../maychoi.js'), KT = require('../dev/kmtile.js');
const L = nap(), [c1] = JSON.parse(L("JSON.stringify(luLoai('luoi').map(f => ({ id: f.id, m: f.m })))")), K = `ca:luoi:${c1.id}`, muc = L('luSanhDs()[0].muc[0]');
const V = Math.round(97e4 / c1.m), CHUNG = { luoi: 85, [K]: V }, giam = diem => Math.round((V * c1.m / 1e4 - diem) * 1e4 / c1.m);
const ti = tile => JSON.parse(L(`TILE.ap(${JSON.stringify(tile)}, 'luoi'); { const x = JSON.stringify(luLoai().map(luChet)); TILE.ap({}, 'luoi'); x; }`));
const DOI = [400, 'Tỉ lệ trả vừa đổi. Kéo lưới, đóng trò rồi mở lại.', true], DUOC = [200, undefined, undefined];

async function mo(t, cfg0 = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmloai-')), app = taoDev({ dir, limits: { register: 1000 } });
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const goc = `http://127.0.0.1:${app.server.address().port}`;
  const cfg = x => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), ...x })); cfg({ kmTile: { bat: true, diem: 5 }, ...cfg0 });
  const goi = async (method, p, body, cookie = '') => { const r = await fetch(`${goc}/api/${p}`, { method, headers: { origin: goc, cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, json: await r.json(), ck: r.headers.getSetCookie().at(-1)?.split(';')[0] }; };
  const dk = await goi('POST', 'register', { name: 'me_loai', pass: 'mat-khau-thu-1' }), id = dk.json.user.id;
  app.q("UPDATE players SET w = json_set(w, '$.chip', 2000000), ver = ver + 1 WHERE id = ?").run(id);
  const batDau = () => { const km = Number(app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, 1)").run().lastInsertRowid); app.q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(1, ?, ?, 1000, 1000, 1e9, 0, 'dang', ?)").run(id, km, Date.now()); };
  const dong = () => app.q('SELECT w, ver FROM players WHERE id = ?').get(id), vi = () => JSON.parse(dong().w);
  const choi = (tro, cuoc) => goi('POST', 'choi', { uid: id, ver: dong().ver, ma: crypto.randomUUID(), tro, cuoc }, dk.ck);
  const ban = async tile => { const r = await choi('luoi', { viec: 'ban', dan: [[muc, c1.id, 0]], ti: ti(tile), hu: null }); return [r.status, r.json.error, r.json.doiMuc]; };
  const keo = async () => { assert.equal((await choi('luoi', { viec: 'keo' })).status, 200); return JSON.parse(app.q("SELECT cb FROM choi_van WHERE pid = ? AND json_extract(cuoc, '$.viec') = 'keo' ORDER BY ver DESC").get(id).cb).ap; };
  return { app, cfg, id, batDau, het: () => app.q("UPDATE nr_km SET tt = 'tra' WHERE pid = ?").run(id), vi, dong, choi, ban, keo, luu: w => goi('PUT', 'save', { uid: id, ver: dong().ver, w }, dk.ck) };
}

test('muc chung o san 85, chi loai ca giam: me co dau rieng trong bien lai', async t => {
  const m = await mo(t, { tile: CHUNG }); m.batDau();
  assert.deepEqual(await m.ban({ ...CHUNG, [K]: giam(5) }), DUOC);
  const ap = await m.keo(); assert.deepEqual([ap?.tile, ap?.rieng], [85, true]);
});

test('khuyen mai bat dau, doi diem, het giua me ma chi loai ca doi: phai keo luoi, khong tru chip', async t => {
  const m = await mo(t, { tile: CHUNG }), chan = async tile => { const v = m.vi(); assert.deepEqual(await m.ban(tile), DOI); assert.deepEqual(m.vi(), v); };
  assert.deepEqual(await m.ban(CHUNG), DUOC); m.batDau(); await chan({ ...CHUNG, [K]: giam(5) });
  assert.equal((await m.keo())?.rieng, undefined);
  for (let i = 0; i < 2; i++) assert.deepEqual(await m.ban({ ...CHUNG, [K]: giam(5) }), DUOC, 'muc khong doi thi ban tiep duoc');
  m.cfg({ kmTile: { bat: true, diem: 3 } }); await chan({ ...CHUNG, [K]: giam(3) }); assert.equal((await m.keo()).rieng, true);
  assert.deepEqual(await m.ban({ ...CHUNG, [K]: giam(3) }), DUOC); m.het(); await chan(CHUNG); assert.equal((await m.keo()).rieng, true);
  assert.deepEqual(await m.ban(CHUNG), DUOC); assert.equal((await m.keo())?.rieng, undefined);
});

test('khong co khuyen mai: quan tri doi muc loai ca giua me van ban tiep duoc, me khong co dau rieng', async t => {
  const m = await mo(t, { tile: CHUNG }), moi = { ...CHUNG, [K]: giam(2) };
  assert.deepEqual(await m.ban(CHUNG), DUOC); m.cfg({ tile: moi }); assert.deepEqual(await m.ban(moi), DUOC);
  assert.equal((await m.keo())?.rieng, undefined);
});

test('khuyen mai chi giam loai cua tro khac: me o tro nay khong co dau rieng', () => {
  const store = { q: s => ({ get: () => s.includes('nr_km') ? { 1: 1 } : s.includes('config') ? { json: JSON.stringify({ kmTile: { bat: true, diem: 5 }, tile: CHUNG }) } : undefined, run() {} }) };
  const pub = { tile: { ...CHUNG, mientay: 85 } }; assert.equal(KT.cfgCa(store, pub, 1, 'mientay'), pub); assert.equal(KT.cfgCa(store, pub, 1, 'luoi').tile[K], giam(5));
});

test('Lieng, Mau Binh o muc rieng: DEV luu vi khong qua soi() nen khong co bao lech oan', async t => {
  const m = await mo(t); m.batDau();
  const tile = tro => KT.mucNguoi({ q: m.app.q }, JSON.parse(m.app.q('SELECT json FROM config').get().json), m.id, tro);
  for (const tro of ['lieng', 'maubinh']) {
    const e = tile(tro); assert.ok(e < 95, tro);
    let r = await m.choi(tro, { viec: 'mo', muc: 100, tile: e, hu: null }); assert.equal(r.status, 200, `${tro}: ${r.json.error}`);
    const g = r.json.kq.live; assert.equal(g.tile, e);
    r = await m.choi(tro, { ...(tro === 'lieng' ? { viec: 'theo', muc: 100 } : { viec: 'chot', xep: JSON.parse(L(`JSON.stringify(mbGoiY(${JSON.stringify(g.me)}).flat().map(c => ${JSON.stringify(g.me)}.findIndex(x => x[0] === c[0] && x[1] === c[1])))`)) }), van: g.van, buoc: g.buoc });
    assert.equal(r.status, 200, `${tro}: ${r.json.error}`); assert.ok(m.vi().live[tro].done, tro);
    assert.equal((await m.luu(m.vi())).status, 200);
  }
  assert.deepEqual(m.app.q('SELECT ma, nd FROM nghi_van WHERE pid = ?').all(m.id), []);
});

test('ti le rieng ca nhan, khong co loai chinh rieng: bien lai van ghi ca: {}, khong thi may soi tuong me cu va lay tran 99', async t => {
  const m = await mo(t, { tile: { luoi: 85 } }); KT.tkMuc({ q: m.app.q }, m.id, 'luoi'); m.app.q("INSERT INTO nr_tile_tk VALUES(?, 'luoi', 97)").run(m.id);
  assert.deepEqual(await m.ban({ luoi: 97 }), DUOC); const ap = await m.keo(); assert.deepEqual([ap.tile, ap.rieng, ap.ca], [97, true, {}]);
});
