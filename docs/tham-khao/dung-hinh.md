
## Rồng Hổ: script hình chính xác (viet-script, 23/12/2026)

Chưa commit, chưa ghép game. Ảnh thử: `D:\Code\OMEGAVI-thamkhao\thu-dung\rong-ho\` (xem `tong-hop.png` trước).

Script mới trong `D:\Code\OMEGAVI-dung\assets\generated\nguon\` (nạp `rongbien.py`, `cathuc.py`; không sửa hai tệp đó):

- `longho_dau.py`: `rong` (vàng ngọc, dùng lại đầu rồng đã duyệt, quay sang phải), `ho` (bạc sọc đen, dựng mới, quay sang trái), `rongmat`, `homat` (chỉ mắt phát sáng, nền đen).
- `longho_bai.py`: `lung` (lưng bài mặt trống đồng), `jdo jden qdo qden kdo kden` (kiếm khiên, sen, vương miện).

Lệnh (PowerShell, T là thư mục tạm):

```
$env:LUONG='8'; $env:NHANH='1'
D:\Code\OMEGAVI-bl\Scripts\python.exe D:\Code\OMEGAVI-dung\assets\generated\nguon\longho_dau.py T het
D:\Code\OMEGAVI-bl\Scripts\python.exe D:\Code\OMEGAVI-dung\assets\generated\nguon\longho_bai.py T het
```

`NHANH=.5` dựng nhỏ để thử. Thay `het` bằng tên hình, cách nhau dấu phẩy. `NHANH=1` là cỡ dùng thật: đầu 640x640, lưng 504x704, J Q K 400x400.

Cần giữ khi dựng hàng loạt:

- Dựng `rong` với `rongmat`, `ho` với `homat` cùng một `NHANH` để khớp khung. Không cắt sát từng ảnh riêng; nếu cắt thì dùng chung một khung cho cả cặp.
- Lớp mắt đặt chồng đúng vị trí, `mix-blend-mode:screen`, thêm `filter:blur` nhẹ để có quầng. Sáng luân phiên lúc chờ, sáng hẳn bên được đặt.
- Rồng đứng trái nhìn phải, hổ đứng phải nhìn trái. Không lật gương. Giữ hai đầu cùng cỡ, từ 150 px trở lên.
- Hổ dùng phòng lạnh (`AM[0]=False`), rồng dùng phòng ấm. Đổi chung một phòng thì bạc ngả hồng.
- Xuất webp giữ kênh trong, không tăng độ rực cho hổ (`ruc` trong `quayxuat.py` làm bạc ngả xanh).
- J Q K đặt vào chỗ hình chất to của `bnLa` (`g/ban.js`), giữ số và chất nhỏ bằng SVG. Lưng bài thay nền `.bn-lung` (`g/ban.css`), bỏ viền trắng 3 px vì ảnh đã có viền giấy.

Giữ nguyên của repo: bàn, phòng, chip (`trong/lop/chip*.webp`). `longhoban/nguon/dausu.py` (đầu sứ cũ) chỉ bỏ sau khi hình mới đã ghép xong.

Chưa đạt: hổ nhìn gần thì viền hàm dưới còn hơi giống ống, vài vết lông trên trán và gò mày bên khuất còn vụn; J Q K là biểu tượng, chưa phải hình người.
