# Còn thiếu gì để vận hành một trang cờ bạc chuyên nghiệp, ít tốn nhất

Viết ngày 24/12/2026 cho chủ dự án. Chỉ phân tích, không sửa code, **không phải ý kiến luật sư**.

Tài liệu này so OmegaVI với **một nhà vận hành có giấy phép, thu tiền thật**. Phần bán chip không đổi thưởng, quảng cáo, hỗ trợ khách đã có ở `ke-hoach-van-hanh.md`; luật Curaçao và Google Play ở `ban-chip-curacao.md`; lỗ sửa chip ở `chong-an-gian.md`; hoa hồng ở `gioi-thieu-da-cap.md`; đánh giá chung ở `danh-gia-he-thong.md`. Ở đây chỉ dẫn sang, không chép lại.

**Mức tin cậy của nguồn.** Mạng của phiên này chặn mở trang gốc của cơ quan quản lý, nên thông tin bên ngoài lấy từ đoạn trích của công cụ tìm kiếm.
- **[G]** đoạn trích từ trang chính thức, chưa đọc cả văn bản.
- **[P]** báo, hãng luật, hãng tư vấn, hãng bán dịch vụ. Có thể sai hoặc thiên vị.
- **[GĐ]** giả định do người viết tự đặt.
- **[?]** chưa xác minh được.

**Cập nhật tối 24/12/2026.** Nhiều phần đã làm sau khi viết. Dấu **[Xong DEV]** là có trên bản DEV nhưng LIVE chưa có; **[Xong]** là LIVE cũng có. Chỉ ghi khi đã thấy mã hoặc test. Chỗ không có dấu là giữ nguyên lúc viết.

---

## Tóm tắt
1. **Chưa thể nhận tiền thật.** Trên nhánh chính, cả 39 trò chơi đơn ở bản LIVE đều rút kết quả trong trình duyệt của người chơi, và người chơi tự ghi được số chip của mình. Với tiền thật, ai rành máy tính cũng rút sạch quỹ.
2. **[Xong DEV] Lỗ này đã bịt trên DEV:** mọi trò (nay 45) do máy chủ rút, đường ghi chip đã khóa, có sổ cái. **LIVE vẫn hở** như điểm 1: mã đã có sau cờ `MAY_CHU_GIU_CHIP` nhưng đang tắt.
3. **Tám mảng gần như chưa có gì** (công cụ tự giới hạn, chặn theo nước: **[Xong DEV]**; điều khoản: đã có bản nháp)**:** thanh toán, xác minh danh tính (KYC), chống rửa tiền, công cụ tự giới hạn, kiểm định trò chơi, chặn theo nước, báo cáo cho cơ quan cấp phép, điều khoản.
4. **Chỗ tiết kiệm lớn nhất là số trò, không phải máy chủ.** Kiểm định được báo khoảng 5.000 đến 25.000 USD mỗi trò [P]. Đem cả 39 trò đi là khoảng 195.000 đến 975.000 USD; đem 5 trò là 25.000 đến 125.000 USD.
5. **Năm đầu có giấy phép tốn khoảng 130.000 đến 380.000 USD** theo ước tính thô ở mục 3.2, chưa gồm quảng cáo và quỹ trả thưởng. Vì vậy nên làm bản không đổi thưởng trước.
6. **Hai điều có thể chặn cả kế hoạch, phải hỏi luật sư trước khi chi:** giấy phép Curaçao có vẻ không cho nhận người sống ở Curaçao; và ở Việt Nam, tổ chức đánh bạc trên mạng không phép là tội hình sự.

---

## 1. Hai con đường, đừng trộn

| | Đường A: chip không đổi ra tiền | Đường B: cờ bạc tiền thật, có giấy phép |
|---|---|---|
| Người chơi nhận được gì | Chỉ được chơi | Rút được tiền |
| Giấy phép cờ bạc | Có vẻ không cần ở Curaçao, chưa chắc | Bắt buộc |
| KYC, chống rửa tiền | Mức nhẹ, tùy nước | Bắt buộc, đầy đủ |
| Kiểm định trò chơi | Nên có | Coi như bắt buộc |
| Kế hoạch chi tiết | `ke-hoach-van-hanh.md` | Tài liệu này |

**Đề xuất:** làm đường A trước, nhưng xây phần lõi (máy chủ rút kết quả, sổ cái, phân quyền, tự giới hạn) đúng chuẩn đường B để sau này không phải đập đi. Chỉ sang B khi luật sư xác nhận được phép ở một nước cụ thể **và** đường A cho thấy có người chơi thật.

Hai bản phải tách hẳn: chip đã phát ở đường A không bao giờ được biến thành tiền ở đường B.

---

## 2. Thiếu gì, theo từng nhóm

**Mức gấp**
- **0**: phải xong trước khi cho người lạ vào, kể cả miễn phí.
- **1**: phải xong trước khi nhận đồng tiền đầu tiên.
- **2**: làm sau khi đã chạy ổn.

**Công sức** (ước lượng, chưa đo): **Nhỏ** là một phần riêng, ít tệp. **Vừa** là nhiều phần, cần kiểm thử và người khác soát lại. **Lớn** là đụng tới mọi trò hoặc phải chờ bên ngoài như phòng kiểm định, ngân hàng, cơ quan cấp phép.

### Bảng tổng
| # | Nhóm | Đang có | Gấp | Công sức | Cách rẻ nhất |
|---|---|---|---|---|---|
| 2.1 | Máy chủ rút kết quả | **[Xong DEV]** | 0 | Lớn, đã làm phần nhiều | Tự làm, gộp nhánh có sẵn |
| 2.2 | Kiểm định, tỉ lệ trả | Có tự đo | 1 | Lớn, chờ bên ngoài | Tự làm hồ sơ, thuê kiểm ít trò |
| 2.3 | Ví và sổ cái | **[Xong DEV]** cho chip | 0 | Vừa | Tự làm |
| 2.4 | Thanh toán | Chưa (DEV chỉ có giả lập) | 1 | Lớn | Thuê |
| 2.5 | Danh tính, tuổi, chặn theo nước | Hộp tự khai 18+; **[Xong DEV]** hỏi ngày sinh, chặn theo nước | 0 và 1 | Vừa | Thuê theo lượt |
| 2.6 | Chống rửa tiền | Chưa | 1 | Lớn | Thuê người phụ trách, tự viết luật cảnh báo |
| 2.7 | Chơi có trách nhiệm | **[Xong DEV]** phần chính | 0 | Vừa | Tự làm |
| 2.8 | Chống gian lận | Một phần | 0 và 1 | Vừa | Tự làm |
| 2.9 | Bảo mật, hạ tầng | Một phần | 0 | Vừa | Mã nguồn mở, Cloudflare |
| 2.10 | Phân quyền, nhật ký | **[Xong]** phần chính | 0 | Vừa | Tự làm |
| 2.11 | CRM, giữ chân | Khá | 2 | Vừa | Tự làm trên dữ liệu sẵn có |
| 2.12 | Hỗ trợ khách | **[Xong DEV]** | 1 | Nhỏ | Mã nguồn mở |
| 2.13 | Báo cáo cho cơ quan cấp phép | Chưa | 1 | Vừa | Tự làm, sau khi có mẫu |
| 2.14 | Pháp lý, điều khoản | Có bản nháp điều khoản, chưa luật sư duyệt | 0 và 1 | Lớn, chờ bên ngoài | Thuê luật sư |

### 2.1. Kết quả do máy chủ rút (lỗ lớn nhất)
**[Xong DEV]** Mọi trò rút ở máy chủ, `PUT /api/save` không đổi được chip, vòng quay và nhiệm vụ do máy chủ tính (`choi.js`, `vi.js`, `test/choi.test.js`, `test/vi.test.js`). `node dev.js angian maychu` ngày 24/12: 152 CHẶN, 0 LỌT. **Còn:** LIVE đã có mã sau cờ `MAY_CHU_GIU_CHIP` (đang tắt), cần diễn tập rồi bật. Phần dưới, kể cả bảng, là lúc viết; cột "Trình duyệt" nay chỉ còn đúng với LIVE và khách chưa đăng nhập.


**Vì sao nặng.** Khi trình duyệt tự rút kết quả rồi báo "tôi thắng", máy chủ không có cách nào biết thật hay giả. Hôm nay tôi chạy `node dev.js angian maychu`: 27 cách gian bị chặn, **5 cách còn lọt**.

**Nhánh chính, từng trò:**

| Nhóm | Trò | Ai rút kết quả |
|---|---|---|
| Casino Live, bàn chung (LIVE và DEV) | Rồng Hổ, Baccarat, Roulette, Sicbo, Xóc Đĩa | **Máy chủ** (`live.js`) |
| Chơi đơn, chỉ DEV, đã đăng nhập | Tài Xỉu | **Máy chủ** (`choi.js`). Trên LIVE vẫn là trình duyệt |
| Một lệnh một kết quả | Bầu Cua, Xóc Đĩa, Sicbo, Bánh Xe Vịnh, Baccarat, Rồng Hổ, Keno, Poker Năm Lá, Bài Cào, Thả Bi, Rương Vịnh Biếc, Vòng Quay Lộc, Cào Thẻ | Trình duyệt |
| Quay hình | Phố Đèn Lồng, Thị Trấn Bụi Đỏ, Mỏ Vàng Chuột Chũi, Rồng Biển Mây, Xưởng Kẹo Trái Cây, Đêm Trung Thu, Thần Tài 3x3, Kho Ngọc Cổ, Vườn Trái Ngọt | Trình duyệt |
| Nhiều bước | Cao Thấp, Xì Dách, Poker Đổi Bài, Tài Xỉu Hai Nhịp, Thuyền Vượt Sóng, Leo Tháp, Đảo Kho Báu, Diều Gặp Gió | Trình duyệt. Có trò đọc trước được lá sắp rút hoặc chỗ có bẫy |
| Đánh bài với máy | Tiến Lên, Tiến Lên Đếm Lá, Phỏm | Trình duyệt. Đọc được bài của ba máy |
| Bắn cá | Mẻ Lưới Đầy, Sông Nước Miền Tây, Vực Sâu, Săn Thủy Quái, Long Cung, Biển Băng | Trình duyệt |

Số ngẫu nhiên của ván chơi đã dùng loại mạnh (`rnd()` trong `app.js`, `crypto.randomInt` ở máy chủ), chia đều đúng cách. Vấn đề là **nơi** rút, không phải cách rút.

- **Đã làm, chưa gộp:** nhánh `claude/may-chu-giu-chip` rút ở máy chủ DEV cho cả 39 trò. Tôi đọc mã và ghi chú của nhánh, chưa chạy thử bản gộp.
- **Còn thiếu:** gộp; khóa `PUT /api/save` không cho đổi chip; đem sang LIVE; chuyển vòng quay và nhiệm vụ lên máy chủ; mất mạng giữa ván thì trở lại đúng ván. Phạm vi đã duyệt ở `yeu-cau-may-chu-giu-chip.md`.
- **Người chơi giỏi ăn quá 100%** ở Tiến Lên (đo được 136%) và Đếm Lá (116%), theo `cloud/hang-cho.md`. Với tiền thật đây là lỗ vốn chắc chắn. Hai trò này không mở kiểu "đánh với nhà cái"; nếu giữ thì cho người chơi đấu nhau và nhà cái thu phí bàn.
- **Cách rẻ nhất:** tự làm. Chi phí: chỉ công.

### 2.2. Kiểm định số ngẫu nhiên và tỉ lệ trả
- **Đang có:** nhiều trò có bài kiểm thử tỉ lệ trả (`test/`); trang quản trị tính và mô phỏng tỉ lệ (`g/tile.js`, `maychoi.js`); mức chỉnh từ 85% đến 99%, áp chung mọi người, có lịch sử (`quantri.js`).
- **Thiếu:** chứng nhận của phòng kiểm định độc lập; số phiên bản riêng từng trò (DEV đã ghi một mã chung của mọi luật vào biên lai); quy trình "đổi mã trò thì kiểm lại". **[Xong DEV]** Cảnh báo khi tỉ lệ trả đo được lệch xa công bố (`dev/caudao.js`). Bản nháp tài liệu luật và toán: `luat-va-toan.md`.
- **Yêu cầu:** CGA có chế độ công nhận phòng kiểm định, đòi chứng chỉ ISO/IEC 17025 ([mẫu đơn CGA](https://portal.cga.cw/uploads/forms/Gaming%20Test%20House%20Application%20Form%20V250525.pdf)) [G]; phạm vi gồm số ngẫu nhiên, tỉ lệ trả, tính công bằng ([4H Agency](https://4h.agency/everything-else/tpost/jrp67dk5p1-curaao-gaming-authority-opens-recognitio)) [P]. Hạn chót và cách áp cho trò tự làm: [?].
- **Giá tham khảo:** 5.000 đến 25.000 USD mỗi trò mỗi nước ([SourceCodeLab](https://sourcecodelab.co/rng-certification-for-gaming-compliance-guide-2026/), [Tech Insider](https://tech-insider.org/?p=8898)) [P]. Đây là số của bên bán dịch vụ và blog, phải xin báo giá.
- **Cách rẻ nhất:** một bộ rút số dùng chung cho mọi trò, chỉ đem kiểm 5 trò luật đơn giản. Ứng viên: Baccarat, Rồng Hổ, Roulette, Sicbo, Tài Xỉu. Bắn cá để sau cùng vì khó chứng minh nhất.
- **Lưu ý:** quyền chỉnh tỉ lệ bằng một nút không hợp với trò đã được kiểm định. Chỉ được chọn trong các mức đã kiểm, báo trước cho người chơi, và không đổi giữa ván.

### 2.3. Ví và sổ cái
- **[Xong DEV]** Ví do máy chủ giữ, sổ cái chỉ ghi thêm từng lần chip đổi, đối chiếu tự động (`vi.js`, `socai.js`, `dev/cansoi.js`). Chưa làm: loại tiền, tách tiền nạp và tiền thưởng, sổ ghi hai vế.
- **Đang có:** sổ theo ngày và theo nguồn, sổ chỉnh tay chỉ cho ghi thêm, mã chống gửi trùng, đối chiếu lệch (`quantri.js`); ví riêng do máy chủ giữ ở Casino Live (`live.js`).
- **Thiếu:** ví chơi đơn đang nằm trong một gói dữ liệu do trình duyệt gửi. Chưa có sổ ghi **từng lần** chip đổi. Chưa có loại tiền, chưa tách tiền nạp, tiền thưởng, tiền đang cược.
- **Thêm khi có tiền thật:** tiền của người chơi giữ ở tài khoản riêng, không dùng trả chi phí; mỗi ngày so ba số: sổ của mình, cổng thanh toán, ngân hàng.
- **Cách rẻ nhất:** tự làm trên SQLite hiện có, mỗi thay đổi ghi hai vế (tiền rời chỗ này, đến chỗ kia). Chuyển sang PostgreSQL, cũng miễn phí, khi cần chạy nhiều máy chủ.

### 2.4. Thanh toán
- **Cập nhật:** DEV có nạp, rút **giả lập** để tập quy trình (`naprut.js`), không nối ngân hàng nào, không có trong gói LIVE. Thanh toán thật: chưa làm.
- **Đang có:** không có đường nạp, rút nào. Đúng với quy tắc hiện tại.
- **Thiếu:** toàn bộ nạp, rút, hoàn tiền, khách đòi lại tiền qua ngân hàng, đối soát, duyệt lệnh rút.
- **Giá tham khảo:** nhóm rủi ro cao bị thu khoảng 1,5% đến 5%, có nơi tới 14%; bị giữ lại 5% đến 10% doanh thu trong vài tháng ([Merchant Savvy](https://www.merchantsavvy.co.uk/high-risk-merchant-accounts/), [Finix](https://finix.com/resources/blogs/credit-card-processing-for-high-risk-merchants)) [P]. Không tìm được giá riêng cho cờ bạc.
- **Tiền mã hóa không phải đường tắt.** CGA ra hướng dẫn tháng 6/2026: coi là rủi ro cao; cấm ngay ví bị trừng phạt và dịch vụ trộn tiền; phải tuân thủ đủ vào tháng 6/2027 ([European Gaming](https://europeangaming.eu/portal/latest-news/2026/06/30/208477/curacaos-crypto-guideline-what-the-cga-now-requires-of-licensees/), [iGaming Business](https://igamingbusiness.com/legal-compliance/cga-curacao-crypto-gambling-regulations-mid-2027-deadline/)) [P].
- **Cách rẻ nhất:** thuê **một** cổng nhận ngành này, một loại tiền, một nước. Không tự giữ số thẻ. Tiền rút trả về đúng nguồn đã nạp. Không dùng tài khoản cá nhân, không khai sai ngành.

### 2.5. Danh tính, tuổi và chặn theo nước
- **[Xong]** Hộp hỏi đủ 18 tuổi trước khi vào sảnh (tự khai, không phải kiểm tuổi). **[Xong DEV, 26/12]** Hỏi ngày sinh lúc đăng ký và chặn theo nước ở máy chủ, mặc định tắt (`vungtuoi.js`, `test/vungtuoi.test.js`). Nước lấy từ header `CF-IPCountry` của proxy nên chưa có tác dụng khi chạy thật; VPN qua được. Phần dưới là lúc viết.
- **Đang có:** nhãn 18+ ở `index.html`, không chặn ai. DEV có captcha và ô số điện thoại chưa xác minh, chỉ nhận số Việt Nam (`dangky.js`).
- **Thiếu, mức 0:** hỏi ngày sinh, chặn theo nước ở máy chủ, một người một tài khoản.
- **Thiếu, mức 1:** giấy tờ, ảnh khuôn mặt, địa chỉ, lọc danh sách trừng phạt và người có chức vụ, xét lại định kỳ.
- **Yêu cầu:** phải kiểm tuổi trước khi nhận tiền hoặc cược (`ban-chip-curacao.md` mục 1.4). Quy định xác minh từ xa có hiệu lực 21/8/2026; thuê ngoài thì trách nhiệm vẫn thuộc nhà vận hành ([European Gaming](https://europeangaming.eu/portal/latest-news/2026/08/28/213371/curacao-remote-onboarding-verification-rules/)) [P].
- **Giá tham khảo:** Sumsub khoảng 1,35 USD mỗi lượt, tối thiểu 149 USD mỗi tháng; gói có lọc chống rửa tiền 1,85 USD, tối thiểu 299 USD ([Orb](https://www.withorb.com/pricing-atlas/sumsub)) [P]. Didit ghi khoảng 0,33 USD mỗi lượt đầy đủ ([Didit](https://docs.didit.me/getting-started/pricing.md)) [G, trang của hãng]. Phải hỏi hãng có nhận ngành cờ bạc và có đạt yêu cầu CGA không.
- **Cách rẻ nhất:** kiểm nhẹ lúc đăng ký, kiểm đầy đủ trước lần nạp đầu. Dữ liệu nước theo IP dùng [GeoLite của MaxMind](https://dev.maxmind.com/geoip/geolite2-free-geolocation-data) (miễn phí, đọc kỹ giấy phép). Không tự lưu ảnh giấy tờ nếu hãng lưu được đúng luật.

### 2.6. Chống rửa tiền
- **Đang có:** chưa có. `soi.js` tìm gian lận chip, không phải rửa tiền.
- **Thiếu:** đánh giá rủi ro bằng văn bản, người phụ trách, hồ sơ rủi ro từng khách, luật cảnh báo, quy trình báo cáo, đào tạo, lưu hồ sơ.
- **Yêu cầu:** phải tìm hiểu khách khi giao dịch đạt **4.000 NAf** (khoảng 2.000 euro), tính cả nhiều giao dịch liên quan ([GVZH](https://gvzh.mt/insights/aligning-standards-a-comparative-analysis-of-curacaos-new-aml-cft-regulations-and-fiaus-implementing-procedures-for-remote-gambling/)) [P]; giao dịch bất thường báo cho FIU Curaçao ([Sanctions.io](https://sanctions.io/blog/curacaos-lok-regime-igaming)) [P]. Cách cộng dồn và ngưỡng báo cáo: các nguồn không khớp [?].
- **Cách rẻ nhất:** tự viết khoảng 10 luật cảnh báo (nạp rồi rút mà gần như không chơi, nhiều tài khoản chung thẻ, hai người cố ý thua cho nhau). Thuê người phụ trách bán thời gian: [GĐ] 1.000 đến 3.000 USD mỗi tháng. Người thật quyết từng ca.

### 2.7. Chơi có trách nhiệm
- **[Xong DEV]** Trang `/toi`: giới hạn cược mỗi ván, cược mỗi ngày, thua mỗi ngày, cược và thua theo tuần, tháng, thời gian chơi (nới phải chờ 7 ngày), tự khóa từ 24 giờ tới vĩnh viễn, máy chủ chặn (`dev/gioihan.js`, `test/gioihan.test.js`). Cứ 60 phút chơi thì nhắc một lần (`dev/nhac-gio.js`).
- **Đang có:** chưa có công cụ nào cho người chơi. Có "Tự quay (10, 30, 50 lượt, có mức lỗ tự dừng)" ở trò quay (`g/slot.js`, `g/quay.js`).
- **Thiếu:** giới hạn nạp, giới hạn thua, giới hạn thời gian, nhắc giờ, tạm nghỉ, tự loại trừ, xem tổng đã nạp và thua, tự dừng khi quay tự động tới mức thua đã đặt.
- **Yêu cầu theo báo về chính sách CGA** ([văn bản](https://gobiernu.cw/wp-content/uploads/2025/05/CGA-responsible-gaming-policy.pdf), chưa mở được; [AGB](https://agbrief.com/news/world/24/02/2025/curacaos-responsible-gambling-overhaul-what-operators-must-know/)) [P]: giới hạn ngày, tuần, tháng; muốn **tăng** phải chờ 7 ngày; tạm nghỉ từ 24 giờ đến 3 tháng; tự loại trừ 1, 3, 5 năm hoặc trọn đời, có hiệu lực ngay. Một trang điều kiện giấy phép lại ghi tối thiểu 6 tháng, nên phải đọc bản gốc.
- **Cách rẻ nhất:** tự làm và làm sớm, ngay trên chip vui. Máy chủ phải chặn, không chỉ ẩn nút. Mức trong `ke-hoach-van-hanh.md` mục 3.6 (chờ 24 giờ) dành cho bán chip; đường B lấy mức chặt hơn.
- **Đây là phần không được cắt**, và cũng là phần tốn ít nhất trong các mục bắt buộc.

### 2.8. Chống gian lận và lạm dụng khuyến mãi
- **[Xong DEV]** Phát hiện nhiều tài khoản và hai người thông đồng, chỉ cảnh báo, Chủ khóa thưởng bằng tay (`datk.js`, `test/datk.test.js`).
- **Đang có:** công cụ thử ăn gian (`dev/angian.js`), sổ nghi vấn (`soi.js`), chặn nhận quà hai lần, giới hạn đăng ký và dò mã theo IP (`server.js`).
- **Thiếu:** phát hiện nhiều tài khoản của một người (thiết bị, thẻ, mạng), phát hiện hai người thông đồng, bot chơi hộ, trang xử lý từng ca có người duyệt. Bộ soi không thấy ván "thắng đúng luật" bịa ra; chỉ hết khi xong mục 2.1.
- **[Xong DEV]** Điều kiện cược cho chip thưởng (mặc định 5 lần) và trần rút tuần, tháng; chỉnh ở trang Nạp, rút quản trị (`dkcuoc.js`, `test/dkcuoc.test.js`). Điều kiện không tự hết khi thua sạch chip thưởng (chủ dự án chốt 26/12). Hai tài khoản đặt đối nhau ở bàn Live: có máy soi cho người đang có khuyến mãi nạp, vẫn còn cách lọt (`chong-bao-khuyen-mai.md`).
- **Mốc nên theo:** Anh giới hạn điều kiện cược tối đa 10 lần tiền thưởng ([UKGC](https://www.gamblingcommission.gov.uk/news/article/gambling-promotions-to-be-safer-and-simpler)) [G]. Không áp cho Curaçao, nhưng là mức công bằng để học theo.
- **Cách rẻ nhất:** tự làm theo luật đơn giản. Dịch vụ chống gian lận trả phí để mức 2.

### 2.9. Bảo mật, hạ tầng
- **[Xong]** Đổi mật khẩu; HSTS khi `HTTPS=1`; sao lưu tự động và lệnh thử khôi phục (mã có, **đang tắt**; chép thêm sang thư mục thứ hai bằng `SAO_LUU_THU_HAI`, cũng tắt); cảnh báo qua webhook (đang tắt). **[Xong DEV]** Lấy lại mật khẩu. Còn lại chưa làm.
- **Đang có, làm tốt:** mật khẩu mã hóa mạnh, chính sách nội dung chặt, chặn gọi từ web lạ, nén, chạy lại thì hoàn cược dở ở bàn Live, lệnh `--sao-luu`. Đo 300 người trên máy nội bộ: 99% yêu cầu dưới 6 phần nghìn giây (`viec-can-lam.md`).
- **Thiếu:** HTTPS và tên miền, chống DDoS, sao lưu **tự động** ra nơi khác, thử khôi phục, giám sát và báo động, máy dự phòng, đổi và lấy lại mật khẩu, đo tải qua mạng thật, người ngoài thử xâm nhập. 300 người đăng ký cùng lúc phải chờ 6 đến 12 giây.
- **Yêu cầu:** CGA công bố bộ yêu cầu an toàn thông tin tháng 4/2026, 62 trang, đối chiếu ISO 27001 ([CGA](https://portal.gamingcontrolcuracao.org/uploads/publications/KebX01agx7lkpGvnX7Y8KtcEAf663AUoJt6mzXAI.pdf)) [G]; mức nền là CIS Controls nhóm IG1 [P]. Lấy ý kiến tới 18/6/2026; đã có bản chính thức chưa: [?].
- **Cách rẻ nhất:** một máy chủ thuê, [Cloudflare](https://developers.cloudflare.com/plans/) đứng trước (gói miễn phí có chống DDoS; Pro 20 đến 25 USD mỗi tháng) [G]. Điều khoản Cloudflare với cờ bạc: [?]. Sao lưu mã hóa sang một hãng khác. Tự chấm theo danh sách IG1 trước khi thuê ai.

### 2.10. Phân quyền quản trị và nhật ký
- **[Xong]** Bốn vai, xác thực hai bước, hạn mức cộng chip mỗi ngày, nhật ký nối chuỗi phát hiện sửa (`phongthu.js`, `test/phongthu.test.js`). **[Xong DEV]** Người thứ hai duyệt lệnh lớn (`test/quyen-duyet.test.js`). **[Xong]** Nhật ký ghi ai mở hồ sơ người chơi. Chưa thấy: bản nhật ký để ngoài máy chủ.
- **Đang có:** nhật ký quản trị chỉ ghi thêm, bắt ghi lý do khi chỉnh số dư, khóa chống bấm trùng.
- **Thiếu:** phân vai (hiện quản trị nào cũng làm được mọi thứ, cộng tới 1 tỷ chip mỗi lệnh); xác thực hai bước; hai người duyệt lệnh lớn; nhật ký ai **xem** hồ sơ khách; bản nhật ký để ngoài máy chủ, vì người giữ máy chủ vẫn sửa được tệp dữ liệu.
- **Cách rẻ nhất:** tự làm. Bốn vai là đủ: chủ, vận hành, hỗ trợ, kiểm toán chỉ xem. Mã hai bước dùng chuẩn mở, ứng dụng miễn phí.

### 2.11. CRM và giữ chân
- **Đang có, khá đủ:** điểm danh, nhiệm vụ, sự kiện, mã quà, đổi thưởng, bảng xếp hạng, quảng cáo, báo cáo theo ngày, giờ, trò, người.
- **[Xong DEV]** Tỉ lệ quay lại sau 1, 7, 30 ngày: trang Báo cáo, thẻ So kỳ và dự báo (`baocao-kytinh.js`).
- **Thiếu:** nhóm người chơi, thử hai cách trên hai nhóm, đo khuyến mãi lời hay lỗ, gửi thư có quyền từ chối, **tự loại người đã tự khóa khỏi mọi chiến dịch**.
- **Cách rẻ nhất:** tự làm trên dữ liệu sẵn có. Chưa mua phần mềm CRM.

### 2.12. Hỗ trợ khách
- **[Xong DEV]** Trang trợ giúp, phiếu hỗ trợ, mẫu trả lời, báo cáo (`hotro.js`, `test/vanhanh.test.js`). Chưa có bên phân xử độc lập.
- **Đang có:** chưa có. Quy trình, thời hạn, mẫu trả lời đã viết ở `ke-hoach-van-hanh.md` mục 5.
- **Thêm cho đường B:** đường khiếu nại lên bên phân xử độc lập; khiếu nại về tự loại trừ nên xử trong 5 ngày làm việc ([Curaçao Chronicle](https://www.curacaochronicle.com/post/local/curacao-gaming-authority-tightens-oversight-with-new-complaint-rules-for-online-casinos)) [P]; tra được từng ván theo mã.
- **Cách rẻ nhất:** hộp thư riêng trước, sau đó [Chatwoot](https://github.com/chatwoot/chatwoot) tự cài, bản cộng đồng miễn phí.

### 2.13. Báo cáo cho cơ quan cấp phép
- **Đang có:** báo cáo nội bộ và xuất CSV (`quantri.js`, `admin-bc.js`). Số liệu lấy từ ví trình duyệt nên **chưa dùng làm bằng chứng được**.
- **Thiếu:** doanh thu theo tiền thật, số dư nợ người chơi, danh sách trò và chứng nhận, sự cố, khiếu nại, tự loại trừ, giao dịch bất thường, dữ liệu gốc không sửa được. Mẫu và nhịp nộp của CGA: [?].
- **Cách rẻ nhất:** ghi đủ dữ liệu gốc từ đầu, làm mẫu báo cáo sau khi luật sư đưa mẫu thật.

### 2.14. Pháp lý và điều khoản
- **[Xong]** Trang Điều khoản và Riêng tư (`dieukhoan.html`, `riengtu.html`, dịch máy 17 thứ tiếng); DEV sửa được trong quản trị (`vanban-qt.js`). Chưa luật sư duyệt; ở LIVE còn trống tên đơn vị, địa chỉ, liên hệ.
- **Đang có:** bản nghiên cứu. Chưa có điều khoản, chính sách riêng tư, luật thưởng, trang chơi có trách nhiệm.
- **Phí Curaçao:** nộp hồ sơ khoảng 4.592 euro, thêm 150 euro mỗi chủ sở hữu; hằng năm khoảng 47.450 euro. Có nguồn nói đã bỏ một phần phí hằng năm, nên phải xem biểu phí bản 2.0 tháng 10/2025 ([CGA](https://portal.gamingcontrolcuracao.org/uploads/publications/MMeV2KOBW5JjIq4rQG9uHzioIV3xbdTL3HVUuJku.pdf), [AGB](https://agbrief.com/news/world/03/11/2025/curacao-gaming-authority-updates-fee-policy-under-new-lok-framework/)) [P].
- **Công ty:** lập ở Curaçao, có giám đốc cư trú; ít nhất một nhân sự chủ chốt đăng ký tại đảo trong bốn năm đầu, ba người từ năm thứ năm ([Legal500](https://www.legal500.com/guides/chapter/curacao-gambling-law/?export-pdf)) [P].
- **Điểm mới, rất quan trọng [G, chưa đọc cả văn bản]:** một lượt tìm trích [điều kiện giấy phép](https://portal.gamingcontrolcuracao.org/page/license-conditions) ghi rằng nhà vận hành **không được nhận người cư trú Curaçao**, không được cho người chơi vay, và **không được chào phương án đầu tư cho người chơi**. Lượt tìm thứ hai không trích lại được các câu này. Nếu đúng, giấy phép Curaçao không dùng được cho khách ở Curaçao, và mục "Đầu tư" bị cấm thẳng.
- Giấy phép Curaçao **không** cho quyền phục vụ mọi nước. Vẫn phải theo luật nơi người chơi sống.

### 2.15. Việt Nam
- Tổ chức đánh bạc trái phép là tội theo Điều 322 Bộ luật Hình sự. Khung cơ bản được dẫn là phạt 50 đến 300 triệu đồng hoặc tù 1 đến 5 năm ([Luật Minh Khuê](https://luatminhkhue.vn/toi-to-chuc-danh-bac-theo-bo-luat-hinh-su.aspx), [Luật Dương Gia](https://luatduonggia.vn/hinh-su/toi-to-chuc-danh-bac-hoac-ga-bac/)) [P]. Dùng mạng internet là tình tiết tăng nặng ([Công văn 196/TANDTC-PC](https://thuvienphapluat.vn/cong-van/Trach-nhiem-hinh-su/Cong-van-196-TANDTC-PC-2018-ap-dung-diem-c-khoan-2-Dieu-321-Dieu-322-cua-Bo-luat-Hinh-su-392992.aspx)) [P]. Luật đã sửa nhiều lần, phải xem bản đang có hiệu lực.
- Người chơi cũng có thể bị xử lý theo Điều 321.
- Việt Nam đang thí điểm cho người Việt đủ điều kiện vào ba casino **tại chỗ**: Phú Quốc, Hồ Tràm, Vân Đồn ([Nghị quyết 08/2025/NQ-CP](https://luatvietnam.vn/thuong-mai/nghi-quyet-08-2025-nq-cp-cho-phep-nguoi-viet-nam-choi-casino-tai-du-an-kinh-doanh-419774-d1.html)) [P]. Tôi không thấy nguồn nào nói điều này mở đường cho casino trên mạng.
- **Giấy phép Curaçao không làm việc phục vụ người ở Việt Nam thành hợp pháp.** Bản tiền thật phải chặn Việt Nam ở máy chủ: đăng ký, nạp, chơi.
- Người vận hành sống ở Việt Nam thì chặn khách Việt có thể vẫn chưa đủ. Đây là câu hỏi luật sư số một.
- Bản miễn phí cũng có vấn đề riêng theo Nghị định 147/2024, xem `ke-hoach-van-hanh.md` mục 4.2.

---

## 3. Phương án tiết kiệm nhất

### 3.1. Hạ tầng tối thiểu
| Thứ | Chọn | Mỗi tháng |
|---|---|---|
| Máy chủ chính | Một máy ảo 4 nhân, 8 GB | 20 đến 60 USD [GĐ] |
| Máy dự phòng, cũng để thử khôi phục | Máy nhỏ, khác nơi | 6 đến 20 USD [GĐ] |
| Chống DDoS, phát ảnh, HTTPS | Cloudflare miễn phí hoặc Pro | 0 đến 25 USD [G] |
| Sao lưu mã hóa ở hãng khác | Kho lưu trữ | 1 đến 5 USD [GĐ] |
| Báo động khi hỏng | [Better Stack](https://betterstack.com/uptime/pricing) gói 0 USD ghi cho dự án cá nhân; khi kinh doanh thì trả phí hoặc tự cài Uptime Kuma | 0 đến 30 USD |
| Thư, hỗ trợ | Hộp thư riêng, Chatwoot tự cài | 5 đến 20 USD [GĐ] |
| **Cộng** | | **khoảng 32 đến 160 USD** |

- Giá máy chủ đang biến động. Hetzner tăng giá từ 15/6/2026, có loại hơn 2,5 lần ([Hetzner](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/)) [G]. Xem giá thật trước khi thuê.
- Nơi đặt dữ liệu phải hỏi luật sư: có nguồn nói dữ liệu quan trọng phải đặt ở Curaçao (`ban-chip-curacao.md` mục 1.3).
- Chưa cần Kubernetes, nhiều vùng, phần mềm CRM, hay ứng dụng riêng. Số người chơi chưa đòi hỏi.

### 3.2. Năm đầu của đường B, ước tính thô
| Khoản | Thấp | Cao | Nguồn |
|---|---|---|---|
| Phí giấy phép và hồ sơ (khoảng 52.000 euro, tạm tính ngang USD) | 52.000 | 52.000 | [P] |
| Kiểm định 5 trò | 25.000 | 125.000 | [P] |
| Lập công ty, giám đốc và nhân sự tại đảo | 25.000 | 90.000 | [GĐ] |
| Phụ trách chống rửa tiền, kế toán | 15.000 | 50.000 | [GĐ] |
| Luật sư | 8.000 | 35.000 | [GĐ] |
| Thử xâm nhập | 3.000 | 15.000 | [GĐ] |
| Hạ tầng, KYC, công cụ | 2.000 | 13.000 | [GĐ] |
| **Cộng, USD** | **130.000** | **380.000** | |

Chưa gồm: quảng cáo, lương vận hành, phí thanh toán, thuế, tiền bị cổng thanh toán giữ lại, và **quỹ trả thưởng** đủ chịu một ngày người chơi thắng lớn.

**Hòa vốn, ví dụ:** nếu giữ lại 3% tiền cược và còn 60% sau thưởng, phí, thuế [GĐ], thì muốn bù 130.000 USD cần khoảng 7,2 triệu USD tiền cược mỗi năm.

### 3.3. Tự làm hay thuê cả nền tảng
| | Tự làm tiếp OmegaVI | Thuê nền tảng trọn gói |
|---|---|---|
| Trả trước | Như bảng trên | 5.000 đến hơn 150.000 USD [P] |
| Hằng tháng | Công người | 2.000 đến 15.000 USD, cộng 15% đến 50% doanh thu trò chơi [P] |
| Được | Trò và hình riêng, không chia doanh thu | Có sẵn thanh toán, KYC, trò đã kiểm định; có khi dùng giấy phép của họ |
| Mất | Phải tự lo hết tuân thủ | Khó khác biệt, phụ thuộc; OmegaVI gần như không dùng tới |

Nguồn giá: [Symphony](https://symphony-solutions.com/insights/no-revshare-and-white-label-casino-costs), [Blask](https://blask.com/knowledge/white-label/) [P], dao động rất rộng. "Dùng chung giấy phép" có còn hợp lệ theo luật mới không: [?].

**Đề xuất:** tự làm lõi và 5 trò riêng; thuê KYC và thanh toán; chỉ lấy thêm trò đã kiểm định của hãng khác khi có người chơi đòi.

### 3.4. Thứ tự làm
1. **[Xong DEV, còn LIVE] Khóa chip.** Gộp `may-chu-giu-chip`, sổ cái từng dòng, khóa `PUT /api/save`. Chưa xong thì chưa thêm tính năng mới.
2. **Hỏi luật sư** Việt Nam và Curaçao, song song với bước 1. Câu trả lời quyết định có bước 6 hay không.
3. **An toàn nền** (đã có phân vai, hai bước, đổi mật khẩu; sao lưu tự động có mã nhưng đang tắt; chưa có HTTPS, tên miền)**:** phân vai, hai bước, HTTPS, sao lưu tự động và khôi phục thử, báo động, đổi mật khẩu.
4. **Bảo vệ người chơi** (DEV đã có giới hạn, tự khóa, hỏi ngày sinh, chặn theo nước)**:** hỏi tuổi, chặn theo nước, giới hạn, tự loại trừ, điều khoản.
5. **Mở đường A** nhỏ, miễn phí, theo `ke-hoach-van-hanh.md`. Đo xem có người quay lại không.
6. **Chỉ khi có đủ hai điều kiện ở mục 1:** lập công ty, nộp hồ sơ, kiểm định 5 trò, KYC, chống rửa tiền, thanh toán, thử xâm nhập, rồi mở một nước.

### 3.5. Hoãn được
- 34 trò còn lại ở bản tiền thật, nhất là bắn cá và bài đánh với máy.
- Hũ chung, ứng dụng điện thoại, tiền mã hóa, cá cược thể thao, casino live của hãng ngoài.
- Dịch thêm nhiều thứ tiếng: chỉ làm tiếng của nước được duyệt.
- Phần mềm CRM và chống gian lận trả phí.

### 3.6. Không được cắt
- Máy chủ rút kết quả, sổ cái, đối soát.
- Kiểm tuổi, danh tính, chặn nước cấm.
- Giới hạn, tự loại trừ.
- Tách tiền người chơi, quỹ trả thưởng.
- Sao lưu đã thử khôi phục, phân quyền, nhật ký.
- Kiểm định, luật sư, người phụ trách chống rửa tiền.

---

## 4. Tính năng mới nên cân nhắc

Quy tắc chung: tính năng thưởng phải có trần chi, do máy chủ tính, không nhắm người đang thua đậm hay đã tự khóa. Với tiền thật, luật sư phải xem từng cái.

### 4.1. Nên làm trước
| Ý tưởng | Lợi ích | Chi phí | Rủi ro và cách giữ |
|---|---|---|---|
| **1. [Xong DEV] Tự kiểm kết quả ("provably fair").** Trước ván, máy chủ công bố dấu niêm phong của số bí mật. Người chơi góp thêm số của mình. Sau đó mở số bí mật, ai cũng tính lại được kết quả | Khác biệt rõ nhất; không cần tin lời nhà cái | Vừa, tự làm, không phí bản quyền ([cách hoạt động](https://chain.link/article/provably-fair-randomness)) | Chỉ chứng minh kết quả không bị đổi sau khi niêm phong. **Không thay** kiểm định, không chứng minh tỉ lệ trả tốt. Phải giấu số bí mật với cả quản trị |
| **2. [Xong DEV] Biên lai từng ván** (kèm khiếu nại gắn mã ván)**.** Mã ván, giờ, cược, kết quả, phiên bản trò, nút kiểm lại, nút khiếu nại | Giảm tranh cãi, hỗ trợ nhanh, dùng luôn cho báo cáo | Nhỏ sau khi có sổ cái | Không để lộ ván của người khác |
| **3. Bảng minh bạch công khai.** [Xong DEV 24/12, `minhbach.js`] Tỉ lệ trả công bố cạnh tỉ lệ đo được, số ván, lịch sử đổi tỉ lệ | Tạo lòng tin, tự phát hiện lỗi trò | Nhỏ, số liệu gần như có sẵn | Ít ván thì số nhảy mạnh, phải ghi sai số. Không gợi ý "trò đang tới lúc trả" |
| **4. [Xong DEV] Bảng điều khiển của tôi** (trang `/toi`)**.** Đã chơi bao lâu, thắng thua ròng, đặt giới hạn, tạm nghỉ, tự loại trừ, tất cả ở một chỗ | Bắt buộc theo luật, lại thành điểm bán: "nhà cái cho bạn thấy số thật" | Vừa | Doanh thu ngắn hạn giảm. Chấp nhận |
| **5. Giải đấu cùng bài.** Mọi người nhận đúng một bộ bài, so ai đánh hay hơn. Hợp với Tiến Lên, Phỏm | Bớt may rủi, rất hợp người chơi bài Việt, ít nơi có | Vừa | Người chơi trước mách bài: chơi cùng khung giờ, mở bài sau khi hết giải. Có phí vào và giải tiền thì có thể vẫn là cờ bạc |

### 4.2. Làm sau khi có người chơi đều
| Ý tưởng | Lợi ích | Chi phí | Rủi ro và cách giữ |
|---|---|---|---|
| **6. Mùa giải và nhiệm vụ.** Mỗi mùa một chủ đề, thưởng khung ảnh, danh hiệu | Lý do quay lại; nền nhiệm vụ đã có | Vừa | Đừng bắt cược nhiều mới xong. Thưởng theo thử trò, học luật, ngày chơi |
| **7. Phòng riêng với bạn.** Mã phòng, chat, chủ phòng chọn luật | Kéo bạn bè tự nhiên, đỡ tiền quảng cáo | Vừa đến lớn | Thông đồng, chuyển tiền cho nhau. Bản đầu chỉ chip vui, không cho mang chip ra |
| **8. Xem lại ván hay.** Phát lại từ mã ván, chia sẻ được | Quảng bá miễn phí | Nhỏ | Kèm tỉ lệ thắng thật, không chỉ khoe thắng |
| **9. Lò luyện bài.** Máy 5 cấp ghi rõ "Máy", chỉ ra nước đánh hay hơn sau ván | Dùng lại công sức làm máy thông minh | Vừa | Không dùng để dụ sang bàn tiền thật |
| **10. Bảng xếp hạng công bằng.** Xếp theo hệ số thắng hoặc điểm kỹ năng, có hạng cho cược nhỏ | Người ít tiền vẫn có cửa | Nhỏ | Không xếp theo tổng cược hay tổng nạp. Cho ẩn tên |
| **11. Hoàn chip.** Hoàn một phần nhỏ, cố định, công khai | Dễ hiểu | Nhỏ | Dễ thành mồi gỡ gạc. Trả theo tuần, có trần, không bật lên ngay sau khi thua |
| **12. Hũ chung.** Trích một phần nhỏ mỗi cược vào hũ, máy chủ rút | Sôi động | Vừa, thêm một lần kiểm định | Phải có tiền thật giữ sẵn cho hũ; tính phần trích vào tỉ lệ trả; cấm nổ hũ giả |

### 4.3. Ý tưởng cho đội vận hành
| Ý tưởng | Lợi ích | Chi phí | Rủi ro và cách giữ |
|---|---|---|---|
| **13. Phòng thử gian lận.** Lấy công cụ ép bài trên DEV tạo ván gian mẫu, đo bộ soi bắt được bao nhiêu phần trăm | Biến công cụ rủi ro thành công cụ bảo vệ | Vừa | Chỉ trên DEV, dữ liệu giả, không đóng gói vào LIVE |
| **14. [Xong DEV] Cầu dao tự động** (sổ không khớp: tự ngừng nhận cược, `dev/cansoi.js`; tỉ lệ trả lệch: cảnh báo, và tự ngừng riêng trò đó nếu Chủ bật, mặc định tắt, `dev/caudao.js`, số liệu ở dưới bảng)**.** Trò trả lệch xa mức công bố hoặc sổ không khớp thì tự ngừng nhận cược mới và báo người trực | Chặn mất tiền lúc không ai canh | Nhỏ | Có thể dừng nhầm. Ván đang chơi vẫn trả đủ. Không được dùng để dừng khi khách đang thắng hợp lệ |
| **15. Trợ lý AI cho hỗ trợ.** Soạn nháp trả lời, tra sổ ván, tóm tắt ca nghi vấn | Một người làm được việc nhiều người | Vừa, trả theo lượt dùng | Người thật quyết khóa tài khoản, tiền, tự loại trừ. Che dữ liệu cá nhân |
| **16. Thưởng cho người tìm lỗi.** Mở DEV sạch cho người tin cậy, thưởng khi tìm ra lỗ | Rẻ hơn thuê thử xâm nhập nhiều lần | Nhỏ | Có luật rõ, không đụng dữ liệu thật |

**Cảnh báo tỉ lệ trả lệch (ý 14, `dev/caudao.js`, chỉ DEV, 24/12).**
- **Đo:** dùng số của trang minh bạch (`minhbach.js`): ván thật của người thật trong 28 ngày, tính từ lần đổi tỉ lệ gần nhất. Đo 2 phút sau khi mở máy rồi 3 giờ một lần.
- **Ván ở mức riêng** (tỉ lệ riêng tài khoản, khuyến mãi giảm tỉ lệ): không vào số công khai. Mỗi (trò, mức) là một nhóm, xét cảnh báo và tự ngừng bằng đúng các ngưỡng dưới đây nhưng so với mức của chính nhóm đó. Mỗi nhóm phải tự đủ số ván, nên nhiều mức ít ván thì bắt chậm hơn.
- **Báo khi:** có từ 2.000 ván quy đổi theo mức cược, lệch quá 5 lần sai số chuẩn và quá 1 điểm phần trăm. Hiện ở mục Cảnh báo của trang quản trị, gồm tên trò, số đo, số ván. Một đợt báo một lần; lệch còn dưới 3 lần sai số chuẩn (hoặc dưới 0,5 điểm) thì hết đợt.
- **Báo cả hai chiều:** 26 trò. **Chỉ báo khi trả cao hơn mức cao nhất:** Poker Đổi Bài, Cao Thấp, Leo Tháp, Thuyền Vượt Sóng, Diều Gặp Gió, Đảo Kho Báu, Sâm Lốc (người chơi tự quyết) và sáu trò bắn cá (phí đổi pháo làm tỉ lệ đo thấp xuống). **Không xét:** Liêng, Mậu Binh, Xì Dách, Tiến Lên, Đếm Lá, Phỏm, vì không có mức công bố.
- **Báo nhầm (mô phỏng):** 0 lần trong khoảng 5.600 năm-trò. Thử 13 kiểu chơi hay gặp giải lớn, 720 và 7.200 ván mỗi ngày, mức cược từ 10 đến 5.000. Suy ra cả sảnh báo nhầm dưới khoảng 0,02 lần mỗi năm (mức tin 95%). Chỉ dùng sai số của mẫu như bản nháp đầu thì riêng Mỏ Vàng báo nhầm hơn một lần mỗi năm, vì giải lớn chưa ra làm mẫu trông êm hơn thật.
- **Bắt một trò trả lệch 3 điểm:** mô phỏng cược đều tay, đo từ lúc bắt đầu lệch.

| Trò | Số ván, trường hợp giữa | 9 trong 10 lần bắt được trước |
|---|---|---|
| Tài Xỉu | 25.000 đến 30.000 | 51.000 |
| Thả Bi | 98.000 đến 115.000 | 190.000 |
| Poker Năm Lá | 210.000 đến 300.000 | 500.000 |
| Thị Trấn Bụi Đỏ | 520.000 | 1.010.000 |
| Sicbo, Keno | 670.000 đến 770.000 | 1.340.000 |
| Mỏ Vàng | 4 đến 6 triệu | 9 triệu |

- **Giới hạn:** cược to nhỏ lẫn lộn thì cần thêm khoảng 4 đến 7 lần số ván. Trước đó đã có 100.000 ván bình thường thì Tài Xỉu cần khoảng 69.000 ván thay vì 25.000. Số ván phải nằm trong 28 ngày, nên trò dao động mạnh mà ít người chơi thì không bắt được mức lệch 3 điểm, chỉ bắt được lỗi lớn (trò không bao giờ trả: Tài Xỉu 2.000 ván, Mỏ Vàng khoảng 6.000 ván). Trò có nhiều cửa so với mức thấp nhất và cao nhất, nên một cửa lệch nhẹ có thể lọt. Sửa xong lỗi mà không đổi tỉ lệ thì ván cũ còn trong 28 ngày, đợt báo hết chậm.

**Tự ngừng trò trả lệch (ý 14, `dev/caudao.js`, chỉ DEV, 25/12).**
- **Mặc định tắt.** Chủ bật ở mục "Tự ngừng trò" của trang quản trị. Chỉ Chủ bật, tắt, mở lại trò, đều phải ghi lý do và vào Nhật ký. Tắt công tắc không mở các trò đang ngừng.
- **Ngừng khi** đủ cả ba: từ 5.000 ván quy đổi theo mức cược; lệch quá 6 lần sai số chuẩn; lệch quá 2 điểm phần trăm. Sai số lấy số lớn hơn giữa sai số của mẫu và độ dao động biết trước của trò chia căn số ván, nên giải lớn chưa ra không làm mẫu trông êm giả. Trò người chơi tự quyết và bắn cá chỉ ngừng khi trả cao; sáu trò không có mức công bố thì không xét, như phần cảnh báo.
- **Ngừng oan, tính theo phân phối chuẩn:** một lần xét vượt 6 sai số là khoảng 1 trên 1 tỉ. 26 trò hai chiều và 13 trò một chiều là 65 phép xét, 8 lần đo mỗi ngày, vậy cả sảnh dưới 0,0002 lần mỗi năm (cận trên, coi các lần đo là độc lập).
- **Ngừng oan, mô phỏng:** 0 lần trong 3.300 năm-trò (8 trò rút bằng luật thật và 3 kiểu chơi tự quyết; 720 và 7.200 ván mỗi ngày; cửa sổ 28 ngày). Lệch lớn nhất gặp phải là 4,4 sai số. Riêng mô phỏng chỉ đủ nói dưới khoảng 0,04 lần mỗi năm cho cả sảnh (mức tin 95%).
- **Số ván để ngừng (trường hợp giữa, cược đều tay):** lệch 3 điểm: Tài Xỉu khoảng 40.000, Thả Bi 280.000, Poker Năm Lá 700.000. Lệch 10 điểm: 5.000, 27.000, 70.000. Lệch 30 điểm: 5.000 đến 9.000.
- **Khi ngừng:** trò hiện là tạm đóng, không mở ván mới. Ván đang dở chơi nốt và trả đủ, kể cả cược thêm trong ván; mẻ cá chỉ còn kéo lưới. Casino Live vẫn nhận cược tới hết giờ đặt của ván đang mở rồi mới nghỉ. Người có quyền đóng mở trò không mở được. Giữ qua lần mở máy.
- **Mở lại:** chỉ xét các ván từ lúc mở lại, nên ván cũ trong 28 ngày không làm trò ngừng lại ngay. Còn lệch thì đủ 5.000 ván mới lại ngừng.
- **Giới hạn:** đo 3 giờ một lần nên có thể chậm tới 3 giờ. Tài khoản máy vẫn tự chơi ở trò đang ngừng.

**Năm việc đáng làm nhất:** 1, 2, 4, 5 và 14. Ba việc đầu dùng chung nền máy chủ và sổ cái đang làm.

---

## 5. Tính năng DEV: cái nào phải bỏ khi thu tiền thật

Giữ trên DEV để nghiên cứu, đúng như bạn đã chốt ngày 24/12. Bảng đủ từng tính năng ở `ke-hoach-van-hanh.md` mục 2.2; dưới đây chỉ nói về **trang có giấy phép, tiền thật**. Cột "vì sao" là nhận định của người viết; tội danh cụ thể do luật sư từng nước xác định.

| Tính năng | DEV | Tiền thật | Vì sao |
|---|---|---|---|
| **Ép bài, chọn lá sắp ra, sắp kết quả ván kế** | Giữ | **Bỏ hẳn** | Là gian lận với người chơi. Mất giấy phép, phải trả lại tiền, có thể bị xử lý về lừa đảo |
| **Quản trị ngồi ghế máy, xem bài khách** | Giữ | **Bỏ hẳn** | Khách tưởng đấu với máy, thật ra đấu với người thấy bài mình. Cùng hậu quả như trên |
| **Đầu tư trả lãi** | Giữ, chip giả | **Bỏ hẳn** | Không có hoạt động nào sinh lãi, tiền trả người trước lấy từ người sau: mô hình Ponzi. Ghi rõ luật chơi không chữa được. Đoạn trích điều kiện giấy phép Curaçao cũng cấm chào đầu tư (mục 2.14) |
| **Can thiệp đồ thị đầu tư** | Giữ | **Bỏ hẳn** | Là làm giá giả để dụ người góp tiền. Hiện đồ thị không đổi mức trả (`dautu.js`), nhưng vẫn đánh lừa người xem |
| **Hoa hồng nhiều tầng, thưởng quản lý** | Giữ | **Bỏ hẳn** | Ăn theo tiền thua của cả nhánh, dễ bị coi là đa cấp trái phép. Việt Nam có Điều 217a, phạt tù tới 5 năm ([Tạp chí Tòa án](https://tapchitoaan.vn/toi-vi-pham-quy-dinh-ve-kinh-doanh-da-cap), [Bộ Công Thương](https://moit.gov.vn/tin-tuc/thi-truong-nuoc-ngoai/ban-hang-da-cap-khong-giay-phep-se-bi-phat-toi-da-5-nam-tu.html)) [P] |
| **Suýt trúng, thắng giả, nổ hũ giả** | Giữ | **Bỏ hẳn** | Đánh lừa để người chơi chi thêm |
| **Máy giấu nhãn, máy chat** | Giữ | **Bỏ** phần giấu | Bàn tiền thật không nên có máy của nhà cái; nếu có phải ghi rõ và được cơ quan cấp phép đồng ý |
| **Chỉnh tỉ lệ, cá, hũ** | Giữ | **Sửa** | Chỉ chọn mức đã kiểm định, áp chung, báo trước |
| **Cộng, trừ chip tay** | Giữ | **Sửa** | Chỉ để sửa lỗi, hai người duyệt, tách khỏi tiền nạp |

**Ẩn nút là chưa đủ.** Phòng kiểm định đọc được mã. Mã ép bài nằm trên máy chủ thật, dù chưa dùng, cũng là bằng chứng bất lợi. Bản LIVE phải đóng gói riêng, chỉ gồm đúng danh sách cho phép. Bộ rút số của LIVE không được có cửa nhận kết quả từ bên ngoài: hiện `choi.js` có sẵn cửa `sap` cho DEV, khi đem sang LIVE phải tách ra.

**Hướng "đầu tư minh bạch hơn":** nếu là huy động vốn thật cho công ty thì làm riêng, qua luật sư, theo luật chứng khoán và vay vốn, có hợp đồng và báo cáo tài chính. Không đặt trong trò chơi, không hứa lãi cố định, không chào người chơi.

---

## 6. Câu cần quyết và cần hỏi

### 6.1. Chủ dự án quyết, gấp trước
| # | Câu hỏi | Đề xuất | Nếu chưa quyết |
|---|---|---|---|
| 1 | Đi đường A trước hay thẳng B? | A trước | Dễ chi tiền giấy phép mà chưa biết có người chơi |
| 2 | Dừng tính năng mới tới khi khóa xong chip? | Có | Mọi số liệu chip không tin được |
| 3 | Chi bao nhiêu hỏi luật sư Việt Nam và Curaçao? | Xin ba báo giá, hỏi trước mọi khoản lớn | Rủi ro ở mục 2.14, 2.15 vẫn treo |
| 4 | Bản tiền thật chặn Việt Nam? | Bắt buộc | Không nên nhận tiền |
| 5 | Nhắm nước nào, nếu giấy phép không cho nhận người Curaçao? | Để luật sư đưa danh sách nước được phép, chọn **một** | Không chọn được ngôn ngữ, cổng thanh toán |
| 6 | Đồng ý chỉ đem 5 trò đi kiểm định? | Có | Chi phí tăng tới 8 lần |
| 7 | Mức lỗ tối đa chịu được là bao nhiêu? | Chốt một con số trước khi lập công ty | Không có điểm dừng |
| 8 | Ai là người thứ hai duyệt lệnh tiền? | Người không phải quản trị kỹ thuật | Không làm được hai người duyệt |
| 9 | Ký bỏ hẳn các dòng "Bỏ hẳn" ở mục 5 khi có tiền thật? | Có | Không nộp hồ sơ giấy phép được |
| 10 | Tiến Lên, Đếm Lá: đấu với máy hay người với người? | Người với người, thu phí bàn | Nhà cái lỗ trước người chơi giỏi |

### 6.2. Hỏi luật sư Việt Nam
1. Người sống ở Việt Nam mà sở hữu hoặc vận hành trang cờ bạc có giấy phép nước ngoài, không nhận khách Việt, thì có phạm Điều 322 hoặc luật khác không?
2. Viết phần mềm ở Việt Nam cho công ty nước ngoài có giấy phép thì sao?
3. Bản chip miễn phí, không đổi thưởng có phải xin phép theo Nghị định 147/2024 không?
4. Tiền từ công ty nước ngoài về Việt Nam khai thuế và ngoại hối thế nào?
5. Hoa hồng giới thiệu một tầng, thưởng bằng chip không đổi ra tiền, có vấn đề gì?

### 6.3. Hỏi luật sư Curaçao
1. Nhận người cư trú Curaçao được không, theo điều nào? Danh sách nước cấm hiện tại?
2. Điều kiện giấy phép có đúng là cấm chào đầu tư và cho người chơi vay không?
3. Biểu phí đang áp dụng, tổng phí mọi năm?
4. Trò tự làm: có phải kiểm định từng trò không, phòng nào được công nhận, có cần thêm giấy phép nhà cung cấp không?
5. "Tự kiểm kết quả" có thay được phần nào của kiểm định không?
6. Bộ yêu cầu an toàn thông tin 2026 đã có hiệu lực chưa? Dữ liệu phải đặt ở đâu?
7. Ngưỡng KYC, ngưỡng báo giao dịch bất thường, thời gian lưu hồ sơ?
8. Tiền người chơi phải tách và bảo đảm thế nào? Quỹ trả thưởng tối thiểu?
9. Dùng chung giấy phép của bên khác còn hợp lệ không?
10. Tự loại trừ tối thiểu bao lâu: 6 tháng hay 1 năm?

Các câu về bán chip không đổi thưởng nằm ở `ban-chip-curacao.md` mục 5.

---

## 7. Chưa kiểm được
- Chưa đọc trọn văn bản gốc nào của CGA hay Bộ luật Hình sự. Muốn đọc cần cho phép mạng mở `portal.gamingcontrolcuracao.org`, `portal.cga.cw`, `gobiernu.cw`, `thuvienphapluat.vn`.
- Mọi giá kiểm định, thanh toán, nền tảng là số của bên thứ ba, không phải báo giá.
- Chưa chạy nhánh `may-chu-giu-chip`, chưa chạy toàn bộ bài kiểm thử, chưa thử điện thoại hay mạng thật trong lần viết này.
- Phần DEV đang được nhiều nhánh sửa cùng lúc; bảng ở mục 2.1 đúng với nhánh chính lúc viết.
