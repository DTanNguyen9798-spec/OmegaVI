const test = require('node:test'), assert = require('node:assert');
const { nap } = require('../maychoi.js');
const moi = "w = { chip: 1e9, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100; const ds = [], goc = settle; settle = (i, b, t) => { ds.push([i, b, t]); goc(i, b, t); };";
const tao = () => { const run = nap(); run(moi); return { run, J: c => JSON.parse(run(`JSON.stringify(${c})`)) }; };
const LT = { de: [4, 1], vua: [3, 1], kho: [2, 1], ac: [3, 2] };

test('mọi độ khó, mọi điểm dừng: tổng trả đúng mức (mặc định 96%, quản trị 85-99%), đếm xác suất chính xác', () => {
  const { run, J } = tao();
  assert.deepEqual(J('Object.fromEntries(Object.entries(LT).map(([k, v]) => [k, v.slice(1)]))'), LT); assert.equal(run('LT_TANG'), 8);
  for (const p of [undefined, ...Array.from({ length: 29 }, (_, i) => 85 + i / 2)]) {
    run(`TILE.ap(${p === undefined ? '{}' : `{ leothap: ${p} }`})`);
    for (const [lv, [m, k]] of Object.entries(LT)) for (let n = 1; n <= 8; n++) {
      // Xac suat qua n tang tinh bang so nguyen: (m - k)^n / m^n
      const rtp = run(`ltMul('${lv}', ${n})`) * (m - k) ** n / m ** n, muc = (p ?? 96) / 100;
      assert.ok(Math.abs(rtp - muc) < 5e-5, `${p} ${lv} ${n}: ${rtp}`);
      if (p === undefined) assert.ok(rtp >= .94 && rtp <= .97);
    }
    for (const [ten, v] of J('TILE.TRO.leothap.cua()')) assert.ok(Math.abs(v - (p ?? 96) / 100) < 5e-5, ten);
  }
});

test('rút bẫy đúng số ô, mỗi ô có cơ hội bẫy đúng k/m dù chọn ô nào', () => {
  const { run } = tao();
  // Ep rnd de dem het moi nhanh: moi day so co xac suat bang nhau, khong can mo phong
  run('var tDay = [], tDai = []; rnd = n => { const i = tDai.length; tDai.push(n); return tDay[i] || 0; }');
  for (const [lv, [m, k]] of Object.entries(LT)) for (let o = 0; o < m; o++) {
    const dem = Array(m).fill(0); let tong = 0;
    const di = tien => {
      run(`tDay = ${JSON.stringify(tien)}; tDai = []`); const b = JSON.parse(run(`JSON.stringify(ltRut('${lv}', ${o}))`)), dai = JSON.parse(run('JSON.stringify(tDai)'));
      if (dai.length > tien.length) { for (let i = 0; i < dai[tien.length]; i++) di([...tien, i]); return; }
      assert.equal(new Set(b).size, k); const trong = 1 / dai.reduce((a, x) => a * x, 1); tong += trong; b.forEach(x => { dem[x] += trong; });
    };
    di([]);
    assert.ok(Math.abs(tong - 1) < 1e-9);
    dem.forEach((x, i) => assert.ok(Math.abs(x - k / m) < 1e-9, `${lv} chọn ${o}, ô ${i}: ${x}`));
  }
});

test('làm tròn chip lẻ: trung bình đúng bằng mức đặt nhân hệ số, kể cả mức đặt nhỏ', () => {
  const { run } = tao();
  for (const [bet, lv, n] of [[10, 'de', 1], [11, 'vua', 2], [13, 'ac', 3]]) {
    const dung = run(`${bet} * ltMul('${lv}', ${n})`), tb = run(`(() => { let s = 0; for (let i = 0; i < 2e5; i++) s += tron(${bet} * ltMul('${lv}', ${n})); return s / 2e5; })()`);
    assert.ok(Math.abs(tb - dung) < .006, `${tb} ${dung}`);
  }
});

test('một ván: trừ chip một lần, bản lưu không có bẫy tầng chưa chọn, mở lại chơi tiếp, chốt đúng một lần', () => {
  const { run, J } = tao();
  run("ltLv = 'vua'; PLAY.leothap(); var batDau = $('ltGo').onclick; batDau(); batDau()"); // bam lai nut cu: khong dat them
  assert.equal(run('w.chip'), 1e9 - 100);
  assert.deepEqual(J('w.live.leothap'), { bet: 100, lv: 'vua', n: 0, h: [], done: false });
  run("$('ltTake').onclick()"); assert.equal(run('ds.length'), 0, 'chưa qua tầng nào thì không dừng được');
  run('rnd = n => n - 1; $("ltO0").onclick()'); // o da chon an toan
  assert.equal(run('w.live.leothap.n'), 1); assert.equal(run('w.live.leothap.h.length'), 1);
  run("w = JSON.parse(JSON.stringify(w)); stake = 500; ltLv = 'kho'; PLAY.leothap()"); // dong, doi muc, mo lai
  assert.equal(run('w.live.leothap.lv'), 'vua'); assert.equal(run('w.live.leothap.done'), false);
  run("var dung = $('ltTake').onclick; dung(); dung(); ltDung(w.live.leothap); ltMo(w.live.leothap, 0)");
  assert.equal(run('ds.length'), 1); assert.equal(run('ds[0][1]'), 100); assert.ok([144, 145].includes(run('ds[0][2]')));
  assert.equal(run('w.chip'), 1e9 - 100 + run('ds[0][2]')); assert.equal(run('w.live.leothap.done'), true);
});

test('trúng bẫy mất mức đặt; lên đỉnh tự lấy thưởng; thiếu chip thì không vào', () => {
  const { run } = tao();
  run("PLAY.leothap(); $('ltGo').onclick(); rnd = () => 0; var chon = $('ltO2').onclick; chon(); chon()");
  assert.equal(run('JSON.stringify(ds)'), '[["leothap",100,0]]'); assert.ok(run('w.live.leothap.fell && w.live.leothap.done'));
  run("rnd = n => n - 1; PLAY.leothap(); $('ltGo').onclick(); for (let i = 0; i < 9; i++) $('ltO1').onclick()");
  assert.equal(run('w.live.leothap.n'), 8); assert.equal(run('ds.length'), 2); assert.ok([2460, 2461].includes(run('ds[1][2]')));
  run("w.chip = 5; w.live = {}; stake = 10; PLAY.leothap(); $('ltGo').onclick()");
  assert.equal(run('w.chip'), 5); assert.equal(run('Object.keys(w.live).length'), 0);
});

test('bấm đúp thật: bấm trễ của Dừng không thành ván mới, chạm đúp ô không chọn luôn tầng trên', () => {
  const { run } = tao();
  run("var T = 1000; performance = { now: () => T }; const that = { isTrusted: true }; rnd = n => n - 1; PLAY.leothap(); $('ltGo').onclick(that)");
  run("T = 2000; $('ltO0').onclick(that); T = 2150; $('ltO0').onclick(that)"); assert.equal(run('w.live.leothap.n'), 1);
  run("T = 3000; $('ltTake').onclick(that); T = 3200; $('ltGo').onclick(that)"); assert.equal(run('w.live.leothap.done'), true); assert.equal(run('w.chip'), 1e9 - 100 + run('ds[0][2]'));
  run("$('ltGo').onclick()"); assert.equal(run('w.live.leothap.done'), false, 'bấm bằng mã (bộ kiểm, máy chơi) không bị chặn');
  run("$('ltO0').onclick(); $('ltTake').onclick(); T = 3900; $('ltGo').onclick(that)"); assert.equal(run('w.live.leothap.done'), false);
});

test('ván dở giữ mức trả lúc bắt đầu', () => {
  const { run } = tao();
  run("TILE.ap({ leothap: 90 }); PLAY.leothap(); $('ltGo').onclick()"); assert.equal(run('w.live.leothap.tile'), 90);
  run('TILE.ap({ leothap: 99 })'); assert.equal(run("ltMul('kho', 1)"), 1.8);
  run('w.live = {}; TILE.ap({})'); assert.equal(run("ltMul('kho', 1)"), 1.92);
});

test('soi bản lưu: hệ số hợp lệ không bị báo, số tầng khai khống bị báo', () => {
  const { soi } = require('../soi.js'), { run, J } = tao();
  const vi = () => ({ spins: 0, spun: '', free: 0, paid: 0, ...J('w') });
  run('w.chip = 5000; rnd = n => n - 1; PLAY.leothap(); $("ltGo").onclick(); $("ltO0").onclick()');
  const a = vi(); run("$('ltTake').onclick()"); assert.deepEqual(soi(a, vi()), []);
  run('PLAY.leothap(); $("ltGo").onclick()'); const b = vi();
  run('w.live.leothap.n = 8; PLAY.leothap(); $("ltTake").onclick()');
  assert.ok(soi(b, vi()).some(x => x.ma === 'van_do'));
});

test('nhiều ván với máy chơi: chip khớp sổ', () => {
  const { run } = tao();
  run('for (let i = 0; i < 3000; i++) MAY.CHOI.leothap()');
  assert.ok(run('ds.length === 3000 && w.chip === 1e9 + ds.reduce((s, x) => s + x[2] - x[1], 0)'));
});
