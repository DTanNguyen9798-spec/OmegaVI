// Ma gioi thieu, cap bac, hoa hong bang chip. server.js chi gan o ban DEV; LIVE khong co duong nao. Thiet ke: docs/gioi-thieu-da-cap.md
// Chi tinh tu so cua MAY CHU: van Casino Live (lv_cuoc), van may chu rut (choi_van, bo van sap san), qua chip su kien (sk_nhan).
// Ti le, cap, tran CHI CHU chinh (phongthu.js: duong khong khai quyen thi chi Chu). Moi ban cau hinh nam trong gt_cau_ls: ngay da qua chot theo ban cua ngay do.
// So hoa hong (gt_so) chi them. Chot lai mot ngay chi bu phan con thieu nen khong cong hai lan.
const crypto = require('node:crypto'), { mang } = require('./phongthu.js');
const CHU = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', NGAY = 864e5;
const TEP = { '/gioithieu.html': 'gioithieu.html', '/gioithieu-web.js': 'gioithieu-web.js', '/gioithieu-sanh.js': 'gioithieu-sanh.js', '/qt-gioithieu.html': 'qt-gioithieu.html', '/qt-gioithieu.js': 'qt-gioithieu.js', '/gioithieu.css': 'gioithieu.css' };
const cap = (ten, f1, nhom, heSo, tang, ql) => ({ ten, f1, nhom, heSo, tang, ql });
const MAC_DINH = {
  bat: true, chanCungMang: true, f1Toi: 1000, giuNgay: 30,
  tyLe: [0.3, 0.1, 0.05], // % cuoc hop le, theo tang
  tyLeNhan: [1], // % chip nhan tu su kien
  cap: [cap('Thành viên', 0, 0, 1, 1, 0), cap('Đồng', 3, 50000, 1, 2, 0), cap('Bạc', 5, 200000, 1.2, 3, 0), cap('Vàng', 10, 1000000, 1.4, 3, 5), cap('Kim Cương', 20, 5000000, 1.5, 3, 10)],
  mocDs: [{ ds: 100000, thuong: 200 }, { ds: 500000, thuong: 1000 }, { ds: 2000000, thuong: 4000 }], // doanh so F1 trong thang
  tran: { nguoiNgay: 5000, heThongNgay: 100000 },
};

// Tong % doanh so toi da ma cau hinh co the chi
const toiDa = c => c.tyLe.reduce((s, x) => s + x, 0) * Math.max(...c.cap.map(x => x.heSo)) * (1 + Math.max(...c.cap.map(x => x.ql)) / 100) + Math.max(0, ...c.mocDs.map(m => m.thuong / m.ds * 100));

function kiemCau(x, loi) {
  const sai = m => loi(400, m), so = (v, min, max, ten, nguyen = true) => { if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max || (nguyen && !Number.isSafeInteger(v))) sai(`${ten} phải từ ${min} đến ${max.toLocaleString('vi-VN')}.`); return v; };
  const ds = (v, min, max, ten) => { if (!Array.isArray(v) || v.length < min || v.length > max) sai(`${ten}: cần từ ${min} đến ${max} dòng.`); return v; };
  if (!x || typeof x !== 'object' || typeof x.bat !== 'boolean' || typeof x.chanCungMang !== 'boolean') sai('Dữ liệu không hợp lệ.');
  const c = {
    bat: x.bat, chanCungMang: x.chanCungMang, f1Toi: so(x.f1Toi, 0, 1e9, 'Doanh số để F1 tính là hoạt động'), giuNgay: so(x.giuNgay, 1, 365, 'Số ngày giữ cấp'),
    tyLe: ds(x.tyLe, 1, 5, 'Số tầng').map(v => so(v, 0, 10, 'Tỉ lệ mỗi tầng (%)', false)),
    tyLeNhan: ds(x.tyLeNhan, 0, 5, 'Tỉ lệ trên chip nhận').map(v => so(v, 0, 10, 'Tỉ lệ trên chip nhận (%)', false)),
    cap: ds(x.cap, 1, 8, 'Cấp bậc').map(k => {
      const ten = typeof k?.ten === 'string' ? k.ten.trim() : ''; if (!/^[\p{Script=Latin}\p{M}0-9 ]{2,20}$/u.test(ten)) sai('Tên cấp gồm 2 đến 20 chữ cái, số hoặc dấu cách.');
      return cap(ten, so(k.f1, 0, 1e4, 'Số F1'), so(k.nhom, 0, 1e12, 'Doanh số nhóm'), so(k.heSo, 0, 3, 'Hệ số', false), so(k.tang, 0, 5, 'Số tầng được nhận'), so(k.ql, 0, 50, 'Thưởng quản lý (%)', false));
    }),
    mocDs: ds(x.mocDs, 0, 8, 'Mốc doanh số').map(m => ({ ds: so(m?.ds, 1, 1e12, 'Mốc doanh số'), thuong: so(m?.thuong, 1, 1e9, 'Thưởng doanh số') })),
    tran: { nguoiNgay: so(x.tran?.nguoiNgay, 0, 1e9, 'Trần mỗi người mỗi ngày'), heThongNgay: so(x.tran?.heThongNgay, 0, 1e12, 'Trần cả hệ thống mỗi ngày') },
  };
  if (c.cap[0].f1 || c.cap[0].nhom) sai('Cấp đầu tiên phải không có điều kiện.');
  if (c.cap.some((k, i) => i && (k.f1 < c.cap[i - 1].f1 || k.nhom < c.cap[i - 1].nhom))) sai('Điều kiện cấp sau không được thấp hơn cấp trước.');
  if (c.mocDs.some((m, i) => i && (m.ds <= c.mocDs[i - 1].ds || m.thuong < c.mocDs[i - 1].thuong))) sai('Mốc doanh số phải tăng dần.');
  if (c.tyLeNhan.reduce((s, v) => s + v, 0) > 10) sai('Tổng tỉ lệ trên chip nhận tối đa 10%.');
  if (toiDa(c) > 5) sai(`Cấu hình này có thể chi tới ${toiDa(c).toFixed(2)}% doanh số. Tối đa cho phép 5%.`);
  return c;
}

// Muc huong o (f1, nhom) hay o bac i, thuong moc o doanh so ds: de so hai cau hinh
const huong = (c, k) => [...Array(5)].flatMap((_, t) => t < k.tang ? [(c.tyLe[t] ?? 0) * k.heSo, (c.tyLeNhan[t] ?? 0) * k.heSo] : [0, 0]).concat(k.ql);
// Ban moi co cho nao co the chi nhieu hon ban cu khong. So tai MOI moc cua ca hai ban nen khong sot kieu ha dieu kien len cap
function nangHon(cu, moi) {
  if (!moi.bat || !moi.tran.nguoiNgay || !moi.tran.heThongNgay) return false;
  if (!cu.bat || (cu.chanCungMang && !moi.chanCungMang) || moi.f1Toi < cu.f1Toi || moi.giuNgay > cu.giuNgay || moi.tyLe.length > cu.tyLe.length || moi.tran.nguoiNgay > cu.tran.nguoiNgay || moi.tran.heThongNgay > cu.tran.heThongNgay) return true;
  const hon = (a, b) => huong(moi, a).some((x, i) => x > huong(cu, b)[i] + 1e-12), dat = (c, f1, nhom) => c.cap.findLast(k => f1 >= k.f1 && nhom >= k.nhom), moc = (c, ds) => c.mocDs.findLast(m => ds >= m.ds)?.thuong ?? 0;
  const ca = [...cu.cap, ...moi.cap];
  const bac = (c, i) => c.cap[Math.min(i, c.cap.length - 1)]; if (ca.some((_, i) => hon(bac(moi, i), bac(cu, i)))) return true; // nguoi dang giu bac i
  if (ca.some(a => ca.some(b => hon(dat(moi, a.f1, b.nhom), dat(cu, a.f1, b.nhom))))) return true;
  return [...cu.mocDs, ...moi.mocDs].some(m => moc(moi, m.ds) > moc(cu, m.ds));
}
const NGAY_TRAN = 30; // hoa hong lap lai moi ngay va dung mai: moi lan nang tinh nhu phat het tran he thong trong 30 ngay, nhu phat-dev.js
const themHoaHong = (cu, moi) => nangHon(cu, moi) ? moi.tran.heThongNgay * NGAY_TRAN : 0;
// Khac nhau giua hai ban, cho nhat ky va trang xem truoc
const chuSo = v => typeof v === 'boolean' ? (v ? 'bật' : 'tắt') : v.toLocaleString('vi-VN', { maximumFractionDigits: 6 });
function khac(cu, moi) {
  const ds = [], so = (ten, a, b) => { if (a !== b) ds.push(`${ten} ${a} → ${b}`); }, ty = (l, t) => l[t] === undefined ? 'không' : `${chuSo(l[t])}%`;
  so('chương trình', chuSo(cu.bat), chuSo(moi.bat));
  for (let t = 0; t < 5; t++) { so(`F${t + 1} trên cược`, ty(cu.tyLe, t), ty(moi.tyLe, t)); so(`F${t + 1} trên chip nhận`, ty(cu.tyLeNhan, t), ty(moi.tyLeNhan, t)); }
  so('trần mỗi người/ngày', chuSo(cu.tran.nguoiNgay), chuSo(moi.tran.nguoiNgay)); so('trần hệ thống/ngày', chuSo(cu.tran.heThongNgay), chuSo(moi.tran.heThongNgay));
  so('F1 hoạt động từ', chuSo(cu.f1Toi), chuSo(moi.f1Toi)); so('giữ cấp (ngày)', chuSo(cu.giuNgay), chuSo(moi.giuNgay)); so('chặn cùng mạng', chuSo(cu.chanCungMang), chuSo(moi.chanCungMang));
  const cap = k => k ? `${k.ten} (F1 ${chuSo(k.f1)}, nhóm ${chuSo(k.nhom)}, hệ số ${chuSo(k.heSo)}, tới tầng ${k.tang}, quản lý ${chuSo(k.ql)}%)` : 'không có', moc = m => m ? `${chuSo(m.ds)} thưởng ${chuSo(m.thuong)}` : 'không có';
  for (let i = 0; i < 8; i++) { so(`cấp ${i + 1}`, cap(cu.cap[i]), cap(moi.cap[i])); so(`mốc doanh số ${i + 1}`, moc(cu.mocDs[i]), moc(moi.mocDs[i])); }
  return ds;
}

const ngayCua = t => new Date(t).toLocaleDateString('sv');
function khoangNgay(d) { const a = new Date(`${d}T00:00:00`), b = new Date(a); b.setDate(b.getDate() + 1); return [a.getTime(), b.getTime()]; }
const lui = (d, n) => { const a = new Date(`${d}T12:00:00`); a.setDate(a.getDate() - n); return a.toLocaleDateString('sv'); };
const noiBo = ip => ip === '::1' || /^127\./.test(ip);

function gan({ store, Err, mine, putW, player, admin, getPlayer, reason, lim, qt, canDuyet = Infinity }) {
  const { db, q, tx, audit } = store, loi = (s, m) => { throw new Err(s, m); }, vi = n => n.toLocaleString('vi-VN');
  const chiThem = b => `CREATE TRIGGER IF NOT EXISTS ${b}_upd BEFORE UPDATE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END; CREATE TRIGGER IF NOT EXISTS ${b}_del BEFORE DELETE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END;`;
  db.exec(`CREATE TABLE IF NOT EXISTS gt_tv(pid INTEGER PRIMARY KEY, ma TEXT NOT NULL UNIQUE, cha INTEGER, khoa INTEGER NOT NULL DEFAULT 0, cap INTEGER NOT NULL DEFAULT 0, cap_luc INTEGER NOT NULL DEFAULT 0, ip TEXT, nghi INTEGER NOT NULL DEFAULT 0, luc INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS gt_tv_cha ON gt_tv(cha);
    CREATE TABLE IF NOT EXISTS gt_ds(ngay TEXT NOT NULL, pid INTEGER NOT NULL, ds INTEGER NOT NULL, nhan INTEGER NOT NULL, PRIMARY KEY(ngay, pid)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS gt_ds_pid ON gt_ds(pid, ngay, ds);
    CREATE TABLE IF NOT EXISTS gt_so(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, ngay TEXT NOT NULL, pid INTEGER NOT NULL, loai TEXT NOT NULL, tu INTEGER NOT NULL, tang INTEGER NOT NULL, khoa TEXT NOT NULL, goc INTEGER NOT NULL, so INTEGER NOT NULL CHECK(so > 0));
    CREATE INDEX IF NOT EXISTS gt_so_pid ON gt_so(pid, id);
    CREATE INDEX IF NOT EXISTS gt_so_pid_tu ON gt_so(pid, tu, tang, so);
    CREATE INDEX IF NOT EXISTS gt_so_ngay ON gt_so(ngay, loai, tu);
    CREATE INDEX IF NOT EXISTS gt_so_ngay_pid ON gt_so(ngay, pid, loai, so);
    CREATE INDEX IF NOT EXISTS gt_so_ds ON gt_so(khoa, pid, so) WHERE loai = 'doanhso';
    CREATE TABLE IF NOT EXISTS gt_nhan(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, pid INTEGER NOT NULL, so INTEGER NOT NULL, den INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS gt_nhan_pid ON gt_nhan(pid, id);
    CREATE TABLE IF NOT EXISTS gt_cau(id INTEGER PRIMARY KEY CHECK(id = 1), json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS gt_cau_ls(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, ai TEXT NOT NULL, json TEXT NOT NULL);
    ${['gt_so', 'gt_nhan', 'gt_cau_ls'].map(chiThem).join('\n')}`);
  // Cha hien tai, hay cha vua go (cha), ngay gan (tu) va doanh so ngay do da co luc gan (ds). Khong co dong (gan tu truoc, hay gan luc dang ky), hay tu = '': tinh het
  db.exec('CREATE TABLE IF NOT EXISTS gt_gan(pid INTEGER PRIMARY KEY, cha INTEGER NOT NULL, tu TEXT NOT NULL, ds INTEGER NOT NULL)');
  // hh: hoa hong nguoi do da co trong ngay gan (tu), cha cu da huong thuong quan ly tren phan nay
  if (!q("SELECT 1 FROM pragma_table_info('gt_gan') WHERE name = 'hh'").get()) db.exec('ALTER TABLE gt_gan ADD COLUMN hh INTEGER NOT NULL DEFAULT 0');
  // Moc hoa hong khi doi cho trong cay: tu tang nay tro len cua nguon pid, nguoi gioi thieu moi chi huong phan phat sinh sau moc. so: dong gt_so cuoi luc do, dong toi do la phan nguoi cu da nhan
  db.exec('CREATE TABLE IF NOT EXISTS gt_moc(pid INTEGER NOT NULL, tang INTEGER NOT NULL, ngay TEXT NOT NULL, ds INTEGER NOT NULL, nhan INTEGER NOT NULL, so INTEGER NOT NULL, PRIMARY KEY(pid, tang)) WITHOUT ROWID; CREATE INDEX IF NOT EXISTS gt_moc_ngay ON gt_moc(ngay)');
  // Ngay chot gan nhat: mo may chi bu tu ngay do. Kho cu chua co moc thi lay lan ghi so hay xet cap sau cung (xetCap ghi gio cho moi nguoi gioi thieu o moi lan chot)
  db.exec('CREATE TABLE IF NOT EXISTS gt_chot(id INTEGER PRIMARY KEY CHECK(id = 1), ngay TEXT NOT NULL)');
  tx(() => { const t = Math.max(q('SELECT MAX(at) n FROM gt_so').get().n ?? 0, q('SELECT MAX(cap_luc) n FROM gt_tv').get().n ?? 0); if (t) q('INSERT OR IGNORE INTO gt_chot VALUES(1, ?)').run(ngayCua(t)); });

  const cau = () => { const r = q('SELECT json FROM gt_cau').get(); return r ? { ...MAC_DINH, ...JSON.parse(r.json) } : structuredClone(MAC_DINH); };
  const bam = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 24), ghiLs = (ai, c) => q('INSERT INTO gt_cau_ls(at, ai, json) VALUES(?, ?, ?)').run(Date.now(), ai, JSON.stringify(c));
  if (!q('SELECT 1 FROM gt_cau_ls').get()) ghiLs('(máy chủ)', cau()); // moc dau: ban dang chay luc mo may
  // Cau hinh dung de chot ngay d: ban cuoi cung cua ngay do. Ngay truoc khi co lich su thi dung ban DAU TIEN ghi duoc, khong dung ban dang chay: nang muc hom nay ma tra bu ngay cu la sinh chip
  const cauNgay = d => { const r = q('SELECT json FROM gt_cau_ls WHERE at < ? ORDER BY id DESC LIMIT 1').get(khoangNgay(d)[1]) ?? q('SELECT json FROM gt_cau_ls ORDER BY id LIMIT 1').get(); return { ...MAC_DINH, ...JSON.parse(r.json) }; };
  const coBang = t => !!q("SELECT 1 FROM sqlite_master WHERE name = ?").get(t);
  const taoMa = () => { for (;;) { const m = Array.from({ length: 7 }, () => CHU[crypto.randomInt(CHU.length)]).join(''); if (!q('SELECT 1 FROM gt_tv WHERE ma = ?').get(m)) return m; } };
  const tv = pid => q('SELECT * FROM gt_tv WHERE pid = ?').get(pid) ?? (q('INSERT INTO gt_tv(pid, ma, luc) VALUES(?, ?, ?)').run(pid, taoMa(), Date.now()), q('SELECT * FROM gt_tv WHERE pid = ?').get(pid));
  const chuTk = pid => q("SELECT id, name, locked, loai FROM players WHERE id = ?").get(pid);
  const duocNhan = p => !!p && p.loai === 'nguoi' && !p.locked;

  // ---- Gan cay ----
  // Chuoi tren cua pid, gan truoc; dung neu du lieu lo bi vong
  const chaCua = pid => q('SELECT cha FROM gt_tv WHERE pid = ?').get(pid)?.cha;
  function chuoi(pid, toiDaTang = 1000, cha = chaCua) {
    const ds = [], thay = new Set([pid]);
    for (let x = cha(pid); x != null && !thay.has(x) && ds.length < toiDaTang; x = cha(x)) { ds.push(x); thay.add(x); }
    return ds;
  }
  function ganCha(con, cha, moi = false) { // moi: vua dang ky, chua co doanh so nao
    const cu = tv(con).cha;
    if (cha !== null) {
      if (cha === con) loi(400, 'Không tự giới thiệu chính mình được.');
      if (!duocNhan(chuTk(cha))) loi(400, 'Người giới thiệu phải là tài khoản người chơi đang mở.');
      tv(cha);
      if (chuoi(cha).includes(con)) loi(400, 'Gắn như vậy sẽ thành vòng tròn.');
    }
    q('UPDATE gt_tv SET cha = ?, nghi = 0 WHERE pid = ?').run(cha, con);
    if (moi || cha === cu) return;
    // Go cha: nho lai cha do, gan lai dung nguoi ay thi tinh nhu chua go
    if (cha === null) { q("INSERT OR IGNORE INTO gt_gan(pid, cha, tu, ds) VALUES(?, ?, '', 0)").run(con, cu); return; }
    if (cha === (cu ?? q('SELECT cha FROM gt_gan WHERE pid = ?').get(con)?.cha)) return;
    // Doanh so toi luc nay da tinh moc cho cha cu: cha moi chi tinh phan phat sinh tu day
    const nay = ngayCua(Date.now()); gomNgay(nay);
    q('INSERT OR REPLACE INTO gt_gan(pid, cha, tu, ds, hh) VALUES(?, ?, ?, ?, ?)').run(con, cha, nay, ds1(con, nay, nay), q("SELECT TOTAL(so) n FROM gt_so WHERE ngay = ? AND pid = ? AND loai IN ('cuoc', 'nhan')").get(nay, con).n);
    // Ca nhanh duoi con doi cho theo: nguoi o duoi con t tang thi doi tu tang t + 1 tro len. Ke ca nguoi dang tam go: gan lai dung cha cu thi khong ghi moc nua
    const cuoi = q('SELECT MAX(id) n FROM gt_so').get().n ?? 0, thay = new Set([con]);
    for (let t = 1, lop = [con]; t <= 5 && lop.length; t++) {
      for (const x of lop) q('INSERT OR REPLACE INTO gt_moc SELECT ?1, ?2, ?3, COALESCE(MAX(ds), 0), COALESCE(MAX(nhan), 0), ?4 FROM gt_ds WHERE pid = ?1 AND ngay = ?3').run(x, t, nay, cuoi);
      lop = lop.flatMap(x => q('SELECT pid FROM gt_tv WHERE cha = ?1 UNION SELECT g.pid FROM gt_gan g JOIN gt_tv v ON v.pid = g.pid WHERE v.cha IS NULL AND g.cha = ?1').all(x).map(y => y.pid)).filter(x => !thay.has(x) && thay.add(x));
    }
  }
  const theoMa = m => q("SELECT t.pid FROM gt_tv t JOIN players p ON p.id = t.pid WHERE t.ma = ? AND p.locked = 0 AND p.loai = 'nguoi'").get(m)?.pid;
  const maGui = c => typeof c.body.gt === 'string' ? c.body.gt.trim().toUpperCase().slice(0, 20) : c.body.gt == null ? '' : '?';
  // Luc dang ky: goi truoc khi tao tai khoan, roi goi dangKy trong giao dich tao
  function kiemMa(c) {
    const m = maGui(c); if (!m || !cau().bat) return;
    lim.take(`gtma:${mang(c.ip)}`, 40, 3600000);
    if (!theoMa(m)) loi(400, 'Mã giới thiệu không đúng. Kiểm tra lại, hoặc để trống ô này.');
  }
  function dangKy(c, id) {
    const m = maGui(c), c0 = cau(), ip = crypto.createHmac('sha256', store.khoa).update('gt|' + mang(c.ip)).digest('hex').slice(0, 24); // ca /64 IPv6 la mot mang; khoa bi mat: khong do nguoc duoc
    tv(id); q('UPDATE gt_tv SET ip = ? WHERE pid = ?').run(ip, id);
    const cha = m && c0.bat ? theoMa(m) : undefined; if (!cha) return;
    ganCha(id, cha, true);
    // Cung dia chi mang voi nguoi gioi thieu: nghi tai khoan ao. Mang noi bo cua may (DEV) thi bo qua
    // Dong ghi truoc 24/12/2026 con bam kieu cu (khong khoa, nguyen dia chi): so ca hai, khong thi moi nguoi gioi thieu cu lot kiem nay
    const cu = crypto.createHash('sha256').update('gt|' + c.ip).digest('hex').slice(0, 24);
    if (!noiBo(c.ip) && [ip, cu].includes(tv(cha).ip)) q('UPDATE gt_tv SET nghi = 1 WHERE pid = ?').run(id);
  }

  // ---- So lieu ----
  // Doanh so hop le mot ngay cua tung nguoi: moi van lay so nho hon giua chip dat va chip that su thang/thua.
  // Tro nhieu buoc (va ban ca) ghi moi buoc mot dong, dat va tra nam khac dong: chi tinh o dong chot van (kq.live.done),
  // lay tong dat ca van (kq.tong) doi voi tong nhan (ban ca: kq.thu). Van chua chot thi chua tinh; van xong tinh vao ngay chot
  function gomNgay(d) {
    const [a, b] = khoangNgay(d), o = new Map(), mot = pid => { let x = o.get(pid); if (!x) o.set(pid, x = { ds: 0, nhan: 0 }); return x; };
    if (coBang('lv_cuoc')) for (const x of q(`SELECT pid, SUM(MIN(dat, ABS(tra - dat))) n FROM lv_cuoc WHERE tra IS NOT NULL AND hoan = 0${q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = 'ep'").get() ? ' AND ep = 0' : ''} AND van >= ? AND van < ? GROUP BY pid`).all(a, b)) mot(x.pid).ds += x.n;
    if (coBang('choi_van')) for (const x of q(`SELECT pid, TOTAL(CASE
        WHEN json_extract(kq, '$.nhieu') IS NULL THEN MIN(dat, ABS(tra - dat))
        WHEN json_extract(kq, '$.live.done') AND json_extract(kq, '$.lai') IS NULL THEN MIN(json_extract(kq, '$.tong'), ABS(COALESCE(json_extract(kq, '$.thu'), tra - hu) - json_extract(kq, '$.tong')))
        END) n FROM choi_van WHERE kb IS NULL AND luc >= ? AND luc < ? GROUP BY pid`).all(a, b)) mot(x.pid).ds += x.n;
    if (coBang('sk_nhan')) for (const x of q("SELECT pid, SUM(amount) n FROM sk_nhan WHERE reward = 'chip' AND at >= ? AND at < ? GROUP BY pid").all(a, b)) mot(x.pid).nhan += x.n;
    // Bang van cu bi don sau 30 ngay: chi tang, khong ghi de bang so nho hon
    for (const [pid, x] of o) q('INSERT INTO gt_ds VALUES(?, ?, ?, ?) ON CONFLICT DO UPDATE SET ds = MAX(ds, excluded.ds), nhan = MAX(nhan, excluded.nhan) WHERE excluded.ds > ds OR excluded.nhan > nhan').run(d, pid, x.ds, x.nhan);
  }
  const ds1 = (pid, tu, den) => q('SELECT TOTAL(ds) n FROM gt_ds WHERE pid = ? AND ngay BETWEEN ? AND ?').get(pid, tu, den).n;
  // Doanh so cua mot F1 tinh cho moc thuong cua cha hien tai trong [tu, den]. tong: ham doc doanh so ca khoang (co nho)
  const ganCua = () => new Map(q('SELECT pid, tu, ds, hh FROM gt_gan').all().map(g => [g.pid, g]));
  const dsF1 = (pid, g, tu, den, tong = ds1) => !g || g.tu < tu ? tong(pid, tu, den) : g.tu > den ? 0 : ds1(pid, g.tu, den) - Math.min(g.ds, ds1(pid, g.tu, g.tu));
  const conCua = pid => q('SELECT pid FROM gt_tv WHERE cha = ? AND nghi = 0').all(pid).map(x => x.pid);
  // Khoang 30 ngay ket thuc o gio nay. Nho lan truoc: doi gio ra ngay ton, ma xet cap goi hang nghin lan cung mot gio
  let ky = {};
  const bamNgay = nay => { if (ky.nay !== nay) { const den = ngayCua(nay); ky = { nay, khoang: [lui(den, 29), den] }; } return ky.khoang; };
  // F1 hoat dong va doanh so nhom trong 30 ngay
  function thanhTich(pid, tang, nay = Date.now(), c = cau(), cac = conCua, tong = ds1) {
    const [tu, den] = bamNgay(nay), thay = new Set([pid]); let f1 = 0, nhom = 0, lop = [pid];
    for (let t = 0; t < tang && lop.length; t++) {
      const sau = [];
      for (const x of lop) for (const y of cac(x)) {
        if (thay.has(y)) continue; thay.add(y); sau.push(y);
        const d = tong(y, tu, den); nhom += d; if (!t && d >= Math.max(1, c.f1Toi)) f1++;
      }
      lop = sau;
    }
    return { f1, nhom };
  }
  const bacDu = (pid, c, nay = Date.now(), cac, tong) => { const t = thanhTich(pid, c.tyLe.length, nay, c, cac, tong); return c.cap.findLastIndex(k => t.f1 >= k.f1 && t.nhom >= k.nhom); };
  // ---- Bo nho cua MOT luot chot: chot hoi tung nguoi hang tram nghin cau (lan dau co nguoi mo trang phai cho 2 s), nen doc gon mot lan ----
  // Doanh so mot nguoi trong mot khoang ngay, hoi mot lan roi nho. Mot bo nho chi dung cho mot khoang
  const dsNho = () => { const m = new Map(); return (pid, tu, den) => { let n = m.get(pid); if (n === undefined) m.set(pid, n = ds1(pid, tu, den)); return n; }; };
  function cay() {
    const nguoi = new Map(), con = new Map();
    for (const m of q('SELECT pid, cha, khoa, cap, cap_luc, nghi FROM gt_tv ORDER BY pid').all()) {
      nguoi.set(m.pid, m);
      if (m.cha != null && !m.nghi) (con.get(m.cha) ?? con.set(m.cha, []).get(m.cha)).push(m.pid);
    }
    return { nguoi, con: pid => con.get(pid) ?? [], ds30: dsNho() };
  }
  // Len ngay khi du; khong du thi giu them giuNgay roi moi xuong mot bac
  function xetCap(nay, { nguoi, con, ds30 }) {
    const c = cau();
    for (const m of q('SELECT pid, cap, cap_luc FROM gt_tv WHERE cap > 0 OR pid IN (SELECT cha FROM gt_tv WHERE cha IS NOT NULL)').all()) {
      const du = bacDu(m.pid, c, nay, con, ds30);
      let moi = Math.min(m.cap, c.cap.length - 1), luc = m.cap_luc;
      if (du >= moi) { moi = du; luc = nay; }
      else if (nay - luc >= c.giuNgay * NGAY) { moi = Math.max(du, moi - 1); luc = nay; }
      if (moi !== m.cap || luc !== m.cap_luc) { q('UPDATE gt_tv SET cap = ?, cap_luc = ? WHERE pid = ?').run(moi, luc, m.pid); Object.assign(nguoi.get(m.pid), { cap: moi, cap_luc: luc }); }
    }
  }

  // ---- Chot. Goi trong giao dich ----
  function chot(d, nay = Date.now()) {
    const nayC = cau(), c = cauNgay(d); if (!nayC.bat || !c.bat || d > ngayCua(nay)) return 0; // tat la ngung moi ngay, ke ca ngay da qua
    gomNgay(d); const bo = cay(), { con, ds30 } = bo; xetCap(nay, bo);
    const tvCua = pid => bo.nguoi.get(pid) ?? bo.nguoi.set(pid, tv(pid)).get(pid), chaNho = pid => bo.nguoi.get(pid)?.cha;
    const tk = new Map(q('SELECT id, locked, loai FROM players').all().map(p => [p.id, p]));
    // Bac luu trong gt_tv theo ban DANG chay. Ngay cu dung ban khac thi xet bac rieng theo ban do, khong luu
    const cungBan = JSON.stringify(c) === JSON.stringify(nayC), bac = new Map(), bacCua = pid => { if (cungBan) return Math.min(tvCua(pid).cap, c.cap.length - 1); if (!bac.has(pid)) bac.set(pid, bacDu(pid, c, nay, con, ds30)); return bac.get(pid); };
    let them = 0, caNgay = 0; // caNgay: da ghi ca he thong trong ngay
    // Cac tong cua so ngay d (theo nguoi, theo nguon): doc mot lan roi cong don khi ghi
    const theoNguoi = new Map(), theoNguon = new Map(), tuCuoc = new Map(), quanLy = new Map();
    const cong = (m, k, so) => m.set(k, (m.get(k) ?? 0) + so), doc = (m, k) => m.get(k) ?? 0;
    // Moc moi nhat dung toi tang nay cua nguon; moc truoc ngay d thi khong anh huong
    const moc_ = Map.groupBy(q('SELECT * FROM gt_moc WHERE ngay >= ?').all(d), m => m.pid);
    const mocCua = (pid, tang) => moc_.get(pid)?.reduce((a, m) => m.tang <= tang && (!a || m.so > a.so || m.so === a.so && (m.ngay > a.ngay || m.ngay === a.ngay && m.ds + m.nhan >= a.ds + a.nhan)) ? m : a, null);
    const vaoSo = (pid, loai, tu, tang, so, id = Infinity) => {
      caNgay += so; cong(theoNguoi, pid, so); if (id > (mocCua(tu, tang)?.so ?? 0)) cong(theoNguon, `${loai} ${tu} ${tang}`, so);
      if (loai === 'cuoc' || loai === 'nhan') cong(tuCuoc, pid, so); else if (loai === 'quanly') cong(quanLy, pid, so);
    };
    for (const x of q('SELECT id, pid, loai, tu, tang, so FROM gt_so WHERE ngay = ?').all(d)) vaoSo(x.pid, x.loai, x.tu, x.tang, x.so, x.id);
    const thang = d.slice(0, 7), gan_ = ganCua(), dsThang = dsNho(), daThuong = new Map(q("SELECT pid, TOTAL(so) n FROM gt_so WHERE loai = 'doanhso' AND khoa = ? GROUP BY pid").all(thang).map(x => [x.pid, x.n]));
    // daCo: so da ghi cho cung mot nguon; chi bu phan thieu, roi cat theo tran nguoi va tran he thong cua ngay
    const ghi = (pid, loai, tu, tang, khoa, goc, muon, daCo) => {
      const so = Math.floor(Math.min(muon - daCo, c.tran.nguoiNgay - doc(theoNguoi, pid), c.tran.heThongNgay - caNgay));
      if (so > 0) { q('INSERT INTO gt_so(at, ngay, pid, loai, tu, tang, khoa, goc, so) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)').run(nay, d, pid, loai, tu, tang, khoa, goc, so); them += so; vaoSo(pid, loai, tu, tang, so); if (loai === 'doanhso') cong(daThuong, pid, so); }
    };
    const nhanDuoc = pid => { const p = tk.get(pid), m = tvCua(pid); return duocNhan(p) && !m.khoa ? c.cap[bacCua(pid)] : null; };
    for (const x of q('SELECT g.pid, g.ds, g.nhan, t.nghi FROM gt_ds g JOIN gt_tv t ON t.pid = g.pid JOIN players p ON p.id = g.pid WHERE g.ngay = ? AND p.loai = \'nguoi\' AND t.cha IS NOT NULL ORDER BY g.pid').all(d)) {
      if (x.nghi && c.chanCungMang) continue;
      chuoi(x.pid, 5, chaNho).forEach((nguoi, t) => {
        const k = nhanDuoc(nguoi); if (!k || t >= k.tang) return;
        const m = mocCua(x.pid, t + 1), tu = n => !m ? 0 : m.ngay > d ? Infinity : n; // doi nguoi gioi thieu: phan truoc luc doi thuoc ve nguoi cu
        for (const [loai, goc, ty] of [['cuoc', Math.max(0, x.ds - tu(m?.ds)), c.tyLe[t]], ['nhan', Math.max(0, x.nhan - tu(m?.nhan)), c.tyLeNhan[t]]]) {
          // Moi (ngay, nguon, tang) chi tra mot lan
          if (goc && ty) ghi(nguoi, loai, x.pid, t + 1, '', goc, goc * ty / 100 * k.heSo, doc(theoNguon, `${loai} ${x.pid} ${t + 1}`));
        }
      });
    }
    // Hoa hong cua mot F1 tinh thuong quan ly cho cha hien tai: chi phan co tu luc gan, nhu dsF1
    const hhF1 = y => { const g = gan_.get(y), n = doc(tuCuoc, y); return !g || g.tu < d ? n : g.tu > d ? 0 : Math.max(0, n - g.hh); };
    for (const m of q('SELECT DISTINCT cha pid FROM gt_tv WHERE cha IS NOT NULL ORDER BY cha').all()) {
      const k = nhanDuoc(m.pid); if (!k) continue;
      const f1 = con(m.pid);
      if (k.ql) {
        const goc = f1.reduce((s, y) => s + hhF1(y), 0);
        if (goc) ghi(m.pid, 'quanly', 0, 0, '', goc, goc * k.ql / 100, doc(quanLy, m.pid));
      }
      const ds = f1.reduce((s, y) => s + dsF1(y, gan_.get(y), thang + '-01', d, dsThang), 0), moc = c.mocDs.filter(x => ds >= x.ds).at(-1);
      if (moc) ghi(m.pid, 'doanhso', 0, 0, thang, ds, moc.thuong, doc(daThuong, m.pid));
    }
    return them;
  }
  // So ngay can chot lai: luon co hom qua, may tat lau thi tu ngay chot gan nhat, toi da 7. Khong chot lai ngay cu hon: nguoi vua len cap se duoc tra bu theo cap moi
  const canBu = nay => { const m = q('SELECT ngay FROM gt_chot').get()?.ngay; return m ? Math.min(7, Math.max(1, Math.round((new Date(`${ngayCua(nay)}T12:00:00`) - new Date(`${m}T12:00:00`)) / NGAY))) : 7; };
  const chotGan = (n, nay = Date.now()) => {
    let t = 0; for (let i = n ?? canBu(nay); i >= 0; i--) t += chot(lui(ngayCua(nay), i), nay);
    q('INSERT INTO gt_chot VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET ngay = excluded.ngay').run(ngayCua(nay)); return t;
  };
  // Uoc tinh: 30 ngay da tron vua qua ma dung cau hinh c thi ghi vao so bao nhieu chip. Chi doc. Cung cach tinh voi chot(), bac xet theo thanh tich hien tai
  function uoc(c, nay = Date.now()) {
    const den = lui(ngayCua(nay), 1), tu = lui(ngayCua(nay), 30), ra = { cuoc: 0, nhan: 0, quanly: 0, doanhso: 0, tong: 0, vuotTran: 0, ds: 0, ngay: 0 };
    const ds = q("SELECT g.ngay, g.pid, g.ds, g.nhan, t.nghi FROM gt_ds g JOIN gt_tv t ON t.pid = g.pid JOIN players p ON p.id = g.pid WHERE g.ngay BETWEEN ? AND ? AND p.loai = 'nguoi' AND t.cha IS NOT NULL ORDER BY g.ngay, g.pid").all(tu, den); if (!ds.length) return ra;
    const nho = fn => { const m = new Map(); return k => { if (!m.has(k)) m.set(k, fn(k)); return m.get(k); }; }, tren = nho(pid => chuoi(pid, 5)), con = nho(conCua);
    const bac = nho(pid => { const m = q('SELECT khoa FROM gt_tv WHERE pid = ?').get(pid); return duocNhan(chuTk(pid)) && !m?.khoa ? c.cap[bacDu(pid, c, nay)] : null; });
    const cha = q('SELECT DISTINCT cha pid FROM gt_tv WHERE cha IS NOT NULL ORDER BY cha').all().map(x => x.pid), thang = new Map(); // thang: doanh so F1 va thuong da tinh trong thang, trong khoang 30 ngay
    for (const [, dong] of Map.groupBy(ds, x => x.ngay)) {
      const nguoi = new Map(), hh = new Map(); let ca = 0; ra.ngay++;
      const ghi = (pid, loai, muon) => { const so = Math.floor(muon), duoc = Math.max(0, Math.min(so, c.tran.nguoiNgay - (nguoi.get(pid) ?? 0), c.tran.heThongNgay - ca)); nguoi.set(pid, (nguoi.get(pid) ?? 0) + duoc); ca += duoc; ra[loai] += duoc; ra.vuotTran += so - duoc; return duoc; };
      for (const x of dong) {
        ra.ds += x.ds; if (x.nghi && c.chanCungMang) continue;
        tren(x.pid).forEach((p, t) => { const k = bac(p); if (k && t < k.tang) for (const [loai, goc, ty] of [['cuoc', x.ds, c.tyLe[t]], ['nhan', x.nhan, c.tyLeNhan[t]]]) if (goc && ty) hh.set(p, (hh.get(p) ?? 0) + ghi(p, loai, goc * ty / 100 * k.heSo)); });
      }
      const doanhSo = new Map(dong.map(x => [x.pid, x.ds])), kyThang = dong[0].ngay.slice(0, 7);
      for (const p of cha) {
        const k = bac(p); if (!k) continue;
        if (k.ql) ghi(p, 'quanly', con(p).reduce((s, y) => s + (hh.get(y) ?? 0), 0) * k.ql / 100);
        const n = con(p).reduce((s, y) => s + (doanhSo.get(y) ?? 0), 0); if (!n) continue;
        const o = thang.get(`${kyThang}|${p}`) ?? { ds: 0, da: 0 }; o.ds += n; thang.set(`${kyThang}|${p}`, o);
        const thuong = c.mocDs.findLast(m => o.ds >= m.ds)?.thuong ?? 0; if (thuong > o.da) o.da += ghi(p, 'doanhso', thuong - o.da);
      }
      ra.tong += ca;
    }
    if (!c.bat) for (const k of ['cuoc', 'nhan', 'quanly', 'doanhso', 'tong', 'vuotTran']) ra[k] = 0;
    return ra;
  }
  let lanChot = 0;
  const tuChot = () => { if (Date.now() - lanChot > 60000) { lanChot = Date.now(); chotGan(); } };
  tx(() => chotGan()); // bu cac ngay may tat
  const hen = setInterval(() => { try { tx(() => chotGan()); } catch (e) { console.error(e); } }, 600000); hen.unref();

  // Cho nhan = tong so ghi tru tong da nhan: mot lan nhan co the chi lay mot phan (tran phat trong ngay). den chi de tra cuu
  const choNhan = pid => { const r = q('SELECT TOTAL(so) so, MAX(id) den FROM gt_so WHERE pid = ?').get(pid); return { so: Math.max(0, r.so - q('SELECT TOTAL(so) n FROM gt_nhan WHERE pid = ?').get(pid).n), den: r.den }; };
  const ten = pid => chuTk(pid)?.name ?? `#${pid}`;
  const tim = v => { const p = typeof v === 'string' && (q('SELECT id FROM players WHERE key = ?').get(v.normalize('NFKC').trim().toLowerCase()) ?? (/^#?\d+$/.test(v.trim()) && q('SELECT id FROM players WHERE id = ?').get(Number(v.trim().replace('#', ''))))); if (!p) loi(404, 'Không thấy tài khoản này.'); return p.id; };
  const ghiChon = c => getPlayer(c.body.id);

  const routes = {
    'GET /api/gt/toi': player(0, c => {
      tuChot();
      const c0 = cau(), pid = c.player.id, m = tv(pid), den = ngayCua(Date.now()), tu = lui(den, 29), t = thanhTich(pid, c0.tyLe.length);
      const tang = []; let lop = [pid]; const thay = new Set(lop);
      for (let i = 0; i < c0.tyLe.length; i++) { lop = lop.flatMap(conCua).filter(x => !thay.has(x) && thay.add(x)); tang.push(lop.length); }
      // Muc huong THAT cua tung cap, tinh dung nhu chot(): ti le tang x he so, chi toi so tang cua cap
      const muc = (ds, k) => ds.map((x, i) => i < k.tang ? Math.round(x * k.heSo * 1e4) / 1e4 : 0);
      // F1 gom ca nguoi chua duoc tinh (nghi tai khoan ao), de nguoi gioi thieu biet
      const f1 = q('SELECT pid, nghi FROM gt_tv WHERE cha = ? ORDER BY pid').all(pid).map(x => {
        const ds = ds1(x.pid, tu, den), chua = !!x.nghi && c0.chanCungMang;
        return { ten: ten(x.pid), ds, chua, hoatDong: !x.nghi && ds >= Math.max(1, c0.f1Toi), hh: q('SELECT TOTAL(so) n FROM gt_so WHERE pid = ? AND tu = ? AND tang = 1').get(pid, x.pid).n };
      });
      const khoan = q('SELECT loai, tang, TOTAL(so) so FROM gt_so WHERE pid = ? GROUP BY loai, tang').all(pid);
      const tong = dk => khoan.filter(dk).reduce((s, x) => s + x.so, 0);
      return {
        bat: c0.bat, ma: m.ma, khoa: !!m.khoa, cha: m.cha == null ? null : ten(m.cha), cap: Math.min(m.cap, c0.cap.length - 1),
        ds: c0.cap.map(k => ({ ten: k.ten, f1: k.f1, nhom: k.nhom, ql: k.ql, cuoc: muc(c0.tyLe, k), nhan: muc(c0.tyLeNhan, k) })),
        mocDs: c0.mocDs, tran: c0.tran, f1Toi: c0.f1Toi, giuNgay: c0.giuNgay,
        f1Du: t.f1, nhom: t.nhom, tang, cho: choNhan(pid).so, daNhan: q('SELECT TOTAL(so) n FROM gt_nhan WHERE pid = ?').get(pid).n,
        f1, dsThang: q('SELECT t.pid, g.tu, g.ds FROM gt_tv t LEFT JOIN gt_gan g ON g.pid = t.pid WHERE t.cha = ? AND t.nghi = 0').all(pid).reduce((s, x) => s + dsF1(x.pid, x.tu && x, den.slice(0, 7) + '-01', den), 0),
        nguon: { tang: Array.from({ length: Math.max(c0.tyLe.length, ...khoan.map(x => x.tang)) }, (_, i) => tong(x => x.tang === i + 1)), quanly: tong(x => x.loai === 'quanly'), doanhso: tong(x => x.loai === 'doanhso'), tong: tong(() => true) },
        so: q('SELECT s.ngay, s.loai, s.tu, s.tang, s.goc, s.so FROM gt_so s WHERE s.pid = ? ORDER BY s.id DESC LIMIT 50').all(pid).map(({ tu: x, ...s }) => ({ ...s, tu: s.tang === 1 ? ten(x) : '' })), // tang sau khong lo ten
      };
    }),
    'POST /api/gt/nhan': player(1024, c => {
      const pid = c.player.id; if (c.body.uid !== pid) mine(c);
      if (tv(pid).khoa) loi(403, 'Hoa hồng của tài khoản này đang bị khóa.');
      const { so: cho, den } = choNhan(pid); if (!cho) loi(400, 'Chưa có hoa hồng để nhận.');
      // Tran phat do quan tri dat: tra phan con trong tran, phan du van cho. Het tran thi duyet(1) bao dung ly do
      const w = mine(c), so = Math.min(cho, Math.max(1, qt.phat.con?.(pid, 'gioithieu') ?? Infinity)); qt.phat.duyet?.(pid, 'gioithieu', so);
      if (w.chip + so > Number.MAX_SAFE_INTEGER) loi(400, 'Ví đã quá lớn.');
      w.chip += so; qt.nguon(pid, 'gioithieu', 'chip', so);
      q('INSERT INTO gt_nhan(at, pid, so, den) VALUES(?, ?, ?, ?)').run(Date.now(), pid, so, den);
      return { ver: putW(c.player, w), so, con: cho - so, chip: w.chip };
    }),

    'GET /api/admin/gt': admin(() => {
      tuChot();
      const c = cau(), nay = ngayCua(Date.now()), t = (dk, ...a) => q(`SELECT TOTAL(so) n FROM gt_so WHERE ${dk}`).get(...a).n;
      return {
        cau: c, phienBan: bam(c), toiDa: toiDa(c), canDuyet: Number.isFinite(canDuyet) ? canDuyet : null,
        lichSu: q("SELECT at, admin, detail FROM audit WHERE action = 'Đổi cấu hình giới thiệu' ORDER BY id DESC LIMIT 20").all(),
        tong: { thanhVien: q('SELECT COUNT(*) n FROM gt_tv').get().n, coCha: q('SELECT COUNT(*) n FROM gt_tv WHERE cha IS NOT NULL').get().n, nghi: q('SELECT COUNT(*) n FROM gt_tv WHERE nghi = 1').get().n, homNay: t('ngay = ?', nay), ba_muoi: t('ngay >= ?', lui(nay, 29)), tatCa: t('1'), daNhan: q('SELECT TOTAL(so) n FROM gt_nhan').get().n, doanhSo30: q('SELECT TOTAL(ds) n FROM gt_ds WHERE ngay >= ?').get(lui(nay, 29)).n },
        // Cong truoc roi moi noi ten. +pid: de SQLite doc theo ngay tren chi muc phu (ngay, pid) thay vi do tung dong so theo pid
        dau: q('SELECT s.pid id, p.name ten, s.so FROM (SELECT pid, TOTAL(so) so FROM gt_so WHERE ngay >= ? GROUP BY +pid) s JOIN players p ON p.id = s.pid ORDER BY s.so DESC, s.pid LIMIT 20').all(lui(nay, 29)),
      };
    }),
    // Chi tinh, khong luu
    'POST /api/admin/gt/xem': admin(c => {
      const cu = cau(), moi = kiemCau(c.body.cau, loi), them = themHoaHong(cu, moi);
      return { cu: uoc(cu), moi: uoc(moi), toiDaCu: toiDa(cu), toiDa: toiDa(moi), tran: moi.tran, them, canDuyet: them >= canDuyet, nguong: Number.isFinite(canDuyet) ? canDuyet : null, khac: khac(cu, moi) };
    }),
    'POST /api/admin/gt/cau': { ...admin(c => {
      const cu = cau(); // cu: ban nguoi gui dang thay, bat buoc, de trang cu hay lenh cho cu khong de len ban moi
      if (typeof c.body.cu !== 'string' || !c.body.cu) loi(409, 'Trang đang mở là bản cũ. Tải lại trang rồi làm lại.'); if (c.body.cu !== bam(cu)) loi(409, 'Cấu hình vừa được người khác sửa. Tải lại trang rồi làm lại.');
      const moi = kiemCau(c.body.cau, loi), ds = khac(cu, moi), them = themHoaHong(cu, moi);
      if (!ds.length) return { cau: cu, toiDa: toiDa(cu), them: 0, tong: 0 };
      chotGan(); // chot theo ban cu truoc: phan cuoc toi luc nay huong dung muc luc cuoc, ha muc khong lam mat
      q('INSERT INTO gt_cau VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json').run(JSON.stringify(moi)); ghiLs(c.admin.name, moi);
      audit(c.admin.name, 'Đổi cấu hình giới thiệu', `${ds.join('; ')}. Chi tối đa ${chuSo(toiDa(cu))}% → ${chuSo(toiDa(moi))}% doanh số`);
      c.gtMoTa = `Đổi hoa hồng giới thiệu (${ds.join('; ').slice(0, 300)}), tính bằng trần hệ thống × ${NGAY_TRAN} ngày`;
      return { cau: moi, toiDa: toiDa(moi), them, tong: them };
    }), dem: (c, r) => r.them, lenh: { so: (c, r) => r.them, nhan: () => 'sk', mota: c => c.gtMoTa } }, // 'sk': chung mot muc voi su kien, ma khuyen mai (phongthu.js)
    'GET /api/admin/gt/cay': admin(c => {
      const v = c.query.get('q') || '', den = ngayCua(Date.now()), tu = lui(den, 29), c0 = cau();
      if (!v) return { goc: q("SELECT t.pid id, p.name ten, t.cap, (SELECT COUNT(*) FROM gt_tv x WHERE x.cha = t.pid) con FROM gt_tv t JOIN players p ON p.id = t.pid WHERE t.cha IS NULL ORDER BY con DESC, t.pid LIMIT 50").all() };
      const pid = tim(v), m = tv(pid), t = thanhTich(pid, c0.tyLe.length);
      return {
        nguoi: { id: pid, ten: ten(pid), ma: m.ma, cap: c0.cap[Math.min(m.cap, c0.cap.length - 1)].ten, khoa: !!m.khoa, nghi: !!m.nghi, cha: m.cha == null ? null : ten(m.cha), tren: chuoi(pid, 20).map(ten), ds: ds1(pid, tu, den), f1: t.f1, nhom: t.nhom, cho: choNhan(pid).so },
        con: q('SELECT t.pid id, p.name ten, t.cap, t.nghi, t.khoa, (SELECT COUNT(*) FROM gt_tv x WHERE x.cha = t.pid) con FROM gt_tv t JOIN players p ON p.id = t.pid WHERE t.cha = ? ORDER BY t.pid LIMIT 200').all(pid).map(x => ({ ...x, cap: c0.cap[Math.min(x.cap, c0.cap.length - 1)].ten, ds: ds1(x.id, tu, den) })),
      };
    }),
    'GET /api/admin/gt/so': admin(c => {
      const truoc = parseInt(c.query.get('truoc')) || Number.MAX_SAFE_INTEGER, ai = c.query.get('q') ? tim(c.query.get('q')) : null;
      const l = q(`SELECT s.*, p.name ten, t.name tuTen FROM gt_so s LEFT JOIN players p ON p.id = s.pid LEFT JOIN players t ON t.id = s.tu WHERE s.id < ? ${ai == null ? '' : 'AND s.pid = ?'} ORDER BY s.id DESC LIMIT 51`).all(...ai == null ? [truoc] : [truoc, ai]);
      return { more: l.length > 50, list: l.slice(0, 50) };
    }),
    'POST /api/admin/gt/khoa': admin(c => {
      const p = ghiChon(c), r = reason(c); if (typeof c.body.khoa !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      tv(p.id); q('UPDATE gt_tv SET khoa = ? WHERE pid = ?').run(+c.body.khoa, p.id);
      audit(c.admin.name, c.body.khoa ? 'Khóa hoa hồng' : 'Mở khóa hoa hồng', `${p.name} (#${p.id}). Lý do: ${r}`); return {};
    }),
    'POST /api/admin/gt/gan': admin(c => {
      const p = ghiChon(c), r = reason(c), v = c.body.cha;
      if (p.loai !== 'nguoi') loi(400, 'Tài khoản máy không nằm trong cây.');
      const cha = v === '' || v === null ? null : tim(v);
      chotGan(); // chot truoc: doanh so chua chot con thuoc cha cu
      ganCha(p.id, cha); audit(c.admin.name, 'Gắn người giới thiệu', `${p.name} (#${p.id}) → ${cha === null ? 'không có' : ten(cha)}. Lý do: ${r}`); return {};
    }),
    'POST /api/admin/gt/chot': admin(c => { const them = chotGan(); audit(c.admin.name, 'Chốt hoa hồng', `Thêm ${vi(them)} chip vào sổ`); return { them }; }),
  };

  return {
    routes, kiemMa, dangKy, cau,
    chot, chotGan, ganCha, uoc, // cho test
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'index.html' ? d.replace('</body>', '<script src="gioithieu-sanh.js"></script></body>') : f === 'admin.html' ? d.replace('<a href="index.html">', '<a href="qt-gioithieu.html">Giới thiệu</a><a href="index.html">') : d,
    dong: () => clearInterval(hen),
  };
}
module.exports = { gan, MAC_DINH, toiDa, nangHon };
