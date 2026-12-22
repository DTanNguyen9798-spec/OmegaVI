cd "$(dirname "$0")"; mkdir -p L/giaodien
for i in qua banh chip rang lich ve cup so xu; do bl/bin/python icon.py 288 $PWD/L/giaodien/$i.png $i 2>&1 | grep Error; done
bl/bin/python icon.py 600 $PWD/L/giaodien/vanh.png vanh 2>&1 | grep Error
TILE=2.3 bl/bin/python dau.py 460 $PWD/r/dau.png tinh 2>&1 | grep Error; bl/bin/python post.py $PWD/r/dau.png L/giaodien/dau.png
bl/bin/python - <<'P'
import glob,os
from PIL import Image
D='../giaodien/lop/'; os.makedirs(D,exist_ok=True)
for f in glob.glob('L/giaodien/*.png'):
    n=os.path.basename(f)[:-4]; Image.open(f).convert('RGB' if n in('dau','vinh') else 'RGBA').save(D+n+'.webp',quality=84,method=6)
P
TILE=1.78 bl/bin/python vinh.py 900 $PWD/r/vinh.png tinh 2>&1 | grep Error; bl/bin/python post.py $PWD/r/vinh.png L/giaodien/vinh.png
bl/bin/python -c "from PIL import Image; Image.open('L/giaodien/vinh.png').convert('RGB').save('../giaodien/lop/vinh.webp',quality=80,method=6)"
echo UI XONG
