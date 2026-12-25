// Phan quyen kieu ERP: Chu tu tao vai tro, tick quyen; may chu chan tung duong. Moi duong /api/admin/* phai khai quyen, quen thi test nay do
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawnSync } = require('node:child_process');
const S = require('../server.js'), { taoDev } = require('../dev.js'), PQ = require('../phanquyen.js'), PT = require('../phongthu.js'), { create, setAdmin, openDb, blank } = S;
const MK = 'mat-khau-thu-1', GOC = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(GOC, f), 'utf8'), LIVE = PQ.bang(false), DEV = PQ.bang(true);
const donTam = d => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) { if (!['EPERM', 'EBUSY', 'ENOTEMPTY'].includes(e.code)) throw e; } };
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pq-')); t.after(() => donTam(d)); return d; };
const ngan = k => k.replace('/api/admin/', ''), quanTri = app => Object.keys(app.routes).filter(k => /^\w+ \/api\/admin\//.test(k)).map(ngan);
let so = 0; const khoa = () => `khoa-pq-${++so}`, LY = 'thử phân quyền';

async function mo(t, tao = create, { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pq-')), limits = {}, ...o } = {}) {
  const app = tao({ dir, ...o, limits: { register: 1000, login: 1000, loginIp: 1000, loginName: 1000, ...limits } }); let dong = false;
  const tat = async () => { if (!dong) { dong = true; await app.close(); } }; t.after(async () => { await tat(); donTam(dir); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
  const khach = () => { let ck = ''; return async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }), s = r.headers.getSetCookie().map(x => x.split(';')[0]); if (s.length) ck = s.join('; '); return { st: r.status, j: await r.json().catch(() => null) }; }; };
  const quan = async (ten, vai = 'chu') => { await setAdmin(app, ten, MK); app.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten); const c = khach(), r = await c('POST', 'admin/login', { name: ten, pass: MK }); assert.equal(r.st, 200, JSON.stringify(r.j)); return c; };
  const nguoi = async ten => { const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK, w: blank() }); assert.equal(r.st, 200, JSON.stringify(r.j)); return Object.assign(c, { id: r.j.user.id }); };
  const vai = async (chu, ten, quyen) => { const r = await chu('POST', 'admin/pt/vaitro', { ten, quyen, reason: LY }); assert.equal(r.st, 200, JSON.stringify(r.j)); return r.j.ma; };
  return { app, dir, tat, khach, quan, nguoi, vai, chip: p => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(p.id).w).chip, nk: () => app.q("SELECT * FROM audit WHERE action LIKE '%vai trò%' ORDER BY id").all() };
}
const doi = async (chu, ma, quyen, them = {}) => { const v = (await chu('GET', 'admin/pt/quyen')).j.vaiTro.find(x => x.ma === ma); return chu('POST', 'admin/pt/vaitro', { ma, ver: v.ver, ten: v.ten, quyen, reason: LY, ...them }); };

// Bang QUYEN cu cua phongthu.js truoc khi co phan quyen (chep nguyen), cong quyen marketing.js va naprut.js tu khai. KHONG sua cho khop ma moi: day la moc de so
const AI = ['GET pt', 'POST 2lop/tao', 'POST 2lop/bat', 'POST 2lop/tat', 'POST matkhau', 'POST logout'];
const XEM = ['GET overview', 'GET players', 'GET player', 'GET qt/nguoi', 'GET qt/chitiet', 'GET nghivan'];
const TIEN = ['GET plays', 'GET audit', 'GET qt/bc', 'GET qt/baocao', 'GET qt/baocao/nguoi', 'GET qt/baocao/csv', 'GET qt/sukien', 'GET qt/sukien/nhan', 'GET qt/qc', 'GET qt/mon', 'GET qt/tile', 'GET qt/sanh', 'GET qt/phao', 'GET qt/them', 'GET qt/may'];
const HT = ['GET ht', 'GET ht/phieu', 'GET ht/mau', 'GET ht/baocao', 'POST ht/traloi', 'POST ht/sua'], PHAT_XEM = ['GET phat', 'GET phat/bc', 'POST phat/uoc'], NR_CS = ['POST nr/gan', 'POST nr/cong', 'POST nr/tuchoi', 'POST nr/rut'];
const CU = {
  hotro: [...AI, ...XEM, 'POST player/lock', ...HT, 'GET ch', 'POST ch/khoa', 'GET nr', ...NR_CS],
  ketoan: [...AI, ...XEM, ...TIEN, 'POST qt/phi', 'POST qt/phi/xoa', 'GET ch', ...PHAT_XEM, 'GET nr', 'GET mk'],
  quanly: [...AI, ...XEM, ...TIEN, ...HT, 'POST ht/mau', 'POST ht/phieumau', 'GET ch', 'POST ch/khoa', 'POST ch/cho', 'POST ch/hoan', ...PHAT_XEM, 'POST phat', 'POST phat/huy', 'POST pt/duyet', 'GET config', 'POST player/lock', 'POST player/adjust', 'POST qt/chinh', 'POST qt/chuyen', 'POST promo', 'POST promo/order', 'POST promo/delete', 'POST game', 'POST feature', 'POST qt/mon', 'POST qt/qc', 'POST qt/qc/hinh', 'POST qt/may/bat', 'POST qt/may/cap', 'POST pt/xem',
    'GET nr', ...NR_CS, 'POST nr/tk', 'POST nr/vip', 'GET mk', 'POST mk/cd', 'POST mk/bat', 'POST mk/xoa', 'POST mk/ngay', 'POST mk/mau', 'POST mk/nuoc'],
};

test('bốn vai có sẵn: quyền mặc định đúng y bảng cũ, trên LIVE và DEV', async t => {
  const live = await mo(t), dev = await mo(t, taoDev, { canSoi: true });
  for (const [m, coDuyet] of [[live, false], [dev, true]]) for (const v of Object.keys(CU)) {
    const co = quanTri(m.app).filter(k => m.app.pt.duocLam(v, k)).sort(), nen = CU[v].filter(k => m.app.routes[k.replace(' ', ' /api/admin/')]).sort();
    assert.deepEqual(co, nen, v); assert.ok(!coDuyet || nen.length === CU[v].length, 'bảng cũ có đường không còn');
  }
  for (const m of [live, dev]) for (const k of quanTri(m.app)) assert.equal(m.app.pt.duocLam('chu', k), true);
  for (const v of ['la', '', undefined, null, 'constructor', '__proto__']) for (const k of [...quanTri(live.app), 'GET duong-moi']) assert.equal(live.app.pt.duocLam(v, k), false, `${v} ${k}`);
});

test('mọi đường /api/admin/* của LIVE (hai chế độ chip) và DEV đều đã khai quyền, khai một nơi, không khai thừa', async t => {
  const dir = tam(t); await create({ dir }).close(); await require('../chuyenvi.js').chuyen({ dir, bat: true, create, openDb, Err: S.Err, ghiNghi() {}, saoLuu: require('../saoluu.js').saoLuu });
  const live = await mo(t), giu = await mo(t, create, { dir, giuChip: true }), dev = await mo(t, taoDev, { canSoi: true });
  for (const [ten, B, ds] of [['LIVE', LIVE, [live, giu]], ['DEV', DEV, [dev]]]) {
    const that = new Set(ds.flatMap(m => quanTri(m.app))), chiChu = B.chiChu.flatMap(([, ...d]) => d), khai = [...B.DUONG.keys(), ...chiChu, ...PQ.AI_CUNG, ...PQ.CONG_KHAI];
    assert.deepEqual([...that].filter(k => !khai.includes(k)), [], `${ten}: đường mới chưa khai quyền. Khai vào phanquyen.js (chỉ DEV: dev/phanquyen-dev.js)`);
    assert.deepEqual(khai.filter(k => !that.has(k)), [], `${ten}: khai đường không có thật`); assert.equal(new Set(khai).size, khai.length, `${ten}: một đường khai hai nơi`);
    for (const m of ds) for (const k of quanTri(m.app)) assert.equal(m.app.routes[k.replace(' ', ' /api/admin/')].role, PQ.CONG_KHAI.includes(k) ? 'public' : 'admin', k);
    // Mo dun nao con tu khai vai thi phai trung mac dinh, de nguoi doc khong hieu nham
    for (const m of ds) for (const k of quanTri(m.app)) { const r = m.app.routes[k.replace(' ', ' /api/admin/')]; if (r.vai) assert.deepEqual([...r.vai].sort(), Object.keys(CU).filter(v => m.app.pt.duocLam(v, k)).sort(), k); }
  }
  // Muc cua LIVE khong keo theo duong cua DEV
  for (const x of LIVE.muc) for (const [, ...d] of Object.values(x.quyen)) for (const k of d) assert.ok(quanTri(live.app).includes(k), k);
  // Them mot duong ma quen khai: chi Chu goi duoc, ke ca khi duong do tu khai vai
  for (const m of [live, dev]) {
    const chu = await m.quan('sep'), het = await m.vai(chu, 'Đủ quyền', [...(m === dev ? DEV : LIVE).QUYEN.keys()]);
    m.app.routes['GET /api/admin/quen-khai'] = { role: 'admin', max: 0, fn: () => ({ lo: 1 }), vai: ['quanly', het] };
    for (const v of ['quanly', 'ketoan', 'hotro', het]) assert.equal((await (await m.quan(`nv_${v}`.slice(0, 20), v))('GET', 'admin/quen-khai')).st, 403, v); assert.equal((await chu('GET', 'admin/quen-khai')).st, 200);
  }
});

test('gọi thật: vai tự tạo tick HẾT mọi ô vẫn không gọi được đường nào chỉ Chủ; vai trống chỉ có mục Bảo vệ', async t => {
  for (const [tao, B, o] of [[create, LIVE, {}], [taoDev, DEV, { canSoi: true }]]) {
    const m = await mo(t, tao, o), chu = await m.quan('sep'), a = await m.quan('nv_het', await m.vai(chu, 'Hết', [...B.QUYEN.keys()])), b = await m.quan('nv_trong', await m.vai(chu, 'Trống', []));
    const chiChu = B.chiChu.flatMap(([, ...d]) => d);
    for (const k of quanTri(m.app)) {
      if (PQ.CONG_KHAI.includes(k) || k === 'POST logout') continue; const [g, d] = k.split(' '), ra = await a(g, `admin/${d}`), rb = await b(g, `admin/${d}`);
      assert.equal(ra.st === 403, chiChu.includes(k), `Hết ${k}: ${ra.st} ${JSON.stringify(ra.j).slice(0, 200)}`); assert.equal(rb.st === 403, !AI.includes(k), `Trống ${k}: ${rb.st}`);
    }
    assert.ok(tao === create || ['GET dt', 'POST dt/goi', 'POST maycap/dat', 'POST ban/che', 'GET loi', 'POST kp/xu', 'POST km/tao'].every(k => chiChu.includes(k)));
    const me = (await a('GET', 'admin/me')).j; assert.equal(me.tenVai, 'Hết'); for (const k of me.quyen) assert.ok(!chiChu.includes(k), k);
    const p = (await b('GET', 'admin/pt')).j; assert.deepEqual([p.nguoi, p.canhBao, p.nhatKy], [null, null, null]); assert.deepEqual(p.cho ?? [], []);
  }
});

test('mỗi ô tick chỉ mở đúng các đường của ô đó', () => {
  for (const B of [LIVE, DEV]) for (const [k, x] of B.QUYEN) {
    const v = k.split('.')[1], ds = new Set([k]), mo = [...B.DUONG.keys()].filter(d => B.mo(ds, d)); assert.deepEqual(mo.sort(), x.quyen[v].slice(1).sort(), k);
    assert.ok(x.quyen[v][0].length > 10, 'thiếu mô tả ' + k); for (const c of x.can ?? []) assert.ok(B.QUYEN.has(c), c);
    if (v === 'xem') for (const d of mo) assert.ok(d.startsWith('GET ') || ['POST pt/xem', 'POST phat/uoc'].includes(d), `${k} chỉ được xem: ${d}`);
  }
  // Mac dinh cung phai tick kem du quyen xem, neu khong thi trang khong luu lai duoc
  for (const [v, ds] of Object.entries(DEV.macDinh)) for (const k of ds) { const x = DEV.QUYEN.get(k); assert.ok(x, `${v} ${k}`); for (const c of [...x.quyen.xem ? [`${x.ma}.xem`] : [], ...x.can ?? []]) assert.ok(ds.has(c), `${v} ${k} thiếu ${c}`); }
});

test('chỉ Chủ chỉnh phân quyền: không ai tự nâng quyền, không giao được việc chỉ Chủ, không đụng được vai Chủ và Chủ cuối cùng', async t => {
  const m = await mo(t), chu = await m.quan('sep'), het = await m.vai(chu, 'Hết', [...LIVE.QUYEN.keys()]), a = await m.quan('nv_a', het), ql = await m.quan('nv_ql', 'quanly'), truoc = m.nk().length;
  for (const c of [a, ql]) for (const [d, b] of [['pt/vaitro', { ma: het, ver: 1, ten: 'Hết', quyen: ['nguoi.xem'] }], ['pt/vaitro', { ten: 'Lén', quyen: [] }], ['pt/vaitro/macdinh', { ma: 'quanly', ver: 0 }], ['pt/vaitro/xoa', { ma: het, ver: 1 }], ['pt/vai', { ten: 'nv_a', vai: 'chu' }], ['pt/tao', { ten: 'lén_vào', pass: MK, vai: 'chu', cua: MK }], ['pt/duoi', { ten: 'sep' }]]) assert.equal((await c('POST', `admin/${d}`, { ...b, reason: LY })).st, 403, d);
  assert.equal((await a('GET', 'admin/pt/quyen')).st, 403); assert.equal(m.nk().length, truoc);
  const thu = (b, x = 'pt/vaitro') => chu('POST', `admin/${x}`, { reason: LY, ...b }).then(r => r.st);
  for (const quyen of [['*'], ['chu'], ['tile.sua'], ['loi.xem'], ['pt.sua'], ['dautu.xem'], ['phat.xem'], ['GET loi'], [1], [null], 'nguoi.xem', null, { length: 1 }, ['__proto__'], Array(500).fill('nguoi.xem')]) assert.equal(await thu({ ten: 'Lạ', quyen }), 400, JSON.stringify(quyen).slice(0, 40));
  assert.equal(await thu({ ten: 'Lạ', quyen: ['nguoi.sua'] }), 400, 'sửa phải kèm xem'); assert.equal(await thu({ ten: 'Lạ', quyen: ['sodu.sua'] }), 400);
  for (const [x, b] of [['pt/vaitro', { quyen: [] }], ['pt/vaitro/xoa', {}], ['pt/vaitro/macdinh', {}]]) { assert.equal(await thu({ ma: 'chu', ver: 0, ...b }, x), 403, x); for (const ma of ['vt_la', '__proto__', null, 5, {}]) assert.equal(await thu({ ma, ver: 0, ...b }, x), 404, x); }
  assert.equal(await thu({ ma: 'quanly', ver: 0 }, 'pt/vaitro/xoa'), 400); assert.equal(await thu({ ma: het, ver: 1 }, 'pt/vaitro/macdinh'), 400);
  assert.equal((await chu('POST', 'admin/pt/vaitro', { ten: 'Không lý do', quyen: [] })).st, 400);
  for (const vai of [het, 'hotro']) assert.equal((await chu('POST', 'admin/pt/vai', { ten: 'sep', vai, reason: LY })).st, 400, 'Chủ cuối cùng');
  for (const vai of ['vt_la', 'constructor', '', null]) assert.equal((await chu('POST', 'admin/pt/vai', { ten: 'nv_a', vai, reason: LY })).st, 400);
  assert.equal((await chu('POST', 'admin/pt/tao', { ten: 'nguoi_moi', pass: 'mot-cau-kha-dai-9', vai: het, cua: MK })).st, 200); assert.equal(m.app.q("SELECT vai FROM admins WHERE key = 'nguoi_moi'").get().vai, het);
  assert.equal((await m.quan('sep2')) && (await chu('POST', 'admin/pt/vai', { ten: 'sep', vai: het, reason: LY })).st, 200, 'còn Chủ khác thì hạ được'); assert.equal((await chu('GET', 'admin/pt/quyen')).st, 403, 'hạ rồi thì mất quyền ngay');
});

test('tên vai trò: thoát HTML, không trùng, không giả tên có sẵn, không ký tự ẩn', async t => {
  const m = await mo(t), chu = await m.quan('sep'), tao = ten => chu('POST', 'admin/pt/vaitro', { ten, quyen: [], reason: LY }).then(r => r.st);
  for (const x of ['Chủ', 'chu', ' CHỦ ', 'Quản  lý', 'ho tro']) assert.equal(await tao(x), 409, x); for (const x of ['', 'a', 'x'.repeat(31), 'a\nb', 'Ch\u200bủ', 'a\u202eb', 5, null, {}]) assert.equal(await tao(x), 400, String(x));
  const doc1 = '<img src=x onerror=1>'; assert.equal(await tao(doc1), 200); assert.equal(await tao(doc1.toUpperCase()), 409); assert.ok(m.nk().at(-1).detail.startsWith(doc1), 'nhật ký giữ nguyên chữ, trang thoát lúc hiện');
  // Tren trang: moi cho hien ten vai deu qua esc
  const js = doc('admin-pt.js').split('\n').filter(l => !l.includes('prompt(')).join('\n'); // prompt hien chu tho, khong phai HTML
  assert.doesNotMatch(js, /\$\{(?:v|x|t)\.(?:ten|tenVai)\}/); assert.doesNotMatch(js, /Object\.entries\(r\.vai\)[^`]*`<option[^`]*>\$\{v\}/);
});

test('sửa quyền có hiệu lực ngay với phiên đang mở; hai Chủ không đè nhau; xóa vai đang gán thì từ chối; nhật ký ghi trước và sau', async t => {
  const m = await mo(t), chu = await m.quan('sep'), ma = await m.vai(chu, 'Chăm khách', ['nguoi.xem']), a = await m.quan('nv_a', ma), p = await m.nguoi('khach_a');
  const khoaP = () => a('POST', 'admin/player/lock', { id: p.id, locked: false, reason: LY }).then(r => r.st);
  assert.equal((await a('GET', 'admin/players')).st, 200); assert.equal(await khoaP(), 403);
  assert.equal((await doi(chu, ma, ['nguoi.xem', 'nguoi.sua'])).st, 200); assert.equal(await khoaP(), 200); assert.ok((await a('GET', 'admin/me')).j.quyen.includes('POST player/lock'));
  let d = m.nk().at(-1); assert.equal(d.admin, 'sep'); assert.equal(d.action, 'Sửa vai trò'); assert.match(d.detail, /Trước: Người chơi \(xem\)\. Sau: Người chơi \(xem, sửa\)\. Thêm: Người chơi \(sửa\)\. Bỏ: không\. Lý do: thử phân quyền/);
  assert.equal((await doi(chu, ma, [])).st, 200); assert.equal((await a('GET', 'admin/players')).st, 403); assert.equal((await a('GET', 'admin/pt')).st, 200, 'phiên vẫn còn');
  assert.equal((await doi(chu, ma, ['nguoi.xem'], { ver: 1 })).st, 409, 'trang cũ'); assert.equal((await doi(chu, ma, [], { ver: undefined })).st, 409);
  const ver = m.app.q('SELECT ver FROM vai_tro WHERE ma = ?').get(ma).ver, xoa = () => chu('POST', 'admin/pt/vaitro/xoa', { ma, ver, reason: LY }); let r = await xoa(); assert.equal(r.st, 409); assert.match(r.j.error, /nv_a/);
  assert.equal((await chu('POST', 'admin/pt/vai', { ten: 'nv_a', vai: 'ketoan', reason: LY })).st, 200); assert.match(m.nk().at(-1).detail, /^nv_a: Chăm khách → Kế toán/); assert.equal((await xoa()).st, 200); assert.equal((await xoa()).st, 404);
  assert.equal(m.nk().at(-1).action, 'Xóa vai trò'); assert.equal((await chu('POST', 'admin/pt/vai', { ten: 'nv_a', vai: ma, reason: LY })).st, 400);
  // Vai co san: sua duoc, ve mac dinh duoc
  assert.equal((await a('GET', 'admin/audit')).st, 200); assert.equal((await doi(chu, 'ketoan', ['tongquan.xem'], { ten: 'Tên khác' })).st, 200); assert.equal((await a('GET', 'admin/audit')).st, 403); assert.equal((await a('GET', 'admin/me')).j.tenVai, 'Kế toán');
  assert.equal((await chu('POST', 'admin/pt/vaitro/macdinh', { ma: 'ketoan', ver: 1, reason: LY })).st, 200); assert.equal((await a('GET', 'admin/audit')).st, 200); assert.deepEqual((await a('GET', 'admin/me')).j.quyen.sort(), CU.ketoan.filter(k => m.app.routes[k.replace(' ', ' /api/admin/')]).sort());
  d = m.nk().at(-1); assert.equal(d.action, 'Đưa vai trò về mặc định'); assert.match(d.detail, /Trước: Tổng quan \(xem\)\. Sau: .*Báo cáo \(xem, sửa\)/); assert.equal(m.app.kiemNhatKy().hong, null);
  assert.ok(m.app.q("SELECT 1 FROM canh_bao WHERE khoa LIKE ?").get(`%|doi_quyen:${ma}`), 'thêm quyền thì có cảnh báo');
});

test('vai tự tạo vẫn chịu hạn mức cộng chip, LIVE và DEV', async t => {
  for (const tao of [create, taoDev]) {
    const m = await mo(t, tao, { limits: { hanMuc: 1000 } }), chu = await m.quan('sep'), a = await m.quan('nv_a', await m.vai(chu, 'Cộng chip', ['nguoi.xem', 'sodu.sua'])), p = await m.nguoi('khach_a'), dau = m.chip(p);
    const cong = so => a('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so, reason: LY, key: khoa() }).then(r => r.st); assert.equal(await cong(900), 200); assert.equal(await cong(200), 403); assert.equal(m.chip(p), dau + 900);
    assert.equal((await a('POST', 'admin/player/adjust', { id: p.id, field: 'chip', amount: 101, reason: LY })).st, 403);
  }
});

test('DEV: duyệt lệnh lớn vẫn cần hai người; người duyệt phải có cả quyền duyệt lẫn quyền làm lệnh; mất quyền giữa chừng thì không duyệt được', async t => {
  const m = await mo(t, taoDev, { limits: { canDuyet: 1000 } }), chu = await m.quan('sep'), p = await m.nguoi('khach_a'), dau = m.chip(p);
  const du = await m.vai(chu, 'Cộng và duyệt', ['nguoi.xem', 'sodu.sua', 'duyetlon.duyet']), a = await m.quan('nv_a', du), b = await m.quan('nv_b', du), chiDuyet = await m.quan('nv_c', await m.vai(chu, 'Chỉ duyệt', ['duyetlon.duyet'])), chiCong = await m.quan('nv_d', await m.vai(chu, 'Chỉ cộng', ['nguoi.xem', 'sodu.sua']));
  const xin = async c => { const r = await c('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 5000, reason: LY, key: khoa() }); assert.equal(r.st, 409); return r.j.choDuyet; }, duyet = (c, id) => c('POST', 'admin/pt/duyet', { id, ok: true }).then(r => r.st);
  let id = await xin(a); assert.equal(await duyet(a, id), 403, 'không tự duyệt'); assert.equal(await duyet(chiDuyet, id), 403); assert.equal(await duyet(chiCong, id), 403); assert.equal(m.chip(p), dau);
  assert.equal((await chiDuyet('GET', 'admin/pt')).j.cho.length, 0); assert.equal((await b('GET', 'admin/pt')).j.cho.length, 1);
  assert.equal(await duyet(b, id), 200); assert.equal(m.chip(p), dau + 5000);
  // Nguoi duyet co tu lau (khong co dong Tao quan tri), nhung quyen cua vai vua sua: van bao
  m.app.q("INSERT INTO admins(name, key, salt, hash, vai) SELECT 'nv_cu', 'nv_cu', salt, hash, vai FROM admins WHERE key = 'nv_b'").run(); const cu = m.khach(); await cu('POST', 'admin/login', { name: 'nv_cu', pass: MK });
  id = await xin(a); assert.equal(await duyet(cu, id), 200); assert.match(m.app.q('SELECT nd FROM canh_bao WHERE khoa LIKE ?').get(`%|duyet_moi:${id}`).nd, /vừa bị sửa/); assert.equal(m.chip(p), dau + 10000);
  id = await xin(a); assert.equal((await doi(chu, du, ['nguoi.xem', 'duyetlon.duyet'])).st, 200); assert.equal(await duyet(b, id), 403); assert.equal(await duyet(chu, id), 403, 'người xin mất quyền'); assert.equal(m.chip(p), dau + 10000);
});

test('DEV: khóa mua và mở khóa mua là hai quyền; quyền duyệt nạp rút tách khỏi quyền sửa', async t => {
  const m = await mo(t, taoDev), chu = await m.quan('sep'), p = await m.nguoi('khach_a'), a = await m.quan('nv_a', await m.vai(chu, 'Khóa mua', ['cuahang.xem', 'cuahang.sua'])), b = await m.quan('nv_b', await m.vai(chu, 'Mở khóa', ['cuahang.xem', 'cuahang.duyet', 'naprut.xem', 'naprut.duyet']));
  const k = (c, khoa) => c('POST', 'admin/ch/khoa', { id: p.id, khoa, reason: LY }).then(r => r.st); assert.equal(await k(a, true), 200); assert.equal(await k(a, false), 403); assert.equal(await k(b, false), 200); assert.equal(await k(b, true), 403);
  assert.equal((await b('POST', 'admin/nr/rut')).st !== 403, true); for (const d of ['nr/tk', 'nr/cau', 'nr/the', 'ch/goi']) assert.equal((await b('POST', `admin/${d}`)).st, 403, d);
  assert.deepEqual((await b('GET', 'admin/me')).j.lienKet.sort(), ['qt-cuahang.html', 'qt-naprut.html']);
});

test('nâng cấp dữ liệu cũ LIVE và DEV: vai đang có giữ nguyên, chạy lại nhiều lần không đổi; dữ liệu hỏng thì khóa chứ không mở', async t => {
  for (const tao of [create, taoDev]) {
    const dir = tam(t); let m = await mo(t, tao, { dir }); await m.quan('sep'); await m.quan('nv_kt', 'ketoan'); m.app.db.exec('DROP TABLE vai_tro'); await m.tat(); // co so du lieu cua ban truoc chua co bang vai_tro
    const dem = m.nk; let ma; assert.ok(dem);
    for (let i = 0; i < 3; i++) {
      m = await mo(t, tao, { dir }); assert.deepEqual(m.app.q('SELECT name, vai FROM admins ORDER BY id').all().slice(0, 2).map(x => ({ ...x })), [{ name: 'sep', vai: 'chu' }, { name: 'nv_kt', vai: 'ketoan' }]);
      const n = m.app.q('SELECT COUNT(*) n FROM vai_tro').get().n; assert.equal(n, i ? 1 : 0); assert.deepEqual(quanTri(m.app).filter(k => m.app.pt.duocLam('ketoan', k)).sort(), CU.ketoan.filter(k => m.app.routes[k.replace(' ', ' /api/admin/')]).sort());
      if (!i) { ma = await m.vai(await m.quan('sep'), 'Giữ lại', ['nghi.xem']); await m.quan('nv_x', ma); } else assert.equal(m.app.pt.duocLam(ma, 'GET nghivan'), true); await m.tat();
    }
    m = await mo(t, tao, { dir }); const dat = x => m.app.q('UPDATE vai_tro SET quyen = ?').run(x), lam = k => m.app.pt.duocLam(ma, k);
    for (const x of ['hỏng', 'null', '{}', '"nghi.xem"', '["muc.cu"]', '["__proto__"]', '[["nghi.xem"]]']) { dat(x); assert.equal(lam('GET nghivan'), false, x); assert.equal(lam('GET loi'), false); }
    dat('["muc.cu","nghi.xem"]'); assert.equal(lam('GET nghivan'), true, 'mục cũ đã bỏ thì bỏ qua, mục còn thì giữ');
    m.app.q("INSERT INTO vai_tro(ma, ten, khoa, quyen, ver, luc) VALUES('chu', 'x', 'x', '[]', 1, 1)").run(); assert.equal(m.app.pt.duocLam('chu', 'GET loi'), true, 'không khóa được Chủ'); await m.tat();
  }
});

test('dòng lệnh --vai-tro nhận mã hoặc tên vai tự tạo', async t => {
  const dir = tam(t), m = await mo(t, create, { dir }), ma = await m.vai(await m.quan('sep'), 'Chăm khách', ['nguoi.xem']); await m.quan('nv_a', 'hotro'); await m.tat();
  const chay = (...a) => spawnSync(process.execPath, [path.join(GOC, 'server.js'), ...a], { env: { ...process.env, OMEGAVI_DATA: dir, NODE_NO_WARNINGS: '1' }, encoding: 'utf8' }), vai = () => { const s = openDb(dir); try { return s.q("SELECT vai FROM admins WHERE key = 'nv_a'").get().vai; } finally { s.db.close(); } };
  for (const x of ['chăm khách', ma]) { let r = chay('--vai-tro', 'nv_a', 'ketoan'); assert.equal(r.status, 0, r.stderr); assert.equal(vai(), 'ketoan'); r = chay('--vai-tro', 'nv_a', x); assert.equal(r.status, 0, r.stderr); assert.equal(vai(), ma); }
  assert.equal(chay('--vai-tro', 'nv_a', 'vai lạ').status, 1); assert.equal(vai(), ma);
});

test('trang quản trị: mỗi mục, mỗi liên kết qt-*.html đều khai đường nó cần đọc', async t => {
  const can = Function(`return ${/const TRANG_CAN = (\{.*\});/.exec(doc('admin-pt.js'))[1]}`)(), dev = await mo(t, taoDev), g = `http://127.0.0.1:${dev.app.server.address().port}`, html = await (await fetch(`${g}/admin.html`)).text();
  const muc = [...[html, ...['admin-pt.js', 'dev/ban-quantri.js', 'dev/maycap-quantri.js'].map(doc)].join('\n').matchAll(/data-page="(\w+)"/g)].map(x => x[1]); assert.ok(new Set(muc).size > 17);
  for (const x of new Set(muc)) assert.ok(can[x], `mục ${x} chưa khai ở TRANG_CAN (admin-pt.js)`); for (const [x, d] of Object.entries(can)) assert.ok(dev.app.routes[d.replace(' ', ' /api/admin/')], `${x}: ${d}`);
  const tep = fs.readdirSync(GOC).filter(f => /^qt-.*\.html$/.test(f)).sort(); assert.deepEqual(Object.keys(DEV.lienKetCan).sort(), tep, 'khai ở LIEN_KET (dev/phanquyen-dev.js)'); assert.deepEqual([...html.matchAll(/href="(qt-\w+\.html)"/g)].map(x => x[1]).sort(), tep);
  for (const d of Object.values(DEV.lienKetCan)) assert.ok(dev.app.routes[d.replace(' ', ' /api/admin/')], d);
});

test('DEV: trang qt-*.html hiện nút theo quyền thật của vai tự tạo và vai có sẵn đã sửa; nhân viên vai tự tạo nhận được phiếu', async t => {
  const m = await mo(t, taoDev), chu = await m.quan('sep'), p = await m.nguoi('khach_a'), B = PQ.bang(true), a = await m.quan('nv_a', await m.vai(chu, 'Đủ', [...B.QUYEN.keys()])), b = await m.quan('nv_b', await m.vai(chu, 'Chỉ xem', [...B.QUYEN.keys()].filter(k => k.endsWith('.xem')))), ht = await m.quan('nv_ht', 'hotro');
  for (const [c, co] of [[a, true], [b, false]]) { const nr = (await c('GET', 'admin/nr')).j, h = (await c('GET', 'admin/ht')).j; assert.deepEqual(nr.quyen, { cs: co, ql: co, chu: false }); assert.equal(nr.nv.length > 0, co); assert.equal((await c('GET', 'admin/mk')).j.sua, co); assert.equal(h.suaMau, co); assert.deepEqual(h.admin, co ? ['nv_a', 'nv_b', 'nv_ht', 'sep'] : []); }
  const mo2 = c => c('POST', 'admin/ch/khoa', { id: p.id, khoa: false, reason: LY }).then(r => r.st); assert.equal(await mo2(ht), 403); assert.equal((await doi(chu, 'hotro', ['cuahang.xem', 'cuahang.sua', 'cuahang.duyet'])).st, 200); assert.equal(await mo2(ht), 200);
  assert.deepEqual((await a('GET', 'admin/ht')).j.admin, ['nv_a', 'nv_b', 'sep'], 'Hỗ trợ vừa mất quyền xem phiếu'); assert.match(doc('qt-cuahang.js'), /lamDuoc\('POST ch\/hoan'\)/);
});
