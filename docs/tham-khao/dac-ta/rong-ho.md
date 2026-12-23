# Đặc tả: Rồng Hổ

Nguồn: `rong-ho/` (net1, net3, ban0, a1-a6, b1-b18, to1, to2, ds-ban), ghi chú `rong-ho.md`, mẫu dựng `ho-so/baccarat-vip.md`.
Quy ước: **[Thấy]** = có trong ảnh. **[Ghi chú]** = người chụp ghi, tôi không tự kiểm lại được. **[Đoán]** = suy luận. **[Đề xuất]** = ý cho OmegaVI. % tính trên khung 1280x720.

## 1. Luật, cửa cược, trả thưởng

Bàn tham khảo là video người chia thật, giao diện 2D phủ lên.

| Cửa | Tỉ lệ ghi trên ô | Nguồn |
|---|---|---|
| Rồng | 1:1 | [Thấy] net1, net3 |
| Hòa | 1:11 (cách ghi của họ; hiểu là đặt 1 ăn 11) | [Thấy]; cách hiểu là [Đoán] |
| Hổ | 1:1 | [Thấy] |

- Mỗi bên 1 lá. Hai ván thấy trọn kết quả: Rồng 5 thắng Hổ 3 (b14); Hổ 9 và Rồng 6 (net1, chụp trước lúc công bố). Lá lớn hơn thắng. [Thấy]
- Mức cược bàn 5,000-500,000. Chip 5K, 10K, 20K, 50K, 100K. [Thấy]
- **Chưa rõ:** A tính 1 hay cao nhất; Hòa thì cược Rồng/Hổ mất hết, mất nửa hay hoàn; Hòa có cần cùng chất không; số bộ bài; lúc nào xào lại; giới hạn riêng cửa Hòa. Không có ảnh trang luật.

## 2. Bố cục

### Màn ngang [Thấy]
| Thành phần | x % | y % |
|---|---|---|
| Thanh trên (tài khoản, số dư, ngôn ngữ, loa, nhà, menu) | 5-95 | 0-5 |
| Video bàn và người chia | 5-95 | 5-75 |
| Đồng hồ tròn, đường kính ~6% ngang | tâm 91 | tâm 12 |
| Tab "Bàn" ở mép phải | 92-95 | 44-61 |
| Tên bàn, số ván | 5-30.5 | 75.5-79 |
| Cầu hạt và cầu lớn | 5-30.5 | 79.5-95.5 |
| Tổng Rồng / Hổ / T / Total | 19-30.5 | 96-99 |
| Dải trạng thái | 30.5-69.5 | 73.5-75.5 |
| Ô Rồng | 31-44 | 77-92.5 |
| Ô Hòa | 44.5-55.5 | 77-92.5 |
| Ô Hổ | 56-69 | 77-92.5 |
| 5 chip + nút chỉnh chip | 31-50.5 | 94-99.5 |
| Xác nhận / Lặp lại / X | 52.5-69 | 94.5-98.5 |
| Giới hạn, Reload, sóng | 69.5-95 | 75.5-79.5 |
| Cầu phụ (lúc cược), đổi thành 2 lá to + điểm (lúc mở) | 69.5-95 | 79.5-95.5 |
| Nút hỏi cầu D Ask / T Ask | 83-95 | 96-100 |

### Màn dọc
Chưa có ảnh. [Đề xuất] cho 9:16:
| Thành phần | y % |
|---|---|
| Thanh trên | 0-6 |
| Người chia + mép bàn | 6-28 |
| Hai lá bài, mỗi lá rộng ~20% ngang; đồng hồ ở giữa | 28-46 |
| Rồng (x 3-37), Hòa (x 39-61), Hổ (x 63-97) | 48-70 |
| Cầu hạt 1 dải, chạm để mở cầu lớn | 71-78 |
| Chip kéo ngang, mỗi chip ~14% ngang | 79-89 |
| Gấp đôi / Lặp lại / Hoàn tác / Xóa | 90-98 |

## 3. Trạng thái ván và thời gian

Tính từ giờ lưu tệp a1 đến b18: từ số 13 ván này tới số 13 ván sau là **34,3 giây**. Khung cách nhau ~1,8 giây nên mỗi mốc có thể lệch tới 1,8 giây.

| Trạng thái | Mốc so với lúc đồng hồ về 0 | Diễn biến |
|---|---|---|
| MỞ CƯỢC | -14 đến -5 | Dải xanh lá, chữ "Chúc may mắn"; người chia đặt 2 lá úp, xong khi đồng hồ ~9 (b1) |
| SẮP KHÓA | ~-5 đến 0 | Đồng hồ, dải và nền ô chuyển đỏ |
| KHÓA | 0 đến ~5 | "Mở bài", "Tạm ngừng đặt cược"; ô xám; bảng cầu phụ thành 2 lá úp, 0-0 |
| CẬN BÀN | ~5 (b9) | Cắt cứng sang góc gần |
| LẬT RỒNG | ~7 (b10) | Lá và điểm 2D cập nhật cùng lúc |
| LẬT HỔ | ~9 (b11) | Như trên |
| CHỈ BÊN THẮNG | ~9-14 | Xòe tay về bên thắng, giữ cho người xem đọc |
| CÔNG BỐ | ~14 (b14) | Cắt về góc toàn; ô thắng sáng kem; lịch sử thêm 1 ô |
| DỌN BÀN | ~16-20 | Gom bài, quẹt tay |
| VÁN MỚI | ~21 (b18 đã ở số 13) | Tổng cược về 0 |

[Đề xuất] nhịp OmegaVI, tổng ~26 giây: cược 15, khóa 1, lật Rồng 1,5, lật Hổ 1,5, công bố và trả chip 4, nghỉ 3. Đặt trong cấu hình, không viết cứng.

## 4. Chuyển động, hiệu ứng, ăn mừng

[Thấy]
- Hai góc máy, cắt cứng. Góc cận chỉ xuất hiện quanh lúc lật.
- Dải thông báo đen trượt vào từ mép phải.
- Ô thắng: nền kem, chữ đen, viền sáng. Nửa bảng điểm bên thắng nền đỏ tỏa tròn.
- Không thấy xu bay hay pháo hoa. Tài khoản xem không cược nên **chưa rõ** hiệu ứng khi chính mình thắng.

[Đề xuất] mức ăn mừng, tính theo **lãi ròng / tổng cược của ván**:
| Mức | Điều kiện | Hiệu ứng | Dài |
|---|---|---|---|
| 0 | Không lãi (thua, hoàn, hoặc nhận về ít hơn đã đặt) | Chip di chuyển, ghi rõ "Hoàn" hoặc số ròng âm; không nhạc thắng | 0,8 s |
| 1 | Lãi trên 0 tới 1 lần | Viền ô sáng, chip bay về, số ròng nổi lên | 1,2 s |
| 2 | Trên 1 tới 5 lần | Thêm bụi vàng quanh ô, tiếng chip dày | 1,8 s |
| 3 | Trên 5 lần (thường là trúng Hòa) | Họa tiết rồng và hổ cùng sáng, dải chữ "HÒA" | 2,5 s, chạm để bỏ qua |

Có chế độ giảm chuyển động. Không giữ nhịp lật lâu hơn chỉ vì cửa có nhiều người đặt.

## 5. Màu, chất liệu, ánh sáng, chữ

- Nỉ lục: sáng #1d694b - #2c795a, tối #0e5a39; vân mịn, sáng nhất giữa bàn. [Ghi chú]
- Gỗ mép nâu đỏ ước #6b2a22; chỉ vàng ước #c9b27a. [Ghi chú]
- Chữ bàn: DRAGON cam ước #f05a22, TIGER xanh ước #1f8fe8; không chân, đậm, nét rộng, nằm phẳng theo phối cảnh.
- Phòng nâu đen (#15170e - #29180d), rèm đỏ sẫm, đèn tường vàng ấm. Người và bàn sáng hơn nền rõ rệt.
- Giao diện: xám đen, chữ không chân; nền ô rêu khi mở, đỏ sẫm #5d3e3c khi sắp khóa, xám #3c3c3c khi khóa; dải mở bài #fdf8a5.
- Chip nhìn thẳng, viền khía trắng, ruột trắng chữ đen.

## 6. Điểm hay, điểm dở

Hay:
- Màu ô nói ngay còn cược được hay không.
- Lá 2D to cạnh điểm số: đọc được cả khi video nhỏ.
- Luật một lá, người mới hiểu trong một ván.
- % cược hai bên hiện bằng thanh dọc nhỏ, không chiếm chỗ.

Dở:
- Khu cược chỉ ~15% chiều cao, chữ tiền và số người rất nhỏ.
- Cầu phụ và nút hỏi cầu dày đặc, dễ khiến người chơi tin là đoán được ván sau.
- Đồ trang trí che góc bàn; chữ tiếng Anh trên nỉ lẫn tiếng Việt ở ô.
- Khoảng 14 giây từ khóa tới công bố là dài với bản hoạt họa.
- Trang phục người chia hở, không hợp hình ảnh OmegaVI.

## 7. Đề xuất cho OmegaVI

Hướng: bàn hoạt họa 2D theo khung của `baccarat-vip.md`, không làm video. Ô RỒNG x 27-44, HÒA x 45-55, HỔ x 56-73, y 44-75; mỗi lá rộng ~7%.

### Luật cần chủ dự án chốt
- A thấp nhất, K cao nhất, không xét chất. Hòa khi bằng số.
- Phương án khi Hòa (tính theo 8 bộ, bốc ngẫu nhiên đều; xác suất Hòa 31/415 = 7,47%):

| Cách xử lý | Phần giữ lại trung bình của nhà cái |
|---|---|
| Rồng/Hổ mất nửa khi Hòa | 3,73% |
| Rồng/Hổ mất hết khi Hòa | 7,47% |
| Cửa Hòa trả 11:1 | 10,36% |

Nên chọn "mất nửa" và ghi ngay trong bảng luật.

### Hình cần dựng (tự làm)
| Việc | Khó | Ưu tiên |
|---|---|---|
| Bàn 2D, viền, 3 ô cược đủ trạng thái mở / sắp khóa / khóa / thắng | Vừa | A |
| Bộ bài 52 lá + lưng bài OmegaVI (dùng chung mọi trò bài) | Vừa | A |
| Bộ chip OmegaVI, bản to và bản nhỏ trên bàn (dùng chung) | Dễ | A |
| Người chia bán thân, áo dài kín, tách lớp mắt và tay | Khó | B |
| Họa tiết rồng, hổ chìm trong ô, độ rõ 15-25% | Vừa | B |
| Phòng nền mờ ngang và dọc | Vừa | B |
| Góc cận bàn khi lật | Khó | C |

### Lập trình
| Việc | Khó | Ưu tiên |
|---|---|---|
| Máy trạng thái ván ở máy chủ, đồng hồ theo giờ máy chủ, vào giữa ván vẫn đúng | Vừa | A |
| Bốc bài ở máy chủ bằng bộ sinh ngẫu nhiên an toàn, một kết quả chung cho cả bàn | Vừa | A |
| Đặt, hoàn tác, lặp lại, khóa cược; tính trả và ghi sổ chip chống ghi trùng | Khó, cần review riêng | A |
| Lật bài, chip bay, chip gom về, số ròng | Vừa | A |
| Cầu hạt, cầu lớn, tổng; kèm dòng "ván trước không ảnh hưởng ván sau" | Vừa | B |
| Công bố mã băm trước ván, mở kết quả sau ván (xem `baccarat-vip.md`) | Vừa | B |
| Chớp mắt, nhịp thở của người chia | Dễ | C |

LIVE: tỉ lệ áp chung mọi người; tài khoản máy có nhãn "Máy"; tổng cược và số người tách phần máy hoặc ghi rõ có gồm máy.

**Ưu tiên cả trò: A.** Luật ngắn, ít cửa, và làm ra bộ khung bàn, bài, chip dùng lại cho Baccarat và Xì Dách.

## 8. Ảnh còn thiếu
1. Trang luật: A, Hòa, số bộ bài.
2. Một ván kết quả Hòa.
3. Một ván Hổ thắng, đủ lúc công bố.
4. Màn dọc trên điện thoại.
5. Lúc có cược của mình: chip trên ô, xác nhận, thắng, thua (chỉ lấy từ chế độ thử hoặc hướng dẫn, không cược thật).
6. Bảng mở ra từ tab "Bàn" và nút chỉnh chip.
7. Một bàn Rồng Hổ hoạt họa để so trực tiếp.
