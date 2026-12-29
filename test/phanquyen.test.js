// Phan quyen kieu ERP: Chu tu tao vai tro, tick quyen; may chu chan tung duong. Moi duong /api/admin/* phai khai quyen, quen thi test nay do
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawnSync } = require('node:child_process');
const S = require('../server.js'), { taoDev } = require('../dev.js'), PQ = require('../phanquyen.js'), PT = require('../phongthu.js'), { create, setAdmin, openDb, blank } = S;
const MK = 'mat-khau-thu-1', GOC = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(GOC, f), 'utf8'), LIVE = PQ.bang(false), DEV = PQ.bang(true);
const RUT_LAI = 'POST pt/rutlai'; // duong them sau bang cu: moi quan tri rut lenh cho cua chinh minh (chi DEV)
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
  hotro: [...AI, ...XEM, 'POST player/lock', ...HT, 'GET ch', 'POST ch/khoa', 'GET nr', 'GET nr/nguoi', ...NR_CS],
  ketoan: [...AI, ...XEM, ...TIEN, 'POST qt/phi', 'POST qt/phi/xoa', 'GET ch', ...PHAT_XEM, 'GET nr', 'GET nr/nguoi', 'GET mk'],
  quanly: [...AI, ...XEM, ...TIEN, ...HT, 'POST ht/mau', 'POST ht/phieumau', 'GET ch', 'POST ch/khoa', 'POST ch/cho', 'POST ch/hoan', ...PHAT_XEM, 'POST phat', 'POST phat/huy', 'POST pt/duyet', 'GET config', 'POST player/lock', 'POST player/adjust', 'POST qt/chinh', 'POST qt/chuyen', 'POST promo', 'POST promo/order', 'POST promo/delete', 'POST game', 'POST feature', 'POST qt/mon', 'POST qt/qc', 'POST qt/qc/hinh', 'POST qt/may/bat', 'POST qt/may/cap', 'POST pt/xem',
    'GET nr', 'GET nr/nguoi', ...NR_CS, 'POST nr/tk', 'POST nr/vip', 'GET mk', 'POST mk/cd', 'POST mk/bat', 'POST mk/xoa', 'POST mk/ngay', 'POST mk/mau', 'POST mk/nuoc'],
};

test('bốn vai có sẵn: quyền mặc định đúng y bảng cũ, trên LIVE và DEV', async t => {
  const live = await mo(t), dev = await mo(t, taoDev, { canSoi: true });
  for (const [m, coDuyet] of [[live, false], [dev, true]]) for (const v of Object.keys(CU)) {
    const co = quanTri(m.app).filter(k => m.app.pt.duocLam(v, k) && k !== RUT_LAI).sort(), nen = CU[v].filter(k => m.app.routes[k.replace(' ', ' /api/admin/')]).sort();
    assert.deepEqual(co, nen, v); assert.ok(!coDuyet || nen.length === CU[v].length, 'bảng cũ có đường không còn');
  }
  for (const m of [live, dev]) for (const k of quanTri(m.app)) assert.equal(m.app.pt.duocLam('chu', k), true);
  for (const v of ['la', '', undefined, null, 'constructor', '__proto__']) for (const k of [...quanTri(live.app), 'GET duong-moi']) assert.equal(live.app.pt.duocLam(v, k), false, `${v} ${k}`);
});

test('mọi đường /api/admin/* của LIVE (hai chế độ chip) và DEV đều đã khai quyền, khai một nơi, không khai thừa', async t => {
  const dir = tam(t); await create({ dir }).close(); await require('../chuyenvi.js').chuyen({ dir, bat: true, create, openDb, Err: S.Err, ghiNghi() {}, saoLuu: require('../saoluu.js').saoLuu });
  const live = await mo(t), giu = await mo(t, create, { dir, giuChip: true }), dev = await mo(t, taoDev, { canSoi: true });
  for (const [ten, B, ds] of [['LIVE', LIVE, [live, giu]], ['DEV', DEV, [dev]]]) {
    const that = new Set(ds.flatMap(m => quanTri(m.app))), chiChu = B.chiChu.flatMap(([, ...d]) => d), khai = [...B.DUONG.keys(), ...chiChu, ...B.aiCung, ...PQ.CONG_KHAI];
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
      assert.equal(ra.st === 403, chiChu.includes(k), `Hết ${k}: ${ra.st} ${JSON.stringify(ra.j).slice(0, 200)}`); assert.equal(rb.st === 403, ![...AI, RUT_LAI].includes(k), `Trống ${k}: ${rb.st}`);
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
  assert.equal((await m.quan('sep2')) && (await chu('POST', 'admin/pt/vai', { ten: 'sep', vai: het, reason: LY })).st, 400, 'hạ một Chủ phải nhập mật khẩu'); assert.equal((await chu('POST', 'admin/pt/vai', { ten: 'sep', vai: het, reason: LY, cua: MK })).st, 200, 'còn Chủ khác thì hạ được'); assert.equal((await chu('GET', 'admin/pt/quyen')).st, 403, 'hạ rồi thì mất quyền ngay');
});

test('tên vai trò: thoát HTML, không trùng, không giả tên có sẵn, không ký tự ẩn', async t => {
  const m = await mo(t), chu = await m.quan('sep'), tao = ten => chu('POST', 'admin/pt/vaitro', { ten, quyen: [], reason: LY }).then(r => r.st);
  for (const x of ['Chủ', 'chu', ' CHỦ ', 'Quản  lý', 'ho tro']) assert.equal(await tao(x), 409, x); for (const x of ['', 'a', 'x'.repeat(31), 'a\nb', 'Ch\u200bủ', 'a\u202eb', 5, null, {}]) assert.equal(await tao(x), 400, String(x));
  for (const x of ['<img src=x onerror=1>', 'Сhủ', 'Ƈhủ', 'ᴄhủ', 'Chủ\u115f', 'Chủ\u3164', '\u3164\u3164', '\u2800\u2800', 'Chủ\u034f', '管理', '12', '..', 'a"b', 'a`b', '😀 vui']) assert.equal(await tao(x), 400, JSON.stringify(x));
  for (const x of ['quanly', 'QuanLy', 'ketoan', 'ho-tro', 'Chủ.', 'C h ủ', 'Ｃhủ', 'chù', 'Chủ (1)', 'Đồng Chủ', 'Quản 1ý', 'Quản Iý']) assert.equal(await tao(x), 409, JSON.stringify(x));
  assert.equal(await tao('Chăm khách (ca 2)'), 200); assert.equal(await tao('Chuyên viên'), 200); assert.equal(await tao('cham khach, ca 2'), 409); assert.equal(await tao('Trưởng nhóm Đêm & Ngày'), 200);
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
  assert.ok(m.app.q("SELECT 1 FROM canh_bao WHERE khoa LIKE ?").get(`%|doi_quyen:${ma}:%`), 'thêm quyền thì có cảnh báo');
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
      const n = m.app.q('SELECT COUNT(*) n FROM vai_tro').get().n; assert.equal(n, i ? 1 : 0); assert.deepEqual(quanTri(m.app).filter(k => k !== RUT_LAI && m.app.pt.duocLam('ketoan', k)).sort(), CU.ketoan.filter(k => m.app.routes[k.replace(' ', ' /api/admin/')]).sort());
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
  for (const x of new Set(muc)) assert.ok(can[x], `mục ${x} chưa khai ở TRANG_CAN (admin-pt.js)`); for (const [x, ds] of Object.entries(can)) for (const d of [ds].flat()) assert.ok(dev.app.routes[d.replace(' ', ' /api/admin/')], `${x}: ${d}`);
  const tep = fs.readdirSync(GOC).filter(f => /^qt-.*\.html$/.test(f)).sort(); assert.deepEqual(Object.keys(DEV.lienKetCan).sort(), tep, 'khai ở LIEN_KET (dev/phanquyen-dev.js)'); assert.deepEqual([...html.matchAll(/href="(qt-\w+\.html)"/g)].map(x => x[1]).sort(), tep);
  for (const d of Object.values(DEV.lienKetCan)) assert.ok(dev.app.routes[d.replace(' ', ' /api/admin/')], d);
});

test('DEV: trang qt-*.html hiện nút theo quyền thật của vai tự tạo và vai có sẵn đã sửa; nhân viên vai tự tạo nhận được phiếu', async t => {
  const m = await mo(t, taoDev), chu = await m.quan('sep'), p = await m.nguoi('khach_a'), B = PQ.bang(true), a = await m.quan('nv_a', await m.vai(chu, 'Đủ', [...B.QUYEN.keys()])), b = await m.quan('nv_b', await m.vai(chu, 'Chỉ xem', [...B.QUYEN.keys()].filter(k => k.endsWith('.xem')))), ht = await m.quan('nv_ht', 'hotro');
  for (const [c, co] of [[a, true], [b, false]]) { const nr = (await c('GET', 'admin/nr')).j, h = (await c('GET', 'admin/ht')).j; assert.deepEqual(nr.quyen, { cs: co, ql: co, chu: false, dk: co }); assert.equal(nr.nv.length > 0, co); assert.equal((await c('GET', 'admin/mk')).j.sua, co); assert.equal(h.suaMau, co); assert.deepEqual(h.admin, co ? ['nv_a', 'nv_b', 'nv_ht', 'sep'] : []); }
  const mo2 = c => c('POST', 'admin/ch/khoa', { id: p.id, khoa: false, reason: LY }).then(r => r.st); assert.equal(await mo2(ht), 403); assert.equal((await doi(chu, 'hotro', ['cuahang.xem', 'cuahang.sua', 'cuahang.duyet'])).st, 200); assert.equal(await mo2(ht), 200);
  assert.deepEqual((await a('GET', 'admin/ht')).j.admin, ['nv_a', 'nv_b', 'sep'], 'Hỗ trợ vừa mất quyền xem phiếu'); assert.match(doc('qt-cuahang.js'), /lamDuoc\('POST ch\/hoan'\)/);
});

// ===== Sua sau review 25/12 =====
const SK = { on: true, type: 'gift', title: 'Quà', desc: '', reward: 'chip', amount: 100000, start: '', end: '', goal: 1 }, MON = { ten: 'Chip rẻ', loai: 'chip', gia: 1, giatri: 1000, bat: true, thutu: 0 };
test('LIVE: sự kiện của người không phải Chủ phải có tổng suất và tính vào hạn mức; không có tổng suất thì chỉ Chủ lưu được', async t => {
  const m = await mo(t, create, { limits: { hanMuc: 2000000 } }), chu = await m.quan('sep'), a = await m.quan('nv_sk', await m.vai(chu, 'Sự kiện', ['sukien.xem', 'sukien.sua'])), ds = () => JSON.parse(m.app.q('SELECT json FROM config').get().json).promos;
  const gui = (c, x) => c('POST', 'admin/promo', { promo: { ...SK, ...x } }), dau = ds().length, dem = () => m.app.q("SELECT TOTAL(so) n FROM pt_chip WHERE ai = 'nv_sk'").get().n;
  for (const x of [{}, { suat: 0 }, { on: false }, { type: 'daily' }, { type: 'code', code: 'LAY1' }, { reward: 'point' }, { reward: 'spin', amount: 1 }]) { const r = await gui(a, x); assert.equal(r.st, 403, JSON.stringify(x)); assert.match(r.j.error, /Tổng số suất.*Chủ/); }
  assert.equal((await gui(a, { suat: 21 })).st, 403, 'quá hạn mức'); assert.equal(ds().length, dau); assert.equal(dem(), 0, 'bị từ chối thì không ghi gì');
  assert.equal((await gui(a, { suat: 15 })).st, 200); const b = ds()[0]; assert.equal(dem(), 1500000); assert.equal((await gui(a, { suat: 6 })).st, 403, 'chia nhiều sự kiện'); assert.equal((await gui(a, { ...b, suat: 21 })).st, 403, 'nâng suất'); assert.equal((await gui(a, { ...b, suat: 0 })).st, 403, 'bỏ trần');
  assert.equal((await gui(a, { ...b, title: 'Tên mới' })).st, 200); assert.equal((await gui(a, { ...b, on: false })).st, 200); assert.equal((await gui(a, b)).st, 200); assert.equal(dem(), 1500000, 'đổi chữ, tắt, bật không tính thêm');
  // Su kien khong tran do Chu dat: nguoi khac chi sua chu, tat
  assert.equal((await gui(chu, {})).st, 200, 'Chủ không cần khai'); const k = ds()[0]; assert.equal((await gui(a, { ...k, title: 'Đổi chữ' })).st, 200); assert.equal((await gui(a, { ...k, amount: 99999 })).st, 403); assert.equal((await gui(a, { ...k, on: false })).st, 200); assert.equal((await gui(a, { ...k, on: true })).st, 403, 'không bật lại được'); assert.equal((await gui(chu, { ...k, on: true })).st, 200);
  // Suat co hieu luc that
  assert.equal((await gui(chu, { type: 'daily', amount: 7, suat: 1 })).st, 200); const id = ds()[0].id, nhan = async ten => { const p = await m.nguoi(ten), s = (await p('GET', 'state')).j; return (await p('POST', 'claim', { uid: p.id, ver: s.ver, id })).st; }; assert.equal(await nhan('khach_a'), 200); assert.notEqual(await nhan('khach_b'), 200, 'hết suất');
});

test('LIVE: món đổi chip của người không phải Chủ phải có tổng chip và tính vào hạn mức; món cũ và món Chủ để trống vẫn không giới hạn; nâng cấp chạy lại được', async t => {
  const dir = tam(t); let m = await mo(t, create, { dir }); await m.tat(); { const s = openDb(dir); for (const k of ['tran', 'da']) if (s.q("SELECT 1 FROM pragma_table_info('mon') WHERE name = ?").get(k)) s.db.exec(`ALTER TABLE mon DROP COLUMN ${k}`); s.q("INSERT INTO mon(ten, loai, gia, giatri, bat, thutu) VALUES('Món cũ', 'chip', 10, '500', 1, 0)").run(); s.db.close(); }
  m = await mo(t, create, { dir }); await m.tat(); m = await mo(t, create, { dir, limits: { hanMuc: 100000 } });
  const chu = await m.quan('sep'), b = await m.quan('nv_mon', await m.vai(chu, 'Món', ['mon.xem', 'mon.sua'])), gui = (c, x) => c('POST', 'admin/qt/mon', { mon: { ...MON, ...x } }), dong = id => m.app.q('SELECT * FROM mon WHERE id = ?').get(id), moi = () => m.app.q('SELECT MAX(id) id FROM mon').get().id, dem = () => m.app.q("SELECT TOTAL(so) n FROM pt_chip WHERE ai = 'nv_mon'").get().n;
  const p = await m.nguoi('khach_a'), doiMon = async id => { m.app.q("UPDATE players SET w = json_set(w, '$.free', 100000) WHERE id = ?").run(p.id); const s = (await p('GET', 'state')).j; return (await p('POST', 'doithuong', { uid: p.id, ver: s.ver, id, key: khoa() })).st; }, thay = async id => (await p('GET', 'doithuong')).j.mon.some(x => x.id === id);
  assert.equal(await doiMon(1), 200, 'món cũ vẫn đổi được'); assert.equal(await thay(1), true);
  for (const x of [{}, { tran: null }, { bat: false }]) { const r = await gui(b, x); assert.equal(r.st, 403, JSON.stringify(x)); assert.match(r.j.error, /[Tt]ổng chip.*Chủ/); }
  assert.equal((await gui(b, { giatri: 1e6, tran: 1e6 })).st, 403, 'quá hạn mức'); assert.equal((await gui(b, { tran: 60000 })).st, 200); const id = moi(); assert.equal(dem(), 60000); assert.equal((await gui(b, { tran: 50000 })).st, 403, 'chia nhiều món'); assert.equal((await gui(b, { id, tran: 110000 })).st, 403); assert.equal((await gui(b, { id, gia: 1, giatri: 2000 })).st, 403, 'làm rẻ hơn thì tính lại');
  for (const x of [{ ten: 'Tên khác' }, { bat: false }, { bat: true }]) assert.equal((await gui(b, { id, ...x })).st, 200); assert.equal(dem(), 60000); assert.equal(dong(id).tran, 60000);
  // Mon khong tran: nguoi khac chi doi ten, tat, hoac dat tran; khong lam re, khong bat lai
  const cu = { id: 1, ten: 'Món cũ', gia: 10, giatri: 500 }; assert.equal((await gui(b, { ...cu, ten: 'Món xưa' })).st, 200); assert.equal(dong(1).tran, null); assert.equal((await gui(b, { ...cu, gia: 1 })).st, 403); assert.equal((await gui(b, { ...cu, bat: false })).st, 200); assert.equal((await gui(b, cu)).st, 403, 'không bật lại được'); assert.equal((await gui(b, { ...cu, bat: false, tran: 90000 })).st, 403, 'đặt trần lúc tắt rồi bật cũng phải tính');
  assert.equal((await gui(chu, cu)).st, 200, 'Chủ bật lại được, không cần khai'); assert.equal(dong(1).tran, null); assert.equal((await gui(chu, { ten: 'Của Chủ', giatri: 5e6 })).st, 200);
  assert.equal((await gui(chu, { ten: 'Một lần', tran: 1000 })).st, 200); const mot = moi(); assert.equal(await doiMon(mot), 200); assert.notEqual(await doiMon(mot), 200, 'hết mức'); assert.equal(await thay(mot), false); assert.equal((await gui(chu, { id: mot, ten: 'Một lần', tran: null })).st, 200); assert.equal(dong(mot).tran, null, 'Chủ bỏ được trần');
});

test('nhật ký không lộ mã quà, kể cả dòng cũ; dòng của mục chỉ Chủ và lệnh chờ của việc chỉ Chủ chỉ trả cho Chủ, phân trang không sót', async t => {
  for (const tao of [create, taoDev]) {
    const m = await mo(t, tao), chu = await m.quan('sep'), a = await m.quan('nv_nk', await m.vai(chu, 'Nhật ký', ['nhatky.xem', 'canhbao.xem'])), kt = await m.quan('nv_kt', 'ketoan');
    const p = { ...SK, type: 'code', code: 'BIMAT77', amount: 5, suat: 3 }; let r = await chu('POST', 'admin/promo', { promo: p }); assert.equal(r.st, 200, JSON.stringify(r.j)); const id = r.j.promos.find(x => x.code === 'BIMAT77').id; assert.equal((await chu('POST', 'admin/promo', { promo: { ...p, id, code: 'BIMAT88' } })).st, 200); assert.equal((await chu('POST', 'admin/promo/delete', { id })).st, 200);
    assert.equal(m.app.q("SELECT COUNT(*) n FROM audit WHERE detail LIKE '%BIMAT%'").get().n, 0, 'không ghi mã'); assert.match(m.app.q("SELECT detail FROM audit WHERE action = 'Sửa khuyến mãi'").get().detail, /code: /, 'vẫn biết là đã đổi mã');
    m.app.audit('sep', 'Tạo khuyến mãi', 'Cũ: {"type":"code","code":"BIMATCU1"}'); m.app.audit('sep', 'Sửa khuyến mãi', 'Cũ: code: "BIMATCU2" → "BIMATCU3"; amount: 1 → 2');
    const het = async c => { const ds = []; let tu = ''; for (let i = 0; i < 30; i++) { const { j } = await c('GET', 'admin/audit' + tu); ds.push(...j.list); if (!j.more) return ds; tu = `?before=${j.list.at(-1).id}`; } throw new Error('không hết trang'); };
    for (const c of [chu, a, kt]) { const s = JSON.stringify(await het(c)); assert.doesNotMatch(s, /BIMAT/); assert.match(s, /amount: 1 → 2/); }
    for (const v of tao === create ? ['Tạo vai trò', 'Sửa vai trò'] : ['Tạo vai trò', 'Đổi gói đầu tư mô phỏng', 'Đẩy đồ thị đầu tư', 'Đổi cấu hình giới thiệu', 'Tạo mã khuyến mãi']) for (let i = 0; i < 70; i++) m.app.audit('sep', v, 'BÍ MẬT CỦA CHỦ'); m.app.audit('sep', 'Khóa người chơi', 'dòng cuối');
    if (tao === taoDev) { const them = (duong, x) => { const n = Number(m.app.q("INSERT INTO pt_duyet(luc, aid, ai, duong, body, mota) VALUES(?, 1, 'sep', ?, '{}', ?)").run(Date.now(), duong, x).lastInsertRowid); m.app.audit('sep', 'Xin duyệt lệnh lớn', `#${n}. ${x}`); m.app.pt.bao(`cho_duyet:${n}`, false, `sep chờ duyệt #${n}. ${x}`); }; them('POST /api/admin/dt/cau', 'BÍ MẬT CỦA CHỦ'); them('POST /api/admin/qt/chinh', 'cộng chip thường'); }
    const nk = await het(a), cua = await het(chu); assert.doesNotMatch(JSON.stringify(nk), /BÍ MẬT|vai trò Nhật ký/); assert.equal(nk[0].detail === 'dòng cuối' || tao === taoDev, true); assert.ok(nk.some(x => x.detail === 'dòng cuối')); assert.ok(cua.filter(x => /BÍ MẬT/.test(x.detail)).length >= 140); assert.equal(new Set(nk.map(x => x.id)).size, nk.length); assert.ok(nk.some(x => x.action === 'Đăng nhập'), 'dòng cũ hơn vẫn tới được');
    // Canh bao: cung loc nhu vay, va nguoi khong thay thi khong bam "Da xem" thay Chu duoc
    const cb = (await a('GET', 'admin/pt')).j.canhBao, cbChu = (await chu('GET', 'admin/pt')).j.canhBao; assert.ok(!cb.some(x => /BÍ MẬT|thêm quyền/.test(x.nd))); const q = cbChu.find(x => /thêm quyền/.test(x.nd)); assert.ok(q);
    await a('POST', 'admin/pt/xem', { id: q.id }); assert.equal((await chu('GET', 'admin/pt')).j.canhBao.find(x => x.id === q.id).xem, null);
  }
  // Mo dun chi Chu ghi viec gi vao nhat ky cung phai co ten trong danh sach che
  const sot = []; for (const f of ['dautu.js', 'gioithieu.js', 'khuyenmai.js', 'khoiphuc.js', 'datk.js', 'dev/ban-may-chu.js', 'dev/cansoi.js', 'dev/caudao.js', 'dev/maycap.js']) for (const x of doc(f).matchAll(/audit\((?:c\.admin\.name|ai|'\(máy chủ\)'), *(?:[^,']{0,60}\? *)?'([^']+)'(?: *: *'([^']+)')?/g)) for (const v of [x[1], x[2]]) if (v && !DEV.nhatKyChu.includes(v)) sot.push(`${f}: ${v}`); assert.deepEqual(sot, [], 'khai ở NHAT_KY_CHU (dev/phanquyen-dev.js)');
});

test('khuyến mãi nạp (DEV): nhật ký, cảnh báo nghi lạm dụng chỉ tới người xem được mục đó; dòng đặt lại mật khẩu chỉ Chủ thấy', async t => {
  const m = await mo(t, taoDev), chu = await m.quan('sep'), quen = await m.vai(chu, 'Trông khuyến mãi', ['nhatky.xem', 'canhbao.xem', 'naprut.xem', 'khuyennap.xem']);
  for (const v of ['Nghi lạm dụng khuyến mãi', 'Cảnh cáo lạm dụng khuyến mãi', 'Tự khóa tài khoản', 'Gỡ cảnh cáo khuyến mãi', 'Đặt lại mật khẩu']) m.app.audit('(máy chủ)', v, 'KÍN');
  for (const k of ['km_nghi:1', 'km_vp:2', 'km_khoa:3', 'km_mang:4']) m.app.pt.bao(k, true, 'KÍN ' + k);
  const dem = async c => { const j = (await c('GET', 'admin/pt')).j; return (j.canhBao ?? []).filter(x => /KÍN/.test(x.nd)).length; }, ql = await m.quan('quan_ly_a', 'quanly'), km = await m.quan('trong_km', quen);
  assert.equal(await dem(chu), 4); assert.equal(await dem(ql), 0); assert.equal(await dem(km), 4);
  const nk = async c => (await c('GET', 'admin/audit')).j; assert.match(JSON.stringify(await nk(chu)), /KÍN/); const l = await nk(ql); assert.doesNotMatch(JSON.stringify(l), /KÍN/); assert.match(JSON.stringify(l), /Đăng nhập/);
});

test('DEV: người xin rút lại được lệnh của mình dù không có quyền duyệt; không rút được lệnh người khác', async t => {
  const m = await mo(t, taoDev, { limits: { canDuyet: 1000 } }), chu = await m.quan('sep'), ma = await m.vai(chu, 'Cộng', ['nguoi.xem', 'sodu.sua']), a = await m.quan('nv_a', ma), b = await m.quan('nv_b', ma), p = await m.nguoi('khach_a'), dau = m.chip(p);
  const id = (await a('POST', 'admin/qt/chinh', { id: p.id, viec: 'cong', dv: 'chip', so: 5000, reason: LY, key: khoa() })).j.choDuyet, rut = (c, id) => c('POST', 'admin/pt/rutlai', { id }).then(r => r.st), tt = () => ({ ...m.app.q('SELECT tt, ai2 FROM pt_duyet WHERE id = ?').get(id) });
  for (const c of [b, chu]) assert.equal(await rut(c, id), 403); for (const x of [0, null, '1', 999]) assert.equal(await rut(a, x), 400); assert.equal(tt().tt, 'cho');
  assert.equal((await doi(chu, ma, [])).st, 200); assert.equal(await rut(a, id), 200, 'mất quyền rồi vẫn rút được lệnh của mình'); assert.deepEqual(tt(), { tt: 'huy', ai2: 'nv_a' }); assert.equal(await rut(a, id), 400); assert.equal((await chu('POST', 'admin/pt/duyet', { id, ok: true })).st, 400); assert.equal(m.chip(p), dau);
  assert.equal(m.app.q('SELECT action FROM audit ORDER BY id DESC').get().action, 'Rút lại lệnh lớn'); assert.match(doc('admin-pt.js'), /pt\/rutlai/);
});

test('cảnh báo thêm quyền: đã xem lần trước thì lần đổi sau trong ngày vẫn hiện là chưa xem', async t => {
  const m = await mo(t), chu = await m.quan('sep'), ma = await m.vai(chu, 'Trông', ['nguoi.xem']), chua = () => m.app.q("SELECT id, nd FROM canh_bao WHERE khoa LIKE '%doi_quyen:%' AND xem IS NULL").all();
  assert.equal(chua().length, 1); assert.equal((await chu('POST', 'admin/pt/xem', { id: chua()[0].id })).st, 200); assert.equal(chua().length, 0);
  assert.equal((await doi(chu, ma, ['nguoi.xem', 'nguoi.sua'])).st, 200); assert.equal(chua().length, 1); assert.match(chua()[0].nd, /sửa/);
});

test('nâng người khác lên Chủ phải nhập mật khẩu và mã hai lớp; mọi lần đổi vai đều có cảnh báo chưa xem', async t => {
  const m = await mo(t), chu = await m.quan('sep'); await m.quan('nv_a', 'hotro'); const vaiA = () => m.app.q("SELECT vai FROM admins WHERE key = 'nv_a'").get().vai, gui = x => chu('POST', 'admin/pt/vai', { ten: 'nv_a', reason: LY, ...x }), chua = () => m.app.q("SELECT nang, nd FROM canh_bao WHERE khoa LIKE '%doi_vai:%' AND xem IS NULL ORDER BY id").all();
  for (const x of [{}, { cua: 'sai-mat-khau' }, { cua: null }]) { assert.equal((await gui({ vai: 'chu', ...x })).st, 400); assert.equal(vaiA(), 'hotro'); } assert.equal(chua().length, 0);
  for (const v of ['ketoan', 'hotro', 'ketoan']) assert.equal((await gui({ vai: v })).st, 200, 'vai khác thì không hỏi'); assert.equal(chua().length, 3); assert.equal((await gui({ vai: 'chu', cua: MK })).st, 200); assert.equal(vaiA(), 'chu'); assert.equal(chua().length, 4); assert.equal(chua()[3].nang, 1); assert.match(chua()[3].nd, /nv_a.*Kế toán → Chủ/);
  assert.match(m.nk().at(-1).detail, /^nv_a: Kế toán → Chủ\. Lý do: thử phân quyền/);
  // Chu da bat hai lop: thieu ma thi khong nang duoc
  const con = 30000 - Date.now() % 30000; if (con < 10000) await new Promise(r => setTimeout(r, con + 50)); // ma cua buoc truoc het han khi qua moc 30 giay: sat moc thi cho qua moc
  await m.quan('nv_b', 'hotro'); const { ma } = (await chu('POST', 'admin/2lop/tao')).j, bi = Buffer.from([...ma].map(c => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join('').match(/.{8}/g).map(x => parseInt(x, 2))); assert.equal((await chu('POST', 'admin/2lop/bat', { ma: PT.maTotp(bi, PT.buocNay() - 1), pass: MK })).st, 200);
  let r = await gui({ ten: 'nv_b', vai: 'chu', cua: MK }); assert.equal(r.st, 401); assert.equal(r.j.can2, true); assert.equal((await gui({ ten: 'nv_b', vai: 'chu', cua: MK, ma: PT.maTotp(bi, PT.buocNay()) })).st, 200);
});

test('mục trên trang chỉ hiện khi vai gọi được đủ các đường mục đó cần', () => {
  const can = Function(`return ${/const TRANG_CAN = (\{.*\});/.exec(doc('admin-pt.js'))[1]}`)(), GOI = { overview: ['GET overview'], promos: ['GET config', 'GET qt/sukien'], games: ['GET config', 'GET plays'], players: ['GET qt/nguoi'], tile: ['GET qt/tile'], ca: ['GET qt/them'], hu: ['GET qt/them'], sanh: ['GET qt/sanh'], phao: ['GET qt/phao'], may: ['GET qt/may'], mon: ['GET qt/mon'], qc: ['GET qt/qc'], baocao: ['GET qt/bc'], nghi: ['GET nghivan'], audit: ['GET audit'], baove: ['GET pt'], phat: ['GET phat'], loi: ['GET loi'], ban: ['GET ban/ds'], maycap: ['GET maycap'], phanquyen: ['GET pt/quyen', 'GET pt'] };
  for (const [p, ds] of Object.entries(GOI)) for (const d of ds) assert.ok([can[p]].flat().includes(d), `${p} gọi ${d}`);
  const mucCua = ds => Object.keys(can).filter(p => [can[p]].flat().every(d => DEV.mo(new Set(ds), d))); assert.ok(!mucCua(['baocao.xem']).includes('games')); assert.ok(!mucCua(['tro.xem']).includes('promos')); assert.ok(mucCua(['tro.xem']).includes('games')); assert.ok(mucCua(['sukien.xem']).includes('promos')); assert.ok(!mucCua([...DEV.macDinh.ketoan]).includes('games'));
});

test('dòng lệnh: hạ Chủ cuối cùng phải kèm cờ; danh sách nhân viên tính một lần mỗi yêu cầu', async t => {
  const dir = tam(t), m = await mo(t, create, { dir }); await m.quan('sep'); await m.quan('nv_a', 'hotro'); await m.tat(); const chay = (...a) => spawnSync(process.execPath, [path.join(GOC, 'server.js'), ...a], { env: { ...process.env, OMEGAVI_DATA: dir, NODE_NO_WARNINGS: '1' }, encoding: 'utf8' }), vai = k => { const s = openDb(dir); try { return s.q('SELECT vai FROM admins WHERE key = ?').get(k).vai; } finally { s.db.close(); } };
  let r = chay('--vai-tro', 'sep', 'hotro'); assert.equal(r.status, 1); assert.match(r.stderr, /Chủ cuối cùng.*--ha-chu-cuoi/); assert.equal(vai('sep'), 'chu'); assert.equal(chay('--vai-tro', 'sep', 'chu').status, 0); assert.equal(chay('--vai-tro', 'sep', 'hotro', '--la').status, 1);
  assert.equal(chay('--vai-tro', 'sep', 'hotro', '--ha-chu-cuoi').status, 0); assert.equal(vai('sep'), 'hotro'); assert.equal(chay('--vai-tro', 'nv_a', 'chu').status, 0, 'cứu lại được'); assert.equal(chay('--vai-tro', 'sep', 'chu').status, 0); assert.equal(chay('--vai-tro', 'nv_a', 'hotro').status, 0, 'còn Chủ khác thì không cần cờ');
  const d = await mo(t, taoDev); await d.quan('sep'); let n = 0; const q = s => { if (/FROM admins ORDER BY name/.test(s)) n++; return d.app.q(s); }; for (let i = 0; i < 50; i++) DEV.nguoiCo(q, 'GET ht'); assert.equal(n, 1); await null; await d.quan('nv_b', 'hotro'); assert.deepEqual(DEV.nguoiCo(q, 'GET ht'), ['nv_b', 'sep'], 'yêu cầu sau đọc lại');
});
