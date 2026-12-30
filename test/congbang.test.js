const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { LUAT, hopLuat, xepLaiShoe } = require('../choi.js');
const { bam, soThu } = require('../congbang.js'), T = require('../congbang-tinh.js');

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
  for (const tro of ['tienlen', 'demla', 'samloc', 'phom', 'xidach', 'pokerdoi', 'caothap', 'hainhip', 'thuyen', 'leothap', 'dieu']) {
    const k = (await a.goi('GET', `congbang/camket?tro=${tro}`)).json.camKet;
    const r = await a.choi(tro, { viec: 'mo', muc: 100, camKet: k, ...(tro === 'hainhip' && { cua: 'tai' }), ...(['thuyen', 'leothap'].includes(tro) && { lv: tro === 'thuyen' ? Object.keys(hopLuat('TV'))[0] : 'vua' }), ...(tro === 'dieu' && { auto: 0 }) });
    assert.equal(r.status, 200, `${tro} ${r.json.error}`); assert.equal(r.json.cb.camKet, k);
    if (tro === 'phom' || tro === 'tienlen' || tro === 'samloc') {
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
  for (const p of ['/toi', '/dev/toi.js', '/dev/congbang-tinh.js', '/dev/tinhlai-tho.js', '/dev/toi.css', '/dev/toi-sanh.js']) { assert.equal(await lay(dev.app, p), 200, p); assert.equal(await lay(live.app, p), 404, p); }
});

test('Casino Live: cam ket truoc khi dat, mo hat sau van, hat khach cua ca ban, bien lai tung van', async t => {
  const { app, goi, nguoi } = await mo(t, taoDev, { live: { mucBan: {}, nhip: { dat: 1500, khoa: 40, xem: 60, dien: .01, gom: 10 } } }), a = await nguoi('cbl_1'), b = await nguoi('cbl_2');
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

// Trang ban VIP chay that trong vm: goi(duong, than) la may chu, sk(ten, du lieu) la goi SSE
function trangVip(goi) {
  const o = new Map(), kho = new Map(), sk = {}, nut = { d: {}, h: {}, t: {} };
  const the = () => ({ textContent: '', innerHTML: '', classList: { toggle() {} }, thuoc: {}, toggleAttribute(k, v) { this.thuoc[k] = v; } });
  for (const [k, b] of Object.entries(nut)) { const s = the(); Object.assign(b, the(), { dataset: { cua: k }, querySelector: () => s }); }
  const $ = id => { if (id === 'ban' && !o.has('trang')) return null; if (!o.has(id)) o.set(id, the()); return o.get(id); };
  const bao = [];
  const api = async (p, b) => { const r = await goi(p, b); if (r.status !== 200) throw Object.assign(new Error(r.json.error), { status: r.status }); return r.json; };
  const c = { $, api, fmt: String, bao: t => bao.push(t), loiTrang: e => { throw e; }, crypto: crypto.webcrypto, AbortSignal, setInterval() {}, setTimeout: (f, n) => setTimeout(f, n / 100), clearTimeout,
    fetch: async u => ({ json: async () => (await goi(u.replace('/api/', ''))).json }), document: { querySelectorAll: s => s === '[data-cua]' ? Object.values(nut) : [] },
    localStorage: { getItem: k => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, v) }, EventSource: class { addEventListener(t, f) { sk[t] = f; } close() {} } };
  require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'banvip-web.js'), 'utf8'), c);
  return { $, nut, bao, kho, nho: () => JSON.parse(kho.get('ov_camket') ?? '{}'), sk: (t, d) => sk[t]({ data: JSON.stringify(d) }), cho: async (ms = 30) => { await new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 1000 && !sk.chup; i++) await new Promise(r => setTimeout(r, 10)); } }; // may tai nang: doi trang mo xong kenh nghe
}
const CHUP = { pha: 'dat', van: 1, con: 9000, kq: null, cau: [] };

test('ban VIP: trang gui kem cam ket dang hien va hat, bien lai ghi da nhan cam ket, may nho dung ma van', async t => {
  const { app, goi, nguoi } = await mo(t, taoDev, { live: { mucBan: {}, nhip: { dat: 1500, khoa: 40, xem: 60, dien: .01, gom: 10 } } }), a = await nguoi('cbv_1'), NR = require('../naprut.js');
  await require('../server.js').setAdmin(app, 'quan_ly', 'mat-khau-thu-1');
  const q = await goi('POST', 'admin/login', { name: 'quan_ly', pass: 'mat-khau-thu-1' });
  const cau = await goi('POST', 'admin/nr/cau', { reason: 'thử nghiệm', ...structuredClone(NR.CAU), vip: { dong: 100000, bac: 200000, vang: 300000, kimcuong: 400000 } }, q.ck); assert.equal(cau.status, 200, cau.json.error);
  await a.goi('POST', 'ch/tuoi', { du18: true });
  { const l = (await a.goi('POST', 'nr/nap', { uid: a.id, key: crypto.randomUUID(), ngan: 'Ngân hàng Sao Biển (giả lập)', tien: 5000000 })).json.lenh; await a.goi('POST', 'nr/chuyen', { uid: a.id, key: crypto.randomUUID(), tk: l.tk.id, tien: 5000000, nd: l.ma }); }
  const nap = await a.goi('POST', 'live/nap', { uid: a.id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(a.id).ver, so: 5000 }); assert.equal(nap.status, 200, nap.json.error);
  const port = app.server.address().port, sse = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=longho-vip', agent: false, headers: { cookie: a.ck } }, s => { s.resume(); s.on('error', () => {}); }); sse.on('error', () => {}); t.after(() => sse.destroy());
  const b = app.casino.ban['longho-vip']; for (let i = 0; i < 200 && b.pha !== 'dat'; i++) await new Promise(r => setTimeout(r, 10));
  const p = trangVip((d, than) => a.goi(than ? 'POST' : 'GET', d, than)); await p.cho();
  p.sk('chup', { ...CHUP, van: b.van }); p.sk('toi', { uid: a.id, chip: 5000, cua: {}, dat: 0 });
  for (let i = 0; i < 50 && p.nut.d.disabled; i++) await p.cho(10);
  const ck = p.$('ck').textContent, van = `live:longho-vip:${b.van}`, ma = `${van}:${a.id}`; assert.match(ck, /^[0-9a-f]{64}$/); assert.ok(p.$('ckNgan').textContent.startsWith(ck.slice(0, 12)));
  p.nut.d.onclick(); for (let i = 0; i < 50 && !p.nho()[ma]; i++) await p.cho(10);
  let v; for (let i = 0; i < 300 && !(v = (await a.goi('GET', 'bienlai/mot?van=' + van)).json.congBang)?.hat; i++) await p.cho(10);
  assert.equal(v.thay, true); assert.equal(v.camKet, ck); assert.equal(v.trangThai, 'kiem_duoc'); assert.match(v.hatCuaBan, /^[0-9a-f]{32}$/); tinhLai(v);
  assert.deepEqual(p.nho(), { [ma]: { c: ck, h: v.hatCuaBan } });
});

test('ban VIP: qua van moi khi dang lay cam ket hay dang gui, khong dung cam ket va ket qua cua van cu', async () => {
  const hoi = [], dat = [];
  const p = trangVip((d, b) => d === 'nr/vip' ? { status: 200, json: { vip: { ban: true } } } : new Promise(r => (b ? dat : hoi).push({ b, tra: (json, status = 200) => r({ status, json }) })));
  await p.cho(); p.sk('chup', CHUP);
  assert.equal(p.nut.d.disabled, true); p.nut.d.onclick(); assert.equal(dat.length, 0, 'chua hien cam ket thi chua gui');
  p.sk('van', { van: 2, con: 9000 }); await p.cho(5); hoi[0].tra({ van: 1, camKet: 'a'.repeat(64) }); await p.cho();
  assert.equal(p.nut.d.disabled, true); assert.equal(p.$('ck').textContent, '');
  hoi[1].tra({ van: 2, camKet: 'b'.repeat(64) }); await p.cho(); assert.equal(p.nut.d.disabled, false);
  p.nut.d.onclick(); p.nut.h.onclick(); assert.deepEqual(dat.map(x => [x.b.van, x.b.camKet]), [[2, 'b'.repeat(64)], [2, 'b'.repeat(64)]]); assert.equal(dat[0].b.hatKhach, dat[1].b.hatKhach, 'moi van mot hat');
  // Lenh cua van 2 tra loi khi trang da o van 3
  p.sk('van', { van: 3, con: 9000 }); p.sk('toi', { van: 3, chip: 50, cua: {}, dat: 0 }); dat[0].tra({ van: 2, chip: 7, cua: { d: 100 }, dat: 100 }); dat[1].tra({ error: 'Đã khóa cược, đợi ván sau.' }, 409); await p.cho();
  assert.equal(p.$('chip').textContent, '50'); assert.equal(p.nut.d.querySelector().textContent, ''); assert.equal(p.bao.at(-1), 'Đã khóa cược, đợi ván sau.');
  assert.deepEqual(p.nho(), { 'live:longho-vip:2:0': { c: 'b'.repeat(64), h: dat[0].b.hatKhach } });
  hoi[2].tra({ van: 3, camKet: 'c'.repeat(64) }); await p.cho(); p.nut.t.onclick(); assert.equal(dat[2].b.camKet, 'c'.repeat(64)); assert.notEqual(dat[2].b.hatKhach, dat[0].b.hatKhach);
});

test('ban VIP: khong lay duoc cam ket thi bao, van dat duoc, khong nhan la da thay; tu thu lai; bo nho giu 300 van', async () => {
  let ck = {}; const dat = [];
  const p = trangVip(async (d, b) => { if (d === 'nr/vip') return { status: 200, json: { vip: { ban: true } } }; if (b) { dat.push(b); return { status: 200, json: { van: b.van, chip: 1, cua: {}, dat: 100 } }; } if (!ck) throw new Error('mat mang'); return { status: 200, json: ck }; });
  ck = null; await p.cho(); p.sk('chup', CHUP); await p.cho();
  assert.equal(p.nut.d.disabled, false); assert.match(p.$('ckNgan').textContent, /^Chưa lấy được cam kết/);
  p.nut.d.onclick(); await p.cho(); assert.equal('camKet' in dat[0], false); assert.equal('hatKhach' in dat[0], false); assert.deepEqual(p.nho(), {});
  ck = { van: 1, camKet: 'a'.repeat(64) }; p.sk('chup', CHUP); await p.cho(60); p.nut.d.onclick(); assert.equal('camKet' in dat[1], false, 'da dat khi chua thay thi ca van la chua thay');
  ck = null; p.sk('van', { van: 2, con: 9000 }); await p.cho(5); ck = { van: 2, camKet: 'b'.repeat(64) }; await p.cho(80);
  p.kho.set('ov_camket', JSON.stringify(Object.fromEntries(Array.from({ length: 300 }, (_, i) => ['cu-' + i, { c: '', h: '' }]))));
  p.nut.d.onclick(); await p.cho(); assert.equal(dat[2].camKet, 'b'.repeat(64));
  const n = Object.keys(p.nho()); assert.equal(n.length, 300); assert.equal(n[0], 'cu-1'); assert.equal(n.at(-1), 'live:longho-vip:2:0');
  p.kho.set('ov_camket', '{hong'); p.nut.d.onclick(); await p.cho(); assert.equal(dat.length, 4); assert.equal(p.kho.get('ov_camket'), '{hong');
});

test('Casino Live: chi ghi da nhan cam ket khi MOI lenh dat cua van deu kem dung cam ket; rut het cuoc dat lai thi tinh lai', async t => {
  const { app } = await mo(t), { taoCongBangLive } = require('../congbang.js'), cb = taoCongBangLive({ store: app, Err: Error });
  for (const [van, ds, thay] of [[1, [1, 1], true], [2, [0, 1], false], [3, [1, 0], false], [4, [0], false], [5, [1, 0, 1], false]]) {
    cb.mo(van, 'thu'); const ck = cb.camKet(van, 'thu');
    for (const co of ds) cb.gop(van, 'thu', 1, co ? { camKet: ck, hatKhach: 'h' } : {});
    assert.equal(cb.bienLai(van, 'thu', 1).thay, thay, JSON.stringify(ds));
  }
  cb.bo(5, 'thu', 1); cb.gop(5, 'thu', 1, { camKet: cb.camKet(5, 'thu') }); assert.equal(cb.bienLai(5, 'thu', 1).thay, true);
});

test('Casino Live: hai may cung tai khoan dat mot van thi giu ca hai hat, may nao cung doi chieu khop; qua nhieu hat thi tu choi', async t => {
  const { app } = await mo(t), { taoCongBangLive } = require('../congbang.js'), T = require('../congbang-tinh.js'), cb = taoCongBangLive({ store: app, Err: class extends Error { constructor(st, m) { super(m); } } });
  cb.mo(9, 'thu'); const ck = cb.camKet(9, 'thu'), dat = (pid, h) => cb.gop(9, 'thu', pid, { camKet: ck, hatKhach: h });
  dat(1, 'may-a'); dat(1, 'may-b'); dat(1, 'may-a'); dat(2, 'khac'); dat(1, 'co.cham'); // hat sai dang khong duoc gop
  const l = cb.lay(9, 'thu'); l.so(37); l.luu(true); const b = { live: true, congBang: { trangThai: 'kiem_duoc', ...cb.bienLai(9, 'thu', 1) } };
  assert.equal(b.congBang.hatCuaBan, 'may-a.may-b'); assert.equal(b.congBang.hatKhach, 'may-a.may-b.khac');
  for (const h of ['may-a', 'may-b']) assert.equal(T.doiChieu({ c: ck, h }, b), 'khop', h);
  for (const h of ['khac', 'may', 'may-a.may-b', undefined]) assert.equal(T.doiChieu({ c: ck, h }, b), 'khac', String(h));
  for (let i = 0; i < 6; i++) dat(1, 'h' + i); assert.throws(() => dat(1, 'h6'), /Quá nhiều hạt/); dat(1, 'may-a'); assert.equal(cb.bienLai(9, 'thu', 1).hatCuaBan.split('.').length, 8);
});

test('Casino Live: rut het cuoc thi giu hat de dat lai, khong dat lai thi hat khong vao van', async t => {
  const { app } = await mo(t), { taoCongBangLive } = require('../congbang.js'), cb = taoCongBangLive({ store: app, Err: Error });
  cb.mo(9, 'thu'); const ck = cb.camKet(9, 'thu'), dat = (pid, h, co = true) => cb.gop(9, 'thu', pid, { ...(co && { camKet: ck }), hatKhach: h }), khach = () => { const l = cb.lay(9, 'thu'); l.so(37); l.luu(true); return cb.bienLai(9, 'thu', 2).hatKhach; };
  dat(1, 'a', false); dat(1, 'b'); dat(2, 'khac'); cb.bo(9, 'thu', 1); cb.bo(9, 'thu', 3);
  assert.equal(cb.bienLai(9, 'thu', 1), null); assert.equal(khach(), 'khac', 'da rut thi khong gop');
  dat(1, 'c'); assert.equal(khach(), 'a.b.c.khac'); assert.equal(cb.bienLai(9, 'thu', 1).thay, true, 'tinh lai tu dau'); dat(1, 'c', false); assert.equal(cb.bienLai(9, 'thu', 1).thay, false);
});

// Bo boc fetch that cua g/choi.js noi vao duong /api/live/dat that; moi() la mot may (kho rieng)
test('DEV: qua /api/live/dat, hai may xoa cuoc roi dat lai, may bi tu choi: /toi khong bao oan, chip dung', async t => {
  const { app, goi, nguoi } = await mo(t, taoDev, { live: { mucBan: {}, nhip: { dat: 4000, khoa: 10, xem: 60, dien: .05, gom: 10 } } }), T = require('../congbang-tinh.js'), port = app.server.address().port, b = app.casino.ban.longho, cho = ms => new Promise(r => setTimeout(r, ms));
  const p = await nguoi('hai_may'), tabs = []; t.after(() => tabs.forEach(r => r.destroy()));
  app.q('INSERT INTO lv_vi(pid, chip, nap) VALUES(?, 10000, 10000)').run(p.id);
  await new Promise(ok => { const r = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=longho', agent: false, headers: { cookie: p.ck } }, s => { s.on('data', ok); s.on('error', () => {}); }); r.on('error', () => {}); tabs.push(r); });
  const nguon = fs.readFileSync(path.join(__dirname, '../g/choi.js'), 'utf8'), doan = nguon.slice(nguon.indexOf('  const luuCamKet'), nguon.indexOf('  // Muc tra va muc hu man choi'));
  const may = () => {
    const kho = {}, window = { fetch: async (u, o) => { const r = await p.goi(o?.method ?? 'GET', u.replace(/^\/api\//, ''), o?.body && JSON.parse(o.body)); return { status: r.status, json: async () => r.json }; } };
    new Function('window', 'localStorage', 'document', 'w', 'han', 'crypto', doan)(window, { getItem: k => kho[k] ?? null, setItem: (k, v) => { kho[k] = v; } }, {}, { live: {} }, () => ({}), require('node:crypto').webcrypto);
    return { dat: async (van, so) => (await window.fetch('/api/live/dat', { method: 'POST', body: JSON.stringify({ uid: p.id, ban: 'longho', van, ma: require('node:crypto').randomUUID(), cua: { d: so } }) })).status, luu: van => JSON.parse(kho.ov_camket ?? '{}')[`live:longho:${van}:${p.id}`] };
  };
  const chip = () => app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(p.id).chip, A = may(), B = may(), C = may();
  for (let i = 0; i < 1500 && !(b.pha === 'dat' && b.den - Date.now() > 3000); i++) await cho(10); const van = b.van;
  assert.equal(await A.dat(van, 100), 200); assert.equal(chip(), 9900);
  assert.equal(await B.dat(van, 50000), 400); assert.equal(B.luu(van), undefined, 'lan dau bi tu choi: khong giu hat may chu khong nhan'); assert.equal(await B.dat(van, 50000), 400); assert.equal(B.luu(van), undefined); assert.equal(chip(), 9900);
  assert.deepEqual(await Promise.all([C.dat(van, 50000), C.dat(van, 50000)]), [400, 400]); assert.equal(C.luu(van), undefined, 'hai lenh cung luc deu bi tu choi');
  assert.equal(await B.dat(van, 200), 200); assert.equal(await B.dat(van, 50000), 400); assert.ok(B.luu(van), 'da co lenh duoc nhan thi giu'); assert.equal(chip(), 9700);
  assert.equal((await p.goi('POST', 'live/xoa', { uid: p.id, ban: 'longho', van })).status, 200); assert.equal(chip(), 10000);
  assert.equal(await B.dat(van, 300), 200); assert.equal(chip(), 9700);
  let bl; for (let i = 0; i < 1500; i++) { bl = (await p.goi('GET', 'bienlai/mot?van=live:longho:' + van)).json; if (bl.congBang?.hat) break; await cho(10); }
  assert.equal(bl.congBang.trangThai, 'kiem_duoc'); assert.equal(bl.dat, 300); assert.equal(bl.congBang.thay, true); tinhLai(bl.congBang);
  assert.deepEqual([A, B, C].map(m => T.doiChieu(m.luu(van), bl)), ['khop', 'khop', 'khong_luu']);
  assert.equal(chip(), 9700 + bl.tra); assert.equal(app.q('SELECT COUNT(*) n FROM lv_lenh WHERE pid = ?').get(p.id).n, 3);
});

test('Casino Live: mat hat da cam ket giua van thi hoan chip, khong rut bang so khac', async t => {
  const { app, nguoi } = await mo(t, taoDev, { live: { mucBan: {}, nhip: { dat: 1500, khoa: 10, xem: 60, dien: .05, gom: 10 } } }), port = app.server.address().port, b = app.casino.ban.roulette, p = await nguoi('mat_hat'), cho = ms => new Promise(r => setTimeout(r, ms));
  app.q('INSERT INTO lv_vi(pid, chip, nap) VALUES(?, 1000, 1000)').run(p.id); t.mock.method(console, 'error', () => {});
  await new Promise(ok => { const r = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=roulette', agent: false, headers: { cookie: p.ck } }, s => { s.on('data', ok); s.on('error', () => {}); }); r.on('error', () => {}); t.after(() => r.destroy()); });
  for (let i = 0; i < 1000 && !(b.pha === 'dat' && b.den - Date.now() > 1000); i++) await cho(10); const van = b.van;
  const r = await p.goi('POST', 'live/dat', { uid: p.id, ban: 'roulette', van, ma: crypto.randomUUID(), cua: { red: 100 } }); assert.equal(r.status, 200, r.json.error);
  app.q('DELETE FROM cb_live WHERE van = ?').run(van);
  const xem = () => app.q('SELECT tra, hoan FROM lv_cuoc WHERE van = ?').get(van); for (let i = 0; i < 1000 && xem().tra === null; i++) await cho(10);
  assert.deepEqual({ ...xem() }, { tra: 100, hoan: 1 }); assert.equal(app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(p.id).chip, 1000); assert.equal(app.q('SELECT COUNT(*) n FROM lv_van WHERE van = ?').get(van).n, 0);
  assert.equal((await p.goi('GET', 'bienlai/mot?van=live:roulette:' + van)).json.congBang.trangThai, 'hoan'); assert.deepEqual(app.casino.kiem(), []);
  for (let i = 0; i < 500 && b.van === van; i++) await cho(10); assert.ok(b.van > van, 'ban chay tiep');
});

test('ban VIP: mat hang giua chung hay mo trang khi da mat hang thi noi ro va cho mang chip ve vi; con hang thi noi lai', async () => {
  let ban = true, chip = 700, treo = 100, rut = 0;
  const p = trangVip(async (d, b) => {
    if (d === 'nr/vip') return { status: 200, json: { vip: { ban } } }; if (d === 'live') return { status: 200, json: { ban: [], toi: { chip, treo } } };
    if (d === 'state') return { status: 200, json: { user: { id: 1 }, ver: 3 } }; if (d === 'live/rut') { rut++; const n = chip; chip = 0; return { status: 200, json: { ver: 4, chip: n, live: 0 } }; } return { status: 200, json: {} };
  });
  await p.cho(); p.sk('chup', CHUP); p.sk('toi', { uid: 1, chip: 700, cua: {}, dat: 0 }); await p.cho();
  p.sk('het', {}); await p.cho(); assert.doesNotMatch(p.$('trang').innerHTML, /không còn/, 'còn hạng: chỉ nối lại');
  ban = false; p.sk('het', {}); await p.cho();
  assert.match(p.$('trang').innerHTML, /không còn vào được bàn riêng.*Mang hết về ví/s); assert.equal(p.$('chipCon').textContent, '700'); assert.match(p.$('choKq').textContent, /đang chờ kết quả/);
  treo = 0; chip = 895; await p.cho(100); assert.equal(p.$('chipCon').textContent, '895', 'ván xong thì tự cập nhật'); assert.equal(p.$('choKq').textContent, '');
  await p.$('veVi').onclick(); await p.cho(); assert.equal(rut, 1); assert.equal(p.$('chipCon').textContent, '0'); assert.equal(p.bao.at(-1), 'Đã mang chip về ví.');
  const q = trangVip(async d => ({ status: 200, json: d === 'nr/vip' ? { vip: { ban: false } } : { ban: [], toi: { chip: 50, treo: 0 } } })); await q.cho(-1).catch(() => {});
  assert.match(q.$('trang').innerHTML, /Bàn riêng mở từ hạng Vàng/); assert.equal(q.$('chipCon').textContent, '50');
});

test('Casino Live no hu (DEV): moi nguoi moi van mot luot, rut tu hat da cam ket, vao so, bien lai, bao cao; mac dinh tat; LIVE khong doi', async t => {
  const { app, goi, nguoi } = await mo(t, taoDev, { live: { mucBan: {}, nhip: { dat: 250, khoa: 10, xem: 60, dien: .05, gom: 10 } } }), ds = [], tabs = []; t.after(() => tabs.forEach(r => r.destroy()));
  const port = app.server.address().port, b = app.casino.ban.longho, cho = ms => new Promise(r => setTimeout(r, ms)), goc = JSON.parse(app.q('SELECT json FROM config').get().json), LV = require('../live.js');
  const bat = tile => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...goc, tile })), nghe = ai => new Promise(ok => { const r = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=longho', agent: false, headers: { cookie: ai.ck } }, s => { ai.sse = ''; s.on('data', d => { ai.sse += d; ok(); }); s.on('error', () => {}); }); r.on('error', () => {}); tabs.push(r); });
  for (const ten of ['cbh_1', 'cbh_2', 'cbh_3']) { const x = await nguoi(ten); assert.equal((await x.goi('POST', 'live/nap', { uid: x.id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(x.id).ver, so: 50000 })).status, 200); ds.push(x); } for (const x of ds) await nghe(x);
  let hong = 0; const van = async () => { // mot van: ca ba dat, tra ve ma van
    let truoc = b.van; for (let i = 0; i < 400 && !(b.pha === 'dat' && b.van !== truoc && b.den - Date.now() > 150); i++) await cho(5); const v = b.van;
    const r = await Promise.all(ds.map((x, i) => x.goi('POST', 'live/dat', { uid: x.id, ban: 'longho', van: v, ma: crypto.randomUUID(), cua: { [i ? 't' : 'd']: 100 * (i + 1) } }))); if (r.some(x => x.status !== 200)) { assert.ok(++hong < 20, r[0].json.error); return van(); } // may cham: qua gio dat thi lam van sau
    for (let i = 0; i < 400 && !app.q('SELECT 1 FROM lv_van WHERE van = ?').get(v); i++) await cho(5); return v;
  };
  const mot = async (x, v) => (await x.goi('GET', `bienlai/mot?van=live:longho:${v}`)).json, rutCua = v => JSON.parse(app.q('SELECT rut FROM cb_live WHERE van = ?').get(v).rut);
  const v0 = await van(); assert.ok(rutCua(v0).every(([n]) => n !== 10)); assert.equal((await mot(ds[0], v0)).hu, 0); assert.ok(!/"hu":\{/.test(ds[0].sse), 'chưa bật');
  bat({ longho: 85, 'hu:longho': { bat: true, n: 10, x: 1 } }); await van(); let trung = 0, moc = (await goi('GET', 'nohu')).json.moc;
  for (let i = 0; i < 60 && trung < 3; i++) {
    const v = await van(), rut = rutCua(v), dong = app.q('SELECT * FROM lv_cuoc WHERE van = ? ORDER BY pid').all(v), kq = JSON.parse(app.q('SELECT kq FROM lv_van WHERE van = ?').get(v).kq); assert.equal(dong.length, 3); assert.deepEqual(rut.slice(-3).map(x => x[0]), [10, 10, 10]); assert.notEqual(rut.at(-4)[0], 10);
    for (const [k, d] of dong.entries()) {
      const hu = rut.at(k - 3)[1] === 0 ? d.dat : 0, x = ds.find(y => y.id === d.pid), bl = await mot(x, v); assert.equal(d.hu, hu); assert.equal(d.huThu, rut.length - 2 + k); assert.equal(bl.khop, true); assert.equal(bl.hu, hu); assert.equal(bl.tra, d.tra); assert.equal(bl.congBang.huThu, d.huThu); assert.equal(bl.congBang.ap.tile, 85); assert.deepEqual(bl.congBang.ap.hu, { n: 10, x: 1 }); assert.equal(bl.lai, d.tra - d.dat); tinhLai(bl.congBang);
      assert.equal(d.tra - hu, LV.traTheo('longho', 85, JSON.parse(d.cua), kq)); trung += hu > 0;
    }
  }
  assert.ok(trung >= 3); assert.deepEqual(app.casino.kiem(), []); assert.match(ds[0].sse, /"hu":\{"n":10,"x":1\}/);
  await cho(900); const tin = (await goi('GET', 'nohu?tu=' + (moc - 1))).json.ds; assert.ok(tin.length && tin.every(x => x.tro === 'longho' && /^cbh_/.test(x.ten)), JSON.stringify(tin));
  // Bao cao tinh ca hu; gioi han thua thi khong tinh hu la thang
  const n = app.q("SELECT SUM(dat) dat, SUM(tra) tra, SUM(hu) hu FROM lv_cuoc WHERE pid = ? AND tra IS NOT NULL").get(ds[0].id), nn = app.q("SELECT SUM(dat) dat, SUM(tra) tra FROM tro_nguoi WHERE pid = ? AND tro = 'longho'").get(ds[0].id); assert.deepEqual([nn.dat, nn.tra], [n.dat, n.tra]);
  assert.equal(app.q('SELECT tra FROM gh_tra WHERE pid = ?').get(ds[0].id)?.tra ?? 0, n.tra - n.hu);
  // Mat bang gh_tra thi dung lai tu so van: cung khong tinh hu la thang
  const doc = () => app.q('SELECT pid, tra FROM gh_tra WHERE tra > 0 ORDER BY pid').all().map(x => ({ ...x })), cu = doc(); app.q('DROP TABLE gh_tra').run();
  require('../dev/gioihan.js').taoGioiHan({ store: app, Err: Error, player: x => x, day: () => new Date().toLocaleDateString('sv') }); assert.deepEqual(doc(), cu);
  const { taoCanSoi } = require('../dev/cansoi.js'); app.tx(() => {}); assert.ok(!(await taoCanSoi({ store: app, Err: Error, admin: x => x, casino: app.casino }).soi()).some(x => /Live/.test(x)));
  const live = await mo(t, require('../server.js').create, {}); assert.equal(live.app.q("SELECT COUNT(*) n FROM pragma_table_info('lv_cuoc') WHERE name IN ('hu', 'huThu')").get().n, 0);
  });

test('Casino Live: so rut tu chuoi hat bam san mot lan giong het soThu (ca van dong nguoi)', () => {
  const { soDan, soThu } = require('../congbang.js'), crypto = require('node:crypto');
  const dai = Array.from({ length: 300 }, () => crypto.randomUUID()).join('.');
  for (const hatKhach of ['', 'a', 'x'.repeat(55), 'x'.repeat(64), dai]) for (const hat of [crypto.randomBytes(32).toString('hex'), 'ngan', 'd'.repeat(100)]) {
    const so = soDan(hat, hatKhach);
    for (let i = 0; i < 40; i++) { const n = [2, 6, 37, 1000, 2 ** 47 + 1][i % 5]; assert.equal(so(i, n), soThu(hat, hatKhach, i, n), `${hatKhach.length}/${hat.length}/${i}`); } // 2^47 + 1: gan nua so lan roi vao phan du, k phai tang
  }
});

test('Casino Live nổ hũ: mức riêng cộng hũ vượt 99% thì cược đó không ăn hũ, người khác vẫn ăn đúng lượt của mình; biên lai ghi rõ', async t => {
  const { app, nguoi } = await mo(t, taoDev, { live: { mucBan: {}, nhip: { dat: 250, khoa: 10, xem: 60, dien: .05, gom: 10 } } }), KT = require('../dev/kmtile.js'), ds = [], b = app.casino.ban.longho, cho = ms => new Promise(r => setTimeout(r, ms));
  const cfg = JSON.parse(app.q('SELECT json FROM config').get().json); app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...cfg, tile: { longho: 85, 'hu:longho': { bat: true, n: 10, x: 1 } } }));
  for (const ten of ['hur_1', 'hur_2']) { const x = await nguoi(ten); assert.equal((await x.goi('POST', 'live/nap', { uid: x.id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(x.id).ver, so: 50000 })).status, 200); ds.push(x); }
  KT.tkMuc({ q: app.q }, ds[0].id, 'longho'); app.q("INSERT INTO nr_tile_tk VALUES(?, 'longho', 99)").run(ds[0].id);
  const tab = http.get({ host: '127.0.0.1', port: app.server.address().port, path: '/api/live/nghe?ban=longho', agent: false, headers: { cookie: ds[0].ck } }, s => { s.on('error', () => {}); s.resume(); }); tab.on('error', () => {}); t.after(() => tab.destroy());
  let rieng = 0, khac = 0, cuoi = 0;
  for (let i = 0; i < 120 && !(rieng && khac); i++) {
    for (let k = 0; k < 400 && !(b.pha === 'dat' && b.van !== cuoi && b.den - Date.now() > 100); k++) await cho(5); const v = cuoi = b.van;
    const r = await Promise.all(ds.map((x, k) => x.goi('POST', 'live/dat', { uid: x.id, ban: 'longho', van: v, ma: crypto.randomUUID(), cua: { d: 100 }, tile: k ? 85 : 99 }))); if (r.some(x => x.status !== 200)) continue;
    assert.deepEqual(r.map(x => x.json.khongHu), [1, undefined]);
    for (let k = 0; k < 400 && !app.q('SELECT 1 FROM lv_van WHERE van = ?').get(v); k++) await cho(5);
    const rut = JSON.parse(app.q('SELECT rut FROM cb_live WHERE van = ?').get(v).rut);
    for (const [k, x] of ds.entries()) {
      const d = app.q('SELECT * FROM lv_cuoc WHERE van = ? AND pid = ?').get(v, x.id), trung = rut.at(k - 2)[1] === 0, bl = (await x.goi('GET', `bienlai/mot?van=live:longho:${v}`)).json;
      assert.equal(d.hu, k && trung ? 100 : 0); assert.equal(d.huThu, rut.length - 1 + k); assert.equal(bl.congBang.khongHu, k ? undefined : true); if (trung) k ? khac++ : rieng++;
    }
  }
  assert.ok(rieng && khac); assert.deepEqual(app.casino.kiem(), []);
});
