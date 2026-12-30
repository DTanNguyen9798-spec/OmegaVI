# Bộ dựng hình 3D

Toàn bộ hình trong `assets/generated` được dựng bằng Blender (miễn phí) từ các script này, không lấy hình từ trang nào.

Chuẩn bị (Linux hoặc WSL, Python 3.13):

```
cd assets/generated/nguon
python3.13 -m venv bl && bl/bin/pip install bpy pillow numpy
mkdir -p r && bl/bin/python tex.py && bl/bin/python tex2.py && bl/bin/python tex3.py
```

- `./lam.sh baucua` dựng lại các lớp của một trò rồi ghi vào `../baucua/lop`. Mỗi trò mất vài phút.
- `./ui.sh` dựng biểu tượng, nền vịnh, đầu hộp thoại và vành vòng quay.
- Xem thử một trò: `bl/bin/python baucua.py 256 $PWD/r/thu.png tinh`.
- `lib.py` là vật liệu, đèn và các khối dùng chung; mỗi trò có một tệp riêng. Tiến Lên dựng trước, script nằm ở `../tienlen/nguon`.

Khung bơi của cá trong game (mỗi loài hơn bản gốc 20 khung) dựng bằng `python3 thembk.py <thư mục tạm> 2 3` (cần bpy, numpy, pillow, scikit-image, scipy). Muốn dựng lại từ đầu thì xóa `goc.json` chỉ khi `g/luoi.js` đang là bản gốc, vì tệp đó ghi số khung trước khi cộng. `xuatca.sh`, `lamca.sh`, `cathuc/dungbo.py`, `baicat.sh` còn dùng số khung cũ: chạy chúng sẽ đè mất khung mới.

Riêng `sanquai` (Săn Thủy Quái) có tệp dựng riêng `sanquai.py`, chạy trên các dụng cụ của `cathuc.py` (cần bpy, numpy, pillow, scipy, scikit-image), `T` là thư mục tạm ngoài repo:

1. `python3 sanquai.py het T/khung 2 2` dựng khung mười con, ghép webp vào `../sanquai/lop`, ghi dòng `LU_ANH` (chạy lại thì chỉ dựng khung thiếu). Thử một con: `python3 sanquai.py 1 T/thu badau 44 420 0`.
2. `python3 sanquai.py 1 T nenngang` (và `nendoc`, `ochu`) dựng nền bể và hình ô sảnh; nén nền chất lượng 60 thành `nenngang.webp`, `nendoc.webp`, cắt một ô vuông của `nenngang` làm tối còn 55% thành `nen.webp` (640px); `python3 osanh.py T xuat sanquai` ra lớp ô sảnh.
3. `python3 mauca.py T/goc sanquai`, rồi `canho.py` và `sanhnho.py`.

Cách các lớp chuyển động nằm ở `g/anh.js` (khai lớp) và `g/anh.css` (kiểu chuyển động).

Riêng `rongbien` dựng theo hướng tả thực trên nền `cathuc.py` (đầu rồng trùm cá), không dùng `quayhinh.py`: `rongbien.py` (khung dựng), `rongbien_rong.py`, `rongbien_hinh.py`, `rongbien_nen.py`; cách chạy như trên, cần thêm `scipy` và `scikit-image`. `NHANH=.5` dựng thử nhỏ, `LUONG=8` giới hạn số CPU.

Rồng và phượng nguyên con (ô Rồng Biển Mây, trùm trò Mẻ Lưới Đầy, khung quảng cáo): `linhthu.py` (vật liệu, lưới da liền khối, vảy, lông vũ, ánh sáng), `linhthu_rong.py`, `linhthu_phuong.py`; cần thêm `scikit-image`, `scipy`.

Rồng (từ 26/12/2026) không còn dựng bằng `linhthu.py`: chạy `rong_moi.py` rồi `rong_moi_xuat.py <khung> <rong2.png>`, sau đó `sanhnho.py`. `linhthuxuat.py`, `linhthuanh.py` vẫn dùng cho phượng nhưng sẽ ghi đè rồng cũ, chạy xong phải chạy lại `rong_moi_xuat.py`.

1. `bl/bin/python linhthu.py rong K --px 900 --mau 24 --dai 40` và `... phuong K --px 640 --mau 24 --dai 40` dựng 40 khung lặp kín (đã có khung nào thì bỏ qua).
2. `bl/bin/python linhthuxuat.py K` đóng thành dải khung `../ca/lop/rong.webp`, `../linhthu/lop/phuong.webp` và in dòng `LU_ANH.rong` để chép vào `g/luoi.js`.
3. `bl/bin/python linhthu.py rong T --px 1600 --khung 0,21`, `... phuong T --px 1200`, rồi `bl/bin/python linhthuanh.py T` ra các ảnh tĩnh `nv1`, `nv2`, `rongdoc`, `swild`, `sphuong`.

Hình bên trong trò (`../trong/lop`):

1. `mkdir -p sy ph && node ve.js && node veca.js` chụp các hình tự vẽ trong code thành ảnh màu và ảnh viền (cần Playwright).
2. `bl/bin/pip install scipy`, rồi `bl/bin/python phu.py 288 40 $PWD/ph bc-cua ...` dựng thành phù điêu men viền vàng.
3. `bl/bin/python chipban.py 160 $PWD/ph/chip-do.png chip-do` dựng chip; tên `ban` là mặt bàn nỉ (đặt `TILE=1.5`).
4. `bl/bin/python xuat-trong.py` nén webp vào dự án.

Bốn trò quay (`caoboi`, `movang`, `rongbien`, `xuongkeo`), phần chung ở `quayhinh.py`:

1. `bl/bin/python caoboi.py L/caoboi het` dựng mọi hình ra PNG (thay `het` bằng tên hình, cách nhau dấu phẩy, để dựng lại vài hình).
2. `bl/bin/python quayxuat.py L caoboi` cắt, viền, nén webp vào `../caoboi/lop`.

Cảnh rồng đấu hổ toàn thân (`rongho/`), **game không còn dùng**: bảng quảng cáo và ô Rồng Hổ nay vẽ hai đầu rồng, hổ từ `longho/lop/daurong.webp`, `dauho.webp` (`ssLongHo` trong `g/sanhsong.js`). Giữ lại cách dựng để khi cần: hai con có xương, dựng từng khung bằng Cycles.
`pip install bpy==5.3.1 numpy pillow scipy scikit-image`, rồi trong `rongho/`: `python3 canh.py <thư mục khung>` (72 khung 1152x512, khoảng 15-25 phút trên 4 nhân),
`python3 xuat.py <thư mục khung>` ghép thành `../../longho/lop/chien0..2.webp`. `ho.py` là hổ (lưới SDF, xương, lông sợi), `rong.py` là rồng (vảy rời trên thân uốn),
`canh.py` là biên đạo một vòng kín.

Hình thêm 24/12/2026 (chạy trong thư mục này, `T` là thư mục tạm ngoài repo; bước nặng mất 10-15 phút):

- `slhinh.py`: 17 hình `trong/lop/sl*.webp`. `python slhinh.py T het`, rồi `python slhinh.py T xuat` (cần đủ 17 PNG); làm lại vài hình: `python slhinh.py T cuoi,banh`, `python slhinh.py T xuat cuoi,banh`.
- `sauo.py`: ô sảnh Vườn Trái, Cào Thẻ, Leo Tháp, Vòng Quay, Poker Đổi Bài, Bài Cào. `node sauo_la.js T/la`, `python sauo.py T/ra T/la het`, `python sauo_xuat.py T/ra T/xem.png`; xuất vài lớp: `python sauo_xuat.py T/ra chi leothap/nguoi,vongquay/vong`.
- `vatpham.py`: huy hiệu Phỏm, thuyền, ngọc trong `trong/lop`. `python vatpham.py T macu,makhi,ththuyen,kbngoc`.

Ngoại lệ: hình người chia bài ở assets/generated/longhoban dùng lưới cơ thể MakeHuman (giấy phép CC0), xem README trong thư mục nguon của nó.
- `catleo.py`: hình trong trò Cào Thẻ và Leo Tháp. `python catleo.py T het` rồi `python catleo.py T xuat` (T là thư mục tạm).
- `taingoc.py`: hình trong trò, khung, nền và ô sảnh Thần Tài 3x3, Kho Ngọc Cổ. `python taingoc.py T het` rồi `python taingoc.py T xuat`.
- `quaythat.py`: 24 hình trong ô của Xưởng Kẹo, Bụi Đỏ, Mỏ Vàng (`s*.webp`, trừ `schon`, `schui`). Chạy lại `caoboi.py`, `movang.py`, `xuongkeo.py` rồi `quayxuat.py` sẽ đè các hình này bằng bản cũ.
- `vongthat.py`: hình trong trò Vòng Quay Lộc. `python vongthat.py T het` rồi `python vongthat.py T xuat`; `python vongthat.py . kiem` so màu ô với luật.
- `nenthat.py`: nền và lớp ô sảnh của Bụi Đỏ, Mỏ Vàng, Xưởng Kẹo. `python nenthat.py T het` rồi `python nenthat.py T xuat`, cần sẵn PNG của `quaythat.py` trong T; có cảnh dựng trên 10 phút.
- `chipbai.py`: năm chip, bốn chất, mặt nỉ, lưng bài trong `trong/lop` và ô Đếm Lá. Cách chạy ghi ở đầu tệp.
- `avatar.py`: 14 ảnh đại diện trong `avatar/lop`. Cách chạy ghi ở đầu tệp.
- `sanhnho.py`: ảnh nhỏ cho sảnh trên điện thoại (`sanh/lop`), sinh từ hình gốc của các ô. **Đổi hình gốc của ô sảnh thì chạy lại** `python3 sanhnho.py`, không thì `test/anh.test.js` đỏ.
- `canho.py`: dải khung cá nhẹ cho điện thoại và đồ họa thấp (`canho/lop`), nửa số khung. **Đổi hình cá gốc hay `LU_ANH` thì chạy lại** `python3 canho.py`, không thì `test/luoinho.test.js` đỏ.
- `osanh.py`: ô sảnh Tài Xỉu, Bầu Cua, Xóc Đĩa, năm bãi bắn cá (bãi thứ sáu `sanquai` dựng ở `sanquai.py`, xuất ở đây), Bụi Đỏ, Mỏ Vàng, Xưởng Kẹo, Đua Thú, Thần Tài (nền màu riêng và một vật chủ đề to), cùng ô Rồng Hổ và hình ô hổ trong Rồng Biển Mây. `python osanh.py T het` rồi `python osanh.py T xuat`, sau đó `sanhnho.py`. Dùng các tệp này thay cho `taixiu`, `baucua_that`, `xocdia`, lớp ô sảnh trong `nenthat.py`; `o_rong`, `o_ho`, `sho` xuất từ `longho_xuat.py`, `rongbien_hinh.py` sẽ bị ghi đè lại bằng `osanh.py T xuat dau`. Các tệp dựng cũ (`sauo.py`, `taingoc.py`, `o_sanhmoi.js`, `caoboi.py`...) còn vẽ ra lớp ô sảnh cũ (`x1`, `tia`, `bay`, `bong`, `ong`, `tuong`, `thu`...): đã bỏ, không còn chỗ dùng. `python3 osanh.py T xuat bt` ghi bốn biểu tượng trên cuộn thay nhân vật cũ: `caoboi/schon`, `movang/schui`, `vuontrai/s_ong`, `thantai/s_than`.

- `hd.py`: bộ ảnh nét `canhd/lop` cho điện thoại màn dày điểm (cá to gấp 1,75-2 lần bản nhẹ, nền 1,5 lần). `python3 hd.py T nen`, `python3 hd.py T het`, rồi `python3 hd.py T json`. **Đổi hình cá, `LU_ANH` hay nền bắn cá thì xóa tệp `canhd/lop` tương ứng và chạy lại**, không thì `test/luoihd.test.js` đỏ. Dựng bằng chính script của từng loài nên trước hết phải đúng script đó còn ra đúng hình đang dùng (hd.py in độ lệch `soi`). Bản nét của trùm rồng không qua `hd.py`: `python3 rong_moi.py T --dai 40 --px 920`, `python3 rong_moi_xuat.py T` (ra cả dải 40 khung, bóng, `canhd/lop/rong.webp`), chép dòng `LU_ANH rong` vào `g/luoi.js`, rồi `hd.py T json` và `sanhnho.py`. 4 nhân mất khoảng 3 giờ.

Cá mập Mẻ Lưới Đầy (từ 26/12/2026): `python camap.py T tinh 960 72`, `python camap.py T khung 700 40`, rồi `python camap_xuat.py T`, sau đó `sanhnho.py` và `canho.py`. Đừng chạy lại `osanh.py` cho `luoi-chu` hay `cathuc.py`, `thembk.py`, `mauca.py` cho `map`: sẽ đè cá cũ lên.

Súng, đế, đạn và xu cá (ảnh chạm nổi):

1. Chạy máy chủ thử, `node chupsung.js http://localhost:<cổng> T/goc` chụp các hình vẽ bằng mã trong `g/luoi.js` (cần Playwright).
2. `python3 sungphu.py T/goc T/ra` dựng phù điêu (cần bpy, numpy, pillow, scipy; dựng thiếu thì chạy lại là làm tiếp), `python3 sungphu.py --xuat T/ra` ghi `../bansungnho/lop` (bản nhẹ, mọi máy) và `../bansung/lop` (bản nét). `python3 sungphu.py --bam` ghi `bansung.json`. **Đổi hình vẽ súng, đạn trong `g/luoi.js` thì dựng lại**, không thì `test/sungphu.test.js` đỏ.
3. `python3 xuthat.py T/xu` ghi `../ca/lop/xu.webp` và `../bansung/lop/xu.webp`, rồi `sanhnho.py`. Không chạy lại chế độ `xu` của `cathuc/bansung.py`: sẽ đè xu cũ lên.
