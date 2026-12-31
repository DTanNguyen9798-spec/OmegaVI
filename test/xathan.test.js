// Xa Than (ban phuong hoang, dev/xathan.js): chi DEV; dung dung bang he so va ti le bat cua Me Luoi Day; may chu rut va tra chip
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js'), { TEP } = require('../dev/xathan-may-chu.js');
const { CA_TRO, CA_THEM, hopLuat: L } = require('../choi.js'), R = path.join(__dirname, '..');

async function mo(t, tao) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xt-')), app = tao({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  let cookie = '';
  const goi = async (p, body, method = body ? 'POST' : 'GET') => {
    const r = await fetch(`${goc}/${p}`, { method, body: body && JSON.stringify(body), headers: { ...(body && { 'content-type': 'application/json', origin: goc }), cookie } });
    cookie = r.headers.get('set-cookie')?.split(';')[0] || cookie;
    const chu = await r.text(); let json; try { json = JSON.parse(chu); } catch { }
    return { st: r.status, chu, json };
  };
  return { goi, app };
}

test('DEV nạp mã và hình Xạ Thần; máy chủ LIVE và gói LIVE không có', async t => {
  const dev = (await mo(t, taoDev)).goi, live = (await mo(t, create)).goi;
  const trang = (await dev('')).chu;
  assert.match(trang, /dev\/xathan\.js/); assert.match(trang, /dev\/xathan\.css/); assert.doesNotMatch((await live('')).chu, /xathan/);
  for (const f of Object.keys(TEP)) { const u = f.slice(1); assert.equal((await dev(u)).st, 200, u); assert.equal((await live(u)).st, 404, u); assert.equal((await live(TEP[f])).st, 404, TEP[f]); }
  assert.doesNotMatch((await live('config.js')).chu, /xathan|Xạ Thần/);
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'xt-goi-')), ra = path.join(tam, 'goi'); t.after(() => fs.rmSync(tam, { recursive: true, force: true })); dongGoi(ra);
  for (const f of fs.readdirSync(ra, { recursive: true })) { assert.doesNotMatch(f, /xathan/); if (/\.(js|css|html)$/.test(f)) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /xathan|Xạ Thần/, f); }
});

test('bảng hệ số và tỉ lệ bắt y hệt Mẻ Lưới Đầy, không tự đặt xác suất', async t => {
  await mo(t, taoDev);
  assert.ok(CA_THEM.has('xathan')); assert.ok(!CA_TRO.includes('xathan'));
  const bang = id => JSON.parse(L(`(() => { luVg = '${id}'; try { return JSON.stringify([luLoai().map(f => [f.id, f.m, f.max, f.wt]), luLoai().map(luChet), luSanhDs().flatMap(s => s.muc)]); } finally { luVg = 'luoi'; } })()`));
  // 12 cho dau nhu Me Luoi Day; sau do la boss phuong hoang (test/luoi-boss.test.js)
  const xa = bang('xathan'), luoi = bang('luoi');
  assert.deepEqual(xa[0].slice(0, 12), luoi[0]); assert.deepEqual(xa[1].slice(0, 12), luoi[1]); assert.deepEqual(xa[2], luoi[2]);
  assert.equal(xa[0].length, 13); assert.deepEqual(xa[0][12], ['ldphuong', 300, 1, 2]);
  // Moi cho cua bang deu co mot muc tieu tren san, va khong thua cho nao
  const ma = fs.readFileSync(path.join(R, 'dev/xathan.js'), 'utf8');
  for (const [id] of bang('xathan')[0]) assert.match(ma, new RegExp(`\\b${id}: V\\(`), id);
});

test('máy chủ rút: trừ đúng tiền tên trúng, trả đúng hệ số, thu thưởng ghi lịch sử', async t => {
  const { goi } = await mo(t, taoDev);
  assert.equal((await goi('api/dev/seed', { n: 1 })).st, 200);
  const pid = (await goi('api/dev/trang')).json.ds[0].id;
  assert.equal((await goi('api/dev/login', { pid })).st, 200);
  let st = (await goi('api/state')).json;
  const ti = JSON.parse(L(`(() => { luVg = 'xathan'; try { return JSON.stringify(luLoai().map(luChet)); } finally { luVg = 'luoi'; } })()`)), he = { com: 2, rong: 150 };
  let chip = st.w.chip, ver = st.ver, so = 0;
  const choi = async cuoc => { const r = await goi('api/choi', { uid: st.user.id, ver, ma: `xathan-test-${String(++so).padStart(8, '0')}`, tro: 'xathan', cuoc }); if (r.st === 200) ver = r.json.ver; return r; };
  let dat = 0, thu = 0;
  for (let i = 0; i < 5; i++) {
    const dan = Array.from({ length: 40 }, (_, k) => [100, k % 2 ? 'com' : 'rong', 0]);
    const r = await choi({ viec: 'ban', ti, hu: null, dan });
    assert.equal(r.st, 200, r.chu);
    for (const [j, win] of r.json.kq.trung) assert.equal(win, 100 * he[dan[j][1]]);
    const tra = r.json.kq.trung.reduce((s, x) => s + x[1], 0);
    assert.equal(r.json.dat, 4000); assert.equal(r.json.tra, tra);
    dat += 4000; thu += tra; chip += tra - 4000;
  }
  // Trinh duyet khai ti le khac hay con la thi may chu tu choi, khong tru chip
  assert.equal((await choi({ viec: 'ban', ti: ti.map(x => x * 2), hu: null, dan: [[100, 'com', 0]] })).st, 400);
  assert.equal((await choi({ viec: 'ban', ti, hu: null, dan: [[100, 'phuong', 0]] })).st, 400);
  assert.equal((await choi({ viec: 'ban', ti, hu: null, dan: [[7, 'com', 0]] })).st, 400);
  const keo = await choi({ viec: 'keo' });
  assert.equal(keo.st, 200, keo.chu); assert.equal(keo.json.kq.tong, dat); assert.equal(keo.json.kq.thu, thu);
  st = (await goi('api/state')).json;
  assert.equal(st.w.chip, chip); assert.deepEqual(st.w.log[0], ['xathan', thu - dat]);
});

test('sổ quản trị, điều kiện cược, phần rút được: Xạ Thần ghi y như Mẻ Lưới Đầy', async t => {
  const { goi, app } = await mo(t, taoDev), q = app.q, ra = {};
  assert.equal((await goi('api/dev/seed', { n: 2 })).st, 200);
  const ds = (await goi('api/dev/trang')).json.ds.map(x => x.id);
  for (const [i, tro] of ['luoi', 'xathan'].entries()) {
    const pid = ds[i]; assert.equal((await goi('api/dev/login', { pid })).st, 200);
    let st = (await goi('api/state')).json, ver = st.ver, so = 0;
    const choi = async cuoc => { const r = await goi('api/choi', { uid: st.user.id, ver, ma: `so-${tro}-${String(++so).padStart(8, '0')}`, tro, cuoc }); assert.equal(r.st, 200, r.chu); ver = r.json.ver; return r.json; };
    const du = () => q('SELECT chip, cho, live, so_chip FROM so_du WHERE pid = ?').get(pid);
    const can = () => { const x = du(); assert.equal(x.chip + x.cho + x.live, x.so_chip, `${tro}: ${JSON.stringify(x)}`); return x; };
    q('INSERT OR REPLACE INTO nr_dk(pid, can, da) VALUES(?, 1000000000, 0)').run(pid);
    const ti = JSON.parse(L(`(() => { luVg = '${tro}'; try { return JSON.stringify(luLoai().map(luChet)); } finally { luVg = 'luoi'; } })()`));
    const hu = JSON.parse(L(`JSON.stringify((h => h ? { n: h.n, x: h.x } : null)(TILE.hu['${tro}']))`));
    can();
    const ban = await choi({ viec: 'ban', ti, hu, dan: Array(30).fill([100, 'com', 0]) });
    // Me chua keo: tien dan da ban khong duoc tinh vao phan rut duoc
    const me = ban.dat - ban.tra, soChip = du().so_chip;
    q('INSERT OR REPLACE INTO nr_km_dot(pid, duoc) VALUES(?, 1000000000000)').run(pid);
    q("INSERT INTO nguon_nguoi VALUES(?, '2026-01-01', 'quantri', 'chip', 1, 0)").run(pid);
    assert.equal(q('SELECT duoc FROM nr_km_dot WHERE pid = ?').get(pid).duoc, soChip - me, tro);
    q('DELETE FROM nr_km_dot WHERE pid = ?').run(pid); q("DELETE FROM nguon_nguoi WHERE pid = ? AND day = '2026-01-01'").run(pid);
    q('UPDATE so_du SET so_chip = ? WHERE pid = ?').run(soChip, pid); // bo dong chip gia vua chen
    await choi({ viec: 'keo' }); can();
    const dong = q('SELECT dat, tra, van FROM tro_nguoi WHERE pid = ? AND tro = ?').get(pid, tro);
    assert.equal(dong?.dat, 3000, tro); assert.equal(dong.tra, ban.tra);
    assert.ok(q('SELECT 1 FROM tro_ngay WHERE tro = ?').get(tro), tro);
    ra[tro] = q('SELECT da FROM nr_dk WHERE pid = ?').get(pid).da;
  }
  assert.deepEqual(ra, { luoi: 3000, xathan: 3000 });
  assert.ok(require('../khuyennap.js').TRO.includes('xathan'));
});

test('tiến trình chỉ nạp máy chủ LIVE không có trò xathan', () => {
  const ra = require('node:child_process').execFileSync(process.execPath, ['-e', "require('./server.js'); const c = require('./choi.js'); process.stdout.write([c.CA_TRO.includes('xathan'), c.CA_THEM.size, c.hopLuat('typeof LU_VUNG.xathan')].join())"], { cwd: R, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  assert.equal(ra, 'false,0,undefined');
});

test('quản trị đóng, mở được trò; tài khoản máy và bảng khuyến mãi (duyệt GAMES) không thấy trò này', async t => {
  const { goi, app } = await mo(t, taoDev), MK = 'mat-khau-quan-tri-1';
  assert.ok(!require('../server.js').GAMES.some(g => g.id === 'xathan')); // maychoi.js khong choi duoc tro nay
  await require('../server.js').setAdmin(app, 'sep', MK);
  assert.equal((await goi('api/admin/login', { name: 'sep', pass: MK })).st, 200);
  const r = await goi('api/admin/game', { id: 'xathan', off: true });
  assert.equal(r.st, 200, r.chu); assert.ok((await goi('api/state')).json.cfg.off.includes('xathan'));
});

test('dải khung: đúng kích thước theo bảng, chim vỗ cánh đủ 30 khung trở lên, loài nào trên sân cũng có dải', () => {
  // [rong, cao] doc tu dau tep WebP (VP8X co alpha, VP8 khong alpha)
  const co = n => { const b = fs.readFileSync(path.join(R, `assets/generated/xathan/${n}.webp`)); return b.toString('ascii', 12, 16) === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]; };
  const window = {}; new Function('window', fs.readFileSync(path.join(R, 'dev/xathan-anh.js'), 'utf8'))(window);
  const dai = window.XATHAN_DAI; assert.equal(Object.keys(dai).length, 19);
  for (const [n, [cot, so, , w, h]] of Object.entries(dai)) { assert.ok(so >= 30, n); assert.deepEqual(co(n), [w * cot, h * Math.ceil(so / cot)], n); }
  assert.deepEqual(co('phuong'), [270 * 6, 372 * 6]);
  for (const n of ['rua', 'ho', 'rong', 'coc']) assert.deepEqual(co(n), [424 * 4, 424 * 4], n);
  assert.deepEqual(co('tuoc'), [424 * 4, 328 * 4]);
  assert.deepEqual([co('no'), co('dan'), co('tran')], [[960, 1920], [880, 768], [1200, 720]]);
  assert.deepEqual([co('xu'), co('chum-xu'), co('cot')], [[96 * 6, 96], [208 * 8, 208], [192 * 5, 544]]); // dot 3: xu 6 khung, chum xu 8 khung, cot sang 5 khung
  // Tep hinh nao cung duoc goi ten trong ma hoac kieu cua tro: khong bo sot tam nao
  const ma = fs.readFileSync(path.join(R, 'dev/xathan.js'), 'utf8') + fs.readFileSync(path.join(R, 'dev/xathan.css'), 'utf8');
  for (const f of fs.readdirSync(path.join(R, 'assets/generated/xathan'))) assert.ok(['\'', '/'].some(q => ma.includes(q + f.replace('.webp', '') + (q === '/' ? '.webp' : q))), f);
});
