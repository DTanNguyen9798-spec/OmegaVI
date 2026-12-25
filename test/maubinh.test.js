// Mau Binh: suc tung chi, binh lung, luat xep cua nha cai, tra chip, nguoi choi gioi nhat thu duoi 100%, van do, may chu DEV, soi.js
const test = require('node:test'), assert = require('node:assert'), crypto = require('node:crypto'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { load } = require('./load.js'), { do_, nhaCai, lapBang } = require('./maubinh-do.js');
const g = load('g/maubinh.js'), J = c => JSON.parse(g.run(`JSON.stringify(${c})`)), S = JSON.stringify;
// 'As Kh': bac va chat (s bich, c chuon, d ro, h co)
const la = s => s.split(' ').map(x => ['23456789TJQKA'.indexOf(x[0]) + 2, 'scdh'.indexOf(x[1])]);
const v = s => g.run('mbXet')(la(s)), ten = s => J(`MB_LOAI[mbXet(${S(la(s))}) >> 20]`);

test('sức từng chi: đúng loại, đúng thứ tự, so được chi 3 lá với chi 5 lá', () => {
  const day = [['5s 3h 2d', 'Mậu thầu'], ['7s 5h 4d 3c 2s', 'Mậu thầu'], ['As Kh Jd', 'Mậu thầu'], ['As Kh Jd 3c 2s', 'Mậu thầu'], ['2s 2h Ad', 'Đôi'], ['9s 9h Kd', 'Đôi'], ['9d 9c Kh 3s 2s', 'Đôi'], ['Ts Th 2d', 'Đôi'],
    ['3s 3h 2d 2c 4s', 'Hai đôi'], ['As Ah 2d 2c 3s', 'Hai đôi'], ['2s 2h 2d', 'Ba lá'], ['As Ah Ad 3s 2s', 'Ba lá'], ['As 2h 3d 4c 5s', 'Sảnh'], ['2s 3h 4d 5c 6s', 'Sảnh'], ['Ts Jh Qd Kc As', 'Sảnh'],
    ['7s 5s 4s 3s 2s', 'Thùng'], ['As Ks Qs Js 9s', 'Thùng'], ['2s 2h 2d As Ah', 'Cù lũ'], ['3s 3h 3d 2s 2h', 'Cù lũ'], ['2s 2h 2d 2c As', 'Tứ quý'], ['Ah 2h 3h 4h 5h', 'Thùng phá sảnh'], ['Th Jh Qh Kh Ah', 'Thùng phá sảnh']];
  for (const [s, t] of day) assert.equal(ten(s), t, s);
  day.reduce((a, b) => (assert.ok(v(b[0]) > v(a[0]), `${a[0]} < ${b[0]}`), b));
  assert.equal(v('As Kh Jd 3c 2s'), v('Ad Kc Jh 3s 2d'), 'không so chất');
});

test('sức chi 5 lá: đếm đủ 2.598.960 bộ, số bộ từng loại đúng như tính tay', () => {
  const xet = g.run('mbXet'), bo = Array.from({ length: 52 }, (_, i) => [2 + (i >> 2), i & 3]), dem = Array(9).fill(0);
  for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) for (let c = b + 1; c < 52; c++) for (let d = c + 1; d < 52; d++) for (let e = d + 1; e < 52; e++) dem[xet([bo[a], bo[b], bo[c], bo[d], bo[e]]) >> 20]++;
  assert.deepEqual(dem, [1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40]);
});

test('nhà cái: không bao giờ lủng, đủ 13 lá, đúng cách có tổng điểm lớn nhất, không phụ thuộc thứ tự lá; bản nhanh của phép đo y hệt', () => {
  const xet = g.run('mbXet'), bang = g.run('mbBang'), goi = g.run('mbGoiY'); lapBang();
  for (let i = 0; i < 150; i++) {
    const h = J('deck().slice(0, 13)'), c = goi(h), s = c.map(xet), diem = s.reduce((t, x, k) => t + bang[k][x >> 16], 0);
    assert.deepEqual(c.map(x => x.length), [3, 5, 5]); assert.equal(new Set(c.flat().map(String)).size, 13); assert.ok(c.flat().every(x => h.some(y => S(x) === S(y))));
    assert.ok(s[0] <= s[1] && s[1] <= s[2]);
    assert.deepEqual([...goi([...h].reverse()).map(xet)], [...s]);
    assert.deepEqual([...nhaCai(h.map(([r, k]) => (r - 2) * 4 + k).sort((a, b) => a - b))], [...s]);
    // vet can bang cach khac: chon thang tung la, khong qua mbCach
    if (i < 3) {
      let to = -1; const chon = (n, tu, ds, fn) => { if (!n) return fn(ds); for (let k = tu; k <= 13 - n; k++) chon(n - 1, k + 1, [...ds, k], fn); };
      chon(3, 0, [], d => { const con = [...Array(13).keys()].filter(k => !d.includes(k)), vd = xet(d.map(k => h[k])); chon(5, 3, [], x => { const gi = x.map(k => con[k - 3]), cu = con.filter(k => !gi.includes(k)), vg = xet(gi.map(k => h[k])), vc = xet(cu.map(k => h[k])); if (vd <= vg && vg <= vc) to = Math.max(to, bang[0][vd >> 16] + bang[1][vg >> 16] + bang[2][vc >> 16]); }); });
      assert.equal(diem, to);
    }
  }
});

const ME = la('Ac Ks 9d 9h 8h 5c 5d Th Jc Qs Kd Ah 2s');
test('chốt bài: binh lủng, cách xếp sai thì không chốt; bằng nhau nhà cái ăn; trả đúng bảng, làm tròn xuống', () => {
  const chot = (me, cai, xep, bet = 100) => J(`(() => { const x = { bet: ${bet}, me: ${S(me)}, cai: ${S(cai)}, xep: [], done: false }; const back = mbChot(x, ${S(xep)}); return { ...x, back2: back }; })()`), thang = [...Array(13).keys()];
  const manh = la('As Ah Qs 7s 7d 7c 2s 2c 9d Td Jd Qd Kd'), yeu = la('2h 3d 4s 3c 3h 5h 6s 8c 4c 4h 6d 8s Th');
  const x = chot(manh, yeu, thang); assert.equal(J(`mbLung(mbChi(${S(manh)}, ${S(thang)}))`), ''); assert.deepEqual(x.an, [1, 1, 1]); assert.equal(x.back2, 210); assert.equal(x.back, 210); assert.ok(x.done);
  assert.equal(chot(manh, yeu, thang, 55).back, Math.floor(55 * 2.1));
  // cung bac, khac chat: ca ba chi bang nhau, nha cai an het
  const goi = J(`mbGoiY(${S(ME)})`).flat(), doiChat = goi.map(([r, s]) => [r, (s + 2) % 4]), hoa = chot(goi, doiChat, thang); assert.deepEqual(hoa.an, [0, 0, 0]); assert.equal(hoa.back2, 0);
  const lung = [0, 1, 2, 8, 9, 10, 11, 12, 3, 4, 5, 6, 7]; assert.match(J(`mbLung(mbChi(${S(manh)}, ${S(lung)}))`), /^Binh lủng/);
  for (const xep of [lung, thang.slice(1), [...thang.slice(0, 12), 0], [...thang.slice(0, 12), 13], [...thang.slice(0, 12), '12'], null, 'x', {}]) { const r = chot(manh, yeu, xep); assert.equal(r.back2, null, S(xep)); assert.ok(!r.done); }
  assert.deepEqual([0, 1, 2, 3].map(n => J(`mbTra(100, ${n})`)), [0, 60, 120, 210]);
});

test('người xếp giỏi nhất thu dưới 100%, gợi ý thu trên 90% (đo đủ: test/maubinh-do.js)', () => {
  const r = do_(3, 700, 6000, 7), b = r.bang[0];
  assert.ok(b.tren.tb < 99 && b.tren.tb >= b.duoi.tb && b.tren.tb > b.goiY.tb, S(b)); assert.ok(b.goiY.tb > 90 && b.goiY.tb < 96, S(b));
});

test('màn chơi ở máy khách: chia trừ chip một lần, ván dở giữ nguyên bài, gợi ý rồi chốt trả đúng', () => {
  const { nap } = require('../maychoi.js'), run = nap(), W = () => JSON.parse(run('JSON.stringify(w)'));
  run("w = { chip: 1000, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100; PLAY.maubinh(); $('deal').onclick()");
  const a = W(); assert.equal(a.chip, 900); assert.equal(a.live.maubinh.done, false); assert.equal(new Set([...a.live.maubinh.me, ...a.live.maubinh.cai].map(String)).size, 26);
  run("$('deal').onclick(); w = JSON.parse(JSON.stringify(w)); PLAY.maubinh()"); assert.deepEqual(W().live, a.live); assert.equal(W().chip, 900);
  run("PLAY.maubinh(); $('mbGoi').onclick()"); const b = W(); assert.deepEqual(b.live.maubinh.me, a.live.maubinh.me); assert.equal(run('mbLung(mbChi(w.live.maubinh.me, w.live.maubinh.xep))'), '');
  run("globalThis.nutCu = $('mbChot').onclick; nutCu()"); const c = W(); assert.ok(c.live.maubinh.done); assert.equal(c.chip, 900 + c.live.maubinh.back); assert.deepEqual(c.log[0], ['maubinh', c.live.maubinh.back - 100]);
  run('nutCu()'); assert.equal(W().chip, c.chip, 'bấm lại không trả hai lần');
});

test('máy chủ DEV: chia và giữ chip; bài nhà cái kín tới khi chốt; binh lủng, cách xếp sai bị từ chối mà ván còn nguyên; gửi lại không tính hai lần', async t => {
  const { taoDev } = require('../dev.js'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-mb-')), app = taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const port = app.server.address().port;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin: `http://127.0.0.1:${port}`, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && S(body));
  });
  const dk = await goi('POST', 'register', { name: 'lan_mb', pass: 'mat-khau-thu-1' }), id = dk.json.user.id; let ver = dk.json.ver, chip = 100000;
  app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip, id);
  const w = () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w);
  const dat = async (cuoc, ma = crypto.randomUUID()) => { const r = await goi('POST', 'choi', { uid: id, ver, ma, tro: 'maubinh', cuoc }, dk.ck); if (r.json.ver) ver = r.json.ver; return r; };
  for (let i = 0; i < 25; i++) {
    const m = await dat({ viec: 'mo', muc: 100 }); assert.equal(m.status, 200, S(m.json)); const g0 = m.json.kq.live;
    assert.ok(!g0.done); assert.deepEqual(g0.cai, Array(13).fill(null)); assert.ok(!('caiChi' in g0) && !('an' in g0)); assert.equal(w().chip, chip - 100); assert.deepEqual(w().live.maubinh.cai, Array(13).fill(null));
    const b = { van: g0.van, buoc: g0.buoc }, xep = J(`mbGoiY(${S(g0.me)})`).flat().map(c => g0.me.findIndex(x => S(x) === S(c))), lung = [...xep.slice(8), ...xep.slice(0, 8)];
    if (J(`mbLung(mbChi(${S(g0.me)}, ${S(lung)}))`)) assert.equal((await dat({ viec: 'chot', ...b, xep: lung })).status, 400);
    for (const x of [undefined, xep.slice(1), [...xep.slice(1), xep[1]]]) assert.equal((await dat({ viec: 'chot', ...b, xep: x })).status, 400);
    assert.equal(w().chip, chip - 100); assert.ok(!w().live.maubinh.done);
    const ma = crypto.randomUUID(), r = await dat({ viec: 'chot', ...b, xep }, ma); assert.equal(r.status, 200, S(r.json)); const x = r.json.kq.live;
    assert.ok(x.done); assert.equal(x.cai.filter(Boolean).length, 13); assert.deepEqual(x.xep, xep); assert.deepEqual(x.caiChi, J(`mbGoiY(${S(x.cai)})`)); assert.equal(x.back, [0, 60, 120, 210][x.an[0] + x.an[1] + x.an[2]]);
    chip += x.back - 100; assert.equal(w().chip, chip); assert.equal((await dat({ viec: 'chot', ...b, xep }, ma)).json.lap, true); assert.equal(w().chip, chip);
  }
  assert.equal(w().played, 25); assert.equal(app.q('SELECT SUM(tra - dat) s FROM choi_van').get().s, chip - 100000);
});

test('soi.js: ván thật thì im; đổi bài, khai ăn thêm chi, chốt binh lủng thì bị ghi', () => {
  const { soi } = require('../soi.js'), W = x => ({ chip: 0, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 0, log: [], prog: {}, live: {}, ...x }), DAU = 1e5;
  const van = (sua = () => {}, muc = 100) => {
    const a = J(`(globalThis.x = mbMoi(${muc}, deck()))`), b = JSON.parse(g.run('mbChot(x, (c => c.flat().map(y => x.me.indexOf(y)))(mbGoiY(x.me))); JSON.stringify(x)')); if (sua(b, a) === false) return null;
    return soi(W({ chip: DAU - muc, live: { maubinh: a } }), W({ chip: DAU + b.back - muc, played: 1, log: [['maubinh', b.back - muc]], live: { maubinh: b } }), {}).map(x => x.ma);
  };
  for (let i = 0; i < 60; i++) for (const muc of [100, 55]) assert.deepEqual(van(undefined, muc), []);
  for (let i = 0; i < 15; i++) {
    for (const f of [b => { const k = b.an.indexOf(0); if (k < 0) return false; b.an[k] = 1; b.back = [0, 60, 120, 210][b.an.reduce((x, y) => x + y)]; }, b => { [b.me[0], b.cai[0]] = [b.cai[0], b.me[0]]; }, b => { b.me[0] = b.me[1]; }, b => { b.xep = [...b.xep.slice(8), ...b.xep.slice(0, 8)]; if (!J(`mbLung(mbChi(${S(b.me)}, ${S(b.xep)}))`)) return false; }]) {
      const r = van(f); if (r) assert.ok(r.includes('van_do'), S(r));
    }
  }
});

test('ván hỏng của người này không làm bộ soi báo oan người khác', () => {
  const g = load('g/maubinh.js'), ra = g.run(`(() => { const v = [[14, 0], [14, 1], [13, 0], [9, 0], [7, 2]], truoc = mbXet(v); try { mbXet([[14, 0], [14, 1], null, [3, 0], [2, 0]]); } catch {} return [truoc, mbXet(v)]; })()`); assert.equal(ra[0], ra[1]);
  const doc = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'soi.js'), 'utf8'); assert.match(doc, /if \(!mbLa\(g\.me\) \|\| !mbLa\(g\.cai\)\) return null/);
});
