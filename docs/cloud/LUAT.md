# Luật phiên cloud (OmegaVI)

## Tạm dừng từ app theo dõi (chủ dự án chốt 23/12/2026)
- Trước mỗi việc mới, và trước mỗi lần merge hoặc push lên `main`, chạy:
  `git fetch -q origin && git ls-tree --name-only origin/main docs/cloud/tam-dung`
- Lệnh in ra `docs/cloud/tam-dung` nghĩa là chủ dự án đang tạm dừng: không bắt đầu việc mới, không merge. Commit và push phần đang dở lên nhánh riêng, báo chủ dự án đã dừng ở đâu, rồi kết thúc phiên. Phiên mới mở mà thấy cờ thì kết thúc ngay.
- Không tự tạo, sửa hay xoá file `tam-dung`, và không chép bản cũ của nó trở lại. Chỉ chủ dự án bấm trong app.

## Điều phối agent (chủ dự án chốt 23/12/2026)
- Việc chia được thì phiên chính làm điều phối, giao cho 2–3 agent phụ chạy song song, nhận kết quả rồi giao tiếp. Quy tắc model và agent trong `CLAUDE.md` vẫn áp dụng.
- Chỉ song song các việc không đụng cùng file; việc đụng xu, số dư hoặc bảo mật làm lần lượt.
- Git do phiên chính chạy. Agent phụ trả về ngắn gọn. Trước khi merge, một agent khác người viết review.
- Việc nhỏ vài bước thì làm thẳng, không gọi agent.
