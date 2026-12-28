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
