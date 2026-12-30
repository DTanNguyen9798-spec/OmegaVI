# Nen cua khongchien (troi chieu tren mat dat xa) va thietgiap (bai chien nhin tu tren), ve bang numpy. python3 xe_nen.py
import numpy as np, os
from PIL import Image, ImageDraw, ImageFilter

A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def nhieu(w, h, o, rng):  # nhieu gia tri tron, o: co o luoi (px)
    g = rng.random((int(h / o) + 3, int(w / o) + 3)).astype(np.float32)
    return np.asarray(Image.fromarray(g).resize((int(g.shape[1] * o), int(g.shape[0] * o)), Image.BICUBIC))[:h, :w]
def fbm(w, h, o, rng, lop=6):
    s = np.zeros((h, w), np.float32); a, t = 1.0, 0.0
    for i in range(lop):
        s += a * nhieu(w, h, max(1.0, o / 2 ** i), rng); t += a; a *= .55
    return s / t
def mau(x, moc):  # thang mau theo moc [(gia tri, (r, g, b))]
    return np.stack([np.interp(x, [m[0] for m in moc], [m[1][k] for m in moc]) for k in range(3)], -1).astype(np.float32)
def tron(a, b, t):
    return a + (b - a) * np.clip(t, 0, 1)[..., None]
def bong(z, k):  # do doc: nang tu goc tren trai
    gy, gx = np.gradient(z)
    return np.clip(1 + (gx + gy) * k, .45, 1.6)

def dat(w, h, seed=7):
    rng = np.random.default_rng(seed); r = max(w, h) / 1920
    z = fbm(w, h, 420 * r, rng, 8); am = fbm(w, h, 260 * r, rng, 6); hat = fbm(w, h, 7, rng, 3)
    nen = mau(am, [(.3, (38, 33, 26)), (.45, (74, 60, 42)), (.55, (96, 80, 52)), (.7, (70, 70, 44))])
    nen *= (.82 + .36 * hat)[..., None]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    zz = z * 60 * r
    # duong dat hai vet xich bat cheo man
    lan = fbm(w, h, 300 * r, rng, 3)
    for x0, y0, x1, y1 in ((-.05, .72, 1.05, .2), (.28, -.05, .7, 1.05)):
        px, py, dx, dy = x0 * w, y0 * h, (x1 - x0) * w, (y1 - y0) * h; L = np.hypot(dx, dy)
        d = ((xx - px) * -dy + (yy - py) * dx) / L + (lan - .5) * 90 * r; doc = ((xx - px) * dx + (yy - py) * dy) / L
        duong = np.clip((62 * r - np.abs(d)) / (18 * r), 0, 1)
        nen = tron(nen, mau(hat, [(.3, (88, 70, 48)), (.7, (126, 104, 70))]), duong * .85)
        for v in (-30, 30):
            vet = np.clip((13 * r - np.abs(d - v * r)) / (4 * r), 0, 1)
            rang = .55 + .45 * (np.sin(doc / (6.5 * r)) > 0)
            nen = tron(nen, np.array((42, 33, 23), np.float32) * rang[..., None] + 20, vet * .75)
        zz -= duong * 5 * r
    # ho dan phao: long chao sam, vanh dat hat len
    for _ in range(int(34 * w * h / (1920 * 1152))):
        cx, cy, R = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(16, 66) * r * (1.7 if rng.random() < .08 else 1)
        b = int(R * 2.2); a0, a1, b0, b1 = max(0, int(cy) - b), min(h, int(cy) + b), max(0, int(cx) - b), min(w, int(cx) + b)
        if a1 <= a0 or b1 <= b0: continue
        d = np.hypot(xx[a0:a1, b0:b1] - cx, yy[a0:a1, b0:b1] - cy) / R * (1 + (hat[a0:a1, b0:b1] - .5) * .5)
        long_ = np.clip(1 - d * d, 0, 1); vanh = np.exp(-((d - 1.05) / .28) ** 2)
        zz[a0:a1, b0:b1] += vanh * R * .22 - long_ * R * .45
        nen[a0:a1, b0:b1] = tron(nen[a0:a1, b0:b1], np.array((26, 20, 15), np.float32), long_ * .8 + np.clip(1.9 - d, 0, 1) * .18)
    nen *= bong(zz + hat * 2.4, .42)[..., None]
    # da vun va manh sat
    im = Image.fromarray(np.clip(nen, 0, 255).astype(np.uint8)); ve = ImageDraw.Draw(im, 'RGBA')
    for _ in range(int(2600 * w * h / (1920 * 1152))):
        x, y, s = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(1, 4.5) * r
        ve.ellipse((x + s * .7, y + s * .7, x + s * 2.7, y + s * 2.4), fill=(8, 6, 4, 130))
        c = int(rng.uniform(80, 170)); ve.ellipse((x, y, x + s * 2, y + s * 1.7), fill=(c, int(c * .9), int(c * .74), 255))
    # vet chay den
    den = Image.new('L', (w, h)); vd = ImageDraw.Draw(den)
    for _ in range(14):
        x, y, s = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(30, 90) * r; vd.ellipse((x - s, y - s * .7, x + s, y + s * .7), fill=150)
    den = den.filter(ImageFilter.GaussianBlur(26 * r))
    return Image.composite(Image.new('RGB', (w, h), (14, 11, 9)), im, den)

def troi(w, h, seed=11):
    rng = np.random.default_rng(seed); r = max(w, h) / 1920
    # mat dat rat xa: ruong, rung, song, phu suong xanh
    z = fbm(w, h, 380 * r, rng, 7); am = fbm(w, h, 210 * r, rng, 5)
    nen = mau(z, [(.34, (18, 46, 78)), (.44, (26, 66, 92)), (.455, (150, 132, 96)), (.49, (60, 82, 62)), (.6, (44, 66, 54)), (.72, (96, 92, 82))])
    o = Image.new('L', (w // 8 + 1, h // 8 + 1)); vo = ImageDraw.Draw(o)
    for _ in range(int(w * h / 1400)):
        x, y = rng.uniform(0, o.width), rng.uniform(0, o.height); vo.rectangle((x, y, x + rng.uniform(2, 9), y + rng.uniform(2, 7)), fill=int(rng.uniform(40, 220)))
    ruong = np.asarray(o.resize((o.width * 8, o.height * 8), Image.BILINEAR).rotate(17, Image.BILINEAR).resize((w, h)), np.float32) / 255
    dat_ = ((z > .47) & (z < .66)).astype(np.float32)
    nen *= (1 + (ruong - .35) * .5 * dat_)[..., None]
    nen *= bong(z * 130 * r, .3)[..., None]
    nen = tron(nen, np.array((64, 110, 168), np.float32), np.full((h, w), .46, np.float32))  # suong tang cao
    # hai lop may: bong may doi xuong duoi ben phai
    for o_, ng, du, sang in ((520, .56, .55, 228), (240, .60, .75, 252)):
        m = fbm(w, h, o_ * r, rng, 7); d = np.clip((m - ng) * 4.2, 0, 1)
        dx, dy = int(60 * r), int(80 * r); bm = np.roll(d, (dy, dx), (0, 1))
        nen *= (1 - .32 * bm * (1 - d))[..., None]
        day = np.clip(bong(m * 420 * r, .34), .72, 1.14)
        nen = tron(nen, np.array((sang * .9, sang * .93, sang), np.float32) * day[..., None], d * du)
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None] * np.ones((1, w), np.float32)
    nen = tron(nen, np.array((255, 170, 100), np.float32), np.clip(.55 - yy, 0, 1) * .34)  # nang chieu tu phia tren man
    return Image.fromarray(np.clip(nen, 0, 255).astype(np.uint8))

if __name__ == '__main__':
    for vung, ham in (('thietgiap', dat), ('khongchien', troi)):
        os.makedirs(f'{A}/{vung}/lop', exist_ok=True)
        for ten, (w, h) in (('nenngang', (1920, 1152)), ('nendoc', (1080, 2260))):
            ham(w, h).save(f'{A}/{vung}/lop/{ten}.webp', 'WEBP', quality=80, method=6)
            print(vung, ten, os.path.getsize(f'{A}/{vung}/lop/{ten}.webp') // 1024, 'KB')
