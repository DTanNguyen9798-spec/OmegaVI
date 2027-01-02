// Phong cuoc (chi DEV): chia phong, may chu tu choi cuoc ngoai phong o duong choi don va ban chung, LIVE khong co
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, blank } = require('../server.js'), { taoDev } = require('../dev.js'), L = require('../dev/phongcuoc-luat.js'), { TRANG, G, MAYCHU } = require('../tep-live.js');
const MK = 'mat-khau-thu-1';

const BAI = ['tienlen', 'samloc', 'demla', 'phom', 'lieng', 'maubinh', 'baicao', 'poker', 'texas', 'xidach'];
const CA = ['luoi', 'mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc', 'khongchien', 'thietgiap', 'bosslon', 'xathan']; // tro ban: phong theo muc dan

test('mọi trò đều có bàn/sảnh chọn với hình riêng; mỗi mức bài là một bàn, trò khác bốn phòng không vượt trần, trò bắn chia theo mức đạn', () => {
  const ids = require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname, '../config.js'), 'utf8').match(/const GAMES = \[[\s\S]*?\n\];/)[0] + ';GAMES.filter(g => !g.chiDev).map(g => g.id)');
  assert.deepEqual(ids.filter(id => !L.TRO.includes(id)), []);
  assert.deepEqual([...L.CA].sort(), [...CA].sort());
  assert.deepEqual(L.TRO.filter(id => !['texas', 'longhoni', 'khongchien', 'thietgiap', 'bosslon', 'xathan'].includes(id) && !ids.includes(id)), []);
  assert.equal(new Set(L.TRO).size, L.TRO.length);
  const SANH = { tienlen: [{ muc: [10, 50, 100, 500] }], demla: [{ muc: [10, 50, 100, 500] }] };
  assert.deepEqual(L.phong('tienlen', { SANH }).map(p => [p.it, p.toi, p.can]), [[10, 10, 10], [50, 50, 50], [100, 100, 100], [500, 500, 500]]);
  assert.deepEqual(L.phong('demla', { SANH, chung: true }).map(p => p.can), [260, 1300, 2600, 13000]);
  assert.deepEqual(L.phong('poker', { SANH, rieng: [200, 1000] }).map(p => p.muc), [[200], [1000]]);
  const x = L.phong('xocdia', { SANH, ban: [10, 1e5] });
  assert.deepEqual(x.map(p => [p.it, p.toi]), [[10, 100], [100, 1000], [1000, 10000], [10000, 1e5]]);
  assert.equal(L.hop(x[1], { muc: 100 }), true); assert.equal(L.hop(x[1], { muc: 99 }), false);
  assert.equal(L.hop(x[1], { cua: { a: 500, b: 500 } }), true); assert.equal(L.hop(x[1], { cua: { a: 500, b: 600 } }), false); assert.equal(L.hop(x[1], { cua: { a: 500 } }, 600), false);
  assert.equal(L.hop(x[1], { muc: 5e6, cua: {} }), false); assert.equal(L.hop(x[1], { muc: 5e6, cua: { a: 500 } }), false);
  // moi tro mot bo hinh dai dien rieng (bai dung chung bon nguoi chia; Me Luoi Day ba cua); tran la CUOC_MAX cua tro choi rieng
  const SANH2 = { ...SANH, luoi: [{ muc: [100, 200, 300, 500] }, { muc: [1000, 2000, 3000, 5000] }] }, daDung = new Map();
  for (const tro of L.TRO) {
    const T = L.nhom(tro).ban; assert.equal(T.length, tro === 'luoi' ? 3 : 4, tro);
    for (const [av] of T) {
      assert.ok(fs.statSync(path.join(__dirname, `../assets/generated/chuga/ban/${av}.webp`)).size > 4e4, av);
      if (!av.startsWith('bai-') && av !== 'quay-4') { assert.equal(daDung.get(av) ?? tro, tro, `${av} dung cho hai tro`); daDung.set(av, tro); }
    }
    if (tro === 'bosslon') { const p = L.phong(tro, { SANH: SANH2 }); assert.deepEqual(p.map(q => q.muc), [[50, 100, 300, 400, 500], [1000, 2000, 3000, 4000, 5000]]); }
    else if (L.CA.includes(tro)) { const p = L.phong(tro, { SANH: SANH2 }); assert.deepEqual(p.map(q => q.muc), [[100, 200, 300, 500], [1000, 2000, 3000, 5000]], tro + ': moi sanh mot phong'); assert.deepEqual(p.map(q => q.av), T.slice(0, 2).map(x => x[0]), tro); }
    else if (!BAI.includes(tro)) { const p = L.phong(tro, { SANH }); assert.ok(p.length === 4 && p[0].it === 10 && p.at(-1).toi === 1e7, tro); assert.deepEqual(p.map(q => q.av), T.map(x => x[0]), tro); }
  }
  // chip phai co de vao ban nhieu nguoi: dung so cua bo noi
  for (const [tro, f] of [['tienlen'], ['samloc'], ['demla'], ['phom'], ['lieng', 'phong-lieng'], ['texas']]) { const n = require(`../dev/${f ?? 'phong-' + tro}.js`); assert.equal((n.toiThieu ?? n.coc)(100), 100 * (L.HE_CHUNG[tro] ?? 1), tro); }
});

test('máy chủ: chọn bàn, phòng rồi thì cược ngoài mức bị từ chối; trò chưa chọn không giới hạn', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-')), app = taoDev({ dir, limits: { register: 1000, login: 1000 } });
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
  let ck = '';
  const goi = async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b) }), s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { st: r.status, j: await r.json().catch(() => null) }; };
  const uid = (await goi('POST', 'register', { name: 'nguoi_choi', pass: MK, w: blank() })).j.user.id;
  app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify({ ...blank(), chip: 20000 }), uid);
  const chip = () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(uid).w).chip, ver = () => app.q('SELECT ver FROM players WHERE id = ?').get(uid).ver;
  let so = 0; const choi = (tro, cuoc, ma = `van-thu-${++so}-000000000`) => goi('POST', 'choi', { uid, ver: ver(), ma, tro, cuoc });

  assert.equal((await goi('POST', 'phongcuoc', { tro: 'khong-co', phong: 'tapsu' })).st, 400);
  for (const muc of [10, 5000]) { const r = await choi('taixiu', { cua: 'tai', muc }); assert.equal(r.st, 200, JSON.stringify(r.j)); }

  const truoc = await choi('poker', { muc: 500 }, 'van-truoc-ban-00000000'); assert.equal(truoc.st, 200, JSON.stringify(truoc.j)); // chua chon ban
  assert.equal((await goi('POST', 'phongcuoc', { tro: 'poker', phong: 'm100000' })).st, 400, 'thiếu số dư');
  assert.equal((await goi('POST', 'phongcuoc', { tro: 'poker', phong: 'm100' })).st, 200);
  const c = chip();
  for (const muc of [50, 500]) { const r = await choi('poker', { muc }); assert.equal(r.st, 400, String(muc)); assert.match(r.j.error, /Bàn 100 chỉ nhận/); }
  assert.equal(chip(), c, 'bị từ chối thì không trừ');
  assert.equal((await choi('poker', { muc: 100 })).st, 200);
  assert.equal((await choi('poker', { muc: 500 }, 'van-truoc-ban-00000000')).st, 200, 'gửi lặp ván đã nhận vẫn trả lại kết quả cũ');
  // Xoc Dia ban chung
  assert.equal((await goi('POST', 'phongcuoc', { tro: 'xocdia', phong: 'tapsu' })).st, 200);
  const r = await goi('POST', 'live/dat', { uid, ban: 'xocdia', van: 1, ma: 'lenh-ngoai-phong-0001', cua: { chan: 2000 } }); assert.equal(r.st, 400); assert.match(r.j.error, /Phòng Đôi Quân/);
  // vai tro moi nhom: chon phong thu hai (100 den 1.000) thi muc ngoai phong bi tu choi va khong tru chip
  for (const [tro, cuoc] of [['taixiu', muc => ({ cua: 'tai', muc })], ['caothap', muc => ({ viec: 'mo', muc })], ['denlong', muc => ({ muc })], ['vongquay', muc => ({ muc })], ['thabi', muc => ({ lv: 'em', muc })], ['roulette', n => ({ cua: { red: n } })]]) {
    const p = (await goi('POST', 'phongcuoc', { tro, phong: 'thuong' })).j.phong; assert.deepEqual([p.it, p.toi], [100, 1000], tro);
    const truocChip = chip();
    for (const n of [50, 2000]) { const r = await choi(tro, cuoc(n)); assert.equal(r.st, 400, `${tro} ${n}`); assert.match(r.j.error, /chỉ nhận cược từ 100 đến 1\.000/, tro); }
    assert.equal(chip(), truocChip, tro);
  }
  assert.equal((await goi('POST', 'phongcuoc', { tro: 'hainhip', phong: 'thuong' })).st, 200);
  const them = await choi('hainhip', { viec: 'them', muc: 5000, cua: 'tai' }); assert.equal(them.st, 400); assert.match(them.j.error, /chỉ nhận cược/);
  // tro ban: da chon sanh thi moi vien dan phai dung muc cua sanh, tro chua chon khong gioi han
  for (const tro of CA) {
    const id = tro === 'luoi' ? 'c1' : tro === 'bosslon' ? 'caothu' : 'thuong', muc = tro === 'luoi' || tro === 'bosslon' ? [1000, 2000, 3000, 4000, 5000] : [50, 100, 300, 400, 500]; // tro ban: phong = sanh, 5 muc
    const p = (await goi('POST', 'phongcuoc', { tro, phong: id })).j.phong; assert.deepEqual(p.muc, muc, tro);
    const truocChip = chip();
    const ra = await choi(tro, { viec: 'ban', dan: [[muc[0], 1, 0], [muc[0] === 50 ? 1000 : 100, 2, 0]] }); assert.equal(ra.st, 400, tro); assert.match(ra.j.error, /chỉ nhận/, tro); assert.equal(chip(), truocChip, tro);
    assert.doesNotMatch((await choi(tro, { viec: 'ban', dan: [[muc[1], 1, 0]] })).j?.error ?? '', /chỉ nhận/, tro);
  }
  // Phong chon o sanh cho tro choi rieng khong chan sang ban Casino Live cung ten
  const live = await goi('POST', 'live/dat', { uid, ban: 'roulette', van: 1, ma: 'lenh-casino-live-0001', cua: { red: 5000 } }); assert.doesNotMatch(live.j?.error ?? '', /chỉ nhận cược/);
  // Tran san co giu nguyen: Xoc Dia theo muc ban, tro choi rieng theo CUOC_MAX
  assert.equal((await goi('GET', 'phongcuoc?tro=xocdia')).j.phong.at(-1).toi, 1e5);
  assert.equal((await goi('GET', 'phongcuoc?tro=roulette')).j.phong.at(-1).toi, 1e7);
  assert.equal((await fetch(`${g}/dev/chuga/ban/linh-ho.webp`)).headers.get('content-type'), 'image/webp');
  // phong choi chung nhieu nguoi: so nguoi that, muc ban khac thi tu choi
  const ban = async () => (await goi('GET', 'phongcuoc?tro=tienlen')).j.phong.map(p => [p.id, p.nguoi, p.ban]);
  assert.deepEqual(await ban(), [['m10', 0, 0], ['m50', 0, 0], ['m100', 0, 0], ['m500', 0, 0]]);
  assert.equal((await goi('POST', 'phongcuoc', { tro: 'tienlen', phong: 'm10' })).st, 200);
  const v = await goi('POST', 'phong/vao', { uid, tro: 'tienlen', muc: 500 }); assert.equal(v.st, 400); assert.match(v.j.error, /Bàn 10 chỉ nhận/);
  assert.equal((await goi('POST', 'phong/vao', { uid, tro: 'tienlen', muc: 10 })).st, 200);
  assert.deepEqual((await ban())[0], ['m10', 1, 1]);
});

test('Sông Nước Miền Tây (DEV): bốn loài vẽ lại đủ khung bơi 48, trúng đòn 24, hạ 30, dải ở cadev và chia hết theo lưới', () => {
  const g = require('./load.js').load('g/luoi.js'), co = f => { const b = fs.readFileSync(path.join(__dirname, '../assets/generated/cadev/lop', f)), k = b.toString('latin1', 12, 16); return k === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
  for (const id of ['caloc', 'ran', 'trau', 'casau']) for (const [duoi, n] of [['', 48], ['h', 24], ['z', 30]]) {
    const m = JSON.parse(g.run(`JSON.stringify(LU_ANH['${id}${duoi}'])`)), [w, h] = co(`${id}${duoi}.webp`);
    assert.equal(m[0], n, id + duoi); assert.equal(w % m[1] + h % Math.ceil(n / m[1]), 0, id + duoi);
  }
});

test('LIVE không có phòng cược', async t => {
  assert.ok(![...TRANG, ...G, ...MAYCHU].some(f => /phongcuoc/.test(f)));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-live-')), app = create({ dir });
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
  for (const p of ['dev/phongcuoc-web.js', 'dev/phongcuoc-luat.js', 'api/phongcuoc?tro=taixiu', 'dev/chuga/ban/linh-ho.webp']) assert.equal((await fetch(`${g}/${p}`)).status, 404, p);
  assert.doesNotMatch(await (await fetch(g)).text(), /phongcuoc/);
});

let chromium;
for (const m of ['playwright', '/opt/node-tools/node_modules/playwright']) try { ({ chromium } = require(m)); break; } catch {}

test('hình đại diện bàn: 36 khung khác nhau thật; bấm bàn thì diễn rồi vào, chạm lần nữa bỏ qua; ván dở vào lại đúng bàn', { skip: !chromium && 'không có Playwright', timeout: 180000 }, async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-web-')), app = taoDev({ dir });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
  let b; t.after(async () => { await b?.close(); app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(), loi = [];
  await c.addInitScript(() => localStorage.setItem('omegavi_tuoi', 'du')); p.on('pageerror', e => loi.push(e.message));
  await p.goto(g); await p.waitForFunction(() => window.phongCuoc);
  const av = [...new Set(L.TRO.flatMap(t => L.nhom(t).ban.map(x => x[0])))];
  const khung = await p.evaluate(async av => {
    const ra = {};
    for (const a of av) {
      const i = new Image(); i.src = `dev/chuga/ban/${a}.webp`; await i.decode();
      const Y = a.startsWith('thabi-') ? 36 : 22, o = i.width / 6, cv = new OffscreenCanvas(48, 48), x = cv.getContext('2d', { willReadFrequently: true });
      const k = Array.from({ length: Y + 14 }, (_, n) => { x.clearRect(0, 0, 48, 48); x.drawImage(i, n % 6 * o, Math.floor(n / 6) * o, o, o, 0, 0, 48, 48); return x.getImageData(0, 0, 48, 48).data; });
      const lech = (u, v) => u.reduce((s, q, j) => s + Math.abs(q - v[j]), 0) / u.length;
      ra[a] = { vuong: i.height === o * Math.ceil((Y + 14) / 6), yen: Math.min(...Array.from({ length: Y }, (_, n) => lech(k[n], k[(n + 1) % Y]))), dien: Math.min(...Array.from({ length: 13 }, (_, n) => lech(k[Y + n], k[Y + 1 + n]))) };
    }
    return ra;
  }, av);
  for (const a of av) assert.ok(khung[a].vuong && khung[a].yen > .25 && khung[a].dien > .25, `${a} ${JSON.stringify(khung[a])}`);
  const mo = () => p.evaluate(() => { w.chip = 1e6; play('denlong'); });
  await mo(); await p.waitForSelector('#pcHop[open] [data-p=thuong]');
  await p.click('#pcHop [data-p=thuong]');
  await p.waitForFunction(() => +document.querySelector('#pcHop [data-p=thuong] .pc-av')?.dataset.k >= 22);
  await p.click('#pcTen'); // cham lan nua: bo qua doan dien
  await p.waitForFunction(() => !document.getElementById('pcHop').open, null, { timeout: 1500 });
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#body [data-stake]:not([data-tu])')].map(e => +e.dataset.stake)), [100, 200, 500, 1000]);
  // van do: tai lai trang van vao dung ban, khong hoi lai
  await p.evaluate(() => { document.getElementById('dlg').close(); w.chip = 1e6; w.live.leothap = null; play('leothap'); });
  await p.waitForSelector('#pcHop[open] [data-p=thuong]'); await p.click('#pcHop [data-p=thuong]'); await p.waitForFunction(() => !document.getElementById('pcHop').open);
  await p.click('#ltGo'); await p.waitForFunction(() => w.live.leothap && !w.live.leothap.done);
  await p.reload(); await p.waitForFunction(() => window.phongCuoc && w.live.leothap);
  await p.evaluate(() => play('leothap'));
  assert.equal(await p.evaluate(() => document.getElementById('pcHop').open), false);
  assert.equal(await p.evaluate(() => document.getElementById('pcNut').dataset.p), 'thuong');
  // tu sanh chinh bam o tro ban: hien man chon sanh, nut ve sanh chinh bam duoc, chon xong muc dan bi khoa
  const bamDuoc = sel => p.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t === e || e.contains(t); }, sel);
  for (const [w_, h_] of [[390, 844], [1366, 768]]) {
    await p.setViewportSize({ width: w_, height: h_ });
    for (const [tro, nut, chon, muc] of [['luoi', '#body .cg-ve', '#body [data-cua="1"]', [1000, 2000, 3000, 4000, 5000]], ['khongchien', '#pcHop .pc-ve', '#pcHop [data-p=thuong]', [50, 100, 300, 400, 500]]]) {
      await p.goto(g); await p.waitForFunction(() => window.phongCuoc);
      await p.click(`#lobby [data-game="${tro}"]`); await p.waitForSelector(nut);
      await p.waitForTimeout(700); assert.ok(await bamDuoc(nut), `${tro} ${w_} nut ve`);
      await p.click(nut); await p.waitForFunction(() => !document.getElementById('pcHop').open && !document.querySelector('#body .cg-sanh:not([hidden])') || !document.getElementById('dlg').open || document.getElementById('dlg').className === 'sk');
      await p.click(`#lobby [data-game="${tro}"]`); await p.waitForSelector(chon); await p.click(chon);
      await p.waitForFunction(() => !document.getElementById('pcHop').open && !document.querySelector('#body .cg-sanh'));
      assert.deepEqual(await p.evaluate(t => window.mucSanh(t).flatMap(s => s.muc), tro), muc, tro);
    }
  }
  // duong bo qua cho test khac
  await p.evaluate(() => { document.getElementById('dlg').close(); localStorage.setItem('omegavi_bophong', '1'); play('denlong'); });
  assert.equal(await p.evaluate(() => document.getElementById('pcHop').open), false);
  assert.deepEqual(loi, []);
});
