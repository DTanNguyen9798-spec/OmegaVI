# So khung: OmegaVI và ảnh tham khảo (30/12)

Chỉ phân tích, chưa sửa mã. Khung của họ theo từng thư mục ảnh: `so-sanh-khung-ho.md`. Bản này thay phần ưu tiên của `phan-tich-tham-khao.md` (bản 29/12 chỉ xem mẫu).

Không đề xuất: chép hình/tên/logo/người thật của họ, hũ nhảy số giả, "suýt trúng", lớp chặn ép nạp, danh sách người cược giả.

## Cách xem và giới hạn
- Phía họ: đủ 702/702 ảnh (đếm ở cuối), qua bảng ghép thu nhỏ; ảnh tĩnh, không tiếng.
- Phía mình: `node` chạy `dev.js` cổng 8250, dữ liệu tạm; sảnh + 46 trò ở 1366x768 và 844x390. Thêm Casino Live bằng `server.js` (LIVE). Cặp ảnh so nhau: `scratchpad/sosanh/cap/` (bản tạm của phiên, không nằm trong repo).
- Đa số trò mình **mới thấy màn chờ đặt cược**. Có thêm ảnh đang chơi/kết quả: Tài Xỉu, Xóc Đĩa, Bầu Cua, Roulette, Baccarat, Rồng Hổ (DEV, máy tính), Tài Xỉu (điện thoại), Phố Đèn Lồng, Thần Tài, Poker Năm Lá, Poker Đổi Bài, Xì Dách, Mậu Binh, Bài Cào, Tiến Lên, Phỏm, Liêng, Texas.
- Chưa xem: ván đang chơi của Sâm Lốc, Đếm Lá, mọi trò bắn cá, máy bay, và các trò còn lại; màn thắng lớn (`dev/thangvan.js`); luật, cửa hàng, nạp/rút, sự kiện của mình; điện thoại thật.

## Việc đang có agent làm (không xếp lại)
Hiệu ứng khu cược và chip · bàn Rồng Hổ · màn chọn phòng theo mức cược · biệt danh và phòng máy · bắn máy bay/tăng · bắn cá nét.
Gửi kèm cho agent phòng máy: ở DEV khung "Bàn chung … người đang ngồi" (`dev/banchung.css`) đè lên tên trò và số Chip (844x390: Đua Thú, Lô Tô, Bầu Cua).

## Khác biệt lớn chung
1. Họ: mỗi trò phủ kín màn. Mình: trên máy tính, Poker Năm Lá, Poker Đổi Bài, Texas, Thần Tài, Kho Ngọc, Vòng Quay, Cào Thẻ, Leo Tháp, Bài Cào, Vườn Trái là hộp hẹp, sảnh lộ hai bên.
2. Họ: một màn không cuộn. Mình: Sicbo tràn và thanh "Gấp đôi/đồng hồ/Đặt lại" đè ô cược (cả hai cỡ); Bầu Cua 844x390 mất đầu và đáy.
3. Bàn chung ở DEV (`dev/banchung.*`) phẳng: không người chia, không tổng tiền mỗi cửa, cầu rất nhỏ hoặc không có. Trong khi **Casino Live ở LIVE (`g/live.js`) đã gần đúng khung của họ** (người chia, hai lưới cầu, đồng hồ vòng, hàng chip, ghế). DEV lại hiện "Chưa nối nhà cung cấp" ở mục đó. Nên lấy khung này làm mẫu.
4. Chuỗi pha: họ có băng chữ to mỗi pha và làm tối cửa thua. Mình có làm sáng ô trúng (Baccarat, Roulette) nhưng báo pha bằng dòng chữ nhỏ.
5. Đã có và ổn: chip chọn mức, chip bay, mã cam kết ván có COPY (DEV), rơi bù và dải nhân, làm tối ô không trúng ở slot, "Xem thử".

## Mười việc đáng làm, theo thứ tự
Công: S = một hai tệp CSS/JS; M = vài tệp + test; L = nhiều tệp, có thể cần hình mới. Nhóm tệp ở mục sau.

| # | Việc | Tệp | Công | Nhóm |
|---|---|---|---|---|
| 1 | Sửa đè/cắt: Sicbo vừa một màn, thanh nút không đè; Bầu Cua 844x390; biển nổ hũ và nút trên không che tên trò/Chip | `g/sicbo.css`, `g/baucua.css`, `g/nohu.css`, `g/ngang.css` | S–M | A |
| 2 | Bỏ hộp hẹp trên máy tính: ~10 trò phủ kín, bàn/cuộn to, điều khiển xuống đáy | `style.css`, `g/ngang.css`, CSS từng trò | M | A |
| 3 | Bốn bàn xúc xắc DEV (Tài Xỉu, Sicbo, Xóc Đĩa, Bầu Cua) theo khung Casino Live: người chia/bát trên giữa, đường cầu đọc được, tổng tiền + số người mỗi cửa (số thật của phòng), chip nằm trong ô | `dev/banchung.js/.css`, `g/taixiu.*`, `g/sicbo.*`, `g/xocdia.*`, `g/baucua.*` | L | B |
| 4 | Nhịp ván: băng "Mời đặt / Khóa cược / Kết quả", thanh đếm đổi đỏ, cửa thua tối, +chip ở ghế | `dev/banchung*.js/.css`, `g/live.js/.css` | M | B (làm sau 3, cùng agent) |
| 5 | Slot theo khung: cảnh kín màn, nút quay tròn góc phải dưới (giữ để tự quay), mức -/+ và ô tiền thắng ở đáy, linh vật cử động cả người, trang luật có tranh | `g/slot.*`, `g/quay.*`, `g/thantai.*`, `g/khongoc.*`, `g/vuontrai.*`, phần Rương trong `mini.js` | L | C |
| 6 | Bàn poker/bài theo khung bầu dục: ghế quanh bàn, thanh giờ dưới ghế đến lượt, tên bộ dưới bài, mờ người bỏ, chọn trước lượt | `dev/phong-texas-web.js`, `g/poker.*`, `g/pokerdoi.*`, `g/lieng.*`, `g/phom.*`, `dev/phong.css` | M–L | D |
| 7 | Sảnh: hàng trò đầu lên cao (gọn 4 nút + băng), thẻ loại trò trên đầu, ô vào so le, hạt lịch sử trên ô bàn chung | `app.js`, `style.css`, `g/sanh.css`, `g/sanhsong.js` | M | E |
| 8 | Casino Live: tổng tiền mỗi cửa, ghế có tên, sáng/tối khi mở, cầu đọc được ở 844x390 | `g/live.js`, `g/live.css` | M | F (đụng việc 4, giao chung) |
| 9 | Diều/Thuyền: dải hệ số cũ có màu, đếm trước ván, người cùng chơi (chỉ người thật hoặc ghi rõ là máy) | `g/bay.*`, `mini.js` (Thuyền) | M | G |
| 10 | Ngăn kéo một kiểu cho mọi trò (rời, lịch sử, luật, âm thanh) + hướng dẫn soi đèn lần đầu | tệp mới trong `g/`, `g/xemthu.*`, `index.html` | M | H |

## Chia agent để khỏi đụng
- **A (khung hộp)**: `style.css`, `g/ngang.css` là tệp nóng, mọi trò dùng. Một agent giữ, làm và gộp **trước**.
- **B (bàn chung)**: `dev/banchung*.js/.css` chứa chung Tài Xỉu, Bầu Cua, Xóc Đĩa, Sicbo, Roulette, Baccarat, **Rồng Hổ**, Đua Thú, Lô Tô → phối hợp với agent Rồng Hổ và agent phòng máy, không chạy song song trên tệp này.
- Tệp đang thật sự vẽ từng trò (tệp nạp sau ghi đè tệp trước): `games.js`: Xì Dách, Cao Thấp. `mini.js`: Rương, Thuyền. `g/ban.js/.css`: Roulette, Baccarat, Rồng Hổ (đang có agent). `g/so.js`: Keno. `g/sicbo.js`: Sicbo, Hai Nhịp. `g/poker.js`: Poker Năm Lá. `g/bay.js`: Diều, Đảo Kho Báu. `g/slot.js`: Phố Đèn Lồng, Trung Thu. `g/quay.js`: Cao Bồi, Mỏ Vàng, Rồng Biển, Xưởng Kẹo. `g/luoi.js`: sáu trò bắn cá (đang có agent). DEV còn lớp `dev/phong-*-web.js` cho Tiến Lên, Phỏm, Liêng, Texas và `g/choi.js` bọc các trò chơi trên máy chủ.
- Trong lúc viết có agent khác đang chạy bộ chọn phòng theo mức cược (`dev/phongcuoc-luat.js`, cây làm việc riêng): việc 2, 6 chờ gộp phần đó.
- Lúc viết, cây làm việc đang có sửa dở ở `g/luoi.*`, `tools/dong-goi-tinh.js`, ảnh cá (agent khác).

## Bảng từng trò
Ưu tiên: 1 cao, 3 thấp. "Của họ" tóm tắt; chi tiết ở `so-sanh-khung-ho.md`.

| Trò mình | Của họ (vùng) | Mình thiếu / xấu hơn | Tệp | Công | ƯT |
|---|---|---|---|---|---|
| Sảnh | kệ ngang, thẻ cao, thẻ loại trên, đáy nạp/trò nhỏ | hàng đầu thấp (máy tính từ giữa màn), thanh đáy che thẻ, thẻ đứng yên, không có hạt lịch sử | `app.js`, `style.css`, `g/sanh.css`, `g/sanhsong.js` | M | 2 |
| Tài Xỉu | TÀI \| đồng hồ \| XỈU, người + tổng, hạt, chat | đồng hồ nhỏ; không tổng cửa; khung tên bàn đè góc; lịch sử chỉ vài hạt | `g/taixiu.*`, `dev/banchung.*` | M | 1 |
| Sicbo | cả bàn một màn, mã băm, đồng hồ giữa | tràn màn, thanh đè ô; bát chiếm chỗ; không cầu | `g/sicbo.*`, `g/so.js` | M | 1 |
| Xóc Đĩa | bàn bầu dục, người chia, 8 ghế, chip đống, cầu | ván phẳng, bát bé, không người/ghế/cầu | `g/xocdia.*`, `dev/banchung.*` | L | 1 |
| Bầu Cua | 6 ô + chip rải, hũ/đồng hồ trên, ghế | không tổng ô, chip chỉ là số nhỏ; 844x390 bị cắt | `g/baucua.*` | M | 1 |
| Rồng Hổ | hai mảng tranh làm ô cược | **đang có agent** | `g/ban.*`, `g/longho.css` | — | — |
| Baccarat | người chia, cầu, điểm to, nhãn THẮNG | không người chia; lưới cầu rộng mà trống; nút trái to trên điện thoại | `g/ban.*` | M | 2 |
| Roulette | bánh xe phóng khi quay, ghế hiện +tiền | bánh xe bé, nửa trên rời rạc; không rải chip bằng kéo | `g/ban.*` | M | 2 |
| Casino Live (LIVE) | như trên | thiếu tổng cửa, ghế tên, sáng/tối | `g/live.*` | M | 2 |
| Tài Xỉu Hai Nhịp | (không tương ứng) khung Tài Xỉu | bát ổn; thiếu lịch sử, cảm giác bàn | `g/sicbo.*` | S | 3 |
| Phố Đèn Lồng | slot khung đầy, quay góc, linh vật | cuộn nhỏ, không linh vật (đường thắng, tối ô thua đã có) | `g/slot.*` | M | 2 |
| Đêm Trung Thu | rơi bù, linh vật, ô nổ | thiếu linh vật, ô thắng cố định | `g/slot.*` | M | 2 |
| Cao Bồi, Mỏ Vàng, Rồng Biển, Xưởng Kẹo | slot chủ đề kín | đạo cụ hai bên đứng yên; điện thoại cuộn chỉ ~40% ngang | `g/quay.*` | M | 2 |
| Thần Tài | đền đỏ kín, số dòng hai bên | hộp hẹp, bảng thưởng chen dưới nút, điện thoại bị cắt | `g/thantai.*` | S | 1 |
| Kho Ngọc Cổ | slot kín màn | hộp hẹp, bảng thưởng bị cắt | `g/khongoc.*` | S | 2 |
| Vườn Trái | rơi bù kín màn | hộp nhỏ, nhiều khoảng trống | `g/vuontrai.*` | S | 2 |
| Rương Vịnh Biếc | Kim Cương 3x3 | ổn; thiếu hoạt cảnh mở rương | `mini.js` | S | 3 |
| Poker Năm Lá | bảng Mini Poker gọn | hộp hẹp, bảng thưởng bị cắt ở điện thoại | `g/poker.*` | S | 2 |
| Poker Đổi Bài | — | hộp hẹp, chữ luật dài | `g/pokerdoi.*` | S | 2 |
| Texas | bàn bầu dục 6 ghế, thanh giờ, chọn trước | hộp hẹp, bàn như thẻ, không thanh giờ (đã có mức tố nhanh) | `dev/phong-texas-web.js` | M | 2 |
| Tiến Lên | bàn lớn, bài mình to | ổn nhất nhóm; thiếu đồng hồ lượt ở ghế, nền bàn dẹt trên điện thoại | `g/tienlen.*` | S | 3 |
| Đếm Lá, Sâm Lốc | như Tiến Lên | chỉ xem màn vào bàn: nửa dưới là chữ luật dài | `g/demla.js`, `g/samloc.js` | S | 3 |
| Phỏm | bàn lớn, ghế quanh | bàn thấp, phần dưới trống lúc chờ; điện thoại chia đôi chật | `g/phom.*` | M | 2 |
| Liêng | bàn + phòng mức | bàn nhỏ, người chơi là hàng ngang | `g/lieng.*` | S–M | 3 |
| Mậu Binh, Bài Cào | bàn đối mặt người chia, nặn bài | hộp giữa màn, không người chia, không nặn | `g/maubinh.*`, `g/baicao.*` | S | 3 |
| Xì Dách | bàn có người chia | bàn đẹp nhưng trống, chưa có người chia | `games.js`, `g/xidach.css` | S | 3 |
| Cao Thấp | Trên Dưới: in tiền nhận ở hai mũi tên, gom A | hai nút không ghi số nhận trước ván | `games.js`, `g/caothap.css` | S | 3 |
| Keno | lồng cầu, cửa gộp, vé, ghế | thiếu cửa gộp; bảng ổn | `g/so.*` | M | 3 |
| Lô Tô | (không có) | hẹp, khung tên bàn đè Chip (điện thoại) | `g/loto.*` | S | 2 |
| Đua Thú | (không có) | thú và đường đua bé; khung đè tiêu đề | `g/duathu.*` | S–M | 2 |
| Vòng Quay | Sun Rồng: bánh lớn giữa, đồng hồ | hộp hẹp; bánh đẹp nên chỉ cần khung rộng | `g/vongquay.*` | S | 2 |
| Diều Gặp Gió | dải hệ số, cược hai bảng, người rút | không lịch sử hệ số, không người khác, khung bay nhỏ | `g/bay.*` | M | 2 |
| Thuyền Vượt Sóng | Sun Phụng: chuyển động lớn | cảnh tĩnh, thuyền bé | `mini.js` | M | 3 |
| Đảo Kho Báu | Mìn: thang hệ số, hướng dẫn soi đèn | chỉ hiện hệ số ô đầu | `g/bay.*` | S | 3 |
| Thả Bi | Plinko: cảnh, linh vật, hệ số | nền trơn, không cảnh | `g/thabi.*` | M | 3 |
| Leo Tháp, Cào Thẻ | (không có) | hộp hẹp | `g/leothap.*`, `g/caothe.*` | S | 3 |
| Sáu trò bắn cá | sảnh 3 vùng, cột kỹ năng | **đang có agent** (nét, chọn phòng) | `g/luoi.*` | — | — |

## Trò họ có, mình chưa (không xếp vào 10 việc)
Cờ Úp, Chắn, Catte, Xì Tố, Blackjack quốc tế, All-in or Fold, Sun Lân (vòng ô), Xèng, Bát Môn, Long Tử, Hắc Hồng, bóng ảo Volta, slot cụm 5x5 mở rộng; và **nút trò nhỏ nổi** chơi đè lên sảnh/trò khác. "Cò quay Nga" không nên làm.

## Số ảnh đã xem
- C168: 45/45.
- Gem Win 332/332: 00:55, 01:3, 02:9, 03:4, 04:4, 05:4, 06:8, 07:20, 08:1, 09:2, 10:3, 11:1, 12:1, 13:1, 14:2, 15:5, 16:1, 17:3, 18:13, 19:5, 20:14, 21:12, 22:6, 23:6, 24:11, 25:6, 26:8, 27:8, 28:12, 29:7, 30:6, 31:13, 32:10, 33:25, 34:5, 35:5, 36:2, 98:4, 99:25.
- Yo88 325/325: tải 10, sảnh 82, aviator 11, baccarat_live 6, baccarat_thuong 7, ban_ca 5, bat_mon 7, bau_cua_bonus 5, bau_cua_mini 2, catte 2, co_quay_nga 3, dao_vang 4, hac_hong 6, keno 6, kim_cuong 2, lieng 2, long_tu 5, mau_binh 3, mini_poker 3, minigame_khac 1, phom 1, plinko 6, poker 10, poker_patio 21, rong_ho 12, sam 2, sicbo 9, ngu_long 11, khung_long 17, meo_tai_loc 16, tai_xiu 5, taixiu_md5 3, taixiu_xocdia_live 7, tien_len 2, tren_duoi 2, volta 5, xi_dach 5, xi_to 2, xoc_dia_bigwin 5, xoc_dia_live 5, xoc_dia_thuong 9.
- Tổng 702/702. Chưa xem: không còn ảnh nào.
