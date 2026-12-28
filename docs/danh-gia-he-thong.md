# Đánh giá hệ thống OmegaVI

Viết ngày 24/12/2026, trên nhánh `claude/omegavi-ban-local-kiayj2` (tới commit 62f1740). Dành cho chủ dự án đọc để quyết. Không phải ý kiến luật sư. Phần bán chip, marketing, hỗ trợ và bảng giữ hay bỏ từng tính năng nằm ở `ke-hoach-van-hanh.md`.

**Cập nhật tối 24/12/2026.** Bài viết ở commit 62f1740; từ đó nhiều việc đã xong. Chỗ đã đổi ghi **[Xong]** (LIVE cũng có), **[Xong DEV]** (LIVE chưa có) hoặc **[Một phần]**, chỉ ghi khi đã thấy mã hoặc test. Chỗ không ghi gì là chưa làm hoặc chưa kiểm lại. Kết luận 2 vẫn đúng: thử lại 24/12, tài khoản LIVE vẫn tự ghi được 9 tỷ chip; cùng cách đó trên DEV thì ví giữ nguyên.

## 1. Kết luận
1. **DEV dùng để nghiên cứu được.** Phần lớn yêu cầu đã có hoặc đang làm.
2. **LIVE chưa mở cho người lạ được.** Tôi thử trên máy chủ LIVE tạm: đăng ký một tài khoản rồi tự ghi 9 tỷ chip vào ví, máy chủ nhận và số đó hiện lên bảng xếp hạng.
3. **Chưa thấy tính năng gian lận nào của DEV mở được từ máy chủ LIVE.** Nhưng mã DEV vẫn nằm chung thư mục, và các test chỉ chặn theo tên đã biết, nên tính năng mới có thể lọt mà không test nào báo.
4. **Đầu tư và hoa hồng nhiều tầng không được đi cùng chip bán bằng tiền.** Ghi rõ luật chơi không làm nó hết là mô hình Ponzi: tiền trả lãi vẫn không có nguồn nào ngoài người mua sau.

Cách kiểm: đọc code, chạy `node --test` (441 bài, đạt hết), chạy `node dev.js angian maychu`, và tự gọi thử máy chủ LIVE tạm. Chưa mở trình duyệt, chưa thử điện thoại thật, chưa thử với nhiều người qua mạng thật.

## 2. Từng yêu cầu
**Có**: đã ở nhánh chính. **Đang làm**: agent khác giữ, chưa vào nhánh chính lúc viết. **Thiếu**: chưa có và chưa thấy ai làm.

### Máy chơi và bàn bài (`yeu-cau-may-choi.md`)
| Yêu cầu | Tình trạng | Bằng chứng, ghi chú |
|---|---|---|
| Máy 5 cấp, chỉnh cấp theo trò và ghế | **[Xong DEV]** | Tiến Lên, Đếm Lá, Phỏm, Liêng, Sâm Lốc. `dev/maycap*.js`, `test/maycap.test.js` |
| Máy tự học, xem số ván đã học, đặt lại | **[Xong DEV]** | Như trên; ván ép bài không tính. Liêng không tự học |
| Đo tỉ lệ người chơi ăn lại từng cấp | **[Một phần]** | Đã đo, số ở `cloud/hang-cho.md`. Liêng dưới 100% ở mọi cấp; Tiến Lên, Đếm Lá chưa chứng minh được với người chơi giỏi nhất nên hũ vẫn khóa. Trước khi sửa: người chơi giỏi ăn 136% ở Tiến Lên và 116% ở Đếm Lá (`cloud/hang-cho.md`, tôi không đo lại) |
| Quản trị vào bàn, xem bài mọi ghế | Có | `dev/ban-may-chu.js`, `test/banbai.test.js` |
| Ép bài ván sau, chọn lá sắp ra | Có | Như trên. 10 trò bài |
| Nhiều quản trị, mỗi người một ghế, hết ghế thì báo đầy | Có | Có test |
| Công tắc "Tự đánh" hoặc "Máy tự chơi" | Có | Tiến Lên, Đếm Lá, Sâm Lốc (cả bước báo Sâm), Phỏm, Liêng (chọn sẵn trước khi người chơi đi). Trò có nhà cái đánh theo luật cố định nên không có công tắc |
| LIVE không có mã ép bài | Có | Có test cho đường gọi, tệp và mã nạp |

### Giới thiệu và đầu tư (`yeu-cau-gioi-thieu.md`, `yeu-cau-dau-tu.md`)
| Yêu cầu | Tình trạng | Bằng chứng, ghi chú |
|---|---|---|
| Mã giới thiệu, cây, cấp bậc, hoa hồng, thưởng doanh số và quản lý, trang quản trị | Có | `gioithieu.js`, `test/gioithieu.test.js`. Mới vào nhánh chính trong lúc viết |
| Trang hoa hồng và cấp bậc cho người chơi | Có | Mã và link mời, hoa hồng theo từng người mình giới thiệu và tổng, mọi cấp, còn thiếu bao nhiêu, sổ từng khoản. `gioithieu-web.js`, `test/gioithieu.test.js` |
| Trang đại lý, mã khuyến mãi theo cấp đại lý | Có, chỉ DEV | `khuyenmai.js`, `daily.html`, `qt-khuyenmai.html`, `test/khuyenmai.test.js` |
| Báo cáo toàn trang: so kỳ, dự báo | Có, chỉ DEV | `baocao-kytinh.js`, `test/baocao-kytinh.test.js` |
| "Đầu tư": gói, trả theo kỳ, không trả hai lần, báo cáo, đẩy đồ thị, tạm dừng | Có | `dautu.js`, `test/dautu.test.js`. Đồ thị chỉ để xem, không đổi số chip trả |
| Đầu tư "theo hướng minh bạch hơn" | Chưa có thiết kế | Cả ba gói mặc định đều chắc chắn lời (2%, 4%, 7%), chip lời do máy chủ tự sinh. Xem câu hỏi 2 |

### Ngôn ngữ, 18+, sảnh
| Yêu cầu | Tình trạng | Bằng chứng, ghi chú |
|---|---|---|
| Các ngôn ngữ phổ biến và tiếng Curaçao (Papiamentu) | **[Xong]** | Việt, Anh và 16 tệp `g/ngu*.js`. Là máy dịch, chưa có người bản ngữ soát |
| DEV mặc định tiếng Việt | Có | Chưa chọn thì là tiếng Việt, kể cả trên LIVE |
| Logo 18+ | Có | Ở đầu và chân sảnh. Chỉ là nhãn |
| Hỏi đủ 18 tuổi trước khi vào sảnh | Có | Chưa trả lời, hoặc trả lời chưa đủ, thì không mở được trò và quà ở sảnh. **Là tự khai, không phải kiểm tuổi**: khai sai vẫn vào được. Chỉ nhớ ở máy người chơi, không lưu ngày sinh, không gửi máy chủ. `app.js`, `test/tuoi.test.js` |
| Bỏ người chia bài ở ô sảnh | Có một phần chưa kiểm | Mã vẽ đã gỡ ở ô Tiến Lên, Phỏm, Xì Dách, Baccarat; chưa mở trình duyệt xem lại từng ô |

### Curaçao và bán chip (`ban-chip-curacao.md`)
| Việc | Tình trạng | Ghi chú |
|---|---|---|
| Bán chip qua Google Play | Thiếu, đúng chủ ý | Mới ở mức nghiên cứu. Chưa có app Android, chưa có kiểm biên lai |
| Số điện thoại Curaçao (+599) | Thiếu | `dangky.js` chỉ nhận số di động Việt Nam |
| Giờ Curaçao | Thiếu | Điểm danh, sự kiện, báo cáo tính theo giờ máy chủ; tài liệu đang dặn đặt giờ Việt Nam |

## 3. Lỗ hổng bảo mật
| Mức | Lỗ hổng | Kiểm thế nào | Cách xử lý |
|---|---|---|---|
| **Rất nặng** **[Xong DEV, LIVE còn hở]** | Người chơi tự ghi chip tùy ý (`PUT /api/save`) | Tự thử trên LIVE tạm: ghi 9 tỷ, máy chủ nhận | Máy chủ giữ chip ở mọi trò, rồi khóa đường này |
| **Rất nặng** **[Xong DEV, LIVE còn hở]** | Đăng ký mang theo ví khách tự sửa | Tự thử: mang 5 triệu chip vào | Không nhận chip từ ví khách, tặng quà chào cố định |
| **Nặng** **[Xong DEV, LIVE còn hở]** | Chip giả chảy vào chỗ khác | Tự thử: nạp 5 triệu chip giả vào bàn Casino Live được. Hoa hồng tính trên cược ở đó, gói đầu tư cũng trừ từ ví này | Hết khi khóa chip. Trước đó mọi số liệu chip chỉ để tham khảo |
| **Nặng** **[Xong]** vai trò, hai lớp, hạn mức ngày; **[Xong DEV]** người thứ hai duyệt (`phongthu.js`, `test/phongthu.test.js`, `test/quyen-duyet.test.js`) | Mọi quản trị có quyền như nhau: cộng tới 1 tỷ chip mỗi lệnh, đổi tỉ lệ. Chỉ có mật khẩu | Đọc `quantri.js`, `server.js` | Chia quyền xem, vận hành, chủ; mã xác thực thứ hai; lệnh lớn cần người thứ hai duyệt |
| Vừa **[Xong DEV]** | Khai đủ ván để lấy quà nhiệm vụ mà không chơi | `angian`: lọt | Máy chủ tự đếm ván |
| Vừa **[Xong DEV]** | Vòng quay ngày lúc nào cũng khai trúng ô 100 | `angian`: lọt, tối đa 100 điểm mỗi lượt | Máy chủ quay |
| Vừa | Captcha chữ số (LIVE và DEV, hỏi khi đăng ký dồn dập) chỉ chặn bot đơn giản | Đọc `dangky.js` | Dùng dịch vụ như Turnstile |
| Vừa **[Xong]** | Người chơi chưa đổi được mật khẩu, chưa xóa được tài khoản | Không thấy đường gọi nào | Phải có trước khi mở |
| Nhẹ **[Một phần]**: HSTS đã có khi `HTTPS=1`; phông chữ đã nằm trên máy chủ của mình, không còn tải từ Google | Chưa ép trình duyệt luôn dùng HTTPS (HSTS) khi chưa đặt `HTTPS=1` | Xem phản hồi máy chủ | Bật khi có tên miền |

Đã chặn tốt trong lần thử: vào quản trị không quyền, dò mã quà, nhận quà hai lần, ghi vào ví người khác, gọi từ trang web lạ, mở nhầm dữ liệu DEV và LIVE.

Lần này **không sửa code**: các lỗ nặng cần chuyển chip về máy chủ hoặc cần bạn quyết, không vá nhỏ được.

### Việc lớn đã làm nhưng chưa gộp
**[Xong DEV]** 24/12: nhánh đã gộp, ví đã khóa, ép bài chạy ở máy chủ (`dev/ban-may-chu.js`, `test/vi.test.js`, `test/banbai-maychu.test.js`). `node dev.js angian maychu`: 152 CHẶN, 0 LỌT. Chỉ còn việc 3, đưa lên LIVE. Đoạn dưới là lúc viết.

Bạn đã duyệt chuyển chip lên máy chủ (`yeu-cau-may-chu-giu-chip.md`). Nhánh `claude/may-chu-giu-chip` đi trước 21 commit và ghi là máy chủ DEV đã rút kết quả cho mọi trò. Tôi thấy mã của các trò ở đó nhưng chưa chạy test của nhánh. Còn ba việc:

1. **Chưa khóa** đường ghi chip, nên gộp xong vẫn hở cho tới khi khóa.
2. **Công cụ ép bài sẽ mất tác dụng nếu chỉ gộp.** Nó đang can thiệp ở trình duyệt, còn kết quả lúc đó do máy chủ rút (với người đã đăng nhập). Đây là suy ra từ code, chưa chạy bản gộp. Phải chuyển phần ép bài của DEV sang máy chủ cùng lúc. Gộp thử thì hai nhánh chỉ đụng nhau ở `dev.js`.
3. **Phần này mới gắn vào DEV.** Lên LIVE phải nối vào `server.js` mà không kéo theo phần sắp kết quả của DEV.

## 4. Chỗ tính năng DEV có thể lọt sang LIVE
LIVE chạy `server.js`, DEV chạy `dev.js`. Trên LIVE tạm, `/dev`, các tệp ép bài, tệp giới thiệu đều trả "không tìm thấy". Lúc viết còn năm chỗ hở; nay chỗ 1 đến 4 **[Xong]** (`tep-live.js`, `dong-goi.js`, `test/tep-live.test.js`: danh sách đường gọi và tệp được phép, gói LIVE không có mã DEV), chỗ 5 đã chặn thêm: DEV từ chối nghe ngoài máy và từ chối yêu cầu qua đường hầm (`test/phongthu.test.js`).

1. **Test chặn theo tên đã biết.** Tính năng mới tên khác thì không test nào báo. Nên có test ngược lại: LIVE chỉ được có đúng danh sách đường gọi và tệp đã duyệt, thừa một cái là báo lỗi.
2. **Mọi tệp `.js`, `.css` đặt trong thư mục `g/` tự động mở ra trên LIVE.** Đừng để mã DEV ở đó. Câu dịch của tính năng DEV nằm trong tệp ngôn ngữ ở `g/` cũng sẽ lộ tên tính năng.
3. **`server.js` có nhánh nạp giới thiệu và đầu tư**, chỉ mở khi là DEV. Tôi thử trên LIVE tạm: không có đường gọi nào, và có test. Vẫn nên gỡ hẳn khi đóng gói.
4. **Chưa có bước đóng gói máy chủ LIVE.** Chép nguyên thư mục lên thì mã ép bài nằm trên máy thật, ai vào được máy đó là chạy được. Cần một lệnh đóng gói bỏ `dev.js`, `dev/`, `gioithieu*`, `dautu*`, `docs/`, `test/`.
5. **Trang DEV không hỏi mật khẩu**, chỉ an toàn vì máy chủ DEV chỉ nghe trên chính máy đó. Đừng đưa DEV lên mạng hay mở đường hầm cho người khác vào.

DEV còn giấu nhãn "Máy" trên tên tài khoản máy. LIVE tự hiện lại nhãn, có test.

## 5. Danh sách chốt trước khi lên LIVE
Thiếu một mục trong phần A hoặc B thì chưa mở. Dấu [x] là đã thấy mã và test ngày 24/12; phải kiểm lại trên đúng gói đem lên.

**A. Bỏ khỏi LIVE**
- [x] Ép bài, chọn lá sắp ra, ghế máy bí mật, xem bài người chơi
- [x] Sắp kết quả, "suýt trúng" dàn dựng, nổ hũ giả
- [x] Đầu tư trả lãi, đẩy đồ thị (không có trong gói LIVE)
- [x] Hoa hồng nhiều tầng: hiện không có trong gói LIVE (bắt buộc nếu bán chip; nếu chip miễn phí thì chờ câu hỏi 2)
- [x] Tài khoản thử, chip thử, sự kiện mẫu của DEV (dữ liệu DEV và LIVE tách riêng, không mở nhầm được)
- [x] Test danh sách cho phép và lệnh đóng gói (mục 4) đã có và đạt

**B. Phải có**
- [ ] Máy chủ rút kết quả và giữ chip ở mọi trò; `PUT /api/save` không đổi được chip (xong trên DEV, LIVE chưa)
- [ ] `node dev.js angian` không còn dòng LỌT nào về chip (phần `maychu` đã hết; thử từng trò theo kiểu chơi ở trình duyệt thì còn, ví dụ Liêng 10 dòng LỌT)
- [ ] Tiến Lên, Đếm Lá đo lại dưới 100% với người chơi giỏi
- [ ] Mọi máy ghi "Máy"; tỉ lệ trả công bố, áp chung mọi người
- [x] Hỏi xác nhận đủ 18 tuổi trước khi vào sảnh (tự khai, không phải kiểm tuổi; trang mở riêng ngoài sảnh như bàn VIP trên DEV chưa hỏi)
- [x] Đổi mật khẩu, xóa tài khoản
- [ ] Điều khoản, chính sách riêng tư (đã có bản nháp `dieukhoan.html`, `riengtu.html`, chờ luật sư), kênh khiếu nại (DEV có trang hỗ trợ)
- [x] Phân quyền quản trị và xác thực hai bước (bắt buộc khi `HTTPS=1`)
- [ ] HTTPS, tên miền, múi giờ đã chọn
- [ ] Sao lưu tự động ra máy khác, **đã thử khôi phục một lần** (có mã sao lưu và lệnh thử khôi phục; đang tắt, chưa tự chép ra máy khác)
- [ ] Báo khi máy chủ ngừng hoặc lỗi (có cảnh báo qua webhook, đang tắt; máy chủ ngừng hẳn thì không báo được)
- [ ] Đo tải qua mạng thật, thử điện thoại thật
- [ ] Ý kiến luật sư bằng văn bản cho mỗi nước nhắm tới

**C. Chỉ khi bán chip**: kiểm biên lai Google ở máy chủ, xử lý hoàn tiền, hạn mức chi, tự khóa mua, chặn theo nước. Chi tiết ở `ban-chip-curacao.md` mục 4.

## 6. Hệ thống đánh giá còn thiếu gì
Đã có: báo cáo theo ngày, giờ, trò; xuất CSV; nhật ký quản trị không sửa được qua phần mềm; danh sách nghi vấn; công cụ thử ăn gian. Còn thiếu, xếp theo ích lợi:

1. **Trang tổng quan** đã có sáu đèn xanh, vàng, đỏ (sổ chip, sao lưu, lỗi trang, cảnh báo, tỉ lệ trả, bàn Live). Còn thiếu: test, kết quả thử ăn gian, việc chốt LIVE còn thiếu.
2. **[Xong DEV] Tách ván có can thiệp** (ván ép ghi riêng nguồn `epbai`, không vào lịch sử, có test): ván ép bài, sắp kết quả phải được gắn dấu và loại khỏi báo cáo tỉ lệ trả. Hiện ván ép có dấu lúc đang chơi và có nhật ký, nhưng sổ báo cáo không dùng dấu đó, nên số DEV bị lẫn.
3. **[Xong DEV] Báo cáo chip phình chung** (trang Phát chip, `phat-so.js`): chip sinh ra từ quà, hoa hồng, đầu tư so với chip thu về ở trò chơi.
4. **[Xong phần bộ soi LIVE] Đo gian lận** (`tai/do-soi.js`, số ở `chong-an-gian.md`): 42 trò, 0 báo nhầm khi lưu bình thường, nhưng lưu bù quá 20 ván thì luôn bị ghi. Bắt 100% khi chip không khớp sổ hoặc nạp lại ví cũ; bắt 0% khi khai ván thắng đúng luật. Còn thiếu: ván ép ở DEV do máy chủ giữ nên bộ soi bỏ qua. DEV đã báo người thắng quá may qua nhiều ván (`datk.js`), trừ các trò đấu trí.
5. **[Xong DEV] Đo từng cấp máy** (số ở `cloud/hang-cho.md`): tỉ lệ ăn lại và số ván đã đo, kèm sai số.
6. **[Xong] Sổ quyết định** (`nhat-ky-quyet-dinh.md`): câu hỏi, lựa chọn, ngày chốt, để không hỏi lại.

## 7. Câu hỏi cần bạn quyết, gấp trước
| # | Câu hỏi | Tôi đề xuất | Nếu chưa trả lời |
|---|---|---|---|
| 1 | **Chip miễn phí hay bán chip?** | Miễn phí cho lần mở đầu. Riêng Curaçao quá nhỏ: ước tính thô cao nhất khoảng 65.000 USD mỗi năm | Không chốt được phần A, C |
| 2 | **Đầu tư, hoa hồng nhiều tầng có lên LIVE không?** | Đầu tư: không. Hoa hồng: chip miễn phí thì tối đa một tầng; bán chip thì chỉ thưởng cố định một lần | Giữ ở DEV |
| 3 | **Hỏi luật sư?** Cần một người ở Curaçao, một người ở Việt Nam | Có, trước khi chi tiền cho giấy phép | Rủi ro ở mục 8 |
| 4 | **Ưu tiên gì trước?** Khóa chip, hay thêm tính năng mới (đại lý, mã khuyến mãi, cửa hàng thử)? | Khóa chip trước. Báo cáo và hoa hồng dựng trên chip sửa được thì không đánh giá được gì | Hai việc giẫm chân nhau, phải làm lại |
| 5 | Lúc mở LIVE, giữ số chip cũ hay đặt lại? | Đặt lại, vì không phân biệt được thật giả. DEV tạm giữ nguyên | Đặt lại |
| 6 | Khách có mang chip vào tài khoản mới không? | Không, thay bằng quà chào (DEV đang tạm chọn vậy) | Theo đề xuất |
| 7 | Người Curaçao có chơi Tiến Lên, Phỏm không? Hay nhắm người Việt? | Chọn một nhóm chính rồi mới dịch và quảng bá | Dịch 18 thứ tiếng tốn công mà chưa biết cho ai |
| 8 | Ai được làm quản trị, ai được cộng chip? | Một chủ, còn lại chỉ xem | Ai có mật khẩu cũng làm được mọi thứ |

## 8. Rủi ro nói thẳng
- **Người chơi Việt Nam.** Bạn đã quyết không chặn, và code hiện không chặn. Tài liệu nghiên cứu ghi Nghị định 147/2024 không cấp phép cho game mô phỏng casino hoặc dùng hình lá bài, và nhà cung cấp nước ngoài phục vụ người Việt cũng có nghĩa vụ. Quy định nhắm vào bên cung cấp, nên "không trả tiền, không gian lận" chưa chắc đủ. Nguồn là thứ cấp; phải hỏi luật sư Việt Nam.
- **Giấy phép Curaçao.** Theo nghiên cứu, bán chip không đổi thưởng có vẻ không cần giấy phép; nếu cần thì nhiều nguồn nói giấy phép đó lại không cho nhận người Curaçao. Cả hai chưa được xác nhận. Đừng quảng cáo là "có giấy phép" hay "hợp pháp" khi chưa có.
- **Logo 18+ và hộp hỏi tuổi không phải là kiểm tuổi.** Hộp chỉ chặn người trả lời là chưa đủ 18; ai khai sai vẫn vào được, và máy chủ không biết câu trả lời.
- **Công cụ ép bài và xem bài là bằng chứng bất lợi nếu nằm trên máy chủ thật**, kể cả khi không dùng. Vì vậy phải gỡ mã, không chỉ ẩn nút.
