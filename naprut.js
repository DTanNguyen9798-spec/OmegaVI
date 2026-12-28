// Nap, rut GIA LAP va hang VIP. CHI ban DEV (vanhanh.js goi). Khong co dong tien nao: giao dich chi sinh ra tu trang app ngan hang gia lap
// (nganhang.html, POST /api/nr/chuyen) va tu the cao gia do Chu tao. Khong goi mang, khong co cho cam nguon giao dich khac.
// Don vi: DONG (dong, so nguyen). 1 chip = dongNap dong khi nap, rut tra dongRut dong cho 1 chip. Du lieu DEV cu luu bang xu (cent USD):
// nang cap mot lan (doiDonViCu) doi chip giu nguyen, tien = chip * DONG_MAC_DINH; co dau "dv" de khong bao gio doc nham.
// Quy uoc khop lenh nap (ma, so tien, tai khoan): xem docs/nap-khop-lenh.md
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
const DONG_MAC_DINH = 1000, DONG_MIN = 100, DONG_MAX = 1000000; // 1 chip = 1.000 đ. Nap toi nguong nguoi duyet thu hai (server.js, LIM.canDuyet) thi khong tu cong
const NAP_LAN_MAX = 10000000; // mot lan nap toi da 10 trieu dong
const CAU = { tuDong: true, dongNap: DONG_MAC_DINH, dongRut: DONG_MAC_DINH, toiThieu: 10000, toiDa: NAP_LAN_MAX, muc: [50, 100, 200, 500, 1000, 2000, 5000], rutMin: 100, rutNgay: 20000, vip: { dong: 1000000, bac: 5000000, vang: 15000000, kimcuong: 40000000 } }; // dongNap: dong de duoc 1 chip khi nap. dongRut: dong tra cho 1 chip khi rut, khong cao hon dongNap. muc: chip (nut nap)
// Du lieu cu (don vi xu): mac dinh cu va he so doi (dong cho 1 xu)
const CAU_CU = { tiGia: 10000, toiThieu: 100, toiDa: 2000, muc: [100, 200, 500, 1000, 2000], rutMin: 10000, rutNgay: 500000, vip: { dong: 1000, bac: 5000, vang: 15000, kimcuong: 40000 } }, DONG_XU = 10000;
// Cau cu -> cau dong. Muc tien con o mac dinh cu thi lay mac dinh moi, Chu da chinh thi doi theo DONG_XU va kep vao khoang hop le. tuDong, rutMin, rutNgay giu nguyen
function doiCau(cu) {
  const giu = k => JSON.stringify(cu[k]) === JSON.stringify(CAU_CU[k]), kep = (v, a, b) => Math.min(b, Math.max(a, Math.round(v)));
  const toiDa = giu('toiDa') ? CAU.toiDa : kep(cu.toiDa * DONG_XU, DONG_MAC_DINH, NAP_LAN_MAX), toiThieu = giu('toiThieu') ? CAU.toiThieu : kep(cu.toiThieu * DONG_XU, DONG_MAC_DINH, toiDa);
  const trong = ds => [...new Set(ds)].filter(n => n >= Math.ceil(toiThieu / DONG_MAC_DINH) && n <= Math.floor(toiDa / DONG_MAC_DINH)).sort((a, b) => a - b).slice(0, 8);
  let muc = trong(giu('muc') ? CAU.muc : cu.muc.map(v => Math.round(v * DONG_XU / DONG_MAC_DINH)));
  if (!muc.length) muc = [Math.ceil(toiThieu / DONG_MAC_DINH)];
  return { ...CAU, tuDong: cu.tuDong ?? CAU.tuDong, toiThieu, toiDa, muc, rutMin: cu.rutMin, rutNgay: cu.rutNgay, vip: Object.fromEntries(HANG.map(h => [h.ma, cu.vip[h.ma] * DONG_XU])) };
}
const LENH_HAN = 24 * 60 * 60000, LENH_CHO_TOI_DA = 3; // lenh nap con hieu luc 24 gio; moi nguoi giu toi da 3 lenh cho chuyen tien
const NGAN_HANG = [
  { ten: 'Ngân hàng Sao Biển (giả lập)', so: ['GIA-000001', 'GIA-000002', 'GIA-000003'] }, { ten: 'Ngân hàng Trăng Vịnh (giả lập)', so: ['GIA-000004', 'GIA-000005', 'GIA-000006'] },
  { ten: 'Ví Đom Đóm (giả lập)', so: ['GIA-000007', 'GIA-000008', 'GIA-000009'] }, { ten: 'Ngân hàng Hoa Gió (giả lập)', so: ['GIA-000010', 'GIA-000011', 'GIA-000012'] }]; // 4 ngan hang hu cau, moi cai 3 tai khoan. Chi gieo them, khong ghi de thu quan tri da sua
const NHAN = NGAN_HANG.map(b => b.ten); // rut: moi ngan hang mot so nhan rieng cua nguoi choi
const TT = { cho: 'Chờ chuyển tiền', nhan: 'Đã nhận tiền, chờ xem tay', xem: 'Cần xem tay', cong: 'Đã cộng chip', tuchoi: 'Từ chối', huy: 'Đã hủy', het: 'Hết hạn' };
const TTG = { ...TT, cho: TT.nhan }; // giao dich den o trang thai cho: tien DA ve, dang cho nguoi cong
const TTR = { cho: 'Chờ duyệt, đang giữ chip', duyet: 'Đã duyệt (giả lập)', tuchoi: 'Từ chối, đã trả chip', huy: 'Đã hủy, đã trả chip' };
const VI = {
  thieu: 'Thiếu nội dung chuyển khoản.', ten: 'Nội dung chỉ có tên, không có mã lệnh nạp.', nhieu: 'Nội dung khớp nhiều tài khoản.', tkTat: 'Tài khoản nhận đang tắt.', muc: 'Số tiền ngoài mức cho phép một lần.',
  maLa: 'Mã lệnh không đúng hoặc không còn. Cần xem tay.', maLenh: 'Có mã lệnh nhưng nội dung còn chữ khác. Cần xem tay.', lenhHuy: 'Lệnh nạp này đã hủy.', lenhHet: 'Lệnh nạp này đã hết hạn.', lenhDung: 'Lệnh nạp này đã có tiền về rồi.',
  lenhSai: 'Sai số tiền, hoặc sai tài khoản nhận so với lệnh.', lenhNguoi: 'Người chuyển không phải người lập lệnh.',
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
const MA_LENH = /NAP-[A-Z2-9]{6}/; // ma lenh nap: 6 ky tu, khong co 0, 1, I, O de khong nham khi chep
const NGUOI_HUY = '(người chơi)'; // so chi ghi them: khong chep ten vao, tai khoan xoa roi thi ten khong xoa duoc nua
const NGAYCUA = t => new Date(t).toLocaleDateString('sv');

function gan({ store, Err, mine, putW, player, admin, getPlayer, reason, qt, lim, coSoThe, cuaHang, bao }) {
  const { db, q, audit } = store, loi = (s, m, them) => { throw new Err(s, m, them); }, so = n => n.toLocaleString('vi-VN'), dong = n => so(n) + ' đ';
  const chiThem = b => `CREATE TRIGGER IF NOT EXISTS ${b}_upd BEFORE UPDATE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END; CREATE TRIGGER IF NOT EXISTS ${b}_del BEFORE DELETE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END;`;
  const coTk = !!q("SELECT 1 FROM sqlite_master WHERE name = 'nr_tk'").get();
  // Dau da doi don vi la DONG trong nr_dv, ghi cung giao dich voi viec doi. Khong xet bang co hay khong: bang tao ngoai giao dich, tat may giua chung van con
  const dvCu = !q("SELECT 1 FROM sqlite_master WHERE name = 'nr_dv'").get() || !q('SELECT 1 FROM nr_dv WHERE id = 1').get();
  // nr_gd: giao dich den (dau: trang thai luc nhan, chip: theo dong/chip luc nhan, tien: dong). nr_gan: gan nguoi choi bang tay. nr_xl: ket qua cuoi
  // nr_lenh: lenh nap co ma rieng (NAP-XXXXXX), tien va chip da chot luc tao; nr_lenh_xl: chi ghi lenh bi huy. Het han tinh theo het, khong ghi
  db.exec(`CREATE TABLE IF NOT EXISTS nr_dv(id INTEGER PRIMARY KEY CHECK(id = 1), dv TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS nr_tk(id INTEGER PRIMARY KEY AUTOINCREMENT, ten TEXT NOT NULL, so TEXT NOT NULL, bat INTEGER NOT NULL DEFAULT 1, xoa INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS nr_tk_gieo(so TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS nr_lenh(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, pid INTEGER NOT NULL, key TEXT NOT NULL, ma TEXT NOT NULL UNIQUE, tk INTEGER NOT NULL, den TEXT NOT NULL, tien INTEGER NOT NULL CHECK(tien > 0), chip INTEGER NOT NULL CHECK(chip > 0), het INTEGER NOT NULL, UNIQUE(pid, key));
    CREATE INDEX IF NOT EXISTS nr_lenh_pid ON nr_lenh(pid, id);
    CREATE TABLE IF NOT EXISTS nr_lenh_xl(lenh INTEGER PRIMARY KEY, at INTEGER NOT NULL, ai TEXT NOT NULL, kq TEXT NOT NULL CHECK(kq IN ('huy')), lydo TEXT NOT NULL);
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
    ${['nr_gd', 'nr_gan', 'nr_xl', 'nr_the', 'nr_rut', 'nr_rut_xl', 'nr_lenh', 'nr_lenh_xl'].map(chiThem).join('\n')}`);
  if (!q("SELECT 1 FROM pragma_table_info('nr_gd') WHERE name = 'lenh'").get()) db.exec('ALTER TABLE nr_gd ADD COLUMN lenh INTEGER');
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS nr_gd_lenh ON nr_gd(lenh) WHERE lenh IS NOT NULL'); // mot lenh chi gan voi mot giao dich den
  db.exec(BANG_AN);
  const dk = DK.gan(store); // dieu kien cuoc cho chip thuong, tran rut tuan va thang
  if (!coTk) q('INSERT INTO nr_tk(ten, so) VALUES(?, ?)').run(NGAN_HANG[0].ten, NGAN_HANG[0].so[0]);
  // Gieo them ngan hang gia lap: chi them so tai khoan chua co trong bang va chua tung gieo. Quan tri sua hay xoa thi khong ghi de
  for (const b of NGAN_HANG) for (const so of b.so) if (!q('SELECT 1 FROM nr_tk_gieo WHERE so = ?').get(so)) {
    if (!q('SELECT 1 FROM nr_tk WHERE so = ?').get(so)) q('INSERT INTO nr_tk(ten, so) VALUES(?, ?)').run(b.ten, so);
    q('INSERT INTO nr_tk_gieo(so) VALUES(?)').run(so);
  }

  const goiHon = (goi, r) => goi.find(g => g.chip * r > g.gia); // goi cho nhieu chip hon muc: mua roi rut voi dong cho 1 chip = r la loi
  // Muc luu tu truoc khi co cau dong: cau cu (xu) bo han, dung mac dinh. Chi doc bang cau moi
  const cau = () => {
    const r = q('SELECT json FROM nr_cau').get();
    return { ...structuredClone(CAU), ...(r && JSON.parse(r.json)) };
  };
  // The tao truoc khi co cot chip: chot theo so da nap, chua nap thi theo ti gia dang dung
  // node:sqlite dua so JS vao SQL la so thuc nen phep chia phai CAST, khong thi chip le
  const suaThe = fn => store.tx(() => { db.exec('DROP TRIGGER nr_the_upd'); fn(); db.exec(chiThem('nr_the')); });
  const CHUA_DUNG = "NOT EXISTS (SELECT 1 FROM nr_gd g WHERE g.ma = 'THE-' || nr_the.seri)";
  if (!q("SELECT 1 FROM pragma_table_info('nr_the') WHERE name = 'chip'").get()) suaThe(() => {
    db.exec('ALTER TABLE nr_the ADD COLUMN chip INTEGER');
    // The cu chua co chip: da la dong thi chot theo ti gia dang dung (dong cho 1 chip). Con thoi xu (chua co nr_dv): xu x 100 = chip luc o 10.000 chip cho 1 USD
    const r = q('SELECT json FROM nr_cau').get(), dongNap = r ? JSON.parse(r.json).dongNap : DONG_MAC_DINH, quyDoi = dvCu ? 'tien * 100' : `tien * 1.0 / ${dongNap}`;
    q(`UPDATE nr_the SET chip = COALESCE((SELECT g.chip FROM nr_gd g WHERE g.ma = 'THE-' || nr_the.seri), MAX(1, CAST(${quyDoi} AS INTEGER)))`).run();
  });
  // Ban truoc da chot chip le cho the cu: the chua dung thi bo phan le
  const LE = `typeof(chip) = 'real' AND ${CHUA_DUNG}`;
  if (q(`SELECT 1 FROM nr_the WHERE ${LE}`).get()) suaThe(() => q(`UPDATE nr_the SET chip = MAX(1, CAST(chip AS INTEGER)) WHERE ${LE}`).run());
  // Du lieu DEV cu luu xu (cent USD), lam mot lan khi chua co dau trong nr_dv. Chip giu nguyen. Muc cu quy ve dong theo MOT he so DONG_XU (1 USD = 1 trieu dong,
  // cung he so voi tran cua cua hang: 20 USD mot ngay thanh 20 trieu dong). Lich su da xu ly va nguong VIP cung he so nen khong ai doi hang.
  // Giao dich, don, lenh rut, the CHUA xu ly: tien = chip * 1.000 dong, de luat rut khong loi hon nap van dung voi chip giu nguyen
  if (dvCu) {
    const bang = ['nr_gd', 'nr_gan', 'nr_xl', 'nr_the', 'nr_rut', 'nr_rut_xl', 'nr_lenh', 'nr_lenh_xl', 'ch_don'];
    const coBang = b => !!q('SELECT 1 FROM sqlite_master WHERE name = ?').get(b);
    store.tx(() => {
      for (const b of bang) db.exec(`DROP TRIGGER IF EXISTS ${b}_upd; DROP TRIGGER IF EXISTS ${b}_del;`);
      const luu = q('SELECT json FROM nr_cau').get(), cu = { ...CAU_CU, ...(luu && JSON.parse(luu.json)) };
      const coCu = !!luu || !!q('SELECT 1 FROM nr_xl').get(); // co du lieu cu thi moi ghi cau: may chu moi dung mac dinh
      db.exec(`UPDATE nr_xl SET tien = tien * ${DONG_XU};
        UPDATE nr_gd SET tien = COALESCE((SELECT x.tien FROM nr_xl x WHERE x.gd = nr_gd.id), chip * ${DONG_MAC_DINH});
        UPDATE nr_the SET tien = chip * ${DONG_MAC_DINH};
        UPDATE nr_rut SET tien = chip * ${DONG_MAC_DINH};`);
      db.exec(`UPDATE ch_don SET gia = CASE WHEN dau = 'cho' AND NOT EXISTS (SELECT 1 FROM ch_xl x WHERE x.don = ch_don.id) THEN chip * ${DONG_MAC_DINH} ELSE gia * ${DONG_XU} END`);
      if (coCu) q('INSERT INTO nr_cau VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json').run(JSON.stringify(doiCau(cu)));
      // Goi cua hang da luu: gia = chip x 1.000 dong. Gia vuot tran ngay thi khong ai mua duoc: giu nguyen goi, tat di de Chu dat lai gia (trang cua hang bao ro)
      const goiCu = coBang('ch_cau') && q('SELECT json FROM ch_cau').get();
      if (goiCu) q('UPDATE ch_cau SET json = ?').run(JSON.stringify(JSON.parse(goiCu.json).map(g => ({ ...g, gia: g.chip * DONG_MAC_DINH, bat: g.bat && g.chip * DONG_MAC_DINH <= TRAN.ngay }))));
      if (coBang('ch_nguoi')) db.exec(`UPDATE ch_nguoi SET ngay = ngay * ${DONG_XU}, thang = thang * ${DONG_XU}, cho_ngay = cho_ngay * ${DONG_XU}, cho_thang = cho_thang * ${DONG_XU}`);
      // Khuyen mai nap: muc toi thieu va tran thuong (chip) giu dung so tien thuc. Cu 1 USD = cu.tiGia chip, nay 1 USD = DONG_XU * 100 dong
      if (coBang('nr_km_ct')) {
        const doi = c => `MAX(1, CAST(ROUND(${c} * ${DONG_XU * 100 / DONG_MAC_DINH}.0 / ${Number(cu.tiGia) || CAU_CU.tiGia}) AS INTEGER))`;
        const coPhat = q("SELECT 1 FROM pragma_table_info('nr_km_ct') WHERE name = 'phat'").get();
        db.exec(`UPDATE nr_km_ct SET min = ${doi('min')}, tran = ${doi('tran')}${coPhat ? `, phat = CASE WHEN phat > 0 THEN ${doi('phat')} ELSE phat END` : ''}`);
      }
      for (const b of bang) db.exec(chiThem(b));
      db.exec("INSERT OR REPLACE INTO nr_dv VALUES(1, 'dong')");
    });
  }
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
  function khop(nd) {
    const s = chuan(nd); if (!s) return { vi: 'thieu' };
    const tat = q("SELECT id, name FROM players WHERE loai = 'nguoi'").all(), ds0 = tat.filter(p => chuan(p.name) === s);
    // Nhieu ten giong nhau khi bo dau: chi noi dung CO DAU moi chi ro duoc mot nguoi. Khong dau (ke ca viet hoa) la cach go thuong gap cua nguoi co dau, nen xem tay
    const dung = nd.toLowerCase() !== s ? ds0.filter(p => p.name === nd) : [], ds = dung.length === 1 ? dung : ds0;
    return ds.length === 1 ? { p: getPlayer(ds[0].id) } : { vi: ds.length ? 'nhieu' : 'ten' };
  }
  const themGd = o => {
    const id = Number(q('INSERT INTO nr_gd(at, ma, nguon, gui, key, tk, den, tien, chip, nd, pid, dau, vi, lenh) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(Date.now(), o.ma, o.nguon, o.gui, o.key ?? null, o.tk ?? null, o.den, o.tien, o.chip, o.nd, o.pid ?? null, o.vi ? 'xem' : 'cho', o.vi ?? null, o.lenh ?? null).lastInsertRowid);
    return { ...o, id };
  };
  const doiChip = (k, tien) => Math.floor(tien / k.dongNap) || loi(400, 'Số tiền quá nhỏ, chưa đổi được chip nào.'); // khong lam tron len: nap le khong duoc loi hon dong/chip
  const mucSai = (k, tien) => tien < k.toiThieu || tien > k.toiDa;
  // ===== Lenh nap co ma: trang thai tinh tu giao dich den, lenh huy, han; khong ghi trang thai het han =====
  const CHU_MA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const maLenhMoi = () => { for (;;) { const ma = 'NAP-' + Array.from({ length: 6 }, () => CHU_MA[crypto.randomInt(CHU_MA.length)]).join(''); if (!q('SELECT 1 FROM nr_lenh WHERE ma = ?').get(ma)) return ma; } };
  const lenhHuy = id => !!q('SELECT 1 FROM nr_lenh_xl WHERE lenh = ?').get(id);
  const lenhTt = l => lenhHuy(l.id) ? 'huy' : Date.now() > l.het ? 'het' : 'cho'; // chua gom giao dich den: dung khi chua co tien ve
  const motLenh = id => (Number.isSafeInteger(id) && q('SELECT * FROM nr_lenh WHERE id = ?').get(id)) || loi(404, 'Không có lệnh nạp này.');
  // Ngan hang dang bat, gom theo ten: moi ngan hang co cac tai khoan con bat. Nguoi choi chon ngan hang, he thong chia tai khoan
  const nhomTk = () => { const m = new Map(); for (const t of q('SELECT id, ten, so FROM nr_tk WHERE bat = 1 AND xoa = 0 ORDER BY id').all()) { if (!m.has(t.ten)) m.set(t.ten, { ten: t.ten, tk: [] }); m.get(t.ten).tk.push(t); } return [...m.values()]; };
  // Lenh kem giao dich den da gan (neu co): trang thai cuoi = giao dich den, roi huy, roi het han, roi dang cho
  const lenhDs = (dk = '', ...a) => {
    const gd = new Map(gdDs(`WHERE g.lenh IN (SELECT l.id FROM nr_lenh l ${dk})`, ...a).map(g => [g.lenh, g])), now = Date.now();
    return q(`SELECT l.*, t.ten nhTen, t.so nhSo, x.at xlLuc, x.lydo xlLydo, p.name tenLap FROM nr_lenh l JOIN nr_tk t ON t.id = l.tk LEFT JOIN players p ON p.id = l.pid LEFT JOIN nr_lenh_xl x ON x.lenh = l.id ${dk} ORDER BY l.id DESC`).all(...a).map(l => {
      const g = gd.get(l.id), tt = g ? (g.tt === 'cho' ? 'nhan' : g.tt) : l.xlLuc ? 'huy' : now > l.het ? 'het' : 'cho', da = g?.tt === 'cong' ? g : l; // da cong: so THUC da cong, khong phai so cua lenh
      return { id: l.id, at: l.at, ma: l.ma, tien: da.tien, chip: da.chip, nhTen: l.nhTen, nhSo: l.nhSo, het: l.het, tt, ttTen: TT[tt], gd: g?.id ?? null, pid: l.pid, lydo: g?.lydo ?? l.xlLydo ?? null, viTen: g?.vi ? VI[g.vi] : null, nguoi: g?.nguoi ?? l.tenLap ?? null };
    });
  };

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
  // rut, nap: dong cho 1 chip. Rut tra it dong hon nap (hoac bang) thi nap roi rut khong lo; goi cua hang: chip nhan ra khong duoc nhieu dong hon gia mua
  function kiemRut(rut, nap, goi) {
    if (rut > nap) loi(400, `Rút ${dong(rut)} cho 1 chip cao hơn nạp (${dong(nap)}): nạp rồi rút sẽ lời.`);
    const g = goiHon(goi, rut); if (g) loi(400, `${g.ten} cho ${so(g.chip)} chip giá ${dong(g.gia)}: mua rồi rút sẽ lời. Mỗi chip rút chỉ được trả tối đa ${so(Math.floor(g.gia / g.chip))} đ.`);
  }

  const routes = {
    ...km.routes,
    // ---------- Nguoi choi ----------
    'GET /api/nr': player(0, c => {
      const p = c.player, k = cau(), n = cuaHang.nguoi(p.id), s = chuan(p.name);
      return {
        ten: p.name, uid: p.id, ver: p.ver, chip: JSON.parse(p.w).chip, tuoi: !!n.tuoi, tuKhoa: n.khoa_den > Date.now() ? n.khoa_den : 0, khoaCuoc: dangKhoa(q, p.id), khoaQt: !!n.khoa_qt, han: { ngay: n.ngay, thang: n.thang }, daMua: cuaHang.daMua(p.id),
        trungTen: q("SELECT name FROM players WHERE loai = 'nguoi'").all().filter(x => chuan(x.name) === s).length > 1,
        muc: { dongNap: k.dongNap, dongRut: k.dongRut, toiThieu: k.toiThieu, toiDa: k.toiDa, ds: k.muc, rutMin: k.rutMin, rutNgay: k.rutNgay, rutDa: rutHomNay(p.id) }, dk: dk.cua(p.id), km: km.cuaNguoi(p, c.req), nhan: nhanCua(p.id), nh: nhomTk(), lenh: lenhDs('WHERE l.pid = ?', p.id).slice(0, 50),
        // Giao dich chua ro cua ai thi chi nguoi da bam chuyen thay
        gd: gdDs('WHERE COALESCE(x.pid, y.pid, g.pid) = ?1 OR (g.gui = ?1 AND COALESCE(x.pid, y.pid, g.pid) IS NULL)', p.id).slice(0, 50).map(g => ({ id: g.id, at: g.at, ma: g.ma, nguon: g.nguon, tien: g.tien, chip: g.chip, tt: g.tt, ttTen: TTG[g.tt], vi: g.vi && VI[g.vi], lydo: g.tt === 'tuchoi' ? g.lydo : null, lenh: !!g.lenh })),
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
      if (!nguyen(tien, 1, 1e9)) loi(400, 'Số tiền từ 1 đ đến 1.000.000.000 đ giả lập.');
      if (nd.length > 100) loi(400, 'Nội dung tối đa 100 ký tự.');
      if (coSoThe(nd)) loi(400, 'Đừng gửi số thẻ hay thông tin trả tiền. Hãy xóa dãy số đó rồi gửi lại.');
      const cu = q('SELECT ma, tk, tien, nd FROM nr_gd WHERE gui = ? AND key = ?').get(c.player.id, key);
      if (cu) { if (cu.tk !== c.body.tk || cu.tien !== tien || cu.nd !== nd) loi(409, 'Khóa này đã dùng cho lệnh khác, không áp dụng.'); return { ma: cu.ma, trung: true }; }
      const maNd = nd.toUpperCase().match(MA_LENH)?.[0], that = maNd && q('SELECT 1 FROM nr_lenh WHERE ma = ?').get(maNd); // chi ma lenh CO THAT duoc bo ra truoc khi soi day so
      if (coDaySo(that ? nd.toUpperCase().replace(maNd, ' ') : nd) && !q("SELECT 1 FROM players WHERE name = ? AND loai = 'nguoi'").get(nd)) loi(400, 'Nội dung có dãy số dài giống số tài khoản hay số điện thoại. Hãy xóa dãy số đó, chỉ ghi mã lệnh hoặc tên tài khoản.');
      const tk = motTk(c.body.tk); lim.take(`nrc:${c.player.id}`, 60, 60000);
      // Khop lenh: chi noi dung DUNG BANG ma lenh (sau khi bo khoang trang, hoa thuong khong quan trong) moi duoc tu cong. Xem docs/nap-khop-lenh.md
      const mm = nd.toUpperCase().match(MA_LENH), lenh = mm ? q('SELECT * FROM nr_lenh WHERE ma = ?').get(mm[0]) ?? null : null;
      const x = lenh ? { p: getPlayer(lenh.pid) } : khop(nd); // khong co ma: chi goi y nguoi choi, khong tu cong
      const g = { ma: 'GL' + crypto.randomBytes(6).toString('hex').toUpperCase(), nguon: 'nganhang', gui: c.player.id, key, tk: tk.id, den: `${tk.ten} ${tk.so}`, tien, chip: 0, nd, pid: x.p?.id, lenh: null };
      // Chi lenh khop du (ma, nguoi, tai khoan, so tien, con han) moi theo so chip da chot. Con lai theo TIEN THUC DA VE: cong tay khong bao gio cong ca lenh cho 1 dong
      const du = !!lenh && !q('SELECT 1 FROM nr_gd WHERE lenh = ?').get(lenh.id) && nd.toUpperCase() === lenh.ma && lenhTt(lenh) === 'cho' && c.player.id === lenh.pid && tk.id === lenh.tk && tien === lenh.tien;
      g.chip = du ? lenh.chip : doiChip(k, tien);
      if (lenh) {
        // Lenh da co tien ve thi khoa chinh nr_gd_lenh chan tien thu hai: tien thu hai nay ghi la xem tay, khong gan vao lenh
        const daCo = q('SELECT 1 FROM nr_gd WHERE lenh = ?').get(lenh.id), dang = lenhTt(lenh);
        g.lenh = lenh.id; // giao dich nay thuoc lenh nay: trang thai lenh theo no (xem tay, cong, tu choi)
        if (daCo) { g.lenh = null; g.vi = 'lenhDung'; }
        else if (nd.toUpperCase() !== lenh.ma) g.vi = 'maLenh';
        else if (dang === 'huy') g.vi = 'lenhHuy';
        else if (dang === 'het') g.vi = 'lenhHet';
        else if (c.player.id !== lenh.pid) g.vi = 'lenhNguoi';
        else if (tk.id !== lenh.tk || tien !== lenh.tien) g.vi = 'lenhSai';
        else if (!tk.bat) g.vi = 'tkTat';
        else {
          g.vi = vuong(x.p, g);
          if (!g.vi && k.tuDong && cuaHang.quaLon(x.p.id, g.chip)) g.vi = 'lon';
        }
      } else {
        g.vi = mm ? 'maLa' : (x.vi ?? 'ten'); // ma sai, hoac chi co ten: cho nguoi xem tay; nhieu/thieu giu nguyen ly do cua khop()
      }
      const da = themGd(g);
      if (!g.vi && k.tuDong) congGd(da, x.p.id === c.player.id ? c.player : x.p, '(tự động)', 'Khớp đúng mã lệnh, số tiền và tài khoản');
      return { ma: g.ma, trung: false }; // nhu ngan hang: chi bao da chuyen, khong noi noi dung khop ai
    }),
    // Lap lenh nap: mot ma rieng, mot tai khoan giu cho (ngan hang chon, he thong chia tai khoan), con hieu luc LENH_HAN
    'POST /api/nr/nap': player(512, c => {
      truong(c, ['uid', 'key', 'nh', 'tien']); dung(c);
      const key = khoaGui(c.body.key), { tien, nh } = c.body, pid = c.player.id, k = cau();
      const cu = q('SELECT * FROM nr_lenh WHERE pid = ? AND key = ?').get(pid, key);
      if (cu) { if (cu.tien !== tien || q('SELECT ten FROM nr_tk WHERE id = ?').get(cu.tk)?.ten !== nh) loi(409, 'Khóa này đã dùng cho lệnh khác, không áp dụng.'); return { id: cu.id, ma: cu.ma, trung: true }; }
      if (!nguyen(tien, 1, 1e12)) loi(400, 'Số tiền không hợp lệ.');
      if (mucSai(k, tien)) loi(400, `Mỗi lần nạp từ ${dong(k.toiThieu)} đến ${dong(k.toiDa)}.`);
      const chip = doiChip(k, tien);
      const dangCho = q('SELECT COUNT(*) n FROM nr_lenh l WHERE l.pid = ? AND l.het > ? AND NOT EXISTS (SELECT 1 FROM nr_lenh_xl x WHERE x.lenh = l.id) AND NOT EXISTS (SELECT 1 FROM nr_gd g WHERE g.lenh = l.id)').get(pid, Date.now()).n;
      if (dangCho >= LENH_CHO_TOI_DA) loi(400, `Đang có ${LENH_CHO_TOI_DA} lệnh nạp chờ chuyển tiền. Hủy hoặc chờ hết hạn rồi mới lập lệnh mới.`);
      const v = vuong(c.player, { tien, chip }); if (v) loi(400, VI[v]);
      const nhom = nhomTk().find(b => b.ten === nh) ?? loi(400, 'Ngân hàng này đang tạm tắt. Chọn ngân hàng khác.');
      const tk = nhom.tk[(pid + q('SELECT COUNT(*) n FROM nr_lenh WHERE pid = ?').get(pid).n) % nhom.tk.length];
      const ma = maLenhMoi();
      const id = Number(q('INSERT INTO nr_lenh(at, pid, key, ma, tk, den, tien, chip, het) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)').run(Date.now(), pid, key, ma, tk.id, `${tk.ten} ${tk.so}`, tien, chip, Date.now() + LENH_HAN).lastInsertRowid);
      return { id, ma, trung: false };
    }),
    'POST /api/nr/nap/huy': player(256, c => {
      dung(c); const l = motLenh(c.body.id);
      if (l.pid !== c.player.id) loi(404, 'Không có lệnh nạp này.');
      if (lenhTt(l) !== 'cho' || q('SELECT 1 FROM nr_gd WHERE lenh = ?').get(l.id)) loi(409, 'Lệnh này không còn chờ chuyển tiền.');
      q("INSERT INTO nr_lenh_xl VALUES(?, ?, ?, 'huy', ?)").run(l.id, Date.now(), NGUOI_HUY, 'Người chơi hủy');
      return {};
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
      const id = Number(q('INSERT INTO nr_rut(at, pid, key, chip, tien, nh, den) VALUES(?, ?, ?, ?, ?, ?, ?)').run(Date.now(), pid, key, chip, chip * k.dongRut, nh, `${den.ten} ${den.so}`).lastInsertRowid);
      km.daRut(pid, chip);
      return { trung: false, id, tt: 'cho', ...congChip(c.player, -chip, 'rutgia') };
    }),
    'POST /api/nr/rut/huy': player(256, c => {
      dung(c); const r = motRut(c.body.id); if (r.pid !== c.player.id) loi(404, 'Không có lệnh rút này.');
      return xongRut(r, 'huy', NGUOI_HUY, 'Người chơi hủy', c.player);
    }),

    // ---------- Quan tri va cham soc khach hang ----------
    'GET /api/admin/nr': viec(XEM, c => {
      const f = x => c.query.get(x) || '', s = boDau(f('q')).trim(), tat = gdDs(), rut = rutDs(), lenhCho = lenhDs().filter(l => l.tt === 'cho'), chu = c.admin.vai === 'chu', cs = c.admin.co('POST nr/cong'), ql = c.admin.co('POST nr/tk');
      const loc = (ds, tt) => ds.filter(x => (!tt || x.tt === tt) && (!s || [x.nguoi ?? '', x.nd ?? '', x.ma, x.den].some(v => boDau(v).includes(s)) || String(x.id) === s));
      const hangCua = new Map(), h = pid => { if (!hangCua.has(pid)) hangCua.set(pid, vip(pid)?.ten ?? null); return hangCua.get(pid); }, them = x => ({ ...x, hang: x.pid ? h(x.pid) : null });
      const cong = tat.filter(g => g.tt === 'cong').reduce((n, g) => n + g.chip, 0), giu = rut.filter(r => r.tt === 'cho' || r.tt === 'duyet').reduce((n, r) => n + r.chip, 0);
      const soNguon = n => q("SELECT TOTAL(vao) - TOTAL(ra) n FROM nguon_nguoi WHERE nguon = ? AND dv = 'chip'").get(n).n;
      return {
        quyen: { cs, ql, chu, dk: c.admin.co('POST nr/dkc') }, thayKm: c.admin.co('GET nr/km'), dk: dk.cau(), cuDk: bamCau(dk.cau()), dkLoai: DK.LOAI, cau: cau(), cuCau: bamCau(cau()), hang: HANG, tran: TRAN, ttTen: TTG, ttRut: TTR, viTen: VI,
        dem: { cho: tat.filter(g => g.tt === 'cho').length, xem: tat.filter(g => g.tt === 'xem').length, rut: rut.filter(r => r.tt === 'cho').length, lenh: lenhCho.length },
        lenh: lenhCho.slice(0, 200),
        // Chi tiet mot tai khoan (?pid=): lenh nap ke ca dang cho, giao dich den, lenh rut, VIP. Chi xem, khong doi gi
        nguoi: Number.isSafeInteger(Number(f('pid'))) && f('pid') !== '' ? ((p, h) => ({ id: p.id, ten: p.name, chip: JSON.parse(p.w).chip, tong: tongNap(p.id), vip: vipCong(h), lenh: lenhDs('WHERE l.pid = ?', p.id).slice(0, 100), gd: gdDs('WHERE COALESCE(x.pid, y.pid, g.pid) = ?', p.id).slice(0, 100), rut: rutDs('WHERE r.pid = ?', p.id).slice(0, 100) }))(getPlayer(Number(f('pid'))), vip(Number(f('pid')))) : null,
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
      audit(c.admin.name, 'Cộng nạp bằng tay (giả lập)', `${g.ma}: ${p.name} (#${p.id}) +${so(g.chip)} chip, ${dong(g.tien)} giả lập. Lý do: ${r}`);
      return { chip: g.chip };
    }, { dem: (c, r) => r.chip, lenh: { so: (c, r) => r.chip, nhan: c => `p:${motGd(c.body.gd).pid}`, mota: c => { const g = motGd(c.body.gd); return `Cộng nạp giả lập ${g.ma} cho ${g.nguoi}`; } } }),
    'POST /api/admin/nr/tuchoi': viec(CS, c => {
      const g = motGd(c.body.gd), r = reason(c);
      if (g.tt === 'cong' || g.tt === 'tuchoi') loi(409, 'Giao dịch này đã xử lý rồi.');
      q("INSERT INTO nr_xl VALUES(?, ?, ?, 'tuchoi', ?, ?, 0, ?)").run(g.id, Date.now(), c.admin.name, g.pid, g.tien, r);
      audit(c.admin.name, 'Từ chối giao dịch nạp (giả lập)', `${g.ma}${g.nguoi ? ` của ${g.nguoi}` : ''}, ${dong(g.tien)} giả lập. Lý do: ${r}`);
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
      if (!nguyen(x.dongNap, DONG_MIN, DONG_MAX)) loi(400, `Đồng cho 1 chip khi nạp từ ${so(DONG_MIN)} đến ${so(DONG_MAX)}.`);
      if (!nguyen(x.dongRut, 1, x.dongNap)) loi(400, 'Đồng cho 1 chip khi rút phải từ 1 đến bằng mức nạp: rút không được lời hơn nạp.');
      kiemRut(x.dongRut, x.dongNap, cuaHang.goiDs());
      // Ha hay tang dong khi rut: lenh, giao dich, the, don chua xu ly da chot so dong cho 1 chip. Neu dong rut vuot so do thi nap roi rut se lai
      const chotDong = q(`SELECT MIN(r) m FROM (SELECT tien * 1.0 / chip r FROM nr_gd WHERE NOT EXISTS (SELECT 1 FROM nr_xl x WHERE x.gd = nr_gd.id)
          UNION ALL SELECT tien * 1.0 / chip FROM nr_the WHERE ${CHUA_DUNG}
          UNION ALL SELECT tien * 1.0 / chip FROM nr_lenh WHERE het >= ${Date.now()} AND NOT EXISTS (SELECT 1 FROM nr_lenh_xl x WHERE x.lenh = nr_lenh.id) AND NOT EXISTS (SELECT 1 FROM nr_gd g WHERE g.lenh = nr_lenh.id)
          UNION ALL SELECT gia * 1.0 / chip FROM ch_don WHERE dau = 'cho' AND NOT EXISTS (SELECT 1 FROM ch_xl x WHERE x.don = ch_don.id))`).get().m;
      if (chotDong !== null && x.dongRut > chotDong) loi(400, `Còn giao dịch, thẻ, lệnh nạp hoặc đơn chưa xử lý đã chốt ${so(Math.floor(chotDong))} đ cho 1 chip: rút ${so(x.dongRut)} đ sẽ lời. Xử lý các mục đó trước, hoặc giữ đồng rút thấp hơn.`);
      if (!nguyen(x.toiDa, 1, NAP_LAN_MAX) || !nguyen(x.toiThieu, 1, x.toiDa)) loi(400, `Mức nạp một lần phải trong khoảng 1 đến ${so(NAP_LAN_MAX)} đ, tối thiểu không quá tối đa.`);
      if (x.toiThieu < x.dongNap) loi(400, 'Mức nạp ít nhất phải đổi được ít nhất 1 chip.');
      if (!Array.isArray(x.muc) || !x.muc.length || x.muc.length > 8 || !x.muc.every((n, i) => nguyen(n, Math.ceil(x.toiThieu / x.dongNap), Math.floor(x.toiDa / x.dongNap)) && (!i || n > x.muc[i - 1]))) loi(400, 'Cần từ 1 đến 8 mức gợi ý (chip), tăng dần, nằm trong mức nạp một lần.');
      if (!nguyen(x.rutNgay, 1, 1e9) || !nguyen(x.rutMin, 1, x.rutNgay)) loi(400, 'Mức rút không hợp lệ: tối thiểu không quá tối đa mỗi ngày.');
      const tranKy = dk.cau(); for (const [ten, n] of [['tuần', tranKy.rutTuan], ['tháng', tranKy.rutThang]]) if (n && x.rutMin > n) loi(400, `Mức rút tối thiểu cao hơn trần rút mỗi ${ten} (${so(n)} chip): không ai rút được.`);
      if (!nguong.every((n, i) => nguyen(n, 1, 1e12) && (!i || n > nguong[i - 1]))) loi(400, 'Ngưỡng VIP phải tăng dần, đơn vị đồng.');
      const cu = cau(), moi = { tuDong: x.tuDong, dongNap: x.dongNap, dongRut: x.dongRut, toiThieu: x.toiThieu, toiDa: x.toiDa, muc: x.muc, rutMin: x.rutMin, rutNgay: x.rutNgay, vip: Object.fromEntries(HANG.map((h, i) => [h.ma, nguong[i]])) };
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
      for (const ma of ds) q('INSERT INTO nr_the(ma, tien, chip, at, ai) VALUES(?, ?, ?, ?, ?)').run(ma, tien, chip, Date.now(), c.admin.name);
      audit(c.admin.name, 'Tạo thẻ cào giả lập', `${n} thẻ, mỗi thẻ ${dong(tien)} giả lập, ${so(chip)} chip`); // khong ghi ma the vao nhat ky
      return { ds };
    }, { lenh: { so: c => c.body.n * doiChip(cau(), c.body.tien), nhan: () => 'the', tenNhan: 'mọi thẻ cào giả lập', mota: c => `Tạo ${c.body.n} thẻ cào giả lập, mỗi thẻ ${dong(c.body.tien)}` } }), // tao the la tao chip: khong tinh thi Chu lach duoc nguoi thu hai
  };
  cuaHang.tinhThem((pid, tu) => q("SELECT at, tien gia FROM nr_xl WHERE pid = ? AND at > ? AND kq = 'cong'").all(pid, tu));
  cuaHang.khiDoiGoi(goi => kiemRut(cau().dongRut, cau().dongNap, goi));
  cuaHang.khiHoan(pid => { if (rutCho(q, pid)) loi(400, 'Người chơi còn lệnh rút giả lập đang chờ. Duyệt hoặc từ chối lệnh rút đó trước rồi mới hoàn đơn.'); });
  Object.assign(qt.tenTro, TEN_BAN);
  return { routes, dong: km.dong, km, vip, chanXoa: pid => { if (rutCho(q, pid)) loi(400, CHO_RUT); nhoTenXoa(store, getPlayer(pid).name, pid); }, vaoBan: (id, pid) => Object.hasOwn(BAN, id) && !!vip(pid)?.ban };
}
module.exports = { gan, dangCho, coLichSu, nhoTenXoa, BAN, CAU, HANG, TU, VI, TT, TTR, chuan, tenThat };
