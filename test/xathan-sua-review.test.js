// Sua theo review Xa Than va Boss Lon (DEV): ti gui 13 muc dung thu tu may chu, he so khuyen mai co ldphuong, khong bat no hu cho tro ca them,
// tran he so cua kiem toan theo tung tro, va bang hinh/duong dan dung. Chi DEV.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { taoDev } = require('../dev.js'), { hopLuat: L } = require('../choi.js'), KT = require('../dev/kmtile.js'), { LUAT } = require('../soi.js');
const R = path.join(__dirname, '..');

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xt-sr-')), app = taoDev({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  let cookie = '';
  const goi = async (p, body, method = body ? 'POST' : 'GET') => {
    const r = await fetch(`${goc}/${p}`, { method, body: body && JSON.stringify(body), headers: { ...(body && { 'content-type': 'application/json', origin: goc }), cookie } });
    cookie = r.headers.get('set-cookie')?.split(';')[0] || cookie;
    const chu = await r.text(); let json; try { json = JSON.parse(chu); } catch { }
    return { st: r.status, chu, json };
  };
  return { goi, app };
}

// Chay dev/xathan.js trong may gia (khong co trinh duyet). luLoai('luoi') lay tu may chu de hai ben cung so lieu
function taiClientXathan(luLoaiLuoi, caChet) {
  const win = { tile: () => 955 }; if (caChet) win.caChet = caChet;
  const src = fs.readFileSync(path.join(R, 'dev/xathan.js'), 'utf8');
  new Function('window', 'PLAY', 'GAMES', 'ART', 'TILE', 'luLoai', 'luChet', 'LU_RTP', src)(win, {}, [{ id: 'luoi' }], {}, { caThem() { } }, luLoaiLuoi, undefined, 955);
  return win;
}

test('tiGui trình duyệt: 13 mức đúng thứ tự và trị số như luLoai(xathan).map(luChet) của máy chủ', async t => {
  await mo(t);
  const luLoaiLuoi = id => JSON.parse(L(`JSON.stringify(luLoai(${JSON.stringify(id)}).map(f => ({ id: f.id, m: f.m, max: f.max, wt: f.wt })))`));
  const win = taiClientXathan(luLoaiLuoi);
  const may = JSON.parse(L(`(() => { luVg = 'xathan'; try { return JSON.stringify(luLoai().map(luChet)); } finally { luVg = 'luoi'; } })()`));
  const ids = JSON.parse(L(`(() => { luVg = 'xathan'; try { return JSON.stringify(luLoai().map(f => f.id)); } finally { luVg = 'luoi'; } })()`));
  assert.equal(may.length, 13); assert.deepEqual(win.XATHAN_TI.THU, ids, 'thu tu loai');
  assert.deepEqual(win.XATHAN_TI.tiGui(), may, 'ti gui = luChet may chu');
  // Khong doc muc rieng (caChet): may chu tu choi ca:xathan:* (quantri.js, dev/quantri-tinh.js), nen ca hai ben van cung tile() * 1000 / he so
  const rieng = taiClientXathan(luLoaiLuoi, (id, f) => id === 'xathan' && f === 'ldphuong' ? 5000 : undefined);
  assert.deepEqual(rieng.XATHAN_TI.tiGui(), may, 'co caChet van khong doi tiGui');
});

test('may chu nhan ti gui 13 muc va ban Xa Than co phuong hoang (200); thieu hay thua muc thi 400', async t => {
  const { goi } = await mo(t);
  assert.equal((await goi('api/dev/seed', { n: 1 })).st, 200);
  const pid = (await goi('api/dev/trang')).json.ds[0].id;
  assert.equal((await goi('api/dev/login', { pid })).st, 200);
  const st = (await goi('api/state')).json;
  const luLoaiLuoi = id => JSON.parse(L(`JSON.stringify(luLoai(${JSON.stringify(id)}).map(f => ({ id: f.id, m: f.m, max: f.max, wt: f.wt })))`));
  const ti = taiClientXathan(luLoaiLuoi).XATHAN_TI.tiGui();
  const dan = [[100, 'com', 0], [100, 'rong', 0], [100, 'ldphuong', 0], [100, 'map', 0]];
  const choi = (x, ver, so) => goi('api/choi', { uid: st.user.id, ver, ma: `xathan-sr-${String(so).padStart(8, '0')}`, tro: 'xathan', cuoc: { viec: 'ban', ti: x, hu: null, dan } });
  const ok = await choi(ti, st.ver, 1);
  assert.equal(ok.st, 200, ok.chu);
  assert.equal(ok.json.kq.trung.length >= 0, true);
  assert.equal((await choi(ti.slice(0, 12), ok.json.ver, 2)).st, 400, 'thieu muc phuong hoang');
  assert.equal((await choi([...ti, ti[0]], ok.json.ver, 3)).st, 400, 'thua muc');
});

test('he so khuyen mai cua Xa Than co phuong hoang (300) va khop may chu', async t => {
  await mo(t);
  const he = KT.heSoCa('xathan');
  const may = JSON.parse(L(`JSON.stringify(luLoai('xathan').map(f => [f.id, f.m]))`));
  assert.equal(Object.keys(he).length, 13); assert.equal(he.ldphuong, 300);
  assert.deepEqual(Object.entries(he), may);
});

test('tro ca them (Xa Than, Boss Lon) khong bao gio bat no hu, ke ca khi quan tri bat tay', async t => {
  await mo(t);
  const [hx, hb] = JSON.parse(L(`TILE.ap({ 'hu:xathan': { n: 1000, x: 3, bat: true }, 'hu:bosslon': { n: 1000, x: 3, bat: true } }); JSON.stringify([TILE.hu.xathan ?? null, TILE.hu.bosslon ?? null])`));
  assert.equal(hx, null); assert.equal(hb, null);
  assert.match(L(`TILE.kiem({ 'hu:bosslon': { n: 1000, x: 3, bat: true } }) ?? ''`), /hũ/);
});

test('tran he so cua kiem toan: Xa Than 300, Vung Troi Thep 400, Chien Truong Thep 600, Boss Lon theo he so cao nhat', async t => {
  await mo(t);
  assert.equal(LUAT.xathan[0], 300); assert.equal(LUAT.khongchien[0], 400); assert.equal(LUAT.thietgiap[0], 600);
  assert.equal(LUAT.bosslon[0], 3000);
  assert.equal(LUAT.luoi[0], 150); // Me Luoi Day khong doi
});

test('hinh boss ld*: 7 khung (bo o dau sao; rieng phuong hoang ve lai 48 khung), phuong hoang dau sang trai, khung hong co tau xanh va xe tang', () => {
  const luoi = fs.readFileSync(path.join(R, 'g/luoi.js'), 'utf8'), xa = fs.readFileSync(path.join(R, 'dev/xathan.js'), 'utf8');
  assert.match(luoi, /ldbachtuoc: \[48, /); // bach tuoc: 48 khung boi (nguon/ca_trum.py), dai trung don rieng
  for (const id of ['ldtauxanh', 'ldxetang']) assert.match(luoi, new RegExp(`${id}: \\[7, `), id);
  assert.match(luoi, /ldphuong: \[72, 9, /);
  assert.match(luoi, /Object\.assign\(LU_NHIN, \{ ldbachtuoc: 0, ldphuong: -1, ldtauxanh: -1, ldxetang: -1 \}\)/);
  assert.match(luoi, /const LU_HONG = \['ldtauxanh', 'ldxetang'\]/);
  assert.match(xa, /B\('Phượng Hoàng Lửa', 'ldphuong', 4, \{ nhin: -1 \}\)/);
});

test('tep khung ld* co that: cadev/lop cho cac hinh ld*, xathan/ldphuong.webp; canho khong co tep ld*', () => {
  const A = path.join(R, 'assets/generated');
  for (const n of ['ldbachtuoc', 'ldbachtuocb', 'ldbachtuoch', 'ldbachtuocz', 'ldtauxanh', 'ldtauxanhb', 'ldtauxanhh', 'ldxetang', 'ldxetangb', 'ldxetangh']) assert.ok(fs.existsSync(path.join(A, 'cadev/lop', n + '.webp')), n);
  assert.ok(fs.existsSync(path.join(A, 'xathan/ldphuong.webp')));
  const tile = fs.readFileSync(path.join(R, 'g/tile.js'), 'utf8');
  assert.match(tile, /h === 'ldphuong' \? `\/dev\/xathan\/\$\{h\}\.webp`/);
  assert.doesNotMatch(fs.readFileSync(path.join(R, 'g/luoi.js'), 'utf8'), /canho\/lop\/ldbachtuoc/);
});
