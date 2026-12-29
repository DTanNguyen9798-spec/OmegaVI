// Ban chung (chi DEV): ghe may, ket qua sap san cua quan tri, muc Casino Live chi con cong ngoai; goi LIVE khong co gi trong so do
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js'), { LUAT } = require('../live.js');
const MK = 'mat-khau-thu-1', LY = 'thử máy', cho = ms => new Promise(r => setTimeout(r, ms));

async function mo(t, tao = taoDev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bc-'));
  const app = tao({ dir, limits: { register: 1000, login: 1000, loginIp: 1000, loginName: 1000 }, live: { nhip: { dat: 600, khoa: 30, xem: 40, dien: 0, gom: 5 }, mucBan: {}, rnd: () => 0 } });
  t.after(async () => { await app.close(); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const port = app.server.address().port, g = `http://127.0.0.1:${port}`;
  const khach = () => { let ck = ''; const f = async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }); ck = r.headers.getSetCookie().map(x => x.split(';')[0]).join('; ') || ck; return { st: r.status, j: await r.json().catch(() => ({})) }; }; f.ck = () => ck; return f; };
  const nguoi = async (ten, chip = 100000) => {
    const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK, w: blank() }); assert.equal(r.st, 200, JSON.stringify(r.j)); const uid = r.j.user.id;
    app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify({ ...blank(), chip }), uid);
    assert.equal((await c('POST', 'live/nap', { uid, ver: app.q('SELECT ver FROM players WHERE id = ?').get(uid).ver, so: chip })).st, 200);
    let so = 0;
    return { uid, ten, goi: c, dat: (ban, van, cua) => c('POST', 'live/dat', { uid, ban, van, cua, ma: `lenh-${uid}-${++so}-0000` }), chip: () => app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(uid).chip, ngoi: ban => ngoi(c.ck(), ban) };
  };
  const ngoi = (ck, ban) => new Promise(ok => {
    const tin = [];
    const r = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=' + ban, agent: false, headers: { cookie: ck } }, res => {
      let d = ''; res.setEncoding('utf8'); res.on('error', () => {});
      res.on('data', x => { d += x; for (let i; (i = d.indexOf('\n\n')) >= 0; d = d.slice(i + 2)) { const k = d.slice(0, i), ten = /^event:(.*)$/m.exec(k)?.[1]; if (ten) tin.push([ten, JSON.parse(/^data:(.*)$/m.exec(k)[1])]); } });
      ok({ tin, dong: () => r.destroy(), cho: async (ten, dk = () => true) => { for (let i = 0; i < 800; i++) { const x = tin.find(([n, o]) => n === ten && dk(o)); if (x) return x[1]; await cho(10); } throw new Error('cho qua lau: ' + ten); } });
    });
    r.on('error', () => {}); t.after(() => r.destroy());
  });
  const chu = async () => { await setAdmin(app, 'sep', MK); app.q("UPDATE admins SET vai = 'chu' WHERE key = 'sep'").run(); const c = khach(); assert.equal((await c('POST', 'admin/login', { name: 'sep', pass: MK })).st, 200); return c; };
  return { app, khach, nguoi, chu };
}

test('ghế máy: biệt danh, gói riêng, cược ảo không đụng ví, sổ cược, số ván hay đối soát; người thật vào thì máy nhường ghế', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_1'), ta = await a.ngoi('longho');
  const v = await ta.cho('van'), m = await ta.cho('may', g => g.ds.some(x => x[1] > 0));
  assert.equal(m.ds.length, 4, 'mac dinh 5 may, tru 1 nguoi that'); assert.doesNotMatch(JSON.stringify(m.ds), /Máy/);
  assert.equal((await a.dat('longho', v.van, { d: 100 })).st, 200);
  const kq = await ta.cho('mo', g => g.van === v.van);
  assert.deepEqual(kq.ra.map(x => x[0]), ['lan_1'], 'may khong nam trong ket qua tien');
  assert.deepEqual(app.q('SELECT nguoi, dat FROM lv_van WHERE van = ?').all(v.van).map(x => ({ ...x })), [{ nguoi: 1, dat: 100 }]);
  assert.equal(app.q('SELECT COUNT(*) n FROM lv_cuoc').get().n, 1); assert.equal(app.q('SELECT COUNT(*) n FROM lv_vi').get().n, 1);
  assert.equal(app.q("SELECT n FROM plays WHERE game = 'longho'").get().n, 1);
  assert.deepEqual(app.casino.kiem(), []);
  const them = [await nguoi('binh_2'), await nguoi('cuc_3'), await nguoi('dung_4'), await nguoi('em_5')], tb = await them[0].ngoi('longho'); for (const x of them.slice(1)) await x.ngoi('longho');
  await ta.cho('may', g => g.ds.length === 0);
  const tenMay = new Set(m.ds.map(x => x[0]));
  assert.ok(!tb.tin.some(([n, g]) => n === 'doi' && g.ds.some(x => tenMay.has(x[0]))), 'may di goi rieng, khong lan vao danh sach nguoi');
});

test('quản trị tắt hay đổi số máy từng trò; chỉ đúng quyền mới đổi được', async t => {
  const { app, chu, khach, nguoi } = await mo(t), c = await chu();
  assert.equal((await khach()('GET', 'admin/banmay')).st, 401);
  assert.equal((await c('POST', 'admin/banmay', { doi: { longho: 9 }, reason: LY })).st, 400);
  const r = await c('POST', 'admin/banmay', { doi: { longho: 0, sicbo: 5 }, reason: LY }); assert.equal(r.st, 200, JSON.stringify(r.j));
  assert.deepEqual(Object.fromEntries(r.j.tro.map(x => [x.id, x.so])), { longho: 0, baccarat: 5, roulette: 5, sicbo: 5, xocdia: 5 });
  assert.equal(app.q("SELECT COUNT(*) n FROM audit WHERE action = 'Đổi số máy ở bàn chung'").get().n, 1);
  const a = await nguoi('lan_1'), ta = await a.ngoi('longho'); await ta.cho('van'); assert.deepEqual((await ta.cho('may')).ds, []);
});

test('kết quả sắp sẵn của quản trị áp dụng ở bàn chung (cả khi nhiều người), trả đúng theo kết quả đó', async t => {
  const { app, khach, nguoi } = await mo(t), a = await nguoi('lan_1'), b = await nguoi('binh_2');
  assert.equal((await khach()('POST', 'dev/next', { tro: 'roulette', kb: 'so0' })).st, 200);
  const ta = await a.ngoi('roulette'), tb = await b.ngoi('roulette'), v = await ta.cho('van');
  assert.equal((await a.dat('roulette', v.van, { n0: 10, red: 100 })).st, 200); assert.equal((await b.dat('roulette', v.van, { black: 100 })).st, 200);
  const kq = (await tb.cho('mo', g => g.van === v.van)).kq;
  assert.deepEqual(kq, { n: 0, ep: 1 });
  assert.equal(a.chip(), 100000 - 110 + LUAT.roulette.tra({ n0: 10, red: 100 }, kq)); assert.equal(b.chip(), 99900);
  assert.equal(app.q('SELECT COUNT(*) n FROM dev_cho').get().n, 0, 'dung mot lan'); assert.deepEqual(app.casino.kiem(), []);
});

test('mọi kịch bản sắp sẵn ra đúng bài ở bàn chung, kể cả khi giấy bài của trò chơi một mình đã bị xáo', async t => {
  const { app, khach, nguoi } = await mo(t), a = await nguoi('lan_1'), { hopLuat } = require('../choi.js');
  const CA = { longho: { hoa: q => q.win === 'h' && q.d[0] === 13, rong: q => q.d[0] === 13 && q.t[0] === 14, suyt: q => q.d[0] === 12 && q.t[0] === 13 },
    baccarat: { hoa: q => q.win === 't' && q.ps === 9 && q.p.length === 2, laba: q => q.win === 'b' && q.bs === 8 && q.b.length === 3, hoalaba: q => q.win === 't' && q.p.length === 3, suyt: q => q.ps === 8 && q.bs === 9 },
    sicbo: { boba: q => q.d.join() === '6,6,6', tong4: q => q.d.join() === '1,1,2', suyt: q => q.d.join() === '6,6,5' },
    xocdia: { bondo: q => q.d.join() === '1,1,1,1', bontrang: q => q.d.join() === '0,0,0,0', bado: q => q.d.join() === '1,1,1,0', suyt: q => q.d.join() === '1,1,1,0' } };
  await Promise.all(Object.entries(CA).map(async ([tro, kbs]) => {
    const ta = await a.ngoi(tro); let sau = 0;
    for (const [kb, dung] of Object.entries(kbs)) {
      hopLuat('for (let i = 0; i < 9; i++) bnShoe(6)');
      const v = await ta.cho('van', g => g.van > sau); assert.equal((await khach()('POST', 'dev/next', { tro, kb })).st, 200);
      const kq = await ta.cho('mo', g => g.van >= v.van && g.kq.ep); assert.ok(dung(kq.kq), `${tro} ${kb}: ${JSON.stringify(kq.kq)}`); sau = kq.van;
    }
  }));
});

test('ván bị ép ở bàn chung: biên lai ghi là ép, không vào thống kê tỉ lệ trả, doanh số, số dư vẫn khớp; ván thường vẫn vào', async t => {
  const { app, khach, nguoi } = await mo(t), a = await nguoi('lan_1'), ta = await a.ngoi('roulette'), tro = () => app.q("SELECT TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM tro_nguoi WHERE pid = ? AND tro = 'roulette'").get(a.uid);
  const lech = () => app.q('SELECT chip - so_chip + cho + live n FROM so_du WHERE pid = ?').get(a.uid).n, dau = lech();
  // may nang tai thi lenh dat co the toi sau luc khoa (409): dat lai o van sau
  const choi = async (sau, cua, kb) => { for (;;) { const v = await ta.cho('van', g => g.van > sau), r = await a.dat('roulette', v.van, cua); if (r.st === 409) { sau = v.van; continue; } assert.equal(r.st, 200, JSON.stringify(r.j)); if (kb) assert.equal((await khach()('POST', 'dev/next', { tro: 'roulette', kb })).st, 200); const q = await ta.cho('mo', g => g.van === v.van); if (!kb || q.kq.ep) return q; assert.fail('kich ban toi muon hon luc mo'); } };
  const ep = await choi(0, { n5: 100 }, 'trungso'); assert.deepEqual(ep.kq, { n: 5, ep: 1 });
  assert.equal(app.q('SELECT ep FROM lv_cuoc WHERE van = ?').get(ep.van).ep, 1);
  assert.deepEqual({ ...tro() }, { dat: 0, tra: 0, van: 0 }); assert.equal(app.q("SELECT TOTAL(van) n FROM tro_ngay WHERE tro = 'roulette'").get().n, 0);
  assert.deepEqual({ ...app.q("SELECT vao, ra FROM nguon_nguoi WHERE pid = ? AND nguon = 'epbai'").get(a.uid) }, { vao: 3500, ra: 0 });
  assert.equal(lech(), dau, 'so chip van khop');
  const bl = async van => (await a.goi('GET', `bienlai/mot?van=live:roulette:${van}`)).j, b1 = await bl(ep.van);
  assert.equal(b1.congBang.trangThai, 'ep'); assert.equal(b1.congBang.hat, undefined); assert.equal(b1.khop, true); assert.equal(b1.tra, 3600);
  assert.deepEqual(require('../minhbach.js').doVan(app.q, { roulette: 1 }, {}), {});
  const that = await choi(ep.van, { red: 200 }); assert.equal(that.kq.ep, undefined);
  assert.equal(tro().van, 1); assert.equal(tro().dat, 200); assert.equal(lech(), dau); assert.equal((await bl(that.van)).congBang.trangThai, 'kiem_duoc');
  assert.equal(require('../minhbach.js').doVan(app.q, { roulette: 1 }, {}).roulette.n, 1); assert.deepEqual(app.casino.kiem(), []);
});

test('mục Casino Live bản DEV: chưa nối nhà cung cấp thì danh sách rỗng; trang nạp tệp bàn chung', async t => {
  const { app, khach } = await mo(t);
  assert.deepEqual((await khach()('GET', 'live/ngoai')).j, { ten: null, ban: [] });
  const html = await (await fetch(`http://127.0.0.1:${app.server.address().port}/`)).text(); assert.match(html, /dev\/banchung\.js/);
});

test('LIVE: máy chủ và gói đóng không có ghế máy, kết quả sắp sẵn hay tệp bàn chung', async t => {
  const { app, nguoi } = await mo(t, create), a = await nguoi('lan_1'), ta = await a.ngoi('longho'), v = await ta.cho('van');
  assert.equal((await a.dat('longho', v.van, { d: 10 })).st, 200); await ta.cho('mo', g => g.van === v.van);
  assert.ok(!ta.tin.some(([n]) => n === 'may'));
  for (const d of ['GET /api/admin/banmay', 'POST /api/admin/banmay', 'GET /api/live/ngoai', 'POST /api/dev/next']) assert.equal(app.routes[d], undefined, d);
  assert.equal(app.q("SELECT 1 FROM sqlite_master WHERE name IN ('bc_may', 'dev_cho')").get(), undefined);
  const ra = fs.mkdtempSync(path.join(os.tmpdir(), 'bc-goi-')); t.after(() => fs.rmSync(ra, { recursive: true, force: true }));
  const { ds } = dongGoi(path.join(ra, 'live'));
  assert.deepEqual(ds.filter(f => /banchung|banmay|^dev/.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, 'live', f), 'utf8'), /banchung|banmay|banThu|MAY_CUA|TEN_MAY|bcHieuUng|xepMay|guiMay|epKq|dev_cho|DEV_KICHBAN\[/, f);
  assert.doesNotMatch(fs.readFileSync(path.join(ra, 'live', 'live.js'), 'utf8'), /thu\b\s*[=?.]|Máy/);
});
