# Việc: nạp giả lập mới, 1.000 đ = 1 chip (chủ dự án giao 28/12/2026, CHỈ DEV)

Đọc: naprut.js, naprut-web.js, naprut.html, nganhang.html, nganhang-web.js, qt-naprut.js, cuahang.js, cuahang-web.js, khuyennap.js, dkcuoc.js, test/naprut.test.js, mục "Nạp, rút giả lập và VIP" trong HUONG-DAN.md.

Yêu cầu:
1. Đổi đơn vị tiền giả lập từ USD sang ĐỒNG: 1.000 đ = 1 chip, cả nạp và rút. Chủ trang chỉnh được trong quản trị (ô "đồng cho 1 chip" cho nạp và rút). Trang nạp/rút hiện rõ "1 chip = X đ" theo đúng giá trị quản trị đặt. Giữ luật kiemRut: rút không được lời hơn nạp hay gói cửa hàng. Đổi nhất quán cửa hàng, hạn mức, VIP, thẻ cào, app ngân hàng giả lập, quản trị, khuyến mãi nạp, bản dịch nếu test đòi.
   Mặc định đề xuất: nút nạp 50, 100, 200, 500, 1000, 2000, 5000 (nghìn đồng = chip; "1000" = 1 triệu đồng); tối thiểu 10.000 đ; một lần tối đa 10 triệu; hạn mức ngày 20 triệu, tháng 100 triệu; gói cửa hàng 50/100/200/500/1000 chip đúng tỷ lệ; VIP theo tổng nạp 1/5/15/40 triệu; rút tối thiểu 100 chip, tối đa 20.000 chip/ngày. Rà TI_GIA_MAX và ngưỡng người duyệt thứ hai cho khớp đơn vị mới, không nới lỏng kiểm soát ngầm.
2. Luồng nạp: bấm nút mức tiền, chọn ngân hàng, bấm "Nạp" → máy chủ tạo lệnh nạp có mã nội dung chuyển khoản riêng, duy nhất → sang TRANG CHỜ mới (ngân hàng, số tài khoản giả, số tiền, mã, nút chép, trạng thái). Hệ thống ghi nhận tiền về thì trang tự thoát và hiện chip đã lên. Trang có nút "Trở về" để đi chơi tiếp; lệnh vẫn chờ, mở lại được từ lịch sử.
3. Tự cộng chỉ khi khớp mã lệnh, đúng số tiền và tài khoản nhận. Sai, lệnh đã hủy/hết hạn, hoặc chỉ ghi tên tài khoản → "cần xem tay", kèm gợi ý người chơi nếu biết. Mỗi lệnh cộng tối đa một lần. Sau này tôi tự làm hệ thống quản lý nạp tiền: viết ngắn trong docs/ quy ước khớp (mã, số tiền, tài khoản); KHÔNG thêm API nhận giao dịch từ ngoài.
4. Thêm ngân hàng giả (tên hư cấu, có "(giả lập)", số bắt đầu GIA-): khoảng 4 ngân hàng, mỗi ngân hàng 3 tài khoản; thêm được cả cho DB đã có mà không ghi đè thứ quản trị đã sửa. Người chơi chọn ngân hàng, hệ thống chia tài khoản. Rút cũng chọn được trong nhiều ngân hàng hơn.
5. Lịch sử nạp/rút của người chơi có trạng thái rõ (nạp: chờ chuyển tiền, đã cộng, cần xem tay, từ chối, đã hủy, hết hạn; rút: chờ, duyệt, từ chối, hủy), bấm xem chi tiết. Quản trị xem được chi tiết theo từng tài khoản người chơi, gồm lệnh đang chờ.

Dữ liệu DEV cũ lưu đơn vị cent: không được để bị đọc nhầm thành đồng (cả cấu hình lẫn giao dịch cũ). Viết gọn, theo phong cách mã sẵn có. Chạy `node --test` toàn bộ; thử luồng nạp trên bản chạy với thư mục dữ liệu tạm. Đây là code đụng tiền: trước khi báo xong, cho một agent khác người viết review.

Khi báo lại: đã làm gì, kết quả test, lựa chọn tự quyết, chỗ chưa chắc, và hai hệ quả: số dư chip cũ (5 triệu chip = 5 tỷ đồng) và chip tặng (điểm danh 1.000 chip = 1 triệu đồng, vẫn rút được theo luật cũ).
