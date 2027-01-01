# Tu Linh cho man chon ban: phuong, quy, ho, rong tu hinh chu du an gui (chuga/linh/), moi con 22 khung yen + 14 khung dien. CHI DEV. Chay: python3 ban_linh.py [ten]
import sys
import numpy as np, cv2
from ban_lib import *

def P(k, *d): return [(x * k, y * k) for x, y in d]

def phuong():
    K = 1.7; goc = den('chuga/linh/phuong-dai.jpg', (0, 20, 270, 364), .03); goc = cv2.resize(goc, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)
    L = 90; a = np.clip(cv2.copyMakeBorder(goc, 30, 30, L, L, cv2.BORDER_CONSTANT), 0, 1)  # them le hai ben cho canh xoe ngang
    # than dac: vung sang kin thanh alpha 1 de khong lo nen
    m = a[..., 3]; dac = cv2.morphologyEx((m > .22).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); a[..., 3] = np.maximum(np.clip(m * 1.8, 0, 1), cv2.GaussianBlur(cv2.erode(dac, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.2))
    q = lambda *d: [(x * K + L, (y - 20) * K + 30) for x, y in d]
    ct = vung(a, q((0, 20), (112, 20), (112, 112), (104, 122), (120, 140), (119, 172), (100, 200), (0, 215)), 1.6)
    cp = vung(a, q((270, 20), (158, 20), (158, 112), (166, 122), (150, 140), (151, 172), (170, 200), (270, 215)), 1.6)
    trai, phai = a * ct[..., None], a * cp[..., None]; than = a * (1 - np.clip(ct + cp, 0, 1))[..., None]
    # cho canh gan vao vai: than giu them mot phan canh goc de xoay khong ho
    vai = vung(a, q((88, 118), (135, 105), (182, 118), (180, 160), (135, 170), (90, 160)), 7); than = phu(a * vai[..., None], than)
    y, x = luoi(a)
    def canh(lop, tam, dau, g, tre, gap, ph):
        """quat canh: cang xa vai goc cang tre, dau canh uon nguoc; gap: canh co vao nhin nghieng"""
        u, v = x - tam[0], y - tam[1]; r = np.hypot(u, v) / (150 * K / 1.7 * 1.7); th = np.deg2rad(dau * (g + tre * np.clip(r, 0, 1.2) ** 1.5)); c, s = np.cos(th), np.sin(th)
        du = (c * u + s * v) / gap; dv = -s * u + c * v; nh = 3 * np.clip(r, 0, 1) * np.sin(ph + r * 9)
        return cv2.remap(lop, (tam[0] + du).astype(np.float32), (tam[1] + dv + nh).astype(np.float32), cv2.INTER_LINEAR)
    vt, vp = q((112, 142))[0], q((158, 142))[0]; duoi = [q((128, 215), (108, 260), (68, 270)), q((130, 215), (112, 265), (95, 305)), q((136, 215), (132, 270), (143, 335)), q((140, 215), (160, 262), (182, 305)), q((143, 215), (168, 255), (203, 268))]
    dv = vung(a, q((60, 215), (215, 215), (225, 360), (45, 360)), 9); dau = vung(a, q((100, 50), (170, 50), (172, 112), (160, 130), (110, 130), (98, 112)), 9)
    def ve(ph, goc_, tre, gap, lac=1., day=0.):
        f = Truong(a)
        for i, d in enumerate(duoi): f.soi(d, 30, 15 * lac, ph + i * .9, 3.4, 1.2)
        f.xoay(dau, q((135, 135))[0], 2.6 * np.sin(ph + .6)); f.doi(dau, 0, 2.5 * np.sin(ph * 2)); b = f.ap(than)
        k = canh(trai, vt, -1, goc_, tre, gap, ph); k = phu(k, canh(phai, vp, 1, goc_, tre, gap, ph)); k = phu(k, b)
        return bien_hinh(k, dy=day)
    def chay(k, t, do, to=1.15):
        """lua bung tren mep canh va duoi, cuon len tron vong"""
        al = k[..., 3]; r = np.clip(cv2.GaussianBlur(al, (0, 0), 13) * 1.15, 0, 1); len_ = cv2.warpAffine(r, np.float32([[1, 0, 0], [0, 1, -16]]), (al.shape[1], al.shape[0])); h = np.clip(np.maximum(len_, r) * 1.15 - al * .92, 0, 1)
        return phu(lua(a, h * do, t, to=to, gat=1.7), k)
    ra = []; W = a.shape[1]; H = a.shape[0]
    for i in range(YEN):
        t = i / YEN; p = TAU * t; g = 27 - 31 * np.cos(p); k = ve(p, g, 16 * np.sin(p), 1 - .1 * np.sin(p) ** 2, 1, -11 * np.sin(p))
        k = chay(k, t, .85); k = cong(k, mau(dom(a, *q((135, 92))[0], 16) * (.35 + .25 * np.sin(p)), (1, .6, .2)))
        k = cong(k, mau(hat_bay(a, t, 26, 5, (60, W - 60), H - 20, 20), (1, .5, .12))); ra.append(dat(k))
    for i in range(DIEN):
        t = i / (DIEN - 1); thu = em(t / .22) * (1 - em((t - .22) / .16)); bung = em((t - .2) / .25)
        k = ve(t * 9, -4 + 58 * thu - 12 * bung, 20 * thu - 14 * bung, 1 + .0 * t, 1 + bung, 20 * thu - 14 * bung); k = bien_hinh(k, 1 - .1 * thu + .06 * bung, dy=12 * bung)
        k = chay(k, t * 1.7, .9 + .5 * bung, .95); sau = lua(a, np.clip(1.25 - np.hypot((x - W / 2) / (W * .5), (y - H * .42) / (H * .46)) / max(.05, bung * 1.15), 0, 1) * (bung > .02), t * 2.1, to=.7, gat=1.5)
        k = phu(sau * (1 - .6 * em((t - .75) / .25)), k); k = cong(k, mau(no(a, W / 2, H * .4, W * .6, max(0, t - .25) / .75, hat=3) * (t > .25), (1, .65, .2)))
        ra.append(dat(nhoe(k, .9 * np.exp(-((t - .42) / .12) ** 2))))
    xuat('linh-phuong', ra, 66)

def quy():
    S = .625; a = doc('chuga/linh/huyen-quy.webp', 640); W, H = 640, 640; y, x = luoi(a); p = lambda *d: P(S, *d)
    daur = vung(a, p((195, 205), (360, 205), (450, 300), (440, 410), (330, 400), (205, 340)), 13); rb = vung(a, p((15, 340), (120, 290), (215, 262), (222, 375), (110, 465), (20, 470)), 8)
    chan = vung(a, p((500, 530), (600, 520), (670, 620), (660, 800), (490, 815), (485, 700)), 9); chan2 = vung(a, p((130, 620), (230, 545), (320, 570), (300, 680), (250, 745), (130, 745)), 9)
    nuoc = vung(a, p((30, 500), (150, 520), (160, 640), (330, 690), (500, 700), (660, 690), (760, 660), (990, 660), (990, 900), (30, 900)), 11) * (1 - np.clip(chan * .95 + chan2, 0, 1))
    vot = vung(a, p((470, 560), (520, 600), (540, 700), (480, 690)), 6) + vung(a, p((690, 475), (750, 480), (750, 620), (680, 700), (670, 620)), 7); mai = vung(a, p((440, 330), (560, 160), (700, 140), (900, 190), (890, 500), (640, 530), (540, 470)), 14)
    lop_nuoc = a * np.clip(nuoc, 0, 1)[..., None]
    than1 = p((215, 370), (235, 490), (335, 540), (440, 510), (520, 400), (620, 330), (760, 325), (810, 290)); than2 = p((850, 365), (935, 470), (905, 590), (800, 655), (890, 660), (960, 590)); ran = p((330, 262), (215, 295), (115, 350), (38, 430)); bom = [p((590, 280), (620, 220), (640, 165)), p((650, 270), (760, 210), (870, 160)), p((640, 270), (670, 200), (690, 150))]
    def ve(ph, n=1., vuon=0., ngoc=0., song=1., than_y=0.):
        f = Truong(a); s = np.sin
        f.soi(ran, 40, 15 * n, ph, 2.6, 1.3); f.soi(than1, 26, 4.5 * n, ph * 1, 7, 1, .7, 1 - daur); f.soi(than2, 24, 7 * n, ph + 1.3, 6, 1, .35)
        for i, b in enumerate(bom): f.soi(b, 22, 9 * n, ph + i * 1.1, 3.6, 1.1)
        f.xoay(daur, p((450, 400))[0], 3.2 * n * s(ph + .5) + ngoc, 1 + vuon); f.doi(daur, -5 * n * (1 + s(ph)) / 2, 0); f.doi(rb, 0, 0)
        f.xoay(chan, p((590, 530))[0], 1.8 * n * s(ph)); f.xoay(chan2, p((320, 580))[0], 2.4 * n * s(ph + 2))
        f.doi(nuoc + vot * .8, 8 * song * s(ph + x / 46 + y / 90), 7 * song * s(ph + x / 62 - y / 30 + 1)); f.doi(1 - np.clip(nuoc, 0, 1), 0, 3 * s(ph + 1) + than_y); return f.ap(a)
    vanh = lambda t: np.clip(1 - np.abs(lay(0, x * 1.1 + 512 * t, y * 2.6 + 40 * np.sin(TAU * t)) - lay(1, x * 1.1 - 512 * t + 99, y * 2.6)) * 9, 0, 1) ** 3
    def sang(k, t, ph, n=1.):
        m = dom(a, *p((315, 256))[0], 13) * (1 + .5 * np.sin(ph)) + dom(a, *p((79 - 4 * np.sin(ph), 386 + 8 * np.sin(ph - 2)))[0], 9) * (1 + .5 * np.sin(ph + 1)); k = cong(k, mau(m * n, (.35, 1, .7)))
        van = np.clip((a[..., 1] - a[..., 0] * .9 - .25) * 2, 0, 1) * mai * np.exp(-((((x + y * .6) / 560 - t * 1.0) % 1 - .5) / .11) ** 2); k = cong(k, mau(van * 1.1 * n, (.5, 1, .45)))
        k = cong(k, mau(vanh(t) * np.clip(nuoc, 0, 1) * a[..., 3] * .75, (.4, 1, .8))); return cong(k, mau(hat_bay(a, t, 30, 8, (30, 610), 560, 330, (1, 2.8), 10), (.55, 1, .8)))
    def tuong(t, cao, hat):
        """buc song dung day: dinh bot trang cuon, long song co van sang"""
        r = np.abs(x / W - .5) * 2; h = cao * (.55 + .45 * r ** 1.4) + 22 * np.sin(x / 34 + hat + t * 11) * cao / 260 + (lay(2, x * 1.6 + hat * 40, 0 * y + t * 300) - .5) * 60; d = y - (H * .93 - h)
        bot = np.exp(-(d / 13) ** 2) * (.6 + .9 * lay(0, x * 3, y * 3 + t * 700)) + np.clip(1 - np.abs(d - 30) / 30, 0, 1) * (lay(2, x * 3, y * 2 - t * 900) > .56) * .7; trong = np.clip(d / 10, 0, 1) * np.clip((H * .97 - y) / 40, 0, 1)
        v = np.clip(1 - np.abs(lay(0, x * 1.4, y * 1.1 - d * .4 + t * 600) - .5) * 10, 0, 1) ** 2; s = np.clip(d / 260, 0, 1); rgb = np.dstack([.03 + .1 * (1 - s) + v * .35, .52 - .3 * s + v * .45, .44 - .2 * s + v * .4]); al = trong * (.9 - .25 * s)
        k = np.dstack([rgb * al[..., None], al]).astype(np.float32); return cong(k, mau(bot * np.clip((H * .97 - y) / 40, 0, 1), (.82, 1, .95)))
    ra = []
    for i in range(YEN): t = i / YEN; ph = TAU * t; ra.append(dat(sang(ve(ph), t, ph), co=.92))
    for i in range(DIEN):
        t = i / (DIEN - 1); ep = np.sin(np.pi * np.clip(t / .35, 0, 1)); b = em((t - .2) / .35); k = ve(t * 8, 1 + b, .07 * b, 9 * b - 3 * ep, 1 + 1.6 * b, 14 * ep - 26 * b)
        k = bien_hinh(sang(k, t, t * 8, 1 + b), 1 + .08 * b, tam=(W / 2, H * .8)); cao = 330 * em((t - .16) / .4) * (1 - .35 * em((t - .72) / .28))
        if cao > 6: k = phu(phu(tuong(t, cao * 1.12, 2.), k, .96), tuong(t, cao * .62, 5.), .92)
        k = cong(k, mau(hat_bay(a, t * .9, 70, 12, (20, 620), 520, 40, (1.5, 5), 46) * b, (.75, 1, .92))); k = cong(k, mau(no(a, W / 2, H * .55, 380, max(0, t - .3) / .7, hat=5) * .7 * (t > .3), (.4, 1, .75)))
        ra.append(dat(nhoe(k, .5 * np.exp(-((t - .5) / .12) ** 2)), co=.92))
    xuat('linh-quy', ra, 56)

def ho():
    S = .625; a = doc('chuga/linh/ngan-ho.webp', 640); W = H = 640; y, x = luoi(a); p = lambda *d: P(S, *d)
    daum = vung(a, p((170, 60), (560, 50), (720, 110), (720, 210), (600, 420), (480, 500), (230, 500)), 26); ham = vung(a, p((245, 352), (300, 352), (350, 360), (395, 322), (428, 335), (440, 395), (390, 430), (330, 440), (300, 485), (240, 450)), 6); mom = vung(a, p((215, 110), (330, 90), (380, 150), (360, 215), (240, 235)), 14)
    tai = vung(a, p((560, 100), (720, 90), (720, 190), (600, 180)), 9); nguc = vung(a, p((520, 420), (900, 300), (930, 700), (560, 720)), 40); bom = vung(a, p((500, 170), (700, 190), (880, 260), (930, 470), (700, 480), (490, 430)), 22)
    duoi = p((215, 690), (110, 725), (42, 650), (85, 545), (90, 465)); rau = vung(a, p((240, 380), (340, 400), (480, 420), (500, 500), (300, 500)), 10); chan = vung(a, p((520, 600), (690, 620), (790, 960), (600, 960)), 20)
    def ve(ph, n=1., mo_=0., ngua=0., dx=0., to=0.):
        f = Truong(a); s = np.sin
        f.soi(duoi, 40, 24 * n, ph, 2.8, 1.2); f.xoay(ham, p((432, 300))[0], -(2.2 * n * (1 + s(ph * 2)) + mo_)); f.xoay(mom, p((420, 200))[0], .55 * mo_ + 1.2 * n * s(ph * 2 + .5))
        f.xoay(daum, p((640, 360))[0], 2.1 * n * s(ph + .4) + ngua, 1 + to); f.doi(daum, dx, 0); f.xoay(tai, p((570, 140))[0], 7 * n * max(0, s(ph * 2 + 1)) + mo_ * .5)
        f.xoay(nguc, p((730, 560))[0], 0, 1 + .016 * n * s(ph)); f.doi(bom, 3.4 * n * s(ph + x / 17 - y / 40), 3 * n * s(ph + x / 24 + y / 15)); f.doi(rau, 4 * n * s(ph - y / 16), 1.5 * n * s(ph + x / 14)); f.xoay(chan, p((600, 620))[0], 1.2 * n * s(ph + 1)); return f.ap(a)
    TIA = [p((700, 40), (860, 190), (930, 380), (900, 560)), p((960, 420), (890, 560), (760, 660)), p((400, 690), (480, 800), (560, 860), (690, 850)), p((950, 640), (900, 780), (800, 870)), p((560, 90), (470, 130), (400, 145), (330, 120)), p((880, 260), (760, 330), (700, 430)), p((130, 760), (230, 840), (420, 900))]
    def set1(i, so, hat, r=1.): 
        m = np.zeros((H, W), np.float32); R = np.random.default_rng(hat)
        for j in R.choice(len(TIA), so, replace=False): m += set_(a, TIA[j], hat * 31 + j, r) * R.uniform(.5, 1)
        return mau(m * .85, (.45, .85, 1))
    def mat(k, ph, n=1.): return cong(k, mau((dom(a, *p((398, 145))[0], 15, .7) * 1.5 + dom(a, *p((430, 138))[0], 46, .25) * .6) * n * (.8 + .35 * np.sin(ph * 2)), (.3, .9, 1)))
    ra = []
    for i in range(YEN):
        t = i / YEN; ph = TAU * t; k = mat(ve(ph), ph); sg = [0, .9, .5, .2, 0, 0, 1, .6, .25, 0, 0, 0, .9, .8, .4, .1, 0, .7, 1, .4, .1, 0][i]
        if sg: k = cong(nhoe(k, .12 * sg), set1(i, 2, 3 + i // 2), sg)
        k = cong(k, mau(hat_bay(a, t, 26, 4, (30, 620), 600, 60), (.5, .9, 1))); ra.append(dat(k))
    for i in range(DIEN):
        t = i / (DIEN - 1); thu = np.sin(np.pi * np.clip(t / .34, 0, 1)) ** 1.0; v = em((t - .24) / .3)
        k = mat(ve(t * 9, 1, 8.5 * v - 2 * thu, -6 * thu + 4 * v, -22 * v + 12 * thu, .15 * v), t * 20, 1 + 1.2 * v); k = bien_hinh(k, 1 - .09 * thu + .1 * v, 4 * thu + 6 * v, (W * .6, H * .8), 26 * thu - 14 * v, 14 * thu + 12 * v)
        k = cong(nhoe(k,   .4 * np.exp(-((t - .5) / .1) ** 2)), set1(i, 3 + int(2 * v), 60 + i, 1.5), .35 + .65 * v)
        if t > .46:  # ba vet vuot cao ngang man
            u = (t - .46) / .54; m = np.zeros((H, W), np.float32)
            for j in range(3):
                c = cong_muot([(470 + j * 62, 60 + j * 26), (330 + j * 66, 290 + j * 20), (90 + j * 84, 560)], 60); n = int(60 * em(u / .35)); z = int(42 * em((u - .35) / .65))
                for q_ in range(z, max(z, n - 1)): cv2.line(m, tuple(int(r * 8) for r in c[q_]), tuple(int(r * 8) for r in c[q_ + 1]), 1., max(1, int(15 * np.sin(np.pi * q_ / 59))), cv2.LINE_AA, 3)
            k = cong(k, mau(m * 1.5 + cv2.GaussianBlur(m, (0, 0), 9) * 1.2, (.55, .92, 1)), 1 - .7 * u)
        ra.append(dat(k))
    xuat('linh-ho', ra, 62)

def rong():
    S = .625; a = doc('chuga/linh/hoang-long.webp', 1024); bo_sao(a, 150, 418, 33, 8)
    # rau: go khoi than (to lai bang mau vay quanh) roi ve lai thanh soi rieng de uon khong keo theo vay
    RT, RP = [(432, 497), (330, 508), (190, 541), (110, 510), (38, 430)], [(596, 518), (665, 538), (760, 615), (870, 672), (952, 655)]; m = np.zeros(a.shape[:2], np.uint8)
    for r in (RT, RP): cv2.polylines(m, [np.int32(cong_muot(r, 80))], False, 255, 13, cv2.LINE_AA)
    m[:, 425:604] = 0; b8 = (np.clip(a, 0, 1) * 255).astype(np.uint8); rgb = cv2.inpaint(b8[..., :3], m, 5, cv2.INPAINT_TELEA); al = cv2.inpaint(b8[..., 3], m, 5, cv2.INPAINT_TELEA); a = np.dstack([rgb, al]).astype(np.float32) / 255
    a = np.clip(cv2.resize(a, (640, 640), interpolation=cv2.INTER_AREA), 0, 1); W = H = 640; y, x = luoi(a); p = lambda *d: P(S, *d)
    daum = vung(a, p((290, 10), (740, 10), (760, 180), (700, 480), (600, 560), (590, 720), (430, 720), (420, 560), (330, 480), (270, 180)), 24); ham = vung(a, p((436, 590), (455, 596), (570, 596), (594, 585), (600, 720), (430, 720)), 5); rau = vung(a, p((430, 610), (600, 610), (560, 735), (460, 735)), 8)
    tro = vung(a, p((400, 250), (440, 90), (540, 40), (640, 90), (610, 250), (510, 290)), 13) * (1 - vung(a, p((290, 20), (400, 110), (440, 260), (380, 260)), 8)) * (1 - vung(a, p((720, 20), (620, 120), (590, 260), (650, 260)), 8))
    bt = [p((370, 290), (290, 320), (190, 258)), p((370, 330), (290, 375), (212, 372)), p((380, 385), (280, 425), (202, 432)), p((340, 250), (300, 225), (285, 190)), p((400, 430), (340, 450), (308, 476))]; bp = [p((650, 290), (720, 250), (775, 185)), p((660, 310), (760, 300), (800, 245)), p((665, 335), (770, 350), (856, 298)), p((660, 380), (760, 420), (856, 385)), p((650, 410), (740, 430), (818, 470)), p((640, 440), (700, 465), (735, 500))]
    g = np.arctan2(y - 440, x - 320); d = np.hypot(x - 320, (y - 440) * 1.05); vanh = np.clip((d - 130) / 30, 0, 1) * np.clip((y - 250) / 60, 0, 1) * (1 - np.clip(daum * 1.3, 0, 1)); cuon = vung(a, p((270, 640), (770, 640), (770, 860), (270, 860)), 18) * (1 - rau)
    def soi_rau(k, r, ph, n, lech, dx=0, dy=0):
        c = cong_muot(P(S, *r), 50); s = np.linspace(0, 1, 50); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; b = n * 15 * s ** 1.3 * np.sin(ph - 4.2 * s + lech); c = c + np.stack([-t[:, 1], t[:, 0]], 1) * b[:, None] + np.array([dx, dy]) * (1 - s)[:, None]
        for mau_, them in (((.36, .2, .03), 2.2), ((.93, .68, .2), 0), ((1, .93, .6), -2.4)):
            l = np.zeros((H, W), np.float32)
            for i in range(49):
                w = 5.2 * (1 - s[i]) ** .7 + 1.1 + them
                if w > .4: cv2.line(l, tuple(int(v * 8) for v in c[i]), tuple(int(v * 8) for v in c[i + 1]), 1., max(1, round(w)), cv2.LINE_AA, 3)
            k = phu(k, np.dstack([l[..., None] * np.float32(mau_), l]))
        return k
    def ve(ph, n=1., mo_=0., gan_=0., ha=0.):
        f = Truong(a); s = np.sin
        f.xoay(vanh, (320, 440), 2.2 * n * s(ph), 1 + .012 * s(ph + 1)); f.doi(cuon, 9 * n * s(ph + x / 60), 4 * n * s(ph + x / 45))
        for i, b in enumerate(bt): f.soi(b, 21, 12 * n, ph + i * 1.25, 3.4, 1.1)
        for i, b in enumerate(bp): f.soi(b, 21, 12 * n, -ph + i * 1.1, 3.4, 1.1) if False else f.soi(b, 21, 12 * n, ph + 2 + i * 1.1, 3.4, 1.1)
        f.doi(tro, 9 * n * s(ph + y / 22) * np.clip((270 * S - y) / 130, 0, 1), 3 * n * s(ph + y / 16)); f.doi(ham, 0, 4 * n * (1 + s(ph * 1 + .4)) + mo_); f.doi(rau, 5 * n * s(ph - y / 18), 0)
        kk = 1 + .02 * n * s(ph) + gan_; f.xoay(daum, p((512, 420))[0], 1.9 * n * s(ph + .8), kk); f.doi(daum, 0, 3 * n * s(ph) + ha); k = f.ap(a)
        return soi_rau(soi_rau(k, RT, ph, n * 1.1, 0, 0, ha), RP, ph, n * 1.1, 1.6, 0, ha)
    def sang(k, t, ph, n=1., ha=0.):
        vay = np.clip(a[..., 0] * 1.5 - .35, 0, 1) * vanh * np.exp(-((((g / TAU) - t) % 1 - .5) / .07) ** 2); k = cong(k, mau(vay * .8, (1, .78, .25)))
        e = dom(a, *p((424, 382))[0], 15, .6) + dom(a, *p((588, 390))[0], 15, .6) + .5 * dom(a, *p((370, 352))[0], 26, .35) + .5 * dom(a, *p((640, 372))[0], 26, .35); k = cong(k, mau(e * (.75 + .35 * np.sin(ph)) * n, (1, .62, .15)))
        h = vung(a, p((470, 560 + ha), (560, 560 + ha), (550, 615 + ha), (480, 615 + ha)), 7); k = cong(k, lua(a, h * (.6 + .3 * np.sin(ph)) * n, t, to=1.6)); return cong(k, mau(hat_bay(a, t, 34, 9, (40, 600), 600, 90, (1, 2.6), 24, 1.6), (1, .6, .16)))
    ra = []
    for i in range(YEN): t = i / YEN; ph = TAU * t; ra.append(dat(sang(ve(ph), t, ph)))
    for i in range(DIEN):
        t = i / (DIEN - 1); hit = np.sin(np.pi * np.clip(t / .36, 0, 1)); b = em((t - .24) / .2); k = sang(ve(t * 9, 1 + .6 * b, 26 * b - 4 * hit, .2 * b - .08 * hit, 16 * b - 14 * hit), t, t * 9, 1 + 1.3 * hit + b, 20 * b); M = (322, 372 + 22 * b)
        k = bien_hinh(k, 1 + .06 * b, tam=(320, 400))
        if hit > .05 and t < .36: k = cong(k, mau(dom(a, M[0], M[1], 20 + 46 * hit) * 1.5 * hit, (1, .6, .15)))
        if b > .02:
            dai = 420 * em((t - .24) / .26); fl = phun(a, M, 90, 40, dai, t * 1.25); k = phu(k, fl); k = cong(k, fl, .35); k = cong(k, mau(dom(a, M[0], M[1] + 30, 50) * b * 1.2, (1, .8, .35)))
        ra.append(dat(nhoe(k, .45 * b)))
    xuat('linh-rong', ra, 58)

if __name__ == '__main__':
    for t in sys.argv[1:] or ['phuong', 'quy', 'ho', 'rong']: globals()[t]()
