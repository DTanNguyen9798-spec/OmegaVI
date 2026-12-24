// Van hanh: trung tam ho tro (hotro.js) va cua hang chip MO PHONG (cuahang.js). Chi ban DEV: server.js khong nap tep nay o ban Live.
const TEP = Object.fromEntries(['hotro.html', 'hotro-web.js', 'qt-hotro.html', 'qt-hotro.js', 'cuahang.html', 'cuahang-web.js', 'qt-cuahang.html', 'qt-cuahang.js', 'vanhanh.css', 'vanhanh-chung.js', 'vanhanh-dich.js', 'vanhanh-sanh.js'].map(f => ['/' + f, f]));

// Chuoi co giong so the (13 den 19 chu so, qua duoc phep kiem Luhn): tu choi de khong bao gio luu so the cua khach
function coSoThe(s) {
  return (String(s).match(/\d(?:[ .-]?\d){12,18}/g) || []).some(m => {
    const d = m.replace(/\D/g, '');
    return [...d].reverse().reduce((t, c, i) => t + (i % 2 ? (c * 2 > 9 ? c * 2 - 9 : c * 2) : +c), 0) % 10 === 0;
  });
}

function gan(o) {
  const phan = [require('./hotro.js'), require('./cuahang.js')].map(m => m.gan({ ...o, coSoThe }));
  const SANH = '<script src="vanhanh-dich.js"></script><script src="vanhanh-sanh.js"></script></body>';
  return {
    routes: Object.assign({}, ...phan.map(x => x.routes)),
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'index.html' ? d.replace('</body>', SANH) : f === 'admin.html' ? d.replace('<a href="index.html">', '<a href="qt-hotro.html">Hỗ trợ</a><a href="qt-cuahang.html">Cửa hàng (mô phỏng)</a><a href="index.html">') : d,
    dong() {},
  };
}
module.exports = { gan, coSoThe };
