// May nghi nuoc o luong phu (maynghi.js, choi.js): cung nuoc nhu nghi tai cho, khong tru chip hai lan, khong huy duoc van da chia, luong chet hay may chu tat ngang van choi tiep
const { xoaSau } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), { spawnSync } = require('node:child_process');
const { taoDev } = require('../dev.js'), { Err, setAdmin } = require('../server.js'), { NHIEU, hopLuat: L } = require('../choi.js'), { taoMayNghi } = require('../maynghi.js');
const ROOT = path.join(__dirname, '..'), J = x => JSON.parse(JSON.stringify(x)), ma = () => crypto.randomUUID(), doi = ms => new Promise(r => setTimeout(r, ms));
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-nghi-')); xoaSau(t, d); return d; };

async function mo(t, dir = tam(t), chip = 100000) {
  const app = taoDev({ dir, hanNghi: 60000, limits: { register: 1000 } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  let tat = false; const dong = async () => { if (!tat) { tat = true; await app.close(); } }; t.after(dong);
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const goi = async (m, p, b, ck = '') => { const r = await fetch(`${goc}/api/${p}`, { method: m, headers: { cookie: ck, origin: goc, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); return { st: r.status, ck: r.headers.getSetCookie().at(-1)?.split(';')[0], ...await r.json() }; };
  const nguoi = async (ten, ck) => {
    if (!ck) { const r = await goi('POST', 'register', { name: ten, pass: 'mat-khau-thu-1' }); assert.equal(r.st, 200, r.error); ck = r.ck; }
    const hang = () => app.q('SELECT * FROM players WHERE key = ?').get(ten), id = hang().id;
    const p = { id, ck, hang, w: () => JSON.parse(hang().w), xin: (b, x) => goi('POST', 'choi', { uid: id, ver: hang().ver, ma: ma(), ...b, ...x }, ck),
      do: tro => { const h = app.q('SELECT g FROM choi_do WHERE pid = ? AND tro = ?').get(id, tro); return h && JSON.parse(h.g); },
      datVi: n => app.tx(() => { app.lyDo(id, 'chip', n - p.w().chip, 'quantri'); app.q("UPDATE players SET w = json_set(w, '$.chip', ?), ver = ver + 1 WHERE id = ?").run(n, id); }) };
    return p;
  };
  const khop = () => { const r = app.soCai.doiChieu(); assert.deepEqual([r.lech, r.dut, r.khongRo], [[], [], []]); };
  return { app, dir, goi, nguoi, khop, dong, chip };
}
const nuoc = (tro, g) => { // nuoc cua nguoi choi, chi dung bai cua minh
  const them = { van: g.van, buoc: g.buoc };
  if (tro === 'samloc') { if (g.hoi) return { ...them, viec: 'khong' }; const m = L('smMayDi')(g, 0, 4); return m ? { ...them, viec: 'danh', la: J(m) } : { ...them, viec: 'bo' }; }
  if (tro !== 'phom') { const m = L('tlBot')(L('tlView')(g, 0)); return m ? { ...them, viec: 'danh', la: J(m) } : { ...them, viec: 'bo' }; }
  return g.phase === 'take' ? { ...them, viec: 'boc' } : { ...them, viec: 'danh', la: L('pmKey')(g.hands[0][L('pmDiscards')(g.hands[0], g.eaten[0])[0]]) };
};
const moVan = async (p, tro, x) => { for (;;) { const r = await p.xin({ tro, cuoc: { viec: 'mo', muc: 100, ...x } }); assert.equal(r.st, 200, r.error); if (!r.kq.live.done) return r; } };

test('cung bo bai, cung nuoc nguoi choi: tung nuoc may tu luong phu y het nghi tai cho, ca tien tra; Phom cap 5 cung vay', async t => {
  const m = await mo(t), p = await m.nguoi('so_nuoc'); p.datVi(1e6);
  const nghiTaiCho = { tienlen: 2, demla: 2, samloc: 3, phom: 1 };
  m.app.q("INSERT INTO dev_maycap VALUES('phom', '[5,4,3]')").run();
  for (const [tro, n] of Object.entries(nghiTaiCho)) for (let v = 0; v < n; v++) {
    const truoc = p.do(tro)?.nho, lenh = []; let r = await p.xin({ tro, cuoc: { viec: 'mo', muc: 100 } }); assert.equal(r.st, 200, r.error); lenh.push([null, r]);
    while (!r.kq.live.done) { const c = nuoc(tro, r.kq.live); r = await p.xin({ tro, cuoc: c }); assert.equal(r.st, 200, r.error); lenh.push([c, r]); }
    // Choi lai ngay tren luong chinh tu day so cua van (hat da lo)
    let i = 0; const rut = k => { const [n2, x] = r.cb.rut[i++]; assert.equal(n2, k); return x; }, luat = NHIEU[tro]; let g = J(luat.mo.lam({ muc: 100 }, rut, null, truoc));
    for (const [c, kq] of lenh) {
      let back = c ? luat.viec[c.viec](g, c, rut) : luat.xong(g); const di = J(g.di); delete g.di; di.at(-1).length = 1;
      assert.deepEqual(kq.kq.di, di, tro); assert.deepEqual(kq.kq.live.hands[0], J(g.hands[0])); assert.equal(kq.kq.live.turn, g.turn); assert.equal(kq.tra, back ?? 0); g = J(g);
    }
    assert.ok(g.done);
  }
  assert.ok(m.app.nghi.tinhTrang().luong >= 1); m.khop();
});

test('gui song song: cung ma, khac ma, hai tab: tru chip mot lan, mot van, mot dong cho moi ma; dang nghi thi lenh khac doi', async t => {
  const m = await mo(t), p = await m.nguoi('song_song'); p.datVi(100000);
  for (const tro of ['tienlen', 'demla', 'samloc']) {
    const chip = p.w().chip, ver = p.hang().ver, a = ma(), coc = tro === 'demla' ? 2600 : 100;
    const goi = [a, a, a, ma(), ma()].map(x => p.xin({ tro, cuoc: { viec: 'mo', muc: 100 } }, { ma: x, ver })), rs = await Promise.all(goi);
    const ok = rs.filter(r => r.st === 200); assert.ok(ok.length >= 3); assert.deepEqual(new Set(ok.map(r => r.kq.live.van)).size, 1); for (const r of rs) if (r.st !== 200) assert.equal(r.st, 409, r.error);
    assert.equal(rs.slice(0, 3).filter(r => !r.lap).length, 1);
    if (!ok[0].kq.live.done) assert.equal(p.w().chip, chip - coc);
    assert.equal(m.app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ? AND tro = ? AND dat > 0').get(p.id, tro).n, 1); m.khop();
    // Hai tab danh hai nuoc khac nhau cung luc: chi mot nuoc duoc nhan
    let g = ok[0].kq.live; if (g.done) continue;
    const v2 = p.hang().ver, c = nuoc(tro, g), r2 = await Promise.all([p.xin({ tro, cuoc: c }, { ver: v2 }), p.xin({ tro, cuoc: { viec: 'danh', van: g.van, buoc: g.buoc, la: [g.hands[0].at(-1)] } }, { ver: v2 })]);
    assert.ok(r2.filter(r => r.st === 200).length >= 1); assert.equal(r2.filter(r => r.st === 200 && !r.kq.lai).length, 1); m.khop();
  }
});

test('van da chia thi khong rut lai duoc: doi vi, tieu het chip, mo lenh khac trong luc may nghi deu khong bo duoc van hay chia lai', async t => {
  cham(t, 300); const m = await mo(t), p = await m.nguoi('doi_y'); p.datVi(1000);
  let gap = 0;
  for (let i = 0; i < 12 && gap < 3; i++) {
    p.datVi(1000); const a = ma(), cho = p.xin({ tro: 'tienlen', cuoc: { viec: 'mo', muc: 1000 } }, { ma: a });
    let g; for (let k = 0; k < 400 && !(g = p.do('tienlen')?.nghi && p.do('tienlen')); k++) await doi(1);
    if (g) {
      gap++; assert.equal(p.w().chip, 0, 'chip tru ngay luc chia'); assert.equal(p.w().live.tienlen.nghi, 1); assert.notEqual(p.w().live.tienlen.turn, 0); assert.ok(p.w().live.tienlen.hands[1].every(c => c === null));
      const khac = await p.xin({ tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 } }); assert.equal(khac.st, 400); assert.ok(khac.thieu);
      m.app.q('UPDATE players SET ver = ver + 1 WHERE id = ?').run(p.id); // tab khac vua luu
      const r2 = await p.xin({ tro: 'tienlen', cuoc: { viec: 'mo', muc: 10, hatKhach: 'khac' } }); assert.ok(r2.st === 409 || r2.kq.lai, 'khong mo duoc van moi');
      const r = await cho; assert.equal(r.st, 200, r.error); assert.equal(r.kq.live.van, g.van); assert.deepEqual([...r.kq.live.hands[0]], g.hands[0]);
    } else await cho;
    m.app.q('DELETE FROM choi_do').run(); m.app.q("UPDATE players SET w = json_remove(w, '$.live.tienlen') WHERE id = ?").run(p.id);
  }
  assert.ok(gap >= 1); m.khop();
});

test('may chu tat luc may dang nghi: mo lai thi gui lai cung ma hay bam nut khac deu lam not dung van do, chip tru mot lan', async t => {
  const dir = tam(t); let m = await mo(t, dir), p = await m.nguoi('mat_dien'); p.datVi(1e6);
  for (const [tro, cach] of [['tienlen', 'cungMa'], ['demla', 'maMoi']]) {
    let a, g, chip;
    for (;;) { a = ma(); chip = p.w().chip; const cho = p.xin({ tro, cuoc: { viec: 'mo', muc: 100 } }, { ma: a }).catch(() => null); for (let k = 0; k < 300 && !(g = p.do(tro))?.nghi; k++) await doi(1); if (g?.nghi) { await m.dong(); await cho; break; } await cho; m.app.q('DELETE FROM choi_do').run(); m.app.q("UPDATE players SET w = json_remove(w, ?) WHERE id = ?").run(`$.live.${tro}`, p.id); }
    m = await mo(t, dir); p = await m.nguoi('mat_dien', p.ck); m.khop();
    assert.equal(p.do(tro).nghi.ma, a, 'van con nguyen trong co so du lieu'); assert.equal(p.w().chip, chip - (tro === 'demla' ? 2600 : 100));
    if (cach === 'cungMa') { const r = await p.xin({ tro, cuoc: { viec: 'mo', muc: 100 } }, { ma: a }); assert.equal(r.st, 200, r.error); assert.equal(r.lap, true); assert.equal(r.kq.live.van, g.van); assert.equal(r.dat, 100); }
    else { const r = await p.xin({ tro, cuoc: { viec: 'mo', muc: 100 } }); assert.equal(r.st, 200, r.error); assert.equal(r.kq.lai, 1); assert.equal(r.kq.live.van, g.van); }
    assert.equal(p.do(tro).nghi, undefined); assert.deepEqual(p.do(tro).hands[0], g.hands[0]); assert.equal(p.w().chip, chip - (tro === 'demla' ? 2600 : 100));
    let l = p.w().live[tro]; while (!l.done) { const r = await p.xin({ tro, cuoc: nuoc(tro, l) }); assert.equal(r.st, 200, r.error); l = r.kq.live; } m.khop();
  }
});

test('luong phu chet: thu lai o luong moi; chet mai thi bao loi ro, tro khac van chay, van giu nguyen va choi tiep duoc', async t => {
  const m = await mo(t), p = await m.nguoi('luong_chet'); p.datVi(1e6); let g = (await moVan(p, 'tienlen')).kq.live;
  const da = new Set(), giet = () => m.app.nghi.tinhTrang().luongPhu.forEach(w => { if (!da.has(w)) { da.add(w); w.terminate(); } });
  // Chet mot lan giua luc nghi: nguoi choi khong biet gi
  let cho = p.xin({ tro: 'tienlen', cuoc: nuoc('tienlen', g) }); while (!m.app.nghi.tinhTrang().viec) await doi(1); giet(); let r = await cho; assert.equal(r.st, 200, r.error); g = r.kq.live;
  if (g.done) g = (await moVan(p, 'tienlen')).kq.live;
  // Chet lien tuc
  const a = ma(), chip = p.w().chip, log = console.error; console.error = () => {}; const hen = setInterval(giet, 1); cho = p.xin({ tro: 'tienlen', cuoc: nuoc('tienlen', g) }, { ma: a });
  r = await cho; clearInterval(hen); console.error = log; assert.equal(r.st, 503); assert.match(r.error, /Ván vẫn giữ nguyên/); assert.equal(p.w().chip, chip);
  assert.equal((await p.xin({ tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 } })).st, 200);
  for (let i = 0; ; i++) { r = await p.xin({ tro: 'tienlen', cuoc: nuoc('tienlen', g) }, { ma: a }); if (r.st === 200) break; assert.equal(r.st, 503); assert.ok(i < 30); await doi(500); }
  assert.equal(r.kq.live.van, g.van); g = r.kq.live; while (!g.done) { r = await p.xin({ tro: 'tienlen', cuoc: nuoc('tienlen', g) }); assert.equal(r.st, 200, r.error); g = r.kq.live; } m.khop();
});

test('vi sat tran: chip tra lai cua van Dem La khong chua noi thi giu trong van, bot chip roi bam lai nhan du', async t => {
  const m = await mo(t), p = await m.nguoi('sat_tran'), MAX = Number.MAX_SAFE_INTEGER; let gap = false;
  for (let v = 0; v < 25 && !gap; v++) {
    p.datVi(1e6); let g = (await moVan(p, 'demla')).kq.live;
    while (!g.done) {
      // Ra bot bai cho khoi cong roi nhuong may ve nhat: van con du phan giu truoc
      p.datVi(MAX); const c = g.hands[0].length > 6 ? nuoc('demla', g) : { van: g.van, buoc: g.buoc, ...(g.table ? { viec: 'bo' } : { viec: 'danh', la: [g.hands[0][0]] }) }, a = ma(), r = await p.xin({ tro: 'demla', cuoc: c }, { ma: a });
      if (r.st === 200) { g = r.kq.live; continue; }
      gap = true; assert.equal(r.st, 400); assert.equal(r.error, 'Ví đã quá lớn.'); const d = p.do('demla'); assert.ok(d.treo && !d.nghi); assert.equal(d.treo.them, 0); assert.equal(p.w().chip, MAX); assert.equal(m.app.q('SELECT 1 FROM choi_van WHERE ma = ?').get(a), undefined);
      p.datVi(1e6); const x = await p.xin({ tro: 'demla', cuoc: c }, { ma: a }); assert.equal(x.st, 200, x.error); assert.equal(x.kq.live.done, true); assert.equal(x.tra, L('dlTra')(x.kq.live)); assert.equal(p.w().chip, 1e6 + x.tra); break;
    }
  }
  assert.ok(gap); m.khop();
});

// Lam cham luot nghi de chen lenh vao giua
const cham = (t, ms) => { const M = require('../maynghi.js'), goc = M.taoMayNghi; M.taoMayNghi = o => { const n = goc(o); return { ...n, hoi: async (...a) => { const [kq] = await Promise.all([n.hoi(...a), doi(ms)]); return kq; } }; }; t.after(() => { M.taoMayNghi = goc; }); };
const denNghi = async (p, tro, cuoc) => { let xong = false; const a = ma(), cho = p.xin({ tro, cuoc }, { ma: a }).then(r => { xong = true; return r; }); while (!xong) { if (p.do(tro)?.nghi) return { a, cho }; await doi(1); } return { a, cho: null, r: await cho }; };

test('tai lai trang luc may dang nghi: thay may dang nghi, bam gi (luc dang nghi hay da xong) cung chi nhan man hinh moi va vi dung, khong 409, khong danh nuoc chon tren man cu', async t => {
  cham(t, 250); const m = await mo(t); m.app.q("INSERT INTO dev_maycap VALUES('phom', '[5,5,5]')").run();
  const p = await m.nguoi('tai_lai');
  for (const tro of ['tienlen', 'demla', 'samloc', 'phom']) for (const luc of ['dang', 'xong']) for (const o of tro === 'samloc' ? ['di'] : ['mo', 'di']) { // Sam Loc: chia xong thi hoi nguoi choi truoc, may chua phai nghi
    let x;
    for (;;) {
      m.app.q('INSERT OR REPLACE INTO choi_do VALUES(?, ?, ?, ?)').run(p.id, tro, p.hang().created, JSON.stringify({ nho: o === 'mo' ? 2 : 0 })); // ghe di truoc van nay
      m.app.q("UPDATE players SET w = json_set(w, '$.live', json('{}')), ver = ver + 1 WHERE id = ?").run(p.id); p.datVi(1e6); let c = { viec: 'mo', muc: 100 };
      if (o === 'di') { let g = (await moVan(p, tro)).kq.live; if (tro === 'phom' && g.phase === 'take') g = (await p.xin({ tro, cuoc: nuoc(tro, g) })).kq.live; if (g.done) continue; c = nuoc(tro, g); }
      x = await denNghi(p, tro, c); if (x.cho) break;
    }
    const s = await m.goi('GET', 'state', null, p.ck), L0 = s.w.live[tro]; assert.equal(L0.nghi, 1, tro); assert.notEqual(L0.turn, 0); assert.ok(L0.hands[1].every(c => c === null));
    if (luc === 'xong') await x.cho;
    const viec = luc === 'xong' && tro !== 'phom' ? { viec: 'danh', la: [L0.hands[0][0]] } : { viec: 'may' };
    const [r, goc] = [await m.goi('POST', 'choi', { uid: p.id, ver: s.ver, ma: ma(), tro, cuoc: { ...viec, van: L0.van, buoc: L0.buoc } }, p.ck), await x.cho];
    assert.equal(r.st, 200, `${tro} ${luc} ${o}: ${r.error}`); assert.equal(r.kq.lai, 1); assert.equal(goc.st, 200, goc.error);
    assert.deepEqual(r.kq.live, goc.kq.live, 'dung van may chu dang giu, khong danh them'); assert.equal(r.kq.live.nghi, undefined);
    const w = p.w(); assert.equal(r.ver, p.hang().ver); assert.equal(r.kq.vi.chip, w.chip); assert.deepEqual([r.kq.vi.so, r.kq.vi.log, r.kq.vi.played], [w.so, w.log, w.played]);
    const c2 = r.kq.live.done ? { viec: 'mo', muc: 100 } : nuoc(tro, r.kq.live), n = await p.xin({ tro, cuoc: c2 }); assert.equal(n.st, 200, n.error); assert.ok(!n.kq.lai);
    // Phien ban lech vi viec khac thi van 409
    assert.equal((await m.goi('POST', 'choi', { uid: p.id, ver: s.ver, ma: ma(), tro, cuoc: c2 }, p.ck)).st, 409);
  }
  m.khop();
});

test('Sam Loc: tai lai luc may nghi nuoc ket thuc van thi van nhan dung ket qua, khong 409; van sau chia binh thuong', async t => {
  cham(t, 120); const m = await mo(t), p = await m.nguoi('sam_xong'); let gap = 0;
  for (let i = 0; i < 25 && !gap; i++) {
    p.datVi(1e6); let g = (await p.xin({ tro: 'samloc', cuoc: { viec: 'mo', muc: 100 } })).kq.live;
    while (!g.done) {
      const x = await denNghi(p, 'samloc', nuoc('samloc', g)); if (!x.cho) { g = x.r.kq.live; continue; }
      const s = await m.goi('GET', 'state', null, p.ck), L0 = s.w.live.samloc, goc = await x.cho; g = goc.kq.live; if (!g.done) continue;
      const r = await m.goi('POST', 'choi', { uid: p.id, ver: s.ver, ma: ma(), tro: 'samloc', cuoc: { viec: 'may', van: L0.van, buoc: L0.buoc } }, p.ck);
      assert.equal(r.st, 200, r.error); assert.equal(r.kq.lai, 1); assert.equal(r.kq.vi.chip, p.w().chip); gap++;
    }
  }
  assert.ok(gap); m.khop();
});

test('gui lai cung ma nhung khac tro luc may dang nghi: tra dung ket qua cua ma do', async t => {
  cham(t, 200); const m = await mo(t), p = await m.nguoi('khac_tro'); p.datVi(1e6); let x; while (!(x = await denNghi(p, 'tienlen', { viec: 'mo', muc: 100 })).cho) m.app.q('DELETE FROM choi_do').run();
  const chip = p.w().chip, r = await p.xin({ tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 } }, { ma: x.a }), goc = await x.cho; assert.equal(r.st, 200, r.error); assert.equal(r.lap, true); assert.equal(r.tro, 'tienlen'); assert.equal(r.kq.live.van, goc.kq.live.van); assert.equal(p.w().chip, chip); m.khop();
});

test('DEV: quan tri cam lai ghe may luc may dang nghi thi van dung lai cho quan tri, khong loi', async t => {
  cham(t, 200); const m = await mo(t); await setAdmin(m.app, 'quan_tri', 'mat-khau-quan-tri-1'); const ck = (await m.goi('POST', 'admin/login', { name: 'quan_tri', pass: 'mat-khau-quan-tri-1' })).ck;
  const p = await m.nguoi('cam_ghe'), tro = 'tienlen', ban = 'may00001-' + tro, nhip = () => m.goi('POST', 'dev/ban/nhip', { ban, tro, tt: {}, may: true, nguoi: 'x' }, p.ck), qt = (v, b = {}) => m.goi('POST', 'admin/ban/' + v, { ban, ...b }, ck);
  p.datVi(1e6); await nhip(); let gap = false;
  for (let i = 0; i < 60 && !gap; i++) {
    await qt('vao'); await qt('che', { tu: true }); let g = p.w().live[tro]; g = (await p.xin({ tro, cuoc: !g || g.done ? { viec: 'mo', muc: 100 } : g.turn ? { viec: 'may', van: g.van, buoc: g.buoc } : nuoc(tro, g) })).kq.live; if (g.done || !g.turn) continue;
    await qt('che', { tu: false }); await nhip(); const x = await denNghi(p, tro, { viec: 'may', van: g.van, buoc: g.buoc }); if (!x.cho) continue;
    await qt('che', { tu: true }); const r = await x.cho; assert.equal(r.st, 200, r.error); assert.equal(r.kq.live.turn, g.turn); assert.equal(r.kq.di, undefined); assert.equal(p.do(tro).nghi, undefined); gap = true;
    await qt('che', { tu: false }); await nhip(); assert.equal((await p.xin({ tro, cuoc: { viec: 'may', van: g.van, buoc: r.kq.live.buoc } })).st, 200);
  }
  assert.ok(gap); m.khop();
});

// Luong gia: tra loi sau g.ms; g.chet thi tu tat
const GIA = `const { parentPort } = require('node:worker_threads'); parentPort.on('message', x => { if (x.g.chet) process.exit(1); if (x.g.treo) for (;;); setTimeout(() => parentPort.postMessage({ kq: { di: [], ten: x.g.ten } }), x.g.ms); });`;
test('hang cho: moi nguoi mot viec mot luc, xoay vong, day thi tu choi ngay; treo thi cat; hong lien tuc thi nghi roi tu mo lai; dong thi sach luong', async t => {
  const tep = path.join(tam(t), 'gia.js'); fs.writeFileSync(tep, GIA); const log = console.error; console.error = () => {}; t.after(() => { console.error = log; });
  const n = taoMayNghi({ Err, luong: 2, hangDai: 8, moiNguoi: 3, tep, han: 400, nghiHong: 300 }); t.after(() => n.dong()); const thu = [], hoi = (pid, ten, g = { ms: 30 }) => { n.xem(pid); return n.hoi(pid, { tro: 'x', g: { ...g, ten } }).then(() => thu.push(ten)); };
  assert.equal(n.tinhTrang().luong, 0, 'chua co viec thi chua mo luong');
  const viec = [hoi(1, 'a1'), hoi(1, 'a2'), hoi(1, 'a3')]; assert.throws(() => hoi(1, 'a4'), e => e.status === 503); viec.push(hoi(2, 'b1'), hoi(3, 'c1'), hoi(4, 'd1'), hoi(5, 'e1'), hoi(6, 'f1')); assert.throws(() => hoi(7, 'g1'), /quá nhiều ván/);
  await Promise.all(viec); assert.equal(n.tinhTrang().luong, 2); assert.equal(n.tinhTrang().viec, 0); assert.ok(thu.indexOf('a2') > thu.indexOf('a1') && thu.indexOf('a3') > thu.indexOf('d1'), thu.join(' ')); // a3 gui truoc b1..f1 nhung phai nhuong luot
  await assert.rejects(hoi(1, 'treo', { treo: 1 }), e => e.status === 503); await assert.rejects(hoi(1, 'chet', { chet: 1 }), e => e.status === 503);
  assert.throws(() => n.xem(2), /gián đoạn/); await doi(350); await hoi(2, 'lai'); assert.equal(thu.at(-1), 'lai');
  const cuoi = hoi(1, 'cuoi', { ms: 5000 }), doiCuoi = assert.rejects(cuoi, /đang tắt/); await n.dong(); await doiCuoi; assert.equal(n.tinhTrang().luong, 0); assert.throws(() => n.xem(1), /đang tắt/); await assert.rejects(n.hoi(1, {}), /đang tắt/);
});

test('so do: chi dem nguoi that su doi luong; thoi gian cho tinh tu luc viec du dieu kien chay', async t => {
  const tep = path.join(tam(t), 'gia.js'); fs.writeFileSync(tep, GIA);
  const su = [], n = taoMayNghi({ Err, luong: 3, moiNguoi: 3, tep, ghi: e => su.push(e) }); t.after(() => n.dong());
  const hoi = (pid, ms) => n.hoi(pid, { tro: 'x', g: { ms } });
  await Promise.all([1, 2, 3].map(p => hoi(p, 10))); su.length = 0; // nong may
  const ds = []; for (const p of [1, 2, 3]) for (let i = 0; i < 3; i++) ds.push(hoi(p, 150));
  assert.equal(n.tinhTrang().viec, 9); assert.equal(n.tinhTrang().doi, 0, 'viec xep sau viec cua chinh minh khong phai hang cho');
  ds.push(hoi(4, 10), hoi(5, 10), hoi(5, 10)); assert.equal(n.tinhTrang().doi, 2);
  await Promise.all(ds);
  const cua = p => su.filter(e => e.pid === p);
  for (const p of [1, 2, 3]) for (const e of cua(p)) assert.ok(e.tong - e.chay < 100, `nguoi ${p}: khong tinh thoi gian cho viec cua chinh minh (${e.tong - e.chay})`);
  assert.ok(cua(4)[0].tong - cua(4)[0].chay > 100, 'nguoi that su doi luong thi tinh');
});

test('LIVE tat co: khong nap maynghi.js, khong co luong phu nao; bat co thi luong chi mo khi can va close() don sach', async t => {
  const chay = ma => { const r = spawnSync(process.execPath, ['-e', ma], { cwd: ROOT, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return JSON.parse(r.stdout.trim().split('\n').at(-1)); };
  const dem = "process.getActiveResourcesInfo().filter(x => /Worker|MessagePort/.test(x)).length";
  assert.deepEqual(chay(`const a = require('./server.js').create({ dir: ${JSON.stringify(tam(t))} }); const x = [a.nghi, Object.keys(require.cache).some(f => /[\\\\/]maynghi\\.js$/.test(f)), ${dem}]; a.close().then(() => console.log(JSON.stringify(x)))`), [null, false, 0]);
  const m = await mo(t), p = await m.nguoi('don_luong'); assert.equal(m.app.nghi.tinhTrang().luong, 0); p.datVi(1e5);
  while (!m.app.nghi.tinhTrang().luong) { await p.xin({ tro: 'tienlen', cuoc: { viec: 'mo', muc: 100 } }); m.app.q('DELETE FROM choi_do').run(); }
  const l = m.app.nghi.tinhTrang().luongPhu, tat = Promise.all(l.map(w => new Promise(r => w.once('exit', r)))); await m.dong(); await tat; assert.equal(m.app.nghi.tinhTrang().luong, 0);
});
