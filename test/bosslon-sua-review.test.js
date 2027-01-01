// Boss Lon (chi DEV), sua theo review: (1) nổ hũ mặc định bỏ qua Boss Lon; (2) sổ chip tính Boss Lon; (3) tỉ lệ riêng và khuyến mãi áp cho Boss Lon; (4) quản trị có nút Boss Lon.
const test = require('node:test'), assert = require('node:assert'), crypto = require('node:crypto'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { taoDev } = require('../dev.js'), { setAdmin } = require('../server.js'), KT = require('../dev/kmtile.js'), { hopLuat: L } = require('../choi.js');
const { batHuMacDinh } = require('../dev/nohu-macdinh.js'), { BOSS_LOAI } = require('../dev/boss-lon.js');
const R = path.join(__dirname, '..');
const MK = 'mat-khau-quan-tri-review';
// n vien muc 100 vao mot boss dang o phong san Sanh Thuong (may chu bat buoc ma boss that)
const loat = (app, n) => { const phong = app.boss.phong('thuong'); phong.nhip(Date.now() + 3600000 * ++gio); const b = phong.con.find(x => x.song && x.trong) ?? phong.con.find(x => x.song); return { dan: Array(n).fill([100, b.f.id, 0]), con: Array(n).fill(b.cid) }; };
let gio = 0;

// Mot tap muc tra cua moi vien Boss Lon ma may chu ap (nhu banCa). muc undefined = ban chung
const TI = muc => JSON.parse(L(`(() => { luVg = 'bosslon'; TILE.ap(${JSON.stringify(muc === undefined ? {} : { bosslon: muc })}, 'bosslon'); try { return JSON.stringify(luLoai().map(luChet)); } finally { TILE.ap({}, 'bosslon'); luVg = 'luoi'; } })()`));

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'blr-')), app = taoDev({ dir, limits: { register: 1000 } });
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
  const cau = kmTile => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), kmTile }));
  const congKm = pid => {
    const km = Number(app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, ?)").run(Date.now()).lastInsertRowid);
    app.q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1000, 0, 'dang', ?)").run(crypto.randomInt(1e9), pid, km, Date.now());
  };
  return { goi, app, store: { q: app.q }, cau, congKm };
}

// Dang nhap mot nguoi choi, bat dau mot phien ban ca Boss Lon (tro 'bosslon'), tra ve ket qua may chu
async function ban(goi, app, pid, ti, dan) {
  assert.equal((await goi('api/dev/login', { pid })).st, 200);
  const st = (await goi('api/state')).json;
  return goi('api/choi', { uid: st.user.id, ver: st.ver, ma: crypto.randomUUID(), tro: 'bosslon', cuoc: { viec: 'ban', ti, hu: null, ...loat(app, dan?.length ?? 1) } });
}

test('(1) nổ hũ mặc định bỏ qua Boss Lớn: không có hu:bosslon, bắn với hu:null vẫn 200, đổi tỉ lệ trò khác vẫn được', async t => {
  const { goi, app } = await mo(t);
  assert.equal((await goi('api/dev/seed', { n: 1 })).st, 200);
  const pid = (await goi('api/dev/trang')).json.ds[0].id;
  const bat = batHuMacDinh(app), tile = JSON.parse(app.q('SELECT json FROM config').get().json).tile ?? {};
  assert.ok(!bat.includes('bosslon') && !bat.includes('xathan'), 'Boss Lon va Xa Than khong duoc bat no hu');
  assert.ok(!('hu:bosslon' in tile) && !('hu:xathan' in tile), 'khong ghi khoa hu cua tro ban ca');
  assert.ok(bat.includes('taixiu'), 'tro khac van duoc bat');
  // Client gui hu:null cho Boss Lon: truoc khi sua, khoa hu:bosslon lam lenh nay bi 400 "Ti le tra vua doi"
  const r = await ban(goi, app, pid, TI(undefined));
  assert.equal(r.st, 200, r.chu);
  // Quan tri doi ti le mot tro khac van duoc (kiem tra ca bang tile khong con khoa cua Boss Lon)
  await setAdmin(app, 'sep', MK);
  assert.equal((await goi('api/admin/login', { name: 'sep', pass: MK })).st, 200);
  const doi = await goi('api/admin/qt/tile', { doi: { taixiu: 96 }, reason: 'thu nghiem review', key: crypto.randomUUID() });
  assert.equal(doi.st, 200, doi.chu);
});

test('(2) sổ chip: sau khi bắn và kéo Boss Lớn, chip + cho + live = so_chip', async t => {
  const { goi, app } = await mo(t);
  assert.equal((await goi('api/dev/seed', { n: 1 })).st, 200);
  const pid = (await goi('api/dev/trang')).json.ds[0].id;
  app.q('INSERT OR REPLACE INTO nr_dk(pid, can, da) VALUES(?, 1000000000, 0)').run(pid);
  const ti = TI(undefined);
  assert.equal((await goi('api/dev/login', { pid })).st, 200);
  let st = (await goi('api/state')).json, ver = st.ver;
  const r = await goi('api/choi', { uid: st.user.id, ver, ma: crypto.randomUUID(), tro: 'bosslon', cuoc: { viec: 'ban', ti, hu: null, ...loat(app, 10) } });
  assert.equal(r.st, 200, r.chu); ver = r.json.ver;
  const keo = await goi('api/choi', { uid: st.user.id, ver, ma: crypto.randomUUID(), tro: 'bosslon', cuoc: { viec: 'keo' } });
  assert.equal(keo.st, 200, keo.chu);
  assert.deepEqual(app.q('SELECT pid FROM so_du WHERE chip <> so_chip - cho - live').all(), [], 'so chip khop');
  // Cho cac lenh ghi so theo tro: Boss Lon phai co mot dong trong so tro (khong bi bo sot)
  assert.ok(app.q("SELECT COUNT(*) n FROM tro_nguoi WHERE tro = 'bosslon'").get().n >= 1, 'so theo tro ghi Boss Lon');
});

test('(3) tỉ lệ Boss Lớn: rieng 90 ap, khuyen mai -5 ap, khong co gi thi 95,5', async t => {
  const { goi, app, store, cau, congKm } = await mo(t);
  assert.equal((await goi('api/dev/seed', { n: 2 })).st, 200);
  const [A, B] = (await goi('api/dev/trang')).json.ds.map(x => x.id);
  const tile = pid => KT.mucNguoi(store, JSON.parse(app.q('SELECT json FROM config').get().json), pid, 'bosslon');
  assert.equal(tile(A), undefined, 'khong rieng, khong khuyen mai: theo ban chung 95,5');
  KT.tkMuc(store, A, 'bosslon');
  app.q("INSERT OR REPLACE INTO nr_tile_tk(pid, tro, muc) VALUES(?, 'bosslon', 90)").run(A);
  assert.equal(tile(A), 90, 'ti le rieng 90 ap cho Boss Lon');
  // Ban that: nguoi rieng 90 ban theo 90 duoc, theo 95,5 bi 400; nguoi khong rieng thi nguoc lai
  assert.equal((await ban(goi, app, A, TI(undefined))).st, 400, 'rieng 90 khong ban theo 95,5');
  assert.equal((await ban(goi, app, A, TI(90))).st, 200, 'rieng 90 ban theo 90');
  assert.equal((await ban(goi, app, B, TI(undefined))).st, 200, 'nguoi khong rieng van 95,5');
  app.q("DELETE FROM nr_tile_tk WHERE pid = ? AND tro = 'bosslon'").run(A);
  cau({ bat: true, diem: 5 }); congKm(A);
  assert.equal(tile(A), 90.5, 'khong rieng, khuyen mai -5: 95,5 - 5 = 90,5');
});

test('(4) quản trị: trang Trò bắn có nút đóng/mở Boss Lớn, báo cáo và lịch sử có tên "Boss Lớn"', () => {
  const ban = fs.readFileSync(path.join(R, 'dev/ban-quantri.js'), 'utf8'), qt = fs.readFileSync(path.join(R, 'quantri.js'), 'utf8'), toi = fs.readFileSync(path.join(R, 'dev/toi.js'), 'utf8');
  assert.match(ban, /bosslon: 'Boss Lớn'/); assert.match(ban, /dongTro\('bosslon'/);
  assert.match(qt, /\['bosslon', 'Boss Lớn'\]/); assert.match(qt, /\{ id: 'bosslon' \}/);
  assert.match(toi, /bosslon: 'Boss Lớn'/);
});
