// Khuyen mai nap tang ti le thua (dev/kmtile.js) tren ban ca (choi.js banCa): moi loat tru phi tich luy tren tong cuoc cua me, lich su va so khop chip
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), { CA_TRO, theoCa, hopLuat } = require('../choi.js'), KT = require('../dev/kmtile.js');

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmca-')), app = taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  const nguoi = async (name, chip) => {
    const r = await goi('POST', 'register', { name, pass: 'mat-khau-thu-1' }), id = r.json.user.id;
    app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip, id);
    return {
      id, ck: r.ck, chip: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip,
      choi: async (tro, cuoc) => { const x = await goi('POST', 'choi', { uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, ma: crypto.randomUUID(), tro, cuoc }, r.ck); assert.equal(x.status, 200, `${tro}: ${x.json.error}`); return x.json; },
      me: tro => JSON.parse(app.q('SELECT g FROM choi_do WHERE pid = ? AND tro = ?').get(id, tro).g).me,
      log: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w).log,
    };
  };
  const cau = kmTile => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), kmTile }));
  const congKm = pid => {
    const km = Number(app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, ?)").run(Date.now()).lastInsertRowid);
    app.q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1000, 0, 'dang', ?)").run(crypto.randomInt(1e9), pid, km, Date.now());
  };
  return { app, goi, nguoi, cau, congKm };
}

test('kmTile bat, ban ca: moi van tru phi tren cuoc cua me; chip khop tien tra; keo luoi thi lich su khop chip', async t => {
  const { app, goi, nguoi, cau, congKm } = await mo(t), a = await nguoi('kt_ca', 1e6);
  congKm(a.id); cau({ bat: true, diem: 10 });
  const tro = CA_TRO[0];
  // Mot loat ban mot vien (cung cach test/choi-cudev.test.js dung)
  const ban = () => theoCa(tro, {}, () => JSON.parse(hopLuat("JSON.stringify({ viec: 'ban', ti: luLoai().map(luChet), hu: null, dan: [[luSanhDs()[0].muc[0], luLoai()[0].id, 0]] })")));
  // Muc nho nhat cua ban la 100 = tran cuoc cua nguoi co khuyen mai trong mot van, nen moi van mot loat, roi keo luoi
  for (let i = 0; i < 3; i++) {
    const truoc = a.chip();
    const x = await goi('POST', 'choi', { uid: a.id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(a.id).ver, ma: crypto.randomUUID(), tro, cuoc: ban() }, a.ck);
    assert.equal(x.status, 200, x.json.error);
    assert.equal(a.chip(), truoc + x.json.tra - x.json.dat, `van ${i}: chip = tien sau phi tru cuoc`);
    const me = a.me(tro);
    assert.equal(me.km, 10, 'diem khuyen mai duoc giu cho ca me');
    assert.equal(me.kmPhi, KT.phiCuoc(me.bet, 10), `van ${i}: phi = round(cuoc x diem)`);
    await a.choi(tro, { viec: 'keo' });
    const sau = a.log()[0];
    assert.equal(sau[0], tro, 'ghi lich su cho tro ban ca');
    assert.equal(sau[1], a.chip() - truoc, `van ${i}: lich su (net sau phi) khop chip thay doi cua ca me`);
  }
});
