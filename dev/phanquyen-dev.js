// Phan quyen cac muc chi co o ban DEV, noi them vao phanquyen.js (doc cach khai o do). Goi LIVE khong chep tep nay.
const { m } = require('../phanquyen.js');
const MUC = [
  m('duyetlon', 'Số liệu và an toàn', 'Lệnh lớn chờ duyệt', { duyet: ['Duyệt lệnh lớn do người khác xin. Phải có cả quyền làm chính lệnh đó, và chỉ Chủ được tự duyệt lệnh của mình.', 'POST pt/duyet'] }),

  m('phat', 'Bản DEV', 'Phát chip', { xem: ['Mức phát, thống kê, ước tính.', 'GET phat', 'GET phat/bc', 'POST phat/uoc'], sua: ['Đổi mức phát, hủy hẹn đổi mức.', 'POST phat', 'POST phat/huy'] }),
  m('hotro', 'Bản DEV', 'Hỗ trợ', { xem: ['Phiếu của người chơi, mẫu trả lời, báo cáo.', 'GET ht', 'GET ht/phieu', 'GET ht/mau', 'GET ht/baocao'], sua: ['Trả lời, giao việc, đổi trạng thái phiếu.', 'POST ht/traloi', 'POST ht/sua'] }),
  m('htmau', 'Bản DEV', 'Mẫu trả lời hỗ trợ', { sua: ['Sửa mẫu trả lời, nạp phiếu mẫu.', 'POST ht/mau', 'POST ht/phieumau'] }, { can: ['hotro.xem'] }),
  m('cuahang', 'Bản DEV', 'Cửa hàng (mô phỏng)', { xem: ['Sổ đơn và đối soát.', 'GET ch'], sua: ['Khóa mua của người chơi. Không mở khóa được.', 'POST ch/khoa'], duyet: ['Giao hoặc hủy đơn chờ, hoàn đơn, mở khóa mua.', 'POST ch/cho', 'POST ch/hoan', 'POST ch/khoa'] }, { chu: 'Đổi gói chip' }),
  m('naprut', 'Bản DEV', 'Nạp, rút, VIP (giả lập)', { xem: ['Giao dịch nạp, lệnh rút, hạng VIP, tra cứu người chơi.', 'GET nr', 'GET nr/nguoi'], sua: ['Tài khoản nhận giả, nhân viên phụ trách VIP.', 'POST nr/tk', 'POST nr/vip'], duyet: ['Gán, cộng tay, từ chối giao dịch nạp; duyệt lệnh rút.', 'POST nr/gan', 'POST nr/cong', 'POST nr/tuchoi', 'POST nr/rut'] }, { chu: 'Đổi tỉ giá và mức, tạo thẻ cào' }),
  m('dkcuoc', 'Bản DEV', 'Điều kiện cược, trần rút', { sua: ['Bật tắt điều kiện cược cho chip thưởng, đổi hệ số và trần rút tuần, tháng.', 'POST nr/dkc'] }, { can: ['naprut.xem'] }),
  m('khuyennap', 'Bản DEV', 'Khuyến mãi nạp, nghi bào khuyến mãi', { xem: ['Danh sách khuyến mãi nạp, luật tính cược, các vụ nghi và bằng chứng.', 'GET nr/km'], sua: ['Tạo, sửa khuyến mãi nạp; bật cộng dồn, tỉ lệ tính cược từng trò, trần cược mỗi ván, ngưỡng nghi vấn.', 'POST nr/km', 'POST nr/kmcau'], duyet: ['Bỏ nghi hoặc xác nhận bào khuyến mãi; gỡ cảnh cáo, mở tài khoản bị máy khóa vì lạm dụng khuyến mãi.', 'POST nr/kmnghi', 'POST nr/kmgo'] }, { can: ['naprut.xem'] }),
  m('lehoi', 'Bản DEV', 'Sự kiện lễ', { xem: ['Bảy sự kiện lễ: ngày, lời, hình.', 'GET lh', 'GET lh/xem'], sua: ['Bật tắt, sửa tên, lời, ngày, liên kết, tải hình và video sự kiện lễ.', 'POST lh', 'POST lh/tep'] }),
  m('qctrang', 'Bản DEV', 'Popup và bảng quảng cáo của trang', { xem: ['Quảng cáo của chính trang: popup và bảng ở sảnh.', 'GET qct', 'GET qct/xem'], sua: ['Thêm, sửa, bật tắt, xóa, tải hình và video, dọn tệp không dùng.', 'POST qct', 'POST qct/xoa', 'POST qct/tep', 'POST qct/don'] }),
  m('marketing', 'Bản DEV', 'Marketing (mô phỏng)', { xem: ['Chiến dịch, nước được duyệt, số theo ngày.', 'GET mk'], sua: ['Tạo, bật tắt, xóa chiến dịch, nhập số, bỏ duyệt nước.', 'POST mk/cd', 'POST mk/bat', 'POST mk/xoa', 'POST mk/ngay', 'POST mk/mau', 'POST mk/nuoc'] }, { chu: 'Duyệt nước được chạy' }),
  // Khong vai nao co san: mac dinh chi Chu, Chu giao them o trang Phan quyen
  m('mucban', 'Bản DEV', 'Mức cược Casino Live', { xem: ['Mức cược từng bàn Casino Live.', 'GET mucban'] }, { chu: 'Đổi mức cược từng bàn' }),
  m('banmay', 'Bản DEV', 'Máy ở bàn chung', { xem: ['Số máy ngồi ở từng bàn chung.', 'GET banmay'] }, { chu: 'Bật tắt, đổi số máy ở bàn chung' }),
  m('kmtile', 'Bản DEV', 'Tỉ lệ trả riêng và khuyến mãi giảm tỉ lệ trả (giả lập)', { xem: ['Bật tắt và điểm khuyến mãi giảm tỉ lệ trả; tỉ lệ trả riêng từng tài khoản.', 'GET qt/kmtile', 'GET qt/tk'] }, { chu: 'Đổi khuyến mãi giảm tỉ lệ trả, tỉ lệ trả riêng từng tài khoản' }),
  m('mophong', 'Bản DEV', 'Hũ số mô phỏng, suýt trúng', { xem: ['Hai công tắc hiệu ứng nghiên cứu của bản DEV.', 'GET mophong'] }, { chu: 'Bật tắt hũ số mô phỏng, suýt trúng' }),
  // Mac dinh chi Chu
  m('quansat', 'Bản DEV', 'Người chơi đang ở đâu, xem phòng', { xem: ['Người chơi có online không, đang mở trò nào; vào xem công khai phòng Casino Live họ đang ngồi.', 'GET quansat', 'GET quansat/nghe'] }, { can: ['nguoi.xem'] }),
  m('chatbn', 'Bản DEV', 'Chat trong trò', { xem: ['Tin chat gần đây trong các trò.', 'GET chatbn'], sua: ['Xóa tin, cấm hoặc gỡ cấm chat.', 'POST chatbn/xoa', 'POST chatbn/cam'] }),
  m('vanban', 'Bản DEV', 'Điều khoản và Riêng tư', { xem: ['Nội dung, lịch sử phiên bản, thông tin đơn vị vận hành.', 'GET vanban'], sua: ['Sửa, đặt ngày hiệu lực, đưa về mặc định.', 'POST vanban', 'POST vanban/macdinh'] }),
  m('vungtuoi', 'Bản DEV', 'Chặn nước, hỏi ngày sinh', { xem: ['Nước đang chặn và có hỏi ngày sinh hay không.', 'GET vungtuoi'], sua: ['Đổi danh sách nước chặn, bật tắt hỏi ngày sinh.', 'POST vungtuoi'] }),
];
const CHI_CHU = [
  ['Hệ số điểm và ngưỡng cả hệ thống của lệnh phải qua duyệt', 'POST pt/nguong'],
  ['Trần dung lượng tệp quảng cáo của trang', 'POST qct/tran'],
  ['Đổi mức cược bàn Casino Live', 'POST mucban'],
  ['Đổi số máy ở bàn chung', 'POST banmay'],
  ['Bật tắt hũ số mô phỏng, suýt trúng', 'POST mophong'],
  ['Bật tắt khuyến mãi giảm tỉ lệ trả, đổi điểm', 'POST qt/kmtile'],
  ['Đổi tỉ lệ trả riêng của từng tài khoản', 'POST qt/tk'],
  ['Đầu tư mô phỏng', 'GET dt', 'POST dt/cau', 'POST dt/day', 'POST dt/goi', 'POST dt/xem'],
  ['Giới thiệu và hoa hồng', 'GET gt', 'GET gt/cay', 'GET gt/so', 'POST gt/cau', 'POST gt/chot', 'POST gt/gan', 'POST gt/khoa', 'POST gt/xem'],
  ['Mã khuyến mãi đại lý', 'GET km', 'GET km/ma', 'GET km/nk', 'POST km/bo', 'POST km/daily', 'POST km/khoa', 'POST km/tao'],
  ['Khôi phục mật khẩu của người chơi', 'GET kp', 'POST kp/mo', 'POST kp/xu'],
  ['Nhiều tài khoản', 'GET datk', 'GET datk/nghi', 'POST datk/khoa'],
  ['Bàn bài và ép bài', 'GET ban/ds', 'GET ban/xem', 'POST ban/che', 'POST ban/dat', 'POST ban/nuoc', 'POST ban/ra', 'POST ban/rut', 'POST ban/vao'],
  ['Cấp máy', 'GET maycap', 'POST maycap/dat', 'POST maycap/datlai', 'POST maycap/hoc'],
  ['Máy nghĩ: đo tải và cấp nghĩ', 'GET maynghi', 'GET maynghi/song', 'POST maynghi/dat'],
  ['Mở lại nhận cược, so kỳ và dự báo', 'GET dungcuoc', 'POST dungcuoc/mo', 'GET qt/bc/kytinh'],
  ['Tự ngừng trò trả lệch: bật tắt, mở lại trò', 'GET caudao', 'POST caudao/bat', 'POST caudao/mo'],
  ['Cấu hình máy chủ', 'GET maychu', 'POST maychu'],
  ['Gói chip, tỉ giá và thẻ cào giả lập', 'POST ch/goi', 'POST nr/cau', 'POST nr/the'],
];
// Moi quan tri deu lam duoc: rut lenh cho duyet do chinh minh xin
const AI_CUNG = ['POST pt/rutlai'];
const NHAT_KY_CHU = ['Thêm số suất cho gói đầu tư', 'Tạm tắt gói đầu tư', 'Đổi gói đầu tư mô phỏng', 'Mở bán gói đầu tư', 'Tạm dừng gói đầu tư', 'Đẩy đồ thị đầu tư',
  'Đổi cấu hình giới thiệu', 'Khóa hoa hồng', 'Mở khóa hoa hồng', 'Gắn người giới thiệu', 'Chốt hoa hồng',
  'Tạm tắt bộ mã khuyến mãi', 'Sửa bộ mã khuyến mãi', 'Tạo bộ mã khuyến mãi', 'Tạo mã khuyến mãi', 'Khóa mã khuyến mãi', 'Mở mã khuyến mãi', 'Đổi quyền đại lý',
  'Duyệt đặt lại mật khẩu', 'Từ chối đặt lại mật khẩu', 'Mở lại mật khẩu cũ', 'Khóa thưởng', 'Mở khóa thưởng',
  'Vào bàn (DEV)', 'Bỏ ép bài (DEV)', 'Ép bài ván sau (DEV)', 'Chọn lá sắp ra (DEV)', 'Chỉnh cấp máy (DEV)', 'Máy tự đấu (DEV)', 'Đặt lại việc học của máy (DEV)', 'Đổi cấp nghĩ của máy (DEV)',
  'Đổi hiệu ứng mô phỏng (DEV)', 'Quan sát phòng (DEV)', 'Tự ngừng nhận cược', 'Mở lại nhận cược', 'Tự ngừng nhận cược một trò', 'Mở lại nhận cược một trò', 'Bật tự ngừng trò trả lệch', 'Tắt tự ngừng trò trả lệch', 'Đổi ngưỡng duyệt', 'Đổi gói chip (mô phỏng)', 'Đổi cấu hình nạp, rút, VIP (giả lập)', 'Đổi điều kiện cược, trần rút (giả lập)', 'Tạo thẻ cào giả lập',
  'Tạo khuyến mãi nạp', 'Sửa khuyến mãi nạp', 'Đổi luật khuyến mãi nạp', 'Nghi bào khuyến mãi', 'Xác nhận bào khuyến mãi', 'Bỏ nghi bào khuyến mãi',
  'Nghi lạm dụng khuyến mãi', 'Cảnh cáo lạm dụng khuyến mãi', 'Tự khóa tài khoản', 'Gỡ cảnh cáo khuyến mãi', 'Đổi cấu hình máy chủ'];
const MAC_DINH = {
  hotro: 'hotro.xem hotro.sua cuahang.xem cuahang.sua naprut.xem naprut.duyet',
  ketoan: 'phat.xem cuahang.xem naprut.xem marketing.xem',
  quanly: 'duyetlon.duyet phat.xem phat.sua hotro.xem hotro.sua htmau.sua cuahang.xem cuahang.sua cuahang.duyet naprut.xem naprut.sua naprut.duyet marketing.xem marketing.sua',
};
// Mot duong lam hai viec khac quyen nhau: xem them noi dung lenh
const THEO_BODY = { 'POST ch/khoa': b => b.khoa === false ? 'cuahang.duyet' : 'cuahang.sua' };
// Lien ket qt-*.html o trang quan tri: hien cho ai doc duoc duong nay
const LIEN_KET = { 'qt-hotro.html': 'GET ht', 'qt-cuahang.html': 'GET ch', 'qt-naprut.html': 'GET nr', 'qt-marketing.html': 'GET mk', 'qt-lehoi.html': 'GET lh', 'qt-khoiphuc.html': 'GET kp', 'qt-datk.html': 'GET datk', 'qt-dautu.html': 'GET dt', 'qt-gioithieu.html': 'GET gt', 'qt-khuyenmai.html': 'GET km', 'qt-vanban.html': 'GET vanban', 'qt-vungtuoi.html': 'GET vungtuoi', 'qt-cauhinh.html': 'GET maychu' };
// Noi vao cau giai thich han muc o muc Phan quyen (admin-pt.js)
const HAN_MUC_THEM = '; mức phát chip và cộng tay nạp giả lập. Giao đơn chờ của cửa hàng mô phỏng không tính vào hạn mức này';
module.exports = { HAN_MUC_THEM, MUC, AI_CUNG, NHAT_KY_CHU, CHI_CHU, MAC_DINH, THEO_BODY, LIEN_KET };
