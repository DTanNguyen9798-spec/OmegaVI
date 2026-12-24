# Chống ăn gian

## Hiện nay (24/12/2026)

| | DEV, người đã đăng nhập | LIVE |
|---|---|---|
| Ai giữ chip và rút kết quả | Máy chủ, mọi trò trong `config.js` | Trình duyệt |
| Tự ghi chip, khai ván, nạp ví cũ, sửa ván dở | CHẶN | **LỌT** |
| Đăng ký mang chip giả rồi nạp vào Casino Live | CHẶN: tài khoản mới bắt đầu từ 0 và nhận quà chào | **LỌT** |
| Khai trúng ô vòng quay, đổi điểm khống | CHẶN: máy chủ quay và đổi | **LỌT** |
| Sổ cái từng lần đổi ví | Có, chỉ ghi thêm. So với ví: `node dev.js doichieu` | Chưa có |

Test giữ các dòng trên: `test/vi.test.js`, `test/angian.test.js`.

**Còn hở:**
- LIVE giữ nguyên như cũ cho tới khi chủ dự án cho chuyển phần này sang.
- Khách chưa đăng nhập vẫn chơi bằng ví trên máy họ và sửa được; ví đó không vào được tài khoản.
- Công cụ Dev (cộng chip, ép bài, chọn kết quả) cố ý mở, nên DEV chỉ chạy trong máy.
- Bắn cá: máy chủ rút bắt hay không, nhưng vị trí cá ở trình duyệt, nên người sửa mã có thể không bao giờ bắn trượt. Tỉ lệ trả mỗi viên vẫn do máy chủ giữ.
- Máy chơi hộ người (bot) và nhiều tài khoản một người: chưa chặn.

Phần dưới là kết quả ngày 23/12, trước khi khóa ví. Nó còn đúng cho LIVE.

Số liệu lấy từ `node dev.js angian` ngày 23/12/2026, chạy thật trên máy chủ tạm. Chạy lại lệnh đó để có số mới.

## Nói thẳng

**Trên LIVE hiện nay, ai biết mở bảng điều khiển trình duyệt cũng tự cho mình bao nhiêu chip cũng được.** Gõ `w.chip += 1000000; save()` là xong. Lý do: ván chơi tính ở trình duyệt, máy chủ nhận nguyên ví gửi lên qua `PUT /api/save` và không biết ván nào có thật.

Vì vậy, khi chưa làm xong phương án bên dưới, đừng dùng số chip để xếp hạng, trao thưởng, chuyển cho người khác hay làm báo cáo quan trọng.

## Kết quả thử

Cả 27 trò đều giống nhau ở phần chung:

| Cách | Kết quả | Bộ phát hiện |
|---|---|---|
| Tự cộng chip | LỌT | có ghi |
| Khai ván thắng không hề chơi | LỌT | **không thấy** |
| Biết kết quả rồi mới tăng mức đặt (tua lại ván khi mất mạng) | LỌT | **không thấy** |
| Đặt số âm | LỌT ở mọi trò (thua thì được cộng; tùy lần chạy có trò chưa gặp ván thua) | có ghi |
| Nạp lại ví cũ sau khi thua | LỌT | có ghi |
| Cắt mạng khi thua rồi tải lại | LỌT | **không thấy** |
| Đặt số lẻ (10,5) | Lúc lọt lúc chặn, tùy tổng chip có tròn hay không | không thấy |
| NaN, quá lớn, quá số chip đang có | CHẶN | |
| Bấm đúp, gửi lại lệnh cũ, hai tab, đóng tab bình thường | CHẶN | |

Riêng các trò nhiều bước:

| Cách | LỌT ở | CHẶN ở |
|---|---|---|
| Đọc trước kết quả trong ván đang lưu | Xì Dách (lá sắp rút), Tiến Lên và Phỏm (bài ba máy, bài nọc), Đảo Kho Báu (vị trí bẫy), Diều (điểm đứt) | Cao Thấp, Tài Xỉu Hai Nhịp, Thuyền, Mẻ Lưới, Long Cung |
| Mở ván, thua thì tải lại đi lại | Mọi trò nhiều bước, trừ Diều | Diều |
| Đổi mức đặt sau khi mở | Mọi trò nhiều bước, trừ Cao Thấp | Cao Thấp và các trò một bước |
| Sửa dữ liệu ván (`w.live`) | Mọi trò nhiều bước, và nút Đặt lại của Bánh Xe, Baccarat, Rồng Hổ | |
| Chốt một ván hai lần (chỉ làm được bằng bảng điều khiển) | Xì Dách, Cao Thấp, Tài Xỉu Hai Nhịp, Thuyền | Các trò còn lại |
| Chỉnh đồng hồ máy | Diều (chỉ bớt chờ; có lợi khi đã đọc trước điểm đứt) | |

Máy chủ:

- **CHẶN:** chip âm, lẻ, NaN, quá lớn; tự cộng điểm, điểm mua, lượt quay; quay miễn phí nhiều lần một ngày; nhận quà, nhập mã, điểm danh hai lần; dò mã; ghi vào ví người khác; tài khoản bị khóa; vào quản trị không có quyền; vào trang Dev trên LIVE; mở nhầm cơ sở dữ liệu.
- **LỌT:** ghi chip tùy ý; tự khai đủ ván để nhận quà nhiệm vụ; mang ví khách tự sửa vào lúc đăng ký; vòng quay lúc nào cũng khai trúng ô 100 điểm; quay trước lượt của ngày mai.
- **Tài Xỉu, Bầu Cua, Xóc Đĩa, Rồng Hổ, Baccarat, Sicbo, Bánh Xe, Keno, Poker, Thả Bi, Rương, Phố Đèn Lồng, Đêm Trung Thu, Thị Trấn Bụi Đỏ, Mỏ Vàng, Rồng Biển, Xưởng Kẹo rút ở máy chủ (chỉ DEV):** gửi lặp mã, đổi cửa cùng mã, phiên bản cũ, mức đặt sai và khai kèm kết quả đều CHẶN. Lúc đó ví còn sửa được qua `PUT /api/save`; trên DEV đường này đã khóa.

## Bộ phát hiện làm được gì

`soi.js` so sổ mỗi lần lưu ví: chip mới phải bằng chip cũ cộng lãi lỗ các ván mới, cộng chip đổi từ điểm, trừ chip đang nằm trong ván dở. Nó cũng xem mức thắng tối đa của từng trò, số ván giảm, lịch sử bị sửa, ván dở bị đổi. Kết quả nằm ở trang Dev và mục Nghi vấn của trang quản trị.

Nó **chỉ ghi nhận**, không trừ chip, không khóa ai. Người khai một ván thắng đúng luật thì nó không thấy. Nó là chuông báo, không phải ổ khóa.

## Phương án: máy chủ rút kết quả và giữ chip

Nền đã có trong `choi.js` và chạy ở DEV cho Tài Xỉu, Bầu Cua, Xóc Đĩa, Rồng Hổ, Baccarat, Sicbo, Bánh Xe, Keno, Poker, Thả Bi, Rương, Phố Đèn Lồng, Đêm Trung Thu, Thị Trấn Bụi Đỏ, Mỏ Vàng, Rồng Biển, Xưởng Kẹo: trình duyệt chỉ gửi cửa và mức đặt; máy chủ kiểm, rút, trừ và trả chip trong một giao dịch; mỗi ván có mã nên gửi lại không tính hai lần. Năm trò bắn cá: viên trúng cá gửi theo loạt (tối đa 40 viên, cách nhau ít nhất 250 ms), máy chủ trừ giá từng viên và rút bắt hay không; viên trượt hoặc chưa gửi thì chưa trừ. Tiến Lên, Đếm Lá, Phỏm: máy chủ chia bài, giữ bài ba máy và nọc, đánh luôn các nước của máy sau mỗi nước của người chơi; trình duyệt chỉ nhận số lá còn lại và diễn lại từng nước.

| Bước | Trò | Việc | Rủi ro |
|---|---|---|---|
| 1 | Tài Xỉu, Bầu Cua, Xóc Đĩa, Sicbo, Bánh Xe, Baccarat, Rồng Hổ, Keno, Poker, Thả Bi, Rương | Một lệnh, một kết quả. Chuyển phần rút và bảng trả vào `choi.js`, giữ nguyên tỉ lệ | Thấp. Phải chờ mạng trước khi diễn, cần che bằng hoạt cảnh |
| 2 | Phố Đèn Lồng, Thị Trấn Bụi Đỏ, Mỏ Vàng, Rồng Biển, Xưởng Kẹo, Đêm Trung Thu | Máy chủ rút cả chuỗi (nổ dây chuyền, lượt miễn phí) rồi gửi về để diễn | Vừa. Nhiều luật; so với phép tính riêng trong `dev/angian.js` |
| 3 | Cao Thấp, Xì Dách, Tài Xỉu Hai Nhịp, Thuyền, Kho Báu | Máy chủ giữ ván dở; chỉ gửi phần người chơi được thấy; mỗi bước một lệnh có số thứ tự | Vừa. Mất mạng giữa ván phải vào lại đúng chỗ |
| 4 | Diều | Máy chủ giữ điểm đứt và giờ thả, giờ thu tính theo máy chủ | Vừa. Mạng chậm làm lệch lúc thu; nên có mức tự thu |
| 5 | Tiến Lên, Phỏm | Máy chủ chia bài, chạy máy đánh, chỉ gửi bài của người chơi | Cao. Nhiều luật và trạng thái |
| 6 | Mẻ Lưới, Long Cung | Gửi đạn theo từng loạt, máy chủ quyết con nào trúng. Vị trí cá vẫn ở trình duyệt | Cao. Nhiều lệnh nhất: 300 người bắn cần gom loạt và đo tải |
| 7 | Tất cả | **Khóa chip**: `PUT /api/save` bỏ qua chip, số ván, lịch sử, nhiệm vụ, ván dở; chỉ còn lưu cài đặt. Vòng quay và đổi điểm cũng lên máy chủ. Đăng ký không nhận chip từ ví khách | Khách chưa đăng nhập chơi ví riêng, không đem vào tài khoản |

**Trên DEV cả bảy bước đã xong** (chip cũ giữ nguyên, ghi thành "số dư đầu"; khách không mang chip vào tài khoản). Còn lại là đưa sang LIVE.

Chỉ tới bước 7 mới thật sự hết sửa chip. Làm xong bước 1 đến 6 mà chưa khóa thì vẫn hở như cũ. Khi khóa, số chip hiện có không biết thật giả, nên cần quyết một lần: giữ nguyên hay đặt lại.

**Cần chủ dự án quyết:**
1. Có làm phương án này không, và có làm đủ tới bước 7 trước khi mở LIVE rộng không (nên có).
2. Lúc khóa: giữ số chip cũ hay cho mọi người bắt đầu lại.
3. Khách chưa đăng nhập có được mang chip vào tài khoản mới không (nên không, thay bằng quà chào cố định).

## Sửa nhỏ nên làm ở mã trò (chưa sửa)

- `games.js`, hàm `pay(n)`: từ chối `n` không phải số nguyên dương. Hết đặt số âm và số lẻ qua giao diện; người sửa thẳng `w.chip` thì vẫn lọt.
- Xì Dách, Cao Thấp, Tài Xỉu Hai Nhịp, Thuyền: hàm kết thúc ván nên thoát ngay nếu ván đã `done`.

## Thông báo nổ hũ

- DEV: kịch bản có `noHu: true` trong `dev/kichban.js`, trả từ 10 lần mức đặt, thì mọi người đang mở sảnh DEV thấy.
- LIVE: đường phát có sẵn nhưng **tắt**, vì máy chủ chưa tự kiểm được ván nào nổ thật. Trò do máy chủ rút (bàn Casino Live, hoặc các bước trên) thì mở bằng `create({ noHu: true })` và gọi `app.phatNoHu({ ten, tro, chip })` sau khi giao dịch xong. Trình duyệt không có đường nào để tự phát tin.
