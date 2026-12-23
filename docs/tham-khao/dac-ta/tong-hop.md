# Tổng hợp đặc tả và thứ tự việc

Lập 23/12/2026 từ 23 đặc tả trong `dac-ta\`, `dung-hinh.md`, và đọc lướt code ở `D:\Code\OMEGAVI-dung` (nhánh `claude/dung-hinh-local`, `c5bf95d`). Hạn dự án: 03/01/2027.

**Điểm chính:** phần lớn đặc tả viết như làm từ đầu, nhưng repo đã có 30 trò chơi được. Thứ tự dưới đây vì vậy là **nâng cấp trò đang có**, không phải dựng trò mới. Cột "Trò trong repo" ghép theo tên và luật trong code, tôi chưa chạy thử game.

## 1. Đã dựng hình, ghép game (theo `dung-hinh.md`)

| Trò | Hình | Ghép game | Còn thiếu |
|---|---|---|---|
| Tài Xỉu | Xong đợt A: xúc xắc, đĩa, bát, thẻ cửa | Xong, `3b72dab` | Nặn bát, lịch sử, biển thắng lớn, ô sảnh, bản MD5, thử điện thoại thật |
| Rồng Hổ | Xong: đầu rồng, đầu hổ, lưng bài, J Q K | Xong, `cf493ff` | Ô sảnh; đầu thú trên điện thoại khoảng 110 px (muốn 150); vài chỗ vụn ở hổ; thử điện thoại thật |
| Baccarat | Dùng chung lưng bài, J Q K mới | Có theo Rồng Hổ | Chưa làm riêng theo đặc tả |
| Bắn cá (Bãi Cát Trong) | Mới dựng thử 4 con: đuối, đồi mồi, ghẹ, mực | **Chưa** | Đủ 180 khung (ước 20 phút dựng), ghép, trùm riêng |
| Các trò còn lại | Chưa có ghi nhận trong `dung-hinh.md` | Chưa | Xem mục 2 |

Mục "chưa commit" của Rồng Hổ và bắn cá trong `dung-hinh.md` đã cũ: hình Rồng Hổ ở `cf493ff`, script bắn cá ở `12099ec`.

## 2. Thứ tự nên làm

| # | Việc | Trò trong repo | Vì sao ở vị trí này | Độ khó |
|---|---|---|---|---|
| 1 | **Máy chủ rút kết quả và giữ chip** cho các trò chơi đơn, rồi khóa đường gửi nguyên ví `PUT /api/save` | Mọi trò; trên DEV mới có Tài Xỉu (`choi.js`) | Hiện người chơi có thể tự sửa số chip. Mọi đặc tả đều xếp việc này mức A, và phải xong trước LIVE. Đi theo lô: Bầu Cua, Xóc Đĩa, Rồng Hổ, Baccarat, Sicbo trước. Cần Opus review. Chờ chốt Q1 | Khó |
| 2 | **Bầu Cua**: sửa lỗi mất nút Lắc ở 1280x720, dựng lại 6 con, đĩa, xúc xắc | `baucua` | Đặc tả A, hình rẻ, dùng lại đĩa và xúc xắc Tài Xỉu | Dễ-Vừa |
| 3 | **Xóc Đĩa**: đĩa, bát, quân hai mặt; lắc và trượt mở; câu trạng thái rõ | `xocdia` | Đặc tả A, dùng lại bát đĩa Tài Xỉu | Dễ-Vừa |
| 4 | **Tài Xỉu đợt B**: lịch sử, nặn bát, ô sảnh; kèm ô sảnh Rồng Hổ | `taixiu`, `longho` | Hoàn tất hai trò gần xong. Nặn bát dùng lại cho Xóc Đĩa. Việc này cũng nằm trong `docs/cloud/hang-cho.md` (mục B), cần giao một bên để không làm trùng | Vừa |
| 5 | **Bắn cá**: dựng đủ khung 4 con và ghép; bóng đổ, pháo 5 cấp, bảng hệ số trong bàn, xu nổ, gộp số thắng | `luoi` trước, rồi 4 vùng nước còn lại | Script đã sẵn; phần dùng chung lợi cho cả 5 trò. Nền tối, phát sáng để cho `vucsau` | Vừa-Khó |
| 6 | **Mini Poker**: khay 5 lá, cuộn và dừng, bảng hệ số có dòng sáng | `poker` | Đặc tả A, chơi một người, dùng bộ bài mới. Chưa làm hũ và 3 máy | Vừa |
| 7 | **Baccarat VIP**: vén bài, dải kết quả; thêm cửa phụ nếu chốt | `baccarat` | B, dùng lại Rồng Hổ | Vừa |
| 8 | **Thả Bi, Cao Thấp** | `thabi`, `caothap` | B, ít hình. Cao Thấp có lỗi lá A hiện x0.00, sửa sớm | Dễ-Vừa |
| 9 | **Sicbo, Tài Xỉu Hai Nhịp** | `sicbo`, `hainhip` | B, dùng lại xúc xắc. Sicbo có lỗi đĩa đè chữ | Vừa |
| 10 | **Sảnh bàn chung**: ô bàn, đồng hồ, lịch sử, nhãn "Máy" | `live.js` có 5 bàn | B. Đặc tả đòi 3-4 bàn chạy ổn trước; cần chạy thử để xác nhận | Vừa |
| 11 | **Diều** (cùng kiểu Aviator), **Xì Dách**, **Tiến Lên** | `dieu`, `xidach`, `tienlen` | B. Vòng ván chung hoặc lượt nhiều người là phần nặng, có thể để sau hạn | Khó |
| 12 | **Slot rơi nối tiếp** | Đã có luật rơi, hệ số tăng trong `g/slot.js` | B. Nâng trò đang có trước khi làm trò mới | Khó |
| 13 | Để sau: Boom Legend, Wild Bounty, Lô Đề, Baccarat một người, Xóc Đĩa Live/Bình luận, Happy Fishing và Ocean King thành sân riêng, hũ | | C, hoặc chưa đủ dữ liệu | |

Boom Legend: đặc tả không ghi ưu tiên cho cả trò, tôi xếp cuối vì phải dựng nhiều nhân vật mới.

**Chạy song song được:** việc 1 đụng máy chủ và chip, làm lần lượt; hình của việc 2, 3, 5 dựng cùng lúc được. Khi ghép, các việc cùng đụng `games.js` hoặc `mini.js` thì làm lần lượt.

**Mượn ngay cho nhiều trò:** câu trạng thái rõ khi chờ (Xóc Đĩa Live), hệ số ghi ngay trên mục tiêu (Boom Legend), hiệu ứng xu nổ (Happy Fishing), nấc hệ số hiện tại ở giữa và thấy nấc kế tiếp (Wild Bounty).

## 3. Quyết định đã chốt

**23/12/2026: chủ dự án chốt "theo đề xuất" cho Q1-Q10.** Q3: giữ luật Bầu Cua, ghi rõ hoàn 92,1% trong luật. Q4: giữ x1,9 / x3,8 / x15. Bảng dưới giữ lại để tra.

Tỉ lệ hoàn trả "đang chạy" là tôi tính từ code hiện tại; `PLAN.md` đặt mục tiêu 94-97%.

| Mã | Câu hỏi | Đề xuất |
|---|---|---|
| **Q1** | Chuyển kết quả và chip của mọi trò lên máy chủ, khóa `PUT /api/save`? (`docs/viec-can-lam.md` ghi đang chờ bạn) | Có, bắt buộc trước LIVE |
| **Q2** | Mức hoàn trả chung, gồm R của bắn cá và slot | Giữ 94-97%, cùng mức cho mọi người và mọi mức cược |
| **Q3** | Bầu Cua đang trả 1/2/3 lần, hoàn khoảng 92,1%, dưới mục tiêu. Giữ hay nâng? | Giữ luật quen thuộc, ghi rõ 92,1% trong luật; hoặc nâng mức trả khi ra 3 con |
| **Q4** | Xóc Đĩa đang trả x1,9 / x3,8 / x15 (hoàn 95% / 95% / 93,75%) | Giữ; nếu muốn đều thì đổi x15 thành x15,2 (95%) |
| **Q5** | Cân cửa và hũ (Tài Xỉu, Xóc Đĩa, Mini Poker, bắn cá) | Chưa làm ở bản đầu |
| **Q6** | Baccarat: thêm cửa Đôi, Tài, Xỉu? | Để sau. Cửa Đôi thiệt khoảng 10% cho người chơi (số tham khảo, cần mô phỏng) |
| **Q7** | Xì Dách: repo đang theo kiểu blackjack (nhà cái rút tới 17, 21 ăn 3:2). Đổi sang luật Việt có xì bàng, ngũ linh? | Đổi sau khi mô phỏng mức ăn |
| **Q8** | Tiến Lên: repo đang "nhất ăn cả" trừ 5%. Đổi sang đếm lá, có cóng, thối heo, chặt? | Giữ bản hiện tại tới sau hạn |
| **Q9** | Lô Đề: có làm không? | Không dùng tên "Lô Đề" và không lấy kết quả xổ số thật. Repo đã có Keno; nếu làm thì là "Quay Số" tự quay |
| **Q10** | Các luật nhỏ khác đặc tả: Cao Thấp (repo A lớn nhất, đặc tả A nhỏ nhất), Hai Nhịp (repo tính cả bộ ba), Thả Bi (repo 8 hàng, đặc tả thêm 12 và 16), Sicbo (đôi, bão, x2) | Giữ luật đang chạy, chỉ nâng hình |

Rồng Hổ không cần chốt gấp: code đã trả nửa cược khi Hòa đúng như đặc tả đề xuất (hoàn khoảng 96,3%; cửa Hòa 12:1 khoảng 97,1%).

## 4. Ảnh còn thiếu quan trọng nhất

Chỉ xem hoặc dùng chế độ thử, không cược.

1. **Mini Poker**: cuộn hộp hướng dẫn để thấy bảng hệ số. Chỉ cần xem.
2. **Bắn cá (cả 5 trò)**: bảng cá và hệ số trong menu; chuỗi trúng rồi hạ cá, khung 100 ms trở xuống. Riêng Mỹ Nhân Ngư đã có bảng hệ số.
3. **Bầu Cua, Xóc Đĩa Mini, Tài Xỉu**: chuỗi lắc và mở bát, 200-300 ms một ảnh; trang luật (nút "?").
4. **Màn dọc trên điện thoại thật** cho hầu hết các trò: nhiều bố cục dọc trong đặc tả mới là đề xuất, chưa có ảnh đối chiếu.
5. **Slot** (Mahjong Ways 2, Wild Bounty): bảng trả thưởng và một lượt quay.
6. **Bên trong bàn Live**: đủ một vòng cược, khóa, mở, trả.
7. **Plinko, Aviator, Cao Thấp**: quay liền một lượt từ đầu tới lúc trả.

Có ảnh nhưng chưa có đặc tả: `5-lions-dance`, `gates-of-olympus` (kẹt ở màn tải) và `avia-masters` (mới có màn khởi động). Chưa đủ để viết, cần chụp lại.

## 5. Quy tắc giữ cho mọi việc

- Hình tự dựng, không chép hình, tên, nhân vật của họ.
- Tỉ lệ áp chung mọi người. LIVE không suýt trúng giả, không thắng giả, tài khoản máy ghi "Máy".
- Chip vui, không nạp, không đổi thưởng.
- Làm trên DEV, xong hết mới chuyển LIVE một lần. Việc đụng chip cần Opus review.
