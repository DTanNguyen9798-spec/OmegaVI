// Lop phong thu cua may chu: khoa bi mat, nhat ky noi chuoi, xac thuc hai lop (TOTP), vai tro quan tri, canh bao bat thuong,
// doi mat khau va xoa tai khoan. server.js goi. Giai thich cho nguoi khong lap trinh: docs/phong-thu.md
const crypto = require('node:crypto'), fs = require('node:fs'), path = require('node:path'), PQ = require('./phanquyen.js');

// ---- Khoa bi mat: nam canh co so du lieu nhung KHONG nam trong ban sao luu .db, nen lo ban sao luu thi khong lo khoa hai lop ----
const TEP_KHOA = 'khoa-bi-mat';
function layKhoa(dir) {
  const f = path.join(dir, TEP_KHOA);
  try { fs.writeFileSync(f, crypto.randomBytes(32).toString('hex') + '\n', { flag: 'wx', mode: 0o600 }); return { khoa: docKhoa(f), moi: true }; }
  catch (e) { if (e.code !== 'EEXIST') throw e; return { khoa: docKhoa(f), moi: false }; }
}
function docKhoa(f) { const s = fs.readFileSync(f, 'utf8').trim(); if (!/^[0-9a-f]{64}$/.test(s)) throw new Error(`Tệp khóa ${f} bị hỏng. Chép lại từ bản sao lưu của tệp này.`); return Buffer.from(s, 'hex'); }

// Ma cho duong /api/may-chu/trang-thai: proxy cung may co the khong them header nao, nen chi dia chi loopback thi chua du. Ai doc duoc thu muc du lieu moi tinh duoc ma
const maTaiCho = dir => crypto.createHmac('sha256', docKhoa(path.join(dir, TEP_KHOA))).update('may-chu/trang-thai').digest('hex');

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

// ---- Vai tro va quyen: bang o phanquyen.js. Hai ham duoi chi noi ve quyen MAC DINH cua vai co san o ban LIVE; quyen that (Chu sua duoc) hoi pt.duocLam ----
const VAI = PQ.VAI, GOC = PQ.bang(false), XEM_HO_SO = 'Xem hồ sơ người chơi';
const duocLam = (vai, duong) => vai === 'chu' || GOC.mo(GOC.goc(vai), duong);
const quyenCua = vai => vai === 'chu' ? undefined : GOC.cacDuong(GOC.goc(vai));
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
// Yeu cau tu chinh may nay, khong qua proxy: loopback, hoac goi vao dung dia chi may dang nghe (HOST la dia chi LAN)
const cungMay = ({ socket: s, headers }) => !!s.remoteAddress && (tuMayNay(s.remoteAddress) || s.remoteAddress === s.localAddress) && !DAU_PROXY.some(k => k in headers);

// ---- DEV: su kien phat thuong. Tong co the phat = (suat - so luot da nhan) x phan thuong cao nhat mot luot; luot quay tinh theo o cao nhat ----
const phan = p => p.moc?.length ? p.moc : [p];
// Mot lenh la mot danh sach phan [a, b, c, d]: a chip hoac b diem (lay ben lon hon sau khi diem nhan he so), tru di ben lon hon cua c chip, d diem. Giu ca hai so de doi he so thi tinh lai duoc dung
const giaPhan = (ds, h) => Math.min(1e15, (ds ?? []).reduce((s, [a, b = 0, c = 0, d = 0]) => s + Math.max(0, Math.max(a, b * h) - Math.max(c, d * h)), 0));
const dieuKien = p => [p.type, p.game || '', p.moc ? 0 : p.goal, phan(p).map(m => [m.reward, m.game || '', m.goal]), p.dk || '', p.dkn || 0, p.gioihan || 0];
const dauSk = p => crypto.createHash('sha256').update(JSON.stringify(p)).digest('hex');
// So chip, diem lenh luu nay cho phep phat THEM (nhu mon doi thuong, quantri.js tranMon). Doi dieu kien nhan thi tinh lai ca phan con lai. Dem ca khi dang tat nen bat lai khong tinh.
// ap: thay muc rieng dat o trang Phat chip (phat-dev.js) vao su kien. NaN: khong co tran tong nen khong tinh duoc. Su kien khong tran co tu truoc chi duoc doi phan chu, hinh, hoac tat
function phanThem(p, cu, daNhan, quay, ap = x => x) {
  if (!p.suat) { const y = x => JSON.stringify([dieuKien(x), phan(x).map(m => m.amount), x.code || '', x.start, x.end, x.gioTu || '', x.gioDen || '']); return cu && !cu.suat && (cu.on || !p.on) && y(p) === y(cu) ? [] : null; }
  const con = x => { const n = Math.max(0, (x.suat || 0) - daNhan), cao = loc => Math.max(0, ...phan(ap(x)).filter(m => (m.reward === 'chip') === loc).map(m => m.amount * (m.reward === 'spin' ? quay : 1))); return [n * cao(true), n * cao(false)]; };
  return [!cu || JSON.stringify(dieuKien(p)) !== JSON.stringify(dieuKien(cu)) ? con(p) : [...con(p), ...con(cu)]];
}
const phatThem = (...a) => { const ds = phanThem(...a); return ds ? giaPhan(ds, 1) : NaN; }; // so tho: 1 diem la 1, cho han muc va cau mo ta

function gan({ store, Err, lim, LIM, pub, admin, day, playerOf, getPlayer, reason, checkPass, cleanName, cleanPass, hashPass, adminOf, xepBam, startSession, endSession, can2Lop, inRa = false, guiNgoai = null, blank, qt, duyet = false, layDuong, chanXoa = () => {} }) {
  const { db, q, tx, audit, khoa } = store, B = PQ.bang(duyet), coQuyen = (vai, duong, body) => B.duocLam(q, vai, duong, body), tenVai = vai => PQ.tenVai(q, vai) ?? 'không rõ', bad = (m, st = 400, x) => { throw new Err(st, m, x); }, vi = n => n.toLocaleString('vi-VN'), cho = new Map();
  tx(() => {
    if (!q("SELECT 1 FROM pragma_table_info('admins') WHERE name = 'vai'").get()) db.exec("ALTER TABLE admins ADD COLUMN vai TEXT NOT NULL DEFAULT 'chu'");
    db.exec(`CREATE TABLE IF NOT EXISTS admin_2lop(aid INTEGER PRIMARY KEY, bi BLOB NOT NULL, buoc INTEGER NOT NULL, du TEXT NOT NULL, luc INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS pt_chip(ai TEXT NOT NULL, day TEXT NOT NULL, so INTEGER NOT NULL, PRIMARY KEY(ai, day)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS canh_bao(id INTEGER PRIMARY KEY AUTOINCREMENT, khoa TEXT NOT NULL UNIQUE, luc INTEGER NOT NULL, nang INTEGER NOT NULL, nd TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, xem TEXT);`);
    PQ.taoBang(db);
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
  // Hai so Chu chinh duoc (POST pt/nguong): heSo, 1 diem tinh bang bao nhieu chip (10 diem doi duoc 100 chip nen mac dinh 10); tong, nguong ca he thong trong 24 gio.
  // Cot them cua pt_tu: phan (xem giaPhan), quy: gia tri quy ra chip theo he so dang dung, duyet: 1 la lenh da co nguoi thu hai duyet (khong tinh vao muc rieng, van tinh vao tong he thong)
  const NGUONG = 'POST /api/admin/pt/nguong', MAC_DINH = { heSo: LIM.diemChip ?? 10, tong: LIM.tongHe ?? Math.max(5e7, LIM.canDuyet * 5) }; // mac dinh: 5 lan muc cua mot nguoi
  const nguong = () => { const r = q('SELECT he_so heSo, tong FROM pt_nguong WHERE id = 1').get(); return r ? { ...r } : MAC_DINH; }, dauNguong = n => `${n.heSo}:${n.tong}`, giaQuy = ds => giaPhan(ds, nguong().heSo);
  function moNguong() {
    const cot = (b, k) => !!q('SELECT 1 FROM pragma_table_info(?) WHERE name = ?').get(b, k), dau = Date.now() - 864e5, cu = !cot('pt_tu', 'quy');
    db.exec('CREATE TABLE IF NOT EXISTS pt_nguong(id INTEGER PRIMARY KEY CHECK(id = 1), he_so INTEGER NOT NULL, tong INTEGER NOT NULL)');
    if (!cot('pt_duyet', 'phan')) db.exec('ALTER TABLE pt_duyet ADD COLUMN phan TEXT');
    if (cu) db.exec('ALTER TABLE pt_tu ADD COLUMN phan TEXT; ALTER TABLE pt_tu ADD COLUMN quy REAL; ALTER TABLE pt_tu ADD COLUMN duyet INTEGER NOT NULL DEFAULT 0');
    // Dong ghi tu ban cu khong noi la chip hay diem: tra lai so lenh. Khong tra duoc (su kien, ma, muc phat) thi coi la diem, hoi du trong toi da 24 gio con hon bo sot
    const lenh = (ai, tu, den) => q('SELECT nd FROM lenh WHERE ai = ? AND at BETWEEN ? AND ?').all(ai, tu, den).map(x => JSON.parse(x.nd)).map(([v, d]) => v === 'chinh' && d[2] === 'diem' && d[1] !== 'tru' ? [d[0], d[3]] : v === 'chuyen' && d[2] === 'diem' ? [d[1], d[3]] : v === 'adjust' && d[1] === 'point' && d[2] > 0 ? [d[0], d[2]] : null).filter(Boolean);
    for (const x of q('SELECT id, luc, ai, nhan, so FROM pt_tu WHERE phan IS NULL AND luc > ?').all(dau)) {
      const d = !x.so || /^(r:|may$|mon$|the$)/.test(x.nhan ?? '') ? 0 : x.nhan === null ? Math.min(x.so, lenh(x.ai, x.luc - 2 * 864e5, x.luc).reduce((s, y) => s + y[1], 0)) : x.nhan.startsWith('p:') ? lenh(x.ai, x.luc - 5000, x.luc + 5000).some(y => `p:${y[0]}` === x.nhan) ? x.so : 0 : x.so;
      q('UPDATE pt_tu SET phan = ? WHERE id = ?').run(JSON.stringify([[x.so - d], [0, d]]), x.id);
    }
    // Lenh da duyet truoc ban nay chi nam o pt_duyet: chep vao de tong he thong khong thieu
    if (cu) for (const x of q("SELECT luc2, ai, duong, body, n FROM pt_duyet WHERE tt = 'duyet' AND luc2 > ? AND n > 0").all(dau)) {
      const b = JSON.parse(x.body), d = x.duong.replace('/api/admin/', ''), diem = /^POST (promo|phat|km\/)/.test(d) || laDiem(d, b);
      q('INSERT INTO pt_tu(luc, ai, nhan, so, dong, phan, duyet) VALUES(?, ?, ?, 0, 0, ?, 1)').run(x.luc2, x.ai, d === 'POST nr/rut' ? 'r:0' : null, JSON.stringify([diem ? [0, x.n] : [x.n]]));
    }
    tinhLai();
  }
  // Doi he so (hay mac dinh doi o ban moi): moi lenh trong 24 gio qua tinh lai theo he so dang dung
  function tinhLai() { const h = nguong().heSo; for (const x of q('SELECT id, phan FROM pt_tu WHERE phan IS NOT NULL AND luc > ?').all(Date.now() - 864e5)) q('UPDATE pt_tu SET quy = ? WHERE id = ?').run(giaPhan(JSON.parse(x.phan), h), x.id); }
  const quy24 = (dk, ...v) => q(`SELECT TOTAL(COALESCE(quy, so)) n FROM pt_tu WHERE luc > ? AND ${dk}`).get(Date.now() - 864e5, ...v).n;
  // Ca he thong: moi quan tri, moi nguoi nhan, ca lenh da duyet, cong chip tu vao vi. May tu phat (su kien, diem danh, ma) da tinh bang suc chua luc quan tri dat nen luc nguoi choi nhan khong dem nua.
  // Nap roi rut la cung mot so chip: chi lay ben lon hon, nhu muc rieng cua nguoi nhan
  function heThong(them = 0) { const cong = quy24("(nhan IS NULL OR nhan NOT LIKE 'r:%')"), rut = quy24("nhan LIKE 'r:%'"), tu = tuVaoHe(); return { cong, rut, tu, tong: cong + Math.max(rut, tu + them) }; }
  const tong24 = (cot, dk, v) => q(`SELECT COALESCE(SUM(${cot}), 0) n FROM pt_tu WHERE ${dk} = ? AND luc > ?`).get(v, Date.now() - 864e5).n;

  // DEV: chip tu vao vi khong ai bam (mua giao ngay, nap tu cong) trong 24 gio, cuahang.js dang ky. 'p:' la cong them, 'r:' la duyet rut
  let tuVao = () => 0, tuVaoHe = () => 0, mucNap; // tuVaoHe: cua moi nguoi. mucNap: nguong rieng cua duong nap, rut, the (cuahang.js), de trang Bao ve ghi dung
  const daCong = pid => duyet ? quy24('duyet = 0 AND nhan = ?', `p:${pid}`) : 0;
  const chamHe = chip => duyet && heThong(chip).tong >= nguong().tong; // them chip tu vao vi thi ca he thong cham nguong: don mua, nap vao hang nhan vien xem tay

  // ---- Canh bao: moi loai, moi doi tuong, moi ngay mot dong ----
  function bao(ma, nang, nd) {
    const k = `${day()}|${ma}`, cu = q('SELECT 1 FROM canh_bao WHERE khoa = ?').get(k);
    q('INSERT INTO canh_bao(khoa, luc, nang, nd) VALUES(?, ?, ?, ?) ON CONFLICT(khoa) DO UPDATE SET n = n + 1, luc = excluded.luc, nd = excluded.nd' + (/^(chinh_lon|tat_2lop|hai_sai|doi_nguong|lech_so|do_qt)/.test(ma) ? ', xem = NULL' : '')).run(k, Date.now(), +nang, nd.slice(0, 300));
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
  const ganCo = a => { a.co = (duong, body) => coQuyen(a.vai, duong, body); return a; }; // cho phan them cua DEV hoi quyen: c.admin.co('POST nr/cong')
  function truoc(c, duong) {
    ganCo(c.admin); if (!coQuyen(c.admin.vai, duong, c.body ?? {})) bad(`Vai trò ${PQ.tenVai(q, c.admin.vai) ?? 'này'} không có quyền làm việc này.`, 403);
    if (thieu2(c.admin) && !KHI_CHUA_2LOP.has(duong.replace('/api/admin/', ''))) bad('Cần bật xác thực hai lớp trước: vào mục Bảo vệ.', 403, { cai2: true });
  }
  const DEM = { // so chip, diem mot lenh vua dong toi
    'POST /api/admin/player/adjust': c => Math.abs(c.body.amount), 'POST /api/admin/qt/chinh': (c, r) => Math.abs(r.sau - r.truoc), 'POST /api/admin/qt/chuyen': c => c.body.so,
    'POST /api/admin/qt/lech': (c, r) => Math.abs(r.chip) + Math.abs(r.diem), 'POST /api/admin/qt/may/cap': (c, r) => c.body.chip * r.n, 'POST /api/admin/qt/may/tao': (c, r) => c.body.chip * r.n,
    'POST /api/admin/qt/mon': (c, r) => r.them, 'POST /api/admin/promo': (c, r) => r.them, 'POST /api/admin/phat': (c, r) => r.them, // chip mon doi thuong, chip va diem su kien duoc phep phat them (doi muc phat cung lam su kien phat them)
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
  // Lenh nay cong diem hay chip. Duong khac thi ket qua tu noi: laDiem, hoac phan khi co ca hai
  const laDiem = (d, b) => d === 'POST player/adjust' ? b.field === 'point' : (d === 'POST qt/chinh' || d === 'POST qt/chuyen') && b.dv === 'diem';
  const tachPhan = (c, duong, r, n) => Array.isArray(r?.phan) ? r.phan : [r?.laDiem === true || laDiem(duong.replace('/api/admin/', ''), c.body) ? [0, n] : [n]];
  const phanTong = r => r?.phanTong ?? (r?.tong == null ? null : [[r.tong]]);
  function moTa(c, duong, n, viec, don, ct) { // ct: cau ta su kien hay muc phat, dung tu ban may chu da lam sach chu khong tu body
    const b = c.body, lydo = `Lý do: ${typeof b.reason === 'string' ? b.reason : 'không ghi'}`;
    if (viec) return `${viec}${duong === NGUONG ? '' : `: ${vi(n)} chip`}. ${don}. ${lydo}`.slice(0, 800); // viec: cau do chinh duong do ghi, da co ten
    const d = duong.split('/').pop(), nhan = nhanCua(c, duong), ten = id => q('SELECT name FROM players WHERE id = ?').get(id)?.name ?? `#${id}`;
    const diem = laDiem(duong.replace('/api/admin/', ''), b);
    return `${TEN_LENH[d]}: ${!n && d === 'phat' ? 'không tính được tổng' : `${vi(n)} ${d === 'promo' || d === 'phat' ? 'chip hay điểm' : diem ? 'điểm' : 'chip'}`}${d === 'chuyen' ? ` từ ${ten(b.tu)}` : ''}${nhan.startsWith('p:') ? ` cho ${ten(+nhan.slice(2))}` : ''}${d === 'cho' ? `, đơn #${b.don}` : ''}${
      d === 'mon' ? `, ${b.mon.id != null ? `sửa món #${b.mon.id}` : 'món mới'} "${b.mon.ten.trim()}": ${vi(b.mon.gia)} điểm đổi ${vi(+b.mon.giatri)} chip${b.mon.tran != null ? `, tổng phát tối đa ${vi(b.mon.tran)}` : ''}` : ''}${ct ?? ''}. ${don}. ${lydo}`.slice(0, 800);
  }
  const moTaSk = (p, sua) => `, ${sua ? 'sửa sự kiện' : 'sự kiện mới'} "${p.title}": mỗi lượt tối đa ${phan(p).map(m => `${vi(m.amount)} ${{ chip: 'chip', point: 'điểm', spin: 'lượt quay' }[m.reward]}`).filter((x, i, l) => l.indexOf(x) === i).join(' hoặc ')}, ${vi(p.suat)} suất`;
  // lenh: { so, mota, nhan, tenNhan } do chinh duong do khai (phan them cua DEV); nhan cung kieu voi nhanCua
  const tinhCong = (duong, lenh) => Object.hasOwn(CONG, duong) ? CONG[duong] : lenh?.so;
  function canNguoiHai(c, duong, r, dong, lenh) {
    if (duong === NGUONG) { if (!r.noi || c.daDuyet) return; const e = new Err(409, ''); e.canDuyet = { duong, n: 0, viec: c.ptMoTa, don: c.ptDon }; throw e; } // noi nguong: luon can nguoi thu hai
    // n: so tho; v: quy ra chip theo he so diem. Lenh da duyet: ghi vao so cho tong he thong, khong vao muc rieng cua ai
    const tinh = tinhCong(duong, lenh), n = tinh ? Math.max(0, tinh(c, r)) : 0, ds = tinh ? tachPhan(c, duong, r, n) : [], v = giaQuy(ds), batBuoc = !!tinh && r?.khongTran === true, ai = c.admin.name, nhan = !n && !v && !batBuoc ? null : lenh ? lenh.nhan(c) : nhanCua(c, duong), da = !!c.daDuyet;
    if (n || v || dong) q('INSERT INTO pt_tu(luc, ai, nhan, so, dong, phan, quy, duyet) VALUES(?, ?, ?, ?, ?, ?, ?, ?)').run(Date.now(), ai, nhan, da ? 0 : n, dong, JSON.stringify(ds), v, +da);
    if (!nhan || da) return; // batBuoc: nguon khong co tran nen khong tinh duoc tong, lan nang nao cung can nguoi thu hai (phat-dev.js)
    const t = quy24('duyet = 0 AND ai = ?', ai), pid = /^[pr]:/.test(nhan) ? +nhan.slice(2) : null, cung = pid === null ? [nhan, nhan] : [`p:${pid}`, `r:${pid}`];
    // Rut lai chip vua tu nap thi khong dem hai lan: cong + rut (nhu cu) va cong + tu vao vi la hai tong rieng, lay tong lon hon
    const goc = pid === null ? quy24('duyet = 0 AND nhan = ?', nhan) : daCong(pid) + quy24('duyet = 0 AND nhan = ?', `r:${pid}`), tu = nhan.startsWith('p:') ? tuVao(pid) : 0, ca = tu ? daCong(pid) + tu : 0, t2 = Math.max(goc, ca), { heSo, tong } = nguong(), he = heThong().tong; const tranLenh = Math.min(LIM.canDuyet, lenh?.nguong ?? Infinity); // lenh co nguong rieng (ban DEV khai): chi duoc siet, khong vuot LIM.canDuyet
    if (!batBuoc && t < tranLenh && t2 < tranLenh && he < tong && !(n && lenh?.he && lenh.he() >= lenh.heNguong)) return; // lenh.he: duong nap (DEV) co muc ca he thong rieng
    const kia = q("SELECT DISTINCT ai FROM pt_tu WHERE nhan IN (?, ?) AND luc > ? AND ai <> ? AND duyet = 0 AND so > 0").all(...cung, Date.now() - 864e5, ai).map(x => x.ai);
    const e = new Err(409, ''); e.canDuyet = { duong, n, tong: r?.tong, phan: { them: ds, tong: phanTong(r) }, viec: lenh?.mota(c), ct: r?.promos ? moTaSk(suKienCua(c, r), !!c.body.promo.id) : r?.mota, don: `${v !== n ? `Tính là ${vi(v)} chip (1 điểm = ${vi(heSo)} chip). ` : ''}Chưa qua duyệt trong 24 giờ, kể cả lệnh này: người xin ${vi(t)}, ${{ mon: 'mọi món đổi thưởng', sk: 'mọi sự kiện, mã khuyến mãi', may: 'các máy' }[nhan] ?? lenh?.tenNhan ?? 'người nhận'} ${vi(t2)}${ca > goc ? ` (có ${vi(tu)} tự vào ví)` : ''}${kia.length ? ` (có phần của ${kia.slice(0, 3).join(', ')})` : ''}${he >= tong ? `. Cả hệ thống trong 24 giờ, kể cả lệnh đã duyệt: ${vi(he)}, ngưỡng ${vi(tong)}` : ''}` }; throw e; // ca giao dich cua lenh bi huy, server.js goi xinDuyet sau do
  }
  const suKienCua = (c, r) => { const p = c.body.promo.id ? r.promos.find(x => x.id === c.body.promo.id) : r.promos[0]; return qt.phat.apCao?.(p) ?? p; }; // su kien moi nam dau danh sach
  // Bao nhieu nguoi khac duyet duoc lenh nay
  const nguoiDuyet = (aid, duong) => q('SELECT id, vai FROM admins WHERE id <> ?').all(aid).filter(a => coQuyen(a.vai, 'POST pt/duyet') && coQuyen(a.vai, duong)).length;
  function xinDuyet(c, { duong, n, tong, phan: ds, viec, don, ct }) {
    // Sua mon: nho mon dang ra sao luc xin. Tu do toi luc duyet ma ai sua hay tat mon thi lenh cu khong duoc de len
    if (duong.endsWith('/qt/mon') && c.body.mon.id != null) c.body.mon.cu ??= qt.dauMon(c.body.mon.id);
    if (duong === 'POST /api/admin/promo' && c.body.promo.id) c.body.promo.cu ??= dauSk(JSON.parse(q('SELECT json FROM config').get().json).promos.find(p => p.id === c.body.promo.id));
    layDuong(duong).lenh?.xin?.(c); // ghi vao body ban dang co luc xin, de lenh cho cu khong de len thu vua bi nguoi khac sua
    const a = c.admin, body = JSON.stringify(c.body);
    let id = q("SELECT id FROM pt_duyet WHERE aid = ? AND duong = ? AND body = ? AND tt = 'cho' AND luc > ?").get(a.id, duong, body, Date.now() - HAN_DUYET)?.id;
    if (!id) {
      if (q("SELECT COUNT(*) n FROM pt_duyet WHERE aid = ? AND tt = 'cho' AND luc > ?").get(a.id, Date.now() - HAN_DUYET).n >= 20) bad('Bạn đang có quá nhiều lệnh chờ duyệt.');
      const mota = moTa(c, duong, n, viec, don, ct);
      id = Number(q('INSERT INTO pt_duyet(luc, aid, ai, duong, body, mota, n, tong, phan) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)').run(Date.now(), a.id, a.name, duong, body, mota, n, tong ?? null, ds ? JSON.stringify(ds) : null).lastInsertRowid);
      audit(a.name, 'Xin duyệt lệnh lớn', `#${id}. ${mota}`); bao(`cho_duyet:${id}`, false, `${a.name} ${a.vai === 'chu' ? 'chờ duyệt' : 'chờ người thứ hai duyệt'} lệnh #${id}. ${mota}`);
    }
    return { id, coNguoi: nguoiDuyet(a.id, duong) > 0, tuDuyet: a.vai === 'chu' };
  }
  function xuLy(c) {
    const { id, ok } = c.body, x = Number.isSafeInteger(id) && typeof ok === 'boolean' && q("SELECT * FROM pt_duyet WHERE id = ? AND tt = 'cho' AND luc > ?").get(id, Date.now() - HAN_DUYET);
    if (!x) bad('Lệnh này không còn chờ duyệt.');
    // Chu duoc tu duyet lenh cua minh (chu du an chot: mot minh van thu duoc); vai khac phai co nguoi khac
    const tu = x.aid === c.admin.id; if (ok && tu && c.admin.vai !== 'chu') bad('Phải là người khác duyệt, không tự duyệt lệnh của mình.', 403);
    const body = JSON.parse(x.body); if (!coQuyen(c.admin.vai, x.duong, body)) bad('Bạn không có quyền làm lệnh này nên không duyệt được.', 403);
    if (ok) {
      const a = q('SELECT id, name, vai FROM admins WHERE id = ?').get(x.aid);
      if (!a || !coQuyen(a.vai, x.duong, body) || thieu2(a)) bad('Người xin không còn quyền làm lệnh này.', 403);
      if (x.n === null) bad('Lệnh này xin từ bản cũ, chưa ghi số chip hay điểm đã xin nên không duyệt được. Hãy từ chối và nhờ người xin gửi lại.', 409);
      const goc = { ...c, admin: ganCo(a), body, daDuyet: true }; // chay dung lenh da luu, ten nguoi xin, han muc cua nguoi xin
      const d = layDuong(x.duong), r = d.fn(goc), tinh = tinhCong(x.duong, d.lenh);
      if (r?.trung) bad('Lệnh này đã được áp dụng trước đó rồi, không áp dụng lại. Hãy từ chối lệnh chờ này.', 409);
      // "Dat dung so" hay "cap cho may het chip" tinh theo luc chay: nguoi duyet chi dong y voi so da ghi
      // Su kien giam thuong, tang suat: co nguoi nhan sau luc xin thi phan THEM tang nhung tong con co the phat lai giam, nen tong khong qua so da xin thi van duyet
      // So ca so tho lan so quy ra chip: muc diem tang ma muc chip khong doi thi so tho khong thay
      const vuot = (moi, xin, tongMoi, tongXin) => moi > xin && !(tongXin !== null && tongMoi <= tongXin), xin = x.phan && JSON.parse(x.phan), n = tinh?.(goc, r);
      if (!tinh || vuot(n, x.n, r.tong, x.tong) || xin && vuot(giaQuy(tachPhan(goc, x.duong, r, Math.max(0, n))), giaQuy(xin.them), giaQuy(phanTong(r)), xin.tong && giaQuy(xin.tong))) bad('Số dư đã đổi từ lúc xin nên lệnh này sẽ cộng nhiều hơn số đã ghi. Hãy từ chối và nhờ người xin gửi lại.', 409);
      sau(goc, x.duong, r, d); if (!tu) soiNguoiDuyet(c.admin, x);
    }
    q('UPDATE pt_duyet SET tt = ?, ai2 = ?, luc2 = ? WHERE id = ?').run(ok ? 'duyet' : 'huy', c.admin.name, Date.now(), x.id);
    audit(c.admin.name, ok ? 'Duyệt lệnh lớn' : 'Từ chối lệnh lớn', `#${x.id} của ${x.ai}${ok && tu ? ' (Chủ tự duyệt lệnh của mình)' : ''}. ${x.mota}`);
    return {};
  }
  // Nguoi xin tu rut lenh cua minh, khong can quyen gi khac: cho het thi lenh sai khong chiem cho trong 20 lenh cho
  function rutLai(c) {
    const { id } = c.body, x = Number.isSafeInteger(id) && q("SELECT * FROM pt_duyet WHERE id = ? AND tt = 'cho' AND luc > ?").get(id, Date.now() - HAN_DUYET);
    if (!x) bad('Lệnh này không còn chờ duyệt.'); if (x.aid !== c.admin.id) bad('Chỉ rút lại được lệnh của chính mình.', 403);
    q("UPDATE pt_duyet SET tt = 'huy', ai2 = ?, luc2 = ? WHERE id = ?").run(c.admin.name, Date.now(), x.id); audit(c.admin.name, 'Rút lại lệnh lớn', `#${x.id}. ${x.mota}`); return {};
  }
  // Tai khoan duyet vua tao, vua dat lai mat khau hay doi vai trong 24 gio: co the la tai khoan thu hai cua chinh nguoi xin. Khong chan duoc, chi bao
  function soiNguoiDuyet(a, x) {
    if (q("SELECT 1 FROM audit WHERE at > ? AND (action IN ('Tạo quản trị', 'Đặt lại mật khẩu quản trị') AND detail = ? OR action = 'Đổi vai trò quản trị' AND substr(detail, 1, ?) = ?)").get(Date.now() - 864e5, a.name, a.name.length + 1, `${a.name}:`))
      bao(`duyet_moi:${x.id}`, true, `${a.name} duyệt lệnh #${x.id} của ${x.ai}, nhưng tài khoản ${a.name} vừa được tạo, đặt lại mật khẩu hoặc đổi vai trò trong 24 giờ qua. Kiểm tra có phải cùng một người không.`);
    else if (pq.vuaSua(a.vai)) bao(`duyet_moi:${x.id}`, true, `${a.name} duyệt lệnh #${x.id} của ${x.ai}, nhưng quyền của vai trò ${tenVai(a.vai)} vừa bị sửa trong 24 giờ qua. Kiểm tra có phải cùng một người không.`);
  }
  const dsCho = a => q("SELECT id, luc, aid, ai, duong, mota FROM pt_duyet WHERE tt = 'cho' AND luc > ? ORDER BY id DESC LIMIT 100").all(Date.now() - HAN_DUYET)
    .filter(x => x.aid === a.id || coQuyen(a.vai, 'POST pt/duyet') && coQuyen(a.vai, x.duong)).map(({ aid, duong, ...x }) => ({ ...x, cuaToi: aid === a.id }));

  if (duyet) tx(moNguong); // sau khi moi ham no goi da co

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
  const pq = B.gan({ q, audit, admin, reason, bad, bao }), coVai = vai => typeof vai === 'string' && Object.hasOwn(PQ.cacVai(q), vai);
  // Doi vai: ghi nhat ky va canh bao rieng tung lan (khoa kem so dong nhat ky) de lan sau khong nam lan vao dong da xem
  function doiVai(c, a, vai, lydo) {
    if (a.vai === 'chu' && vai !== 'chu' && q("SELECT COUNT(*) n FROM admins WHERE vai = 'chu'").get().n < 2) bad('Phải còn ít nhất một Chủ.');
    const doi = `${a.name}: ${tenVai(a.vai)} → ${tenVai(vai)}`;
    q('UPDATE admins SET vai = ? WHERE id = ?').run(vai, a.id); audit(c.admin.name, 'Đổi vai trò quản trị', `${doi}. Lý do: ${lydo}`);
    bao(`doi_vai:${a.id}:${q('SELECT MAX(id) id FROM audit').get().id}`, vai === 'chu', `${c.admin.name} vừa đổi vai trò của ${doi}.`); return {};
  }
  // Viec de ra Chu hay quan tri moi: hoi lai mat khau (va ma hai lop) de phien bo quen khong lam duoc. Tra ve ham kiem lai trong giao dich
  async function hoiChu(c) {
    const chu = await dungMk(c, 'admins', c.admin.id, c.body.cua, `mka:${c.admin.id}`); kiem2(chu, c.body.ma);
    // Trong luc bam, Chu co the vua doi mat khau, bi doi vai hay bi dang xuat: dung phien dang goi phai con song
    return { chu, conChu() { const n = adminOf(c); if (n?.id !== chu.id || n.vai !== 'chu' || Buffer.compare(q('SELECT hash FROM admins WHERE id = ?').get(chu.id).hash, chu.hash)) bad('Tài khoản vừa thay đổi, thử lại.', 409); } };
  }
  async function doiChu(c, a, vai, lydo) { const { conChu } = await hoiChu(c); return tx(() => { conChu(); const n = layAdmin(a.name); if (n.id !== a.id || n.vai !== a.vai) bad('Tài khoản vừa thay đổi, thử lại.', 409); return doiVai(c, n, vai, lydo); }); } // nang len Chu, hay ha mot Chu

  // Nhat ky, canh bao cho nguoi khong phai Chu: bo dong noi ve muc chi Chu, va lenh cho duyet cua viec nguoi do khong lam duoc
  const lenhCua = (vai, id) => { const x = duyet && q('SELECT duong FROM pt_duyet WHERE id = ?').get(id); return !!x && coQuyen(vai, x.duong); };
  const thayNk = (vai, x) => vai === 'chu' || !B.nhatKyChu.includes(x.action) && (!/ lệnh lớn$/.test(x.action) || lenhCua(vai, Number(/^#(\d+)/.exec(x.detail)?.[1] ?? 0)));
  const thayCb = (vai, khoa) => { const [, loai, id] = khoa.split(/[|:]/); return vai === 'chu' || !['doi_quyen', 'doi_nguong', 'doi_vai', 'tao_qt', 'dt_cu', 'km_cu', 'may_nghi', 'may_nghi_ban'].includes(loai) && (!['cho_duyet', 'duyet_moi'].includes(loai) || lenhCua(vai, Number(id))) && (!['km_nghi', 'km_vp', 'km_khoa', 'km_mang'].includes(loai) || coQuyen(vai, 'GET nr/km')); };
  // Dong cu con ghi nguyen ma qua (nhat ky khong sua duoc) nen che luc tra ra
  const cheMa = s => s.replace(/"code":"[^"]+"/g, '"code":"(đã che)"').replace(/\bcode: "[^"]*" → "[^"]*"/g, 'code: (đã che)');
  function docNk(vai, truoc, n) {
    const ra = []; let id = truoc;
    while (ra.length < n) { const l = q('SELECT * FROM audit WHERE id < ? ORDER BY id DESC LIMIT 200').all(id); if (!l.length) break; id = l.at(-1).id; for (const x of l) if (ra.length < n && thayNk(vai, x)) ra.push({ ...x, detail: cheMa(x.detail) }); }
    return ra;
  }
  const chuaXem = vai => q('SELECT khoa, nang FROM canh_bao WHERE xem IS NULL').all().filter(x => thayCb(vai, x.khoa)); // den o trang tong quan

  const routes = {
    ...pq.routes,
    // Doi mat khau: moi may khac bi dang xuat. Cong khai vi phai bam mat khau ngoai giao dich; tu kiem phien o cuaToi
    'POST /api/matkhau': pub(4096, async c => doiMk(c, 'p', 'players', cuaToi(c), 8)),
    'POST /api/xoataikhoan': pub(4096, async c => { const p = await dungMk(c, 'players', cuaToi(c).id, c.body.pass, `mkp:${c.body.uid}`); tx(() => xoaTk(getPlayer(p.id))); endSession(c, 'p'); return {}; }),
    'POST /api/thoathet': pub(1024, c => { const p = cuaToi(c); q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?").run(p.id); startSession(c, 'p', p.id); return {}; }),

    'GET /api/admin/pt': admin(c => {
      const chu = c.admin.vai === 'chu' && !thieu2(c.admin), rong = coQuyen(c.admin.vai, 'POST pt/xem') && !thieu2(c.admin);
      return { toi: { ten: c.admin.name, vai: c.admin.vai, tenVai: tenVai(c.admin.vai), hai: co2(c.admin.id) }, ep: can2Lop, vai: chu ? PQ.cacVai(q) : VAI, hanMuc: LIM.hanMuc, hanMucThem: B.hanMucThem,
        nguoi: chu ? q("SELECT a.name ten, a.vai, (SELECT COUNT(*) FROM admin_2lop h WHERE h.aid = a.id) hai, (SELECT COUNT(*) FROM sessions s WHERE s.kind = 'a' AND s.uid = a.id AND s.expires > ?) phien FROM admins a ORDER BY a.id").all(Date.now()) : null,
        canhBao: rong ? q('SELECT id, khoa, luc, nang, nd, n, xem FROM canh_bao ORDER BY xem IS NOT NULL, luc DESC, id DESC LIMIT 500').all().filter(x => thayCb(c.admin.vai, x.khoa)).slice(0, 100).map(({ khoa, ...x }) => x) : null, nhatKy: chu ? store.kiemNhatKy() : null, ...(duyet && !thieu2(c.admin) && { cho: dsCho(c.admin), nguong: LIM.canDuyet, nguongNap: mucNap, ...(coQuyen(c.admin.vai, 'POST pt/duyet') && { nguongHe: xemNguong(c.admin) }), motMinh: c.admin.vai !== 'chu' && coQuyen(c.admin.vai, 'POST pt/duyet') && !nguoiDuyet(c.admin.id, 'POST pt/duyet') }) };
    }),
    'POST /api/admin/pt/xem': admin(c => { if (!Number.isSafeInteger(c.body.id)) bad('Dữ liệu không hợp lệ'); const x = q('SELECT khoa FROM canh_bao WHERE id = ?').get(c.body.id); if (x && !thayCb(c.admin.vai, x.khoa)) return {}; q('UPDATE canh_bao SET xem = ? WHERE id = ? AND xem IS NULL').run(c.admin.name, c.body.id); return {}; }),
    'POST /api/admin/pt/vai': admin(c => {
      const a = layAdmin(c.body.ten), { vai } = c.body, r = reason(c); if (!coVai(vai)) bad('Không có vai trò này.');
      return (vai === 'chu') !== (a.vai === 'chu') ? doiChu(c, a, vai, r) : doiVai(c, a, vai, r);
    }),
    // Tao tai khoan quan tri moi: nam trong CHI_CHU cua phanquyen.js nen chi Chu goi duoc. Hoi lai mat khau cua Chu de phien bo quen khong de ra duoc tai khoan.
    // Ten da co thi tu choi: trang nay khong dat lai mat khau cua ai
    'POST /api/admin/pt/tao': admin(async c => {
      const { vai } = c.body; if (!coVai(vai)) bad('Không có vai trò này.');
      const ten = cleanName(c.body.ten), key = ten.toLowerCase(), pass = cleanPass(c.body.pass, 10); if (matKhauYeu(pass, ten)) bad('Mật khẩu này quá dễ đoán. Chọn câu dài hơn.');
      const { chu, conChu } = await hoiChu(c); // Chu da bat hai lop thi phai co ma: khong co dien thoai thi khong de ra duoc tai khoan
      const salt = crypto.randomBytes(16), hash = await hashPass(pass, salt, xepBam(c, 'a'));
      tx(() => {
        conChu();
        if (!coVai(vai)) bad('Vai trò này vừa bị xóa.', 409);
        if (q('SELECT 1 FROM admins WHERE key = ?').get(key)) bad('Tên quản trị này đã có.', 409);
        q('INSERT INTO admins(name, key, salt, hash, vai) VALUES(?, ?, ?, ?, ?)').run(ten, key, salt, hash, vai);
        audit(chu.name, 'Tạo quản trị', ten); // chi tiet dung bang ten: soiNguoiDuyet do theo do
        bao(`tao_qt:${key}`, true, `${chu.name} vừa tạo tài khoản quản trị ${ten}, vai trò ${tenVai(vai)}.`);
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
  // Dang dung bao nhieu trong 24 gio, chia theo nguon. chua, daDuyet: quy ra chip
  function xemNguong(a) {
    const n = nguong(), TEN = { p: 'Cộng cho tài khoản (cộng, chuyển, giao đơn, cộng nạp)', sk: 'Sự kiện, mã khuyến mãi, mức phát, đầu tư, hoa hồng', may: 'Tài khoản máy', mon: 'Món đổi thưởng', the: 'Tạo thẻ cào', r: 'Duyệt rút' };
    const nguon = q("SELECT CASE WHEN nhan LIKE 'p:%' THEN 'p' WHEN nhan LIKE 'r:%' THEN 'r' ELSE nhan END k, TOTAL(CASE duyet WHEN 0 THEN COALESCE(quy, so) END) chua, TOTAL(CASE duyet WHEN 1 THEN quy END) daDuyet FROM pt_tu WHERE luc > ? GROUP BY k").all(Date.now() - 864e5).filter(x => x.chua || x.daDuyet).map(({ k, ...x }) => ({ ten: TEN[k] ?? 'Khác, ghi từ bản cũ', ...x }));
    return { ...n, cu: dauNguong(n), macDinh: MAC_DINH, dung: heThong(), nguon, toi: quy24('duyet = 0 AND ai = ?', a.name), sua: coQuyen(a.vai, NGUONG), nguoiKhac: nguoiDuyet(a.id, NGUONG) > 0 };
  }
  if (duyet) {
    routes['POST /api/admin/pt/duyet'] = admin(xuLy); routes['POST /api/admin/pt/rutlai'] = admin(rutLai);
    // Chi Chu. Siet (he so lon hon, nguong thap hon) thi ap ngay; noi mot trong hai so thi ca lenh cho nguoi thu hai. cu: hai so nguoi gui dang thay, de lenh cho cu khong de len so vua doi
    routes[NGUONG] = { ...admin(c => {
      const { heSo, tong, cu } = c.body, lydo = reason(c), nay = nguong(), so = (v, max, t) => { if (!Number.isSafeInteger(v) || v < 1 || v > max) bad(`${t} là số nguyên từ 1 đến ${vi(max)}.`); };
      so(heSo, 1000, 'Hệ số điểm'); so(tong, 1e12, 'Ngưỡng tổng hệ thống');
      if (cu !== dauNguong(nay)) bad('Hai số này vừa được đổi, hoặc trang đang mở là bản cũ. Tải lại trang rồi làm lại.', 409);
      if (heSo === nay.heSo && tong === nay.tong) bad('Hai số mới giống hai số đang dùng.');
      const truoc = heThong().tong, noi = heSo < nay.heSo || tong > nay.tong; q('INSERT INTO pt_nguong VALUES(1, ?, ?) ON CONFLICT(id) DO UPDATE SET he_so = excluded.he_so, tong = excluded.tong').run(heSo, tong); tinhLai();
      c.ptMoTa = `Đổi ngưỡng duyệt lệnh lớn: 1 điểm tính ${vi(nay.heSo)} → ${vi(heSo)} chip, ngưỡng cả hệ thống trong 24 giờ ${vi(nay.tong)} → ${vi(tong)} chip`; c.ptDon = `Đã dùng trong 24 giờ qua: ${vi(truoc)} → ${vi(heThong().tong)} chip`;
      audit(c.admin.name, 'Đổi ngưỡng duyệt', `${c.ptMoTa} (${noi ? 'nới' : 'siết'}). ${c.ptDon}. Lý do: ${lydo}`); bao(`doi_nguong:${noi ? 'noi' : 'siet'}`, noi, `${c.admin.name}: ${c.ptMoTa}.`);
      return { noi };
    }), lenh: { so: () => 0 } };
  }
  Object.assign(qt.phat, duyet && { heSoDiem: () => nguong().heSo }); // khuyenmai.js: xet bo ma cu luc mo may
  return { routes, xinDuyet, daCong, khiTuVao: (fn, he, muc) => { tuVao = fn; if (he) tuVaoHe = he; mucNap = muc; return chamHe; }, bao, quet, nguoiSai, nguoiMoi, kiem2, sauDangNhap, saiQuanTri, truoc, sau, thieu2, docNk, chuaXem, duocLam: coQuyen, choTrang: vai => ({ vai, tenVai: tenVai(vai), quyen: B.quyenCua(q, vai), ...(duyet && { lienKet: B.lienKet(q, vai) }) }), dong: () => clearInterval(hen) };
}
module.exports = { cungMay, maTaiCho, gan, phatThem, phanThem, giaPhan, dauSk, noiNhatKy, layKhoa, TEP_KHOA, VAI, XEM_HO_SO, duocLam, quyenCua, maTotp, khopTotp, b32, buocNay, mang, matKhauYeu, tenGia, devBiMo, tuMayNay };
