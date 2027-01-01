# Dung khung 11 boss cua tro Boss Lon tu hinh chu du an gui (boss/, chuga/linh, chuga/dot3, chuga/ca-nha-tang). Chi DEV.
# Moi boss ba dai WebP trong assets/generated/boss/: dai-<ten>-di (48 khung vong di chuyen), -dau (20 khung trung don), -ha (30 khung bi ha).
# Tung phan (xuc tu, canh, duoi, chan, ham, xich, banh, canh quat, nong phao...) cu dong rieng, xem boss_lib.py. Chay: python3 boss_dai.py [ten...] ; them --thu thi chi ghi bang xem thu
import os, sys, json
from boss_lib import *

N_DI, N_DAU, N_HA = 48, 20, 30
LE = 46  # le quanh hinh (px goc) cho phan vung ra ngoai

class Hinh:
    """hinh goc da phong K lan va them le; P doi toa do hinh goc sang toa do lam viec"""
    def __init__(s, im, K, net=.55, le=LE):
        im = np.pad(im, ((le, le), (le, le), (0, 0))); s.K, s.le = K, le; s.im = phong(nhan(im), K, net); s.h, s.w = s.im.shape[:2]
    def P(s, ds): return [((x + s.le) * s.K, (y + s.le) * s.K) for x, y in ds]
    def p(s, x, y): return ((x + s.le) * s.K, (y + s.le) * s.K)
    def m(s, ds, mo=8): return mem(s.h, s.w, s.P(ds), mo * s.K)
    def doc(s, x0, x1, truc=0):
        """thang 0..1 tu x0 toi x1 (truc 0: ngang, 1: doc)"""
        g = np.arange(s.h if truc else s.w, dtype=np.float32) / s.K - s.le; v = np.clip((g - x0) / (x1 - x0), 0, 1); v = v * v * (3 - 2 * v)
        return np.repeat(v[:, None], s.w, 1) if truc else np.repeat(v[None], s.h, 0)
def lon_nhat(im):
    """giu mang lien lon nhat (bo tan lua roi quanh than)"""
    n, nh, tk, _ = cv2.connectedComponentsWithStats((im[..., 3] > 90).astype(np.uint8)); g = cv2.dilate((nh == 1 + tk[1:, 4].argmax()).astype(np.uint8), np.ones((3, 3), np.uint8)); q = im.copy(); q[..., 3] *= g; return q
def va(im, m):
    """xoa vung mat na m khoi anh (nhan alpha) ma khong de lo: noi lai mau va do mo tu xung quanh"""
    mk = (m > .15).astype(np.uint8); q = im.clip(0, 255).round().astype(np.uint8)
    nen = np.dstack([cv2.inpaint(q[..., :3], mk, 7, cv2.INPAINT_TELEA), cv2.inpaint(q[..., 3], mk, 7, cv2.INPAINT_TELEA)]).astype(np.float32)
    k = np.clip(m, 0, 1)[..., None]; return (im * (1 - k) + nen * k).astype(np.float32)
def ruc(im, mau, k):
    """lam sang cac diem gan mau phat quang `mau` (ham nhan r,g,b tra mat na 0..1) len k lan"""
    a = np.maximum(im[..., 3:], 1); r, g, b = (im[..., i] * 255 / a[..., 0] for i in range(3)); m = np.clip(mau(r, g, b), 0, 1)[..., None]
    q = im.copy(); q[..., :3] = np.minimum(q[..., :3] * (1 + m * k), q[..., 3:]); return q
def xoay_elip(im, x, y, rx, ry, do):
    """quay noi dung trong mot e-lip (banh xe, canh quat nhin nghieng)"""
    x0, y0, x1, y1 = int(x - rx - 2), int(y - ry - 2), int(x + rx + 3), int(y + ry + 3); yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); u, v = (xx - x) / rx, (yy - y) / ry
    g = np.radians(do); c, k = np.cos(g), np.sin(g); q = cv2.remap(im, (x + (u * c + v * k) * rx).astype(np.float32), (y + (-u * k + v * c) * ry).astype(np.float32), 1); m = np.clip((1 - np.hypot(u, v)) * min(rx, ry) + .5, 0, 1)[..., None]
    im[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1 - m) + q * m; return im
class Bang:
    """bang xich truot doc theo duong C; buoc: do dai mot mat xich (px lam viec)"""
    def __init__(s, h, w, C, r, buoc, n=90):
        s.C, L = duong(C, n); S, D, d = gan(s.C, h, w); s.S, s.D = S, D; s.N = phap(s.C); s.n = n; s.b = buoc / L * (n - 1); s.m = (np.clip(r - d + .5, 0, 1) * np.clip(S / 3, 0, 1) * np.clip((n - 1 - S) / 3, 0, 1))[..., None].astype(np.float32)
    def ve(s, im, t):
        u = t % 1; ra = 0
        for w, lech in ((1 - u, u), (u, u - 1)):
            q = np.clip(s.S - lech * s.b, 0, s.n - 1); g = lay(s.C, q) + lay(s.N, q) * s.D[..., None]; ra = ra + w * cv2.remap(im, g[..., 0].astype(np.float32), g[..., 1].astype(np.float32), 1)
        return im * (1 - s.m) + ra * s.m

# ===== Mot boss la mot ham f(t, h): t pha vong (0..1, khep kin), h do choang 0..1. Kem rong o khi xuat va so cot =====
def tuoc():
    H = Hinh(o(doc('boss/bach-tuoc-01.webp'), 4, 2, 5)[40:340], 1.4); P = H.P
    chi = {k: Dai(H.im, P(ds), [v * H.K for v in r], dinh) for k, ds, r, dinh in [
        ('a', [(130, 146), (110, 140), (98, 118), (103, 95), (96, 79), (82, 76), (74, 89)], (9, 12, 12, 9, 6, 5), .1),
        ('d', [(140, 192), (122, 210), (121, 228), (132, 242), (144, 252), (140, 267)], (12, 12, 11, 8, 5), .1),
        ('h', [(212, 159), (225, 151), (238, 147), (243, 160)], (8, 8, 7), .2),
        ('b', [(138, 158), (105, 161), (80, 151), (62, 134), (42, 131), (26, 146), (28, 162), (38, 166), (44, 157)], (11, 13, 13, 11, 8, 5, 4), .12),
        ('c', [(140, 166), (112, 181), (85, 189), (63, 203), (58, 222), (72, 239), (90, 235), (94, 221), (84, 217)], (13, 14, 14, 13, 9, 6, 4), .12),
        ('g', [(205, 148), (218, 170), (240, 175), (258, 163), (270, 141), (288, 125), (308, 134), (313, 148), (303, 157), (295, 152)], (10, 13, 13, 11, 8, 5, 4), .12),
        ('f', [(190, 165), (210, 193), (235, 201), (262, 190), (285, 188), (302, 205), (298, 226), (284, 230), (278, 220)], (12, 14, 14, 12, 9, 6, 4), .12),
        ('e', [(166, 170), (168, 205), (182, 232), (205, 238), (232, 226), (252, 231), (260, 248), (248, 262), (236, 252)], (13, 15, 15, 13, 9, 6, 4), .12)]}
    xoa = np.zeros((H.h, H.w), np.float32)
    for c in chi.values(): xoa = np.maximum(xoa, c.xoa)
    than = H.im * (1 - xoa)[..., None]; dau = H.m([(128, 125), (140, 20), (330, 10), (300, 145), (205, 150), (165, 138)], 9); chop = H.m([(215, 20), (300, 20), (300, 140), (215, 140)], 14)
    V = dict(a=(.55, .0, 1), d=(.6, .3, -1), h=(.5, .5, 1), b=(.62, .12, 1), c=(.55, .45, 1), g=(.6, .6, -1), f=(.55, .85, -1), e=(.5, .2, -1))
    def f(t, h=0):
        T = Truong(ruc(than, lambda r, g, b: (r - 110) / 90 * (b > 190), .35 + .45 * sin(t * 2))); T.xoay(dau, H.p(165, 142), 3.5 * sin(t + .1) - 11 * h, 1 + .025 * sin(2 * t), 1 - .03 * sin(2 * t), ty=-3 * H.K * sin(t) * .5); T.xoay(chop, H.p(215, 90), 0, 1 + .05 * sin(2 * t + .2), 1 + .06 * sin(2 * t + .2))
        L = {k: c.ve(c.song(V[k][0] * (1 + .5 * h), t + V[k][1], .75, 1.15, cong=V[k][2] * (.12 * sin(t + .25) + .75 * h) + .12 * sin(2 * t + V[k][1]))) for k, c in chi.items()}
        ra = np.zeros_like(H.im)
        for k in 'adh': ra = chong(ra, L[k])
        ra = chong(ra, T.ve())
        for k in 'bgcfe': ra = chong(ra, L[k])
        return ra
    K = doc('boss/bach-tuoc-khung-hinh.webp'); return f, 400, 8, [o(K, 4, 2, k) for k in (1, 2)]

def phuong():
    A0 = lon_nhat(o(doc('boss/phuong-hoang-01.webp'), 4, 2, 0)[20:350]); A2 = lon_nhat(o(doc('boss/phuong-hoang-01.webp'), 4, 2, 2)[100:360]); A2 = np.pad(A2, ((0, 70), (0, 0), (0, 0)))
    le = 70; H, G = Hinh(A0, 1.3, le=le), Hinh(A2, 1.3, le=le)
    mao = H.m([(84, 158), (95, 149), (104, 136), (113, 132), (116, 138), (106, 154), (98, 163)], .6)
    xaU = H.m([(97, 146), (66, 100), (48, 28), (80, 22), (112, 55), (133, 85), (154, 135), (153, 153), (138, 165), (120, 168), (104, 166)], .5)
    ganU = H.m([(124, 174), (140, 161), (157, 142), (164, 115), (176, 84), (226, 14), (290, 30), (294, 110), (250, 146), (226, 180), (202, 196), (184, 201), (166, 197), (150, 191), (138, 184)], .7)
    xaD = G.m([(95, 76), (104, 88), (110, 95), (124, 101), (144, 105), (143, 114), (131, 137), (110, 167), (80, 198), (50, 210), (6, 192), (40, 140), (56, 104), (84, 86)], .7)
    ganD = G.m([(128, 64), (150, 52), (172, 54), (196, 72), (207, 84), (214, 110), (224, 170), (220, 212), (205, 236), (180, 250), (148, 246), (138, 178), (137, 106), (137, 84)], .8)
    va = cv2.inpaint(chia(H.im)[..., :3].round().astype(np.uint8), (mao > .2).astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32); cxu = H.im.copy(); cxu[..., :3] = np.where(mao[..., None] > .2, va * cxu[..., 3:] / 255, cxu[..., :3])
    L = dict(xaU=cxu * xaU[..., None], ganU=H.im * ganU[..., None], xaD=G.im * xaD[..., None], ganD=G.im * ganD[..., None]); than = H.im * (1 - np.maximum(ganU, xaU * (1 - mao)))[..., None]
    goc = H.p(153, 176); gocG = G.p(150, 62); gocx = H.p(126, 170); gocxG = G.p(122, 60)
    duoi = H.m([(168, 205), (190, 200), (380, 200), (380, 380), (160, 380), (180, 250)], 6) * H.doc(175, 300); dau = H.m([(20, 120), (135, 120), (125, 190), (100, 205), (20, 205)], 9); mong = H.m([(132, 226), (190, 232), (188, 285), (130, 285)], 5)
    def f(t, h=0):
        u = t % 1; w = u / .42 * .5 if u < .42 else .5 + (u - .42) / .58 * .5; v = float(np.cos(TAU * w)); nh = v * .5 + .5  # dap xuong nhanh, nang len cham
        T = Truong(than); T.xoay(dau, H.p(118, 188), 3 * sin(t + .3) + 14 * h, ty=2 * H.K * sin(t + .2)); T.xoay(mong, H.p(165, 225), 9 * sin(t + .15) - 15 * h)
        T.song(duoi, 11 * H.K * (1 + h), 2.1, (.006 / H.K, .004 / H.K), t); T.song(duoi, 5 * H.K, 2.1, (.013 / H.K, .002 / H.K), 2 * t); T.xoay(duoi, H.p(178, 212), 5 * sin(t + .55) - 10 * h)
        nay = np.array([0, 7 * H.K * v]); a = max(abs(v), .2); e = 1 - a
        if v >= 0:
            x = dat(L['xaU'], gocx, gocx, -38 * e - 10 * h, 1 + .1 * e, .35 + .65 * a); g = dat(L['ganU'], goc, goc, 40 * e + 8 * h, 1 + .06 * e, .3 + .7 * a)
        else:
            x = dat(L['xaD'], gocxG, gocx, 34 * e - 12 * h, 1 + .1 * e, .4 + .6 * a); g = dat(L['ganD'], gocG, goc, -58 * e + 10 * h, 1 + .05 * e, .42 + .58 * a)
        ra = chong(chong(x, T.ve()), g); return dat(ra, goc, np.array(goc) + nay, 3 * sin(t + .05))
    K = doc('boss/phuong-hoang-khung-hinh.webp'); return f, 400, 8, [o(K, 4, 2, k) for k in (1, 2)]

def rongbien():
    H = Hinh(khu_trang(o(doc('chuga/dot3/moi-07.webp'), 4, 2, 1), 3, [(28, 185, 62, 212), (48, 165, 62, 182)])[80:330], 1.4, .45)
    duoi = Dai(H.im, H.P([(226, 138), (238, 156), (255, 166), (271, 161), (282, 142), (286, 118), (293, 98), (306, 84), (320, 75)]), [v * H.K for v in (24, 20, 17, 17, 17, 20, 22, 18, 8)], .1)
    ria = Dai(H.im, H.P([(23, 108), (17, 98), (22, 88), (33, 78), (36, 70), (33, 60)]), 3.4 * H.K, .05); than = H.im * (1 - np.maximum(duoi.xoa, ria.xoa))[..., None]
    dau = H.m([(5, 20), (140, 20), (140, 105), (120, 140), (90, 130), (5, 150)], 9); ham = H.m([(26, 119), (46, 116), (60, 108), (66, 112), (56, 142), (26, 142)], 3); bom = H.m([(100, 55), (140, 60), (140, 145), (122, 140), (118, 85)], 6); sung = H.m([(48, 25), (112, 25), (110, 62), (80, 78), (50, 72)], 5)
    ch = [(H.m([(108, 176), (126, 168), (146, 188), (130, 232), (88, 236), (90, 206), (112, 196)], 4), H.p(126, 182), 15, .0), (H.m([(46, 190), (76, 182), (92, 184), (88, 214), (50, 218)], 4), H.p(88, 188), 17, .5), (H.m([(207, 164), (236, 166), (234, 210), (203, 212)], 4), H.p(222, 168), 17, .45), (H.m([(178, 164), (200, 156), (208, 164), (202, 192), (178, 192)], 4), H.p(203, 162), 17, .95)]
    song = H.doc(95, 190); giua = H.doc(120, 180) * (1 - H.doc(200, 236))
    def f(t, h=0):
        T = Truong(ruc(than, lambda r, g, b: (r - 190) / 40 * (b < 120), .3 * sin(2 * t)))
        T.song(giua, 7 * H.K, 1.57, (.0085 / H.K, 0), t); T.xoay(dau, H.p(112, 128), 6 * sin(t) - 13 * h, tx=-4 * H.K * sin(t + .25), ty=3 * H.K * sin(t + .1)); T.xoay(ham, H.p(66, 110), -5 - 6 * sin(2 * t) - 10 * h)
        T.song(bom, 4 * H.K, .6, (0, .016 / H.K), 2 * t); T.xoay(sung, H.p(80, 76), 2 * sin(t + .4))
        for m, tam, bien, ph in ch: T.xoay(m, tam, bien * sin(t + ph) + 14 * h, ty=-3 * H.K * max(0, sin(t + ph + .25)))
        dy = 7 * H.K * np.sin(TAU * (t - .0085 * (228 + H.le))) * .0  # goc duoi dung yen cung hong
        ra = chong(ria.ve(ria.song(.8, 2 * t, .7, 1)), duoi.ve(duoi.song(.85 + .3 * h, t, .45, .9, cong=.85 - .9 * h)) + 0 * dy); return chong(ra, T.ve())
    K = doc('chuga/dot3/moi-09.webp'); return f, 420, 8, [khu_trang(o(K, 4, 2, k), 3) for k in (2, 3)]

def xetang():
    A0 = o(doc('boss/xe-tang-sheet.webp'), 4, 2, 0)[100:360]; H = Hinh(A0, 1.4); p, K = H.p, H.K
    H.im *= (1 - H.m([(233, -40), (380, -40), (380, 76), (276, 73), (266, 66), (246, 63), (233, 63)], .6))[..., None]
    dia = [(H.m(ds, .5), p(*c), ph) for ds, c, ph in [([(122, 33), (134, 20), (152, 14), (167, 22), (169, 40), (160, 58), (142, 68), (128, 62)], (150, 43), 0), ([(176, 33), (188, 17), (205, 13), (221, 24), (222, 40), (212, 60), (194, 69), (181, 62)], (203, 43), .35)]]
    nong = H.m([(30, 82), (122, 85), (122, 122), (30, 114)], .5); thap = H.m([(100, 72), (236, 72), (250, 84), (250, 124), (226, 131), (110, 131), (98, 126)], .8); ong = H.m([(252, 62), (276, 62), (276, 128), (252, 128)], 2)
    gocdia = H.im.copy(); xoadia = np.maximum(dia[0][0], dia[1][0]); nen = H.im * (1 - np.maximum(nong * (1 - H.m([(116, 80), (160, 80), (160, 125), (116, 125)], .5)), xoadia))[..., None]
    banh = [(148, 200, 15, 18), (290, 200, 13.5, 18), (172, 222, 9, 10), (195, 225, 8.5, 9), (219, 224, 8.5, 9), (243, 223, 8.5, 9), (265, 222, 9, 10), (195, 189, 8, 8), (253, 188, 7, 7)]
    xich = [Bang(H.h, H.w, H.P(c), r * K, b * K) for c, r, b in [([(121, 176), (121, 196), (122, 214), (134, 230), (152, 239)], 13, 16.5), ([(146, 237), (180, 241), (230, 239), (278, 236), (299, 222), (309, 202), (310, 184)], 4.6, 11.5), ([(37, 176), (39, 200), (44, 218), (58, 232), (80, 236)], 11, 16.5)]]
    def f(t, h=0):
        im = nen.copy()
        for b in xich: im = b.ve(im, 4 * t)
        for x, y, rx, ry in banh: im = xoay_elip(im, *p(x, y), rx * K, ry * K, -360 * t * (1 if rx > 12 else 2) * (1 if rx > 12 else 1))
        gi = max(0, 1 - abs(((t + .1) % 1) - .18) / .05) if .13 < (t + .1) % 1 < .18 else max(0, 1 - ((t + .1) % 1 - .18) / .2) if (t + .1) % 1 >= .18 else 0  # giat nong mot lan moi vong
        lac = .9 * K * sin(6 * t); T = Truong(im); T.xoay(thap, p(170, 128), 1.2 * sin(t) + 5 * h, tx=(3 * gi + 2 * h) * K, ty=lac * .6); T.xoay(ong, p(264, 130), 3 * sin(4 * t)); than = T.ve()
        for (m, c, ph) in dia: than = chong(than, dat(H.im * m[..., None], c, (c[0] + (3 * gi) * K, c[1] + lac * .6), 7 * sin(t + ph) + 14 * h, .72 + .3 * np.cos(TAU * (t + ph)), 1))
        g = dat(H.im * nong[..., None], p(124, 104), (p(124, 104)[0] + 15 * gi * K, p(124, 104)[1] + lac * .6), 3.5 * sin(t + .2) + 9 * h)
        ra = chong(khoi(H.h, H.w, 2 * t, p(241, 62), 6, (34 * K, -44 * K), (4 * K, 11 * K), hat=3), khoi(H.h, H.w, 2 * t + .4, p(272, 66), 7, (46 * K, -40 * K), (5 * K, 14 * K), hat=5)); ra = chong(ra, chong(g, than))
        for x, y in ((55, 157), (126, 157)): ra = np.maximum(ra, dom(H.h, H.w, *p(x, y), 11 * K, (130, 235, 255), .55 + .3 * sin(3 * t)))
        if gi > .55: ra = np.maximum(ra, dom(H.h, H.w, *p(30, 98), 15 * K, (255, 190, 90), gi))
        return ra
    Kh = doc('boss/xe-tang-hu-hong-sheet.webp'); return f, 400, 8, [o(Kh, 4, 2, k) for k in (0, 1, 2, 3, 4)]

def tau(tep, hu, pha, laser, rieng):
    H = Hinh(khu_trang(o(doc(tep), 2, 4, 0), 4), 1.12, .4, le=40); p, K = H.p, H.K; nong = [(H.m(ds, .5), p(*c), d, ph) for ds, c, d, ph in pha]
    xoa = np.max([m for m, *_ in nong], 0); nen = H.im * (1 - xoa)[..., None]; ve = rieng(H, nen)
    def f(t, h=0):
        ra = np.zeros_like(H.im)
        for i, (m, c, d, ph) in enumerate(nong):
            u = (t + ph) % 1; gi = (u / .03 if u < .03 else max(0, 1 - (u - .03) / .14)); ra = chong(ra, dat(H.im * m[..., None], c, (c[0] - d * 9 * gi * K, c[1]), d * (-4 - 6 * sin(t + ph * .7)) * 1. - d * 10 * h))
            if gi > .45: q = np.array(c) + np.array([d * 42, -18]) * K; ra = np.maximum(ra, dom(H.h, H.w, *q, 9 * K, laser, gi))
        ra = ve(ra, t, h); return dat(ra, (H.w / 2, H.h / 2), (H.w / 2, H.h / 2 + 3 * K * sin(t + .3)), 1.5 * sin(t) + 4 * h)
    Kh = doc(hu); return f, 560, 6, [khu_trang(o(Kh, 2, 4, k), 4) for k in range(7)]

def tauxanh():
    def rieng(H, nen):
        p, K = H.p, H.K; lua = [(H.m(ds, 1), p(*c)) for ds, c in [([(164, 181), (194, 181), (192, 214), (166, 214)], (179, 182)), ([(205, 181), (235, 181), (233, 214), (207, 214)], (219, 182)), ([(405, 187), (434, 187), (432, 212), (407, 212)], (420, 187)), ([(452, 188), (481, 186), (481, 216), (456, 216)], (466, 188))]]
        sau = H.m([(486, 112), (530, 112), (530, 156), (500, 152), (486, 162)], 2); r1 = H.m([(376, 22), (392, 22), (392, 38), (376, 38)], .8); r2 = H.m([(340, 46), (363, 46), (363, 62), (340, 62)], .8); cam = np.max([m for m, _ in lua] + [r1, r2], 0); goc = H.im; nen = nen * (1 - cam)[..., None]
        def ve(ra, t, h):
            for i, (m, c) in enumerate(lua):
                k = 1.25 + .3 * sin(3 * t + i * .31) + .18 * sin(7 * t + i * .17) - .5 * h; x = dat(goc * m[..., None], c, c, 5 * sin(2 * t + i * .2), .95 + .08 * sin(5 * t + i * .4), k); ra = chong(ra, x); ra = np.maximum(ra, dom(H.h, H.w, c[0], c[1] + 12 * K * k, 9 * K, (90, 225, 255), .4 * k * .7))
            x = nen.copy(); xoay_elip(x, *p(427, 147), 14.5 * K, 19.5 * K, 1080 * t); x = ruc(x, lambda r, g, b: (b - r - 60) / 70, .25 + .35 * sin(3 * t)); ra = chong(ra, x)
            for m, c, v in ((r1, (385, 30), 1), (r2, (354, 54), 2)): ra = chong(ra, dat(goc * m[..., None], p(*c), p(*c), 6 * sin(t * v), .25 + .75 * abs(np.cos(TAU * t * v)), 1))
            k = 1 + .35 * sin(4 * t) + .15 * sin(9 * t); return np.maximum(ra, dom(H.h, H.w, *p(494 + 6 * k, 138), 13 * K * k, (90, 225, 255), .8 - .5 * h))
        return ve
    return tau('boss/tau-xanh-01.webp', 'boss/tau-xanh-hu-hong-02.webp', [([(140, 94), (179, 103), (179, 114), (140, 105)], (179, 111), -1, .0), ([(188, 86), (228, 98), (228, 108), (188, 97)], (227, 104), -1, .22), ([(242, 74), (291, 86), (291, 99), (242, 86)], (290, 95), -1, .44), ([(465, 86), (490, 74), (492, 84), (466, 97)], (466, 92), 1, .66), ([(516, 96), (538, 88), (540, 98), (516, 106)], (516, 102), 1, .84)], (130, 235, 255), rieng)

def tauxanh2():
    def rieng(H, nen):
        p, K = H.p, H.K; vay = H.m([(362, 172), (402, 168), (408, 198), (380, 196)], .8); lai = H.m([(479, 143), (504, 141), (504, 170), (478, 168)], .6); ra_ = H.m([(314, 24), (334, 24), (334, 37), (314, 37)], .6); buom = H.m([(394, 30), (416, 30), (416, 88), (394, 88)], 2) * (1 - H.doc(60, 90, 1)); cam = np.max([vay, lai, ra_], 0); goc = H.im; nen = nen * (1 - cam)[..., None]
        def ve(ra, t, h):
            ra = chong(ra, khoi(H.h, H.w, 2 * t, p(372, 56), 9, (92 * K, -34 * K), (6 * K, 17 * K), (92, 88, 88), .7, 4))
            k = 1.2 + .3 * sin(3 * t) + .2 * sin(7 * t + .2)  # lua day do cam o duoi
            for i, (a, r, m, d) in enumerate(((.85, 8, (255, 90, 30), 10), (.9, 5.5, (255, 190, 90), 7), (1, 3, (255, 245, 220), 4))): 
                for j in range(5): ra = np.maximum(ra, dom(H.h, H.w, *p(476 + j * d * k * .7, 156 + sin(4 * t - j * .2) * j * .5), r * K * (1 - j * .14), m, a * (1 - j * .17) * (1 - .6 * h)))
            ra = chong(ra, dat(goc * lai[..., None], p(481, 146), p(481, 146), 3 * sin(t), .78 + .24 * sin(t + .1), 1)); ra = chong(ra, dat(goc * vay[..., None], p(382, 172), p(382, 174), 11 * sin(t + .2) + 12 * h, 1, 1 + .06 * sin(2 * t)))
            x = Truong(nen); x.xoay(buom, p(404, 86), 2.5 * sin(3 * t)); x = x.ve(); ra = chong(ra, x); ra = chong(ra, dat(goc * ra_[..., None], p(324, 31), p(324, 31), 0, .35 + .65 * abs(np.cos(TAU * t * 2)), 1))
            for i, x0 in enumerate((325, 357, 385)): ra = np.maximum(ra, dom(H.h, H.w, *p(x0, 110), 5 * K, (255, 170, 70), .35 + .35 * sin(2 * t + i / 3)) * (ra[..., 3:] > 200))
            return ra
        return ve
    return tau('boss/tau-xanh-02.webp', 'boss/tau-xanh-hu-hong-01.webp', [([(166, 88), (203, 97), (203, 109), (166, 101)], (202, 105), -1, .0), ([(217, 79), (252, 88), (252, 100), (217, 91)], (251, 96), -1, .25), ([(448, 88), (476, 80), (478, 91), (448, 101)], (448, 97), 1, .5), ([(497, 94), (516, 88), (518, 97), (497, 103)], (497, 101), 1, .75)], (255, 190, 90), rieng)

def nhatang():
    H = Hinh(doc('chuga/ca-nha-tang.webp'), .58, .25, le=70); p = H.p; K = H.K
    than = H.doc(430, 1150); dau = 1 - H.doc(250, 560); vay = H.m([(505, 395), (600, 395), (690, 470), (760, 590), (650, 610), (560, 530), (500, 440)], 10); vay2 = H.m([(360, 478), (470, 484), (490, 600), (360, 560)], 7); ham = H.m([(70, 384), (380, 392), (440, 440), (380, 470), (200, 452), (70, 425)], 7)
    duoi = H.m([(960, 200), (900, 20), (1230, 20), (1230, 220), (1040, 210)], 16); lua = H.m([(520, 40), (870, 30), (870, 190), (700, 170), (600, 185)], 14); nuoc = H.m([(880, 330), (1100, 240), (1130, 300), (980, 410), (860, 420)], 14)
    def f(t, h=0):
        T = Truong(ruc(H.im, lambda r, g, b: (g - r - 60) / 60 * (b > 120), .3 + .45 * sin(2 * t)))
        T.song(lua, 15 * K, 1.3, (.005 / K, 0), 2 * t); T.song(nuoc, 12 * K, 1.3, (.006 / K, 0), 2 * t)
        T.xoay(vay, p(555, 405), 15 * sin(t + .1) + 22 * h, 1, 1 + .07 * sin(t + .3)); T.xoay(vay2, p(425, 480), -17 * sin(t + .2) - 15 * h); T.xoay(ham, p(400, 405), -5 - 4.5 * sin(t + .5) - 7 * h)
        T.xoay(duoi, p(1000, 190), 17 * sin(t - .22), 1, 1 - .14 * sin(t + .05)); T.song(than, 52 * K * (1 + .3 * h), 1.57, (.00052 / K, 0), t + .3); T.xoay(dau, p(520, 320), -2.2 * sin(t + .1) - 7 * h)
        return T.ve()
    return f, 560, 6, []

def huyenquy():
    H = Hinh(doc('chuga/linh/huyen-quy.webp'), .46, .2, le=40); p = H.p; K = H.K
    dau = H.m([(195, 205), (430, 212), (450, 330), (440, 420), (330, 410), (255, 372), (200, 320)], 14); ham = H.m([(215, 318), (300, 332), (395, 352), (380, 400), (300, 395), (215, 345)], 7); ran = H.m([(10, 300), (130, 285), (205, 262), (222, 400), (120, 450), (20, 480)], 14); hamr = H.m([(30, 440), (100, 428), (110, 455), (40, 472)], 4)
    chan = H.m([(500, 560), (590, 530), (665, 560), (705, 700), (700, 800), (480, 815), (520, 690)], 15); chan2 = H.m([(120, 620), (200, 565), (300, 560), (330, 640), (255, 748), (120, 748)], 14); duoi = H.m([(880, 380), (960, 400), (990, 600), (930, 690), (760, 690), (760, 600), (880, 600)], 18); lua = H.m([(540, 130), (980, 130), (980, 400), (840, 340), (720, 250), (560, 300)], 16); nuoc = H.m([(20, 530), (150, 530), (160, 720), (480, 760), (700, 680), (1000, 680), (1000, 900), (20, 900)], 20); mai = H.m([(480, 340), (600, 360), (900, 380), (890, 560), (700, 560), (520, 460)], 25); cuon = H.m([(205, 350), (330, 440), (480, 440), (560, 340), (700, 300), (830, 300), (700, 380), (560, 520), (400, 580), (250, 540)], 14)
    def f(t, h=0):
        T = Truong(ruc(H.im, lambda r, g, b: (g - 185) / 50, .12 + .3 * sin(2 * t)))
        T.song(nuoc, 11 * K, .5, (.0045 / K, .002 / K), 2 * t); T.song(nuoc, 8 * K, 1.57, (.006 / K, 0), t); T.song(lua, 15 * K, 2.5, (.004 / K, .006 / K), 2 * t); T.song(cuon, 7 * K, 1.2, (.0035 / K, 0), t); T.song(duoi, 11 * K, 0, (0, .004 / K), t)
        T.xoay(mai, p(700, 470), 0, 1 + .018 * sin(t), 1 + .03 * sin(t)); T.xoay(chan, p(595, 560), 8 * sin(t) + 6 * h, ty=-22 * K * max(0, sin(t + .25))); T.xoay(chan2, p(305, 600), 9 * sin(t + .5) - 8 * h, ty=-24 * K * max(0, sin(t + .75)))
        T.xoay(dau, p(440, 360), 6 * sin(t + .1) - 15 * h, tx=-10 * K * sin(t + .35)); T.xoay(ham, p(400, 352), -3.5 - 4 * sin(2 * t) - 10 * h); T.xoay(ran, p(215, 320), 10 * sin(t + .55) + 16 * h, tx=-12 * K * sin(2 * t)); T.xoay(hamr, p(112, 430), -7 - 7 * sin(3 * t))
        return T.ve()
    return f, 420, 8, []

def nganho():
    H = Hinh(doc('chuga/linh/ngan-ho.webp'), .46, .2, le=84); p = H.p; K = H.K
    duoi = Dai(H.im, H.P([(215, 716), (165, 724), (115, 722), (68, 700), (44, 645), (58, 592), (92, 550), (106, 510), (88, 470)]), [v * K for v in (34, 34, 33, 34, 36, 36, 36, 36, 36)], .14)
    n0 = H.im * (1 - duoi.xoa)[..., None]; dau = H.m([(170, 50), (530, 50), (720, 100), (700, 330), (560, 450), (470, 500), (230, 500)], 30); ham = H.m([(245, 345), (330, 340), (400, 290), (440, 350), (440, 415), (370, 440), (350, 500), (240, 490)], 9); tai = H.m([(590, 95), (720, 100), (720, 190), (640, 185)], 9)
    c1 = H.m([(470, 740), (600, 640), (720, 680), (790, 890), (790, 1010), (580, 1010), (480, 880)], 26); c2 = H.m([(745, 760), (890, 680), (930, 880), (900, 930), (735, 930)], 20); c3 = H.m([(90, 760), (210, 690), (330, 720), (340, 850), (210, 940), (80, 970)], 24); long_ = H.m([(560, 170), (760, 190), (800, 420), (700, 520), (480, 540), (460, 440), (580, 360)], 24); rau = H.m([(200, 170), (300, 180), (300, 300), (200, 300)], 8); vai = H.m([(560, 560), (760, 480), (920, 480), (900, 720), (650, 680)], 40)
    def f(t, h=0):
        T = Truong(ruc(n0, lambda r, g, b: (g - r - 45) / 50 * (b > 200), .15 + .5 * sin(3 * t)))
        T.song(long_, 7 * K, 1.1, (.004 / K, .006 / K), 2 * t); T.xoay(vai, p(740, 620), 0, 1 + .02 * sin(t + .2), 1 + .03 * sin(t + .2)); T.xoay(c1, p(620, 680), 8 * sin(t) - 7 * h, ty=-16 * K * max(0, sin(t + .25))); T.xoay(c2, p(820, 720), -7 * sin(t) + 6 * h, ty=-14 * K * max(0, sin(t + .75))); T.xoay(c3, p(270, 715), 8 * sin(t + .5) + 8 * h)
        T.xoay(dau, p(650, 330), 4.5 * sin(t + .1) + 13 * h, tx=-12 * K * sin(t + .3)); T.xoay(ham, p(440, 318), 3.5 + 3.5 * np.cos(TAU * t) - 6 * h); T.xoay(tai, p(630, 165), 8 * sin(3 * t) + 20 * h); T.song(rau, 4 * K, 1.57, (.01 / K, 0), 3 * t)
        return chong(duoi.ve(duoi.song(.75 + .3 * h, t, .6, 1.1, cong=.15 * sin(2 * t) - .35)), T.ve())
    return f, 410, 8, []

def cocvang():
    A0 = doc('chuga/linh/coc-vang-lon.webp'); sao = np.zeros(A0.shape[:2], np.float32); sao[355:408, 150:200] = 1; sao[398:428, 850:876] = 1; A0 = chia(va(nhan(A0), cv2.GaussianBlur(sao, (0, 0), 4)))  # bo tia sao trang tri
    H = Hinh(A0, .46, .2, le=46); p = H.p; K = H.K; xu = [(H.m(ds, 1), p(*c), v, ph) for ds, c, v, ph in [([(208, 248), (225, 246), (252, 275), (248, 294), (230, 290), (208, 266)], (230, 270), 2, 0), ([(108, 430), (130, 424), (168, 452), (174, 482), (150, 488), (114, 464)], (141, 455), 1, .3), ([(806, 300), (830, 276), (864, 274), (872, 300), (850, 336), (814, 342)], (838, 308), 1, .6), ([(852, 480), (880, 456), (902, 456), (900, 474), (876, 496), (854, 496)], (877, 476), 2, .15)]]
    nen = va(H.im, np.max([m for m, *_ in xu], 0)); hong = 1 - H.doc(660, 800, 1)
    hau = H.m([(340, 430), (420, 440), (512, 470), (600, 440), (690, 430), (660, 560), (512, 590), (370, 560)], 20); bung = H.m([(390, 560), (640, 560), (680, 680), (600, 740), (430, 740), (350, 680)], 25); moi = H.m([(330, 385), (430, 375), (512, 372), (600, 375), (700, 385), (680, 480), (512, 500), (350, 480)], 13); dau = H.m([(330, 190), (690, 190), (720, 380), (690, 430), (340, 430), (310, 380)], 25)
    t1 = H.m([(205, 470), (380, 440), (400, 600), (420, 700), (320, 860), (230, 730), (200, 600)], 24); t2 = H.m([(820, 470), (650, 440), (630, 600), (610, 700), (710, 860), (800, 730), (830, 600)], 24); mat = [H.m([(x - 32, 255), (x, 246), (x + 32, 255), (x + 30, 296), (x, 304), (x - 30, 296)], 5) for x in (398, 628)]; yy = np.arange(H.h)[:, None] / K - H.le
    def f(t, h=0):
        nhay = sin(t); ep = 1 + .055 * nhay + .05 * sin(2 * t + .15) - .12 * h; T = Truong(nen); u = (t + .3) % 1; nh = max(0, 1 - abs(u - .5) / .05)
        for m, c in zip(mat, (398, 628)): T.xoay(m, p(c, 280), 0, 1, 1 - .86 * max(nh, h * .9))
        phong_ = .5 + .5 * sin(2 * t); T.xoay(hau, p(512, 510), 0, 1 + .07 * phong_, 1 + .2 * phong_); T.xoay(bung, p(512, 650), 0, 1 + .05 * sin(t + .4), 1 + .05 * sin(t + .4)); T.xoay(moi, p(512, 385), 0, 1, 1 + .1 + .1 * sin(t + .2) + .35 * h)
        T.xoay(dau, p(512, 430), 2.6 * sin(t + .2) + 7 * h, ty=-8 * K * sin(t + .05)); T.xoay(t1, p(300, 520), 6 * sin(t + .1) + 10 * h); T.xoay(t2, p(725, 520), 6 * sin(t + .1) - 10 * h); T.xoay(hong, p(512, 790), 1.6 * sin(t), 2 - ep, ep)
        ra = T.ve(); vet = np.exp(-((((np.arange(H.w)[None] / K - H.le) + .5 * yy - (t * 1900 - 250)) / 70) ** 2)); ra = ruc(ra, lambda r, g, b: vet * (r - 110) / 110, .8)
        for m, c, v, ph in xu: k = np.cos(TAU * (t * v + ph)); ra = chong(ra, dat(H.im * m[..., None], c, (c[0], c[1] + 16 * K * sin(t + ph) - 30 * K * h), 30 * sin(t + ph), np.sign(k + 1e-6) * max(.12, abs(k)), 1))
        return ra
    return f, 410, 8, []

def hoanglong():
    A0 = doc('chuga/linh/hoang-long.webp'); A0[375:465, 95:208, 3] *= (np.mgrid[375:465, 95:208][1] < 0) + 0.; H = Hinh(A0, .46, .2, le=46); p = H.p; K = H.K
    dau = H.m([(330, 10), (720, 10), (700, 250), (670, 420), (610, 560), (600, 740), (430, 740), (420, 560), (350, 420), (330, 250)], 26); ham = H.m([(425, 582), (512, 592), (605, 582), (620, 700), (512, 740), (415, 700)], 8); bt = H.m([(410, 40), (650, 40), (620, 240), (560, 280), (450, 270), (410, 170)], 16)
    b1 = H.m([(180, 180), (340, 180), (390, 300), (400, 470), (330, 520), (190, 480)], 18) * (1 - H.doc(300, 400)); b2 = H.m([(700, 180), (880, 180), (880, 480), (740, 530), (640, 470), (650, 300)], 18) * H.doc(640, 740); t1 = H.m([(30, 470), (250, 420), (340, 620), (300, 740), (440, 930), (440, 1000), (40, 1000)], 26); t2 = H.m([(1000, 470), (800, 420), (700, 600), (760, 740), (620, 930), (620, 1000), (1000, 1000)], 26); sau = H.m([(310, 700), (512, 760), (760, 660), (760, 800), (512, 850), (300, 800)], 14); rau = H.m([(430, 600), (600, 600), (600, 740), (430, 740)], 12) * H.doc(610, 720, 1)
    r1 = H.m([(30, 425), (110, 490), (170, 520), (300, 500), (410, 480), (410, 515), (300, 540), (170, 555), (80, 520), (20, 440)], 4); r2 = H.m([(610, 500), (700, 540), (800, 620), (900, 660), (960, 640), (960, 690), (880, 700), (780, 650), (690, 570), (600, 530)], 4)
    def f(t, h=0):
        T = Truong(ruc(H.im, lambda r, g, b: (r - 235) / 20 * (g - 170) / 50, .1 + .45 * sin(2 * t)))
        for m, d, ph in ((t1, 0, 0), (t2, 3.14, .5)): T.song(m, 15 * K, d, (0, .0028 / K), t + ph); T.song(m, 7 * K, 1.57, (.004 / K, .003 / K), 2 * t + ph)
        T.song(sau, 15 * K, 1.57, (.0035 / K, 0), t); T.song(r1, 9 * K, 1.57, (.005 / K, 0), 2 * t); T.song(r2, 9 * K, 1.57, (-.005 / K, 0), 2 * t)
        T.song(b1, 15 * K, 1.9, (-.006 / K, .003 / K), 2 * t); T.song(b2, 15 * K, 1.2, (.006 / K, .003 / K), 2 * t); T.song(bt, 13 * K, .2, (0, -.007 / K), 2 * t); T.song(rau, 14 * K, 0, (0, .005 / K), 2 * t)
        T.xoay(ham, p(512, 578), 0, 1, 1.1 + .14 * sin(t + .15) + .35 * h, ty=(6 + 7 * sin(t + .15)) * K); T.xoay(dau, p(512, 560), 4.5 * sin(t) + 12 * h, 1 + .02 * sin(2 * t), 1 + .03 * sin(2 * t), ty=(12 * sin(t + .3) - 20 * h) * K)
        return T.ve()
    return f, 420, 8, []

BOSS = dict(bachtuoc=tuoc, phuong=phuong, tauxanh=tauxanh, xetang=xetang, tauxanh2=tauxanh2, rongbien=rongbien, huyenquy=huyenquy, nganho=nganho, cocvang=cocvang, hoanglong=hoanglong, canhatang=nhatang)
LUA = dict(bachtuoc=(190, 110, 255), phuong=(255, 150, 40), tauxanh=(110, 225, 255), xetang=(255, 160, 60), tauxanh2=(255, 140, 50), rongbien=(90, 200, 255), huyenquy=(90, 255, 170), nganho=(130, 215, 255), cocvang=(255, 205, 70), hoanglong=(255, 190, 50), canhatang=(70, 235, 225))

def on(h, w, hat, co):
    R = np.random.default_rng(hat); g = np.zeros((h, w), np.float32)
    for k, a in ((co, 1), (co / 2, .5), (co / 4, .25)): g += a * cv2.resize(R.random((int(h / k) + 3, int(w / k) + 3)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    return (g - g.min()) / (g.max() - g.min())
def dau_(f, mau, i, hat):
    """trung don: nguoi len, chi phan loe o cho trung va tia nut toa ra, tan trong 20 khung"""
    u = i / N_DAU; h = float(np.sin(np.pi * u ** .55)) ** 1.2 * (1 - u * .25) if i else .25; im = f(i / N_DI, h); H_, W_ = im.shape[:2]; a = im[..., 3:] / 255; ys, xs = np.where(a[..., 0] > .5); R = np.random.default_rng(hat)
    cx, cy = xs.mean() - W_ * .04, ys.mean(); yy, xx = np.mgrid[0:H_, 0:W_].astype(np.float32); d = np.hypot(xx - cx, yy - cy) / W_; gx = np.arctan2(yy - cy, xx - cx); n = on(H_, W_, hat, W_ / 9)
    vong = np.exp(-((d - .05 - .55 * u) / .035) ** 2) * (1 - u); tam = np.exp(-(d / (.06 + .1 * u)) ** 2) * max(0, 1 - u * 1.7); nut = np.exp(-((n - .5) / .018) ** 2) * (d < .1 + .7 * u) * max(0, 1 - u) ** .8
    s = (vong * .6 + tam * 1.1 + nut * .9)[..., None] * a; m = np.array(mau, np.float32); q = im.copy(); q[..., :3] = np.minimum(q[..., :3] + s * (m * .75 + 255 * .25), q[..., 3:]); return q
def manh(im, hat, n=46):
    """chia hinh thanh manh vo theo o Voronoi meo canh; tra ve [(anh cat, goc x, goc y, tam, huong)]"""
    a = im[..., 3] > 40; ys, xs = np.where(a); R = np.random.default_rng(hat); i = R.integers(len(ys), size=n); tx, ty = xs[i].astype(np.float32), ys[i].astype(np.float32); h, w = a.shape; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); e = (on(h, w, hat + 1, 14) - .5) * 26
    o_ = np.argmin(np.stack([(xx + e - x) ** 2 + (yy - e - y) ** 2 for x, y in zip(tx, ty)]), 0); ra = []
    for k in range(n):
        m = (o_ == k) & a; yk, xk = np.where(m)
        if len(yk) < 12: continue
        y0, y1, x0, x1 = yk.min(), yk.max() + 1, xk.min(), xk.max() + 1; ra.append((im[y0:y1, x0:x1] * m[y0:y1, x0:x1, None], x0, y0, (xk.mean(), yk.mean()), R.uniform(-1, 1, 4)))
    return ra
LE_HA = 90
def ha_(f, mau, tep, im0, hat):
    """bi ha, 30 khung: quay quat va nut sang (dung hinh hu hong cua chu du an neu co), roi vo manh, chay canh va tan"""
    H_, W_ = im0.shape[:2]; n = on(H_, W_, hat + 9, W_ / 11); m = np.array(mau, np.float32); ra = []; A_ = []
    for t_ in tep:  # dua hinh hu hong ve cung khung: giap hop bao cua than
        q = nhan(t_); ys, xs = np.where(t_[..., 3] > 120); y2, x2 = np.where(im0[..., 3] > 120); k = min((np.percentile(x2, 97) - np.percentile(x2, 3)) / (np.percentile(xs, 97) - np.percentile(xs, 3)), (np.percentile(y2, 99) - np.percentile(y2, 1)) / (np.percentile(ys, 99) - np.percentile(ys, 1)))
        M = np.float32([[k, 0, np.median(x2) - k * np.median(xs)], [0, k, np.median(y2) - k * np.median(ys)]]); A_.append(cv2.warpAffine(q, M, (W_, H_), flags=cv2.INTER_CUBIC).clip(0, 255))
        A_[-1][..., :3] = np.minimum(A_[-1][..., :3], A_[-1][..., 3:])
    dai_ = len(A_) >= 5; V = 15; manh_ = None; R = np.random.default_rng(hat)
    for i in range(N_HA):
        if i < V:
            u = i / V; 
            if dai_: q = u * (len(A_) - 1); k = int(q); e = np.clip((q - k) * 2 - .5, 0, 1); im = A_[k] * (1 - e) + A_[min(k + 1, len(A_) - 1)] * e; im = dat(im, (W_ / 2, H_ / 2), (W_ / 2, H_ / 2 + 10 * u * u), -5 * u + 1.6 * np.sin(i * 2.3))
            elif A_ and i >= 8: im = A_[0] if i < 12 or len(A_) < 2 else A_[1]; im = dat(im, (W_ / 2, H_ / 2), (W_ / 2, H_ / 2), (i - 8) * 3, 1 + .02 * np.sin(i * 2), 1)
            else: im = f(i * 2.6 / N_DI, min(1, .35 + u * 1.1) * (.75 + .25 * np.sin(i * 1.9)))
            a = im[..., 3:] / 255; nut = np.exp(-((n - .5) / (.012 + .03 * u)) ** 2)[..., None] * u; chay = np.clip((n[..., None] - 1 + u * .9) * 3, 0, 1); q = im.copy(); q[..., :3] *= 1 - .45 * chay * (0 if dai_ else 1)
            q[..., :3] = np.minimum(q[..., :3] + nut * a * (m * .7 + 80), q[..., 3:]); ra.append(q); cuoi = q
        else:
            if manh_ is None: cuoi = np.pad(cuoi, ((LE_HA, LE_HA), (LE_HA, LE_HA), (0, 0))); n = np.pad(n, LE_HA, mode='reflect'); H_, W_ = cuoi.shape[:2]; manh_ = manh(cuoi, hat); ys, xs = np.where(cuoi[..., 3] > 60); cx, cy = xs.mean(), ys.mean()
            u = (i - V + 1) / (N_HA - V); L = np.zeros_like(cuoi)
            for anh_, x0, y0, (px, py), r in manh_:
                dx, dy = (px - cx), (py - cy); lg = (1 - (1 - u) ** 2.2) * (.55 + .35 * r[0]); nx, ny = px + dx * lg + r[1] * 30 * u, py + dy * lg - 26 * u + 105 * u * u * (.6 + .4 * r[2]); co = 1 - .55 * u * (.6 + .4 * abs(r[3])); hh, ww = anh_.shape[:2]
                sg = np.clip(u * 1.5 - .1, 0, 1); q = anh_.copy(); tan = np.clip((n[y0:y0 + hh, x0:x0 + ww] - (u - .3) * 1.5) * 7, 0, 1)[..., None]; vien = np.clip(1 - np.abs(tan - .5) * 2, 0, 1); q[..., :3] = q[..., :3] * (1 - .5 * sg) + q[..., 3:] / 255 * m * (sg * .3 + vien * .9); q[..., :3] = np.minimum(q[..., :3], q[..., 3:]); q *= tan
                L = chong(L, dat(q, (px - x0, py - y0), (nx, ny), r[3] * 200 * u, co, co, (H_, W_)))
            ra.append(L)
    return ra[:V] and [np.pad(k, ((LE_HA, LE_HA), (LE_HA, LE_HA), (0, 0))) for k in ra[:V]] + ra[V:]

def xuat(ten, khung, cot, rong, q, hop, a_q=60):
    x0, y0, x1, y1 = hop; cao = int(round((y1 - y0) * rong / (x1 - x0))); hang = -(-len(khung) // cot); S = np.zeros((cao * hang, rong * cot, 4), np.uint8)
    for i, f in enumerate(khung):
        g = cv2.resize(f[y0:y1, x0:x1], (rong, cao), interpolation=cv2.INTER_AREA if rong < x1 - x0 else cv2.INTER_LINEAR).clip(0, 255); g[..., :3] = np.minimum(g[..., :3], g[..., 3:]); g[g[..., 3] < 4] = 0
        S[i // cot * cao:i // cot * cao + cao, i % cot * rong:i % cot * rong + rong] = chia(g).round().astype(np.uint8)
    t = os.path.join(A, 'boss', f'dai-{ten}.webp'); Image.fromarray(S).save(t, quality=q, method=4, alpha_quality=a_q); return [cot, len(khung), rong, cao, os.path.getsize(t) // 1024]
def hopbao(khung, le=3):
    al = np.max([k[..., 3] for k in khung], 0) > 14; ys, xs = np.where(al.any(1))[0], np.where(al.any(0))[0]; return max(0, xs[0] - le), max(0, ys[0] - le), min(al.shape[1], xs[-1] + le), min(al.shape[0], ys[-1] + le)

TRAN = 1060 * 1024  # moi boss toi da khoang 1 MB ca ba dai
def gon(ten, meta):
    """qua tran thi thu o nho lai (khong duoi 0,78 lan) va nen lai; sua rong, cao o trong meta"""
    tep = {k: os.path.join(A, 'boss', f'dai-{ten}-{k}.webp') for k in ('di', 'dau', 'ha')}; tong = sum(os.path.getsize(t) for t in tep.values())
    if tong <= TRAN: return meta
    k = max(.78, min(.93, (TRAN / tong) ** .55))
    for n_, t in tep.items():
        cot, so, w, h = meta[n_][:4]; im = Image.open(t).convert('RGBA'); w2, h2 = int(w * k), int(h * k); S = Image.new('RGBA', (w2 * cot, h2 * -(-so // cot)))
        for i in range(so):
            o = im.crop((i % cot * w, i // cot * h, i % cot * w + w, i // cot * h + h)).convert('RGBa').resize((w2, h2), Image.LANCZOS).convert('RGBA'); S.paste(o, (i % cot * w2, i // cot * h2))
        S.save(t, quality=dict(di=52, dau=50, ha=44)[n_], method=5, alpha_quality=45); meta[n_][2:4] = [w2, h2]
    return meta
def lam(ten):
    f, rong, cot, tep = BOSS[ten](); hat = list(BOSS).index(ten) * 10 + 7; mau = LUA[ten]
    if '--thu' in sys.argv:  # bang xem thu 12 khung di, 6 khung dau, 12 khung ha
        K = [f(i / 12) for i in range(12)] + [dau_(f, mau, i, hat) for i in range(0, 18, 3)]; ha = [k[LE_HA:-LE_HA, LE_HA:-LE_HA] for k in ha_(f, mau, tep, K[0], hat)[::3]] if '--ha' in sys.argv else []; K += ha; h, w = K[0].shape[:2]; s = 1900 / w / 6
        hang = [np.hstack([cv2.resize(k[..., :3] + (1 - k[..., 3:] / 255) * np.array([60, 80, 70]), None, fx=s, fy=s, interpolation=3) for k in (K[i:i + 6] + [K[0] * 0] * 6)[:6]]) for i in range(0, len(K), 6)]; Image.fromarray(np.vstack(hang).clip(0, 255).astype(np.uint8)).save(os.environ.get('RA', '/tmp') + f'/thu-{ten}.png'); return
    di = [f(i / N_DI) for i in range(N_DI)]; dau = [dau_(f, mau, i, hat) for i in range(N_DAU)]; ha = ha_(f, mau, tep, di[0], hat)
    rong = int(rong * .84); h1 = hopbao(di); x0, y0, x1, y1 = hopbao(di + dau); e = [xuat(f'{ten}-di', di, cot, rong, 56, h1)]; tl = rong / (h1[2] - h1[0]); thongtin = {}
    for n_, kh, hp, c, le in (('dau', dau, (x0, y0, x1, y1), 5, 0), ('ha', ha, hopbao(ha), 6, LE_HA)):
        r = int(round((hp[2] - hp[0]) * tl * .8)); e.append(xuat(f'{ten}-{n_}', kh, c, r, 48 if n_ == 'ha' else 54, hp, 50)); w1 = h1[2] - h1[0]
        thongtin[n_] = [round((hp[2] - hp[0]) / w1, 4), round(((hp[0] + hp[2]) - 2 * le - (h1[0] + h1[2])) / 2 / w1, 4), round(((hp[1] + hp[3]) - 2 * le - (h1[1] + h1[3])) / 2 / w1, 4)]
    # moi dai: [cot, so khung, rong o, cao o] va do lech so voi o di: [rong so voi o di, lech x, lech y] (theo be rong o di)
    ra = {'di': e[0][:4], 'dau': e[1][:4] + thongtin['dau'], 'ha': e[2][:4] + thongtin['ha']}; ra = gon(ten, ra); print(ten, json.dumps(ra), 'KB', [os.path.getsize(os.path.join(A, 'boss', f'dai-{ten}-{k}.webp')) // 1024 for k in ('di', 'dau', 'ha')], flush=True)
if __name__ == '__main__':
    cv2.setNumThreads(1)
    for ten in [a for a in sys.argv[1:] if not a.startswith('--')] or BOSS: lam(ten)
