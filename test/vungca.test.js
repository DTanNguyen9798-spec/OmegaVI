// Cac vung nuoc cua tro ban ca: cung mot bang he so, khac hinh, ten va so sach
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { load } = require('./load.js');
const R = path.join(__dirname, '..'), fresh = () => load('g/luoi.js'), plain = v => JSON.parse(JSON.stringify(v));
const VUNG = plain(fresh().run('Object.keys(LU_VUNG)'));
test('tam vung (sau vung nuoc, vung troi, chien truong), moi vung mo duoc nhu mot tro rieng', () => {
  assert.deepEqual(VUNG, ['luoi', 'longcung', 'bangcuc', 'mientay', 'vucsau', 'sanquai', 'khongchien', 'thietgiap']);
  assert.ok(fresh().run('Object.keys(LU_VUNG).every(id => typeof PLAY[id] === "function" && typeof ART[id] === "function")'));
});
test('moi vung giu dung he so, toc do, mat do cua bang goc', () => {
  const g = fresh(), goc = plain(g.run('LU_FISH'));
  for (const id of VUNG.slice(1, 6)) { // khongchien, thietgiap chia 12 loai nhu luoi: test/xeban.test.js
    const l = plain(g.run(`luLoai('${id}').filter(f => !f.boss)`)); assert.equal(l.length, 10, id); // boss (f.boss) co bai rieng: test/luoi-boss.test.js
    l.forEach((f, i) => { for (const k of id === 'sanquai' ? ['m', 'spd'] : ['m', 'spd', 'n', 'max', 'wt']) assert.equal(f[k], goc[i][k], `${id} ${f.id} ${k}`); });
  }
  const v = plain(g.run('luLoai("luoi")')); // vinh ca tach doi hai loai nho, tong luot va he so khong doi
  for (const m of [2, 3]) assert.equal(v.filter(f => f.m === m).reduce((a, f) => a + f.wt, 0), goc.find(f => f.m === m).wt);
});
test('San Thuy Quai: it ca nho, nhieu con to, trum ra day hon; he so, ti le bat va muc tra moi vien y nhu cac vung khac', () => {
  const g = fresh(), l = plain(g.run("luLoai('sanquai')")), goc = plain(g.run("luLoai('vucsau').filter(f => !f.boss)")), phan = (ds, dk) => ds.filter(dk).reduce((a, f) => a + f.wt, 0) / ds.reduce((a, f) => a + f.wt, 0);
  assert.ok(phan(l, f => f.m >= 12) > .55 && phan(goc, f => f.m >= 12) < .3, 'phan luot cua con x12 tro len'); assert.ok(l.reduce((a, f) => a + f.len, 0) > goc.reduce((a, f) => a + f.len, 0));
  assert.deepEqual(plain(g.run("(luVg = 'sanquai', luLoai().map(f => [f.m, luChet(f), luTile()]))")), plain(g.run("(luVg = 'vucsau', luLoai().filter(f => !f.boss).map(f => [f.m, luChet(f), luTile()]))")));
  assert.ok(g.run("LU_VUNG.sanquai.nhipTrum[1] < 30 && (luVg = 'sanquai', luTran(5e5)) < (luVg = 'vucsau', luTran(5e5))"));
  // quay het moi so rut: dung 955/1000 cho tung con, moi muc dan
  assert.deepEqual(plain(g.run("(luVg = 'sanquai', luLoai().map(f => { let n = 0; for (let i = 0; i < 1000 * f.m; i++) n += luRoll(f.m, () => i, f.id); return n; }))")), l.map(() => 955));
});
test('San Thuy Quai: nang sung chi doi muc dat va hinh. Khong tru chip khi nang, di qua ca hai sanh, bon khau ve khac nhau, ti le bat khong doi', () => {
  const r = trong('sanquai', `const ds = [], chip0 = w.chip; for (const b of luMoiMuc()) { luChonMuc(b); ds.push([luBet, luTenDu(b), luSanh().id, luLoai().map(luChet).join()]); } return { ds, tru: chip0 - w.chip, me: w.live.sanquai === undefined };`);
  assert.deepEqual(r.ds.map(x => x.slice(0, 3)), [[50, 'Lao Săn', 'thuong'], [100, 'Lao Săn Song Nòng', 'thuong'], [300, 'Đại Bác Tam Nòng', 'thuong'], [400, 'Đại Bác Băng Tinh', 'thuong'], [500, 'Đại Bác Ngọc Bích', 'thuong'], [1000, 'Pháo Xoay Lôi Điện', 'lon'], [2000, 'Pháo Xoay Hoàng Kim', 'lon'], [3000, 'Pháo Diệt Quái Hỏa Tiễn', 'lon'], [4000, 'Pháo Diệt Quái Long Thần', 'lon'], [5000, 'Pháo Diệt Quái Thiên Vương', 'lon']]);
  assert.equal(new Set(r.ds.map(x => x[3])).size, 1); assert.equal(r.tru, 0); assert.equal(r.me, true);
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
    const { thu, ds } = plain(g.run(`({ thu: LU_VUNG.${id}.thu, ds: luLoai('${id}').map(f => f.id).map(i => [i, LU_ANH[i], LU_QUANG.includes(i)]) })`));
    // boss: tep o cadev (DEV), xem test/luoi-boss.test.js
    const co = n => { const f = path.join(R, 'assets/generated', n.startsWith('ld') ? 'cadev' : thu, 'lop', n + '.webp'); assert.ok(fs.existsSync(f), `${thu}/${n}`); return fs.statSync(f).size; };
    let tong = co('nenngang') + co('nendoc');
    for (const [i, m, q] of ds) { assert.equal(m?.length, 6, i); tong += co(i) + co(i + 'b') + (q ? co(i + 'q') : 0); }
    assert.ok(tong < 5e6, `${id} ${tong}`);
  }
});

// ===== Khoa, tu ban, ky nang, may choi cung =====
const MAN = `window.rand = (a, b) => a + Math.random() * (b - a); lu = { gx: .5, may: [], coMay: false, dan: [], khoa: false, tu: 0, muc: null, chon: new Set(), hoi: { bang: 0, bom: 0, moi: 0 }, bang: 0, fx: [], hut: null, ngam: null, nho: {}, loai: luLoai(), no: [], thang: null, kinh: null, loe: 0, nhan: 0, rung: 0, nang: 0, fish: [], shots: [], nets: [], texts: [], coins: [], W: 800, H: 500, d: 1, s: 1, cap: 0, ang: -1.57, cool: 0, kick: 0, T: 0, bossIn: 1e9, said: '' };
  const ca = (i, x, y) => { const f = { sp: LU_FISH[i], u: .5, t: 0, hit: 0, dead: 0, waves: 0, amp: 0, ph: 0, L: 1e4, rate: 0, p: [x / 800, y / 500, x / 800, y / 500, x / 800, y / 500, x / 800, y / 500], x, y, a: 0 }; lu.fish.push(f); return f; };
  w.chip = 1e6; luBet = 100;`;
const man = than => plain(fresh().run(`(() => { ${MAN} ${than} })()`));
const trong = (vg, than) => plain(fresh().run(`(() => { luVg = '${vg}'; ${MAN} lu.loai = luLoai(); ${than} })()`));
test('moi tro mot bo rieng: ten ky nang, kieu danh, sung va dan khong trung nhau', () => {
  const g = fresh(), bo = plain(g.run('Object.values(LU_BO)'));
  assert.equal(bo.length, VUNG.length);
  for (const k of ['sung', 'dan']) assert.equal(new Set(bo.map(b => b[k])).size, 8, k);
  assert.equal(new Set(bo.flatMap(b => Object.values(b.kn).map(k => k.ten))).size, 24);
  assert.equal(new Set(bo.flatMap(b => Object.values(b.kn).map(k => k.d))).size, 24);
  assert.equal(new Set(bo.map(b => b.kn.bom.kieu)).size, 6);
  assert.ok(g.run('Object.keys(LU_VUNG).every(id => LU_BO[id] && LU_SUNGVE[id] && LU_DEMAU[id])'));
});
test('don danh cua ca sau tro: moi con trung la mot vien cung muc dan, tru va tra dung so', () => {
  for (const vg of VUNG) {
    const r = trong(vg, `let hit = []; const h = luHit; luHit = (b, f, q) => { const v = h(b, f, () => hit.length === 1 ? 0 : 1e9); hit.push([b, f.m, v]); return v; };
      for (const [i, x] of [[4, 400], [0, 430], [2, 445]]) ca(i, x, 200); const n = luBom(400, 200); return { n, hit, chip: w.chip, L: w.live.${vg}, hoi: lu.hoi.bom, lai: luBom(400, 200) };`);
    assert.equal(r.n, 3, vg); assert.ok(r.hit.every(h => h[0] === 100), vg);
    const thang = r.hit.reduce((a, h) => a + h[2], 0);
    assert.equal(r.chip, 1e6 - 300 + thang, vg); assert.deepEqual([r.L.bet, r.L.back, r.L.shots, r.L.air, r.L.airN], [300, thang, 3, 0, 0], vg);
    assert.ok(r.hoi > 0); assert.equal(r.lai, 0, 'dang hoi thi khong danh, khong tru chip');
  }
});
test('don danh: dung vung, dung so con toi da; vung trong hoac thieu chip thi khong tru gi', () => {
  for (const vg of VUNG) {
    const r = trong(vg, `const a = luBom(400, 200), c1 = [w.chip, lu.hoi.bom]; for (let i = 0; i < 15; i++) ca(9, 400, 200 - i); const max = luKn().bom.max; w.chip = max * 100 - 1; const b = luBom(400, 200), c2 = [w.chip, lu.hoi.bom]; w.chip = 1000; const n = luBom(400, 200); return { a, c1, b, c2, n, max, shots: w.live.${vg}.shots, bet: w.live.${vg}.bet };`);
    assert.deepEqual(r, { a: 0, c1: [1e6, 0], b: 0, c2: [r.max * 100 - 1, 0], n: r.max, max: r.max, shots: r.max, bet: r.max * 100 }, vg);
  }
  const ngoai = (vg, x, y) => trong(vg, `ca(0, ${x}, ${y}); return luBomCa(400, 200).length;`);
  assert.equal(ngoai('bangcuc', 780, 200), 0); assert.equal(ngoai('mientay', 780, 200), 0);
  assert.equal(ngoai('luoi', 780, 200), 1, 'luoi vet quet ca dai ngang'); assert.equal(ngoai('luoi', 400, 420), 0);
  assert.equal(ngoai('vucsau', 400, 60), 1, 'tia xuyen thang tu sung'); assert.equal(ngoai('vucsau', 100, 200), 0);
  assert.deepEqual(trong('longcung', `for (const i of [0, 8, 1, 7, 2, 6, 3, 5]) ca(i, 100 + i * 70, 100); return luBomCa(0, 0).map(f => f.sp.m);`), [70, 45, 30, 20, 8, 5]);
});
test('don danh: mo phong tra ve quanh 95,5% nhu vien thuong', () => {
  for (const vg of VUNG) {
    const v = trong(vg, `w.chip = 1e8; for (let i = 0; i < 9000; i++) { lu.fish = []; lu.texts = []; lu.coins = []; lu.no = []; lu.nets = []; lu.fx = []; lu.hoi.bom = 0; for (let j = 0; j < 8; j++) ca(j % 4, 400, 200); luBom(400, 200); } const L = w.live.${vg}; return [L.back / L.bet, L.shots / 9000, luKn().bom.max, w.chip - 1e8 + L.bet - L.back];`);
    assert.ok(v[0] > .915 && v[0] < .995, vg + ' ' + v[0]); assert.equal(v[1], Math.min(8, v[2])); assert.equal(v[3], 0);
  }
});
test('khong che va ho tro cua ca sau tro: khong tru chip, ca dung hoac cham roi boi lai', () => {
  for (const vg of VUNG) {
    const r = trong(vg, `const f = ca(4, 300, 200); f.rate = .01; lu.cap = 0; luBang(); const u = f.u; for (let i = 0; i < 60; i++) luStep(1 / 60); const sau = f.u - u, k = luKn().bang; for (let i = 0; i < 600; i++) luStep(1 / 60); const u1 = f.u; for (let i = 0; i < 60; i++) luStep(1 / 60); const boi = f.u - u1; luMoi(); for (let i = 0; i < 30; i++) luStep(1 / 60); return { sau, boi, kieu: k.kieu, hoi: lu.hoi.moi > 0, chip: w.chip, me: w.live.${vg} === undefined, dan: lu.fish.length > 1, keo: !!lu.hut, mk: luKn().moi.kieu };`);
    if (r.kieu === 'dung') assert.equal(r.sau, 0, vg); else assert.ok(r.sau > 0 && r.sau < r.boi * .5, vg);
    assert.ok(r.boi > 0 && r.hoi && r.me, vg); assert.equal(r.chip, 1e6);
    assert.equal(r.dan, r.mk !== 'hut', vg); assert.equal(r.keo, r.mk === 'hut' || r.mk === 'den', vg);
  }
});
test('tu ban: dung dung sau 100 vien, tat khi het chip, cho khi khoa ma chua co ca', () => {
  const chay = `for (let i = 0; i < 3000; i++) { luStep(1 / 60); lu.shots = []; }`;
  assert.deepEqual(man(`lu.tu = LU_TU; ${chay} return [lu.tu, w.live.luoi.shots, w.live.luoi.bet];`), [0, 100, 10000]);
  assert.deepEqual(man(`w.chip = 350; lu.tu = LU_TU; ${chay} return [lu.tu, w.chip];`), [0, 50]);
  assert.deepEqual(man(`lu.khoa = true; lu.tu = LU_TU; ${chay} return [lu.tu, w.chip, w.live.luoi === undefined];`), [100, 1e6, true]);
  assert.deepEqual(man(`${chay} return [w.chip, w.live.luoi === undefined];`), [1e6, true], 'khong bat thi khong ban');
});
test('khoa: dan di xuyen con khac, chi tinh voi con da khoa; uu tien loai da chon', () => {
  const r = man(`const h = luHit, m = []; luHit = (b, f, q) => { m.push(f.id); return h(b, f, () => 1e9); }; const gan = ca(4, 400, 330), xa = ca(5, 400, 110); lu.khoa = true; const dau = luMuc().sp.id; lu.chon.add('duoi'); lu.muc = null; const chon = luMuc().sp.id; lu.muc = xa; luFire(); for (let i = 0; i < 120; i++) luStep(1 / 60); return { m, dau, chon };`);
  assert.deepEqual(r, { m: ['rua'], dau: 'rua', chon: 'duoi' });
});
test('may choi cung khong dung toi chip, me va lich su cua nguoi choi', () => {
  const r = man(`lu.coMay = true; luBan(); const truoc = JSON.stringify(w); let diem = 0; for (let i = 0; i < 6000; i++) { if (lu.fish.length < 4) { ca(i % 3, 200 + i % 400, 150 + i % 150); lu.fish = lu.fish.filter(f => f.dead < .8); } luStep(1 / 60); } diem = lu.may.reduce((a, m) => a + m.diem, 0); return { giong: truoc === JSON.stringify(w), n: lu.may.length, ten: lu.may.map(m => m.ten), diem: diem > 0 };`);
  assert.ok(r.n >= 2 && r.n <= 6, 'so may DEV ngau nhien'); assert.deepEqual({ ...r, n: 0, ten: new Set(r.ten).size }, { giong: true, n: 0, ten: r.n, diem: true }); // ten: biet danh o ban DEV; LIVE ghi Máy (test/luoi-nhieuca.test.js)
});
