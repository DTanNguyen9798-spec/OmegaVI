// Khuyen mai nap tang ti le thua (dev/kmtile.js, choi.js phi, dev.js, server.js trang state): chi ban DEV
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), KT = require('../dev/kmtile.js'), { setAdmin } = require('../server.js');

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmtile-')), app = taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  const nguoi = async (name, chip = 100000) => {
    const r = await goi('POST', 'register', { name, pass: 'mat-khau-thu-1' }), id = r.json.user.id;
    app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip, id);
    const o = { id, ck: r.ck, ver: r.json.ver, w: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w) };
    o.dat = async (them = {}) => { const x = await goi('POST', 'choi', { uid: id, ver: o.ver, ma: crypto.randomUUID(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 1000 }, ...them }, r.ck); if (typeof x.json.ver === 'number') o.ver = x.json.ver; return x; }; // ver tang moi lan dat
    o.state = () => goi('GET', 'state', undefined, r.ck);
    return o;
  };
  // Cau hinh kmTile (ghi thang vao config, nhu quan tri luu)
  const cau = kmTile => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), kmTile }));
  // Cap mot khuyen mai nap dang chay cho nguoi choi (cung dieu kien dangCua trong khuyennap.js)
  const congKm = pid => {
    const km = Number(app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, ?)").run(Date.now()).lastInsertRowid);
    app.q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1000, 0, 'dang', ?)").run(crypto.randomInt(1e9), pid, km, Date.now());
  };
  const sumVan = pid => app.q('SELECT COALESCE(SUM(tra - dat), 0) s FROM choi_van WHERE pid = ?').get(pid).s;
  return { app, goi, nguoi, cau, congKm, sumVan };
}

test('kmTile: gia tri, bat/tat, phi (ham thuan)', () => {
  assert.equal(KT.kmDiem(50), 10); assert.equal(KT.kmDiem(-50), -10); assert.equal(KT.kmDiem(2.5), 2.5);
  assert.equal(KT.kmDiem('3'), 0); assert.equal(KT.kmDiem(NaN), 0); assert.equal(KT.kmDiem(undefined), 0);
  assert.deepEqual(KT.kmCau({}), { bat: false, diem: 0 });
  assert.deepEqual(KT.kmCau({ kmTile: { bat: 'co', diem: 3 } }), { bat: false, diem: 3 }); // bat phai la true that
  assert.deepEqual(KT.kmCau({ kmTile: { bat: true, diem: 50 } }), { bat: true, diem: 10 });
  assert.equal(KT.phiCuoc(1000, 2), 20); assert.equal(KT.phiCuoc(1000, 0), 0); assert.equal(KT.phiCuoc(1000, -2), -20);
  assert.equal(KT.phiCuoc(0, 5), 0); assert.equal(KT.phiCuoc(999, 2.5), 25);
});

test('kmTile: diemNguoi chi cho nguoi dang nhan khuyen mai, va chi khi bat', () => {
  const co = { q: () => ({ get: () => ({ x: 1 }) }) }, khong = { q: () => ({ get: () => undefined }) };
  assert.equal(KT.diemNguoi(co, { kmTile: { bat: false, diem: 5 } }, 1), 0, 'tat thi khong tinh');
  assert.equal(KT.diemNguoi(khong, { kmTile: { bat: true, diem: 5 } }, 1), 0, 'khong co khuyen mai thi khong tinh');
  assert.equal(KT.diemNguoi(co, { kmTile: { bat: true, diem: 5 } }, 1), 5);
  assert.equal(KT.diemNguoi(co, { kmTile: { bat: true, diem: 50 } }, 1), 10, 'ep ve 10');
  assert.equal(KT.diemNguoi(co, {}, 1), 0, 'chua co cau hinh thi mac dinh tat');
});

test('kmTile tat (mac dinh): nguoi co khuyen mai van khong bi tru them; so chip khop so van', async t => {
  const { nguoi, congKm, sumVan } = await mo(t), a = await nguoi('km_tat', 100000); congKm(a.id);
  let chip = 100000;
  // Nguoi co khuyen mai bi tran 100 chip moi van (khuyennap.js tranVan): dat 100 cho dung luat
  for (let i = 0; i < 12; i++) { const r = await a.dat({ cuoc: { cua: i % 2 ? 'tai' : 'xiu', muc: 100 } }); assert.equal(r.status, 200, JSON.stringify(r.json)); chip += r.json.tra - 100; }
  assert.equal(a.w().chip, chip); assert.equal(sumVan(a.id), chip - 100000);
});

test('kmTile bat: nguoi dang nhan khuyen mai thua them 10% cuoc moi lan; nguoi khong co thi nhu cu', async t => {
  const { app, nguoi, cau, congKm, sumVan } = await mo(t), a = await nguoi('km_co', 100000), b = await nguoi('km_khong', 100000);
  congKm(a.id); cau({ bat: true, diem: 10 });
  let ca = 100000, cb = 100000;
  for (let i = 0; i < 12; i++) {
    const cua = i % 2 ? 'tai' : 'xiu';
    const ra = await a.dat({ cuoc: { cua, muc: 100 } }), rb = await b.dat({ cuoc: { cua, muc: 1000 } });
    assert.equal(ra.status, 200, JSON.stringify(ra.json)); assert.equal(rb.status, 200);
    ca += ra.json.tra - 100; cb += rb.json.tra - 1000; // tra cua may chu da tru phi 10 chip (10% cua 100)
  }
  assert.equal(a.w().chip, ca, 'nguoi co khuyen mai: tru them 100 moi van'); assert.equal(b.w().chip, cb, 'nguoi khong co: khong doi');
  assert.equal(sumVan(a.id), ca - 100000, 'so van khop so chip'); assert.equal(sumVan(b.id), cb - 100000);
  assert.equal(app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ?').get(a.id).n, 12);
});

test('kmTile bat: khong du chip tinh ca phi thi bao loi, khong tru am', async t => {
  // Dat 100, phi 10: can 110 chip. Co 105 thi khong duoc dat, co 110 thi duoc
  const { nguoi, cau, congKm } = await mo(t), a = await nguoi('km_thieu', 105); congKm(a.id); cau({ bat: true, diem: 10 });
  const r = await a.dat({ cuoc: { cua: 'tai', muc: 100 } });
  assert.equal(r.status, 400); assert.equal(r.json.thieu, true); assert.equal(a.w().chip, 105);
  const b = await nguoi('km_du', 110); congKm(b.id);
  const r2 = await b.dat({ cuoc: { cua: 'tai', muc: 100 } });
  assert.equal(r2.status, 200); assert.ok(b.w().chip >= 0);
});

test('kmTile bat: diem nhap qua 10 duoc ep ve 10 khi tinh phi', async t => {
  const { nguoi, cau, congKm } = await mo(t), a = await nguoi('km_ep', 100000); congKm(a.id); cau({ bat: true, diem: 50 });
  const r = await a.dat({ cuoc: { cua: 'tai', muc: 100 } });
  assert.equal(r.status, 200); assert.equal(a.w().chip, 100000 + r.json.tra - 100, 'tra da tru phi'); assert.equal(r.json.tra <= 200, true);
});

test('kmTile bat: trang state chi gui kem kmDiem cho nguoi dang nhan khuyen mai', async t => {
  const { nguoi, cau, congKm } = await mo(t), a = await nguoi('km_st', 1000), b = await nguoi('km_st2', 1000);
  congKm(a.id); cau({ bat: true, diem: 4 });
  assert.equal((await a.state()).json.cfg.kmDiem, 4);
  assert.equal('kmDiem' in (await b.state()).json.cfg, false);
  cau({ bat: false, diem: 4 });
  assert.equal('kmDiem' in (await a.state()).json.cfg, false, 'tat thi khong gui');
});

test('kmTile bat, tro nhieu buoc (roulette): phi cung ap cho nguoi co khuyen mai, khop so chip va so van', async t => {
  const { app, nguoi, cau, congKm, sumVan } = await mo(t), a = await nguoi('km_rou', 100000), b = await nguoi('km_rou2', 100000);
  congKm(a.id); cau({ bat: true, diem: 10 });
  let ca = 100000, cb = 100000;
  for (let i = 0; i < 10; i++) {
    const ra = await a.dat({ tro: 'roulette', cuoc: { viec: 'mo', cua: { red: 100 } } }), rb = await b.dat({ tro: 'roulette', cuoc: { viec: 'mo', cua: { red: 100 } } });
    assert.equal(ra.status, 200, JSON.stringify(ra.json)); assert.equal(rb.status, 200, JSON.stringify(rb.json));
    ca += ra.json.tra - 100; cb += rb.json.tra - 100; // tra cua nguoi co khuyen mai da tru 10 chip phi
  }
  assert.equal(a.w().chip, ca); assert.equal(b.w().chip, cb);
  assert.equal(sumVan(a.id), ca - 100000); assert.equal(sumVan(b.id), cb - 100000);
  // Phi tinh ca khi thua: neu tra 0 thi chip vẫn giảm ít nhất 110 (dat 100 + phi 10)
  const c = await nguoi('km_rou3', 105); congKm(c.id);
  const rc = await c.dat({ tro: 'roulette', cuoc: { viec: 'mo', cua: { red: 100 } } });
  assert.equal(rc.status, 400); assert.equal(rc.json.thieu, true); assert.equal(c.w().chip, 105);
});

test('kmTile bat: kiem "Ti le tra vua doi" van dung muc chung, khong bi lech vi phi', async t => {
  const { app, nguoi, cau, congKm } = await mo(t), a = await nguoi('km_tile', 100000); congKm(a.id); cau({ bat: true, diem: 10 });
  app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), tile: { taixiu: 90 } }));
  const dung = await a.dat({ cuoc: { cua: 'tai', muc: 100, tile: 90 } });
  assert.equal(dung.status, 200, JSON.stringify(dung.json));
  const sai = await a.dat({ cuoc: { cua: 'tai', muc: 100, tile: 85 } });
  assert.equal(sai.status, 400); assert.match(sai.json.error, /Tỉ lệ trả vừa đổi/);
});

test('kmTile: quan tri luu bat tat va diem (chu); diem ngoai khoang bi ep, khong bao loi; luu giong thi bao', async t => {
  const { app, goi, cau } = await mo(t), MK = 'mat-khau-thu-1';
  await setAdmin(app, 'chu_km', MK); app.q("UPDATE admins SET vai = 'chu' WHERE name = 'chu_km'").run();
  const ad = await goi('POST', 'admin/login', { name: 'chu_km', pass: MK });
  assert.equal(ad.status, 200);
  const ck = ad.ck, ly = 'thử nghiệm khuyến mãi';
  const xem0 = await goi('GET', 'admin/qt/kmtile', undefined, ck);
  assert.equal(xem0.status, 200); assert.deepEqual(xem0.json.kmTile, { bat: false, diem: 0 }); assert.deepEqual(xem0.json.gioiHan, { min: -10, max: 10, buoc: 0.5 });
  const luu = await goi('POST', 'admin/qt/kmtile', { bat: true, diem: 50, reason: ly, key: 'kmtile-thu-1' }, ck);
  assert.equal(luu.status, 200, JSON.stringify(luu.json)); assert.deepEqual(luu.json.kmTile, { bat: true, diem: 10 });
  assert.deepEqual(KT.kmCau(JSON.parse(app.q('SELECT json FROM config').get().json)), { bat: true, diem: 10 });
  const giong = await goi('POST', 'admin/qt/kmtile', { bat: true, diem: 10, reason: ly, key: 'kmtile-thu-2' }, ck);
  assert.equal(giong.status, 400);
  assert.equal(app.q("SELECT action FROM audit WHERE action LIKE 'Đổi khuyến mãi%' ORDER BY rowid DESC LIMIT 1").get().action, 'Đổi khuyến mãi tỉ lệ thua');
  const ko = await goi('POST', 'admin/qt/kmtile', { bat: 'co', diem: 3, reason: ly, key: 'kmtile-thu-3' }, ck);
  assert.equal(ko.status, 400);
});
