// Ma khoi phuc: lay lai mat khau khong can email, SMS hay so dien thoai. Dung chung LIVE va DEV (khoiphuc.js cua DEV them phan yeu cau ho tro).
// Nguoi moi thay ma mot lan luc dang ky; tai khoan cu tao ma sau khi go lai mat khau. Dung mot lan. Doi mat khau thi ma cu het hieu luc.
// Duong cong khai tra loi GIONG NHAU du ten co ton tai, bi khoa, chua co ma hay ma sai.
const crypto = require('node:crypto'), PT = require('./phongthu.js');
const SAI_MA = 'Không đặt lại được. Kiểm tra tên và mã khôi phục.';

const maMoi = () => PT.b32(crypto.randomBytes(13)).slice(0, 20); // 100 bit: khong do duoc
const chiaNhom = m => m.match(/.{5}/g).join('-');
const gon = v => typeof v === 'string' && v.length <= 64 ? v.toUpperCase().replace(/[^A-Z0-9]/g, '') : '';

// biKhoa, chanPhien, khiDat, khiCap: khoiphuc.js (DEV) gan them phan tai khoan bao bi chiem va phieu ho tro
function gan({ store, Err, pub, player, lim, playerOf, checkPass, cleanPass, hashPass, xepBam, LIM = {} }, { biKhoa = () => false, chanPhien = () => {}, khiDat = () => {}, khiCap = () => {} } = {}) {
  const { db, q, tx, audit } = store, loi = (m, st = 400, x) => { throw new Err(st, m, x); };
  const MANG = LIM.kpMang ?? 300, DAT_NGAY = 5, CAP_NGAY = 10, NGAY = 864e5;
  // bam = sha.muoi.bam.dau. Ma la 100 bit ngau nhien nen khong do duoc du bam nhanh; muoi rieng tung ma. dau la dau cua mat khau luc cap ma, mat khau doi thi ma chet theo. Dong kieu khac: coi nhu chua co ma
  db.exec('CREATE TABLE IF NOT EXISTS kp_ma(pid INTEGER PRIMARY KEY, bam TEXT NOT NULL, at INTEGER NOT NULL)');
  const sha = s => crypto.createHash('sha256').update(s).digest('hex'), dauMk = p => sha(p.hash).slice(0, 32);
  function docMa(p) {
    const r = p && q('SELECT bam, at FROM kp_ma WHERE pid = ?').get(p.id), [kieu, salt, hash, dau] = r?.bam.split('.') ?? [];
    return kieu === 'sha' && dau === dauMk(p) ? { at: r.at, salt, hash } : null;
  }
  // Goi trong giao dich, SAU khi da ghi mat khau
  function capMa(pid) {
    const ma = maMoi(), salt = crypto.randomBytes(16).toString('hex'), p = q('SELECT id, hash FROM players WHERE id = ?').get(pid);
    q('INSERT INTO kp_ma VALUES(?, ?, ?) ON CONFLICT(pid) DO UPDATE SET bam = excluded.bam, at = excluded.at').run(pid, `sha.${salt}.${sha(salt + ma)}.${dauMk(p)}`, Date.now());
    return chiaNhom(ma);
  }
  const tenKhoa = v => typeof v === 'string' && v.length <= 60 ? v.normalize('NFKC').trim().toLowerCase() : loi('Dữ liệu không hợp lệ');
  const theoTen = key => q("SELECT id, name, hash, locked, seen FROM players WHERE key = ? AND locked = 0 AND loai = 'nguoi'").get(key);
  // Kiem mat khau moi TRUOC khi nhin vao tai khoan va truoc khi tru luot thu, nen loi khong noi gi ve tai khoan
  const mkMoi = (c, key) => { const moi = cleanPass(c.body.moi); if (PT.matKhauYeu(moi, key)) loi('Mật khẩu này quá dễ đoán. Chọn câu dài hơn.'); return moi; };
  // Dem truoc khi bam nen gui song song khong lach duoc, theo ten go vao (co that hay khong deu nhu nhau). Thanh cong, hay may chu dong chua kip bam, thi hoan lai.
  // Tran cua mang cao, vi mot quan chung mot dia chi: nguoi khac go sai khong duoc chan chu that. Tai thi hang bam mat khau tu dieu tiet
  // Khong dem gop moi mang theo ten: ma 100 bit khong do duoc, con tran chung thi ke pha doi vai mang la chan duoc chu that lay lai tai khoan
  async function dem(c, loai, key, viec) {
    const ds = [[`${loai}ip:${PT.mang(c.ip)}`, MANG], [`${loai}ni:${PT.mang(c.ip)}:${key}`, 5]], hoan = () => ds.forEach(([k]) => lim.refund(k));
    const bam = xepBam(c, 'p'); // hang bam mat khau dong thi 503 truoc khi tru luot thu
    ds.forEach(([k, n]) => lim.take(k, n, 15 * 60000));
    let ra; try { ra = await viec(bam); } catch (e) { if (e.status === 503 || e.status === 499) hoan(); throw e; }
    hoan(); return ra;
  }
  // tim() chay trong giao dich, nem loi neu khong duoc doi
  async function datMk(moi, bam, tim) {
    const salt = crypto.randomBytes(16), hash = await hashPass(moi, salt, bam);
    return tx(() => {
      const { p, cach } = tim();
      q('UPDATE players SET salt = ?, hash = ?, ver = ver + 1 WHERE id = ?').run(salt, hash, p.id);
      q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?").run(p.id); khiDat(p.id);
      audit('(người chơi)', 'Đặt lại mật khẩu', `#${p.id} bằng ${cach}`);
      return { ma: capMa(p.id) };
    });
  }
  const dangNhap = c => { const p = playerOf(c); if (!p) loi('Phiên đã hết, hãy đăng nhập lại.', 401); chanPhien(p); return p; };

  const routes = {
    'GET /api/kp/toi': player(0, c => ({ uid: c.player.id, maLuc: docMa(c.player)?.at ?? null })),
    // Cap ma moi (ma cu het hieu luc). Phai go lai mat khau: may bo quen khong lay duoc ma
    'POST /api/kp/cap': pub(1024, async c => {
      const p = dangNhap(c); if (c.body.uid !== p.id) loi('Bạn vừa đổi tài khoản ở tab khác.', 409, { other: true });
      const bam = xepBam(c, 'p'), k = `kpcap:${p.id}`, { pass } = c.body; lim.take(k, 5, 15 * 60000);
      if (typeof pass !== 'string' || pass.length > 128 || !await checkPass(pass, q('SELECT * FROM players WHERE id = ?').get(p.id), bam)) loi('Mật khẩu hiện tại không đúng.');
      lim.refund(k);
      return tx(() => { const n = dangNhap(c); if (n.id !== p.id || Buffer.compare(n.hash, p.hash)) loi('Tài khoản vừa thay đổi, thử lại.', 409); lim.take(`kpcapn:${n.id}`, CAP_NGAY, NGAY); khiCap(n.id); return { ma: capMa(n.id) }; });
    }),
    'POST /api/kp/dat': pub(2048, c => {
      const key = tenKhoa(c.body.name), ma = gon(c.body.ma), moi = mkMoi(c, key);
      // Bam mat khau moi TRUOC roi moi nhin ma: ten nao, ma nao cung ton dung mot lan bam nen thoi gian tra loi nhu nhau
      return dem(c, 'kp', key, bam => datMk(moi, bam, () => {
        const p = theoTen(key), m = docMa(p), dung = crypto.timingSafeEqual(Buffer.from(sha((m?.salt ?? '0'.repeat(32)) + ma)), Buffer.from(m?.hash ?? '0'.repeat(64)));
        if (!m || !dung || biKhoa(p.id)) loi(SAI_MA);
        lim.take(`kpok:${p.id}`, DAT_NGAY, NGAY); // khong hoan: lap mai se phinh nhat ky. Het luot thi ma van con nguyen. Chi nguoi co ma dung moi thay cau nay
        return { p, cach: 'mã khôi phục' };
      }));
    }),
  };
  return {
    routes, tenKhoa, theoTen, mkMoi, dem, datMk,
    dangKy: (c, id) => ({ maKhoiPhuc: capMa(id) }),
    chanXoa: pid => { q('DELETE FROM kp_ma WHERE pid = ?').run(pid); }, // tu xoa tai khoan (phongthu.js), trong cung giao dich
    file: () => null, html: (f, d) => d, dong() {},
  };
}
module.exports = { gan, maMoi, chiaNhom, gon };
