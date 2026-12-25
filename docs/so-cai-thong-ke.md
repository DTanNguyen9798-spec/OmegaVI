# Thống kê chip đọc từ sổ cái (chỉ DEV)

## Số nào lấy ở đâu (`phat-so.js`)

| Số | Nguồn |
|---|---|
| Phát, thu theo nguồn, ngày, người | `so_cai`, từ ngày sau `so_cai_moc` |
| Phát, thu của ngày mở sổ cái và trước đó (dữ liệu cũ) | `nguon_ngay`, `nguon_nguoi` |
| Lãi lỗ ván DEV bị ép (`epbai`) | `nguon_ngay`, `nguon_nguoi`, mọi ngày |
| Chip, điểm lưu hành | tổng `so_cai` (cộng chip đang treo và ở bàn Live); trang Báo cáo hiện phần lệch so với ví |
| Đặt, thắng cược | `tro_ngay` (không đổi) |
| Sự kiện đã nhận | `sk_nhan` (không đổi) |
| Trần phát mỗi ngày | `nguon_nguoi`, `nguon_ngay` |

Dữ liệu cũ: trước khi có sổ cái, mỗi ví chỉ được ghi một dòng `dau` (số dư lúc mở sổ), không có lịch sử. Ngày mở sổ cái cũng lấy từ sổ nguồn vì sổ cái chỉ phủ một phần ngày đó. Ngày mở ghi ở bảng `so_cai_moc`.

Cột `at` của dòng là giờ lúc đường đó báo lý do (cùng lúc sổ nguồn ghi ngày), không phải giờ chốt giao dịch: giao dịch vắt qua nửa đêm đúng ngày mở sổ không bị tính ở cả hai sổ. Dòng `dau` lấy giờ bắt đầu giao dịch.

Trần chưa đọc sổ cái vì sổ cái ghi dòng ở cuối giao dịch: chốt hoa hồng nhiều người trong một giao dịch sẽ không thấy khoản vừa phát.

Khác nhau đã biết giữa hai sổ:
- `khong_ro` (ví đổi mà không đường nào nhận) chỉ có ở sổ cái. Không tính là phát miễn phí.
- `lech` (quản trị xác nhận lệch) chỉ có ở sổ nguồn: ví không đổi.
- `epbai` (ván DEV bị ép): sổ cái ghi từng bước (đặt, trả), và bước đặt trước khi bị ép mang tên `van:`, nên cộng từ sổ cái ra sai lãi lỗ với trò nhiều bước. Báo cáo lấy từ sổ nguồn, là phần ròng từng ván.
- Xóa tài khoản chưa chơi (`phongthu.js`): sổ nguồn thu cả chip đang treo trong ván dở, sổ cái chỉ thu chip trong ví (phần treo đã trừ lúc đặt).
- Tài khoản bị xóa hẳn trước khi có bảng `so_cai_loai` được tính là người.

## Đối chiếu không chặn máy chủ (đã làm)

`GET /api/admin/socai` gọi `soCai.doiChieuNen()`: một luồng phụ mở kết nối chỉ đọc, đếm **cả sổ** trên một ảnh chụp nhất quán rồi trả kết quả. Không dùng mốc, nên dòng cũ bị sửa vẫn lộ ra ở mọi lần đối chiếu. Mỗi lúc chỉ một luồng; ai hỏi khi luồng đang chạy thì dùng chung lần kế tiếp. Ví vừa bị sửa thẳng, chưa kịp ghi sổ, được xem lệch ngay trong giao dịch của yêu cầu.

Cách đếm đổi từ năm câu SQL sang đọc sổ một lượt theo `id`, cộng bằng BigInt; `test/vi.test.js` so với cách đếm SQL cũ trên sổ bị phá. Ví thiếu một mục điểm (`free`, `paid`, `locked`) nay tính mục đó là 0; trước đây ví như vậy không bao giờ bị báo lệch.

Đo trên 1.002.000 dòng giả, máy phiên cloud đang quá tải (load khoảng 35 trên 4 lõi): kết quả về sau 13,5 giây, vòng lặp máy chủ đứng lâu nhất 43 mili giây. Đếm ngay ở luồng chính (chỉ lệnh `node dev.js doichieu` còn dùng) 11,7 giây. Các câu SQL cũ cùng máy, cùng lúc quá tải: riêng bốn câu chính cộng lại khoảng 27 giây.

## Sổ lớn: đề xuất gộp và dọn (chưa làm, không xóa gì)

Đo trước đó trên 1.000.000 dòng giả: tệp 101 MB; thống kê cả sổ 0,6 giây; lưu hành 0,3 giây. Hai câu này nay chạy ở luồng phụ (`baocao-dev-luong.js`, DEV).

Làm theo thứ tự, chỉ khi cần:

1. **Đối chiếu từ mốc (khi chờ kết quả quá lâu).** Bảng `so_cai_kiem(den_id, pid, dv, sau, bam)`: lưu số dư cuối từng người và mã băm SHA-256 của các dòng đã kiểm, lần sau chỉ kiểm dòng mới. Dòng cũ bị sửa chỉ lộ ở lần kiểm toàn bộ, nên vẫn phải kiểm lại toàn bộ định kỳ.
2. **Bảng tổng theo ngày (khi trang Báo cáo chậm).** `so_cai_ngay(day, pid, dv, lydo, vao, ra, dong, dau_id, cuoi_id, sau_cuoi)` cho các ngày đã hết. Chỉ là bản tính sẵn: xóa đi dựng lại được, test so bảng tổng với dòng gốc.
3. **Chuyển tháng cũ sang tệp lưu (khi tệp quá khoảng 1 GB, cần chủ dự án duyệt).** Chép nguyên dòng của tháng đã đóng sang `so-cai-YYYY-MM.db`, so số dòng, tổng theo người và mã băm, rồi mới bỏ khỏi tệp chính. Tệp chính giữ số dư đầu kỳ từng người và mã băm của tệp lưu. Tệp lưu chỉ đọc, có sao lưu. Trigger đang chặn `DELETE`, nên bước này phải là một lệnh di trú riêng, có ghi nhật ký. Giữ trong tệp chính ít nhất thời gian cần tra biên lai (`dev/bienlai.js` đọc `so_cai` theo mã ván).

Không nên gộp nhiều ván thành một dòng ngay trong `so_cai`: mất biên lai từng ván và không kiểm được số dư sau từng lần.
