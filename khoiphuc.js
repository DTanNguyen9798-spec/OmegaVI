// Lay lai mat khau, khong can email hay SMS. Chi ban DEV (dev.js nap qua THEM). Hai duong:
//   1. Ma khoi phuc: cap luc dang ky (hoac cap lai khi con nho mat khau), dung mot lan.
//   2. Yeu cau ho tro: nguoi gui giu ma phieu, chi Chu duyet (vai tro khac khong co quyen, xem QUYEN o phongthu.js), cho 24 gio moi dung duoc.
// Moi duong cong khai tra loi GIONG NHAU du ten co ton tai hay khong.
const crypto = require('node:crypto');
const PT = require('./phongthu.js'), { coSoThe } = require('./vanhanh.js');
const GIO = 36e5, NGAY = 864e5, HAN_CHO = 7 * NGAY, HAN_DUNG = 3 * NGAY, SDT_CU = 7 * NGAY, TOI_DA_CHO = 500;
const SAI_MA = 'Không đặt lại được. Kiểm tra tên và mã khôi phục.';
const DANG_KHOA = 'Tài khoản đang tạm khóa vì có người báo bị chiếm. Vào trang Quên mật khẩu: dùng mã phiếu để đặt mật khẩu mới. Nếu bạn không báo việc này, gửi yêu cầu hỗ trợ ở đó ngay.';
const SAI_PHIEU = 'Chưa dùng được: yêu cầu chưa được duyệt, còn trong thời gian chờ, đã hết hạn, hoặc thông tin không đúng.';
const TEP = Object.fromEntries(['khoiphuc.html', 'khoiphuc-web.js', 'khoiphuc-sanh.js', 'qt-khoiphuc.html', 'qt-khoiphuc.js'].map(f => ['/' + f, f]));

const maMoi = () => PT.b32(crypto.randomBytes(13)).slice(0, 20); // 100 bit: khong do duoc
const chiaNhom = m => m.match(/.{5}/g).join('-');
const gon = v => typeof v === 'string' && v.length <= 64 ? v.toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const bang = (a, b) => crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

function gan({ store, Err, pub, player, admin, getPlayer, reason, lim, playerOf, checkPass, cleanPass, hashPass, xepBam, LIM }) {
  const { db, q, tx, audit, khoa } = store, loi = (m, st = 400) => { throw new Err(st, m); };
  const cho = LIM.kpCho ?? NGAY;
  db.exec(`CREATE TABLE IF NOT EXISTS kp_ma(pid INTEGER PRIMARY KEY, bam TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS kp_yc(id INTEGER PRIMARY KEY AUTOINCREMENT, pid INTEGER, bam TEXT NOT NULL, nd TEXT NOT NULL, sdt INTEGER, tt TEXT NOT NULL, luc INTEGER NOT NULL, duyet INTEGER, tu INTEGER, chiem INTEGER NOT NULL DEFAULT 0, ai TEXT NOT NULL DEFAULT '');
    CREATE TABLE IF NOT EXISTS kp_khoa(pid INTEGER PRIMARY KEY, at INTEGER NOT NULL, ai TEXT NOT NULL)`);
  // Co dong trong kp_khoa: tai khoan bi chiem, mat khau cu va ma khoi phuc khong dung duoc cho toi khi dat mat khau moi bang phieu, hoac Chu mo lai.
  // Khong tu mo khi phieu het han (ke chiem chi can doi). phongthu.js cung xem bang nay khi doi mat khau, xoa tai khoan
  const biKhoa = pid => !!q('SELECT 1 FROM kp_khoa WHERE pid = ?').get(pid);

  // Ma gan voi mat khau luc cap: doi mat khau thi ma cu (ke ca ma ke chiem da lay) het hieu luc
  const bamMa = (p, ma) => crypto.createHmac('sha256', khoa).update(`${p.id}|${ma}|${Buffer.from(p.hash).toString('hex')}`).digest('hex');
  function capMa(pid) {
    const ma = maMoi(), p = q('SELECT id, hash FROM players WHERE id = ?').get(pid);
    q('INSERT INTO kp_ma VALUES(?, ?, ?) ON CONFLICT(pid) DO UPDATE SET bam = excluded.bam, at = excluded.at').run(pid, bamMa(p, ma), Date.now());
    return chiaNhom(ma);
  }
  const tenKhoa = v => typeof v === 'string' && v.length <= 60 ? v.normalize('NFKC').trim().toLowerCase() : loi('Nhập tên tài khoản.');
  const theoTen = key => q("SELECT id, name, hash, locked, seen FROM players WHERE key = ? AND locked = 0 AND loai = 'nguoi'").get(key);
  const huyYc = pid => q("UPDATE kp_yc SET tt = 'huy' WHERE pid = ? AND tt IN ('cho', 'duyet')").run(pid);
  // Con dung tai khoan sau luc do khong: luu vi, dang nhap, mo phien moi, hay dat cuoc Casino Live (vi rieng nen khong doi seen; so van la gio mo van)
  const conDung = (p, tu) => p.seen > tu || !!q("SELECT 1 FROM sessions WHERE kind = 'p' AND uid = ? AND seen > ?").get(p.id, tu) || !!q('SELECT 1 FROM lv_cuoc WHERE pid = ? AND van > ?').get(p.id, tu);
  function don() {
    const nay = Date.now();
    q("DELETE FROM kp_yc WHERE (tt = 'cho' AND luc < ?) OR (tt <> 'cho' AND COALESCE(tu, duyet, luc) < ?)").run(nay - HAN_CHO, nay - 30 * NGAY);
    // Dong cua ten khong co: Chu khong thay nen khong don duoc, chi giu mot so moi nhat
    q('DELETE FROM kp_yc WHERE pid IS NULL AND id NOT IN (SELECT id FROM kp_yc WHERE pid IS NULL ORDER BY id DESC LIMIT ?)').run(TOI_DA_CHO);
  }
  // Dem truoc khi bam, theo ten go vao (co that hay khong deu nhu nhau). Tra ve ham hoan lai khi thanh cong.
  // Khong dem gop moi mang theo ten: ma 100 bit khong do duoc, con tran chung thi ke pha doi vai mang la chan duoc chu that lay lai tai khoan
  function dem(c, loai, key) {
    const ds = [[`${loai}ip:${PT.mang(c.ip)}`, 30], [`${loai}ni:${PT.mang(c.ip)}:${key}`, 5]];
    xepBam(c, 'p'); // hang bam mat khau dong thi 503 truoc khi tru luot thu
    ds.forEach(([k, n]) => lim.take(k, n, 15 * 60000));
    return () => ds.forEach(([k]) => lim.refund(k));
  }
  // Mat khau moi: kiem va bam TRUOC khi nhin vao tai khoan, nen thoi gian va loi khong noi gi ve tai khoan
  async function datMk(c, key, tim) {
    const moi = cleanPass(c.body.moi); if (PT.matKhauYeu(moi, key)) loi('Mật khẩu này quá dễ đoán. Chọn câu dài hơn.');
    const salt = crypto.randomBytes(16), hash = await hashPass(moi, salt, xepBam(c, 'p'));
    return tx(() => {
      const { p, cach } = tim();
      q('UPDATE players SET salt = ?, hash = ?, ver = ver + 1 WHERE id = ?').run(salt, hash, p.id);
      q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?").run(p.id);
      huyYc(p.id); q('DELETE FROM kp_khoa WHERE pid = ?').run(p.id);
      audit('(người chơi)', 'Đặt lại mật khẩu', `#${p.id} bằng ${cach}`);
      return { ma: capMa(p.id) };
    });
  }
  // Khach khai dung so dien thoai da luu tu truoc it nhat 7 ngay (ke chiem vua doi so thi khong tinh): duyet "bi chiem" khoi cho.
  // Khong co bang chung nay thi van khoa ngay nhung phieu phai cho, de chu that bi bao gia con kip len tieng
  const sdtTin = y => y.sdt === 1 && !!q('SELECT 1 FROM sdt WHERE pid = ? AND at <= ?').get(y.pid, y.luc - SDT_CU);
  const dangNhap = c => { const p = playerOf(c); if (!p) loi('Phiên đã hết, hãy đăng nhập lại.', 401); if (biKhoa(p.id)) loi(DANG_KHOA, 403); return p; };

  const routes = {
    'GET /api/kp/toi': player(0, c => {
      don(); const p = c.player, m = q('SELECT at FROM kp_ma WHERE pid = ?').get(p.id);
      return { uid: p.id, maLuc: m?.at ?? null, yeuCau: q("SELECT id, tt, luc, tu FROM kp_yc WHERE pid = ? AND tt IN ('cho', 'duyet') ORDER BY id").all(p.id) };
    }),
    // Cap ma moi (ma cu het hieu luc). Phai go lai mat khau: may bo quen khong lay duoc ma
    'POST /api/kp/cap': pub(1024, async c => {
      const p = dangNhap(c); if (c.body.uid !== p.id) loi('Bạn vừa đổi tài khoản ở tab khác.', 409);
      const bam = xepBam(c, 'p'); lim.take(`kpcap:${p.id}`, 5, 15 * 60000);
      const { pass } = c.body;
      if (typeof pass !== 'string' || pass.length > 128 || !await checkPass(pass, q('SELECT * FROM players WHERE id = ?').get(p.id), bam)) loi('Mật khẩu không đúng.');
      lim.refund(`kpcap:${p.id}`);
      return tx(() => { const n = dangNhap(c); if (Buffer.compare(n.hash, p.hash)) loi('Tài khoản vừa thay đổi, thử lại.', 409); huyYc(n.id); return { ma: capMa(n.id) }; }); // go dung mat khau: khong mat mat khau
    }),
    'POST /api/kp/huy': player(256, c => { if (biKhoa(c.player.id)) loi(DANG_KHOA, 403); huyYc(c.player.id); return {}; }),

    'POST /api/kp/dat': pub(2048, async c => {
      const key = tenKhoa(c.body.name), ma = gon(c.body.ma), hoan = dem(c, 'kp', key);
      const ra = await datMk(c, key, () => {
        const p = theoTen(key), m = p && q('SELECT bam FROM kp_ma WHERE pid = ?').get(p.id);
        const dung = bang(bamMa(p ?? { id: 0, hash: Buffer.alloc(32) }, ma), m?.bam ?? '0'.repeat(64));
        if (!m || !dung || biKhoa(p.id)) loi(SAI_MA); // ke biet mat khau tu cap duoc ma moi, nen luc bi khoa ma cung khong dung duoc
        return { p, cach: 'mã khôi phục' };
      });
      hoan(); return ra;
    }),

    // Gui yeu cau: ten nao cung nhan, cung cau tra loi. Ten khong co thi van ghi mot dong (pid trong) de khong khac gi ve thoi gian
    'POST /api/kp/yeucau': pub(4096, c => {
      const key = tenKhoa(c.body.name), nd = typeof c.body.noidung === 'string' ? c.body.noidung.trim() : '';
      if (nd.length < 10 || nd.length > 500) loi('Mô tả từ 10 đến 500 ký tự.');
      if (coSoThe(nd)) loi('Đừng gửi số thẻ hay thông tin trả tiền.');
      const so = require('./dangky.js').chuanSo(c.body.sdt), phieu = maMoi();
      lim.take(`kpyc:${PT.mang(c.ip)}`, 3, NGAY);
      return tx(() => {
        don();
        if (q("SELECT COUNT(*) n FROM kp_yc WHERE tt = 'cho' AND pid IS NOT NULL").get().n >= TOI_DA_CHO) loi('Đang có quá nhiều yêu cầu, thử lại sau.', 503);
        const p = theoTen(key), luu = p && q('SELECT so FROM sdt WHERE pid = ?').get(p.id);
        q("INSERT INTO kp_yc(pid, bam, nd, sdt, tt, luc) VALUES(?, ?, ?, ?, 'cho', ?)").run(p?.id ?? null, sha(phieu), nd, so && luu ? +(so === luu.so) : null, Date.now());
        return { phieu: chiaNhom(phieu) };
      });
    }),
    'POST /api/kp/dat-phieu': pub(2048, async c => {
      const key = tenKhoa(c.body.name), phieu = sha(gon(c.body.phieu)), hoan = dem(c, 'kpp', key);
      const ra = await datMk(c, key, () => {
        const p = theoTen(key), nay = Date.now();
        const y = q("SELECT * FROM kp_yc WHERE bam = ? AND pid = ? AND tt = 'duyet'").get(phieu, p?.id ?? 0);
        // Chu tai khoan con choi hay dang nhap sau luc duyet thi ho chua mat mat khau: khong cho dung (tru khi duyet la tai khoan bi chiem)
        if (!y || nay < y.tu || nay > y.tu + HAN_DUNG || (!y.chiem && conDung(p, y.duyet))) loi(SAI_PHIEU);
        // Bi chiem ma phieu khong co bang chung so dien thoai: so dang luu co the la cua ke chiem. Khong tin so do nua (ke ca sau 7 ngay)
        // cho toi khi chu tai khoan luu lai, khong thi ke chiem bao "bi chiem" bang so cua minh la khoi cho 24 gio
        if (y.chiem && !sdtTin(y)) q('UPDATE sdt SET at = ? WHERE pid = ?').run(Number.MAX_SAFE_INTEGER, p.id);
        q("UPDATE kp_yc SET tt = 'xong' WHERE id = ?").run(y.id);
        return { p, cach: `yêu cầu hỗ trợ #${y.id}` };
      });
      hoan(); return ra;
    }),

    'GET /api/admin/kp': admin(() => {
      don();
      return { choGio: cho / GIO, khoa: q('SELECT k.pid, k.at, k.ai, p.name FROM kp_khoa k JOIN players p ON p.id = k.pid ORDER BY k.at DESC').all(), ds: q(`SELECT y.id, y.pid, y.nd, y.sdt, y.tt, y.luc, y.duyet, y.tu, y.chiem, y.ai, p.name, p.created, p.seen, p.locked,
          (SELECT COUNT(*) FROM kp_yc z WHERE z.pid = y.pid) soYc
        FROM kp_yc y JOIN players p ON p.id = y.pid ORDER BY y.tt <> 'cho', y.id DESC LIMIT 100`).all().map(({ seen, ...y }) => ({ ...y, seen, khoa: biKhoa(y.pid), sdtTin: sdtTin(y), conDung: conDung({ id: y.pid, seen }, y.luc) })) };
    }),
    'POST /api/admin/kp/xu': admin(c => {
      don();
      const { id, duyet, chiem = false } = c.body, r = reason(c);
      if (!Number.isSafeInteger(id) || typeof duyet !== 'boolean' || typeof chiem !== 'boolean') loi('Dữ liệu không hợp lệ');
      const y = q("SELECT * FROM kp_yc WHERE id = ? AND pid IS NOT NULL AND tt IN ('cho', 'duyet')").get(id);
      if (!y) loi('Không có yêu cầu này.', 404);
      if (duyet && y.tt !== 'cho') loi('Yêu cầu này đã duyệt rồi.');
      const p = getPlayer(y.pid), nay = Date.now(), ngay = chiem && sdtTin(y);
      if (duyet && p.locked) loi('Tài khoản đang bị khóa. Mở khóa trước.');
      if (duyet) {
        q("UPDATE kp_yc SET tt = 'tuchoi', ai = ? WHERE pid = ? AND id <> ? AND tt IN ('cho', 'duyet')").run(c.admin.name, y.pid, id);
        q("UPDATE kp_yc SET tt = 'duyet', duyet = ?, tu = ?, chiem = ?, ai = ? WHERE id = ?").run(nay, nay + (ngay ? 0 : cho), +chiem, c.admin.name, id);
        if (chiem) { q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?").run(y.pid); q('INSERT INTO kp_khoa VALUES(?, ?, ?) ON CONFLICT(pid) DO NOTHING').run(y.pid, nay, c.admin.name); }
      } else q("UPDATE kp_yc SET tt = 'tuchoi', ai = ? WHERE id = ?").run(c.admin.name, id);
      audit(c.admin.name, duyet ? 'Duyệt đặt lại mật khẩu' : 'Từ chối đặt lại mật khẩu', `${p.name} (#${p.id}), yêu cầu #${id}${chiem ? `, tài khoản bị chiếm, đã khóa mật khẩu cũ, ${ngay ? 'không chờ' : 'phiếu vẫn phải chờ'}` : ''}. Lý do: ${r}`);
      return {};
    }),
    // Bao gia hay duyet nham: mat khau cu dung lai duoc. Phieu da duyet cung bi thu hoi, khong thi nguoi bao gia van lay duoc tai khoan
    'POST /api/admin/kp/mo': admin(c => {
      const r = reason(c), p = getPlayer(c.body.pid);
      if (!biKhoa(p.id)) loi('Tài khoản này không bị khóa vì báo bị chiếm.', 404);
      q('DELETE FROM kp_khoa WHERE pid = ?').run(p.id);
      q("UPDATE kp_yc SET tt = 'tuchoi', ai = ? WHERE pid = ? AND tt = 'duyet'").run(c.admin.name, p.id);
      audit(c.admin.name, 'Mở lại mật khẩu cũ', `${p.name} (#${p.id}). Lý do: ${r}`);
      return {};
    }),
  };
  return {
    routes,
    chanVao: p => { if (biKhoa(p.id)) loi(DANG_KHOA, 403); }, // server.js goi sau khi mat khau da dung, nen khong lo gi cho nguoi do ten
    dangKy: (c, id) => ({ maKhoiPhuc: capMa(id) }),
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'index.html' ? d.replace('</body>', '<script src="khoiphuc-sanh.js"></script></body>') : f === 'admin.html' ? d.replace('<a href="index.html">', '<a href="qt-khoiphuc.html">Khôi phục mật khẩu</a><a href="index.html">') : d,
    dong() {},
  };
}
module.exports = { gan };
