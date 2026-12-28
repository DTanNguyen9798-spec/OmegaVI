# Quy ước khớp lệnh nạp (giả lập, chỉ DEV)

Dành cho hệ thống quản lý nạp tiền sau này. Hiện tại KHÔNG có API nhận giao dịch từ ngoài: mọi giao dịch đến đều sinh ra từ app ngân hàng giả lập (`nganhang.html`) hoặc thẻ cào giả lập do quản trị tạo.

## Lệnh nạp
- Người chơi bấm Nạp: máy chủ lập một lệnh (bảng `nr_lenh`) gồm:
  - **mã lệnh** dạng `NAP-XXXXXX` (6 ký tự từ `A-Z` và `2-9`, bỏ `I`, `O`, `0`, `1`), duy nhất;
  - **số tiền** tính bằng đồng nguyên (`tien`), và **chip** = tiền / đồng cho 1 chip lúc lập lệnh (`chip`);
  - **tài khoản nhận** (`tk`, số dạng `GIA-…`), được hệ thống chia trong ngân hàng người chơi chọn;
  - **hạn**: 24 giờ kể từ lúc lập (`het`). Hết hạn thì không tự cộng.
- Mỗi người chỉ giữ tối đa 3 lệnh đang chờ chuyển tiền.

## Quy ước khớp (điều kiện để tự cộng chip)
Một giao dịch đến được **tự cộng** khi đủ cả ba:
1. **Mã**: nội dung chuyển khoản, sau khi bỏ khoảng trắng đầu/cuối và đổi hoa thường, bằng đúng mã lệnh. Không thêm chữ nào khác.
2. **Số tiền**: bằng đúng `tien` của lệnh.
3. **Tài khoản nhận**: đúng tài khoản `tk` của lệnh, và người chuyển là người lập lệnh.

Ngoài ra lệnh phải còn hiệu lực (chưa hủy, chưa hết hạn), chưa có giao dịch nào đã gắn vào lệnh, và tài khoản người chơi vẫn được nạp (không bị khóa, không vượt hạn mức mua).

Mỗi lệnh chỉ cộng **tối đa một lần** (ràng buộc duy nhất trên `nr_gd.lenh`).

## Không tự cộng: vào hàng "cần xem tay"
- Nội dung chỉ có tên tài khoản, không có mã (`ten`): chỉ gợi ý người chơi, không cộng.
- Có mã nhưng còn chữ khác (`maLenh`), hoặc mã không đúng (`maLa`).
- Sai số tiền hoặc sai tài khoản nhận (`lenhSai`). Giao dịch này gắn vào lệnh, và lệnh hiện "Cần xem tay".
- Người chuyển khác người lập lệnh (`lenhNguoi`).
- Lệnh đã hủy (`lenhHuy`), đã hết hạn (`lenhHet`).
- Lệnh đã có tiền về rồi (`lenhDung`): tiền thứ hai không gắn vào lệnh.
- Người chơi đang bị khóa, vượt hạn mức mua trong ngày hoặc tháng, hoặc tài khoản nhận đang tắt: giao dịch vào hàng xem tay với lý do tương ứng.

Giao dịch không khớp đủ (mã, người, tài khoản, số tiền, còn hạn) thì số chip = số tiền THỰC đã về chia `dongNap` lúc tiền về (làm tròn xuống), không phải số chip của lệnh; hạn mức và VIP cũng tính theo số tiền thực.

Quản trị xem tay, gán người chơi, cộng tay hoặc từ chối. Giao dịch đã từ chối không được cộng lại.

## Đơn vị
- 1 chip = `dongNap` đồng khi nạp (mặc định 1.000 đ). Đồng khi rút (`dongRut`) không cao hơn đồng khi nạp.
- Dữ liệu DEV cũ tính bằng xu (cent USD) được đổi một lần khi máy chủ mở lại: chip giữ nguyên. Lịch sử đã xử lý, ngưỡng VIP và mức nạp Chủ đã chỉnh đổi cùng hệ số 1 xu = 10.000 đ (không ai đổi hạng); khoản chưa xử lý và giá gói cửa hàng = chip × 1.000 đ. Cờ đã đổi là DÒNG trong bảng `nr_dv`, ghi cùng giao dịch.
