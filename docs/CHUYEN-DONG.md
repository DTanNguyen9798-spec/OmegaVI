# Công thức chuyển động mượt cho boss lưới (bản v3)

Mẫu: `CU.kimphuong` trong `dev/boss-cu-3.js`; bạch tuộc, phượng, cá trê, cá nhà táng, ngân hổ trong `dev/boss-v3-muot.js` (lưới: `nguon/boss_luoi_v3.py`). Xem: `gui-nhan-vat/kim-phuong-bay-v3.mp4`, so v2 và v3: `kim-phuong-v2-v3.mp4`, các con khác: `gui-nhan-vat/boss-v3/`.
Cần `boss-gl.js` bản mới; bản của sân chơi vá bằng `boss-gl-chuyendong.diff` rồi `boss-gl-chuyendong-2.diff` (`git apply`, đúng thứ tự). Phải gộp CÙNG LÚC với `boss-cu-3.js`, `boss-v3-muot.js` và lưới mới, thiếu thì boss báo lỗi. `boss-v3-muot.js` nạp sau `boss-cu-1.js`, `boss-cu-3.js`.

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
| `nhip(u, .2)` | pha đập: lực nhanh, hồi chậm, trơn mọi bậc; `.2` mềm và nặng, `.28` gắt hơn |

Lưới (python): `D` cần khớp 4 phần `(tên, gốc, Chi.s, 22 điểm của Chi.C)`; `V` chỉ cần `(tên, vai, 1.)`. Lớp uốn mạnh xuất với `buoc=14` đến `20`. Xúc tu cuộn vòng: tính `s` bằng `theo_hinh()` (đi bên trong hình), không thì giác hút bị kéo dài qua khe hở.

## Quy tắc
1. **Trễ pha từ gốc ra ngọn**, tính theo chu kỳ: thân 0,15; đầu cánh 0,15; ngọn đuôi 0,5 đến 0,8. Không để hai phần cùng pha.
2. **Không đối xứng**: lực nhanh, hồi chậm. Cánh, vây đẩy dùng `cos(nhip(p))`, không dùng `sin(p)`.
3. **Hồi thì thu lại**: lúc nâng, ngọn cánh co tới 60%, lông khép 20%, ngọn rủ 12 độ; lúc đập thì vươn hết, quét về trước, mép sau vặn 20 độ.
4. **Thân ngược pha cánh**: cánh xuống thì thân lên (47 px trên hình 962 px). Đầu bù lại để gần như đứng yên, chân và đuôi kéo theo sau.
5. **Mọi đường phải trơn**: cấm `Math.abs(sin)`, `max(0, sin)`, `if` theo pha ở biên độ lớn; dùng `(.5 - .5 sin)^2`.
6. **Không đều như máy**: biên độ nhân `1 + .12 * b.n(i)`, mỗi lông đuôi một pha và một nhịp phụ `p * .5`.
7. **Đường xương vẽ đúng sống lông**, soi hình phóng to 3 lần. Gốc nằm dưới thân và có góc 0 tại s = 0 để không hở.

8. **Nhịp theo khối lượng**: Kim Phượng 1,5 giây một nhịp, cá nhà táng 2 giây. Đổi `LOAI.nhip` (số vòng mỗi giây lúc bay thường bằng `nhip × 1,22`).
9. **Cánh không được dẹt thành sợi**: `canh3` nhận `vom` (độ khum, px) và `giua: [e0, e1, nửa rộng]` (đường giữa bề ngang cánh). Chỗ khum bám theo góc đập, không bám theo bề rộng nhìn thấy, nếu không gia tốc vọt gấp 9 lần. Nửa rộng nhỏ hơn cánh thật thì mép trước rủ thành góc; `vom` quá lớn ở cánh hẹp thì đầu cánh cuộn vòng (cánh xa thử 80 bị hỏng, giữ 48). `do_canh()` trong `boss_luoi_v3.py` in sẵn số gợi ý.
10. Cánh hẹp, nhìn nghiêng lâu (Băng Phượng): thay `canh3` bằng `D` quay tăng dần từ vai.

## Áp cho loài khác
- Chim (Băng Phượng, Phượng): `canh3` cho hai cánh, `D` cho đuôi. Nhìn chính diện thì `X` gần thẳng đứng, `B` nằm ngang hai bên.
- Cá, rồng, tre pha lê, lồng đèn, nhà táng: thân và đuôi `D`, trễ tăng dần; vây lớn `canh3` biên độ nhỏ; đầu bù ngược nhẹ.
- Bạch tuộc, râu: mỗi xúc tu một `D`, pha lệch nhau 0,1 đến 0,15.
- Hổ, rùa, cóc: đuôi `D`; thân nhún theo nhịp chân bằng `nhip`; chân vẫn dùng `X`.
- Xe, tàu, máy bay: không uốn thân; chỉ lấy quy tắc 2 (giật nhanh, hồi chậm) và 5.

## Kiểm trước khi duyệt
Gia tốc lớn nhất chia trung bình của ngọn nên dưới 2,6 (bản đầu 4,3; v3 2,4). Diện tích cánh nhìn thấy không dưới khoảng 30% lúc xoè. Không khung trùng. Chỗ nối vòng không lớn hơn bước bên cạnh đáng kể. Xem cả lúc gầm (`g = 1`) và trúng đòn (`h = 1`).

## Khử răng cưa
`tao(cv, { muot })`: mặc định bật khử răng cưa 4 mẫu, hết bậc thang ở nếp gập và mép lưới. Đo bằng CPU ở 1366x768: khoảng 14,5 lên 19 ms mỗi khung; máy có card đồ họa chưa đo. Mức đồ họa `nhe`, `ratnhe` nên truyền `{ muot: false }`.
