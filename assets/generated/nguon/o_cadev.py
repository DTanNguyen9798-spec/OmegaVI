# O tro ca tren sanh DEV: mot hinh chinh la con ca chu du an gui (khung dau cua dai 30 khung cadev/lop) tren phong canh cua o.
# Anh tinh nay hien truoc khi canh song (g/sanhsong.js, SS_CADEV) ve xong. Chay o thu muc goc: python3 assets/generated/nguon/o_cadev.py
import os
from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(__file__), '..'); N = 384
CA = {'luoi': 'cduoiquat', 'vucsau': 'clongden', 'sanquai': 'cmapmay', 'bangcuc': 'ctre', 'longcung': 'ckimlong'}
for tro, ca in CA.items():
    nen = Image.open(f'{R}/{tro}/lop/o_canh.webp').convert('RGBA').resize((N, N), Image.LANCZOS)
    d = Image.open(f'{R}/cadev/lop/{ca}.webp').convert('RGBA'); w, h = d.width // 6, d.height // 5
    f = d.crop((0, 0, w, h)); f = f.crop(f.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    k = min(N * .94 / f.width, N * .7 / f.height); f = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS)
    bong = Image.new('RGBA', (N, N)); x, y = (N - f.width) // 2, round(N * .41 - f.height / 2)
    bong.paste((0, 0, 0, 150), (x, y + 6), f.getchannel('A')); nen.alpha_composite(bong.filter(ImageFilter.GaussianBlur(6))); nen.alpha_composite(f, (x, y))
    nen.convert('RGB').save(f'{R}/cadev/lop/o_{tro}.webp', quality=82, method=6); print(tro, os.path.getsize(f'{R}/cadev/lop/o_{tro}.webp') // 1024, 'KB')
