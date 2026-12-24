// Su kien: dieu kien, moc thuong, gioi han, hen gio, nhan song song, theo doi, thoat HTML (server.js, quantri.js, g/sukien.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js');
const MK = 'mat-khau-thu-1', ngay = (lui = 0) => new Date(Date.now() - lui * 864e5).toLocaleDateString('sv');
async function mo(t, dev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sk-')), app = (dev ? taoDev : create)({ dir, limits: { register: 1e5 } }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); await setAdmin(app, 'quan_ly', MK);
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`, khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${o}/api/${p}`, { method: m, headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: b && JSON.stringify(b) }), s = r.headers.getSetCookie(); if (s.length) ck = s.map(x => x.split(';')[0]).join('; '); return { status: r.status, j: await r.json().catch(() => null) }; }; };
  const a = khach(); await a('POST', 'admin/login', { name: 'quan_ly', pass: MK });
  const nguoi = async (ten, w) => { const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK, w: { ...blank(), ...w } }); assert.equal(r.status, 200); const id = r.j.user.id; return { id, c, ver: r.j.ver, nhan: (p, moc, ver) => c('POST', 'claim', { uid: id, ver: ver ?? app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, id: p, moc }), vi: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w) }; };
  const luu = async x => { const r = await a('POST', 'admin/promo', { promo: { on: true, type: 'gift', title: 'Thử', desc: '', reward: 'chip', amount: 100, start: '', end: '', goal: 1, ...x } }); return { ...r, p: r.j?.promos && (x.id ? r.j.promos.find(p => p.id === x.id) : r.j.promos[0]) }; };
  return { app, a, nguoi, luu, khach };
}

test('nhận song song không nhận hai lần, không vượt tổng suất; sổ và danh sách người nhận khớp', async t => {
  const m = await mo(t), { p } = await m.luu({ suat: 5, noi: 'ca' }), l = await Promise.all(Array.from({ length: 12 }, (_, i) => m.nguoi('nguoi' + i, {})));
  const r = await Promise.all(l.flatMap(x => [x.nhan(p.id, undefined, x.ver), x.nhan(p.id, undefined, x.ver), x.nhan(p.id)]));
  assert.equal(r.filter(x => x.status === 200).length, 5); assert.ok(r.every(x => [200, 400, 409].includes(x.status)));
  assert.equal(l.reduce((s, x) => s + x.vi().chip, 0), 500); assert.ok(l.every(x => [0, 100].includes(x.vi().chip)));
  const s = (await m.a('GET', 'admin/qt/sukien')).j.so[p.id]; assert.deepEqual([s.nguoi, s.luot, s.chip], [5, 5, 500]);
  assert.equal((await m.a('GET', 'admin/qt/sukien/nhan?id=' + p.id)).j.list.length, 5);
  const { tong } = (await m.a('GET', 'admin/qt/baocao')).j; assert.equal(tong.nguoi.lech, 0); assert.equal(tong.nguoi.chip, 500);
  assert.equal((await l[0].nhan(p.id)).status, 400);
});

test('mức thưởng và nhiệm vụ: mỗi phần nhận một lần khi đủ ván; khách chuyển sang tài khoản không nhận lại', async t => {
  const m = await mo(t), moc = [{ ten: '', goal: 10, reward: 'chip', amount: 50 }, { ten: '', goal: 20, reward: 'point', amount: 7 }], { p } = await m.luu({ type: 'mission', kieu: 'muc', goal: 1, moc });
  const x = await m.nguoi('nguoi_mot', { prog: { [p.id]: 10 }, played: 10 });
  assert.equal((await x.nhan(p.id)).status, 400, 'phải nói rõ mức'); assert.equal((await x.nhan(p.id, p.id + '-m9')).status, 400);
  const r = await Promise.all([1, 2, 3].map(() => x.nhan(p.id, p.id + '-m1'))); assert.equal(r.filter(y => y.status === 200).length, 1); assert.equal(x.vi().chip, 50);
  assert.equal((await x.nhan(p.id, p.id + '-m2')).status, 400, 'chưa đủ 20 ván'); assert.equal(x.vi().free, 0);
  const nv = (await m.luu({ type: 'mission', kieu: 'nv', moc: [{ ten: 'A', game: 'taixiu', goal: 1, reward: 'spin', amount: 2 }, { ten: 'B', game: 'baucua', goal: 1, reward: 'chip', amount: 9 }] })).p;
  const y = await m.nguoi('nguoi_hai', { prog: { [nv.id + '-m1']: 1 }, claims: { [p.id + '-m1']: ngay() } });
  assert.equal((await y.nhan(nv.id, nv.id + '-m2')).status, 400); assert.equal((await y.nhan(nv.id, nv.id + '-m1')).status, 200); assert.equal(y.vi().spins, 2);
  assert.equal(m.app.q('SELECT slot FROM claims WHERE pid = ? AND promo = ?').get(y.id, p.id).slot, '-m1');
});

test('điều kiện: tài khoản mới, chuỗi điểm danh, giới hạn mỗi người, hẹn giờ', async t => {
  const m = await mo(t), x = await m.nguoi('nguoi_mot', {}), moi = (await m.luu({ dk: 'moi', dkn: 7 })).p, dd = (await m.luu({ dk: 'diemdanh', dkn: 3 })).p;
  assert.equal((await x.nhan(moi.id)).status, 200);
  const cu = await m.nguoi('nguoi_cu', {}); m.app.q('UPDATE players SET created = ? WHERE id = ?').run(Date.now() - 8 * 864e5, cu.id); assert.equal((await cu.nhan(moi.id)).status, 400);
  const dat = (id, w) => m.app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify({ ...JSON.parse(m.app.q('SELECT w FROM players WHERE id = ?').get(id).w), ...w }), id);
  dat(x.id, { streak: 3, day: ngay(3) }); assert.equal((await x.nhan(dd.id)).status, 400, 'chuỗi đã đứt'); dat(x.id, { streak: 3, day: ngay(1) }); assert.equal((await x.nhan(dd.id)).status, 200);
  const hn = (await m.luu({ type: 'daily', gioihan: 1 })).p; assert.equal((await x.nhan(hn.id)).status, 200); m.app.q('UPDATE claims SET slot = ? WHERE promo = ?').run(ngay(1), hn.id); assert.equal((await x.nhan(hn.id)).status, 400, 'đã đủ số lần');
  const st = await x.c('GET', 'state'); assert.equal(st.j.user.nhan[hn.id], 1);
  const ho = (await m.luu({ start: ngay(-1) })).p, het = (await m.luu({ end: ngay(1) })).p, gio = (await m.luu({ start: ngay(1), gioTu: '23:59', end: ngay(-1), gioDen: '00:00' })).p;
  assert.deepEqual([(await x.nhan(ho.id)).status, (await x.nhan(het.id)).status, (await x.nhan(gio.id)).status], [400, 400, 200]);
  assert.ok(!(await x.c('GET', 'state')).j.cfg.promos.some(p => [ho.id, het.id].includes(p.id)));
});

test('quản trị: kiểm nội dung, thứ tự, quyền, nhật ký; đếm lượt xem bấm không đếm lặp', async t => {
  const m = await mo(t), { p } = await m.luu({ noi: 'ca' }), xau = [{ noi: 'dau' }, { kieu: 'x' }, { toi: 'https://a' }, { hinh: 'zz' }, { hinh: 'a'.repeat(40) }, { dk: 'moi' }, { gioTu: '25:00' }, { suat: -1 }, { gioihan: 1.5 }, { type: 'code', code: 'ABCD', noi: 'ca' }, { type: 'mission', kieu: 'muc', moc: [] }, { type: 'mission', kieu: 'muc', moc: [{ goal: 5, reward: 'chip', amount: 1 }, { goal: 5, reward: 'chip', amount: 1 }] }, { type: 'mission', kieu: 'nv', moc: [{ goal: 5, reward: 'tien', amount: 1 }] }, { kieu: 'muc', moc: [{ goal: 5, reward: 'chip', amount: 1 }] }];
  for (const x of xau) assert.equal((await m.luu(x)).status, 400, JSON.stringify(x));
  const r = await m.a('POST', 'admin/promo/order', { id: p.id, huong: 1 }); assert.equal(r.j.promos[1].id, p.id); assert.equal((await m.a('POST', 'admin/promo/order', { id: p.id, huong: 5 })).status, 400);
  assert.ok(m.app.q("SELECT 1 FROM audit WHERE action = 'Xếp thứ tự sự kiện'").get());
  const c = m.khach(); for (const d of ['admin/qt/sukien', 'admin/qt/sukien/nhan?id=' + p.id]) assert.equal((await c('GET', d)).status, 401); assert.equal((await c('POST', 'admin/promo/order', { id: p.id, huong: 1 })).status, 401);
  for (let i = 0; i < 3; i++) await c('POST', 'qc/dem', { skXem: [p.id, 'khong_co'], skBam: [p.id] });
  const s = (await m.a('GET', 'admin/qt/sukien')).j.so; assert.deepEqual([s[p.id].xem, s[p.id].bam], [1, 1]); assert.equal(s.khong_co, undefined);
});

test('nội dung quản trị nhập được thoát HTML ở cửa sổ, slide và ô xem trước', () => {
  const g = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), x = '<img src=x onerror=alert(1)>"\'', moc = [{ ten: x, game: '', goal: 5, reward: 'chip', amount: 1 }];
  const c = vm.createContext({ localStorage: { getItem: () => null }, structuredClone }); vm.runInContext(g('config.js') + g('g/sukien.js'), c); c.x = x; c.moc = moc;
  for (const kieu of ['muc', 'nv', 'anh']) { const h = vm.runInContext(`skVe({ id: 'a', type: 'mission', title: x, desc: x, noidung: x, nut: x, toi: 'taixiu', hinh: x, reward: 'chip', amount: 1, goal: 5, game: '', kieu: '${kieu}', ${kieu === 'anh' ? '' : 'moc,'} }, { tt: () => 'ready', tien: () => 2 })`, c); assert.ok(!h.includes('<img src=x')); assert.ok(h.includes('&#60;img src=x')); assert.match(h, /data-claim="a"/); }
  assert.match(g('app.js'), /class="sl sks" data-sk="\$\{esc\(p\.id\)\}".*\$\{esc\(p\.title\)\}.*\$\{esc\(p\.desc\)\}/);
});

test('sự kiện mẫu chỉ thêm ở DEV và chỉ một lần', async t => {
  const co = async dev => (await (await mo(t, dev)).a('GET', 'admin/config')).j.promos.filter(p => p.id.startsWith('mau-')).length; assert.equal(await co(false), 0); assert.equal(await co(true), 4);
});

test('cửa sổ sự kiện tự hiện: DEV hỏi máy chủ, đang tự khóa cược hay hỏi không được thì không hiện; LIVE không hỏi', async () => {
  const g = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  async function vao(moi, tra, trongLucHoi) {
    const hoi = [], hen = [], nghe = {}, o = {}, el = id => (o[id] ||= { open: false, className: '', style: { removeProperty() {} }, addEventListener: (k, f) => { nghe[k] = f; }, querySelector: () => null, querySelectorAll: () => [] });
    let mo = 0; const ctx = vm.createContext({ $: el, views: {}, w: { prog: {} }, promoState: () => 'done', hinh: () => '', leave() {}, open() { mo++; el('dlg').open = true; }, showSlide() {}, day: () => '2026-12-24',
      localStorage: { getItem: () => null }, document: { hidden: false, documentElement: { dataset: { api: '', moi } }, addEventListener() {} }, setTimeout: f => hen.push(f), structuredClone, taiKhoan: { nguoi: () => ({ id: 7 }) },
      fetch: async u => { hoi.push(u); trongLucHoi?.(el('dlg')); return tra(); } });
    ctx.window = ctx; vm.runInContext(g('config.js') + "CFG.promos = [{ id: 'a', on: true, type: 'gift', title: 'Thử', desc: '', reward: 'chip', amount: 1, start: '', end: '', goal: 1, noi: 'ca' }];" + g('g/sukien.js'), ctx);
    const chay = async () => { while (hen.length) await hen.shift()(); };
    ctx.skVao(); await chay(); const lan1 = mo; el('dlg').open = false; trongLucHoi = null; nghe.close(); await chay();
    return [lan1, mo, hoi];
  }
  const u = '/api/gioihan', khoa = n => () => ({ ok: true, json: async () => ({ khoa: n }) });
  assert.deepEqual(await vao('LIVE', khoa(0)), [1, 1, []]);
  assert.deepEqual(await vao('DEV', khoa(0)), [1, 1, [u]]);
  assert.deepEqual(await vao('DEV', khoa(Date.now() + 1e6)), [0, 0, [u]]);
  assert.deepEqual(await vao('DEV', () => ({ ok: false })), [0, 0, [u]]);
  assert.deepEqual(await vao('DEV', () => { throw new Error('mất mạng'); }), [0, 0, [u]]);
  assert.deepEqual(await vao('DEV', khoa(0), d => { d.open = true; }), [0, 1, [u, u]], 'đang mở cửa sổ khác thì đợi về sảnh');
});
