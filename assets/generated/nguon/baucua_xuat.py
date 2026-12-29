# CU: Bau Cua da doi sang baucua_ngoc.py (26/12). Chay lai tep nay hay baucua_xx.py, baucua_nai.py, baucua_cua.py (buoc xuat) se ghi de hinh moi.
# Nen hinh Bau Cua vao game. python baucua_xuat.py <thu muc PNG cua baucua_xx.py va baucua_cua.py>
# mat* 256, con* 192, cua lon 288; nam1..3 dat vao dung khung x1..x3 (640) cua o sanh; qua bau o sanh dung hinh ta thuc.
import os, sys
from PIL import Image

T = sys.argv[1]
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
L = os.path.join(G, 'baucua', 'lop')
dac = lambda im: im.getchannel('A').point(lambda a: 255 if a > 128 else 0).getbbox()


def luu(im, f, q=84):
    im.save(f, quality=q, method=6)
    print(os.path.relpath(f, G), im.size, os.path.getsize(f) // 1024, 'KB')


def nho(ten, ra, px):
    luu(Image.open(os.path.join(T, ten + '.png')).convert('RGBA').resize((px, px), Image.LANCZOS), os.path.join(L, ra + '.webp'))


def vao_khung(nguon, khung):
    """Cat sat hinh nguon roi dat gon giua khung (x0, y0, x1, y1) tren nen trong 640."""
    a = nguon.crop(dac(nguon))
    w, h = khung[2] - khung[0], khung[3] - khung[1]
    k = min(w / a.width, h / a.height)
    a = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS)
    im = Image.new('RGBA', (640, 640))
    im.alpha_composite(a, (khung[0] + (w - a.width) // 2, khung[1] + (h - a.height) // 2))
    return im


for c in 'nai bau ga ca cua tom'.split():
    nho('mat_' + c, 'mat' + c, 256)
    if os.path.exists(os.path.join(T, 'con_' + c + '.png')):
        nho('con_' + c, 'con' + c, 192)
luu(Image.open(os.path.join(T, 'cua.png')).convert('RGBA').resize((288, 288), Image.LANCZOS), os.path.join(G, 'trong', 'lop', 'bccua.webp'))
for i, khung in enumerate([(68, 298, 296, 522), (344, 298, 572, 522), (200, 166, 448, 392)], 1):
    luu(vao_khung(Image.open(os.path.join(T, f'nam{i}.png')).convert('RGBA'), khung), os.path.join(L, f'x{i}.webp'), 80)
f = os.path.join(L, 'bau.webp')
cu = dac(Image.open(f).convert('RGBA'))
luu(vao_khung(Image.open(os.path.join(G, 'trong', 'lop', 'bcbau.webp')).convert('RGBA'), cu), f, 82)
