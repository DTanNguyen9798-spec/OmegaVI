// Tro moi: than tai 3x3 va kho ngoc co. Toan tra, chip vao ra, khong dung van theo y
const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const g = load('g/thantai.js', 'g/khongoc.js'), J = c => JSON.parse(g.run(`JSON.stringify(${c})`));

test('thần tài: đường ba hình giống, tượng thay được và nhân đôi', () => {
  assert.deepEqual(J("[['nen','nen','nen'], ['nen','than','nen'], ['than','than','nen'], ['than','than','than'], ['nen','coc','nen'], ['than','nen','coc']].map(tnDuong)"), [36, 72, 72, 200, 0, 0]);
});
test('thần tài: tỉ lệ trả tính đúng trên mọi kết quả của một đường, nằm trong 94-97%', () => {
  const r = J('tnRtp()'); assert.ok(r > .94 && r < .97, r);
});
test('thần tài: trả bằng tổng năm đường chia năm, chín ô bốc riêng', () => {
  // Cho rnd tra lan luot tung vi tri trong tui: ca chin o deu la tuong
  assert.deepEqual(J("(() => { const v = tnVan(100, () => 0); return [v.grid.length, v.grid.every(k => k === 'than'), v.he, v.total]; })()"), [9, true, [200, 200, 200, 200, 200], 20000]);
});
test('kho ngọc: đếm cách trúng từ cột trái, mặt nạ thay hình, la bàn ở ô bất kỳ', () => {
  const x = J("ncXet([['bi','bi','do'], ['ma','bi','lam'], ['bi','laban','luc'], ['lam','laban','kiem'], ['bi','laban','trong']])");
  assert.deepEqual(x.trung, [{ k: 'bi', n: 3, cach: 4, dv: 4 * J('NC.bi[2][0]') }]);
  assert.equal(x.sc, 3); assert.equal(x.scDv, J('NC_LABAN[2][3]') * 20);
  assert.ok(J('NC_TUI[0].includes("ma") || NC_TUI[4].includes("ma")') === false);
});
test('kho ngọc: tỉ lệ tính đúng nằm trong 94-97% và khớp mô phỏng bằng chính hàm chấm', () => {
  const r = J('ncRtp()'); assert.ok(r > .94 && r < .97, r);
  // Bo sinh so co dinh de ket qua do khong doi giua cac lan chay
  const m = J('(() => { let s = 1234567; const r = n => (s = s * 48271 % 2147483647) % n; let t = 0; for (let i = 0; i < 4e5; i++) t += ncXet(NC_TUI.map(b => [0, 1, 2].map(() => b[r(b.length)]))).dv / 20; return t / 4e5; })()');
  assert.ok(Math.abs(m - r) < .02, `${m} / ${r}`);
});
test('chơi bằng chính mã trò, có và không chỉnh tỉ lệ: chip vào ra khớp, nhà quản trị chỉnh được', () => {
  const run = require('../maychoi.js').nap();
  for (const muc of [undefined, 90, 98]) {
    run('w = { chip: 1e8, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100');
    run(`TILE.ap(${muc ? `{ thantai: ${muc}, khongoc: ${muc} }` : '{}'})`);
    run('for (const id of ["thantai", "khongoc"]) for (let i = 0; i < 300; i++) MAY.CHOI[id]()');
    const so = JSON.parse(run('JSON.stringify(w.so)'));
    assert.equal(run('w.chip'), 1e8 + Object.values(so).reduce((s, [d, t]) => s + t - d, 0));
    if (muc) for (const id of ['thantai', 'khongoc']) assert.ok(Math.abs(run(`TILE.TRO.${id}.cua()[0][1]`) - muc / 100) < .01, `${id} ${muc}`);
  }
});
