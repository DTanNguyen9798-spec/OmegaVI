// Phong choi chung theo luot (chi DEV, dev/phong*.js): ghep ban, giau bai, chip bao toan qua roi ban, mat mang, tat may giua van, khoa, bao tri. LIVE khong co gi.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js');
const MK = 'mat-khau-thu-1', CHIP = 2e6; // tren 1 trieu de cac phep bu chip cua DEV khong chen vao
const thuong = muc => muc * 4 - Math.floor(muc * 4 * 5 / 100);

// Chia bai theo hat co dinh: khong de van toi trang (lat bai ngay) lam bai test luc duoc luc khong
const gieo = x => n => (x = (x * 48271) % 2147483647) % n;

async function mo(t, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phong-')), tao = taoDev) {
  let gio = Date.now(), dong = false;
  const app = tao({ dir, limits: { register: 1000, login: 1000, loginIp: 1000, loginName: 1000 }, phong: { tick: 0, nay: () => gio, gom: 200, cho: 2000, luot: 1000, mayIt: 100, mayNhieu: 100, mat: 3000, ket: 300, ngoi: 20000, rnd: gieo(7) } });
  const tat = async () => { if (!dong) { dong = true; app.server.closeAllConnections(); await app.close(); } };
  t.after(async () => { await tat(); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {} });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
  const khach = (ck = '') => { const f = async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }); ck = r.headers.getSetCookie().map(x => x.split(';')[0]).join('; ') || ck; return { st: r.status, j: await r.json().catch(() => ({})) }; }; return f; };
  const song = new Set(); // nguoi dang mo tro: hoi trang thai theo nhip
  function boc(c, uid, ten) {
    const x = {
      uid, ten, c,
      chip: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(uid).w).chip,
      lech: () => app.q('SELECT chip + cho + live - so_chip n FROM so_du WHERE pid = ?').get(uid).n,
      live: () => app.q('SELECT live FROM so_du WHERE pid = ?').get(uid).live,
      xem: async () => (await c('GET', 'phong/xem?tro=tienlen')).j,
      vao: (muc = 100) => { song.add(x); return c('POST', 'phong/vao', { uid, tro: 'tienlen', muc }); },
      san: () => c('POST', 'phong/san', { uid, tro: 'tienlen' }),
      roi: () => { song.delete(x); return c('POST', 'phong/roi', { uid, tro: 'tienlen' }); },
      danh: (d, la) => c('POST', 'phong/danh', { uid, tro: 'tienlen', van: d.van, buoc: d.buoc, lenh: { la } }),
    };
    return x;
  }
  const nguoi = async (ten, chip = CHIP) => {
    const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK, w: blank() }); assert.equal(r.st, 200, JSON.stringify(r.j));
    app.q('UPDATE players SET w = ?, ver = ver + 1 WHERE id = ?').run(JSON.stringify({ ...blank(), chip }), r.j.user.id);
    return boc(c, r.j.user.id, ten);
  };
  const buoc = async (ms = 100) => { gio += ms; for (const x of song) await x.xem(); app.phong.nhip(); };
  const chay = async (dk, toiDa = 1500) => { for (let i = 0; i < toiDa; i++) { if (await dk()) return; await buoc(); } assert.fail('cho qua lâu'); };
  const phong = () => [...app.phong.phong.values()];
  const chia = () => chay(() => phong().every(P => P.pha === 'choi'));
  const xong = () => chay(() => phong().every(P => P.pha !== 'choi'));
  const coc = () => app.q('SELECT COUNT(*) n FROM pb_coc').get().n;
  return { app, dir, khach, boc, nguoi, song, buoc, chay, phong, chia, xong, coc, tat, gio: ms => { gio += ms; } };
}
// Sau mot van: tong tien doi dung bang so sach, khong ai lech so, khong con coc
function kiem(m, ds, truoc, lechCu, muc = 100) {
  const P = m.phong()[0] , v = P.van;
  assert.equal(m.coc(), 0);
  for (const [i, x] of ds.entries()) {
    const k = v.ai.findIndex(a => a.pid === x.uid), tra = v.g.win === k ? thuong(muc) : 0;
    assert.equal(x.chip(), truoc[i] - muc + tra, x.ten);
    assert.equal(x.live(), 0); assert.equal(x.lech(), lechCu[i], 'so du lệch');
    assert.deepEqual({ ...m.app.q("SELECT TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM tro_nguoi WHERE pid = ? AND tro = 'tienlen'").get(x.uid) }, { dat: muc, tra, van: 1 });
  }
}

test('hai người vào cùng bàn, thấy nhau; máy biệt danh lấp chỗ; mỗi người chỉ nhận bài của mình; người thứ ba vào ván sau thay máy', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), truoc = [a.chip(), b.chip()], lech = [a.lech(), b.lech()];
  assert.equal((await a.vao()).st, 200); assert.equal((await b.vao()).st, 200);
  assert.equal(m.phong().length, 1);
  await m.chia();
  assert.equal(a.chip(), truoc[0] - 100); assert.equal(a.live(), 100); assert.equal(a.lech(), lech[0]); assert.equal(m.coc(), 2);
  const da = await a.xem(), db = await b.xem();
  assert.equal(da.phong, db.phong); assert.notEqual(da.toi, db.toi);
  assert.equal(da.ghe[db.toi].ten, 'binh_2'); assert.equal(db.ghe[da.toi].ten, 'lan_1');
  const may = da.ghe.filter(x => x.may).map(x => x.ten); assert.equal(may.length, 2); assert.equal(new Set(may).size, 2);
  assert.doesNotMatch(JSON.stringify([da, db]), /Máy/);
  const P = m.phong()[0];
  for (const [d, x] of [[da, a], [db, b]]) {
    assert.deepEqual(d.g.hand, P.van.g.hands[d.toi]); assert.equal(d.g.hands, undefined);
    const json = JSON.stringify(d);
    P.van.g.hands.forEach((h, k) => { if (k !== d.toi) assert.ok(!json.includes(JSON.stringify(h)), `${x.ten} thấy bài ghế ${k}`); });
  }
  const c = await m.nguoi('cuc_3'), cTruoc = c.chip();
  assert.equal((await c.vao()).st, 200);
  const dc = await c.xem();
  assert.equal(dc.choi, false); assert.equal(dc.g.hand, null); assert.equal(c.chip(), cTruoc, 'chưa trừ chip khi chưa được chia');
  assert.ok((await a.xem()).ghe.some(x => x.vao === 'cuc_3'));
  await m.xong(); kiem(m, [a, b], truoc, lech);
  assert.equal(c.chip(), cTruoc);
  const lat = await a.xem(); assert.equal(lat.pha, 'ket'); assert.equal(lat.g.hands.length, 4, 'xong ván thì lật bài');
  await m.chay(() => m.phong()[0].pha === 'cho');
  for (const x of [a, b, c]) assert.equal((await x.san()).st, 200);
  await m.chia();
  const d2 = await c.xem(); assert.equal(d2.choi, true); assert.equal(d2.g.hand.length, 13);
  assert.equal(d2.ghe.filter(x => x.may).length, 1, 'máy nhường ghế');
});

test('tới lượt thì đánh được, sai lượt, nước sai và màn cũ bị từ chối', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'); await a.vao(); await b.vao(); await m.chia();
  let x, d;
  await m.chay(async () => { for (const y of [a, b]) { const e = await y.xem(); if (e.pha === 'choi' && e.g.turn === e.toi) { x = y; d = e; return true; } } return m.phong()[0].pha !== 'choi'; });
  if (!x) return; // ai do toi trang hay may het bai truoc
  const kia = x === a ? b : a, dk = await kia.xem();
  assert.equal((await kia.danh(dk, [dk.g.hand[0]])).st, 400);
  assert.equal((await x.danh(d, [99])).st, 400);
  assert.equal((await x.danh(d, [dk.g.hand[0]])).st, 400, 'không đánh được lá của người khác');
  assert.equal((await x.danh({ ...d, buoc: d.buoc - 1 }, [d.g.hand[0]])).st, 200, 'màn cũ: không làm gì');
  assert.equal(m.phong()[0].van.buoc, d.buoc);
  const la = d.g.must ? [0] : d.g.table ? null : [d.g.hand[0]];
  const r = await x.danh(d, la); assert.equal(r.st, 200, JSON.stringify(r.j)); assert.ok(r.j.buoc > d.buoc);
});

test('rời bàn giữa ván và mất kết nối: lượt được đánh tự động, chip vẫn tính đúng; vào lại thì cầm lại bài', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), truoc = [a.chip(), b.chip()], lech = [a.lech(), b.lech()];
  await a.vao(); await b.vao(); await m.chia();
  const bai = m.phong()[0].van.g.hands[(await a.xem()).toi].slice();
  await a.roi(); assert.equal((await a.xem()).ngoai, true); assert.equal(m.coc(), 2, 'cọc vẫn giữ');
  assert.equal((await a.vao()).st, 200);
  const lai = await a.xem(); assert.equal(lai.choi, true); assert.ok(lai.g.hand.every(c => bai.includes(c))); assert.equal(a.chip(), truoc[0] - 100, 'vào lại không trừ thêm');
  await a.roi(); m.song.delete(b); // b mat mang
  await m.chay(() => m.coc() === 0);
  const g = m.coc(); assert.equal(g, 0);
  const tong = a.chip() + b.chip();
  assert.ok(tong === truoc[0] + truoc[1] - 200 || tong === truoc[0] + truoc[1] - 200 + thuong(100));
  for (const [i, x] of [a, b].entries()) { assert.equal(x.live(), 0); assert.equal(x.lech(), lech[i]); }
  await m.chay(() => !m.phong().length); // khong con ai thi dep ban
});

test('tắt máy chủ giữa ván: mở lại hoàn đủ cọc, một lần', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), truoc = [a.chip(), b.chip()], lech = [a.lech(), b.lech()];
  await a.vao(500); await b.vao(500); await m.chia();
  assert.equal(a.chip(), truoc[0] - 500); assert.equal(m.coc(), 2);
  await m.tat();
  for (let lan = 0; lan < 2; lan++) {
    const n = await mo(t, m.dir);
    for (const [i, x] of [a, b].entries()) { const y = n.boc(null, x.uid, x.ten); assert.equal(y.chip(), truoc[i]); assert.equal(y.live(), 0); assert.equal(y.lech(), lech[i]); }
    assert.equal(n.coc(), 0); await n.tat();
  }
});

test('khóa tài khoản giữa ván: ván vẫn xong và chip bảo toàn, ván sau không chia cho người bị khóa', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2'), truoc = [a.chip(), b.chip()], lech = [a.lech(), b.lech()];
  await a.vao(); await b.vao(); await m.chia();
  m.app.q('UPDATE players SET locked = 1 WHERE id = ?').run(b.uid); m.app.q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?").run(b.uid); m.song.delete(b);
  await m.xong(); kiem(m, [a, b], truoc, lech);
  assert.equal((await b.c('GET', 'phong/xem?tro=tienlen')).st, 401);
  const sau = b.chip();
  await m.chay(() => m.phong()[0].pha === 'cho'); await a.san(); await m.chia();
  assert.equal(b.chip(), sau); assert.ok(!m.phong()[0].van.ai.some(x => x.pid === b.uid));
});

test('bảo trì và trò đóng: ván đang chơi vẫn xong, không chia ván mới, không cho vào bàn', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), truoc = [a.chip()], lech = [a.lech()];
  await a.vao(); await m.chia();
  const goc = m.app.mayChu.baoTri; m.app.mayChu.baoTri = () => 'Đang bảo trì.';
  await m.xong(); kiem(m, [a], truoc, lech);
  await m.chay(() => m.phong()[0].pha === 'cho');
  assert.equal((await a.san()).st, 403);
  const b = await m.nguoi('binh_2'); assert.equal((await b.vao()).st, 403); assert.equal(m.coc(), 0);
  m.app.mayChu.baoTri = goc;
  assert.equal((await a.san()).st, 200);
  m.app.q("UPDATE config SET json = json_set(json, '$.off', json('[\"tienlen\"]'))").run();
  const chipA = a.chip(); for (let i = 0; i < 40; i++) await m.buoc();
  assert.equal(a.chip(), chipA); assert.equal(m.coc(), 0); assert.equal((await b.vao()).st, 403);
});

test('không đủ chip, mức lạ, chưa đăng nhập: không vào, không trừ; hết chip lúc chia thì bị mời ra', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1', 40);
  assert.equal((await a.vao(50)).st, 400); assert.equal((await a.vao(7)).st, 400);
  assert.equal((await m.khach()('POST', 'phong/vao', { tro: 'tienlen', muc: 10 })).st, 401);
  assert.equal((await a.c('POST', 'phong/vao', { uid: a.uid, tro: 'poker', muc: 10 })).st, 404);
  assert.equal((await a.vao(10)).st, 200);
  m.app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify({ ...blank(), chip: 5 }), a.uid);
  await m.chay(() => !m.phong().length);
  assert.equal(a.chip(), 5); assert.equal(m.coc(), 0); assert.match((await a.xem()).tin, /Không đủ chip/);
});

test('ngồi không bấm Ván mới thì bị mời ra, không bị trừ thêm chip', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2');
  await a.vao(); await b.vao(); await m.chia(); await m.xong(); await m.chay(() => m.phong()[0].pha === 'cho');
  const chip = b.chip(); assert.equal((await a.san()).st, 200); await m.chia();
  assert.equal(b.chip(), chip); assert.match((await b.xem()).tin, /chưa sẵn sàng/);
});

test('công cụ thử một người của quản trị không đụng tới phòng chung và không lộ bài phòng', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2');
  assert.equal((await m.khach()('POST', 'dev/next', { tro: 'tienlen', kb: 'chatheo' })).st, 200);
  await a.vao(); await b.vao(); await m.chia();
  const d = await a.xem(); assert.equal(d.g.hands, undefined);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM choi_do WHERE tro = 'tienlen'").get().n, 0, 'ván phòng không nằm ở nơi công cụ xem bài đọc');
  assert.equal(JSON.parse(m.app.q('SELECT w FROM players WHERE id = ?').get(a.uid).w).live.tienlen, undefined);
  const html = await (await fetch(`http://127.0.0.1:${m.app.server.address().port}/`)).text(); assert.match(html, /dev\/phong-tienlen-web\.js/);
});

test('ghế cũ có người khác ngồi: quay lại ngồi ghế trống khác vẫn cầm bài mình, không bị đánh thay', async t => {
  const m = await mo(t), ds = []; for (const n of ['a_1', 'b_2', 'c_3', 'd_4', 'e_5']) ds.push(await m.nguoi(n));
  const [a, b, c, d, e] = ds; for (const x of [a, b, c, d]) await x.vao();
  await m.chia(); const P = m.phong()[0], gheA = P.van.ai.findIndex(x => x.pid === a.uid), gheB = P.van.ai.findIndex(x => x.pid === b.uid);
  await a.roi(); await e.vao(); assert.equal(P.ghe[gheA].pid, e.uid); await b.roi();
  assert.equal((await a.vao()).st, 200); assert.equal(P.ghe[gheB].pid, a.uid);
  const x = await a.xem(); assert.equal(x.toi, gheA); assert.deepEqual(x.g.hand, P.van.g.hands[gheA]); assert.equal(x.ghe[gheA].roi, false);
  const y = await e.xem(); assert.equal(y.g.hand, null); assert.equal(y.choi, false);
  // Toi luot a: may chu doi het gio luot moi danh thay, a danh duoc
  P.van.g.done = false; P.van.g.turn = gheA; P.van.g.passed = [false, false, false, false]; P.van.g.table = P.van.g.prev = null; P.van.g.must = false;
  const buoc = P.van.buoc; P.van.han = Infinity; P.van.may = 0; for (let i = 0; i < 5; i++) await m.buoc();
  assert.equal(P.van.buoc, buoc, 'không đánh thay người đang ngồi');
  const r = await a.danh(await a.xem(), [P.van.g.hands[gheA][0]]); assert.equal(r.st, 200, JSON.stringify(r.j)); assert.equal(P.van.buoc, buoc + 1);
  await m.xong(); assert.equal(m.coc(), 0); for (const z of ds) { assert.equal(z.live(), 0); assert.equal(z.lech(), e.lech()); }
  assert.equal(e.chip(), CHIP, 'người chờ không bị trừ');
});

test('tên trò dạng mảng và uid của người khác bị từ chối, không vào bàn', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), b = await m.nguoi('binh_2');
  m.app.q("UPDATE config SET json = json_set(json, '$.off', json('[\"tienlen\"]'))").run();
  assert.equal((await a.c('POST', 'phong/vao', { uid: a.uid, tro: ['tienlen'], muc: 100 })).st, 404);
  m.app.q("UPDATE config SET json = json_set(json, '$.off', json('[]'))").run();
  for (const uid of [b.uid, undefined]) for (const viec of ['vao', 'san', 'danh', 'roi']) {
    const r = await a.c('POST', `phong/${viec}`, { uid, tro: 'tienlen', muc: 100 }); assert.equal(r.st, 409); assert.equal(r.j.other, true);
  }
  assert.equal(m.phong().length, 0);
});

test('còn cọc ở bàn chung: chưa cho xóa tài khoản, xong ván thì xóa được', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), lech = a.lech(); await a.vao(); await m.chia();
  const xoa = () => a.c('POST', 'xoataikhoan', { uid: a.uid, pass: MK });
  const r = await xoa(); assert.equal(r.st, 400); assert.match(r.j.error, /bàn chung/);
  const d = await m.khach()('POST', 'dev/delete', { pid: a.uid }); assert.equal(d.st, 400); assert.match(d.j.error, /bàn chung/);
  await m.xong(); await a.roi(); assert.equal((await xoa()).st, 200); assert.equal(a.chip(), 0); assert.equal(a.lech(), lech); assert.equal(a.live(), 0);
});

test('chia bài hỏng sau khi đã trừ chip: hoàn ngay, không treo tới lần mở máy sau', async t => {
  const m = await mo(t), a = await m.nguoi('lan_1'), lech = a.lech(), tl = require('../dev/phong-tienlen.js'), goc = tl.chia, loi = console.error;
  t.after(() => { tl.chia = goc; console.error = loi; });
  await a.vao(); tl.chia = () => { throw new Error('thử hỏng'); }; console.error = () => {};
  await m.chay(() => /hoàn/.test(m.phong()[0].thongBao));
  assert.equal(a.chip(), CHIP); assert.equal(m.coc(), 0); assert.equal(a.live(), 0); assert.equal(a.lech(), lech);
});

test('trang: đóng trò lúc lệnh Vào bàn còn trên đường thì rời bàn ngay khi có trả lời', async () => {
  const goi = [], cho = [], kho = { console, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, performance, AbortSignal, addEventListener() {}, onLeave: null,
    document: { hidden: false, documentElement: { dataset: { api: '' } } }, taiKhoan: { nguoi: () => ({ id: 7 }), napViMay: async () => true }, choiMayChu: { co: () => true },
    fetch: (u, o) => new Promise(r => { goi.push([u, o.body && JSON.parse(o.body), o.keepalive]); cho.push(d => r({ ok: true, status: 200, json: async () => d })); }) };
  kho.window = kho; require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname, '../dev/phong-web.js'), 'utf8'), kho);
  const doi = () => new Promise(r => setImmediate(r)), P = kho.phongChung;
  P.mo('tienlen', () => {}, () => {}); cho[0]({ ngoai: true, ver: 1, chip: 5 }); await doi();
  P.gui('vao', { muc: 100 }); assert.deepEqual(goi[1].slice(0, 2), ['/api/phong/vao', { uid: 7, tro: 'tienlen', muc: 100 }]);
  P.dong(); assert.equal(goi.length, 2); cho[1]({ phong: 'x', ver: 1, chip: 5, pha: 'cho' }); await doi();
  assert.deepEqual(goi[2], ['/api/phong/roi', { uid: 7, tro: 'tienlen' }, true]);
});

test('LIVE: không có đường phòng chung, bảng cọc hay tệp nào của phòng trong gói đóng', async t => {
  const m = await mo(t, undefined, create);
  assert.deepEqual(Object.keys(m.app.routes).filter(k => k.includes('/phong')), []);
  assert.equal(m.app.q("SELECT 1 FROM sqlite_master WHERE name = 'pb_coc'").get(), undefined);
  const ra = fs.mkdtempSync(path.join(os.tmpdir(), 'phong-goi-')); t.after(() => fs.rmSync(ra, { recursive: true, force: true }));
  const { ds } = dongGoi(path.join(ra, 'live'));
  assert.deepEqual(ds.filter(f => /phong-(tienlen|web)|^dev\//.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(ra, 'live', f), 'utf8'), /phongChung|taoPhong|pb_coc|napViMay|kmGhi|api\/phong/, f);
});
