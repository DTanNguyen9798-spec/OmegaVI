// Van hanh: nhat ky ai mo ho so nguoi choi, den xanh vang do o trang tong quan, va ti le bao nham cua canh bao ti le tra
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), PT = require('../phongthu.js'), MB = require('../minhbach.js'), CD = require('../dev/caudao.js');
const MK = 'mat-khau-thu-1', GIO = 36e5, NGAY = 864e5;

async function mo(t, tao = create, o = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'den-')), app = tao({ dir, ...o }); await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const quan = async (ten, vai = 'chu') => {
    await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); let ck = '';
    const goi = async (p, b) => { const r = await fetch(`${goc}/api/admin/${p}`, { method: b ? 'POST' : 'GET', headers: { cookie: ck, origin: goc, 'content-type': 'application/json' }, ...(b && { body: JSON.stringify(b) }) }), s = r.headers.getSetCookie(); if (s.length) ck = s[0].split(';')[0]; return { st: r.status, j: await r.json() }; };
    assert.equal((await goi('login', { name: ten, pass: MK })).st, 200);
    return Object.assign(goi, { den: async () => Object.fromEntries((await goi('overview')).j.den.map(x => [x.ma, x])) });
  };
  const nguoi = (id, loai = 'nguoi') => app.q('INSERT INTO players(id, name, key, salt, hash, w, created, seen, loai) VALUES(?, ?, ?, ?, ?, ?, 0, 0, ?)').run(id, 'khach' + id, 'khach' + id, Buffer.alloc(16), Buffer.alloc(32), JSON.stringify(blank()), loai);
  const xem = () => app.q('SELECT admin, detail FROM audit WHERE action = ? ORDER BY id').all(PT.XEM_HO_SO).map(x => `${x.admin} ${x.detail}`);
  const banSao = truoc => { fs.mkdirSync(path.join(dir, 'sao-luu'), { recursive: true }); fs.writeFileSync(path.join(dir, 'sao-luu', `tu-dong-${new Date(Date.now() - truoc).toISOString().replace(/[:.]/g, '-')}.db`), ''); };
  return { app, dir, quan, nguoi, xem, banSao };
}

for (const [ten, tao] of [['LIVE', create], ['DEV', taoDev]]) test(`${ten}: mở hồ sơ người chơi thì vào nhật ký, một người xem một hồ sơ chỉ một dòng trong 10 phút, không lưu tên`, async t => {
  const m = await mo(t, tao), a = await m.quan('sep'), h = await m.quan('ho_tro', 'hotro'); m.nguoi(1); m.nguoi(2); m.nguoi(3, 'may');
  await Promise.all([a('player?id=1'), a('qt/chitiet?id=1'), a('player?id=1')]); assert.deepEqual(m.xem(), ['sep #1']);
  await h('qt/chitiet?id=1'); await a('player?id=2'); await a('player?id=2'); assert.deepEqual(m.xem(), ['sep #1', 'ho_tro #1', 'sep #2'], 'người khác xem, hồ sơ khác thì ghi riêng');
  await a('player?id=3'); assert.equal((await a('player?id=99')).st, 404); assert.equal((await a('player?id=abc')).st, 404); await a('qt/nguoi'); await a('players');
  assert.equal((await fetch(`http://127.0.0.1:${m.app.server.address().port}/api/admin/player?id=1`)).status, 401); assert.equal(m.xem().length, 3, 'máy, hồ sơ không có, danh sách, chưa đăng nhập: không ghi');
  // Het 10 phut thi ghi dong moi
  const that = Date.now; t.after(() => { Date.now = that; }); Date.now = () => that() + 9.5 * 60000; await a('player?id=1'); assert.equal(m.xem().length, 3); Date.now = () => that() + 10.5 * 60000; await a('player?id=1'); Date.now = that; assert.equal(m.xem().length, 4);
  // Nhat ky chi giu ma so; ten tra luc xem nen nguoi da xoa tai khoan khong con ten cu o day
  assert.ok(!JSON.stringify(m.app.q('SELECT * FROM audit').all()).includes('khach')); const dong = async () => (await a('audit')).j.list.find(x => x.detail === '#2'); assert.equal((await dong()).ten, 'khach2');
  m.app.q("UPDATE players SET name = 'da_xoa_2' WHERE id = 2").run(); assert.equal((await dong()).ten, 'da_xoa_2'); assert.equal(m.app.kiemNhatKy().hong, null);
});

test('LIVE: từng đèn đổi mức đúng theo số đã có', async t => {
  const m = await mo(t, create, { saoLuuGio: 24 }), { q } = m.app, a = await m.quan('sep'), muc = async (ma, can, chu) => { const x = (await a.den())[ma]; assert.equal(x.muc, can, JSON.stringify(x)); if (chu) assert.match(x.chu, chu); };
  assert.deepEqual(Object.keys(await a.den()), ['so', 'saoluu', 'loi', 'canhbao', 'tra', 'live']);
  await muc('so', 'xanh'); m.nguoi(1); await muc('so', 'xanh'); q('UPDATE so_du SET so_chip = 5 WHERE pid = 1').run(); await muc('so', 'vang', /^1 người chơi/); m.nguoi(2, 'may'); q('UPDATE so_du SET so_chip = 5 WHERE pid = 2').run(); await muc('so', 'do', /máy/);
  await muc('saoluu', 'do', /Chưa có/); m.banSao(-2 * GIO); await muc('saoluu', 'do', /Chưa có/); m.banSao(80 * GIO); await muc('saoluu', 'do', /3 ngày/); m.banSao(40 * GIO); await muc('saoluu', 'vang'); m.banSao(2 * GIO); await muc('saoluu', 'xanh', /2 giờ/);
  m.app.pt.bao('sao_luu', true, 'thử'); await muc('saoluu', 'vang', /cảnh báo/); await muc('canhbao', 'do', /1 nặng/); q("UPDATE canh_bao SET xem = 'sep'").run(); await muc('canhbao', 'xanh'); m.app.pt.bao('x', false, 'nhẹ'); await muc('canhbao', 'vang');
  const loi = (dau, n, luc, cuoi) => q("INSERT INTO loi_js VALUES(?, 'error', 'x', '', '', '', '', ?, ?, ?)").run(dau, n, Date.now() - luc, Date.now() - cuoi);
  await muc('loi', 'xanh'); loi('a', 500, 5 * NGAY, 2 * NGAY); await muc('loi', 'xanh'); loi('b', 500, 5 * NGAY, GIO); await muc('loi', 'vang', /lỗi cũ/); loi('c', 100, 2 * GIO, GIO); await muc('loi', 'do', /100 lần/);
  await muc('tra', 'xam', /chưa tự đo/);
  await muc('live', 'xanh', /5 bàn/); const b = m.app.casino.ban.sicbo; b.pha = 'dat'; b.den = Date.now() + 1000; await muc('live', 'xanh'); b.den = Date.now() - 20000; await muc('live', 'do', /1 bàn đang đứng/); b.pha = 'nghi';
  const cuoc = van => q("INSERT INTO lv_cuoc(van, ban, pid, cua, dat) VALUES(?, 'sicbo', 1, '{}', 10)").run(van); cuoc(Date.now()); await muc('live', 'xanh'); cuoc(Date.now() - 11 * 60000); await muc('live', 'do', /1 cược/); q('DELETE FROM lv_cuoc').run();
  await a('game', { id: 'sicbo', off: true }); await muc('live', 'vang', /1\/5/);
  // Mot den hong khong lam sap ca trang
  const im = console.error; console.error = () => {}; t.after(() => { console.error = im; }); q('DROP TABLE loi_js').run(); const x = await a('overview'); assert.equal(x.st, 200); assert.equal(x.j.den.find(y => y.ma === 'loi').muc, 'vang'); assert.equal(x.j.players, 1);
});

test('không bật lịch sao lưu: bản chép tay trong 7 ngày là vàng, không bao giờ xanh', async t => {
  const m = await mo(t), a = await m.quan('sep'); m.banSao(8 * NGAY); assert.equal((await a.den()).saoluu.muc, 'do'); m.banSao(3 * NGAY); const x = (await a.den()).saoluu; assert.equal(x.muc, 'vang'); assert.match(x.chu, /đang tắt/);
});

test('mỗi vai chỉ nhận đèn của mục mình mở được', async t => {
  for (const tao of [create, taoDev]) {
    const m = await mo(t, tao), ma = async vai => Object.keys(await (await m.quan('nv_' + vai, vai)).den());
    assert.deepEqual(await ma('chu'), ['so', 'saoluu', 'loi', 'canhbao', 'tra', 'live']); assert.deepEqual(await ma('quanly'), ['so', 'saoluu', 'canhbao', 'tra', 'live']); assert.deepEqual(await ma('ketoan'), ['so', 'tra', 'live']); assert.deepEqual(await ma('hotro'), ['so', 'live']);
  }
});

test('DEV: đèn sổ chip theo cầu dao, đèn tỉ lệ trả theo số đã đo và không tự tính lại, sao lưu là không áp dụng', async t => {
  const m = await mo(t, taoDev, { canSoi: true }), { q, tx } = m.app, a = await m.quan('sep'); let d = await a.den();
  assert.deepEqual([d.so.muc, d.saoluu.muc, d.tra.muc], ['xanh', 'xam', 'xam']); assert.match(d.tra.chu, /Chưa đo/);
  q("UPDATE dung_cuoc SET co = 'Ví #7 có 5 chip', luc = 1").run(); d = (await a.den()).so; assert.equal(d.muc, 'do'); assert.doesNotMatch(d.chu, /#7/, 'không đưa chi tiết của Chủ cho mọi vai'); q('UPDATE dung_cuoc SET co = NULL').run();
  q("INSERT INTO cau_dao VALUES('taixiu', -1, 1)").run(); d = (await a.den()).tra; assert.deepEqual([d.muc, d.tro], ['do', ['taixiu']]); q('DELETE FROM cau_dao').run();
  // Bo do rieng de goi do ngay, khong doi 2 phut
  m.nguoi(1); tx(() => { for (let i = 0; i < 2500; i++) q("INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, van) VALUES(1, ?, 'taixiu', ?, '{}', 100, ?, 0, 1, '{}', ?)").run('m' + i, Date.now() - NGAY, i % 2 ? 194 : 0, 'v' + i); });
  const mb = MB.gan({ store: m.app, Err: Error, pub: (_, fn) => fn, cfg: () => JSON.parse(q('SELECT json FROM config').get().json) }); t.after(() => mb.dong()); assert.equal(mb.denTra().muc, 'xam');
  await mb.soDo(); assert.deepEqual([mb.denTra().muc, /^1\/\d+ trò/.test(mb.denTra().chu)], ['xanh', true]);
  const that = Date.now; Date.now = () => that() + 8 * GIO; try { assert.equal(mb.denTra().muc, 'vang'); } finally { Date.now = that; }
  await a('qt/tile', { doi: { taixiu: 90 }, reason: 'thử', key: 'khoa-thu-01' }); assert.equal(mb.denTra().muc, 'xam', 'vừa đổi tỉ lệ thì số cũ không nói gì');
});

test('cảnh báo tỉ lệ trả: trò trả đúng, nhìn đi nhìn lại nhiều lần vẫn không báo; ngưỡng 95% thường thì báo nhầm rất nhiều; lệch thật thì bắt được', () => {
  let h = 20261224; const rnd = () => { h = h + 0x6D2B79F5 | 0; let x = Math.imul(h ^ h >>> 15, 1 | h); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 2 ** 32; }; // mulberry32, co hat nen lan nao cung nhu nhau
  // Moi chuoi: van cuoc 10 den 500, xem lai sau moi 1.000 van. Tra ve so chuoi co bao (dung nguong that) va so chuoi co bao neu dung khoang tin cay 95% thuong
  function chay(he, R, chuoi, moc, k) {
    let bao = 0, tho = 0;
    for (let c = 0; c < chuoi; c++) {
      const s = { n: 0, d: 0, t: 0, dd: 0, tt: 0, dt: 0 }; let x = 0, y = 0;
      for (let i = 0; i < moc; i++) {
        for (let j = 0; j < 1000; j++) { const d = [10, 10, 50, 100, 500][Math.floor(rnd() * 5)], v = rnd() < R / he ? d * he : 0; s.n++; s.d += d; s.t += v; s.dd += d * d; s.tt += v * v; s.dt += d * v; }
        const u = MB.uocLuong(s); if (CD.xet(s, k)) x = 1; if (u.tiLe !== null && Math.abs(u.tiLe - .97) > u.sai) y = 1;
      }
      bao += x; tho += y;
    }
    return [bao, tho];
  }
  const TRO = [[2, 1], [12, 3.5], [210, 14.5]].map(([he, dao]) => [he, { thap: .97, cao: .97, dao, le: false }]); // tien deu, giai vua, giai hiem 210 lan
  let bao = 0, tho = 0; for (const [he, k] of TRO) { const r = chay(he, .97, 100, 40, k); bao += r[0]; tho += r[1]; }
  assert.equal(bao, 0, '300 chuỗi, 12.000 lần nhìn'); assert.ok(tho > 90, `ngưỡng 95% thường báo nhầm ${tho}/300 chuỗi`);
  const [bat] = chay(2, .87, 40, 40, TRO[0][1]); assert.equal(bat, 40, 'trả thấp 10 điểm phải bị bắt trong 40.000 ván');
});

test('trang tổng quan: mỗi mức có hình và chữ riêng, chữ được thoát, không mở được mục thì không là nút; thiếu số thì trang vẫn vẽ', async () => {
  const nut = {}, moc = () => ({ style: {}, dataset: {}, elements: new Proxy({}, { get: (o, k) => o[k] ??= {} }), appendChild: x => x, addEventListener() {}, classList: { add() {} } });
  const ctx = vm.createContext({ GAMES: [{ id: 'taixiu', name: 'Tài <Xỉu>' }], PROMO_TYPES: {}, REWARDS: {}, esc: s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), window: {}, day: () => '', addEventListener() {}, setTimeout, clearTimeout,
    document: { documentElement: { dataset: {} }, title: '', head: moc(), createElement: moc, getElementById: id => nut[id] ??= moc(), querySelectorAll: () => [], querySelector: s => /"(tile|loi)"/.test(s) ? null : {}, addEventListener() {} } });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'admin.js'), 'utf8'), ctx); const ve = ds => vm.runInContext(`veDen(${JSON.stringify(ds)})`, ctx);
  const h = ve([{ ma: 'so', muc: 'do', chu: '<b>x</b>' }, { ma: 'loi', muc: 'vang', chu: 'y' }, { ma: 'live', muc: 'xanh', chu: 'z' }, { ma: 'tra', muc: 'xam', chu: 't:', tro: ['taixiu'] }]);
  for (const x of ['■</span> Gấp', '▲</span> Cần xem', '●</span> Ổn', '○</span> Chưa có số', 'Có 1 việc gấp, 1 việc cần xem.', 'Tài &#60;Xỉu&#62;']) assert.ok(h.includes(x), x);
  assert.ok(!h.includes('<b>x</b>')); assert.equal(h.match(/<button/g).length, 2, 'mục không mở được thì không là nút'); assert.equal(ve(undefined), '');
});

test('DEV bật sao lưu tự động thì đèn sao lưu tính như bản thật; tắt thì xám', async t => {
  const m = await mo(t, taoDev, { saoLuuGio: 24 }), a = await m.quan('sep'); assert.equal((await a.den()).saoluu.muc, 'do'); m.banSao(2 * GIO); assert.equal((await a.den()).saoluu.muc, 'xanh');
  const n = await mo(t, taoDev), b = await n.quan('sep'); assert.equal((await b.den()).saoluu.muc, 'xam');
});
