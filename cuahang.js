// Cua hang chip MO PHONG (docs/ke-hoach-van-hanh.md muc 3). Chi ban DEV. KHONG thu tien, KHONG noi cong thanh toan,
// KHONG nhan so the hay thong tin tra tien: duong mua chi nhan dung cac truong trong MUA_TRUONG. Gia la dong gia lap (1 chip = 1.000 dong), luu bang dong (dv = 'dong').
// Don cu luu bang xu (dv = 'xu'): khong doc thanh dong; khi tinh han muc thi quy theo XU_TRAN (truoc moc-dong) hay DONG_CU.
const { dangKhoa } = require('./dev/gioihan.js'), { dangGiu } = require('./quantri.js');
const NGAY = 864e5, TRAN_NGAY_DONG = 20000000;
const DONG_CU = 1000; // dong cho 1 chip khi don hay nap cu (dv = 'xu') duoc cong SAU moc-dong: tinh theo so chip se cap
const XU_TRAN = TRAN_NGAY_DONG / 2000; // dong cho 1 xu, dung cho CA han muc tu dat LAN phan da dung truoc moc-dong: tran ngay cu 2.000 xu = tran ngay moi, 1 xu = 10.000 dong
const NGUONG_CHIP = 25000; // chip tu cong trong 24 gio tu nap, mua ma vuot muc nay thi can nguoi thu hai (xem gan(), quaLon)
// Goi: 1 chip = 1.000 dong, gia dung ti le. Goi theo ke hoach muc 3.2, da doi sang chip nho hon
const GOI = [{ id: 'nho', ten: 'Gói Nhỏ', gia: 50000, chip: 50 }, { id: 'vua', ten: 'Gói Vừa', gia: 100000, chip: 100 }, { id: 'lon', ten: 'Gói Lớn', gia: 200000, chip: 200 },
  { id: 'ratlon', ten: 'Gói Rất lớn', gia: 500000, chip: 500 }, { id: 'lonnhat', ten: 'Gói Lớn nhất', gia: 1000000, chip: 1000 }].map(g => ({ ...g, bat: true }));
const TRAN = { ngay: TRAN_NGAY_DONG, thang: 100000000 }; // tran chung moi tai khoan, dong: 20 trieu mot ngay, 100 trieu mot thang, muc 3.6
const KHOA = { '24h': NGAY, '7d': 7 * NGAY, '30d': 30 * NGAY, mai: 1000 * 365 * NGAY };
// Vi sao khong mua, nap duoc (chanMua). naprut.js dung lai cac cau nay
const CHAN = {
  tuoi: 'Người chơi chưa xác nhận từ 18 tuổi.', khoaQt: 'Tài khoản này đang bị khóa mua.', tuKhoa: 'Người chơi đang tự khóa mua.', tuKhoaCuoc: 'Người chơi đang tự khóa đặt cược.',
  ngay: 'Vượt hạn mức trong ngày của người chơi.', thang: 'Vượt hạn mức trong tháng của người chơi.',
};
const KICHBAN = { ok: 'ok', cho: 'cho', huy: 'huy', loi: 'loi' }; // "Google gia lap" tra loi gi
const LY = { thieuChip: 'Trả tiền mà không nhận chip', trung: 'Bị trừ hai lần', nham: 'Mua nhầm, chưa dùng', mot_phan: 'Mua nhầm, đã dùng một phần', duoi18: 'Người dưới 18 mua', nguoikhac: 'Người khác dùng máy để mua', nganhang: 'Đòi tiền qua ngân hàng', khac: 'Lý do khác' };
const MUA_TRUONG = ['uid', 'ver', 'goi', 'key', 'kichban', 'lan2', 'dau'];
const bamGoi = x => require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 24); // dau cua dieu trang dang hien: gia va chip cua mot goi (nguoi mua), hay ca bang goi (quan tri)
const daXoa = ten => ten == null || /^da_xoa_/.test(ten); // chu don da tu xoa tai khoan (phongthu.js xoaTk). Dang ky khong cho ten nay, va khong xet khoa vi quan tri co the mo khoa nham
const co = (o, k) => typeof k === 'string' && Object.hasOwn(o, k); // Object.hasOwn doi ['ok'] thanh 'ok': chi nhan chuoi that
const TT = { ok: 'Đã giao chip', cho: 'Đang chờ thanh toán', huy: 'Đã hủy', loi: 'Thanh toán lỗi', hoan: 'Đã hoàn' };

function gan({ store, Err, mine, putW, player, admin, getPlayer, reason, qt, canDuyet = Infinity, daCong = () => 0, khiTuVao = () => {} }) {
  const { db, q, audit } = store, loi = (s, m, them) => { throw new Err(s, m, them); }, vi = n => n.toLocaleString('vi-VN');
  const chiThem = b => `CREATE TRIGGER IF NOT EXISTS ${b}_upd BEFORE UPDATE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END; CREATE TRIGGER IF NOT EXISTS ${b}_del BEFORE DELETE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END;`;
  db.exec(`CREATE TABLE IF NOT EXISTS ch_don(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, pid INTEGER NOT NULL, key TEXT NOT NULL, goi TEXT NOT NULL, ten TEXT NOT NULL, chip INTEGER NOT NULL, gia INTEGER NOT NULL, dau TEXT NOT NULL, UNIQUE(pid, key));
    CREATE INDEX IF NOT EXISTS ch_don_pid ON ch_don(pid, id);
    CREATE TABLE IF NOT EXISTS ch_xl(don INTEGER PRIMARY KEY, at INTEGER NOT NULL, ai TEXT NOT NULL, kq TEXT NOT NULL, lydo TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS ch_hoan(don INTEGER PRIMARY KEY, at INTEGER NOT NULL, ai TEXT NOT NULL, ly TEXT NOT NULL, lydo TEXT NOT NULL, thu INTEGER NOT NULL, thieu INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS ch_nguoi(pid INTEGER PRIMARY KEY, tuoi INTEGER, ngay INTEGER NOT NULL DEFAULT ${TRAN.ngay}, thang INTEGER NOT NULL DEFAULT ${TRAN.thang}, cho_ngay INTEGER, cho_thang INTEGER, cho_luc INTEGER, khoa_den INTEGER NOT NULL DEFAULT 0, khoa_qt INTEGER NOT NULL DEFAULT 0, don INTEGER NOT NULL DEFAULT 1);
    CREATE TABLE IF NOT EXISTS ch_cau(id INTEGER PRIMARY KEY CHECK(id = 1), json TEXT NOT NULL);
    ${['ch_don', 'ch_xl', 'ch_hoan'].map(chiThem).join('\n')}`);
  db.exec('CREATE TABLE IF NOT EXISTS ch_co(ma TEXT PRIMARY KEY, at INTEGER NOT NULL)'); // viec da lam mot lan
  const co1 = ma => !!q('SELECT 1 FROM ch_co WHERE ma = ?').get(ma), ghiCo = ma => q('INSERT OR IGNORE INTO ch_co VALUES(?, ?)').run(ma, Date.now());
  // Don cu (xu) co dv = 'xu'
  if (!q("SELECT 1 FROM pragma_table_info('ch_don') WHERE name = 'dv'").get()) db.exec("ALTER TABLE ch_don ADD COLUMN dv TEXT NOT NULL DEFAULT 'xu'");
  // Quy doi han muc cu (xu) sang dong theo XU_TRAN, CUNG ti le voi phan da dung (giaDong): 100 xu = 1 trieu dong. Khac ti le thi han muc da dung het lai mo ra
  if (!q("SELECT 1 FROM pragma_table_info('ch_nguoi') WHERE name = 'don'").get()) store.tx(() => { // cot don = 1: da doi sang dong, khong doi lan nua
    db.exec('ALTER TABLE ch_nguoi ADD COLUMN don INTEGER NOT NULL DEFAULT 1');
    const doi = XU_TRAN;
    q(`UPDATE ch_nguoi SET ngay = MIN(${TRAN.ngay}, ngay * ${doi}), thang = MIN(${TRAN.thang}, thang * ${doi}), cho_ngay = MIN(${TRAN.ngay}, cho_ngay * ${doi}), cho_thang = MIN(${TRAN.thang}, cho_thang * ${doi})`).run();
    ghiCo('han-xutran');
  });

  // moc-dong: luc DB len don vi dong. Don, nap dv 'xu' TRUOC moc dem vao han muc theo ti le tran cu va moi (nhuTran), khong theo gia chip
  ghiCo('moc-dong');
  const moc = q("SELECT at FROM ch_co WHERE ma = 'moc-dong'").get().at;
  // DB nang cap giu mac dinh cot cu (2000, 10000 xu): dong tao sau quy doi ma dua vao mac dinh thanh 2.000 dong mot ngay. Sua MOT LAN cac dong do
  // (dung ca hai so mac dinh cu; han muc nguoi choi tu chon khac di thi giu). Dang cho nang thi lay muc ho da xin
  if (!co1('han-macdinh')) store.tx(() => {
    if (q("SELECT dflt_value d FROM pragma_table_info('ch_nguoi') WHERE name = 'ngay'").get().d === '2000')
      q(`UPDATE ch_nguoi SET ngay = COALESCE(cho_ngay, ${TRAN.ngay}), thang = COALESCE(cho_thang, ${TRAN.thang}), cho_ngay = NULL, cho_thang = NULL, cho_luc = NULL WHERE ngay = 2000 AND thang = 10000`).run();
    ghiCo('han-macdinh');
  });
  // Ban truoc quy doi 1 xu = 100.000 dong, long gap 10. Sua MOT LAN, chi siet: chi DB nang cap (mac dinh cot con la 2000), nguoi co truoc moc, ca hai so dung dang ban do ghi ra
  // (boi cua 100.000 hay bang tran) thi so duoi tran chia 10, bo yeu cau nang dang cho. So bang tran khong biet goc nen giu. Nguoi tu dat lai so tron sau nang cap cung bi ha: nang lai duoc sau 24 gio
  if (!co1('han-xutran')) store.tx(() => {
    if (q("SELECT dflt_value d FROM pragma_table_info('ch_nguoi') WHERE name = 'ngay'").get().d === '2000') {
      const dang = (cot, tran) => `(${cot} = ${tran} OR ${cot} % 100000 = 0)`, ha = (cot, tran) => `${cot} = CASE WHEN ${cot} < ${tran} THEN ${cot} / 10 ELSE ${cot} END`;
      q(`UPDATE ch_nguoi SET ${ha('ngay', TRAN.ngay)}, ${ha('thang', TRAN.thang)}, cho_ngay = NULL, cho_thang = NULL, cho_luc = NULL
        WHERE (ngay < ${TRAN.ngay} OR thang < ${TRAN.thang}) AND ${dang('ngay', TRAN.ngay)} AND ${dang('thang', TRAN.thang)} AND NOT EXISTS (SELECT 1 FROM players p WHERE p.id = pid AND p.created >= ?)`).run(moc);
    }
    ghiCo('han-xutran');
  });

  // Goi ban dau la mac dinh. Goi luu trong ch_cau: chi nhan khi co dau donvi = 'dong'; goi cu bang xu bi bo, dung mac dinh
  // Goi cu (mang, bat bang xu): chi giu cong tac bat/tat va ten theo ma goi, gia va chip lay mac dinh moi. Goi da tat, hay da bi quan tri bo khoi bang, thi tat
  const goiDs = () => {
    const r = q('SELECT json FROM ch_cau').get(), v = r && JSON.parse(r.json);
    if (v?.donvi === 'dong') return v.goi;
    const cu = Array.isArray(v) ? v : [];
    return structuredClone(GOI).map(g => { const c = cu.find(x => x?.id === g.id); return c ? { ...g, ten: typeof c.ten === 'string' && c.ten.trim() && c.ten.length <= 30 ? c.ten : g.ten, bat: c.bat === true } : cu.some(x => GOI.some(y => y.id === x?.id)) || cu.length && !cu.some(x => x?.bat === true) ? { ...g, bat: false } : g; }); // bang cu chi co ma rieng DANG BAT thi dung mac dinh, khong de cua hang trong; da tat het thi giu tat
  };
  const nguoi = pid => q('SELECT * FROM ch_nguoi WHERE pid = ?').get(pid) ?? (q('INSERT INTO ch_nguoi(pid, ngay, thang) VALUES(?, ?, ?)').run(pid, TRAN.ngay, TRAN.thang), // ghi ro: DB cu con mac dinh cot cu
     q('SELECT * FROM ch_nguoi WHERE pid = ?').get(pid));
  // Trang thai hien tai cua don: hoan > ket qua xu ly don cho > ket qua luc mua
  const donDs = (dk = '', ...a) => q(`SELECT d.*, p.name nguoi, x.kq, h.at hoanLuc, h.ly, h.lydo, h.thu, h.thieu FROM ch_don d LEFT JOIN players p ON p.id = d.pid LEFT JOIN ch_xl x ON x.don = d.id LEFT JOIN ch_hoan h ON h.don = d.id ${dk} ORDER BY d.id DESC`).all(...a)
    .map(({ key, kq, ...d }) => ({ ...d, tt: d.hoanLuc ? 'hoan' : d.dau === 'cho' && kq ? kq : d.dau, giaDong: d.dv === 'dong' ? d.gia : d.at < moc ? d.gia * XU_TRAN : d.chip * DONG_CU })); // giaDong: gia tri dong de dem han muc; gia la so luu (xu voi don cu)
  const giao = d => d.tt === 'ok' || d.tt === 'hoan';
  // Da tieu trong ngay va thang (xu): don da giao va don dang cho deu tinh. Don da hoan chi tra lai phan ung voi chip thu duoc: chip khong thu duoc van tinh vao tran
  function daMua(pid) {
    const nay = new Date().toLocaleDateString('sv'), l = [...donDs('WHERE d.pid = ? AND d.at > ?', pid, Date.now() - 32 * NGAY).filter(d => d.tt === 'ok' || d.tt === 'cho' || (d.tt === 'hoan' && d.thieu > 0)).map(d => d.tt === 'hoan' ? { ...d, giaDong: Math.ceil(d.giaDong * d.thieu / d.chip) } : d), ...nguonThem(pid, Date.now() - 32 * NGAY).map(x => ({ at: x.at, giaDong: x.giaDong }))].map(d => ({ ...d, n: new Date(d.at).toLocaleDateString('sv') }));
    const t = f => l.filter(f).reduce((s, d) => s + d.giaDong, 0);
    return { ngay: t(d => d.n === nay), thang: t(d => d.n.slice(0, 7) === nay.slice(0, 7)), lanNay: l.filter(d => d.n === nay && d.tt !== 'hoan').length };
  }
  // Nap gia lap (naprut.js) tinh chung vao tran: nguonThem(pid, tu) tra [{ at, giaDong }]. chanMua: ly do khong cho mua, giao don cho, nap (ke ca the, cong tay), null la duoc. dangKhoa: tu khoa dat cuoc o trang Cua toi
  let nguonThem = () => [], kiemGoi = () => {}, chanHoan = () => {}; // chanHoan(pid): naprut.js bao loi khi con lenh rut cho.  kiemGoi(goi moi): naprut.js tu choi goi lam rut loi hon mua
  function chanMua(pid, gia) {
    const n = nguoi(pid), da = daMua(pid);
    return !n.tuoi ? 'tuoi' : n.khoa_qt ? 'khoaQt' : n.khoa_den > Date.now() ? 'tuKhoa' : dangKhoa(q, pid) ? 'tuKhoaCuoc' : da.ngay + gia > n.ngay ? 'ngay' : da.thang + gia > n.thang ? 'thang' : null;
  }
  // Chip tu vao vi khong ai duyet (mua giao ngay, nap tu cong) cong don trong 24 gio theo nguoi nhan (cung cua so voi phongthu.js). Toi nguong lenh lon thi phai qua tay nhan vien, noi co luat nguoi thu hai (phongthu.js)
  // daCong: phan quan tri cong cho nguoi do trong 24 gio ma chua qua nguoi thu hai. phongthu.js cung xem tuVao, nen chia ra hai duong khong lach duoc. Don giao tay chi nam o so cua phongthu.js
  let tuThem = () => 0;
  const tuVao = (pid, dau = Date.now() - NGAY) => { return q("SELECT TOTAL(chip) n FROM ch_don WHERE (?1 IS NULL OR pid = ?1) AND at >= ?2 AND dau = 'ok'").get(pid, dau).n + tuThem(pid, dau); }; // pid null: moi nguoi
  // Nguong rieng cho duong nap, mua (chi siet, khong noi): 25.000 chip = 25 trieu dong o ti gia mac dinh. LIM.canDuyet dung chung voi cac muc khac nen khong doi
  const nguongChip = Math.min(canDuyet, NGUONG_CHIP), chamHe = khiTuVao(tuVao, () => tuVao(null), { lenh: nguongChip, he: nguongChip * 5 }), quaLon = (pid, chip) => chip + tuVao(pid) + daCong(pid) >= nguongChip || heNap(chip) >= nguongHe || !!chamHe?.(chip); // chamHe: nguong ca he thong trong 24 gio
  // Ca he thong tren duong nap, mua, rut trong 24 gio: 5 lan muc mot nguoi (ti le cu), rieng voi nguong chung cua phongthu.js (van theo muc 10 trieu chip).
  // Gom don da giao, nap da cong, the da tao (napHe, naprut.js dang ky); nap roi rut la cung so chip nen lay ben lon hon giua tu vao vi va rut
  const nguongHe = nguongChip * 5; let napHe = () => ({ tay: 0, rut: 0 });
  // Chi dem tu moc-dong: chip giao dich truoc nang cap theo gia cu (10.000 chip cho 1 USD), dem vao thi ca he thong bi chan ngay
  const heNap = (them = 0) => { const dau = Math.max(Date.now() - NGAY, moc), x = napHe(dau); return x.tay + q("SELECT TOTAL(d.chip) n FROM ch_don d JOIN ch_xl x ON x.don = d.id WHERE x.at >= ? AND x.kq = 'ok'").get(dau).n + Math.max(x.rut, tuVao(null, dau) + them); };
  const dung = c => { if (c.body.uid !== c.player.id) mine(c); };
  // Cong chip vao vi va ghi vao so nguon de bao cao khop
  function congChip(p, so) {
    const w = JSON.parse(p.w); if (w.chip + so > Number.MAX_SAFE_INTEGER) loi(400, 'Ví đã quá lớn.');
    w.chip += so; qt.nguon(p.id, 'cuahang', 'chip', so);
    return { ver: putW(p, w), chip: w.chip };
  }
  const motDon = id => (Number.isSafeInteger(id) && donDs('WHERE d.id = ?', id)[0]) || loi(404, 'Không có đơn này.');

  const routes = {
    'GET /api/ch': player(0, c => {
      const pid = c.player.id, n = nguoi(pid);
      return {
        goi: goiDs().filter(g => g.bat).map(g => ({ ...g, dau: bamGoi([g.gia, g.chip]) })), tuoi: !!n.tuoi, han: { ngay: n.ngay, thang: n.thang }, cho: n.cho_luc ? { ngay: n.cho_ngay, thang: n.cho_thang, luc: n.cho_luc } : null, tran: TRAN,
        daMua: daMua(pid), khoaDen: n.khoa_den > Date.now() ? n.khoa_den : 0, khoaLuon: n.khoa_den > Date.now() + 100 * 365 * NGAY, khoaCuoc: dangKhoa(q, pid), khoaQt: !!n.khoa_qt,
        don: donDs('WHERE d.pid = ?', pid).slice(0, 50).map(({ id, at, ten, chip, gia, dv, tt, thu }) => ({ id, at, ten, chip, gia, dv, tt, ttTen: TT[tt], thu })),
      };
    }),
    'POST /api/ch/tuoi': player(256, c => {
      if (c.body.du18 !== true) loi(403, 'Cửa hàng chỉ dành cho người từ 18 tuổi.');
      nguoi(c.player.id); q('UPDATE ch_nguoi SET tuoi = COALESCE(tuoi, ?) WHERE pid = ?').run(Date.now(), c.player.id);
      return {};
    }),
    'POST /api/ch/mua': player(512, c => {
      if (Object.keys(c.body).some(k => !MUA_TRUONG.includes(k))) loi(400, 'Cửa hàng mô phỏng không nhận thông tin thanh toán hay dữ liệu lạ.');
      dung(c);
      const { key, goi, kichban = 'ok', lan2 } = c.body, pid = c.player.id;
      if (typeof key !== 'string' || !/^[\w-]{8,64}$/.test(key)) loi(400, 'Thiếu khóa chống gửi trùng.');
      if (!co(KICHBAN, kichban)) loi(400, 'Dữ liệu không hợp lệ');
      // Cung mot khoa: tra lai don cu, khong cong chip lan nua
      const cu = q('SELECT id, goi FROM ch_don WHERE pid = ? AND key = ?').get(pid, key);
      if (cu) { if (cu.goi !== goi) loi(409, 'Khóa này đã dùng cho gói khác.'); const d = motDon(cu.id); return { trung: true, don: d.id, tt: d.tt, ver: c.player.ver, chip: JSON.parse(c.player.w).chip }; }
      const g = goiDs().find(x => x.id === goi && x.bat), v = chanMua(pid, g?.gia ?? 0);
      if (v === 'tuoi') loi(403, 'Hãy xác nhận bạn từ 18 tuổi trước khi mua.');
      if (v === 'khoaQt') loi(403, 'Tài khoản này đang bị khóa mua.');
      if (v === 'tuKhoa') loi(403, 'Bạn đang tự khóa mua.');
      if (v === 'tuKhoaCuoc') loi(403, 'Bạn đang tự khóa đặt cược nên không mua được.');
      if (!g) loi(400, 'Gói này đang tạm ngừng.');
      if (c.body.dau !== undefined && c.body.dau !== bamGoi([g.gia, g.chip])) loi(409, 'Gói này vừa đổi giá hoặc số chip. Xem lại rồi hãy mua.');
      if (v === 'ngay') loi(400, 'Gói này vượt hạn mức mua trong ngày của bạn.');
      if (v === 'thang') loi(400, 'Gói này vượt hạn mức mua trong tháng của bạn.');
      if (daMua(pid).lanNay >= 1 && lan2 !== true) loi(409, 'Đây là lần mua thêm trong ngày, cần xác nhận lại.', { xacNhan: true });
      mine(c);
      const lon = kichban === 'ok' && quaLon(pid, g.chip), dau = lon ? 'cho' : kichban;
      const id = Number(q("INSERT INTO ch_don(at, pid, key, goi, ten, chip, gia, dau, dv) VALUES(?, ?, ?, ?, ?, ?, ?, ?, 'dong')").run(Date.now(), pid, key, g.id, g.ten, g.chip, g.gia, dau).lastInsertRowid);
      const sau = dau === 'ok' ? congChip(c.player, g.chip) : { ver: c.player.ver, chip: JSON.parse(c.player.w).chip };
      return { trung: false, don: id, tt: dau, lon, ...sau };
    }),
    // Ha han muc: co tac dung ngay. Nang: cho 24 gio roi gui lai de xac nhan, khong qua tran chung
    'POST /api/ch/han': player(256, c => {
      const { ngay, thang } = c.body, pid = c.player.id, n = nguoi(pid), nay = Date.now();
      const ok = (v, max) => Number.isSafeInteger(v) && v >= 0 && v <= max;
      if (!ok(ngay, TRAN.ngay) || !ok(thang, TRAN.thang)) loi(400, `Hạn mức không vượt ${vi(TRAN.ngay)} đ một ngày và ${vi(TRAN.thang)} đ một tháng.`);
      const nang = ngay > n.ngay || thang > n.thang, chin = n.cho_luc && nay >= n.cho_luc && n.cho_ngay === ngay && n.cho_thang === thang;
      if (!nang || chin) { q('UPDATE ch_nguoi SET ngay = ?, thang = ?, cho_ngay = NULL, cho_thang = NULL, cho_luc = NULL WHERE pid = ?').run(ngay, thang, pid); return { ngay }; }
      // Phan ha co tac dung ngay, phan nang cho
      const luc = n.cho_luc && n.cho_ngay === ngay && n.cho_thang === thang ? n.cho_luc : nay + NGAY;
      q('UPDATE ch_nguoi SET ngay = MIN(ngay, ?), thang = MIN(thang, ?), cho_ngay = ?, cho_thang = ?, cho_luc = ? WHERE pid = ?').run(ngay, thang, ngay, thang, luc, pid);
      return { cho: luc };
    }),
    'POST /api/ch/khoa': player(256, c => {
      const { thoi } = c.body; if (!co(KHOA, thoi)) loi(400, 'Chọn thời gian khóa.');
      nguoi(c.player.id); q('UPDATE ch_nguoi SET khoa_den = MAX(khoa_den, ?) WHERE pid = ?').run(Date.now() + KHOA[thoi], c.player.id); // khong rut ngan, khong mo som
      return {};
    }),

    'GET /api/admin/ch': admin(c => {
      const f = k => c.query.get(k) || '', s = f('q').normalize('NFKC').trim().toLowerCase();
      for (const k of ['tu', 'den']) if (f(k) && !/^\d{4}-\d\d-\d\d$/.test(f(k))) loi(400, 'Ngày không hợp lệ.');
      if (f('tu') && f('den') && f('den') < f('tu')) loi(400, 'Ngày kết thúc phải từ ngày bắt đầu.');
      const tat = donDs().map(d => ({ ...d, n: new Date(d.at).toLocaleDateString('sv') }));
      const trong = tat.filter(d => (!f('tu') || d.n >= f('tu')) && (!f('den') || d.n <= f('den')));
      const tong = l => ({ don: l.length, giao: l.filter(giao).length, cho: l.filter(d => d.tt === 'cho').length, hoan: l.filter(d => d.tt === 'hoan').length, gop: l.filter(giao).reduce((x, d) => x + d.giaDong, 0), hoanTien: l.filter(d => d.tt === 'hoan').reduce((x, d) => x + d.giaDong, 0),
        chip: l.filter(giao).reduce((x, d) => x + d.chip, 0), thu: l.reduce((x, d) => x + (d.thu || 0), 0), thieu: l.reduce((x, d) => x + (d.thieu || 0), 0), nguoi: new Set(l.filter(d => d.tt === 'ok').map(d => d.pid)).size });
      const theo = k => Object.entries(Object.groupBy(trong, k)).map(([ten, l]) => ({ ten, ...tong(l) }));
      // Doi soat: chip cac don da giao tru chip thu hoi phai bang so nguon "cuahang"
      const t = tong(tat), so = q("SELECT TOTAL(vao) - TOTAL(ra) n FROM nguon_nguoi WHERE nguon = 'cuahang' AND dv = 'chip'").get().n;
      return {
        tong: tong(trong), theoGoi: theo(d => d.ten), theoNgay: theo(d => d.n).sort((a, b) => a.ten < b.ten ? 1 : -1), doiSoat: { don: t.chip - t.thu, so, lech: t.chip - t.thu - so },
        don: trong.filter(d => (!f('tt') || d.tt === f('tt')) && (!s || (d.nguoi || '').toLowerCase().includes(s) || String(d.id) === s)).slice(0, 200), goi: goiDs(), cuGoi: bamGoi(goiDs()), ly: LY, ttTen: TT,
        khoaDuoc: c.admin.co('POST ch/khoa', { khoa: true }), // mot duong hai quyen (dev/phanquyen-dev.js THEO_BODY): nut chi hien khi khoa duoc
        khoa: q('SELECT n.pid id, p.name ten, n.khoa_den khoaDen, n.khoa_qt khoaQt FROM ch_nguoi n JOIN players p ON p.id = n.pid WHERE n.khoa_qt = 1 OR n.khoa_den > ?').all(Date.now()),
      };
    }),
    // Don dang cho: gia lap Google tra ket qua cuoi. Cong chip dung mot lan (khoa chinh ch_xl)
    'POST /api/admin/ch/cho': admin(c => {
      const d = motDon(c.body.don), r = reason(c); if (typeof c.body.duyet !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      if (d.tt !== 'cho') loi(400, 'Đơn này không còn chờ.');
      if (c.body.duyet && daXoa(d.nguoi)) loi(400, 'Không giao được. Người chơi đã xóa tài khoản này, hãy hủy đơn.');
      if (c.body.duyet && getPlayer(d.pid).locked) loi(400, 'Không giao được. Tài khoản này đang bị khóa: gỡ khóa trước, hoặc hủy đơn.'); // nhu nap (naprut.js)
      const v = c.body.duyet && chanMua(d.pid, 0); if (v) loi(400, `Không giao được. ${CHAN[v]}`); // gia 0: don cho da nam trong daMua
      q('INSERT INTO ch_xl VALUES(?, ?, ?, ?, ?)').run(d.id, Date.now(), c.admin.name, c.body.duyet ? 'ok' : 'huy', r);
      if (c.body.duyet) congChip(getPlayer(d.pid), d.chip);
      audit(c.admin.name, c.body.duyet ? 'Duyệt đơn chờ (mô phỏng)' : 'Hủy đơn chờ (mô phỏng)', `Đơn #${d.id} của ${d.nguoi}. Lý do: ${r}`);
      return {};
    }),
    // Hoan don: thu lai chip cua don, khong de so du am; phan thieu ghi vao ho so. Moi don hoan mot lan
    'POST /api/admin/ch/hoan': admin(c => {
      const d = motDon(c.body.don), r = reason(c), { ly } = c.body;
      if (!co(LY, ly)) loi(400, 'Chọn trường hợp hoàn.');
      if (d.tt === 'hoan') loi(400, 'Đơn này đã hoàn rồi.');
      if (d.tt !== 'ok') loi(400, 'Chỉ hoàn đơn đã giao chip.');
      chanHoan(d.pid); // chip dang giu o lenh rut khong thu duoc, huy lenh sau khi hoan la giu ca hai
      const p = getPlayer(d.pid), w = JSON.parse(p.w), thu = Math.max(0, Math.min(w.chip, d.chip)), thieu = d.chip - thu;
      // Chip gui o ban Casino Live cung khong thu duoc: hoan luc nay thi khach vua duoc hoan vua giu chip. Tre em mua va doi tien qua ngan hang thi van hoan ngay, phan thieu ghi vao ho so
      const live = thieu && ly !== 'duoi18' && ly !== 'nganhang' ? q('SELECT live FROM so_du WHERE pid = ?').get(p.id)?.live ?? 0 : 0;
      if (live > 0) loi(400, `Ví chỉ còn ${vi(w.chip)} chip, không đủ thu lại, mà người chơi đang gửi ${vi(live)} chip ở bàn Casino Live. ${p.locked ? 'Tài khoản đang bị khóa: mở khóa, nhờ' : 'Nhờ'} họ mang chip về ví rồi hoàn.`);
      // Chip dang nam trong van do hay goi dau tu chua tra het se ve vi sau: cung cho. Ban ca (airN) bo qua: dan da ban khong lay lai
      // Tai khoan bi khoa hay da xoa thi khong choi not, khong nhan tra duoc: cho se thanh khong bao gio hoan
      if (thieu && ly !== 'duoi18' && ly !== 'nganhang' && !p.locked && !daXoa(p.name)) {
        const van = dangGiu(Object.fromEntries(Object.entries(w.live || {}).filter(([, g]) => !(g && typeof g === 'object' && 'airN' in g))));
        if (van > 0) loi(400, `Ví chỉ còn ${vi(w.chip)} chip, không đủ thu lại, mà người chơi còn ${vi(van)} chip trong ván đang chơi dở. Nhờ họ chơi xong ván rồi hoàn.`);
        const no = q("SELECT 1 FROM sqlite_master WHERE name = 'dt_mua'").get() ? q('SELECT TOTAL(ky * moiKy + cuoi) - (SELECT TOTAL(so) FROM dt_tra WHERE pid = ?1) n FROM dt_mua WHERE pid = ?1').get(p.id).n : 0;
        if (no > 0) loi(400, `Ví chỉ còn ${vi(w.chip)} chip, không đủ thu lại, mà người chơi có hợp đồng đầu tư còn ${vi(no)} chip chưa trả. Chờ trả hết và người chơi nhận về ví rồi hoàn.`);
      }
      w.chip -= thu; qt.nguon(p.id, 'cuahang', 'chip', -thu); putW(p, w);
      q('INSERT INTO ch_hoan VALUES(?, ?, ?, ?, ?, ?, ?)').run(d.id, Date.now(), c.admin.name, ly, r, thu, thieu);
      if (ly === 'duoi18') { nguoi(p.id); q('UPDATE ch_nguoi SET khoa_qt = 1, tuoi = NULL WHERE pid = ?').run(p.id); }
      audit(c.admin.name, 'Hoàn đơn (mô phỏng)', `Đơn #${d.id} của ${p.name}: ${LY[ly]}; thu ${vi(thu)} chip, thiếu ${vi(thieu)}. Lý do: ${r}`);
      return { thu, thieu };
    }),
    'POST /api/admin/ch/khoa': admin(c => {
      const p = getPlayer(c.body.id), r = reason(c); if (typeof c.body.khoa !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      nguoi(p.id); q('UPDATE ch_nguoi SET khoa_qt = ? WHERE pid = ?').run(+c.body.khoa, p.id);
      audit(c.admin.name, c.body.khoa ? 'Khóa mua' : 'Mở khóa mua', `${p.name} (#${p.id}). Lý do: ${r}`);
      return {};
    }),
    'POST /api/admin/ch/goi': admin(c => {
      const ds = c.body.goi, nguyen = (v, max) => Number.isSafeInteger(v) && v >= 1 && v <= max;
      if (!Array.isArray(ds) || !ds.length || ds.length > 10) loi(400, 'Cần từ 1 đến 10 gói.');
      const moi = ds.map(g => {
        if (typeof g?.id !== 'string' || !/^[a-z0-9]{1,12}$/.test(g.id) || typeof g.ten !== 'string' || !g.ten.trim() || g.ten.length > 30 || typeof g.bat !== 'boolean' || !nguyen(g.gia, TRAN.ngay) || !nguyen(g.chip, 1e7)) loi(400, `Gói không hợp lệ: giá tối đa ${vi(TRAN.ngay)} đ, chip tối đa 10.000.000.`);
        return { id: g.id, ten: g.ten.trim(), gia: g.gia, chip: g.chip, bat: g.bat };
      });
      if (new Set(moi.map(g => g.id)).size !== moi.length) loi(400, 'Mã gói bị trùng.');
      const cu = goiDs(); if (c.body.cu !== undefined && c.body.cu !== bamGoi(cu)) loi(409, 'Các gói vừa được người khác sửa. Tải lại trang rồi làm lại.');
      kiemGoi(moi);
      q('INSERT INTO ch_cau VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json').run(JSON.stringify({ donvi: 'dong', goi: moi }));
      audit(c.admin.name, 'Đổi gói chip (mô phỏng)', `${JSON.stringify(cu)} → ${JSON.stringify(moi)}`);
      return { goi: moi };
    }),
  };
  return { routes, chanMua, daMua, nguoi, goiDs, quaLon, moc, heNap, nguongHe, tinhHe: fn => { napHe = fn; }, tinhThem: fn => { nguonThem = fn; }, tinhTuCong: fn => { tuThem = fn; }, khiDoiGoi: fn => { kiemGoi = fn; }, khiHoan: fn => { chanHoan = fn; } };
}
module.exports = { gan, GOI, TRAN, CHAN, DONG_CU, XU_TRAN, daXoa, NGUONG_CHIP };
