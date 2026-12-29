// Quan tri xem nguoi choi dang o dau va quan sat cong khai phong Casino Live (chi DEV, dev/quansat.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http'), vm = require('node:vm');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { TRANG, G, MAYCHU } = require('../tep-live.js');
const ROOT = path.join(__dirname, '..'), MK = 'mat-khau-thu-1', LY = 'thử quan sát';
const donTam = d => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) { if (!['EPERM', 'EBUSY', 'ENOTEMPTY'].includes(e.code)) throw e; } };

async function mo(t, tao = taoDev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qs-'));
  const app = tao({ dir, limits: { register: 1000, login: 1000, loginIp: 1000, loginName: 1000 }, live: { nhip: { dat: 600, khoa: 30, xem: 40, dien: 0, gom: 5 }, rnd: () => 0 } });
  t.after(async () => { await app.close(); donTam(dir); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const port = app.server.address().port, g = `http://127.0.0.1:${port}`;
  const khach = () => { let ck = ''; const f = async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }), s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { st: r.status, j: await r.json().catch(() => null) }; }; f.ck = () => ck; return f; };
  const quan = async (ten, vai = 'chu') => { if (!app.q('SELECT 1 FROM admins WHERE key = ?').get(ten)) await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const c = khach(), r = await c('POST', 'admin/login', { name: ten, pass: MK }); assert.equal(r.st, 200, JSON.stringify(r.j)); return c; };
  // Mo mot duong SSE: gom cac goi, cho(ten, dk) doi goi khop; loi HTTP thi tra ve { st, j }
  const sse = (ck, p) => new Promise(ok => {
    const tin = [], doi = new Set();
    const r = http.get({ host: '127.0.0.1', port, path: '/api/' + p, agent: false, headers: { cookie: ck } }, res => {
      let d = ''; res.setEncoding('utf8'); res.on('error', () => {});
      if (res.statusCode !== 200) { res.on('data', x => d += x); return res.on('end', () => ok({ st: res.statusCode, j: JSON.parse(d) })); }
      const het = new Promise(x => res.on('end', x));
      res.on('data', x => { d += x; for (let i; (i = d.indexOf('\n\n')) >= 0;) { const k = d.slice(0, i), ten = /^event:(.*)$/m.exec(k)?.[1], du = /^data:(.*)$/m.exec(k)?.[1]; d = d.slice(i + 2); if (ten) tin.push([ten, JSON.parse(du)]); } doi.forEach(f => f()); });
      ok({ st: 200, tin, het, dong: () => r.destroy(), cho: (ten, dk = () => true) => new Promise((duoc, hong) => { const h = setTimeout(() => hong(new Error('cho qua lau: ' + ten)), 8000); const xem = () => { const x = tin.find(([t, o]) => t === ten && dk(o)); if (x) { clearTimeout(h); doi.delete(xem); duoc(x[1]); } }; doi.add(xem); xem(); }) });
    });
    r.on('error', () => {}); t.after(() => r.destroy());
  });
  const nguoi = async (ten, chip = 1e5) => {
    const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK, w: blank() }); assert.equal(r.st, 200, JSON.stringify(r.j)); const uid = r.j.user.id;
    app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify({ ...blank(), chip }), uid);
    const n = await c('POST', 'live/nap', { uid, ver: app.q('SELECT ver FROM players WHERE id = ?').get(uid).ver, so: chip }); assert.equal(n.st, 200, JSON.stringify(n.j));
    return { uid, c, bao: (tro, tab = 'tab-0001') => c('POST', 'dev/hiendien', { tab, tro }), dat: (ban, van, cua) => c('POST', 'live/dat', { uid, ban, van, cua, ma: `lenh-${uid}-${van}` }), ngoi: ban => sse(c.ck(), 'live/nghe?ban=' + ban) };
  };
  const nk = () => app.q("SELECT admin, detail FROM audit WHERE action = 'Quan sát phòng (DEV)' ORDER BY id").all();
  return { app, khach, quan, nguoi, sse, nk };
}

test('hiện đúng trò và phòng của người đang online; không online thì báo không', async t => {
  const m = await mo(t), chu = await m.quan('sep'), a = await m.nguoi('Lan_A');
  const xem = async () => (await chu('GET', `admin/quansat?id=${a.uid}`)).j;
  assert.deepEqual(await xem(), { online: false, tro: [], phong: [] });
  assert.equal((await a.bao('tienlen')).st, 200);
  assert.deepEqual(await xem(), { online: true, tro: ['tienlen'], phong: [] });
  await a.bao('', 'tab-0001'); await a.bao('khong-co-tro-nay', 'tab-0002');
  assert.deepEqual(await xem(), { online: true, tro: [], phong: [] });
  const tab = await a.ngoi('sicbo'); await tab.cho('chup');
  assert.deepEqual((await xem()).phong, [{ ban: 'sicbo', n: 1 }]);
  // Khóa tài khoản: phiên bị xóa, không còn coi là đang mở trò
  await a.bao('tienlen'); await chu('POST', 'admin/player/lock', { id: a.uid, locked: true, reason: LY });
  assert.deepEqual((await xem()).tro, []);
  assert.equal((await m.khach()('POST', 'dev/hiendien', { tab: 'tab-0001', tro: 'tienlen' })).st, 401);
  assert.equal((await chu('GET', 'admin/quansat?id=999999')).st, 404);
});

test('quyền: mặc định chỉ Chủ; vai được Chủ giao mới xem được; mất quyền thì đường đang mở bị cắt', async t => {
  const m = await mo(t), chu = await m.quan('sep'), a = await m.nguoi('Lan_A'), tab = await a.ngoi('sicbo'); await tab.cho('van');
  const duong = [`admin/quansat?id=${a.uid}`, `admin/quansat/nghe?id=${a.uid}&ban=sicbo`];
  for (const vai of ['quanly', 'ketoan', 'hotro']) { const c = await m.quan('nv_' + vai, vai); for (const p of duong) assert.equal((await m.sse(c.ck(), p)).st, 403, vai + p); }
  for (const p of duong) { assert.equal((await m.sse('', p)).st, 401); assert.equal((await m.sse(a.c.ck(), p)).st, 401, 'phiên người chơi không dùng được'); }
  assert.equal(m.nk().length, 0);
  const v = await chu('POST', 'admin/pt/vaitro', { ten: 'Trực phòng', quyen: ['nguoi.xem', 'quansat.xem'], reason: LY }); assert.equal(v.st, 200, JSON.stringify(v.j));
  const truc = await m.quan('truc1', v.j.ma), qs = await m.sse(truc.ck(), duong[1]); assert.equal(qs.st, 200); await qs.cho('chup');
  m.app.q("UPDATE admins SET vai = 'hotro' WHERE key = 'truc1'").run();
  await qs.cho('het'); await qs.het;
  assert.equal(m.app.casino.ban.sicbo.xem.size, 0);
});

test('mỗi lần vào phòng ghi một dòng nhật ký; chỉ vào được phòng người đó đang ngồi', async t => {
  const m = await mo(t), chu = await m.quan('sep'), a = await m.nguoi('Lan_A'), b = await m.nguoi('Binh_B');
  const p = ban => `admin/quansat/nghe?id=${a.uid}&ban=${ban}`;
  assert.equal((await m.sse(chu.ck(), p('sicbo'))).st, 409);
  const tab = await a.ngoi('sicbo'); await tab.cho('chup'); await (await b.ngoi('roulette')).cho('chup');
  for (const ban of ['roulette', 'constructor', '']) assert.equal((await m.sse(chu.ck(), p(ban))).st, 409, ban);
  assert.equal(m.nk().length, 0);
  const q1 = await m.sse(chu.ck(), p('sicbo')); await q1.cho('chup'); q1.dong();
  await (await m.sse(chu.ck(), p('sicbo'))).cho('chup');
  assert.equal(m.nk().length, 2); assert.equal(m.nk()[0].admin, 'sep'); assert.match(m.nk()[0].detail, /^Lan_A \(#\d+\), bàn .+/);
  // Vai khác đọc nhật ký không thấy việc này
  const ql = await m.quan('ql1', 'quanly'), l = (await ql('GET', 'admin/audit')).j.list;
  assert.ok(!l.some(x => x.action === 'Quan sát phòng (DEV)' && /Lan_A/.test(x.detail)));
});

test('người quan sát thấy đúng phần công khai, người trong phòng thấy nhãn, không đặt cược hay làm gì được', async t => {
  const m = await mo(t), chu = await m.quan('sep'), a = await m.nguoi('Lan_A'), tab = await a.ngoi('sicbo');
  const qs = await m.sse(chu.ck(), `admin/quansat/nghe?id=${a.uid}&ban=sicbo`);
  assert.deepEqual(await tab.cho('quansat'), { n: 1 });
  const van = await tab.cho('van');
  assert.equal((await a.dat('sicbo', van.van, { tai: 1000 })).st, 200);
  const khoa = await qs.cho('khoa'); const truocMo = qs.tin.map(x => x);
  await qs.cho('mo', o => o.van === van.van);
  // Không có gói riêng, ví, hạt, cam kết; trước khi mở không có kết quả
  assert.ok(!qs.tin.some(([t]) => t === 'toi'));
  assert.doesNotMatch(JSON.stringify(qs.tin), /"(chip|treo|hat|muoi|camKet|uid)":/);
  for (const [ten, o] of truocMo.slice(0, truocMo.findIndex(([t, o]) => t === 'khoa' && o.van === khoa.van) + 1)) { assert.ok(!o.kq, ten); assert.ok(!o.ra?.length, ten); }
  // Gói công khai giống hệt người trong phòng nhận
  for (const ten of ['khoa', 'mo']) assert.deepEqual(await qs.cho(ten, o => o.van === van.van), await tab.cho(ten, o => o.van === van.van));
  // Không ngồi ghế, không tính người, và mọi lệnh bàn bằng phiên quản trị đều bị từ chối
  assert.equal(m.app.casino.ban.sicbo.ngoi.size, 1);
  for (const [p, b] of [['live/dat', { uid: a.uid, ban: 'sicbo', van: van.van, cua: { tai: 1000 }, ma: 'quan-tri-dat-1' }], ['live/xoa', { uid: a.uid, ban: 'sicbo', van: van.van }], ['live/nap', { uid: a.uid, ver: 1, so: 1 }], ['live/rut', { uid: a.uid, ver: 1 }]]) assert.equal((await chu('POST', p, b)).st, 401, p);
  for (const p of ['admin/quansat', 'admin/quansat/nghe', 'admin/quansat/dat']) assert.equal((await chu('POST', p, {})).st, 404, p);
  assert.deepEqual(Object.keys(m.app.routes).filter(k => k.includes('quansat')), ['GET /api/admin/quansat', 'GET /api/admin/quansat/nghe']);
  // Người vào sau cũng thấy nhãn; quan sát xong thì nhãn tắt
  const b = await m.nguoi('Binh_B'), tabB = await b.ngoi('sicbo');
  assert.deepEqual(await tabB.cho('quansat'), { n: 1 });
  qs.dong();
  await tab.cho('quansat', o => o.n === 0);
});

test('người quan sát không làm bàn chạy: người chơi rời hết thì bàn nghỉ', async t => {
  const m = await mo(t), chu = await m.quan('sep'), a = await m.nguoi('Lan_A'), tab = await a.ngoi('sicbo'); await tab.cho('van');
  const qs = await m.sse(chu.ck(), `admin/quansat/nghe?id=${a.uid}&ban=sicbo`); await qs.cho('chup');
  tab.dong();
  await qs.cho('nghi');
  assert.equal(m.app.casino.ban.sicbo.ngoi.size, 0);
});

test('người được xem rời bàn thì đóng đường xem sau khoảng chờ; rớt mạng rồi vào lại thì vẫn xem', async t => {
  const { CHO } = require('../dev/quansat.js'), cu = CHO.vang; CHO.vang = 600; t.after(() => { CHO.vang = cu; });
  const m = await mo(t), chu = await m.quan('sep'), a = await m.nguoi('Lan_A');
  let tab = await a.ngoi('sicbo'); await tab.cho('chup');
  const qs = await m.sse(chu.ck(), `admin/quansat/nghe?id=${a.uid}&ban=sicbo`); await qs.cho('chup');
  tab.dong(); await new Promise(r => setTimeout(r, 250));
  tab = await a.ngoi('sicbo'); await tab.cho('chup'); await new Promise(r => setTimeout(r, 1200));
  assert.ok(!qs.tin.some(([ten]) => ten === 'het'), 'vào lại kịp thì không bị đóng');
  tab.dong();
  assert.deepEqual(await qs.cho('het'), { roi: 1 }); await qs.het;
  assert.equal(m.app.casino.ban.sicbo.xem.size, 0);
});

test('bàn VIP (banvip-web.js): hiện nhãn khi quản trị đang xem, gói chup xóa nhãn', async () => {
  assert.match(fs.readFileSync(path.join(ROOT, 'banvip.html'), 'utf8'), /id="qsNhan"[^>]*hidden[^>]*>👁 Quản trị đang xem</);
  const sk = {}, o = new Map(), the = () => ({ textContent: '', innerHTML: '', hidden: false, dataset: {}, classList: { toggle() {} }, toggleAttribute() {}, querySelector: () => ({}) });
  const $ = id => { if (id === 'ban' && !o.has('trang')) return null; if (!o.has(id)) o.set(id, the()); return o.get(id); };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'banvip-web.js'), 'utf8'), { $, api: async () => ({ vip: { ban: true } }), fmt: String, bao() {}, loiTrang: e => { throw e; }, crypto: require('node:crypto').webcrypto, AbortSignal, setInterval() {}, setTimeout, clearTimeout,
    fetch: async () => ({ json: async () => ({}) }), document: { querySelectorAll: () => [] }, localStorage: { getItem: () => null }, EventSource: class { addEventListener(ten, f) { sk[ten] = d => f({ data: JSON.stringify(d) }); } close() {} } });
  await new Promise(r => setTimeout(r, 10));
  $('qsNhan').hidden = true;
  sk.quansat({ n: 1 }); assert.equal($('qsNhan').hidden, false);
  sk.chup({ pha: 'nghi', van: 0, con: 0, kq: null, cau: [] }); assert.equal($('qsNhan').hidden, true);
  sk.quansat({ n: 2 }); sk.quansat({ n: 0 }); assert.equal($('qsNhan').hidden, true);
});

test('LIVE không có: không đường, không tệp, không mã trong gói đóng', async t => {
  const m = await mo(t, create);
  assert.ok(!Object.keys(m.app.routes).some(k => k.includes('quansat') || k.includes('hiendien')));
  for (const f of [...TRANG, ...G.map(x => 'g/' + x), ...MAYCHU]) assert.ok(!/quansat|hiendien/.test(f), f);
  const src = fs.readFileSync(path.join(ROOT, 'dong-goi.js'), 'utf8'), boDev = vm.runInNewContext(`(${/function boDev[^]*?\n}/.exec(src)?.[0]})`);
  for (const f of ['live.js', 'g/live.js']) assert.doesNotMatch(boDev(f, fs.readFileSync(path.join(ROOT, f), 'utf8')), /quansat|hdQuanSat|b\.xem|function xem\(/, f);
});
