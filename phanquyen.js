// Phan quyen quan tri: moi muc cua trang quan tri co toi da ba quyen (xem, sua, duyet), Chu tick cho tung vai tro. phongthu.js goi de chan tung duong API.
// THEM DUONG /api/admin/* MOI: khai vao MUC (Chu giao duoc cho vai khac) hoac CHI_CHU (khong bao gio giao); duong chi co o DEV thi khai o dev/phanquyen-dev.js. Quen khai thi may chu chi cho Chu, va test/phanquyen.test.js bao loi.
// Mot duong nam o nhieu quyen thi co mot trong cac quyen do la goi duoc.
const crypto = require('node:crypto');

const VAI = { chu: 'Chủ', quanly: 'Quản lý', ketoan: 'Kế toán', hotro: 'Hỗ trợ' };
const VIEC = { xem: 'xem', sua: 'sửa', duyet: 'duyệt' };
// Ai dang nhap duoc cung co: viec cua chinh tai khoan minh
const AI_CUNG = ['GET pt', 'POST 2lop/tao', 'POST 2lop/bat', 'POST 2lop/tat', 'POST matkhau', 'POST logout'];
const CONG_KHAI = ['GET me', 'POST login']; // role public trong server.js

// can: quyen o muc khac phai co kem thi muc nay moi dung duoc. chu: viec cua muc nay ma chi Chu lam, chi de hien cho ro.
const m = (ma, nhom, ten, quyen, them) => ({ ma, nhom, ten, quyen, ...them });
const MUC = [
  m('tongquan', 'Người chơi', 'Tổng quan', { xem: ['Số người chơi, số ván và các đèn báo.', 'GET overview'] }),
  m('nguoi', 'Người chơi', 'Người chơi', { xem: ['Danh sách, hồ sơ, số dư và lịch sử của người chơi.', 'GET players', 'GET player', 'GET qt/nguoi', 'GET qt/chitiet'], sua: ['Khóa và mở khóa tài khoản người chơi.', 'POST player/lock'] }),
  m('sodu', 'Người chơi', 'Chip và điểm của người chơi', { sua: ['Cộng, trừ, chuyển chip và điểm. Vẫn bị hạn mức mỗi ngày.', 'POST player/adjust', 'POST qt/chinh', 'POST qt/chuyen'] }, { can: ['nguoi.xem'], chu: 'Xác nhận phần lệch sổ' }),
  m('nghi', 'Người chơi', 'Nghi vấn', { xem: ['Danh sách dấu hiệu ăn gian.', 'GET nghivan'] }),

  m('sukien', 'Trò chơi và quà', 'Sự kiện', { xem: ['Mọi sự kiện, kể cả mã quà, và ai đã nhận.', 'GET config', 'GET qt/sukien', 'GET qt/sukien/nhan'], sua: ['Tạo, sửa, bật tắt, xếp, xóa sự kiện và mã quà.', 'POST promo', 'POST promo/order', 'POST promo/delete', 'POST qt/qc/hinh'] }),
  m('tro', 'Trò chơi và quà', 'Trò chơi', { xem: ['Danh sách trò và số ván. Kèm theo đọc được cấu hình sự kiện, có mã quà.', 'GET config', 'GET plays'], sua: ['Tạm đóng, mở lại, đề xuất trò.', 'POST game', 'POST feature'] }),
  m('mon', 'Trò chơi và quà', 'Đổi thưởng', { xem: ['Các món đổi điểm.', 'GET qt/mon'], sua: ['Thêm, sửa, bật tắt món.', 'POST qt/mon'] }),
  m('qc', 'Trò chơi và quà', 'Quảng cáo', { xem: ['Các quảng cáo và lượt xem.', 'GET qt/qc'], sua: ['Thêm, sửa, bật tắt quảng cáo, tải hình.', 'POST qt/qc', 'POST qt/qc/hinh'] }),
  m('may', 'Trò chơi và quà', 'Tài khoản máy', { xem: ['Danh sách tài khoản máy.', 'GET qt/may'], sua: ['Bật tắt máy và cấp chip cho máy.', 'POST qt/may/bat', 'POST qt/may/cap'] }, { chu: 'Tạo tài khoản máy, đổi cách máy chơi' }),
  m('tile', 'Trò chơi và quà', 'Tỉ lệ trả thưởng', { xem: ['Mức trả đang chạy và lịch sử đổi.', 'GET qt/tile'] }, { chu: 'Đổi mức trả' }),
  m('them', 'Trò chơi và quà', 'Cá bắn và Nổ hũ', { xem: ['Mức của cá bắn và hũ.', 'GET qt/them'] }, { chu: 'Đổi mức cá bắn và hũ' }),
  m('sanh', 'Trò chơi và quà', 'Mức sảnh', { xem: ['Mức cược của từng sảnh.', 'GET qt/sanh'] }, { chu: 'Đổi mức sảnh' }),
  m('phao', 'Trò chơi và quà', 'Pháo bắn cá', { xem: ['Mức của từng loại pháo.', 'GET qt/phao'] }, { chu: 'Đổi mức pháo' }),

  m('baocao', 'Số liệu và an toàn', 'Báo cáo', { xem: ['Báo cáo, đối chiếu sổ, tải CSV, số liệu sự kiện.', 'GET qt/bc', 'GET qt/baocao', 'GET qt/baocao/nguoi', 'GET qt/baocao/csv', 'GET plays', 'GET qt/sukien', 'GET qt/sukien/nhan'], sua: ['Ghi và xóa chi phí.', 'POST qt/phi', 'POST qt/phi/xoa'] }),
  m('nhatky', 'Số liệu và an toàn', 'Nhật ký', { xem: ['Ai đã làm gì trong trang quản trị.', 'GET audit'] }),
  m('canhbao', 'Số liệu và an toàn', 'Cảnh báo', { xem: ['Đọc cảnh báo ở mục Bảo vệ và bấm "Đã xem".', 'POST pt/xem'] }),
];
// Khong giao cho vai nao duoc. Ten nhom hien o trang Phan quyen
const CHI_CHU = [
  ['Quản trị và phân quyền', 'POST pt/vai', 'POST pt/tao', 'POST pt/duoi', 'GET pt/quyen', 'POST pt/vaitro', 'POST pt/vaitro/macdinh', 'POST pt/vaitro/xoa'],
  ['Đổi tỉ lệ trả, cá bắn, nổ hũ, mức sảnh, pháo', 'POST qt/tile', 'POST qt/tile/bang', 'POST qt/tile/xem', 'POST qt/them', 'POST qt/sanh', 'POST qt/phao'],
  ['Tạo tài khoản máy, đổi cách máy chơi, xác nhận lệch sổ', 'POST qt/may/tao', 'POST qt/may/cai', 'POST qt/lech'],
  ['Lỗi trang', 'GET loi'],
  ['Sổ cái', 'GET socai', 'GET socai/nguoi'],
];
// Bon vai co san. Chu sua duoc quyen cua ba vai duoi va dua ve day bat cu luc nao; Chu luon co moi quyen
const MAC_DINH = {
  hotro: 'tongquan.xem nguoi.xem nguoi.sua nghi.xem',
  ketoan: 'tongquan.xem nguoi.xem nghi.xem mon.xem qc.xem may.xem tile.xem them.xem sanh.xem phao.xem baocao.xem baocao.sua nhatky.xem',
  quanly: 'tongquan.xem nguoi.xem nguoi.sua sodu.sua nghi.xem sukien.xem sukien.sua tro.xem tro.sua mon.xem mon.sua qc.xem qc.sua may.xem may.sua tile.xem them.xem sanh.xem phao.xem baocao.xem nhatky.xem canhbao.xem',
};
// Viec nay trong nhat ky chi tra cho Chu: noi ve muc ma vai khac khong xem duoc. Che luc doc, nhat ky van ghi du
const NHAT_KY_CHU = ['Tạo vai trò', 'Sửa vai trò', 'Đưa vai trò về mặc định', 'Xóa vai trò', 'Tạo quản trị', 'Đổi vai trò quản trị', 'Đặt lại mật khẩu quản trị', 'Đăng xuất mọi máy của quản trị', 'Đặt lại mật khẩu'];
const ngan = duong => duong.replace('/api/admin/', '');

// Ten vai tro: vai co san, va vai Chu tu tao (bang vai_tro)
const tenVai = (q, vai) => Object.hasOwn(VAI, vai) ? VAI[vai] : q('SELECT ten FROM vai_tro WHERE ma = ?').get(vai)?.ten;
const cacVai = q => ({ ...VAI, ...Object.fromEntries(q('SELECT ma, ten FROM vai_tro ORDER BY id').all().filter(r => !Object.hasOwn(VAI, r.ma)).map(r => [r.ma, r.ten])) });
const khoaTen = ten => ten.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]/g, ''); // chi con chu va so khong dau: "Chu", "Chủ.", "quan ly" deu trung vai co san (ma vai co san cung o dang nay)
const TEN_VAI = /^[a-zA-ZÀ-ÃÈ-ÊÌÍÒ-ÕÙÚÝà-ãè-êìíò-õùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ0-9 .,()&+/-]{2,30}$/; // chu Viet va vai dau cau: khong the dat ten bang chu trong giong nhu nhung khac ma
const nhinTen = ten => khoaTen(ten).replace(/[l1]/g, 'i').replace(/0/g, 'o'); // chu nhin giong nhau: "Quản Iý", "Quản 1ý" trung "Quản lý"
const timVai = (q, s) => Object.hasOwn(VAI, s) ? s : Object.keys(VAI).find(k => khoaTen(VAI[k]) === khoaTen(s)) ?? q('SELECT ma, ten FROM vai_tro').all().find(r => r.ma === s || khoaTen(s) && khoaTen(r.ten) === khoaTen(s))?.ma; // dong lenh --vai-tro: ma hoac ten vai
const taoBang = db => db.exec('CREATE TABLE IF NOT EXISTS vai_tro(id INTEGER PRIMARY KEY AUTOINCREMENT, ma TEXT NOT NULL UNIQUE, ten TEXT NOT NULL, khoa TEXT NOT NULL UNIQUE, quyen TEXT, ver INTEGER NOT NULL, luc INTEGER NOT NULL)'); // quyen NULL: vai co san dang theo mac dinh

// Mot bang quyen: phan LIVE o tren, cong phan cua DEV (dev/phanquyen-dev.js) khi co
function tao({ MUC: mucThem = [], AI_CUNG: cungThem = [], NHAT_KY_CHU: nkThem = [], CHI_CHU: chuThem = [], MAC_DINH: mdThem = {}, THEO_BODY: theoBody = {}, LIEN_KET: lienKetCan = {}, HAN_MUC_THEM: hanMucThem = '' } = {}) {
  const muc = [...MUC, ...mucThem], chiChu = [...CHI_CHU, ...chuThem], macDinh = Object.fromEntries(Object.entries(MAC_DINH).map(([k, v]) => [k, new Set(`${v} ${mdThem[k] ?? ''}`.trim().split(' '))]));
  const aiCung = [...AI_CUNG, ...cungThem], nhatKyChu = [...NHAT_KY_CHU, ...nkThem];
  const QUYEN = new Map(), DUONG = new Map(); // 'nguoi.xem' -> muc; 'GET player' -> [quyen nao mo duoc]
  for (const x of muc) for (const [v, [, ...ds]] of Object.entries(x.quyen)) { QUYEN.set(`${x.ma}.${v}`, x); for (const d of ds) DUONG.set(d, [...DUONG.get(d) ?? [], `${x.ma}.${v}`]); }

  // ds: bo quyen cua mot vai, null la vai khong co that (khong duoc gi)
  function mo(ds, duong, body) {
    if (!ds) return false; const d = ngan(duong); if (aiCung.includes(d)) return true;
    return !!DUONG.get(d)?.some(k => ds.has(k)) && (!body || !Object.hasOwn(theoBody, d) || ds.has(theoBody[d](body)));
  }
  const cacDuong = ds => ds ? [...aiCung, ...[...DUONG.keys()].filter(d => mo(ds, d))] : [];
  const goc = vai => Object.hasOwn(macDinh, vai) ? macDinh[vai] : null;

  // Doc lai co so du lieu moi lan hoi: Chu vua doi la lenh ke tiep cua phien dang mo theo quyen moi
  const nho = new Map();
  function boQuyen(q, vai) {
    if (typeof vai !== 'string') return null;
    const r = q('SELECT quyen FROM vai_tro WHERE ma = ?').get(vai); if (!r || r.quyen === null && goc(vai)) return goc(vai);
    if (!nho.has(r.quyen)) { let ds = []; try { ds = JSON.parse(r.quyen); } catch {} if (nho.size > 200) nho.clear(); nho.set(r.quyen, new Set(Array.isArray(ds) ? ds.filter(k => QUYEN.has(k)) : [])); }
    return nho.get(r.quyen);
  }
  const duocLam = (q, vai, duong, body) => vai === 'chu' || mo(boQuyen(q, vai), duong, body);
  const quyenCua = (q, vai) => vai === 'chu' ? undefined : cacDuong(boQuyen(q, vai)); // gui cho trang de an nut; quyen that van kiem o phongthu.js truoc()
  const lienKet = (q, vai) => Object.keys(lienKetCan).filter(u => duocLam(q, vai, lienKetCan[u])); // cac trang qt-*.html vai nay mo duoc
  // Ten cac quan tri lam duoc viec nay. Mot trang co the hoi cho tung nguoi choi: nho lai trong cung mot yeu cau (yeu cau chay lien mot mach nen het mach thi quen)
  let nhoCo = null;
  function nguoiCo(q, duong) {
    if (!nhoCo) { nhoCo = new Map(); queueMicrotask(() => { nhoCo = null; }); }
    if (!nhoCo.has(q)) nhoCo.set(q, {});
    return [...nhoCo.get(q)[duong] ??= q('SELECT name, vai FROM admins ORDER BY name').all().filter(a => duocLam(q, a.vai, duong)).map(a => a.name)];
  }
  const chuQuyen = ds => muc.map(x => [x.ten, Object.keys(x.quyen).filter(v => ds.has(`${x.ma}.${v}`)).map(v => VIEC[v])]).filter(([, v]) => v.length).map(([t, v]) => `${t} (${v.join(', ')})`).join('; ') || 'không có quyền nào';

  // Duong cho trang Phan quyen, chi Chu goi duoc (CHI_CHU)
  function gan({ q, audit, admin, reason, bad, bao }) {
    const dong = ma => q('SELECT * FROM vai_tro WHERE ma = ?').get(ma), coSan = ma => Object.hasOwn(macDinh, ma);
    function docTen(v) {
      const ten = typeof v === 'string' ? v.normalize('NFKC').trim().replace(/ +/g, ' ') : '';
      if (!TEN_VAI.test(ten) || !/[a-z]/.test(khoaTen(ten))) bad('Tên vai trò từ 2 đến 30 ký tự, chỉ gồm chữ tiếng Việt, số, dấu cách và các dấu . , ( ) & + / -'); return ten;
    }
    function docQuyen(v) {
      if (!Array.isArray(v) || v.length > QUYEN.size || v.some(k => typeof k !== 'string' || !QUYEN.has(k))) bad('Có quyền không hợp lệ hoặc chỉ dành cho Chủ.');
      const ds = new Set(v);
      for (const k of ds) { const x = QUYEN.get(k); for (const c of [...x.quyen.xem ? [`${x.ma}.xem`] : [], ...x.can ?? []]) if (!ds.has(c)) bad(`Quyền ở mục ${x.ten} cần kèm quyền xem ${QUYEN.get(c).ten}.`); }
      return ds;
    }
    // Vai dang sua: phai dung ban nguoi do dang nhin, de hai Chu khong de len nhau
    function layVai(c) {
      const { ma, ver } = c.body, r = typeof ma === 'string' ? dong(ma) : null;
      if (ma === 'chu') bad('Vai trò Chủ luôn có mọi quyền, không sửa hay xóa được.', 403);
      if (!r && !(typeof ma === 'string' && coSan(ma))) bad('Không có vai trò này.', 404);
      if (ver !== (r?.ver ?? 0)) bad('Vai trò này vừa được sửa ở nơi khác. Tải lại trang rồi làm lại.', 409);
      return { ma, ten: r?.ten ?? VAI[ma], ver, cu: boQuyen(q, ma) };
    }
    function ghi(c, viec, ma, ten, tenCu, cu, moi, lydo) {
      const them = [...moi].filter(k => !cu.has(k)), bot = [...cu].filter(k => !moi.has(k));
      audit(c.admin.name, viec, `${tenCu !== ten ? `${tenCu} → ` : ''}${ten} (${ma}). Trước: ${chuQuyen(cu)}. Sau: ${chuQuyen(moi)}. Thêm: ${them.length ? chuQuyen(new Set(them)) : 'không'}. Bỏ: ${bot.length ? chuQuyen(new Set(bot)) : 'không'}. Lý do: ${lydo}`);
      if (them.length) bao(`doi_quyen:${ma}:${dong(ma)?.ver ?? 0}`, false, `${c.admin.name} vừa thêm quyền cho vai trò ${ten}: ${chuQuyen(new Set(them))}.`);
    }
    function luu(ma, ten, quyen) {
      q('INSERT INTO vai_tro(ma, ten, khoa, quyen, ver, luc) VALUES(?, ?, ?, ?, 1, ?) ON CONFLICT(ma) DO UPDATE SET ten = excluded.ten, khoa = excluded.khoa, quyen = excluded.quyen, ver = ver + 1, luc = excluded.luc').run(ma, ten, khoaTen(ten), quyen && JSON.stringify([...quyen]), Date.now());
    }
    const routes = {
      'GET /api/admin/pt/quyen': admin(() => {
        const dem = Object.fromEntries(q('SELECT vai, COUNT(*) n FROM admins GROUP BY vai').all().map(x => [x.vai, x.n]));
        return {
          muc: muc.map(x => ({ ma: x.ma, nhom: x.nhom, ten: x.ten, chu: x.chu, can: x.can, quyen: Object.fromEntries(Object.entries(x.quyen).map(([v, [mota]]) => [v, mota])) })),
          chiChu: chiChu.map(([ten]) => ten),
          vaiTro: Object.entries(cacVai(q)).map(([ma, ten]) => { const r = dong(ma), chu = ma === 'chu'; return { ma, ten, coSan: chu || coSan(ma), macDinh: !chu && coSan(ma) && (r?.quyen ?? null) === null, ver: r?.ver ?? 0, nguoi: dem[ma] ?? 0, quyen: chu ? null : [...boQuyen(q, ma)] }; }),
        };
      }),
      // Khong gui ma la tao moi
      'POST /api/admin/pt/vaitro': admin(c => {
        const moi = c.body.ma === undefined, v = moi ? { ma: `vt_${crypto.randomBytes(6).toString('hex')}`, cu: new Set() } : layVai(c), lydo = reason(c), quyen = docQuyen(c.body.quyen), ten = !moi && coSan(v.ma) ? v.ten : docTen(c.body.ten);
        if (moi && q('SELECT COUNT(*) n FROM vai_tro').get().n >= 50) bad('Đã có quá nhiều vai trò, hãy xóa bớt.');
        if (!coSan(v.ma) && ([...Object.keys(VAI), ...Object.entries(cacVai(q)).filter(([ma]) => ma !== v.ma).map(([, t]) => t)].some(t => nhinTen(t) === nhinTen(ten)))) bad('Đã có vai trò tên này.', 409);
        if (!coSan(v.ma) && /(^|[^a-z])chu(?![a-z])/.test(ten.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase())) bad('Tên vai trò không được có chữ Chủ.', 409);
        luu(v.ma, ten, quyen); ghi(c, moi ? 'Tạo vai trò' : 'Sửa vai trò', v.ma, ten, v.ten ?? ten, v.cu, quyen, lydo);
        return { ma: v.ma };
      }),
      'POST /api/admin/pt/vaitro/macdinh': admin(c => {
        const v = layVai(c), lydo = reason(c); if (!coSan(v.ma)) bad('Chỉ vai trò có sẵn mới có quyền mặc định.');
        luu(v.ma, v.ten, null); ghi(c, 'Đưa vai trò về mặc định', v.ma, v.ten, v.ten, v.cu, macDinh[v.ma], lydo); return {};
      }),
      'POST /api/admin/pt/vaitro/xoa': admin(c => {
        const v = layVai(c), lydo = reason(c); if (coSan(v.ma)) bad('Không xóa được vai trò có sẵn.');
        const ai = q('SELECT name FROM admins WHERE vai = ? ORDER BY name').all(v.ma).map(a => a.name);
        if (ai.length) bad(`Còn ${ai.length} người đang giữ vai trò này: ${ai.slice(0, 5).join(', ')}${ai.length > 5 ? '...' : ''}. Đổi vai trò của họ trước.`, 409);
        q('DELETE FROM vai_tro WHERE ma = ?').run(v.ma); ghi(c, 'Xóa vai trò', v.ma, v.ten, v.ten, v.cu, new Set(), lydo); return {};
      }),
    };
    return { routes, vuaSua: vai => q('SELECT luc FROM vai_tro WHERE ma = ?').get(vai)?.luc > Date.now() - 864e5 };
  }
  return { hanMucThem, muc, chiChu, aiCung, nhatKyChu, macDinh, QUYEN, DUONG, lienKetCan, mo, goc, cacDuong, duocLam, quyenCua, lienKet, nguoiCo, gan };
}
let phanDev = null; const napDev = x => { phanDev = x; }; // dev.js goi, ma LIVE khong tro toi tep DEV nao
const kho = {}, bang = laDev => { if (laDev && !phanDev) throw new Error('Chưa nạp bảng quyền của bản DEV.'); return kho[+!!laDev] ??= tao(laDev ? phanDev : {}); };
module.exports = { VAI, AI_CUNG, CONG_KHAI, m, bang, napDev, tenVai, cacVai, timVai, taoBang };
