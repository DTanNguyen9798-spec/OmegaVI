// Van hanh: trung tam ho tro (hotro.js), cua hang chip MO PHONG (cuahang.js), nap rut GIA LAP va VIP (naprut.js). Chi ban DEV: server.js khong nap tep nay o ban Live.
const TEP = Object.fromEntries(['hotro.html', 'hotro-web.js', 'qt-hotro.html', 'qt-hotro.js', 'cuahang.html', 'cuahang-web.js', 'qt-cuahang.html', 'qt-cuahang.js', 'vanhanh.css', 'vanhanh-chung.js', 'vanhanh-dich.js', 'vanhanh-sanh.js',
  'naprut.html', 'naprut-web.js', 'naprut.css', 'naprut-cho.html', 'naprut-cho-web.js', 'qt-naprut.html', 'qt-naprut.js', 'nganhang.html', 'nganhang-web.js', 'nganhang.webmanifest', 'nganhang.svg', 'banvip.html', 'banvip-web.js', 'banvip-ten.js'].map(f => ['/' + f, f]));

// Chuoi co giong so the (13 den 19 chu so, qua duoc phep kiem Luhn): tu choi de khong bao gio luu so the cua khach
// The hay di kem so khac (han 12/27, CVV, so don) nen thu tung cum bat dau va ket thuc o ranh gioi nhom so
const luhn = d => [...d].reverse().reduce((t, c, i) => t + (i % 2 ? (c * 2 > 9 ? c * 2 - 9 : c * 2) : +c), 0) % 10 === 0;
function coSoThe(s) {
  // Ngay du nam (24/12/2026) khong phai so the: bo ra de hai ngay viet lien nhau khong bi chan nham
  const chu = String(s).replace(/(?<!\d)\d{1,2}([\/.-])\d{1,2}\1(?:19|20)\d\d(?!\d)/g, '|');
  return (chu.match(/\d+(?:[\s.\/_–—-]{1,3}\d+)*/g) || []).some(day => {
    const nhom = day.match(/\d+/g);
    return nhom.some((dau, i) => {
      if (dau[0] === '0') return false; // khong so the nao bat dau bang 0 (so dien thoai thi co)
      let d = '';
      for (let j = i; j < nhom.length && (d += nhom[j]).length <= 19; j++) if (d.length >= 13 && luhn(d)) return true;
      return false;
    });
  });
}

function gan(o) {
  const cuaHang = require('./cuahang.js').gan({ ...o, coSoThe }), napRut = require('./naprut.js').gan({ ...o, coSoThe, cuaHang }), hoTro = require('./hotro.js').gan({ ...o, coSoThe, vip: napRut.vip });
  const SANH = '<script src="vanhanh-dich.js"></script><script src="vanhanh-sanh.js"></script></body>';
  return {
    routes: { ...hoTro.routes, ...cuaHang.routes, ...napRut.routes }, vaoBan: napRut.vaoBan, chanXoa: napRut.chanXoa,
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'index.html' ? d.replace('</body>', SANH) : f === 'admin.html' ? d.replace('<a href="index.html">', '<a href="qt-hotro.html">Hỗ trợ</a><a href="qt-cuahang.html">Cửa hàng (mô phỏng)</a><a href="qt-naprut.html" data-vai="hotro ketoan quanly">Nạp, rút, VIP (giả lập)</a><a href="index.html">').replace('<script src="admin.js">', '<script src="banvip-ten.js"></script><script src="admin.js">') : d,
    dong: napRut.dong,
  };
}
module.exports = { gan, coSoThe };
