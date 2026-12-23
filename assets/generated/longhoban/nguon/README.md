# Nguồn hình bàn Rồng Hổ, Baccarat

Dựng bằng Blender (bpy) như `../../nguon/README.md`; xuất webp cần thêm `scipy`. `T` là thư mục tạm.

```
PY=../../nguon/bl/bin/python
$PY bancasino.py 1300 48 T/B1.png ngang && $PY bancasino.py 900 48 T/B2.png doc
$PY dausu.py 560 48 T/h4.png ho && $PY dausu.py 560 48 T/r4.png rong
export MPFB=<mpfb2>/src/mpfb/data
LOP=nguoi $PY nguoi.py 1000 64 T/N1.png than && LOP=ghe $PY nguoi.py 1000 32 T/G1.png than
$PY xuatban.py T ../lop
```

Bàn, ghế, đầu rồng, đầu hổ, tóc, áo dài dựng hoàn toàn trong script. Riêng lưới cơ thể người gốc và các thông số khuôn mặt lấy từ MakeHuman, phát hành CC0 (https://github.com/makehumancommunity/mpfb2, `LICENSE.ASSETS.md`), không chứa trong dự án; khuôn mặt, dáng, trang phục do `nguoi.py`, `nguoi2.py` chỉnh nên không phải người thật nào.
