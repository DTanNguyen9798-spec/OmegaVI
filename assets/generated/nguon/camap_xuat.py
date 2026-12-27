# Dua ca map (camap.py) vao game:  python camap_xuat.py <thu muc tam> [tinh,khung]
#   tinh.png -> luoi/lop/o_chu.webp    khung/*.png -> ca/lop/map.webp, mapq.webp (hao quang), mapb.webp (bong)
# Giu nguyen luoi khung 68 khung, 7 cot, o 350x245 nen khong phai doi LU_ANH.map. Xong chay sanhnho.py va canho.py.
import os, sys, glob
import numpy as np
from PIL import Image, ImageFilter
T = sys.argv[1]; VIEC = (sys.argv[2] if len(sys.argv) > 2 else 'tinh,khung').split(',')
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def nang(a, bh, tp):  # bao hoa, tuong phan
    y = (a @ np.array([.3, .59, .11], np.float32))[..., None]; a = np.clip(y + (a - y) * bh, 0, 1); return a * (1 - tp) + a * a * (3 - 2 * a) * tp
def vien(im, mau, r, manh, chinh):  # lop vien mem sau vat
    a = np.asarray(im, np.float32) / 255; al = a[..., 3]; c = nang(a[..., :3], *chinh)
    b = np.clip(np.asarray(im.getchannel('A').filter(ImageFilter.GaussianBlur(r)), np.float32) / 255 * manh[0], 0, 1) * manh[1] * (1 - al)
    t = al + b; c = (c * al[..., None] + np.array(mau, np.float32) / 255 * b[..., None]) / np.maximum(t, 1e-4)[..., None]
    return Image.fromarray((np.clip(np.dstack([c, t]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
def luu(im, f, **k): im.save(f, method=6, **k); print(os.path.relpath(f, A), im.size, os.path.getsize(f) // 1024, 'KB', flush=True)
if 'tinh' in VIEC:
    n = round(480 * .97); im = Image.open(T + '/tinh.png').convert('RGBa').resize((n, n), Image.LANCZOS).convert('RGBA')
    o = Image.new('RGBA', (480, 480)); o.paste(im, (round(240 - n / 2), round(480 * .41 - n / 2)))
    luu(vien(o, (4, 12, 48), 2.6, (1.9, .85), (1.06, .16)), A + '/luoi/lop/o_chu.webp', quality=84, alpha_quality=85)
if 'khung' in VIEC:
    N, COT, W, H = 68, 7, 350, 245; hang = -(-N // COT); w, h = W // 5, H // 5
    S = Image.new('RGBA', (COT * W, hang * H)); Q = Image.new('RGBA', (COT * w, hang * h), (255, 154, 0, 0)); B = Image.new('RGBA', Q.size, (2, 8, 30, 0))
    F = sorted(glob.glob(T + '/khung/*.png')); assert len(F) == N, len(F)
    for i, f in enumerate(F):
        im = Image.open(f).convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA'); u, v = i % COT, i // COT
        S.paste(vien(im, (255, 242, 168), 1.5, (1.6, .8), (1.10, .22)), (u * W, v * H))
        al = im.getchannel('A'); m = lambda r, k: np.clip(np.asarray(al.filter(ImageFilter.GaussianBlur(r)), np.float32) * k, 0, 255)
        q = Image.fromarray(np.maximum(m(6.2, 1.1) * .8, m(13.5, 1.5) * .75).astype(np.uint8)).resize((w, h), Image.BOX); Q.paste(Image.merge('RGBA', [Image.new('L', (w, h), k) for k in (255, 154, 0)] + [q]), (u * w, v * h))
        b = al.filter(ImageFilter.GaussianBlur(6)).resize((w, h), Image.BOX); B.paste(Image.merge('RGBA', [Image.new('L', (w, h), k) for k in (2, 8, 30)] + [b]), (u * w, v * h))
    L = A + '/ca/lop/map'; luu(S, L + '.webp', quality=int(os.environ.get('QL', 40)), alpha_quality=22); luu(Q, L + 'q.webp', quality=60, alpha_quality=70); luu(B, L + 'b.webp', quality=30, alpha_quality=30)
