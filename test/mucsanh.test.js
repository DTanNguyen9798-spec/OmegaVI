// Muc dan, muc cuoc cua tung sanh do quan tri dat (config.js, quantri.js, soi.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { create, setAdmin, blank } = require('../server.js'), { soi } = require('../soi.js'), { load } = require('./load.js');
const js = x => JSON.parse(JSON.stringify(x));

test('kiểm mức: số nguyên dương, có trần, tăng dần qua các sảnh, đủ sảnh', () => {
  const g = load(); g.run("SANH_NOI.push('demla')"); const k = (id, c) => { g.ctx.x = c; return g.run(`kiemSanh('${id}', x)`); };
  for (const m of [[10], [20, 200, 2000], [10, 1e7]]) assert.equal(k('poker', { chinh: m }), '', String(m));
  for (const m of [[], [0], [-5], [9], [10.5], ['10'], [NaN], [1e7 + 1], [100, 50], [50, 50], [10, 20, 30, 40, 50, 60], null, 'a']) assert.notEqual(k('poker', { chinh: m }), '', String(m));
  for (const c of [null, 5, {}, { la: [10] }, { chinh: [10], la: [20] }]) assert.notEqual(k('poker', c), '');
  assert.notEqual(k('taixiu', { chinh: [10] }), ''); assert.notEqual(k('__proto__', { chinh: [10] }), '');
  assert.equal(k('demla', { chinh: [384615] }), ''); assert.notEqual(k('demla', { chinh: [384616] }), '');
  assert.equal(k('luoi', { thuong: [200, 800], lon: [2000, 9000] }), '');
  assert.equal(k('luoi', { thuong: [200], lon: [2000, 9000] }), '');
  for (const c of [{ thuong: [200, 3000], lon: [2000, 9000] }, { thuong: [200, 800], lon: [2000, 100001] }]) assert.notEqual(k('luoi', c), '');
  // Ba sanh; muc dat tu thoi hai sanh van hop le va giu dung hai sanh (khong tu mo them muc)
  assert.equal(k('luoi', { thuong: [100], giua: [600], lon: [2000] }), '');
  for (const c of [{ thuong: [700], giua: [600], lon: [2000] }, { thuong: [100], giua: [600] }, { thuong: [100], lon: [2000], la: [1] }, { thuong: [100], giua: [], lon: [2000] }]) assert.notEqual(k('luoi', c), '');
  g.run("CFG.sanh = { luoi: { thuong: [100, 200, 300, 500], lon: [1000, 5000] } }");
  assert.deepEqual(js(g.run("mucSanh('luoi')")).map(x => [x.id, x.muc]), [['thuong', [100, 200, 300, 500]], ['lon', [1000, 5000]]]);
});

test('trình duyệt: không đặt thì như cũ; đặt rồi thì chỉ còn mức của sảnh, rời trò trả lại mức cũ', () => {
  const g = load('g/phom.js', 'g/baicao.js', 'g/pokerdoi.js');
  assert.equal(g.run("mucSanh('poker')"), undefined); assert.equal(g.run("chipsSanh('poker') === chipsRow()"), true);
  g.run("stake = 10; CFG.sanh = { poker: { chinh: [200, 1000] } }");
  assert.deepEqual(js(g.run("window.mucSanh('poker')")), [{ id: 'chinh', ten: 'Sảnh chính', muc: [200, 1000] }]);
  assert.deepEqual([...g.run("chipsSanh('poker')").matchAll(/data-stake="(\d+)" aria-pressed="(\w+)"/g)].map(x => [x[1], x[2]]), [['200', 'true'], ['1000', 'false']]);
  assert.equal(g.run('stake'), 200); g.run('nhoMuc(1000)'); g.run("chipsSanh('poker')"); assert.equal(g.run('stake'), 1000);
  g.run('traMuc()'); assert.equal(g.run('stake'), 10);
  g.run("chipsSanh('poker'); CFG.sanh = {}; chipsSanh('poker')"); assert.equal(g.run('stake'), 10, 'bỏ mức riêng giữa chừng');
  g.run("CFG.sanh = { poker: { chinh: [-5] } }"); assert.equal(g.run("mucSanh('poker')"), undefined, 'cấu hình hỏng thì dùng mặc định');
});

test('máy chủ: chỉ quản trị, có lịch sử và nhật ký, tới người chơi; ván ngoài mức sảnh bị ghi nghi vấn', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ms-')), app = create({ dir, limits: { register: 1e5 } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`, khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: b && JSON.stringify(b) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { status: r.status, j: await r.json() }; }; };
  const MK = 'mat-khau-thu-1', a = khach(), p = khach(); await setAdmin(app, 'quan_ly', MK); await a('POST', 'admin/login', { name: 'quan_ly', pass: MK });
  const dk = (await p('POST', 'register', { name: 'nguoi_choi', pass: MK, w: { ...blank(), chip: 1e5 } })).j;
  const goi = (doi, k = crypto.randomUUID(), ai = a) => ai('POST', 'admin/qt/sanh', { doi, reason: 'thử mức', key: k });
  assert.equal((await goi({ poker: { chinh: [200] } }, undefined, p)).status, 401); assert.equal((await p('GET', 'admin/qt/sanh')).status, 401);
  for (const d of [{}, { poker: { chinh: [-1] } }, { poker: { chinh: [500, 200] } }, { taixiu: { chinh: [10] } }, { poker: null }, { poker: { chinh: [200] }, phom: { chinh: [] } }]) assert.equal((await goi(d)).status, 400, JSON.stringify(d));
  assert.deepEqual((await p('GET', 'state')).j.cfg.sanh, {});
  const k = crypto.randomUUID(), m = { pokerdoi: { chinh: [200, 1000] } }; assert.equal((await goi(m, k)).status, 200); assert.equal((await goi(m, k)).j.trung, true);
  assert.deepEqual((await p('GET', 'state')).j.cfg.sanh, m);
  const s = (await a('GET', 'admin/qt/sanh')).j; assert.deepEqual(s.lichsu.map(x => [x.tro, x.truoc, x.sau, x.ai]), [['pokerdoi', null, m.pokerdoi, 'quan_ly']]);
  assert.ok((await a('GET', 'admin/audit')).j.list.some(x => x.action === 'Đổi mức sảnh' && x.detail.includes('200, 1000')));
  assert.throws(() => app.q('DELETE FROM sanh_so').run(), /chi them/);
  assert.deepEqual(js(app.qt.mucHop().sanh), {}, 'trong 3 ngày sau khi rời mặc định chưa giới hạn');
  await goi({ pokerdoi: { chinh: [300] } }); app.q("UPDATE config SET json = json_set(json, '$.sanh.poker', json('{\"chinh\":[700]}'))").run();
  assert.deepEqual(js(app.qt.mucHop().sanh), { poker: [700] });
  await goi({ luoi: { thuong: [200], lon: [9000] } }); assert.deepEqual(js(app.qt.mucHop().sanh.luoi).sort((x, y) => x - y), [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000, 3000, 4000, 5000, 9000]);
  // Phao
  const ph = (doi, them = {}, ai = a) => ai('POST', 'admin/qt/phao', { doi, reason: 'thử pháo', key: crypto.randomUUID(), ...them }), P = { gia: 2, bat: 2, nhip: 3, phi: 5000 };
  assert.equal((await ph({ luoi: { ...P, gia: 3 } }, {}, p)).status, 401);
  for (const x of [{ gia: 0 }, { gia: -2 }, { gia: 21 }, { gia: 2.3 }, { gia: '2' }, { bat: 0 }, { bat: 21 }, { nhip: 0 }, { phi: -1 }, { phi: 1.5 }, { phi: 1e6 + 1 }, { la: 1 }]) assert.equal((await ph({ luoi: { ...P, ...x } })).status, 400, JSON.stringify(x));
  assert.equal((await ph({ poker: { ...P, gia: 3 } })).status, 400);
  assert.equal((await ph({ luoi: { ...P, bat: 3 } })).status, 400, '143% phải xác nhận'); assert.equal((await ph({ luoi: { ...P, bat: 3 } }, { xacnhan: true })).status, 200);
  assert.equal((await ph({ longcung: { ...P, gia: 4, phi: 0 } })).status, 200);
  assert.deepEqual((await p('GET', 'state')).j.cfg.phao, { luoi: { ...P, bat: 3 }, longcung: { ...P, gia: 4, phi: 0 } }); assert.equal(app.qt.mucHop().giaPhao.longcung, 4);
  assert.ok((await a('GET', 'admin/audit')).j.list.some(x => x.action === 'Đổi pháo bắn cá' && x.detail.includes('143.25% (TRÊN 100%')));
  // Phao 97,9% dang on, nang muc tra hay ti le ca lam phao vuot 100% thi khong luu; ha phao xong thi luu duoc
  const tl = (duong, doi) => a('POST', 'admin/qt/' + duong, { doi, reason: 'thử mức', key: crypto.randomUUID() });
  assert.equal((await ph({ vucsau: { ...P, bat: 2.05 } })).status, 200);
  const lo = await tl('tile', { vucsau: 99 }); assert.equal(lo.status, 400); assert.match(lo.j.error, /pháo trả trên 100%/); assert.equal((await tl('tile', { vucsau: 97 })).status, 200);
  const cv = (await a('GET', 'admin/qt/them')).j.ca.vucsau.ds[0]; assert.equal((await tl('them', { ['ca:vucsau:' + cv.id]: cv.max })).status, 400);
  assert.equal((await ph({ vucsau: null })).status, 200); assert.equal((await tl('tile', { vucsau: 99 })).status, 200); assert.equal((await tl('tile', { luoi: 96 })).status, 200, 'đã xác nhận trên 100% từ trước thì không chặn');
  const g = (await a('GET', 'admin/qt/phao')).j; assert.equal(g.lichsu.length, 4); assert.equal((await a('GET', 'admin/qt/sanh')).j.lichsu.some(x => x.tro.startsWith('phao')), false);
  const van = bet => ({ ...dk.w, chip: dk.w.chip - bet, played: 1, log: [['poker', -bet]] });
  assert.equal((await p('PUT', 'save', { uid: dk.user.id, ver: dk.ver, w: van(100) })).status, 200, 'chỉ ghi nhận, vẫn lưu');
});

test('soi: ván mới phải đúng mức sảnh, ván dở từ trước không bị ghi oan', () => {
  const v = x => ({ ...blank(), chip: 1e5, ...x }), ma = (cu, moi, sanh) => soi(cu, moi, { sanh }).map(x => x.ma), sanh = { poker: [700], tienlen: [700], demla: [700], luoi: [200, 800, 2000, 9000] };
  const van = bet => v({ chip: 1e5 - bet, played: 1, log: [['poker', -bet]] });
  assert.deepEqual(ma(v(), van(700), sanh), []); assert.deepEqual(ma(v(), van(100), sanh), ['so_la']); assert.deepEqual(ma(v(), van(100), {}), []);
  const h = Array.from({ length: 4 }, (_, p) => Array.from({ length: 13 }, (_, i) => p + i * 4)), tl = bet => ({ bet, hands: h, done: false }), mo = bet => v({ chip: 1e5 - bet, live: { tienlen: tl(bet) } });
  assert.deepEqual(ma(v(), mo(700), sanh), []); assert.deepEqual(ma(v(), mo(100), sanh), ['dat_la']); assert.deepEqual(ma(mo(100), { ...mo(100), live: { tienlen: { ...tl(100), turn: 1 } } }, sanh), []);
  const thua = { ...mo(100), played: 1, log: [['tienlen', -100]], live: { tienlen: { ...tl(100), done: true, win: 1, hands: [h[0], [], h[2], h[3]] } } }; assert.deepEqual(ma(mo(100), thua, sanh), []);
  const phao = (bet, phi, shots = 1) => v({ chip: 1e5 - bet, live: { luoi: { bet, back: 0, shots, air: 0, airN: 0, got: {}, done: false, phi } } }), mp = x => soi(v(), x, { giaPhao: { luoi: 2 } }).map(y => y.ma);
  assert.deepEqual(mp(phao(15000, 5000)), []); assert.deepEqual(mp(phao(15001, 5000)), ['van_do']); assert.deepEqual(mp(phao(5000, 5000, 0)), []); assert.deepEqual(mp(phao(5000, -5000)), ['van_do']);
  const dong = { ...v({ chip: 95000, played: 1, log: [['luoi', -5000]] }), live: { luoi: { ...phao(5000, 5000, 0).live.luoi, done: true } } }; assert.deepEqual(soi(phao(5000, 5000, 0), dong, {}).map(y => y.ma), [], 'chỉ trả phí rồi đóng mẻ');
  // Muc le nhan gia x1,5 lam tron len; me do ban tu truoc khi ha muc sanh khong bi ghi oan, vien moi van theo muc moi
  assert.deepEqual(soi(v(), phao(152, 0), { giaPhao: { luoi: 1.5 }, sanh: { luoi: [101] } }), []); assert.equal(soi(v(), phao(153, 0), { giaPhao: { luoi: 1.5 }, sanh: { luoi: [101] } }).length, 1);
  const me = (bet, back, shots, com, them) => ({ ...v({ chip: 1e5 - bet + back }), live: { luoi: { bet, back, shots, air: 0, airN: 0, got: { com }, done: false } }, ...them }), hs = (x, y) => soi(x, y, { sanh: { luoi: [100, 500] } }).map(z => z.ma), cuMe = me(50000, 10000, 10, 1);
  assert.deepEqual(hs(cuMe, me(50500, 10000, 11, 1)), []); assert.deepEqual(hs(cuMe, me(55000, 10000, 11, 1)), ['van_do']); assert.deepEqual(hs(v(), me(50000, 10000, 10, 1)), ['van_do']);
  assert.deepEqual(hs(cuMe, { ...me(50000, 10000, 10, 1, { played: 1, log: [['luoi', -40000]] }), live: { luoi: { ...cuMe.live.luoi, done: true } } }), []);
  const luoi = bet => v({ chip: 1e5 - bet, live: { luoi: { bet, back: 0, shots: 1, air: 0, airN: 0, got: {}, done: false } } });
  assert.deepEqual(ma(v(), luoi(9000), sanh), []); assert.deepEqual(ma(v(), luoi(9000), {}), ['van_do']); assert.deepEqual(ma(v(), luoi(9001), sanh), ['van_do']);
});

test('ghepMuc: số chip một cửa phải ghép được từ các mức, khớp cách tính vét cạn', () => {
  const g = load(), ghep = (n, ds) => { g.ctx.n = n; g.ctx.ds = ds; return g.run('ghepMuc(n, ds)'); };
  for (const ds of [[200, 1000], [200, 500], [60, 100, 150], [70, 110], [10], [500, 200]]) {
    const co = new Set([0]); for (let i = 1; i <= 1500; i++) if (ds.some(m => co.has(i - m))) co.add(i);
    for (let i = 0; i <= 1500; i++) assert.equal(ghep(i, ds), i > 0 && co.has(i), `${i} từ ${ds}`);
  }
  for (const x of [-200, 200.5, '200', null, NaN, Infinity]) assert.equal(ghep(x, [200]), false, String(x));
  const t = Date.now(); ghep(9e15 + 1, [9999991, 9999992, 9999993, 9999997, 1e7]); assert.ok(Date.now() - t < 500, 'mức lạ không làm máy chủ treo');
});

test('baccarat: Đặt lại và chip còn trên cửa không vượt khỏi mức sảnh; roulette, rồng hổ giữ như cũ', () => {
  const g = load('g/ban.js'), nut = {}, goc = g.ctx.document.getElementById;
  g.ctx.nut = nut; g.ctx.loi = []; g.run("for (const k of ['bnClear', 'bnAgain', 'bnGo']) nut[k] = {}");
  g.ctx.document.getElementById = k => nut[k] || goc(k);
  // $ trong load.js giu ham cu, nen goi bnBind voi $ rieng
  g.run("var bam = (id, k) => { const f = new Function('$', 'onStake', 'mucSanh', 'ghepMuc', 'bnBets', 'bnMem', 'bnTotal', 'bnRound', 'bnDungSanh', 'BN_LECH', 'need', 'w', 'document', 'fmt', 'outcome', 'reveal', 'bnMoBai', 'return ' + bnBind)(document.getElementById, () => {}, mucSanh, ghepMuc, bnBets, bnMem, bnTotal, bnRound, bnDungSanh, BN_LECH, need, w, document, fmt, outcome, reveal, () => {}); let ra; f(id, {}, v => ra = v, () => 1, '', () => ''); nut[k].onclick(); return ra?.msg; }");
  const bam = (id, k) => g.run(`bam('${id}', '${k}')`), LECH = g.run('BN_LECH'), cua = id => js(g.run(`bnBets.${id}`)), truoc = (id, l) => g.run(`w.live.${id} = { done: true, hist: [], last: ${JSON.stringify(l)} }; bnBets.${id} = {}`);
  truoc('baccarat', { p: 50 }); bam('baccarat', 'bnAgain'); assert.deepEqual(cua('baccarat'), { p: 50 }, 'chưa đặt mức riêng thì như cũ');
  g.run("CFG.sanh = { baccarat: { chinh: [200, 1000] } }");
  assert.equal(bam('baccarat', 'bnGo'), LECH, 'chip đặt từ trước khi đổi mức'); assert.deepEqual(cua('baccarat'), {}); assert.deepEqual(js(g.run('[w.chip, w.log, w.played]')), [100000, [], 0], 'không trừ chip');
  for (const l of [{ p: 50 }, { p: 200, t: 10 }, { b: 300 }]) { truoc('baccarat', l); assert.equal(bam('baccarat', 'bnAgain'), LECH); assert.deepEqual(cua('baccarat'), {}); }
  truoc('baccarat', { p: 1400, t: 200 }); assert.notEqual(bam('baccarat', 'bnAgain'), LECH); assert.deepEqual(cua('baccarat'), { p: 1400, t: 200 });
  bam('baccarat', 'bnGo'); assert.equal(g.run('w.played'), 1);
  g.run("CFG.sanh.roulette = { chinh: [200] }; CFG.sanh.longho = { chinh: [200] }"); // chua noi: muc rieng bi bo qua
  for (const [id, l] of [['roulette', { n7: 10 }], ['longho', { d: 10 }]]) { truoc(id, l); assert.notEqual(bam(id, 'bnAgain'), LECH); assert.deepEqual(cua(id), l); }
});

test('soi baccarat: ván mới ngoài mức sảnh bị ghi, ván trước cũ nằm yên thì không', () => {
  const b = (last, hist = ['p']) => ({ done: true, hist, cau: hist, last }), v = x => ({ ...blank(), chip: 1e5, ...x }), sanh = { baccarat: [200, 1000] };
  const ma = (cu, moi, s = sanh) => soi(cu, moi, { sanh: s }).map(x => x.ma), van = (last, dat, cu = {}) => v({ chip: 1e5 - dat, played: 1, log: [['baccarat', -dat]], live: { ...cu, baccarat: b(last, ['p', 'b']) } });
  assert.deepEqual(ma(v(), van({ p: 1400 }, 1400)), []); assert.deepEqual(ma(v(), van({ p: 200, t: 1000 }, 1200)), []);
  assert.deepEqual(ma(v(), van({ p: 50 }, 50)), ['dat_la']); assert.deepEqual(ma(v(), van({ p: 200, t: 10 }, 210)), ['dat_la']); assert.deepEqual(ma(v(), van({ p: 50 }, 50), {}), [], 'không giới hạn');
  const cu = v({ live: { baccarat: b({ p: 50 }) } });
  assert.deepEqual(ma(cu, van({ p: 50 }, 50)), ['dat_la'], 'Đặt lại mức cũ là ván mới');
  assert.deepEqual(ma(cu, v({ live: { baccarat: b({ p: 50 }) } })), []); assert.deepEqual(ma(cu, v({ live: { baccarat: { ...b({ p: 50 }), xem: 1 } } })), [], 'không có ván mới');
  assert.deepEqual(ma(cu, v({ chip: 1e5 - 100, played: 1, log: [['taixiu', -100]], live: { baccarat: { ...b({ p: 50 }), xem: 1 } } })), [], 'ván mới của trò khác');
  assert.deepEqual(ma(v(), van({ p: 50 }, 50), { baccarat: [50, 200, 1000] }), [], 'mức cũ còn trong 3 ngày (mucHop)');
});

test('pháo: mặc định, giá trị riêng, tỉ lệ trả = súng × bắt / giá', () => {
  const g = load(); assert.deepEqual(js(g.run("phaoCa('luoi')")), { gia: 2, bat: 2, nhip: 3, phi: 5000 }); assert.equal(g.run("phaoCa('poker')"), undefined);
  g.run("CFG.phao = { luoi: { gia: 4, bat: 3, nhip: 1, phi: 0 }, mientay: { gia: -1 } }"); assert.deepEqual(js(g.run("window.phaoCa('luoi')")), { gia: 4, bat: 3, nhip: 1, phi: 0 }); assert.equal(g.run("phaoCa('mientay').gia"), 2);
  const r = js(g.run("tiLePhao({ muc: { 'hu:luoi': { n: 100, x: 1, bat: true } }, ca: { luoi: { ds: [{ id: 'a', m: 2, chung: 477500 }, { id: 'b', m: 100, chung: 9550 }] } } }, 'luoi', { gia: 4, bat: 3 })")), gan = (a, b) => assert.ok(Math.abs(a - b) < 1e-9);
  gan(r.sung[1], .965); gan(r.phao[1], .955 * .75 + .01); assert.equal(r.tran, true);
});
