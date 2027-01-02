// Phan quan tri mo rong cua may chu: so chip, chinh va chuyen chip, ti le tra, tai khoan may, doi thuong, quang cao, bao cao.
// server.js goi gan() mot lan. Co so du lieu cu chi duoc THEM bang va cot, khong sua hay xoa dong nao.
// So du nguoi that do trinh duyet gui len (PUT /api/save), nen so nay chi dang tin toi muc do; phan khong giai thich duoc hien thanh "lech".
const crypto = require('node:crypto'), { moLuong } = require('./maychoi.js'), BC = require('./baocao-tinh.js'), PT = require('./phongthu.js');
const { SANH, SANH_NOI, kiemSanh, PHAO_GOC, coPhao, kiemPhao, tiLePhao, phaoLo, phaoVuot, PHAO_VUOT } = require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname, 'config.js'), 'utf8') + ';({ SANH, SANH_NOI, kiemSanh, PHAO_GOC, coPhao, kiemPhao, tiLePhao, phaoLo, phaoVuot, PHAO_VUOT })', { structuredClone, localStorage: { getItem: () => null } });
const KHONG_CHINH = ['xidach', 'lieng', 'maubinh', 'tienlen', 'demla', 'phom'], MUC = { min: 85, max: 99, buoc: .5 };
/*{DEV*/const CO_DINH = 'Tỉ lệ Long Hổ Đại Chiến cố định (Rồng, Hổ 96,27%, Hòa 95,61%): không chỉnh được, không có hũ.';
// Trang quan tri: Long Ho Dai Chien nam o bang "khong chinh duoc", khong co dong no hu
const anCoDinh = r => { if (r.bang?.longhoni) { delete r.bang.longhoni; delete r.macdinh.longhoni; r.khong = { ...r.khong, longhoni: CO_DINH }; } delete r.hu?.longhoni; return r; };
/*LIVE:}*/const NGUON = { dau: 'Số dư lúc mở sổ', qua: 'Quà sự kiện', ma: 'Mã quà', diemdanh: 'Điểm danh', vongquay: 'Vòng quay', doidiem: 'Đổi điểm lấy chip', quantri: 'Quản trị cộng trừ', chuyen: 'Chuyển giữa tài khoản', doithuong: 'Đổi thưởng', capmay: 'Cấp cho máy', lech: 'Lệch đã xác nhận', dev: 'Công cụ Dev', xoa: 'Xóa tài khoản chưa chơi', gioithieu: 'Hoa hồng giới thiệu', khuyenmai: 'Mã khuyến mãi theo cấp', dautu: 'Đầu tư mô phỏng', /*{DEV*/epbai: 'Ván thử bị ép kết quả (DEV)', /*LIVE:}*/cuahang: 'Cửa hàng chip (mô phỏng)' };
const KHUNG = { vang: 'Khung vàng', ngoc: 'Khung ngọc', lua: 'Khung lửa', bang: 'Khung băng', sen: 'Khung sen', saobang: 'Khung sao băng' };
// Anh dai dien co san (assets/generated/avatar/lop, ten hien o g/sanhqt.js); nguoi choi khong tai anh len duoc
const ANH_DD = ['ho', 'trau', 'meo', 'cho', 'tho', 'heo', 'ga', 'vit', 'ech', 'voi', 'khi', 'cu', 'rua', 'sen', 'den'];
const VI_TRI = { dau: 'Đầu sảnh', giua: 'Giữa sảnh', khuyenmai: 'Trong khuyến mãi' };
const CACH = { thang: 'Theo tháng', nghin: 'Theo 1.000 lượt hiện', bam: 'Theo lượt bấm' };
// Mon doi thuong chi la do trong tro. Chan ten goi toi tien va qua co gia tri that
const CAM = /th[ẻe]\s*(c[àa]o|[đd]i[ệe]n|n[ạa]p|qu[àa])|ti[ềe]n\s*(m[ặa]t|th[ậa]t)|vn[đd]|momo|zalopay|voucher|gift\s*card|ng[âa]n\s*h[àa]ng|r[úu]t\s*ti[ềe]n|usd|\d\s*(k|[đd]|[đd][ồo]ng|ngh[ìi]n|tri[ệe]u)(?![\p{L}])/iu;
const TOI_DA = 1e9;

// Chip dang nam trong van chua xong: da tru khoi vi nhung chua vao so dat/tra
function dangGiu(live) {
  let t = 0; const so = v => typeof v === 'number' && v || 0; // du lieu trinh duyet gui: doi tuong la khong duoc lam sap
  for (const g of Object.values(live || {})) if (g && typeof g === 'object' && !g.done) {
    const n = Array.isArray(g.bets) ? g.bets.reduce((s, b) => s + so(b?.n), 0) : 'airN' in g ? so(g.bet) - so(g.back) : so(g.bet);
    if (Number.isSafeInteger(n)) t += n;
  }
  return t;
}

// Kich thuoc va loai that cua tep hinh, doc tu noi dung chu khong tin ten hay kieu gui kem
function docHinh(b) {
  if (b.length > 33 && b.readUInt32BE(0) === 0x89504e47 && b.toString('latin1', 12, 16) === 'IHDR') return { kieu: 'image/png', r: b.readUInt32BE(16), c: b.readUInt32BE(20) };
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) {
    for (let i = 2; i + 9 < b.length && b[i] === 0xff;) { const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { kieu: 'image/jpeg', r: b.readUInt16BE(i + 7), c: b.readUInt16BE(i + 5) }; i += 2 + b.readUInt16BE(i + 2); }
  }
  if (b.length > 30 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const k = b.toString('latin1', 12, 16), v = { kieu: 'image/webp' };
    if (k === 'VP8X') return { ...v, r: 1 + b.readUIntLE(24, 3), c: 1 + b.readUIntLE(27, 3) };
    if (k === 'VP8L') { const n = b.readUInt32LE(21); return { ...v, r: (n & 0x3fff) + 1, c: (n >> 14 & 0x3fff) + 1 }; }
    if (k === 'VP8 ') return { ...v, r: b.readUInt16LE(26) & 0x3fff, c: b.readUInt16LE(28) & 0x3fff };
  }
  return null;
}

const SQL_TRO = 'SELECT loai, tro, TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM tro_ngay WHERE day BETWEEN ? AND ? GROUP BY loai, tro ORDER BY loai DESC, dat DESC';
// Phan doc nang cua trang Bao cao, chi doc: ban DEV gan store.bcNen de chay o luong phu (baocao-dev.js), LIVE tinh tai cho
function tinh(q, { tu, den, loai }) {
  const [tu2, den2] = BC.kyTruoc(tu, den), ngay = new Map(), mot = day => { let x = ngay.get(day); if (!x) ngay.set(day, x = { day, dat: 0, tra: 0, van: 0, choi: 0, moi: 0 }); return x; };
  for (const x of q('SELECT day, TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM tro_ngay WHERE loai = ? AND day BETWEEN ? AND ? GROUP BY day').all(loai, tu2, den)) Object.assign(mot(x.day), x);
  for (const x of q('SELECT t.day, COUNT(DISTINCT t.pid) n FROM tro_nguoi t JOIN players p ON p.id = t.pid WHERE p.loai = ? AND t.day BETWEEN ? AND ? GROUP BY t.day').all(loai, tu2, den)) mot(x.day).choi = x.n;
  for (const x of q("SELECT date(created / 1000, 'unixepoch', 'localtime') day, COUNT(*) n FROM players WHERE loai = ? GROUP BY 1 HAVING day BETWEEN ? AND ?").all(loai, tu2, den)) mot(x.day).moi = x.n;
  // Mot lan cong theo nguoi cho ca ba so: so nguoi choi ky nay, 10 nguoi thang nhieu nhat, 10 nguoi thua nhieu nhat
  const moi = q('SELECT p.id, p.name, TOTAL(t.dat) dat, TOTAL(t.tra) tra, TOTAL(t.van) van FROM tro_nguoi t JOIN players p ON p.id = t.pid WHERE p.loai = ? AND t.day BETWEEN ? AND ? GROUP BY p.id').all(loai, tu, den);
  const choi = [moi.length, q('SELECT COUNT(DISTINCT t.pid) n FROM tro_nguoi t JOIN players p ON p.id = t.pid WHERE p.loai = ? AND t.day BETWEEN ? AND ?').get(loai, tu2, den2).n];
  const nguoiTro = Object.fromEntries(q('SELECT t.tro, COUNT(DISTINCT t.pid) n FROM tro_nguoi t JOIN players p ON p.id = t.pid WHERE p.loai = ? AND t.day BETWEEN ? AND ? GROUP BY t.tro').all(loai, tu, den).map(x => [x.tro, x.n]));
  const dau = lai => moi.filter(x => lai(x) > 0).sort((a, b) => lai(b) - lai(a) || a.id - b.id).slice(0, 10);
  return {
    tu2, den2, ngay: [...ngay.values()], choi,
    tro: q(SQL_TRO).all(tu, den).filter(x => x.loai === loai).map(({ loai: _, ...x }) => ({ ...x, nguoi: nguoiTro[x.tro] || 0 })),
    gio: q('SELECT gio, TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM tro_gio WHERE loai = ? AND day BETWEEN ? AND ? GROUP BY gio ORDER BY gio').all(loai, tu, den),
    thang: dau(x => x.tra - x.dat), thua: dau(x => x.dat - x.tra),
    qc: q('SELECT n.day, x.id, x.ten, n.hien, n.bam, n.tien FROM qc_ngay n JOIN qc x ON x.id = n.qc WHERE n.day BETWEEN ? AND ? ORDER BY n.day, x.id').all(tu2, den),
    phi: q('SELECT id, day, ten, tien, thang FROM chi_phi ORDER BY day DESC, id DESC').all(),
  };
}

function gan({ store, laDev, Err, GAMES, blank, day, cfg, setCfg, lim, reason, getPlayer, mine, putW, full, player, pub, playerOf, dongTro }) {
  const { db, q, tx, audit } = store, bad = m => { throw new Err(400, m); }, vi = n => n.toLocaleString('vi-VN');
  const ten = Object.fromEntries(GAMES.map(g => [g.id, g.name]).concat([['ngoai', 'Casino ngoài']/*{DEV*/, ['xathan', 'Xạ Thần'], ['bosslon', 'Boss Lớn'], ['longhoni', 'Long Hổ Đại Chiến']/*LIVE:}*/])), CHINH = GAMES.map(g => g.id).filter(id => !KHONG_CHINH.includes(id));
  const chiThem = b => `CREATE TRIGGER IF NOT EXISTS ${b}_upd BEFORE UPDATE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END; CREATE TRIGGER IF NOT EXISTS ${b}_del BEFORE DELETE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END;`;
  const J = (r, k) => `COALESCE(json_extract(${r}.w, '$.${k}'), 0)`, diem = r => `${J(r, 'free')} + ${J(r, 'paid')} + ${J(r, 'locked')}`;
  const moLive = []; // chip da nam o ban Live truoc khi co so
  // Ghi mot dong nguon ngay trong trigger, de moi duong them tai khoan hay doi so du o Dev deu vao so
  const NAY = "date('now', 'localtime')";
  const ghiSql = (pid, loai, ng, dv, so) => `INSERT INTO nguon_nguoi SELECT ${pid}, ${NAY}, ${ng}, '${dv}', max(0, x), max(0, -x) FROM (SELECT ${so} x) WHERE x <> 0 ON CONFLICT DO UPDATE SET vao = vao + excluded.vao, ra = ra + excluded.ra;
      INSERT INTO nguon_ngay SELECT ${NAY}, ${loai}, ${ng}, '${dv}', max(0, x), max(0, -x) FROM (SELECT ${so} x) WHERE x <> 0 ON CONFLICT DO UPDATE SET vao = vao + excluded.vao, ra = ra + excluded.ra;
      UPDATE so_du SET so_${dv} = so_${dv} + (${so}) WHERE pid = ${pid};`;
  // Theo gio: moi thay doi cua tro_ngay (luu vi, ban Live, may) cong vao gio dang chay. Chi co so tu khi co bang nay
  const ghiGio = (d, t, v) => `INSERT INTO tro_gio VALUES(NEW.day, CAST(strftime('%H', 'now', 'localtime') AS INTEGER), NEW.loai, ${d}, ${t}, ${v}) ON CONFLICT DO UPDATE SET dat = dat + excluded.dat, tra = tra + excluded.tra, van = van + excluded.van;`;
  tx(() => {
    if (!q("SELECT 1 FROM pragma_table_info('players') WHERE name = 'loai'").get()) db.exec("ALTER TABLE players ADD COLUMN loai TEXT NOT NULL DEFAULT 'nguoi'");
    db.exec(`CREATE INDEX IF NOT EXISTS players_seen ON players(seen DESC, id DESC);
    CREATE TABLE IF NOT EXISTS so_du(pid INTEGER PRIMARY KEY, loai TEXT NOT NULL, chip INTEGER NOT NULL, diem INTEGER NOT NULL, van INTEGER NOT NULL, cho INTEGER NOT NULL DEFAULT 0, live INTEGER NOT NULL DEFAULT 0, so_chip INTEGER NOT NULL, so_diem INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS so_du_chip ON so_du(chip DESC, pid);
    CREATE TABLE IF NOT EXISTS nguon_nguoi(pid INTEGER NOT NULL, day TEXT NOT NULL, nguon TEXT NOT NULL, dv TEXT NOT NULL, vao INTEGER NOT NULL, ra INTEGER NOT NULL, PRIMARY KEY(pid, day, nguon, dv)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS nguon_ngay(day TEXT NOT NULL, loai TEXT NOT NULL, nguon TEXT NOT NULL, dv TEXT NOT NULL, vao INTEGER NOT NULL, ra INTEGER NOT NULL, PRIMARY KEY(day, loai, nguon, dv)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS tro_nguoi(pid INTEGER NOT NULL, day TEXT NOT NULL, tro TEXT NOT NULL, dat INTEGER NOT NULL, tra INTEGER NOT NULL, van INTEGER NOT NULL, PRIMARY KEY(pid, day, tro)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS tro_nguoi_day ON tro_nguoi(day, pid);
    CREATE TABLE IF NOT EXISTS tro_ngay(day TEXT NOT NULL, loai TEXT NOT NULL, tro TEXT NOT NULL, dat INTEGER NOT NULL, tra INTEGER NOT NULL, van INTEGER NOT NULL, PRIMARY KEY(day, loai, tro)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS tro_gio(day TEXT NOT NULL, gio INTEGER NOT NULL, loai TEXT NOT NULL, dat INTEGER NOT NULL, tra INTEGER NOT NULL, van INTEGER NOT NULL, PRIMARY KEY(day, gio, loai)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS chi_phi(id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, ten TEXT NOT NULL, tien INTEGER NOT NULL, thang INTEGER NOT NULL, at INTEGER NOT NULL, ai TEXT NOT NULL);
    CREATE TRIGGER IF NOT EXISTS tro_gio_them AFTER INSERT ON tro_ngay BEGIN ${ghiGio('NEW.dat', 'NEW.tra', 'NEW.van')} END;
    CREATE TRIGGER IF NOT EXISTS tro_gio_doi AFTER UPDATE ON tro_ngay BEGIN ${ghiGio('NEW.dat - OLD.dat', 'NEW.tra - OLD.tra', 'NEW.van - OLD.van')} END;
    CREATE TABLE IF NOT EXISTS lenh(key TEXT PRIMARY KEY, at INTEGER NOT NULL, ai TEXT NOT NULL, nd TEXT NOT NULL, kq TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS so_chinh(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, ai TEXT NOT NULL, pid INTEGER NOT NULL, viec TEXT NOT NULL, dv TEXT NOT NULL, so INTEGER NOT NULL, truoc INTEGER NOT NULL, sau INTEGER NOT NULL, lydo TEXT NOT NULL, kia INTEGER, key TEXT);
    CREATE INDEX IF NOT EXISTS so_chinh_pid ON so_chinh(pid, id);
    CREATE TABLE IF NOT EXISTS tile_so(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, ai TEXT NOT NULL, tro TEXT NOT NULL, truoc REAL, sau REAL, lydo TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS them_so(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, ai TEXT NOT NULL, khoa TEXT NOT NULL, truoc TEXT, sau TEXT, lydo TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sanh_so(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, ai TEXT NOT NULL, tro TEXT NOT NULL, truoc TEXT NOT NULL, sau TEXT NOT NULL, lydo TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS may(pid INTEGER PRIMARY KEY REFERENCES players(id), bat INTEGER NOT NULL DEFAULT 1, lan INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS may_lan ON may(bat, lan);
    CREATE TABLE IF NOT EXISTS mon(id INTEGER PRIMARY KEY AUTOINCREMENT, ten TEXT NOT NULL, loai TEXT NOT NULL, gia INTEGER NOT NULL, giatri TEXT NOT NULL, bat INTEGER NOT NULL, thutu INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS mon_doi(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, pid INTEGER NOT NULL, mon INTEGER NOT NULL, ten TEXT NOT NULL, loai TEXT NOT NULL, gia INTEGER NOT NULL, giatri TEXT NOT NULL, key TEXT NOT NULL UNIQUE);
    CREATE TABLE IF NOT EXISTS qc(id INTEGER PRIMARY KEY AUTOINCREMENT, ten TEXT NOT NULL, hinh TEXT NOT NULL, link TEXT NOT NULL, vitri TEXT NOT NULL, tu TEXT NOT NULL, den TEXT NOT NULL, thutu INTEGER NOT NULL, bat INTEGER NOT NULL, cach TEXT NOT NULL, gia INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS qc_hinh(ma TEXT PRIMARY KEY, kieu TEXT NOT NULL, r INTEGER NOT NULL, c INTEGER NOT NULL, data BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS sk_nhan(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, pid INTEGER NOT NULL, promo TEXT NOT NULL, slot TEXT NOT NULL, reward TEXT NOT NULL, amount INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS sk_nhan_promo ON sk_nhan(promo, id);
    CREATE TABLE IF NOT EXISTS sk_ngay(promo TEXT NOT NULL, day TEXT NOT NULL, xem INTEGER NOT NULL, bam INTEGER NOT NULL, PRIMARY KEY(promo, day)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS qc_ngay(qc INTEGER NOT NULL, day TEXT NOT NULL, hien INTEGER NOT NULL, bam INTEGER NOT NULL, tien INTEGER NOT NULL, PRIMARY KEY(qc, day)) WITHOUT ROWID;
    ${['lenh', 'so_chinh', 'tile_so', 'them_so', 'sanh_so', 'mon_doi', 'sk_nhan'].map(chiThem).join('\n')}
    CREATE TRIGGER IF NOT EXISTS so_du_them AFTER INSERT ON players BEGIN
      INSERT INTO so_du(pid, loai, chip, diem, van, so_chip, so_diem) VALUES(NEW.id, NEW.loai, ${J('NEW', 'chip')}, ${diem('NEW')}, ${J('NEW', 'played')}, 0, 0);
      ${['chip', 'diem'].map(dv => ghiSql('NEW.id', 'NEW.loai', "CASE NEW.loai WHEN 'may' THEN 'capmay' ELSE 'dau' END", dv, dv === 'chip' ? J('NEW', 'chip') : diem('NEW'))).join('\n')} END;
    CREATE TRIGGER IF NOT EXISTS so_du_doi AFTER UPDATE OF w ON players BEGIN UPDATE so_du SET chip = ${J('NEW', 'chip')}, diem = ${diem('NEW')}, van = ${J('NEW', 'played')} WHERE pid = NEW.id; END;
    CREATE TRIGGER IF NOT EXISTS so_du_xoa AFTER DELETE ON players BEGIN
      ${['chip', 'diem'].map(dv => ghiSql('OLD.id', 'OLD.loai', "'xoa'", dv, `(SELECT -so_${dv} FROM so_du WHERE pid = OLD.id)`)).join('\n')} DELETE FROM so_du WHERE pid = OLD.id; END;`);
  });

  // Chip o ban Casino Live nam trong bang rieng (live.js): theo doi bang trigger. live = vi o ban + cuoc chua chot; chot thi ghi dat, tra vao so
  const treoV = r => `(CASE WHEN ${r}.tra IS NULL THEN ${r}.dat ELSE 0 END)`, treoN = r => `(CASE WHEN ${r}.tra IS NULL AND ${r}.huy = 0 THEN ${r}.dat ELSE 0 END)`, liv = (r, x) => `UPDATE so_du SET live = live + ${x} WHERE pid = ${r}.pid;`;
  const chotSql = (tro, dk) => `INSERT INTO tro_nguoi SELECT NEW.pid, ${NAY}, ${tro}, NEW.dat, NEW.tra, 1 WHERE ${dk} ON CONFLICT DO UPDATE SET dat = dat + excluded.dat, tra = tra + excluded.tra, van = van + 1;
      INSERT INTO tro_ngay SELECT ${NAY}, loai, ${tro}, NEW.dat, NEW.tra, 1 FROM so_du WHERE pid = NEW.pid AND ${dk} ON CONFLICT DO UPDATE SET dat = dat + excluded.dat, tra = tra + excluded.tra, van = van + 1;
      UPDATE so_du SET so_chip = so_chip + NEW.tra - NEW.dat WHERE pid = NEW.pid AND ${dk};`;
  tx(() => {
    if (!q("SELECT 1 FROM sqlite_master WHERE name = 'lv_vi'").get() || q("SELECT 1 FROM sqlite_master WHERE name = 'so_lv_vi'").get()) return;
    if (!q("SELECT 1 FROM pragma_table_info('so_du') WHERE name = 'live'").get()) db.exec('ALTER TABLE so_du ADD COLUMN live INTEGER NOT NULL DEFAULT 0');
    db.exec(`CREATE TRIGGER so_lv_vi AFTER INSERT ON lv_vi BEGIN ${liv('NEW', 'NEW.chip')} END;
    CREATE TRIGGER so_lv_vi2 AFTER UPDATE OF chip ON lv_vi BEGIN ${liv('NEW', 'NEW.chip - OLD.chip')} END;
    CREATE TRIGGER so_lv_c1 AFTER INSERT ON lv_cuoc BEGIN ${liv('NEW', treoV('NEW'))} END;
    CREATE TRIGGER so_lv_c2 AFTER UPDATE ON lv_cuoc BEGIN ${liv('NEW', `${treoV('NEW')} - ${treoV('OLD')}`)} ${chotSql('NEW.ban', 'OLD.tra IS NULL AND NEW.tra IS NOT NULL AND NEW.hoan = 0')} END;
    CREATE TRIGGER so_lv_c3 AFTER DELETE ON lv_cuoc BEGIN ${liv('OLD', `-${treoV('OLD')}`)} END;
    CREATE TRIGGER so_lv_n1 AFTER INSERT ON lv_ngoai BEGIN ${liv('NEW', treoN('NEW'))} END;
    CREATE TRIGGER so_lv_n2 AFTER UPDATE ON lv_ngoai BEGIN ${liv('NEW', `${treoN('NEW')} - ${treoN('OLD')}`)} ${chotSql("'ngoai'", 'OLD.tra IS NULL AND NEW.tra IS NOT NULL')} END;`);
    for (const x of q('SELECT v.pid, v.chip + (SELECT COALESCE(SUM(dat), 0) FROM lv_cuoc c WHERE c.pid = v.pid AND c.tra IS NULL) + (SELECT COALESCE(SUM(dat), 0) FROM lv_ngoai n WHERE n.pid = v.pid AND n.tra IS NULL AND n.huy = 0) n FROM lv_vi v JOIN so_du s ON s.pid = v.pid').all()) { q('UPDATE so_du SET live = ? WHERE pid = ?').run(x.n, x.pid); moLive.push([x.pid, x.n]); }
  });

/*{DEV*/  // Van ban chung bi ep ket qua (lv_cuoc.ep, live.js): khong vao so cua tro; lai lo ghi nguon 'epbai'. Trigger chua biet cot nay thi tao lai
  tx(() => {
    const c2 = q("SELECT sql FROM sqlite_master WHERE type = 'trigger' AND name = 'so_lv_c2'").get()?.sql;
    if (!c2 || c2.includes('NEW.ep') || !q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = 'ep'").get()) return;
    db.exec(`DROP TRIGGER so_lv_c2; ${c2.replaceAll('NEW.hoan = 0', 'NEW.hoan = 0 AND NEW.ep = 0')}`);
  });
/*LIVE:}*/  // Goi sau khi dev.js da tao bang dev_so
  // tran = tong chip mon loai chip duoc phat tu truoc toi nay, da = da phat. DEV: mon co truoc cot nay chua co muc nen tam khong doi duoc. LIVE: chua co muc la khong gioi han, chi Chu dat duoc nhu vay
  function themTran() {
    if (!q("SELECT 1 FROM pragma_table_info('mon') WHERE name = 'tran'").get()) tx(() => db.exec(`ALTER TABLE mon ADD COLUMN tran INTEGER; ALTER TABLE mon ADD COLUMN da INTEGER NOT NULL DEFAULT 0;
      UPDATE mon SET da = (SELECT COALESCE(SUM(CAST(d.giatri AS INTEGER)), 0) FROM mon_doi d WHERE d.mon = mon.id AND d.loai = 'chip') WHERE loai = 'chip';`));
  }
  if (!laDev) themTran();
  function noiDev() {
    // Su kien mau de xem giao dien, chi them mot lan vao co so du lieu Dev. Live khong co
    themTran();
    if (laDev && !q("SELECT 1 FROM audit WHERE action = 'Thêm sự kiện mẫu'").get()) tx(() => {
      const k = cfg(), mau = (id, x) => ({ id: 'mau-' + id, on: true, type: 'mission', title: '', desc: '', reward: 'chip', amount: 100, start: '', end: '', code: '', game: '', goal: 1, noi: 'ca', kieu: 'anh', noidung: '', hinh: '', toi: '', nut: '', dk: '', dkn: 0, gioihan: 0, suat: 0, gioTu: '', gioDen: '', ...x }), m = (goal, amount, reward = 'chip', game = '', ten = '') => ({ ten, game, goal, reward, amount });
      k.promos.push(mau('muc', { title: 'Đường ra vịnh lớn', desc: 'Chơi càng nhiều ván, mở thêm mức thưởng', kieu: 'muc', moc: [m(10, 200), m(30, 500), m(80, 1200), m(150, 3, 'spin')] }),
        mau('nv', { title: 'Sổ nhiệm vụ', desc: 'Thử mỗi trò vài ván để nhận chip', kieu: 'nv', moc: [m(5, 200, 'chip', 'taixiu'), m(5, 200, 'chip', 'baucua'), m(3, 1, 'spin', 'longho')] }),
        mau('tanthu', { type: 'gift', title: 'Lì xì tân thủ', desc: 'Quà cho tài khoản mới tạo', amount: 1000, dk: 'moi', dkn: 7, suat: 500 }),
        mau('diemdanh', { type: 'gift', title: 'Bảy ngày thắp đèn', desc: 'Điểm danh đủ chuỗi để nhận thưởng', amount: 200, reward: 'point', noi: 'popup', dk: 'diemdanh', dkn: 7, toi: 'checkin', nut: 'Đi điểm danh' }));
      setCfg(k); audit('DEV', 'Thêm sự kiện mẫu', '4 sự kiện, chỉ ở môi trường DEV');
    });
    // Lenh cong tru cua trang Dev ghi thang vao vi: doc tu so rieng cua no. Bang dev_so do dev.js tao, may chu Dev goi truoc
    if (laDev && q("SELECT 1 FROM sqlite_master WHERE name = 'dev_so'").get()) db.exec(`CREATE TRIGGER IF NOT EXISTS so_du_dev AFTER INSERT ON dev_so WHEN NEW.viec IN ('credit', 'burn', 'set') BEGIN
      ${ghiSql('NEW.pid', '(SELECT loai FROM so_du WHERE pid = NEW.pid)', "'dev'", 'chip', "CASE json_extract(NEW.nd, '$[2]') WHEN 'chip' THEN NEW.sau - NEW.truoc ELSE 0 END")}
      ${ghiSql('NEW.pid', '(SELECT loai FROM so_du WHERE pid = NEW.pid)', "'dev'", 'diem', "CASE json_extract(NEW.nd, '$[2]') WHEN 'chip' THEN 0 ELSE NEW.sau - NEW.truoc END")} END`);
  }

  const phat = {}; // phat-dev.js (chi DEV) gan ham kiem muc va tran vao day; LIVE de trong

  // ===== So chip =====
  function nguon(pid, ng, dv, so) {
    if (!so) return;
    if (!['dau', 'lech', /*{DEV*/'epbai', /*LIVE:}*/'xoa'].includes(ng)) store.lyDo?.(pid, dv, so, ng); // so cai (socai.js): cac muc kia khong doi vi luc nay, hay noi goi tu bao ly do
    const { loai } = q('SELECT loai FROM so_du WHERE pid = ?').get(pid), v = Math.max(0, so), r = Math.max(0, -so);
    q('INSERT INTO nguon_nguoi VALUES(?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET vao = vao + excluded.vao, ra = ra + excluded.ra').run(pid, day(), ng, dv, v, r);
    q('INSERT INTO nguon_ngay VALUES(?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET vao = vao + excluded.vao, ra = ra + excluded.ra').run(day(), loai, ng, dv, v, r);
    q(dv === 'chip' ? 'UPDATE so_du SET so_chip = so_chip + ? WHERE pid = ?' : 'UPDATE so_du SET so_diem = so_diem + ? WHERE pid = ?').run(so, pid);
  }
  // Trigger da mo so bang so du luc tao; con thieu phan chip dang nam trong van do mang theo
  function moSo(pid, w) {
    const cho = dangGiu(w.live); if (!cho) return;
    q('UPDATE so_du SET cho = ? WHERE pid = ?').run(cho, pid); nguon(pid, 'dau', 'chip', cho);
  }
  tx(() => {
    const cu = q('SELECT id, loai, w FROM players WHERE id NOT IN (SELECT pid FROM so_du)').all();
    for (const p of cu) { const w = { ...blank(), ...JSON.parse(p.w) }; q('INSERT INTO so_du(pid, loai, chip, diem, van, so_chip, so_diem) VALUES(?, ?, ?, ?, ?, 0, 0)').run(p.id, p.loai, w.chip, w.free + w.paid + w.locked, w.played); nguon(p.id, 'dau', 'chip', w.chip); nguon(p.id, 'dau', 'diem', w.free + w.paid + w.locked); moSo(p.id, w); }
    for (const [pid, n] of moLive) nguon(pid, 'dau', 'chip', n);
  });
  const so3 = v => Array.isArray(v) && v.length === 3 && v.every(n => Number.isSafeInteger(n) && n >= 0);
  // Moi lan luu vi: so dem dat/tra cua tung tro (w.so) chi tang, phan tang them ghi vao so theo ngay
  function luu(p, cu, w) {
    const a = cu.so || {}, b = w.so && typeof w.so === 'object' && !Array.isArray(w.so) ? w.so : {}, moi = {}; let lai = 0;
    for (const { id } of /*{DEV*/[...GAMES, { id: 'texas' }, { id: 'xathan' }, { id: 'bosslon' }] /* tro chi co o phong choi chung cua DEV (dev/phong-texas.js), Xa Than va Boss Lon (ban ca DEV, sach so chip) *//*LIVE:GAMES}*/) {
      const x = so3(a[id]) ? a[id] : [0, 0, 0], y = so3(b[id]) && b[id].every((n, i) => n >= x[i]) ? b[id] : x;
      if (y.some(Boolean)) moi[id] = y;
      const [d, t, v] = y.map((n, i) => n - x[i]);
      if (!d && !t && !v) continue;
      lai += t - d;
      q('INSERT INTO tro_nguoi VALUES(?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET dat = dat + excluded.dat, tra = tra + excluded.tra, van = van + excluded.van').run(p.id, day(), id, d, t, v);
      q('INSERT INTO tro_ngay VALUES(?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET dat = dat + excluded.dat, tra = tra + excluded.tra, van = van + excluded.van').run(day(), p.loai, id, d, t, v);
    }
    w.so = moi;
    const doi0 = Number.isSafeInteger(cu.doi) ? cu.doi : 0, doi = Number.isSafeInteger(w.doi) && w.doi > doi0 ? w.doi : doi0, d = doi - doi0; w.doi = doi; // diem da doi lay chip o sanh
    const them = w.free + w.paid + w.locked - cu.free - cu.paid - cu.locked + d, luot = (w.spun !== cu.spun) + Math.max(0, cu.spins - w.spins);
    if (d) { nguon(p.id, 'doidiem', 'chip', d * 10); nguon(p.id, 'doidiem', 'diem', -d); }
    if (them > 0 && them <= luot * (phat.giaiToiDa?.() ?? 100)) nguon(p.id, 'vongquay', 'diem', them);
    if (laDev && w.devCong > (cu.devCong || 0)) nguon(p.id, 'dev', 'chip', w.devCong - (cu.devCong || 0)); // nut cong chip thu ngay trong tro
    const cho = dangGiu(w.live) - dangGiu(cu.live);
    if (lai || cho) q('UPDATE so_du SET so_chip = so_chip + ?, cho = cho + ? WHERE pid = ?').run(lai, cho, p.id);
    // Do da doi do may chu giu; chi duoc deo thu da co
    if (cu.tui) w.tui = cu.tui; else delete w.tui;
    const deo = {}; for (const k of ['khung', 'danhhieu']) if (w.tui?.[k]?.includes(w.deo?.[k])) deo[k] = w.deo[k];
    if (ANH_DD.includes(w.deo?.anh)) deo.anh = w.deo.anh; // anh dai dien: ai cung chon duoc, chi nhan ma trong bo co san
    w.deo = deo;
  }

  // ===== Chinh so du: moi lenh co khoa rieng, gui lai cung khoa thi tra ket qua cu =====
  function motLan(c, viec, nd, fn) {
    const { key } = c.body, ai = c.admin.name;
    if (typeof key !== 'string' || !/^[\w-]{8,64}$/.test(key)) bad('Thiếu khóa chống gửi trùng.');
    const s = JSON.stringify([viec, nd]), cu = q('SELECT nd, kq FROM lenh WHERE key = ?').get(key);
    if (cu) { if (cu.nd !== s) throw new Err(409, 'Khóa này đã dùng cho lệnh khác, không áp dụng.'); return { ...JSON.parse(cu.kq), trung: true }; }
    const kq = fn(key, ai); q('INSERT INTO lenh VALUES(?, ?, ?, ?, ?)').run(key, Date.now(), ai, s, JSON.stringify(kq));
    return { ...kq, trung: false };
  }
  const soNguyen = (n, min, max = TOI_DA) => { if (!Number.isSafeInteger(n) || n < min || n > max) bad(`Số lượng là số nguyên từ ${vi(min)} đến ${vi(max)}.`); return n; };
  const DV = { chip: 'chip', diem: 'điểm' }, co = (w, dv) => dv === 'chip' ? w.chip : w.free + w.paid; // diem khoa khong tinh, khong dung toi
  function doiVi(w, dv, so) {
    const t = co(w, dv);
    if (t + so < 0) bad(`Tài khoản chỉ còn ${vi(t)} ${DV[dv]}, không trừ được ${vi(-so)}.`);
    if (t + so > Number.MAX_SAFE_INTEGER) bad('Số dư sau khi cộng quá lớn.');
    if (dv === 'chip') w.chip += so; else if (so > 0) w.free += so; else { const f = Math.min(-so, w.free); w.free -= f; w.paid -= -so - f; }
    return [t, t + so];
  }
  function apVi(p, viec, ng, dv, so, { ai, lydo, kia = null, key = null }) {
    const w = JSON.parse(p.w), [truoc, sau] = doiVi(w, dv, so);
    p.ver = putW(p, w); p.w = JSON.stringify(w); nguon(p.id, ng, dv, so);
    q('INSERT INTO so_chinh(at, ai, pid, viec, dv, so, truoc, sau, lydo, kia, key) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(Date.now(), ai, p.id, viec, dv, so, truoc, sau, lydo, kia, key);
    return { truoc, sau };
  }

  // ===== Ten hien cho nguoi choi: ban Live luon ghi ro may, ban Dev thi khong (dau moi truong nam trong co so du lieu) =====
  const tenHien = p => p.loai === 'may' && !laDev ? `${p.name} (Máy)` : p.name;

  // ===== Tai khoan may =====
  const luong = moLuong(), MAY0 = { bat: false, giay: 10, van: 3, moi: 40 }, caiMay = () => ({ ...MAY0, ...cfg().may });
  const A = ['gio', 'may', 'sao', 'bien', 'trang', 'nang', 'song', 'suong', 'la', 'mua', 'doi', 'suoi', 'keo', 'banh', 'dua', 'xoai', 'meo', 'tho', 'cao', 'vit'], B = ['xanh', 'vui', 'nho', 'bay', 'luoi', 'nhanh', 'cam', 'hong', 'ngoc', 'dem', 'sang', 'tron', 'mo', 'lac', 'ngu', 'cuoi'];
  function nick() { for (;;) { const n = `${A[crypto.randomInt(A.length)]}${B[crypto.randomInt(B.length)]}${crypto.randomInt(3) ? crypto.randomInt(1, 1000) : ''}`; if (!q('SELECT 1 FROM players WHERE key = ?').get(n)) return n; } }
  let dangChoi = false, hen = null, loiMay = '', dong = false;
  async function nhipMay() {
    const k = caiMay(); if (dangChoi || dong || !k.bat) return 0;
    dangChoi = true;
    try {
      const ds = q('SELECT p.id, p.ver, p.w FROM may m JOIN players p ON p.id = m.pid JOIN so_du s ON s.pid = m.pid WHERE m.bat = 1 AND p.locked = 0 AND s.chip >= 10 ORDER BY m.lan LIMIT ?').all(k.moi), c = cfg();
      if (!ds.length) return 0;
      const ngung = dongTro(c), tro = GAMES.filter(g => g.ready && !ngung.includes(g.id)).map(g => g.id); if (!tro.length) return 0; // ngung: ke ca tro tu ngung
      const kq = await luong.goi('choi', { tile: c.tile || {}, tro, n: k.van, ds: ds.map(p => [p.id, p.ver, p.w]) });
      if (dong) return 0;
      tx(() => { for (const [id, ver, s] of kq) { const p = q('SELECT * FROM players WHERE id = ?').get(id); if (!p || p.ver !== ver || p.locked) continue; const w = JSON.parse(s), cu = JSON.parse(p.w); store.lyDo?.(id, 'chip', w.chip - cu.chip, 'van:may'); luu(p, cu, w); putW(p, w); q('UPDATE may SET lan = ? WHERE pid = ?').run(Date.now(), id); } });
      loiMay = ''; return kq.length;
    } catch (e) { if (!dong) { loiMay = 'Máy tự chơi gặp lỗi, xem cửa sổ máy chủ.'; console.error(e); } return 0; } finally { dangChoi = false; }
  }
  const henMay = () => { clearInterval(hen); hen = null; const k = caiMay(); if (k.bat) { hen = setInterval(nhipMay, k.giay * 1000); hen.unref(); } };
  henMay();

  // Tro dang chinh muc tra, hay vua doi trong 3 ngay (van do giu muc cu): soi.js khong so theo bang he so goc. Doc lai moi 30 giay va sau moi lan doi
  let chinhNho = null;
  // Muc duoc phep o tung tro cho soi.js: muc dang chay va moi muc da chay trong 3 ngay (nguoi mat mang luu tre). Tro bai con o mac dinh trong khoang do thi khong gioi han
  const mucHop = () => {
    const c = cfg().sanh || {}, ls = q('SELECT tro, truoc, sau FROM sanh_so WHERE at > ?').all(Date.now() - 3 * 864e5), ra = {};
    for (const id of SANH_NOI) {
      const ds = [c[id] ?? null, ...ls.filter(x => x.tro === id).flatMap(x => [JSON.parse(x.truoc), JSON.parse(x.sau)])];
      if (ds.every(x => x === null) || (!coPhao(id) && ds.includes(null))) continue;
      ra[id] = [...new Set(ds.flatMap(x => x ? Object.values(x).flat() : SANH[id].flatMap(s => s.muc)))];
    }
    // Gia mot vien phao so voi muc dan, cao nhat trong khoang do
    const gia = {}; for (const id of Object.keys(SANH).filter(coPhao)) gia[id] = Math.max(...[cfg().phao?.[id], ...ls.filter(x => x.tro === 'phao:' + id).flatMap(x => [JSON.parse(x.truoc), JSON.parse(x.sau)])].map(x => (x || PHAO_GOC).gia));
    return { sanh: ra, giaPhao: gia };
  };
  const daChinh = () => { if (!chinhNho || Date.now() - chinhNho.luc > 30000) chinhNho = { luc: Date.now(), ds: new Set([...Object.keys(cfg().tile || {}), ...q('SELECT DISTINCT tro FROM tile_so WHERE at > ? UNION SELECT khoa FROM them_so WHERE at > ?').all(Date.now() - 3 * 864e5, Date.now() - 3 * 864e5).map(x => x.tro)].map(k => k.split(':')[1] ?? k)) }; return chinhNho.ds; };

  // Su kien: may chu da ghi claims va cong thuong trong cung giao dich; o day ghi so va danh sach nguoi nhan
  function nhanQua(pid, promo, slot, m) {
    q('INSERT INTO sk_nhan(at, pid, promo, slot, reward, amount) VALUES(?, ?, ?, ?, ?, ?)').run(Date.now(), pid, promo.id, slot, m.reward, m.amount);
    if (m.reward !== 'spin') nguon(pid, promo.id.startsWith('km-') ? 'khuyenmai' : promo.type === 'code' ? 'ma' : 'qua', // km-: ma cua dai ly (khuyenmai.js)
      m.reward === 'chip' ? 'chip' : 'diem', m.amount);
  }

  // ===== Quang cao =====
  const qcChay = (x, d = day()) => !!x.bat && !!x.hinh && (!x.tu || x.tu <= d) && (!x.den || x.den >= d);
  let qcNho = null, dem = new Map(), thay = new Map(), tranMang = new Map(), muoi = crypto.randomBytes(16);
  const qcMo = () => { const d = day(); if (qcNho?.d !== d) qcNho = { d, ds: q('SELECT * FROM qc WHERE bat = 1 ORDER BY thutu, id').all().filter(x => qcChay(x, d)) }; return qcNho.ds; };
  const soNgay = d => new Date(+d.slice(0, 4), +d.slice(5, 7), 0).getDate();
  // Gop so dem trong bo nho xuong co so du lieu. tien tinh bang phan nghin dong nen luon la so nguyen, tinh theo don gia luc dem
  function qcDon() {
    const ds = Object.fromEntries(q('SELECT id, cach, gia FROM qc').all().map(x => [x.id, x])), ghi = q('INSERT INTO qc_ngay VALUES(?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET hien = hien + excluded.hien, bam = bam + excluded.bam, tien = tien + excluded.tien');
    const ghiSk = q('INSERT INTO sk_ngay VALUES(?, ?, ?, ?) ON CONFLICT DO UPDATE SET xem = xem + excluded.xem, bam = bam + excluded.bam');
    for (const [k, [h, b]] of dem) { const [id, d] = k.split('|'), x = ds[id]; if (id.startsWith('sk:')) ghiSk.run(id.slice(3), d, h, b); else if (x) ghi.run(+id, d, h, b, x.cach === 'nghin' ? h * x.gia : x.cach === 'bam' ? b * x.gia * 1000 : 0); }
    dem.clear();
    const d = day(); for (const x of qcMo()) if (x.cach === 'thang' && !q('SELECT 1 FROM qc_ngay WHERE qc = ? AND day = ? AND tien > 0').get(x.id, d)) ghi.run(x.id, d, 0, 0, Math.round(x.gia * 1000 / soNgay(d)));
    const n = Date.now(); for (const [k, t] of thay) if (t < n) thay.delete(k); for (const [k, x] of tranMang) if (x.het < n) tranMang.delete(k);
  }
  const henQc = setInterval(() => { try { tx(qcDon); } catch (e) { console.error(e); } }, 10000); henQc.unref();
  function docQc(x) {
    const s = (k, max) => { const v = x?.[k] ?? ''; if (typeof v !== 'string' || v.length > max) bad('Dữ liệu không hợp lệ'); return v.trim(); }, ngay = k => { const v = s(k, 10); if (v && (!/^\d{4}-\d\d-\d\d$/.test(v) || isNaN(Date.parse(v)))) bad('Ngày không hợp lệ.'); return v; };
    const o = { ten: s('ten', 60), hinh: s('hinh', 64), link: s('link', 500), vitri: s('vitri', 20), tu: ngay('tu'), den: ngay('den'), thutu: x?.thutu ?? 0, bat: x?.bat === true ? 1 : 0, cach: s('cach', 10), gia: x?.gia };
    if (o.ten.length < 2) bad('Nhập tên đối tác.');
    let u; try { u = new URL(o.link); } catch { bad('Link không hợp lệ.'); } if (u.protocol !== 'https:' || u.username || u.password) bad('Link phải bắt đầu bằng https://'); o.link = u.href;
    if (!Object.hasOwn(VI_TRI, o.vitri) || !Object.hasOwn(CACH, o.cach)) bad('Dữ liệu không hợp lệ');
    if (o.tu && o.den && o.den < o.tu) bad('Ngày kết thúc phải sau ngày bắt đầu.');
    soNguyen(o.thutu, 0, 999); if (!Number.isSafeInteger(o.gia) || o.gia < 0 || o.gia > 1e10) bad('Đơn giá là số đồng nguyên, từ 0 đến 10 tỷ.');
    if (o.hinh && !q('SELECT 1 FROM qc_hinh WHERE ma = ?').get(o.hinh)) bad('Hình chưa được tải lên.');
    if (o.bat && !o.hinh) bad('Cần có hình thì mới bật được.');
    return o;
  }

  // ===== Bao cao =====
  function khoang(c) {
    const f = k => { const v = c.query.get(k) || ''; return /^\d{4}-\d\d-\d\d$/.test(v) ? v : null; }, den = f('den') || day(), tu = f('tu') || day(29);
    if (tu > den) bad('Ngày bắt đầu phải trước ngày kết thúc.'); return [tu, den];
  }
  function tongHop() {
    const o = {};
    for (const loai of ['nguoi', 'may']) {
      const t = q('SELECT COUNT(*) n, TOTAL(chip) chip, TOTAL(diem) diem, TOTAL(cho) cho, TOTAL(live) live, TOTAL(so_chip) so, TOTAL(so_diem) sodiem, TOTAL(chip <> so_chip - cho - live OR diem <> so_diem) nlech FROM so_du WHERE loai = ?').get(loai);
      const ng = q("SELECT TOTAL(vao) vao, TOTAL(ra) ra FROM nguon_ngay WHERE loai = ? AND dv = 'chip'").get(loai), tr = q('SELECT TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM tro_ngay WHERE loai = ?').get(loai);
      o[loai] = { ...t, ...ng, ...tr, lech: t.chip + t.cho + t.live - t.so, lechDiem: t.diem - t.sodiem, lechSo: t.so - (ng.vao - ng.ra + tr.tra - tr.dat) };
    }
    return o;
  }
  const bcNguon = (tu, den) => q('SELECT loai, nguon, dv, TOTAL(vao) vao, TOTAL(ra) ra FROM nguon_ngay WHERE day BETWEEN ? AND ? GROUP BY loai, nguon, dv ORDER BY loai DESC, dv, vao DESC').all(tu, den);
  const bcTro = (tu, den) => q(SQL_TRO).all(tu, den);
  const bcNgay = (tu, den) => q(`SELECT day, loai, TOTAL(vao) vao, TOTAL(ra) ra, TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM (SELECT day, loai, vao, ra, 0 dat, 0 tra, 0 van FROM nguon_ngay WHERE dv = 'chip' AND day BETWEEN ?1 AND ?2 UNION ALL SELECT day, loai, 0, 0, dat, tra, van FROM tro_ngay WHERE day BETWEEN ?1 AND ?2) GROUP BY day, loai ORDER BY day DESC, loai DESC`).all(tu, den);
  const bcNguoi = (tu, den, loai, n, tuDong) => q(`SELECT p.id, p.name, p.loai, s.chip, t.dat, t.tra, t.van, COALESCE((SELECT TOTAL(vao) FROM nguon_nguoi g WHERE g.pid = p.id AND g.dv = 'chip' AND g.nguon <> 'dau' AND g.day BETWEEN ?1 AND ?2), 0) nhan
    FROM (SELECT pid, TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM tro_nguoi WHERE day BETWEEN ?1 AND ?2 GROUP BY pid) t JOIN players p ON p.id = t.pid JOIN so_du s ON s.pid = t.pid WHERE p.loai = ?3 ORDER BY t.dat - t.tra DESC, p.id LIMIT ?4 OFFSET ?5`).all(tu, den, loai, n, tuDong);
  const bcQc = (tu, den) => { qcDon(); return q('SELECT x.id, x.ten, x.vitri, x.cach, x.gia, x.bat, TOTAL(n.hien) hien, TOTAL(n.bam) bam, TOTAL(n.tien) tien FROM qc_ngay n JOIN qc x ON x.id = n.qc WHERE n.day BETWEEN ? AND ? GROUP BY x.id ORDER BY tien DESC, x.id').all(tu, den); };
  // Du lieu cho trang Bao cao (admin-bc.js): ky dang xem va ky truoc cung so ngay. Phep tinh o baocao-tinh.js
  async function bcDayDu(c) {
    const [tu, den] = khoang(c), loai = c.query.get('loai') === 'may' ? 'may' : 'nguoi';
    if (BC.soNgay(tu, den) > 366) bad('Chọn khoảng tối đa 366 ngày.');
    qcDon();
    // Cho do ti le mac dinh truoc roi moi doc, nhu khi tinh tai cho thi so lieu la luc sau cung
    const t = cfg().tile || {}, md = await luong.goi('bang', { tile: {} }), o = { tu, den, loai };
    const { tu2, den2, ngay, choi, tro, gio, thang, thua, qc, phi } = await (store.bcNen?.(o) ?? tinh(q, o));
    return { mayChu: true, tu, den, tu2, den2, loai, ngay, choi, tro, gio, thang, thua, qc, phi, muc: t, macdinh: md.bang };
  }
  const LOAI = { nguoi: 'Người thật', may: 'Máy' };
  const o = v => { let s = String(v ?? ''); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const CSV = {
    ngay: (a, b) => [['Ngày', 'Loại', 'Chip phát ra', 'Chip thu về', 'Chip đặt', 'Chip trả', 'Chênh lệch (đặt - trả)', 'Số ván'], bcNgay(a, b).map(x => [x.day, LOAI[x.loai], x.vao, x.ra, x.dat, x.tra, x.dat - x.tra, x.van])],
    tro: (a, b) => [['Trò', 'Loại', 'Chip đặt', 'Chip trả', 'Chênh lệch (đặt - trả)', 'Tỉ lệ trả đo được (%)', 'Số ván'], bcTro(a, b).map(x => [ten[x.tro] ?? x.tro, LOAI[x.loai], x.dat, x.tra, x.dat - x.tra, x.dat ? (x.tra / x.dat * 100).toFixed(2) : '', x.van])],
    nguon: (a, b) => [['Nguồn', 'Loại', 'Đơn vị', 'Phát ra', 'Thu về'], bcNguon(a, b).map(x => [NGUON[x.nguon] ?? x.nguon, LOAI[x.loai], DV[x.dv], x.vao, x.ra])],
    nguoi: (a, b) => [['Tên', 'Loại', 'Chip đang có', 'Chip đặt', 'Chip trả', 'Chip thua (âm là thắng)', 'Chip nhận (tặng, mã, cộng, đổi điểm)', 'Số ván'], ['nguoi', 'may'].flatMap(l => bcNguoi(a, b, l, 5000, 0)).map(x => [x.name, LOAI[x.loai], x.chip, x.dat, x.tra, x.dat - x.tra, x.nhan, x.van])],
    quangcao: (a, b) => [['Đối tác', 'Vị trí', 'Cách tính', 'Đơn giá (đồng)', 'Lượt hiện', 'Lượt bấm', 'Doanh thu (đồng)'], bcQc(a, b).map(x => [x.ten, VI_TRI[x.vitri], CACH[x.cach], x.gia, x.hien, x.bam, Math.round(x.tien / 1000)])],
  };

  const admin = (fn, max = 8192) => ({ role: 'admin', max, fn });
  const lapKq = (c, id) => { const p = Number.isSafeInteger(id) && q('SELECT * FROM mon WHERE id = ?').get(id); if (!p) throw new Err(404, 'Không có món này'); return p; };
  let bxhNho = null;
  const docMon = x => {
    const o = { ten: typeof x?.ten === 'string' ? x.ten.trim() : '', loai: x?.loai, gia: x?.gia, giatri: x?.giatri, bat: x?.bat === true ? 1 : 0, thutu: x?.thutu ?? 0 };
    if (o.ten.length < 2 || o.ten.length > 40) bad('Tên món từ 2 đến 40 ký tự.');
    soNguyen(o.gia, 1); soNguyen(o.thutu, 0, 999);
    if (o.loai === 'chip') o.giatri = String(soNguyen(o.giatri, 1)); else if (o.loai === 'khung') { if (typeof o.giatri !== 'string' || !Object.hasOwn(KHUNG, o.giatri)) bad('Chọn một khung ảnh.'); }
    else if (o.loai === 'danhhieu') { o.giatri = typeof o.giatri === 'string' ? o.giatri.trim() : ''; if (!/^[\p{Script=Latin}\p{M}0-9 ]{2,24}$/u.test(o.giatri)) bad('Danh hiệu gồm 2 đến 24 chữ cái, số hoặc dấu cách.'); } else bad('Chỉ có ba loại: chip, khung ảnh, danh hiệu.');
    if (CAM.test(o.ten) || CAM.test(o.giatri)) bad('Món đổi thưởng chỉ là đồ trong trò, không ghi tiền, thẻ hay quà có giá trị thật.');
    return o;
  };
  // Moi mon loai chip co tong chip duoc phat (LIVE: Chu duoc de trong, la khong gioi han). Tra ve so chip lenh nay cho phep phat THEM (phongthu.js dem vao han muc va muc can nguoi thu hai duyet).
  // Dem ca khi mon dang tat, nen bat lai khong can xin. Doi re hon thi phan con lai bi tinh lai tu dau, vi muc cu duoc dong y theo gia cu
  const conPhat = m => m.tran == null && !laDev ? Infinity : Math.max(0, (m.tran ?? 0) - m.da);
  function tranMon(m, cu, x, chu) {
    if (m.loai !== 'chip') return { tran: null, them: 0 };
    const reLive = () => BigInt(m.giatri) * BigInt(cu.gia) > BigInt(cu.giatri) * BigInt(m.gia);
    if (!laDev && (x.tran === null && chu || x.tran == null && cu?.tran == null)) { // mon khong co tran: nguoi khac chi doi ten, thu tu, gia dat hon, hoac tat
      if (!chu && (!cu || cu.tran != null || reLive() || m.bat && !cu.bat)) throw new Err(403, 'Nhập tổng chip được phát để tính vào hạn mức của bạn. Món không có tổng chip thì chỉ Chủ lưu được.');
      return { tran: null, them: 0 };
    }
    const tran = x.tran == null && cu ? cu.tran : soNguyen(x.tran, 1); if (tran !== null && tran < +m.giatri) bad('Tổng chip được phát phải từ số chip của một lần đổi trở lên.');
    const con = conPhat({ tran, da: cu?.da ?? 0 }), reHon = cu && BigInt(m.giatri) * BigInt(cu.gia) > BigInt(cu.giatri) * BigInt(m.gia);
    if (cu && !laDev && cu.tran == null) return { tran, them: cu.bat && !reHon ? 0 : con }; // LIVE: dat tran cho mon khong gioi han dang chay la siet lai; mon dang tat thi tinh het
    return { tran, them: !cu || reHon ? con : Math.max(0, con - conPhat(cu)) };
  }
  // Mon dang ra sao, de biet nguoi khac da sua tu luc mo trang hay tu luc xin duyet. Khong gom 'da' vi nguoi choi doi lien tuc
  const dauMon = id => { const m = q('SELECT * FROM mon WHERE id = ?').get(id); return JSON.stringify([m.ten, m.gia, m.giatri, m.bat, m.thutu, m.tran]); };
  const maKhoa = c => { if (typeof c.body.key !== 'string' || !/^[\w-]{8,64}$/.test(c.body.key)) bad('Thiếu khóa chống gửi trùng.'); return c.body.key; };

  const routes = {
    // ----- Nguoi choi thay -----
    'GET /api/bxh': pub(0, () => {
      if (!bxhNho || bxhNho.het < Date.now()) bxhNho = { het: Date.now() + 10000, list: q('SELECT p.name, p.loai, p.w FROM so_du s JOIN players p ON p.id = s.pid WHERE p.locked = 0 ORDER BY s.chip DESC, s.pid LIMIT 20').all().map(p => { const w = JSON.parse(p.w), t = { ten: tenHien(p), chip: w.chip, ...w.deo }; if (p.loai === 'may' && !laDev) t.may = true; return t; }) };
      return { list: bxhNho.list };
    }),
    'GET /api/doithuong': player(0, c => ({ mon: q(`SELECT id, ten, loai, gia, giatri FROM mon WHERE bat = 1 AND (loai <> 'chip' OR ${laDev ? '' : 'tran IS NULL OR '}da + CAST(giatri AS INTEGER) <= tran) ORDER BY thutu, id`).all(), khung: KHUNG, tui: JSON.parse(c.player.w).tui || {} })),
    'POST /api/doithuong': player(4096, c => {
      const key = `${c.player.id}:${maKhoa(c)}`, cu = q('SELECT mon FROM mon_doi WHERE key = ?').get(key);
      if (cu) { if (cu.mon !== c.body.id) throw new Err(409, 'Khóa này đã dùng cho món khác.'); return { ...full(c.player), trung: true }; }
      const w = mine(c), m = lapKq(c, c.body.id); if (!m.bat) bad('Món này đang tạm dừng.');
      if (m.loai !== 'chip' && w.tui?.[m.loai]?.includes(m.giatri)) bad('Bạn đã có món này rồi.');
      if (m.loai === 'chip' && !(conPhat(m) >= +m.giatri)) bad('Món này đã phát hết mức.');
      const p = c.player, tru = { ai: '(người chơi)', lydo: `Đổi thưởng: ${m.ten}`, key };
      apVi(p, 'doithuong', 'doithuong', 'diem', -m.gia, tru);
      if (m.loai === 'chip') { apVi(p, 'doithuong', 'doithuong', 'chip', +m.giatri, tru); q('UPDATE mon SET da = da + ? WHERE id = ?').run(+m.giatri, m.id); }
      else { const v = JSON.parse(p.w); v.tui = { ...v.tui, [m.loai]: [...(v.tui?.[m.loai] || []), m.giatri] }; v.deo = { ...v.deo, [m.loai]: m.giatri }; p.w = JSON.stringify(v); p.ver = putW(p, v); }
      q('INSERT INTO mon_doi(at, pid, mon, ten, loai, gia, giatri, key) VALUES(?, ?, ?, ?, ?, ?, ?, ?)').run(Date.now(), p.id, m.id, m.ten, m.loai, m.gia, m.giatri, key);
      return { ...full(getPlayer(p.id)), trung: false };
    }),
    'GET /api/qc/hinh': pub(0, c => {
      const h = q('SELECT kieu, data FROM qc_hinh WHERE ma = ?').get(c.query.get('ma') || ''); if (!h) throw new Err(404, 'Không tìm thấy');
      c.res.writeHead(200, { 'Content-Type': h.kieu, 'Cache-Control': 'public, max-age=31536000, immutable' }); c.res.end(Buffer.from(h.data)); // ma la ma bam noi dung nen giu lau duoc
    }),
    // Moi nguoi xem tinh toi da mot lan hien moi 30 phut va mot lan bam moi gio cho moi quang cao. Dau nhan nguoi xem chi nam trong bo nho, da bam voi muoi ngau nhien;
    // khoi dong lai may chu thi dem lai tu dau (chap nhan). Khach chua dang nhap nhan bang mang + User-Agent, ma User-Agent tu khai duoc, nen moi mang con co tran: 30 lan hien moi 30 phut, 10 lan bam moi gio cho moi quang cao
    'POST /api/qc/dem': pub(1024, c => {
      const mang = PT.mang(c.ip); lim.take(`qc:${mang}`, 3000, 600000);
      const { hien = [], bam = [], skXem = [], skBam = [] } = c.body; if (![hien, bam, skXem, skBam].every(l => Array.isArray(l) && l.length <= 40 && l.every(x => typeof x === 'number' || typeof x === 'string'))) bad('Dữ liệu không hợp lệ');
      const mo = new Set([...qcMo().map(x => x.id), ...cfg().promos.filter(x => x.on).map(x => 'sk:' + x.id)]), sk = l => l.map(x => 'sk:' + x), bam16 = s => crypto.createHmac('sha256', muoi).update(s).digest('base64url').slice(0, 16), pid = playerOf(c)?.id, ai = bam16(`${pid ?? `${mang}|${c.req.headers['user-agent']}`}`), nha = pid == null && bam16(mang), n = Date.now(); let k = 0;
      for (const [l, i, lau] of [[hien, 0, 18e5], [bam, 1, 36e5], [sk(skXem), 0, 18e5], [sk(skBam), 1, 36e5]]) for (const id of new Set(l)) {
        const d = `${i}|${id}|${ai}`; if (!mo.has(id) || thay.get(d) > n || thay.size + tranMang.size > 2e5) continue;
        if (nha) { const kt = `${i}|${id}|${nha}`; let x = tranMang.get(kt); if (!x || x.het <= n) tranMang.set(kt, x = { n: 0, het: n + lau }); if (x.n >= [30, 10][i]) continue; x.n++; }
        thay.set(d, n + lau); const m = `${id}|${day()}`, v = dem.get(m) || [0, 0]; v[i]++; dem.set(m, v); k++;
      }
      return { n: k };
    }),

    // ----- Nguoi choi -----
    'GET /api/admin/qt/nguoi': admin(c => {
      const g = k => c.query.get(k) || '', trang = Math.max(0, Math.min(1e6, parseInt(g('trang')) || 0)), dk = [], ts = [];
      if (g('q').trim()) { dk.push("p.key LIKE ? ESCAPE '\\'"); ts.push('%' + g('q').slice(0, 40).normalize('NFKC').trim().toLowerCase().replace(/[\\%_]/g, '\\$&') + '%'); }
      if (['nguoi', 'may'].includes(g('loai'))) { dk.push('p.loai = ?'); ts.push(g('loai')); }
      if (g('tt') === 'khoa') dk.push('p.locked = 1'); if (g('tt') === 'mo') dk.push('p.locked = 0'); if (g('tt') === 'lech') dk.push('(s.chip <> s.so_chip - s.cho - s.live OR s.diem <> s.so_diem)');
      const xep = { chip: 's.chip DESC, s.pid', it: 's.chip, s.pid', ten: 'p.key', moi: 'p.id DESC', __proto__: null }[g('xep')] || 'p.seen DESC, p.id DESC';
      const l = q(`SELECT p.id, p.name, p.loai, p.locked, p.seen, p.created, s.chip, s.diem, s.van, s.chip + s.cho + s.live - s.so_chip lech FROM players p JOIN so_du s ON s.pid = p.id ${dk.length ? 'WHERE ' + dk.join(' AND ') : ''} ORDER BY ${xep} LIMIT 31 OFFSET ?`).all(...ts, trang * 30);
      return { more: l.length > 30, list: l.slice(0, 30) };
    }),
    'GET /api/admin/qt/chitiet': admin(c => {
      const p = getPlayer(Number(c.query.get('id'))), s = q('SELECT * FROM so_du WHERE pid = ?').get(p.id), w = JSON.parse(p.w);
      return { loai: p.loai, tuchoi: p.loai === 'may' ? !!q('SELECT bat FROM may WHERE pid = ?').get(p.id)?.bat : undefined, cho: s.cho, live: s.live, lech: s.chip + s.cho + s.live - s.so_chip, lechDiem: s.diem - s.so_diem, tui: w.tui || {},
        so: q('SELECT at, ai, viec, dv, so, truoc, sau, lydo FROM so_chinh WHERE pid = ? ORDER BY id DESC LIMIT 30').all(p.id),
        nguon: q('SELECT nguon, dv, TOTAL(vao) vao, TOTAL(ra) ra FROM nguon_nguoi WHERE pid = ? GROUP BY nguon, dv ORDER BY dv, vao DESC').all(p.id).map(x => ({ ...x, nguon: NGUON[x.nguon] })),
        tro: q('SELECT tro, TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM tro_nguoi WHERE pid = ? GROUP BY tro ORDER BY dat DESC LIMIT 30').all(p.id) };
    }),
    'POST /api/admin/qt/chinh': admin(c => {
      const lydo = reason(c), { id, viec, dv, so } = c.body;
      if (!['cong', 'tru', 'dat'].includes(viec) || typeof dv !== 'string' || !Object.hasOwn(DV, dv)) bad('Dữ liệu không hợp lệ'); soNguyen(so, viec === 'dat' ? 0 : 1);
      return motLan(c, 'chinh', [id, viec, dv, so], (key, ai) => {
        const p = getPlayer(id), t = co(JSON.parse(p.w), dv), kem = viec === 'cong' ? so : viec === 'tru' ? -so : so - t;
        if (!kem) bad(`Tài khoản đang có đúng ${vi(so)} ${DV[dv]} rồi.`);
        const r = apVi(p, viec, 'quantri', dv, kem, { ai, lydo, key });
        audit(ai, 'Chỉnh số dư', `${p.name} (#${p.id}): ${viec === 'dat' ? 'đặt đúng' : viec === 'cong' ? 'cộng' : 'trừ'} ${vi(so)} ${DV[dv]} (${vi(r.truoc)} → ${vi(r.sau)}). Lý do: ${lydo}`);
        return r;
      });
    }),
    'POST /api/admin/qt/chuyen': admin(c => {
      const lydo = reason(c), { tu, den, dv, so } = c.body; if (typeof dv !== 'string' || !Object.hasOwn(DV, dv)) bad('Dữ liệu không hợp lệ'); soNguyen(so, 1);
      return motLan(c, 'chuyen', [tu, den, dv, so], (key, ai) => {
        if (tu === den) bad('Chọn hai tài khoản khác nhau.');
        const a = getPlayer(tu), b = getPlayer(den), x = apVi(a, 'chuyendi', 'chuyen', dv, -so, { ai, lydo, kia: b.id, key }), y = apVi(b, 'chuyenden', 'chuyen', dv, so, { ai, lydo, kia: a.id, key });
        audit(ai, 'Chuyển số dư', `${vi(so)} ${DV[dv]} từ ${a.name} (#${a.id}, ${vi(x.truoc)} → ${vi(x.sau)}) sang ${b.name} (#${b.id}, ${vi(y.truoc)} → ${vi(y.sau)}). Lý do: ${lydo}`);
        return { tu: x, den: y };
      });
    }),
    // Ghi nhan phan lech cua mot tai khoan vao so de tong khop lai; khong doi so du
    'POST /api/admin/qt/lech': admin(c => {
      const lydo = reason(c);
      return motLan(c, 'lech', [c.body.id], (key, ai) => {
        const p = getPlayer(c.body.id), s = q('SELECT * FROM so_du WHERE pid = ?').get(p.id), lc = s.chip + s.cho + s.live - s.so_chip, ld = s.diem - s.so_diem; if (!lc && !ld) bad('Tài khoản này không lệch.');
        nguon(p.id, 'lech', 'chip', lc); nguon(p.id, 'lech', 'diem', ld);
        for (const [dv, n, t] of [['chip', lc, s.chip], ['diem', ld, s.diem]]) if (n) q("INSERT INTO so_chinh(at, ai, pid, viec, dv, so, truoc, sau, lydo, key) VALUES(?, ?, ?, 'lech', ?, ?, ?, ?, ?, ?)").run(Date.now(), ai, p.id, dv, n, t, t, lydo, key);
        audit(ai, 'Xác nhận lệch sổ', `${p.name} (#${p.id}): ${vi(lc)} chip, ${vi(ld)} điểm. Lý do: ${lydo}`); return { chip: lc, diem: ld };
      });
    }),

    // ----- Ti le tra -----
    'GET /api/admin/qt/tile': admin(async () => { const t = cfg().tile || {}, tr = q('SELECT t.*, (SELECT COUNT(*) FROM tile_so) n FROM tile_so t ORDER BY id DESC LIMIT 60').all(); return /*{DEV*/anCoDinh(/*LIVE:}*/{ muc: t, gioiHan: MUC, lichsu: tr, ...await luong.goi('bang', { tile: t }), macdinh: (await luong.goi('bang', { tile: {} })).bang }/*{DEV*/)/*LIVE:}*/; }),
    // Bang ti le tinh bang cong thuc cho ca bo muc dang dinh luu, chua ap gi
    'POST /api/admin/qt/tile/bang': admin(c => { const d = c.body.doi || {}, t = { ...cfg().tile }; for (const [id, m] of Object.entries(d)) { /*{DEV*/if (id === 'longhoni') bad(CO_DINH); /*LIVE:}*/if (!CHINH.includes(id)) bad('Trò này không chỉnh được.'); kiemMuc(m); if (m === null) delete t[id]; else t[id] = m; } return luong.goi('bang', { tile: t }); }),
    'POST /api/admin/qt/tile/xem': admin(async c => {
      const { id, muc } = c.body; /*{DEV*/if (id === 'longhoni') bad(CO_DINH); /*LIVE:}*/if (!CHINH.includes(id)) bad('Trò này không chỉnh được.'); kiemMuc(muc); lim.take(`tile:${c.admin.id}`, 200, 600000);
      return luong.goi('xem', { id, muc, van: 3e5, ms: 1500, them: Object.fromEntries(Object.entries(cfg().tile || {}).filter(([k]) => k.startsWith(`ca:${id}:`))) });
    }),
    'POST /api/admin/qt/tile': admin(async c => {
      const lydo = reason(c), d = c.body.doi; if (!d || typeof d !== 'object' || Array.isArray(d) || !Object.keys(d).length) bad('Chưa đổi gì.');
      for (const [id, m] of Object.entries(d)) { /*{DEV*/if (id === 'longhoni') bad(CO_DINH); /*LIVE:}*/if (!CHINH.includes(id)) bad(`${ten[id] ?? 'Trò này'} không chỉnh được.`); kiemMuc(m); }
      const giu = await kiemThem(d);
      return tx(() => c.conQuyen() ?? motLan(c, 'tile', d, (key, ai) => {
        giu();
        const k = cfg(), t = k.tile || {}, doi = Object.entries(d).filter(([id, m]) => (t[id] ?? null) !== m); if (!doi.length) bad('Mức mới giống mức đang chạy.');
        chinhNho = null;
        for (const [id, m] of doi) { q('INSERT INTO tile_so(at, ai, tro, truoc, sau, lydo) VALUES(?, ?, ?, ?, ?, ?)').run(Date.now(), ai, id, t[id] ?? null, m, lydo); if (m === null) delete t[id]; else t[id] = m; }
        k.tile = t; setCfg(k);
        audit(ai, 'Đổi tỉ lệ trả', `${doi.map(([id, m]) => `${ten[id]}: ${m === null ? 'mặc định' : m + '%'}`).join(', ')}. Áp chung mọi người chơi. Lý do: ${lydo}`);
        return { muc: t };
      }));
    }),

    // ----- Ca ban (ti le chet tung loai) va no hu: khoa 'ca:<tro>:<ca>', 'hu:<tro>' nam chung trong cfg.tile -----
    'GET /api/admin/qt/them': admin(async () => { const t = cfg().tile || {}; return /*{DEV*/anCoDinh(/*LIVE:}*/{ muc: t, lichsu: q('SELECT * FROM them_so ORDER BY id DESC LIMIT 200').all().map(x => ({ ...x, truoc: JSON.parse(x.truoc), sau: JSON.parse(x.sau) })), ...await luong.goi('them', { tile: t }) }/*{DEV*/)/*LIVE:}*/; }),
    'POST /api/admin/qt/them': admin(async c => {
      const lydo = reason(c), d = c.body.doi; if (!d || typeof d !== 'object' || Array.isArray(d) || !Object.keys(d).length) bad('Chưa đổi gì.');
/*{DEV*/      if (Object.keys(d).some(k => k.split(':')[1] === 'longhoni')) bad(CO_DINH);
/*LIVE:}*/      if (!Object.keys(d).every(k => /^(ca:\w+:\w+|hu:\w+)$/.test(k))) bad();/*{DEV*/if (Object.keys(d).some(k => /^ca:(xathan|bosslon):/.test(k) && d[k] !== null)) bad('Xạ Thần và Boss Lớn không có tỉ lệ chết riêng từng loài.');/*LIVE:}*/
      const giu = await kiemThem(d);
      return tx(() => c.conQuyen() ?? motLan(c, 'them', d, (key, ai) => {
        giu();
        const k = cfg(), t = k.tile || {}, doi = Object.entries(d).filter(([x, v]) => JSON.stringify(t[x] ?? null) !== JSON.stringify(v)); if (!doi.length) bad('Mức mới giống mức đang chạy.');
        chinhNho = null;
        for (const [x, v] of doi) { q('INSERT INTO them_so(at, ai, khoa, truoc, sau, lydo) VALUES(?, ?, ?, ?, ?, ?)').run(Date.now(), ai, x, JSON.stringify(t[x] ?? null), JSON.stringify(v), lydo); if (v === null) delete t[x]; else t[x] = v; }
        k.tile = t; setCfg(k);
        audit(ai, 'Đổi tỉ lệ cá, hũ', `${doi.map(([x, v]) => `${x} = ${v === null ? 'mặc định' : JSON.stringify(v)}`).join(', ')}. Áp chung mọi người chơi. Lý do: ${lydo}`);
        return { muc: t };
      }));
    }),

    // ----- Muc dan, muc cuoc cua tung sanh (luat o config.js) -----
    'GET /api/admin/qt/sanh': admin(() => ({ muc: cfg().sanh || {}, lichsu: q("SELECT * FROM sanh_so WHERE tro NOT LIKE 'phao:%' ORDER BY id DESC LIMIT 60").all().map(x => ({ ...x, truoc: JSON.parse(x.truoc), sau: JSON.parse(x.sau) })) })),
    'POST /api/admin/qt/sanh': admin(c => {
      const lydo = reason(c), d = c.body.doi; if (!d || typeof d !== 'object' || Array.isArray(d) || !Object.keys(d).length) bad('Chưa đổi gì.');
      for (const [id, v] of Object.entries(d)) { const loi = !SANH_NOI.includes(id) ? 'Trò này chưa chỉnh được mức.' : v !== null && kiemSanh(id, v); if (loi) bad(`${ten[id] ?? 'Trò lạ'}: ${loi}`); }
      return motLan(c, 'sanh', d, (key, ai) => {
        const k = cfg(), t = k.sanh || {}, doi = Object.entries(d).map(([id, v]) => [id, v && Object.fromEntries(SANH[id]/*{DEV*/.filter(s => v[s.id])/*LIVE:}*/.map(s => [s.id, v[s.id]]))]).filter(([id, v]) => JSON.stringify(t[id] ?? null) !== JSON.stringify(v)); if (!doi.length) bad('Mức mới giống mức đang chạy.');
        for (const [id, v] of doi) { q('INSERT INTO sanh_so(at, ai, tro, truoc, sau, lydo) VALUES(?, ?, ?, ?, ?, ?)').run(Date.now(), ai, id, JSON.stringify(t[id] ?? null), JSON.stringify(v), lydo); if (v === null) delete t[id]; else t[id] = v; }
        k.sanh = t; setCfg(k);
        audit(ai, 'Đổi mức sảnh', `${doi.map(([id, v]) => `${ten[id]}: ${v === null ? 'mặc định' : SANH[id]/*{DEV*/.filter(s => v[s.id])/*LIVE:}*/.map(s => v[s.id].join(', ')).join(' | ')}`).join('; ')}. Lý do: ${lydo}`);
        return { muc: t };
      });
    }),

    // ----- Phao cua tro ban ca. Lich su nam chung sanh_so, tro = 'phao:<tro>' -----
    'GET /api/admin/qt/phao': admin(async () => { const t = cfg().tile || {}; return { phao: cfg().phao || {}, muc: t, ca: (await luong.goi('them', { tile: t })).ca, lichsu: q("SELECT * FROM sanh_so WHERE tro LIKE 'phao:%' ORDER BY id DESC LIMIT 60").all().map(x => ({ ...x, tro: x.tro.slice(5), truoc: JSON.parse(x.truoc), sau: JSON.parse(x.sau) })) }; }),
    'POST /api/admin/qt/phao': admin(async c => {
      const lydo = reason(c), d = c.body.doi; if (!d || typeof d !== 'object' || Array.isArray(d) || !Object.keys(d).length) bad('Chưa đổi gì.');
      for (const [id, v] of Object.entries(d)) { const loi = kiemPhao(id, v ?? PHAO_GOC); if (loi) bad(`${ten[id] ?? 'Trò lạ'}: ${loi}`); }
      const tile = JSON.stringify(cfg().tile || {}), muc = JSON.parse(tile), { ca } = await luong.goi('them', { tile: muc });
      const ti = Object.fromEntries(Object.entries(d).map(([id, v]) => [id, tiLePhao({ muc, ca }, id, v ?? PHAO_GOC)])), lo = Object.keys(d).filter(id => phaoLo(ti[id]));
      if (lo.length && c.body.xacnhan !== true) bad(`Pháo trả trên 100% ở ${lo.map(id => ten[id]).join(', ')}: người chơi lãi dài hạn. Cần đánh dấu xác nhận mới lưu được.`);
      return tx(() => c.conQuyen() ?? motLan(c, 'phao', d, (key, ai) => {
        const k = cfg(), t = k.phao || {}; if (JSON.stringify(k.tile || {}) !== tile) throw new Err(409, 'Tỉ lệ trả vừa được người khác đổi. Tải lại trang rồi lưu lại.');
        const doi = Object.entries(d).map(([id, v]) => [id, v && { gia: v.gia, bat: v.bat, nhip: v.nhip, phi: v.phi }]).filter(([id, v]) => JSON.stringify(t[id] ?? null) !== JSON.stringify(v)); if (!doi.length) bad('Mức mới giống mức đang chạy.');
        for (const [id, v] of doi) { q('INSERT INTO sanh_so(at, ai, tro, truoc, sau, lydo) VALUES(?, ?, ?, ?, ?, ?)').run(Date.now(), ai, 'phao:' + id, JSON.stringify(t[id] ?? null), JSON.stringify(v), lydo); if (v === null) delete t[id]; else t[id] = v; }
        k.phao = t; setCfg(k);
        audit(ai, 'Đổi pháo bắn cá', `${doi.map(([id, v]) => `${ten[id]}: ${v === null ? 'mặc định' : `giá x${v.gia}, bắt x${v.bat}, nhịp x${v.nhip}, phí ${vi(v.phi)}`}, trả cao nhất ${(ti[id].phao[1] * 100).toFixed(2)}%${lo.includes(id) ? ' (TRÊN 100%, đã xác nhận)' : ''}`).join('; ')}. Lý do: ${lydo}`);
        return { phao: t };
      }));
    }),

    // ----- Tai khoan may -----
    'GET /api/admin/qt/may': admin(c => {
      const t = Math.max(0, Math.min(1e6, parseInt(c.query.get('trang')) || 0)), l = q('SELECT p.id, p.name, p.locked, p.seen, m.bat, s.chip, s.van FROM may m JOIN players p ON p.id = m.pid JOIN so_du s ON s.pid = m.pid ORDER BY p.id DESC LIMIT 31 OFFSET ?').all(t * 30);
      return { cai: caiMay(), loi: loiMay, dev: laDev, ...q("SELECT COUNT(*) n, TOTAL(m.bat) bat, TOTAL(s.chip < 10) het, TOTAL(s.chip) chip FROM may m JOIN so_du s ON s.pid = m.pid").get(), more: l.length > 30, list: l.slice(0, 30) };
    }),
    'POST /api/admin/qt/may/tao': admin(c => {
      const { n, chip } = c.body; if (!Number.isInteger(n) || n < 1 || n > 200) bad('Mỗi lần tạo từ 1 đến 200 tài khoản máy.'); soNguyen(chip, 0, 1e7);
      return motLan(c, 'may', [n, chip], (key, ai) => {
        if (q('SELECT COUNT(*) n FROM may').get().n + n > 2000) bad('Tối đa 2.000 tài khoản máy.');
        const now = Date.now(), w = { ...blank(), chip };
        for (let i = 0; i < n; i++) { const t = nick(), id = Number(q("INSERT INTO players(name, key, salt, hash, w, created, seen, loai) VALUES(?, ?, ?, ?, ?, ?, ?, 'may')").run(t, t, crypto.randomBytes(16), crypto.randomBytes(32), JSON.stringify(w), now, now).lastInsertRowid); q('INSERT INTO may(pid) VALUES(?)').run(id); }
        audit(ai, 'Tạo tài khoản máy', `${n} tài khoản, mỗi tài khoản ${vi(chip)} chip`); return { n };
      });
    }),
    'POST /api/admin/qt/may/cai': admin(c => {
      const { bat, giay, van, moi } = c.body; if (typeof bat !== 'boolean') bad('Dữ liệu không hợp lệ'); soNguyen(giay, 2, 3600); soNguyen(van, 1, 20); soNguyen(moi, 1, 200);
      const k = cfg(); k.may = { bat, giay, van, moi }; setCfg(k); henMay(); audit(c.admin.name, bat ? 'Bật máy tự chơi' : 'Tắt máy tự chơi', `Mỗi ${giay} giây, ${moi} máy, mỗi máy ${van} ván`); return {};
    }),
    'POST /api/admin/qt/may/bat': admin(c => {
      const p = getPlayer(c.body.id); if (p.loai !== 'may' || typeof c.body.bat !== 'boolean') bad('Dữ liệu không hợp lệ');
      q('UPDATE may SET bat = ? WHERE pid = ?').run(+c.body.bat, p.id); audit(c.admin.name, c.body.bat ? 'Bật một máy' : 'Tắt một máy', `${p.name} (#${p.id})`); return {};
    }),
    'POST /api/admin/qt/may/cap': admin(c => {
      const { chip } = c.body; soNguyen(chip, 1, 1e7);
      return motLan(c, 'cap', [chip], (key, ai) => { const l = q('SELECT p.* FROM may m JOIN players p ON p.id = m.pid JOIN so_du s ON s.pid = m.pid WHERE s.chip < 10').all(); if (!l.length) bad('Không có máy nào hết chip.'); for (const p of l) apVi(p, 'capmay', 'capmay', 'chip', chip, { ai, lydo: 'Cấp cho máy hết chip', key }); audit(ai, 'Cấp chip cho máy', `${l.length} máy hết chip, mỗi máy ${vi(chip)} chip`); return { n: l.length }; });
    }),

    // ----- Doi thuong -----
    'GET /api/admin/qt/mon': admin(c => ({ khung: KHUNG, coTran: true, tuyTran: !laDev, mon: q('SELECT m.*, (SELECT COUNT(*) FROM mon_doi d WHERE d.mon = m.id) n FROM mon m ORDER BY thutu, id').all().map(m => laDev ? { ...m, cu: dauMon(m.id) } : m), so: q('SELECT d.id, d.at, d.ten, d.loai, d.gia, d.giatri, p.name FROM mon_doi d LEFT JOIN players p ON p.id = d.pid ORDER BY d.id DESC LIMIT 60').all().map(d => d.name === null || c.admin.co('GET qt/nguoi') ? d : { ...d, name: 'Đã ẩn' }) })),
    'POST /api/admin/qt/mon': admin(c => {
      const m = docMon(c.body.mon), v = [m.ten, m.loai, m.gia, m.giatri, m.bat, m.thutu], { id } = c.body.mon; let cu = null;
      if (id != null) { cu = lapKq(c, id); if (cu.loai !== m.loai || (m.loai !== 'chip' && cu.giatri !== m.giatri)) bad('Không đổi được loại hay nội dung món đã tạo. Hãy tắt món này và tạo món mới.');
        if (laDev && c.body.mon.cu != null && c.body.mon.cu !== dauMon(id)) throw new Err(409, 'Món này vừa được người khác sửa. Tải lại trang rồi làm lại.');
        q('UPDATE mon SET ten = ?, loai = ?, gia = ?, giatri = ?, bat = ?, thutu = ? WHERE id = ?').run(...v, id); }
      else { if (q('SELECT COUNT(*) n FROM mon').get().n >= 200) bad('Đã có quá nhiều món.'); q('INSERT INTO mon(ten, loai, gia, giatri, bat, thutu) VALUES(?, ?, ?, ?, ?, ?)').run(...v); }
      const t = tranMon(m, cu, c.body.mon, c.admin.vai === 'chu'); q('UPDATE mon SET tran = ? WHERE id = ?').run(t.tran, id ?? q('SELECT MAX(id) id FROM mon').get().id);
      audit(c.admin.name, id != null ? 'Sửa món đổi thưởng' : 'Tạo món đổi thưởng', `${m.ten}: ${m.loai} ${m.giatri}, giá ${vi(m.gia)} điểm, ${m.bat ? 'đang bật' : 'đang tắt'}${t.tran ? `, tổng phát tối đa ${vi(t.tran)} chip` : ''}`); return { them: t.them };
    }),

    // ----- Quang cao -----
    'GET /api/admin/qt/qc': admin(() => { qcDon(); return { vitri: VI_TRI, cach: CACH, list: q('SELECT x.*, TOTAL(n.hien) hien, TOTAL(n.bam) bam, TOTAL(n.tien) tien FROM qc x LEFT JOIN qc_ngay n ON n.qc = x.id GROUP BY x.id ORDER BY x.vitri, x.thutu, x.id').all().map(x => ({ ...x, chay: qcChay(x) })) }; }),
    'POST /api/admin/qt/qc/hinh': admin(c => {
      const s = c.body.data; if (typeof s !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(s)) bad('Hình không hợp lệ.');
      const b = Buffer.from(s, 'base64'), h = docHinh(b); if (b.length > 400 * 1024) bad('Hình tối đa 400 KB.'); if (!h) bad('Chỉ nhận hình PNG, JPG hoặc WebP.');
      if (h.r < 200 || h.c < 50 || h.r > 2400 || h.c > 2400) bad(`Hình ${h.r} x ${h.c} điểm. Cần rộng 200 đến 2.400, cao 50 đến 2.400.`);
      const ma = crypto.createHash('sha256').update(b).digest('hex').slice(0, 40); q('INSERT OR IGNORE INTO qc_hinh VALUES(?, ?, ?, ?, ?)').run(ma, h.kieu, h.r, h.c, b); return { ma, r: h.r, c: h.c };
    }, 600 * 1024),
    'POST /api/admin/qt/qc': admin(c => {
      const x = docQc(c.body.qc), { id } = c.body.qc, v = [x.ten, x.hinh, x.link, x.vitri, x.tu, x.den, x.thutu, x.bat, x.cach, x.gia];
      qcDon(); // so dem toi luc nay tinh theo don gia cu
      if (id != null) { if (!Number.isSafeInteger(id) || !q('SELECT 1 FROM qc WHERE id = ?').get(id)) throw new Err(404, 'Không có chiến dịch này'); q('UPDATE qc SET ten = ?, hinh = ?, link = ?, vitri = ?, tu = ?, den = ?, thutu = ?, bat = ?, cach = ?, gia = ? WHERE id = ?').run(...v, id); }
      else { if (q('SELECT COUNT(*) n FROM qc').get().n >= 500) bad('Đã có quá nhiều chiến dịch.'); q('INSERT INTO qc(ten, hinh, link, vitri, tu, den, thutu, bat, cach, gia) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(...v); }
      qcNho = null; audit(c.admin.name, id != null ? 'Sửa quảng cáo' : 'Tạo quảng cáo', `${x.ten}: ${VI_TRI[x.vitri]}, ${CACH[x.cach]} ${vi(x.gia)} đồng, ${x.bat ? 'đang bật' : 'đang tắt'}, ${x.link}`); return {};
    }),

    // ----- Su kien: so lieu theo doi. Tao, sua, xoa dung duong /api/admin/promo co san -----
    'GET /api/admin/qt/sukien': admin(() => {
      qcDon(); const o = {}, lay = id => o[id] ||= { xem: 0, bam: 0, nguoi: 0, luot: 0, chip: 0, point: 0, spin: 0 };
      for (const x of q('SELECT promo, TOTAL(xem) xem, TOTAL(bam) bam FROM sk_ngay GROUP BY promo').all()) Object.assign(lay(x.promo), { xem: x.xem, bam: x.bam });
      for (const x of q('SELECT promo, COUNT(*) luot, COUNT(DISTINCT pid) nguoi FROM claims GROUP BY promo').all()) Object.assign(lay(x.promo), { luot: x.luot, nguoi: x.nguoi });
      for (const x of q('SELECT promo, reward, TOTAL(amount) n FROM sk_nhan GROUP BY promo, reward').all()) lay(x.promo)[x.reward] = x.n;
      // Su kien km-<MA> la ma khuyen mai cua dai ly (khuyenmai.js, chi Chu xem): gop mot dong, khong tra ma ra
      const km = Object.keys(o).filter(k => k.startsWith('km-')), gop = { xem: 0, bam: 0, nguoi: 0, luot: 0, chip: 0, point: 0, spin: 0 };
      for (const k of km) { for (const t in gop) gop[t] += o[k][t] ?? 0; delete o[k]; } if (km.length) o['km-*'] = gop;
      return { so: o };
    }),
    'GET /api/admin/qt/sukien/nhan': admin(c => {
      const id = c.query.get('id') || '', t = Math.max(0, Math.min(1e6, parseInt(c.query.get('trang')) || 0)), l = q('SELECT n.at, n.slot, n.reward, n.amount, n.pid, p.name, p.loai FROM sk_nhan n LEFT JOIN players p ON p.id = n.pid WHERE n.promo = ? ORDER BY n.id DESC LIMIT 31 OFFSET ?').all(id, t * 30);
      const xem = c.admin.co('GET qt/nguoi');
      return { more: l.length > 30, list: l.slice(0, 30).map(x => xem ? x : { ...x, pid: null, name: x.name === null ? null : 'Đã ẩn' }) };
    }),

    // ----- Bao cao -----
    'GET /api/admin/qt/bc': admin(bcDayDu),
    // Chi phi chu du an tu nhap (dong), chi dung de tinh lai lo tien that
    'POST /api/admin/qt/phi': admin(c => {
      const { day: d, ten, tien, thang } = c.body, n = typeof ten === 'string' ? ten.trim() : '';
      if (typeof d !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(d) || isNaN(Date.parse(d))) bad('Ngày không hợp lệ.');
      if (n.length < 2 || n.length > 60) bad('Tên khoản chi từ 2 đến 60 ký tự.');
      if (!Number.isSafeInteger(tien) || tien < 1 || tien > 1e10) bad('Số tiền là số đồng nguyên, từ 1 đến 10 tỷ.');
      if (typeof thang !== 'boolean') bad('Dữ liệu không hợp lệ');
      return motLan(c, 'phi', [d, n, tien, thang], (key, ai) => {
        if (q('SELECT COUNT(*) n FROM chi_phi').get().n >= 5000) bad('Đã có quá nhiều khoản chi.');
        q('INSERT INTO chi_phi(day, ten, tien, thang, at, ai) VALUES(?, ?, ?, ?, ?, ?)').run(d, n, tien, +thang, Date.now(), ai);
        audit(ai, 'Thêm chi phí', `${n}: ${vi(tien)} đồng, ${d}${thang ? ', chia đều cả tháng' : ''}`); return {};
      });
    }),
    'POST /api/admin/qt/phi/xoa': admin(c => {
      const x = Number.isSafeInteger(c.body.id) && q('SELECT * FROM chi_phi WHERE id = ?').get(c.body.id); if (!x) throw new Err(404, 'Không có khoản chi này');
      q('DELETE FROM chi_phi WHERE id = ?').run(x.id); audit(c.admin.name, 'Xóa chi phí', `${x.ten}: ${vi(x.tien)} đồng, ${x.day}`); return {};
    }),
    'GET /api/admin/qt/baocao': admin(c => { const [tu, den] = khoang(c); return { tu, den, tong: tongHop(), nguon: bcNguon(tu, den).map(x => ({ ...x, ten: NGUON[x.nguon] ?? x.nguon })), tro: bcTro(tu, den), ngay: bcNgay(tu, den), qc: bcQc(tu, den) }; }),
    'GET /api/admin/qt/baocao/nguoi': admin(c => { const [tu, den] = khoang(c), t = Math.max(0, Math.min(1e5, parseInt(c.query.get('trang')) || 0)), l = bcNguoi(tu, den, c.query.get('loai') === 'may' ? 'may' : 'nguoi', 31, t * 30); return { more: l.length > 30, list: l.slice(0, 30) }; }),
    'GET /api/admin/qt/baocao/csv': admin(c => {
      const [tu, den] = khoang(c), b = c.query.get('bang'); if (!Object.hasOwn(CSV, b ?? '')) bad('Không có bảng này.'); const [dau, dong] = CSV[b](tu, den);
      c.res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="omegavi-${b}-${tu}-${den}.csv"`, 'Cache-Control': 'no-store' });
      c.res.end('\ufeff' + [dau, ...dong].map(r => r.map(o).join(',')).join('\r\n') + '\r\n');
    }),
  };
  // Kiem ca bo muc sau khi doi (ti le tra, tung con ca, hu cong lai phai trong khoang). Tra ve ham goi trong giao dich de chan hai quan tri luu chen nhau
  async function kiemThem(d) {
    const cu = JSON.stringify(cfg().tile || {}), t = JSON.parse(cu);
    for (const [k, v] of Object.entries(d)) if (v === null) delete t[k]; else t[k] = v;
    const loi = await luong.goi('kiem', { tile: t }); if (loi) bad(loi);
    const phao = JSON.stringify(cfg().phao || {});
    if (phao !== '{}') {
      const xem = async muc => ({ muc, ca: (await luong.goi('them', { tile: muc })).ca }), lo = phaoVuot(await xem(JSON.parse(cu)), await xem(t), JSON.parse(phao));
      if (lo.length) bad(`${lo.map(id => ten[id]).join(', ')}: ${PHAO_VUOT}`);
    }
    return () => { if (JSON.stringify(cfg().tile || {}) !== cu || JSON.stringify(cfg().phao || {}) !== phao) throw new Err(409, 'Cấu hình vừa được người khác đổi. Tải lại trang rồi lưu lại.'); };
  }
  function kiemMuc(m) { if (m !== null && !(typeof m === 'number' && m >= MUC.min && m <= MUC.max && Number.isInteger(m / MUC.buoc))) bad(`Mức trả từ ${MUC.min}% đến ${MUC.max}%, bước ${String(MUC.buoc).replace('.', ',')}.`); }

  return {
    phat, routes, dauMon, nhanQua, daChinh, mucHop, noiDev, luu, moSo, nguon, nhipMay, qcDon, tenHien, tenTro: ten,
    cong: () => ({ dev: laDev, tile: cfg().tile || {}, sanh: cfg().sanh || {}, phao: cfg().phao || {}, qc: qcMo().map(({ id, ten, hinh, link, vitri }) => ({ id, ten, hinh, link, vitri })) }),
    dong: async () => { if (dong) return; dong = true; clearInterval(hen); clearInterval(henQc); try { tx(qcDon); } catch (e) { console.error(e); } await luong.dong(); },
  };
}
module.exports = { gan, tinh, dangGiu, docHinh, KHONG_CHINH, NGUON, ANH_DD };
