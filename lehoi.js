// Su kien le (Tet Tay, Tet Ta, 30/4, 1/5, 2/9, Trung Thu, Giang Sinh): hinh, loi chuc, hien o sanh, popup, bang quang cao va hang chu chay. CHI ban DEV.
// Kem quang cao cua chinh trang (popup, bang o sanh), khac quang cao doi tac o quantri.js: khong link ra ngoai, khong tinh tien, khong dem nguoi xem.
// Chi trang tri va thong bao: KHONG phat chip, diem hay luot quay, khong dung toi vi. Phan thuong cua su kien van o muc Su kien san co (CFG.promos).
// Hinh tai len nam chung bang qc_hinh cua quang cao (quantri.js kiem chu ky tep, phat o GET /api/qc/hinh), ten la ma bam noi dung do may chu dat.
const crypto = require('node:crypto'), { LE, khoang } = require('./lehoi-lich.js'), { docHinh } = require('./quantri.js'), { dangKhoa } = require('./dev/gioihan.js'), { loiNoiDung } = require('./marketing.js');
const TEP = Object.fromEntries(['lehoi-web.js', 'lehoi.css', 'lehoi-qc-quantri.js', 'qt-lehoi.html', 'qt-lehoi.js'].map(f => ['/' + f, f]));
const HINH_TOI_DA = 400 * 1024, QC_TOI_DA = 100;
// Lien ket trong trang ma quang cao duoc tro toi: danh sach co dinh, khong nhan dia chi tu go
const MUC_SANH = { 'open:promo': 'Sự kiện', 'open:spin': 'Vòng quay', 'open:shop': 'Đổi chip', 'open:checkin': 'Điểm danh' };
const TRANG_TRONG = { 'page:minhbach.html': 'Tỉ lệ trả công khai', 'page:hotro.html': 'Trợ giúp', 'page:gioithieu.html': 'Mã giới thiệu', 'page:naprut.html': 'Nạp, rút, VIP (giả lập)', 'page:cuahang.html': 'Cửa hàng chip (mô phỏng)' };
const CHO = { bang: 'Bảng quảng cáo ở sảnh', popup: 'Popup', ca: 'Cả hai' };

function gan({ store, Err, admin, pub, playerOf }) {
  const { GAMES } = require('./server.js'), lienKet = { ...MUC_SANH, ...TRANG_TRONG, ...Object.fromEntries(GAMES.map(g => [`game:${g.id}`, `Trò: ${g.name}`])) };
  const { db, q, audit } = store, bad = m => { throw new Err(400, m); }, hom = () => new Date().toLocaleDateString('sv');
  db.exec('CREATE TABLE IF NOT EXISTS le_sk(ma TEXT PRIMARY KEY, bat INTEGER NOT NULL, ten TEXT NOT NULL, loi TEXT NOT NULL, tu TEXT NOT NULL, den TEXT NOT NULL, truoc INTEGER NOT NULL, sau INTEGER NOT NULL, hinh TEXT NOT NULL, thutu INTEGER NOT NULL)');
  db.exec('CREATE TABLE IF NOT EXISTS le_qc(id INTEGER PRIMARY KEY AUTOINCREMENT, ten TEXT NOT NULL, loi TEXT NOT NULL, hinh TEXT NOT NULL, lienket TEXT NOT NULL, cho TEXT NOT NULL, tu TEXT NOT NULL, den TEXT NOT NULL, thutu INTEGER NOT NULL, moiNgay INTEGER NOT NULL, bat INTEGER NOT NULL)');
  // Chua luu lan nao thi la mau: TAT
  const doc = homNay => {
    const luu = new Map(q('SELECT * FROM le_sk').all().map(x => [x.ma, x]));
    return Object.entries(LE).map(([ma, l]) => {
      const x = luu.get(ma) ?? { bat: 0, ten: l.ten, loi: l.loi, tu: '', den: '', truoc: l.truoc, sau: l.sau, hinh: '', thutu: 10 }, k = khoang(ma, homNay, x);
      return { ...x, ma, bat: !!x.bat, tenMau: l.ten, loiMau: l.loi, chay: k, dangHien: !!x.bat && k.tu <= homNay && homNay <= k.den };
    });
  };
  const ngay = v => v === '' || typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v ? v : bad('Ngày không hợp lệ.');
  const chu = (v, min, max, ten) => { const s = typeof v === 'string' ? v.normalize('NFC').replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ').trim() : ''; return s.length >= min && s.length <= max ? s : bad(`${ten} từ ${min} đến ${max} ký tự.`); };
  const so = v => Number.isInteger(v) && v >= 0 && v <= 30 ? v : bad('Số ngày hiện trước và sau từ 0 đến 30.');
  const nguyen = (v, min, max, ten) => Number.isInteger(v) && v >= min && v <= max ? v : bad(`${ten} từ ${min} đến ${max}.`);
  const coHinh = v => typeof v === 'string' && (!v || q('SELECT 1 FROM qc_hinh WHERE ma = ?').get(v)) ? v : bad('Hình chưa được tải lên.');
  const qcDangChay = (x, d) => !!x.bat && (!x.tu || x.tu <= d) && (!x.den || d <= x.den);
  const dsQc = () => q('SELECT * FROM le_qc ORDER BY thutu, id').all();
  const taiHinh = {
    ...admin(c => {
      const s = c.body.data; if (typeof s !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(s)) bad('Hình không hợp lệ.');
      const b = Buffer.from(s, 'base64'), h = docHinh(b); if (b.length > HINH_TOI_DA) bad('Hình tối đa 400 KB.'); if (!h) bad('Chỉ nhận hình PNG, JPG hoặc WebP.');
      if (h.r < 200 || h.c < 50 || h.r > 2400 || h.c > 2400) bad(`Hình ${h.r} x ${h.c} điểm. Cần rộng 200 đến 2.400, cao 50 đến 2.400.`);
      const ma = crypto.createHash('sha256').update(b).digest('hex').slice(0, 40); q('INSERT OR IGNORE INTO qc_hinh VALUES(?, ?, ?, ?, ?)').run(ma, h.kieu, h.r, h.c, b);
      audit(c.admin.name, 'Tải hình sự kiện, quảng cáo của trang', `${h.kieu}, ${h.r} x ${h.c}, mã ${ma}`); return { ma, r: h.r, c: h.c };
    }), max: 600 * 1024,
  };

  const routes = {
    // Nguoi choi: chi dip dang bat va dang trong khoang ngay. Nguoi dang tu khoa cuoc khong nhan loi moi nao
    'GET /api/lh': pub(0, c => {
      const p = playerOf(c);
      if (p && dangKhoa(q, p.id)) return { ds: [], qc: [] };
      const d = hom();
      // tenRieng, loiRieng: chu do quan tri go, bo dich khong dung toi
      return {
        ds: doc(d).filter(x => x.dangHien).map(x => ({ ma: x.ma, ten: x.ten, loi: x.loi, hinh: x.hinh, thutu: x.thutu, tenRieng: x.ten !== x.tenMau, loiRieng: x.loi !== x.loiMau, tu: x.chay.tu, den: x.chay.den })),
        qc: dsQc().filter(x => qcDangChay(x, d)).map(({ bat, ...x }) => x),
      };
    }),
    'GET /api/admin/lh': admin(c => ({ homNay: hom(), sua: c.admin.co('POST lh'), ds: doc(hom()) })),
    'POST /api/admin/lh/hinh': taiHinh,
    'POST /api/admin/lh': admin(c => {
      const b = c.body;
      if (typeof b.ma !== 'string' || !Object.hasOwn(LE, b.ma)) bad('Không có sự kiện này.');
      if (typeof b.bat !== 'boolean') bad('Dữ liệu không hợp lệ');
      const x = { bat: +b.bat, ten: chu(b.ten, 2, 60, 'Tên sự kiện'), loi: chu(b.loi, 2, 240, 'Lời chúc'), tu: ngay(b.tu), den: ngay(b.den), truoc: so(b.truoc), sau: so(b.sau), hinh: coHinh(b.hinh), thutu: nguyen(b.thutu, 0, 999, 'Thứ tự popup') };
      if (!x.tu !== !x.den) bad('Đặt ngày riêng thì điền cả ngày bắt đầu và ngày kết thúc.');
      if (x.tu && (x.den < x.tu || Date.parse(x.den) - Date.parse(x.tu) > 92 * 864e5)) bad('Ngày kết thúc phải từ ngày bắt đầu, tối đa 92 ngày.');
      q('INSERT OR REPLACE INTO le_sk(ma, bat, ten, loi, tu, den, truoc, sau, hinh, thutu) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(b.ma, x.bat, x.ten, x.loi, x.tu, x.den, x.truoc, x.sau, x.hinh, x.thutu);
      audit(c.admin.name, 'Sửa sự kiện lễ', `${x.ten} (${b.ma}): ${x.bat ? 'đang bật' : 'đang tắt'}, ${x.tu ? `ngày riêng ${x.tu} đến ${x.den}` : `tự tính, trước ${x.truoc} sau ${x.sau} ngày`}, ${x.hinh ? 'hình tải lên' : 'hình vẽ sẵn'}. Lời: ${x.loi}`);
      return {};
    }),

    'GET /api/admin/qct': admin(c => { const d = hom(); return { sua: c.admin.co('POST qct'), cho: CHO, lienKet, ds: dsQc().map(x => ({ ...x, bat: !!x.bat, chay: qcDangChay(x, d) })) }; }),
    'POST /api/admin/qct/hinh': taiHinh,
    'POST /api/admin/qct': admin(c => {
      const b = c.body, cu = b.id == null ? null : (Number.isSafeInteger(b.id) && q('SELECT id FROM le_qc WHERE id = ?').get(b.id)) || bad('Không có quảng cáo này.');
      if (typeof b.bat !== 'boolean') bad('Dữ liệu không hợp lệ');
      const x = { ten: chu(b.ten, 2, 60, 'Tiêu đề'), loi: chu(b.loi, 2, 240, 'Lời'), hinh: coHinh(b.hinh), lienket: b.lienket === '' || typeof b.lienket === 'string' && Object.hasOwn(lienKet, b.lienket) ? b.lienket : bad('Liên kết chỉ chọn trong danh sách của trang.'),
        cho: typeof b.cho === 'string' && Object.hasOwn(CHO, b.cho) ? b.cho : bad('Chọn chỗ hiện.'), tu: ngay(b.tu), den: ngay(b.den), thutu: nguyen(b.thutu, 0, 999, 'Thứ tự ưu tiên'), moiNgay: nguyen(b.moiNgay, 1, 10, 'Số lần popup mỗi ngày'), bat: +b.bat };
      if (x.tu && x.den && x.den < x.tu) bad('Ngày kết thúc phải từ ngày bắt đầu.');
      const loiNd = loiNoiDung(`${x.ten}\n${x.loi}`); if (loiNd) bad(loiNd); // cung bo loc voi marketing: khong nham nguoi duoi 18, khong hua tien
      const k = Object.keys(x), v = Object.values(x);
      if (cu) q(`UPDATE le_qc SET ${k.map(n => n + ' = ?').join(', ')} WHERE id = ?`).run(...v, cu.id);
      else { if (q('SELECT COUNT(*) n FROM le_qc').get().n >= QC_TOI_DA) bad(`Tối đa ${QC_TOI_DA} quảng cáo.`); q(`INSERT INTO le_qc(${k.join(', ')}) VALUES(${k.map(() => '?').join(', ')})`).run(...v); }
      audit(c.admin.name, cu ? 'Sửa quảng cáo của trang' : 'Tạo quảng cáo của trang', `${x.ten}: ${CHO[x.cho]}, ${x.bat ? 'đang bật' : 'đang tắt'}, ${x.tu || '...'} đến ${x.den || '...'}, ưu tiên ${x.thutu}, ${x.moiNgay} lần/ngày, liên kết ${x.lienket || 'không'}. Lời: ${x.loi}`);
      return {};
    }),
    'POST /api/admin/qct/xoa': admin(c => {
      const x = (Number.isSafeInteger(c.body.id) && q('SELECT id, ten FROM le_qc WHERE id = ?').get(c.body.id)) || bad('Không có quảng cáo này.');
      q('DELETE FROM le_qc WHERE id = ?').run(x.id); audit(c.admin.name, 'Xóa quảng cáo của trang', x.ten); return {};
    }),
  };
  return {
    routes,
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'index.html' ? d.replace('</head>', '<link rel="stylesheet" href="lehoi.css"></head>').replace('</body>', '<script src="lehoi-web.js"></script></body>')
      : f === 'admin.html' ? d.replace('<a href="index.html">', '<a href="qt-lehoi.html">Sự kiện lễ</a><a href="index.html">').replace('</body>', '<script src="lehoi-qc-quantri.js"></script></body>') : d,
    dong() {},
  };
}
module.exports = { gan };
