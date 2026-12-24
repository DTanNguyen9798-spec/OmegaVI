const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { LUAT, hopLuat, xepLaiShoe } = require('../choi.js');
const { bam, soThu } = require('../dev/congbang.js'), T = require('../dev/congbang-tinh.js');

async function mo(t, tao = taoDev, them = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-cb-')), app = tao({ dir, limits: { register: 1000 }, ...them });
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
    const o = { id, ck: r.ck, ver: r.json.ver };
    o.goi = (method, p, body) => goi(method, p, body, r.ck);
    o.choi = async (tro, cuoc, ma = crypto.randomUUID()) => { const x = await goi('POST', 'choi', { uid: id, ver: o.ver, ma, tro, cuoc }, r.ck); if (x.status === 200 && !x.json.lap) o.ver = x.json.ver; return x; };
    return o;
  };
  return { app, goi, nguoi };
}

// Tinh lai dung nhu nguoi choi: chi tu cam ket, hat va hat cua minh
function tinhLai(cbv) {
  assert.equal(bam(cbv.hat), cbv.camKet);
  cbv.rut.forEach(([n, v], i) => assert.equal(soThu(cbv.hat, cbv.hatKhach, i, n), v));
}

test('LIVE khong co duong cam ket', async t => {
  const { app, goi } = await mo(t, create);
  assert.equal((await goi('GET', 'congbang/camket?tro=taixiu')).status, 404);
  assert.equal((await goi('GET', 'congbang/live?ban=roulette')).status, 404);
  assert.ok(!Object.keys(app.routes).some(k => k.includes('congbang')));
  assert.equal(app.q("SELECT COUNT(*) n FROM sqlite_master WHERE name IN ('cb_cam', 'choi_van', 'cb_live', 'cb_live_hat')").get().n, 0);
});

test('cam ket cong bo truoc, hat lo sau va tinh lai ra dung ket qua cua moi tro mot buoc', async t => {
  const { nguoi } = await mo(t), a = await nguoi('cb_1');
  const cua = { baucua: { bau: 100 }, xocdia: { chan: 100 }, longho: { d: 100 }, baccarat: { p: 100 }, sicbo: { tai: 100 }, roulette: { n5: 100 }, duathu: { bao: 100 } };
  const tile = {};
  for (const tro of Object.keys(LUAT)) {
    const cuoc = cua[tro] ? { cua: cua[tro] } : { muc: 100, ...(tro === 'taixiu' && { cua: 'tai' }), ...(tro === 'keno' && { so: [1, 2, 3] }), ...(tro === 'thabi' && { lv: Object.keys(hopLuat('TB'))[0] }), ...(tro === 'loto' && { to: [[1, 12, 23, 34, 45], [2, 13, 24, 35, 46], [3, 14, 25, 36, 47]] }) };
    for (let lan = 0; lan < 3; lan++) {
      const truoc = (await a.goi('GET', `congbang/camket?tro=${tro}`)).json.camKet;
      assert.match(truoc, /^[0-9a-f]{64}$/);
      const r = await a.choi(tro, { ...cuoc, camKet: truoc, hatKhach: 'cua-toi-' + lan });
      assert.equal(r.status, 200, `${tro} ${r.json.error}`);
      const v = r.json.cb;
      assert.equal(v.camKet, truoc); assert.equal(v.thay, true); assert.equal(v.ep, undefined); assert.equal(v.hatKhach, 'cua-toi-' + lan);
      assert.notEqual(v.camKetSau, truoc); tinhLai(v);
      // Chay lai dung luat voi chinh chuoi so do: ra dung ket qua may chu da tra
      let i = 0;
      xepLaiShoe();
      const kq = LUAT[tro].rut(n => { assert.equal(v.rut[i][0], n, `${tro}: thu tu rut`); return v.rut[i++][1]; }, undefined, cuoc, tile[tro]);
      const { live: _, ...that } = Array.isArray(r.json.kq) ? { ...r.json.kq } : r.json.kq;
      assert.deepEqual(JSON.parse(JSON.stringify(Array.isArray(r.json.kq) ? { ...kq } : kq)), that, tro);
    }
  }
});

test('cam ket sai thi khong nhan cuoc, gui lap tra lai dung hat cu, hat chua dung khong lo', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('cb_2');
  const k = (await a.goi('GET', 'congbang/camket?tro=taixiu')).json;
  assert.deepEqual(Object.keys(k), ['camKet']);
  assert.equal((await a.choi('taixiu', { cua: 'tai', muc: 100, camKet: 'a'.repeat(64) })).status, 400);
  assert.equal((await a.goi('GET', 'congbang/camket?tro=taixiu')).json.camKet, k.camKet);
  const ma = crypto.randomUUID(), r = await a.choi('taixiu', { cua: 'tai', muc: 100 }, ma);
  assert.equal(r.json.cb.thay, false); assert.equal(r.json.cb.hatKhach, '');
  assert.deepEqual((await a.choi('taixiu', { cua: 'tai', muc: 100 }, ma)).json.cb, r.json.cb);
  assert.equal((await a.goi('GET', 'congbang/camket?tro=khongco')).status, 404);
  assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 1);
});

test('van nhieu buoc: dang choi chi thay cam ket, xong moi lo hat', async t => {
  const { nguoi } = await mo(t), a = await nguoi('cb_3');
  const k = (await a.goi('GET', 'congbang/camket?tro=khobau')).json.camKet;
  let r = await a.choi('khobau', { viec: 'mo', muc: 100, n: 3, camKet: k, hatKhach: 'toi' });
  assert.equal(r.status, 200, r.json.error); assert.equal(r.json.cb.camKet, k); assert.equal(r.json.cb.hat, undefined); assert.equal(r.json.cb.rut, undefined);
  assert.ok(!JSON.stringify(r.json).includes('"hat"'));
  // Cam ket cua van sau da cong bo ngay, khac van nay
  assert.notEqual((await a.goi('GET', 'congbang/camket?tro=khobau')).json.camKet, k);
  for (let i = 0; !r.json.kq.live.done; i++) r = await a.choi('khobau', { viec: 'lat', i, van: r.json.kq.live.van, buoc: r.json.kq.live.buoc });
  const v = r.json.cb; assert.equal(v.camKet, k); tinhLai(v);
  // Vi tri bay chinh la do hat sinh ra
  const all = Array.from({ length: 25 }, (_, i) => i);
  for (let i = 0; i < 3; i++) { const j = i + v.rut[i][1]; [all[i], all[j]] = [all[j], all[i]]; }
  assert.deepEqual(r.json.kq.live.traps, all.slice(0, 3));
});

test('ban bai: bo bai chia ra la do hat', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('cb_4');
  for (const tro of ['tienlen', 'demla', 'phom', 'xidach', 'pokerdoi', 'caothap', 'hainhip', 'thuyen', 'leothap', 'dieu']) {
    const k = (await a.goi('GET', `congbang/camket?tro=${tro}`)).json.camKet;
    const r = await a.choi(tro, { viec: 'mo', muc: 100, camKet: k, ...(tro === 'hainhip' && { cua: 'tai' }), ...(['thuyen', 'leothap'].includes(tro) && { lv: tro === 'thuyen' ? Object.keys(hopLuat('TV'))[0] : 'vua' }), ...(tro === 'dieu' && { auto: 0 }) });
    assert.equal(r.status, 200, `${tro} ${r.json.error}`); assert.equal(r.json.cb.camKet, k);
    if (tro === 'phom' || tro === 'tienlen') {
      const g = JSON.parse(app.q('SELECT g FROM choi_do WHERE pid = ? AND tro = ?').get(a.id, tro)?.g ?? '{}');
      if (g.cb) assert.equal(bam(g.cb.hat), k);
    }
  }
});

test('ban ca: moi me mot hat, lo luc keo luoi', async t => {
  const { nguoi } = await mo(t), a = await nguoi('cb_5'), L = hopLuat;
  const tro = 'luoi', ti = L('luLoai().map(luChet)'), k = (await a.goi('GET', `congbang/camket?tro=${tro}`)).json.camKet;
  const muc = L('luSanhDs()[0].muc[0]'), ca = L('luLoai()[0].id'), hu = null;
  const r = await a.choi(tro, { viec: 'ban', ti, hu, dan: [[muc, ca, 0], [muc, ca, 0]], camKet: k, hatKhach: 'toi' });
  assert.equal(r.status, 200, r.json.error); assert.equal(r.json.cb.camKet, k); assert.equal(r.json.cb.hat, undefined);
  const x = await a.choi(tro, { viec: 'keo' });
  assert.equal(x.json.cb.camKet, k); tinhLai(x.json.cb); assert.ok(x.json.cb.rut.length >= 2);
});

test('van bi ep khong bao gio duoc coi la kiem duoc', async t => {
  const { goi, nguoi } = await mo(t), a = await nguoi('cb_6');
  assert.equal((await goi('POST', 'dev/next', { tro: 'taixiu', kb: 'tai17' })).status, 200);
  const r = await a.choi('taixiu', { cua: 'tai', muc: 100 });
  assert.equal(r.json.kb, 'tai17'); assert.equal(r.json.cb.ep, true);
  assert.equal((await a.choi('taixiu', { cua: 'tai', muc: 100 })).json.cb.ep, undefined);
});

test('ham chon so: khong lech, nam trong khoang', () => {
  assert.equal(T.chon([255, 255, 255, 255, 255, 255], 6), null);
  assert.equal(T.chon([0, 0, 0, 0, 0, 13], 6), 1);
});

test('bien lai: tien lay tu so cai, khop voi van, chi cua minh', async t => {
  const { goi, nguoi } = await mo(t), a = await nguoi('bl_1'), b = await nguoi('bl_2');
  const r = await a.choi('taixiu', { cua: 'tai', muc: 100 });
  let n = await a.choi('khobau', { viec: 'mo', muc: 200, n: 3 });
  const van = n.json.kq.live.van;
  let ds = (await a.goi('GET', 'bienlai')).json.ds;
  assert.equal(ds.find(x => x.van === van).trangThai, 'dang_choi');
  assert.equal((await a.goi('GET', 'bienlai/mot?van=' + van)).json.congBang.hat, undefined);
  for (let i = 0; !n.json.kq.live.done; i++) n = await a.choi('khobau', { viec: 'lat', i, van, buoc: n.json.kq.live.buoc });
  ds = (await a.goi('GET', 'bienlai')).json.ds;
  assert.equal(ds.length, 2); assert.ok(ds.every(x => x.khop && x.trangThai === 'kiem_duoc'));
  const x = (await a.goi('GET', 'bienlai/mot?van=' + van)).json;
  assert.equal(x.dat, 200); assert.equal(x.lai, x.tra - 200); assert.equal(x.soSau, n.json.chip); tinhLai(x.congBang);
  assert.ok(x.dong.every(d => d.lydo === 'van:khobau'));
  const mot = ds.find(v => v.tro === 'taixiu');
  assert.equal(mot.lai, r.json.tra - 100);
  assert.equal((await b.goi('GET', 'bienlai/mot?van=' + van)).status, 404);
  assert.deepEqual((await b.goi('GET', 'bienlai')).json.ds, []);
  assert.equal((await goi('GET', 'bienlai')).status, 401);
});

test('bien lai van bi ep ghi ro, khong dua ra bang chung', async t => {
  const { goi, nguoi } = await mo(t), a = await nguoi('bl_3');
  await goi('POST', 'dev/next', { tro: 'taixiu', kb: 'tai17' });
  await a.choi('taixiu', { cua: 'tai', muc: 100 });
  const [v] = (await a.goi('GET', 'bienlai')).json.ds;
  assert.equal(v.trangThai, 'ep');
  assert.deepEqual((await a.goi('GET', 'bienlai/mot?van=' + v.van)).json.congBang, { trangThai: 'ep' });
});

test('trang Van cua toi: co o DEV, khong co o LIVE', async t => {
  const dev = await mo(t), live = await mo(t, create);
  const lay = (app, p) => fetch(`http://127.0.0.1:${app.server.address().port}${p}`).then(r => r.status);
  for (const p of ['/toi', '/dev/toi.js', '/dev/congbang-tinh.js', '/dev/toi.css', '/dev/toi-sanh.js']) { assert.equal(await lay(dev.app, p), 200, p); assert.equal(await lay(live.app, p), 404, p); }
});

test('Casino Live: cam ket truoc khi dat, mo hat sau van, hat khach cua ca ban, bien lai tung van', async t => {
  const { app, goi, nguoi } = await mo(t, taoDev, { live: { nhip: { dat: 1500, khoa: 40, xem: 60, dien: .01, gom: 10 } } }), a = await nguoi('cbl_1'), b = await nguoi('cbl_2');
  const port = app.server.address().port, tabs = [];
  t.after(() => tabs.forEach(r => r.destroy()));
  const ngoi = (ai, ban) => new Promise((ok, no) => { const r = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=' + ban, agent: false, headers: { cookie: ai.ck } }, s => { s.on('data', () => ok()); s.on('error', () => {}); }); r.on('error', no); tabs.push(r); });
  const doi = async (loc, buoc = 20) => { for (let i = 0; i < 400; i++) { const x = await loc(); if (x) return x; await new Promise(r => setTimeout(r, buoc)); } assert.fail('doi qua lau'); };
  for (const ai of [a, b]) { const r = await ai.goi('POST', 'live/nap', { uid: ai.id, ver: ai.ver, so: 10000 }); assert.equal(r.status, 200, r.json.error); }
  for (const [ban, cua] of [['baccarat', 'p'], ['roulette', 'red']]) {
    await ngoi(a, ban);
    const sanh = app.casino.ban[ban];
    let truocDo;
    for (let lan = 0; lan < 2; lan++) {
      await doi(() => sanh.pha === 'dat' && sanh.van !== truocDo && sanh.den - Date.now() > 800);
      const k = (await a.goi('GET', 'congbang/live?ban=' + ban)).json, van = k.van, ma = `live:${ban}:${van}`;
      truocDo = van; assert.match(k.camKet, /^[0-9a-f]{64}$/);
      const dat = (ai, them) => ai.goi('POST', 'live/dat', { uid: ai.id, ban, van, cua: { [cua]: 100 }, ma: crypto.randomUUID(), ...them });
      assert.equal((await dat(a, { camKet: 'a'.repeat(64) })).status, 400);
      assert.equal(app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(a.id).chip >= 100 && app.q('SELECT COUNT(*) n FROM lv_cuoc WHERE van = ?').get(van).n, 0, 'sai cam ket thi khong tru chip');
      for (const r of [await dat(a, { camKet: k.camKet, hatKhach: 'toi-' + lan }), await dat(b, { hatKhach: 'ban-' + lan })]) assert.equal(r.status, 200, r.json.error);
      const cho = (await a.goi('GET', 'bienlai/mot?van=' + ma)).json;
      assert.equal(cho.congBang.trangThai, 'dang_choi'); assert.equal(cho.congBang.camKet, k.camKet); assert.equal(cho.congBang.hat, undefined); assert.equal(cho.congBang.rut, undefined);
      const x = await doi(async () => { const r = (await a.goi('GET', 'bienlai/mot?van=' + ma)).json; return r.congBang.hat && r; });
      const v = x.congBang; assert.equal(x.live, true); assert.equal(x.khop, true); assert.equal(v.trangThai, 'kiem_duoc'); assert.equal(v.camKet, k.camKet); assert.equal(v.thay, true); tinhLai(v);
      assert.deepEqual(v.hatKhach.split('.'), ['toi-' + lan, 'ban-' + lan]); assert.equal(v.hatCuaBan, 'toi-' + lan);
      // Chay lai dung luat cua ban voi chinh chuoi so do: ra dung ket qua va tien tra
      let i = 0;
      const L = require('../live.js'), g = require('./load.js').load('g/ban.js', 'g/so.js'); // giay bai moi
      const kq = ban === 'roulette' ? L.LUAT.roulette.rut(n => { assert.equal(v.rut[i][0], n); return v.rut[i++][1]; })
        : JSON.parse(g.run(`var s = ${JSON.stringify(v.rut)}, i = 0; const l = bnShoe(6, n => s[i++][1]); let j = 0; JSON.stringify(bnBacPlay(() => l[j++]))`));
      assert.deepEqual(x.kq, JSON.parse(JSON.stringify(kq))); assert.equal(x.tra, L.LUAT[ban].tra({ [cua]: 100 }, x.kq)); assert.equal(x.lai, x.tra - 100);
      const y = (await b.goi('GET', 'bienlai/mot?van=' + ma)).json.congBang; assert.equal(y.hatCuaBan, 'ban-' + lan); assert.equal(y.thay, false); assert.equal(y.hat, v.hat);
      assert.ok((await a.goi('GET', 'bienlai')).json.ds.some(d => d.van === ma && d.live && d.trangThai === 'kiem_duoc'));
    }
    tabs.splice(0).forEach(r => r.destroy());
  }
  assert.equal((await goi('GET', 'bienlai/mot?van=live:roulette:1', undefined, a.ck)).status, 404);
  assert.equal((await goi('GET', 'congbang/live?ban=roulette')).status, 401);
  assert.equal((await a.goi('GET', 'congbang/live?ban=khongco')).status, 404);
  assert.deepEqual(app.casino.kiem(), []);
});
