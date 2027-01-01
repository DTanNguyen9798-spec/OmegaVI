// Muc cuoc tung ban Casino Live chinh o quan tri (chi DEV): quyen, kiem dau vao, nhat ky, may chu chan theo muc moi, van dang mo, giao dien, LIVE khong co
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { MUC_BAN } = require('../live.js'), { MUC: MUC_VONG } = require('../dev/banchung-luat.js'), { TRANG, G, MAYCHU } = require('../tep-live.js'), { load } = require('./load.js');
const MK = 'mat-khau-thu-1', LY = 'thử đổi mức', cho = ms => new Promise(r => setTimeout(r, ms));
const donTam = d => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) { if (!['EPERM', 'EBUSY', 'ENOTEMPTY'].includes(e.code)) throw e; } };

async function mo(t, { tao = taoDev, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mb-')), giu = false } = {}) {
  const app = tao({ dir, limits: { register: 1000, login: 1000, loginIp: 1000, loginName: 1000 }, live: { nhip: { dat: 700, khoa: 30, xem: 40, dien: 0, gom: 5 }, rnd: () => 0 } });
  let dong = false; const tat = async () => { if (!dong) { dong = true; await app.close(); } };
  t.after(async () => { await tat(); if (!giu) donTam(dir); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const port = app.server.address().port, g = `http://127.0.0.1:${port}`;
  const khach = () => { let ck = ''; const f = async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }), s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { st: r.status, j: await r.json().catch(() => null) }; }; f.ck = () => ck; return f; };
  const quan = async (ten, vai = 'chu') => { if (!app.q('SELECT 1 FROM admins WHERE key = ?').get(ten)) await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const c = khach(), r = await c('POST', 'admin/login', { name: ten, pass: MK }); assert.equal(r.st, 200, JSON.stringify(r.j)); return c; };
  const nguoi = async (ten, chip) => {
    const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK, w: blank() }); assert.equal(r.st, 200, JSON.stringify(r.j)); const uid = r.j.user.id;
    app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify({ ...blank(), chip }), uid);
    const n = await c('POST', 'live/nap', { uid, ver: app.q('SELECT ver FROM players WHERE id = ?').get(uid).ver, so: chip }); assert.equal(n.st, 200, JSON.stringify(n.j));
    let so = 0;
    return { uid, dat: (ban, van, cua) => c('POST', 'live/dat', { uid, ban, van, cua, ma: `lenh-${uid}-${++so}-0000` }), chip: () => app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(uid).chip, ngoi: ban => ngoi(c.ck(), ban) };
  };
  // Ngoi vao ban: gom cac goi SSE, cho(ten, dk) doi goi khop
  const ngoi = (ck, ban) => new Promise(ok => {
    const tin = [], doi = new Set();
    const r = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=' + ban, agent: false, headers: { cookie: ck } }, res => {
      let d = ''; res.setEncoding('utf8'); res.on('error', () => {});
      res.on('data', x => { d += x; let i; while ((i = d.indexOf('\n\n')) >= 0) { const k = d.slice(0, i), ten = /^event:(.*)$/m.exec(k)?.[1], du = /^data:(.*)$/m.exec(k)?.[1]; d = d.slice(i + 2); if (ten) tin.push([ten, JSON.parse(du)]); } doi.forEach(f => f()); });
      ok({ tin, cho: (ten, dk = () => true) => new Promise((duoc, hong) => { const h = setTimeout(() => hong(new Error('cho qua lau: ' + ten)), 8000); const xem = () => { const x = tin.find(([t, o]) => t === ten && dk(o)); if (x) { clearTimeout(h); doi.delete(xem); duoc(x[1]); } }; doi.add(xem); xem(); }) });
    });
    r.on('error', () => {}); t.after(() => r.destroy());
  });
  return { app, dir, tat, khach, quan, nguoi };
}
const doi = (c, d, reason = LY) => c('POST', 'admin/mucban', { doi: d, reason });
const nk = app => app.q("SELECT admin, detail FROM audit WHERE action = 'Đổi mức cược bàn Live' ORDER BY id").all();

test('quyền: chỉ Chủ đổi được; vai được cấp quyền xem thì chỉ xem; người chơi và khách không gọi được', async t => {
  const m = await mo(t), chu = await m.quan('sep'), ql = await m.quan('quanly1', 'quanly');
  assert.equal((await ql('GET', 'admin/mucban')).st, 403);
  const v = await chu('POST', 'admin/pt/vaitro', { ten: 'Xem mức', quyen: ['mucban.xem'], reason: LY }); assert.equal(v.st, 200, JSON.stringify(v.j));
  const xem = await m.quan('xem1', v.j.ma);
  for (const c of [ql, xem]) assert.equal((await doi(c, { longho: [500, 1000] })).st, 403);
  assert.equal((await xem('GET', 'admin/mucban')).st, 200);
  assert.equal((await doi(m.khach(), { longho: [500, 1000] })).st, 401);
  assert.equal(nk(m.app).length, 0);
});

test('kiểm đầu vào: số nguyên dương, ít nhất <= tối đa, trong trần; một mục sai thì không ghi mục nào', async t => {
  const m = await mo(t), chu = await m.quan('sep');
  const macDinh = async () => (await chu('GET', 'admin/mucban')).j.ban.map(b => [b.id, b.muc]);
  const truoc = await macDinh(); assert.deepEqual(Object.fromEntries(truoc), { ...MUC_BAN, ...MUC_VONG });
  for (const sai of [[0, 100], [-10, 100], [9, 100], [10.5, 100], ['100', 200], [100], [100, 200, 300], [200, 100], [10, 1e9 + 1], [1e7 + 1, 1e8], [100, null], 'x', 5, {}]) {
    const r = await doi(chu, { sicbo: [200, 400], longho: sai }); assert.equal(r.st, 400, JSON.stringify(sai));
  }
  for (const d of [{ la: [10, 20] }, { constructor: [10, 20] }, {}, [], null, 'x']) assert.equal((await doi(chu, d)).st, 400, JSON.stringify(d));
  assert.equal((await doi(chu, { longho: [500, 1000] }, 'a')).st, 400, 'thiếu lý do');
  assert.equal((await doi(chu, { longho: MUC_BAN.longho })).st, 400, 'giống mức đang chạy');
  assert.deepEqual(await macDinh(), truoc); assert.equal(nk(m.app).length, 0);
  assert.equal((await doi(chu, { longho: [10, 1e9], sicbo: [1e7, 1e7] })).st, 200);
});

test('lưu, nhật ký mỗi lần đổi, về mặc định, còn nguyên sau khi mở lại máy chủ', async t => {
  const m = await mo(t, { giu: true }), chu = await m.quan('sep'); t.after(() => donTam(m.dir));
  assert.equal((await doi(chu, { longho: [500, 2000], xocdia: [20, 100] })).st, 200);
  await m.tat();
  const n = await mo(t, { dir: m.dir, giu: true }), chu2 = await n.quan('sep');
  const muc = async () => Object.fromEntries((await chu2('GET', 'admin/mucban')).j.ban.map(b => [b.id, b.muc]));
  assert.deepEqual(await muc(), { ...MUC_BAN, ...MUC_VONG, longho: [500, 2000], xocdia: [20, 100] });
  assert.equal((await doi(chu2, { longho: null })).st, 200); assert.deepEqual((await muc()).longho, MUC_BAN.longho);
  const l = nk(n.app); assert.equal(l.length, 2); assert.equal(l[0].admin, 'sep');
  assert.match(l[0].detail, /Rồng Hổ: 10 đến 10\.000\.000 → 500 đến 2\.000; Xóc Đĩa: 10 đến 100\.000 → 20 đến 100\. Lý do: thử đổi mức/);
  assert.match(l[1].detail, /Rồng Hổ: 500 đến 2\.000 → 10 đến 10\.000\.000 \(mặc định\)/);
  await n.tat();
});

test('máy chủ chặn theo mức mới từ ván sau; ván đang mở giữ mức cũ, chip trừ và trả đúng', async t => {
  const m = await mo(t), chu = await m.quan('sep'), a = await m.nguoi('lan_1', 100000), tab = await a.ngoi('longho');
  const v1 = await tab.cho('van'); assert.deepEqual(v1.muc, MUC_BAN.longho);
  assert.equal((await a.dat('longho', v1.van, { d: 1000 })).st, 200);
  assert.equal((await doi(chu, { longho: [5000, 6000] })).st, 200);
  // Sanh bao muc moi ngay
  assert.deepEqual((await m.khach()('GET', 'live')).j.ban.find(b => b.id === 'longho').muc, [5000, 6000]);
  const r = await a.dat('longho', v1.van, { t: 1000 }); assert.equal(r.st, 200, 'van dang mo van nhan theo muc cu: ' + r.j?.error);
  const kq = await tab.cho('mo', x => x.van === v1.van), [, dat, tra] = kq.ra[0]; assert.equal(dat, 2000);
  assert.equal(a.chip(), 100000 - 2000 + tra);
  const v2 = await tab.cho('van', x => x.van > v1.van); assert.deepEqual(v2.muc, [5000, 6000]);
  const truoc = a.chip();
  for (const [cua, loi] of [[{ d: 1000 }, /từ 5\.000 chip/], [{ d: 7000 }, /tối đa 6\.000/]]) { const x = await a.dat('longho', v2.van, cua); assert.equal(x.st, 400); assert.match(x.j.error, loi); }
  assert.equal(a.chip(), truoc, 'lenh bi tu choi khong tru chip');
  assert.equal((await a.dat('longho', v2.van, { d: 5000 })).st, 200);
  assert.equal((await a.dat('longho', v2.van, { d: 5000 })).st, 400, 'cong don qua muc toi da');
  assert.equal(a.chip(), truoc - 5000);
  assert.deepEqual(m.app.casino.kiem(), []);
});

test('LIVE: không có đường quản trị, không có bảng, không gửi mức; gói LIVE không chứa tệp nào của phần này', async t => {
  const m = await mo(t, { tao: create }), a = await m.nguoi('lan_1', 100000), tab = await a.ngoi('longho'), v = await tab.cho('van');
  assert.equal(v.muc, undefined); assert.equal((await m.khach()('GET', 'live')).j.ban[0].muc, undefined);
  assert.equal(m.app.routes['GET /api/admin/mucban'], undefined); assert.equal(m.app.routes['POST /api/admin/mucban'], undefined);
  assert.equal(m.app.q("SELECT 1 FROM sqlite_master WHERE name = 'mb_muc'").get(), undefined);
  assert.equal((await a.dat('longho', v.van, { d: 10 })).st, 200, 'LIVE giu nguyen: chi muc chung');
  assert.deepEqual([...TRANG, ...G, ...MAYCHU].filter(f => /mucban/.test(f)), []);
  for (const f of [...TRANG, ...G.map(x => 'g/' + x), ...MAYCHU].filter(f => /\.(js|html)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), /mucban|mb_muc/, f);
});

// ---- Giao dien: sanh va ban nhan muc tu may chu ----
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
function sanh(tin) {
  const g = load('g/ban.js', 'g/so.js'), pt = {}, nghe2 = {};
  const o = k => pt[k] ??= { innerHTML: '', textContent: '', dataset: {}, style: { removeProperty() {} }, setAttribute() {}, focus() {}, insertAdjacentHTML(_, h) { this.html = h; o('.lvc-day').innerHTML = h; } };
  Object.assign(g.ctx, { AbortController, setInterval() {}, addEventListener: (ten, f) => { nghe2[ten] = f; }, lay: o, fetch: async () => ({ ok: true, status: 200, json: async () => ({ ban: Object.keys(MUC_BAN).map(id => ({ id, pha: 'nghi', n: 0, cau: [], muc: tin.muc[id] })), toi: null }) }), localStorage: { getItem: () => null, setItem() {} }, taiKhoan: { nguoi: () => null } });
  Object.assign(g.ctx.document, { documentElement: { dataset: { api: '' } }, getElementById: o, activeElement: null, querySelector: o, addEventListener: (ten, f) => { nghe2[ten] = f; } });
  g.run('var tab = "game", cat = "all", onlyFav = false, lobby = () => {}, leave = () => {}');
  g.run(doc('g/live.js').replaceAll("$('", "lay('"));
  return { ve: async () => { g.run('lobby()'); await cho(5); }, day: () => o('.lvc-day').innerHTML, o, hoi: async () => { nghe2.online(); await cho(5); }, loc: v => nghe2.change({ target: { id: 'lvMuc', value: String(v) } }) };
}

test('sảnh: ô bàn và bộ lọc mức theo số máy chủ gửi, đổi mức thì vẽ lại', async () => {
  const tin = { muc: { ...MUC_BAN, longho: [500, 2000] } }, s = sanh(tin);
  await s.ve(); assert.match(s.day(), /data-lvo="longho"[\s\S]*?500 - 2000 chip/);
  s.loc(1000); assert.match(s.day(), /data-lvo="longho"/);
  s.loc(10000); assert.doesNotMatch(s.day(), /data-lvo="longho"/);
});

test('sảnh: mọi bàn về cùng mức thì bỏ lọc, ô chọn cũng về "Mọi mức cược"', async () => {
  const tin = { muc: { ...MUC_BAN } }, s = sanh(tin); await s.ve();
  s.o('lvMuc').value = '10000'; s.loc(10000); assert.match(s.day(), /data-lvo="longho"/);
  for (const k in tin.muc) tin.muc[k] = [10, 1000];
  await s.hoi(); assert.equal(s.o('lvMuc').hidden, true); assert.match(s.day(), /data-lvo="longho"/);
  assert.equal(String(s.o('lvMuc').value), '0', 'ô chọn còn ghi mức cũ trong khi không lọc');
});

// Man ban chay that (vao, apMuc, dat, moNap) tren DOM gia; so lieu sanh va goi chup lay tu may chu that
async function ban(id, sanhMay, chup, { chip = 1e8 } = {}) {
  const g = load('g/ban.js', 'g/so.js', 'g/tile.js'), pt = {}, nghe = {}, sk = {}, hop = [];
  const the = () => ({ innerHTML: '', textContent: '', className: '', dataset: {}, style: { removeProperty() {} }, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute(k, v) { this[k] = v; }, focus() {}, showModal() { this.open = true; }, insertAdjacentHTML() {}, querySelectorAll: () => [], querySelector() { return this.con ??= the(); } });
  const o = k => pt[k] ??= the();
  let veRoi, nutChip = [], nutCua = [];
  const nut = () => { const h = o('body').innerHTML; if (h === veRoi) return; veRoi = h;
    nutChip = [...h.matchAll(/<button data-lvchip="(\d+)"( data-tu)?[^>]*aria-pressed="(\w+)"[^>]*>([^<]*)</g)].map(x => Object.assign(the(), { dataset: { lvchip: x[1], ...(x[2] && { tu: '' }) }, 'aria-pressed': x[3], textContent: x[4] }));
    nutCua = [...h.matchAll(/data-cua="(\w+)"/g)].map(x => Object.assign(the(), { dataset: { cua: x[1] } })); };
  Object.assign(g.ctx, { AbortController, setInterval: () => 0, lay: o, anhDuong: () => 'x.webp', hoiCuoc: (...a) => hop.push(a), taiKhoan: { nguoi: () => ({ id: 1, name: 'An' }), chuyen: async () => ({ ok: false }) },
    fetch: async () => ({ ok: true, status: 200, json: async () => structuredClone(sanhMay) }), EventSource: class { addEventListener(t, f) { sk[t] = f; } close() {} } });
  Object.assign(g.ctx.document, { documentElement: { dataset: { api: '' } }, getElementById: o, activeElement: null, querySelector: o, querySelectorAll: s => { nut(); return s === '.lvr [data-lvchip]' ? nutChip : s === '.lvr [data-cua]' ? nutCua : []; }, addEventListener: (t, f) => { if (t === 'click') nghe.click = f; } });
  g.run('var tab = "game", cat = "all", onlyFav = false, lobby = () => {}, leave = () => {}'); g.run(`var NGU = "vi", sfx = () => {}, rung = () => {}; w.chip = ${chip}`);
  g.run(doc('g/live.js').replaceAll("$('", "lay('"));
  g.run('lobby()'); await cho(5);
  nghe.click({ target: { closest: () => ({ dataset: { live: id } }) } });
  const luc = () => { nut(); return { chip: nutChip.slice(0, -1).map(x => [+x.dataset.lvchip, !!x.disabled, String(x['aria-pressed'])]), tu: nutChip.at(-1) }; };
  const html = o('body').innerHTML;
  const gui = (t, d) => sk[t]({ data: JSON.stringify(d) });
  return { html, luc, hop, o, gui, vao: () => { if (chup) { gui('chup', { ...chup, pha: 'dat', con: 9000 }); gui('toi', { uid: 1, chip: 2e7, cua: {}, dat: 0, treo: false }); } }, cua: k => nutCua.find(x => x.dataset.cua === k).onclick(), tong: () => o('.lvr #lvTong').textContent, tin: () => o('lvTin').textContent };
}
async function tuMayChu(t, tao, id, dat) {
  const m = await mo(t, { tao });
  if (dat) assert.equal((await doi(await m.quan('sep'), dat)).st, 200);
  const a = await m.nguoi('lan_1', 100000), tab = await a.ngoi(id);
  return { sanh: (await m.khach()('GET', 'live')).j, chup: await tab.cho('chup') };
}

for (const [moi, tao] of [['LIVE', create], ['DEV', taoDev]]) test(`${moi}: vào Baccarat lần đầu, chip và hộp tự đặt theo mức máy chủ gửi`, async t => {
  // muc mac dinh nay la 10: DEV dat rieng 10.000 de van kiem duong khoa chip duoi muc
  const m = await tuMayChu(t, tao, 'baccarat', moi === 'DEV' ? { baccarat: [10000, 1e9] } : undefined), b = await ban('baccarat', m.sanh, m.chup);
  if (moi === 'DEV') {
    assert.match(b.html, /data-lvchip="10000" data-tu[^>]*aria-pressed="true"[^>]*>10k</, 'ngay tu HTML dau tien');
    b.vao(); const x = b.luc();
    assert.ok(x.chip.every(([, khoa]) => khoa)); assert.ok(!x.tu.disabled); assert.equal(x.tu['aria-pressed'], 'true'); assert.equal(x.tu.textContent, '10k');
    x.tu.onclick(); assert.deepEqual([hop1(b)[0], hop1(b)[3], hop1(b)[4]], [10000, 10000, 1e9]);
    b.cua('p'); assert.equal(b.tong(), 'Đặt 10000');
  } else {
    b.vao(); const x = b.luc();
    assert.deepEqual(x.chip, [10, 50, 100, 500, 1000, 5000].map(n => [n, false, String(n === 10)]), 'LIVE: khong khoa chip nao'); assert.ok(!x.tu.disabled);
    x.tu.onclick(); assert.deepEqual([hop1(b)[3], hop1(b)[4]], [10, 1e9]);
    b.cua('p'); assert.equal(b.tong(), 'Đặt 10');
  }
});
const hop1 = b => b.hop.at(-1);

test('LIVE: sảnh hiện đúng khoảng máy chủ LIVE nhận, không phải mức của DEV', async t => {
  const m = await tuMayChu(t, create, 'longho'), b = await ban('longho', m.sanh, null);
  const day = b.o('.lvc-day').innerHTML + b.o('lobby').innerHTML;
  assert.doesNotMatch(JSON.stringify([m.sanh, m.chup]), /"muc"/);
  assert.match(b.luc().chip.map(x => x[1]).join(), /^(false,?){6}$/);
});

test('DEV: mức tối đa khóa chip lớn hơn, kẹp chip, chặn đặt và Đặt lại quá trần; ván mới theo mức mới', async t => {
  const m = await tuMayChu(t, taoDev, 'xocdia', { xocdia: [50, 120] }), b = await ban('xocdia', m.sanh, m.chup);
  b.vao(); let x = b.luc();
  assert.deepEqual(x.chip, [[10, true, 'false'], [50, false, 'true'], [100, false, 'false'], [500, true, 'false'], [1000, true, 'false'], [5000, true, 'false']]);
  x.tu.onclick(); assert.deepEqual([hop1(b)[3], hop1(b)[4]], [50, 120]);
  b.cua('chan'); b.cua('le'); assert.equal(b.tong(), 'Đặt 100');
  b.cua('chan'); assert.equal(b.tong(), 'Đặt 100', 'qua tran thi khong gom vao lenh'); assert.equal(b.tin(), 'Mỗi ván đặt tối đa 120 chip.');
  b.gui('toi', { uid: 1, chip: 1e6, cua: { chan: 100 }, dat: 100, treo: false, van: m.chup.van });
  b.gui('van', { van: m.chup.van + 1, con: 9000, lau: 9000, n: 1, roi: [], muc: [200, 5000] });
  x = b.luc(); assert.deepEqual(x.chip.map(c => c[1]), [true, true, true, false, false, false]); assert.equal(x.chip[3][2], 'true', 'chip cu duoi muc: chon lai 500');
  b.o('lvLai').onclick(); assert.equal(b.tong(), 'Đặt 0'); assert.match(b.tin(), /từ 200 chip/);
});

test('DEV: hộp tự đặt mở từ ván trước, ván mới nâng mức thì số cũ không được giữ làm chip đang chọn', async t => {
  const m = await tuMayChu(t, taoDev, 'xocdia', { xocdia: [50, 5000] }), b = await ban('xocdia', m.sanh, m.chup);
  b.vao(); b.luc().tu.onclick(); const xong = b.hop.at(-1)[2];
  b.gui('van', { van: m.chup.van + 1, con: 9000, lau: 9000, n: 1, roi: [], muc: [200, 5000] });
  xong(60); const x = b.luc(), chon = [...x.chip.filter(c => c[2] === 'true').map(c => c[0]), ...(String(x.tu['aria-pressed']) === 'true' ? [+x.tu.dataset.lvchip] : [])];
  assert.deepEqual(chon, [500]);
  b.cua('chan'); assert.equal(b.tong(), 'Đặt 500');
});

test('DEV: ô mang chip vào bàn gợi ý ít nhất bằng mức tối thiểu khi ví đủ', async t => {
  const m = await tuMayChu(t, taoDev, 'baccarat', { baccarat: [10000, 1e9] });
  for (const [vi, goiY] of [[1e8, 10000], [500, 500]]) {
    const b = await ban('baccarat', m.sanh, m.chup, { chip: vi }); b.o('lvNap').querySelectorAll = () => [];
    b.vao(); b.gui('toi', { uid: 1, chip: 0, cua: {}, dat: 0, treo: false }); b.o('lvVi').onclick();
    assert.match(b.o('lvNap').innerHTML, new RegExp(`id="lvSo"[^>]*value="${goiY}"`), String(vi));
  }
});

test('nút chip bị khóa có kiểu riêng', () => { assert.match(doc('g/live.css'), /\.lv-chip button:disabled\{[^}]*opacity[^}]*grayscale/); });

// Ban VIP (chi DEV): nut muc va muc mac dinh theo goi chup
test('DEV: bàn VIP lấy mức từ máy chủ, không còn gửi 100 hay 10 bị từ chối; không đặt quá trần', async () => {
  const gui = [], sk = {}, o = new Map(), the = () => ({ textContent: '', innerHTML: '', dataset: {}, classList: { toggle() {} }, toggleAttribute() {}, querySelector() { return this.con ??= the(); } });
  const nutD = Object.assign(the(), { dataset: { cua: 'd' } }), mucNut = [10, 100, 1000, 10000].map(n => Object.assign(the(), { dataset: { muc: String(n) } })), bao = [];
  const c = { $: id => { if (id === 'ban' && !o.has('trang')) return null; if (!o.has(id)) o.set(id, the()); return o.get(id); }, api: async (p, b) => { if (p === 'nr/vip') return { vip: { ban: true } }; gui.push(b); return { van: b.van, chip: 1, cua: b.cua, dat: b.cua.d }; }, fmt: String, bao: x => bao.push(x), loiTrang: e => { throw e; },
    crypto: require('node:crypto').webcrypto, AbortSignal, setInterval() {}, setTimeout, clearTimeout, fetch: async () => ({ json: async () => ({ van: 1, camKet: 'a'.repeat(64) }) }),
    document: { querySelectorAll: s => s === '[data-cua]' ? [nutD] : s === '[data-muc]' ? mucNut : [] }, localStorage: { getItem: () => null, setItem() {} }, EventSource: class { addEventListener(t, f) { sk[t] = f; } close() {} } };
  require('node:vm').runInNewContext(doc('banvip-web.js'), c); await cho(10);
  sk.chup({ data: JSON.stringify({ pha: 'dat', van: 1, con: 9000, kq: null, cau: [], muc: [1000, 150000] }) }); await cho(10);
  assert.deepEqual(mucNut.map(b => [+b.dataset.muc, b.hidden]), [[1000, false], [10000, false], [100000, false], [1000000, true]]);
  nutD.onclick(); await cho(10); assert.deepEqual(gui.map(x => x.cua), [{ d: 1000 }]);
  mucNut[2].onclick(); nutD.onclick(); await cho(10); mucNut[2].onclick(); nutD.onclick(); await cho(10);
  assert.equal(gui.length, 2); assert.equal(bao.at(-1), 'Mỗi ván đặt tối đa 150000 chip.');
  // Muc it nhat doi 1.000 thanh 3.000 luc dang chon 10.000: khong con nut 10.000 thi ve 3.000, khong dat tiep muc cu
  mucNut[1].onclick(); sk.van({ data: JSON.stringify({ van: 2, con: 9000, muc: [3000, 150000] }) }); await cho(10);
  assert.deepEqual(mucNut.map(b => +b.dataset.muc), [3000, 30000, 300000, 3000000]); nutD.onclick(); await cho(10); assert.deepEqual({ ...gui.at(-1).cua }, { d: 3000 });
  mucNut[1].onclick(); sk.van({ data: JSON.stringify({ van: 3, con: 9000, muc: [3000, 150000] }) }); await cho(10); nutD.onclick(); await cho(10); assert.deepEqual({ ...gui.at(-1).cua }, { d: 30000 }, 'mức còn nút thì giữ');
});

test('trang quản trị (DEV): vẽ bảng, chỉ gửi bàn đã đổi, số bằng mặc định thì xóa mức riêng, chặn min > max', async t => {
  const m = await mo(t), chu = await m.quan('sep'); assert.equal((await doi(chu, { sicbo: [200, 400] })).st, 200);
  const nghe = {}, o = new Map(), gui = [], loi = { textContent: '' };
  const oNhap = (id, i) => { const k = `[data-mb="${id}"][data-i="${i}"]`; if (!o.has(k)) o.set(k, { value: '' }); return o.get(k); };
  const c = { pages: {}, TRANG_CAN: {}, NUT_GHI: [], O_NHAP: [], esc: String, num: String, note() {}, render: async () => {}, table: (h, rows) => rows.join(''),
    api: async (p, b) => { if (b) gui.push(b); const r = await chu(b ? 'POST' : 'GET', 'admin/' + p, b); if (r.st !== 200) throw new Error(r.j.error); return r.j; },
    document: { createElement: () => ({ dataset: {} }), querySelector: s => { const k = /data-mb="(\w+)"\]\[data-i="(\d)/.exec(s); return k ? oNhap(k[1], k[2]) : { after() {} }; }, addEventListener: (ten, f) => { nghe[ten] = f; } } };
  require('node:vm').runInNewContext(doc('dev/mucban-quantri.js'), c);
  const html = await c.pages.mucban(); for (const [, id, i, v] of html.matchAll(/data-mb="(\w+)" data-i="(\d)" value="(\d+)"/g)) oNhap(id, i).value = v;
  assert.equal(o.size, 20); assert.equal(oNhap('sicbo', 0).value, '200'); assert.equal(c.TRANG_CAN.mucban, 'GET mucban');
  const luu = () => nghe.submit({ preventDefault() {}, target: { id: 'mbForm', elements: { reason: { value: LY } }, querySelector: s => s === '.err' ? loi : {} } });
  await luu(); assert.equal(loi.textContent, 'Chưa đổi gì.');
  oNhap('longho', 0).value = '9000'; oNhap('longho', 1).value = '100'; await luu(); assert.match(loi.textContent, /Rồng Hổ: mức tối đa/); assert.equal(gui.length, 0);
  oNhap('longho', 1).value = '20000';
  nghe.click({ target: { closest: () => ({ dataset: { mbmd: 'sicbo' } }) } }); await luu();
  assert.deepEqual(JSON.parse(JSON.stringify(gui)), [{ doi: { longho: [9000, 20000], sicbo: null }, reason: LY }]);
  assert.deepEqual((await chu('GET', 'admin/mucban')).j.ban.map(b => b.muc), [[9000, 20000], MUC_BAN.baccarat, MUC_BAN.roulette, MUC_BAN.sicbo, MUC_BAN.xocdia, MUC_BAN.longhoni, ...Object.values(MUC_VONG)]);
});
