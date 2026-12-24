# Luật phiên cloud (OmegaVI)

## Tạm dừng từ app theo dõi (chủ dự án chốt 23/12/2026)
- Trước mỗi việc mới, và trước mỗi lần merge hoặc push lên `main`, chạy:
  `git fetch -q origin && git ls-tree --name-only origin/main docs/cloud/tam-dung`
- Lệnh in ra `docs/cloud/tam-dung` nghĩa là chủ dự án đang tạm dừng: không bắt đầu việc mới, không merge. Commit và push phần đang dở lên nhánh riêng, báo chủ dự án đã dừng ở đâu, rồi kết thúc phiên. Phiên mới mở mà thấy cờ thì kết thúc ngay.
- Không tự tạo, sửa hay xoá file `tam-dung`, và không chép bản cũ của nó trở lại. Chỉ chủ dự án bấm trong app.

## Điều phối agent (chủ dự án chốt 23/12/2026)
- Việc chia được thì phiên chính làm điều phối, giao cho càng nhiều agent phụ chạy song song càng tốt (không đụng cùng file), nhận kết quả rồi giao tiếp. Quy tắc chia file trong `PLAN.md` vẫn áp dụng.
- Chỉ song song các việc không đụng cùng file; việc đụng xu, số dư hoặc bảo mật làm lần lượt.
- Git do phiên chính chạy. Agent phụ trả về ngắn gọn. Trước khi merge, một agent khác người viết review.
- Việc nhỏ vài bước thì làm thẳng, không gọi agent.

## Chạy tới khi hết việc (chủ dự án chốt 24/12/2026)
- Một ca đã bắt đầu thì làm liên tục. Xong việc được giao, xong một đợt hay agent phụ trả kết quả đều KHÔNG phải lý do kết thúc: lấy ngay việc kế.
- "Sẵn sàng" còn dưới 4 việc thì nạp thêm (từ `PLAN.md`, `docs/`, `docs/yeu-cau-*.md` so với code). Hết nữa thì quay vòng: soi lỗi bố cục và console, thêm test chỗ thiếu, review code mới gộp, sửa tài liệu lệch code.
- Trước khi kết thúc phải tự kiểm và ghi vào hàng chờ: còn mục nào trong "Sẵn sàng", vì sao từng mục không làm được. Còn một mục làm được thì không được kết thúc.
- Chỉ được dừng khi: thật sự hết việc làm được, chạm hạn mức, có cờ `tam-dung`, hoặc có phiên khác đang làm. Khi dừng phải báo lý do.

## Tự chạy (chủ dự án chốt 23/12/2026)
- Việc lấy từ `docs/cloud/hang-cho.md` trên `main`, làm từ trên xuống; xong một việc làm ngay việc kế, không chờ hỏi.
- Nhánh làm việc: `claude/omegavi-ban-local-kiayj2`. Commit và push nhánh này sau mỗi bước, khi `node --test` đạt.
- Mỗi lúc một phiên: nhánh làm việc có commit mới trong 45 phút (không tính commit bắt đầu bằng "Ban giao") thì có phiên khác đang làm, kết thúc ngay.
- Không tự làm: gộp vào `main` (kể cả hàng chờ và file này), đưa trang lên mạng, tạo tài khoản dịch vụ hay quản trị, tốn tiền, xoá dữ liệu, force push, đụng dự án khác, đụng nhánh `claude/omegavi-dung-hinh`.
- Chỉ dùng chip/điểm: không nạp, rút, đổi thưởng, cược thể thao thật. Hình, tên, âm thanh tự làm, không chép của hãng khác.
- Cần chủ dự án quyết: ghi vào mục "Chờ bạn" của hàng chờ trên nhánh làm việc, rồi làm việc khác.
- Ca hằng ngày: từ 17:00 đến sáng hôm sau (giờ Việt Nam). Trước hàng chờ, làm nốt việc máy bàn giao: nhánh `ban-giao/*` (đọc commit "Ban giao" để biết còn dở gì).
- Được tự quyết các lựa chọn kỹ thuật; mỗi lựa chọn ghi một dòng vào "Đã tự chọn" của hàng chờ để chủ dự án review sáng hôm sau.
- Code đụng xu, số dư, tỉ lệ trả được tự sửa (chủ dự án chốt 23/12/2026): review bằng agent Opus, ghi vào "Đã tự chọn" để chủ dự án review. Vẫn chỉ chip/điểm: không tiền thật.

## Báo đang làm gì (chủ dự án yêu cầu 23/12/2026)
- App theo dõi trên máy chủ dự án đọc nhánh `claude/trang-thai`. Phiên chính (không phải agent phụ) chạy:
  `bash <(git show origin/main:docs/cloud/trang-thai.sh) <ten-phien> <dang-lam|xong|dung> "<việc>"`
- Lúc bắt đầu một việc: `dang-lam`. Xong hoặc bỏ việc đó: `xong`. Trước khi kết thúc phiên: `dung`, kèm lý do.
- `<ten-phien>` giữ nguyên cả phiên, ngắn, không dấu (vd. `dem-2312`). `<việc>` một câu tiếng Việt, **không** ghi tên, số điện thoại người chơi, khoá hay mật khẩu.
- Script lỗi thì bỏ qua, làm việc tiếp. Không tạo PR cho nhánh `claude/trang-thai`, không xoá nó.
