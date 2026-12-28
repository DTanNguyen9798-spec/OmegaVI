// Ngay cua bay dip le theo tung nam. Tet Ta va Trung Thu theo am lich Viet Nam (mui gio 7), tinh theo thuat toan cua Ho Ngoc Duc
// (cong thuc thien van cua J. Meeus): tim ngay soc va trung khi, khong dung bang ngay nen dung cho moi nam.
const PI = Math.PI, MUI = 7;
function jdTuNgay(d, m, y) { const a = Math.floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3; return d + Math.floor((153 * M + 2) / 5) + 365 * Y + Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400) - 32045; }
const isoTuJd = jd => new Date((jd - 2440588) * 864e5).toISOString().slice(0, 10);
// Ngay bat dau (gio dia phuong) cua lan soc thu k ke tu 1/1/1900
function soc(k) {
  const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
  const Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3, Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3, F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M) - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr) - 0.0004 * Math.sin(dr * 3 * Mpr)
    + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr)) - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M))
    - 0.0006 * Math.sin(dr * (2 * F + Mpr)) + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  const dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Math.floor(Jd1 + C1 - dt + 0.5 + MUI / 24);
}
// Cung hoang dao cua mat troi (0..11, moi cung 30 do) luc nua dem dau ngay jd
function cungMatTroi(jd) {
  const T = (jd - 2451545.5 - MUI / 24) / 36525, T2 = T * T, dr = PI / 180;
  const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2, L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  const DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr; L -= PI * 2 * Math.floor(L / (PI * 2));
  return Math.floor(L / PI * 6);
}
// Ngay soc mo thang 11 am cua nam y (thang chua dong chi)
function thang11(y) { const k = Math.floor((jdTuNgay(31, 12, y) - 2415021) / 29.530588853), nm = soc(k); return cungMatTroi(nm) >= 9 ? soc(k - 1) : nm; }
// Thang nhuan: thang dau tien sau thang 11 ma mat troi khong sang cung moi
function viTriNhuan(a11) {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let i = 1, truoc, cung = cungMatTroi(soc(k + i));
  do { truoc = cung; i++; cung = cungMatTroi(soc(k + i)); } while (cung !== truoc && i < 14);
  return i - 1;
}
// Am lich (ngay, thang khong nhuan, nam) sang duong lich 'YYYY-MM-DD'
function amSangDuong(ngay, thang, nam) {
  const a11 = thang11(thang < 11 ? nam - 1 : nam), b11 = thang11(thang < 11 ? nam : nam + 1);
  const k = Math.floor(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let lech = (thang - 11 + 12) % 12;
  if (b11 - a11 > 365 && lech >= viTriNhuan(a11)) lech += 1;
  return isoTuJd(soc(k + lech) + ngay - 1);
}
const cong = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
const duong = md => y => `${y}-${md}`;
// ngay(y): ngay chinh cua dip le trong nam duong y. truoc, sau: so ngay mac dinh hien truoc va sau ngay chinh
const LE = {
  tettay: { ngay: duong('01-01'), truoc: 5, sau: 3, ten: 'Tết Tây', loi: 'Chúc mừng năm mới! Chúc bạn một năm bình an và nhiều niềm vui.' },
  tetta: { ngay: y => amSangDuong(1, 1, y), truoc: 7, sau: 6, ten: 'Tết Nguyên Đán', loi: 'Cung chúc tân xuân! Chúc bạn và gia đình an khang thịnh vượng.' },
  l304: { ngay: duong('04-30'), truoc: 3, sau: 0, ten: 'Ngày Thống nhất 30/4', loi: 'Mừng ngày Thống nhất. Chúc bạn kỳ nghỉ lễ thư thái.' },
  l15: { ngay: duong('05-01'), truoc: 0, sau: 2, ten: 'Quốc tế Lao động 1/5', loi: 'Mừng ngày Quốc tế Lao động. Nghỉ ngơi xứng đáng nhé.' },
  l29: { ngay: duong('09-02'), truoc: 3, sau: 2, ten: 'Quốc khánh 2/9', loi: 'Mừng Quốc khánh. Chúc bạn một kỳ nghỉ rực rỡ.' },
  trungthu: { ngay: y => amSangDuong(15, 8, y), truoc: 7, sau: 1, ten: 'Tết Trung Thu', loi: 'Trăng tròn đêm hội. Chúc bạn một mùa Trung Thu ấm áp.' },
  noel: { ngay: duong('12-25'), truoc: 7, sau: 1, ten: 'Giáng Sinh', loi: 'Giáng Sinh an lành! Chúc bạn một đêm đông ấm cúng.' },
};
// Khoang hien cua dip ma o ngay homNay: khoang dang chay, khong co thi khoang sap toi. tu, den do Chu dat thi dung cho toi het ngay den, sau do tu tinh lai;
// khoang tu tinh giao voi ngay rieng la chinh dip da dat rieng: bo qua, neu khong ngay ket thuc som lai hien tiep
function khoang(ma, homNay, x = {}) {
  const l = LE[ma], truoc = x.truoc ?? l.truoc, sau = x.sau ?? l.sau, y = +homNay.slice(0, 4);
  if (x.tu && x.den && homNay <= x.den) return { tu: x.tu, den: x.den, rieng: true };
  for (const n of [y - 1, y, y + 1, y + 2]) { const ngay = l.ngay(n), den = cong(ngay, sau), tu = cong(ngay, -truoc);
    if (den >= homNay && !(x.tu && x.den && tu <= x.den && x.tu <= den)) return { ngay, tu, den, rieng: false };
  }
}
module.exports = { LE, amSangDuong, khoang, cong };
