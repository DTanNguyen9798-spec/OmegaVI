// Ma khoi phuc: lay lai mat khau khong can email, SMS hay so dien thoai. Dung chung LIVE va DEV (khoiphuc.js cua DEV them phan yeu cau ho tro).
// Nguoi moi thay ma mot lan luc dang ky; tai khoan cu tao ma sau khi go lai mat khau. Dung mot lan. Doi mat khau thi ma cu het hieu luc.
// Duong cong khai tra loi GIONG NHAU du ten co ton tai, bi khoa, chua co ma hay ma sai.
const crypto = require('node:crypto'), PT = require('./phongthu.js');
const SAI_MA = 'Không đặt lại được. Kiểm tra tên và mã khôi phục.';

const maMoi = () => PT.b32(crypto.randomBytes(13)).slice(0, 20); // 100 bit: khong do duoc
const chiaNhom = m => m.match(/.{5}/g).join('-');
const gon = v => typeof v === 'string' && v.length <= 64 ? v.toUpperCase().replace(/[^A-Z0-9]/g, '') : '';

// biKhoa, chanPhien, khiDat, khiCap: khoiphuc.js (DEV) gan them phan tai khoan bao bi chiem va phieu ho tro
function gan({ store, Err, pub, player, lim, playerOf, checkPass, cleanPass, hashNhieu, xepBam }, { biKhoa = () => false, chanPhien = () => {}, khiDat = () => {}, khiCap = () => {} } = {}) {
  const { db, q, tx, audit } = store, loi = (m, st = 400, x) => { throw new Err(st, m, x); };
  // bam = muoi.bam.dau: bam scrypt nhu mat khau, muoi rieng; dau la dau cua mat khau luc cap ma, mat khau doi thi ma chet theo. Dong kieu cu cua DEV khong co ba phan: coi nhu chua co ma
  db.exec('CREATE TABLE IF NOT EXISTS kp_ma(pid INTEGER PRIMARY KEY, bam TEXT NOT NULL, at INTEGER NOT NULL)');
  const dauMk = p => crypto.createHash('sha256').update(p.hash).digest('hex').slice(0, 32);
  function docMa(p) {
    const r = p && q('SELECT bam, at FROM kp_ma WHERE pid = ?').get(p.id), [salt, hash, dau] = r?.bam.split('.') ?? [];
    return dau && dau === dauMk(p) ? { goc: r.bam, at: r.at, salt: Buffer.from(salt, 'hex'), hash: Buffer.from(hash, 'hex') } : null;
  }
  // Bam lau nen lam truoc giao dich: taoMa() -> hashNhieu([[m.ma, m.salt]]) -> ghiMa(pid, m, bam) trong giao dich, sau khi da ghi mat khau
  const taoMa = () => ({ ma: maMoi(), salt: crypto.randomBytes(16) });
  function ghiMa(pid, m, bam) {
    const p = q('SELECT id, hash FROM players WHERE id = ?').get(pid);
    q('INSERT INTO kp_ma VALUES(?, ?, ?) ON CONFLICT(pid) DO UPDATE SET bam = excluded.bam, at = excluded.at').run(pid, `${m.salt.toString('hex')}.${bam.toString('hex')}.${dauMk(p)}`, Date.now());
    return chiaNhom(m.ma);
  }
  const tenKhoa = v => typeof v === 'string' && v.length <= 60 ? v.normalize('NFKC').trim().toLowerCase() : loi('Dữ liệu không hợp lệ');
  const theoTen = key => q("SELECT id, name, hash, locked, seen FROM players WHERE key = ? AND locked = 0 AND loai = 'nguoi'").get(key);
  // Kiem mat khau moi TRUOC khi nhin vao tai khoan va truoc khi tru luot thu, nen loi khong noi gi ve tai khoan
  const mkMoi = (c, key) => { const moi = cleanPass(c.body.moi); if (PT.matKhauYeu(moi, key)) loi('Mật khẩu này quá dễ đoán. Chọn câu dài hơn.'); return moi; };
  // Dem truoc khi bam nen gui song song khong lach duoc, theo ten go vao (co that hay khong deu nhu nhau). Thanh cong, hay may chu dong chua kip bam, thi hoan lai.
  // Khong dem gop moi mang theo ten: ma 100 bit khong do duoc, con tran chung thi ke pha doi vai mang la chan duoc chu that lay lai tai khoan
  async function dem(c, loai, key, viec) {
    const ds = [[`${loai}ip:${PT.mang(c.ip)}`, 30], [`${loai}ni:${PT.mang(c.ip)}:${key}`, 5]], hoan = () => ds.forEach(([k]) => lim.refund(k));
    const bam = xepBam(c, 'p'); // hang bam mat khau dong thi 503 truoc khi tru luot thu
    ds.forEach(([k, n]) => lim.take(k, n, 15 * 60000));
    let ra; try { ra = await viec(bam); } catch (e) { if (e.status === 503 || e.status === 499) hoan(); throw e; }
    hoan(); return ra;
  }
  // tim() chay trong giao dich, nem loi neu khong duoc doi
  async function datMk(c, moi, tim) {
    const salt = crypto.randomBytes(16), m = taoMa(), [hash, bam] = await hashNhieu([[moi, salt], [m.ma, m.salt]], xepBam(c, 'p'));
    return tx(() => {
      const { p, cach } = tim();
      q('UPDATE players SET salt = ?, hash = ?, ver = ver + 1 WHERE id = ?').run(salt, hash, p.id);
      q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?").run(p.id); khiDat(p.id);
      audit('(người chơi)', 'Đặt lại mật khẩu', `#${p.id} bằng ${cach}`);
      return { ma: ghiMa(p.id, m, bam) };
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
      const m = taoMa(), [b] = await hashNhieu([[m.ma, m.salt]], xepBam(c, 'p'));
      return tx(() => { const n = dangNhap(c); if (n.id !== p.id || Buffer.compare(n.hash, p.hash)) loi('Tài khoản vừa thay đổi, thử lại.', 409); khiCap(n.id); return { ma: ghiMa(n.id, m, b) }; });
    }),
    'POST /api/kp/dat': pub(2048, c => {
      const key = tenKhoa(c.body.name), ma = gon(c.body.ma), moi = mkMoi(c, key);
      return dem(c, 'kp', key, async bam => {
        const m = docMa(theoTen(key)); // khong co ten hay khong co ma: van bam mot lan voi muoi gia, thoi gian nhu nhau
        if (!await checkPass(ma, m, bam)) loi(SAI_MA);
        return datMk(c, moi, () => {
          const p = theoTen(key); if (!p || docMa(p)?.goc !== m.goc || biKhoa(p.id)) loi(SAI_MA); // trong luc bam: ma vua duoc dung, mat khau vua doi, tai khoan vua bi khoa
          return { p, cach: 'mã khôi phục' };
        });
      });
    }),
  };
  return {
    routes, taoMa, tenKhoa, theoTen, mkMoi, dem, datMk,
    dangKy: (c, id, m, bam) => ({ maKhoiPhuc: ghiMa(id, m, bam) }),
    chanXoa: pid => { q('DELETE FROM kp_ma WHERE pid = ?').run(pid); }, // tu xoa tai khoan (phongthu.js), trong cung giao dich
    file: () => null, html: (f, d) => d, dong() {},
  };
}
module.exports = { gan, maMoi, chiaNhom, gon };
