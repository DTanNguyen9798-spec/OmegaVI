const test = require('node:test'), assert = require('node:assert');
const { nap } = require('../maychoi.js'), { soi } = require('../soi.js');
const moi = "w = { chip: 1e9, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100; const ds = [], goc = settle; settle = (i, b, t) => { ds.push([i, b, t]); goc(i, b, t); };";
const tao = () => { const run = nap(); run(moi); return { run, J: c => JSON.parse(run(`JSON.stringify(${c})`)) }; };

test('tổng trả tính chính xác: mặc định 96%, quản trị đổi 85-99% vẫn đúng mức', () => {
  const { run } = tao();
  run('var dung = rnd');
  for (const p of [undefined, ...Array.from({ length: 29 }, (_, i) => 85 + i / 2)]) {
    run(`TILE.ap(${p === undefined ? '{}' : `{ caothe: ${p} }`})`);
    // Dem het 10.000 ket qua cua lan rut hang giai
    const rtp = run('(() => { let s = 0; for (let r = 0; r < 1e4; r++) { rnd = () => r; const k = ctHang(); s += k < 0 ? 0 : CT_HE[k]; } rnd = dung; return s / 1e4; })()');
    assert.ok(Math.abs(rtp - (p ?? 96) / 100) < 5e-5, `${p}: ${rtp}`);
    assert.ok(Math.abs(run('TILE.TRO.caothe.cua()[0][1]') - rtp) < 1e-9);
    if (p === undefined) assert.ok(rtp >= .94 && rtp <= .97);
  }
  run('TILE.ap({})'); assert.deepEqual(JSON.parse(run('JSON.stringify(CT_HE)')), [100, 25, 10, 5, 3, 2, 1]);
});

test('xếp ô đúng luật đã công bố; mọi loại hình và mọi ô được đối xử như nhau', () => {
  const { run } = tao();
  const N = 140000;
  for (const k of [-1, 0, 6]) {
    const dem = JSON.parse(run(`JSON.stringify((() => { const d = Array.from({ length: 9 }, () => Array(7).fill(0)), sai = [];
      for (let t = 0; t < ${N}; t++) { const o = ctXep(${k}), n = Array(7).fill(0); o.forEach((x, i) => { n[x]++; d[i][x]++; });
        if (o.length !== 9 || ctDoc(o) !== ${k} || n.some((v, i) => v > (i === ${k} ? 3 : 2))) sai.push(o); }
      return { d, sai: sai.length }; })())`));
    assert.equal(dem.sai, 0);
    for (const o of dem.d) o.forEach((v, x) => assert.ok(Math.abs(v / N - (k < 0 ? 1 / 7 : x === k ? 1 / 3 : 1 / 9)) < .006, `${k} hình ${x}: ${v / N}`));
  }
});

test('mua là chốt chip ngay; đóng rồi mở lại vẫn nguyên; mở không đụng chip; đang che không mua thêm', () => {
  const { run, J } = tao();
  run("PLAY.caothe(); var mua = $('ctMua').onclick; rnd = () => 0; mua()");
  assert.equal(run('JSON.stringify(ds)'), '[["caothe",100,10000]]'); assert.equal(run('w.chip'), 1e9 + 9900);
  assert.equal(run('w.live.caothe.mo'), false); assert.match(run("$('body').innerHTML"), /Chip: <b>999999900</, 'số dư chưa lộ tiền thưởng');
  run('mua()'); assert.equal(run('ds.length'), 1, 'thẻ còn che thì không mua thêm');
  const the = J('w.live.caothe');
  run('w = JSON.parse(JSON.stringify(w)); stake = 500; PLAY.caothe()');
  assert.deepEqual(J('w.live.caothe'), the);
  run("var mo = $('ctMoHet').onclick; mo(); mo(); ctMo(w.live.caothe)");
  assert.equal(run('w.live.caothe.mo'), true); assert.equal(run('ds.length'), 1); assert.equal(run('w.chip'), 1e9 + 9900);
  assert.match(run("$('body').innerHTML"), /Ba vương miện, x100/);
  run("w.chip = 5; w.live = {}; stake = 10; PLAY.caothe(); $('ctMua').onclick()");
  assert.equal(run('w.chip'), 5); assert.equal(run('Object.keys(w.live).length'), 0);
});

test('bấm đúp thật: không mở luôn thẻ vừa mua, không mua luôn thẻ mới sau khi mở', () => {
  const { run } = tao();
  run("var T = 1000; performance = { now: () => T }; const that = { isTrusted: true }; PLAY.caothe(); $('ctMua').onclick(that)");
  run("T = 1100; $('ctMoHet').onclick(that)"); assert.equal(run('w.live.caothe.mo'), false);
  run("T = 2000; $('ctMoHet').onclick(that); T = 2200; $('ctMua').onclick(that)"); assert.equal(run('ds.length'), 1);
  run("T = 3000; $('ctMua').onclick(that)"); assert.equal(run('ds.length'), 2);
});

test('nhiều ván với máy chơi: chip khớp sổ', () => {
  const { run } = tao();
  run('for (let i = 0; i < 3000; i++) MAY.CHOI.caothe()');
  assert.ok(run('ds.length === 3000 && w.chip === 1e9 + ds.reduce((s, x) => s + x[2] - x[1], 0)'));
});

const vi = J => ({ spins: 0, spun: '', free: 0, paid: 0, ...J('w') });
const sai = (a, b) => soi(a, b).map(x => x.ma);

test('soi Cào Thẻ: ván thật im (kể cả chip lẻ), thẻ sửa thì ghi', () => {
  const { run, J } = tao();
  run("TILE.ap({}); w.chip = 1e6; stake = 101; PLAY.caothe(); $('ctMua').onclick()"); // co van truoc de co ban cu
  for (const r of [0, 935, 2400, 9999]) {
    run(`$('ctMoHet').onclick()`);
    const a = vi(J); run(`rnd = n => n === 1e4 ? ${r} : 0; PLAY.caothe(); $('ctMua').onclick()`);
    assert.deepEqual(soi(a, vi(J)), [], String(r));
  }
  run("$('ctMoHet').onclick()"); const a = vi(J);
  run("rnd = n => n === 1e4 ? 9999 : 0; PLAY.caothe(); $('ctMua').onclick()");
  const b = vi(J); b.live.caothe.o = [0, 0, 0, 1, 1, 2, 2, 3, 3]; assert.ok(sai(a, b).includes('sai_ket_qua'));
  b.live.caothe.o = [0, 0, 0, 1, 1, 1, 2, 2, 3]; assert.ok(sai(a, b).includes('van_do'));
});

test('soi Leo Tháp: sập -bet, dừng floor hoặc ceil thì im; ghi lãi khác thì báo', () => {
  const nen = { spins: 0, spun: '', free: 0, paid: 0, chip: 10000, played: 0, log: [], prog: {}, live: {} };
  const xet = (g, net) => sai(nen, { ...nen, chip: 10000 + net, played: 1, log: [['leothap', net]], live: { leothap: { done: true, ...g } } });
  const h = n => Array.from({ length: n }, () => ({ c: 0, b: [1] }));
  const dung = back => ({ bet: 101, lv: 'vua', n: 1, h: h(1), back }); // 101 x 1,44 = 145,44
  assert.deepEqual(xet(dung(145), 44), []); assert.deepEqual(xet(dung(146), 45), []);
  assert.ok(xet(dung(147), 46).includes('sai_ket_qua')); assert.ok(xet(dung(145), 45).includes('sai_ket_qua'));
  const sap = { bet: 100, lv: 'de', n: 0, h: [{ c: 0, b: [0] }], fell: true, back: 0 };
  assert.deepEqual(xet(sap, -100), []); assert.ok(xet(sap, 28).includes('sai_ket_qua'));
  // Muc dat lon: he so phai tinh y het tro choi
  const { run } = tao();
  for (const lv of ['de', 'vua', 'kho', 'ac']) for (let n = 1; n <= 8; n++) {
    const back = Math.floor(1e7 * run(`ltMul('${lv}', ${n})`));
    assert.ok(!xet({ bet: 1e7, lv, n, h: h(n).map(x => ({ c: 0, b: [] })), back }, back - 1e7).includes('sai_ket_qua'), lv + n);
  }
});
