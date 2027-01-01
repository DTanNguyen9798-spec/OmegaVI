// Khoa ca:xathan:* va ca:bosslon:* cu (luu truoc khi quan tri chan): may chu DEV bo qua, khong dung de tinh ti, nen ban van 200 voi muc mac dinh. Chi DEV.
// Truoc day client khong doc caChet o Xa Than, con may chu ap khoa cu nen tra 400. Quan tri DEV cho xoa khoa (gia tri null = mac dinh).
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { taoDev } = require('../dev.js'), { hopLuat: L } = require('../choi.js'), R = path.join(__dirname, '..');

async function mo(t, stale) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cakc-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }));
  if (stale) { // khoa cu nam san trong CSDL truoc khi may chu khoi dong (nhu ban da luu truoc day)
    const a = taoDev({ dir }); await new Promise(r => a.server.listen(0, '127.0.0.1', r));
    const c = JSON.parse(a.q('SELECT json FROM config').get().json); c.tile = { ...c.tile, ...stale };
    a.q('UPDATE config SET json = ?').run(JSON.stringify(c)); a.server.closeAllConnections(); await a.close();
  }
  const app = taoDev({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { app.server.closeAllConnections(); await app.close(); });
  const goc = `http://127.0.0.1:${app.server.address().port}`; let cookie = '';
  const goi = async (p, body, method = body ? 'POST' : 'GET') => {
    const r = await fetch(`${goc}/${p}`, { method, body: body && JSON.stringify(body), headers: { ...(body && { 'content-type': 'application/json', origin: goc }), cookie } });
    cookie = r.headers.get('set-cookie')?.split(';')[0] || cookie;
    const chu = await r.text(); let json; try { json = JSON.parse(chu); } catch { }
    return { st: r.status, chu, json };
  };
  return { goi, app };
}

test('khoa ca:xathan:* cu trong cau hinh: may chu bo qua, ban voi muc mac dinh van 200', async t => {
  // Khoa cu: gia tri hop le (trong khoang 85-99%, m=64 la 13282-15468; bossbachtuoc m=200 la 4250-4950), khac muc chung
  const { goi } = await mo(t, { 'ca:xathan:com': 14000, 'ca:bosslon:bossbachtuoc': 4500 });
  assert.equal((await goi('api/dev/seed', { n: 1 })).st, 200);
  const pid = (await goi('api/dev/trang')).json.ds[0].id;
  assert.equal((await goi('api/dev/login', { pid })).st, 200);
  const st = (await goi('api/state')).json;
  const ti = JSON.parse(L(`(() => { luVg = 'xathan'; try { return JSON.stringify(luLoai().map(luChet)); } finally { luVg = 'luoi'; } })()`));
  const r = await goi('api/choi', { uid: st.user.id, ver: st.ver, ma: 'so-xathan-cakc-00000001', tro: 'xathan', cuoc: { viec: 'ban', ti, hu: null, dan: [[100, 'com', 0]] } });
  assert.equal(r.st, 200, r.chu);
});

test('quan tri DEV: xoa khoa ca:xathan:* (gia tri null) duoc; dat gia tri thi van bi tu choi', () => {
  const q = fs.readFileSync(path.join(R, 'quantri.js'), 'utf8');
  assert.match(q, /Object\.keys\(d\)\.some\(k => \/\^ca:\(xathan\|bosslon\):\/\.test\(k\) && d\[k\] !== null\)/);
});

test('g/tile.js bo qua ca:xathan:* va ca:bosslon:* (DEV), ghi chu ro; LIVE khong co doan nay', () => {
  const g = fs.readFileSync(path.join(R, 'g/tile.js'), 'utf8');
  assert.match(g, /hopChet\(f\.m, v\)\/\*\{DEV\*\/ && !\(id === 'xathan' \|\| id === 'bosslon'\)/);
});
