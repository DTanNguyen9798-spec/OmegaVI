# Đặc tả: Plinko (thả bóng)

Nguồn: `anh/plinko/` gồm 01, 12 (sảnh), 02 và 04-09 (màn chơi theo số hàng), 03 (hướng dẫn), 10-11 (mức cược) và `ghi-nhanh.md`.
Quy ước: **[Thấy]** = có trong ảnh. **[Tính]** = tính từ số trong ảnh. **[Đoán]** = suy luận. **[Đề xuất]** = ý cho OmegaVI.

Chưa có ảnh nào lúc bóng đang rơi trên màn chơi thật. Chỉ có một hình minh họa nhỏ trong hộp hướng dẫn (03).

## 1. Luật, cửa cược, trả thưởng

[Thấy] trong 03:
- Chọn số hàng, chọn độ khó, chọn mức cược rồi thả bi. Độ khó càng cao, hệ số càng lớn.
- Mỗi lần thả tốn một lần cược. Được thả liên tục, không phải chờ bi trước rơi xong.
- Số ô thưởng đổi theo số hàng và độ khó. Mỗi ô ghi hệ số của nó.
- Câu cuối "Mỗi lần bi rơi vào Ô thưởng, người chơi sẽ nhận thưởng theo công..." bị cắt, chưa đọc được hết.

[Thấy] trên màn chơi: dòng "GIỮ ĐỂ THẢ BÓNG TỰ ĐỘNG" dưới nút THẢ BÓNG.

### Bảng hệ số
Đọc lại từ ảnh phóng to. Các bảng đối xứng, chỉ ghi từ mép vào giữa. Vòng MẠO HIỂM lúc chụp đang sáng ở mức lửa giữa.

| Hàng | Số ô | Từ mép vào giữa | Trả về trung bình [Tính] | Xác suất trúng ô mép, cả hai bên [Tính] |
|---|---|---|---|---|
| 8 | 9 | 15 / 2.6 / 1.3 / 0.7 / **0.4** | 97,97% | 0,781% |
| 9 | 10 | 20 / 4.4 / 1.7 / 0.8 / **0.5 / 0.5** | 98,05% | 0,391% |
| 10 | 11 | 22 / 5 / 1.7 / 1.3 / 0.7 / **0.4** | 98,03% | 0,195% |
| 11 | 12 | 24 / 9.6 / 3 / 1.5 / 0.7 / **0.5 / 0.5** | 98,06% | 0,098% |
| 12 | 13 | 36 / 15 / 3.6 / 1.8 / 1.1 / 0.6 / **0.3** | 98,04% | 0,049% |
| 14 | 15 | 68 / 18.9 / 8.1 / 3.6 / 1.8 / 1 / 0.5 / **0.2** | 98,01% | 0,012% |
| 16 | 17 | 100 / 48 / 9 / 5.4 / 3 / 1.2 / 1.1 / 0.5 / **0.3** | 98,06% | 0,003% |

Cột trả về tính với giả định mỗi hàng bi rẽ trái hoặc phải 50/50. Cả bảy bảng đều ra sát 98%, nên các số đọc được rất có thể đúng. Đây không phải bằng chứng trò thật sự rơi 50/50.

Chỗ `ghi-nhanh.md` lệch với ảnh:
- Hàng 8 có 9 ô, một ô 0.4 ở giữa, không phải 10 ô.
- Hàng 14: mép là 68 (không phải 6.8), ô cạnh giữa là 0.5 (không phải 0.3).
- "Vòng quay MÈO THIÊU" thực ra là vòng **MẠO HIỂM**, ba phần có hình lửa. Nhiều khả năng đây chính là nút chọn độ khó mà ghi chú nói không tìm thấy [Đoán].

**Chưa rõ:**
- Bảng hệ số ở hai mức mạo hiểm còn lại. Hình minh họa 03 có bảng khác: 41 / 10 / 5 / 0.5 / 0.3. Ô ngoài sảnh ghi x110 và x10, không có trong bảng nào đã chụp.
- Hàng 13 và 15 có tồn tại không. Mũi tên trái xám ở 8 và mũi tên phải xám ở 16, nên khoảng chọn là 8-16.
- Dãy mức cược. Mới thấy 1K, 10K, 20K; ở 20K mũi tên phải vẫn vàng nên có thể còn mức cao hơn [Đoán].
- Số bi tối đa cùng lúc, có đổi hàng hay cược khi bi đang rơi được không, trần thắng.
- Có cách đối chiếu kết quả (mã băm) hay không: không thấy trên màn hay phần luật đọc được.
- Khung vuông trống bên trái dùng làm gì. Có thể là nơi hiện các hệ số vừa trúng [Đoán]; biểu tượng Mini Game của sảnh đang đè lên.

## 2. Bố cục

### Máy nổi trên sảnh [Thấy] 02
% tính theo cột sảnh (x 183-728 px) và cả chiều cao ảnh 967 px, sai số khoảng 2%.

| Thành phần | x % | y % |
|---|---|---|
| Toàn máy, kể cả hàng nút | 2-98 | 23-82 |
| Vòm kính chứa bi nhỏ | 42-58 | 23-27 |
| Tên trò | 38-65 | 27-31 |
| Nút sổ / cúp / ? / X, tròn, rộng ~6% (tâm) | 22 / 32 / 68 / 77 | 32 / 29 / 30 / 33 |
| Khung vuông trống | 4-23 | 35-46 |
| Vòng MẠO HIỂM, một phần bị bảng đinh che | 68-94 | 36-54 |
| Bảng đinh tím, trên hẹp dưới rộng | 8-92 | 31-68 |
| Dải ô thưởng | 12-88 | 62-65 |
| Số phiên bản 1.0.0 | 94-100 | 68 |
| HÀNG, mũi tên hai bên | 2-31 | 70-77 |
| THẢ BÓNG | 34-67 | 70-77 |
| MỨC CƯỢC, mũi tên hai bên | 69-98 | 70-77 |
| Dòng nhắc giữ để thả tự động | 25-75 | 80-82 |

- Hàng đinh trên cùng có 3 đinh, mỗi hàng xuống thêm 1. Bảng 8 hàng: hàng cuối 10 đinh, 9 khe.
- Kích thước bảng không đổi khi thêm hàng; đinh và ô nhỏ lại. Ô rộng khoảng 7% cột ở 8 hàng, chỉ còn khoảng 4,4% ở 16 hàng.

### Màn ngang và dọc riêng
Chưa có ảnh; mới thấy một cỡ trên cửa sổ 911x967.

[Đề xuất] màn dọc 9:16:
| Thành phần | x % | y % |
|---|---|---|
| Thoát, tên trò, số dư chip, luật | 4-96 | 0-7 |
| Dải 8 kết quả gần nhất của mình | 4-96 | 8-12 |
| Bảng đinh | 2-98 | 13-60 |
| Dải ô thưởng | 2-98 | 60-65 |
| Độ khó: Nhẹ / Vừa / Mạnh | 4-96 | 68-74 |
| Số hàng: 8 / 12 / 16 | 4-48 | 76-82 |
| Mức cược | 52-96 | 76-82 |
| Thả bóng | 15-85 | 84-93 |
| Tự động (mở bảng chọn số bi) | 25-75 | 94-99 |

[Đề xuất] màn ngang 16:9:
| Thành phần | x % | y % |
|---|---|---|
| Thanh trên | 0-100 | 0-9 |
| Cột trái: độ khó, số hàng, mức cược, Tự động, Thả bóng | 3-26 | 13-96 |
| Bảng đinh | 29-83 | 11-86 |
| Dải ô thưởng | 29-83 | 87-95 |
| Kết quả gần nhất, xếp dọc | 86-97 | 13-86 |

Ở 16 hàng trên máy rộng 390 px, mỗi ô chỉ rộng khoảng 22 px. Số có ba chữ số phải dùng chữ hẹp; chạm vào dải ô thì mở bảng hệ số cỡ lớn.

## 3. Trạng thái và thời gian

| Trạng thái | Nguồn | Mô tả |
|---|---|---|
| CHỜ | [Thấy] 02, 04-09 | Nút THẢ BÓNG xanh sáng, đổi được hàng và mức cược |
| HƯỚNG DẪN | [Thấy] 03 | Hộp che màn, nền tối |
| BI RƠI, VÀO Ô | Chỉ có hình minh họa 03 | Bi lửa giữa bảng, cột sáng dâng trên ô trúng |
| THẢ TỰ ĐỘNG | Chỉ có dòng nhắc | Chưa rõ |

Không có số đo thời gian nào.

[Đề xuất] nhịp OmegaVI, để trong cấu hình:
| Bước | Thời gian |
|---|---|
| Bấm, trừ chip, nhận kết quả từ máy chủ | dưới 0,2 s, bi hiện ở miệng ngay |
| Rơi qua mỗi hàng | 0,13 s đầu, nhanh dần tới 0,09 s |
| Cả đường rơi | 8 hàng ~0,9 s; 12 hàng ~1,3 s; 16 hàng ~1,7 s |
| Nảy vào ô, hiện hệ số | 0,25 s |
| Cộng chip, ăn mừng | 0,4-2,5 s, không chặn lần thả sau |
| Khoảng cách tối thiểu giữa hai bi | 0,25 s |

- Tối đa 10 bi cùng lúc (cần thử trên máy yếu). Khóa số hàng và độ khó khi còn bi đang rơi.
- Mỗi bi là một lượt riêng, đã chốt ở máy chủ lúc trừ chip. Mất mạng hay thoát ra thì lượt vẫn được trả, vào lại hiện kết quả trong lịch sử.

## 4. Chuyển động, hiệu ứng, ăn mừng

[Thấy]
- Hình 03: bi có đuôi lửa, đinh gần bi đổi sang hồng, cột sáng cùng màu ô dâng từ ô trúng. Hình cho thấy ba ô sáng cùng lúc.
- Vòm kính: vị trí các bi nhỏ khác nhau giữa ảnh 02 và 09, nên khả năng chúng bay lơ lửng liên tục [Đoán].
- Chữ O của tên trò là quả cầu lửa, độ sáng khác nhau giữa các ảnh.

Nhịp rơi, âm thanh thật, mức ăn mừng: **chưa rõ**. Luật có nhắc "tiếng ting ting".

[Đề xuất]
- Bi chạm đinh: đinh lóe 0,1 s, tiếng gõ nhẹ, cao độ tăng dần theo hàng.
- Bi vào ô: ô lún 6 px rồi bật lại, số hệ số nổi lên.
- Đường rơi chạy theo dãy rẽ trái/phải máy chủ trả về. Không dùng vật lý tự do rồi kéo bi về ô.

Mức ăn mừng theo **hệ số ô trúng**:
| Mức | Hệ số | Hiệu ứng | Dài |
|---|---|---|---|
| 0 | Dưới 1 | Ghi rõ số ròng, ví dụ "-3K", tiếng trầm ngắn. Không pháo, không chữ "Thắng" | 0,4 s |
| 1 | 1 tới dưới 3 | Số nổi, vài chip bay về | 0,6 s |
| 2 | 3 tới dưới 10 | Cột sáng trên ô, chip dày hơn | 1,0 s |
| 3 | 10 tới dưới 50 | Thêm sóng sáng chạy qua các đinh, bụi sáng | 1,6 s |
| 4 | Từ 50 | Dải chữ lớn, tia sáng nền, rung nhẹ | 2,5 s, chạm để bỏ qua |

Nhiều bi rơi cùng lúc thì mức 0-2 chạy riêng từng ô; mức 3-4 chỉ hiện một dải chữ cho bi cao nhất, chip vẫn cộng đủ từng bi. Không làm chậm bi khi gần ô mép, không cho bi lượn sát ô lớn rồi bật ra. Có chế độ giảm chuyển động.

## 5. Màu, chất liệu, ánh sáng, chữ

[Thấy], mã màu lấy điểm từ JPG nên chỉ gần đúng:
- Bảng đinh: tím sậm phía trên xuống tím sáng phía dưới (khoảng #5b3e9a tới #774aa7), sọc dọc đậm nhạt xen kẽ.
- Đinh: chấm trắng, bóng xanh lam mỏng phía dưới.
- Khung: đồng đỏ và vàng, ống khói, đinh tán kiểu máy hơi nước. Ánh sáng ấm từ miệng bảng.
- Ô thưởng: bo góc, nổi khối. Đỏ hồng ở mép, cam ở khoảng giữa, vàng ở giữa.
- Số trên ô: trắng, nét tròn dày, viền tối.
- Nút THẢ BÓNG: xanh lục bóng, viền vàng. Hai ô HÀNG và MỨC CƯỢC nâu sậm, mũi tên vàng, hết mức thì xám.
- Vòng MẠO HIỂM: phần đang chọn đỏ sáng, hai phần kia tối; vành ngoài đỏ.
- Chữ giao diện không chân, đậm, trắng và vàng.

[Đề xuất] OmegaVI: tránh cặp khung đồng máy hơi nước với bảng tím. Hướng tự dựng: đài quan sát đêm, bảng xanh than, đinh là các vì sao, bi thủy tinh phát sáng, khung kim loại xanh xám. Ô dưới 1 màu xám lam, từ 1 trở lên mới dùng màu ấm, để màu luôn nói đúng lãi hay lỗ.

## 6. Điểm hay, điểm dở

Hay:
- Hiểu trong vài giây: một bảng, một nút lớn.
- Hệ số nằm ngay ô đích, đổi số hàng thấy bảng đổi liền.
- Nút chính nổi hẳn nhờ màu xanh lục giữa nền nâu, tím.
- Thả liên tục và giữ để thả tự động, nhịp nhanh.

Dở:
- Màu ô không báo đúng lãi lỗ: 0.8 màu cam (hàng 9) trong khi 1.1 màu vàng (hàng 16), giống màu của 0.3.
- Ở 14 và 16 hàng số quá nhỏ, 0.5 và 0.3 dễ đọc nhầm; chính người chụp đã đọc sai.
- Vòng MẠO HIỂM không giống nút, bị che một phần, chỉ ghi hình lửa chứ không có tên mức.
- Không thấy xác suất từng ô hay tỉ lệ trả về ở phần luật đọc được.
- Hình minh họa dùng bảng 41 / 10 / 5 / 0.5 / 0.3; nếu là 8 hàng 50/50 thì trả về khoảng 234%, nên không phải bảng thật.
- Hộp luật bị cắt cuối; ghi chú nói không cuộn được.
- Biểu tượng sảnh đè lên máy và hộp hướng dẫn.

## 7. Đề xuất cho OmegaVI

### Luật cần chủ dự án chốt
- Ba cỡ bảng: 8, 12, 16 hàng. Ba độ khó: Nhẹ, Vừa, Mạnh. Tổng 9 bảng hệ số, ít hơn họ nhưng dễ kiểm thử.
- Mỗi hàng rẽ trái hoặc phải đúng 50/50, độc lập. Độ khó chỉ đổi hệ số, không đổi đường rơi.
- Tỉ lệ trả về khoảng 97% ở mọi bảng, để không có lựa chọn nào "hời" hơn. Bảng dưới do tôi tính riêng, không lấy bảng của họ:

| Hàng | Độ khó | Từ mép vào giữa | Trả về | Tỉ lệ bi có lãi |
|---|---|---|---|---|
| 8 | Nhẹ | 6.3 / 3 / 1.2 / 0.7 / 0.6 | 96,95% | 28,9% |
| 8 | Vừa | 12 / 4.3 / 1.4 / 0.5 / 0.3 | 96,95% | 28,9% |
| 8 | Mạnh | 25 / 6 / 1.1 / 0.3 / 0.1 | 96,95% | 28,9% |
| 12 | Nhẹ | 10 / 6 / 3.5 / 1.8 / 0.9 / 0.7 / 0.6 | 96,98% | 14,6% |
| 12 | Vừa | 29 / 15 / 5.8 / 1.9 / 0.8 / 0.5 / 0.4 | 97,00% | 14,6% |
| 12 | Mạnh | 119 / 35 / 9.5 / 1.9 / 0.4 / 0.2 / 0.1 | 97,00% | 14,6% |
| 16 | Nhẹ | 16 / 11 / 7 / 4 / 2.5 / 1.3 / 0.8 / 0.7 / 0.6 | 96,97% | 21,0% |
| 16 | Vừa | 90 / 45 / 21 / 9.1 / 3.5 / 1.3 / 0.6 / 0.4 / 0.3 | 97,00% | 21,0% |
| 16 | Mạnh | 600 / 197 / 60 / 15 / 2.7 / 0.5 / 0.3 / 0.2 / 0.1 | 97,00% | 7,7% |

Xác suất từng ô, tính cho **một bên** (ô giữa chỉ có một):
| Hàng | Từ mép vào giữa |
|---|---|
| 8 | 0,3906% / 3,125% / 10,94% / 21,88% / 27,34% |
| 12 | 0,0244% / 0,293% / 1,61% / 5,37% / 12,09% / 19,34% / 22,56% |
| 16 | 0,0015% / 0,0244% / 0,183% / 0,854% / 2,78% / 6,67% / 12,22% / 17,46% / 19,64% |

- Mức cược phải chia hết cho 10 chip để hệ số một số lẻ luôn ra số chip nguyên, không phải làm tròn.
- Ở mức 600 lần, cần chốt cược tối đa hoặc trần nhận. Có trần thì tỉ lệ trả về giảm, phải tính lại.
- Tự động: chọn 10, 25 hoặc 50 bi, luôn có nút Dừng, tự dừng khi thiếu chip. Có thể đặt mức dừng khi lỗ. Không thả vô hạn.
- Trang luật ghi đủ bảng hệ số, xác suất từng ô và tỉ lệ trả về.

### Hình cần dựng (tự làm)
| Việc | Khó | Ưu tiên |
|---|---|---|
| Nền và khung bảng, bản dọc và ngang | Vừa | A |
| Đinh (thường, lóe), bi (thường, đuôi sáng) | Dễ | A |
| Ô thưởng: nền co giãn, 4 màu theo hệ số, trạng thái lún | Dễ | A |
| Nút Thả bóng, Tự động, độ khó, số hàng, mức cược | Dễ | A |
| Bộ số hẹp, đậm, đọc rõ ở ô 22 px | Dễ | A |
| Tên trò OmegaVI và ô ngoài sảnh | Vừa | B |
| Cột sáng, sóng sáng, dải chữ mức 3-4 | Vừa | B |
| Cảnh nền 3D đài quan sát bằng Blender | Vừa | C |

### Lập trình
| Việc | Khó | Ưu tiên |
|---|---|---|
| Máy chủ rút dãy rẽ bằng bộ sinh ngẫu nhiên an toàn, tính ô, trừ và trả chip trong một giao dịch | Khó, cần review riêng | A |
| Mã lượt chống gửi trùng, giới hạn nhịp thả và số bi cùng lúc | Vừa | A |
| Đường rơi theo dãy rẽ, vẽ được 3 cỡ bảng | Vừa | A |
| Số dư hiển thị: trừ khi thả, cộng khi bi vào ô, khớp lại với máy chủ | Vừa | A |
| Kiểm thử 9 bảng: tính đúng tỉ lệ và mô phỏng ít nhất 10 triệu bi mỗi bảng | Dễ | A |
| Trang luật lấy số từ cùng cấu hình với máy chủ | Dễ | A |
| Thả tự động ở máy khách, máy chủ vẫn kiểm từng bi | Vừa | B |
| Lịch sử lượt của mình | Dễ | B |
| Công bố mã SHA-256 kèm muối trước lượt, mở sau lượt để đối chiếu | Vừa | B |
| Tái dùng đối tượng bi và hạt sáng, giữ mượt khi có 10 bi | Vừa | B |
| Bảng xếp hạng | Vừa | C |

LIVE: tỉ lệ áp chung mọi người, không đổi theo người chơi, số dư hay chuỗi thắng thua. Tài khoản máy trong bảng xếp hạng hoặc thông báo thắng phải ghi "Máy". Chỉ dùng chip vui, không nạp, không đổi.

**Ưu tiên cả trò: B, đứng đầu nhóm B.** Hình ít, chơi một người, không cần bộ bài hay đồng bộ bàn; toán đã tính được. Chưa xếp A vì chưa có ảnh bi rơi và cần chốt luật. Phần rủi ro nhất là trừ và trả chip khi thả nhanh nhiều bi.

## 8. Ảnh còn thiếu
Chỉ lấy từ chế độ thử hoặc video hướng dẫn, không cược thật.
1. Quay liền một lần bi rơi, ít nhất 30 khung/giây, từ lúc bấm tới lúc cộng tiền.
2. Bi vào ô dưới 1, ô giữa bảng và ô mép, để biết các mức ăn mừng.
3. Nhiều bi rơi cùng lúc và lúc giữ nút thả tự động.
4. Vòng MẠO HIỂM ở hai mức còn lại, kèm bảng hệ số của 8, 12, 16 hàng.
5. Hàng 13 và 15, nếu có.
6. Mức cược nhỏ nhất và lớn nhất (mũi tên xám).
7. Phần cuối hộp hướng dẫn.
8. Khung vuông bên trái khi có nội dung.
9. Bảng mở từ nút sổ và nút cúp (chỉ xem).
10. Màn điện thoại dọc và ngang.
