# Đo tải máy nghĩ bài theo cấp nghĩ (26/12/2026, bản DEV)

"Cấp nghĩ" là số ván máy tự chơi thử cho mỗi nước đang xét. Mức đang dùng: Tiến Lên và Đếm Lá 240, Sâm Lốc 60. LIVE không đổi. Máy chỉ dùng bài của nó và thông tin cả bàn thấy; chia bài không đổi.

Máy đo: Intel Xeon 2,3 GHz, 4 nhân, Node 22.24. Máy dùng chung, lúc đo CPU ba nhân kia đang bận, nên giờ CPU có thể cao hơn máy rảnh (hai lượt đo cách nhau chênh tới khoảng 30%). Số gốc: `dev/maynghi-so.json`.

## Kết luận
- **Giữ mức đầy đủ, chưa nên giới hạn.** Chưa có người chơi thật nào để tạo tải. Theo mô phỏng, mức đầy đủ chịu được khoảng 100 người nếu mỗi người 5 giây mới đánh một nước (p95 khoảng 0,2 giây); 300 người thì p95 khoảng 1,6 giây, và nếu đánh dồn (1,5 giây) thì khoảng 40% lệnh bị báo bận.
- **Khi đông thật:** bật "tự hạ khi đông" (mặc định đang tắt). Mức tự hạ mặc định là "Một nửa": giờ CPU còn khoảng hai phần ba. "Một phần tư" (60 ván) nhẹ hơn nữa nhưng người đánh giỏi ở Tiến Lên thu trung bình trên 100%, trang quản trị không khuyên mức đó.
- Tự hạ chỉ khi đông liên tục khoảng 60 giây. "Hàng chờ" là số người đang đợi luồng (không tính việc xếp sau việc của chính họ); p95 tính từ lúc việc đủ điều kiện chạy, mỗi người góp tối đa 5 lệnh.
- **Không nên để "Tối thiểu" hay "Một phần tám" thường trực.** Người đánh giỏi ở Tiến Lên đang thu khoảng 92% (±10); ở mức tối thiểu đo được khoảng 122% (±11), tức nhà cái lỗ.

## Giờ CPU (một luồng)
ms: trung bình / 95%. "Lượt" là mọi nước máy đi sau một lệnh của người chơi.

| Mức (ván thử) | Tiến Lên: nước | Tiến Lên: lượt | Đếm Lá: nước | Đếm Lá: lượt | Sâm Lốc: nước | Sâm Lốc: lượt |
|---|---|---|---|---|---|---|
| Đầy đủ (đang dùng) (240/60) | 21,8 / 73,3 | 63 / 202,2 | 19,6 / 73,6 | 56,8 / 183,4 | 2,7 / 9,4 | 8 / 23,8 |
| Một nửa (120/30) | 14,7 / 51,1 | 42,8 / 128,9 | 13,4 / 51,2 | 39 / 123,1 | 1,1 / 3,5 | 3,3 / 9,7 |
| Một phần tư (60/15) | 7,4 / 25,7 | 21,5 / 66,7 | 4,9 / 19,2 | 14,3 / 46 | 1,2 / 4,3 | 3,6 / 12,2 |
| Một phần tám (30/8) | 2,8 / 9,2 | 8 / 25,1 | 2,5 / 9,4 | 7 / 22 | 0,5 / 1,6 | 1,3 / 5,1 |
| Tối thiểu (12/4) | 1,3 / 4,4 | 3,6 / 11,2 | 1 / 4,1 | 3 / 9,6 | 0,4 / 1,4 | 1,1 / 4,6 |

## Năng lực và thời gian chờ: mô phỏng
Mô phỏng hàng chờ từ 1.200 lượt đo được (trộn đều Tiến Lên và Đếm Lá), 3 luồng phụ, hàng tối đa 120 lệnh. Chưa tính giờ máy chủ web, mạng, việc khác chen: thực tế chậm hơn. Ô là p50 / p95 (giây), "bận" là tỉ lệ lệnh bị từ chối.

Mỗi người nghĩ 1,5 giây:

| Mức | Nước/giây (1 / 2 / 3 nhân) | 10 người | 50 | 100 | 300 |
|---|---|---|---|---|---|
| Đầy đủ (đang dùng) | 48 / 97 / 145 | 0,04 / 0,19 | 0,06 / 0,23 | 0,48 / 0,89 | 2,31 / 2,76, bận 42% |
| Một nửa | 71 / 142 / 213 | 0,03 / 0,13 | 0,03 / 0,13 | 0,08 / 0,26 | 1,55 / 1,86, bận 25% |
| Một phần tư | 162 / 325 / 487 | 0,01 / 0,06 | 0,01 / 0,06 | 0,01 / 0,06 | 0,28 / 0,48 |
| Một phần tám | 382 / 765 / 1.147 | 0,01 / 0,02 | 0,01 / 0,02 | 0,01 / 0,02 | 0,01 / 0,03 |
| Tối thiểu | 872 / 1.744 / 2.616 | 0 / 0,01 | 0 / 0,01 | 0 / 0,01 | 0 / 0,01 |

Mỗi người nghĩ 5 giây:

| Mức | Nước/giây (1 / 2 / 3 nhân) | 10 người | 50 | 100 | 300 |
|---|---|---|---|---|---|
| Đầy đủ (đang dùng) | 48 / 97 / 145 | 0,04 / 0,19 | 0,04 / 0,19 | 0,05 / 0,21 | 0,97 / 1,58 |
| Một nửa | 71 / 142 / 213 | 0,03 / 0,12 | 0,03 / 0,13 | 0,03 / 0,13 | 0,07 / 0,23 |
| Một phần tư | 162 / 325 / 487 | 0,01 / 0,06 | 0,01 / 0,06 | 0,01 / 0,06 | 0,01 / 0,06 |
| Một phần tám | 382 / 765 / 1.147 | 0,01 / 0,02 | 0,01 / 0,02 | 0,01 / 0,02 | 0,01 / 0,02 |
| Tối thiểu | 872 / 1.744 / 2.616 | 0 / 0,01 | 0 / 0,01 | 0 / 0,01 | 0 / 0,01 |

## Chạy thật hàng chờ (`maynghi.js`)
Đối chiếu: nơi máy ít bị chen, chạy thật sát mô phỏng (mức đầy đủ, 300 người, nghĩ 5 giây: thật 1,11 / 1,56 giây, mô phỏng 0,97 / 1,58). Nghĩ 1,5 giây, 300 người: thật bận 48%, mô phỏng 42% (ô này máy đang bị chen).

Ô là p50 / p95 (giây); ngoặc vuông là số nhân bị việc khác chiếm lúc đo (từ 0,3 trở lên thì chậm hơn máy rảnh, chỉ để tham khảo). Mỗi ô 20 đến 60 giây.

Năng lực (nước mỗi giây, mỗi người gửi liên tục):

| Mức | 1 luồng | 2 luồng | 3 luồng |
|---|---|---|---|
| Đầy đủ (đang dùng) | 41 [0,8] | 96 [1,9] | 115 [1,6] |
| Một nửa | 90 [2,5] | 175 [2,2] | 199 [1,8] |
| Một phần tư | 204 [2] | 378 [1,7] | 363 [2] |
| Một phần tám | 387 [2,8] | 697 [2,2] | 767 [1,9] |
| Tối thiểu | 875 [2,9] | 1.564 [2,2] | 1.554 [2,1] |

Mỗi người nghĩ 1,5 giây:

| Mức | 10 người | 50 | 100 | 300 |
|---|---|---|---|---|
| Đầy đủ (đang dùng) | 0,05 / 0,24 [2,3], 280 lệnh | 0,47 / 1 [2,2], 500 lệnh | 2,12 / 3,08 [2], 571 lệnh | 3,66 / 4,2, bận 48% [2], 616 lệnh |
| Một nửa | 0,03 / 0,13 [2,8], 286 lệnh | 0,06 / 0,23 [2,5], 622 lệnh | 0,42 / 1,24 [2,1], 1049 lệnh | 2,18 / 2,7, bận 29% [2,2], 1036 lệnh |
| Một phần tư | 0,02 / 0,08 [2,9], 294 lệnh | 0,02 / 0,07 [2], 634 lệnh | 0,02 / 0,07 [0,9], 1315 lệnh | 0,47 / 0,74, bận dưới 0,5% [0,4], 3033 lệnh |
| Một phần tám | 0,01 / 0,04 [2,3], 293 lệnh | 0,01 / 0,05 [2,9], 633 lệnh | 0,01 / 0,04 [2,2], 1322 lệnh | 0,03 / 0,11 [2], 3912 lệnh |
| Tối thiểu | 0 / 0,02 [2,7], 297 lệnh | 0,01 / 0,02 [2,5], 653 lệnh | 0 / 0,02 [2,2], 1335 lệnh | 0,01 / 0,03 [2,5], 3956 lệnh |

Mỗi người nghĩ 5 giây:

| Mức | 10 người | 50 | 100 | 300 |
|---|---|---|---|---|
| Đầy đủ (đang dùng) | 0,06 / 0,22 [2,9], 114 lệnh | 0,06 / 0,22 [2,2], 291 lệnh | 0,06 / 0,21 [1], 395 lệnh | 1,11 / 1,56 [0,9], 1020 lệnh |
| Một nửa | 0,03 / 0,09 [0], 116 lệnh | 0,02 / 0,1 [0], 296 lệnh | 0,03 / 0,09 [0], 409 lệnh | 0,03 / 0,11 [0], 1211 lệnh |
| Một phần tư | 0,01 / 0,04 [0], 114 lệnh | 0,01 / 0,05 [0], 295 lệnh | 0,01 / 0,05 [0], 400 lệnh | 0,01 / 0,04 [0], 1201 lệnh |
| Một phần tám | 0,01 / 0,02 [0], 117 lệnh | 0,01 / 0,03 [0], 295 lệnh | 0,01 / 0,03 [0,1], 404 lệnh | 0,01 / 0,03 [0,6], 1209 lệnh |
| Tối thiểu | 0,01 / 0,02 [2,4], 116 lệnh | 0 / 0,02 [2,2], 295 lệnh | 0 / 0,02 [2,9], 406 lệnh | 0 / 0,02 [2,5], 1215 lệnh |

## Phần người chơi thu lại (%)
Ba ghế máy cùng một mức; mỗi bộ bài chơi ở cả năm mức. "Đơn giản": đánh theo cách đơn giản có sẵn. "Giỏi": nghĩ như máy mức đầy đủ (không bị hạ theo máy). ± là khoảng tin cậy 95%. "Chênh" là so với mức đầy đủ trên cùng bộ bài; đánh dấu * khi khoảng tin cậy không chứa 0.

| Trò, người chơi (số ván) | Đầy đủ (đang dùng) | Một nửa | Một phần tư | Một phần tám | Tối thiểu |
|---|---|---|---|---|---|
| Tiến Lên, đơn giản (1.627) | 84,3 ±7,7 | 86,9 ±7,8; chênh +2,6 ±8 | 89,9 ±7,9; chênh +5,6 ±8,2 | 95,1 ±8; chênh +10,7 ±8,6 * | 94,8 ±8; chênh +10,5 ±8,9 * |
| Tiến Lên, giỏi (952) | 92,2 ±10,4 | 98,6 ±10,6; chênh +6,4 ±10,3 | 103,4 ±10,8; chênh +11,2 ±11,1 * | 109,4 ±10,9; chênh +17,2 ±11 * | 122,1 ±11,3; chênh +29,9 ±11,9 * |
| Đếm Lá, đơn giản (1.753) | 92,9 ±2,1 | 93,7 ±2,1; chênh +0,8 ±1,7 | 95,5 ±2,2; chênh +2,6 ±1,8 * | 94,5 ±2,2; chênh +1,7 ±1,9 | 95,9 ±2,2; chênh +3,1 ±1,9 * |
| Đếm Lá, giỏi (1.075) | 99,4 ±2,8 | 99,7 ±2,8; chênh +0,3 ±2,1 | 99 ±2,8; chênh -0,4 ±2,2 | 100,2 ±2,9; chênh +0,8 ±2,5 | 101,9 ±2,9; chênh +2,5 ±2,6 |
| Sâm Lốc, đơn giản (2.483) | 83,4 ±2,7 | 84,2 ±2,7; chênh +0,8 ±2,2 | 85,9 ±2,8; chênh +2,4 ±2,5 | 87 ±2,8; chênh +3,5 ±2,5 * | 87,7 ±2,8; chênh +4,3 ±2,5 * |
| Sâm Lốc, giỏi (1.463) | 81,6 ±3,9 | 86,3 ±4,1; chênh +4,7 ±3,2 * | 89,2 ±4,1; chênh +7,6 ±3,4 * | 90,6 ±4,1; chênh +9 ±3,5 * | 93 ±4,2; chênh +11,4 ±3,7 * |

## Doanh thu
Chip nhà cái giữ đổi = −(chênh phần thu lại) × tổng cược. Trên mỗi 1.000.000 chip cược ở một trò, mỗi 1 điểm chênh là 10.000 chip. Trang quản trị tính theo tổng cược thật trong sổ hoặc số bạn nhập.

## Chỗ số liệu còn yếu
- Tiến Lên: khoảng tin cậy rộng (±8 đến ±11 điểm, hơn 950 đến 1.600 ván). Muốn ±3 cần khoảng 10 lần số ván.
- "Chưa đánh dấu *" nghĩa là chưa chứng minh được có chênh, không phải không chênh. Nhiều ô được so cùng lúc nên vài ô sát ngưỡng có thể là ngẫu nhiên.
- Hai kiểu người chơi đều là máy. Người thật có thể giỏi hơn "giỏi" và khai thác máy yếu mạnh hơn.
- Phỏm (cấp 4, 5 nghĩ ở luồng phụ) đo riêng ở mục dưới, chưa có mô phỏng hàng chờ. Liêng trả lời theo ngưỡng, không chơi thử nên không đo. Lúc báo Sâm, máy vẫn nghĩ đủ ở mọi mức.
- Mức "tự hạ" chốt lúc chia ván: ván chia lúc vắng giữ mức cao tới hết ván.
- Chưa đo trên máy chủ sẽ chạy thật.

## Phỏm cấp 3, 4, 5 (27/12)
Ba ghế máy cùng cấp, người chơi đánh như cấp 3, 933 bộ bài, mỗi bộ chơi ở cả ba cấp. Giờ CPU một luồng, ms: trung bình / 95%.

| Cấp | Nước | Lượt | Người chơi thu | Chênh cấp 3 |
|---|---|---|---|---|
| 3 (đang chạy) | 0,1 / 0,2 | 0,5 / 0,9 | 96,1% ±10,6 | |
| 4 | 16,4 / 52 | 84 / 191 | 99,0% ±10,7 | +2,9 ±10,4 |
| 5 | 65 / 206 | 335 / 757 | 90,4% ±10,4 | -5,7 ±12,1 |

Vẫn chưa chứng minh được cấp 4 hay 5 mạnh hơn cấp 3, mà cấp 5 tốn khoảng 600 lần CPU. Nên giữ cấp 3. Muốn chênh còn ±4 cần khoảng 9 lần số ván (chừng 4 đến 5 giờ CPU).

## Đo lại
```
node tai/do-may-nghi.js cpu 600
node tai/do-may-nghi.js tai 20                # chạy khi máy rảnh
node tai/do-may-nghi.js thu /tmp/tl.json 60 0/1 don tienlen   # don|gioi; tienlen|demla|samloc
node tai/do-may-nghi.js gop /tmp/*.json
node tai/do-may-nghi.js phom 900 0/2 /tmp/pm0.json   # Phỏm; tiến trình thứ hai dùng 1/2
node tai/do-may-nghi.js phomgop /tmp/pm*.json
```
