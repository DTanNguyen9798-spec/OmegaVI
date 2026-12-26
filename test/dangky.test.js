const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { chuanSo, ve } = require('../dangky.js');
async function mo(t, tao) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-dk-')), app = tao({ dir });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const goc = `http://127.0.0.1:${app.server.address().port}`; let ck = '';
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = async (method, p, body) => { const r = await fetch(`${goc}/api/${p}`, { method, headers: { origin: goc, cookie: ck, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); ck = r.headers.getSetCookie().at(-1)?.split(';')[0] ?? ck; return { status: r.status, json: await r.json() }; };
  return { app, goi };
}
const PASS = 'mat-khau-thu-1';
test('DEV: đăng ký phải đúng captcha, mỗi mã một lần, gõ sai không mất lượt đăng ký', async t => {
  const { app, goi } = await mo(t, o => taoDev({ ...o, captcha: true, limits: { register: 2 } }));
  assert.equal((await goi('POST', 'register', { name: 'bot_1', pass: PASS })).status, 400);
  const a = (await goi('GET', 'captcha')).json;
  assert.match(a.hinh, /^data:image\/png;base64,iVBOR/); assert.ok(!JSON.stringify({ ...a, hinh: '' }).includes(app.maCaptcha(a.id)));
  const ma = app.maCaptcha(a.id);
  assert.equal((await goi('POST', 'register', { name: 'bot_1', pass: PASS, captcha: a.id, ma: '00000' })).json.captcha, true);
  assert.equal((await goi('POST', 'register', { name: 'bot_1', pass: PASS, captcha: a.id, ma })).status, 400); // ma da dung thi bo
  const b = (await goi('GET', 'captcha')).json, mb = app.maCaptcha(b.id);
  assert.equal((await goi('POST', 'register', { name: 'nguoi_1', pass: PASS, captcha: b.id, ma: mb })).status, 200);
  assert.equal((await goi('POST', 'register', { name: 'nguoi_2', pass: PASS, captcha: b.id, ma: mb })).status, 400);
});
test('DEV: số điện thoại phải đăng nhập, chỉ trả số đã che, chưa xác minh', async t => {
  const { goi } = await mo(t, taoDev);
  assert.equal((await goi('GET', 'sdt')).status, 401);
  await goi('POST', 'register', { name: 'nguoi_1', pass: PASS });
  assert.deepEqual((await goi('GET', 'sdt')).json, { sdt: null, xacminh: false });
  for (const so of ['123', '0112345678', 912345678, '0912345678901', '<b>']) assert.equal((await goi('POST', 'sdt', { so })).status, 400);
  assert.deepEqual((await goi('POST', 'sdt', { so: '+84 912 345 678', xacminh: true })).json, { sdt: '091****678', xacminh: false });
  assert.equal(chuanSo('0912.345.678'), '0912345678');
});
test('LIVE không có số điện thoại; captcha tắt thì không bao giờ hỏi', async t => {
  const { goi } = await mo(t, create);
  assert.deepEqual((await goi('GET', 'captcha')).json, { tat: true }); assert.equal((await goi('GET', 'sdt')).status, 404);
  assert.equal((await goi('POST', 'register', { name: 'nguoi_1', pass: PASS })).status, 200);
});

test('dò tên ở ô đăng ký DEV: phải qua captcha trước, nghe "đã có" vài lần là hết, lúc hết thì tên nào cũng trả lời như nhau', async t => {
  const { app, goi } = await mo(t, o => taoDev({ ...o, captcha: true, limits: { register: 100 } }));
  const dk = async (name, dung = true) => { const a = (await goi('GET', 'captcha')).json; return goi('POST', 'register', { name, pass: PASS, captcha: a.id, ma: dung ? app.maCaptcha(a.id) : '00000' }); };
  assert.equal((await dk('nan_nhan')).status, 200);
  const co = await dk('nan_nhan', false), khong = await dk('ten_trong', false); // sai captcha: khong biet ten nao da co
  assert.deepEqual([co.status, co.json], [khong.status, khong.json]); assert.equal(co.json.captcha, true);
  assert.equal((await dk('ten_trong')).status, 200); // ten con trong khong ton luot
  for (let i = 0; i < 5; i++) assert.equal((await dk('nan_nhan')).status, 409);
  const het = [await dk('nan_nhan'), await dk('ten_trong_2')];
  assert.deepEqual(het.map(r => r.status), [429, 429]); assert.deepEqual(het[0].json, het[1].json);
});

test('LIVE giữ nguyên cách đăng ký: tên trùng vẫn báo 409, không có giới hạn riêng', async t => {
  const { goi } = await mo(t, o => create({ ...o, limits: { register: 100 } }));
  assert.equal((await goi('POST', 'register', { name: 'nan_nhan', pass: PASS })).status, 200);
  for (let i = 0; i < 20; i++) assert.equal((await goi('POST', 'register', { name: 'nan_nhan', pass: PASS })).status, 409);
});

test('form đăng ký: nói có mã khôi phục, không còn câu chưa có cách lấy lại; form đăng nhập có đường tới Quên mật khẩu', () => {
  const d = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'g/net.js'), 'utf8');
  assert.match(d, /Tạo xong sẽ hiện mã khôi phục đúng một lần/); assert.doesNotMatch(d, /chưa có cách lấy lại\./); assert.match(d, /class="quen">Quên mật khẩu</);
});

// ---- LIVE: captcha chi hoi khi can ----
const http = require('node:http');
// Goi tu dia chi 127.0.0.x khac nhau de gia lam nhieu mang
async function live(t, limits, o) {
  const { app } = await mo(t, x => create({ ...x, captcha: true, ...o, limits: { register: 100, ...limits } })), goc = `http://127.0.0.1:${app.server.address().port}`;
  const goi = (so, method, p, b) => new Promise((ok, loi) => { const r = http.request(`${goc}/api/${p}`, { method, localAddress: `127.0.0.${so}`, headers: { origin: goc, 'content-type': 'application/json' } }, x => { let s = ''; x.on('data', d => s += d); x.on('end', () => ok({ status: x.statusCode, json: JSON.parse(s) })); }); r.on('error', loi); r.end(b && JSON.stringify(b)); });
  const dk = (so, name, them) => goi(so, 'POST', 'register', { name, pass: PASS, ...them }), hinh = async so => { const h = (await goi(so, 'GET', 'captcha')).json; return { captcha: h.id, ma: app.maCaptcha(h.id) }; };
  return { app, goi, dk, hinh };
}
test('LIVE: ba tài khoản đầu của một mạng không bị hỏi, từ tài khoản thứ tư phải đúng captcha; mạng khác không bị ảnh hưởng', async t => {
  const { goi, dk, hinh } = await live(t);
  for (let i = 0; i < 3; i++) { assert.deepEqual((await goi(2, 'GET', 'captcha')).json, { tat: true }); assert.equal((await dk(2, `nha_a_${i}`)).status, 200); }
  const r = await dk(2, 'nha_a_3'); assert.deepEqual([r.status, r.json.captcha], [400, true]);
  // Can captcha thi khong noi ten nao da co
  assert.deepEqual((await dk(2, 'nha_a_0')).json, r.json);
  assert.equal((await dk(3, 'nha_b_0')).status, 200); assert.deepEqual((await goi(3, 'GET', 'captcha')).json, { tat: true });
  const a = await hinh(2); assert.equal((await dk(2, 'nha_a_3', { ...a, ma: '00000' })).status, 400); assert.equal((await dk(2, 'nha_a_3', a)).status, 400, 'gõ sai thì mã đó bỏ');
  const b = await hinh(2); assert.equal((await dk(2, 'nha_a_3', b)).status, 200); assert.equal((await dk(2, 'nha_a_4', b)).status, 400, 'mỗi mã một lần');
  for (const x of [{ captcha: ['x'] }, { captcha: 1, ma: 2 }, { captcha: 'khong-co', ma: null }]) assert.equal((await dk(2, 'nha_a_4', x)).json.captcha, true);
});
test('LIVE: gửi song song không lọt quá ngưỡng; đăng ký hỏng không bị tính', async t => {
  const { app, dk } = await live(t);
  await dk(9, 'da_co'); for (let i = 0; i < 6; i++) assert.equal((await dk(2, 'da_co')).status, 409);
  const r = await Promise.all(Array.from({ length: 12 }, (_, i) => dk(2, `ao_${i}`)));
  assert.equal(r.filter(x => x.status === 200).length, 3); assert.equal(r.filter(x => x.json.captcha).length, 9);
  assert.equal(app.q("SELECT COUNT(*) n FROM players WHERE key LIKE 'ao%'").get().n, 3);
});
test('LIVE: cả máy chủ bị đăng ký dồn dập từ nhiều mạng thì mọi mạng đều phải qua captcha, có cảnh báo', async t => {
  const { app, dk, hinh } = await live(t, { capChung: 5 });
  const r = await Promise.all(Array.from({ length: 8 }, (_, i) => dk(10 + i, `bay_${i}`)));
  assert.equal(r.filter(x => x.status === 200).length, 5); assert.equal((await dk(50, 'nguoi_moi')).json.captcha, true);
  assert.equal((await dk(50, 'nguoi_moi', await hinh(50))).status, 200);
  assert.match(app.q("SELECT nd FROM canh_bao WHERE khoa LIKE '%dang_ky:don'").get().nd, /5 tài khoản mới trong 10 phút/);
});
test('LIVE: không nhìn được hình thì đợi thay cho gõ mã; phải đợi đủ, đúng mạng, một lần, có hạn mức', async t => {
  const { goi, dk } = await live(t, { capMang: 1, capCho: 400, capDoi: 3 });
  assert.deepEqual((await goi(2, 'POST', 'captcha/doi', {})).json, { tat: true }); assert.equal((await dk(2, 'a_1')).status, 200); assert.equal((await dk(3, 'b_1')).status, 200);
  const x = (await goi(2, 'POST', 'captcha/doi', {})).json; assert.equal(typeof x.giay, 'number');
  const som = await dk(2, 'a_2', { captcha: x.id }); assert.deepEqual([som.status, som.json.captcha, som.json.doi], [400, true, true]);
  await new Promise(r => setTimeout(r, 450));
  assert.equal((await dk(3, 'b_2', { captcha: x.id })).status, 400, 'mạng khác không dùng được');
  assert.equal((await dk(2, 'a_1', { captcha: x.id })).status, 409); // ten da co thi khong mat luot doi
  const s = await Promise.all(['a_2', 'a_3', 'a_4'].map(n => dk(2, n, { captcha: x.id }))); assert.equal(s.filter(r => r.status === 200).length, 1, 'gửi song song chỉ được một');
  for (let i = 0; i < 2; i++) assert.equal((await goi(2, 'POST', 'captcha/doi', {})).status, 200);
  const het = await goi(2, 'POST', 'captcha/doi', {}); assert.equal(het.status, 429); assert.match(het.json.error, /liên hệ/);
});

test('LIVE: xin hình dồn dập từ nhiều mạng không làm đứng luồng chính; hết lượt thì 503 kèm số giây; đóng máy là hết luồng vẽ', async t => {
  const { app, goi, dk } = await live(t, { capMang: 99, capChung: 1, capGiay: 25 }); assert.equal(app.captcha.tinhTrang().luong, 0, 'chưa cần thì chưa mở luồng');
  assert.equal((await dk(2, 'mo_dau')).status, 200); const d = await goi(2, 'GET', 'captcha'); assert.equal(d.status, 200, 'người đầu tiên đợi chút là có hình'); assert.equal(app.captcha.tinhTrang().luong, 1);
  await new Promise(r => setTimeout(r, 1100));
  const { monitorEventLoopDelay } = require('node:perf_hooks'), h = monitorEventLoopDelay({ resolution: 5 }); h.enable();
  const r = await Promise.all(Array.from({ length: 120 }, (_, i) => goi(10 + i, 'GET', 'captcha'))); h.disable();
  assert.ok(h.max / 1e6 < 250, `luồng chính đứng ${(h.max / 1e6).toFixed(0)} ms`);
  const co = r.filter(x => x.status === 200), het = r.filter(x => x.status === 503); assert.equal(co.length + het.length, 120); assert.ok(co.length >= 10 && co.length <= 50, String(co.length)); assert.ok(het.every(x => x.json.cho >= 1));
  assert.equal(new Set(co.map(x => x.json.hinh)).size, co.length, 'mỗi người một hình');
  const dong = app.close; let da; app.close = () => da ??= dong(); await app.close(); assert.equal(app.captcha.tinhTrang().luong, 0);
});
test('LIVE tắt captcha: không bao giờ mở luồng vẽ', async t => {
  const { app, goi, dk } = await live(t, { capMang: 1 }, { captcha: false }); for (let i = 0; i < 3; i++) assert.equal((await dk(2, `t_${i}`)).status, 200);
  assert.deepEqual((await goi(2, 'GET', 'captcha')).json, { tat: true }); assert.equal(app.captcha.tinhTrang().luong, 0);
});
