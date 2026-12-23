# Đặc tả: Lô Đề (chọn số theo kỳ quay)

Nguồn: `anh/lo-de/` gồm 01-02 (sảnh), 03 (tải trận), 04-09, 11, 16 (màn chơi và các tab), 10 (cài đặt), 12-15 (giới thiệu) và `ghi-nhanh.md`.
Quy ước: **[Thấy]** = có trong ảnh. **[Tính]** = tính từ số trong ảnh. **[Đoán]** = suy luận. **[Đề xuất]** = ý cho OmegaVI.

Không có ảnh nào về lúc quay số, công bố kết quả hay thắng thua.

**Việc cần chủ dự án chốt trước:** trò này dùng kết quả xổ số thật, và giống lô đề ăn tiền ngoài đời, là hoạt động bị cấm ở Việt Nam. Dù OmegaVI chỉ dùng chip vui, tôi đề xuất không lấy kết quả xổ số thật và không gọi là "Lô Đề", mà làm trò quay số riêng, tự quay trong game (mục 7).

## 1. Luật, cửa cược, trả thưởng

### Đọc được trong ảnh [Thấy]
- Kết quả lấy từ xổ số thật: "Sử dụng kết quả Xổ Số Kiến Thiết chính thức để ghi đề" (13).
- Có ô chọn ngày và ô chọn miền. Mọi ảnh đều đang ở Miền Bắc; trang giới thiệu có nhắc Đài Miền Trung.
- Sáu nhóm cửa: ĐÁNH LÔ, LÔ XIÊN, LÔ TRƯỢT, ĐÁNH ĐỀ, 3 CÀNG, ĐẦU ĐUÔI.

| Cửa | Cách tính thắng | Giá và trả thưởng |
|---|---|---|
| Đánh lô, Lô 2 số (Miền Bắc) | 2 chữ số cuối, xét cả 27 giải | Mức cược x 27; mỗi lần số về trả x99 |
| Đánh lô, Lô 3 số | 3 chữ số cuối "trong cả lô" (15) | Chưa rõ |
| 3 càng (Miền Bắc) | 3 chữ số cuối giải Đặc Biệt (15) | Chưa rõ |
| 3 càng (Miền Trung) | Dòng luật bị cắt, chưa rõ | Chưa rõ |
| Lô xiên, Lô trượt, Đánh đề, Đầu đuôi | Chưa rõ | Chưa rõ |

Ví dụ của họ (05): ghi số 79 giá 5K, trả 5K x 27 = 135K. Số về 1 lần nhận 5K x 99 = 495K, về n lần nhận 5K x 99 x n.

"1 ăn 900" có trên màn tải và ô sảnh, nhưng không ảnh nào nói thuộc cửa nào. Có thể là 3 càng [Đoán].

### Tính thêm [Tính]
Giả định các số cuối ngẫu nhiên đều và 495K là toàn bộ số nhận về:
- Trung bình một số về 0,27 lần mỗi kỳ. Trả về 0,27 x 99 / 27 = **99%**.
- Xác suất về ít nhất một lần: 1 - 0,99^27 = **23,8%**.
- Về một lần, lãi ròng là 495K - 135K = 360K, tức 2,67 lần tiền đã trả, không phải 99 lần.

### Chỗ ảnh lệch nhau hoặc lệch ghi chú
- Ảnh 04 ghi "Thanh toán 1 lô. Thắng gấp 34 lần", năm 2021, đồng hồ 01:23:12. Các ảnh sau ghi 27 lô, 99 lần, năm 2026, đồng hồ khoảng 02:54. Khả năng 04 là dữ liệu mẫu hiện ra trước khi tải xong [Đoán]. Không dùng số 34.
- Đồng hồ là giờ:phút:giây. Khi thoát còn 02:53:42, tức **gần 2 giờ 54 phút**, không phải "2 phút 53 giây" như ghi chú.
- Tab THỐNG KÊ ghi "**Chọn nhiều nhất** trong ngày", tức số được người chơi chọn nhiều, không phải số hay về.
- Ảnh minh họa ngang (13) có 10 số, 10.000 mỗi số, tổng 9.2M. Theo luật x27 phải là 2,7M. Hình minh họa không khớp luật.

**Chưa rõ thêm:** mức cược nhỏ nhất và lớn nhất, số lượng số tối đa một vé, có hủy vé được không, trần thắng, giờ khóa cược, giờ trả thưởng.

## 2. Bố cục

### Màn dọc [Thấy] 04-09
% tính theo cột game (x 93-818 px) và chiều cao ảnh 967 px, sai số khoảng 1-2%.

| Thành phần | x % | y % |
|---|---|---|
| Dòng chữ chạy hoặc đổi câu | 24-76 | 1-4 |
| Khung chính | 13-87 | 6-100 |
| Ô ngày / ô miền | 15-49 / 51-85 | 9-15 |
| Đánh lô / Lô xiên / Lô trượt | 15-38 / 39-61 / 62-85 | 17-23 |
| Đánh đề / 3 càng / Đầu đuôi | 15-38 / 39-61 / 62-85 | 24-31 |
| Lô 2 số / Lô 3 số | 27-49 / 51-73 | 38-43 |
| Dòng giá và mức thắng, nút "i" | 19-63 / 64-71 | 49-52 |
| Ô nhập số, chứa nút Bảng Chọn Số ở x 69-84 | 15-85 | 54-59 |
| Ô mức cược mỗi số / Tổng tiền | 15-49 / 50-85 | 61-65 |
| ĐẶT CƯỢC | 37-63 | 69-74 |
| Thanh tab: Ghi đề, KQXS, Thống kê, Vé cược, Chat | 15-85 | 79-85 |
| Menu / avatar / tên và số dư | 14-22 / 23-31 / 31-52 | 88-94 |
| Đồng hồ đếm ngược | 53-78 | 88-94 |
| Nút biểu đồ xanh | 78-86 | 88-94 |

Nút biểu đồ trùng biểu tượng với nút "Soi Cầu" ở màn ngang, nên khả năng là cùng chức năng [Đoán].

Các màn khác:
- **Hộp "i"** (05): bong bóng x 21-86, y 54-73, có mũi nhọn chỉ vào nút. Nó che ô nhập và nút ĐẶT CƯỢC.
- **KQXS** (06): bảng 8 hàng từ Giải Bảy tới Giải ĐB, tổng 27 số, y 17-61. Ba nút Chuẩn, 2 Số, 3 Số ở y 63-69.
- **Thống kê** (07): lưới 4x4, viên số trên, số lần dưới, y 22-60. Nút 2 Số, 3 Số ở y 62-70.
- **Vé cược** (08): khi trống có lời nhắn và nút XEM THÊM ở giữa. Hai ô ngày và miền ẩn đi.
- **Menu** (09): cột dọc trượt lên từ nút menu, x 14-22, y 59-94: Thoát, Cài đặt, Lịch sử, Giới thiệu, X.
- **Cài đặt** (10): tấm trượt từ đáy, y 31-100, hai công tắc Nhạc nền và Hiệu ứng, nền sau làm mờ.
- **Giới thiệu** (12-15): trang nền xám đen, mục đánh số La Mã.

### Màn ngang [Thấy], chỉ từ hình minh họa nhỏ 13
% theo chính hình đó. Chưa có ảnh chạy thật.

| Thành phần | x % | y % |
|---|---|---|
| Tab trái: KQXS, Thống kê, Vé cược, Chat | 0-35 | 0-8 |
| Ngày và miền của bảng trái | 2-35 | 12-18 |
| Bảng kết quả / nút Chuẩn, 2 Số, 3 Số | 2-35 | 19-73 / 75-83 |
| Ngày, miền của phần cược / nút Soi Cầu | 38-70 / 85-98 | 2-8 |
| Sáu nhóm cửa, một hàng | 38-98 | 12-20 |
| Lô 2 số / Lô 3 số | 50-67 / 70-86 | 24-32 |
| Dòng giá, nút "i" | 48-85 | 38-46 |
| Ô nhập số | 40-96 | 48-57 |
| Mức cược / Tổng tiền | 40-67 / 69-96 | 61-70 |
| ĐẶT CƯỢC | 58-78 | 77-88 |
| Dòng ghi nguồn kết quả | 21-79 | 94-98 |

Màn ngang hợp lý hơn màn dọc: xem kết quả và chọn số cùng lúc, không phải đổi tab.

## 3. Trạng thái và thời gian

| Trạng thái | Nguồn | Mô tả |
|---|---|---|
| TẢI | [Thấy] 03 | Bìa game, thanh tải và phần trăm |
| NHẬN CƯỢC | [Thấy] 04-09 | Đồng hồ đếm ngược theo giờ |
| KHÓA CƯỢC, QUAY SỐ, TRẢ THƯỞNG | Không có ảnh | Chưa rõ |

Khoảng cách kỳ quay: chưa rõ; dùng xổ số thật nên khả năng mỗi ngày một kỳ cho Miền Bắc [Đoán].

[Đề xuất] nhịp OmegaVI, mỗi kỳ 90 giây, để trong cấu hình:

| Bước | Thời gian | Ghi chú |
|---|---|---|
| Nhận vé | 60 s | 5 s cuối đồng hồ đổi màu và có tiếng tích |
| Khóa, chốt vé | 2 s | Máy chủ từ chối vé đến muộn |
| Quay 9 số thường | 9 x 1,2 s = 10,8 s | Số trùng vé của mình sáng ngay |
| Quay số chính, 3 chữ số | 3 x 1,5 s = 4,5 s | Lần lượt trăm, chục, đơn vị |
| Trả thưởng, ăn mừng | 6 s | Chạm để bỏ qua |
| Nghỉ, mở kỳ mới | 6,7 s | Nút "Chọn lại vé cũ" |

Vào giữa lúc quay thì hiện ngay các số đã ra rồi chạy tiếp. Rời trò thì vé vẫn được trả, vào lại xem trong Vé của tôi.

## 4. Chuyển động, hiệu ứng, ăn mừng

[Thấy]
- 03: bóng số và xu bay quanh quả bóng lớn, tia sáng tỏa từ tâm, thanh tải có hạt sáng ở đầu.
- Dòng chữ trên cùng đổi câu giữa các ảnh, nội dung là vè số đề và mơ thấy gì thì ghi số gì.
- Tab đang chọn đổi sang đỏ cam và nhô cao hơn các tab khác một chút.

Cách đổi tab, âm thanh, cảnh quay số, mức ăn mừng: **chưa rõ**.

[Đề xuất]
- Quả cầu trong suốt đảo bóng nhẹ khi nhận vé, đảo mạnh khi quay. Bóng lăn theo máng ra khay kết quả.
- Kết quả đã chốt ở máy chủ trước khi bóng ra; hoạt cảnh chỉ diễn lại đúng số đó.
- Mọi bóng ra cùng nhịp. Không quay chậm hay rung riêng khi số gần trùng vé người chơi.

Mức ăn mừng theo **tổng nhận / tổng chip đã đặt trong kỳ**:

| Mức | Tỉ lệ | Hiệu ứng | Dài |
|---|---|---|---|
| 0 | 0 | Vé mờ đi, ghi số chip đã đặt | 0,5 s |
| 1 | Trên 0 tới 1 | Số trúng sáng, ghi rõ số ròng, không có chữ "Thắng" | 0,8 s |
| 2 | Trên 1 tới dưới 5 | Vé viền sáng, chip bay về | 1,5 s |
| 3 | 5 tới dưới 50 | Thêm dải chữ, bụi sáng quanh số trúng | 2,5 s |
| 4 | Từ 50 | Bóng trúng phóng lớn giữa màn, tia sáng, chữ lớn | 4 s, chạm để bỏ qua |

Có chế độ giảm chuyển động.

## 5. Màu, chất liệu, ánh sáng, chữ

[Thấy], mã màu lấy một điểm từ JPG nên chỉ gần đúng:
- Nền ngoài xanh dương sậm (#023457), viền khung xanh lam sáng (#0482ab).
- Lòng khung gần đen ở trên (#001018), ngả xanh tím ở dưới (#0b1b4c), có lưới ô mờ và mặt sàn lưới phối cảnh.
- Nút thường: đen bóng, viền xanh ngọc phát sáng, vệt phản chiếu ở góc trái.
- Nút đang chọn: đỏ cam cho nhóm cửa và tab, cam vàng (#fb7b00) cho lựa chọn con.
- Nút ĐẶT CƯỢC xanh lục bóng, viền sáng. Đây là nút xanh lục duy nhất trên màn.
- Đồng hồ kiểu số điện tử, chữ xanh lục trên ô tối.
- Chữ giao diện không chân, hơi hẹp, góc bo. Số quan trọng màu vàng.
- Màn tải và ô sảnh: bóng số nhựa bóng nhiều màu, tên trò vàng khối nổi. Phong cách này tươi hơn hẳn màn chơi bên trong.
- Cài đặt và Giới thiệu dùng nền xám phẳng, chữ khác, trông như của một ứng dụng khác.

[Đề xuất] OmegaVI: không dùng bộ xanh neon lưới ô này. Hướng tự dựng: gian quay số hội chợ đêm, quả cầu thủy tinh khung gỗ và đồng, bóng sứ men màu kem viền xanh ngọc, vé giấy có răng cưa. Số trên bóng và trên vé dùng chung một bộ chữ.

## 6. Điểm hay, điểm dở

Hay:
- Dòng giá và mức thắng nằm ngay trên ô nhập, nút "i" có ví dụ bằng số cụ thể.
- Tổng tiền hiện riêng trước khi đặt.
- Bảng kết quả rõ thứ bậc, giải Đặc Biệt lớn và vàng; có chế độ xem chỉ 2 hoặc 3 số cuối.
- Màn vé trống có lời hướng dẫn và nút đi tiếp.
- Đồng hồ luôn hiện ở mọi tab.

Dở:
- Chờ hàng giờ mới có kết quả, màn chơi không có gì chuyển động đáng xem.
- "Thắng gấp 99 lần" dễ hiểu nhầm, vì phải trả gấp 27; lãi thật khi về một lần chỉ 2,67 lần.
- Sáu nhóm cửa dùng tiếng lóng, người mới khó hiểu.
- Hộp "i" che ô nhập và nút đặt; mở menu nó vẫn không đóng.
- Biểu tượng sự kiện của sảnh đè lên ô ngày và ô miền, không đọc được đủ ngày.
- Số mẫu (34 lần, năm 2021) có vẻ lộ ra lúc mới vào.
- Vè số đề và Soi Cầu làm người chơi tin rằng đoán trước được số.
- Bìa có bóng 3D đẹp nhưng trong màn chơi không có quả bóng nào.

## 7. Đề xuất cho OmegaVI

### Luật đề xuất, cần chủ dự án chốt
Tên tạm: "Quay Số". Mỗi kỳ máy chủ quay 9 số thường (00-99) và 1 số chính (000-999). Các lần quay độc lập, số được phép trùng nhau. "Mười số" bên dưới gồm 9 số thường và 2 chữ số cuối của số chính.

| Cửa | Điều kiện | Xác suất | Trả, gồm cả vốn | Trả về |
|---|---|---|---|---|
| Có mặt | Số 2 chữ số có trong mười số, tính theo từng lần ra | Ít nhất 1 lần: 9,56% | x9,7 mỗi lần | 97% |
| Đuôi chính | Đúng 2 chữ số cuối của số chính | 1% | x97 | 97% |
| Trọn số chính | Đúng cả 3 chữ số | 0,1% | x970 | 97% |
| Một chữ số | Đúng hàng chục, hoặc đúng hàng đơn vị của số chính | 10% | x9,7 | 97% |
| Cặp đôi (làm sau) | Cả 2 số khác nhau cùng có trong mười số | 0,83% | x116,7 | 96,96% |

- Đặt bao nhiêu trả bấy nhiêu, không nhân ngầm với số lượng giải.
- Mức cược chia hết cho 10 chip để không phải làm tròn.
- Cửa x970 cần giới hạn mức cược. Nên giới hạn cược thay vì đặt trần nhận, vì trần nhận làm giảm tỉ lệ trả về.
- Trước khi xác nhận hiện: số lượng số, chip mỗi số, tổng chip, số nhận nếu trúng.
- Không làm Soi Cầu, vè số hay "số sắp về". Trang lịch sử ghi rõ các kỳ độc lập, kết quả cũ không dự báo kỳ sau.
- Không có Lô Trượt ở bản đầu, để giữ bốn cửa dễ hiểu.

### Bố cục đề xuất
Màn dọc: thanh trên y 0-7; quả cầu và khay kết quả y 8-36; tab bốn cửa y 38-44; lưới số y 45-72 (cuộn, hoặc chọn hàng chục trước rồi hàng đơn vị); chip và tổng y 74-82; Xác nhận vé y 84-92; Vé của tôi, Lịch sử, Luật y 93-99.

Màn ngang: quả cầu và khay kết quả x 2-42; lưới số 10x10 x 44-80; vé, tổng và nút xác nhận x 82-98.

Lưới 10x10 trên máy rộng 390 px chỉ cho ô khoảng 37 px, hơi nhỏ để chạm. Vì vậy bản dọc nên dùng cách chọn hai bước.

### Hình cần dựng (tự làm)
| Việc | Khó | Ưu tiên |
|---|---|---|
| Nền gian quay số, bản dọc và ngang | Vừa | A |
| Quả cầu, máng và khay bóng (Blender) | Khó | A |
| Bóng: 3 màu men, số ghép bằng lớp chữ riêng | Vừa | A |
| Ô số: thường, đã chọn, trúng, khóa | Dễ | A |
| Vé giấy: đang soạn, đã chốt, trúng, trượt | Dễ | A |
| Tab, nút xác nhận, đồng hồ | Dễ | A |
| Tên trò và ô ngoài sảnh | Vừa | B |
| Hiệu ứng mức 3-4 | Vừa | B |

### Lập trình
| Việc | Khó | Ưu tiên |
|---|---|---|
| Đồng hồ kỳ ở máy chủ, trạng thái mở, khóa, quay, trả; tự phục hồi khi khởi động lại | Khó | A |
| Rút số bằng bộ sinh ngẫu nhiên an toàn, chỉ rút sau khi đã khóa vé | Vừa | A |
| Trừ chip và ghi vé trong một giao dịch, mã vé chống gửi trùng | Khó, cần review riêng | A |
| Trả thưởng theo lô, chạy lại không trả hai lần | Khó, cần review riêng | A |
| Chọn số, tính tổng, chọn lại vé cũ | Vừa | A |
| Kiểm thử từng cửa: tính đúng và mô phỏng ít nhất 10 triệu kỳ | Dễ | A |
| Diễn cảnh quay theo kết quả, vào giữa chừng vẫn khớp | Vừa | A |
| Vé của tôi, lịch sử kỳ, trang luật lấy số từ cùng cấu hình | Dễ | A |
| Công bố SHA-256 của hạt giống kèm muối trước giờ nhận vé, mở sau khi quay | Vừa | B |
| Cửa Cặp đôi | Vừa | B |
| Danh sách số được chọn nhiều, ghi rõ là lượt chọn | Dễ | C |

Ưu tiên trong hai bảng là thứ tự nội bộ, chỉ áp dụng nếu trò được duyệt làm.

LIVE: tỉ lệ áp chung mọi người, không đổi theo người chơi, số dư hay tổng vé của kỳ. Vé hoặc thông báo thắng của tài khoản máy phải ghi "Máy". Chỉ dùng chip vui, không nạp, không đổi.

**Ưu tiên cả trò: C.** Lý do: cần chủ dự án chốt hướng trước, chưa có ảnh cảnh quay số, màn gốc ít thứ để học về hình. Nếu đồng ý làm bản Quay Số tự quay thì nâng lên B; đồng hồ kỳ có thể dùng chung với các trò theo ván như tài xỉu.

## 8. Ảnh còn thiếu
Chỉ xem, không đặt.
1. Lúc đồng hồ về 0, khóa cược, công bố kết quả: 1 khung mỗi 0,5-1 giây. Lần chụp trước còn gần 2 giờ 54 phút, nên phải canh giờ quay lại.
2. Dòng giá và hộp "i" của Lô 3 số, Lô xiên, Lô trượt, Đánh đề, 3 càng, Đầu đuôi.
3. Bảng Chọn Số khi mở, không xác nhận.
4. Danh sách miền và đài; dòng giá khi chọn Miền Trung, Miền Nam.
5. Toàn bộ trang Giới thiệu, cuộn liền mạch, nhất là các mục III-V và từ VII trở đi.
6. KQXS ở chế độ 2 Số và 3 Số; Thống kê ở chế độ 3 Số.
7. Nút biểu đồ xanh (Soi Cầu), Lịch sử, Chat.
8. Màn ngang chạy thật và màn điện thoại dọc.
9. Màn chơi khi đã tắt biểu tượng sự kiện, để thấy đủ ô ngày và miền.
10. Vé đang chờ, vé trúng, vé trượt: chỉ lấy từ video hướng dẫn có sẵn.
11. Hộp xác nhận thoát.
