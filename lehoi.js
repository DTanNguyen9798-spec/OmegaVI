// Su kien le (Tet Tay, Tet Ta, 30/4, 1/5, 2/9, Trung Thu, Giang Sinh): hinh, loi chuc, hien o sanh, popup, bang quang cao va hang chu chay. CHI ban DEV.
// Chi trang tri va thong bao: KHONG phat chip, diem hay luot quay, khong dung toi vi. Phan thuong cua su kien van o muc Su kien san co (CFG.promos).
// Hinh tai len nam chung bang qc_hinh cua quang cao (quantri.js kiem chu ky tep, phat o GET /api/qc/hinh), ten la ma bam noi dung do may chu dat.
const crypto = require('node:crypto'), { LE, khoang } = require('./lehoi-lich.js'), { docHinh } = require('./quantri.js'), { dangKhoa } = require('./dev/gioihan.js');
const TEP = Object.fromEntries(['lehoi-web.js', 'lehoi.css', 'qt-lehoi.html', 'qt-lehoi.js'].map(f => ['/' + f, f]));
const HINH_TOI_DA = 400 * 1024;

function gan({ store, Err, admin, pub, playerOf }) {
  const { db, q, audit } = store, bad = m => { throw new Err(400, m); }, hom = () => new Date().toLocaleDateString('sv');
  db.exec('CREATE TABLE IF NOT EXISTS le_sk(ma TEXT PRIMARY KEY, bat INTEGER NOT NULL, ten TEXT NOT NULL, loi TEXT NOT NULL, tu TEXT NOT NULL, den TEXT NOT NULL, truoc INTEGER NOT NULL, sau INTEGER NOT NULL, hinh TEXT NOT NULL)');
  // Chua luu lan nao thi la mau: TAT
  const doc = homNay => {
    const luu = new Map(q('SELECT * FROM le_sk').all().map(x => [x.ma, x]));
    return Object.entries(LE).map(([ma, l]) => {
      const x = luu.get(ma) ?? { bat: 0, ten: l.ten, loi: l.loi, tu: '', den: '', truoc: l.truoc, sau: l.sau, hinh: '' }, k = khoang(ma, homNay, x);
      return { ...x, ma, bat: !!x.bat, tenMau: l.ten, loiMau: l.loi, chay: k, dangHien: !!x.bat && k.tu <= homNay && homNay <= k.den };
    });
  };
  const ngay = v => v === '' || typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v ? v : bad('Ngày không hợp lệ.');
  const chu = (v, min, max, ten) => { const s = typeof v === 'string' ? v.normalize('NFC').replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ').trim() : ''; return s.length >= min && s.length <= max ? s : bad(`${ten} từ ${min} đến ${max} ký tự.`); };
  const so = v => Number.isInteger(v) && v >= 0 && v <= 30 ? v : bad('Số ngày hiện trước và sau từ 0 đến 30.');

  const routes = {
    // Nguoi choi: chi dip dang bat va dang trong khoang ngay. Nguoi dang tu khoa cuoc khong nhan loi moi nao
    'GET /api/lh': pub(0, c => {
      const p = playerOf(c);
      if (p && dangKhoa(q, p.id)) return { ds: [] };
      // tenRieng, loiRieng: chu do quan tri go, bo dich khong dung toi
      return { ds: doc(hom()).filter(x => x.dangHien).map(x => ({ ma: x.ma, ten: x.ten, loi: x.loi, hinh: x.hinh, tenRieng: x.ten !== x.tenMau, loiRieng: x.loi !== x.loiMau, tu: x.chay.tu, den: x.chay.den })) };
    }),
    'GET /api/admin/lh': admin(c => ({ homNay: hom(), sua: c.admin.co('POST lh'), ds: doc(hom()) })),
    'POST /api/admin/lh/hinh': {
      ...admin(c => {
        const s = c.body.data; if (typeof s !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(s)) bad('Hình không hợp lệ.');
        const b = Buffer.from(s, 'base64'), h = docHinh(b); if (b.length > HINH_TOI_DA) bad('Hình tối đa 400 KB.'); if (!h) bad('Chỉ nhận hình PNG, JPG hoặc WebP.');
        if (h.r < 200 || h.c < 50 || h.r > 2400 || h.c > 2400) bad(`Hình ${h.r} x ${h.c} điểm. Cần rộng 200 đến 2.400, cao 50 đến 2.400.`);
        const ma = crypto.createHash('sha256').update(b).digest('hex').slice(0, 40); q('INSERT OR IGNORE INTO qc_hinh VALUES(?, ?, ?, ?, ?)').run(ma, h.kieu, h.r, h.c, b);
        audit(c.admin.name, 'Tải hình sự kiện lễ', `${h.kieu}, ${h.r} x ${h.c}, mã ${ma}`); return { ma, r: h.r, c: h.c };
      }), max: 600 * 1024,
    },
    'POST /api/admin/lh': admin(c => {
      const b = c.body;
      if (typeof b.ma !== 'string' || !Object.hasOwn(LE, b.ma)) bad('Không có sự kiện này.');
      if (typeof b.bat !== 'boolean') bad('Dữ liệu không hợp lệ');
      const x = { bat: +b.bat, ten: chu(b.ten, 2, 60, 'Tên sự kiện'), loi: chu(b.loi, 2, 240, 'Lời chúc'), tu: ngay(b.tu), den: ngay(b.den), truoc: so(b.truoc), sau: so(b.sau), hinh: typeof b.hinh === 'string' ? b.hinh : bad('Hình không hợp lệ.') };
      if (!x.tu !== !x.den) bad('Đặt ngày riêng thì điền cả ngày bắt đầu và ngày kết thúc.');
      if (x.tu && (x.den < x.tu || Date.parse(x.den) - Date.parse(x.tu) > 92 * 864e5)) bad('Ngày kết thúc phải từ ngày bắt đầu, tối đa 92 ngày.');
      if (x.hinh && !q('SELECT 1 FROM qc_hinh WHERE ma = ?').get(x.hinh)) bad('Hình chưa được tải lên.');
      q('INSERT OR REPLACE INTO le_sk(ma, bat, ten, loi, tu, den, truoc, sau, hinh) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)').run(b.ma, x.bat, x.ten, x.loi, x.tu, x.den, x.truoc, x.sau, x.hinh);
      audit(c.admin.name, 'Sửa sự kiện lễ', `${x.ten} (${b.ma}): ${x.bat ? 'đang bật' : 'đang tắt'}, ${x.tu ? `ngày riêng ${x.tu} đến ${x.den}` : `tự tính, trước ${x.truoc} sau ${x.sau} ngày`}, ${x.hinh ? 'hình tải lên' : 'hình vẽ sẵn'}. Lời: ${x.loi}`);
      return {};
    }),
  };
  return {
    routes,
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'index.html' ? d.replace('</head>', '<link rel="stylesheet" href="lehoi.css"></head>').replace('</body>', '<script src="lehoi-web.js"></script></body>')
      : f === 'admin.html' ? d.replace('<a href="index.html">', '<a href="qt-lehoi.html">Sự kiện lễ</a><a href="index.html">') : d,
    dong() {},
  };
}
module.exports = { gan };
