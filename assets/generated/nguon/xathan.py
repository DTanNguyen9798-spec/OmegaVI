# Dai khung cho tro Xa Than (chi DEV): canvas khong ve duoc tung khung WebP dong.
#   phuong.webp  36 khung cua chuga/linh/phuong-bay.webp, luoi 6x6
#   rua, ho, rong, tuoc, coc .webp  16 khung cu dong (dau, chan, duoi, xuc tu, rau) uon tu anh tinh cua chu du an, luoi 4x4
#   o.webp  hinh o sanh
# Can numpy, pillow, opencv. Chay: python3 xathan.py
import os
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter

A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G, RA = os.path.join(A, 'chuga', 'linh'), os.path.join(A, 'xathan')
os.makedirs(RA, exist_ok=True)

def luu(khung, cot, ten, q=84):
    w, h = khung[0].size
    ra = Image.new('RGBA', (w * cot, h * ((len(khung) + cot - 1) // cot)))
    for i, f in enumerate(khung): ra.paste(f, (i % cot * w, i // cot * h))
    ra.save(os.path.join(RA, ten), quality=q, method=6)
    print(ten, ra.size, os.path.getsize(os.path.join(RA, ten)) // 1024, 'KB')

bay = Image.open(os.path.join(G, 'phuong-bay.webp'))
phuong = []
for i in range(bay.n_frames):
    bay.seek(i); phuong.append(bay.convert('RGBA'))
luu(phuong, 6, 'phuong.webp', 82)

# Khop: (x, y, ban kinh, dich x, dich y, xoay do, pha) theo ti le chieu rong / cao anh goc
KHOP = {
    'rua': ('huyen-quy', [(.28, .25, .15, .012, .022, 6, 0), (.08, .39, .10, .022, .03, 9, 2), (.25, .69, .11, .0, -.035, 8, 3.1), (.57, .74, .11, .0, -.03, -8, 0), (.86, .42, .13, .02, .012, 6, 1.6)]),
    'ho': ('ngan-ho', [(.38, .23, .19, -.012, .022, 6, 0), (.09, .64, .15, .025, -.035, 14, 1.3), (.66, .80, .13, .018, -.04, 7, 3.1), (.33, .76, .13, -.012, -.028, -6, 0), (.55, .48, .24, .0, .012, 0, 1)]),
    'rong': ('hoang-long', [(.50, .46, .22, .0, .024, 3, 0), (.34, .20, .15, -.02, .008, -7, 1.2), (.66, .20, .15, .02, .008, 7, 1.2), (.15, .66, .18, .016, .02, 5, 2.4), (.85, .66, .18, -.016, .02, -5, 2.4), (.50, .70, .10, .0, .035, 0, 1.6)]),
    'tuoc': ('bach-tuoc-lon', [(.72, .25, .17, .008, .025, 6, 0), (.34, .42, .13, .022, -.03, 12, 1), (.30, .66, .14, -.025, .02, -12, 2.2), (.55, .80, .13, .02, .028, 10, 3.4), (.80, .72, .13, -.02, -.03, -12, 4.4), (.91, .50, .11, .012, .032, 12, 5.3)]),
    'coc': ('coc-vang-lon', [(.50, .25, .20, .0, .02, 3.5, 0), (.50, .47, .13, .0, .022, 0, 1.6), (.27, .64, .13, -.012, -.02, -6, 2.6), (.73, .64, .13, .012, -.02, 6, 2.6)]),
}

def uon(ten, khop, n=16, co=384):
    anh = Image.open(os.path.join(G, ten + '.webp')).convert('RGBA')
    ti = co / max(anh.size); anh = anh.resize((round(anh.width * ti), round(anh.height * ti)), Image.LANCZOS)
    le = 20  # le trong suot de phan vuon ra khong bi cat
    a = np.array(anh).astype(np.float32)
    a[..., :3] *= a[..., 3:] / 255  # nhan truoc alpha: noi suy khong bi vien toi
    a = cv2.copyMakeBorder(a, le, le, le, le, cv2.BORDER_CONSTANT)
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    khung = []
    for k in range(n):
        t = 2 * np.pi * k / n
        dx, dy = np.zeros_like(xx), np.zeros_like(yy)
        for x, y, r, tx, ty, goc, pha in khop:
            cx, cy, s = x * anh.width + le, y * anh.height + le, np.sin(t + pha)
            w = np.exp(-(((xx - cx) ** 2 + (yy - cy) ** 2) / (r * anh.width) ** 2) ** 1.5)
            th = np.radians(goc) * s
            dx += w * (tx * co * s - (yy - cy) * th); dy += w * (ty * co * s + (xx - cx) * th)
        tho = np.sin(t) * .012  # tho ca than
        dx += (xx - W / 2) * tho * .5; dy += (yy - H) * tho
        ra = cv2.remap(a, xx - dx, yy - dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        al = ra[..., 3:]; ra[..., :3] = np.clip(ra[..., :3] * 255 / np.maximum(al, 1), 0, 255)
        khung.append(Image.fromarray(ra.round().astype(np.uint8)))
    return khung

for ra, (ten, khop) in KHOP.items(): luu(uon(ten, khop), 4, ra + '.webp')

# O sanh: phuong hoang tren nen dem, vang hao quang va mui ten sang
S = 320
yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
d = np.clip(np.hypot(xx - S / 2, yy - S * .42) / (S * .72), 0, 1)[..., None]
nen = Image.fromarray((np.array([255, 120, 30]) * (1 - d) ** 2 + np.array([52, 8, 78]) * (1 - (1 - d) ** 2) * (1 - d * .55)).astype(np.uint8)).convert('RGBA')
tia = Image.new('RGBA', (S, S)); v = ImageDraw.Draw(tia)
for i in range(18):
    g = i * np.pi / 9
    v.polygon([(S / 2, S * .42), (S / 2 + S * np.cos(g), S * .42 + S * np.sin(g)), (S / 2 + S * np.cos(g + .12), S * .42 + S * np.sin(g + .12))], fill=(255, 214, 90, 46))
nen.alpha_composite(tia)
con = phuong[0].crop(phuong[0].getbbox()); con = con.resize((round(con.width * S * .9 / con.height), round(S * .9)), Image.LANCZOS)
quang = Image.new('RGBA', (S, S)); quang.paste((255, 170, 40, 255), ((S - con.width) // 2, 6), con.getchannel('A'))
nen.alpha_composite(quang.filter(ImageFilter.GaussianBlur(12))); nen.alpha_composite(con, ((S - con.width) // 2, 6))
nen.convert('RGB').save(os.path.join(RA, 'o.webp'), quality=88, method=6)
