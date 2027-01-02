// Cong cu Dev, chi chay tren may nay: tai khoan thu, chip va diem, sap san ket qua van ke.
//   node dev.js          sanh + API + trang Dev tai http://localhost:8130/dev
//   node dev.js angian   thu an gian moi tro tren may chu tam (xem dev/angian.js)
//   node dev.js --help   cac lenh
// Tu sao luu vao data/dev/sao-luu/ khi mo sanh (DEV_SAO_LUU_GIO, DEV_SAO_LUU_GIU). Du lieu rieng o data/dev/ (doi bang bien DEV_DATA). server.js khong mo du lieu nay, dev.js khong mo du lieu that.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const { create, setAdmin, hoiMatKhau, openDb, docNghi, blank, cleanName, Err, GAMES } = require('./server.js');
const SL = require('./saoluu.js');
const MAX = Number.MAX_SAFE_INTEGER, TOI_DA = 1e15, CAP = 100000;
const LOOP = ['localhost', '127.0.0.1', '[::1]'];
const LOAI = { chip: ['chip', 'chip'], diem: ['free', 'điểm'] }; // diem: phan diem thuong, khong dung toi diem PAID hay LOCKED
const VIEC = { credit: 'Cộng', burn: 'Trừ', set: 'Đặt đúng' };
const bad = msg => { throw new Err(400, msg); };
const vi = n => n.toLocaleString('vi-VN');

const { taoChoi, hopLuat, mucHu, rutHu, xepLaiShoe } = require('./choi.js'), { taoDangKy } = require('./dangky.js'), { taoBan } = require('./dev/ban-may-chu.js'), { taoMayCap } = require('./dev/maycap.js'), viMay = require('./vi.js'), { taoCongBang, taoCongBangLive } = require('./congbang.js'), { taoBienLai } = require('./dev/bienlai.js'), { taoGioiHan, coTra, ghiTra } = require('./dev/gioihan.js'), { taoCanSoi } = require('./dev/cansoi.js'), { taoSoNghi, taoMayNghiQt } = require('./dev/maynghi-cap.js');
require('./phanquyen.js').napDev(require('./dev/phanquyen-dev.js')); // quyen cua cac muc chi co o DEV
openDb.soCai = require('./socai.js').moSoCai; // so cai cho moi lan mo co so du lieu Dev, ke ca lenh go tay
const KICHBAN = JSON.parse(vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'dev/kichban.js'), 'utf8') + ';JSON.stringify(DEV_KICHBAN)')); // chi con ten va mo ta
// Ham tao() cua kich ban, cho van do may chu rut: nap vao cung hop voi luat tro, vi co kich ban doc cua dang dat (bets) hay giay bai
hopLuat(fs.readFileSync(path.join(__dirname, 'dev/kichban.js'), 'utf8'));
function kbSo(tro, kb, cuoc) {
  const [bien, gt, ve] = { baucua: ['bets', cuoc.cua, '{}'], xocdia: ['xdBets', cuoc.cua, '{}'], roulette: ['bnBets.roulette', cuoc.cua, '{}'], keno: ['knPicks', cuoc.so, '[]'], duathu: ['dtBets', cuoc.cua, '{}'], loto: ['loTo', cuoc.to, 'null'], khobau: ['kbN', cuoc.n, '3'], leothap: ['ltLv', cuoc.lv, "'vua'"] }[tro] ?? [];
  if (bien) hopLuat(`${bien} = ${JSON.stringify(gt)}`);
  try {
    const x = hopLuat(`DEV_KICHBAN[${JSON.stringify(tro)}][${JSON.stringify(kb)}].tao()`);
    return { q: [...(x.q ?? [])], ...(x.bai && { bai: [...x.bai] }), ...(x.truoc !== undefined && { truoc: x.truoc }), ...(x.cap && { cap: x.cap }) };
  } finally { if (bien) hopLuat(`${bien} = ${ve}`); }
}
const tenTro = id => GAMES.find(g => g.id === id)?.name ?? id;

function hangRao(env = process.env) {
  if (env.HOST && !['localhost', '127.0.0.1', '::1'].includes(env.HOST)) bad('Công cụ Dev chỉ chạy trên máy này: HOST phải là 127.0.0.1, ::1 hoặc localhost.');
  if (env.HTTPS && env.HTTPS !== '0') bad('Công cụ Dev không chạy khi có HTTPS (cấu hình của bản thật).');
  if (env.TEN_MIEN) bad('Công cụ Dev không chạy khi có TEN_MIEN (cấu hình của bản thật).');
  if (env.PROXY && env.PROXY !== '0') bad('Công cụ Dev không chạy sau proxy (PROXY là cấu hình của bản thật).');
  if (env.NODE_ENV === 'production') bad('Công cụ Dev không chạy khi NODE_ENV=production.');
}

// ---- Viec, dung chung cho dong lenh va trang Dev ----
function congCu(store) {
  const { db, q, tx } = store, nho = new Map(); // nho: van sap san dang choi, de biet van nao la no hu
  db.exec(`CREATE TABLE IF NOT EXISTS dev_tk(so INTEGER PRIMARY KEY, pid INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS dev_xoa(pid INTEGER PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS dev_cho(tro TEXT PRIMARY KEY, kb TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS dev_so(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, key TEXT UNIQUE, pid INTEGER, viec TEXT NOT NULL, nd TEXT NOT NULL, truoc INTEGER, sau INTEGER);
    CREATE TRIGGER IF NOT EXISTS dev_so_upd BEFORE UPDATE ON dev_so BEGIN SELECT RAISE(ABORT, 'so chi them'); END;
    CREATE TRIGGER IF NOT EXISTS dev_so_del BEFORE DELETE ON dev_so BEGIN SELECT RAISE(ABORT, 'so chi them'); END;`);
  // So khong ghi ten tai khoan, chi ghi ma so: xoa tai khoan thi ten khong con sot lai o day
  const ghi = (viec, nd, { key = null, pid = null, truoc = null, sau = null } = {}) => Number(q('INSERT INTO dev_so(at, key, pid, viec, nd, truoc, sau) VALUES(?, ?, ?, ?, ?, ?, ?)').run(Date.now(), key, pid, viec, nd, truoc, sau).lastInsertRowid);
  const lay = pid => {
    const p = Number.isSafeInteger(pid) && q('SELECT * FROM players WHERE id = ?').get(pid);
    if (!p || q('SELECT 1 FROM dev_xoa WHERE pid = ?').get(pid)) throw new Err(404, 'Không có tài khoản thử này.');
    return p;
  };
  const luu = (p, w) => q('UPDATE players SET w = ?, ver = ver + 1 WHERE id = ?').run(JSON.stringify(w), p.id);
  const kich = (tro, kb) => typeof tro === 'string' && typeof kb === 'string' && Object.hasOwn(KICHBAN, tro) && Object.hasOwn(KICHBAN[tro], kb) ? KICHBAN[tro][kb] : null;

  return {
    lay,
    nghi: () => docNghi(store), doiChieu: () => store.soCai.doiChieu(),
    tim(ten) {
      const p = typeof ten === 'string' && q('SELECT id FROM players WHERE key = ?').get(ten.normalize('NFKC').trim().toLowerCase());
      if (!p) throw new Err(404, `Không có tài khoản ${ten}.`);
      return lay(p.id).id;
    },
    seed: n => tx(() => {
      if (!Number.isInteger(n) || n < 1 || n > 500) bad('Số tài khoản từ 1 đến 500.');
      let tao = 0; const trung = [], now = Date.now(), w = JSON.stringify({ ...blank(), chip: CAP });
      for (let i = 1; i <= n; i++) {
        if (q('SELECT 1 FROM dev_tk WHERE so = ?').get(i)) continue;
        const ten = `thu_${String(i).padStart(3, '0')}`;
        if (q('SELECT 1 FROM players WHERE key = ?').get(ten)) { trung.push(ten); continue; }
        // Muoi va ma bam ngau nhien: khong co mat khau nao dang nhap duoc, chi vao bang nut dang nhap nhanh
        const id = Number(q('INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES(?, ?, ?, ?, ?, ?, ?)').run(ten, ten, crypto.randomBytes(16), crypto.randomBytes(32), w, now, now).lastInsertRowid);
        q('INSERT INTO dev_tk VALUES(?, ?)').run(i, id); tao++;
      }
      if (tao) ghi('seed', `Tạo ${tao} tài khoản thử, mỗi tài khoản ${vi(CAP)} chip`);
      return { tao, co: n - tao - trung.length, trung };
    }),
    list: () => q('SELECT p.id, p.name, p.locked, p.w, p.ver, t.so, x.pid xoa FROM players p LEFT JOIN dev_tk t ON t.pid = p.id LEFT JOIN dev_xoa x ON x.pid = p.id ORDER BY x.pid IS NOT NULL, t.so IS NULL, t.so, p.id').all()
      .map(({ w, ...p }) => { w = JSON.parse(w); return { id: p.id, ten: p.name, khoa: !!p.locked, xoa: !!p.xoa, chip: w.chip, diem: w.free, van: w.played }; }),
    rename: (pid, ten) => tx(() => {
      const p = lay(pid), moi = cleanName(ten), key = moi.toLowerCase(), ai = q('SELECT id FROM players WHERE key = ?').get(key);
      if (/^da_xoa_/.test(key)) bad('Tên bắt đầu bằng da_xoa_ dành cho tài khoản đã xóa.');
      if (ai && ai.id !== p.id) throw new Err(409, 'Tên này đã có người dùng.');
      if (moi === p.name) return { ten: moi };
      q('UPDATE players SET name = ?, key = ?, ver = ver + 1 WHERE id = ?').run(moi, key, p.id);
      ghi('rename', 'Đổi tên', { pid });
      return { ten: moi };
    }),
    xoa: pid => tx(() => {
      const p = lay(pid), w = JSON.parse(p.w), NR = require('./naprut.js'), cho = NR.dangCho(q, pid); if (cho) bad(cho);
      if (q("SELECT 1 FROM sqlite_master WHERE name = 'pb_coc'").get() && q('SELECT 1 FROM pb_coc WHERE pid = ?').get(pid)) bad('Tài khoản còn ván ở bàn chung, đợi ván xong rồi xóa.');
      NR.nhoTenXoa(store, p.name, pid);
      const lichSu = w.played > 0 || w.log.length > 0 || Object.keys(w.live).length > 0 || w.day !== '' || w.spun !== '' || q('SELECT 1 FROM claims WHERE pid = ?').get(pid) || q('SELECT 1 FROM dev_so WHERE pid = ?').get(pid) || require('./naprut.js').coLichSu(q, pid) || q("SELECT 1 FROM audit WHERE detail LIKE ?").get(`%(#${pid})%`);
      q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?").run(pid); q('DELETE FROM dev_tk WHERE pid = ?').run(pid);
      if (!lichSu) { q('DELETE FROM players WHERE id = ?').run(pid); ghi('delete', `Xóa hẳn tài khoản #${pid}, chưa có lịch sử`); return { han: true }; }
      let ten = `da_xoa_${pid}`; while (q('SELECT 1 FROM players WHERE key = ?').get(ten)) ten = `da_xoa_${crypto.randomBytes(5).toString('hex')}`;
      q('UPDATE players SET name = ?, key = ?, salt = ?, hash = ?, locked = 1, ver = ver + 1 WHERE id = ?').run(ten, ten, crypto.randomBytes(16), crypto.randomBytes(32), pid);
      q('INSERT INTO dev_xoa VALUES(?)').run(pid);
      ghi('delete', 'Ẩn danh và khóa, giữ lịch sử', { pid });
      return { han: false };
    }),
    // Cung khoa cung noi dung: tra lai ket qua cu. Kiem khoa va ap lenh nam trong mot giao dich nen gui song song van chi ap mot lan
    chip: ({ viec, pid, loai, so, key }) => tx(() => {
      if (typeof viec !== 'string' || typeof loai !== 'string' || !Object.hasOwn(VIEC, viec) || !Object.hasOwn(LOAI, loai)) bad('Lệnh không hợp lệ.');
      if (!Number.isSafeInteger(so) || so < (viec === 'set' ? 0 : 1) || so > TOI_DA) bad(`Số lượng là số nguyên từ ${viec === 'set' ? 0 : 1} đến ${vi(TOI_DA)}.`);
      if (typeof key !== 'string' || !/^[\w-]{8,64}$/.test(key)) bad('Khóa gồm 8 đến 64 chữ cái không dấu, số, gạch ngang hoặc gạch dưới.');
      const nd = JSON.stringify([viec, pid, loai, so]), cu = q('SELECT * FROM dev_so WHERE key = ?').get(key);
      if (cu) { if (cu.nd !== nd) throw new Err(409, 'Khóa này đã dùng cho lệnh khác, không áp dụng.'); return { trung: true, truoc: cu.truoc, sau: cu.sau }; }
      const p = lay(pid), w = JSON.parse(p.w), k = LOAI[loai][0], truoc = w[k], sau = viec === 'set' ? so : viec === 'credit' ? truoc + so : truoc - so;
      if (sau < 0) bad(`Chỉ còn ${vi(truoc)} ${LOAI[loai][1]}, không trừ được ${vi(so)}.`);
      if (sau > MAX) bad('Số dư sau khi cộng quá lớn.');
      w[k] = sau; store.lyDo(p.id, loai, sau - truoc, 'dev'); luu(p, w);
      ghi(viec, nd, { key, pid, truoc, sau });
      return { trung: false, truoc, sau };
    }),
    dat: (tro, kb) => tx(() => {
      const k = kich(tro, kb); if (!k) bad('Không có trò hoặc kịch bản này. Xem: node dev.js next list');
      q('INSERT INTO dev_cho VALUES(?, ?, ?) ON CONFLICT(tro) DO UPDATE SET kb = excluded.kb, at = excluded.at').run(tro, kb, Date.now());
      ghi('next', `${tenTro(tro)}: ${k.ten}`);
      return { tro, kb, ten: k.ten, mota: k.mota };
    }),
    cho: () => q('SELECT tro, kb, at FROM dev_cho ORDER BY at').all().filter(x => kich(x.tro, x.kb)),
    huy: tro => tx(() => {
      if (tro !== undefined && (typeof tro !== 'string' || !Object.hasOwn(KICHBAN, tro))) bad('Không có trò này.');
      const n = Number((tro === undefined ? q('DELETE FROM dev_cho').run() : q('DELETE FROM dev_cho WHERE tro = ?').run(tro)).changes);
      if (n) ghi('clear', tro === undefined ? `Hủy ${n} ván đang chờ` : `Hủy ván chờ ${tenTro(tro)}`);
      return { n };
    }),
    // Sanh goi luc van moi bat dau: lay ra dung mot lan
    batDau: (tro, pid) => tx(() => {
      const x = typeof tro === 'string' && q('SELECT kb FROM dev_cho WHERE tro = ?').get(tro);
      if (!x) return {};
      q('DELETE FROM dev_cho WHERE tro = ?').run(tro);
      if (!kich(tro, x.kb)) return {};
      const id = ghi('van', `${tenTro(tro)}: ${KICHBAN[tro][x.kb].ten}`, { pid });
      nho.set(id, [tro, x.kb]); if (nho.size > 1000) nho.delete(nho.keys().next().value);
      return { kb: x.kb, id };
    }),
    ketThuc: (id, bet, back) => tx(() => {
      const v = Number.isSafeInteger(id) && q("SELECT * FROM dev_so WHERE id = ? AND viec = 'van'").get(id);
      if (!v || ![bet, back].every(n => Number.isSafeInteger(n) && n >= 0)) bad('Dữ liệu không hợp lệ.');
      const key = `van:${id}`; // khoa nguoi dung khong co dau hai cham nen khong dung nhau
      if (!q('SELECT 1 FROM dev_so WHERE key = ?').get(key)) {
        ghi('chot', `${v.nd}. Đặt ${vi(bet)}, trả ${vi(back)}`, { key, pid: v.pid });
        const [tro, kb] = nho.get(id) || []; nho.delete(id);
        if (tro && KICHBAN[tro][kb].noHu && bet > 0 && back >= 10 * bet) return { noHu: { ten: q('SELECT name FROM players WHERE id = ?').get(v.pid)?.name ?? 'Khách', tro, chip: back } };
      }
      return {};
    }),
    so: (n = 50) => q('SELECT s.*, p.name FROM dev_so s LEFT JOIN players p ON p.id = s.pid ORDER BY s.id DESC LIMIT ?').all(n).map(s => {
      const c = Object.hasOwn(VIEC, s.viec) ? JSON.parse(s.nd) : null;
      return { id: s.id, at: s.at, ai: s.pid === null ? '' : s.name ?? `#${s.pid}`, sapSan: s.viec === 'van' || s.viec === 'chot', key: c ? s.key : null,
        nd: c ? `${VIEC[s.viec]} ${vi(c[3])} ${LOAI[c[2]][1]} (${vi(s.truoc)} → ${vi(s.sau)})` : s.viec === 'next' ? `Sắp ván kế. ${s.nd}` : s.viec === 'van' ? `Ván sắp sẵn bắt đầu. ${s.nd}` : s.viec === 'chot' ? `Ván sắp sẵn xong. ${s.nd}` : s.nd };
    }),
  };
}

// ---- Phan gan vao server.js ----
const TEP = { '/dev': 'dev/index.html', '/dev/': 'dev/index.html', '/dev/dev.css': 'dev/dev.css', '/dev/trang.js': 'dev/trang.js', '/dev/sanh.js': 'dev/sanh.js',
  '/dev/cuaso-gialap.js': 'dev/cuaso-gialap.js', '/dev/toi-sanh.js': 'dev/toi-sanh.js', '/dev/khung.js': 'dev/khung.js', '/dev/khung.css': 'dev/khung.css',
  '/dev/tenban.js': 'dev/tenban.js', '/dev/biet-danh.js': 'dev/biet-danh.js', '/dev/banchung.js': 'dev/banchung.js', '/dev/banchung.css': 'dev/banchung.css',
  '/dev/phong-web.js': 'dev/phong-web.js', '/dev/phong-tienlen-web.js': 'dev/phong-tienlen-web.js', '/dev/phong-phom-web.js': 'dev/phong-phom-web.js',
  '/dev/phong-lieng-web.js': 'dev/phong-lieng-web.js', '/dev/phong-texas-web.js': 'dev/phong-texas-web.js', '/dev/phong.css': 'dev/phong.css',
  '/dev/banchung-tro.js': 'dev/banchung-tro.js', '/dev/banchung-hieuung.js': 'dev/banchung-hieuung.js', '/dev/nhac-gio.js': 'dev/nhac-gio.js', '/dev/kichban.js': 'dev/kichban.js',
  '/dev/choi.js': 'g/choi.js', '/dev/chuga.js': 'dev/chuga.js', '/dev/chuga.css': 'dev/chuga.css', '/dev/chuga/khung-hu.webp': 'dev/chuga/khung-hu.webp',
  '/dev/chuga/khung-jackpot.webp': 'dev/chuga/khung-jackpot.webp', '/dev/chuga/ban-ni.webp': 'dev/chuga/ban-ni.webp',
  '/dev/chuga/chia-bai.webp': 'assets/generated/chuga/chia-bai.webp', '/dev/chuga/bach-tuoc-lon.webp': 'assets/generated/chuga/linh/bach-tuoc-lon.webp',
  '/dev/chuga/coc-vang-lon.webp': 'assets/generated/chuga/linh/coc-vang-lon.webp', '/dev/chuga/bach-tuoc.webp': 'assets/generated/chuga/bach-tuoc.webp',
  '/dev/chuga/ca-nha-tang.webp': 'assets/generated/chuga/ca-nha-tang.webp', '/dev/chuga/chia-aodai.webp': 'assets/generated/chuga/chia-aodai.webp',
  '/dev/chuga/chia-do.webp': 'assets/generated/chuga/chia-do.webp', '/dev/chuga/chia-ao-do.webp': 'assets/generated/chuga/linh/co-gai-ao-do.webp',
  '/dev/chuga/chia-vay-do.webp': 'assets/generated/chuga/linh/co-gai-vay-do.webp', '/dev/chuga/linh-quy.webp': 'assets/generated/chuga/linh/huyen-quy.webp',
  '/dev/chuga/linh-ho.webp': 'assets/generated/chuga/linh/ngan-ho.webp', '/dev/chuga/linh-rong.webp': 'assets/generated/chuga/linh/hoang-long.webp',
  '/dev/chuga/linh-phuong.webp': 'assets/generated/chuga/linh/phuong-bay.webp', '/dev/chuga/linh-phuong-dung.webp': 'assets/generated/chuga/linh/phuong-dung.webp',
  '/dev/chuga/coc-vang.webp': 'assets/generated/chuga/coc-vang.webp', '/dev/chuga/logo-me-luoi.webp': 'assets/generated/chuga/logo-me-luoi.webp',
  '/dev/rongho.js': 'dev/rongho.js', '/dev/rongho.css': 'dev/rongho.css', '/dev/rongho-luat.js': 'dev/rongho-luat.js', '/dev/rongho/ho.webp': 'dev/rongho/ho.webp',
  '/dev/rongho/rong.webp': 'dev/rongho/rong.webp', '/dev/rongho/vs_trai.webp': 'dev/rongho/vs_trai.webp', '/dev/rongho/vs_phai.webp': 'dev/rongho/vs_phai.webp',
  '/dev/rongho/vs_ho.webp': 'dev/rongho/vs_ho.webp', '/dev/rongho/vs_rong.webp': 'dev/rongho/vs_rong.webp', '/dev/rongho/vs_chu.webp': 'dev/rongho/vs_chu.webp',
  '/dev/rongho/mo_ho.webp': 'dev/rongho/mo_ho.webp', '/dev/rongho/mo_rong.webp': 'dev/rongho/mo_rong.webp', '/dev/rongho/hoa_dai.webp': 'dev/rongho/hoa_dai.webp', '/dev/rongho/chia.webp': 'dev/rongho/chia.webp', '/dev/rongho/chia_mat.webp': 'dev/rongho/chia_mat.webp', '/dev/rongho/chia2.webp': 'dev/rongho/chia2.webp', '/dev/longhoni.js': 'dev/longhoni.js', '/dev/longhoni.css': 'dev/longhoni.css', '/dev/banbai.js': 'dev/banbai.js', '/dev/ban.js': 'dev/ban.js',
  '/dev/ban-quantri.js': 'dev/ban-quantri.js', '/dev/ban-quantri.css': 'dev/ban-quantri.css', '/dev/hieuung-ban.js': 'dev/hieuung-ban.js', '/toi': 'dev/toi.html',
  '/dev/toi.css': 'dev/toi.css', '/dev/toi.js': 'dev/toi.js', '/dev/toi-gioihan.js': 'dev/toi-gioihan.js', '/dev/congbang-tinh.js': 'congbang-tinh.js',
  '/congbang-tinh.js': 'congbang-tinh.js', '/dev/tinhlai-tho.js': 'dev/tinhlai-tho.js', '/dev/cansoi-quantri.js': 'dev/cansoi-quantri.js',
  '/dev/maycap-luat.js': 'dev/maycap-luat.js', '/dev/maycap-web.js': 'dev/maycap-web.js', '/dev/maycap-quantri.js': 'dev/maycap-quantri.js',
  '/dev/maynghi-quantri.js': 'dev/maynghi-quantri.js', '/dev/thangvan.js': 'dev/thangvan.js', '/dev/thangvan.css': 'dev/thangvan.css', '/dev/cuocao.js': 'dev/cuocao.js',
  '/dev/cuochay.js': 'dev/cuochay.js', '/dev/cuochay.css': 'dev/cuochay.css', '/dev/slotkhung.js': 'dev/slotkhung.js', '/dev/slotkhung.css': 'dev/slotkhung.css',
  ...Object.fromEntries(['s', 'd', 'q'].flatMap(l => [500, 600, 700, 800, 900, 5000].map(m => [`/dev/sungphong/${l}${m}.webp`, `assets/generated/sungphong/${l}${m}.webp`]))), '/dev/cho.css': 'dev/cho.css', '/dev/cho.js': 'dev/cho.js', '/dev/khungman.css': 'dev/khungman.css', '/dev/khungdoc.js': 'dev/khungdoc.js', '/dev/boss/o-bosslon.webp': 'assets/generated/boss/o-bosslon.webp', '/dev/sanhmoi.js': 'dev/sanhmoi.js', '/dev/sanhmoi.css': 'dev/sanhmoi.css', '/dev/xeban.css': 'dev/xeban.css',
  '/dev/banbau.js': 'dev/banbau.js', '/dev/banbau.css': 'dev/banbau.css', '/dev/nutluat.js': 'dev/nutluat.js', '/dev/nutluat.css': 'dev/nutluat.css', '/dev/thuc.js': 'dev/thuc.js', '/dev/thuc.css': 'dev/thuc.css' };
for (const f of ['bansang.js', 'bansang.css']) TEP[`/dev/${f}`] = `dev/${f}`; // ban moi cua cac tro bai, hinh o assets/generated/bansang
for (const f of fs.readdirSync(path.join(__dirname, 'assets/generated/bansang'))) TEP[`/dev/bansang/${f}`] = `assets/generated/bansang/${f}`;
// Phan chi co o DEV, moi tep co ham gan(). server.js chi biet dev.them, goi LIVE khong co tep nao trong so nay
const THEM = ['./gioithieu.js', './dautu.js', './baocao-dev.js', './phat-dev.js', './khuyenmai.js', './vanhanh.js', './khoiphuc.js', './datk.js', './minhbach.js', './marketing.js', './vanban-qt.js', './vungtuoi.js', './dev/caudao.js', './lehoi.js', './dev/mucban.js', './maychu-qt.js', './dev/kmtile.js', './dev/quansat.js', './dev/banmay.js', './dev/chatbn.js', './dev/mophong.js'];
for (const f of fs.readdirSync(path.join(__dirname, 'dev', 'chu'))) if (/\.(woff2|css|js|svg)$/.test(f)) TEP[`/dev/chu/${f}`] = `dev/chu/${f}`; // phong chu theo chu de (dev/chu), chi DEV
const XATHAN = require('./dev/xathan-may-chu.js'); Object.assign(TEP, XATHAN.TEP); // tro Xa Than (ban phuong hoang), chi DEV
const BOSSLON = require('./dev/bosslon-may-chu.js'); Object.assign(TEP, BOSSLON.TEP); // tro Boss Lon (hinh boss trong assets/generated/boss), chi DEV
function gan(captcha, canSoi, hanNghi, thoiPhong) { // canSoi: tu ngung nhan cuoc khi so chip lech
  XATHAN.dangKy(); BOSSLON.dangKy();
  let phong, dk, boss, chanDat = () => {}, nhaDat = () => {}, cbl, traDat = () => {}, nguonEp = () => {};
  const soNghi = taoSoNghi(); // do thoi gian cho cua may nghi
  return {
    chan: (...a) => chanDat(...a), // Casino Live dung truoc khi routes() chay
    mucBan: store => require('./dev/mucban.js').doc(store), // muc cuoc tung ban Live, chinh o trang quan tri
    // Ban chung (live.js): so ghe may va ket qua sap san cua quan tri
    banThu: store => { const cc = congCu(store); return { may: require('./dev/banmay.js').doc(store), ep: (tro, cua) => { const s = cc.batDau(tro, null); if (!s.kb) return null; xepLaiShoe(); return kbSo(tro, s.kb, { cua }); }, xong: (pid, so) => nguonEp(pid, 'epbai', 'chip', so) }; }, // xepLaiShoe: kich ban tim la trong giay cua choi.js, phai cung thu tu voi giay live.js vua xep lai
    phu: { longho: require('./dev/rongho-luat.js'), longhoni: require('./dev/rongho-luat.js').LONGHONI }, // cua phu Rong Ho, Long Ho Dai Chien, chi DEV
    vong: require('./dev/banchung-luat.js').VONG, // vong chung cua Tai Xiu, Bau Cua, Dua Thu, Lo To
    cbLive(store) { // cam ket bam cua Casino Live, server.js goi luc tao ban
      // Van Live bi ngat duoc hoan ngay sau day, truoc khi co gioi han: ghi phan hoan trong chinh giao dich hoan. Chua co bang (nang cap) thi thoi, taoGioiHan lay lai tu so van, da gom phan hoan
      traDat = (...a) => { if (coTra(store.q)) ghiTra(store.q, ...a); };
      return cbl = taoCongBangLive({ store, Err });
    },
    nha: (pid, so, tu) => nhaDat(pid, so, tu), traVe: (pid, so, luc) => traDat(pid, so, luc),
    hu: (cfg, id) => mucHu(id, cfg, cfg.tile?.[id]), // Casino Live no hu theo muc cua tro cung ma
    huHop: (id, tile, h) => !!mucHu(id, { tile: { [`hu:${id}`]: { ...h, bat: true } } }, tile), // muc rieng cua mot nguoi cong hu con trong khoang cho phep khong (live.js)
    mucLive: (store, cfg, pid, tro) => require('./dev/kmtile.js').mucNguoi(store, cfg, pid, tro), // Casino Live: muc rieng cua cuoc (live.js)
    kmCho: (store, pid) => require('./dev/kmtile.js').kmCho(store, pid), // khuyen mai nap giam ti le tra: server.js gui kem cho nguoi dang nhan
    them: [...THEM.map(m => require(m)), { gan: a => require('./dev/phongcuoc.js').gan({ ...a, phongDs: () => phong?.phong }) }, { gan: () => ({ routes: {}, file: () => null, html: (f, s) => s, dong() {}, chanXoa: pid => phong.chanXoa(pid) }) }], mayNghi: { phu: path.join(__dirname, 'dev/maycap-phu.js'), ghi: soNghi.ghi, ...(hanNghi && { han: hanNghi }) }, // may chia cap trong luong phu
    kiemDangKy: c => dk.kiem(c), maCaptcha: id => dk._ma(id), dong: () => { dk?.dong(); phong?.dong(); boss?.dong(); }, phong: () => phong, boss: () => boss,
    choThan: 120000, // tep quang cao lon (lehoi.js) can lau hon 15 giay; DEV chi nghe tren may nay
    hosts: LOOP, khoaVi: { cai: viMay.CAI, ve: viMay.VE }, // sanh chi gui len cac muc nay
    bu: (cu, moi) => [cu, moi].map(w => Number.isSafeInteger(w.devBu) ? w.devBu : 0).reduce((a, b) => b - a), // chip do cong cu Dev cong o sanh.js
    banThem: require('./naprut.js').BAN, csp: "; manifest-src 'self'; frame-src 'self'", // ban VIP cung luat ban chung; app ngan hang gia lap cai duoc
    nhungMinh: true, // dev/khungdoc.js: trang tu nhung chinh no trong khung doc (chi cung nguon)
    troThem: [{ id: 'texas', name: "Texas Hold'em" }, XATHAN.TRO, BOSSLON.TRO, { id: 'longhoni', name: 'Long Hổ Đại Chiến' }], // tro chi co o phong choi chung cua DEV va Xa Than: quan tri van dong, mo duoc (server.js admin/game)
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : /^\/assets\/generated\/hieuung\/[a-z]+\/[a-z0-9_]+\.webp$/.test(p) ? p.slice(1) : null, // hinh hieu ung dung chung (dev/hieuung-ban.js)
    html: (f, data) => f === 'index.html' ? data.replace('<head>', '<head><link rel="stylesheet" href="/dev/cho.css"><script src="/dev/cho.js"></script><script src="/dev/khungdoc.js"></script>').replace('</body>', '<script src="/dev/kichban.js"></script><script src="/dev/sanh.js"></script><script src="/dev/hieuung-ban.js"></script><link rel="stylesheet" href="/dev/rongho.css"><script src="/dev/rongho-luat.js"></script><script src="/dev/rongho.js"></script><script src="/dev/choi.js"></script><script src="/dev/banbai.js"></script><script src="/dev/ban.js"></script><script src="/dev/maycap-luat.js"></script><script src="/dev/maycap-web.js"></script><script src="/dev/toi-sanh.js"></script><script src="/dev/nhac-gio.js"></script><script src="/dev/cuaso-gialap.js"></script><link rel="stylesheet" href="/dev/khung.css"><script src="/dev/khung.js"></script><link rel="stylesheet" href="/dev/banchung.css"><script src="/dev/banchung-hieuung.js"></script><script src="/dev/banchung-tro.js"></script><script src="/dev/cuocao.js"></script><link rel="stylesheet" href="/dev/longhoni.css"><script src="/dev/longhoni.js"></script><script src="/dev/banchung.js"></script><link rel="stylesheet" href="/dev/phong.css"><script src="/dev/biet-danh.js"></script><script src="/dev/phong-web.js"></script><script src="/dev/phong-tienlen-web.js"></script><script src="/dev/phong-phom-web.js"></script><script src="/dev/phong-lieng-web.js"></script><script src="/dev/phong-texas-web.js"></script><script src="/dev/tenban.js"></script><link rel="stylesheet" href="/dev/thangvan.css"><script src="/dev/thangvan.js"></script><link rel="stylesheet" href="/dev/cuochay.css"><script src="/dev/cuochay.js"></script><link rel="stylesheet" href="/dev/slotkhung.css"><script src="/dev/slotkhung.js"></script><link rel="stylesheet" href="/dev/xeban.css"><link rel="stylesheet" href="/dev/khungman.css"><link rel="stylesheet" href="/dev/chuga.css"><script src="/dev/chuga.js"></script><link rel="stylesheet" href="/dev/banbau.css"><script src="/dev/banbau.js"></script><link rel="stylesheet" href="/dev/sanhmoi.css"><script src="/dev/sanhmoi.js"></script><link rel="stylesheet" href="/dev/xathan.css"><script src="/dev/xathan-anh.js"></script><script src="/dev/xathan.js"></script><link rel="stylesheet" href="/dev/bosslon.css"><!--boss--><link rel="stylesheet" href="/dev/nutluat.css"><script src="/dev/nutluat.js"></script><link rel="stylesheet" href="/dev/thuc.css"><script src="/dev/thuc.js"></script><link rel="stylesheet" href="/dev/chu/chu.css"><script src="/dev/chu/chu.js"></script><link rel="stylesheet" href="/dev/bansang.css"><script src="/dev/bansang.js"></script></body>').replace('<!--boss-->', BOSSLON.SCRIPT)

      : f === 'admin.html' ? data.replace('</head>', '<link rel="stylesheet" href="/dev/ban-quantri.css"></head>').replace('</body>', '<script src="/dev/banbai.js"></script><script src="/dev/ban-quantri.js"></script><script src="/dev/maycap-quantri.js"></script><script src="/dev/maynghi-quantri.js"></script><script src="/dev/cansoi-quantri.js"></script></body>') : data,
    routes({ store, pub, player, playerOf, mine, putW, countPlays, publicCfg, startSession, phatNoHu, lim, chot, skTien, nguon, admin, getPlayer, ghiNghi, day, phat, bao, casino, nghi, baoTri }) {
      nguonEp = nguon;
      dk = taoDangKy({ store, lim, Err, pub, player, captcha });
      const gh = taoGioiHan({ store, Err, player, day }), cs = canSoi ? taoCanSoi({ store, Err, admin, bao, casino }) : null;
      chanDat = (...a) => { cs?.chan(); store.kmChan?.(a[0], a[2] ?? a[1]); gh.chan(...a); }; // lech so thi ngung truoc, roi moi toi gioi han cua nguoi choi
      nhaDat = gh.nha; traDat = gh.traVe;
      const cc = congCu(store), trong = congCu({ ...store, tx: fn => fn() }); // trong: goi khi da o trong giao dich cua van
      // Van may chu dang giu, du ca bai up; van da xong thi bai nam trong vi. ep: van vua xong co bi ep khong
      const vanDo = (pid, tro) => {
        const p = store.q('SELECT w, created FROM players WHERE id = ?').get(pid), h = p && store.q('SELECT g FROM choi_do WHERE pid = ? AND tro = ? AND tao = ?').get(pid, tro, p.created), g = h && JSON.parse(h.g);
        if (g && !('nho' in g)) return g;
        const v = p && JSON.parse(p.w).live[tro]; return v?.may ? v : null;
      };
      const ban = taoBan({ audit: store.audit, Err, pub, playerOf, vanDo });
      const mayNghiQt = taoMayNghiQt({ store, Err, admin, bao, nghi, so: soNghi }), mayCap = taoMayCap({ store, pub, Err, audit: store.audit, mau: mayNghiQt.mau });
      const cb = taoCongBang({ store, Err });
      boss = BOSSLON.taoPhongBoss({ Err, player, playerOf, publicCfg }); // phong san Boss Lon: boss va mau chung, SSE
      // Cap may va tham so hoc (dev/maycap.js) gui kem moi viec. Phom chi nghi lau tu cap 4 (choi thu)
      const capPhom = () => JSON.parse(store.q("SELECT ghe FROM dev_maycap WHERE tro = 'phom'").get()?.ghe ?? '[]');
      const nghiDev = nghi && { ...nghi, cap: () => ({ ghe: store.q('SELECT tro, ghe FROM dev_maycap').all(), hoc: store.q('SELECT tro, cap, th FROM dev_mayhoc WHERE th IS NOT NULL').all() }),
        can: (tro, g) => nghi.can(tro, g) || (tro === 'phom' && !g?.cap && (g?.capMay ?? capPhom()).some(c => c >= 4)) };
      const choi = taoChoi({ bossPhong: boss, baoTri, nghi: nghiDev, cb, ghiNghi, cfgCa: (store, cfg, pid, tro) => require('./dev/kmtile.js').cfgCa(store, cfg, pid, tro), mucNguoi: (store, cfg, pid, tro) => require('./dev/kmtile.js').mucNguoi(store, cfg, pid, tro), // ti le rieng va khuyen mai giam ti le tra (dev/kmtile.js)
        chan: (...a) => chanDat(...a), traVe: (...a) => traDat(...a), store, skTien, Err, player, mine, putW, countPlays, publicCfg, chot, lim,
        onHu: (ten, tro, chip) => setImmediate(phatNoHu, { ten, tro, chip }),
        cuDev: { // cong cu ep bai, chi co o DEV
          tay: ban, epSo: (pid, so) => nguon(pid, 'epbai', 'chip', so),
          sap: (tro, pid, cuoc, truoc) => { const e = ban.chia(pid, tro, truoc); if (e) return e; const s = trong.batDau(tro, pid); return s.kb ? { ...s, ...kbSo(tro, s.kb, cuoc) } : null; },
          xong: (s, dat, tra) => { if (s.id === null) return; const { noHu } = trong.ketThuc(s.id, dat, tra); if (noHu) setImmediate(phatNoHu, noHu); } } }); // phat sau khi giao dich xong
      // Nut cong chip thu va tu nap cua sanh Dev. bu: con duoi 1 trieu thi bu len 5 trieu
      const nap = player(1024, c => {
        const cu = mine(c), w = structuredClone(cu), so = c.body.kieu === 'cong' ? 1e6 : c.body.kieu === 'bu' ? Math.max(0, w.chip < 1e6 ? 5e6 - w.chip : 0) : bad('Lệnh không hợp lệ.');
        if (!so) return { ver: c.player.ver, chip: 0 };
        if (!Number.isSafeInteger(w.chip + so)) bad('Số dư sau khi cộng quá lớn.');
        w.chip += so; w.devCong = (w.devCong || 0) + so; w.devBu = (w.devBu || 0) + so; chot(c.player, cu, w);
        return { ver: putW(c.player, w), chip: so };
      });
      // Phong choi chung theo luot (dev/phong.js): chip, gioi han, so sach nhu tro choi don o may chu
      phong = require('./dev/phong.js').taoPhong({ store, Err, player, putW, publicCfg, chot, skTien, countPlays, lim, baoTri, thoi: thoiPhong, ...(thoiPhong?.nay && { nay: thoiPhong.nay }), ...(thoiPhong?.rnd && { rnd: thoiPhong.rnd }),
        noi: [require('./dev/phong-tienlen.js'), require('./dev/phong-demla.js'), require('./dev/phong-samloc.js'), require('./dev/phong-phom.js'), require('./dev/phong-lieng.js'), require('./dev/phong-texas.js')], // van tu hai nguoi that: chi an chip cua nhau (dev/phong-chung.js), do o test/phong-thongdong-do.js, test/phong-phom-do.js
        mucDs: (cfg, tro) => { if (tro === 'texas') return require('./dev/phong-texas.js').mucDs; const c = cfg.sanh?.[tro]; return c && !hopLuat('kiemSanh')(tro, c) ? Object.values(c).flat() : hopLuat('SANH')[tro].flatMap(s => s.muc); },
        tileCua: (cfg, pid, tro) => require('./dev/kmtile.js').mucNguoi(store, cfg, pid, tro) ?? cfg.tile?.[tro],
        chan: (...a) => chanDat(...a), nha: (...a) => nhaDat(...a), traVe: (...a) => traDat(...a), khongTinhKm: (pid, lam) => require('./dkcuoc.js').khongTinh(store.q, pid, lam),
        huCua: (cfg, tro, tile) => tro === 'texas' ? null : mucHu(tro, cfg, tile), rutHu, onHu: (ten, tro, chip) => setImmediate(phatNoHu, { ten, tro, chip }) }); // no hu: cung muc, cung dieu kien voi ban mot nguoi (tro trong CAM_HU thi mucHu tra null)
      return {
        ...phong.routes, ...viMay.gan({ store, Err, player, admin, getPlayer, mine, putW, chot, ghiNghi, day, phat }).routes, 'POST /api/dev/nap': nap,
        ...boss.routes, ...choi.routes, ...taoBienLai({ store, Err, player, lim, cbLive: cbl, banThem: require('./naprut.js').BAN }).routes, ...gh.routes, ...cs?.routes, ...dk.routes, ...ban.routes, ...mayCap.routes, ...mayNghiQt.routes,
        'GET /api/live/ngoai': pub(0, () => ({ ten: casino.cong?.ten ?? null, ban: casino.cong?.dsBan() ?? [] })), // muc Casino Live ban DEV: chi con cong ngoai
        'GET /api/dev/trang': pub(0, c => ({ moiTruong: 'DEV', nghi: docNghi(store), gian: Object.fromEntries(require('./dev/angian.js').NHOM.slice(1).map(id => [id, tenTro(id)])), toi: playerOf(c)?.id ?? null, ds: cc.list(), cho: cc.cho(), so: cc.so(), kichban: KICHBAN, tro: Object.fromEntries(Object.keys(KICHBAN).map(id => [id, tenTro(id)])) })),
        'GET /api/dev/cho': pub(0, c => { const p = playerOf(c); return { cho: Object.fromEntries(cc.cho().map(x => [x.tro, x.kb])), ver: p ? `${p.id}:${p.ver}` : '' }; }),
        'POST /api/dev/seed': pub(1024, c => cc.seed(c.body.n)),
        'POST /api/dev/rename': pub(1024, c => cc.rename(c.body.pid, c.body.ten)),
        'POST /api/dev/delete': pub(1024, c => cc.xoa(c.body.pid)),
        'POST /api/dev/chip': pub(1024, c => cc.chip(c.body)),
        'POST /api/dev/next': pub(1024, c => cc.dat(c.body.tro, c.body.kb)),
        'POST /api/dev/clear': pub(1024, c => cc.huy(c.body.tro)),
        'POST /api/dev/lay': pub(1024, c => cc.batDau(c.body.tro, playerOf(c)?.id ?? null)),
        'POST /api/dev/chot': pub(1024, c => { const { noHu } = cc.ketThuc(c.body.id, c.body.bet, c.body.back); if (noHu) phatNoHu(noHu); return {}; }),
        // Chay tren may chu tam voi thu muc tam, khong dung toi tai khoan thu dang co
        'POST /api/dev/angian': pub(1024, c => { const { thu, NHOM } = require('./dev/angian.js'); if (!NHOM.includes(c.body.tro)) bad('Không có trò này.'); return thu(c.body.tro, { van: 60 }); }),
        'POST /api/dev/login': pub(1024, c => store.tx(() => {
          const p = cc.lay(c.body.pid);
          if (p.locked) throw new Err(403, 'Tài khoản này đang bị khóa.');
          startSession(c, 'p', p.id);
          return { ten: p.name };
        })),
      };
    },
  };
}
const thuMuc = () => process.env.DEV_DATA ? path.resolve(process.env.DEV_DATA) : path.join(__dirname, 'data', 'dev');
// captcha, canSoi: mo sanh bang dong lenh thi bat; goi tu test thi tat, tru khi yeu cau (test ghi thang chip vao vi de dung canh)
function taoDev({ dir = thuMuc(), captcha = false, canSoi = false, hanNghi = 0, phong: thoiPhong, ...o } = {}) { hangRao(); const dev = gan(captcha, canSoi, hanNghi, thoiPhong); // hanNghi: test doi may nghi lau hon khi may ban
  return Object.assign(create({ ...o, dir, https: false, hosts: [], dev }), { maCaptcha: dev.maCaptcha, phong: dev.phong(), boss: dev.boss() }); }

// Sao luu tu dong cua ban DEV: chi main() bat, taoDev() cua test thi khong. Ten bien rieng de cau hinh SAO_LUU_GIO cua ban that khong lan sang
function lichDev(env = process.env) {
  const so = (k, macDinh, min) => { const v = env[k]?.trim() || String(macDinh), n = Number(v); if (!/^\d+$/.test(v) || n < min || n > 8760) bad(`${k} phải là số nguyên từ ${min} đến 8760.`); return n; };
  return { gio: so('DEV_SAO_LUU_GIO', 24, 0), giu: so('DEV_SAO_LUU_GIU', 5, 1) };
}

// ---- Dong lenh ----
const GIUP = `Công cụ Dev của OmegaVI, chỉ chạy trên máy này. Dữ liệu riêng ở data/dev/.

node dev.js                                  Mở sảnh và trang Dev (http://localhost:8130/dev, đổi cổng bằng biến PORT)
                                             Tự sao lưu vào data/dev/sao-luu mỗi 24 giờ, giữ 5 bản. Đổi bằng biến
                                             DEV_SAO_LUU_GIO (0 là tắt) và DEV_SAO_LUU_GIU
node dev.js --dienthoai [địa chỉ]           Như trên, mở thêm cho điện thoại cùng wifi: chỉ tài khoản thử, có mã đổi mỗi lần chạy.
                                             Địa chỉ: chọn một mạng khi máy có nhiều mạng, ví dụ 192.168.1.5
node dev.js tao-admin <tên>                 Tạo hoặc đặt lại mật khẩu quản trị của bản Dev (mật khẩu được hỏi sau)

Tài khoản thử
  accounts seed <n>                          Tạo tài khoản thu_001 đến thu_n (tối đa 500), mỗi tài khoản 100.000 chip.
                                             Chạy lại không tạo hay cấp trùng
  accounts list                              Xem tên, mã số, chip, điểm, số ván
  accounts rename <tên> <tên mới>            Đổi tên
  accounts delete <tên>                      Chưa có lịch sử thì xóa hẳn; có rồi thì ẩn danh, khóa và giữ lịch sử

Chip và điểm
  accounts credit <tên> <chip|diem> <số>     Cộng, từ 1 đến 10^15
  accounts burn <tên> <chip|diem> <số>       Trừ; không đủ thì từ chối cả lệnh
  accounts set <tên> <chip|diem> <số>        Đặt đúng số
  Mỗi lệnh in ra một khóa. Không chắc lệnh đã chạy thì chạy lại kèm --key <khóa>: không áp dụng hai lần

Sắp ván kế
  next <trò> <kịch bản>                      Ván mới kế tiếp của trò đó ra kết quả định sẵn, rồi ngẫu nhiên lại
  next list [trò]                            Xem các trò và kịch bản
  next status                                Xem ván đang chờ
  next clear [trò]                           Hủy ván đang chờ

Thử ăn gian (trên máy chủ tạm, không đụng dữ liệu nào)
  angian [trò|maychu] [--van <số>]           Thử mọi cách ăn gian, báo CHẶN hay LỌT, rồi đối chiếu chip qua nhiều ván
                                             ngẫu nhiên (mặc định 200). Bỏ trống thì thử hết
  nghivan                                    Xem danh sách nghi vấn trong dữ liệu Dev

Sổ cái
  doichieu                                   So tổng sổ cái với ví của mọi tài khoản, báo chỗ lệch và chip không rõ nguồn`;

function lenh(args, cc, in_) {
  const [nhom, viec, ...a] = args, can = (n, cach) => { if (a.length !== n) bad(`Dùng: node dev.js ${cach}`); };
  if (nhom === 'accounts') {
    if (viec === 'seed') {
      can(1, 'accounts seed <n>'); const r = cc.seed(/^\d{1,3}$/.test(a[0]) ? +a[0] : NaN);
      return in_(`Tạo mới ${r.tao}, đã có ${r.co}.${r.trung.length ? ` Bỏ qua vì tên đã có người dùng: ${r.trung.join(', ')}.` : ''}`);
    }
    if (viec === 'list') {
      can(0, 'accounts list'); const l = cc.list();
      if (!l.length) return in_('Chưa có tài khoản. Tạo bằng: node dev.js accounts seed 5');
      for (const [t, m, c, d, v, g] of [['Tên', 'Mã', 'Chip', 'Điểm', 'Ván', ''], ...l.map(p => [p.ten, `#${p.id}`, vi(p.chip), vi(p.diem), vi(p.van), p.xoa ? 'đã xóa' : p.khoa ? 'bị khóa' : ''])]) in_(`${t.padEnd(21)}${m.padEnd(7)}${c.padStart(22)}${d.padStart(22)}${v.padStart(8)}  ${g}`.trimEnd());
      return;
    }
    if (viec === 'rename') { can(2, 'accounts rename <tên> <tên mới>'); return in_(`Đã đổi tên thành ${cc.rename(cc.tim(a[0]), a[1]).ten}.`); }
    if (viec === 'delete') { can(1, 'accounts delete <tên>'); return in_(cc.xoa(cc.tim(a[0])).han ? 'Đã xóa hẳn.' : 'Tài khoản có lịch sử: đã ẩn danh và khóa, lịch sử được giữ.'); }
    if (Object.hasOwn(VIEC, viec ?? '')) {
      const cach = `accounts ${viec} <tên> <chip|diem> <số> [--key <khóa>]`, i = a.indexOf('--key'); let key = crypto.randomUUID();
      if (i >= 0) { key = a[i + 1]; if (!key) bad(`Dùng: node dev.js ${cach}`); a.splice(i, 2); }
      can(3, cach);
      const pid = cc.tim(a[0]), loai = a[1].toLowerCase().replace('điểm', 'diem');
      if (!Object.hasOwn(LOAI, loai)) bad('Loại là chip hoặc diem.');
      if (!/^\d{1,16}$/.test(a[2])) bad('Số lượng chỉ gồm chữ số, không có dấu chấm hay dấu phẩy.');
      in_(`Khóa: ${key}`); // in truoc khi ap dung
      const r = cc.chip({ viec, pid, loai, so: +a[2], key });
      return in_(r.trung ? `Khóa này đã áp dụng từ trước (${vi(r.truoc)} → ${vi(r.sau)}), không áp dụng lại.` : `${VIEC[viec]} xong: ${vi(r.truoc)} → ${vi(r.sau)} ${LOAI[loai][1]}.`);
    }
  }
  if (nhom === 'next') {
    if (viec === 'list') {
      if (a.length > 1 || (a[0] && !Object.hasOwn(KICHBAN, a[0]))) bad('Dùng: node dev.js next list [trò]');
      for (const [id, l] of Object.entries(KICHBAN)) if (!a[0] || a[0] === id) { in_(`${id} (${tenTro(id)})`); for (const [k, x] of Object.entries(l)) in_(`  ${k.padEnd(10)} ${x.ten}: ${x.mota}`); }
      return;
    }
    if (viec === 'status') { can(0, 'next status'); const l = cc.cho(); return in_(l.length ? l.map(x => `${tenTro(x.tro)}: ${KICHBAN[x.tro][x.kb].ten}`).join('\n') : 'Không có ván nào đang chờ.'); }
    if (viec === 'clear') { if (a.length > 1) can(1, 'next clear [trò]'); const { n } = cc.huy(a[0]); return in_(n ? `Đã hủy ${n} ván đang chờ.` : 'Không có ván nào đang chờ.'); }
    if (viec) { can(1, 'next <trò> <kịch bản>'); const r = cc.dat(viec, a[0]); return in_(`Ván mới kế tiếp của ${tenTro(r.tro)}: ${r.ten}. ${r.mota}.`); }
  }
  if (nhom === 'doichieu') {
    if (viec) bad('Dùng: node dev.js doichieu');
    const r = cc.doiChieu(); in_(`${vi(r.nguoi)} tài khoản, ${vi(r.dong)} dòng sổ cái: ${r.lech.length || r.dut.length ? 'KHÔNG KHỚP' : 'tổng sổ khớp ví'}.`);
    r.lech.forEach(x => in_(`  Lệch: ${x.ten} (#${x.id}) ví ${vi(x.vi)}, sổ ${vi(x.so)} ${x.dv}`)); r.dut.forEach(x => in_(`  Đứt sổ: dòng ${x.id}, tài khoản #${x.pid}${x.le === undefined ? '' : `, không phải số nguyên: ${x.le}`}`)); r.khongRo.forEach(x => in_(`  Không rõ nguồn: #${x.id} ${x.n} lần, tổng ${vi(x.so)} ${x.dv}`));
    return;
  }
  if (nhom === 'nghivan') { if (viec) bad('Dùng: node dev.js nghivan'); const l = cc.nghi(); return in_(l.map(v => `${new Date(v.cuoi).toLocaleString('vi-VN')}  ${v.ten}  x${v.n}  ${v.nd}`).join('\n') || 'Chưa có dấu hiệu nào.'); }
  bad('Không có lệnh này. Xem: node dev.js --help');
}
async function main(args) {
  if (['--help', '-h', 'help'].includes(args[0])) return console.log(GIUP);
  hangRao();
  if (args[0] === 'angian') return require('./dev/angian.js').lenh(args.slice(1), t => console.log(t));
  if (args[0] === 'tao-admin') {
    if (args.length !== 2) bad('Dùng: node dev.js tao-admin <tên>. Mật khẩu sẽ được hỏi sau, đừng ghi vào dòng lệnh.');
    cleanName(args[1]);
    const pass = await hoiMatKhau(), s = openDb(thuMuc(), true);
    try { console.log(await setAdmin(s, args[1], pass) ? 'Đã tạo tài khoản quản trị Dev.' : 'Đã đặt lại mật khẩu và đăng xuất các phiên cũ.'); } finally { s.db.close(); }
    return;
  }
  // Dien thoai cung wifi (dev/dienthoai.js): cua rieng, bat tay tung lan chay. May chu duoi day van chi nghe may nay
  let mang = null, cuaDt = null;
  if (args[0] === '--dienthoai') {
    if (args.length > 2) bad('Dùng: node dev.js --dienthoai [địa chỉ của máy này]');
    mang = require('./dev/dienthoai.js').mangNha();
    if (args[1]) { mang = mang.filter(m => m.ip === args[1]); if (!mang.length) bad(`${args[1]} không phải địa chỉ mạng nội bộ của máy này.`); }
    if (!mang.length) bad('Không thấy mạng nội bộ nào. Nối wifi hoặc dây mạng rồi chạy lại.');
  }
  if (args.length && !mang) {
    const s = openDb(thuMuc(), true);
    try { lenh(args, congCu(s), t => console.log(t)); } finally { s.db.close(); }
    return;
  }
  const { gio, giu } = lichDev(), dir = thuMuc(), app = taoDev({ dir, captcha: true, canSoi: true, saoLuuGio: gio }), host = process.env.HOST || app.mayChu.mo.host, port = Number(process.env.PORT || app.mayChu.mo.cong); // may-chu.json trong thu muc du lieu; host o day chi nhan may nay
  const hu = require('./dev/nohu-macdinh.js').batHuMacDinh(app);
  if (hu.length) console.log(`Bật sẵn nổ hũ cho ${hu.length} trò. Chỉnh hoặc tắt ở trang quản trị, mục Nổ hũ.`);
  let dungLich = () => {};
  app.server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Cổng ${port} đang có chương trình khác dùng. Đổi cổng bằng biến PORT.` : e.message); process.exit(1); });
  app.server.listen(port, host, () => {
    console.log(`[DEV] Bản DEV, chỉ trên máy này, dữ liệu thử: ${path.join(dir, 'omegavi.db')}\nTrang Dev: http://localhost:${port}/dev   Sảnh: http://localhost:${port}`);
    if (new Date().getTimezoneOffset() !== -420) console.warn('CẢNH BÁO: máy không chạy theo giờ Việt Nam, ngày mới (điểm danh, sự kiện lễ) sẽ sai giờ. Đặt biến TZ=Asia/Ho_Chi_Minh rồi chạy lại.');
    console.log(gio ? `Sao lưu tự động mỗi ${gio} giờ, giữ ${giu} bản trong ${path.join(dir, 'sao-luu')}. Tắt bằng biến DEV_SAO_LUU_GIO=0.` : 'Sao lưu tự động đang tắt (DEV_SAO_LUU_GIO=0).');
    dungLich = SL.lenLich({ store: app, openDb, dir, gio, giu, bao: app.pt.bao, lam: x => require('./lehoi-tep.js').kemTep(SL.saoLuuPhu({ ...x, laDev: true }), x.dir) }); // kem tep quang cao trong le-tep/
    if (mang) require('./dev/dienthoai.js').moCua({ app, mang }).then(c => { cuaDt = c; }, e => console.error(e));
  });
  for (const s of ['SIGINT', 'SIGTERM']) process.once(s, () => { dungLich(); Promise.resolve(cuaDt?.dong()).then(() => app.close()).then(() => process.exit(0)); });
}
module.exports = { taoDev, congCu, hangRao, lichDev, KICHBAN };
if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e instanceof Err ? e.message : e); process.exit(1); });
