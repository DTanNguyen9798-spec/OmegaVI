# OmegaVI

Sảnh game giải trí chạy trên trình duyệt. Điểm và chip chỉ dùng trong game: không nạp, không rút, không đổi thưởng.

## Chạy thử
1. Tạo tài khoản quản trị (một lần, máy sẽ hỏi mật khẩu): `node server.js --tao-admin <tên>`
2. Chạy: `node server.js`, rồi mở http://localhost:8123 (sảnh) và http://localhost:8123/admin.html (quản trị).

Sao lưu: `node server.js --sao-luu`. Kiểm thử: `node --test`. Cần Node 24 trở lên.

Đừng chạy máy chủ tĩnh khác (như `python -m http.server`) ở thư mục này: nó phát luôn cơ sở dữ liệu trong `data/`.

## Công cụ Dev
`node dev.js`, rồi mở http://localhost:8130/dev: tạo tài khoản thử, cộng trừ chip, sắp sẵn kết quả ván kế. Chỉ chạy trên máy này, dữ liệu riêng ở `data/dev/`. Xem lệnh: `node dev.js --help`.

## Các tệp
- `config.js`: danh sách trò chơi, khuyến mãi mặc định, dùng chung cho sảnh và quản trị.
- `app.js`, `games.js`, `mini.js`, `art.js`, `sym.js` (nhân vật, symbol), `fx.js` (chuyển động), `style.css`: sảnh, trò chơi, hình SVG tự vẽ.
- `g/`: các trò mới, âm thanh (`audio.js`), tài khoản và đồng bộ (`net.js`).
- `admin.html`, `admin.js`, `admin.css`: trang quản trị.
- `server.js`: trang tĩnh, tài khoản, khuyến mãi, quản trị. Dữ liệu ở `data/` (không đưa lên git).

## Giới hạn hiện tại
Khách lưu ở trình duyệt, tài khoản lưu ở máy chủ. Kết quả ván chơi tính ở trình duyệt nên máy chủ không chứng thực được số chip. Chưa có HTTPS, chưa sẵn sàng đưa lên mạng.
