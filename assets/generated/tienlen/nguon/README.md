Ảnh dựng bằng Blender 5.3 (`pip install bpy pillow numpy`, Python 3.13), không lấy hình từ ngoài. Chạy trong thư mục này:

    python 1-ve-la-bai.py
    python 2-anh-tinh.py 1024 72 $PWD/r/f.png && python post.py $PWD/r/f.png r/tienlen.png
    python 3-tach-lop.py 640 64 $PWD/L/ && python 3-tach-lop-bai.py 640 40 $PWD/L/
    python 4-ghep.py
