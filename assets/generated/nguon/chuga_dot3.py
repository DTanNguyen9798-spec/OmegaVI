# Hinh dot 3 (chuga/dot3/) cho tro ban ca, CHI DEV. Chay lai: python3 chuga_dot3.py   (can numpy, pillow, opencv-python-headless)
#   hieuung/: xu/xu_quay (moi-05, 6 o 96px), no/xu_no (moi-04, 8 o), set/tia_set (moi-08, 4x2), thang/khung_canh (moi-06); ve bang dev/hieuung-ban.js
#   cadev/lop/: moi-07 rong di + moi-09 trung don -> trum rong 'crongthan' (+b, h), can khop voi vong trung dan cua rong cu.
import os
import numpy as np, cv2
from PIL import Image
import chuga as C
import chuga_ca as K

D = os.path.join(C.G, 'dot3'); LOP = K.LOP; HU = os.path.join(C.A, 'hieuung')  # hinh hieu ung dung chung: hieuung/<loai>/
def doc(t): return np.array(Image.open(os.path.join(D, t + '.webp')).convert('RGB'))

def go_sao(a):
    """dau sao trang mo (alpha .306) nam cung cho tren moi tam 1344x756: tam (1224, 636), rong 48; tru lop trang roi va vien"""
    s, x, y = 48, 1200, 612
    yy, xx = np.mgrid[0:s, 0:s].astype(float) - 23.5
    m = (((np.abs(xx) / 23.6) ** .62 + (np.abs(yy) / 23.6) ** .62) <= 1).astype(np.float32)
    al = cv2.GaussianBlur(m, (3, 3), 0)[..., None] * .306
    b = a.copy(); b[y:y + s, x:x + s] = np.clip((a[y:y + s, x:x + s].astype(float) - 253.7 * al) / (1 - al), 0, 255).round().astype(np.uint8)
    mm = np.zeros(a.shape[:2], np.uint8); mm[y:y + s, x:x + s] = al[..., 0] > .02
    return cv2.inpaint(b, cv2.morphologyEx(mm, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)), 3, cv2.INPAINT_TELEA)

def nen_den(a, nguong=14, ram=26):
    """nen den noi lien mep -> trong suot; phan toi ben trong khung giu nguyen"""
    toi = (a.max(2) < nguong + ram).astype(np.uint8)
    n, l = cv2.connectedComponents(np.pad(toi, 1, constant_values=1), connectivity=4); ngoai = (l == l[0, 0])[1:-1, 1:-1]
    al = np.where(ngoai, np.clip((a.max(2).astype(float) - nguong) / ram, 0, 1), 1)
    rgb = np.where(ngoai[..., None], np.clip(a / np.maximum(al, .35)[..., None], 0, 255), a)
    return Image.fromarray(np.dstack([rgb, al * 255]).round().astype(np.uint8))

def luu(im, ten, **o):
    p = os.path.join(HU if '/' in ten else LOP, ten + '.webp'); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p, **(o or {'quality': 82, 'alpha_quality': 90, 'method': 6}))

def xu():
    im = nen_den(go_sao(doc('moi-05')), 24, 40); A = np.array(im.getchannel('A'))
    n, l, st, _ = cv2.connectedComponentsWithStats((A > 128).astype(np.uint8)); o = sorted([st[i] for i in range(1, n) if st[i][4] > 1500], key=lambda s: s[0])
    assert len(o) == 6, len(o); c = max(s[3] for s in o) + 4; S = Image.new('RGBA', (96 * 6, 96))
    for i, (x, y, w, h, _) in enumerate(o):
        t = Image.new('RGBA', (c, c)); t.paste(im.crop((x - 2, y - 2, x + w + 2, y + h + 2)), ((c - w) // 2 - 2, (c - h) // 2 - 2)); S.paste(t.resize((96, 96), Image.LANCZOS), (i * 96, 0))
    luu(S, 'xu/xu_quay')

def mem(o, le):  # mo dan ra mep o (nen den ve cong sang)
    h, w = o.shape[:2]; f = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / (n * le), 0, 1)
    return (o * (f(h)[:, None] * f(w)[None, :])[..., None]).round().astype(np.uint8)

def xuno():
    a = go_sao(doc('moi-04')); H, W = a.shape[:2]; sang = np.nonzero(a.max(2) > 40); cy = int((np.percentile(sang[0], 1) + np.percentile(sang[0], 99)) / 2); r = W // 16
    S = np.zeros((2 * r, 16 * r, 3), np.uint8)
    for i in range(8): S[:, i * 2 * r:(i + 1) * 2 * r] = mem(np.clip(a[cy - r:cy + r, i * 2 * r:(i + 1) * 2 * r].astype(float) - 6, 0, 255), .06)
    luu(Image.fromarray(S), 'no/xu_no', quality=80, method=6)

def set_():
    a = go_sao(doc('moi-08')); h, w = a.shape[0] // 2, a.shape[1] // 4; S = Image.new('RGB', (w * 4, h * 2))
    for i in range(8):
        o = a[i // 4 * h:(i // 4 + 1) * h, i % 4 * w:(i % 4 + 1) * w]
        S.paste(Image.fromarray(mem(np.clip(o.astype(float) - 8, 0, 255), .09)), (i % 4 * w, i // 4 * h))
    luu(S.resize((960, 540), Image.LANCZOS), 'set/tia_set', quality=76, method=6)

def khung():
    im = nen_den(go_sao(doc('moi-06')), 16, 30); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()); luu(im.resize((720, round(720 * im.height / im.width)), Image.LANCZOS), 'thang/khung_canh')
    print('khung', im.size)

# ---------- rong ----------
VONG = [[68, -57, 23], [56, 23, 23], [-64, 23, 23], [12, 19, 23], [-12, -25, 23], [76, -17, 21], [-52, -17, 19], [-100, 27, 15]]  # LU_VONG cua g/luoi.js

def tach_rong(t):
    a = go_sao(doc(t))
    gan = ((a.min(2) > 238) & (a.max(2).astype(int) - a.min(2) < 14)).astype(np.uint8); H, W = gan.shape; ra = []
    n, l, st, _ = cv2.connectedComponentsWithStats(gan, connectivity=4)
    mep = set(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]])) - {0}
    nen = np.isin(l, list(mep) + [i for i in range(1, n) if st[i][4] > 250])
    al = np.where(nen, 0, 255).astype(np.uint8); al = cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3), np.uint8)), (3, 3), 0)
    n, l, st, tam = cv2.connectedComponentsWithStats((al > 30).astype(np.uint8)); w, h = W // 4, H // 2
    for i in range(8):
        cua = [j for j in range(1, n) if st[j][4] > 12 and int(tam[j][0] // w) == i % 4 and int(tam[j][1] // h) == i // 4]
        m = np.isin(l, cua); ys, xs = np.nonzero(m); o = np.dstack([a, np.where(m, al, 0)])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        ra.append(Image.fromarray(o.astype(np.uint8)))
    return ra

def khop(m):
    """tim ti le va cho dat (don vi 1/100 chieu dai) de bong rong trung nhieu nhat voi cac vong trung dan"""
    Y, X = np.mgrid[-110:80, -135:135]; V = np.zeros(X.shape, bool)
    for x, y, r in VONG: V |= (X - x) ** 2 + (Y - y) ** 2 < r * r
    al = np.array(m.getchannel('A')); tot = (-1,)
    for w in range(190, 271, 6):
        h = w * m.height / m.width; t = cv2.resize(al, (w, round(h)), interpolation=cv2.INTER_AREA) > 100
        for x in range(-135, 135 - w, 3) if w < 270 else [-135]:
            for y in range(-110, int(80 - h), 3):
                B = np.zeros(X.shape, bool); B[y + 110:y + 110 + t.shape[0], x + 135:x + 135 + t.shape[1]] = t
                v = (B & V).sum() / (B | V).sum()
                if v > tot[0]: tot = (v, x, y, w, h)
    return tot

def rong():
    di, don = K.lat(tach_rong('moi-07')), K.lat(tach_rong('moi-09'))
    # dai boi: 8 tu the that, noi thanh 30 khung; trung don: 8 khung that -> 16
    cao = max(m.height for m in di); rw = max(m.width for m in di)
    def dat(m, k=1.0):
        W, H = int(rw * 1.08) // 2 * 2, int(cao * 1.16) // 2 * 2
        if k != 1: m = m.resize((round(m.width * k), round(m.height * k)), Image.LANCZOS)
        al = np.array(m.getchannel('A')) > 128; ys, xs = np.nonzero(al)
        t = Image.new('RGBA', (W, H)); t.paste(m, (round(W / 2 - xs.mean()), round(H / 2 - ys.mean()))); return t
    Kd = [dat(m) for m in di]
    # tu the trung don dung thang hon: thu cho vua khung dai boi
    k = min((cao * 1.14) / max(m.height for m in don), (rw * 1.06) / max(m.width for m in don))
    Kh = [dat(m, k) for m in don]
    v, x, y, w, h = khop(Kd[0]); print('khop vong rong', round(float(v), 2), x, y, w, round(h))
    r = lambda z: round(float(z), 2); meta = lambda n, cot: [n, cot, r(x), r(y), r(w), r(h)]
    rong_ = 340; c = round(rong_ * Kd[0].height / Kd[0].width / 2) * 2
    f = K.khung_noi([K.nhan(m) for m in Kd], 30, True)
    nho, _ = K.dai_khung('crongthan', f, rong_, c, 5)
    bw, bh = rong_ // 2, c // 2; B = Image.new('RGBA', (bw * 5, bh * 6))
    for i, q in enumerate(nho):
        al = cv2.GaussianBlur(np.array(q.getchannel('A').resize((bw, bh))), (0, 0), 3); s = Image.new('RGBA', (bw, bh), (2, 8, 30, 0)); s.putalpha(Image.fromarray(al)); B.paste(s, (i % 5 * bw, i // 5 * bh))
    luu(B, 'crongthanb', quality=55, method=4)
    K.dai_khung('crongthanh', K.khung_noi([K.nhan(m) for m in Kh], 16, False), rong_, c, 4)
    C.ghi_bt('crongthan', {'anh': meta(30, 5)}); C.ghi_bt('crongthanh', {'anh': meta(16, 4)})

if __name__ == '__main__':
    xu(); xuno(); set_(); khung()   # rong() (trum 'crongthan' cu) da thay bang quai2.py, khong chay lai keo de mat hinh moi
