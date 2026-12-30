// Tien van phong chung tu hai nguoi that (dev/phong-chung.js), Lieng nhieu nguoi (dev/phong-lieng.js), no hu o phong chung. Chi DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const { create } = require('../server.js'), { hopLuat } = require('../choi.js'), { dongGoi } = require('../dong-goi.js'), { GOI } = require('../tinhlai.js');
const { mo, gieo } = require('./phong-do.js'), { tinhTien } = require('../dev/phong-chung.js');
const NOI = Object.fromEntries(['tienlen', 'demla', 'samloc', 'phom', 'lieng'].map(t => [t, require(`../dev/phong-${t}.js`)]));
const J = x => JSON.parse(JSON.stringify(x)), BON = [0, 1, 2, 3], nhomCua = b => BON.map(i => !!(b >> i & 1));
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('từ hai người thật: mọi ván của cả năm trò, mọi nhóm ghế, cả nhóm không bao giờ lấy được chip của nhà; máy nhất thì hoàn và không ghi sổ đếm', () => {
  const r = gieo(77); let hoan = 0, dem = 0;
  for (const [tro, noi] of Object.entries(NOI)) for (let v = 0; v < 24; v++) for (const b of tro === 'lieng' ? [3, 7, 10, 15] : [15]) {
    const g = noi.chia(100, null, r, nhomCua(b)); // danh bua cho nhanh: chi can trang thai cuoi van
    while (!noi.xong(g)) {
      const p = noi.luot(g), thu = tro === 'lieng' ? [{ viec: ['up', 'theo', 'to'][r(3)] }, { viec: 'theo' }] : tro === 'phom' ? [noi.tuDong(g, p)]
        : g.hoi ? [{ bao: r(6) === 0 }] : [{ la: J(hopLuat('tlLegal')(g.hands[p], g.table, g.must)[0] ?? null) }, { la: null }];
      assert.ok(thu.some(l => noi.di(g, p, l) !== null), `${tro}: kẹt`);
    }
    for (let n = 1; n < 16; n++) {
      const T = nhomCua(n), ghe = BON.filter(i => T[i]); if (ghe.length < 2 || (tro === 'lieng' && n !== b)) continue;
      for (const tile of [undefined, 85, 99]) {
        const l = ghe.map(i => tinhTien(noi, g, i, 100, tile, T)), dat = l.reduce((s, x) => s + x.dat, 0), tra = l.reduce((s, x) => s + x.tra, 0); dem++;
        assert.ok(tra <= dat, `${tro} ${n}: ${tra} > ${dat}`); assert.ok(l.every(x => Number.isInteger(x.tra) && x.tra >= 0 && x.dat <= noi.coc(100) && x.so[1] - x.so[0] === (x.hoan ? 0 : x.tra - x.dat)));
        if (!T[noi.thang(g)]) { hoan++; assert.ok(l.every(x => x.hoan && x.tra === x.dat && !x.so[0] && !x.so[1])); }
        else { // hoa hong tinh theo tong cuoc ghi so, cao nhat khoang 1%: nha phai thu duoc it nhat 1% cua so do
          const so = l.reduce((s, x) => s + x.so[0], 0); assert.ok(so > 0 && dat - tra >= so * .01 - 1e-9, `${tro}: nhà thu ${dat - tra} trên ${so}`);
        }
      }
    }
  }
  assert.ok(dem > 2000 && hoan > 300, `${dem} ${hoan}`);
});

test('từ hai người thật: con số cụ thể của từng trò', () => {
  const T = [true, false, true, true], tra = (tro, g, t = T) => BON.map(i => tinhTien(NOI[tro], g, i, 100, undefined, t).tra);
  assert.deepEqual(tra('tienlen', { win: 2 }), [0, 100, 285, 0]); assert.deepEqual(tra('tienlen', { win: 1 }), [100, 100, 100, 100]);
  assert.deepEqual(tra('phom', { winner: 0 }), [285, 100, 0, 0]);
  const tay = [[], [0, 1, 2], [0, 4], [4]]; // Dem La: ghe 2 con 2 la, ghe 3 con 1 la
  assert.deepEqual(tra('demla', { win: 0, hands: tay }), [2600 + 285, 2600, 2400, 2500]);
  assert.deepEqual(tra('samloc', { win: 0, sam: null, hands: tay }), [100 + 28, 100, 80, 90]);
  assert.deepEqual(tra('samloc', { win: 0, sam: 0, hands: tay }), [290, 100, 0, 0], 'báo Sâm trọn lọt ăn cả mức');
  assert.deepEqual(tra('samloc', { win: 0, sam: 2, chan: true, hands: tay }), [100 + 104, 100, 0, 90], 'báo hỏng mất cả mức');
  // Mot nguoi that: y nhu ban mot nguoi
  assert.deepEqual(tra('tienlen', { win: 2 }, [false, false, true, false]), [0, 0, 380, 0]); assert.equal(tinhTien(NOI.tienlen, { win: 2 }, 2, 100, 85, undefined).tra, 340);
});

test('Liêng một người thật: trả y hệt lgDi của bàn một người ở mọi nước, mọi ghế; hết giờ thì úp, không mất thêm', () => {
  const { lgDi, lgMoi } = hopLuat('({ lgDi, lgMoi })'), n = NOI.lieng, r = gieo(5); let thang = 0;
  for (let v = 0; v < 400; v++) for (const viec of ['up', 'theo', 'to']) {
    const ghe = v % 4, g = n.chia(100, null, r, BON.map(i => i === ghe)); assert.equal(g.turn, ghe);
    const tay = BON.map(k => J(g.tay[(ghe + k) % 4])), x = lgMoi(100, Array(12).fill([2, 0])); x.me = tay[0]; x.tay = tay.slice(1); const tra = lgDi(x, viec);
    assert.deepEqual(n.tuDong(g, ghe), { viec: 'up' });
    assert.notEqual(n.di(g, ghe, { viec }), null); while (!g.done) assert.notEqual(n.di(g, g.turn, n.tuDong(g, g.turn)), null);
    assert.equal(n.tra(g, ghe, 100), tra); assert.equal(n.dat(g, ghe, 100), x.bet); thang += tra > 0;
  }
  assert.ok(thang > 100);
});

test('Liêng từ hai người thật: thứ tự nói, theo, tố có trần, úp; ghế tự động không có bài; cược thật đúng số đã bỏ', () => {
  const n = NOI.lieng, T = [true, false, true, true], g = n.chia(100, 1, gieo(9), T), di = (ghe, viec) => n.di(g, ghe, { viec });
  assert.deepEqual(g.tay.map(h => h.length), [3, 0, 3, 3]); assert.equal(g.turn, 2, 'ghế đi trước là ghế tự động thì tới người kế'); assert.equal(n.coc(100), 400);
  assert.equal(di(0, 'theo'), null, 'chưa tới lượt'); for (const x of [null, {}, { viec: 'bao' }, { viec: ['to'] }]) assert.equal(n.di(g, 2, x), null);
  assert.equal(di(2, 'theo'), 'xem bài'); assert.equal(di(3, 'to'), 'tố'); assert.equal(di(0, 'theo'), 'theo gà'); assert.equal(g.turn, 2, 'có người tố thì người đã xem bài phải nói lại');
  assert.deepEqual(n.tuDong(g, 2), { viec: 'up' }, 'hết giờ mà phải thêm chip thì úp'); assert.equal(di(2, 'to'), 'tố'); assert.equal(di(3, 'to'), 'tố'); assert.equal(g.cao, 4);
  assert.equal(di(0, 'to'), null, 'hết trần tố'); assert.equal(di(0, 'up'), 'úp bài'); assert.ok(!g.done); assert.equal(di(2, 'theo'), 'theo gà'); assert.ok(g.done);
  assert.deepEqual(g.cuoc, [2, 0, 4, 4]); assert.ok([2, 3].includes(g.win)); assert.equal(n.tra(g, g.win, 100), 950); assert.equal(n.dat(g, 0, 100), 200);
  const h = n.chia(100, 0, gieo(10), T); n.di(h, 0, { viec: 'to' }); n.di(h, 2, { viec: 'up' }); n.di(h, 3, { viec: 'up' }); assert.ok(h.done); assert.equal(h.win, 0, 'còn một người thì ăn gà'); assert.equal(n.tra(h, 0, 100), 380);
  assert.equal(n.di(h, 0, { viec: 'theo' }), null); assert.deepEqual(n.tuDong(n.chia(100, 0, gieo(11), T), 0), { viec: 'theo' }, 'hết giờ mà không phải thêm chip thì xem bài');
});

let luong, ra; // luong phu that cua trang /toi trong mot hop vm
function tinhLai(b) {
  if (!luong) {
    const ctx = vm.createContext({ console, crypto: crypto.webcrypto, performance, structuredClone }); ctx.self = ctx;
    ctx.importScripts = (...l) => l.forEach(u => vm.runInContext(u.startsWith('/api/tinhlai?tep=') ? GOI[u.slice(17)] : doc(u), ctx, { filename: u }));
    ctx.postMessage = x => { ra = J(x); }; vm.runInContext(doc('dev/tinhlai-tho.js'), ctx, { filename: 'tinhlai-tho' }); luong = ctx;
  }
  luong.onmessage({ data: J(b) }); return ra;
}
const blai = async (x, van) => (await x.c('GET', 'bienlai/mot?van=' + van)).j;

for (const tro of Object.keys(NOI)) test(`${tro}: phòng chung bật sẵn; ván một và hai người, chip khớp sổ, biên lai tính lại khớp`, async t => {
  const m = await mo(t, undefined, undefined, tro), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), lech = a.lech(); await a.vao(); let hai = 0;
  for (let v = 0; v < 4; v++) {
    if (v === 1) await b.vao(); const ds = v ? [a, b] : [a]; if (v) for (const x of ds) await x.san();
    const truoc = ds.map(x => x.chip()); await m.chia(); const V = m.phong()[0].van; ds.forEach((x, i) => assert.equal(x.chip(), truoc[i] - NOI[tro].coc(100)));
    await m.xong(); assert.equal(m.coc(), 0); hai += V.nguoi.filter(Boolean).length === 2; let tong = 0;
    for (const [i, x] of ds.entries()) {
      const l = await blai(x, V.id), r = tinhLai(l), lai = x.chip() - truoc[i]; tong += lai; assert.equal(r.tt, 'khop', JSON.stringify([r, l.kq])); assert.equal(l.khop, true); assert.equal(l.lai, lai); assert.equal(x.live(), 0); assert.equal(x.lech(), lech);
      const y = J(l); y.tra += 1; assert.equal(tinhLai(y).tt, 'lech'); const z = J(l); z.kq.nguoi = z.kq.nguoi.map(k => !k); assert.equal(tinhLai(z).tt, 'lech');
    }
    assert.equal(V.ket.some(x => x.hoan), ds.length > 1 && !V.nguoi[NOI[tro].thang(V.g)], 'trang chỉ ghi hoàn chip khi ghế tự động về nhất');
    if (ds.length > 1) assert.ok(tong <= 0, 'hai người gộp lại không ăn được chip của nhà');
    await m.chay(() => m.phong()[0].pha === 'cho');
  }
  assert.equal(hai, 3);
});

test('Liêng ở máy chủ: người chơi tự nói, chỉ thấy bài mình, giữ 4 mức rồi trả phần không cược; giới hạn cược chỉ tính phần cược thật', async t => {
  const m = await mo(t, undefined, undefined, 'lieng'), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), ngheo = await m.nguoi('ngheo_0', 399); assert.equal((await ngheo.vao()).st, 400);
  await a.vao(); await b.vao(); const truoc = a.chip() + b.chip(); await m.chia(); const P = m.phong()[0]; assert.equal(a.chip() + b.chip(), truoc - 800);
  for (const viec of ['theo', 'to', 'theo']) { let x, d; for (const y of [a, b]) { d = await y.xem(); assert.equal(d.g.hands, undefined); assert.deepEqual(d.g.hand, J(P.van.g.tay[d.toi])); assert.ok(!JSON.stringify(d).includes(JSON.stringify(P.van.g.tay[P.van.g.nguoi.findIndex((n, i) => n && i !== d.toi)]))); if (d.g.turn === d.toi) x = [y, d]; }
    const r = await x[0].lenh(x[1], { viec, them: 99 }); assert.equal(r.st, 200, JSON.stringify(r.j)); }
  assert.ok(P.van.g.done); await m.xong(); assert.equal(a.chip() + b.chip(), truoc - 20, 'mỗi người cược 2 mức, phế 5% của 400');
  for (const x of [a, b]) { assert.equal(m.app.q("SELECT TOTAL(dat) n FROM tro_nguoi WHERE pid = ? AND tro = 'lieng'").get(x.uid).n, 200); assert.equal(m.app.q('SELECT dat FROM gh_ngay WHERE pid = ?').get(x.uid).dat, 200); assert.equal((await blai(x, P.van.id)).dat, 200); }
});

test('nổ hũ ở phòng chung: chỉ trò được phép, rút từ dãy số đã cam kết, không rút ở ván hoàn chip, biên lai tính lại khớp', async t => {
  const hu = (m, tro) => m.app.q('UPDATE config SET json = json_set(json, ?, json(?))').run(`$.tile."hu:${tro}"`, JSON.stringify({ n: 200, x: 3, bat: true }));
  for (const tro of ['tienlen', 'demla', 'samloc', 'lieng']) { // CAM_HU: ghi thang vao cau hinh cung khong duoc rut
    const m = await mo(t, undefined, undefined, tro), a = await m.nguoi('lan_1'); hu(m, tro); await a.vao(); await m.chia(); assert.equal(m.phong()[0].van.ai.find(x => x.pid).hu, null); await m.xong();
    assert.deepEqual(J(m.app.q('SELECT hu, huThu, huMuc FROM pb_van_ng').get()), { hu: 0, huThu: null, huMuc: null }); await m.tat();
  }
  const m = await mo(t, undefined, undefined, 'phom'), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), lech = a.lech(); hu(m, 'phom'); await a.vao(); await b.vao(); let no = 0, hoan = 0;
  for (let i = 0; i < 14; i++) {
    await m.chia(); const V = m.phong()[0].van, r0 = V.r, truoc = [a.chip(), b.chip()]; assert.deepEqual(J(V.ai.filter(x => x.pid).map(x => x.hu)), [{ n: 200, x: 3 }, { n: 200, x: 3 }]);
    if (i % 2) V.r = n => { if (n !== 200) return r0(n); V.rut.push([n, 0]); return 0; }; // ep trung de thu duong tra hu
    await m.xong(); const may = !V.ai[V.g.winner].pid, l = await blai(a, V.id), k = V.ket.find(x => x.ghe === l.buoc[0].cuoc.ghe);
    if (may) { hoan++; assert.equal(l.hu, 0); assert.equal(l.congBang.huThu, undefined); assert.ok(V.rut.every(([n]) => n !== 200)); assert.equal(a.chip(), truoc[0] + 100); }
    else if (i % 2) { no++; assert.equal(l.hu, 300); assert.equal(k.hu, 300); assert.equal(a.chip() + b.chip(), truoc[0] + truoc[1] + 190 + 600); }
    const r = tinhLai(l); assert.equal(r.tt, 'khop', JSON.stringify([r, l])); assert.equal(l.khop, true); assert.equal(a.lech(), lech); if (l.hu) { const y = J(l); y.congBang.rut[y.congBang.huThu - 1][1] = 1; assert.equal(tinhLai(y).tt, 'lech'); }
    await m.chay(() => m.phong()[0].pha === 'cho'); await a.san(); await b.san();
  }
  assert.ok(no && hoan, `${no} ${hoan}`);
  // Nhom biet bai nhau: phe 5% luon lon hon phan hu cao nhat duoc phep (tong khong qua 99%)
  assert.equal(require('../choi.js').mucHu('phom', { tile: { 'hu:phom': { n: 20, x: 1, bat: true } } }), null);
});

test('nổ hũ ở phòng chung: một người có mức riêng mà cộng hũ vượt 99% thì cả ván không rút hũ, kẻo nhóm nhường người đó về nhất thu trên 100%', async t => {
  const m = await mo(t, undefined, undefined, 'phom'), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2');
  m.app.q('UPDATE config SET json = json_set(json, ?, json(?))').run('$.tile."hu:phom"', JSON.stringify({ n: 200, x: 3, bat: true }));
  await b.vao(); await m.chia(); assert.deepEqual(J(m.phong()[0].van.ai.find(x => x.pid).hu), { n: 200, x: 3 }, 'một mình thì hũ theo mức của mình'); await m.xong();
  m.app.q("INSERT INTO nr_tile_tk(pid, tro, muc) VALUES(?, 'phom', 99)").run(a.uid); await a.vao(); await m.chay(() => m.phong()[0].pha === 'cho'); await a.san(); await b.san();
  await m.chia(); const V = m.phong()[0].van; assert.equal(V.nguoi.filter(Boolean).length, 2); assert.ok(V.ai.every(x => !x.hu)); await m.xong();
  assert.ok(V.rut.every(([n]) => n !== 200)); assert.equal(m.app.q('SELECT COUNT(*) n FROM pb_van_ng WHERE van = ? AND huMuc IS NOT NULL').get(V.id).n, 0);
  for (const x of [a, b]) { const l = await blai(x, V.id); assert.equal(l.congBang.ap.hu, null); assert.equal(tinhLai(l).tt, 'khop'); }
});

test('LIVE: gói đóng không có tiền phòng chung, Liêng nhiều người', async t => {
  const m = await mo(t, undefined, create); assert.deepEqual(Object.keys(m.app.routes).filter(k => k.includes('/phong')), []);
  const goi = fs.mkdtempSync(path.join(os.tmpdir(), 'phong-goi-')); t.after(() => fs.rmSync(goi, { recursive: true, force: true }));
  const { ds } = dongGoi(path.join(goi, 'live')); assert.deepEqual(ds.filter(f => /phong-(chung|lieng)|^dev\//.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(goi, 'live', f), 'utf8'), /phongChung|phong-chung|phong-lieng|api\/phong|kmGhi/, f);
});
