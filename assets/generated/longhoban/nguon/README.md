# Nguồn hình bàn Rồng Hổ, Baccarat

Dựng bằng Blender (bpy) như `../../nguon/README.md`. `T` là thư mục tạm.

```
PY=../../nguon/bl/bin/python
for h in "ngang 1600" "doc 960"; do set -- $h
  $PY canhban.py $2 48 T/phong-$1.png phong $1
  for m in xanh tim; do $PY canhban.py $2 48 T/ban-$1-$m.png ban $1 $m; done
done
$PY xuatban.py T ../lop
```

- `canhban.py`: phòng mờ (`phong*`) và bàn oval nền trong suốt, nỉ xanh cho Rồng Hổ (`banxanh*`), nỉ tím cho Baccarat (`bantim*`). Dựng hoàn toàn trong script.
- `dausu.py`: đầu rồng, đầu hổ (`rong`, `ho`), nay chỉ in chìm trong ô cược: `$PY dausu.py 560 48 T/r4.png rong`, `... T/h4.png ho`, rồi thu về webp 520 px.
- `nguoi.py`, `nguoi2.py`: chỉ còn dùng lớp ghế (`ghe`): `MPFB=<mpfb2>/src/mpfb/data LOP=ghe $PY nguoi.py 1000 32 T/G1.png than`, thu về webp 560 px. Người 3D không còn trong trò.
- Người chia bài là ảnh chủ dự án gửi, ở `../../nguoichia/lop/nguoi.webp`; đổi ảnh bằng `BN_NGUOI` trong `g/ban.js`, vị trí ở `.bn-cho` trong `g/ban.css`.
