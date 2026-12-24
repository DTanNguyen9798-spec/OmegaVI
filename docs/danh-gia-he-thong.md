# Đánh giá hệ thống OmegaVI

Viết ngày 24/12/2026, trên nhánh `claude/omegavi-ban-local-kiayj2` (tới commit 62f1740). Dành cho chủ dự án đọc để quyết. Không phải ý kiến luật sư. Phần bán chip, marketing, hỗ trợ và bảng giữ hay bỏ từng tính năng nằm ở `ke-hoach-van-hanh.md`.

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
| Máy 5 cấp, chỉnh cấp theo trò và ghế | Đang làm | Nhánh `viec-may-bai` mới có máy biết đếm bài cho Tiến Lên và Đếm Lá, chưa thấy 5 cấp |
| Máy tự học, xem số ván đã học, đặt lại | Đang làm | Chưa thấy mã |
| Đo tỉ lệ người chơi ăn lại từng cấp | Đang làm | Trước khi sửa: người chơi giỏi ăn 136% ở Tiến Lên và 116% ở Đếm Lá (`cloud/hang-cho.md`, tôi không đo lại) |
| Quản trị vào bàn, xem bài mọi ghế | Có | `dev/ban-may-chu.js`, `test/banbai.test.js` |
| Ép bài ván sau, chọn lá sắp ra | Có | Như trên. 10 trò bài |
| Nhiều quản trị, mỗi người một ghế, hết ghế thì báo đầy | Có | Có test |
| Công tắc "Tự đánh" hoặc "Máy tự chơi" | Có | Tiến Lên, Đếm Lá, Phỏm. Trò có nhà cái đánh theo luật cố định nên không có công tắc |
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
| Các ngôn ngữ phổ biến và tiếng Curaçao (Papiamentu) | Đang làm | Nhánh `viec-ngon-ngu` có danh sách 18 thứ tiếng, lúc xem chưa có tệp bản dịch. Nhánh chính chỉ có Việt và Anh |
| DEV mặc định tiếng Việt | Có | Chưa chọn thì là tiếng Việt, kể cả trên LIVE |
| Logo 18+ | Có | Ở đầu và chân sảnh. **Chỉ là nhãn**: không hỏi tuổi, không chặn ai |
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
| **Rất nặng** | Người chơi tự ghi chip tùy ý (`PUT /api/save`) | Tự thử trên LIVE tạm: ghi 9 tỷ, máy chủ nhận | Máy chủ giữ chip ở mọi trò, rồi khóa đường này |
| **Rất nặng** | Đăng ký mang theo ví khách tự sửa | Tự thử: mang 5 triệu chip vào | Không nhận chip từ ví khách, tặng quà chào cố định |
| **Nặng** | Chip giả chảy vào chỗ khác | Tự thử: nạp 5 triệu chip giả vào bàn Casino Live được. Hoa hồng tính trên cược ở đó, gói đầu tư cũng trừ từ ví này | Hết khi khóa chip. Trước đó mọi số liệu chip chỉ để tham khảo |
| **Nặng** | Mọi quản trị có quyền như nhau: cộng tới 1 tỷ chip mỗi lệnh, đổi tỉ lệ. Chỉ có mật khẩu | Đọc `quantri.js`, `server.js` | Chia quyền xem, vận hành, chủ; mã xác thực thứ hai; lệnh lớn cần người thứ hai duyệt |
| Vừa | Khai đủ ván để lấy quà nhiệm vụ mà không chơi | `angian`: lọt | Máy chủ tự đếm ván |
| Vừa | Vòng quay ngày lúc nào cũng khai trúng ô 100 | `angian`: lọt, tối đa 100 điểm mỗi lượt | Máy chủ quay |
| Vừa | LIVE chưa có captcha; captcha chữ số ở DEV chỉ chặn bot đơn giản | Đọc `dangky.js` | Dùng dịch vụ như Turnstile |
| Vừa | Người chơi chưa đổi được mật khẩu, chưa xóa được tài khoản | Không thấy đường gọi nào | Phải có trước khi mở |
| Nhẹ | Chưa ép trình duyệt luôn dùng HTTPS (HSTS); phông chữ tải từ Google nên Google thấy IP người chơi | Xem phản hồi máy chủ | Bật khi có tên miền; tự chứa phông |

Đã chặn tốt trong lần thử: vào quản trị không quyền, dò mã quà, nhận quà hai lần, ghi vào ví người khác, gọi từ trang web lạ, mở nhầm dữ liệu DEV và LIVE.

Lần này **không sửa code**: các lỗ nặng cần chuyển chip về máy chủ hoặc cần bạn quyết, không vá nhỏ được.

### Việc lớn đã làm nhưng chưa gộp
Bạn đã duyệt chuyển chip lên máy chủ (`yeu-cau-may-chu-giu-chip.md`). Nhánh `claude/may-chu-giu-chip` đi trước 21 commit và ghi là máy chủ DEV đã rút kết quả cho mọi trò. Tôi thấy mã của các trò ở đó nhưng chưa chạy test của nhánh. Còn ba việc:

1. **Chưa khóa** đường ghi chip, nên gộp xong vẫn hở cho tới khi khóa.
2. **Công cụ ép bài sẽ mất tác dụng nếu chỉ gộp.** Nó đang can thiệp ở trình duyệt, còn kết quả lúc đó do máy chủ rút (với người đã đăng nhập). Đây là suy ra từ code, chưa chạy bản gộp. Phải chuyển phần ép bài của DEV sang máy chủ cùng lúc. Gộp thử thì hai nhánh chỉ đụng nhau ở `dev.js`.
3. **Phần này mới gắn vào DEV.** Lên LIVE phải nối vào `server.js` mà không kéo theo phần sắp kết quả của DEV.

## 4. Chỗ tính năng DEV có thể lọt sang LIVE
LIVE chạy `server.js`, DEV chạy `dev.js`. Trên LIVE tạm, `/dev`, các tệp ép bài, tệp giới thiệu đều trả "không tìm thấy". Còn năm chỗ hở:

1. **Test chặn theo tên đã biết.** Tính năng mới tên khác thì không test nào báo. Nên có test ngược lại: LIVE chỉ được có đúng danh sách đường gọi và tệp đã duyệt, thừa một cái là báo lỗi.
2. **Mọi tệp `.js`, `.css` đặt trong thư mục `g/` tự động mở ra trên LIVE.** Đừng để mã DEV ở đó. Câu dịch của tính năng DEV nằm trong tệp ngôn ngữ ở `g/` cũng sẽ lộ tên tính năng.
3. **`server.js` có nhánh nạp giới thiệu và đầu tư**, chỉ mở khi là DEV. Tôi thử trên LIVE tạm: không có đường gọi nào, và có test. Vẫn nên gỡ hẳn khi đóng gói.
4. **Chưa có bước đóng gói máy chủ LIVE.** Chép nguyên thư mục lên thì mã ép bài nằm trên máy thật, ai vào được máy đó là chạy được. Cần một lệnh đóng gói bỏ `dev.js`, `dev/`, `gioithieu*`, `dautu*`, `docs/`, `test/`.
5. **Trang DEV không hỏi mật khẩu**, chỉ an toàn vì máy chủ DEV chỉ nghe trên chính máy đó. Đừng đưa DEV lên mạng hay mở đường hầm cho người khác vào.

DEV còn giấu nhãn "Máy" trên tên tài khoản máy. LIVE tự hiện lại nhãn, có test.

## 5. Danh sách chốt trước khi lên LIVE
Thiếu một mục trong phần A hoặc B thì chưa mở.

**A. Bỏ khỏi LIVE**
- [ ] Ép bài, chọn lá sắp ra, ghế máy bí mật, xem bài người chơi
- [ ] Sắp kết quả, "suýt trúng" dàn dựng, nổ hũ giả
- [ ] Đầu tư trả lãi, đẩy đồ thị
- [ ] Hoa hồng nhiều tầng (bắt buộc nếu bán chip; nếu chip miễn phí thì chờ câu hỏi 2)
- [ ] Tài khoản thử, chip thử, sự kiện mẫu của DEV
- [ ] Test danh sách cho phép và lệnh đóng gói (mục 4) đã có và đạt

**B. Phải có**
- [ ] Máy chủ rút kết quả và giữ chip ở mọi trò; `PUT /api/save` không đổi được chip
- [ ] `node dev.js angian` không còn dòng LỌT nào về chip
- [ ] Tiến Lên, Đếm Lá đo lại dưới 100% với người chơi giỏi
- [ ] Mọi máy ghi "Máy"; tỉ lệ trả công bố, áp chung mọi người
- [ ] Hỏi xác nhận đủ 18 tuổi trước khi vào chơi
- [ ] Đổi mật khẩu, xóa tài khoản, điều khoản, chính sách riêng tư, kênh khiếu nại
- [ ] Phân quyền quản trị và xác thực hai bước
- [ ] HTTPS, tên miền, múi giờ đã chọn
- [ ] Sao lưu tự động ra máy khác, **đã thử khôi phục một lần**
- [ ] Báo khi máy chủ ngừng hoặc lỗi
- [ ] Đo tải qua mạng thật, thử điện thoại thật
- [ ] Ý kiến luật sư bằng văn bản cho mỗi nước nhắm tới

**C. Chỉ khi bán chip**: kiểm biên lai Google ở máy chủ, xử lý hoàn tiền, hạn mức chi, tự khóa mua, chặn theo nước. Chi tiết ở `ban-chip-curacao.md` mục 4.

## 6. Hệ thống đánh giá còn thiếu gì
Đã có: báo cáo theo ngày, giờ, trò; xuất CSV; nhật ký quản trị không sửa được qua phần mềm; danh sách nghi vấn; công cụ thử ăn gian. Còn thiếu, xếp theo ích lợi:

1. **Trang tổng quan DEV**, một màn hình có đèn xanh, vàng, đỏ: test, kết quả thử ăn gian, tỉ lệ trả đo được so với công bố, chip phình, việc chốt LIVE còn thiếu.
2. **Tách ván có can thiệp**: ván ép bài, sắp kết quả phải được gắn dấu và loại khỏi báo cáo tỉ lệ trả. Hiện ván ép có dấu lúc đang chơi và có nhật ký, nhưng sổ báo cáo không dùng dấu đó, nên số DEV bị lẫn.
3. **Báo cáo chip phình chung**: chip sinh ra từ quà, hoa hồng, đầu tư so với chip thu về ở trò chơi.
4. **Đo gian lận**: ép bài bao nhiêu ván thì bộ soi phát hiện, bỏ sót bao nhiêu. Đây mới là thứ biến công cụ ép bài thành công cụ chống gian lận.
5. **Đo từng cấp máy**: tỉ lệ ăn lại và số ván đã đo, kèm sai số.
6. **Sổ quyết định**: câu hỏi, lựa chọn, ngày chốt, để không hỏi lại.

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
- **Logo 18+ không phải là kiểm tuổi.** Nó không ngăn được ai.
- **Công cụ ép bài và xem bài là bằng chứng bất lợi nếu nằm trên máy chủ thật**, kể cả khi không dùng. Vì vậy phải gỡ mã, không chỉ ẩn nút.
