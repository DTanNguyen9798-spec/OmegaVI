// Boss Lon ban 2 (chi DEV): phong san chung (dev/phong-boss.js, dev/bosslon-may-chu.js) va cuoc.con cua banCa. Khong doi xac suat; dan toi boss da bi ha thi mat.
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
  const L0 = ph.con[0].L; ph.vien(a.cid, 1, 'an', 100, false, 0); assert.equal(ph.con[0].L, L0, 'boss roi san thi vien khong cong vao thanh mau');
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
  const moi = goi.find(([k, g]) => k === 'ra' && g.cid !== cid && g.cid !== a.cid)[1]; assert.notEqual(moi.cid, cid); assert.equal(moi.mau, 1); assert.equal(moi.lan, 1);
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
    assert.equal(r.st, 200, r.chu); assert.ok(Math.abs(L_() - 10 * .955 / he * PB.hsSung(100)) < 1e-12); assert.equal(await chip(), so.chip - 1000);
    assert.equal(phong.bang()[0][1], 1040); // muc 100 la sung thu hai cua sanh: sat thuong +4%, co may ha khong doi (L o tren)
    const lap = await gui(b); assert.equal(lap.json.lap, true); assert.ok(Math.abs(L_() - 10 * .955 / he * PB.hsSung(100)) < 1e-12); assert.equal(await chip(), so.chip - 1000);
    const c = body(ban(10)), hai = await Promise.all([gui(c), gui(c), gui(c)]);
    assert.deepEqual(hai.map(x => x.st), [200, 200, 200]); assert.equal(hai.filter(x => !x.json.lap).length, 1);
    assert.ok(Math.abs(L_() - 20 * .955 / he * PB.hsSung(100)) < 1e-12); assert.equal(await chip(), so.chip - 2000);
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

test('banCa: đạn tới boss đã bị hạ thì mất: trừ chip, không bốc số, không trả; viên sau trong chính loạt hạ boss cũng vậy', async t => {
  const { gui, body, ban, boss, he, so, chip, phong, app } = await nguoi(t);
  t.after(() => { boc = null; });
  daBoc.length = 0; boc = () => 0; // moi vien duoc boc so deu trung
  const r = await gui(body(ban(5))); assert.equal(r.st, 200, r.chu);
  assert.equal(daBoc.length, 1); assert.deepEqual(r.json.kq.trung, [[0, 100 * he]]); assert.deepEqual(r.json.kq.mat, [1, 2, 3, 4]); assert.equal(r.json.dat, 500); assert.equal(r.json.tra, 100 * he);
  assert.equal(phong.conBan(boss.cid), null);
  const giua = so.chip - 500 + 100 * he; assert.equal(await chip(), giua);
  daBoc.length = 0;
  const b = body(ban(4)), sau = await gui(b); assert.equal(sau.st, 200, sau.chu);
  assert.equal(daBoc.length, 0); assert.equal(sau.json.dat, 400); assert.equal(sau.json.tra, 0); assert.deepEqual(sau.json.kq.trung, []); assert.deepEqual(sau.json.kq.mat, [0, 1, 2, 3]);
  assert.equal(await chip(), giua - 400);
  assert.equal((await gui(b)).json.lap, true); assert.equal(await chip(), giua - 400, 'gui trung khong tru lan hai');
  assert.equal(app.q('SELECT COUNT(*) n FROM choi_van').get().n, 2);
});

test('banCa: hai người cùng hạ một con trong cùng khoảnh khắc chỉ một người được trả; loạt bị hủy giao dịch không làm người sau mất đạn', async t => {
  const m = await mo(t), { app, goi } = m;
  await goi('api/dev/seed', { n: 2 });
  const ids = (await goi('api/dev/trang')).json.ds.map(x => x.id);
  for (const id of ids) app.q('INSERT OR REPLACE INTO nr_dk(pid, can, da) VALUES(?, 1000000000, 0)').run(id);
  const ti = JSON.parse(L('(() => { luVg = "bosslon"; try { return JSON.stringify(luLoai().map(luChet)); } finally { luVg = "luoi"; } })()'));
  const phong = app.boss.phong('thuong');
  // Goi thang duong choi hai lan lien nhau, khong nhuong vong su kien: phong chua kip cap nhat giua hai giao dich
  const ban = (pid, boss) => { const p = app.q('SELECT * FROM players WHERE id = ?').get(pid); return app.tx(() => app.routes['POST /api/choi'].fn({ player: p, body: { uid: pid, ver: p.ver, ma: crypto.randomUUID(), tro: 'bosslon', cuoc: { viec: 'ban', ti, hu: null, dan: [[100, boss.id, 0]], con: [boss.cid] } }, query: new URLSearchParams() })); };
  t.after(() => { boc = null; });
  boc = () => 0;
  phong.nhip(); let boss = phong.chup().con[0];
  const a = ban(ids[0], boss), b = ban(ids[1], boss);
  assert.ok(a.tra > 0); assert.equal(b.tra, 0); assert.deepEqual(b.kq.mat, [0]); assert.equal(b.dat, 100);
  await new Promise(r => setImmediate(r));
  assert.equal(phong.conSong(boss.cid), null);
  // Loat dau bi huy sau khi boc trung (giao dich ngoai hong): nguoi sau van duoc boc so
  phong.nhip(Date.now() + 30000); boss = phong.con.find(x => x.song && x.trong); assert.ok(boss);
  const b1 = { cid: boss.cid, id: boss.f.id }, p0 = app.q('SELECT * FROM players WHERE id = ?').get(ids[0]);
  assert.throws(() => app.tx(() => { app.routes['POST /api/choi'].fn({ player: p0, body: { uid: ids[0], ver: p0.ver, ma: crypto.randomUUID(), tro: 'bosslon', cuoc: { viec: 'ban', ti, hu: null, dan: [[100, b1.id, 0]], con: [b1.cid] } }, query: new URLSearchParams() }); throw new Error('huy'); }), /huy/);
  const c = ban(ids[1], b1);
  assert.ok(c.tra > 0, 'loat bi huy khong ha duoc boss'); assert.deepEqual(c.kq.mat, []);
});

test('banCa: loạt bốc trúng nhưng bị giới hạn từ chối, rồi gửi lệnh khác cùng mã, không làm boss bị coi là đã chết', async t => {
  const m = await mo(t), { app, goi } = m;
  await goi('api/dev/seed', { n: 2 });
  const ids = (await goi('api/dev/trang')).json.ds.map(x => x.id);
  for (const id of ids) app.q('INSERT OR REPLACE INTO nr_dk(pid, can, da) VALUES(?, 1000000000, 0)').run(id);
  const ti = JSON.parse(L('(() => { luVg = "bosslon"; try { return JSON.stringify(luLoai().map(luChet)); } finally { luVg = "luoi"; } })()'));
  const phong = app.boss.phong('thuong'); phong.nhip(); const boss = phong.chup().con[0];
  const vao = async pid => { await goi('api/dev/login', { pid }); return (await goi('api/state')).json; };
  const ban = n => ({ viec: 'ban', ti, hu: null, dan: Array.from({ length: n }, () => [100, boss.id, 0]), con: Array(n).fill(boss.cid) });
  const gui = (st, cuoc, ma) => goi('api/choi', { uid: st.user.id, ver: st.ver, ma, tro: 'bosslon', cuoc });
  t.after(() => { boc = null; });
  boc = () => 0;
  const a = await vao(ids[0]), ma = crypto.randomUUID();
  assert.equal((await goi('api/gioihan', { uid: ids[0], muc: { moiVan: 500 } })).st, 200);
  const sau = (await goi('api/state')).json;
  assert.equal((await gui(sau, ban(10), ma)).st, 403);
  assert.equal((await gui(sau, { viec: 'keo' }, ma)).st, 200); // cung ma, khong ban vien nao: co dong van mang ma do
  assert.equal(a.w.chip, (await goi('api/state')).json.w.chip);
  const r = await gui(await vao(ids[1]), ban(1), crypto.randomUUID());
  assert.equal(r.st, 200, r.chu); assert.ok(r.json.tra > 0, 'nguoi sau van duoc boc so'); assert.deepEqual(r.json.kq.mat, []);
});

test('banCa: boss rời sân còn sống vẫn bốc số như cũ; đã trúng thì chết, không trả lần hai', async t => {
  const { gui, body, ban, boss, he, phong, L_ } = await nguoi(t);
  t.after(() => { boc = null; });
  const b = phong.con.find(x => x.cid === boss.cid); b.trong = false;
  daBoc.length = 0; boc = n => n - 1;
  let r = await gui(body(ban(2))); assert.equal(r.st, 200, r.chu); assert.equal(daBoc.length, 2); assert.deepEqual(r.json.kq.mat, []); assert.equal(L_(), 0);
  boc = () => 0; r = await gui(body(ban(1))); assert.equal(r.json.tra, 100 * he); assert.equal(phong.conSong(boss.cid), null);
  r = await gui(body(ban(1))); assert.equal(r.json.tra, 0); assert.deepEqual(r.json.kq.mat, [0]);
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

test('banCa: thiếu con, con sai dạng, mã bịa, sai loài hay boss của sảnh khác thì 400, không trừ chip', async t => {
  const { app, gui, body, ban, so, chip, boss, pid } = await nguoi(t);
  const lon = app.boss.phong('lon'); lon.nhip(); const b2 = lon.chup().con[0];
  for (const con of [undefined, [boss.cid], 'x', [boss.cid, '1'], [boss.cid, null], [boss.cid, 1.5], [boss.cid, 0], [boss.cid, boss.cid + 12345]]) {
    const r = await gui(body({ ...ban(2), con })); assert.equal(r.st, 400, JSON.stringify(con));
  }
  const khac = BOSS_LOAI.find(f => f.id !== boss.id).id;
  assert.equal((await gui(body({ ...ban(1), dan: [[100, khac, 0]] }))).st, 400);
  assert.equal((await gui(body({ ...ban(1), dan: [[100, b2.id, 0]], con: [b2.cid] }))).st, 400, 'muc 100 khong ban vao phong Sanh Lon');
  assert.equal((await gui(body(ban(1, boss.cid, 1000)))).st, 400, 'muc 1000 khong ban vao phong Sanh Thuong');
  assert.equal(await chip(), so.chip); assert.equal(app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ?').get(pid).n, 0);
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
  assert.equal(chup.phong, 'thuong'); assert.ok(chup.con.some(x => x.cid === boss.cid)); assert.ok(chup.nay > 0 && chup.may > 0 && chup.ten);
  const mau = await cho('mau'); assert.ok(mau.some(x => x[0] === boss.cid));
  await ep(true, () => gui(body(ban(1))));
  let ha = await cho('ha'); while (ha.cid !== boss.cid) { ds.splice(ds.findIndex(x => x[1] === ha), 1); ha = await cho('ha'); } // may co the vua ha con khac
  assert.equal(ha.cid, boss.cid); assert.equal(ha.ai.ten, chup.ten); assert.ok(ha.thang > 0 && ha.luc > chup.nay);
  const bang = await cho('bang'); assert.ok(Array.isArray(bang.ds) && bang.nguoi === 1 && 'toi' in bang);
  assert.ok(app.boss);
  const live = await mo(t, create); assert.equal((await live.goi('api/dev/boss/nghe')).st, 404);
});

test('sân luôn đủ boss nhìn: tối đa 4 con, hiếm khi dưới 2 con thấy được; đường bơi vào và ra nằm ngoài màn, ở giữa luôn trong màn', () => {
  const KIEU = { nua: .35 };
  for (let hat = 1; hat <= 200; hat++) for (const dai of [7000, 17000, 26000]) {
    const o = u => PB.duong(hat, u, false, KIEU.nua, dai).x;
    for (const u of [0, 1]) assert.ok(o(u) < -KIEU.nua || o(u) > 1 + KIEU.nua, `hat ${hat}: dau/cuoi duong nam han ngoai man`);
    for (let ms = 1000; ms <= dai - 1000; ms += 250) { const x = o(ms / dai); assert.ok(x > 0 && x < 1, `hat ${hat} ms ${ms}/${dai}: ${x}`); }
  }
  let s = 7; const rnd = () => (s = s * 48271 % 2147483647) / 2147483647;
  const loai = BOSS_LOAI.map(f => ({ id: f.id, m: f.m, nen: f.canh === 'vang' || f.canh === 'tuyet' ? 'lua' : f.canh })); // nhu bosslon-may-chu.js
  let t = 1e6, it = 0, n = 0; const ph = PB.taoPhong({ loai, rnd01: rnd, nay: () => t });
  for (let i = 0; i < 4 * 3600; i++) {
    ph.nhip(t += 250);
    const san = ph.chup().con; assert.ok(san.length <= 4, `${san.length} con tren san`);
    if (i < 40) continue;
    n++; if (san.filter(b => { const x = PB.duong(b.hat, (t - b.t0) / b.dai, false, .35, b.dai).x; return x > 0 && x < 1; }).length < 2) it++;
  }
  assert.ok(it / n < .04, `thay duoi 2 boss ${(100 * it / n).toFixed(1)}% thoi gian`);
});

test('boss siêu cấp: lịch riêng, mỗi lúc một con, ở sân 15 giây, không chiếm chỗ boss thường; bảng xếp hai mục; súng to sát thương hơn', () => {
  assert.deepEqual(PB.SANH.map(s => s.muc), [[50, 100, 300, 400, 500], [1000, 2000, 3000, 4000, 5000]]);
  assert.deepEqual([50, 100, 500, 1000, 5000, 7].map(PB.sungCua), [0, 1, 4, 5, 9, 0]);
  assert.ok(PB.hsSung(500) > PB.hsSung(100) && PB.hsSung(50) === 1);
  let s = 11; const rnd = () => (s = s * 48271 % 2147483647) / 2147483647;
  const loai = BOSS_LOAI.map(f => ({ id: f.id, m: f.m, sieu: f.sieu, nen: 'bien' }));
  assert.deepEqual(loai.filter(f => f.sieu).map(f => f.id), ['bossnganho', 'bosshoanglong']);
  let t = 1e6, co = 0; const ra = [], ph = PB.taoPhong({ loai, rnd01: rnd, nay: () => t, phat: (k, g) => { if (k === 'ra' && /nganho|hoanglong/.test(g.id)) ra.push(g); } });
  for (let i = 0; i < 4 * 600; i++) { ph.nhip(t += 250); const san = ph.chup().con, sieu = san.filter(b => /nganho|hoanglong/.test(b.id)); assert.ok(sieu.length <= 1 && san.length - sieu.length <= 4); if (sieu.length) co++; }
  assert.ok(ra.length >= 4 && ra.every(g => g.dai === 15000), `${ra.length} lần`);
  assert.ok(co > 0 && co / 2400 < .35);
  ph.vien(ph.chup().con[0].cid, 1e-9, 'an', 500, false, 0);
  const x = ph.xepHang(); assert.ok(x.st.some(d => d[0] === 'an' && d[1] === 580)); assert.ok(x.th.length > 0 && x.th.every((d, i) => !i || x.th[i - 1][1] >= d[1]));
  for (const k of ['len', 'xp', 'xt']) { const a = PB.duong(5, 0, false, .2, 20000, 0, k), b = PB.duong(5, 1, false, .2, 20000, 0, k); assert.ok(a.x < 0 || a.x > 1); assert.ok((b.x - a.x) * (k === 'xt' ? -1 : 1) > 0 && (b.y - a.y) * (k === 'len' ? -1 : 1) > 0, k); }
  for (const hat of [1, 2, 3, 4, 5, 6]) { const a = PB.duong(hat, 0, false, .2, 20000, 0, 'doc', .2), b = PB.duong(hat, 1, false, .2, 20000, 0, 'doc', .2); assert.ok((a.y < 0 && b.y > 1) || (a.y > 1 && b.y < 0)); }
});

test('máy trong phòng: ra vào từng đợt, đổi súng 8-20 giây luôn khác súng cũ, sát thương theo phát bắn mà thanh máu và cơ may hạ của máy giữ nguyên', () => {
  const so_ = new Set(), doi = Array.from({ length: PB.GHE }, () => []), cu = [];
  for (let t = 0; t <= 300000; t += 250) {
    so_.add(PB.dsMay(1e9 + t, 1).length);
    for (let i = 0; i < PB.GHE; i++) { const m = PB.gheMay(i, 1e9 + t, 1); assert.ok(PB.SANH[1].muc.includes(m.muc) && m.sung >= 5 && m.sung <= 9); if (cu[i] !== undefined && cu[i] !== m.sung) doi[i].push(t); cu[i] = m.sung; }
  }
  assert.ok(so_.size >= 6 && Math.min(...so_) >= 16 && Math.max(...so_) <= PB.GHE, [...so_].join());
  for (const ds of doi) { assert.ok(ds.length >= 14); for (let k = 1; k < ds.length; k++) assert.ok(ds[k] - ds[k - 1] >= 7750 && ds[k] - ds[k - 1] <= 20250, `${ds[k] - ds[k - 1]}`); }
  const { ph, chay } = phongThu([{ id: 'b0', m: 3000 }]);
  chay(250); const b = ph.con[0]; let L = b.L;
  for (let i = 0; i < 20; i++) { L += PB.gianh(ph.mau(b)) / PB.songTB(3000) * .25; chay(250); }
  assert.ok(Math.abs(b.L - L) < 1e-12, 'thanh mau chi theo gianh(), khong theo so dan may');
  const x = ph.xepHang().st; assert.ok(x.length >= 16 && x[0][1] > 5000 && x.at(-1)[1] < x[0][1] / 4, JSON.stringify([x[0], x.at(-1)]));
});

test('sân giãn cách: hiếm khi 4 boss thường cùng lúc; đủ 2 con thì con thứ 3 vào cách con trước ít nhất 4 giây', () => {
  let s = 23; const rnd = () => (s = s * 48271 % 2147483647) / 2147483647;
  const loai = BOSS_LOAI.map(f => ({ id: f.id, m: f.m, sieu: f.sieu, nen: 'bien' }));
  let t = 1e6, bon = 0, n = 0; const ph = PB.taoPhong({ loai, rnd01: rnd, nay: () => t });
  for (let i = 0; i < 4 * 1800; i++) {
    ph.nhip(t += 250);
    const san = ph.chup().con.filter(b => !/nganho|hoanglong/.test(b.id)); n++; if (san.length >= 4) bon++;
    for (const b of san.filter(b => b.t0 === t)) {
      const ben = san.filter(x => x.t0 < t && x.t0 + x.dai - t > 3500);
      if (ben.length >= 2) assert.ok(ben.every(x => t - x.t0 > 4000), 'con thu 3 vao qua sat');
    }
  }
  assert.ok(bon / n < .2, `4 boss ${(100 * bon / n).toFixed(1)}% thoi gian`);
});

test('SSE: người khác trong phòng thấy tên, súng và loạt đạn của mình; gói không có mã tài khoản hay số dư; không gửi lại cho chính mình', async t => {
  const m = await mo(t), { app, goi, goc, cookie } = m;
  await goi('api/dev/seed', { n: 2 });
  const ids = (await goi('api/dev/trang')).json.ds.map(x => x.id);
  for (const id of ids) app.q('INSERT OR REPLACE INTO nr_dk(pid, can, da) VALUES(?, 1000000000, 0)').run(id);
  const dung = new AbortController(); t.after(() => dung.abort());
  const vao = async pid => {
    await goi('api/dev/login', { pid });
    const st = (await goi('api/state')).json, ck = cookie();
    const doc = (await fetch(`${goc}/api/dev/boss/nghe?phong=thuong`, { headers: { cookie: ck }, signal: dung.signal })).body.getReader(), ds = []; let du = '';
    const cho = async (ten, dung_ = () => true) => { for (;;) { const i = ds.findIndex(x => x[0] === ten && dung_(x[1])); if (i >= 0) return ds.splice(i, 1)[0][1]; const { value, done } = await doc.read(); assert.ok(!done); du += Buffer.from(value).toString(); const cat = du.split('\n\n'); du = cat.pop(); for (const k of cat) { const e = /^event: (.*)$/m.exec(k), d = /^data: (.*)$/m.exec(k); if (e) ds.push([e[1], JSON.parse(d[1])]); } } };
    return { st, cho, ds, ten: (await cho('chup')).ten };
  };
  const a = await vao(ids[0]), b = await vao(ids[1]); // b dang nhap sau: phien hien tai la cua b
  const boss = app.boss.phong('thuong').chup().con[0];
  const ti = JSON.parse(L('(() => { luVg = "bosslon"; try { return JSON.stringify(luLoai().map(luChet)); } finally { luVg = "luoi"; } })()'));
  t.after(() => { boc = null; });
  await ep(false, async () => assert.equal((await goi('api/choi', { uid: b.st.user.id, ver: b.st.ver, ma: crypto.randomUUID(), tro: 'bosslon', cuoc: { viec: 'ban', ti, hu: null, dan: Array(3).fill([300, boss.id, 0]), con: Array(3).fill(boss.cid) } })).st, 200));
  assert.deepEqual(await a.cho('ban'), [b.ten, 2, boss.cid, 3]);
  const bang = await a.cho('bang', x => x.ng.length === 2 && x.ng.some(d => d[0] === b.ten && d[1] === 2));
  assert.deepEqual(bang.ng.map(d => d.length), [2, 2]);
  assert.ok(bang.ng.some(d => d[0] === a.ten && d[1] === 0));
  await b.cho('bang');
  assert.ok(!b.ds.some(x => x[0] === 'ban'), 'khong gui loat cua minh cho chinh minh');
});
