# Rig cua tam boss tu anh net chu du an gui (nguon/boss-net/*.webp, nen hong tim), CHI DEV. Moi ham tra ve f(t, h) -> khung RGBA nhan truoc alpha,
# t pha vong khep kin 0..1, h do choang 0..1. Toa do trong rig la toa do anh goc. Moi khung la MOT con: tat ca uon/xoay tu dung mot anh.
# Xuat tep: boss_net.py
import os
import numpy as np, cv2
from PIL import Image
from boss_lib import TAU, Truong, Dai, khoi, dom, chong, mem, phong, duong
from boss_dai import Bang, xoay_elip

N = os.path.dirname(os.path.abspath(__file__))
s_ = lambda x: float(np.sin(TAU * x))
c_ = lambda x: float(np.cos(TAU * x))
def muot(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)

def tach(tep, khoi_bo=None, khu=False):
    """nen hong tim -> trong suot. Chi diem gan mau nen moi la nen, chi vien sat nen moi mem va khu am hong (giu tim cua bach tuoc, do cua vay)"""
    a = np.array(Image.open(os.path.join(N, 'boss-net', tep + '.webp')).convert('RGB'), np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; hong = np.minimum(r, b) - g
    nen = np.median(a[:12, :12].reshape(-1, 3), 0)
    la_nen = (hong > 150) & (np.abs(r - b) < 75) & (np.linalg.norm(a - nen, axis=-1) < 105)
    if khoi_bo is not None: la_nen |= khoi_bo(a, hong)
    gan = cv2.dilate(la_nen.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    al = np.where(la_nen, 0, 1).astype(np.float32)
    vien = gan & ~la_nen
    al[vien] = np.clip(1 - (hong[vien] - 30) / 190, 0, 1)
    al = np.minimum(al, cv2.erode(al, np.ones((3, 3))) * .6 + al * .4); al[al < .08] = 0
    rgb = a.copy()
    rgb = np.where(vien[..., None], np.clip((a - (1 - al[..., None]) * nen) / np.maximum(al, .2)[..., None], 0, 255), rgb)
    du = np.maximum(0, np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]) * vien
    rgb[..., 0] -= du * .85; rgb[..., 2] -= du * .85
    if khu:  # chu the khong co mau tim (phuong hoang, xe): khu am hong ca trong ria lua
        du = np.maximum(0, np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] - 12) * (hong > 30)
        rgb[..., 2] -= du; rgb[..., 0] -= du * .2
    n, nh, st, _ = cv2.connectedComponentsWithStats((al > .1).astype(np.uint8))
    giu = np.isin(nh, [i for i in range(1, n) if st[i, 4] > 2500])            # dau sao va vun vat: bo
    al *= giu
    return np.dstack([rgb * al[..., None], al * 255]).astype(np.float32)

class R:
    """hinh da cat sat, them le, doi co k lan; toa do vao la toa do anh goc"""
    def __init__(s, im, k, le=110, net=.35):
        ys, xs = np.nonzero(im[..., 3] > 30); s.x0, s.y0 = xs.min() - le, ys.min() - le; x1, y1 = xs.max() + le, ys.max() + le
        c = np.zeros((y1 - s.y0, x1 - s.x0, 4), np.float32)
        sx0, sy0, sx1, sy1 = max(0, s.x0), max(0, s.y0), min(im.shape[1], x1), min(im.shape[0], y1)
        c[sy0 - s.y0:sy1 - s.y0, sx0 - s.x0:sx1 - s.x0] = im[sy0:sy1, sx0:sx1]
        s.k = k; s.im = phong(c, k, net); s.h, s.w = s.im.shape[:2]
        gy, gx = np.mgrid[0:s.h, 0:s.w].astype(np.float32); s.X, s.Y = gx / k + s.x0, gy / k + s.y0      # toa do anh goc cua moi diem
    def p(s, x, y): return ((x - s.x0) * s.k, (y - s.y0) * s.k)
    def P(s, ds): return [s.p(x, y) for x, y in ds]
    def m(s, ds, mo=22): return mem(s.h, s.w, s.P(ds), mo * s.k)
    def xa(s, x, y, r0, r1):
        """0 sat khop, 1 tu r1 tro ra (px goc)"""
        return muot((np.hypot(s.X - x, s.Y - y) - r0) / (r1 - r0)).astype(np.float32)
    def theo(s, xs, vs): return np.interp(s.X, xs, vs).astype(np.float32)
    def xoay(s, T, m, x, y, do, kx=1., ky=1., tx=0., ty=0.): return T.xoay(m, s.p(x, y), do, kx, ky, tx * s.k, ty * s.k)
    def sang(s, im, loc, manh):
        """lam sang cac diem phat quang: loc(r, g, b) -> 0..1, manh: mang hoac so"""
        a = np.maximum(im[..., 3:], 1); r, g, b = (im[..., i] * 255 / a[..., 0] for i in range(3))
        m = np.clip(loc(r, g, b), 0, 1) * manh; q = im.copy(); q[..., :3] = np.minimum(q[..., :3] * (1 + m[..., None] * .75) + m[..., None] * 40 * a / 255, q[..., 3:]); return q

# ---------------------------------------------------------------- thuy quai
def thuyquai():
    H = R(tach('thuyquai'), .5)
    dau = H.m([(1250, 640), (1180, 420), (900, 500), (880, 420), (1040, 200), (1450, 150), (1600, 400), (1930, 560), (1930, 900), (1650, 960), (1500, 880), (1380, 830)], 45)
    ham = H.m([(1440, 745), (1580, 760), (1850, 755), (1830, 850), (1680, 900), (1500, 880), (1420, 810)], 10) * H.xa(1440, 750, 10, 150)
    sung = H.m([(890, 160), (1560, 160), (1540, 500), (1360, 470), (890, 500)], 30) * H.xa(1500, 470, 40, 420)
    rau = H.m([(1440, 820), (1830, 800), (1790, 950), (1470, 930)], 18) * muot((H.Y - 815) / 90).astype(np.float32)
    duoi = H.m([(90, 530), (360, 590), (440, 780), (520, 900), (440, 960), (200, 1050), (90, 1050)], 30) * H.xa(520, 870, 30, 260)
    nguc = H.m([(640, 1180), (840, 1060), (1050, 1080), (1040, 1230), (920, 1420), (630, 1420)], 16) * H.xa(990, 1100, 20, 190)
    bung = H.m([(290, 930), (650, 930), (620, 1140), (300, 1150)], 14) * H.xa(620, 990, 20, 170)
    luoc = H.m([(430, 640), (700, 590), (900, 600), (1180, 760), (1160, 830), (900, 760), (650, 760), (440, 850)], 18) * muot((900 - H.Y) / 150).astype(np.float32)
    A = H.theo([100, 430, 900, 1150, 1300, 1930], [46, 26, 7, 2, 0, 0])
    mat = lambda r, g, b: (g - 150) / 70 * (b > 130) * (r < 235)
    def f(t, h=0):
        v = H.sang(H.im, mat, .25 + .35 * s_(2 * t - H.X / 1600) if False else (.3 + .35 * np.sin(TAU * (2 * t - H.X / 900))).astype(np.float32))
        T = Truong(v)
        T.dy = T.dy + (H.k * A * (1 + .5 * h) * np.sin(TAU * (t - H.X / 1300))).astype(np.float32)
        H.xoay(T, duoi, 450, 880, 15 * s_(t - .28) + 8 * h, kx=1 - .08 * abs(c_(t - .28)))
        T.dy = T.dy + (H.k * 20 * s_(2 * t - .35) * luoc).astype(np.float32)
        H.xoay(T, nguc, 985, 1085, 22 * s_(t + .1) - 14 * h); H.xoay(T, bung, 620, 995, 17 * s_(t + .42) + 10 * h)
        H.xoay(T, sung, 1500, 470, 2.6 * s_(t - .12) + 3 * h)
        H.xoay(T, ham, 1440, 750, 7 + 7 * s_(2 * t - .25) + 8 * h)
        T.dx = T.dx + (H.k * 14 * s_(2 * t - .4) * rau).astype(np.float32); T.dy = T.dy + (H.k * 9 * s_(2 * t - .15) * rau).astype(np.float32)
        H.xoay(T, dau, 1250, 760, 4.2 * s_(t + .22) - 9 * h, tx=10 * s_(t + .45) - 30 * h, ty=16 * s_(t + .1))
        T.dy = T.dy + H.k * 9 * s_(t + .35)
        return T.ve()
    return H, f, (90, 200, 255)

# ---------------------------------------------------------------- ran ba dau
def badau():
    H = R(tach('ran-ba-dau'), .52)
    def dau(da, x, y): return H.m(da, 28) * H.xa(x, y, 20, 250)
    d1 = dau([(700, 60), (1180, 140), (1370, 260), (1350, 450), (1180, 420), (940, 420), (1060, 660), (820, 690), (690, 420)], 930, 690)
    d2 = dau([(1180, 300), (1480, 340), (1820, 420), (1790, 640), (1500, 650), (1330, 600), (1260, 720), (1250, 830), (1060, 830), (1090, 560)], 1150, 830)
    d3 = dau([(1340, 630), (1600, 690), (1900, 820), (1880, 1040), (1620, 1050), (1470, 930), (1380, 900), (1330, 860)], 1310, 880)
    h1 = H.m([(975, 328), (1100, 358), (1370, 335), (1340, 450), (1140, 480), (970, 400)], 9) * H.xa(975, 330, 10, 130)
    h2 = H.m([(1395, 540), (1560, 585), (1800, 555), (1800, 660), (1500, 670), (1395, 605)], 9) * H.xa(1400, 540, 10, 130)
    h3 = H.m([(1490, 872), (1640, 928), (1875, 935), (1830, 1075), (1620, 1060), (1490, 960)], 9) * H.xa(1495, 875, 10, 130)
    duoi = H.m([(110, 480), (390, 480), (420, 760), (600, 940), (500, 1020), (330, 900), (280, 800), (110, 790)], 25) * H.xa(520, 940, 40, 330)
    quat = H.m([(110, 480), (390, 480), (390, 790), (120, 800)], 20) * H.xa(330, 730, 10, 180)
    v1 = H.m([(560, 1070), (880, 1035), (1180, 1050), (1200, 1230), (930, 1520), (540, 1520)], 16) * H.xa(1060, 1050, 20, 340)
    v2 = H.m([(330, 1150), (560, 1070), (750, 1040), (740, 1140), (540, 1370), (330, 1360)], 22) * H.xa(660, 1050, 50, 380)
    A = H.theo([100, 350, 700, 1000, 1250, 1900], [30, 18, 5, 0, 0, 0])
    def f(t, h=0):
        T = Truong(H.im)
        T.dy = T.dy + (H.k * A * np.sin(TAU * (t - H.X / 1100))).astype(np.float32)
        H.xoay(T, duoi, 520, 940, 10 * s_(t - .2) + 6 * h); H.xoay(T, quat, 330, 730, 14 * s_(t - .42))
        H.xoay(T, v1, 1060, 1050, 11 * s_(t + .1) - 8 * h); H.xoay(T, v2, 680, 1020, 7 * s_(t + .38) + 4 * h)
        H.xoay(T, h1, 975, 330, 2 + 3.5 * s_(2 * t) + 2 * h); H.xoay(T, h2, 1400, 540, 2 + 3.5 * s_(2 * t - .33) + 2 * h); H.xoay(T, h3, 1495, 875, 2 + 3.5 * s_(2 * t - .66) + 2 * h)
        H.xoay(T, d1, 930, 700, 5.5 * s_(t) - 10 * h, tx=16 * s_(t + .25) - 20 * h, ty=14 * s_(2 * t))
        H.xoay(T, d2, 1150, 830, 5 * s_(t - .33) + 7 * h, tx=18 * s_(t - .08) - 28 * h, ty=12 * s_(2 * t - .33))
        H.xoay(T, d3, 1310, 880, 6 * s_(t - .66) - 6 * h, tx=16 * s_(t - .41) - 22 * h, ty=16 * s_(2 * t - .66))
        T.dy = T.dy + H.k * 11 * s_(t + .3)
        return T.ve()
    return H, f, (80, 220, 255)

# ---------------------------------------------------------------- ca voi lung gu
def lunggu():
    H = R(tach('ca-voi-lung-gu'), .52)
    duoi = H.m([(70, 370), (560, 370), (640, 640), (560, 740), (300, 760), (70, 700)], 35) * H.xa(580, 690, 20, 330)
    nguc = H.m([(670, 1040), (900, 975), (1060, 955), (1200, 1000), (1160, 1060), (940, 1180), (670, 1130)], 14) * H.xa(1140, 985, 20, 240)
    lung = H.m([(690, 410), (970, 420), (960, 490), (800, 540), (700, 500)], 12) * H.xa(880, 510, 20, 130)
    ham = H.m([(1290, 960), (1450, 905), (1900, 840), (1890, 930), (1700, 1030), (1420, 1075), (1280, 1040)], 16) * H.xa(1300, 960, 20, 330)
    A = H.theo([90, 500, 900, 1250, 1600, 1900], [48, 24, 6, 0, 5, 9])
    dai = H.m([(470, 620), (800, 590), (1150, 590), (1350, 760), (1340, 830), (900, 790), (480, 720)], 12)
    def f(t, h=0):
        song_ = (np.exp(-((((H.X / 420 + t * 1.0) % 1) - .5) / .16) ** 2)).astype(np.float32) * dai
        v = H.sang(H.im, lambda r, g, b: (r - 200) / 45 * (g - 160) / 60, song_ * .9)
        T = Truong(v)
        T.dy = T.dy + (H.k * A * (1 + .5 * h) * np.sin(TAU * (t - H.X / 1700))).astype(np.float32)
        H.xoay(T, duoi, 580, 690, 13 * s_(t - .3) + 8 * h, ky=1 - .14 * abs(c_(t - .3)))
        H.xoay(T, nguc, 1140, 985, 19 * s_(t + .12) - 16 * h); H.xoay(T, lung, 880, 510, 7 * s_(t - .1))
        H.xoay(T, ham, 1300, 960, 2.6 + 3 * s_(t - .6) + 6 * h)
        T.dy = T.dy + H.k * 12 * s_(t + .3)
        v = T.ve()
        if h: return v
        M = cv2.getRotationMatrix2D((H.w * .55, H.h * .5), 1.8 * s_(t + .05), 1)
        return cv2.warpAffine(v, M, (H.w, H.h))
    return H, f, (255, 210, 90)

# ---------------------------------------------------------------- than long lam
def crongthan():
    H = R(tach('than-long-lam'), .52)
    c1 = H.m([(545, 720), (700, 730), (685, 990), (490, 990), (505, 830)], 12) * H.xa(630, 730, 15, 130)
    c2 = H.m([(735, 740), (900, 780), (920, 920), (765, 920), (715, 800)], 12) * H.xa(765, 750, 15, 120)
    c3 = H.m([(1195, 830), (1340, 840), (1465, 1110), (1245, 1118), (1190, 900)], 12) * H.xa(1270, 830, 20, 170)
    c4 = H.m([(1420, 845), (1560, 855), (1730, 1010), (1620, 1065), (1470, 975)], 12) * H.xa(1460, 860, 15, 130)
    cuon = H.m([(90, 560), (350, 560), (330, 750), (560, 1070), (90, 1070)], 30) * H.xa(280, 560, 30, 330)
    chum = H.m([(180, 800), (540, 850), (540, 1070), (260, 960)], 18) * H.xa(240, 870, 20, 220)
    dau = H.m([(1230, 30), (1900, 60), (1900, 620), (1700, 650), (1450, 530), (1340, 440), (1250, 330)], 40)
    ham = H.m([(1590, 425), (1700, 465), (1800, 515), (1780, 570), (1670, 545), (1585, 480)], 8) * H.xa(1590, 440, 10, 150)
    rau = H.m([(1165, 380), (1420, 400), (1640, 430), (1620, 545), (1440, 545), (1240, 450)], 14) * muot((1650 - H.X) / 220).astype(np.float32)
    rau2 = H.m([(1750, 205), (1895, 250), (1895, 430), (1830, 430)], 14) * muot((430 - H.Y) / 150).astype(np.float32)
    bom = H.m([(1230, 260), (1450, 200), (1450, 330), (1330, 420), (1230, 330)], 25)
    A = H.theo([100, 350, 700, 1000, 1300, 1550, 1900], [20, 34, 26, 18, 7, 0, 0])
    def f(t, h=0):
        T = Truong(H.im)
        T.dy = T.dy + (H.k * A * (1 + .6 * h) * np.sin(TAU * (t - H.X / 850))).astype(np.float32)
        H.xoay(T, cuon, 300, 560, 8 * s_(t - .15) + 5 * h)
        H.xoay(T, chum, 240, 870, 14 * s_(t - .45))
        H.xoay(T, c1, 630, 730, 18 * s_(2 * t) + 12 * h); H.xoay(T, c2, 765, 750, 18 * s_(2 * t + .5) - 10 * h)
        H.xoay(T, c3, 1270, 830, 14 * s_(2 * t + .25) + 10 * h); H.xoay(T, c4, 1460, 860, 14 * s_(2 * t + .75) - 12 * h)
        H.xoay(T, ham, 1590, 440, 6 + 8 * s_(2 * t - .25) + 9 * h)
        for m_, ph in ((rau, 0), (rau2, .3)):
            T.dy = T.dy + (H.k * 20 * m_ * np.sin(TAU * (2 * t + ph - H.X / 330))).astype(np.float32)
        T.dx = T.dx + (H.k * 9 * bom * np.sin(TAU * (2 * t + H.Y / 180))).astype(np.float32)
        H.xoay(T, dau, 1420, 520, 4 * s_(t + .2) - 10 * h, tx=8 * s_(t + .4) - 26 * h, ty=16 * s_(t + .05))
        T.dy = T.dy + H.k * 8 * s_(t + .5)
        return T.ve()
    return H, f, (90, 220, 230)

# ---------------------------------------------------------------- bach tuoc: tung xuc tu la mot dai theo xuong
def bachtuoc():
    H = R(tach('bach-tuoc'), .52)
    CHI = [  # xuong tu goc ra ngon, ban kinh deu theo xuong, bien do (rad), pha, chieu cuon khi choang, ve truoc than
        ('a', [(830, 750), (700, 720), (590, 660), (540, 570), (560, 450), (530, 375), (455, 352), (405, 398)], (60, 55, 50, 42, 30, 20), .55, 0, 1, 0),
        ('b', [(800, 820), (650, 815), (480, 790), (340, 715), (215, 715), (150, 800), (170, 900), (262, 908), (262, 880)], (65, 60, 55, 48, 38, 26, 18), .55, .22, 1, 1),
        ('c', [(850, 830), (760, 905), (620, 955), (450, 970), (335, 1030), (310, 1130), (390, 1205), (495, 1190), (520, 1120), (450, 1090), (428, 1118)], (85, 80, 70, 62, 50, 36, 22), .5, .45, 1, 1),
        ('d', [(900, 880), (770, 1045), (700, 1130), (735, 1230), (830, 1285), (880, 1330), (880, 1360)], (75, 68, 55, 40, 20), .5, .7, -1, 0),
        ('e', [(945, 800), (955, 920), (975, 1070), (1080, 1200), (1210, 1230), (1340, 1150), (1450, 1135), (1510, 1200), (1495, 1280), (1405, 1285), (1400, 1245)], (95, 85, 72, 60, 48, 34, 20), .36, .1, -1, 1),
        ('g', [(1060, 820), (1130, 935), (1260, 1030), (1420, 1040), (1565, 975), (1670, 990), (1728, 1070), (1690, 1150), (1600, 1180), (1575, 1125)], (80, 74, 66, 55, 44, 30, 20), .45, .58, -1, 1),
        ('i', [(1150, 780), (1230, 885), (1370, 910), (1500, 865), (1600, 750), (1700, 690), (1810, 710), (1860, 800), (1835, 870), (1785, 862)], (75, 70, 62, 52, 42, 30, 20), .5, .33, -1, 0),
        ('j', [(1200, 850), (1300, 780), (1370, 762), (1430, 800), (1420, 850)], (45, 38, 28, 18), .5, .82, -1, 0),
    ]
    chi = {k: (Dai(H.im, H.P(ds), [(v * 1.16 + 10) * H.k for v in r], .14, n=64), A_, ph, z, truoc) for k, ds, r, A_, ph, z, truoc in CHI}
    xoa = np.zeros((H.h, H.w), np.float32)
    for c, *_ in chi.values(): xoa = np.maximum(xoa, c.xoa)
    xoa *= 1 - H.m([(760, 640), (1180, 600), (1230, 780), (1120, 900), (950, 930), (800, 870), (740, 760)], 14)      # goc xuc tu duoi than giu lai
    than = H.im * (1 - xoa)[..., None]
    n_, nh_, st_, _ = cv2.connectedComponentsWithStats((than[..., 3] > 40).astype(np.uint8))           # vun con lai cua mep xuc tu: bo
    giu = cv2.dilate(np.isin(nh_, [i for i in range(1, n_) if st_[i, 4] > 4000]).astype(np.uint8), np.ones((5, 5), np.uint8)); than = (than * giu[..., None]).astype(np.float32)
    ao = H.m([(900, 120), (1640, 180), (1640, 620), (1250, 700), (1000, 560), (870, 400)], 40)
    def f(t, h=0):
        T = Truong(H.sang(than, lambda r, g, b: (b - 215) / 35 * (r - 150) / 50, (.35 + .45 * np.sin(TAU * (2 * t - H.X / 900))).astype(np.float32)))
        H.xoay(T, ao, 1080, 680, 3.2 * s_(t + .1) - 10 * h, kx=1 + .035 * s_(2 * t), ky=1 - .045 * s_(2 * t))
        L = {k: (c.ve(c.song(A_ * (1 + .45 * h), t + ph, .8, 1.15, cong=z * (.16 * s_(t + ph + .25) + .7 * h))), truoc) for k, (c, A_, ph, z, truoc) in chi.items()}
        ra = np.zeros_like(H.im)
        for l, truoc in L.values():
            if not truoc: ra = chong(ra, l)
        ra = chong(ra, T.ve())
        for l, truoc in L.values():
            if truoc: ra = chong(ra, l)
        M = np.float32([[1, 0, 0], [0, 1, H.k * 16 * s_(t + .35)]]); return cv2.warpAffine(ra, M, (H.w, H.h))
    return H, f, (190, 120, 255)

# ---------------------------------------------------------------- xe tang
def xetang():
    khoi_cu = lambda a, hong: (hong > 45) & (np.mgrid[0:a.shape[0], 0:a.shape[1]][1] < 400) & (np.mgrid[0:a.shape[0], 0:a.shape[1]][0] < 262)  # khoi ve san nhuom hong: bo, ve khoi dong
    im = tach('xe-tang', khoi_cu)
    yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]]
    # dau sao nam tren mep xich: va lai
    sao = ((np.abs(xx - 1128) / 34.) ** .7 + (np.abs(yy - 722) / 34.) ** .7 < 1.08)
    mau = np.clip(im[..., :3] * 255 / np.maximum(im[..., 3:], 1), 0, 255).astype(np.uint8)
    va = cv2.inpaint(mau, sao.astype(np.uint8), 7, cv2.INPAINT_TELEA).astype(np.float32)
    trong = cv2.inpaint(im[..., 3].astype(np.uint8), sao.astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32)
    trong = np.where(sao & ((xx - 1108) * .75 + (yy - 722) > 22), 0, trong)
    im[sao] = np.dstack([va * trong[..., None] / 255, trong])[sao]
    H = R(im, .84, le=120, net=.25); p, k = H.p, H.k
    dia = [(H.m([(466, 130), (476, 82), (520, 58), (562, 72), (618, 106), (606, 134), (596, 178), (558, 218), (520, 226), (488, 208), (466, 172)], 1.5), (528, 228), 0),
           (H.m([(664, 130), (676, 82), (716, 58), (764, 68), (820, 110), (808, 138), (800, 182), (762, 218), (720, 226), (688, 208), (668, 172)], 1.5), (726, 228), .37)]
    nong = H.m([(800, 296), (930, 296), (1115, 275), (1150, 285), (1155, 345), (1110, 352), (940, 372), (815, 380)], 2.5) * muot((H.X - 805) / 50).astype(np.float32)
    phu = H.m([(455, 468), (640, 475), (640, 515), (455, 512)], 2.5) * muot((H.X - 462) / 45).astype(np.float32)
    sung = [(.86, -.155)]
    xoa = np.maximum(dia[0][0], dia[1][0]); nen = H.im * (1 - xoa)[..., None]
    banh = [(165, 668, 50, 60), (768, 670, 55, 62), (316, 618, 29, 30), (577, 621, 30, 31)]
    truc = [(262, 722), (360, 733), (455, 738), (548, 738), (622, 738), (697, 730)]
    xich = [Bang(H.h, H.w, H.P(c), r * k, b * k, 120) for c, r, b in [
        ([(120, 612), (95, 660), (104, 710), (140, 748), (200, 763)], 14, 30),
        ([(180, 766), (300, 786), (470, 797), (620, 798), (750, 788), (830, 768)], 12, 29),
        ([(855, 780), (940, 760), (1040, 722), (1100, 700), (1130, 655), (1125, 610)], 22, 34),
        ([(205, 590), (330, 590), (480, 592), (620, 596), (720, 604)], 8, 30)]]
    def f(t, h=0):
        im = nen.copy()
        for b in xich: im = b.ve(im, -4 * t)
        for x, y, rx, ry in banh: im = xoay_elip(im, *p(x, y), rx * k, ry * k, 360 * t)
        for x, y in truc: im = xoay_elip(im, *p(x, y), 19 * k, 22 * k, 720 * t)
        u = (t + .1) % 1; gi = 0 if u < .14 else (u - .14) / .05 if u < .19 else max(0, 1 - (u - .19) / .25)      # giat nong mot lan moi vong
        lac = 2.6 * s_(6 * t); T = Truong(im)
        T.dx = T.dx + (k * 34 * gi * .97 * nong).astype(np.float32); T.dy = T.dy - (k * 34 * gi * .16 * nong).astype(np.float32)
        gp = max(0, 1 - abs(((t * 3) % 1) - .15) / .15); T.dx = T.dx + (k * 11 * gp * phu).astype(np.float32)
        tren = (muot((600 - H.Y) / 40)).astype(np.float32)                                               # than tren nhun tren he treo
        T.dy = T.dy + k * lac * tren
        H.xoay(T, H.m([(330, 245), (800, 245), (880, 300), (885, 440), (430, 440), (330, 360)], 6), 600, 440, .9 * s_(t) + 4 * h, tx=7 * gi + 5 * h)
        H.xoay(T, H.m([(415, 55), (437, 55), (440, 245), (418, 245)], 3) * H.xa(428, 245, 10, 150), 428, 245, 4 * s_(3 * t) + 8 * h)
        than = T.ve()
        for m, (x, y), ph in dia:
            l = H.im * m[..., None]; c = p(x, y); kx = .72 + .28 * c_(t + ph)
            M = cv2.getRotationMatrix2D((float(c[0]), float(c[1])), 8 * s_(t + ph) + 16 * h, 1)
            S = np.float32([[kx, 0, c[0] * (1 - kx) + 7 * gi * k], [0, 1, lac * k]])
            than = chong(than, cv2.warpAffine(cv2.warpAffine(l, S, (H.w, H.h)), M, (H.w, H.h)))
        ra = chong(khoi(H.h, H.w, 2 * t, p(262, 226), 7, (-150 * k, -120 * k), (12 * k, 46 * k), hat=3, a=.5), khoi(H.h, H.w, 2 * t + .4, p(370, 218), 6, (-110 * k, -120 * k), (9 * k, 34 * k), hat=5, a=.42))
        ra = chong(ra, than)
        for x, y in ((826, 515), (1062, 512)): ra = np.maximum(ra, dom(H.h, H.w, *p(x, y), 22 * k, (140, 235, 255), .45 + .3 * s_(3 * t)))
        if gi > .45:
            mo = p(1132 - 28 * gi, 312 + 5 * gi)
            ra = np.maximum(ra, dom(H.h, H.w, mo[0] + 26 * k, mo[1] - 4 * k, 34 * k * gi, (255, 170, 70), gi)); ra = np.maximum(ra, dom(H.h, H.w, mo[0] + 14 * k, mo[1] - 2 * k, 14 * k, (255, 245, 210), gi))
        return ra
    return H, f, (255, 165, 70)

# ---------------------------------------------------------------- phuong hoang: hai canh la hai lop rieng dap quanh khop vai
def _chim(ten, k, XA, GAN, vaiX, vaiG, dau, codau, duoi, goc_duoi, chan, khop_chan, bien, than_ds=None):
    H = R(tach(ten, khu=True), k, le=170)
    mg, mx = H.m(GAN, 3), H.m(XA, 3) * (1 - H.m(GAN, 3))
    gan_ = lambda x, y, r: (1 - muot((np.hypot(H.X - x, H.Y - y) - r * .6) / (r * .4))).astype(np.float32)   # goc canh van o lai tren than: canh ha khong ho
    lg, lx = H.im * mg[..., None], H.im * mx[..., None]
    than = H.im * (1 - np.maximum(mg * (1 - gan_(*vaiG, bien[0])), mx * (1 - gan_(*vaiX, bien[1]))))[..., None]
    md = H.m(dau, 14); mdu = H.m(duoi, 30) * H.xa(*goc_duoi, 30, 420); mc = H.m(chan, 12) * H.xa(*khop_chan, 10, 110)
    def canh(l, vai, ben, pha, dai):
        """ben: -1 canh ben trai dap xuong la quay nguoc chieu kim, +1 canh ben phai; ngon canh tre pha"""
        a = -(.5 - .5 * c_(pha - .12 * s_(pha)))                                                                 # 0 (canh nang) .. -1 (canh ha)
        lag = .5 - .5 * c_(pha - .16)
        T = Truong(l); xa = H.xa(*vai, 40, dai)
        H.xoay(T, xa, *vai, ben * (16 * (.5 - lag)))                                                           # ngon cham hon goc
        q = T.ve()
        c = H.p(*vai); goc = ben * (-6 + 52 * -a); co = 1 - .2 * np.sin(np.pi * -a)
        d = np.radians(-90 + ben * 48); u = np.array([np.cos(d), np.sin(d)]); n = np.array([-u[1], u[0]])
        S = np.outer(u, u) * co + np.outer(n, n) * (1 + .03 * -a)                                               # co theo chieu dai canh: goc nhin phoi canh
        g = np.radians(goc); G = np.array([[np.cos(g), -np.sin(g)], [np.sin(g), np.cos(g)]]); A_ = G @ S
        M = np.float32(np.c_[A_, np.array(c) - A_ @ np.array(c)])
        return cv2.warpAffine(q, M, (H.w, H.h), flags=cv2.INTER_LINEAR)
    def f(t, h=0):
        T = Truong(H.sang(than, lambda r, g, b: (r - 225) / 30 * (g - 120) / 60, (.25 + .35 * np.sin(TAU * (2 * t - H.X / 500))).astype(np.float32)))
        T.dy = T.dy + (H.k * 24 * (1 + .6 * h) * mdu * np.sin(TAU * (t - H.X / 520))).astype(np.float32)
        T.dx = T.dx + (H.k * 9 * mdu * np.sin(TAU * (2 * t - H.Y / 300))).astype(np.float32)
        H.xoay(T, mdu, *goc_duoi, 7 * s_(t - .2))
        H.xoay(T, mc, *khop_chan, 13 * s_(t + .2) - 16 * h)
        H.xoay(T, md, *codau, 4 * s_(t + .3) + 12 * h, ty=6 * s_(t + .15))
        x = canh(lx, vaiX, 1, t - .04, 420); x[..., :3] *= .93
        g = canh(lg, vaiG, -1, t, 460)
        ra = chong(chong(x, T.ve()), g)
        M = np.float32([[1, 0, 0], [0, 1, H.k * 22 * s_(t - .3)]]); ra = cv2.warpAffine(ra, M, (H.w, H.h))
        # tan lua bay ra sau
        L = np.zeros_like(ra); r_ = np.random.default_rng(5)
        for i in range(34):
            x0, y0, v0 = r_.uniform(.12, .62), r_.uniform(.3, .82), r_.uniform(0, 1); q = (t * 2 + v0) % 1; al = np.sin(np.pi * q) ** 1.5
            cx, cy = (x0 - .16 * q) * H.w, (y0 - .1 * q + .02 * np.sin(TAU * (q + v0))) * H.h
            cv2.circle(L, (int(cx * 8), int(cy * 8)), int((1.5 + 2.5 * r_.random()) * H.k * 8), (float(255 * al), float(170 * al), float(50 * al), float(220 * al)), -1, cv2.LINE_AA, 3)
        return chong(ra, L)
    return H, f, (255, 165, 50)

def phuonglua():
    return _chim('phuong-hoang-lua', 1.0,
        XA=[(680, 300), (748, 238), (788, 140), (858, 52), (915, 42), (990, 70), (968, 210), (918, 322), (860, 386), (800, 366), (740, 400), (690, 400)],
        GAN=[(262, 16), (392, 24), (500, 140), (585, 205), (668, 296), (718, 398), (728, 478), (652, 536), (556, 530), (462, 492), (362, 402), (292, 344), (192, 150), (215, 100)],
        vaiX=(745, 395), vaiG=(670, 470), dau=[(770, 345), (900, 360), (1000, 440), (995, 510), (880, 530), (790, 500), (750, 420)], codau=(780, 500),
        duoi=[(80, 590), (520, 500), (620, 560), (560, 720), (420, 860), (80, 860)], goc_duoi=(600, 560),
        chan=[(575, 635), (740, 625), (735, 760), (575, 760)], khop_chan=(660, 630), bien=(80, 55))

def phuongchua():
    return _chim('phuong-chua', .85,
        XA=[(860, 330), (928, 255), (1058, 128), (1195, 52), (1256, 88), (1182, 282), (1082, 442), (970, 502), (882, 450), (865, 390)],
        GAN=[(100, 0), (310, 18), (512, 124), (642, 208), (736, 300), (742, 392), (694, 482), (600, 512), (470, 502), (296, 432), (196, 312), (140, 140)],
        vaiX=(885, 385), vaiG=(690, 385), dau=[(735, 65), (900, 100), (935, 250), (910, 300), (820, 330), (740, 280), (720, 160)], codau=(830, 320),
        duoi=[(40, 450), (470, 440), (640, 540), (590, 660), (470, 760), (180, 800), (40, 720)], goc_duoi=(620, 560),
        chan=[(690, 600), (875, 590), (875, 730), (690, 730)], khop_chan=(760, 600), bien=(85, 70))

# ---------------------------------------------------------------- rua rong (nhin tu tren): bon chan cheo boi, dau, ham, duoi, rau
def quy():
    H = R(tach('rua-rong'), .82, le=180)
    t1 = H.m([(500, 15), (720, 35), (835, 185), (815, 290), (720, 305), (615, 215), (515, 110)], 10) * H.xa(755, 275, 15, 150)
    d1 = H.m([(715, 485), (840, 525), (865, 655), (735, 765), (505, 820), (505, 740), (620, 630), (625, 550)], 10) * H.xa(755, 515, 15, 160)
    t2 = H.m([(225, 225), (335, 230), (405, 295), (375, 345), (295, 345), (225, 295)], 8) * H.xa(385, 325, 10, 100)
    d2 = H.m([(195, 575), (295, 500), (385, 495), (420, 555), (345, 620), (310, 665), (200, 650)], 8) * H.xa(395, 530, 10, 110)
    duoi = H.m([(5, 275), (190, 300), (305, 388), (310, 458), (215, 485), (20, 560)], 14) * H.xa(300, 425, 10, 170)
    dau = H.m([(790, 140), (1215, 160), (1215, 470), (1120, 530), (960, 485), (860, 450), (795, 380)], 20) * H.xa(815, 400, 10, 140)
    ham = H.m([(1030, 405), (1085, 420), (1165, 445), (1150, 500), (1085, 495), (1040, 455)], 5) * H.xa(1030, 405, 5, 70)
    rau1 = H.m([(965, 160), (1210, 190), (1210, 345), (1150, 330), (1075, 215), (965, 195)], 7) * H.xa(1180, 330, 10, 190)
    rau2 = H.m([(865, 575), (885, 505), (1010, 470), (1100, 410), (1145, 375), (1160, 405), (1090, 490), (960, 545)], 7) * H.xa(1135, 385, 10, 200)
    def f(t, h=0):
        T = Truong(H.sang(H.im, lambda r, g, b: (g - 150) / 60 * (g - r) / 40, (.25 + .35 * np.sin(TAU * (2 * t - H.X / 500))).astype(np.float32)))
        a = s_(t); H.xoay(T, t1, 755, 275, -15 * a + 10 * h, ky=1 - .06 * c_(t)); H.xoay(T, d1, 755, 515, 15 * a - 10 * h, ky=1 - .06 * c_(t))
        H.xoay(T, t2, 385, 325, 17 * s_(t + .45) - 9 * h); H.xoay(T, d2, 395, 530, -17 * s_(t + .45) + 9 * h)
        T.dy = T.dy + (H.k * 14 * duoi * np.sin(TAU * (2 * t - H.X / 300))).astype(np.float32)
        H.xoay(T, duoi, 300, 425, 10 * s_(t - .2) + 6 * h)
        H.xoay(T, ham, 1030, 405, 5 + 6 * s_(2 * t - .25) + 8 * h)
        for m_, ph in ((rau1, 0), (rau2, .35)):
            T.dy = T.dy + (H.k * 17 * m_ * np.sin(TAU * (2 * t + ph + H.X / 300))).astype(np.float32)
        H.xoay(T, dau, 815, 400, 5 * s_(t + .22) - 11 * h, tx=7 * s_(2 * t) - 22 * h)
        T.dy = T.dy + H.k * 9 * s_(2 * t + .3)
        return T.ve()
    return H, f, (255, 215, 90)

# ---------------------------------------------------------------- hac long (thay Rong bien): than uon song, dau, ham, rau, bom, bon chan, duoi lua
def haclong():
    H = R(tach('hac-long'), .8, le=150)
    dau = H.m([(745, 150), (800, 30), (1000, 35), (1200, 150), (1195, 300), (1135, 420), (1040, 420), (985, 330), (900, 320), (790, 300)], 22) * H.xa(905, 300, 10, 130)
    ham = H.m([(1000, 270), (1050, 262), (1100, 300), (1125, 345), (1090, 385), (1035, 370), (995, 320)], 6) * H.xa(995, 280, 10, 90)
    rau = H.m([(680, 60), (800, 130), (960, 225), (940, 265), (780, 235), (690, 200)], 10) * muot((900 - H.X) / 170).astype(np.float32)
    rau2 = H.m([(1060, 110), (1140, 120), (1195, 240), (1190, 300), (1130, 260), (1080, 180)], 8) * muot((H.Y - 120) / 110).astype(np.float32)
    bom = H.m([(740, 220), (880, 190), (920, 260), (870, 400), (760, 380)], 18)
    duoi = H.m([(20, 100), (250, 110), (370, 260), (385, 420), (300, 500), (345, 560), (330, 640), (200, 630), (60, 520), (40, 300)], 26) * H.xa(340, 590, 40, 330)
    lua = H.m([(30, 100), (240, 110), (300, 280), (180, 310), (40, 260)], 18)
    c1 = H.m([(300, 590), (400, 590), (395, 660), (385, 770), (245, 775), (255, 665)], 12) * H.xa(355, 590, 15, 130)
    c2 = H.m([(450, 610), (505, 620), (590, 670), (590, 720), (480, 700), (440, 650)], 8) * H.xa(465, 610, 10, 100)
    c3 = H.m([(830, 620), (910, 630), (975, 700), (965, 800), (870, 800), (860, 700)], 12) * H.xa(865, 620, 15, 130)
    c4 = H.m([(1015, 520), (1070, 500), (1180, 510), (1185, 625), (1100, 630), (1040, 590)], 10) * H.xa(1020, 555, 10, 120)
    A = H.theo([30, 200, 420, 620, 820, 960, 1200], [6, 13, 13, 11, 4, 0, 0])
    lava = lambda r, g, b: (r - g - 70) / 60 * (r > 170) * (g > 40)
    def f(t, h=0):
        T = Truong(H.sang(H.im, lava, (.35 + .45 * np.sin(TAU * (2 * t - H.X / 520))).astype(np.float32)))
        T.dy = T.dy + (H.k * A * (1 + .6 * h) * np.sin(TAU * (t - H.X / 620))).astype(np.float32)
        H.xoay(T, duoi, 340, 590, 7 * s_(t - .2) + 5 * h)
        T.dx = T.dx + (H.k * 7 * lua * np.sin(TAU * (3 * t + H.Y / 55))).astype(np.float32)
        T.dy = T.dy + (H.k * 5 * lua * np.sin(TAU * (4 * t + H.X / 45))).astype(np.float32)
        H.xoay(T, c1, 355, 590, 15 * s_(2 * t) + 10 * h); H.xoay(T, c2, 465, 610, 15 * s_(2 * t + .5) - 8 * h)
        H.xoay(T, c3, 865, 620, 13 * s_(2 * t + .25) + 10 * h); H.xoay(T, c4, 1020, 555, 13 * s_(2 * t + .75) - 12 * h)
        H.xoay(T, ham, 995, 280, 5 + 7 * s_(2 * t - .25) + 8 * h)
        for m_, ph in ((rau, 0), (rau2, .35)):
            T.dy = T.dy + (H.k * 13 * m_ * np.sin(TAU * (2 * t + ph + H.X / 260))).astype(np.float32)
        T.dx = T.dx + (H.k * 6 * bom * np.sin(TAU * (2 * t + H.Y / 120))).astype(np.float32)
        H.xoay(T, dau, 905, 300, 4 * s_(t + .2) - 10 * h, tx=5 * s_(t + .4) - 18 * h, ty=8 * s_(t + .05))
        T.dy = T.dy + H.k * 6 * s_(t + .5)
        return T.ve()
    return H, f, (255, 120, 40)

RIG = dict(haclong=haclong, quy=quy, thuyquai=thuyquai, badau=badau, lunggu=lunggu, crongthan=crongthan, bachtuoc=bachtuoc, xetang=xetang, phuonglua=phuonglua, phuongchua=phuongchua)
