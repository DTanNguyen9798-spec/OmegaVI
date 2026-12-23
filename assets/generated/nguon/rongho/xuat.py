# Ghep cac khung RGBA thanh dai hinh cho web: ../../longho/lop/chien0..2.webp (moi dai 4 cot x 6 hang, o 576x256).
#   python3 xuat.py <thu muc khung> [chat luong 62]    Can ffmpeg khong; chi Pillow.
import os, sys, json
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); RA = os.path.join(D, '../../longho/lop')
O_W, O_H, COT, HANG, SO = 576, 256, 4, 6, 3
q = int(sys.argv[2]) if len(sys.argv) > 2 else 62
tong = 0
for d in range(SO):
    to = Image.new('RGBA', (O_W * COT, O_H * HANG), (0, 0, 0, 0))
    for i in range(COT * HANG):
        a = Image.open(f'{sys.argv[1]}/k{d * COT * HANG + i:03d}.png').convert('RGBA').resize((O_W, O_H), Image.LANCZOS)
        a.putalpha(a.getchannel('A').point(lambda v: 0 if v < 6 else v))
        to.paste(a, (i % COT * O_W, i // COT * O_H))
    p = f'{RA}/chien{d}.webp'; to.save(p, 'webp', quality=q, alpha_quality=45, method=6); tong += os.path.getsize(p)
    print(p, os.path.getsize(p) // 1024, 'KB')
print('tong', tong // 1024, 'KB')
