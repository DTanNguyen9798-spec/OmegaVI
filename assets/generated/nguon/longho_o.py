# Lop o sanh Rong Ho: longho/lop/nen.webp (lua ben rong, bang ben ho, khong tia set), o_rong.webp, o_ho.webp lech cheo, quay lung vao nhau, cung cho dung voi lhBang (g/ban.js).
# Chay sau longho_dong.py xuat: python3 longho_o.py, roi sanhnho.py
import os
import numpy as np
from PIL import Image, ImageFilter
L = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'longho', 'lop'); W = 640
yy, xx = np.mgrid[0:W, 0:W] / W; rs = np.random.default_rng(4)
def may(n):  # nhieu mem nhieu tang
    s = np.zeros((W, W))
    for k in range(5):
        a = rs.random((n * 2 ** k + 1,) * 2) * 255
        s += np.asarray(Image.fromarray(a.astype(np.uint8)).resize((W, W), Image.BICUBIC), float) / 255 / 2 ** k
    return s / 1.94
p = np.zeros((W, W, 3)) + (10, 5, 14)
for x, y, mau, r in ((.26, .3, (205, 58, 12), .44), (.76, .62, (18, 98, 190), .44)):
    d = np.hypot(xx - x, yy - y) / r; p += (np.exp(-d * d) * (.3 + 1.1 * may(4) ** 2))[..., None] * mau
im = Image.fromarray(np.clip(p, 0, 255).astype(np.uint8)); tan = np.zeros((W, W, 3))
for i in range(150):  # tan lua, bui bang
    x, y = rs.random(2) * (W - 8); m = (255, 150, 50) if x + y * -.3 < W * .4 else (150, 215, 255); c = int(rs.integers(1, 4)); tan[int(y):int(y) + c, int(x):int(x) + c] = np.array(m) * rs.uniform(.3, 1)
t = Image.fromarray(tan.astype(np.uint8)); t = np.asarray(t.filter(ImageFilter.GaussianBlur(.8)), float) + 2.5 * np.asarray(t.filter(ImageFilter.GaussianBlur(4)), float)
Image.fromarray(np.clip(np.asarray(im, float) + t, 0, 255).astype(np.uint8)).save(f'{L}/nen.webp', quality=80, method=6)
for ten, x, y in (('rong', .33, .32), ('ho', .67, .57)):
    d = Image.open(f'{L}/dau{ten}.webp').convert('RGBA'); m = Image.open(f'{L}/mat{ten}.webp').convert('RGB').resize(d.size)
    a = np.asarray(d, float).copy(); a[..., :3] = 255 - (255 - a[..., :3]) * (255 - np.asarray(m, float) * .7) / 255  # mat sang: screen
    u = round(W * .66); d = Image.fromarray(a.astype(np.uint8), 'RGBA').transpose(Image.FLIP_LEFT_RIGHT).resize((u, u), Image.LANCZOS)
    o = Image.new('RGBA', (W, W)); o.paste(d, (round(W * x - u / 2), round(W * y - u / 2))); o.save(f'{L}/o_{ten}.webp', quality=84, method=6)
