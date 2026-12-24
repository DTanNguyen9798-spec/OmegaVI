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
test('LIVE chưa có captcha và số điện thoại', async t => {
  const { goi } = await mo(t, create);
  assert.equal((await goi('GET', 'captcha')).status, 404); assert.equal((await goi('GET', 'sdt')).status, 404);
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

test('form đăng ký: DEV nói có mã khôi phục, LIVE vẫn nói chưa có cách lấy lại', () => {
  const d = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'g/net.js'), 'utf8');
  assert.match(d, /\$\{khoa \? 'Tạo xong sẽ hiện mã khôi phục một lần[^']*' : 'Hãy nhớ mật khẩu: chưa có cách lấy lại\.'\}/);
});
