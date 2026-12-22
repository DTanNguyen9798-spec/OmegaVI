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
