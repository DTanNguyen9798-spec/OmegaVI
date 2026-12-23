const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http');
const { create } = require('../server.js'), { taoDev, KICHBAN } = require('../dev.js');
const ROOT = path.join(__dirname, '..'), thuLai = require('./thu-lai.js');
async function mo(t, tao) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-nohu-')), app = tao(dir);
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const port = app.server.address().port, goi = (method, p, b, cookie = '') => thuLai(() => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: p, agent: false, headers: { cookie, origin: `http://127.0.0.1:${port}`, 'content-type': 'application/json' } }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), cookie: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(b && JSON.stringify(b));
  }));
  return { app, goi, tin: async tu => (await goi('GET', '/api/nohu?tu=' + (tu ?? ''))).json };
}

test('Dev: van no hu xong thi ca phong thay mot tin, dung ten, tro, chip', async t => {
  const a = await mo(t, dir => taoDev({ dir }));
  await a.goi('POST', '/api/dev/seed', { n: 1 });
  const pid = a.app.q('SELECT id FROM players').get().id, { cookie } = await a.goi('POST', '/api/dev/login', { pid });
  const { moc, ds } = await a.tin(); assert.deepEqual(ds, []);
  const van = async (tro, kb, bet, back) => { await a.goi('POST', '/api/dev/next', { tro, kb }); const { id } = (await a.goi('POST', '/api/dev/lay', { tro }, cookie)).json; for (let i = 0; i < 2; i++) await a.goi('POST', '/api/dev/chot', { id, bet, back }, cookie); };
  await van('denlong', 'denthan', 100, 150000);
  await van('denlong', 'suyt', 100, 0);
  await van('taixiu', 'tai17', 100, 200);
  await van('keno', 'trunghet', 100, 380); // kich ban no hu nhung tra duoi 10 lan
  const l = await Promise.all(Array.from({ length: 300 }, () => a.tin(moc))); // 300 nguoi cung hoi
  for (const x of l) assert.deepEqual(x.ds.map(({ id, ...o }) => o), [{ ten: 'thu_001', tro: 'denlong', chip: 150000 }]);
  assert.deepEqual((await a.tin(l[0].moc)).ds, [], 'moi tin mot lan'); assert.deepEqual((await a.tin()).ds, [], 'nguoi moi vao khong thay tin cu');
});

test('Live: khong phat, khong co duong nao de trinh duyet phat; bat len thi chi may chu phat duoc', async t => {
  const a = await mo(t, dir => create({ dir }));
  assert.deepEqual(await a.tin(), { tat: true });
  assert.equal(a.app.phatNoHu({ ten: 'x', tro: 'denlong', chip: 5 }), false);
  for (const p of ['/api/nohu', '/api/dev/chot', '/api/dev/next', '/api/dev/lay']) assert.equal((await a.goi('POST', p, { tro: 'denlong', kb: 'denthan', id: 1, bet: 1, back: 99 })).status, 404, p);
  const b = await mo(t, dir => create({ dir, noHu: true })), { moc } = await b.tin();
  for (const x of [{ ten: '', tro: 'denlong', chip: 5 }, { ten: 'a', tro: 'khongco', chip: 5 }, { ten: 'a', tro: 'denlong', chip: 1.5 }]) assert.equal(b.app.phatNoHu(x), false);
  assert.equal(b.app.phatNoHu({ ten: 'Lan', tro: 'denlong', chip: 5 }), true); assert.equal((await b.tin(moc)).ds.length, 1);
  assert.ok(!/noHu: true/.test(fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8').split('async function main')[1]), 'server.js chay that thi tat');
  for (const f of ['g/nohu.js', 'server.js', 'soi.js']) assert.ok(!/DEV_KICHBAN|DEV_TINH|api\/dev/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f);
});

test('kich ban suyt trung khong bao gio la no hu', () => {
  const l = Object.values(KICHBAN).flatMap(x => Object.entries(x)); assert.ok(l.filter(x => x[1].noHu).length > 20);
  for (const [k, x] of l) if (/suyt|truot/.test(k)) assert.ok(!x.noHu);
});
