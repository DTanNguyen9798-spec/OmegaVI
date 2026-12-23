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

Cách các lớp chuyển động nằm ở `g/anh.js` (khai lớp) và `g/anh.css` (kiểu chuyển động).

Riêng `rongbien` dựng theo hướng tả thực trên nền `cathuc.py` (đầu rồng trùm cá), không dùng `quayhinh.py`: `rongbien.py` (khung dựng), `rongbien_rong.py`, `rongbien_hinh.py`, `rongbien_nen.py`; cách chạy như trên, cần thêm `scipy` và `scikit-image`. `NHANH=.5` dựng thử nhỏ, `LUONG=8` giới hạn số CPU.

Hình bên trong trò (`../trong/lop`):

1. `mkdir -p sy ph && node ve.js && node veca.js` chụp các hình tự vẽ trong code thành ảnh màu và ảnh viền (cần Playwright).
2. `bl/bin/pip install scipy`, rồi `bl/bin/python phu.py 288 40 $PWD/ph bc-cua ...` dựng thành phù điêu men viền vàng.
3. `bl/bin/python chipban.py 160 $PWD/ph/chip-do.png chip-do` dựng chip; tên `ban` là mặt bàn nỉ (đặt `TILE=1.5`).
4. `bl/bin/python xuat-trong.py` nén webp vào dự án.

Bốn trò quay (`caoboi`, `movang`, `rongbien`, `xuongkeo`), phần chung ở `quayhinh.py`:

1. `bl/bin/python caoboi.py L/caoboi het` dựng mọi hình ra PNG (thay `het` bằng tên hình, cách nhau dấu phẩy, để dựng lại vài hình).
2. `bl/bin/python quayxuat.py L caoboi` cắt, viền, nén webp vào `../caoboi/lop`.

Cảnh rồng đấu hổ ở bảng quảng cáo và ô Rồng Hổ (`rongho/`): hai con có xương, dựng từng khung bằng Cycles.
`pip install bpy==5.3.1 numpy pillow scipy scikit-image`, rồi trong `rongho/`: `python3 canh.py <thư mục khung>` (72 khung 1152x512, khoảng 15-25 phút trên 4 nhân),
`python3 xuat.py <thư mục khung>` ghép thành `../../longho/lop/chien0..2.webp`. `ho.py` là hổ (lưới SDF, xương, lông sợi), `rong.py` là rồng (vảy rời trên thân uốn),
`canh.py` là biên đạo một vòng kín. Kỹ xảo va chạm vẽ thêm trên canvas (`ssLongHo` trong `g/sanhsong.js`); đổi nhịp đánh thì sửa cả mốc `SS_RH` ở đó.

Ngoại lệ: hình người chia bài ở assets/generated/longhoban dùng lưới cơ thể MakeHuman (giấy phép CC0), xem README trong thư mục nguon của nó.
