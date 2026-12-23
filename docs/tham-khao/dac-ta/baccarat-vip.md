# Đặc tả: Baccarat VIP

Nguồn: `baccarat-vip/` (net, a1, a2, b1-b9, c1-c18, to1-to3), ghi chú `ho-so/baccarat-vip.md`.
Quy ước: **[Thấy]** có trong ảnh; **[Ghi chú]** người chụp ghi; **[Đoán]** suy luận; **[Đề xuất]** ý cho OmegaVI. % tính trên khung 1280x720.

## 1. Luật, cửa cược, trả thưởng

| Cửa | Tỉ lệ trên ô [Thấy] |
|---|---|
| Nhà Con | 1:1 |
| Nhà Cái | 0.95:1 |
| Hòa | 8:1 |
| Con Đôi | 11:1 |
| Cái Đôi | 11:1 |
| Tài | 0.54:1 |
| Xỉu | 1.5:1 |

- Thứ tự bài: 1 Con, 2 Cái, 3 Con, 4 Cái, 5 và 6 là lá rút thêm. Số in sẵn trên lưng bài. [Thấy]
- Ván #4069894: Con 8, 5, Q = 3; Cái J, Q, 3 = 3; kết quả HÒA. Điểm là hàng đơn vị của tổng, J và Q tính 0. [Thấy]
- Ván đó có 6 lá và ô Tài sáng cùng ô Hòa. Bảng đếm có Tài 71 + Xỉu 31 = 102, bằng Con 40 + Cái 52 + Hòa 10. Vậy ván nào cũng ra Tài hoặc Xỉu. [Thấy] Tài là 5-6 lá, Xỉu là 4 lá. [Đoán, khớp ảnh]
- Khi Hòa, chip ở Con và Cái rời ô; số cộng của người chơi khớp với hoàn cược (xem mục 6). [Đoán]
- Có "CHUỖI MD5" trước khi mở, sau ván đổi thành "KẾT QUẢ" kèm dãy 6 lá. [Thấy]
- Chip thấy được: 50K, 100K, 200K, 500K, 1M, 5M, còn chip bị khuất bên phải.
- **Chưa rõ:** bảng luật rút lá thứ ba, số bộ bài, giới hạn cược, Đôi có xét chất không, cách kiểm chuỗi MD5, chip bị khuất.

## 2. Bố cục

### Màn ngang [Thấy]
| Thành phần | x % | y % |
|---|---|---|
| Nút menu tròn | 1.5-5.5 | 15-22 |
| Cầu hạt | 12.5-40 | 1-18.5 |
| Dải MD5 / Kết quả + COPY | 12.5-40 | 19-23 |
| Người chia | 45-55.5 | 2-25 |
| Bảng đếm 7 dòng | 61-71 | 1-19 |
| Cầu lớn | 72.5-100 | 1-19 |
| Bàn oval | 6-96 | 21-93 |
| Số ván | 18.5-25.5 | 25-28 |
| Bài Con / bài Cái | 32-44 / 56-68 | 29-43 |
| Đồng hồ | 47-53 | 31-41 |
| 2 lá dự phòng / hộp bài | 69.5-75.5 / 76.5-81 | 23-30 / 20-28 |
| Tài / Con Đôi | 10-26 | 44-59 / 60.5-75 |
| Nhà Con | 27-44 | 44-75 |
| Hòa | 45-55 | 44-75 |
| Nhà Cái | 56-73 | 44-75 |
| Xỉu / Cái Đôi | 74-90 | 44-59 / 60.5-75 |
| Dải cầu nhỏ | 27-73 | 77-80 |
| Chip và 2 mũi tên | 25-75 | 80-94 |
| Nút danh sách người chơi | 77-84 | 82-95 |
| Mình | 9-21 | 80-99 |
| 3 người mỗi bên | 1-13 và 90-100 | 20-81 |

Không thấy nút Lặp lại, Hoàn tác hay Xác nhận.

### Màn dọc
Chưa có ảnh. [Đề xuất] 9:16:
| Thành phần | y % |
|---|---|
| Thanh trên, nút cầu | 0-6 |
| Người chia, 2 người chơi mỗi bên | 6-24 |
| Bài Con trái, Cái phải, đồng hồ giữa | 25-40 |
| Con (x 3-38), Hòa (x 40-60), Cái (x 62-97) | 42-60 |
| Tài, Xỉu, Con Đôi, Cái Đôi: 4 ô một hàng | 61-70 |
| Cầu hạt 1 dải | 71-77 |
| Chip | 78-89 |
| Lặp lại, Gấp đôi, Hoàn tác, số dư | 90-98 |

## 3. Trạng thái ván và thời gian

Tính theo giờ lưu tệp b1-c18, khung cách ~0,4 giây (b) và ~1,3 giây (c). Mốc 0 là lúc đồng hồ về 0, ước 0,9 giây sau b9.

| Trạng thái | Mốc (giây) | Khung | Diễn biến |
|---|---|---|---|
| ĐẶT CƯỢC | -30 đến 0 | c13 trở đi | Chip dồn vào nhiều ở vài giây đầu; số đỏ từ 3 |
| LẬT 4 LÁ ĐẦU | 0 đến ~3 | c1-c3 | Tại c1 đã mở lá 1, 2 và đang vén lá 3 |
| RÚT LÁ 5 | ~4,5 đến 6 | c4, c5 | Bay từ góc, vén, xoay nằm ngang |
| RÚT LÁ 6 | ~7 đến 8,5 | c6, c7 | Như trên |
| CÔNG BỐ | ~8,5 | c7 | Dải cam "HÒA!", ô thắng viền vàng, thêm cầu |
| THU / TRẢ CHIP | ~10 đến 13 | c8-c10 | Đếm 03, 02, 01; chip chạy; huy hiệu và số cộng |
| CHIA MỚI | ~15 | c12 | Bài mới bay ra |
| VÁN MỚI | ~16 | c13 (số 30) | Mã ván và chuỗi MD5 mới |

Ván đo được (6 lá, Hòa) mất **~16 giây** từ 0 tới ván mới, cả vòng ~46 giây. Ghi chú cũ ghi ~20 giây; chưa đủ ảnh để biết do ván khác nhau hay do ước lượng. Ván 4 lá chắc ngắn hơn. [Đoán]

## 4. Chuyển động, hiệu ứng, ăn mừng

[Thấy]
- Lá úp trượt chéo khỏi mặt bài; điểm trên bán nguyệt xanh/đỏ cập nhật ngay.
- Chữ số đồng hồ cuộn dọc.
- Chip rơi ngẫu nhiên trong ô, có chip nghiêng.
- Viền vàng của ô thắng ván trước **còn giữ sang giai đoạn cược ván sau**: net và b1-b3 vẫn viền ở số 05-04, hết khi vào 03.
- Người thắng: huy hiệu cánh vàng đè lên ảnh, số "+..." vàng.
- Người chia là ảnh tĩnh. [Ghi chú, đo điểm màu trên 5 khung]
- **Chưa rõ:** hiệu ứng khi chính mình thắng, có mức thắng lớn riêng không, âm thanh.

[Đề xuất] mức ăn mừng theo **lãi ròng / tổng cược của ván**:
| Mức | Điều kiện | Hiệu ứng | Dài |
|---|---|---|---|
| 0 | Không lãi | Chip hoàn bay về, nhãn "Hoàn chip" màu trung tính; không huy hiệu | 0,8 s |
| 1 | Lãi trên 0 tới 1 lần | Viền ô, chip bay, số ròng | 1,2 s |
| 2 | Trên 1 tới 5 lần | Huy hiệu nhỏ, bụi vàng | 1,8 s |
| 3 | Trên 5 lần | Huy hiệu lớn, tia sáng sau bài thắng | 2,5 s, bỏ qua được |

## 5. Màu, chất liệu, ánh sáng, chữ

- Mặt bàn tím: #68157c, #5f126a ở giữa trên; #3d0e44, #380d3b ở mép; chuyển sắc mềm, không vân nỉ. [Ghi chú]
- Viền da đen tím dày ~3%, chỉ vàng mảnh. Ô viền vàng nhạt ~2px, bo góc.
- Rèm đỏ #590408 - #480004; sau người là kính vàng tối #5a4715, mờ.
- Chữ có chân: Con xanh, Cái đỏ, Hòa lục, ô phụ kem. Tổng cược vàng, to.
- Ánh sáng ấm từ trên trái, nền mờ, mặt bàn sáng giữa.

## 6. Điểm hay, điểm dở

Hay:
- Một ảnh người chia tốt + mép bàn che thân đã đủ tạo cảm giác có người ngồi.
- Ô chính rất to, vị trí đối xứng, chip bay cho thấy bàn đang đông.
- Lật vén nhanh, điểm hiện ngay, không cần tự cộng.
- Có mã cam kết trước ván và dãy bài sau ván.

Dở:
- Chip và số tiền che tên ô và tỉ lệ (rõ ở net: "NHÀ CON", "NHÀ CÁI", "TÀI").
- Viền thắng ván trước giữ sang ván mới, dễ tưởng là ô đang chọn.
- Ván Hòa vẫn gắn huy hiệu "THẮNG" kèm +6.526.546,07 cho hơn một người. Số này đúng bằng 25 lần 261.061,84, đơn vị chung của mọi tổng cược trên bàn; +4.176.989,4 bằng 16 lần. Khớp với việc chỉ nhận lại cược Con/Cái. [Đoán, dựa trên phép tính] Tức là hoàn tiền được trình bày như thắng.
- Tiền lẻ thập phân khó đọc.
- Nhiều người chơi mang tên và ảnh giống cầu thủ nổi tiếng, số dư đều "99,999+", không nhãn. Có phải máy hay không: chưa rõ.
- Hai bảng cầu lớn chiếm gần hết mép trên.

OmegaVI tránh cả sáu điểm này.

## 7. Đề xuất cho OmegaVI

### Hình cần dựng (tự làm)
| Việc | Khó | Ưu tiên |
|---|---|---|
| Dùng lại bàn, bài, chip, đồng hồ của Rồng Hổ; đổi màu mặt bàn | Dễ | A |
| 7 ô cược; tên và tỉ lệ nằm ở vùng chip không rơi vào | Vừa | A |
| Bán nguyệt điểm Con / Cái, dải kết quả | Dễ | A |
| Người chia riêng của OmegaVI, bán thân, trang phục kín | Khó | B |
| Phòng nền ngang và dọc | Vừa | B |
| Khung ảnh người chơi, nhãn "Máy", huy hiệu thắng | Dễ | B |

Không dùng tên hay ảnh người nổi tiếng.

### Lập trình
| Việc | Khó | Ưu tiên |
|---|---|---|
| Bộ luật baccarat, gồm rút lá thứ ba, kèm kiểm thử đủ mọi tổ hợp điểm | Vừa | A |
| Trả thưởng 7 cửa; Hòa hoàn Con/Cái; quy tắc làm tròn 0,95 và 0,54 | Khó, cần review riêng | A |
| Lật vén, bay và xoay lá thứ ba | Vừa | A |
| Vùng rơi chip tránh chữ; gộp chip khi quá nhiều | Vừa | B |
| Cam kết kết quả: công bố băm SHA-256 của (dãy bài + chuỗi bí mật ngẫu nhiên dài) trước giờ cược, mở cả hai sau ván, có trang tự kiểm | Vừa | B |
| Cầu hạt, cầu lớn, bảng đếm; thu gọn được | Vừa | B |
| Tài khoản máy ghi "Máy", chọn cược không biết trước kết quả | Vừa | B |

Lưu ý:
- Phải có chuỗi bí mật: nếu chỉ băm dãy 6 lá thì có thể dò hết các tổ hợp để biết trước kết quả.
- Luật rút lá thứ ba lấy theo luật baccarat chuẩn, vì ảnh không ghi. Chủ dự án chốt.
- Phần giữ lại tham khảo theo luật chuẩn 8 bộ (kiến thức chung, không từ ảnh; phải chạy mô phỏng lại): Cái ~1,06%, Con ~1,24%, Hòa ~14,4%, Đôi ~10,4%, Tài ~4,35%, Xỉu ~5,27%. Cửa Hòa và Đôi thiệt nhiều hơn hẳn, nên hiện trong bảng luật.

**Ưu tiên cả trò: B, làm ngay sau Rồng Hổ.** Dùng lại phần lớn khung; phần mới là luật rút bài và 7 cửa trả thưởng.

## 8. Ảnh còn thiếu
1. Trang luật và bảng rút lá thứ ba; giới hạn cược.
2. Ván Con thắng, ván Cái thắng, ván có Đôi, ván 4 lá (Xỉu).
3. Lúc mình đặt cược và lúc mình thắng (chỉ từ chế độ thử, nếu có).
4. Menu, danh sách người chơi, chip bị khuất bên phải.
5. Màn dọc.
6. Chuỗi khung dày (0,1-0,2 giây) lúc vén bài và chip chạy.
7. Trang kiểm MD5.
