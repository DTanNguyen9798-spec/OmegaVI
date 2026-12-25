// Quay, Quay nhanh, Tu quay cua bay tro quay (g/slot.js, g/quay.js, g/vuontrai.js): cung mot cach chay, ca khi trinh duyet rut lan khi may chu rut (g/choi.js).
// Van ep san tong tra, hen gio chay tay
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { nap } = require('../maychoi.js');
const TRO = { denlong: 'sl', trungthu: 'sl', caoboi: 'qy', movang: 'qy', rongbien: 'qy', xuongkeo: 'qy', vuontrai: 'vt' };
const nghi = () => new Promise(ok => setImmediate(ok));

function mo(id, { tra = 0, thuong = false, mayChu = false } = {}) {
  const p = TRO[id], run = nap(), J = c => JSON.parse(run(`JSON.stringify(${c})`));
  // The gia: nho thuoc tinh va chu da ghi; hai nut muc dat 100, 50
  run(`var muc = ['100', '50'].map(s => gia({ dataset: { stake: s } }));
    function gia(o) { return Object.assign({ tt: {}, them: [], style: { setProperty() {} }, dataset: {}, innerHTML: '', textContent: '', className: '', open: false, isConnected: true, classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      setAttribute(k, v) { this.tt[k] = String(v); }, insertAdjacentHTML(_, t) { this.them.push(t); }, showPopover() {}, hidePopover() {}, querySelector: () => null, querySelectorAll: () => [], remove() {}, append() {} }, o); }
    for (const id of ['act', '${p}Auto', '${p}Fast', '${p}Tq', '${p}Msg']) Object.assign($(id), gia({})); document.querySelectorAll = s => /data-stake/.test(s) ? muc : [];
    document.dispatchEvent = () => {}; var CustomEvent = class {};
    var hen = [], cho = [], lap = new Map(), soLap = 0;
    setTimeout = (f, ms) => (hen.push(f), cho.push(ms), hen.length); clearTimeout = () => { hen = []; };
    setInterval = (f, ms) => (lap.set(++soLap, [f, ms]), soLap); clearInterval = i => lap.delete(i);
    w = { chip: 1e9, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100;
    var ds = []; { const s = settle; settle = (i, b, t) => { ds.push([i, b, t]); s(i, b, t); }; }
    var tra = ${JSON.stringify([].concat(tra))}, thuong = ${thuong}, tro = '${id}';
    { const g = ${p === 'sl' ? 'SL_GAME' : p === 'qy' ? 'QY' : '{ vuontrai: VT }'}[tro], goc = g.round, r0 = goc(100);
      var van = () => { const r = structuredClone(r0); r.total = tra.length > 1 ? tra.shift() : tra[0]; r.free = thuong ? 8 : 0; if (r.steps) r.steps.forEach(s => { s.win = 0; delete s.kind; }); else r.spins.forEach(s => s.win = 0); return r; };
      g.round = van; }`);
  if (mayChu) {
    run(`var gui = [], tat = false, loi = '', co = true; fetch = async () => ({ json: async () => ({}) }); window.mucSanh = undefined; var DLG = { open: true, classList: { contains: () => true } };
      window.choiMayChu = { co: () => co, dat: (t, cuoc) => new Promise(ok => gui.push([t, cuoc.muc, () => { if (loi) return ok({ ok: false, error: loi }); const kq = van(); w.chip += kq.total - cuoc.muc; ok({ ok: true, kq, dat: cuoc.muc, tra: kq.total }); }])) };`);
    run(fs.readFileSync(path.join(__dirname, '../g/choi.js'), 'utf8').replaceAll("$('dlg')", 'DLG'));
  }
  run(`PLAY.${id}()`);
  const bam = k => run(`$('${k === 'act' ? k : p + k}').onclick()`);
  const chon = (k, v = '') => run(`$('${p}Tq').onclick({ target: { closest: () => ({ dataset: { tq: '${k}', v: '${v}' } }) } })`);
  const chay = async (n = 300) => { await nghi(); while (n-- > 0 && run('hen.length')) { run('hen.splice(0).forEach(f => f())'); await nghi(); } };
  return { p, run, J, bam, chon, chay, nghi,
    batDau: (n, lo = 0) => { bam('Auto'); chon('n', n); chon('lo', lo); chon('go'); },
    bang: () => run(`$('${p}Tq').hidden`), auto: () => run(`${p}Auto`), ban: () => run(`${p}Busy`), so: () => run('ds.length'), chip: () => run('w.chip'),
    tin: () => run(`$('${p}Msg').innerHTML`), ly: () => J(`$('${p}Msg').them`),
    // Trang thai nhin thay cua hang nut
    ve: () => J(`[!!$('act').disabled, $('${p}Fast').tt['aria-pressed'], $('${p}Auto').textContent, $('${p}Auto').tt['aria-pressed'], muc.map(b => [b.disabled, b.tt['aria-pressed']]), [...lap.values()].filter(x => x[0] === tqCauDoi).length]`) };
}
const YEN = (p, nhanh = 'false') => [false, nhanh, 'Tự quay', 'false', [[false, 'true'], [false, 'false']], p === 'vt' ? 0 : 1];
const KHOA = (chu, on, nhanh = 'false') => [true, nhanh, chu, on, [[true, 'true'], [true, 'false']], 0];

for (const [id, p] of Object.entries(TRO)) {
  test(`${id}: khung nút và trạng thái nút lúc chờ, đang quay, đang tự quay; Quay nhanh rút ngắn lúc chờ`, async () => {
    const g = mo(id), h = g.run("$('body').innerHTML");
    assert.ok(h.includes(`<div class="${p}-btns"><button class="go alt" id="${p}Fast">Quay nhanh</button><button class="go ${p}-spin" id="act">Quay</button><button class="go alt" id="${p}Auto">Tự quay</button></div>\n    <div class="tq" id="${p}Tq" popover="manual" role="group" aria-label="Tự quay" hidden></div>`));
    assert.deepEqual(g.ve(), YEN(p));
    g.run(`${p}Busy = true; ${p}Controls()`); assert.deepEqual(g.ve(), KHOA('Tự quay', 'false'));
    g.run(`${p}Busy = false; ${p}Auto = 7; ${p}Controls()`); assert.deepEqual(g.ve(), KHOA('Dừng (7)', 'true'));
    g.run(`${p}Auto = 0; ${p}Controls()`); assert.deepEqual(g.ve(), YEN(p));
    g.bam('Fast'); assert.deepEqual(g.ve(), YEN(p, 'true')); assert.equal(g.so(), 0);
    g.batDau(10); await g.nghi(); assert.deepEqual(g.ve(), KHOA('Dừng (9)', 'true', 'true'));
    assert.deepEqual(g.J('cho').map(Math.round), [Math.round(900 * (p === 'sl' ? .35 : .4))]);
    g.bam('Fast'); g.bam('Auto'); assert.deepEqual(g.ve(), YEN(p));
  });

  test(`${id}: bấm Quay chốt một ván; đang quay thì bấm nữa không trừ thêm; thiếu chip thì báo`, async () => {
    const g = mo(id, { tra: 30 });
    g.run(`${p}Busy = true`); g.bam('act'); g.bam('act'); await g.chay(); assert.equal(g.so(), 0);
    g.run(`${p}Busy = false`); g.bam('act'); await g.chay();
    assert.deepEqual(g.J('ds'), [[id, 100, 30]]); assert.equal(g.chip(), 1e9 - 70); assert.equal(g.ban(), false); assert.deepEqual(g.ve(), YEN(p));
    g.run('w.chip = 99'); g.bam('act'); await g.chay(); assert.equal(g.so(), 1); assert.equal(g.chip(), 99); assert.equal(g.tin(), g.run('need'));
    g.batDau(10); await g.chay(); assert.equal(g.so(), 1); assert.equal(g.auto(), 0); assert.deepEqual(g.ve(), YEN(p));
  });

  test(`${id}: tự quay đủ lượt, dừng khi chạm mức lỗ, thắng lớn, vào vòng thưởng, hết chip`, async () => {
    let g = mo(id); g.bam('Auto'); assert.equal(g.bang(), false); g.bam('Auto'); assert.equal(g.bang(), true); assert.equal(g.so(), 0);
    g.batDau(30); assert.equal(g.bang(), true); await g.chay(); assert.equal(g.so(), 30); assert.deepEqual(g.ly(), []); assert.deepEqual(g.ve(), YEN(p));
    assert.ok(g.J('cho').every(ms => ms === 900));
    g = mo(id); g.batDau(50, 10); await g.chay(); assert.equal(g.so(), 10); assert.deepEqual(g.ly(), [' <span>Dừng tự quay: chạm mức lỗ đã chọn.</span>']); assert.equal(g.auto(), 0);
    g.batDau(50, 10); await g.chay(); assert.equal(g.so(), 20, 'mức lỗ tính lại từ lần bắt đầu sau');
    g = mo(id, { tra: [0, 899, 900] }); g.bam('Auto'); g.chon('lon'); g.chon('dong'); g.batDau(10); await g.chay(); assert.equal(g.so(), 3); assert.deepEqual(g.ly(), [' <span>Dừng tự quay: thắng lớn.</span>']);
    // Vong thuong: Dem Trung Thu, Xuong Keo va Vuon Trai khong co nut nay; Vuon Trai khong bao gio dung vi no
    g = mo(id, { thuong: true }); g.bam('Auto'); assert.equal(g.run(`$('${p}Tq').innerHTML`).includes('Dừng khi vào vòng thưởng'), !['trungthu', 'xuongkeo', 'vuontrai'].includes(id));
    g.chon('thuong'); g.chon('dong'); g.batDau(10); await g.chay(); assert.equal(g.so(), id === 'vuontrai' ? 10 : 1); assert.deepEqual(g.ly(), id === 'vuontrai' ? [] : [' <span>Dừng tự quay: đã vào vòng thưởng.</span>']);
    g = mo(id); g.run('w.chip = 350'); g.batDau(10); await g.chay(); assert.equal(g.so(), 3); assert.equal(g.chip(), 50); assert.equal(g.tin(), g.run('need')); assert.deepEqual(g.ly(), []); assert.deepEqual(g.ve(), YEN(p));
  });

  test(`${id}: bấm Dừng, đóng trò, mở lại thì không quay thêm; bấm Bắt đầu lúc đang quay không mở ván chồng; chờ lưu`, async () => {
    for (const thoi of [`$('${p}Auto').onclick()`, 'onLeave()', `PLAY.${id}()`]) {
      const g = mo(id); g.batDau(10); await g.chay(2); assert.equal(g.so(), 3); g.run(thoi); await g.chay(); assert.equal(g.so(), 3, thoi); assert.equal(g.auto(), 0); assert.equal(g.chip(), 1e9 - 300);
    }
    let g = mo(id); g.run(`${p}Busy = true`); g.batDau(10); await g.chay(); assert.equal(g.so(), 0); assert.equal(g.auto(), 10); assert.deepEqual(g.ve(), KHOA('Dừng (10)', 'true'));
    g = mo(id); g.run('var luu = true; window.chuaLuu = () => luu'); g.batDau(10); await g.chay(5); assert.equal(g.so(), 1); assert.match(g.tin(), /đang chờ lưu/);
    g.run('luu = false'); await g.chay(1); assert.equal(g.so(), 2);
    g.run('luu = true'); await g.chay(3); g.bam('Auto'); await g.chay(); assert.equal(g.so(), 2, 'bấm Dừng lúc chờ lưu');
  });

  test(`${id}: máy chủ giữ chip: mỗi lượt gửi một lệnh, trình duyệt không tự chốt; lỗi, bấm đúp và đóng trò`, async () => {
    const tra = g => g.run('gui.at(-1)[2]()'), M = () => mo(id, { mayChu: true });
    let g = M(); g.bam('act'); g.bam('act'); await g.nghi(); assert.deepEqual(g.J('gui.map(x => x.slice(0, 2))'), [[id, 100]]); assert.deepEqual(g.ve(), KHOA('Tự quay', 'false')); assert.equal(g.chip(), 1e9);
    tra(g); await g.chay(); assert.equal(g.so(), 0); assert.equal(g.chip(), 1e9 - 100); assert.deepEqual(g.ve(), YEN(p));
    g = M(); g.batDau(10); for (let i = 1; i <= 10; i++) { await g.nghi(); assert.equal(g.run('gui.length'), i); assert.equal(g.auto(), 11 - i); tra(g); await g.chay(1); } await g.chay();
    assert.equal(g.run('gui.length'), 10); assert.equal(g.so(), 0); assert.equal(g.chip(), 1e9 - 1000); assert.deepEqual(g.ve(), YEN(p));
    g = M(); g.batDau(10); await g.nghi(); g.run("loi = 'Lỗi thử'"); tra(g); await g.chay(); assert.equal(g.run('gui.length'), 1); assert.equal(g.tin(), 'Lỗi thử'); assert.deepEqual(g.ve(), YEN(p));
    for (const thoi of [`$('${p}Auto').onclick()`, 'onLeave()']) { g = M(); g.batDau(10); await g.nghi(); g.run(thoi); tra(g); await g.chay(); assert.equal(g.run('gui.length'), 1, thoi); assert.equal(g.auto(), 0); assert.equal(g.ban(), false); }
    // Khach: van chot o trinh duyet nhu cu
    g = M(); g.run('co = false'); g.batDau(10); await g.chay(); assert.equal(g.so(), 10); assert.equal(g.run('gui.length'), 0);
  });
}
