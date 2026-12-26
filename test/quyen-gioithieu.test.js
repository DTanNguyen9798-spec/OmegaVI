// Trang quan tri gioi thieu (DEV): cay gioi thieu va so hoa hong co ten, so chip cua nguoi choi, chi Chu xem duoc
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { setAdmin } = require('../server.js'), { taoDev } = require('../dev.js');
const MK = 'mat-khau-thu-1';

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qg-')), app = taoDev({ dir, limits: { register: 100 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => {
    let cookie = '';
    return async (m, p, b) => {
      const r = await fetch(`${goc}/api/${p}`, { method: m, headers: { cookie, origin: goc, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) });
      const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) cookie = s.join('; ');
      return { st: r.status, j: await r.json() };
    };
  };
  const nguoi = async (ten, gt) => {
    const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK, ...(gt && { gt }) }); assert.equal(r.st, 200, JSON.stringify(r.j));
    return Object.assign(c, { id: r.j.user.id, ma: (await c('GET', 'gt/toi')).j.ma });
  };
  const quan = async (ten, vai = 'chu') => {
    await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten);
    const c = khach(); assert.equal((await c('POST', 'admin/login', { name: ten, pass: MK })).st, 200); return c;
  };
  const ghiSo = (pid, tu, so, tang = 1) => app.q("INSERT INTO gt_so(at, ngay, pid, loai, tu, tang, khoa, goc, so) VALUES(?, ?, ?, 'cuoc', ?, ?, ?, ?, ?)").run(Date.now(), new Date().toLocaleDateString('sv'), pid, tu, tang, `thu-${pid}-${tu}-${so}`, so * 100, so);
  return { app, khach, nguoi, quan, ghiSo };
}
const DUONG = ['admin/gt/cay', 'admin/gt/cay?q=ong_a', 'admin/gt/so', 'admin/gt/so?q=ong_a'];

test('cây và sổ hoa hồng: khách, người chơi, mọi vai dưới Chủ đều không xem được', async t => {
  const m = await mo(t), a = await m.nguoi('ong_a');
  for (const u of DUONG) for (const c of [m.khach(), a]) assert.equal((await c('GET', u)).st, 401, u);
  for (const vai of ['quanly', 'hotro', 'ketoan']) {
    const c = await m.quan(`nv_${vai}`, vai);
    for (const u of DUONG) { const r = await c('GET', u); assert.equal(r.st, 403, `${vai} ${u}`); assert.doesNotMatch(JSON.stringify(r.j), /ong_a/); }
  }
});

test('Chủ xem cây: gốc, một người, tìm theo tên hoa thường hay mã số; không lộ mật khẩu', async t => {
  const m = await mo(t), a = await m.nguoi('ong_a'), b = await m.nguoi('ong_b', a.ma), c = await m.nguoi('ong_c', b.ma), chu = await m.quan('sep');
  const goc = (await chu('GET', 'admin/gt/cay')).j.goc;
  assert.deepEqual(goc.map(x => [x.id, x.ten, x.con]), [[a.id, 'ong_a', 1]]);
  const r = (await chu('GET', 'admin/gt/cay?q=ONG_B')).j;
  assert.equal(r.nguoi.id, b.id); assert.equal(r.nguoi.cha, 'ong_a'); assert.deepEqual(r.nguoi.tren, ['ong_a']);
  assert.deepEqual(r.con.map(x => [x.id, x.ten, x.con]), [[c.id, 'ong_c', 0]]);
  assert.equal((await chu('GET', `admin/gt/cay?q=${encodeURIComponent('#' + b.id)}`)).j.nguoi.id, b.id);
  assert.doesNotMatch(JSON.stringify([goc, r]), /hash|salt|mat-khau/);
  for (const q of ['khong_co', '99999', "' OR 1=1 --", '%']) assert.equal((await chu('GET', `admin/gt/cay?q=${encodeURIComponent(q)}`)).st, 404, q);
});

test('Chủ xem sổ hoa hồng: mới trước, lọc đúng người, phân trang 50 dòng không sót không lặp', async t => {
  const m = await mo(t), a = await m.nguoi('ong_a'), b = await m.nguoi('ong_b', a.ma), chu = await m.quan('sep');
  for (let i = 1; i <= 60; i++) m.ghiSo(a.id, b.id, i);
  m.ghiSo(b.id, a.id, 1000);
  const moiNguoi = (await chu('GET', 'admin/gt/so')).j;
  assert.equal(moiNguoi.list[0].ten, 'ong_b'); assert.equal(moiNguoi.list[0].tuTen, 'ong_a'); assert.equal(moiNguoi.list[0].so, 1000);
  const t1 = (await chu('GET', 'admin/gt/so?q=ong_a')).j, t2 = (await chu('GET', `admin/gt/so?q=ong_a&truoc=${t1.list.at(-1).id}`)).j;
  assert.equal(t1.more, true); assert.equal(t1.list.length, 50); assert.equal(t2.more, false); assert.equal(t2.list.length, 10);
  assert.deepEqual([...t1.list, ...t2.list].map(x => x.so), Array.from({ length: 60 }, (_, i) => 60 - i));
  assert.equal((await chu('GET', 'admin/gt/so?q=khong_co')).st, 404);
});
