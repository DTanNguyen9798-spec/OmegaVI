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

test('gioi han thua moi ngay: tu choi khi dat them ma thua het thi qua muc; no hu, qua khong tinh la thang; van do choi not; siet ngay, noi cho', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('gh_20'), cfg = JSON.parse(app.q('SELECT json FROM config').get().json);
  app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...cfg, tile: { taixiu: 85, 'hu:taixiu': { bat: true, n: 10, x: 1 } } }));
  assert.equal((await a.dat({ thuaNgay: 1000 })).status, 200); let lo = 0, hu = 0, chan = 0;
  for (let i = 0; i < 150; i++) {
    const muc = [100, 300, 700][i % 3], chip = a.w().chip, r = await a.tx(muc);
    if (lo + muc > 1000) { chan++; assert.equal(r.status, 403, `${lo} ${muc}`); assert.equal(r.json.gioiHan, true); assert.match(r.json.error, /thua mỗi ngày bạn đã đặt: 1\.000 chip/); assert.ok(r.json.error.includes(`còn được thua ${(1000 - lo).toLocaleString('vi-VN')} chip`), r.json.error); assert.equal(a.w().chip, chip); }
    else { assert.equal(r.status, 200, `${lo} ${muc} ${r.json.error}`); lo += r.json.dat - r.json.tra; hu += r.json.hu || 0; }
    assert.equal((await a.goi('GET', 'gioihan')).json.homNay.lo, lo);
    if (lo > 900) { await a.goi('POST', 'claim', { uid: a.id, ver: a.ver, id: 'chao' }).then(x => { if (x.status === 200) a.ver = x.json.ver; }); app.q('INSERT INTO gh_tra VALUES(?, ?, 800) ON CONFLICT DO UPDATE SET tra = tra + 800').run(a.id, new Date().toLocaleDateString('sv')); lo -= 800; } // go bot de chay tiep (thua lien tu dau thi chua co dong nao de UPDATE); qua 500 chip khong doi lo
  }
  assert.ok(hu > 0, `${chan} ${hu}`);
  // Vong tren an may thi it khi cham muc: dua so thua len dung 950 de chac chan co lan bi chan
  app.q('INSERT INTO gh_tra VALUES(?, ?, ?) ON CONFLICT DO UPDATE SET tra = tra + excluded.tra').run(a.id, new Date().toLocaleDateString('sv'), lo - 950); assert.equal((await a.goi('GET', 'gioihan')).json.homNay.lo, 950);
  const chip = a.w().chip, x = await a.tx(100); assert.equal(x.status, 403); assert.match(x.json.error, /còn được thua 50 chip, lệnh này có thể thua 100/); assert.equal(a.w().chip, chip);
  let r = (await a.dat({ thuaNgay: 5000 })).json; assert.equal(r.muc.thuaNgay, 1000); assert.ok(r.cho.thuaNgay.tu - Date.now() > 6 * 864e5); assert.equal((await a.dat({ thuaNgay: 500 })).json.muc.thuaNgay, 500); assert.equal((await a.dat({ thuaNgay: 0 })).status, 400);
});

test('gioi han thua: tro nhieu buoc, Lieng 2 lan muc, ban ca theo loat, van mo hom truoc, van dang do luc het muc', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('gh_21'), lo = async p => (await p.goi('GET', 'gioihan')).json.homNay.lo;
  await a.dat({ thuaNgay: 250 });
  let n = await a.choi('khobau', { viec: 'mo', muc: 200, n: 3 }); assert.equal(n.status, 200); assert.equal(await lo(a), 200, 'chip trong van do tinh la co the mat'); assert.equal((await a.tx(100)).status, 403);
  let g = n.json.kq.live, tra = 0; for (const i of [0, 7]) if (!g.done) { n = await a.choi('khobau', { viec: 'lat', i, van: g.van, buoc: g.buoc }); assert.equal(n.status, 200); g = n.json.kq.live; }
  if (!g.done) { n = await a.choi('khobau', { viec: 'lay', van: g.van, buoc: g.buoc }); tra = n.json.tra; } assert.equal(await lo(a), 200 - tra);
  const b = await nguoi('gh_22'); await b.dat({ thuaNgay: 199 }); let r = await b.choi('lieng', { viec: 'mo', muc: 100 }); assert.equal(r.status, 403); assert.match(r.json.error, /còn được thua 199 chip.*2 lần mức/); assert.equal(await lo(b), 0); assert.equal(b.w().chip, 1e6);
  await b.dat({ thuaNgay: null }); app.q('DELETE FROM gh WHERE pid = ?').run(b.id); await b.dat({ thuaNgay: 200 }); r = await b.choi('lieng', { viec: 'mo', muc: 100 }); assert.equal(r.status, 200); g = r.json.kq.live; r = await b.choi('lieng', { viec: 'to', muc: 100, van: g.van, buoc: g.buoc }); assert.equal(r.status, 403); r = await b.choi('lieng', { viec: 'theo', muc: 100, van: g.van, buoc: g.buoc }); assert.equal(r.status, 200); assert.equal(await lo(b), 200 - r.json.tra);
  const c = await nguoi('gh_23'), L = hopLuat, ca = L('luLoai()[0].id'), muc = L('luSanhDs()[0].muc[0]'), ban = k => c.choi('luoi', { viec: 'ban', ti: L('luLoai().map(luChet)'), hu: null, dan: Array(k).fill([muc, ca, 0]) }); await c.dat({ thuaNgay: muc * 10 }); let l = 0;
  for (let i = 0; i < 40; i++) { r = await ban(3); assert.equal(r.status, l + 3 * muc > 10 * muc ? 403 : 200, `${l}`); if (r.status === 200) l += r.json.dat - r.json.tra; else break; } assert.equal(await lo(c), l); assert.equal((await c.choi('luoi', { viec: 'keo' })).status, 200);
  // Van mo hom truoc, tra hom nay: tinh ve hom truoc, khong cho them cho thua hom nay
  const d = await nguoi('gh_24'); n = await d.choi('thuyen', { viec: 'mo', muc: 100, lv: 'em' }); g = n.json.kq.live; app.q('UPDATE choi_van SET luc = luc - 864e5 WHERE pid = ?').run(d.id); app.q('UPDATE gh_ngay SET ngay = ? WHERE pid = ?').run(new Date(Date.now() - 864e5).toLocaleDateString('sv'), d.id); assert.equal(await lo(d), 0);
  do { n = await d.choi('thuyen', { viec: 'song', van: g.van, buoc: g.buoc }); g = n.json.kq.live; if (!g.done) n = await d.choi('thuyen', { viec: 'ben', van: g.van, buoc: g.buoc }); } while (!n.json.kq.live.done); assert.equal(await lo(d), 0);
});

test('gioi han thua o Casino Live: cong chung voi tro khac, rut cuoc thi nha, van bi ngat thi hoan, tinh theo tien tra that; bang moi them lay lai so hom nay', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-gh2-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true })); const mo2 = async nhip => { const m = await mo(t, o => taoDev({ ...o, dir }), { live: { nhip } }), dong = m.app.close; let p; m.app.close = () => p ??= dong(); return m; }; // test tu tat may giua chung, t.after khong tat lan hai
  const { nguoi, app } = await mo2({ dat: 60000 }), a = await nguoi('gh_25'); await a.goi('POST', 'live/nap', { uid: a.id, ver: a.ver, so: 5000 }); a.ver = app.q('SELECT ver FROM players WHERE id = ?').get(a.id).ver;
  await a.dat({ thuaNgay: 300 }); const lo = async () => (await a.goi('GET', 'gioihan')).json.homNay.lo, b = app.casino.ban.sicbo;
  const nghe = async cua => { const c = new AbortController(); t.after(() => c.abort()); await fetch(`http://127.0.0.1:${cua.server.address().port}/api/live/nghe?ban=sicbo`, { headers: { cookie: a.ck }, signal: c.signal }); const x = cua.casino.ban.sicbo; for (let i = 0; i < 200 && x.pha !== 'dat'; i++) await new Promise(r => setTimeout(r, 10)); return c; };
  const c = await nghe(app), dat = (v, x = b, g = a.goi) => g('POST', 'live/dat', { uid: a.id, ban: 'sicbo', ma: crypto.randomUUID(), van: x.van, cua: { tai: v } });
  assert.equal((await dat(200)).status, 200); const r = await dat(101); assert.equal(r.status, 403); assert.match(r.json.error, /còn được thua 100 chip/); assert.equal((await a.tx(101)).status, 403);
  assert.equal((await a.goi('POST', 'live/xoa', { uid: a.id, ban: 'sicbo', van: b.van })).status, 200); assert.equal(await lo(), 0); assert.equal((await dat(300)).status, 200); assert.equal(await lo(), 300);
  // Tat may giua van: lan mo sau hoan chip, lo ve 0
  c.abort(); await app.close(); const m2 = await mo2({ dat: 200, khoa: 20, xem: 4000, dien: 0, gom: 5 }), goi = (m, p, x) => m2.goi(m, p, x, a.ck), lo2 = async () => (await goi('GET', 'gioihan')).json.homNay.lo;
  assert.equal(m2.app.q('SELECT hoan FROM lv_cuoc WHERE pid = ?').get(a.id).hoan, 1); assert.equal(await lo2(), 0);
  await nghe(m2.app); const x = m2.app.casino.ban.sicbo, k = await dat(300, x, goi); assert.equal(k.status, 200, k.json.error); const van = k.json.van; let v; for (let i = 0; i < 300 && !(v = m2.app.q('SELECT tra FROM lv_cuoc WHERE van = ? AND tra IS NOT NULL').get(van)); i++) await new Promise(y => setTimeout(y, 10)); assert.equal(await lo2(), 300 - v.tra);
  // Nang cap giua ngay: bang chua co thi lay tu so van hom nay
  m2.app.q('DROP TABLE gh_tra').run(); await m2.app.close(); const m3 = await mo2({ dat: 200 }); assert.equal((await m3.goi('GET', 'gioihan', null, a.ck)).json.homNay.lo, 300 - v.tra);
});

test('nang cap dung luc con cuoc Live bi ngat: phan hoan chi tinh la da tra mot lan', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-gh3-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true })); const mo2 = async () => { const m = await mo(t, o => taoDev({ ...o, dir }), { live: { nhip: { dat: 60000 } } }), dong = m.app.close; let p; m.app.close = () => p ??= dong(); return m; };
  const { nguoi, app } = await mo2(), a = await nguoi('gh_31'), c = new AbortController(); t.after(() => c.abort());
  assert.equal((await a.goi('POST', 'live/nap', { uid: a.id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(a.id).ver, so: 5000 })).status, 200);
  await fetch(`http://127.0.0.1:${app.server.address().port}/api/live/nghe?ban=sicbo`, { headers: { cookie: a.ck }, signal: c.signal }); const b = app.casino.ban.sicbo; for (let i = 0; i < 200 && b.pha !== 'dat'; i++) await new Promise(r => setTimeout(r, 10));
  assert.equal((await a.goi('POST', 'live/dat', { uid: a.id, ban: 'sicbo', ma: crypto.randomUUID(), van: b.van, cua: { tai: 300 } })).status, 200);
  app.q('DROP TABLE gh_tra').run(); c.abort(); await app.close(); // du lieu cua ban cu: chua co bang nay
  const m = await mo2(); assert.equal(m.app.q('SELECT hoan FROM lv_cuoc WHERE pid = ?').get(a.id).hoan, 1); assert.equal((await m.goi('GET', 'gioihan', null, a.ck)).json.homNay.lo, 0);
});
