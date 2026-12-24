# Thống kê chip đọc từ sổ cái (chỉ DEV)

## Số nào lấy ở đâu (`phat-so.js`)

| Số | Nguồn |
|---|---|
| Phát, thu theo nguồn, ngày, người | `so_cai`, từ ngày sau `so_cai_moc` |
| Phát, thu của ngày mở sổ cái và trước đó (dữ liệu cũ) | `nguon_ngay`, `nguon_nguoi` |
| Chip, điểm lưu hành | tổng `so_cai` (cộng chip đang treo và ở bàn Live); trang Báo cáo hiện phần lệch so với ví |
| Đặt, thắng cược | `tro_ngay` (không đổi) |
| Sự kiện đã nhận | `sk_nhan` (không đổi) |
| Trần phát mỗi ngày | `nguon_nguoi`, `nguon_ngay` |

Dữ liệu cũ: trước khi có sổ cái, mỗi ví chỉ được ghi một dòng `dau` (số dư lúc mở sổ), không có lịch sử. Ngày mở sổ cái cũng lấy từ sổ nguồn vì sổ cái chỉ phủ một phần ngày đó. Ngày mở ghi ở bảng `so_cai_moc`.

Trần chưa đọc sổ cái vì sổ cái ghi dòng ở cuối giao dịch: chốt hoa hồng nhiều người trong một giao dịch sẽ không thấy khoản vừa phát.

Khác nhau đã biết giữa hai sổ:
- `khong_ro` (ví đổi mà không đường nào nhận) chỉ có ở sổ cái. Không tính là phát miễn phí.
- `lech` (quản trị xác nhận lệch) chỉ có ở sổ nguồn: ví không đổi.
- `epbai` (ván DEV bị ép) lấy từ sổ cái, là phần ròng từng ván.
- Xóa tài khoản chưa chơi (`phongthu.js`): sổ nguồn thu cả chip đang treo trong ván dở, sổ cái chỉ thu chip trong ví (phần treo đã trừ lúc đặt).
- Tài khoản bị xóa hẳn trước khi có bảng `so_cai_loai` được tính là người.

## Sổ lớn: đề xuất gộp và dọn (chưa làm, không xóa gì)

Đo trên 1.000.000 dòng giả, 1.000 người, máy phiên cloud 4 lõi đang bận: tệp 101 MB; thống kê cả sổ 0,6 giây; lưu hành 0,3 giây; đối chiếu (`doiChieu`) 13 đến 19 giây, chủ yếu do kiểm đứt chuỗi (9 giây) và tìm `khong_ro` (5 giây). Máy chủ đứng trong lúc đó vì SQLite chạy đồng bộ.

Làm theo thứ tự, chỉ khi cần:

1. **Đối chiếu từ mốc (khi sổ quá khoảng 200.000 dòng).** Bảng `so_cai_kiem(den_id, pid, dv, sau, bam)`: sau một lần đối chiếu đạt, lưu số dư cuối từng người và mã băm SHA-256 nối tiếp của các dòng đã kiểm. Lần sau chỉ kiểm dòng mới, nối từ số dư đã lưu. Thỉnh thoảng kiểm lại toàn bộ ở luồng phụ và so mã băm.
2. **Bảng tổng theo ngày (khi trang Báo cáo chậm).** `so_cai_ngay(day, pid, dv, lydo, vao, ra, dong, dau_id, cuoi_id, sau_cuoi)` cho các ngày đã hết. Chỉ là bản tính sẵn: xóa đi dựng lại được, test so bảng tổng với dòng gốc.
3. **Chuyển tháng cũ sang tệp lưu (khi tệp quá khoảng 1 GB, cần chủ dự án duyệt).** Chép nguyên dòng của tháng đã đóng sang `so-cai-YYYY-MM.db`, so số dòng, tổng theo người và mã băm, rồi mới bỏ khỏi tệp chính. Tệp chính giữ số dư đầu kỳ từng người và mã băm của tệp lưu. Tệp lưu chỉ đọc, có sao lưu. Trigger đang chặn `DELETE`, nên bước này phải là một lệnh di trú riêng, có ghi nhật ký. Giữ trong tệp chính ít nhất thời gian cần tra biên lai (`dev/bienlai.js` đọc `so_cai` theo mã ván).

Không nên gộp nhiều ván thành một dòng ngay trong `so_cai`: mất biên lai từng ván và không kiểm được số dư sau từng lần.
