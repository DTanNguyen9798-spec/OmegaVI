# Nhật ký quyết định

24/12/2026: chủ dự án cho phép Claude tự quyết mọi việc của OmegaVI, kể cả phòng thủ và phần chip; ghi lại ở đây và báo cáo khi được hỏi. Mới nhất ở trên. Mỗi dòng: ngày, quyết định, lý do, đổi lại được không.

**Vẫn hỏi chủ dự án trước:** tiêu hoặc thu tiền thật, mở trang ra công chúng, ký hay nộp giấy tờ, xóa dữ liệu hoặc việc không lấy lại được.

| Ngày | Quyết định | Lý do | Đổi lại |
|---|---|---|---|
| 24/12 | Dùng nhánh `claude/may-chu-giu-chip` làm nền giữ chip, không viết lại | Phiên trên máy chủ dự án đã làm gần hết các trò | Được |
| 24/12 | Trên DEV: giữ chip đang có khi khóa ví; khách không mang chip vào tài khoản mới, nhận quà chào | Dữ liệu thử, không cần đặt lại; chặn khách tự sửa ví rồi đăng ký | Được |
| 24/12 | Không chặn IP Việt Nam trong code | Chủ dự án nói rõ; mở công khai thì xem lại | Được |
| 24/12 | Công cụ ép bài, ghế máy, can thiệp đồ thị chỉ ở DEV | Chủ dự án chốt: lên LIVE bỏ hết phần gian lận | Không đưa lên LIVE |
| 24/12 | "Doanh thu" trong báo cáo tính bằng chip | Chưa bán chip | Được |
| 24/12 | Chưa gộp vào `main` cho tới khi các phần đang làm ghép xong và test đạt | Tránh đưa bản dở vào nhánh chính | Được |
| 24/12 | Khóa ví làm trước, không mở thêm tính năng mới cho tới khi xong | Đánh giá cho thấy tài khoản thường tự ghi được 9 tỷ chip trên máy chủ LIVE tạm | Được |
| 24/12 | LIVE chỉ phục vụ tệp trong danh sách cho phép, có gói LIVE không chứa mã DEV | Bảo đảm công cụ gian lận không lọt sang LIVE | Không nên |
| 24/12 | Đầu tư và hoa hồng tầng chưa đưa lên LIVE | Ba gói mặc định đều chắc chắn lời, chip lời do máy chủ tự sinh | Chủ dự án quyết lúc review |
| 24/12 | Sau khi khóa ví, làm tiếp theo thứ tự: người chơi tự kiểm kết quả, biên lai từng ván, giới hạn và tự loại trừ, cầu dao tự ngừng nhận cược khi sổ lệch | `docs/thieu-gi-de-van-hanh.md`: đáng làm nhất, dùng được cả khi chip miễn phí | Được |
| 24/12 | Chưa làm thanh toán thật, KYC, xin giấy phép | Cần luật sư trả lời trước: giấy phép Curaçao có thể không cho nhận người ở Curaçao | Chủ dự án quyết |
| 24/12 | Làm ngay thống kê chip đã phát và chỉnh mức phát, song song với khóa ví | Chủ dự án yêu cầu trực tiếp, nên không chờ theo thứ tự đã định | Được |
| 24/12 | Quản trị phải có xác thực hai lớp khi chạy `HTTPS=1`; bản ở máy thì tùy chọn | Lộ mật khẩu quản trị là mất cả trang; ở máy nhà thì không nên gây phiền | Được |
| 24/12 | Bốn vai trò quản trị; tài khoản có sẵn là Chủ; người khác cộng trừ tối đa 2 triệu chip mỗi ngày | Giảm thiệt hại khi một tài khoản bị chiếm hoặc lạm quyền | Được |
| 24/12 | Bản DEV không có công tắc mở ra mạng | DEV không hỏi mật khẩu và ép được kết quả | Không nên |
| 24/12 | Xóa tài khoản là bỏ tên, số điện thoại và chip, giữ dòng sổ cũ | Xóa hẳn thì sổ không còn khớp | Được |
| 24/12 | Giữ trần cấu hình hoa hồng 5%, không hạ xuống 1% | Mức mặc định chi tối đa khoảng 0,95%, dưới phần nhà cái giữ ở Baccarat (1,06%); trên 1% quản trị đã cảnh báo đỏ. Hạ trần thì phải sửa nhiều bài thử | Được: xét lại trước khi lên LIVE |
| 24/12 | DEV: khóa ví. Chip cũ giữ nguyên thành "số dư đầu"; tài khoản mới không nhận chip của khách; ván dở cũ ở trình duyệt được hoàn tiền đặt một lần | Theo mục "Tạm chọn trên DEV"; máy chủ không kiểm được ván dở cũ thắng hay thua nên hoàn vốn | Được, trước khi lên LIVE |
| 24/12 | Địa chỉ máy chủ chỉ khai ở `may-chu.env`; trang web và máy chủ cùng một tên miền | Đổi máy chủ không phải sửa mã; không phải mở quyền gọi từ trang khác | Được |
| 24/12 | Gộp nhánh làm việc vào `main` | Chủ dự án giao làm phần chờ và tự quyết; `node --test` 584/584 | Được: revert commit gộp |
