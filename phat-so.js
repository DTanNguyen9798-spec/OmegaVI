// MOI so lieu "da phat bao nhieu" (bao cao va tran) doc qua MOT ham docPhat o day. Hien lay tu so nguon cua quantri.js
// (nguon_ngay, nguon_nguoi, qt.nguon) va nguoi nhan su kien (sk_nhan). Khi so cai chip len nhanh lam viec thi chi doi tep nay.
const ngayCua = t => new Date(t).toLocaleDateString('sv'); // theo gio may chu, cung cach voi so

// Tra ve { ngay: [{day, loai, nguon, dv, vao, ra}], nguoi: [{day, pid, loai, nguon, dv, vao, ra}], sk: [{id, day, pid, loai, promo, reward, amount}] }
// ngay: tong (con ca tai khoan da xoa). nguoi, sk: theo tung nguoi; loai null la tai khoan da xoa
function docPhat(q, { tu = '0000-00-00', den = '9999-99-99', pid = null } = {}) {
  const loc = pid === null ? '' : 'AND g.pid = ?', ts = pid === null ? [] : [pid];
  const moc = (d, them) => { const x = new Date(`${d}T00:00:00`); x.setDate(x.getDate() + them); return x.getTime(); };
  const a = tu === '0000-00-00' ? 0 : moc(tu, 0), b = den === '9999-99-99' ? Number.MAX_SAFE_INTEGER : moc(den, 1);
  return {
    ngay: pid === null ? q('SELECT day, loai, nguon, dv, vao, ra FROM nguon_ngay WHERE day BETWEEN ? AND ?').all(tu, den) : [],
    nguoi: q(`SELECT g.day, g.pid, p.loai, g.nguon, g.dv, g.vao, g.ra FROM nguon_nguoi g LEFT JOIN players p ON p.id = g.pid WHERE g.day BETWEEN ? AND ? ${loc}`).all(tu, den, ...ts),
    sk: q(`SELECT g.id, g.at, g.pid, p.loai, g.promo, g.reward, g.amount FROM sk_nhan g LEFT JOIN players p ON p.id = g.pid WHERE g.at >= ? AND g.at < ? ${loc} ORDER BY g.id`).all(a, b, ...ts).map(({ at, ...x }) => ({ ...x, day: ngayCua(at) })),
  };
}
// Quy ra chip: 10 diem = 100 chip. Luot quay chua phai chip nen tinh 0 (diem trung duoc moi tinh)
const quyChip = (dv, n) => dv === 'chip' ? n : dv === 'diem' || dv === 'point' ? n * 10 : 0;

module.exports = { docPhat, quyChip, ngayCua };
