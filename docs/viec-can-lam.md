# Việc cần làm

Lưu lúc 10:15 ngày 23/12/2026 (giờ Việt Nam). Hạn dự án: 3/1/2027. Nhánh làm việc: `claude/omegavi-ban-local-kiayj2`. Bản cloud là bản chính; `D:\Code\OMEGAVI` trên máy chủ dự án là bản cũ, không sửa.

## Đang chạy (ghi 14:25 ngày 23/12/2026, giờ VN) — đọc mục này trước
- **24/12, máy chủ giữ chip:** cloud đang gộp nhánh `claude/may-chu-giu-chip` (tới `0a2a1a1`) vào nhánh chính, làm sổ cái và bước 7 khóa `PUT /api/save` trên DEV. Phiên trên máy chủ dự án không làm bước 7; phần nào chưa push thì push lên nhánh của mình.
- **Cloud đang sửa (chiều 23/12), máy local tránh sửa hoặc kéo nhánh chính trước khi commit:** rồng–hổ đấu nhau và rồng, phượng cử động toàn thân (`g/sanhsong.js`, rồng trong `g/luoi.js`, hình mới); soi bố cục (CSS); 300 tài khoản Máy chat trên DEV (`dev/`, `donggoi.sh`). Cloud không sửa `choi.js`, `dev/choi.js` và phần dựng hình đang làm trên máy.
- **Máy chủ dự án**, phiên Local "Chụp và phân tích game" ở `D:\Code\OMEGAVI-thamkhao` (Sonnet điều phối, đang để Bypass permissions, nhắc chủ dự án đổi lại khi xong). Agent trong `.claude\agents\`: `chup-game` (Haiku), `phan-tich-game` (Opus, đặc tả ở `dac-ta\`, đã có 19 tệp), `viet-script` (Opus), `dung-hinh` (Sonnet). Đang dựng Tài Xỉu và đầu rồng hổ ở `D:\Code\OMEGAVI-dung`, nhánh `claude/dung-hinh-local`, chưa commit.
- Chủ dự án nhắn "sắp off" cho phiên đó thì nó commit, push và chép đặc tả vào `docs/tham-khao/` (quy tắc trong `CLAUDE.md` của thư mục đó; phiên đang chạy cần được dán câu bảo đọc một lần).
- **Gom hình:** tác vụ "Gom hình OmegaVI mỗi giờ" (`trig_01XSbA8osrZYbay1gfvLgADZ`, phút 23, chạy lần đầu 15:23) tự gộp nhánh trên. Chưa chạy lần nào. Trang tác vụ chưa thấy gắn kho mã; điện thoại chưa bật thông báo.
- **Xong trên nhánh chính:** người chia bài mới (Baccarat, Rồng Hổ, Casino Live), Rồng Biển Mây hình mới. Trang DEV riêng đã cập nhật 15:27 ngày 23/12 (bản 3e91c64: tự nhập chip, ô trang chủ chuyển động, Tiến Lên mới, nút QUẢN TRỊ). Nút "Xem thử" còn đè tên trò ở Baccarat.
- **WinAZ:** quét từ phiên cloud bị chế độ tự động chặn (gõ đăng nhập, bấm đóng quảng cáo), nên chuyển sang phiên Local. Ô xác minh do chủ dự án tự bấm.

## Cách làm việc chủ dự án muốn
- Tự chọn việc và làm, chia nhiều agent chạy song song, trả lời tiếng Việt ngắn gọn.
- Phong cách cho người lớn: tả thực, sang, ngầu, kỹ xảo điện ảnh; không hoạt hình con nít. Chuyển động nhanh và sôi động hơn.
- Có dữ kiện phân tích trang tham khảo rồi mới dựng hình. Hình phải tự làm, không lấy hình của trang đó. Trên trang đó chỉ xem, không cược.
- Máy chủ dự án: dùng để dựng hình được, trừ khoảng 11h và 17h thì chuyển về cloud. Không bật cửa sổ, không chiếm chuột.
- Chip vui: không nạp tiền, không đổi ra tiền hay quà có giá trị thật. Tỉ lệ áp chung cho mọi người. Trên LIVE không dựng suýt trúng hay thắng giả, tài khoản máy phải ghi "Máy".

- Làm và thử mọi thứ trên bản DEV. Xong hết mới chuyển một lần sang LIVE, không chuyển lẻ từng việc. Khi chuyển chỉ đưa code và hình; tài khoản thử và chip thử của DEV để lại.

## Đã xong
- Tính năng bắn cá (cẩm nang, khóa, tự bắn, kỹ năng, bốn góc súng), bàn Rồng Hổ và Baccarat mới, xúc xắc lăn thật, hành động và kỹ xảo cho mọi trò, màn Xem thử ghi MINH HỌA.
- DEV: kịch bản suýt trúng cho 21 trò, nút "Thử kết quả" ngay trong trò, lặp lại mỗi ván, cộng chip thử. Tiến Lên, Phỏm, Mẻ Lưới, Kho Báu, Xóc Đĩa đã có kịch bản "suýt" riêng.
- Đánh giá giao diện 27 trò: `danh-gia-giao-dien.md`.
- Đo tải `node tai/nguoi300.js`: 300 người lưu ví và đồng bộ, p99 5 đến 6 ms, không lỗi (đo trên localhost). Riêng 300 người đăng ký cùng một lúc phải chờ 6 đến 12 giây vì bước mã hóa mật khẩu.

## Đang làm dở
1. **Cá kiểu mới cho 5 trò** (đã duyệt kiểu). Script `assets/generated/nguon/cathuc/dungbo.py <trò> <thư mục ra> 3 4`, cần bpy, numpy, pillow, scikit-image, scipy; chạy lại thì bỏ qua loài đã xong.
   - `luoi`: đang dựng trên máy chủ dự án, ra `D:\Code\OMEGAVI-bl\viec\ra-luoi`, nhật ký `viec\luoi.log`. Tới 10:45 thì dừng và dựng tiếp trên cloud.
   - `longcung`: đang dựng trên cloud. `bangcuc`, `vucsau`: script xong, chưa dựng. `mientay`: chưa viết lại, bản cũ là thú ngồi phao, không dùng.
   - Sau đó: đưa vào game, làm lại súng, nền, hình sảnh, mở ba trò còn lại.
2. **Chống ăn gian** (`dang-do/chong-an-gian.patch`, chưa kiểm). Lỗ lớn: máy chủ nhận nguyên ví từ trình duyệt ở `PUT /api/save`, người chơi sửa được chip. Cần: công cụ thử ăn gian mọi trò trên DEV, bộ phát hiện, cờ DEV/LIVE, `docs/chong-an-gian.md`. Chuyển việc tính kết quả lên máy chủ là thay đổi lớn, chờ chủ dự án quyết.
3. **Thông báo nổ hũ**: chỉnh nổ hũ ở DEV thì mọi người chơi DEV thấy tên, trò, số chip. LIVE chỉ hiện khi máy chủ xác nhận nổ thật.
4. **Quản trị chuyên nghiệp**: cộng/trừ/chuyển chip và điểm có nhật ký, khóa tài khoản, chỉnh tỉ lệ từng trò (chung cho mọi người, hiện đúng trong luật), tài khoản máy tự chơi (DEV dùng nickname thường, LIVE ghi "Máy"), báo cáo tách chip người thật và chip máy, đổi điểm lấy chip/khung ảnh/danh hiệu.
5. **Quảng cáo đối tác**: bảng quảng cáo ở sảnh có ghi "Quảng cáo", đếm lượt hiện và bấm, báo cáo doanh thu, chip người chơi thua và nhận.
6. **Casino Live**: Rồng Hổ, Baccarat, Roulette, Sicbo, Xóc Đĩa bàn chung nhiều người, kết quả và chip do máy chủ giữ, chịu 300 người, chừa chỗ cắm nhà cung cấp ngoài (cần hợp đồng và khóa của họ).
7. **Sửa giao diện** (`dang-do/sua-giao-dien.patch`, chưa kiểm): Bầu Cua mất nút Lắc ở 1280x720, Sicbo đĩa đè chữ, Cao Thấp lá A hiện x0.00.

Bản vá áp lên commit 090263a bằng `git apply`. Agent có thể đã làm thêm trong thư mục `.claude/worktrees/` nếu máy cloud này còn.

## Tối ưu khi lên online
Mục tiêu: khách vào nhanh, chơi không khựng, không mất chip. Làm theo thứ tự, xong thì đánh dấu.
- [x] **Nén và bộ nhớ đệm** (`phatTep` trong `server.js`, chỉ chạy ở LIVE). Chữ nén br hoặc gzip; vào lại mà tệp chưa đổi thì trả 304. Ảnh dùng lại 1 giờ, nên thay ảnh cùng tên có thể chậm tối đa 1 giờ mới hiện. Đo ở commit 090263a: trang chủ cùng JS, CSS (36 tệp, chưa tính ảnh) từ 610 KB còn 213 KB, lần vào sau 0 KB nội dung.
- [ ] **HTTPS và tên miền**: đặt sau proxy có HTTPS, chạy với `HTTPS=1`, `TEN_MIEN=<tên miền>`. Sửa cách lấy IP khách: sau proxy, máy chủ thấy mọi người chung một IP nên giới hạn đăng ký và đăng nhập sẽ chặn nhầm. Chỉ tin IP do đúng proxy của mình gửi.
- [ ] **CDN** (như Cloudflare) phát ảnh thay máy chủ. Không lưu đệm `/api/`.
- [ ] **Giảm dung lượng ảnh**: chỉ tải ảnh của trò đang mở, có cỡ nhỏ cho điện thoại.
- [ ] **Đăng ký và đăng nhập dồn dập**: xếp hàng bước mã hóa mật khẩu, báo khách đang chờ, thử máy nhiều nhân hơn. Không hạ độ mạnh mã hóa.
- [ ] **Máy chủ tính kết quả và giữ chip**: bắt buộc trước khi mở cho người lạ. Chủ dự án đã duyệt. DEV xong 24/12: mọi trò, vòng quay, đổi điểm, sổ cái, khóa ví (`choi.js`, `vi.js`, `socai.js`). Còn lại: chuyển sang LIVE.
  - Xong: Tài Xỉu, Bầu Cua, Xóc Đĩa, Rồng Hổ, Baccarat, Sicbo, Bánh Xe, Keno, Poker, Thả Bi, Rương, Phố Đèn Lồng, Đêm Trung Thu, Thị Trấn Bụi Đỏ, Mỏ Vàng, Rồng Biển, Xưởng Kẹo, khi đã đăng nhập (chỉ DEV). Gửi lại cùng mã ván thì không trừ hai lần.
  - Thêm: Cao Thấp, Xì Dách, Tài Xỉu Hai Nhịp, Thuyền, Kho Báu (lô 4, đã review), trên DEV.
  - Thêm: Bài Cào, Vòng Quay Lộc, Thần Tài, Kho Ngọc, Vườn Trái, Cào Thẻ, Poker Đổi Bài, Leo Tháp (lô 5, đã review), trên DEV. Còn 9 trò: Diều, Tiến Lên, Đếm Lá, Phỏm và 5 trò bắn cá.
  - Thêm: Diều (lô 6, đã review), trên DEV. Sau đó đã chuyển thêm 5 trò bắn cá (kể cả chế độ pháo, đã review). Thêm nữa: Tiến Lên, Đếm Lá, Phỏm (chờ review). Mọi trò đã chuyển, trên DEV.
  - Máy chủ rút nổ hũ cho các trò đã chuyển (ván sắp sẵn của DEV không rút). Đã review.
  - Còn lại: các trò khác. Chuyển hết rồi mới khóa `PUT /api/save` không cho đổi chip; trước lúc đó người chơi vẫn sửa được chip.
  - Khi có chỉnh tỉ lệ (`g/tile.js`), `choi.js` phải đọc cùng mức tỉ lệ. Khách chưa đăng nhập vẫn tính ở trình duyệt.
- [ ] **Mất mạng giữa ván**: tự nối lại, trở về đúng ván, không trừ cược hai lần.
- [ ] **Sao lưu tự động** (`--sao-luu` theo lịch, chép ra máy khác, thử khôi phục), theo dõi lỗi và báo khi máy chủ ngừng, tự chạy lại.
- [ ] **Đo tải trên mạng thật** với `tai/nguoi300.js` (cần sửa để gọi máy chủ ở xa) và điện thoại 4G. Đo lại sau khi có Casino Live. Mốc đề xuất: 95% yêu cầu dưới 300 ms, trang mở dưới 3 giây trên 4G.

## Tài khoản, sự kiện (chủ dự án yêu cầu 23/12/2026, làm trên DEV)
- [x] **Đăng ký**: tên tài khoản, mật khẩu, captcha 5 số tự vẽ (`dangky.js`). Chỉ bật khi chạy `node dev.js`; LIVE chưa có. Khi lên online nên cân nhắc Cloudflare Turnstile vì captcha chữ số chỉ chặn được bot đơn giản.
- [x] **Số điện thoại**: lưu ở bảng `sdt`, chỉ trả về số đã che, luôn là "chưa xác minh".
- [ ] **Gửi OTP xác minh số**: cần chọn nhà gửi tin. Khi có OTP thì mới chặn một số dùng cho nhiều tài khoản.
- [x] **Popup sự kiện và bảng quảng cáo khi đăng nhập** (`g/sukien.js`, trang quản trị mục Sự kiện). Dữ liệu nằm chung danh sách khuyến mãi. Sự kiện mẫu chỉ có ở DEV. Giờ bắt đầu, kết thúc theo giờ của máy chủ: khi lên online phải chạy với `TZ=Asia/Ho_Chi_Minh`.
- [ ] **Cài đặt tài khoản**: ảnh đại diện, lịch sử. Đã có đổi mật khẩu, đăng xuất máy khác, xóa tài khoản.
- [ ] **Bảo mật còn lại** (`docs/phong-thu.md`): người thứ hai duyệt lệnh lớn, gửi cảnh báo về điện thoại, sao lưu tự động, lấy lại mật khẩu.
- [x] **Gộp Casino Live và chống ăn gian** (`live.js`, `soi.js`, `docs/chong-an-gian.md`). Báo cáo quản trị đã cộng chip ở bàn, cược treo và ván đã chốt của Casino Live.

## Cá bắn và nổ hũ trong quản trị (23/12/2026, nhánh `viec-tileca`)
Xong: tỉ lệ chết từng con ở 5 trò bắn cá và hũ cho từng trò (khóa `ca:<trò>:<cá>`, `hu:<trò>` trong `cfg.tile`, logic ở `g/tile.js`, `test/them.test.js`). Còn thiếu:
- Hũ chưa rút ở kết quả do máy chủ tính: Tài Xỉu khi đăng nhập ở DEV (`choi.js`, `dev/choi.js`) và các bàn Casino Live (`live.js`).
- Hũ đang rút ở trình duyệt như mọi trò khác; khi chuyển kết quả lên máy chủ thì chuyển cả hũ, và phát thông báo nổ hũ cho mọi người (nay chỉ người trúng thấy).
- Xì Dách, Tiến Lên, Phỏm không có tỉ lệ cố định: mức gốc dùng để chặn hũ là ước tính 98%, 95%, 95%.

## Làm sau
- Dựng lại 12 bộ symbol và nhân vật theo thứ tự trong `danh-gia-giao-dien.md`; bỏ mắt to, thú bông, tên "Khỉ Tí", "Mèo Mun".
- Trò mới theo `tro-moi.md`.
- Thử trên điện thoại thật: độ mượt và âm thanh.
- Chờ chủ dự án quyết: thuê họa sĩ cho nhân vật và logo; đổi đề tài Xưởng Kẹo; đổi tên Mỏ Vàng Chuột Chũi.

## Hai trang thử riêng (chỉ chủ dự án xem)
LIVE: https://claude.ai/artifact/TvcRmg8DvufUmx6BWTaSUY
DEV: https://claude.ai/artifact/NHCVdFJWrZ6zjuLNbQDY8h
Đóng gói DEV: `node tools/dong-goi-tinh.js [thư-mục]` (mặc định `dist/tinh-dev`, chỉ đóng, không đăng). Chip trong gói do đúng `choi.js` tính, qua máy chủ giả `dev/may-gia.js`: vẫn nằm ở trình duyệt, sửa được, chỉ để thử.
Gói LIVE tĩnh chưa có công cụ: `dang-do/donggoi.sh` cần `goisach.py` không có trong kho.
