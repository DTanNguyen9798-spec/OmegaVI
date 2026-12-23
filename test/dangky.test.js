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
