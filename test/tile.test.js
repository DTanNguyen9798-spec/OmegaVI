const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { nap, moLuong } = require('../maychoi.js');
const run = nap(), J = c => JSON.parse(run(`JSON.stringify(${c})`));
const IDS = J('Object.keys(TILE.TRO)'), tatCa = p => run(`TILE.ap(Object.fromEntries(Object.keys(TILE.TRO).map(k => [k, ${p}])))`);
const ANH = 'JSON.stringify([XD, PK, TB, SB_SINGLE, SB_TABS, KN_PAY, BN_OUT, SL_DL, SL_TT, QY_CB, QY_MV, QY_RB, QY_XK, QY_MVVAL, Object.values(RV).map(x => x[2]), Object.values(SB).map(x => x.m), Object.values(QY).map(x => x.rtp), TILE.bang()])';

test('mọi trò: chỉnh được hoặc nói rõ lý do không', () => {
  assert.deepEqual([...IDS, ...J('Object.keys(TILE.KHONG)')].sort(), [...J('GAMES.map(g => g.id)'), 'longhoni'].sort()); // longhoni: chi ban DEV, khong nam trong GAMES
  assert.deepEqual(J('Object.keys(TILE.KHONG)').sort(), ['demla', 'lieng', 'maubinh', 'phom', 'tienlen', 'xidach']);
});
test('đặt rồi về mặc định thì mọi bảng trả y như cũ', () => {
  const cu = run(ANH); tatCa(88); assert.notEqual(run(ANH), cu); tatCa(97.5); run('TILE.ap({})'); assert.equal(run(ANH), cu);
  for (const x of ['84', '99.5', '90.3', '"95"', 'null', 'NaN']) { tatCa(x); assert.equal(run(ANH), cu, x); }
});
test('công thức: tỉ lệ từng cửa sát mức đặt ở mọi mức', () => {
  for (let p = 85; p <= 99; p += .5) {
    tatCa(p);
    for (const [id, cua] of Object.entries(J('TILE.bang()'))) for (const [ten, v] of cua) {
      if (id === 'caothap') { assert.ok(v * 100 > p - .01 && v < 1, `${p} ${ten} ${v}`); continue; } // co san x1.01 nen la qua an toan cao hon muc
      if (id === 'samloc' && !ten.startsWith('Người chơi giỏi')) { assert.ok(v * 100 < p, `${p} ${ten} ${v}`); continue; } // bai doi khang: muc la cua nguoi gioi nhat do duoc, cac kieu khac thap hon
      assert.ok(Math.abs(v * 100 - p) < 1, `${id} ${p} ${ten}: ${v * 100}`);
    }
  }
  run('TILE.ap({})');
});
test('mô phỏng bằng chính mã trò: đo được đúng mức đặt', () => {
  // So voi cong thuc, cho lech 5 lan khoang tin cay de khong bao gia
  for (const [id, muc, van] of [['taixiu', 90, 6e4], ['baucua', 90, 4e4], ['longho', 98, 6e4], ['caothap', 90, 5e4], ['dieu', 88, 8e4], ['hainhip', 98, 4e4], ['luoi', 90, 2e4], ['thabi', 90, 4e4], ['denlong', 90, 5e4], ['xuongkeo', 90, 3e4], ['khobau', 90, 3e4], ['thuyen', 90, 3e4]]) {
    const r = J(`MAY.thu('${id}', ${muc}, ${van}, 20000)`), them = ['khobau', 'thuyen', 'hainhip', 'caothap'].includes(id) ? .012 : 0;
    assert.ok(Math.abs(r.ti - muc / 100) < r.sai * 2.5 + them, `${id} ${muc}: ${r.ti} ±${r.sai}, ${r.van} ván`);
  }
  run('TILE.ap({})');
});
test('không theo người chơi, số dư hay lịch sử', () => {
  const ma = fs.readFileSync(path.join(__dirname, '../g/tile.js'), 'utf8');
  assert.doesNotMatch(ma, /w\.(chip|log|played|free|paid|prog)/);
  const m = chip => J(`(w = { chip: ${chip}, live: {}, log: [['taixiu', 1e6]], prog: {}, played: 5 }, TILE.ap({ taixiu: 90, thuyen: 90 }), [tile('taixiu'), tile('thuyen')])`);
  assert.deepEqual(m(10), m(1e12)); run('TILE.ap({})');
});
test('ván dở giữ mức lúc bắt đầu; ván cũ chưa ghi mức thì giữ mặc định', () => {
  run("w = { chip: 1e6, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100; TILE.ap({ thuyen: 90, khobau: 90 }); PLAY.thuyen(); $('sail').onclick(); kbStart(100, 3)");
  assert.equal(run('w.live.thuyen.tile'), 90); const a = J("[tvMul('vua', 3), kbMul(3, 3)]");
  run('TILE.ap({ thuyen: 98, khobau: 98 })'); assert.deepEqual(J("[tvMul('vua', 3), kbMul(3, 3)]"), a);
  run('w.live = {}'); assert.notDeepEqual(J("[tvMul('vua', 3), kbMul(3, 3)]"), a);
  run('w.live = { khobau: { bet: 100, n: 3, traps: [0, 1, 2], open: [] } }'); assert.equal(run('kbMul(3, 1)'), Math.floor(96 * 25 / 22));
  run('w.live = {}; TILE.ap({})');
});
test('làm tròn chip lẻ không lệch, số nguyên thì giữ nguyên', () => {
  assert.equal(run('[...Array(500)].every(() => tron(19.0000000001) === 19 && tron(7) === 7)'), true);
  const tb = run('(() => { let s = 0; for (let i = 0; i < 2e5; i++) s += tron(9.3); return s / 2e5; })()'); assert.ok(Math.abs(tb - 9.3) < .006, String(tb));
});
test('mọi trò, mọi ván: chip vào ra khớp số đếm', () => {
  for (const muc of [undefined, 91.5]) {
    run('w = { chip: 1e8, live: {}, log: [], prog: {}, played: 0, calm: true }'); if (muc) tatCa(muc);
    run('for (const id in MAY.CHOI) for (let i = 0; i < 40; i++) { stake = [10, 50, 100][i % 3]; MAY.CHOI[id](); }');
    const so = J('w.so'); assert.equal(Object.keys(so).length, require('../server.js').GAMES.length);
    assert.equal(run('w.chip'), 1e8 + Object.values(so).reduce((s, [d, t]) => s + t - d, 0)); assert.ok(Object.values(so).every(x => x.every(Number.isSafeInteger)));
  }
  run('TILE.ap({})');
});
test('luồng phụ: xem trước và chơi cho máy', async t => {
  const l = moLuong(); t.after(() => l.dong());
  const x = await l.goi('xem', { id: 'taixiu', muc: 90, van: 500, ms: 2000 }); assert.equal(x.thu.van, 500); assert.ok(Math.abs(x.cua[0][1] - .9) < .01);
  const vi = JSON.stringify({ chip: 5000, live: {}, log: [], prog: {}, played: 0 }), [[pid, ver, w]] = await l.goi('choi', { tile: {}, tro: ['taixiu', 'keno'], ds: [[7, 3, vi]], n: 5 });
  const o = JSON.parse(w); assert.deepEqual([pid, ver, o.played], [7, 3, 5]);
  await assert.rejects(l.goi('xem', { id: 'khongco', van: 1, ms: 1 }));
});

test('nhiều cửa, mức cược lẻ: làm tròn riêng từng cửa, chỉ lên hoặc xuống đúng 1 chip', () => {
  const r = nap(), j = c => JSON.parse(r(`JSON.stringify(${c})`));
  r("TILE.ap({ xocdia: 91.5, roulette: 91.5, baccarat: 91.5, longho: 91.5 })");
  const XD = j('Object.fromEntries(Object.entries(XD).map(([k, v]) => [k, v[1]]))'), OUT = j('Object.fromEntries(Object.entries(BN_OUT).map(([k, v]) => [k, v[1]]))');
  const he = (id, k) => +r(`TILE.heLive('${id}', '${k}')`).slice(1).replace(',', '.');
  // [trò, cược, kết quả, các phần được làm tròn riêng, phần trả cố định]
  const ca = [
    ['xocdia', { chan: 15, do4: 13, le: 99 }, { d: [1, 1, 1, 1] }, [15 * XD.chan, 13 * XD.do4], 0],
    ['roulette', { red: 15, d1: 13, n1: 11, black: 99 }, { n: 1 }, [15 * OUT.red, 13 * OUT.d1, 11 * 33.9], 0],
    ['baccarat', { p: 15, b: 13, t: 11 }, { win: 't' }, [11 * he('baccarat', 't')], 28],
    ['baccarat', { p: 15, b: 13 }, { win: 'b' }, [13 * he('baccarat', 'b')], 0],
    ['longho', { d: 15, t: 13, h: 11 }, { win: 'h' }, [11 * he('longho', 'h')], 13],
  ];
  for (const [id, b, kq, phan, codinh] of ca) {
    // so ngau nhien ep ve hai dau: 0 thi moi phan le deu len, lon nhat thi deu xuong
    const tra = x => { r(`crypto = { getRandomValues: a => (a[0] = ${x}, a) }`); return r(`TILE.ban('${id}', ${JSON.stringify(b)}, ${JSON.stringify(kq)})`); };
    assert.ok(phan.some(p => Math.abs(p - Math.round(p)) > .01), `${id}: ca thử phải có chip lẻ`);
    assert.equal(tra(0), codinh + phan.reduce((s, p) => s + Math.ceil(p - 1e-6), 0), `${id} lên`);
    assert.equal(tra(2 ** 32 - 1), codinh + phan.reduce((s, p) => s + Math.floor(p + 1e-6), 0), `${id} xuống`);
  }
});
