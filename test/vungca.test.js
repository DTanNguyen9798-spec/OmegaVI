// Cac vung nuoc cua tro ban ca: cung mot bang he so, khac hinh, ten va so sach
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { load } = require('./load.js');
const R = path.join(__dirname, '..'), fresh = () => load('g/luoi.js'), plain = v => JSON.parse(JSON.stringify(v));
const VUNG = plain(fresh().run('Object.keys(LU_VUNG)'));
test('nam vung nuoc, moi vung mo duoc nhu mot tro rieng', () => {
  assert.deepEqual(VUNG, ['luoi', 'longcung', 'bangcuc', 'mientay', 'vucsau']);
  assert.ok(fresh().run('Object.keys(LU_VUNG).every(id => typeof PLAY[id] === "function" && typeof ART[id] === "function")'));
});
test('moi vung giu dung he so, toc do, mat do cua bang goc', () => {
  const g = fresh(), goc = plain(g.run('LU_FISH'));
  for (const id of VUNG.slice(1)) {
    const l = plain(g.run(`luLoai('${id}')`)); assert.equal(l.length, 10, id);
    l.forEach((f, i) => { for (const k of ['m', 'spd', 'n', 'max', 'wt']) assert.equal(f[k], goc[i][k], `${id} ${f.id} ${k}`); });
  }
  const v = plain(g.run('luLoai("luoi")')); // vinh ca tach doi hai loai nho, tong luot va he so khong doi
  for (const m of [2, 3]) assert.equal(v.filter(f => f.m === m).reduce((a, f) => a + f.wt, 0), goc.find(f => f.m === m).wt);
});
test('khong vung nao dung lai ca cua vung khac', () => {
  const l = plain(fresh().run('Object.keys(LU_VUNG).flatMap(id => luLoai(id).map(f => [f.id, f.name]))'));
  assert.equal(new Set(l.map(f => f[0])).size, l.length); assert.equal(new Set(l.map(f => f[1])).size, l.length);
});
test('moi vung ghi me va lich su rieng', () => {
  const g = fresh();
  g.run("w.chip = 100; luVg = 'longcung'; luShoot(5); luHit(5, luLoai()[0]); luVg = 'vucsau'; luShoot(10); luHit(10, luLoai()[0])");
  assert.deepEqual(plain(g.run('[w.live.longcung.bet, w.live.vucsau.bet, w.live.luoi === undefined]')), [5, 10, true]);
  g.run('luHaul()'); assert.equal(g.run('w.log[0][0]'), 'vucsau'); assert.equal(g.run('w.live.longcung.done'), false);
});
test('vung da len sanh phai du hinh va bang khung', () => {
  const ids = new Set([...fs.readFileSync(path.join(R, 'config.js'), 'utf8').matchAll(/{ id: '(\w+)', name: '[^']+', cat:/g)].map(m => m[1])), g = fresh();
  for (const id of VUNG.filter(v => ids.has(v))) {
    const { thu, ds } = plain(g.run(`({ thu: LU_VUNG.${id}.thu, ds: luLoai('${id}').flatMap(f => { const d = luDang(f.id); return d.than ? [d.dau, d.than] : [f.id]; }).map(i => [i, LU_ANH[i], LU_QUANG.includes(i)]) })`));
    const co = n => { const f = path.join(R, 'assets/generated', thu, 'lop', n + '.webp'); assert.ok(fs.existsSync(f), `${thu}/${n}`); return fs.statSync(f).size; };
    let tong = co('nenngang') + co('nendoc');
    for (const [i, m, q] of ds) { assert.equal(m?.length, 6, i); tong += co(i) + co(i + 'b') + (q ? co(i + 'q') : 0); }
    assert.ok(tong < 5e6, `${id} ${tong}`);
  }
});
