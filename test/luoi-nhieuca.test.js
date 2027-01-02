// San dong ca, ca boi tu bon phia: khong duoc lam nguoi choi loi hon. Moi vien trung toi da mot con, truot thi hoan dung so da tru
const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const plain = v => JSON.parse(JSON.stringify(v));
const BAN = `window.rand = (a, b) => a + Math.random() * (b - a);
  lu = { gx: .5, may: [], dan: [], khoa: false, tu: 0, muc: null, chon: new Set(), hoi: { bang: 0, bom: 0, moi: 0 }, bang: 0, fx: [], hut: null, ngam: null, nho: {}, loai: luLoai(), no: [], phao: null, vong: [], kinh: null, loe: 0, nhan: 0, rung: 0, nang: 0, fish: [], shots: [], nets: [], texts: [], coins: [], W: 390, H: 640, d: 1, s: .75, cap: 0, ang: -1.57, cool: 0, kick: 0, T: 0, bossIn: 9, said: '' };
  w.chip = 1e12; luBet = 100;`;
const chay = than => plain(load('g/luoi.js').run(`(() => { ${BAN} ${than} })()`));

test('san choi: tran ca tang theo dien tich, ca thuc su len tran, boi vao tu ca bon phia', () => {
  const r = chay(`luHud = luNut = luSay = () => {}; const tran = [luTran(220000), luTran(400000), luTran(700000)]; lu.cap = tran[0]; const huong = [0, 0, 0, 0]; let dinh = 0, thay = 0, n = 0; const da = new Set();
    for (let i = 0; i < 7500; i++) { luStep(.02); for (const f of lu.fish) if (!f.doi && !da.has(f)) { da.add(f); const [a, b] = f.p, [c, d] = f.p.slice(6); huong[f.doc ? (d > b ? 2 : 3) : (c > a ? 0 : 1)]++; }
      if (i > 500) { dinh = Math.max(dinh, lu.fish.length); thay += lu.fish.filter(luSong).length; n++; } }
    return { tran, huong, dinh, thay: thay / n };`);
  assert.deepEqual(r.tran, [46, 56, 66]);
  assert.ok(r.huong.every(v => v > 30), 'du bon huong: ' + r.huong);
  assert.ok(r.dinh <= 46 + 2 + 12, 'khong vuot tran (cong mot doi hinh): ' + r.dinh);
  assert.ok(r.thay > 17, 'so con tren man trung binh ' + r.thay);
});

test('rong va con dung thang chi boi ngang', () => {
  assert.equal(chay(`let doc = 0; for (const v of Object.keys(LU_VUNG)) for (const f of luLoai(v)) if (luDang(f.id).trum || luDang(f.id).dung) for (let i = 0; i < 200; i++) if (luHuong(f) > 1) doc++; return doc;`), 0);
});

// Dan that trong luStep va luBom: moi lan trung ghi lai xac suat bat va so chip da tra cho vien do
const DEM = `const g0 = luHit, so = { trung: 0, tra: 0, mong: 0, hoan: 0, vien: 0, lech: 0 };
  luHit = (bet, f) => { const tra = f.tra ?? bet, p = Math.min(1, Math.round(luTile() * (f.bat ?? 1)) / (1000 * f.m)); so.trung++; so.tra += tra; so.mong += p * bet * f.m; if (Math.abs(p * bet * f.m / tra - .955) > 1e-9) so.lech++; return g0(bet, f, () => 1e9); };
  luHud = luNut = luSay = () => {}; const h0 = luRefund; luRefund = (bet, n) => { so.hoan++; return h0(bet, n); };
  const s0 = luShoot; luShoot = b => { const ok = s0(b); if (ok) so.vien++; return ok; };`;

test('nhieu ca hay it ca, sung nao, phao, don danh: tra ve ly thuyet moi chip tieu van dung 95,5%, khong vien nao tinh hai lan', () => {
  for (const cap of [6, 34, 90]) for (const [bet, phao] of [[100, false], [5000, false], [500, true]]) {
    const r = chay(`${DEM} lu.cap = ${cap}; luBet = ${bet}; if (${phao}) lu.phao = luPhaoSo(); lu.filling = true; lu.hold = true; let bom = 0, lon = 0; const bk = [];
      for (let i = 0; i < 500; i++) { lu.ang = -1.57 + 1.3 * Math.sin(i / 37); luStep(.02); if (i % 50 === 0) { lu.hoi.bom = lu.hoi.moi = lu.hoi.bang = 0; const t = so.trung, k = luBom(195, 300); bom += k; lon = Math.max(lon, k); if (so.trung - t !== k) bk.push([k, so.trung - t]); luMoi(); if (i % 100 === 0) luBang(); } }
      lu.hold = false; for (let i = 0; i < 300; i++) luStep(.02);
      const L = w.live.luoi; return { ...so, bom, lon, max: luKn().bom.max, bk, con: lu.shots.length, L, chip: 1e12 - w.chip };`);
    const ten = `cap ${cap}, muc ${bet}, phao ${phao}`;
    assert.equal(r.lech, 0, ten); assert.deepEqual(r.bk, [], ten); assert.ok(r.lon <= r.max, ten);
    assert.equal(r.con, 0, ten); assert.equal(r.vien, r.trung + r.hoan, ten + ': moi vien hoac trung mot con hoac duoc hoan');
    assert.equal(r.L.bet, r.tra, ten + ': chip tieu chi gom vien trung'); assert.equal(r.chip, r.tra, ten);
    assert.ok(r.trung > 40 && Math.abs(r.mong / r.tra - .955) < 1e-9, ten + ` ${r.mong / r.tra}`);
  }
});

test('bang chon sung: di qua moi muc dan cua cac sanh, doi sanh khi can, khong dung chip', () => {
  const r = chay(`w.chip = 1000; const ds = luMoiMuc(); luChonMuc(5000); const a = [luBet, luSanh().id]; luChonMuc(100); luChonMuc(77); return [ds, a, luBet, luSanh().id, w.chip];`);
  assert.deepEqual(r, [[50, 100, 300, 400, 500, 1000, 2000, 3000, 4000, 5000], [5000, 'lon'], 100, 'thuong', 1000]);
});

test('bang he so moi vung giu nguyen: lam dong ca chi doi so con moi dan', () => {
  const r = chay(`return Object.fromEntries(Object.keys(LU_VUNG).map(v => [v, luLoai(v).filter(f => !f.boss).map(f => [f.m, luChet(f)])]));`); // boss: test/luoi-boss.test.js
  const he = { luoi: [2, 2, 3, 3, 5, 8, 12, 20, 30, 45, 70, 150] };
  for (const v of ['luoi', 'longcung', 'bangcuc', 'mientay', 'vucsau', 'sanquai']) {
    assert.deepEqual(r[v].map(x => x[0]).sort((a, b) => a - b), he[v] || [2, 3, 5, 8, 12, 20, 30, 45, 70, 150], v);
    for (const [m, p] of r[v]) assert.ok(Math.abs(p * m - 955000) < 1e-3, `${v} x${m}: ${p}`);
  }
});

test('ca rai deu ca be tu luc moi mo, tung con nhin ro: khong don thanh mot dai giua man', () => {
  for (const v of ['luoi', 'longcung', 'bangcuc', 'mientay', 'vucsau', 'sanquai']) {
    const r = chay(`luVg = '${v}'; luHud = luNut = luSay = () => {}; const cao = [0, 0, 0], che = [0, 0]; let so = 0;
      for (let lan = 0; lan < 8; lan++) { Object.assign(lu, { loai: luLoai(), W: 1090, H: 475, s: 1.09, fish: [], bossIn: 99, doiIn: 99, doiBao: null, tha: 0, cap: luTran(1090 * 475) });
        for (let i = 0; i < LU_LAP; i++) { lu.filling = true; lu.dau = i < LU_LAP * .6 ? [.08, 1] : [-.5, .05]; luStock(0); } lu.filling = false;
        for (let i = 0; i <= 540; i++) { luStep(1 / 60); if (i % 180 !== 30) continue;
          const ds = lu.fish.filter(f => f.x > 0 && f.x < lu.W && f.y > 0 && f.y < lu.H).map(f => luToi(f)[0]); so += ds.length / 24;
          lu.fish.forEach(f => { if (f.x > 0 && f.x < lu.W && f.y > 0 && f.y < lu.H) cao[Math.min(2, f.y / lu.H * 3 | 0)]++; });
          ds.forEach((a, k) => { che[0]++; if (ds.some((b, j) => j !== k && luHo(a, b) < .6)) che[1]++; }); } }
      return { cao: cao.map(n => n / (cao[0] + cao[1] + cao[2])), che: che[1] / che[0], so };`);
    assert.ok(r.cao.every(c => c > .2 && c < .48), `${v} chieu cao ${r.cao}`);
    assert.ok(r.che < .22, `${v} so con chong sat nhau ${r.che}`);
    assert.ok(v === 'sanquai' ? r.so > 9 && r.so < 24 : r.so > 18, `${v} so con ${r.so}`); // san quai: it con, con to
  }
});

test('sung nguoi choi giua day (co may hay khong), mot dan noi duoi tren cung mot duong boi', () => {
  const r = chay(`const gx = [true, false].map(co => { lu.coMay = co; lu.may = null; luBan(); return luGun().x / lu.W; });
    const dan = luDan(lu.loai[0], 0, 6); return { gx, duong: new Set(dan.map(f => JSON.stringify(f.p))).size, u: dan.map(f => f.u) };`);
  assert.deepEqual(r.gx, [.5, .5]);
  assert.equal(r.duong, 1);
  assert.ok(r.u.every((u, i) => !i || u < r.u[i - 1]), 'con sau di sau con truoc: ' + r.u);
});

test('muoi muc dan mac dinh, nam muc moi sanh: moi muc mot khau sung, mot vien dan, mot mau va co rieng, lon dan theo muc', () => {
  const g = require('./load.js').load('g/luoi.js');
  const r = JSON.parse(g.run(`JSON.stringify({ bac: LU_BETS.map(luBac), cap: LU_BETS.map(luCap), la: [luBac(1), luBac(150), luBac(9e4)], ten: LU_BETS.map(luTenDu), mau: LU_MUC.map(String), d: LU_CO.map(x => x.d), dan: LU_CO.map(x => x.dan), net: LU_CO.map(x => x.net), kit: LU_KIT.length, dk: LU_DANKIT.length })`));
  assert.deepEqual(r.bac, [0, 1, 2, 3, 8, 4, 5, 6, 7, 9]); assert.deepEqual(r.cap, [0, 0, 1, 1, 1, 2, 2, 3, 3, 3]); assert.deepEqual(r.la, [0, 1, 9]);
  assert.equal(new Set(r.bac.slice(0, 5)).size, 5); assert.ok(!r.bac.slice(0, 5).some(x => r.bac.slice(5).includes(x)), 'hai sanh khong chung sung');
  assert.equal(new Set(r.ten).size, 10); assert.equal(new Set(r.mau).size, 10); assert.equal(r.kit, 10); assert.equal(r.dk, 10);
  for (const k of ['d', 'dan', 'net']) assert.ok(r.bac.map(b => r[k][b]).every((v, i, a) => !i || v > a[i - 1]), k); // tang dan theo muc dan
});

test('ghe may ban ca: ban DEV mang biet danh khac nhau, goi LIVE van ghi Máy 1, 2, 3 va khong con biet danh', () => {
  const fs = require('node:fs'), path = require('node:path'), { load } = require('./load.js'), { boDev } = require('../dong-goi.js');
  const src = fs.readFileSync(path.join(__dirname, '../g/luoi.js'), 'utf8'), live = boDev('g/luoi.js', src);
  assert.doesNotMatch(live, /luBiDanh|LU_BIDANH/);
  const ten = ma => { const g = load(); g.run(ma); return JSON.parse(g.run(`window.rand = (a, b) => (a + b) / 2; lu = { W: 800, H: 500, s: 1, coMay: true }; luBan(); const a = lu.may.map(m => m.ten); lu.W = 500; luBan(); JSON.stringify([a, lu.may.map(m => m.ten)])`)); };
  const [a, sau] = ten(src);
  const cac = Array.from({ length: 20 }, () => ten(src)[0]); assert.ok(new Set(cac.map(x => x.length)).size > 1 && new Set(cac.map(String)).size > 10, 'so may va ten doi moi lan vao');
  assert.ok(a.length >= 2 && a.length <= 6); assert.equal(new Set(a).size, a.length); assert.ok(a.every(t => !/Máy/.test(t)), a.join()); assert.equal(sau.length, Math.min(a.length, 4), 'man hep toi da 4 may'); assert.ok(sau.every(t => a.includes(t)), 'doi co man khong doi ten');
  assert.deepEqual(ten(live)[0], ['Máy 1', 'Máy 2', 'Máy 3']);
});
