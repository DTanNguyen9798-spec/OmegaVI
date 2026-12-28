# Bỏ hình người trên lá bài (26/12/2026)

Chủ dự án yêu cầu: mọi trò bài bỏ hình người trên lá J, Q, K, thay bằng biểu tượng sang trọng. Số, chất, màu, bố cục lá và luật chơi giữ nguyên.

| Lá | Hình người cũ | Biểu tượng mới |
|---|---|---|
| J | hoàng tử đeo kiếm | khiên tròn sao tám cánh, hai kiếm bắt chéo |
| Q | hoàng hậu | hoa sen vàng nạm ngọc |
| K | vua có râu | vương miện nạm ngọc |

Lá đỏ dùng men đỏ, ngọc đỏ; lá đen dùng men đen, ngọc xanh.

## Kiểm kê

| Trò | Chỗ có hình người | Tệp |
|---|---|---|
| Baccarat, Rồng Hổ, Xì Dách, Poker Năm Lá, Poker Đổi Bài, Bài Cào, Mậu Binh, Liêng, Sâm Lốc, Tiến Lên, Tiến Lên Đếm Lá, Phỏm, Cao Thấp, Casino Live | lá trong ván, vẽ bằng `bnLa` (`g/ban.js`) hoặc `ssLaMoi` (`g/sanhsong.js`) | `longho/lop/{j,q,k}{do,den}.webp` |
| Bài Cào | ô sảnh | `baicao/lop/{j,q,k}.webp` |
| Poker Năm Lá | ô sảnh | `poker/lop/o_{js,qs,ks}.webp` |
| Poker Đổi Bài | ô sảnh | `pokerdoi/lop/l2.webp` |
| Cao Thấp | ô sảnh | `caothap/lop/o_ks.webp` |
| Xì Dách | ô sảnh | `xidach/lop/o_2.webp` |
| Sâm Lốc | ô sảnh | `samloc/lop/l1.webp` |
| Sảnh trên điện thoại | bản nhỏ của các hình trên | `sanh/lop/` (`sanhnho.py`) |

Đường dẫn tính từ `assets/generated/`. Không có hình người, không đổi: `pcard` (`art.js`), `la3d` (`games.js`), `sym.js`, ô sảnh Baccarat (`ks`, `qs` chỉ có chữ và chất), Mậu Binh, Tiến Lên, Phỏm, Liêng, Đếm Lá, lưng bài. Người chia bài và ảnh đại diện không phải lá bài nên giữ nguyên.

## Dựng lại

- Sáu biểu tượng: `longho_bai.py`. Đã lấy lại đúng bản webp dựng từ tệp này (commit `cf493ff`). Lớp ô sảnh Poker, Cao Thấp, Xì Dách lấy lại bản trước commit `470160a`, là bản ghép với chính sáu biểu tượng đó.
- Bài Cào, Poker Đổi Bài: `sauo_la.js` rồi `sauo.py T/ra T/la baicao/j,baicao/q,baicao/k,pokerdoi/l2`, xuất bằng `sauo_xuat.py T/ra chi ...` (bpy 5.3.1).
- Sâm Lốc: `o_samloc.js`, chỉ lấy lớp `l1`.
- Cuối cùng chạy `sanhnho.py`.
- `longho_nguoi.py` là bản hình người, đã khóa không cho chạy.
