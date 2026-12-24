# Chuyển mọi thứ liên quan đến chip lên máy chủ và cơ sở dữ liệu (chủ dự án duyệt 24/12/2026, làm trên DEV)

Lời chủ dự án: chuyển mọi thứ liên quan đến tiền lên máy chủ hay database, giả lập cũng được; giờ chạy DEV, lúc ổn thì chỉ cần thêm IP máy chủ là xong.

Làm theo 7 bước trong `docs/chong-an-gian.md` (nền: `choi.js`, `dev/choi.js`).

## Phạm vi
- Mọi trò trong `config.js`: máy chủ rút kết quả, giữ ván dở, trừ và trả chip trong một giao dịch.
- Điểm, đổi chip, điểm danh, vòng quay, quà, mã khuyến mãi, nổ hũ, hoa hồng, đầu tư mô phỏng, cửa hàng chip mô phỏng.
- Một sổ cái chỉ ghi thêm: mỗi lần chip đổi có một dòng (ai, bao nhiêu, vì sao, số dư sau). Tổng sổ phải khớp ví.
- Bước cuối: khóa `PUT /api/save`, chỉ còn lưu cài đặt.

## Điều phải giữ
- Tỉ lệ trả từng trò như cũ, có test so luật cũ và mới.
- Mọi công cụ DEV vẫn dùng được: Thử kết quả, ép bài, ghế máy, chọn lá sắp ra, máy 5 cấp. Chúng chỉ nối vào máy chủ DEV; LIVE không có.
- Gói DEV tĩnh (không có máy chủ thật) chạy cùng bộ luật đó ở dạng giả lập trong trình duyệt.
- Một chỗ cấu hình cho địa chỉ máy chủ, để lúc đưa lên chỉ đổi cấu hình, không sửa code.

## Tạm chọn trên DEV (chủ dự án đổi được)
- Chip đang có trên DEV giữ nguyên, ghi thành dòng "số dư đầu" trong sổ cái.
- Khách chưa đăng nhập chơi ví riêng, không mang chip vào tài khoản; tài khoản mới nhận quà chào.
