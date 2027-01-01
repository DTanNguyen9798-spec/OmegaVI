// Khuyen mai giam ti le tra o cac tro khong co mot muc mac dinh: nhieu cua, bai doi khang, ban ca, Casino Live (dev/kmtile.js GOC). Chi DEV
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), KT = require('../dev/kmtile.js'), { nap } = require('../maychoi.js'), { bam, soThu } = require('../congbang.js'), { LUAT } = require('../choi.js'), LIVE = require('../live.js');
// xathan, bosslon: sandbox moi (nap()) khong co vung cua hai tro nay, nen kiem o test/kmtile-xathan.test.js va test/bosslon-sua-review.test.js; phai khop CA trong dev/kmtile.js
const CA = ['luoi', 'mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc', 'khongchien', 'thietgiap', 'xathan', 'bosslon'], BAI = ['tienlen', 'demla', 'phom', 'lieng', 'xidach', 'maubinh'];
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
    for (let d = .5; d <= 10; d += .5) {
      cua(id, KT.luoi(thap - d, id)).forEach((v, i) => assert.ok(v <= goc[i] + .05, `${id} giam ${d}: cua ${i} ${goc[i]} -> ${v}`));
      cua(id, KT.luoi(cao + d, id)).forEach((v, i) => assert.ok(v >= goc[i] - .05, `${id} tang ${d}: cua ${i} ${goc[i]} -> ${v}`));
    }
  }
});

test('tien tra cua bai doi khang theo muc ghi trong van; khong co muc thi nhu cu', () => {
  const L = nap(), r = s => L(s);
  assert.equal(r('tlPrize(100)'), 380); assert.equal(r('tlPrize(100, 93)'), 372);
  assert.equal(r('pmPrize(100)'), 380); assert.equal(r('pmPrize(100, 93)'), 372);
  r('var dl = { win: 0, white: true, gia: 10, bet: 260, hands: [[], [], [], []] }');
  assert.equal(r('TL_DEMLA.tra(dl)'), 260 + 390 - 19); assert.equal(r('TL_DEMLA.tra({ ...dl, tile: 90 })'), 260 + 390 - 39);
  assert.equal(r('mbTra(1000, 3)'), 2100); 
  // Mau Binh: he so hien ra (lam tron hai so le) nhan muc dat dung bang chip nhan; khong co muc rieng thi nhu cu
  for (let m = 85; m <= 99; m += .5) for (const n of [1, 2, 3]) for (const muc of [10, 1000, 12340]) {
    const he = Math.round(+r(`mbSo(${n}, ${m})`).replace(',', '.') * 100); assert.equal(r(`mbTra(${muc}, ${n}, ${m})`), Math.floor(muc * he / 100), `${m} ${n} ${muc}`);
  }
  assert.equal(r('mbTra(1000, 3, 92)'), 1990); assert.equal(r('mbSo(3, 92)'), '1,99');
  for (const muc of [10, 15, 1234567]) for (const n of [0, 1, 2, 3]) assert.equal(r(`mbTra(${muc}, ${n})`), Math.floor(muc * [0, 60, 120, 210][n] / 100)); assert.equal(r('mbSo(3)'), '2,1');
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

// Man choi gia: $('body') giu innerHTML va doc lai duoc cac dong .rule, .km-chu, .hu-chu... nhu trinh duyet
function manGia() {
  const L = nap();
  L(`var theP = (cls, chu) => ({ className: cls, textContent: chu, innerHTML: chu, after(x) { than.ds.splice(than.ds.indexOf(this) + 1, 0, x); } });
    var than = { ds: [], html: '', set innerHTML(h) { this.html = h; this.ds = [...h.matchAll(/<p class="(rule[^"]*)"[^>]*>([^]*?)<\\/p>/g)].map(m => theP(m[1], m[2])); }, get innerHTML() { return this.html; },
      append(x) { this.ds.push(x); }, querySelectorAll(s) { return s === '.rule' ? [...this.ds] : s === '.rule:not(.hu-chu)' ? this.ds.filter(x => !x.className.includes('hu-chu')) : []; }, querySelector(s) { return this.ds.find(x => x.className.split(' ').includes(s.slice(1))) ?? null; } };
    Object.defineProperty($('body'), 'innerHTML', { set(h) { than.innerHTML = h; }, get: () => than.html });
    for (const id in LU_VUNG) PLAY[id] = () => { than.innerHTML = '<p class="rule">Luật</p>'; }; // man ca can trinh duyet that
    var napXong, leave = () => {}, applyCfg = c => { CFG = c; }; addEventListener = (t, f) => { napXong = f; }; document.createElement = () => theP('', ''); $('dlg').open = false;`);
  L(fs.readFileSync(path.join(__dirname, '../g/tile.js'), 'utf8').replace('const TILE = (() =>', 'var TILE_MOI = (() =>').replaceAll("$('body')", 'than'));
  L('for (const id in TILE.TRO) TILE_MOI.TRO[id] ??= TILE.TRO[id]; napXong()'); // tro nap sau g/tile.js
  const dat = (cfg, live = {}) => L(`$('dlg').open = false; applyCfg(${JSON.stringify({ off: [], ...cfg })}); TILE.ap({ ...CFG.tile, ...CFG.kmTile?.tile }); w.live = ${JSON.stringify(live)}`);
  return { L, dat, dong: cls => L(`than.ds.filter(x => x.className.includes('${cls}')).map(x => x.textContent).join(' | ')`), html: () => L('than.html') };
}
const mot = (id, e, chung = 95) => ({ tile: { [id]: e }, chung: { [id]: chung }, giam: { [id]: chung - e }, rieng: [] });

test('Tien Len, Dem La, Sam Loc, Phom: ve lai (doi muc cuoc) van con dong muc rieng, dong muc chung va dong hu, moi dong mot lan', () => {
  const m = manGia(), hu = { n: 1000, x: 1, bat: true };
  for (const [id, ve] of [['tienlen', "tlRender('')"], ['demla', "tlRender('')"], ['samloc', "tlRender('')"], ['phom', 'pmDraw()']]) {
    m.dat({ tile: { 'hu:phom': hu }, kmTile: mot(id, 93) });
    m.L(`PLAY.${id}()`); const dau = m.dong('km-chu'); assert.match(dau, id === 'demla' ? /Mức phế của bạn ở trò này: 7%/ : /của bạn ở trò này: .*93%/, id);
    for (let i = 0; i < 2; i++) { m.L(ve); assert.equal(m.dong('km-chu'), dau, `${id}: ve lai lan ${i + 1}`); }
    if (id === 'phom') assert.match(m.dong('hu-chu'), /^Nổ hũ: [^|]+$/);
  }
  m.dat({ tile: { samloc: 93 } }); m.L("PLAY.samloc(); tlRender('')"); assert.match(m.dong('tile-chu'), /^Tỉ lệ trả về lý thuyết của trò này: khoảng 93%[^|]+$/);
});

test('cau luat ghi phe, phan nhan theo muc cua van dang do, roi muc hien tai, roi 95%', () => {
  const m = manGia(), luat = { tienlen: v => `trừ ${v}% phế`, demla: v => `trừ ${v}% phế`, phom: v => `trừ ${v}% phế` };
  for (const id of ['tienlen', 'demla', 'phom']) {
    for (const [cfg, phe] of [[{}, '5'], [{ kmTile: mot(id, 92.5) }, '7,5']]) { m.dat(cfg); m.L(`PLAY.${id}()`); assert.ok(m.html().includes(luat[id](phe)), `${id} ${phe}`); }
  }
  m.dat({ kmTile: mot('lieng', 92.5) }); m.L('PLAY.lieng()'); assert.match(m.html(), /Người thắng nhận 92,5% cả gà/); m.dat({}); m.L('PLAY.lieng()'); assert.match(m.html(), /Người thắng nhận 95% cả gà/);
  // Van dang do: mo o 90 thi 90 du nay la 93; mo o mac dinh (khong ghi muc) thi 95
  for (const [id, cfg] of [['lieng', mot('lieng', 93)], ['tienlen', mot('tienlen', 93)]]) for (const [tile, ra] of [[90, 90], [undefined, 95], ['xong', 93]]) {
    m.dat({ kmTile: cfg }, { [id]: { done: tile === 'xong', ...(tile > 0 && { tile }) } }); assert.equal(m.L(`TILE.mucBai('${id}')`), ra, `${id} ${tile}`);
  }
});

test('Dem La: ghi muc phe tren chip thang, khong goi la ti le tra that; bang quan tri cung vay', () => {
  const m = manGia(); m.dat({ kmTile: mot('demla', 93) }); m.L('PLAY.demla()');
  assert.equal(m.dong('km-chu'), 'Mức phế của bạn ở trò này: 7% trên chip thắng, mức chung của trò là 5% (tăng 2 điểm vì bạn đang nhận khuyến mãi nạp). Chỉ áp cho tài khoản của bạn.');
  m.dat({}, { demla: { may: 1, van: 'v', tile: 93 } }); assert.equal(m.L("TILE_MOI.mucBai('demla')"), 93);
  const x = KT.kmBang({}, 2).bang.find(b => b.tro === 'demla');
  assert.deepEqual(chuQuanTri(x), ['Phế 5% trên chip thắng', 'Phế 7% trên chip thắng', 'phế tăng 2 điểm']);
});
// Chu cua mot dong bang khuyen mai trong admin-qt.js
const chuQuanTri = x => {
  const s = fs.readFileSync(path.join(__dirname, '../admin-qt.js'), 'utf8'), lay = t => new RegExp(`const ${t} = .+;`).exec(s)[0];
  return new Function('x', `const num = n => (n || 0).toLocaleString('vi-VN'); ${['kmDoi', 'kmMuc', 'kmGiam'].map(lay).join('\n')} return [kmMuc(x, x.chung, x.khoang), kmMuc(x, x.moi, x.khoangMoi), kmGiam(x)];`)(x);
};

test('hu cua Xi Dach, Phom tinh tren muc rieng: chu hu va tran 99%', () => {
  const m = manGia(), hu = { n: 1000, x: 10, bat: true }; // them 1 diem
  const xem = (id, e) => { m.dat({ tile: { [`hu:${id}`]: hu }, ...(e && { kmTile: mot(id, e, id === 'phom' ? 95 : 96) }) }); m.L(`PLAY.${id}()`); return m.dong('hu-chu'); };
  assert.match(xem('phom'), /ước tính khoảng 96%\.$/); assert.match(xem('phom', 90), /ước tính khoảng 91%\.$/);
  assert.match(xem('xidach'), /ước tính khoảng 97,3%\.$/); assert.match(xem('xidach', 90), /ước tính khoảng 91,28%\.$/);
  assert.match(xem('phom', 98), /khoảng 99%/); assert.equal(xem('phom', 98.5), '', 'vuot 99% thi khong rut hu'); assert.equal(xem('xidach', 99), '');
});

test('tro nhieu cua chua co muc chung: noi ro thap hon ca khoang vi khuyen mai; bang quan tri hien khoang', async t => {
  const { nguoi, cfg } = await mo(t); cfg({ kmTile: { bat: true, diem: 2 } });
  const a = await nguoi('nc_a', true), k = await a.kmTile(), m = manGia(), NHIEU = ['xocdia', 'thabi', 'longho', 'sicbo', 'keno', 'duathu'], bang = KT.kmBang({}, 2).bang;
  assert.deepEqual(Object.keys(k.khoang).sort(), [...NHIEU, 'longhoni'].sort()); assert.deepEqual(k.khoang.longhoni, KT.GOC.longhoni); // longhoni (chi DEV): khong co trong bang quan tri va PLAY cua may chu
  assert.equal(k.giam.samloc, 2.24, 'Sam Loc: so voi muc that 95,24');
  assert.ok(Math.abs(95.24 - nap()('TILE.TRO.samloc.cua().at(-1)[1]') * 100) < .01);
  for (const id of NHIEU) {
    assert.deepEqual([k.khoang[id], k.vi[id]], [KT.GOC[id], 1], id); m.dat({ kmTile: k }); m.L(`PLAY.${id}()`);
    const so = v => String(v).replace('.', ','), [lo, hi] = KT.GOC[id];
    assert.equal(m.dong('km-chu'), `Tỉ lệ trả thật của bạn ở trò này: khoảng ${so(k.tile[id])}%. Thấp hơn mức chung (từ ${so(lo)}% đến ${so(hi)}% tùy cửa) vì bạn đang nhận khuyến mãi nạp. Chỉ áp cho tài khoản của bạn.`);
    const x = bang.find(b => b.tro === id); assert.deepEqual(chuQuanTri(x), [`${so(lo)}% đến ${so(hi)}% tùy cửa`, `${so(k.tile[id])}%`, `giảm ${so(lo - k.tile[id])} đến ${so(hi - k.tile[id])} điểm tùy cửa`]);
  }
  assert.match(m.L("TILE_MOI.luatLive('xocdia', 'Luật.')"), /khoảng 91,5%\. Thấp hơn mức chung \(từ 93,5% đến 95% tùy cửa\) vì bạn đang nhận khuyến mãi nạp\./);
  cfg({ kmTile: { bat: true, diem: -2 } }); const c = await a.kmTile(); assert.equal(c.vi.xocdia, -1); m.dat({ kmTile: c }); m.L('PLAY.xocdia()'); assert.match(m.dong('km-chu'), /khoảng 97%\. Cao hơn mức chung/);
  assert.equal(chuQuanTri(KT.kmBang({}, -2).bang.find(b => b.tro === 'xocdia'))[2], 'tăng 2 đến 3,5 điểm tùy cửa');
  cfg({ tile: { xocdia: 95 }, kmTile: { bat: true, diem: 2 } }); const d = await a.kmTile(); assert.deepEqual([d.khoang.xocdia, d.giam.xocdia, d.chung.xocdia], [undefined, 2, 95]);
});

test('ban ca co loai chinh rieng: moi loai giam tu chinh muc cua no, ke ca khi muc chung da o san; chu ghi khoang theo loai', async t => {
  const { nguoi, cfg } = await mo(t), L = nap(), [c1, c2] = JSON.parse(L("JSON.stringify(luLoai('luoi').slice(0, 2).map(f => ({ id: f.id, m: f.m })))"));
  const a = await nguoi('cr_a', true), k1 = `ca:luoi:${c1.id}`, k2 = `ca:luoi:${c2.id}`, muc = (c, v) => v * c.m / 1e4, dat = (c, p) => Math.round(p * 1e4 / c.m), m = manGia();
  const v1 = dat(c1, 97), v2 = dat(c2, 87);
  for (const chung of [undefined, 85, 92]) {
    const tile = { [k1]: v1, [k2]: v2, ...(chung && { luoi: chung }) }; cfg({ tile, kmTile: { bat: true, diem: 5 } }); const k = await a.kmTile(), saiSo = c => c.m / 1e4;
    assert.ok(Math.abs(muc(c1, k.tile[k1]) - (muc(c1, v1) - 5)) <= saiSo(c1), `${chung}: ${k.tile[k1]}`); assert.ok(Math.abs(muc(c2, k.tile[k2]) - 85) <= saiSo(c2)); assert.ok(muc(c2, k.tile[k2]) >= 85);
    assert.equal(k.tile.luoi, chung === 85 ? undefined : (chung ?? 95.5) - 5 < 85 ? 85 : (chung ?? 95.5) - 5); assert.equal(k.giam.luoi, undefined);
    m.dat({ tile, kmTile: k }); m.L('PLAY.luoi()'); const s = m.dong('km-chu'), so = v => String(v).replace('.', ',');
    assert.equal(s, `Tỉ lệ trả thật của bạn ở trò này: từ ${so(k.toi.luoi[0])} đến ${so(k.toi.luoi[1])}% tùy loài. Thấp hơn mức chung (từ ${so(k.khoang.luoi[0])}% đến ${so(k.khoang.luoi[1])}% tùy loài) vì bạn đang nhận khuyến mãi nạp. Chỉ áp cho tài khoản của bạn.`);
    // Khoang ghi ra dung bang ti le bat dang ap
    const that = JSON.parse(m.L("JSON.stringify((() => { const a = luLoai('luoi').map(f => f.m * luChet(f) / 1e4); return [Math.min(...a), Math.max(...a)]; })())")); that.forEach((v, i) => assert.ok(Math.abs(v - k.toi.luoi[i]) < .01, `${v} ${k.toi.luoi[i]}`));
    const x = KT.kmBang({ tile }, 5).bang.find(b => b.tro === 'luoi'); assert.ok(x.giam); assert.match(chuQuanTri(x).join(' | '), /tùy loài \| .+ tùy loài \| giảm .+ điểm tùy loài/);
    // May chu nhan vien dan theo dung cac muc do
    const ti = JSON.parse(L(`TILE.ap(${JSON.stringify({ ...tile, ...k.tile })}, 'luoi'); { const x = JSON.stringify(luLoai().map(luChet)); TILE.ap({}, 'luoi'); x; }`));
    const r = await a.choi('luoi', { viec: 'ban', dan: [[L('luSanhDs()[0].muc[0]'), c1.id, 0]], hu: null, ti }); assert.equal(r.status, 200, r.json?.error); await a.choi('luoi', { viec: 'keo', roi: 1 });
  }
  cfg({ tile: { [k1]: v1 }, kmTile: { bat: false, diem: 5 } }); assert.equal(await a.kmTile(), undefined);
});

test('cham san 85: hu van con du lam tron he so ra 84,9; vuot 99% thi van tat', () => {
  const { mucHu } = require('../choi.js'), L = nap(), h = { n: 1000, x: 1, bat: true };
  for (const id of ['keno', 'thabi', 'sicbo', 'duathu', 'roulette', 'phom', 'xidach']) assert.deepEqual(mucHu(id, { tile: { [`hu:${id}`]: h } }, 85), { n: 1000, x: 1 }, id);
  assert.equal(mucHu('keno', { tile: { 'hu:keno': h } }, 99), null);
  assert.equal(L("TILE.kiem({ keno: 85, 'hu:keno': { n: 1000, x: 1, bat: true } })"), ''); assert.match(L("TILE.kiem({ keno: 99, 'hu:keno': { n: 1000, x: 1, bat: true } })"), /phải nằm trong/);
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

test('câu luật Mậu Binh và bắn cá theo mức riêng của người chơi', () => {
  const L = nap(), r = s => L(s);
  assert.match(r('mbDo()'), /khoảng 93%, xếp giỏi nhất khoảng 97% tổng đặt/);
  assert.match(r('mbDo(92)'), /khoảng 88%, xếp giỏi nhất khoảng 92% tổng đặt/);
  assert.match(r('mbDo(92.5)'), /khoảng 89%, xếp giỏi nhất khoảng 92,5% tổng đặt/);
  r("CFG = {}; luVg = 'luoi'");
  assert.equal(r('luMucRieng()'), false);
  r("CFG = { kmTile: { tile: { mientay: 90 } } }"); assert.equal(r('luMucRieng()'), false);
  for (const k of ['luoi', 'ca:luoi:x']) { r(`CFG = { kmTile: { tile: { '${k}': 90 } } }`); assert.equal(r('luMucRieng()'), true, k); }
});
