const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js');

async function mo(t, tao = taoDev, them = { canSoi: true }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-cs-')), app = tao({ dir, limits: { register: 1000 }, ...them });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  // Chip cap qua cong cu Dev nen co ly do trong so, khong sua thang vi
  const nguoi = async name => {
    const r = await goi('POST', 'register', { name, pass: 'mat-khau-thu-1' }), id = r.json.user.id;
    assert.equal((await goi('POST', 'dev/chip', { viec: 'set', pid: id, loai: 'chip', so: 100000, key: `cap-chip-${name}` })).status, 200);
    const o = { id, ck: r.ck, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver };
    o.choi = async (tro, cuoc) => { const x = await goi('POST', 'choi', { uid: id, ver: o.ver, ma: crypto.randomUUID(), tro, cuoc }, r.ck); if (x.status === 200) o.ver = x.json.ver; return x; };
    o.tx = () => o.choi('taixiu', { cua: 'tai', muc: 100 });
    o.goi = (method, p, body) => goi(method, p, body, r.ck);
    return o;
  };
  const quanTri = async () => { await setAdmin(app, 'sep', 'mat-khau-quan-tri-1'); const r = await goi('POST', 'admin/login', { name: 'sep', pass: 'mat-khau-quan-tri-1' }); assert.equal(r.status, 200); return (m, p, b) => goi(m, p, b, r.ck); };
  const cho = () => new Promise(r => setTimeout(r, 30));
  return { app, nguoi, quanTri, cho };
}

test('so khop thi choi binh thuong qua nhieu duong, khong tu ngung nham', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('cs_1');
  for (let i = 0; i < 20; i++) assert.equal((await a.tx()).status, 200);
  let n = await a.choi('khobau', { viec: 'mo', muc: 100, n: 3 });
  n = await a.choi('khobau', { viec: 'lat', i: 0, van: n.json.kq.live.van, buoc: n.json.kq.live.buoc });
  assert.equal((await a.choi('tienlen', { viec: 'mo', muc: 100 })).status, 200);
  assert.equal((await a.goi('POST', 'live/nap', { uid: a.id, ver: a.ver, so: 500 })).status, 200);
  assert.equal(app.q('SELECT co FROM dung_cuoc').get().co, null);
});

test('vi bi sua ngoai may chu: ngung ngay tu lan dat dau tien, bao quan tri, van dang do van choi not', async t => {
  const { app, nguoi, quanTri, cho } = await mo(t), a = await nguoi('cs_2'), b = await nguoi('cs_3'), qt = await quanTri();
  const n = await a.choi('khobau', { viec: 'mo', muc: 100, n: 3 });
  app.q("UPDATE players SET w = json_set(w, '$.chip', 9999999) WHERE id = ?").run(b.id);
  const r = await a.tx(); assert.equal(r.status, 403); assert.equal(r.json.dungCuoc, true);
  await cho();
  assert.match((await qt('GET', 'admin/dungcuoc')).json.dung, /sửa ngoài|không rõ/);
  assert.equal(app.q("SELECT COUNT(*) n FROM audit WHERE action = 'Tự ngừng nhận cược'").get().n, 1);
  assert.equal(app.q("SELECT COUNT(*) n FROM canh_bao WHERE khoa LIKE '%|lech_so'").get().n, 1);
  assert.equal((await b.tx()).status, 403);
  assert.equal((await a.choi('khobau', { viec: 'lat', i: 1, van: n.json.kq.live.van, buoc: n.json.kq.live.buoc })).status, 200);
  assert.equal((await qt('POST', 'admin/dungcuoc/mo', { reason: '' })).status, 400);
  assert.equal((await qt('POST', 'admin/dungcuoc/mo', { reason: 'Đã xem, do thử tay' })).status, 200);
  assert.equal((await a.tx()).status, 200);
  assert.equal(app.q("SELECT COUNT(*) n FROM audit WHERE action = 'Mở lại nhận cược'").get().n, 1);
});

test('mo lai phai dang nhap quan tri', async t => {
  const { nguoi } = await mo(t), a = await nguoi('cs_4');
  assert.equal((await a.goi('POST', 'admin/dungcuoc/mo', { reason: 'thu thu' })).status, 401);
  assert.equal((await a.goi('GET', 'admin/dungcuoc')).status, 401);
});

test('LIVE khong co phan can so', async t => {
  const { app } = await mo(t, create, {});
  assert.ok(!Object.keys(app.routes).some(k => k.includes('dungcuoc')));
  assert.equal(app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name = 'dung_cuoc'").get().n, 0);
});

test('kiem ca so theo nhip cung tu ngung', async t => {
  const { app, nguoi } = await mo(t, taoDev, { canSoi: true }), a = await nguoi('cs_5');
  app.q("UPDATE players SET w = json_set(w, '$.chip', 1) WHERE id = ?").run(a.id);
  const { taoCanSoi } = require('../dev/cansoi.js'), cs = taoCanSoi({ store: app, Err: Error, admin: x => x, casino: app.casino });
  assert.match((await cs.soi()).join(), /không rõ nguồn/);
  assert.notEqual(app.q('SELECT co FROM dung_cuoc').get().co, null);
});
