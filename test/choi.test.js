const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { LUAT } = require('../choi.js');

async function mo(t, tao = taoDev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-choi-')), app = tao({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  const nguoi = async (name, chip = 1000) => {
    const r = await goi('POST', 'register', { name, pass: 'mat-khau-thu-1' }), id = r.json.user.id;
    app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip, id);
    const o = { id, ck: r.ck, ver: r.json.ver, w: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w) };
    o.dat = (them = {}) => goi('POST', 'choi', { uid: id, ver: o.ver, ma: crypto.randomUUID(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 }, ...them }, r.ck);
    return o;
  };
  return { app, goi, nguoi };
}

test('ban LIVE khong co duong nay', async t => {
  const { app, goi } = await mo(t, create);
  assert.equal((await goi('POST', 'choi', {})).status, 404); assert.ok(!app.routes['POST /api/choi']);
});

test('luat tai xiu: dem het 216 ket qua', () => {
  const L = LUAT.taixiu, tong = { tai: 0, xiu: 0 };
  for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) for (let c = 1; c < 7; c++) for (const cua of ['tai', 'xiu']) tong[cua] += L.tra({ cua, muc: 10 }, [a, b, c]);
  assert.deepEqual(tong, { tai: 105 * 20, xiu: 105 * 20 });
  let i = 0; assert.deepEqual(L.rut(n => (assert.equal(n, 6), i++)), [1, 2, 3]);
});

test('may chu tru, tra, dem van; so chip luon khop so sach', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_1', 100000);
  let chip = 100000;
  for (let i = 0; i < 60; i++) {
    const r = await a.dat({ cuoc: { cua: i % 2 ? 'tai' : 'xiu', muc: 500 } });
    assert.equal(r.status, 200); assert.equal(r.json.tra, LUAT.taixiu.tra({ cua: i % 2 ? 'tai' : 'xiu', muc: 500 }, r.json.kq));
    chip += r.json.tra - 500; assert.equal(r.json.chip, chip); assert.equal(r.json.ver, a.ver + 1); a.ver = r.json.ver;
  }
  const w = a.w(); assert.equal(w.chip, chip); assert.equal(w.played, 60); assert.equal(w.log.length, 20);
  assert.equal(app.q("SELECT n FROM plays WHERE game = 'taixiu'").get().n, 60);
  assert.equal(app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s, chip - 100000);
});

test('gui lap khong tinh hai lan, ke ca gui song song', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_2'), ma = crypto.randomUUID();
  const l = await Promise.all(Array.from({ length: 8 }, () => a.dat({ ma })));
  assert.ok(l.every(r => r.status === 200)); assert.equal(l.filter(r => !r.json.lap).length, 1);
  assert.equal(new Set(l.map(r => JSON.stringify(r.json.kq))).size, 1); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 1);
  assert.equal(a.w().chip, l[0].json.chip); assert.equal(a.w().played, 1);
  // Cung ma nhung doi cua: van la ket qua cu
  assert.deepEqual((await a.dat({ ma, cuoc: { cua: 'xiu', muc: 500 } })).json.dat, 100);
});

test('tu choi: chua dang nhap, sai cuoc, thieu chip, ban luu cu, tro dong; khong mat chip', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('lan_3', 50);
  assert.equal((await goi('POST', 'choi', { uid: a.id })).status, 401);
  for (const cuoc of [null, {}, 'tai', { cua: 'tai', muc: -100 }, { cua: 'tai', muc: 9 }, { cua: 'tai', muc: 10.5 }, { cua: 'tai', muc: 1e7 + 1 }, { cua: 'tai', muc: '10' }, { cua: 'ba', muc: 10 }, { cua: ['tai'], muc: 10 }]) assert.equal((await a.dat({ cuoc })).status, 400, JSON.stringify(cuoc));
  for (const ma of [undefined, 'ngan', 5, 'x'.repeat(41)]) assert.equal((await a.dat({ ma })).status, 400);
  const thieu = await a.dat(); assert.equal(thieu.status, 400); assert.ok(thieu.json.thieu);
  for (const tro of ['khongco', 'constructor', null]) assert.equal((await a.dat({ tro })).status, 404);
  const cu = await a.dat({ ver: a.ver - 1, cuoc: { cua: 'tai', muc: 10 } }); assert.equal(cu.status, 409); assert.equal(cu.json.w.chip, 50);
  assert.equal((await a.dat({ uid: a.id + 1 })).status, 409);
  app.q("UPDATE config SET json = json_set(json, '$.off', json_array('taixiu'))").run();
  assert.equal((await a.dat({ cuoc: { cua: 'tai', muc: 10 } })).status, 403);
  assert.equal(a.w().chip, 50); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 0);
});

test('van sap san cua DEV: dung mot lan, khong vao lich su', async t => {
  const { goi, nguoi } = await mo(t), a = await nguoi('lan_4');
  assert.equal((await goi('POST', 'dev/next', { tro: 'taixiu', kb: 'tai17' })).status, 200);
  const r = (await a.dat()).json; assert.deepEqual(r.kq, [6, 6, 5]); assert.equal(r.kb, 'tai17'); assert.equal(r.chip, 1100); a.ver = r.ver;
  const w = a.w(); assert.equal(w.played, 0); assert.deepEqual(w.log, []); assert.equal(w.devBu, 100);
  assert.equal((await a.dat()).json.kb, null); assert.equal(a.w().played, 1);
});
