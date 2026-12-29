# Điều khiển máy chủ

**Mở:** nhấp đúp `may-chu\dieu-khien.bat`, hoặc chạy `node may-chu\dieu-khien.js`. Trang mở ở `127.0.0.1:8190`, chỉ máy này vào được. Địa chỉ in trong cửa sổ có mã truy cập, mỗi lần mở một mã khác: đừng gửi cho ai.

Đóng cửa sổ công cụ thì trang điều khiển và lịch sao lưu tự động dừng. Máy chủ game vẫn chạy; mở lại công cụ là thấy lại nó.

## Làm được gì
- **Bật, Tắt, Khởi động lại**, xem PID, cổng, thời gian chạy, HTTP, lỗi gần nhất, nhật ký.
- **Bảo trì:** áp dụng ngay, không cần khởi động lại.
- **Cấu hình:** ghi vào `may-chu.json` trong thư mục dữ liệu. Mục nào cần khởi động lại thì công cụ hỏi. Để trống là dùng mặc định.
- **Sao lưu:** bấm tay hoặc tự động (tắt sẵn). Mặc định cất ở thư mục cạnh mã nguồn, tên có đuôi `-sao-luu`. Mỗi bản có cơ sở dữ liệu và `khoa-bi-mat`, nên giữ thư mục này kín. Hình, video quảng cáo và sự kiện lễ của bản DEV nằm chung ở `le-tep` trong thư mục đó, công cụ không tự xóa.
- **Khôi phục:** dữ liệu đang có được dời vào `giu-lai-<lúc>` trong thư mục dữ liệu, không bị xóa.
- **Chuyển máy:** nhập tên, địa chỉ, thư mục, cổng. Công cụ chép mã, bật bảo trì, tắt máy cũ, sao lưu lần cuối, nạp vào máy mới, kiểm toàn vẹn và sổ chip, rồi bật máy mới. Lỗi thì tự quay về máy cũ. Bỏ trống địa chỉ thì giữ tên miền đang dùng. Máy cũ sau đó không bật được từ công cụ, trừ khi chuyển ngược lại hoặc bấm "Dùng máy này".
- **Dấu vết:** mỗi lần khôi phục, chuyển máy, quay về, đổi máy đang dùng ghi vào `nhat-ky-viec.jsonl` trong `data\may-chu`, một dòng lúc bắt đầu và một dòng lúc xong hoặc lỗi. Công cụ chỉ thêm dòng, không sửa, không xóa.

## Chưa có
- Cài lên máy xa qua SSH và đổi DNS. "Máy mới" hiện là một thư mục và cổng khác trên cùng máy. Chỗ để nối thêm: lớp `MayXa` trong `trinh-chuyen.js`.
- Tự bật lại khi máy chủ sập, tự chạy cùng Windows.

## Khi có trục trặc
- **"Dữ liệu đang được một tiến trình khác mở":** còn cửa sổ `node dev.js` hay `node server.js` nào đó. Đóng nó.
- **"Lần chuyển máy trước chưa xong":** công cụ bị tắt giữa lúc chuyển. Bấm "Quay về máy cũ".
- **Ổ đĩa sắp đầy:** công cụ dừng trước khi chép và báo cần trống bao nhiêu.
- Công cụ không tự dọn thư mục `giu-lai-…`. Xóa tay khi chắc không cần.

- **"Là máy do công cụ điều khiển tạo ra":** đang mở công cụ trong bản mã chép sang máy mới. Hãy mở ở thư mục gốc; mở hai nơi thì có thể bật hai máy cùng lúc.
- **"Không thấy cơ sở dữ liệu":** công cụ không bật để khỏi tạo dữ liệu rỗng. Khôi phục từ bản sao lưu trước.

## Tùy chọn
`--khong-mo`: không tự mở trình duyệt. `--thuong`: máy chính chạy `server.js` thay cho `dev.js`, chỉ có tác dụng ở lần mở đầu tiên.
Biến môi trường: `DIEU_KHIEN_CONG`, `DIEU_KHIEN_DATA` (mặc định `data\may-chu`), `DIEU_KHIEN_SAO_LUU`.
`HOST`, `HTTPS`, `PROXY`, `TEN_MIEN` đặt trong môi trường không áp dụng cho máy chủ bật bằng công cụ, và công cụ sẽ nhắc. Đặt ở mục Cấu hình.
