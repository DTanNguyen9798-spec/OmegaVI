# Công thức chuyển động mượt cho boss lưới (rút từ Kim Phượng, chưa áp cho 19 boss còn lại)

Mẫu: `CU.kimphuong` trong `dev/boss-cu-3.js`. Xem: `gui-nhan-vat/kim-phuong-bay-v2.mp4`, so cũ mới: `kim-phuong-truoc-sau.mp4`.
Cần `boss-gl.js` bản mới; bản của sân chơi vá bằng `boss-gl-chuyendong.diff` (`git apply`). Phải gộp CÙNG LÚC với `boss-cu-3.js`, thiếu thì Kim Phượng báo lỗi.

## Vì sao bản cũ chưa mượt
1. Cánh quay như kim đồng hồ rồi co theo trục, giữa nhịp còn 50% chiều dài: nhìn như xẹp rồi phồng hai lần mỗi nhịp.
2. Cánh chia 3 khớp, chỉ lệch pha nhau bằng hình sin nhỏ: gãy ở ranh đoạn.
3. Đuôi 3 đến 5 khớp nối tiếp: gấp khúc; vài lông cắt sai đường xương nên vỡ mảnh.
4. Ảnh xem thử chỉ 30 khung/giây; GIF còn chia 30/30/40 ms nên tự giật. Duyệt chuyển động bằng MP4 60 khung/giây.

## Ba công cụ mới trong boss-gl.js
| Gọi trong CU(b, X, S, D, V) | Dùng cho |
|---|---|
| `D(khop, s => độ)` | đuôi, râu, xúc tu, cổ dài: một dải cong liên tục, s = 0 gốc, 1 ngọn |
| `V(khop, canh3({...})(f))` | cánh, vây lớn: mặt quay 3 chiều quanh đường gốc, cộng dồn từ vai ra ngọn |
| `nhip(u)` | pha đập: xuống khoảng 40% chu kỳ, lên 60%, trơn mọi bậc |

Lưới (python): `D` cần khớp 4 phần `(tên, gốc, Chi.s, 22 điểm của Chi.C)`; `V` chỉ cần `(tên, vai, 1.)`. Lớp uốn mạnh xuất với `buoc=16`.

## Quy tắc
1. **Trễ pha từ gốc ra ngọn**, tính theo chu kỳ: thân 0,15; đầu cánh 0,15; ngọn đuôi 0,5 đến 0,8. Không để hai phần cùng pha.
2. **Không đối xứng**: lực nhanh, hồi chậm. Cánh, vây đẩy dùng `cos(nhip(p))`, không dùng `sin(p)`.
3. **Hồi thì thu lại**: lúc nâng, sải co 30%, lông khép 20%, ngọn rủ 12 độ; lúc đập thì vươn hết, quét về trước, mép sau vặn 20 độ.
4. **Thân ngược pha cánh**: cánh xuống thì thân lên (47 px trên hình 962 px). Đầu bù lại để gần như đứng yên, chân và đuôi kéo theo sau.
5. **Mọi đường phải trơn**: cấm `Math.abs(sin)`, `max(0, sin)`, `if` theo pha ở biên độ lớn; dùng `(.5 - .5 sin)^2`.
6. **Không đều như máy**: biên độ nhân `1 + .12 * b.n(i)`, mỗi lông đuôi một pha và một nhịp phụ `p * .5`.
7. **Đường xương vẽ đúng sống lông**, soi hình phóng to 3 lần. Gốc nằm dưới thân và có góc 0 tại s = 0 để không hở.

## Áp cho loài khác
- Chim (Băng Phượng, Phượng): `canh3` cho hai cánh, `D` cho đuôi. Nhìn chính diện thì `X` gần thẳng đứng, `B` nằm ngang hai bên.
- Cá, rồng, tre pha lê, lồng đèn, nhà táng: thân và đuôi `D`, trễ tăng dần; vây lớn `canh3` biên độ nhỏ; đầu bù ngược nhẹ.
- Bạch tuộc, râu: mỗi xúc tu một `D`, pha lệch nhau 0,1 đến 0,15.
- Hổ, rùa, cóc: đuôi `D`; thân nhún theo nhịp chân bằng `nhip`; chân vẫn dùng `X`.
- Xe, tàu, máy bay: không uốn thân; chỉ lấy quy tắc 2 (giật nhanh, hồi chậm) và 5.

## Kiểm trước khi duyệt
Gia tốc lớn nhất chia trung bình của ngọn nên dưới 2,5 (bản cũ 4,3; mới 2,1). Không khung trùng. Chỗ nối vòng không lớn hơn bước bên cạnh đáng kể. Xem cả lúc gầm (`g = 1`) và trúng đòn (`h = 1`).
