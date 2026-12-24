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

## Còn chậm, chưa sửa (2000 người, DEV)
Các đường quản trị này cộng gộp cả lịch sử, chỉ chạy khi quản trị mở trang, nhưng vẫn chặn mọi người trong lúc chạy:
- `/api/admin/socai` (đối chiếu 400 nghìn dòng sổ cái): 2 s.
- `/api/admin/phat/bc`: 2,4 s. `/api/admin/qt/bc/kytinh`: 1,4 s. `/api/admin/qt/bc`: 0,7 s.
- `/api/dl` của đại lý có 2000 người trong nhánh: 0,5 s (hỏi từng người).

Muốn giảm tiếp cần đưa báo cáo sang luồng phụ hoặc giữ sẵn số tổng theo ngày; thêm chỉ mục không giúp nhiều vì phải đọc gần hết bảng.
Chưa đo quy mô 5000 người trở lên.
