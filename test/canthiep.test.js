// Quan tri danh thay ghe may DUNG o nuoc ket van (lan dau cua van): co canThiep phai co ngay trong buoc do, van khong duoc vao thong ke may (dev/maycap.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http'), crypto = require('node:crypto');
// Ghe quan tri gia: thay cong cu ban bai TRUOC khi dev.js nap. thay(g) tra ve nuoc { viec, la } hay null (may tu di)
const ban = require('../dev/ban-may-chu.js'), goc = ban.taoBan; let thay = null;
ban.taoBan = (...a) => { const t = goc(...a); return { ...t, may: (pid, tro, g) => thay?.(g) ?? t.may(pid, tro, g) }; };
const { taoDev } = require('../dev.js'), { setAdmin } = require('../server.js');

test('quản trị đánh thay đúng ở bước kết thúc ván: ván không tính vào thống kê máy', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-canthiep-')), app = taoDev({ dir, hanNghi: 60000 });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { ban.taoBan = goc; await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(method === 'GET' ? undefined : JSON.stringify(body));
  });
  await setAdmin(app, 'quan_tri', 'mat-khau-quan-tri-1');
  const qt = (await goi('POST', 'admin/login', { name: 'quan_tri', pass: 'mat-khau-quan-tri-1' })).ck;
  const d = await goi('POST', 'register', { name: 'nguoi_1', pass: 'mat-khau-thu-1' }), id = d.json.user.id;
  await goi('POST', 'dev/chip', { viec: 'credit', pid: id, loai: 'chip', so: 100000, key: 'cap-chip-01' });
  const choi = (tro, cuoc) => goi('POST', 'choi', { uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, ma: crypto.randomUUID(), tro, cuoc }, d.ck);
  const that = async () => (await goi('GET', 'admin/maycap', null, qt)).json.tro.find(x => x.tro === 'samloc').hoc.reduce((s, h) => s + h.that, 0);
  // Van do dung san: nguoi choi ra la nho nhat, ghe 1 con dung mot la chan duoc va het bai
  const van = async () => {
    let r; do { r = await choi('samloc', { viec: 'mo', muc: 100 }); assert.equal(r.status, 200, r.json.error); } while (r.json.kq.live.done);
    const g = JSON.parse(app.q("SELECT g FROM choi_do WHERE pid = ? AND tro = 'samloc'").get(id).g);
    Object.assign(g, { hands: [[4, 40], [8], [13], [17]], turn: 0, hoi: 0, table: null, by: null, passed: [false, false, false, false] });
    app.q("UPDATE choi_do SET g = ? WHERE pid = ? AND tro = 'samloc'").run(JSON.stringify(g), id);
    r = await choi('samloc', { viec: 'danh', van: g.van, buoc: g.buoc, la: [4] }); assert.equal(r.status, 200, r.json.error);
    assert.ok(r.json.kq.live.done, 'van phai ket ngay o buoc nay'); assert.equal(r.json.kq.live.win, 1);
  };
  await van(); const truoc = await that(); assert.equal(truoc, 3, 'doi chung: may tu di thi van duoc tinh');
  let lan = 0; thay = g => g.turn === 1 ? (lan++, { viec: 'danh', la: [[5, 0]] }) : null; // [5, 0]: la ma 8 cua ghe 1
  await van(); assert.equal(lan, 1); assert.equal(await that(), truoc, 'van quan tri danh thay khong duoc tinh');
});
