# Cổng nối nhà cung cấp casino live

Trạng thái: **tắt, chưa nối hãng nào**. Năm bàn Live hiện có là bàn của mình (`live.js`), không đi qua cổng này. Trang này ghi những gì phải có trước khi nối.

## Điều kiện trước
- Hợp đồng với nhà cung cấp, ghi rõ hệ thống chỉ chạy bằng **chip vui**: không nạp, không rút, không đổi thưởng. Nhiều hãng chỉ bán cho nơi có giấy phép tiền thật, nên hỏi điều này đầu tiên.
- Hãng xác nhận được phép dùng ở nơi người chơi của mình sống, và cho người chơi 18+.
- Tư vấn pháp lý tại nước phát hành. Chip vui không tự động làm trò mô phỏng đánh bạc thành hợp pháp.
- Phí theo giờ bàn hay theo lượt chơi, mức tối thiểu mỗi tháng.

## Cần hãng cấp
| Thứ cần | Để làm gì |
|---|---|
| Tài liệu API và môi trường thử riêng | Viết bộ nối theo đúng tài liệu, không đoán |
| Mã đối tác, khóa ký, cách xoay khóa | Xác thực hai chiều |
| Danh sách IP của họ | Chỉ nhận gọi về từ đó |
| Danh sách bàn: mã, tên, trạng thái, mức đặt, ảnh | Hiện cổng vào bàn |
| Cách vào bàn: phiên, địa chỉ nhúng, thời hạn | Mở bàn cho đúng người |
| Kiểu ví: họ gọi về ví của mình (hợp nhất) hay chuyển chip sang họ | Lớp ví hiện viết cho kiểu hợp nhất |
| Mã giao dịch đặt, trả, hủy và quy tắc gửi lại | Không trừ hay cộng hai lần |
| Đơn vị tiền "chip vui" và cách làm tròn | Ví chỉ nhận số nguyên |
| Quy định thời gian trả lời, xử lý khi mất mạng, ván bị hủy | Hoàn chip đúng |
| Báo cáo đối soát theo ngày | So với sổ của mình |
| Quyền dùng tên, logo, hình ảnh | Không tự lấy |

## Phần đã có trong `live.js`
Bộ nối của một hãng là một hàm đăng ký trong `NHA_CUNG_CAP`, trả về:
- `dsBan()`: danh sách bàn.
- `vaoBan({ pid, ten, ban })`: thông tin để mở bàn.

Hệ thống đưa lại cho bộ nối lớp ví chip vui, dùng chung ví bàn Live (`lv_vi`):
- `soDu(pid)`
- `dat({ pid, ma, so })`: trừ chip. `ma` là mã giao dịch đặt của hãng.
- `tra({ ma, so })`: trả chip cho lệnh đặt đó, một lần duy nhất. `so` là tổng nhận lại, thua thì 0.
- `huy({ pid, ma })`: hoàn lệnh đặt. Hủy đến trước lệnh đặt thì lệnh đặt đến sau bị từ chối.

Gửi lặp cùng mã không áp dụng hai lần. Có kiểm thử trong `test/live.test.js`.

Bật bằng biến môi trường `CASINO_NGOAI=<tên bộ nối>`. Không đặt thì tắt. Đặt tên chưa có bộ nối thì máy chủ báo lỗi và không chạy.

## Còn phải viết khi có hợp đồng
1. Bộ nối theo tài liệu của hãng. Khóa đọc từ biến môi trường, không ghi vào mã hay git.
2. Đường nhận lệnh gọi về: kiểm chữ ký, IP, thời hạn, chống phát lại. Hiện **chưa có đường nào**, nên không ai gọi được lớp ví từ ngoài.
3. Trả nhiều lần cho một lệnh đặt hoặc trả thêm, nếu hãng có kiểu đó.
4. Nới CSP trong `server.js` (`frame-src`) đúng tên miền của hãng.
5. Cổng vào bàn ở sảnh, ghi rõ tên hãng.
6. Đối soát hằng ngày; lệnh đặt chưa có trả hay hủy quá hạn thì hỏi lại hãng, không tự hoàn.
7. HTTPS và tên miền thật.
