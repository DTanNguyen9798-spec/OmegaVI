const { xoaSau } = require('./win.js');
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
  const { nguoi, app, goi } = await mo(t, taoDev, { live: { mucBan: {}, nhip: { dat: 60000 } } }), a = await nguoi('gh_5');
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
  const { nguoi, app } = await mo(t, taoDev, { live: { mucBan: {}, nhip: { dat: 60000 } } }), a = await nguoi('gh_7');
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
  const tao = (ten, chu = '') => ({ ten, chu, con: [], gt: '', get value() { return this.gt; }, set value(v) { this.gt = String(v); }, append(...x) { this.con.push(...x); }, set textContent(v) { this.con = []; this.chu = v; }, tim(f) { return f(this) ? this : this.con.reduce((k, c) => k || c.tim?.(f), null); } }), o = tao('section');
  require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname, '../dev/toi-gioihan.js'), 'utf8'), { window: { addEventListener: (k, f) => { nghe[k] = f; } }, document: { getElementById: () => o, createTextNode: chu => ({ chu }) }, confirm: () => true });
  let gui = 0, xong = Promise.resolve(); const loi = [];
  const api = (m, p, b) => { if (m === 'POST') gui++; return xong = a.goi(m, p, b).then(r => { if (r.status !== 200) throw new Error(r.json.error); return r.json; }); };
  await a.dat({ moiVan: 1000 }); await a.dat({ moiVan: 5000 });
  await nghe.toiSanSang({ detail: { uid: a.id, api, tao, vi: String, gio: String, loi: e => loi.push(e) } });
  const yen = async () => { await xong; await new Promise(r => setImmediate(r)); }, cho = async () => (await a.goi('GET', 'gioihan')).json.cho.moiVan?.gt;
  const go = (i, v) => { const n = o.tim(x => x.ten === 'form').con.filter(x => x.ten === 'label')[i].tim(x => x.ten === 'input'); n.value = v; n.oninput(); }, luu = async () => { o.tim(x => x.ten === 'form').onsubmit({ preventDefault() {} }); await yen(); };
  await yen(); await luu(); assert.equal(gui, 0); assert.equal(await cho(), 5000);
  go(1, '9000'); o.tim(x => x.ten === 'form').onsubmit({ preventDefault() {} }); await luu(); assert.equal(gui, 1, 'bấm hai lần chỉ gửi một lệnh'); assert.equal(await cho(), 5000);
  go(0, '1000'); await luu(); assert.equal(gui, 2); assert.equal(await cho(), undefined);
  await a.dat({ moiVan: null }); await nghe.toiSanSang({ detail: { uid: a.id, api, tao, vi: String, gio: String, loi: e => loi.push(e) } }); await yen(); assert.equal(await cho(), null);
  o.tim(x => x.chu?.startsWith?.('Hủy yêu cầu')).onclick(); await yen();
  assert.equal(o.tim(x => x.ten === 'form').tim(x => x.ten === 'p').chu, 'Đã lưu.', 'lưu xong có câu báo');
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-gh2-')); xoaSau(t, dir); const mo2 = async nhip => { const m = await mo(t, o => taoDev({ ...o, dir }), { live: { nhip } }), dong = m.app.close; let p; m.app.close = () => p ??= dong(); return m; }; // test tu tat may giua chung, t.after khong tat lan hai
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-gh3-')); xoaSau(t, dir); const mo2 = async () => { const m = await mo(t, o => taoDev({ ...o, dir }), { live: { mucBan: {}, nhip: { dat: 60000 } } }), dong = m.app.close; let p; m.app.close = () => p ??= dong(); return m; };
  const { nguoi, app } = await mo2(), a = await nguoi('gh_31'), c = new AbortController(); t.after(() => c.abort());
  assert.equal((await a.goi('POST', 'live/nap', { uid: a.id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(a.id).ver, so: 5000 })).status, 200);
  await fetch(`http://127.0.0.1:${app.server.address().port}/api/live/nghe?ban=sicbo`, { headers: { cookie: a.ck }, signal: c.signal }); const b = app.casino.ban.sicbo; for (let i = 0; i < 200 && b.pha !== 'dat'; i++) await new Promise(r => setTimeout(r, 10));
  assert.equal((await a.goi('POST', 'live/dat', { uid: a.id, ban: 'sicbo', ma: crypto.randomUUID(), van: b.van, cua: { tai: 300 } })).status, 200);
  app.q('DROP TABLE gh_tra').run(); c.abort(); await app.close(); // du lieu cua ban cu: chua co bang nay
  const m = await mo2(); assert.equal(m.app.q('SELECT hoan FROM lv_cuoc WHERE pid = ?').get(a.id).hoan, 1); assert.equal((await m.goi('GET', 'gioihan', null, a.ck)).json.homNay.lo, 0);
});

// Dong ho gia van chay: doi gio may chu (cung tien trinh) toi luc can, tra lai khi xong
function dongHo(t) {
  const That = Date; let lech = 0;
  globalThis.Date = class extends That { constructor(...a) { if (a.length) super(...a); else super(That.now() + lech); } static now() { return That.now() + lech; } };
  t.after(() => { globalThis.Date = That; });
  return luc => { lech = new That(luc).getTime() - That.now(); };
}
const xemGh = async a => (await a.goi('GET', 'gioihan')).json;

test('gioi han cuoc theo tuan, thang: cham dung muc van duoc, qua mot chip thi chan; sang thu Hai, sang mong 1 thi tinh lai', async t => {
  const toi = dongHo(t); toi('2026-12-31T12:00:00'); const { nguoi } = await mo(t), a = await nguoi('gh_40');
  assert.equal((await a.dat({ moiTuan: 1000, moiThang: 1500 })).status, 200); assert.equal((await a.tx(400)).status, 200);
  toi('2027-01-01T00:00:05'); let d = await xemGh(a); // thang moi, tuan cu
  assert.deepEqual([d.homNay.dat, d.tuan.dat, d.thang.dat, d.tuan.tu, d.thang.tu], [0, 400, 0, '2026-12-28', '2027-01-01']); assert.deepEqual([d.tuan.datTu, d.tuan.loTu, d.thang.datTu], [undefined, undefined, undefined], 'tai khoan moi thi khong thieu so');
  const chip = a.w().chip; let r = await a.tx(601); assert.equal(r.status, 403); assert.equal(r.json.gioiHan, true); assert.equal(r.json.error, 'Vượt giới hạn cược trong tuần bạn đã đặt: 1.000 chip, tuần này đã cược 400.'); assert.equal(a.w().chip, chip);
  assert.equal((await a.tx(600)).status, 200); toi('2027-01-03T23:59:30'); assert.equal((await a.tx(10)).status, 403, 'Chu nhat van la tuan cu');
  toi('2027-01-04T00:00:05'); d = await xemGh(a); assert.deepEqual([d.tuan.dat, d.thang.dat, d.tuan.tu], [0, 600, '2027-01-04']);
  assert.equal((await a.tx(900)).status, 200); r = await a.tx(10); assert.equal(r.status, 403); assert.equal(r.json.error, 'Vượt giới hạn cược trong tháng bạn đã đặt: 1.500 chip, tháng này đã cược 1.500.');
  // Siet ap ngay, noi cho 7 ngay
  d = (await a.dat({ moiThang: 9000, thuaTuan: 700, thuaThang: null })).json; assert.deepEqual([d.muc.moiThang, d.cho.moiThang.gt, d.muc.thuaTuan, d.muc.thuaThang], [1500, 9000, 700, undefined]); assert.ok(d.cho.moiThang.tu - Date.now() > 6 * 864e5);
  d = (await a.dat({ thuaTuan: null })).json; assert.deepEqual([d.muc.thuaTuan, d.cho.thuaTuan.gt], [700, null]); assert.equal((await a.dat({ thuaThang: 0 })).status, 400);
  toi('2027-01-11T00:00:00'); d = await xemGh(a); assert.equal(d.muc.moiThang, 1500, 'chua du 7 ngay'); assert.equal((await a.tx(10)).status, 403);
  toi('2027-01-11T00:01:00'); d = await xemGh(a); assert.deepEqual([d.muc.moiThang, d.muc.thuaTuan, d.cho], [9000, undefined, {}]); assert.equal((await a.tx(10)).status, 200);
});

// Kho that, dong ho tu dat: thang thua do bai test quyet
function khoGh(t) {
  const { openDb, Err } = require('../server.js'), { taoGioiHan } = require('../dev/gioihan.js'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-gh4-')), store = openDb(dir); t.after(() => { store.db.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = { luc: 0, store, luc0: s => new Date(s).getTime(), toi: s => { o.luc = o.luc0(s); }, moGh: () => o.gh = taoGioiHan({ store, Err, player: (_, f) => f, day: () => new Date(o.luc).toLocaleDateString('sv'), nay: () => o.luc }),
    nguoi: (ten, tao) => Number(store.q('INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES(?, ?, ?, ?, ?, ?, ?)').run(ten, ten, Buffer.alloc(16), Buffer.alloc(32), '{}', o.luc0(tao), 0).lastInsertRowid),
    muc: (pid, muc) => o.gh.routes['POST /api/gioihan']({ player: { id: pid }, body: { uid: pid, muc } }) };
  return o;
}

test('gioi han thua theo tuan, thang: cong ca cac ngay truoc, chip van do tinh nhu mat, hoan va rut cuoc Live tru dung ngay mo van', async t => {
  const o = khoGh(t); o.toi('2026-12-30T10:00:00'); const p = o.nguoi('gh_u1', '2026-12-30T09:00:00'), { chan, traVe, nha, ra } = o.moGh(), lo = () => { const r = ra(p); return [r.homNay.lo, r.tuan.lo, r.thang.lo]; };
  o.muc(p, { thuaTuan: 1000, thuaThang: 1500 });
  chan(p, 600); traVe(p, 200, o.luc); assert.deepEqual(lo(), [400, 400, 400]);
  o.toi('2027-01-01T10:00:00'); assert.deepEqual(lo(), [0, 400, 0]);
  assert.throws(() => chan(p, 601), { message: 'Vượt giới hạn thua mỗi tuần bạn đã đặt: 1.000 chip. Tuần này bạn còn được thua 600 chip, lệnh này có thể thua 601.' });
  chan(p, 600); assert.deepEqual(lo(), [600, 1000, 600]); assert.throws(() => chan(p, 1), /Tuần này bạn còn được thua 0 chip/); // van con do: tinh nhu mat
  traVe(p, 900, o.luc); assert.deepEqual(lo(), [-300, 100, -300]); chan(p, 900); assert.deepEqual(lo(), [600, 1000, 600]);
  // Cuoc Live mo toi Chu nhat, bi ngat, sang thu Hai moi hoan: ve Chu nhat, tuan moi khong duoc thua them
  traVe(p, 500, o.luc); o.toi('2027-01-03T23:59:50'); const van = o.luc; chan(p, 500); assert.deepEqual(lo(), [500, 1000, 600]);
  o.toi('2027-01-04T00:00:05'); traVe(p, 300, van); assert.deepEqual(lo(), [0, 0, 300]);
  // Rut cuoc cua van mo hom truoc, cung tuan: tuan va thang giam, hom nay khong am
  o.toi('2027-01-05T23:59:50'); const van2 = o.luc; chan(p, 200); assert.equal(ra(p).tuan.dat, 200); o.toi('2027-01-06T00:00:01'); chan(p, 50); nha(p, 200, van2); assert.deepEqual(lo(), [50, 50, 350]); assert.deepEqual([ra(p).homNay.dat, ra(p).tuan.dat], [50, 50]);
  chan(p, 950); assert.throws(() => chan(p, 1), /thua mỗi tuần/); o.toi('2027-01-11T09:00:00'); // thang con 1500 - 1300 = 200
  assert.throws(() => chan(p, 201), { message: 'Vượt giới hạn thua mỗi tháng bạn đã đặt: 1.500 chip. Tháng này bạn còn được thua 200 chip, lệnh này có thể thua 201.' }); chan(p, 200); assert.equal(ra(p).thang.lo, 1500);
  o.toi('2027-02-01T00:00:00'); chan(p, 1000); assert.deepEqual(lo(), [1000, 1000, 1000]);
  // Tong rat lon khong nem loi so nguyen
  for (let i = 2; i < 9; i++) o.store.q('INSERT INTO gh_ngay VALUES(?, ?, 9000000000000000, 0, 0)').run(p, `2027-02-0${i}`);
  o.toi('2027-02-09T00:00:00'); assert.equal(ra(p).thang.lo, 9e15); assert.throws(() => chan(p, 1), { status: 403 });
});

test('dau tuan la thu Hai, ke ca qua nam va nam nhuan', () => {
  const { dauKy } = require('../dev/gioihan.js');
  for (const [d, tuan, thang] of [['2027-01-03', '2026-12-28', '2027-01-01'], ['2027-01-04', '2027-01-04', '2027-01-01'], ['2028-03-01', '2028-02-28', '2028-03-01'], ['2027-03-28', '2027-03-22', '2027-03-01'], ['2027-10-31', '2027-10-25', '2027-10-01']]) assert.deepEqual(dauKy(d), { tuan, thang }, d);
});

test('nang cap kho cu: thieu so tra cac ngay truoc thi khong tinh thua oan, bao tu ngay nao; mo lai moc khong doi', async t => {
  const o = khoGh(t); o.toi('2026-12-24T10:00:00'); const cu = o.nguoi('gh_u2', '2026-11-01T09:00:00'), { q, db } = o.store;
  // Ban cu: co gh_ngay tu 15/12, chua co gh_tra va gh_moc
  db.exec("CREATE TABLE gh_ngay(pid INTEGER NOT NULL, ngay TEXT NOT NULL, dat INTEGER NOT NULL, ms INTEGER NOT NULL, cuoi INTEGER NOT NULL, PRIMARY KEY(pid, ngay)) WITHOUT ROWID");
  for (const [d, n] of [['2026-12-15', 1000], ['2026-12-22', 700], ['2026-12-24', 50]]) q('INSERT INTO gh_ngay VALUES(?, ?, ?, 0, 0)').run(cu, d, n);
  let { ra } = o.moGh(), r = ra(cu);
  assert.deepEqual(r.tuan, { tu: '2026-12-21', dat: 750, lo: 50, datTu: undefined, loTu: '2026-12-24' }); assert.deepEqual(r.thang, { tu: '2026-12-01', dat: 1750, lo: 50, datTu: '2026-12-15', loTu: '2026-12-24' });
  const moi = o.nguoi('gh_u3', '2026-12-24T11:00:00'); assert.deepEqual([ra(moi).thang.datTu, ra(moi).thang.loTu], [undefined, undefined]);
  o.toi('2026-12-26T10:00:00'); ({ ra } = o.moGh()); assert.equal(ra(cu).tuan.loTu, '2026-12-24'); o.gh.chan(cu, 100); assert.equal(ra(cu).tuan.lo, 150);
  o.toi('2026-12-28T10:00:00'); r = ra(cu); assert.deepEqual([r.tuan.loTu, r.thang.loTu, r.thang.lo], [undefined, '2026-12-24', 150]); o.toi('2027-01-01T10:00:00'); assert.equal(ra(cu).thang.loTu, undefined);
  // Ban da co gh_tra, chua co gh_moc: so tra ghi ve ngay cu khong bien ngay do thanh du so
  db.exec('DROP TABLE gh_moc'); q("INSERT INTO gh_tra VALUES(?, '2026-12-02', 5)").run(cu); o.toi('2026-12-29T10:00:00'); r = o.moGh().ra(cu); assert.deepEqual([r.tuan.loTu, r.thang.loTu, r.thang.lo], ['2026-12-29', '2026-12-29', 0]);
});

test('nang cap giua ngay tu kho chua co bang gioi han nao: lay lai ca so dat lan so tra hom nay, khong thanh dang loi oan', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-gh5-')); xoaSau(t, dir); const mo2 = async () => { const m = await mo(t, o => taoDev({ live: { mucBan: {} }, ...o, dir })), dong = m.app.close; let p; m.app.close = () => p ??= dong(); return m; };
  const m = await mo2(), a = await m.nguoi('gh_41'); for (let i = 0; i < 5; i++) assert.equal((await a.tx(100)).status, 200);
  const truoc = (await xemGh(a)).homNay; for (const b of ['gh_ngay', 'gh_tra', 'gh_moc']) m.app.q(`DROP TABLE ${b}`).run(); await m.app.close();
  const m2 = await mo2(), d = (await m2.goi('GET', 'gioihan', null, a.ck)).json; assert.deepEqual([d.homNay.dat, d.homNay.lo, d.thang.lo], [500, truoc.lo, truoc.lo]);
});

test('nang cap kho co choi_van chua co cot hu: may mo duoc, lay lai dung so dat va so tra hom nay', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-gh6-')); xoaSau(t, dir); const mo2 = async () => { const m = await mo(t, o => taoDev({ ...o, dir })), dong = m.app.close; let p; m.app.close = () => p ??= dong(); return m; };
  const m = await mo2(), a = await m.nguoi('gh_46'); for (let i = 0; i < 5; i++) assert.equal((await a.tx(100)).status, 200);
  const truoc = (await xemGh(a)).homNay; for (const b of ['gh_ngay', 'gh_tra', 'gh_moc']) m.app.q(`DROP TABLE ${b}`).run(); m.app.db.exec('DROP INDEX IF EXISTS choi_van_vl; ALTER TABLE choi_van DROP COLUMN hu'); await m.app.close();
  const m2 = await mo2(), d = (await m2.goi('GET', 'gioihan', null, a.ck)).json; assert.deepEqual([d.homNay.dat, d.homNay.lo], [500, truoc.lo]);
});

test('gioi han tuan, thang o Casino Live gui song song: khong lenh nao lot qua muc, dung muc van duoc', async t => {
  const toi = dongHo(t); toi('2026-12-24T12:00:00'); const { nguoi, app } = await mo(t, taoDev, { live: { mucBan: {}, nhip: { dat: 60000 } } });
  for (const [i, k] of ['moiTuan', 'moiThang', 'thuaTuan', 'thuaThang'].entries()) {
    const a = await nguoi('gh_5' + i), c = new AbortController(); t.after(() => c.abort()); await a.goi('POST', 'live/nap', { uid: a.id, ver: a.ver, so: 1000 }); await a.dat({ [k]: 120 });
    app.q("INSERT INTO gh_ngay VALUES(?, '2026-12-23', 40, 0, 0)").run(a.id); // hom qua
    await fetch(`http://127.0.0.1:${app.server.address().port}/api/live/nghe?ban=sicbo`, { headers: { cookie: a.ck }, signal: c.signal }); const b = app.casino.ban.sicbo; for (let j = 0; j < 200 && b.pha !== 'dat'; j++) await new Promise(r => setTimeout(r, 10));
    const l = await Promise.all(Array.from({ length: 6 }, () => a.goi('POST', 'live/dat', { uid: a.id, ban: 'sicbo', ma: crypto.randomUUID(), van: b.van, cua: { tai: 40 } }))), kq = l.map(r => r.status).sort(), d = await xemGh(a), thua = k.startsWith('thua');
    // Moc cua phan thua doc luc mo may (24/12) nen 40 cua hom qua chi vao tong cuoc
    assert.deepEqual(kq, thua ? [200, 200, 200, 403, 403, 403] : [200, 200, 403, 403, 403, 403], k); assert.equal(d.homNay.dat, thua ? 120 : 80); assert.equal(app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(a.id).chip, 1000 - d.homNay.dat);
  }
});

test('cuoc Live dat sau nua dem vao van mo tu hom truoc: tinh vao ngay mo van, xoa di thi het; gio choi van tinh cho hom nay', t => {
  const o = khoGh(t); o.toi('2026-12-20T23:59:50'); o.moGh(); const a = o.nguoi('an', '2026-12-01T00:00:00'), van = o.luc; o.muc(a, { moiNgay: 1000, moiTuan: 1000 }); // Chu nhat
  o.gh.chan(a, 400, 400, van); o.toi('2026-12-21T00:00:02'); o.gh.chan(a, 500, 900, van); // thu Hai, van con nhan cuoc
  const dat = ngay => o.store.q('SELECT dat FROM gh_ngay WHERE pid = ? AND ngay = ?').get(a, ngay)?.dat; assert.deepEqual([dat('2026-12-20'), dat('2026-12-21')], [900, 0]);
  assert.throws(() => o.gh.chan(a, 200, 1100, van), /Vượt giới hạn/); // khong lach duoc muc cua hom truoc
  o.gh.nha(a, 900, van); assert.deepEqual([dat('2026-12-20'), dat('2026-12-21')], [0, 0]);
  o.toi('2026-12-24T10:00:00'); o.gh.chan(a, 1000); assert.throws(() => o.gh.chan(a, 1), /Vượt giới hạn/);
});
