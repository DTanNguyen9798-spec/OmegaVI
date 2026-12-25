// May 5 cap cua DEV: danh dung luat, khong nhin bai nguoi khac, cap goc y het ban choi, hoc va dat lai, van bi ep khong tinh
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const http = require('node:http'), os = require('node:os'), crypto = require('node:crypto');
const { nap } = require('../maychoi.js'), { tuHoc } = require('../dev/maycap.js');
const { taoDev } = require('../dev.js'), { setAdmin } = require('../server.js'), { hopLuat, NHIEU } = require('../choi.js');
const run = nap();
run(fs.readFileSync(path.join(__dirname, '../dev/maycap-luat.js'), 'utf8'));
run(`var xao = () => { const d = capBo(); for (let i = 51; i; i--) { const j = rnd(i + 1); [d[i], d[j]] = [d[j], d[i]]; } return d; };
  var mayNhin = (N, cap) => { let sai = 0, n = 0;
    for (let t = 0; t < N; t++) { const a = tlNew(100, null, xao().map(tlCode));
      while (!a.done) { const p = a.turn, b = structuredClone(a), an = [0, 1, 2, 3].filter(q => q !== p).flatMap(q => b.hands[q]).reverse();
        for (const q of [0, 1, 2, 3]) if (q !== p) b.hands[q] = an.splice(0, b.hands[q].length);
        const x = capTl(a, p, cap), y = capTl(b, p, cap); n++; if (String(x) !== String(y)) sai++; if (!tlApply(a, p, x)) return 'nuoc loi'; } }
    return [sai, n > 20]; };
  var phom = (N, cap) => { let n = 0;
    for (let t = 0; t < N; t++) { const g = pmDeal(100, t % 4, xao());
      for (let i = 0; !g.done && i < 100; i++) { capPm(g, cap); n++; }
      if (!g.done || new Set([...g.stock, ...g.hands.flat(), ...g.discards.flat(), ...g.melds.flat(2)].map(pmKey)).size !== 52) return 'van hong'; }
    return n > 0; };`);

test('năm cấp Tiến Lên đi đúng luật và không nhìn bài người khác', () => {
  for (let cap = 1; cap <= 5; cap++) assert.deepEqual(JSON.parse(run(`JSON.stringify(mayNhin(${cap === 5 ? 3 : 8}, ${cap}))`)), [0, true], `cấp ${cap}`);
});

test('năm cấp Phỏm đánh trọn ván; cấp 4, 5 không nhìn bài người khác hay nọc', () => {
  for (let cap = 1; cap <= 5; cap++) assert.equal(run(`phom(${cap > 3 ? 3 : 20}, ${cap})`), true, `cấp ${cap}`);
  assert.equal(run(`(() => { for (let t = 0; t < 6; t++) { const a = pmDeal(100, 1, xao());
    for (let i = 0; !a.done && i < 100; i++) { const p = a.turn, b = structuredClone(a), an = [...b.stock, ...b.hands.filter((h, q) => q !== p).flat()].reverse();
      b.hands = b.hands.map((h, q) => q === p ? h : [...h.filter(c => a.eaten[q].some(x => pmKey(x) === pmKey(c))), ...an.splice(0, h.length - h.filter(c => a.eaten[q].some(x => pmKey(x) === pmKey(c))).length)]);
      b.stock = an.splice(0);
      const x = capPm(a, t < 3 ? 4 : 5), y = capPm(b, t < 3 ? 4 : 5); if (x.type !== y.type || (x.type === 'out' && pmKey(x.c) !== pmKey(y.c))) return 'khac ' + x.type; } } return 'giong'; })()`), 'giong');
});

test('năm cấp Sâm Lốc đi đúng luật; đổi bài người khác không đổi nước đi, cả lúc báo Sâm; cấp gốc y bản chơi', () => {
  run(`var smThu = (N, cap, th) => { let sai = 0, n = 0, het = 0;
    for (let t = 0; t < N; t++) { const a = smNew(100, t % 4, xao().map(tlCode), t + 1);
      while (!a.done) { const p = a.turn, b = structuredClone(a), an = [0, 1, 2, 3].filter(q => q !== p).flatMap(q => b.hands[q]).reverse();
        for (const q of [0, 1, 2, 3]) if (q !== p) b.hands[q] = tlSort(an.splice(0, b.hands[q].length));
        const goc = cap === CAP_GOC.samloc && !th && structuredClone(a);
        const x = capSmDi(a, cap, th), y = capSmDi(b, cap, th); n++; if (!x) return 'nuoc loi';
        if (String(x.bao) !== String(y?.bao) || String(x.cards) !== String(y?.cards)) sai++;
        if (goc) { const z = smMay(goc); if (String(x.bao) !== String(z.bao) || String(x.cards) !== String(z.cards)) return 'khac ban choi'; } }
      het++; }
    return [sai, n > 20, het === N]; };`);
  for (let cap = 1; cap <= 5; cap++) assert.deepEqual(JSON.parse(run(`JSON.stringify(smThu(${cap > 3 ? 3 : 20}, ${cap}))`)), [0, true, true], `cấp ${cap}`);
  assert.deepEqual(JSON.parse(run('JSON.stringify(smThu(10, 3, { chan: .5, bo: .3, heo: .5 }))')), [0, true, true], 'tham số đã học');
});

test('tự đấu trả về tham số trong khoảng và đủ số ván', () => {
  for (const tro of ['tienlen', 'samloc', 'phom']) {
    const th = JSON.parse(run(`JSON.stringify(CAP_TH.${tro})`)), r = tuHoc({ tro, cap: 3, th, van: 60, chan: null, hat: 5 }, nap);
    assert.equal(r.van, 60); assert.deepEqual(Object.keys(r.th), Object.keys(th)); assert.ok(Object.values(r.th).every(v => v >= 0 && v <= 60));
  }
});

test('quản trị chỉnh cấp từng ghế; ván thật được cộng vào thống kê, ván ép bài thì không; đặt lại được', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-maycap-')), app = taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(method === 'GET' ? undefined : JSON.stringify(body));
  });
  await setAdmin(app, 'quan_tri', 'mat-khau-quan-tri-1');
  const qt = (await goi('POST', 'admin/login', { name: 'quan_tri', pass: 'mat-khau-quan-tri-1' })).ck;
  const d = await goi('POST', 'register', { name: 'nguoi_1', pass: 'mat-khau-thu-1' }), id = d.json.user.id;
  await goi('POST', 'dev/chip', { viec: 'credit', pid: id, loai: 'chip', so: 100000, key: 'cap-chip-01' });
  const choi = async (tro, cuoc) => (await goi('POST', 'choi', { uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, ma: crypto.randomUUID(), tro, cuoc }, d.ck)).json;
  const bang = async () => (await goi('GET', 'admin/maycap', null, qt)).json.tro.find(x => x.tro === 'tienlen');
  assert.notEqual((await goi('GET', 'admin/maycap', null, d.ck)).status, 200, 'người chơi không vào được');
  assert.deepEqual((await bang()).ghe, [5, 5, 5]);
  assert.equal((await goi('POST', 'admin/maycap/dat', { tro: 'tienlen', ghe: [1, 2, 9] }, qt)).status, 400);
  assert.equal((await goi('POST', 'admin/maycap/dat', { tro: 'tienlen', ghe: [1, 2, 3] }, qt)).status, 200);
  assert.deepEqual((await goi('GET', 'dev/maycap', null)).json.tienlen.ghe, [1, 2, 3]);
  // Người chơi cứ đánh lá nhỏ nhất hợp lệ hoặc bỏ lượt tới hết ván
  const run = hopLuat('({ tlLegal, smBeats, smType })');
  const motVan = async () => {
    let r = await choi('tienlen', { viec: 'mo', muc: 100 });
    for (let i = 0; !r.kq.live.done && i < 60; i++) {
      const g = r.kq.live, l = run.tlLegal(g.hands[0], g.table, g.must);
      r = await choi('tienlen', l.length ? { viec: 'danh', van: g.van, buoc: g.buoc, la: [...l[0]] } : { viec: 'bo', van: g.van, buoc: g.buoc });
    }
    assert.ok(r.kq.live.done);
    return i => r;
  };
  let n = 0;
  while (!n) { await motVan(); n = (await bang()).hoc.reduce((s, h) => s + h.that, 0); } // ván tới trắng không tính
  assert.equal(n, 3);
  assert.deepEqual((await bang()).hoc.map(h => h.that), [1, 1, 1, 0, 0]);
  // Ép bài ván sau qua trang Bàn bài: không cộng
  await goi('POST', 'dev/ban/nhip', { ban: 'may00001-tienlen', tro: 'tienlen', tt: {}, may: true, nguoi: 'nguoi_1' }, d.ck);
  await goi('POST', 'admin/ban/vao', { ban: 'may00001-tienlen' }, qt);
  await goi('POST', 'admin/ban/che', { ban: 'may00001-tienlen', tu: false }, qt);
  assert.equal((await goi('POST', 'admin/ban/dat', { ban: 'may00001-tienlen', ghe: { 0: { la: [[9, 0]] } } }, qt)).status, 200);
  await goi('POST', 'dev/ban/nhip', { ban: 'may00001-tienlen', tro: 'tienlen', tt: {}, may: true, nguoi: 'nguoi_1' }, d.ck);
  await motVan();
  assert.equal((await bang()).hoc.reduce((s, h) => s + h.that, 0), 3);
  assert.equal((await goi('POST', 'admin/maycap/datlai', { tro: 'tienlen' }, qt)).status, 200);
  assert.equal((await bang()).hoc.reduce((s, h) => s + h.that, 0), 0);
  // Sâm Lốc: cùng cách; máy ở cấp đã chọn đi nước (cả trong luồng phụ) và ván thật được cộng
  const sam = async () => (await goi('GET', 'admin/maycap', null, qt)).json.tro.find(x => x.tro === 'samloc');
  assert.deepEqual((await sam()).ghe, [5, 5, 5]);
  assert.equal((await goi('POST', 'admin/maycap/dat', { tro: 'samloc', ghe: [1, 2, 3] }, qt)).status, 200);
  const choiSam = async r => {
    for (let i = 0; !r.kq.live.done && i < 60; i++) {
      const g = r.kq.live, to = { van: g.van, buoc: g.buoc };
      const l = g.hoi || !g.table ? null : run.tlLegal(g.hands[0], g.table, null).find(c => run.smBeats(run.smType(c), run.smType(g.table)));
      r = await choi('samloc', g.hoi ? { viec: 'khong', ...to } : !g.table ? { viec: 'danh', ...to, la: [Math.min(...g.hands[0])] } : l ? { viec: 'danh', ...to, la: [...l] } : { viec: 'bo', ...to });
    }
    assert.ok(r.kq.live.done);
  };
  for (let v = 0; v < 20 && !(await sam()).hoc.some(h => h.that); v++) await choiSam(await choi('samloc', { viec: 'mo', muc: 100 }));
  assert.deepEqual((await sam()).hoc.map(h => h.that), [1, 1, 1, 0, 0]);
  // Đổi cấp khi ván đã chia mà máy chưa đi nước nào: ván đang dở giữ cấp lúc chia, ván sau mới theo cấp mới
  let r; do { r = await choi('samloc', { viec: 'mo', muc: 100 }); } while (r.kq.live.done);
  assert.equal(r.kq.live.hoi, 1); assert.equal(r.kq.live.capMay, undefined);
  assert.equal((await goi('POST', 'admin/maycap/dat', { tro: 'samloc', ghe: [2, 2, 2] }, qt)).status, 200);
  await choiSam(r);
  assert.deepEqual((await sam()).hoc.map(h => h.that), [2, 2, 2, 0, 0]);
  // Ván có quản trị ngồi ghế máy đánh thay (choi.js ghi canThiep) không tính vào thống kê
  const vanCuoi = them => ({ ...hopLuat('smNew')(100, 0, [...Array(52).keys()], 1), done: false, white: undefined, hoi: 0, turn: 0, hands: [[0], [4], [8], [12]], capMay: [null, 2, 2, 2], ...them });
  assert.notEqual(NHIEU.samloc.viec.danh(vanCuoi({ canThiep: true }), { la: [0] }), null);
  assert.deepEqual((await sam()).hoc.map(h => h.that), [2, 2, 2, 0, 0]);
  assert.notEqual(NHIEU.samloc.viec.danh(vanCuoi(), { la: [0] }), null);
  assert.deepEqual((await sam()).hoc.map(h => h.that), [2, 5, 2, 0, 0]);
});
