# Máy chơi 5 cấp, tự học, và công cụ bàn bài cho quản trị (chủ dự án yêu cầu 24/12/2026, chỉ môi trường DEV)

Lời chủ dự án: máy học tất cả trò mà máy vào chơi với người, chia 5 cấp thông minh, chỉnh cấp trên trang quản trị; trang quản trị DEV vào được các bàn để xem và chỉnh; các game bài có phần chỉnh có lợi cho máy ở ván sau (ví dụ 3 đôi thông, 3 con heo), cho một hoặc tất cả máy trong bàn, để chủ dự án tự thử các chức năng.

## Phần A: máy 5 cấp, tự học (Tiến Lên, Đếm Lá, Phỏm, Sâm Lốc nếu đã gộp, và mọi trò khác có máy ngồi chơi)
- 5 cấp rõ khác nhau về cách đánh; quản trị chọn cấp cho từng trò và từng ghế máy.
- Tự học: tự đấu để chỉnh tham số, cộng thống kê từ ván với người thật trên DEV. Ván đã bị ép bài không được tính vào việc học. Quản trị xem được đã học bao nhiêu ván và đặt lại được.
- Máy không nhìn bài người chơi hay bộ bài. Đo tỉ lệ người chơi ăn lại cho từng cấp, ghi số thật.

## Phần B: bàn bài trên trang quản trị (chỉ DEV)
- Danh sách bàn đang chơi, mở xem được bài của mọi ghế và diễn biến.
- Đặt cho ván sau: mẫu bài cho từng ghế máy hoặc tất cả máy (3 đôi thông, tứ quý, 3 heo, 4 heo, sảnh rồng...; Phỏm: ù, gần ù; trò có nhà cái: xì bàn, xì dách, ba tây...), hoặc tự chọn từng lá. Không trùng lá, đủ 52 lá.
- Bàn đang ép phải hiện rõ nhãn. Mã này chỉ có trên máy chủ DEV; bản LIVE không có route và không có mã ép bài, có test chứng minh.

## Phần B bổ sung (24/12, chỉ DEV)
- Nhiều tài khoản quản trị. Quản trị vào một bàn có máy thì tự được xếp vào một ghế máy còn trống (mỗi ghế một người). Hết ghế thì quản trị vào sau nhận báo "Các máy trong phòng đã đầy".
- Quản trị đang ngồi ghế máy xem được bài người chơi, bài trên bàn và bài của các máy (poker và mọi trò bài có lật lá).
- Trên màn hình bàn của quản trị: chỉnh bài sắp ra theo hướng có lợi, hoặc tự chọn đúng con bài sắp ra (lá bốc, lá rút thêm, lá lật kế tiếp...).
- Chủ dự án đã chốt: mỗi ghế có công tắc chọn "Tự đánh" (quản trị cầm ghế, tự bấm) hoặc "Máy tự chơi" (máy đánh, quản trị chỉ xem và chỉnh bài); đổi được bất cứ lúc nào. Đang "Tự đánh" mà quá thời gian chờ thì máy đánh hộ nước đó. Quản trị rời bàn thì ghế trả về cho máy.

## Chủ dự án chốt (24/12)
Đầu tư, hoa hồng theo tầng, ép bài, ghế máy bí mật: làm trên DEV để nghiên cứu, thử gian lận, và chuẩn bị triển khai đầu tư theo hướng minh bạch hơn. Lên LIVE thì bỏ tất cả những gì liên quan đến gian lận.
