# Đặc tả: Xì Dách

Nguồn: `xi-dach/` (a1 chọn phòng, b1 báo thiếu số dư, h1-h4 và ban từ trang Hướng dẫn, to), ghi chú `ho-so/xi-dach.md`.
**Chưa có ảnh ván đang chạy.** Hình bàn lấy từ hướng dẫn của trò, có thể khác bản thật.
Quy ước: **[Thấy]**, **[Ghi chú]**, **[Đoán]**, **[Đề xuất]**.

## 1. Luật, cửa cược, trả thưởng

Trang hướng dẫn ghi [Thấy]:
- Tương tự Blackjack, 2-6 người. Mục tiêu gần 21 nhất, không vượt.
- Bắt đầu với hai lá, có thể rút thêm. "Ngũ linh": thắng với 5 lá.
- Người chơi cùng nhau chơi với Nhà Cái.
- Tối đa 5 chỗ ngồi; mình luôn ngồi giữa. (5 người + nhà cái = 6, khớp "2-6". [Đoán])
- Đi theo lượt, ai vào bàn sớm hơn đi trước. Nhà cái chỉ hành động khi mọi nhà con xong.
- Phát bài người chơi trước, nhà cái sau. Không ai thấy bài nhau.
- Vào phòng và bấm Sẵn Sàng là đồng ý mức cược của bàn.

Mức cược phòng [Thấy], hai nguồn khác nhau:
| Thẻ | Sảnh thật (a1) | Hình trong hướng dẫn (h3) |
|---|---|---|
| Xanh lá | Khởi nghiệp 1,000 | Bình thường 10,000 |
| Xanh dương | Thách thức 5,000 | Thân thiện 20,000 |
| Hồng tím | Đại gia 10,000 | Đại gia 50,000 |
| Cam | Bậc thầy 50,000 | Bậc thầy 100,000 |

**Chưa rõ:** bảng trả thưởng; A tính mấy điểm; đủ bao nhiêu điểm mới được dừng; xì dách, xì bàng ăn mấy lần; ngũ linh ăn mấy lần; hòa; bù (quắc); nhà cái là máy chủ hay người chơi, có xoay vòng không; "XÉT HẾT" và "NẶN" chính xác làm gì; khác nhau giữa nhãn "THÔI" và "DẰN". Hướng dẫn còn phần dưới mục III và hai tab chưa chụp.

## 2. Bố cục

### Chọn phòng, màn ngang [Thấy]
| Thành phần | x % | y % |
|---|---|---|
| Ảnh, tên, số dư | 1-22 | 1-13 |
| Logo trò | 33-69 | 1-23 |
| Dải thông báo chạy | 31-67 | 25-30 |
| 4 thẻ phòng | 21-34, 36-49, 51-64, 66-79 | 31-88.5 |
| Trang Chủ, Lịch Sử, Hướng Dẫn, Cài Đặt | 29-71 | 90-100 |
| Số người chung | 95-99 | 2-10 |

### Bàn, màn ngang (% của khung bàn trong hình hướng dẫn) [Thấy]
| Thành phần | x % | y % |
|---|---|---|
| Menu; Phiên ID, Tiền cược | 1-7; 7-17 | 2-12 |
| Nhỏ nhất / Lớn nhất, nút làm mới | 82-99 | 3-11 |
| Người chia | 44-57 | 0-25 |
| Bài nhà cái | 57-63 | 7-17 |
| Khay chip | 44.5-55.5 | 27-39 |
| Hộp bài | 62-68 | 28-35 |
| Nút XÉT HẾT | 44-57 | 52-61 |
| Người trái trên / trái dưới | 3-13 / 11-21 | 40-61 / 65-86 |
| Người phải trên / phải dưới | 87-98 / 79-90 | 40-61 / 65-86 |
| Mình | 33-43 | 77-98 |
| Bài của mình | 44.5-55 | 84-98 |
| Chat | 2-7 | 90-98 |
| NẶN | 64-69 | 90-98 |

Không thấy nút rút bài và nút dừng của chính mình: chưa rõ vị trí.

### Màn dọc
Chưa có ảnh. [Đề xuất] 9:16:
| Thành phần | y % |
|---|---|
| Thanh trên, mức cược | 0-6 |
| Nhà cái và bài nhà cái | 6-24 |
| 2 người trên (x 3-30 và 70-97) | 25-38 |
| 2 người dưới | 40-53 |
| Thông báo giữa bàn | 38-46, x 32-68 |
| Bài của mình, mỗi lá rộng ~18% ngang, xếp chồng tới 5 lá; điểm bên cạnh | 57-77 |
| Ảnh, số dư của mình | 78-84 |
| RÚT / DẰN, mỗi nút rộng ~44% | 86-95 |

## 3. Trạng thái và thời gian

Thứ tự lấy từ hướng dẫn; thời gian của họ **chưa rõ**. Cột cuối là [Đề xuất].

| Trạng thái | Căn cứ | Thời gian OmegaVI |
|---|---|---|
| CHỜ NGƯỜI | [Đoán] | tới khi đủ 1 người sẵn sàng |
| SẴN SÀNG, trừ cược | [Thấy] h4 | 5 s |
| PHÁT 2 LÁ | [Thấy] h4 | 0,15 s mỗi lá |
| XÉT BÀI ĐẶC BIỆT 2 LÁ | [Đề xuất] | 1,5 s |
| LƯỢT TỪNG NHÀ CON | [Thấy] | 12 s mỗi người, hết giờ: đủ điểm thì dằn, chưa đủ thì rút |
| LƯỢT NHÀ CÁI | [Thấy] | 0,8 s mỗi lá |
| SO BÀI, TRẢ CHIP | nút "XÉT HẾT" [Đoán] | 3 s |
| NGHỈ | [Đề xuất] | 3 s |

Mất mạng giữa lượt: giữ chỗ và xử lý theo luật hết giờ, không hủy ván.

## 4. Chuyển động, hiệu ứng, ăn mừng

- Chưa thấy chuyển động nào. Ảnh chỉ có nhãn trạng thái viên thuốc đè lên bài: THÔI tím, DẰN xanh lá. [Thấy]
- NẶN có lẽ là vén bài từ từ. [Đoán]

[Đề xuất]:
- Phát: lá trượt từ hộp tới chỗ ngồi 0,25 s, xoay nhẹ khi dừng.
- Nặn: kéo mép lá của mình để hé; thả là mở. Kết quả đã chốt ở máy chủ, nặn chỉ để xem, không đổi gì và không gợi ý sai.
- Lượt: vòng thời gian quanh ảnh, chỗ khác tối đi 20%.
- Quắc: bài xám đi, nhãn "QUẮC"; không rung mạnh.

| Mức | Điều kiện | Hiệu ứng | Dài |
|---|---|---|---|
| 0 | Thua hoặc hòa | Nhãn "THUA" hoặc "HÒA - hoàn chip" | 0,8 s |
| 1 | Thắng thường | Chip chạy từ khay, số ròng | 1,2 s |
| 2 | Ngũ linh, xì dách | 5 lá xòe quạt hoặc 2 lá sáng, dải tên bài | 2 s |
| 3 | Xì bàng | Như mức 2, thêm bụi sáng quanh chỗ ngồi | 2,5 s, bỏ qua được |

## 5. Màu, chất liệu, ánh sáng, chữ

- Của họ: đua xe tương lai, tối, neon tím và xanh, cờ ca rô; bàn ngọc ước #1f9e78 giữa, #14735a mép; viền kim loại đen bo góc. [Ghi chú, khớp ảnh]
- Chữ khối nghiêng, viền sáng cho tên phòng; chữ không chân tròn cho giao diện.
- Người chia vẽ 2D, tóc lọn đỏ, ghế đua; mép bàn cắt thân.
- [Đề xuất] OmegaVI không dùng chủ đề đua xe hay nhân vật này. Đổi sang bàn gỗ tối, nỉ xanh ngọc, đèn lồng ấm; người chia áo dài hoặc gi-lê kín.

## 6. Điểm hay, điểm dở

Hay:
- 4 phòng khác hẳn màu, mức cược to, chọn trong một giây.
- Mình luôn ở giữa dưới, dễ tìm bài mình.
- Trạng thái mỗi người gắn ngay lên bài.
- Người chia tranh 2D cắt bằng mép bàn: rẻ và gọn.

Dở:
- Mức cược và tên phòng trong hướng dẫn không khớp sảnh.
- Thiếu số dư thì hộp thoại chỉ có một nút lớn "Nạp Tiền" (b1), không cho xem bàn.
- Nhân vật hở hang; huy hiệu sự kiện, chat, live đè hai mép.
- "THÔI" và "DẰN" dễ lẫn, không có chú thích trong phần đã chụp.
- Đống xu to dần theo phòng cổ vũ cược cao.

## 7. Đề xuất cho OmegaVI

### Luật cần chủ dự án chốt
Đây là đề xuất theo lối chơi phổ biến ở Việt Nam, **không lấy từ ảnh**:
- A = 1, 10 hoặc 11; J, Q, K = 10. Nhà con đủ 16, nhà cái đủ 15 mới được dằn. Quá 21 là quắc.
- Xì bàng (2 lá A) > xì dách (A + 10/J/Q/K) > ngũ linh (5 lá, không quá 21) > điểm thường.
- Mức ăn đề xuất: thường 1:1; xì dách, ngũ linh, xì bàng cần chốt. Phải mô phỏng trước khi đặt số.
- Nhà cái là hệ thống, chơi theo luật cố định công bố. Không cho người chơi làm cái ở bản đầu.

### Hình cần dựng (tự làm)
| Việc | Khó | Ưu tiên |
|---|---|---|
| Bàn 5 chỗ + nhà cái, ngang và dọc | Vừa | A |
| Dùng lại bài và chip chung | Dễ | A |
| Nhãn trạng thái: Đang nghĩ, Dằn, Quắc, Ngũ linh, Xì dách, Xì bàng | Dễ | A |
| 4 thẻ phòng, phân biệt bằng màu và họa tiết, không dùng đống tiền | Vừa | B |
| Người chia 2D tách lớp để thở, chớp mắt | Khó | B |

### Lập trình
| Việc | Khó | Ưu tiên |
|---|---|---|
| Bộ luật và tính điểm có A linh hoạt, kiểm thử đủ trường hợp | Vừa | A |
| Lượt chơi, hết giờ, vào lại, rời bàn | Khó | A |
| Chỉ gửi bài của ai cho người đó; bài úp không có trong dữ liệu gửi đi | Vừa | A |
| Giữ cược, trả thưởng, ghi sổ chip | Khó, cần review riêng | A |
| Mô phỏng tỉ lệ để chốt mức ăn | Vừa | A |
| Chọn phòng, xem bàn khi thiếu chip; hộp thoại dẫn tới phòng thấp hơn hoặc chip miễn phí | Dễ | B |
| Người chơi máy: ghi "Máy", chỉ biết bài của chính nó | Vừa | B |
| Nặn bài | Vừa | C |

**Ưu tiên cả trò: B.** Hợp người chơi Việt và dùng lại bài, chip; nhưng cần luồng nhiều người theo lượt và phải chốt luật trước.

## 8. Ảnh còn thiếu
1. Phần còn lại của tab "Về trò chơi", toàn bộ tab "Về giao diện" và "Về menu": không cần số dư, **nên chụp trước**.
2. Bảng trả thưởng.
3. Ván thật: phát bài, lượt của mình với nút rút / dừng, nặn, lượt nhà cái, so bài, trả chip. Cần số dư nên chỉ lấy nếu có chế độ xem hoặc thử.
4. Màn dọc.
5. Lịch sử và Cài đặt.
