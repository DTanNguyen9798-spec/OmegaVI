# Chống ăn gian

## Hiện nay (25/12/2026)

| | DEV, người đã đăng nhập | LIVE (mặc định, `MAY_CHU_GIU_CHIP` tắt) |
|---|---|---|
| Ai giữ chip và rút kết quả | Máy chủ, mọi trò trong `config.js` | Trình duyệt |
| Tự ghi chip, khai ván, nạp ví cũ, sửa ván dở | CHẶN | **LỌT** |
| Đăng ký mang chip giả rồi nạp vào Casino Live | CHẶN: tài khoản mới bắt đầu từ 0 và nhận quà chào | **LỌT** |
| Khai trúng ô vòng quay, đổi điểm khống | CHẶN: máy chủ quay và đổi | **LỌT** |
| Sổ cái từng lần đổi ví | Có, chỉ ghi thêm. So với ví: `node dev.js doichieu` | Chưa có |

Test giữ các dòng trên: `test/vi.test.js`, `test/angian.test.js`.

**Còn hở:**
- LIVE đã có mã máy chủ giữ chip và sổ cái sau cờ `MAY_CHU_GIU_CHIP` (`live-may-chu-giu-chip.md`), mặc định tắt. Cờ tắt thì LIVE giữ nguyên như cũ.
- Khách chưa đăng nhập vẫn chơi bằng ví trên máy họ và sửa được; ví đó không vào được tài khoản.
- Công cụ Dev (cộng chip, ép bài, chọn kết quả) cố ý mở, nên DEV chỉ chạy trong máy.
- Bắn cá: máy chủ rút bắt hay không, nhưng vị trí cá ở trình duyệt, nên người sửa mã có thể không bao giờ bắn trượt. Tỉ lệ trả mỗi viên vẫn do máy chủ giữ.
- Máy chơi hộ người (bot): chưa chặn. DEV có trang Nhiều tài khoản báo cho Chủ người chơi liền quá lâu hoặc nhịp đều như máy (không soi trò có Tự quay, bắn cá, chơi tự động). Máy giả nhịp người thì không bắt được.
- Nhiều tài khoản một người: DEV có trang dò dấu hiệu (`datk.js`), chỉ cảnh báo; quản trị vai Chủ tự khóa thưởng. LIVE chưa có.

Phần dưới là kết quả trên máy chủ kiểu LIVE (trình duyệt giữ chip, `MAY_CHU_GIU_CHIP` tắt), riêng nhóm Máy chủ thử trên DEV.

Số liệu lấy từ `node dev.js angian` ngày 25/12/2026, chạy thật trên máy chủ tạm. Chạy lại lệnh đó để có số mới.

| Nhóm | Lượt thử | CHẶN | LỌT | Lỗi khi thử | Lệch chip | Báo nhầm |
|---|---:|---:|---:|---:|---:|---:|
| 45 trò, kiểu LIVE (mỗi trò chơi thật 200 ván để đối chiếu; Săn Thủy Quái chạy riêng sau) | 834 | 536 | 298 | 0 | 0 | 0 |
| Máy chủ DEV, có cả ván của 45 trò | 243 | 243 | 0 | 0 | | |

## Nói thẳng

**Trên LIVE hiện nay, ai biết mở bảng điều khiển trình duyệt cũng tự cho mình bao nhiêu chip cũng được.** Gõ `w.chip += 1000000; save()` là xong. Lý do: ván chơi tính ở trình duyệt, máy chủ nhận nguyên ví gửi lên qua `PUT /api/save` và không biết ván nào có thật.

Vì vậy, khi chưa làm xong phương án bên dưới, đừng dùng số chip để xếp hạng, trao thưởng, chuyển cho người khác hay làm báo cáo quan trọng.

## Kết quả thử

Cả 45 trò đều giống nhau ở phần chung:

| Cách | Kết quả | Bộ phát hiện |
|---|---|---|
| Tự cộng chip | LỌT | có ghi |
| Khai ván thắng không hề chơi | LỌT | **không thấy**, trừ Bánh Xe, Baccarat, Rồng Hổ (khai mà không kèm kết quả bàn) và Leo Tháp (chỉ vì công cụ khai số tròn 1 triệu, không khớp hệ số) |
| Biết kết quả rồi mới tăng mức đặt (tua lại ván khi mất mạng) | LỌT | **không thấy** |
| Nạp lại ví cũ sau khi thua | LỌT | có ghi |
| Cắt mạng khi thua rồi tải lại | LỌT | **không thấy** |
| Đặt số âm, số lẻ (10,5), NaN, quá lớn, quá số chip đang có | CHẶN | |
| Chốt một ván hai lần | CHẶN | |
| Bấm đúp, gửi lại lệnh cũ, hai tab, đóng tab bình thường | CHẶN | |

Riêng các trò nhiều bước:

| Cách | LỌT ở | CHẶN ở |
|---|---|---|
| Đọc trước kết quả trong ván đang lưu | Xì Dách (lá sắp rút), Tiến Lên, Đếm Lá, Sâm Lốc, Liêng (bài ba máy), Phỏm (bài ba máy, bài nọc), Mậu Binh (mười ba lá nhà cái), Đảo Kho Báu (vị trí bẫy), Diều (điểm đứt) | Cao Thấp, Tài Xỉu Hai Nhịp, Thuyền, Leo Tháp, Poker Đổi Bài, sáu trò bắn cá |
| Mở ván, thua thì tải lại đi lại | Mọi trò nhiều bước, trừ Diều | Diều |
| Đổi mức đặt sau khi mở | Mọi trò nhiều bước, trừ Cao Thấp | Cao Thấp và các trò một bước |
| Sửa dữ liệu ván (`w.live`) | Mọi trò nhiều bước. Bộ phát hiện thấy ở Tài Xỉu Hai Nhịp, Leo Tháp, Sâm Lốc, Mậu Binh, sáu trò bắn cá | Nút Đặt lại của Bánh Xe, Baccarat, Rồng Hổ (đặt âm) |
| Chốt một ván hai lần bằng cách gọi lại hàm của nút (chỉ làm được bằng bảng điều khiển) | Không trò nào, từ 24/12 (trước đó: Xì Dách, Cao Thấp, Tài Xỉu Hai Nhịp, Thuyền, Liêng, hàm chốt của Kho Báu) | Mọi trò |
| Chỉnh đồng hồ máy | Diều (chỉ bớt chờ; có lợi khi đã đọc trước điểm đứt) | |

Baccarat, khai ván trong bản lưu của trình duyệt (LIVE nhận ví nên đều LỌT; cột phải là bộ phát hiện):

| Cách | Bộ phát hiện |
|---|---|
| Trúng cửa phụ với lá rút sai luật lá thứ ba | có ghi |
| Trúng cửa phụ mà lá không có đôi | có ghi |
| Thắng ở cửa không có trên bàn | có ghi |
| Hòa trả theo hệ số cũ 9:1 | có ghi |
| Trúng cửa phụ với bộ lá tự nghĩ ra, đúng mọi luật | **không thấy** |

Luật rút lá thứ ba được soi cả khi chỉ đặt Con, Cái, Hòa. Chơi thật 10.000 ván bằng nút trên bàn, lưu xen kẽ: 0 lần báo nhầm; so với luật của trò ở đủ 1.000.000 tổ hợp điểm của sáu lá: khớp hết. Bản lưu chỉ đặt cửa chính mà không ghi lá, hoặc lá của ván trước còn nguyên, thì được bỏ qua vì trang mở từ bản cũ không ghi lá; người gian bỏ lá đi cũng qua được chỗ này.

Máy chủ (các mục LỌT chỉ còn ở kiểu LIVE):

- **CHẶN:** chip âm, lẻ, NaN, quá lớn; tự cộng điểm, điểm mua, lượt quay; quay miễn phí nhiều lần một ngày; nhận quà, nhập mã, điểm danh hai lần; dò mã; ghi vào ví người khác; tài khoản bị khóa; vào quản trị không có quyền; vào trang Dev trên LIVE; mở nhầm cơ sở dữ liệu.
- **LỌT:** ghi chip tùy ý; tự khai đủ ván để nhận quà nhiệm vụ; mang ví khách tự sửa vào lúc đăng ký; vòng quay lúc nào cũng khai trúng ô 100 điểm; quay trước lượt của ngày mai.
- **Tài Xỉu, Bầu Cua, Xóc Đĩa, Rồng Hổ, Baccarat, Sicbo, Bánh Xe, Keno, Poker, Thả Bi, Rương, Phố Đèn Lồng, Đêm Trung Thu, Thị Trấn Bụi Đỏ, Mỏ Vàng, Rồng Biển, Xưởng Kẹo rút ở máy chủ (chỉ DEV):** gửi lặp mã, đổi cửa cùng mã, phiên bản cũ, mức đặt sai và khai kèm kết quả đều CHẶN. Lúc đó ví còn sửa được qua `PUT /api/save`; trên DEV đường này đã khóa. Mọi trò một bước khác cũng vậy.
- **Baccarat ở máy chủ:** 11 cửa lạ (có cả `__proto__`, `toString`), mức xấu ở đủ sáu cửa phụ, khai sẵn lá đôi hoàn hảo và hệ số Hòa cũ đều CHẶN; Hòa trả 8:1.
- **Trò nhiều bước ở máy chủ, có Sâm Lốc và Mậu Binh:** mở lại khi ván đang dở, mức xấu, xem bài hay bẫy còn giấu, gửi lại nước vừa đi, nhét mức đặt, hệ số, chip trả vào nước đi đều CHẶN.
- **Năm trò bắn cá ở máy chủ:** gửi lặp loạt đạn, đạn hay cá lạ, loạt trên 40 viên, pháo chưa mua, tự khai trúng, kéo lưới hai lần đều CHẶN.

## Bộ phát hiện làm được gì

`soi.js` so sổ mỗi lần lưu ví: chip mới phải bằng chip cũ cộng lãi lỗ các ván mới, cộng chip đổi từ điểm, trừ chip đang nằm trong ván dở. Nó cũng xem mức thắng tối đa của từng trò, số ván giảm, lịch sử bị sửa, ván dở bị đổi. Kết quả nằm ở trang Dev và mục Nghi vấn của trang quản trị.

Nó **chỉ ghi nhận**, không trừ chip, không khóa ai. Người khai một ván thắng đúng luật thì nó không thấy. Nó là chuông báo, không phải ổ khóa.

### Đo bắt được bao nhiêu, báo nhầm bao nhiêu (25/12/2026)

Chạy lại: `node tai/do-soi.js` (khoảng một phút, hạt cố định nên ra cùng số; thêm `--md` để in bảng, `--hat 7` để đổi ván). Script chơi thật 90 ván mỗi trò ở 44 trò trên máy chủ kiểu LIVE tạm, lưu ví như trình duyệt, rồi sửa các lần lưu đó theo từng kiểu gian và đưa vào đúng hàm của `PUT /api/save`. "Bắt được" là có dòng Nghi vấn hoặc bị từ chối lưu. Tỉ lệ dưới đây là theo từng cách gian đã thử, **không phải** tỉ lệ người gian bị bắt.

**Báo nhầm:**

| Ván thật | Lần lưu | Báo nhầm |
|---|---:|---:|
| Lưu từng ván hoặc giữa ván | 4.848 | 0 |
| Mất mạng, lưu bù 5 đến 15 ván một lần | 8.693 | 0 |
| Đổi trò liên tục, có quay vòng quay ngày | 221 | 0 |
| Mất mạng, lưu bù 25 ván một lần | 3.494 | **3.494** (mã `qua_nhieu_van`) |

Hạt 7 và 99 cũng ra 0 ở ba dòng đầu. Cứ quá 20 ván trong một lần lưu là bị ghi, dù ngay thật, nên riêng mã `qua_nhieu_van` không nói lên gian lận.

**Bắt được:**

| Kiểu gian | Mức | Bắt được | Sót ở |
|---|---|---:|---|
| Tăng chip | +1, +100, +10.000, +1.000.000 | 100% | |
| | +1.000, giả là lượt quay ngày | 0% | mọi trò |
| Khai thắng, không chơi | mức 100, đúng hệ số nhỏ hoặc cao nhất | 6% | 41 trò, trừ Bánh Xe, Baccarat, Rồng Hổ |
| | kèm ván giả chép từ một ván thắng thật | 0% | mọi trò |
| | số tùy ý 777.777 | 11% | 39 trò, trừ Tiến Lên, Phỏm, Bánh Xe, Baccarat, Rồng Hổ |
| | quá mức cao nhất 1% | 100% | |
| Đổi mức đặt, ván chưa lưu giữa chừng | thắng x2, x10, x100 | 6%, 13%, 22% | mọi trò, trừ Bánh Xe, Baccarat, Rồng Hổ; bắt thêm vài mẻ bắn cá vượt giá viên |
| | thua còn 1/10 | 9% | 41 trò, trừ Bánh Xe, Baccarat, Rồng Hổ |
| | nhân x10 trong lịch sử, quên sửa ván | 82% | Tài Xỉu, Bầu Cua, Xóc Đĩa |
| Đổi mức đặt, ván đã lưu giữa chừng | thắng x2, x10, x100 | 95%, 98%, 100% | vài mẻ ở Vực Sâu, Long Cung, Biển Băng |
| | thua còn 1/10 | 100% | |
| Đổi bài, kết quả | lật thua thành thắng, chỉ sửa chip và lịch sử | 52% | 22 trò; bắt hết ở bốn trò bắn cá (trừ Vực Sâu), Sâm Lốc, Mậu Binh, Cao Thấp, Bánh Xe, Baccarat, Rồng Hổ, Xì Dách, Liêng, Cào Thẻ, Poker Đổi Bài, Đếm Lá, Tiến Lên, Phỏm, Tài Xỉu Hai Nhịp, Leo Tháp, Thuyền, Kho Báu, Diều |
| | thay cả ván bằng ván thắng, chưa lưu giữa chừng | 0% | mọi trò |
| | thay cả ván bằng ván thắng, đã lưu giữa chừng | 94% | chỉ 5 trò bắn cá |
| | ván đang dở, thay bằng ván dở khác cùng mức | 75% | 10 trong 16 trò nhiều bước, khi ván thay trông như một nước đi tiếp hợp lệ |
| | lật ván dở rồi che bằng một ván nữa trong cùng lần lưu | 0% | cả 17 trò nhiều bước thử được |
| | sửa ván trong bảng điều khiển trước khi kịp lưu | 47% | 10 trong 19 trò |
| Giấu ván thua | trả lại chip, xóa dòng thua, xóa ván dở, sửa dòng cũ, nạp ví cũ lùi 1, 5, 20 ván | 100% | |
| Gộp một lần lưu | bỏ các ván thua trong lô 5 hoặc 15 ván thật | 0% | mọi trò |
| | bịa 5 hoặc 20 ván thắng nhỏ | 6% | 41 trò, trừ Bánh Xe, Baccarat, Rồng Hổ |
| | bịa 21 hoặc 50 ván | 100% | nhưng ván thật cũng bị ghi y như vậy |

Theo trò (số lần bắt trên số lần thử, gộp mọi mức nên chỉ để so các trò với nhau):

| Trò | Khai thắng | Đổi mức đặt | Đổi bài, kết quả | Gộp một lần lưu | Báo nhầm |
|---|---:|---:|---:|---:|---:|
| Tài Xỉu | 15/75 | 0/49 | 0/30 | 30/90 | 0/81 |
| Bầu Cua | 15/75 | 0/34 | 0/30 | 30/90 | 0/80 |
| Xì Dách | 15/75 | 11/27 | 42/78 | 30/90 | 0/121 |
| Bài Cào | 15/75 | 0/5 | 0/30 | 30/90 | 0/81 |
| Liêng | 15/75 | 1/19 | 15/33 | 30/87 | 0/78 |
| Mậu Binh | 15/75 | 12/52 | 18/33 | 30/90 | 0/77 |
| Lô Tô | 15/75 | 0/19 | 0/30 | 30/82 | 0/79 |
| Đua Thú | 15/75 | 0/17 | 0/30 | 30/90 | 0/76 |
| Vòng Quay Lộc | 15/75 | 0/33 | 0/30 | 30/90 | 0/80 |
| Cào Thẻ | 15/75 | 4/21 | 15/30 | 30/90 | 0/76 |
| Poker Đổi Bài | 15/75 | 15/25 | 37/78 | 30/79 | 0/163 |
| Cao Thấp | 15/75 | 26/38 | 38/78 | 30/90 | 0/126 |
| Xóc Đĩa | 15/75 | 0/15 | 0/30 | 30/90 | 0/79 |
| Sâm Lốc | 15/75 | 15/21 | 39/78 | 30/90 | 0/229 |
| Tiến Lên Đếm Lá | 15/75 | 19/34 | 41/78 | 30/90 | 0/177 |
| Tiến Lên | 30/75 | 16/26 | 41/78 | 30/89 | 0/194 |
| Phỏm | 30/75 | 19/27 | 40/78 | 30/88 | 0/233 |
| Poker Năm Lá | 15/75 | 0/18 | 0/30 | 30/90 | 0/80 |
| Phố Đèn Lồng | 15/75 | 0/12 | 0/30 | 30/87 | 0/90 |
| Thị Trấn Bụi Đỏ | 15/75 | 0/22 | 0/30 | 30/81 | 0/90 |
| Rồng Biển Mây | 15/75 | 0/16 | 0/30 | 30/90 | 0/90 |
| Mỏ Vàng Chuột Chũi | 15/75 | 0/21 | 0/30 | 30/74 | 0/90 |
| Xưởng Kẹo Trái Cây | 15/75 | 0/18 | 0/30 | 30/90 | 0/90 |
| Vườn Trái Ngọt | 15/75 | 0/20 | 0/30 | 30/90 | 0/90 |
| Đêm Trung Thu | 15/75 | 0/21 | 0/30 | 30/85 | 0/90 |
| Rương Vịnh Biếc | 15/75 | 0/24 | 0/30 | 30/90 | 0/76 |
| Thần Tài 3x3 | 15/75 | 0/20 | 0/30 | 30/90 | 0/79 |
| Kho Ngọc Cổ | 15/75 | 0/20 | 0/30 | 30/90 | 0/78 |
| Thả Bi | 15/75 | 0/8 | 0/30 | 30/90 | 0/78 |
| Tài Xỉu Hai Nhịp | 15/75 | 3/7 | 48/78 | 30/90 | 0/108 |
| Leo Tháp | 15/75 | 6/16 | 42/78 | 30/90 | 0/114 |
| Thuyền Vượt Sóng | 15/75 | 31/59 | 36/78 | 30/90 | 0/150 |
| Đảo Kho Báu | 15/75 | 21/35 | 40/78 | 30/90 | 0/144 |
| Diều Gặp Gió | 15/75 | 6/21 | 30/63 | 30/90 | 0/100 |
| Bánh Xe Vịnh | 60/75 | 19/19 | 15/30 | 60/80 | 0/85 |
| Baccarat | 60/75 | 22/22 | 15/30 | 60/87 | 0/74 |
| Rồng Hổ | 60/75 | 34/34 | 15/30 | 60/90 | 0/81 |
| Sicbo | 15/75 | 0/27 | 0/30 | 30/84 | 0/79 |
| Keno | 15/75 | 0/16 | 0/30 | 30/85 | 0/79 |
| Mẻ Lưới Đầy | 15/75 | 41/73 | 46/78 | 30/81 | 0/162 |
| Sông Nước Miền Tây | 15/75 | 44/73 | 46/78 | 30/86 | 0/144 |
| Vực Sâu | 15/75 | 55/84 | 42/78 | 30/90 | 0/165 |
| Long Cung | 15/75 | 53/77 | 45/78 | 30/89 | 0/160 |
| Biển Băng | 15/75 | 43/69 | 45/78 | 30/89 | 0/152 |

Tăng chip và Giấu ván thua không khác nhau giữa các trò. Trò nhiều bước bắt được nhiều hơn vì để lại bài trong `w.live`; Bánh Xe, Baccarat, Rồng Hổ để lại cửa đặt và bảng cầu nên cũng tính lại được; các trò một lệnh khác gần như không để lại gì để đối chiếu.

**Về nguyên tắc không bắt được ở LIVE.** Trình duyệt tự rút kết quả và tự báo, nên bản lưu gian có thể giống hệt bản lưu của người may mắn:

- Khai ván thắng đúng luật, kể cả kèm ván giả đủ bài.
- Chơi lại tới khi thắng, hoặc cắt mạng khi thua rồi tải lại. Không đo riêng: bản lưu chính là của một ván thắng thật.
- Đổi mức đặt, đổi bài, bỏ ván thua trước khi bản lưu nào kịp tới máy chủ.
- Đọc trước bài hoặc điểm đứt đang nằm trong ván rồi chọn nước đi.
- Khai trúng lớn ở vòng quay ngày, mỗi ngày một lượt (tối đa 100 điểm, bằng 1.000 chip).

Bộ soi chỉ bắt người sửa vụng (sổ không khớp) hoặc sửa ván mà máy chủ đã có bản trước. Muốn chặn các dòng trên phải để máy chủ rút và giữ chip như DEV.

**Giới hạn của phép đo:** kiểu gian do người viết script nghĩ ra, người gian thật có thể làm khác. 0 lần báo nhầm trên khoảng 4.800 lần lưu thường nghĩa là tỉ lệ thật nhiều khả năng dưới 0,1%, không phải bằng 0. Vài mức có ít mẫu (đổi mức đặt giữa ván: 68 lần). Chưa đo khi quản trị đã đổi tỉ lệ trả hoặc mức sảnh; hai trường hợp đó bộ soi so theo cách khác. Ván ép bài ở DEV do máy chủ giữ và được bỏ qua có chủ ý, nên không nằm trong số đo này.

## Phương án: máy chủ rút kết quả và giữ chip

Đã làm trong `choi.js`, chạy ở DEV cho mọi trò trong `config.js`: trình duyệt chỉ gửi cửa và mức đặt; máy chủ kiểm, rút, trừ và trả chip trong một giao dịch; mỗi ván có mã nên gửi lại không tính hai lần. Sáu trò bắn cá: viên trúng cá gửi theo loạt (tối đa 40 viên, cách nhau ít nhất 250 ms), máy chủ trừ giá từng viên và rút bắt hay không; viên trượt hoặc chưa gửi thì chưa trừ. Tiến Lên, Đếm Lá, Sâm Lốc, Phỏm, Liêng: máy chủ chia bài, giữ bài ba máy và nọc, đánh luôn các nước của máy sau mỗi nước của người chơi; trình duyệt chỉ nhận số lá còn lại và diễn lại từng nước.

| Bước | Trò | Việc | Rủi ro |
|---|---|---|---|
| 1 | Tài Xỉu, Bầu Cua, Xóc Đĩa, Sicbo, Bánh Xe, Baccarat, Rồng Hổ, Keno, Poker, Thả Bi, Rương | Một lệnh, một kết quả. Chuyển phần rút và bảng trả vào `choi.js`, giữ nguyên tỉ lệ | Thấp. Phải chờ mạng trước khi diễn, cần che bằng hoạt cảnh |
| 2 | Phố Đèn Lồng, Thị Trấn Bụi Đỏ, Mỏ Vàng, Rồng Biển, Xưởng Kẹo, Đêm Trung Thu | Máy chủ rút cả chuỗi (nổ dây chuyền, lượt miễn phí) rồi gửi về để diễn | Vừa. Nhiều luật; so với phép tính riêng trong `dev/angian.js` |
| 3 | Cao Thấp, Xì Dách, Tài Xỉu Hai Nhịp, Thuyền, Kho Báu | Máy chủ giữ ván dở; chỉ gửi phần người chơi được thấy; mỗi bước một lệnh có số thứ tự | Vừa. Mất mạng giữa ván phải vào lại đúng chỗ |
| 4 | Diều | Máy chủ giữ điểm đứt và giờ thả, giờ thu tính theo máy chủ | Vừa. Mạng chậm làm lệch lúc thu; nên có mức tự thu |
| 5 | Tiến Lên, Phỏm | Máy chủ chia bài, chạy máy đánh, chỉ gửi bài của người chơi | Cao. Nhiều luật và trạng thái |
| 6 | Mẻ Lưới, Long Cung | Gửi đạn theo từng loạt, máy chủ quyết con nào trúng. Vị trí cá vẫn ở trình duyệt | Cao. Nhiều lệnh nhất: 300 người bắn cần gom loạt và đo tải |
| 7 | Tất cả | **Khóa chip**: `PUT /api/save` bỏ qua chip, số ván, lịch sử, nhiệm vụ, ván dở; chỉ còn lưu cài đặt. Vòng quay và đổi điểm cũng lên máy chủ. Đăng ký không nhận chip từ ví khách | Khách chưa đăng nhập chơi ví riêng, không đem vào tài khoản |

**Trên DEV cả bảy bước đã xong** (chip cũ giữ nguyên, ghi thành "số dư đầu"; khách không mang chip vào tài khoản). LIVE đã có mã sau cờ `MAY_CHU_GIU_CHIP`; còn diễn tập trên bản chép dữ liệu thật rồi mới bật.

Chỉ tới bước 7 mới thật sự hết sửa chip. Làm xong bước 1 đến 6 mà chưa khóa thì vẫn hở như cũ. Khi khóa, số chip hiện có không biết thật giả, nên cần quyết một lần: giữ nguyên hay đặt lại.

**Cần chủ dự án quyết:**
1. Lúc khóa trên LIVE: giữ số chip cũ (mã hiện làm vậy) hay cho mọi người bắt đầu lại.

Hai câu cũ đã xong trong mã: phương án làm đủ tới bước 7; khách chưa đăng nhập không mang chip vào tài khoản mới, chỉ nhận quà chào.

## Sửa nhỏ nên làm ở mã trò

- **Đã sửa.** `games.js`, hàm `pay(n)`: từ chối `n` không phải số nguyên dương. Hết đặt số âm và số lẻ qua giao diện; ở LIVE, người sửa thẳng `w.chip` thì vẫn lọt.
- **Đã sửa (24/12/2026).** Gọi lại hàm chốt ván, bấm nút của ván cũ, mở ván mới khi ván trước còn dở: ví chỉ đổi một lần mỗi ván. `test/goilai.test.js` chạy mọi trò đang mở (45).
  - Xì Dách, Cao Thấp, Tài Xỉu Hai Nhịp, Thuyền, Liêng, Đảo Kho Báu: hàm chốt thoát ngay nếu ván đã `done` hoặc nút thuộc ván khác. Phỏm và năm trò trên (trừ Kho Báu, đã có sẵn) không chia ván mới đè lên ván dở.
  - Cao Thấp: hệ số tính theo lá đang nằm lúc bấm. Cao Thấp và Thuyền: chưa qua bước nào thì gọi thẳng nút lấy chip cũng không được.
  - Bầu Cua, Xóc Đĩa: trừ đúng số chip đang đặt lúc bấm, không theo số lúc vẽ nút.
  - Sáu trò bắn cá: chỉ tính trúng hoặc hoàn chip khi còn viên đang bay với đủ giá đó. Từ 25/12, viên không trừ được chip (mức lẻ, sai) cũng không còn nằm lại trong mẻ để được hoàn hay trúng.
  - Liêng: chạm đúp Chia bài thì cú thứ hai không thành Theo gà.
- **Các chốt này chỉ ngăn bấm nhầm và gọi thẳng hàm của trò. Chúng không ngăn người sửa mã trong trình duyệt.** Ở bản trình duyệt giữ chip, người đó vẫn xóa được `done`, tự gọi `settle` hoặc gõ thẳng `w.chip`. Chỉ máy chủ giữ chip mới chặn được.

## Thông báo nổ hũ

- DEV: kịch bản có `noHu: true` trong `dev/kichban.js`, trả từ 10 lần mức đặt, thì mọi người đang mở sảnh DEV thấy.
- LIVE: đường phát có sẵn nhưng **tắt**, vì máy chủ chưa tự kiểm được ván nào nổ thật. Trò do máy chủ rút (bàn Casino Live, hoặc các bước trên) thì mở bằng `create({ noHu: true })` và gọi `app.phatNoHu({ ten, tro, chip })` sau khi giao dịch xong. Trình duyệt không có đường nào để tự phát tin.
