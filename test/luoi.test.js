const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const fresh = () => load('g/luoi.js');
const plain = v => JSON.parse(JSON.stringify(v));

test('xac suat bat dung bang 955 / (1000 * he so) cho moi loai', () => {
  const g = fresh();
  const rows = plain(g.run(`LU_FISH.map(f => { let n = 0; for (let i = 0; i < 1000 * f.m; i++) n += luRoll(f.m, () => i); return [f.m, n]; })`));
  assert.ok(rows.length >= 9);
  for (const [m, n] of rows) assert.equal(n * m / (1000 * m), .955);
  // mien ngau nhien dung bang 1000 * he so
  assert.equal(g.run(`let got; luRoll(150, n => (got = n, 0)); got`), 150000);
});

test('mo phong 100.000 vien: chip doi dung bang thu tru ban, lich su ghi dung', () => {
  const r = plain(fresh().run(`(() => {
    w.chip = 1e9; const start = w.chip; let spent = 0, won = 0, fired = 0, bad = 0;
    for (let i = 0; i < 100000; i++) {
      const bet = LU_BETS[rnd(LU_BETS.length)], f = LU_FISH[rnd(LU_FISH.length)];
      if (!luShoot(bet)) { bad++; continue; }
      if (rnd(10) === 0) { luRefund(bet); continue; } // vien truot
      const win = luHit(bet, f); spent += bet; won += win; fired++;
      if (win && win !== bet * f.m) bad++;
    }
    const before = w.chip, L = luHaul();
    return { start, spent, won, fired, bad, before, end: w.chip, bet: L.bet, back: L.back, shots: L.shots, air: L.air, log: w.log, played: w.played };
  })()`));
  assert.equal(r.bad, 0);
  assert.equal(r.bet, r.spent); assert.equal(r.back, r.won); assert.equal(r.shots, r.fired); assert.equal(r.air, 0);
  assert.equal(r.end, r.before, 'dong me khong doi chip lan nua');
  assert.equal(r.end - r.start, r.won - r.spent);
  assert.deepEqual(r.log, [['luoi', r.won - r.spent]]);
  assert.equal(r.played, 1);
});

test('tra ve mo phong 100.000 vien vao ca nho nam quanh 95,5%', () => {
  const v = fresh().run(`(() => { w.chip = 1e7; for (let i = 0; i < 100000; i++) { luShoot(10); luHit(10, LU_FISH[i % 4]); } const L = luHaul(); return L.back / L.bet; })()`);
  assert.ok(v > .915 && v < .995, String(v));
});

test('het chip thi khong ban duoc, chip khong am', () => {
  const r = plain(fresh().run(`(() => { w.chip = 23; let n = 0; while (luShoot(5)) n++; const big = luShoot(50); return { n, chip: w.chip, big, ok: luShoot(1), air: w.live.luoi.air }; })()`));
  assert.deepEqual(r, { n: 4, chip: 3, big: false, ok: true, air: 21 });
});

test('mức lẻ, âm, NaN: không trừ được chip thì không có viên nào bay để hoàn hay trúng', () => {
  const g = fresh(); g.run('w.chip = 1000; luShoot(100)'); const truoc = g.run('JSON.stringify([w.chip, w.live])');
  for (const x of ['10.5', '-100', 'NaN', '0']) { assert.equal(g.run(`luShoot(${x})`), false, x); assert.equal(g.run('JSON.stringify([w.chip, w.live])'), truoc, x); }
  assert.equal(g.run('stake = 10.5; luShoot(100)'), false); assert.equal(g.run('JSON.stringify([w.chip, w.live])'), truoc); // pay() xem ca muc dang chon
});

test('chua ban thi khong tao me, me 0 vien khong settle', () => {
  const g = fresh();
  g.run('w.chip = 0');
  assert.equal(g.run('luShoot(1)'), false);
  assert.equal(g.run('w.live.luoi'), undefined);
  assert.equal(g.run('w.chip = 100; luShoot(10); luRefund(10); luHaul()'), null);
  assert.deepEqual(plain(g.run('[w.chip, w.log, w.played, w.live.luoi.done]')), [100, [], 0, true]);
});

test('tai lai trang giua chung: hoan vien dang bay, me tiep tuc, khong cong trung', () => {
  const g = fresh();
  g.run(`w.chip = 1000; for (let i = 0; i < 6; i++) luShoot(10); luHit(10, LU_FISH[0], () => 0); luHit(10, LU_FISH[0], () => 1e9);`);
  assert.equal(g.run('w.chip'), 960);
  const saved = g.run('JSON.stringify(w)');
  const h = fresh();
  h.run(`Object.assign(w, ${saved}); luRecover(); luRecover();`);
  assert.deepEqual(plain(h.run('[w.chip, w.live.luoi.bet, w.live.luoi.back, w.live.luoi.shots, w.live.luoi.air]')), [1000, 20, 20, 2, 0]);
  h.run('luHaul(); luHaul(); luRecover()');
  assert.deepEqual(plain(h.run('[w.chip, w.log, w.played]')), [1000, [['luoi', 0]], 1]);
});

test('thoat khi dan dang bay: duoc hoan, tien thang van dung', () => {
  const g = fresh();
  g.run(`w.chip = 10; luShoot(10); luHit(10, LU_FISH[1], () => 0); for (let i = 0; i < 3; i++) luShoot(10);`);
  assert.equal(g.run('w.chip'), 0);
  g.run('luHaul()');
  assert.deepEqual(plain(g.run('[w.chip, w.log]')), [30, [['luoi', 20]]]);
});

test('me moi sau khi keo luoi bat dau tu 0', () => {
  const g = fresh();
  g.run('w.chip = 100; luShoot(5); luHit(5, LU_FISH[0], () => 1e9); luHaul(); luShoot(5)');
  assert.deepEqual(plain(g.run('[w.live.luoi.bet, w.live.luoi.shots, w.live.luoi.done]')), [5, 1, false]);
});

// ===== Sanh va phao =====
const BAN = `const ca = () => ({ sp: LU_FISH[0], u: .5, t: 0, hit: 0, dead: 0, waves: 0, amp: 0, ph: 0, L: 1e4, rate: 0, p: [.5, .4, .5, .4, .5, .4, .5, .4], x: 400, y: 200, a: 0 });
  window.rand = (a, b) => a + Math.random() * (b - a); lu = { gx: .5, may: [], dan: [], khoa: false, tu: 0, muc: null, chon: new Set(), hoi: { bang: 0, bom: 0, moi: 0 }, bang: 0, fx: [], hut: null, ngam: null, nho: {}, loai: luLoai(), no: [], phao: null, vong: [], kinh: null, loe: 0, nhan: 0, rung: 0, nang: 0, fish: [], shots: [], nets: [], texts: [], coins: [], W: 800, H: 500, d: 1, s: 1, cap: 0, ang: -1.57, cool: 0, kick: 0, T: 0, bossIn: 1e9, said: '' };
  luBet = 100; const chay = n => { for (let i = 0; i < n; i++) luStep(.02); };`;
const ban = than => { const g = fresh(); return plain(g.run(`(() => { ${BAN} ${than} })()`)); };

test('phao: tru muc x gia, bat nhan doi, thang van theo muc dan; tra ve ly thuyet khong doi', () => {
  const g = fresh(), dem = (m, bat) => g.run(`(() => { let n = 0; for (let i = 0; i < ${1000 * m}; i++) n += luRoll(${m}, () => i, undefined, ${bat}); return n; })()`);
  for (const m of [2, 8, 150]) { assert.equal(dem(m, 1), 955); assert.equal(dem(m, 2), 1910); assert.equal(dem(m, 2) / (1000 * m) * m / 2, .955); }
  assert.equal(dem(2, 5), 2000, 'chan tren 100%');
  const r = ban(`w.chip = 1e6; lu.phao = luPhaoSo(); luFire(); const b = lu.shots[0], sau = w.chip, L = { ...w.live.luoi }; lu.fish = [ca()]; luPlace(lu.fish[0]); Object.assign(b, { x: lu.fish[0].x, y: lu.fish[0].y });
    const g0 = luHit; let goi; luHit = (bet, f) => { goi = [bet, f.m, f.tra, f.bat]; return g0(bet, f, () => 0); }; luStep(.001); return { tra: b.tra, sau, L, goi, chip: w.chip, me: w.live.luoi };`);
  assert.equal(r.tra, 200); assert.equal(r.sau, 1e6 - 200); assert.deepEqual([r.L.bet, r.L.air, r.L.airN], [200, 200, 1]);
  assert.deepEqual(r.goi, [100, 2, 200, 2]); assert.equal(r.chip, 1e6 - 200 + 200); assert.deepEqual([r.me.bet, r.me.back, r.me.air, r.me.airN], [200, 200, 0, 0]);
});
test('phao: vien truot hoan dung so da tru; vien dang bay giu gia va ti le luc ban', () => {
  const r = ban(`w.chip = 1e6; lu.phao = luPhaoSo(); luFire(); lu.phao = null; lu.cool = 0; luFire(); lu.cool = 0; luDoiSanh('lon'); luFire();
    const giu = lu.shots.map(b => [b.bet, b.tra, b.bat]), chip = w.chip; chay(500); return { giu, chip, het: lu.shots.length, sau: w.chip, L: w.live.luoi };`);
  assert.deepEqual(r.giu, [[100, 200, 2], [100, 100, 1], [1000, 1000, 1]]); assert.equal(r.chip, 1e6 - 1300);
  assert.equal(r.het, 0); assert.equal(r.sau, 1e6); assert.deepEqual([r.L.bet, r.L.air, r.L.airN, r.L.shots], [0, 0, 0, 0]);
  assert.equal(ban(`w.chip = 1000; lu.phao = luPhaoSo(); luFire(); lu.cool = 0; luFire(); luHaul(); return w.chip;`), 1000, 'keo luoi hoan vien phao dang bay');
  assert.deepEqual(ban(`w.chip = 150; lu.phao = luPhaoSo(); luFire(); return [w.chip, lu.shots.length];`), [150, 0], 'du muc dan nhung khong du gia phao thi khong ban');
});
test('phao: phi tru dung mot lan, ghi vao me va lich su, thieu chip thi khong doi, ve sung thuong khong hoan', () => {
  assert.deepEqual(ban(`w.chip = 6000; const a = luPhi(5000), b = luPhi(5000); const L = { ...w.live.luoi }, lai = luLai(L); luHaul(); return [a, b, w.chip, L.bet, L.phi, L.shots, lai, w.log];`), [true, false, 1000, 5000, 5000, 0, -5000, [['luoi', -5000]]], 'chi co phi thi keo luoi van ghi lich su');
  assert.deepEqual(ban(`window.phaoCa = () => ({ phi: 0, gia: 3, bat: 2.5, nhip: 4 }); w.chip = 10; luDoiPhao(); const p = { ...lu.phao }; luDoiPhao(); return [p, lu.phao, w.chip, w.log];`), [{ gia: 3, bat: 2.5, nhip: 4, phi: 0 }, null, 10, []], 'phi 0 thi doi ngay');
  assert.deepEqual(ban(`w.chip = 4999; luDoiPhao(); return [lu.phao, w.chip, w.log];`), [null, 4999, []]);
  assert.deepEqual(ban(`w.chip = 9000; luDoiPhao(); return [lu.phao, w.chip];`), [null, 9000], 'chua xac nhan thi chua tru');
  assert.deepEqual(ban(`window.phaoCa = () => ({ phi: -5, gia: 0, bat: 'x', nhip: NaN }); return luPhaoSo();`), { gia: 2, bat: 2, nhip: 3, phi: 5000 }, 'so hong thi dung mac dinh');
  const { soi } = require('../soi.js'), { blank } = require('../server.js');
  const r = ban(`w.chip = 1e5; luPhi(5000); luShoot(200); luHit(100, { ...LU_FISH[0], tra: 200, bat: 2 }, () => 1e9); return { chip: w.chip, log: w.log, live: w.live };`), cu = { ...blank(), chip: 1e5 };
  assert.deepEqual(soi(cu, { ...cu, ...r }), [], 'so sach may chu khop');
  const c = ban(`w.chip = 1e5; luPhi(5000); luShoot(10000); luHit(5000, { ...LU_FISH[0], tra: 10000, bat: 2 }, () => 0); luShoot(200); return { chip: w.chip, log: w.log, live: w.live };`);
  assert.equal(c.chip, 1e5 - 5000 - 10000 + 10000 - 200); assert.deepEqual(soi(cu, { ...cu, ...c }, { giaPhao: { luoi: 2 } }), [], 'phao muc cao nhat khong bi ghi nghi van');
  const h = ban(`w.chip = 1e5; luPhi(5000); luShoot(200); luHaul(); return { chip: w.chip, log: w.log, live: w.live, played: w.played };`);
  assert.equal(h.chip, 95000); assert.deepEqual(soi(cu, { ...cu, ...h }), [], 'dong me hoan vien, giu phi');
});
test('moi muc dan cung nhip, phao cham gap nhip; ky nang danh khong doi gia', () => {
  const g = b => ban(`w.chip = 1e7; luBet = ${b}; luFire(); return [lu.cool, Math.round(Math.hypot(lu.shots[0].vx, lu.shots[0].vy))];`);
  for (const b of [500, 1000, 5000]) assert.deepEqual(g(b), g(100));
  assert.equal(ban(`w.chip = 1e7; lu.phao = luPhaoSo(); luFire(); return Math.round(lu.cool * 1000);`), 90);
  assert.deepEqual(ban(`w.chip = 1e6; lu.phao = luPhaoSo(); const x = []; luHit = (b, f) => { x.push([b, f.tra]); return 0; }; lu.fish = [ca()]; luPlace(lu.fish[0]); const n = luBom(lu.fish[0].x, lu.fish[0].y); return [n, w.chip, x.map(v => v[0])];`), [1, 1e6 - 100, [100]]);
});
test('sanh: lay tu mucSanh, hong thi mac dinh; muc dan nam trong sanh dang chon', () => {
  assert.deepEqual(ban(`return luSanhDs().map(x => x.muc);`), [[50, 100, 200, 300, 400], [500, 600, 700, 800, 900], [1000, 2000, 3000, 4000, 5000]]);
  assert.deepEqual(ban(`let hoi; window.mucSanh = id => (hoi = id, [{ id: 'a', ten: 'A', muc: [200, 50] }, { id: 'b', ten: 'B', muc: [2500] }, { id: 'c', ten: 'C', muc: [] }]); luVg = 'vucsau'; const ds = luSanhDs(); w.chip = 1e6; luDoiSanh('b'); luFire(); return [hoi, ds.map(x => x.muc), luBet, lu.shots[0].tra];`), ['vucsau', [[50, 200], [2500]], 2500, 2500]);
  assert.deepEqual(ban(`w.chip = 500; luDoiSanh('lon'); luFire(); return [luBet, w.chip, lu.shots.length];`), [1000, 500, 0]);
});

test('dot ca xep hinh: ca thuong giu nguyen loai va he so, bao truoc 2 giay, muc Nhe it con hon, khong dong toi chip', () => {
  for (const kieu of ['vong', 'chuv', 'hang', 'uon']) {
    const r = ban(`luDoi('${kieu}'); const d = lu.fish.slice(), goc = d.every(f => lu.loai.includes(f.sp) && f.sp.m <= 8);
      let trong = 0; for (let i = 0; i < 2000; i++) { luStep(.02); trong = Math.max(trong, lu.fish.filter(luSong).length); }
      return { n: d.length, goc, trong, con: lu.fish.length, chip: w.chip, me: w.live.luoi === undefined };`);
    assert.deepEqual([r.n, r.goc, r.con, r.me], [12, true, 0, true], kieu); assert.ok(r.trong >= 8, kieu + ' ' + r.trong);
  }
  assert.equal(ban(`window.DH = { cfg: () => ({ tiet: 2 }) }; luDoi('vong'); return lu.fish.length;`), 7);
  assert.deepEqual(ban(`lu.doiIn = 3; luStock(.5); const a = [lu.fish.length, !!lu.note]; luStock(.6); const b = [lu.fish.length, lu.note.s, !!lu.doiBao]; luStock(2); return [a, b, lu.fish.length, lu.doiIn >= 60 && lu.doiIn <= 90];`), [[0, false], [0, 'Đàn cá xếp hình!', true], 12, true]);
});
test('tu ban: chon so vien va muc so du dung, moi vien van tru dung muc dan', () => {
  const chay = `for (let i = 0; i < 3000; i++) { luStep(.02); lu.shots = []; }`;
  assert.deepEqual(ban(`w.chip = 1e6; luTuBat(300, 0); const a = lu.tu; ${chay} return [a, lu.tu, w.live.luoi.shots, w.chip];`), [300, 0, 300, 1e6 - 30000]);
  assert.deepEqual(ban(`w.chip = 1000; luTuBat(1000, 650); ${chay} return [lu.tu, w.chip, w.live.luoi.shots];`), [0, 700, 3], 'khong xuong duoi muc dung');
  assert.deepEqual(ban(`w.chip = 1000; luTuBat(100, 700); ${chay} return [lu.tu, w.chip];`), [0, 700], 'xuong toi muc thi dung');
  assert.deepEqual(ban(`w.chip = 500; luTuBat(100, 900); ${chay} return [lu.tu, w.chip, w.live.luoi === undefined];`), [0, 500, true]);
  assert.deepEqual(ban(`w.chip = 1000; luTuBat(100, 900); lu.tu = 0; lu.hold = true; luFire(); return w.chip;`), 900);
  assert.deepEqual(ban(`return ['100.000', '100 000', '650', '0', ''].map(luTuDoc).concat(['100,5', '1.5', '-5', 'abc'].map(s => Number.isNaN(luTuDoc(s))));`), [100000, 100000, 650, 0, 0, true, true, true, true], 'dau cham la ngan nghin, sai thi khong ban');
  assert.deepEqual(ban(`luTuBat(7, -5); return [lu.tu, lu.dung];`), [100, 0], 'so la thi ve mac dinh');
});
test('bang thong tin: chip moi giay theo muc dan va nhip ban that, ngung thi ve 0, khong ghi DOM moi khung, khong doi chip', () => {
  const do_ = than => ban(`w.chip = 1e8; const o = { v: 0, n: 0 }; let t = 1000; lu.prev = t; const vien = () => w.live.luoi?.shots || 0;
    const khung = (n, giu) => { lu.hold = giu; for (let i = 0; i < n; i++) { t += 20; lu.prev = t; luStep(.02); lu.shots = []; const g = luTieuBuoc(t); if (g !== undefined) { o.v = g; o.n++; } } }; ${than}`);
  for (const [chuanBi, tra] of [['', 100], ['luBet = 5000;', 5000], ['lu.phao = luPhaoSo();', 200]]) {
    const r = do_(`${chuanBi} khung(500, true); const v = o.v, that = vien() * ${tra} / 10, ghi = o.n, chip = 1e8 - w.chip === vien() * ${tra}; khung(100, false); const sau = o.v, n = o.n; khung(200, false); return { v, that, ghi, chip, sau, them: o.n - n };`);
    assert.ok(Math.abs(r.v / r.that - 1) < .05, `${tra}: hien ${r.v}, that ${r.that}`);
    assert.ok(r.ghi <= 21, `10 giay ghi ${r.ghi} lan`); assert.equal(r.chip, true);
    assert.equal(r.sau, 0, 'ngung 2 giay thi ve 0'); assert.equal(r.them, 0, 'luc nghi khong ghi gi');
  }
  assert.equal(do_(`khung(26, false); lu.cool = 0; luFire(); khung(26, false); return o.v;`), 100, 'mot phat le khong bi nhan len');
  assert.equal(do_(`w.chip = 50; khung(100, true); return o.n;`), 0, 'khong ban duoc thi khong dem');
});
// Ban chay voi still() = false (load.js khoa cung la true): chay lai nguon trong mot ham rieng
const dong = than => plain(load().run(`(() => { const still = () => false; ${require('node:fs').readFileSync(require('node:path').join(__dirname, '../g/luoi.js'), 'utf8')}; ${BAN} ${than} })()`));
const LOAT = `w.chip = 1e6; lu.fish = [0, 1, 2, 3, 4, 5].map(i => Object.assign(ca(), { p: [.3 + i * .08, .4, .3 + i * .08, .4, .3 + i * .08, .4, .3 + i * .08, .4], ph: 0 })); lu.fish.forEach(luPlace); lu.cap = 0;
  const g0 = luHit; luHit = (b, f, r, c) => g0(b, f, () => 0, c); const n = luBom(400, 200), chip = w.chip, me = { ...w.live.luoi }, no = lu.no.map(x => -x.t / LU_NHANH), so = lu.texts.map(x => x.v).reduce((a, b) => a + b, 0), song = lu.fish.filter(luSong).length;`;
test('bat nhieu con cung luc: chip cong du ngay, hinh no lech nhip duoi 2 giay; giam chuyen dong thi no cung luc', () => {
  const r = dong(`${LOAT} const luc = []; let cu = 0; for (let i = 0; i < 300; i++) { luStep(.01); const k = lu.no.filter(x => x.t >= 0).length; if (k > cu) { luc.push(i / 100); cu = k; } } return { n, chip, me, no, so, song, luc, het: lu.fish.length, sau: w.chip };`);
  assert.equal(r.n, 6); assert.equal(r.chip, 1e6 - 600 + 1200, 'chip dung truoc khi hinh no xong'); assert.deepEqual([r.me.bet, r.me.back, r.so], [600, 1200, 1200]);
  assert.equal(r.song, 0, 'con cho no khong con ban trung duoc'); assert.equal(r.sau, r.chip, 'no xong khong cong them');
  assert.equal(r.no[0], 0); r.no.forEach((t, i) => { if (i) assert.ok(t > r.no[i - 1] + .05 && t < 1.7, String(r.no)); });
  assert.equal(r.luc.length, 6, 'sau lan no rieng ' + r.luc); assert.equal(r.het, 0);
  const e = ban(`${LOAT} return { chip, no };`); assert.equal(e.chip, r.chip); assert.ok(e.no.length === 6 && e.no.every(t => t === 0));
  assert.deepEqual(dong(`w.chip = 1e6; luShoot(100); const f = ca(); luPlace(f); lu.fish = [f]; const ra = []; for (let i = 0; i < 4; i++) { ra.push(luTre()); lu.T += .1; } return ra;`), [0, 0, 0, 0], 'bat lan luot thi khong phai cho');
});
test('kinh nut: trum o ca sau vung, con thuong chi o Mien Tay, giam chuyen dong thi khong co', () => {
  const than = `return Object.keys(LU_VUNG).map(id => { luVg = id; const co = m => { w.chip = 1e6; lu.kinh = null; lu.vong = []; w.live[id] = { ...luFresh(), bet: 100, back: 1e6, shots: 1 }; const f = ca(); f.sp = luLoai(id).find(x => x.m === m); luPlace(f); luCatch(f, { bet: 100 }, 100 * m); return !!lu.kinh; }; return [id, co(150), co(70)]; });`;
  assert.deepEqual(dong(than), [['luoi', true, false], ['longcung', true, false], ['bangcuc', true, false], ['mientay', true, true], ['vucsau', true, false], ['sanquai', true, false], ['khongchien', true, false], ['thietgiap', true, false]]);
  assert.ok(ban(than).every(x => !x[1] && !x[2]));
});
test('nhan he so: con dang khoa, con duoi con tro, con tren duong dan khi ngam bang phim; ngam bom thi khong', () => {
  assert.deepEqual(ban(`const a = ca(), b = ca(); b.p = b.p.map((v, i) => i % 2 ? .7 : .2); lu.fish = [a, b]; lu.fish.forEach(luPlace); const ai = () => lu.fish.indexOf(luNgamCa()), ra = [ai()];
    lu.tro = { x: a.x, y: a.y }; ra.push(ai()); lu.tro = { x: 5, y: 5 }; ra.push(ai()); lu.khoa = true; lu.muc = b; ra.push(ai()); lu.ngam = { x: 0, y: 0 }; ra.push(ai());
    lu.ngam = lu.tro = null; lu.khoa = false; lu.phim = true; luAim(a.x, a.y); ra.push(ai()); a.dead = .1; ra.push(ai()); return ra;`), [-1, 0, -1, 1, -1, 0, -1]);
});
test('bom khong tru duoc chip thi dung lai, khong tieu vien dang bay cua sung', () => {
  assert.deepEqual(ban(`w.chip = 1e6; for (let i = 0; i < 3; i++) luShoot(500); const L = w.live.luoi, truoc = [w.chip, L.air, L.airN, L.shots]; lu.fish = [ca(), ca(), ca()]; lu.fish.forEach(luPlace); lu.hoi.bom = 0; stake = luBet = 10.5;
    luBom(lu.fish[0].x, lu.fish[0].y); return JSON.stringify(truoc) === JSON.stringify([w.chip, L.air, L.airN, L.shots]);`), true);
});
