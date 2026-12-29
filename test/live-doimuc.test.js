// Cau tu choi o ban Live khi muc tra doi (DEV): chi dung cach lam duoc. Dong ban mo lai thi trinh duyet co muc moi; van dang mo giu muc cu toi van sau.
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), KT = require('../dev/kmtile.js');

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'live-doimuc-')), app = taoDev({ dir, limits: { register: 1000 }, live: { nhip: { dat: 60000 } } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  const post = (p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method: 'POST', path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => {
      let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: (s.headers['set-cookie'] || []).map(x => x.split(';')[0]).join('; ') }));
    });
    r.on('error', no); r.end(JSON.stringify(body));
  });
  const dk = await post('register', { name: 'Doi_muc', pass: 'mat-khau-thu-1' }), ck = dk.ck, uid = dk.json.user.id;
  app.q("UPDATE players SET w = json_set(w, '$.chip', 5000) WHERE id = ?").run(uid);
  assert.equal((await post('live/nap', { uid, ver: app.q('SELECT ver FROM players WHERE id = ?').get(uid).ver, so: 1000 }, ck)).status, 200);
  await new Promise((ok, no) => { const r = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=xocdia', agent: false, headers: { cookie: ck } }, s => { s.on('error', () => {}); s.once('data', ok); }); r.on('error', no); });
  for (let i = 0; app.casino.ban.xocdia.pha !== 'dat'; i++) { assert.ok(i < 500, 'ban khong mo van'); await new Promise(f => setTimeout(f, 10)); }
  const dat = tile => post('live/dat', { uid, ban: 'xocdia', van: app.casino.ban.xocdia.van, cua: { chan: 10 }, ma: crypto.randomUUID(), tile }, ck);
  const doiChung = m => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), tile: { xocdia: m } }));
  const doiRieng = m => { KT.tkMuc({ q: app.q }, uid, 'xocdia'); app.q('INSERT OR REPLACE INTO nr_tile_tk VALUES(?, ?, ?)').run(uid, 'xocdia', m); };
  return { dat, doiChung, doiRieng };
}
const tuChoi = async (dat, tile, sau) => { const r = await dat(tile); assert.deepEqual([r.status, r.json.doiMuc, r.json.error], [400, true, 'Tỉ lệ trả vừa đổi. ' + sau]); };

test('muc rieng cua nguoi choi doi khi chua dat van nay: dong ban mo lai la dat duoc, khong bao doi van sau', async t => {
  const { dat, doiRieng } = await mo(t); doiRieng(90);
  await tuChoi(dat, null, 'Đóng bàn rồi mở lại.');
  assert.equal((await dat(90)).status, 200);
});

test('muc rieng doi sau khi da dat trong van: van nay giu muc cu, mo lai roi thi cho van sau', async t => {
  const { dat, doiRieng } = await mo(t); assert.equal((await dat(null)).status, 200); doiRieng(90);
  await tuChoi(dat, 90, 'Đợi ván sau.');
  assert.equal((await dat(null)).status, 200);
});

test('muc chung doi giua van: ban vua mo lai thi cho van sau, ban con muc khac thi dong mo lai roi cho', async t => {
  const { dat, doiChung } = await mo(t); doiChung(90);
  await tuChoi(dat, 90, 'Đợi ván sau.');
  await tuChoi(dat, 92, 'Đóng bàn rồi mở lại. Đợi ván sau.');
});
