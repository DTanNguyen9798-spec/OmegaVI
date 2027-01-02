const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { LUAT, NHIEU, hopLuat, CA_TRO, theoCa, taoChoi } = require('../choi.js'), { load } = require('./load.js');

const CA_THU = CA_TRO.filter(id => !process.env.GIUCHIP_CHAYLAI || !['khongchien', 'thietgiap'].includes(id)); // chay lai tren may chu LIVE: hai tro nay chi co o DEV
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

// ---- Lo 1: tro dat nhieu cua ----
const LO1 = { baucua: { bau: 10, cua: 500 }, xocdia: { chan: 100, do4: 10 }, longho: { d: 50, h: 10 }, baccarat: { p: 100, b: 100, t: 10 }, sicbo: { tai: 100, s6: 10, any: 50, c12: 10 } };
const tong = o => Object.values(o).reduce((a, b) => a + b, 0);
const dem = (n, mat) => Array.from({ length: mat ** n }, (_, i) => Array.from({ length: n }, (_, j) => Math.floor(i / mat ** j) % mat));

test('lo 1: ti le tra dem het ket qua dung nhu luat ban choi', () => {
  const { BC, XD } = hopLuat('({ BC, XD })'), con = Object.keys(BC);
  // Bau cua: ra n con thi nhan n + 1 lan
  let s = 0; for (const d of dem(3, 6)) s += LUAT.baucua.tra({ cua: { [con[0]]: 100 } }, d.map(i => con[i]));
  assert.equal(s, 100 * (75 * 2 + 15 * 3 + 1 * 4));
  for (const [k, he, so] of [['chan', 1.9, 8], ['le', 1.9, 8], ['do3', 3.8, 4], ['trang3', 3.8, 4], ['do4', 15, 1], ['trang4', 15, 1]]) {
    assert.ok(XD[k]);
    let t = 0; for (const d of dem(4, 2)) t += LUAT.xocdia.tra({ cua: { [k]: 100 } }, d);
    assert.equal(t, so * 100 * he, k);
  }
  const la = (r, c = 0) => [r, c], lh = (d, t) => ({ d: la(d), t: la(t, 1), win: d === t ? 'h' : (d % 14 === 0 ? 1 : d) > (t === 14 ? 1 : t) ? 'd' : 't' });
  assert.equal(LUAT.longho.tra({ cua: { d: 100, t: 30, h: 10 } }, lh(13, 13)), 130 + 50 + 15);
  assert.equal(LUAT.longho.tra({ cua: { d: 100, t: 30 } }, lh(13, 14)), 200);
  assert.equal(LUAT.baccarat.tra({ cua: { p: 100, b: 10, t: 10 } }, { win: 't' }), 100 + 10 + 90);
  assert.equal(LUAT.baccarat.tra({ cua: { b: 10 } }, { win: 'b' }), 19);
  assert.equal(LUAT.baccarat.tra({ cua: { p: 100, b: 100 } }, { win: 'p' }), 200);
  assert.equal(LUAT.sicbo.tra({ cua: { tai: 100, s6: 10, any: 10 } }, [6, 6, 6]), 130 + 350);
  assert.equal(LUAT.sicbo.tra({ cua: { tai: 100, s6: 10 } }, [6, 6, 5]), 200 + 30);
});

test('lo 1: muc tra quan tri dat duoc ap roi tra bang ve mac dinh', () => {
  const b = { cua: { d: 100 } }, k = { win: 'd' };
  const moi = LUAT.longho.tra(b, k, 90);
  assert.notEqual(moi, 200); assert.ok(moi < 200);
  assert.equal(LUAT.longho.tra(b, k), 200);
  for (const [tro, cuoc, kq] of [['baucua', { cua: { bau: 100 } }, ['bau', 'cua', 'ca']], ['xocdia', { cua: { chan: 100 } }, [1, 1, 0, 0]], ['baccarat', { cua: { p: 100 } }, { win: 'p' }], ['sicbo', { cua: { tai: 100 } }, [6, 6, 5]]]) {
    const goc = LUAT[tro].tra(cuoc, kq);
    assert.ok(LUAT[tro].tra(cuoc, kq, 85) <= goc, tro); assert.equal(LUAT[tro].tra(cuoc, kq), goc, tro);
  }
});

test('lo 1: may chu tru, tra, dem van; gui lai cung ma khong tru hai lan', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_5', 100000);
  let chip = 100000, van = 0;
  for (const [tro, cua] of Object.entries(LO1)) for (let i = 0; i < 8; i++) {
    const ma = crypto.randomUUID(), l = await Promise.all([1, 2, 3].map(() => a.dat({ ma, tro, cuoc: { cua } })));
    assert.ok(l.every(r => r.status === 200), tro + JSON.stringify(l[0].json));
    assert.equal(l.filter(r => !r.json.lap).length, 1);
    const r = l.find(x => !x.json.lap).json;
    assert.equal(r.dat, tong(cua)); assert.equal(r.tra, LUAT[tro].tra({ cua }, r.kq), tro);
    chip += r.tra - r.dat; van++; assert.equal(r.chip, chip); a.ver = r.ver;
    assert.equal((await a.dat({ ma, tro, cuoc: { cua } })).json.chip, chip);
  }
  const w = a.w(); assert.equal(w.chip, chip); assert.equal(w.played, van);
  assert.deepEqual(Object.keys(w.so).sort(), Object.keys(LO1).sort());
  assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, van);
});

test('lo 1: tu choi cuoc sai, khong mat chip', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_6', 100);
  for (const tro of Object.keys(LO1)) {
    const k = Object.keys(LO1[tro])[0];
    for (const cua of [undefined, null, {}, [], 'x', [10], { khongco: 10 }, { constructor: 10 }, { [k]: -10 }, { [k]: 0 }, { [k]: 9 }, { [k]: '10' }, { [k]: 10.5 }, { [k]: 1e300 }, { [k]: 100, khongco: -90 }])
      assert.equal((await a.dat({ tro, cuoc: { cua } })).status, 400, tro + JSON.stringify(cua));
    const thieu = await a.dat({ tro, cuoc: { cua: { [k]: 500 } } }); assert.equal(thieu.status, 400); assert.ok(thieu.json.thieu);
  }
  assert.equal(a.w().chip, 100); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 0);
});

test('lo 1: van sap san cua DEV chay o may chu', async t => {
  const { goi, nguoi } = await mo(t), a = await nguoi('lan_7', 100000);
  const thu = async (tro, kb, cua) => {
    assert.equal((await goi('POST', 'dev/next', { tro, kb })).status, 200);
    const r = (await a.dat({ tro, cuoc: { cua } })).json; assert.equal(r.kb, kb, JSON.stringify(r)); a.ver = r.ver; return r;
  };
  let r = await thu('baucua', 'bacon', { ga: 100, bau: 10 }); assert.deepEqual(r.kq, ['ga', 'ga', 'ga']); assert.equal(r.tra, 400);
  r = await thu('xocdia', 'bondo', { do4: 10 }); assert.deepEqual(r.kq, [1, 1, 1, 1]); assert.equal(r.tra, 150);
  r = await thu('xocdia', 'suyt', { trang4: 20, do4: 10 }); assert.deepEqual(r.kq, [0, 0, 0, 1]);
  r = await thu('xocdia', 'suyt', { do4: 10 }); assert.deepEqual(r.kq, [1, 1, 1, 0]);
  r = await thu('longho', 'hoa', { h: 10 }); assert.equal(r.kq.win, 'h'); assert.equal(r.kq.d[0], 13); assert.equal(r.tra, 130);
  r = await thu('baccarat', 'hoa', { t: 10 }); assert.equal(r.kq.win, 't'); assert.equal(r.kq.ps, 9); assert.equal(r.tra, 90);
  r = await thu('baccarat', 'suyt', { p: 10 }); assert.equal(r.kq.ps, 8); assert.equal(r.kq.bs, 9);
  r = await thu('sicbo', 'boba', { b6: 10 }); assert.deepEqual(r.kq, [6, 6, 6]); assert.equal(r.tra, 2100);
});

test('lo 1: muc tu nhap (khong phai boi so cua 10) van dat duoc, chip khop', async t => {
  const { nguoi } = await mo(t), a = await nguoi('lan_8', 100000);
  let chip = 100000;
  for (const [tro, cuoc] of Object.entries(LO1)) {
    const cua = { [Object.keys(cuoc)[0]]: 13, [Object.keys(cuoc)[1]]: 12345 };
    const r = await a.dat({ tro, cuoc: { cua } }); assert.equal(r.status, 200, tro + JSON.stringify(r.json));
    assert.equal(r.json.dat, 12358); assert.ok(Number.isSafeInteger(r.json.tra) && r.json.tra >= 0);
    chip += r.json.tra - r.json.dat; assert.equal(r.json.chip, chip); a.ver = r.json.ver;
  }
});

// ---- Lo 2 ----
const LO2 = { roulette: { cua: { n17: 10, red: 20, d2: 10 } }, keno: { muc: 100, so: [1, 2, 3, 4, 5] }, poker: { muc: 100 }, thabi: { muc: 100, lv: 'vua' }, ruong: { muc: 100 } };
const datLo2 = c => c.cua ? tong(c.cua) : c.muc;

test('lo 2: ti le tra dem het ket qua dung nhu luat ban choi', () => {
  // Banh xe: so don x36, do/den x2, ta x3, tren 37 o
  for (const [k, t] of [['n0', 3600], ['n17', 3600], ['red', 18 * 200], ['d1', 12 * 300]]) {
    let s = 0; for (let i = 0; i < 37; i++) s += LUAT.roulette.tra({ cua: { [k]: 100 } }, LUAT.roulette.rut(() => i));
    assert.equal(s, t, k);
  }
  const lv = hopLuat('({ TB })').TB;
  for (const [k, [, he]] of Object.entries(lv)) he.forEach((x, o) => assert.equal(LUAT.thabi.tra({ muc: 100, lv: k }, [0, 0, 0, 0, 0, 0, 0, 0, o]), Math.round(100 * x)));
  assert.equal(LUAT.keno.tra({ muc: 100, so: [7] }, [7, 1, 2, 3, 4, 5, 6, 8, 9, 10]), 380);
  assert.equal(LUAT.keno.tra({ muc: 100, so: [40] }, [7, 1, 2, 3, 4, 5, 6, 8, 9, 10]), 0);
  assert.equal(LUAT.poker.tra({ muc: 100 }, [[10, 3], [11, 3], [12, 3], [13, 3], [14, 3]]), 100000);
  assert.equal(LUAT.poker.tra({ muc: 100 }, [[2, 0], [5, 1], [7, 2], [9, 3], [11, 0]]), 0);
  const ngoc = Array(9).fill('trai'); assert.equal(LUAT.ruong.tra({ muc: 100 }, ngoc), 100 * 100);
  const bai = LUAT.poker.rut(n => n - 1); assert.deepEqual(bai, [[2, 0], [2, 1], [2, 2], [2, 3], [3, 0]]);
  assert.deepEqual(LUAT.keno.rut(() => 0), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('lo 2: muc tra quan tri dat duoc ap roi tra bang ve mac dinh', () => {
  const thu = [['roulette', { cua: { n17: 100 } }, { n: 17 }], ['keno', { muc: 100, so: [7] }, [7]], ['poker', { muc: 100 }, [[10, 3], [11, 3], [12, 3], [13, 3], [14, 3]]], ['thabi', { muc: 100, lv: 'gat' }, [0, 0, 0, 0, 0, 0, 0, 0, 0]], ['ruong', { muc: 100 }, Array(9).fill('trai')]];
  for (const [tro, cuoc, kq] of thu) {
    const goc = LUAT[tro].tra(cuoc, kq), moi = LUAT[tro].tra(cuoc, kq, 85);
    assert.ok(moi < goc, `${tro} ${moi} ${goc}`); assert.equal(LUAT[tro].tra(cuoc, kq), goc, tro);
  }
});

test('lo 2: may chu tru, tra; gui lai cung ma khong tru hai lan', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_9', 100000);
  let chip = 100000, van = 0;
  for (const [tro, cuoc] of Object.entries(LO2)) for (let i = 0; i < 6; i++) {
    const ma = crypto.randomUUID(), l = await Promise.all([1, 2, 3].map(() => a.dat({ ma, tro, cuoc })));
    assert.ok(l.every(r => r.status === 200), tro + JSON.stringify(l[0].json));
    assert.equal(l.filter(r => !r.json.lap).length, 1);
    const r = l.find(x => !x.json.lap).json;
    assert.equal(r.dat, datLo2(cuoc)); assert.equal(r.tra, LUAT[tro].tra(cuoc, r.kq), tro);
    chip += r.tra - r.dat; van++; assert.equal(r.chip, chip); a.ver = r.ver;
  }
  assert.equal(a.w().chip, chip); assert.equal(a.w().played, van);
});

test('lo 2: tu choi cuoc sai, khong mat chip', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_10', 100);
  const sai = { roulette: [{ cua: { n37: 10 } }, { cua: { n1: 9 } }, { cua: {} }], keno: [{ muc: 10 }, { muc: 10, so: [] }, { muc: 10, so: [1, 1] }, { muc: 10, so: [0] }, { muc: 10, so: [41] }, { muc: 10, so: [1.5] }, { muc: 10, so: ['1'] }, { muc: 10, so: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }, { muc: 9, so: [1] }],
    poker: [{}, { muc: 9 }, { muc: -100 }, { muc: '10' }, { muc: 1e8 }], thabi: [{ muc: 10 }, { muc: 10, lv: 'khac' }, { muc: 10, lv: 'constructor' }, { muc: 10, lv: ['em'] }], ruong: [{ muc: 10.5 }, { muc: null }] };
  for (const [tro, l] of Object.entries(sai)) for (const cuoc of l) assert.equal((await a.dat({ tro, cuoc })).status, 400, tro + JSON.stringify(cuoc));
  for (const [tro, cuoc] of Object.entries(LO2)) { const r = await a.dat({ tro, cuoc: cuoc.cua ? { cua: { red: 500 } } : { ...cuoc, muc: 500 } }); assert.ok(r.json.thieu, tro); }
  assert.equal(a.w().chip, 100); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 0);
});

test('lo 2: van sap san cua DEV chay o may chu', async t => {
  const { goi, nguoi } = await mo(t), a = await nguoi('lan_11', 100000);
  const thu = async (tro, kb, cuoc) => {
    assert.equal((await goi('POST', 'dev/next', { tro, kb })).status, 200);
    const r = (await a.dat({ tro, cuoc })).json; assert.equal(r.kb, kb, JSON.stringify(r)); a.ver = r.ver; return r;
  };
  let r = await thu('roulette', 'so0', { cua: { red: 10 } }); assert.equal(r.kq.n, 0); assert.equal(r.tra, 0);
  r = await thu('roulette', 'trungso', { cua: { n5: 10, red: 10 } }); assert.equal(r.kq.n, 5);
  r = await thu('keno', 'trunghet', { muc: 10, so: [3, 9, 21] }); assert.ok([3, 9, 21].every(n => r.kq.includes(n))); assert.equal(r.tra, 450);
  r = await thu('keno', 'truothet', { muc: 10, so: [3, 9, 21] }); assert.ok(![3, 9, 21].some(n => r.kq.includes(n)));
  r = await thu('poker', 'sanhrong', { muc: 10 }); assert.equal(r.tra, 10000);
  r = await thu('thabi', 'trai', { muc: 10, lv: 'gat' }); assert.equal(r.kq[8], 0); assert.equal(r.tra, 290);
  r = await thu('ruong', 'ngoc', { muc: 10 }); assert.equal(r.tra, 1000);
});

// ---- Lo 3: quay hinh ----
const LO3 = ['denlong', 'trungthu', 'caoboi', 'movang', 'rongbien', 'xuongkeo'];
// So gia ngau nhien co hat giong, de chay lai dung mot chuoi
const hat = x => n => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return Math.floor(x / 2 ** 32 * n); };
const banChoi = id => hopLuat(id === 'denlong' || id === 'trungthu' ? `SL_GAME.${id}` : `QY.${id}`);

test('lo 3: may chu rut ca van bang dung ham quay cua ban choi, tra = tong cac buoc', () => {
  for (const id of LO3) for (let i = 1; i <= 300; i++) {
    const kq = LUAT[id].rut(hat(i), undefined, { muc: 100 }), goc = banChoi(id).round(100, hat(i));
    assert.deepEqual(JSON.parse(JSON.stringify(kq)), JSON.parse(JSON.stringify(goc)), id);
    assert.equal(LUAT[id].tra({ muc: 100 }, kq), (kq.spins || kq.steps).reduce((a, b) => a + b.win, 0), id);
  }
});

test('lo 3: muc tra quan tri dat duoc ap luc rut roi tra bang ve mac dinh', () => {
  for (const id of LO3) {
    let goc = 0, moi = 0;
    for (let i = 1; i <= 2000; i++) { goc += LUAT[id].rut(hat(i), undefined, { muc: 1000 }).total; const kq = LUAT[id].rut(hat(i), undefined, { muc: 1000 }, 85); assert.ok(Number.isInteger(kq.total)); moi += kq.total; }
    assert.ok(moi < goc * .95 && moi > goc * .8, `${id} ${moi} ${goc}`);
    assert.equal(hopLuat('window.tile')(id), undefined, id);
    assert.deepEqual(LUAT[id].rut(hat(7), undefined, { muc: 100 }), banChoi(id).round(100, hat(7)), id);
  }
});

test('lo 3: may chu tru, tra; gui lai cung ma khong tru hai lan; tu choi muc sai', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_12', 100000);
  let chip = 100000, van = 0;
  for (const tro of LO3) {
    for (const cuoc of [{}, { muc: 9 }, { muc: -100 }, { muc: 10.5 }, { muc: '10' }, { muc: 1e8 }]) assert.equal((await a.dat({ tro, cuoc })).status, 400, tro + JSON.stringify(cuoc));
    for (let i = 0; i < 4; i++) {
      const ma = crypto.randomUUID(), l = await Promise.all([1, 2, 3].map(() => a.dat({ ma, tro, cuoc: { muc: 100 } })));
      assert.ok(l.every(r => r.status === 200), tro + JSON.stringify(l[0].json)); assert.equal(l.filter(r => !r.json.lap).length, 1);
      const r = l.find(x => !x.json.lap).json;
      assert.equal(r.dat, 100); assert.equal(r.tra, r.kq.total); assert.deepEqual(l[1].json.kq, r.kq);
      chip += r.tra - 100; van++; assert.equal(r.chip, chip); a.ver = r.ver;
    }
  }
  assert.equal(a.w().chip, chip); assert.equal(a.w().played, van);
});

test('lo 3: van sap san cua DEV chay o may chu', async t => {
  const { goi, nguoi } = await mo(t), a = await nguoi('lan_13', 100000);
  const thu = [['denlong', 'denthan', 150000], ['denlong', 'suyt', 0], ['trungthu', 'trang30', 2500], ['trungthu', 'truot', 0], ['caoboi', 'canhtruong', 6561 * 30 * 10], ['caoboi', 'truot', 0], ['movang', 'truot'], ['movang', 'suyt', 0], ['rongbien', 'barong', 25000], ['rongbien', 'truot', 0], ['xuongkeo', 'truot', 0], ['xuongkeo', 'suyt', 0]];
  for (const [tro, kb, tra] of thu) {
    if (tra === undefined) continue;
    assert.equal((await goi('POST', 'dev/next', { tro, kb })).status, 200, tro + kb);
    const r = (await a.dat({ tro, cuoc: { muc: 100 } })).json; assert.equal(r.kb, kb, JSON.stringify(r).slice(0, 200)); a.ver = r.ver; assert.equal(r.tra, tra, tro + ' ' + kb);
  }
});

// ---- Lo 4: tro nhieu buoc, may chu giu van ----
// Goi mot buoc; giu ver, tra ve json
const choiBuoc = async (a, tro, cuoc, ma) => {
  const r = await a.dat({ tro, cuoc, ...(ma && { ma }) });
  if (r.status === 200 && !r.json.lap) a.ver = r.json.ver;
  return r.json.kq ? { ...r.json, v: r.json.kq.live, st: r.status } : { ...r.json, st: r.status };
};
const tiep = (v, viec, them) => ({ viec, van: v.van, buoc: v.buoc, ...them });
const MO = { xidach: { muc: 100 }, caothap: { muc: 100 }, hainhip: { muc: 100, cua: 'tai' }, thuyen: { muc: 100, lv: 'vua' }, khobau: { muc: 100, n: 3 } };
// Xi Dach du 16 diem moi duoc dan. A tinh 1, 10 hoac 11
const duDan = h => { const t = h.reduce((s, [r]) => s + (r === 14 ? 1 : Math.min(r, 10)), 0); return t >= 16 || (h.some(c => c[0] === 14) && t >= 6 && t <= 12); };
// Choi mot van toi khi xong
async function hetVan(a, tro) {
  let r = await choiBuoc(a, tro, { viec: 'mo', ...MO[tro] }), k = 0;
  while (!r.v.done) {
    const v = r.v, c = tro === 'xidach' ? tiep(v, duDan(v.me) ? 'dung' : 'rut') : tro === 'caothap' ? tiep(v, v.n >= 2 ? 'lay' : v.c[0] <= 8 ? 'cao' : 'thap')
      : tro === 'hainhip' ? tiep(v, v.d[0] > 3 ? 'them' : 'xem', { muc: 50, cua: 'xiu' }) : tro === 'thuyen' ? tiep(v, v.n >= 3 ? 'ben' : 'song')
        : tiep(v, v.open.length >= 3 ? 'lay' : 'lat', { i: [0, 1, 2, 3, 4].find(i => !v.open.includes(i)) });
    k++; r = await choiBuoc(a, tro, c); assert.equal(r.st, 200, tro + JSON.stringify(r));
  }
  return r;
}

test('lo 4: chip, so van, lich su khop so sach; bi mat khong lo truoc khi van xong', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('lan_14', 100000);
  let van = 0;
  for (const tro of Object.keys(MO)) for (let i = 0; i < 8; i++) {
    const dau = await choiBuoc(a, tro, { viec: 'mo', ...MO[tro] });
    assert.equal(dau.st, 200, tro + JSON.stringify(dau)); assert.equal(dau.dat, 100);
    if (!dau.v.done) {
      if (tro === 'xidach') { assert.equal(dau.v.b[1], null); assert.equal(dau.v.d, undefined); }
      if (tro === 'khobau') assert.deepEqual(dau.v.traps, []);
      if (tro === 'hainhip') assert.equal(dau.v.d.length, 1);
      // Ban luu cua trinh duyet (dung phan duoc thay) khong lam bo phat hien keu
      const nguyen = await goi('PUT', 'save', { uid: a.id, ver: a.ver, w: a.w() }, a.ck); assert.equal(nguyen.status, 200); a.ver = nguyen.json.ver;
    }
    let r = dau, chip = dau.chip;
    if (!r.v.done) { await goi('PUT', 'save', { uid: a.id, ver: a.ver, w: a.w() }, a.ck).then(x => { a.ver = x.json.ver; }); r = await choiLai(a, tro, r); }
    van++;
    assert.ok(r.v.done, tro); assert.equal(r.kq.tong >= 100, true);
    assert.equal(a.w().log[0][0], tro); assert.equal(a.w().log[0][1], r.tra - r.kq.tong);
    assert.equal(a.w().played, van); assert.equal(a.w().chip, 100000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
  }
  assert.equal(app.q('SELECT COUNT(*) n FROM choi_do').get().n, 0);
  assert.equal(app.q('SELECT COUNT(*) n FROM nghi_van').get().n, 0, JSON.stringify(app.q('SELECT ma, nd FROM nghi_van').all()));
});
// Danh not van dang do (r la ket qua buoc mo)
async function choiLai(a, tro, r) {
  for (let k = 0; !r.v.done; k++) {
    const v = r.v, c = tro === 'xidach' ? tiep(v, duDan(v.me) ? 'dung' : 'rut') : tro === 'caothap' ? tiep(v, v.n >= 2 ? 'lay' : v.c[0] <= 8 ? 'cao' : 'thap')
      : tro === 'hainhip' ? tiep(v, v.d[0] > 3 ? 'them' : 'xem', { muc: 50, cua: 'xiu' }) : tro === 'thuyen' ? tiep(v, v.n >= 3 ? 'ben' : 'song')
        : tiep(v, v.open.length >= 3 ? 'lay' : 'lat', { i: [0, 1, 2, 3, 4].find(i => !v.open.includes(i)) });
    r = await choiBuoc(a, tro, c); assert.equal(r.st, 200, tro + JSON.stringify(r));
  }
  return r;
}

test('lo 4: gui lap, buoc cu, mo de len van dang do, nuoc sai: khong tinh them', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_15', 100000);
  const ma = crypto.randomUUID(), l = await Promise.all(Array.from({ length: 6 }, () => a.dat({ ma, tro: 'thuyen', cuoc: { viec: 'mo', ...MO.thuyen } })));
  assert.ok(l.every(r => r.status === 200)); assert.equal(l.filter(r => !r.json.lap).length, 1); assert.equal(a.w().chip, 99900);
  a.ver = l.find(r => !r.json.lap).json.ver;
  const v = l[0].json.kq.live;
  // Mo lan nua khi dang co van: chi nhan lai van cu
  let r = await choiBuoc(a, 'thuyen', { viec: 'mo', muc: 5000, lv: 'bao' }); assert.equal(r.kq.lai, 1); assert.equal(r.v.van, v.van); assert.equal(r.v.lv, 'vua'); assert.equal(a.w().chip, 99900);
  for (const c of [{ viec: 'song', van: 'khac', buoc: 0 }, { viec: 'song', van: v.van, buoc: 5 }, { viec: 'song' }]) { r = await choiBuoc(a, 'thuyen', c); assert.equal(r.kq.lai, 1, JSON.stringify(c)); assert.equal(r.v.buoc, 0); }
  for (const c of [tiep(v, 'ben'), tiep(v, 'xx'), tiep(v, 'constructor'), tiep(v, '__proto__'), tiep(v, 5), null, {}]) assert.equal((await choiBuoc(a, 'thuyen', c)).st, 400, JSON.stringify(c));
  for (const [tro, c] of [['xidach', { muc: 9 }], ['caothap', { muc: -100 }], ['hainhip', { muc: 100 }], ['hainhip', { muc: 100, cua: 'x' }], ['thuyen', { muc: 100, lv: 'constructor' }], ['khobau', { muc: 100, n: 2 }], ['khobau', { muc: 100, n: '3' }], ['khobau', { muc: 1e8, n: 3 }]]) if (tro !== 'thuyen') assert.equal((await choiBuoc(a, tro, { viec: 'mo', ...c })).st, 400, tro + JSON.stringify(c));
  r = await choiBuoc(a, 'xidach', { viec: 'mo', muc: 1e7 }); assert.equal(r.thieu, true);
  r = await choiBuoc(a, 'khobau', { viec: 'mo', ...MO.khobau });
  for (const i of [-1, 25, 1.5, '0', null]) assert.equal((await choiBuoc(a, 'khobau', tiep(r.v, 'lat', { i }))).st, 400, `${i}`);
  assert.equal((await choiBuoc(a, 'khobau', tiep(r.v, 'lay'))).st, 400);
  // Ghi de w.live tu trinh duyet khong doi duoc van that
  app.q("UPDATE players SET w = json_set(w, '$.live.thuyen.n', 9, '$.live.thuyen.bet', 1000000) WHERE id = ?").run(a.id);
  r = await choiBuoc(a, 'thuyen', tiep(v, 'song')); assert.ok(r.v.bet === 100 && r.v.n <= 1);
  assert.equal(a.w().chip, 100000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
});

test('lo 4: van sap san cua DEV chay o may chu, luat tra nhu ban choi', async t => {
  const { goi, nguoi } = await mo(t), a = await nguoi('lan_16', 100000);
  const sap = async (tro, kb, them) => { assert.equal((await goi('POST', 'dev/next', { tro, kb })).status, 200, tro + kb); const r = await choiBuoc(a, tro, { viec: 'mo', ...MO[tro], ...them }); assert.equal(r.kb, kb, JSON.stringify(r).slice(0, 200)); return r; };
  const di = async (tro, r, viec, them) => choiBuoc(a, tro, tiep(r.v, viec, them));
  let r = await sap('xidach', 'xidach'); assert.ok(r.v.done); assert.equal(r.tra, 250);
  r = await sap('xidach', 'xiban'); assert.ok(r.v.done); assert.equal(r.tra, 400); assert.equal(r.v.luat, 2);
  r = await sap('xidach', 'ngulinh'); for (let i = 0; i < 3; i++) { assert.ok(!r.v.done); assert.equal((await di('xidach', r, 'dung')).st, 400, 'chua du 16 thi may chu khong cho dan'); r = await di('xidach', r, 'rut'); } assert.ok(r.v.done, 'du nam la tu het luot'); assert.equal(r.tra, 300);
  r = await sap('xidach', 'nhacai'); assert.ok(r.v.done, 'nha cai xi dach thi xong ngay'); assert.equal(r.tra, 0); assert.equal(r.v.b.length, 2);
  r = await sap('xidach', 'suyt'); r = await di('xidach', r, 'rut'); assert.ok(r.v.done); assert.equal(r.tra, 0); assert.equal(r.v.me.length, 3);
  r = await sap('caothap', 'bang'); r = await di('caothap', r, 'cao'); assert.ok(r.v.done); assert.equal(r.tra, 0);
  r = await sap('caothap', 'leo'); let pot = 100;
  for (let i = 0; i < 12; i++) { pot *= Math.max(1.01, .96 * 13 / (14 - r.v.c[0])); r = await di('caothap', r, 'cao'); assert.equal(r.v.n, i + 1); }
  r = await di('caothap', r, 'lay'); assert.equal(r.tra, Math.floor(pot));
  r = await sap('hainhip', 'bao6'); r = await di('hainhip', r, 'them', { muc: 100, cua: 'tai' }); assert.deepEqual(r.v.d, [6, 6, 6]); assert.equal(r.kq.tong, 200); assert.equal(r.tra, Math.floor(100 * 1.94) + Math.floor(100 * r.v.bets[1].m + 1e-6));
  r = await sap('thuyen', 'quahet'); for (let i = 0; i < 10; i++) r = await di('thuyen', r, 'song'); assert.ok(r.v.done && !r.v.sunk); assert.equal(r.v.n, 10); assert.equal(r.tra, Math.floor(100 * Math.floor(96 / .88 ** 10) / 100));
  r = await sap('thuyen', 'lat'); r = await di('thuyen', r, 'song'); assert.ok(r.v.sunk); assert.equal(r.tra, 0);
  r = await sap('khobau', 'giua'); assert.deepEqual(r.v.traps, []); r = await di('khobau', r, 'lat', { i: 12 }); assert.equal(r.v.hit, 12); assert.equal(r.v.traps.length, 3); assert.equal(r.tra, 0);
  r = await sap('khobau', 'hangdau'); for (let i = 24; i >= 3; i--) r = await di('khobau', r, 'lat', { i }); assert.ok(r.v.done); assert.equal(r.tra, Math.floor(100 * Math.floor(96 * 2300) / 100));
});

test('lo 4: khong ghi de van do cu cua trinh duyet; tro tat van lay lai duoc van dang do', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_17', 100000);
  app.q("UPDATE players SET w = json_set(w, '$.live.thuyen', json(?)) WHERE id = ?").run(JSON.stringify({ bet: 5000, lv: 'em', n: 2 }), a.id);
  assert.equal((await choiBuoc(a, 'thuyen', { viec: 'mo', ...MO.thuyen })).st, 400); assert.equal(a.w().chip, 100000); assert.equal(a.w().live.thuyen.bet, 5000);
  const r = await choiBuoc(a, 'khobau', { viec: 'mo', ...MO.khobau });
  app.q("UPDATE config SET json = json_set(json, '$.off', json_array('khobau'))").run();
  app.q("UPDATE players SET w = json_remove(w, '$.live.khobau') WHERE id = ?").run(a.id);
  const lai = await choiBuoc(a, 'khobau', { viec: 'mo', ...MO.khobau }); assert.equal(lai.st, 200, JSON.stringify(lai)); assert.equal(lai.v.van, r.v.van); assert.equal(a.w().chip, 99900);
});

// ---- Lo 5: Bai Cao, Vong Quay, Than Tai, Kho Ngoc, Vuon Trai, Cao The (mot buoc); Poker Doi Bai, Leo Thap (nhieu buoc) ----
const DON5 = ['baicao', 'vongquay', 'thantai', 'khongoc', 'vuontrai', 'caothe'];
const choi5 = async (a, tro, muc = 100) => { const r = await a.dat({ tro, cuoc: { muc } }); if (r.status === 200) a.ver = r.json.ver; return { st: r.status, ...r.json }; };
const luu5 = async (goi, a) => { const r = await goi('PUT', 'save', { uid: a.id, ver: a.ver, w: a.w() }, a.ck); assert.equal(r.status, 200); a.ver = r.json.ver; };

test('lo 5 mot buoc: may chu tru, tra theo dung luat tro; chip khop so; luu lai vi khong bi nghi', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('lan_51', 1000000);
  for (const tro of DON5) for (let i = 0; i < 12; i++) {
    const r = await choi5(a, tro); assert.equal(r.st, 200, tro + JSON.stringify(r)); assert.equal(r.dat, 100);
    const kq = r.kq;
    if (tro === 'baicao') { const x = hopLuat('bcXet')(kq.me, kq.cai); assert.equal(r.tra, Math.round(100 * x.he)); assert.equal(new Set([...kq.me, ...kq.cai].map(String)).size, 6); }
    if (tro === 'vongquay') assert.equal(r.tra, Math.round(100 * hopLuat('VQ_HE')[kq.i]));
    if (tro === 'thantai') assert.equal(r.tra, kq.he.reduce((s, x) => s + x, 0) * 20);
    if (tro === 'khongoc') assert.equal(r.tra, hopLuat('ncXet')(kq.grid).dv * 5);
    if (tro === 'vuontrai') assert.equal(r.tra, kq.steps.reduce((s, x) => s + x.win, 0));
    if (tro === 'caothe') { assert.deepEqual(a.w().live.caothe, { bet: 100, o: kq.o, he: kq.he, back: r.tra, done: true, mo: false }); assert.equal(r.tra, 100 * kq.he); }
    await luu5(goi, a);
    assert.equal(a.w().chip, 1000000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
  }
  assert.equal(a.w().played, 12 * DON5.length);
  assert.equal(app.q('SELECT COUNT(*) n FROM nghi_van').get().n, 0, JSON.stringify(app.q('SELECT ma, nd FROM nghi_van').all()));
});

test('lo 5 mot buoc: muc sai, thieu chip thi khong mat chip', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_52', 50);
  for (const tro of DON5) {
    for (const muc of [9, -100, 10.5, '10', 1e7 + 1]) assert.equal((await choi5(a, tro, muc)).st, 400, tro + muc);
    assert.equal((await choi5(a, tro, 100)).thieu, true, tro);
  }
  assert.equal(a.w().chip, 50); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 0);
});

test('lo 5: muc tra quan tri dat duoc ap o may chu roi tra bang ve mac dinh', () => {
  const he = () => JSON.stringify([hopLuat('VQ_HE'), hopLuat('CT_HE'), hopLuat('PD_HE')]), cu = he();
  assert.equal(LUAT.vongquay.tra({ muc: 1000 }, { i: 0 }), 8000);
  const thap = LUAT.vongquay.tra({ muc: 1000 }, { i: 0 }, 85); assert.ok(thap < 8000 && thap > 6000, `${thap}`);
  LUAT.caothe.rut(() => 0, undefined, { muc: 100 }, 85);
  assert.equal(he(), cu);
});

test('lo 5 nhieu buoc: chip khop so, la thay va o bay khong lo truoc; gui sai khong tinh', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('lan_53', 1000000);
  for (let i = 0; i < 8; i++) {
    let r = await choiBuoc(a, 'pokerdoi', { viec: 'mo', muc: 100 }); assert.equal(r.st, 200, JSON.stringify(r)); assert.equal(r.v.c.length, 5); assert.equal(r.v.done, false); assert.equal(r.v.d, undefined);
    await luu5(goi, a);
    for (const giu of [undefined, [1, 1], [1, 1, 1, 1, 2], 'aaaaa', [true, 0, 0, 0, 0]]) assert.equal((await choiBuoc(a, 'pokerdoi', tiep(r.v, 'doi', { giu }))).st, 400, `${giu}`);
    const giu = [1, i % 2, 0, 0, 1], c = r.v.c;
    r = await choiBuoc(a, 'pokerdoi', tiep(r.v, 'doi', { giu })); assert.ok(r.v.done);
    giu.forEach((g, j) => g ? assert.deepEqual(r.v.c[j], c[j]) : assert.ok(!c.some(x => `${x}` === `${r.v.c[j]}`)));
    const k = hopLuat('pkRank')(r.v.c); assert.equal(r.tra, k < 0 ? 0 : 100 * r.v.he[k]); assert.equal(r.v.back, r.tra);
    await luu5(goi, a);

    r = await choiBuoc(a, 'leothap', { viec: 'mo', muc: 100, lv: 'vua' }); assert.equal(r.st, 200); assert.deepEqual(r.v.h, []);
    assert.equal((await choiBuoc(a, 'leothap', tiep(r.v, 'lay'))).st, 400);
    for (const o of [-1, 3, 1.5, '0', undefined]) assert.equal((await choiBuoc(a, 'leothap', tiep(r.v, 'chon', { o }))).st, 400, `${o}`);
    r = await choiBuoc(a, 'leothap', tiep(r.v, 'chon', { o: 0 })); assert.equal(r.st, 200);
    if (!r.v.done) { await luu5(goi, a); r = await choiBuoc(a, 'leothap', tiep(r.v, 'lay')); assert.equal(r.tra, 144); }
    else assert.equal(r.tra, 0);
    await luu5(goi, a);
    assert.equal(a.w().chip, 1000000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
  }
  for (const lv of [undefined, 'xx', 'constructor']) assert.equal((await choiBuoc(a, 'leothap', { viec: 'mo', muc: 100, lv })).st, 400, `${lv}`);
  assert.equal(a.w().played, 16); assert.equal(app.q('SELECT COUNT(*) n FROM choi_do').get().n, 0);
  assert.equal(app.q('SELECT COUNT(*) n FROM nghi_van').get().n, 0, JSON.stringify(app.q('SELECT ma, nd FROM nghi_van').all()));
});

test('lo 5: van sap san cua DEV chay o may chu', async t => {
  const { goi, nguoi } = await mo(t), a = await nguoi('lan_54', 100000);
  const sap = async (tro, kb) => assert.equal((await goi('POST', 'dev/next', { tro, kb })).status, 200, tro + kb);
  for (const [tro, kb, tra] of [['baicao', 'batay', 300], ['vongquay', 'lon', 800], ['caothe', 'vuongmien', 10000], ['thantai', 'than', 20000], ['khongoc', 'truot', 0], ['vuontrai', 'truot', 0]]) {
    await sap(tro, kb); const r = await choi5(a, tro); assert.equal(r.kb, kb, tro + JSON.stringify(r).slice(0, 200)); assert.equal(r.tra, tra, tro + kb);
  }
  await sap('pokerdoi', 'sanhrong'); let r = await choiBuoc(a, 'pokerdoi', { viec: 'mo', muc: 100 }); assert.equal(r.kb, 'sanhrong');
  r = await choiBuoc(a, 'pokerdoi', tiep(r.v, 'doi', { giu: [0, 0, 0, 0, 0] })); assert.equal(r.tra, 80000);
  for (const lv of ['de', 'ac']) {
    await sap('leothap', 'dinh'); r = await choiBuoc(a, 'leothap', { viec: 'mo', muc: 100, lv });
    for (let i = 0; i < 8; i++) r = await choiBuoc(a, 'leothap', tiep(r.v, 'chon', { o: 0 }));
    assert.ok(r.v.done && !r.v.fell, lv); assert.equal(r.v.n, 8);
  }
});

test('ban DEV: danh sach tro may chu o trinh duyet khop choi.js (g/bay.js dua vao de ghi luat)', () => {
  const s = fs.readFileSync(path.join(__dirname, '../g/choi.js'), 'utf8').match(/window\.choiTro = (\[[^\]]*\])/)[1].replace(/\/\*[^]*?\*\//g, ''); // bo dau DEV
  assert.deepEqual(JSON.parse(s.replace(/'/g, '"')).sort(), [...Object.keys(LUAT), ...Object.keys(require('../choi.js').NHIEU), ...CA_TRO].sort());
});

test('lo 6 dieu: diem dut khong lo khi con bay; may chu tinh theo gio cua no', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('lan_20', 100000);
  const sua = f => { const g = JSON.parse(app.q("SELECT g FROM choi_do WHERE pid = ? AND tro = 'dieu'").get(a.id).g); f(g); app.q("UPDATE choi_do SET g = ? WHERE pid = ? AND tro = 'dieu'").run(JSON.stringify(g), a.id); };
  const hoi = () => goi('GET', 'choi/dieu', undefined, a.ck).then(r => r.json);
  const moVan = async (auto = 0) => { for (let i = 0; i < 50; i++) { const r = await choiBuoc(a, 'dieu', { viec: 'mo', muc: 100, auto }); assert.equal(r.st, 200, JSON.stringify(r)); if (!r.v.done) return r; } assert.fail('khong mo duoc van'); };
  // con bay: khong lo c, t0; hoi khong ghi gi
  let r = await moVan(); assert.equal(r.v.c, undefined); assert.equal(r.v.t0, undefined);
  sua(g => { g.c = 100000; g.t0 = Date.now() - 1; });
  const dong = app.q('SELECT COUNT(*) n FROM choi_van').get().n, h = await hoi();
  assert.equal(h.bay, true); assert.equal(h.c, undefined); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, dong);
  // chua toi 1.01x thi khong thu duoc; xem khi con bay khong chot
  assert.equal((await choiBuoc(a, 'dieu', tiep(r.v, 'lay'))).st, 400);
  r = await choiBuoc(a, 'dieu', tiep(r.v, 'xem')); assert.ok(!r.v.done);
  // thu: he so theo gio may chu, trinh duyet gui he so cung vo dung
  sua(g => { g.t0 = Date.now() - 10000; });
  let chip = a.w().chip; r = await choiBuoc(a, 'dieu', tiep(r.v, 'lay', { m: 99999 }));
  assert.ok(r.v.done); assert.ok(r.v.out >= 222 && r.v.out < 240, `${r.v.out}`); assert.equal(a.w().chip, chip + r.v.out); assert.equal(r.v.c, 100000);
  // dut roi thi thu khong duoc
  r = await moVan(); sua(g => { g.c = 150; g.t0 = Date.now() - 20000; }); assert.equal((await hoi()).bay, false);
  chip = a.w().chip; r = await choiBuoc(a, 'dieu', tiep(r.v, 'lay')); assert.ok(r.v.done); assert.equal(r.v.out, 0); assert.equal(r.tra, 0); assert.equal(a.w().chip, chip);
  // tu thu: chot dung moc du hoi muon
  r = await moVan(200); sua(g => { g.c = 500; g.t0 = Date.now() - 60000; });
  chip = a.w().chip; r = await choiBuoc(a, 'dieu', tiep(r.v, 'xem')); assert.equal(r.v.out, 200); assert.equal(a.w().chip, chip + 200);
  // ban luu cua trinh duyet sau van khong lam bo phat hien keu
  const x = await goi('PUT', 'save', { uid: a.id, ver: a.ver, w: a.w() }, a.ck); assert.equal(x.status, 200);
  assert.equal(app.q('SELECT COUNT(*) n FROM nghi_van WHERE pid = ?').get(a.id).n, 0);
  a.ver = x.json.ver;
  for (const c of [{ muc: 100 }, { muc: 100, auto: 100 }, { muc: 100, auto: 1.5 }, { muc: 100, auto: '200' }, { muc: 9, auto: 0 }]) assert.equal((await choiBuoc(a, 'dieu', { viec: 'mo', ...c })).st, 400, JSON.stringify(c));
  assert.equal(a.w().chip, 100000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
});

test('no hu: may chu rut theo muc quan tri, tach rieng khoi tien cua tro, chip khop so sach', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_30', 100000);
  // 1/10 nhan 1 lan muc dat: nam trong khoang cho phep cua tai xiu (mac dinh 97,2% khong du cho nen ha muc tra)
  const cfg = JSON.parse(app.q('SELECT json FROM config').get().json);
  app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...cfg, tile: { taixiu: 85, 'hu:taixiu': { bat: true, n: 10, x: 1 }, thuyen: 85, 'hu:thuyen': { bat: true, n: 10, x: 1 } } }));
  let trung = 0;
  for (let i = 0; i < 80; i++) {
    const ma = crypto.randomUUID(), chip = a.w().chip, r = (await a.dat({ ma, cuoc: { cua: 'tai', muc: 100 } })).json;
    assert.ok(r.ok !== false && r.dat === 100, JSON.stringify(r)); a.ver = r.ver;
    assert.equal(a.w().chip, chip - 100 + r.tra + (r.hu || 0)); assert.equal(r.chip, a.w().chip);
    assert.equal(a.w().log[0][1], r.tra + (r.hu || 0) - 100);
    if (r.hu) { trung++; assert.equal(r.hu, 100); const l = (await a.dat({ ma, cuoc: { cua: 'tai', muc: 100 } })).json; assert.equal(l.lap, true); assert.equal(l.hu, 100); assert.equal(l.tra, r.tra); }
  }
  assert.ok(trung >= 1 && trung < 40, `${trung}`);
  // man choi hien muc hu khac muc dang ap thi khong nhan cuoc
  for (const hu of [null, { n: 10, x: 2 }]) {
    const chip = a.w().chip;
    assert.equal((await a.dat({ cuoc: { cua: 'tai', muc: 100, hu } })).status, 400);
    assert.equal((await choiBuoc(a, 'thuyen', { viec: 'mo', muc: 100, lv: 'vua', hu })).st, 400);
    assert.equal(a.w().chip, chip);
  }
  // tro nhieu buoc: chi rut khi van xong, tinh tren tong dat
  let t2 = 0;
  for (let i = 0; i < 150; i++) {
    let r = await choiBuoc(a, 'thuyen', { viec: 'mo', muc: 100, lv: 'vua', hu: { n: 10, x: 1 } }); assert.equal(r.hu, undefined);
    while (!r.v.done) r = await choiBuoc(a, 'thuyen', tiep(r.v, r.v.n ? 'ben' : 'song'));
    if (r.hu) { t2++; assert.equal(r.hu, 100); }
  }
  assert.ok(t2 >= 1, `${t2}`);
  assert.equal(a.w().chip, 100000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
  assert.equal(app.q('SELECT COUNT(*) n FROM choi_van WHERE hu > 0').get().n, trung + t2);
});

// ---- Ban ca: may chu tru gia tung vien trung ca, rut bat hay khong ----
const cauHinh = app => JSON.parse(app.q('SELECT json FROM config').get().json), datCau = (app, o) => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...cauHinh(app), ...o }));
const hienCa = (app, tro) => { const c = cauHinh(app); return JSON.parse(JSON.stringify(theoCa(tro, c, () => ({ ti: hopLuat('luLoai().map(luChet)'), hu: hopLuat(`(h => h ? { n: h.n, x: h.x } : null)(TILE.hu.${tro})`) })))); };
const caDau = tro => theoCa(tro, {}, () => hopLuat('luLoai()').map(f => [f.id, f.m]));
const lan = () => crypto.randomUUID();
const banCa = async (app, a, tro, viec, them = {}, ngoai = {}) => { const r = await a.dat({ tro, cuoc: { viec, ...(viec !== 'keo' && hienCa(app, tro)), ...them }, ...ngoai }); if (r.status === 200 && !r.json.lap) a.ver = r.json.ver; return { st: r.status, ...r.json }; };
const khongNghi = app => assert.equal(app.q('SELECT COUNT(*) n FROM nghi_van').get().n, 0, JSON.stringify(app.q('SELECT ma, nd FROM nghi_van').all()));

test('ban ca: tru tung loat, tra dung he so, keo luoi ghi mot van; chip khop so sach; luu lai vi khong bi nghi', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('ca_1', 1e7);
  for (const tro of CA_THU) {
    const ca = caDau(tro); let bet = 0, back = 0, vien = 0;
    for (let i = 0; i < 6; i++) {
      const dan = Array.from({ length: 1 + i * 7 }, (_, k) => [[100, 500, 1000, 5000][k % 4], ca[(k + i) % ca.length][0], 0]);
      const r = await banCa(app, a, tro, 'ban', { dan }); assert.equal(r.st, 200, JSON.stringify(r));
      assert.equal(r.dat, dan.reduce((x, v) => x + v[0], 0)); assert.equal(r.tra, r.kq.trung.reduce((x, v) => x + v[1], 0));
      for (const [k, win] of r.kq.trung) assert.equal(win, dan[k][0] * ca.find(f => f[0] === dan[k][1])[1]);
      bet += r.dat; back += r.tra; vien += dan.length; assert.deepEqual([r.kq.live.bet, r.kq.live.back, r.kq.live.shots, r.kq.live.air], [bet, back, vien, 0]);
      await luu5(goi, a);
    }
    const chip = a.w().chip, r = await banCa(app, a, tro, 'keo'); assert.equal(r.kq.thu, back); assert.equal(r.kq.tong, bet); assert.equal(a.w().chip, chip);
    const w = a.w(); assert.deepEqual(w.log[0], [tro, back - bet]); assert.deepEqual(w.so[tro], [bet, back, 1]); assert.equal(w.live[tro].done, true);
    await luu5(goi, a);
    assert.equal((await banCa(app, a, tro, 'keo')).kq.lai, 1, 'keo lan nua khong tinh'); assert.equal(a.w().played, CA_THU.indexOf(tro) + 1);
  }
  assert.equal(a.w().chip, 1e7 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s); khongNghi(app);
  assert.equal(app.q('SELECT COUNT(*) n FROM choi_do').get().n, 0);
});

test('ban ca: gui lap khong tinh hai lan; loat sai, thieu chip, muc cu, muc hu cu thi khong mat chip', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('ca_2', 1000), ma = lan(), dan = [[100, 'com', 0], [500, 'rong', 0]];
  const l = await Promise.all(Array.from({ length: 6 }, () => a.dat({ ma, tro: 'luoi', cuoc: { viec: 'ban', ...hienCa(app, 'luoi'), dan } })));
  assert.ok(l.every(r => r.status === 200)); assert.equal(l.filter(r => !r.json.lap).length, 1); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 1);
  const r0 = l.find(r => !r.json.lap).json; a.ver = r0.ver; const chip = 400 + r0.tra; assert.equal(a.w().chip, chip);
  for (const d of [undefined, null, [], {}, [[100, 'com']], [[100, 'koi', 0]], [[100, 'constructor', 0]], [[100, 'com', 2]], [[101, 'com', 0]], [[-100, 'com', 0]], [['100', 'com', 0]], Array(41).fill([100, 'com', 0]), [[100, 'com', 1]]]) assert.equal((await banCa(app, a, 'luoi', 'ban', { dan: d })).st, 400, JSON.stringify(d));
  for (const viec of ['mo', 'constructor', undefined]) assert.equal((await banCa(app, a, 'luoi', viec, { dan })).st, 400);
  assert.equal((await banCa(app, a, 'luoi', 'ban', { dan: Array(40).fill([5000, 'com', 0]) })).thieu, true);
  assert.equal((await banCa(app, a, 'luoi', 'ban', { dan, ti: undefined })).st, 400); assert.equal((await banCa(app, a, 'luoi', 'ban', { dan, hu: { n: 10, x: 9 } })).st, 400);
  const cu = hienCa(app, 'luoi'); datCau(app, { tile: { luoi: 90, 'ca:luoi:rong': 6000 } });
  assert.equal((await banCa(app, a, 'luoi', 'ban', { dan, ...cu })).st, 400, 'ti le vua doi'); assert.equal(a.w().chip, chip);
  datCau(app, { tile: {}, sanh: { luoi: { thuong: [200], lon: [2000] } } });
  assert.equal((await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 0]] })).st, 400); const s = await banCa(app, a, 'luoi', 'ban', { dan: [[200, 'com', 0]] }); assert.equal(s.st, 200, JSON.stringify(s));
  datCau(app, { off: ['luoi'] }); assert.equal((await banCa(app, a, 'luoi', 'ban', { dan: [[200, 'com', 0]] })).st, 403); assert.equal((await banCa(app, a, 'luoi', 'keo')).st, 200, 'tro tat van keo duoc me dang do');
  assert.equal(a.w().chip, 1000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
  assert.deepEqual(hopLuat('luSanhDs().flatMap(x => x.muc)').join(), '50,100,200,300,400,500,600,700,800,900,1000,2000,3000,4000,5000', 'hop luat ve mac dinh');
  // Me cu do trinh duyet giu: khong ghi de
  app.q("UPDATE players SET w = json_set(w, '$.live.mientay', json(?)) WHERE id = ?").run(JSON.stringify({ done: false, bet: 500, back: 0, shots: 1, air: 0, airN: 0, got: {} }), a.id);
  assert.equal((await banCa(app, a, 'mientay', 'ban', { dan: [[100, 'ech', 0]] })).st, 400); assert.equal(a.w().live.mientay.bet, 500);
});

test('ban ca: phao tru phi mot lan theo gia quan tri dat, vien phao tru gia x muc, thang theo muc dan', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('ca_3', 100000);
  datCau(app, { phao: { luoi: { gia: 3, bat: 20, nhip: 2, phi: 700 } }, tile: { 'ca:luoi:com': 495000 } }); // 49,5% x 20: chac chan bat
  const phao = { gia: 3, bat: 20, phi: 700 }, l1 = lan();
  assert.equal((await banCa(app, a, 'luoi', 'phao', { lan: l1, phao: { ...phao, phi: 0 } })).st, 400); assert.equal((await banCa(app, a, 'luoi', 'phao', { phao })).st, 400); assert.equal(a.w().chip, 100000);
  let r = await banCa(app, a, 'luoi', 'phao', { lan: l1, phao }); assert.equal(r.dat, 700); assert.equal(r.kq.live.phi, 700);
  r = await banCa(app, a, 'luoi', 'phao', { lan: l1, phao }); assert.equal(r.dat, 0, 'bam lai cung ma lan doi: khong tru nua');
  r = await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 1], [100, 'com', 1]] }); assert.equal(r.dat, 600); assert.equal(r.tra, 400); assert.equal(a.w().chip, 100000 - 700 - 600 + 400);
  await luu5(goi, a);
  r = await banCa(app, a, 'luoi', 'keo'); assert.equal(r.kq.tong, 1300); assert.deepEqual(a.w().log[0], ['luoi', -900]);
  r = await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 1]] }); assert.equal(r.dat, 300, 'keo luoi xong van con phao');
  await banCa(app, a, 'luoi', 'keo', { roi: 1 }); assert.equal((await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 1]] })).st, 400, 'roi ban thi het phao');
  r = await banCa(app, a, 'luoi', 'phao', { lan: lan(), phao }); assert.equal(r.dat, 700); await luu5(goi, a); r = await banCa(app, a, 'luoi', 'keo'); assert.deepEqual(a.w().log[0], ['luoi', -700], 'chi co phi van ghi lich su');
  khongNghi(app);
});

test('ban ca: may chu rut dung ti le tung loai', () => {
  // Ti le chung va ti le rieng cua mot loai, dem bang so deu
  for (const [cfg, id, m, mau, dung] of [[{}, 'com', 2, 2000, 955], [{ tile: { luoi: 90 } }, 'he', 3, 3000, 900], [{ tile: { luoi: 90, 'ca:luoi:he': 300000 } }, 'he', 3, 1e6, 300000]])
    assert.equal(theoCa('luoi', cfg, () => { const roll = hopLuat('luRoll'); let n = 0; for (let i = 0; i < mau; i++) n += roll(m, k => { assert.equal(k, mau); return i; }, id, 1); return n; }), dung);
});

test('ban ca: kich ban DEV cho vien dau; ca me khong vao lich su', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('ca_4', 100000);
  assert.equal((await goi('POST', 'dev/next', { tro: 'luoi', kb: 'batca' })).status, 200);
  let r = await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'rong', 0]] }); assert.equal(r.kb, 'batca'); assert.equal(r.tra, 15000); assert.equal(a.w().chip, 114900);
  await luu5(goi, a);
  await goi('POST', 'dev/next', { tro: 'luoi', kb: 'suyt' }); r = await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 0]] }); assert.equal(r.kb, 'suyt'); assert.equal(r.tra, 0);
  r = await banCa(app, a, 'luoi', 'keo'); assert.equal(r.kb, 'suyt'); const w = a.w(); assert.equal(w.played, 0); assert.deepEqual(w.log, []); assert.equal(w.devBu, 14800);
  await luu5(goi, a); khongNghi(app);
  r = await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 0]] }); assert.equal(r.kb, null); assert.equal(r.kq.live.dev, undefined);
});

test('ban ca: no hu rut mot lan luc keo luoi, tinh tren ca me', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('ca_5', 1e6), t0 = app.q('SELECT json FROM config').get().json;
  datCau(app, { tile: { luoi: 85, 'hu:luoi': { n: 10, x: 1, bat: true } } }); let no = 0;
  for (let i = 0; i < 80; i++) {
    let r = await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'rong', 0], [500, 'com', 0]] }); assert.equal(r.st, 200, JSON.stringify(r)); assert.ok(!r.hu);
    r = await banCa(app, a, 'luoi', 'keo'); if (r.hu) { no++; assert.equal(r.hu, 600); } assert.equal(r.tra, 0);
  }
  assert.ok(no > 0 && no < 40, String(no)); assert.equal(a.w().chip, 1e6 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
});

test('ban ca: sung thuong van no hu o ca sau ban, moi muc dan cua hai sanh; hu = tong dat cua me x he so', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('ca_6', 1e7), MUC = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000, 3000, 4000, 5000];
  for (const tro of CA_THU) {
    datCau(app, { tile: { [tro]: 85, ['hu:' + tro]: { n: 10, x: 1, bat: true } } });
    const [ca] = caDau(tro)[0]; let no = 0;
    for (let i = 0; i < 200 && (i < MUC.length || !no); i++) {
      const muc = MUC[i % MUC.length];
      let r = await banCa(app, a, tro, 'ban', { dan: [[muc, ca, 0]] }); assert.equal(r.st, 200, `${tro} ${muc} ${JSON.stringify(r)}`); assert.ok(!r.hu);
      r = await banCa(app, a, tro, 'keo'); if (r.hu) { no++; assert.equal(r.hu, muc, `${tro} ${muc}`); }
    }
    assert.ok(no > 0, tro + ' khong no hu lan nao');
  }
  assert.equal(a.w().chip, 1e7 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
});

// Trinh duyet that (g/net.js, g/luoi.js, g/choi.js) noi vao may chu that; mang.hong: ham quyet dinh mat yeu cau hay mat cau tra loi
async function trinhDuyet(goi, a, mang, suaMa = s => s) {
  const L = require('../maychoi.js').nap(), ctx = L('globalThis'), doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), viec = []; let dangCho = 0; // so lenh da gui, trinh duyet chua nhan xong cau tra loi
  ctx.setTimeout = (fn, ms) => { const h = setTimeout(fn, Math.min(ms, 5)); h.unref?.(); return h; }; ctx.clearTimeout = clearTimeout;
  ctx.CustomEvent = class { constructor(t, o) { Object.assign(this, { type: t }, o); } };
  ctx.fetch = async (p, o = {}) => {
    const b = o.body && JSON.parse(o.body), k = mang.hong?.(p, b); if (k === 'di') throw new Error('mat mang');
    if (p.endsWith('/choi')) viec.push(b); if (p.endsWith('/save')) mang.luu = (mang.luu || 0) + 1;
    dangCho++; const r = await goi(o.method || 'GET', p.replace(/^\/?api\//, ''), b, a.ck).finally(() => dangCho--); if (k === 've') throw new Error('mat mang');
    return { ok: r.status === 200, status: r.status, json: async () => r.json };
  };
  const nghe = {}; L('document').documentElement = { dataset: { api: '' } }; L('document').addEventListener = (k, f) => { nghe[k] = f; }; L('document').dispatchEvent = L('document').removeEventListener = () => {}; L('document').head = L('document').body;
  L("var views = {}, leave = () => { const f = onLeave; onLeave = null; f && f(); }, lobby = () => {}, applyCfg = c => { CFG = c; }, rand = (a, b) => a + Math.random() * (b - a); window.onSave = undefined");
  L(doc('g/net.js')); L(suaMa(doc("g/choi.js")));
  // save() cua hop la rong; net.js chi can duoc goi khi luu
  await nghe.DOMContentLoaded(); await new Promise(r => setTimeout(r, 60));
  assert.ok(L('choiMayChu.co()')); L("var luThumb = () => '', luSize = () => {}; PLAY.luoi(); luRun(false); lu.loai = luLoai(); var con = id => ({ sp: lu.loai.find(f => f.id === id), x: 50, y: 50, dead: 0 }); lu.W = 800; lu.H = 500; lu.s = 1; var luCatch = (f, b, win) => { f.dead = 1; }; ");
  // Keo luoi khong giu cho chip, nen chip khop chua du: phai doi ca cau tra loi ve (may nang tai thi ve cham)
  const yen = async () => { for (let i = 0, k = -1; i < 400; i++) { await new Promise(r => setTimeout(r, 15)); if (!dangCho && viec.length === k && L('luChip() === w.chip')) return; k = dangCho ? -1 : viec.length; } assert.fail('con treo'); };
  return { L, viec, yen };
}

test('ban ca o trinh duyet: gom loat, vien truot khong gui, chip hai ben khop; mat cau tra loi khong tinh hai lan', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('ca_6', 100000), mang = {}, { L, viec, yen } = await trinhDuyet(goi, a, mang);
  L("for (let i = 0; i < 50; i++) { luShoot(100); if (i % 5 === 0) luRefund(100); else luHit(100, lu.loai[0], undefined, con('com')); }");
  assert.equal(L('w.chip'), 100000, 'chua co tra loi thi chua tru'); assert.equal(L('luChip()'), 96000, 'nhung da giu cho 40 vien trung');
  await yen(); assert.equal(viec.length, 1); assert.equal(viec[0].cuoc.dan.length, 40); assert.equal(L('w.chip'), a.w().chip); assert.equal(L('w.live.luoi.shots'), 40);
  // Mat cau tra loi: gui lai cung ma
  let n = 0; mang.hong = p => p.endsWith('/choi') && n++ < 2 ? 've' : null;
  L("luShoot(500); luHit(500, lu.loai[0], undefined, con('com'))"); await yen(); mang.hong = null;
  assert.equal(viec.length, 4); assert.equal(new Set(viec.slice(1).map(v => v.ma)).size, 1); assert.equal(a.w().live.luoi.shots, 41); assert.equal(L('w.chip'), a.w().chip);
  // Mat han: nha giu cho, loat sau nap lai vi dung cua may chu
  mang.hong = p => p.endsWith('/choi') ? 've' : null; L("luShoot(500); luHit(500, lu.loai[0], undefined, con('com'))"); await yen(); mang.hong = null; assert.equal(a.w().live.luoi.shots, 42);
  L("luShoot(500); luHit(500, lu.loai[0], undefined, con('com'))"); await yen(); assert.equal(a.w().live.luoi.shots, 43); assert.equal(L('w.chip'), a.w().chip); assert.ok(L('!!lu'), 'khong dong tro');
  mang.hong = p => p.endsWith('/choi') ? 'di' : null; const chip = a.w().chip; L("luShoot(500); luHit(500, lu.loai[0], undefined, con('com'))"); await yen(); mang.hong = null; assert.equal(a.w().chip, chip, 'khong toi may chu thi khong tru');
  // Phao: tru phi xong moi doi; roi ban: gui not vien da trung, keo luoi, vien dang bay khong tru
  L("luDoiPhao(); const p1 = luPhaoSo(); luPhi(p1.phi, p1, () => { lu.phao = p1; }); luPhi(p1.phi, p1, () => {})"); assert.equal(L('lu.phao'), null); await yen(); assert.ok(L('!!lu.phao')); assert.equal(a.w().live.luoi.phi, 5000);
  L("luShoot(200); luHit(100, { ...lu.loai[0], tra: 200, bat: 2 }, undefined, con('com')); luShoot(100); luQuit()"); await yen();
  const w = a.w(); assert.equal(w.live.luoi.done, true); assert.equal(w.live.luoi.shots, 44); assert.equal(w.played, 1); assert.equal(L('w.chip'), w.chip); assert.equal(L('JSON.stringify([w.log, w.so, w.live, w.played])'), JSON.stringify([w.log, w.so, w.live, w.played]));
  assert.equal(w.chip, 100000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s); assert.equal(app.q('SELECT COUNT(*) n FROM choi_do').get().n, 0); khongNghi(app);
});

test('roi tro truoc khi may chu tra loi: o Chip cua tro dang mo duoc ghi lai, cua so khac (Anh dai dien) thi giu nguyen chu', async t => {
  const { goi, nguoi } = await mo(t), a = await nguoi('ve_chip', 100000), { L } = await trinhDuyet(goi, a, {}, s => s.replace("$('slChip') || $('qyChip') || $('vtChip') || document", 'document').replace("$('ctMoHet') ?", 'false ?')); // hop gia: $ nao cung ra mot phan tu
  L("var oChip = { textContent: '' }, tim0 = document.querySelector; document.querySelector = s => s.startsWith('#body>h2+p') ? oChip : tim0(s); document.querySelectorAll = s => s === '#body #start' ? [$('start')] : []; $('body').inert = false; stake = 100");
  for (const [tro, nut] of [['taixiu', 'tai'], ['caothap', 'start']]) for (const [lop, doi] of [['g-xocdia', true], ['', false]]) {
    L(`delete w.live.${tro}; $('dlg').className = 'g-${tro}'; PLAY.${tro}(); oChip.textContent = 'Hổ'; $('dlg').open = true; var cho = $('${nut}').onclick(); $('dlg').className = '${lop}'`); await L('cho');
    assert.equal(L('oChip.textContent'), doi ? L('fmt(w.chip)') : 'Hổ', `${tro}, lop "${lop}"`);
  }
});

test('don van qua 30 ngay: giu dong ma may dang nghi do nen lam not duoc, dong cu khac van xoa; di bang chi muc', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('don_nghi', 1000), cu = Date.now() - 31 * 864e5;
  const them = (ma, tro, luc) => app.q("INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq) VALUES(?, ?, ?, ?, '{}', 0, 0, 0, 0, '{}')").run(a.id, ma, tro, luc);
  them('nghi', 'tienlen', cu); them('buoc_truoc', 'tienlen', cu); them('khac_tro', 'phom', cu); them('moi', 'phom', Date.now());
  const tao = app.q('SELECT created FROM players WHERE id = ?').get(a.id).created, ghi = (tro, g) => app.q('INSERT OR REPLACE INTO choi_do VALUES(?, ?, ?, ?)').run(a.id, tro, tao, JSON.stringify(g));
  ghi('tienlen', { nghi: { ma: 'nghi' } }); ghi('phom', { nho: 0 });
  const sql = [], store = { db: app.db, q: s => { sql.push(s); return app.q(s); }, tx: app.tx };
  taoChoi({ store, player: () => {}, publicCfg: () => ({}) }); // luc dung len don ngay, cung ham voi don moi gio
  const con = () => app.q('SELECT ma FROM choi_van ORDER BY ma').all().map(x => x.ma); assert.deepEqual(con(), ['moi', 'nghi']);
  const ke = app.q('EXPLAIN QUERY PLAN ' + sql.find(s => /^DELETE FROM choi_van/.test(s))).all(0).map(x => x.detail).join('; ');
  assert.match(ke, /SEARCH choi_van USING (COVERING )?INDEX choi_van_luc/); assert.match(ke, /SEARCH d USING PRIMARY KEY/); assert.doesNotMatch(ke, /SCAN/);
  ghi('tienlen', { nho: 0 }); taoChoi({ store, player: () => {}, publicCfg: () => ({}) }); assert.deepEqual(con(), ['moi'], 'lam not xong thi don');
});

test('ban ca o trinh duyet: het chip giu cho thi khong ban duoc; me cu cua trinh duyet dong theo cach cu', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('ca_7', 1000);
  app.q("UPDATE players SET w = json_set(w, '$.live.luoi', json(?)) WHERE id = ?").run(JSON.stringify({ done: false, bet: 500, back: 0, shots: 2, air: 300, airN: 1, got: {} }), a.id);
  const { L } = await trinhDuyet(goi, a, {});
  assert.equal(L('w.chip'), 1300); assert.equal(L('w.live.luoi.done'), true); assert.equal(L('w.log.length'), 1);
  assert.equal(L('let k = 0; while (luShoot(500)) k++; k'), 2); assert.equal(L('luChip()'), 300); assert.equal(L('w.chip'), 1300);
  L('luRefund(500); luRefund(500)'); assert.equal(L('luChip()'), 1300);
});

test('ban ca o trinh duyet: Tu ban dung dung muc so du, tinh ca vien dang bay va dang cho gui', async t => {
  const { app, goi, nguoi } = await mo(t);
  for (const kieu of ['khach', 'maychu']) {
    const a = await nguoi('dung_' + kieu, 100000), { L } = await trinhDuyet(goi, a, {});
    if (kieu === 'khach') L('choiMayChu.co = () => false');
    // Ban 10 vien 100 thi con dung 99.000; nua so vien da trung va cho gui, nua con dang bay
    const n = L(`luBet = 100; lu.tu = 1000; lu.dung = 99000; lu.phao = null; lu.muc = null; var ban = 0;
      for (let i = 0; i < 60 && lu.tu; i++) { lu.cool = 0; const k = lu.shots.length; luFire(); if (lu.shots.length > k) { ban++; if (ban % 2) { lu.shots.pop(); luShootTrung(); } } } ban`.replace('luShootTrung()', "(choiMayChu.co() ? luHit(100, lu.loai[0], undefined, con('com')) : 0)"));
    assert.equal(n, 10, kieu); assert.equal(L('lu.tu'), 0, kieu); assert.equal(L('luChip()'), 99000, kieu);
    L('luQuit()');
  }
  khongNghi(app);
});

// ---- Muc sanh quan tri dat: may chu tu kiem ----
const SANH_THU = { baccarat: { chinh: [200, 1000] }, baicao: { chinh: [200, 1000] }, poker: { chinh: [200, 1000] }, xidach: { chinh: [200, 1000] }, caothap: { chinh: [200, 1000] }, pokerdoi: { chinh: [200, 1000] }, tienlen: { chinh: [200, 1000] }, demla: { chinh: [200, 1000] }, phom: { chinh: [200, 1000] } };
test('muc sanh doi giua van: van do choi not duoc, mo lai lay dung van; kich ban DEV van con nguyen', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('sanh_2', 1e6);
  let r; do r = await choiBuoc(a, 'xidach', { viec: 'mo', muc: 50 }); while (r.v.done);
  while (!r.v.done && !duDan(r.v.me)) { r = await choiBuoc(a, 'xidach', tiep(r.v, 'rut')); if (r.v.done) do r = await choiBuoc(a, 'xidach', { viec: 'mo', muc: 50 }); while (r.v.done); }
  // La dau 2 hay At khong doan duoc mot phia: bo van do roi mo lai (khong bo thi may chu tra dung van cu, lap mai)
  let c; for (;;) { c = await choiBuoc(a, 'caothap', { viec: 'mo', muc: 50 }); if (c.v.c[0] !== 2 && c.v.c[0] !== 14) break; app.q("DELETE FROM choi_do WHERE pid = ? AND tro = 'caothap'").run(a.id); }
  datCau(app, { sanh: SANH_THU });
  const l = await choiBuoc(a, 'xidach', { viec: 'mo', muc: 50 }); assert.equal(l.kq.lai, 1, 'van do lay lai duoc');
  r = await choiBuoc(a, 'xidach', tiep(l.v, 'dung')); assert.equal(r.st, 200, JSON.stringify(r)); assert.equal(r.v.done, true); assert.equal(r.v.bet, 50);
  assert.equal((await choiBuoc(a, 'caothap', tiep(c.v, 'cao'))).st, 200); assert.equal((await choiBuoc(a, 'xidach', { viec: 'mo', muc: 50 })).st, 400);
  const kb = Object.keys(require('../dev.js').KICHBAN.poker)[0]; assert.equal((await goi('POST', 'dev/next', { tro: 'poker', kb })).status, 200);
  assert.equal((await a.dat({ tro: 'poker', cuoc: { muc: 50 } })).status, 400); const p = await a.dat({ tro: 'poker', cuoc: { muc: 200 } }); assert.equal(p.status, 200); assert.equal(p.json.kb, kb, 'bi tu choi thi kich ban chua dung mat');
});

test('ban ca: doi hu hay gia phao giua me thi khong ban tiep theo muc cu, keo luoi van duoc', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_40', 100000);
  const dan = [[100, 'com', 0]];
  assert.equal((await banCa(app, a, 'luoi', 'ban', { dan })).st, 200);
  datCau(app, { tile: { luoi: 90, 'hu:luoi': { bat: true, n: 100, x: 2 } } });
  const chip = a.w().chip, r = await banCa(app, a, 'luoi', 'ban', { dan });
  assert.equal(r.st, 400, JSON.stringify(r)); assert.equal(a.w().chip, chip);
  assert.equal((await banCa(app, a, 'luoi', 'keo')).st, 200);
  assert.equal((await banCa(app, a, 'luoi', 'ban', { dan })).st, 200);
  datCau(app, { tile: {} }); await banCa(app, a, 'luoi', 'keo', { roi: 1 });
  const phao = hopLuat('(({ gia, bat, phi }) => ({ gia, bat, phi }))(luPhaoSo())');
  assert.equal((await banCa(app, a, 'luoi', 'phao', { lan: lan(), phao: JSON.parse(JSON.stringify(phao)) })).st, 200);
  app.q("UPDATE choi_do SET g = json_set(g, '$.phao.bat', 3) WHERE pid = ?").run(a.id); // muc da mua khac muc dang ap
  const truoc = a.w().chip;
  assert.equal((await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 1]] })).st, 400); assert.equal(a.w().chip, truoc);
  assert.equal((await banCa(app, a, 'luoi', 'ban', { dan })).st, 200, 'sung thuong van ban duoc');
});

// ---- Bai doi khang: Tien Len, Dem La, Phom. May chu giu bai ba may va noc ----
const BAI = { tienlen: 1, samloc: 1, demla: 26, phom: 1 }, goiL = (ten, ...a) => JSON.parse(JSON.stringify(hopLuat(ten)(...a)) ?? 'null');
const giuBai = (app, a, tro) => JSON.parse(app.q('SELECT g FROM choi_do WHERE pid = ? AND tro = ?').get(a.id, tro).g);
// Mot nuoc hop le bat ky cua nguoi choi, chi dua vao phan duoc thay
function nuocBai(tro, v, i) {
  if (tro === 'phom') {
    if (v.phase === 'take') return tiep(v, i % 2 && goiL('pmEatable', v) ? 'an' : 'boc');
    const l = goiL('pmDiscards', v.hands[0], v.eaten[0]); return tiep(v, 'danh', { la: hopLuat('pmKey')(v.hands[0][l[i % l.length]]) });
  }
  if (tro === 'samloc') { if (v.hoi) return tiep(v, i % 5 ? 'khong' : 'bao'); const l = goiL('TL_SAMLOC.nuoc', v); return l.length && (i % 3 || !v.table) ? tiep(v, 'danh', { la: l[i % l.length] }) : tiep(v, 'bo'); }
  const l = goiL('tlLegal', v.hands[0], v.table, v.must); return l.length && (i % 3 || !v.table) ? tiep(v, 'danh', { la: l[i % l.length] }) : tiep(v, 'bo');
}
const KHOA = new Set('bet gia hands turn must table by prev passed say win white first phase stock eaten discards melds sent order turns last winner u done van buoc may tile he dau hoi sam ra bq chan back'.split(' '));
// Khong ban nao gui ve duoc chua bai cua may, noc hay kich ban khi van chua xong
function kin(tro, v) {
  for (const k of Object.keys(v)) assert.ok(KHOA.has(k), `${tro} lo ${k}`);
  if (v.stock) assert.ok(v.stock.every(c => c === null));
  if (!v.done) { assert.ok(v.hands.slice(1).flat().every(c => c === null), tro); assert.ok(!('win' in v) && !('winner' in v) && !('back' in v)); }
}
const dungTra = (tro, v) => tro === 'tienlen' ? (v.win === 0 ? 380 : 0) : tro === 'demla' ? hopLuat('dlTra')(v) : tro === 'samloc' ? (v.win === 0 ? v.sam === 0 ? 230 : 210 : v.sam === 0 ? 0 : 10 * (10 - v.hands[0].length)) : v.winner === 0 ? 380 : 0;

test('bai doi khang: bai may khong lo, chip khop so sach, luu lai vi khong bi nghi, ai nhat van truoc di dau', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('bai_1', 1000000); let van = 0;
  for (const tro of Object.keys(BAI)) { let nhat = null; for (let k = 0; k < 15; k++) {
    let r = await choiBuoc(a, tro, { viec: 'mo', muc: 100 }), i = k; assert.equal(r.st, 200, JSON.stringify(r)); assert.equal(r.dat, 100 * BAI[tro]);
    const dau = r.kq.di.length > 1 ? r.kq.di[0][1] : r.v; assert.deepEqual(r.kq.di[0][0], { deal: 1 });
    if (nhat !== null && !r.v.done && tro !== 'samloc') assert.equal(tro === 'phom' ? dau.first : dau.turn, nhat);
    for (;;) {
      kin(tro, r.v); r.kq.di.forEach(([, v], j) => { if (j < r.kq.di.length - 1) { kin(tro, v); assert.ok(!v.done && v.turn !== 0); } else assert.equal(v, undefined); });
      await luu5(goi, a);
      if (r.v.done) break;
      assert.equal(r.v.turn, 0); assert.equal(r.tra, 0);
      const g = giuBai(app, a, tro), la = [...g.hands.flat(), ...(g.stock || [])]; assert.ok(la.every(Boolean) || tro !== 'phom'); assert.deepEqual(g.hands[0], r.v.hands[0]); assert.equal(g.di, undefined);
      r = await choiBuoc(a, tro, nuocBai(tro, r.v, i++)); assert.equal(r.st, 200, JSON.stringify(r));
    }
    van++; nhat = tro === 'phom' ? r.v.winner : r.v.win; assert.ok(r.v.hands.flat().every(c => c !== null));
    assert.equal(r.tra, dungTra(tro, r.v)); assert.deepEqual(a.w().log[0], [tro, r.tra - 100 * BAI[tro]]);
    assert.equal(a.w().chip, 1000000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s); assert.equal(a.w().played, van);
    app.q(`UPDATE players SET w = json_set(w, '$.live.${tro}.win', 0, '$.live.${tro}.winner', 0) WHERE id = ?`).run(a.id); // sua ban o trinh duyet khong doi duoc ai di truoc
  } }
  assert.ok(!/"di":/.test(app.q('SELECT group_concat(kq) k FROM choi_van').get().k)); khongNghi(app);
});

test('bai doi khang: nuoc sai, buoc cu, mo de, gui lap, thieu chip deu khong tinh', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('bai_2', 3000);
  for (const muc of [9, 10.5, '100', -100, 1e7 + 1]) for (const tro of Object.keys(BAI)) assert.equal((await choiBuoc(a, tro, { viec: 'mo', muc })).st, 400);
  assert.equal((await choiBuoc(a, 'demla', { viec: 'mo', muc: 384616 })).st, 400, 'giu truoc qua muc dat cao nhat');
  assert.equal((await choiBuoc(a, 'demla', { viec: 'mo', muc: 116 })).thieu, true, 'phai du 26 la'); assert.equal(a.w().chip, 3000);
  for (const tro of Object.keys(BAI)) {
    let r; do r = await choiBuoc(a, tro, { viec: 'mo', muc: 10 }); while (r.v.done);
    const chip = a.w().chip, v = r.v, g = giuBai(app, a, tro), sai = tro === 'phom'
      ? [['danh', { la: hopLuat('pmKey')(g.hands[1][0]) }], ['danh', { la: hopLuat('pmKey')(g.stock.at(-1)) }], ['danh', {}], ['danh', { la: null }], ['danh', { la: '20' }], [v.phase === 'take' ? 'danh' : 'boc', { la: hopLuat('pmKey')(v.hands[0][0]) }], ...(v.phase === 'take' && hopLuat('pmEatable')(v) ? [] : [['an']]), ['bo'], ['constructor']]
      : [['danh', { la: [g.hands[1][0]] }], ['danh', { la: [v.hands[0][0], v.hands[0][0]] }], ['danh', { la: [v.hands[0][0], v.hands[0][12]] }], ['danh', { la: [] }], ['danh', { la: ['0'] }], ['danh', { la: 'x' }], ['danh', { la: Array(500).fill(0) }], ['danh', {}], ...(v.table ? [] : [['bo']]), ['boc'], ['__proto__']];
    for (const [viec, them] of sai) assert.equal((await choiBuoc(a, tro, tiep(v, viec, them))).st, 400, `${tro} ${viec} ${JSON.stringify(them)}`);
    assert.deepEqual(giuBai(app, a, tro), g); assert.equal(a.w().chip, chip);
    r = await choiBuoc(a, tro, { viec: 'mo', muc: 50 }); assert.equal(r.kq.lai, 1); assert.equal(r.v.van, v.van); assert.equal(a.w().chip, chip, 'bo van thua roi mo van moi khong duoc');
    const ma = crypto.randomUUID(), c = nuocBai(tro, v, 1), l = await Promise.all([1, 2, 3].map(() => a.dat({ ma, tro, cuoc: c }))); assert.ok(l.every(x => x.status === 200), JSON.stringify(l[0].json));
    assert.equal(l.filter(x => !x.json.lap).length, 1); a.ver = l.find(x => !x.json.lap).json.ver; for (const x of l) if (x.json.lap) kin(tro, x.json.kq.live);
    if (!l[0].json.kq.live.done) { r = await choiBuoc(a, tro, c); assert.equal(r.kq.lai, 1); assert.equal(r.v.buoc, 1); }
  }
  app.q("UPDATE players SET w = json_set(w, '$.live.phom', json(?)) WHERE id = ?").run(JSON.stringify({ bet: 10, done: false }), a.id);
  app.q('DELETE FROM choi_do').run(); assert.equal((await choiBuoc(a, 'phom', { viec: 'mo', muc: 10 })).st, 400);
  assert.equal(a.w().chip, 3000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
});

test('bai doi khang: van sap san cua DEV chay o may chu, khong lo kich ban', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('bai_3', 100000);
  for (const [tro, kb, tra, ai] of [['tienlen', 'toitrang', 380, 0], ['tienlen', 'tuquyheo', 380, 0], ['tienlen', 'suyt', 0, 1], ['demla', 'toitrang', 2600 + 3900 - 195, 0], ['demla', 'suyt', 1300, 1], ['phom', 'u', 380, 0], ['phom', 'mayu', 0, 1], ['phom', 'suyt', 0, 1]]) {
    await goi('POST', 'dev/next', { tro, kb }); const r = await choiBuoc(a, tro, { viec: 'mo', muc: 100 });
    assert.equal(r.kb, kb, JSON.stringify(r).slice(0, 200)); assert.ok(r.v.done); assert.equal(r.tra, tra, tro + kb); assert.equal(r.v.win ?? r.v.winner, ai);
  }
  await goi('POST', 'dev/next', { tro: 'tienlen', kb: 'chatheo' }); let r = await choiBuoc(a, 'tienlen', { viec: 'mo', muc: 100 }); kin('tienlen', r.v);
  assert.equal(r.v.by, 3); assert.ok(r.v.table[0] >= 48); const quy = goiL('tlLegal', r.v.hands[0], r.v.table, false).find(m => m.length === 4);
  r = await choiBuoc(a, 'tienlen', tiep(r.v, 'danh', { la: quy })); assert.equal(r.kq.di[0][0].chop, 'CHẶT HEO!');
  await luu5(goi, a); while (!r.v.done) r = await choiBuoc(a, 'tienlen', nuocBai('tienlen', r.v, 1));
  assert.equal(a.w().played, 0); assert.deepEqual(a.w().log, []); assert.equal(a.w().devBu, a.w().chip - 100000); await luu5(goi, a); khongNghi(app);
});

test('bai doi khang o trinh duyet: dien lai tung nuoc roi khop ban cua may chu; chip khong lo ket qua truoc', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('bai_4', 1000000), mang = {}, { L } = await trinhDuyet(goi, a, mang, s => s.replaceAll("!$('dlg').classList.contains('g-' + tro)", 'false'));
  const cho = async dk => { for (let i = 0; i < 3000; i++) { if (L(dk)) return; await new Promise(r => setTimeout(r, 5)); } assert.fail('cho qua lau: ' + dk); };
  L(`globalThis.loiDien = []; globalThis.soDien = 0; const veTl = tlRender, vePm = pmDraw;
    const soat = (g, phat) => { if (phat) soDien++; if (phat && (g.done || g.turn === 0)) loiDien.push('ban dien sai'); if (phat && phat.chip !== w.chip - globalThis.traVe()) loiDien.push('lo chip'); };
    globalThis.traVe = () => { const g = w.live[khoaNay]; return !g.done ? 0 : khoaNay === 'phom' ? g.winner === 0 ? pmPrize(g.bet) : 0 : tlKieu.tra(g); };
    var khoaNay; tlRender = m => { soat(tlState(), tlPhat); return veTl(m); }; pmDraw = (...x) => { soat(pmState(), pmPhat); return vePm(...x); };`);
  for (const tro of Object.keys(BAI)) for (let k = 0; k < 4; k++) {
    L(`khoaNay = '${tro}'; stake = 100; PLAY.${tro}(); ${tro === 'phom' ? 'pmMo()' : 'tlDeal()'}`);
    for (let i = 0; ; i++) {
      await cho(`w.live.${tro}?.may && (${i} ? w.live.${tro}.done || w.live.${tro}.buoc === ${i} : w.live.${tro}.buoc === 0) && !tlPhat && !pmPhat`);
      const v = JSON.parse(L(`JSON.stringify(w.live.${tro})`)); assert.deepEqual(v, a.w().live[tro]); assert.equal(L('w.chip'), a.w().chip);
      if (v.done) break;
      const c = nuocBai(tro, v, i + k);
      // Giua van dong tro va mo lai, hay mat cau tra loi: van dung ban cua may chu
      if (i === 1) L(`tlStop(); PLAY.${tro}()`); if (i === 2) { let n = 0; mang.hong = p => p.endsWith('/choi') && n++ < 1 ? 've' : null; }
      L(c.viec === 'danh' ? tro === 'phom' ? `pmSel = ${c.la}; pmOut()` : `tlAct(0, ${JSON.stringify(c.la)})` : c.viec === 'bo' ? 'tlAct(0, null)' : tro === 'samloc' ? `smHoi(${c.viec === 'bao'})` : `pmMyTake(${c.viec === 'an'})`);
    }
    L(`w.live.${tro} = undefined; delete w.live.${tro}`);
  }
  assert.equal(L('loiDien.join()'), ''); assert.ok(L('soDien') > 40, 'co dien tung nuoc'); await cho('true'); assert.equal(a.w().played, 4 * Object.keys(BAI).length); khongNghi(app);
  assert.equal(a.w().chip, 1000000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
});

// ---- Lo To: cuoc kem to giay; may chu kiem to, rut 60 bi ----
test('lo to: may chu kiem to, rut bi, tra dung luat; to sai khong mat chip; gui lai cung ma khong tru hai lan', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_81', 100000), to = [[1, 12, 23, 34, 45], [2, 13, 24, 35, 46], [3, 14, 25, 36, 47]];
  for (const cuoc of [{ muc: 100 }, { muc: 100, to: [to[0]] }, { muc: 100, to: [to[0], to[0], to[2]] }, { muc: 100, to: 'abc' }, { muc: 9, to }, { muc: -100, to }]) assert.equal((await a.dat({ tro: 'loto', cuoc })).status, 400, JSON.stringify(cuoc));
  for (let i = 0; i < 20; i++) {
    const ma = crypto.randomUUID(), r = await a.dat({ tro: 'loto', ma, cuoc: { muc: 100, to } });
    assert.equal(r.status, 200, JSON.stringify(r.json)); a.ver = r.json.ver;
    assert.equal(new Set(r.json.kq.bi).size, 60);
    assert.equal(r.json.tra, 100 * hopLuat('loXet')(to, r.json.kq.bi).he);
    const lai = await a.dat({ tro: 'loto', ma, cuoc: { muc: 500, to } }); assert.equal(lai.json.tra, r.json.tra); assert.equal(lai.json.dat, 100);
  }
  assert.equal(a.w().chip, 100000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
  assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 20);
  assert.equal(app.q('SELECT COUNT(*) n FROM nghi_van').get().n, 0);
});

// ---- Muc cuoc cua sanh do quan tri dat: may chu ap ca khi goi thang /api/choi ----
const MUC_THU = { tienlen: [50, 200], samloc: [50, 200], demla: [50, 200], phom: [50, 200], xidach: [50, 200], caothap: [50, 200], pokerdoi: [50, 200], baicao: [50, 200], lieng: [50, 200], maubinh: [50, 200], poker: [50, 200], baccarat: [50, 200] };
const cuocThu = (tro, muc) => tro === 'baccarat' ? { cua: { p: muc } } : Object.hasOwn(NHIEU, tro) ? { viec: 'mo', muc } : { muc };
const docNghi = app => app.q('SELECT pid, ma, n, nd FROM nghi_van').all();

test('muc sanh: goi thang ngoai muc bi tu choi, khong mat chip, ghi nghi van; dung muc thi choi duoc', async t => {
  const { app, nguoi } = await mo(t), CFG_SANH = hopLuat('SANH_NOI').filter(id => !CA_TRO.includes(id));
  assert.deepEqual([...CFG_SANH].sort(), Object.keys(MUC_THU).sort(), 'moi tro bai chinh duoc muc deu duoc thu');
  datCau(app, { sanh: Object.fromEntries(Object.entries(MUC_THU).map(([id, m]) => [id, { chinh: m }])) });
  let i = 0;
  for (const tro of CFG_SANH) {
    const a = await nguoi('sanh_' + i++, 1e6), cua = docNghi(app).length;
    for (const muc of [10, 49, 75, 10010, 1e5 + 1]) { const r = await a.dat({ tro, cuoc: cuocThu(tro, muc) }); assert.equal(r.status, 400, `${tro} ${muc}`); assert.match(r.json.error, /không còn trong sảnh/); }
    assert.equal(a.w().chip, 1e6); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ?').get(a.id).n, 0); assert.equal(app.q('SELECT COUNT(*) n FROM choi_do WHERE pid = ?').get(a.id).n, 0);
    const l = docNghi(app); assert.equal(l.length, cua + 1); assert.deepEqual([l.at(-1).pid, l.at(-1).ma, l.at(-1).n], [a.id, 'dat_la', 5]); assert.match(l.at(-1).nd, new RegExp(`^${tro}: .*100\\.001`));
    const r = await a.dat({ tro, cuoc: cuocThu(tro, 200) }); assert.equal(r.status, 200, tro + JSON.stringify(r.json)); assert.equal(docNghi(app).length, cua + 1, 'dung muc thi khong bi nghi');
  }
});

test('muc sanh: tro khong dat muc rieng nhu cu; van do mo truoc khi doi muc van choi not; ban ca ngoai muc cung bi ghi', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('sanh_a', 1e6);
  let r = await choiBuoc(a, 'pokerdoi', { viec: 'mo', muc: 30 }); assert.equal(r.st, 200);
  datCau(app, { sanh: { pokerdoi: { chinh: [500] }, baccarat: { chinh: [50, 200] } } });
  r = await choiBuoc(a, 'pokerdoi', tiep(r.v, 'doi', { giu: [1, 1, 1, 1, 1] })); assert.equal(r.st, 200, 'van do choi not'); assert.ok(r.v.done);
  for (const [tro, cuoc] of [['poker', { muc: 37 }], ['baccarat', { cua: { p: 250, t: 1050 } }]]) { const x = await a.dat({ tro, cuoc }); assert.equal(x.status, 200, tro); a.ver = x.json.ver; }
  khongNghi(app);
  assert.equal((await a.dat({ tro: 'baccarat', cuoc: { cua: { p: 200, t: 10 } } })).status, 400, 'mot cua duoi muc'); assert.equal(docNghi(app)[0].n, 1);
  assert.equal((await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 0], [101, 'com', 0], ['<b>', 'com', 0]] })).st, 400);
  assert.equal(docNghi(app)[0].n, 2); assert.match(docNghi(app)[0].nd, /^luoi: .*101, lạ không/); assert.doesNotMatch(docNghi(app)[0].nd, /</);
});

test('muc sanh: muc vua doi trong mot gio thi tu choi ma khong ghi oan; muc chua tung co van bi ghi', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('sanh_b', 1e6), dat = muc => a.dat({ tro: 'poker', cuoc: { muc } });
  const doi = (truoc, sau, at) => { app.q('INSERT INTO sanh_so(at, ai, tro, truoc, sau, lydo) VALUES(?, ?, ?, ?, ?, ?)').run(at, 'thu', 'poker', JSON.stringify(truoc), JSON.stringify(sau), 'thu'); datCau(app, { sanh: { poker: sau } }); };
  doi({ chinh: [100] }, { chinh: [500] }, Date.now() - 2 * 3600000); assert.equal((await dat(100)).status, 400); assert.equal(docNghi(app)[0].n, 1, 'doi da lau');
  doi({ chinh: [500] }, { chinh: [700] }, Date.now());
  assert.equal((await dat(500)).status, 400); assert.equal(docNghi(app)[0].n, 1, 'ban mo tu truoc');
  assert.equal((await dat(600)).status, 400); assert.equal(docNghi(app)[0].n, 2);
  assert.equal(a.w().chip, 1e6);
});

test('muc sanh o trinh duyet: chip Baccarat dat tu muc cu thi bao tai cho, khong gui nen khong bi nghi oan', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('sanh_c', 1e6), sanh = { baccarat: { chinh: [200, 500] } };
  datCau(app, { sanh }); const { L } = await trinhDuyet(goi, a, {});
  L(`CFG.sanh = ${JSON.stringify(sanh)}; globalThis.loiBao = []; const veBc = PLAY.baccarat; PLAY.baccarat = x => { if (x?.msg) loiBao.push(x.msg); return veBc(x); };`);
  const bam = async cua => { L(`bnBets.baccarat = ${JSON.stringify(cua)}; PLAY.baccarat(); $('bnGo').onclick()`); await new Promise(r => setTimeout(r, 300)); };
  await bam({ p: 200, t: 10 }); assert.match(L('loiBao.join()'), /Mức sảnh vừa đổi/); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 0); khongNghi(app);
  await bam({ p: 700 }); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 1); khongNghi(app);
});

test('muc sanh: Baccarat 300 o sanh 200/500 khong ghep duoc tu chip nao nen bi tu choi; 700, 900 thi nhan', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('sanh_d', 1e6), sanh = { baccarat: { chinh: [200, 500] } }; datCau(app, { sanh });
  const dat = async p => { const r = await a.dat({ tro: 'baccarat', cuoc: { cua: { p } } }); if (r.status === 200) a.ver = r.json.ver; return r.status; };
  assert.equal(await dat(300), 400); assert.equal(a.w().chip, 1e6); for (const n of [200, 400, 500, 700, 900]) assert.equal(await dat(n), 200, String(n));
  const b = await nguoi('sanh_e', 1e6), { L, viec } = await trinhDuyet(goi, b, {}); L(`CFG.sanh = ${JSON.stringify(sanh)}`);
  L("bnBets.baccarat = { p: 300 }; PLAY.baccarat(); $('bnGo').onclick()"); await new Promise(r => setTimeout(r, 200)); assert.equal(viec.length, 0, 'bao tai cho, khong gui');
});

test('muc sanh o trinh duyet: man ve tu truoc khi doi muc thi bao va ve lai voi muc moi, khong gui nen khong bi nghi oan; van do choi not', async t => {
  const { app, goi, nguoi } = await mo(t), DAU = { chinh: [50, 100] }, SAU = { chinh: [200, 500] }, cho = () => new Promise(r => setTimeout(r, 200));
  const NUT = { baicao: "$('deal').onclick()", poker: "$('deal').onclick()", tienlen: 'tlDeal()', samloc: 'tlDeal()', demla: 'tlDeal()', phom: 'pmMo()' }, NHIEU_NUT = { xidach: '#deal', caothap: '#start', pokerdoi: '#pdChia', lieng: '#deal', maubinh: '#deal' };
  assert.deepEqual([...Object.keys(NUT), ...Object.keys(NHIEU_NUT), 'baccarat'].sort(), Object.keys(MUC_THU).sort(), 'tro moi co sanh thi them vao day');
  for (const tro of [...Object.keys(NUT), ...Object.keys(NHIEU_NUT)]) {
    const a = await nguoi('ve_' + tro, 1e6), { L, viec } = await trinhDuyet(goi, a, {}, s => s.replaceAll("!$('dlg').classList.contains('g-' + tro)", 'false'));
    // Hop gia khong tim duoc nut bang querySelectorAll: dua nut gan cho ra ngoai
    L("$('dlg').open = true; var nutGan = {}; document.querySelectorAll = s => { const k = s.replace('#body ', ''); return k.startsWith('#') ? [nutGan[k] = {}] : []; }");
    app.q('INSERT INTO sanh_so(at, ai, tro, truoc, sau, lydo) VALUES(?, ?, ?, ?, ?, ?)').run(Date.now() - 2 * 3600000, 'thu', tro, JSON.stringify(DAU), JSON.stringify(SAU), 'thu');
    datCau(app, { sanh: { [tro]: SAU } });
    L(`var bao = []; { const ve = PLAY.${tro}; PLAY.${tro} = (...x) => { bao.push(...x); return ve(...x); }; } CFG.sanh = ${JSON.stringify({ [tro]: DAU })}; stake = 50; PLAY.${tro}(); CFG.sanh = ${JSON.stringify({ [tro]: SAU })}`);
    const bam = async () => { L(NUT[tro] || `nutGan['${NHIEU_NUT[tro]}'].onclick()`); await cho(); };
    await bam(); assert.equal(viec.length, 0, tro + ' khong gui muc cu'); assert.ok(L('bao.includes(BN_LECH)'), tro); assert.equal(L('stake'), 200, tro + ' ve lai voi muc moi'); assert.equal(L('w.chip'), 1e6);
    await bam(); assert.equal(viec.length, 1, tro); assert.equal(viec[0].cuoc.muc, 200); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ?').get(a.id).n, 1, tro); khongNghi(app);
  }
  // Van do mo o muc 50 roi quan tri doi muc: buoc sau van gui
  datCau(app, { sanh: {} }); const a = await nguoi('ve_do', 1e6); let r = await choiBuoc(a, 'pokerdoi', { viec: 'mo', muc: 50 });
  const { L } = await trinhDuyet(goi, a, {}); L("$('dlg').open = true; var nutGan = {}; document.querySelectorAll = s => { const k = s.replace('#body ', ''); return k.startsWith('#') ? [nutGan[k] = {}] : []; }");
  datCau(app, { sanh: { pokerdoi: SAU } }); L(`stake = 50; CFG.sanh = ${JSON.stringify({ pokerdoi: SAU })}; PLAY.pokerdoi(); nutGan['#pdDoi'].onclick()`); await cho();
  assert.equal(a.w().live.pokerdoi.done, true); assert.equal(a.w().live.pokerdoi.bet, 50); khongNghi(app);
});

test('muc sanh o trinh duyet, ban ca: man con muc dan cu thi khong gui, chuyen muc gan nhat, tat Tu ban, khong bi nghi oan; kieu khach nhu cu', async t => {
  const { app, goi, nguoi } = await mo(t), DAU = { thuong: [100, 500], lon: [1000, 5000] }, SAU = { thuong: [200, 800], lon: [2000, 9000] }, cho = () => new Promise(r => setTimeout(r, 200));
  for (const tro of CA_THU) {
    const a = await nguoi('dan_' + tro, 1e6), { L, viec } = await trinhDuyet(goi, a, {}), ban = () => viec.filter(v => v.cuoc.viec === 'ban'), van = () => app.q("SELECT COUNT(*) n FROM choi_van WHERE pid = ? AND dat > 0").get(a.id).n;
    L(`PLAY.${tro}(); luRun(false); lu.W = 800; lu.H = 500; lu.s = 1; lu.loai = luLoai(); var ca0 = () => ({ sp: lu.loai[0], x: 50, y: 50, dead: 0 }), trung = () => { const b = lu.shots.pop(); luHit(b.bet, lu.loai[0], undefined, ca0()); }, no = () => { lu.cool = 0; luFire(); }`);
    app.q('INSERT INTO sanh_so(at, ai, tro, truoc, sau, lydo) VALUES(?, ?, ?, ?, ?, ?)').run(Date.now() - 2 * 3600000, 'thu', tro, JSON.stringify(DAU), JSON.stringify(SAU), 'thu'); datCau(app, { sanh: { [tro]: SAU } });
    // Hai vien ban truoc khi trang biet muc moi: mot da trung dang cho gui, mot con bay
    L(`CFG.sanh = ${JSON.stringify({ [tro]: DAU })}; luBet = 100; lu.tu = 1000; no(); no(); trung(); CFG.sanh = ${JSON.stringify({ [tro]: SAU })}`); assert.equal(L('lu.shots.length'), 1);
    L('no()'); assert.equal(L('lu.shots.length'), 1, tro + ' khong ban vien muc cu'); assert.deepEqual([L('luBet'), L('lu.tu'), L('lu.said')], [200, 0, L('BN_LECH')], tro);
    // Vien muc moi gui cung luc van duoc nhan, khong bi vien cu keo theo
    L('trung(); no(); trung()'); await cho(); assert.deepEqual(ban().flatMap(v => v.cuoc.dan.map(d => d[0])), [200], tro); assert.equal(van(), 1); assert.equal(L('luChip()'), L('w.chip'), 'nha het giu cho'); assert.equal(L('w.chip'), a.w().chip);
    // Gan nhat, ke ca sang sanh khac; ky nang danh cung khong ban muc cu
    L('luBet = 5000; no()'); assert.equal(L('luBet'), 2000); assert.equal(L('luSanhId'), 'lon');
    L("luBet = 1000; lu.fish = [Object.assign(ca0(), { a: 0 })]; var goc0 = luBomCa; luBomCa = () => lu.fish"); assert.equal(L('luBom(50, 50)'), 0); assert.equal(L('luBet'), 800); await cho(); assert.equal(ban().length, 1); L('luBomCa = goc0');
    khongNghi(app);
    L('choiMayChu.co = () => false; luBet = 100; lu.shots = []; lu.tu = 0; no()'); assert.deepEqual([L('lu.shots.length'), L('luBet')], [1, 100], 'kieu khach nhu cu');
  }
});

test('lo to, cao the, poker doi bai: gui song song cung ma hay khac ma deu chi tinh mot lan; thieu chip khong tru', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_82', 100000), to = [[1, 12, 23, 34, 45], [2, 13, 24, 35, 46], [3, 14, 25, 36, 47]];
  const dung = () => assert.equal(a.w().chip, 100000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s), nap3 = f => Promise.all([1, 2, 3].map(f));
  for (const [tro, cuoc] of [['loto', { muc: 100, to }], ['caothe', { muc: 100 }]]) for (let i = 0; i < 5; i++) {
    const ma = crypto.randomUUID(), l = await nap3(() => a.dat({ ma, tro, cuoc }));
    assert.ok(l.every(r => r.status === 200), JSON.stringify(l[0].json)); assert.equal(l.filter(r => !r.json.lap).length, 1);
    // Khac ma nhung cung ver (hai tab): chi mot van duoc nhan
    a.ver = l[0].json.ver; const k = await nap3(() => a.dat({ tro, cuoc }));
    assert.deepEqual(k.map(r => r.status).sort(), [200, 409, 409]); a.ver = k.find(r => r.status === 200).json.ver; dung();
  }
  for (let i = 0; i < 5; i++) {
    const m = await choiBuoc(a, 'pokerdoi', { viec: 'mo', muc: 100 }), cuoc = tiep(m.v, 'doi', { giu: [1, 0, 0, 0, 0] }), ma = crypto.randomUUID();
    const l = await nap3(() => a.dat({ ma, tro: 'pokerdoi', cuoc })); assert.equal(l.filter(r => !r.json.lap).length, 1); a.ver = l[0].json.ver; dung();
    // Doi lan nua van da xong: chi nhan lai man hinh, khong rut va khong tra them
    const chip = a.w().chip, lai = await a.dat({ tro: 'pokerdoi', cuoc }); assert.equal(lai.json.kq.lai, 1); assert.equal(lai.json.tra, 0); assert.equal(a.w().chip, chip); a.ver = lai.json.ver;
  }
  const b = await nguoi('lan_83', 99);
  for (const [tro, cuoc] of [['loto', { muc: 100, to }], ['caothe', { muc: 100 }], ['pokerdoi', { viec: 'mo', muc: 100 }]]) assert.equal((await b.dat({ tro, cuoc })).json.thieu, true, tro);
  assert.equal(b.w().chip, 99);
});
test('lo to: quan tri doi muc tra thi chip le lam tron dung trung binh, bang tra ve mac dinh', () => {
  const to = [[1, 2, 3, 4, 5], [16, 17, 18, 19, 20], [31, 32, 33, 34, 35]], bi = [...Array.from({ length: 50 }, (_, i) => 40 + i + 1), 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; // kinh o bi 55: hoan von
  const n = 20000; let s = 0; for (let i = 0; i < n; i++) { const x = LUAT.loto.tra({ muc: 10, to }, { bi }, 90); assert.ok(x === 9 || x === 10); s += x; }
  hopLuat('TILE.ap({ loto: 90 })'); const he = hopLuat('LO_BAC[5][1]'); hopLuat('TILE.ap({})');
  assert.ok(Math.abs(s / n - 10 * he) < .02, `${s / n} ${he}`); assert.equal(LUAT.loto.tra({ muc: 10, to }, { bi }), 10);
});

test('lieng: may chu chia va giu chip; bai may kin toi khi xong; muc la, gui lai, thieu chip khong tru', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_90', 100000);
  let chip = 100000;
  for (const nuoc of ['up', 'theo', 'to', 'theo', 'to']) {
    const m = await choiBuoc(a, 'lieng', { viec: 'mo', muc: 100 });
    assert.equal(m.v.done, undefined); assert.deepEqual(m.v.tay, [[null, null, null], [null, null, null], [null, null, null]]);
    assert.equal(a.w().chip, chip - 100);
    if (nuoc !== 'up') { // muc khac muc luc chia: tu choi, khong tru
      assert.equal((await a.dat({ tro: 'lieng', cuoc: tiep(m.v, nuoc, { muc: 10 }) })).status, 400); assert.equal(a.w().chip, chip - 100);
    }
    const cuoc = tiep(m.v, nuoc, { muc: 100 }), ma = crypto.randomUUID(), r = await a.dat({ tro: 'lieng', ma, cuoc });
    assert.equal(r.status, 200, JSON.stringify(r.json)); const g = r.json.kq.live, them = { up: 0, theo: 1, to: 3 }[nuoc];
    assert.ok(g.done); assert.equal(g.bet, 100 * (1 + them)); assert.equal(g.tay.flat().filter(Boolean).length, 9);
    const vao = g.theo.filter(Boolean).length;
    assert.equal(g.back, g.win === 0 ? Math.floor((g.bet * (1 + vao) + 100 * (3 - vao)) * 19 / 20) : 0);
    chip += g.back - g.bet; assert.equal(a.w().chip, chip); a.ver = r.json.ver;
    assert.equal((await a.dat({ tro: 'lieng', ma, cuoc })).json.lap, true); assert.equal(a.w().chip, chip);
  }
  assert.equal(a.w().played, 5); assert.equal(app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s, chip - 100000);
  const b = await nguoi('lan_91', 250), m = await choiBuoc(b, 'lieng', { viec: 'mo', muc: 100 });
  assert.equal((await b.dat({ tro: 'lieng', cuoc: tiep(m.v, 'to', { muc: 100 }) })).json.thieu, true); assert.equal(b.w().chip, 150);
  assert.equal((await b.dat({ tro: 'lieng', cuoc: tiep(m.v, 'up') })).status, 200); assert.equal(b.w().chip, 150);
});

test('lieng: muc qua 2.500.000, con duoi 2 lan muc, gioi han nguoi choi duoi 2 lan muc thi khong chia, khong tru chip', async t => {
  const { app, nguoi } = await mo(t), mo1 = async (p, muc) => { const r = await p.dat({ tro: 'lieng', cuoc: { viec: 'mo', muc } }); if (r.json.ver) p.ver = r.json.ver; return r; };
  const a = await nguoi('lan_93', 1e8); for (const muc of [2500001, 1e7]) { const r = await mo1(a, muc); assert.equal(r.status, 400); assert.match(r.json.error, /mức cao nhất là 2\.500\.000/); } assert.equal(a.w().chip, 1e8); assert.equal((await mo1(a, 2500000)).status, 200);
  const b = await nguoi('lan_94', 199); let r = await mo1(b, 100); assert.equal(r.status, 400); assert.match(r.json.error, /ít nhất 2 lần mức.*200 chip/); assert.ok(!r.json.thieu, 'trình duyệt phải hiện câu này, không đổi thành câu thiếu chip'); assert.equal(b.w().chip, 199);
  const it = await nguoi('lan_95', 99); assert.equal((await mo1(it, 100)).json.thieu, true);
  // Gioi han tu dat: moi van, moi ngay. So da cuoc trong ngay chi ghi phan that su dat
  const gh = (p, muc) => app.q('INSERT OR REPLACE INTO gh VALUES(?, ?, ?, 0)').run(p.id, JSON.stringify(muc), '{}'), ngay = p => app.q('SELECT TOTAL(dat) n FROM gh_ngay WHERE pid = ?').get(p.id).n;
  for (const [i, k] of ['moiVan', 'moiNgay'].entries()) {
    const p = await nguoi('lan_97' + i, 1000); gh(p, { [k]: 199 }); r = await mo1(p, 100); assert.equal(r.status, 403, JSON.stringify(r.json)); assert.match(r.json.error, /Vượt giới hạn.*2 lần mức/); assert.equal(p.w().chip, 1000); assert.equal(ngay(p), 0);
    if (k === 'moiNgay') { // cau bao ghi dung so da cuoc truoc van nay, khong gop ca muc dang xin
      const p2 = await nguoi('lan_98', 1000); assert.equal((await p2.dat({ tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 } })).status, 200); p2.ver = app.q('SELECT ver FROM players WHERE id = ?').get(p2.id).ver;
      gh(p2, { moiNgay: 250 }); r = await mo1(p2, 100); assert.equal(r.status, 403); assert.match(r.json.error, /hôm nay đã cược 100\. Trò này cần 2 lần mức/); assert.equal(ngay(p2), 100);
      gh(p2, { moiNgay: 150 }); r = await mo1(p2, 100); assert.match(r.json.error, /hôm nay đã cược 100\.$/);
    }
    gh(p, { [k]: 200 }); r = await mo1(p, 100); assert.equal(r.status, 200, JSON.stringify(r.json)); assert.equal(ngay(p), 100);
    r = await p.dat({ tro: 'lieng', cuoc: tiep(r.json.kq.live, 'theo', { muc: 100 }) }); assert.equal(r.status, 200, JSON.stringify(r.json)); assert.equal(ngay(p), 200);
  }
});

// ---- Dua Thu: nhieu cua; may chu rut thu hang va giu chip ----
test('dua thu: may chu rut thu hang, tra dung cua ve nhat; cuoc sai khong mat chip; gui lai cung ma khong tru hai lan', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_82', 100000), cua = { bao: 100, bo: 50 };
  for (const cuoc of [{ muc: 100 }, { cua: {} }, { cua: { meo: 100 } }, { cua: { bao: 9 } }, { cua: { bao: -100 } }, { cua: { bao: 10.5 } }]) assert.equal((await a.dat({ tro: 'duathu', cuoc })).status, 400, JSON.stringify(cuoc));
  for (let i = 0; i < 20; i++) {
    const ma = crypto.randomUUID(), r = await a.dat({ tro: 'duathu', ma, cuoc: { cua } });
    assert.equal(r.status, 200, JSON.stringify(r.json)); a.ver = r.json.ver;
    assert.equal(new Set(r.json.kq.thu).size, 6);
    assert.equal(r.json.dat, 150);
    assert.equal(r.json.tra, r.json.kq.thu[0] === 'bao' ? 320 : r.json.kq.thu[0] === 'bo' ? 960 : 0);
    const lai = await a.dat({ tro: 'duathu', ma, cuoc: { cua: { ho: 500 } } }); assert.equal(lai.json.tra, r.json.tra); assert.equal(lai.json.dat, 150);
  }
  assert.equal(a.w().chip, 100000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
  assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 20);
  assert.equal(app.q('SELECT COUNT(*) n FROM nghi_van').get().n, 0);
  const ngheo = await nguoi('lan_83', 100);
  assert.equal((await ngheo.dat({ tro: 'duathu', cuoc: { cua } })).json.thieu, true); assert.equal(ngheo.w().chip, 100);
});
test('dua thu: dem het lan rut dau o luat may chu, moi cua tra dung muc va duoi 100% o moi muc quan tri', () => {
  const L = LUAT.duathu, p = { bao: 30, ngua: 24, soi: 18, huou: 14, ho: 9, bo: 5 }, goc = { bao: 96, ngua: 96, soi: 95.4, huou: 95.2, ho: 95.4, bo: 96 }, muc = 10000;
  for (const tile of [undefined, 85, 90.5, 99]) for (const k in p) {
    let tra = 0, thang = 0;
    for (let v = 0; v < 100; v++) { let dau = true; const x = L.tra({ cua: { [k]: muc } }, L.rut(n => { if (!dau) return 0; dau = false; assert.equal(n, 100); return v; }), tile); tra += x; thang += x > 0; }
    assert.equal(thang, p[k]); const rtp = tra / muc;
    if (tile === undefined) assert.ok(Math.abs(rtp - goc[k]) < 1e-9, `${k} ${rtp}`); else assert.ok(rtp <= tile + 1e-9 && rtp > tile - .31, `${k} ${tile} ${rtp}`);
  }
});
test('dua thu: gui song song cung ma chi mot van; khac ma cung phien ban chi mot van duoc nhan; no hu tach rieng, chip khop', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_84', 100000), cuoc = { cua: { bao: 100, bo: 50 } }, ma = crypto.randomUUID();
  const r = await Promise.all(Array.from({ length: 10 }, () => a.dat({ tro: 'duathu', ma, cuoc })));
  assert.ok(r.every(x => x.status === 200)); assert.equal(new Set(r.map(x => JSON.stringify([x.json.kq, x.json.dat, x.json.tra, x.json.chip]))).size, 1);
  assert.equal(r.filter(x => !x.json.lap).length, 1); a.ver = r[0].json.ver;
  const s = await Promise.all(Array.from({ length: 10 }, () => a.dat({ tro: 'duathu', cuoc })));
  assert.equal(s.filter(x => x.status === 200).length, 1); assert.ok(s.every(x => x.status === 200 || x.status === 409)); a.ver = s.find(x => x.status === 200).json.ver;
  assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 2);
  const cfg = JSON.parse(app.q('SELECT json FROM config').get().json); let hu = 0;
  app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...cfg, tile: { duathu: 85, 'hu:duathu': { bat: true, n: 10, x: 1 } } }));
  for (let i = 0; i < 80; i++) { const x = (await a.dat({ tro: 'duathu', cuoc: { cua: { bao: 100 } } })).json; a.ver = x.ver; assert.equal(x.tra, x.kq.thu[0] === 'bao' ? 283 : 0); if (x.hu) { hu++; assert.equal(x.hu, 100); } }
  assert.ok(hu > 0 && hu < 40, String(hu));
  assert.equal(a.w().chip, 100000 + app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s);
});

// ===== Vi sat 2^53: tu choi 400, khong mat chip, khong ket van, khong lo truoc ket qua =====
const MAX = Number.MAX_SAFE_INTEGER, datVi = (app, a, chip) => app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip, a.id), sauDo = () => new Promise(r => setTimeout(r, 20));
const biChan = (r, m) => { assert.equal(r.st, 400, `${m}: ${JSON.stringify(r)}`); assert.equal(r.error, 'Ví đã quá lớn.', m); };
test('vi sat tran, tro mot buoc: van thang bi tu choi thi bo hat, dat lai (ke ca dat lon hon) khong biet truoc ket qua', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('tran_1'), hat = () => app.q("SELECT hat FROM cb_cam WHERE pid = ? AND tro = 'taixiu'").get(a.id)?.hat; let chan = 0;
  for (let i = 0; i < 40 && chan < 3; i++) {
    datVi(app, a, MAX - 2); const ck = hat(), n = app.q('SELECT COUNT(*) n FROM choi_van').get().n, r = await choiBuoc(a, 'taixiu', { cua: 'tai', muc: 100 });
    if (r.st === 200) continue;
    biChan(r, 'tai xiu'); chan++; await sauDo(); assert.equal(a.w().chip, MAX - 2); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, n); assert.notEqual(hat() ?? 'moi', ck ?? 'cu', 'hat da lo ket qua thi bo');
  }
  assert.equal(chan, 3); datVi(app, a, 1000); assert.equal((await choiBuoc(a, 'taixiu', { cua: 'tai', muc: 100 })).st, 200);
});
test('vi sat tran, van nhieu buoc: buoc thang bi tu choi thi van giu nguyen, ket qua chot san, bot chip roi bam nut nao cung nhan du', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('tran_2', 1e6);
  // Cao Thap: Lay bi chan; sau do bam Cao van nhan so da lay, khong phai lieu them
  let r; do { r = await choiBuoc(a, 'caothap', { viec: 'mo', muc: 100 }); r = await choiBuoc(a, 'caothap', tiep(r.v, r.v.c[0] < 8 ? 'cao' : 'thap')); } while (r.v.done || r.st !== 200);
  const v = r.v, live = JSON.stringify(a.w().live), an = Math.floor(v.pot); datVi(app, a, MAX - 5);
  for (let i = 0; i < 3; i++) { biChan(await choiBuoc(a, 'caothap', tiep(v, 'lay')), 'lay'); await sauDo(); assert.equal(a.w().chip, MAX - 5); assert.equal(JSON.stringify(a.w().live), live); }
  const lai = await choiBuoc(a, 'caothap', { viec: 'mo', muc: 100 }); assert.equal(lai.kq.lai, 1); assert.equal(lai.v.van, v.van); assert.equal(lai.v.done, undefined, 'tai lai trang van thay van dang do');
  datVi(app, a, 5000); r = await choiBuoc(a, 'caothap', tiep(v, 'cao')); assert.equal(r.st, 200); assert.equal(r.v.done, true); assert.equal(r.tra, an); assert.equal(a.w().chip, 5000 + an);
  assert.equal(app.q("SELECT COUNT(*) n FROM choi_do WHERE pid = ? AND tro = 'caothap'").get(a.id).n, 0);
  // Dieu: thu day bi chan roi day dut: van nhan dung he so luc thu
  do r = await choiBuoc(a, 'dieu', { viec: 'mo', muc: 1000, auto: 0 }); while (r.v.done);
  app.q("UPDATE choi_do SET g = json_set(g, '$.c', 100000, '$.t0', json_extract(g, '$.t0') - 5000) WHERE pid = ?").run(a.id); datVi(app, a, MAX - 5);
  biChan(await choiBuoc(a, 'dieu', tiep(r.v, 'lay')), 'dieu'); await sauDo(); app.q("UPDATE choi_do SET g = json_set(g, '$.c', 101) WHERE pid = ?").run(a.id);
  datVi(app, a, 0); r = await choiBuoc(a, 'dieu', tiep(r.v, 'xem')); assert.equal(r.st, 200); assert.ok(r.tra >= 1400, JSON.stringify(r)); assert.equal(a.w().chip, r.tra);
  // Hai Nhip: biet Xem se thang roi cung khong them cuoc lon duoc
  let co = false;
  for (let i = 0; i < 60 && !co; i++) {
    datVi(app, a, 1e6); const m = await choiBuoc(a, 'hainhip', { viec: 'mo', muc: 100, cua: 'tai' }); datVi(app, a, MAX - 5); r = await choiBuoc(a, 'hainhip', tiep(m.v, 'xem')); if (r.st === 200) continue;
    biChan(r, 'hai nhip'); co = true; await sauDo(); datVi(app, a, 1e6); r = await choiBuoc(a, 'hainhip', tiep(m.v, 'them', { cua: 'tai', muc: 1e6 })); assert.equal(r.dat, 0); assert.equal(r.kq.tong, 100); assert.ok(r.tra > 0); assert.equal(a.w().chip, 1e6 + r.tra);
  }
  assert.ok(co);
  // Them cuoc ma bi chan: cuoc them chi tru mot lan, luc chot
  co = false;
  for (let i = 0; i < 60 && !co; i++) {
    datVi(app, a, 1e6); const m = await choiBuoc(a, 'hainhip', { viec: 'mo', muc: 100, cua: 'tai' }), them = tiep(m.v, 'them', { cua: 'tai', muc: 500 }); datVi(app, a, MAX - 5); r = await choiBuoc(a, 'hainhip', them); if (r.st === 200) continue;
    biChan(r, 'them'); co = true; await sauDo(); assert.equal(a.w().chip, MAX - 5); datVi(app, a, 0); r = await choiBuoc(a, 'hainhip', them); assert.equal(r.dat, 500, JSON.stringify(r)); assert.equal(r.kq.tong, 600); assert.equal(a.w().chip, r.tra - 500);
  }
  assert.ok(co);
});
test('vi sat tran, ban ca: loat co the vuot tran bi tu choi truoc khi rut; no hu bi chan thi giu me, keo lai la nhan', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('tran_3', MAX - 5), hat = () => JSON.stringify(app.q('SELECT g FROM choi_do WHERE pid = ?').get(a.id));
  biChan(await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 0]] }), 'ban'); assert.equal(a.w().chip, MAX - 5);
  datCau(app, { tile: { luoi: 85, 'hu:luoi': { n: 10, x: 1, bat: true } } }); let co = false;
  for (let i = 0; i < 200 && !co; i++) {
    datVi(app, a, 1e6); assert.equal((await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 0]] })).st, 200); datVi(app, a, MAX - 5); let r = await banCa(app, a, 'luoi', 'keo'); if (r.st === 200) continue;
    biChan(r, 'keo'); co = true; await sauDo(); datVi(app, a, 1e6); biChan(await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 0]] }), 'con hu cho nhan thi keo luoi truoc'); assert.ok(hat());
    r = await banCa(app, a, 'luoi', 'keo'); assert.equal(r.st, 200); assert.equal(r.hu, 100); assert.equal(a.w().chip, 1e6 + 100); assert.equal((await banCa(app, a, 'luoi', 'ban', { dan: [[100, 'com', 0]] })).st, 200);
  }
  assert.ok(co);
});
// Ba goi ghi cung luc tren ba ket noi: may chu xu ly lien nhau trong mot luot, khong kip lam viec hen lai sau
test('vi sat tran, gui song song: goi toi ngay sau goi bi chan khong gap lai hat hay van da lo ket qua', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('tran_4'), port = app.server.address().port;
  const day = await Promise.all([1, 2, 3].map(() => new Promise(ok => { const s = require('node:net').connect(port, '127.0.0.1', () => ok(s)); s.setNoDelay(true); }))); t.after(() => day.forEach(s => s.destroy()));
  const doc = s => new Promise(ok => { let d = ''; const f = x => { d += x; if (!d.endsWith('0\r\n\r\n')) return; s.off('data', f); const i = d.indexOf('\r\n\r\n'); ok({ st: +d.slice(9, 12), ...JSON.parse(d.slice(i + 4).replace(/(^|\r\n)[0-9a-f]+\r\n/gi, '')) }); }; s.on('data', f); });
  const cung = async l => { const ra = l.map((_, i) => doc(day[i])); l.forEach(([p, b], i) => { const s = JSON.stringify({ uid: a.id, ma: crypto.randomUUID(), ...b }); day[i].write(`POST /api/${p} HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nOrigin: http://127.0.0.1:${port}\r\nCookie: ${a.ck}\r\nContent-Type: application/json\r\nContent-Length: ${Buffer.byteLength(s)}\r\n\r\n${s}`); }); return Promise.all(ra); };
  const ver = () => app.q('SELECT ver FROM players WHERE id = ?').get(a.id).ver; let van = 0, hat = 0;
  for (let i = 0; i < 50; i++) {
    datVi(app, a, 1e6); a.ver = ver(); const m = await choiBuoc(a, 'hainhip', { viec: 'mo', cua: 'tai', muc: 10 }); datVi(app, a, MAX - 5); const v = ver();
    const [x, n, c] = await cung([['choi', { ver: v, tro: 'hainhip', cuoc: tiep(m.v, 'xem') }], ['live/nap', { ver: v, so: 1e7 }], ['choi', { ver: v + 1, tro: 'hainhip', cuoc: tiep(m.v, 'them', { cua: 'tai', muc: 1e6 }) }]]);
    if (x.st === 400 && n.st === 200 && c.st === 200) { van++; assert.equal(c.dat, 0, 'khong them cuoc duoc vao van da biet thang'); assert.equal(c.kq.tong, 10); }
    app.q('DELETE FROM choi_do WHERE pid = ?').run(a.id); app.q("UPDATE players SET w = json_set(w, '$.live', json('{}')) WHERE id = ?").run(a.id);
    const ck = (await goi('GET', 'congbang/camket?tro=taixiu', null, a.ck)).json.camKet; datVi(app, a, MAX - 5); const v2 = ver();
    const [y, n2, d] = await cung([['choi', { ver: v2, tro: 'taixiu', cuoc: { cua: 'tai', muc: 10 } }], ['live/nap', { ver: v2, so: 1e7 }], ['choi', { ver: v2 + 1, tro: 'taixiu', cuoc: { cua: 'tai', muc: 1e6 } }]]);
    if (y.st === 400 && n2.st === 200 && d.st === 200) { hat++; assert.notEqual(d.cb.camKet, ck, 'hat da lo phai bo truoc khi nhan goi ke'); }
  }
  assert.ok(van > 5 && hat > 5, `chi ${van} va ${hat} lan trung canh can thu`);
});
test('vi sat tran: cuoc them cua van treo van ghi vao so cuoc ngay du luc tra da co gioi han, tu khoa', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('tran_5'), so = b => app.q(`SELECT ${b === 'gh_ngay' ? 'dat' : 'tra'} n FROM ${b} WHERE pid = ?`).get(a.id)?.n ?? 0;
  for (const siet of [['gioihan', { muc: { moiVan: 100 } }], ['gioihan/khoa', { ngay: 1, dongY: true }]]) for (;;) {
    app.q('DELETE FROM gh').run(); datVi(app, a, 1e6); const m = await choiBuoc(a, 'hainhip', { viec: 'mo', cua: 'tai', muc: 100 }), them = tiep(m.v, 'them', { cua: 'tai', muc: 500 }); datVi(app, a, MAX - 5); if ((await choiBuoc(a, 'hainhip', them)).st === 200) continue;
    datVi(app, a, 1e6); const dat = so('gh_ngay'), tra = so('gh_tra'); assert.equal((await goi('POST', siet[0], { uid: a.id, ...siet[1] }, a.ck)).status, 200);
    const r = await choiBuoc(a, 'hainhip', them); assert.equal(r.st, 200); assert.equal(r.dat, 500); assert.equal(so('gh_ngay') - dat, 500, siet[0]); assert.equal(so('gh_tra') - tra, r.tra); break;
  }
});
test('vi sat tran: la quan tri xep da dung cho van treo thi khong con lai cho van sau', async t => {
  const { app, goi, nguoi } = await mo(t), a = await nguoi('tran_6', 1e6), MK = 'mat-khau-quan-tri-1', ban = 'ban-thu-0001'; await require('../server.js').setAdmin(app, 'sep', MK);
  const { ck } = await goi('POST', 'admin/login', { name: 'sep', pass: MK }), con = async () => (await goi('GET', 'admin/ban/xem?ban=' + ban, null, ck)).json.rut;
  let m; do m = await choiBuoc(a, 'xidach', { viec: 'mo', muc: 100 }); while (m.v.done);
  assert.equal((await goi('POST', 'dev/ban/nhip', { ban, tro: 'xidach', tt: {}, may: true }, a.ck)).status, 200); assert.equal((await goi('POST', 'admin/ban/vao', { ban }, ck)).status, 200);
  app.q("UPDATE choi_do SET g = json_set(g, '$.me', json('[[2,0],[3,0],[4,0],[2,1]]'), '$.d', json('[[13,1],[12,1],[11,1],[10,1],[9,1],[3,2]]')) WHERE pid = ?").run(a.id); // rut 3: ngu linh
  assert.equal((await goi('POST', 'admin/ban/rut', { ban, la: [[3, 2]] }, ck)).status, 200);
  datVi(app, a, 0); assert.equal((await choiBuoc(a, 'xidach', tiep(m.v, 'la'))).st, 400); assert.equal((await con()).length, 1, 'lenh sai thi la con nguyen');
  datVi(app, a, MAX - 5); biChan(await choiBuoc(a, 'xidach', tiep(m.v, 'rut')), 'ngu linh'); assert.deepEqual(await con(), [], 'la da nam trong van treo');
  datVi(app, a, 1000); const r = await choiBuoc(a, 'xidach', tiep(m.v, 'dung')); assert.equal(r.st, 200); assert.equal(r.kb, 'epbai'); assert.ok(r.tra > 100); assert.deepEqual(await con(), []);
});

test('baccarat cua phu: may chu nhan dat, tra theo la bai, muc quan tri dat van ap, gui lap khong tra hai lan, cuoc gia bi tu choi', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('phu_1', 100000), g = load('g/ban.js');
  const cua = { pp: 10, bp: 20, pf: 30, ep: 40, tai: 50, xiu: 60, t: 10 }, ma = crypto.randomUUID();
  const l = await Promise.all([1, 2, 3].map(() => a.dat({ ma, tro: 'baccarat', cuoc: { cua } })));
  assert.ok(l.every(r => r.status === 200), JSON.stringify(l[0].json)); assert.equal(l.filter(r => !r.json.lap).length, 1);
  const r = l.find(x => !x.json.lap).json;
  assert.equal(r.dat, 220); assert.equal(r.tra, g.run(`bnBacBack(${JSON.stringify(cua)}, ${JSON.stringify(r.kq)})`));
  assert.equal(a.w().chip, 100000 - 220 + r.tra); a.ver = r.ver;
  for (const sai of [{ pair: 10 }, { pp: 9 }, { tai: 10.5 }, { pf: -10 }, { ep: '10' }, { pf2: 10 }]) assert.equal((await a.dat({ tro: 'baccarat', cuoc: { cua: sai } })).status, 400, JSON.stringify(sai));
  assert.equal(a.w().chip, 100000 - 220 + r.tra);
  const kq = { win: 'p', p: [[9, 0], [9, 0]], b: [[2, 0], [3, 0]] };
  assert.equal(LUAT.baccarat.tra({ cua: { pf: 100 } }, kq), 2600);
  const moi = LUAT.baccarat.tra({ cua: { pf: 100 } }, kq, 90); assert.ok(moi > 2600 && moi < 2700, `${moi}`); // muc quan tri 90% / 3,345% = x26,91
  assert.equal(LUAT.baccarat.tra({ cua: { pf: 100 } }, kq), 2600);
});
