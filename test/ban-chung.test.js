// Ban chung (chi DEV): ghe may, ket qua sap san cua quan tri, muc Casino Live chi con cong ngoai; goi LIVE khong co gi trong so do
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js'), { LUAT } = require('../live.js'), { VONG, MUC, khoaTo, docTo } = require('../dev/banchung-luat.js');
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
  assert.ok(m.ds.length >= 2 && m.ds.length <= 4, 'so may ngau nhien, khong qua 5 may tru 1 nguoi that: ' + m.ds.length); assert.doesNotMatch(JSON.stringify(m.ds), /Máy/);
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
  assert.deepEqual(Object.fromEntries(r.j.tro.map(x => [x.id, x.so])), { longho: 0, longhoni: 5, baccarat: 5, roulette: 5, sicbo: 5, xocdia: 5, taixiu: 5, baucua: 5, duathu: 5, loto: 5 });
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

// ===== Vong chung Tai Xiu, Bau Cua, Dua Thu, Lo To =====
const TO = [[1, 12, 23, 34, 45], [2, 13, 24, 35, 46], [3, 14, 25, 36, 47]], TO2 = [[4, 15, 26, 37, 48], [5, 16, 27, 38, 49], [6, 17, 28, 39, 50]];
const DS_CUA = { taixiu: [{ tai: 10000 }, { xiu: 10000 }], baucua: [{ bau: 10000 }, { bau: 10000, cua: 20000, nai: 500000 }], duathu: [{ bao: 10000 }, { bao: 10000, ngua: 20000, soi: 10000, huou: 30000, ho: 10000, bo: 10000 }], loto: [{ [khoaTo(TO)]: 10000 }] };

test('vòng chung: kết quả và tiền trả y hệt trò chơi một mình (chạy chính nút của trò), ở mức mặc định và mức quản trị đặt', () => {
  const L = require('../maychoi.js').nap();
  // Mot van choi mot minh that: bam nut cua tro, so ngau nhien lay tu day cho san
  const VAN = { taixiu: b => `PLAY.taixiu(); $('${Object.keys(b)[0]}').onclick()`, baucua: b => `bets = ${JSON.stringify(b)}; PLAY.baucua(); $('shake').onclick()`, duathu: b => `dtBets = ${JSON.stringify(b)}; PLAY.duathu(); $('dtGo').onclick()`, loto: b => `loTo = ${JSON.stringify(docTo(Object.keys(b)[0]))}; PLAY.loto(); $('loDo').onclick()` };
  L('var daySo = [], iSo = 0, chot = null; rnd = n => { const v = daySo[iSo++]; return v === undefined ? 0 : v % n; }; settle = (id, dat, tra) => { chot = [id, dat, tra]; }; stake = 10000');
  let h = 7; const ngau = () => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) >>> 3;
  for (const tile of [undefined, 85, 90, 97.5]) for (const [tro, ds] of Object.entries(DS_CUA)) {
    L(`TILE.ap(${JSON.stringify(tile === undefined ? {} : { [tro]: tile })})`); let thang = 0;
    // Xuc xac: du 216 ket qua; hai tro con lai lay mau
    const day = ['taixiu', 'baucua'].includes(tro) ? Array.from({ length: 216 }, (_, i) => [i % 6, Math.floor(i / 6) % 6, Math.floor(i / 36)]) : Array.from({ length: 300 }, () => Array.from({ length: 60 }, ngau));
    for (const b of ds) for (const d of day) {
      L('globalThis').d0 = d; L(`w = { chip: 1e9, live: {}, log: [], prog: {}, played: 0, calm: true }; daySo = [...d0]; iSo = 0; chot = null; ${VAN[tro](b)}`);
      let i = 0; const kq = VONG[tro].rut(n => d[i++] % n), tra = VONG[tro].tra(b, kq, tile), dat = Object.values(b).reduce((x, y) => x + y);
      assert.deepEqual([...L('chot')], [tro, dat, tra], `${tro} ${tile} ${JSON.stringify(kq)}`); if (tra) thang++;
    }
    assert.ok(thang, tro);
  }
  let t = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) for (let c = 1; c < 7; c++) t += VONG.taixiu.tra({ tai: 100 }, [a, b, c]); assert.equal(t, 105 * 200);
});

test('vòng chung: hai người cùng một kết quả, trả theo luật, trừ và trả một lần khi gửi trùng; biên lai tính lại được; ghế máy đặt cửa hợp lệ', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_1', 1e6), b = await nguoi('binh_2', 1e6);
  await Promise.all(Object.entries(DS_CUA).map(async ([tro, ds]) => {
    const ta = await a.ngoi(tro), tb = await b.ngoi(tro), cb = tro === 'loto' ? { [khoaTo(TO2)]: 10000 } : ds.at(-1); let v, sau = 0;
    for (;;) { v = await ta.cho('van', g => g.van > sau); const l = { uid: a.uid, ban: tro, van: v.van, cua: ds[0], ma: `trung-${tro}-${v.van}` }, r = await a.goi('POST', 'live/dat', l); if (r.st === 409) { sau = v.van; continue; } assert.equal(r.st, 200, JSON.stringify(r.j));
      const x = await Promise.all([1, 2, 3].map(() => a.goi('POST', 'live/dat', l))); assert.ok(x.every(y => y.j.lap && y.j.dat === 10000)); const y = await b.dat(tro, v.van, cb); assert.equal(y.st, 200, JSON.stringify(y.j)); break; }
    const ka = await ta.cho('mo', g => g.van === v.van), kb = await tb.cho('mo', g => g.van === v.van); assert.deepEqual(ka.kq, kb.kq); assert.equal(ka.kq.ep, undefined);
    for (const [u, cua] of [[a, ds[0]], [b, cb]]) { const c = app.q('SELECT dat, tra, tile FROM lv_cuoc WHERE pid = ? AND ban = ? AND van = ?').get(u.uid, tro, v.van); assert.equal(c.tra, VONG[tro].tra(cua, ka.kq)); assert.equal(c.dat, Object.values(cua).reduce((x, y) => x + y)); }
    const m = await ta.cho('may', g => g.ds.some(x => x[1] > 0)); for (const [, , cua] of m.ds) { assert.ok(Object.keys(cua).every(k => VONG[tro].cua.has(k))); if (VONG[tro].mot) assert.ok(Object.keys(cua).length <= 1); }
    const bl = (await a.goi('GET', `bienlai/mot?van=live:${tro}:${v.van}`)).j; assert.equal(bl.congBang.trangThai, 'kiem_duoc'); assert.equal(bl.khop, true);
    const tl = tinhLai(bl); assert.equal(tl.tt, 'khop', JSON.stringify(tl)); assert.equal(tinhLai({ ...bl, tra: bl.tra + 7 }).tt, 'lech');
  }));
  for (const u of [a, b]) { const c = app.q('SELECT SUM(dat) d, SUM(tra) t FROM lv_cuoc WHERE pid = ? AND tra IS NOT NULL').get(u.uid); assert.equal(u.chip(), 1e6 - c.d + c.t); }
  assert.deepEqual(app.casino.kiem(), []);
});
// Luong tinh lai that cua trang /toi trong mot hop vm
let hop; function tinhLai(b) {
  const vm = require('node:vm'), { GOI } = require('../tinhlai.js'), doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  if (!hop) { hop = vm.createContext({ console, crypto: require('node:crypto').webcrypto, performance, structuredClone }); hop.self = hop; hop.postMessage = x => { hop.ra = x; }; hop.importScripts = (...l) => l.forEach(u => vm.runInContext(u.startsWith('/api/') ? GOI[u.slice(17)] : doc(u), hop, { filename: u })); vm.runInContext(doc('dev/tinhlai-tho.js'), hop); }
  hop.onmessage({ data: structuredClone(b) }); return hop.ra;
}

test('vòng chung: một ván một bên Tài Xỉu, một tờ Lô Tô như chơi một mình; xóa rồi đổi được; tờ sai bị từ chối, không trừ chip', async t => {
  const { app, nguoi } = await mo(t), a = await nguoi('lan_1');
  for (const [tro, x, y] of [['taixiu', 'tai', 'xiu'], ['loto', khoaTo(TO), khoaTo(TO2)]]) {
    const ta = await a.ngoi(tro), v = await ta.cho('van'), dat = cua => a.dat(tro, v.van, cua), xoa = () => a.goi('POST', 'live/xoa', { uid: a.uid, ban: tro, van: v.van });
    const truoc = a.chip(); assert.equal((await dat({ [x]: 100, [y]: 100 })).st, 400); assert.equal((await dat({ [x]: 100 })).st, 200); const r = await dat({ [y]: 100 }); assert.equal(r.st, 400); assert.match(r.j.error, /Mỗi ván chỉ/);
    assert.equal((await dat({ [x]: 50 })).j.dat, 150); assert.equal(a.chip(), truoc - 150); assert.equal((await xoa()).st, 200); assert.equal(a.chip(), truoc); assert.equal((await dat({ [y]: 100 })).st, 200); assert.equal((await xoa()).st, 200);
    if (tro === 'loto') for (const k of ['to', '1.2.3', khoaTo(TO).replace(/^1\./, '01.'), khoaTo(TO).replace(/47$/, '91'), khoaTo(TO).replace(/47$/, '1'), khoaTo(TO) + '.5']) assert.equal((await dat({ [k]: 100 })).st, 400, k);
    assert.equal(a.chip(), truoc);
  }
  assert.deepEqual(app.casino.kiem(), []);
});

test('vòng chung: kết quả sắp sẵn, tỉ lệ riêng và quan sát của quản trị KHÔNG tới bốn bàn này; mức trả chung và đóng trò thì có', async t => {
  const { app, khach, nguoi, chu } = await mo(t), a = await nguoi('lan_1'), c = await chu();
  app.q("INSERT OR REPLACE INTO nr_tile_tk VALUES(?, 'taixiu', 85)").run(a.uid);
  assert.equal((await khach()('POST', 'dev/next', { tro: 'taixiu', kb: Object.keys(require('../dev.js').KICHBAN.taixiu)[0] })).st, 200);
  const ta = await a.ngoi('taixiu'), v = await ta.cho('van'), l = { uid: a.uid, ban: 'taixiu', van: v.van, cua: { tai: 10000 } };
  assert.equal((await a.goi('POST', 'live/dat', { ...l, ma: 'muc-rieng-85', tile: 85 })).st, 400); assert.equal((await a.goi('POST', 'live/dat', { ...l, ma: 'muc-chung-00', tile: null })).st, 200);
  const k = await ta.cho('mo', g => g.van === v.van); assert.equal(k.kq.ep, undefined); assert.equal(app.q('SELECT COUNT(*) n FROM dev_cho').get().n, 1, 'van sap san con nguyen cho tro choi mot minh');
  const d = app.q('SELECT tra, tile, ep FROM lv_cuoc').get(); assert.deepEqual({ ...d }, { tra: VONG.taixiu.tra({ tai: 10000 }, k.kq), tile: null, ep: 0 });
  assert.deepEqual((await c('GET', `admin/quansat?id=${a.uid}`)).j.phong, []); assert.equal((await c('GET', `admin/quansat/nghe?id=${a.uid}&ban=taixiu`)).st, 409);
  // Muc chung cua tro: van sau tra theo muc do. Tro bi dong thi ban nghi, khong nhan cuoc
  const sua = f => { const x = JSON.parse(app.q('SELECT json FROM config').get().json); f(x); app.q('UPDATE config SET json = ?').run(JSON.stringify(x)); };
  sua(x => { x.tile = { taixiu: 90 }; }); let sau = k.van, v2, r;
  do { v2 = await ta.cho('van', g => g.van > sau); sau = v2.van; r = await a.goi('POST', 'live/dat', { ...l, van: v2.van, ma: `muc-90-${v2.van}`, tile: 90 }); } while (r.st === 409 || r.j.doiMuc && sau < k.van + 5000);
  assert.equal(r.st, 200, JSON.stringify(r.j)); const k2 = await ta.cho('mo', g => g.van === v2.van); assert.equal(app.q('SELECT tra FROM lv_cuoc WHERE van = ?').get(v2.van).tra, VONG.taixiu.tra({ tai: 10000 }, k2.kq, 90));
  sua(x => { x.off = ['taixiu']; }); assert.equal((await ta.cho('nghi', g => g.tam)).tam, true); assert.equal((await a.dat('taixiu', app.casino.ban.taixiu.van, { tai: 100 })).st, 409);
});

test('vòng chung: khuyến mãi nạp đếm cược một lần; hai người đặt Tài và Xỉu đối nhau vẫn bị nhận ra; Lô Tô không làm hỏng phép soi', () => {
  const DC = require('../doicua.js'), ng = { van: 10, doi: 80, che: 50, chung: 50, saiSo: 1 }, ds = (ban, x, y) => Array.from({ length: 30 }, (_, i) => ({ van: 1e6 + i * 22000, ban, cua: i % 2 ? x : y, khac: [{ pid: 2, cua: i % 2 ? y : x }] }));
  const soi = van => DC.soiDoi({ van, ng, lucCua: () => new Map(van.map(v => [v.van + v.ban, { van: v.van, ban: v.ban, cua: v.khac[0].cua }])) });
  assert.equal(soi(ds('taixiu', { tai: 1000 }, { xiu: 1000 }))?.kieu, 'cap'); assert.equal(soi(ds('taixiu', { tai: 1000 }, { tai: 1000 })), null);
  assert.equal(soi(ds('loto', { [khoaTo(TO)]: 1000 }, { [khoaTo(TO2)]: 1000 })), null);
});

test('LIVE: máy chủ và gói đóng không có ghế máy, kết quả sắp sẵn hay tệp bàn chung', async t => {
  const { app, nguoi } = await mo(t, create), a = await nguoi('lan_1'), ta = await a.ngoi('longho'), v = await ta.cho('van');
  assert.equal((await a.dat('longho', v.van, { d: 10 })).st, 200); await ta.cho('mo', g => g.van === v.van);
  assert.ok(!ta.tin.some(([n]) => n === 'may'));
  assert.deepEqual(Object.keys(app.casino.ban), ['longho', 'baccarat', 'roulette', 'sicbo', 'xocdia'], 'LIVE khong co ban moi'); assert.equal((await a.goi('GET', 'live/nghe?ban=taixiu')).st, 404); assert.equal((await a.dat('taixiu', v.van, { tai: 10 })).st, 404);
  for (const d of ['GET /api/admin/banmay', 'POST /api/admin/banmay', 'GET /api/live/ngoai', 'POST /api/dev/next']) assert.equal(app.routes[d], undefined, d);
  assert.equal(app.q("SELECT 1 FROM sqlite_master WHERE name IN ('bc_may', 'dev_cho')").get(), undefined);
  const ra = fs.mkdtempSync(path.join(os.tmpdir(), 'bc-goi-')); t.after(() => fs.rmSync(ra, { recursive: true, force: true }));
  const { ds } = dongGoi(path.join(ra, 'live'));
  assert.deepEqual(ds.filter(f => /banchung|banmay|^dev/.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, 'live', f), 'utf8'), /banchung|banmay|banThu|window\.bcTro|luat\.vong|dev\?\.vong|luat\.mot|MAY_CUA|TEN_MAY|bcHieuUng|xepMay|guiMay|epKq|dev_cho|DEV_KICHBAN\[/, f);
  assert.doesNotMatch(fs.readFileSync(path.join(ra, 'live', 'live.js'), 'utf8'), /thu\b\s*[=?.]|Máy/);
});
