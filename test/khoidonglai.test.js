// May chu DEV bi giet ngang (SIGKILL) roi mo lai tren cung thu muc du lieu: chip, so cai, van do, lenh da tra loi va cam ket cong bang phai con nguyen.
// Chay lai dung hat da in khi hong: KDL_HAT=<hat> node --test test/khoidonglai.test.js
// Hat chon thu tu lenh va luc giet; may nhanh cham khac nhau nen luc giet lech vai phan nghin giay. Bai "sat COMMIT" thi giet dung mot cho, lan nao cung vay.
const { tuGiet, maChet } = require('./win.js');
const http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');

// ===== Tien trinh con: may chu. Tep nay tu goi lai chinh no =====
if (process.env.KDL_DIR) {
  const { DatabaseSync } = require('node:sqlite'), { exec, prepare } = DatabaseSync.prototype, E = process.env;
  let chet = null; // 'truoc' hay 'sau': tu giet ngay truoc hay ngay sau COMMIT ke tiep
  const tu = tuGiet;
  DatabaseSync.prototype.exec = function (s) { if (s !== 'COMMIT' || !chet) return exec.call(this, s); if (chet === 'truoc') tu(); exec.call(this, s); tu(); };
  let lay = 0; // KDL_HOAN: giet luc dang hoan cuoc Casino Live; KDL_LAY: giet ngay truoc lenh thu may lay lai so da tra vao bang gh_tra moi tao (nang cap)
  DatabaseSync.prototype.prepare = function (s) { if (E.KDL_HOAN && /^UPDATE lv_cuoc SET .*hoan = 1/.test(s)) chet = E.KDL_HOAN; if (/^INSERT INTO gh_tra SELECT/.test(s) && ++lay === +E.KDL_LAY) tu(); return prepare.call(this, s); };
  process.on('disconnect', () => process.exit(0)); // bai kiem thu chet thi may chu khong duoc song sot
  const app = require('../dev.js').taoDev({ dir: E.KDL_DIR, canSoi: true, hanNghi: 60000, /* may nang: luong may nghi mo va nghi co the qua 10 s cua san pham */ live: { mucBan: {}, nhip: { dat: +E.KDL_DAT || 5000, khoa: 40, xem: 100, dien: .01, gom: 10 } } });
  // Lenh co dau x-chet: gai trung dung COMMIT cua lenh. Duong nguoi choi: server.js mo giao dich o ngoai fn nen gai khi fn da xong; duong cong khai (dev/chip) tu mo giao dich trong fn nen gai truoc
  for (const r of Object.values(app.routes)) { const fn = r.fn; r.fn = c => { const luc = c.req.headers['x-chet'] || null, ngoai = r.role !== 'public'; if (!ngoai) chet ||= luc; const x = fn(c); if (ngoai) chet ||= luc; return x; }; }
  // Gai luc chot van Casino Live: rut ket qua xong thi COMMIT ke tiep la giao dich tra chip
  const LL = { ...require('../live.js').LUAT, ...require('../dev/banchung-luat.js').VONG }; let chetVan = null;
  for (const l of Object.values(LL)) { const rut = l.rut; l.rut = r => { const k = rut(r); chet ||= chetVan; return k; }; }
  process.on('message', m => { chetVan = m.chetVan; process.send({ xong: 1 }); });
  app.server.listen(0, '127.0.0.1', () => process.send({ port: app.server.address().port }));
  return;
}

const { test, describe } = require('node:test'), assert = require('node:assert'), { fork } = require('node:child_process'), { DatabaseSync } = require('node:sqlite');
const { LUAT, NHIEU, hopLuat: L, xepLaiShoe } = require('../choi.js'), { LUAT: LIVE_GOC, xepLaiShoe: xepShoeLive } = require('../live.js'), { VONG, khoaTo } = require('../dev/banchung-luat.js'), LIVE = { ...LIVE_GOC, ...VONG }, { bam, soThu } = require('../congbang.js');
const HAT = Number(process.env.KDL_HAT) || 20261224, cho = ms => new Promise(r => setTimeout(r, ms)), uid = () => crypto.randomUUID();
const taoRd = hat => { let a = hat >>> 0; return n => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return Math.floor(((t ^ t >>> 14) >>> 0) / 2 ** 32 * n); }; };

// ===== Mo, giet =====
const SONG = new Set(); process.on('exit', () => SONG.forEach(c => c.kill('SIGKILL')));
function moCon(dir, env = {}) {
  const { NODE_TEST_CONTEXT: _, ...goc } = process.env;
  const con = fork(__filename, [], { env: { ...goc, KDL_DIR: dir, ...env }, execArgv: ['--no-warnings'], stdio: ['ignore', 'ignore', 'pipe', 'ipc'] }), s = { con, loi: '' };
  con.dir = dir; SONG.add(con); con.stderr.on('data', x => { s.loi += x; }); con.on('error', () => {});
  s.het = new Promise(r => con.once('close', (ma, tin) => { SONG.delete(con); r(maChet(con.pid, ma, tin)); }));
  s.san = new Promise(r => con.once('message', m => r(s.port = m.port)));
  s.giet = async () => { con.kill('SIGKILL'); assert.equal(await s.het, 'SIGKILL'); assert.equal(s.loi, '', 'may chu bao loi'); };
  s.gai = luc => new Promise(r => { con.once('message', r); con.send({ chetVan: luc }); });
  return s;
}
async function mo(dir, env) { const s = moCon(dir, env), x = await Promise.race([s.san, s.het.then(ma => `chet: ${ma} ${s.loi}`)]); assert.equal(typeof x, 'number', `may chu khong mo duoc, ${x}`); return s; }
const tuChet = async s => { let h; const x = await Promise.race([s.het, new Promise(r => { h = setTimeout(r, 60000); })]); clearTimeout(h); assert.equal(x, 'SIGKILL', 'may chu phai chet dung cho da gai'); assert.equal(s.loi, ''); };
// null: khong nhan du cau tra loi (may chu chet)
const goi = (s, method, p, body, ck = '', them = {}) => new Promise(ok => {
  const r = http.request({ host: '127.0.0.1', port: s.port, method, path: '/api/' + p, agent: false, headers: { origin: `http://127.0.0.1:${s.port}`, cookie: ck, 'content-type': 'application/json', ...them } }, x => {
    let d = ''; x.on('data', y => { d += y; }); x.on('error', () => ok(null)); x.on('close', () => ok(null));
    x.on('end', () => { if (x.complete) ok({ status: x.statusCode, json: JSON.parse(d), ck: x.headers['set-cookie']?.at(-1).split(';')[0] }); });
  });
  r.on('error', () => ok(null)); r.end(body && JSON.stringify(body));
});
// Doc co so du lieu tu ngoai. chet: may chu da chet, doc tren ban chep de lan mo lai van gap dung cac tep luc chet
function doc(dir, fn, chet = false) {
  let d = dir; if (chet) fs.cpSync(dir, d = dir + '-chep', { recursive: true });
  const db = new DatabaseSync(path.join(d, 'omegavi.db'), { readOnly: !chet });
  try { db.exec('PRAGMA busy_timeout=5000; BEGIN'); return fn((sql, ...a) => db.prepare(sql).all(...a)); } finally { db.close(); if (chet) fs.rmSync(d, { recursive: true, force: true }); }
}

// ===== Doi chieu ca so tren mot anh chup =====
const CHIP0 = 100000;
function soat(q, moc) {
  assert.equal(q('PRAGMA integrity_check')[0].integrity_check, 'ok', moc);
  assert.deepEqual(q('SELECT pid FROM so_cai_cho'), [], `${moc}: vi doi ma chua ghi so`);
  assert.deepEqual(q("SELECT * FROM so_cai WHERE lydo = 'khong_ro'"), [], `${moc}: chip khong ro nguon`);
  for (const p of q('SELECT id, w FROM players')) {
    const w = JSON.parse(p.w), so = q("SELECT so, sau, lydo, ma FROM so_cai WHERE pid = ? AND dv = 'chip' ORDER BY id", p.id), noi = `${moc}, #${p.id}`; let t = 0;
    for (const x of so) { t += x.so; assert.equal(x.sau, t, `${noi}: so cai dut dong`); }
    assert.equal(w.chip, t, `${noi}: vi khac tong so cai`); assert.ok(w.chip >= 0);
    // Moi van co lai lo dung mot dong so cai, khong thua khong thieu
    const van = q('SELECT ma, dat, tra, tro FROM choi_van WHERE pid = ?', p.id), xep = a => a.map(x => x.join(' ')).sort();
    assert.deepEqual(xep(so.filter(x => x.lydo.startsWith('van:')).map(x => [x.ma, x.so, x.lydo])), xep(van.filter(v => v.tra !== v.dat).map(v => [v.ma, v.tra - v.dat, 'van:' + v.tro])), `${noi}: van va so cai`);
    // Vi ban Casino Live va cuoc cua no
    const lv = q('SELECT * FROM lv_vi WHERE pid = ?', p.id)[0] ?? { chip: 0, nap: 0, rut: 0, dat: 0, tra: 0 }, c = q('SELECT TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(CASE WHEN tra IS NULL THEN dat END) treo FROM lv_cuoc WHERE pid = ?', p.id)[0];
    assert.equal(lv.chip, lv.nap - lv.rut - lv.dat + lv.tra, `${noi}: vi Live`); assert.equal(lv.dat, c.dat, `${noi}: tong cuoc Live`); assert.equal(lv.tra, c.tra, `${noi}: tong tra Live`);
    assert.equal(so.filter(x => x.lydo === 'live').reduce((s, x) => s + x.so, 0), lv.rut - lv.nap, `${noi}: nap rut Live`);
    // Tong chip cua nguoi choi, tinh tu so chip dau
    const cong = a => a.reduce((s, x) => s + x.tra - x.dat, 0), dev = q("SELECT truoc, sau FROM dev_so WHERE pid = ? AND viec = 'credit'", p.id).reduce((s, x) => s + x.sau - x.truoc, 0);
    assert.equal(w.chip + lv.chip + c.treo, CHIP0 + dev + cong(van) + c.tra - (c.dat - c.treo), `${noi}: tong chip`);
    // Gioi han thua ngay (dev/gioihan.js): da dat, da tra phai bang so van, ke ca phan hoan; no hu khong tinh. Chua co bang la du lieu ban cu
    if (q("SELECT 1 FROM sqlite_master WHERE name = 'gh_tra'").length) {
      const hu = q('SELECT (SELECT TOTAL(hu) FROM choi_van WHERE pid = ?1) + (SELECT TOTAL(hu) FROM lv_cuoc WHERE pid = ?1) n', p.id)[0].n, tong = k => van.reduce((s, x) => s + x[k], 0) + c[k];
      assert.equal(q('SELECT TOTAL(tra) n FROM gh_tra WHERE pid = ?', p.id)[0].n, tong('tra') - hu, `${noi}: gioi han thua, phan da tra`); assert.equal(q('SELECT TOTAL(dat) n FROM gh_ngay WHERE pid = ?', p.id)[0].n, tong('dat'), `${noi}: gioi han, phan da dat`);
    }
    // Van do: man hinh trong vi va van may chu giu la cung mot buoc
    const giu = q('SELECT tro, g FROM choi_do WHERE pid = ?', p.id).map(x => [x.tro, JSON.parse(x.g)]).filter(([, g]) => !('nho' in g)).map(([tro, g]) => [tro, tro === 'luoi' ? g.me.shots : `${g.van}:${g.buoc}`]);
    assert.deepEqual(giu.sort(), Object.entries(w.live).filter(([, g]) => g.may && !g.done).map(([tro, g]) => [tro, g.van ? `${g.van}:${g.buoc}` : g.shots]).sort(), `${noi}: van do`);
  }
}
const vi = (dir, pid) => doc(dir, q => ({ chip: JSON.parse(q('SELECT w FROM players WHERE id = ?', pid)[0].w).chip, live: q('SELECT chip FROM lv_vi WHERE pid = ?', pid)[0]?.chip ?? 0 }));

// ===== Cong bang =====
function kiemHat(cb, camKet, hatKhach) {
  assert.equal(cb.camKet, camKet, 'cam ket phai la cam ket da thay truoc khi dat'); assert.equal(cb.hatKhach, hatKhach); assert.equal(cb.thay, true); assert.equal(cb.ep, undefined);
  assert.equal(bam(cb.hat), camKet, 'hat mo ra phai khop cam ket'); assert.ok(cb.rut.length);
  cb.rut.forEach(([n, v], i) => assert.equal(soThu(cb.hat, hatKhach, i, n), v, `so thu ${i} khong phai tu hat`));
}
const phat = cb => { let i = 0; return n => { assert.equal(cb.rut[i][0], n, 'thu tu rut'); return cb.rut[i++][1]; }; };
const gon = x => JSON.parse(JSON.stringify(x));
// Choi lai ca van tu hat: cung ket qua voi man hinh cuoi. dong: cac dong choi_van cua van theo thu tu
const CHOI_LAI = ['khobau', 'xidach', 'leothap', 'caothap', 'thuyen', 'hainhip', 'pokerdoi'], BAI = ['tienlen', 'demla', 'samloc', 'phom', 'lieng', 'maubinh'];
function choiLai(tro, cb, dong) {
  const r = phat(cb), cuoi = JSON.parse(dong.at(-1).kq).live, cuoc = dong.map(x => JSON.parse(x.cuoc));
  if (BAI.includes(tro)) { const dau = JSON.parse(dong[0].kq).live, g = NHIEU[tro].mo.lam(cuoc[0], r, undefined, dau.first), [a, b] = ['lieng', 'maubinh'].includes(tro) ? [g.me, dau.me] : [g.hands[0], dau.hands[0]]; assert.deepEqual(gon(a), b, `${tro}: bai chia`); return; }
  if (tro === 'dieu') return assert.equal(NHIEU.dieu.mo.lam(cuoc[0], r).c, cuoi.c, 'dieu: diem dut');
  if (!CHOI_LAI.includes(tro)) return;
  const g = NHIEU[tro].mo.lam(cuoc[0], r); for (const c of cuoc.slice(1)) NHIEU[tro].viec[c.viec](g, c, r);
  g.done = true; const { back: _, ...xem } = gon(NHIEU[tro].xem(g)); for (const [k, v] of Object.entries(xem)) if (k !== 'done') assert.deepEqual(cuoi[k], v, `${tro}: ${k}`);
}

// ===== Nguoi choi =====
async function taoNguoi(s, n) {
  assert.equal((await goi(s, 'POST', 'dev/seed', { n })).status, 200); const { ds } = (await goi(s, 'GET', 'dev/trang')).json, ra = [];
  for (const { id } of ds) {
    const p = { id, ck: (await goi(s, 'POST', 'dev/login', { pid: id })).ck, ver: 0, so: [], mo: new Map() };
    p.goi = (method, duong, body, them) => goi(p.s, method, duong, body, p.ck, them);
    p.xem = async () => { const x = await p.goi('GET', 'state'); if (x) { assert.equal(x.json.user?.id, id, 'phien dang nhap phai con'); p.ver = x.json.ver; } return x?.json.w; };
    // Gui mot lenh va ghi so tay: e.r la cau tra loi, null la khong nhan duoc
    p.gui = async (duong, than, { lan = 1, ver = p.ver, them } = {}) => {
      const e = { duong, than: { uid: id, ver, ...than }, r: null }; p.so.push(e); if (than.ma) p.mo.set(than.ma, e);
      const l = await Promise.all(Array.from({ length: lan }, () => p.goi('POST', duong, e.than, them))), ok = l.filter(x => x?.status === 200);
      for (const x of l) if (x) assert.ok(x.status < 500, JSON.stringify(x.json));
      if (duong === 'choi' && l.every(Boolean)) assert.ok(ok.filter(x => !x.json.lap).length <= 1, 'gui song song cung ma chi tinh mot lan');
      e.r = ok[0] ?? l.find(Boolean) ?? null; for (const x of l) if (x?.json.ver > p.ver) p.ver = x.json.ver;
      return e.r;
    };
    p.choi = (tro, cuoc, o) => p.gui('choi', { ma: uid(), tro, cuoc }, o);
    p.moVan = async (tro, cuoc, o) => { const k = await p.goi('GET', 'congbang/camket?tro=' + tro); return k && p.choi(tro, { ...cuoc, camKet: k.json.camKet, hatKhach: 'toi-' + tro }, o); };
    ra.push(p);
  }
  return ra;
}
const noi = async (s, ds) => { for (const p of ds) { p.s = s; await p.xem(); } };
const nua = (g, viec, them) => ({ viec, van: g.van, buoc: g.buoc, ...them });
const banCa = () => ({ viec: 'ban', ti: L('luLoai().map(luChet)'), hu: null, dan: Array(3).fill([L('luSanhDs()[0].muc[0]'), L('luLoai()[0].id'), 0]) });

// Cuoc mo van va cac nuoc thu lan luot (nuoc bi tu choi thi thu nuoc ke) de choi not mot van
const MO = { khobau: { n: 3 }, xidach: {}, leothap: { lv: 'vua' }, caothap: {}, pokerdoi: {}, thuyen: { lv: Object.keys(L('TV'))[0] }, hainhip: { cua: 'tai' }, lieng: {}, maubinh: {}, dieu: { auto: 0 }, tienlen: {}, demla: {}, samloc: {}, phom: {} };
const danh = g => g.hands[0].map(c => ({ viec: 'danh', la: [c] }));
const NUOC = {
  khobau: g => g.open.length > 2 ? [{ viec: 'lay' }] : [{ viec: 'lat', i: [...Array(25).keys()].find(i => !g.open.includes(i)) }],
  xidach: () => [{ viec: 'dung' }, { viec: 'rut' }], leothap: g => [g.n > 2 ? { viec: 'lay' } : { viec: 'chon', o: 0 }],
  caothap: g => [g.n > 1 ? { viec: 'lay' } : { viec: g.c[0] < 8 ? 'cao' : 'thap' }], pokerdoi: () => [{ viec: 'doi', giu: [1, 0, 0, 1, 0] }],
  thuyen: g => [{ viec: g.n > 1 ? 'ben' : 'song' }], hainhip: () => [{ viec: 'xem' }], lieng: g => [{ viec: 'theo', muc: g.muc }], maubinh: g => [{ viec: 'chot', xep: L(`mbGoiY(${JSON.stringify(g.me)})`).flat().map(c => g.me.findIndex(x => x[0] === c[0] && x[1] === c[1])) }], dieu: () => [{ viec: 'lay' }],
  tienlen: g => [...(g.table ? [{ viec: 'bo' }] : []), ...danh(g)], demla: g => [...(g.table ? [{ viec: 'bo' }] : []), ...danh(g)],
  samloc: g => g.hoi ? [{ viec: 'khong' }] : [...(g.table ? [{ viec: 'bo' }] : []), ...danh(g)],
  phom: g => [{ viec: 'boc' }, ...g.hands[0].map(c => ({ viec: 'danh', la: L('pmKey')(c) }))],
};
async function choiNot(dir, p, tro) {
  let g = (await p.xem()).live[tro], r; const van = g.van;
  if (tro === 'luoi') { r = await p.choi(tro, { viec: 'keo' }); assert.equal(r.status, 200, r.json.error); g = r.json.kq.live; }
  for (let i = 0; !g.done; i++) {
    assert.ok(i < 400, `${tro}: van khong xong`); r = null;
    for (const n of NUOC[tro](g)) { r = await p.choi(tro, nua(g, n.viec, n)); if (r.status === 200) break; }
    if (r.status !== 200 && tro === 'dieu') { await cho(30); continue; } // dieu vua tha, chua toi muc thu duoc
    assert.equal(r.status, 200, `${tro}: ${r.json.error}`); assert.ok(!r.json.kq.lai, `${tro}: may chu phai nhan ra van do`); g = r.json.kq.live; if (van) assert.equal(g.van, van);
  }
  const dong = doc(dir, q => q('SELECT ma, cuoc, kq FROM choi_van WHERE pid = ? AND van = (SELECT van FROM choi_van WHERE pid = ? ORDER BY ver DESC LIMIT 1) ORDER BY ver', p.id, p.id)), dau = p.mo.get(dong[0].ma).than.cuoc;
  if (dau.camKet) { kiemHat(r.json.cb, dau.camKet, dau.hatKhach); choiLai(tro, r.json.cb, dong); }
  return r.json;
}

// Hai bai chay cung luc cho kip gio: phan lon thoi gian la doi may chu mo lai. Moi bai mot thu muc va may chu rieng
const BAI_THU = [];
// Boc mot bai: thu muc tam, giet het tien trinh con con lai, loi thi kem hat va luc giet
function bai(ten, fn) {
  BAI_THU.push(() => test(ten, { timeout: 600000 }, async t => { // may nang gap may lan: mot bai mat vai phut
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-kdl-')), o = { luc: 'chua giet' };
    try { await fn(t, dir, o); } catch (e) { const m = `[KDL_HAT=${HAT}, ${o.luc}] `; console.error(m + ten); e.message = m + e.message; throw e; } finally {
      for (const c of [...SONG]) if (c.dir === dir) { const het = new Promise(r => c.once('close', r)); c.kill('SIGKILL'); await het; }
      for (const d of [dir, dir + '-chep']) fs.rmSync(d, { recursive: true, force: true });
    }
  }));
}

bai('giet sat COMMIT cua tung lenh: truoc thi coi nhu chua gui, sau thi da tinh; gui lai cung ma chi mot lan', async (t, dir, o) => {
  let s = await mo(dir); const [p] = await taoNguoi(s, 1); await noi(s, [p]);
  // Moi muc: chuan bi (tra ve than lenh), roi gui lenh do voi x-chet
  const live = async tro => (await p.xem()).live[tro], ck = async tro => ({ camKet: (await p.goi('GET', 'congbang/camket?tro=' + tro)).json.camKet, hatKhach: 'toi-' + tro });
  const moMoi = async tro => { for (let i = 0; i < 30; i++) { const g = await live(tro); if (g && !g.done) return g; assert.equal((await p.moVan(tro, { viec: 'mo', muc: 100, ...MO[tro] })).status, 200); } };
  const choi = (tro, cuoc) => ['choi', { ma: uid(), tro, cuoc }];
  const kho = async () => { for (;;) { const g = await moMoi('khobau'); if (g.open.length) return g; await p.choi('khobau', nua(g, 'lat', { i: 7 })); } };
  const LENH = {
    'tai xiu': async () => choi('taixiu', { cua: 'tai', muc: 500, ...await ck('taixiu') }),
    'mo kho bau': async () => { const g = await live('khobau'); if (g && !g.done) await choiNot(dir, p, 'khobau'); return choi('khobau', { viec: 'mo', muc: 100, n: 3, ...await ck('khobau') }); },
    'lat o': async () => { const g = await moMoi('khobau'); return choi('khobau', nua(g, 'lat', { i: [...Array(25).keys()].find(i => !g.open.includes(i)) })); },
    'lay chip': async () => choi('khobau', nua(await kho(), 'lay')),
    'leo mot tang': async () => choi('leothap', nua(await moMoi('leothap'), 'chon', { o: 1 })),
    'ban ca': async () => choi('luoi', { ...banCa(), ...(!(await live('luoi')) || (await live('luoi')).done ? await ck('luoi') : {}) }),
    'keo luoi': async () => { if (!(await live('luoi')) || (await live('luoi')).done) await p.moVan('luoi', banCa()); return choi('luoi', { viec: 'keo' }); },
    'cong chip Dev': async () => ['dev/chip', { viec: 'credit', pid: p.id, loai: 'chip', so: 777, key: uid() }],
    'mang chip vao ban': async () => ['live/nap', { so: 300 }],
    'rut chip ve vi': async () => { if (!vi(dir, p.id).live) await p.gui('live/nap', { so: 300 }); return ['live/rut', {}]; },
  };
  for (const [ten, chuanBi] of Object.entries(LENH)) for (const luc of ['truoc', 'sau']) {
    o.luc = `giet ngay ${luc} COMMIT cua "${ten}"`; await p.xem();
    const [duong, than] = await chuanBi(); await p.xem(); const v0 = vi(dir, p.id), ver0 = p.ver;
    assert.equal(await p.gui(duong, than, { them: { 'x-chet': luc } }), null, `${o.luc}: khong duoc co cau tra loi`); await tuChet(s);
    doc(dir, q => { soat(q, `${o.luc}, luc chet`); if (than.ma) assert.equal(q('SELECT 1 FROM choi_van WHERE ma = ?', than.ma).length, luc === 'sau' ? 1 : 0, o.luc); }, true);
    s = await mo(dir); p.s = s; const v1 = vi(dir, p.id); if (luc === 'truoc') assert.deepEqual(v1, v0, `${o.luc}: chua tinh thi vi nguyen`);
    const gui = () => p.goi('POST', duong, { uid: p.id, ver: ver0, ...than }), a = await gui(), v2 = vi(dir, p.id), b = await gui();
    if (luc === 'sau') assert.deepEqual(v2, v1, `${o.luc}: gui lai khong duoc tinh nua`);
    assert.deepEqual(vi(dir, p.id), v2, `${o.luc}: gui lan ba khong duoc tinh nua`);
    const lai = { chip: v2.chip - v0.chip, live: v2.live - v0.live };
    if (duong === 'choi') {
      assert.equal(a.status, 200, `${o.luc}: ${a.json.error}`); assert.equal(a.json.lap, luc === 'sau'); assert.ok(!a.json.kq.lai, o.luc); assert.deepEqual({ ...b.json, lap: 0 }, { ...a.json, lap: 0 });
      assert.deepEqual(lai, { chip: a.json.tra + (a.json.hu ?? 0) - a.json.dat, live: 0 }, o.luc);
      if (than.cuoc.camKet) { assert.equal(a.json.cb.camKet, than.cuoc.camKet, 'cam ket cong bo truoc khi chet van dung cho van'); assert.equal(a.json.cb.thay, true); }
      if (than.tro === 'taixiu') { kiemHat(a.json.cb, than.cuoc.camKet, than.cuoc.hatKhach); xepLaiShoe(); assert.deepEqual(a.json.kq, LUAT.taixiu.rut(phat(a.json.cb))); }
    } else if (duong === 'dev/chip') { assert.equal(a.json.trung, luc === 'sau'); assert.equal(b.json.trung, true); assert.deepEqual(lai, { chip: 777, live: 0 }); }
    else { assert.equal(a.status, luc === 'sau' ? 409 : 200, o.luc); assert.equal(b.status, 409); const n = duong === 'live/nap' ? 300 : -v0.live; assert.deepEqual(lai, { chip: -n, live: n }, o.luc); }
    doc(dir, q => soat(q, `${o.luc}, mo lai`)); await p.xem();
  }
  for (const [tro, g] of Object.entries((await p.xem()).live)) if (g.may && !g.done) await choiNot(dir, p, tro);
  doc(dir, q => soat(q, 'cuoi bai')); await s.giet();
});

bai('moi tro nhieu buoc dang do: mo lai thay nguyen van, choi not duoc, hat mo ra dung cam ket cu', async (t, dir, o) => {
  let s = await mo(dir); const [p] = await taoNguoi(s, 1); await noi(s, [p]);
  assert.deepEqual(Object.keys(MO).sort(), Object.keys(NHIEU).sort(), 'tro nhieu buoc moi thi them vao bai nay');
  for (const tro of Object.keys(MO)) for (let i = 0; ; i++) {
    assert.ok(i < 60, tro); const r = await p.moVan(tro, { viec: 'mo', muc: 100, ...MO[tro] }); assert.equal(r.status, 200, `${tro}: ${r.json.error}`);
    if (r.json.kq.live.done) continue; if (['pokerdoi', 'hainhip', 'dieu', 'lieng', 'maubinh'].includes(tro)) break; // tro xong ngay o buoc ke
    let x; for (const n of NUOC[tro](r.json.kq.live)) { x = await p.choi(tro, nua(r.json.kq.live, n.viec, n)); if (x.status === 200) break; }
    if (!x.json.kq?.live.done) break; // di mot nuoc roi moi giet
  }
  await p.moVan('luoi', banCa());
  const { dieu: _, ...truoc } = (await p.xem()).live; assert.ok(Object.values(truoc).every(g => !g.done)); assert.equal(Object.keys(truoc).length, Object.keys(MO).length);
  for (let i = 1; i < 3; i++) { o.luc = `van do, giet lan ${i}`; await s.giet(); doc(dir, q => soat(q, o.luc), true); s = await mo(dir); await noi(s, [p]); }
  const { dieu: __, ...sau } = (await p.xem()).live; assert.deepEqual(sau, truoc);
  assert.ok(!JSON.stringify(sau).includes('"hat"'), 'van con do thi khong lo hat');
  for (const tro of [...Object.keys(MO), 'luoi']) { o.luc = `choi not ${tro}`; await choiNot(dir, p, tro); }
  doc(dir, q => { soat(q, 'choi not xong'); assert.deepEqual(q('SELECT g FROM choi_do').filter(x => !('nho' in JSON.parse(x.g))), []); }); await s.giet();
});

bai('giet ngang giua luc nhieu nguoi gui lenh song song, nhieu lan tren cung du lieu', async (t, dir, o) => {
  const rd = taoRd(HAT), LUOT = 8, dem = { lenh: 0, treo: 0, daTinh: 0, dungMo: 0 }; let s = await mo(dir); const ds = await taoNguoi(s, 6); await noi(s, ds);
  for (let luot = 1; luot <= LUOT; luot++) {
    const sau = 15 + rd(90), le = rd(4000) / 1000; let traLoi = 0, chet = false, du; const toi = new Promise(r => { du = r; });
    o.luc = `luot ${luot}, giet ${le} ms sau cau tra loi thu ${sau}`;
    for (const p of ds) p.so = [];
    const chay = async (p, r) => {
      const song = {}; // van do nguoi choi dang thay
      for (const [tro, g] of Object.entries((await p.xem())?.live ?? {})) if (!g.done) song[tro] = g;
      const tinh = x => { if (x) { if (++traLoi >= sau) du(); } return x; }, thay = (tro, x) => { if (x?.json.kq) { const g = x.json.kq.live; if (g && !g.done) song[tro] = g; else delete song[tro]; } };
      while (!chet) {
        const k = r(8); let x;
        if (k === 0) x = tinh(await p.choi('taixiu', { cua: r(2) ? 'tai' : 'xiu', muc: 100 }, { lan: 3 })); // ba lan cung ma
        else if (k === 1) x = (await Promise.all([0, 1, 2].map(i => p.choi('taixiu', { cua: 'tai', muc: 100 * (1 + r(5)) }, { ver: p.ver + i }).then(tinh)))).at(-1); // khong doi cau tra loi
        else if (k === 2) x = tinh(await p.gui('live/nap', { so: 50 + r(200) }));
        else if (k === 3) x = tinh(await p.gui(r(2) ? 'live/rut' : 'live/nap', { so: 10 }));
        else if (k === 4) x = tinh(await p.gui('dev/chip', { viec: 'credit', pid: p.id, loai: 'chip', so: 1 + r(500), key: uid() }, { lan: 2 })), await p.xem();
        else if (k === 5) { x = tinh(await (song.luoi ? r(3) ? p.choi('luoi', banCa(), { lan: 2 }) : p.choi('luoi', { viec: 'keo' }) : p.moVan('luoi', banCa()))); thay('luoi', x); }
        else { const tro = ['khobau', 'leothap', 'xidach', 'caothap'][r(4)], g = song[tro], n = g && NUOC[tro](g).at(-1); x = tinh(await (g ? p.choi(tro, nua(g, n.viec, n), { lan: 1 + r(2) }) : p.moVan(tro, { viec: 'mo', muc: 100, ...MO[tro] }))); thay(tro, x); }
        if (!x) break;
      }
    };
    const viec = Promise.all(ds.map((p, i) => chay(p, taoRd(HAT + luot * 100 + i))));
    await Promise.race([toi, viec]); const den = performance.now() + le; while (performance.now() < den); // cho le mili giay, setTimeout khong du min
    const hong = s.giet(); chet = true; await hong; await viec;
    doc(dir, q => soat(q, `${o.luc}, luc chet`), true);
    if (luot % 2) { const g = 40 + rd(200), x = moCon(dir); o.luc += `, giet tiep luc dang mo ${g} ms`; await cho(g); if (!x.port) dem.dungMo++; await x.giet(); } // chet ca luc dang mo lai
    s = await mo(dir); await noi(s, ds); doc(dir, q => soat(q, `${o.luc}, mo lai`));
    for (const p of ds) {
      let { chip, live } = vi(dir, p.id); const daGhi = new Set(doc(dir, q => q('SELECT ma FROM choi_van WHERE pid = ?', p.id)).map(x => x.ma));
      for (const e of p.so) {
        const { ma } = e.than, da = ma ? daGhi.has(ma) : null; dem.lenh++;
        if (!e.r) { dem.treo++; if (da) dem.daTinh++; }
        if (e.r && e.r.status !== 200) { if (ma) assert.equal(da, false, 'lenh da bi tu choi thi khong duoc nam trong so'); continue; }
        if (e.r && ma) assert.ok(da, 'lenh da tra loi phai con');
        const x = await p.goi('POST', e.duong, e.than), y = await p.goi('POST', e.duong, e.than); assert.ok(x.status < 500, JSON.stringify(x.json));
        if (e.duong === 'choi') {
          if (da) { assert.equal(x.status, 200, x.json.error); assert.equal(x.json.lap, true); if (e.r) assert.deepEqual({ ...x.json, lap: 0 }, { ...e.r.json, lap: 0 }, 'ket qua cu phai y nguyen'); }
          else if (x.status === 200) { assert.equal(x.json.lap, false); chip += x.json.tra + (x.json.hu ?? 0) - x.json.dat; assert.equal(y.json.lap, true); }
        } else if (e.duong === 'dev/chip') { if (e.r) { assert.equal(x.json.trung, true); assert.equal(x.json.sau, e.r.json.sau); } if (!x.json.trung) chip += e.than.so; assert.equal(y.json.trung, true); }
        else { if (e.r) assert.ok(x.status === 409 || x.json.chip === 0, 'chuyen chip gui lai phai bi tu choi'); for (const z of [x, y]) if (z.status === 200) { chip += z.json.chip; live -= z.json.chip; } assert.ok(y.status === 409 || y.json.chip === 0 || x.status !== 200); }
      }
      assert.deepEqual(vi(dir, p.id), { chip, live }, `#${p.id}: gui lai khong duoc doi chip ngoai cac lenh chua tung tinh`);
      if (luot % 3 === 0) for (const [tro, g] of Object.entries((await p.xem()).live)) if (g.may && !g.done) await choiNot(dir, p, tro); // hai luot dau de van do song qua nhieu lan chet
    }
    doc(dir, q => soat(q, `${o.luc}, gui lai xong`)); await noi(s, ds);
  }
  await s.giet(); t.diagnostic(`${dem.lenh} lenh, ${dem.treo} lenh chua co cau tra loi luc chet (${dem.daTinh} van da tinh), ${dem.dungMo} lan chet luc dang mo`);
  assert.ok(dem.treo > 0, 'phai co lenh dang treo luc giet, khong thi bai nay khong thu duoc gi');
});

// Ngoi vao ban; van() doi toi luc nhan cuoc, tra ve { van, camKet }
async function ngoi(p, ban) {
  let ghe; const nghe = new Promise(ok => {
    ghe = http.get({ host: '127.0.0.1', port: p.s.port, path: '/api/live/nghe?ban=' + ban, agent: false, headers: { cookie: p.ck } }, x => { x.on('error', () => {}); x.on('data', () => ok()); }); ghe.on('error', () => ok());
  });
  await nghe;
  return { dong: () => ghe.destroy(), van: async () => { for (let i = 0; i < 500; i++) { const pha = (await p.goi('GET', 'live')).json.ban.find(b => b.id === ban).pha, k = (await p.goi('GET', 'congbang/live?ban=' + ban)).json; if (pha === 'dat' && k.van) return k; await cho(10); } assert.fail('khong thay van moi'); } };
}
const cuocLive = (p, ban, k, cua) => p.gui('live/dat', { ban, van: k.van, ma: uid(), cua, camKet: k.camKet, hatKhach: `hat-${p.id}` });
const bienLai = async (p, ban, van) => { const x = await p.goi('GET', `bienlai/mot?van=live:${ban}:${van}`); assert.equal(x.status, 200); return x.json; };
function kiemLive(b, p, k) { const c = b.congBang; assert.equal(c.trangThai, 'kiem_duoc'); assert.equal(c.camKet, k.camKet); assert.equal(c.hatCuaBan, `hat-${p.id}`); assert.ok(c.hatKhach.split('.').includes(`hat-${p.id}`)); kiemHat(c, k.camKet, c.hatKhach); xepShoeLive(); assert.deepEqual(gon(LIVE[b.tro].rut(phat(c))), b.kq); assert.equal(b.tra, LIVE[b.tro].tra(b.buoc[0].cuoc.cua, b.kq)); assert.equal(b.khop, true); }

bai('Casino Live dang nhan cuoc thi hoan du mot lan; chot van do dang thi hoan, chot xong thi giu ket qua', async (t, dir, o) => {
  const rd = taoRd(HAT + 7), BAN = { longho: ['d', 't', 'h'], sicbo: ['tai', 'xiu'] }; let s = await mo(dir); const ds = await taoNguoi(s, 3); await noi(s, ds);
  for (const p of ds) assert.equal((await p.gui('live/nap', { so: 20000 })).status, 200);
  // 1. Giet giua luc nhieu lenh dat song song, hai ban; co luot chet them lan nua dung luc dang hoan
  for (const [luot, hoan] of [null, 'truoc', 'sau', null].entries()) {
    const le = rd(12000) / 1000; o.luc = `Casino Live luot ${luot + 1}, giet ${le} ms sau khi bat dau gui cuoc${hoan ? `, chet tiep ngay ${hoan} COMMIT hoan chip` : ''}`;
    const truoc = ds.map(p => vi(dir, p.id)), k = {}; for (const p of ds) p.so = [];
    for (const ban of Object.keys(BAN)) k[ban] = await (await ngoi(ds[0], ban)).van();
    const dau = await Promise.all(ds.map(p => cuocLive(p, 'longho', k.longho, { d: 100 }))); assert.ok(dau.every(x => x.status === 200), JSON.stringify(dau.map(x => x.json))); // chac chan co cuoc da nhan
    const viec = ds.flatMap(p => Object.entries(BAN).flatMap(([ban, cua]) => [0, 1, 2, 3].map(() => cuocLive(p, ban, k[ban], { [cua[rd(cua.length)]]: 10 * (1 + rd(50)) }))));
    await new Promise(r => setImmediate(r)); const den = performance.now() + le; while (performance.now() < den); await s.giet(); await Promise.all(viec);
    // Luc chet: moi lenh da tra loi deu nam trong so, cuoc treo dung bang tong cac lenh da ghi
    const daNhan = doc(dir, q => { soat(q, `${o.luc}, luc chet`); return new Set(q('SELECT ma FROM lv_lenh').map(x => x.ma)); }, true), treo = doc(dir, q => q('SELECT pid, ban, van, dat FROM lv_cuoc WHERE tra IS NULL'), true);
    for (const p of ds) for (const ban of Object.keys(BAN)) {
      const l = p.so.filter(e => e.than.ban === ban); for (const e of l) if (e.r) { assert.equal(e.r.status, 200, e.r.json.error); assert.ok(daNhan.has(e.than.ma), 'cuoc da bao nhan phai con'); }
      assert.equal(treo.find(c => c.pid === p.id && c.ban === ban)?.dat ?? 0, l.filter(e => daNhan.has(e.than.ma)).reduce((t, e) => t + Object.values(e.than.cua)[0], 0));
    }
    if (hoan) { const x = moCon(dir, { KDL_HOAN: hoan }); await tuChet(x); doc(dir, q => { soat(q, `${o.luc}, chet luc hoan`); assert.equal(q('SELECT COUNT(*) n FROM lv_cuoc WHERE tra IS NULL')[0].n, hoan === 'truoc' ? treo.length : 0); }, true); }
    s = await mo(dir); await noi(s, ds); doc(dir, q => { soat(q, `${o.luc}, mo lai`); assert.deepEqual(q('SELECT * FROM lv_cuoc WHERE tra IS NULL'), []); for (const c of treo) assert.deepEqual({ ...q('SELECT dat, tra, hoan FROM lv_cuoc WHERE pid = ? AND ban = ? AND van = ?', c.pid, c.ban, c.van)[0] }, { dat: c.dat, tra: c.dat, hoan: 1 }); });
    assert.deepEqual(ds.map(p => vi(dir, p.id)), truoc, 'hoan dung so chip da dat');
    for (const p of ds) {
      for (const e of p.so) { const x = await p.goi('POST', 'live/dat', e.than); if (daNhan.has(e.than.ma)) assert.equal(x.json.lap, true, JSON.stringify(x.json)); else assert.equal(x.status, 409); }
      const b = await bienLai(p, 'longho', k.longho.van); assert.equal(b.congBang.trangThai, 'hoan'); assert.equal(b.congBang.camKet, k.longho.camKet, 'cam ket cua van bi ngat khong doi'); assert.equal(b.congBang.hat, undefined);
    }
    assert.deepEqual(ds.map(p => vi(dir, p.id)), truoc, 'gui lai lenh dat cu khong tru chip');
  }
  // 2. Giet dung luc chot van
  for (const luc of ['truoc', 'sau']) {
    o.luc = `giet ngay ${luc} COMMIT chot van Casino Live`; await s.giet(); s = await mo(dir, { KDL_DAT: '1200' }); await noi(s, ds); const truoc = ds.map(p => vi(dir, p.id));
    const k = await (await ngoi(ds[0], 'longho')).van(), l = await Promise.all(ds.map((p, i) => cuocLive(p, 'longho', k, { [BAN.longho[i % 2]]: 100 * (i + 1) }))); assert.ok(l.every(x => x?.status === 200), JSON.stringify(l.map(x => x?.json)));
    await s.gai(luc); await tuChet(s); doc(dir, q => { soat(q, `${o.luc}, luc chet`); assert.equal(q('SELECT 1 FROM lv_van WHERE van = ?', k.van).length, luc === 'sau' ? 1 : 0); }, true);
    s = await mo(dir); await noi(s, ds); doc(dir, q => soat(q, `${o.luc}, mo lai`));
    for (const [i, p] of ds.entries()) {
      const b = await bienLai(p, 'longho', k.van), v = vi(dir, p.id); assert.equal(b.dat, 100 * (i + 1)); assert.deepEqual(v, { chip: truoc[i].chip, live: truoc[i].live - b.dat + b.tra });
      if (luc === 'sau') kiemLive(b, p, k); else { assert.equal(b.tra, b.dat); assert.equal(b.congBang.trangThai, 'hoan'); assert.equal(b.congBang.camKet, k.camKet); assert.equal(b.congBang.hat, undefined); }
    }
  }
  // 3. Mo lai roi van choi binh thuong: van moi nhan cuoc, tra chip, mo hat
  o.luc = 'van Casino Live sau khi mo lai'; await s.giet(); s = await mo(dir, { KDL_DAT: '1200' }); await noi(s, ds);
  const k = await (await ngoi(ds[0], 'sicbo')).van(); for (const p of ds) { const x = await cuocLive(p, 'sicbo', k, { tai: 100 }); assert.equal(x.status, 200, x.json.error); }
  for (let i = 0; i < 300 && !doc(dir, q => q('SELECT 1 FROM lv_van WHERE van = ?', k.van).length); i++) await cho(20);
  for (const p of ds) kiemLive(await bienLai(p, 'sicbo', k.van), p, k);
  doc(dir, q => soat(q, 'cuoi bai')); await s.giet();
});

bai('vong chung Tai Xiu, Bau Cua, Dua Thu, Lo To: chet dung luc chot van thi tra du hoac hoan du mot lan; gui lai lenh cu khong tru them', async (t, dir, o) => {
  const to = i => khoaTo([[1, 12, 23, 34, 45], [2, 13, 24, 35, 46], [3, 14, 25, 36, 47 + i]]), CUOC = { taixiu: i => ({ [i ? 'xiu' : 'tai']: 500 }), baucua: i => i ? { bau: 100, cua: 200 } : { ga: 300 }, duathu: i => i ? { bao: 100, ngua: 50, bo: 10 } : { soi: 400 }, loto: i => ({ [to(i)]: 700 }) };
  let s = await mo(dir, { KDL_DAT: '1200' }); const ds = await taoNguoi(s, 2); await noi(s, ds); for (const p of ds) { p.so = []; assert.equal((await p.gui('live/nap', { so: 20000 })).status, 200); }
  for (const [ban, cua] of Object.entries(CUOC)) for (const luc of ['truoc', 'sau']) {
    o.luc = `${ban}: giet ngay ${luc} COMMIT chot van`; const truoc = ds.map(p => vi(dir, p.id)), k = await (await ngoi(ds[0], ban)).van(); for (const p of ds) p.so = [];
    const l = await Promise.all(ds.map((p, i) => cuocLive(p, ban, k, cua(i)))); assert.ok(l.every(x => x?.status === 200), JSON.stringify(l.map(x => x?.json)));
    for (const p of ds) assert.equal((await p.goi('POST', 'live/dat', p.so[0].than)).json.lap, true, 'gui trung');
    await s.gai(luc); await tuChet(s); doc(dir, q => { soat(q, `${o.luc}, luc chet`); assert.equal(q('SELECT 1 FROM lv_van WHERE van = ? AND ban = ?', k.van, ban).length, luc === 'sau' ? 1 : 0); }, true);
    s = await mo(dir, { KDL_DAT: '1200' }); await noi(s, ds); doc(dir, q => soat(q, `${o.luc}, mo lai`));
    for (const [i, p] of ds.entries()) {
      assert.equal((await p.goi('POST', 'live/dat', p.so[0].than)).json.lap, true, 'gui lai sau khi mo lai');
      const b = await bienLai(p, ban, k.van), v = vi(dir, p.id), dat = Object.values(cua(i)).reduce((a, c) => a + c); assert.equal(b.dat, dat); assert.deepEqual(v, { chip: truoc[i].chip, live: truoc[i].live - dat + b.tra });
      if (luc === 'sau') kiemLive(b, p, k); else { assert.equal(b.tra, dat); assert.equal(b.congBang.trangThai, 'hoan'); }
    }
  }
  await s.giet();
});

bai('nang cap tu ban chua co bang gh_tra, con cuoc Live bi ngat: chet o buoc nao thi phan da tra van tinh dung mot lan', async (t, dir, o) => {
  let s = await mo(dir); const [p] = await taoNguoi(s, 1); await noi(s, [p]); assert.equal((await p.gui('live/nap', { so: 20000 })).status, 200);
  for (const chet of [{ KDL_HOAN: 'truoc' }, { KDL_HOAN: 'sau' }, { KDL_LAY: 1 }, { KDL_LAY: 2 }]) {
    o.luc = `nang cap, ${JSON.stringify(chet)}`; const truoc = vi(dir, p.id);
    for (let i = 0; i < 3; i++) assert.equal((await p.choi('taixiu', { cua: 'tai', muc: 100 })).status, 200); const v = vi(dir, p.id).chip;
    const k = await (await ngoi(p, 'sicbo')).van(); assert.equal((await cuocLive(p, 'sicbo', k, { tai: 300 })).status, 200); await s.giet();
    const db = new DatabaseSync(path.join(dir, 'omegavi.db')); db.exec('DROP TABLE gh_tra'); db.close();
    await tuChet(moCon(dir, chet)); doc(dir, q => soat(q, `${o.luc}, luc chet`), true);
    s = await mo(dir); await noi(s, [p]); assert.deepEqual(vi(dir, p.id), { chip: v, live: truoc.live });
    doc(dir, q => { assert.equal(q("SELECT 1 FROM sqlite_master WHERE name = 'gh_tra'").length, 1); soat(q, `${o.luc}, mo lai`); });
  }
  await s.giet();
});

describe('giet ngang roi mo lai', { concurrency: 2 }, () => BAI_THU.forEach(f => f()));
