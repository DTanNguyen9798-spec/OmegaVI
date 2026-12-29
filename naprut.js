// Nap, rut GIA LAP va hang VIP. CHI ban DEV (vanhanh.js goi). Khong co dong tien nao: giao dich chi sinh ra tu trang app ngan hang gia lap
// (nganhang.html, POST /api/nr/chuyen) va tu the cao gia do Chu tao. Khong goi mang, khong co cho cam nguon giao dich khac. So tien la dong gia lap, luu bang dong (dv = 'dong').
// Dong cu (dv = 'xu', luu bang xu) khong bao gio doc thanh dong: VIP quy theo XU_VIP, han muc theo XU_TRAN hoac so chip x DONG_CU (cuahang.js).
// Hang rao so gia: moi so tai khoan va ma the phai co tien to GIA-; nguoi choi khong go so tai khoan nao, may chu tu sinh.
// Chip chi doi o hai cho: congChip (nap da duyet, nhan lai chip rut) va lenh rut (giu chip). Ket qua cuoi cua moi giao dich hay lenh rut
// la MOT dong trong nr_xl, nr_rut_xl (khoa chinh), ghi cung giao dich SQLite voi vi: cong, duyet, tu choi, huy loai tru nhau.
const crypto = require('node:crypto'), { TRAN, CHAN, DONG_CU, XU_TRAN, NGUONG_CHIP, daXoa: tenXoa } = require('./cuahang.js'), { nhanVien } = require('./hotro.js'), { NGUON } = require('./quantri.js'), { dangKhoa } = require('./dev/gioihan.js'), DK = require('./dkcuoc.js'), KN = require('./khuyennap.js'), { nhoMayXoa } = require('./xacminhkm.js');
const dauTk = t => bamCau([t.ten, t.so, !!t.bat]);
const bamCau = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 24); // dau cua cau hinh trang dang hien: luu tu trang cu thi bao, khong de len
Object.assign(NGUON, { napgia: 'Nạp giả lập', rutgia: 'Rút giả lập' }); // ten trong bao cao; dat o day de tep cua LIVE khong nhac toi
const BAN = { 'longho-vip': 'longho' }, TEN_BAN = { 'longho-vip': 'Rồng Hổ bàn VIP' }; // ban rieng: dung luat, dung muc tra cua ban chung (live.js)
const HANG = [{ ma: 'dong', ten: 'Đồng' }, { ma: 'bac', ten: 'Bạc' }, { ma: 'vang', ten: 'Vàng' }, { ma: 'kimcuong', ten: 'Kim cương' }];
const TU = { uuTien: 1, ban: 2, nv: 3 }; // quyen loi co tu hang thu may: ho tro uu tien tu Bac, ban rieng tu Vang, nhan vien phu trach tu Kim cuong. Huy hieu va khung: moi hang
// Don vi: tien luu bang DONG (so nguyen). dongNap: dong de nhan 1 chip khi nap. dongRut: dong tra lai cho 1 chip khi rut, khong duoc cao hon dongNap (rut khong lai)
const CAU = { tuDong: true, dongNap: 1000, dongRut: 1000, toiThieu: 10000, toiDa: 10000000, muc: [50000, 100000, 200000, 500000, 1000000, 2000000, 5000000], rutMin: 100, rutNgay: 20000, vip: { dong: 1000000, bac: 5000000, vang: 15000000, kimcuong: 40000000 } };
// Gioi han dong cho 1 chip. Duoi TI_GIA.min thi tran ngay (20 trieu dong) thanh hon 20.000 chip, cham nguong 25.000 chip nguoi thu hai (cuahang.js, NGUONG_CHIP)
const TI_GIA = { min: 1000, max: 1000000 };
// Gia tri dong cua mot dong ghi nhan nap (nr_xl) de xet hang VIP: dong moi thi tien. Dong cu (xu) theo XU_VIP,
// ti le giua nguong VIP cu va moi (1.000 xu = 1 trieu dong), nen khong ai doi hang vi doi don vi. VIP_MAX: tran nguong khi luu, bang tran cu (1e8 xu) da quy doi
const XU_VIP = 1000, VIP_MAX = 1e8 * XU_VIP, GIA_DONG = `CASE WHEN dv = 'dong' THEN tien ELSE tien * ${XU_VIP} END`;
// 4 ngan hang gia, moi ngan 3 tai khoan. Chi them so chua co trong bang (ke ca so da xoa): so da co thi giu nguyen, khong ghi de thu quan tri da sua
const NGAN = [['Ngân hàng Sao Biển (giả lập)', 'GIA-000001', 'GIA-000002', 'GIA-000003'], ['Ngân hàng Trăng Vịnh (giả lập)', 'GIA-000004', 'GIA-000005', 'GIA-000006'],
  ['Ngân hàng Mây Xanh (giả lập)', 'GIA-000007', 'GIA-000008', 'GIA-000009'], ['Ngân hàng Núi Ngọc (giả lập)', 'GIA-000010', 'GIA-000011', 'GIA-000012']];
const NHAN = ['Ngân hàng Sao Biển (giả lập)', 'Ngân hàng Trăng Vịnh (giả lập)', 'Ví Đom Đóm (giả lập)', 'Ngân hàng Núi Ngọc (giả lập)'];
const TT = { cho: 'Chờ cộng chip', xem: 'Cần xem tay', cong: 'Đã cộng chip', tuchoi: 'Từ chối' };
const TTR = { cho: 'Chờ duyệt, đang giữ chip', duyet: 'Đã duyệt (giả lập)', tuchoi: 'Từ chối, đã trả chip', huy: 'Đã hủy, đã trả chip' };
const VI = {
  thieu: 'Thiếu nội dung chuyển khoản.', ten: 'Không có tài khoản nào khớp nội dung.', nhieu: 'Nội dung khớp nhiều tài khoản.', tkTat: 'Tài khoản nhận đang tắt.', muc: 'Số tiền ngoài mức cho phép một lần.',
  khoa: 'Tài khoản người chơi đang bị khóa.', xoa: 'Tài khoản này đã bị xóa.', ...CHAN, vi: 'Ví đã quá lớn.', lon: 'Số chip nạp trong ngày đã lớn, cần người xem tay.',
  lenhDaCong: 'Lệnh nạp này đã được cộng rồi, khoản chuyển thêm chờ nhân viên xem.', lenhHuy: 'Lệnh nạp đã bị hủy.', lenhHet: 'Lệnh nạp đã hết hạn.', nguoiKhac: 'Lệnh nạp này thuộc người chơi khác.',
  saiTk: 'Chuyển vào tài khoản khác với tài khoản của lệnh nạp.', saiTien: 'Số tiền khác với số tiền của lệnh nạp.', chiTen: 'Chỉ có tên người nhận, không có mã lệnh nạp.',
};
// Ten ngan hang, vi, nha mang, thuong hieu the co that: khong cho dat, ke ca khi co chu "gia lap"
const THAT_DAI = 'vietcombank vietinbank bidv agribank techcombank mbbank vpbank tpbank sacombank hdbank eximbank seabank lpbank lienviet namabank bacabank pvcombank abbank kienlong vietabank baoviet saigonbank ncbbank oceanbank gpbank coopbank dongabank vrbank shinhan hsbc citibank standardchartered publicbank woori hongleong timo momo zalopay vnpay shopeepay viettel vinaphone mobifone vietnamobile gmobile wintel paypal stripe mastercard americanexpress revolut transferwise payoneer westernunion maduro digicel scotiabank banconacional wellsfargo jpmorgan barclays santander deutschebank bankofamerica'.split(' ');
const THAT_NGAN = new Set('vcb ctg tcb mb acb vib shb msb ocb scb ncb vtb uob mcb rbc orco banco visa napas swift chase wise cake flow kbc'.split(' '));

// Bo dau, hoa thuong; ten tai khoan khong bao gio co khoang trang nen moi khoang trang trong noi dung la thua
const boDau = s => String(s).normalize('NFKD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase();
const chuan = s => boDau(s).replace(/[\s\u200b-\u200d\u2060\ufeff]+/g, '');
// Ma lenh nap: mot quy tac cho ca JS va SQL. Bo moi ky tu khoang trang (bo JS \s, lay tu engine), viet hoa chu ASCII.
// SQL (MA_SQL) lay cung danh sach khoang trang va cach viet hoa nen khong can ham dang ky tren ket noi: moi ket noi deu dung duoc
const MA_RE = /^NAP[A-Z]{6}$/, KHOANG = Array.from({ length: 0x10000 }, (_, i) => i).filter(i => /\s/u.test(String.fromCharCode(i))),
  CHUAN_MA = s => String(s ?? '').replace(/\s+/gu, '').replace(/[a-z]+/g, x => x.toUpperCase()), MA_SQL = col => KHOANG.reduce((e, cp) => `REPLACE(${e}, char(${cp}), '')`, `UPPER(${col})`);
const tenThat = s => { const t = boDau(s), lien = t.replace(/[^a-z0-9]/g, ''); return THAT_DAI.some(x => lien.includes(x)) || t.split(/[^a-z0-9]+/).some(x => THAT_NGAN.has(x)); };
// Day tu 8 chu so (ke ca chen dau cach, cham, gach) trong noi dung: giong so tai khoan, so dien thoai, so the that
const coDaySo = s => /\p{Nd}(?:[\s.,_/()-]*\p{Nd}){7}/u.test(s.replace(/\p{Cf}/gu, ''));
// Chu tai khoan da xoa: khong con dong, hoac da an danh (phongthu.js, dev.js). Khong xet khoa: quan tri mo khoa nham thi noi dung van phai che
const daXoa = (id, ten) => id != null && tenXoa(ten), DA_AN = '(đã ẩn)';

// Goi duoc ca khi chua co bang (lenh dev.js go tay). dangCho: cau bao vi sao chua xoa duoc, null la xoa duoc
// Lenh con cong duoc (chua co ket qua, chua het han): chuyen dung ma van tu cong duoc, nen chot chip theo lenh nay van phai duoc giu
const LENH_CON = 'l.han > ? AND NOT EXISTS (SELECT 1 FROM nr_lenh_xl x WHERE x.lenh = l.id)';
// Lenh con mo de chiem suat (dang cho chuyen tien): con cong duoc va chua co giao dich nao gui dung ma. Lenh bi tu choi, dang xem tay, da huy hay het han thi khong chiem suat
const LENH_MO = `${LENH_CON} AND NOT EXISTS (SELECT 1 FROM nr_gd g WHERE g.gui = l.pid AND g.nguon <> 'the' AND ${MA_SQL('g.nd')} = +l.ma)`; // dau +: bo kieu TEXT cua cot de dung duoc chi muc nr_gd_ma
const coBangNr = q => !!q("SELECT 1 FROM sqlite_master WHERE name = 'nr_rut_xl'").get();
const rutCho = (q, pid) => !!q('SELECT 1 FROM nr_rut r WHERE r.pid = ? AND NOT EXISTS (SELECT 1 FROM nr_rut_xl x WHERE x.rut = r.id)').get(pid);
const CHO_RUT = 'Tài khoản còn lệnh rút giả lập đang chờ. Hủy lệnh đó trong trang Nạp, rút và VIP rồi xóa.';
function dangCho(q, pid) {
  if (!coBangNr(q)) return null;
  if (rutCho(q, pid)) return CHO_RUT;
  const nap = q(`SELECT 1 FROM nr_gd g LEFT JOIN nr_gan y ON y.id = (SELECT MAX(id) FROM nr_gan WHERE gd = g.id)
    WHERE COALESCE(y.pid, g.pid, g.gui) = ? AND NOT EXISTS (SELECT 1 FROM nr_xl x WHERE x.gd = g.id)`).get(pid);
  if (nap) return 'Tài khoản còn giao dịch nạp giả lập đang chờ. Cộng hoặc từ chối giao dịch đó rồi xóa.';
  return q("SELECT 1 FROM sqlite_master WHERE name = 'nr_lenh'").get() && q(`SELECT 1 FROM nr_lenh l WHERE l.pid = ? AND ${LENH_MO}`).get(pid, Date.now()) ? 'Tài khoản còn lệnh nạp giả lập đang chờ. Hủy lệnh đó trong trang Nạp, rút và VIP rồi xóa.' : null;
}
const coBang = (q, ten) => !!q('SELECT 1 FROM sqlite_master WHERE name = ?').get(ten); // kiem bang truoc khi doc, nhu coBangNr
// DB cu co the thieu bang (vd. chua co nr_lenh): chi xet cac bang co mat, khong doi du bo. Khong co bang nao thi khong co lich su
const coLichSu = (q, pid) => { const co = [['nr_gd', 'gui = ?1 OR pid = ?1'], ['nr_gan', 'pid = ?1'], ['nr_xl', 'pid = ?1'], ['nr_lenh', 'pid = ?1'], ['nr_rut', 'pid = ?1']].filter(([t]) => coBang(q, t)); return co.length > 0 && !!q(co.map(([t, dk]) => `SELECT 1 FROM ${t} WHERE ${dk}`).join(' UNION ALL ')).get(pid); };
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

function gan({ store, Err, mine, putW, player, admin, getPlayer, reason, qt, lim, coSoThe, cuaHang, bao, baoTri = () => {} }) { // baoTri: goi sau buoc tra lenh gui lap, truoc lim.take, de lenh bi tu choi vi bao tri khong tru luot
  const { db, q, audit } = store, loi = (s, m, them) => { throw new Err(s, m, them); }, so = n => n.toLocaleString('vi-VN');
  // So tien hien thi: dong, hoac so xu cu kem nhan ro la don vi cu
  const dong = (v, dv) => dv === 'xu' ? `${(v / 100).toLocaleString('vi-VN', { minimumFractionDigits: 2 })} USD giả lập (đơn vị cũ)` : `${so(v)} đ`;
  const chiThem = b => `CREATE TRIGGER IF NOT EXISTS ${b}_upd BEFORE UPDATE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END; CREATE TRIGGER IF NOT EXISTS ${b}_del BEFORE DELETE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END;`;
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
  // Lenh nap: nr_lenh la lenh (ma, so tien, tai khoan nhan, han); nr_lenh_xl ghi ket qua cuoi (cong hoac huy), khoa chinh bao dam cong mot lan
  db.exec(`CREATE TABLE IF NOT EXISTS nr_lenh(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, pid INTEGER NOT NULL, key TEXT NOT NULL, tk INTEGER NOT NULL, tien INTEGER NOT NULL CHECK(tien > 0), chip INTEGER NOT NULL CHECK(chip > 0), ma TEXT NOT NULL UNIQUE, han INTEGER NOT NULL, UNIQUE(pid, key));
    CREATE TABLE IF NOT EXISTS nr_lenh_xl(lenh INTEGER PRIMARY KEY, at INTEGER NOT NULL, ai TEXT NOT NULL, kq TEXT NOT NULL CHECK(kq IN ('cong', 'huy')), gd INTEGER, lydo TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS nr_macong(ma TEXT PRIMARY KEY, gd INTEGER NOT NULL);
    ${['nr_lenh', 'nr_lenh_xl', 'nr_macong'].map(chiThem).join('\n')}`);
  // Tra giao dich theo ma lenh (gomGd, LENH_MO): khong co chi muc thi moi lenh quet ca bang
  db.exec(`CREATE INDEX IF NOT EXISTS nr_gd_ma ON nr_gd(${MA_SQL('nd')})`);
  // Don vi tien: cot dv cua cac bang tien. Dong cu co dv = 'xu' (mac dinh cua ALTER), dong moi luon ghi dv = 'dong' tuong minh
  for (const b of ['nr_gd', 'nr_xl', 'nr_rut', 'nr_the']) if (!q(`SELECT 1 FROM pragma_table_info('${b}') WHERE name = 'dv'`).get()) db.exec(`ALTER TABLE ${b} ADD COLUMN dv TEXT NOT NULL DEFAULT 'xu'`);
  // Tai khoan nhan gia: them tung so con thieu MOT LAN (co nr_co 'tk-seed2'). Ban cu co cong 'tk-seed' nhung chi con GIA-000001, nen khong dung cong do de bo qua
  // Moi so chi them MOT LAN, va khong them lai so da tung co: con trong nr_tk (ke ca da xoa), hoac da doi di / xoa (nhat ky sua, xoa luon ghi so cu).
  // Ban 24bc083 khong ghi dau vet theo so, nen DB do dung nhat ky de biet GIA-000005 da tung co roi bi doi thanh GIA-777777
  db.exec('CREATE TABLE IF NOT EXISTS nr_co(ma TEXT PRIMARY KEY)');
  if (!q("SELECT 1 FROM nr_co WHERE ma = 'tk-seed2'").get()) {
    const da = new Set(q('SELECT so FROM nr_tk').all().map(x => x.so));
    if (coBang(q, 'audit')) for (const x of q("SELECT detail FROM audit WHERE action IN ('Thêm tài khoản nhận giả lập', 'Sửa tài khoản nhận giả lập', 'Xóa tài khoản nhận giả lập')").all()) for (const so of x.detail.match(/GIA-\d{4,10}/g) ?? []) da.add(so);
    for (const [ten, ...s] of NGAN) for (const sx of s) if (!da.has(sx)) q('INSERT INTO nr_tk(ten, so) VALUES(?, ?)').run(ten, sx);
    q("INSERT INTO nr_co VALUES('tk-seed2')").run();
  }
  if (!q("SELECT 1 FROM nr_co WHERE ma = 'macong1'").get()) {
    db.exec(`INSERT OR IGNORE INTO nr_macong(ma, gd) SELECT ${MA_SQL('g.nd')}, x.gd FROM nr_xl x JOIN nr_gd g ON g.id = x.gd WHERE x.kq = 'cong' AND g.nguon <> 'the' AND ${MA_SQL('g.nd')} IN (SELECT ma FROM nr_lenh);
      INSERT OR IGNORE INTO nr_macong(ma, gd) SELECT l.ma, x.gd FROM nr_lenh_xl x JOIN nr_lenh l ON l.id = x.lenh WHERE x.kq = 'cong' AND x.gd IS NOT NULL;`);
    q("INSERT INTO nr_co VALUES('macong1')").run();
  }
  const dk = DK.gan(store); // dieu kien cuoc cho chip thuong, tran rut tuan va thang

  // Goi cho nhieu chip hon muc rut: mua roi rut la loi. r: dong nhan lai cho 1 chip khi rut
  const goiHon = (goi, r) => goi.find(g => g.chip * r > g.gia);
  // Cau hinh chi hop le khi co dau donvi = 'dong'. Cau hinh cu (tinh bang xu) giu tuDong, nguong VIP (quy theo XU_VIP) va muc rut (chip, chi so
  // quan tri da doi khac mac dinh cu; rutNgay khong noi qua mac dinh moi). Muc nap toi da da siet, toi thieu da doi thi giu (quy theo XU_TRAN). Ti gia dung mac dinh moi
  const tuCu = v => {
    const g = {}; if (typeof v?.tuDong === 'boolean') g.tuDong = v.tuDong;
    if (HANG.every(h => Number.isSafeInteger(v?.vip?.[h.ma]))) g.vip = Object.fromEntries(HANG.map(h => [h.ma, v.vip[h.ma] * XU_VIP]));
    if (Number.isSafeInteger(v?.rutNgay) && v.rutNgay !== 500000) g.rutNgay = Math.min(v.rutNgay, CAU.rutNgay);
    if (Number.isSafeInteger(v?.rutMin) && v.rutMin !== 10000) g.rutMin = Math.min(v.rutMin, g.rutNgay ?? CAU.rutNgay);
    if (Number.isSafeInteger(v?.toiDa)) { g.toiDa = Math.max(CAU.toiThieu, Math.min(CAU.toiDa, v.toiDa * XU_TRAN)); }
    if (Number.isSafeInteger(v?.toiThieu) && v.toiThieu !== 100) g.toiThieu = Math.max(CAU.toiThieu, Math.min(g.toiDa ?? CAU.toiDa, v.toiThieu * XU_TRAN));
    const { toiThieu, toiDa } = { ...CAU, ...g }; g.muc = CAU.muc.filter(n => n >= toiThieu && n <= toiDa); if (!g.muc.length) g.muc = [toiDa];
    return g;
  };
  const cau = () => {
    const r = q('SELECT json FROM nr_cau').get(), v = r && JSON.parse(r.json);
    const giu = v?.donvi === 'dong' ? v : tuCu(v);
    return { ...structuredClone(CAU), ...giu };
  };
  // The tao truoc khi co cot chip: chot theo so da nap, chua nap thi theo ti gia dang dung
  // node:sqlite dua so JS vao SQL la so thuc nen phep chia phai CAST, khong thi chip le
  const suaThe = fn => store.tx(() => { db.exec('DROP TRIGGER nr_the_upd'); fn(); db.exec(chiThem('nr_the')); });
  const CHUA_DUNG = "NOT EXISTS (SELECT 1 FROM nr_gd g WHERE g.ma = 'THE-' || nr_the.seri)";
  if (!q("SELECT 1 FROM pragma_table_info('nr_the') WHERE name = 'chip'").get()) suaThe(() => {
    db.exec('ALTER TABLE nr_the ADD COLUMN chip INTEGER');
    q(`UPDATE nr_the SET chip = COALESCE((SELECT g.chip FROM nr_gd g WHERE g.ma = 'THE-' || nr_the.seri), MAX(1, CAST(tien * 100 AS INTEGER)))`).run(); // DB rat cu: tien theo xu, ti gia cu 10.000 chip cho 1 USD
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
  const gdDs = (dk = '', ...a) => gdLay(-1, dk, ...a), gdLay = (n, dk, ...a) => { const che = cheTen(); return q(`SELECT g.*, n.name nguoi, s.name nguoiGui, x.kq, x.at xlLuc, x.ai, x.lydo, x.chip xchip, x.pid xpid, y.pid gpid, y.ai gan FROM nr_gd g LEFT JOIN nr_xl x ON x.gd = g.id
      LEFT JOIN nr_gan y ON y.id = (SELECT MAX(id) FROM nr_gan WHERE gd = g.id) LEFT JOIN players n ON n.id = COALESCE(x.pid, y.pid, g.pid) LEFT JOIN players s ON s.id = g.gui ${dk} ORDER BY g.id DESC LIMIT ${n}`).all(...a) // n: chi doc bay nhieu dong moi nhat, -1 la het
    .map(({ key, kq, xchip, xpid, gpid, dau, vi, ...g }) => ({ ...g, chip: kq === 'cong' ? xchip : Math.floor(g.chip), nd: daXoa(g.gui, g.nguoiGui) || daXoa(xpid ?? gpid ?? g.pid, g.nguoi) || che(g) ? DA_AN : g.nd, pid: xpid ?? gpid ?? g.pid, tt: kq ?? (gpid ? 'cho' : dau), vi: !kq && !gpid ? vi : null })); };
  const motGd = id => (Number.isSafeInteger(id) && gdDs('WHERE g.id = ?', id)[0]) || loi(404, 'Không có giao dịch này.');
  // Vi sao khong cong duoc cho nguoi nay luc nay; null la duoc. Tran, khoa, 18+ dung chung ham voi cua hang
  function vuong(p, g) {
    if (p.locked || p.loai !== 'nguoi') return 'khoa'; if (tenXoa(p.name)) return 'xoa'; // da tu xoa roi bi mo khoa nham
    return cuaHang.chanMua(p.id, dongCua(g)) ??(JSON.parse(p.w).chip + g.chip > Number.MAX_SAFE_INTEGER ? 'vi' : null);
  }
  function congChip(p, n, nguon) {
    const w = JSON.parse(p.w); if (w.chip + n > Number.MAX_SAFE_INTEGER) loi(400, 'Ví đã quá lớn.');
    w.chip += n; qt.nguon(p.id, nguon, 'chip', n);
    return { ver: putW(p, w), chip: w.chip };
  }
  // Noi duy nhat cong chip nap. Khoa chinh nr_xl giu moi giao dich chi cong mot lan
  // them: nhan vien xac nhan day la khoan chuyen THEM cua mot ma da cong (bu cho du, chuyen hai lan): moi giao dich van chi cong mot lan (nr_xl)
  function congGd(g, p, ai, lydo, them = false) {
    const chip = Math.floor(g.chip); // giao dich cu tu the le (truoc 751c97f) con phan le: vi va so chi nhan so nguyen
    const lenh = lenhCuaMa(g); // ma lenh (phai co trong nr_lenh): chot 1 lan theo ma, ke ca cong cho nguoi khac
    if (lenh) { if (!q('SELECT 1 FROM nr_macong WHERE ma = ?').get(lenh.ma)) q('INSERT INTO nr_macong(ma, gd) VALUES(?, ?)').run(lenh.ma, g.id); else if (!them) loi(409, VI.lenhDaCong); }
    q("INSERT INTO nr_xl(gd, at, ai, kq, pid, tien, chip, lydo, dv) VALUES(?, ?, ?, 'cong', ?, ?, ?, ?, ?)").run(g.id, Date.now(), ai, p.id, g.tien, chip, lydo, g.dv);
    km.daNap(p.id, chip); return congChip(p, chip, 'napgia');
  }
  // Tu cong dem chung voi mua giao ngay (cuaHang.quaLon): toi nguong lenh lon thi vao hang xem tay. The cao da qua luat nay luc tao
  cuaHang.tinhTuCong((pid, dau) => q("SELECT TOTAL(x.chip) n FROM nr_xl x JOIN nr_gd g ON g.id = x.gd WHERE (?1 IS NULL OR x.pid = ?1) AND x.at >= ?2 AND x.kq = 'cong' AND x.ai = '(tự động)' AND g.nguon <> 'the'").get(pid, dau).n);
  cuaHang.tinhHe?.(dau => ({
    tay: q("SELECT TOTAL(x.chip) n FROM nr_xl x JOIN nr_gd g ON g.id = x.gd WHERE x.at >= ? AND x.kq = 'cong' AND x.ai <> '(tự động)' AND g.nguon <> 'the'").get(dau).n + q('SELECT TOTAL(chip) n FROM nr_the WHERE at >= ?').get(dau).n,
    rut: q("SELECT TOTAL(r.chip) n FROM nr_rut r JOIN nr_rut_xl x ON x.rut = r.id WHERE x.at >= ? AND x.kq = 'duyet'").get(dau).n,
  }));
  const HE = { he: () => cuaHang.heNap(), heNguong: cuaHang.nguongHe }; // lenh tren duong nap: ca he thong cham muc thi can nguoi thu hai (phongthu.js)
  const mucSai = (k, tien) => tien < k.toiThieu || tien > k.toiDa;
  const dongCua = g => g.dv === 'dong' ? g.tien : g.chip * DONG_CU; // so dong de tinh han muc khi cong: giao dich cu con cho thi theo so chip se cap
  function khop(nd) {
    const s = chuan(nd); if (!s) return { vi: 'thieu' };
    const tat = q("SELECT id, name FROM players WHERE loai = 'nguoi'").all(), ds0 = tat.filter(p => chuan(p.name) === s);
    // Nhieu ten giong nhau khi bo dau: chi noi dung CO DAU moi chi ro duoc mot nguoi. Khong dau (ke ca viet hoa) la cach go thuong gap cua nguoi co dau, nen xem tay
    const dung = nd.toLowerCase() !== s ? ds0.filter(p => p.name === nd) : [], ds = dung.length === 1 ? dung : ds0;
    return ds.length === 1 ? { p: getPlayer(ds[0].id) } : { vi: ds.length ? 'nhieu' : 'ten' };
  }
  const themGd = o => {
    const id = Number(q('INSERT INTO nr_gd(at, ma, nguon, gui, key, tk, den, tien, chip, nd, pid, dau, vi, dv) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(Date.now(), o.ma, o.nguon, o.gui, o.key ?? null, o.tk ?? null, o.den, o.tien, o.chip, o.nd, o.pid ?? null, o.vi ? 'xem' : 'cho', o.vi ?? null, o.dv).lastInsertRowid);
    return { ...o, id };
  };
  const doiChip = (k, tien) => Math.floor(tien / k.dongNap) || loi(400, 'Số tiền quá nhỏ, chưa đổi được chip nào.'); // khong lam tron len: nap le khong duoc loi hon ti gia

  // ===== VIP: theo tong nap gia lap da cong. Khong doi ti le tra, khong thuong chip, khong hien "nap them bao nhieu nua" =====
  const tongNap = pid => q(`SELECT TOTAL(${GIA_DONG}) n FROM nr_xl WHERE pid = ? AND kq = 'cong'`).get(pid).n;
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
  // ===== Lenh nap: moi lenh co ma rieng (NAP + 6 chu). Chuyen dung ma, dung so tien, dung tai khoan thi tu cong; con lai la xem tay =====
  const LENH_HAN = 864e5, MA_LENH = 'ABCDEFGHJKLMNPQRSTUVWXYZ', TTL = { cho: 'Chờ chuyển tiền', cong: 'Đã cộng chip', congKhac: 'Đã cộng cho người khác', xem: 'Cần xem tay', tuchoi: 'Từ chối', huy: 'Đã hủy', het: 'Hết hạn' };
  // Lenh kem tai khoan nhan va ket qua, va moi giao dich mang ma cua chung (gd, moi nhat truoc; bo qua the cao): doc MOT lan roi gom theo ma
  const lenhDoc = (dk, ...a) => {
    const ds = q(`SELECT l.*, t.ten tkTen, t.so tkSo, x.kq xkq, x.gd xgd, x.lydo xlydo FROM nr_lenh l LEFT JOIN nr_tk t ON t.id = l.tk LEFT JOIN nr_lenh_xl x ON x.lenh = l.id ${dk}`).all(...a).map(l => ({ ...l, gd: [] })), theo = new Map(ds.map(l => [l.ma, l]));
    if (ds.length) for (const g of q(`SELECT ${MA_SQL('g.nd')} ma, g.gui, x.kq, x.pid, x.chip, x.lydo FROM nr_gd g LEFT JOIN nr_xl x ON x.gd = g.id WHERE g.nguon <> 'the' AND ${MA_SQL('g.nd')} IN (SELECT value FROM json_each(?)) ORDER BY g.id DESC`).all(JSON.stringify([...theo.keys()]))) theo.get(g.ma).gd.push(g);
    return ds;
  };
  // Chip thuc nhan cua lenh: tong moi giao dich mang ma do da cong cho chinh nguoi lenh (ke ca chuyen them). Nguoi khac duoc cong thi bang 0
  const nhanLenh = l => l.gd.reduce((n, g) => n + (g.kq === 'cong' && g.pid === l.pid ? g.chip : 0), 0);
  const lenhTT = (l, now = Date.now()) => {
    if (nhanLenh(l) > 0) return 'cong'; // da vao vi chu lenh: truoc do tu choi, huy hay cong cho nguoi khac cung khong doi
    if (l.xkq) return l.xkq === 'cong' ? 'congKhac' : l.xgd != null ? 'tuchoi' : 'huy'; // congKhac: cong cho nguoi khac, khong ghi ten. xgd: nhan vien tu choi giao dich cua lenh nay; rong: nguoi choi tu huy
    const sau = l.gd.find(g => g.gui === l.pid);
    if (sau) return sau.kq === 'tuchoi' ? 'tuchoi' : sau.kq === 'cong' ? 'congKhac' : 'xem'; // chuyen dung ma nhung sai: cho nhan vien xem
    return l.han <= now ? 'het' : 'cho';
  };
  const lenhXem = l => { const tt = lenhTT(l); return { id: l.id, at: l.at, ma: l.ma, tien: l.tien, chip: l.chip, nhan: nhanLenh(l), han: l.han, tk: { id: l.tk, ten: l.tkTen ?? '', so: l.tkSo ?? '' }, tt, ttTen: TTL[tt],
    lydo: tt === 'tuchoi' ? l.xlydo ?? l.gd.find(g => g.gui === l.pid && g.kq)?.lydo ?? null : null }; }; // ly do ghi o lenh, hoac o giao dich da tu choi (lenh cu)
  const lenhMot = id => lenhXem(lenhDoc('WHERE l.id = ?', id)[0]);
  const lenhDs = pid => lenhDoc('WHERE l.pid = ? ORDER BY l.id DESC LIMIT 50', pid).map(lenhXem);
  const lenhCua = (pid, id) => (Number.isSafeInteger(id) && q('SELECT * FROM nr_lenh WHERE id = ? AND pid = ?').get(id, pid)) || loi(404, 'Không có lệnh nạp này.');
  // Cong mot giao dich mang dung ma lenh (tu cong hoac cong tay): lenh do xong, khong cong them lan nua
  // Lenh co ma khop noi dung giao dich (pid: chi lenh cua nguoi do, khong thi moi ma)
  const lenhCuaMa = (g, pid) => { const ma = maGoc(g); if (!MA_RE.test(ma)) return null; return pid === undefined ? q('SELECT * FROM nr_lenh WHERE ma = ?').get(ma) ?? null : q('SELECT * FROM nr_lenh WHERE ma = ? AND pid = ?').get(ma, pid) ?? null; };
  // Nd goc tu nr_gd: g.nd co the da che thanh "(đã ẩn)" khi nguoi gui da xoa tai khoan, nen khong dung g.nd de khop ma lenh
  // The cao (nguon 'the') thi nd la ten nguoi choi, khong bao gio la ma lenh
  const maGoc = g => { const r = q('SELECT nd, nguon FROM nr_gd WHERE id = ?').get(g.id); return r && r.nguon !== 'the' ? CHUAN_MA(r.nd) : ''; };
  // Da cong mot lan cho ma lenh cua giao dich nay: lenh co ket qua cong, hoac giao dich nao cung ma da cong (ke ca lenh da huy hay tu choi)
  const daCongMa = g => { const l = lenhCuaMa(g); return !!l && !!q('SELECT 1 FROM nr_macong WHERE ma = ?').get(l.ma); };
  const lenhKhop = (g, ai, lydo) => { const l = lenhCuaMa(g); if (l && !q('SELECT 1 FROM nr_lenh_xl WHERE lenh = ?').get(l.id)) q("INSERT INTO nr_lenh_xl(lenh, at, ai, kq, gd, lydo) VALUES(?, ?, ?, 'cong', ?, ?)").run(l.id, Date.now(), ai, g.id, lydo); };
  const nganDs = () => q('SELECT ten FROM nr_tk WHERE bat = 1 AND xoa = 0 GROUP BY ten ORDER BY MIN(id)').all().map(x => x.ten);
  // Chia tai khoan trong ngan: tai khoan co it lenh dang cho nhat truoc, bang nhau thi lay so nho hon
  const chonTk = ngan => q(`SELECT t.id FROM nr_tk t WHERE t.bat = 1 AND t.xoa = 0 AND t.ten = ? ORDER BY (SELECT COUNT(*) FROM nr_lenh l WHERE l.tk = t.id AND ${LENH_MO}), t.id LIMIT 1`).get(ngan, Date.now())?.id ?? null;
  const maLenhMoi = () => 'NAP' + Array.from({ length: 6 }, () => MA_LENH[crypto.randomInt(MA_LENH.length)]).join('');
  const dangLenh = pid => q(`SELECT COUNT(*) n FROM nr_lenh l WHERE l.pid = ? AND ${LENH_MO}`).get(pid, Date.now()).n;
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
  // Khuyen mai tao truoc luc len dong tinh theo chip cu (100 xu = tiGia chip). he: so chip moi cho 1 chip cu, cung ti le XU_TRAN voi han muc va muc nap. null: DB tao moi bang dong, khong co gi de doi
  // moc-dong co the ghi muon hon luc len dong (ban bf016cc chua ghi moc), nen lay dau vet dong som nhat. tiGia mat khi luu cau hinh dong thi doc lai tu nhat ky
  const doiCu = () => {
    if (!cuaHang.moc || q("SELECT dflt_value d FROM pragma_table_info('ch_nguoi') WHERE name = 'ngay'").get()?.d !== '2000') return null;
    const CAU_NK = "action = 'Đổi cấu hình nạp, rút, VIP (giả lập)'", dau = [...['nr_gd', 'nr_xl', 'nr_rut', 'nr_the', 'ch_don'].map(b => `SELECT at FROM ${b} WHERE dv = 'dong'`), 'SELECT at FROM nr_lenh', `SELECT at FROM audit WHERE ${CAU_NK} AND (detail LIKE '%dongNap: %' OR detail LIKE '%donvi: %')`];
    const moc = Math.min(cuaHang.moc, q(`SELECT MIN(at) n FROM (${dau.join(' UNION ALL ')})`).get().n ?? Infinity), k = JSON.parse(q('SELECT json FROM nr_cau').get()?.json ?? '{}');
    const nk = () => q(`SELECT detail FROM audit WHERE ${CAU_NK} AND at < ? ORDER BY id DESC`).all(moc).map(x => /(?:^|; )tiGia: \d+ → (\d+)/.exec(x.detail)?.[1]).find(Boolean);
    return { moc, he: 100 * XU_TRAN / CAU.dongNap / (Number(k.donvi === 'dong' ? nk() : k.tiGia) || 10000) };
  };
  const km = KN.gan({ store, Err, lim, player, admin, reason, getPlayer, qt, bao, dung, congChip, viec, dk, doiCu }); // khuyen mai nap va chong bao khuyen mai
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
    if (rut > nap) loi(400, `Đồng nhận khi rút (${so(rut)} đ cho 1 chip) cao hơn đồng khi nạp (${so(nap)} đ): rút sẽ lời hơn nạp.`);
    const g = goiHon(goi, rut); if (g) loi(400, `${g.ten} cho ${so(g.chip)} chip với ${dong(g.gia, 'dong')}: mua rồi rút sẽ lời. Đồng khi rút tối đa ${so(Math.floor(g.gia / g.chip))} đ cho 1 chip.`);
  }

  const routes = {
    ...km.routes,
    // ---------- Nguoi choi ----------
    'GET /api/nr': player(0, c => {
      const p = c.player, k = cau(), n = cuaHang.nguoi(p.id), s = chuan(p.name), maCua = new Set(q('SELECT ma FROM nr_lenh WHERE pid = ?').all(p.id).map(x => x.ma));
      return {
        ten: p.name, uid: p.id, ver: p.ver, chip: JSON.parse(p.w).chip, tuoi: !!n.tuoi, tuKhoa: n.khoa_den > Date.now() ? n.khoa_den : 0, khoaCuoc: dangKhoa(q, p.id), khoaQt: !!n.khoa_qt, han: { ngay: n.ngay, thang: n.thang }, daMua: cuaHang.daMua(p.id),
        ngan: nganDs(), lenh: lenhDs(p.id), tk: q('SELECT id, ten, so FROM nr_tk WHERE bat = 1 AND xoa = 0 ORDER BY id').all(), trungTen: q("SELECT name FROM players WHERE loai = 'nguoi'").all().filter(x => chuan(x.name) === s).length > 1,
        muc: { dongNap: k.dongNap, dongRut: k.dongRut, toiThieu: k.toiThieu, toiDa: k.toiDa, ds: k.muc, rutMin: k.rutMin, rutNgay: k.rutNgay, rutDa: rutHomNay(p.id) }, dk: dk.cua(p.id), km: km.cuaNguoi(p, c.req), nhan: nhanCua(p.id),
        // Giao dich chua ro cua ai thi chi nguoi da bam chuyen thay
        gd: gdLay(50, 'WHERE COALESCE(x.pid, y.pid, g.pid) = ?1 OR (g.gui = ?1 AND COALESCE(x.pid, y.pid, g.pid) IS NULL)', p.id).map(g => ({ id: g.id, at: g.at, ma: g.ma, nguon: g.nguon, tien: g.tien, dv: g.dv, chip: g.chip, tt: g.tt, ttTen: TT[g.tt], den: g.den, nd: g.gui === p.id ? g.nd : null, lenh: g.gui === p.id && maCua.has(CHUAN_MA(g.nd)) ? CHUAN_MA(g.nd) : null, vi: g.vi && VI[g.vi], lydo: g.tt === 'tuchoi' ? g.lydo : null })), // nd (noi dung) chi tra cho nguoi gui: nguoi nhan khong thay ghi chu cua nguoi khac. lenh: ma lenh cua chinh giao dich nay (cung quy tac ma voi may chu), de app gom dung lenh
        rut: rutDs('WHERE r.pid = ?', p.id).slice(0, 50).map(r => ({ id: r.id, at: r.at, chip: r.chip, tien: r.tien, dv: r.dv, den: r.den, tt: r.tt, ttTen: TTR[r.tt], lydo: r.tt === 'tuchoi' ? r.lydo : null })),
        tong: tongNap(p.id), vip: vipCong(vip(p.id)), hang: HANG.map((h, i) => ({ ma: h.ma, ten: h.ten, tu: k.vip[h.ma], quyen: quyenLoi(i) })),
      };
    }),
    'GET /api/nr/vip': player(0, c => ({ vip: vipCong(vip(c.player.id)) })),
    // App ngan hang gia lap: sao ke cua chinh phien dang mo
    'GET /api/nr/nganhang': player(0, c => ({
      ten: c.player.name, uid: c.player.id, tk: q('SELECT id, ten, so FROM nr_tk WHERE bat = 1 AND xoa = 0 ORDER BY id').all(),
      ds: [...gdLay(50, "WHERE g.gui = ? AND g.nguon = 'nganhang'", c.player.id).map(({ at, ma, den, tien, dv, nd }) => ({ at, ma, den, tien, dv, nd, chieu: 'di' })),
        ...rutDs('WHERE r.pid = ?', c.player.id).filter(r => r.tt === 'duyet').slice(0, 50).map(r => ({ at: r.xlLuc, ma: r.ma, den: r.den, tien: r.tien, dv: r.dv, nd: 'OMEGAVI DEV', chieu: 'den' }))].sort((a, b) => b.at - a.at).slice(0, 50),
    })),
    'POST /api/nr/nap': player(512, c => {
      truong(c, ['uid', 'key', 'ngan', 'tien']); dung(c);
      const key = khoaGui(c.body.key), { ngan, tien } = c.body, pid = c.player.id, k = cau();
      const cu = q('SELECT l.id, l.tien, t.ten FROM nr_lenh l LEFT JOIN nr_tk t ON t.id = l.tk WHERE l.pid = ? AND l.key = ?').get(pid, key);
      // Ten khong con trong danh sach (quan tri vua doi ten): van la gui lai lenh cu
      if (cu && (cu.tien !== tien || cu.ten !== ngan && nganDs().includes(ngan))) loi(409, 'Khóa này đã dùng cho lệnh khác, không áp dụng.');
      if (cu) return { trung: true, lenh: lenhMot(cu.id) }; // gui lai cung khoa: tra lenh cu, khong tao them
      if (typeof ngan !== 'string' || !nganDs().includes(ngan)) loi(400, 'Chọn ngân hàng giả lập đang nhận.');
      if (!nguyen(tien, k.toiThieu, k.toiDa)) loi(400, `Mỗi lần nạp từ ${so(k.toiThieu)} đ đến ${so(k.toiDa)} đ.`);
      const chip = doiChip(k, tien), v = vuong(c.player, { tien, chip, dv: 'dong' }); if (v) loi(400, VI[v]);
      if (dangLenh(pid) >= 5) loi(400, 'Đang có 5 lệnh nạp chưa xong. Chuyển tiền hoặc hủy bớt rồi nạp tiếp.');
      baoTri(); lim.take(`nrl:${pid}`, 20, 600000);
      const tkId = chonTk(ngan); if (tkId === null) loi(400, 'Ngân hàng này chưa có tài khoản nhận đang bật.');
      let id = null;
      for (let i = 0; i < 5 && id === null; i++) { const ma = maLenhMoi(); if (q('SELECT 1 FROM nr_lenh WHERE ma = ?').get(ma)) continue; try { id = Number(q('INSERT INTO nr_lenh(at, pid, key, tk, tien, chip, ma, han) VALUES(?, ?, ?, ?, ?, ?, ?, ?)').run(Date.now(), pid, key, tkId, tien, chip, ma, Date.now() + LENH_HAN).lastInsertRowid); } catch (e) { const d = q('SELECT id FROM nr_lenh WHERE pid = ? AND key = ?').get(pid, key); if (d) return { trung: true, lenh: lenhMot(d.id) }; throw e; } }
      if (id === null) loi(503, 'Chưa tạo được mã lệnh, thử lại.');
      return { trung: false, lenh: lenhMot(id) };
    }),
    'POST /api/nr/lenh': player(256, c => { dung(c); return { lenh: lenhMot(lenhCua(c.player.id, c.body.id).id) }; }),
    'POST /api/nr/lenh/huy': player(256, c => {
      dung(c); const l = lenhCua(c.player.id, c.body.id);
      if (lenhMot(l.id).tt !== 'cho') loi(409, 'Lệnh này không còn chờ chuyển tiền.');
      q("INSERT INTO nr_lenh_xl(lenh, at, ai, kq, gd, lydo) VALUES(?, ?, '(người chơi)', 'huy', NULL, 'Người chơi hủy')").run(l.id, Date.now());
      return { lenh: lenhMot(l.id) };
    }),
    // Chuyen khoan gia. Ma lenh nap (NAP + 6 chu) khop dung nguoi, so tien, tai khoan thi tu cong; sai mot diem thi xem tay. Ten tai khoan khong con tu cong
    'POST /api/nr/chuyen': player(1024, c => {
      truong(c, ['uid', 'key', 'tk', 'tien', 'nd']); dung(c);
      // Bo ky tu NUL ngay khi nhan: SQLite cat chuoi tai NUL khi doc lai, nen mot noi dung co NUL phai duoc luu y nhu ban khong co NUL
      // Bo ky tu NUL ngay khi nhan (cung luat voi chuan hoa ma): SQLite cat chuoi tai NUL khi doc lai, nen noi dung co NUL phai thanh dung noi dung luu
      const key = khoaGui(c.body.key), { tien } = c.body, nd = typeof c.body.nd === 'string' ? c.body.nd.normalize('NFKC').replace(/\0/g, '').trim() : loi(400, 'Dữ liệu không hợp lệ'), k = cau();
      if (!nguyen(tien, 1, TRAN.ngay)) loi(400, `Số tiền từ 1 đ đến ${so(TRAN.ngay)} đ.`);
      if (nd.length > 100) loi(400, 'Nội dung tối đa 100 ký tự.');
      if (coSoThe(nd)) loi(400, 'Đừng gửi số thẻ hay thông tin trả tiền. Hãy xóa dãy số đó rồi gửi lại.');
      const cu = q('SELECT id, ma, tk, tien, nd FROM nr_gd WHERE gui = ? AND key = ?').get(c.player.id, key);
      if (cu) { if (cu.tk !== c.body.tk || cu.tien !== tien || cu.nd !== nd) loi(409, 'Khóa này đã dùng cho lệnh khác, không áp dụng.'); const { tt, pid } = motGd(cu.id); return { ma: cu.ma, trung: true, ...(!pid || pid === c.player.id ? { tt, ttTen: TT[tt] } : {}) }; } // trang thai that cua lenh cu; giao dich da gan cho nguoi khac thi khong cho biet (nhu GET nr)
      const maNd = CHUAN_MA(nd), lenh = MA_RE.test(maNd) ? q('SELECT * FROM nr_lenh WHERE ma = ?').get(maNd) : null;
      if (!lenh && coDaySo(nd) && !q("SELECT 1 FROM players WHERE name = ? AND loai = 'nguoi'").get(nd)) loi(400, 'Nội dung có dãy số dài giống số tài khoản hay số điện thoại. Hãy xóa dãy số đó, chỉ ghi tên tài khoản.');
      const tk = motTk(c.body.tk); baoTri(); lim.take(`nrc:${c.player.id}`, 60, 60000);
      const xl = lenh && q('SELECT kq FROM nr_lenh_xl WHERE lenh = ?').get(lenh.id);
      // Chip chot luc tao lenh chi dung khi lenh con hieu luc va dung so tien. Lenh da huy, het han thi theo ti gia hien tai (xem tay), khong giu chip cu
      const chot = !!lenh && !xl && lenh.han > Date.now() && lenh.tien === tien;
      const x = lenh ? null : khop(nd), g = { ma: 'GL' + crypto.randomBytes(6).toString('hex').toUpperCase(), nguon: 'nganhang', gui: c.player.id, key, tk: tk.id, den: `${tk.ten} ${tk.so}`, tien, nd, chip: chot ? lenh.chip : doiChip(k, tien), pid: lenh ? lenh.pid : x.p?.id, dv: 'dong' };
      if (lenh) {
        const daCong = !!q('SELECT 1 FROM nr_macong WHERE ma = ?').get(lenh.ma); // ma da cong (tu dong hay tay, ke ca cho nguoi khac)
        g.vi = daCong || xl?.kq === 'cong' ? 'lenhDaCong' : xl ? 'lenhHuy' : lenh.han <= Date.now() ? 'lenhHet' : lenh.pid !== c.player.id ? 'nguoiKhac' : lenh.tk !== tk.id ? 'saiTk' : lenh.tien !== tien ? 'saiTien' : null;
        if (!g.vi && !tk.bat) g.vi = 'tkTat';
        if (!g.vi) g.vi = vuong(c.player, g) ?? (k.tuDong && cuaHang.quaLon(c.player.id, g.chip) ? 'lon' : null);
      } else g.vi = x.vi ?? 'chiTen';
      const da = themGd(g);
      if (lenh && !g.vi && k.tuDong) { congGd(da, c.player, '(tự động)', 'Khớp mã lệnh nạp, số tiền và tài khoản'); lenhKhop(da, '(tự động)', 'Khớp mã lệnh nạp'); }
      return { ma: g.ma, trung: false };
    }),
    'POST /api/nr/the': player(512, c => {
      truong(c, ['uid', 'ma']); dung(c);
      const ma = typeof c.body.ma === 'string' ? c.body.ma.trim().toUpperCase() : '', pid = c.player.id, k = cau();
      if (!/^GIA(-[A-Z2-9]{4}){3}$/.test(ma)) loi(400, 'Chỉ nhận mã thẻ cào giả lập có tiền tố GIA-. Đừng nhập mã thẻ thật.');
      const t = q('SELECT * FROM nr_the WHERE ma = ?').get(ma), cu = t && q('SELECT id FROM nr_gd WHERE ma = ?').get(`THE-${t.seri}`);
      if (cu) { const g = motGd(cu.id); if (g.gui === pid) return { trung: true, tt: g.tt, ttTen: TT[g.tt] }; }
      baoTri(); lim.take(`nrt:${pid}`, 20, 600000); // truoc khi noi ma dung hay sai: van chan do ma
      if (!t || cu) loi(400, 'Mã thẻ giả lập không đúng hoặc đã dùng.');
      const g = { ma: `THE-${t.seri}`, nguon: 'the', gui: pid, den: 'Thẻ cào giả lập', tien: t.tien, chip: t.chip, nd: c.player.name, pid, dv: t.dv }, v = (t.dv === 'dong' && mucSai(k, t.tien)) ? 'muc' : vuong(c.player, g);
      if (v) loi(400, VI[v]); // chua dung toi the: con nap lai duoc khi het vuong
      const da = themGd(g); if (k.tuDong) congGd(da, c.player, '(tự động)', 'Thẻ cào giả lập');
      return { trung: false, tt: k.tuDong ? 'cong' : 'cho' };
    }),
    'POST /api/nr/rut': player(512, c => {
      truong(c, ['uid', 'ver', 'key', 'chip', 'nh']); dung(c);
      const key = khoaGui(c.body.key), { chip, nh } = c.body, pid = c.player.id, k = cau(), cu = q('SELECT id, chip, nh FROM nr_rut WHERE pid = ? AND key = ?').get(pid, key);
      if (cu) { if (cu.chip !== chip || cu.nh !== nh) loi(409, 'Khóa này đã dùng cho lệnh khác, không áp dụng.'); const { tt } = motRut(cu.id); return { trung: true, id: cu.id, tt, ttTen: TTR[tt], ver: c.player.ver, chip: JSON.parse(c.player.w).chip }; }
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
      const id = Number(q("INSERT INTO nr_rut(at, pid, key, chip, tien, nh, den, dv) VALUES(?, ?, ?, ?, ?, ?, ?, 'dong')").run(Date.now(), pid, key, chip, Math.floor(chip * k.dongRut), nh, `${den.ten} ${den.so}`).lastInsertRowid);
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
        dem: { lenh: q(`SELECT COUNT(*) n FROM nr_lenh l WHERE ${LENH_MO}`).get(Date.now()).n, cho: tat.filter(g => g.tt === 'cho').length, xem: tat.filter(g => g.tt === 'xem').length, rut: rut.filter(r => r.tt === 'cho').length },
        lenhCho: q(`SELECT l.id, l.at, l.ma, l.tien, l.chip, l.han, l.pid, p.name nguoi, t.ten || ' ' || t.so den FROM nr_lenh l LEFT JOIN players p ON p.id = l.pid LEFT JOIN nr_tk t ON t.id = l.tk WHERE ${LENH_MO} ORDER BY l.id DESC`).all(Date.now()).filter(x => !s || [x.nguoi ?? '', x.ma, x.den ?? ''].some(v => boDau(v).includes(s))).slice(0, 200), // loc truoc roi moi cat
        gd: loc(tat, f('tt')).filter(g => !f('nguon') || g.nguon === f('nguon')).slice(0, 200).map(them).map(g => g.tt !== 'cong' && g.tt !== 'tuchoi' && daCongMa(g) ? { ...g, daCong: true } : g), rut: loc(rut, f('ttRut')).slice(0, 200).map(them),
        tk: q('SELECT id, ten, so, bat FROM nr_tk WHERE xoa = 0 ORDER BY id').all().map(t => ({ ...t, dau: dauTk(t) })),
        doiSoat: { nap: cong, soNap: soNguon('napgia'), rut: giu, soRut: -soNguon('rutgia') || 0, lech: cong - soNguon('napgia') + giu + soNguon('rutgia') },
        // Ma the chua dung la thu nap duoc: chi Chu thay
        the: chu ? q("SELECT t.seri, t.ma, t.tien, t.chip, t.dv, t.at, t.ai, p.name nguoi FROM nr_the t LEFT JOIN nr_gd g ON g.ma = 'THE-' || t.seri LEFT JOIN players p ON p.id = g.gui ORDER BY t.seri DESC LIMIT 100").all() : null,
        vip: q(`SELECT x.pid id, p.name ten, TOTAL(${GIA_DONG}) tong, v.nv FROM nr_xl x JOIN players p ON p.id = x.pid LEFT JOIN nr_vip v ON v.pid = x.pid WHERE x.kq = 'cong' GROUP BY x.pid ORDER BY tong DESC LIMIT 200`).all().map(x => ({ ...x, hang: h(x.id) })).filter(x => x.hang),
        nv: ql ? nhanVien(q) : [], // ten quan tri: chi nguoi doi duoc nhan vien phu trach
      };
    }),
    'GET /api/admin/nr/nguoi': viec(XEM, c => { // tra cuu mot nguoi choi: lenh dang cho, giao dich, lenh rut, hang
      const ma = c.query.get('pid'), p = ma && Number.isSafeInteger(Number(ma)) ? getPlayer(Number(ma)) : tenNguoi(c.query.get('ten') || '');
      return { pid: p.id, ten: p.name, lenh: lenhDs(p.id), gd: gdLay(100, 'WHERE COALESCE(x.pid, y.pid, g.pid) = ?1 OR (g.gui = ?1 AND COALESCE(x.pid, y.pid, g.pid) IS NULL)', p.id), rut: rutDs('WHERE r.pid = ?', p.id).slice(0, 100), tong: tongNap(p.id), vip: vipCong(vip(p.id)) };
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
      // Ma da cong (tu cong hoac cong tay truoc): khong cong tiep neu nhan vien chua xac nhan them (them = true). Tu cong thi khong bao gio cong lan hai
      if (c.body.them !== true && daCongMa(g)) loi(409, VI.lenhDaCong); // theo ma, khong theo trang thai lenh: ma da cong thi phai xac nhan la khoan chuyen them
      const p = getPlayer(g.pid), v = vuong(p, g); if (v) loi(400, `Không cộng được. ${VI[v]}`);
      congGd(g, p, c.admin.name, r, c.body.them === true); lenhKhop(g, c.admin.name, r);
      audit(c.admin.name, 'Cộng nạp bằng tay (giả lập)', `${g.ma}: ${p.name} (#${p.id}) +${so(g.chip)} chip, ${dong(g.tien, g.dv)}. Lý do: ${r}`);
      return { chip: g.chip };
    }, { dem: (c, r) => r.chip, lenh: { ...HE, so: (c, r) => r.chip, nguong: NGUONG_CHIP, nhan: c => `p:${motGd(c.body.gd).pid}`, mota: c => { const g = motGd(c.body.gd); return `Cộng nạp giả lập ${g.ma} cho ${g.nguoi}${c.body.them === true && daCongMa(g) ? ' (khoản chuyển thêm của mã lệnh đã cộng)' : ''}`; } } }),
    'POST /api/admin/nr/tuchoi': viec(CS, c => {
      const g = motGd(c.body.gd), r = reason(c);
      if (g.tt === 'cong' || g.tt === 'tuchoi') loi(409, 'Giao dịch này đã xử lý rồi.');
      q("INSERT INTO nr_xl(gd, at, ai, kq, pid, tien, chip, lydo, dv) VALUES(?, ?, ?, 'tuchoi', ?, ?, 0, ?, ?)").run(g.id, Date.now(), c.admin.name, g.pid, g.tien, r, g.dv);
      // Tu choi dong lenh nap cua nguoi gui: lenh khong con chiem suat, nguoi choi thay ly do (lenhTT)
      const lk = lenhCuaMa(g, g.gui); if (lk && !q('SELECT 1 FROM nr_lenh_xl WHERE lenh = ?').get(lk.id)) q("INSERT INTO nr_lenh_xl(lenh, at, ai, kq, gd, lydo) VALUES(?, ?, ?, 'huy', ?, ?)").run(lk.id, Date.now(), c.admin.name, g.id, r);
      audit(c.admin.name, 'Từ chối giao dịch nạp (giả lập)', `${g.ma}${g.nguoi ? ` của ${g.nguoi}` : ''}, ${dong(g.tien, g.dv)}. Lý do: ${r}`);
      return {};
    }),
    'POST /api/admin/nr/rut': viec(CS, c => {
      const l = motRut(c.body.id), r = reason(c); if (typeof c.body.duyet !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      if (c.body.duyet && l.tt === 'cho') km.vuongDuyet(l.pid);
      xongRut(l, c.body.duyet ? 'duyet' : 'tuchoi', c.admin.name, r);
      audit(c.admin.name, c.body.duyet ? 'Duyệt rút (giả lập)' : 'Từ chối rút (giả lập)', `${l.ma} của ${l.nguoi ?? '#' + l.pid}: ${so(l.chip)} chip${c.body.duyet ? '' : ', đã trả chip'}. Lý do: ${r}`);
      return {};
    }, { lenh: { ...HE, so: c => c.body.duyet ? motRut(c.body.id).chip : 0, nguong: NGUONG_CHIP, nhan: c => `r:${motRut(c.body.id).pid}`, mota: c => { const l = motRut(c.body.id); return `Duyệt rút giả lập ${l.ma} của ${l.nguoi}`; } } }),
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
      if (!nguyen(x.dongNap, TI_GIA.min, TI_GIA.max) || !nguyen(x.dongRut, TI_GIA.min, TI_GIA.max)) loi(400, `Đồng cho 1 chip từ ${so(TI_GIA.min)} đến ${so(TI_GIA.max)} đ.`);
      kiemRut(x.dongRut, x.dongNap, cuaHang.goiDs());
      // Tang dong khi rut (rut loi hon): chan neu con the, giao dich, don mua da chot dong cu thap hon muc moi. Ha thi khong can xet
      if (x.dongRut > cau().dongRut) {
        const the = q(`SELECT seri, tien * 1.0 / chip gia FROM nr_the WHERE dv = 'dong' AND ${CHUA_DUNG} ORDER BY gia ASC LIMIT 1`).get();
        if (the && the.gia < x.dongRut) loi(400, `Thẻ seri ${the.seri} chưa dùng đã chốt ${so(Math.floor(the.gia))} đ cho 1 chip: nạp thẻ rồi rút sẽ lời. Đồng khi rút không được cao hơn mức đó.`);
        const gd = q("SELECT g.ma, g.tien * 1.0 / g.chip gia FROM nr_gd g WHERE g.dv = 'dong' AND NOT EXISTS (SELECT 1 FROM nr_xl x WHERE x.gd = g.id) ORDER BY gia ASC LIMIT 1").get();
        if (gd && gd.gia < x.dongRut) loi(400, `Giao dịch ${gd.ma} chưa xử lý đã chốt ${so(Math.floor(gd.gia))} đ cho 1 chip: cộng rồi rút sẽ lời. Cộng hoặc từ chối giao dịch đó trước, hoặc giữ đồng khi rút không cao hơn mức đó.`);
        // Lenh con mo (chua co ket qua, chua het han) chot chip theo ti gia luc tao: chuyen dung ma thi cong dung chip do
        const lenh = q(`SELECT l.ma, l.tien * 1.0 / l.chip gia FROM nr_lenh l WHERE ${LENH_CON} ORDER BY gia ASC LIMIT 1`).get(Date.now());
        if (lenh && lenh.gia < x.dongRut) loi(400, `Lệnh nạp ${lenh.ma} chưa xong đã chốt ${so(Math.floor(lenh.gia))} đ cho 1 chip: chuyển đúng mã rồi rút sẽ lời. Hủy lệnh đó hoặc chờ hết hạn trước, hoặc giữ đồng khi rút không cao hơn mức đó.`);
        const don = q("SELECT d.id, d.gia * 1.0 / d.chip ti FROM ch_don d WHERE d.dv = 'dong' AND d.dau = 'cho' AND NOT EXISTS (SELECT 1 FROM ch_xl x WHERE x.don = d.id) ORDER BY ti ASC LIMIT 1").get();
        if (don && don.ti < x.dongRut) loi(400, `Đơn #${don.id} ở cửa hàng đang chờ đã chốt ${so(Math.floor(don.ti))} đ cho 1 chip: giao rồi rút sẽ lời. Giao hoặc hủy đơn đó trước, hoặc giữ đồng khi rút không cao hơn mức đó.`);
      }
      if (!nguyen(x.toiDa, 1, TRAN.ngay) || !nguyen(x.toiThieu, x.dongNap, x.toiDa)) loi(400, `Mức nạp một lần từ ${so(x.dongNap)} đ đến ${so(TRAN.ngay)} đ, tối thiểu không quá tối đa.`);
      if (!Array.isArray(x.muc) || !x.muc.length || x.muc.length > 8 || !x.muc.every((n, i) => nguyen(n, x.toiThieu, x.toiDa) && (!i || n > x.muc[i - 1]))) loi(400, 'Cần từ 1 đến 8 mức gợi ý, tăng dần, nằm trong mức một lần.');
      if (!nguyen(x.rutNgay, 1, 1e9) || !nguyen(x.rutMin, 1, x.rutNgay)) loi(400, 'Mức rút không hợp lệ: tối thiểu từ 1 chip và không quá mức tối đa mỗi ngày.');
      const tranKy = dk.cau(); for (const [ten, n] of [['tuần', tranKy.rutTuan], ['tháng', tranKy.rutThang]]) if (n && x.rutMin > n) loi(400, `Mức rút tối thiểu cao hơn trần rút mỗi ${ten} (${so(n)} chip): không ai rút được.`);
      if (!nguong.every((n, i) => nguyen(n, 1, VIP_MAX) && (!i || n > nguong[i - 1]))) loi(400, 'Ngưỡng VIP phải tăng dần.');
      const cu = cau(), moi = { donvi: 'dong', tuDong: x.tuDong, dongNap: x.dongNap, dongRut: x.dongRut, toiThieu: x.toiThieu, toiDa: x.toiDa, muc: x.muc, rutMin: x.rutMin, rutNgay: x.rutNgay, vip: Object.fromEntries(HANG.map((h, i) => [h.ma, nguong[i]])) };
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
      const { tien, n, dongNap } = c.body, k = cau(), CHU_THE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      if (!nguyen(n, 1, 50) || !nguyen(tien, k.toiThieu, k.toiDa)) loi(400, 'Mỗi lần tạo 1 đến 50 thẻ, mệnh giá nằm trong mức nạp một lần.');
      if (dongNap !== k.dongNap) loi(409, 'Đồng cho 1 chip khi nạp vừa đổi. Tải lại trang rồi tạo thẻ.'); // lenh cho nguoi thu hai cung dung o day: duyet dung so chip da xin
      const chip = doiChip(k, tien);
      const ds = Array.from({ length: n }, () => 'GIA' + Array.from({ length: 3 }, () => '-' + Array.from({ length: 4 }, () => CHU_THE[crypto.randomInt(CHU_THE.length)]).join('')).join(''));
      for (const ma of ds) q("INSERT INTO nr_the(ma, tien, chip, at, ai, dv) VALUES(?, ?, ?, ?, ?, 'dong')").run(ma, tien, chip, Date.now(), c.admin.name);
      audit(c.admin.name, 'Tạo thẻ cào giả lập', `${n} thẻ, mỗi thẻ ${dong(tien, 'dong')}, ${so(chip)} chip`); // khong ghi ma the vao nhat ky
      return { ds };
    }, { lenh: { ...HE, so: c => c.body.n * doiChip(cau(), c.body.tien), nguong: NGUONG_CHIP, nhan: () => 'the', tenNhan: 'mọi thẻ cào giả lập', mota: c => `Tạo ${c.body.n} thẻ cào giả lập, mỗi thẻ ${so(c.body.tien)} đ` } }), // tao the la tao chip: khong tinh thi Chu lach duoc nguoi thu hai
  };
  cuaHang.tinhThem((pid, tu) => q(`SELECT at, CASE WHEN dv = 'dong' THEN tien WHEN at < ${cuaHang.moc} THEN tien * ${XU_TRAN} ELSE chip * ${DONG_CU} END giaDong FROM nr_xl WHERE pid = ? AND at > ? AND kq = 'cong'`).all(pid, tu));
  cuaHang.khiDoiGoi(goi => kiemRut(cau().dongRut, cau().dongNap, goi));
  cuaHang.khiHoan(pid => { if (rutCho(q, pid)) loi(400, 'Người chơi còn lệnh rút giả lập đang chờ. Duyệt hoặc từ chối lệnh rút đó trước rồi mới hoàn đơn.'); });
  Object.assign(qt.tenTro, TEN_BAN);
  return { routes, dong: km.dong, km, vip, chanXoa: pid => { if (rutCho(q, pid)) loi(400, CHO_RUT); nhoTenXoa(store, getPlayer(pid).name, pid); }, vaoBan: (id, pid) => Object.hasOwn(BAN, id) && !!vip(pid)?.ban };
}
module.exports = { gan, dangCho, coLichSu, nhoTenXoa, BAN, CAU, HANG, TU, VI, TT, TTR, chuan, tenThat, CHUAN_MA, MA_SQL };
