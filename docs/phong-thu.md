# Phòng thủ OmegaVI

Viết ngày 24/12/2026 cho người không phải lập trình viên. **Không có trang nào an toàn tuyệt đối.** Mục tiêu là làm cho việc phá tốn công hơn cái được, phát hiện sớm và khôi phục được. Mọi phép thử dưới đây chạy trên máy chủ tạm ở chính máy này, không bắn vào trang nào ngoài.

## Nói thẳng trước
1. **Lỗ nặng nhất vẫn mở trên LIVE: người chơi tự sửa được chip.** Trình duyệt tự báo số chip, máy chủ LIVE tin. Thử thật: một tài khoản thường ghi 9.000.000.000 chip và được nhận; đăng ký mang theo 5.000.000 chip cũng được nhận. Mã máy chủ giữ chip đã có sau cờ `MAY_CHU_GIU_CHIP` nhưng **đang tắt** (`live-may-chu-giu-chip.md`). **Chưa bật thì không mở cho người lạ.** Các dòng "Lọt" và "Còn hở" về chip trong tài liệu này là khi cờ tắt.
2. Ai có quyền vào thẳng máy chủ thì làm được mọi thứ, kể cả đọc khóa bí mật. Xác thực hai lớp không chặn được người đó.
3. Chưa có ai độc lập kiểm thử. Người viết phần phòng thủ cũng là người tự thử, nên sẽ có chỗ không nhìn ra.

## Ai có thể tấn công
| Ai | Muốn gì | Có trong tay |
|---|---|---|
| Người chơi ăn gian | Thêm chip, biết trước kết quả | Trình duyệt sửa được tùy ý |
| Người cày thưởng | Hoa hồng, quà chào, mã quà | Nhiều tài khoản, nhiều mạng |
| Kẻ dò mật khẩu | Chiếm tài khoản người khác, nhất là quản trị | Danh sách mật khẩu lộ từ trang khác |
| Người trong nhà | Cộng chip cho mình, xem dữ liệu | Tài khoản quản trị thật |
| Kẻ phá | Làm sập trang, tống tiền | Mạng máy bị chiếm |

## Từng đường tấn công
"Gấp": **Đỏ** là phải xong trước khi mở cho người lạ, **Vàng** là nên xong trước khi mở, **Xanh** là tạm ổn.

| Đường | Hậu quả | Đang chặn bằng gì | Còn hở | Gấp |
|---|---|---|---|---|
| Sửa chip | Chip vô hạn, bảng xếp hạng và hoa hồng thành vô nghĩa | Bộ soi (`soi.js`) ghi dấu hiệu lạ, không chặn. Cảnh báo khi thắng quá 10 triệu một ngày | Lệnh lưu ví và ví khách lúc đăng ký vẫn được tin. Chip giả nạp được sang bàn Live | Đỏ |
| Gửi lại lệnh cũ | Nhận thưởng hai lần | Mỗi lần lưu có số thứ tự, lệnh cũ bị từ chối. Cược Live và lệnh cộng trừ của quản trị có mã riêng | Không thấy | Xanh |
| Tài khoản ảo, cày giới thiệu và khuyến mãi | Phát chip cho một người nhiều lần | Tối đa 10 lần đăng ký mỗi địa chỉ mạng trong một giờ, cảnh báo khi quá 8. Captcha 5 số tự vẽ: DEV luôn hỏi; LIVE chỉ hỏi khi một mạng đã tạo 3 tài khoản trong 24 giờ, hoặc cả trang có 30 tài khoản mới trong 10 phút | Đổi mạng là qua, trừ lúc cả trang đang bị dồn dập. Captcha số chỉ chặn bot đơn giản. Số điện thoại chưa xác minh | Vàng |
| Thông đồng | Hai nick đặt hai cửa đối nhau, lấy hoa hồng gần như không mất gì | Chưa có gì chặn hẳn. DEV: cảnh báo cặp đối nhau (`datk.js`); người đang có khuyến mãi nạp thì ngừng tính cược và giữ lệnh rút (`chong-bao-khuyen-mai.md`) | Xem "Yêu cầu cho phần khác" | Đỏ trước khi đưa hoa hồng lên LIVE |
| Dò mật khẩu | Chiếm tài khoản | Sai 5 lần thì khóa 15 phút, giới hạn theo mạng và theo tên. Từ chối mật khẩu quá dễ đoán. Mật khẩu lưu dạng băm | Chưa so với danh sách mật khẩu đã lộ. Người chơi chưa có hai lớp. Mất cả mật khẩu lẫn mã khôi phục thì LIVE chưa có cách lấy lại | Vàng |
| Chiếm phiên đăng nhập | Dùng tài khoản không cần mật khẩu | Cookie trang web không đọc được, chỉ gửi trong trang mình, chỉ qua HTTPS khi `HTTPS=1`. Đổi mật khẩu thì các máy khác bị đăng xuất. Quản trị bỏ quên 60 phút thì hết phiên | Máy người dùng nhiễm mã độc thì không chặn được | Xanh |
| XSS (chèn mã vào trang) | Điều khiển trình duyệt người khác | Tên chỉ nhận chữ, số, gạch dưới. Chữ của người dùng được khử trước khi hiện. CSP chỉ cho chạy mã của trang | Hơn 200 chỗ dựng giao diện bằng chuỗi, mới rà bằng mắt chứ chưa có công cụ. Kiểu chữ viết thẳng trong trang vẫn được phép | Vàng |
| CSRF (trang lạ bấm hộ) | Đổi dữ liệu khi bạn đang đăng nhập | Lệnh từ trang khác hoặc không rõ nguồn đều bị từ chối | Không thấy | Xanh |
| Tiêm SQL | Đọc, xóa cơ sở dữ liệu | Dữ liệu người dùng luôn truyền tách khỏi câu lệnh | Không thấy | Xanh |
| Xem dữ liệu người khác (IDOR) | Lộ số dư, lịch sử, nhánh đại lý | Máy chủ lấy người chơi từ phiên, không tin số gửi lên | Trang đại lý (chỉ DEV) lấy người từ phiên và có bài thử chỉ thấy nhánh mình; cần rà lại khi đưa lên LIVE | Xanh |
| Chiếm tài khoản quản trị | Mất toàn bộ quyền điều khiển | Hai lớp, bắt buộc khi `HTTPS=1`. Báo khi vào từ địa chỉ lạ và khi có người dò | Kẻ xấu cố tình đăng nhập sai nhiều lần có thể khóa cửa quản trị 15 phút | Xanh sau khi bật hai lớp |
| Người trong nhà lạm quyền | Cộng chip, chỉnh tỉ lệ cho người quen | Quyền theo vai trò, chỉ Chủ chỉnh. Người không phải Chủ chỉ cộng trừ tối đa 2.000.000 chip mỗi ngày. Nhật ký nối chuỗi. Cảnh báo lệnh từ 10 triệu | LIVE: Chủ vẫn một mình cộng được 1 tỷ (chỉ có cảnh báo). DEV: lệnh cộng lớn phải qua duyệt (vai khác Chủ cần người khác duyệt; Chủ tự duyệt được ở mục Bảo vệ) | Vàng |
| DDoS (dội cho sập) | Trang ngừng | Giới hạn 900 lệnh mỗi phút một người, 6.000 mỗi phút một mạng; hàng đợi băm mật khẩu có trần | Tấn công lớn làm nghẽn đường truyền trước khi tới máy chủ. Cần Cloudflare | Đỏ khi lên mạng |
| Lộ bí mật | Giả phiên, giải mã khóa hai lớp | Không có mật khẩu hay khóa trong kho mã. Tệp `khoa-bi-mat` chỉ chủ máy đọc được và không được phát ra web | Trên Windows, quyền tệp theo tài khoản Windows | Xanh |
| Thư viện ngoài | Mã độc lẫn vào gói cài | Không dùng gói ngoài nào. Phông chữ nằm trên máy chủ của mình | Node.js phải tự cập nhật | Xanh |
| Mất dữ liệu | Mất hết tài khoản | Sao lưu tự động (tắt sẵn, bật bằng `SAO_LUU_GIO=24`), mở thử từng bản, giữ 14 bản; `--sao-luu` và `--thu-khoi-phuc` | Chép thêm sang thư mục thứ hai được (`SAO_LUU_THU_HAI`, tắt sẵn); chưa bật thì không có bản ngoài máy | Đỏ khi lên mạng |
| Máy chủ DEV hay công cụ ép bài lọt ra mạng | Ai cũng chọn được kết quả, cộng chip, không cần mật khẩu | DEV chỉ nghe trên máy này, từ chối lệnh đi qua đường hầm hay proxy. LIVE chỉ phát tệp có tên trong danh sách. Gói LIVE không chứa tệp DEV | Một đường hầm xóa sạch mọi dấu vết proxy thì DEV không nhận ra. Đừng bao giờ mở đường hầm vào cổng 8130 | Xanh nếu làm đúng |

## Kết quả thử thật
| Phép thử | Trước | Sau |
|---|---|---|
| Đăng ký mang theo 5 triệu chip | **Lọt** | **Vẫn lọt** khi cờ `MAY_CHU_GIU_CHIP` tắt |
| Tự ghi 9 tỷ chip | **Lọt** | **Vẫn lọt** khi cờ `MAY_CHU_GIU_CHIP` tắt |
| Gửi lại lệnh lưu cũ; ghi vào ví người khác | Bị chặn | Bị chặn |
| Người chơi gọi đường quản trị | Bị chặn | Bị chặn |
| Tiêm SQL ở ô đăng nhập (2 mẫu); tên có `<script>` | Bị chặn | Bị chặn |
| Lệnh từ trang lạ, thiếu nguồn, tên miền lạ | Bị chặn | Bị chặn |
| Dò mật khẩu người chơi | Khóa sau 5 lần | Khóa sau 5 lần |
| Vào bản DEV qua đường hầm, không mật khẩu | **Lọt** | Bị chặn |
| Cho DEV nghe ra ngoài máy | **Được** | Bị từ chối |
| Tệp lạ thêm vào thư mục `g/` mở được trên LIVE | **Lọt** | Bị chặn |
| Vào quản trị bản HTTPS chỉ bằng mật khẩu | **Được** | Chưa cài hai lớp thì chỉ mở được mục Bảo vệ |
| Đăng ký tên giả nhân viên; mật khẩu `12345678` | **Được** | Bị từ chối |
| 7.500 lệnh liên tục từ một người | Không bị chặn | 1.530 lệnh bị chặn |
| Đổi mật khẩu, đăng xuất mọi máy | Không có | Có |
| Sửa hoặc xóa dòng nhật ký thẳng trong cơ sở dữ liệu | Không biết | Phát hiện, chỉ đúng dòng |
| Tự gắn dấu "dev" vào ván dở để qua mặt bộ soi LIVE | **Lọt** | Bị ghi nghi vấn |
| Mã của đại lý đã bị khóa tài khoản (DEV) | **Vẫn đổi được** | Bị từ chối |
| Tài khoản ảo dùng hai địa chỉ IPv6 cùng /64 để né kiểm "cùng mạng" (chưa khai thác được: DEV chỉ nghe ở máy này) | **Lọt** | Bị đánh dấu nghi |
| Gọi thẳng `/api/choi` đặt ngoài mức sảnh quản trị đã đặt (DEV) | **Vẫn đặt được**, không bị ghi | Bị từ chối và ghi nghi vấn |

Đợt thử phần mới ngày 24/12: gửi song song (phiếu hỗ trợ, tạo mã, đổi mã), xem hay sửa phiếu và mã của người khác, gọi đường DEV trên LIVE: đều bị chặn.

Thử lại bất cứ lúc nào: `node --test test/phongthu.test.js` và `node --test test/tep-live.test.js`.

## Cách dùng phần mới
- **Hai lớp:** trang quản trị, mục **Bảo vệ**, bấm **Cài đặt**. Nhập khóa vào Google Authenticator hoặc Aegis, gõ mã 6 số. **Chép 8 mã dự phòng ra giấy.** Mất cả điện thoại lẫn mã dự phòng thì chạy trên máy chủ: `node server.js --tat-2lop <tên>`.
- **Vai trò và quyền:** có sẵn Chủ, Quản lý, Kế toán, Hỗ trợ; Chủ tự tạo thêm vai trò và tick Xem, Sửa, Duyệt cho từng mục ở **Phân quyền** (cách làm: `HUONG-DAN.md`). Tài khoản có sẵn đều là Chủ. Đổi vai trò của một người ở mục Bảo vệ, Phân quyền, hoặc `node server.js --vai-tro <tên> <chu|quanly|ketoan|hotro|tên vai trò tự tạo>`.
  - Máy chủ kiểm quyền ở từng lệnh, theo bảng `phanquyen.js` (mục chỉ có ở DEV: `dev/phanquyen-dev.js`). Trang chỉ ẩn nút cho gọn. Đổi quyền thì lệnh kế tiếp của phiên đang mở đã theo quyền mới.
  - Chức năng mới mà quên khai quyền thì chỉ Chủ dùng được, và `test/phanquyen.test.js` báo lỗi cho tới khi khai.
  - Chỉ Chủ mở được mục Phân quyền. Không ai tự nâng quyền được, không hạ được Chủ cuối cùng trên trang (dòng lệnh trên máy chủ thì phải thêm `--ha-chu-cuoi`), không xóa được vai trò đang có người giữ.
  - Nâng một người lên Chủ phải nhập lại mật khẩu, và mã 6 số nếu đã bật hai lớp. Mọi lần đổi vai trò của một người đều có cảnh báo riêng ở mục Bảo vệ.
  - Dù tick gì, người không phải Chủ vẫn chịu hạn mức cộng trừ; lệnh lớn ở DEV vẫn phải qua duyệt (vai khác Chủ cần người khác duyệt; Chủ tự duyệt được ở mục Bảo vệ), người duyệt phải có cả quyền Duyệt lẫn quyền làm chính lệnh đó. Người xin tự rút lại được lệnh của mình dù không có quyền Duyệt.
  - **LIVE cũng tính sự kiện và món đổi thưởng vào hạn mức** của người không phải Chủ: phải khai tổng số suất hoặc tổng chip, phần được phép phát thêm cộng vào hạn mức ngày. Để trống (không giới hạn) thì chỉ Chủ lưu được; người khác chỉ sửa chữ hoặc tắt. Sự kiện, món đang chạy từ trước giữ nguyên. Ở LIVE ví và ván do trình duyệt gửi về, nên hạn mức này chặn nhân viên chứ không chặn người chơi tự khai chip.
  - **Nhật ký** không ghi mã quà nữa; dòng cũ còn mã thì che lúc hiện. Dòng về đầu tư, giới thiệu, mã đại lý, khôi phục mật khẩu, ép bài, cấp máy, phân quyền và lệnh chờ của các việc đó chỉ Chủ thấy. Tệp cơ sở dữ liệu cũ vẫn chứa mã cũ: mã nào còn chạy mà ngại lộ thì đổi mã.
  - Mỗi lần tạo, sửa, xóa, về mặc định ghi một dòng Nhật ký có quyền trước, sau, phần thêm, phần bỏ và lý do. Thêm quyền thì có thêm cảnh báo ở mục Bảo vệ.
  - Người duyệt lệnh lớn mà vai trò vừa bị sửa quyền trong 24 giờ thì có cảnh báo nặng.
- **Hỗ trợ, cửa hàng mô phỏng, phát chip (chỉ DEV), quyền mặc định:**

  | Việc | Hỗ trợ | Kế toán | Quản lý | Chủ |
  |---|---|---|---|---|
  | Xem, trả lời, sửa phiếu hỗ trợ; xem báo cáo hỗ trợ | có | không | có | có |
  | Sửa mẫu trả lời, nạp phiếu mẫu | không | không | có | có |
  | Xem sổ đơn cửa hàng mô phỏng | có | có | có | có |
  | Khóa mua | có | không | có | có |
  | Mở khóa mua | không | không | có | có |
  | Duyệt, hủy đơn chờ; hoàn đơn | không | không | có | có |
  | Đổi gói chip | không | không | không | có |
  | Xem mức phát chip và báo cáo, ước tính | không | có | có | có |
  | Đổi, hủy hẹn mức phát chip | không | không | có | có |
  | Khuyến mãi nạp, điều kiện cược; mức cược bàn Live; sự kiện lễ, popup và bảng quảng cáo của trang; Điều khoản; chặn nước, ngày sinh | không | không | không | có |

  Các mục ở dòng cuối, Chủ giao thêm được ở **Phân quyền**; riêng đổi mức cược bàn Live chỉ Chủ làm.

- **Người thứ hai duyệt (chỉ DEV):** một quản trị cộng từ 10.000.000 chip trong 24 giờ (điểm quy ra chip, mặc định 1 điểm = 10 chip), **hoặc một người nhận được mọi quản trị cộng tới mức đó trong 24 giờ** (một lệnh hoặc cộng dồn) thì lệnh làm tổng chạm mức đó không được áp dụng mà nằm chờ ở mục **Bảo vệ**. Người khác (Chủ hoặc Quản lý có quyền làm chính lệnh đó) bấm Duyệt thì mới áp dụng; người xin chỉ rút lại được, **trừ Chủ: Chủ tự duyệt được lệnh của chính mình** (nhật ký ghi "Chủ tự duyệt lệnh của mình"; vẫn kiểm quyền, hạn 24 giờ và số tiền). Chờ quá 24 giờ thì hết hạn. Tính cả: cộng, chuyển số dư, cấp chip cho máy, tạo tài khoản máy, giao chip đơn chờ, tổng chip món đổi thưởng được phát thêm, tổng chip và điểm sự kiện được phát thêm, cộng tay một giao dịch nạp giả lập, duyệt lệnh rút giả lập, tạo thẻ cào giả lập (mọi thẻ cộng chung), sức chứa của bộ mã khuyến mãi. Chưa tính: sửa gói chip, công cụ Dev.
  - **Hệ số điểm:** 10 điểm đổi được 100 chip nên 1 điểm tính là 10 chip khi so với các ngưỡng duyệt; điểm và chip cộng chung một mức. Vậy cộng 1.000.000 điểm là đã phải qua duyệt. Hạn mức 2 triệu của người không phải Chủ vẫn đếm 1 điểm là 1. Đổi hệ số thì mọi lệnh trong 24 giờ qua được tính lại ngay.
  - **Ngưỡng cả hệ thống, mặc định 50.000.000 chip trong 24 giờ gần nhất:** cộng mọi quản trị, mọi người nhận, mọi nguồn ở trên, và chip tự vào ví. Lệnh làm tổng chạm ngưỡng và mọi lệnh cộng sau đó phải qua duyệt, không bị chặn hẳn; đơn mua gói và nạp giả lập vào hàng chờ xem tay. Trừ chip không làm tổng giảm.
    - Lệnh **đã được duyệt vẫn tính** vào tổng này (cách an toàn: hai người thông đồng duyệt cho nhau thì tổng vẫn tăng và hiện ra), nhưng không tính vào mức riêng 10 triệu. Hệ quả: duyệt một lệnh rất lớn thì trong 24 giờ sau, lệnh cộng nhỏ cũng phải duyệt.
    - Sự kiện, mã khuyến mãi, mức phát, gói đầu tư, hoa hồng tính một lần theo phần có thể phát lúc quản trị đặt; người chơi nhận thì không đếm lại. Nguồn không có trần (điểm danh, vòng quay) không có con số nên **không nằm trong tổng**; bù lại, mọi lần nâng mức đều phải duyệt.
    - Duyệt rút và chip tự vào ví chỉ tính bên lớn hơn, để chip nạp vào rồi rút ra không bị đếm hai lần.
  - **Đổi hai số này:** mục **Bảo vệ**, phần Ngưỡng duyệt trong 24 giờ, chỉ Chủ. Siết (hệ số lớn hơn, ngưỡng thấp hơn) thì áp ngay. Nới một trong hai số thì cả lệnh chờ duyệt ở mục Bảo vệ (DEV): Chủ tự duyệt được, nên chỉ có một Chủ vẫn nới lại được. Nhật ký ghi số trước, số sau và tổng đã dùng trước, sau.
  - **Nâng cấp từ bản cũ:** lệnh cộng điểm cũ tra lại từ sổ lệnh. Dòng sự kiện, mã, mức phát cũ không ghi là chip hay điểm thì coi là điểm, nên trong 24 giờ đầu máy có thể hỏi duyệt nhiều hơn cần thiết.
  - **Ngưỡng 10 triệu tính chung cho một người nhận:** phần quản trị cộng (chưa qua duyệt) và phần **tự vào ví** (mua gói chip giao ngay, nạp giả lập tự cộng) trong 24 giờ cộng lại với nhau, nên chia ra hai đường không lách được. Chạm mức khi quản trị cộng thì lệnh chờ duyệt; chạm mức khi khách mua hay nạp thì đơn vào hàng chờ nhân viên xem tay. Duyệt rút cộng với phần quản trị cộng cho người đó, nhưng không cộng thêm phần tự vào ví, để người rút lại chip vừa nạp không bị tính hai lần; máy lấy tổng nào lớn hơn.
  - **Sự kiện phát thưởng** (quà, mã quà, điểm danh, nhiệm vụ): phải khai **Tổng số suất**, từ 1 trở lên; bỏ trống hay 0 thì không lưu được, kể cả với Chủ. Tổng có thể phát = (số suất − số lượt đã nhận) × phần thưởng cao nhất của một lượt. Lượt quay tính theo ô cao nhất của Vòng quay (ít nhất 100), kể cả mức đã hẹn giờ. Phần tăng thêm tính vào hạn mức 2 triệu của người không phải Chủ và mức 10 triệu cần duyệt; mọi sự kiện của mọi quản trị cộng chung. Đổi điều kiện nhận thì tính lại cả phần còn lại. Đổi chữ, tắt, bật lại, hạ mức thì không tính. Với mức cần duyệt, điểm nhân hệ số điểm; với hạn mức 2 triệu thì 1 điểm là 1.
  - **Đổi mức ở trang Phát chip:** nâng ô cao nhất của Vòng quay, hay nâng mức riêng của một sự kiện, làm các sự kiện đang có phát được nhiều hơn thì phần tăng thêm cũng tính như trên, ngay lúc lưu dù hẹn giờ áp sau.
  - **Nguồn không có tổng suất** (điểm danh, vòng quay mỗi ngày, sự kiện cũ chưa khai suất): không tính được sẽ phát bao nhiêu, nên **mọi lần nâng mức ở trang Phát chip đều phải qua duyệt**, dù nâng ít. Đặt **trần máy chủ mỗi ngày** thì lệnh tính bằng **trần × 30 ngày**, vì trần lặp lại mỗi ngày. Nới hay bỏ trần cũng là nâng. Hạ mức, siết trần, tắt, hay về đúng mức gốc thì không cần ai duyệt.
  - **Sự kiện có từ trước, chưa có tổng suất:** vẫn chạy; ở mục Sự kiện chỉ sửa được chữ, hình và tắt. Muốn bật lại, đổi phần thưởng, điều kiện hay ngày thì phải khai tổng suất.
  - **Bộ mã khuyến mãi theo cấp:** tạo bộ, hay nâng số lượt, số mã, thì phần có thể phát thêm (thưởng × lượt × số mã) tính như sự kiện và cộng chung một mức với sự kiện. Lượt quay tính theo ô cao nhất; nâng ô cao nhất thì lượt quay còn trong các bộ cũng tính thêm. Đại lý tạo mã trong bộ đã duyệt thì không phải xin. Bộ có từ trước bản này: tính lúc quản trị tạo mã hoặc sửa bộ khi đang bật; lúc mở máy, bộ cũ đang bật mà phần còn có thể phát từ 10 triệu trở lên thì tự tạm tắt, ghi nhật ký và báo ở mục Bảo vệ, bật lại phải qua duyệt. Nhiều bộ cũ nhỏ cộng lại tới mức đó thì tắt từ bộ lớn nhất cho tới khi dưới mức. Bộ còn lại giữ nguyên, đại lý vẫn tạo mã được trong đó.
  - Lệnh sự kiện chờ duyệt mà có người nhận quà sau lúc xin thì vẫn duyệt được, miễn tổng còn có thể phát không lớn hơn lúc xin.
  - Sự kiện vừa bị người khác sửa thì trang cũ và lệnh chờ cũ không đè lên được.
  - **Món đổi thưởng cho chip:** mỗi món phải khai **tổng chip được phát** (tính cả phần đã phát). Hết mức thì món tự ẩn, không ai đổi thêm được. Tạo món, nâng mức, hay làm món rẻ hơn (hạ giá, tăng chip mỗi lần) đều tính số chip có thể phát thêm vào hạn mức 2 triệu trong 24 giờ của người không phải Chủ và mức 10 triệu cần duyệt; mọi món của mọi quản trị cộng chung một mức. Món vừa bị người khác sửa hay tắt thì trang cũ và lệnh chờ cũ không đè lên được, phải tải lại hoặc xin lại. Tắt, bật lại hay đổi tên thì không tính. Món cho chip tạo trước bản này chưa có mức nên tạm ẩn, vào Đổi thưởng bấm Sửa để đặt.
  - **Chỉ có một quản trị:** đó là Chủ nên tự duyệt được lệnh lớn của mình ở mục **Bảo vệ** (DEV). Vai khác Chủ cần người khác duyệt; Chủ tự duyệt được ở mục Bảo vệ (DEV). Muốn thêm người duyệt: chạy `node dev.js tao-admin <tên>` cho **một người khác**, để người đó tự đặt mật khẩu, rồi chọn vai trò Chủ hoặc Quản lý ở mục Bảo vệ. Lệnh nhỏ vẫn làm một mình được.
  - **Chủ tự duyệt được** nên bước hai người chỉ còn chặn các vai khác Chủ; một tài khoản Chủ bị chiếm thì tự duyệt được. **Đừng tự giữ cả hai tài khoản** (một Chủ, một vai khác). Máy không biết hai tài khoản có cùng một người hay không: ai chạy được lệnh trên máy chủ thì tạo được tài khoản thứ hai rồi tự duyệt, hoặc chia dưới 10 triệu cho mỗi tài khoản quản trị rồi cộng cho nhiều người nhận khác nhau. Máy chỉ cảnh báo khi người duyệt vừa được tạo, đặt lại mật khẩu hay đổi vai trò trong 24 giờ.
  - Mức 10 triệu và hạn mức 2 triệu ở DEV tính theo **24 giờ gần nhất**, nên chia qua nửa đêm không qua được. Máy tạo hoặc cấp hàng loạt tính chung như một người nhận. Lệnh đã được duyệt không cộng vào mức 10 triệu, chỉ cộng vào tổng cả hệ thống. Vẫn lọt: hai quản trị thông đồng, mỗi người cộng gần 10 triệu cho hai tài khoản khác nhau của cùng một người; hoặc cộng gần 10 triệu cứ sau mỗi 24 giờ. LIVE vẫn tính hạn mức 2 triệu theo ngày lịch.
  - Khi duyệt mà số dư đã đổi khiến lệnh cộng nhiều hơn số đã xin (kiểu "đặt đúng số"), hoặc lệnh đó đã áp dụng rồi, máy từ chối: hãy xin lại.
- **Đông người đăng ký, đăng nhập cùng lúc:** máy chủ chỉ băm 2 đến 3 mật khẩu một lúc, còn lại xếp hàng. Quản trị, đăng nhập và đăng ký có chỗ riêng nên tràn chỗ này không khóa chỗ kia; đăng ký luôn được ít nhất 1 trong 5 lượt. Mỗi mạng một lượt nên mạng lớn không chặn được mạng nhỏ. Một mạng được tới 100 lệnh chờ khi không có ai khác, 30 khi có mạng khác cùng chờ hoặc hàng gần đầy. Quá mức, hay phải chờ quá khoảng 25 giây, thì trả lời "Đang có nhiều người cùng vào"; trang đăng nhập và đăng ký tự thử lại, không mất lượt thử.
  - Cả quán chung một địa chỉ vào đúng cùng lúc: mỗi mạng được 30 lệnh đăng nhập đang chờ, người tới sau được báo đợi vài giây và trang tự thử lại, không bị bắt đợi 15 phút. Mạng đã gõ sai từ 15 lần trong 15 phút thì vẫn bị chặn như cũ khi đủ 30.
  - **Người chơi:** mạng chính họ đã vào trong 30 ngày không dính giới hạn 50 lần sai chung theo tên, nên người lạ gõ sai liên tục không khóa được họ. Mạng quen vẫn chỉ được sai 5 lần mỗi 15 phút. Đổi mật khẩu thì quên hết mạng cũ. Dấu này chỉ nằm trong bộ nhớ: đã đăng xuất rồi máy chủ mở lại, hoặc đang ở mạng mới, thì vẫn có thể phải đợi 15 phút.
  - **Quản trị** đăng nhập từ mạng đã vào thành công trong 30 ngày qua có chỗ riêng và không dính giới hạn chung theo tên, nên kẻ có nhiều mạng không khóa được bạn. Hạn 30 ngày xét mỗi lần đăng nhập, kể cả khi máy chạy liên tục. Hai ngoại lệ:
    - Kẻ phá ở **cùng mạng** với bạn (chung wifi, chung địa chỉ 4G) thì cũng dùng chung lối đó và chung giới hạn của mạng, nên vẫn làm bạn phải chờ hoặc bị chặn 15 phút. Cách xử: đổi sang mạng khác bạn từng dùng.
    - **Mạng chưa từng vào** thì chưa có lối riêng: đúng lúc bị tràn vẫn có thể phải chờ. Nên đăng nhập trước một lần ở mỗi nơi hay làm việc.
  - Vẫn hở: kẻ có rất nhiều mạng tràn vào đăng nhập của người chơi thì người chơi vẫn có thể bị báo đông.
- **Giới hạn người chơi tự đặt (chỉ DEV, trang Ván của tôi):** cược mỗi ván, cược mỗi ngày, **thua mỗi ngày**, cược và thua theo tuần, tháng, thời gian chơi, tự khóa. Siết có hiệu lực ngay, nới hoặc bỏ chờ 7 ngày.
  - Số thua trong ngày = chip đã đặt − chip các ván trả lại, tính chung mọi trò, bắn cá, Casino Live và bàn VIP. Lệnh đặt nào thua hết mà vượt mức thì bị từ chối, kèm số còn được thua. Chip trong ván đang dở tính như đã thua cho tới khi ván xong. Đang lời thì được thua cả phần lời.
  - Nổ hũ, quà, mã và gói đầu tư không tính là thắng. Ván mở trước nửa đêm thì tiền trả tính cho hôm trước, nên không làm hôm nay được thua thêm.
  - Ván đang dở vẫn chơi nốt; riêng nước phải đặt thêm (theo, tố ở Liêng, nhịp hai) thì vẫn xét giới hạn.
- **Tự ngừng nhận cược (chỉ DEV):** ví khác sổ, chip không rõ nguồn hay sổ bị đứt thì máy ngừng nhận cược và báo ở trang quản trị; ván đang dở vẫn chơi nốt. Chỉ Chủ mở lại được, phải ghi lý do. Mở lại là chấp nhận các dòng không rõ nguồn và dòng đứt đã có (mã số dòng đứt ghi vào nhật ký); có dòng mới thì máy lại ngừng. Ví còn khác tổng sổ thì không mở được.
- **Nhật ký:** `node server.js --kiem-nhat-ky` in ra "dấu cuối". Chép dấu này ra ngoài mỗi tuần: nếu ai cắt mất đoạn cuối nhật ký thì dấu sẽ khác, còn máy không tự biết được. Người lấy được cả tệp `khoa-bi-mat` thì làm giả được nhật ký.
- **Cảnh báo** hiện ở mục Bảo vệ và cửa sổ máy chủ. Gửi ra ngoài được qua webhook (`CANH_BAO_URL`), tắt sẵn, xem HUONG-DAN mục 5.
- **Người chơi** đổi mật khẩu và xóa tài khoản trong menu. Xóa là bỏ tên, số điện thoại, chip; dòng sổ và nhật ký cũ vẫn giữ để đối chiếu, trong đó còn tên cũ.

## Captcha lúc đăng ký trên LIVE
- Bật sẵn, tắt bằng `CAPTCHA_DANG_KY=0` trong `may-chu.env`. Tự vẽ, không gọi dịch vụ ngoài.
- Chỉ hỏi khi một mạng đã tạo 3 tài khoản trong 24 giờ, hoặc cả trang có 30 tài khoản mới trong 10 phút (lúc đó mục Bảo vệ có cảnh báo). Người thường không thấy.
- **Không nhìn được hình:** bấm **Không nhìn được hình**, đợi 60 giây rồi đăng ký, không phải gõ mã. Mỗi mạng 3 lượt mỗi 24 giờ, cả trang 30 lượt mỗi giờ. Hết lượt thì trang chỉ sang mục liên hệ trong Điều khoản, **mà mục đó bạn chưa điền**.
- Hình được vẽ sẵn ở luồng riêng, cả trang phát tối đa 40 hình mỗi giây; hết thì trang của khách tự hỏi lại, máy chủ không đứng.
- Hở: bot đọc được chữ số thì qua; kẻ có rất nhiều mạng xin hình dồn dập thì người mới phải đợi lâu hơn mới có hình; kẻ phá dùng hết 30 lượt đợi thì người khiếm thị phải chờ. Số đếm nằm trong bộ nhớ, mở lại máy chủ là đếm lại từ đầu. Đứng sau proxy mà chưa bật `PROXY=1` thì mọi khách bị tính chung một mạng.

## Lấy lại mật khẩu
Không cần email hay SMS. **LIVE chỉ có mã khôi phục.** Phần yêu cầu hỗ trợ (mất mã, bị chiếm, số điện thoại) chỉ có ở DEV.
- **Mã khôi phục** 20 ký tự, hiện một lần lúc đăng ký, máy chủ chỉ giữ dạng băm có muối (mã ngẫu nhiên 100 bit nên không dò được), dùng xong đổi mã khác. Đổi mật khẩu thì mã cũ hết hiệu lực. Tài khoản cũ, hoặc mất mã mà còn nhớ mật khẩu: vào Tính năng, **Mật khẩu và tài khoản**, gõ mật khẩu rồi bấm **Tạo mã khôi phục**.
- **Dùng mã:** Tính năng, Đăng nhập, **Quên mật khẩu**. Xong thì mọi máy bị đăng xuất, nhật ký ghi một dòng, khách nhận mã mới. Trong 15 phút, mỗi mạng thử được 5 lần cho một tên và 300 lần tất cả, để người khác chung wifi gõ sai không chặn được chủ thật. Mỗi tài khoản đặt lại được 5 lần và tạo mã 10 lần trong 24 giờ, để không ai làm phình nhật ký. Tên không có, bị khóa, chưa có mã hay mã sai đều trả lời như nhau.
- **LIVE, mất cả mật khẩu lẫn mã:** chưa có cách lấy lại, kể cả với quản trị.

Các dòng dưới đây chỉ có ở DEV:
- **Mất mã:** khách gửi yêu cầu và giữ mã phiếu. Chỉ **Chủ** duyệt (trang quản trị, **Khôi phục mật khẩu**). Phải chờ 24 giờ; chủ tài khoản thấy báo, hủy được, còn đăng nhập, chơi (kể cả Casino Live), đổi mật khẩu hay cấp mã mới thì phiếu không dùng được. 
- **Bị chiếm:** Chủ duyệt thì mọi máy bị đăng xuất, mật khẩu cũ và mã khôi phục không dùng được, không ai hủy phiếu được, cho tới khi khách đặt mật khẩu mới bằng mã phiếu. Phiếu hết hạn vẫn khóa: khách gửi yêu cầu mới.
- **Chống báo giả để khóa người khác:** gửi yêu cầu thôi thì không khóa gì. Phiếu chỉ khỏi chờ 24 giờ khi khách khai đúng số điện thoại đã lưu từ 7 ngày trước. Ai gõ đúng mật khẩu cũ được báo là đang khóa và cách lên tiếng. Sau khi khách lấy lại tài khoản bằng phiếu không khớp số điện thoại, số đang lưu không còn được tin (có thể của kẻ chiếm) cho tới khi khách lưu lại số và qua 7 ngày. Báo giả thì Chủ bấm **Báo giả: mở lại mật khẩu cũ**; phiếu của người báo bị thu hồi. Bấm **Thu hồi** ở phiếu thì không mở khóa.
- Trang khôi phục trả lời giống nhau dù tên có hay không. Ô đăng ký vẫn báo "Tên này đã có người dùng", nhưng trên DEV phải đúng captcha trước và mỗi mạng chỉ được nghe câu đó 5 lần một giờ, 15 lần một ngày; hết lượt thì tên nào cũng bị từ chối như nhau. Đổi nhiều mạng thì vẫn dò được. LIVE chỉ có giới hạn 10 lần đăng ký một giờ mỗi mạng.
- Hở: Chủ duyệt nhầm là mất tài khoản; chủ thật gửi yêu cầu mới thì phiếu báo giả đã duyệt **không tự dừng**, Chủ phải bấm **Báo giả** trước khi hết 24 giờ; khách không đăng nhập trong 24 giờ thì không biết có người gửi yêu cầu giả. Chủ bị lừa duyệt "bị chiếm" thì chủ thật không vào được cho tới khi Chủ mở lại; số điện thoại chưa xác minh nên khớp số chỉ là dấu hiệu. Chủ bị lừa bấm mở lại thì kẻ chiếm vào lại được.

## Yêu cầu cho phần khác
**Máy chủ giữ chip** (Đỏ): mã đã làm (`live-may-chu-giu-chip.md`), còn diễn tập trên bản chép dữ liệu thật rồi mới bật. Ép bài vẫn chỉ gắn từ `dev.js`.

**Giới thiệu, đại lý, khuyến mãi**
1. Trần chi 5% tiền cược cao hơn phần nhà cái giữ ở vài trò (Baccarat khoảng 1,06%). Hoa hồng phải tính trên phần thua thực, hoặc trần theo từng trò, và bỏ qua cược hai cửa đối nhau.
2. Trang đại lý đang lấy người từ phiên (`test/khuyenmai.test.js`). Giữ nguyên cách này khi thêm chức năng mới.
3. Đã làm (24/12): băm địa chỉ mạng có khóa bí mật, IPv6 gộp theo /64.
4. Kiểm "cùng mạng" chỉ đúng khi đã bật `PROXY=1` sau proxy.

**Bộ thử ăn gian:** trước đây phép đối chiếu Xóc Đĩa có lúc báo nhầm lệch 1 chip khi đặt nhiều cửa với mức lẻ, vì trò làm tròn riêng từng cửa. **Đã sửa** ở `dev/angian.js`; trò vẫn làm tròn đúng luật.

## Việc phải làm khi đưa lên mạng
Phương án rẻ nhất, theo thứ tự. Giá là ước lượng, xem lại trước khi mua.

| Việc | Cách rẻ nhất | Chi phí |
|---|---|---|
| 1. Khóa ví | Diễn tập rồi đặt `MAY_CHU_GIU_CHIP=1` (`live-may-chu-giu-chip.md`) | 0 |
| 2. Gói LIVE | `node dong-goi.js`, chỉ chép thư mục `dist/live` lên máy chủ, rồi `sha256sum -c kiem-tra.txt` | 0 |
| 3. Tên miền | Mua một tên miền | Khoảng 10 đến 15 USD một năm |
| 4. HTTPS và chống DDoS | Cloudflare gói miễn phí kèm Cloudflare Tunnel: không phải mở cổng nào, giấu địa chỉ máy chủ | 0 |
| 5. Máy chủ | VPS nhỏ. Chạy bằng tài khoản thường, không dùng root | Khoảng 5 đến 10 USD một tháng |
| 6. Chạy | `HTTPS=1 PROXY=1 TEN_MIEN=<tên miền> TZ=Asia/Ho_Chi_Minh node server.js`, giữ `HOST` mặc định | 0 |
| 7. Tường lửa | Chặn mọi cổng vào; SSH chỉ bằng khóa, tắt mật khẩu | 0 |
| 8. Tài khoản bên ngoài | Bật hai lớp cho Cloudflare, nhà bán tên miền, VPS, GitHub, email. Mất một trong số này là mất trang | 0 |
| 9. Sao lưu | Bật `SAO_LUU_GIO=24`; chép sang máy khác. Mỗi tháng `--thu-khoi-phuc <tệp>`. Cất `khoa-bi-mat` **riêng** với bản sao | 0 nếu chép về máy nhà |
| 10. Cập nhật | Hệ điều hành tự vá; Node.js bản LTS, xem mỗi tháng | 0 |
| 11. Giám sát | Dịch vụ gọi thử trang miễn phí, báo qua email khi trang ngừng. Xem mục Bảo vệ mỗi ngày | 0 |
| 12. Kiểm thử độc lập | Rẻ nhất: nhờ một lập trình viên khác thử theo bảng trên. Trước khi có tiền thật: thuê đơn vị chuyên nghiệp | Từ 0; thuê thật thường vài nghìn USD |

Khi nghi bị xâm nhập: đăng xuất mọi quản trị ở mục Bảo vệ, tắt đường hầm, sao lưu nguyên trạng, chạy `--kiem-nhat-ky`, rồi mới sửa.

## Chưa chặn được
- Tự sửa chip trên LIVE, cho tới khi bật `MAY_CHU_GIU_CHIP`.
- Một người nhiều tài khoản: bản DEV nay **cảnh báo** (trang quản trị, mục Nhiều tài khoản) khi chung trình duyệt, chung mạng kèm dấu hiệu khác, đặt hai cửa đối nhau, hoặc nhiều người được giới thiệu chỉ nhận quà. Quản trị (vai Chủ) khóa thưởng bằng tay, trang không tự trừ chip. **Vẫn lọt:** người đổi cả mạng lẫn trình duyệt, không dùng mã giới thiệu, chỉ đổi mã quà; hoặc chơi vài ván cho có.
- DDoS lớn nếu không có Cloudflare.
- Người có quyền trên máy chủ, hoặc máy của quản trị bị nhiễm mã độc.
- LIVE: lệnh lớn của Chủ không qua bước duyệt (bản DEV có: vai khác Chủ cần người khác duyệt; Chủ tự duyệt được ở mục Bảo vệ).
- Cảnh báo ra điện thoại chỉ có khi tự khai webhook; máy chủ sập thì không báo. Sao lưu chỉ tự chép ra ngoài máy khi đặt `SAO_LUU_THU_HAI` tới ổ mạng hay ổ khác.
