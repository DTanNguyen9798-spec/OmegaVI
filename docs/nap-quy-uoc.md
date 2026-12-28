# Quy ước nạp giả lập (chỉ DEV)

Không có tiền thật. Không có API nhận tiền nào bên ngoài: một giao dịch chỉ sinh ra từ trang app ngân hàng giả lập (`nganhang.html`) hoặc từ thẻ cào giả lập do Chủ tạo.

## Đơn vị
- Số tiền lưu bằng **đồng giả lập** (cột `tien`, `dv = 'dong'`). Mặc định 1.000 đ = 1 chip, cho cả nạp lẫn rút; quản trị đổi trong cấu hình.
- Dữ liệu cũ lưu bằng xu (`dv = 'xu'`) không bao giờ đọc thành đồng. Hiển thị ghi "đơn vị cũ".

## Lệnh nạp
- Người chơi chọn mức và ngân hàng, bấm Nạp. Máy chủ tạo một lệnh với:
  - **Mã lệnh**: `NAP` + 6 chữ cái in hoa, duy nhất trên toàn bộ dữ liệu.
  - **Số tiền**: đúng mức đã chọn.
  - **Tài khoản nhận**: một tài khoản `GIA-…` của ngân hàng đã chọn, chọn theo tài khoản ít lệnh chờ nhất.
  - **Hạn**: 24 giờ kể từ lúc tạo.
- Mỗi người tối đa 5 lệnh chưa xong. Lệnh đã cộng, đã hủy, đã hết hạn không tính.

## Khớp tự động
Một giao dịch được **cộng tự động** khi cả ba khớp:
1. **Mã**: nội dung chuyển khoản là mã lệnh (không phân biệt hoa thường, bỏ khoảng trắng thừa).
2. **Số tiền**: bằng đúng số tiền của lệnh.
3. **Tài khoản**: đúng tài khoản nhận của lệnh.

Thêm: lệnh chưa hủy, chưa hết hạn, còn thuộc người chơi đó, và tài khoản đang bật. Mức cộng trong ngày vẫn áp dụng; vượt thì chuyển sang người xem tay.

## Cần xem tay
Mọi trường hợp còn lại vào hàng **Cần xem tay**, không tự cộng:
- sai số tiền, sai tài khoản, lệnh đã hủy hoặc hết hạn, lệnh đã cộng rồi (chuyển lần hai);
- chỉ có tên người nhận, không có mã lệnh (có thể gợi ý người chơi nếu tên khớp một người);
- khớp nhiều người, tên không có ai, tài khoản đang tắt, quá mức.

Quản trị gán người, cộng tay hoặc từ chối. Cộng tay vẫn tuân theo trần và người thứ hai duyệt khi lớn.

## Một lệnh chỉ cộng một lần
- Mỗi lệnh có một bản ghi kết quả duy nhất (khóa chính theo lệnh). Lần hai không cộng được, kể cả khi gửi song song.
- Gửi lại cùng một khóa giao dịch thì trả về kết quả cũ, không tạo giao dịch mới.
- Bảng kết quả chỉ thêm, không sửa, không xóa (có trigger chặn).

## Tài khoản nhận giả
- Số tài khoản phải bắt đầu bằng `GIA-`. Không nhập số thật.
- Bốn ngân hàng giả (tên có "(giả lập)"), mỗi cái ba tài khoản. Lần chạy đầu thêm tài khoản còn thiếu, không ghi đè thứ quản trị đã sửa.
- Tối đa 20 tài khoản nhận.

## Trạng thái lệnh nạp
| Trạng thái | Nghĩa |
|---|---|
| Chờ chuyển tiền | Lệnh còn hiệu lực, chưa có giao dịch khớp |
| Đã cộng chip | Đã có chip vào ví chủ lệnh, kể cả khi trước đó lệnh bị hủy, từ chối hay cộng cho người khác |
| Cần xem tay | Có giao dịch chưa khớp, quản trị xử lý |
| Từ chối | Quản trị từ chối giao dịch |
| Đã hủy | Người chơi hủy trước khi chuyển |
| Hết hạn | Quá 24 giờ |
