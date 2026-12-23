# Đặc tả: Aviator (hệ số tăng dần, rút trước khi bay mất)

Nguồn: `anh/aviator/` gồm 00-03 và 17 (sảnh, tải trò), 04-10 (đang bay), 11-13 (đã bay đi), 14-15 (chờ ván), 16 (menu nổi, sát lúc bay) và `ghi-nhanh.md`. Ảnh 13 trùng hệt ảnh 12.
Quy ước: **[Thấy]** = có trong ảnh. **[Tính]** = tính từ số trong ảnh. **[Đoán]** = suy luận. **[Đề xuất]** = ý cho OmegaVI.

Không có ảnh nào lúc người chơi có cược: chưa thấy nút rút, lúc thắng, lúc thua. Bảng luật cũng chưa chụp.

## 1. Luật, cửa cược, trả thưởng

Phần luật chữ của trò: **chưa rõ**. Những gì đọc được từ màn chơi:

- [Thấy] Hệ số tăng dần khi máy bay bay. Ván kết thúc bằng chữ "ĐÃ BAY ĐI!" kèm hệ số cuối màu đỏ.
- [Thấy] Có hai ô cược giống nhau, mỗi ô có thẻ Cược và Tự động. Ô thứ hai có nút thu gọn.
- [Thấy] Mức đặt sẵn 2,500.00; bốn mức nhanh 2,500 / 50,000 / 100,000 / 2,500,000; nút trừ và cộng.
- [Tính] Tiền nhận = tiền cược x hệ số lúc rút, đã gồm vốn. Kiểm bằng thẻ trong chat: 59,164.66 x 54.17 = 3,204,949.63, ảnh ghi 3,204,949.65. Ba thẻ còn lại cũng khớp, lệch dưới 1 đồng.
- [Thấy] Thẻ chat tách "Tiền đã rút" (hệ số lúc rút) và "Vòng" (hệ số cuối ván), ví dụ rút 52.41x trong ván 156.97x.
- [Đoán] Chưa rút trước khi bay mất thì mất cược. Hai ô cược rút độc lập.
- [Đoán] Nút Cược vẫn xanh lúc đang bay là để đặt cho ván sau.

Không có bảng trả thưởng cố định. Hệ số từng thấy:

| Nguồn | Hệ số |
|---|---|
| Dải lịch sử, mới nhất bên trái (ảnh 16) | 1.36, 4.06, 1.00, 6.36, 1.00, 2.82, 1.15, 2.48, 2.43, 1.77, 1.17 |
| Các ván cũ hơn (ảnh 04) | 1.51, 1.97 |
| Ván cao nhất nhắc trong chat | 156.97 |

[Thấy] Có ván kết thúc ngay ở 1.00x: 2 trong 13 ván trên. Mẫu quá nhỏ để suy ra tỉ lệ.

**Chưa rõ:** tỉ lệ trả về, hệ số tối đa, trần thắng, cược nhỏ nhất và lớn nhất, bước của nút trừ và cộng, nội dung thẻ Tự động, có hủy cược được không, cách đối chiếu kết quả.

## 2. Bố cục

### Màn đã chụp [Thấy]
Cửa sổ 911x967: cột chơi bên trái, chat bên phải. % tính theo cả ảnh, sai số khoảng 1%.

| Thành phần | x % | y % |
|---|---|---|
| Tên trò | 1-10 | 1-3 |
| Số dư, nút menu ba gạch | 49-59 | 1-3 |
| Dải lịch sử hệ số, nút ba chấm ở cuối | 1-59 | 5-7 |
| Khung bay | 0,5-60 | 8-57 |
| Hệ số lớn | 19-42 | 30-37 |
| Số người và ba ảnh đại diện | 49-59 | 53-56 |
| Ô cược 1 | 0,5-60 | 57-72 |
| Thẻ Cược / Tự động | 19-42 | 58-61 |
| Mức cược, nút trừ và cộng | 10-25 | 62-66 |
| Bốn mức nhanh, xếp 2x2 | 10-25 | 66-72 |
| Nút Cược | 27-50 | 63-71 |
| Ô cược 2 | 0,5-60 | 73-88 |
| Nút thu gọn ô 2 | 47-50 | 74-77 |
| Thẻ Tất cả cược / Trước đó / Dẫn đầu | 9-52 | 89-92 |
| Số cược còn lại, tổng tiền thắng, thanh tiến độ | 1-59 | 93-99 |
| Chat: đầu khung, số trực tuyến | 61-99 | 1-6 |
| Chat: các thẻ thắng | 61-99 | 6-90 |
| Chat: ô nhập, tối đa 160 ký tự | 61-99 | 91-99 |
| Nút nổi của sảnh, đè lên chat | 89-96 | 10-16 |

### Màn ngang và dọc riêng
Chưa có ảnh. Cột trái có dáng màn dọc điện thoại [Đoán].

[Đề xuất] màn dọc 9:16:

| Thành phần | x % | y % |
|---|---|---|
| Thoát, tên trò, số dư chip, luật | 4-96 | 0-7 |
| Dải lịch sử | 4-96 | 8-11 |
| Khung bay | 2-98 | 12-54 |
| Ô cược 1: mức cược bên trái, nút chính bên phải | 3-97 | 56-71 |
| Ô cược 2, mặc định thu gọn thành một dòng | 3-97 | 72-87 |
| Người đang chơi, bấm để mở danh sách | 3-97 | 89-98 |

[Đề xuất] màn ngang 16:9:

| Thành phần | x % | y % |
|---|---|---|
| Thanh trên | 0-100 | 0-9 |
| Dải lịch sử | 2-72 | 10-15 |
| Khung bay | 2-72 | 16-70 |
| Hai ô cược đặt cạnh nhau | 2-72 | 72-98 |
| Danh sách người chơi, thẻ Chat | 74-98 | 10-98 |

Nút chính cao ít nhất 56 px và không đổi chỗ giữa Đặt, Hủy và Rút.

## 3. Trạng thái và thời gian

| Trạng thái | Nguồn | Mô tả |
|---|---|---|
| TẢI | [Thấy] 02, 03 | Nền đen, ba chấm, rồi "Kết nối..." |
| CHỜ CƯỢC | [Thấy] 14, 15 | Máy bay đậu góc dưới trái, logo ở giữa, thanh đỏ ngắn dần. Số cược tăng 14 lên 1089, tổng thắng 0.00 |
| KHÓA CƯỢC | [Đoán] từ 16 | Logo và thanh đỏ đã mất, máy bay còn đậu, hai ô cược mờ đi, 3544/3544 cược |
| ĐANG BAY | [Thấy] 04-10 | Hệ số tăng, đường cong và vùng tô đỏ, số cược còn lại giảm |
| ĐÃ BAY ĐI | [Thấy] 11-13 | Máy bay và đường cong biến mất, chữ trắng, hệ số đỏ. Sau đó 4.06x vào đầu dải lịch sử |
| CÓ CƯỢC, ĐÃ RÚT, THUA | Không có ảnh | Chưa rõ |

Số liệu ván 4.06x [Thấy]:

| Hệ số | Cược còn lại / tổng | Số người góc khung | Tổng tiền thắng |
|---|---|---|---|
| 1.57 | 3442 / 3633 | 2,046 | 7,275,929.64 |
| 2.02 | 3069 / 3633 | 1,953 | 16,430,355.46 |
| 2.21 | 2786 / 3633 | 1,889 | 24,772,039.69 |
| 2.43 | 2421 / 3633 | 1,782 | 34,795,351.68 |
| 2.66 | 2311 / 3633 | 1,735 | 43,323,193.60 |
| 3.53 | 1762 / 3633 | 1,449 | 56,686,000.26 |
| 3.86 | 1566 / 3633 | 1,321 | 62,484,136.97 |
| 4.06 (11) | 1504 / 3633 | 1,274 | 64,690,495.21 |
| 4.06 (12) | 1484 / 3633 | 1,256 | 64,690,495.21 |

- Thanh xanh dưới cùng là phần cược đã rút: ở 3.53x đã rút 51,5%, thanh cũng dài khoảng một nửa [Tính].
- **Nhịp tăng:** lô-ga-rít của hệ số tăng gần đều 0,09 mỗi khung ở 2.02 → 2.21 → 2.43 → 2.66 và 3.53 → 3.86. Điều này hợp với tăng theo hàm mũ. Nếu mỗi khung đúng 2 giây như ghi chú thì tốc độ khoảng 4,6% mỗi giây, tới 2x mất khoảng 15 giây. Con số giây này **chưa chắc**.
- Hai khoảng 1.57 → 2.02 và 2.66 → 3.53 dài gấp khoảng ba lần khoảng khác, nên không thể đều là 2 giây.
- **Đếm ngược:** thanh đỏ còn 83% ở ảnh 14 và 60% ở ảnh 15. Nếu hai ảnh cách 2 giây thì cả lượt chờ khoảng 9 giây [Tính, chưa chắc]. Trên màn không có số giây.

Chỗ `ghi-nhanh.md` lệch với ảnh:
- Đồng hồ chờ có được chụp: đó là thanh đỏ dưới logo.
- 784 ở ảnh 15 là số người ở góc khung bay; số cược lúc đó là 1089/1089. "Số dư cược 0.00" thực ra là tổng tiền thắng.
- Hệ số không chỉ tăng 0,1-0,3 mỗi khung: có hai bước 0,45 và 0,87.
- Ô cược và các thẻ thắng trong chat có trong ảnh, dù mục "chưa chụp được" ghi là không.

[Đề xuất] nhịp OmegaVI, để trong cấu hình:

| Bước | Thời gian |
|---|---|
| Nhận cược, có thanh và số giây | 8 s |
| Khóa cược, chuẩn bị bay | 1 s |
| Bay, hệ số = e^(0,07 x số giây) | 2x ở 9,9 s; 10x ở 32,9 s; 100x ở 65,8 s; 1000x ở 98,7 s |
| Hiện kết quả, trả chip | 3 s |

Với luật ở mục 7, một nửa số ván bay không quá khoảng 9,5 giây, trung bình khoảng 14 giây; cả vòng trung bình khoảng 26 giây.

## 4. Chuyển động, hiệu ứng, ăn mừng

[Thấy]
- Đầu đường cong đi từ góc dưới trái lên phía trên phải. Từ 2.02x trở đi nó dao động lên xuống, qua lại, không tiến tiếp ra mép.
- Cánh quạt ở tư thế khác nhau giữa các khung.
- Tia nền xoay góc giữa các khung, tâm ở góc dưới trái.
- Quầng sáng sau hệ số: xanh lam ở 1.57x, tím từ 2.02x. Dải lịch sử cũng dùng xanh cho dưới 2 và tím cho 2 trở lên. Hệ số rút trên 50x trong chat màu hồng tím; mốc đổi màu chưa rõ.
- Khi bay mất, quầng sáng tắt. Không thấy nổ hay rơi.

Cách máy bay rời màn, âm thanh, rung, mức ăn mừng: **chưa rõ**.

[Đề xuất] mức ăn mừng theo **hệ số lúc rút**. Ván vẫn đang bay nên mọi hiệu ứng nằm gọn trong ô cược, không che hệ số:

| Mức | Hệ số rút | Hiệu ứng | Dài |
|---|---|---|---|
| 1 | Dưới 2 | Ô cược sáng viền, ghi chip nhận và lãi ròng | 0,6 s |
| 2 | 2 tới dưới 10 | Thêm chip bay về số dư, chuông ngắn | 1,0 s |
| 3 | 10 tới dưới 50 | Thêm bụi sáng quanh ô cược, dải chữ nhỏ | 1,6 s |
| 4 | Từ 50 | Dải chữ lớn phía trên khung bay, chùm sáng nền | 2,5 s, chạm để bỏ qua |

- Thua: hệ số cuối đứng yên, ô cược ghi số chip mất, tiếng trầm ngắn.
- Không hiện "đáng lẽ bạn đã thắng", không kéo dài hay làm chậm đoạn cuối để gợi cảm giác suýt trúng.
- Ăn mừng tính theo lãi ròng của cả hai ô: nếu tổng ván vẫn lỗ thì chỉ dùng mức 1.
- Có chế độ giảm chuyển động: tắt tia xoay và dao động.

## 5. Màu, chất liệu, ánh sáng, chữ

[Thấy], mã màu lấy điểm từ JPG nên chỉ gần đúng:
- Nền gần đen, ô cược #1b1c1e, bo góc lớn, viền xám mảnh.
- Đường cong và máy bay đỏ hồng, nét phẳng kiểu in khuôn. Vùng tô đỏ sậm trong suốt, khoảng #6a0412 trên nền đen.
- Quầng xanh khoảng #10364d, quầng tím khoảng #441f65.
- Nút Cược xanh lục phẳng #28a907, viền sáng mảnh; lúc mờ khoảng #1b5c0a.
- Chat tím sậm: thẻ ngoài #49193f, thẻ trong #360d37. Tiền thắng xanh lá.
- Hệ số trắng, không chân, rất đậm, cao khoảng 6% màn. Tên trò kiểu chữ viết nghiêng đỏ.
- Giao diện phẳng, hầu như không có chất liệu 3D. Ánh sáng chỉ có quầng sau hệ số.

[Đề xuất] OmegaVI: không dùng máy bay, không dùng bộ đỏ trên đen với tia xoay. Hướng tự dựng là **đèn trời**: chiếc đèn giấy bay lên từ bến sông lúc chạng vạng, cuối ván gió cuốn đèn vào mây.
- Nền chàm chuyển xanh ngọc, đèn hổ phách phát sáng, giấy hơi trong, khung tre.
- Đường bay là vệt sáng mảnh, không tô mảng lớn bên dưới.
- Cảnh đổi theo độ cao: mặt sông, mái làng, mây, trời sao.
- Chữ số đều bề ngang để hệ số không giật khi nhảy số.
- Tên "Đèn Trời" là tên tạm, cần chủ dự án chốt.

## 6. Điểm hay, điểm dở

Hay:
- Hiểu ngay: một con số lớn, một hành động.
- Mọi người cùng một ván, số cược còn lại giảm dần tạo không khí chung.
- Hai ô cược cho phép rút sớm một phần, giữ một phần.
- Màu hệ số thống nhất giữa quầng sáng và lịch sử.
- Hình ít, phẳng, chạy nhẹ.
- Tài khoản đăng tin thắng trong chat có nhãn "Bot".

Dở:
- Nút lớn vẫn ghi "Cược" khi đang bay, không nói rõ là cho ván sau.
- Đếm ngược chỉ là thanh mảnh, không có số giây; logo đối tác chiếm giữa khung.
- Bốn thẻ chat nhìn thấy đều là thắng trên 50x, dễ gây hiểu sai về cơ hội thắng.
- "3442/3633 Cược" không giải thích là số cược chưa rút.
- Số cược còn lại vẫn giảm từ 1504 xuống 1484 sau khi đã bay mất, dễ gây nghi ngờ. Có thể chỉ là dữ liệu về trễ [Đoán].
- Mức nhanh nhảy từ 100,000 lên 2,500,000, dễ bấm nhầm.
- Nút nổi của sảnh đè lên chat.

## 7. Đề xuất cho OmegaVI

### Luật cần chủ dự án chốt
- Tỉ lệ trả về 97%. Điểm kết thúc M = làm tròn xuống 2 số lẻ của 0,97 / U, với U ngẫu nhiên đều trong (0, 1]; nhỏ hơn 1 thì lấy 1.00.
- Rút ở hệ số m được trả khi m không vượt quá M. Vì vậy xác suất tới được m là 0,97 / m, và mọi mốc rút từ 1.01 đều có tỉ lệ trả về 97%.

| Mốc rút | Xác suất tới được |
|---|---|
| 1.01 | 96,04% |
| 1.50 | 64,67% |
| 2.00 | 48,50% |
| 3.00 | 32,33% |
| 5.00 | 19,40% |
| 10.00 | 9,70% |
| 50.00 | 1,94% |
| 100.00 | 0,97% |
| 1000.00 | 0,097% |

- 3,96% số ván dừng ngay ở 1.00, không ai rút kịp. Trang luật phải nói rõ điều này.
- Trần 1000x: tới trần thì tự rút cho mọi cược còn lại. Trần theo hệ số không làm giảm tỉ lệ trả về; trần theo số chip nhận thì có, nên tránh.
- Mức cược chia hết cho 100 chip để tiền nhận luôn là số nguyên.
- Tối đa hai cược mỗi ván. Hủy được tới lúc khóa cược.
- Tự rút: đặt mốc từ 1.01, máy chủ thực hiện. Tự đặt: 10, 25 hoặc 50 ván, có nút Dừng và mức dừng khi lỗ.
- Mất mạng: mốc tự rút vẫn chạy ở máy chủ. Không đặt mốc thì cược theo tới cuối ván, và phải báo trước điều này.

### Hình cần dựng (tự làm)
| Việc | Khó | Ưu tiên |
|---|---|---|
| Đèn trời: đậu, bay, bị gió cuốn | Vừa | A |
| Nền bốn tầng cao, bản dọc và ngang | Vừa | A |
| Vệt sáng đường bay, quầng sau hệ số | Dễ | A |
| Ô cược, nút chính đủ trạng thái: Đặt, Hủy, Đã khóa, Rút, Đã rút, Đặt ván sau | Dễ | A |
| Bộ số lớn, đều bề ngang | Dễ | A |
| Tên trò và ô ngoài sảnh | Vừa | B |
| Dải chữ và bụi sáng mức 3-4 | Vừa | B |
| Đèn nhỏ của người chơi khác tách ra khi họ rút | Vừa | C |

### Lập trình
| Việc | Khó | Ưu tiên |
|---|---|---|
| Vòng ván chung ở máy chủ: nhận cược, khóa, bay, kết thúc, trả chip; khởi động lại giữa ván vẫn xử lý đủ | Khó | A |
| Rút chip: máy chủ tính hệ số theo giờ nhận lệnh, mỗi cược chỉ trả một lần, trong một giao dịch | Khó, cần review riêng | A |
| Giữ kín M: không gửi xuống máy khách, không ghi vào nhật ký dễ đọc trước khi ván kết thúc | Vừa | A |
| Mã cược chống gửi trùng; xử lý lệnh rút đến sát lúc kết thúc | Khó | A |
| Đồng bộ giờ, máy khách tự vẽ hệ số từ giờ bắt đầu, khớp lại định kỳ | Vừa | A |
| Tự rút ở máy chủ, xét trước khi kết thúc ván | Vừa | A |
| Kiểm thử công thức: mô phỏng ít nhất 10 triệu ván cho các mốc 1.01, 2, 10, 100 | Dễ | A |
| Trang luật, xác suất và tỉ lệ lấy từ cùng cấu hình với máy chủ | Dễ | A |
| Lịch sử hệ số, lịch sử cược của mình | Dễ | B |
| Danh sách người chơi trong ván, gộp cập nhật 2-4 lần mỗi giây | Vừa | B |
| Công bố mã SHA-256 kèm muối trước ván, mở sau ván để đối chiếu | Vừa | B |
| Tự đặt nhiều ván, mức dừng | Vừa | B |
| Chat, bảng xếp hạng | Vừa | C |

Lệnh rút đến máy chủ sau lúc kết thúc thì không được trả, dù màn hình người chơi còn hiện hệ số. Cần ghi rõ trong luật và đo độ trễ thật trước khi mở LIVE.

LIVE: M rút trước khi bay và không phụ thuộc vào cược, số dư, chuỗi thắng thua hay ai đang chơi. Mọi người chung một M. Tài khoản máy ghi "Máy" trong danh sách, chat và bảng xếp hạng; số người và số cược phải tách phần máy. Thông báo thắng không chỉ chọn ván lớn. Chỉ dùng chip vui, không nạp, không đổi.

**Ưu tiên cả trò: B, làm sau Plinko.** Hình ít và công thức gọn, nhưng cần vòng ván thời gian thực và lệnh rút chip nhạy với độ trễ. Chưa xếp A vì chưa có ảnh lúc rút, thắng, thua và chưa đọc được luật.

## 8. Ảnh còn thiếu
Chỉ lấy từ chế độ thử hoặc video hướng dẫn, không cược thật.
1. Quay liền trọn một ván, có đồng hồ, để đo nhịp tăng, thời gian chờ và thời gian hiện kết quả.
2. Lúc máy bay cất cánh và lúc rời màn.
3. Nút chính khi đã đặt cược, khi đang bay (rút) và sau khi rút.
4. Thông báo thắng ở hệ số nhỏ và lớn; màn lúc thua.
5. Thẻ Tự động.
6. Bảng luật, tỉ lệ trả về, giới hạn cược và cách đối chiếu (menu ba gạch).
7. Lịch sử mở rộng (nút ba chấm), thẻ Trước đó và Dẫn đầu.
8. Danh sách cược khi cuộn xuống dưới cùng.
9. Quầng sáng ở hệ số từ 10x.
10. Màn điện thoại dọc và ngang, ô cược 2 khi thu gọn, chat khi đóng.
