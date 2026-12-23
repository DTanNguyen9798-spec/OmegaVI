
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

## Tài Xỉu: đợt A (dung-hinh, 23/12/2026)

Commit `3b72dab` (đã có trên `origin/claude/dung-hinh-local`).

- Xong: 6 mặt xúc xắc ngà (mặt đối cộng bằng 7), đĩa sơn mài viền đồng, bát úp mở mỗi ván, hai thẻ cửa (dọc: nằm dưới đĩa), số tổng to hơn, chip ở cửa đã đặt. Script `assets/generated/nguon/taixiu_ban.py`, phần ghép `g/taixiu.js`, `g/taixiu.css`.
- Không sửa số dư, trả chip, tỉ lệ, luật (`games.js`, `choi.js`, `dev/choi.js` giữ nguyên). Chip đặt dùng lại hình `trong/lop/chip*.webp`.
- `node --test` trừ `live.test.js`: 224 đạt, 5 trượt, y hệt bản gốc `f3476ca`. `live.test.js`: 11 đạt, 1 trượt rồi treo, cũng trên bản gốc.
- Còn thiếu: nặn bát (B), lịch sử ván (B), biển thắng lớn (C), cân cửa và hũ (C, chờ chủ dự án), bản MD5, ô sảnh Tài Xỉu vẫn dùng xúc xắc đỏ cũ, chưa thử trên điện thoại thật.

## Rồng Hổ: dựng bản đầy đủ và ghép game (dung-hinh, 23/12/2026)

Commit `cf493ff`, đã push `claude/dung-hinh-local`.

- Xong: hai đầu rồng, hổ trên ô cược (mắt sáng luân phiên, sáng hẳn khi đặt, gầm khi thắng, Hòa thì cả hai sáng), lưng bài và J Q K mới (dùng chung Baccarat). Sửa lỗi chữ "RỒNG" bị tách dấu. Ghép ở `g/longho.css`, `g/ban.js` (2 dòng); nén hình bằng `nguon/longho_xuat.py`. Ảnh thử `thu-dung\rong-ho\game-*.png`.
- Không đổi tỉ lệ, luật, phần chip và số dư.
- `node --test` trừ `live.test.js`: 225 đạt, 4 trượt (các test này cũng trượt trên bản gốc). `live.test.js` treo cả trên bản gốc nên không chạy lại.
- Còn thiếu: ô sảnh Rồng Hổ vẫn hình cũ; J Q K là biểu tượng, chưa phải hình người; hổ còn vài chỗ vụn khi nhìn gần; đầu thú trên điện thoại khoảng 110 px (dưới mức 150 px mong muốn); băng cam khi thua giữ nguyên; góc cận khi lật (C), chưa thử trên điện thoại thật. `longhoban/lop/rong.webp`, `ho.webp` và `nguon/dausu.py` không còn dùng, chưa xóa.
