# Hiệu năng máy chủ (đo cục bộ)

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

## Còn chậm, chưa sửa (2000 người, DEV)
Các đường quản trị này cộng gộp cả lịch sử, chỉ chạy khi quản trị mở trang, nhưng vẫn chặn mọi người trong lúc chạy:
- `/api/admin/socai` (đối chiếu 400 nghìn dòng sổ cái): 2 s, đã chạy ở luồng phụ (`socai.js`) nên không chặn người chơi.
- `/api/admin/qt/bc`: 0,7 s.
- `/api/dl` của đại lý có 2000 người trong nhánh: 0,5 s (hỏi từng người).

Muốn giảm tiếp cần đưa nốt sang luồng phụ hoặc giữ sẵn số tổng theo ngày; thêm chỉ mục không giúp nhiều vì phải đọc gần hết bảng.
Chưa đo quy mô 5000 người trở lên.
