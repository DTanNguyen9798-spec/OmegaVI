# Mã khuyến mãi theo cấp đại lý, và báo cáo toàn trang (chủ dự án yêu cầu 24/12/2026, DEV)

## Khuyến mãi
- Trang quản trị có phần quản lý mã/code khuyến mãi, theo dõi và lưu nhật ký mọi thao tác.
- Quản lý mã cho từng người chơi và từng cấp đại lý. Quản trị tạo bộ mã, chọn cấp đại lý được dùng; đại lý cấp đó tự tạo code trong bộ (đúng hạn mức của bộ) và quản lý code của mình. Quản trị ở tầng trên, thấy và khóa được tất cả.
- Báo cáo, phân tích, đánh giá khuyến mãi theo mốc thời gian, càng chi tiết càng tốt.
- Máy chủ giữ hạn mức, hạn dùng, chống dùng lại và đoán mã; đại lý không tạo vượt bộ.

## Báo cáo toàn trang
- Dự báo tăng trưởng, doanh thu dự kiến, chênh lệch (GAP) tháng so tháng, quý so quý, năm so năm; nhiều chiều phân tích, tự chọn mốc thời gian.
- Chưa bán chip nên "doanh thu" tính bằng chip (chip cược, chip thu về, chip phát ra); không bịa số tiền. Chưa đủ dữ liệu thì ghi rõ, không vẽ dự báo giả. Nêu cách tính dự báo.

## Bổ sung (24/12): trang của đại lý
- Đại lý xem người mình giới thiệu đã dùng bao nhiêu chip (từng người và tổng).
- Báo cáo doanh thu (tính bằng chip) của đại lý và các cấp con, theo mốc thời gian.
- Nhận mã khuyến mãi từ bộ quản trị đưa xuống.
- Đại lý chỉ thấy nhánh của mình, máy chủ chặn xem nhánh khác; có test.

## Bổ sung (24/12): chip đã phát và chỉnh mức phát
- Thống kê tổng chip đã phát trên toàn máy chủ: từ trước tới nay, theo ngày/tuần/tháng và khoảng tự chọn, theo từng nguồn, từng hoạt động, từng sự kiện. Tách chip phát miễn phí với chip thắng cược, người thật với máy, và ván DEV bị ép.
- Kèm: chip đang lưu hành, chip đã thu về, chênh lệch (chip phình), số người nhận, trung bình mỗi người.
- Quản trị chỉnh mức phát cho từng hoạt động và sự kiện: điểm danh (từng ngày trong chuỗi), vòng quay, quà chào, mã quà, nhiệm vụ, sự kiện, giới thiệu, khuyến mãi. Bật/tắt, trần mỗi người mỗi ngày, trần toàn máy chủ, hẹn giờ áp dụng.
- Trước khi lưu: xem ước tính mỗi ngày phát thêm bao nhiêu. Mỗi lần đổi ghi nhật ký (ai, lúc nào, từ mấy lên mấy).
- Báo cáo hiệu quả từng hoạt động, sự kiện; xuất CSV.
- Điểm và chip là hai đơn vị (10 điểm = 100 chip): hiện rõ đơn vị, có dòng quy ra chip, không cộng hai lần khi đổi điểm sang chip.
- Mức ghi trên sảnh (ví dụ "nhận 1.000 điểm") phải lấy từ cấu hình này.
