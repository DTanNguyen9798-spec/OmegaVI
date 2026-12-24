# Thêm một trò do máy chủ rút kết quả và giữ chip

Trên DEV, ví đã khóa: trò mà chưa có luật ở máy chủ thì người đã đăng nhập chơi không được tính chip. Trò mới phải làm đủ các bước dưới.

## Nguyên tắc
- Trình duyệt chỉ gửi **cửa và mức đặt**. Kết quả, tiền trả, số ván đều do máy chủ.
- Luật trả thưởng chỉ viết **một lần**, trong tệp của trò (`g/<tro>.js`), thành hàm thuần không đụng màn hình. `choi.js` nạp chính hàm đó qua `L('tenHam')` nên hai bên không lệch nhau.
- Trong luật ở máy chủ chỉ dùng `r(n)` (số đều từ 0 đến n-1), không dùng `Math.random`.
- Không tự cộng trừ `w.chip`. `choi.js` lo ví, sổ cái, số ván, nổ hũ, gửi lặp trong một giao dịch.

## Chọn kiểu
| Kiểu | Khai ở `choi.js` | Mẫu để chép |
|---|---|---|
| Một lệnh, một mức đặt | `LUAT.<tro> = motMuc(...)` | `baicao` |
| Một lệnh, nhiều cửa | `LUAT.<tro> = nhieuCua(...)` | `baucua` |
| Quay hình, rút cả chuỗi | `LUAT.<tro> = quayHinh(...)`, trò có hàm `round(muc, r)` trả `{ total, ... }` | `denlong` |
| Nhiều bước | `NHIEU.<tro> = { mo, xong, viec, xem }` | `caothap`, `thuyen` |
| Bài đối kháng với ba máy | `NHIEU.<tro> = doiKhang({...})`, cách máy đánh để ở `MAY_BAI.<tro>` | `phom` |

Một lệnh cần ba hàm:
- `kiem(cuoc)`: tổng chip đặt; `0` là cược sai.
- `rut(r, bai, cuoc, tile)`: kết quả. `bai` là bộ bài xếp sẵn của DEV, không có thì tự xào.
- `tra(cuoc, kq, tile)`: tổng chip trả về, gồm cả vốn.

Nhiều bước:
- `mo.dat(cuoc)`: chip trừ lúc mở; `mo.lam(...)`: tạo ván.
- `viec.<ten>(g, cuoc, r)`: trả `null` nếu nước đi sai, số chip nếu ván xong, `undefined` nếu còn tiếp. Tên việc nào đặt thêm chip thì khai ở `them`.
- `xem(g)`: **phần người chơi được thấy**. Mọi thứ còn bí mật (nọc, bài máy, ô bẫy) phải bỏ ra, chỉ hiện khi `g.done`.
- Mã ván, số thứ tự bước, vào lại ván dở, gửi lại không tính hai lần: khung đã làm.

## Các chỗ phải thêm
1. `g/<tro>.js`: luật và màn chơi. Tách phần **diễn** thành hàm riêng nhận kết quả, để dùng cho cả khách lẫn máy chủ.
2. `config.js`, `index.html`, `maychoi.js` (danh sách `TEP`), `tep-live.js` (danh sách tệp LIVE), `soi.js` (mức thắng tối đa).
3. `g/tile.js`: tỉ lệ trả quản trị chỉnh được.
4. `choi.js`: luật như bảng trên.
5. `dev/choi.js`: thêm tên vào `window.choiTro` và nối nút bằng `gan`, `motMuc` hoặc `ganNhieu`.
6. `dev/kichban.js`, `dev/thu.js`: kịch bản Thử kết quả. Trò bài thì thêm `dev/banbai.js`, `dev/ban-may-chu.js` để ép bài.
7. `dev/angian.js`: cược mẫu trong `CUOC` (trò một lệnh). Thiếu thì bộ thử báo lỗi.
8. Chữ mới trên màn hình: `g/en.js` và đủ các tệp `g/ngu*.js`.

## Test phải có (`test/choi.test.js`)
- Tỉ lệ trả: đếm hết kết quả, hoặc mô phỏng, so với luật ở trình duyệt; làm lại khi quản trị đổi tỉ lệ.
- Chip khớp sổ; gửi lại cùng mã không tính hai lần; cược sai không mất chip.
- Nhiều bước: phần bí mật không có trong câu trả lời khi ván chưa xong; bước cũ và mã ván sai bị từ chối.
- Ván có kịch bản hoặc ép bài không vào báo cáo tỉ lệ trả.

Chạy: `node --test test/choi.test.js test/vi.test.js test/tile.test.js`, rồi `node dev.js angian`, rồi `node dev.js doichieu`. Trước khi push chạy cả bộ `node --test`.

## Thêm nguồn cộng trừ chip không phải trò
Đổi ví bằng `putW` trong giao dịch, và gọi `qt.nguon(pid, '<nguồn>', 'chip', số)` ngay cạnh. Quên gọi thì sổ cái ghi `khong_ro` và `node dev.js doichieu` chỉ ra.
