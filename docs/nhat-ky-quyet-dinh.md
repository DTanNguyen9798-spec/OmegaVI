# Nhật ký quyết định

24/12/2026: chủ dự án cho phép Claude tự quyết mọi việc của OmegaVI, kể cả phòng thủ và phần chip; ghi lại ở đây và báo cáo khi được hỏi. Mới nhất ở trên. Mỗi dòng: ngày, quyết định, lý do, đổi lại được không.

**Vẫn hỏi chủ dự án trước:** tiêu hoặc thu tiền thật, mở trang ra công chúng, ký hay nộp giấy tờ, xóa dữ liệu hoặc việc không lấy lại được.

| Ngày | Quyết định | Lý do | Đổi lại |
|---|---|---|---|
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

## Ca `ca-3012-0350` (30/12): 4 việc chủ dự án giao — XONG DEV, ĐÃ REVIEW, CHƯA GỘP main
- Chống bắt tay ở phòng chung: cùng thiết bị, cùng mạng hoặc cặp đã bị dò thì xếp khác bàn (`dev/phong-chan.js`), không chọn được bàn. Dò thêm Phỏm, Liêng.
- Hiệu ứng thắng chung 3 bậc (`dev/thangvan.js`). Bắn cá: ảnh nét rồng trùm, súng, đạn, xu. Phòng Texas Hold'em (`dev/phong-texas.js`). LIVE: chỉ đổi hình và mã bắn cá; bốn phần còn lại chỉ ở DEV.
- Đã tự chọn (chủ dự án review): Texas một người thật là bàn tập hoàn đủ chip (ăn chip thật thì cách đánh đơn giản thu 130,4% ± 2,7); từ hai người thật ghế tự động ngồi ngoài; xong ván lật hết bài để kiểm ván; phế 5%. Thắng lớn từ 8 lần, cực lớn từ 25 lần. Rồng nét 20 khung (bản 40 khung tốn khoảng 78 MB); súng là phù điêu dựng từ hình cũ. Liêng chỉ dò dịp chưa ai tố và đối tác chưa đi.
- Còn hở: hai máy, hai mạng khác nhau vẫn ngồi chung tới khi bị dò; Liêng cần khoảng 1.000 ván cùng bàn mới bắt được; bộ dò chưa soi Texas; người chung 4G, wifi bị tách bàn; chữ Texas chưa dịch; chưa thử trên điện thoại thật.

