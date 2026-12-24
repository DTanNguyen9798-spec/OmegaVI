// Hang doi bam mat khau (server.js taoHang): nhieu nguoi dang ky cung luc thi xep hang, dang nhap duoc uu tien, mot mang khong chiem het hang
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { EventEmitter } = require('node:events');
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
  const { h, thu, het } = gia({ choToiDa: 5000 }), v = [h.them('dk', 'x', 'dau')], lang = p => p.catch(() => {});
  v.push(h.them('dk', 'a', 1, { toiDa: 2 }), h.them('dk', 'a', 2, { toiDa: 2 })); await assert.rejects(async () => h.them('dk', 'a', 3, { toiDa: 2 }), e => e.status === 503 && e.extra.cho >= 1); v.push(h.them('dk', 'b', 4, { toiDa: 2 }));
  let n = 0; for (; n < 1000; n++) { try { h.xem('dk', 'm' + n); } catch (e) { assert.equal(e.status, 503); break; } v.push(lang(h.them('dk', 'm' + n, 'lap'))); } assert.ok(n > 5 && n < 1000, String(n)); // moi viec uoc 100 ms
  const res = new EventEmitter(); const bo = h.them('dn', 'z', 'bo', { res }); v.push(h.them('dn', 'y', 'dang nhap')); res.emit('close'); await assert.rejects(bo, /đóng/);
  await het(); await Promise.all(v); assert.ok(!thu.includes('bo')); assert.ok(thu.indexOf('dang nhap') < 4, String(thu.slice(0, 6)));
});

async function mo(t, limits) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xh-')), app = create({ dir, proxy: true, limits }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`, ag = new http.Agent({ keepAlive: true, maxSockets: 400 }); t.after(() => ag.destroy());
  return { app, goi: (p, body, ip) => new Promise((ok, no) => { const r = http.request({ host: '127.0.0.1', port, method: 'POST', path: '/api/' + p, agent: ag, headers: { origin, 'content-type': 'application/json', 'x-forwarded-for': ip } }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ st: s.statusCode, j: JSON.parse(d) })); }); r.on('error', no); r.end(JSON.stringify(body)); }) };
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
  tu = 0; await lam(n => m.goi('login', { name: n, pass }, ip), new Set(ten)); assert.ok(tu > 0);
});
