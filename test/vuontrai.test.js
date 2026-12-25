const test = require('node:test'), assert = require('node:assert');
const { nap } = require('../maychoi.js');
const moi = "w = { chip: 1e9, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100; const ds = [], goc = settle; settle = (i, b, t) => { ds.push([i, b, t]); goc(i, b, t); };";
const tao = () => { const run = nap(); run(moi); return { run, J: c => JSON.parse(run(`JSON.stringify(${c})`)) }; };
// Ngau nhien co hat giong, de mo phong lap lai duoc
const HAT = 'const hat = s => n => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % n; };';
// Luoi khong day nao trung: moi cot mot loai trai
const XEP = "['man', 'chom', 'khe', 'mang', 'thanh'].map(k => Array(4).fill(k))";

test('một dây: tính từ cột trái, đủ 3 mới trả, Hũ mật vàng thay được', () => {
  const { run } = tao();
  const n = l => run(`VT.line(${JSON.stringify(l)})`);
  assert.equal(n(['man', 'man', 'khe', 'man', 'man']), 0);
  assert.equal(n(['man', 'man', 'man', 'khe', 'man']), 3);
  assert.equal(n(['man', 'ong', 'ong', 'ong', 'man']), 5);
  assert.equal(n(['khe', 'man', 'man', 'man', 'man']), 0, 'không tính từ giữa');
  assert.equal(run('new Set(VT.lines.map(String)).size'), 10);
  assert.ok(run('VT.lines.every(l => l.length === 5 && l.every(r => r >= 0 && r < 4))'));
  assert.equal(run("VT.bags().map(b => b.includes('ong') ? 1 : 0).join('')"), '01110');
  assert.ok(run('Object.values(VT.p).flat().every(Number.isInteger)'));
});

test('nổ dây: ô trúng mất, trái trên rơi xuống giữ thứ tự, trái mới lấp từ trên, hệ số tăng từng nấc', () => {
  const { run, J } = tao();
  // Ep rnd: hang tren cung toan dua, ba hang duoi moi cot mot loai; sau khi no lai ra dua 2 lan nua roi thoi
  const q = run(`(() => {
    const bags = VT.bags(), o = (c, k) => bags[c].indexOf(k), duoi = ['man', 'chom', 'khe', 'mang', 'thanh'];
    const a = [];
    for (let c = 0; c < 5; c++) a.push(o(c, 'dua'), o(c, duoi[c]), o(c, duoi[c]), o(c, duoi[c]));
    for (let i = 0; i < 2; i++) for (let c = 0; c < 5; c++) a.push(o(c, 'dua'));
    for (let c = 0; c < 5; c++) a.push(o(c, duoi[(c + 1) % 5])); // moi cot mot loai khac: het day
    return a;
  })()`);
  run(`var q = ${JSON.stringify(Array.from(q))}; const res = VT.round(100, n => q.shift())`);
  assert.equal(run('q.length'), 0, 'mỗi ô mới bốc đúng một lần');
  assert.deepEqual(J('res.steps.map(s => s.mult)'), [1, 2, 4, 7]);
  assert.deepEqual(J('res.steps.map(s => s.wins.length)'), [1, 1, 1, 0]);
  // 5 dua = 1000 phan muoi muc dat
  assert.deepEqual(J('res.steps.map(s => s.win)'), [10000, 20000, 40000, 0]); assert.equal(run('res.total'), 70000);
  assert.deepEqual(J('res.steps[3].grid.map(c => c.join())'), ['chom,man,man,man', 'khe,chom,chom,chom', 'mang,khe,khe,khe', 'thanh,mang,mang,mang', 'man,thanh,thanh,thanh']);
});

test('hệ số dừng ở x10; mức đặt lẻ vẫn trả số nguyên và cộng khớp', () => {
  const { run } = tao();
  run(HAT);
  run(`var lan = 0; const dayDua = () => { const bags = VT.bags(), a = []; for (let c = 0; c < 5; c++) a.push(bags[c].indexOf('dua'), ...Array(3).fill(bags[c].indexOf(['man', 'chom', 'khe', 'mang', 'thanh'][c]))); for (let i = 0; i < 6; i++) for (let c = 0; c < 5; c++) a.push(bags[c].indexOf('dua')); for (let c = 0; c < 5; c++) a.push(bags[c].indexOf(['man', 'chom', 'khe', 'mang', 'thanh'][(c + 1) % 5])); return a; }; var q = dayDua()`);
  assert.equal(run('VT.round(100, () => q.shift()).steps.map(s => s.mult).join()'), '1,2,4,7,10,10,10,10');
  run('const r = hat(7)');
  assert.ok(run('(() => { for (let i = 0; i < 2e4; i++) { const x = VT.round(17, r); if (!Number.isSafeInteger(x.total) || x.total !== x.steps.reduce((s, b) => s + b.win, 0) || x.steps.some(b => !Number.isSafeInteger(b.win) || b.win < 0)) return false; } return true; })()'));
});

test('tỉ lệ trả: màn đầu tính chính xác, cả ván mô phỏng 2 triệu ván có hạt cố định (94-97%)', () => {
  const { run, J } = tao();
  // Man dau (chua no): liet ke het 8 loai o tren 5 o cua mot day; 10 day cung phan phoi
  const dau = run(`(() => { let ev = 0; const bags = VT.bags(); const di = (c, o, p) => { if (c === 5) { const n = VT.line(o); if (n) ev += p * VT.p[o[0]][n - 3]; return; }
    for (const k of new Set(bags[c])) di(c + 1, [...o, k], p * bags[c].filter(x => x === k).length / bags[c].length); }; di(0, [], 1); return ev; })()`);
  run(HAT);
  const N = 2e6;
  const kq = J(`(() => { const r = hat(12345); let s = 0, s2 = 0, d = 0, trung = 0; for (let i = 0; i < ${N}; i++) { const v = VT.round(100, r), x = v.total / 100; s += x; s2 += x * x; d += v.steps[0].win / 100; if (x) trung++; } const m = s / ${N}; return { m, se: Math.sqrt((s2 / ${N} - m * m) / ${N}), d: d / ${N}, trung: trung / ${N} }; })()`);
  assert.ok(Math.abs(kq.d - dau) < .006, `màn đầu ${kq.d} ${dau}`);
  // .95132: mo phong doc lap 15 ti van (sai so chuan 0,00003)
  assert.ok(Math.abs(kq.m - .95132) < 4 * kq.se, `${kq.m} ±${kq.se}`);
  assert.ok(kq.m > .94 && kq.m < .97, String(kq.m));
  assert.ok(kq.se < .0035, String(kq.se));
  assert.ok(Math.abs(kq.trung - .2575) < .002, String(kq.trung));
});

test('một ván: trừ chip và settle đúng một lần, trước khi vẽ kết quả; thiếu chip thì không quay', () => {
  const { run, J } = tao();
  // Luc settle chay, phan dien chua bat dau (vtBusy con false)
  run("PLAY.vuontrai(); var luc = []; { const s = settle; settle = (...a) => { luc.push(vtBusy); s(...a); }; } $('act').onclick()");
  assert.deepEqual(J('luc'), [false]);
  assert.equal(run('ds.length'), 1); assert.deepEqual(J('ds[0].slice(0, 2)'), ['vuontrai', 100]);
  assert.equal(run('w.chip'), 1e9 - 100 + run('ds[0][2]'));
  run("w.chip = 5; PLAY.vuontrai(); $('act').onclick()");
  assert.equal(run('w.chip'), 5); assert.equal(run('ds.length'), 1);
});

test('luật trong trò khớp hệ số; quản trị đổi mức trả thì bảng và ván cùng đổi', () => {
  const { run, J } = tao();
  const html = run('stake = 100; vtPaytable()');
  for (const v of J('Object.values(VT.p).flat()')) assert.ok(html.includes(`<b>${v * 10}</b>`), String(v));
  assert.match(html, /x1, x2, x4, x7, x10/); assert.match(html, /95,1%/);
  const cu = J('VT.p');
  run('TILE.ap({ vuontrai: 90 })');
  assert.ok(Math.abs(run('VT.p.dua[2]') - 1000 * .9 / .95132) < 1e-6); assert.match(run('vtPaytable()'), /khoảng 90%/);
  assert.ok(run('(() => { for (let i = 0; i < 3000; i++) { const x = VT.round(100); if (!Number.isSafeInteger(x.total)) return false; } return true; })()'));
  run('TILE.ap({})'); assert.deepEqual(J('VT.p'), cu);
});

test('nhiều ván với máy chơi: chip khớp sổ; lưới không trúng thì không trả', () => {
  const { run } = tao();
  run('for (let i = 0; i < 3000; i++) MAY.CHOI.vuontrai()');
  assert.ok(run('ds.length === 3000 && w.chip === 1e9 + ds.reduce((s, x) => s + x[2] - x[1], 0)'));
  assert.equal(run(`VT.wins(${XEP}, 100, 1).length`), 0);
});

// ----- Tu quay: bam that tren bang chon chung (g/slot.js), hen gio chay tay, van ep san tong tra -----
const tuQuay = (tra = 0) => {
  const { run, J } = tao();
  run(`var hen = [], ghi = '', tra = ${JSON.stringify(tra)}; setTimeout = f => hen.push(f); clearTimeout = () => {};
    VT.round = bet => ({ steps: [{ grid: ${XEP}, wins: [], mult: 1, win: 0 }], total: Array.isArray(tra) ? tra.shift() ?? 0 : tra });
    PLAY.vuontrai(); $('vtMsg').insertAdjacentHTML = (_, t) => { ghi = t; };
    var chon = (k, v) => $('vtTq').onclick({ target: { closest: () => ({ dataset: { tq: k, v } }) } });
    var batDau = (n, lo) => { $('vtAuto').onclick(); chon('n', n); chon('lo', lo); chon('go'); };`);
  const nghi = () => new Promise(ok => setImmediate(ok));
  // Chay het cac hen gio dang treo, toi da n luot
  const chay = async (n = 200) => { await nghi(); while (n-- > 0 && run('hen.length')) { run('hen.splice(0).forEach(f => f())'); await nghi(); } };
  return { run, J, chay };
};

test('tự quay: bấm mở bảng chọn, chưa trừ chip; bắt đầu thì chạy đúng số lượt đã chọn', async () => {
  for (const n of [10, 30, 50]) {
    const { run, chay } = tuQuay();
    run("$('vtAuto').onclick()"); assert.equal(run("$('vtTq').hidden"), false); await chay();
    assert.equal(run('ds.length'), 0, 'mới mở bảng thì chưa quay');
    run("chon('dong')"); assert.equal(run("$('vtTq').hidden"), true); assert.equal(run('ds.length'), 0);
    run(`batDau(${n}, 0)`); assert.equal(run('vtAuto'), n - 1); assert.equal(run("$('vtTq').hidden"), true);
    await chay();
    assert.equal(run('ds.length'), n); assert.equal(run('vtAuto'), 0); assert.equal(run('w.chip'), 1e9 - n * 100);
    assert.equal(run('ghi'), '', 'hết lượt thì không báo lý do dừng');
  }
});

test('tự quay: dừng khi chạm mức lỗ, không lỗ quá mức; tiền thắng được tính bù; dừng khi thắng lớn', async () => {
  const lo = tuQuay(); lo.run('batDau(50, 10)'); await lo.chay();
  assert.equal(lo.run('ds.length'), 10); assert.equal(lo.run('w.chip'), 1e9 - 1000); assert.match(lo.run('ghi'), /chạm mức lỗ/); assert.equal(lo.run('vtAuto'), 0);
  const bu = tuQuay([0, 0, 300]); bu.run('batDau(50, 10)'); await bu.chay();
  assert.equal(bu.run('ds.length'), 13); assert.equal(bu.run('w.chip'), 1e9 - 1000);
  // Lan bat dau sau tinh lo lai tu dau
  bu.run('batDau(50, 10)'); await bu.chay(); assert.equal(bu.run('ds.length'), 23);
  const lon = tuQuay([0, 900]); lon.run("$('vtAuto').onclick(); chon('lon'); chon('dong'); batDau(10, 0)"); await lon.chay();
  assert.equal(lon.run('ds.length'), 2); assert.match(lon.run('ghi'), /thắng lớn/);
});

test('tự quay: thiếu chip thì dừng và báo; bấm Dừng, đóng trò hay mở lại giữa chừng thì không quay thêm', async () => {
  const het = tuQuay(); het.run('w.chip = 350; batDau(10, 0)'); await het.chay();
  assert.equal(het.run('ds.length'), 3); assert.equal(het.run('w.chip'), 50); assert.equal(het.run('vtAuto'), 0); assert.equal(het.run("$('vtMsg').innerHTML === need"), true);
  const khong = tuQuay(); khong.run('w.chip = 50; batDau(10, 0)'); await khong.chay();
  assert.equal(khong.run('ds.length'), 0); assert.equal(khong.run('w.chip'), 50); assert.equal(khong.run('vtAuto'), 0);
  for (const thoi of ["$('vtAuto').onclick()", 'onLeave()', 'PLAY.vuontrai()']) {
    const { run, chay } = tuQuay(); run('batDau(10, 0)'); await chay(2); assert.equal(run('ds.length'), 3);
    run(thoi); await chay(); assert.equal(run('ds.length'), 3, thoi); assert.equal(run('vtAuto'), 0); assert.equal(run('w.chip'), 1e9 - 300);
  }
});

test('đổi mức đặt thì đóng bảng Tự quay, không để mức lỗ ghi theo mức cũ', () => {
  const { run } = tao();
  run("var nut = { dataset: { stake: '50' }, setAttribute() {} }; document.querySelectorAll = s => s === '[data-stake]' ? [nut] : []; PLAY.vuontrai(); $('vtAuto').onclick()");
  assert.equal(run("$('vtTq').hidden"), false); run('nut.onclick()'); assert.equal(run('stake'), 50); assert.equal(run("$('vtTq').hidden"), true);
});
