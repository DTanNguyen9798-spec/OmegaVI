// Ban bai DEV noi voi van do MAY CHU giu: ep bai, la sap ra, ghe quan tri tu danh, va van bi ep khong vao bao cao ti le tra.
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), { setAdmin } = require('../server.js'), { hopLuat } = require('../choi.js');
async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-banmc-')), app = taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(method === 'GET' ? undefined : JSON.stringify(body));
  });
  await setAdmin(app, 'quan_tri', 'mat-khau-quan-tri-1');
  const qtCk = (await goi('POST', 'admin/login', { name: 'quan_tri', pass: 'mat-khau-quan-tri-1' })).ck;
  const d = (await goi('POST', 'register', { name: 'nguoi_1', pass: 'mat-khau-thu-1' })), id = d.json.user.id;
  await goi('POST', 'dev/chip', { viec: 'credit', pid: id, loai: 'chip', so: 100000, key: 'cap-chip-01' });
  const w = () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w), ver = () => app.q('SELECT ver FROM players WHERE id = ?').get(id).ver;
  const o = { app, qtCk, goi, id, w,
    choi: async (tro, cuoc) => { const r = await goi('POST', 'choi', { uid: id, ver: ver(), ma: crypto.randomUUID(), tro, cuoc }, d.ck); return { status: r.status, ...r.json }; },
    nhip: async tro => (await goi('POST', 'dev/ban/nhip', { ban: 'may00001-' + tro, tro, tt: {}, may: true, nguoi: 'nguoi_1' }, d.ck)).json,
    qt: (viec, tro, body = {}) => goi('POST', 'admin/ban/' + viec, { ban: 'may00001-' + tro, ...body }, qtCk),
    xem: async tro => (await goi('GET', 'admin/ban/xem?ban=may00001-' + tro, null, qtCk)).json,
    async vao(tro) { await o.nhip(tro); assert.equal((await o.qt('vao', tro)).status, 200); },
    buoc: (tro, viec, them) => { const g = w().live[tro]; return o.choi(tro, { viec, van: g.van, buoc: g.buoc, ...them }); },
  };
  return o;
}
const khop = async m => { const t = (await m.goi('GET', 'admin/qt/baocao', null, m.qtCk)).json.tong.nguoi; assert.deepEqual([t.lech, t.lechDiem, t.lechSo], [0, 0, 0]); };

test('tro mot lenh: ep bai va la thu ba ap o may chu, van ep khong vao bao cao, gioi thieu', async t => {
  const m = await mo(t);
  await m.vao('baicao'); await m.qt('dat', 'baicao', { ghe: { 1: { mau: 'batay' } } });
  assert.equal((await m.nhip('baicao')).ep, true);
  let r = await m.choi('baicao', { muc: 100 });
  assert.equal(r.kb, 'epbai'); assert.ok(r.kq.cai.every(c => c[0] >= 11 && c[0] <= 13)); assert.equal((await m.xem('baicao')).tt.bai[1].length, 3);
  assert.equal(m.w().played, 0); assert.equal(m.w().so?.baicao, undefined);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM tro_ngay WHERE tro = 'baicao'").get().n, 0);
  r = await m.choi('baicao', { muc: 100 }); assert.equal(r.kb, null); assert.equal(m.app.q("SELECT van FROM tro_ngay WHERE tro = 'baicao'").get().van, 1);
  await m.vao('longho'); await m.qt('dat', 'longho', { ghe: { 1: { mau: 'hok' } } }); r = await m.choi('longho', { cua: { t: 100 } }); assert.equal(r.kq.t[0], 13);
  await m.vao('baccarat'); await m.qt('dat', 'baccarat', { ghe: { 1: { mau: 'cai9' } } }); r = await m.choi('baccarat', { cua: { b: 100 } }); assert.equal(r.kq.bs, 9);
  await m.qt('dat', 'baccarat', { ghe: { 0: { la: [[10, 0], [11, 0]] }, 1: { la: [[10, 1], [11, 1]] } } }); await m.qt('rut', 'baccarat', { la: [[3, 2], [4, 2]] });
  r = await m.choi('baccarat', { cua: { b: 100 } }); assert.deepEqual([r.kq.p[2], r.kq.b[2]], [[3, 2], [4, 2]]);
  await m.vao('poker'); const nam = [[10, 3], [11, 3], [12, 3], [13, 3], [14, 3]]; await m.qt('dat', 'poker', { ghe: { 0: { la: nam } } }); r = await m.choi('poker', { muc: 10 }); assert.deepEqual(r.kq, nam);
  await khop(m);
});

test('mau binh: ep bai o may chu, quan tri xem bai nha cai con nguoi choi khong thay, van ep ngoai so lieu va co nhan', async t => {
  const m = await mo(t), dem = () => m.app.q("SELECT COALESCE(SUM(van), 0) n FROM tro_ngay WHERE tro = 'maubinh'").get().n;
  const chot = () => { const g = m.w().live.maubinh, { mbGoiY } = hopLuat('({ mbGoiY })'); return m.buoc('maubinh', 'chot', { xep: mbGoiY(g.me).flat().map(c => g.me.findIndex(x => String(x) === String(c))) }); };
  await m.vao('maubinh'); await m.qt('dat', 'maubinh', { ghe: { 1: { mau: 'tps' } } }); assert.equal((await m.nhip('maubinh')).ep, true);
  let r = await m.choi('maubinh', { viec: 'mo', muc: 100 }); assert.equal(r.kb, 'epbai'); assert.ok(r.kq.live.cai.every(c => c === null));
  let x = await m.xem('maubinh'); assert.equal(x.ep, true); assert.equal(x.dat, null); assert.equal(x.tt.xong, false); assert.equal(x.tt.bai[1].length, 13); assert.deepEqual(x.tt.bai[0], r.kq.live.me);
  r = await chot(); assert.equal(r.status, 200); assert.equal(r.kb, 'epbai'); assert.equal(r.kq.live.ep, 1); assert.deepEqual(r.kq.live.cai, x.tt.bai[1]); assert.equal((await m.nhip('maubinh')).ep, true);
  assert.equal(m.w().played, 0); assert.equal(m.w().so?.maubinh, undefined); assert.equal(dem(), 0);
  r = await m.choi('maubinh', { viec: 'mo', muc: 100 }); assert.equal(r.kb, null); assert.equal((await m.xem('maubinh')).ep, false); r = await chot(); assert.equal(r.kq.live.ep, undefined); assert.equal(dem(), 1); assert.equal(m.w().played, 1); await khop(m);
});

test('lieng: ep bai o may chu, quan tri xem du bon tay, nguoi choi khong thay bai may; van ep dung ngoai so lieu, van thuong van vao', async t => {
  const m = await mo(t), mo1 = () => m.choi('lieng', { viec: 'mo', muc: 100 }), dem = () => m.app.q("SELECT COALESCE(SUM(van), 0) n FROM tro_ngay WHERE tro = 'lieng'").get().n;
  const A = [[14, 0], [14, 1], [14, 2]], thap = [[2, 0], [3, 1], [5, 2]];
  await m.vao('lieng'); assert.equal((await m.qt('nuoc', 'lieng', { ma: 'x', khi: 'theo', viec: 'theo' })).status, 409, 'chua chia bai');
  let r, ep = 0;
  for (const [nuoc, muc] of [['up'], ['theo', 100], ['to', 100]]) {
    await m.qt('dat', 'lieng', { ghe: { 0: { la: A }, 1: { mau: 'lieng' }, 2: { la: thap }, 3: { mau: 'anh' } } }); assert.equal((await m.nhip('lieng')).ep, true);
    if (!ep) assert.equal((await m.choi('lieng', { viec: 'mo', muc: 100, camKet: 'a'.repeat(64) })).status, 400); // lenh bi tu choi: bai da xep con nguyen
    r = await mo1(); assert.equal(r.kb, 'epbai'); assert.deepEqual(r.kq.live.me, A); assert.ok(r.kq.live.tay.flat().every(c => c === null)); assert.equal(r.kq.live.sap, undefined);
    let x = await m.xem('lieng'); assert.equal(x.ep, true); assert.equal(x.dat, null); assert.deepEqual([x.tt.xong, x.tt.bai[0], x.tt.bai[2]], [false, A, thap]); assert.ok(x.tt.bai.flat().every(Boolean)); assert.equal(x.tt.bai.flat().length, 12);
    r = await m.buoc('lieng', nuoc, muc && { muc }); assert.equal(r.status, 200); assert.equal(r.kb, 'epbai'); assert.equal(r.kq.live.ep, 1); assert.deepEqual(r.kq.live.tay, x.tt.bai.slice(1));
    assert.equal((await m.nhip('lieng')).ep, true); x = await m.xem('lieng'); assert.equal(x.tt.xong, true); assert.match(x.nk.at(-1), nuoc === 'up' ? /^Người chơi úp$/ : /Người chơi thắng$/); ep++;
  }
  assert.equal(m.w().played, 0); assert.equal(m.w().log.length, 0); assert.equal(m.w().so?.lieng, undefined); assert.equal(dem(), 0);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM choi_van WHERE tro = 'lieng' AND kb IS NULL").get().n, 0);
  // Khong dat gi: quan tri ngoi xem thi van la van thuong, vao so lieu
  r = await mo1(); assert.equal(r.kb, null); assert.equal((await m.xem('lieng')).ep, false); r = await m.buoc('lieng', 'theo', { muc: 100 }); assert.equal(r.kb, null); assert.equal(r.kq.live.ep, undefined);
  assert.equal(dem(), 1); assert.equal(m.w().played, 1); assert.equal(m.w().so.lieng[2], 1); await khop(m);
});

test('lieng tu danh: nuoc chon san ap dung luc nguoi choi di, chip dung theo ket qua, ca van ngoai so lieu, khong nghi oan; khong chon thi may quyet', async t => {
  const m = await mo(t), { lgXet, lgMayTheo } = hopLuat('({ lgXet, lgMayTheo })'), kbNull = () => m.app.q("SELECT COUNT(*) n FROM choi_van WHERE tro = 'lieng' AND kb IS NULL").get().n;
  const chon = (x, khi, viec) => m.qt('nuoc', 'lieng', { ma: x.tt.ma, khi, viec }), nghi = () => m.app.q('SELECT COUNT(*) n FROM nghi_van').get().n;
  await m.vao('lieng'); let nay, thuong = 0;
  for (const nuoc of ['theo', 'to']) for (const theo of [true, false]) for (let lan = 0; lan < 6; lan++) {
    const c0 = m.w().chip; await m.choi('lieng', { viec: 'mo', muc: 100 }); let x = await m.xem('lieng'), k = nuoc === 'to' ? 1 : 0;
    assert.equal(x.ep, false); assert.deepEqual(x.chon, {}); assert.deepEqual(x.tt.mayTheo, x.tt.bai.slice(1).map(h => ['theo', 'to'].map(n => lgMayTheo(h, 3, n))));
    assert.equal((await chon(x, nuoc, theo ? 'theo' : 'up')).status, 200); assert.equal((await chon(x, nuoc === 'to' ? 'theo' : 'to', theo ? 'up' : 'theo')).status, 200);
    x = await m.xem('lieng'); assert.equal(x.chon[nuoc], theo); assert.equal(m.w().live.lieng.theoTay, undefined);
    assert.equal((await m.buoc('lieng', nuoc, { muc: 200 })).status, 400); // lenh sai: van con nguyen, chua thanh van ep
    assert.equal((await m.xem('lieng')).ep, false);
    const r = await m.buoc('lieng', nuoc, { muc: 100 }), g = r.kq.live; assert.equal(r.kb, 'epbai'); assert.equal(g.ep, 1); assert.equal(g.theoTay, undefined);
    assert.deepEqual(g.theo, [theo, x.tt.mayTheo[1][k], x.tt.mayTheo[2][k]], 'ghe 1 theo quan tri, hai ghe kia theo may');
    const bet = nuoc === 'to' ? 400 : 200, vao = g.theo.filter(Boolean).length, diem = x.tt.bai.map((h, i) => !i || g.theo[i - 1] ? lgXet(h).v : -1), thang = Math.max(...diem) === diem[0];
    const back = thang ? Math.floor((bet * (1 + vao) + 100 * (3 - vao)) * 19 / 20) : 0; assert.equal(g.back, back); assert.equal(m.w().chip, c0 - bet + back);
    assert.equal((await chon(x, nuoc, 'theo')).status, 409, 'van da xong'); nay = x;
  }
  assert.equal(m.w().played, 0); assert.equal(m.w().so?.lieng, undefined); assert.equal(m.app.q('SELECT COUNT(*) n FROM tro_ngay').get().n, 0); assert.equal(kbNull(), 0); assert.equal(nghi(), 0); await khop(m);
  // Van thuong: nguoi choi up; bo chon; chuyen sang may tu choi; roi ban; nuoc chon cho truong hop khac
  for (const lam of [
    async x => { await chon(x, 'theo', 'theo'); return 'up'; }, async x => { await chon(x, 'theo', 'up'); await chon(x, 'theo', 'may'); return 'theo'; },
    async x => { await chon(x, 'to', 'theo'); return 'theo'; }, async x => { await chon(x, 'theo', 'up'); await m.qt('che', 'lieng', { tu: false }); assert.equal((await chon(x, 'theo', 'up')).status, 409); await m.qt('che', 'lieng', { tu: true }); return 'theo'; },
    async x => { await chon(x, 'theo', 'theo'); await m.qt('ra', 'lieng'); await m.qt('vao', 'lieng'); return 'theo'; },
  ]) {
    await m.choi('lieng', { viec: 'mo', muc: 100 }); const x = await m.xem('lieng'); assert.equal((await chon(nay, 'theo', 'theo')).status, 409, 'ma cua van cu');
    for (const sai of [{ khi: 'up', viec: 'theo' }, { khi: 'theo', viec: 'to' }, {}]) assert.equal((await m.qt('nuoc', 'lieng', { ma: x.tt.ma, ...sai })).status, 400);
    const nuoc = await lam(x), r = await m.buoc('lieng', nuoc, nuoc === 'up' ? {} : { muc: 100 });
    assert.equal(r.kb, null); assert.equal(r.kq.live.ep, undefined); assert.deepEqual(r.kq.live.theo, nuoc === 'up' ? [false, false, false] : x.tt.mayTheo.map(y => y[0])); assert.equal(m.w().played, ++thuong);
  }
  assert.equal(m.app.q("SELECT SUM(van) n FROM tro_ngay WHERE tro = 'lieng'").get().n, thuong); await khop(m);
});

test('lieng: ghe da tra vi quan tri khong con xem, hay nguoi khac vua ngoi vao, thi nuoc chon san cu khong ap', () => {
  let gio = 1e9; const { taoBan } = require('../dev/ban-may-chu.js'), h = [[2, 0], [3, 1], [5, 2]], g = () => ({ van: 'v', buoc: 0, me: h, tay: [h, h, h], capMay: [null, 3, 3, 3] }), ban = 'may00001-lieng';
  const b = taoBan({ audit() {}, Err: Error, pub: (max, fn) => ({ fn }), nay: () => gio, playerOf: () => ({ id: 7 }), vanDo: g });
  const nhip = () => b.routes['POST /api/dev/ban/nhip'].fn({ body: { ban, tro: 'lieng', tt: {}, may: true } }), qt = (viec, name, body) => b.routes['POST /api/admin/ban/' + viec].fn({ admin: { name }, body: { ban, ...body }, query: new URLSearchParams() });
  const theoTay = viec => { const x = g(); return b.buoc(7, 'lieng', x, viec, {}) && x.theoTay; };
  nhip(); qt('vao', 'a'); qt('vao', 'b'); qt('nuoc', 'a', { ma: 'v|0', khi: 'theo', viec: 'theo' }); qt('nuoc', 'b', { ma: 'v|0', khi: 'theo', viec: 'up' });
  assert.deepEqual(theoTay('theo'), { 1: true, 2: false }); assert.equal(theoTay('to'), null); assert.equal(theoTay('up'), null); assert.equal(b.buoc(8, 'lieng', g(), 'theo', {}), null);
  assert.deepEqual(theoTay('theo'), { 1: true, 2: false }, 'lenh bi tu choi roi gui lai van con');
  gio += 14000; nhip(); qt('che', 'b', { tu: true }); gio += 2000; nhip(); assert.deepEqual(theoTay('theo'), { 2: false }, 'a khong con xem');
  qt('vao', 'c'); assert.deepEqual(theoTay('theo'), { 2: false }, 'c ngoi ghe cua a nhung chua chon');
});

test('sam loc: quan tri tra loi bao Sam va danh thay may; van co nuoc cua quan tri thanh van ep du bai chia ngau nhien', async t => {
  const m = await mo(t); await m.vao('samloc'); let r, x;
  const moi = async () => { do r = await m.choi('samloc', { viec: 'mo', muc: 100 }); while (r.kq.live.done); assert.equal(r.kb, null); assert.equal(r.kq.live.hoi, 1); };
  const dem = () => m.app.q("SELECT COALESCE(SUM(van), 0) n FROM tro_ngay WHERE tro = 'samloc'").get().n, toiGhe1 = async () => { for (let i = 0; i < 4 && (await m.xem('samloc')).tt.luot !== 1 && !m.w().live.samloc.done; i++) r = await m.buoc('samloc', 'may'); return m.xem('samloc'); };
  // Ghe 1 la may tra loi thu nhat, thu hai hoac thu ba tuy nguoi di truoc; ghe khac bao Sam truoc thi chia van khac
  const hoi = async () => { for (;;) { await moi(); r = await m.buoc('samloc', 'khong'); assert.equal(r.status, 200); x = await m.xem('samloc'); if (x.tt.hoi && x.tt.luot === 1) return; for (let i = 0; i < 200 && !m.w().live.samloc.done; i++) await diTiep(); } };
  const diTiep = async () => { const g = m.w().live.samloc; if (g.turn) { await m.qt('che', 'samloc', { tu: false }); await m.buoc('samloc', 'may'); await m.qt('che', 'samloc', { tu: true }); } else r = g.table ? await m.buoc('samloc', 'bo') : await m.buoc('samloc', 'danh', { la: [g.hands[0][0]] }); };
  await hoi(); const so0 = dem(), choi0 = m.w().played;
  assert.ok(x.tt.han > 15000); assert.equal((await m.nhip('samloc')).tiep, false); assert.equal((await m.buoc('samloc', 'may')).status, 400);
  assert.equal((await m.qt('nuoc', 'samloc', { ma: x.tt.ma, viec: 'bo' })).status, 400); assert.equal((await m.qt('nuoc', 'samloc', { ma: x.tt.ma, viec: 'danh', la: [x.tt.bai[1][0]] })).status, 400);
  assert.equal((await m.qt('nuoc', 'samloc', { ma: x.tt.ma, viec: 'bao' })).status, 200); assert.equal((await m.nhip('samloc')).tiep, true);
  r = await m.buoc('samloc', 'may'); assert.deepEqual(r.kq.di[0][0], { p: 1, bao: true }); assert.equal(r.kb, 'epbai'); assert.deepEqual([r.kq.live.sam, r.kq.live.turn, r.kq.live.hoi], [1, 1, 0], 'bao Sam thi ghe 1 di truoc, lai dung cho quan tri');
  x = await m.xem('samloc'); assert.equal(x.ep, true); assert.ok(!x.tt.hoi); assert.equal((await m.qt('nuoc', 'samloc', { ma: x.tt.ma, viec: 'bao' })).status, 400);
  assert.equal((await m.qt('nuoc', 'samloc', { ma: x.tt.ma, viec: 'danh', la: [x.tt.bai[1][0]] })).status, 200); r = await m.buoc('samloc', 'may'); assert.equal(r.kq.di[0][0].cards.length, 1);
  for (let i = 0; i < 200 && !m.w().live.samloc.done; i++) await diTiep();
  assert.equal(m.w().live.samloc.done, true); assert.equal(m.w().live.samloc.ep, 1); assert.equal(dem(), so0); assert.equal(m.w().played, choi0);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM choi_van WHERE tro = 'samloc' AND kb IS NULL AND json_extract(kq, '$.live.van') = ?").get(m.w().live.samloc.van).n, 0); await khop(m);
  // Khong bao: van di tiep, ghe 1 khong bi hoi lai
  await hoi(); await m.qt('nuoc', 'samloc', { ma: x.tt.ma, viec: 'khong' }); await m.nhip('samloc'); r = await m.buoc('samloc', 'may'); assert.deepEqual(r.kq.di[0][0], { p: 1, bao: false });
  assert.equal(m.app.q('SELECT COUNT(*) n FROM nghi_van').get().n, 0);
});

test('tien len: bai chia ngau nhien ma quan tri danh thay mot nuoc thi van khong vao so lieu; chi ngoi cho het gio thi van la van thuong', async t => {
  const m = await mo(t); await m.vao('tienlen'); let r, tay = 0, choi = 0;
  const xong = async danh => {
    do r = await m.choi('tienlen', { viec: 'mo', muc: 100 }); while (r.kq.live.done && ++choi);
    for (let i = 0, da = false; i < 200 && !m.w().live.tienlen.done; i++) {
      const g = m.w().live.tienlen;
      if (g.turn !== 1) { r = g.table ? await m.buoc('tienlen', 'bo') : await m.buoc('tienlen', 'danh', { la: [g.hands[0][0]] }); continue; }
      const x = await m.xem('tienlen');
      if (danh && !da && x.tt.giua.length) { da = true; tay++; assert.equal((await m.qt('nuoc', 'tienlen', { ma: x.tt.ma, viec: 'bo' })).status, 200); r = await m.buoc('tienlen', 'may'); assert.equal(r.kb, 'epbai'); }
      else { await m.qt('che', 'tienlen', { tu: false }); r = await m.buoc('tienlen', 'may'); await m.qt('che', 'tienlen', { tu: true }); }
      assert.equal(r.status, 200);
    }
    return m.w().live.tienlen.ep;
  };
  for (let i = 0; i < 4; i++) if (!await xong(true)) choi++;
  assert.ok(tay); assert.equal(await xong(false), undefined); choi++;
  assert.equal(m.w().played, choi); assert.equal(m.app.q("SELECT SUM(van) n FROM tro_ngay WHERE tro = 'tienlen'").get().n, choi); await khop(m);
});

test('xi dach, cao thap, poker doi bai: la da chon ra dung thu tu; ep giua van cung bo ca van khoi so cuoc', async t => {
  const m = await mo(t);
  await m.vao('xidach'); await m.qt('dat', 'xidach', { ghe: { 0: { la: [[7, 0], [5, 0]] }, 1: { la: [[10, 0], [6, 0]] } } });
  let r = await m.choi('xidach', { viec: 'mo', muc: 100 }); assert.deepEqual(r.kq.live.me, [[7, 0], [5, 0]]); assert.equal(r.kq.live.b[1], null);
  const x = await m.xem('xidach'); assert.deepEqual(x.tt.bai[1], [[10, 0], [6, 0]]); assert.equal(x.ep, true); assert.equal(x.tt.ke.length, 6);
  await m.qt('rut', 'xidach', { la: [[4, 0], [5, 3]] });
  r = await m.buoc('xidach', 'rut'); assert.deepEqual(r.kq.live.me.at(-1), [4, 0]);
  r = await m.buoc('xidach', 'dung'); assert.deepEqual(r.kq.live.b, [[10, 0], [6, 0], [5, 3]]); assert.equal(r.kb, 'epbai');
  // Van chia that, quan tri chi chen la luc doi bai
  await m.vao('pokerdoi'); r = await m.choi('pokerdoi', { viec: 'mo', muc: 100 }); assert.equal(r.kb, null);
  const c = r.kq.live.c, la = [[14, 0], [14, 1], [14, 2], [14, 3], [13, 0], [13, 1], [13, 2]].filter(x => !c.some(y => y[0] === x[0] && y[1] === x[1])).slice(0, 2);
  await m.qt('rut', 'pokerdoi', { la }); r = await m.buoc('pokerdoi', 'doi', { giu: [1, 0, 1, 0, 1] });
  assert.deepEqual([r.kq.live.c[1], r.kq.live.c[3]], la); assert.deepEqual(r.kq.live.c[0], c[0]); assert.equal(r.kb, 'epbai');
  assert.equal(m.app.q("SELECT COUNT(*) n FROM choi_van WHERE tro = 'pokerdoi' AND kb IS NULL").get().n, 0);
  await m.vao('caothap'); await m.qt('rut', 'caothap', { la: [[2, 0]] }); r = await m.choi('caothap', { viec: 'mo', muc: 100 }); assert.deepEqual(r.kq.live.c, [2, 0]);
  await m.qt('rut', 'caothap', { la: [[14, 3]] }); r = await m.buoc('caothap', 'cao'); assert.deepEqual(r.kq.live.c, [14, 3]); r = await m.buoc('caothap', 'lay');
  assert.ok(r.tra > 0); assert.equal(m.w().played, 0); assert.equal(m.app.q('SELECT COUNT(*) n FROM tro_ngay').get().n, 0); await khop(m);
});

test('tien len: ghe quan tri tu danh thi van dung lai cho, het gio may danh ho, nguoi choi khong thay bai up', async t => {
  const m = await mo(t); let r, x;
  await m.vao('tienlen');
  do { // hiem khi chia ra toi trang
    m.app.q('DELETE FROM choi_do').run(); await m.qt('dat', 'tienlen', { ghe: { 0: { la: [[9, 0]] }, 1: { la: [[3, 0], [2, 0], [2, 1]] } } }); await m.nhip('tienlen');
    r = await m.choi('tienlen', { viec: 'mo', muc: 100 });
  } while (r.kq.live.done);
  assert.equal(r.kb, 'epbai'); assert.equal(r.kq.live.turn, 1, 'dung o ghe quan tri'); assert.equal(r.kq.live.table, null); assert.ok(r.kq.live.hands[1].every(c => c === null)); assert.equal(r.kq.live.sap, undefined);
  assert.equal((await m.nhip('tienlen')).tiep, false);
  assert.equal((await m.buoc('tienlen', 'danh', { la: [24] })).status, 400, 'chua toi luot nguoi choi'); assert.equal((await m.buoc('tienlen', 'may')).status, 400, 'con dang cho');
  x = await m.xem('tienlen'); assert.ok(x.tt.han > 15000); assert.equal(x.tt.bai[3].length, 13);
  assert.equal((await m.qt('nuoc', 'tienlen', { ma: x.tt.ma, viec: 'danh', la: [[2, 0]] })).status, 400, 'phai co 3 bich');
  assert.equal((await m.qt('nuoc', 'tienlen', { ma: 'cu', viec: 'danh', la: [[3, 0]] })).status, 409);
  assert.equal((await m.qt('nuoc', 'tienlen', { ma: x.tt.ma, viec: 'danh', la: [[3, 0]] })).status, 200);
  assert.equal((await m.nhip('tienlen')).tiep, true);
  r = await m.buoc('tienlen', 'may'); assert.deepEqual(r.kq.di[0][0].cards, [0]); assert.ok(r.kq.live.turn === 0 || r.kq.live.turn === 1);
  // Danh toi khi quay lai ghe 1, roi chuyen sang may tu choi: di tiep ngay
  for (let i = 0; i < 40 && !m.w().live.tienlen.done && m.w().live.tienlen.turn !== 1; i++) { const g = m.w().live.tienlen; r = g.table ? await m.buoc('tienlen', 'bo') : await m.buoc('tienlen', 'danh', { la: [g.hands[0][0]] }); assert.equal(r.status, 200); }
  if (!m.w().live.tienlen.done) {
    assert.equal((await m.nhip('tienlen')).tiep, false); await m.qt('che', 'tienlen', { tu: false }); assert.equal((await m.nhip('tienlen')).tiep, true);
    assert.equal((await m.buoc('tienlen', 'may')).status, 200);
  }
  for (let i = 0; i < 80 && !m.w().live.tienlen.done; i++) { const g = m.w().live.tienlen; r = g.table ? await m.buoc('tienlen', 'bo') : await m.buoc('tienlen', 'danh', { la: [g.hands[0][0]] }); }
  assert.equal(m.w().live.tienlen.done, true); assert.equal(m.app.q('SELECT COUNT(*) n FROM tro_ngay').get().n, 0); await khop(m);
});

test('ghe tu danh: qua 20 giay thi may di ho; quan tri roi man xem thi ghe tra ve may', () => {
  let gio = 1e9; const { taoBan } = require('../dev/ban-may-chu.js'), g = { van: 'v', buoc: 0, turn: 1, done: false, hands: [[], [], [], []], passed: [] };
  const b = taoBan({ audit() {}, Err: Error, pub: (max, fn) => ({ fn }), nay: () => gio, playerOf: () => ({ id: 7 }), vanDo: () => g });
  const nhip = () => b.routes['POST /api/dev/ban/nhip'].fn({ body: { ban: 'may00001-tienlen', tro: 'tienlen', tt: {}, may: true } }), c = { admin: { name: 'a' }, body: { ban: 'may00001-tienlen' }, query: new URLSearchParams({ ban: 'may00001-tienlen' }) };
  nhip(); b.routes['POST /api/admin/ban/vao'].fn(c);
  assert.equal(b.may(7, 'tienlen', g), 'cho'); assert.equal(b.may(8, 'tienlen', g), null); assert.equal(nhip().tiep, false);
  for (let i = 0; i < 2; i++) { gio += 9000; nhip(); b.routes['GET /api/admin/ban/xem'].fn(c); assert.equal(b.may(7, 'tienlen', g), 'cho'); }
  gio += 2500; assert.equal(nhip().tiep, true); assert.equal(b.may(7, 'tienlen', g), null);
  assert.equal(b.may(7, 'tienlen', g), 'cho', 'luot sau lai cho'); for (let i = 0; i < 2; i++) { gio += 8000; nhip(); } assert.equal(b.may(7, 'tienlen', g), null, 'ghe da tra');
});

test('quan tri vua ngoi vao da chon trong luc may dang nghi: nuoc chi di sau khi van duoc danh dau ep', () => {
  const { taoBan } = require('../dev/ban-may-chu.js'), g = hopLuat('(() => { for (;;) { const g = tlNew(100, null, deck().map(tlCode)); if (!g.done && g.turn) return Object.assign(g, { van: "v", buoc: 0, turn: 1, must: false, table: [0], by: 0 }); } })()'), ban = 'may00001-tienlen';
  const b = taoBan({ audit() {}, Err: Error, pub: (max, fn) => ({ fn }), playerOf: () => ({ id: 7 }), vanDo: () => g }), qt = (viec, body) => b.routes['POST /api/admin/ban/' + viec].fn({ admin: { name: 'a' }, body: { ban, ...body } });
  const nhip = () => b.routes['POST /api/dev/ban/nhip'].fn({ body: { ban, tro: 'tienlen', tt: {}, may: true } });
  nhip(); qt('vao'); assert.equal(b.buoc(7, 'tienlen', g, 'may', {}), null); qt('nuoc', { ma: 'v|0', viec: 'bo' });
  assert.equal(b.may(7, 'tienlen', g), 'cho', 'chua danh dau thi chua di'); assert.equal(nhip().tiep, true);
  assert.deepEqual(b.buoc(7, 'tienlen', g, 'may', {}), { q: [] }); g.sap = { kb: 'epbai', q: [] }; assert.equal(b.may(7, 'tienlen', g).viec, 'bo'); assert.equal(b.may(7, 'tienlen', g), 'cho', 'nuoc chi dung mot lan');
});

test('phom: quan tri boc dung la da chon va danh thay may', async t => {
  const m = await mo(t); await m.vao('phom'); let r;
  do r = await m.choi('phom', { viec: 'mo', muc: 100 }); while (r.kq.live.done);
  const { pmDiscards, pmKey } = hopLuat('({ pmDiscards, pmKey })'), g = r.kq.live;
  r = await m.buoc('phom', 'danh', { la: pmKey(g.hands[0][pmDiscards(g.hands[0], [])[0]]) }); assert.equal(r.kq.live.turn, 1); assert.equal(r.kq.live.phase, 'take');
  let x = await m.xem('phom'); const muon = x.tt.ke[4]; assert.equal(x.tt.noc, 15); await m.qt('rut', 'phom', { la: [muon] });
  assert.equal((await m.qt('nuoc', 'phom', { ma: x.tt.ma, viec: 'boc', la: null })).status, 200); r = await m.buoc('phom', 'may');
  assert.equal(r.kb, 'epbai'); assert.ok(!r.kq.di[0][0].got && !r.kq.di[0][0].c, 'la may boc khong lo cho nguoi choi');
  x = await m.xem('phom'); if (x.tt.xong) return;
  assert.deepEqual(x.tt.bai[1].at(-1), muon); assert.equal(x.tt.buoc, 'discard');
  assert.equal((await m.qt('nuoc', 'phom', { ma: x.tt.ma, viec: 'danh', la: [x.tt.duocDanh[0]] })).status, 200); r = await m.buoc('phom', 'may'); assert.deepEqual(r.kq.di[0][0].c, x.tt.duocDanh[0]);
});

test('nguoi khac khong lay duoc lenh ep; khach khong gan duoc ban vao van may chu', async t => {
  const m = await mo(t); await m.vao('baicao'); await m.qt('dat', 'baicao', { ghe: { 1: { mau: 'batay' } } });
  const b = await m.goi('POST', 'register', { name: 'nguoi_2', pass: 'mat-khau-thu-1' });
  const r = await m.goi('POST', 'choi', { uid: b.json.user.id, ver: b.json.ver, ma: crypto.randomUUID(), tro: 'baicao', cuoc: { muc: 10 } }, b.ck);
  assert.notEqual(r.json.kb, 'epbai'); assert.equal((await m.nhip('baicao')).ep, true, 'lenh van con cho dung nguoi');
  assert.deepEqual((await m.goi('POST', 'dev/ban/lay', { ban: 'may00001-baicao', loai: 'chia' })).json, {});
});

test('lenh cua nguoi choi bi tu choi thi la quan tri da chon va bo bai da xep con nguyen, lan sau van ra dung', async t => {
  const m = await mo(t), sai = async r => { const x = await r; assert.equal(x.status, 400, JSON.stringify(x)); };
  await m.vao('xidach'); await m.qt('dat', 'xidach', { ghe: { 0: { la: [[7, 0], [5, 0]] }, 1: { la: [[10, 0], [6, 0]] } } });
  await sai(m.choi('xidach', { viec: 'mo', muc: 100, camKet: 'a'.repeat(64) })); // cam ket sai: van khong mo, bo da xep con do
  let r = await m.choi('xidach', { viec: 'mo', muc: 100 }); assert.deepEqual(r.kq.live.me, [[7, 0], [5, 0]]);
  await m.qt('rut', 'xidach', { la: [[4, 0]] }); await sai(m.buoc('xidach', 'dung')); // 12 diem, chua duoc dan
  r = await m.buoc('xidach', 'rut'); assert.deepEqual(r.kq.live.me.at(-1), [4, 0]);
  await m.vao('caothap'); await m.qt('rut', 'caothap', { la: [[2, 0]] }); await m.choi('caothap', { viec: 'mo', muc: 100 });
  await m.qt('rut', 'caothap', { la: [[9, 3]] }); await sai(m.buoc('caothap', 'thap')); r = await m.buoc('caothap', 'cao'); assert.deepEqual(r.kq.live.c, [9, 3]);
  await m.vao('pokerdoi'); r = await m.choi('pokerdoi', { viec: 'mo', muc: 100 }); const co = new Set(r.kq.live.c.map(String)), la = [[2, 0], [3, 1], [4, 2], [5, 3], [6, 0], [7, 1]].find(c => !co.has(String(c)));
  await m.qt('rut', 'pokerdoi', { la: [la] }); await sai(m.buoc('pokerdoi', 'doi', { giu: [0, 2, 1, 1, 1] })); r = await m.buoc('pokerdoi', 'doi', { giu: [0, 1, 1, 1, 1] }); assert.deepEqual(r.kq.live.c[0], la);
  await m.vao('baicao'); await m.qt('dat', 'baicao', { ghe: { 1: { mau: 'batay' } } }); await sai(m.choi('baicao', { muc: 100, camKet: 'a'.repeat(64) })); r = await m.choi('baicao', { muc: 100 }); assert.equal(r.kb, 'epbai');
});

test('nguoi choi tat co may giu van, hay mo ban khac, deu khong doc duoc va khong ne duoc lenh quan tri da chon', async t => {
  const m = await mo(t), ban = 'may00001-baicao', ck = (await m.goi('POST', 'login', { name: 'nguoi_1', pass: 'mat-khau-thu-1' })).ck, nhip = (b, may) => m.goi('POST', 'dev/ban/nhip', { ban: b, tro: 'baicao', tt: {}, may, nguoi: 'nguoi_1' }, ck);
  await m.vao('baicao'); await m.qt('dat', 'baicao', { ghe: { 1: { mau: 'batay' } } });
  await nhip('may00002-baicao', true); assert.equal((await m.choi('baicao', { muc: 100 })).kb, 'epbai', 'ban moi hon khong che duoc ban co quan tri');
  await m.qt('dat', 'baicao', { ghe: { 1: { mau: 'batay' } } }); await nhip(ban, false);
  const r = await m.goi('POST', 'dev/ban/lay', { ban, loai: 'chia' }, ck); assert.ok(!r.json.dat, JSON.stringify(r.json));
});
