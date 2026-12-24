// MOI so lieu "da phat bao nhieu" (bao cao va tran) doc qua MOT ham docPhat o day. Thong ke doc tu SO CAI so_cai (socai.js).
// Du lieu cu: toi HET ngay mo so cai (so_cai_moc) so cai khong phu du (vi co san chi co mot dong 'dau'), nen cac ngay do lay tu so nguon
// cu cua quantri.js (nguon_ngay, nguon_nguoi). Tran (tran: true) cung doc so nguon, xem docPhat. Chi tiet: docs/so-cai-thong-ke.md
const ngayCua = t => new Date(t).toLocaleDateString('sv'); // theo gio may chu, cung cach voi so

const moc = (d, them) => { const x = new Date(`${d}T00:00:00`); x.setDate(x.getDate() + them); return x.getTime(); };
const mocSoCai = q => q('SELECT day FROM so_cai_moc').get().day;
// Dong so cai gop theo ngay, nguoi, nguon (cung ten voi so nguon). Cuoc va thang (van:), ban Casino Live, hoan van do, vi doi trong luc LIVE tat so cai (luc_tat: gom ca thang thua) khong phai phat hay thu.
// 'dau' cua tai khoan may la chip cap cho may. 'khong_ro' giu nguyen de lo ra. Tai khoan xoa han: loai lay tu so_cai_loai.
// 'epbai:' bo qua, docPhat lay tu so nguon: so cai ghi tung BUOC (dat, tra) va buoc truoc khi bi ep mang ten 'van:', nen khong ra lai lo tung van
function dongSoCai(q, a, b, pid) {
  if (a >= b) return [];
  return q(`SELECT date(s.at / 1000, 'unixepoch', 'localtime') day, s.pid, p.loai, COALESCE(p.loai, x.loai, 'nguoi') loaiCu,
      CASE WHEN s.lydo = 'dau' AND COALESCE(p.loai, x.loai) = 'may' THEN 'capmay' ELSE s.lydo END nguon,
      s.dv, TOTAL(MAX(s.so, 0)) vao, TOTAL(MAX(-s.so, 0)) ra
    FROM so_cai s LEFT JOIN players p ON p.id = s.pid LEFT JOIN so_cai_loai x ON x.pid = s.pid
    WHERE s.at >= ? AND s.at < ? ${pid === null ? '' : 'AND s.pid = ?'} AND s.lydo NOT LIKE 'van:%' AND s.lydo NOT LIKE 'epbai:%' AND s.lydo NOT IN ('live', 'hoanvan', 'luc_tat') AND s.so <> 0
    GROUP BY 1, 2, 5, 6`).all(a, b, ...(pid === null ? [] : [pid]));
}

// Tra ve { ngay: [{day, loai, nguon, dv, vao, ra}], nguoi: [{day, pid, loai, nguon, dv, vao, ra}], sk: [{id, day, pid, loai, promo, reward, amount}] }
// ngay: tong (con ca tai khoan da xoa). nguoi, sk: theo tung nguoi; loai null la tai khoan da xoa
// tran: true (kiem tran phat) doc het tu so nguon: so cai ghi dong o CUOI giao dich, nen trong mot dot (chot hoa hong) tran se khong thay
// cac khoan vua phat. So nguon cap nhat ngay tai cho; test/phat.test.js so hai so khop nhau.
function docPhat(q, { tu = '0000-00-00', den = '9999-99-99', pid = null, tran = false } = {}) {
  const loc = pid === null ? '' : 'AND g.pid = ?', ts = pid === null ? [] : [pid];
  const a = tu === '0000-00-00' ? 0 : moc(tu, 0), b = den === '9999-99-99' ? Number.MAX_SAFE_INTEGER : moc(den, 1);
  const mo = tran ? '9999-99-99' : mocSoCai(q); // ngay <= mo lay so nguon, sau do lay so cai (rieng 'epbai' luon lay so nguon)
  const moi = tran ? [] : dongSoCai(q, mo ? Math.max(a, moc(mo, 1)) : a, b, pid);
  const gop = new Map(); // tong theo ngay, loai tai khoan, nguon (ca tai khoan da xoa)
  if (pid === null) for (const x of moi) {
    const k = [x.day, x.loaiCu, x.nguon, x.dv].join('|'); let o = gop.get(k); if (!o) gop.set(k, o = { day: x.day, loai: x.loaiCu, nguon: x.nguon, dv: x.dv, vao: 0, ra: 0 });
    o.vao += x.vao; o.ra += x.ra;
  }
  return {
    ngay: pid === null ? [...q('SELECT day, loai, nguon, dv, vao, ra FROM nguon_ngay WHERE day BETWEEN ? AND ? AND (day <= ? OR nguon = \'epbai\')').all(tu, den, mo), ...gop.values()] : [],
    nguoi: [...q(`SELECT g.day, g.pid, p.loai, g.nguon, g.dv, g.vao, g.ra FROM nguon_nguoi g LEFT JOIN players p ON p.id = g.pid WHERE g.day BETWEEN ? AND ? AND (g.day <= ? OR g.nguon = 'epbai') ${loc}`).all(tu, den, mo, ...ts),
      ...moi.map(({ loaiCu, ...x }) => x)],
    sk: q(`SELECT g.id, g.at, g.pid, p.loai, g.promo, g.reward, g.amount FROM sk_nhan g LEFT JOIN players p ON p.id = g.pid WHERE g.at >= ? AND g.at < ? ${loc} ORDER BY g.id`).all(a, b, ...ts).map(({ at, ...x }) => ({ ...x, day: ngayCua(at) })),
  };
}
// Quy ra chip: 10 diem = 100 chip. Luot quay chua phai chip nen tinh 0 (diem trung duoc moi tinh)
const quyChip = (dv, n) => dv === 'chip' ? n : dv === 'diem' || dv === 'point' ? n * 10 : 0;

// Chip va diem dang luu hanh theo so cai (bang tong cac dong cua tai khoan con ton tai), theo loai tai khoan. Doi chieu voi vi o phat-dev.js
const luuHanh = (q, loai) => q("SELECT TOTAL(CASE s.dv WHEN 'chip' THEN s.so END) chip, TOTAL(CASE s.dv WHEN 'diem' THEN s.so END) diem FROM so_cai s JOIN players p ON p.id = s.pid WHERE p.loai = ?").get(loai);
// Goi sau khi quantri.js da them cot players.loai: giu lai loai cua tai khoan bi xoa han, vi so cai chi ghi ma so
const noiSoCai = db => db.exec(`CREATE TABLE IF NOT EXISTS so_cai_loai(pid INTEGER PRIMARY KEY, loai TEXT NOT NULL);
  CREATE TRIGGER IF NOT EXISTS so_cai_giu_loai BEFORE DELETE ON players BEGIN INSERT OR REPLACE INTO so_cai_loai VALUES(OLD.id, OLD.loai); END;`);

module.exports = { docPhat, luuHanh, mocSoCai, noiSoCai, quyChip, ngayCua };
