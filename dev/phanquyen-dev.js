// Phan quyen cac muc chi co o ban DEV, noi them vao phanquyen.js (doc cach khai o do). Goi LIVE khong chep tep nay.
const { m } = require('../phanquyen.js');
const MUC = [
  m('duyetlon', 'Số liệu và an toàn', 'Lệnh lớn chờ duyệt', { duyet: ['Duyệt lệnh lớn do người khác xin. Phải có cả quyền làm chính lệnh đó, và không ai tự duyệt lệnh của mình.', 'POST pt/duyet'] }),

  m('phat', 'Bản DEV', 'Phát chip', { xem: ['Mức phát, thống kê, ước tính.', 'GET phat', 'GET phat/bc', 'POST phat/uoc'], sua: ['Đổi mức phát, hủy hẹn đổi mức.', 'POST phat', 'POST phat/huy'] }),
  m('hotro', 'Bản DEV', 'Hỗ trợ', { xem: ['Phiếu của người chơi, mẫu trả lời, báo cáo.', 'GET ht', 'GET ht/phieu', 'GET ht/mau', 'GET ht/baocao'], sua: ['Trả lời, giao việc, đổi trạng thái phiếu.', 'POST ht/traloi', 'POST ht/sua'] }),
  m('htmau', 'Bản DEV', 'Mẫu trả lời hỗ trợ', { sua: ['Sửa mẫu trả lời, nạp phiếu mẫu.', 'POST ht/mau', 'POST ht/phieumau'] }, { can: ['hotro.xem'] }),
  m('cuahang', 'Bản DEV', 'Cửa hàng (mô phỏng)', { xem: ['Sổ đơn và đối soát.', 'GET ch'], sua: ['Khóa mua của người chơi. Không mở khóa được.', 'POST ch/khoa'], duyet: ['Giao hoặc hủy đơn chờ, hoàn đơn, mở khóa mua.', 'POST ch/cho', 'POST ch/hoan', 'POST ch/khoa'] }, { chu: 'Đổi gói chip' }),
  m('naprut', 'Bản DEV', 'Nạp, rút, VIP (giả lập)', { xem: ['Giao dịch nạp, lệnh rút, hạng VIP.', 'GET nr'], sua: ['Tài khoản nhận giả, nhân viên phụ trách VIP.', 'POST nr/tk', 'POST nr/vip'], duyet: ['Gán, cộng tay, từ chối giao dịch nạp; duyệt lệnh rút.', 'POST nr/gan', 'POST nr/cong', 'POST nr/tuchoi', 'POST nr/rut'] }, { chu: 'Đổi tỉ giá và mức, tạo thẻ cào' }),
  m('marketing', 'Bản DEV', 'Marketing (mô phỏng)', { xem: ['Chiến dịch, nước được duyệt, số theo ngày.', 'GET mk'], sua: ['Tạo, bật tắt, xóa chiến dịch, nhập số, bỏ duyệt nước.', 'POST mk/cd', 'POST mk/bat', 'POST mk/xoa', 'POST mk/ngay', 'POST mk/mau', 'POST mk/nuoc'] }, { chu: 'Duyệt nước được chạy' }),
];
const CHI_CHU = [
  ['Đầu tư mô phỏng', 'GET dt', 'POST dt/cau', 'POST dt/day', 'POST dt/goi', 'POST dt/xem'],
  ['Giới thiệu và hoa hồng', 'GET gt', 'GET gt/cay', 'GET gt/so', 'POST gt/cau', 'POST gt/chot', 'POST gt/gan', 'POST gt/khoa', 'POST gt/xem'],
  ['Mã khuyến mãi đại lý', 'GET km', 'GET km/ma', 'GET km/nk', 'POST km/bo', 'POST km/daily', 'POST km/khoa', 'POST km/tao'],
  ['Khôi phục mật khẩu của người chơi', 'GET kp', 'POST kp/mo', 'POST kp/xu'],
  ['Nhiều tài khoản', 'GET datk', 'GET datk/nghi', 'POST datk/khoa'],
  ['Bàn bài và ép bài', 'GET ban/ds', 'GET ban/xem', 'POST ban/che', 'POST ban/dat', 'POST ban/nuoc', 'POST ban/ra', 'POST ban/rut', 'POST ban/vao'],
  ['Cấp máy', 'GET maycap', 'POST maycap/dat', 'POST maycap/datlai', 'POST maycap/hoc'],
  ['Mở lại nhận cược, so kỳ và dự báo', 'GET dungcuoc', 'POST dungcuoc/mo', 'GET qt/bc/kytinh'],
  ['Gói chip, tỉ giá và thẻ cào giả lập', 'POST ch/goi', 'POST nr/cau', 'POST nr/the'],
];
const MAC_DINH = {
  hotro: 'hotro.xem hotro.sua cuahang.xem cuahang.sua naprut.xem naprut.duyet',
  ketoan: 'phat.xem cuahang.xem naprut.xem marketing.xem',
  quanly: 'duyetlon.duyet phat.xem phat.sua hotro.xem hotro.sua htmau.sua cuahang.xem cuahang.sua cuahang.duyet naprut.xem naprut.sua naprut.duyet marketing.xem marketing.sua',
};
// Mot duong lam hai viec khac quyen nhau: xem them noi dung lenh
const THEO_BODY = { 'POST ch/khoa': b => b.khoa === false ? 'cuahang.duyet' : 'cuahang.sua' };
// Lien ket qt-*.html o trang quan tri: hien cho ai doc duoc duong nay
const LIEN_KET = { 'qt-hotro.html': 'GET ht', 'qt-cuahang.html': 'GET ch', 'qt-naprut.html': 'GET nr', 'qt-marketing.html': 'GET mk', 'qt-khoiphuc.html': 'GET kp', 'qt-datk.html': 'GET datk', 'qt-dautu.html': 'GET dt', 'qt-gioithieu.html': 'GET gt', 'qt-khuyenmai.html': 'GET km' };
module.exports = { MUC, CHI_CHU, MAC_DINH, THEO_BODY, LIEN_KET };
