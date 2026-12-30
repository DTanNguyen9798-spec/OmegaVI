// Texas Hold'em o phong choi chung (dev/phong-texas.js). Chi DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const { create, setAdmin } = require('../server.js'), { dongGoi } = require('../dong-goi.js'), { GOI } = require('../tinhlai.js');
const { mo, gieo, MK } = require('./phong-do.js'), { tinhTien } = require('../dev/phong-chung.js'), N = require('../dev/phong-texas.js'), { ghiCap } = require('../dev/phong-chan.js');
const J = x => JSON.parse(JSON.stringify(x)), BON = [0, 1, 2, 3], tong = l => l.reduce((s, x) => s + x, 0);
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const bai = s => s.split(' ').map(x => ['', '', '2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'].indexOf(x[0]) > 1 ? ['', '', '2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'].indexOf(x[0]) : null).map((r, i) => [r, 'scdh'.indexOf(s.split(' ')[i][1])]);

test('so bài: đếm hết 2.598.960 tay năm lá đúng số từng hạng', () => {
  const bo = []; for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) bo.push([r, s]);
  const dem = Array(9).fill(0);
  for (let a = 0; a < 48; a++) for (let b = a + 1; b < 49; b++) for (let c = b + 1; c < 50; c++) for (let d = c + 1; d < 51; d++) for (let e = d + 1; e < 52; e++) dem[N.manhNhat([bo[a], bo[b], bo[c], bo[d], bo[e]]).hang]++;
  assert.deepEqual(dem, [1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40]);
});

test('so bài: bảy chọn năm, át đứng cuối sảnh, lá phụ, hòa', () => {
  const m = s => N.manhNhat(bai(s));
  assert.equal(m('As 2c 3d 4h 5s 9c Jd').ten, 'Sảnh');
  assert.ok(m('As 2c 3d 4h 5s 9c Jd').v < m('2c 3d 4h 5s 6s 9c Jd').v, 'sảnh 5 cao nhỏ hơn sảnh 6 cao');
  assert.equal(m('Ts Js Qs Ks As 2c 3d').ten, 'Sảnh rồng');
  assert.equal(m('2s 5s 7s 9s Js 8c Td').ten, 'Thùng', 'thùng hơn sảnh');
  assert.equal(m('9s 9c 9d 4h 4s 4c 2d').ten, 'Cù lũ', 'hai bộ ba thành cù lũ');
  assert.ok(m('Ks Kc 9d 9h 5s 5c Ad').v > m('Ks Kc 9d 9h Qs 2c 3d').v, 'ba đôi: lấy hai đôi lớn và lá phụ lớn nhất');
  assert.ok(m('As Ac Kd 7h 5s 3c 2d').v > m('Ad Ah Qc Js 9s 3c 2d').v);
  assert.equal(m('As Kc Qd Js 9h 3c 2d').v, m('Ac Kd Qh Jc 9s 4c 2h').v, 'chất không phân cao thấp');
});

test('pot phụ: chia theo từng mức góp, phần không ai theo trả lại, người úp không ăn', () => {
  assert.deepEqual(N.chiaPot([100, 300, 500, 500], [false, false, false, false]), { pots: [{ so: 400, ai: [0, 1, 2, 3] }, { so: 600, ai: [1, 2, 3] }, { so: 400, ai: [2, 3] }], hoan: [0, 0, 0, 0] });
  assert.deepEqual(N.chiaPot([100, 900, 0, 300], [false, false, true, false]), { pots: [{ so: 300, ai: [0, 1, 3] }, { so: 400, ai: [1, 3] }], hoan: [0, 600, 0, 0] });
  // Nguoi up bo nhieu hon nguoi tat tay: phan du van nam trong pot cho nguoi con lai
  assert.deepEqual(N.chiaPot([100, 500, 500, 0], [false, true, false, true]), { pots: [{ so: 300, ai: [0, 2] }, { so: 800, ai: [2] }], hoan: [0, 0, 0, 0] });
  assert.deepEqual(N.chiaPot([100, 500, 500, 0], [false, true, true, true]), { pots: [{ so: 1100, ai: [0] }], hoan: [0, 0, 0, 0] }, 'phần chỉ người đã úp góp dồn vào pot dưới');
  // Tra tien: ba nguoi tat tay 1000, 3000, 9000 cung bang bai chung
  const g = { nut: 0, hoan: [0, 0, 6000, 0], pots: [{ so: 3000, win: [0] }, { so: 4000, win: [1, 2] }] };
  assert.deepEqual(BON.map(i => N.tra(g, i, 100)), [2850, 1900, 1900, 0], 'phần không ai theo không nằm trong tiền trả');
  assert.deepEqual(BON.map(i => N.dat({ ...g, tong: [1000, 3000, 9000, 0] }, i)), [1000, 3000, 3000, 0]);
  assert.equal(N.tra({ nut: 3, hoan: [0, 0, 0, 0], pots: [{ so: 101, win: [0, 2] }] }, 0, 1, 99), 50, 'chip lẻ cho ghế gần bên trái nút, phế làm tròn xuống');
});

const van = (mang, nguoi = [true, true, true, false], truoc = 3, hat = 5) => N.chia(100, truoc, gieo(hat), nguoi, mang);

test('mù, thứ tự nói, quyền mù lớn, tố tối thiểu, tất tay thiếu không mở lại quyền tố', () => {
  let g = van([10000, 10000, 10000]);
  assert.deepEqual([g.nut, g.sb, g.bb, g.turn], [0, 1, 2, 0]); assert.deepEqual(g.tong, [0, 50, 100, 0]); assert.deepEqual(g.tay.map(h => h.length), [2, 2, 2, 0]); assert.equal(g.vong, 0);
  assert.equal(N.di(g, 1, { viec: 'theo' }), null, 'chưa tới lượt'); assert.equal(N.di(g, 0, { viec: 'xem' }), null);
  for (const l of [null, {}, { viec: 'bao' }, { viec: 'to' }, { viec: 'to', so: 199 }, { viec: 'to', so: 10001 }, { viec: 'to', so: 200.5 }, { viec: 'to', so: '200' }]) assert.equal(N.di(g, 0, l), null, JSON.stringify(l));
  N.di(g, 0, { viec: 'theo' }); N.di(g, 1, { viec: 'theo' }); assert.equal(g.turn, 2); assert.deepEqual(N.chon(g, 2), { theo: 0, toMin: 200, toMax: 10000 }, 'mù lớn được quyền tố');
  N.di(g, 2, { viec: 'xem' }); assert.equal(g.vong, 1); assert.equal(g.turn, 1, 'sau flop người ngồi sau nút đi trước'); assert.equal(N.xem(g, null).chung.length, 3);
  // Tat tay thieu: ghe 0 to 300, ghe sau tat tay 400 (tang 100 < 300): ghe 0 chi duoc theo hay up
  g = van([10000, 500, 10000]); N.di(g, 0, { viec: 'to', so: 300 }); N.di(g, 1, { viec: 'het' }); assert.equal(g.cao, 500, 'tố thêm 200 bằng đúng mức tối thiểu'); assert.equal(N.chon(g, 2).toMin, 700);
  g = van([10000, 400, 10000]); N.di(g, 0, { viec: 'to', so: 300 }); N.di(g, 1, { viec: 'het' }); N.di(g, 2, { viec: 'theo' }); assert.equal(g.turn, 0); assert.deepEqual(N.chon(g, 0), { theo: 100, toMin: null, toMax: null }); assert.equal(N.di(g, 0, { viec: 'to', so: 900 }), null); assert.equal(N.di(g, 0, { viec: 'het' }), null);
});

test('hai người: nút là mù nhỏ, đi trước preflop; tất tay hết thì lật đủ năm lá', () => {
  const g = van([10000, 3000], [true, true, false, false], null);
  assert.equal(g.nut, g.sb); assert.equal(g.turn, g.nut); const a = g.turn, b = 1 - a;
  N.di(g, a, { viec: 'het' }); assert.ok(!g.done); assert.equal(g.turn, b); N.di(g, b, N.chon(g, b).toMax === null ? { viec: 'theo' } : { viec: 'het' });
  assert.ok(g.done); assert.equal(N.xem(g, null).chung.length, 5); assert.equal(tong(g.pots.map(p => p.so)), 6000); assert.equal(tong(g.hoan), tong(g.tong) - 6000, 'phần người nhiều chip không ai theo được trả lại');
});

test('úp hết: người còn lại ăn, ván xong thì lật hết bài kể cả ghế đã úp', () => {
  const g = van([10000, 10000, 10000]); N.di(g, 0, { viec: 'up' }); assert.equal(N.xem(g, null).hands, undefined); N.di(g, 1, { viec: 'up' });
  const x = N.xem(g, null); assert.ok(g.done); assert.equal(x.lat, false); assert.deepEqual(x.hands, [g.tay[0], g.tay[1], g.tay[2], null]); assert.deepEqual(x.chung, g.bai); assert.deepEqual(x.ten, [null, null, null, null]);
  assert.deepEqual(x.pots, [{ so: 100, ai: [2], win: [2] }]); assert.deepEqual(x.hoan, [0, 0, 50, 0]); assert.equal(N.tra(g, 2, 100), 95, 'phế chỉ trên phần có người theo'); assert.equal(N.dat(g, 2), 50, 'phần không ai theo chưa tính là đã cược');
});

test('trang chỉ có bài của mình, không có bộ bài chung chưa mở', () => {
  const g = van([10000, 10000, 10000]);
  for (const k of [null, 0, 1, 2]) { const s = JSON.stringify(N.xem(g, k)), x = N.xem(g, k); assert.equal(x.tay, undefined); assert.equal(x.hands, undefined); assert.equal(x.bai, undefined); assert.deepEqual(x.hand, k === null ? null : g.tay[k]);
    for (const j of BON) if (j !== k && g.tay[j].length) assert.ok(!s.includes(JSON.stringify(g.tay[j]))); }
});

test('đánh bừa hàng chục nghìn ván: không kẹt, chip không tự sinh, từ hai người thật cả nhóm không bao giờ lấy được chip của nhà', () => {
  const r = gieo(123); let phu = 0, hoa = 0, dai = 0;
  for (let v = 0; v < 30000; v++) {
    const n = 2 + r(3), T = BON.map(i => i < n), xoay = r(4), nguoi = BON.map(i => T[(i + xoay) % 4]), mang = BON.map(i => nguoi[i] ? 1000 + r(3) * 500 + r(9000) * (r(2)) : undefined);
    const g = N.chia(100, r(2) ? r(4) : null, r, nguoi, mang); let buoc = 0;
    while (!g.done) {
      const p = g.turn, c = N.chon(g, p), l = [{ viec: 'up' }, { viec: c.theo ? 'theo' : 'xem' }, { viec: c.theo ? 'theo' : 'xem' }, c.toMin !== null && { viec: 'to', so: c.toMin + r(c.toMax - c.toMin + 1) }, c.toMin !== null && { viec: 'to', so: c.toMin }, { viec: 'het' }].filter(Boolean);
      if (N.di(g, p, l[r(l.length)]) === null) assert.notEqual(N.di(g, p, { viec: c.theo ? 'theo' : 'xem' }), null);
      assert.ok(++buoc < 200, 'kẹt'); assert.ok(g.con.every((x, i) => x >= 0 && x + g.tong[i] === g.vao[i] || !g.trong[i]));
    }
    assert.equal(tong(g.pots.map(p => p.so)) + tong(g.hoan), tong(g.tong));
    assert.equal(tong(BON.map(i => N.tra(g, i, 100, 100))) <= tong(g.tong), true);
    const l = BON.filter(i => nguoi[i]).map(i => tinhTien(N, g, i, 100, undefined, nguoi));
    assert.ok(tong(l.map(x => x.tra)) <= tong(l.map(x => x.dat)), 'nhà phải chi thêm'); assert.ok(l.every(x => Number.isSafeInteger(x.tra) && x.tra >= 0 && !x.hoan));
    for (const i of BON) { assert.ok(g.tong[i] <= g.vao[i]); if (!nguoi[i]) assert.equal(g.tong[i], 0, 'ghế tự động không góp'); }
    // Khong ai an duoc cua moi nguoi nhieu hon so minh da gop
    for (const i of BON) assert.ok(N.tra(g, i, 100, 100) <= tong(g.tong.map(x => Math.min(x, g.tong[i]))), `${i}: ${N.tra(g, i, 100, 100)}`);
    phu += g.pots.length > 1; hoa += g.pots.some(p => p.win.length > 1); dai += g.vong === 3;
  }
  assert.ok(phu > 1000 && hoa > 100 && dai > 3000, `${phu} ${hoa} ${dai}`);
});

test('một người thật: ván tập, hoàn đủ chip dù đánh thế nào; ghế tự động đánh hết ván không nước sai', () => {
  const r = gieo(9);
  for (let v = 0; v < 3000; v++) {
    const ghe = v % 4, nguoi = BON.map(i => i === ghe), mang = []; mang[ghe] = 1000 + r(9001);
    const g = N.chia(100, v % 5 === 4 ? null : v % 4, r, nguoi, mang); let buoc = 0;
    while (!g.done) { const p = g.turn, c = N.chon(g, p); assert.notEqual(N.di(g, p, p === ghe ? [{ viec: 'het' }, { viec: c.theo ? 'theo' : 'xem' }, { viec: 'up' }][r(3)] : N.tuDong(g, p)) ?? (p === ghe && N.di(g, p, N.tuDong(g, p))), null); assert.ok(++buoc < 200); }
    assert.deepEqual(tinhTien(N, g, ghe, 100, undefined, nguoi), { dat: mang[ghe], tra: mang[ghe], so: [0, 0], hoan: true });
  }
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
const blai = async (x, v) => (await x.c('GET', 'bienlai/mot?van=' + v)).j;
const theo = (m, ds, chon) => m.chay(async () => { // moi nguoi toi luot thi di nuoc cua chon()
  for (const x of ds) { const d = await x.xem(); if (d.pha === 'choi' && !d.g.done && d.g.turn === d.toi) { const r = await x.lenh(d, chon(d, x)); assert.equal(r.st, 200, JSON.stringify(r.j)); } }
  return m.phong()[0].pha !== 'choi';
});
const ngoan = d => ({ viec: d.g.chon.theo ? 'theo' : 'xem' });

test('máy chủ: hai người thật, ghế tự động ngồi ngoài, mỗi trang chỉ có bài mình, chip khớp sổ, biên lai tính lại khớp', async t => {
  const m = await mo(t, undefined, undefined, 'texas'), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), lech = [a.lech(), b.lech()];
  await a.vao(); await b.vao(); await a.san();
  for (let v = 0; v < 3; v++) {
    if (v) { await a.san(); await b.san(); }
    const truoc = [a.chip(), b.chip()]; await m.chia(); const P = m.phong()[0], V = P.van;
    assert.deepEqual(V.nguoi.filter(Boolean).length, 2); assert.equal(V.g.trong.filter(Boolean).length, 2);
    assert.deepEqual([a.chip(), b.chip()], truoc.map(x => x - 10000), 'giữ số mang vào 100 mù lớn');
    for (const x of [a, b]) { const d = await x.xem(), khac = V.ai.findIndex(k => k.pid && k.pid !== x.uid); assert.equal(d.g.hands, undefined); assert.deepEqual(d.g.hand, J(V.g.tay[d.toi])); assert.ok(!JSON.stringify(d).includes(JSON.stringify(V.g.tay[khac]))); assert.ok(!JSON.stringify(d).includes(V.hat)); }
    let to = false;
    await theo(m, [a, b], d => !to && d.g.vong === 1 && d.g.chon.toMin !== null ? (to = true, { viec: 'to', so: d.g.chon.toMin + 100, them: 9 }) : ngoan(d));
    assert.equal(V.g.done, true); assert.equal(m.coc(), 0); assert.ok(V.nuoc.some(([, l]) => l.viec === 'to' && l.so === 200 && l.them === undefined), JSON.stringify(V.nuoc));
    const lai = [a.chip() - truoc[0], b.chip() - truoc[1]], pot = tong(V.g.tong); assert.equal(pot, 600); assert.equal(tong(lai), -30, 'phế 5% của pot');
    for (const [i, x] of [a, b].entries()) {
      const l = await blai(x, V.id), r = tinhLai(l); assert.equal(r.tt, 'khop', JSON.stringify([r, l.kq])); assert.equal(l.khop, true); assert.equal(l.lai, lai[i]); assert.equal(l.dat, 300); assert.equal(x.live(), 0); assert.equal(x.lech(), lech[i]);
      assert.equal(m.app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ?').get(x.uid).n, 0);
      const y = J(l); y.tra += 1; assert.equal(tinhLai(y).tt, 'lech'); const z = J(l); z.kq.vao = z.kq.vao.map(k => k && k - 9900); assert.equal(tinhLai(z).tt, 'lech');
      assert.ok((await x.c('GET', 'bienlai')).j.ds.some(o => o.van === V.id && o.tro === 'texas'), 'có trong lịch sử ván');
    }
    await m.chay(() => m.phong()[0].pha === 'cho');
  }
  for (const x of [a, b]) assert.equal(m.app.q('SELECT dat FROM gh_ngay WHERE pid = ?').get(x.uid).dat, 900, 'giới hạn cược chỉ tính phần cược thật');
});

test('máy chủ: ba người mang chip khác nhau tất tay, có pot phụ, không ai ăn quá phần mình được ăn', async t => {
  const m = await mo(t, undefined, undefined, 'texas'), ds = [await m.nguoi('lan_1', 2000), await m.nguoi('binh_2', 5000), await m.nguoi('cuc_3', 2e6)], lech = ds.map(x => x.lech());
  const ngheo = await m.nguoi('ngheo_0', 999); assert.equal((await ngheo.vao()).st, 400, 'dưới 10 mù lớn thì không vào được');
  for (const x of ds) await x.vao();
  await ds[0].san();
  const truoc = ds.map(x => x.chip()); await m.chia(); const V = m.phong()[0].van;
  assert.deepEqual(ds.map(x => x.chip()), [0, 0, 2e6 - 10000]); assert.deepEqual(V.g.vao.filter(Boolean).sort((a, b) => a - b), [2000, 5000, 10000]);
  await theo(m, ds, d => ({ viec: d.g.chon.toMin !== null ? 'het' : d.g.chon.theo ? 'theo' : 'xem' }));
  assert.ok(V.g.done); assert.equal(m.coc(), 0);
  assert.equal(tong(V.g.pots.map(p => p.so)), 2000 * 3 + 3000 * 2, JSON.stringify(V.g.pots)); assert.ok(V.g.pots.length === 2);
  const sau = ds.map(x => x.chip()); assert.ok(tong(sau) <= tong(truoc) && tong(sau) >= tong(truoc) - 600);
  assert.ok(sau[0] <= 5700, 'người 2000 chip ăn nhiều nhất ba lần 2000 trừ phế');
  for (const [i, x] of ds.entries()) { const l = await blai(x, V.id); assert.equal(tinhLai(l).tt, 'khop', JSON.stringify(tinhLai(l))); assert.equal(l.lai, sau[i] - truoc[i]); assert.equal(x.lech(), lech[i]); assert.equal(x.live(), 0); }
});

test('máy chủ: một người thật là bàn tập, chip giữ nguyên, không tính nhiệm vụ hay số ván, không nổ hũ', async t => {
  const m = await mo(t, undefined, undefined, 'texas'), a = await m.nguoi('lan_1'), lech = a.lech();
  m.app.q("UPDATE config SET json = json_set(json, '$.tile.\"hu:texas\"', json(?))").run(JSON.stringify({ n: 200, x: 3, bat: true }));
  await a.vao(); const w0 = () => JSON.parse(m.app.q('SELECT w FROM players WHERE id = ?').get(a.uid).w);
  const dau = w0();
  for (let v = 0; v < 5; v++) {
    if (v) await a.san();
    await m.chia(); const V = m.phong()[0].van; assert.equal(V.g.mot, true); assert.equal(V.ai[V.nguoi.indexOf(true)].hu, null); assert.equal(a.chip(), dau.chip - 10000);
    await theo(m, [a], d => v % 2 ? ngoan(d) : { viec: d.g.chon.toMin !== null ? 'het' : d.g.chon.theo ? 'theo' : 'xem' });
    assert.equal(a.chip(), dau.chip); const l = await blai(a, V.id); assert.equal(l.lai, 0); assert.equal(tinhLai(l).tt, 'khop', JSON.stringify([tinhLai(l), l.kq]));
    await m.chay(() => m.phong()[0].pha === 'cho');
  }
  const w = w0(); assert.equal(w.played, dau.played); assert.deepEqual(w.log, dau.log); assert.deepEqual(w.so?.texas, undefined); assert.deepEqual(w.prog, dau.prog); assert.equal(a.lech(), lech); assert.equal(a.live(), 0);
});

test('máy chủ: hết giờ thì không tự bỏ thêm chip; rời bàn giữa ván vẫn tính chip đã cược', async t => {
  const m = await mo(t, undefined, undefined, 'texas'), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'); await a.vao(); await b.vao(); await a.san(); await m.chia(); const V = m.phong()[0].van;
  await m.xong(); assert.equal(V.g.done, true); assert.equal(tong(V.g.tong), 150, 'chỉ có hai mù'); assert.equal(tong([a.chip(), b.chip()]), 4e6 - 5);
});

test('LIVE: không có Texas trong gói đóng, không có đường phòng', async t => {
  const m = await mo(t, undefined, create, 'texas'); assert.deepEqual(Object.keys(m.app.routes).filter(k => k.includes('/phong')), []);
  const goi = fs.mkdtempSync(path.join(os.tmpdir(), 'texas-goi-')); t.after(() => fs.rmSync(goi, { recursive: true, force: true }));
  const { ds } = dongGoi(path.join(goi, 'live')); assert.deepEqual(ds.filter(f => /texas|^dev\//i.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(goi, 'live', f), 'utf8'), /phong-?texas|g-texas|'texas'|Texas Hold/i, f);
});


test('máy chủ: người thứ hai vào sau khi người đầu đã bấm Ván mới thì người đầu phải bấm lại trước khi ăn thua chip thật', async t => {
  const m = await mo(t, undefined, undefined, 'texas'), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2');
  await a.vao(); await m.chia(); await theo(m, [a], ngoan); await m.chay(() => m.phong()[0].pha === 'cho');
  await a.san(); assert.equal((await a.xem()).san, true); const chip = a.chip();
  await b.vao(); assert.equal((await a.xem()).san, false); assert.equal((await b.xem()).san, true);
  await m.buoc(500); assert.equal(m.phong()[0].pha, 'cho', 'chưa chia khi người đầu chưa bấm lại'); assert.equal(a.chip(), chip);
  await a.san(); await m.chia(); assert.equal(m.phong()[0].van.g.mot, false);
  // Khong bam lai thi bi moi dung day, khong bi tru chip
  await m.xong(); await m.chay(() => m.phong()[0].pha === 'cho'); await b.roi(); await a.san(); const c = await m.nguoi('cuc_3'), truoc = a.chip();
  await c.vao(); await m.chia(); assert.equal(a.chip(), truoc); assert.equal((await a.xem()).ngoai, true);
});

test('máy chủ: rời bàn giữa ván (roi) thì ghế được đánh thay, chip đã cược vẫn tính, sổ khớp', async t => {
  const m = await mo(t, undefined, undefined, 'texas'), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), truoc = [a.chip(), b.chip()], lech = [a.lech(), b.lech()];
  await a.vao(); await b.vao(); await a.san(); await m.chia(); const V = m.phong()[0].van, ai = V.g.turn === V.ai.findIndex(x => x.pid === a.uid) ? [a, b] : [b, a];
  const [di, o] = ai, d = await di.xem(); assert.equal((await di.lenh(d, { viec: 'to', so: 500 })).st, 200);
  assert.equal((await di.roi()).j.ngoai, true); assert.equal(m.coc(), 2, 'rời bàn không hoàn cọc');
  await theo(m, [o], ngoan); assert.ok(V.g.done); assert.equal(m.coc(), 0);
  for (const [i, x] of [a, b].entries()) { assert.equal(x.live(), 0); assert.equal(x.lech(), lech[i]); const l = await blai(x, V.id); assert.equal(l.dat, 500); assert.equal(l.lai, x.chip() - truoc[i]); assert.equal(tinhLai(l).tt, 'khop', JSON.stringify(tinhLai(l))); }
  assert.ok([-50, 450, -500].includes(a.chip() - truoc[0]), `${a.chip() - truoc[0]}`); assert.equal(a.chip() + b.chip(), truoc[0] + truoc[1] - 50);
});

test('máy chủ: tắt máy giữa ván thì mở lại hoàn đủ số mang vào, một lần, biên lai không mở hạt', async t => {
  const m = await mo(t, undefined, undefined, 'texas'), a = await m.nguoi('lan_1', 3000), b = await m.nguoi('binh_2'), truoc = [a.chip(), b.chip()], lech = [a.lech(), b.lech()];
  await a.vao(); await b.vao(); await a.san(); await m.chia(); const id = m.phong()[0].van.id;
  assert.deepEqual([a.chip(), b.chip()], [0, truoc[1] - 10000]); await m.tat();
  for (let lan = 0; lan < 2; lan++) {
    const n = await mo(t, m.dir, undefined, 'texas');
    for (const [i, x] of [a, b].entries()) { const y = n.boc(null, x.uid, x.ten); assert.equal(y.chip(), truoc[i]); assert.equal(y.live(), 0); assert.equal(y.lech(), lech[i]); }
    assert.equal(n.coc(), 0); assert.equal(n.app.q('SELECT hat FROM pb_van WHERE van = ?').get(id).hat, null); await n.tat();
  }
});

test('quản trị đóng, mở riêng Texas ở DEV; LIVE không nhận', async t => {
  for (const [tao, dong] of [[undefined, true], [create, false]]) {
    const m = await mo(t, undefined, tao, 'texas'), qt = m.khach(); await setAdmin(m.app, 'sep', MK); assert.equal((await qt('POST', 'admin/login', { name: 'sep', pass: MK })).st, 200);
    const r = await qt('POST', 'admin/game', { id: 'texas', off: true }); assert.equal(r.st, dong ? 200 : 400, JSON.stringify(r.j));
    if (!dong) continue;
    const a = await m.nguoi('lan_1'), v = await a.vao(); assert.equal(v.st, 403, JSON.stringify(v.j)); assert.ok(r.j.off.includes('texas'));
    assert.equal((await qt('POST', 'admin/game', { id: 'texas', off: false })).st, 200); assert.equal((await a.vao()).st, 200);
    assert.equal((await qt('POST', 'admin/game', { id: 'khong-co', off: true })).st, 400);
  }
});

test('máy chủ: người ở bàn tập đã bấm Sẵn sàng, người khác bị tách bàn chuyển sang thì người cũ phải bấm lại, chưa mất chip', async t => {
  const m = await mo(t, undefined, undefined, 'texas'), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), c = await m.nguoi('cuc_3'), chip = [b.chip(), c.chip()];
  await a.vao(); await b.vao(); await a.san(); const [P] = m.phong();
  // c kieng a nen mo ban tap rieng; dau hieu giua a va b chi co sau khi hai nguoi da ngoi chung
  ghiCap(m.app.q, a.uid, c.uid, Date.now()); await c.vao(); await c.san(); const Q = m.phong().find(x => x !== P);
  assert.equal((await c.xem()).san, true); ghiCap(m.app.q, a.uid, b.uid, Date.now());
  await m.chay(() => P.pha === 'choi');
  assert.equal(P.van.g.mot, true); assert.deepEqual(Q.ghe.filter(Boolean).map(x => x.pid).sort(), [b.uid, c.uid].sort());
  assert.equal((await c.xem()).san, false); assert.equal((await b.xem()).san, true);
  await m.buoc(500); assert.equal(Q.pha, 'cho', 'chưa chia khi người cũ chưa bấm lại'); assert.deepEqual([b.chip(), c.chip()], chip);
  await c.san(); await m.chay(() => Q.pha === 'choi'); assert.equal(Q.van.g.mot, false); assert.deepEqual([b.chip(), c.chip()], chip.map(x => x - 10000));
});

test('máy chủ: quay lại ván của mình ở bàn tập người khác đang chờ thì người đó phải bấm lại mới bị chia ván chip thật', async t => {
  const m = await mo(t, undefined, undefined, 'texas'), a = await m.nguoi('lan_1'), d = await m.nguoi('dung_4');
  await a.vao(); await m.chia(); const [P] = m.phong(); await a.roi();
  assert.equal((await d.vao()).j.san, true); await a.vao();
  assert.equal((await d.xem()).san, false); const chip = d.chip();
  await m.xong(); await m.chay(() => P.pha === 'cho'); await a.san(); await m.buoc(500);
  assert.equal(d.chip(), chip, 'chưa bấm thì không bị giữ chip');
});
