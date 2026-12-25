// Chuyen LIVE giua "trinh duyet khai vi" va "may chu giu chip" (chuyenvi.js): tong chip khong doi, so cai sach, chet giua chung mo lai khong hoan hai lan
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http'), crypto = require('node:crypto'), { DatabaseSync } = require('node:sqlite');
const SV = require('../server.js'), SL = require('../saoluu.js'), CV = require('../chuyenvi.js');
const ghiNghi = ({ q }, pid, ds) => { for (const x of ds) q("INSERT INTO nghi_van VALUES(?, ?, 'thu', 1, 0, 0, ?, ?)").run(pid, x.ma, x.nd, x.chip); };
const chuyen = (dir, bat, them) => CV.chuyen({ dir, bat, create: SV.create, openDb: SV.openDb, Err: SV.Err, ghiNghi, saoLuu: SL.saoLuu, ...them });

// Tien trinh con: chuyen roi tu giet (SIGKILL) dung cho. giua: ngay sau dong trang thai, truoc COMMIT; truoc, sau: sat hai ben COMMIT cua giao dich chuyen
if (process.env.CV_CHET) {
  const { exec, prepare } = DatabaseSync.prototype, E = process.env, chet = () => { process.kill(process.pid, 'SIGKILL'); for (;;); }; let toi = false;
  DatabaseSync.prototype.prepare = function (s) { const x = prepare.call(this, s); if (/^INSERT INTO giu_chip/.test(s)) { toi = true; if (E.CV_CHET === 'giua') { x.setReadBigInts(true); x.run(+(E.CV_BAT === '1'), 1); chet(); } } return x; };
  DatabaseSync.prototype.exec = function (s) { if (s !== 'COMMIT' || !toi) return exec.call(this, s); if (E.CV_CHET === 'truoc') chet(); exec.call(this, s); chet(); };
  chuyen(E.CV_DIR, E.CV_BAT === '1').then(() => process.exit(5), e => { console.error(e); process.exit(6); });
  return;
}

const test = require('node:test'), assert = require('node:assert'), { spawnSync } = require('node:child_process');
const { NHIEU, CA_TRO, hopLuat: L, theoCa } = require('../choi.js'), J = x => JSON.parse(JSON.stringify(x)), khoa = () => crypto.randomUUID();
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-')); t.after(() => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })); return d; };
async function mo(t, dir, giuChip) {
  const app = SV.create({ dir, giuChip, limits: { register: 1e5 }, live: { nhip: { dat: 60000 } } }), nghe = []; await new Promise(r => app.server.listen(0, '127.0.0.1', r)); let dong = false;
  const tat = async () => { if (!dong) { dong = true; nghe.forEach(x => x.destroy()); await app.close(); } }; t.after(tat);
  const goc = `http://127.0.0.1:${app.server.address().port}`, hang = id => app.q('SELECT * FROM players WHERE id = ?').get(id);
  const goi = async (ck, m, p, b) => { const r = await fetch(`${goc}/api/${p}`, { method: m, headers: { cookie: ck, origin: goc, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b) }); return { st: r.status, j: await r.json(), ck: r.headers.getSetCookie()[0]?.split(';')[0] }; };
  const ngoi = (ck, ban) => new Promise(ok => { const r = http.get(`${goc}/api/live/nghe?ban=${ban}`, { headers: { cookie: ck }, agent: false }, s => { s.resume(); s.on('error', () => {}); ok(); }); r.on('error', () => {}); nghe.push(r); });
  return { app, tat, goi, ngoi, hang, w: id => JSON.parse(hang(id).w), xin: (p, d, b, m = 'POST') => goi(p.ck, m, d, { uid: p.id, ver: hang(p.id).ver, ...b }) };
}
const caDo = x => ({ done: false, bet: 0, back: 0, shots: 0, air: 0, airN: 0, got: {}, ...x });
// So cai khop vi, khong dong nao khong ro nguon; so du cua bao cao can
function sach(app, coSo = true) {
  if (coSo) { const r = app.soCai.doiChieu(); assert.deepEqual([r.lech, r.dut, r.khongRo], [[], [], []]); }
  assert.deepEqual(app.q('SELECT * FROM so_du WHERE chip <> so_chip - cho - live OR diem <> so_diem').all(), []); assert.deepEqual(app.casino.kiem(), []);
}
const MO = { thuyen: { lv: 'em' }, leothap: { lv: 'de' }, khobau: { n: 1 }, hainhip: { cua: 'tai' } };
// Mo mot van do o MOI tro nhieu buoc, moi tro mot nguoi
async function moHet(m, ds) {
  const ra = {};
  for (const [i, tro] of Object.keys(NHIEU).entries()) {
    const p = ds[i]; let r; for (let k = 0; k < 60; k++) { r = await m.xin(p, 'choi', { ma: khoa(), tro, cuoc: { viec: 'mo', muc: 100, ...(tro === 'dieu' && { auto: 0 }), ...MO[tro] } }); assert.equal(r.st, 200, `${tro} ${JSON.stringify(r.j)}`); if (!r.j.kq.live.done) break; }
    assert.ok(!r.j.kq.live.done, tro + ' mở mãi đều xong ngay'); ra[tro] = { p, live: r.j.kq.live };
  }
  return ra;
}
const ban = (m, p, tro, n) => m.xin(p, 'choi', { ma: khoa(), tro, cuoc: { viec: 'ban', ...J(theoCa(tro, {}, () => ({ ti: L('luLoai().map(luChet)'), hu: L(`TILE.hu.${tro} ?? null`) }))), dan: Array.from({ length: n }, () => [100, L(`luVg = '${tro}'; luLoai()[0].id`), 0]) } });
const cuocLive = async (m, p, so) => { assert.equal((await m.xin(p, 'live/nap', { so: 2 * so })).st, 200); await m.ngoi(p.ck, 'longho'); const b = m.app.casino.ban.longho; for (let i = 0; i < 200 && b.pha !== 'dat'; i++) await new Promise(r => setTimeout(r, 10)); const r = await m.xin(p, 'live/dat', { ban: 'longho', van: b.van, ma: 'lenh-' + khoa().slice(0, 8), cua: { d: so } }); assert.equal(r.st, 200, JSON.stringify(r.j)); };

test('tắt → bật → tắt → bật với mọi loại ván dở: chip khớp từng người, sổ sạch, tab cũ gặp 409 kèm ví thật', async t => {
  const dir = tam(t), n = Object.keys(NHIEU).length + 4, ds = []; let m = await mo(t, dir, false);
  for (let i = 0; i < n; i++) { const r = await m.goi('', 'POST', 'register', { name: 'nguoi_' + i, pass: 'mat-khau-thu-1', w: { ...SV.blank(), chip: 100000 + i, free: 7 } }); assert.equal(r.st, 200, JSON.stringify(r.j)); ds.push({ id: r.j.user.id, ck: r.ck }); }
  const [a, b, c, d] = ds.slice(-4), chip = () => ds.map(p => m.w(p.id).chip), lv = p => m.app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(p.id)?.chip ?? 0, bang = () => m.app.q("SELECT name FROM sqlite_master WHERE name IN ('giu_chip', 'choi_do', 'choi_van', 'so_cai', 'cb_cam')").all().map(x => x.name).sort();
  assert.deepEqual(bang(), []);
  // TAT: van do o trinh duyet: tro thuong, nhieu cua, ban ca co dan bay, ban ca me thang; Casino Live dang cuoc
  const luuTat = async () => {
    const luu = async (p, chip, live) => { const w = m.w(p.id); assert.equal((await m.goi(p.ck, 'PUT', 'save', { uid: p.id, ver: m.hang(p.id).ver, w: { ...w, chip: w.chip + chip, live: { ...w.live, ...live } } })).st, 200); };
    await luu(a, -350, { xidach: { bet: 200, me: [], b: [], d: [] }, sicbo: { bets: [{ n: 100 }, { n: 50 }] }, taixiu: { done: true } });
    await luu(b, -2000 + 200, { luoi: caDo({ bet: 2000, back: 200, shots: 20, air: 300, airN: 3, got: { com: 1 } }) }); await luu(c, -1000 + 5000, { vucsau: caDo({ bet: 1000, back: 5000, shots: 10, got: { buom: 1 } }) });
    await cuocLive(m, d, 500);
  };
  await luuTat(); let cu = chip(), ver = ds.map(p => m.hang(p.id).ver); const wCu = m.w(a.id); await m.tat();
  // BAT
  const r1 = await chuyen(dir, true); assert.deepEqual([r1.van, r1.chip, r1.ket], [4, 350 + 300, 0]); assert.ok(fs.existsSync(r1.tep)); assert.match(path.basename(r1.tep), /^omegavi-/);
  assert.throws(() => SV.create({ dir }), /MAY_CHU_GIU_CHIP đang tắt/); assert.throws(() => SV.create({ dir, giuChip: false }), /máy chủ giữ chip/);
  m = await mo(t, dir, true); sach(m.app); assert.deepEqual(bang(), ['cb_cam', 'choi_do', 'choi_van', 'giu_chip', 'so_cai']);
  const cong = (l, o) => l.map((x, i) => x + (o.get(ds[i]) ?? 0)); assert.deepEqual(chip(), cong(cu, new Map([[a, 350], [b, 300]]))); assert.equal(lv(d), 1000, 'cược Casino Live được trả về ví ở bàn');
  assert.deepEqual(m.w(a.id).live, { taixiu: { done: true } }); assert.deepEqual(m.w(b.id).so.luoi, [1700, 200, 1]); ds.forEach((p, i) => assert.ok(m.hang(p.id).ver > ver[i]));
  const x = await m.goi(a.ck, 'PUT', 'save', { uid: a.id, ver: ver[ds.indexOf(a)], w: { ...wCu, chip: 9e9 } }); assert.equal(x.st, 409); assert.equal(x.j.w.chip, m.w(a.id).chip); assert.ok(x.j.khoaVi); assert.match(x.j.ban, /^\w{16}$/);
  // BAT, van do o may chu: moi tro nhieu buoc, ban ca, the cao chua cao, Casino Live
  cu = chip(); const do1 = await moHet(m, ds); await ban(m, b, 'luoi', 10); await ban(m, c, 'vucsau', 3); assert.equal((await m.xin(a, 'choi', { ma: khoa(), tro: 'caothe', cuoc: { muc: 100 } })).st, 200); await cuocLive(m, d, 500); sach(m.app);
  const giua = chip(), giuo = Object.fromEntries(m.app.q('SELECT pid, cho FROM so_du').all().map(s => [s.pid, s.cho])), me = m.w(b.id).live.luoi, lvd = lv(d); await m.tat();
  // TAT
  await assert.rejects(async () => SV.create({ dir, giuChip: false }), /máy chủ giữ chip/);
  const r2 = await chuyen(dir, false); assert.equal(r2.van, Object.keys(do1).length + 2); const dat = Object.values(do1).map(({ p }) => giuo[p.id]); assert.ok(dat.every(z => z >= 100)); assert.equal(r2.chip, dat.reduce((x, y) => x + y)); // Dem La giu coc nhieu hon muc dat
  m = await mo(t, dir, false); sach(m.app, false); assert.equal(m.app.soCai, undefined);
  const tra = new Map(Object.values(do1).map(({ p }) => [p, giuo[p.id]])); assert.deepEqual(chip(), cong(giua, tra));
  assert.equal(lv(d), lvd + 500); assert.equal(m.app.q('SELECT COUNT(*) n FROM choi_do').get().n, 0); assert.deepEqual(m.w(b.id).so.luoi, [1700 + me.bet, 200 + me.back, 2]);
  for (const p of ds) assert.ok(!Object.values(m.w(p.id).live).some(g => g.may || !g.done)); assert.equal(m.w(a.id).live.caothe.mo, false, 'thẻ đã trả chip rồi, vẫn cào xem được');
  // Tab con mo tu luc bat chi gui cai dat: thieu chip thi khong duoc lam vi ve 0
  const v = m.w(a.id).chip, y = await m.goi(a.ck, 'PUT', 'save', { uid: a.id, ver: m.hang(a.id).ver, w: { sound: false, live: {} } }); assert.equal(y.st, 409); assert.equal(y.j.w.chip, v); assert.equal(y.j.khoaVi, undefined); assert.equal(m.w(a.id).chip, v);
  // TAT lan hai: vi do trinh duyet khai doi tuy y, roi BAT lai
  await luuTat(); cu = chip(); await m.tat(); await chuyen(dir, true); m = await mo(t, dir, true); sach(m.app); assert.deepEqual(chip(), cong(cu, new Map([[a, 350], [b, 300]])));
  const so = p => m.app.soCai.cua(p.id, 500).filter(z => z.lydo === 'luc_tat' && z.dv === 'chip').map(z => z.so); assert.deepEqual([so(a), so(c), so(ds[0])], [[-350], [4000], []]);
  await moHet(m, ds); sach(m.app); await m.tat(); m = await mo(t, dir, true); sach(m.app); assert.equal(m.app.q('SELECT COUNT(*) n FROM choi_do WHERE json_extract(g, \'$.van\') IS NOT NULL').get().n, Object.keys(NHIEU).length, 'mở lại cùng chế độ thì ván dở còn nguyên');
  // Bao cao phat chip khong coi phan luc tat la chip phat ra
  const PS = require('../phat-so.js'); PS.noiSoCai(m.app.db); m.app.q("UPDATE so_cai_moc SET day = '2000-01-01'").run(); const ng = PS.docPhat(m.app.q).ngay.map(z => z.nguon); assert.ok(ng.includes('dau')); assert.ok(!ng.includes('luc_tat'));
  assert.equal(m.app.kiemNhatKy().hong, null); assert.deepEqual(m.app.q("SELECT action FROM audit WHERE action LIKE '%giữ chip' ORDER BY id").all().map(z => z.action), ['Bật máy chủ giữ chip', 'Tắt máy chủ giữ chip', 'Bật máy chủ giữ chip']);
});

test('tắt khi ván đã chốt mà ví chưa chứa nổi: trả đúng kết quả đã chốt; ví vẫn không chứa nổi thì đóng ván, báo quản trị', async t => {
  const dir = tam(t), MAX = Number.MAX_SAFE_INTEGER; let m = await mo(t, dir, false); const ds = [];
  for (const i of [0, 1]) { const r = await m.goi('', 'POST', 'register', { name: 'treo_' + i, pass: 'mat-khau-thu-1', w: { ...SV.blank(), chip: 1e6 } }); ds.push({ id: r.j.user.id, ck: r.ck }); }
  await m.tat(); await chuyen(dir, true); m = await mo(t, dir, true);
  const datVi = (p, n) => m.app.tx(() => { const w = m.w(p.id); m.app.lyDo(p.id, 'chip', n - w.chip, 'thu'); m.app.qt.nguon(p.id, 'quantri', 'chip', n - w.chip); m.app.q("UPDATE players SET w = json_set(w, '$.chip', ?), ver = ver + 1 WHERE id = ?").run(n, p.id); });
  const treo = async p => { for (;;) { datVi(p, 1e6); let r = await m.xin(p, 'choi', { ma: khoa(), tro: 'hainhip', cuoc: { viec: 'mo', muc: 100, cua: 'tai' } }); const v = r.j.kq.live; datVi(p, MAX - 5); r = await m.xin(p, 'choi', { ma: khoa(), tro: 'hainhip', cuoc: { viec: 'them', cua: 'tai', muc: 500, van: v.van, buoc: v.buoc } }); if (r.st === 400) return JSON.parse(m.app.q('SELECT g FROM choi_do WHERE pid = ?').get(p.id).g).treo; } };
  const x = await treo(ds[0]); await treo(ds[1]); assert.ok(x.back > x.them); datVi(ds[0], 5000);
  await m.tat(); const r = await chuyen(dir, false); assert.deepEqual([r.van, r.chip, r.ket], [2, 0, 1]); m = await mo(t, dir, false);
  assert.equal(m.w(ds[0].id).chip, 5000 + x.back + x.hu - x.them); assert.equal(m.w(ds[1].id).chip, MAX - 5); assert.match(m.app.q("SELECT nd FROM nghi_van WHERE pid = ? AND ma = 'van_ket'").get(ds[1].id).nd, /hainhip đặt 100 chip/);
  assert.deepEqual(m.app.q('SELECT pid FROM so_du WHERE chip <> so_chip - cho - live').all().map(z => z.pid), [ds[1].id]);
});

test('bị giết (SIGKILL) giữa lúc chuyển: dữ liệu còn nguyên chế độ cũ hoặc đã xong hẳn, chạy lại không hoàn hai lần', async t => {
  for (const bat of [true, false]) for (const cho of ['giua', 'truoc', 'sau']) await t.test(`${bat ? 'bật' : 'tắt'}, ${cho}`, async t => {
    const dir = tam(t); let m = await mo(t, dir, false); const r = await m.goi('', 'POST', 'register', { name: 'nguoi_chet', pass: 'mat-khau-thu-1', w: { ...SV.blank(), chip: 5000 } }), p = { id: r.j.user.id, ck: r.ck };
    if (bat) { const w = m.w(p.id); assert.equal((await m.goi(p.ck, 'PUT', 'save', { uid: p.id, ver: r.j.ver, w: { ...w, chip: 4700, live: { xidach: { bet: 200 }, luoi: caDo({ bet: 100, air: 100, airN: 1 }) } } })).st, 200); await m.tat(); }
    else { await m.tat(); await chuyen(dir, true); m = await mo(t, dir, true); let k; do k = await m.xin(p, 'choi', { ma: khoa(), tro: 'leothap', cuoc: { viec: 'mo', muc: 300, lv: 'de' } }); while (k.st !== 200 || k.j.kq.live.done); assert.equal(m.w(p.id).chip, 4700); await m.tat(); }
    const { NODE_TEST_CONTEXT: _, ...env } = process.env, k = spawnSync(process.execPath, ['--no-warnings', __filename], { env: { ...env, CV_CHET: cho, CV_DIR: dir, CV_BAT: bat ? '1' : '0' }, encoding: 'utf8' }); assert.equal(k.signal, 'SIGKILL', k.stderr);
    const xong = cho === 'sau', db = new DatabaseSync(path.join(dir, 'omegavi.db')), w = JSON.parse(db.prepare('SELECT w FROM players').get().w), co = db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'giu_chip'").get() && db.prepare('SELECT bat FROM giu_chip').get().bat; db.close();
    assert.equal(!!co, xong === bat); assert.equal(w.chip, xong ? 5000 : 4700);
    if (!xong) { assert.throws(() => SV.create({ dir, giuChip: bat }), /MAY_CHU_GIU_CHIP/); await chuyen(dir, bat); }
    m = await mo(t, dir, bat); assert.equal(m.w(p.id).chip, 5000); sach(m.app, bat); await m.tat(); m = await mo(t, dir, bat); assert.equal(m.w(p.id).chip, 5000); sach(m.app, bat);
  });
});

test('không sao lưu được, hay máy chủ cũ còn chạy thì không chuyển gì; ván có số quá lớn không chặn được cả trang', async t => {
  const dir = tam(t); let m = await mo(t, dir, false); const r = await m.goi('', 'POST', 'register', { name: 'nguoi_giu', pass: 'mat-khau-thu-1', w: { ...SV.blank(), chip: 800, live: { xidach: { bet: Number.MAX_SAFE_INTEGER }, leothap: { bet: 200 } } } }), id = r.j.user.id;
  await assert.rejects(chuyen(dir, true), /chương trình khác đang mở dữ liệu/); await m.tat();
  const doc = () => { const db = new DatabaseSync(path.join(dir, 'omegavi.db')); try { return JSON.stringify([db.prepare('SELECT id, w, ver FROM players').all(), db.prepare('SELECT name FROM sqlite_master ORDER BY name').all()]); } finally { db.close(); } }, cu = doc();
  await assert.rejects(chuyen(dir, true, { saoLuu: () => { throw new Error('Ổ đĩa sắp đầy'); } }), /Ổ đĩa sắp đầy/); assert.equal(doc(), cu);
  fs.rmSync(path.join(dir, 'sao-luu'), { recursive: true, force: true }); fs.writeFileSync(path.join(dir, 'sao-luu'), 'x'); await assert.rejects(chuyen(dir, true)); assert.equal(doc(), cu); fs.rmSync(path.join(dir, 'sao-luu'));
  assert.deepEqual(await chuyen(dir, true).then(x => [x.van, x.chip, x.ket]), [2, 200, 1]); m = await mo(t, dir, true); assert.equal(m.w(id).chip, 1000); assert.deepEqual(m.w(id).live, {}); assert.match(m.app.q("SELECT nd FROM nghi_van WHERE ma = 'van_ket'").get().nd, /xidach/);
});

test('máy chủ thứ hai khác cờ mở đúng lúc đang chuyển: mọi lệnh đụng ví của nó bị 503, ví không đổi, quản trị được báo', async t => {
  for (const bat of [true, false]) await t.test(bat ? 'bật' : 'tắt', async t => {
    const dir = tam(t); let m = await mo(t, dir, false); const r = await m.goi('', 'POST', 'register', { name: 'nguoi_hai', pass: 'mat-khau-thu-1', w: { ...SV.blank(), chip: 5000 } }), p = { id: r.j.user.id, ck: r.ck }; await m.tat();
    if (!bat) { await chuyen(dir, true); const d = new DatabaseSync(path.join(dir, 'omegavi.db')); assert.equal(d.prepare("SELECT COUNT(*) n FROM canh_bao WHERE khoa LIKE '%|che_do'").get().n, 0, 'chính lần chuyển không tự báo động'); d.close(); }
    let cu; await chuyen(dir, bat, { saoLuu: x => { const k = SL.saoLuu(x); cu = mo(t, dir, !bat); return k; } }); cu = await cu; m = await mo(t, dir, bat);
    const truoc = m.hang(p.id), st = (await cu.goi(p.ck, 'GET', 'state')).j; assert.equal(st.w.chip, 5000);
    for (const [k, d, b] of [['PUT', 'save', { w: { ...st.w, chip: 9e12 } }], ['PUT', 'save', { w: { sound: false } }], ['POST', 'live/nap', { so: 1000 }], ['POST', 'claim', { id: 'chao' }], ['POST', 'checkin', {}], ...(bat ? [] : [['POST', 'quay', {}], ['POST', 'choi', { ma: khoa(), tro: 'taixiu', cuoc: { cua: 'tai', muc: 100 } }]])]) assert.equal((await cu.xin(p, d, b, k)).st, 503, d);
    assert.equal((await cu.goi('', 'POST', 'register', { name: 'nguoi_moi', pass: 'mat-khau-thu-1' })).st, 503); assert.deepEqual(m.hang(p.id), truoc); assert.equal(m.app.q('SELECT COUNT(*) n FROM players').get().n, 1);
    assert.match(m.app.q("SELECT nd FROM canh_bao WHERE khoa LIKE '%|che_do'").get()?.nd ?? '', /máy chủ khác/);
    assert.equal((await m.xin(p, 'claim', { id: 'chao' })).st, 200, 'máy đúng cờ vẫn chạy'); sach(m.app, bat);
  });
});
test('dữ liệu bật rồi tắt trọn một vòng trong lúc máy cũ còn mở: máy cũ vẫn bị từ chối dù cùng cờ', async t => {
  const dir = tam(t); let m = await mo(t, dir, false); const r = await m.goi('', 'POST', 'register', { name: 'nguoi_vong', pass: 'mat-khau-thu-1', w: { ...SV.blank(), chip: 5000 } }), p = { id: r.j.user.id, ck: r.ck }; await m.tat();
  await chuyen(dir, true); await chuyen(dir, false); m = await mo(t, dir, false); assert.equal((await m.xin(p, 'checkin', {})).st, 200);
  const s = new DatabaseSync(path.join(dir, 'omegavi.db')); s.exec('UPDATE giu_chip SET luc = luc + 1'); s.close(); assert.equal((await m.xin(p, 'claim', { id: 'chao' })).st, 503);
});
test('xóa tài khoản khi còn ván dở ở máy chủ: bỏ luôn ván, tắt cờ không hoàn chip vào tài khoản đã xóa', async t => {
  const dir = tam(t); let m = await mo(t, dir, false); const ds = [];
  for (const ten of ['nguoi_xoa', 'nguoi_xoa_cu', 'nguoi_khoa']) { const r = await m.goi('', 'POST', 'register', { name: ten, pass: 'mat-khau-thu-1', w: { ...SV.blank(), chip: 1e6 } }); ds.push({ id: r.j.user.id, ck: r.ck }); }
  await m.tat(); await chuyen(dir, true); m = await mo(t, dir, true); const con = p => m.app.q('SELECT (SELECT COUNT(*) FROM choi_do WHERE pid = ?1) + (SELECT COUNT(*) FROM cb_cam WHERE pid = ?1) n').get(p.id).n;
  for (const p of ds) { let r; do r = await m.xin(p, 'choi', { ma: khoa(), tro: 'leothap', cuoc: { viec: 'mo', muc: 5000, lv: 'de' } }); while (r.j.kq.live.done); await m.goi(p.ck, 'GET', 'congbang/camket?tro=taixiu'); assert.ok(con(p) >= 2); }
  const cu = m.app.q('SELECT * FROM choi_do WHERE pid = ?').get(ds[1].id); for (const p of ds.slice(0, 2)) { assert.equal((await m.goi(p.ck, 'POST', 'xoataikhoan', { uid: p.id, pass: 'mat-khau-thu-1' })).st, 200); assert.equal(con(p), 0); }
  m.app.q('INSERT INTO choi_do VALUES(?, ?, ?, ?)').run(...Object.values(cu)); m.app.q('UPDATE players SET locked = 1 WHERE id = ?').run(ds[2].id); // dong sot lai do ban truoc khong don; nguoi bi khoa thi van duoc hoan
  sach(m.app); await m.tat(); const r = await chuyen(dir, false); assert.deepEqual([r.van, r.chip], [1, 5000]); m = await mo(t, dir, false); assert.deepEqual(ds.map(p => m.w(p.id).chip).slice(0, 2), [0, 0]); assert.ok(m.w(ds[2].id).chip > 0); sach(m.app, false);
});
