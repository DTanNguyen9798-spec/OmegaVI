# Bon bo hinh dai dien ban cho bon nhom tro con lai, tu hinh chu du an gui: bai (bon co chia bai), quay hinh (linh vat phat tai),
# ban choi (chua te bien), giai tri (khi tai). Moi hinh 22 khung yen (vong kin) + 14 khung dien, cung dang voi ban_linh.py. CHI DEV.
# Chay: python3 ban_nhom.py [ten ...]
import sys
import numpy as np, cv2
from PIL import Image
from ban_lib import *
import ban_lib

W = H = 640
def vuong(p, khung=None):
    """dat hinh vao goc tren trai o vuong roi thu ve 640: toa do luoi xem 512 nhan 1.25"""
    a = doc(p, khung=khung); h, w = a.shape[:2]; m = max(h, w)
    b = np.zeros((m, m, 4), np.float32); b[:h, :w] = a
    return np.clip(cv2.resize(b, (W, H), interpolation=cv2.INTER_AREA if m > W else cv2.INTER_CUBIC), 0, 1)
def P(*d, k=1.25): return [(x * k, y * k) for x, y in d]
def tron(a, x, y, r, mo=8): yy, xx = luoi(a); return np.clip((r - np.hypot(xx - x, yy - y)) / mo + .5, 0, 1)

def xong(ten, a, yen, dien, q=58, co=.9, khung=None):
    """can giua theo vien hinh goc (hoac khung [x0,y0,x1,y1] tren anh 640), roi xuat 36 khung"""
    if khung: x0, y0, x1, y1 = khung
    else:
        ys, xs = np.nonzero(a[..., 3] > .15); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    o = ban_lib.O; k = o * co / max(x1 - x0, y1 - y0); M = np.float32([[k, 0, o / 2 - k * (x0 + x1) / 2], [0, k, o / 2 - k * (y0 + y1) / 2]])
    def dat_(f):
        b = cv2.GaussianBlur(f, (0, 0), max(.01, .34 / k)) if k < .8 else f
        return cv2.warpAffine(b, M, (o, o), flags=cv2.INTER_LINEAR)
    ra = [dat_(yen(i / YEN)) for i in range(YEN)] + [dat_(dien(i / (DIEN - 1))) for i in range(DIEN)]
    xuat(ten, ra, q)

def lap_lanh(a, t, diem, hat=0, r=13):
    """dom loe hinh chu thap, moi diem mot pha, khep vong"""
    m = np.zeros(a.shape[:2], np.float32); R = np.random.default_rng(hat)
    for x, y in diem:
        s = max(0, np.sin(TAU * (t + R.random()))) ** 4
        if s > .02:
            for dx, dy in ((r * 1.8, 0), (0, r * 1.8)): cv2.line(m, (int((x - dx * s) * 8), int((y - dy * s) * 8)), (int((x + dx * s) * 8), int((y + dy * s) * 8)), float(s), 2, cv2.LINE_AA, 3)
            m += dom(a, x, y, r * .4) * s
    return m + cv2.GaussianBlur(m, (0, 0), 3)
def quet(a, t, mauu, rong=.07, do=.55, goc=.6):
    """vet sang quet cheo qua than mot lan moi vong"""
    y, x = luoi(a); v = np.exp(-((((x + y * goc) / (W * 1.6) - t) % 1 - .5) / rong) ** 2) * a[..., 3]
    return mau(v * do * np.clip(a[..., :3].max(2) * 1.6 - .3, 0, 1), mauu)
def vong_no(a, x, y, r, t, mauu, hat=3): return mau(no(a, x, y, r, t, hat=hat), mauu)

# ---------------- Bai la: bon co chia bai ----------------
def la_bai(a, x, y, cao, goc, lat, chat):
    """mot la bai ve tay: lat = cos goc lat quanh truc dung"""
    S = 4; w, h = int(cao * .68 * S), int(cao * S); c = np.zeros((h, w, 4), np.uint8); vien = (232, 194, 106, 255)
    def bo(x0, y0, x1, y1, r, m):
        cv2.rectangle(c, (x0 + r, y0), (x1 - r, y1), m, -1); cv2.rectangle(c, (x0, y0 + r), (x1, y1 - r), m, -1)
        for px, py in ((x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)): cv2.circle(c, (px, py), r, m, -1)
    r = w // 8; bo(0, 0, w - 1, h - 1, r, vien)
    mat = lat >= 0; bo(3 * S // 2, 3 * S // 2, w - 3 * S // 2, h - 3 * S // 2, r - S, (250, 246, 236, 255) if mat else (120, 14, 34, 255))
    if mat:
        do = chat < 2; m = (190, 18, 40, 255) if do else (26, 20, 30, 255); cx, cy, s = w // 2, h // 2, w // 4
        if chat == 0: cv2.circle(c, (cx - s // 2, cy - s // 3), s // 2 + 1, m, -1); cv2.circle(c, (cx + s // 2, cy - s // 3), s // 2 + 1, m, -1); cv2.fillPoly(c, [np.int32([(cx - s, cy - s // 6), (cx + s, cy - s // 6), (cx, cy + s)])], m)
        elif chat == 1: cv2.fillPoly(c, [np.int32([(cx, cy - s - s // 4), (cx + s, cy), (cx, cy + s + s // 4), (cx - s, cy)])], m)
        else:
            if chat == 2: cv2.circle(c, (cx - s // 2, cy + s // 6), s // 2 + 1, m, -1); cv2.circle(c, (cx + s // 2, cy + s // 6), s // 2 + 1, m, -1); cv2.fillPoly(c, [np.int32([(cx - s, cy), (cx + s, cy), (cx, cy - s)])], m)
            else:
                for px, py in ((0, -s // 2), (-s // 2, s // 5), (s // 2, s // 5)): cv2.circle(c, (cx + px, cy + py), s // 2, m, -1)
            cv2.fillPoly(c, [np.int32([(cx, cy), (cx - s // 3, cy + s), (cx + s // 3, cy + s)])], m)
        cv2.putText(c, 'A', (S * 3, h // 4), cv2.FONT_HERSHEY_DUPLEX, cao / 62, m, max(1, S), cv2.LINE_AA)
    else:
        for i in range(-h, w, 5 * S): cv2.line(c, (i, 4 * S), (i + h, h - 4 * S), (214, 160, 74, 255), S, cv2.LINE_AA)
        bo(w // 3, h * 3 // 8, w * 2 // 3, h * 5 // 8, 2 * S, vien)
    f = c.astype(np.float32) / 255; f[..., :3] *= f[..., 3:]
    co = max(.08, abs(lat)); t = np.deg2rad(goc); k = 1 / S
    M = np.float32([[np.cos(t) * k * co, -np.sin(t) * k, 0], [np.sin(t) * k * co, np.cos(t) * k, 0]])
    M[:, 2] = np.float32([x, y]) - M[:, :2] @ np.float32([w / 2, h / 2])
    return cv2.warpAffine(cv2.GaussianBlur(f, (0, 0), 1.4), M, (a.shape[1], a.shape[0]), flags=cv2.INTER_LINEAR)

def chia_bai(ten, a, dau, co_, vai, nguc, toc, tay, tam_bai, mauu, khung, cat_duoi=0):
    """dau: da giac dau; co_: tam xoay co; vai/nguc: tam nguc; toc: cac soi toc; tay: (da giac, tam); tam_bai: (x, y) cho bai bay"""
    y, x = luoi(a); vd = vung(a, dau, 14); vn = tron(a, nguc[0], nguc[1], 95, 70); vt = vung(a, tay[0], 16) if tay else None
    def ve(ph, n=1., nghieng=0., tien=0.):
        f = Truong(a); s = np.sin
        for i, d in enumerate(toc): f.soi(d, 24, 5.5 * n, ph + i * 1.7, 3.2, 1.3, mat=1 - vd * .55)
        f.xoay(vn, nguc, 0, 1 + .022 * n * (1 + s(ph)) / 2); f.doi(vn, 0, -1.6 * n * s(ph))
        f.xoay(vd, co_, 2.4 * n * s(ph + .9) + nghieng, 1 + tien); f.doi(vd, 1.5 * n * s(ph + 2), -2.2 * n * s(ph + .3))
        if tay: f.xoay(vt, tay[1], 2.6 * n * s(ph * 2 + .5), 1 + .6 * tien); f.doi(vt, 0, 3 * n * s(ph * 2))
        k = f.ap(a)
        if cat_duoi: k = k * np.clip((cat_duoi - y) / 46, 0, 1)[..., None]
        return k
    sang_nen = lambda ph: mau(np.exp(-(((x - co_[0]) / 105) ** 2 + ((y - co_[1]) / 130) ** 2)) * (.3 + .12 * np.sin(ph)), mauu)
    def nen(k, ph): s = sang_nen(ph); return phu(np.clip(s, 0, 1) * .8, k)
    DIEM = [(co_[0] + dx, co_[1] + dy) for dx, dy in ((-150, -40), (140, -90), (-120, 130), (160, 90), (90, -150), (-90, -130), (40, 170))]
    bx, by = tam_bai
    def yen(t):
        ph = TAU * t; k = nen(ve(ph), ph); k = cong(k, quet(a, t, (1, .9, .6)))
        cu = [0, 1, 2]; bay = [(bx + 118 * np.cos(ph + i * TAU / 3), by + 30 * np.sin(ph + i * TAU / 3), i) for i in cu]
        for px, py, i in sorted(bay, key=lambda v: v[1]):
            g = la_bai(a, px, py, 88, 14 * np.sin(ph + i * 2), np.cos(ph + i * TAU / 3 + .4), i)
            if py < by: k = phu(g, k)  # la o phia sau
            else: k = phu(k, g)
        return cong(k, mau(lap_lanh(a, t, DIEM, 2), (1, .88, .5)))
    def dien(t):
        e = em(t / .5); v = np.sin(np.pi * np.clip(t / .45, 0, 1)); k = ve(t * 8, 1 + v, -5 * v, .07 * e); k = nen(k, t * 8)
        k = bien_hinh(k, 1 + .07 * e, tam=(co_[0], co_[1] + 170), dy=-8 * v)
        k = cong(k, vong_no(a, bx, by - 40, 330, max(0, t - .18) / .82, mauu) * (t > .18), .8)
        for i in range(5):
            u = em(np.clip((t - .04 * i) / .55, 0, 1)); g = (i - 2) * 25
            px = bx + np.sin(np.deg2rad(g)) * 190 * u + (i - 2) * 14 * (1 - u); py = by + 40 - np.cos(np.deg2rad(g)) * 85 * u + 20 * (1 - u)
            k = phu(k, la_bai(a, px, py, 92 + 40 * u, g * u + 360 * (1 - u) * (i % 2), np.cos((1 - u) * 5 + i * .0), i % 4))
        k = cong(k, mau(hat_bay(a, t, 50, 8, (bx - 200, bx + 200), by + 80, by - 260, (1.5, 4), 40) * np.sin(np.pi * np.clip(t * 1.1, 0, 1)), (1, .85, .4)))
        return nhoe(k, .55 * np.exp(-((t - .45) / .12) ** 2))
    xong(ten, a, yen, dien, khung=khung)

def bai1():
    a = vuong('chuga/chia-aodai.webp')  # ao dai xanh, bung chen xi ngau
    chia_bai('bai-1', a, P((45, 20), (100, -5), (160, 15), (178, 110), (140, 140), (100, 150), (70, 130), (40, 100)), P((112, 138))[0], None, P((115, 220))[0],
             [P((65, 30), (45, 100), (50, 170), (40, 240)), P((150, 30), (170, 90), (180, 140))], (P((50, 285), (180, 285), (180, 350), (50, 350)), P((115, 320))[0]), P((118, 372))[0], (.3, 1, .7), (-10, -2, 306, 452), 450)
def bai2():
    a = vuong('chuga/linh/co-gai-vay-do.webp')
    # than vay bi cat ngang o hong: keo dai xuong sau hai tay, mo dan
    dai = cv2.resize(a[472:496], (W, 120), interpolation=cv2.INTER_LINEAR) * np.linspace(1, 0, 120, dtype=np.float32)[:, None, None] ** .7
    nen_ = np.zeros_like(a); nen_[490:610] = dai; a = phu(nen_, a)
    chia_bai('bai-2', a, P((140, 75), (200, 65), (260, 90), (265, 180), (225, 220), (180, 218), (145, 175)), P((200, 225))[0], None, P((200, 320))[0],
             [P((170, 100), (130, 210), (135, 280), (115, 350)), P((140, 150), (110, 240), (100, 300))], (P((130, 420), (270, 420), (265, 500), (130, 500)), P((200, 430))[0]), P((200, 455))[0], (1, .35, .45), (75, 80, 425, 615))
def bai3():
    a = vuong('chuga/linh/co-gai-ghe-do.webp')
    chia_bai('bai-3', a, P((215, 45), (300, 40), (345, 100), (330, 220), (290, 235), (250, 235), (215, 180)), P((270, 232))[0], None, P((270, 320))[0],
             [P((232, 95), (215, 150), (222, 215)), P((318, 100), (336, 160), (326, 225))], (P((180, 385), (370, 385), (370, 460), (180, 460)), P((275, 400))[0]), P((273, 455))[0], (1, .75, .3), (45, 55, 630, 640), 636)
def bai4():
    a = vuong('chuga/linh/co-gai-ao-do.webp')  # nua tren
    chia_bai('bai-4', a, P((238, 22), (300, 22), (305, 90), (285, 100), (250, 95)), P((268, 96))[0], None, P((272, 145))[0],
             [P((242, 40), (232, 70), (240, 95)), P((300, 40), (308, 70), (296, 95))], (P((170, 35), (238, 35), (238, 110), (170, 110)), P((215, 105))[0]), P((272, 262))[0], (1, .6, .25), (180, 15, 500, 400), 396)

# ---------------- Ca va thu: than uon theo soi, dau giu, lao toi khi dien ----------------
def thu(ten, a, soi, dau, mauu, mat, q=48, them_yen=None, them_dien=None, khung=None, lao=(0, 0), song=4., nuoc=True, dau_tam=None):
    """soi: [(diem tu goc ra ngon, rong, bien, pha)]; dau: da giac (dau quay nhe quanh dau_tam); mat: [(x,y,r)] phat sang"""
    y, x = luoi(a); vd = vung(a, dau, 16); dt = dau_tam or (float(np.mean([p[0] for p in dau])), float(np.mean([p[1] for p in dau])))
    def ve(ph, n=1., ha=0.):
        f = Truong(a); s = np.sin
        for d, r, b, pp in soi: f.soi(d, r, b * n, ph + pp, song, 1.15, mat=1 - vd * .9)
        f.xoay(vd, dt, 2.2 * n * s(ph + .6) + ha, 1 + .012 * s(ph * 2)); f.doi(1 - vd * 0, 0, 5 * s(ph + 1.2)); return f.ap(a)
    def sang(k, t, n=1.):
        for mx, my, r in mat: k = cong(k, mau(dom(a, mx, my + 5 * np.sin(TAU * t + 1.2), r) * (.55 + .45 * np.sin(TAU * t * 2)) * min(n, 1.7) * .85, mauu))
        k = cong(k, quet(a, t, mauu, do=.5))
        if nuoc: k = cong(k, mau(hat_bay(a, t, 24, 6, (40, 600), 600, 40, (1.5, 4), 14), (.6, .9, 1)), .7)
        return k
    def yen(t):
        k = sang(ve(TAU * t), t)
        return them_yen(k, t) if them_yen else k
    def dien(t):
        thu_ = np.sin(np.pi * np.clip(t / .32, 0, 1)); b = em((t - .24) / .3); k = sang(ve(t * 10, 1 + .9 * np.sin(np.pi * t), -7 * thu_ + 5 * b), t, 1 + 1.6 * b)
        k = bien_hinh(k, 1 - .08 * thu_ + .16 * b, tam=dt, dx=lao[0] * (b - thu_ * .6), dy=lao[1] * (b - thu_ * .6))
        k = cong(k, vong_no(a, 320, 320, 230, max(0, t - .3) / .7, mauu) * (t > .3) * (1 - em((t - .8) / .2)), .5)
        if them_dien: k = them_dien(k, t)
        return nhoe(k, .25 * np.exp(-((t - .48) / .11) ** 2))
    xong(ten, a, yen, dien, q, khung=khung)

def quay1():
    a = vuong('chuga/ca/duoi-quat-to.webp')
    thu('quay-1', a, [(P((320, 240), (220, 190), (130, 180), (55, 80)), 48, 18, 0), (P((320, 255), (200, 250), (110, 270), (30, 250)), 44, 18, 1), (P((330, 275), (220, 330), (130, 370), (40, 420)), 46, 20, 2), (P((340, 300), (290, 360), (220, 400), (140, 435)), 40, 16, 2.6),
        (P((370, 220), (320, 140), (250, 90), (180, 70)), 44, 14, .6), (P((430, 300), (420, 370), (370, 420), (320, 445)), 32, 14, 3)], P((380, 230), (500, 250), (500, 320), (385, 310)), (.6, .95, 1), [(*P((462, 272))[0], 13)], lao=(20, 4), dau_tam=P((420, 268))[0])
def quay2():
    a = vuong('chuga/ca/tre-pha-le-to.webp')
    thu('quay-2', a, [(P((260, 210), (380, 200), (440, 280), (400, 360), (320, 420)), 55, 17, 0), (P((130, 270), (100, 340), (130, 380), (220, 390), (270, 365)), 18, 14, 1.4), (P((115, 290), (80, 330), (90, 370), (170, 395)), 14, 12, 2.5), (P((400, 230), (440, 190), (505, 170)), 26, 11, 3), (P((200, 190), (240, 130), (330, 110)), 40, 8, .9)],
        P((60, 220), (200, 200), (220, 300), (70, 320)), (.6, .9, 1), [(*P((130, 262))[0], 12), (*P((250, 250))[0], 45)], lao=(-22, 6), dau_tam=P((180, 255))[0])
def quay3():
    a = vuong('chuga/ca/long-den-to.webp')
    ld = P((75, 205))[0]
    def them(k, t, n=1.): return cong(k, mau(dom(a, ld[0], ld[1] + 5 * np.sin(TAU * t + 1.2), 34 + 10 * np.sin(TAU * t * 2)) * .8 * n, (.35, 1, .65)))
    thu('quay-3', a, [(P((170, 190), (120, 110), (75, 130), (75, 215)), 30, 11, 0), (P((340, 250), (420, 260), (490, 250)), 48, 14, 1), (P((300, 190), (330, 130), (420, 150)), 34, 9, 2), (P((340, 320), (390, 360), (450, 370)), 34, 13, 2.8)],
        P((120, 260), (250, 220), (290, 330), (230, 420), (100, 390)), (.5, 1, .75), [(*P((228, 226))[0], 20), (*P((308, 218))[0], 10)], them_yen=them, them_dien=lambda k, t: them(k, t, 1 + 2 * np.sin(np.pi * t)), lao=(-18, 8), dau_tam=P((200, 310))[0])
def quay4():
    a = vuong('chuga/linh/coc-vang-lon.webp'); bo_sao(a, 0, 0, 1, 1)
    y, x = luoi(a); bung = tron(a, *P((258, 310))[0], 110, 90); dau = vung(a, P((170, 110), (345, 110), (365, 200), (330, 255), (180, 255), (150, 200)), 16); tay = vung(a, P((100, 300), (200, 310), (205, 420), (100, 420)), 14) + vung(a, P((315, 310), (420, 300), (420, 420), (320, 420)), 14)
    ngam = tron(a, *P((256, 222))[0], 50, 14)
    def xu(k, t, n, hat, tu, den_, ngang):
        """dong xu vang lat quay roi (hoac phun len)"""
        R = np.random.default_rng(hat); lop = np.zeros((H, W, 4), np.float32)
        for i in range(n):
            x0, p0, r, vg = R.uniform(*ngang), R.random(), R.uniform(10, 17), R.integers(1, 3); u = (p0 + t * vg) % 1; s = np.sin(np.pi * u) ** .5
            py = tu + (den_ - tu) * u; px = x0 + 18 * np.sin(TAU * (u + p0)); bep = max(.18, abs(np.cos(TAU * (t * 2 + p0))))
            for rr, m in ((r, (.55, .34, .05)), (r * .82, (1, .82, .28)), (r * .34, (.42, .25, .03))):
                cv2.ellipse(lop, (int(px * 8), int(py * 8)), (int(rr * bep * 8), int(rr * 8)), float(25 * np.sin(p0 * 9)), 0, 360, (m[0] * float(s), m[1] * float(s), m[2] * float(s), float(s)), -1, cv2.LINE_AA, 3)
        return phu(k, lop)
    DIEM = P((120, 160), (420, 165), (75, 240), (440, 250), (200, 130), (330, 135), (100, 440), (400, 450), (256, 215))
    def ve(ph, n=1., ha=0.):
        f = Truong(a); s = np.sin
        f.xoay(bung, P((258, 380))[0], 0, 1 + .045 * n * (1 + s(ph)) / 2); f.xoay(dau, P((258, 250))[0], 3 * n * s(ph + .5) + ha); f.doi(dau, 0, 5 * n * s(ph)); f.doi(ngam, 0, 4 * n * s(ph * 2)); f.doi(tay, 0, 2 * n * s(ph + 2)); return f.ap(a)
    def yen(t):
        ph = TAU * t; k = cong(ve(ph), quet(a, t, (1, .95, .6), do=.7)); k = xu(k, t, 11, 4, 40, 560, (30, 610))
        k = cong(k, mau(dom(a, *P((256, 222))[0], 30) * (.25 + .2 * np.sin(ph * 2)), (1, .8, .3))); return cong(k, mau(lap_lanh(a, t, DIEM, 5), (1, .92, .6)))
    def dien(t):
        thu_ = np.sin(np.pi * np.clip(t / .3, 0, 1)); nh = np.sin(np.pi * np.clip((t - .24) / .62, 0, 1)); k = ve(t * 10, 1 + nh, -4 * thu_ + 3 * nh)
        k = bien_hinh(k, 1 + .1 * nh, tam=(320, 520), dy=14 * thu_ - 60 * nh, bep=1 - .09 * thu_ + .06 * nh)
        k = cong(k, vong_no(a, 320, 320, 360, max(0, t - .25) / .75, (1, .8, .3)) * (t > .25)); k = xu(k, em((t - .2) / .8) * .9, int(46 * np.clip(t * 3, 0, 1)), 9, 470, -20, (60, 580))
        k = cong(k, mau(hat_bay(a, t, 60, 7, (40, 600), 560, 20, (1.5, 4.5), 40) * nh, (1, .82, .3))); return nhoe(k, .5 * np.exp(-((t - .5) / .12) ** 2))
    xong('quay-4', a, yen, dien, khung=(28, 70, 612, 615))

# ---------------- Ban choi: chua te bien ----------------
def ban1():
    a = vuong('chuga/ca/map-may-to.webp')
    thu('ban-1', a, [(P((360, 250), (420, 260), (480, 180), (495, 132)), 42, 15, 0), (P((420, 270), (450, 300), (478, 330)), 30, 13, .6), (P((300, 300), (340, 360), (370, 392)), 30, 10, 2), (P((210, 320), (170, 360), (145, 400)), 30, 9, 3)],
        P((35, 190), (200, 165), (230, 345), (100, 345), (35, 260)), (.4, .95, 1), [(*P((145, 238))[0], 20), (*P((330, 262))[0], 24), (*P((300, 135))[0], 22), (*P((345, 370))[0], 30), (*P((470, 200))[0], 28)], lao=(-26, 4), dau_tam=P((190, 260))[0], song=3.)
def ban2():
    a = vuong('chuga/ca-nha-tang.webp')
    thu('ban-2', a, [(P((290, 105), (370, 115), (430, 80), (465, 25)), 46, 17, 0), (P((235, 160), (260, 210), (310, 242)), 30, 12, 1.5), (P((230, 70), (270, 40), (350, 30)), 26, 9, 3), (P((150, 185), (190, 215), (230, 230)), 20, 7, 2.2)],
        P((0, 60), (150, 45), (190, 120), (160, 185), (20, 180)), (.35, 1, .95), [(*P((160, 134))[0], 12), (*P((185, 105))[0], 30), (*P((260, 100))[0], 34), (*P((375, 110))[0], 24)], lao=(-24, 6), dau_tam=P((110, 120))[0], song=3.5)
def ban3():
    a = vuong('chuga/linh/bach-tuoc-lon.webp')
    T = [(P((300, 170), (250, 120), (170, 90), (150, 40)), 22, 12, 0), (P((310, 185), (230, 170), (170, 230), (95, 205)), 24, 15, 1), (P((320, 200), (260, 260), (190, 300), (110, 260)), 22, 14, 2.2), (P((340, 210), (330, 300), (260, 350), (150, 290)), 22, 13, 3.1),
         (P((370, 200), (420, 250), (480, 200), (488, 170)), 24, 15, 4), (P((370, 215), (400, 300), (470, 310), (450, 250)), 22, 13, 5), (P((355, 215), (350, 300), (420, 350), (470, 300)), 18, 10, 2)]
    thu('ban-3', a, T, P((305, 70), (380, 45), (430, 100), (390, 190), (320, 185)), (1, .75, .3), [(*P((347, 132))[0], 13), (*P((310, 335))[0], 40)], lao=(0, 14), dau_tam=P((360, 130))[0], song=5.5, q=36)
def ban4():
    im = np.asarray(Image.open(os.path.join(A, 'boss/tau-xanh-01.webp')).convert('RGB').crop((0, 0, 576, 216))).copy()
    m = np.zeros((218, 578), np.uint8); cv2.floodFill(im.copy(), m, (0, 0), (0, 0, 0), (9, 9, 9), (9, 9, 9), 4 | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE | (1 << 8))
    al = 1 - m[1:-1, 1:-1].astype(np.float32); al = cv2.GaussianBlur(cv2.erode(al, np.ones((2, 2), np.uint8)), (0, 0), .6)
    c = im.astype(np.float32) / 255; g = np.dstack([c * al[..., None], al]).astype(np.float32)
    g = cv2.resize(g, None, fx=W / 576, fy=W / 576, interpolation=cv2.INTER_CUBIC); a = np.zeros((H, W, 4), np.float32); a[190:190 + g.shape[0]] = np.clip(g, 0, 1)
    K = W / 576 * 1.5; q = lambda *d: [(x * K, y * K + 190) for x, y in d]; y, x = luoi(a)
    DUOI = q((368, 98))[0]; QUAT = q((282, 97))[0]; SUNG = q((140, 70), (190, 62), (235, 55))
    def tau(k, t, n=1.):
        k = cong(k, phun(a, DUOI, 0, 13, (95 + 20 * np.sin(TAU * t * 3)) * n, t * 3, BANG, 7))
        yy, xx = luoi(a); gg = np.arctan2(yy - QUAT[1], xx - QUAT[0]); d = np.hypot(xx - QUAT[0], yy - QUAT[1])
        canh = np.clip(np.cos(5 * (gg - TAU * t / 5 * 3)), 0, 1) ** 3 * tron(a, *QUAT, 24) * np.clip((d - 5) / 5, 0, 1); k = cong(k, mau(canh * .9, (.5, 1, 1)))
        den_ = sum(dom(a, *p, 5) * max(0, np.sin(TAU * (t + i * .21))) for i, p in enumerate(q((247, 35), (262, 12), (222, 40), (95, 88)))); k = cong(k, mau(den_ * 1.4, (1, .45, .3)))
        return cong(k, quet(a, t, (.55, .9, 1), do=.5))
    def bien(k, t, n=1.):
        s = y - 392 - 9 * np.sin(x / 38 + TAU * t) - 5 * np.sin(x / 17 - TAU * t * 2); bot = np.exp(-(s / 5) ** 2) * (.5 + .8 * lay(0, x * 3 + t * 512, y * 4)); trong = np.clip(s / 8, 0, 1) * np.clip((462 - y) / 50, 0, 1) * np.clip((x - 10) / 60, 0, 1) * np.clip((630 - x) / 60, 0, 1)
        v = np.clip(1 - np.abs(lay(1, x * 1.6 - t * 512, y * 6) - .5) * 9, 0, 1) ** 2; al_ = trong * .82; rgb = np.dstack([.02 + v * .3, .2 + v * .5, .34 + v * .55]); k = phu(k, np.dstack([rgb * al_[..., None], al_]).astype(np.float32))
        return cong(k, mau(bot * trong.clip(0, 1) * n + bot * np.clip((s + 8) / 8, 0, 1) * (s < 2) * .6 * np.clip((x - 40) / 60, 0, 1) * np.clip((600 - x) / 60, 0, 1), (.7, .95, 1)))
    def yen(t):
        k = bien_hinh(tau(a, t), 1, 1.3 * np.sin(TAU * t), (320, 320), dy=5 * np.sin(TAU * t + .7)); return bien(k, t)
    def dien(t):
        b = em((t - .2) / .3); k = tau(a, t * 2, 1 + b)
        for i, (sx, sy) in enumerate(SUNG):
            u = (t - .2 - i * .11) / .3
            if 0 < u < 1:
                k = cong(k, mau(no(a, sx - 6, sy - 4, 70, u, 14, i) + dom(a, sx, sy, 22) * (1 - u) * 1.5, (1, .7, .25))); bx_, by_ = sx - 260 * u, sy - 110 * u + 40 * u * u
                m = np.zeros((H, W), np.float32); cv2.line(m, (int(bx_ * 8), int(by_ * 8)), (int((bx_ + 60) * 8), int((by_ + 22) * 8)), 1., 6, cv2.LINE_AA, 3); k = cong(k, mau(m + cv2.GaussianBlur(m, (0, 0), 6) * 2, (1, .75, .3)))
        k = bien_hinh(k, 1 + .06 * b, 3 * np.sin(np.pi * np.clip((t - .2) / .5, 0, 1)), (320, 320), dx=-26 * b + 14 * np.sin(np.pi * np.clip(t / .25, 0, 1)))
        k = bien(k, t * 2, 1 + b); k = cong(k, mau(hat_bay(a, t, 50, 11, (60, 580), 400, 250, (1.5, 4), 30) * b, (.75, .95, 1))); return nhoe(k, .45 * np.exp(-((t - .5) / .12) ** 2))
    xong('ban-4', a, yen, dien, co=.99, khung=(25, 170, 625, 450))

# ---------------- Giai tri: khi tai ----------------
def vet(a, p0, p1, r, mo=2.):
    m = np.zeros(a.shape[:2], np.float32); cv2.line(m, (int(p0[0] * 8), int(p0[1] * 8)), (int(p1[0] * 8), int(p1[1] * 8)), 1., max(1, int(r)), cv2.LINE_AA, 3); return m + cv2.GaussianBlur(m, (0, 0), mo * 2.5) * 1.5
def may_troi(a, t, huong, do=.45):
    """vet gio may troi nguoc huong bay"""
    m = np.zeros(a.shape[:2], np.float32); R = np.random.default_rng(21); d = np.array([np.cos(np.deg2rad(huong)), np.sin(np.deg2rad(huong))]); n = np.array([-d[1], d[0]])
    for _ in range(16):
        lech, p0, dai, vg = R.uniform(-300, 300), R.random(), R.uniform(30, 95), R.integers(1, 4); u = (p0 + t * vg) % 1; c = np.array([320, 320]) + n * lech + d * (420 - 840 * u); s = float(np.sin(np.pi * u))
        cv2.line(m, tuple(int(v * 8) for v in c), tuple(int(v * 8) for v in c + d * dai), s, 2, cv2.LINE_AA, 3)
    m = cv2.GaussianBlur(m, (0, 0), 1.6) * do; return mau(m * (1 - a[..., 3] * .8), (.75, .82, 1))
def phi1():
    a = vuong('chuga/linh/may-bay-lon.webp'); bo_sao(a, *P((452, 452))[0], 40, 8)
    HUB = P((322, 78), (348, 122), (378, 178), (378, 332), (350, 388), (322, 446)); NOI = P((272, 80), (300, 122), (325, 178), (325, 332), (300, 388), (272, 440)); SUNG = P((470, 258), (300, 225), (300, 290), (150, 232))
    def quat(k, ph):
        for i, (px, py) in enumerate(HUB):
            dia = np.exp(-(((luoi(a)[1] - px) / 3.5) ** 2)) * np.clip((32 - np.abs(luoi(a)[0] - py)) / 5, 0, 1); k = phu(k, np.dstack([dia[..., None] * np.float32((.32, .33, .36)), dia * .38]).astype(np.float32))
            for j in range(3):
                d = 31 * np.sin(ph * 3 + j * TAU / 3 + i); m = vet(a, (px, py), (px + 1.5, py + d), 6, .6) * .8; k = phu(k, np.dstack([np.clip(m, 0, 1)[..., None] * np.float32((.16, .16, .18)), np.clip(m, 0, 1) * .85]).astype(np.float32))
                k = cong(k, mau(dom(a, px + 1.5, py + d, 3.5) * .8, (1, .85, .5)))
        return k
    def khoi(k, t, n=1.):
        for i, (px, py) in enumerate(NOI): k = cong(k, phun(a, (px - 8, py + 2), 180, 7, (60 + 25 * np.sin(TAU * (t * 2 + i * .17))) * n, t * 2, LUA, i), .85)
        return k
    def than(t, ph, n=1.):
        f = Truong(a); yy, xx = f.y, f.x; f.doi(np.clip(np.abs(yy - 318) / 260, 0, 1) ** 1.5, 0, 0); k = f.ap(a); k = khoi(quat(k, ph), t, n); return bien_hinh(k, 1, 1.6 * np.sin(TAU * t), (320, 318), bep=1 - .05 * (1 + np.sin(TAU * t + 1)) / 2, dy=6 * np.sin(TAU * t))
    def yen(t): return phu(may_troi(a, t, 0), cong(than(t, TAU * t), quet(a, t, (1, .85, .7))))
    def dien(t):
        b = em((t - .42) / .58); k = than(t * 2, t * 30, 1 + 1.2 * em(t / .4))
        for i, (sx, sy) in enumerate(SUNG):
            for j in range(3):
                u = (t * 2.6 + i * .23 + j / 3) % 1
                if t < .8: k = cong(k, mau(vet(a, (sx + 220 * u, sy), (sx + 220 * u + 34, sy), 4) * (1 - u) + dom(a, sx, sy, 11) * (u < .25) * 1.4, (1, .7, .25)))
        for i, (bx, by) in enumerate(P((235, 170), (235, 345), (205, 215), (205, 300))):
            u = (t - .15 - i * .08) / .6
            if 0 < u < 1: cv2_ = vet(a, (bx - 40 * u, by + 120 * u * u), (bx - 40 * u + 16, by + 120 * u * u + 6), 12, 1); k = phu(k, np.dstack([np.clip(cv2_, 0, 1)[..., None] * np.float32((.14, .14, .15)), np.clip(cv2_, 0, 1)]).astype(np.float32)); k = cong(k, mau(no(a, bx - 40, by + 110, 85, max(0, u - .65) / .35, 16, i) * (u > .65), (1, .6, .2)))
        k = bien_hinh(k, 1 + .12 * b, tam=(320, 318), dx=70 * b * b - 22 * np.sin(np.pi * np.clip(t / .4, 0, 1))); return nhoe(phu(may_troi(a, t * 3, 0, .45 + .5 * b), k), .5 * np.exp(-((t - .55) / .12) ** 2))
    xong('phi-1', a, yen, dien, khung=(25, 30, 610, 620))
def phi2():
    a = vuong('chuga/xe/mb-tiem-kich.webp'); bo_sao(a, *P((452, 452))[0], 40, 8)
    VOI = P((88, 328), (153, 392), (198, 358), (290, 345)); DEN = P((450, 425), (52, 160), (420, 95), (330, 225), (290, 265)); SUNG = P((430, 120), (300, 140), (430, 320))
    def lua_(k, t, n=1.):
        for i, (px, py) in enumerate(VOI): k = phu(k, phun(a, (px, py), 138, 9 if i < 2 else 7, ((92 if i < 2 else 55) + 22 * np.sin(TAU * (t * 3 + i * .3))) * n, t * 3, BANG, i)) if i < 2 else cong(k, phun(a, (px, py), 138, 7, 50 * n, t * 3, LUA, i))
        for i, (px, py) in enumerate(VOI): k = cong(k, mau(dom(a, px, py, 13 * n) * (.8 + .3 * np.sin(TAU * (t * 4 + i * .2))), (1, .75, .4) if i > 1 else (.55, .85, 1)))
        for i, (px, py) in enumerate(DEN): k = cong(k, mau(dom(a, px, py, 7) * max(0, np.sin(TAU * (t * 2 + i * .23))) ** 2 * 1.5, (.4, 1, 1) if i != 1 else (1, .35, .25)))
        return k
    def than(t, n=1.): return bien_hinh(lua_(a, t, n), 1, 3.5 * np.sin(TAU * t), (320, 320), dx=6 * np.sin(TAU * t), dy=-6 * np.sin(TAU * t), bep=1 - .06 * (1 + np.cos(TAU * t)) / 2)
    def yen(t): return phu(may_troi(a, t, -42), cong(than(t), quet(a, t, (.85, .95, 1))))
    def dien(t):
        thu_ = np.sin(np.pi * np.clip(t / .3, 0, 1)); b = em((t - .3) / .6); k = than(t * 2, 1 + 1.3 * em(t / .35))
        for i, (sx, sy) in enumerate(SUNG):
            for j in range(3):
                u = (t * 2.4 + i * .19 + j / 3) % 1
                if .1 < t < .8: k = cong(k, mau(vet(a, (sx + 190 * u, sy - 160 * u), (sx + 190 * u + 28, sy - 160 * u - 24), 4) * (1 - u) + dom(a, sx, sy, 10) * (u < .3), (.5, .9, 1)))
        for i, (mx, my) in enumerate(P((160, 160), (360, 370))):
            u = em((t - .3 - i * .1) / .6)
            if u > 0: p_ = (mx + 260 * u, my - 215 * u); k = phu(k, phun(a, p_, 138, 7, 90 * u + 10, t * 4, LUA, 20 + i)); k = cong(k, mau(vet(a, p_, (p_[0] + 24, p_[1] - 20), 9), (1, .95, .85)))
        k = bien_hinh(k, 1 + .1 * b, -5 * np.sin(np.pi * b), (320, 320), dx=-26 * thu_ + 90 * b * b, dy=22 * thu_ - 76 * b * b); return nhoe(phu(may_troi(a, t * 3, -42, .45 + .5 * b), k), .5 * np.exp(-((t - .5) / .12) ** 2))
    xong('phi-2', a, yen, dien, khung=(35, 40, 615, 620))

def xe_tang(ten, a, nong, mieng, huong, den_, khoi_, mauu, khung, kx):
    """nong: da giac cac nong (giat lui), mieng: dau nong, huong: do cua nong, den_: den nang luong, khoi_: ong xa; kx: he so toa do"""
    vn = np.clip(sum(vung(a, d, 5) for d in nong), 0, 1); h = np.deg2rad(huong); u = (np.cos(h), np.sin(h)); y, x = luoi(a)
    xich = np.clip((y - (x * .5 + kx)) / 40, 0, 1)
    def ve(t, giat=0., n=1.):
        f = Truong(a); ph = TAU * t
        f.doi(vn, -u[0] * (giat + 2.5 * n * (1 + np.sin(ph)) / 2), -u[1] * (giat + 2.5 * n * (1 + np.sin(ph)) / 2))
        f.doi(1 - xich, 0, 2.2 * n * np.sin(ph * 3)); f.doi(xich, 1.6 * n * np.sin(ph * 6 + x / 7), .8 * np.sin(ph * 6 + x / 7)); return f.ap(a)
    def sang(k, t, n=1.):
        for i, (px, py, r) in enumerate(den_):
            p = (.55 + .45 * np.sin(TAU * (t * 2 - i * .13))) * n; k = cong(k, mau(dom(a, px, py, r) * p * 1.15, mauu))
        m = np.zeros((H, W), np.float32)
        for i, (px, py) in enumerate(khoi_):
            for j in range(6):
                q = (t + j / 6 + i * .11) % 1; m += dom(a, px + 40 * q + 10 * np.sin(TAU * q + j), py - 110 * q, 8 + 26 * q) * np.sin(np.pi * q) * .5
        m = np.clip(m * (.6 + .8 * lay(0, x * 3, y * 3 + t * 512)), 0, .75); k = phu(k, np.dstack([m[..., None] * np.float32((.42, .4, .44)), m * .8]).astype(np.float32))
        for i, (px, py) in enumerate(khoi_): k = cong(k, mau(dom(a, px, py, 10) * (.5 + .5 * np.sin(TAU * (t * 5 + i * .4))), (1, .5, .12)))
        return cong(k, quet(a, t, mauu, do=.55))
    def yen(t):
        k = sang(ve(t), t); tich = max(0, np.sin(TAU * t))
        for i, (mx, my) in enumerate(mieng): k = cong(k, mau(dom(a, mx, my, 9 + 9 * tich) * tich, mauu)); k = cong(k, mau(set_(a, [(mx - 20, my - 8), (mx, my), (mx + 8, my + 22)], int(t * 22) * 3 + i, 1., 10) * tich * .5, mauu))
        return cong(k, mau(hat_bay(a, t, 16, 3, (40, 600), 600, 380, (1, 2.4), 12), (1, .6, .2)))
    def dien(t):
        nap = np.clip(t / .3, 0, 1); ban = np.clip((t - .32) / .55, 0, 1); giat = 30 * np.exp(-((t - .38) / .09) ** 2); k = sang(ve(t * 2, giat, 1 + 2 * nap * (1 - ban)), t * 2, 1 + nap)
        for i, (mx, my) in enumerate(mieng):
            if t < .34: k = cong(k, mau(dom(a, mx, my, 40 - 28 * nap) * nap * 1.6, mauu)); k = cong(k, mau(set_(a, [(mx - 60 * (1 - nap) - 14, my - 40), (mx, my), (mx + 30, my + 40 * (1 - nap))], int(t * 40) + i) * nap, mauu))
            elif t < .9:
                e = (mx + u[0] * 360, my + u[1] * 360); fade = 1 - em((t - .62) / .28); m = vet(a, (mx, my), e, 20 * fade + 2, 5) * fade; k = cong(k, mau(m * 1.3, mauu)); k = cong(k, mau(no(a, mx, my, 110, ban, 18, i) + dom(a, mx, my, 30) * fade, mauu))
        k = bien_hinh(k, 1 + .03 * nap, dx=-u[0] * giat * .8, dy=-u[1] * giat * .8)
        k = cong(k, vong_no(a, 320, 340, 360, max(0, t - .34) / .66, mauu) * (t > .34), .6); k = cong(k, mau(hat_bay(a, t, 40, 13, (20, 520), 560, 250, (1.5, 4), 40) * (t > .34) * (1 - ban * .6), (1, .65, .25)))
        return nhoe(k, .6 * np.exp(-((t - .38) / .07) ** 2))
    xong(ten, a, yen, dien, co=.94, khung=khung)
def phi3():
    a = vuong('chuga/xe/trum-xe-do.webp'); bo_sao(a, *P((452, 452))[0], 40, 8)
    xe_tang('phi-3', a, [P((50, 260), (230, 185), (258, 225), (80, 312)), P((120, 290), (265, 220), (285, 245), (145, 325))], P((44, 282), (110, 304)), 153,
            [(*p, r) for p, r in zip(P((120, 262), (150, 246), (180, 232), (185, 268), (215, 255), (330, 130), (365, 140), (160, 345), (205, 355)), (13, 13, 13, 13, 13, 16, 16, 12, 12))], P((400, 140), (440, 165)), (1, .35, .22), (60, 95, 640, 600), 170)
def phi4():
    a = vuong('chuga/xe/trum-xe-den.webp'); k = 640 / 768
    Q = lambda *d: P(*d, k=k)
    xe_tang('phi-4', a, [Q((440, 300), (480, 280), (660, 390), (650, 430), (600, 415), (445, 335))], Q((652, 415)), 27,
            [(*p, r) for p, r in zip(Q((272, 188), (215, 213), (470, 325), (520, 358), (570, 385), (320, 352), (485, 242), (290, 508), (548, 490), (458, 455)), (26, 26, 12, 14, 12, 14, 11, 14, 13, 10))], Q((170, 210), (310, 130)), (.3, .65, 1), (15, 75, 625, 550), 210)

TAT = [f + str(i) for f in ('bai', 'quay', 'ban', 'phi') for i in range(1, 5)]
import os
from ban_lib import A
if __name__ == '__main__':
    for t in sys.argv[1:] or TAT: globals()[t]()
