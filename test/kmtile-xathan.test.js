// Xa Than (ban ca, dev/xathan-may-chu.js) trong ti le tra rieng va khuyen mai giam ti le (dev/kmtile.js, g/tile.js caThem). Chi DEV.
// Truoc day Xa Than khong co trong GOC/CA nen mucNguoi tra undefined, va TILE.TRO.xathan chua dang ky nen TILE.ap bo qua muc: luon 95,5.
const test = require('node:test'), assert = require('node:assert'), crypto = require('node:crypto'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { taoDev } = require('../dev.js'), KT = require('../dev/kmtile.js'), { hopLuat: L } = require('../choi.js');

// Mot tap cac muc tra cua moi vien Xa Than ma may chu ap (nhu banCa: TILE.ap cua tro, roi luChet). muc undefined = ban chung
const TI = muc => JSON.parse(L(`(() => { luVg = 'xathan'; TILE.ap(${JSON.stringify(muc === undefined ? {} : { xathan: muc })}, 'xathan'); try { return JSON.stringify(luLoai().map(luChet)); } finally { TILE.ap({}, 'xathan'); luVg = 'luoi'; } })()`));
// Chi goi sau khi mo() (taoDev dang ky Xa Than vao sandbox), khong goi luc nap tep
const HE = () => JSON.parse(L(`JSON.stringify(luLoai('xathan').map(f => f.m))`));
const TIS = () => ({ KHONG_DOI: TI(undefined), MUC90: TI(90), MUC85: TI(85), MUC905: TI(90.5) });

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmx-')), app = taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  let cookie = '';
  const goi = async (p, body, method = body ? 'POST' : 'GET') => {
    const r = await fetch(`${goc}/${p}`, { method, body: body && JSON.stringify(body), headers: { ...(body && { 'content-type': 'application/json', origin: goc }), cookie } });
    cookie = r.headers.get('set-cookie')?.split(';')[0] || cookie;
    const chu = await r.text(); let json; try { json = JSON.parse(chu); } catch { }
    return { st: r.status, chu, json };
  };
  // Cau hinh giam ti le va cap khuyen mai nap dang chay cho mot nguoi (nhu test/kmtile.test.js)
  const cau = kmTile => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), kmTile }));
  const congKm = pid => {
    const km = Number(app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, ?)").run(Date.now()).lastInsertRowid);
    app.q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1000, 0, 'dang', ?)").run(crypto.randomInt(1e9), pid, km, Date.now());
  };
  return { goi, app, store: { q: app.q }, cau, congKm };
}

test('bang tra Xa Than: 12 cho he so cua Me Luoi Day cong boss phuong hoang, va ban chung 95,5 (khong tu dat)', async t => {
  await mo(t);
  const he = HE(), { KHONG_DOI, MUC90 } = TIS();
  assert.equal(he.length, 13); assert.equal(he[12], 300); // 12 cho nhu Me Luoi Day, cong boss phuong hoang he so 300 (test/luoi-boss.test.js)
  assert.equal(JSON.parse(L(`JSON.stringify(TILE.TRO.xathan ? 'co' : 'thieu')`)), 'co');
  assert.deepEqual(KHONG_DOI, he.map(m => 955 * 1000 / m));
  assert.deepEqual(MUC90, he.map(m => 900 * 1000 / m));
});

test('mucNguoi Xa Than: khong muc thi undefined (ban chung 95,5); ti le rieng 90 ra 90; khuyen mai -5 tru tren muc rieng', async t => {
  const { goi, app, store, cau, congKm } = await mo(t);
  assert.equal((await goi('api/dev/seed', { n: 1 })).st, 200);
  const pid = (await goi('api/dev/trang')).json.ds[0].id;
  const tile = () => KT.mucNguoi(store, JSON.parse(app.q('SELECT json FROM config').get().json), pid, 'xathan');
  assert.equal(tile(), undefined, 'khong rieng, khong khuyen mai: theo ban chung');
  KT.tkMuc(store, pid, 'xathan'); // tao bang nr_tile_tk neu chua co
  app.q("INSERT OR REPLACE INTO nr_tile_tk(pid, tro, muc) VALUES(?, 'xathan', 90)").run(pid);
  assert.equal(tile(), 90, 'ti le rieng 90 ap cho Xa Than');
  cau({ bat: true, diem: 5 }); congKm(pid);
  assert.equal(tile(), 85, 'rieng 90 giam 5 diem = 85');
  app.q("DELETE FROM nr_tile_tk WHERE pid = ? AND tro = 'xathan'").run(pid);
  assert.equal(tile(), 90.5, 'khong rieng, khuyen mai -5: 95,5 - 5 = 90,5');
});

test('may chu Xa Than ban theo dung muc cua tung nguoi: rieng 90, khuyen mai -5, va khong muc thi 95,5', async t => {
  const { goi, app, store, cau, congKm } = await mo(t), { KHONG_DOI, MUC90, MUC85, MUC905 } = TIS();
  assert.equal((await goi('api/dev/seed', { n: 2 })).st, 200);
  const [A, B] = (await goi('api/dev/trang')).json.ds.map(x => x.id);
  let so = 0;
  // Dang nhap nguoi do, dat mot vien tren Xa Than voi bang ti le gui kem; may chu phai chap nhan dung muc cua nguoi do
  const ban = async (pid, ti) => {
    assert.equal((await goi('api/dev/login', { pid })).st, 200);
    const st = (await goi('api/state')).json;
    return goi('api/choi', { uid: st.user.id, ver: st.ver, ma: crypto.randomUUID(), tro: 'xathan', cuoc: { viec: 'ban', ti, hu: null, dan: [[100, 'com', 0]] } });
  };
  // Giai doan 1: chua co khuyen mai
  KT.tkMuc(store, A, 'xathan');
  app.q("INSERT OR REPLACE INTO nr_tile_tk(pid, tro, muc) VALUES(?, 'xathan', 90)").run(A);
  let r = await ban(A, KHONG_DOI);
  assert.equal(r.st, 400, 'nguoi rieng 90 khong duoc ban theo 95,5');
  assert.match(r.chu, /Tỉ lệ trả vừa đổi/);
  assert.equal((await ban(A, MUC90)).st, 200, 'nguoi rieng 90 ban theo 90');
  assert.equal((await ban(B, KHONG_DOI)).st, 200, 'nguoi khong rieng: van 95,5');
  assert.equal((await ban(B, MUC90)).st, 400, 'nguoi khong rieng khong duoc ban theo 90');
  // Doi muc giua me thi may chu bat keo luoi truoc (banCa: 'Ti le tra vua doi'): ket me cu cua ca hai
  const keo = async pid => {
    assert.equal((await goi('api/dev/login', { pid })).st, 200);
    const st = (await goi('api/state')).json;
    const k = await goi('api/choi', { uid: st.user.id, ver: st.ver, ma: crypto.randomUUID(), tro: 'xathan', cuoc: { viec: 'keo' } });
    assert.equal(k.st, 200, k.chu);
  };
  await keo(A); await keo(B);
  // Giai doan 2: khuyen mai giam 5 diem cho ca hai
  cau({ bat: true, diem: 5 }); congKm(A); congKm(B);
  const r85 = await ban(A, MUC85); assert.equal(r85.st, 200, 'rieng 90 - 5 = 85: ' + r85.chu);
  assert.equal((await ban(A, MUC90)).st, 400, 'khong con 90 khi co khuyen mai');
  assert.equal((await ban(B, MUC905)).st, 200, 'khong rieng, khuyen mai -5: 90,5');
});
