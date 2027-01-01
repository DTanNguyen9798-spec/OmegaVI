# Logo Rong Ho chu du an tu lam (nguon/rongho-*.webp) cho o sanh va bang quang cao ban DEV; xoa dau sao mo goc phai.
#  sanh_rh.webp    15 khung 240x240 (5x3): o tro Rong Ho (tam 5x3: rong vang, ho tim; khung 01 toi de mo man)
#  sanh_rhni.webp  12 khung 336x252 (4x3), nen trong: o tro moi "Long Ho Dai Chien"
#  sanh_rhqc.webp, sanh_rhqc_cao.webp  logo lon 400px: nhip cao chop cua bang quang cao
#  o_longho.webp, o_longhoni.webp      anh tinh truoc khi canh song ve xong
# Chay o thu muc goc: python3 assets/generated/nguon/sanh_rhlogo.py
import os, numpy as np, cv2
from PIL import Image, ImageChops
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

a = np.ascontiguousarray(doc('rongho-logo-15khung')[..., :3]); o15 = []
for i in range(15):  # o 269 x 252, bo so khung (duoi y 228) va duong ke
    x, y = 134 + 269 * (i % 5) - 114, 2 + 252 * (i // 5); o15.append(a[y:y + 227, x:x + 228].copy())
def khop(i, j):  # do lech cua o i so voi o j (theo dai ruy bang), de dan mieng tu o j sang
    t = o15[j][176:206, 40:188]; r = cv2.matchTemplate(o15[i][164:218, 26:202], t, cv2.TM_CCOEFF_NORMED); _, _, _, (u, v) = cv2.minMaxLoc(r)
    return u + 26 - 40, v + 164 - 176
def dan(i, j, mat):  # tron o j (da doi cho khop) vao o i theo mat na
    dx, dy = khop(i, j); g = cv2.warpAffine(o15[j], np.float32([[1, 0, dx], [0, 1, dy]]), (228, 227), borderMode=cv2.BORDER_REPLICATE)
    k = mat[..., None]; o15[i] = (o15[i] * (1 - k) + g * k).astype(np.uint8)
def mat(x0, y0, x1, y1):
    m = np.zeros((227, 228), np.float32); m[y0:y1, x0:x1] = 1; return cv2.GaussianBlur(m, (7, 7), 2)
# khung 09: vach toc do xam tran o. Ngoai dang huy hieu (lay tu khung 10) thay bang khung 10
hh = cv2.morphologyEx((o15[9].max(axis=2) > 60).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
hh = cv2.GaussianBlur(cv2.dilate(hh, np.ones((5, 5), np.uint8)).astype(np.float32), (9, 9), 3); dan(8, 9, 1 - hh)
for i in range(15):  # chu tren ruy bang cua tam goc sai o nhieu khung (RAI, BAI): dung chung ruy bang cua khung 02 de chu dung va khong nhay
    if i != 1: dan(i, 1, mat(36, 180, 192, 201))
ds = []
for o in o15:
    v = o.max(axis=2).astype(np.float32); _, vung = cv2.connectedComponents((v < 52).astype(np.uint8), connectivity=4)  # nen den noi voi mep: trong dan theo do sang
    ria = np.unique(np.concatenate([vung[0], vung[-1], vung[:, 0], vung[:, -1]])); nenden = np.isin(vung, ria[ria > 0])
    al = Image.fromarray((np.where(nenden, np.clip((v - 24) / 28, 0, 1), 1) * 255).astype(np.uint8)).resize((240, 240), Image.LANCZOS)
    o = Image.fromarray(o).resize((240, 240), Image.LANCZOS).convert('RGBA'); o.putalpha(ImageChops.multiply(al, mep(240, 240, 8))); ds.append(o)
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
for t, o, mau, sang in [('o_longho', ds[9].resize((370, 370), Image.LANCZOS), (26, 10, 8), (130, 44, 20)), ('o_longhoni', Bi.crop((0, 0, 336, 252)).resize((380, 285), Image.LANCZOS), (6, 34, 30), (28, 122, 100))]:
    n = nen(mau, sang); n.alpha_composite(o, ((384 - o.width) // 2, max(0, 160 - o.height // 2))); luu(n.convert('RGB'), t, 82)
