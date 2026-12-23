# Đặc tả: Sicbo (toàn màn)

Nguồn: `sicbo/1-tai.jpg` đến `8-tong-diem.jpg`, `ho-so/sicbo-thiem-thu.md`. Khung ảnh 911x512, số % là ước lượng.
Ký hiệu: **[Thấy]** có trong ảnh, **[Đoán]** suy ra, **[Đề xuất]** ý cho OmegaVI.

## 1. Luật, cửa cược, trả thưởng
Ba xúc xắc thường. Ghi đúng như trên bàn:

| Cửa | Tỉ lệ ghi trên bàn |
|---|---|
| TÀI, XỈU | 1:2 |
| Chẵn, Lẻ | 1:2 |
| Tổng 4 / 17 | 1:61 |
| Tổng 5 / 16 | 1:31 |
| Tổng 6 / 15 | 1:18 |
| Tổng 7 / 14 | 1:13 |
| Tổng 8 / 13 | 1:9 |
| Tổng 9, 10, 11, 12 | 1:7 |
| Cặp hai mặt khác nhau (15 ô) | 1:6 |
| Một mặt (Một đến Sáu) | 1:2 khi có 1 viên, 1:3 khi có 2 viên, 1:4 khi có 3 viên |
| Đôi giống nhau (6 ô dưới Chẵn và Lẻ) | **chưa rõ**, không thấy số |
| Bão đúng mặt (6 ô ba viên giống nhau) | **chưa rõ** |
| BÃO Bất Kỳ | **chưa rõ** |

- [Thấy] Ván #573322 ra 6-4-4, tổng 14, TÀI. Các ô sáng: TÀI, Chẵn, tổng 14, đôi 4-4, cặp 4-6, Bốn, Sáu.
- [Thấy] Ván #573323 ra 4-1-1, tổng 6, dải chữ "6 XỈU".
- [Thấy] Có hệ số x2 rơi vào một cửa: ván 6-4-4 là đôi 4-4; ván trước đó là cặp 1-2. Góc trên phải nhắc cửa x2 của "1 phiên trước".
- Cách chọn cửa x2, lúc công bố, x2 nhân phần nào: **chưa rõ**. Ảnh lúc đặt cược không báo cửa x2 của ván đang chạy.
- Khi ra bão thì Tài/Xỉu/Chẵn/Lẻ có thua không: **chưa rõ**. Lịch sử có màu vàng riêng cho Bão.
- [Đoán] Tỉ lệ đã gồm tiền gốc, vì dòng "1 viên trả 1:2, 2 viên 1:3, 3 viên 1:4" khớp kiểu lãi 1/2/3 lần cộng gốc. Cần bảng luật để chắc.

Nếu giả định đó đúng và chưa tính x2, hoàn trả trung bình (tự tính trên 216 khả năng):
| Cửa | Hoàn trả |
|---|---|
| Tổng 4/17, 5/16, 6/15, 7/14 | 84,7%; 86,1%; 83,3%; 90,3% |
| Tổng 8/13, 9/12, 10/11 | 87,5%; 81,0%; 87,5% |
| Cặp hai mặt | 83,3% |
| Một mặt | 92,1% |
| Tài/Xỉu | 97,2% nếu bão thua, 100% nếu bão vẫn tính |

[Thấy] Mã MD5 hiện khi đặt cược; hết ván đổi thành KEY, mở đầu bằng kết quả `[6,4,4]` rồi tới chuỗi ngẫu nhiên; có nút chép.

## 2. Bố cục màn ngang
| Phần | Vị trí x | Vị trí y | Ghi chú |
|---|---|---|---|
| Nút menu | 2-6% | 3-11% | Trượt ra: Đóng, BXH, Cài đặt, Lịch sử, Giới thiệu |
| Phiên và MD5/KEY | 6-28% | 2-11% | Hai dòng, nút chép bên phải |
| Đồng hồ | 31-39% | 1-15% | Vòng tròn, dải chữ trạng thái bên dưới |
| Linh vật | 41-59% | 0-19% | Chủ thể giữa mép trên |
| Chuông hoặc khay nhỏ | tâm 50% | 16-28% | Chuông úp khi đặt, khay có xúc xắc khi đã mở |
| Nút bàn tay | ~68% | ~7% | Có gạch đỏ, [Đoán] tắt nặn |
| Lịch sử 11 chấm | 71-93% | 7-11% | Chú giải ba màu phía trên |
| Nút thống kê | ~95% | ~7% | Tròn |
| Kết quả ván trước | 12-28% | 13-18% | Tổng, tên cửa, 3 xúc xắc |
| Bàn cược | 7-93% | 18-84% | Hơi phối cảnh, dưới rộng hơn trên |
| TÀI / XỈU | 12-23% / 77-88% | 20-40% | Hai ô lớn hai đầu |
| Chẵn / Lẻ và 6 ô đôi | 24-38% / 63-76% | 20-40% | Tên ở trên, đôi ở dưới |
| 6 ô bão | 38-45% / 55-63% | 23-39% | Xếp dọc |
| BÃO Bất Kỳ | 45-55% | 28-40% | Ô cam giữa |
| Tổng 4-17 | 12-89% | 41-53% | 14 ô, mỗi ô khoảng 5,5% |
| 15 cặp | 12-88% | 55-68% | Mỗi ô khoảng 5%, 1:6 ghi hai đầu |
| Một đến Sáu | 10-90% | 69-78% | 6 ô, mỗi ô khoảng 13% |
| Người chơi | 1-9% và 91-99% | 15-71% | Mỗi bên thấy 3 người trong khung hình; ghi chú cũ nói tổng 8, chưa kiểm được |
| Chat / số người khác | ~5% / ~93% | ~79% | Nút tròn |
| Hồ sơ mình | 2-24% | 86-98% | Ảnh, tên, số dư |
| Khay 6 chip | 25-75% | 85-98% | Chip khoảng 7%; 1K, 5K, 10K, 50K, 100K, 1M |
| ĐẶT LẠI / GẤP ĐÔI | 76-88% / 88-99% | 87-96% | Xám khi không dùng được |

Màn dọc: **không có ảnh, chưa rõ**.
[Đề xuất] Dọc: thanh trên 7%; đĩa và đồng hồ 20%; Tài/Xỉu/Chẵn/Lẻ 14%; ba thẻ chuyển "Tổng", "Cặp và đôi", "Một mặt và bão" 34%; chip 10%; nút 8%. Thẻ có đặt cược mang chấm và số chip. Không ép cả bàn vào bề ngang dọc vì ô sẽ nhỏ hơn đầu ngón tay.

## 3. Trạng thái và thời gian
| Bước | Điều thấy | Thời gian |
|---|---|---|
| Tải | Tranh tên trò, thanh tiến trình | Ghi chú: khoảng 1 phút ở lần đầu |
| Chờ cược | "CHỜ CƯỢC", thấy số 33, 28, 23; chip có màu | [Đoán] 30-35 giây |
| Xóc chuông | Chưa có ảnh | Chưa rõ |
| Mở | Bàn tối, khay lớn giữa màn, 3 xúc xắc | Khoảng 0,5 giây trước khi ra chữ (theo ghi chú) |
| Công bố | Dải đỏ "6 XỈU" phía trên khay | Khoảng 2-3 giây (theo ghi chú) |
| Đánh dấu cửa trúng | Ô trúng sáng nhẹ, chip còn đủ (ảnh 2) | Chưa rõ |
| Trả thưởng | Đồng hồ 0, ô trúng sáng mạnh, chỉ còn chip cửa thắng, biển x2 | Chưa rõ |
| Ván mới | Đếm lại từ khoảng 33, huy hiệu thắng của ván cũ vẫn hiện tới khoảng giây 28 | Khoảng 5 giây chồng lên ván mới |

Khay chip và nút chuyển xám ở mọi bước không nhận cược.

## 4. Chuyển động, hiệu ứng, ăn mừng
- [Thấy] Chip nhỏ xuất phát từ người chơi, nhất là nút "người khác", bay vào ô rồi gom thành chồng.
- [Thấy] Lúc mở: nền tối, khay đen viền xanh neon, vành lửa cam xoay, tia sáng.
- [Thấy] Ô trúng nền cam, viền vàng toả sáng. Biển vàng "x2" đặt lên ô được nhân.
- [Thấy] Người thắng: 3 sao, số tiền, dải "THẮNG" màu cam; nhóm còn lại gộp một số (94,18M).
- [Đoán] Biển x2 rơi xuống, chip thua bị hút đi (chỉ có ảnh trước và sau).
- Mức ăn mừng khác nhau theo tiền thắng: **chưa rõ**; các huy hiệu đã thấy đều 3 sao.

[Đề xuất] Mức ăn mừng theo lãi ròng cả ván:
| Mức | Điều kiện | Hiệu ứng |
|---|---|---|
| 0 | Hoà hoặc lỗ dù có cửa trúng | Sáng cửa trúng, ghi số nhận lại, không có chữ "THẮNG" |
| 1 | Lãi dưới 3 lần tổng cược | Chip bay về, số cộng, 1 giây |
| 2 | Lãi từ 3 đến dưới 15 lần | Vành sáng quanh khay, xu bắn, 2 giây |
| 3 | Lãi từ 15 lần hoặc trúng bão | Biển lớn, xu rơi toàn màn, 3-4 giây, bỏ qua được |

## 5. Màu, chất liệu, ánh sáng, chữ
- Bàn nỉ xanh dương xám (mẫu `#33507A`), mép kim loại tối viền đồng.
- TÀI đỏ cam, Chẵn xanh lục, Bão cam, Lẻ tím, XỈU xanh ngọc (mẫu `#1581B0`).
- Mặt 1 và mặt 4 chấm đỏ, còn lại chấm đen; xúc xắc trắng bo góc, bóng nhẹ.
- Linh vật vàng bóng, có mắt và ngọc xanh làm điểm nhấn; nguồn sáng ấm ở giữa trên.
- Tên cửa kiểu chữ có chân trang trí, vàng kem; tỉ lệ dùng chữ không chân xanh nhạt; số tổng vàng đậm.

## 6. Điểm hay, điểm dở
Hay:
- Nhiều cửa nhưng đọc được nhờ vẽ mặt xúc xắc và chia tầng rõ.
- Lúc mở, làm tối bàn và phóng to khay: chỉ còn một chỗ để nhìn.
- Dọn chip thua, giữ chip thắng giúp hiểu kết quả ngay.
- KEY có kết quả ở đầu, dễ đối chiếu với mã công bố trước.

Dở:
- Chồng chip che số tổng, mặt xúc xắc và tên cửa.
- Thiếu tỉ lệ của đôi, bão, bão bất kỳ trên bàn.
- Ô cặp nhỏ, khó bấm trên điện thoại.
- Huy hiệu thắng ván cũ đè lên ván mới; nút sự kiện che người chơi và cửa Chẵn.
- Nhiều cửa cùng sáng dễ khiến người lỗ tưởng mình thắng.
- MD5 đã cũ, không nên dùng để cam kết kết quả.

## 7. Đề xuất cho OmegaVI
Tên và linh vật của họ không dùng lại. OmegaVI dùng chủ thể riêng, ví dụ chuông đồng hoa văn sóng nước.

Hình cần dựng:
| Hình | Độ khó | Ưu tiên |
|---|---|---|
| Bàn cược dạng véc-tơ, ô vẽ bằng mã, ngang và dọc | Vừa | A |
| Bộ 6 mặt xúc xắc phẳng và 3D dùng chung với Tài Xỉu | Vừa | A |
| Bộ chip 6 mức, bản thường, chọn, khoá | Dễ | A |
| Khay lớn và chuông úp, tách lớp | Vừa | B |
| Vành sáng, dải công bố, viền ô trúng | Vừa | B |
| Chủ thể trang trí trên bàn | Khó | C |

Việc lập trình:
| Việc | Độ khó | Ưu tiên |
|---|---|---|
| Bảng cửa và tỉ lệ dạng dữ liệu, một nguồn dùng cho cả màn hình và máy chủ | Vừa | A |
| Tính thưởng mọi cửa ở máy chủ, kiểm thử đủ 216 khả năng (cần Opus review) | Vừa | A |
| Máy trạng thái ván và đồng bộ giờ | Vừa | A |
| Đặt nhiều cửa, Đặt lại, Gấp đôi, Huỷ | Vừa | A |
| Bố cục dọc theo thẻ, vùng bấm tối thiểu 44 px | Khó | B |
| Chip bay, gom chồng, giới hạn số chip vẽ; chồng nằm góc ô để không che chữ | Vừa | B |
| Cam kết kết quả: công bố SHA-256 của kết quả và chuỗi ngẫu nhiên trước khi nhận cược, lộ khoá sau ván | Vừa | B |
| Chat, danh sách người chơi | Vừa | C |
| Cửa x2 | Khó | C |

Nếu làm x2: chọn ngẫu nhiên độc lập với tiền cược và người chơi, công bố trước khi khoá cược, ghi vào luật và tính vào tỉ lệ hoàn trả.
Tỉ lệ đôi, bão, bão bất kỳ phải do chủ dự án chốt; không lấy từ ảnh vì ảnh không có.
Bản LIVE: kết quả chốt trước hoạt cảnh, không diễn suýt trúng, tỉ lệ chung mọi người, tài khoản máy ghi "Máy" ở cả danh sách và huy hiệu thắng.

**Ưu tiên chung của trò: B** (làm sau Tài Xỉu để dùng lại xúc xắc, chip, máy trạng thái).

## 8. Ảnh còn thiếu
1. Bảng luật: tỉ lệ đôi, bão, bão bất kỳ; cách tính x2; luật khi ra bão.
2. Chuỗi xóc chuông và nhấc chuông, 200-300 ms một ảnh.
3. Lúc biển x2 xuất hiện và chip thua bị rút.
4. Một ván ra bão.
5. Giây đầu tiên của ván và lúc khoá cược.
6. Màn thống kê, BXH, lịch sử, cài đặt.
7. Màn dọc, và khung không bị nút sự kiện che.
