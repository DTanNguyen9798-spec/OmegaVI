# Đặc tả: Cao Thấp

Nguồn: `anh/cao-thap/` gồm 01 (sảnh), 02 (đang tải), 03 (hướng dẫn), 04 (chờ bắt đầu) và `ghi-nhanh.md`.
Quy ước: **[Thấy]** = có trong ảnh. **[Ghi chú]** = người chụp ghi. **[Đoán]** = suy luận. **[Đề xuất]** = ý cho OmegaVI.

Chưa có ảnh nào của một lượt đang chơi. Mọi điều về lúc lật bài chỉ lấy từ hình minh họa thu nhỏ trong hộp hướng dẫn (03).

## 1. Luật, cửa cược, trả thưởng

[Thấy] trong 03:
- Chọn mức cược, bấm nút tròn ▶ để bắt đầu. Hệ thống mở lá đầu tiên.
- Đoán lá tiếp theo Cao hơn hay Thấp hơn lá hiện tại.
- Mỗi lần đoán đúng, số tiền có thể mang về tăng lên. Bấm "Dừng" lúc nào cũng được để giữ số đó.
- Bộ bài 52 lá. A nhỏ nhất, K lớn nhất. Xem được lịch sử lá đã ra.

| Cửa | Hệ số trong hình minh họa | Ghi chú |
|---|---|---|
| Thấp hơn | x2.17 | Lá đang mở là 9 cơ |
| Cao hơn | x1.87 | Như trên |

Mức cược [Thấy] 04: 1K, 10K (đang chọn), 50K, 100K. Hai bên có mũi tên, có thể còn mức khác [Đoán].

**x2.17 và x1.87 không nên coi là bảng trả thưởng cố định:**
- Với lá 9 và bộ bài còn đủ, có 32 lá thấp hơn và 16 lá cao hơn trong 51 lá còn lại. Cửa Thấp dễ trúng hơn nên hệ số phải nhỏ hơn cửa Cao; hình lại ghi ngược.
- Nếu trả đúng x2.17 cho Thấp ở lá 9, người chơi nhận về trung bình khoảng 136%. Vì vậy đây nhiều khả năng chỉ là số minh họa, hệ số thật đổi theo lá [Đoán].

**Chưa rõ:**
- Lá sau bằng lá trước thì thắng, thua hay hoàn.
- Bảng hệ số theo từng lá; hệ số có đổi theo lá còn lại không.
- Lá đã ra có bị loại khỏi bộ không. Hình có số "46" cạnh biểu tượng lá bài, có thể là số lá còn lại [Đoán], nhưng dải lịch sử cùng hình có khoảng 10 lá nên không khớp 52 - 46 = 6.
- Lá A có bấm được Thấp, lá K có bấm được Cao không.
- "Tiền thắng" đã gồm tiền cược hay chưa.
- Hết 02:00 thì tự dừng, mất lượt hay hoàn. Đồng hồ tính cho cả lượt hay từng lần đoán.
- Ba ô chữ A bên trái, luật không giải thích. Có thể là đếm số lá A để trúng hũ [Đoán].
- Số trên đỉnh khung: 0 ở 02, 50,300 ở 04, trong khi số dư ngoài sảnh vẫn là 0. Vậy khó là số dư; có thể là hũ theo mức cược [Đoán].
- Mức trần thắng, số lần đoán tối đa.

## 2. Bố cục

### Khung nổi trên sảnh [Thấy] 04
Khung chiếm x 28-72%, y 28-77% ảnh, bằng khoảng 74% bề ngang cột sảnh. Sảnh phía sau vẫn thấy.

% dưới đây tính trên khung, từ mép trên ô số tới đáy dải mức cược, sai số khoảng 2%:

| Thành phần | x % | y % |
|---|---|---|
| Tên trò, nằm ngoài khung | 16-84 | -9 đến 0 |
| Nút ? / sổ / cúp, tròn | -3-4 / 7-14 / 18-25 | 0-6 |
| Ô số có biểu tượng xu | 24-76 | 0-6 |
| Số phiên bản v1.0.92 | 82-92 | 1-4 |
| Nút X | 93-103 | 0-7 |
| Dải thông báo | 2-98 | 7-16 |
| Ba ô chữ A xếp dọc | 14-24 | 33-43 / 45-55 / 57-66 |
| Hốc đặt lá bài | 31-68 | 31-72 |
| Lá bài | 34-65 | 33-69 |
| Nút ▶ đè giữa lá | 40-59 | 43-59 |
| Đồng hồ | 72-95 | 35-39 |
| Ô "Tiền thắng" | 72-96 | 45-60 |
| Nút "Dừng" | 71-97 | 60-68 |
| Nút Thấp hơn | 4-48 | 75-87 |
| Nút Cao hơn | 52-95 | 75-87 |
| Dải mức cược, 4 nút, mỗi nút rộng ~15% | 0-100 | 90-100 |

Khi đang chơi [Thấy trong hình minh họa 03]: dải thông báo đổi thành dải lá đã ra và số lá; ngay dưới là hai dòng mã có nút sao chép, dòng đầu ghi "MD5", nhãn dòng hai mờ, chưa chắc.

### Màn ngang và dọc riêng
Chưa có ảnh; mới thấy một cỡ khung trên cửa sổ gần vuông 911x967.

[Đề xuất] màn dọc 9:16:
| Thành phần | x % | y % |
|---|---|---|
| Thoát, tên trò, số dư chip, luật | 4-96 | 0-7 |
| Dải lá đã ra, kéo ngang | 4-96 | 9-16 |
| Lá hiện tại | 30-70 | 19-50 |
| Chip nhận nếu dừng, số lần đúng | 10-90 | 52-59 |
| Thấp hơn / Cao hơn: mũi tên, hệ số, số lá trúng | 4-49 / 51-96 | 61-75 |
| Dừng và nhận | 15-85 | 77-85 |
| Mức cược (chỉ mở trước lượt) | 4-96 | 88-97 |

[Đề xuất] màn ngang 16:9:
| Thành phần | x % | y % |
|---|---|---|
| Thanh trên | 0-100 | 0-9 |
| Dải lá đã ra | 20-80 | 11-22 |
| Thấp hơn | 8-34 | 32-66 |
| Lá hiện tại | 40-60 | 25-74 |
| Cao hơn | 66-92 | 32-66 |
| Mức cược | 8-38 | 82-95 |
| Chip nhận nếu dừng | 40-60 | 77-84 |
| Bắt đầu, đổi thành Dừng và nhận | 40-60 | 86-97 |

## 3. Trạng thái và thời gian

Bốn tệp ảnh được lưu cùng một giây nên không đo được thời gian. Các mốc "khoảng 4 giây, 2 giây, 5 giây" là [Ghi chú], tính giữa các lần chụp, không phải nhịp của trò.

| Trạng thái | Nguồn | Mô tả |
|---|---|---|
| ĐANG TẢI | [Thấy] 02 | Khung tối, bốn chất bài ở giữa, dải mức cược trống, chưa có ▶ |
| CHỜ BẮT ĐẦU | [Thấy] 04 | Lá úp có ▶, hai nút đoán và Dừng xám, đồng hồ đứng 02:00s, tiền thắng 0 |
| CHỜ ĐOÁN | [Thấy] hình nhỏ trong 03 | Lá ngửa, hai nút sáng có hệ số, nút Dừng tím |
| LẬT, ĐÚNG, SAI, DỪNG, HẾT GIỜ | Chưa có ảnh | Chưa rõ |

`ghi-nhanh.md` ghi ảnh 02 có ▶ ở giữa và dãy mức cược. Xem lại ảnh thì không có; hai thứ đó chỉ thấy ở 04.

[Đề xuất] nhịp OmegaVI, để trong cấu hình:
| Bước | Thời gian |
|---|---|
| Bắt đầu, trừ chip, mở lá đầu | 0,6 s |
| Chờ đoán | 60 s mỗi lần, nhắc nhẹ khi còn 10 s |
| Lật lá mới | 0,45 s, như nhau dù đúng hay sai |
| Báo đúng, cập nhật số nhận | 0,5 s |
| Báo sai, kết thúc | 0,8 s |
| Dừng và nhận | 0,8-2,5 s theo mức thắng |

Hết giờ: đã đoán đúng ít nhất một lần thì tự dừng và trả; chưa đoán lần nào thì hoàn cược. Mất mạng rồi vào lại vẫn thấy đúng lượt đang dở.

## 4. Chuyển động, hiệu ứng, ăn mừng

[Thấy]
- Bốn chất bài khi tải nằm lệch cao thấp, hợp với kiểu nhún lần lượt [Đoán].
- Nút chưa dùng được: xám trong, mũi tên chìm. Nút dùng được: vàng và cam, viền sáng.
- Lá mới nhất trong dải lịch sử có viền vàng.

Lật bài, tăng số, thắng và thua: **chưa rõ**.

[Đề xuất]
- Lá mới lật từ chồng bài; lá cũ thu nhỏ bay vào dải lịch sử.
- Đúng: viền lá xanh lục kèm dấu tích. Sai: viền xám đỏ kèm chữ "Chưa đúng". Không chỉ dựa vào màu.
- Đang chơi chỉ báo nhẹ; ăn mừng khi đã Dừng, vì trước đó chip chưa chắc về tay.

Mức ăn mừng theo **lãi ròng / mức cược**:
| Mức | Điều kiện | Hiệu ứng | Dài |
|---|---|---|---|
| 0 | Thua hoặc hoàn | Ghi rõ số ròng, tiếng trầm ngắn | 0,8 s |
| 1 | Trên 0 tới 1 lần | Số nổi lên, vài chip bay về | 0,8 s |
| 2 | Trên 1 tới 5 lần | Thêm viền sáng quanh lá, chip dày hơn | 1,2 s |
| 3 | Trên 5 tới 20 lần | Các lá đã đoán đúng xòe quạt, bụi vàng | 1,8 s |
| 4 | Trên 20 lần | Thêm dải chữ lớn và tia sáng nền | 2,5 s, chạm để bỏ qua |

Không làm chậm lá sắp sai, không hiện "suýt đúng", không lật cho xem lá kế tiếp sau khi đã dừng. Có chế độ giảm chuyển động.

## 5. Màu, chất liệu, ánh sáng, chữ

[Thấy] mã màu lấy điểm từ 04, ảnh JPG nên chỉ gần đúng:
- Nền khung nâu đỏ: vùng sáng phía trên lá #b45920, hai bên #662416, đáy #380f0b. Sáng nhất ngay trên lá, có tia xiên mờ.
- Viền khung mảnh màu vàng đồng; nút tròn vàng đồng nền tối.
- Lưng bài đỏ nâu, viền trắng dày, họa tiết hình học vàng, có tên thương hiệu của họ (không dùng).
- Mặt bài trắng, số to góc trái trên, chất to góc phải dưới; rất dễ đọc.
- Tên trò: chữ CAO vàng có mũi tên lên, chữ THẤP bạc xanh có mũi tên xuống, chữ có chân, dập nổi.
- Chữ giao diện: không chân, nét mảnh, trắng ngà. Đồng hồ và nhãn "Tiền thắng" màu vàng.

[Đề xuất] OmegaVI: nền xanh đêm hoặc theo bộ màu chung, Cao màu hổ phách, Thấp màu xanh lam, luôn kèm mũi tên và chữ. Không lặp lại khung nâu đỏ của họ.

## 6. Điểm hay, điểm dở

Hay:
- Một lá to ở giữa, hai nút lớn hai bên: hiểu ngay phải làm gì.
- Hệ số nằm ngay trên nút đoán.
- Số đang có và nút Dừng đặt sát nhau.
- Hình hướng dẫn có đường chỉ tới từng phần.
- Có chỗ cho mã đối chiếu kết quả.

Dở:
- Hệ số trong hình hướng dẫn ngược với xác suất của lá 9, dễ gây hiểu nhầm.
- Luật không nói bài bằng nhau, hết giờ, ba ô A và con số trên đỉnh.
- Nút xám chỉ còn mũi tên chìm, không có chữ.
- Nhãn "Tiền thắng", hai dòng mã và chữ Cao/Thấp rất nhỏ.
- Sảnh và biểu tượng sự kiện vẫn lộ quanh khung, đè cả lên hộp hướng dẫn, gây rối.
- Theo ghi chú, phím Escape không đóng được hướng dẫn.

## 7. Đề xuất cho OmegaVI

### Luật cần chủ dự án chốt
Chọn cách đơn giản, tính được và giải thích được:
- Mỗi lá rút độc lập từ bộ đủ 52 lá, nên lá trước không ảnh hưởng lá sau và bảng hệ số cố định. Lá trùng có thể xuất hiện; phải ghi rõ trong luật.
- A thấp nhất, K cao nhất, không xét chất. **Bằng nhau là thua**, ghi ngay cạnh hai nút.
- Lá A khóa nút Thấp, lá K khóa nút Cao.
- Phần giữ lại chỉ tính **một lần ở lần đoán đầu** (ví dụ 3%), các lần sau trả đúng xác suất. Tỉ lệ trả về là 97% trước làm tròn, dù người chơi dừng lúc nào. Nếu lần nào cũng giữ 3% thì sau 10 lần đúng chỉ còn khoảng 74%.

Công thức: `n` là số bậc bài trúng, Cao có n = 13 - bậc, Thấp có n = bậc - 1 (A = 1, K = 13). Hệ số lần đầu = 0,97 x 13 / n; các lần sau = 13 / n.

| n | Ví dụ | Xác suất đúng | Lần đầu | Các lần sau |
|---|---|---|---|---|
| 12 | A đoán Cao, K đoán Thấp | 92,3% | x1,05 | x1,08 |
| 11 | 2 Cao, Q Thấp | 84,6% | x1,14 | x1,18 |
| 10 | 3 Cao, J Thấp | 76,9% | x1,26 | x1,30 |
| 9 | 4 Cao, 10 Thấp | 69,2% | x1,40 | x1,44 |
| 8 | 5 Cao, 9 Thấp | 61,5% | x1,57 | x1,62 |
| 7 | 6 Cao, 8 Thấp | 53,8% | x1,80 | x1,85 |
| 6 | 7 cả hai cửa | 46,2% | x2,10 | x2,16 |
| 5 | 8 Cao, 6 Thấp | 38,5% | x2,52 | x2,60 |
| 4 | 9 Cao, 5 Thấp | 30,8% | x3,15 | x3,25 |
| 3 | 10 Cao, 4 Thấp | 23,1% | x4,20 | x4,33 |
| 2 | J Cao, 3 Thấp | 15,4% | x6,30 | x6,50 |
| 1 | Q Cao, 2 Thấp | 7,7% | x12,61 | x13,00 |

Bảng đã làm tròn xuống 2 số lẻ để hiển thị. Máy chủ giữ phân số chính xác qua cả chuỗi, chỉ làm tròn xuống một lần khi trả chip.

- Cần chốt trần nhận và số lần đoán tối đa (gợi ý 20). Chạm trần thì tự dừng và trả; nếu lần đúng cuối bị cắt bớt vì trần thì tỉ lệ trả về thấp hơn 97%, phải tính lại.
- Bỏ ba ô A và hũ ở bản đầu, vì chưa biết luật của họ và hũ làm đổi tỉ lệ trả về.

### Hình cần dựng (tự làm)
| Việc | Khó | Ưu tiên |
|---|---|---|
| Bộ bài 52 lá và lưng bài OmegaVI, dùng chung với Rồng Hổ, Baccarat, Xì Dách | Vừa | A |
| Hai nút Cao/Thấp đủ trạng thái: mở, nhấn, khóa, đúng, sai | Dễ | A |
| Nền và khung chơi ngang, dọc | Vừa | A |
| Nút Bắt đầu, Dừng và nhận, mức cược, ô số nhận | Dễ | A |
| Tên trò OmegaVI, ô ngoài sảnh | Vừa | B |
| Chồng bài và dải lá đã ra | Dễ | B |
| Bụi vàng, tia sáng, lá xòe quạt cho mức 3-4 | Vừa | B |
| Cảnh nền 3D bằng Blender | Vừa | C |

### Lập trình
| Việc | Khó | Ưu tiên |
|---|---|---|
| Máy trạng thái một người chơi ở máy chủ, lưu lượt dở, hết giờ, vào lại | Vừa | A |
| Rút bài ở máy chủ bằng bộ sinh ngẫu nhiên an toàn; máy khách không được biết trước lá | Vừa | A |
| Trừ cược, tính chuỗi hệ số, trả một lần; chặn bấm đúp, bấm Dừng và Đoán cùng lúc | Khó, cần review riêng | A |
| Kiểm thử bảng hệ số và mô phỏng tỉ lệ trả về với nhiều cách dừng | Vừa | A |
| Lật bài, số tăng, chip bay | Dễ | A |
| Trang luật có bảng hệ số thật và ví dụ đúng | Dễ | A |
| Lịch sử lượt của mình | Dễ | B |
| Chốt trước dãy lá, công bố mã SHA-256 kèm muối ngẫu nhiên trước lượt, mở dãy và muối sau lượt | Vừa | B |
| Bảng xếp hạng | Vừa | C |

LIVE: tỉ lệ áp chung mọi người, không đổi theo người chơi, số dư hay chuỗi thắng thua. Nếu có bảng xếp hạng hoặc thông báo thắng, tài khoản máy phải ghi "Máy". Chỉ dùng chip vui, không nạp, không đổi.

**Ưu tiên cả trò: B.** Khối lượng hình nhỏ, chơi một người nên không cần đồng bộ bàn. Nên làm ngay sau khi có bộ bài và sổ chip dùng chung. Chưa xếp A vì còn thiếu ảnh lượt chơi và cần chốt luật.

## 8. Ảnh còn thiếu
Chỉ lấy từ chế độ thử hoặc video hướng dẫn, không cược thật.
1. Lá đầu mở ra, hai nút sáng với hệ số thật; cần nhiều lá khác nhau, nhất là A, 7, 9, K.
2. Chuỗi khung lật bài, cách nhau 0,1-0,2 giây.
3. Lúc đoán đúng, lúc đoán sai, lúc bấm Dừng.
4. Trường hợp hai lá bằng nhau.
5. Đồng hồ đang chạy và lúc hết giờ.
6. Ba ô A khi sáng; số trên đỉnh khung ở từng mức cược.
7. Bảng mở từ nút sổ và nút cúp (chỉ xem).
8. Dải mức cược sau khi bấm mũi tên hai bên.
9. Hai dòng mã, chụp gần cho rõ nhãn.
10. Màn điện thoại dọc và ngang.
