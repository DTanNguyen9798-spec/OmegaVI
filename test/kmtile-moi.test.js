// Khuyen mai giam ti le tra o cac tro khong co mot muc mac dinh: nhieu cua, bai doi khang, ban ca, Casino Live (dev/kmtile.js GOC). Chi DEV
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), KT = require('../dev/kmtile.js'), { nap } = require('../maychoi.js'), { bam, soThu } = require('../congbang.js'), { LUAT } = require('../choi.js'), LIVE = require('../live.js');
const CA = ['luoi', 'mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc'], BAI = ['tienlen', 'demla', 'phom', 'lieng', 'xidach', 'maubinh'];
const CO_BANG = Object.keys(KT.GOC).filter(t => !CA.includes(t) && !BAI.includes(t));

test('goc khop bang tra that: giam diem thi khong cua nao duoc tra cao hon truoc, tang thi khong cua nao thap di', () => {
  const L = nap();
  const cua = (id, p) => JSON.parse(L(`JSON.stringify(TILE.thu(${JSON.stringify(p === undefined ? {} : { [id]: p })}, () => TILE.TRO.${id}.cua().map(c => c[1] * 100)))`));
  for (const id of CO_BANG) {
    const goc = cua(id), [thap, cao] = KT.GOC[id];
    if (id === 'samloc') { // muc la ti le cua nguoi gioi nhat (dong cuoi)
      assert.ok(cua(id, KT.luoi(thap - 2, id)).every((v, i) => v < goc[i])); continue;
    }
    if (id !== 'thuyen') assert.ok(Math.abs(Math.min(...goc) - thap) <= .7 && Math.abs(Math.max(...goc) - cao) <= .7, `${id}: ${Math.min(...goc)}..${Math.max(...goc)}`);
    for (const d of [.5, 2, 5]) {
      cua(id, KT.luoi(thap - d, id)).forEach((v, i) => assert.ok(v <= goc[i] + .35, `${id} giam ${d}: cua ${i} ${goc[i]} -> ${v}`));
      cua(id, KT.luoi(cao + d, id)).forEach((v, i) => assert.ok(v >= goc[i] - .35, `${id} tang ${d}: cua ${i} ${goc[i]} -> ${v}`));
    }
  }
});

test('tien tra cua bai doi khang theo muc ghi trong van; khong co muc thi nhu cu', () => {
  const L = nap(), r = s => L(s);
  assert.equal(r('tlPrize(100)'), 380); assert.equal(r('tlPrize(100, 93)'), 372);
  assert.equal(r('pmPrize(100)'), 380); assert.equal(r('pmPrize(100, 93)'), 372);
  r('var dl = { win: 0, white: true, gia: 10, bet: 260, hands: [[], [], [], []] }');
  assert.equal(r('TL_DEMLA.tra(dl)'), 260 + 390 - 19); assert.equal(r('TL_DEMLA.tra({ ...dl, tile: 90 })'), 260 + 390 - 39);
  assert.equal(r('mbTra(1000, 3)'), 2100); assert.equal(r('mbTra(1000, 3, 92)'), Math.floor(1000 * 210 * 92 / 97 / 100));
  assert.equal(r('xdHeMuc(0, undefined)'), 1.9); assert.equal(r('xdHeMuc(0, 91)'), 1.8);
  const lg = tile => r(`(g => { g.theoTay = { 1: false, 2: false, 3: false }; return lgDi(g, 'theo'); })({ muc: 100, bet: 100, capMay: [], me: [[14, 0], [14, 1], [14, 2]], tay: [[[2, 0], [3, 1], [5, 2]], [[2, 1], [3, 2], [5, 3]], [[2, 2], [3, 3], [5, 0]]]${tile ? `, tile: ${tile}` : ''} })`);
  assert.equal(lg(), Math.floor(500 * 19 / 20)); assert.equal(lg(93), 465);
});

async function mo(t, them = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmmoi-')), app = taoDev({ dir, limits: { register: 1000 }, ...them });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`, tabs = [];
  t.after(async () => { tabs.forEach(r => r.destroy()); await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d || 'null'), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  const nguoi = async (name, km) => {
    const r = await goi('POST', 'register', { name, pass: 'mat-khau-thu-1' }), id = r.json.user.id, o = { id, ck: r.ck };
    app.q("UPDATE players SET w = json_set(w, '$.chip', 1000000) WHERE id = ?").run(id);
    o.goi = (method, p, body) => goi(method, p, body, r.ck);
    o.choi = (tro, cuoc) => goi('POST', 'choi', { uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, ma: crypto.randomUUID(), tro, cuoc }, r.ck);
    o.kmTile = async () => (await o.goi('GET', 'state')).json.cfg.kmTile;
    if (km) {
      const ct = Number(app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, ?)").run(Date.now()).lastInsertRowid);
      app.q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1000, 0, 'dang', ?)").run(crypto.randomInt(1e9), id, ct, Date.now());
    }
    return o;
  };
  const cfg = x => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), ...x }));
  const ngoi = (ai, ban) => new Promise((ok, no) => { const r = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=' + ban, agent: false, headers: { cookie: ai.ck } }, s => { s.on('data', () => ok()); s.on('error', () => {}); }); r.on('error', no); tabs.push(r); });
  return { app, nguoi, cfg, ngoi };
}

test('nguoi dang nhan khuyen mai thay muc rieng o moi tro; nguoi khac khong co gi; baccarat chi khi quan tri dat muc', async t => {
  const { nguoi, cfg } = await mo(t); cfg({ kmTile: { bat: true, diem: 2 } });
  const a = await nguoi('moi_a', true), b = await nguoi('moi_b'), k = await a.kmTile();
  for (const [id, [thap]] of Object.entries(KT.GOC)) assert.equal(k.tile[id], KT.luoi(thap - 2, id), id);
  assert.equal(k.tile.baccarat, undefined); assert.equal(k.chung.xocdia, null); assert.equal(k.giam.xocdia, undefined); assert.equal(k.giam.tienlen, 2);
  assert.equal(await b.kmTile(), undefined);
  cfg({ tile: { baccarat: 96 } }); assert.equal((await a.kmTile()).tile.baccarat, 94);
});

test('may chu giu van: cuoc o muc rieng duoc nhan va ghi vao van, muc chung bi tu choi', async t => {
  const { app, nguoi, cfg } = await mo(t); cfg({ kmTile: { bat: true, diem: 3 } });
  const a = await nguoi('giu_a', true), tile = (await a.kmTile()).tile;
  const cuoc = { xocdia: { cua: { chan: 100 } }, duathu: { cua: { bao: 100 } }, thabi: { muc: 100, lv: 'em' }, longho: { cua: { d: 100 } }, sicbo: { cua: { tai: 100 } }, keno: { muc: 100, so: [1, 2] } };
  for (const [tro, c] of Object.entries(cuoc)) {
    let r = await a.choi(tro, { ...c, tile: null, hu: null }); assert.deepEqual([r.status, r.json.doiMuc], [400, true], tro);
    r = await a.choi(tro, { ...c, tile: tile[tro], hu: null }); assert.equal(r.status, 200, `${tro}: ${r.json?.error}`);
  }
  for (const tro of [...BAI.filter(x => x !== 'demla'), 'samloc', 'thuyen']) {
    const r = await a.choi(tro, { viec: 'mo', muc: 10, ...(tro === 'thuyen' && { lv: 'em' }), tile: tile[tro], hu: null }); assert.equal(r.status, 200, `${tro}: ${r.json?.error}`);
    const v = r.json.live ?? r.json.kq.live; assert.equal(v.tile, tile[tro], tro);
  }
  // Dem La giu truoc 26 la, vuot muc cuoc toi da cua nguoi dang khuyen mai: thu bang tai khoan co muc rieng trong bang (khong co khuyen mai)
  const c = await nguoi('giu_c'); KT.tkMuc({ q: app.q }, c.id, 'demla'); app.q("INSERT INTO nr_tile_tk VALUES(?, 'demla', 92)").run(c.id);
  { const r = await c.choi('demla', { viec: 'mo', muc: 10, tile: 92, hu: null }); assert.equal(r.status, 200, r.json?.error); assert.equal((r.json.live ?? r.json.kq.live).tile, 92); }
  assert.ok(app.q(`SELECT COUNT(*) n FROM choi_van WHERE pid = ? AND instr(cb, '"rieng":true') > 0`).get(a.id).n >= 6);
});

test('ban ca: me cua nguoi dang nhan khuyen mai rut theo ti le rieng, ca con ca quan tri chinh rieng', async t => {
  const { nguoi, cfg } = await mo(t), L = nap(), ca = L('luLoai()[0]');
  const v = Math.round(.93e6 / ca.m); cfg({ kmTile: { bat: true, diem: 5 }, tile: { [`ca:luoi:${ca.id}`]: v } });
  const a = await nguoi('ca_a', true), k = await a.kmTile();
  assert.equal(k.tile.luoi, 90.5); const moi = k.tile[`ca:luoi:${ca.id}`]; assert.ok(moi < v && moi * ca.m >= 850000);
  const ti = tile => JSON.parse(L(`TILE.ap(${JSON.stringify(tile)}, 'luoi'); { const x = JSON.stringify(luLoai().map(luChet)); TILE.ap({}, 'luoi'); x; }`));
  const muc = L('luSanhDs()[0].muc[0]'), dan = { viec: 'ban', dan: [[muc, ca.id, 0]], hu: null };
  let r = await a.choi('luoi', { ...dan, ti: ti({ [`ca:luoi:${ca.id}`]: v }) }); assert.deepEqual([r.status, r.json.doiMuc], [400, true]);
  r = await a.choi('luoi', { ...dan, ti: ti({ luoi: 90.5, [`ca:luoi:${ca.id}`]: moi }) }); assert.equal(r.status, 200, r.json?.error);
});

test('Casino Live: cuoc cua nguoi dang nhan khuyen mai tra theo muc rieng, bien lai tinh lai duoc; nguoi khac theo muc chung', async t => {
  const { app, nguoi, cfg, ngoi } = await mo(t, { live: { mucBan: {}, nhip: { dat: 1500, khoa: 40, xem: 60, dien: .01, gom: 10 } } });
  cfg({ kmTile: { bat: true, diem: 6 } });
  const a = await nguoi('lv_a', true), b = await nguoi('lv_b');
  const doi = async loc => { for (let i = 0; i < 500; i++) { const x = await loc(); if (x) return x; await new Promise(r => setTimeout(r, 20)); } assert.fail('doi qua lau'); };
  for (const ai of [a, b]) { const r = await ai.goi('POST', 'live/nap', { uid: ai.id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(ai.id).ver, so: 100000 }); assert.equal(r.status, 200, r.json.error); }
  await ngoi(a, 'xocdia');
  const sanh = app.casino.ban.xocdia, cua = { chan: 40, le: 40 }; // mot trong hai cua chac chan an
  await doi(() => sanh.pha === 'dat' && sanh.den - Date.now() > 800);
  const van = sanh.van, dat = (ai, tile) => ai.goi('POST', 'live/dat', { uid: ai.id, ban: 'xocdia', van, cua, ma: crypto.randomUUID(), tile });
  let r = await dat(a, null); assert.deepEqual([r.status, r.json.doiMuc], [400, true]);
  r = await dat(a, 87.5); assert.equal(r.status, 200, r.json.error);
  r = await dat(b, null); assert.equal(r.status, 200, r.json.error);
  const x = await doi(async () => { const y = (await a.goi('GET', `bienlai/mot?van=live:xocdia:${van}`)).json; return y.congBang?.hat && y; });
  const y = (await b.goi('GET', `bienlai/mot?van=live:xocdia:${van}`)).json;
  assert.equal(x.congBang.ap.tile, 87.5); assert.equal(x.congBang.ap.rieng, true); assert.equal(y.congBang.ap.tile, null);
  assert.equal(y.tra, 76, 'muc chung x1,9'); assert.equal(x.tra, 70, 'muc rieng 87,5%: x1,75');
  assert.equal(x.khop, true); assert.equal(bam(x.congBang.hat), x.congBang.camKet);
  assert.deepEqual(app.casino.kiem(), []);
  // Cuoc theo muc rieng khong do chung voi muc cong bo (minhbach.js)
  assert.equal(app.q('SELECT COUNT(*) n FROM lv_cuoc WHERE van = ? AND tile IS NOT NULL').get(van).n, 1);
});

test('chu duoi luat cua bai doi khang va tro nhieu cua ghi muc that cua nguoi do', () => {
  const L = nap();
  L("var ghi = [], luatP = { innerHTML: '', after: x => ghi.push(x) }, than = { querySelectorAll: s => s.startsWith('.rule') ? [luatP] : [], querySelector: s => ghi.find(x => x.className.includes(s.slice(1))) ?? null }; document.createElement = () => ({});");
  L("var leave = () => {}, applyCfg = c => { CFG = c; }"); L(fs.readFileSync(path.join(__dirname, '../g/tile.js'), 'utf8').replace('const TILE = (() =>', 'var TILE_MOI = (() =>').replaceAll("$('body')", 'than'));
  const chu = (id, km) => { L(`ghi = []; $('dlg').open = false; applyCfg(${JSON.stringify({ off: [], kmTile: km })}); w.live = {}; PLAY.${id}()`); return L("ghi.map(x => x.textContent).join(' | ')"); };
  assert.match(chu('tienlen', { tile: { tienlen: 93 }, chung: { tienlen: 95 }, giam: { tienlen: 2 }, rieng: [] }), /trả thật của bạn ở trò này: khoảng 93%, tỉ lệ chung của trò là 95% \(giảm 2 điểm/);
  assert.equal(L('TILE_MOI.nay.tienlen'), 93);
  assert.match(chu('xocdia', { tile: { xocdia: 91.5 }, chung: { xocdia: null }, giam: {}, rieng: [] }), /trả thật của bạn ở trò này: khoảng 91,5%\. Chỉ áp cho tài khoản của bạn\./);
});

test('đếm lá: phế chỉ cắt trên chip thắng nên ghi mức phế, không ghi tỉ lệ trả', () => {
  const L = nap();
  L("var ghi = [], li = { innerHTML: 'Người về nhất nhận số chip thu được, trừ 5% phế (làm tròn xuống).' }, luatP = { innerHTML: '', after: x => ghi.push(x) }, than = { querySelectorAll: s => s === 'li' ? [li] : s.startsWith('.rule') ? [luatP] : [], querySelector: s => ghi.find(x => x.className.includes(s.slice(1))) ?? null }; document.createElement = () => ({});");
  L("var leave = () => {}, applyCfg = c => { CFG = c; }, dclDs = []; addEventListener = (t, f) => dclDs.push(f);"); L(fs.readFileSync(path.join(__dirname, '../g/tile.js'), 'utf8').replace('const TILE = (() =>', 'var TILE_MOI = (() =>').replaceAll("$('body')", 'than'));
  L("TILE_MOI.KHONG.demla = 'x'; dclDs.forEach(f => f())"); // nhu trinh duyet: g/demla.js nap sau g/tile.js
  const chu = (km, live = '{}') => { L(`ghi = []; $('dlg').open = false; applyCfg(${JSON.stringify({ off: [], kmTile: km })}); w.live = ${live}; PLAY.demla()`); return L("ghi.map(x => x.textContent).join(' | ')"); };
  const km = { tile: { demla: 85 }, chung: { demla: 95 }, giam: { demla: 10 }, rieng: [] };
  const s = chu(km);
  assert.equal(s, 'Mức phế của bạn ở trò này: 15% trên chip thắng, mức chung của trò là 5% (tăng 10 điểm vì bạn đang nhận khuyến mãi nạp). Chỉ áp cho tài khoản của bạn.');
  assert.match(L('li.innerHTML'), /trừ 15% phế/);
  // Van do mo luc chua co khuyen mai giu phe cu; khuyen mai het giua van thi van sau theo muc chung
  const van = tile => JSON.stringify({ demla: { may: 1, van: 'v', tile, done: false, hands: [[], [], [], []], passed: [], turn: 0, bet: 260, gia: 10, last: null, log: [] } });
  L("var tlRender0 = tlRender; tlRender = () => {}; tlRun = () => {};");
  assert.equal(chu(km, van(95)), 'Ván đang dở giữ mức phế lúc mở ván: 5% trên chip thắng. Ván sau theo mức phế của bạn. Mức phế của bạn ở trò này: 15% trên chip thắng, mức chung của trò là 5% (tăng 10 điểm vì bạn đang nhận khuyến mãi nạp). Chỉ áp cho tài khoản của bạn.');
  assert.equal(chu(undefined, van(85)), 'Ván đang dở giữ mức phế lúc mở ván: 15% trên chip thắng. Ván sau theo mức phế chung của trò: 5% trên chip thắng.');
});

test('đếm lá trên trang quản trị: hàng ghi phế trên chip thắng, trò khác ghi tỉ lệ trả như cũ', () => {
  const s = fs.readFileSync(path.join(__dirname, '../admin-qt.js'), 'utf8');
  const ma = s.slice(s.indexOf('const kmDoi ='), s.indexOf('const kmHtml ='));
  const html = new Function('num', 'esc', 'gameName', 'table', ma + 'return kmBangHtml;')(n => String(n).replace('.', ','), x => x, x => x, (dau, hang) => hang.join(''))(KT.kmBang({}, 2));
  const hang = id => html.split('<tr>').find(x => x.includes(`<b>${id}</b>`));
  assert.match(hang('demla'), /Phế 5% trên chip thắng<\/td><td>Phế 7% trên chip thắng<\/td><td>phế tăng 2 điểm/);
  assert.match(hang('tienlen'), /<td>95%<\/td><td>93%<\/td><td>giảm 2 điểm/);
});
