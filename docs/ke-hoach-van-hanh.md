# Kế hoạch vận hành: bán chip, marketing, hỗ trợ khách hàng

Viết ngày 24/12/2026 cho chủ dự án. Đây là bản kế hoạch, **không phải ý kiến luật sư**, và không sửa dòng code nào.

**Hai phần tách bạch:**
- **DEV:** làm đủ mọi thứ bạn yêu cầu, không bỏ ý nào, để thử và đánh giá (mục 2). Mọi giao dịch, quảng cáo, khách hàng trên DEV đều là mô phỏng.
- **LIVE có bán chip:** chỉ gồm phần được giữ sau khi duyệt. Không có đầu tư trả lãi, hoa hồng nhiều tầng, ép bài, máy bí mật. Chip mua bằng tiền **không đổi ra tiền, quà hay thứ gì có giá trị**.

**Mức tin cậy của nguồn:** mạng của phiên này chặn mở trang gốc, nên thông tin bên ngoài lấy từ đoạn trích của công cụ tìm kiếm.
- **[G]** đoạn trích từ trang chính thức, chưa đọc cả trang.
- **[P]** báo, hãng luật, hãng đo lường.
- **[GĐ]** giả định do người viết tự đặt, chưa có dữ liệu.
- **[?]** chưa xác minh.

---

## Tóm tắt để quyết
1. **Chưa bán được lúc này.** Trên nhánh chính, người chơi còn tự sửa được số chip. Phải khóa xong lỗ này thì chip mới có giá trị để bán.
2. **DEV cứ làm đủ.** Thêm cửa hàng chip, chiến dịch marketing và hộp thư hỗ trợ mô phỏng, để thử trọn quy trình mà không đụng tiền thật.
3. **Việt Nam: không bán chip và không quảng cáo.** Nghị định 147/2024 không cấp phép loại game này. Mở miễn phí cho người Việt cũng chưa chắc ổn, vì quy định nhắm vào việc *cung cấp* game (mục 4.2).
4. **Chưa có nước nào được duyệt để bán.** Đề xuất hỏi luật sư cho Curaçao, Canada và Úc trước.
5. **Đừng đổ tiền quảng cáo sớm.** Theo số trung bình ngành, một lượt cài thu về khoảng 0,48 USD sau 90 ngày, còn giá mua một lượt cài là 1,5 đến 9 USD ở nhiều nước. Quảng cáo kiểu trung bình là lỗ (mục 4.6).
6. **Đường đi đề xuất:** xong DEV → khóa chip và hỏi luật → thử kín trên Google Play → mở miễn phí nhỏ → bán thử một nước → mới tính mở rộng. Mỗi bước có điều kiện dừng.

---

## 1. Hiện trạng và điều kiện trước khi bán

### 1.1. Đang có gì
| Phần | Tình trạng ngày 24/12/2026 |
|---|---|
| Trò chơi | 45 trò, sảnh, tài khoản, trang quản trị, báo cáo |
| Máy chủ giữ chip | DEV: mọi trò, đã khóa đường ghi chip. LIVE: mới có Casino Live, phần còn lại **chưa chuyển sang** (`docs/live-may-chu-giu-chip.md`) |
| Người chơi tự sửa chip | LIVE **còn sửa được** qua `PUT /api/save`. DEV đã khóa (`docs/chong-an-gian.md`) |
| Đầu tư mô phỏng, giới thiệu nhiều tầng, ép bài, ghế máy | Có trên DEV; có test chứng minh LIVE không có đường gọi |
| Trang hoa hồng cho người chơi, mã khuyến mãi theo đại lý, báo cáo dự báo, nhiều ngôn ngữ | Hoa hồng, mã khuyến mãi, dự báo: có trên DEV. 18 thứ tiếng: đã có, bản dịch máy |
| Nhãn 18+ và hỏi tuổi | Nhãn ở đầu và chân sảnh. Lần đầu vào sảnh phải tự khai đủ 18 tuổi mới chơi được. Là tự khai, không phải kiểm tuổi |
| Cửa hàng chip | Có bản mô phỏng trên DEV, không thu tiền |
| Ứng dụng Android, Play Billing | Chưa có |
| Đổi mật khẩu, xóa tài khoản | Đã có |
| Hộp thư hỗ trợ | Có trên DEV |
| Điều khoản, chính sách riêng tư | Có bản nháp, dịch máy 17 thứ tiếng; chưa luật sư duyệt, ở LIVE còn trống tên đơn vị, địa chỉ, liên hệ |
| HTTPS, tên miền | Chưa có |
| Sao lưu tự động, gửi cảnh báo ra ngoài | Có mã, đang tắt. Chép thêm sang thư mục thứ hai: có mã, đang tắt (mục 6.2) |

### 1.2. Điều kiện bắt buộc trước khi nhận đồng đầu tiên
Thiếu một dòng là chưa bán.

**A. Sản phẩm**
- [ ] Máy chủ rút mọi kết quả, giữ ví; `PUT /api/save` không đổi được chip.
- [ ] `node dev.js angian` không còn dòng LỌT nào liên quan tới chip.
- [ ] Đã quyết số chip cũ cho LIVE. DEV tạm giữ nguyên; LIVE đề xuất đặt lại từ đầu, vì không phân biệt được chip thật với chip tự sửa.
- [ ] Tiến Lên và Đếm Lá: đo lại, người chơi giỏi không ăn quá 100%.
- [ ] Bản phát hành không chứa mã của tính năng phải bỏ (mục 2.3), kiểm bằng danh sách cho phép.
- [ ] Mọi tài khoản máy ghi "Máy". Tỉ lệ trả được công bố và áp dụng chung.

**B. Pháp lý**
- [ ] Có ý kiến luật sư bằng văn bản cho từng nước định bán.
- [ ] Đã hỏi luật sư Việt Nam về trách nhiệm của người vận hành.
- [ ] Đã đọc trọn chính sách cờ bạc của Google Play. Đoạn trích có câu cấm app chứa cờ bạc mô phỏng; bản nghiên cứu trước hiểu câu đó chỉ dành cho app cờ bạc tiền thật, và có nhiều social casino đang ở trên Play. Chưa chắc cho tới khi đọc cả trang ([chính sách](https://support.google.com/googleplay/android-developer/answer/9877032)) [G].
- [ ] Xác định pháp nhân đứng bán và nước đó được nhận tiền từ Google Play ([bảng nước](https://support.google.com/googleplay/android-developer/answer/9306917)) [?].

**C. Vận hành**
- [x] Hỏi xác nhận 18+ trước khi vào sảnh (tự khai, không phải kiểm tuổi).
- [ ] Hạn mức chi; tự khóa; xem lịch sử mua.
- [ ] Hoàn tiền chạy thử đủ các tình huống trên DEV.
- [ ] Xóa tài khoản được trong ứng dụng và qua một trang web. Google Play bắt buộc cả hai ([Google](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en)) [G].
- [ ] Hộp thư hỗ trợ có người trực; có người thay khi vắng.
- [ ] HTTPS, sao lưu tự động và **đã khôi phục thử thành công** ít nhất một lần.
- [ ] Phân quyền quản trị, xác thực hai bước, lệnh cộng chip lớn cần người thứ hai duyệt.
- [ ] Sửa câu "không nạp, không rút" ở chân trang, `README.md` và câu soạn sẵn của Máy chat cho đúng sự thật mới.

---

## 2. DEV làm đủ, LIVE mới lọc

### 2.1. Quy tắc của DEV
1. Không bỏ yêu cầu nào.
2. Không nhận tiền thật, không gọi cổng thanh toán thật, không chạy quảng cáo thật. Tiền hiện trên màn hình ghi rõ **"USD GIẢ LẬP"**.
3. DEV chỉ mở cho bạn và người thử đã được báo trước là có ép bài, máy giấu nhãn. Không dùng DEV với khách không biết chuyện.
4. Ván bị can thiệp phải gắn dấu và **tách khỏi** báo cáo tỉ lệ trả, việc học của máy và báo cáo doanh thu. Nếu không, số dùng để ra quyết định sẽ sai.
5. Dữ liệu mô phỏng luôn có nhãn "mô phỏng", không trộn với số đo thật.

### 2.2. Bảng từng tính năng
Cột LIVE là đề xuất cho bản **bán chip**. Bạn duyệt lại khi chốt LIVE.

**Đầu tư, giới thiệu, đại lý, khuyến mãi**

| Tính năng | Trên DEV làm thế nào | Kiểm tra và đánh giá | Khi lên LIVE | Lý do |
|---|---|---|---|---|
| "Đầu tư cùng chúng tôi" | Gói, giá chip, số kỳ, mức trả; máy chủ giữ sổ. Đã có | Trừ đúng giá, trả đúng kỳ, không trả hai lần. Mô phỏng 30 và 90 ngày: chip sinh ra, chip còn nợ, lúc nào cạn nếu không có người mới | **Bỏ** | Mua chip bằng tiền rồi "đầu tư" để nhận thêm là mô hình kiểu Ponzi. Ghi rõ luật chơi không sửa được điều này |
| Đẩy đồ thị, can thiệp nhanh, tạm dừng | Nút trên quản trị, có nhật ký. Đã có | Mỗi lần đẩy có người, giờ, mức; mức trả của hợp đồng cũ không đổi | **Bỏ** | Can thiệp đồ thị là đánh lừa người xem |
| Mã giới thiệu của từng người | Mã, đường dẫn mời, ô nhập khi đăng ký. Đã có | Chặn tự giới thiệu, vòng tròn, tài khoản ảo cùng mạng | **Sửa** | Chỉ một tầng, thưởng cố định một lần cho người mới thật, có trần. Không theo tiền mua hay chip cược. Hỏi luật sư trước |
| Hoa hồng nhiều tầng, thưởng doanh số, thưởng quản lý | Mặc định 3 tầng, chỉnh 1 đến 5; có trần. Đã có | So chip chi ra với chip nhà cái giữ; thử cấu hình nóng để thấy chip phình; thử gian lận | **Bỏ** | Chip có giá bằng tiền thì đây là ăn theo chi tiêu của người dưới, dễ bị coi là đa cấp trái phép |
| Trang hoa hồng và cấp bậc cho người chơi | Hoa hồng từng người, cấp hiện tại, mọi cấp khác, còn thiếu bao nhiêu. Đang làm | Số trên trang bằng số trong sổ; ưu đãi hiện ra đúng cái máy chủ trả | **Sửa** | Giữ hạng thành viên theo số ngày chơi hoặc nhiệm vụ, thưởng danh hiệu và khung ảnh. Bỏ phần hoa hồng |
| Trang đại lý: chip người dưới đã dùng, doanh thu nhánh | Từng người và tổng, theo thời gian. Đang làm | Đại lý A không xem được nhánh B, kể cả gọi thẳng máy chủ | **Bỏ** | Đại lý ăn theo nhánh đi cùng hoa hồng tầng; còn lộ dữ liệu cá nhân của người chơi |
| Bộ mã khuyến mãi, đại lý tự tạo mã trong hạn mức | Quản trị tạo bộ, chọn cấp được dùng, khóa được tất cả. Đang làm | Vượt hạn mức, hết hạn, dùng lại, đoán mã, hai người dùng cùng lúc | **Sửa** | Giữ bộ mã và nhật ký; chỉ nhân viên hoặc đối tác có hợp đồng được phát. Bỏ cấp đại lý. Mã không bán lại được |
| Mã riêng cho từng người chơi | Gán theo tài khoản | Người khác nhập phải bị từ chối | **Giữ** | Dùng cho đền bù và chăm sóc. Không dùng để kéo người vừa tự khóa hoặc chi quá nhiều quay lại |
| Báo cáo khuyến mãi theo thời gian | Phát, dùng, chip chi, người quay lại, so nhóm có và không có mã | Cộng lại khớp sổ; thử mốc qua tháng, qua năm | **Giữ** | |
| Báo cáo toàn trang, dự báo, GAP tháng, quý, năm | Theo trò, nguồn, nhóm người chơi; ghi cách tính. Đang làm | Lấy số tháng cũ dự báo tháng đã biết, ghi sai số. Thiếu dữ liệu thì ghi "chưa đủ" | **Giữ, sửa** | Thêm doanh thu tiền thật, tách khỏi chip |

**Bài, máy, kết quả**

| Tính năng | Trên DEV làm thế nào | Kiểm tra và đánh giá | Khi lên LIVE | Lý do |
|---|---|---|---|---|
| Ép bài ván sau, chọn lá sắp ra | Mẫu bài hoặc từng lá cho máy. Đã có. Khi gộp nhánh máy chủ giữ chip phải chuyển công cụ này sang máy chủ DEV, nếu không có thể mất tác dụng | Đủ 52 lá, không trùng. Đo: ép bao nhiêu ván thì bộ soi phát hiện, bỏ sót bao nhiêu | **Bỏ** | Thu tiền mà sửa bài là lừa người mua |
| Quản trị ngồi ghế máy, "Tự đánh" hoặc "Máy tự chơi" | Nhiều quản trị, mỗi người một ghế, hết ghế thì báo đầy. Đã có | Đổi chế độ giữa ván, quá giờ máy đánh hộ, rời bàn trả ghế | **Bỏ** | Người chơi tưởng đang đấu với máy |
| Quản trị xem bài mọi ghế | Trên bàn đang ngồi. Đã có | Xem đúng, có nhật ký ai xem | **Sửa** | Chỉ xem lại ván **đã xong** khi xử lý khiếu nại, có nhật ký |
| Máy 5 cấp, tự học | Chọn cấp theo trò và ghế; tự đấu để học. Đang làm | Tỉ lệ người chơi ăn lại từng cấp kèm sai số; máy không nhìn bài; ván ép không tính | **Giữ, sửa** | Ghi rõ "Máy" và cấp độ, cấp chung cho cả phòng. Không tự tăng cấp theo người đang thắng hoặc vừa nạp |
| 300 tài khoản Máy chat, giấu nhãn | Biệt danh, chat, tự chơi. Đã có | Người thử có nhận ra không; câu chat không dụ nạp | **Sửa** | Có nhãn "Máy", không giả làm đám đông, không khoe thắng |
| Suýt trúng, thắng giả, nổ hũ giả | Kịch bản cho từng trò. Đã có | Đo người thử chơi thêm bao nhiêu ván để hiểu tác hại | **Bỏ** | Gây hiểu lầm để người chơi chi thêm |
| Sắp kết quả ván kế | Trang Dev. Đã có | Ra đúng kết quả đã chọn, có dấu | **Bỏ** | Chỉ là công cụ thử |
| Chỉnh tỉ lệ trò, tỉ lệ cá, hũ | Quản trị chỉnh | Luật hiện đúng số; máy tính thử khớp | **Giữ, sửa** | Áp chung, báo trước khi đổi, có nhật ký. Không chỉnh riêng từng người |
| Casino Live, trò máy chủ rút | Đã có | Tải 300 người, tắt giữa ván thì hoàn chip | **Giữ** | |
| Máy chủ giữ mọi chip, một sổ cái chỉ ghi thêm (`yeu-cau-may-chu-giu-chip.md`) | Mọi trò, quà, mã, hoa hồng, đầu tư, cửa hàng mô phỏng đều ghi vào sổ. Đã duyệt, đang chuyển | Tổng sổ khớp từng ví; tỉ lệ trả như cũ; thử sửa chip đều bị chặn | **Giữ** | Điều kiện để chip có giá trị mà bán |
| Bộ soi gian lận, danh sách nghi vấn | Đã có | Số ca bắt đúng, bắt nhầm, bỏ sót | **Giữ** | Người duyệt trước khi khóa tài khoản |

**Bán hàng, marketing, hỗ trợ, nền chung**

| Tính năng | Trên DEV làm thế nào | Kiểm tra và đánh giá | Khi lên LIVE | Lý do |
|---|---|---|---|---|
| Cửa hàng chip | Gói, giá, nút mua, "Google giả lập" trả lời thành công, chờ, hủy, lỗi. Đã có (`cuahang.js`) | 12 tình huống ở mục 3.4 | **Sửa** | Thay phần giả lập bằng Play Billing thật |
| Hoàn tiền | Nút mô phỏng hoàn và đòi tiền qua ngân hàng. Đã có (`cuahang.js`) | Chip thu hồi đúng, không thu hai lần | **Sửa** | Nối với Google |
| Hạn mức chi, tự khóa | Người chơi tự đặt. Đã có, cùng giới hạn cược, thua và thời gian ở trang `/toi` | Không vượt được bằng hai máy hay đổi giờ | **Giữ** | |
| Marketing mô phỏng | Tạo chiến dịch, kênh, nước, ngân sách, mẫu quảng cáo; số nhập tay hoặc sinh giả. Đã có (`marketing.js`) | Tính đúng CPI, giữ chân, ARPPU, hoàn vốn; bị chặn khi chọn nước cấm | **Sửa** | Số lấy từ kênh thật, chỉ nước đã duyệt |
| Hộp thư hỗ trợ | Phiếu, loại, hạn trả lời, mẫu trả lời, nhật ký. Đã có (`hotro.js`) | Chạy 20 phiếu mẫu, đo thời gian và số phiếu trễ | **Giữ** | |
| Quảng cáo đối tác ở sảnh | Có nhãn "Quảng cáo", đếm lượt | Đếm đúng | **Sửa** | Không nhận casino tiền thật, cá cược, vay tiền, đầu tư |
| Cộng, trừ, chuyển chip | Quản trị, có nhật ký | Hai người bấm cùng lúc; hoàn tác | **Sửa** | Giữ cộng trừ có lý do. Bỏ chuyển chip giữa người chơi |
| Đổi điểm lấy chip, khung ảnh, danh hiệu | Đang có | Không đổi hai lần | **Giữ** | Không đổi điểm hay chip lấy quà thật, thẻ nạp |
| Nhiều ngôn ngữ, có Papiamentu | Mặc định tiếng Việt. Đã có 18 thứ tiếng, bản dịch máy | Người bản xứ đọc luật chơi, giá, hoàn tiền | **Giữ, sửa** | Chỉ bật ngôn ngữ đã có người đọc lại, nhất là phần tiền |
| Nhãn 18+, hỏi tuổi | Đã có, đã thử người khai dưới 18 | Kiểm tuổi thật nếu luật sư nói cần | **Giữ** | Tự khai không ngăn được người khai sai |
| Người chơi ở Việt Nam | DEV không chặn; có công tắc giả lập nước | Thử từng nước: cho chơi, cho mua, cho quảng cáo | **Chặn mua**; phần chơi miễn phí chờ luật sư | Mục 4.2 |

### 2.3. Cách bảo đảm "bỏ" là bỏ thật
1. Lập danh sách **cho phép**: LIVE chỉ có đúng các trang và đường gọi trong danh sách. Thừa một cái là kiểm thử báo lỗi.
2. Làm một lệnh đóng gói LIVE, không chép `dev.js`, `dev/`, `dautu*`, `gioithieu*`, và các tệp DEV mới. Hiện một số tệp này nằm chung thư mục với mã LIVE.
3. Quét gói đã đóng, gọi thử mọi đường đã bỏ trên máy chủ LIVE tạm.
4. Dữ liệu LIVE bắt đầu trống. Không mang tài khoản, chip, hoa hồng, hợp đồng đầu tư từ DEV sang.
5. Bạn ký vào bảng trên: từng dòng giữ, sửa, bỏ.

### 2.4. Chấm điểm một tính năng trên DEV
Mỗi tính năng có một trang ngắn gồm: mục đích, cách thử, kết quả đo, lỗi còn lại, rủi ro khi có tiền thật, đề xuất. Chấm đèn:
- **Xanh:** chạy đúng, kiểm thử đạt, đề xuất LIVE đã rõ.
- **Vàng:** dùng để nghiên cứu được, còn lỗi hoặc thiếu số đo.
- **Đỏ:** sai sổ chip, lọt sang LIVE, hoặc số liệu không tin được. Dừng việc khác để sửa.

---

## 3. Sản phẩm, giá, thanh toán, hoàn tiền

### 3.1. Khách mua cái gì
Khách mua **quyền dùng chip để chơi trong game**. Phải ghi ngay cạnh nút mua, không giấu trong điều khoản:

> Chip chỉ dùng để chơi trong OmegaVI. Chip không đổi được ra tiền, quà hay hàng hóa, không chuyển hay bán lại được. Bạn không thể kiếm tiền từ trò chơi này. Chỉ dành cho người từ 18 tuổi.

Người chơi luôn có chip miễn phí mỗi ngày để vẫn chơi được khi không mua.

### 3.2. Gói đề xuất
Toàn bộ là **[GĐ]**, chỉnh sau khi có số liệu thử.

| Gói | Giá (USD) | Chip | Chip cho mỗi USD |
|---|---|---|---|
| Nhỏ | 0,99 | 10.000 | khoảng 10.100 |
| Vừa | 1,99 | 21.000 | khoảng 10.550 |
| Lớn | 4,99 | 55.000 | khoảng 11.020 |
| Rất lớn | 9,99 | 115.000 | khoảng 11.510 |
| Lớn nhất | 19,99 | 240.000 | khoảng 12.010 |

- Gói lớn chỉ lợi hơn gói nhỏ nhất khoảng 19%, để không ép người chơi mua nhiều.
- Lúc đầu **không** bán gói 49,99 hay 99,99.
- Ước tính thời gian chơi: 100 chip mỗi ván, 400 ván mỗi giờ, trò trả về 95% thì trung bình mất 2.000 chip mỗi giờ. Gói 10.000 chip chơi trung bình khoảng 5 giờ, nhưng có người hết sớm hơn nhiều. Không quảng cáo "chơi được 5 giờ".
- Giá địa phương do Google hiển thị, đã gồm thuế nếu nước đó yêu cầu. Kiểm lại từng nước.

### 3.3. Cách bán bị cấm
- Đồng hồ đếm ngược giả, "chỉ còn 1 gói", gạch giá cũ chưa từng bán.
- Bật cửa sổ mời mua ngay sau khi thua lớn hoặc hết chip.
- Mời mua người đã tự khóa, đang khiếu nại, hoặc nghi dưới 18.
- Gói bí ẩn không biết nhận gì. Google yêu cầu công bố tỉ lệ nếu bán vật phẩm ngẫu nhiên (`docs/ban-chip-curacao.md` mục 2.2); tốt nhất không bán loại này.
- Đổi tỉ lệ thắng của người vừa mua, dù tăng hay giảm.

### 3.4. Thanh toán qua Google Play
Ứng dụng trên Play dùng **Play Billing** để bán chip, trừ các vùng có ngoại lệ riêng. Bản đầu chỉ bán trên Android; web chỉ chơi, chưa bán. Làm một kênh cho chắc rồi mới thêm.

**Luồng đúng:** khách bấm mua → Google thu tiền → máy chủ của mình hỏi lại Google biên lai có thật không → ghi sổ và cộng chip **một lần** → báo Google đã giao → hiện biên nhận. Ứng dụng không bao giờ tự cộng chip.

**12 tình huống phải thử trên DEV trước:**
1. Mua thành công.
2. Khách hủy giữa chừng.
3. Thanh toán đang chờ: chưa cộng chip.
4. Bấm mua hai lần liền.
5. Cùng một biên lai gửi lại nhiều lần.
6. Mất mạng sau khi trả tiền: mở lại phải có chip.
7. Biên lai giả hoặc của tài khoản khác.
8. Máy chủ tắt đúng lúc cộng chip.
9. Vượt hạn mức chi.
10. Tài khoản ở nước không được mua.
11. Google hoàn tiền sau khi chip còn nguyên, đã dùng một phần, đã dùng hết.
12. Chủ thẻ đòi lại tiền qua ngân hàng.

**Đối soát mỗi ngày:** số đơn và số tiền ở Google so với sổ của mình. Lệch một đơn cũng phải tìm ra lý do trong ngày làm việc kế tiếp.

**Phí Google:** nguồn đang đưa nhiều mức. Trang của Google ghi lịch đổi phí theo vùng trong năm 2026 ([Google](https://support.google.com/googleplay/android-developer/answer/16954621)); blog Android nói phí dịch vụ bắt đầu từ 10% cho 1 triệu USD đầu, phí thanh toán 5% ở Mỹ, Anh, châu Âu ([blog](https://android-developers.googleblog.com/2026/06/play-expanded-billing.html)) [G]. Nước ngoài các vùng này chưa rõ [?]. Kế hoạch này trừ **15%** khi tính, và thử thêm mức xấu 30%.

### 3.5. Hoàn tiền
Theo trang trợ giúp của Google, khách có thể xin Google trong 48 giờ; sau đó liên hệ nhà phát triển, và nhà phát triển có chính sách riêng cùng nghĩa vụ theo luật ([Google](https://support.google.com/googleplay/answer/15574908?hl=en)) [G]. Luật của từng nước có thể cho khách quyền nhiều hơn.

| Trường hợp | Chính sách đề xuất [GĐ] | Chip |
|---|---|---|
| Trả tiền mà không nhận chip | Giao chip ngay, hoặc hoàn 100% nếu khách muốn | Không thu |
| Bị trừ tiền hai lần | Hoàn phần thừa | Thu phần thừa |
| Mua nhầm, chưa dùng chip, trong 14 ngày | Hoàn 100% | Thu chip của đơn đó |
| Mua nhầm, đã dùng một phần | Xét từng ca; thường đồng ý ở lần đầu | Thu phần còn lại |
| Người dưới 18 mua | Hoàn 100%, không tranh luận về chip đã dùng; khóa mua | Thu phần còn lại, xử lý tài khoản theo mục 5.6 |
| Người khác dùng máy để mua | Xét nhanh, nghiêng về hoàn | Thu phần còn lại |
| Lỗi trò làm mất chip | Trả lại chip theo sổ | Không áp dụng |
| Thua, không vui vì thua | Không hoàn vì thua. Vẫn kiểm sổ và hỏi thăm việc kiểm soát chi tiêu | |
| Người chơi có vấn đề xin hoàn | Chuyển người phụ trách; khóa mua ngay khi khách muốn, không chờ kết quả | |
| Đóng game hẳn | Báo trước 90 ngày, ngừng bán ngay, hoàn các đơn gần nhất theo ý kiến luật sư | |

- Google có công cụ liệt kê các đơn bị hoàn hoặc hủy, nhưng chỉ nhìn lại được **30 ngày** ([Google](https://developers.google.com/android-publisher/voided-purchases?hl=en)) [G]. Máy chủ phải hỏi ít nhất mỗi ngày và báo động nếu ngừng quá 24 giờ.
- Khi thu hồi, số dư không xuống dưới 0. Phần thiếu được ghi vào hồ sơ. Lạm dụng nhiều lần thì khóa mua, không tự động khóa cả tài khoản.

### 3.6. Hạn mức bảo vệ người mua
Mức khởi đầu **[GĐ]**:
- Tối đa 20 USD mỗi ngày, 100 USD mỗi tháng cho mỗi tài khoản. Người chơi tự hạ được.
- Hạ mức: có tác dụng ngay. Nâng mức: chờ 24 giờ và xác nhận lại, không vượt trần chung.
- Tự khóa mua hoặc khóa chơi: 24 giờ, 7 ngày, 30 ngày, hoặc luôn. Không mở sớm.
- Sau mỗi 60 phút chơi, hiện thời gian đã chơi và số tiền đã mua trong tháng.
- Lần mua thứ hai trong ngày có thêm một bước xác nhận.

Lý do: một nghiên cứu năm 2014 thấy khoảng 26% người chơi social casino trong mẫu chuyển sang cờ bạc trực tuyến trong 6 tháng, và việc mua trong game là yếu tố dự báo riêng duy nhất. Nghiên cứu cũng nói chưa rõ cái nào gây ra cái nào ([PubMed](https://pubmed.ncbi.nlm.nih.gov/25410278/)) [G].

---

## 4. Marketing

### 4.1. Nguyên tắc
1. Chỉ quảng cáo ở nước **đã có luật sư duyệt, đã mở bán, và kênh quảng cáo cho phép**. Thiếu một điều thì không chạy.
2. Danh sách nước là danh sách **cho phép**. Không có tên thì mặc định là không.
3. Chỉ nhắm người từ 18 tuổi. Không dùng hình trẻ em, học sinh, nhân vật hoạt hình cho trẻ, người nổi tiếng với trẻ.
4. Không hứa kiếm tiền. Tránh "ăn thật", "rút", "đổi thưởng", "đổi đời", "làm giàu", hình tiền mặt, xe, vàng.
5. Không dùng công cụ che trang đích, tài khoản mượn, hay khai sai loại game để qua kiểm duyệt.

### 4.2. Việt Nam: nói rõ
- **Loại game này không được cấp phép.** Báo chí tóm tắt Nghị định 147/2024 (hiệu lực 25/12/2024): không cấp phép cho game mô phỏng trò có thưởng trong casino và game dùng hình lá bài ([VietNamNet](https://vietnamnet.vn/en/vietnam-tightens-online-gaming-rules-bans-casino-style-and-card-based-games-2346909.html), [Người Quan Sát](https://nguoiquansat.vn/game-su-dung-hinh-anh-la-bai-se-khong-con-duoc-cap-phep-176988.html)) [P].
- **Nhà cung cấp nước ngoài** muốn phục vụ người dùng tại Việt Nam phải lập doanh nghiệp ở Việt Nam; kho ứng dụng nước ngoài phải gỡ ứng dụng vi phạm khi cơ quan chức năng yêu cầu ([Tilleke](https://www.tilleke.com/insights/vietnam-issues-new-decree-governing-internet-services-and-online-information/17/)) [P].
- **Có mức phạt mới.** Nghị định 174/2026, hiệu lực 1/7/2026, siết việc thi hành các nghĩa vụ này ([Baker McKenzie](https://www.bakermckenzie.com/en/insights/vietnam-decree-174-strengthens-enforcement-of-existing-obligations)) [P]. Báo nêu mức 170 đến 200 triệu đồng cho việc quy đổi vật phẩm ảo ra tiền ([Luật sư Việt Nam](https://lsvn.vn/quy-doi-vat-pham-game-ra-tien-co-the-bi-phat-den-200-trieu-dong-a173378.html)) [P]. Mức phạt riêng cho việc cung cấp game không phép: chưa tìm được [?].
- **Rủi ro hình sự.** Đã có án tổ chức đánh bạc với cổng game bài dùng điểm ảo mua bán được. Trường hợp chip hoàn toàn không đổi ra tiền: chưa tìm thấy nguồn trả lời [?].
- **Quảng cáo.** Trang chính sách tiếng Anh của Meta liệt kê Việt Nam trong các nước không cho quảng cáo social casino ([Meta](https://transparency.meta.com/policies/ad-standards/restricted-goods-services/gambling-games)) [G]. Google nới quảng cáo ở Việt Nam từ 24/6/2026, nhưng dành cho đơn vị được Vietlott ủy quyền quảng bá xổ số, không phải loại game này ([Google](https://support.google.com/adspolicy/answer/17094102?hl=en)) [G].

**Kết luận cho kế hoạch:**
- Không bán chip, không quảng cáo, không thuê người giới thiệu, không lập nhóm bán chip ở Việt Nam.
- Bạn nói người Việt vào chơi là bình thường và mình không lấy tiền. Tôi hiểu lý do đó, nhưng quy định đặt nghĩa vụ lên **bên cung cấp game**, không chỉ lên việc thu tiền. "Miễn phí" và "có nhãn 18+" chưa đủ để kết luận là được phép.
- Trước khi có ý kiến luật sư Việt Nam bằng văn bản, đề xuất LIVE không mở công khai cho người ở Việt Nam, kể cả miễn phí. DEV riêng tư của bạn không bị ảnh hưởng bởi đề xuất này.
- Không hướng dẫn người chơi dùng VPN, đổi nước tài khoản, hay mua hộ. Người vận hành sống ở Việt Nam thì chặn khách Việt **có thể vẫn chưa đủ**; phải hỏi riêng.
- Khách nói tiếng Việt đang sống ở nước đã duyệt thì phục vụ được, theo luật nước đó. Quảng cáo phải nhắm theo **nơi đang ở**, và máy chủ vẫn kiểm nước.

### 4.3. Chọn thị trường
Chưa nước nào được duyệt. Bảng này là thứ tự **đi hỏi**, không phải danh sách được bán.

| Nơi | Lý do xem xét | Điều phải làm rõ | Quyết định hiện tại |
|---|---|---|---|
| Curaçao | Định hướng ban đầu | Chip có bị coi là có giá trị không; Google có cho mua và nhận tiền không; khoảng 158.000 dân nên doanh thu nhỏ | Hỏi luật sư |
| Canada | Có cộng đồng người Việt; có trong danh sách social casino của trang Google dành cho sàn quảng cáo | Luật liên bang và từng tỉnh | Hỏi luật sư |
| Úc | Như trên | Từ 9/2024 game có cờ bạc mô phỏng phải xếp **R18+**, giới hạn người lớn theo luật ([cơ quan phân loại Úc](https://www.classification.gov.au/about-us/media-and-news/news/new-mandatory-minimum-classifications-for-gambling-games-content)) [G] | Hỏi luật sư |
| Đức, Pháp | Có cộng đồng người Việt | Luật từng nước, xếp tuổi, quyền rút lại đơn mua | Vòng sau |
| Anh | Thị trường lớn | Quảng cáo social casino từng bị cấm; giá cài rất cao | Vòng sau |
| Mexico | Giá cài thấp hơn | Luật và chính sách quảng cáo chưa tra | Vòng sau |
| Mỹ | Lớn nhất | Rủi ro kiện tụng, bang Washington đặc biệt cao (`docs/ban-chip-curacao.md`) | **Không** |
| Việt Nam | | Mục 4.2 | **Không bán, không quảng cáo** |
| Các nước Meta liệt kê không cho quảng cáo: Azerbaijan, Bangladesh, Campuchia, Ai Cập, Hong Kong, Ấn Độ, Indonesia, Hàn Quốc, Kyrgyzstan, Malaysia, Mông Cổ, Myanmar, Pakistan, Philippines, Ả Rập Xê Út, Singapore, Đài Loan, Thái Lan | | Danh sách khác nhau giữa các bản ngôn ngữ, phải xem lại trước khi chạy | **Không** |

"Kênh cho quảng cáo" không có nghĩa là luật cho bán. Phải đạt cả hai.

### 4.4. Chính sách của từng kênh

| Kênh | Quy định tìm được | Việc phải làm |
|---|---|---|
| **Google Ads** | Chỉ chạy ở nước được liệt kê, tài khoản phải có **chứng nhận social casino**; không được hấp dẫn trẻ vị thành niên; trang đích không có tiền thật hay giải thưởng; không dùng tên, logo casino tiền thật. Một tài khoản chỉ được chứng nhận social casino hoặc cờ bạc trực tuyến ([Google](https://support.google.com/adspolicy/answer/15132179)) [G]. Từ 2026 còn xét tình trạng tuân thủ của tài khoản ([thông báo](https://support.google.com/adspolicy/answer/17199930?hl=en)) [G] | Đọc bảng nước đầy đủ; xin chứng nhận trước khi đặt tiền; không dùng chung tài khoản với việc khác |
| **Meta** (Facebook, Instagram) | Cho phép ở nước hỗ trợ nếu không có cơ hội thắng tiền hoặc thứ quy ra tiền, và **nhắm từ 18 tuổi** ([Meta](https://transparency.meta.com/policies/ad-standards/content-specific-restrictions/social-casino-games)) [G]. Nước mới phải khai báo trong mục Authorizations and Verifications ([Meta](https://transparency.meta.com/policies/ad-standards/restricted-goods-services/gambling-games)) [G] | Khai đúng loại, đặt 18+, loại các nước cấm |
| **TikTok** | Xếp social casino vào nhóm hạn chế; cấm nội dung ngụ ý kiếm được tiền thật hoặc so trực tiếp với đánh bạc; quy định khác nhau theo vùng ([TikTok](https://ads.tiktok.com/help/article/tiktok-ads-policy-gambling-and-games)) [G] | Hỏi người phụ trách tài khoản cho từng nước, lấy trả lời bằng văn bản. **Chưa đưa vào đợt đầu** vì người xem trẻ |
| **Trang trên Google Play** | Kênh miễn phí đầu tiên | Mô tả đúng: chip không đổi ra tiền. Không mua đánh giá, không đánh giá giả |
| **Trang web, email** | Tự kiểm soát | Chỉ gửi người đồng ý; bấm một lần là ngừng nhận |
| **Người sáng tạo nội dung** | Phải công khai là được trả tiền | Hợp đồng, người xem chủ yếu trưởng thành, duyệt kịch bản. Trả phí cố định, không ăn chia theo tiền người chơi nạp |

**Bài học từ Anh:** tháng 9/2024, cơ quan quảng cáo ASA cấm quảng cáo TikTok của năm hãng social casino vì ngụ ý thắng tiền hoặc giải thật. Một dòng chữ nhỏ ở cuối không cứu được cả quảng cáo ([vụ Huuuge](https://asa.org.uk/rulings/huuuge-global-limited-a24-1241339-huuuge-global-limited.html), [CMS tóm tắt](https://cms.law/en/gbr/legal-updates/upheld-asa-rules-against-gambling-ads-in-their-latest-action-against-social-casinos)) [G, P]. Vì vậy câu "không thắng tiền thật" phải to và hiện ngay từ đầu.

### 4.5. Nội dung quảng cáo
| Nên | Không |
|---|---|
| "45 trò giải trí cho người từ 18 tuổi" | "Chơi là có tiền" |
| "Chip chỉ để chơi, không đổi ra tiền" | "Nổ hũ 1 tỷ" mà không ghi là chip |
| Cảnh chơi thật, hình rồng, bàn, hiệu ứng | Mưa tiền mặt, thẻ ngân hàng, xe sang |
| Kết quả bình thường, có thắng có thua | Toàn thắng, người thật khóc vì trúng |

Mỗi mẫu cần hai người duyệt theo 6 câu: đúng nước? đúng 18+? có câu không đổi ra tiền ngay từ đầu? hình đúng với game? có gợi ý kiếm tiền không? hình và nhạc có quyền dùng không? Lưu mẫu, người duyệt, ngày chạy.

**Lịch nội dung mỗi tuần** khi đã mở: 2 bài giới thiệu trò, 1 bài luật và mẹo, 1 bài cập nhật hoặc trả lời câu hỏi, 1 bài về chơi có chừng mực. Đo bài nào đem về người chơi ở lại, không chỉ đếm lượt xem.

### 4.6. Chỉ số và khoảng tham khảo
- **CPI:** tiền quảng cáo cho một lượt cài.
- **Giữ chân D1, D7, D30:** bao nhiêu phần trăm quay lại sau 1, 7, 30 ngày.
- **Tỉ lệ trả tiền:** bao nhiêu phần trăm người chơi có mua.
- **ARPPU:** trung bình mỗi người **có mua** trả bao nhiêu.
- **Hoàn vốn:** tiền thu về sau phí, chia cho tiền quảng cáo.

| Chỉ số | Tham khảo | Nguồn | Mức muốn đạt ở bản thử [GĐ] |
|---|---|---|---|
| CPI casino trên Android, quý 3/2026 | Mexico 1,53; Thái Lan và Indonesia 2,01; Pháp 6,99; Canada 8,99; Đức 9,38; Anh 20,86 USD. Có tên trong bảng này **không** có nghĩa là được bán ở đó | [AppsFlyer](https://www.appsflyer.com/blog/measurement-analytics/gaming-app-market-benchmarks-q3/) [P] | Theo từng nước |
| Giữ chân, mọi loại game | Trung vị D1 22%, D7 khoảng 4%, D30 khoảng 0,7%. Nhóm 10% tốt nhất: 40%, 12%, 4% | [GameAnalytics, tóm tắt](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game) [P] | D1 từ 25%, D7 từ 8%, D30 từ 3% |
| Người mới chuyển thành người mua, casino | 4,95% | [AppsFlyer, tóm tắt](https://gamedevreports.substack.com/p/appsflyer-app-monetization-in-2026) [P] | Từ 2% |
| ARPPU 90 ngày, casino | 11,40 USD | Như trên [P] | Từ 8 USD, không quá phụ thuộc vài người chi lớn |
| Tỉ lệ trả tiền mỗi ngày của Playtika, quý 3/2026 | 4,7%; doanh thu mỗi người chơi mỗi ngày 1,03 USD | [Playtika](https://www.morningstar.com/news/globe-newswire/9871117/playtika-holding-corp-reports-q3-2026-financial-results) [G] | Không so trực tiếp: công ty lớn, nhiều loại game |

Chưa tìm được số giữ chân riêng của social casino trên Android [?].

**Phép tính quan trọng nhất**, theo số trung bình ngành:
- 100 lượt cài → khoảng 5 người mua → 4,95 × 11,40 = **56 USD** sau 90 ngày, tức 0,56 USD mỗi lượt cài.
- Trừ 15% phí Google còn khoảng **0,48 USD**, chưa trừ thuế, máy chủ, lương.
- Ở Canada mua một lượt cài mất 8,99 USD: thu lại khoảng **5%** sau 90 ngày. Ở Mexico: khoảng **31%**.

Phép nhân này ghép hai số trung bình nên chỉ là ước lượng thô, và người chơi còn có thể mua tiếp sau 90 ngày. Nhưng khoảng cách quá lớn để hy vọng "chạy nhiều sẽ lời". Muốn dùng quảng cáo trả tiền thì phải có CPI thấp hoặc người chơi ở lại rất lâu, và phải chứng minh bằng số của chính mình.

### 4.7. Ngân sách nhiều mức
Giả định CPI từ 2 đến 9 USD, 4,95% người cài có mua, ARPPU 90 ngày 11,40 USD, phí 15%. Đây **không phải dự báo**.

| Mức | Tiền quảng cáo | Lượt cài | Người mua | Thu sau phí, 90 ngày | Kết quả so với tiền quảng cáo |
|---|---|---|---|---|---|
| 0. Không trả tiền | 0 | Từ trang Play, web, bạn bè | Đo | Đo | Bắt đầu ở đây |
| 1. Học | 1.000 USD, một lần | 111 đến 500 | 6 đến 25 | 53 đến 240 USD | Lỗ khoảng 760 đến 947 |
| 2. Thử kỹ | 5.000 USD, một lần | 556 đến 2.500 | 28 đến 124 | 267 đến 1.199 USD | Lỗ khoảng 3.801 đến 4.733 |
| 3. Mở rộng | 15.000 USD mỗi tháng | 1.667 đến 7.500 | 83 đến 371 | 800 đến 3.597 USD | Lỗ khoảng 11.400 đến 14.200 |

**Đề xuất:** mức 0 trong lúc mở miễn phí. Khi đã bán, tối đa mức 1 và coi đó là học phí. Mức 2 chỉ khi số thật cho thấy đường hoàn vốn. Mức 3 chưa lên kế hoạch.

Cách chia mức 1: 70% cho một kênh chính, 20% thử mẫu quảng cáo, 10% dự phòng. Đặt trần ngày ở ngay trong tài khoản quảng cáo.

**Luật dừng:**
- Dừng ngay nếu quảng cáo hiện ở nước không cho phép, nhắm dưới 18, hoặc bị từ chối vì ngụ ý tiền thật.
- Dừng mẫu nếu CPI gấp đôi mức dự kiến sau 100 lượt cài.
- Dừng tăng tiền nếu sau 30 ngày chưa thu lại 10% [GĐ], hoặc đường tính tới 180 ngày không hoàn vốn.
- Dừng nếu quá nửa doanh thu đến từ 1 hoặc 2 người.
- Dưới 100 người mua thì tỉ lệ còn dao động mạnh. Không kết luận chắc, không tăng tiền chỉ vì một tuần đẹp.

### 4.8. Marketing mô phỏng trên DEV
- Màn tạo chiến dịch: tên, kênh, nước, tuổi, ngân sách, mẫu quảng cáo, ngày chạy. Chọn Việt Nam hoặc nước chưa duyệt thì bị chặn, hiện lý do.
- Bộ sinh số giả theo ba kịch bản xấu, trung bình, tốt, gắn nhãn "mô phỏng".
- Báo cáo từ lượt cài tới người mua, theo kênh, nước, ngôn ngữ, tuần cài, và mã khuyến mãi.
- Thử cả mã theo đại lý và hoa hồng tầng trên DEV: so chi phí chip với số người giữ lại. Báo cáo ghi riêng phần sẽ bỏ khi lên LIVE.
- Đạt khi số trong báo cáo khớp phép tính tay, và cả ba luật dừng tự báo đúng lúc.

---

## 5. Hỗ trợ khách hàng

### 5.1. Kênh và giờ trực
| Kênh | Dùng cho | Giai đoạn |
|---|---|---|
| Nút "Trợ giúp" trong game, tự kèm mã tài khoản và mã ván | Kênh chính | Từ thử kín |
| Email | Người không đăng nhập được, xóa tài khoản, hoàn tiền | Từ thử kín |
| Trang câu hỏi thường gặp | Tự tra | Từ thử kín |
| Trả lời đánh giá trên Google Play | Công khai, ngắn, không lộ dữ liệu | Khi mở |
| Nhắn tin mạng xã hội | Chỉ chuyển về kênh chính | Khi mở |
| Điện thoại | Chưa làm | |

Giờ trực đầu: 9h đến 18h các ngày làm việc của nước đang bán, và một lượt kiểm hộp thư mỗi ngày nghỉ cho việc khẩn. Ghi đúng giờ đó cho khách.

Nhân viên **không bao giờ** hỏi mật khẩu, mã OTP, số thẻ đầy đủ. Không bán chip qua tin nhắn.

### 5.2. Quy trình một phiếu
1. **Nhận:** phiếu có mã, khách nhận trả lời tự động kèm hạn.
2. **Phân loại:** khẩn, cao, thường.
3. **Kiểm người gửi:** qua phiên đăng nhập hoặc email. Chỉ hỏi thêm khi cần.
4. **Tra sổ:** đơn mua, ván, nhật ký chip. Trả lời theo sổ, không đoán.
5. **Xử lý:** trong quyền của nhân viên, hoặc chuyển cấp trên.
6. **Trả lời:** kết quả, lý do, khách làm gì tiếp nếu không đồng ý.
7. **Đóng:** khi khách đồng ý, hoặc sau 7 ngày không trả lời. Khách mở lại được trong 30 ngày.
8. **Học:** cuối tuần đếm lỗi lặp lại và giao người sửa.

### 5.3. Thời hạn
Là cam kết nội bộ đề xuất **[GĐ]**. Luật từng nước có thể đòi nhanh hơn.

| Mức | Ví dụ | Trả lời đầu | Xử lý xong |
|---|---|---|---|
| **Khẩn** | Nghi dưới 18 đang mua, khách nói muốn tự hại, tài khoản bị chiếm, lộ dữ liệu | 1 giờ trong giờ trực, 12 giờ ngoài giờ | Chặn thiệt hại ngay, xong trong 24 giờ nếu được |
| **Cao** | Trả tiền không có chip, trừ hai lần, xin tự khóa | 4 giờ làm việc | 1 ngày làm việc. Tự khóa phải tự bấm được, có tác dụng ngay |
| **Thường** | Hỏi luật, khiếu nại ván, lỗi hiển thị | 1 ngày làm việc | 3 ngày làm việc |
| **Hoàn tiền** | Mục 3.5 | 1 ngày làm việc | Quyết trong 3 ngày; tiền về theo thời gian của Google và ngân hàng |
| **Khiếu nại cấp hai** | Không đồng ý với quyết định | 1 ngày làm việc | 10 ngày làm việc |
| **Dữ liệu cá nhân** | Xem, sửa, xóa | 2 ngày làm việc | Trong 30 ngày |

### 5.4. Quyền quyết định
| Người | Được làm |
|---|---|
| Nhân viên hỗ trợ | Giải thích, giao chip của đơn có thật, đền tối đa 5.000 chip mỗi ca, khóa mua khẩn |
| Trưởng hỗ trợ | Hoàn tới 50 USD, đền tới 50.000 chip, duyệt khóa tài khoản |
| Chủ dự án | Khoản lớn hơn, báo chí, cơ quan nhà nước, thay chính sách |

Mọi lần cộng chip hoặc hoàn tiền phải có mã phiếu. Người gửi yêu cầu không tự duyệt cho mình.

### 5.5. Khiếu nại
1. **Khiếu nại ván:** lấy mã ván, mở lại kết quả máy chủ đã ghi, so với luật. Sai thì trả đủ chip và kiểm người khác có bị cùng lỗi không. Đúng thì gửi khách diễn biến ván, không gửi bài kín của người chơi khác.
2. **Bị khóa tài khoản:** nêu lý do chung và cách kháng nghị. Người xét lại **không phải** người đã khóa.
3. **Còn không đồng ý:** chủ dự án xem lần cuối, rồi chỉ nơi khách có thể khiếu nại theo luật nước họ.
4. Không đòi khách xóa đánh giá xấu để đổi lấy hoàn tiền.

### 5.6. Người dưới 18
- Hỏi xác nhận tuổi trước khi vào chơi, chứ không chỉ dán nhãn 18+. Ngày sinh nếu lưu thì chỉ lưu phần cần dùng.
- Có dấu hiệu dưới 18 (tự nói, phụ huynh báo, ảnh hoặc tin nhắn): **khóa mua và khóa chơi trước, xem sau**.
- Phụ huynh báo: xin mã đơn Google và tên tài khoản. Không đòi giấy khai sinh ngay từ đầu.
- Đúng là dưới 18: hoàn mọi khoản hoàn được, đóng tài khoản, xóa dữ liệu không còn buộc phải giữ, ngừng mọi tin quảng cáo.
- Tài khoản nhầm được mở lại sau khi kiểm bằng cách ít lộ dữ liệu nhất.
- Mỗi ca được ghi lại nguyên nhân: em đó đến từ quảng cáo nào, qua bước hỏi tuổi thế nào.

### 5.7. Người chơi có vấn đề
**Dấu hiệu:** nói không dừng được, vay tiền để mua, giấu gia đình, xin mở khóa sớm, đòi hoàn nhiều lần vì mất kiểm soát, chạm trần chi liên tục, chơi suốt đêm nhiều ngày.

**Cách làm:**
1. Trả lời bằng người thật, bình tĩnh, không phán xét.
2. Đưa ngay nút hạn mức và tự khóa. Khách đồng ý thì khóa giúp.
3. Ngừng mọi quảng cáo, mã quà, lời mời quay lại.
4. Đưa địa chỉ hỗ trợ của **nước khách đang ở**. Ở Curaçao, cơ quan quản lý hướng tới Fundashon pa Maneho di Adikshon (FMA) ([CGA](https://www.gamingcontrolcuracao.org/responsible-gaming)) [G]. Số điện thoại FMA chưa xác minh [?]. Mỗi nước phải có một địa chỉ đã gọi thử trước khi mở bán.
5. Khách nói muốn tự hại: khuyên gọi số khẩn cấp nơi họ ở, báo trưởng hỗ trợ ngay. Nhân viên không đóng vai bác sĩ.

Không dùng danh sách này để bán hàng. Người chi nhiều nhất cần được kiểm tra an toàn, không phải được thúc mua thêm.

### 5.8. Dữ liệu cá nhân
- Chỉ thu: tên tài khoản, mật khẩu đã mã hóa, cách liên hệ, nước, đơn mua, nhật ký chơi. Số thẻ do Google giữ, mình không có.
- Viết rõ: thu gì, để làm gì, giữ bao lâu, ai xem được. Đồng ý nhận quảng cáo là ô riêng, mặc định bỏ trống.
- Nhân viên hỗ trợ chỉ thấy số điện thoại đã che. Mỗi lần xem hồ sơ có nhật ký.
- Thời gian giữ đề xuất [GĐ]: phiếu hỗ trợ 24 tháng, nhật ký kỹ thuật 90 ngày. Đơn mua giữ theo luật thuế, kế toán xác nhận.
- Khách xóa tài khoản: hỏi xác nhận, báo số chip sẽ mất, xóa trong 30 ngày, nói rõ phần nào phải giữ vì thuế.
- **Khi lộ dữ liệu:** chặn, giữ bằng chứng, xác định ai bị ảnh hưởng, gọi luật sư trong ngày, báo cơ quan và khách theo hạn của từng nước. Luật châu Âu có mốc 72 giờ kể từ khi biết (theo hiểu biết chung, chưa tra lại). Luật Bảo vệ dữ liệu cá nhân của Việt Nam hiệu lực từ 1/1/2026 cũng có mốc 72 giờ; các nguồn khác nhau về lúc bắt đầu đếm ([EY](https://www.ey.com/en_vn/technical/tax/tax-and-law-updates/legal-alert-july-2025-personal-data-protection-law), [DFDL](https://www.dfdl.com/insights/legal-and-tax-updates/vietnam-personal-data-protection-2026-what-foreign-organizations-need-to-know/)) [P]. Kế hoạch lấy mốc sớm nhất.
- Phông chữ đã nằm trên máy chủ của mình (`assets/phong`), không còn tải từ Google.

### 5.9. Mẫu trả lời
Thay phần trong ngoặc vuông. Không gửi mẫu khi chưa tra sổ.

**1. Đã nhận phiếu**
> Chào bạn, chúng tôi đã nhận yêu cầu [mã phiếu]. Chúng tôi sẽ trả lời trước [giờ, ngày]. Bạn không cần gửi mật khẩu, mã OTP hay số thẻ; nhân viên của chúng tôi không bao giờ hỏi những thứ đó.

**2. Trả tiền mà chưa có chip**
> Chào bạn, chúng tôi đã tìm thấy đơn [mã đơn] và vừa cộng [số] chip vào tài khoản của bạn. Bạn mở lại game để thấy số dư mới. Nếu bạn muốn hoàn tiền thay vì nhận chip, hãy trả lời thư này trước khi dùng số chip đó.

**3. Chưa thấy đơn**
> Chào bạn, chúng tôi chưa thấy đơn mua nào gắn với tài khoản [tên]. Bạn gửi giúp mã đơn trong email biên nhận của Google Play (bắt đầu bằng GPA). Hãy che số thẻ nếu gửi ảnh. Nếu ngân hàng chỉ đang tạm giữ tiền, Google hoặc ngân hàng sẽ cho bạn biết khi nào khoản đó được nhả.

**4. Đồng ý hoàn tiền**
> Chào bạn, chúng tôi đã đồng ý hoàn [số tiền] cho đơn [mã đơn]. Chúng tôi thu lại [số] chip của đơn này. Tiền trả về cách thanh toán bạn đã dùng; thời gian nhận tùy Google và ngân hàng.

**5. Không hoàn tiền**
> Chào bạn, chúng tôi đã xem đơn [mã đơn]. Chip đã được giao lúc [giờ] và đã dùng trong [số] ván, nên chúng tôi không hoàn được theo chính sách. Lý do cụ thể: [lý do]. Nếu bạn không đồng ý, hãy trả lời "Xem lại"; một người khác sẽ xét trong 10 ngày làm việc. Quyền của bạn theo luật nơi bạn sống không bị ảnh hưởng.

**6. Khiếu nại kết quả ván**
> Chào bạn, chúng tôi đã xem lại ván [mã ván] lúc [giờ]. Bạn đặt [số] chip, kết quả là [kết quả], và theo luật trò chơi số chip trả là [số]. Phần ghi của ván ở bên dưới. Nếu bạn thấy khác trên màn hình, hãy gửi ảnh để chúng tôi kiểm tiếp.

**7. Game có lỗi**
> Chào bạn, bạn nói đúng. Trò [tên] có lỗi từ [giờ] đến [giờ]. Chúng tôi đã trả lại [số] chip cho bạn và đang kiểm những người khác cùng gặp lỗi. Xin lỗi bạn vì việc này.

**8. Hỏi đổi chip ra tiền**
> Chào bạn, chip chỉ dùng để chơi và không đổi được ra tiền hay quà. Chúng tôi không có đại lý mua lại chip. Nếu ai đó nói mua bán chip OmegaVI, đó không phải người của chúng tôi; bạn gửi giúp thông tin để chúng tôi xử lý.

**9. Phụ huynh báo con mua**
> Chào anh/chị, chúng tôi đã khóa ngay việc mua và chơi trên tài khoản [tên]. Anh/chị gửi giúp mã đơn trong email của Google Play để chúng tôi hoàn tiền. Anh/chị cũng nên bật yêu cầu mật khẩu khi mua trên Google Play. Chúng tôi không cần giấy tờ của cháu ở bước này.

**10. Khách nói không dừng được**
> Chào bạn, cảm ơn bạn đã nói với chúng tôi. Chúng tôi có thể khóa mua và khóa chơi ngay bây giờ; bạn chỉ cần trả lời "Khóa" và chọn 30 ngày hoặc luôn. Chúng tôi đã ngừng gửi quảng cáo cho bạn. Nơi hỗ trợ tại [nước]: [địa chỉ đã kiểm]. Nếu bạn thấy mình đang gặp nguy hiểm, hãy gọi số khẩn cấp nơi bạn ở ngay lúc này.

**11. Xin mở khóa sớm**
> Chào bạn, bạn đã chọn khóa đến [ngày], nên chúng tôi không mở sớm. Đây là điều chúng tôi đã báo khi bạn đặt khóa. Nơi hỗ trợ tại [nước]: [địa chỉ đã kiểm].

**12. Xóa tài khoản**
> Chào bạn, chúng tôi đã nhận yêu cầu xóa tài khoản [tên]. Số chip còn lại sẽ mất và không khôi phục được. Chúng tôi sẽ xóa dữ liệu trước [ngày], trừ hồ sơ đơn mua phải giữ theo luật trong [thời gian]. Bạn có thể hủy yêu cầu trước [ngày].

**13. Ở nước chưa bán**
> Chào bạn, hiện chúng tôi không bán chip ở nơi bạn đang ở. Xin đừng dùng VPN hoặc nhờ người khác mua hộ, vì đơn đó có thể bị hủy.

**14. Tài khoản bị khóa**
> Chào bạn, tài khoản [tên] bị tạm khóa ngày [ngày] vì [lý do chung]. Nếu bạn cho rằng đây là nhầm lẫn, hãy trả lời thư này trong 30 ngày. Một người không tham gia quyết định ban đầu sẽ xem lại.

### 5.10. Đo chất lượng
| Chỉ số | Mức muốn đạt [GĐ] |
|---|---|
| Trả lời đầu đúng hạn | Từ 95% |
| Phiếu tiền xong trong 1 ngày làm việc | Từ 90% |
| Phiếu phải mở lại | Dưới 10% |
| Phiếu mua lỗi trên 100 đơn | Dưới 2 |
| Khách hài lòng | Từ 4 trên 5, kèm số người trả lời |
| Ca dưới 18 hoặc tự khóa bị trễ | 0 |

Mỗi tuần đọc lại ngẫu nhiên 10 phiếu, hoặc tất cả nếu ít hơn 10.

**Thử trên DEV:** nạp 20 phiếu mẫu, gồm 6 về mua và hoàn tiền, 4 khiếu nại ván, 2 dưới 18, 2 người chơi có vấn đề, 2 dữ liệu cá nhân, 2 hỏi luật, 1 tài khoản bị chiếm, 1 đòi đổi chip ra tiền. Đạt khi không ca nào sai quyền, sai số, hay lộ dữ liệu.

---

## 6. Nhân sự, công cụ, chi phí

### 6.1. Ai làm gì
Một người có thể giữ nhiều vai, nhưng **người cộng chip không được tự duyệt chính lệnh của mình**.

| Vai | Việc | Lúc đầu | Khi bán ổn định |
|---|---|---|---|
| Chủ dự án | Quyết nước, giá, ngân sách, giữ hoặc bỏ tính năng | Có | Có |
| Kỹ thuật (agent AI và một người chịu trách nhiệm) | Máy chủ, ứng dụng, thanh toán, bảo mật, trực sự cố | Bán thời gian | 1 người, có người thay |
| Hỗ trợ khách hàng | Phiếu, hoàn tiền, ghi lỗi | Bán thời gian | 1 người, có người thay |
| Marketing | Nội dung, quảng cáo, báo cáo | Bán thời gian | Nửa đến 1 người |
| Phụ trách an toàn người chơi | Dưới 18, tự khóa, khiếu nại cấp hai | Chủ dự án tạm giữ | Người riêng, bán thời gian |
| Luật sư, kế toán | Thuê ngoài theo việc | Bắt buộc | Bắt buộc |

AI được soạn trả lời, phân loại phiếu, làm báo cáo. **Người thật quyết** các việc: hoàn tiền bị từ chối, khóa tài khoản, dưới 18, người chơi có vấn đề, dữ liệu cá nhân, đăng quảng cáo.

### 6.2. Công cụ
- **Bắt đầu gọn:** hộp thư hỗ trợ trong trang quản trị, một địa chỉ email riêng, báo động khi máy chủ hỏng, sao lưu ra nơi khác, bảng đối soát ngày.
- **Khi trên khoảng 200 phiếu mỗi tháng:** cân nhắc phần mềm hỗ trợ trả phí.
- **Khi chạy quảng cáo từ 5.000 USD:** cân nhắc công cụ đo lượt cài. Trước đó dùng số của Google Play và kênh quảng cáo.
- Trước khi gửi dữ liệu người chơi cho dịch vụ nào, kiểm nơi lưu và hợp đồng xử lý dữ liệu.

**Bật chép bản sao lưu sang nơi thứ hai** (tắt sẵn): thêm vào `may-chu.env` hai dòng rồi chạy lại máy chủ.
```
SAO_LUU_GIO=24
SAO_LUU_THU_HAI=E:\omegavi-sao-luu
```
- Ghi đường dẫn đầy đủ tới một thư mục **đã tạo sẵn**, dành riêng cho một máy chủ, ở ổ đĩa khác hoặc máy khác. Máy chủ không tự tạo thư mục. Trên Linux hãy tạo một thư mục con **trên ổ đó** rồi ghi thư mục con, đừng ghi chính điểm gắn ổ: ổ chưa gắn thì điểm gắn vẫn còn, bản sao sẽ rơi vào ổ chính mà không báo. Không chỉnh được từ trang web.
- Chỉ chép sau khi bản chính đã mở thử đạt. Nơi thứ hai giữ cùng số bản (`SAO_LUU_GIU`), chỉ xóa tệp `tu-dong-*.db`.
- `node server.js --sao-luu` cũng chép bản chép tay sang nơi thứ hai và không xóa bản nào ở đó. Đặt `SAO_LUU_THU_HAI` mà thiếu `SAO_LUU_GIO` thì máy chủ cảnh báo khi mở: không có sao lưu tự động.
- Chép không được (không thấy thư mục, đĩa đầy, trùng thư mục dữ liệu) thì máy chủ vẫn chạy và ghi cảnh báo "sao lưu". Lần sao lưu sau mới chép lại, chỉ chép bản mới; bản bị lỡ thì chép tay.
- Tệp `khoa-bi-mat` không được chép theo: chép tay một lần và cất riêng. Bản sao chứa dữ liệu người chơi và không được mã hóa, nên nơi thứ hai phải là chỗ chỉ bạn mở được.

### 6.3. Chi phí
Tất cả là **[GĐ]** để hình dung, chưa có báo giá. Không gồm giấy phép cờ bạc; nếu luật sư nói phải có thì tính lại cả dự án, vì riêng phí Curaçao khoảng 47.450 euro mỗi năm (`docs/ban-chip-curacao.md`) [P].

| Một lần, trước khi bán | Thấp | Cao |
|---|---|---|
| Luật sư cho 2 đến 3 nước và Việt Nam | 3.000 USD | 12.000 USD |
| Lập pháp nhân, kế toán ban đầu | 1.500 | 5.000 |
| Người ngoài kiểm bảo mật và thanh toán | 1.000 | 5.000 |
| Người bản xứ đọc bản dịch 2 đến 3 tiếng | 300 | 1.500 |
| **Cộng** | **5.800** | **23.500** |

Thêm phí tài khoản nhà phát triển Google, theo hiểu biết chung là 25 USD một lần (chưa tra lại).

| Mỗi tháng, chưa tính quảng cáo | Gọn | Tiêu chuẩn |
|---|---|---|
| Máy chủ, sao lưu, giám sát | 100 USD | 400 USD |
| Hỗ trợ, email, công cụ | 50 | 300 |
| Kế toán, luật sư theo việc | 350 | 800 |
| Người làm thuê ngoài | 0 (tự làm) | 2.000 |
| **Cộng** | **500** | **3.500** |

**Hòa vốn hằng tháng**, dùng 11,40 USD mỗi người mua, trừ 15% còn 9,69 USD:
- Bản gọn cần khoảng **52 người mua mới mỗi tháng**, tức khoảng 1.040 lượt cài **không tốn tiền quảng cáo**.
- Bản tiêu chuẩn cần khoảng **361 người mua mới**, tức khoảng 7.300 lượt cài.
- Phí Google 30% thì cần thêm khoảng 21%. Chưa tính thuế và khoản chi một lần.

Nếu không có cách đem về hơn 1.000 lượt cài miễn phí mỗi tháng thì bản bán chip khó tự nuôi được.

---

## 7. Lộ trình
Tuần 1 là tuần bạn duyệt kế hoạch này. Các mốc là **giả định**; phần chờ luật sư, Google và người thử không thúc nhanh được. Không đạt điều kiện thì đứng lại, không nhảy bước. Hạn 3/1/2027 của dự án là hạn cho bản DEV, không phải hạn bán.

### Giai đoạn 1: DEV đủ mọi yêu cầu (tuần 1 đến 4)
| Tuần | Đầu việc | Phụ trách |
|---|---|---|
| 1 | Gộp các nhánh đang làm: trang hoa hồng, khuyến mãi theo đại lý, báo cáo, ngôn ngữ, máy 5 cấp | Kỹ thuật |
| 1 | Bắt đầu hỏi luật sư; chuẩn bị câu hỏi ở `docs/ban-chip-curacao.md` mục 5 | Chủ dự án |
| 2 | Gộp máy chủ giữ chip; chuyển công cụ ép bài sang máy chủ DEV; khóa đường ghi chip | Kỹ thuật |
| 2 đến 3 | Cửa hàng chip, hoàn tiền, hạn mức, tự khóa mô phỏng | Kỹ thuật |
| 3 | Marketing mô phỏng, hộp thư hỗ trợ và 20 phiếu mẫu | Kỹ thuật, marketing, hỗ trợ |
| 4 | Chấm đèn từng tính năng theo mục 2.4; họp xem bảng 2.2 | Chủ dự án |

**Đi tiếp khi:** mọi yêu cầu có trên DEV; không ai sửa được chip; 12 tình huống mua và 20 phiếu mẫu đạt; bạn đã xem từng dòng của bảng.
**Dừng khi:** sổ chip không khớp hoặc tính năng DEV gọi được từ LIVE.

### Giai đoạn 2: Luật và bản LIVE (tuần 3 đến 8)
| Tuần | Đầu việc | Phụ trách |
|---|---|---|
| 3 đến 6 | Nhận ý kiến luật sư; tra bảng nước và chính sách gốc của Google | Chủ dự án |
| 5 | Chốt giữ, sửa, bỏ; ghi ngày và người quyết | Chủ dự án |
| 5 đến 7 | Đóng gói LIVE theo danh sách cho phép; hỏi tuổi; chặn theo nước; xóa tài khoản | Kỹ thuật |
| 6 đến 8 | HTTPS, sao lưu, khôi phục thử, báo động, phân quyền, xác thực hai bước | Kỹ thuật |
| 7 đến 8 | Điều khoản, riêng tư, hoàn tiền; địa chỉ hỗ trợ từng nước | Luật sư, hỗ trợ |

**Đi tiếp khi:** có ít nhất một nước được duyệt bằng văn bản và Google hỗ trợ cả người mua lẫn pháp nhân nhận tiền.
**Dừng khi:** luật sư nói cần giấy phép cờ bạc, hoặc nơi người vận hành sinh sống không cho phép. Khi đó giữ DEV và tính lại hướng đi.

### Giai đoạn 3: Thử kín trên Google Play (tuần 9 đến 12)
| Tuần | Đầu việc | Phụ trách |
|---|---|---|
| 9 | Ứng dụng Android, bảng câu hỏi xếp tuổi khai đúng là có cờ bạc mô phỏng | Kỹ thuật |
| 9 đến 11 | Mời người thử trên 18 ở nước được phép. Tài khoản cá nhân mở sau 13/11/2023 cần **12 người thử liên tục 14 ngày** ([Google](https://support.google.com/googleplay/android-developer/answer/14151465)) [G] | Hỗ trợ |
| 10 đến 11 | Mua bằng tài khoản thử của Google, không tính tiền thật | Kỹ thuật |
| 12 | Sửa lỗi, tập một ca sự cố: máy chủ hỏng, hoàn tiền, khách dưới 18 | Cả nhóm |

**Đi tiếp khi:** 0 đơn thử bị mất hoặc cộng hai lần; ít nhất 99% phiên không bị văng; Google duyệt.
**Dừng khi:** Google từ chối vì loại game. Không đổi tên hay giấu nội dung để nộp lại.

### Giai đoạn 4: Mở miễn phí, một nước (tuần 13 đến 16)
- Chưa bán. Ngân sách quảng cáo 0.
- Đo D1, D7, D30, lỗi, thời gian chơi, số chip miễn phí cần mỗi ngày. Marketing làm trang Play, nội dung, câu hỏi thường gặp.

**Đi tiếp khi:** ít nhất 300 người mới; D1 từ 25%, D7 từ 8%; phiếu đúng hạn từ 95%.
**Dừng để sửa game khi:** D1 dưới 18% hoặc D7 dưới 4%. Bán hàng không cứu được game không giữ được người.

### Giai đoạn 5: Bán thử (tuần 17 đến 24)
| Tuần | Đầu việc | Phụ trách |
|---|---|---|
| 17 | Bật mua cho khoảng 10% người chơi; đối soát mỗi ngày | Kỹ thuật, chủ dự án |
| 18 đến 19 | Lên 50% rồi 100% nếu không lệch đơn nào chưa rõ lý do | Kỹ thuật |
| 20 đến 23 | Nếu có chứng nhận quảng cáo: chạy mức 1, tối đa 1.000 USD | Marketing |
| 24 | Báo cáo: doanh thu sau phí, hoàn tiền, người chi lớn, tự khóa, khiếu nại | Cả nhóm |

**Đi tiếp khi:** tỉ lệ mua từ 2%; hoàn tiền dưới 5% số đơn; mọi đơn khớp; không ca dưới 18 nào bị bỏ sót; đường hoàn vốn hợp lý.
**Tắt nút mua ngay khi:** đơn sai hàng loạt, có bằng chứng sửa chip, bán vào nước không duyệt, hoặc có yêu cầu từ cơ quan nhà nước. Game miễn phí có thể vẫn chạy nếu an toàn.

### Giai đoạn 6: Mở rộng hoặc đóng (tháng 7 đến 12)
- **Tháng 7:** quyết mở rộng, giữ nhỏ, hay ngừng bán.
- **Tháng 8 đến 9:** nếu có lời, thêm **một** nước, làm lại bước luật, dịch, địa chỉ hỗ trợ, chính sách kênh.
- **Tháng 10:** người ngoài kiểm bảo mật và sổ chip.
- **Tháng 11 đến 12:** so quý với quý; lập ngân sách năm sau.

**Ngừng bán khi:** hai quý liền không bù được chi phí hằng tháng, luật đổi theo hướng cấm, hoặc phần lớn doanh thu đến từ một nhóm nhỏ có dấu hiệu mất kiểm soát.

### Nhịp làm việc khi đã bán
- **Mỗi ngày:** đối soát đơn, phiếu quá hạn, báo động, đơn bị hoàn.
- **Mỗi tuần:** chỉ số, 10 phiếu ngẫu nhiên, nội dung, lỗi cần sửa.
- **Mỗi tháng:** lời lỗ, GAP tháng này với tháng trước, dự báo và sai số dự báo cũ, người chi nhiều, chính sách kênh có đổi không.
- **Mỗi quý:** luật từng nước, thử khôi phục sao lưu, rà quyền quản trị, GAP quý và cùng quý năm trước.

---

## 8. Rủi ro

| Rủi ro | Khả năng | Hậu quả | Giảm bằng cách |
|---|---|---|---|
| Vi phạm luật Việt Nam hoặc nơi người vận hành sống | Cao nếu mở ở Việt Nam | Rất nặng | Luật sư trước; không bán, không quảng cáo; chờ ý kiến mới mở miễn phí |
| Người chơi tự sửa chip | Chắc chắn nếu chưa khóa | Rất nặng | Máy chủ giữ chip, khóa đường ghi |
| Tính năng gian lận lọt vào LIVE | Vừa | Rất nặng | Danh sách cho phép, đóng gói riêng, quét gói |
| Google từ chối hoặc gỡ ứng dụng | Vừa | Nặng | Đọc chính sách gốc, khai thật, không dựa vào một nguồn thu |
| Quảng cáo lỗ | Cao | Nặng | Bắt đầu 0 đồng, trần 1.000 USD, luật dừng |
| Người dưới 18 mua chip | Vừa | Nặng | Hỏi tuổi, khóa ngay, hoàn tiền |
| Người chơi mất kiểm soát | Vừa | Nặng | Hạn mức, tự khóa, ngừng mời mua |
| Chợ đen mua bán chip, giả đại lý | Vừa | Rất nặng, vì chip thành thứ có giá | Không cho chuyển chip, cảnh báo, khóa tài khoản |
| Hoàn tiền gian | Vừa | Vừa | Đối soát mỗi ngày, khóa mua khi lạm dụng |
| Mất dữ liệu hoặc lộ dữ liệu | Thấp đến vừa | Rất nặng | Sao lưu, phân quyền, thu ít dữ liệu, diễn tập |
| Chỉ một người biết vận hành | Cao | Nặng | Tài liệu, người thay, cất khóa dự phòng an toàn |
| Tên hoặc hình giống sản phẩm khác | Thấp đến vừa | Vừa | Tra nhãn hiệu từng nước, hình tự làm |

---

## 9. Câu cần chủ dự án quyết

| # | Câu hỏi | Đề xuất | Cần trước |
|---|---|---|---|
| 1 | Bảng 2.2 có thiếu yêu cầu nào của DEV không? | Xem và bổ sung | Tuần 1 |
| 2 | Chuyển mọi chip lên máy chủ và khóa đường ghi chip? | **Đã duyệt ngày 24/12**, làm trước cửa hàng | Xong |
| 3 | Số chip khi mở LIVE: giữ hay đặt lại? (DEV tạm giữ nguyên thành "số dư đầu") | LIVE bắt đầu lại, cộng quà chào | Tuần 5 |
| 4 | Người vận hành, pháp nhân và tài khoản nhận tiền ở nước nào? | Trả lời riêng với luật sư, đừng ghi vào kho mã | Tuần 1 |
| 5 | Chi bao nhiêu cho luật sư ở vòng đầu? | Hỏi 3 báo giá; Việt Nam và Curaçao trước | Tuần 1 |
| 6 | LIVE miễn phí có mở cho người ở Việt Nam không? | Chưa, tới khi có ý kiến bằng văn bản. Bán và quảng cáo: không | Tuần 5 |
| 7 | Nhắm người chơi nào trước? | Người trưởng thành nói tiếng Việt ở một nước được duyệt, vì hợp với Tiến Lên, Phỏm, Bầu Cua | Tuần 5 |
| 8 | Đồng ý bỏ đầu tư, hoa hồng tầng, ép bài, ghế máy bí mật khỏi bản bán chip? | Có; bạn đã chốt hướng này ngày 24/12, cần ký từng dòng khi lên LIVE | Tuần 5 |
| 9 | Có giữ mã giới thiệu trên LIVE không? | Một tầng, thưởng cố định một lần, nếu luật sư đồng ý | Tuần 5 |
| 10 | Giá gói và trần chi ở mục 3? | Dùng tạm để thử trên DEV | Tuần 2 |
| 11 | Chấp nhận mất tối đa bao nhiêu trước khi dừng? | Chọn một con số gồm cả phần chi một lần. Quảng cáo không quá 1.000 USD | Tuần 5 |
| 12 | Ai trực hỗ trợ, ai thay khi vắng, ai duyệt hoàn tiền? | Hai người khác nhau | Tuần 9 |

## 10. Chưa xác minh
1. Curaçao có mua được và nhận được tiền qua Google Play không.
2. Toàn văn chính sách cờ bạc mô phỏng của Google Play.
3. Danh sách nước đầy đủ cho social casino của Google Ads; quy định TikTok cho từng nước đề xuất.
4. Luật của Canada, Úc, Đức, Pháp, Mexico với chip không đổi thưởng.
5. Nguyên văn Nghị định 147/2024, 174/2026, các văn bản sửa đổi, và mức phạt cho cung cấp hoặc quảng cáo game không phép.
6. Phí Google áp dụng cho nước sẽ chọn; thuế; giá thật của luật sư và nhân sự.
7. Số giữ chân riêng của social casino trên Android.
8. Địa chỉ hỗ trợ người chơi có vấn đề ở từng nước.

Muốn tra tiếp cần cho phép mạng mở ít nhất `support.google.com`, `transparency.meta.com`, `ads.tiktok.com`, `thuvienphapluat.vn`, `www.appsflyer.com`.
