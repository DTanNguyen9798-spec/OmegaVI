# Mã giới thiệu, cấp bậc, hoa hồng bằng chip (chủ dự án yêu cầu 24/12/2026; làm trên DEV trước)

Lời chủ dự án: tạo tài khoản có thêm mã giới thiệu; phân tích chuyên sâu mô hình quản lý đa cấp, giới thiệu theo từng khách; cấp bậc cho từng thành viên; chi hoa hồng bằng chip theo cấp bậc, thưởng doanh số và thưởng quản lý; ăn % trên từng người chơi dùng chip hoặc nhận chip; trang quản trị cho mô hình này.

## Điều giữ khi thiết kế
- Chip chỉ để chơi: không bán, không đổi ra tiền, hoa hồng không quy ra tiền. Gắn với tiền thật thì có rủi ro pháp lý (đa cấp, cờ bạc).
- Máy chủ tính hoa hồng từ sổ của máy chủ, không tin số trình duyệt gửi lên. Trừ Casino Live (và Tài Xỉu DEV), ván chơi đang tính ở trình duyệt nên phải nói rõ nguồn số nào tin được.
- Chặn tự giới thiệu, vòng lặp, tài khoản ảo cày hoa hồng; tổng chi ra có trần để chip không phình vô hạn.
