// Boss Lon ban 2 (chi DEV): phong san chung (dev/phong-boss.js, dev/bosslon-may-chu.js) va cuoc.con cua banCa. Phong chi giu mau hien: khong doi xac suat, khong hoan chip.
const test = require('node:test'), assert = require('node:assert'), crypto = require('node:crypto'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
// Ep so boc cua may chu (cam ket bam): boc = null thi boc that; n => so thi tra so do. Goc phai doi truoc khi nap dev.js
const CB = require('../congbang.js'), goc_ = CB.taoCongBang; let boc = null; const daBoc = [];
CB.taoCongBang = o => { const c = goc_(o), so = c.so; c.so = (st, n) => { const v = so(st, n); if (!boc) return v; daBoc.push(n); return boc(n); }; return c; };
const { taoDev } = require('../dev.js'), { create } = require('../server.js'), { hopLuat: L } = require('../choi.js');
const PB = require('../dev/phong-boss.js'), { BOSS_LOAI } = require('../dev/boss-lon.js');

const LOAI = [200, 400, 1200].map((m, i) => ({ id: 'b' + i, m }));
// Phong voi gio va so ngau nhien do test giu. so.v gan 1: may khong bao gio ha
function phongThu(loai = LOAI) {
  const t = { v: 1e6 }, so = { v: .999999 }, goi = [];
  const ph = PB.taoPhong({ loai, rnd01: () => so.v, nay: () => t.v, phat: (k, g) => goi.push([k, g]), san: 1 });
  const chay = ms => { for (const het = t.v + ms; t.v < het;) { t.v += 250; ph.nhip(t.v); } };
  return { ph, t, so, goi, chay };
}

test('phòng: máu chỉ giảm, không về 0 khi còn sống; rời sân rồi quay lại giữ máu; chết rồi sinh con mới đầy máu', () => {
  const { ph, goi, chay, t } = phongThu([{ id: 'b0', m: 200 }]);
  chay(250);
  const a = ph.chup().con[0]; assert.equal(a.mau, 1);
  let truoc = 1;
  for (let i = 0; i < 2000; i++) { ph.vien(a.cid, .955 / 200, 'an', 100, false, 0); const m = ph.mau(ph.conBan(a.cid)); assert.ok(m < truoc && m > 0); truoc = m; }
  chay(a.dai + 250); // het duong: roi san, van song
  assert.equal(ph.conBan(a.cid), null);
  assert.equal(ph.vien(a.cid, 1, 'an', 100, true, 1), null, 'boss roi san thi vien khong cong, khong ha');
  assert.ok(goi.some(([k, g]) => k === 'di' && g.cid === a.cid));
  chay(20000);
  const lai = goi.filter(([k, g]) => k === 'ra' && g.cid === a.cid);
  assert.ok(lai.length >= 2); assert.equal(lai[1][1].lan, 2); assert.ok(lai[1][1].mau <= truoc + 1e-4 && lai[1][1].mau > 0, 'quay lai voi mau cu');
  const cid = ph.chup().con[0].cid, ha = ph.vien(cid, .955 / 200, 'an', 100, true, 20000);
  assert.deepEqual([ha.cid, ha.ai, ha.thang, ha.luc], [cid, { ten: 'an' }, 20000, t.v + 220]);
  assert.equal(ph.conBan(cid), null);
  assert.equal(ph.vien(cid, .955 / 200, 'binh', 100, true, 20000), null, 'khong co hai lan ha');
  assert.equal(goi.filter(([k]) => k === 'ha').length, 1);
  chay(60000);
  const moi = goi.filter(([k]) => k === 'ra').at(-1)[1]; assert.notEqual(moi.cid, cid); assert.equal(moi.mau, 1); assert.equal(moi.lan, 1);
});

test('phòng: hết đường thì coi như rời sân dù chưa tới nhịp; bảng giữ chỗ cho người thật, máy ghi "Máy N"', () => {
  const { ph, t, so, chay } = phongThu([{ id: 'b0', m: 3000 }]);
  chay(250);
  const a = ph.chup().con[0];
  for (let i = 0; i < 8; i++) { so.v = (i + .5) / 300; ph.nhip(t.v += 250); } so.v = .999999;
  ph.vien(a.cid, 1e-6, 'nguoi', 1, false, 0);
  const ds = ph.bang();
  assert.equal(ds.length, 5); assert.ok(ds.some(x => x[0] === 'nguoi' && x[2] === 0)); assert.ok(ds.filter(x => x[2]).every(x => /^Máy \d+$/.test(x[0]) && x[1] > 0));
  assert.equal(ph.stCua('nguoi'), 1);
  t.v = a.t0 + a.dai; assert.equal(ph.conBan(a.cid), null);
});

// ----- May chu that -----
async function mo(t, tao = taoDev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pb-')), app = tao({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  let cookie = '';
  const goi = async (p, body) => {
    const r = await fetch(`${goc}/${p}`, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers: { ...(body && { 'content-type': 'application/json', origin: goc }), cookie } });
    cookie = r.headers.get('set-cookie')?.split(';')[0] || cookie;
    const chu = await r.text(); let json; try { json = JSON.parse(chu); } catch { }
    return { st: r.status, chu, json };
  };
  return { app, goi, goc, cookie: () => cookie };
}
async function nguoi(t) {
  const m = await mo(t), { app, goi } = m;
  await goi('api/dev/seed', { n: 1 });
  const pid = (await goi('api/dev/trang')).json.ds[0].id;
  await goi('api/dev/login', { pid });
  app.q('INSERT OR REPLACE INTO nr_dk(pid, can, da) VALUES(?, 1000000000, 0)').run(pid);
  const st = (await goi('api/state')).json, ti = JSON.parse(L('(() => { luVg = "bosslon"; try { return JSON.stringify(luLoai().map(luChet)); } finally { luVg = "luoi"; } })()'));
  const phong = app.boss.phong('thuong'); phong.nhip();
  const boss = phong.chup().con[0], he = BOSS_LOAI.find(f => f.id === boss.id).m;
  const so = { ver: st.ver, chip: st.w.chip };
  const body = (cuoc, ma = crypto.randomUUID()) => ({ uid: st.user.id, ver: so.ver, ma, tro: 'bosslon', cuoc });
  const gui = async b => { const r = await goi('api/choi', b); if (r.st === 200) so.ver = r.json.ver; return r; };
  const ban = (n, con = boss.cid, muc = 100) => ({ viec: 'ban', ti, hu: null, dan: Array.from({ length: n }, () => [muc, boss.id, 0]), ...(con !== null && { con: Array(n).fill(con) }) });
  const L_ = () => phong.con.find(b => b.cid === boss.cid).L;
  const chip = async () => (await goi('api/state')).json.w.chip;
  return { ...m, pid, phong, boss, he, so, body, gui, ban, L_, chip };
}
// Ep moi vien trong mot doan: trung (so 0) hay truot (so lon nhat)
const ep = async (trung, lam) => { boc = n => trung ? 0 : n - 1; try { return await lam(); } finally { boc = null; } };

test('banCa: phòng cộng đúng cơ may sau khi ghi ván; gửi trùng và gửi đồng thời cùng mã không trừ, không cộng hai lần', async t => {
  const { gui, body, ban, L_, he, so, chip, app, pid, phong } = await nguoi(t);
  await ep(false, async () => {
    const b = body(ban(10)), r = await gui(b);
    assert.equal(r.st, 200, r.chu); assert.ok(Math.abs(L_() - 10 * .955 / he) < 1e-12); assert.equal(await chip(), so.chip - 1000);
    assert.equal(phong.bang()[0][1], 1000);
    const lap = await gui(b); assert.equal(lap.json.lap, true); assert.ok(Math.abs(L_() - 10 * .955 / he) < 1e-12); assert.equal(await chip(), so.chip - 1000);
    const c = body(ban(10)), hai = await Promise.all([gui(c), gui(c), gui(c)]);
    assert.deepEqual(hai.map(x => x.st), [200, 200, 200]); assert.equal(hai.filter(x => !x.json.lap).length, 1);
    assert.ok(Math.abs(L_() - 20 * .955 / he) < 1e-12); assert.equal(await chip(), so.chip - 2000);
    assert.equal(app.q("SELECT COUNT(*) n FROM choi_van WHERE pid = ? AND tro = 'bosslon'").get(pid).n, 2);
  });
});

test('banCa: giao dịch hỏng thì không trừ chip và phòng không đổi', async t => {
  const { gui, body, ban, L_, so, chip, app, phong } = await nguoi(t);
  app.q("CREATE TRIGGER hong BEFORE INSERT ON choi_van BEGIN SELECT RAISE(ABORT, 'hong thu'); END").run();
  const log = console.error; console.error = () => {}; t.after(() => { console.error = log; });
  await ep(true, async () => assert.equal((await gui(body(ban(5)))).st, 500));
  await new Promise(r => setImmediate(r));
  assert.equal(L_(), 0); assert.equal(phong.chup().con.length, 1); assert.deepEqual(phong.bang().filter(x => !x[2]), []); assert.equal(await chip(), so.chip);
});

test('banCa: viên hạ boss đổi phòng; đạn bắn sau vào boss đã bị hạ vẫn trừ chip, không hoàn, vẫn bốc số như thường', async t => {
  const { gui, body, ban, boss, he, so, chip, phong } = await nguoi(t);
  await ep(true, async () => {
    const r = await gui(body(ban(1))); assert.equal(r.st, 200, r.chu); assert.equal(r.json.tra, 100 * he);
    assert.equal(phong.conBan(boss.cid), null); assert.equal(phong.chup().con.length, 0);
  });
  const giua = so.chip - 100 + 100 * he; assert.equal(await chip(), giua);
  await ep(false, async () => {
    const r = await gui(body(ban(4))); assert.equal(r.st, 200, r.chu);
    assert.equal(r.json.dat, 400); assert.equal(r.json.tra, 0); assert.equal(r.json.kq.hoan, undefined);
  });
  assert.equal(await chip(), giua - 400);
});

test('banCa: xác suất không đọc thanh máu: L = 0 hay rất lớn thì ngưỡng trúng vẫn là số bốc < 955 trên 1000 × hệ số', async t => {
  const { gui, body, ban, boss, he, phong } = await nguoi(t);
  t.after(() => { boc = null; });
  for (const L0 of [0, 50]) {
    for (const [v, trung] of [[955, 0], [954, 1]]) {
      phong.nhip(); const b = phong.con.find(x => x.cid === boss.cid); b.L = L0; daBoc.length = 0; boc = () => v;
      const r = await gui(body(ban(1))); assert.equal(r.st, 200, r.chu);
      assert.deepEqual(daBoc, [1000 * he]); assert.equal(r.json.kq.trung.length, trung, `L=${L0} so=${v}`);
    }
    // con 954 da ha boss: dung lai boss do cho vong sau
    const b = phong.con.find(x => x.cid === boss.cid); b.song = b.trong = true;
  }
});

test('banCa: con sai dạng bị từ chối và không trừ chip; không gửi con hay sai loài thì phòng không đổi', async t => {
  const { gui, body, ban, L_, so, chip, boss } = await nguoi(t);
  for (const con of [[boss.cid], 'x', [boss.cid, '1'], [boss.cid, null], [boss.cid, 1.5]]) assert.equal((await gui(body({ ...ban(2), con }))).st, 400, JSON.stringify(con));
  assert.equal(await chip(), so.chip);
  await ep(false, async () => {
    assert.equal((await gui(body(ban(2, null)))).st, 200);
    const khac = BOSS_LOAI.find(f => f.id !== boss.id).id;
    assert.equal((await gui(body({ ...ban(2), dan: [[100, khac, 0], [100, khac, 0]] }))).st, 200);
  });
  assert.equal(L_(), 0); assert.equal(await chip(), so.chip - 400);
});

test('SSE: chup lúc vào, gói ha và mau tới người trong phòng; phải đăng nhập; LIVE không có', async t => {
  const { goc, cookie, gui, body, ban, boss, goi, app } = await nguoi(t);
  const dung = new AbortController(); t.after(() => dung.abort());
  assert.equal((await fetch(`${goc}/api/dev/boss/nghe`)).status, 401);
  assert.equal((await goi('api/dev/boss/nghe?phong=khac')).st, 404);
  const r = await fetch(`${goc}/api/dev/boss/nghe?phong=thuong`, { headers: { cookie: cookie() }, signal: dung.signal });
  assert.match(r.headers.get('content-type'), /text\/event-stream/);
  const doc = r.body.getReader(), ds = []; let du = '';
  const cho = async ten => { for (;;) { const i = ds.findIndex(x => x[0] === ten); if (i >= 0) return ds[i][1]; const { value, done } = await doc.read(); assert.ok(!done); du += Buffer.from(value).toString(); const cat = du.split('\n\n'); du = cat.pop(); for (const k of cat) { const e = /^event: (.*)$/m.exec(k), d = /^data: (.*)$/m.exec(k); if (e) ds.push([e[1], JSON.parse(d[1])]); } } };
  const chup = await cho('chup');
  assert.equal(chup.phong, 'thuong'); assert.equal(chup.con[0].cid, boss.cid); assert.ok(chup.nay > 0 && chup.may > 0 && chup.ten);
  const mau = await cho('mau'); assert.equal(mau[0][0], boss.cid);
  await ep(true, () => gui(body(ban(1))));
  const ha = await cho('ha'); assert.equal(ha.cid, boss.cid); assert.equal(ha.ai.ten, chup.ten); assert.ok(ha.thang > 0 && ha.luc > chup.nay);
  const bang = await cho('bang'); assert.ok(Array.isArray(bang.ds) && bang.nguoi === 1 && 'toi' in bang);
  assert.ok(app.boss);
  const live = await mo(t, create); assert.equal((await live.goi('api/dev/boss/nghe')).st, 404);
});
