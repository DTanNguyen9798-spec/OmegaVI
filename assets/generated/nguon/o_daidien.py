# O tro o sanh DEV (chu du an 02/01/2027): Bau Troi Lua = chien ham hoang kim (chuga/dot2/goc/goc-35, con thu sau),
# Chien Truong Thep = thiet giap boc chay (goc-11). 24 khung luoi 6x4, o 360px: chuga/ban/tile-<ten>.webp (g/sanhsong.js: ssDaiDien)
# va khung dau lam o tinh cadev/lop/o_<tro>.webp (ca Mien Tay, Xa Than: dung dai san co mientay-4, linh-phuong).
# Chay: python3 o_daidien.py
import os
import cv2, numpy as np
from PIL import Image
from ban_lib import *
from chuga_dot3 import go_sao

N, O, TAU = 24, 360, 2 * np.pi
rng = np.random.default_rng(3)

def ghi(ten, ds):
    S = Image.new('RGBA', (6 * O, 4 * O))
    for i, f in enumerate(ds):
        f = np.clip(f, 0, 1); al = f[..., 3:]; rgb = np.clip(f[..., :3] / np.maximum(al, 1e-3), 0, 1)
        S.paste(Image.fromarray((np.dstack([rgb, al]) * 255).round().astype(np.uint8)), (i % 6 * O, i // 6 * O))
    p = os.path.join(RA, ten + '.webp'); S.save(p, quality=62, alpha_quality=70, method=5); print(ten, os.path.getsize(p) // 1024, 'KB')

def sang(a, x, y, r, mauu, do, bet=1.): return cong(a, mau(dom(a, x, y, r, bet) * do, mauu))

def chien_ham():
    im = Image.open(os.path.join(G, 'dot2/goc/goc-35.webp')).convert('RGB'); W, H = im.size
    im = Image.fromarray(go_sao(np.array(im)))
    o = np.asarray(im.crop((2 * W // 3, H // 2, W, H))).astype(np.float32) / 255
    al = np.clip((o.max(2) - .06) / .16, 0, 1); n, l = cv2.connectedComponents((al < .5).astype(np.uint8))
    mep = set(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]])) - {0}
    al = np.where(np.isin(l, list(mep)), al, 1).astype(np.float32)   # toi ben trong than giu nguyen
    ys, xs = np.nonzero(al > .6); o, al = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1], al[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = al.shape; k = 300 / max(w, h); w2, h2 = round(w * k), round(h * k)
    c = cv2.resize(o, (w2, h2), interpolation=cv2.INTER_LANCZOS4); c = np.clip(c + (c - cv2.GaussianBlur(c, (0, 0), 1.2)) * .8, 0, 1); al = np.clip(cv2.resize(al, (w2, h2)), 0, 1)
    goc = np.zeros((O, O, 4), np.float32); x0, y0 = (O - w2) // 2, (O - h2) // 2 - 6; goc[y0:y0 + h2, x0:x0 + w2] = np.dstack([c * al[..., None], al])
    yy, xx = luoi(goc); duoi = np.clip((yy - (y0 + h2 * .74)) / 14, 0, 1); ds = []
    for i in range(N):
        p = TAU * i / N
        # lua dong co: dai ra ngan vao, moi loa mot pha; than nghieng canh
        dai = 1 + .28 * np.sin(3 * p + xx * .09) + .12 * np.sin(5 * p + xx * .21)
        goc_y = y0 + h2 * .74; sy = np.where(yy > goc_y, goc_y + (yy - goc_y) / np.where(yy > goc_y, 1 + (dai - 1) * duoi, 1), yy)
        nghieng = .06 * np.sin(p); cx = O / 2
        sx = cx + (xx - cx) / (1 - .05 * abs(np.sin(p))); sy = sy - (xx - cx) * nghieng * .35
        a = cv2.remap(goc, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderValue=0)
        a = sang(a, O / 2, y0 + h2 * .42, w2 * .09, (.6, .9, 1), .45 + .4 * np.sin(2 * p))
        for j, fx in enumerate((.36, .5, .64)): a = sang(a, x0 + w2 * fx, y0 + h2 * .93, 11, (1, .75, .25), .5 + .35 * np.sin(3 * p + j * 2), 2.4)
        for j, fx in enumerate((.04, .17, .83, .96)):   # phao canh: chop nong va dan nang luong bay len
            t = (i / N * 3 + j * .27) % 1
            a = sang(a, x0 + w2 * fx, y0 + h2 * .36 - t * 130, 5, (.55, .95, 1), 1.5 * (1 - t), 3.2)
            if t < .18: a = sang(a, x0 + w2 * fx, y0 + h2 * .36, 13, (1, .95, .7), 1.4 * (1 - t / .18))
        ds.append(bien(a, dy=7 * np.sin(p + 1.3)))
    return ds

def bien(a, dx=0, dy=0): return cv2.warpAffine(a, np.float32([[1, 0, dx], [0, 1, dy]]), (a.shape[1], a.shape[0]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

def boc_chay():
    im = Image.open(os.path.join(G, 'dot2/goc/goc-11.webp')).convert('RGB').crop((0, 0, 1024, 1024))
    rgb = np.asarray(im.resize((O, O), Image.LANCZOS)).astype(np.float32) / 255; goc = np.dstack([rgb, np.ones((O, O))]).astype(np.float32)
    mo = np.zeros((O, O), np.uint8); cv2.circle(mo, (343, 343), 20, 255, -1); goc[..., :3] = cv2.inpaint((goc[..., :3] * 255).astype(np.uint8), mo, 5, cv2.INPAINT_TELEA) / 255.  # dau sao goc phai duoi
    k = O / 1024; yy, xx = luoi(goc); S = lambda x, y: (x * k, y * k)
    nong = [S(300, 128), S(555, 118), S(96, 462), S(660, 655), S(565, 735)]
    than = np.clip(1.3 - np.hypot((xx - O * .52) / (O * .36), (yy - O * .5) / (O * .4)), 0, 1)
    hat = [(rng.random() * O, rng.random(), rng.random() * TAU, 1.2 + rng.random() * 2.2) for _ in range(46)]; ds = []
    for i in range(N):
        p = TAU * i / N; giat = max(0, np.sin(4 * p)) ** 3
        dx = (-4.5 * giat * than).astype(np.float32); dy = (3.5 * giat * than + 1.6 * np.sin(2 * p) * than).astype(np.float32)   # phao giat, than nhun
        khoi = np.clip((yy - O * .82) / (O * .18), 0, 1); dx += (3 * khoi * np.sin(p + yy * .11)).astype(np.float32)
        a = cv2.remap(goc, xx - dx, yy - dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        for j, (x, y) in enumerate(nong):
            f = max(0, np.sin(4 * p + j * 1.9)) ** 2
            a = sang(a, x - 4.5 * giat, y + 3.5 * giat, 13 + 12 * f, (1, .7, .25), .25 + .95 * f)
            if f > .6: a = sang(a, x, y, 7, (1, 1, .85), f)
        for j, (x, y, r) in enumerate(((40, 120, 60), (330, 70, 70), (320, 200, 45), (40, 290, 40))):   # lua hau canh bap bung
            a = sang(a, x, y, r, (1, .42, .08), .16 + .22 * max(0, np.sin(p * (2 + j % 2) + j * 2.1)))
        for x, ph, g, r in hat:   # tan lua bay len, khep vong
            t = (i / N + ph) % 1
            a = sang(a, (x + 16 * np.sin(p + g) + 40 * t) % O, O * (1.05 - 1.15 * t), r, (1, .55 + .3 * np.sin(g), .1), np.sin(np.pi * t) * 1.5)
        a[..., 3] = 1; ds.append(np.clip(a, 0, 1))
    return ds

def nen(mau_, mau2):
    y, x = np.mgrid[0:360, 0:360].astype(np.float32); d = np.clip(np.hypot(x - 180, y - 170) / 230, 0, 1)[..., None]
    return np.dstack([np.array(mau_) * (1 - d) + np.array(mau2) * d, np.ones((360, 360))]).astype(np.float32)

if __name__ == '__main__':
    a, b = chien_ham(), boc_chay(); ghi('tile-hoangkim', a); ghi('tile-bocchay', b)
    lop = os.path.join(A, 'cadev', 'lop'); o4 = lambda t: doc('chuga/ban/%s.webp' % t, khung=(0, 0, 360, 360))
    for tro, khung, n in (('khongchien', a[0], ((.16, .42, .62), (.02, .05, .16))), ('thietgiap', b[0], ((0, 0, 0), (0, 0, 0))),
                          ('mientay', o4('mientay-4'), ((.18, .5, .2), (.02, .12, .05))), ('xathan', o4('linh-phuong'), ((.75, .3, .04), (.14, .02, .08)))):
        f = phu(nen(*n), khung)
        Image.fromarray((f[..., :3] * 255).clip(0, 255).astype(np.uint8)).save(os.path.join(lop, f'o_{tro}.webp'), quality=82, method=6)
