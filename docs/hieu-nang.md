# Tốc độ tải trang và tải máy chủ (đo cục bộ)

## Tốc độ tải trang trên điện thoại giả lập (25/12/2026)

### Điều kiện đo
- Chromium của Playwright, màn 390x844, DPR 3, cảm ứng. Gói LIVE đóng bằng `dong-goi.js` ra thư mục tạm, chạy `node server.js` trên 127.0.0.1, dữ liệu trống ở thư mục tạm.
- Mạng giả lập bằng DevTools: **mạng A** 1,6 Mbit/s xuống, 750 kbit/s lên, trễ 150 ms; **mạng B** (chậm hơn) 1,44 Mbit/s, trễ 562,5 ms. **Không bóp CPU.**
- Máy 4 nhân, nhiều agent khác chạy song song: load average 9-80 lúc đo sảnh, 4-29 lúc đo trò. Sảnh chủ yếu chờ mạng nên lặp lại khá sát dù load đổi nhiều (xem khoảng). Thời gian phụ thuộc CPU (khung hình đầu sau khi bấm) thì dao động lớn.
- Bốn bản đo cùng một cách, xen kẽ nhau: trước giảm ảnh = `a4edddf^`; trước gộp = `7ca52c7`; sau gộp = `bd4386a`; hiện tại = `6081b24` (45 trò, ba bản kia 42).
- Số cũ ("7,9 MB còn 3,5 MB", "4,74 còn 3,47 giây") không ghi điều kiện mạng, nên chỉ so xu hướng, không so từng số.

### Sảnh, người mới vào (chưa có gì trong bộ nhớ đệm, đang ở hộp hỏi 18 tuổi nếu bản đó có)
Trung vị 8 lần, trong ngoặc là thấp nhất - cao nhất. "Bấm được" = `DOMContentLoaded`. "Tải xong" = byte cuối trước khi mạng yên 3 giây (không tính `/api/`), chưa cuộn.

| Mạng A | hình đầu (FCP) | bấm được | tải xong | dung lượng | số tệp |
|---|---|---|---|---|---|
| Trước giảm ảnh | 1,8 s | 4,2 s (4,0-5,6) | 45 s | 8,6 MB | 360 |
| Trước gộp JS, CSS | 1,8 s | 4,3 s (4,2-4,9) | 28 s | 3,9 MB | 215 |
| Sau gộp | 1,4 s | 3,5 s (3,2-4,5) | 27 s | 3,5 MB | 122 |
| Hiện tại | 1,4 s | 3,9 s (3,4-4,5) | 22 s | 2,1 MB (tới 2,8) | 79 |

| Mạng B | hình đầu | bấm được | tải xong |
|---|---|---|---|
| Trước giảm ảnh | 5,5 s | 10,6 s | 72 s |
| Trước gộp | 5,5 s | 10,7 s | 39 s |
| Sau gộp | 2,2 s | 4,6 s | 29 s |
| Hiện tại | 2,3 s | 4,8 s (4,5-5,5) | 24 s |

- Xu hướng cũ đúng: gộp tệp làm "bấm được" sớm hơn khoảng 0,8 s (mạng A) và 6 s (mạng B); dung lượng sảnh giảm hơn một nửa.
- Cuộn hết sảnh (một lần mỗi lượt đo, mạng không bóp): tổng 14,9 MB, 9,1 MB, 8,9 MB, hiện tại 4,1-4,8 MB.
- Hiện tại "bấm được" trên mạng A chậm hơn bản sau gộp khoảng 0,4 s, nhưng hai khoảng chồng lên nhau, chưa kết luận được.
- Vào lại lần hai (một lần đo, mạng không bóp): chỉ tải khoảng 9 KB, còn lại lấy từ bộ nhớ đệm hoặc 304.
- Tệp nặng nhất khi mở sảnh (đã nén): `sanh/lop/linhthu_phuong.webp` 399 KB, `g/gopma.js` 302 KB, `sanh/lop/ca_rong.webp` 294 KB, `giaodien/lop/vinh.webp` 91 KB, `g/gopma.css` 78 KB.

### Mở trò từ sảnh (mạng A, đã qua hộp 18 tuổi, sảnh đã tải xong)
Trung vị 3-5 lần. "Xong" = từ lúc bấm tới byte cuối.

| Trò | tải thêm | xong |
|---|---|---|
| Long Cung (bắn cá) | 1,8 MB | 9,5 s |
| Mẻ Lưới Đầy (bắn cá) | 2,1 MB | 11,2 s |
| Săn Thủy Quái (bắn cá) | 2,2 MB | 11,5 s |
| Mỏ Vàng, Rồng Biển Mây | 0,34 MB | 2,0-2,1 s |
| Bầu Cua | 0,31 MB | 1,8 s |
| Xóc Đĩa | 0,25 MB | 1,5 s |
| Tài Xỉu | 0,09 MB | 0,7 s |
| Bàn Rồng Hổ Live (tài khoản mới) | 0,02 MB (ảnh đã tải ở sảnh) | 0,7 s |

So trước đợt ảnh nhẹ (`7ca52c7`): Long Cung 3,4 MB, 17,5 s (một lượt 1,7 MB, 13,9 s), nay nhanh gần gấp đôi; Mẻ Lưới Đầy 2,4 MB, 12,5 s, chỉ nhanh hơn khoảng 10%.

### Chưa đo
Điện thoại thật, 4G thật, khung hình và giật khi chơi, pin, HTTPS/HTTP2 qua proxy (đo bằng HTTP/1.1 tại chỗ, giả lập trễ theo từng yêu cầu, không tính bắt tay TCP/TLS), máy tính bảng, 37 trò còn lại, bản DEV.

## Tải máy chủ đo lại (25/12/2026)
Cùng máy, load average 7-12 (nhẹ hơn các lần đo 24/12, nên số nhanh hơn không phải do sửa mã). Máy khách giả chạy chung máy.

- `node tai/nguoi300.js`: đăng ký 300 người cùng lúc xong trong 32 s (p50 chờ 18 s, p99 32 s; vòng lặp bị giữ lâu nhất 31 ms). Sau đó `PUT /api/save` p99 13 ms, `GET /api/state` p99 19 ms, không lỗi, bộ nhớ 114 MB.
- `node tai/live.js 300 4`: đặt cược p50 1,3 ms, p99 10 ms; nhận kết quả p99 18 ms; vào bàn p99 322 ms; CPU 5,5% một nhân, đỉnh 106 MB, chip khớp. Ngang lần đo 24/12.
- Phát tệp tĩnh từ máy chủ gói LIVE, 50 yêu cầu song song trong 10 s mỗi tệp: `/` 5.700 lệnh/s, `g/gopma.js` (br, 309 KB) 3.400 lệnh/s, `g/gopma.css` 6.100 lệnh/s, một ảnh 8 KB 2.600 lệnh/s; p99 19-36 ms, không lỗi, bộ nhớ 121 MB. Máy khách chung máy nên đây chưa phải trần của máy chủ, và chưa qua băng thông thật.
- `node tai/lon.js 2000` và `5000`, không lỗi:

| Việc (DEV) | 2000 người | 5000 người |
|---|---|---|
| Mở máy chủ (chốt bù 7 ngày) | 2,8 s | 13 s |
| `POST /api/admin/gt/chot` | 0,9 s | 2,4 s |
| `/api/admin/socai` (luồng phụ) | 1,7 s | 3,5 s |
| `/api/admin/qt/bc/kytinh` (luồng phụ) | 0,9 s | 1,7 s |
| `/api/admin/phat/bc` (luồng phụ) | 0,8 s | 1,7 s |
| `/api/admin/qt/bc` | 0,34 s | 0,62 s |
| `/api/dl` | 0,28 s | 0,49 s |
| `/api/minhbach` lần đầu (luồng phụ, giữ 5 phút) | không tách được (chỉ in trung vị, 1 ms) | 16 s |
| 200 người lưu ví và hỏi trạng thái: p99 | 0,47 s | 0,34 s |

LIVE ở 5000 người không có đường GET nào quá 100 ms; tải đồng thời p99 0,24 s, khoảng 1.400 lệnh/s cả hai loại.
Chưa đo: qua mạng và proxy thật, trên máy chủ sẽ chạy thật, chạy kéo dài nhiều giờ, trên 5000 người.

## Tải máy chủ đo lại (27/12/2026, mã `faf11b3`)
Máy cloud 4 nhân, load average dưới 5, máy khách giả chạy chung máy; ba phép đo chạy nối nhau.
- `node tai/nguoi300.js`: 300 người đăng ký cùng lúc xong trong 9,7 s (p99 9,6 s); sau đó `PUT /api/save` và `GET /api/state` p99 dưới 5 ms, không lỗi, 115 MB.
- `node tai/live.js 300 2`: đặt cược p99 4,7 ms, nhận kết quả p99 8,8 ms, CPU 7,1% một nhân, chip khớp.
- `node tai/do-giu-chip.js bai 200 25` (LIVE bật cờ giữ chip, 200 người cùng đánh Tiến Lên, Đếm Lá): quá tải. Nước đi được nhận chờ khoảng 6,5 s, nhiều lệnh bị trả 503 "Đang có quá nhiều ván cùng lúc"; lệnh nhẹ của người khác vẫn p99 3 ms, sổ cái không lệch. Lượt đo chỉ 25 giây, số đo đầy đủ theo số người ở `live-may-chu-giu-chip.md`.

# Hiệu năng máy chủ (đo cục bộ, 24/12)

## Cách đo
`node tai/lon.js [số người=5000] [--sql]`: máy chủ DEV và LIVE tạm trong thư mục tạm của hệ điều hành, chỉ 127.0.0.1, xóa khi xong. Không dùng `data/`.
Dữ liệu mỗi người: DEV 201 dòng sổ cái, 30 ngày doanh số và số theo trò, cây giới thiệu (gốc có khoảng 200 F1, cả cây nằm dưới gốc), 29 dòng hoa hồng, 20 ván, 20 lượt nhận quà sự kiện.
Tải đồng thời: 200 người lặp "lưu ví rồi hỏi trạng thái" trong 10 giây.

## Điều kiện đo (24/12/2026)
Máy 4 nhân, 15 GB, Node 22.24, đang rất đông (load average 30-40, có nhiều việc khác chạy cùng). Máy khách giả chạy chung tiến trình với máy chủ.
Số tuyệt đối vì thế cao hơn thật; dùng để so trước và sau, không dùng làm năng lực máy chủ. Mỗi đường GET: trung vị 3 lần (lần đầu quá 5 giây thì chỉ đo 1 lần).

## Đợt 1: cây giới thiệu và chốt hoa hồng (chỉ DEV)

| Việc | 1000 người, trước | 1000 người, sau | 2000 người, trước | 2000 người, sau |
|---|---|---|---|---|
| Mở máy chủ (chốt bù 7 ngày) | 148 s | 4,5 s | 549 s | 8,0 s |
| `GET /api/gt/toi` của gốc cây, lần đầu | 45 s | 71 ms | 47 s (*) | 749 ms (*) |
| `POST /api/admin/gt/chot` | 44 s | 1,2 s | 55 s (*) | 2,4 s (*) |
| `GET /api/admin/gt/cay?q=` (gốc) | 5,3 s | 48 ms | | 49 ms |

(*) Cột "2000 trước" của hai dòng này đo khi đã có chỉ mục `gt_ds_pid` nhưng chưa sửa phần còn lại (bản gốc không chạy hết trong 10 phút). Cột "2000 sau" của hai dòng này đo trước khi thêm `gt_so_pid_tu`.

Máy chủ chạy một luồng và SQLite đồng bộ, nên trong lúc các lệnh trên chạy, mọi người chơi đều phải chờ. Chốt tự chạy 10 phút một lần và cả khi có người mở trang giới thiệu.

### Nguyên nhân và cách sửa (`gioithieu.js`)
- `gt_ds` chỉ có khóa `(ngay, pid)`: hỏi doanh số một người trong 30 ngày phải quét doanh số của mọi người. Thêm `gt_ds_pid(pid, ngay, ds)`.
- Trần cả hệ thống: mỗi lần ghi một dòng hoa hồng lại cộng toàn bộ sổ của ngày (bình phương). Nay đọc một lần đầu lượt chốt rồi cộng dồn.
- Trần mỗi người `ngay = ? AND pid = ?`: thêm `gt_so_ngay_pid(ngay, pid, loai, so)`.
- Hoa hồng theo từng F1 `pid = ? AND tu = ? AND tang = 1`: thêm `gt_so_pid_tu(pid, tu, tang, so)`.

Kết quả chốt không đổi: cùng dữ liệu (400 người, 4 bộ trần, gồm trần chạm và trần 0), sổ `gt_so` và cấp của bản cũ và bản mới giống nhau từng dòng.

## Tải đồng thời (không đổi mã đường này, chênh lệch là do máy đông)
| 2000 người | số lệnh mỗi loại/10 s | p50 | p99 | lỗi |
|---|---|---|---|---|
| DEV (sau) | 800 | 1,2 s | 1,6 s | 0 |
| LIVE | 1200 | 0,8 s | 1,3 s | 0 |

LIVE không có đường nào chậm quá 120 ms ở 2000 người.

## Đợt 2: hai báo cáo nặng sang luồng phụ (chỉ DEV, 24/12/2026)
`/api/admin/phat/bc` và `/api/admin/qt/bc/kytinh` đọc và tính ở luồng phụ (`baocao-dev-luong.js`), kết nối SQLite chỉ đọc, một ảnh chụp nhất quán. Kiểm quyền và tham số vẫn ở máy chủ, trước khi mở luồng.

Đo: 2000 người (dữ liệu của `tai/lon.js` thêm nhiều nguồn, tài khoản máy), một tiến trình riêng giả người chơi gửi `GET /api/state` mỗi 25 ms trong lúc quản trị mở báo cáo 4 lần liền. Máy 4 nhân đang quá tải (load khoảng 40), nên chỉ dùng để so trước và sau.

| Lúc đó quản trị mở | người chơi p50 | p95 | p99 | lâu nhất | báo cáo về sau |
|---|---|---|---|---|---|
| không báo cáo nào | 4 ms | 12 ms | 16 ms | 48 ms | |
| `phat/bc`, trước (lượt 1) | 1471 ms | 3788 ms | 4106 ms | 4176 ms | 2,4-6,1 s |
| `phat/bc`, sau (lượt 1) | 8 ms | 28 ms | 40 ms | 63 ms | 3,5-7,4 s |
| `phat/bc`, trước (lượt 2) | 1887 ms | 4044 ms | 5427 ms | 5586 ms | 4,1-6,0 s |
| `phat/bc`, sau (lượt 2) | 9 ms | 27 ms | 43 ms | 90 ms | 6,4-9,3 s |
| `kytinh`, trước (lượt 1) | 1376 ms | 2800 ms | 3270 ms | 3363 ms | 2,3-4,3 s |
| `kytinh`, sau (lượt 1) | 7 ms | 24 ms | 43 ms | 60 ms | 3,1-5,4 s |
| `kytinh`, trước (lượt 2) | 1573 ms | 3485 ms | 3738 ms | 3851 ms | 2,0-5,5 s |

`kytinh` sau lượt 2 bỏ, vì thư mục dữ liệu tạm bị xóa nhầm giữa lúc đo. `phat/bc` trước lượt 2 có 95 trong 653 lệnh của người chơi bị lỗi (chưa rõ nguyên nhân); các lượt khác không lỗi.

Báo cáo không nhanh hơn: mở luồng tốn thêm một chút, và luồng phụ phải chia nhân với máy chủ. Cái được là người chơi không phải chờ.

- Kết quả: 14 lần hỏi với bộ lọc và mốc sổ cái khác nhau, bản cũ và bản mới giống nhau từng byte.
- Mỗi cơ sở dữ liệu một hàng, mỗi lúc một luồng cho cả hai báo cáo. Hỏi giống nhau thì dùng chung một lần chạy; hỏi khi lần đó đã bắt đầu đọc thì dùng chung lần kế tiếp, để không nhận số cũ hơn lúc hỏi.
- Một lần chạy quá 60 giây thì báo lỗi và dừng luồng. Câu SQL đang chạy phải xong thì luồng mới dừng hẳn; trong lúc đó chưa mở luồng khác. Quá 8 báo cáo khác nhau đang chờ thì từ chối.
- Còn tính ở luồng chính trong hai trường hợp: cơ sở dữ liệu trong bộ nhớ, và `phat/bc` khi có ví vừa bị sửa ngoài giao dịch mà sổ cái chưa kịp ghi (hiếm, giao dịch kế tiếp là hết), để vẫn báo được phần lệch.

## Trang tỉ lệ trả công khai (chỉ DEV, 24/12/2026)
`minhbach.js` tính ở luồng phụ và giữ kết quả 5 phút. Để đọc nhanh, nó tạo hai chỉ mục trên `choi_van` (`choi_van_mb`, `choi_van_ep`). Lần mở máy đầu tiên với cơ sở dữ liệu chưa có hai chỉ mục này mất thêm khoảng 4 giây với 400 nghìn ván (người review đo); máy chủ chưa nhận khách trong lúc đó. Chỉ tốn một lần, các lần mở sau không tạo lại.

## Casino Live, 300 người cùng lúc (24/12/2026)
`node tai/live.js 300 4`: 300 người ảo, 5 bàn, mỗi người 4 ván, chạy trên một máy 4 nhân đang dùng chung (tải khoảng 4,5), chưa qua mạng thật.

| Việc | p50 | p95 | p99 | Lâu nhất |
|---|---|---|---|---|
| Đặt cược | 1,6 ms | 4,6 ms | 8,5 ms | 67 ms |
| Máy chủ rút xong tới lúc máy khách nhận | 6,6 ms | 13,9 ms | 15 ms | 15,4 ms |
| Mang chip vào bàn (cả 300 người một lượt) | 279 ms | 417 ms | 419 ms | 419 ms |
| Vào bàn tới gói đầu tiên (cả 300 người một lượt) | 300 ms | 324 ms | 331 ms | 332 ms |

Không lỗi, tổng chip khớp từng chip. Bộ nhớ đỉnh 86 MB, CPU khoảng 6% một nhân, mỗi người nhận 0,28 KB/giây. Vòng lặp máy chủ bị giữ lâu nhất 230 ms, một lần.

## Còn chậm lúc đo (2000 người, DEV)
Cập nhật: 25/12 đã giảm, xem mục "Ba đường DEV chậm" bên dưới. `/api/dl` nay hỏi một lần cho cả nhánh nhưng vẫn chạy ở luồng chính.

Các đường quản trị này cộng gộp cả lịch sử, chỉ chạy khi quản trị mở trang, nhưng vẫn chặn mọi người trong lúc chạy:
- `/api/admin/socai` (đối chiếu 400 nghìn dòng sổ cái): 2 s, đã chạy ở luồng phụ (`socai.js`) nên không chặn người chơi.
- `/api/admin/qt/bc`: 0,7 s.
- `/api/dl` của đại lý có 2000 người trong nhánh: 0,5 s (hỏi từng người).

Muốn giảm tiếp cần đưa nốt sang luồng phụ hoặc giữ sẵn số tổng theo ngày; thêm chỉ mục không giúp nhiều vì phải đọc gần hết bảng.
Quy mô 5000 người: xem mục "Tải máy chủ đo lại" ở trên.

## Đã thử nhưng không áp dụng: tải muộn ảnh rồng, phượng (25/12/2026)
Hai ảnh `ca_rong.webp`, `linhthu_phuong.webp` thuộc trang đầu của bảng quảng cáo. Thử chỉ tải khi trang sắp hiện lại: mạng 1,6 Mbit/s không bớt byte nào lúc tải xong (2,06 MB), mạng không bóp bớt 0,7 đến 1,8 MB trong 20 giây đầu, đổi lại lần hiện đầu tiên không có rồng phượng. Giữ như cũ vì mất hình ở trang đầu.

## Ba đường DEV chậm ở 5000 người (25/12/2026)
`node tai/lon.js 5000`, máy 4 nhân, load average 2-4 lúc bắt đầu mỗi lượt. Trước = mã `1853da6` chạy với `tai/lon.js` mới. "Người khác chờ" = một máy khách ở luồng riêng gọi `/api/bxh` liên tục trong lúc gọi đường nặng, lấy lần chờ lâu nhất, trung vị 5 lần.

| Đường | gọi đầu / trung vị, trước | sau | người khác chờ, trước | sau |
|---|---|---|---|---|
| `/api/minhbach` (luồng phụ) | 12,1 s | 1,4 s | không đo | không đo |
| `/api/dl` (gốc cây, 5000 người) | 516 / 440 ms | 314 / 305 ms | 425 ms | 217 ms |
| `/api/admin/qt/bc` | 852 / 522 ms | 779 / 404 ms | 312 ms | 2 ms |

- `minhbach.js`: chậm vì SQLite quét lại cả `lv_cuoc` một lần cho mỗi trò có mốc. Ép đọc `lv_cuoc` trước rồi tra mốc (`MATERIALIZED`, `CROSS JOIN`).
- `khuyenmai.js`: báo cáo nhánh hỏi một lần cho cả nhánh thay vì từng người. Vẫn ở luồng chính.
- `quantri.js`: số người chơi, top thắng, top thua dùng chung một lần cộng (cả LIVE). Ở DEV phần đọc nặng chạy ở luồng báo cáo (`baocao-dev-luong.js`), chung hàng với `phat/bc` và `qt/bc/kytinh` nên có thể phải đợi báo cáo đang chạy.
- Kết quả: `/api/dl` (15 lần hỏi), `qt/bc` (5) và `/api/minhbach` của bản cũ và mới giống nhau từng byte (trừ giờ tính `luc`), trên dữ liệu 5000 người đã thêm ván nhiều bước, tài khoản máy, tiền trả khác nhau. Có test `test/hieunang.test.js`.
- `tai/lon.js`: in thêm thời gian lần gọi đầu; 6 đường trước đây 404 vì thiếu tham số nay gọi đúng. Dữ liệu giả của nó để `choi_van.van` trống, nên số `minhbach` ở bảng trên chủ yếu là phần Casino Live (điền `van` vào thì 10,9 s còn 1,5 s).
- Thấy khi đo (đã giảm ở đợt sau, xem mục dưới): `/api/gt/toi` lần đầu 2,1 s, `/api/admin/datk/nghi` lần đầu 0,9 s, `/api/admin/gt` 0,33 s.

## Cây giới thiệu và soi máy ở 5000 người (25/12/2026, đợt sau)
`node tai/lon.js 5000` (DEV), máy 4 nhân, load average 1-4, chạy xen kẽ mã cũ và mới, mỗi bản 2 lượt.

| Việc | trước | sau |
|---|---|---|
| `GET /api/gt/toi` lần đầu (có chốt) | 1,6-1,7 s | 0,39-0,45 s |
| `GET /api/admin/gt` | 260-290 ms | 80 ms |
| `GET /api/admin/datk/nghi` lần đầu (luồng phụ) | 0,73-0,78 s | 0,64-0,71 s |
| `POST /api/admin/gt/chot` | 1,6-1,7 s | 0,3 s |
| Mở máy chủ (chốt bù 7 ngày) | 7,2-7,5 s | 2,3-2,6 s |

- `gioithieu.js`: mỗi lượt chốt đọc gọn một lần (cây, tài khoản, tổng sổ của ngày, thưởng doanh số của tháng) và nhớ doanh số từng người, thay cho vài trăm nghìn câu hỏi lẻ. Không ghi lại dòng `gt_ds` không đổi. Thêm chỉ mục phần `gt_so_ds` (chỉ dòng thưởng doanh số). Bảng "người nhận nhiều nhất" cộng theo ngày trước rồi mới nối tên.
- `datk.js`: đọc ván bằng `all()` thay `iterate()`. Phần còn lại chủ yếu là nạp trò, tính tỉ lệ trả và đọc ván Casino Live; muốn giảm nữa phải thêm chỉ mục trên bảng đặt cược, chưa làm.
- Kết quả giống từng byte: `test/gioithieu-nhanh.test.js` (mã băm lấy từ mã cũ, 3 bộ cấu hình). Đã so thêm cũ/mới một lần trên 5000 người (4 kịch bản: khóa, nghi, trần chạm, đổi cấu hình), gồm cả kết quả soi máy.

## Tốc độ mở sảnh, có giả CPU yếu (28/12/2026)
Gói LIVE, Chromium 390x844, vẽ bằng phần mềm (không GPU); bộ test chạy cùng lúc nên thời gian chỉ để tham khảo. "Chậm": 1,6 Mbps, trễ 150 ms, CPU chậm 4 lần.
- Lần đầu: 2,3 MB; bấm có phản hồi sau 1,4-1,7 s, giả chậm 5,6-7,4 s. Lần hai: có lượt chỉ 9 KB, nhưng giả chậm vẫn 5,5-7,7 s. Với máy yếu, chỗ nghẽn là CPU chứ không phải mạng.
- Đã sửa: chữ "हिन्दी" ở ô chọn tiếng kéo 113 KB phông Hindi cho mọi người mới; tính cỡ tên trò làm trình duyệt tính lại bố cục từng ô (số lần tính kiểu chữ khoảng 334 còn 71, cỡ chữ 45 ô không đổi). Chưa đo được giờ bấm nhanh hơn, chênh lệch nằm trong nhiễu.
- Chưa làm: tách bảng tiếng Anh khỏi `g/gopma.js` (bớt khoảng 29 KB cho người dùng tiếng Việt), tải muộn `g/luoi.js` (55 KB).
