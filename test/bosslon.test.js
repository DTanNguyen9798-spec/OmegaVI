// Boss Lon (dev/bosslon.js, dev/bosslon-may-chu.js): chi DEV; ti le tra 95,5% nhu Me Luoi Day; may chu tu choi lenh sai; khong lot vao goi LIVE
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js');
const BM = require('../dev/bosslon-may-chu.js'), { BOSS_LU_RTP, BOSS_LOAI, bossRtp, bossXacSuat } = require('../dev/boss-lon.js');
const { CA_TRO, CA_THEM, hopLuat: L } = require('../choi.js'), R = path.join(__dirname, '..');

async function mo(t, tao) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bl-')), app = tao({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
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

// Chay dev/bosslon.js voi cac bien toan cuc gia (khong co trinh duyet), lay bang BOSS_BANG va luLoai da ghi de
function taiClient() {
  const win = {}, dl = { PLAY: {}, GAMES: [{ id: 'luoi' }], ART: {}, TILE: { caThem() {} }, LU_SANH: [], luVg: 'luoi' };
  const goc = (id = 'luoi') => ({ id, m: 1 });
  const src = fs.readFileSync(path.join(R, 'dev/bosslon.js'), 'utf8');
  new Function('window', 'PLAY', 'GAMES', 'ART', 'TILE', 'LU_SANH', 'luLoai', 'luChet', 'luVg', src)(win, dl.PLAY, dl.GAMES, dl.ART, dl.TILE, dl.LU_SANH, goc, f => f.m, 'luoi');
  return { win, dl };
}

test('DEV có trò Boss Lớn và hình; máy chủ LIVE và gói LIVE không có', async t => {
  const dev = (await mo(t, taoDev)).goi, live = (await mo(t, create)).goi;
  const trang = (await dev('')).chu;
  assert.match(trang, /dev\/bosslon\.js/); assert.match(trang, /dev\/bosslon\.css/); assert.doesNotMatch((await live('')).chu, /bosslon|Boss Lớn/);
  for (const f of Object.keys(BM.TEP)) {
    const u = f.slice(1); assert.equal((await dev(u)).st, 200, u); assert.equal((await live(u)).st, 404, u);
    // Tep trong thu muc boss/ chi co o DEV; tep dung chung voi tro khac (rongbien/, xathan/, chuga/) da co san o LIVE qua tro do, nen chi kiem tra cai thu muc boss/
    if (BM.TEP[f].startsWith('assets/generated/boss/')) assert.equal((await live(BM.TEP[f])).st, 404, BM.TEP[f]);
  }
  assert.doesNotMatch((await live('config.js')).chu, /bosslon|Boss Lớn/);
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'bl-goi-')), ra = path.join(tam, 'goi'); t.after(() => fs.rmSync(tam, { recursive: true, force: true })); dongGoi(ra);
  for (const f of fs.readdirSync(ra, { recursive: true })) {
    assert.doesNotMatch(f, /bosslon|boss-lon|boss/, f);
    if (/\.(js|css|html)$/.test(f)) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), new RegExp(`bosslon|Boss Lớn|boss-lon|${BOSS_LOAI.map(q => q.id).join('|')}`), f);
  }
});

test('bảng loài trên client y hệt dev/boss-lon.js; hệ số, trọng số, RTP 95,5%', () => {
  const { win } = taiClient(), bang = win.BOSSLON.BOSS_BANG;
  assert.equal(bang.length, BOSS_LOAI.length);
  const chot = f => ({ id: f.id, m: f.m, wt: f.wt, max: f.max, len: f.len, hinh: f.hinh, luoi: f.luoi, o: f.o, nen: f.nen, hu: f.hu, luoiHu: f.luoiHu });
  assert.deepEqual(bang.map(chot), BOSS_LOAI.map(chot));
  for (const f of BOSS_LOAI) assert.ok(Math.abs(bossRtp(f.m) - 0.955) < 1e-12, f.id);
  assert.equal(BOSS_LU_RTP, 955);
  assert.deepEqual(BOSS_LOAI.map(f => f.m), [200, 300, 400, 450, 500, 550, 600, 650, 700, 800, 850, 900, 1000, 1000, 1200, 1300, 1500, 1600, 2000, 3000]); // thưởng cao hơn loài cao nhất của Mẻ Lưới (150), tăng dần
  for (const f of BOSS_LOAI) assert.ok(bossXacSuat(f.m) < bossXacSuat(150), f.id);
});

test('bảng boss đúng hình: lưới chia hết kích thước tệp; mọi tệp trong bảng có trong assets', () => {
  const co = n => { const b = fs.readFileSync(path.join(R, n.startsWith('assets/') ? n : `assets/generated/boss/${n}`)); return b.toString('ascii', 12, 16) === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]; };
  for (const f of BOSS_LOAI) {
    const [w, h] = co(`assets/generated/${f.nguon}`), [cot, hang] = f.luoi;
    assert.equal(w % cot, 0, f.nguon); assert.equal(h % hang, 0, f.nguon);
    assert.deepEqual([w / cot, h / hang], f.o, f.nguon); // o do dung kich thuoc tep chia luoi
    if (f.hu) { const [hw, hh] = co(f.hu), [hc, hr] = f.luoiHu; assert.equal(hw % hc, 0, f.hu); assert.equal(hh % hr, 0, f.hu); assert.deepEqual([hw / hc, hh / hr], f.o, f.hu); }
  }
  assert.deepEqual(co('phuong-hoang-khung-hinh.webp').map((v, i) => v / [4, 2][i]), [336, 378]);
  assert.deepEqual(co('xe-tang-sheet.webp').map((v, i) => v / [4, 2][i]), [336, 378]);
  assert.deepEqual(co('tau-xanh-01.webp').map((v, i) => v / [2, 4][i]), [576, 216]); // tau: luoi 2x4, nen trang (khu khi ve)
  // Tep trong thu muc boss deu duoc tro DEV nap; ten boss khong trung ten loai cu cua Me Luoi Day
  for (const f of fs.readdirSync(path.join(R, 'assets/generated/boss')).filter(n => n.endsWith('.webp'))) assert.ok(Object.values(BM.TEP).includes(`assets/generated/boss/${f}`), f);
  const cu = fs.readFileSync(path.join(R, 'g/luoi.js'), 'utf8');
  for (const f of BOSS_LOAI) assert.doesNotMatch(cu, new RegExp(`'${f.id}'`), f.id);
});

test('máy chủ: bảng boss thay vùng Boss Lớn, vùng khác và Mẻ Lưới Đầy giữ nguyên', async t => {
  await mo(t, taoDev);
  assert.ok(CA_THEM.has('bosslon')); assert.ok(!CA_TRO.includes('bosslon'));
  const luoi = JSON.stringify(L('luLoai("luoi").map(f => [f.id, f.m, f.wt, f.max])'));
  const boss = JSON.parse(L('JSON.stringify(luLoai("bosslon").map(f => [f.id, f.m, f.wt, f.max]))'));
  assert.deepEqual(boss, BOSS_LOAI.map(f => [f.id, f.m, f.wt, f.max]));
  assert.equal(L('JSON.stringify(luLoai("luoi").map(f => [f.id, f.m, f.wt, f.max]))'), luoi);
  // Ti le bat: tung loai LU_RTP/(1000*he so) nhu luRoll; mot phat trung neu r(1000*m) < LU_RTP
  for (const f of BOSS_LOAI) {
    assert.equal(L(`(() => { luVg = "bosslon"; try { return luRoll(${f.m}, () => 954); } finally { luVg = "luoi"; } })()`), true, f.id);
    assert.equal(L(`(() => { luVg = "bosslon"; try { return luRoll(${f.m}, () => 955); } finally { luVg = "luoi"; } })()`), false, f.id);
  }
  assert.equal(require('../soi.js').LUAT.bosslon[0], 3000);
});

test('máy chủ rút: trừ đúng tiền phát trúng, trả đúng hệ số, từ chối lệnh sai', async t => {
  const { goi, app } = await mo(t, taoDev), q = app.q;
  assert.equal((await goi('api/dev/seed', { n: 1 })).st, 200);
  const pid = (await goi('api/dev/trang')).json.ds[0].id;
  assert.equal((await goi('api/dev/login', { pid })).st, 200);
  let st = (await goi('api/state')).json, ver = st.ver, so = 0;
  q('INSERT OR REPLACE INTO nr_dk(pid, can, da) VALUES(?, 1000000000, 0)').run(pid);
  const ti = JSON.parse(L('(() => { luVg = "bosslon"; try { return JSON.stringify(luLoai().map(luChet)); } finally { luVg = "luoi"; } })()'));
  const he = Object.fromEntries(BOSS_LOAI.map(f => [f.id, f.m]));
  const choi = async cuoc => { const r = await goi('api/choi', { uid: st.user.id, ver, ma: `bosslon-test-${String(++so).padStart(8, '0')}`, tro: 'bosslon', cuoc }); if (r.st === 200) ver = r.json.ver; return r; };
  // Moi vien phai kem ma boss dang o phong san: dung mot boss that cua phong Sanh Thuong
  const phong = app.boss.phong('thuong'); phong.nhip(); const boss = phong.chup().con[0];
  const dan = Array.from({ length: 30 }, () => [100, boss.id, 0]);
  const r = await choi({ viec: 'ban', ti, hu: null, dan, con: dan.map(() => boss.cid) });
  assert.equal(r.st, 200, r.chu);
  for (const [j, win] of r.json.kq.trung) assert.equal(win, 100 * he[dan[j][1]]);
  assert.equal(r.json.dat, 3000);
  const tra = r.json.kq.trung.reduce((s, x) => s + x[1], 0);
  assert.equal(r.json.tra, tra);
  const chip = st.w.chip - 3000 + tra;
  // Lenh sai: ti khac, loai la, muc dan khong co trong bang, phao khong duoc
  assert.equal((await choi({ viec: 'ban', ti: ti.map(x => x * 2), hu: null, dan: [[100, 'bossphuong', 0]] })).st, 400);
  assert.equal((await choi({ viec: 'ban', ti, hu: null, dan: [[100, 'phuong', 0]] })).st, 400);
  assert.equal((await choi({ viec: 'ban', ti, hu: null, dan: [[100, 'com', 0]] })).st, 400);
  assert.equal((await choi({ viec: 'ban', ti, hu: null, dan: [[7, 'bossphuong', 0]] })).st, 400);
  const keo = await choi({ viec: 'keo' });
  assert.equal(keo.st, 200, keo.chu); assert.equal(keo.json.kq.tong, 3000); assert.equal(keo.json.kq.thu, tra);
  st = (await goi('api/state')).json;
  assert.equal(st.w.chip, chip); assert.deepEqual(st.w.log[0], ['bosslon', tra - 3000]);
});

test('tiến trình chỉ nạp máy chủ LIVE không có trò bosslon', () => {
  const ra = require('node:child_process').execFileSync(process.execPath, ['-e', "require('./server.js'); const c = require('./choi.js'); process.stdout.write([c.CA_TRO.includes('bosslon'), c.CA_THEM.size, c.hopLuat('typeof LU_VUNG.bosslon')].join())"], { cwd: R, encoding: 'utf8' });
  assert.equal(ra, 'false,0,undefined');
});

test('quản trị mở được trò; tài khoản máy và bảng khuyến mãi (GAMES) không thấy trò này', async t => {
  const { goi, app } = await mo(t, taoDev), MK = 'mat-khau-quan-tri-2';
  assert.ok(!require('../server.js').GAMES.some(g => g.id === 'bosslon'));
  await require('../server.js').setAdmin(app, 'sep', MK);
  assert.equal((await goi('api/admin/login', { name: 'sep', pass: MK })).st, 200);
  const r = await goi('api/admin/game', { id: 'bosslon', off: true });
  assert.equal(r.st, 200, r.chu); assert.ok((await goi('api/state')).json.cfg.off.includes('bosslon'));
});

// Bang boss ve theo window.tile(): khuyen mai (vd. 90) thi ti le hien tren bang va tung boss phai theo, khong ghim 95,5
function veBang(muc) {
  const dom = {}, $ = id => dom[id] ||= { style: {}, textContent: '', innerHTML: '', className: '', disabled: false, hidden: false, classList: { add() { }, remove() { } }, addEventListener() { }, getContext() { return null; } };
  const dl = { PLAY: {}, GAMES: [{ id: 'luoi' }], ART: {}, TILE: { caThem() { } }, LU_SANH: [], luVg: 'luoi' };
  const win = { tile: () => muc }, src = fs.readFileSync(path.join(R, 'dev/bosslon.js'), 'utf8');
  new Function('window', 'PLAY', 'GAMES', 'ART', 'TILE', 'LU_SANH', 'luLoai', 'luChet', 'luVg', '$', src)(win, dl.PLAY, dl.GAMES, dl.ART, dl.TILE, dl.LU_SANH, id => ({ id, m: 1 }), f => f.m, 'luoi', $);
  try { dl.PLAY.bosslon(); } catch { } // canvas khong co trong may thu: chi can phan HTML da ghi vao #body
  return dom.body.innerHTML;
}

test('bảng boss theo tile(): mức chung 95,5 và khuyến mãi 90 đều hiện đúng ở dòng nhắc và từng boss', () => {
  const vi = (x, n = 3) => x.toLocaleString('vi-VN', { maximumFractionDigits: n });
  const chung = veBang(955), km = veBang(900);
  assert.match(chung, /viên được bốc thăm là 95,5%, đó không phải tỉ lệ thực tế/); assert.match(chung, /thực tế thấp hơn 95,5%/); assert.doesNotMatch(chung, /bốc thăm là 90%/);
  assert.match(km, /viên được bốc thăm là 90%, đó không phải tỉ lệ thực tế/); assert.match(km, /thực tế thấp hơn 90%/); assert.doesNotMatch(km, /95,5%/);
  for (const f of BOSS_LOAI) {
    // Cong thuc nhu may chu: luChet = tile * 1000 / he so, hien theo luChet / 1e4
    assert.ok(km.includes(`mỗi phát ${vi(900 * 1000 / f.m / 1e4)}%`), `${f.id} khuyến mãi`);
    assert.ok(chung.includes(`mỗi phát ${vi(955 * 1000 / f.m / 1e4)}%`), `${f.id} chung`);
  }
});
