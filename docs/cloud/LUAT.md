# Luật phiên cloud (OmegaVI)

## Ưu tiên tiết kiệm token (chủ dự án chốt 02/01/2027, thay cho mọi mục khác về số agent)
- Tiết kiệm token càng nhiều càng tốt; không cần làm nhanh, chậm mà tiết kiệm.
- Ưu tiên agent Haiku rồi Sonnet. Opus chỉ dùng một lượt soát cuối cho phần đụng chip.
- Ít agent, mỗi agent một mảng rõ ràng; không chạy nhiều agent chỉ để nhanh. Việc nhỏ thì làm thẳng.

## Tạm dừng từ app theo dõi (chủ dự án chốt 23/12/2026)
- Trước mỗi việc mới, và trước mỗi lần merge hoặc push lên `main`, chạy:
  `git fetch -q origin && git ls-tree --name-only origin/main docs/cloud/tam-dung`
- Lệnh in ra `docs/cloud/tam-dung` nghĩa là chủ dự án đang tạm dừng: không bắt đầu việc mới, không merge. Commit và push phần đang dở lên nhánh riêng, báo chủ dự án đã dừng ở đâu, rồi kết thúc phiên. Phiên mới mở mà thấy cờ thì kết thúc ngay.
- Không tự tạo, sửa hay xoá file `tam-dung`, và không chép bản cũ của nó trở lại. Chỉ chủ dự án bấm trong app.

## Giai đoạn chỉ làm DEV (chủ dự án chốt 01/01/2027)
- Không kiểm gói LIVE, không đóng gói LIVE, không tốn lượt so LIVE với `main`. Làm trên DEV ổn hết rồi mới bắt đầu lên LIVE; khi đó mới bỏ những gì không được phép và kiểm một lần.
- Thứ chỉ dành cho DEV vẫn bọc `/*{DEV*/ ... /*LIVE:}*/` hoặc để trong `dev/` như cũ, để lúc lên LIVE còn biết mà bỏ.
- Mục này thay cho mọi chỗ khác trong tài liệu đòi kiểm LIVE ở từng việc.

## Luật hình chuyển động (chủ dự án chốt 01/01/2027)
- Mỗi loài (cá, chim, máy bay, xe, boss) ít nhất 20 đến 30 khung chuyển động thật. Hình chủ dự án gửi chưa đủ khung thì vẽ thêm khung dựa vào chính hình đó; không bê nguyên một tấm vào, không chép lặp một khung cho đủ số.
- Boss lớn và trùm phải nhiều khung hơn: vòng di chuyển ít nhất 48, trúng đòn 20, hạ hoặc nổ 30 (chủ dự án nhắc 01/01/2027; con số do Claude chọn).
- Hình đại diện bàn, phòng: hình động, ít nhất 10 đến 15 khung.
- Đầu, chân, cánh, vây, đuôi, xích, cánh quạt phải cử động riêng; không chỉ trượt, xoay hay uốn cả tấm.
- Ưu tiên hình chủ dự án gửi, chia theo chủ đề từng trò. Loài mới phải có trong bảng hệ số của trò đó.
- Bảng luật và hệ số nằm sau một nút nhỏ, bấm mở, bấm tắt. Bản DEV không để đoạn chú thích dài dưới bàn; lên LIVE mới bổ sung phần chi tiết cho người chơi.

## Điều phối agent (chủ dự án chốt 23/12/2026)
- Việc chia được thì phiên chính làm điều phối, giao cho càng nhiều agent phụ chạy song song càng tốt (không đụng cùng file), nhận kết quả rồi giao tiếp. Quy tắc chia file trong `PLAN.md` vẫn áp dụng.
- Chỉ song song các việc không đụng cùng file; việc đụng xu, số dư hoặc bảo mật làm lần lượt.
- Git do phiên chính chạy. Agent phụ trả về ngắn gọn. Trước khi merge, một agent khác người viết review.
- Việc nhỏ vài bước thì làm thẳng, không gọi agent.

## Chạy tới khi hết việc (chủ dự án chốt 24/12/2026)
Một ca đã bắt đầu thì làm liên tục, bất kể ngày hay đêm.

**Số agent phụ (chủ dự án chốt 24/12/2026).** Đến hết ngày 03/01/2027: càng nhiều càng tốt, từ 12 agent cùng lúc trở lên khi đủ việc không đụng cùng file; con số tối đa ghi ở mục khác trong file này không áp dụng. Từ 04/01/2027: tối đa 4 agent cùng lúc.

**Điều phối phải nhìn trước (chủ dự án chốt 24/12/2026).** Lúc mở ca, và mỗi khi một việc hay một agent xong, phiên điều phối phân tích lại:
- Việc hiện tại: đang dở, đang chờ, bị chặn, lỗi còn mở.
- Việc tương lai: phần chưa làm trong kế hoạch và yêu cầu, rủi ro, việc sẽ phát sinh sau các việc đang làm.
- Ghi vào hàng chờ theo thứ tự ưu tiên, luôn giữ ít nhất 4 việc sẵn sàng, rồi giao ngay cho agent rảnh. Không đợi hàng trống mới nghĩ.

**Không phải lý do dừng:** xong việc được giao; xong một đợt hay một PR; agent phụ đã trả kết quả; "Sẵn sàng" trống; trời đã sáng; hết giờ của ca; việc còn lại lớn hoặc khó; còn câu chờ chủ dự án.

**Hết việc trong "Sẵn sàng" thì làm lần lượt, có việc nào làm ngay việc đó rồi quay lại đầu:**
1. Test đỏ, PR hoặc nhánh còn dở, nhánh máy bàn giao.
2. Nạp thêm việc: so kế hoạch và tài liệu yêu cầu trong `docs/` với code, lấy phần chưa làm.
3. Chạy toàn bộ test và thử giao diện ở điện thoại dọc, điện thoại ngang, máy tính; sửa lỗi bố cục, lỗi console.
4. Agent khác người viết review code mới gộp để tìm lỗi, nhất là tiền/chip, đăng nhập, phân quyền, dữ liệu cá nhân.
5. Thêm test chỗ thiếu; sửa tài liệu lệch code.

**Trước khi ghi `dung`** phải viết vào sổ hoặc hàng chờ: đã làm từng bước 1-5 ra sao, còn việc nào và vì sao không làm được. Thiếu phần này hoặc còn một việc làm được thì không được dừng. Không bịa việc vô ích, không đổi qua đổi lại để cho có.

**Chỉ được dừng khi:** đã đi hết 1-5 mà không ra việc; chạm hạn mức (hẹn chạy lại nếu có công cụ); có cờ `tam-dung`; hoặc phiên khác đang làm (chỉ xét lúc mở phiên).

**Báo còn sống (chủ dự án chốt 24/12/2026):** ít nhất 10 phút một lần ghi trạng thái `dang-lam`, kể cả khi đang chờ agent hay chạy test dài (ghi trước khi chạy lệnh dài), và push phần đã đạt. Quá 25 phút không có dấu hiệu thì ca khác được vào thay.

## Tự chạy (chủ dự án chốt 23/12/2026)
- Việc lấy từ `docs/cloud/hang-cho.md` trên `main`, làm từ trên xuống; xong một việc làm ngay việc kế, không chờ hỏi. Việc đã ghi "Đã xong" trên nhánh làm việc thì bỏ qua.
- Nhánh làm việc: `claude/omegavi-ban-local-kiayj2`. Commit và push nhánh này sau mỗi bước, khi `node --test` đạt.
- Mỗi lúc một phiên: nhánh làm việc có commit mới trong 25 phút (không tính commit bắt đầu bằng "Ban giao") thì có phiên khác đang làm, kết thúc ngay.
- Không tự làm: gộp vào `main` (kể cả hàng chờ và file này), đưa trang lên mạng, tạo tài khoản dịch vụ hay quản trị, tốn tiền, xoá dữ liệu, force push, đụng dự án khác, đụng nhánh `claude/omegavi-dung-hinh`.
- Chỉ dùng chip/điểm: không nạp, rút, đổi thưởng, cược thể thao thật. Hình, tên, âm thanh tự làm, không chép của hãng khác.
- Cần chủ dự án quyết: ghi vào mục "Chờ bạn" của hàng chờ trên nhánh làm việc, rồi làm việc khác.
- Lịch ghi giờ mở ca, không phải giờ kết thúc. Trước hàng chờ, làm nốt việc máy bàn giao: nhánh `ban-giao/*` (đọc commit "Ban giao" để biết còn dở gì).
- Được tự quyết các lựa chọn kỹ thuật; mỗi lựa chọn ghi một dòng vào "Đã tự chọn" của hàng chờ để chủ dự án review sáng hôm sau.
- Code đụng xu, số dư, tỉ lệ trả được tự sửa (chủ dự án chốt 23/12/2026): review bằng agent Opus, ghi vào "Đã tự chọn" để chủ dự án review. Vẫn chỉ chip/điểm: không tiền thật.

## Báo đang làm gì (chủ dự án yêu cầu 23/12/2026)
- App theo dõi trên máy chủ dự án đọc nhánh `claude/trang-thai`. Phiên chính (không phải agent phụ) chạy:
  `bash <(git show origin/main:docs/cloud/trang-thai.sh) <ten-phien> <dang-lam|xong|dung> "<việc>"`
- Lúc bắt đầu một việc: `dang-lam`. Xong hoặc bỏ việc đó: `xong`. Trước khi kết thúc phiên: `dung`, kèm lý do.
- `<ten-phien>` giữ nguyên cả phiên, ngắn, không dấu (vd. `dem-2312`). `<việc>` một câu tiếng Việt, **không** ghi tên, số điện thoại người chơi, khoá hay mật khẩu.
- Script lỗi thì bỏ qua, làm việc tiếp. Không tạo PR cho nhánh `claude/trang-thai`, không xoá nó.
