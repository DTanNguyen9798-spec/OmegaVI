// Va sau mot luot ra: du lieu do trinh duyet gui khong duoc lam treo may chu, chen HTML hay lo ten nguoi choi
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { soi } = require('../soi.js'), { sach, may } = require('../nhatloi.js'), { create, setAdmin } = require('../server.js');

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-vara-')), app = create({ dir });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => { let ck = ''; return async (p, body) => { const r = await fetch(goc + p, { ...(body && { method: 'POST', body: JSON.stringify(body) }), headers: { origin: goc, 'content-type': 'application/json', cookie: ck } }); const c = r.headers.get('set-cookie'); if (c) ck = c.split(';')[0]; return { s: r.status, d: await r.json() }; }; };
  return { app, khach };
}

test('soi Sâm Lốc: bài quá cỡ không làm nghẽn và bị ghi nghi vấn', () => {
  const w = x => ({ chip: 1e6, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 5, log: Array(20).fill(['taixiu', 0]), prog: {}, live: {}, ...x });
  const n = 28000, a = { bet: 100, he: [2.1, 2.3], dau: 0, hoi: null, sam: null, hands: [Array(n).fill(7), [], [], []], ra: [] };
  for (const [x, y] of [[a, { ...a, hands: [[], [], [], []], ra: [...Array(n).fill(1), 7] }], [{ ...a, hands: [[7], [], [], []] }, { ...a, hands: Array(n).fill([]), ra: [7] }]]) {
    const t = performance.now(), ra = soi(w({ live: { samloc: x } }), w({ live: { samloc: y } }));
    assert.ok(performance.now() - t < 500, `${Math.round(performance.now() - t)} ms`);
    assert.ok(ra.some(v => v.ma === 'van_do' && v.nd.startsWith('samloc: ')), JSON.stringify(ra.map(v => v.nd)));
  }
  // Duoi tran co van nhung qua so la: DO.samloc ghi
  const it = { ...a, hands: [Array(11).fill(7), [], [], []] };
  assert.ok(soi(w({ live: { samloc: it } }), w({ live: { samloc: { ...it, x: 1 } } })).some(v => v.nd === 'samloc: số lá không hợp lệ'));
});

test('soi: ván dở quá cỡ hay mẻ cá có got lạ không làm nghẽn, bị ghi nghi vấn; ván thật không bị ghi', () => {
  const w = live => ({ chip: 1e6, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 5, log: Array(20).fill(['luoi', 0]), prog: {}, live });
  const me = got => ({ bet: 100, back: 0, air: 0, airN: 0, shots: 1, done: false, got }), nhieu = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ['n' + i, 100]));
  const chay = (a, b) => { const x = w(a), y = w(b); let ms = 1e9, ra; for (let i = 0; i < 3; i++) { const t = performance.now(); ra = soi(structuredClone(x), structuredClone(y)); ms = Math.min(ms, performance.now() - t); } return [ms, ra.map(v => v.nd)]; };
  const ban = last => ({ done: true, hist: ['d'], cau: ['d'], last });
  const XAU = [['luoi', me('7'.repeat(62000))], ['luoi', me('7'.repeat(3000))], ['luoi', me(nhieu(2000))], ['luoi', me(nhieu(200))], ['longho', ban(nhieu(5000))], ['roulette', ban(nhieu(200))], ['baccarat', ban(nhieu(5000))], ['phom', { bet: 100, done: false, stock: Array(30000).fill(7) }]];
  for (const [id, g] of XAU) for (const [a, b] of [[g, g], [g, undefined], [undefined, g]]) {
    const [ms, nd] = chay(a ? { [id]: a } : {}, b ? { [id]: b } : {});
    assert.ok(ms < 60, `${id} ${Math.round(ms)} ms`); assert.ok(nd.includes(`${id}: ván quá cỡ hoặc hình dạng lạ`), `${id}: ${nd}`);
  }
  const la = Array.from({ length: 104 }, (_, i) => [2 + i % 13, i % 4]);
  const THAT = { luoi: me(Object.fromEntries(Array.from({ length: 40 }, (_, i) => ['ca_so_' + i, 9999]))), roulette: { done: true, hist: Array(10).fill(36), cau: Array(72).fill(36), last: Object.fromEntries([...Array.from({ length: 37 }, (_, i) => 'n' + i), 'low', 'high', 'even', 'odd', 'red', 'black', 'd1', 'd2', 'd3', 'c1', 'c2', 'c3'].map(k => [k, 1e7])) }, xidach: { bet: 100, done: false, luat: 2, me: la.slice(0, 2), b: la.slice(2, 4), d: la } };
  for (const [id, g] of Object.entries(THAT)) assert.deepEqual(chay({ [id]: g }, { [id]: g })[1].filter(n => n.includes('quá cỡ')), [], id);
});

test('nhật ký lỗi: chuỗi toàn ngoặc kép không làm nghẽn, kết quả như cũ, User-Agent bị cắt', () => {
  let t = performance.now(); for (let i = 0; i < 10; i++) sach('"'.repeat(895) + ':1:1'); assert.ok(performance.now() - t < 200, `${Math.round(performance.now() - t)} ms`);
  const cu = s => s.replace(/".*"(?=\S*\s+is not valid JSON)/, '"…"'), manh = ['"', '"', ' ', 'a', '.', ' is not valid JSON', 'is not valid JSON'];
  let hat = 1; const nn = n => (hat = hat * 48271 % 2147483647) % n;
  for (let i = 0; i < 20000; i++) { const s = Array.from({ length: nn(9) }, () => manh[nn(manh.length)]).join(''); assert.equal(sach(s), cu(s), JSON.stringify(s)); }
  assert.equal(may('x'.repeat(300) + ' Firefox/140.0'), '');
});

test('bàn bài DEV: lá bài lạ khách gửi lên bị bỏ, nút lá có lọc chữ', () => {
  const { taoBan } = require('../dev/ban-may-chu.js'), r = taoBan({ audit() {}, Err: Error, pub: (max, fn) => fn }).routes;
  const X = '"><img src=x>', xau = [X, 1], tot = [3, 1];
  r['POST /api/dev/ban/nhip']({ body: { ban: 'banthu_0001', tro: 'phom', nguoi: 'a', tt: { xong: false, luot: 1, bai: [[xau, tot, [3, X]], X], giua: [xau], ke: [[X, 0], tot], phom: [[[xau, tot]], X], daDanh: [[xau], X], duocDanh: [xau] } } });
  const c = { admin: { name: 'qt' }, body: { ban: 'banthu_0001' }, query: new URLSearchParams({ ban: 'banthu_0001' }) };
  r['POST /api/admin/ban/vao'].fn(c);
  const { tt } = r['GET /api/admin/ban/xem'].fn(c);
  assert.ok(!JSON.stringify(tt).includes('<img'), JSON.stringify(tt)); assert.deepEqual(tt.bai[0], [tot]); assert.deepEqual(tt.ke, [tot]); assert.deepEqual(tt.phom[0], [[tot]]);
  const dong = /const nutLa = .*/.exec(fs.readFileSync(path.join(__dirname, '../dev/ban-quantri.js'), 'utf8'))[0];
  const esc = s => String(s).replace(/[&<>"']/g, k => `&#${k.charCodeAt(0)};`), nutLa = Function('esc', 'B', `${dong}; return nutLa;`)(esc, { ten: String });
  assert.ok(!nutLa([X, X], false, 'data-bqtay').includes('<img'));
});

test('đổi thưởng: vai không được xem người chơi thì lịch sử đổi không kèm tên', async t => {
  const m = await mo(t), p = m.khach(), chu = m.khach(), nv = m.khach();
  const reg = await p('/api/register', { name: 'nguoi_that', pass: 'mat khau rat dai 9' });
  const w = JSON.parse(m.app.q('SELECT w FROM players').get().w); w.free = 500; m.app.q('UPDATE players SET w = ?').run(JSON.stringify(w));
  for (const [k, ten, vai] of [[chu, 'chutrang', 'chu'], [nv, 'nhanvien', 'hotro']]) { await setAdmin(m.app, ten, 'mat khau quan tri 1'); m.app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); assert.equal((await k('/api/admin/login', { name: ten, pass: 'mat khau quan tri 1' })).s, 200); }
  assert.equal((await chu('/api/admin/qt/mon', { mon: { ten: 'Khung vang', loai: 'khung', giatri: 'vang', gia: 100, bat: true, thutu: 1 } })).s, 200);
  assert.equal((await p('/api/doithuong', { uid: reg.d.user.id, ver: reg.d.ver, key: 'khoakhoa1', id: 1 })).s, 200);
  const r = await chu('/api/admin/pt/vaitro', { ten: 'Chỉ xem món', quyen: ['mon.xem'], reason: 'thu vai' }); assert.equal(r.s, 200);
  m.app.q("UPDATE admins SET vai = ? WHERE key = 'nhanvien'").run(r.d.ma);
  const x = await nv('/api/admin/qt/mon'); assert.equal(x.s, 200); assert.equal(x.d.so.length, 1); assert.ok(!JSON.stringify(x.d).includes('nguoi_that'), JSON.stringify(x.d.so));
  assert.equal((await chu('/api/admin/qt/mon')).d.so[0].name, 'nguoi_that');
});

test('người nhận sự kiện: vai không được xem người chơi thì không kèm tên, mã người chơi', async t => {
  const m = await mo(t), p = m.khach(), chu = m.khach(), nv = m.khach();
  const reg = await p('/api/register', { name: 'nguoi_that', pass: 'mat khau rat dai 9' });
  for (const [k, ten] of [[chu, 'chutrang'], [nv, 'nhanvien']]) { await setAdmin(m.app, ten, 'mat khau quan tri 1'); m.app.q('UPDATE admins SET vai = ? WHERE key = ?').run('chu', ten); assert.equal((await k('/api/admin/login', { name: ten, pass: 'mat khau quan tri 1' })).s, 200); }
  m.app.q("INSERT INTO sk_nhan(promo, pid, slot, reward, amount, at) VALUES('sk1', ?, 'x', 'chip', 10, 1)").run(reg.d.user.id);
  const r = await chu('/api/admin/pt/vaitro', { ten: 'Chỉ xem sự kiện', quyen: ['sukien.xem'], reason: 'thu vai' }); assert.equal(r.s, 200);
  m.app.q("UPDATE admins SET vai = ? WHERE key = 'nhanvien'").run(r.d.ma);
  const x = await nv('/api/admin/qt/sukien/nhan?id=sk1'); assert.equal(x.s, 200); assert.deepEqual([x.d.list.length, x.d.list[0].name, x.d.list[0].pid], [1, 'Đã ẩn', null]);
  const y = (await chu('/api/admin/qt/sukien/nhan?id=sk1')).d.list[0]; assert.deepEqual([y.name, y.pid], ['nguoi_that', reg.d.user.id]);
});

test('kết nối đã mất địa chỉ: đóng luôn, không ném lỗi', async t => {
  const m = await mo(t), loi = t.mock.method(console, 'error', () => {});
  let dong = 0, gui = 0;
  const res = { setHeader() {}, writeHead() { gui++; }, end() {}, destroy() { dong++; }, on() {}, once() {} };
  m.app.server.emit('request', { method: 'GET', url: '/api/state', headers: { host: 'localhost' }, socket: {}, on() {} }, res);
  await new Promise(r => setTimeout(r, 50));
  assert.deepEqual([dong, gui, loi.mock.callCount()], [1, 0, 0]);
});
