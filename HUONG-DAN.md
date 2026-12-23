# Hướng dẫn chạy OmegaVI

Dành cho máy Windows, thư mục `D:\Code\OMEGAVI`. Cần Node 24 trở lên (gõ `node -v` để xem).

## 1. Lấy bản mới nhất
Mở PowerShell:
```
cd D:\Code\OMEGAVI
git fetch origin
git switch claude/omegavi-ban-local-kiayj2
git pull
```
Nếu Git báo có tệp sửa dở, đừng xóa: chụp thông báo lại rồi hỏi.

## 2. Tạo tài khoản quản trị (chỉ làm một lần)
```
node server.js --tao-admin quantri
```
Máy hỏi mật khẩu, ít nhất 10 ký tự. Quên mật khẩu thì chạy lại lệnh này để đặt lại.

## 3. Chạy game
```
node server.js
```
Giữ cửa sổ này mở, rồi vào:
- Sảnh game: http://localhost:8123
- Quản trị: http://localhost:8123/admin.html

Tắt game: bấm `Ctrl + C` trong cửa sổ đó.

Vài trò mới ở sảnh:
- **Vòng Quay Lộc:** chọn mức, bấm **Quay**.
- **Poker Đổi Bài:** bấm **Chia bài**, chạm lá muốn giữ, rồi bấm **Đổi**.
- **Leo Tháp:** chọn độ khó, bấm **Vào tháp**, chọn ô từng tầng. Bấm **Dừng, lấy** để nhận thưởng.
- **Cào Thẻ:** bấm **Mua thẻ**, rồi cào hoặc bấm **Mở hết**.
- **Vườn Trái Ngọt:** chọn mức, bấm **Quay**. Chạm vào vườn để xem kết quả ngay.

## 4. Trang quản trị làm được gì
- **Tổng quan:** số liệu chung.
- **Sự kiện:** thêm, sửa, tắt khuyến mãi và mã quà.
- **Trò chơi:** đề xuất, tạm đóng hoặc mở lại từng trò.
- **Người chơi:** khóa, cộng trừ chip (phải ghi lý do, có nhật ký).
- **Tỉ lệ trả thưởng, Cá bắn, Nổ hũ:** chỉnh mức trả.
- **Tài khoản máy, Đổi thưởng, Quảng cáo:** quản lý máy chơi tự động, món đổi và quảng cáo.
- **Báo cáo, Nghi vấn, Nhật ký:** đối chiếu sổ, dấu hiệu lạ, thao tác quản trị.

## 5. Sao lưu
```
node server.js --sao-luu
```
Bản sao nằm trong `data\sao-luu`. Chép nó sang ổ khác hoặc USB. Thư mục `data` không lên GitHub, nên mất máy là mất dữ liệu nếu chưa chép.

## 6. Công cụ Dev (để thử trò)
```
node dev.js
```
Muốn vào trang quản trị của bản Dev (http://localhost:8130/admin.html), tạo tài khoản một lần bằng `node dev.js tao-admin chu`. Tài khoản tạo ở mục 2 chỉ dùng cho bản thật.

Mở http://localhost:8130/dev. Ở đây tạo tài khoản thử, cộng trừ chip, chọn sẵn kết quả ván kế. Dữ liệu thử nằm riêng, không đụng người chơi thật.

Các việc đó cũng làm được bằng dòng lệnh, xem `node dev.js --help`.

## 7. Hình 3D
Mỗi trò có một thư mục ở `assets/generated/<tên trò>/lop`. Mỗi tệp `.webp` là một lớp chuyển động. Cách dựng lại hình: xem `assets/generated/nguon/README.md`.

Hình bên trong trò (chip, mặt bàn, biểu tượng) nằm ở `assets/generated/trong/lop`, hình giao diện ở `assets/generated/giaodien/lop`.

Máy yếu hoặc chóng mặt: vào Tính năng, bật **Giảm chuyển động**. Máy nào đã tắt hiệu ứng trong cài đặt hệ thống thì game tự bật sẵn mục này.

## Ngôn ngữ
Mặc định là tiếng Việt. Vào Tính năng, mục **Ngôn ngữ**, chọn English. Từ điển nằm ở `g/en.js`, mỗi dòng một câu; thêm chữ mới vào game thì thêm một dòng ở đó. Trang quản trị chỉ có tiếng Việt.

## 8. Gặp lỗi
- **Cổng 8123 đang bận:** đã có một cửa sổ khác đang chạy game, tắt nó đi.
- **Vào trang không thấy hình mới:** bấm `Ctrl + F5`.
- **Kiểm tra toàn bộ:** `node --test`, dòng `fail 0` là ổn.

Điểm và chip chỉ để chơi trong game: không nạp, không rút, không đổi thưởng.

## Trò đề xuất

Vào trang quản trị, mục **Trò chơi**: bấm **Đề xuất** ở tối đa 8 trò. Các trò này hiện trên banner (bấm chấm nhỏ để chọn) và ở mục Đề xuất của sảnh. Cột **Số ván** xếp trò được chơi nhiều nhất lên đầu, chỉ tính người có tài khoản.
