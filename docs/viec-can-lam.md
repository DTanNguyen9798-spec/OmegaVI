# Việc cần làm

Cập nhật 31/12/2026. Hạn dự án: 3/1/2027. Nhánh đang dùng: `claude/dazzling-euler-cddpgz`. Bản cloud là bản chính; `D:\Code\OMEGAVI` trên máy chủ dự án là bản cũ, không sửa.

## Hiện trạng (31/12/2026) — đọc mục này trước
- **Việc đang làm và việc kế tiếp** ghi ở `docs/cloud/hang-cho.md` (mục "Hiện trạng 31/12"). Phiên nào đang chạy: nhánh `claude/trang-thai`. Luật: `docs/cloud/LUAT.md`.
- **Nhánh:** `claude/omegavi-ban-local-kiayj2` là nhánh cũ, đã nằm trọn trong `main`. Nhánh đang dùng đi trước `main`, chưa gộp.
- **Số trò** (`config.js`): 47 mục; bản LIVE 45, còn Vùng Trời Thép và Chiến Trường Thép chỉ có ở DEV. DEV còn có phòng chung Texas Hold'em (không nằm trong 47). Đang làm thêm Xạ Thần (chỉ DEV, chưa commit).
- **Đã làm trên nhánh, chỉ DEV:** điện thoại cùng wifi (`node dev.js --dienthoai`), cược ảo mô phỏng dày hơn và nút "Máy đoán", hình mới chủ dự án gửi, bàn bầu dục cho 9 trò bài, sảnh chính mới.
- **Phong cách hiện tại:** cho người lớn, tả thực, sang, ngầu; hình chủ dự án tự tạo đang thay dần hình vẽ SVG cũ. Trước khi lên LIVE phải rà quyền dùng hình (`docs/nhat-ky-quyet-dinh.md`).
- **DEV:** mọi trò (45 tính tới 25/12) do máy chủ rút kết quả và giữ chip khi đã đăng nhập; ví đã khóa, có sổ cái. `node dev.js angian maychu` ngày 24/12: 152 CHẶN, 0 LỌT.
- **LIVE:** đã có mã máy chủ giữ chip sau cờ `MAY_CHU_GIU_CHIP`, mặc định tắt (`live-may-chu-giu-chip.md`). Cờ tắt thì tài khoản vẫn tự ghi được chip qua `PUT /api/save` (thử 24/12: 9 tỷ). Chưa mở cho người lạ.
- **Chờ chủ dự án:** mục "Chờ bạn" trong hàng chờ.
- **Máy chủ dự án:** phiên Local dựng hình đẩy lên `claude/dung-hinh-local`; việc còn lại ở `docs/tham-khao/viec-do.md`, đặc tả ở `docs/tham-khao/dac-ta/`. Nhắn "sắp off" thì phiên đó commit, push và chép đặc tả. Lúc 23/12 phiên này để Bypass permissions, nhắc chủ dự án đổi lại khi xong.
- **WinAZ:** chỉ xem ở phiên Local. Ô xác minh do chủ dự án tự bấm.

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
- Đo tải `node tai/nguoi300.js`: 300 người lưu ví và đồng bộ, p99 5 đến 6 ms, không lỗi (đo trên localhost). Riêng đăng ký dồn dập còn chậm, xem mục dưới.

## Bảy việc lớn ghi ngày 23/12: tới đâu
1. **Cá kiểu mới cho 5 trò:** đã ghép vào game, cả năm trò đang mở. Còn: thử điện thoại thật; chủ dự án chọn nhịp bắn chung.
2. **Chống ăn gian:** có công cụ thử (`dev/angian.js`), bộ soi (`soi.js`), `docs/chong-an-gian.md`. DEV đã khóa ví. Còn: đưa sang LIVE.
3. **Thông báo nổ hũ:** xong. DEV báo cả phòng; LIVE chỉ máy chủ phát được (`test/nohu.test.js`).
4. **Quản trị chuyên nghiệp:** xong phần chính (`quantri.js`, `phongthu.js`): cộng, trừ, chuyển có nhật ký, khóa tài khoản, tỉ lệ từng trò, tài khoản máy (LIVE ghi "Máy"), báo cáo tách người và máy, đổi điểm, vai trò.
5. **Quảng cáo đối tác:** xong. Có nhãn, đếm hiện và bấm, tính tiền theo đơn giá, báo cáo (`g/quangcao.js`, `quantri.js`).
6. **Casino Live:** xong năm bàn chung, máy chủ giữ kết quả và chip (`live.js`). Nhà cung cấp ngoài: đang tắt, cần hợp đồng và khóa của họ (`docs/cong-casino.md`).
7. **Sửa giao diện:** đã soi mọi trò bản DEV ở ba cỡ màn hình ngày 24/12. Lỗi Cao Thấp hiện x0.00 đã hết trong mã.

Hai bản vá trong `docs/dang-do/` (`chong-an-gian.patch`, `sua-giao-dien.patch`) đã cũ, không áp được nữa, đừng dùng.

## Tối ưu khi lên online
Mục tiêu: khách vào nhanh, chơi không khựng, không mất chip. Làm theo thứ tự, xong thì đánh dấu.
- [x] **Nén và bộ nhớ đệm** (`phatTep` trong `server.js`, chỉ chạy ở LIVE). Chữ nén br hoặc gzip; vào lại mà tệp chưa đổi thì trả 304. Ảnh dùng lại 1 giờ, nên thay ảnh cùng tên có thể chậm tối đa 1 giờ mới hiện. Đo ở commit 090263a: trang chủ cùng JS, CSS (36 tệp, chưa tính ảnh) từ 610 KB còn 213 KB, lần vào sau 0 KB nội dung.
- [ ] **HTTPS và tên miền**: chưa có máy chủ, tên miền. Mã đã sẵn: `HTTPS=1`, `TEN_MIEN=<tên miền>`, và `PROXY=1` để tính đúng IP từng khách khi proxy ở cùng máy.
- [ ] **CDN** (như Cloudflare) phát ảnh thay máy chủ. Không lưu đệm `/api/`.
- [ ] **Giảm dung lượng ảnh**: chỉ tải ảnh của trò đang mở. Cỡ nhỏ cho điện thoại đã có ở sảnh và bắn cá.
- [x] **Đăng ký và đăng nhập dồn dập**: đã xếp hàng bước mã hóa mật khẩu, đăng nhập đi trước đăng ký, không hạ độ mạnh mã hóa. Hàng quá dài thì báo đợi vài giây rồi thử lại. Thử 300 người đăng ký cùng lúc ngày 24/12: vào được hết, chờ lâu nhất 18,8 giây. Muốn nhanh hơn thì cần máy nhiều nhân hơn.
- [ ] **Máy chủ tính kết quả và giữ chip**: bắt buộc trước khi mở cho người lạ. Chủ dự án đã duyệt.
  - Xong trên DEV: mọi trò, nổ hũ, vòng quay, đổi điểm, sổ cái, khóa ví (`choi.js`, `vi.js`, `socai.js`, `test/choi.test.js`, `test/vi.test.js`). Gửi lại cùng mã ván thì không trừ hai lần. Quản trị chỉnh tỉ lệ thì máy chủ dùng cùng mức.
  - LIVE: mã đã xong, cờ tắt. Còn lại: diễn tập trên bản chép dữ liệu thật rồi bật. Khách chưa đăng nhập vẫn tính ở trình duyệt, ví riêng.
- [ ] **Mất mạng giữa ván**: xong trên DEV (`test/noilai.test.js`): tự nối lại, trở về đúng ván, không trừ cược hai lần. LIVE có khi bật máy chủ giữ chip.
- [ ] **Sao lưu tự động**: mã đã có (`saoluu.js`, mỗi bản được mở thử), đang tắt, chờ chủ dự án bật `SAO_LUU_GIO=24`. Tự chạy lại: có tệp mẫu `docs/omegavi.service`. Báo khi máy chủ ngừng: có địa chỉ `/api/suckhoe`, cần khai với một dịch vụ gọi thử. Chép thêm sang thư mục thứ hai: `SAO_LUU_THU_HAI` (tắt sẵn). Còn thiếu: trỏ nó ra ổ ngoài máy.
- [ ] **Đo tải trên mạng thật** với `tai/nguoi300.js` (cần sửa để gọi máy chủ ở xa) và điện thoại 4G. Đo lại sau khi có Casino Live. Mốc đề xuất: 95% yêu cầu dưới 300 ms, trang mở dưới 3 giây trên 4G.

## Tài khoản, sự kiện (chủ dự án yêu cầu 23/12/2026, làm trên DEV)
- [x] **Đăng ký**: tên tài khoản, mật khẩu, captcha 5 số tự vẽ (`dangky.js`, `captcha.js`). DEV luôn hỏi; LIVE chỉ hỏi khi đăng ký dồn dập (`CAPTCHA_DANG_KY`, mặc định bật). Khi lên online nên cân nhắc Cloudflare Turnstile vì captcha chữ số chỉ chặn được bot đơn giản.
- [x] **Số điện thoại**: lưu ở bảng `sdt`, chỉ trả về số đã che, luôn là "chưa xác minh".
- [ ] **Gửi OTP xác minh số**: DEV có khung cho người nhận khuyến mãi nạp (`xacminhkm.js`, `guima.js`, mặc định tắt). Nhà gửi tin do chủ dự án chọn khi lên LIVE (chốt 26/12). Khi có OTP thì mới chặn một số dùng cho nhiều tài khoản.
- [x] **Popup sự kiện và bảng quảng cáo khi đăng nhập** (`g/sukien.js`, trang quản trị mục Sự kiện). Dữ liệu nằm chung danh sách khuyến mãi. Sự kiện mẫu chỉ có ở DEV. Giờ bắt đầu, kết thúc theo giờ của máy chủ: khi lên online phải chạy với `TZ=Asia/Ho_Chi_Minh`.
- [x] **Cài đặt tài khoản**: đã có lịch sử ván (mục Tính năng), ảnh đại diện (15 hình có sẵn), đổi mật khẩu, đăng xuất máy khác, xóa tài khoản.
- [ ] **Bảo mật còn lại** (`docs/phong-thu.md`). Xong trên DEV: người thứ hai duyệt lệnh lớn, lấy lại mật khẩu (LIVE mới có mã khôi phục). Có mã nhưng đang tắt: gửi cảnh báo ra ngoài (`CANH_BAO_URL`), sao lưu tự động. Còn: đưa phần DEV sang LIVE.
- [x] **Gộp Casino Live và chống ăn gian** (`live.js`, `soi.js`, `docs/chong-an-gian.md`). Báo cáo quản trị đã cộng chip ở bàn, cược treo và ván đã chốt của Casino Live.

## Cá bắn và nổ hũ trong quản trị (23/12/2026, nhánh `viec-tileca`)
Xong: tỉ lệ chết từng con ở 6 trò bắn cá và hũ cho từng trò (khóa `ca:<trò>:<cá>`, `hu:<trò>` trong `cfg.tile`, logic ở `g/tile.js`, `test/them.test.js`). Còn thiếu:
- Hũ ở Casino Live (`live.js`): DEV đã rút, LIVE chưa. Các trò khác trên DEV đã do máy chủ rút (`choi.js`); LIVE vẫn rút ở trình duyệt.
- Hũ Tiến Lên, Đếm Lá, Sâm Lốc, Liêng, Mậu Binh đang khóa (`CAM_HU` trong `g/tile.js`).
- Xì Dách, Tiến Lên, Đếm Lá, Phỏm, Liêng, Mậu Binh không có tỉ lệ cố định: mức gốc dùng để chặn hũ là ước tính 96,3%, 95%, 98%, 95%, 95%, 97%.

## Làm sau

- [ ] **Khi đưa Boss Lớn lên LIVE** (chốt 01/01/2027): ghi ngay trên sân hai câu "Máu thấp không dễ hạ hơn" và "gồm máy của nhà" (cạnh số súng). Bản DEV không ghi trên sân; bảng Luật đã có.
- Dựng lại 12 bộ symbol và nhân vật theo thứ tự trong `danh-gia-giao-dien.md`; bỏ mắt to, thú bông. (Tên "Khỉ Tí", "Mèo Mun" đã bỏ.)
- Trò mới theo `tro-moi.md`. 15 trò làm trước đã đủ.
- Thử trên điện thoại thật: độ mượt và âm thanh.
- Đã quyết: nhân vật Bụi Đỏ, Mỏ Vàng, Xưởng Kẹo thay bằng vật chủ đề (25/12, đã làm); tên Mỏ Vàng Chuột Chũi giữ nguyên (26/12).
- Chờ chủ dự án quyết: nhịp bắn cá chung; có thuê họa sĩ vẽ logo không.

## Hai trang thử riêng (chỉ chủ dự án xem)
LIVE: https://claude.ai/artifact/TvcRmg8DvufUmx6BWTaSUY
DEV: https://claude.ai/artifact/NHCVdFJWrZ6zjuLNbQDY8h
Đóng gói DEV: `node tools/dong-goi-tinh.js [thư-mục]` (mặc định `dist/tinh-dev`, chỉ đóng, không đăng). Chip trong gói do đúng `choi.js` tính, qua máy chủ giả `dev/may-gia.js`: vẫn nằm ở trình duyệt, sửa được, chỉ để thử.
Gói LIVE tĩnh chưa có công cụ: `dang-do/donggoi.sh` cần `goisach.py` không có trong kho.

- **Trước khi lên LIVE (ghi 02/01/2027):** khung jackpot sảnh bản DEV đã bỏ chữ "mô phỏng" theo yêu cầu chủ dự án. Số đó là số giả (dev/mophong-web.js, chỉ DEV). Nếu đưa lên LIVE thì phải ghi lại chữ "mô phỏng", không được hiện số giả như hũ thật.
- **Trước khi lên LIVE, Boss Lớn:** bảng luật phải ghi lại rằng tỉ lệ trả thực tế thấp hơn 95,5% (đạn tới boss đã hạ thì mất); số ở icon con mắt đang cộng cả máy, phải ghi rõ hoặc chỉ đếm người.
