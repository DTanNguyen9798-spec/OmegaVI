# Tổng hợp đặc tả và thứ tự việc

Lập 23/12/2026, viết lại mục 1, 2, 4 ngày 24/12/2026. Nguồn: đặc tả trong `dac-ta\`, `dung-hinh.md`, `docs/cloud/hang-cho.md` và code ở `D:\Code\OMEGAVI-dung` (`b0ded3d`). Hạn dự án: 03/01/2027.

**Điểm chính:** phần hình của các trò ưu tiên đã ghép gần hết. Việc còn lại chủ yếu là **máy chủ giữ kết quả và chip**, rồi tới cách chơi của bắn cá và slot. Tôi so bằng cách đọc code và ghi chú, chưa chạy thử game.

## 1. Đã xong (theo `dung-hinh.md`, hàng chờ và lịch sử commit)

| Trò | Đã có | Còn thiếu |
|---|---|---|
| Tài Xỉu | hình mới, nặn bát, lịch sử, biển thắng lớn | bản MD5 |
| Rồng Hổ | hình mới, ô sảnh, băng quảng cáo | vài chỗ vụn ở đầu hổ |
| Xóc Đĩa | hình mới, Cược lại, Gấp đôi, ô sảnh | |
| Bầu Cua | hình mới | |
| Mini Poker, Cao Thấp, Thả Bi | hình mới, ô sảnh | |
| Sicbo, Tài Xỉu Hai Nhịp | hình mới | điện thoại thấp còn phải cuộn |
| Baccarat | lá thứ ba nằm ngang, điểm theo nhịp lật, sáng cửa thắng | vén bài, dải kết quả: chưa kiểm |
| Diều | bảng trạng thái, vạch tự thu | |
| Bắn cá, 5 bàn | hình mới gồm cua đồng riêng, 20 khung bơi thêm, bốn mức đạn, kỹ năng, bảng luật | xem mục 2 |
| Slot | thang hệ số, ô trúng lóe, bảng trả thưởng; thêm Vườn Trái Ngọt, Kho Ngọc Cổ | xem mục 2 |

Hầu hết ghi chú dựng hình đều ghi chưa thử trên điện thoại thật.

## 2. Thứ tự nên làm

| # | Việc | Trò trong repo | Vì sao ở vị trí này | Độ khó | Mức |
|---|---|---|---|---|---|
| 1 | **Máy chủ rút kết quả và giữ chip**, rồi khóa `PUT /api/save` | mọi trò, đi theo 7 bước của `docs/chong-an-gian.md` | người chơi còn sửa được chip; bắt buộc trước LIVE. Cần Opus review, làm lần lượt | Khó | A |
| 2 | **Bắn cá, sửa nhanh**: gộp số thắng, thu nhỏ số của "Máy", chỉ chỗ người mới, chọn số viên và mức dừng cho Tự bắn, hiện chip mỗi giây | 5 bàn chung `g/luoi.js` | lợi cho cả 5 bàn, không đổi tỉ lệ. Nhịp bắn chờ chủ dự án chốt | Dễ | A |
| 3 | **Slot, sửa nhanh**: chạm bỏ qua ở `quay.js`, chọn số lượt và mức dừng Tự quay, hiện phép tính thắng | các trò quay | không đổi tỉ lệ | Dễ | A |
| 4 | **Bắn cá: ăn mừng theo lãi ròng của mẻ**, huy hiệu nhỏ cạnh súng cho cá x20-x45 | 5 bàn | tránh mừng khi đang lỗ; biển giữa bàn hiện quá dày khi bắn nhanh | Vừa | A |
| 5 | **Bắn cá: đợt cá xếp hình** | 5 bàn | khác biệt lớn nhất về cảm giác chơi; chỉ đổi đường bơi | Vừa | A |
| 6 | Thử trên điện thoại thật | mọi trò | cần người cầm máy | Dễ | A |
| 7 | Bắn cá: nổ lệch nhịp, đàn cá nhỏ dày hơn ở đồ họa Cao, nhãn hệ số cho con đang ngắm, kính nứt theo vùng | 5 bàn | tô điểm, cần đo khung hình | Vừa | B |
| 8 | Slot: câu dạy luật lúc chờ, phóng to nấc hệ số, gom phần code chung | các trò quay | làm trước trò quay mới | Vừa | B |
| 9 | Baccarat vén bài, dải kết quả; sảnh bàn chung | `baccarat`, `live.js` | kiểm lại phần đã có trước khi làm | Vừa | B |
| 10 | Cá có tính năng, vòng nhân | 5 bàn | chờ chủ dự án duyệt luật; tính vào 95,5%; sau việc 1 | Khó | B |
| 11 | Trò quay mới: nhiều đường, rơi nối tiếp, thang hệ số | mới | mô phỏng trước khi dựng hình; có thể sau hạn | Khó | B |
| 12 | Xì Dách, Tiến Lên theo Q7, Q8 | `xidach`, `tienlen` | lỗi Tiến Lên và Đếm Lá bị ăn quá 100% đã nằm ở mục "Chờ bạn" của hàng chờ | Khó | B |
| 13 | Để sau: bàn bắn trên sông, trùm hệ số thay đổi, thang nhân đôi, Quay Số, Baccarat một người, Xóc Đĩa Live/Bình luận | | chưa đủ dữ liệu hoặc quá nặng | | C |

**Chạy song song được:** việc 2, 4, 5, 7 cùng sửa `g/luoi.js` nên làm lần lượt; việc 3 và 8 ở nhóm slot chạy song song với nhóm bắn cá được. Việc 1 làm riêng.

**Chờ chủ dự án chốt:**
1. Nhịp bắn cá. Đang cài 17-42 viên/s, các trò tham khảo đo được 3-8. Giữ nhanh thì nên hiện chip mỗi giây; hoặc hạ xuống khoảng 8-12.
2. Có làm cá tính năng và vòng nhân không.

Chi tiết từng việc: bắn cá ở `jackpot-fishing.md` mục 11, slot ở `mahjong-ways-2.md` mục 9.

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

1. **Bảng cá và hệ số của 4 trò bắn cá** (Jackpot Fishing, Ocean King, Happy Fishing, Boom Legend). Đợt 24/12 chưa chụp được: nút "?" và "Tiếp tục" bị một lớp trong suốt chặn. Mỹ Nhân Ngư đã có.
2. **Bắn cá**: chuỗi trúng rồi hạ cá, khung 100 ms trở xuống; một đợt cá xếp hình từ đầu đến cuối.
3. **Slot** (Mahjong Ways 2, Wild Bounty): bảng trả thưởng và một lượt quay.
4. **Mini Poker**: cuộn hộp hướng dẫn để thấy bảng hệ số.
5. **Bầu Cua, Xóc Đĩa Mini, Tài Xỉu**: chuỗi lắc và mở bát, 200-300 ms một ảnh; trang luật.
6. **Màn dọc trên điện thoại thật** cho hầu hết các trò.
7. **Bên trong bàn Live**: đủ một vòng cược, khóa, mở, trả.
8. **Plinko, Aviator, Cao Thấp**: quay liền một lượt từ đầu tới lúc trả.

Có ảnh nhưng chưa có đặc tả: `5-lions-dance`, `gates-of-olympus` (kẹt ở màn tải) và `avia-masters` (mới có màn khởi động). Chưa đủ để viết, cần chụp lại.

## 5. Quy tắc giữ cho mọi việc

- Hình tự dựng, không chép hình, tên, nhân vật của họ.
- Tỉ lệ áp chung mọi người. LIVE không suýt trúng giả, không thắng giả, tài khoản máy ghi "Máy".
- Chip vui, không nạp, không đổi thưởng.
- Làm trên DEV, xong hết mới chuyển LIVE một lần. Việc đụng chip cần Opus review.
