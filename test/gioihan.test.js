const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { hopLuat } = require('../choi.js');

async function mo(t, tao = taoDev, them = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-gh-')), app = tao({ dir, limits: { register: 1000 }, ...them });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  const nguoi = async (name, chip = 1e6) => {
    const r = await goi('POST', 'register', { name, pass: 'mat-khau-thu-1' }), id = r.json.user.id;
    app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip, id);
    const o = { id, ck: r.ck, ver: r.json.ver, w: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w) };
    o.goi = (method, p, body) => goi(method, p, body, r.ck);
    o.choi = async (tro, cuoc) => { const x = await o.goi('POST', 'choi', { uid: id, ver: o.ver, ma: crypto.randomUUID(), tro, cuoc }); if (x.status === 200) o.ver = x.json.ver; return x; };
    o.tx = (muc = 100) => o.choi('taixiu', { cua: 'tai', muc });
    o.dat = muc => o.goi('POST', 'gioihan', { uid: id, muc });
    return o;
  };
  return { app, goi, nguoi };
}

test('LIVE khong co gioi han, khong co bang moi', async t => {
  const { app, goi } = await mo(t, create);
  assert.equal((await goi('GET', 'gioihan')).status, 404);
  assert.ok(!Object.keys(app.routes).some(k => k.includes('gioihan') || k.includes('bienlai')));
  assert.equal(app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE 'gh%'").get().n, 0);
});

test('moi van va moi ngay: may chu chan, khong mat chip', async t => {
  const { nguoi } = await mo(t), a = await nguoi('gh_1');
  assert.equal((await a.dat({ moiVan: 500, moiNgay: 800 })).status, 200);
  let r = await a.tx(501); assert.equal(r.status, 403); assert.equal(r.json.gioiHan, true); assert.equal(a.w().chip, 1e6);
  assert.equal((await a.tx(500)).status, 200);
  const chip = a.w().chip;
  assert.equal((await a.tx(301)).status, 403); assert.equal(a.w().chip, chip);
  assert.equal((await a.tx(300)).status, 200);
  assert.equal((await a.tx(10)).status, 403);
  assert.equal((await a.goi('GET', 'gioihan')).json.homNay.dat, 800);
});

test('siet ap ngay, noi phai cho', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('gh_2');
  await a.dat({ moiVan: 100 });
  let r = (await a.dat({ moiVan: 1000 })).json;
  assert.equal(r.muc.moiVan, 100); assert.equal(r.cho.moiVan.gt, 1000); assert.ok(r.cho.moiVan.tu - Date.now() > 6 * 864e5);
  assert.equal((await a.tx(200)).status, 403);
  r = (await a.dat({ moiVan: null })).json; assert.equal(r.muc.moiVan, 100); assert.equal(r.cho.moiVan.gt, null);
  assert.equal((await a.dat({ moiVan: 50 })).json.cho.moiVan, undefined);
  await a.dat({ moiVan: 1000 });
  app.q('UPDATE gh SET cho = ?').run(JSON.stringify({ moiVan: { gt: 1000, tu: Date.now() - 1 } }));
  assert.equal((await a.tx(200)).status, 200);
  for (const muc of [{}, { moiVan: 0 }, { moiVan: -1 }, { moiVan: 1.5 }, { moiVan: '5' }, { khoa: 1 }, null]) assert.equal((await a.dat(muc)).status, 400, JSON.stringify(muc));
});

test('thoi gian choi trong ngay', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('gh_3');
  await a.dat({ phutNgay: 10 });
  assert.equal((await a.tx()).status, 200);
  app.q('UPDATE gh_ngay SET ms = ?, cuoi = ?').run(9 * 60000, Date.now() - 2 * 60000);
  assert.equal((await a.tx()).status, 403); // 9 phut + 2 phut vua choi
  app.q('UPDATE gh_ngay SET cuoi = ?').run(Date.now() - 60 * 60000); // nghi lau: khoang nghi khong tinh
  assert.equal((await a.tx()).status, 200);
});

test('tu khoa: chan moi cach dat them, van dang do van choi not, khong rut ngan duoc', async t => {
  const { nguoi } = await mo(t), a = await nguoi('gh_4');
  let n = await a.choi('khobau', { viec: 'mo', muc: 100, n: 3 });
  assert.equal((await a.goi('POST', 'gioihan/khoa', { uid: a.id, ngay: 7 })).status, 400);
  assert.equal((await a.goi('POST', 'gioihan/khoa', { uid: a.id, ngay: 2, dongY: true })).status, 400);
  const k = (await a.goi('POST', 'gioihan/khoa', { uid: a.id, ngay: 30, dongY: true })).json.khoa;
  assert.ok(k - Date.now() > 29 * 864e5);
  assert.equal((await a.goi('POST', 'gioihan/khoa', { uid: a.id, ngay: 1, dongY: true })).json.khoa, k);
  assert.equal((await a.tx()).status, 403);
  assert.equal((await a.choi('tienlen', { viec: 'mo', muc: 100 })).status, 403);
  assert.equal((await a.choi('hainhip', { viec: 'mo', muc: 100, cua: 'tai' })).status, 403);
  const L = hopLuat, ca = L('luLoai()[0].id'), muc = L('luSanhDs()[0].muc[0]');
  assert.equal((await a.choi('luoi', { viec: 'ban', ti: L('luLoai().map(luChet)'), hu: null, dan: [[muc, ca, 0]] })).status, 403);
  n = await a.choi('khobau', { viec: 'lat', i: 0, van: n.json.kq.live.van, buoc: n.json.kq.live.buoc });
  assert.equal(n.status, 200);
  // Casino Live: nap chip vao ban duoc, dat cuoc thi khong
  const r = await a.goi('POST', 'live/nap', { uid: a.id, ver: a.ver, so: 1000 }); assert.equal(r.status, 200);
  const d = await a.goi('POST', 'live/dat', { uid: a.id, ban: 'sicbo', ma: crypto.randomUUID(), van: 0, cua: { tai: 10 } });
  assert.ok([403, 409].includes(d.status), d.json.error);
});

test('Casino Live: dat cuoc bi chan boi gioi han', async t => {
  const { nguoi, app, goi } = await mo(t, taoDev, { live: { nhip: { dat: 60000 } } }), a = await nguoi('gh_5');
  await a.goi('POST', 'live/nap', { uid: a.id, ver: a.ver, so: 1000 });
  await a.dat({ moiVan: 50 });
  const c = new AbortController(); t.after(() => c.abort());
  await fetch(`http://127.0.0.1:${app.server.address().port}/api/live/nghe?ban=sicbo`, { headers: { cookie: a.ck }, signal: c.signal });
  const b = app.casino.ban.sicbo;
  for (let i = 0; i < 100 && b.pha !== 'dat'; i++) await new Promise(r => setTimeout(r, 20));
  const dat = v => a.goi('POST', 'live/dat', { uid: a.id, ban: 'sicbo', ma: crypto.randomUUID(), van: b.van, cua: { tai: v } });
  assert.equal((await dat(30)).status, 200);
  assert.equal((await dat(30)).status, 403); // cong don trong van
  assert.equal((await dat(20)).status, 200);
});

test('ban ca: gioi han moi van tinh ca me luoi, chia nho loat dan khong lach duoc', async t => {
  const { nguoi } = await mo(t), a = await nguoi('gh_6'), L = hopLuat;
  const ca = L('luLoai()[0].id'), muc = L('luSanhDs()[0].muc[0]'), ban = n => a.choi('luoi', { viec: 'ban', ti: L('luLoai().map(luChet)'), hu: null, dan: Array(n).fill([muc, ca, 0]) });
  await a.dat({ moiVan: muc * 3 });
  assert.equal((await ban(2)).status, 200);
  const chip = a.w().chip, r = await ban(2);
  assert.equal(r.status, 403); assert.equal(r.json.gioiHan, true); assert.equal(a.w().chip, chip);
  assert.equal((await ban(1)).status, 200);
  assert.equal((await ban(1)).status, 403);
  assert.equal((await a.choi('luoi', { viec: 'keo' })).status, 200); // keo luoi van duoc, me moi tinh lai tu dau
  assert.equal((await ban(3)).status, 200);
});

test('Casino Live: xoa cuoc truoc khi khoa thi khong tinh vao tong cuoc ngay; van mo tu hom truoc thi khong tru', async t => {
  const { nguoi, app } = await mo(t, taoDev, { live: { nhip: { dat: 60000 } } }), a = await nguoi('gh_7');
  await a.goi('POST', 'live/nap', { uid: a.id, ver: a.ver, so: 1000 });
  await a.dat({ moiNgay: 100 });
  const c = new AbortController(); t.after(() => c.abort());
  await fetch(`http://127.0.0.1:${app.server.address().port}/api/live/nghe?ban=sicbo`, { headers: { cookie: a.ck }, signal: c.signal });
  const b = app.casino.ban.sicbo;
  for (let i = 0; i < 100 && b.pha !== 'dat'; i++) await new Promise(r => setTimeout(r, 20));
  const dat = v => a.goi('POST', 'live/dat', { uid: a.id, ban: 'sicbo', ma: crypto.randomUUID(), van: b.van, cua: { tai: v } }), xoa = () => a.goi('POST', 'live/xoa', { uid: a.id, ban: 'sicbo', van: b.van });
  const homNay = async () => (await a.goi('GET', 'gioihan')).json.homNay.dat;
  assert.equal((await dat(80)).status, 200); assert.equal((await dat(30)).status, 403);
  // Gui song song: chi mot lenh xoa duoc tru
  const l = await Promise.all([xoa(), xoa(), xoa()]); assert.ok(l.every(r => r.status === 200)); assert.equal(await homNay(), 0);
  // Song song nhieu lenh dat: khong lenh nao vuot tong ngay
  const d = await Promise.all(Array.from({ length: 6 }, () => dat(40)));
  assert.equal(d.filter(r => r.status === 200).length, 2); assert.equal(await homNay(), 80);
  b.van -= 2 * 864e5; app.q('UPDATE lv_cuoc SET van = ? WHERE pid = ?').run(b.van, a.id);
  assert.equal((await xoa()).status, 200); assert.equal(await homNay(), 80);
});

test('trang /toi: dang cho noi thi go lai muc cu hoac bam huy deu huy duoc; chi sua o khac thi yeu cau van con', async t => {
  const { nguoi } = await mo(t), a = await nguoi('gh_8'), nghe = {};
  const tao = (ten, chu = '') => ({ ten, chu, con: [], gt: '', get value() { return this.gt; }, set value(v) { this.gt = String(v); }, append(...x) { this.con.push(...x); }, set textContent(_) { this.con = []; }, tim(f) { return f(this) ? this : this.con.reduce((k, c) => k || c.tim?.(f), null); } }), o = tao('section');
  require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname, '../dev/toi-gioihan.js'), 'utf8'), { window: { addEventListener: (k, f) => { nghe[k] = f; } }, document: { getElementById: () => o, createTextNode: chu => ({ chu }) }, confirm: () => true });
  let gui = 0, xong = Promise.resolve(); const loi = [];
  const api = (m, p, b) => { if (m === 'POST') gui++; return xong = a.goi(m, p, b).then(r => { if (r.status !== 200) throw new Error(r.json.error); return r.json; }); };
  await a.dat({ moiVan: 1000 }); await a.dat({ moiVan: 5000 });
  await nghe.toiSanSang({ detail: { uid: a.id, api, tao, vi: String, gio: String, loi: e => loi.push(e) } });
  const yen = async () => { await xong; await new Promise(r => setImmediate(r)); }, cho = async () => (await a.goi('GET', 'gioihan')).json.cho.moiVan?.gt;
  const go = (i, v) => { const n = o.tim(x => x.ten === 'form').con.filter(x => x.ten === 'label')[i].tim(x => x.ten === 'input'); n.value = v; n.oninput(); }, luu = async () => { o.tim(x => x.ten === 'form').onsubmit({ preventDefault() {} }); await yen(); };
  await yen(); await luu(); assert.equal(gui, 0); assert.equal(await cho(), 5000);
  go(1, '9000'); await luu(); assert.equal(gui, 1); assert.equal(await cho(), 5000);
  go(0, '1000'); await luu(); assert.equal(gui, 2); assert.equal(await cho(), undefined);
  await a.dat({ moiVan: null }); await nghe.toiSanSang({ detail: { uid: a.id, api, tao, vi: String, gio: String, loi: e => loi.push(e) } }); await yen(); assert.equal(await cho(), null);
  o.tim(x => x.chu?.startsWith?.('Hủy yêu cầu')).onclick(); await yen();
  assert.equal(await cho(), undefined); assert.equal((await a.goi('GET', 'gioihan')).json.muc.moiVan, 1000); assert.deepEqual(loi, []);
});
