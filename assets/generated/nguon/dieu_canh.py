# Nen troi tro Dieu Gap Gio (dung bang numpy): may hoang hon co khoi, dai ngan ha, trang, lang ben song.
# Chay: python dieu_canh.py
import os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

DICH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dieu', 'lop'); os.makedirs(DICH, exist_ok=True)
rng = np.random.default_rng(11)

def nhieu(W, H, o, bat=6, nx=None):
    """nhieu fBm trong 0..1; o = co o lon nhat (px)"""
    s = np.zeros((H, W)); a, tong = 1., 0.
    for i in range(bat):
        c = max(1.5, o / 2 ** i)
        g = rng.random((int(H / c) + 3, int(W / c) + 3)).astype(np.float32)
        im = Image.fromarray(g, 'F').resize((int(g.shape[1] * c), int(g.shape[0] * c)), Image.BICUBIC)
        s += a * np.asarray(im)[:H, :W]; tong += a; a *= .55
    return s / tong

def buoc(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mau(*c): return np.array(c, float)
def tron(a, b, t): t = np.clip(t, 0, 1)[..., None]; return a * (1 - t) + b * t
def luu(rgb, a, ten, q=80):
    x = np.dstack([np.clip(rgb, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8)
    Image.fromarray(x, 'RGBA').save(os.path.join(DICH, 'dv_' + ten + '.webp'), quality=q, method=6, alpha_quality=85)

def may(ten, W=640, H=320):
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    d = np.zeros((H, W))
    for _ in range(26):                                      # cum troi: day phang, dinh cuon
        cx = rng.uniform(.18, .82) * W; k = 1 - abs(cx / W - .5) * 1.6
        r = rng.uniform(.07, .17) * W * max(.35, k); cy = H * .68 - r * rng.uniform(.25, .75)
        d = np.maximum(d, np.clip(1 - ((xx - cx) ** 2 + ((yy - cy) * 1.25) ** 2) / r ** 2, 0, 1))
    d *= 1 - buoc(H * .64, H * .8, yy + (nhieu(W, H, 90) - .5) * 100)
    n = nhieu(W, H, 110, 7)
    d = buoc(.08, .62, d + (n - .55) * 1.65) * buoc(0, .14, d)
    d *= buoc(0, W * .08, np.minimum(xx, W - xx))
    # anh sang: mat troi o duoi ben phai, troi tim tren dinh
    def chan(dx, dy):
        s = np.zeros_like(d)
        for i in range(1, 9): s += np.roll(np.roll(d, -dy * i * 4, 0), -dx * i * 4, 1)
        return np.exp(-s * .42)
    duoi, tren = chan(1, 2), chan(-1, -2)
    rgb = tron(mau(70, 30, 74), mau(150, 56, 82), buoc(H * .2, H * .75, yy))
    rgb = tron(rgb, mau(158, 112, 168), tren * .6)
    rgb = tron(rgb, mau(255, 124, 52), duoi ** 1.2)
    rgb = tron(rgb, mau(255, 222, 150), buoc(.55, 1, duoi) * buoc(H * .35, H * .65, yy))
    rgb *= (.86 + .28 * nhieu(W, H, 40, 4))[..., None]
    luu(rgb, d * .96, ten)

def ngan_ha(W=900, H=520):
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    d = (yy - H * .42) - (xx - W * .5) * -.42
    dai = np.exp(-(d / (H * .16)) ** 2)
    n, m = nhieu(W, H, 160, 7), nhieu(W, H, 70, 6)
    a = dai * buoc(.34, .8, n)
    rgb = tron(mau(70, 60, 170), mau(196, 96, 190), buoc(.4, .65, m))
    rgb = tron(rgb, mau(255, 214, 190), np.exp(-(d / (H * .05)) ** 2) * buoc(.45, .75, n))
    rgb *= (1 - .65 * buoc(.52, .68, nhieu(W, H, 50, 5)) * np.exp(-(d / (H * .045)) ** 2))[..., None]
    a = a * .8
    for i in range(1500):                                     # sao
        if i < 900: x = rng.uniform(0, W); y = H * .42 - (x - W * .5) * .42 + rng.normal(0, H * .12)
        else: x, y = rng.uniform(0, W), rng.uniform(0, H)
        x, y = int(x), int(y)
        if 2 <= x < W - 2 and 2 <= y < H - 2:
            s = rng.random() ** 3; c = mau(255, 244, 225) if rng.random() < .7 else mau(180, 210, 255)
            rgb[y, x] = c; a[y, x] = max(a[y, x], .25 + .75 * s)
            if s > .55:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): rgb[y + dy, x + dx] = c; a[y + dy, x + dx] = max(a[y + dy, x + dx], s * .5)
    a *= buoc(0, 60, np.minimum(xx, W - xx)) * buoc(0, 60, np.minimum(yy, H - yy))
    luu(rgb, a, 'sao', 78)

def trang(N=256):
    yy, xx = (np.mgrid[0:N, 0:N] - N / 2 + .5) / (N * .22)
    r = np.hypot(xx, yy); z = np.sqrt(np.clip(1 - r * r, 0, 1))
    n = nhieu(N, N, 34, 6); ho = buoc(.48, .66, nhieu(N, N, 60, 4))
    sang = np.clip(-.45 * xx - .35 * yy + .82 * z, 0, 1)
    rgb = mau(255, 238, 196) * (.5 + .62 * sang)[..., None] * (1 - .3 * ho - .28 * (n - .5))[..., None]
    dia = buoc(1.02, .97, r)
    quang = np.exp(-np.clip(r - 1, 0, None) * 2.1) * .42 * buoc(2.25, 1.4, r)
    rgb = tron(mau(255, 214, 150) * np.ones((N, N, 3)), rgb, dia)
    luu(rgb, np.maximum(dia, quang), 'trang', 86)

def lang(W=1536, H=440):
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    rgb = np.zeros((H, W, 3)); a = np.zeros((H, W))
    def lop(mask, col):
        nonlocal rgb, a
        rgb = rgb * (1 - mask[..., None]) + col * mask[..., None]; a = a + mask * (1 - a)
    def duong(nen, cao, o, nhon=1.):
        h = nhieu(W, 4, o, 6)[1]; h = (h - h.min()) / (h.max() - h.min())
        return nen - cao * h ** nhon
    # ba lop nui da voi, cang xa cang mo trong suong
    for nen, cao, o, dinh, chan, nhon in ((250, 190, 190, (116, 52, 92), (232, 118, 72), 2.2),
                                           (262, 130, 130, (70, 28, 66), (176, 76, 66), 1.8),
                                           (272, 70, 90, (38, 14, 44), (104, 42, 56), 1.4)):
        y0 = duong(nen, cao, o, nhon)[None, :] + (nhieu(W, H, 14, 3) - .5) * 9
        m = buoc(-1, 1, yy - y0)
        col = tron(mau(*dinh), mau(*chan), buoc(nen - cao * .7, nen + 6, yy))
        vien = np.exp(-np.clip(yy - y0, 0, None) / 2.2) * np.exp(-((xx - W * .72) / (W * .34)) ** 2)
        lop(m, tron(col, mau(255, 180, 100), vien * .8))
    # song: phan chieu hoang hon
    song = buoc(268, 272, yy)
    nuoc = tron(mau(214, 100, 62), mau(30, 10, 40), buoc(270, 420, yy))
    gon = nhieu(W // 8, H, 3, 3); gon = np.asarray(Image.fromarray(gon.astype(np.float32), 'F').resize((W, H), Image.BILINEAR))
    vet = np.exp(-((xx - W * .72) / (28 + (yy - 268) * 1.1)) ** 2)
    nuoc = tron(nuoc, mau(255, 214, 130), buoc(.5, .68, gon) * (vet * .95 + .12))
    nuoc = tron(nuoc, mau(24, 8, 36), buoc(.5, .36, gon) * .7)
    lop(song, nuoc)
    # bo lang: nen dat, mai ngoi cong, cua so sang den, luy tre — vien sang cam
    S = 2
    toi = Image.new('L', (W * S, H * S), 0); den = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    d, dl = ImageDraw.Draw(toi), ImageDraw.Draw(den)
    def P(pts): return [(x * S, y * S) for x, y in pts]
    bo = duong(404, 42, 260)
    d.polygon(P([(0, H)] + [(x, bo[x]) for x in range(0, W, 4)] + [(W, bo[-1]), (W, H)]), fill=255)
    def nha(x, w, h):
        y = bo[int(min(W - 1, max(0, x)))] + 8
        d.rectangle([(x - w * .38) * S, (y - h * .55) * S, (x + w * .38) * S, y * S], fill=255)
        d.polygon(P([(x - w * .66, y - h * .44), (x - w * .5, y - h * .56), (x - w * .28, y - h), (x + w * .28, y - h), (x + w * .5, y - h * .56), (x + w * .66, y - h * .44), (x + w * .3, y - h * .52), (x - w * .3, y - h * .52)]), fill=255)
        for k in (-.2, .08):
            if rng.random() < .8: dl.rectangle([(x + k * w) * S, (y - h * .38) * S, (x + k * w + w * .12) * S, (y - h * .14) * S], fill=(255, 190, 90, 255))
    for x, w, h in ((120, 74, 46), (196, 54, 34), (420, 90, 56), (506, 60, 38), (905, 66, 40), (1210, 96, 58), (1300, 62, 40), (1360, 48, 32)): nha(x, w, h)
    def tre(x, cao, n):
        for _ in range(n):
            gx = x + rng.uniform(-26, 26); y = bo[int(min(W - 1, max(0, gx)))] + 14
            h = cao * rng.uniform(.6, 1); ngh = rng.uniform(-.5, .5)
            pts = [(gx + ngh * h * t * t * .8, y - h * t + h * .14 * t ** 4) for t in np.linspace(0, 1, 16)]
            d.line(P(pts), fill=255, width=int(2.6 * S))
            for px, py in pts[6:]:
                for _ in range(5):
                    g = rng.uniform(.2, 2.9); L = rng.uniform(9, 19); ex, ey = px + math.cos(g) * L, py + math.sin(g) * L * .8
                    mx, my = (px + ex) / 2 + math.sin(g) * 3, (py + ey) / 2 - math.cos(g) * 3
                    d.polygon(P([(px, py), (mx, my), (ex, ey), ((px + ex) / 2, (py + ey) / 2 + 1)]), fill=255)
    for x, c, n in ((30, 180, 9), (300, 110, 5), (600, 84, 4), (1110, 100, 5), (1450, 196, 10), (1520, 150, 6)): tre(x, c, n)
    m = np.asarray(toi.resize((W, H), Image.LANCZOS), float) / 255
    vien = np.clip(m - np.asarray(Image.fromarray((m * 255).astype(np.uint8)).transform((W, H), Image.AFFINE, (1, 0, 1.6, 0, 1, -2.4)), float) / 255, 0, 1)
    col = tron(mau(26, 8, 30), mau(9, 3, 14), buoc(330, H, yy))
    lop(m, tron(col, mau(255, 140, 66), vien * .75))
    l = np.asarray(den.resize((W, H), Image.LANCZOS), float)
    lop(l[..., 3] / 255, l[..., :3])
    q = np.asarray(den.resize((W, H), Image.LANCZOS).getchannel('A').filter(ImageFilter.GaussianBlur(7)), float) / 255
    rgb = rgb + mau(255, 150, 60) * (q * 1.5)[..., None]
    a *= buoc(62, 120, yy) + (1 - buoc(62, 120, yy)) * .9
    luu(rgb, a, 'lang', 82)

for i in range(3): may(f'may{i}')
ngan_ha(); trang(); lang()
