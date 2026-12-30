const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawn } = require('node:child_process'), { DatabaseSync } = require('node:sqlite');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { mucHu, hopLuat } = require('../choi.js');
const { batHuMacDinh } = require('../dev/nohu-macdinh.js');
const ROOT = path.join(__dirname, '..'), CAM = ['demla', 'lieng', 'maubinh', 'samloc', 'tienlen'];
const thuMuc = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-humd-')); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; };
const doc = app => JSON.parse(app.q('SELECT json FROM config').get().json);
const datTile = (app, tile) => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...doc(app), tile }));
function mo(t) { const app = taoDev({ dir: thuMuc(t) }); t.after(() => app.close()); return app; }
const moiTro = JSON.parse(hopLuat('JSON.stringify(GAMES.map(g => g.id))'));

test('bat san moi tro duoc phep, tong ti le trong 85% den 99%, khong doi ti le tra', t => {
  const app = mo(t);
  assert.deepEqual(doc(app).tile ?? {}, {}, 'taoDev tu no khong bat: chi node dev.js goi');
  const bat = batHuMacDinh(app), tile = doc(app).tile;
  assert.deepEqual([...bat].sort(), moiTro.filter(id => !CAM.includes(id)).sort());
  assert.deepEqual(Object.keys(tile).sort(), bat.map(id => `hu:${id}`).sort(), 'khong ghi muc tra nao');
  const bang = JSON.parse(hopLuat(`JSON.stringify(TILE.bangThem(${JSON.stringify(tile)}).hu)`));
  for (const id of bat) {
    const h = tile[`hu:${id}`];
    for (const v of bang[id].goc) assert.ok(v + h.x / h.n <= .99 + 1e-9 && v + h.x / h.n >= .85 - 1e-9, `${id} ${v}`);
    assert.deepEqual(mucHu(id, { tile }), { n: h.n, x: h.x }, id); // may chu that su rut
    assert.deepEqual(h, id === 'baccarat' ? { n: 2000, x: 1, bat: true } : { n: 200, x: 3, bat: true }, id);
  }
  assert.equal(hopLuat(`TILE.kiem(${JSON.stringify(tile)})`), '', 'quan tri luu muc khac khong bi vuong');
  const so = () => app.q('SELECT ai, khoa, truoc, sau FROM them_so ORDER BY id').all().map(x => ({ ...x }));
  assert.deepEqual(so().map(x => x.khoa), bat.map(id => `hu:${id}`), 'moi tro mot dong lich su'); assert.deepEqual({ ...so()[0], khoa: 0 }, { ai: '(tự động)', khoa: 0, truoc: 'null', sau: JSON.stringify(tile[so()[0].khoa]) });
  assert.deepEqual(batHuMacDinh(app), [], 'mo lai khong ghi them');
  assert.equal(so().length, bat.length);
  // Trang minh bach: hien lan bat hu, va chi do van tu luc do (van truoc chua co hu)
  const x = require('../minhbach.js').tinh(app.q, hopLuat).tro.find(y => y.id === 'taixiu'); assert.deepEqual([x.su[0].cu, x.su[0].moi], [null, { n: 200, x: 3 }]);
});

test('muc quan tri da luu duoc giu, ti le cao thi khong bat', t => {
  const app = mo(t), rieng = { 'hu:taixiu': { n: 500, x: 10, bat: false }, 'hu:keno': { n: 1000, x: 5, bat: true }, trungthu: 99, sicbo: 98.5 };
  datTile(app, rieng);
  app.q('INSERT INTO them_so(at, ai, khoa, truoc, sau, lydo) VALUES(1, ?, ?, ?, ?, ?)').run('a', 'hu:denlong', '{}', 'null', 'tat');
  const bat = batHuMacDinh(app), tile = doc(app).tile;
  for (const k in rieng) assert.deepEqual(tile[k], rieng[k], k);
  for (const id of ['taixiu', 'keno', 'denlong', 'trungthu']) assert.ok(!bat.includes(id), id);
  assert.ok(!('hu:denlong' in tile) && !('hu:trungthu' in tile));
  assert.deepEqual(tile['hu:sicbo'], { n: 1000, x: 3, bat: true }, 'con cho nho thi lay muc nho hon');
});

// Mo may that bang dong lenh, cho den khi in ra dia chi roi tat
async function chay(t, tep, env) {
  const sach = { ...process.env }; for (const k of ['HOST', 'HTTPS', 'PROXY', 'TEN_MIEN', 'CAU_HINH', 'NODE_ENV', 'NODE_TEST_CONTEXT']) delete sach[k];
  const con = spawn(process.execPath, [path.join(ROOT, tep)], { env: { ...sach, PORT: '0', ...env } });
  let ra = ''; t.after(() => con.kill('SIGKILL'));
  await new Promise((ok, no) => {
    const xem = d => { ra += d; if (/http:\/\//.test(ra)) ok(); };
    con.stdout.on('data', xem); con.stderr.on('data', xem); con.on('exit', () => no(new Error(ra)));
  });
  const xong = new Promise(r => con.on('exit', r)); con.kill('SIGTERM'); await xong;
  return ra;
}
const tileTrong = dir => { const db = new DatabaseSync(path.join(dir, 'omegavi.db')); try { return JSON.parse(db.prepare('SELECT json FROM config').get().json).tile ?? {}; } finally { db.close(); } };

test('node dev.js bat san, node server.js khong bat', async t => {
  const dev = thuMuc(t), live = thuMuc(t);
  assert.match(await chay(t, 'dev.js', { DEV_DATA: dev, DEV_SAO_LUU_GIO: '0' }), /Bật sẵn nổ hũ cho \d+ trò/);
  assert.equal(Object.keys(tileTrong(dev)).length, moiTro.length - CAM.length);
  assert.doesNotMatch(await chay(t, 'server.js', { OMEGAVI_DATA: live }), /nổ hũ/);
  assert.deepEqual(tileTrong(live), {});
});

test('LIVE va goi dong goi khong nap tep bat san', t => {
  const app = create({ dir: thuMuc(t) }); t.after(() => app.close());
  assert.deepEqual(doc(app).tile ?? {}, {});
  for (const f of ['server.js', 'dong-goi.js', 'tep-live.js', 'choi.js', 'quantri.js']) assert.ok(!fs.readFileSync(path.join(ROOT, f), 'utf8').includes('nohu-macdinh'), f);
});
