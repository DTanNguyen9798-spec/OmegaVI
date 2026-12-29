// Phong choi chung Phom (chi DEV, dev/phong-phom.js): luat va tien y het ban mot nguoi (NHIEU.phom o choi.js), giau bai, chip vao ra dung mot lan, khong day dieu kien khuyen mai
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { NHIEU, hopLuat } = require('../choi.js'), { dongGoi } = require('../dong-goi.js'), { mo, gieo } = require('./phong-do.js'), { do_ } = require('./phong-phom-do.js');
const noi = require('../dev/phong-phom.js'), J = x => JSON.parse(JSON.stringify(x)), key = c => c[0] * 4 + c[1], { pmDiscards, pmEatable } = hopLuat('({ pmDiscards, pmEatable })');
const LENH = { draw: { viec: 'boc' }, eat: { viec: 'an' } };

test('Phỏm: cùng bộ bài, cùng nước đi thì mọi bước và tiền trả y hệt bản một người, ở cả bốn ghế và mọi tỉ lệ', () => {
  const r = gieo(17); let an = 0, u = 0, thang = 0;
  for (let n = 0; n < 60; n++) for (const t of [undefined, 85, 98]) {
    const p = noi.chia(100, n % 4, r), bai = J([...p.stock, ...p.hands[3], ...p.hands[2], ...p.hands[1], ...p.hands[0]]); assert.equal(new Set(bai.map(key)).size, 52); assert.equal(p.first, n % 4);
    const g = NHIEU.phom.mo.lam({ muc: 100 }, r, bai, n % 4); if (t !== undefined) g.tile = t;
    let tra = NHIEU.phom.xong(g); const di = g.di.slice(1); g.di = [];
    while (!g.done) {
      const cho = pmDiscards(g.hands[0], g.eaten[0]), viec = n % 2 ? J(noi.tuDong(g)) : g.phase === 'take' ? pmEatable(g) && r(3) ? { viec: 'an' } : { viec: 'boc' } : { viec: 'danh', la: key(g.hands[0][cho[r(cho.length)]]) };
      tra = NHIEU.phom.viec[viec.viec](g, viec); assert.notStrictEqual(tra, null); di.push(...g.di); g.di = [];
    }
    for (const [ev, sau] of di) { // dien lai o phong chung
      assert.equal(noi.luot(p), ev.p); if (ev.p && n % 5 === 0) assert.deepEqual(J(noi.tuDong(p, ev.p)), LENH[ev.type] ?? { viec: 'danh', la: key(ev.c) }, 'máy nghĩ như bản một người');
      assert.notStrictEqual(noi.di(p, ev.p, LENH[ev.type] ?? { viec: 'danh', la: key(ev.c) }), null);
      const x = J(noi.xem(p, null)); for (const k of ['first', 'turn', 'phase', 'eaten', 'discards', 'melds', 'sent', 'order', 'turns', 'last', 'done', 'winner', 'u']) assert.deepEqual(x[k], J(sau)[k], k);
      assert.deepEqual(x.left, sau.hands.map(h => h.length)); assert.equal(x.noc, sau.stock.length); an += ev.type === 'eat';
    }
    assert.ok(p.done && noi.xong(p)); assert.equal(noi.thang(p), g.winner); u += p.u !== undefined; thang += !g.winner;
    assert.equal(noi.coc(100), NHIEU.phom.mo.dat({ muc: 100 })); assert.equal(noi.tra(p, 0, 100, t), tra); assert.equal(tra, g.winner ? 0 : t ? 4 * t : 380);
    for (let k = 1; k < 4; k++) assert.equal(noi.tra({ ...p, winner: (p.winner + k) % 4 }, k, 100, t), tra, `ghế ${k}`);
    assert.equal([0, 1, 2, 3].reduce((s, k) => s + noi.tra(p, k, 100), 0), 380, 'bốn nhà chỉ chuyển chip cho nhau, nhà cái lấy phế');
  }
  assert.ok(an > 20 && u > 3 && thang > 5, `${an} ${u} ${thang}`);
});

test('Phỏm: sai lượt, nước lạ, lá không có đều bị từ chối và không đổi ván; người đi đầu ván đầu rút đều', () => {
  const r = gieo(5); let g; do g = noi.chia(100, 2, r); while (g.done); const truoc = JSON.stringify(g), la = key(g.hands[2][pmDiscards(g.hands[2], [])[0]]);
  for (const [k, l] of [[1, { viec: 'boc' }], [0, { viec: 'danh', la: key(g.hands[0][0]) }], [2, { viec: 'boc' }], [2, { viec: 'an' }], [2, null], [2, {}], [2, { viec: ['danh'], la }], [2, { viec: 'danh' }], [2, { viec: 'danh', la: key(g.hands[1][0]) }], [2, { viec: 'danh', la: String(la) }], [2, { viec: 'danh', la: [la] }], [2, { viec: '__proto__' }]]) assert.equal(noi.di(g, k, l), null, JSON.stringify(l));
  assert.equal(JSON.stringify(g), truoc); assert.match(noi.di(g, 2, { viec: 'danh', la }), /^đánh /); assert.equal(noi.di(g, 3, { viec: 'danh', la: key(g.hands[3][0]) }), null, 'phải bốc hay ăn trước'); assert.equal(noi.di(g, 3, { viec: 'boc' }), 'bốc nọc', 'không nói ra lá bốc');
  const dau = [0, 0, 0, 0]; for (let i = 0; i < 400; i++) dau[noi.chia(100, null, r).first]++; assert.ok(dau.every(x => x > 60), dau.join());
});

test('Phỏm: nước tự động và phần gửi ra không phụ thuộc bài nhà khác hay nọc', () => {
  const r = gieo(8);
  for (let i = 0; i < 12; i++) {
    const g = noi.chia(100, null, r); for (let k = r(14); k-- && !g.done;) noi.di(g, g.turn, noi.tuDong(g)); if (g.done) continue;
    const b = structuredClone(J(g)), p = g.turn, khac = [0, 1, 2, 3].filter(k => k !== p), an = new Set(J(g.eaten).flat().map(key)), ho = [...b.stock, ...khac.flatMap(k => b.hands[k].filter(c => !an.has(key(c))))].reverse();
    for (const k of khac) b.hands[k] = b.hands[k].map(c => an.has(key(c)) ? c : ho.pop()); b.stock = ho;
    assert.deepEqual(J(noi.tuDong(g)), J(noi.tuDong(b))); assert.deepEqual(J(noi.xem(g, p)), J(noi.xem(b, p))); assert.equal(noi.xem(g, null).hand, null);
  }
});

const choi = async (m, ds) => { const thay = []; await m.chay(async () => { // hai nguoi that tu danh, may chu danh ghe may
  if (m.phong()[0].pha !== 'choi') return true;
  for (const x of ds) { const d = await x.xem(); if (d.pha !== 'choi') return true; thay.push(d);
    if (d.g.turn === d.toi && !d.g.done) { const l = J(noi.tuDong(m.phong()[0].van.g)), r = await x.lenh(d, l); assert.equal(r.st, 200, JSON.stringify([l, r.j])); assert.equal((await x.lenh(d, l)).st, 200, 'gửi lại nước cũ không lỗi'); assert.equal(r.j.buoc, d.buoc + 1); } }
}); return thay; };

test('Phỏm: hai người chơi trọn ván ở máy chủ, chỉ thấy bài mình, chip trừ một lần và trả một lần', async t => {
  const m = await mo(t, undefined, undefined, 'phom'), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), ds = [a, b], truoc = ds.map(x => x.chip()), lech = ds.map(x => x.lech());
  for (const x of ds) assert.equal((await x.vao()).st, 200);
  assert.equal(m.phong().length, 1); await m.chia(); ds.forEach((x, i) => { assert.equal(x.chip(), truoc[i] - 100); assert.equal(x.live(), 100); }); assert.equal(m.coc(), 2);
  const v = m.phong()[0].van;
  for (const d of await choi(m, ds)) { if (d.g.done) continue; // moi la gui ra phai la bai minh, la da lo hay la da an
    assert.equal(d.g.hands, undefined); assert.equal(d.g.stock, undefined); assert.equal(d.ghe.filter(g => g.may).length, 2); assert.doesNotMatch(JSON.stringify(d.ghe), /Máy/);
    assert.equal(d.g.hand.length, d.g.left[d.toi]); for (const n of d.nk) if (n.lenh.viec !== 'danh') assert.deepEqual(Object.keys(n.lenh), ['viec']); }
  await m.xong(); assert.equal(m.coc(), 0);
  const kiem = () => { for (const [i, x] of ds.entries()) {
    const k = v.ai.findIndex(y => y.pid === x.uid), lai = v.ket.find(y => y.ghe === k).lai, w = JSON.parse(m.app.q('SELECT w FROM players WHERE id = ?').get(x.uid).w);
    assert.equal(lai, v.g.winner === k ? 280 : -100); assert.equal(x.chip(), truoc[i] + lai); assert.equal(x.live(), 0); assert.equal(x.lech(), lech[i]); assert.deepEqual(w.log[0], ['phom', lai]); assert.equal(w.played, 1);
    assert.deepEqual(J(m.app.q("SELECT TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM tro_nguoi WHERE pid = ? AND tro = 'phom'").get(x.uid)), { dat: 100, tra: 100 + lai, van: 1 });
  } };
  kiem(); for (let i = 0; i < 30; i++) await m.buoc(); kiem();
});

test('Phỏm: hết giờ, rớt mạng, rời bàn thì ván vẫn xong; tắt máy giữa ván thì hoàn đủ cọc một lần', async t => {
  const m = await mo(t, undefined, undefined, 'phom'), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), c = await m.nguoi('cuc_3'), ds = [a, b, c], truoc = ds.map(x => x.chip()), lech = ds.map(x => x.lech());
  for (const x of ds) await x.vao(); await m.chia(); const v = m.phong()[0].van; await b.roi(); m.song.delete(c); // a ngoi yen het gio, b roi ban, c mat mang
  await m.xong(); assert.equal(m.coc(), 0);
  ds.forEach((x, i) => { assert.equal(x.chip(), truoc[i] + v.ket.find(y => v.ai[y.ghe].pid === x.uid).lai); assert.equal(x.live(), 0); assert.equal(x.lech(), lech[i]); });
  await m.chay(() => m.phong()[0]?.pha === 'cho'); const giua = a.chip(); await a.san(); await m.chia(); assert.equal(a.chip(), giua - 100); await m.tat();
  for (let lan = 0; lan < 2; lan++) { const n = await mo(t, m.dir, undefined, 'phom'), y = n.boc(null, a.uid, 'lan_1'); assert.equal(y.chip(), giua); assert.equal(y.live(), 0); assert.equal(y.lech(), lech[0]); assert.equal(n.coc(), 0); await n.tat(); }
});

test('Phỏm: thiếu chip, mức lạ, trò đóng thì không vào; mức trả riêng của ai chỉ tính cho người đó', async t => {
  const m = await mo(t, undefined, undefined, 'phom'), ngheo = await m.nguoi('ngheo_0', 99), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2');
  assert.equal((await ngheo.vao()).st, 400); assert.equal((await a.vao(7)).st, 400);
  m.app.q("UPDATE config SET json = json_set(json, '$.off', json('[\"phom\"]'))").run(); assert.equal((await a.vao()).st, 403); m.app.q("UPDATE config SET json = json_set(json, '$.off', json('[]'))").run();
  m.app.q("INSERT INTO nr_tile_tk(pid, tro, muc) VALUES(?, 'phom', 85)").run(b.uid);
  await a.vao(); await b.vao(); await m.chia(); const v = m.phong()[0].van, k = x => v.ai.findIndex(y => y.pid === x.uid); assert.equal(v.ai[k(a)].tile, undefined); assert.equal(v.ai[k(b)].tile, 85); await m.xong();
  for (const [x, thuong] of [[a, 380], [b, 340]]) assert.equal(v.ket.find(y => y.ghe === k(x)).lai, (v.g.winner === k(x) ? thuong : 0) - 100);
});

test('Phòng chung theo lượt: ván từ hai người thật không cộng điều kiện cược hay nhiệm vụ; một người với ghế tự động thì cộng như bản một người', async t => {
  for (const tro of ['phom', 'samloc', 'tienlen', 'demla']) {
    const m = await mo(t, undefined, undefined, tro), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), c = await m.nguoi('cuc_3');
    m.app.q("UPDATE config SET json = json_set(json, '$.promos', json(?))").run(JSON.stringify([{ id: 'nv1', type: 'mission', name: 'Thử', on: true, target: 5, amount: 1, reward: 'chip' }]));
    for (const x of [a, b, c]) m.app.q('INSERT INTO nr_dk(pid, can, da) VALUES(?, 1000000, 0) ON CONFLICT(pid) DO UPDATE SET can = 1000000, da = 0').run(x.uid);
    const da = x => m.app.q('SELECT da FROM nr_dk WHERE pid = ?').get(x.uid).da, nv = x => Object.values(JSON.parse(m.app.q('SELECT w FROM players WHERE id = ?').get(x.uid).w).prog).reduce((s, n) => s + n, 0);
    await a.vao(); await b.vao(); await c.vao(500); await m.chia(); await m.xong();
    for (const x of [a, b]) { assert.equal(da(x), 0, tro); assert.equal(nv(x), 0, tro); } assert.ok(da(c) > 0, tro); assert.equal(nv(c), 1, tro);
  }
});

test('Phỏm: ba người biết bài nhau thu về trên 100%, bốn người thì đúng 95% (vì vậy phòng chung Phỏm tắt sẵn)', () => {
  const ba = do_([0, 1, 2], 700), bon = do_([0, 1, 2, 3], 30); assert.ok(ba.thu - ba.saiSo > 1, JSON.stringify(ba)); assert.equal(Math.round(bon.thu * 1000), 950);
});

test('Phỏm phòng chung tắt sẵn ở máy chủ và ở trang; Liêng chưa có', async t => {
  const m = await mo(t, undefined, o => taoDev({ ...o, phong: { ...o.phong, phom: undefined } }), 'phom'), a = await m.nguoi('lan_1'); assert.equal((await a.vao()).st, 404); assert.equal((await a.c('POST', 'phong/vao', { uid: a.uid, tro: 'lieng', muc: 100 })).st, 404);
  const web = fs.readFileSync(path.join(__dirname, '../dev/phong-phom-web.js'), 'utf8'); assert.match(web, /const MO_PHOM = false;/);
  const html = await (await fetch(`http://127.0.0.1:${m.app.server.address().port}/`)).text(); assert.match(html, /dev\/phong-phom-web\.js/);
});

test('LIVE: gói đóng không có phòng chung Phỏm', async t => {
  const m = await mo(t, undefined, create); assert.deepEqual(Object.keys(m.app.routes).filter(k => k.includes('/phong')), []);
  const ra = fs.mkdtempSync(path.join(os.tmpdir(), 'phong-goi-')); t.after(() => fs.rmSync(ra, { recursive: true, force: true }));
  const { ds } = dongGoi(path.join(ra, 'live')); assert.deepEqual(ds.filter(f => /phong-phom|^dev\//.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, 'live', f), 'utf8'), /phongChung|phong-phom|api\/phong/, f);
});
