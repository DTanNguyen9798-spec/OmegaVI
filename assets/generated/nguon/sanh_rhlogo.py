# Logo Rong Ho chu du an tu lam (nguon/rongho-*.webp) cho o sanh va bang quang cao ban DEV; xoa dau sao mo goc phai.
#  sanh_rh.webp    15 khung 240x240 (5x3): o tro Rong Ho (bo so khung va vien o cua tam goc)
#  sanh_rhni.webp  12 khung 336x252 (4x3), nen trong: o tro moi "Long Ho Dai Chien"
#  sanh_rhqc.webp, sanh_rhqc_cao.webp  logo lon 400px: bang quang cao (cao: vet cao chop)
#  o_longho.webp, o_longhoni.webp      anh tinh truoc khi canh song ve xong
# Chay o thu muc goc: python3 assets/generated/nguon/sanh_rhlogo.py
import os, numpy as np, cv2
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..'); N = f'{R}/nguon'; L = f'{R}/cadev/lop'
def doc(t): return np.array(Image.open(f'{N}/{t}.webp').convert('RGBA'))
def xoa_sao(a, x, y, r):  # dau sao bon canh: to lai bang inpaint
    m = np.zeros(a.shape[:2], np.uint8); d = np.array([(0, -r), (r * .3, -r * .3), (r, 0), (r * .3, r * .3), (0, r), (-r * .3, r * .3), (-r, 0), (-r * .3, -r * .3)]) + (x, y)
    cv2.fillPoly(m, [d.astype(np.int32)], 255); a[..., :3] = cv2.inpaint(np.ascontiguousarray(a[..., :3]), cv2.dilate(m, np.ones((7, 7), np.uint8)), 6, cv2.INPAINT_TELEA); return a
def va(a, x, y, r, dx, dy):  # dau sao de len khung cuoi: va bang dung mieng do o khung ben canh (cung tu the), mep mem
    yy, xx = np.mgrid[y - r:y + r, x - r:x + r]; k = np.clip((r - np.hypot(xx - x, yy - y)) / (r * .3), 0, 1)[..., None]
    a[y - r:y + r, x - r:x + r] = (a[y - r:y + r, x - r:x + r] * (1 - k) + a[y - r + dy:y + r + dy, x - r + dx:x + r + dx] * k).astype(np.uint8); return a
def mep(w, h, v):  # alpha mo dan o bon mep
    x = np.minimum(np.arange(w), np.arange(w)[::-1]); y = np.minimum(np.arange(h), np.arange(h)[::-1])
    return Image.fromarray((np.clip(np.minimum(x[None, :], y[:, None]) / v, 0, 1) * 255).astype(np.uint8))
def luu(im, t, q=78):
    p = f'{L}/{t}.webp'; im.save(p, quality=q, alpha_quality=80, method=6); print(t, im.size, os.path.getsize(p) // 1024, 'KB')

a = Image.fromarray(va(doc('rongho-logo-15khung'), 1236, 634, 46, 0, -240)); ds = []
for i in range(15):  # cac o cach nhau 261,6 x 240,3
    cx, cy = 149 + 261.6 * (i % 5), 137 + 240.3 * (i // 5)
    o = a.crop((round(cx - 109), round(cy - 109), round(cx + 109), round(cy + 109))).resize((240, 240), Image.LANCZOS); o.putalpha(mep(240, 240, 14)); ds.append(o)
S = Image.new('RGBA', (1200, 720))
for i, o in enumerate(ds): S.paste(o, (i % 5 * 240, i // 5 * 240))
luu(S, 'sanh_rh')
b = va(doc('rongho-vs-12khung'), 1209, 615, 44, -336, 0); al = b[..., 3]
if al.min() == 255:  # nen trang: tach bang loang tu bon mep moi o
    rgb = np.ascontiguousarray(b[..., :3]); m = np.zeros((b.shape[0] + 2, b.shape[1] + 2), np.uint8)
    for x in range(0, b.shape[1], 24):
        for y in (0, 251, 252, 503, 504, b.shape[0] - 1):
            if rgb[y, x].min() > 240 and not m[y + 1, x + 1]: cv2.floodFill(rgb, m, (x, y), 0, (10,) * 3, (10,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    b[..., 3] = cv2.GaussianBlur(255 - m[1:-1, 1:-1], (3, 3), .8)
Bi = Image.fromarray(b)
luu(Bi, 'sanh_rhni')
for t, ra in [('rongho-logo-lon', 'sanh_rhqc'), ('rongho-logo-cao', 'sanh_rhqc_cao')]:
    o = Image.fromarray(xoa_sao(doc(t), 900, 912, 52)).crop((62, 62, 962, 962)).resize((400, 400), Image.LANCZOS); o.putalpha(mep(400, 400, 40)); luu(o, ra)
def nen(mau, sang):
    yy, xx = np.mgrid[0:384, 0:384]; k = np.clip(1 - np.hypot(xx - 192, yy - 150) / 300, 0, 1)[..., None]
    return Image.fromarray((np.array(mau) + (np.array(sang) - mau) * k).astype(np.uint8)).convert('RGBA')
for t, o, mau, sang in [('o_longho', ds[9].resize((350, 350), Image.LANCZOS), (26, 10, 8), (138, 48, 20)), ('o_longhoni', Bi.crop((0, 0, 336, 252)).resize((380, 285), Image.LANCZOS), (6, 34, 30), (28, 122, 100))]:
    n = nen(mau, sang); n.alpha_composite(o, ((384 - o.width) // 2, max(0, 160 - o.height // 2))); luu(n.convert('RGB'), t, 82)
