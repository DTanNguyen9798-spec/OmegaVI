# Luật phiên cloud (OmegaVI)

## Tạm dừng từ app theo dõi (chủ dự án chốt 23/12/2026)
- Trước mỗi việc mới, và trước mỗi lần merge hoặc push lên `main`, chạy:
  `git fetch -q origin && git ls-tree --name-only origin/main docs/cloud/tam-dung`
- Lệnh in ra `docs/cloud/tam-dung` nghĩa là chủ dự án đang tạm dừng: không bắt đầu việc mới, không merge. Commit và push phần đang dở lên nhánh riêng, báo chủ dự án đã dừng ở đâu, rồi kết thúc phiên. Phiên mới mở mà thấy cờ thì kết thúc ngay.
- Không tự tạo, sửa hay xoá file `tam-dung`, và không chép bản cũ của nó trở lại. Chỉ chủ dự án bấm trong app.

## Điều phối agent (chủ dự án chốt 23/12/2026)
- Việc chia được thì phiên chính làm điều phối, giao cho 2–3 agent phụ chạy song song, nhận kết quả rồi giao tiếp. Quy tắc chia file trong `PLAN.md` vẫn áp dụng.
- Chỉ song song các việc không đụng cùng file; việc đụng xu, số dư hoặc bảo mật làm lần lượt.
- Git do phiên chính chạy. Agent phụ trả về ngắn gọn. Trước khi merge, một agent khác người viết review.
- Việc nhỏ vài bước thì làm thẳng, không gọi agent.

## Tự chạy (chủ dự án chốt 23/12/2026)
- Việc lấy từ `docs/cloud/hang-cho.md` trên `main`, làm từ trên xuống; xong một việc làm ngay việc kế, không chờ hỏi.
- Nhánh làm việc: `claude/omegavi-ban-local-kiayj2`. Commit và push nhánh này sau mỗi bước, khi `node --test` đạt.
- Mỗi lúc một phiên: mở phiên mà nhánh làm việc có commit mới trong 60 phút qua thì có phiên khác đang làm, kết thúc ngay.
- Không tự làm: gộp vào `main` (kể cả hàng chờ và file này), đưa trang lên mạng, tạo tài khoản dịch vụ hay quản trị, tốn tiền, xoá dữ liệu, force push, đụng dự án khác, đụng nhánh `claude/omegavi-dung-hinh`.
- Chỉ dùng chip/điểm: không nạp, rút, đổi thưởng, cược thể thao thật. Hình, tên, âm thanh tự làm, không chép của hãng khác.
- Cần chủ dự án quyết: ghi vào mục "Chờ bạn" của hàng chờ trên nhánh làm việc, rồi làm việc khác.
