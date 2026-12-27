// Su kien le (Tet Tay, Tet Ta, 30/4, 1/5, 2/9, Trung Thu, Giang Sinh): hinh, loi chuc, hien o sanh, popup, bang quang cao va hang chu chay. CHI ban DEV.
// Kem quang cao cua chinh trang (popup, bang o sanh), khac quang cao doi tac o quantri.js: khong tinh tien, chi dem luot bam.
// Chi trang tri va thong bao: KHONG phat chip, diem hay luot quay, khong dung toi vi. Phan thuong cua su kien van o muc Su kien san co (CFG.promos).
// Hinh, hinh dong, video tai len: lehoi-tep.js. Lien ket: muc trong trang hoac https ben ngoai.
const crypto = require('node:crypto'), { LE, khoang } = require('./lehoi-lich.js'), { taoKho, MB } = require('./lehoi-tep.js'), { dangKhoa } = require('./dev/gioihan.js'), { loiNoiDung } = require('./marketing.js'), PT = require('./phongthu.js');
const TEP = Object.fromEntries(['lehoi-web.js', 'lehoi.css', 'lehoi-truong.js', 'lehoi-qc-quantri.js', 'qt-lehoi.html', 'qt-lehoi.js', 'giuchu.js'].map(f => ['/' + f, f]));
const QC_TOI_DA = 100, BIA_TOI_DA = MB; // hinh bia tai truoc nen phai nhe
// Lien ket trong trang ma quang cao duoc tro toi: danh sach co dinh, khong nhan dia chi tu go
const MUC_SANH = { 'open:promo': 'Sự kiện', 'open:spin': 'Vòng quay', 'open:shop': 'Đổi chip', 'open:checkin': 'Điểm danh' };
const TRANG_TRONG = { 'page:minhbach.html': 'Tỉ lệ trả công khai', 'page:hotro.html': 'Trợ giúp', 'page:gioithieu.html': 'Mã giới thiệu', 'page:naprut.html': 'Nạp, rút, VIP (giả lập)', 'page:cuahang.html': 'Cửa hàng chip (mô phỏng)' };
const CHO = { bang: 'Bảng quảng cáo ở sảnh', popup: 'Popup', ca: 'Cả hai' };

function gan({ store, Err, admin, pub, playerOf }) {
  const { GAMES } = require('./server.js'), lienKet = { ...MUC_SANH, ...TRANG_TRONG, ...Object.fromEntries(GAMES.map(g => [`game:${g.id}`, `Trò: ${g.name}`])) };
  const { db, q, audit } = store, bad = m => { throw new Err(400, m); }, hom = () => new Date().toLocaleDateString('sv');
  // Cot khac voi ma dang chay (ke ca khi mo bang ban ma cu) thi tao bang moi. Bang cu con dong thi doi ten de giu lai, khong xoa: xem o <ten>_cu_<luc>.
  const bang = (ten, cot) => {
    const co = q('SELECT name FROM pragma_table_info(?)').all(ten).map(x => x.name);
    if (co.length && co.join() !== cot.map(c => c.split(' ')[0]).join()) {
      const giu = q(`SELECT 1 FROM ${ten} LIMIT 1`).get() && `${ten}_cu_${Date.now()}`; db.exec(giu ? `ALTER TABLE ${ten} RENAME TO ${giu}` : `DROP TABLE ${ten}`);
      console.log(`[DEV] Bảng ${ten} đổi cột: đã tạo lại.${giu ? ` Dữ liệu cũ giữ ở bảng ${giu}.` : ''}`);
    }
    db.exec(`CREATE TABLE IF NOT EXISTS ${ten}(${cot.join(', ')})`);
  };
  const chu_ = 'TEXT NOT NULL', so_ = 'INTEGER NOT NULL';
  bang('le_sk', ['ma TEXT PRIMARY KEY', `bat ${so_}`, `ten ${chu_}`, `loi ${chu_}`, `tu ${chu_}`, `den ${chu_}`, `truoc ${so_}`, `sau ${so_}`, `hinh ${chu_}`, `thutu ${so_}`, `bia ${chu_}`, `lienket ${chu_}`, `nut ${chu_}`, 'bam INTEGER NOT NULL DEFAULT 0']);
  bang('le_qc', ['id INTEGER PRIMARY KEY AUTOINCREMENT', `ten ${chu_}`, `loi ${chu_}`, `hinh ${chu_}`, `lienket ${chu_}`, `cho ${chu_}`, `tu ${chu_}`, `den ${chu_}`, `thutu ${so_}`, `moiNgay ${so_}`, `bat ${so_}`, `bia ${chu_}`, `nut ${chu_}`, 'bam INTEGER NOT NULL DEFAULT 0']);
  const kho = taoKho({ store, Err });
  // Chua luu lan nao thi la mau: TAT
  const doc = homNay => {
    const luu = new Map(q('SELECT * FROM le_sk').all().map(x => [x.ma, x]));
    return Object.entries(LE).map(([ma, l]) => {
      const x = luu.get(ma) ?? { bat: 0, ten: l.ten, loi: l.loi, tu: '', den: '', truoc: l.truoc, sau: l.sau, hinh: '', thutu: 10, bia: '', lienket: '', nut: '', bam: 0 }, k = khoang(ma, homNay, x);
      return { ...x, ma, bat: !!x.bat, tenMau: l.ten, loiMau: l.loi, chay: k, dangHien: !!x.bat && k.tu <= homNay && homNay <= k.den };
    });
  };
  const ngay = v => v === '' || typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v ? v : bad('Ngày không hợp lệ.');
  const chu = (v, min, max, ten) => { const s = typeof v === 'string' ? v.normalize('NFC').replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ').trim() : ''; return s.length >= min && s.length <= max ? s : bad(`${ten} từ ${min} đến ${max} ký tự.`); };
  const so = v => Number.isInteger(v) && v >= 0 && v <= 30 ? v : bad('Số ngày hiện trước và sau từ 0 đến 30.');
  const nguyen = (v, min, max, ten) => Number.isInteger(v) && v >= min && v <= max ? v : bad(`${ten} từ ${min} đến ${max}.`);
  // Tep chinh: hinh, hinh dong hay video. Hinh bia: hinh tinh nhe
  const coTep = v => v === '' || kho.co(v) ? v : bad('Tệp chưa được tải lên.');
  const coBia = v => { if (v === '') return v; const x = typeof v === 'string' && kho.lay(v); return x && x.loai === 'anh' && x.byte <= BIA_TOI_DA ? v : bad('Hình bìa phải là hình tĩnh, tối đa 1 MB.'); };
  const coLienKet = v => {
    if (v === '' || typeof v === 'string' && Object.hasOwn(lienKet, v)) return v;
    const sai = () => bad('Liên kết là một mục trong trang, hoặc địa chỉ bắt đầu bằng https://');
    if (typeof v !== 'string' || v.length > 500 || !/^https:\/\//i.test(v) || /[\s\p{Cc}\p{Cf}\\<>"'`]/u.test(v)) sai();
    let u; try { u = new URL(v); } catch { sai(); }
    return u.protocol === 'https:' && !u.username && !u.password && u.hostname.includes('.') ? u.href : sai();
  };
  const chuNut = v => { const s = typeof v === 'string' ? v.normalize('NFC').replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ').trim() : bad('Chữ nút không hợp lệ.'); return s.length <= 30 ? s : bad('Chữ nút tối đa 30 ký tự.'); };
  // Them loai tep chinh cho trinh duyet. Tep da mat khoi dia thi coi nhu chua co: sanh dung hinh ve san
  const kem = x => { const t = kho.lay(x.hinh); return { ...x, hinh: t ? x.hinh : '', bia: kho.lay(x.bia) ? x.bia : '', loai: t?.loai ?? '' }; };
  const dungTep = () => new Set(['le_sk', 'le_qc'].flatMap(b => q(`SELECT hinh, bia FROM ${b}`).all().flatMap(x => [x.hinh, x.bia])).filter(Boolean));
  const tranMb = () => Object.fromEntries(Object.entries(kho.tran()).map(([k, v]) => [k, v / MB]));
  const qcDangChay = (x, d) => !!x.bat && (!x.tu || x.tu <= d) && (!x.den || d <= x.den);
  const dsQc = () => q('SELECT * FROM le_qc ORDER BY thutu, id').all();
  const raSk = x => kem({ ma: x.ma, ten: x.ten, loi: x.loi, hinh: x.hinh, bia: x.bia, lienket: x.lienket, nut: x.nut, thutu: x.thutu, tenRieng: x.ten !== x.tenMau, loiRieng: x.loi !== x.loiMau, tu: x.chay.tu, den: x.chay.den });
  const raQc = ({ bat, bam, ...x }) => kem(x);
  // Dem bam: nhu quang cao doi tac, moi nguoi xem tinh mot lan moi gio cho moi muc; dau nguoi xem bam voi muoi ngau nhien, chi nam trong bo nho
  // Khach chua dang nhap doi User-Agent la thanh nguoi moi: them tran 10 luot moi gio cho moi mang
  const daBam = new Map(), tranMang = new Map(); let muoi; // muoi sinh khi can: rut so ngau nhien luc dung may chu lam lech day so cua bo thu (test/trontien.test.js)
  const tep = { role: 'admin', max: 0, luong: true, fn: c => kho.nhan(c) };
  const routes = {
    // Nguoi choi: chi dip dang bat va dang trong khoang ngay. Nguoi dang tu khoa cuoc khong nhan loi moi nao
    'GET /api/lh': pub(0, c => {
      const p = playerOf(c);
      if (p && dangKhoa(q, p.id)) return { ds: [], qc: [] };
      const d = hom();
      // tenRieng, loiRieng: chu do quan tri go, bo dich khong dung toi
      return {
        ds: doc(d).filter(x => x.dangHien).map(raSk),
        qc: dsQc().filter(x => qcDangChay(x, d)).map(raQc),
      };
    }),
    'GET /api/le/tep': pub(0, c => kho.phat(c)),
    'POST /api/lh/bam': pub(256, c => {
      const k = c.body.khoa, m = typeof k === 'string' && /^qc([1-9]\d{0,8})$/.exec(k), x = m ? q('SELECT * FROM le_qc WHERE id = ?').get(+m[1]) : typeof k === 'string' && Object.hasOwn(LE, k) ? doc(hom()).find(y => y.ma === k) : null;
      if (!x || !(m ? qcDangChay(x, hom()) : x.dangHien)) return { n: 0 };
      const n = Date.now(), pid = playerOf(c)?.id, mang = PT.mang(c.ip), dau = s => crypto.createHmac('sha256', muoi ??= crypto.randomBytes(16)).update(`${k}|${s}`).digest('base64url').slice(0, 16), ai = dau(pid ?? `${mang}|${c.req.headers['user-agent']}`);
      if (daBam.size > 1e5) daBam.clear(); if (tranMang.size > 1e5) tranMang.clear(); if (daBam.get(ai) > n) return { n: 0 };
      if (pid == null) { const nha = dau(mang); let t = tranMang.get(nha); if (!t || t.het <= n) tranMang.set(nha, t = { n: 0, het: n + 36e5 }); if (t.n >= 10) return { n: 0 }; t.n++; }
      daBam.set(ai, n + 36e5);
      if (m) q('UPDATE le_qc SET bam = bam + 1 WHERE id = ?').run(x.id); else q('UPDATE le_sk SET bam = bam + 1 WHERE ma = ?').run(k);
      return { n: 1 };
    }),
    'GET /api/admin/lh': admin(c => ({ homNay: hom(), sua: c.admin.co('POST lh'), lienKet, tran: tranMb(), ds: doc(hom()).map(kem) })),
    // Xem truoc dung nhu nguoi choi thay (sanh mo voi ?xemtruoc=), du muc dang tat hay ngoai ngay
    'GET /api/admin/lh/xem': admin(c => { const x = doc(hom()).find(y => y.ma === c.query.get('ma')) || bad('Không có sự kiện này.'); return { ds: [raSk(x)], qc: [] }; }),
    'POST /api/admin/lh/tep': tep,
    'POST /api/admin/lh': admin(c => {
      const b = c.body;
      if (typeof b.ma !== 'string' || !Object.hasOwn(LE, b.ma)) bad('Không có sự kiện này.');
      if (typeof b.bat !== 'boolean') bad('Dữ liệu không hợp lệ');
      const x = { bat: +b.bat, ten: chu(b.ten, 2, 60, 'Tên sự kiện'), loi: chu(b.loi, 2, 240, 'Lời chúc'), tu: ngay(b.tu), den: ngay(b.den), truoc: so(b.truoc), sau: so(b.sau), hinh: coTep(b.hinh), thutu: nguyen(b.thutu, 0, 999, 'Thứ tự popup'), bia: coBia(b.bia), lienket: coLienKet(b.lienket), nut: chuNut(b.nut) };
      if (!x.tu !== !x.den) bad('Đặt ngày riêng thì điền cả ngày bắt đầu và ngày kết thúc.');
      if (x.tu && (x.den < x.tu || Date.parse(x.den) - Date.parse(x.tu) > 92 * 864e5)) bad('Ngày kết thúc phải từ ngày bắt đầu, tối đa 92 ngày.');
      const loiNd = loiNoiDung(`${x.ten}\n${x.loi}\n${x.nut}`); if (loiNd) bad(loiNd);
      const k = Object.keys(x); q(`INSERT INTO le_sk(ma, ${k.join(', ')}) VALUES(?, ${k.map(() => '?').join(', ')}) ON CONFLICT(ma) DO UPDATE SET ${k.map(n => `${n} = excluded.${n}`).join(', ')}`).run(b.ma, ...Object.values(x)); // giu so dem bam
      audit(c.admin.name, 'Sửa sự kiện lễ', `${x.ten} (${b.ma}): ${x.bat ? 'đang bật' : 'đang tắt'}, ${x.tu ? `ngày riêng ${x.tu} đến ${x.den}` : `tự tính, trước ${x.truoc} sau ${x.sau} ngày`}, ${x.hinh ? 'tệp tải lên' : 'hình vẽ sẵn'}, liên kết ${x.lienket || 'không'}. Lời: ${x.loi}`);
      return {};
    }),

    'GET /api/admin/qct': admin(c => {
      const d = hom(), thua = kho.thua(dungTep());
      return { sua: c.admin.co('POST qct'), chuKho: c.admin.co('POST qct/tran'), cho: CHO, lienKet, tran: tranMb(), kho: { dung: kho.tong(), thua: thua.length, byteThua: thua.reduce((s, x) => s + x.byte, 0) }, ds: dsQc().map(x => ({ ...kem(x), bat: !!x.bat, chay: qcDangChay(x, d) })) };
    }),
    'GET /api/admin/qct/xem': admin(c => { const x = q('SELECT * FROM le_qc WHERE id = ?').get(+c.query.get('id') || 0) || bad('Không có quảng cáo này.'); return { ds: [], qc: [raQc(x)] }; }),
    'POST /api/admin/qct/tep': tep,
    'POST /api/admin/qct/don': admin(c => {
      const ds = kho.thua(dungTep()), byte = ds.reduce((s, x) => s + x.byte, 0);
      kho.don(ds); audit(c.admin.name, 'Dọn tệp quảng cáo của trang', `${ds.length} tệp, ${Math.round(byte / MB * 10) / 10} MB`);
      return { so: ds.length, byte };
    }),
    'POST /api/admin/qct/tran': admin(c => {
      const o = kho.datTran(c.body);
      audit(c.admin.name, 'Đổi trần dung lượng tệp quảng cáo', Object.entries(o).map(([k, v]) => `${k} ${v / MB} MB`).join(', '));
      return {};
    }),
    'POST /api/admin/qct': admin(c => {
      const b = c.body, cu = b.id == null ? null : (Number.isSafeInteger(b.id) && q('SELECT id FROM le_qc WHERE id = ?').get(b.id)) || bad('Không có quảng cáo này.');
      if (typeof b.bat !== 'boolean') bad('Dữ liệu không hợp lệ');
      const x = { ten: chu(b.ten, 2, 60, 'Tiêu đề'), loi: chu(b.loi, 2, 240, 'Lời'), hinh: coTep(b.hinh), bia: coBia(b.bia), lienket: coLienKet(b.lienket), nut: chuNut(b.nut),
        cho: typeof b.cho === 'string' && Object.hasOwn(CHO, b.cho) ? b.cho : bad('Chọn chỗ hiện.'), tu: ngay(b.tu), den: ngay(b.den), thutu: nguyen(b.thutu, 0, 999, 'Thứ tự ưu tiên'), moiNgay: nguyen(b.moiNgay, 1, 10, 'Số lần popup mỗi ngày'), bat: +b.bat };
      if (x.tu && x.den && x.den < x.tu) bad('Ngày kết thúc phải từ ngày bắt đầu.');
      const loiNd = loiNoiDung(`${x.ten}\n${x.loi}\n${x.nut}`); if (loiNd) bad(loiNd); // cung bo loc voi marketing: khong nham nguoi duoi 18, khong hua tien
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
      : f === 'admin.html' ? d.replace('<a href="index.html">', '<a href="qt-lehoi.html">Sự kiện lễ</a><a href="index.html">').replace('</body>', '<script src="giuchu.js"></script><script src="lehoi-truong.js"></script><script src="lehoi-qc-quantri.js"></script></body>') : d,
    dong() {},
  };
}
module.exports = { gan };
