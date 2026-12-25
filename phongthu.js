// Lop phong thu cua may chu: khoa bi mat, nhat ky noi chuoi, xac thuc hai lop (TOTP), vai tro quan tri, canh bao bat thuong,
// doi mat khau va xoa tai khoan. server.js goi. Giai thich cho nguoi khong lap trinh: docs/phong-thu.md
const crypto = require('node:crypto'), fs = require('node:fs'), path = require('node:path');

// ---- Khoa bi mat: nam canh co so du lieu nhung KHONG nam trong ban sao luu .db, nen lo ban sao luu thi khong lo khoa hai lop ----
const TEP_KHOA = 'khoa-bi-mat';
function layKhoa(dir) {
  const f = path.join(dir, TEP_KHOA);
  try { fs.writeFileSync(f, crypto.randomBytes(32).toString('hex') + '\n', { flag: 'wx', mode: 0o600 }); return { khoa: docKhoa(f), moi: true }; }
  catch (e) { if (e.code !== 'EEXIST') throw e; return { khoa: docKhoa(f), moi: false }; }
}
function docKhoa(f) { const s = fs.readFileSync(f, 'utf8').trim(); if (!/^[0-9a-f]{64}$/.test(s)) throw new Error(`Tệp khóa ${f} bị hỏng. Chép lại từ bản sao lưu của tệp này.`); return Buffer.from(s, 'hex'); }

// ---- Nhat ky noi chuoi: moi dong mang ma bam cua dong truoc. Sua, xoa hay chen mot dong o giua thi chuoi dut ----
function noiNhatKy({ db, q, tx, dir }) {
  const { khoa, moi } = layKhoa(dir), DAU = 'omegavi';
  db.exec(`CREATE TABLE IF NOT EXISTS audit_bam(id INTEGER PRIMARY KEY, bam TEXT NOT NULL);
    CREATE TRIGGER IF NOT EXISTS audit_bam_upd BEFORE UPDATE ON audit_bam BEGIN SELECT RAISE(ABORT, 'nhat ky chi them'); END;
    CREATE TRIGGER IF NOT EXISTS audit_bam_del BEFORE DELETE ON audit_bam BEGIN SELECT RAISE(ABORT, 'nhat ky chi them'); END;`);
  const bam = (truoc, d) => crypto.createHmac('sha256', khoa).update(truoc + JSON.stringify([d.id, d.at, d.admin, d.action, d.detail])).digest('hex');
  const cuoi = () => q('SELECT bam FROM audit_bam ORDER BY id DESC LIMIT 1').get()?.bam ?? DAU;
  const them = d => q('INSERT INTO audit_bam VALUES(?, ?)').run(d.id, bam(cuoi(), d));
  const trong = fn => db.isTransaction ? fn() : tx(fn);
  // Co so du lieu cu chua co chuoi: noi cac dong dang co. Chi lam khi khoa vua duoc tao, sau do thieu ma bam la dau hieu bi dong vao
  if (moi) trong(() => { if (!q('SELECT 1 FROM audit_bam').get()) for (const d of q('SELECT * FROM audit ORDER BY id').all()) them(d); });
  return {
    khoa,
    audit: (admin, action, detail) => trong(() => {
      const d = { at: Date.now(), admin, action, detail };
      d.id = Number(q('INSERT INTO audit(at, admin, action, detail) VALUES(?, ?, ?, ?)').run(d.at, admin, action, detail).lastInsertRowid); them(d);
    }),
    // hong: ma so dong dau tien khong khop, null la khop het. cuoi: dau van tay, chep ra ngoai thi biet duoc ca viec cat bo doan cuoi
    kiemNhatKy() {
      let truoc = DAU, n = 0;
      for (const d of q('SELECT a.*, b.bam FROM audit a LEFT JOIN audit_bam b ON b.id = a.id ORDER BY a.id').all()) { const m = bam(truoc, d); if (m !== d.bam) return { hong: d.id, so: n, cuoi: '' }; truoc = m; n++; }
      const du = q('SELECT MIN(id) id FROM audit_bam WHERE id NOT IN (SELECT id FROM audit)').get().id;
      return { hong: du ?? null, so: n, cuoi: n ? truoc.slice(0, 16) : '' };
    },
  };
}

// ---- TOTP (RFC 6238): SHA-1, 6 so, 30 giay, dung voi Google Authenticator, Aegis, 1Password... ----
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32(b) { let s = '', v = 0, n = 0; for (const x of b) { v = (v << 8 | x) & 0xffff; n += 8; while (n >= 5) { n -= 5; s += B32[v >> n & 31]; } } return n ? s + B32[v << 5 - n & 31] : s; }
function maTotp(bi, buoc) {
  const t = Buffer.alloc(8); t.writeBigUInt64BE(BigInt(buoc));
  const h = crypto.createHmac('sha1', bi).update(t).digest(), o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0');
}
const buocNay = (t = Date.now()) => Math.floor(t / 30000);
// Tra ve buoc khop, 0 la sai. Dong ho lech toi da mot buoc; buoc da dung roi thi khong nhan lai
function khopTotp(bi, ma, truoc = 0, t = Date.now()) {
  if (typeof ma !== 'string' || !/^\d{6}$/.test(ma)) return 0;
  for (const b of [0, -1, 1].map(x => buocNay(t) + x)) if (b > truoc && crypto.timingSafeEqual(Buffer.from(maTotp(bi, b)), Buffer.from(ma))) return b;
  return 0;
}
const goi = (khoa, b) => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', khoa, iv), d = Buffer.concat([c.update(b), c.final()]); return Buffer.concat([iv, c.getAuthTag(), d]); };
const mo = (khoa, x) => { x = Buffer.from(x); const c = crypto.createDecipheriv('aes-256-gcm', khoa, x.subarray(0, 12)); c.setAuthTag(x.subarray(12, 28)); return Buffer.concat([c.update(x.subarray(28)), c.final()]); };

// ---- Vai tro. Duong nao khong co ten o day thi CHI chu lam duoc: quen khai thi khoa, khong ho ----
const VAI = { chu: 'Chủ', quanly: 'Quản lý', ketoan: 'Kế toán', hotro: 'Hỗ trợ' };
const AI_CUNG = ['GET pt', 'POST 2lop/tao', 'POST 2lop/bat', 'POST 2lop/tat', 'POST matkhau', 'POST logout'];
const XEM = ['GET overview', 'GET players', 'GET player', 'GET qt/nguoi', 'GET qt/chitiet', 'GET nghivan'];
const TIEN = ['GET plays', 'GET audit', 'GET qt/bc', 'GET qt/baocao', 'GET qt/baocao/nguoi', 'GET qt/baocao/csv', 'GET qt/sukien', 'GET qt/sukien/nhan', 'GET qt/qc', 'GET qt/mon', 'GET qt/tile', 'GET qt/sanh', 'GET qt/phao', 'GET qt/them', 'GET qt/may'];
// Ho tro, cua hang mo phong, phat chip: duong chi co o ban DEV. Doi goi chip (POST ch/goi) chi Chu
const HT = ['GET ht', 'GET ht/phieu', 'GET ht/mau', 'GET ht/baocao', 'POST ht/traloi', 'POST ht/sua'];
const PHAT_XEM = ['GET phat', 'GET phat/bc', 'POST phat/uoc'];
const QUYEN = {
  hotro: new Set([...AI_CUNG, ...XEM, 'POST player/lock', ...HT, 'GET ch', 'POST ch/khoa']), // cuahang.js: Ho tro chi khoa mua, khong mo
  ketoan: new Set([...AI_CUNG, ...XEM, ...TIEN, 'POST qt/phi', 'POST qt/phi/xoa', 'GET ch', ...PHAT_XEM]),
  quanly: new Set([...AI_CUNG, ...XEM, ...TIEN, ...HT, 'POST ht/mau', 'POST ht/phieumau', 'GET ch', 'POST ch/khoa', 'POST ch/cho', 'POST ch/hoan', ...PHAT_XEM, 'POST phat', 'POST phat/huy', 'POST pt/duyet', 'GET config', 'POST player/lock', 'POST player/adjust', 'POST qt/chinh', 'POST qt/chuyen', 'POST promo', 'POST promo/order', 'POST promo/delete', 'POST game', 'POST feature', 'POST qt/mon', 'POST qt/qc', 'POST qt/qc/hinh', 'POST qt/may/bat', 'POST qt/may/cap', 'POST pt/xem']),
};
const XEM_HO_SO = 'Xem hồ sơ người chơi';
const duocLam = (vai, duong) => vai === 'chu' || !!QUYEN[vai]?.has(duong.replace('/api/admin/', ''));
const quyenCua = vai => vai === 'chu' ? undefined : [...QUYEN[vai] ?? []]; // gui cho trang quan tri de an nut; quyen that van kiem o truoc()
// Chua cai hai lop ma ban nay bat buoc: chi mo dung nhung duong can de cai
const KHI_CHUA_2LOP = new Set(['GET pt', 'POST 2lop/tao', 'POST 2lop/bat', 'POST matkhau', 'POST logout']);

// ---- Mat khau de doan va ten gia nhan vien ----
const YEU = new Set('12345678 123456789 1234567890 0123456789 0987654321 87654321 11111111 00000000 88888888 66666666 99999999 12341234 11223344 123123123 password password1 passw0rd qwertyui qwerty123 qwertyuiop iloveyou abc12345 abcd1234 1q2w3e4r 1qaz2wsx matkhau1 matkhau123 anhyeuem emyeuanh omegavi1 omegavi123'.split(' '));
const matKhauYeu = (p, ten = '') => YEU.has(p.toLowerCase()) || p.toLowerCase() === ten.toLowerCase() || new Set(p).size < 3;
const tenGia = ten => { const s = ten.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/_/g, ''); return s.includes('omegavi') || /^(admin|quantri|hotro|cskh|chamsoc|hethong|system|support|nhanvien|daxoa)/.test(s); };

// Mang cua khach de dem gioi han: IPv6 gop theo /64, vi mot nha co ca ty dia chi trong cung /64
function mang(ip) {
  if (!ip.includes(':')) return ip;
  const [a, b] = ip.split('%')[0].toLowerCase().split('::'), l = a ? a.split(':') : [], r = b ? b.split(':') : [];
  return (b === undefined ? l : [...l, ...Array(Math.max(0, 8 - l.length - r.length)).fill('0'), ...r]).slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}

// ---- Ban DEV: nhan dien yeu cau di qua duong ham hay proxy ra mang (ngrok, cloudflared, nginx...). Cac dich vu do luon them it nhat mot dau nay ----
const DAU_PROXY = ['forwarded', 'x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto', 'x-real-ip', 'cf-connecting-ip', 'cf-ray', 'x-original-host', 'via'];
const tuMayNay = ip => /^(::ffff:)?127\./.test(ip || '') || ip === '::1';
const devBiMo = req => !tuMayNay(req.socket.remoteAddress) || DAU_PROXY.some(k => k in req.headers);

// ---- DEV: su kien phat thuong. Tong co the phat = (suat - so luot da nhan) x phan thuong cao nhat mot luot; luot quay tinh theo o cao nhat ----
const phan = p => p.moc?.length ? p.moc : [p], giaSk = (p, quay) => Math.max(...phan(p).map(m => m.amount * (m.reward === 'spin' ? quay : 1)));
const dieuKien = p => [p.type, p.game || '', p.moc ? 0 : p.goal, phan(p).map(m => [m.reward, m.game || '', m.goal]), p.dk || '', p.dkn || 0, p.gioihan || 0];
const dauSk = p => crypto.createHash('sha256').update(JSON.stringify(p)).digest('hex');
// So chip, diem lenh luu nay cho phep phat THEM (nhu mon doi thuong, quantri.js tranMon). Doi dieu kien nhan thi tinh lai ca phan con lai. Dem ca khi dang tat nen bat lai khong tinh.
// ap: thay muc rieng dat o trang Phat chip (phat-dev.js) vao su kien. NaN: khong co tran tong nen khong tinh duoc. Su kien khong tran co tu truoc chi duoc doi phan chu, hinh, hoac tat
function phatThem(p, cu, daNhan, quay, ap = x => x) {
  if (!p.suat) { const y = x => JSON.stringify([dieuKien(x), phan(x).map(m => m.amount), x.code || '', x.start, x.end, x.gioTu || '', x.gioDen || '']); return cu && !cu.suat && (cu.on || !p.on) && y(p) === y(cu) ? 0 : NaN; }
  const con = x => Math.max(0, (x.suat || 0) - daNhan) * giaSk(ap(x), quay);
  return !cu || JSON.stringify(dieuKien(p)) !== JSON.stringify(dieuKien(cu)) ? con(p) : Math.max(0, con(p) - con(cu));
}

function gan({ store, Err, lim, LIM, pub, admin, day, playerOf, getPlayer, reason, checkPass, cleanName, cleanPass, hashPass, adminOf, xepBam, startSession, endSession, can2Lop, inRa = false, guiNgoai = null, blank, qt, duyet = false, layDuong, chanXoa = () => {} }) {
  const { db, q, tx, audit, khoa } = store, bad = (m, st = 400, x) => { throw new Err(st, m, x); }, vi = n => n.toLocaleString('vi-VN'), cho = new Map();
  tx(() => {
    if (!q("SELECT 1 FROM pragma_table_info('admins') WHERE name = 'vai'").get()) db.exec("ALTER TABLE admins ADD COLUMN vai TEXT NOT NULL DEFAULT 'chu'");
    db.exec(`CREATE TABLE IF NOT EXISTS admin_2lop(aid INTEGER PRIMARY KEY, bi BLOB NOT NULL, buoc INTEGER NOT NULL, du TEXT NOT NULL, luc INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS pt_chip(ai TEXT NOT NULL, day TEXT NOT NULL, so INTEGER NOT NULL, PRIMARY KEY(ai, day)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS canh_bao(id INTEGER PRIMARY KEY AUTOINCREMENT, khoa TEXT NOT NULL UNIQUE, luc INTEGER NOT NULL, nang INTEGER NOT NULL, nd TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, xem TEXT);`);
    if (duyet) moSo24(); // DEV
    if (duyet) db.exec(`CREATE TABLE IF NOT EXISTS pt_duyet(id INTEGER PRIMARY KEY AUTOINCREMENT, luc INTEGER NOT NULL, aid INTEGER NOT NULL, ai TEXT NOT NULL, duong TEXT NOT NULL, body TEXT NOT NULL, mota TEXT NOT NULL, tt TEXT NOT NULL DEFAULT 'cho', ai2 TEXT, luc2 INTEGER, n INTEGER);`);
    if (duyet) for (const k of ['n', 'tong']) if (!q("SELECT 1 FROM pragma_table_info('pt_duyet') WHERE name = ?").get(k)) db.exec(`ALTER TABLE pt_duyet ADD COLUMN ${k} INTEGER`); // tong: su kien con co the phat tong cong bao nhieu theo lenh da xin
  });

  // DEV: moi lenh mot dong, cong theo cua so 24 gio truot nen chia qua nua dem khong lach duoc. so: chip, diem cong them ma chua qua nguoi thu hai; dong: phan tinh vao han muc cua nguoi lam.
  // nhan: 'p:<id>' mot tai khoan; 'sk' moi su kien; 'may' moi tai khoan may tao, cap hang loat; 'mon' moi mon doi thuong (ai cung doi duoc nen gop chung)
  function moSo24() {
    if (q("SELECT 1 FROM pragma_table_info('pt_tu') WHERE name = 'luc'").get()) return;
    const cu = !!q("SELECT 1 FROM sqlite_master WHERE name = 'pt_tu'").get(); if (cu) db.exec('ALTER TABLE pt_tu RENAME TO pt_tu_cu');
    db.exec('CREATE TABLE pt_tu(id INTEGER PRIMARY KEY AUTOINCREMENT, luc INTEGER NOT NULL, ai TEXT NOT NULL, nhan TEXT, so INTEGER NOT NULL, dong INTEGER NOT NULL); CREATE INDEX pt_tu_luc ON pt_tu(luc);');
    // So cu chi co ngay, khong co gio: coi hom qua va hom nay nhu vua xay ra, tha hoi du con hon bo sot
    const chep = (bang, a, b) => q(`INSERT INTO pt_tu(luc, ai, so, dong) SELECT ?, ai, ${a}, ${b} FROM ${bang} WHERE day >= ?`).run(Date.now(), day(1));
    chep('pt_chip', '0', 'so'); if (cu) { chep('pt_tu_cu', 'so', '0'); db.exec('DROP TABLE pt_tu_cu'); }
  }
  const tong24 = (cot, dk, v) => q(`SELECT COALESCE(SUM(${cot}), 0) n FROM pt_tu WHERE ${dk} = ? AND luc > ?`).get(v, Date.now() - 864e5).n;

  // DEV: chip tu vao vi khong ai bam (mua giao ngay, nap tu cong) trong 24 gio, cuahang.js dang ky. 'p:' la cong them, 'r:' la duyet rut
  let tuVao = () => 0;
  const daCong = pid => duyet ? tong24('so', 'nhan', `p:${pid}`) : 0;

  // ---- Canh bao: moi loai, moi doi tuong, moi ngay mot dong ----
  function bao(ma, nang, nd) {
    const k = `${day()}|${ma}`, cu = q('SELECT 1 FROM canh_bao WHERE khoa = ?').get(k);
    q('INSERT INTO canh_bao(khoa, luc, nang, nd) VALUES(?, ?, ?, ?) ON CONFLICT(khoa) DO UPDATE SET n = n + 1, luc = excluded.luc, nd = excluded.nd').run(k, Date.now(), +nang, nd.slice(0, 300));
    if (inRa && !cu) console.warn(`[CẢNH BÁO] ${nd}`);
    // Gui ra ngoai sau khi giao dich dang chay da xong: lenh bi huy thi dong canh bao mat, khong gui
    if (guiNgoai && !cu) setImmediate(() => { try { if (q('SELECT 1 FROM canh_bao WHERE khoa = ?').get(k)) guiNgoai(ma, nang); } catch {} });
  }
  let sai = { het: 0, n: 0 }, dk = new Map(), ngayNk = '';
  function nguoiSai() { const t = Date.now(); if (sai.het < t) sai = { het: t + 36e5, n: 0 }; if (++sai.n === LIM.baoSai) bao('do_mat_khau', true, `${LIM.baoSai} lần đăng nhập sai trong một giờ trên toàn trang: có thể đang bị dò mật khẩu hàng loạt.`); }
  function nguoiMoi(c) { const k = `${day()}|${mang(c.ip)}`; if (dk.size > 5000) dk = new Map(); const n = (dk.get(k) || 0) + 1; dk.set(k, n); if (n === LIM.baoDangKy) bao(`dang_ky:${mang(c.ip)}`, false, `${n} tài khoản mới trong ngày từ cùng một mạng (${mang(c.ip)}): có thể là tài khoản ảo.`); }
  // Quet dinh ky: ai thang nhieu bat thuong trong ngay, va nhat ky con lien mach khong
  function quet() {
    for (const x of q("SELECT t.pid, p.name, TOTAL(t.tra) - TOTAL(t.dat) lai FROM tro_nguoi t JOIN players p ON p.id = t.pid WHERE t.day = ? AND p.loai = 'nguoi' GROUP BY t.pid HAVING lai >= ? ORDER BY lai DESC LIMIT 20").all(day(), LIM.baoThang)) bao(`thang:${x.pid}`, true, `${x.name} (#${x.pid}) lãi ${vi(x.lai)} chip trong hôm nay. Xem lại các ván trước khi tin.`);
    if (ngayNk !== day()) { ngayNk = day(); const k = store.kiemNhatKy(); if (k.hong !== null) bao('nhat_ky', true, `Nhật ký quản trị bị đứt ở dòng #${k.hong}: có người sửa thẳng vào cơ sở dữ liệu, hoặc tệp ${TEP_KHOA} không đúng.`); }
  }
  const hen = setInterval(() => { try { quet(); } catch (e) { console.error(e); } }, 600000); hen.unref();

  // ---- Hai lop ----
  const co2 = id => !!q('SELECT 1 FROM admin_2lop WHERE aid = ?').get(id);
  function kiem2(a, ma) { // goi sau khi mat khau dung. Ma da dung thi khong dung lai duoc
    const r = q('SELECT * FROM admin_2lop WHERE aid = ?').get(a.id); if (!r) return;
    if (typeof ma !== 'string' || !ma.trim()) bad('Nhập mã 6 số trong ứng dụng xác thực.', 401, { can2: true });
    lim.take(`a2:${a.id}`, LIM.hai, 15 * 60000); ma = ma.replace(/[\s-]/g, '').toUpperCase();
    const b = khopTotp(mo(khoa, r.bi), ma, r.buoc), h = crypto.createHash('sha256').update(ma).digest('hex'), du = JSON.parse(r.du);
    if (b) q('UPDATE admin_2lop SET buoc = ? WHERE aid = ?').run(b, a.id);
    else if (du.includes(h)) { q('UPDATE admin_2lop SET du = ? WHERE aid = ?').run(JSON.stringify(du.filter(x => x !== h)), a.id); audit(a.name, 'Dùng mã dự phòng', `Còn ${du.length - 1} mã`); bao(`du_phong:${a.name}`, false, `${a.name} đăng nhập bằng mã dự phòng.`); }
    else { audit(a.name, 'Mã xác thực sai', ''); bao(`hai_sai:${a.name}`, true, `Có người biết đúng mật khẩu của ${a.name} nhưng nhập sai mã xác thực. Không phải bạn thì đổi mật khẩu ngay.`); bad('Mã xác thực không đúng.', 401, { can2: true }); }
    lim.refund(`a2:${a.id}`);
  }
  const sauDangNhap = (c, a) => { // goi truoc khi ghi nhat ky dang nhap
    const l = q("SELECT TOTAL(detail = ?) cu, COUNT(*) n FROM audit WHERE admin = ? AND action = 'Đăng nhập'").get(`Từ ${c.ip}`, a.name);
    if (l.n && !l.cu) bao(`ip_moi:${a.name}:${c.ip}`, false, `${a.name} đăng nhập quản trị từ địa chỉ chưa từng thấy: ${c.ip}.`);
  };
  const saiQuanTri = (c, ten) => { const n = q("SELECT COUNT(*) n FROM audit WHERE admin = ? AND action = 'Đăng nhập sai' AND at > ?").get(ten, Date.now() - 15 * 60000).n; if (n >= 5) bao(`do_qt:${ten}`, true, `${n} lần đăng nhập sai vào tài khoản quản trị ${ten} trong 15 phút, gần nhất từ ${c.ip}.`); };

  // ---- Quyen: goi trong ham dieu phoi, truoc va sau khi chay lenh ----
  const thieu2 = a => can2Lop && !co2(a.id);
  function truoc(c, duong, vai) { // vai: vai tro ma chinh duong do khai them (chi phan them cua DEV dung)
    if (!duocLam(c.admin.vai, duong) && !vai?.includes(c.admin.vai)) bad(`Vai trò ${VAI[c.admin.vai] ?? 'này'} không có quyền làm việc này.`, 403);
    if (thieu2(c.admin) && !KHI_CHUA_2LOP.has(duong.replace('/api/admin/', ''))) bad('Cần bật xác thực hai lớp trước: vào mục Bảo vệ.', 403, { cai2: true });
  }
  const DEM = { // so chip, diem mot lenh vua dong toi
    'POST /api/admin/player/adjust': c => Math.abs(c.body.amount), 'POST /api/admin/qt/chinh': (c, r) => Math.abs(r.sau - r.truoc), 'POST /api/admin/qt/chuyen': c => c.body.so,
    'POST /api/admin/qt/lech': (c, r) => Math.abs(r.chip) + Math.abs(r.diem), 'POST /api/admin/qt/may/cap': (c, r) => c.body.chip * r.n, 'POST /api/admin/qt/may/tao': (c, r) => c.body.chip * r.n,
    ...(duyet && { 'POST /api/admin/qt/mon': (c, r) => r.them, 'POST /api/admin/promo': (c, r) => r.them, 'POST /api/admin/phat': (c, r) => r.them }), // chip mon doi thuong, chip va diem su kien duoc phep phat them (doi muc phat cung lam su kien phat them); LIVE khong co
  };
  // Ai mo ho so nguoi choi nao: mot dong nhat ky cho mot nguoi xem, mot ho so trong 10 phut (trang goi hai duong mot luc, va goi lai sau moi lan luu).
  // Chi ghi ma so: nhat ky khong xoa duoc, nguoi choi xoa tai khoan thi ten khong duoc con o day. Trang Nhat ky tu tra ten luc xem (server.js). Tai khoan may khong phai ho so cua ai
  const HO_SO = new Set(['GET /api/admin/player', 'GET /api/admin/qt/chitiet', 'GET /api/admin/socai/nguoi']), GOP_XEM = 600000, daXem = new Map(); // khoa -> luc ghi; mo lai may chu thi cung lam du mot dong
  function ghiXem(c) {
    const id = Number(c.query.get('id')), k = `${c.admin.id}|${id}`, now = Date.now(); if (now - daXem.get(k) < GOP_XEM) return;
    if (q('SELECT loai FROM players WHERE id = ?').get(id)?.loai !== 'nguoi') return;
    audit(c.admin.name, XEM_HO_SO, `#${id}`);
    daXem.delete(k); daXem.set(k, now); // xep theo luc ghi: dau danh sach la cu nhat
    for (const [x, luc] of daXem) { if (daXem.size <= 5000 && now - luc < GOP_XEM) break; daXem.delete(x); }
  }
  function sau(c, duong, r, { dem, lenh } = {}) { // nam trong cung giao dich voi lenh: qua han muc thi ca lenh bi huy
    if (HO_SO.has(duong)) return ghiXem(c);
    if (r?.trung) return;
    const tinh = Object.hasOwn(DEM, duong) ? DEM[duong] : dem, dong = tinh ? hanMuc(c, tinh(c, r)) : 0;
    if (duyet) canNguoiHai(c, duong, r, dong, lenh); // ngoai dieu kien DEM: giao chip don cho (ch/cho) chi co trong CONG
  }
  function hanMuc(c, n) {
    const ai = c.admin.name;
    const t = q('INSERT INTO pt_chip VALUES(?, ?, ?) ON CONFLICT DO UPDATE SET so = so + excluded.so RETURNING so').get(ai, day(), n).so;
    if (c.admin.vai !== 'chu' && (duyet ? tong24('dong', 'ai', ai) + n : t) > LIM.hanMuc) bad(`Vượt hạn mức ${vi(LIM.hanMuc)} chip và điểm ${duyet ? 'trong 24 giờ' : 'mỗi ngày'} của bạn. Nhờ Chủ làm lệnh này.`, 403);
    if (n >= LIM.baoChinh) bao(`chinh_lon:${ai}`, true, `${ai} vừa cộng, trừ hoặc chuyển ${vi(n)} chip hay điểm trong một lệnh. Tổng hôm nay ${vi(t)}.`);
    return n;
  }

  // ---- Nguoi thu hai duyet (chi ban DEV) ----
  // So chip, diem mot lenh CONG THEM cho tai khoan nao do. Tinh don 24 gio theo nguoi lam VA theo nguoi nhan (moi quan tri cong lai), de chia nho, chia qua nua dem hay chia cho hai quan tri khong lach duoc
  const CONG = {
    'POST /api/admin/player/adjust': c => c.body.amount, 'POST /api/admin/qt/chinh': (c, r) => r.sau - r.truoc, 'POST /api/admin/qt/chuyen': c => c.body.so,
    'POST /api/admin/qt/may/cap': DEM['POST /api/admin/qt/may/cap'], 'POST /api/admin/qt/may/tao': DEM['POST /api/admin/qt/may/tao'],
    'POST /api/admin/qt/mon': (c, r) => r.them, 'POST /api/admin/promo': (c, r) => r.them, 'POST /api/admin/phat': (c, r) => r.them,
    'POST /api/admin/ch/cho': c => c.body.duyet ? q('SELECT chip FROM ch_don WHERE id = ?').get(c.body.don).chip : 0,
  };
  const HAN_DUYET = 864e5, TEN_LENH = { adjust: 'Cộng số dư', chinh: 'Cộng số dư', chuyen: 'Chuyển số dư', cap: 'Cấp chip cho máy', tao: 'Tạo tài khoản máy', cho: 'Giao chip đơn chờ (mô phỏng)', mon: 'Món đổi thưởng, tổng có thể phát thêm', promo: 'Sự kiện, tổng có thể phát thêm', phat: 'Đổi mức phát, sự kiện có thể phát thêm' };
  // Chi doc dung truong ma tung lenh dung. Body co the kem truong thua (vd. 'den' trong lenh cong so du) de do cho nguoi khac va lua nguoi duyet
  function nhanCua({ body: b }, duong) {
    const d = duong.replace('/api/admin/', '');
    if (d === 'POST qt/mon') return 'mon'; if (d === 'POST promo' || d === 'POST phat') return 'sk'; if (d.startsWith('POST qt/may/')) return 'may';
    return `p:${d === 'POST ch/cho' ? q('SELECT pid FROM ch_don WHERE id = ?').get(b.don).pid : d === 'POST qt/chuyen' ? b.den : b.id}`;
  }
  function moTa(c, duong, n, viec, don, ct) { // ct: cau ta su kien hay muc phat, dung tu ban may chu da lam sach chu khong tu body
    const b = c.body, lydo = `Lý do: ${typeof b.reason === 'string' ? b.reason : 'không ghi'}`;
    if (viec) return `${viec}: ${vi(n)} chip. ${don}. ${lydo}`.slice(0, 600); // viec: cau do chinh duong do ghi, da co ten
    const d = duong.split('/').pop(), nhan = nhanCua(c, duong), ten = id => q('SELECT name FROM players WHERE id = ?').get(id)?.name ?? `#${id}`;
    const diem = d === 'adjust' ? b.field === 'point' : (d === 'chinh' || d === 'chuyen') && b.dv === 'diem';
    return `${TEN_LENH[d]}: ${!n && d === 'phat' ? 'không tính được tổng' : `${vi(n)} ${d === 'promo' || d === 'phat' ? 'chip hay điểm' : diem ? 'điểm' : 'chip'}`}${d === 'chuyen' ? ` từ ${ten(b.tu)}` : ''}${nhan.startsWith('p:') ? ` cho ${ten(+nhan.slice(2))}` : ''}${d === 'cho' ? `, đơn #${b.don}` : ''}${
      d === 'mon' ? `, ${b.mon.id != null ? `sửa món #${b.mon.id}` : 'món mới'} "${b.mon.ten.trim()}": ${vi(b.mon.gia)} điểm đổi ${vi(+b.mon.giatri)} chip${b.mon.tran != null ? `, tổng phát tối đa ${vi(b.mon.tran)}` : ''}` : ''}${ct ?? ''}. ${don}. ${lydo}`.slice(0, 600);
  }
  const moTaSk = (p, sua) => `, ${sua ? 'sửa sự kiện' : 'sự kiện mới'} "${p.title}": mỗi lượt tối đa ${phan(p).map(m => `${vi(m.amount)} ${{ chip: 'chip', point: 'điểm', spin: 'lượt quay' }[m.reward]}`).filter((x, i, l) => l.indexOf(x) === i).join(' hoặc ')}, ${vi(p.suat)} suất`;
  // lenh: { so, mota, nhan, tenNhan } do chinh duong do khai (phan them cua DEV); nhan cung kieu voi nhanCua
  const tinhCong = (duong, lenh) => Object.hasOwn(CONG, duong) ? CONG[duong] : lenh?.so;
  function canNguoiHai(c, duong, r, dong, lenh) {
    const tinh = c.daDuyet ? null : tinhCong(duong, lenh), n = tinh ? Math.max(0, tinh(c, r)) : 0, batBuoc = !!tinh && r?.khongTran === true, ai = c.admin.name, nhan = !n && !batBuoc ? null : lenh ? lenh.nhan(c) : nhanCua(c, duong);
    if (n || dong) q('INSERT INTO pt_tu(luc, ai, nhan, so, dong) VALUES(?, ?, ?, ?, ?)').run(Date.now(), ai, nhan, n, dong);
    if (!nhan) return; // batBuoc: nguon khong co tran nen khong tinh duoc tong, lan nang nao cung can nguoi thu hai (phat-dev.js)
    const t = tong24('so', 'ai', ai), pid = /^[pr]:/.test(nhan) ? +nhan.slice(2) : null, cung = pid === null ? [nhan, nhan] : [`p:${pid}`, `r:${pid}`];
    // Rut lai chip vua tu nap thi khong dem hai lan: cong + rut (nhu cu) va cong + tu vao vi la hai tong rieng, lay tong lon hon
    const goc = pid === null ? tong24('so', 'nhan', nhan) : daCong(pid) + tong24('so', 'nhan', `r:${pid}`), tu = nhan.startsWith('p:') ? tuVao(pid) : 0, ca = tu ? daCong(pid) + tu : 0, t2 = Math.max(goc, ca); if (!batBuoc && t < LIM.canDuyet && t2 < LIM.canDuyet) return;
    const kia = q("SELECT DISTINCT ai FROM pt_tu WHERE nhan IN (?, ?) AND luc > ? AND ai <> ? AND so > 0").all(...cung, Date.now() - 864e5, ai).map(x => x.ai);
    const e = new Err(409, ''); e.canDuyet = { duong, n, tong: r?.tong, viec: lenh?.mota(c), ct: r?.promos ? moTaSk(suKienCua(c, r), !!c.body.promo.id) : r?.mota, don: `Chưa qua duyệt trong 24 giờ, kể cả lệnh này: người xin ${vi(t)}, ${{ mon: 'mọi món đổi thưởng', sk: 'mọi sự kiện, mã khuyến mãi', may: 'các máy' }[nhan] ?? lenh?.tenNhan ?? 'người nhận'} ${vi(t2)}${ca > goc ? ` (có ${vi(tu)} tự vào ví)` : ''}${kia.length ? ` (có phần của ${kia.slice(0, 3).join(', ')})` : ''}` }; throw e; // ca giao dich cua lenh bi huy, server.js goi xinDuyet sau do
  }
  const suKienCua = (c, r) => { const p = c.body.promo.id ? r.promos.find(x => x.id === c.body.promo.id) : r.promos[0]; return qt.phat.apCao?.(p) ?? p; }; // su kien moi nam dau danh sach
  // Bao nhieu nguoi khac duyet duoc lenh nay
  const nguoiDuyet = (aid, duong) => q('SELECT id, vai FROM admins WHERE id <> ?').all(aid).filter(a => duocLam(a.vai, 'POST pt/duyet') && duocDuong(a.vai, duong)).length;
  function xinDuyet(c, { duong, n, tong, viec, don, ct }) {
    // Sua mon: nho mon dang ra sao luc xin. Tu do toi luc duyet ma ai sua hay tat mon thi lenh cu khong duoc de len
    if (duong.endsWith('/qt/mon') && c.body.mon.id != null) c.body.mon.cu ??= qt.dauMon(c.body.mon.id);
    if (duong === 'POST /api/admin/promo' && c.body.promo.id) c.body.promo.cu ??= dauSk(JSON.parse(q('SELECT json FROM config').get().json).promos.find(p => p.id === c.body.promo.id));
    layDuong(duong).lenh?.xin?.(c); // ghi vao body ban dang co luc xin, de lenh cho cu khong de len thu vua bi nguoi khac sua
    const a = c.admin, body = JSON.stringify(c.body);
    let id = q("SELECT id FROM pt_duyet WHERE aid = ? AND duong = ? AND body = ? AND tt = 'cho' AND luc > ?").get(a.id, duong, body, Date.now() - HAN_DUYET)?.id;
    if (!id) {
      if (q("SELECT COUNT(*) n FROM pt_duyet WHERE aid = ? AND tt = 'cho' AND luc > ?").get(a.id, Date.now() - HAN_DUYET).n >= 20) bad('Bạn đang có quá nhiều lệnh chờ duyệt.');
      const mota = moTa(c, duong, n, viec, don, ct);
      id = Number(q('INSERT INTO pt_duyet(luc, aid, ai, duong, body, mota, n, tong) VALUES(?, ?, ?, ?, ?, ?, ?, ?)').run(Date.now(), a.id, a.name, duong, body, mota, n, tong ?? null).lastInsertRowid);
      audit(a.name, 'Xin duyệt lệnh lớn', `#${id}. ${mota}`); bao(`cho_duyet:${id}`, false, `${a.name} chờ người thứ hai duyệt lệnh #${id}. ${mota}`);
    }
    return { id, coNguoi: nguoiDuyet(a.id, duong) > 0 };
  }
  const duocDuong = (vai, duong) => duocLam(vai, duong) || !!layDuong(duong)?.vai?.includes(vai);
  function xuLy(c) {
    const { id, ok } = c.body, x = Number.isSafeInteger(id) && typeof ok === 'boolean' && q("SELECT * FROM pt_duyet WHERE id = ? AND tt = 'cho' AND luc > ?").get(id, Date.now() - HAN_DUYET);
    if (!x) bad('Lệnh này không còn chờ duyệt.');
    if (ok && x.aid === c.admin.id) bad('Phải là người khác duyệt, không tự duyệt lệnh của mình.', 403);
    if (!duocDuong(c.admin.vai, x.duong)) bad('Bạn không có quyền làm lệnh này nên không duyệt được.', 403);
    if (ok) {
      const a = q('SELECT id, name, vai FROM admins WHERE id = ?').get(x.aid);
      if (!a || !duocDuong(a.vai, x.duong) || thieu2(a)) bad('Người xin không còn quyền làm lệnh này.', 403);
      if (x.n === null) bad('Lệnh này xin từ bản cũ, chưa ghi số chip hay điểm đã xin nên không duyệt được. Hãy từ chối và nhờ người xin gửi lại.', 409);
      const goc = { ...c, admin: a, body: JSON.parse(x.body), daDuyet: true }; // chay dung lenh da luu, ten nguoi xin, han muc cua nguoi xin
      const d = layDuong(x.duong), r = d.fn(goc), tinh = tinhCong(x.duong, d.lenh);
      if (r?.trung) bad('Lệnh này đã được áp dụng trước đó rồi, không áp dụng lại. Hãy từ chối lệnh chờ này.', 409);
      // "Dat dung so" hay "cap cho may het chip" tinh theo luc chay: nguoi duyet chi dong y voi so da ghi
      // Su kien giam thuong, tang suat: co nguoi nhan sau luc xin thi phan THEM tang nhung tong con co the phat lai giam, nen tong khong qua so da xin thi van duyet
      if (!tinh || (tinh(goc, r) > x.n && !(x.tong !== null && r.tong <= x.tong))) bad('Số dư đã đổi từ lúc xin nên lệnh này sẽ cộng nhiều hơn số đã ghi. Hãy từ chối và nhờ người xin gửi lại.', 409);
      sau(goc, x.duong, r, d); soiNguoiDuyet(c.admin, x);
    }
    q('UPDATE pt_duyet SET tt = ?, ai2 = ?, luc2 = ? WHERE id = ?').run(ok ? 'duyet' : 'huy', c.admin.name, Date.now(), x.id);
    audit(c.admin.name, ok ? 'Duyệt lệnh lớn' : 'Từ chối lệnh lớn', `#${x.id} của ${x.ai}. ${x.mota}`);
    return {};
  }
  // Tai khoan duyet vua tao, vua dat lai mat khau hay doi vai trong 24 gio: co the la tai khoan thu hai cua chinh nguoi xin. Khong chan duoc, chi bao
  function soiNguoiDuyet(a, x) {
    if (q("SELECT 1 FROM audit WHERE at > ? AND (action IN ('Tạo quản trị', 'Đặt lại mật khẩu quản trị') AND detail = ? OR action = 'Đổi vai trò quản trị' AND substr(detail, 1, ?) = ?)").get(Date.now() - 864e5, a.name, a.name.length + 1, `${a.name}:`))
      bao(`duyet_moi:${x.id}`, true, `${a.name} duyệt lệnh #${x.id} của ${x.ai}, nhưng tài khoản ${a.name} vừa được tạo, đặt lại mật khẩu hoặc đổi vai trò trong 24 giờ qua. Kiểm tra có phải cùng một người không.`);
  }
  const dsCho = a => q("SELECT id, luc, aid, ai, duong, mota FROM pt_duyet WHERE tt = 'cho' AND luc > ? ORDER BY id DESC LIMIT 100").all(Date.now() - HAN_DUYET)
    .filter(x => x.aid === a.id || duocLam(a.vai, 'POST pt/duyet') && duocDuong(a.vai, x.duong)).map(({ aid, duong, ...x }) => ({ ...x, cuaToi: aid === a.id }));

  // ---- Duong goi ----
  const layAdmin = ten => (typeof ten === 'string' && q('SELECT * FROM admins WHERE key = ?').get(ten.normalize('NFKC').trim().toLowerCase())) || bad('Không có quản trị này.', 404);
  // DEV: Chu vua duyet "bi chiem" trong luc dang bam mat khau thi lenh cua ke giu phien cu khong duoc di tiep
  const kiemChiem = pid => { if (coBang('kp_khoa') && q('SELECT 1 FROM kp_khoa WHERE pid = ?').get(pid)) bad('Tài khoản vừa thay đổi, thử lại.', 409); };
  const dungMk = async (c, bang, id, pass, khoaLim) => { const bam = xepBam(c, bang === 'admins' ? 'a' : 'p'); lim.take(khoaLim, LIM.login, 15 * 60000); const r = q(`SELECT * FROM ${bang} WHERE id = ?`).get(id); if (typeof pass !== 'string' || pass.length > 128 || !await checkPass(pass, r, bam)) bad('Mật khẩu hiện tại không đúng.'); lim.refund(khoaLim); const n = q(`SELECT * FROM ${bang} WHERE id = ?`).get(id); if (!n || Buffer.compare(n.hash, r.hash)) bad('Tài khoản vừa thay đổi, thử lại.', 409); if (bang === 'players') kiemChiem(id); return n; };
  async function doiMk(c, kind, bang, r, min) {
    const cu = await dungMk(c, bang, r.id, c.body.cu, `mk${kind}:${r.id}`);
    const moi = cleanPass(c.body.moi, min); if (moi === c.body.cu) bad('Mật khẩu mới phải khác mật khẩu cũ.'); if (matKhauYeu(moi, r.name)) bad('Mật khẩu này quá dễ đoán. Chọn câu dài hơn.');
    const salt = crypto.randomBytes(16), hash = await hashPass(moi, salt, xepBam(c, kind));
    tx(() => {
      // Trong luc bam, mat khau co the vua duoc dat lai (khoiphuc.js) hay doi o may khac: khong de len
      if (Buffer.compare(q(`SELECT hash FROM ${bang} WHERE id = ?`).get(r.id)?.hash ?? Buffer.alloc(0), cu.hash)) bad('Tài khoản vừa thay đổi, thử lại.', 409);
      if (kind === 'p') kiemChiem(r.id);
      if (kind === 'p' && coBang('kp_yc')) q("UPDATE kp_yc SET tt = 'huy' WHERE pid = ? AND tt IN ('cho', 'duyet')").run(r.id); // DEV: con nho mat khau thi yeu cau dat lai het hieu luc
      q(`UPDATE ${bang} SET salt = ?, hash = ? WHERE id = ?`).run(salt, hash, r.id); q('DELETE FROM sessions WHERE kind = ? AND uid = ?').run(kind, r.id); startSession(c, kind, r.id); if (kind === 'a') audit(r.name, 'Đổi mật khẩu', 'Đã đăng xuất các máy khác');
    });
    return {};
  }
  const cuaToi = c => { const p = playerOf(c); if (!p) bad('Phiên đã hết, hãy đăng nhập lại.', 401); if (c.body.uid !== p.id) bad('Bạn vừa đổi tài khoản ở tab khác.', 409, { other: true }); return p; };
  const coBang = t => !!q('SELECT 1 FROM sqlite_master WHERE name = ?').get(t);
  function xoaTk(p) { // giu so sach (khong con ten), bo moi thu nhan ra nguoi
    if (coBang('lv_vi') && (q('SELECT chip FROM lv_vi WHERE pid = ?').get(p.id)?.chip || q('SELECT 1 FROM lv_cuoc WHERE pid = ? AND tra IS NULL').get(p.id))) bad('Bạn còn chip ở bàn Casino Live. Mang chip về ví rồi xóa.');
    chanXoa(p.id); // phan them cua DEV: con viec dang cho thi bao loi, khong thi don phan cua minh truoc khi ten mat
    const s = q('SELECT chip, diem, cho FROM so_du WHERE pid = ?').get(p.id); let ten = `da_xoa_${p.id}`; while (q('SELECT 1 FROM players WHERE key = ?').get(ten)) ten = `da_xoa_${crypto.randomBytes(5).toString('hex')}`;
    qt.nguon(p.id, 'xoa', 'chip', -(s.chip + s.cho)); qt.nguon(p.id, 'xoa', 'diem', -s.diem); store.lyDo?.(p.id, 'chip', -s.chip, 'xoa'); store.lyDo?.(p.id, 'diem', -s.diem, 'xoa');
    q('UPDATE players SET name = ?, key = ?, salt = ?, hash = ?, locked = 1, w = ?, ver = ver + 1 WHERE id = ?').run(ten, ten, crypto.randomBytes(16), crypto.randomBytes(32), JSON.stringify(blank()), p.id);
    q('UPDATE so_du SET cho = 0 WHERE pid = ?').run(p.id); q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?").run(p.id);
    if (coBang('sdt')) q('DELETE FROM sdt WHERE pid = ?').run(p.id); if (coBang('gt_tv')) q('UPDATE gt_tv SET ip = NULL WHERE pid = ?').run(p.id); if (coBang('dtk_dau')) q('DELETE FROM dtk_dau WHERE pid = ?').run(p.id);
    for (const b of ['choi_do', 'cb_cam']) if (coBang(b)) q(`DELETE FROM ${b} WHERE pid = ?`).run(p.id); // van do may chu giu (choi.js): chip cua no da tru vao 'xoa' o tren
    if (coBang('kp_yc')) for (const b of ['kp_yc', 'kp_ma', 'kp_khoa']) q(`DELETE FROM ${b} WHERE pid = ?`).run(p.id); // mo ta trong yeu cau la chu cua nguoi choi
    audit('(người chơi)', 'Tự xóa tài khoản', `#${p.id}`);
  }
  const routes = {
    // Doi mat khau: moi may khac bi dang xuat. Cong khai vi phai bam mat khau ngoai giao dich; tu kiem phien o cuaToi
    'POST /api/matkhau': pub(4096, async c => doiMk(c, 'p', 'players', cuaToi(c), 8)),
    'POST /api/xoataikhoan': pub(4096, async c => { const p = await dungMk(c, 'players', cuaToi(c).id, c.body.pass, `mkp:${c.body.uid}`); tx(() => xoaTk(getPlayer(p.id))); endSession(c, 'p'); return {}; }),
    'POST /api/thoathet': pub(1024, c => { const p = cuaToi(c); q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?").run(p.id); startSession(c, 'p', p.id); return {}; }),

    'GET /api/admin/pt': admin(c => {
      const chu = c.admin.vai === 'chu' && !thieu2(c.admin), rong = duocLam(c.admin.vai, 'POST pt/xem') && !thieu2(c.admin);
      return { toi: { ten: c.admin.name, vai: c.admin.vai, hai: co2(c.admin.id) }, ep: can2Lop, vai: VAI, hanMuc: LIM.hanMuc,
        nguoi: chu ? q("SELECT a.name ten, a.vai, (SELECT COUNT(*) FROM admin_2lop h WHERE h.aid = a.id) hai, (SELECT COUNT(*) FROM sessions s WHERE s.kind = 'a' AND s.uid = a.id AND s.expires > ?) phien FROM admins a ORDER BY a.id").all(Date.now()) : null,
        canhBao: rong ? q('SELECT id, luc, nang, nd, n, xem FROM canh_bao ORDER BY xem IS NOT NULL, luc DESC, id DESC LIMIT 100').all() : null, nhatKy: chu ? store.kiemNhatKy() : null, ...(duyet && !thieu2(c.admin) && { cho: dsCho(c.admin), nguong: LIM.canDuyet, motMinh: duocLam(c.admin.vai, 'POST pt/duyet') && !nguoiDuyet(c.admin.id, 'POST pt/duyet') }) };
    }),
    'POST /api/admin/pt/xem': admin(c => { if (!Number.isSafeInteger(c.body.id)) bad('Dữ liệu không hợp lệ'); q('UPDATE canh_bao SET xem = ? WHERE id = ? AND xem IS NULL').run(c.admin.name, c.body.id); return {}; }),
    'POST /api/admin/pt/vai': admin(c => {
      const a = layAdmin(c.body.ten), { vai } = c.body, r = reason(c); if (typeof vai !== 'string' || !Object.hasOwn(VAI, vai)) bad('Không có vai trò này.');
      if (a.vai === 'chu' && vai !== 'chu' && q("SELECT COUNT(*) n FROM admins WHERE vai = 'chu'").get().n < 2) bad('Phải còn ít nhất một Chủ.');
      q('UPDATE admins SET vai = ? WHERE id = ?').run(vai, a.id); audit(c.admin.name, 'Đổi vai trò quản trị', `${a.name}: ${VAI[a.vai]} → ${VAI[vai]}. Lý do: ${r}`); return {};
    }),
    // Tao tai khoan quan tri moi: khong co ten trong QUYEN nen chi Chu goi duoc. Hoi lai mat khau cua Chu de phien bo quen khong de ra duoc tai khoan.
    // Ten da co thi tu choi: trang nay khong dat lai mat khau cua ai
    'POST /api/admin/pt/tao': admin(async c => {
      const { vai } = c.body; if (typeof vai !== 'string' || !Object.hasOwn(VAI, vai)) bad('Không có vai trò này.');
      const ten = cleanName(c.body.ten), key = ten.toLowerCase(), pass = cleanPass(c.body.pass, 10); if (matKhauYeu(pass, ten)) bad('Mật khẩu này quá dễ đoán. Chọn câu dài hơn.');
      const chu = await dungMk(c, 'admins', c.admin.id, c.body.cua, `mka:${c.admin.id}`);
      kiem2(chu, c.body.ma); // Chu da bat hai lop thi phai co ma: khong co dien thoai thi khong de ra duoc tai khoan
      const salt = crypto.randomBytes(16), hash = await hashPass(pass, salt, xepBam(c, 'a'));
      tx(() => {
        // Trong luc bam, Chu co the vua doi mat khau, bi doi vai hay bi dang xuat: dung phien dang goi phai con song
        const n = adminOf(c); if (n?.id !== chu.id || n.vai !== 'chu' || Buffer.compare(q('SELECT hash FROM admins WHERE id = ?').get(chu.id).hash, chu.hash)) bad('Tài khoản vừa thay đổi, thử lại.', 409);
        if (q('SELECT 1 FROM admins WHERE key = ?').get(key)) bad('Tên quản trị này đã có.', 409);
        q('INSERT INTO admins(name, key, salt, hash, vai) VALUES(?, ?, ?, ?, ?)').run(ten, key, salt, hash, vai);
        audit(chu.name, 'Tạo quản trị', ten); // chi tiet dung bang ten: soiNguoiDuyet do theo do
        bao(`tao_qt:${key}`, true, `${chu.name} vừa tạo tài khoản quản trị ${ten}, vai trò ${VAI[vai]}.`);
      });
      return {};
    }),
    'POST /api/admin/pt/duoi': admin(c => { const a = layAdmin(c.body.ten), r = reason(c); q("DELETE FROM sessions WHERE kind = 'a' AND uid = ?").run(a.id); audit(c.admin.name, 'Đăng xuất mọi máy của quản trị', `${a.name}. Lý do: ${r}`); return {}; }),
    'POST /api/admin/2lop/tao': admin(c => {
      if (co2(c.admin.id)) bad('Xác thực hai lớp đang bật rồi.'); const bi = crypto.randomBytes(20), m = b32(bi); cho.set(c.admin.id, { bi, het: Date.now() + 600000 });
      return { ma: m, uri: `otpauth://totp/OmegaVI:${encodeURIComponent(c.admin.name)}?secret=${m}&issuer=OmegaVI` };
    }),
    'POST /api/admin/2lop/bat': admin(async c => {
      const a = await dungMk(c, 'admins', c.admin.id, c.body.pass, `mka:${c.admin.id}`), x = cho.get(a.id); if (!x || x.het < Date.now()) bad('Đã quá 10 phút. Bấm tạo mã lại.');
      lim.take(`a2:${a.id}`, LIM.hai, 15 * 60000); const b = khopTotp(x.bi, typeof c.body.ma === 'string' ? c.body.ma.replace(/\s/g, '') : '', 0); if (!b) bad('Mã 6 số không đúng. Kiểm tra giờ trên điện thoại.');
      const du = Array.from({ length: 8 }, () => b32(crypto.randomBytes(7)).slice(0, 10)); cho.delete(a.id); lim.refund(`a2:${a.id}`);
      tx(() => { q('INSERT INTO admin_2lop VALUES(?, ?, ?, ?, ?)').run(a.id, goi(khoa, x.bi), b, JSON.stringify(du.map(d => crypto.createHash('sha256').update(d).digest('hex'))), Date.now()); q("DELETE FROM sessions WHERE kind = 'a' AND uid = ?").run(a.id); startSession(c, 'a', a.id); audit(a.name, 'Bật xác thực hai lớp', ''); });
      return { du }; // chi hien mot lan
    }),
    'POST /api/admin/2lop/tat': admin(async c => {
      if (can2Lop) bad('Bản này bắt buộc xác thực hai lớp. Mất điện thoại thì đặt lại bằng dòng lệnh trên máy chủ.', 403);
      const a = await dungMk(c, 'admins', c.admin.id, c.body.pass, `mka:${c.admin.id}`); if (!co2(a.id)) bad('Xác thực hai lớp chưa bật.'); kiem2(a, c.body.ma);
      tx(() => { q('DELETE FROM admin_2lop WHERE aid = ?').run(a.id); audit(a.name, 'Tắt xác thực hai lớp', ''); bao(`tat_2lop:${a.name}`, true, `${a.name} vừa tắt xác thực hai lớp.`); }); return {};
    }),
    'POST /api/admin/matkhau': admin(async c => doiMk(c, 'a', 'admins', c.admin, 10)),
  };
  if (duyet) routes['POST /api/admin/pt/duyet'] = admin(xuLy);
  return { routes, xinDuyet, daCong, khiTuVao: fn => { tuVao = fn; }, bao, quet, nguoiSai, nguoiMoi, kiem2, sauDangNhap, saiQuanTri, truoc, sau, thieu2, dong: () => clearInterval(hen) };
}
module.exports = { gan, phatThem, dauSk, noiNhatKy, layKhoa, TEP_KHOA, VAI, XEM_HO_SO, duocLam, quyenCua, maTotp, khopTotp, b32, buocNay, mang, matKhauYeu, tenGia, devBiMo, tuMayNay };
