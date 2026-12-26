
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
- Không sửa số dư, trả chip, tỉ lệ, luật (`games.js`, `choi.js`, `g/choi.js` giữ nguyên). Chip đặt dùng lại hình `trong/lop/chip*.webp`.
- `node --test` trừ `live.test.js`: 224 đạt, 5 trượt, y hệt bản gốc `f3476ca`. `live.test.js`: 11 đạt, 1 trượt rồi treo, cũng trên bản gốc.
- Còn thiếu: nặn bát (B), lịch sử ván (B), biển thắng lớn (C), cân cửa và hũ (C, chờ chủ dự án), bản MD5, ô sảnh Tài Xỉu vẫn dùng xúc xắc đỏ cũ, chưa thử trên điện thoại thật.

## Rồng Hổ: dựng bản đầy đủ và ghép game (dung-hinh, 23/12/2026)

Commit `cf493ff`, đã push `claude/dung-hinh-local`.

- Xong: hai đầu rồng, hổ trên ô cược (mắt sáng luân phiên, sáng hẳn khi đặt, gầm khi thắng, Hòa thì cả hai sáng), lưng bài và J Q K mới (dùng chung Baccarat). Sửa lỗi chữ "RỒNG" bị tách dấu. Ghép ở `g/longho.css`, `g/ban.js` (2 dòng); nén hình bằng `nguon/longho_xuat.py`. Ảnh thử `thu-dung\rong-ho\game-*.png`.
- Không đổi tỉ lệ, luật, phần chip và số dư.
- `node --test` trừ `live.test.js`: 225 đạt, 4 trượt (các test này cũng trượt trên bản gốc). `live.test.js` treo cả trên bản gốc nên không chạy lại.
- Còn thiếu: ô sảnh Rồng Hổ vẫn hình cũ; J Q K là biểu tượng, chưa phải hình người; hổ còn vài chỗ vụn khi nhìn gần; đầu thú trên điện thoại khoảng 110 px (dưới mức 150 px mong muốn); băng cam khi thua giữ nguyên; góc cận khi lật (C), chưa thử trên điện thoại thật. `longhoban/lop/rong.webp`, `ho.webp` và `nguon/dausu.py` không còn dùng, chưa xóa.

## Bắn cá Jackpot Fishing ("Bãi Cát Trong"): sinh vật giá trị cao (viet-script, 23/12/2026)

Chưa commit, chưa ghép game, chưa dựng đủ khung. Ảnh thử: `D:\Code\OMEGAVI-thamkhao\thu-dung\jackpot-fishing\` (`tong-hop.png`, `co-that-1280x720.png` với nền cát chỉ để thử, `vong-boi.png` 12 khung, và 4 ảnh lẻ).

Script mới: `D:\Code\OMEGAVI-dung\assets\generated\nguon\baicat.py` (nạp `cathuc.py`, không sửa tệp cũ).

| Tên | Con | Số khung | Thay cho |
|---|---|---|---|
| `bcduoi` | cá đuối ó sao | 48 | `duoi` (chấm bi, trông như đồ chơi) |
| `bcrua` | đồi mồi mai hổ phách | 48 | `rua` (xanh lá chói) |
| `bcghe` | ghẹ xanh, chân bơi mái chèo | 36 | `cua`, `cuadong` (nhựa trơn) |
| `bcmuc` | mực ống có đốm sáng | 48 | `muc` (hồng phẳng) |

Lệnh (PowerShell, T là thư mục tạm; lặp lệnh ghép cho từng tên):

```
$env:LUONG='8'; $env:PYTHONUTF8='1'
D:\Code\OMEGAVI-bl\Scripts\python.exe D:\Code\OMEGAVI-dung\assets\generated\nguon\baicat.py T het
D:\Code\OMEGAVI-bl\Scripts\python.exe D:\Code\OMEGAVI-dung\assets\generated\nguon\ghep.py bcduoi T\bcduoi T\bcduoi.webp
```

Thử nhanh: `baicat.py T bcrua 48 0,12` (chỉ khung 0 và 12), `NHANH=.5` dựng nhỏ. Đo được 48 khung hết 5 phút; đủ 180 khung ước 20 phút.

Cần giữ khi dựng hàng loạt:

- Đầu quay sang phải (riêng mực: chóp áo đi trước, tay kéo sau). Nhìn từ trên nên đặt `tren: 1` trong `LU_DANG` để xoay theo hướng bơi.
- Không đổi khung 1,6 đơn vị và `dx`: đuôi cá đuối và xúc tu mực vừa sát mép. Đã kiểm 12 khung, không con nào bị cắt.
- Giữ đèn trong `quay()`: đèn chính cao trên trái, viền thấp quanh thân, để xoay hướng nào cũng còn khối.
- Bóng đổ do game vẽ từ dải `b` mà `ghep.py` xuất kèm, lệch xuống phải; không nướng bóng vào hình.
- Dòng thông số `ghep.py` in ra chép vào `LU_ANH`. Phải lấy lại từ bản đủ khung, không dùng số của bản thử.
- 12 khung nặng 125 đến 208 KB, đủ khung ước 0,5 đến 0,8 MB mỗi con. Muốn nhẹ thì thêm 4 tên vào bảng `CO` của `ghep.py` (khoảng 400), không giảm số khung.

Giữ nguyên của repo, đã xem và đạt: trùm `rongdau` + `rongthan`, `quy`, `thuyquai`, `casau`, `lunggu`; cá lớn `map`, `kiem`, `nghe`, `voitrang`, `baba`.

Chưa đạt, chưa làm: mắt đồi mồi gần như khuất khi nhìn từ trên; mai ghẹ hơi mờ nét ở giữa khi phóng to; vệt sáng trên cánh cá đuối còn vụn. Cá ông và mực lá khổng lồ (ưu tiên B) chưa dựng, nên trò này chưa có trùm riêng nhìn từ trên; tạm dùng `quy`. Hệ số từng con: đặc tả ghi chưa rõ.

## Xóc Đĩa Mini: đợt A (dung-hinh, 23/12/2026)

Commit `92aaa94` (gộp nhánh chính ở `5e5fd84`), đã push `claude/dung-hinh-local`.

- Xong: quân hai mặt (đỏ thoi vàng, ngà vòng chàm), khung gỗ sơn, thẻ cửa sáng khi trúng và tối khi thua, bát úp lúc đặt, lắc rồi trượt mở, vị trí quân ngẫu nhiên không chồng, sáu cửa ngang và dọc, chip ở cửa đã đặt, tia sau đĩa. Đĩa, bát, hai thẻ Chẵn/Lẻ dùng lại hình Tài Xỉu. Script `assets/generated/nguon/xocdia_ban.py`, ghép `g/xocdia.js`, `g/xocdia.css`. Ảnh thử `thu-dung\xoc-dia\`.
- Không đổi tỉ lệ, luật, số dư, trả chip (`mini.js` giữ nguyên).
- `node --test` trừ `live.test.js`: 224 đạt, 5 trượt, y hệt bản trước khi sửa.
- Còn thiếu: Cược lại, Gấp đôi (đụng tập cược, chưa làm); nặn (B); lịch sử, bảng cầu (B); biển thắng lớn riêng (C), hũ (C); bàn Live và ô sảnh vẫn hình cũ; màn dọc 390x844 còn cuộn 3 px; chưa thử trên điện thoại thật.

## Bầu Cua: hình cỡ nhỏ và xúc xắc (viet-script, 23/12/2026)

Chưa commit, chưa ghép game, chưa dựng bản đầy đủ. Ảnh thử: `D:\Code\OMEGAVI-thamkhao\thu-dung\bau-cua\` (xem `tong-hop.png` trước; có hàng thử 90, 54, 36, 24 px).

Giữ nguyên của repo: sáu con vật lớn trong ô cược (`trong/lop/bc*.webp`, script `baucua_that.py`) đã tả thực và đạt, không dựng lại. Điểm 3 của Bầu Cua trong `docs/danh-gia-giao-dien.md` là chấm bộ mặt cười cũ, không còn đúng với sáu hình này.

Chỗ yếu đã làm: hình lớn thu xuống mặt xúc xắc thì nai chìm vào nền ngà, cua và tôm cùng đỏ; mắt cua lớn rời khỏi cuống; xúc xắc ở ô sảnh (`baucua/lop/x1..x3`) vẫn là mặt cười.

Script mới trong `D:\Code\OMEGAVI-dung\assets\generated\nguon\`:

- `baucua_xx.py` (chạy độc lập): con vật pháp lam, men màu trong chỉ vàng. `<con>` là `nai bau ga ca cua tom`.
  - `mat_<con>`: mặt xúc xắc ngà, 512 px, nén còn 256.
  - `con_<con>`: riêng con vật nền trong, 384 px, nén còn 192, cho lịch sử, thống kê, nhãn x2 x3.
  - `nam1`, `nam2`, `nam3`: viên nằm nghiêng thấy ba mặt, 384 px, cho ô sảnh.
- `baucua_cua.py`: con cua lớn như cũ, chỉ nối lại mắt (nạp `baucua_that.py`, không sửa tệp đó). Ra `cua.png`, nén 288 px thay `trong/lop/bccua.webp`.

Lệnh (PowerShell, T là thư mục tạm, để đường dẫn đầy đủ):

```
$env:LUONG='8'; $env:NHANH='1'; $env:PYTHONUTF8='1'
D:\Code\OMEGAVI-bl\Scripts\python.exe D:\Code\OMEGAVI-dung\assets\generated\nguon\baucua_xx.py T het
D:\Code\OMEGAVI-bl\Scripts\python.exe D:\Code\OMEGAVI-dung\assets\generated\nguon\baucua_cua.py T 576
```

`NHANH=.5` dựng nhỏ để thử: khoảng 35 đến 40 giây mỗi hình khi máy đang chạy việc khác. Bản `NHANH=1` chưa đo.

Cần giữ khi dựng hàng loạt:

- Màu từng con: nai nâu sừng hổ phách, bầu xanh ngọc đai đỏ, gà hổ phách đuôi lục, cá lam, cua đỏ, tôm cam. Không tăng độ rực bằng `quayxuat.py`, cua và tôm sẽ gần nhau lại.
- Không vẽ đường ngang trên mai cua: bản thử đầu nhìn thành miệng cười.
- Ghép mặt xúc xắc theo cách của Tài Xỉu trong `g/taixiu.css`: ảnh nền cho `.cube i`, ẩn svg. Hiện `bcCube` (`fx.js`) chưa ghi con nào ở mặt nào, cần thêm `data-n` hoặc tương đương. Nền ngà cùng tông với `taixiu/lop/mat*.webp`, dùng chung `--loi:#cbbc9b`.
- Bản mờ và bản sáng làm bằng CSS trên `con_*` (`opacity`, `brightness`, `drop-shadow`), không dựng thêm ảnh.
- Lăn xúc xắc do khối `.cube` CSS xoay sáu mặt này, không cần khung lăn riêng.
- `nam1..3` có khung riêng, chưa khớp vị trí `x1..x3` (640x640) của ô sảnh: cần đặt lại vị trí trong `g/anh.js` hoặc ghép lên khung 640.

Chưa đạt, chưa làm: chỉ vàng của nai hơi chìm trên nền rất tối ở cỡ 22 px, nên dùng từ 32 px; mặt bên của `nam1`, `nam2` xiên nhiều nên cá và tôm khó đọc; nền sảnh, quả bầu nhựa ở sảnh, khung, đĩa, bát của Bầu Cua chưa đụng tới; chưa xem trong game thật.

## Bắn cá: bốn con giá trị cao ghép vào game (dung-hinh, 23/12/2026)

Commit `0f6dcbd`, gộp nhánh chính ở `cb1da7a`, đã push `claude/dung-hinh-local`.

- Xong: dựng đủ khung bằng `baicat.py` và thay hình: cá đuối ó (`ca/lop/duoi`), đồi mồi (`ca/lop/rua`), mực ống (`ca/lop/muc`) trong Mẻ Lưới Đầy; ghẹ xanh (`longcung/lop/cua`) trong Long Cung. Có dải bóng đổ `b`, mực có quầng xanh `q`. Dựng và ghép lại bằng `assets/generated/nguon/baicat.sh <thư mục tạm>` (phải chạy lại nếu `xuatca.sh`/`lamca.sh` đè lên bốn hình này).
- `g/luoi.js`: cập nhật `LU_ANH`; bốn con tắt uốn thân thêm của game (mực vẫn uốn nhẹ, xoay theo hướng bơi). Cua giáp giữ vùng trúng đạn như cũ (`cao: 40`). Không đổi hệ số, tỉ lệ, số dư.
- `node --test` trừ `live.test.js`: sau khi gộp nhánh chính 229 đạt, 5 mục trượt (trước khi gộp 224 đạt, 5 trượt, đúng số đã ghi ở các mục trên); không mục nào thuộc bắn cá.
- Ảnh thử `thu-dung\jackpot-fishing\game-*.png`.
- Còn thiếu: `cuadong` (Cua đồng, Miền Tây) chưa thay vì ghẹ xanh là con biển, cần một con cua đồng riêng; trên nền tối Long Cung ghẹ hơi chìm; bóng đổ trên nền tối khó thấy; cá ông, mực lá khổng lồ (trùm nhìn từ trên) chưa dựng; chưa thử trên điện thoại thật.

## Bầu Cua: dựng bản đầy đủ và ghép game (dung-hinh, 23/12/2026)

Commit `b6f93b8` (gộp nhánh chính ở `cadc5c3`), đã push `claude/dung-hinh-local`.

- Xong: xúc xắc ngà pháp lam (`baucua/lop/mat*`), cua lớn nối lại mắt, đĩa và bát dùng lại của Tài Xỉu, ô sảnh dùng xúc xắc mới và quả bầu tả thực, tỉ lệ x1 · x2 · x3 trong ô, ô trúng có viền lửa và nhãn số viên, chip ở cửa đã đặt, nút Cược lại và Gấp đôi, luật ghi "Hoàn trả trung bình khoảng 92,1%" (199/216; khi quản trị đổi mức thì dòng của `g/tile.js` thay). Ghép `g/baucua.js`, `g/baucua.css`; nén hình `nguon/baucua_xuat.py`. Ảnh thử `thu-dung\bau-cua\game\`.
- Nút Lắc: nằm trong màn ở 1280x720, 1280x600, 1366x650, 390x844, 360x640, 844x390.
- Không đổi luật, tỉ lệ, số dư, trả chip. Cược lại và Gấp đôi chỉ xếp cửa đặt trước khi lắc.
- `node --test` trừ `live.test.js`: 233 đạt, 5 trượt (4 trượt sẵn, thêm 1 mục Casino Live trong `quantri.test.js` chập chờn theo giờ, trượt cả trên bản gốc).
- Có sửa 2 dòng `ssMatBc` trong `g/sanhsong.js` (cloud cũng đang sửa tệp này).
- Còn thiếu: lịch sử và thống kê ván (B), nặn (B), biển thắng lớn riêng (C), hũ (C), máy trạng thái ở máy chủ (A trong đặc tả, chưa làm vì đụng phần tiền); 844x390 còn cuộn 2 px; 360x640 dòng luật phải cuộn mới thấy hết; `nam1..3` đã ghép vào `x1..x3` nhưng sảnh dùng cảnh vẽ động nên ít thấy; chưa thử trên điện thoại thật.

## Mini Poker: phần hình A/B (dung-hinh, 23/12/2026)

Commit `0e80c2e` (gộp nhánh chính ở `d9efe0a`), đã push `claude/dung-hinh-local`.

- Xong: khay 5 ô (gỗ mun, nỉ ngọc, viền đồng) và nền gỗ mun (`nguon/poker_ban.py`, `poker/lop/khay.webp`, `go.webp`), bộ bài mới (bnLa, lưng trống đồng), 5 cột cuộn nhòe dừng trái sang phải nhịp cố định, lá thắng nhô lên và lá kia tối, dải tên tổ hợp, tia sau bài (cù lũ, tứ quý), quạt 5 lá và mưa chip (thùng phá sảnh, sảnh rồng), bảng hệ số có dòng sáng kèm xác suất 1/N, nút Chia mới, bố cục ngang (bảng bên trái). Ghép `g/poker.js`, `g/poker.css`. Ảnh thử `thu-dung\mini-poker\` (`tong-*.png`).
- Không đổi hệ số, luật, số dư, trả chip. `mini.js` chỉ đổi mấy dòng diễn hình trong nút Chia (nhánh `claude/may-chu-giu-chip` nếu tách hàm diễn thì gọi `pkCuon(bài cũ)` và `pkMung(bậc)`).
- `node --test` trừ `live.test.js`: 239 đạt, 5 trượt, y hệt bản trước khi sửa.
- Còn thiếu: hũ, ô hũ, cảnh nổ hũ (không làm theo yêu cầu); 3 máy, Siêu tốc, Tự động, lịch sử; ô sảnh riêng vẫn hình cũ (`g/anh.js`, `sanhsong.js`); chưa thử trên điện thoại thật.

## Cao Thấp và Thả Bi: phần hình ưu tiên A (dung-hinh, 23/12/2026)

Commit `1e0717c` (Cao Thấp), `f742fc2` (Thả Bi), gộp nhánh chính ở `e53ff05`, đã push `claude/dung-hinh-local`. Ảnh thử `thu-dung\cao-thap\`, `thu-dung\tha-bi\` (`tong.png`).

Cao Thấp
- Lỗi "lá A hiện x0.00": đã được sửa sẵn từ commit `b7e5d47` (nút ghi "Không có lá cao hơn"); chạy thử lại trên trình duyệt đúng như vậy. Không sửa phần tính tiền; `danh-gia-giao-dien.md` và `viec-can-lam.md` còn ghi lỗi cũ.
- Xong: khung chơi ngang và dọc, hai nút lớn Cao/Thấp (mở, nhấn, khóa, đang lật) kèm hệ số và số bậc trúng, bộ bài mới, dải lá đã ra, dấu "Đúng" / "Chưa đúng", nút Lật bài và Dừng. `nguon/caothap_ban.py`, `g/caothap.css`, khối `PLAY.caothap` trong `games.js` (chỉ phần vẽ). Luật giữ nguyên (A lớn nhất, bằng là thua).
- Còn thiếu: lá xòe quạt khi dừng thắng lớn (B), lịch sử lượt, ô sảnh vẫn hình cũ; 360x640 lúc chờ đặt phải cuộn mới thấy nút Lật bài (127 px).

Thả Bi
- Xong: bảng "đài quan sát đêm", đinh sao thường và lóe, bi thủy tinh có đuôi sáng, ô bốn màu (dưới x1 xám lam), rơi nhanh khoảng 1,2 s, ô lún, số nổi, cột sáng từ x2, sóng sáng qua đinh từ x10, dải 8 kết quả gần nhất, bảng lớn trên màn ngang. `nguon/thabi_ban.py`, `g/thabi.js`, `g/thabi.css`. Không sửa `mini.js`, giữ 8 hàng và ba mức Êm/Vừa/Gắt.
- Còn thiếu: nhiều bi cùng lúc, thả tự động (đụng phần tiền), dải chữ mức x50 (repo tối đa x29), ô sảnh vẫn hình cũ; 360x640 cuộn 19 px.

Chung
- `node --test` trừ `live.test.js`: 240 đạt, 4 trượt (4 mục này cũng trượt trên bản trước khi sửa).
- Chưa thử trên điện thoại thật.
- Gộp với `claude/may-chu-giu-chip`: `games.js` tự gộp; `mini.js` xung đột ở phần Mini Poker (không do hai trò này), hàm `pkDien` của nhánh đó cần gọi `pkCuon`, `pkMung`.

## Cao Thấp (sửa), Sicbo và Tài Xỉu Hai Nhịp (dung-hinh, 23/12/2026, dừng sớm vì tắt máy)

Commit `5d52c09` (Cao Thấp), `d74ea82` (Sicbo, Hai Nhịp), gộp nhánh chính ở `81dffdb`, đã push `claude/dung-hinh-local`. Ảnh thử trong thư mục tạm của phiên (`C:\Users\Admin\AppData\Local\Temp\claude\s\606992191788\scratchpad\sbsau\`, chưa chép sang `thu-dung`, có thể mất).

- Cao Thấp: 360x640 không còn cuộn, nút Lật bài và Dừng thấy ngay (kiểm thêm 375x667, 320x568; 360x560 còn cuộn 17 px nhưng nút vẫn thấy).
- Sicbo: khung nỉ viền gỗ đồng mới (`nguon/sicbo_ban.py`), đĩa và bát của Tài Xỉu, bát úp lúc chờ, lắc rồi mở, dải "14 · Tài", hình xúc xắc ngọc trên ô, chip ở cửa đã đặt, ô trúng sáng và ô khác tối, màn rộng (từ 1000x620) hiện cả bàn không chia thẻ. 1280x720 không cuộn, đĩa không đè chữ. `g/sicbo.js`, `g/sicbo.css`; không sửa `g/so.js`.
- Hai Nhịp: hai thẻ Tài/Xỉu lớn ghi hệ số và tiền đã đặt từng nhịp, thanh ba bước, viên chưa mở nằm dưới bát nhỏ, dải tổng điểm, khung đỏ riêng. Giữ xúc xắc vàng và ngọc đang có (không đổi sang ngà).
- Không đổi luật, hệ số, số dư, trả chip.
- `node --test` trừ `live.test.js`: 280 đạt, 5 trượt, các mục trượt y hệt bản trước khi sửa (quay.test.js, Casino Live, nghi vấn, no hũ, 300 người).
- Còn dở: điện thoại thấp phải cuộn (Sicbo 360x640 khoảng 164 đến 193 px nhưng hàng chip và nút Lắc bám đáy; Hai Nhịp 360x640 cuộn khoảng 105 đến 162 px, hai thẻ và Mở luôn thấy ngay còn hàng chip phải cuộn một phần; Sicbo 844x390 cuộn 57 đến 82 px); luật thu chip ở 380 px thêm cuối cùng chưa chụp lại; chưa làm Gấp đôi, chủ thể trang trí (C), cam kết SHA-256; Sicbo gộp với `claude/may-chu-giu-chip` chưa thử (`g/sicbo.js` chỉ bọc `PLAY.sicbo`); chưa thử trên điện thoại thật.

## Ô sảnh: Rồng Hổ, Xóc Đĩa, Mini Poker, Cao Thấp, Thả Bi (dung-hinh, 24/12/2026)

Chưa commit (agent không chạy git). Không dựng Blender mới.

- Xong: cảnh động trong `g/sanhsong.js` dùng hình trong trò (đầu rồng, hổ và lá bài mới; quân hai mặt; khay gỗ 5 ô; hai nút Cao/Thấp; bảng sao, bi thủy tinh, hệ số mức Vừa). Lớp tĩnh `*/lop/o_*.webp` ghép bằng `assets/generated/nguon/o_sanhmoi.js`, khai ở `g/anh.js`; bỏ kiểu `hamt, hamp, raut, raup` trong `g/anh.css`.
- `node --test` trừ `live.test.js`: 403 đạt, 0 trượt. Ảnh thử 375x667 và 1280x720.
- Bổ sung: băng quảng cáo Rồng Hổ đã đổi sang cùng cảnh đầu rồng, đầu hổ, lá bài mới; bỏ mã cảnh giao chiến và sửa `test/sanhsong.test.js`.
- Còn thiếu: `longho/lop/chien0..2`, `nguon/rongho` và hình ô cũ không còn dùng, chưa xóa; chưa thử trên điện thoại thật.

## Bắn cá: cua đồng riêng cho Sông Nước Miền Tây (viet-script, 24/12/2026, chưa commit)

- Trước đó `cuadong` là cua đỏ chấm vàng (thân của Cua giáp cũ thêm gai). Nay là con dựng mới `bccua` trong `assets/generated/nguon/baicat.py`: mai nhẵn nâu ô liu, tám chân nhọn, càng phải to, càng trái bằng 0,64.
- Lệnh: `baicat.py <thư mục tạm> bccua` (56 khung, 500 px, khoảng 3 phút), rồi `QL=45 ghep.py cuadong <thư mục tạm>/bccua assets/generated/mientay/lop/cuadong.webp`. `baicat.sh` đã có dòng này; phải chạy lại nếu `dungbo.py mientay` đè lên. `thembk.py`, `ghep.py` thêm mục `cuadong`.
- `g/luoi.js`: dòng `LU_ANH.cuadong` mới, tắt uốn thân, đặt `cao: 39.3948` để vùng trúng đạn đúng như cũ (0,36 x 109,43). Dựng lại thì giữ số này. Không đổi hệ số, tỉ lệ, số dư.
- Ảnh thử `thu-dung\jackpot-fishing\game-mientay-*.png` (1280x720, 390x844; vài con được ép ra giữa màn để chụp).
- `node --test` trừ `live.test.js`: 403 đạt, 0 trượt.
- Còn thiếu: chưa thử trên điện thoại thật.

## Diều Gặp Gió: hình mới diều, nền trời, đứt dây (dung-hinh, 24/12/2026, chưa commit)

- Diều sáo cánh trăng khuyết (trống đồng, ba ống sáo): `nguon/dieu_sao.py` (bpy, 48 khung) ra `dieu/lop/dv_dieu.webp`. Mây, ngân hà, trăng, làng ven sông: `nguon/dieu_canh.py` (numpy) ra `dv_may0..2, dv_sao, dv_trang, dv_lang`.
- `g/bay.js`: dải lụa, cuộn dây, đứt dây (lóe sáng, sợi toé, dây quật về, diều nhào lộn). Chỉ hiển thị; không đổi luật, hệ số, thời điểm thu, chip. `g/bay.css`, `g/anh.js`, `g/sanhsong.js` không đổi.
- `node --test` 418 đạt, 0 trượt. Ảnh thử 375x667 và 1280x720: `thu-dung\dieu\`.
- Còn thiếu: ô sảnh vẫn dùng diều cũ (`g/sanhsong.js`, `g/anh.js`); chưa thử điện thoại thật; chưa đo độ mượt ở mức đồ hoạ Nhẹ.

## Baccarat: huy hiệu điểm, ô bài, vén bài, biển kết quả (dung-hinh, 24/12/2026, chưa commit)

- Đã có từ trước (không làm lại): bàn tím, lưng bài và J Q K, vén góc, lá thứ ba nằm ngang, bảng cầu.
- Mới: huy hiệu điểm Con xanh / Cái đỏ và biển kết quả CON THẮNG / CÁI THẮNG / HÒA dựng Blender (`nguon/baccarat_bien.py`, ra `baccarat/lop/bien_*.webp`, `diem_*.webp`); hai ô bài ghi tên trên nỉ lúc chờ; lá đang vén nhấc lên, phóng 1,5 lần, có hào quang (tắt khi máy đặt giảm chuyển động).
- Ghép: khối Baccarat trong `g/ban.css` (chỉ bộ chọn `.g-baccarat`), 1 dòng trong `PLAY.baccarat` của `g/ban.js`. Không đổi luật, hệ số, chip; không sửa `anh.js`, `sanhsong.js`.
- Ảnh thử `thu-dung\baccarat\` (1280x720, 375x667).
- Còn thiếu: chế độ Nhanh và bàn lục "chơi một mình", 4 cửa phụ (đụng luật, không làm); chưa thử trên điện thoại thật.

## Bàn Tiến Lên và Xì Dách (dung-hinh, 24/12/2026, chưa commit)

- Xong: bàn nỉ Blender ngang và dọc cho hai trò, đèn lồng và vành ghế (`assets/generated/nguon/banbai.py`); Tiến Lên (cả Đếm Lá dùng chung bàn) dùng bộ bài mới, nhãn "Báo 1"; Xì Dách có bàn riêng, ghế nhà cái và ghế mình, vòng cược, nhãn Quắc / Xì dách / Dừng. Ảnh thử `thu-dung\ban-bai\` (375x667, 1280x720, 844x390).
- Tệp: `g/tienlen.js`, `g/tienlen.css`, `g/xidach.css` (mới), `tienlen/lop/{ban_ngang,ban_doc,den,vanh}.webp`, `xidach/lop/{ban_ngang,ban_doc}.webp`. Tệp dùng chung: `games.js` chỉ khối `PLAY.xidach` và hàm `xdLa` ngay trên; `index.html` thêm một dòng nạp `g/xidach.css`.
- Không đổi luật, hệ số, chip, máy chơi (Q7, Q8 giữ luật đang chạy).
- `node --test` trừ `live.test.js`: 407 đạt, 1 trượt (`anh.test.js` thiếu `dieu/lop/o_canh.webp`, việc đang làm dở của trò khác).
- Còn thiếu: người chia hình người cho Xì Dách (A/B, chưa dựng); ô sảnh hai trò vẫn hình cũ; thẻ chọn bàn (không có trong luồng hiện tại); Tiến Lên 375x667 cuộn 28 px lúc đang đánh (chỉ dòng "Luật chơi"); chưa thử trên điện thoại thật.

## Ô sảnh Diều Gặp Gió (dung-hinh, 24/12/2026)

Chưa commit. Ô sảnh và băng quảng cáo dùng cảnh mới (hoàng hôn, làng ven sông, mây, diều sáo `dv_*`): `g/sanhsong.js`, `g/anh.js`; lớp `dieu/lop/o_{dieu,canh,may,kite}.webp` ghép bằng `nguon/o_sanhmoi.js`. `node --test` trừ `live.test.js`: 408 đạt. Hình cũ `dieu/lop/dieu, duoi, may1, may2` chưa xóa.

## Bắn cá: tô lại màu cả năm vùng (viet-script, 24/12/2026, chưa commit)

- Hậu kỳ, không dựng lại Blender: `assets/generated/nguon/mauca.py` tô lại 52 dải ảnh cá theo bảng `VUNG` ở đầu tệp (màu thân `a`, màu vây/càng/hoa văn `b`), tăng bão hòa, viền tối. Khung, cỡ ảnh, `LU_ANH`, vùng trúng đạn không đổi.
- Lệnh: `D:\Code\OMEGAVI-bl\Scripts\python.exe assets\generated\nguon\mauca.py D:\Code\OMEGAVI-thamkhao\goc-ca [vùng ...] [--loai a,b] [--thu <thư mục ra>]`. Mặc định 3 tiến trình (`SO=`), nên đặt `OMP_NUM_THREADS=1`.
- `goc-ca\` giữ ảnh màu cũ, đừng xóa: script luôn làm từ đó nên chạy lại không chồng màu. Dựng lại loài nào bằng Blender thì chạy lại script cho loài đó; ảnh mới tự thành ảnh gốc.
- Ảnh trước (trên) và sau (dưới): `thu-dung\jackpot-fishing\mau\so-<vùng>.png`; màn dọc `doc-sau.png`. Cá được xếp cố định để so, không phải mật độ thật.
- `node --test` trừ `live.test.js`: 413 đạt, 0 trượt.
- Còn thiếu: ô sảnh (`ca1..ca5.webp`) và hình vẽ tay dự phòng `LU_ART` vẫn màu cũ; quầng `q` giữ màu cũ; chưa thử trên điện thoại thật.

## Bắn cá: cá chết nổ mạnh, sóng nước, sảnh, pháo (24/12/2026, chưa commit)

Sửa `g/luoi.js`, thêm câu trong `g/en.js`, thêm test trong `test/luoi.test.js`. Không dựng Blender, mọi hình vẽ bằng canvas. Áp cho cả năm vùng.

- Cá chết: chớp trắng, vòng sóng, mảnh sáng, khói theo ba cỡ, xu trào ra rồi gom về súng. x20 đến x45: huy hiệu nhỏ cạnh súng. Trên x45 và mẻ đang lãi: vòng hào quang lớn tại chỗ bắt, số đếm lên; mẻ đang lỗ thì vẫn huy hiệu nhỏ. Bỏ bảng khiên giữa bàn. Số thắng gần nhau trong 0,4 giây gộp lại; số của Máy nhỏ và mờ.
- Giảm chuyển động: không rung, chớp, khói, mảnh, xu; vòng đứng yên, hiện số cuối. Mức Nhẹ: nửa số mảnh và khói, một lớp sóng.
- Sóng nước: 20 ô mạng sáng hòa vào nhau (`luMang`, `luMangVe`), độ đậm ở `LU_VUNG[].song`.
- "Vị trí của bạn": 6 giây hoặc tới viên đầu.
- Sảnh: `window.mucSanh(id)`, không có thì Sảnh Thường 100/500, Sảnh Lớn 1.000/5.000. `id` là id từng vùng: luoi, longcung, bangcuc, mientay, vucsau.
- Súng thường mọi mức cùng nhịp 24 ms. Pháo: `window.phaoCa(id)`, phí nằm trong `L.bet` và `L.phi`, có hỏi lại trước khi trừ, rời bàn là mất.
- Sửa kèm: dòng giảm giật súng (`lu.kick`) bị nuốt vào chú thích nên súng không hồi về, nay chạy lại.
- Ảnh trong `thu-dung\jackpot-fishing\`: `no-truoc.jpg`, `no-sau.jpg`, `no-sau-doc.jpg`, `no-sau-nhe-giam-chuyen-dong.jpg`, `ban-sanh-phao-ngang.jpg`, `phao-xac-nhan-390x844.png`, `ban-844x390.png`.
- Test cả bộ trừ `live.test.js`: 413 đạt, 0 trượt.
- Còn thiếu: chưa review phần chip; chưa thử điện thoại thật; ở 844x390 tên sảnh bị cắt đuôi; chưa chụp được cảnh cá lớn văng lên kính ở Miền Tây với hình thật (máy chậm, hình chưa tải kịp).

## Ô sảnh bắn cá, Tiến Lên, Xì Dách (24/12/2026, chưa commit)

- Năm ô bắn cá: `<vùng>/lop/ca1..ca5.webp` dựng lại từ dải cá màu mới đang bơi trong trò. Tiến Lên, Xì Dách: cảnh sống và lớp tĩnh dùng bàn mới (`ban_doc`/`ban_ngang`) và bộ bài mới, bỏ hình người chia cho khớp trong trò.
- Tệp: `g/anh.js`, `g/sanhsong.js` (thêm `ssBanMoi`), `test/sanhsong.test.js`, lớp `o_*.webp`, script `assets/generated/nguon/o_sanhca.js` (tô lại màu cá thì chạy lại).
- Lớp cũ của hai trò bài (`bich, chuon, ro, co, tien, den1, den2, as, kh, vuong`) không còn dùng ở ô sảnh, chưa xóa.
- `node --test`: 429 đạt, 0 trượt. Chụp ô ở 375 và 1280 bằng Edge ẩn. Chưa thử điện thoại thật.

## Sửa ba chỗ hình yếu: J Q K, đầu hổ, nai Bầu Cua (dung-hinh, 24/12/2026, chưa commit)

- J Q K là hình người: hoàng tử (khăn vấn, lông trĩ, áo giao lĩnh, kiếm), hoàng hậu (khăn vành, phượng, áo nhật bình, kiềng), vua (mũ cánh chuồn nạm ngọc, râu ba chòm, ngọc khuê). Bản đỏ và bản đen. `nguon/longho_nguoi.py <tạm> het xuat`.
- Đầu hổ: nét sọc liền, bớt vân lông nhỏ, thêm lông che viền hàm dưới. `nguon/ho_gon.py <tạm>` (mắt khớp khung cũ 440x427).
- Nai: gạc gỗ mun dày, mặt nâu sẫm (`matnai`, `connai`, `x2`, `x3`). `nguon/baucua_nai.py <tạm> xuat`.
- Ghép lại lớp ô sảnh có các hình này: `longho/o_ho`, `poker/o_js, o_qs, o_ks`, `caothap/o_ks`, `xidach/o_2`.
- Chỉ đổi ảnh, giữ tên, cỡ, số khung; không sửa mã. Đừng chạy lại `longho_xuat.py` cho J Q K, hổ hay `baucua_xuat.py` cho nai từ PNG cũ (sẽ đè hình mới).
- `node --test` trừ `live.test.js`: 427 đạt, 0 trượt. Ảnh trước (trái), sau (phải): `C:\Users\Admin\AppData\Local\Temp\claude\s\494828186870\scratchpad\jqk\truoc-sau-*.png` (thư mục tạm, có thể mất).
- Còn thiếu: mảng sọc bên má hổ vẫn hơi to; trong bàn Rồng Hổ hổ bị game làm tối khi không thắng; lá rất nhỏ (34 px) chỉ phân biệt nhờ dáng mũ; chưa thử trên điện thoại thật.

## Rồng nguyên con mới (viet-script, 26/12/2026): xong ảnh tĩnh và 40 khung, CHƯA ghép game, bản sửa chưa commit

- Script: `nguon/rong_moi.py`, `nguon/rong_moi_khoi.py`. `PY` = `D:\Code\OMEGAVI-bl\Scripts\python.exe`, luôn 8 luồng.
- Ảnh tĩnh: `PY rong_moi.py <ra> --px 1800 --mau 96 --ten rong2` (khoảng 2 phút). Soi một vùng: `--cat=u0,u1,v0,v1` (phải có dấu `=` khi số đầu âm); thử tư thế: `--pha 0..1`.
- 40 khung lặp: `PY rong_moi.py <ra> --px 900 --mau 64 --dai 40`. Khung đã có thì bỏ qua nên dừng rồi chạy tiếp được. `--buoc 4` dựng nháp 10 khung; `--mau 0` chỉ đo hộp hình.
- Kết quả ở thư mục tạm `C:\Users\Admin\AppData\Local\Temp\claude\s\112236715683\scratchpad\rongmoi\`: `rong2.png`, `rong2_x.png`, `truocsau.png`, `trang.png` (nền sáng và 200 px), `khung\rong_00..39.png`, `dong.webp`. Cần giữ lâu thì chép sang `thu-dung\rong-moi\`.
- Chủ dự án khen đẹp 25/12: GIỮ dáng, màu, chất liệu, ánh sáng, góc máy. Mẫu tham khảo chỉ học dáng, không chép.
- Điều cần giữ: da, vảy, bụng, móng dựng MỘT lần ở thế nghỉ rồi uốn theo xương (`Buoc.keo`); mỗi mảnh gán cứng vào thân hoặc một khúc chân (`gan`), gán theo khoảng cách sẽ rách ở khuỷu và móng. Đừng rải lại vảy từng khung, sẽ trượt và nhấp nháy. Bờm, râu, gai dựng lại mỗi khung từ hạt cố định.
- Chỉnh chuyển động: sóng thân ở `_xuong`, góc khớp chân ở `goc_chan`, hàm và đầu ở đầu `dau_rong`, độ trễ lọn ở `day_lua`. Đổi biên độ thì đo lại `HOP` bản động bằng `--mau 0`.
- Ghép game: thay `ca/lop/rong.webp`, giữ số khung và số cột trong `g/thu.js`; đo dung lượng (bản cũ 0,7 MB). Tỉ lệ khung mới 1,44:1, khác bản cũ nên phải tính lại dòng `LU_ANH.rong`; bóng `rongb.webp` cũng phải làm lại.

## Rồng Hổ: đầu thú cử động, bàn full màn (25/12)

- Script `assets/generated/nguon/longho_dong.py`: rồng (dùng lại `dau_rong`, hạ hàm theo khung) và hổ dựng lại (cam vằn đen, lông sợi thật), mắt chỉ phát sáng. Chạy `python3 longho_dong.py <tạm> ho`, rồi `... rong`, rồi `... xuat`; dòng `LH_DIEM` in ra chép vào `g/ban.js`. Khoảng 2-4 phút mỗi khung trên 4 CPU. Sau đó chạy `longho_o.py` (nền và hai lớp ô sảnh) rồi `sanhnho.py`.
- `longho_dau.py`, `ho_gon.py` chỉ còn là nền cho script mới; đừng chạy `ho_gon.py`/`longho_xuat.py` nữa (sẽ ghi đè đầu mới bằng đầu cũ).
- `rongbien/lop/sho.webp` nay là đầu hổ mới; chạy lại `rongbien_hinh.py` sẽ ghi đè bằng mặt đá cũ.
- Cảnh ô sảnh và băng quảng cáo nằm ở `lhBang` (`g/ban.js`), thay `ssLongHo` lúc trang nạp xong.
- Ô cược là SVG vẽ thẳng trên nỉ (`BN_BAN`, `bnNi`); cửa phụ Baccarat (`pp`, `pf`, `ep`, `bp`, `tai`, `xiu`) đọc cách ăn từ `BN_PHU`, chưa có hằng này thì ô khóa.

## Rồng nguyên con mới (viet-script, 25/12/2026): DỞ, mới có ảnh tĩnh thử
- Script: `nguon/rong_moi.py`, `nguon/rong_moi_khoi.py`. Chạy: `D:\Code\OMEGAVI-bl\Scripts\python.exe rong_moi.py <thư mục ra> --px 1100 --mau 24` (`--cat u0,u1,v0,v1` để soi một vùng, `--pha 0..1` cho chuyển động).
- Ảnh thử trên máy: `D:\Code\OMEGAVI-thamkhao\thu-dung\rong-moi\rong_x.png`, bản cũ `cu.png`.
- Hướng: lưng ngọc lục viền vàng, bụng tấm ngà, bờm và chùm đuôi lọn lửa đỏ sang vàng, đầu cùng họ rồng Rồng Hổ, mặt quay phải. Mẫu tham khảo chỉ học dáng, không chép.
- Chủ dự án xem ảnh thử 25/12, khen "đẹp rồi": GIỮ dáng và màu này, không đổi hướng. Chỉ còn sửa chi tiết: mảng vảy nhọn ở đùi sau xòe rời khỏi chân; gai lưng quá dài và rối ở sau vai; chân trước phía xa mảnh; râu dưới thẳng, thô. Chưa xem ở 200 px và trên nền sáng.
- Sau khi duyệt: dựng 40 khung lặp, râu và đuôi trễ hơn thân, thay `ca/lop/rong.webp`, giữ số khung và số cột trong `g/thu.js`; đo dung lượng (bản cũ 0,7 MB).
