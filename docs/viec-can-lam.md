# Việc cần làm

Lưu lúc 10:15 ngày 23/12/2026 (giờ Việt Nam). Hạn dự án: 3/1/2027. Nhánh làm việc: `claude/omegavi-ban-local-kiayj2`. Bản cloud là bản chính; `D:\Code\OMEGAVI` trên máy chủ dự án là bản cũ, không sửa.

## Cách làm việc chủ dự án muốn
- Tự chọn việc và làm, chia nhiều agent chạy song song, trả lời tiếng Việt ngắn gọn.
- Phong cách cho người lớn: tả thực, sang, ngầu, kỹ xảo điện ảnh; không hoạt hình con nít. Chuyển động nhanh và sôi động hơn.
- Có dữ kiện phân tích trang tham khảo rồi mới dựng hình. Hình phải tự làm, không lấy hình của trang đó. Trên trang đó chỉ xem, không cược.
- Máy chủ dự án: dùng để dựng hình được, trừ khoảng 11h và 17h thì chuyển về cloud. Không bật cửa sổ, không chiếm chuột.
- Chip vui: không nạp tiền, không đổi ra tiền hay quà có giá trị thật. Tỉ lệ áp chung cho mọi người. Trên LIVE không dựng suýt trúng hay thắng giả, tài khoản máy phải ghi "Máy".

## Đã xong
- Tính năng bắn cá (cẩm nang, khóa, tự bắn, kỹ năng, bốn góc súng), bàn Rồng Hổ và Baccarat mới, xúc xắc lăn thật, hành động và kỹ xảo cho mọi trò, màn Xem thử ghi MINH HỌA.
- DEV: kịch bản suýt trúng cho 21 trò, nút "Thử kết quả" ngay trong trò, lặp lại mỗi ván, cộng chip thử. Tiến Lên, Phỏm, Mẻ Lưới, Kho Báu, Xóc Đĩa chưa có kịch bản "suýt" riêng.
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

## Làm sau
- Dựng lại 12 bộ symbol và nhân vật theo thứ tự trong `danh-gia-giao-dien.md`; bỏ mắt to, thú bông, tên "Khỉ Tí", "Mèo Mun".
- Trò mới theo `tro-moi.md`.
- Thử trên điện thoại thật: độ mượt và âm thanh.
- Chờ chủ dự án quyết: thuê họa sĩ cho nhân vật và logo; đổi đề tài Xưởng Kẹo; đổi tên Mỏ Vàng Chuột Chũi.

## Hai trang thử riêng (chỉ chủ dự án xem)
LIVE: https://claude.ai/artifact/TvcRmg8DvufUmx6BWTaSUY
DEV: https://claude.ai/artifact/NHCVdFJWrZ6zjuLNbQDY8h
Đóng gói bằng `dang-do/donggoi.sh` (chép cùng goi.py, thugoi.js, thudev.js vào thư mục tạm, sửa đường dẫn trong goi.py cho đúng).
