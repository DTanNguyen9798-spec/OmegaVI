# Kế hoạch OmegaVI (hạn 03/01/2027)

Mục tiêu: mọi trò, trang quản trị và máy chủ chạy ổn trên máy local, vừa cả điện thoại (375px) lẫn desktop. Đóng gói Android/iOS/desktop và đưa lên store làm sau.

Không đổi: chỉ dùng chip/điểm, không nạp, không rút, không đổi thưởng, không đặt cược thể thao thật (các trang nạp, rút ở bản DEV chỉ là giả lập, gói LIVE không có). Hình, tên, âm thanh tự làm; không lấy tài nguyên của trang khác.

## Các đợt
1. Song song: 12 trò mới, âm thanh, máy chủ + đăng nhập quản trị.
2. Ghép: chạy toàn bộ kiểm thử, soi từng trò trên điện thoại và desktop, rà bảo mật máy chủ.
3. Sửa lỗi, tinh chỉnh hình, viết hướng dẫn chạy.

## Chia file (mỗi agent chỉ sửa file của mình)
| Phần | File | Trò (id) |
|---|---|---|
| Tiến Lên | `g/tienlen.js/.css` | tienlen |
| Phỏm | `g/phom.js/.css` | phom |
| Quay hình | `g/slot.js/.css` | denlong, trungthu |
| Bắn cá | `g/luoi.js/.css` | luoi |
| Giải trí | `g/bay.js/.css` | dieu, khobau |
| Bàn chơi | `g/ban.js/.css` | roulette, baccarat, longho |
| Số | `g/so.js/.css` | sicbo, keno |
| Âm thanh | `g/audio.js` | |
| Máy chủ | `server.js`, `g/net.js`, `admin.*` | |

File chung (`app.js`, `config.js`, `art.js`, `sym.js`, `fx.js`, `games.js`, `mini.js`, `style.css`, `index.html`) do người điều phối giữ. Cần đổi thì ghi vào báo cáo.

## Quy ước cho một trò
- Script thường, không module, nạp sau `mini.js`; mọi khai báo top-level dùng chung phạm vi nên **đặt tiền tố riêng** (vd `tlDeck`).
- Đăng ký `PLAY.id = (...) => { $('body').innerHTML = ... }` và `ART.id = () => '<svg con>'` (khung 160x160, tên trò che phần y > 122). Đã khai sẵn trong `config.js`; có `PLAY.id` là ô game tự mở.
- `dlg` mang class `g-<id>`: muốn cửa sổ rộng thì viết CSS `dialog.g-<id>{width:...}`. Mọi CSS phải nằm dưới `.g-<id>`.
- Chip: `pay(n)` trừ và trả `false` nếu thiếu (khi đó hiện chuỗi `need`), xong ván gọi `settle(id, tongDat, tongTraLai)` đúng một lần, số nguyên. Chốt chip **trước** hoạt cảnh rồi mới diễn, để đóng cửa sổ giữa chừng không mất kết quả.
- Diễn: vẽ kết quả rồi `reveal(ms, 'lopCss', net, bet)`; khi chờ, `#body` có class `busy lopCss`, `.msg` và số dư bị che, xong tự gọi `celebrate(net, bet)`. Tự diễn bằng canvas/hẹn giờ thì gọi `celebrate` lúc xong.
- Có vòng vẽ, timer: gán `onLeave = () => {dọn}`. Ván dở lưu ở `w.live.<id>` (có `done`) rồi `save()`, mở lại chơi tiếp.
- `still()` đúng thì bỏ hoạt cảnh. Ngẫu nhiên quyết định kết quả chỉ dùng `rnd(n)`; `Math.random` chỉ cho hình.
- Trò với nhà cái: tổng trả về lý thuyết 94-97%, tính chính xác được thì tính, không dựng "suýt trúng", không đổi tỉ lệ theo người chơi. Ghi luật và hệ số ngay trong trò.
  - Ngoại lệ chủ dự án duyệt 25/12 ("đúng y hệ số trong ảnh"), chỉ các cửa Baccarat sau, giày 8 bộ: Hòa 8:1 trả về 85,64% · Con đôi, Cái đôi 11:1 trả 89,64% · Đôi hoàn hảo 25:1 trả 86,97% (trả một lần khi hai lá đầu của Con hoặc Cái cùng bậc, cùng chất) · Một bên đôi 5:1 trả 86,29%. Cùng bàn: Con 98,76% · Cái 98,94% · Tài 0,54:1 trả 95,65% · Xỉu 1,5:1 trả 94,72%.
- Dùng lại: `chipsRow()`, `onStake(fn)`, `stake`, `balance()`, `outcome(net)`, `deck()`, `cardSvg([bậc 2-14, chất 0-3])`, `dieCube`, `cube`, `pcard`, `coin`, `iso`, `halo`, `spark`, `puff`, `rg(sáng, tối)`, `OL`, `eye`, `smile`, `blush`, `mascot(tên,x,y,k)`, `rain(n)`, class `.go`, `.go.alt`, `.acts`, `.table`, `.pays`, `.lv`, `.msg`, `.rule`.
- Phong cách (hiện tại, thay cho "hoạt hình viền đậm" trước đây): cho người lớn, tả thực, sang, ngầu, kỹ xảo điện ảnh, chuyển động nhanh; không hoạt hình con nít. Một số hình SVG cũ còn viền `OL`. Chữ tiếng Việt đủ dấu, câu ngắn. Chạm được trên màn 375px, nút cao từ 40px, không tràn ngang.
- Kiểm thử logic: `test/<file>.test.js` dùng `node:test` và `test/load.js`; chạy `node --test`.

## Hàng đợi tự chạy (xong việc trước thì làm ngay việc sau, không chờ hỏi)
1. Mỗi trò xong: đọc báo cáo, chạy `node --test`, soi 375px và desktop, sửa lỗi.
2. Âm thanh xong: nối vào các trò mới.
3. Máy chủ xong: rà bảo mật, áp thay đổi cần ở file chung.
4. Sau máy chủ: công cụ Dev riêng cho OmegaVI, chỉ chạy local (tài khoản thử, cộng/trừ chip chống trùng, sắp sẵn ván kế).
5. Đủ các phần: chạy thử mọi trò (31/12: 47 mục trong `config.js`, LIVE 45; DEV thêm phòng Texas Hold'em; Xạ Thần đang làm) từ đầu tới cuối, tinh chỉnh hình, viết hướng dẫn chạy.

Dừng lại hỏi khi: tốn tiền, tạo tài khoản dịch vụ, đưa trang lên mạng, gộp vào `main`, xóa dữ liệu, hoặc đụng dự án khác.

## Ca đêm 22/12 (tự chạy, xong thì dừng và để báo cáo)
1. Rà và ghép công cụ Dev.
2. Nối âm thanh riêng (`sfx`) cho Phỏm, Tiến Lên và các trò còn dùng `beep`.
3. Đo hiệu năng bắn cá, tối ưu nếu một khung vẽ quá 8ms.
4. Tiếng Anh cho khách nước ngoài: công tắc ngôn ngữ, mặc định vẫn là tiếng Việt.
5. Chạy thử toàn bộ lần cuối trên cỡ điện thoại dọc, ngang và desktop; viết `HUONG-DAN.md`.

Ca đó làm trên nhánh `claude/omegavi-ban-local-kiayj2`; từ 31/12 nhánh đang dùng là `claude/dazzling-euler-cddpgz`, commit và push nhánh này được. Để lại chờ người dùng: gộp vào `main`, đưa trang lên mạng, tạo tài khoản quản trị.
