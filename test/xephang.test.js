// Hang doi bam mat khau (server.js taoHang): nhieu nguoi dang ky cung luc thi xep hang, dang nhap duoc uu tien, mot mang khong chiem het hang
const { xoaSau } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { EventEmitter } = require('node:events');
// Giu bam: khi giu la mang thi lan bam mat khau xong van chua bao xong, nen hang doi dung yen cho toi khi nha(). Phai gan truoc khi nap server.js
const crypto = require('node:crypto'), scryptGoc = crypto.scrypt; let giu = null; const nha = () => { const l = giu ?? []; giu = null; l.forEach(f => f()); };
crypto.scrypt = (...a) => { const xong = a.pop(); return scryptGoc(...a, (...kq) => giu ? giu.push(() => xong(...kq)) : xong(...kq)); };
const { create, taoHang } = require('../server.js'), nghi = ms => new Promise(r => setTimeout(r, ms));

// Viec gia: chay(ten) dung cho toi khi goi xong(); chay ghi lai thu tu bat dau
function gia(o = {}) {
  const thu = [], cho = [], h = taoHang(ten => { thu.push(ten); return new Promise(ok => cho.push(ok)); }, { dongThoi: 1, ...o });
  return { h, thu, het: async () => { for (let i = 0; i < 200; i++) { await nghi(0); if (!cho.length) break; cho.splice(0).forEach(f => f()); } } };
}
test('thu tu: cung mang thi ai truoc duoc truoc, moi mang mot luot; dang nhap va quan tri truoc dang ky nhung dang ky khong bi bo doi', async () => {
  const { h, thu, het } = gia(); const v = [h.them('dk', 'x', 'dau')];
  for (const [l, m, t] of [['dk', 'a', 'a1'], ['dk', 'a', 'a2'], ['dk', 'a', 'a3'], ['dk', 'b', 'b1'], ['dk', 'c', 'c1']]) v.push(h.them(l, m, t));
  await het(); await Promise.all(v); assert.deepEqual(thu, ['dau', 'a1', 'b1', 'c1', 'a2', 'a3']);
  const g = gia(), u = [g.h.them('dk', 'x', 'dau')]; for (let i = 0; i < 20; i++) u.push(g.h.them('dk', 'k' + i, 'dk'), g.h.them('dn', 'n' + i, 'dn'), ...(i < 3 ? [g.h.them('qt', 'q', 'qt')] : []));
  await g.het(); await Promise.all(u); const dau = g.thu.slice(1, 16); assert.ok(dau.filter(x => x === 'dk').length >= 2, String(dau)); assert.ok(dau.filter(x => x === 'dk').length <= 4, String(dau)); assert.ok(dau.slice(0, 7).filter(x => x === 'qt').length === 3, String(dau));
});
test('tran: mot mang cho qua muc thi 503 kem so giay, mang khac van vao; cho lau qua thi khong nhan dang ky them nhung van nhan dang nhap; dong trang thi bo khoi hang', async () => {
  const { h, thu, het } = gia({ choToiDa: 5000 }), v = [h.them('dk', 'x', 'dau'), h.them('dk', 'y', 0)], lang = p => p.catch(() => {});
  v.push(h.them('dk', 'a', 1, { toiDa: 2 }), h.them('dk', 'a', 2, { toiDa: 2 })); await assert.rejects(async () => h.them('dk', 'a', 3, { toiDa: 2 }), e => e.status === 503 && e.extra.cho >= 1); v.push(h.them('dk', 'b', 4, { toiDa: 2 }));
  let n = 0; for (; n < 1000; n++) { try { h.xem('dk', 'm' + n); } catch (e) { assert.equal(e.status, 503); break; } v.push(lang(h.them('dk', 'm' + n, 'lap'))); } assert.ok(n > 5 && n < 1000, String(n)); // moi viec uoc 100 ms
  const res = new EventEmitter(); const bo = h.them('dn', 'z', 'bo', { res }); v.push(h.them('dn', 'y', 'dang nhap')); res.emit('close'); await assert.rejects(bo, /đóng/);
  await het(); await Promise.all(v); assert.ok(!thu.includes('bo')); assert.ok(thu.indexOf('dang nhap') < 4, String(thu.slice(0, 6)));
});

test('mot minh thi mot mang (4G, quan chung mot IPv4) duoc dung cho trong toi 100; co mang khac cho hay hang gan day thi siet ve muc rieng; mang nho khong bi mang lon chan', async () => {
  const dem = (h, mang, n, l = 'dn') => { let vao = 0; const ds = []; for (let i = 0; i < n; i++) try { ds.push(h.them(l, mang, mang + i, { toiDa: 30 })); vao++; } catch (e) { assert.equal(e.status, 503); } return [vao, ds]; };
  const { h, thu, het } = gia({ choToiDa: 1e6 }), [lon, a] = dem(h, 'lon', 150); assert.equal(lon, 101, '1 đang băm, 100 chờ');
  // Mang nho toi sau van vao het va xen ke tung luot mot, khong phai doi 100 lenh cua mang lon; mang lon luc nay khong them duoc
  const [nho, b] = dem(h, 'nho', 5); assert.equal(nho, 5); assert.equal(dem(h, 'lon', 5)[0], 0); await het(); await Promise.all([...a, ...b]);
  assert.ok(thu.indexOf('nho4') <= 11, String(thu.slice(0, 14))); assert.equal(thu.length, 106);
  // Co nguoi cho truoc: mang lon chi duoc 30
  const g = gia({ choToiDa: 1e6 }), c = [g.h.them('dn', 'x', 'x'), g.h.them('dk', 'khac', 'k')], [ba, d] = dem(g.h, 'lon', 150); assert.equal(ba, 30); await g.het(); await Promise.all([...c, ...d]);
  // Hang gan day (uoc cho qua 4/5 muc toi da) thi mot minh cung bi siet, chua cho cho mang khac: uoc 100 ms moi viec, 10 giay
  const k = gia({ choToiDa: 1e4 }), [gan, e] = dem(k.h, 'lon', 150); assert.ok(gan > 70 && gan <= 82, String(gan)); assert.equal(dem(k.h, 'nho', 5)[0], 5); k.het();
});

async function mo(t, limits) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xh-')), app = create({ dir, proxy: true, limits }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`, ag = new http.Agent({ keepAlive: true, maxSockets: 400 }); t.after(() => ag.destroy());
  return { app, goi: (p, body, ip, ck = '') => new Promise((ok, no) => { const r = http.request({ host: '127.0.0.1', port, method: body ? 'POST' : 'GET', path: '/api/' + p, agent: ag, headers: { origin, 'content-type': 'application/json', 'x-forwarded-for': ip, cookie: ck } }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ st: s.statusCode, j: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); }); r.on('error', no); r.end(JSON.stringify(body)); }) };
}
test('120 nguoi dang ky cung luc tu nhieu mang: ai cung duoc; nguoi dang nhap giua luc do khong phai cho het hang', async t => {
  const m = await mo(t), pass = 'mat-khau-thu-1'; assert.equal((await m.goi('register', { name: 'co_san', pass }, '9.9.9.9')).st, 200);
  let xong = 0; const dk = Array.from({ length: 120 }, (_, i) => m.goi('register', { name: 'dong_' + i, pass }, `10.${i}.1.1`).then(r => { xong++; return r; })); await nghi(300);
  const dn = await m.goi('login', { name: 'co_san', pass }, '9.9.9.8'), luc = xong; assert.equal(dn.st, 200); assert.ok(luc < 90, `dang nhap xong khi da dang ky ${luc}/120`);
  const r = await Promise.all(dk); assert.deepEqual(r.filter(x => x.st !== 200), []); assert.equal(m.app.q('SELECT COUNT(*) n FROM players').get().n, 121);
  assert.equal((await m.goi('login', { name: 'dong_7', pass }, '8.8.8.8')).st, 200); assert.equal((await m.goi('login', { name: 'dong_7', pass: 'sai-mat-khau' }, '8.8.8.8')).st, 401);
});
test('hang day: bi tu choi thi khong mat luot dang ky hay luot dang nhap, thu lai la duoc', async t => {
  const m = await mo(t, { bamMang: 1, register: 6, login: 6, loginIp: 6 }), pass = 'mat-khau-thu-1', ip = '7.7.7.7', con = new Set(['mot_1', 'mot_2', 'mot_3', 'mot_4', 'mot_5', 'mot_6']); let tu = 0;
  const lam = async (goi, ds) => { for (let i = 0; i < 100 && ds.size; i++) await Promise.all([...ds].map(async n => { const r = await goi(n); if (r.st === 200) ds.delete(n); else { tu++; assert.equal(r.st, 503, JSON.stringify(r.j)); assert.ok(r.j.cho >= 1); await nghi(30); } })); assert.equal(ds.size, 0); };
  const ten = [...con]; await Promise.all(Array.from({ length: 6 }, (_, i) => m.goi('register', { name: 'nen_' + i, pass }, `6.6.${i}.6`)).concat(lam(n => m.goi('register', { name: n, pass }, ip), con))); assert.ok(tu > 0);
  tu = 0; await Promise.all(Array.from({ length: 8 }, (_, i) => m.goi('login', { name: 'nen_' + i % 6, pass }, `6.7.${i}.6`)).concat(lam(n => m.goi('login', { name: n, pass }, ip), new Set(ten)))); assert.ok(tu > 0);
});

test('tran lien tuc tu nhieu mang vao dang nhap thuong khong khoa duoc quan tri; tran vao dang nhap quan tri khong khoa nguoi choi, va dia chi quan tri da tung vao van vao duoc, ke ca khi ke pha go dung ten quan tri', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xh2-')); xoaSau(t, dir); const { setAdmin } = require('../server.js'), pass = 'mat-khau-thu-1';
  const chay = async f => { const app = create({ dir, proxy: true }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const port = app.server.address().port, origin = `http://127.0.0.1:${port}`, ag = new http.Agent({ keepAlive: true, maxSockets: 3000 });
    // Windows: 2500 khach cung noi thi hang cho cua he dieu hanh day, tu choi ngay (ECONNREFUSED). Lenh chua toi may chu nen noi lai; loi khac van tinh la hong
    const goi = async (p, body, ip) => { for (let i = 0; ; i++) { const r = await goi1(p, body, ip); if (r.loi !== 'ECONNREFUSED' || i >= 40 || !dang) return r; await nghi(25); } };
    const goi1 = (p, body, ip) => new Promise(ok => { const t0 = performance.now(), r = http.request({ host: '127.0.0.1', port, method: 'POST', path: '/api/' + p, agent: ag, headers: { origin, 'content-type': 'application/json', 'x-forwarded-for': ip } }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ st: s.statusCode, j: JSON.parse(d), ms: performance.now() - t0 })); s.on('close', () => ok({ st: 0 })); }); r.on('error', e => ok({ st: 0, loi: e.code })); r.end(JSON.stringify(body)); });
    let k = 0, dang = true; const ngap = async (p, ten) => { // giu hang luon day tu nhieu mang; tra ve ham dung. 2500 khach: hang day khi uoc cho qua 25 giay, may nhanh thi 1000 khach khong du
      let day = 0; const l = Array.from({ length: 2500 }, async (_, z) => { while (dang) { const i = k++, r = await goi(p, { name: ten && z % 2 ? ten : 'k' + i, pass: 'sai-mat-khau' }, `2001:db8:${(i >> 16).toString(16)}:${(i & 65535).toString(16)}::1`); if (r.st === 503) day++; if (r.st !== 401) await nghi(150); } });
      for (let i = 0; i < 1500 && day < 50; i++) await nghi(10); assert.ok(day >= 50, 'hàng chưa đầy'); return () => { dang = false; ag.destroy(); return Promise.all(l); };
    };
    try { await f({ app, goi, ngap }); } finally { dang = false; ag.destroy(); await app.close(); } };
  await chay(async ({ app, goi, ngap }) => {
    await setAdmin(app, 'sep', pass); assert.equal((await goi('register', { name: 'co_san', pass }, '9.9.9.1')).st, 200); const thoi = await ngap('login');
    const r = await goi('admin/login', { name: 'sep', pass }, '9.8.1.1'); assert.equal(r.st, 200, `quản trị ở mạng chưa từng vào: ${JSON.stringify(r)}`); await thoi();
  });
  // May khoi dong lai van nho dia chi quan tri tu nhat ky
  await chay(async ({ goi, ngap }) => {
    const thoi = await ngap('admin/login', 'sep'); const r = await goi('admin/login', { name: 'sep', pass }, '9.8.1.1'); assert.equal(r.st, 200, `địa chỉ đã từng vào: ${JSON.stringify(r)}`);
    const la = await goi('admin/login', { name: 'sep', pass: 'sai-mat-khau' }, '9.7.7.7'); assert.ok([401, 429, 503].includes(la.st)); assert.ok(!/9\.8\.1/.test(JSON.stringify([r.j, la.j])));
    const p = await goi('login', { name: 'co_san', pass }, '9.9.9.1'); assert.equal(p.st, 200, `người chơi khi kẻ phá tràn vào đăng nhập quản trị: ${JSON.stringify(p)}`); await thoi();
  });
});
test('doi mat khau, xoa tai khoan khi hang day: 503 thi khong mat luot thu, theo dung mang cua khach', async t => {
  const m = await mo(t, { bamMang: 1, login: 2 }), pass = 'mat-khau-thu-1', ip = '5.5.5.5'; const r0 = await m.goi('register', { name: 'doi_mk', pass }, ip); assert.equal(r0.st, 200);
  // Hang dung yen; mang khac dang cho thi mang nay chi duoc 1 cho. Gui dang nhap tu mang nay toi khi co lenh bi 503: hang chac chan da day va con day toi luc nha()
  // Lenh lot vao hang thi se cho mai: 30 giay la tu nha, de test hong chu khong treo
  giu = []; const hen = setTimeout(nha, 30000); t.after(() => { clearTimeout(hen); nha(); }); const nen = Array.from({ length: 11 }, (_, k) => m.goi('login', { name: 'khong_co_' + k, pass }, `4.4.${k}.4`)); let day = false;
  for (let k = 0, het = Date.now() + 20000; !day && Date.now() < het; k++) { nen.push(m.goi('login', { name: 'cung_mang_' + k, pass }, ip).then(r => { day ||= r.st === 503; })); await nghi(20); }
  assert.ok(day, 'hàng chưa đầy');
  // Qua so lan thu (login: 2) ma van chi la 503, khong phai 429
  for (let i = 0; i < 4; i++) { const r = await m.goi('matkhau', { uid: r0.j.user.id, cu: 'sai-mat-khau-1', moi: 'mat-khau-moi-22' }, ip, r0.ck); assert.equal(r.st, 503, JSON.stringify(r.j)); }
  nha(); await Promise.all(nen);
  const d = await m.goi('matkhau', { uid: r0.j.user.id, cu: pass, moi: 'mat-khau-moi-22' }, ip, r0.ck); assert.equal(d.st, 200, JSON.stringify(d.j));
});

test('60 nguoi dang nhap DUNG cung luc tu mot IPv4: khong ai bi bao doi 15 phut, thu lai theo so giay thi ai cung vao; do mat khau song song van chi duoc 30 lan moi mang', async t => {
  const m = await mo(t), pass = 'mat-khau-thu-1', ip = '6.6.6.6', ds = Array.from({ length: 60 }, (_, i) => 'quan_' + i); const dk = await Promise.all(ds.map((name, i) => m.goi('register', { name, pass }, `3.3.${i}.3`))); assert.ok(dk.every(r => r.st === 200));
  let dau = 0, cho = 0; await Promise.all(ds.map(async name => { for (let i = 0; i < 40; i++) { const r = await m.goi('login', { name, pass }, ip); if (r.st === 200) { dau += i === 0; return; } assert.equal(r.st, 503, JSON.stringify(r.j)); assert.ok(r.j.cho >= 1 && r.j.cho <= 15); cho++; await nghi(r.j.cho * 60); } assert.fail(name + ' khong vao duoc'); }));
  assert.ok(dau >= 30 && cho > 0, `${dau} ${cho}`);
  // Do song song: dung 30 lan bam, phan con lai 503 roi 429; dung mat khau luc nay cung bi chan
  const sai = () => Promise.all(Array.from({ length: 80 }, (_, i) => m.goi('login', { name: 'quan_' + i % 60, pass: 'sai-mat-khau' }, '6.6.6.7'))), l = [...await sai(), ...await sai(), ...await sai()], n = s => l.filter(r => r.st === s).length;
  assert.equal(n(401), 30); assert.ok(n(503) > 0 && n(429) > 0); assert.equal(n(401) + n(503) + n(429), 240); assert.equal((await m.goi('login', { name: 'quan_1', pass }, '6.6.6.7')).st, 429); assert.equal((await m.goi('login', { name: 'quan_1', pass }, '6.6.6.8')).st, 200);
});
test('mang quan tri quen het han sau 30 ngay ke ca khi may khong mo lai', async t => {
  const m = await mo(t, { loginName: 2 }), { setAdmin } = require('../server.js'), pass = 'mat-khau-thu-1', vao = (ip, p = pass) => m.goi('admin/login', { name: 'sep', pass: p }, ip).then(r => r.st), that = Date.now; t.after(() => { Date.now = that; }); await setAdmin(m.app, 'sep', pass);
  assert.equal(await vao('9.1.1.1'), 200); const pha = async () => { for (const i of [2, 3, 4]) await vao('9.1.2.' + i, 'sai-mat-khau'); };
  await pha(); assert.equal(await vao('9.1.3.1'), 429, 'mang la: dinh tran theo ten'); assert.equal(await vao('9.1.1.1'), 200, 'mang quen');
  Date.now = () => that() + 31 * 864e5; await pha(); assert.equal(await vao('9.1.1.1'), 429, 'qua 30 ngay thi la mang la');
  Date.now = () => that() + 31 * 864e5 + 16 * 60000; assert.equal(await vao('9.1.1.1'), 200); await pha(); assert.equal(await vao('9.1.1.1'), 200, 'vao lai thi quen lai');
});

test('phien khong con nguoi choi (du lieu lech) khong lam may chu loi hay khong mo duoc', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xh-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const dau = create({ dir }), het = Date.now() + 864e5;
  dau.q("INSERT INTO sessions(token, kind, uid, expires, seen, ip) VALUES('mo-coi', 'p', 987654, ?, ?, '9.4.1.1')").run(het, Date.now()); await dau.close();
  const lai = create({ dir }); assert.equal(lai.q("SELECT COUNT(*) n FROM sessions WHERE uid = 987654").get().n, 1); await lai.close();
});
test('nguoi choi: mang quen con khi phien con dung qua 30 ngay, het khi doi mat khau', async t => {
  const m = await mo(t, { loginName: 2 }), pass = 'mat-khau-thu-1', moi = 'mat-khau-thu-2', that = Date.now; t.after(() => { Date.now = that; });
  const vao = (ip, p = pass) => m.goi('login', { name: 'chu_that', pass: p }, ip), pha = async () => { for (const i of [2, 3, 4]) await vao(`9.3.9.${i}`, 'sai-mat-khau'); };
  const r = await m.goi('register', { name: 'chu_that', pass }, '9.3.1.1'); assert.equal(r.st, 200);
  Date.now = () => that() + 29 * 864e5; assert.equal((await m.goi('state', undefined, '9.3.1.1', r.ck)).st, 200);
  Date.now = () => that() + 31 * 864e5; await pha(); assert.equal((await vao('9.3.5.1')).st, 429); const x = await vao('9.3.1.1'); assert.equal(x.st, 200, 'phiên còn dùng tới ngày 29');
  assert.equal((await m.goi('matkhau', { uid: x.j.user.id, cu: pass, moi }, '9.3.6.1', x.ck)).st, 200);
  await pha(); assert.equal((await vao('9.3.1.1', moi)).st, 429, 'đổi mật khẩu thì mạng cũ thành lạ'); assert.equal((await vao('9.3.6.1', moi)).st, 200, 'mạng vừa đổi mật khẩu');
});
test('nguoi choi: mang la go sai du tran theo ten thi chu that o mang quen van vao duoc, mang quen van chi duoc sai it lan', async t => {
  const m = await mo(t, { loginName: 4, login: 3 }), pass = 'mat-khau-thu-1', vao = (ip, p = pass) => m.goi('login', { name: 'chu_that', pass: p }, ip).then(r => r.st);
  assert.equal((await m.goi('register', { name: 'chu_that', pass }, '9.2.1.1')).st, 200);
  for (let i = 2; i < 6; i++) assert.equal(await vao(`9.2.${i}.1`, 'sai-mat-khau'), 401);
  assert.equal(await vao('9.2.7.1'), 429, 'mang la: dinh tran theo ten'); assert.equal(await vao('9.2.1.1'), 200, 'mang quen');
  for (let i = 0; i < 3; i++) assert.equal(await vao('9.2.1.1', 'sai-mat-khau'), 401); assert.equal(await vao('9.2.1.1'), 429, 'mang quen van co tran rieng');
});
