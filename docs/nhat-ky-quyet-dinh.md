# Nhật ký quyết định

24/12/2026: chủ dự án cho phép Claude tự quyết mọi việc của OmegaVI, kể cả phòng thủ và phần chip; ghi lại ở đây và báo cáo khi được hỏi. Mới nhất ở trên. Mỗi dòng: ngày, quyết định, lý do, đổi lại được không.

**Vẫn hỏi chủ dự án trước:** tiêu hoặc thu tiền thật, mở trang ra công chúng, ký hay nộp giấy tờ, xóa dữ liệu hoặc việc không lấy lại được.

| Ngày | Quyết định | Lý do | Đổi lại |
|---|---|---|---|
| 30/12 | DEV: Rồng Hổ hai kiểu bàn (tối, nỉ xanh); thêm cửa phụ Tài/Xỉu (lá 7 thua cả hai, x2 = 92,31%), chất (x3,8 = 95%), Đỏ/Đen (x1,9 = 95%), thắng Đỏ/Đen (x4 = 92,53%); mức trả cố định, không theo tỉ lệ riêng của quản trị, chip cửa phụ không tính nổ hũ. Hình rồng, hổ, màn VS (`dev/rongho/`) là ảnh do chủ dự án tự làm bằng công cụ tạo ảnh, xem lại bản quyền/điều khoản trước khi lên LIVE | Chủ dự án yêu cầu làm giống mẫu; luật ở `dev/rongho-luat.js`, LIVE không đổi | Được |
| 30/12 | DEV, câu 18: bàn phòng từ hai người thật thì người thật chỉ ăn chip của nhau. Người thật nhất thì nhận phần góp (Đếm Lá, Sâm Lốc: phần thua) của người thật, trừ phế; ghế tự động nhất thì hoàn chip, ván đó không tính cược, hoa hồng, hũ. Bàn một người thật giữ như cũ | Trước đó 2-3 người biết bài nhau thu về 106-129% tiền cọc; nay cả nhóm không thể quá 100% ở mọi kết quả ván | Được |
| 30/12 | DEV: bật phòng Đếm Lá, Sâm Lốc, Phỏm | Đo lại sau khi đổi luật: không nhóm nào quá 100% (số ở `docs/cloud/hang-cho.md`) | Được |
| 30/12 | DEV, câu 19: phòng Liêng nhiều người. Gà 1 mức, đi vòng từ người thắng ván trước; úp, theo hoặc tố thêm 1 mức, mỗi người nhiều nhất 4 mức một ván; giữ trước 4 mức, tính đúng số đã cược, trả phần dư; người thắng nhận 95% gà. Từ hai người thật thì ghế tự động không được chia bài; một người thật thì y như bàn riêng | Dễ hiểu, có trần nên biết trước mất tối đa bao nhiêu. Đã thử cho máy tố nhiều vòng: người chơi giỏi thu 103-118%, nên không dùng | Được |
| 30/12 | DEV: nổ hũ ở phòng chung chỉ có ở Phỏm, cùng mức và cùng trần 99% với bàn riêng, rút từ dãy số đã cam kết; ván hoàn chip không rút | Bốn trò phòng còn lại nằm trong `CAM_HU`; ván hoàn trả đúng 100% nên thêm hũ là vượt 100% | Được |
| 24/12 | DEV: duyệt "tài khoản bị chiếm" thì khóa mật khẩu cũ và mã khôi phục tới khi đặt lại bằng phiếu; phiếu vẫn chờ 24 giờ, trừ khi khai đúng số điện thoại đã lưu từ 7 ngày trước | Kẻ biết mật khẩu không vào lại được; chống báo giả | Được |
| 24/12 | Lịch cloud kiểm 30 phút một lần (OmegaVI: phút 15 và 45 mỗi giờ). Phiên đang làm ghi trạng thái ít nhất 10 phút một lần; im quá 25 phút thì ca khác vào thay | Chủ dự án yêu cầu: không để trống quá 20-30 phút | Được |
| 24/12 | Số agent phụ: đến hết 03/01/2027 càng nhiều càng tốt (từ 12 trở lên khi đủ việc không đụng cùng file); từ 04/01 tối đa 4 | Chủ dự án chốt: chạy kịp hạn 03/01 | Được |
| 24/12 | DEV: món đổi thưởng ra chip có tổng mức được phát, hết thì tự ẩn; tính vào hạn mức ngày 2 triệu và mức 10 triệu cần người thứ hai duyệt | Trước đó Quản lý tạo được món 1 điểm đổi rất nhiều chip | Được |
| 24/12 | DEV: cộng từ 10 triệu chip hay điểm một ngày cần người thứ hai duyệt; chia quyền Hỗ trợ, Kế toán, Quản lý (đổi gói chip chỉ Chủ) | Một tài khoản quản trị bị chiếm không tự phát được số lớn | Được |
| 24/12 | DEV: công bằng: mỗi người, mỗi trò một hạt cam kết (bắn cá một hạt cho cả mẻ); xếp lại giày Baccarat, Rồng Hổ mỗi ván | Người chơi tự kiểm được kết quả chỉ từ hạt đã mở | Được |
| 24/12 | DEV: giới hạn tự đặt: nới hoặc bỏ chờ 7 ngày; tự khóa 24 giờ tới vĩnh viễn; giờ chơi tính các lần cược cách nhau không quá 5 phút | Siết thì áp ngay, nới thì phải chờ, tránh đổi ý lúc nóng | Được |
| 24/12 | DEV: sổ chip lệch thì máy chủ tự ngừng nhận cược (tắt trong test) | Chặn thiệt hại lan khi có lỗi chip | Được |
| 24/12 | Chốt hoa hồng cộng dồn tổng ngày thay vì cộng lại từng dòng, thêm chỉ mục | Nhanh hơn với cây lớn; đã so sổ cũ và mới giống nhau, đã review | Được |
| 24/12 | DEV: phát hiện nhiều tài khoản chỉ cảnh báo (lưu mã băm mạng và cookie 30 ngày), Chủ khóa thưởng bằng tay, không tự trừ chip; ngưỡng nghi 3 ván và 70% (có liên hệ), 10 ván và 80% (người lạ) | Tránh phạt oan người chung mạng | Được |
| 24/12 | Sao lưu tự động chỉ ở LIVE, **tắt sẵn** (sửa sau review: trước đó mặc định 24 giờ), bật thì giữ 14 bản; cảnh báo ra ngoài tắt sẵn | Có xóa bản cũ mà chủ dự án chưa thử; không xóa bản chép tay, không gửi dữ liệu người chơi ra ngoài | Được |
| 24/12 | DEV: thống kê chip phát, thu đọc từ sổ cái; đối chiếu sổ chạy ở luồng phụ, vẫn kiểm cả sổ | Máy chủ không đứng khi sổ lớn; dòng cũ bị sửa vẫn lộ | Được |
| 24/12 | DEV: máy chủ chỉ nhận đúng mức cược quản trị đặt cho sảnh, sai thì từ chối và ghi nghi vấn (mức vừa đổi trong 1 giờ thì không ghi) | Chặn sửa mức ở trình duyệt, không báo oan bàn đang mở | Được |
| 24/12 | DEV lấy lại mật khẩu: vá 4 lỗi phiếu và đua đổi mật khẩu; ô đăng ký giới hạn báo "tên đã có" 5 lần một giờ, 15 lần một ngày | Chặn chiếm tài khoản và dò tên | Được |
| 24/12 | Chặn mã của đại lý bị khóa; so địa chỉ người giới thiệu cả kiểu băm cũ; đếm dò mã theo dải IPv6 /64 | Bít đường lách kiểm cùng mạng | Được |
| 24/12 | Lô Tô: tờ 3 hàng 5 số, rút tối đa 60 bi trong 90, thưởng x100 tới x1 theo bi kinh, trả về 96,39% | Tỉ lệ tính chính xác được | Được |
| 24/12 | Vườn Trái Ngọt: lưới 5×4, 10 dây, nổ liên tiếp x1 tới x10, trả về khoảng 95,13% (mô phỏng), không lượt miễn phí, hình tự vẽ | Theo `docs/tro-moi.md`; chưa tra nhãn hiệu cho tên | Được |
| 24/12 | Leo Tháp 8 tầng, 4 độ khó, hệ số 0,96 / xác suất; bẫy chỉ rút lúc bấm ô | Trả về 96% ở mọi điểm dừng; không đọc trước được | Được |
| 24/12 | Cào Thẻ: ba hình giống nhau trên 9 ô, x1 tới x100, trả về 96%; cào khoảng 60% thì mở hết | Kết quả chốt lúc mua, cào chỉ để xem | Được |
| 24/12 | Poker Đổi Bài: bảng 800 tới 1 (Đôi J hoàn chip), lá thay chỉ rút lúc bấm Đổi, đổi mức thì ván dở giữ bảng lúc chia | Không đọc trước được lá; ván dở không bị đổi luật | Được |
| 24/12 | Diều Gặp Gió: bỏ qua bấm nhầm ngay sau khi thả (350ms) và ngay sau khi hết ván (500ms) | Hai nút cùng chỗ | Được |
| 24/12 | Dùng nhánh `claude/may-chu-giu-chip` làm nền giữ chip, không viết lại | Phiên trên máy chủ dự án đã làm gần hết các trò | Được |
| 24/12 | Trên DEV: giữ chip đang có khi khóa ví; khách không mang chip vào tài khoản mới, nhận quà chào | Dữ liệu thử, không cần đặt lại; chặn khách tự sửa ví rồi đăng ký | Được |
| 24/12 | Không chặn IP Việt Nam trong code | Chủ dự án nói rõ; mở công khai thì xem lại | Được |
| 24/12 | Công cụ ép bài, ghế máy, can thiệp đồ thị chỉ ở DEV | Chủ dự án chốt: lên LIVE bỏ hết phần gian lận | Không đưa lên LIVE |
| 24/12 | "Doanh thu" trong báo cáo tính bằng chip | Chưa bán chip | Được |
| 24/12 | Chưa gộp vào `main` cho tới khi các phần đang làm ghép xong và test đạt | Tránh đưa bản dở vào nhánh chính | Được |
| 24/12 | Khóa ví làm trước, không mở thêm tính năng mới cho tới khi xong | Đánh giá cho thấy tài khoản thường tự ghi được 9 tỷ chip trên máy chủ LIVE tạm | Được |
| 24/12 | LIVE chỉ phục vụ tệp trong danh sách cho phép, có gói LIVE không chứa mã DEV | Bảo đảm công cụ gian lận không lọt sang LIVE | Không nên |
| 24/12 | Đầu tư và hoa hồng tầng chưa đưa lên LIVE | Ba gói mặc định đều chắc chắn lời, chip lời do máy chủ tự sinh | Chủ dự án quyết lúc review |
| 24/12 | Sau khi khóa ví, làm tiếp theo thứ tự: người chơi tự kiểm kết quả, biên lai từng ván, giới hạn và tự loại trừ, cầu dao tự ngừng nhận cược khi sổ lệch | `docs/thieu-gi-de-van-hanh.md`: đáng làm nhất, dùng được cả khi chip miễn phí | Được |
| 24/12 | Chưa làm thanh toán thật, KYC, xin giấy phép | Cần luật sư trả lời trước: giấy phép Curaçao có thể không cho nhận người ở Curaçao | Chủ dự án quyết |
| 24/12 | Làm ngay thống kê chip đã phát và chỉnh mức phát, song song với khóa ví | Chủ dự án yêu cầu trực tiếp, nên không chờ theo thứ tự đã định | Được |
| 24/12 | Quản trị phải có xác thực hai lớp khi chạy `HTTPS=1`; bản ở máy thì tùy chọn | Lộ mật khẩu quản trị là mất cả trang; ở máy nhà thì không nên gây phiền | Được |
| 24/12 | Bốn vai trò quản trị; tài khoản có sẵn là Chủ; người khác cộng trừ tối đa 2 triệu chip mỗi ngày | Giảm thiệt hại khi một tài khoản bị chiếm hoặc lạm quyền | Được |
| 24/12 | Bản DEV không có công tắc mở ra mạng | DEV không hỏi mật khẩu và ép được kết quả | Không nên |
| 24/12 | Xóa tài khoản là bỏ tên, số điện thoại và chip, giữ dòng sổ cũ | Xóa hẳn thì sổ không còn khớp | Được |
| 24/12 | Giữ trần cấu hình hoa hồng 5%, không hạ xuống 1% | Mức mặc định chi tối đa khoảng 0,95%, dưới phần nhà cái giữ ở Baccarat (1,06%); trên 1% quản trị đã cảnh báo đỏ. Hạ trần thì phải sửa nhiều bài thử | Được: xét lại trước khi lên LIVE |
| 24/12 | DEV: khóa ví. Chip cũ giữ nguyên thành "số dư đầu"; tài khoản mới không nhận chip của khách; ván dở cũ ở trình duyệt được hoàn tiền đặt một lần | Theo mục "Tạm chọn trên DEV"; máy chủ không kiểm được ván dở cũ thắng hay thua nên hoàn vốn | Được, trước khi lên LIVE |
| 24/12 | Địa chỉ máy chủ chỉ khai ở `may-chu.env`; trang web và máy chủ cùng một tên miền | Đổi máy chủ không phải sửa mã; không phải mở quyền gọi từ trang khác | Được |
| 24/12 | Gộp nhánh làm việc vào `main` | Chủ dự án giao làm phần chờ và tự quyết; `node --test` 584/584 | Được: revert commit gộp |
| 26/12 | DEV: chip thưởng phải cược đủ 5 lần mới rút (quản trị cộng chip mặc định không tính); mỗi ván tính phần thắng thua thật, bắn cá tính tiền đạn; chưa đủ thì chặn cả lệnh rút | Chặn nhận quà rồi rút, chặn đặt hai cửa để quay vòng; Anh cho tối đa 10 lần | Được: tắt ở trang Nạp, rút quản trị |
| 26/12 | DEV: trần rút 2 triệu chip mỗi tuần, 5 triệu mỗi tháng (thêm vào trần ngày) | Giữ trần ngày 500 nghìn không bị cộng dồn không giới hạn | Được: đặt 0 để bỏ |
| 28/12 | DEV: trần rút còn 80.000 chip mỗi tuần, 200.000 mỗi tháng (thay dòng 26/12) | Đổi đơn vị 1 chip = 1.000 đ, trần cũ không còn chặn được gì; hạ cùng tỉ lệ 1/25 với trần ngày | Được: chỉnh ở trang quản trị |

## Trước khi lên LIVE: gắn lại nhãn máy (và ghi rõ đám đông cược mô phỏng nếu đưa lên)
Chủ dự án chốt 30/12: bản DEV không gắn nhãn máy; LIVE phải có nhãn. Chỗ DEV đã bỏ hoặc chưa hề gắn:
- `dev/tenban.js`: ẩn `.nhan-may` (nhãn "Máy" của `g/tienlen.js`, `g/phom.js`, `g/lieng.js`; Đếm Lá, Sâm Lốc dùng chung) và đổi chữ "máy" ở bàn bài thành "đối thủ". Không đưa tệp này lên.
- `dev/phong-texas-web.js`: đã bỏ dòng `<p class="tx-may">Tự động</p>` dưới tên ghế tự động; `dev/phong.css`: đã bỏ ba dòng `.tx-may`.
- Chưa có nhãn, đưa lên thì phải thêm: ghế tự động ở phòng Tiến Lên, Đếm Lá, Sâm Lốc, Phỏm, Liêng (`dev/phong*-web.js`); danh sách "Bàn đang chạy" toàn máy (`dev/phong-web.js`); tên đám đông cược mô phỏng ở bàn chung (`dev/banchung.js`, ghế `may`); người bắn mô phỏng ở bắn cá (`g/luoi.js` bản LIVE đang ghi "Máy 1..3").
- Biệt danh giống người thật (`dev/biet-danh.js`) không đóng vào gói LIVE. Câu luật "đối thủ tự động", "ghế tự động" ở DEV vẫn giữ vì nói cách tính chip.

## Ca `ca-3012-0350` (30/12): 4 việc chủ dự án giao — XONG DEV, ĐÃ REVIEW, ĐÃ GỘP main
- Chống bắt tay ở phòng chung: cùng thiết bị, cùng mạng hoặc cặp đã bị dò thì xếp khác bàn (`dev/phong-chan.js`), không chọn được bàn. Dò thêm Phỏm, Liêng.
- Hiệu ứng thắng chung 3 bậc (`dev/thangvan.js`). Bắn cá: ảnh nét rồng trùm, súng, đạn, xu. Phòng Texas Hold'em (`dev/phong-texas.js`). LIVE: chỉ đổi hình và mã bắn cá; bốn phần còn lại chỉ ở DEV.
- Đã tự chọn (chủ dự án review): Texas một người thật là bàn tập hoàn đủ chip (ăn chip thật thì cách đánh đơn giản thu 130,4% ± 2,7); từ hai người thật ghế tự động ngồi ngoài; xong ván lật hết bài để kiểm ván; phế 5%. Thắng lớn từ 8 lần, cực lớn từ 25 lần. Rồng nét 20 khung (bản 40 khung tốn khoảng 78 MB); súng là phù điêu dựng từ hình cũ. Liêng chỉ dò dịp chưa ai tố và đối tác chưa đi.
- Còn hở: hai máy, hai mạng khác nhau vẫn ngồi chung tới khi bị dò; Liêng cần khoảng 1.000 ván cùng bàn mới bắt được; bộ dò chưa soi Texas; người chung 4G, wifi bị tách bàn; chữ Texas chưa dịch; chưa thử trên điện thoại thật.

## 30/12: đám đông mô phỏng ở bàn chung DEV — PHẢI XỬ LÝ TRƯỚC KHI LÊN LIVE
- Chủ dự án yêu cầu: tổng cược mỗi cửa và số người ở bàn chung DEV cộng thêm đám đông mô phỏng (chỉ là hình ở trình duyệt, không vào máy chủ, sổ chip, lịch sử, tỉ lệ hay hũ). Bản DEV không gắn nhãn (chủ dự án: "Làm ở bản DEV thì cần gì nhãn, bỏ nhãn ra đi. Ghi vào note là lên LIVE thì gắn nhãn vào là xong.").
- **Trước khi lên LIVE:** bỏ đám đông mô phỏng, hoặc ghi rõ nhãn là số ảo ngay cạnh số. Không đưa nguyên như DEV: người chơi sẽ tưởng là người thật.
- Tệp: `dev/cuocao.js` (số mô phỏng), `dev/banchung.js` (cộng vào tổng cửa, dòng "+N khách"), `dev/banchung-hieuung.js` (dòng "N người" và chip chất đống).
- Gói LIVE hiện không chứa; `test/cuochay.test.js` giữ điều đó, không được gỡ.

## Hũ nhảy số mô phỏng và suýt trúng (30/12, chỉ DEV, chủ dự án quyết để nghiên cứu và test)

**Trước khi lên LIVE: hũ nhảy số mô phỏng và suýt trúng phải bỏ.** Tệp: `dev/mophong.js`, `dev/mophong-web.js`, `dev/mophong-quantri.js` (kèm dòng `./dev/mophong.js` trong `dev.js`, mục `mophong` trong `dev/phanquyen-dev.js`). Gói LIVE (`dong-goi.js`) không chép các tệp này; `test/mophong.test.js` canh bằng chuỗi `MOPHONG_CHI_DEV`.

- Hũ số lớn ở sảnh và trong 11 trò quay chỉ là hình tính theo đồng hồ, ghi "MÔ PHỎNG": không vào sổ chip, hũ thật, biên lai, tỉ lệ.
- Suýt trúng chỉ diễn khi ván không trả chip nào (khoảng một nửa số ván đó): cột cuối dừng chậm, hình lớn trượt sát dòng; Vòng Quay Lộc thì kim bò qua ô bên cạnh. Kết quả, số trả, mã băm kiểm công bằng không đổi.
- Hai công tắc ở quản trị DEV, mục "Hũ số, suýt trúng (DEV)", mặc định bật, chỉ Chủ đổi.

## Hai trò bắn máy bay, xe tăng (30/12, chỉ DEV)

- `khongchien` Vùng Trời Thép, `thietgiap` Chiến Trường Thép: chung bộ máy, bảng hệ số và tỉ lệ trả với Mẻ Lưới Đầy (`g/luoi.js`), chỉ khác hình và tên. Chủ dự án chốt: làm DEV trước, lên LIVE sau.
- **LIVE hiện không có hai trò này.** Phần khai trò nằm giữa dấu `/*{DEV*/ ... /*LIVE:}*/` ở `config.js`, `g/luoi.js`, `g/choi.js`, `g/anh.js`, `g/sanhsong.js`, `soi.js`; màu riêng ở `dev/xeban.css`; tên tiếng Anh ở `vanhanh-dich.js`; `dong-goi.js` (`TRO_DEV`) không chép hình. `test/xeban.test.js` canh.
- **Khi đưa lên LIVE:** bỏ các dấu đó và `chiDev: 1`, chuyển `dev/xeban.css` vào `g/luoi.css`, hai dòng tên từ `vanhanh-dich.js` sang `g/en.js`, bỏ `TRO_DEV` trong `dong-goi.js`.
- Chọn sảnh: hai trò dùng màn chọn sảnh sẵn có của bắn cá (mức theo `SANH`, máy chủ từ chối mức ngoài bảng), nên không thêm vào màn chọn phòng DEV (`dev/phongcuoc-luat.js`).

## Hình chủ dự án gửi (30/12, chỉ DEV) — RÀ QUYỀN DÙNG TRƯỚC KHI LÊN LIVE

- Nguồn: hình do **công cụ AI của chủ dự án** tạo, lưu nguyên ở `assets/generated/chuga/` (dấu sao nhỏ ở góc ảnh giữ nguyên). **Trước khi lên LIVE phải rà quyền dùng** (điều khoản công cụ tạo hình, dấu ở góc, hình người, chữ JACKPOT). Gói LIVE (`dong-goi.js`) chưa chép hình nào; `test/chuga.test.js` canh.
- `dev/chuga.js`, `dev/chuga.css`: màn mở Mẻ Lưới Đầy (`logo-me-luoi`) và ba cửa chọn sảnh với trùm `coc-vang`, `bach-tuoc`, `ca-nha-tang`; người chia bài Xóc Đĩa (`chia-aodai`), Rồng Hổ bàn nỉ (`chia-do`); khung biển hũ mô phỏng (`khung-hu`, số in sẵn đã tô nền che ở bản `dev/chuga/khung-hu.webp`).
- Năm tấm còn lại trong `chuga/linh/` (chỉ DEV): `co-gai-ghe-do` chia bài Baccarat và Rồng Hổ Live; `khung-jackpot` làm khung màn nổ hũ (số in sẵn đã che, số chip thật chạy trong khung); `ban-ni` trang trí màn chọn bàn các trò bài (đã xoá tỉ lệ in sẵn vì không đúng luật game); `coc-vang-lon` ở Thắng Lớn / Đại Thắng; `bach-tuoc-lon` ở cửa sảnh Mẻ Lưới Đầy. Dấu sao ở góc các tấm này đã xoá theo yêu cầu chủ dự án.
- 02/01/2027 (chỉ DEV): hình tĩnh `co-gai-ghe-do` thay bằng hoạt ảnh 34 khung `chuga/chia-bai.webp` (chia rồi thu bài, ghép từ dải 24 và dải 20 khung, bỏ 10 khung đầu dải thu vì trùng hoặc lệch mạch) (`nguon/chiabai.py`). Vì ô và bàn Casino Live cũ không còn vào được ở DEV (banchung thay bằng cổng ngoài), tự thêm người chia này vào bàn Baccarat chung; bàn Rồng Hổ tối không còn chỗ nên không thêm.
- Ba cửa sảnh không thêm mức: bắn cá có hai sảnh, cửa ba là nửa mức đạn cao của Sảnh Lớn. Luật, hệ số, tỉ lệ, trùm trong trận của bắn cá không đổi.
- `phao-dai-bay`, `phao-dai-xich` thay hình trùm của `khongchien`, `thietgiap` qua `assets/generated/nguon/chuga.py` (dùng lại cho xe, máy bay sau): dải xích cuộn lúc vẽ, cánh quạt trong ảnh xóa đi để game vẽ quay. `xe.py` chạy lại cho hai loại này sẽ ghi đè, phải chạy `chuga.py` sau.
- Chủ dự án yêu cầu chuyển động tối thiểu 25 đến 30 khung: trùm mới cuộn liên tục theo màn hình; các xe dựng 3D còn lại lưu 8 khung mỗi mắt xích và hòa hai khung kề nhau, chưa phải 30 khung riêng.

## Hình xe tăng, máy bay chủ dự án tự tạo (31/12, chỉ DEV)

- 38 hình ở `assets/generated/chuga/xe/` (ảnh gốc giữ nguyên); `nguon/chuga.py` cắt, thu nhỏ, giữ dấu sao ở góc. Gói LIVE không chép hình nào.
- `thietgiap`: xe1 Tăng hạng nhẹ, xe3 Tăng chủ lực, xe2 Pháo tự hành, xe4 thay Xe phóng tên lửa (đổi tên thành **Tăng nòng đôi** cho đúng hình), xe5 Tăng hạng nặng; `trum-xe-do` làm hình ô sảnh. `khongchien`: `mb-tiem-kich` là Tiêm kích phản lực, `mb-nem-bom` là Oanh tạc cơ hạng nặng.
- Vùng trúng đạn (`cao`) chỉnh theo hình mới; hệ số, tỉ lệ trả, luật giữ nguyên.
- Chưa dùng: `trum-xe-chinh` (nhìn chính diện), `trum-xe-den` (nhìn chéo), các bảng linh kiện trừ `bang-03` và `bang-08`, `mau-*` (ảnh nhiều góc; `mau-01` là tháp xe4).
- `xe.py` chạy lại sẽ ghi đè các loại này, phải chạy `chuga.py` sau.

## Loài mục tiêu mới ở ba trò bắn (31/12, chỉ DEV)

- Loài mới là biến thể hình (`g/luoi.js`, `LU_BIENTHE`): giữ id, hệ số, tỉ lệ bắt, số con tối đa và cách thả của loài gốc; mỗi lần thả chia đều giữa loài gốc và các biến thể. Máy chủ không đổi.
- Mẻ Lưới Đầy 10 loài cá từ hình chủ dự án (`chuga/ca/` 8 loài, thêm bạch tuộc và cá nhà táng gửi trước), mỗi con 30 khung bẻ lưới đuôi, vây, râu, tua từ một tư thế, khung kề nhau được hoà khi vẽ. Không nội suy giữa 4 tư thế vì chúng lệch nhau nhiều, hoà vào nhau sẽ thành bóng đôi.
- Vùng Trời Thép 6 loại, Chiến Trường Thép 7 loại (`nguon/bienthe.py` dựng 11 loại; `nguon/chuga.py` ghép 2 tăng và 1 phi cơ từ `bang-03`, `bang-08`).
- Ô sảnh DEV của Mẻ Lưới Đầy, Biển Băng, Vực Sâu, Săn Thủy Quái có thêm biểu tượng cá (`*-to.webp`).
- Hình cá ở `assets/generated/cadev/`; `dong-goi.js` không chép thư mục này.

## Điện thoại cùng wifi vào bản DEV (31/12, chỉ DEV)

- `node dev.js --dienthoai` mở thêm một cửa ở địa chỉ mạng nội bộ (`dev/dienthoai.js`): chỉ đường có tên trong danh sách, chỉ tài khoản thử, có mã đổi mỗi lần chạy. Máy chủ DEV vẫn chỉ nghe 127.0.0.1; gói LIVE không có gì của chế độ này.
- Sau review: mỗi máy tối đa 40 kết nối, đổi tài khoản và đăng xuất tính vào giới hạn tốc độ, bỏ qua card NordLynx.

## Quyền dùng hình AI (31/12)

- Chủ dự án xác nhận mọi hình trong `assets/generated/` và `D:\Code\tank` do chính họ tạo, nên không cần rà quyền hình AI trước khi lên LIVE. Dấu sao ✦ và chữ JACKPOT vẫn được xử lý theo yêu cầu riêng về giao diện, không phải vì quyền.

## Giai đoạn DEV và luật khung hình (01/01/2027)

- Chủ dự án chốt: chỉ làm DEV, không kiểm LIVE cho tới khi DEV ổn hết; mỗi loài ít nhất 20 đến 30 khung; hình đại diện bàn 10 đến 15 khung; bảng luật nằm sau nút nhỏ. Ghi ở `docs/cloud/LUAT.md`.
- "Vùng Trời Thép" đổi tên thành "Bầu Trời Lửa" (mã trò `khongchien` giữ nguyên).
