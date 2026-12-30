// Phong cuoc (chi DEV): chia phong, may chu tu choi cuoc ngoai phong o duong choi don va ban chung, LIVE khong co
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, blank } = require('../server.js'), { taoDev } = require('../dev.js'), L = require('../dev/phongcuoc-luat.js'), { TRANG, G, MAYCHU } = require('../tep-live.js');
const MK = 'mat-khau-thu-1';

const BAI = ['tienlen', 'samloc', 'demla', 'phom', 'lieng', 'maubinh', 'baicao', 'poker', 'texas', 'xidach'];
const BO = ['taixiu', 'baucua', 'caothap', 'sicbo', 'roulette', 'baccarat', 'longho', 'keno', 'pokerdoi', 'denlong', 'trungthu', 'vongquay', 'loto', 'duathu', 'thabi', 'hainhip', 'thuyen', 'leothap', 'caothe', 'khobau', 'dieu', 'thantai', 'khongoc', 'ruong', 'vuontrai', 'caoboi', 'movang', 'rongbien', 'xuongkeo'];

test('chỉ trò bài và Xóc Đĩa có màn chọn; mỗi mức bài là một bàn, Xóc Đĩa bốn phòng', () => {
  assert.deepEqual([...L.TRO].sort(), [...BAI, 'xocdia'].sort());
  const SANH = { tienlen: [{ muc: [10, 50, 100, 500] }], demla: [{ muc: [10, 50, 100, 500] }] };
  assert.deepEqual(L.phong('tienlen', { SANH }).map(p => [p.it, p.toi, p.can]), [[10, 10, 10], [50, 50, 50], [100, 100, 100], [500, 500, 500]]);
  assert.deepEqual(L.phong('demla', { SANH, chung: true }).map(p => p.can), [260, 1300, 2600, 13000]);
  assert.deepEqual(L.phong('poker', { SANH, rieng: [200, 1000] }).map(p => p.muc), [[200], [1000]]);
  const x = L.phong('xocdia', { SANH, ban: [10, 1e5] });
  assert.deepEqual(x.map(p => [p.it, p.toi]), [[10, 100], [100, 1000], [1000, 10000], [10000, 1e5]]);
  assert.equal(L.hop(x[1], { muc: 100 }), true); assert.equal(L.hop(x[1], { muc: 99 }), false);
  assert.equal(L.hop(x[1], { cua: { a: 500, b: 500 } }), true); assert.equal(L.hop(x[1], { cua: { a: 500, b: 600 } }), false); assert.equal(L.hop(x[1], { cua: { a: 500 } }, 600), false);
  // chip phai co de vao ban nhieu nguoi: dung so cua bo noi
  for (const [tro, f] of [['tienlen'], ['samloc'], ['demla'], ['phom'], ['lieng', 'phong-lieng'], ['texas']]) { const n = require(`../dev/${f ?? 'phong-' + tro}.js`); assert.equal((n.toiThieu ?? n.coc)(100), 100 * (L.HE_CHUNG[tro] ?? 1), tro); }
});

test('máy chủ: chọn bàn, phòng rồi thì cược ngoài mức bị từ chối; trò khác không giới hạn', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-')), app = taoDev({ dir, limits: { register: 1000, login: 1000 } });
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
  let ck = '';
  const goi = async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b) }), s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { st: r.status, j: await r.json().catch(() => null) }; };
  const uid = (await goi('POST', 'register', { name: 'nguoi_choi', pass: MK, w: blank() })).j.user.id;
  app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify({ ...blank(), chip: 20000 }), uid);
  const chip = () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(uid).w).chip, ver = () => app.q('SELECT ver FROM players WHERE id = ?').get(uid).ver;
  let so = 0; const choi = (tro, cuoc, ma = `van-thu-${++so}-000000000`) => goi('POST', 'choi', { uid, ver: ver(), ma, tro, cuoc });

  for (const tro of BO) for (const p of ['tapsu', 'm100']) assert.equal((await goi('POST', 'phongcuoc', { tro, phong: p })).st, 400, tro);
  assert.equal((await goi('GET', 'phongcuoc?tro=longho')).st, 400);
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
  const r = await goi('POST', 'live/dat', { uid, ban: 'xocdia', van: 1, ma: 'lenh-ngoai-phong-0001', cua: { chan: 2000 } }); assert.equal(r.st, 400); assert.match(r.j.error, /Phòng Xích Phượng/);
  // phong choi chung nhieu nguoi: so nguoi that, muc ban khac thi tu choi
  const ban = async () => (await goi('GET', 'phongcuoc?tro=tienlen')).j.phong.map(p => [p.id, p.nguoi, p.ban]);
  assert.deepEqual(await ban(), [['m10', 0, 0], ['m50', 0, 0], ['m100', 0, 0], ['m500', 0, 0]]);
  assert.equal((await goi('POST', 'phongcuoc', { tro: 'tienlen', phong: 'm10' })).st, 200);
  const v = await goi('POST', 'phong/vao', { uid, tro: 'tienlen', muc: 500 }); assert.equal(v.st, 400); assert.match(v.j.error, /Bàn 10 chỉ nhận/);
  assert.equal((await goi('POST', 'phong/vao', { uid, tro: 'tienlen', muc: 10 })).st, 200);
  assert.deepEqual((await ban())[0], ['m10', 1, 1]);
});

test('LIVE không có phòng cược', async t => {
  assert.ok(![...TRANG, ...G, ...MAYCHU].some(f => /phongcuoc/.test(f)));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-live-')), app = create({ dir });
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
  for (const p of ['dev/phongcuoc-web.js', 'dev/phongcuoc-luat.js', 'api/phongcuoc?tro=taixiu']) assert.equal((await fetch(`${g}/${p}`)).status, 404, p);
  assert.doesNotMatch(await (await fetch(g)).text(), /phongcuoc/);
});
