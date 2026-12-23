# Luật phiên cloud (OmegaVI)

## Tạm dừng từ app theo dõi (chủ dự án chốt 23/12/2026)
- Trước mỗi việc mới, và trước mỗi lần merge hoặc push lên `main`, chạy:
  `git fetch -q origin && git ls-tree --name-only origin/main docs/cloud/tam-dung`
- Lệnh in ra `docs/cloud/tam-dung` nghĩa là chủ dự án đang tạm dừng: không bắt đầu việc mới, không merge. Commit và push phần đang dở lên nhánh riêng, báo chủ dự án đã dừng ở đâu, rồi kết thúc phiên. Phiên mới mở mà thấy cờ thì kết thúc ngay.
- Không tự tạo, sửa hay xoá file `tam-dung`, và không chép bản cũ của nó trở lại. Chỉ chủ dự án bấm trong app.
