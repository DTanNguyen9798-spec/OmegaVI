// Phong choi chung Dem La, Sam Loc (chi DEV, dev/phong-demla.js, dev/phong-samloc.js): luat va tien y het ban mot nguoi (NHIEU o choi.js), giau bai, chip vao ra dung mot lan
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create } = require('../server.js'), { NHIEU, hopLuat } = require('../choi.js'), { dongGoi } = require('../dong-goi.js'), { mo, gieo } = require('./phong-do.js'), { tinhTien } = require('../dev/phong-chung.js');
const NOI = { demla: require('../dev/phong-demla.js'), samloc: require('../dev/phong-samloc.js') };
const J = x => JSON.parse(JSON.stringify(x)), xoay = (a, k) => a.map((_, i) => a[(i + k) % 4]);
const COC = { demla: 2600, samloc: 100 }, doiLa = c => [c >> 2 === 12 ? 2 : (c >> 2) + 3, c & 3];
// So cua phan le: tron() cua Sam Loc lam tron ngau nhien nen thu voi muc chia het
const tile = (tro, t, f) => { if (t === undefined) return f(); hopLuat(`TILE.ap({ ${tro}: ${t} }, '${tro}')`); try { return f(); } finally { hopLuat(`TILE.ap({}, '${tro}')`); } };

for (const tro of ['demla', 'samloc']) test(`${tro}: cùng bộ bài, cùng nước đi thì mọi bước và tiền trả y hệt bản một người, ở cả bốn ghế và mọi tỉ lệ`, () => {
  const noi = NOI[tro], r = gieo(tro === 'demla' ? 11 : 5); let xongVan = 0, bao = 0, trang = 0;
  for (let n = 0; n < 24; n++) for (const t of [undefined, 85, 98]) {
    const p = noi.chia(100, n % 3 ? n % 4 : null, r, [true, false, false, false]), bai = p.hands.flat(); for (let c = 0; c < 52; c++) if (!bai.includes(c)) bai.push(c);
    // Ban mot nguoi voi dung bo bai, nguoi di truoc va so rieng cua may; cap 1: may danh don gian cho nhanh
    const so = [p.dau, p.muoi], dau = tro === 'demla' ? (n % 3 ? n % 4 : null) : null;
    tile(tro, t, () => {
      const g = NHIEU[tro].mo.lam({ muc: 100 }, () => so.shift(), bai.map(doiLa), dau, undefined, 1); if (t !== undefined) g.tile = t;
      const di = []; let tra = NHIEU[tro].xong(g); di.push(...g.di.slice(1)); g.di = [];
      while (!g.done) {
        const viec = g.hoi ? r(3) ? { viec: 'khong' } : { viec: 'bao' } : (la => la ? { viec: 'danh', la: J(la) } : { viec: 'bo' })(hopLuat('tlLegal')(g.hands[0], g.table, g.must).find(l => tro === 'demla' || hopLuat('smBeats')(hopLuat('smType')(l), g.table ? hopLuat('smType')(g.table) : null)) ?? null);
        tra = NHIEU[tro].viec[viec.viec](g, viec); assert.notStrictEqual(tra, null, JSON.stringify(viec)); di.push(...g.di); g.di = [];
      }
      // Dien lai o phong chung
      for (const [ev, sau] of di) {
        assert.equal(noi.luot(p), ev.p); assert.notStrictEqual(noi.di(p, ev.p, 'bao' in ev ? { bao: ev.bao } : { la: J(ev.cards ?? null) }), null);
        const x = J(noi.xem(p, null)); for (const k of ['turn', 'table', 'by', 'passed', 'prev', ...(tro === 'samloc' ? ['sam', 'bq', 'ra'] : ['must'])]) assert.deepEqual(x[k], J(sau[k] ?? null), k);
        assert.equal(!!x.hoi, !!sau.hoi); assert.deepEqual(x.left, sau.hands.map(h => h.length));
      }
      assert.ok(p.done && noi.xong(p)); assert.equal(p.win, g.win); assert.equal(p.white, g.white); xongVan++; bao += p.sam === 0; trang += !!p.white;
      assert.equal(noi.coc(100), NHIEU[tro].mo.dat({ muc: 100 })); assert.equal(noi.tra(p, 0, 100, t), tra);
      // Ghe k cam the bai cua ghe 0 thi nhan dung nhu ghe 0
      for (let k = 1; k < 4; k++) assert.equal(noi.tra({ ...p, hands: xoay(p.hands, 4 - k), win: (p.win + k) % 4, sam: p.sam == null ? p.sam : (p.sam + k) % 4 }, k, 100, t), tra, `ghế ${k}`);
    });
  }
  assert.equal(xongVan, 72); if (tro === 'samloc') assert.ok(bao > 5);
});

test('Đếm Lá: chip bốn nhà chỉ chuyển cho nhau, nhà cái chỉ lấy phế; tới trắng mỗi nhà 13 lá', () => {
  const n = NOI.demla, r = gieo(3);
  for (let i = 0; i < 40; i++) {
    const g = n.chia(100, null, r); while (!g.done) assert.notStrictEqual(n.di(g, g.turn, { la: hopLuat('tlBot')(hopLuat('tlView')(g, g.turn)) }), null);
    const tra = [0, 1, 2, 3].map(k => n.tra(g, k, 100)), thu = tra.reduce((s, x, k) => k === g.win ? s : s + 2600 - x, 0);
    assert.equal(tra[g.win], 2600 + thu - Math.floor(thu * 5 / 100)); assert.ok(tra.every(x => x >= 0));
  }
  assert.deepEqual([0, 1, 2, 3].map(k => n.tra({ win: 2, white: 'Sáu đôi', hands: Array(4).fill([1, 2]) }, k, 100)), [1300, 1300, 2600 + 3900 - 195, 1300]);
});

test('Sâm Lốc: hệ số từng ghế, báo Sâm trọn lọt, bị chặn, và thứ tự hỏi người thật trước rồi tới máy', () => {
  const n = NOI.samloc, tay = [[], [0, 4, 8], [1, 2], [5, 6, 7, 9]], tra = g => [0, 1, 2, 3].map(k => n.tra(g, k, 100));
  assert.deepEqual(tra({ win: 0, sam: null, hands: tay }), [210, 70, 80, 60]);
  assert.deepEqual(tra({ win: 0, sam: 0, hands: tay }), [230, 70, 80, 60]);
  assert.deepEqual(tra({ win: 0, sam: 2, chan: true, hands: tay }), [210, 70, 0, 60], 'báo hỏng mất cả mức đặt');
  for (let i = 0; i < 40; i++) {
    const g = n.chia(100, null, gieo(100 + i), [false, true, false, true]); if (g.done) continue;
    const thu = []; while (g.hoi) { thu.push(g.turn); assert.equal(n.di(g, (g.turn + 1) % 4, { bao: true }), null); for (const l of [{ la: [g.hands[g.turn][0]] }, { bao: 1 }, {}, null]) assert.equal(n.di(g, g.turn, l), null); assert.equal(n.di(g, g.turn, { bao: false }), 'không báo Sâm'); }
    const vong = [0, 1, 2, 3].map(k => (g.dau + k) % 4); assert.deepEqual(thu, [...vong.filter(k => k % 2), ...vong.filter(k => k % 2 === 0)]); assert.equal(g.turn, g.dau); assert.equal(g.sam, null);
    assert.equal(n.di(g, g.turn, { bao: true }), null, 'hết lượt hỏi thì không báo được nữa');
  }
  const g = n.chia(100, null, gieo(9), [true, true, true, true]); assert.deepEqual(J(n.tuDong(g, g.turn)), { bao: false }, 'hết giờ không tự báo Sâm thay người thật');
});

test('Sâm Lốc: nước máy và phần gửi ra không phụ thuộc bài nhà khác, không gửi số riêng của ván', () => {
  const n = NOI.samloc, g = n.chia(100, null, gieo(21)); assert.doesNotMatch(JSON.stringify([n.xem(g, 0), n.xem(g, null)]), /muoi|nguoi|thu/);
  const b = structuredClone(J(g)), p = g.turn, khac = [0, 1, 2, 3].filter(k => k !== p); b.hands[khac[0]] = g.hands[khac[1]].slice(); b.hands[khac[1]] = g.hands[khac[0]].slice();
  assert.deepEqual(J(n.tuDong(g, p)), J(n.tuDong(b, p))); assert.deepEqual(J(n.xem(g, p)), J(n.xem(b, p)));
});

for (const tro of ['demla', 'samloc']) {
  const choi = async (m, ds) => { const bai = []; await m.chay(async () => { // hai nguoi that tu danh, may chu danh ghe may
    if (m.phong()[0].pha !== 'choi') return true;
    for (const x of ds) { const d = await x.xem(); if (d.pha !== 'choi') return true; bai.push(d);
      if (d.g.turn === d.toi && !d.g.done) { const P = m.phong()[0], l = d.g.hoi ? { bao: false } : J(NOI[tro].tuDong(P.van.g, d.toi)), r = await x.lenh(d, l); assert.equal(r.st, 200, JSON.stringify([l, r.j])); assert.equal((await x.lenh(d, l)).st, 200, 'gửi lại nước cũ không lỗi'); assert.equal(r.j.buoc, d.buoc + 1); } }
  }); return bai; };

  test(`${tro}: hai người chơi trọn ván ở máy chủ, chỉ thấy bài mình, chip trừ một lần và trả một lần`, async t => {
    const m = await mo(t, undefined, undefined, tro), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), ds = [a, b], truoc = ds.map(x => x.chip()), lech = ds.map(x => x.lech());
    for (const x of ds) assert.equal((await x.vao()).st, 200);
    assert.equal(m.phong().length, 1); await m.chia(); ds.forEach((x, i) => { assert.equal(x.chip(), truoc[i] - COC[tro]); assert.equal(x.live(), COC[tro]); }); assert.equal(m.coc(), 2);
    const goc = J(m.phong()[0].van.g.hands), v = m.phong()[0].van;
    for (const x of ds) { const d = await x.xem(), kia = goc.filter((_, k) => k !== d.toi); if (d.g.done) continue; assert.deepEqual(d.g.hand, goc[d.toi]); assert.equal(d.g.hands, undefined); for (const h of kia) assert.ok(!JSON.stringify(d).includes(JSON.stringify(h))); assert.equal(d.ghe.filter(g => g.may).length, 2); assert.doesNotMatch(JSON.stringify(d.ghe), /Máy/); }
    for (const d of await choi(m, ds)) if (!d.g.done) assert.equal(d.g.hands, undefined);
    await m.xong(); assert.equal(m.coc(), 0);
    for (const [i, x] of ds.entries()) {
      const k = v.ai.findIndex(y => y.pid === x.uid), lai = v.ket.find(y => y.ghe === k).lai, w = JSON.parse(m.app.q('SELECT w FROM players WHERE id = ?').get(x.uid).w);
      const x2 = tinhTien(NOI[tro], v.g, k, 100, undefined, v.nguoi); assert.equal(lai, x2.tra - COC[tro]); assert.equal(x.chip(), truoc[i] + lai); assert.equal(x.live(), 0); assert.equal(x.lech(), lech[i]);
      assert.deepEqual(J(m.app.q('SELECT TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM tro_nguoi WHERE pid = ? AND tro = ?').get(x.uid, tro)), { dat: x2.so[0], tra: x2.so[1], van: x2.hoan ? 0 : 1 });
      assert.equal(x2.so[1] - x2.so[0], lai); if (x2.hoan) assert.equal(w.played, 0); else { assert.deepEqual(w.log[0], [tro, lai]); assert.equal(w.played, 1); }
    }
    for (let i = 0; i < 30; i++) await m.buoc(); ds.forEach((x, i) => assert.equal(x.chip(), truoc[i] + v.ket.find(y => v.ai[y.ghe].pid === x.uid).lai, 'không trả thêm, không trừ thêm'));
  });

  test(`${tro}: hết giờ, rớt mạng, rời bàn thì ván vẫn xong; tắt máy giữa ván thì hoàn đủ cọc một lần`, async t => {
    const m = await mo(t, undefined, undefined, tro), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), c = await m.nguoi('cuc_3'), ds = [a, b, c], truoc = ds.map(x => x.chip()), lech = ds.map(x => x.lech());
    for (const x of ds) await x.vao(); await m.chia(); const v = m.phong()[0].van; await b.roi(); m.song.delete(c); // a ngoi yen het gio, b roi ban, c mat mang
    await m.xong(); assert.equal(m.coc(), 0); if (tro === 'samloc') assert.ok(v.g.sam === null || !v.ai[v.g.sam].pid, 'không ai bị báo Sâm thay');
    ds.forEach((x, i) => { assert.equal(x.chip(), truoc[i] + v.ket.find(y => v.ai[y.ghe].pid === x.uid).lai); assert.equal(x.live(), 0); assert.equal(x.lech(), lech[i]); });
    await m.chay(() => m.phong()[0]?.pha === 'cho'); const giua = a.chip(); await a.san(); await m.chia(); assert.equal(a.chip(), giua - COC[tro]); await m.tat();
    for (let lan = 0; lan < 2; lan++) { const n = await mo(t, m.dir, undefined, tro), y = n.boc(null, a.uid, 'lan_1'); assert.equal(y.chip(), giua); assert.equal(y.live(), 0); assert.equal(y.lech(), lech[0]); assert.equal(n.coc(), 0); await n.tat(); }
  });

  test(`${tro}: thiếu chip giữ trước, mức lạ, trò đóng thì không vào; mức trả riêng của ai chỉ tính cho người đó, như bản một người`, async t => {
    const m = await mo(t, undefined, undefined, tro), ngheo = await m.nguoi('ngheo_0', COC[tro] - 1), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2');
    assert.equal((await ngheo.vao()).st, 400); assert.equal((await a.vao(7)).st, 400);
    m.app.q("UPDATE config SET json = json_set(json, '$.off', json(?))").run(JSON.stringify([tro])); assert.equal((await a.vao()).st, 403); m.app.q("UPDATE config SET json = json_set(json, '$.off', json('[]'))").run();
    m.app.q('INSERT INTO nr_tile_tk(pid, tro, muc) VALUES(?, ?, 85)').run(b.uid, tro);
    await a.vao(); await b.vao(); await m.chia(); const v = m.phong()[0].van, k = x => v.ai.findIndex(y => y.pid === x.uid); assert.equal(v.ai[k(a)].tile, undefined); assert.equal(v.ai[k(b)].tile, 85); await m.xong();
    for (const x of [a, b]) assert.equal(v.ket.find(y => y.ghe === k(x)).lai + COC[tro], tinhTien(NOI[tro], v.g, k(x), 100, v.ai[k(x)].tile, v.nguoi).tra);
  });
}

test('trang DEV nạp màn chung cho cả ba trò; câu luật Sâm Lốc thay đúng chỗ', () => {
  const web = fs.readFileSync(path.join(__dirname, '../dev/phong-tienlen-web.js'), 'utf8'), cau = /TL_SAMLOC\.luat\.replace\('([^']+)'/.exec(web)[1];
  assert.ok(hopLuat('TL_SAMLOC').luat.includes(cau)); for (const tro of ['tienlen', 'demla', 'samloc']) assert.match(web, new RegExp(`^    ${tro}: `, 'm'));
});

test('LIVE: gói đóng không có phòng chung Đếm Lá, Sâm Lốc', async t => {
  const m = await mo(t, undefined, create); assert.deepEqual(Object.keys(m.app.routes).filter(k => k.includes('/phong')), []);
  const ra = fs.mkdtempSync(path.join(os.tmpdir(), 'phong-goi-')); t.after(() => fs.rmSync(ra, { recursive: true, force: true }));
  const { ds } = dongGoi(path.join(ra, 'live')); assert.deepEqual(ds.filter(f => /phong-(tienlen|demla|samloc|web)|^dev\//.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, 'live', f), 'utf8'), /phongChung|phong-demla|phong-samloc|api\/phong/, f);
});
