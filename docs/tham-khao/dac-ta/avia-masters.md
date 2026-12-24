# Đặc tả: Aviamasters (trò máy bay)

Nguồn: `anh/avia-masters/` (7 ảnh, gọi M1-M7) và `ghi-nhanh.md`. Lập 24/12/2026.
Quy ước: **[Thấy]** có trong ảnh; **[Ghi chú]** người chụp ghi; **[Đoán]** suy luận; **[Đề xuất]** ý cho OmegaVI.

**Tình trạng: CHƯA ĐỦ ẢNH.** Dừng ở màn khởi động, chưa ai thấy màn chơi. Đây là trò khác với Aviator (`aviator.md`) và Aviamasters 2; không lấy luật của hai trò đó gán sang.

## 1. Luật, cửa cược, bảng trả thưởng
Chưa rõ toàn bộ: cách thắng, hệ số, có rút giữa chừng hay không, mức cược, tỉ lệ hoàn trả.

## 2. Bố cục

Màn khởi động [Thấy, M7, khung 911x967]:

| Phần | x % | y % |
|---|---|---|
| Logo tên trò có đôi cánh vàng | 34-66 | 38-51 |
| Nút tròn vàng, tam giác đen | 47-53 | 53-60 |
| Logo hãng | 40-60 | 61-65 |
| Dòng "Nhấn để bắt đầu" | 41-59 | 96-98 |
| Nút nổi của trang chủ quản | 89-96 | 10-16 |

Kết quả tìm kiếm ở sảnh [Thấy, M1]: mỗi hàng có ảnh nhỏ bên trái, tên và hãng ở giữa, nút "Chơi" cam bên phải. Ảnh nhỏ là máy bay cánh kép đỏ trên nền xanh đậm, tên trò trên đôi cánh vàng.

Màn chơi, ngang và dọc: chưa rõ.

## 3. Trạng thái và thời gian
- Bấm Chơi, màn đen (M2), màn khởi động chờ bấm (M3-M7), sau đó chưa rõ.
- Khoảng cách 6-10 giây giữa các ảnh là độ trễ công cụ chụp, không phải nhịp của trò.

## 4. Chuyển động, hiệu ứng, ăn mừng
[Thấy qua so sánh ảnh]
- Máy bay đỏ nhỏ bay qua màn, để lại vệt khói tròn xanh xám; khói loãng dần thành chấm rồi mất (M7, M3, M5).
- Nút tròn khi nhỏ (M3) khi to (M4, M7); chữ "Nhấn để bắt đầu" lúc sáng, lúc mờ, lúc không thấy (M7, M5, M4).
- Tên hãng lúc sáng, lúc xám; có vài ngôi sao nhỏ rơi quanh (M3).
- Chu kỳ và cách lặp: chưa đo được. Nút phóng to thu nhỏ có vẻ là nhịp gọi bấm. [Đoán]

Trong ván, ăn mừng theo mức thắng: chưa rõ.

## 5. Màu, chất liệu, ánh sáng, chữ
- Nền gần đen, phẳng; vàng cam, đỏ, lam sáng cho logo; nút vàng tươi [Thấy].
- Logo và máy bay kiểu hoạt hình bóng, khối phồng, viền đậm [Thấy].
- Trong trò: chưa rõ.

## 6. Điểm hay, điểm dở
- Hay: máy bay lượn qua màn chờ cho biết ngay chủ đề; chỉ có một việc để bấm.
- Dở: nửa màn trống; chữ mời bấm mờ, có lúc biến mất; phong cách hoạt hình không hợp hướng người lớn của OmegaVI.
- Người chụp bấm không vào được [Ghi chú], do công cụ từ chối vì có lớp phủ; chưa biết người thật bấm có vào không.

## 7. Đề xuất cho OmegaVI
Chưa làm trò mới từ tệp này. Repo đã có Diều Gặp Gió với hình mới.

| Việc | Loại | Khó | Ưu tiên |
|---|---|---|---|
| Diều lượn chậm qua nền lúc chờ, dùng lại dải `dieu/lop/dv_dieu.webp`; tắt khi giảm chuyển động | Mã hiển thị, không cần hình mới | Dễ | C |
| Trò bay thứ hai | Hình, luật, máy chủ | Khó | C, chờ đủ ảnh |

Không dùng máy bay đỏ cánh kép, đôi cánh vàng hay tên của họ.

## 8. Ảnh còn thiếu
1. Người bấm tay vào "Nhấn để bắt đầu", chụp màn chơi lúc chờ, ngang và dọc.
2. Trang luật và bảng trả thưởng; tỉ lệ hoàn trả nếu có ghi.
3. Các nấc mức cược, cài đặt.
4. Một ván từ đầu tới cuối, cả thắng và thua: chỉ từ bản chơi thử không dùng tiền, 100-200 ms một ảnh.
