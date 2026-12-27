// Nap, rut GIA LAP va hang VIP. CHI ban DEV (vanhanh.js goi). Khong co dong tien nao: giao dich chi sinh ra tu trang app ngan hang gia lap
// (nganhang.html, POST /api/nr/chuyen) va tu the cao gia do Chu tao. Khong goi mang, khong co cho cam nguon giao dich khac. So tien la "USD gia lap", luu bang xu.
// Hang rao so gia: moi so tai khoan va ma the phai co tien to GIA-; nguoi choi khong go so tai khoan nao, may chu tu sinh.
// Chip chi doi o hai cho: congChip (nap da duyet, nhan lai chip rut) va lenh rut (giu chip). Ket qua cuoi cua moi giao dich hay lenh rut
// la MOT dong trong nr_xl, nr_rut_xl (khoa chinh), ghi cung giao dich SQLite voi vi: cong, duyet, tu choi, huy loai tru nhau.
const crypto = require('node:crypto'), { TRAN, CHAN, daXoa: tenXoa } = require('./cuahang.js'), { nhanVien } = require('./hotro.js'), { NGUON } = require('./quantri.js'), { dangKhoa } = require('./dev/gioihan.js'), DK = require('./dkcuoc.js'), KN = require('./khuyennap.js'), { nhoMayXoa } = require('./xacminhkm.js');
const dauTk = t => bamCau([t.ten, t.so, !!t.bat]);
const bamCau = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 24); // dau cua cau hinh trang dang hien: luu tu trang cu thi bao, khong de len
Object.assign(NGUON, { napgia: 'Nạp giả lập', rutgia: 'Rút giả lập' }); // ten trong bao cao; dat o day de tep cua LIVE khong nhac toi
const BAN = { 'longho-vip': 'longho' }, TEN_BAN = { 'longho-vip': 'Rồng Hổ bàn VIP' }; // ban rieng: dung luat, dung muc tra cua ban chung (live.js)
const HANG = [{ ma: 'dong', ten: 'Đồng' }, { ma: 'bac', ten: 'Bạc' }, { ma: 'vang', ten: 'Vàng' }, { ma: 'kimcuong', ten: 'Kim cương' }];
const TU = { uuTien: 1, ban: 2, nv: 3 }; // quyen loi co tu hang thu may: ho tro uu tien tu Bac, ban rieng tu Vang, nhan vien phu trach tu Kim cuong. Huy hieu va khung: moi hang
const CAU = { tuDong: true, tiGia: 10000, tiGiaRut: 12500, toiThieu: 100, toiDa: 2000, muc: [100, 200, 500, 1000, 2000], rutMin: 10000, rutNgay: 500000, vip: { dong: 1000, bac: 5000, vang: 15000, kimcuong: 40000 } }; // tiGia: chip nhan khi nap 1 USD gia lap. tiGiaRut: chip phai tra de rut 1 USD, khong duoi tiGia va goi cua hang loi nhat (240.000 chip = 19,99 USD)
const TI_GIA_MAX = 499999; // 20 USD (tran ngay) o muc nay la 9.999.980 chip, duoi nguong nguoi thu hai mac dinh 10 trieu (server.js, LIM.canDuyet)
const TK_GOC = ['Ngân hàng Sao Biển (giả lập)', 'GIA-000001'], NHAN = ['Ngân hàng Sao Biển (giả lập)', 'Ngân hàng Trăng Vịnh (giả lập)', 'Ví Đom Đóm (giả lập)'];
const TT = { cho: 'Chờ cộng chip', xem: 'Cần xem tay', cong: 'Đã cộng chip', tuchoi: 'Từ chối' };
const TTR = { cho: 'Chờ duyệt, đang giữ chip', duyet: 'Đã duyệt (giả lập)', tuchoi: 'Từ chối, đã trả chip', huy: 'Đã hủy, đã trả chip' };
const VI = {
  thieu: 'Thiếu nội dung chuyển khoản.', ten: 'Không có tài khoản nào khớp nội dung.', nhieu: 'Nội dung khớp nhiều tài khoản.', tkTat: 'Tài khoản nhận đang tắt.', muc: 'Số tiền ngoài mức cho phép một lần.',
  khoa: 'Tài khoản người chơi đang bị khóa.', xoa: 'Tài khoản này đã bị xóa.', ...CHAN, vi: 'Ví đã quá lớn.', lon: 'Số chip nạp trong ngày đã lớn, cần người xem tay.',
};
// Ten ngan hang, vi, nha mang, thuong hieu the co that: khong cho dat, ke ca khi co chu "gia lap"
const THAT_DAI = 'vietcombank vietinbank bidv agribank techcombank mbbank vpbank tpbank sacombank hdbank eximbank seabank lpbank lienviet namabank bacabank pvcombank abbank kienlong vietabank baoviet saigonbank ncbbank oceanbank gpbank coopbank dongabank vrbank shinhan hsbc citibank standardchartered publicbank woori hongleong timo momo zalopay vnpay shopeepay viettel vinaphone mobifone vietnamobile gmobile wintel paypal stripe mastercard americanexpress revolut transferwise payoneer westernunion maduro digicel scotiabank banconacional wellsfargo jpmorgan barclays santander deutschebank bankofamerica'.split(' ');
const THAT_NGAN = new Set('vcb ctg tcb mb acb vib shb msb ocb scb ncb vtb uob mcb rbc orco banco visa napas swift chase wise cake flow kbc'.split(' '));

// Bo dau, hoa thuong; ten tai khoan khong bao gio co khoang trang nen moi khoang trang trong noi dung la thua
const boDau = s => String(s).normalize('NFKD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase();
const chuan = s => boDau(s).replace(/[\s\u200b-\u200d\u2060\ufeff]+/g, '');
const tenThat = s => { const t = boDau(s), lien = t.replace(/[^a-z0-9]/g, ''); return THAT_DAI.some(x => lien.includes(x)) || t.split(/[^a-z0-9]+/).some(x => THAT_NGAN.has(x)); };
// Day tu 8 chu so (ke ca chen dau cach, cham, gach) trong noi dung: giong so tai khoan, so dien thoai, so the that
const coDaySo = s => /\p{Nd}(?:[\s.,_/()-]*\p{Nd}){7}/u.test(s.replace(/\p{Cf}/gu, ''));
// Chu tai khoan da xoa: khong con dong, hoac da an danh (phongthu.js, dev.js). Khong xet khoa: quan tri mo khoa nham thi noi dung van phai che
const daXoa = (id, ten) => id != null && tenXoa(ten), DA_AN = '(đã ẩn)';

// Goi duoc ca khi chua co bang (lenh dev.js go tay). dangCho: cau bao vi sao chua xoa duoc, null la xoa duoc
const coBangNr = q => !!q("SELECT 1 FROM sqlite_master WHERE name = 'nr_rut_xl'").get();
const rutCho = (q, pid) => !!q('SELECT 1 FROM nr_rut r WHERE r.pid = ? AND NOT EXISTS (SELECT 1 FROM nr_rut_xl x WHERE x.rut = r.id)').get(pid);
const CHO_RUT = 'Tài khoản còn lệnh rút giả lập đang chờ. Hủy lệnh đó trong trang Nạp, rút và VIP rồi xóa.';
function dangCho(q, pid) {
  if (!coBangNr(q)) return null;
  if (rutCho(q, pid)) return CHO_RUT;
  const nap = q(`SELECT 1 FROM nr_gd g LEFT JOIN nr_gan y ON y.id = (SELECT MAX(id) FROM nr_gan WHERE gd = g.id)
    WHERE COALESCE(y.pid, g.pid, g.gui) = ? AND NOT EXISTS (SELECT 1 FROM nr_xl x WHERE x.gd = g.id)`).get(pid);
  return nap ? 'Tài khoản còn giao dịch nạp giả lập đang chờ. Cộng hoặc từ chối giao dịch đó rồi xóa.' : null;
}
const coLichSu = (q, pid) => coBangNr(q) && !!q('SELECT 1 FROM nr_gd WHERE gui = ?1 OR pid = ?1 UNION ALL SELECT 1 FROM nr_gan WHERE pid = ?1 UNION ALL SELECT 1 FROM nr_xl WHERE pid = ?1 UNION ALL SELECT 1 FROM nr_rut WHERE pid = ?1').get(pid);
// Ten tai khoan da xoa: chi giu bam cua ten da chuan hoa, khoa nam o tep rieng ngoai co so du lieu (phongthu.js), de che noi dung chua gan ma ai do da go ten nay
const bamTen = (khoa, chuanTen) => crypto.createHmac('sha256', khoa).update('nr_ten:' + chuanTen).digest('hex');
const BANG_AN = 'CREATE TABLE IF NOT EXISTS nr_an(bam TEXT PRIMARY KEY, luc INTEGER NOT NULL) WITHOUT ROWID';
function nhoTenXoa(store, ten, pid) { // goi truoc khi ten mat: nho ca dau may cua nguoi da nhan khuyen mai (xacminhkm.js)
  const { db, q, khoa } = store; if (!coBangNr(q)) return; nhoMayXoa(store, pid);
  db.exec(BANG_AN); q('INSERT INTO nr_an VALUES(?, ?) ON CONFLICT(bam) DO UPDATE SET luc = excluded.luc').run(bamTen(khoa, chuan(ten)), Date.now());
  // Khuyen mai con do: bo phan thuong chua tra va cac van dang cho, khong thi thuong roi vao vi da xoa. Sau nhoMayXoa vi no dem so lan nhan
  if (q("SELECT 1 FROM sqlite_master WHERE name = 'nr_km'").get()) { q("UPDATE nr_km SET tt = 'huy', xong = ? WHERE pid = ? AND tt = 'dang'").run(Date.now(), pid); for (const b of ['nr_km_dot', 'nr_km_cho']) q(`DELETE FROM ${b} WHERE pid = ?`).run(pid); }
}
const NGUOI_HUY = '(người chơi)'; // so chi ghi them: khong chep ten vao, tai khoan xoa roi thi ten khong xoa duoc nua
const NGAYCUA = t => new Date(t).toLocaleDateString('sv');

function gan({ store, Err, mine, putW, player, admin, getPlayer, reason, qt, lim, coSoThe, cuaHang, bao }) {
  const { db, q, audit } = store, loi = (s, m, them) => { throw new Err(s, m, them); }, so = n => n.toLocaleString('vi-VN'), usd = xu => (xu / 100).toLocaleString('vi-VN', { minimumFractionDigits: 2 });
  const chiThem = b => `CREATE TRIGGER IF NOT EXISTS ${b}_upd BEFORE UPDATE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END; CREATE TRIGGER IF NOT EXISTS ${b}_del BEFORE DELETE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END;`;
  const coTk = !!q("SELECT 1 FROM sqlite_master WHERE name = 'nr_tk'").get();
  // nr_gd: giao dich den (dau: trang thai luc nhan, chip: theo ti gia luc nhan). nr_gan: gan nguoi choi bang tay. nr_xl: ket qua cuoi
  db.exec(`CREATE TABLE IF NOT EXISTS nr_tk(id INTEGER PRIMARY KEY AUTOINCREMENT, ten TEXT NOT NULL, so TEXT NOT NULL, bat INTEGER NOT NULL DEFAULT 1, xoa INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS nr_gd(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, ma TEXT NOT NULL UNIQUE, nguon TEXT NOT NULL, gui INTEGER NOT NULL, key TEXT, tk INTEGER, den TEXT NOT NULL, tien INTEGER NOT NULL CHECK(tien > 0), chip INTEGER NOT NULL CHECK(chip > 0), nd TEXT NOT NULL, pid INTEGER, dau TEXT NOT NULL, vi TEXT, UNIQUE(gui, key));
    CREATE INDEX IF NOT EXISTS nr_gd_pid ON nr_gd(pid, id);
    CREATE TABLE IF NOT EXISTS nr_gan(id INTEGER PRIMARY KEY AUTOINCREMENT, gd INTEGER NOT NULL, at INTEGER NOT NULL, ai TEXT NOT NULL, pid INTEGER NOT NULL, lydo TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS nr_gan_gd ON nr_gan(gd, id);
    CREATE TABLE IF NOT EXISTS nr_xl(gd INTEGER PRIMARY KEY, at INTEGER NOT NULL, ai TEXT NOT NULL, kq TEXT NOT NULL CHECK(kq IN ('cong', 'tuchoi')), pid INTEGER, tien INTEGER NOT NULL, chip INTEGER NOT NULL, lydo TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS nr_xl_pid ON nr_xl(pid, at);
    CREATE TABLE IF NOT EXISTS nr_the(seri INTEGER PRIMARY KEY AUTOINCREMENT, ma TEXT NOT NULL UNIQUE, tien INTEGER NOT NULL CHECK(tien > 0), at INTEGER NOT NULL, ai TEXT NOT NULL, chip INTEGER NOT NULL CHECK(typeof(chip) = 'integer' AND chip > 0));
    CREATE TABLE IF NOT EXISTS nr_rut(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, pid INTEGER NOT NULL, key TEXT NOT NULL, chip INTEGER NOT NULL CHECK(chip > 0), tien INTEGER NOT NULL, nh INTEGER NOT NULL, den TEXT NOT NULL, UNIQUE(pid, key));
    CREATE TABLE IF NOT EXISTS nr_rut_xl(rut INTEGER PRIMARY KEY, at INTEGER NOT NULL, ai TEXT NOT NULL, kq TEXT NOT NULL CHECK(kq IN ('duyet', 'tuchoi', 'huy')), lydo TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS nr_vip(pid INTEGER PRIMARY KEY, nv TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS nr_cau(id INTEGER PRIMARY KEY CHECK(id = 1), json TEXT NOT NULL);
    ${['nr_gd', 'nr_gan', 'nr_xl', 'nr_the', 'nr_rut', 'nr_rut_xl'].map(chiThem).join('\n')}`);
  db.exec(BANG_AN);
  const dk = DK.gan(store); // dieu kien cuoc cho chip thuong, tran rut tuan va thang
  if (!coTk) q('INSERT INTO nr_tk(ten, so) VALUES(?, ?)').run(...TK_GOC);

  const goiHon = (goi, r) => goi.find(g => g.chip * 100 > r * g.gia); // goi cho nhieu chip hon ti gia rut: mua roi rut la loi
  // Chua luu ti gia rut (du lieu cu): lay muc an toan nhat theo goi dang co
  const cau = () => {
    const r = q('SELECT json FROM nr_cau').get(), k = { ...structuredClone(CAU), tiGiaRut: undefined, ...(r && JSON.parse(r.json)) };
    k.tiGia = Math.min(k.tiGia, TI_GIA_MAX); // muc luu tu truoc khi co tran
    k.tiGiaRut ??= Math.max(CAU.tiGiaRut, k.tiGia, ...cuaHang.goiDs().map(g => Math.ceil(g.chip * 100 / g.gia)));
    return k;
  };
  // The tao truoc khi co cot chip: chot theo so da nap, chua nap thi theo ti gia dang dung
  // node:sqlite dua so JS vao SQL la so thuc nen phep chia phai CAST, khong thi chip le
  const suaThe = fn => store.tx(() => { db.exec('DROP TRIGGER nr_the_upd'); fn(); db.exec(chiThem('nr_the')); });
  const CHUA_DUNG = "NOT EXISTS (SELECT 1 FROM nr_gd g WHERE g.ma = 'THE-' || nr_the.seri)";
  if (!q("SELECT 1 FROM pragma_table_info('nr_the') WHERE name = 'chip'").get()) suaThe(() => {
    db.exec('ALTER TABLE nr_the ADD COLUMN chip INTEGER');
    q("UPDATE nr_the SET chip = COALESCE((SELECT g.chip FROM nr_gd g WHERE g.ma = 'THE-' || nr_the.seri), MAX(1, CAST(tien * ? / 100 AS INTEGER)))").run(cau().tiGia);
  });
  // Ban truoc da chot chip le cho the cu: the chua dung thi bo phan le
  const LE = `typeof(chip) = 'real' AND ${CHUA_DUNG}`;
  if (q(`SELECT 1 FROM nr_the WHERE ${LE}`).get()) suaThe(() => q(`UPDATE nr_the SET chip = MAX(1, CAST(chip AS INTEGER)) WHERE ${LE}`).run());
  const nguyen = (v, min, max) => Number.isSafeInteger(v) && v >= min && v <= max;
  const dung = c => { if (c.body.uid !== c.player.id) mine(c); };
  const truong = (c, ds) => { if (Object.keys(c.body).some(k => !ds.includes(k))) loi(400, 'Trang giả lập không nhận thông tin thanh toán hay dữ liệu lạ.'); };
  const khoaGui = v => typeof v === 'string' && /^[\w-]{8,64}$/.test(v) ? v : loi(400, 'Thiếu khóa chống gửi trùng.');

  // ===== Giao dich den =====
  // Trang thai hien tai: ket qua cuoi > da gan tay (cho cong) > luc nhan. Nguoi choi: lan gan sau cung, chua gan thi ten khop luc nhan
  // Noi dung la ten mot tai khoan da xoa. Ten do nay co nguoi moi dung thi chi che giao dich truoc luc xoa; noi dung dung ten chu giao dich thi khong che
  function cheTen() {
    const an = new Map(q('SELECT bam, luc FROM nr_an').all().map(x => [x.bam, x.luc])); if (!an.size) return () => false;
    const nho = new Map(), song = new Set(q("SELECT name FROM players WHERE loai = 'nguoi'").all().map(p => chuan(p.name)));
    return g => {
      const s = chuan(g.nd); if (!s || (g.nguoi && chuan(g.nguoi) === s)) return false;
      if (!nho.has(s)) nho.set(s, an.get(bamTen(store.khoa, s))); const luc = nho.get(s);
      return luc !== undefined && (g.at <= luc || !song.has(s));
    };
  }
  const gdDs = (dk = '', ...a) => { const che = cheTen(); return q(`SELECT g.*, n.name nguoi, s.name nguoiGui, x.kq, x.at xlLuc, x.ai, x.lydo, x.chip xchip, x.pid xpid, y.pid gpid, y.ai gan FROM nr_gd g LEFT JOIN nr_xl x ON x.gd = g.id
      LEFT JOIN nr_gan y ON y.id = (SELECT MAX(id) FROM nr_gan WHERE gd = g.id) LEFT JOIN players n ON n.id = COALESCE(x.pid, y.pid, g.pid) LEFT JOIN players s ON s.id = g.gui ${dk} ORDER BY g.id DESC`).all(...a)
    .map(({ key, kq, xchip, xpid, gpid, dau, vi, ...g }) => ({ ...g, chip: kq === 'cong' ? xchip : Math.floor(g.chip), nd: daXoa(g.gui, g.nguoiGui) || daXoa(xpid ?? gpid ?? g.pid, g.nguoi) || che(g) ? DA_AN : g.nd, pid: xpid ?? gpid ?? g.pid, tt: kq ?? (gpid ? 'cho' : dau), vi: !kq && !gpid ? vi : null })); };
  const motGd = id => (Number.isSafeInteger(id) && gdDs('WHERE g.id = ?', id)[0]) || loi(404, 'Không có giao dịch này.');
  // Vi sao khong cong duoc cho nguoi nay luc nay; null la duoc. Tran, khoa, 18+ dung chung ham voi cua hang
  function vuong(p, g) {
    if (p.locked || p.loai !== 'nguoi') return 'khoa'; if (tenXoa(p.name)) return 'xoa'; // da tu xoa roi bi mo khoa nham
    return cuaHang.chanMua(p.id, g.tien) ?? (JSON.parse(p.w).chip + g.chip > Number.MAX_SAFE_INTEGER ? 'vi' : null);
  }
  function congChip(p, n, nguon) {
    const w = JSON.parse(p.w); if (w.chip + n > Number.MAX_SAFE_INTEGER) loi(400, 'Ví đã quá lớn.');
    w.chip += n; qt.nguon(p.id, nguon, 'chip', n);
    return { ver: putW(p, w), chip: w.chip };
  }
  // Noi duy nhat cong chip nap. Khoa chinh nr_xl giu moi giao dich chi cong mot lan
  function congGd(g, p, ai, lydo) {
    const chip = Math.floor(g.chip); // giao dich cu tu the le (truoc 751c97f) con phan le: vi va so chi nhan so nguyen
    q("INSERT INTO nr_xl VALUES(?, ?, ?, 'cong', ?, ?, ?, ?)").run(g.id, Date.now(), ai, p.id, g.tien, chip, lydo);
    km.daNap(p.id, chip); return congChip(p, chip, 'napgia');
  }
  // Tu cong dem chung voi mua giao ngay (cuaHang.quaLon): toi nguong lenh lon thi vao hang xem tay. The cao da qua luat nay luc tao
  cuaHang.tinhTuCong((pid, dau) => q("SELECT TOTAL(x.chip) n FROM nr_xl x JOIN nr_gd g ON g.id = x.gd WHERE (?1 IS NULL OR x.pid = ?1) AND x.at >= ?2 AND x.kq = 'cong' AND x.ai = '(tự động)' AND g.nguon <> 'the'").get(pid, dau).n);
  const mucSai = (k, tien) => tien < k.toiThieu || tien > k.toiDa;
  function khop(nd) {
    const s = chuan(nd); if (!s) return { vi: 'thieu' };
    const tat = q("SELECT id, name FROM players WHERE loai = 'nguoi'").all(), ds0 = tat.filter(p => chuan(p.name) === s);
    // Nhieu ten giong nhau khi bo dau: chi noi dung CO DAU moi chi ro duoc mot nguoi. Khong dau (ke ca viet hoa) la cach go thuong gap cua nguoi co dau, nen xem tay
    const dung = nd.toLowerCase() !== s ? ds0.filter(p => p.name === nd) : [], ds = dung.length === 1 ? dung : ds0;
    return ds.length === 1 ? { p: getPlayer(ds[0].id) } : { vi: ds.length ? 'nhieu' : 'ten' };
  }
  const themGd = o => {
    const id = Number(q('INSERT INTO nr_gd(at, ma, nguon, gui, key, tk, den, tien, chip, nd, pid, dau, vi) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(Date.now(), o.ma, o.nguon, o.gui, o.key ?? null, o.tk ?? null, o.den, o.tien, o.chip, o.nd, o.pid ?? null, o.vi ? 'xem' : 'cho', o.vi ?? null).lastInsertRowid);
    return { ...o, id };
  };
  const doiChip = (k, tien) => Math.floor(tien * k.tiGia / 100) || loi(400, 'Số tiền quá nhỏ, chưa đổi được chip nào.'); // khong lam tron len: nap le khong duoc loi hon ti gia

  // ===== VIP: theo tong nap gia lap da cong. Khong doi ti le tra, khong thuong chip, khong hien "nap them bao nhieu nua" =====
  const tongNap = pid => q("SELECT TOTAL(tien) n FROM nr_xl WHERE pid = ? AND kq = 'cong'").get(pid).n;
  const bacCua = (tong, k = cau()) => HANG.findLastIndex(h => tong >= k.vip[h.ma]);
  function vip(pid) {
    const tong = tongNap(pid), i = bacCua(tong); if (i < 0) return null;
    const nv = i >= TU.nv ? q('SELECT v.nv FROM nr_vip v WHERE v.pid = ?').get(pid)?.nv ?? null : null;
    return { ...HANG[i], tong, uuTien: i >= TU.uuTien, ban: i >= TU.ban, nv: nv && nhanVien(q).includes(nv) ? nv : null }; // doi vai hay xoa quan tri thi thoi phu trach
  }
  const quyenLoi = i => ['Huy hiệu', 'Khung ảnh', ...(i >= TU.uuTien ? ['Hỗ trợ ưu tiên'] : []), ...(i >= TU.ban ? ['Bàn riêng'] : []), ...(i >= TU.nv ? ['Nhân viên phụ trách'] : [])];
  const vipCong = v => v && { ma: v.ma, ten: v.ten, tong: v.tong, uuTien: v.uuTien, ban: v.ban, nv: !!v.nv }; // khong gui ten dang nhap cua nhan vien

  // ===== Rut =====
  const nhanCua = pid => NHAN.map((ten, i) => ({ id: i, ten, so: `GIA-9${i}${String(pid).padStart(6, '0')}` }));
  const rutDs = (dk = '', ...a) => q(`SELECT r.*, p.name nguoi, x.kq, x.at xlLuc, x.ai, x.lydo FROM nr_rut r LEFT JOIN players p ON p.id = r.pid LEFT JOIN nr_rut_xl x ON x.rut = r.id ${dk} ORDER BY r.id DESC`).all(...a).map(({ key, kq, ...r }) => ({ ...r, ma: `RA-${r.id}`, tt: kq ?? 'cho' }));
  const motRut = id => (Number.isSafeInteger(id) && rutDs('WHERE r.id = ?', id)[0]) || loi(404, 'Không có lệnh rút này.');
  const rutHomNay = pid => rutDs('WHERE r.pid = ? AND r.at > ?', pid, Date.now() - 2 * 864e5).filter(r => (r.tt === 'cho' || r.tt === 'duyet') && NGAYCUA(r.at) === NGAYCUA(Date.now())).reduce((s, r) => s + r.chip, 0);
  // Duyet, tu choi, huy deu di qua day: doc trang thai va ghi ket qua trong cung giao dich, nen chi mot viec thang va chip tra dung mot lan
  function xongRut(r, kq, ai, lydo, p = getPlayer(r.pid)) { // p: c.player khi chinh chu huy (server.js putW)
    if (r.tt !== 'cho') loi(409, 'Lệnh rút này đã xử lý rồi.');
    q('INSERT INTO nr_rut_xl VALUES(?, ?, ?, ?, ?)').run(r.id, Date.now(), ai, kq, lydo);
    if (kq === 'duyet') return null;
    const ra = congChip(p, r.chip, 'rutgia'); boRut(r); km.traRut(r.pid, r.chip); return ra;
  }
  // Bao cao: chip tra lai la lenh rut khong thanh, khong phai chip phat ra hay chip nhan. congChip vua ghi n vao cot "vao" cua hom nay:
  // chuyen no thanh bot n o cot "ra" cua ngay gui lenh. vao - ra khong doi nen doi soat van khop
  function boRut(r) {
    const nay = NGAYCUA(Date.now()), ngay = NGAYCUA(r.at), { loai } = q('SELECT loai FROM so_du WHERE pid = ?').get(r.pid);
    const bang = [['nguon_nguoi', 'pid', r.pid], ['nguon_ngay', 'loai', loai]], o = "WHERE day = ? AND nguon = 'rutgia' AND dv = 'chip'";
    // Dung nua dem ngay co the lech nhau: khong thay du so thi de nguyen, so rong van dung
    if (!bang.every(([b, c, v]) => q(`SELECT 1 FROM ${b} ${o} AND ${c} = ? AND ra >= ?`).get(ngay, v, r.chip) && q(`SELECT 1 FROM ${b} ${o} AND ${c} = ? AND vao >= ?`).get(nay, v, r.chip))) return;
    for (const [b, c, v] of bang) {
      q(`UPDATE ${b} SET vao = vao - ? ${o} AND ${c} = ?`).run(r.chip, nay, v); q(`UPDATE ${b} SET ra = ra - ? ${o} AND ${c} = ?`).run(r.chip, ngay, v);
      q(`DELETE FROM ${b} WHERE nguon = 'rutgia' AND dv = 'chip' AND vao = 0 AND ra = 0 AND ${c} = ?`).run(v);
    }
  }

  // ===== Quyen: Chu lam moi viec; vai khac chi lam viec co ten vai o day (phongthu.js: khong khai thi khoa) =====
  // dem: so chip tinh vao han muc cua nhan vien. lenh: { so, nhan, mota } cua lenh phai co nguoi thu hai duyet khi lon (phongthu.js)
  const viec = (vai, fn, { dem, lenh } = {}) => ({ ...admin(fn), vai, dem, lenh }), XEM = ['hotro', 'ketoan', 'quanly'], CS = ['hotro', 'quanly'], QL = ['quanly'], CHU = [];
  const km = KN.gan({ store, Err, lim, player, admin, reason, getPlayer, qt, bao, dung, congChip, viec, dk }); // khuyen mai nap va chong bao khuyen mai
  const tkOk = c => {
    const ten = typeof c.body.ten === 'string' ? c.body.ten.normalize('NFKC').replace(/\s+/g, ' ').trim() : '', { so: s } = c.body;
    if (ten.length < 5 || ten.length > 50 || !/^[\p{L}\d ().-]+$/u.test(ten) || /\d{4}/.test(ten) || !boDau(ten).includes('gia lap')) loi(400, 'Tên ngân hàng từ 5 đến 50 ký tự và phải có chữ "giả lập".');
    if (tenThat(ten)) loi(400, 'Không dùng tên ngân hàng, ví hay nhà mạng có thật.');
    if (typeof s !== 'string' || !/^GIA-\d{4,10}$/.test(s)) loi(400, 'Số tài khoản giả phải bắt đầu bằng GIA- rồi 4 đến 10 chữ số. Không nhập số tài khoản thật.');
    return { ten, so: s };
  };
  const motTk = id => (Number.isSafeInteger(id) && q('SELECT * FROM nr_tk WHERE id = ? AND xoa = 0').get(id)) || loi(404, 'Không có tài khoản nhận này.');
  const tenNguoi = ten => { const p = typeof ten === 'string' && q("SELECT * FROM players WHERE key = ? AND loai = 'nguoi'").get(ten.normalize('NFKC').trim().toLowerCase()); return p || loi(404, 'Không có người chơi này'); };

  // Rut khong duoc loi hon nap hay goi loi nhat, ke ca goi dang tat (bat lai la dung duoc)
  function kiemRut(rut, nap, goi) {
    if (rut < nap) loi(400, `Tỉ giá rút (${so(rut)} chip cho 1 USD) thấp hơn tỉ giá nạp (${so(nap)}): rút sẽ lời hơn nạp.`);
    const g = goiHon(goi, rut); if (g) loi(400, `${g.ten} cho ${so(g.chip)} chip với ${usd(g.gia)} USD: mua rồi rút sẽ lời. Tỉ giá rút phải từ ${so(Math.ceil(g.chip * 100 / g.gia))} chip cho 1 USD.`);
  }

  const routes = {
    ...km.routes,
    // ---------- Nguoi choi ----------
    'GET /api/nr': player(0, c => {
      const p = c.player, k = cau(), n = cuaHang.nguoi(p.id), s = chuan(p.name);
      return {
        ten: p.name, uid: p.id, ver: p.ver, chip: JSON.parse(p.w).chip, tuoi: !!n.tuoi, tuKhoa: n.khoa_den > Date.now() ? n.khoa_den : 0, khoaCuoc: dangKhoa(q, p.id), khoaQt: !!n.khoa_qt, han: { ngay: n.ngay, thang: n.thang }, daMua: cuaHang.daMua(p.id),
        tk: q('SELECT id, ten, so FROM nr_tk WHERE bat = 1 AND xoa = 0 ORDER BY id').all(), trungTen: q("SELECT name FROM players WHERE loai = 'nguoi'").all().filter(x => chuan(x.name) === s).length > 1,
        muc: { tiGia: k.tiGia, tiGiaRut: k.tiGiaRut, toiThieu: k.toiThieu, toiDa: k.toiDa, ds: k.muc, rutMin: k.rutMin, rutNgay: k.rutNgay, rutDa: rutHomNay(p.id) }, dk: dk.cua(p.id), km: km.cuaNguoi(p, c.req), nhan: nhanCua(p.id),
        // Giao dich chua ro cua ai thi chi nguoi da bam chuyen thay
        gd: gdDs('WHERE COALESCE(x.pid, y.pid, g.pid) = ?1 OR (g.gui = ?1 AND COALESCE(x.pid, y.pid, g.pid) IS NULL)', p.id).slice(0, 50).map(g => ({ id: g.id, at: g.at, ma: g.ma, nguon: g.nguon, tien: g.tien, chip: g.chip, tt: g.tt, ttTen: TT[g.tt], vi: g.vi && VI[g.vi], lydo: g.tt === 'tuchoi' ? g.lydo : null })),
        rut: rutDs('WHERE r.pid = ?', p.id).slice(0, 50).map(r => ({ id: r.id, at: r.at, chip: r.chip, tien: r.tien, den: r.den, tt: r.tt, ttTen: TTR[r.tt], lydo: r.tt === 'tuchoi' ? r.lydo : null })),
        tong: tongNap(p.id), vip: vipCong(vip(p.id)), hang: HANG.map((h, i) => ({ ma: h.ma, ten: h.ten, tu: k.vip[h.ma], quyen: quyenLoi(i) })),
      };
    }),
    'GET /api/nr/vip': player(0, c => ({ vip: vipCong(vip(c.player.id)) })),
    // App ngan hang gia lap: sao ke cua chinh phien dang mo
    'GET /api/nr/nganhang': player(0, c => ({
      ten: c.player.name, uid: c.player.id, tk: q('SELECT id, ten, so FROM nr_tk WHERE bat = 1 AND xoa = 0 ORDER BY id').all(),
      ds: [...gdDs("WHERE g.gui = ? AND g.nguon = 'nganhang'", c.player.id).slice(0, 50).map(({ at, ma, den, tien, nd }) => ({ at, ma, den, tien, nd, chieu: 'di' })),
        ...rutDs('WHERE r.pid = ?', c.player.id).filter(r => r.tt === 'duyet').slice(0, 50).map(r => ({ at: r.xlLuc, ma: r.ma, den: r.den, tien: r.tien, nd: 'OMEGAVI DEV', chieu: 'den' }))].sort((a, b) => b.at - a.at).slice(0, 50),
    })),
    'POST /api/nr/chuyen': player(1024, c => {
      truong(c, ['uid', 'key', 'tk', 'tien', 'nd']); dung(c);
      const key = khoaGui(c.body.key), { tien } = c.body, nd = typeof c.body.nd === 'string' ? c.body.nd.normalize('NFKC').trim() : loi(400, 'Dữ liệu không hợp lệ'), k = cau();
      if (!nguyen(tien, 1, 1e7)) loi(400, 'Số tiền từ 0,01 đến 100.000 USD giả lập.');
      if (nd.length > 100) loi(400, 'Nội dung tối đa 100 ký tự.');
      if (coSoThe(nd)) loi(400, 'Đừng gửi số thẻ hay thông tin trả tiền. Hãy xóa dãy số đó rồi gửi lại.');
      const cu = q('SELECT ma, tk, tien, nd FROM nr_gd WHERE gui = ? AND key = ?').get(c.player.id, key);
      if (cu) { if (cu.tk !== c.body.tk || cu.tien !== tien || cu.nd !== nd) loi(409, 'Khóa này đã dùng cho lệnh khác, không áp dụng.'); return { ma: cu.ma, trung: true }; }
      if (coDaySo(nd) && !q("SELECT 1 FROM players WHERE name = ? AND loai = 'nguoi'").get(nd)) loi(400, 'Nội dung có dãy số dài giống số tài khoản hay số điện thoại. Hãy xóa dãy số đó, chỉ ghi tên tài khoản.');
      const tk = motTk(c.body.tk); lim.take(`nrc:${c.player.id}`, 60, 60000);
      const x = khop(nd), g = { ma: 'GL' + crypto.randomBytes(6).toString('hex').toUpperCase(), nguon: 'nganhang', gui: c.player.id, key, tk: tk.id, den: `${tk.ten} ${tk.so}`, tien, chip: doiChip(k, tien), nd, pid: x.p?.id };
      g.vi = x.vi ?? (!tk.bat ? 'tkTat' : mucSai(k, tien) ? 'muc' : vuong(x.p, g) ?? (k.tuDong && cuaHang.quaLon(x.p.id, g.chip) ? 'lon' : null));
      const da = themGd(g);
      if (!g.vi && k.tuDong) congGd(da, x.p.id === c.player.id ? c.player : x.p, '(tự động)', 'Khớp đúng một tài khoản');
      return { ma: g.ma, trung: false }; // nhu ngan hang: chi bao da chuyen, khong noi noi dung khop ai
    }),
    'POST /api/nr/the': player(512, c => {
      truong(c, ['uid', 'ma']); dung(c);
      const ma = typeof c.body.ma === 'string' ? c.body.ma.trim().toUpperCase() : '', pid = c.player.id, k = cau();
      if (!/^GIA(-[A-Z2-9]{4}){3}$/.test(ma)) loi(400, 'Chỉ nhận mã thẻ cào giả lập có tiền tố GIA-. Đừng nhập mã thẻ thật.');
      lim.take(`nrt:${pid}`, 20, 600000);
      const t = q('SELECT * FROM nr_the WHERE ma = ?').get(ma), cu = t && q('SELECT id FROM nr_gd WHERE ma = ?').get(`THE-${t.seri}`);
      if (cu) { const g = motGd(cu.id); if (g.gui === pid) return { trung: true, tt: g.tt }; }
      if (!t || cu) loi(400, 'Mã thẻ giả lập không đúng hoặc đã dùng.');
      const g = { ma: `THE-${t.seri}`, nguon: 'the', gui: pid, den: 'Thẻ cào giả lập', tien: t.tien, chip: t.chip, nd: c.player.name, pid }, v = mucSai(k, t.tien) ? 'muc' : vuong(c.player, g);
      if (v) loi(400, VI[v]); // chua dung toi the: con nap lai duoc khi het vuong
      const da = themGd(g); if (k.tuDong) congGd(da, c.player, '(tự động)', 'Thẻ cào giả lập');
      return { trung: false, tt: k.tuDong ? 'cong' : 'cho' };
    }),
    'POST /api/nr/rut': player(512, c => {
      truong(c, ['uid', 'ver', 'key', 'chip', 'nh']); dung(c);
      const key = khoaGui(c.body.key), { chip, nh } = c.body, pid = c.player.id, k = cau(), cu = q('SELECT id, chip, nh FROM nr_rut WHERE pid = ? AND key = ?').get(pid, key);
      if (cu) { if (cu.chip !== chip || cu.nh !== nh) loi(409, 'Khóa này đã dùng cho lệnh khác, không áp dụng.'); return { trung: true, id: cu.id, tt: motRut(cu.id).tt, ver: c.player.ver, chip: JSON.parse(c.player.w).chip }; }
      const w = mine(c), den = nhanCua(pid)[nguyen(nh, 0, NHAN.length - 1) ? nh : -1] ?? loi(400, 'Chọn tài khoản nhận giả.');
      if (!cuaHang.nguoi(pid).tuoi) loi(403, 'Hãy xác nhận bạn từ 18 tuổi trước.');
      if (!nguyen(chip, 1, 1e12) || chip < k.rutMin) loi(400, `Rút ít nhất ${so(k.rutMin)} chip.`);
      if (chip > w.chip) loi(400, `Ví chỉ còn ${so(w.chip)} chip.`);
      if (rutHomNay(pid) + chip > k.rutNgay) loi(400, `Mỗi ngày rút tối đa ${so(k.rutNgay)} chip.`);
      const d = dk.cua(pid);
      if (d.con) loi(400, `Còn phải cược ${so(d.con)} chip tiền thưởng nữa mới rút được.`);
      if (d.rutTuan && d.daTuan + chip > d.rutTuan) loi(400, `Mỗi tuần rút tối đa ${so(d.rutTuan)} chip.`);
      if (d.rutThang && d.daThang + chip > d.rutThang) loi(400, `Mỗi tháng rút tối đa ${so(d.rutThang)} chip.`);
      km.vuongRut(pid, chip); lim.take(`nrr:${pid}`, 30, 3600000); km.soi(pid, true); // soi truoc khi nguoi duyet thay lenh
      const id = Number(q('INSERT INTO nr_rut(at, pid, key, chip, tien, nh, den) VALUES(?, ?, ?, ?, ?, ?, ?)').run(Date.now(), pid, key, chip, Math.floor(chip * 100 / k.tiGiaRut), nh, `${den.ten} ${den.so}`).lastInsertRowid);
      km.daRut(pid, chip);
      return { trung: false, id, tt: 'cho', ...congChip(c.player, -chip, 'rutgia') };
    }),
    'POST /api/nr/rut/huy': player(256, c => {
      dung(c); const r = motRut(c.body.id); if (r.pid !== c.player.id) loi(404, 'Không có lệnh rút này.');
      return xongRut(r, 'huy', NGUOI_HUY, 'Người chơi hủy', c.player);
    }),

    // ---------- Quan tri va cham soc khach hang ----------
    'GET /api/admin/nr': viec(XEM, c => {
      const f = x => c.query.get(x) || '', s = boDau(f('q')).trim(), tat = gdDs(), rut = rutDs(), chu = c.admin.vai === 'chu', cs = c.admin.co('POST nr/cong'), ql = c.admin.co('POST nr/tk');
      const loc = (ds, tt) => ds.filter(x => (!tt || x.tt === tt) && (!s || [x.nguoi ?? '', x.nd ?? '', x.ma, x.den].some(v => boDau(v).includes(s)) || String(x.id) === s));
      const hangCua = new Map(), h = pid => { if (!hangCua.has(pid)) hangCua.set(pid, vip(pid)?.ten ?? null); return hangCua.get(pid); }, them = x => ({ ...x, hang: x.pid ? h(x.pid) : null });
      const cong = tat.filter(g => g.tt === 'cong').reduce((n, g) => n + g.chip, 0), giu = rut.filter(r => r.tt === 'cho' || r.tt === 'duyet').reduce((n, r) => n + r.chip, 0);
      const soNguon = n => q("SELECT TOTAL(vao) - TOTAL(ra) n FROM nguon_nguoi WHERE nguon = ? AND dv = 'chip'").get(n).n;
      return {
        quyen: { cs, ql, chu, dk: c.admin.co('POST nr/dkc') }, thayKm: c.admin.co('GET nr/km'), dk: dk.cau(), cuDk: bamCau(dk.cau()), dkLoai: DK.LOAI, cau: cau(), cuCau: bamCau(cau()), hang: HANG, tran: TRAN, ttTen: TT, ttRut: TTR, viTen: VI,
        dem: { cho: tat.filter(g => g.tt === 'cho').length, xem: tat.filter(g => g.tt === 'xem').length, rut: rut.filter(r => r.tt === 'cho').length },
        gd: loc(tat, f('tt')).filter(g => !f('nguon') || g.nguon === f('nguon')).slice(0, 200).map(them), rut: loc(rut, f('ttRut')).slice(0, 200).map(them),
        tk: q('SELECT id, ten, so, bat FROM nr_tk WHERE xoa = 0 ORDER BY id').all().map(t => ({ ...t, dau: dauTk(t) })),
        doiSoat: { nap: cong, soNap: soNguon('napgia'), rut: giu, soRut: -soNguon('rutgia') || 0, lech: cong - soNguon('napgia') + giu + soNguon('rutgia') },
        // Ma the chua dung la thu nap duoc: chi Chu thay
        the: chu ? q("SELECT t.seri, t.ma, t.tien, t.chip, t.at, t.ai, p.name nguoi FROM nr_the t LEFT JOIN nr_gd g ON g.ma = 'THE-' || t.seri LEFT JOIN players p ON p.id = g.gui ORDER BY t.seri DESC LIMIT 100").all() : null,
        vip: q("SELECT x.pid id, p.name ten, TOTAL(x.tien) tong, v.nv FROM nr_xl x JOIN players p ON p.id = x.pid LEFT JOIN nr_vip v ON v.pid = x.pid WHERE x.kq = 'cong' GROUP BY x.pid ORDER BY tong DESC LIMIT 200").all().map(x => ({ ...x, hang: h(x.id) })).filter(x => x.hang),
        nv: ql ? nhanVien(q) : [], // ten quan tri: chi nguoi doi duoc nhan vien phu trach
      };
    }),
    'POST /api/admin/nr/gan': viec(CS, c => {
      const g = motGd(c.body.gd), p = tenNguoi(c.body.ten), r = reason(c);
      if (g.tt === 'cong' || g.tt === 'tuchoi') loi(409, 'Giao dịch này đã xử lý rồi.');
      if (g.nguon === 'the') loi(400, 'Thẻ cào đã gắn với người nạp, không gán lại.');
      q('INSERT INTO nr_gan(gd, at, ai, pid, lydo) VALUES(?, ?, ?, ?, ?)').run(g.id, Date.now(), c.admin.name, p.id, r);
      audit(c.admin.name, 'Gán người chơi cho giao dịch (giả lập)', `${g.ma}: ${g.nguoi ?? 'chưa rõ'} → ${p.name} (#${p.id}). Lý do: ${r}`);
      return { pid: p.id };
    }),
    // pid: nguoi ma nhan vien dang thay tren man hinh. Nguoi khac vua gan lai thi dung, khong cong nham
    'POST /api/admin/nr/cong': viec(CS, c => {
      const g = motGd(c.body.gd), r = reason(c);
      if (g.tt === 'cong' || g.tt === 'tuchoi') loi(409, 'Giao dịch này đã xử lý rồi.');
      if (!g.pid) loi(400, 'Gán người chơi trước rồi mới cộng.');
      if (c.body.pid !== g.pid) loi(409, 'Giao dịch vừa được gán cho người khác. Xem lại rồi bấm cộng.');
      const p = getPlayer(g.pid), v = vuong(p, g); if (v) loi(400, `Không cộng được. ${VI[v]}`);
      congGd(g, p, c.admin.name, r);
      audit(c.admin.name, 'Cộng nạp bằng tay (giả lập)', `${g.ma}: ${p.name} (#${p.id}) +${so(g.chip)} chip, ${usd(g.tien)} USD giả lập. Lý do: ${r}`);
      return { chip: g.chip };
    }, { dem: (c, r) => r.chip, lenh: { so: (c, r) => r.chip, nhan: c => `p:${motGd(c.body.gd).pid}`, mota: c => { const g = motGd(c.body.gd); return `Cộng nạp giả lập ${g.ma} cho ${g.nguoi}`; } } }),
    'POST /api/admin/nr/tuchoi': viec(CS, c => {
      const g = motGd(c.body.gd), r = reason(c);
      if (g.tt === 'cong' || g.tt === 'tuchoi') loi(409, 'Giao dịch này đã xử lý rồi.');
      q("INSERT INTO nr_xl VALUES(?, ?, ?, 'tuchoi', ?, ?, 0, ?)").run(g.id, Date.now(), c.admin.name, g.pid, g.tien, r);
      audit(c.admin.name, 'Từ chối giao dịch nạp (giả lập)', `${g.ma}${g.nguoi ? ` của ${g.nguoi}` : ''}, ${usd(g.tien)} USD giả lập. Lý do: ${r}`);
      return {};
    }),
    'POST /api/admin/nr/rut': viec(CS, c => {
      const l = motRut(c.body.id), r = reason(c); if (typeof c.body.duyet !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      if (c.body.duyet && l.tt === 'cho') km.vuongDuyet(l.pid);
      xongRut(l, c.body.duyet ? 'duyet' : 'tuchoi', c.admin.name, r);
      audit(c.admin.name, c.body.duyet ? 'Duyệt rút (giả lập)' : 'Từ chối rút (giả lập)', `${l.ma} của ${l.nguoi ?? '#' + l.pid}: ${so(l.chip)} chip${c.body.duyet ? '' : ', đã trả chip'}. Lý do: ${r}`);
      return {};
    }, { lenh: { so: c => c.body.duyet ? motRut(c.body.id).chip : 0, nhan: c => `r:${motRut(c.body.id).pid}`, mota: c => { const l = motRut(c.body.id); return `Duyệt rút giả lập ${l.ma} của ${l.nguoi}`; } } }),
    // Them, sua, tat, xoa tai khoan nhan gia. Xoa la an di: giao dich cu van giu ten va so luc chuyen
    'POST /api/admin/nr/tk': viec(QL, c => {
      const { id, xoa, bat } = c.body, cu = id === undefined ? null : motTk(id);
      if (xoa === true) { if (!cu) loi(400, 'Dữ liệu không hợp lệ'); q('UPDATE nr_tk SET xoa = 1, bat = 0 WHERE id = ?').run(cu.id); audit(c.admin.name, 'Xóa tài khoản nhận giả lập', `${cu.ten} ${cu.so}`); return {}; }
      if (cu && c.body.cu !== undefined && c.body.cu !== dauTk(cu)) loi(409, 'Phần này vừa được người khác sửa. Tải lại trang rồi làm lại.');
      const m = tkOk(c); if (typeof bat !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      if (q('SELECT 1 FROM nr_tk WHERE so = ? AND xoa = 0 AND id <> ?').get(m.so, cu?.id ?? 0)) loi(400, 'Số tài khoản giả này đã có.');
      if (cu) q('UPDATE nr_tk SET ten = ?, so = ?, bat = ? WHERE id = ?').run(m.ten, m.so, +bat, cu.id);
      else { if (q('SELECT COUNT(*) n FROM nr_tk WHERE xoa = 0').get().n >= 20) loi(400, 'Tối đa 20 tài khoản nhận.'); q('INSERT INTO nr_tk(ten, so, bat) VALUES(?, ?, ?)').run(m.ten, m.so, +bat); }
      const ta = x => `${x.ten} ${x.so} (${x.bat ? 'bật' : 'tắt'})`;
      audit(c.admin.name, cu ? 'Sửa tài khoản nhận giả lập' : 'Thêm tài khoản nhận giả lập', `${cu ? ta(cu) + ' → ' : ''}${ta({ ...m, bat })}`);
      return {};
    }),
    'POST /api/admin/nr/vip': viec(QL, c => {
      const p = getPlayer(c.body.id), { nv } = c.body, i = bacCua(tongNap(p.id));
      if (nv !== '' && i < TU.nv) loi(400, `Nhân viên phụ trách chỉ có từ hạng ${HANG[TU.nv].ten}.`);
      if (nv !== '' && !(typeof nv === 'string' && nhanVien(q).includes(nv))) loi(400, 'Không có nhân viên này, hoặc vai trò của họ không mở được trang hỗ trợ.');
      const cu = q('SELECT nv FROM nr_vip WHERE pid = ?').get(p.id)?.nv; if (c.body.cu !== undefined && c.body.cu !== (cu ?? '')) loi(409, 'Người phụ trách vừa được người khác đổi. Tải lại trang rồi làm lại.');
      if (nv) q('INSERT INTO nr_vip VALUES(?, ?) ON CONFLICT(pid) DO UPDATE SET nv = excluded.nv').run(p.id, nv); else q('DELETE FROM nr_vip WHERE pid = ?').run(p.id);
      audit(c.admin.name, 'Đổi nhân viên phụ trách VIP', `${p.name} (#${p.id}): ${cu ?? 'chưa có'} → ${nv || 'chưa có'}`);
      return {};
    }),
    // ---------- Chi Chu ----------
    'POST /api/admin/nr/cau': viec(CHU, c => {
      const x = c.body, v = x.vip ?? {}, nguong = HANG.map(h => v[h.ma]); if (x.cu !== undefined && x.cu !== bamCau(cau())) loi(409, 'Phần này vừa được người khác sửa. Tải lại trang rồi làm lại.');
      if (typeof x.tuDong !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      if (!nguyen(x.tiGia, 1, TI_GIA_MAX)) loi(400, `Mức chip từ 1 đến ${so(TI_GIA_MAX)} cho 1 USD giả lập.`);
      if (!nguyen(x.tiGiaRut, 1, 1e9)) loi(400, 'Tỉ giá rút là số chip nguyên cho 1 USD giả lập.');
      kiemRut(x.tiGiaRut, x.tiGia, cuaHang.goiDs());
      // Ha ti gia rut: the chua dung va giao dich nap chua xu ly da chot chip theo ti gia cu
      if (x.tiGiaRut < cau().tiGiaRut) {
        const the = q(`SELECT seri, chip * 100.0 / tien gia FROM nr_the WHERE ${CHUA_DUNG} ORDER BY gia DESC LIMIT 1`).get();
        if (the && the.gia > x.tiGiaRut) loi(400, `Thẻ seri ${the.seri} chưa dùng đã chốt ${so(Math.ceil(the.gia))} chip cho 1 USD: nạp thẻ rồi rút sẽ lời. Tỉ giá rút không được thấp hơn mức đó.`);
        const gd = q('SELECT g.ma, g.chip * 100.0 / g.tien gia FROM nr_gd g WHERE NOT EXISTS (SELECT 1 FROM nr_xl x WHERE x.gd = g.id) ORDER BY gia DESC LIMIT 1').get();
        if (gd && gd.gia > x.tiGiaRut) loi(400, `Giao dịch ${gd.ma} chưa xử lý đã chốt ${so(Math.ceil(gd.gia))} chip cho 1 USD: cộng rồi rút sẽ lời. Cộng hoặc từ chối giao dịch đó trước, hoặc giữ tỉ giá rút từ mức đó.`);
        const don = q("SELECT d.id, d.chip * 100.0 / d.gia ti FROM ch_don d WHERE d.dau = 'cho' AND NOT EXISTS (SELECT 1 FROM ch_xl x WHERE x.don = d.id) ORDER BY ti DESC LIMIT 1").get();
        if (don && don.ti > x.tiGiaRut) loi(400, `Đơn #${don.id} ở cửa hàng đang chờ đã chốt ${so(Math.ceil(don.ti))} chip cho 1 USD: giao rồi rút sẽ lời. Giao hoặc hủy đơn đó trước, hoặc giữ tỉ giá rút từ mức đó.`);
      }
      if (!nguyen(x.toiDa, 1, TRAN.ngay) || !nguyen(x.toiThieu, 1, x.toiDa)) loi(400, 'Mức nạp một lần phải trong khoảng 0,01 đến 20 USD giả lập, tối thiểu không quá tối đa.');
      if (x.toiThieu * x.tiGia < 100) loi(400, 'Mức nạp ít nhất phải đổi được ít nhất 1 chip.');
      if (!Array.isArray(x.muc) || !x.muc.length || x.muc.length > 8 || !x.muc.every((n, i) => nguyen(n, x.toiThieu, x.toiDa) && (!i || n > x.muc[i - 1]))) loi(400, 'Cần từ 1 đến 8 mức gợi ý, tăng dần, nằm trong mức một lần.');
      if (!nguyen(x.rutNgay, 1, 1e9) || !nguyen(x.rutMin, 1, x.rutNgay) || x.rutMin * 100 < x.tiGiaRut) loi(400, 'Mức rút không hợp lệ: tối thiểu đổi được ít nhất 0,01 USD giả lập và không quá tối đa mỗi ngày.');
      const tranKy = dk.cau(); for (const [ten, n] of [['tuần', tranKy.rutTuan], ['tháng', tranKy.rutThang]]) if (n && x.rutMin > n) loi(400, `Mức rút tối thiểu cao hơn trần rút mỗi ${ten} (${so(n)} chip): không ai rút được.`);
      if (!nguong.every((n, i) => nguyen(n, 1, 1e8) && (!i || n > nguong[i - 1]))) loi(400, 'Ngưỡng VIP phải tăng dần.');
      const cu = cau(), moi = { tuDong: x.tuDong, tiGia: x.tiGia, tiGiaRut: x.tiGiaRut, toiThieu: x.toiThieu, toiDa: x.toiDa, muc: x.muc, rutMin: x.rutMin, rutNgay: x.rutNgay, vip: Object.fromEntries(HANG.map((h, i) => [h.ma, nguong[i]])) };
      q('INSERT INTO nr_cau VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json').run(JSON.stringify(moi));
      audit(c.admin.name, 'Đổi cấu hình nạp, rút, VIP (giả lập)', Object.keys(moi).filter(i => JSON.stringify(cu[i]) !== JSON.stringify(moi[i])).map(i => `${i}: ${JSON.stringify(cu[i])} → ${JSON.stringify(moi[i])}`).join('; ') || 'không đổi gì');
      return { cau: moi };
    }),
    // Dieu kien cuoc va tran rut tuan, thang. He so chot luc nhan thuong: doi o day chi ap cho thuong nhan tu nay
    'POST /api/admin/nr/dkc': viec(CHU, c => {
      const x = c.body, he = x.he ?? {}, lydo = reason(c); if (x.cu !== undefined && x.cu !== bamCau(dk.cau())) loi(409, 'Phần này vừa được người khác sửa. Tải lại trang rồi làm lại.');
      if (typeof x.bat !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      if (!Object.keys(DK.LOAI).every(k => nguyen(he[k], 0, DK.HE_MAX))) loi(400, `Hệ số cược là số nguyên từ 0 đến ${DK.HE_MAX}, 0 là không yêu cầu.`);
      if (![x.rutTuan, x.rutThang].every(n => n === 0 || nguyen(n, cau().rutMin, DK.TRAN_MAX))) loi(400, 'Trần rút tuần, tháng là 0 (không giới hạn) hoặc không dưới mức rút tối thiểu.');
      const cu = dk.cau(), moi = { bat: x.bat, he: Object.fromEntries(Object.keys(DK.LOAI).map(k => [k, he[k]])), rutTuan: x.rutTuan, rutThang: x.rutThang };
      const phang = k => ({ bat: k.bat, ...Object.fromEntries(Object.entries(k.he).map(([i, v]) => ['he.' + i, v])), rutTuan: k.rutTuan, rutThang: k.rutThang }), a = phang(cu), b = phang(moi);
      dk.ghiCau(moi);
      audit(c.admin.name, 'Đổi điều kiện cược, trần rút (giả lập)', `${Object.keys(b).filter(i => a[i] !== b[i]).map(i => `${i}: ${a[i]} → ${b[i]}`).join('; ') || 'không đổi gì'}. Lý do: ${lydo}`);
      return { dk: moi };
    }),
    'POST /api/admin/nr/the': viec(CHU, c => {
      const { tien, n, tiGia } = c.body, k = cau(), CHU_THE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      if (!nguyen(n, 1, 50) || !nguyen(tien, k.toiThieu, k.toiDa)) loi(400, 'Mỗi lần tạo 1 đến 50 thẻ, mệnh giá nằm trong mức nạp một lần.');
      if (tiGia !== k.tiGia) loi(409, 'Tỉ giá nạp vừa đổi. Tải lại trang rồi tạo thẻ.'); // lenh cho nguoi thu hai cung dung o day: duyet dung so chip da xin
      const chip = doiChip(k, tien);
      const ds = Array.from({ length: n }, () => 'GIA' + Array.from({ length: 3 }, () => '-' + Array.from({ length: 4 }, () => CHU_THE[crypto.randomInt(CHU_THE.length)]).join('')).join(''));
      for (const ma of ds) q('INSERT INTO nr_the(ma, tien, chip, at, ai) VALUES(?, ?, ?, ?, ?)').run(ma, tien, chip, Date.now(), c.admin.name);
      audit(c.admin.name, 'Tạo thẻ cào giả lập', `${n} thẻ, mỗi thẻ ${usd(tien)} USD giả lập, ${so(chip)} chip`); // khong ghi ma the vao nhat ky
      return { ds };
    }, { lenh: { so: c => c.body.n * doiChip(cau(), c.body.tien), nhan: () => 'the', tenNhan: 'mọi thẻ cào giả lập', mota: c => `Tạo ${c.body.n} thẻ cào giả lập, mỗi thẻ ${usd(c.body.tien)} USD` } }), // tao the la tao chip: khong tinh thi Chu lach duoc nguoi thu hai
  };
  cuaHang.tinhThem((pid, tu) => q("SELECT at, tien gia FROM nr_xl WHERE pid = ? AND at > ? AND kq = 'cong'").all(pid, tu));
  cuaHang.khiDoiGoi(goi => kiemRut(cau().tiGiaRut, cau().tiGia, goi));
  cuaHang.khiHoan(pid => { if (rutCho(q, pid)) loi(400, 'Người chơi còn lệnh rút giả lập đang chờ. Duyệt hoặc từ chối lệnh rút đó trước rồi mới hoàn đơn.'); });
  Object.assign(qt.tenTro, TEN_BAN);
  return { routes, dong: km.dong, km, vip, chanXoa: pid => { if (rutCho(q, pid)) loi(400, CHO_RUT); nhoTenXoa(store, getPlayer(pid).name, pid); }, vaoBan: (id, pid) => Object.hasOwn(BAN, id) && !!vip(pid)?.ban };
}
module.exports = { gan, dangCho, coLichSu, nhoTenXoa, BAN, CAU, HANG, TU, VI, TT, TTR, chuan, tenThat };
