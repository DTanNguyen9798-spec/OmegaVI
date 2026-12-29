# C168 là một cái vỏ bọc 5.858 game của bên khác

Phần C168 trưng ra là sảnh, ví và bộ máy khuyến mãi. Mỗi game mở trong khung nhúng của nhà cung cấp. Muốn học cách vẽ và logic game thì phải nhìn vào từng nhà cung cấp; muốn học cách giữ chân thì nhìn vào lớp vỏ.

Với game Poker của bạn: lấy cách chia sáng của Mahjong Ways, sự gọn gàng của Aviator, sảnh dọc của WG và cách khớp bài thật với màn hình của Baccarat trực tiếp. Bỏ thời gian tải 45 giây và toàn bộ phần thưởng gắn với tiền cược.

Quan sát ngày 28/12/2026, số dư 0, không nạp, không cược. Đã mở 9 game; phạm vi và phần chưa xem nằm ở cuối trang.

![Màn chơi Mahjong Ways](img/24-mahjong-man-choi.jpg)

![Sảnh V8 Poker](img/21-poker-sanh.jpg)

![Aviator lúc máy bay đã bay đi](img/27-aviator-no.jpg)

![Sơ đồ bàn V8 Poker](img/22-poker-ban.jpg)



## 86% danh mục là nổ hũ

- Nổ hũ: 5.016
- Game bài: 410
- Blockchain: 305
- Bắn cá: 127

Ngoài ra có sảnh casino trực tiếp (hơn 15 nhà), thể thao (10 nhà) và đá gà (3 nhà), không đếm theo game.

Mục "Blockchain" thực chất là game crash và mini game như Aviator, Mines, Plinko. Không thấy dấu hiệu nào liên quan tới blockchain ở phần đã xem.

### 15 nhà nổ hũ lớn nhất, trên tổng 37

- PP: 709
- YGG: 538
- Hacksaw: 381
- Relax: 351
- MG: 305
- TP: 263
- Evoplay: 251
- BNG: 207
- PG: 175
- JILI: 168
- JDB: 116
- Nolimit City: 115
- YGR: 113
- BT Gaming: 103
- Spade: 100

### Các mục còn lại theo nhà cung cấp

- **Game bài (410):** JILI 72, KY 47, KingMidas 46, 2J 40, WG 38, FG 36, Rich88 34, V8 33, KX 33, Funkygames 21, Baison 6, BT Gaming 4.
- **Blockchain (305):** INOUT 68, BGaming 54, TURBO 51, XGAME 33, T1 32, IDN 26, WG 19, Spribe 9, PP 8, AS Gaming 5.
- **Bắn cá (127):** TP 29, JILI 14, Dragoon Soft 14, JDB 11, YGR 10, BT Gaming 10, Baison 8, MG 8, FC 5, CHOICE 5, CQ9 5, Spade 5, 2J 2, 168Game 1.
- **Tên na ná nhau:** 168Game có "Treasures of Aztec II" và "Wild Bounty Deluxe" đứng cạnh các tựa gần giống của PG. WG và TP cũng có tên tương tự. Chưa kiểm tra quan hệ bản quyền.

## Hàng nghìn game, khoảng mười kiểu luật

Phần lớn khác nhau ở hình và bảng trả thưởng. Dòng ghi "đã mở" dựa trên màn hình thật; các dòng khác là luật phổ biến của thể loại, từng nhà có thể khác.

| Kiểu                                              | Cách chơi                                                                                    | Lõi logic                                                                                                     | Trạng thái                         |
|---------------------------------------------------|----------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------|------------------------------------|
| Nổ hũ (slot)                                      | Chọn mức cược, bấm quay. Ký hiệu khớp từ trái sang thì trả thưởng; Scatter mở lượt miễn phí. | RNG chọn kết quả trước, hoạt ảnh chỉ diễn lại. Biến thể: đường cố định, ways, rơi liên hoàn, giữ và quay lại. | Đã mở: Mahjong Ways                |
| Crash                                             | Cược trước khi bay, hệ số tăng dần, rút trước khi bay mất.                                   | Điểm nổ định sẵn đầu ván; server chốt lệnh theo giờ nhận.                                                     | Đã mở: Aviator                     |
| Mines, Tower, Chicken Road                        | Mở từng ô hoặc bước từng bước, mỗi bước an toàn tăng hệ số; dừng lúc nào cũng được.          | Hệ số bằng nghịch đảo xác suất sống sót nhân RTP.                                                             | Đã mở: Mines                       |
| Plinko, Dice, Limbo, HiLo                         | Thả bóng hoặc đoán cao thấp, chỉnh độ rủi ro.                                                | Plinko theo phân bố nhị thức; Dice và Limbo là một số ngẫu nhiên so ngưỡng.                                   | Chưa mở                            |
| Bắn cá                                            | Mỗi viên đạn là một lần cược. Cá to trả cao nhưng khó chết.                                  | Thường mỗi phát trúng là một lần quay số với xác suất chết xấp xỉ RTP chia hệ số.                             | Đã mở: Jackpot Fishing, Ocean King |
| Poker Texas                                       | 2 lá tẩy, 5 lá chung, bốn vòng cược, thắng khi mọi người bỏ hoặc bài mạnh nhất.              | Người đấu người; nhà cái thu 5% tiền thắng.                                                                   | Đã mở sảnh V8, WG                  |
| Bài Việt: Phỏm, Tiến Lên, Mậu Binh, Liêng, Cát Tê | Đánh theo lượt hoặc xếp bài rồi so.                                                          | Máy trạng thái theo lượt, kiểm nước đi ở server, thu phí trên tiền thắng.                                     | Chưa mở                            |
| Tài Xỉu, Xóc Đĩa, Bầu Cua                         | Đặt cửa trong thời gian đếm ngược, cả phòng chung một kết quả.                               | Ván theo đồng hồ, một kết quả cho mọi người. Cửa có lãi cho nhà cái nhờ tỷ lệ trả hoặc trường hợp đặc biệt.   | Đã mở sảnh Tài Xỉu                 |
| Baccarat, Rồng Hổ, Ngầu Hầm                       | Đặt cửa Con, Cái, Hòa hoặc so bài với nhà cái.                                               | Luật rút bài cố định, người chơi không ảnh hưởng kết quả.                                                     | Đã xem Baccarat trực tiếp          |
| Casino trực tiếp                                  | Xem chia bài thật qua video, đặt cửa trên lớp phủ.                                           | Nhận diện lá bài, đồng bộ theo mốc thời gian của video.                                                       | Đã xem: Baccarat 11                |
| Thể thao, đá gà                                   | Cược kết quả trận theo tỷ lệ.                                                                | Tỷ lệ chứa sẵn phần lãi của nhà cái; kết quả đến từ nguồn ngoài.                                              | Chưa mở                            |

## Chín game đã mở và cách chúng được dựng

### V8 Poker

- **Bố cục:** màn ngang; nhân vật bên trái, kệ gồm hai hàng, mỗi hàng bốn phòng. Bàn trong ảnh trợ giúp có 9 ghế, pot, nút dealer, mã ván, bong bóng hành động.
- **Chuyển động:** nhân vật chớp mắt và lắc người, thẻ phòng nhúc nhích. Khả năng cao là hoạt ảnh xương hoặc mesh.
- **Màu:** nâu, vàng kim, nỉ đỏ rượu. Lục, lam, tím, cam phân cấp phòng rất dễ nhớ.
- **Lỗi:** viền trắng quanh lá bài ở Sảnh Cao Thủ, dòng chạy chữ đè logo, sai chữ "Frè-Flop", tải 35 đến 45 giây, lần mở đầu báo "đăng nhập ở nơi khác".

![Sảnh V8 Poker. Tên tài khoản đã làm mờ.](img/21-poker-sanh.jpg)

### Mahjong Ways (PG)

- **Bố cục:** cột dọc khoảng 9:16 giữa màn ngang, hai bên là nền mờ. Hệ số trên cùng, lưới ở giữa, nút quay ở tầm ngón cái.
- **Ánh sáng:** nền đỏ trầm, quân bài trắng ngà, vàng chỉ dành cho phần thưởng. Đây là phân cấp thị giác tốt nhất trong các game đã xem.
- **Cách vẽ (suy luận):** ký hiệu từ atlas, cuộn dùng mask, hào quang Scatter cộng sáng. Wild và Scatter tràn khỏi ô để nổi bật.
- **Tải:** khoảng 45 giây. Phần luật đã đọc không thấy ghi RTP.

![Lưới 5×4 với ô mạ vàng, Wild và Scatter.](img/24-mahjong-man-choi.jpg)

### Aviator (Spribe)

- **Bố cục:** ba cột gồm danh sách cược, sân bay, chat. Đóng chat thì sân giãn ra.
- **Hình:** gần đen, một máy bay đỏ, một con số lớn. Ít tài nguyên mà căng thẳng nhờ hệ số tăng liên tục.
- **Cách vẽ (suy luận):** giao diện là DOM, sân là canvas, đường cong vẽ vector, tia nền là một texture xoay.
- **Lỗi:** chat tràn spam số điện thoại dùng ký tự gạch để né lọc; nút nổi của C168 che cột trái.

![Pha chờ cược. Đã làm mờ chat vì có số điện thoại.](img/28-aviator-cho.jpg)

### Jackpot Fishing (JILI)

- **Cách chơi:** chọn cỡ đạn rồi bắn, mỗi viên trừ tiền ngay. Hạ được cá thì nhận thưởng; vài con mở thêm vòng xoay. Có khóa mục tiêu, bắn tự động, ngư lôi, đóng băng (giá 30).
- **Bố cục:** nhìn từ trên xuống, súng nằm mép dưới, số dư và mức cược gắn ngay dưới từng súng. Người trong bàn cùng thấy một đàn cá.
- **Hình:** cá đổ bóng xuống cát, con trùm chiếm gần nửa màn hình, tia bắn và vụ nổ cộng sáng. Có vẻ là cá 3D dựng sẵn thành sprite.
- **Khóa theo mức cược:** hũ lớn chỉ mở khi cược từ 5, hũ Lucky từ 0,8, hũ Speed từ 0,2.
- **Nhịp đốt tiền:** một người cùng bàn bắn mức 0,1, số dư từ 30,60 còn 5,30 sau khoảng một phút.
- **Vào game:** ba lớp che liên tiếp gồm cửa sổ sự kiện, quảng cáo Giáng sinh và bảng xếp hạng.

![Bàn cá đang chạy, tôi chỉ ngồi xem.](img/33-ban-ca.jpg)

### Ocean King Jackpot (JILI)

- **Chọn chế độ ngay cửa vào:** "Chế độ hướng dẫn" dùng tiền huấn luyện, bên cạnh là "Chế độ tiền mặt thật". Đây là cách đưa người mới vào game đáng học nhất trong các game đã xem.
- **Hướng dẫn tại chỗ:** nền tối đi, chỉ chừa sáng khẩu súng của bạn, kèm mũi tên và một câu ngắn "Tháp pháo của bạn đây". Nút "Bỏ qua" luôn hiện.
- **Bàn chơi:** bốn vị trí súng, số dư huấn luyện 200, mức đạn 0,2. Có "Đánh cá thông minh" và khóa mục tiêu. Hai vũ khí Pháo Phượng Hoàng và Sức Mạnh Của Rồng ghi 1 và 1,4 cạnh đồng xu, có vẻ là giá mỗi lần dùng.
- **Giải đấu:** cửa sổ Fish_Tournament che màn hình trước khi chơi, kéo dài 24 giờ, đòi mức cược tối thiểu 1, tức gấp 5 mức đạn đang chọn.
- **Chưa đo được:** tỷ lệ hạ cá và hệ số thưởng. Màn hình chuyển đen khi tôi thử bắn, không rõ nguyên nhân, nên chưa ghi nhận phát nào.

![Bước đầu của phần hướng dẫn.](img/42-ocean-huong-dan.jpg)

### Tài Xỉu (V8)

- **Cách chơi:** đoán tổng 3 xúc xắc. Xỉu 4 đến 10, Tài 11 đến 17. Ra bộ ba thì cả hai cửa đều thua.
- **Lãi nhà cái:** trả 1,985 (hiểu là gồm cả vốn), xác suất thắng 105/216, tức người chơi nhận về 96,5%. Nhà cái giữ khoảng **3,5%** mỗi lượt cược.
- **Sảnh:** bốn cột màu, mỗi cột hiện 15 kết quả gần nhất và tỷ lệ Tài, Xỉu. Cách bày này gợi cảm giác có "cầu" để đoán, trong khi mỗi lần lắc độc lập.
- **Chặn:** số dư 0 không vào được bàn, thông báo chỉ mời nạp tiền.

![Lịch sử kết quả chiếm phần lớn sảnh.](img/30-tai-xiu-sanh.jpg)

### Texas Hold'em (WG)

- **Khác V8:** màn dọc, mỗi phòng là một chiếc bàn oval nhìn từ trên, nút "Bắt đầu nhanh" cố định ở đáy. Vào sảnh dưới 20 giây.
- **Mức vào tối thiểu:** 10, 100, 200, 500 cho blind lớn 2, 10, 20, 50, tức 5 đến 10 BB, vẫn rất nông.
- **Điểm yếu:** chữ có dấu bị rơi sang font khác ("Thể", "Giải trí"), dịch sai "Thể Thao", "Phòng Cờ".
- Với điện thoại, đây là mẫu sảnh đáng tham khảo hơn V8.

![Sảnh WG, bố cục dọc.](img/39-wg-poker.jpg)

### Mines (Spribe)

- **Cách chơi:** lưới 5×5 giấu mìn, mở từng ô, dừng để nhận tiền bất cứ lúc nào.
- **Kiểm chứng:** 3 mìn, ô đầu trả 1,10x. Xác suất an toàn 22/25 = 88%, nên người chơi nhận về khoảng 96,8%.
- **Hình:** chỉ có gradient, ô bo góc và một màu cam cho hệ số kế tiếp. Rất ít tài nguyên mà vẫn rõ ràng.

!["Kế tiếp: 1.10x" báo trước phần thưởng của bước sau.](img/40-mines.jpg)

## Dealer thật: lá bài có mã vạch

Đây là phần đáng học nhất cho phòng live của bạn. Tôi xem trọn một ván Baccarat của Sexy và chụp từng bước. Ảnh đã cắt chỉ còn mặt bàn.

![1. Nhận cược: bài đã chia nhưng úp. Đồng hồ xanh chuyển đỏ khi sắp hết, vùng cược đổi màu theo.](img/35-live-cuoc.jpg)

![2. Khóa cược: máy quay cắt sang cận cảnh, vùng cược xám đi. Lật 8 cơ và 9 bích, màn hình hiện đúng hai lá đó.](img/36-live-lat.jpg)

![3. Rút lá thứ ba: 2 rô. Thấy rõ mã vạch in giữa mặt bài.](img/37-live-la-3.jpg)

![4. Kết quả: 7 thắng 3, cửa thắng sáng lên, bảng cầu cập nhật.](img/38-live-ket-qua.jpg)

### Rút ra được gì

- Mã vạch cho thấy bài được quét bằng máy (suy luận, vì không thấy đầu đọc). Đáng tin hơn nhận diện qua camera.
- Bài số không bao giờ hiện trước bài thật ở các khung đã chụp, nên không lộ kết quả.
- Hai góc máy: toàn cảnh lúc cược, cận cảnh lúc mở bài.
- Chữ số lớn và lá bài vẽ lại nằm riêng ở góc phải, đọc được ngay cả khi video mờ.
- Lỗi: hộp "Lỗi mạng" đè giữa bàn trong khi video vẫn chạy. Có thể do tab chạy nền.

### Áp vào Poker live

    đầu đọc quét lá  →  server lưu kín {cardId, t_quét}
      bài tẩy  → chỉ gửi cho chủ ghế
      bài chung → chờ video tới t_quét rồi mới phát
    server so lá quét với nhận diện camera
      lệch → dừng ván, gọi giám sát, hoàn điểm

- Poker khó hơn Baccarat: bài tẩy phải được quét úp, không lọt vào khung hình.
- Gắn mốc thời gian vào luồng video để client hiện lá bài đúng lúc. Độ trễ mỗi người mỗi khác.
- Hạn hành động tính theo server và cộng bù độ trễ video, nếu không người mạng chậm bị thiệt.

## Toán phía sau: những gì tính được từ màn hình

### Vòng quay vẽ 12 ô bằng nhau, xác suất thì không

- Trượt: 18%
- 0,5: 18%
- 1: 16%
- 3: 12%
- 5: 10%
- 8: 8%
- 15: 6%
- 28: 5%
- 38: 3%
- 58: 2%
- 108: 1%
- 158: 1%

Nếu mọi ô ngang nhau thì mỗi ô là 8,33%.

### Điều đó nghĩa là gì

- Trung bình một lượt là **9,01**, khớp con số trang công bố. Nếu các ô thật sự bằng nhau thì sẽ là 35,2.
- Một lượt cần 2.500 điểm, tức 2.500 tiền cược. Hoàn lại chỉ **0,36%**.
- Bảng tin 18 người trúng chỉ toàn 38 và 58. Nếu lấy ngẫu nhiên từ mọi lượt, xác suất vào khoảng 4×10⁻²⁴, nên nó gần như chắc chắn đã được lọc hoặc dựng sẵn. Dữ liệu không cho biết là cách nào.
- Điểm cộng: trang có công khai bảng xác suất, dù nằm trong tab phụ.

### Jackpot trang chủ chạy theo nhịp 5 giây

30 mẫu, cách nhau khoảng 0,6 giây. Biểu đồ có trong bao-cao.html và bao-cao.pdf.

### Đọc biểu đồ

Số tăng gần tuyến tính khoảng 3 giây rồi nghỉ khoảng 2 giây. Đây là kiểu client chạy số tới mục tiêu mới, không phải mỗi lượt cược đẩy số lên.

Giữa hai lần xem, số từng **giảm** 18,05. Một hũ tích lũy bình thường chỉ giảm mạnh khi có người trúng. Có thể là số mô phỏng, cũng có thể lệch cache; chưa kiểm tra gói tin mạng nên không kết luận.

### Aviator: lịch sử khớp mô hình chuẩn, nhưng chưa chứng minh gì

| Hệ số từ | Thấy (24 ván) | Mô hình |
|----------|---------------|---------|
| 1,5x     | 17            | 15,5    |
| 2x       | 11            | 11,6    |
| 3x       | 7             | 7,8     |
| 5x       | 2             | 4,7     |
| 10x      | 2             | 2,3     |
| 20x      | 2             | 1,2     |

Mô hình P(hệ số ≥ x) = RTP/x, với RTP 97% là giả định. Mẫu quá nhỏ để ước lượng RTP.

Với mô hình này, rút sớm hay muộn đều có cùng kỳ vọng. Không có mốc rút nào thắng được nhà cái.

### V8 Poker: 5% trên tiền thắng

| Blind | Vào tối thiểu | Phòng có "Cược"  |
|-------|---------------|------------------|
| 2/4   | 30 (7,5 BB)   | 30 (cược 20)     |
| 6/12  | 140 (11,7 BB) | 270 (cược 60)    |
| 13/26 | 270 (10,4 BB) | 500 (cược 130)   |
| 40/80 | 700 (8,8 BB)  | 1.400 (cược 400) |

"Cược" nhiều khả năng là ante 5 BB. Ở phòng 2/4, trả ante xong chỉ còn 2,5 BB, gần như buộc all-in ngay. Stack nông làm ván nhanh và giảm vai trò kỹ năng.

### Vòng tính của Mahjong Ways

Cược 0,40 = 20 × chip 0,02 × mức 1. Số đường của một ký hiệu bằng tích số ô khớp trên các cuộn liên tiếp từ trái. Đoạn dưới dựng lại từ luật đọc được; bảng trả thưởng và dải cuộn không có.

    spin(free):
      grid = draw(rng);  mult = free ? [2,4,6,10] : [1,2,3,5];  i = 0
      loop:
        wins = evaluateWays(grid)            // 3+ cuộn liên tiếp từ trái, Wild thay thế
        if wins rỗng: break
        total += wins * chip * level * mult[min(i, 3)]
        ô thắng mạ vàng (cuộn 2-4) -> WILD;  ô thắng khác -> xóa
        rơi xuống;  lấp ô mới;  i++
      scatter >= 3 -> freeSpins += 12 + 2 * (scatter - 3)
      return total, log                      // server tính xong, client chỉ diễn lại

## Hầu hết phần thưởng được trả theo tiền cược

### "Thưởng đến 100%" chỉ đúng khi nạp đúng 50

- Nạp 50: 100%
- 100: 68%
- 300: 46%
- 500: 37,6%
- 1.000: 28,8%
- 5.000: 13,8%
- 10.000: 10,3%
- 50.000: 7,8%
- 300.000: 3%

Phần trăm thưởng tại từng mốc. 1 điểm = 1.000 đồng. Phải cược (nạp + thưởng) × 3 mới được rút.

### Chi phí thật của từng hoạt động

- **Điểm danh 15 ngày:** tổng đúng 1.000 điểm (1 triệu đồng), nhưng mỗi ngày phải nạp 100 và cược 800. Cộng lại là nạp 1.500, cược 12.000. Bốn ngày cuối chiếm 57% tiền thưởng.
- **VIP 1:** cược 30.000 để có các khoản cộng lại 37, tức 0,12%. Khoản lương tuần, tháng còn đòi cược thêm.
- **Hoàn trả casino:** 0,40% tiền cược hợp lệ.
- **Mời bạn:** 0,2% tổng cược của người được mời, thắng hay thua đều tính.
- **Nhiệm vụ:** tải app 8 đến 188, xác minh SMS 2 đến 68. Banner thì ghi "tặng 68K miễn phí".

### Mánh thiết kế và dấu hiệu rủi ro

- Lời mời lớn tách khỏi điều kiện: banner nói "rinh ngay 1 triệu", điều kiện nạp và cược nằm ở popup khác.
- Dồn thưởng cuối chuỗi để người chơi tiếc công; nút "Cược Ngay" đặt cạnh chữ "lương".
- Đổi tài khoản ngân hàng hoặc tên sau khi nhận thưởng thì bị thu hồi cả thưởng lẫn tiền thắng.
- "Quyền giải thích cuối cùng thuộc về nền tảng."
- Banner khuyên cài app 1.1.1.1 để "không lo bị chặn".
- Giấy phép Curaçao ở chân trang là tự khai và chưa được kiểm chứng. Chưa kiểm tra việc rút tiền.

## Khung điều hướng tốt, lớp quảng cáo phá nó

### Nên học

- Thanh đáy 5 mục, cột danh mục trái, lưới 3 cột, lặp lại ở mọi màn.
- Xanh \#0053DF cho hành động, cam cho phần thưởng. Skin đổi bằng biến CSS.
- Tìm kiếm, Lịch sử, Yêu thích ở mọi danh mục.
- Tiến độ VIP hiện điều kiện và nút ngay từng dòng.
- Popup có "Hôm nay không cần nhắc" và "Ẩn vĩnh viễn".

### Lỗi nặng nhất

- Hai nút nổi và nút TOP che tên game, che cả dấu bảo trì ở ô WM Casino.
- Tải lạnh lâu: sau 5 giây vẫn là khung xám.
- Ô game bài toàn ảnh phụ nữ cầm bài, không phân biệt được game.
- Chữ xanh nhạt và cam trên nền trắng khó đọc; nút bị cắt thành "ĐIỂM DA…"; "Chúc M/ay Mắn" gãy giữa từ.
- Lỗi dịch "Pocker"; nhiều game khác nhau cùng tên "Kho Báu".
- Bảo trì chỉ có icon cờ lê, không báo giờ mở lại.

**Kỹ thuật:** Vue 3 + Vite, một trang, CSS Modules. Trang chủ có 977 node; tải lại khi có cache mất 2,7 giây. Game chạy trong iframe có sandbox. Có web push, gtag và captcha trượt.

## Áp dụng cho game Poker của bạn

**Đọc trước khi viết code:** Nghị định 147/2024 không cấp phép cho game dùng hình ảnh lá bài và cấm mua bán điểm, vật phẩm ảo giữa người chơi ([VietNamNet](https://vietnamnet.vn/en/vietnam-tightens-online-gaming-rules-bans-casino-style-and-card-based-games-2346909.html), [Nhân Dân](https://nhandan.vn/ocop/nghi-dinh-moi-cam-mua-ban-vat-pham-ao-trong-tro-choi-dien-tu-tren-mang-giua-nhung-nguoi-choi-post844806.html)). Không cho rút tiền chưa đủ để hợp lệ nếu phát hành tại Việt Nam. Cần luật sư xác nhận cho cả game lẫn tính năng tặng điểm.

### Dựng hình

- **Engine:** PixiJS v8 + TypeScript cho bàn; menu, chat, cửa hàng để DOM. Chọn Cocos nếu cần editor và bản native.
- **Lớp, dưới lên:** phòng, bàn, bóng, pot, bài chung, ghế, bài tẩy, chip bay, nhãn, hiệu ứng sáng, HUD, hộp thoại.
- **Atlas:** đùn mép 2px, đệm 4px, thống nhất premultiplied alpha để không dính viền trắng như V8.
- **Ngân sách tải:** chơi được trong 2,5 MB và 4 giây trên 4G; phần còn lại nạp sau, tổng 8 MB.
- **Vẽ:** tối đa 40 draw call lúc nghỉ, 70 lúc cao điểm; dưới 200 hạt.

### Thời lượng hoạt ảnh (ms)

- Chia 1 lá: 220 ms
- Lật 1 lá: 240 ms
- Flop: 620 ms
- Đặt chip: 260 ms
- Gom chip: 560 ms
- Bỏ bài: 200 ms
- Thắng pot: 1.850 ms

Mục tiêu thiết kế, cần chỉnh lại trên máy thật.

### Luồng ván

    WAITING → BLINDS → DEAL → PREFLOP
      → FLOP → TURN → RIVER → SHOWDOWN → SETTLE
    Còn 1 người chưa fold     → SETTLE
    Không ai còn quyền cược   → mở hết bài chung
    Hết giờ                   → check, nếu không được thì fold
    Nối lại                   → snapshot + sự kiện sau lastSeq
    Đăng nhập trùng           → sessionEpoch mới thắng, giữ ghế

### Bắt buộc ở server

- Trộn bài bằng CSPRNG và Fisher–Yates; không dùng phép chia dư.
- Client chỉ gửi ý định, không bao giờ nhận bài tẩy của người khác.
- Sổ cái bút toán kép, số nguyên, chỉ ghi thêm. Mỗi lệnh có khóa chống lặp.
- Chia side pot theo từng mức all-in; người fold góp nhưng không nhận.
- Một actor cho mỗi bàn, lưu log để phát lại ván.
- Phòng dealer thật: xem sơ đồ ở mục Dealer thật.

### Giữ chân kiểu lành mạnh

- Điểm danh miễn phí, thưởng gần phẳng, lỡ ngày không mất chuỗi.
- VIP là khung, avatar, lưng bài; lên cấp bằng số ván, không bằng điểm đã cược.
- Mức vào bàn 40 đến 100 BB để kỹ năng có đất diễn.
- Rake có trần, chỉ dùng để rút chip khỏi kinh tế game.
- Nếu được phép tặng điểm: tách điểm miễn phí, đặt trần gửi và nhận, theo dõi cả việc cố ý thua để chuyển chip.

### Đừng mang sang

- Jackpot, người thắng hoặc số online không có thật.
- Vòng quay vẽ ô sai với xác suất.
- Thưởng buộc nạp hoặc cược; hoàn trả theo tiền thua.
- Gợi ý nạp ngay sau khi thua; nút nổi trên bàn chơi.
- Bất kỳ đường đổi điểm ra tiền, thẻ hay quà.
- Hình, logo, nhân vật của V8, PG hay Spribe.

## 45 ảnh đã chụp


![Điểm danh](img/01-diem-danh.jpg)

![Trang chủ](img/02-trang-chu.jpg)

![Jackpot và người thắng](img/03-jackpot-thang-lon.jpg)

![Casino](img/04-casino.jpg)

![Nổ hũ](img/05-no-hu.jpg)

![Blockchain](img/06-blockchain.jpg)

![Bắn cá](img/07-ban-ca.jpg)

![Game bài](img/08-game-bai.jpg)

![Thể thao](img/09-the-thao.jpg)

![Đá gà](img/10-da-ga.jpg)

![VIP](img/11-vip.jpg)

![Khuyến mãi](img/12-khuyen-mai.jpg)

![Nạp đầu](img/13-nap-dau.jpg)

![Nhiệm vụ](img/14-nhiem-vu.jpg)

![Hoàn trả](img/15-hoan-tra.jpg)

![Vòng quay](img/16-vong-quay.jpg)

![Bảng xác suất](img/17-xac-suat.jpg)

![Danh mục V8](img/18-v8-danh-muc.jpg)

![Danh mục slot](img/19-slot-danh-muc.jpg)

![Mahjong Ways](img/24-mahjong-man-choi.jpg)

![Luật Mahjong Ways](img/25-mahjong-luat.jpg)

![Luật lượt miễn phí](img/26-mahjong-free-spin.jpg)

![V8 báo trùng phiên](img/20-poker-loi-phien.jpg)

![Sảnh V8 Poker](img/21-poker-sanh.jpg)

![Bàn V8 trong trợ giúp](img/22-poker-ban.jpg)

![Phí 5% của V8](img/23-poker-hue-hong.jpg)

![Aviator kết thúc](img/27-aviator-no.jpg)

![Aviator chờ cược](img/28-aviator-cho.jpg)

![Aviator đang bay](img/29-aviator-bay.jpg)

![Sảnh Tài Xỉu](img/30-tai-xiu-sanh.jpg)

![Tỷ lệ trả Tài Xỉu](img/31-tai-xiu-ty-le.jpg)

![Tài Xỉu đòi nạp tiền](img/32-tai-xiu-chan.jpg)

![Bắn cá JILI](img/33-ban-ca.jpg)

![Chọn sảnh bắn cá](img/34-ban-ca-san.jpg)

![Baccarat nhận cược](img/35-live-cuoc.jpg)

![Baccarat lật bài](img/36-live-lat.jpg)

![Baccarat lá thứ ba](img/37-live-la-3.jpg)

![Baccarat kết quả](img/38-live-ket-qua.jpg)

![Ocean King chọn chế độ](img/41-ocean-che-do.jpg)

![Ocean King hướng dẫn](img/42-ocean-huong-dan.jpg)

![Ocean King giải đấu](img/43-ocean-giai-dau.jpg)

![Mines](img/40-mines.jpg)

![Danh sách bắn cá JILI](img/44-jili-ban-ca.jpg)

![Danh sách nổ hũ PG](img/45-pg-no-hu.jpg)

![Sảnh Poker WG](img/39-wg-poker.jpg)

## Phạm vi và phần chưa xem

- **Đã xem:** trang chủ, 7 danh mục, VIP, khuyến mãi, nhiệm vụ, hoàn trả, vòng quay và 9 game: V8 Poker, WG Poker và Tài Xỉu (chỉ tới sảnh), Mahjong Ways, Mines, Ocean King (màn chơi), Aviator, bắn cá JILI và Baccarat trực tiếp (xem đang chạy).
- **Bị chặn:** WG Poker và Tài Xỉu V8 không cho số dư 0 vào bàn. Bàn V8 Poker chưa thử vào, nhưng cùng nhà và cũng có mức vào tối thiểu nên nhiều khả năng tương tự.
- **Mở không thành:** một slot cao bồi của PG đứng ở màn chờ hơn 13 giây rồi tôi dừng; Jackpot Fishing mở lần hai cũng kẹt sau mốc 99%. Không rõ do mạng, trang hay phiên chơi.
- **Chưa mở:** xóc đĩa, bài Việt, thể thao, đá gà và khoảng 5.850 game còn lại. Mở hết mất chừng 45 giây mỗi game, tức hơn 70 giờ chỉ để tải.
- **Số lượng game** lấy từ chính danh mục của trang, chưa loại trùng.
- **Engine, RTP thật, độ công bằng và việc rút tiền** chưa được kiểm chứng.
