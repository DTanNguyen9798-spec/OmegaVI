// Ban ve lai Rong Ho (dev/rongho.js): giu dung cac moc ma dev/choi.js, dev/banchung.js dang boc; chi DEV, goi LIVE khong co
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http');
const { load } = require('./load.js'), { create, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js');

const thuMuc = (t, ten) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), ten)); t.after(() => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })); return d; };
async function lay(t, tao, ...duong) {
  const app = tao({ dir: thuMuc(t, 'rh-') }); t.after(() => app.close());
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const g = `http://127.0.0.1:${app.server.address().port}`;
  return Promise.all(duong.map(async d => { const r = await fetch(g + d); return { st: r.status, chu: await r.text() }; }));
}

test('DEV nạp bản vẽ mới trước các lớp bọc; LIVE và gói đóng không có', async t => {
  const [trang, js, css] = await lay(t, taoDev, '/', '/dev/rongho.js', '/dev/rongho.css');
  const vt = s => trang.chu.indexOf(s);
  assert.ok(vt('/dev/rongho.js') > 0 && vt('/dev/rongho.js') < vt('/dev/choi.js') && vt('/dev/rongho.js') < vt('/dev/banchung.js'));
  assert.ok(vt('/dev/rongho.css') > 0);
  assert.deepEqual([js.st, css.st], [200, 200]);
  const [live, liveJs] = await lay(t, create, '/', '/dev/rongho.js');
  assert.doesNotMatch(live.chu, /rongho\.(js|css)/); assert.equal(liveJs.st, 404);
  const ra = path.join(thuMuc(t, 'rh-goi-'), 'live'), { ds } = dongGoi(ra);
  assert.deepEqual(ds.filter(f => /rongho/.test(f)), []);
});

test('bản vẽ mới giữ đủ cửa và nút, đúng tỉ lệ ghi trên cửa', () => {
  const g = load('g/ban.js');
  g.run(fs.readFileSync(path.join(__dirname, '..', 'dev', 'rongho-luat.js'), 'utf8'));
  g.run(fs.readFileSync(path.join(__dirname, '..', 'dev', 'rongho.js'), 'utf8'));
  g.run('bnBets.longho = { t: 20 }; PLAY.longho()'); // ca duong ve va gan nut chay khong loi
  let h = g.run('rhHtml({})');
  for (const k of ['t', 'h', 'd']) assert.equal(h.split(`data-bn="${k}"`).length, 2, k);
  for (const id of ['bnGo', 'bnClear', 'bnAgain', 'bnDouble', 'bnUndo']) assert.match(h, new RegExp(`id="${id}"`), id);
  assert.match(h, /class="bn-dock/); assert.match(h, /class="msg"/);
  assert.match(h, /class="bn-an"[^>]*>ăn 12:1</); assert.match(h, /data-chip="t"/);
  assert.doesNotMatch(h, /rh-thang/); assert.match(h, /data-bn="t_tdo"/);
  h = g.run('rhHtml({ res: { d: [13, 0], t: [2, 1], win: "d" }, shown: { t: 20 }, tra: 0 })');
  assert.match(h, /rh-k-d rh-thang/); assert.match(h, /rh-k-t rh-thua/);
  assert.match(g.run('rhHtml({ res: { d: [5, 0], t: [5, 1], win: "h" }, shown: { t: 20 }, tra: 10 })'), /rh-k-t rh-thua rh-hoan/);
});

const PHU = require('../dev/rongho-luat.js'), { LUAT } = require('../live.js');

// Liet ke het moi cap la co the chia tu giay 8 bo (52 loai la, moi loai 8 la; la Ho khong trung dung la vat ly cua Rong)
function moiCap(f) {
  const bai = []; for (let r = 2; r <= 14; r++) for (let s = 0; s < 4; s++) bai.push([r, s]);
  const bac = c => c[0] === 14 ? 1 : c[0];
  for (const d of bai) for (const t of bai) f({ d, t, win: bac(d) > bac(t) ? 'd' : bac(d) < bac(t) ? 't' : 'h' }, 8 * (d === t ? 7 : 8));
}

test('cửa phụ: liệt kê hết bài, mỗi cửa trả về đúng tỉ lệ đã ghi và không quá 96%', () => {
  const tong = {}; let n = 0;
  moiCap((q, so) => { n += so; for (const k of PHU.CUA) tong[k] = (tong[k] || 0) + so * PHU.tra({ [k]: 100 }, q) / 100; });
  assert.equal(n, 416 * 415);
  const GHI = { tai: '92.31', xiu: '92.31', chan: '92.31', le: '92.31', s0: '95.00', s1: '95.00', s2: '95.00', s3: '95.00', do: '95.00', den: '95.00', tdo: '92.53', tden: '92.53' };
  assert.equal(PHU.CUA.length, 24);
  for (const k of PHU.CUA) { assert.equal((tong[k] / n * 100).toFixed(2), GHI[k.slice(2)], k); assert.ok(tong[k] / n <= .96, k); }
  // La 7 thua ca Tai va Xiu; lam tron xuong
  assert.equal(PHU.tra({ d_tai: 100, d_xiu: 100 }, { d: [7, 0], t: [2, 0], win: 'd' }), 0);
  assert.equal(PHU.tra({ t_s2: 7, t_do: 7 }, { d: [7, 0], t: [2, 2], win: 'd' }), 26 + 13);
  assert.equal(PHU.tra({ d: 100, t: 5, h: 3 }, { d: [7, 0], t: [2, 0], win: 'd' }), 0, 'cua chinh khong tinh o day');
});

test('cửa Chẵn, Lẻ: từng lá của từng bên, lá 7 thua cả hai, hòa vẫn xét lá, trả x2 gồm chip đặt', () => {
  const CHAN = [2, 4, 6, 8, 10, 12], LE = [14, 3, 5, 9, 11, 13]; // 14 = A (tinh la 1)
  for (const ben of ['d', 't']) for (let r = 2; r <= 14; r++) {
    const khac = ben === 'd' ? 't' : 'd', q = { [ben]: [r, 1], [khac]: [7, 0], win: 'x' };
    assert.equal(PHU.tra({ [`${ben}_chan`]: 101 }, q), CHAN.includes(r) ? 202 : 0, `${ben} chan ${r}`);
    assert.equal(PHU.tra({ [`${ben}_le`]: 101 }, q), LE.includes(r) ? 202 : 0, `${ben} le ${r}`);
  }
  const hoa = { d: [4, 0], t: [4, 2], win: 'h' }; // Hoa: cua Chan, Le van an thua theo la
  assert.equal(PHU.tra({ d_chan: 100, d_le: 100, t_chan: 100, t_le: 100 }, hoa), 400);
  assert.equal(PHU.tra({ d_chan: 100, d_le: 100, t_chan: 100, t_le: 100 }, { d: [7, 0], t: [7, 2], win: 'h' }), 0);
  assert.equal(PHU.dat({ d: 5, d_chan: 10, t_le: 20 }), 30);
  assert.equal(PHU.ten('d_chan'), 'Rồng Chẵn'); assert.equal(PHU.ten('t_le'), 'Hổ Lẻ');
});

test('bàn chung DEV nhận cửa Chẵn Lẻ, trừ và trả đúng, sổ chip không lệch', async t => {
  const b = await ban(t, taoDev); let van = 0, chip = 100000;
  for (let i = 0; i < 3; i++) {
    const v = await b.cho('van', g => g.van > van); van = v.van;
    const cua = { d_chan: 100, d_le: 110, t_chan: 120, t_le: 130 }, r = await b.dat(v.van, cua); assert.equal(r.st, 200, JSON.stringify(r.j));
    const { kq } = await b.cho('mo', g => g.van === v.van), tra = PHU.tra(cua, kq);
    chip += tra - 460; assert.equal(b.chip(), chip);
    const d = b.app.q('SELECT * FROM lv_cuoc WHERE van = ?').get(v.van); assert.deepEqual([d.dat, d.tra, d.phu_dat, d.phu_tra], [460, tra, 460, tra]);
  }
  assert.deepEqual(b.app.casino.kiem(), []);
});

const MK = 'mat-khau-thu-1';
async function ban(t, tao, { dir = thuMuc(t, 'rh-ban-'), mucBan = {}, khach = null, ma: ma_ban = 'longho' } = {}) {
  const app = tao({ dir, limits: { register: 1000, login: 1000, loginIp: 1000 }, live: { nhip: { dat: 700, khoa: khach?.khoa ?? 30, xem: 40, dien: 0, gom: 5 }, mucBan, rnd: () => 0 } });
  let mo = true; const dong = async () => { if (mo) { mo = false; app.server.closeAllConnections(); await app.close(); } }; t.after(dong); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, g = `http://127.0.0.1:${port}`; let ck = '';
  const goi = async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }); ck = r.headers.getSetCookie().map(x => x.split(';')[0]).join('; ') || ck; return { st: r.status, j: await r.json().catch(() => null) }; };
  const r = await goi('POST', 'register', { name: 'lan_1', pass: MK, w: blank() }), uid = r.j.user.id;
  app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify({ ...blank(), chip: 100000 }), uid);
  await goi('POST', 'live/nap', { uid, ver: app.q('SELECT ver FROM players WHERE id = ?').get(uid).ver, so: 100000 });
  const tin = []; let so = 0;
  const nghe = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=' + ma_ban, agent: false, headers: { cookie: ck } }, res => {
    if (res.statusCode !== 200) tin.push(['http', res.statusCode]);
    let d = ''; res.setEncoding('utf8'); res.on('error', () => { });
    res.on('data', x => { d += x; for (let i; (i = d.indexOf('\n\n')) >= 0; d = d.slice(i + 2)) { const k = d.slice(0, i), ten = /^event:(.*)$/m.exec(k)?.[1]; if (ten) tin.push([ten.trim(), JSON.parse(/^data:(.*)$/m.exec(k)[1])]); } });
  });
  nghe.on('error', () => { }); t.after(() => nghe.destroy());
  const cho = async (ten, dk = () => true) => { for (let i = 0; i < 800; i++) { const x = tin.find(([n, o]) => n === ten && dk(o)); if (x) return x[1]; await new Promise(r => setTimeout(r, 10)); } throw new Error('khong thay ' + ten + ' ' + JSON.stringify(tin).slice(0, 600)); };
  return { app, goi, cho, uid, dong, dat: (van, cua, them) => goi('POST', 'live/dat', { ...them, uid, ban: ma_ban, van, cua, ma: `lenh-${van}-${++so}-000000` }), chip: () => app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(uid).chip };
}

test('bàn chung DEV nhận cửa phụ và trả đúng, ba cửa chính tính như cũ', async t => {
  const b = await ban(t, taoDev), v = await b.cho('van'), cua = { d: 100, h: 10, d_tai: 100, d_xiu: 100, t_do: 100, t_s0: 100, d_tden: 100 };
  const tong = Object.values(cua).reduce((a, x) => a + x);
  const r = await b.dat(v.van, cua); assert.equal(r.st, 200, JSON.stringify(r.j));
  const { kq } = await b.cho('mo', g => g.van === v.van);
  assert.equal(b.chip(), 100000 - tong + LUAT.longho.tra(cua, kq) + PHU.tra(cua, kq));
  assert.deepEqual(b.app.casino.kiem(), []);
});

test('bàn tối DEV: cam kết SHA-256 có trước khi đặt, sau ván biên lai mở hạt khớp cam kết; thanh cam kết nằm trong màn', async t => {
  const b = await ban(t, taoDev), v = await b.cho('van'), crypto = require('node:crypto');
  const ck = (await b.goi('GET', 'congbang/live?ban=longho')).j; assert.equal(ck.van, v.van); assert.match(ck.camKet, /^[0-9a-f]{64}$/);
  const r = await b.dat(v.van, { d: 100 }, { camKet: ck.camKet, hatKhach: 'may_toi' }); assert.equal(r.st, 200, JSON.stringify(r.j));
  await b.cho('mo', g => g.van === v.van);
  const { congBang: c } = (await b.goi('GET', `bienlai/mot?van=live:longho:${v.van}`)).j;
  assert.equal(c.camKet, ck.camKet); assert.equal(crypto.createHash('sha256').update(c.hat).digest('hex'), ck.camKet); assert.equal(c.thay, true);
  // .rh cao het #body: khong chua cho thi thanh cam ket (noi sau ban) nam ngoai man hinh
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'dev', 'rongho.css'), 'utf8'), /\.g-longho #body:has\(>\.cs-cam\)>\.rh\{height:calc\(100% - 38px\)\}/);
});

test('LIVE không nhận cửa phụ', async t => {
  const b = await ban(t, create), v = await b.cho('van');
  assert.equal((await b.dat(v.van, { d_tai: 100 })).st, 400);
  assert.equal(b.chip(), 100000);
  assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', 'dong-goi.js'), 'utf8'), /rongho/);
});

const DC = require('../doicua.js'), MB = require('../minhbach.js'), vm = require('node:vm'), crypto = require('node:crypto');

test('rủi ro thật: cửa phụ kèm cửa khác vẫn còn rủi ro, chỉ cặp đối nhau mới trừ cho nhau', () => {
  for (const ban of ['longho', 'longho-vip']) for (const cua of [{ d: 100000, d_tai: 100000 }, { d_tai: 100000, d_do: 100000 }, { d_tai: 100000, t_s0: 100000 }]) assert.ok(DC.ruiRo(ban, { ...cua }, 200000) > 50000, `${ban} ${Object.keys(cua)} ${DC.ruiRo(ban, { ...cua }, 200000)}`);
  assert.ok(DC.ruiRo('longho', { d_do: 100000, d_den: 100000 }, 200000) < 10000);
  assert.ok(DC.ruiRo('longho', { d: 100000, t: 100000 }, 200000) < 10000);
});

// Luong phu that cua trang /toi (dev/tinhlai-tho.js) trong mot hop vm
function tinhLai(bienLai) {
  const goc = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(goc, f), 'utf8'), { GOI } = require('../tinhlai.js'); let ra;
  const ctx = vm.createContext({ console, crypto: crypto.webcrypto, performance, structuredClone }); ctx.self = ctx;
  ctx.importScripts = (...ds) => ds.forEach(u => vm.runInContext(u.startsWith('/api/tinhlai?tep=') ? GOI[u.slice(17)] : doc(u), ctx, { filename: u }));
  ctx.postMessage = x => { ra = JSON.parse(JSON.stringify(x)); }; vm.runInContext(doc('dev/tinhlai-tho.js'), ctx, { filename: 'tinhlai-tho' });
  ctx.onmessage({ data: JSON.parse(JSON.stringify(bienLai)) }); return ra;
}

test('cửa phụ với mức trả riêng và nổ hũ: hũ chỉ tính trên cửa chính, biên lai tính lại khớp, số đo tỉ lệ trả bỏ cửa phụ', async t => {
  const b = await ban(t, taoDev), { app } = b, cua = { d: 100, t_tdo: 200, d_s0: 300 };
  const cfg = JSON.parse(app.q('SELECT json FROM config').get().json); app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...cfg, tile: { longho: 85, 'hu:longho': { bat: true, n: 10, x: 1 } } }));
  require('../dev/kmtile.js').tkMuc({ q: app.q }, b.uid, 'longho'); app.q("INSERT INTO nr_tile_tk VALUES(?, 'longho', 86)").run(b.uid); // muc tra RIENG cua nguoi nay: 86 (ban: 85)
  let truoc = 0, hu = 0, soVan = 0;
  for (let i = 0; i < 80 && (!hu || soVan < 3); i++) {
    const v = await b.cho('van', g => g.van > truoc && g.hu); truoc = v.van;
    const r = await b.dat(v.van, cua, { tile: 86 }); if (r.st !== 200) continue;
    await b.cho('mo', g => g.van === v.van); soVan++;
    const d = app.q('SELECT * FROM lv_cuoc WHERE van = ?').get(v.van), kq = JSON.parse(app.q('SELECT kq FROM lv_van WHERE van = ?').get(v.van).kq);
    assert.ok(d.hu === 0 || d.hu === 100, `hu ${d.hu}`); hu += d.hu;
    assert.deepEqual([d.phu_dat, d.phu_tra], [500, PHU.tra(cua, kq)]);
    assert.equal(d.tra - d.hu - d.phu_tra, require('../live.js').traTheo('longho', 86, cua, kq), 'cua chinh theo muc rieng 86, cua phu muc co dinh'); assert.equal(d.tile, 86);
    if (soVan <= 3 || d.hu) { const bl = (await b.goi('GET', `bienlai/mot?van=live:longho:${v.van}`)).j, x = tinhLai(bl); assert.equal(x.tt, 'khop', JSON.stringify(x.lech)); }
  }
  assert.ok(hu > 0, 'chua van nao no hu');
  const do_ = MB.doVan(app.q, { longho: 1 }, {}), o = do_['longho:86']; assert.equal(o.d, 100 * soVan, 'so do chi tinh chip cua chinh');
  assert.deepEqual(app.casino.kiem(), []);
});

test('cửa phụ: khóa cược thì không nhận, vượt trần mỗi ván thì không nhận, mở lại máy thì hoàn đủ chip', async t => {
  const dir = thuMuc(t, 'rh-lai-'), o = { dir, mucBan: { longho: [100, 1000] }, khach: { khoa: 1500 } }, b = await ban(t, taoDev, o), v = await b.cho('van');
  assert.equal((await b.dat(v.van, { d: 400, d_tai: 400 })).st, 200);
  assert.equal((await b.dat(v.van, { t_do: 300 })).st, 400, '800 + 300 vuot tran 1000'); assert.equal(b.chip(), 99200);
  await b.cho('khoa', g => g.van === v.van);
  assert.equal((await b.dat(v.van, { t_do: 100 })).st, 409); assert.equal(b.chip(), 99200);
  await b.dong();
  const lai = taoDev({ dir }); t.after(() => lai.close());
  assert.equal(lai.q('SELECT chip FROM lv_vi WHERE pid = ?').get(b.uid).chip, 100000);
  assert.deepEqual({ ...lai.q('SELECT hoan, tra, dat FROM lv_cuoc').get() }, { hoan: 1, tra: 800, dat: 800 });
});

const { setAdmin } = require('../server.js');
// Hai nguoi khong quen ngoi ban chung: ghi thang 30 van vao so roi xem trang "Nhieu tai khoan" co neu khong
async function soiCap(t, ban, cuaA, cuaB) {
  const app = taoDev({ dir: thuMuc(t, 'rh-dtk-'), limits: { register: 1e5 } }); t.after(() => app.close()); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const g = `http://127.0.0.1:${app.server.address().port}`, khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }); ck = r.headers.getSetCookie().map(x => x.split(';')[0]).join('; ') || ck; return { st: r.status, j: await r.json().catch(() => null) }; }; };
  const ids = []; for (const name of ['la_mot', 'la_hai']) ids.push((await khach()('POST', 'register', { name, pass: MK })).j.user.id);
  const ghi = app.db.prepare('INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra, hoan) VALUES(?, ?, ?, ?, ?, 0, 0)'), dau = Date.now() - 86400000;
  for (let i = 0; i < 30; i++) [cuaA, cuaB].forEach((f, k) => { const cua = f(i); ghi.run(dau + i * 25000, ban, ids[k], JSON.stringify(cua), Object.values(cua).reduce((a, x) => a + x)); });
  await setAdmin(app, 'chu_nha', MK); const q = khach(); assert.equal((await q('POST', 'admin/login', { name: 'chu_nha', pass: MK })).st, 200);
  const r = await q('GET', 'admin/datk'); assert.equal(r.st, 200, JSON.stringify(r.j));
  return r.j.vu.filter(v => v.lyDo.some(l => l.startsWith('Đặt hai cửa đối nhau')));
}

test('dò nhiều tài khoản: đặt cửa phụ ngẫu nhiên không bị nêu, cố ý đánh đối vẫn bị nêu', async t => {
  const CAP = [['d', 't'], ['d_tai', 'd_xiu'], ['d_do', 'd_den'], ['d_chan', 'd_le'], ['t_tai', 't_xiu'], ['t_do', 't_den'], ['t_chan', 't_le']];
  // Moi van moi nguoi chon ngau nhien mot ben cua ca 5 cap (xau nhat: gan nhu van nao cung co mot cap nguoc). Day so co dinh
  const ngau = seed => () => Object.fromEntries(CAP.map(c => [c[crypto.createHash('sha256').update(`${seed}:${seed = seed * 31 % 99991}:${c[0]}`).digest()[0] & 1], 100]));
  const ben = k => () => Object.fromEntries(CAP.map(c => [c[k], 100]));
  for (const ban of ['longho', 'longho-vip']) {
    assert.deepEqual(await soiCap(t, ban, ngau(7), ngau(1234)), [], `${ban} ngau nhien`);
    assert.equal((await soiCap(t, ban, ben(0), ben(1)))[0]?.muc, 'cao', `${ban} danh doi`);
  }
  assert.equal((await soiCap(t, 'longho', () => ({ d: 100 }), () => ({ t: 100 }))).length, 1, 'ba cua chinh: nhu truoc');
  assert.equal((await soiCap(t, 'longho', () => ({ d_tai: 100 }), () => ({ d_xiu: 100 }))).length, 1, 'chi mot cap cua phu');
});

test('Long Hổ Đại Chiến: trò riêng, chia như Rồng Hổ, Hòa x12,8 dưới 96%', () => {
  const L = LUAT.longhoni, tong = { d: 0, t: 0, h: 0 }; let n = 0;
  moiCap((q, so) => { n += so; for (const k in tong) tong[k] += so * L.tra({ [k]: 100 }, q) / 100; });
  assert.deepEqual(Object.fromEntries(Object.entries(tong).map(([k, v]) => [k, (v / n * 100).toFixed(2)])), { d: '96.27', t: '96.27', h: '95.61' });
  assert.equal(L.tra({ d: 101, t: 100, h: 100 }, { win: 'h' }), 1280 + 50 + 50);
  assert.deepEqual([L.rut, L.ma, L.dien], [LUAT.longho.rut, LUAT.longho.ma, LUAT.longho.dien]);
});

test('Long Hổ Đại Chiến: bàn chung trả đúng, sổ chip và sổ trò không lệch, quản trị đóng được, LIVE không có', async t => {
  const b = await ban(t, taoDev, { ma: 'longhoni' }), v = await b.cho('van'), cua = { d: 1000, t: 1000, h: 1000, d_xiu: 1000, t_tai: 1000, d_s3: 1000, t_s0: 1000, d_den: 1000, t_do: 1000 };
  const dat = 9000, r = await b.dat(v.van, cua); assert.equal(r.st, 200, JSON.stringify(r.j));
  const { kq } = await b.cho('mo', g => g.van === v.van), tra = LUAT.longhoni.tra(cua, kq) + PHU.tra(cua, kq);
  assert.equal(b.chip(), 100000 - dat + tra);
  assert.deepEqual(b.app.casino.kiem(), []);
  assert.deepEqual({ ...b.app.q('SELECT ban, dat, tra, phu_dat, phu_tra FROM lv_cuoc').get() }, { ban: 'longhoni', dat, tra, phu_dat: 6000, phu_tra: PHU.tra(cua, kq) });
  assert.deepEqual({ ...b.app.q('SELECT tro, dat, tra, van FROM tro_nguoi WHERE pid = ?').get(b.uid) }, { tro: 'longhoni', dat, tra, van: 1 });
  await setAdmin(b.app, 'chu_nha', MK); let ck = ''; const g = `http://127.0.0.1:${b.app.server.address().port}`;
  const qt = async (p, body) => { const x = await fetch(`${g}/api/${p}`, { method: 'POST', headers: { cookie: ck, origin: g, 'content-type': 'application/json' }, body: JSON.stringify(body) }); ck = x.headers.getSetCookie().map(c => c.split(';')[0]).join('; ') || ck; return { st: x.status, j: await x.json() }; };
  assert.equal((await qt('admin/login', { name: 'chu_nha', pass: MK })).st, 200);
  const dong = await qt('admin/game', { id: 'longhoni', off: true, reason: 'kiem thu dong ban' }); assert.equal(dong.st, 200, JSON.stringify(dong.j));
  await b.cho('nghi', x => x.tam);
  const live = await ban(t, create);
  assert.equal((await live.goi('POST', 'live/dat', { uid: live.uid, ban: 'longhoni', van: 1, cua: { d: 1000 }, ma: 'lenh-live-000001' })).st, 404);
});

test('Long Hổ Đại Chiến: đủ cửa trên bàn, trang DEV nạp tệp, dò hai cửa đối và rủi ro theo luật Rồng Hổ', async t => {
  const g = load('g/ban.js');
  for (const f of ['rongho-luat.js', 'rongho.js']) g.run(fs.readFileSync(path.join(__dirname, '..', 'dev', f), 'utf8'));
  g.run('window.bcTro = {}');
  g.run(fs.readFileSync(path.join(__dirname, '..', 'dev', 'longhoni.js'), 'utf8'));
  const h = g.run('lhHtml()'), cua = ['d', 't', 'h', ...['d', 't'].flatMap(b => ['tai', 'xiu', 's0', 's1', 's2', 's3', 'do', 'den'].map(l => `${b}_${l}`))];
  for (const k of cua) assert.equal(h.split(`data-bn="${k}"`).length, 2, k);
  for (const id of ['bnGo', 'bnClear', 'bnAgain', 'bnDouble', 'rhTu']) assert.match(h, new RegExp(`id="${id}"`), id);
  assert.match(h, /ăn 11,8:1/);
  assert.equal(g.run("window.bcTro.longhoni.thang({ d: [13, 3], t: [4, 1], win: 'd' })('d_tai')"), true);
  assert.ok(DC.ruiRo('longhoni', { d: 100000, t: 100000 }, 200000) < 10000);
  assert.ok((await soiCap(t, 'longhoni', () => ({ d: 5000 }), () => ({ t: 5000 }))).length, 'dat hai cua doi nhau phai bi neu');
  const [trang, js, css, ...anh] = await lay(t, taoDev, '/', '/dev/longhoni.js', '/dev/longhoni.css', '/dev/rongho/chia.webp', '/dev/rongho/chia_mat.webp', '/dev/rongho/chia2.webp');
  assert.ok(trang.chu.indexOf('/dev/longhoni.js') > trang.chu.indexOf('/dev/cuocao.js') && trang.chu.indexOf('/dev/longhoni.js') < trang.chu.indexOf('/dev/banchung.js'));
  assert.deepEqual([js, css, ...anh].map(x => x.st), [200, 200, 200, 200, 200]);
  const [, liveJs] = await lay(t, create, '/', '/dev/longhoni.js'); assert.equal(liveJs.st, 404);
});

test('Long Hổ Đại Chiến: cửa không có trên bàn bị từ chối; biên lai tính lại khớp', async t => {
  const b = await ban(t, taoDev, { ma: 'longhoni' }), v = await b.cho('van');
  for (const k of ['d_chan', 't_le', 'd_tdo', 't_tden']) assert.equal((await b.dat(v.van, { [k]: 1000 })).st, 400, k);
  assert.equal(b.chip(), 100000);
  assert.equal((await b.dat(v.van, { h: 1000, d: 1000, d_tai: 1000 })).st, 200);
  await b.cho('mo', g => g.van === v.van);
  const bl = await b.goi('GET', `bienlai/mot?van=live:longhoni:${v.van}`); assert.equal(bl.st, 200);
  const x = tinhLai(bl.j); assert.deepEqual([x.tt, x.lech], ['khop', []]);
});

test('Long Hổ Đại Chiến: khuyến mãi giảm tỉ lệ áp cả bàn này; cầu dao và dò thắng bất thường thấy trò', t => {
  const app = taoDev({ dir: thuMuc(t, 'lh-km-') }); t.after(() => app.close()); const q = app.q, KM = require('../dev/kmtile.js'), { traTheo } = require('../live.js');
  for (const id of [1, 2, 3]) q("INSERT INTO players(id, name, key, salt, hash, w, created, seen, loai) VALUES(?, ?, ?, ?, ?, '{}', 0, 0, 'nguoi')").run(id, 'a' + id, 'a' + id, Buffer.alloc(16), Buffer.alloc(32));
  q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(1, 1, 1, 1000, 1000, 10000, 0, 'dang', 1)").run();
  const cfg = { ...JSON.parse(q('SELECT json FROM config').get().json), kmTile: { bat: true, diem: 10 } }; q('UPDATE config SET json = ?').run(JSON.stringify(cfg));
  assert.equal(KM.mucNguoi(app, cfg, 1, 'longhoni'), 85.5);
  assert.equal(KM.mucNguoi(app, cfg, 2, 'longhoni'), undefined);
  // muc 85,5%: Hoa x11,44, Rong x1,67 (tron ngau nhien phan le), thap hon mac dinh x12,8 va x2
  const h = traTheo('longhoni', 85.5, { h: 100000 }, { win: 'h' }), d = traTheo('longhoni', 85.5, { d: 100000 }, { win: 'd' });
  assert.ok(h > 1.13e6 && h < 1.16e6, String(h)); assert.ok(d > 175000 && d < 179000, String(d));
  assert.equal(traTheo('longhoni', undefined, { h: 1000 }, { win: 'h' }), 12800);
});

test('Long Hổ Đại Chiến: cầu dao và dò thắng bất thường thấy trò khi trả quá cao', async t => {
  const app = taoDev({ dir: thuMuc(t, 'lh-cd-') }); t.after(() => app.close()); const q = app.q;
  q("INSERT INTO players(id, name, key, salt, hash, w, created, seen, loai) VALUES(1, 'a1', 'a1', ?, ?, '{}', 0, 0, 'nguoi')").run(Buffer.alloc(16), Buffer.alloc(32));
  q("WITH RECURSIVE s(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM s WHERE i < 29999) INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra, hoan) SELECT ? + i * 1000, 'longhoni', 1, '{\"d\":1000}', 1000, CASE WHEN i % 4 THEN 2000 ELSE 0 END, 0 FROM s").run(Date.now() - 9 * 864e5);
  const run = require('../maychoi.js').nap(), kq = require('../minhbach.js').tinh(q, run, { banThem: require('../naprut.js').BAN }), bao = [];
  const cd = require('../dev/caudao.js').gan({ store: app, them: [{ soDo: async () => kq }], bao: (...x) => bao.push(x) }); await cd.soi(); cd.dong();
  assert.deepEqual(bao.map(x => x[0]), ['tra_lech:longhoni']);
  assert.ok(require('../datk.js').soiHet(app.db, run).thang.some(x => x.id === 1 && x.dau.some(d => d.tro === 'longhoni')));
});

test('Long Hổ Đại Chiến: quản trị không đổi được tỉ lệ hay hũ, báo rõ là cố định', async t => {
  const b = await ban(t, taoDev, { ma: 'longhoni' }); await setAdmin(b.app, 'chu_nha', MK); let ck = ''; const g = `http://127.0.0.1:${b.app.server.address().port}`;
  const qt = async (m, p, body) => { const x = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, origin: g, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); ck = x.headers.getSetCookie().map(c => c.split(';')[0]).join('; ') || ck; return { st: x.status, j: await x.json() }; };
  assert.equal((await qt('POST', 'admin/login', { name: 'chu_nha', pass: MK })).st, 200);
  for (const [p, doi] of [['tile', { longhoni: 90 }], ['them', { 'hu:longhoni': { bat: true, n: 1000, x: 3 } }]]) {
    const r = await qt('POST', 'admin/qt/' + p, { doi, reason: 'kiem thu doi', key: require('node:crypto').randomUUID() });
    assert.equal(r.st, 400); assert.match(r.j.error, /cố định/, p);
  }
  const ti = await qt('GET', 'admin/qt/tile'), them = await qt('GET', 'admin/qt/them');
  assert.equal(ti.j.bang.longhoni, undefined); assert.match(ti.j.khong.longhoni, /cố định/); assert.equal(them.j.hu.longhoni, undefined);
});

test('Long Hổ Đại Chiến: người đang khuyến mãi đặt ở mức 85,5%, cược ghi đúng mức, biên lai tính lại khớp', async t => {
  const b = await ban(t, taoDev, { ma: 'longhoni' }), q = b.app.q;
  q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(1, ?, 1, 1000, 1000, 10000, 0, 'dang', 1)").run(b.uid);
  q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(q('SELECT json FROM config').get().json), kmTile: { bat: true, diem: 10 } }));
  const v = await b.cho('van'), cua = { d: 1000, t: 1000, h: 1000 };
  assert.equal((await b.dat(v.van, cua)).st, 400, 'khong ghi muc thi tu choi');
  assert.equal((await b.dat(v.van, cua, { tile: 85.5 })).st, 200);
  await b.cho('mo', g => g.van === v.van);
  assert.equal(q('SELECT tile FROM lv_cuoc').get().tile, 85.5);
  const x = tinhLai((await b.goi('GET', `bienlai/mot?van=live:longhoni:${v.van}`)).j); assert.deepEqual([x.tt, x.lech], ['khop', []]);
  assert.deepEqual(b.app.casino.kiem(), []);
});
