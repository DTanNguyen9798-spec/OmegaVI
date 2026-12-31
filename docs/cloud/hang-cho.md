# Hàng chờ OmegaVI

Hạn: 03/01/2027 (`PLAN.md`). Luật chạy: `docs/cloud/LUAT.md`. Nhánh đang dùng (31/12): `claude/dazzling-euler-cddpgz`; `claude/omegavi-ban-local-kiayj2` là nhánh cũ, đã nằm trọn trong `main`.

Phiên tự động đọc cả bản này (trên `main`) lẫn bản trên nhánh làm việc; việc đã xong thì ghi ở bản trên nhánh, không làm lại.

## Hiện trạng 31/12 (đối chiếu mã và `git log origin/main..HEAD`)
Trên `claude/dazzling-euler-cddpgz`, CHƯA GỘP `main`, chỉ DEV:
- Điện thoại cùng wifi vào chơi thử: `node dev.js --dienthoai` (`dev/dienthoai.js`, hướng dẫn trong `HUONG-DAN.md`).
- Cược ảo dày hơn (chip đám đông vẽ canvas) và nút "Máy đoán" (chọn cửa ngẫu nhiên, không đặt cược) ở bàn chung: `dev/banchung-hieuung.js`, `dev/cuocao.js`. Đám đông là MÔ PHỎNG, không gắn nhãn trên DEV; trước khi lên LIVE phải bỏ hoặc ghi rõ nhãn (ghi ở đầu `dev/cuocao.js`).
- Hình chủ dự án gửi 31/12: xe tăng, máy bay, cá, linh thú, người chia; loài mục tiêu mới ở ba trò bắn (`g/luoi.js`, `LU_BIENTHE`); đã bỏ dấu sao ở góc hình linh thú và người chia. Đợt 2 (`assets/generated/chuga/dot2/`) đã commit, mã trên nhánh chưa dùng.
- Bàn bầu dục có ghế quanh bàn cho 9 trò bài (`dev/banbau.js`).
- Sảnh chính mới (`dev/sanhmoi.js`).
- ĐANG LÀM, chưa commit vào nhánh: Xạ Thần, bắn phượng hoàng (`dev/xathan*.js`).

Các mục ghi "CHƯA GỘP main" ở dưới (28/12 đến 30/12) viết tại thời điểm đó: tệp mã của chúng nay đã có trên `origin/main`. Ghi chú "CHƯA REVIEW" và "Chờ bạn" giữ nguyên.

## Ca `ca-3012-0350` (30/12): 4 việc chủ dự án giao — XONG DEV, ĐÃ REVIEW, ĐÃ GỘP main
- Chống bắt tay ở phòng chung: cùng thiết bị, cùng mạng hoặc cặp đã bị dò thì xếp khác bàn (`dev/phong-chan.js`), không chọn được bàn. Dò thêm Phỏm, Liêng.
- Hiệu ứng thắng chung 3 bậc (`dev/thangvan.js`). Bắn cá: ảnh nét rồng trùm, súng, đạn, xu. Phòng Texas Hold'em (`dev/phong-texas.js`). LIVE: chỉ đổi hình và mã bắn cá; bốn phần còn lại chỉ ở DEV.
- Đã tự chọn (chủ dự án review): Texas một người thật là bàn tập hoàn đủ chip (ăn chip thật thì cách đánh đơn giản thu 130,4% ± 2,7); từ hai người thật ghế tự động ngồi ngoài; xong ván lật hết bài để kiểm ván; phế 5%. Thắng lớn từ 8 lần, cực lớn từ 25 lần. Rồng nét 20 khung (bản 40 khung tốn khoảng 78 MB); súng là phù điêu dựng từ hình cũ. Liêng chỉ dò dịp chưa ai tố và đối tác chưa đi.
- Còn hở: hai máy, hai mạng khác nhau vẫn ngồi chung tới khi bị dò; Liêng cần khoảng 1.000 ván cùng bàn mới bắt được; bộ dò chưa soi Texas; người chung 4G, wifi bị tách bàn; chữ Texas chưa dịch; chưa thử trên điện thoại thật.

## Nổ hũ bật sẵn ở bản DEV (chủ dự án giao 29/12) — XONG DEV, ĐÃ REVIEW (agent khác, 30/12)
- `node dev.js` bật hũ cho 40 trò chưa ai chỉnh (`dev/nohu-macdinh.js`); mức quản trị đã lưu được giữ; LIVE không đổi. Năm trò không bật (chưa đo được dưới 100% khi thêm hũ): Tiến Lên, Đếm Lá, Liêng, Sâm Lốc, Mậu Binh.
- Còn nhỏ (chỉ DEV, đọc code, chưa dựng lại): `PHIEN` không đổi nên ván Casino Live cũ, nơi người mức cao đã ăn hũ vượt trần, sẽ hiện "KHÔNG KHỚP" và "Nổ hũ: tắt" ở `/toi`. Không ảnh hưởng chip.
- Đã tự chọn (chủ dự án review): 1/200 nhận thêm 3 lần cược; Baccarat 1/2000 nhận thêm 1 lần vì cửa cao nhất đã 98,94%. Không đổi tỉ lệ trả của trò.
- Review 30/12: tính lại từng cửa, từng điểm dừng của 40 trò, cao nhất 98,99% (Baccarat). Đã sửa hai lỗi: (1) Casino Live, người có mức riêng cao (vd. 99%) vẫn ăn thêm hũ nên thu trên 100%, nay cược đó không ăn hũ như ở bàn một người; (2) bật sẵn không ghi lịch sử nên trang minh bạch không báo và đo lẫn ván trước khi có hũ, nay ghi một dòng lịch sử mỗi trò.
- Để ý: hũ đang bật thì nâng mức trả của trò lên quá 97,5% sẽ bị từ chối tới khi hạ hoặc tắt hũ (câu báo có nói). `soi.js` bỏ phép so hệ số cho trò có khóa `hu:` đã lưu, kể cả đã tắt; ở DEV không ảnh hưởng vì `vi.js` không nhận chip từ trình duyệt, ở LIVE chỉ xảy ra khi chủ dự án tự lưu hũ.
- Review 14b9855, 46d9235, 267cb02, ee0662c và các bản dịch, bố cục cùng ca (3c37bbb..9c6ffba): không thấy lộ bài, lộ dữ liệu người khác hay lệch chip; gói LIVE không thêm tính năng DEV.

## Phòng chung: tiền ván, Liêng nhiều người, nổ hũ (30/12, câu 18 và 19) — XONG DEV, ĐÃ REVIEW, CHƯA GỘP main
- Từ hai người thật: người thật chỉ ăn chip của nhau; ghế tự động về nhất thì hoàn chip (`dev/phong-chung.js`). Một người thật giữ như cũ. Đã bật đủ năm phòng: Tiến Lên, Đếm Lá, Sâm Lốc, Phỏm, Liêng. LIVE không đổi (có test).
- Đo nhóm biết bài nhau, cùng các ván tính theo hai luật (`test/phong-thongdong-do.js` 400 ván mẫu 60 hạt 1, `test/phong-phom-do.js` 6.000 ván). Thu về theo luật cũ, rồi luật đang dùng:
  - Tiến Lên: hai người 118,3-125,9% còn 96,7-96,9%; ba người 111,5% còn 95,6%.
  - Đếm Lá: hai người 107,1-108,1% còn 99,4-99,5%; ba người 106,5% còn 99,2%.
  - Phỏm: hai người 95,3-111,3% còn 97,1-97,5%; ba người 112,2% còn 95,6%; bốn người 95,0%.
  - Sâm Lốc (150 ván, cả bàn đánh theo nước mặc định khi hết giờ, chưa phải nhóm chơi giỏi): hai, ba, bốn người 99,1%, 98,4%, 97,8%.
  - Một người thật: Tiến Lên 91,2% ± 18,4, Đếm Lá 99,5% ± 4,9, Phỏm 94,9% ± 4,2. Sai số còn lớn, chưa khẳng định được Đếm Lá một người dưới 100%.
- Cả nhóm không quá 100% là do cách tính (người thật nhất: 95%; máy nhất: hoàn đúng 100%), test thử mọi nhóm ghế của năm trò.
- Phòng Liêng: `dev/phong-lieng.js`, `dev/phong-lieng-web.js`; luật và lý do ở `docs/nhat-ky-quyet-dinh.md`. Nổ hũ ở phòng chỉ có Phỏm (bốn trò kia trong `CAM_HU`). Thử hai tài khoản ở 360x800 và 844x390.
- Review 04112d0, f613708 (30/12, agent khác người viết): một lỗi đã sửa kèm test. Phòng Phỏm: một người có mức trả riêng 99% (không rút hũ) nhưng người khác vẫn rút hũ thì cả nhóm nhường người đó về nhất thu được tới 100,1% (hũ 1/200 x3). Nay một người thật không hợp với hũ thì cả ván không rút hũ.
- Test dịch bàn Tiến Lên nay chia bài theo hạt cố định (trước đó thỉnh thoảng gặp ván tới trắng thì hỏng).
- Còn để ý: hai người vẫn có thể hợp nhau ăn chip của người thứ ba (không lấy được của nhà); `dev/cansoi-phong.js` dò nhường nhau ở Tiến Lên, Đếm Lá, Sâm Lốc, chưa dò Phỏm, Liêng. Bản dịch là máy dịch. Phòng Bài Cào, Poker, Mậu Binh, Xì Dách làm được theo cùng luật.

## Ca `ca-2912-2115` (29/12, từ 21:15 UTC): ghi lúc nhận việc
Đã nhận: (a) dịch câu DEV mới (chat, bàn chung, phòng, biên lai); (b) trang minh bạch và dò bất thường đọc ván phòng chung; (c) lỗi bố cục còn treo (Tài Xỉu, Keno, Baccarat, Tiến Lên ngang); (d) trang Chuyển giả lập báo sai "Đã chuyển"; (e) ô số Roulette Live ở màn dọc 360px. Mục 3 của bàn chung đợt 2 không làm (xem ca `ca-2912-1315`).

## ƯU TIÊN: nạp giả lập mới (chủ dự án giao 28/12/2026)
Đề bài đầy đủ: `docs/cloud/viec-nap-lenh.md`. Làm TRƯỚC các mục khác, CHỈ DEV, một phiên nhận (ghi "đã nhận" vào đây và push trước khi làm để khỏi trùng). Phiên này đụng `naprut*`, `cuahang*`, `khuyennap.js`: gộp bản mới nhất trước.
- Đã nhận (28/12, phiên điều phối `dem-2712`; 04:15 UTC phiên `ca-2812-0415` nhận lại vì `dem-2712` không có dấu hiệu từ 03:22 UTC): agent nạp giả lập, đụng `naprut*`, `nganhang*`, `cuahang*`, `qt-naprut.js`, `khuyennap.js` (chỉ phần đơn vị), `dkcuoc.js` (chỉ phần đơn vị). Sau khi xong: một agent khác phải review trước khi chủ dự án nhận.

## Ca `ca-2912-1315` (29/12, từ 13:15 UTC): bàn chung đợt 2 mục 2, review và sửa — XONG DEV, CHƯA GỘP main
- Tài Xỉu, Bầu Cua, Đua Thú, Lô Tô thành vòng chung theo giờ (DEV, `dev/banchung-luat.js`, `dev/banchung-tro.js`); luật và tỉ lệ trả như trò một mình. Đã có agent khác review phần chip; sửa một lỗi: ván đặt trước lúc nhận khuyến mãi nạp vẫn tính điều kiện cược.
- Sửa: hàng chip Rồng Hổ, Baccarat không bấm được ở màn ngang và máy tính; chat (xóa tài khoản thì xóa tin, gửi trùng, khung nổi trên điện thoại); màn nổ hũ (lộ kết quả sớm, còn bật sau khi đóng trò); dọn thư mục tạm của sao lưu; thẻ BẢN DEV đè ô trò.
- Mục 3 của đợt 2 (công cụ tỉ lệ riêng, đặt trước kết quả, xem bài dùng được ở bàn có từ hai người thật mà không báo gì): ca này KHÔNG làm và sẽ không tự làm, vì đó là can thiệp kín vào ván của người khác đang cược. Làm được nếu chỉ chạy ở bàn một người thật với máy, hoặc bàn có người thật thì hiện dòng báo ván thử. Lưu ý: 5 bàn đợt 1 hiện đã nhận kết quả đặt trước (biên lai ghi ván bị ép), nên xem lại.
- Đã tự chọn (chủ dự án review): một ván một lựa chọn (Tài Xỉu một bên, Lô Tô một tờ); mức bàn mặc định 10 đến 10 triệu, 5 ghế máy; 4 bàn mới không nhận kết quả đặt trước, tỉ lệ riêng hay quan sát; "Cam kết ván này" ở bàn chung lấy đúng của bàn.
- Năm bước của luật: (1) `node --test` đạt, không có nhánh bàn giao mới; (2) làm đợt 2 mục 2, mục 1 do phiên khác làm; (3) 45 trò và sảnh DEV, LIVE ở 3 cỡ màn, lỗi tìm ra đã sửa; (4) review độc lập các commit mới; (5) thêm test cho từng lỗi.
- Còn để ý: Tài Xỉu ở 375x740 nút "Đặt cược" nằm dưới mép màn (chạm ô Tài/Xỉu vẫn đặt được); Keno 360x740 biển nổ hũ đè nút vài giây.

## Phòng chung theo lượt (29/12, ca `ca-2912-1315`) — XONG DEV, ĐÃ REVIEW, CHƯA GỘP main
- Đã viết Đếm Lá, Sâm Lốc, Phỏm (`dev/phong-demla.js`, `dev/phong-samloc.js`, `dev/phong-phom.js`). Lúc đó tắt sẵn (câu 18), đã bật 30/12 sau khi đổi cách tính tiền.
- Phòng Tiến Lên cùng lỗ hổng đó, đã hết từ 30/12 (câu 18). Đã sửa: ván từ hai người thật không còn tính điều kiện cược, nhiệm vụ.
- Đã tự chọn: hết giờ hay rớt mạng lúc hỏi báo Sâm thì tính không báo; hỏi người thật trước rồi tới máy; Phỏm ván đầu rút ngẫu nhiên người đi đầu; đối thủ tự động trong phòng nghĩ mẫu 60.
- Sau đó đã thêm biên lai, cam kết, kiểm lại và lịch sử ván ở `/toi` cho phòng chung (bảng `pb_van`, `pb_van_ng`, giữ 30 ngày), đã có agent khác review. Trang minh bạch và dò bất thường chưa đọc ván phòng chung.
- Còn việc (ca sau làm được): dịch các câu DEV mới (chat, bàn chung, phòng, biên lai) sang các thứ tiếng; cho trang minh bạch và dò bất thường đọc ván phòng chung.
- Câu 18 đã xong, làm được: phòng Bài Cào, Poker, Mậu Binh, Xì Dách (cùng kiểu ghế máy thì dễ cùng lỗ hổng).
- Năm bước của luật sau phần này: (1) `node --test` 2010/2010, không có nhánh bàn giao mới; (2) làm đợt 2 mục 1 và 2; (3) phòng mới thử ở 360x800, 844x390; (4) review độc lập từng phần; (5) test cho từng lỗi. Ca tạm dừng vì đã chạy hơn 7 giờ, hai việc ở dòng trên để ca sau.

## Phòng chơi chung theo lượt, Tiến Lên (29/12, giai đoạn 2) — XONG DEV, ĐÃ REVIEW, CHƯA GỘP main
- Người đã đăng nhập chọn mức rồi "Vào bàn": cùng mức ngồi chung bàn, thấy nhau, đối thủ tự động có biệt danh lấp ghế và nhường khi có người vào. Rời bàn, mất mạng, hết giờ thì đánh tự động. Máy chủ chia bài, giữ chip (bảng `pb_coc`); mỗi trang chỉ nhận bài của mình. Tắt máy giữa ván thì mở lại hoàn cọc.
- Tệp: `dev/phong.js` (lớp phòng dùng chung, cho Đếm Lá, Sâm Lốc, Phỏm, Liêng sau này: viết bộ nối như `dev/phong-tienlen.js`), `dev/phong-web.js`, `dev/phong-tienlen-web.js`, `dev/phong.css`; test `test/phong-ban.test.js`. LIVE không đổi (có test). Đã thử hai tài khoản ở 360x800 và 844x390.
- Review 29/12 (agent Opus, khác người viết), đã sửa kèm test: tên trò dạng mảng lách được "trò đang đóng" và "đang có ván"; lệnh phòng chưa kiểm uid của tab; quay lại mà ghế cũ có người thì bị đánh thay; đóng trò lúc đang vào bàn vẫn bị chia và trừ chip; chia bài hỏng thì cọc treo tới lần mở máy sau.
- Đã tự chọn khi review: còn cọc ở bàn chung thì chưa cho xóa tài khoản và chưa cho nhận khuyến mãi nạp (như Casino Live, ván riêng đang dở).
- Cần làm tiếp: ván phòng chưa có biên lai/kiểm ván công bằng, lịch sử ván, hũ.

Đã tự chọn (chủ dự án review): mỗi mức cược một loại bàn; mỗi ván phải bấm "Ván mới", không bấm thì bị mời ra; chờ 3 giây gom người, lượt 25 giây, mất 10 giây không thấy trang thì đánh tự động; đối thủ tự động trong phòng nghĩ nông hơn bản một người (mau 60) cho nhẹ máy chủ; vẫn giữ nút "Chơi bàn riêng" và công cụ thử kết quả chỉ chạy ở bàn riêng.

## Sảnh và trò hẹp theo phân tích tham khảo (29/12) — XONG DEV, CHƯA GỘP main
- Việc 1: sảnh máy tính (từ 900px) và điện thoại ngang: kệ Đề xuất ở màn đầu, rộng tới 1180px, 6 cột, thanh dưới một hàng, Casino Live nằm sau Đề xuất (`g/sanh.css`).
- Việc 2: Thần Tài, Poker Đổi Bài trên máy tính chia hai cột.
- Việc 4: cột dừng lần lượt đã có sẵn; thêm loé đường trúng Thần Tài (trước đây vẽ lúc còn ẩn) và loé ô trúng Kho Ngọc Cổ. Không đổi kết quả, tỉ lệ.
- Bảng nổ hũ DEV: thu gọn cạnh nút "Thử kết quả"; Keno, Tài Xỉu, Đảo Kho Báu, Leo Tháp, Phỏm màn hẹp thì xuống đáy.

Đã tự chọn (chủ dự án review): mọi luật CSS mới chỉ chạy khi `data-moi=DEV`, LIVE giữ như cũ; trên sảnh rộng Casino Live đứng sau kệ Đề xuất.

## Ca `ca-2812-0415` (28/12, từ 04:15 UTC): nạp giả lập 1.000 đ = 1 chip (DEV) — XONG DEV, CHƯA GỘP
Đã làm (commit bf016cc … 5ef8e06, đã push; không merge main):
- Đơn vị đồng: 1 chip = 1.000 đ, quản trị chỉnh tỉ giá nạp và rút; trang nạp/rút ghi "1 chip = X đ". Dữ liệu cũ (dv='xu') hiện nhãn "đơn vị cũ", không đọc thành đồng.
- Luồng nạp: nút mức tiền, chọn ngân hàng, lệnh có mã NAP + 6 chữ, trang chờ có số tài khoản giả và nút chép; tự cộng chỉ khi khớp mã, đúng số tiền, đúng tài khoản; tên người không bao giờ tự cộng.
- Tài khoản nhận giả: 4 ngân hàng giả, 3 số mỗi ngân hàng, thêm cho DB cũ một lần (cờ tk-seed2), không thêm lại số đã đổi hay xóa.
- Lịch sử nạp/rút có trạng thái và lý do; quản trị xem chi tiết theo người chơi.
- Chống cộng trùng: bảng nr_macong khóa theo mã, ghi cùng giao dịch với nr_xl; mọi đường cộng (tự, tay, thẻ) đi qua đó.
- Hai vòng review độc lập (Opus) đã chạy trên các commit; mỗi vòng sửa lỗi và có test. Vòng bốn: không còn lỗi làm sai tiền; lỗi hiển thị và NUL đã sửa ở 715fbbb, fd9feb0, b46e6b9, 5ef8e06 (4 commit này CHƯA có review độc lập).
- Test: `node --test` toàn bộ 1762/1762 đạt ở 5ef8e06 (một lần).

Đã tự chọn (chủ dự án review sáng): ngưỡng người duyệt thứ hai = min(LIM.canDuyet, 25.000 chip) cho thẻ, cộng tay, duyệt rút, chỉ siết; quy đổi cũ 1 xu = 100.000 đ theo DONG_CU; lệnh đã hủy/hết hạn chuyển đúng tiền vào xem tay theo tỉ giá hiện tại; lệnh cộng cho người khác hiện "Đã cộng cho người khác", nhận 0; thẻ không dùng mã lệnh; bỏ ký tự NUL khi nhận nội dung chuyển khoản.

Chờ bạn (không tự làm):
1. Trần 20.000 chip cho giao dịch và thẻ cũ: nới trần hay cho cộng qua người duyệt?
2. Ngưỡng 25.000 chip: người đã nhận 25.000 chip trong 24 giờ thì mọi lần rút sau đó chờ người thứ hai, đúng ý không?
3. Có cho hủy lệnh đang "Cần xem tay" không? (Hiện chỉ nhường suất sau 24 giờ.)
4. Đơn cửa hàng chờ vẫn theo ngưỡng 10 triệu chip (không theo 25.000): giữ hay siết?
5. Gói cửa hàng cũ không có mã: hiện lại ở trạng thái bật khi bật lại. Giữ hay tắt hẳn?
6. Số dư cũ 5.000.000 chip = 5 tỷ đ nếu coi là đồng: đổi hay giữ? Quà điểm danh 1.000 chip = 1 triệu đ vẫn rút được theo luật cũ.
7. Bản dịch 16 ngôn ngữ cho các câu mới là bản tạm máy dịch; cần người dịch lại.
8. Dữ liệu nr_macong của thẻ đã ghi từ trước 47d45ee chưa được dọn: cần đợt sửa dữ liệu riêng nếu có DB thật.
9. Cần review độc lập cho 715fbbb, fd9feb0, b46e6b9, 5ef8e06 trước khi gộp main.

## Ca `ca-2812-1016` (28/12, từ 10:15 UTC): review phần chưa ai xem rồi sửa (DEV) — CHƯA GỘP
Đã làm (review bằng agent Opus khác người viết, mỗi lỗi có test; `node --test` 1796/1796):
- Nạp, rút: không thấy đường cộng trùng hay sai số dư. Sửa: hạn mức tự đặt bị lỏng ra sau nâng cấp (nặng), mức nạp tối đa đã siết bị nới, ngưỡng hệ thống tính cả giao dịch trước nâng cấp, trần rút tuần/tháng chưa đổi đơn vị, trạng thái lệnh, tra lệnh chậm, lịch sử tự đóng, ô chọn mức nạp, tiếng Anh sót.
- Giảm tỉ lệ trả (tắt mặc định): sửa người có tỉ lệ bằng mức mặc định không chơi được, phép đo trả lệch tự đóng trò oan, chữ báo sai mức.
- Quản trị xem người chơi: bàn VIP nay có nhãn "Quản trị đang xem"; rời bàn thì ngừng xem. LIVE chạy từ mã nguồn đủ 18 ngôn ngữ.
- Casino Live Roulette màn dọc hẹp: ô đủ 40px khi màn cao từ 660px. Liêng thiếu chip không còn báo đỏ (đã hết từ trước).

Đã tự chọn (chủ dự án review):
- Hạn mức tự đặt cũ quy 1 xu = 10.000 đ (thay cho 100.000 đ ca trước chọn; hướng siết). Bản sai đã kẹp đúng bằng trần thì mất số gốc, giữ nguyên. Ai tự đặt lại số tròn 100.000 đ sau nâng cấp có thể bị hạ nhầm 10 lần, xin nâng lại được sau 24 giờ.
- Trần rút còn 80.000 chip/tuần, 200.000/tháng (chỉ hạ khi còn đúng mặc định cũ).
- Màn dọc 360px cao 660-779px: ẩn hàng người chia bài và bảng cầu ở Roulette Live, thay bằng dải cầu nhỏ. Thấp hơn 660px giữ bố cục cũ (ô khoảng 20px).
- Câu "chưa có bản dịch" tiếng Khmer, Lào ở Điều khoản do agent viết; 17 bản dịch một dòng Điều khoản DEV chưa ai soát.

Chờ bạn:
1. Giảm tỉ lệ trả không áp cho Xì Dách, Xóc Đĩa, Tiến Lên, Sâm Lốc, Đếm Lá, Phỏm, Liêng, Mậu Binh, Đua Thú, bắn cá, Thả Bi, Thuyền, Baccarat, Rồng Hổ, Sicbo, Keno, Casino Live: người bào khuyến mãi chuyển sang đó được. Có áp thêm không, lấy mức nào làm gốc?
2. Tỉ lệ riêng từng người (`nr_tile_tk`) thuộc nhóm `ban-chip-curacao.md` ghi phải bỏ trước khi bán chip. Giữ hay bỏ?
3. 25 thẻ lớn đã duyệt đủ chạm ngưỡng 125.000 chip, làm mọi lệnh nạp chờ xem tay 24 giờ. Đúng ý không?
4. Có DB nào đã mở bằng bản sáng 28/12 (trước 06:32 UTC) không? Loại đó đã quy đổi đúng, bản sửa `han-xutran` sẽ siết hạn mức tự đặt thêm 10 lần.

Để ý, chưa sửa: cảnh báo trả lệch của một mức riêng không còn ai chơi thì còn đỏ tới 28 ngày; khuyến mãi bắt đầu giữa lúc chơi vẫn bị từ chối một lần; LIVE chạy thẳng từ mã nguồn còn gửi vài đoạn chữ riêng DEV (gói `dong-goi.js` không có).

Năm bước của luật:
1. Test, nhánh dở: đầu ca 1769/1769, cuối ca đạt toàn bộ. Không có nhánh bàn giao mới.
2. Nạp việc: `main` không đổi, không có yêu cầu mới trong kho; việc còn lại nằm ở "Chờ bạn".
3. Giao diện: trang nạp, rút, ngân hàng giả, quản trị nạp ở 360x740, 844x390, 1366x768 (Việt, Anh); Roulette Live ở nhiều cỡ dọc; Liêng thiếu chip.
4. Review bởi agent khác người viết, ba vòng: mọi phần đụng chip, quyền chưa ai xem (nạp, tỉ lệ trả, quản sát, ngôn ngữ) rồi chính các bản sửa. Bản vá cuối (7a5f4ac) đã review: không lách được trần. Còn hai trường hợp hiếm chặn chặt quá tới hết tuần hoặc tháng (Chủ đổi trần, hay mức rút tối thiểu lớn hơn trần mới, lúc còn lệnh rút đơn vị cũ): để nguyên.
- LIVE chạy thẳng từ mã nguồn khác gói ở vài đoạn chữ DEV bị ẩn: chấp nhận, đường phát hành là gói `dong-goi.js`.
5. Thêm test cho từng lỗi.

## Ca `ca-2812-1615` (28/12, từ 16:15 UTC) — CHƯA GỘP
Đã làm (mỗi lỗi chip có test; phần đụng chip có agent Opus khác review):
- Nhánh `claude/omegavi-nap-lenh` là bản nạp làm song song, KHÔNG cần gộp. Đã đối chiếu các lỗi nó sửa; bản chính thức còn mắc hai lỗi dữ liệu cũ (mức nạp tối thiểu đã chỉnh bị bỏ; khuyến mãi nạp cũ chưa đổi đơn vị nên trần thưởng lỏng gấp 10), đã sửa. Thêm ô tra cứu người chơi ở tab Rút, sửa nhãn tự cộng.
- Giảm tỉ lệ trả (DEV): mức đổi lúc đang mở trò thì trò tự mở lại và báo mức mới (trước đó bấm mãi vẫn đỏ). Thêm bản dịch máy cho các câu tỉ lệ riêng.
- Trang quản trị: hết tràn ngang, chữ bị cắt, ô bấm nhỏ (soi cả khi trống lẫn có dữ liệu dài).
- Test cho nhánh máy chủ báo bận (429) ở trang rút, chuyển, nạp giả lập.

Đã tự chọn (chủ dự án review):
- Khuyến mãi nạp và mức nạp tối thiểu cũ quy 1 xu = 10.000 đ (cùng tỉ lệ hạn mức). Số chip đã duyệt phát hạ theo, nên nâng trần lại vẫn tính là phát thêm.
- Mức trả đổi giữa chừng: cú bấm đầu thành thông báo, người chơi bấm lại; không tự gửi cược ở mức chưa thấy.

Để ý, chưa sửa được: DB đã ở đơn vị đồng, ghi mốc muộn (28/12 05:26–09:49) và không có dấu vết nào khác thì khuyến mãi mới vẫn bị chia 10 một lần; trần cược mỗi ván của khuyến mãi (`tranChip`) chưa quy đổi.

Chờ bạn:
1. Xóa nhánh `claude/omegavi-nap-lenh` được chưa? (Phiên tự động không xóa.)

Năm bước của luật:
1. Test, nhánh dở: nhánh nạp song song đã đối chiếu; ba nhánh cũ `quyen-tien`, `samloc-*` chỉ là số đo và bản thử cũ, không gộp. Không có nhánh bàn giao mới, không có PR mở.
2. Nạp việc: `main` không đổi; việc còn lại nằm ở "Chờ bạn".
3. Giao diện: trang quản trị ở 360x740, 844x390, 1366x768; trang người chơi không đổi bố cục từ ca trước.
4. Review bởi agent khác người viết: ba lượt, lỗi tìm ra đã sửa.
5. Thêm test cho từng lỗi.

## Ca `ca-2812-2215` (28/12, từ 22:15 UTC): không có việc mới
Không sửa mã. `main` và nhánh làm việc không đổi từ ca trước.

Năm bước của luật:
1. Test, nhánh dở: `node --test` 1824/1824 ở 700199c; `dung-hinh-local`, `omegavi-nap-lenh` không có gì cần gộp thêm; không có PR mở.
2. Nạp việc: không có yêu cầu mới trong kho. Xem lại các điểm ca trước để lại: báo "gửi từ trước" ở trang chuyển và rút giả lập đã đúng; `tranChip` tính bằng chip do quản trị đặt, mặc định 0, không đổi. Việc còn lại nằm ở "Chờ bạn".
3. Giao diện (DEV, khách chưa đăng nhập): trang người chơi và 45 trò ở 360x740, 844x390, 1366x768, Việt và Anh; không tràn ngang (Rồng Hổ chỉ rộng quá trong lúc hoạt cảnh mở, bị ẩn, không cuộn được). Lỗi console còn lại là do chưa đăng nhập.
4. Review: mã mới từ các ca trước đã có agent khác review; ca này không có mã mới nên không review thêm.
5. Test: không có mã mới.

## Sửa lỗi nạp sau review (28/12, agent sửa nạp) — XONG DEV, CHƯA GỘP
Đã sửa, mỗi mục có test trong `test/nap-sua.test.js`: DB nâng cấp không còn cho người mới hạn mức 2.000 đ (dòng đã tạo sai được sửa một lần); chuyển thiếu rồi bù hay chuyển hai lần cùng mã thì nhân viên cộng được khoản thêm sau khi xác nhận; nâng cấp từ xu giữ nguyên hạng VIP, nạp cũ không lấp đầy hạn mức, giữ ngưỡng VIP, mức rút, tên gói đã đặt; đường nạp có ngưỡng cả hệ thống 125.000 chip/24 giờ; trang quản trị có danh sách lệnh chờ. Lỗi tăng đồng khi rút (lệnh cũ giữ chip) đã được sửa từ trước, không đổi thêm. `node --test` 1767/1767.

Đã tự chọn:
- Ngưỡng 125.000 chip (5 × 25.000) chỉ cho đường nạp, mua, duyệt rút, tạo thẻ. Ngưỡng chung của quản trị giữ 50 triệu chip (5 × 10 triệu): hạ chung xuống thì mọi sự kiện, khuyến mãi lớn đều chờ người thứ hai.
- Hạng VIP cũ quy 1 xu = 1.000 đ (cùng tỉ lệ ngưỡng cũ và mới). Lịch sử nạp, mua cũ tính vào hạn mức 1 xu = 10.000 đ (cùng tỉ lệ trần cũ và mới). Giao dịch cũ còn chờ vẫn theo số chip sẽ cấp.
- Mức rút cũ chỉ giữ khi quản trị đã đổi khác mặc định; rút tối đa mỗi ngày không nới quá 20.000 chip.
- Đổi câu "đã được cộng rồi, không cộng lần hai" thành "khoản chuyển thêm chờ nhân viên xem" (18 tệp ngôn ngữ, bản máy dịch).

Chờ bạn: hạn mức tự đặt cũ đang quy 1 xu = 100.000 đ rồi kẹp trần (ca trước chọn), nên người tự giới hạn 500 xu thành 20 triệu đ/ngày, lỏng hơn ý họ. Đổi sang 1 xu = 10.000 đ không? (Ca `ca-2812-1016` đã đổi sang 10.000 đ.)

Cần review độc lập (agent khác) trước khi gộp main, cùng bốn commit của `ca-2812-0415`.

## Giảm tỉ lệ trả khi nhận khuyến mãi: áp thêm trò (agent, 28-29/12) — XONG DEV, CHƯA GỘP, CHƯA REVIEW
Theo lời chủ dự án "có áp thêm luôn" (trả lời câu 1 của mục "Sửa lỗi nạp sau review"). Mặc định vẫn TẮT, LIVE không đổi hành vi (`test/kmtile-live.test.js`).
- Áp thêm: Xóc Đĩa, Thả Bi, Thuyền, Rồng Hổ, Sicbo, Keno, Đua Thú, Sâm Lốc, sáu bàn cá, Tiến Lên, Đếm Lá, Phỏm, Liêng, Xì Dách, Mậu Binh, Casino Live (cả bàn VIP). Không đụng cách chia bài, xáo, rút số, cách máy đánh, hoạt cảnh lắc.
- Đã tự chọn, cần chủ dự án xem lại: (a) trò nhiều cửa lấy mức thấp nhất giữa các cửa làm gốc (bảng `GOC` trong `dev/kmtile.js`) nên có cửa giảm hơn số điểm đặt; (b) bài đối kháng giảm phần người thắng nhận (95% trừ số điểm); Xì Dách, Mậu Binh nhân hệ số trả theo mức/gốc; (c) bàn cá giảm cơ hội bắt (thông số tỉ lệ sẵn có, như Diều).
- Chưa áp: Baccarat khi quản trị chưa đặt mức chung (các cửa lệch nhau 13 điểm, một mức chung sẽ cắt cửa Con, Cái khoảng 14 điểm). Đặt mức chung cho Baccarat thì khuyến mãi giảm được.
- Số đo công bố vẫn chỉ tính mức chung; cầu dao đã đo cả cược Casino Live theo mức riêng (ca `ca-2912-0115`).

## Sửa hai lỗi review của 3d0b2e3 (agent, 29/12) — XONG DEV, CHƯA GỘP, CHƯA REVIEW
- Đếm Lá: giữ nguyên cách tính; chữ người chơi, biên lai, bảng quản trị ghi "phế X% trên chip thắng" (đo 2.150 ván: mức 95/93/85 trả thật 95,37/95,05/93,75%). Bàn Live: bị từ chối vì mức đổi thì đồng bộ ngay, đóng mở lại bàn là đặt được.
- Đã tự chọn: Tiến Lên, Phỏm, Liêng, Mậu Binh giữ cách ghi cũ vì mức giảm đúng tỉ lệ (93 so 95: 97,9%; 85 so 95: 89,5-89,7%); Sâm Lốc cũng giữ (97,95%, 89,8%). Con số tuyệt đối vẫn tùy cách đánh (người chơi giả lập: Phỏm chỉ thu về khoảng 64% ở mức 95), chủ dự án muốn đổi cách ghi thì nói.

## Review 7c4ad31 và bốn việc nhỏ (agent, 29/12) — XONG DEV, CHƯA GỘP
- Review 7c4ad31: sửa lỗi Đếm Lá, sau khi chia hay đánh bàn bài vẽ lại làm mất dòng mức phế và quay về "phế 5%".
- Bàn Live: câu từ chối vì mức đổi nay đúng việc (đóng bàn mở lại / đợi ván sau / cả hai), dùng câu đã có bản dịch. LIVE không đổi.
- Trang quản trị (Chromium thật, 1280 và 360 px): Chủ duyệt được lệnh rút 30.000 chip của mình, hết cảnh báo "Chưa có người thứ hai".
- Hai lỗi nạp (tìm lệnh chờ cũ; "Đã cộng cho người khác" sau chuyển thêm): đã sửa từ trước, test G và I trong `test/nap-sua.test.js` đạt.
- Còn thấy, chưa sửa: mục "Lệnh lớn chờ duyệt" chỉ ghi ngưỡng 10 triệu dù rút bị giữ ở 25.000; cảnh báo vẫn ghi "chờ người thứ hai" với Chủ; Phỏm, Liêng, Mậu Binh vẽ lại bàn có thể mất dòng mức riêng.
- `node --test`: 1839/1839.

## Ca `ca-2912-0115` (29/12, từ 01:15 UTC): review hai commit sáng 29/12 rồi sửa (DEV) — CHƯA GỘP
Phiên khác (commit 7c4ad31, bb1c7ec, f07a327) sửa cùng lúc; đã gộp, không ghi đè.

Đã sửa, mỗi lỗi chip có test:
- Giảm tỉ lệ trả: bàn VIP nhận cược ở mức người chơi chưa thấy; dòng mức riêng và câu phế mất hoặc ghi sai; Mậu Binh hệ số hiện khác số trả; trò nhiều cửa không nói đang bị giảm; cá chỉnh riêng không giảm ở mức sàn; mất nổ hũ khi chạm sàn 85; biên lai và nhóm thống kê bàn cá; Thuyền cảnh báo khi cập bến nhận ít hơn đặt.
- Casino Live theo mức riêng nay có trong số đo nội bộ cho cầu dao (số trên trang công khai vẫn chỉ tính mức chung); `datk.js` hết nghi oan người có mức riêng ở bàn Live; cầu dao không ngừng oan bàn cá có loài chỉnh riêng.
- Chủ tự duyệt: tài liệu, cảnh báo, chữ trang quản trị theo đúng code. Sicbo 360px và Xóc Đĩa 1366px hết tràn.

Đã tự chọn (chủ dự án review):
- Mậu Binh ở mức riêng: hai số "xếp theo gợi ý / xếp giỏi nhất" là quy đổi theo tỉ lệ, chưa đo lại.
- Thuyền: chỉ cảnh báo, không khóa nút. Bản dịch câu mới là bản máy, chưa ai soát.

Vòng cuối ca: sửa luật Mậu Binh, bàn cá lộ dấu mã ở DEV; trang Phân quyền ghi đúng ngưỡng; gộp nhánh máy `claude/dung-hinh-local` (tới 386b45e, không xung đột); sửa `may-chu` trên Linux (test xóa thư mục trước khi tắt máy chủ; tiến trình đã chết bị coi là còn sống).

Sau đó: review mã nhánh máy, sửa công cụ máy chủ (mất tên miền khi chuyển máy, biến môi trường bị bỏ im, khôi phục bị ngắt lẫn khóa, bảo trì trừ lượt nạp, thiếu nhật ký); soi ba cỡ màn, sửa băng nổ hũ đè menu/chat và số cổng. Còn (việc `dang-khoi-phuc.json` bị ghi đè đã sửa ở 5270246): ở 360px nút DEV "Thử kết quả" đè đầu tên vài trò, bong bóng chat che một phần chip lọc Casino Live; khách vào sảnh DEV có lỗi 401 `/api/ht/toi` ở console.

Đợt cuối: review các bản sửa rồi sửa nốt `may-chu` (chuyển máy giữ HTTPS, PROXY, HOST; khôi phục bị ngắt không mất dấu), bàn cá mức riêng không bị nghi oan, lỗi 401 của khách ở DEV, nút "Thử kết quả" và chip lọc ở 360px.

Đã tự chọn thêm (chủ dự án review): máy chủ (cả gói LIVE) từ chối mở khi thư mục dữ liệu còn `dang-khoi-phuc.json`, phải bật bằng công cụ điều khiển để hoàn tất; mốc băm `server.js` trong `test/kmtile-live.test.js` cập nhật theo. Câu báo chưa nói rõ là công cụ nằm ở thư mục gốc (gói LIVE không kèm `may-chu/`).

Năm bước của luật:
1. Test, nhánh dở: `node --test` đạt toàn bộ; đã gộp `claude/dung-hinh-local` và các commit của phiên chạy song song; không có PR mở, `ban-giao/*` không có việc mới.
2. Nạp việc: lấy từ hai commit sáng 29/12, nhánh máy và các kết quả review; việc còn lại cần chủ dự án quyết (các mục "Chờ bạn").
3. Giao diện: 360x740, 844x390, 1366x768, trò và trang người chơi, quản trị, công cụ máy chủ. Còn: băng nổ hũ có thể chạm nút "Thử kết quả" (DEV, vài trò ở 1366px; phép đo tự động, chưa xem ảnh).
4. Review: agent khác người viết, nhiều vòng cho giảm tỉ lệ trả, mã nhánh máy, công cụ máy chủ.
5. Test: thêm cho từng lỗi sửa.

Chờ bạn:
1. (Phiên chạy song song đã chặn ở ed1ca5bd) Điểm âm không còn áp cho Tiến Lên, Đếm Lá, Phỏm. Chủ dự án muốn khác thì nói.
2. Quản lý xin lệnh rồi được nâng lên Chủ thì tự duyệt được lệnh cũ. Để vậy?
3. LIVE: Thuyền cập bến sau sóng 1 vẫn có thể nhận ít hơn đặt nếu quản trị đặt mức chung thấp (không sửa vì LIVE không đổi).

Để ý, chưa sửa: mẻ cá ghi trước bản sửa, ở trò có loài chỉnh riêng, được đo với trần 99% trong 28 ngày; `soi.js` tính lại Liêng, Mậu Binh không theo mức riêng (hiện không đường nào gọi tới ở DEV).

## Bốn việc nhỏ sau ca `ca-2912-0115` (29/12) — XONG DEV, CHƯA GỘP
- "Lệnh lớn chờ duyệt" chỉ ghi 10 triệu: ca `ca-2912-0115` (1da41f2) đã sửa, không đổi gì thêm.
- Chữ "người thứ hai" với Chủ: cảnh báo và trang Bảo vệ đã đúng; sửa thêm câu từ chối khi Chủ là người duy nhất duyệt được, và ghi chú hạn mức ở mục Phân quyền (kèm test câu từ chối).
- Phỏm, Liêng, Mậu Binh mất dòng mức riêng: thử trên Chromium (chia, đánh, xong ván, đổi mức cược) không tái hiện được, không sửa; thêm test giữ.
- Đọc lại d2a7dcf: không thấy lỗi mới ngoài những lỗi 1da41f2 đã sửa (chỉ đọc code phần chính, không chạy phép thử riêng).

## Việc của phiên `dem-2712` (không còn chạy từ 28/12 03:22 UTC)
- Tỉ lệ thua, sổ kiểm chứng và cam kết (`choi.js` phần phí, `congbang.js`, `dev/tinhlai-tho.js`, `dev/kmtile.js`, `live.js` phần phí). Mục 1 rồi 2 trong báo cáo 16ba28b. Giữ TẮT đến khi xong và review.
- Đã hết (kiểm 28/12): Liêng báo lỗi đỏ khi chip 10–19 (`g/lieng.js`, dòng Liêng của `g/choi.js`): tái hiện bằng trình duyệt rồi sửa.
- Gỡ ngôn ngữ khỏi DEV, chỉ giữ 9: Anh, Trung, Nhật, Hàn, Việt, Campuchia, Lào, Thái, Nga (`g/ngu*.js`, bộ nạp; LIVE giữ nguyên).
- Đã xong: nút dưới 40px (Keno, Mậu Binh) commit `f9f1e35`. Phỏm và Leo Tháp đã đủ 40px ở 375px trở lên. Mậu Binh ở 320px: cột nhà cái rất mỏng, chờ chủ dự án chọn.
- Đã làm: đo máy nghĩ Liêng (`test/lieng-do.js`): mức mặc định `333` cho người giỏi thu 93,78%; mọi tổ hợp 35 cấp đều dưới 100%. Chưa ghi vào `docs/do-tai-may-nghi.md`, chờ chủ dự án chốt.

## Chờ chủ dự án chốt (không tự làm)
- Mậu Binh ở 320px: đánh đổi cột nhà cái mỏng (`f9f1e35`). Giữ, hay đổi bố cục khác?
- Mức Liêng: giữ cấp mặc định `333` hay chỉnh?
- Tăng tỉ lệ thua: bật ở DEV khi nào?
- Giấy tờ luật sư CGA (trả lời câu hỏi chủ dự án ngày 28/12, đầy đủ ở `docs/ban-chip-curacao.md` mục 5): (1) văn bản luật sư Curaçao có chữ ký; (2) văn bản xác nhận của CGA nếu xin được; (3) công ty ở Curaçao, trụ sở, người quản lý cư trú; (4) giấy phép kinh doanh; (5) xác minh tuổi (18+); (6) luật liên quan ngoài LOK; (7) thuế; (8) bảo vệ dữ liệu; (9) mã giới thiệu; (10) rủi ro với Việt Nam; (11) quảng cáo. Không có cái nào trong số này trong kho.

## Việc dở từ máy chủ dự án (thêm 23/12/2026, làm TRƯỚC mục "Sẵn sàng")
Đặc tả ở `docs/tham-khao/dac-ta/` (chỉ chữ); ghi chú ở `docs/tham-khao/dung-hinh.md` và `viec-do.md`. Đọc bản mới nhất, kể cả trên `origin/claude/dung-hinh-local` (có commit mới thì gộp trước).
A. Rồng Hổ: dựng cỡ đầy đủ bằng `longho_dau.py`, `longho_bai.py` rồi ghép game theo `dung-hinh.md`.
B. Tài Xỉu còn thiếu: nặn bát, lịch sử ván, biển thắng lớn, ô sảnh dùng xúc xắc mới. "Cân cửa" và "hũ" chờ chủ dự án.
C. Các trò còn lại: đối chiếu đặc tả và dựng hình mới, mỗi lần một trò. Hình tự làm, không chép của trang tham khảo.

## Bàn giao (25/12, khoảng 06:50 giờ VN) — phiên điều phối cũ đóng theo yêu cầu chủ dự án

- Luật chạy và số agent: `docs/cloud/LUAT.md` (đến hết 03/01/2027 càng nhiều agent càng tốt, từ 04/01 tối đa 4). Đã chạm hạn mức 5 giờ một lần đêm 24/12, 5 agent bị ngắt.
- Lịch cloud đang bật: OmegaVI phút 15 và 45, OTA phút 45 và 15 mỗi giờ; "Gom hình OmegaVI mỗi giờ".
- Lúc bàn giao, ca `ca-2412-1915` đang chạy; việc của ca đó xem mục "Sẵn sàng".
- Hai việc mới giao, CHƯA có kết quả, bị dừng khi đóng phiên. Ai rảnh thì làm lại (xem `git log` trước, có thể một phần đã push):
  1. (Đã xong 25/12) Đối chiếu phần chưa đẩy của ba agent bị ngắt, xem "Đã tự chọn".
  2. (Đã xong 25/12) Đo bố cục 17 ngôn ngữ ở điện thoại dọc 360px, sửa tràn chữ (`g/ngang.css`). Chưa đo máy tính, xoay ngang mới đo vài trò, còn vài chỗ lệch 2-4px.

## Chỉnh theo ảnh mẫu (phiên `hinh-2512`, 25/12): XONG và gộp, không còn giữ tệp nào
Ô sảnh, bắn cá, bàn đặt cửa, hai bàn Baccarat. Chờ chủ dự án xem. Ảnh mẫu chỉ có ở phiên điều phối.

## Chủ dự án trả lời và giao thêm (25/12, phiên `nguoichia-2512`)
- Rồng Hổ chơi với máy: KHÔNG có người chia bài; đầu rồng, hổ in chìm ngay trong ô cược, con thắng gầm, sáng, viền ô nổi lên rồi trở lại. Đã làm (`g/ban.js`, `g/longho.css`).
- Baccarat chơi với máy: khỏi cần người chia bài. Casino Live giữ như cũ.
- Ảnh người chia bài: chủ dự án cho biết tự chụp người mẫu của mình, có quyền dùng.
- Đã gửi một PDF "Legal Opinion Memorandum" đề 25/12/2026: tự ghi là khung tuân thủ mẫu, không thay ý kiến pháp lý có chữ ký; chưa ký, chưa có tên luật sư, chưa có số giấy phép CGA. Tiền thật vẫn chưa làm, giữ chip chơi.
- Đối chiếu "Việc dở từ máy chủ dự án": A (Rồng Hổ) và B (Tài Xỉu, trừ hũ còn chờ) đã xong. C còn mục lẻ, làm được trên cloud: bàn Phỏm; chữ "Chặt" ở Tiến Lên; lịch sử và bảng hệ số Cao Thấp; Hoàn tác, Gấp đôi ở Baccarat, Rồng Hổ; tìm bàn, lọc mức cược ở sảnh Live.

## Đợt hình và sảnh (chủ dự án giao 25/12) — ĐÃ LÀM XONG và gộp (ca `ca-2512-0515`, 25/12), chờ chủ dự án xem
Ảnh mẫu chủ dự án nhắc ("của người ta") chưa tới được phiên cloud: đã làm theo mô tả, có ảnh thì chỉnh lại. Chưa thử điện thoại thật.
- A. Ô sảnh: Tài Xỉu, Bầu Cua, Xóc Đĩa khác hẳn nhau; bắn cá mỗi ô một con chủ đề; bỏ chồn, chuột chũi, ong. Trong Bụi Đỏ, Mỏ Vàng, Xưởng Kẹo, Vườn Trái Ngọt, Thần Tài cũng thay nhân vật bằng vật chủ đề. Hình tải ở sảnh giảm khoảng một nửa.
- B. Casino Live: bàn toàn màn, bấm thẳng vào ô trên bàn, mỗi bàn một nền và vật chủ đề. Có người chia bài áo kín (theo lời dặn mới hơn trong `dang-do/README.md`).
- C. Rồng Hổ, Baccarat chơi với máy: bàn toàn màn; đầu rồng, hổ gầm nhe nanh, mắt sáng không con ngươi; đổi con hổ cũ ở mọi chỗ, kể cả Rồng Biển Mây.
- D. Bắn cá: cá vào từ bốn phía, tản đều cả bể, 21-41 con trên màn; bốn bậc súng khác hẳn nhau; bảng cá mới. Luật, tỉ lệ trả giữ nguyên.
- E. Bàn đặt cửa: ô to, số người và tổng cược mỗi cửa (chỉ DEV), biển nổ hũ. Baccarat thêm sáu cửa phụ và Hòa 8:1 theo hệ số trong ảnh (tỉ lệ trả từng cửa ghi ở `PLAN.md`).
- Các bản vá ở `docs/cloud/dang-do/` đều đã gộp, chỉ còn để tra lại.

## Chủ dự án quyết ngày 25/12 (làm TRƯỚC mục "Sẵn sàng"; việc đụng chip, quyền phải có agent khác review)
**Phần dở của `ca-2412-1915` đã làm xong và gộp (ca `ca-2512-0515`, 25/12).** Việc 1, 2, 3, 4, 8 và trò Mậu Binh: đã test, ba agent khác người viết đã review, lỗi tìm ra đã sửa kèm test. Chi tiết ở "Đã xong". Việc 5 (nhân vật ba trò quay) bỏ theo yêu cầu mới.

1. Sâm Lốc: đưa vào game, không bỏ. Mức thưởng chỉnh được trên trang quản trị; mức mặc định hạ cho đến khi đo người chơi giỏi thu dưới 100%.
2. Đầu tư mô phỏng và hoa hồng nhiều tầng: làm tiếp. Giá trị và lãi từng gói chỉnh trên trang quản trị, mục này chỉ Chủ thấy (máy chủ cũng chỉ cho Chủ). CHỈ chip chơi: không nối với nạp, rút hay tiền thật.
3. Sao lưu: bản DEV cũng có sao lưu tự động. Bản thật: thử trên bản chép dữ liệu, ổn mới bật.
4. Ngưỡng 10 triệu: hệ số đếm điểm chỉnh được trên trang quản trị (mặc định 10); thêm ngưỡng tổng cả hệ thống mỗi 24 giờ.
5. Theo đề xuất: khóa hũ Tiến Lên, Đếm Lá; vẽ nhân vật mới cho Bụi Đỏ, Mỏ Vàng, Xưởng Kẹo; không làm "cân cửa"; chưa làm mã tin nhắn; chưa đưa game lên mạng; không tự dừng phiếu "bị chiếm"; giữ tên trong nhật ký cũ; không bù hạn mã khuyến mãi.
6. Tiền thật: chủ dự án cho biết luật sư đã trả lời bằng văn bản là được dùng tiền thật ở Curaçao. Văn bản chưa có trong kho, phạm vi (giấy phép nào, nhận người ở đâu) chưa kiểm được. Chưa làm thanh toán thật; giữ chip chơi.
7. Thêm quản trị ngay trên trang (mục Bảo vệ, chỉ Chủ): XONG 25/12. Còn để ý: một Chủ tự tạo tài khoản thứ hai để duyệt lệnh của mình thì chỉ có cảnh báo, không chặn.
8. Phân quyền kiểu ERP (chủ dự án giao 25/12): Chủ tự tạo, sửa vai trò và tick từng quyền (xem, sửa, duyệt) cho mỗi mục của trang quản trị; gán vai trò cho tài khoản. Máy chủ chặn theo đúng quyền đó (không chỉ ẩn nút), mục chưa khai quyền thì chỉ Chủ; chỉ Chủ chỉnh được phân quyền; bốn vai đang có giữ nguyên quyền làm mặc định; ghi nhật ký mọi lần đổi; agent khác review trước khi push.

## Chủ dự án giao thêm ngày 26/12 (làm TRƯỚC mục "Sẵn sàng")
- Casino Live: mỗi bàn một mức cược riêng (chủ dự án chốt). LÀM XONG DEV (ca `ca-2612-0515`, commit 1167ca7 và sau đó): máy chủ (`MUC_BAN` trong `live.js`, chỉ DEV truyền vào qua `server.js`) và giao diện (`BANL.muc` trong `g/live.js`) khớp, có test; chip dưới mức bàn bị khóa, chip hiện tại tự nhảy lên mức tối thiểu. CÒN: ô chỉnh mức từng bàn trong quản trị (hiện mức là hằng số), test giao diện cho việc khóa chip. (Hộp nhập tay đã kiểm mức tối thiểu, ca 0615.) Làm ở DEV, chỉnh được trong quản trị, LIVE giữ nguyên. Mức mặc định tự chọn, mỗi cửa: Xóc Đĩa 10-100.000; Sicbo 100-500.000; Roulette 100-1 triệu; Rồng Hổ 1.000-10 triệu; Baccarat 10.000-1 tỷ. Máy chủ chặn đúng mức, bộ lọc mức ở sảnh hiện lại. Làm sau khi xong điều kiện cược (cùng đụng chip).
- Điều kiện cược và trần rút chỉnh trong quản trị; chặn theo nước và bật/tắt hỏi ngày sinh trong quản trị; Điều khoản, Riêng tư dịch và sửa được; đo tải máy nghĩ có biểu đồ, nhiều cấp, cảnh báo, ước tính doanh thu.
- Chủ dự án chốt (26/12): thua sạch chip vẫn GIỮ điều kiện cược còn lại, không tự xóa.
- Khuyến mãi nạp, luật chủ dự án chốt lại (26/12, thay mọi cách hiểu trước). Làm sau khi review xong điều kiện cược (commit 38fb7dd):
  - Một lần nạp thỏa nhiều khuyến mãi thì người chơi nhận được tất cả. Điều kiện mỗi khuyến mãi = (tiền nạp + tiền thưởng của nó) x tỉ lệ (mặc định 1), ván thắng hay thua đều tính.
  - KHÔNG cộng dồn (mặc định): mỗi chip cược chỉ tính cho một khuyến mãi, nên tổng phải cược = tổng điều kiện của các khuyến mãi. Ví dụ nạp 10tr, thưởng 5tr, 3tr, 1tr: 15 + 13 + 11 = 39tr. Cược tính trước cho khuyến mãi có thưởng cao nhất; xong cái nào thì trả thưởng cái đó, rút được phần thưởng đó. Tiền nạp chỉ rút được khi xong hết.
  - CỘNG DỒN (quản trị bật và chọn khuyến mãi nào): chủ dự án chốt 26/12: tiền nạp tính một lần, cộng tổng tiền thưởng, ví dụ trên là 10 + 9 = 19tr.
  - Quản trị chỉnh tỉ lệ, cách tính, bật cộng dồn, chọn nhóm. Nạp không nhận khuyến mãi thì không có điều kiện này.
  - Chống bào khuyến mãi (chủ dự án yêu cầu rào mọi trường hợp):
    a. Một người đặt hai cửa đối nhau hay phủ gần hết cửa (roulette, sicbo, xóc đĩa...): chỉ tính phần thật sự chịu rủi ro.
    b. Nhiều tài khoản cùng ván đặt đối nhau, kể cả khác vùng, khác mạng, khác thiết bị, và kể cả lệch 30-70 rồi 70-30: soi gộp nhiều ván theo cặp và theo nhóm (tổng hai bên bù nhau, tỉ lệ ván chung đối nhau, cùng khuyến mãi), không chỉ từng ván. Nghi thì tạm không tính cược, giữ lệnh rút cho người duyệt, cảnh báo quản trị; không tự tịch thu vì người lạ có thể trùng ngẫu nhiên.
    c. Rút sớm ở hệ số sát 1, trò người giỏi thu trên 100% (Tiến Lên, Đếm Lá): tỉ lệ tính cược riêng từng trò, quản trị chỉnh.
    d. Trần cược mỗi ván khi còn điều kiện; nhiều tài khoản cùng nhận một khuyến mãi; nạp rồi hủy, hoàn; chuyển chip giữa tài khoản.
    e. Có test mô phỏng từng cách bào và đo cả tỉ lệ bắt nhầm người chơi thường. Agent khác review.
- Sự kiện lễ (26/12): Tết Tây, Tết Ta, Trung Thu, Noel, 30/4, 1/5, 2/9; quản trị thêm hình; hiện ở sảnh, popup, bảng quảng cáo, hàng chữ chạy trên đầu.
- Quảng cáo và popup chung cho trang (26/12): nhận hình động, video ngắn, gắn link; chọn hiện ở bảng, popup hay cả hai. Đang làm cùng phần sự kiện lễ.

## Chủ dự án chốt ngày 26/12 (khuyến mãi nạp, làm TRƯỚC mục "Sẵn sàng")
1. Nhớ thiết bị ngay cả khi xóa tài khoản (không cho nhận lại khuyến mãi). Người nhận khuyến mãi phải xác minh bằng số điện thoại. Cùng máy được dùng hai số điện thoại; lạm dụng thì cảnh cáo hai lần, lần ba khóa tài khoản.
2. Tỉ lệ 1 bị lợi dụng: tăng tỉ lệ thua trong các trò (nhà cái lời nhiều hơn), không giảm thưởng. Cần lưu ý tỉ lệ trả công khai trên trang phải được cập nhật cho đúng.
3. Chip nhận giữa lúc đang dở khuyến mãi (mua cửa hàng, quà): giữ đến khi xong hết. Đồng ý.
4. "Xác nhận bào": tiền nạp và tiền đã thắng rút được ngay, chỉ bỏ phần thưởng chưa trả. Cố tình làm ba lần thì khóa tài khoản.
Chủ dự án chốt tiếp (26/12): làm khung xác minh SĐT trên DEV; trên DEV tạm TẮT xác minh SĐT để test (có cờ, mặc định bật ở LIVE, LIVE chưa có nhà cung cấp thì khuyến mãi không mở); xác minh SĐT chỉ áp cho người NHẬN khuyến mãi, không áp cho mọi người chơi.
Chờ chủ dự án: nhà cung cấp SMS (tốn tiền, cần tài khoản dịch vụ, không tự làm), và phạm vi "tăng tỉ lệ thua" (toàn bộ trò hay chỉ người nhận khuyến mãi).

## Chủ dự án chốt (26/12, sau báo cáo cb849a1)
- Người bị khóa vì bào cố tình: GIỮ chip, KHÔNG rút được cho đến khi quản trị gỡ khóa. (Không làm kiểu "rút ngay".)
- Nhà cung cấp SMS: để chủ dự án tự xử khi lên LIVE; ở DEV mọi việc vẫn làm theo khung hiện có, không chọn nhà cung cấp.

## Ca `ca-2612-0515` (26/12, từ 05:15 UTC): ghi trước khi dừng
- Bước 1 (test): cả bộ 1.535/1.535 đạt ở commit 3e355d5.
- Bước 2 (nạp việc): làm mức cược Casino Live theo "Chủ dự án giao thêm ngày 26/12" ở DEV (máy chủ + giao diện + khóa chip dưới mức). Chưa làm: ô chỉnh mức từng bàn trong quản trị; hộp chip nhập tay chưa kiểm mức; test giao diện cho khóa chip.
- Bước 3 (giao diện): chưa soi ảnh chụp ở 3 cỡ màn; khóa chip chỉ có kiểm tra cú pháp và bộ test.
- Bước 4 (review độc lập): CHƯA. Mức cược đụng chip ở DEV, cần agent khác người viết review trước khi gộp.
- Bước 5 (test thiếu): đã thêm test máy chủ (`muc cuoc tung ban`) và test giao diện khớp máy chủ; chưa test khóa chip ở giao diện.
- Dừng vì hết lượt chạy của ca này, không vì bị chặn. Ca sau làm tiếp: review mức cược, ô quản trị, hộp chip nhập tay.

## Ca `ca-2612-0615` (26/12, từ 06:15 UTC): ghi trước khi dừng
- Bước 1 (test): `node --test` 1.535/1.535 đạt trên nhánh có 26c3100.
- Bước 2 (nạp việc): làm hộp "Tự đặt số chip" Casino Live nhận mức tối thiểu của bàn (26c3100). Chưa làm: ô chỉnh mức từng bàn trong quản trị; test giao diện khóa chip.
- Bước 3 (giao diện): chưa soi ảnh ở 3 cỡ màn (thay đổi chỉ là thông báo lỗi và số mặc định trong hộp).
- Bước 4 (review độc lập): CHƯA. Thay đổi chỉ ở giao diện, máy chủ vẫn chặn mức (`MUC_BAN`); cần agent khác review trước khi gộp vào `main`.
- Bước 5 (test thiếu): thêm `test/live-hopcuoc.test.js` (kiểm mã nguồn, không chạy trình duyệt).
- Dừng vì hết lượt chạy của ca này, không vì bị chặn. Ca sau: ô quản trị chỉnh mức từng bàn, test khóa chip ở giao diện, review 26c3100.

## Ca `ca-2612-0815` (26/12, từ 08:15 UTC)
Đã làm (DEV, chip chơi):
- Gộp `dung-hinh-local` (rồng mới, test chạy trên Windows) và các commit sự kiện lễ, quảng cáo video, khuyến mãi mà phiên khác đẩy lên trong lúc ca đang chạy.
- Mức cược Casino Live chỉnh trong quản trị (mục "Mức cược Live", chỉ Chủ đổi). Sửa ba lỗi giao diện khóa chip do review tìm ra.
- Chặn theo nước và bật/tắt hỏi ngày sinh trong quản trị (mặc định tắt cả hai).
- Sửa hai lỗi đo tải máy nghĩ: ba tài khoản gửi dồn làm hạ cấp máy cả trang; mở trang quản trị quét sổ làm đứng máy chủ.
- Nút Đồ hoạ ở bắn cá điện thoại dọc không còn thêm hàng.

Cần bạn biết:
- LIVE đổi một chỗ hiển thị: sảnh Casino Live hiện "10 - 1tỷ" và không khóa chip, khớp đúng máy chủ LIVE (trước đó giao diện lấy nhầm mức của DEV).
- Lá J Q K mới (không hình người) nằm trong `assets/`, nên lần đóng gói LIVE kế tiếp sẽ mang theo, dù chỉ định làm ở DEV.
- Có phiên khác đẩy lên nhánh làm việc mà không ghi trạng thái, làm ca này giao trùng việc sự kiện lễ (đã dừng agent trùng). Phiên làm tay nên ghi `trang-thai.sh`.
- Chặn nước chưa có tác dụng khi chạy thật (LIVE chưa có phần này, `dev.js` không chạy sau proxy).

Đã tự chọn: mức cược chốt lúc mở ván, ô tối thiểu 10 đến 10 triệu, tối đa không quá 1 tỷ; chặn nước đọc `CF-IPCountry` và trả 451, ngưỡng 18 tuổi, không lưu ngày sinh; tự hạ cấp máy mặc định mức nhẹ nhất và chỉ khi tải cao liên tục 60 giây.

Đã làm thêm cuối ca: header nước viết thường hoặc gửi hai lần vẫn chặn; bảng đo máy nghĩ không nhớ kết quả rỗng; dịch chữ ô ngày sinh, chặn nước (máy dịch); sửa hai lỗi bố cục (ô tối đa ở trang mức cược, chip đang chọn khuất ở Baccarat 375px).

Năm bước của luật:
1. Test, nhánh dở: đã gộp `dung-hinh-local` và nhánh làm việc; cả bộ đạt.
2. Nạp việc: làm mức cược trong quản trị, chặn nước, ngày sinh theo việc chủ dự án giao 26/12; sự kiện lễ do phiên khác làm.
3. Giao diện: soi Casino Live ba cỡ màn, đồ họa và 45 trò, trang quản trị mới.
4. Review bởi agent khác người viết: mức cược, máy nghĩ, đồ họa, chặn nước; không còn lỗi nặng.
5. Thêm test cho khóa chip, mức cược, chặn nước, máy nghĩ.

Còn lại: chờ bạn (tiền thật, nhà cung cấp SMS, điện thoại thật, diễn tập dữ liệu thật); hộp tự đặt chip dừng ở 10 triệu; phần sự kiện lễ của phiên khác ca này chưa review lại.

## Ca `ca-2612-1115` (26/12, từ 11:15 UTC)
Đã làm (DEV, chip chơi, trừ chỗ ghi LIVE):
- **Bầu Cua tự lắc** (việc chủ dự án chốt 26/12, ghi ở `viec-do.md` nên bị sót khỏi hàng chờ): nhà cái lắc sau 10 giây, bỏ nút Lắc; chưa đặt thì không trừ. LIVE giữ nút Lắc.
- Khuyến mãi nạp, review độc lập: thua sạch rồi nhận quà hay nạp thêm không rút được phần đang giữ; nạp hai lần phải còn đủ chip cho khoản đang nhận; đổi số điện thoại không trốn được lần bào.
- Điều khoản, Riêng tư: sửa được bản dịch từng tiếng trong quản trị. Sửa bản tiếng Việt thì bản dịch cũ hơn không đưa ra, phải lưu lại từng tiếng.
- Nạp rút giả lập, sự kiện lễ, quảng cáo, mức cược Live, trang quản trị: review, sửa lỗi nhỏ (bấm lưu hai lần gửi hai lệnh, ngày kết thúc lễ, đếm lượt bấm). Nhật ký mã khuyến mãi có "Xem thêm".
- Hộp tự đặt chip Casino Live nhận tới mức tối đa của bàn (DEV).
- Bố cục (có cả LIVE): Sicbo, Hai Nhịp, Xóc Đĩa, Bánh Xe, Kho Ngọc, câu kết quả Casino Live ở điện thoại ngang.
- Bản dịch: thêm 25 câu thiếu, bỏ câu thừa (máy dịch).

Đã tự chọn: người chơi tự hủy lệnh rút thì sổ ghi "(người chơi)" thay cho tên, dòng cũ giữ nguyên; đồng hồ Bầu Cua 10 giây, đếm lại khi thẻ ẩn hoặc đang chờ máy chủ, không tự lặp cược; khách chưa đăng nhập bấm quảng cáo tối đa tính 10 lượt mỗi giờ mỗi mạng.

Năm bước của luật:
1. Test, nhánh dở: cả bộ 1.646/1.646 đạt; sau đó chỉ sửa thêm `datk.js` (nhịp đồng hồ Bầu Cua không bị báo nhầm là máy chơi hộ), chạy lại các test liên quan đều đạt. Không có nhánh bàn giao mới.
2. Nạp việc: đối chiếu mọi `yeu-cau-*.md` và mục chủ dự án giao với mã; ra Bầu Cua, bản dịch văn bản, hộp chip, nhật ký, đã làm hết.
3. Giao diện: 45 trò và mọi trang quản trị ở ba cỡ màn; Casino Live chơi hết ván 20 lượt, LIVE và DEV, chip khớp.
4. Review bởi agent khác người viết cho mọi phần đụng chip.
5. Thêm test cho từng lỗi; sửa hai test phụ thuộc tốc độ máy; tài liệu theo mã.

Để ý: lạm dụng nhiều tài khoản được nhắc một lần rồi mới cảnh cáo hai lần, khóa ở lần ba (tức lần vi phạm thứ tư). Nếu muốn bỏ lần nhắc đầu thì báo.
Còn lại: chờ bạn (tiền thật, SMS, điện thoại thật, dữ liệu thật; Xóc Đĩa, Sicbo có tự lắc như Bầu Cua không); máy nghĩ chưa đo Phỏm cấp 4-5 và Liêng.

## Ca `ca-2712-0015` (rạng sáng 27/12 giờ VN, từ 17:15 UTC 26/12)
Đã làm:
- **Gói LIVE bỏ hẳn mã ép bài** (yêu cầu ở `yeu-cau-may-choi.md` phần B còn sót): `dong-goi.js` cắt các đoạn có dấu `/*{DEV*/` trong `choi.js`, `quantri.js`; còn sót thì không đóng gói. DEV không đổi. Agent khác đã review và diễn tập.
- Khuyến mãi nạp (DEV): hoàn đơn mua trước lúc nhận khuyến mãi từng làm rút được tiền nạp đang giữ; đã sửa.
- Bầu Cua (DEV): không còn tự lắc khi cảnh Xem thử che màn.
- Bố cục: sảnh, Lô Tô, Thuyền Vượt Sóng (có cả LIVE); Phỏm, Sicbo, Bánh Xe (chỉ DEV).
- Hai câu thiếu bản dịch, tài liệu theo mã, lệnh thử khôi phục báo tiếng Việt khi bản sao hỏng.
- Đo máy Phỏm cấp 3 đến 5: cấp 5 tốn khoảng 600 lần CPU mà chưa chứng minh được mạnh hơn cấp 3, nên giữ cấp 3 (`docs/do-tai-may-nghi.md`).

Năm bước của luật:
1. Test, nhánh dở: cả bộ 1.652/1.652 đạt ở 2f1353a; sau đó chỉ đổi một dòng CSS và tài liệu. Không có nhánh bàn giao mới.
2. Nạp việc: đối chiếu tài liệu yêu cầu với mã; ra việc gỡ mã ép bài, đã làm. Phần còn lại ở "Chờ bạn".
3. Giao diện: 45 trò ở ba cỡ màn trên DEV, 8 trò chơi hết ván; các trò khác mới xem màn đầu.
4. Review độc lập: hai commit cuối của ca trước, phần gỡ mã ép bài, các sửa đụng chip. Diễn tập gói LIVE bằng dữ liệu giả: 45 trò, tắt ngang, sao lưu, khôi phục, chuyển cờ giữ chip, phân quyền; tổng chip khớp.
5. Thêm test cho từng lỗi.
Còn lại, không tự làm được: mục "Chờ bạn", dữ liệu thật, điện thoại thật. Phỏm đo chính xác hơn cần 4 đến 5 giờ CPU, chưa đáng.

## Ca `ca-2712-1015` (27/12, từ 03:15 UTC)
Ca `ca-2712-0515` trước đó bị ngắt lúc 23:16 UTC, không đẩy gì; các việc nó đang làm đã làm lại ở ca này.

Đã làm:
- **Khuyến mãi nạp (DEV, đụng chip, agent khác review):** hoàn đơn mua lúc đang giữ từng trừ oan phần rút được; mua gói lúc mẻ cá còn mở từng lọt phần giữ; ván bị giữ vì nghi nay tính theo luật lúc chơi; nạp ngày cuối, qua nửa đêm vẫn thấy ô nhận.
- **Quyền (có cả LIVE):** quản trị vừa bị đuổi hay hạ vai từng vẫn đổi được tỉ lệ trả bằng lệnh đang chờ tính. Nay kiểm lại quyền đúng lúc ghi. Rà 270 đường API theo mọi vai: không đường nào thiếu chặn.
- **Chạm đôi để bỏ qua hoạt cảnh (có cả LIVE):** từng tự đặt luôn ván mới ở Keno, Thần Tài, Kho Ngọc, Rương, Hai Nhịp. Nay chạm sau trong 350 mili giây không tính.
- Bắn cá: đóng rồi mở lại ngay không còn hiện mẻ cũ.
- Dọn chi tiết ván và báo lỗi quá 30 ngày mỗi giờ (có cả LIVE), đúng như Chính sách riêng tư ghi.
- Trang quản trị và trang phụ (DEV): khoảng ngày sai không làm kẹt trang, không mất chữ đang gõ, hết phiên báo rõ, vai chỉ xem không thấy nút lưu, có câu "Đã lưu", thêm nhãn ô nhập.
- Bản dịch 17 tiếng: đảo vế số, giá trị tỷ, chữ lẫn, tên nút sai trong Điều khoản, thiếu câu (máy dịch, chưa có người bản ngữ xem).

- Bảng "Tự quay" ở Cao Bồi, Mỏ Vàng, Rồng Biển, Xưởng Kẹo (có cả LIVE): sảnh đã cuộn thì bảng từng nằm ngoài màn, bấm không thấy gì. Đã sửa.
- Đổi trò lúc mạng chậm: ô Chip không còn hiện số cũ. Phỏm (DEV) hiện lại câu "Không đủ chip".

Năm bước của luật:
1. Test, nhánh dở: cả bộ đạt ở mỗi đợt đẩy (đầu ca 1.652, cuối ca 1.672). Không có nhánh bàn giao mới.
2. Nạp việc: nhận lại việc ca bị ngắt; thử các luồng chưa ai bấm (bàn VIP, bàn bài DEV, vụ nghi bào, popup lễ, so kỳ).
3. Giao diện: đủ 45 trò chơi hết ván ở ba cỡ màn trên DEV, có đóng, tải lại giữa ván, hết chip, mạng chậm; gói LIVE thử chạm đôi, tự quay, hai tab, xoay màn với cờ giữ chip tắt và bật.
4. Review bởi agent khác người viết: khuyến mãi nạp (trộn ngẫu nhiên hơn 80.000 bước không lệch), quyền, giao diện; lỗi tìm ra đã sửa.
5. Thêm test cho từng lỗi, trừ bắn cá mở lại, lộ thưởng Cào Thẻ và chữ nháp quảng cáo (đã thử bằng trình duyệt).
Còn lại, không tự làm được: mục "Chờ bạn", dữ liệu thật, điện thoại thật, người bản ngữ xem bản dịch. Nhỏ, chưa làm: Liêng còn 10 đến 19 chip bấm Chia thì máy chủ từ chối đúng nhưng trình duyệt ghi lỗi đỏ.
Chạy cả bộ test nhanh: mỗi tệp một tiến trình, bốn làn, tệp lâu chạy trước thì khoảng 7 phút thay vì 17.

## Ca `ca-2712-1615` (27/12, từ 09:15 UTC)
Đã làm:
- **Chạm đôi để bỏ qua hoạt cảnh (có cả LIVE):** ở Poker Đổi Bài, Xì Dách, cú chạm sau từng bấm trúng Đổi, Rút nên mất ván ngoài ý. Đã sửa cho mọi trò có hoạt cảnh khóa bàn. Mậu Binh chưa nhận Chốt trong giây đầu khi bài còn đang chia.
- **Sao lưu (có cả LIVE):** bản chép tay bị ngắt giữa chừng không còn được tính là bản tốt; nhật ký đứt thì bản cũ chắc chắn đã đứt mới bị bỏ, bản liền mạch luôn được giữ; tắt máy giữa lúc chép sang thư mục thứ hai thì mở lại chép bù.
- **Chống dò mật khẩu (có cả LIVE):** gọi dồn từ hàng vạn mạng không còn xóa được bộ đếm đăng nhập sai. Sau proxy, khách ghi dạng `::ffff:` không còn bị gộp chung một mạng.
- **Hoa hồng, đầu tư, cửa hàng (DEV):** mở lại máy không trả bù hoa hồng ngày đã chốt; hoa hồng chờ lớn hơn trần ngày thì nhận dần; đổi người giới thiệu không trả thưởng quản lý hai lần; hợp đồng của tài khoản đã xóa không chiếm trần nợ; không giao đơn cho tài khoản đang bị khóa.
- Dọn dữ liệu 30 ngày không còn làm kẹt ván máy đang nghĩ dở; tên ảnh đại diện không bị số chip ghi đè; Liêng thiếu chip báo tại chỗ; giới hạn thua dựng lại không tính nổ hũ Casino Live.
- Sửa các câu tài liệu lệch mã (`HUONG-DAN.md`, `README.md`, `viec-can-lam.md`, `hieu-nang.md`, `viec-do.md`).

Cần bạn biết: `node server.js --sao-luu` nay từ chối khi ổ trống ít hơn hai lần cỡ dữ liệu cộng 200 MB (trước đây vẫn cố chép). Nên chạy `--thu-khoi-phuc` với các bản chép tay cũ một lần, vì đèn Sao lưu chỉ đọc tên tệp.

Đã tự chọn: bộ đếm giới hạn chia ngăn theo loại khóa, mỗi ngăn tối đa 20.000; trong đúng ngày đổi người giới thiệu thì người cũ có thể nhận thiếu thưởng quản lý, không bao giờ thừa.

Năm bước của luật:
1. Test, nhánh dở: đầu ca đạt 1.662/1.662; cuối ca 1.677/1.677. Không có nhánh bàn giao mới.
2. Nạp việc: đối chiếu mọi tài liệu yêu cầu với mã; không còn việc chủ dự án giao mà chưa làm, ngoài mục "Chờ bạn".
3. Giao diện: Chromium cỡ điện thoại, chạm đôi ở 28 trò, cờ giữ chip tắt và bật. Không soi lại đủ ba cỡ màn vì ca này không đổi bố cục.
4. Review bởi agent khác người viết: hai commit cuối ca trước, chip ngoài ván, sao lưu và khôi phục, 14 trò bài nhiều bước (mô phỏng hàng nghìn ván mỗi trò, không thấy lỗi), rồi mọi bản sửa của ca này.
5. Thêm test cho từng lỗi.
Còn lại, không tự làm được: mục "Chờ bạn", dữ liệu thật, điện thoại thật, Windows, người bản ngữ xem bản dịch.

## Ca `ca-2712-2115` (27/12, từ 14:15 UTC)
Đã làm:
- **Nặn bát (có cả LIVE):** đang nặn mà chạm một lần ra ngoài bát thì Tài Xỉu tự đặt luôn ván mới, Bầu Cua đặt thêm chip vào cửa. Đã sửa.
- **Giảm chuyển động (có cả LIVE):** chạm đôi từng rút hai lá, đoán hai lần, đi hai sóng ở Xì Dách, Cao Thấp, Thuyền. Nay trong 350 mili giây chỉ tính một lần. Giữ Enter ở Mậu Binh không còn tự Chốt.
- **Hoa hồng (DEV, đụng chip):** đổi người giới thiệu thì người mới từng được trả cả phần cược trước lúc gắn (hôm qua và hôm nay). Nay chỉ tính từ lúc gắn, mọi tầng.
- **Khuyến mãi nạp (DEV, đụng chip):** xóa tài khoản lúc đang dở thì thưởng không còn rơi vào ví đã xóa; quản trị sửa khuyến mãi ngay trước lúc người chơi bấm nhận thì báo xem lại; trang Nạp không còn ghi "Rút vẫn được" khi chip còn bị giữ.
- **Sao lưu (có cả LIVE):** bản mang giờ tương lai (đồng hồ máy từng sai) không đẩy bản tốt ra; bản chính hỏng thì vẫn chép bù sang thư mục thứ hai.
- **Casino Live (có cả LIVE):** chạm đôi "Mang vào bàn" hay ô bàn ở sảnh từng đặt cược ngoài ý; "Đặt lại" chạm đôi hoặc giữ Enter từng đặt nhiều lần; bấm Xóa lúc lệnh đặt đang gửi từng không có tác dụng; đặt ngay sau khi Xóa thì mạng chậm bị mất lệnh; rớt mạng qua ván mới thì "Đặt lại" ra cược cũ hơn. Đã sửa hết. Bàn VIP (DEV) tự nối lại khi máy chủ từ chối.
- **Trang cũ ghi đè cái mới (DEV):** gói chip vừa đổi giá thì báo xem lại chứ không bán theo giá mới; hai quản trị cùng sửa gói chip, bộ mã, mức phát, nước marketing thì trang cũ bị từ chối, không bật lại thứ vừa tắt; nhân viên lưu phiếu hỗ trợ khi khách vừa viết thêm thì phải đọc lại. Gửi lại cùng một yêu cầu hỗ trợ hay cùng một gói đầu tư do mất mạng thì không thành hai.
- **Bàn phím (có cả LIVE):** nút vừa bấm giữ focus sau khi màn vẽ lại; Esc lúc mở bảng Tự quay, Tự bắn, Cẩm nang chỉ đóng bảng; Enter hay phím cách bỏ qua được hoạt cảnh ở mọi trò. Hình thú trên nút Đua Thú không còn méo lúc vừa mở. Tự quay dừng khi ẩn trang, như Thả Bi và Poker.
- Số triệu, tỷ ở danh sách người chơi Casino Live dịch đủ 17 tiếng. Ô số dư ở Baccarat, Rồng Hổ, Đua Thú, bắn cá đúng khi đổi trò lúc mạng chậm. Proxy ghi địa chỉ kèm cổng vẫn đếm là một mạng.

Năm bước của luật:
1. Test, nhánh dở: đầu ca đạt 1.677/1.677, sau hai đợt sửa 1.686/1.686. Không có nhánh bàn giao mới.
2. Nạp việc: theo kế hoạch 28 đến 30/12, soát bản dịch còn thiếu (xong); đo tải lại (`hieu-nang.md`): 300 người không lỗi, chip khớp; 200 người cùng đánh Tiến Lên, Đếm Lá trên LIVE bật cờ giữ chip vẫn quá tải như đã biết.
3. Giao diện: 45 trò mở màn đầu trên LIVE và DEV ở ba cỡ màn, không lỗi console, không tràn; thử chạm, chuột, bàn phím, kéo bát bằng Chromium.
4. Review bởi agent khác người viết, hai vòng: ba phần của ca trước, khuyến mãi nạp, Casino Live, cửa hàng và hỗ trợ, bàn phím và tự quay; rồi chính bản vá của ca này (mô phỏng hoa hồng 400 kịch bản, 0 sai sau khi sửa ca hiếm review tìm ra).
5. Thêm test cho từng lỗi, trừ ô số dư khi đổi trò và số tiền ở ghế Casino Live (thử bằng trình duyệt hoặc hàm dịch).

Để ý, chưa sửa: nhật ký bị sửa lén đúng dòng cuối thì các bản sao sau đó không tự dọn (mỗi lần đều có cảnh báo, không mất bản tốt); 10 mạng cùng gõ sai có thể khóa đăng nhập một người chơi 15 phút.

## Ca `ca-2812-0315` (28/12, từ 20:15 UTC 27/12)
Đã làm:
- **Casino Live (có cả LIVE, đụng chip):** mạng rớt đúng lúc đang đặt rồi nối lại ở ván sau thì cược chạm thêm của ván cũ từng tự đặt sang ván mới; bấm Xóa rồi đóng bàn ngay, hay rớt mạng, thì lệnh Xóa từng bị mất và cược vẫn chạy. Đã sửa.
- **Đăng nhập (có cả LIVE):** người lạ gõ sai liên tục không còn khóa được tài khoản người chơi ở mạng họ vẫn dùng.
- **Sao lưu (có cả LIVE):** nhật ký bị sửa đúng dòng cuối thì các bản sao sau đó không còn dồn lại mãi.
- **Trang quản trị cũ ghi đè cái mới (DEV, đụng chip):** thêm chỗ kiểm cho mức nạp rút, điều kiện cược, luật khuyến mãi nạp, tài khoản nhận giả, mức phát đã hẹn, phiếu và mẫu trả lời hỗ trợ (cả nút "Tôi nhận"), nhân viên phụ trách VIP.
- Rút và chuyển giả lập (DEV): máy chủ báo lỗi 5xx rồi bấm lại thì không thành hai lệnh.
- **Mở sảnh (có cả LIVE):** bớt 113 KB phông Hindi tải thừa cho mọi người mới; tính cỡ tên trò một lượt thay vì từng ô (`hieu-nang.md`).
- Đóng bàn Casino Live bằng bàn phím thì focus về đúng ô bàn. Sửa vài câu tài liệu lệch mã.

Năm bước của luật:
1. Test, nhánh dở: đầu ca đạt 1.686/1.686; cuối ca 1.693/1.693. Không có nhánh bàn giao mới.
2. Nạp việc: đối chiếu lại mọi tài liệu yêu cầu với mã; không còn việc chủ dự án giao mà chưa làm, ngoài mục "Chờ bạn".
3. Giao diện: đo tốc độ mở sảnh LIVE, có giả CPU yếu; sảnh ở ba cỡ màn; Casino Live với mạng chậm, rớt; giữ Enter ở 13 trò. Không mở lại đủ 45 trò vì ca này không đổi bố cục trong trò.
4. Review bởi agent khác người viết: ba commit cuối của ca trước, năm tệp máy chủ LIVE kèm diễn tập gói LIVE (tắt ngang, sao lưu, khôi phục, chip khớp), rồi chính bản vá của ca này. Review bản vá tìm ra lỗi mới (có lỗi làm máy chủ không mở được khi dữ liệu lệch), đã sửa hết trước khi đẩy.
5. Thêm test cho từng lỗi, trừ Xóa khi nối lại cùng ván, khóa chống gửi trùng khi lỗi 5xx và phông (thử bằng trình duyệt hoặc đọc mã).

Để ý, chưa làm: tách bảng tiếng Anh (chỉ bớt khoảng 1% dung lượng, không đáng đổi thứ tự nạp) và tải muộn `g/luoi.js` (việc lớn, chưa chắc nhanh hơn); người ở mạng mới hoặc 4G đổi địa chỉ vẫn có thể bị khóa đăng nhập 15 phút.

## Ca `ca-2812-0015` (28/12, từ 00:15 UTC)
Đã làm:
- **Ô chạm 40px (có cả LIVE):** nhãn Nặn bát, "Chia nhanh", "Luật chơi", nút Đặt lại/Xóa, mũi tên chip và tab Sicbo ở Casino Live, chấm banner sảnh, thẻ BẢN DEV.
- **Rút, chuyển giả lập (DEV):** máy chủ báo bận (429) thì giữ khóa chống gửi trùng. Agent Opus review: đạt.
- Test sổ cái `vi.test.js` hết chập chờn (Xì Dách chia ra hòa ngay thì không có dòng sổ).

Năm bước của luật:
1. Test, nhánh dở: cả bộ đạt ở f9f1e35; sau khi sửa giao diện chạy lại 1.702/1.703, một test chập chờn đã sửa, rồi chạy lại nhóm Live, Xóc Đĩa, gói LIVE, sổ cái 97/97. Không có nhánh bàn giao mới.
2. Nạp việc: `main` không đổi từ ca trước, không có yêu cầu mới trong kho.
3. Giao diện: đo vùng chạm mọi trò ở 360x640, 375x667 (LIVE và DEV); Casino Live chỉ đo trên LIVE.
4. Review bởi agent khác người viết: f9f1e35, 8307bdc..12ebc0b, trò Liêng (thử trên trình duyệt), bản sửa của ca này. Không thấy lỗi chắc chắn.
5. Test: sửa test chập chờn; chưa có test trang cho nhánh 429.

Còn lại, chưa làm: ô số Roulette Live cao khoảng 22px ở màn dọc 360px (muốn đủ 40px phải đổi bố cục); trang Chuyển giả lập vẫn báo "Đã chuyển" khi máy chủ nói lệnh đã gửi từ trước. Cuối ca thấy phiên `dem-2712` đã đẩy "tăng tỉ lệ thua" (16ba28b, DEV, tắt) và đang làm tiếp cùng việc nạp giả lập mới: ca này không đụng và chưa review hai phần đó.

## Sẵn sàng (làm từ trên xuống)
**Ca `ca-2612-0115` (rạng sáng 26/12), đã push:**
- Ô Keno, lá Phỏm và Mậu Binh, ô Leo Tháp chạm được từ 40px. Mậu Binh vào "Bàn bài" DEV. 132 chuỗi dịch còn thiếu (máy dịch). Chữ tràn ở máy tính, điện thoại ngang.
- Chip, đã review độc lập: hoàn đơn khi chip còn trong ván dở hoặc gói đầu tư; sửa sự kiện nhiều mức thì nhận thưởng hai lần; đổi người giới thiệu thì thưởng mốc trả hai lần; bộ soi ghi oan ván nhiều bước; sổ cái qua nửa đêm; form sửa sự kiện cũ làm mất các mức.
- Bảo mật, đã review độc lập: hai đường làm máy chủ đứng (bộ soi ván Sâm và ván bắn cá, ghi lỗi trang), thiếu lọc ở Bàn bài, lộ tên ở hai mục quản trị.

Năm bước của luật trước khi dừng:
1. Test, nhánh dở: cả bộ 1.459/1.459 đạt; không có nhánh bàn giao mới.
2. Nạp việc: đối chiếu tài liệu với mã; làm Mậu Binh ở Bàn bài, test LIVE bật cờ, đo tải (`live-may-chu-giu-chip.md`).
3. Giao diện: soi 45 trò LIVE và DEV ở ba cỡ màn, 17 thứ tiếng ở máy tính và điện thoại ngang, bàn Casino Live.
4. Review bởi agent khác người viết cho mọi phần đụng chip, quyền, bảo mật; rà thêm đường chip và mọi đường API.
5. Thêm test chỗ thiếu; tài liệu theo mã.
Chưa làm: tính năng mới chỉ nằm trong đề xuất (nhóm người chơi, thử hai nhóm ở `thieu-gi-de-van-hanh.md` 2.11; số phiên bản riêng từng trò ở 2.2), chờ chủ dự án muốn thì làm. DEV điện thoại ngang: thanh "Thử kết quả" đẩy hàng nút Tiến Lên xuống, phải cuộn.

Còn lại cần chủ dự án hoặc máy thật: "Chờ bạn", tiền thật, đưa lên mạng, diễn tập trên dữ liệu thật, điện thoại thật. 

## Kế hoạch tới hạn 03/01/2027
- 26-27/12: hết việc A-F, chạy cả bộ test, soi 45 trò ở ba cỡ màn.
- 28-30/12: đo tải, tốc độ tải trang, soát bản dịch còn thiếu; review phần gộp nạp/rút giả lập chưa có người khác xem.
- 31/12-02/01: diễn tập máy chủ giữ chip trên bản chép dữ liệu thật (cần chủ dự án), thử điện thoại thật (cần máy), đóng gói LIVE.
- Ngoài hạn, chờ chủ dự án: tiền thật (ý kiến luật sư có chữ ký, tên công ty, số giấy phép CGA); đưa game lên mạng.

## Chờ bạn
Đã trả lời (sáng 26/12), không cần hỏi lại:
- Tài khoản duyệt: làm theo hướng dẫn trong quản trị, mục Bảo vệ; giữ ở người khác, không tự giữ cả hai.
- Văn bản luật sư: cần ý kiến có chữ ký, chi tiết theo danh sách đã gửi. Để bạn tự hỏi luật sư.
- Tên "Mỏ Vàng Chuột Chũi": không đổi.
- Mức cược Casino Live: đặt riêng từng bàn, chỉnh trong quản trị.
- Điều kiện cược và trần rút tiền thưởng: có, chỉnh trong quản trị.
- Ngày sinh: không hỏi; chặn theo nước và bật/tắt hỏi ngày sinh đều làm trong quản trị.
- Dịch Điều khoản, Riêng tư: có, chỉnh trong quản trị.
- Đo tải máy nghĩ: cần biểu đồ, đo chuyên nghiệp, nhiều cấp, cảnh báo quản trị và ước tính doanh thu giảm để bạn chọn; không tự quyết.

Câu mới hoặc còn mở (27/12):
1. "Tăng tỉ lệ thua": áp cho mọi người chơi hay chỉ người đang nhận khuyến mãi?
2. Lạm dụng khuyến mãi: bạn chốt cảnh cáo hai lần, lần ba khóa; mã đang nhắc một lần trước, nên khóa ở lần thứ tư. Bỏ lần nhắc không?
3. Một người đổi số điện thoại rồi nhận khuyến mãi khác thì chiếm cả hai chỗ của máy, người nhà bị từ chối và bị ghi nghi. Giữ vậy hay tính theo người?
4. Quản trị trừ chip tay khi khách đang dở khuyến mãi: trừ vào phần rút được trước hay phần đang giữ trước? Hiện phần rút được không giảm.
5. Casino Live: mức tối đa đang tính trên tổng một ván, không phải từng cửa. Đồng ý không?
6. Xóc Đĩa, Sicbo có tự lắc như Bầu Cua không?
7. Nhịp bắn cá: 17-42 hay 3-8 viên mỗi giây?
8. Máy Liêng hiện không tự học để giữ tỉ lệ trả đã đo. Bạn từng yêu cầu mọi trò đều học: có làm cho Liêng không?
9. Khuyến mãi nạp: đặt nhiều cửa khác nhau mà ván ra huề (vd Bầu Cua hai con) thì không tính cược, đúng câu "Hòa không tính" trên trang. Vì vậy người đặt hai cửa chỉ được tính khoảng 57 trên 200 chip, phải chơi lâu hơn. Giữ vậy hay tính phần rủi ro thật (khoảng 103)?
10. Đang dở khuyến mãi mà đổi điểm lấy ít chip thì phát sinh điều kiện hệ số 5, khóa luôn cả thưởng đã xong cho tới khi xong hết. Trái với câu bạn chốt "xong cái nào rút được phần thưởng đó". Đề xuất: quà nhận giữa chừng không khóa thưởng đã xong. Đồng ý không?
11. Máy đã đủ hai người nhận khuyến mãi: người thứ ba vẫn thấy ô nhập số điện thoại, nhập vào thì bị nhắc rồi cảnh cáo. Đề xuất ghi rõ cảnh báo trước ô đó. Đồng ý không?
12. Chính sách riêng tư (phần DEV) chưa khớp mã: lịch sử nhận khuyến mãi ghi giữ một năm nhưng mã giữ mãi; chưa kể yêu cầu khôi phục tài khoản và việc máy tự khóa khi lạm dụng khuyến mãi. Sửa câu chữ hay sửa mã? Nên hỏi luật sư cùng lúc.
13. Vai Quản lý, Kế toán thấy địa chỉ mạng đăng nhập của mọi quản trị trong Nhật ký, kể cả Chủ. Có che không?
14. Tiến Lên: câu luật "Bộ cùng loại lớn hơn chặt bộ nhỏ" dễ hiểu là 4 đôi thông chặt được 3 đôi thông, nhưng mã không cho. Đề xuất giữ luật, thêm chữ "cùng số lá" vào câu. Đồng ý không, hay cho chặt được (phải đo lại máy)?
15. Người đang dở khuyến mãi (hay còn điều kiện hệ số 5) mà tự khóa đặt cược thì tiền nạp kẹt tới hết hạn khóa; khóa vĩnh viễn thì kẹt luôn, quản trị cũng chưa có nút gỡ. Đề xuất: cho họ bấm "Bỏ khuyến mãi để rút", chỉ mất phần thưởng chưa trả. Đồng ý không?
16. Khách chuyển khoản trong ngày cuối của khuyến mãi, nhân viên cộng sau nửa đêm thì mất khuyến mãi. Đề xuất tính theo giờ khách chuyển. Đồng ý không?
17. Bốn bàn chung mới (Tài Xỉu, Bầu Cua, Đua Thú, Lô Tô) trả theo mức chung cho cả người đang bị giảm tỉ lệ vì khuyến mãi nạp, trong khi 5 bàn đợt 1 có áp mức giảm: người đó sang bốn bàn này là tránh được. Áp mức giảm như đợt 1, hay không cho tính điều kiện cược ở bốn bàn này?
18. (Đã làm 30/12, chủ dự án giao) Phòng chung còn ghế máy: từ hai người thật thì chỉ ăn chip của nhau. Xem mục "Phòng chung: tiền ván" ở đầu tệp.
19. (Đã làm 30/12, chủ dự án giao) Phòng Liêng nhiều người, tính theo số cược thật.

Còn lại, chờ bạn lúc làm đến nơi: diễn tập trên dữ liệu thật, điện thoại thật, và mọi việc LIVE.

## Ghi chú kỹ thuật (không cần trả lời)
- Công bằng và giới hạn chưa phủ: Casino Live (người chơi chỉ kiểm được hạt của mình nằm trong hạt chung của bàn, không kiểm được hạt người khác là thật, nên chưa loại được việc máy chủ tự thêm hạt để chọn kết quả; muốn loại phải dùng nguồn ngẫu nhiên công khai bên ngoài), ván khách chưa đăng nhập (rút ở trình duyệt, không bị chặn). Hạt bí mật nằm trong cơ sở dữ liệu nên ai mở được tệp đó thì đọc được; muốn giấu cả với quản trị phải tách dịch vụ rút số.
- Duyệt hai người (DEV): một người giữ cả hai tài khoản thì bước duyệt mất tác dụng. Chi tiết: `docs/phong-thu.md`.
- Sâm Lốc: máy mô phỏng giỏi nhất thu 98,1% ±1,5 (6.016 ván, hai hạt độc lập) ở hệ số x2,2 / x2,4, nên mặc định hạ xuống x2,1 / x2,3, khoảng 95%; người đánh đơn giản khoảng 83%. Đo lại ở x2,1 / x2,3: 92,8% ±2,9 (1.316 ván, hạt khác). Máy đó là cận dưới của người giỏi thật, chưa chứng minh được cận trên. Quản trị chỉnh cao nhất 98%.
- Tiến Lên, Đếm Lá: số đo ở mục "Đo máy bài"; khóa hũ bằng `CAM_HU` ở `g/tile.js`.
- "15 trò làm trước" đã đủ (Săn Thủy Quái xong 25/12). Tổng 45 trò.

## Đã xong
- 25/12 (ca-2512-1016), đã push nhánh làm việc; phần đụng chip, quyền đều có agent khác review:
  - **A đến F:** lông má hổ mềm hơn, hổ mới ở mọi chỗ còn sót; bàn Phỏm làm lại; chữ "Chặt!"; Cao Thấp có lịch sử và bảng hệ số; Baccarat, Rồng Hổ có Hoàn tác, Gấp đôi; sảnh Live tìm bàn không dấu.
  - **Review bù:** nạp rút giả lập và cam kết Casino Live (hai phần trước đây CHƯA ai review), cửa hàng, đại lý, hỗ trợ; lỗi tìm ra đã sửa kèm test (hoàn đơn khi chip còn ở Live, lọt số thẻ vào sổ hỗ trợ, báo "không khớp" oan).
  - **Việc mới làm thêm:** cấp máy 1 đến 5 cho Sâm Lốc; chép sao lưu sang thư mục thứ hai (tắt sẵn); khiếu nại ván trên biên lai; tự ngừng trò trả lệch (DEV, tắt sẵn); `docs/luat-va-toan.md`; số đo tốc độ; sửa câu luật lệch mã (Phỏm, Xì Dách, Trung Thu) và mức gốc Trung Thu 95,2544%.
  - Soi 45 trò ở ba cỡ màn (LIVE và DEV): không lỗi JS. Còn vài nút dưới 40px phải đổi thiết kế mới sửa được (ô Keno, lá bài Phỏm và Mậu Binh, ô Leo Tháp). Chưa thử máy thật; bản dịch mới là máy dịch.
- 25/12 (ca-2512-0515), đụng chip và quyền, đã review độc lập:
  - **Săn Thủy Quái** (vùng bắn cá thứ sáu), **Sâm Lốc** và **Mậu Binh** vào game (45 trò), đủ 17 thứ tiếng (dịch máy). Chip trừ, trả đúng một lần qua hàng trăm ván có gửi trùng và tắt máy chủ giữa chừng. Sửa sau review: tải lại trang lúc máy nghĩ nước cuối không còn báo sai "cập nhật ở nơi khác"; soi không báo oan ván dở giữ mức cũ, bắt thêm ba kiểu gian ở Sâm Lốc.
  - **Phân quyền:** bảy lỗi cũ đã sửa. Review lần hai tìm thêm và đã sửa: Kế toán, Quản lý xem được mã khuyến mãi đại lý còn dùng được; cảnh báo nới ngưỡng lần hai trong ngày không bật lại; hạ một Chủ khác không hỏi mật khẩu; tên vai như "Quản Iý", "Chủ (1)" vẫn tạo được.
  - **Casino Live, sảnh, trò quay, bắn cá, Rồng Hổ, Baccarat:** xem "Đợt hình và sảnh".
  - **Khác:** ngưỡng 24 giờ cả hệ thống và hệ số điểm, sao lưu DEV, captcha và mã khôi phục ở LIVE, gói đầu tư mô phỏng chỉnh được.
- 24/12 tối (ca-2412-1415), đã push: tên và chân dung máy người lớn ở Phỏm; trang Giới thiệu, Đầu tư, Trợ giúp, Cửa hàng, Nạp rút, Đại lý, quản trị hết tràn ngang và câu báo rõ; bố cục 42 trò ở 5 cỡ màn; bàn VIP hiện cam kết; biên lai không còn làm nghẽn máy chủ; báo cáo nặng chạy luồng phụ; báo cáo giữ chân; nhắc giờ chơi; câu dạy luật ở trò quay; cảnh trúng cửa hiếm; chip mỗi giây ở bắn cá; test và chống thổi số quảng cáo; soi bản LIVE từ gói đóng (42 trò mở và chơi được); biểu tượng trang.
- 24/12 tối, đụng chip và quyền, đã push sau review độc lập: ngưỡng 10 triệu tính chung chip tự vào ví và chip quản trị cộng; sự kiện phát chip tính vào hạn mức (phải khai tổng số suất); đơn của tài khoản đã xóa bị từ chối; phiếu khôi phục không bị người khác làm hỏng; Poker Đổi Bài và Liêng hết bị ghi nghi oan.
- 24/12 (cloud): thêm Liêng (`lieng`, `g/lieng.js`), máy chủ DEV chia và giữ chip, máy 5 cấp ở "Cấp máy (DEV)". Đo `node test/lieng-do.js` (1.000 mẫu mỗi tay, đủ 22.100 tay, cả 35 tổ hợp cấp ba ghế): người chơi biết ngưỡng máy và chọn nước lãi nhất thu về khoảng 90 đến 99,2%; cấp đang chạy (3) khoảng 93,7% (hai phép đo độc lập). Đây là đo mô phỏng có hạt cố định, không phải vét cạn bài ba máy. Đã review độc lập 24/12: chia, so, trừ, trả chip không lỗi; đã sửa 4 lỗi ghi nghi oan và thiếu chip. Chưa thử máy thật, bản dịch là máy dịch. Chưa có ép bài và ngồi ghế máy cho Liêng.
- 24/12 (cloud, đụng chip và quyền): gộp `claude/dung-hinh-local` (hình, phông `phong.js`, nạp, rút GIẢ LẬP và hạng VIP). Nạp, rút chỉ có ở DEV, không gọi cổng thanh toán, gói LIVE không chứa. Lúc gộp giữ phần chặt hơn: cộng tay, duyệt rút, tạo thẻ và nạp tự cộng đều đếm theo 24 giờ gần nhất, tính cả theo người nhận, chung với lệnh cộng của mọi quản trị. Sửa thêm: biên lai Casino Live lỗi khi có ván bàn VIP; người ngoài hỏi được cam kết của bàn VIP; lệnh chờ từ bản cũ bị từ chối sai lý do; trang quản trị ẩn nhầm liên kết nạp, rút với vai được xem. Dòng `datk.js` (thông đồng ở bàn VIP) đã xem lại, đúng. Phần gộp đã review độc lập 25/12.
- 24/12 (cloud): rà mã ví, sổ cái, phát chip, phân quyền, bắn cá: không thấy lỗi chip chắc chắn; sửa lỗi xóa tài khoản còn sót tên trong nhật ký mã đại lý và hỗ trợ (kèm test). Soi mọi trò bản DEV ở 375x667, 740x360, 1280x720: không lỗi console; sửa Bầu Cua, Poker, Bánh Xe ở điện thoại ngang, cuộn ngang và tiêu đề bị che ở màn hẹp. Chưa soi bản LIVE, chưa thử máy thật, chưa nghe âm thanh, chưa có người khác review.
- 24/12 (cloud): DEV Casino Live có cam kết băm, hạt khách, mở hạt sau ván và biên lai ở `/toi` (`congbang.js`, `dev/bienlai.js`; `live.js` chỉ thêm móc `cb`, LIVE không truyền). Luật trả giữ nguyên. Test trong `test/congbang.test.js`, thử Roulette trên trình duyệt 390px. Đã review độc lập 25/12.
- 24/12 (cloud): DEV công bằng và bảo vệ người chơi, trang `/toi`: cam kết băm trước ván và mở hạt sau ván (`congbang.js`), biên lai từ sổ cái (`dev/bienlai.js`), giới hạn cược/thời gian và tự khóa (`dev/gioihan.js`), tự ngừng nhận cược khi sổ chip lệch (`dev/cansoi.js`). Test `congbang`, `gioihan`, `cansoi`. Opus đã review 24/12, xem bên dưới.
- 24/12 (cloud): Opus review phần đụng chip của công bằng (trừ cam kết băm Casino Live, thêm sau), giới hạn, cân sổ (`choi.js`, `live.js`, `dev/cansoi.js`, `dev/gioihan.js`). Sửa ba lỗi, có test: giới hạn mỗi ván không tính cả mẻ bắn cá nên chia nhỏ loạt đạn là lách được; xóa cược Casino Live trước khi khóa vẫn bị tính vào tổng cược ngày; một lần soi sổ bị lỗi thoáng qua là việc soi theo nhịp tắt luôn. Không thấy lỗi: cùng hạt thì 31 trò ra cùng kết quả, số trả, dù chơi trò khác xen giữa (ba trò đánh bài với máy: chỉ bộ bài do hạt, nước máy nghĩ dùng số riêng); biên lai chỉ của mình; người chơi không tự làm ngừng cược được qua các đường đã thử. Dò báo nhầm: bật cân sổ cho mọi test DEV và chạy đủ `angian --van 150`, không lần nào báo nhầm.
- 24/12: DEV lấy lại mật khẩu không cần email/SMS (mã khôi phục, hoặc yêu cầu hỗ trợ do Chủ duyệt), `test/khoiphuc.test.js`. Đã review (24/12, agent Opus), xem "Đã tự chọn".
- 24/12: đăng ký chỉ tính tối đa 1 ngày chuỗi điểm danh khách tự khai; `PROXY=1` cho giới hạn theo IP khi đứng sau proxy cùng máy (chip, điểm khách khai vẫn nhận, chờ máy chủ giữ chip).
- 23/12 tối: gộp `ban-giao/ca-ngay-2312-bo-cuc`; soi mọi trò ở 375x667, 740x360, 1280x720 (hàng chờ việc 1), sửa nút khuất, bảng Poker tràn, cửa sổ Poker/Thần Tài/Kho Ngọc lệch trái trên desktop. Không có lỗi console.

- 23/12 tối: Tài Xỉu thêm nặn bát (bật bằng ô "Nặn bát"), lịch sử 17 ván, biển "Thắng lớn" khi lãi từ 20% số dư. Ô sảnh đã dùng xúc xắc mới (cảnh động).

- 23/12 tối: Xóc Đĩa thêm "Cược lại", "Gấp đôi" (chỉ xếp lại cửa đặt, chip vẫn trừ khi bấm Xóc; đã review bằng agent Opus, không thấy lỗi chip).

- 23/12 tối: cập nhật HUONG-DAN.md, README.md; rà bảo mật, vá 4 lỗi (nhận điểm lặp bằng ngày quay giả, ba lỗi 500), thêm test.

- 23/12 đêm: thêm trò Bài Cào (việc 5), tỉ lệ trả tính chính xác 96,58%; Opus review không thấy lỗi chip. Sửa dòng công bố nổ hũ cho các trò nạp sau g/tile.js.
- Còn lại: hình mới các trò khác (việc dở C), ô sảnh, và các trò Dễ tiếp theo (Vòng Quay, Poker đổi bài, Leo Tháp, Cào Thẻ).

- 23/12 ca tối (cloud): thêm trò Vòng Quay Lộc (việc 5, tỉ lệ 95,83%); Baccarat lá thứ ba nằm ngang, điểm hiện theo nhịp lật, cửa thua tối đi; Mini Poker: quạt bài mừng lấy đúng bài của ván vừa chốt. Opus review không thấy lỗi chip.

- 23/12 đêm: thêm trò Poker Đổi Bài (mục 12, `pokerdoi`); tỉ lệ trả khi giữ tối ưu 96,147%, vét cạn trong `test/pokerdoi.test.js`. Opus đã review 24/12.

- 23/12 ca tối (cloud): Diều Gặp Gió thêm bảng trạng thái, vạch mốc tự thu, dải kết quả rõ hơn, hết tràn ở điện thoại (chỉ hiển thị); Opus review, sửa lỗi bấm trễ lúc dây đứt thành đặt ván mới.

- 23/12 đêm: thêm trò Leo Tháp (mục 13, `leothap`); tỉ lệ trả 96% ở mọi độ khó, mọi điểm dừng, test tính chính xác trong `test/leothap.test.js`; Opus review không thấy lỗi chip. Tiến Lên: bộ trên bàn to hơn, bảng kết ván (chỉ hiển thị).

- 23/12 đêm: thêm trò Cào Thẻ (mục 14, `caothe`), tỉ lệ trả 96% tính chính xác trong `test/caothe.test.js`; `soi.js` tính lại được ván Cào Thẻ và Leo Tháp. Opus đã review 24/12.

- 24/12 rạng sáng (cloud): thêm Cào Thẻ (96%), nâng hình trò quay rơi nối tiếp, soi.js tính lại Cào Thẻ và Leo Tháp (Opus review); cập nhật README, HUONG-DAN.

- 24/12 sáng (cloud): thêm Vườn Trái Ngọt (mục 3, Opus review không thấy lỗi chip); review Poker Đổi Bài (không lỗi chip), sửa bảng hệ số tô sáng nhầm sau khi đổi mức, soi.js tính lại được ván. Vườn Trái Ngọt chưa nghe thử âm thanh, chưa thử "Tự quay 10" và máy thật.

- 24/12 (cloud): hàng chờ việc 2 và 3 (bắn cá). Đối chiếu thì năm vùng nước, bảng thắng lớn, nút và khung đã có từ trước; chụp lại cả năm ở 375x667, 740x360, 1280x720, không lỗi console. Làm nốt: số trên thanh chip và cẩm nang chuyển màu vàng viền tối (mục 18); chữ "Vị trí của bạn" hết chui dưới ô chọn sảnh ở màn ngang thấp. Chỉ đổi hiển thị. Chưa thử máy thật.

- 24/12 (cloud): việc 4: bốn trò quay mới khớp bảng trọng số, bảng trả và tỉ lệ trả của `docs/thiet-ke-slot.md` (96,63 / 95,97 / 95,03 / 95,19%, `test/quay.test.js` đạt), không sửa mã; còn lệch nhân vật (xem "Chờ bạn"). Việc 5: thêm Lô Tô (`loto`), máy chủ DEV rút bi và giữ chip, tỉ lệ 96,39%. Opus đã review 24/12 (xem dòng dưới); chưa thử trên máy thật.

- 24/12 (cloud): Opus review phần chip của Lô Tô, Cào Thẻ và Poker Đổi Bài: không thấy lỗi chip, không sửa mã trò. Đã xem: máy chủ DEV rút kết quả, gửi song song, gửi lại, hai tab, ván dở, thiếu chip, làm tròn, tỉ lệ trả. Thêm test cho các chỗ còn thiếu (`test/loto.test.js`, `test/choi.test.js`). Khi quản trị đổi mức trả từ 85 đến 99%, Lô Tô lệch nhiều nhất 0,08 điểm phần trăm do hệ số làm tròn hai số lẻ.

- 24/12 (cloud): Opus review commit `9c304c1` (cộng dồn hoa hồng ngày, chỉ mục): không thấy lỗi chip, không sửa mã. Tổng ngày đọc lại từ sổ ở đầu mỗi lượt chốt, trong cùng giao dịch, nên hoàn tác, gửi song song và qua ngày không làm lệch. Thêm test cho hoàn tác giữa lượt, song song, qua ngày, hạ và nâng trần, kho cũ chưa có chỉ mục (`test/gioithieu.test.js`).

- 24/12 (cloud): Opus review phát hiện nhiều tài khoản (`datk.js`, `qt-datk.*`). Quyền (chỉ Chủ), mã băm có khóa, LIVE: đạt, thêm test quyền. Đã sửa: dấu chỉ hết hạn khi có người đăng nhập hay mở trang (nay tự dọn lúc mở máy và mỗi giờ, đúng 30 ngày; xóa cả cảnh báo "chung thiết bị" cũ và dấu của tài khoản xóa bằng công cụ Dev); quán đông bị nêu tên cả quán (nay chỉ nêu người có dấu hiệu); hai người quen đặt tự do cùng bàn bị báo mức Cao. Còn lại: hai người cùng mạng cùng nhận quà ai cũng có vẫn bị báo mức Vừa (chỉ báo, không khóa); trong lúc khóa thưởng, chuỗi điểm danh và quà hết hạn thì mất, trang đã ghi rõ.

- 24/12 (cloud): thêm Đua Thú (`duathu`, mục 15 của `docs/tro-moi.md`): sáu con thú tự vẽ bằng canvas, máy chủ DEV rút thứ hạng và giữ chip; tỉ lệ trả 95,2 đến 96% tùy cửa, test `test/duathu.test.js`. Đã thử ở 375x667, 740x360, 1280x720 (Chromium giả lập), chưa thử máy thật; bản dịch 16 tiếng là máy dịch. Opus đã review 24/12, xem dòng dưới.

- 24/12 (cloud): Opus review Đua Thú: không thấy lỗi chip (máy chủ DEV rút thứ hạng, gửi song song và gửi lại không tính hai lần, tỉ lệ trả đếm lại từ luật máy chủ 95,2 đến 96%). Sửa một lỗi hiển thị khi quản trị bật hũ: số dư đã gồm tiền hũ, tin nổ hũ và biển thắng hiện khi còn đang đua; nay đợi đua xong (`g/duathu.js`, `g/choi.js`, `g/tile.js`). Thêm test ở `test/duathu.test.js`, `test/choi.test.js`.

- 25/12 rạng sáng (ca-2412-1915), đã push: hộp hỏi đủ 18 tuổi (tự khai, 18 thứ tiếng); phông chữ phát từ máy chủ mình; ghi lỗi trang của người chơi cho Chủ xem; hình mới trong Cào Thẻ, Leo Tháp, Thần Tài, Kho Ngọc, Xưởng Kẹo, Bụi Đỏ, Mỏ Vàng; cảnh thắng riêng cho Keno, Thả Bi, Rương, Thuyền, Xì Dách. Cả bộ 1.008 test đạt. Chưa thử điện thoại thật; bản dịch là máy dịch.
- 25/12 rạng sáng, review độc lập phần đăng nhập, bộ soi, trang `/toi`, gói tĩnh, marketing: không có lỗi nặng ở đăng nhập, bộ soi (hơn 370.000 lần soi, 0 báo nhầm), `/toi`; trang marketing (DEV) từng làm đứng máy chủ, đã sửa.
- 25/12 rạng sáng, test mới: tắt ngang máy chủ giữa ván (`khoidonglai`), trộn ngẫu nhiên mọi đường chip (`trontien`, đã chạy hơn 82.000 lệnh không lệch).

- 25/12 sáng (ca-2412-1915): chơi tự động ở Thả Bi, Mini Poker; Gấp đôi ở Sicbo; nhãn "Máy" cho đối thủ; sảnh Casino Live có đếm giây, lọc, yêu thích; bắn cá hiện hệ số con đang ngắm; 15 ảnh đại diện; hình mới cho Vòng Quay Lộc, chip, lưng bài, nền ba trò quay; trang Điều khoản và Riêng tư (bản nháp); đèn trạng thái và nhật ký xem hồ sơ ở trang quản trị; DEV có giới hạn theo tuần, tháng và báo nghi máy chơi hộ.
- 25/12 sáng, tốc độ trên điện thoại (Chromium giả lập 4G chậm): sảnh tải từ 7,9 MB còn khoảng 3,5 MB; sau đó gộp JS và CSS thì bấm được từ 4,74 giây còn 3,47 giây; mở vùng bắn cá nhanh gần gấp đôi. Chưa đo máy thật.
- 25/12 sáng, soi cả 42 trò trên gói LIVE và máy chủ DEV ở ba cỡ màn (252 lượt chơi hết ván): không lỗi console, không tràn ngang.
- 25/12 sáng, "LIVE máy chủ giữ chip" làm xong bước 1 đến 9, cờ `MAY_CHU_GIU_CHIP` mặc định TẮT; review so 184 mục khi cờ tắt, chỉ khác những chỗ cố ý đổi (trang pháp lý, giữ kết nối 65 giây). CHƯA nên bật.

## Đã tự chọn
- 29/12 (DEV): Chủ tự duyệt được lệnh lớn của chính mình, kể cả nới ngưỡng, để một mình thử được (chủ dự án yêu cầu); vai khác vẫn cần người khác. Đổi lại: tài khoản Chủ bị chiếm thì không còn bước thứ hai; nhật ký ghi "Chủ tự duyệt lệnh của mình".
- 28/12 (có cả LIVE): mạng người chơi đã vào trong 30 ngày không dính trần sai chung theo tên; chỉ nhớ trong bộ nhớ, tối đa 10 mạng mỗi người, không lưu thêm dữ liệu cá nhân. Đổi lại: người cùng mạng với nạn nhân có thể đoán được tên đó từng vào từ mạng này.
- 28/12 (có cả LIVE): bản sao lưu có nhật ký đứt đúng cùng chỗ với bản mới thì được dọn theo số bản giữ; bản lành không bao giờ bị bỏ vì lý do này.
- 28/12 (DEV): hai quản trị cùng sửa thì người lưu sau từ trang cũ bị báo tải lại; lệnh chờ người thứ hai duyệt chỉ hỏng khi mức đang chạy đã đổi, không hỏng vì có người hẹn thêm.
- 27/12: tự quay ở mọi trò quay dừng khi ẩn trang, cho khớp với Thả Bi, Poker, bắn cá (lựa chọn ngày 25/12).
- 27/12: Casino Live, lệnh Xóa không kịp trước giờ khóa thì giữ cược cũ và bỏ cược vừa chạm thêm.
- 27/12 (DEV): gửi lại đúng một yêu cầu hỗ trợ trong 10 phút thì tính là gửi trùng, trả về phiếu cũ.
- 27/12, đụng chip (DEV): đổi người giới thiệu thì cả nhánh dưới chuyển theo; hôm qua không trả thêm cho người mới, trong ngày đổi chỉ trả phần tăng thêm, theo hệ số của người mới.
- 27/12, đụng chip (DEV): xóa tài khoản lúc đang dở khuyến mãi thì bỏ thưởng chưa trả.
- 27/12: Giảm chuyển động, sau Dằn, Rút, Thu trong 350 mili giây thì chạm vào mức đặt cũng không tính; nút Thu của Diều không bị chặn.
- 27/12 (DEV, đụng chip): chip mua lúc mẻ cá còn mở cũng bị giữ như khi đã kéo lưới; ván đang giữ vì nghi giữ nguyên luật tính cược lúc chơi, đổi luật sau không áp ngược.
- 27/12: dòng nhật ký "Đặt lại mật khẩu" của người chơi chỉ Chủ thấy, như `docs/phong-thu.md` ghi.
- 27/12: "Mở" ở bàn Casino Live dịch là pha mở kết quả, không phải còn nhận cược.
- 27/12, đụng chip (DEV): hoàn đơn cửa hàng mua trước lúc nhận khuyến mãi thì phần rút được giảm đúng số chip thu lại; người có nhiều khuyến mãi nối nhau có thể bị trừ chặt hơn cho tới khi xong điều kiện.
- 26/12 (ca `ca-2612-0615`), hộp "Tự đặt số chip" ở Casino Live không nhận số dưới mức tối thiểu của bàn: `hoiCuoc` (games.js) nhận thêm tham số mức, mặc định vẫn 10 nên các trò khác không đổi. Kiểm qua mã nguồn (`test/live-hopcuoc.test.js`), chưa chạy giao diện thật.
- 26/12, mức cược Casino Live (DEV): mức tối thiểu áp cho MỖI CỬA, mức tối đa áp cho TỔNG cược một ván của người đó ở bàn (không phải mỗi cửa). Chọn vậy để khớp dòng "10 - 1tỷ chip" đang hiện ở sảnh. Test máy chủ dùng `mucBan: {}` để giữ cơ chế chung; muc tung ban có test riêng.
- 26/12, khuyến mãi nạp (DEV): lần vượt hạn mức đầu tiên chỉ nhắc, sau đó mới cảnh cáo 1, 2, 3; hai lần cách nhau ít nhất 5 phút; dấu máy và cảnh cáo giữ một năm, cookie nhận ra máy cũng một năm; hai tài khoản đầu trên cùng máy không còn bị đưa vào hàng nghi; bào cố tình là nút riêng, nút xác nhận thường không đếm. Chi tiết: `docs/chong-bao-khuyen-mai.md`.
- 26/12, chủ dự án chấp nhận ngưỡng bắt cặp đối nhau hiện tại (bắt gần hết với 5 người cùng bàn, bắt nhầm khoảng 3% người thường với 60 người); không siết thêm.
- 26/12, Điều khoản và Riêng tư: bản lưu sau cùng đã tới ngày hiệu lực thì thắng bản hẹn trước; không hứa số ngày trả lời khiếu nại, ghi "trong thời hạn pháp luật quy định"; ngày hiệu lực mặc định 25/12/2026, đổi thành ngày đưa lên mạng. Chưa có luật sư duyệt; tên đơn vị, địa chỉ, liên hệ ở LIVE còn trống.
- 26/12, điều kiện cược (DEV): thưởng thường hệ số 5, chip quản trị cộng hệ số 0; trần rút 2 triệu mỗi tuần, 5 triệu mỗi tháng.
- 26/12, đụng chip: quản trị không hoàn được đơn (trừ lý do dưới 18, ngân hàng) khi khách còn chip trong ván dở hoặc gói đầu tư chưa trả hết; tài khoản đã khóa hay xóa thì không chặn.
- 26/12: ván dở gửi lên lớn hơn 8.192 ký tự (ván thật lớn nhất đo được 787) thì bộ soi bỏ qua và ghi nghi vấn.
- 26/12: đổi người giới thiệu thì chốt ngay trước khi đổi; cha mới chỉ tính doanh số từ lúc gắn; gỡ rồi gắn lại đúng cha cũ thì nối tiếp.
- 25/12 (ca-2512-1016): hoàn đơn mà khách còn chip ở bàn Casino Live và ví không đủ thì từ chối (trừ trường hợp dưới 18, đòi tiền qua ngân hàng): khách không mang chip về thì đơn không hoàn được.
- 25/12: lọc số thẻ bỏ ngày dd/mm/yyyy và cụm bắt đầu bằng 0 để đỡ chặn nhầm số điện thoại.
- 25/12: ô lọc mức cược ở sảnh Live tự ẩn khi mọi bàn cùng khoảng.
- 25/12: Tiến Lên, Đếm Lá, Sâm Lốc: "Chặt!" thay cho chữ to giữa màn.
- 25/12 (DEV): tự ngừng trò khi đủ cả ba: từ 5.000 ván quy đổi, lệch quá 6 sai số, lệch quá 2 điểm; mặc định tắt; ván đang dở chơi nốt, mẻ cá còn kéo lưới.
- 25/12: cấp máy Sâm Lốc 1 và 2 để người chơi thu trên 100% (chỉ DEV).
- 25/12: Đêm Trung Thu mức gốc 95,2544% thay 95,36% (tính chính xác); khi quản trị đặt mức, người chơi được trả cao hơn trước khoảng 0,11 điểm, đúng bằng mức đặt.
- 25/12 (DEV): ghế Liêng do quản trị ngồi thì chọn sẵn Theo hay Úp, không bắt ván dừng chờ; không kịp chọn thì máy quyết.
- 25/12 (DEV): ván có nước do quản trị tự đánh được tính là ván ép ở cả năm trò (Tiến Lên, Đếm Lá, Sâm Lốc, Phỏm, Liêng): không vào thống kê, người chơi thấy nhãn. Trước đây các ván này vẫn vào thống kê.
- 25/12: Sâm Lốc mặc định x2,1 / x2,3 thay cho x2,2 / x2,4, vì đo đủ ván thì người giỏi thu sát 100%.
- 25/12: hạ một Chủ xuống vai thấp hơn cũng phải nhập lại mật khẩu (và mã hai lớp nếu có).
- 25/12: Nhật ký về tạo quản trị, đổi vai trò, đăng xuất quản trị chỉ Chủ thấy. Cảnh báo sổ chip lệch vẫn cho Quản lý thấy để kịp xử lý.
- 25/12: cảnh báo cộng trừ lớn, tắt hai lớp, gõ sai mã hai lớp, đổi ngưỡng mà lặp lại trong ngày thì hiện lại là chưa xem.
- 25/12: điều khoản và chính sách riêng tư chỉ là bản nháp viết theo đúng việc code đang làm; các ô tô vàng cần chủ dự án điền và luật sư duyệt.
- 25/12: chuyển sang chế độ máy chủ giữ chip thì giữ nguyên chip cũ của người chơi, kể cả chip người chơi tự sửa từ trước. Muốn đặt lại thì chủ dự án quyết trước khi bật.
- 25/12: loạt tự động dừng khi hết chip, chạm mức lỗ đã chọn, thắng lớn (nếu chọn), mất mạng, ẩn trang hay đóng trò; không tự chạy lại.
- 25/12: bấm lần hai vào nút đặt trong 350 mili giây thì không tính.
- 25/12 (DEV): cảnh báo máy chơi hộ và thắng quá may chỉ báo cho Chủ, không tự khóa. Không soi trò có tự quay hay chơi tự động.
- 25/12: máy chủ giữ kết nối rỗi 65 giây (trước là 5 giây) để proxy không gặp lỗi 502 lác đác.
- Đối chiếu ba nhánh bị ngắt (25/12): hạn mức duyệt đã được làm lại đủ ở bản mới, riêng "1 điểm tính 10 chip" vẫn chờ chủ dự án (mục "Chờ bạn"). Cam kết Casino Live (DEV): hai máy cùng tài khoản đặt một ván thì giữ hạt của cả hai (tối đa 8), trước đây máy đặt trước bị báo oan "không khớp"; trang `/toi` nói rõ Live chỉ kiểm được một phần. Dịch câu báo của máy chủ ra 17 thứ tiếng (dịch máy, chưa có người bản ngữ đọc). CHƯA có agent khác review.
- 25/12: hộp 18+ nhớ câu trả lời ở máy người chơi, không gửi lên máy chủ; chọn "chưa đủ" thì không vào được sảnh nhưng cho trả lời lại nếu bấm nhầm. Trang riêng như bàn VIP (DEV): chưa khai thì đưa về sảnh.
- 25/12: lỗi trang giữ tối đa 500 dòng, 30 ngày, chỉ Chủ xem, không kèm tên, ví, địa chỉ mạng.
- 25/12, đụng chip (DEV): mẻ bắn cá cũ còn dở từ trước khi khóa ví chỉ được hoàn đạn đang bay; trước đó máy hoàn cả phần đã thua. Chip đã hoàn dư trước đây không thu lại.
- 25/12, đụng chip (DEV): cược Live bị ngắt được hoàn thì trừ luôn khỏi số thua trong ngày.
- 25/12 (DEV): lúc mở máy, mã khuyến mãi đã quá hạn không tính vào tổng còn có thể phát, nên không tắt nhầm bộ đang chạy.
- 24/12 khuya: thanh "Có bản mới, tải lại trang" chỉ nhắc, không tự tải lại, và ẩn khi còn ván dở. `/api/suckhoe` tối đa 30 lần mỗi phút mỗi mạng. LIVE cảnh báo khi máy không chạy giờ Việt Nam. Mẫu tự chạy lại `docs/omegavi.service` chưa chạy thật trên máy chủ nào.
- 24/12 tối, đăng nhập (cả LIVE): nhiều người chung một mạng đăng nhập đúng cùng lúc thì xếp hàng chờ, không còn báo "Đợi 15 phút". Mạng đã gõ sai từ 15 lần trở lên thì hết lượt vẫn phải đợi như cũ.
- 24/12 tối, giới hạn thua mỗi ngày (DEV): tính đặt trừ trả trong ngày, chip trong ván dở tính như đã thua; đang lời thì được thua cả phần lời cộng mức đã đặt; nổ hũ, quà, mã không tính là thắng.
- 24/12 tối, nổ hũ Casino Live (DEV, mặc định tắt): bật hũ một trò là bật luôn bàn Live cùng tên, kể cả bàn VIP. Mỗi người mỗi ván một lượt, nhà trả, không ai góp hũ.
- 24/12 tối, hạn mức quản trị (DEV): trần phát mỗi ngày của điểm danh, quà chào, vòng quay tính bằng 30 ngày; tạo hay nâng bộ mã khuyến mãi cũng tính vào hạn mức 2 triệu và mức 10 triệu cần người thứ hai. Đại lý vẫn tạo được mã trong bộ cũ có từ trước mà không ai duyệt: bạn nên tắt bộ cũ nào quá lớn.
- 24/12 tối, đăng ký dồn dập: xếp hàng, đăng nhập đi trước đăng ký; 300 người đăng ký cùng lúc đều vào được, chờ lâu nhất 18,8 giây (trước đó chỉ 69 người vào được).
- 24/12 tối, Xì Dách luật Việt (đụng chip): thắng thường x1,9, ngũ linh x3, xì dách x2,5, xì bàng x4 (tính cả vốn), bằng điểm hoàn, đủ 16 mới được dằn. Nhà cái dằn từ 17 chứ không phải 15 như đặc tả: dằn từ 15 và hoàn khi bằng điểm thì người đánh giỏi thu trên 100%. Người đánh tối ưu thu 96,3%, kiểm bằng mã thật của trò. Ván dở chơi nốt theo luật cũ. Lúc đưa lên LIVE: ai để trang mở từ trước sẽ chia thêm ván theo mã cũ và bị ghi nghi vấn (chỉ ghi, không trừ chip).
- 24/12 tối: Liêng đòi có ít nhất 2 lần mức mới chia bài, mức cao nhất 2.500.000. Giữ chân tính là có chơi đúng ngày thứ 1, 7, 30, không tính tài khoản thử. Quảng cáo: khách chưa đăng nhập tối đa 10 lượt bấm mỗi giờ và 30 lượt hiện mỗi 30 phút cho mỗi mạng, nên quán đông người có thể bị đếm thiếu.
- 24/12 tối: trang tỉ lệ công khai không hiện số đo khi dưới 1.000 ván, dưới 3 người chơi, hoặc một người chiếm quá nửa số ván hay tiền cược. Người đang tự khóa cược không thấy popup sự kiện và mã khuyến mãi đã gán; mã đã biết vẫn tự nhập được.
- 24/12 tối: tên máy mới là Tuyết Lan, Tám Nghĩa, Hai Thành. Thẻ cào không tính vào tổng 24 giờ của người nhận (giữ như cũ).
- Liêng (24/12, đụng chip): bản một vòng để đo được chặt: đặt gà một mức, người chơi úp / theo (thêm 1 mức) / tố (thêm 3 mức) trước, ba máy quyết sau chỉ từ bài của mình và nước của người chơi; thắng nhận 95% cả gà, làm tròn xuống. Không tố qua tố lại như sòng thật. So lá to rồi chất cơ > rô > chuồn > bích; A 2 3 là Liêng nhỏ nhất. Cấp máy không tự học (học sẽ làm mất số đo). Hũ khóa (`CAM_HU`), tỉ lệ không chỉnh được. Mức lớn nhất 2,5 triệu.
- Nạp tự cộng và mua gói ở cửa hàng (DEV, đụng chip, 24/12): mức cần người xem tay tính theo 24 giờ gần nhất thay cho ngày lịch, cho khớp với luật duyệt hai người. Duyệt lệnh rút cũng tính vào tổng của người nhận.
- Nhật ký do người chơi tạo ra (mã đại lý, hỗ trợ) lưu `#<mã số>` thay cho tên; trang quản trị đổi ra tên hiện tại khi xem.
- Màn ngang rất thấp (cao dưới 400px): Bầu Cua ẩn dòng hệ số trong ô (luật vẫn ghi dưới bàn).
- Casino Live cam kết (DEV): mỗi (ván, bàn) một hạt, hạt khách là hạt của người đặt nối lại; `g/choi.js` bọc `fetch` của lệnh đặt để không sửa `g/live.js` dùng chung với LIVE. Làm tròn chip lẻ Xóc Đĩa vẫn rút ngoài cam kết (không đụng luật trả). Ván bị ngắt chỉ ghi "đã hoàn chip", không mở hạt.
- Sao lưu tự động (chỉ LIVE) tắt sẵn; bật thì giữ 14 bản `tu-dong-*`, bản chép tay không bị xóa. Cảnh báo ra ngoài tắt sẵn, chỉ gửi loại cảnh báo, tối đa 20 tin mỗi giờ (tin thường nhiều nhất 10).
- Review sao lưu và cảnh báo (24/12, agent Opus), đã sửa kèm test: dữ liệu đang chạy bị mất thì bản sao rỗng dần đẩy hết bản tốt ra; đĩa đầy làm lệnh ghi cảnh báo ném lỗi và sập máy chủ; không kiểm chỗ trống trước khi chép; chép chặn máy chủ (nay chạy luồng phụ); tắt ngang để lại tệp dở mãi mãi; tin thường chiếm hết lượt của tin gấp. `CANH_BAO_URL` chỉ đọc từ biến môi trường hay `may-chu.env`, không theo chuyển hướng, không đường nào từ web đổi được: không thấy lỗ SSRF. Đổi hai chỗ test mặc định 24 thành 0 vì đổi mặc định.
- Đua Thú (24/12, đụng chip, Opus đã review): một loại cửa "về nhất", đặt được nhiều con; trọng số Báo 30, Ngựa 24, Sói 18, Hươu 14, Hổ 9, Bò Tót 5 trên 100; hệ số 3,2 / 4 / 5,3 / 6,8 / 10,6 / 19,2; quản trị đổi mức thì mỗi hệ số làm tròn xuống hai số lẻ; thứ hạng chốt lúc bấm Đua; không có kịch bản nổ hũ riêng ở trang Dev.
- Món đổi thưởng cho chip (DEV, đụng chip, 24/12): mỗi món có tổng chip được phát, hết thì tự ẩn; phần có thể phát thêm tính vào hạn mức ngày (2 triệu, trừ Chủ) và mức 10 triệu cần người thứ hai duyệt. Làm món rẻ hơn thì tính lại toàn bộ phần còn lại; tính cả món đang tắt. Món cũ chưa có mức thì tạm ẩn tới khi đặt. LIVE không đổi. Đã review (Opus, 24/12), xem dòng dưới.
- Review hạn mức và duyệt hai người (Opus, DEV, đụng chip, 24/12): mức 10 triệu nay tính theo 24 giờ gần nhất, theo người làm và theo người nhận (mọi quản trị cộng lại; mọi món đổi thưởng tính chung, máy cấp hàng loạt tính chung); hạn mức 2 triệu cũng theo 24 giờ. Vá thêm: trường thừa trong lệnh làm người duyệt thấy sai tên người nhận; trang cũ hoặc lệnh chờ cũ đè lên món vừa bị sửa hay tắt. Sổ đếm cũ của hôm qua và hôm nay được giữ, tính như vừa xảy ra. Còn hở: hai quản trị thông đồng cộng cho hai tài khoản khác nhau; giao chip đơn chờ cửa hàng không tính vào hạn mức 2 triệu của Quản lý (chỉ tính vào mức 10 triệu); sự kiện khuyến mãi thưởng chip không qua bước duyệt. LIVE không đổi.
- Công bằng: mỗi (người, trò) một hạt cam kết; bắn cá một hạt cho cả mẻ. Trang người chơi tính lại số ngẫu nhiên và bộ bài xáo, chưa chạy lại toàn bộ luật trả. Máy chủ DEV xếp lại giày Baccarat/Rồng Hổ như mới mỗi ván để kết quả chỉ phụ thuộc hạt.
- Giới hạn: nới hoặc bỏ chờ 7 ngày; khóa 24 giờ, 7, 30, 180, 365 ngày hoặc vĩnh viễn; thời gian chơi tính theo các lần cược cách nhau không quá 5 phút. Đếm Lá tính theo số chip giữ trước (26 lá).
- Bắn cá: giới hạn mỗi ván tính theo cả mẻ lưới; chạm mức thì kéo lưới để mở mẻ mới. Cược Live đã xóa chỉ được trừ lại nếu ván mở trong hôm nay.
- Cân sổ: bật khi chạy `node dev.js`, tắt trong `taoDev()` của test (test ghi thẳng chip vào ví để dựng cảnh).
- Nhiều tài khoản (DEV): lưu mã bằm của dải mạng và cookie ngẫu nhiên 30 ngày; chỉ cảnh báo, khóa thưởng bằng tay (vai Chủ), không tự trừ chip.
- Ngưỡng nghi đặt hai cửa: có liên hệ 3 ván và từ 70% số chip đặt chung nằm đối nhau (thêm 24/12 khi review); người lạ 10 ván và từ 80% ván chung.
- Chốt hoa hồng (24/12, đụng chip): cộng dồn tổng ngày thay vì cộng lại từng dòng, thêm chỉ mục; đã so sổ cũ/mới giống nhau. Opus đã review 24/12, xem "Đã xong".
- Thống kê phát, thu đọc từ sổ cái (DEV): ngày mở sổ cái và trước đó vẫn lấy sổ nguồn cũ; trần phát vẫn đọc sổ nguồn vì sổ cái ghi ở cuối giao dịch. Đã review (24/12, agent Opus), xem dòng dưới. Chi tiết và đề xuất dọn sổ: `docs/so-cai-thong-ke.md`.
- Review thống kê sổ cái (DEV): sửa một lỗi, lãi lỗ ván bị ép ở trò nhiều bước bị cộng riêng bước đặt và bước trả; nay lấy từ sổ nguồn. Không thấy đường nào lách trần phát. Đối chiếu sổ cái chạy ở luồng phụ, vẫn kiểm cả sổ (không dùng mốc, để dòng cũ bị sửa vẫn lộ): 1 triệu dòng giả, máy chủ đứng lâu nhất 43 mili giây thay vì cả lần đếm. Giao dịch vắt qua nửa đêm: đã sửa 26/12.
- Diều: bỏ qua Thu 350ms sau khi thả và bỏ qua Thả 500ms sau khi ván kết thúc (hai nút cùng chỗ).
- Vòng Quay Lộc: 24 ô bằng nhau, x8 x3 x2 x1,5 x1 x0,5 x0 theo số ô 1, 1, 3, 2, 2, 2, 13; không nổ hũ.
- Baccarat: ván Hòa không làm tối Con, Cái (hai cửa được hoàn chip).
- Bài Cào: thắng x1,9, thắng bằng Ba Tây x3, bằng điểm hoàn chip.
- Hàng nút chơi chỉ dính đáy khi màn cao không quá 520px; để ở mọi cỡ thì nút đè lên hàng chip trên điện thoại dọc.
- Điện thoại dọc thấp (cao dưới 700px): thu nhỏ thẻ Tài Xỉu, cửa Xóc Đĩa, bảng số Keno thay vì bắt cuộn.
- Poker Đổi Bài: bảng 800, 50, 25, 7, 5, 4, 3, 2, 1 (Đôi J trở lên hoàn chip), không cần đặt tối đa để được x800.
- Poker Đổi Bài: lá thay thế chỉ rút lúc bấm Đổi (bản lưu không chứa sẵn để đọc trước). Đổi lại, cắt mạng rồi tải lại vẫn rút lại được, như các trò lưu ví ở trình duyệt.
- Poker Đổi Bài: quản trị đổi mức trả thì nhân cả bảng cùng một số (ba chữ số lẻ); ván dở giữ bảng lúc chia.
- Leo Tháp: 8 tầng; Dễ 4 ô 1 bẫy, Vừa 3 ô 1 bẫy, Khó 2 ô 1 bẫy, Cực khó 3 ô 2 bẫy; hệ số 0,96 / xác suất, giữ 4 số lẻ, chip lẻ làm tròn ngẫu nhiên.
- Leo Tháp: bẫy chỉ rút lúc bấm chọn ô; chưa qua tầng nào thì không dừng được.
- Cào Thẻ: ba hình giống nhau trên 9 ô; x100, 25, 10, 5, 3, 2, 1 với xác suất 0,05 / 0,3 / 1 / 3 / 5 / 14 / 15,5% (không trúng 61,15%); không chỉnh thì tổng trả 96%.
- Cào Thẻ: thẻ không trúng lấy 9 hình từ bộ 14 (7 loại, mỗi loại 2); thẻ trúng 3 hình trúng + 6 hình từ 12 hình còn lại, xáo vị trí; ghi rõ trong trò.
- Cào Thẻ: cào được khoảng 60% thì mở hết; thẻ còn che thì số dư chưa cộng thưởng và không mua thẻ mới; phần đã cào không lưu (mở lại thì che kín, kết quả giữ nguyên).
- Vườn Trái Ngọt (`vuontrai`, mục 3 của `docs/tro-moi.md`): lưới 5×4, 10 dây, ăn từ 3 trái tính từ cột trái, ong vàng thay mọi trái (cột 2-4), nổ liên tiếp x1, x2, x4, x7, x10; tỉ lệ trả 95,13% (mô phỏng, không tính chính xác được); không lượt miễn phí; hình SVG phẳng tự vẽ. Chưa tra nhãn hiệu cho tên.
- Poker Đổi Bài: soi.js tính lại ván theo bảng gốc. Ván bỏ dở quá 3 ngày qua lần quản trị đổi mức có thể bị ghi nhầm vào sổ nghi vấn (chỉ ghi, không trừ chip); đã sửa từ trước (soi theo bảng ghi lúc chia).
- Lô Tô: tờ 3 hàng 5 số, đổi tờ tùy ý; rút tối đa 60 bi trong 90; kinh trước bi 21 / 29 / 37 / 45 / 53 / 61 nhận x100 / 25 / 9 / 4 / 2 / 1; khoảng 33% ván có kinh. Bản dịch 16 ngôn ngữ là máy dịch, chưa soát.
- Mức sảnh (DEV): máy chủ chỉ nhận đúng các mức quản trị đã đặt cho 9 trò bài (Đếm Lá tính theo giá một lá), sai thì từ chối, không trừ chip và ghi nghi vấn; bắn cá ngoài mức nay cũng ghi. Trò chưa đặt mức riêng vẫn cho tự nhập như cũ. Ván đang dở chơi nốt theo mức cũ.
- Mức sảnh, Baccarat: mỗi cửa là tổng nhiều lần bấm nên không có trần; phải từ mức thấp nhất và chia hết cho ước chung của các mức (mức 200, 500 thì 300 vẫn được nhận dù bấm không ra).
- Mức sảnh: mức cũ vừa đổi trong 1 giờ chỉ từ chối, không ghi nghi vấn, vì bàn đang mở có thể chưa kịp hiện mức mới.
- Soát bản vá `8620f49` (gộp ở `44cf8ec`): chặn mã của đại lý bị khóa là đúng. Sửa hai chỗ: người giới thiệu có từ trước bản vá lưu địa chỉ kiểu băm cũ nên lọt kiểm cùng mạng (nay so cả hai kiểu); giới hạn dò mã giới thiệu nay cũng đếm theo /64.
- Review lấy lại mật khẩu (DEV): sửa 4 lỗi. Phiếu đã duyệt vẫn dùng được sau khi chủ tài khoản đổi mật khẩu, cấp mã mới hoặc chỉ chơi Casino Live; kẻ giữ phiên cũ đổi mật khẩu cùng lúc thì đè được mật khẩu vừa đặt lại (sửa ở `phongthu.js`, dùng chung với LIVE, chỉ khác khi hai lệnh đổi mật khẩu chạy cùng lúc); xóa tài khoản còn sót mô tả trong yêu cầu; ô đăng ký DEV nói tên đã có trước khi kiểm captcha. Có test tấn công cho từng lỗi. Thêm bản dịch còn thiếu ở 16 ngôn ngữ (máy dịch, chưa soát).
- Ô đăng ký DEV: mỗi mạng nghe "Tên này đã có người dùng" tối đa 5 lần một giờ, 15 lần một ngày (`trung`, `trungNgay` ở `server.js`).
- Duyệt "bị chiếm" (DEV): khóa mật khẩu cũ và mã khôi phục, không hủy phiếu được, tới khi đặt mật khẩu mới bằng phiếu; phiếu hết hạn không tự mở. Đã review, xem dòng dưới.
- Chống báo giả "bị chiếm" (DEV): khóa ngay nhưng phiếu vẫn chờ 24 giờ, trừ khi khách khai đúng số điện thoại đã lưu từ 7 ngày trước; chỉ Chủ mở lại mật khẩu cũ, có ghi nhật ký, và phiếu bị thu hồi theo.
- Ô mã giới thiệu ở form đăng ký DEV: đúng là không hiện (thử bằng trình duyệt), đã sửa `gioithieu-sanh.js` nhận form qua ô mật khẩu mới. Câu mã khôi phục ở form và hộp mã sau khi đăng ký hiện đúng.
- Review khóa "bị chiếm" (`00ba1b3`, Opus, 24/12, DEV): sửa 3 lỗi, có test. (1) Số điện thoại kẻ chiếm để lại vẫn được tin sau khi chủ thật lấy lại tài khoản, nên kẻ đó báo ngược "bị chiếm" là khỏi chờ 24 giờ; nay số đó mất tin cho tới khi chủ lưu lại. (2) Dò sai từ 10 mạng là chặn được chủ thật dùng mã khôi phục hay phiếu; bỏ trần gộp theo tên (mã 100 bit), giữ trần theo mạng. (3) Yêu cầu cho tên không có làm đầy hàng chờ mà Chủ không thấy để dọn; nay không tính vào trần, chỉ giữ 500 dòng mới nhất.
- LIVE thiếu `g/dien.css` (hoạt cảnh xúc xắc, lá bài, chip bay): đã thêm vào `tep-live.js`, tệp chỉ có CSS, không có phần DEV. Rà mọi tệp LIVE gọi tiếp: không thiếu tệp nào khác. `test/tep-live.test.js` nay dò cả `@import`, `url()` và tệp JS nạp thêm.
- Máy Tiến Lên, Đếm Lá: trong ván chơi thử coi người khác luôn chịu bẻ bộ để chặn (đo thấy mạnh hơn); không đụng chia bài hay cách trả, hũ vẫn khóa.

- Đua Thú trong `tep-live.js`: giữ như Lô Tô và các trò mới khác. Danh sách này chỉ cho phép tệp có trong gói LIVE (`index.html` gọi tệp nào thì bắt buộc phải khai), không tự đưa gì lên bản thật; trò chỉ sang LIVE khi chủ dự án cho chuyển cả đợt.

## Đo máy bài (24/12, máy đối thủ đếm bài và chơi thử)
**Đo lại 24/12 (tối) sau khi đổi cách nghĩ của máy.** Trong ván chơi thử, máy giờ coi người khác chịu bẻ đôi, ba, sảnh để chặn (trước chỉ thỉnh thoảng). Đo bằng `tai/do-may-bai.js`, bộ bài mới, ba ghế kia cùng một máy, số là phần người chơi thu lại, ± là 95%:

| Người chơi | Máy trước khi đổi | Máy sau khi đổi |
|---|---|---|
| Đếm Lá, đánh đơn giản (858 ván) | 96,6% ±3,2 | 91,3% ±3,0 |
| Đếm Lá, nghĩ như máy sau khi đổi (858 ván) | 108,6% ±3,5 | khoảng 99% (ngang nhau, tính từ luật) |
| Tiến Lên, đánh đơn giản (783 ván) | 106% ±12 | 89% ±11 |
| Tiến Lên, nghĩ như máy sau khi đổi (783 ván) | 117% ±12 | 95% (ngang nhau, tính từ luật) |

- Máy trước khi đổi đã bị bác: có người chơi thu trên 100% ở cả hai trò. Máy mới mạnh hơn, nhưng CHƯA chứng minh được dưới 100% với người chơi giỏi nhất, nên hũ vẫn khóa.
- Đo thử chỉ tìm ra người chơi ăn được máy, không chứng minh được là không ai ăn được. Đếm Lá: hai bên ngang tài đã thu khoảng 99% (phế 5% chỉ lấy từ người nhất), nên chỉ cần nhỉnh hơn 1% là vượt 100%. Với luật này gần như không mở hũ Đếm Lá được.
- Cấp máy Đếm Lá (1.884 ván, người đánh đơn giản): cấp 3 thu 98,5% ±2,3; cấp 4 93,4% ±2,0; cấp 5 92,2% ±2,0. Cấp 4, 5 tách rõ khỏi cấp 3; cấp 4 và 5 chưa tách nhau. Tiến Lên và Phỏm chưa đo lại.
- Bảng bên dưới và bảng "Máy 5 cấp" (Tiến Lên, Đếm Lá cấp 4, 5) là số của máy trước khi đổi.

Máy rút thử cách chia các lá còn ẩn rồi chơi tới hết ván (240 ván cho mỗi nước). Chỉ dùng bài của nó và thông tin công khai; `test/demla.test.js` đổi bài người khác thì nước đi không đổi. Không đụng chia bài, không đụng kết quả. Số là phần người chơi thu lại, ± là khoảng tin cậy 95%.

| Người chơi | Tiến Lên: máy cũ | Tiến Lên: máy mới | Đếm Lá: máy cũ | Đếm Lá: máy mới |
|---|---|---|---|---|
| Đánh như máy cũ | 93,7% ±1,6 | 90,1% ±7,1 | 98,6% ±0,5 | 97,3% ±2,1 |
| Luôn chặn (bộ nhỏ nhất) | 85,0% ±1,6 | 82,3% ±6,9 | 102,4% ±0,5 | 96,9% ±2,0 |
| Luôn chặn (bộ to nhất) | chưa đo | 56,1% ±5,9 | chưa đo | 90,6% ±1,8 |
| Giữ bài | chưa đo | 82,7% ±6,9 | chưa đo | 79,7% ±2,2 |
| Đếm bài (luật đơn giản) | 68,8% ±1,4 | 58,9% ±6,0 | 98,8% ±0,4 | 94,9% ±1,8 |
| Mô phỏng (cùng cách máy mới) | 105,2% ±2,6 | chưa đo xong | 102,7% ±0,8 | 99,8% ±0,7 |
| Mô phỏng, biết đúng cách máy cũ đánh | 117,8% ±12 | không áp dụng | 114,1% ±4,1 | không áp dụng |

- Cỡ mẫu: máy cũ 40.000 ván (mô phỏng 16.000, biết đúng cách máy 800); máy mới các cách đơn giản 2.000 ván, mô phỏng Đếm Lá 20.000 ván; Tiến Lên mô phỏng với máy mới phải dừng giữa chừng nên chưa có số.
- Chưa đo: người mô phỏng biết đúng cách máy MỚI đánh (quá chậm để chạy). Người như vậy có thể ăn cao hơn dòng "Mô phỏng", nên chưa kết luận là dưới 100%.
- Thời gian máy nghĩ (Node trên máy chủ cloud, một nước): trung bình khoảng 15ms, 95% dưới 50-60ms, chậm nhất khoảng 230ms. Điện thoại ước chậm hơn 3-5 lần; chưa đo trên điện thoại thật.
- Máy chơi hộ tài khoản máy (`maychoi.js`) dùng cùng mã nhưng chỉ thử 24 ván mỗi nước cho nhẹ. Nút Gợi ý vẫn dùng cách đánh đơn giản.
- Bàn bài do máy chủ DEV giữ (`choi.js`) cũng dùng máy mới. Kịch bản DEV "Chặt heo" đặt `cap: 1` (máy đánh cách đơn giản) để máy còn đánh đúng bài đã sắp.

## Máy 5 cấp (24/12, chỉ DEV)

Trang quản trị DEV, mục "Cấp máy": chọn cấp cho từng trò và từng ghế máy, cho máy tự đấu, xem số ván đã học, đặt lại. Mã ở `dev/maycap*.js`, test `test/maycap.test.js`. Cấp gốc (Tiến Lên, Đếm Lá: 5; Phỏm: 3) và chưa học gì thì máy đánh y như bản chơi. Máy chỉ dùng bài của nó và thông tin công khai.

Cách đánh: Tiến Lên và Đếm Lá: 1 đánh bừa, 2 ra lá nhỏ và chặn được là chặn, 3 máy đơn giản cũ, 4 đếm bài và chơi thử 60 ván mỗi nước, 5 chơi thử 240 ván. Phỏm: 1 ăn và thả bừa, 2 thả lá lẻ to nhất, 3 máy cũ, 4 và 5 rút thử các lá còn ẩn rồi chơi tới hết ván (4 ít, 5 nhiều).

Người chơi thu lại khi cả ba ghế cùng cấp (người đánh giống máy đơn giản cũ), ± là khoảng tin cậy 95%, chưa tự học:

| Cấp | Tiến Lên | Đếm Lá | Phỏm |
|---|---|---|---|
| 1 | 316% ±3 (8.000 ván) | 168% ±1 (8.000) | 280% ±5 (4.000) |
| 2 | 123% ±4 (8.000) | 99,6% ±0,9 (8.000) | 109% ±5 (4.000) |
| 3 | 96% ±4 (8.000) | 98,8% ±1,2 (8.000) | 95% ±5 (4.000) |
| 4 | 98% ±6 (3.000) | 97,6% ±1,7 (3.000) | 102% ±6 (3.000) |
| 5 | 90% ±7 | 97,3% ±2,1 | 92% ±12 (700) |

Nói thẳng: cấp 1 và 2 khác rõ. Từ cấp 3 đến 5, với người đánh đơn giản, số đo gần nhau và phần lớn nằm trong sai số, nhất là Phỏm (chưa chứng minh được cấp 4, 5 mạnh hơn cấp 3). Ở Tiến Lên và Đếm Lá, cấp 5 hơn cấp 3 khi người chơi đếm bài hoặc luôn chặn (bảng "Đo máy bài"). Với người chơi rất giỏi thì chưa cấp nào được chứng minh giữ dưới 100%.

Tự học đo thử (cấp 3, tự đấu 20.000 ván, rồi đo lại 20.000 ván): Đếm Lá 98,8% còn 94,4% ±0,6 (máy học ra là nên luôn chặn); Tiến Lên 96% còn 92% ±2; Phỏm 95% thành 98% ±2, tức không khá hơn. Tự học chỉ chỉnh ba tham số mỗi cấp, không làm máy giỏi lên nhiều. Ván với người thật chỉ tính ván máy chủ giữ (tài khoản đăng nhập), không tính ván khách trên trình duyệt, ván ép bài và kịch bản thử; chúng góp tỉ lệ người thật chặn để tự đấu bắt chước.

Thời gian nghĩ trên máy phiên cloud (Node): cấp 1 đến 3 dưới 1 ms mỗi nước, Tiến Lên cấp 4 khoảng 10 ms, Phỏm cấp 4 khoảng 15 ms và cấp 5 khoảng 50 ms (trung bình). Chưa đo trên điện thoại.
- Quản trị DEV: Hỗ trợ dùng trang hỗ trợ, xem đơn, khóa mua (không mở); Kế toán xem đơn và phát chip; Quản lý thêm duyệt, hoàn đơn, đổi mức phát; đổi gói chip chỉ Chủ (bảng ở `docs/phong-thu.md`). Cộng từ 10 triệu chip hay điểm một ngày cần người thứ hai (Chủ hoặc Quản lý) duyệt; LIVE không đổi.
- Review duyệt hai người (Opus, 24/12): vá ba chỗ lách (giao chip đơn chờ cửa hàng không bị tính; "đặt đúng số" cộng nhiều hơn số đã xin lúc duyệt; duyệt lại lệnh đã áp dụng). Người duyệt vừa tạo hay đổi vai trong 24 giờ chỉ cảnh báo, không chặn. Test bắn cá ở trình duyệt chập chờn khi máy nặng tải: bộ chờ của test nay đợi hết câu trả lời.

## Chủ dự án chốt ba câu của `ca-2912-0115` (29/12)
- Câu 1: chặn điểm âm ở Tiến Lên, Đếm Lá, Phỏm (`dev/kmtile.js` KHONG_TANG, `test/kmtile-am.test.js`). Chưa có người khác review.
- Câu 2 (Quản lý được nâng lên Chủ tự duyệt lệnh cũ): giữ nguyên.
- Câu 3 (Thuyền trên LIVE): giữ nguyên, sửa khi chuyển cả bộ lên LIVE.

## Việc nhỏ (29/12, chủ dự án giao)
- Test chập chờn `/toi KHÔNG KHỚP`: xúc xắc ra đúng 1,1,2 (1/216) thì bước "sửa kết quả" không sửa gì. Sổ không sai; đã đổi giá trị sửa cho luôn khác kết quả thật.
- Bảo trì trên LIVE giữ chip ở trình duyệt: giữ nguyên. Máy chủ không phân biệt được ván mới với ván đang dở khi chưa giữ chip; đã ghi ở `HUONG-DAN.md`.
- `GET /api/may-chu/trang-thai`: chỉ trả cho yêu cầu từ chính máy chủ, không qua proxy; người ngoài nhận 404.
- Hỗ trợ: mức 60 tin/giờ theo cột `ht_phieu.chat` đặt lúc mở từ khung chat, không theo tiêu đề. Phiếu chat cũ không có cờ: khung chat mở phiếu mới. Gọi API tay vẫn đặt được cờ (trần 30 tin mỗi phiếu, 5 phiếu mỗi ngày vẫn giữ).
- Khách mở chat DEV bị 401: đã sửa sẵn ở 13bb181, không đổi gì.

## Ba lỗi còn treo (29/12, chủ dự án giao)
- Khôi phục bị tắt ngang: `donDo` dọn thư mục `tam-nap-*` (có bản sao dữ liệu và `khoa-bi-mat`) và `dang-khoi-phuc.json.*.tam`.
- Bàn cá mức riêng: mẻ luôn ghi `cb.ap.ca` (rỗng là `{}`) nên máy soi và `minhbach.js` không còn lấy trần 99% cho mẻ mới; khóa nhóm thành `luoi:90:{}`. Mẻ ghi trước đó vẫn tính như cũ tới khi hết cửa sổ soi.
- `/api/may-chu/trang-thai`: phải gửi thêm mã tính từ `khoa-bi-mat` (công cụ điều khiển tự gửi); gọi tay không mã nhận 404.
- Đã có agent khác review. Sao lưu bị tắt ngang: `tam-*` trong thư mục sao lưu được dọn ở lần sao lưu hay bật máy sau, khi đã quá một giờ và bên trong chỉ có tệp do công cụ ghi.

## Ca `ca-2912-0815` (29/12, từ 08:15 UTC): review các commit chưa ai xem rồi sửa (DEV) — CHƯA GỘP
Đã làm:
- Review ed1ca5b (chặn điểm âm): không thấy lỗi; câu ở trang quản trị nay ghi "trừ Tiến Lên, Đếm Lá, Phỏm".
- Review 13bb181, d2e6317: không thấy lỗi bảo mật, quyền. Sửa hai lỗi nhẹ: phiếu chat cũ biến khỏi khung chat sau khi thêm cột `chat`; sao lưu có thể thiếu phần `-wal` nếu lần dọn khôi phục dở bị ngắt.
- Băng nổ hũ đè nút "Thử kết quả" (DEV; 33 trò ở 1366px, 32 ở 360px): đã hết.
- Thêm test cho lỗi khôi phục khi chuyển máy (lỗi đã sửa từ trước).

Để ý, chưa sửa: CSDL đã mở bằng bản d2e6317 trước ca này thì phiếu chat cũ không được đánh dấu lại (DEV, mức nhẹ); khi còn `dang-khoi-phuc.json` mà máy chủ mở tay, sao lưu nay báo lỗi đòi tắt máy chủ; ở 360px băng nổ hũ che một phần nút "Đồ hoạ" của Baccarat khoảng 6 giây (vẫn bấm được).

Năm bước của luật:
1. Test, nhánh dở: `node --test` toàn bộ đạt; không có nhánh bàn giao mới.
2. Nạp việc: không có yêu cầu mới trong kho; việc còn lại nằm ở "Chờ bạn".
3. Giao diện: 45 trò DEV, sảnh, `/dev` ở 360x740, 844x390, 1366x768; không lỗi console.
4. Review bởi agent khác người viết: các commit chưa ai xem và phần sửa của ca này.
5. Test: thêm cho từng lỗi.

## Bắn cá: nét trên điện thoại, 8 mức đạn, mỗi mức một súng một đạn (agent, 29/12) — XONG, CHƯA GỘP, PHẦN TIỀN ĐÃ REVIEW (mức đạn, hũ theo mẻ)
- Mờ do canvas bị chặn ở 1,5 px/điểm trên máy DPR 3. Mức Cao nay vẽ tới DPR 3, trần 3,2 triệu điểm ảnh (`DH.dprCa`); Vừa, Nhẹ giữ nguyên. Ba con duoi, cua, cuadong không còn thu nhỏ ở bản nhẹ.
- Chưa dựng lại hình cá gấp đôi: một khung badau 1360 px mất 55 s (680 px mất 29 s), dải khung sẽ thành 7140x7920 (vượt trần 4096 px của GPU điện thoại, khoảng 226 MB giải nén). Nền (1500x900) cũng chưa dựng lại.
- Mức mặc định: Thường 100, 200, 300, 500; Lớn 1000, 2000, 3000, 5000. Mức thấp nhất, cao nhất và tỉ lệ trả không đổi. Trò đã đặt mức riêng ở quản trị thì giữ mức đó.
- DEV: ghế máy bàn cá mang biệt danh (yêu cầu chủ dự án); LIVE vẫn ghi "Máy 1..3".


## Bàn chung cho trò của sảnh (chủ dự án giao 29/12, chỉ DEV)

Đợt 1, xong DEV: Rồng Hổ, Baccarat, Sicbo, Xóc Đĩa, Bánh Xe Vịnh là bàn chung (dùng máy chủ của `live.js`: đồng hồ chung, máy chủ giữ kết quả và chip, thấy người khác đặt, cam kết, mức bàn, bảo trì, hũ), giữ hình và hoạt cảnh của trò, có hiệu ứng chip trên ô cược. Ghế máy (biệt danh, cược ảo, không đụng ví, hũ, báo cáo) bật tắt ở quản trị "Máy ở bàn chung (DEV)". Casino Live trên DEV chỉ còn cổng ngoài. LIVE không đổi (`test/ban-chung.test.js`). Chat trong trò và biệt danh ở trò bài: agent khác làm.

Đợt 2 trở đi (chưa làm):
1. Phòng chung theo lượt, người thật tự đấu nhau, máy lấp ghế trống và nhường ghế khi có người vào: Tiến Lên, Đếm Lá, Sâm Lốc, Phỏm, Liêng, Bài Cào, Poker, Mậu Binh, Xì Dách. Cần phòng và ghế, giữ chỗ khi rớt mạng, hết giờ thì tự bỏ lượt, máy chủ giữ bài (mỗi người chỉ nhận bài của mình). Làm một khung phòng chung rồi nối từng trò, bắt đầu bằng Tiến Lên.
2. Vòng chung theo giờ (như bàn đợt 1): Đua Thú, Lô Tô, rồi Tài Xỉu, Bầu Cua.
3. Công cụ thử của quản trị (tỉ lệ riêng, đặt trước kết quả, xem bài): trên DEV dùng được cả ở bàn có từ hai người thật, không hiện dòng báo nào (chủ dự án chốt 29/12). LIVE không được có chút nào: mỗi đợt kèm test trên gói `dong-goi.js` và `server.js`. Không nới chặn localhost của `dev.js`.

Gợi ý ngoại lệ (chơi một mình, không cần bàn chung): các máy quay hũ, Cao Thấp, Cào Thẻ, Đèn Lồng, Vượt Ải, Keno/số tự chọn. Bắn cá đã có phòng chung riêng.

Đã tự chọn:
- Khách chưa đăng nhập: chơi một mình như cũ, có dòng mời đăng nhập.
- Bàn chung áp mức của bàn (ví dụ Baccarat ít nhất 10.000 chip).
- Ván đặt trước kết quả không rút hũ; biên lai ghi là ván bị ép (không đưa hạt ra để kiểm), lãi lỗ vào nguồn "Ván thử bị ép", không vào tỉ lệ trả, doanh số, điều kiện cược.
- Rồng Hổ DEV bỏ hình đầu rồng, đầu hổ trên nỉ (một dòng CSS cuối `dev/banchung.css`).
- Ba bài Chromium của bàn Live chặn `dev/banchung.js` để thử bản bàn dựng sẵn (LIVE vẫn có); phép so tiền giữ nguyên.
- Phần đụng chip trong `live.js` đã có agent Opus soát riêng (29/12): không thấy tạo, mất hay trả chip hai lần. Đã sửa: kịch bản Rồng Hổ, Baccarat ra sai lá khi giấy bài của trò chơi một mình đã bị xáo.
- Kết quả đặt trước bị dùng ở ván kế của bàn, kể cả ván không ai đặt cược.


## Chat trong trò và ghế máy không chữ "Máy" (29/12, DEV) — CHƯA GỘP
- Chat: nút 💬 trong mọi trò, mỗi trò một phòng (`dev/chatbn*.js`). Phải đăng nhập, 200 ký tự, 8 tin/30 giây, giữ 50 tin/phòng; chặn khi bảo trì, trò đóng, bị cấm. Quản trị xóa tin, cấm chat (quyền "Chat trong trò", mặc định chỉ Chủ), có nhật ký. Máy không chat.
- Bàn bài DEV: chỉ hiện tên ghế, không hiện "Máy"; câu có chữ "máy" đổi thành "đối thủ" (`dev/tenban.js`). LIVE giữ nguyên.
- Đã tự chọn: giữ tên sẵn có (Bảy Phong, Út Diễm, Năm Khôi, Tuyết Lan, Tám Nghĩa, Hai Thành) để khớp trang quản trị và kịch bản thử; ngôn ngữ khác chỉ ẩn nhãn, câu trong luật vẫn dịch là "bot".
- Để ý: chat không có trong gói DEV tĩnh (cần máy chủ); khi mở khung trên điện thoại, trò bị đẩy xuống phải cuộn. Chưa có người khác review.
## Nổ hũ bắn cá và màn nổ hũ lớn (agent, 29/12) — XONG, CHƯA GỘP, CHƯA REVIEW
- Đã kiểm: bắn súng thường vẫn nổ hũ ở cả 6 bàn, đủ 8 mức, khi quản trị bật `hu:<trò>` (mặc định không bật trò nào; không đổi mức hay mặc định). Máy chủ rút một lần mỗi mẻ lúc Kéo lưới hoặc rời bàn, không rút theo từng viên; hũ / xác suất cộng tỉ lệ trả không quá 99%.
- `TILE.anHu` (mọi trò, cả Live) thêm `window.huLon` (g/nohu.js): loé sáng, tia quay, mưa chip, số đếm lên, tiếng. Giảm chuyển động: thẻ đứng yên; Nhẹ: ít chip, tia không quay.

## Bắn cá: ảnh nét cho điện thoại màn dày điểm (agent, 30/12) — XONG, CHƯA GỘP, CHƯA REVIEW
- 61 loài và nền 6 vùng dựng lại bằng chính script cũ (`assets/generated/nguon/hd.py`): cá to gấp 2 (loài nhỏ) hoặc 1,75 (loài to) so với bản nhẹ, nền 1,5 lần. Ảnh mới ở `assets/generated/canhd/lop`, thêm 20 MB vào kho.
- Chỉ tải khi điện thoại có mật độ điểm từ 2, đồ họa Cao, không bật tiết kiệm dữ liệu: bản nhẹ hiện trước, rồi đổi từng loài. Một bàn tải thêm 2,4-4,6 MB.
- Đã tự chọn: trần bộ nhớ ảnh đã giải mã 200 MB (máy 4 GB trở xuống: 110 MB). Loài vượt trần giữ bản nhẹ, thường là mấy con to nhất (nhiều nhất ở Săn Thủy Quái).
- Chưa làm: trùm rồng, súng, đạn, xu; máy tính bảng; máy tính màn dày điểm (chỉ được nền nét). Gói DEV tĩnh không kèm ảnh nét. Chưa đo trên điện thoại thật.
