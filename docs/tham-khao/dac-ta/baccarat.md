# Đặc tả: Baccarat một người

Nguồn: **một ảnh duy nhất** `baccarat/a1.jpg` (bàn trống, chưa bấm DEAL), ghi chú `ho-so/baccarat.md`.
Quy ước: **[Thấy]**, **[Ghi chú]**, **[Đoán]**, **[Đề xuất]** như các file khác.

## 1. Luật, cửa cược, trả thưởng

| Cửa | Tỉ lệ trên ô [Thấy] |
|---|---|
| Player | 1:1 |
| Banker | 0.95:1 |
| Tie | 8:1 |
| Player Pair | 11:1 |
| Banker Pair | 11:1 |
| Either Pair | 5:1 |
| Perfect Pair | 25:1 |
| Big | 0.54:1 |
| Small | 1.5:1 |

- MIN 10,000; MAX 40,000,000. Chip 10K, 25K (đang chọn), 50K, 100K, 250K. [Thấy]
- Có công tắc "Fast Play". [Thấy] Trạng thái bật hay tắt trong ảnh: chưa rõ.
- Người chơi tự bấm DEAL, không thấy đồng hồ đếm ngược. Vậy là chơi một mình, tự chọn nhịp. [Đoán, khớp ghi chú]
- **Chưa rõ:** luật rút lá thứ ba, số bộ bài, xử lý cược khi Tie, Perfect Pair khi cả hai bên cùng có, giới hạn từng cửa, MIN/MAX áp cho một ô hay tổng ván.

## 2. Bố cục

### Màn ngang [Thấy]
Khung trò 4:3 nằm giữa, x 12.5-87.5% màn; hai bên nền đỏ sẫm. Bảng dưới tính theo **khung 4:3**:
| Thành phần | x % | y % |
|---|---|---|
| Khay bỏ bài | 5-17 | 0-16 |
| Biển MIN / MAX | 20-34 | 2-12 |
| Tên trò chìm trên nỉ | 38-61 | 2-14 |
| Hộp bài | 79-90 | 0-16 |
| Menu | 90-98 | 2-13 |
| Nhãn PLAYER / BANKER, chỗ đặt bài ở dưới [Đoán] | 30-42 / 60-73 | 13-17 |
| Player Pair | 25-33 | 31-43 |
| Perfect Pair | 34-43 | 31-43 |
| Tie | 44-56 | 31-44 |
| Either Pair | 57-66 | 31-43 |
| Banker Pair | 67-75.5 | 31-43 |
| Big / Small | 35-50 / 50.5-65 | 42-55 |
| Player / Banker (cung ngoài) | 25-50 / 50.5-75.5 | 43-66 |
| Nút DEAL | 45-54 | 66-78 |
| Fast Play | 45-55 | 79-82 |
| 5 chip xếp chéo | 65-90 | 64-80 |
| Bảng cầu | 0-88 | 82-96 |
| Nút hỏi cầu B / P | 89-99 | 83-96 |
| Số dư, Total Bet, Total Win | 0-72 | 96-100 |

Không thấy nút Xóa, Hoàn tác, Đặt lại; có thể chỉ hiện sau khi đặt chip. [Đoán]

### Màn dọc
Chưa có ảnh. [Đề xuất]: không dùng ô hình quạt; xếp lưới như phần dọc của `baccarat-vip.md`, thay vùng người chơi bằng nút CHIA to ở y 90-98%.

## 3. Trạng thái và thời gian

Ảnh chỉ có trạng thái CHỜ ĐẶT CƯỢC. Mọi thời gian của họ: **chưa rõ**.

[Đề xuất] cho OmegaVI:
| Trạng thái | Thường | Nhanh |
|---|---|---|
| CHỜ ĐẶT (không giới hạn giờ) | - | - |
| Khóa, trừ chip ở máy chủ | tới khi máy chủ xác nhận | như bên |
| Chia 4 lá | 1,6 s | 0,5 s |
| Lật 4 lá | 2,0 s | 0,5 s |
| Rút thêm 0-2 lá | 1,2 s mỗi lá | 0,4 s mỗi lá |
| Công bố, trả chip | 1,5 s | 0,7 s |
| Về CHỜ ĐẶT, giữ mức cược cũ để đặt lại | ngay | ngay |

Chế độ nhanh vẫn phải cho đọc được kết quả. Không làm tự chia liên tục không giới hạn.

## 4. Chuyển động, hiệu ứng, ăn mừng

- Trong ảnh: chip đang chọn to hơn, có tam giác đỏ phía trên. [Thấy]
- Chia, lật, trả thưởng, ăn mừng: **chưa rõ**.
- [Đề xuất]: dùng nguyên thang 4 mức theo lãi ròng của `baccarat-vip.md`. Tie hoàn cược thì ghi "Hoàn chip".

## 5. Màu, chất liệu, ánh sáng, chữ

- Nỉ lục: #45aa6a giữa, #2a7d56 mép, #0e3827 trên; có vân mịn, tối dần ra góc. [Ghi chú, khớp ảnh]
- Viền gỗ nâu #594a33 cong ở đáy; hai bên ngoài #520000 có họa tiết chìm.
- Vạch và chữ ô phụ vàng chanh nhạt; Player xanh dương, Banker đỏ, Tie lục.
- Chữ có chân, uốn theo cung; đồ vật có khối và ánh kim nhẹ, kiểu sòng cổ điển.

## 6. Điểm hay, điểm dở

Hay:
- Người chơi làm chủ nhịp, không chờ đồng hồ.
- Mọi tỉ lệ ghi ngay trên ô.
- Total Bet và Total Win luôn thấy.

Dở:
- 9 cửa dồn vào khoảng nửa bề ngang; chữ ô phụ nhỏ, chữ cong khó đọc, khó chạm trên điện thoại.
- Xanh dương và đỏ trên nỉ lục tương phản kém.
- Bảng cầu trống vẫn chiếm ~14% chiều cao.
- Toàn tiếng Anh; bỏ trống hai bên màn rộng.
- Không có người hay điểm nhấn, bàn trông tĩnh.

## 7. Đề xuất cho OmegaVI

Không làm thành trò riêng. Làm **chế độ "Chơi một mình"** của Baccarat, dùng chung luật, bài, chip và bàn.

| Việc | Loại | Khó | Ưu tiên |
|---|---|---|---|
| Nút CHIA, chế độ Nhanh | Hình + lập trình | Dễ | B |
| Ván riêng theo yêu cầu, chống bấm hai lần, nối lại ván dở khi mất mạng | Lập trình, cần review phần chip | Vừa | B |
| Đặt lại mức cũ, gấp đôi, xóa, hoàn tác | Lập trình | Dễ | B |
| Màu bàn lục riêng để phân biệt chế độ | Hình | Dễ | C |
| Hai cửa Either Pair, Perfect Pair | Lập trình | Vừa | C, chỉ khi đã rõ luật |

- Cùng luật, cùng tỉ lệ, cùng bộ sinh ngẫu nhiên với bàn nhiều người.
- Nút CHIA chỉ sáng khi đã có cược hợp lệ.
- Có nhắc nghỉ sau một thời gian chơi, vì nhịp chế độ này nhanh.

**Ưu tiên cả trò: C.** Ảnh quá ít và phần lớn trùng Baccarat VIP; làm sau khi bàn nhiều người đã chạy ổn.

## 8. Ảnh còn thiếu
Trò này gần như thiếu tất cả, chỉ chụp nếu có chế độ thử, không cược thật:
1. Trang luật và bảng trả thưởng trong menu.
2. Sau khi đặt chip: các nút mới hiện ra.
3. Chuỗi chia, lật, rút lá thứ ba.
4. Kết quả Player, Banker, Tie; lúc trả thưởng.
5. Fast Play bật và tắt.
6. Bảng cầu khi đã có dữ liệu.
7. Màn dọc.
