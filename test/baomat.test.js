// Bao mat: quyen cua moi duong API, du lieu gui len co hinh dang la, so qua lon
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create, setAdmin, blank } = require('../server.js'), { soi } = require('../soi.js');
const MK = 'mat-khau-thu-1';

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bm-')), app = create({ dir, limits: { register: 100 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => { let cookie = ''; return async (m, p, b, origin = goc) => { const r = await fetch(`${goc}/api/${p}`, { method: m, headers: { cookie, origin, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); const s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) cookie = s.join('; '); return { status: r.status, j: await r.json().catch(() => null) }; }; };
  const nguoi = async (name, w) => { const c = khach(), r = await c('POST', 'register', { name, pass: MK, w: { ...blank(), ...w } }); assert.equal(r.status, 200, JSON.stringify(r.j)); return Object.assign(c, { id: r.j.user.id, ver: r.j.ver }); };
  const quan = async () => { await setAdmin(app, 'quan_ly', MK); const c = khach(); assert.equal((await c('POST', 'admin/login', { name: 'quan_ly', pass: MK })).status, 200); return c; };
  return { app, khach, nguoi, quan };
}

test('quyền: mọi đường quản trị cần đăng nhập quản trị, mọi lệnh ghi chặn trang lạ', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_thuong'), a = await m.quan();
  for (const [k, r] of Object.entries(m.app.routes)) {
    const [g, d] = k.split(' '), u = d.slice(5);
    if (u.startsWith('admin/') && !['admin/me', 'admin/login'].includes(u)) {
      assert.equal(r.role, 'admin', k);
      for (const c of [m.khach(), p]) assert.equal((await c(g, u)).status, 401, k);
    }
    if (g !== 'GET') assert.equal((await a(g, u, {}, 'http://trang-la.example')).status, 403, k);
  }
});

test('dữ liệu hình dạng lạ bị từ chối hay bỏ qua, không làm máy chủ báo lỗi 500', async t => {
  const m = await mo(t), a = await m.quan(), p = await m.nguoi('nguoi_mot'), la = { toString: 1, valueOf: 1 };
  for (const b of [{ hien: [la] }, { skXem: [la] }, { bam: [null] }]) assert.equal((await p('POST', 'qc/dem', b)).status, 400, JSON.stringify(b));
  for (const g of [{ bet: la }, { bets: [{ n: la }] }, { bet: la, airN: 0, back: la }]) {
    const r = await p('PUT', 'save', { uid: p.id, ver: p.ver, w: { ...blank(), live: { xidach: g } } });
    assert.equal(r.status, 200, JSON.stringify(g)); p.ver = r.j.ver;
  }
  await m.nguoi('nguoi_hai', { live: { xidach: { bet: la } } });
  for (const u of ['admin/qt/chinh', 'admin/qt/chuyen']) assert.equal((await a('POST', u, { reason: 'thử', viec: 'cong', dv: la, so: 1, tu: 1, den: 2, key: 'khoa-thu-0001' })).status, 400, u);
});

test('số khổng lồ do người chơi khai không làm sập trang quản trị', async t => {
  const m = await mo(t), a = await m.quan(), big = Number.MAX_SAFE_INTEGER;
  for (const ten of ['nguoi_mot', 'nguoi_hai']) {
    const p = await m.nguoi(ten, { free: big, paid: big, locked: big });
    let ver = p.ver;
    for (const w of [{ chip: big, so: { taixiu: [big, 0, 1] } }, { chip: big, so: { taixiu: [big, big, 2] } }]) {
      const r = await p('PUT', 'save', { uid: p.id, ver, w: { ...blank(), free: big, paid: big, locked: big, ...w } });
      assert.equal(r.status, 200); ver = r.j.ver;
    }
  }
  for (const u of ['admin/qt/nguoi', 'admin/qt/nguoi?tt=lech', 'admin/qt/chitiet?id=1', 'admin/qt/baocao', 'admin/qt/baocao/nguoi', 'admin/overview', 'admin/players', 'bxh']) assert.equal((await a('GET', u)).status, 200, u);
});

test('bộ soi: số bẫy bịa đặt không làm máy chủ lặp mãi', () => {
  const van = { done: true, hit: -1, bet: 10, n: 1e12, open: [], traps: [] };
  const l = soi(blank(), { ...blank(), played: 1, log: [['khobau', 5]], live: { khobau: van } });
  assert.ok(l.some(x => x.ma === 'sai_ket_qua'));
});

test('vòng quay: ngày quay ở tương lai không đổi qua đổi lại để lấy thêm điểm được', async t => {
  const m = await mo(t), p = await m.nguoi('nguoi_quay'), nay = new Date().toLocaleDateString('sv');
  let ver = p.ver, w = blank();
  for (const spun of [nay, '9999-01-01', nay, '9999-01-01', nay]) {
    const r = await p('PUT', 'save', { uid: p.id, ver, w: { ...w, spun, free: w.free + 100 } });
    assert.equal(r.status, 200); ver = r.j.ver; w = (await p('GET', 'state')).j.w;
  }
  assert.equal(w.free, 100); assert.equal(w.spun, nay);
});

test('số điểm đã đổi, hướng xếp sự kiện và cách sắp xếp có hình dạng lạ không gây lỗi 500', async t => {
  const m = await mo(t), a = await m.quan(), la = { toString: 1, valueOf: 1 };
  const p = await m.nguoi('nguoi_doi', { doi: la });
  assert.equal((await p('PUT', 'save', { uid: p.id, ver: p.ver, w: blank() })).status, 200);
  const { promos } = (await a('GET', 'admin/config')).j;
  for (const huong of [la, [la], '1', 0, null]) assert.equal((await a('POST', 'admin/promo/order', { id: promos[0].id, huong })).status, 400);
  assert.deepEqual((await a('POST', 'admin/promo/order', { id: promos[0].id, huong: 1 })).j.promos.slice(0, 2).map(x => x.id), [promos[1].id, promos[0].id]);
  for (const xep of ['__proto__', 'toString', 'constructor', 'chip']) assert.equal((await a('GET', 'admin/qt/nguoi?xep=' + xep)).status, 200, xep);
});
