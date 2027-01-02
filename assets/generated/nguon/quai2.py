#!/usr/bin/env python3
# Ca sau chua (casau) va Than long lam (crongthan) tu hinh moi chu du an gui (02/01/2027), CHI DEV. Chay: python3 quai2.py [casau|crongthan]
# Nguon nen hong: mientay-khung/ca-sau-chon.webp, than-long-moi.webp (dau sao goc phai duoi bi bo).
# Hoat anh theo xuong song: moi diem anh gan (s, doc, ngang) voi duong xuong; than, duoi uon song / cuon vao duoi ra, dau chuyen cung mot khoi,
# chan cat lop rieng buoc quanh hong (co khuyu), ham duoi dop quanh ban le. Xuat cadev/lop (ban nhe) va cadevn/lop (ban net 790px), ghi so cho g/luoi.js.
import os, sys, math
import numpy as np, cv2
from PIL import Image, ImageFilter
import mientay_khung as M

N = os.path.dirname(os.path.abspath(__file__)); G = os.path.join(N, '..'); TAU = math.tau
PAD = 140; W, H = 1344 + 2 * PAD, 756 + 2 * PAD
P_ = lambda pts: np.array(pts, np.float32) + PAD

# ---------- hinh ----------
def nap(tep):
    a = np.array(Image.open(tep).convert('RGB'), np.float32); a = cv2.copyMakeBorder(a, 8, 8, 8, 8, cv2.BORDER_REPLICATE)
    f = M.tach(a)[8:-8, 8:-8]
    f[590:, 1180:] = 0                                                  # dau sao cua cong cu tao anh
    n, l, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > 20).astype(np.uint8))
    f *= np.isin(l, [i for i in range(1, n) if st[i, 4] > 300])[..., None]
    return np.pad(f, ((PAD, PAD), (PAD, PAD), (0, 0))).astype(np.float32)
def da_giac(pts, mem=2.0):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [P_(pts).astype(np.int32)], 255)
    return cv2.GaussianBlur(m, (0, 0), mem).astype(np.float32) / 255 if mem else m.astype(np.float32) / 255
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
def muot(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)

# ---------- xuong song ----------
class Xuong:
    def __init__(s, pts, buoc=4):
        p = P_(pts); d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        t = np.arange(0, d[-1], buoc); q = np.stack([np.interp(t, d, p[:, k]) for k in (0, 1)], 1)
        k = 9; q = np.pad(q, ((k, k), (0, 0)), 'reflect', reflect_type='odd'); ker = np.ones(2 * k + 1) / (2 * k + 1)
        s.p = np.stack([np.convolve(q[:, j], ker, 'valid') for j in (0, 1)], 1); s.s = t; s.T = tiep(s.p)
    vung = None                                                        # (mat na, s toi thieu): diem trong mat na khong gan vao doan duoi
    def tai(s, x, y):
        """s cua diem: trung binh mem quanh diem xuong gan nhat (x, y: mang 1 chieu)"""
        ra = np.empty(len(x), np.float32); P = s.p.astype(np.float32); S = s.s.astype(np.float32)
        for i in range(0, len(x), 60000):
            d = np.hypot(x[i:i + 60000, None] - P[:, 0], y[i:i + 60000, None] - P[:, 1])
            if s.vung is not None:
                trong = s.vung[0][y[i:i + 60000].astype(np.int32), x[i:i + 60000].astype(np.int32)] > .5
                d = d + np.where(trong[:, None] & (S[None] < s.vung[1]), 1e4, 0)
            w = np.exp(-(d - d.min(1, keepdims=True)) / 12); ra[i:i + 60000] = (w * S).sum(1) / w.sum(1)
        return ra
    def gan_s(s, xy):
        return float(s.s[np.argmin(np.hypot(*(s.p - (np.array(xy) + PAD)).T))])
def tiep(p):
    t = np.gradient(p, axis=0); return t / np.linalg.norm(t, axis=1, keepdims=True)

class Lop:
    """mot lop anh: diem mau (phong 2 lan) + toa do theo xuong"""
    def __init__(s, anh, xg, cung=None, cung_vung=None):
        s.anh = anh; m = cv2.dilate((anh[..., 3] > 1).astype(np.uint8), np.ones((3, 3), np.uint8))
        ys, xs = np.nonzero(m); o = np.array([-.25, .25], np.float32)
        s.x = (xs[:, None] + np.repeat(o, 2)[None]).ravel().astype(np.float32); s.y = (ys[:, None] + np.tile(o, 2)[None]).ravel().astype(np.float32)
        s0 = np.repeat(xg.tai(xs.astype(np.float32), ys.astype(np.float32)), 4)
        if cung is not None: s0[:] = cung                               # chan: gan cung vao mot dot xuong
        if cung_vung:                                                   # dau: ca khoi di theo mot dot
            mat, sv = cung_vung; w = np.repeat(mat[ys, xs], 4); s0 = s0 * (1 - w) + sv * w
        s.s = s0; s.xg = xg
        P = s.goc = np.stack([np.interp(s0, xg.s, xg.p[:, k]) for k in (0, 1)], 1).astype(np.float32)
        T = np.stack([np.interp(s0, xg.s, xg.T[:, k]) for k in (0, 1)], 1).astype(np.float32); T /= np.linalg.norm(T, axis=1, keepdims=True)
        dx, dy = s.x - P[:, 0], s.y - P[:, 1]
        s.a = dx * T[:, 0] + dy * T[:, 1]; s.b = -dx * T[:, 1] + dy * T[:, 0]
    def ve(s, moi, cuc=None):
        """moi: toa do xuong moi; cuc(x, y) -> (x, y) cu dong rieng truoc khi uon"""
        x, y = s.x, s.y; a, b = s.a, s.b
        if cuc:
            x, y = cuc(x, y); ex, ey = x - s.x, y - s.y
            T = np.stack([np.interp(s.s, s.xg.s, s.xg.T[:, k]) for k in (0, 1)], 1).astype(np.float32)
            a = a + ex * T[:, 0] + ey * T[:, 1]; b = b - ex * T[:, 1] + ey * T[:, 0]
        p, T = moi, tiep(moi)
        Px = np.interp(s.s, s.xg.s, p[:, 0]); Py = np.interp(s.s, s.xg.s, p[:, 1]); Tx = np.interp(s.s, s.xg.s, T[:, 0]); Ty = np.interp(s.s, s.xg.s, T[:, 1]); l = np.hypot(Tx, Ty)
        X = np.round(Px + (a * Tx - b * Ty) / l).astype(np.int32); Y = np.round(Py + (a * Ty + b * Tx) / l).astype(np.int32)
        ok = (X >= 0) & (X < W) & (Y >= 0) & (Y < H)
        mx = np.full((H, W), -9999, np.float32); my = mx.copy(); mx[Y[ok], X[ok]] = s.x[ok]; my[Y[ok], X[ok]] = s.y[ok]
        co = mx > -9000                                                 # lap lo kim
        for k in (3, 3):
            them = (~co) & (cv2.morphologyEx(co.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((k, k), np.uint8)) > 0)
            if not them.any(): break
            dx_ = cv2.dilate(np.where(co, mx - XX, -1e5).astype(np.float32), np.ones((3, 3))); dy_ = cv2.dilate(np.where(co, my - YY, -1e5).astype(np.float32), np.ones((3, 3)))
            mx[them] = (XX + dx_)[them]; my[them] = (YY + dy_)[them]; co |= them
        return cv2.remap(s.anh, mx, my, cv2.INTER_LINEAR, borderValue=0)

def xoay(x, y, tam, goc, w=1.0, dx=0.0, dy=0.0):
    """goc (do) nguoc chieu kim dong ho tren man hinh, trong so w"""
    g = -np.radians(goc) * w; co, si = np.cos(g), np.sin(g); u, v = x - (tam[0] + PAD), y - (tam[1] + PAD)
    return tam[0] + PAD + u * co - v * si + dx * w, tam[1] + PAD + u * si + v * co + dy * w

# ---------- dinh nghia hai con ----------
def uon_goc(p, i0, i1, goc):
    """xoay cong don doan xuong tu chi so i0 toi i1 (i1 co the < i0): goc[k] rad cho dot thu k ke tu i0"""
    d = 1 if i1 > i0 else -1; idx = np.arange(i0, i1 + d, d); v = np.diff(p[idx], axis=0); g = goc[1:len(idx)]
    co, si = np.cos(g), np.sin(g); v = np.stack([v[:, 0] * co - v[:, 1] * si, v[:, 0] * si + v[:, 1] * co], 1)
    p[idx[1:]] = p[idx[0]] + np.cumsum(v, axis=0)

def cat_chan(goc, ds, duoi):
    """tach chan khoi than; duoi: mat na than (phan that cua than duoi lop chan) de va lai"""
    than = goc.copy(); lop = {}
    for ten, c in ds.items():
        m = da_giac(c['da'], 0); m = cv2.GaussianBlur(cv2.dilate(m, np.ones((9, 9))), (0, 0), 2); lop[ten] = goc * m[..., None]
        cat = da_giac(c['da'], 0) > .5; rong = cv2.dilate(cat.astype(np.uint8), np.ones((15, 15))) > 0
        duoi_hong = YY > c['hong'][1] + PAD + c['giu']
        if not c.get('sau'):                                            # chan gan: va phan than nam duoi lop chan
            loi = cv2.erode(cat.astype(np.uint8), np.ones((3, 3))) > 0
            trong = loi & (duoi > .5) & duoi_hong
            rgb = np.clip(goc[..., :3] * 255 / np.maximum(goc[..., 3:], 1), 0, 255).astype(np.uint8)
            va = cv2.inpaint(rgb, cv2.dilate(trong.astype(np.uint8), np.ones((5, 5))), 9, cv2.INPAINT_TELEA).astype(np.float32) * .8
            than = np.where(trong[..., None], np.dstack([va * (goc[..., 3:] / 255), goc[..., 3:]]), than).astype(np.float32)
        than[rong & (duoi <= .5) & duoi_hong] = 0
    return than, lop

CHAN_CS = {  # da giac, hong, khuyu, pha, bien do (quat nuoc), sau than
    'sxa': dict(da=[(532,428),(598,442),(590,462),(562,480),(548,506),(512,515),(515,488),(530,460)], hong=(562,432), khuyu=(543,472), pha=.5, bd=17, sau=1, giu=0),
    'txa': dict(da=[(878,478),(938,474),(930,505),(902,550),(882,572),(852,566),(856,535),(880,505)], hong=(910,478), khuyu=(893,520), pha=0, bd=17, sau=1, giu=0),
    'sgan': dict(da=[(505,318),(562,335),(550,385),(495,445),(445,465),(425,500),(405,532),(340,524),(338,478),(380,440),(415,398),(468,385),(478,342)], hong=(520,362), khuyu=(435,430), pha=0, bd=19, giu=22),
    'tgan': dict(da=[(800,392),(862,385),(884,430),(862,456),(800,466),(775,500),(756,550),(722,596),(686,602),(655,582),(662,545),(705,522),(712,470),(738,420)], hong=(840,418), khuyu=(750,480), pha=.5, bd=19, giu=30),
}
HAM_CS = [(978,362),(1030,358),(1060,364),(1100,376),(1150,388),(1188,391),(1240,384),(1302,372),(1300,432),(1275,458),(1200,466),(1130,464),(1065,458),(1012,440),(985,400)]
CHAN_TL = {
    'txa': dict(da=[(930,545),(975,540),(1015,580),(1075,608),(1085,650),(1045,668),(985,655),(982,612),(928,590)], hong=(945,560), khuyu=(1000,600), pha=.5, bd=14, sau=1, giu=0),
    'sxa': dict(da=[(478,470),(530,480),(548,505),(575,530),(572,558),(545,565),(505,550),(488,505)], hong=(505,470), khuyu=(515,510), pha=0, bd=13, sau=1, giu=0),
    'sgan': dict(da=[(385,440),(440,440),(472,470),(455,500),(420,505),(432,540),(452,585),(445,610),(375,605),(372,545),(380,500),(362,470)], hong=(420,455), khuyu=(398,515), pha=.5, bd=13, giu=25),
    'tgan': dict(da=[(790,535),(850,530),(868,575),(845,605),(880,635),(928,665),(930,695),(900,722),(840,712),(838,670),(795,625),(730,605),(730,568),(780,560)], hong=(825,545), khuyu=(815,600), pha=0, bd=14, giu=25),
}
HAM_TL = [(1032,280),(1055,292),(1078,318),(1105,332),(1150,340),(1152,362),(1135,372),(1150,415),(1100,405),(1070,378),(1050,350),(1028,314)]

class CaSau:                                                           # ca sau dang boi (hinh chu du an chot)
    id = 'casau'; chan_cs = CHAN_CS; ham_tam = (1018, 368)
    def __init__(s):
        goc = nap(os.path.join(N, 'mientay-khung/ca-sau-chon.webp')); s.goc = goc
        x = s.xg = Xuong([(42,340),(100,308),(180,282),(260,288),(340,318),(430,340),(520,352),(640,358),(760,362),(880,370),(980,372),(1100,362),(1300,352)])
        duoi = da_giac([(420,300),(700,262),(950,300),(1000,440),(950,478),(800,488),(700,478),(610,458),(540,428),(480,402),(420,385)], 0)
        than, lop = cat_chan(goc, CHAN_CS, duoi)
        ham = da_giac(HAM_CS, 1.5); s.ham_anh = goc * ham[..., None]
        than = than * (1 - ham * muot((XX - PAD - 1042) / 35))[..., None]
        dau = (cv2.GaussianBlur(muot((XX - PAD - 940) / 90), (0, 0), 3), x.gan_s((1040, 365)))
        s.chan = {k: Lop(v, x, cung=x.gan_s(CHAN_CS[k]['hong'])) for k, v in lop.items()}
        s.than = Lop(than, x, cung_vung=dau); s.ham = Lop(s.ham_anh, x, cung_vung=dau)
    def xuong_moi(s, t, k):
        """song boi lan tu vai ve chot duoi; k: do manh khi dinh don"""
        x = s.xg; T = tiep(x.p); nt = np.stack([-T[:, 1], T[:, 0]], 1)
        A = np.interp(x.s, [x.gan_s(q) for q in ((42,340), (180,282), (340,318), (520,352), (760,362), (980,372), (1300,352))], [62, 44, 25, 10, 6, 5, 8]) * (1 + .6 * k)
        p = x.p + nt * (A * np.sin(TAU * t - TAU * (x.s[-1] - x.s) / 820))[:, None]
        p[:, 1] += 6 * math.sin(2 * TAU * t + 1)
        return p
    def ham_goc(s, t, k):  # do khep ham (do): dop nhanh mot lan moi vong
        dop = math.exp(-((t - .68) / .07) ** 2); return max(0, min(16, 16 * dop + 2.5 * (1 - math.cos(TAU * t)) + 16 * k))
    def ham_w(s, x): return muot((x - PAD - 990) / 70)

class ThanLong:
    id = 'crongthan'; chan_cs = CHAN_TL; ham_tam = (1030, 282)
    def __init__(s):
        goc = nap(os.path.join(N, 'than-long-moi.webp')); s.goc = goc
        x = s.xg = Xuong([(1060,255),(950,215),(875,235),(845,310),(860,385),(905,450),(910,515),(865,550),(795,548),(720,518),(650,458),(585,395),(505,358),(435,372),(370,408),(300,422),(220,400),(155,403),(110,440),(93,500),(112,562),(148,612),(190,655),(218,695),(232,725)], 4)
        duoi = da_giac([(330,380),(480,330),(640,380),(780,470),(870,480),(990,500),(970,565),(900,598),(820,595),(700,545),(600,450),(500,440),(430,480),(380,470)], 0)
        than, lop = cat_chan(goc, CHAN_TL, duoi)
        ham = da_giac(HAM_TL, 1.2); s.ham_anh = goc * ham[..., None]
        than = than * (1 - ham * muot((XX - PAD - 1040) / 25))[..., None]
        dau = cv2.GaussianBlur(da_giac([(760,20),(1230,20),(1230,300),(1160,420),(1050,405),(1040,335),(975,325),(930,300),(905,250),(860,215),(775,215)], 0), (0, 0), 14)
        dau = (dau, x.gan_s((920, 215)))
        s.chan = {k: Lop(v, x, cung=x.gan_s(CHAN_TL[k]['hong'])) for k, v in lop.items()}
        s.than = Lop(than, x, cung_vung=dau); s.ham = Lop(s.ham_anh, x, cung_vung=dau)
        s.i_duoi = int(x.gan_s((370, 408)) / 4)
    def xuong_moi(s, t, k):
        x = s.xg; p = x.p.copy(); L = x.s[-1]; u = x.s / L
        n = len(p) - s.i_duoi; v = np.linspace(0, 1, n)                                              # duoi cuon vao, duoi ra
        uon_goc(p, s.i_duoi, len(p) - 1, ((.2 + .09 * k) * np.sin(TAU * t - v * 2.8) + .22 * np.sin(TAU * t - 2.0) * v) * muot(v * 1.6))
        T = tiep(x.p); nt = np.stack([-T[:, 1], T[:, 0]], 1)
        A = np.interp(x.s, [0, x.gan_s((920, 215)), x.gan_s((870, 400)), x.gan_s((800, 548)), x.gan_s((585, 395)), x.gan_s((300, 422)), L], [9, 9, 10, 9, 28, 30, 26]) * (1 + .8 * k)
        return p + nt * (A * np.sin(TAU * t - TAU * x.s / 760))[:, None]
    def ham_goc(s, t, k): return max(-5, min(19, 10 * math.sin(TAU * t * 2 - 1) + 6 + 12 * k))
    def ham_w(s, x): return muot((x - PAD - 1032) / 40)
    def phu(s, x, y, t, k):  # rau, bom bay
        gx, gy = x - PAD, y - PAD
        w = muot((860 - gx) / 110) * muot((305 - gy) / 30) * muot((gy - 90) / 50) * muot((gx - 700) / 40)      # bom va rau trai
        y2 = y + w * 11 * np.sin(2 * TAU * t + gx / 34); x2 = x + w * 5 * np.sin(2 * TAU * t + gy / 30)
        w = muot((gx - 1120) / 25) * muot((265 - gy) / 60) * muot((gy - 100) / 20)                            # rau phai
        x2 = x2 + w * 12 * np.sin(2 * TAU * t + gy / 30)
        w = muot((900 - gx) / 60) * muot((215 - gy) / 50)                                                     # chop bom tren
        return x2, y2 + w * 6 * np.sin(2 * TAU * t * 2 + gx / 22)

def chan_cu_dong(c, t, k, nhip):
    ph = TAU * (t * nhip + c['pha']); goc = c['bd'] * math.sin(ph) * (1 + .5 * k); co = max(0, math.cos(ph))     # co: pha nhac chan dua toi
    hx_, hy_ = c['hong']; kx, ky = c['khuyu']
    def f(x, y):
        d = (x - PAD - hx_) * (kx - hx_) + (y - PAD - hy_) * (ky - hy_); d = d / ((kx - hx_) ** 2 + (ky - hy_) ** 2)
        x, y = xoay(x, y, c['khuyu'], -(16 * co + 10 * k * math.sin(3 * ph)), muot((d - .75) / .5))                 # khuyu gap
        return xoay(x, y, c['hong'], goc, muot(d / .75), 0, -14 * co)
    return f

def khung(r, t, k=0.0, nhip=2):
    p = r.xuong_moi(t, k); phu = getattr(r, 'phu', None)
    cuc = (lambda x, y: phu(x, y, t, k)) if phu else None
    g = r.ham_goc(t, k)
    def cuc_ham(x, y):
        if phu: x, y = phu(x, y, t, k)
        cx = r.ham_tam
        return xoay(x, y, cx, g, r.ham_w(x))
    f = np.zeros((H, W, 4), np.float32)
    ve = lambda n: r.chan[n].ve(p, chan_cu_dong(r.chan_cs[n], t, k, nhip))
    for n, c in r.chan_cs.items():
        if c.get('sau'): f = M.tren(f, ve(n) * np.array([.82, .82, .85, 1], np.float32))
    f = M.tren(f, r.than.ve(p, cuc))
    f = M.tren(f, r.ham.ve(p, cuc_ham))
    for n, c in r.chan_cs.items():
        if not c.get('sau'): f = M.tren(f, ve(n))
    return f

# ---------- trung don, ha (khung lam viec vuong S) ----------
S = 900; TL = .56  # thu tu khung nguon -> S
def dat_S(f):
    Mx = np.float32([[TL, 0, S / 2 - TL * W / 2], [0, TL, S / 2 - TL * H / 2]])
    return cv2.warpAffine(f, Mx, (S, S), flags=cv2.INTER_AREA if TL > .9 else cv2.INTER_LINEAR, borderValue=0)
def dung_S():
    M.K = S; M.YY, M.XX = np.mgrid[0:S, 0:S].astype(np.float32)
def bung(cx, cy, v, n, seed, r=120, nang=60): return [(x, y, rr * 2, a) for x, y, rr, a in M.bung(cx, cy, v, n, seed, r * 2.2, nang * 2)]
def hop(f): return M.hop(f)
def trung(r):
    dung_S(); ra = []
    for i in range(M.NH):
        v = i / (M.NH - 1); giat = math.exp(-v * 3.2) * math.sin(v * 17); manh = math.sin(math.pi * min(1, v * 1.5)) * (1 - v)
        f = dat_S(khung(r, (v * 1.0) % 1, manh, 3))
        if i == 0: h = hop(f); cx, cy = (h[0] + h[2]) / 2, (h[1] + h[3]) / 2
        f = M.bien(f, goc=-8 * giat, sx=1 - .07 * manh, sy=1 + .07 * manh, dx=-36 * manh + 12 * giat, dy=9 * giat, tam=(cx, cy))
        f = M.nhuom(f, (255, 246, 225), .85 * max(0, 1 - v * 5)); f = M.nhuom(f, (255, 60, 40), .35 * manh)
        if i < M.NH - 2:
            w = min(1, v * 1.25); f = M.tren(f, M.hat(bung(cx + 90, cy, w, 26, 5), (255, 236, 170))); f = M.tren(f, M.hat(bung(cx, cy + 60, w, 18, 9, 100, 90), (190, 230, 255)))
        ra.append(f.astype(np.float32))
    return ra
def ha(r):
    dung_S(); ra = []; VO = 17; R = np.random.default_rng(11); cuoi = None
    for i in range(VO):
        v = i / VO; s = math.sin(v * TAU * 2.5)
        f = dat_S(khung(r, (v * 1.6) % 1, .4 + math.sin(math.pi * v), 4))
        if i == 0:
            h = hop(f); cx, cy = (h[0] + h[2]) / 2, (h[1] + h[3]) / 2; tam = [(R.uniform(h[0], h[2]), R.uniform(h[1], h[3])) for _ in range(34)]
            nhan = np.argmin(np.stack([(M.XX - x) ** 2 + (M.YY - y) ** 2 for x, y in tam]), 0)
        f = M.bien(f, goc=11 * s * (1 - v * .3) - 20 * v, sx=1 + .06 * math.sin(math.pi * v), sy=1 + .06 * math.sin(math.pi * v), dy=-22 * math.sin(math.pi * v), tam=(cx, cy))
        f = M.nhuom(f, (255, 246, 225), max(.75 * max(0, 1 - v * 6), max(0, (v - .75) * 3.6)))
        if i < 10: f = M.tren(f, M.hat(bung(cx, cy, i / 10, 28, 3), (255, 226, 150)))
        cuoi = f.astype(np.float32); ra.append(cuoi)
    manh_ds = []
    for j, (x, y) in enumerate(tam):
        m = cuoi * (nhan == j)[..., None]
        if m[..., 3].any(): manh_ds.append((j, x, y, m))
    for i in range(VO, M.NZ):
        v = (i - VO) / (M.NZ - 1 - VO); f = np.zeros((S, S, 4), np.float32)
        for j, x, y, m in manh_ds:
            d = max(1.0, math.hypot(x - cx, y - cy)); bay = 170 * (1 - (1 - v) ** 2)
            f = M.tren(f, M.bien(m, goc=(j % 7 - 3) * 45 * v, sx=1 - .55 * v, sy=1 - .55 * v, dx=(x - cx) / d * bay, dy=(y - cy) / d * bay + 140 * v * v, tam=(x, y)) * max(0, 1 - v) ** 1.1)
        f = M.tren(f, M.hat(bung(cx, cy, min(.999, v), 44, 21, 150, 70), (200, 235, 255)))
        if v < .4: f = M.tren(f, M.hat([(cx, cy, 100 * (1 - v / .4), .75 * (1 - v / .4))], (255, 250, 230)))
        ra.append(f.astype(np.float32))
    ra[-1] = np.zeros((S, S, 4), np.float32)
    return ra

# ---------- xuat ----------
def hop_chung(ds, le=3):
    u = np.max(np.stack([f[..., 3] for f in ds]), 0); ys, xs = np.nonzero(u > 10)
    return max(0, xs.min() - le), max(0, ys.min() - le), min(u.shape[1], xs.max() + 1 + le), min(u.shape[0], ys.max() + 1 + le)
def dai(thu, ten, ds, cot, bb, rong, tran, net=False):
    w = min(rong, bb[2] - bb[0]) // 2 * 2; h = round(w * (bb[3] - bb[1]) / (bb[2] - bb[0]) / 2) * 2
    o = Image.new('RGBA', (w * cot, h * math.ceil(len(ds) / cot)), (0, 0, 0, 0))
    for i, f in enumerate(ds):
        im = M.thuong(f[bb[1]:bb[3], bb[0]:bb[2]]).convert('RGBa').resize((w, h), Image.LANCZOS)
        if net: im = im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=55, threshold=1))
        o.paste(im.convert('RGBA'), (i % cot * w, i // cot * h))
    p = os.path.join(G, thu, 'lop', ten + '.webp')
    for q in (78, 70, 62, 54, 46):
        o.save(p, 'WEBP', quality=q, alpha_quality=70, method=4)
        if os.path.getsize(p) <= tran * 1000: break
    print('  ', thu, ten, (w, h), os.path.getsize(p) // 1000, 'KB', flush=True)

def so(bb, upp, goc):  # goc: diem anh (khung lam viec) ung voi tam con
    return [round(float((bb[0] - goc[0]) * upp), 2), round(float((bb[1] - goc[1]) * upp), 2), round(float((bb[2] - bb[0]) * upp), 2), round(float((bb[3] - bb[1]) * upp), 2)]
def bong(ds, mo): return [np.dstack([np.zeros(f.shape[:2] + (3,), np.float32), cv2.GaussianBlur(f[..., 3], (0, 0), mo)]).astype(np.float32) for f in ds]

def khop_vong(a):
    """tim ti le va goc de than rong moi phu dung cac vong trung dan LU_VONG (giu nguyen trong game)"""
    VONG = [(68,-57,23),(56,23,23),(-64,23,23),(12,19,23),(-12,-25,23),(76,-17,21),(-52,-17,19),(-100,27,15)]
    m = cv2.resize((a > 90).astype(np.float32), None, fx=.25, fy=.25); gy, gx = np.mgrid[0:m.shape[0], 0:m.shape[1]] * 4.0; tot = None
    for upp in np.arange(.19, .25, .004):
        for tx in np.arange(500, 1000, 12):
            for ty in np.arange(250, 750, 12):
                d = sum(float(m[(gx[::1] - tx - x / upp) ** 2 + (gy - ty - y / upp) ** 2 < (r / upp) ** 2].mean()) for x, y, r in VONG)
                if tot is None or d > tot[0]: tot = (d, upp, tx, ty)
    print('khop vong trung dan: phu %.0f%%' % (tot[0] / len(VONG) * 100), 'upp %.3f goc' % tot[1], tot[2:]); return tot[1], (tot[2], tot[3])

def xuat(id_):
    r = CaSau() if id_ == 'casau' else ThanLong()
    v = [khung(r, i / M.NV) for i in range(M.NV)]; bv = hop_chung(v)
    if id_ == 'casau':
        h0 = hop(r.goc); upp = 136 / (h0[2] - h0[0]); goc = ((bv[0] + bv[2]) / 2, (h0[1] + h0[3]) / 2)
    else: upp, goc = khop_vong(r.goc[..., 3])
    ten_v = id_ if id_ == 'casau' else id_ + 'v'; kq = {ten_v: [M.NV, 8] + so(bv, upp, goc)}
    dai('cadev', ten_v, v, 8, bv, 360, 700 if id_ == 'casau' else 800)
    dai('cadevn', ten_v, v, 8, bv, 790, 2400, True)
    if id_ == 'casau':
        dai('cadev', 'casaub', bong(v, 14), 8, bv, 90, 60)
    else:
        b = [khung(r, i / 30) for i in range(30)]; bb = hop_chung(b); kq['crongthan'] = [30, 5] + so(bb, upp, goc)
        dai('cadev', 'crongthan', b, 5, bb, 340, 700); dai('cadev', 'crongthanb', bong(b, 14), 5, bb, 130, 100)
    for duoi, ds in (('h', trung(r)), ('z', ha(r))):
        bd = hop_chung(ds)
        g2 = (TL * (goc[0] - W / 2) + S / 2, TL * (goc[1] - H / 2) + S / 2); kq[id_ + duoi] = [len(ds), 6] + so(bd, upp / TL, g2)
        dai('cadev', id_ + duoi, ds, 6, bd, 300, 450); dai('cadevn', id_ + duoi, ds, 6, bd, 560, 900 if duoi == 'h' else 1100, True)
    for k, x in kq.items(): print("SO %s: [%s]," % (k, ', '.join(map(str, x))))

# ---------- cho hinh dai dien ban (phong_chude.py) ----------
def khung_ban():
    """48 khung boi va ham don(v) cua ca sau, nen trong, RGBA nhan truoc"""
    r = CaSau(); v = [khung(r, i / M.NV) for i in range(M.NV)]; bb = hop_chung(v)
    cat = lambda f: M.thuong(f[bb[1]:bb[3], bb[0]:bb[2]])
    return [cat(f) for f in v], lambda u: cat(khung(r, u % 1, math.sin(math.pi * u), 3))

if __name__ == '__main__':
    for t in sys.argv[1:] or ['casau', 'crongthan']: xuat(t)
