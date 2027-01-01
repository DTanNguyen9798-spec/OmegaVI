#!/usr/bin/env python3
"""Nen Boss Lon: ghep 5 chu de tu hinh DA CO trong kho (khong dich vu ngoai). Chay o goc kho:
   python3 assets/generated/nguon/nen_boss.py [thu-muc-ra]   (mac dinh assets/generated/boss)
Ra: nen-<bien|lua|tran|tuyet|vang>-<doc|ngang>.webp, suong.webp (may/khoi/suong lat lien mep), tia.webp (chum sang)."""
import sys, os
import numpy as np, cv2
G = 'assets/generated/'; RA = sys.argv[1] if len(sys.argv) > 1 else G + 'boss'
CO = {'doc': (900, 1600), 'ngang': (1600, 900)}
rng = np.random.default_rng(7)

def doc(p):
    im = cv2.imread(G + p, cv2.IMREAD_COLOR); assert im is not None, p
    return im[:, :, ::-1].astype(np.float32) / 255
def hx(s): return np.array([int(s[i:i+2], 16) for i in (1, 3, 5)], np.float32) / 255
def co(im, w, h): return cv2.resize(im, (int(w), int(h)), interpolation=cv2.INTER_AREA if w < im.shape[1] else cv2.INTER_CUBIC).clip(0, 1)
def mo(im, r): return cv2.GaussianBlur(im, (0, 0), r)
def lum(im): return im @ np.array([.3, .59, .11], np.float32)
def man(a, b): return 1 - (1 - a) * (1 - b.clip(0, 1))               # screen
def tron(a, b, m): return a + (b - a) * (m[..., None] if m.ndim == 2 else m)
def bac(x, a, b): t = ((x - a) / (b - a)).clip(0, 1); return t * t * (3 - 2 * t)
def luoi(W, H): y, x = np.mgrid[0:H, 0:W].astype(np.float32); return x / W, y / H
def dai(l, ds):                                                      # gradient map: [(vi tri, mau)]
    p = [d[0] for d in ds]; c = np.stack([hx(d[1]) for d in ds]); return np.stack([np.interp(l, p, c[:, i]) for i in range(3)], -1).astype(np.float32)
def nhieu(W, H, o, sau=6, kx=1, lap=False):                          # nhieu fbm 0..1; lap: lien mep ngang
    r = np.zeros((H, W), np.float32); a = 1; t = 0
    for i in range(sau):
        nx, ny = max(2, round(W / (o * kx))), max(2, round(H / o)); g = rng.random((ny + 3, nx), dtype=np.float32); g = np.concatenate([g, g[:, :3]], 1) if lap else rng.random((ny + 3, nx + 3), dtype=np.float32)
        x = np.arange(W, dtype=np.float32) * nx / W; y = np.arange(H, dtype=np.float32) * ny / H
        r += a * cv2.remap(g, np.tile(x, (H, 1)), np.tile(y[:, None], (1, W)), cv2.INTER_LINEAR) if not lap else a * cv2.remap(g, np.tile(x, (H, 1)), np.tile(y[:, None], (1, W)), cv2.INTER_LINEAR)
        t += a; a *= .55; o = max(2, o / 2)
    r /= t; return ((r - .5) * 1.9 + .5).clip(0, 1)
def quang(W, H, x, y, rx, ry, mau, a=1, mu=2.):                       # quang sang elip, x y theo ti le
    X, Y = luoi(W, H); d = np.sqrt(((X - x) * W / rx) ** 2 + ((Y - y) * H / ry) ** 2); return ((1 - d).clip(0, 1) ** mu * a)[..., None] * hx(mau)
def phep(src, W, H, yh, rongxa=.36, rongan=1.25, v0=0., v1=1.):       # dua mat san nhin tu tren thanh mat dat phoi canh tu yh xuong day
    h, w = src.shape[:2]; a = np.float32([[0, v0*h], [w, v0*h], [w, v1*h], [0, v1*h]]); yt = yh * H
    b = np.float32([[W*(.5-rongan*rongxa*1.45), yt], [W*(.5+rongan*rongxa*1.45), yt], [W*(.5+rongan*1.5), H*1.02], [W*(.5-rongan*1.5), H*1.02]])
    return cv2.warpPerspective(src, cv2.getPerspectiveTransform(a, b), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101).clip(0, 1)
def da_ngoai():                                                      # cat hai cum da khoi anh rongbien (GrabCut), tra ve mat na 960x960
    im = (doc('rongbien/lop/nen.webp') * 255).astype(np.uint8)[:, :, ::-1].copy(); m = np.zeros((960, 960), np.uint8)
    for hop in ((35, 232, 300, 500), (618, 232, 318, 480)):
        mm = np.zeros((960, 960), np.uint8); cv2.grabCut(im, mm, hop, np.zeros((1, 65)), np.zeros((1, 65)), 7, cv2.GC_INIT_WITH_RECT); m |= np.uint8((mm == 1) | (mm == 3))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); return mo(m.astype(np.float32), 1.1)
BIEN = doc('rongbien/lop/nen.webp'); DA = da_ngoai()
def _xoatrang():                                                     # xoa mat trang goc (bi keo meo khi dat khung), moi chu de tu ve lai
    m = np.zeros((960, 960), np.uint8); cv2.circle(m, (480, 242), 66, 255, -1); i = cv2.inpaint((BIEN * 255).astype(np.uint8), m, 9, cv2.INPAINT_TELEA).astype(np.float32) / 255; k = mo(m.astype(np.float32) / 255, 8); return tron(BIEN, mo(i, 7), k)
BIEN = _xoatrang()
def nui_xa(W, H, yh, cao, hat, giua=0., o=.30):                       # day nui rang cua; giua: nang dinh o tam. Tra ve mat na va do sau duoi dinh
    g = np.random.default_rng(hat); x = np.arange(W) / max(W, H); h = np.zeros(W); a = 1.; b = o
    for i in range(7):
        k = g.random(int(1 / b) + 4); u = x / b + g.random(); j = u.astype(int); f = u - j; h += a * (k[j] * (1 - f) + k[j + 1] * f); a *= .47; b /= 2.05
    h = (h - h.min()) / np.ptp(h); h = .25 + .75 * h; h *= 1 + giua * np.exp(-((np.arange(W) / W - .5) / .16) ** 2) - giua * .35; h = h / h.max(); d = (yh - cao * h).astype(np.float32); _, Y = luoi(W, H)
    return bac(Y, d[None], d[None] + .0025) * (Y < yh + .006), Y - d[None]
def khung_bien(W, H):                                                # dat anh bien dem vao khung: troi, da, mat nuoc; chan troi o ~.60
    if H > W: sx, sy, x0, y0 = W * 1.24, H * 1.06, .5, .0
    else: sx, sy, x0, y0 = W * 1.0, H * 1.18, .5, .06
    lx = int((sx - W) * x0); ly = int((sy - H) * y0 / .18 * .3) if W > H else 0
    f = lambda a: co(a, sx, sy)[ly:ly+H, lx:lx+W]
    return f(BIEN), f(DA), (.52 * sy + 16 - ly) / H, lambda u, v: ((u / 960 * sx - lx) / W, (v / 960 * sy - ly) / H)
def trang(im, W, H, x, y, r, mau, sang):                              # mat trang / mat troi tron, giu van cua trang that
    R = int(r)
    yy, xx = np.mgrid[-R:R, -R:R]; q = np.sqrt(xx**2 + yy**2) / R; m = bac(q, 1., .965); cx, cy = int(x * W), int(y * H); K = np.zeros((H, W, 3), np.float32); M = np.zeros((H, W), np.float32)
    k = (.72 + .5 * nhieu(2*R, 2*R, R * .7, 4)).clip(0, 1.15) * (1 - .25 * q.clip(0, 1) ** 3)
    ya, xa = max(0, cy-R), max(0, cx-R); yb, xb = min(H, cy+R), min(W, cx+R); s = (slice(ya-cy+R, yb-cy+R), slice(xa-cx+R, xb-cx+R)); K[ya:yb, xa:xb] = (k[..., None] * hx(mau))[s]; M[ya:yb, xa:xb] = m[s]
    im = man(im, quang(W, H, x, y, r * 5.2, r * 5.2, sang, .6, 2.6)); return tron(im, K.clip(0, 1), M)
def may(im, W, H, yc, day_, mau, a, o=None, nguong=(.46, .8), kx=2.6): # dai may / khoi quanh do cao yc
    X, Y = luoi(W, H); n = bac(nhieu(W, H, o or min(W, H) * .34, 6, kx), *nguong); m = n * np.exp(-((Y - yc) / day_) ** 2) * a; return tron(im, hx(mau) * (.75 + .5 * nhieu(W, H, 60, 4))[..., None], m.clip(0, 1))
def khoi_cot(im, W, H, x, yh, cao, rong, mau, sang, a=.9):             # cot khoi chay boc len tu chan troi, than sang do
    X, Y = luoi(W, H); u = ((yh - Y) / cao).clip(0, 1); tam = x + .05 * u ** 1.4 * np.sin(x * 40) + (nhieu(W, H, 90, 4) - .5) * .09 * u; w = rong * (.22 + u * 1.05)
    m = np.exp(-((X - tam) / w) ** 2 * 2.2) * bac(nhieu(W, H, 120, 6), .22, .62) * (1 - bac(u, .55, 1)) * (Y < yh + .012); im = tron(im, hx(mau) * (.5 + .9 * nhieu(W, H, 46, 4))[..., None], (m * a).clip(0, 1))
    return man(im, quang(W, H, x, yh, rong * W * 1.5, cao * H * .5, sang, .95, 2.2))
def dan_fx(im, tep, luoi_, o, W, H, x, y, c, a=1., xoay=0):            # dan mot khung hieu ung nen den (cong sang)
    s = doc(tep); h, w = s.shape[0] // luoi_[1], s.shape[1] // luoi_[0]; f = s[o[1]*h+4:(o[1]+1)*h-4, o[0]*w+4:(o[0]+1)*w-4]; c = int(c); f = co(f, c, c * h / w); hh = f.shape[0]
    yy, xx = np.mgrid[-1:1:hh*1j, -1:1:c*1j]; f = f * bac(np.sqrt(xx**2 + yy**2), 1., .72)[..., None] * a; K = np.zeros_like(im); cx, cy = int(x*W - c/2), int(y*H - hh/2)
    ya, xa, yb, xb = max(0, cy), max(0, cx), min(H, cy+hh), min(W, cx+c); K[ya:yb, xa:xb] = f[ya-cy:yb-cy, xa-cx:xb-cx]; return man(im, K)
def hoan(im, W, H, toi=.30, tam=.40, ria=.62, chan=.55):               # lam toi vung giua nhe cho boss noi, toi ria, toi chan (cho sung), bloom, hat
    X, Y = luoi(W, H); hl = (im - .62).clip(0, 1); im = man(im, mo(hl, min(W, H) * .022) * .9)
    d = np.sqrt(((X - .5) / .40) ** 2 + ((Y - tam) / .25) ** 2); im = im * (1 - toi * (1 - bac(d, .35, 1.2)))[..., None]
    v = bac(np.sqrt(((X - .5) / .72) ** 2 + ((Y - .48) / .74) ** 2), .62, 1.12); im = im * (1 - ria * v)[..., None]
    im = im * (1 - chan * bac(Y, .80, 1.02))[..., None] * (1 - .5 * bac(Y, .09, 0.))[..., None]
    im = (im - .5) * 1.06 + .5 + rng.normal(0, .006, im.shape[:2])[..., None]; return im.clip(0, 1).astype(np.float32)
def nang_da(rock, l, mau, ven):                                       # to da theo bang mau + vien sang canh tren
    return man(dai(l, mau), (cv2.Sobel(mo(rock, 1.5), cv2.CV_32F, 0, 1, ksize=3).clip(0, 1) * .9)[..., None] * hx(ven))

def bien(W, H):
    X, Y = luoi(W, H); doc_ = H > W
    s = doc('cadev/lop/nen_bangcuc_%s.webp' % ('doc' if doc_ else 'ngang')); s = s[:int(s.shape[0]*.9), :int(s.shape[1]*.93)]  # bo dau sao goc phai duoi
    im = co(s, W, H); im = dai((lum(im) * 1.06).clip(0, 1), [(0, '#020a1a'), (.18, '#04304f'), (.42, '#0a7396'), (.7, '#58cbd8'), (1, '#e4fff8')]) * .8 + im * .2
    b, r, yh, _ = khung_bien(W, H); yf = .70 if doc_ else .66
    # rang da ngam xa, mo dan trong nuoc
    for k, (dx, ty, a, mau) in enumerate([(.10, .80, .62, '#0c5a78'), (-.0, 1.0, .97, '#03141f')]):
        M = np.float32([[ty, 0, W*(.5 - .5*ty) + W*dx*0], [0, ty * 1.08, H * (yf + .10) - ty * 1.08 * H * (.80 if doc_ else .80)]]); rr = cv2.warpAffine(r, M, (W, H)); bb = cv2.warpAffine(b, M, (W, H)); l = (lum(bb) * 1.5).clip(0, 1)
        if k == 0: rr = rr[:, ::-1]; l = l[:, ::-1]
        da = dai(l, [(0, mau), (.25, '#0a4a60'), (.55, '#2a8f96'), (1, '#b8f4e0')]) if k else dai(l, [(0, '#0b5570'), (.5, '#1f86a0'), (1, '#4fb5c4')]); im = tron(im, da, rr * a)
    # day bien: bo xuong khong lo va xac thuyen, dung phoi canh
    nen = doc('canhd/lop/sanquai_nenngang.webp'); g = phep(nen, W, H, yf, .34, .62 if doc_ else .42, .0, 1.); g = dai(lum(g), [(0, '#010c16'), (.3, '#06364a'), (.6, '#2f8b8a'), (1, '#d8f4d0')]) * .45 + g * np.array([.6, .95, 1.1], np.float32) * .62
    can = nhieu(W, H, 130, 5); mep = yf + .05 * (can - .5) + .03 * np.sin(X * 9); g = tron(g, np.broadcast_to(hx('#0d5d78'), g.shape), (1 - bac(Y, mep, mep + .17)) * .8); im = tron(im, g, bac(Y, mep - .006, mep + .012))
    # anh luoi song nuoc tren day
    ca = doc('cadev/lop/nen_mientay_ngang.webp')[:680, :1200]; cc = phep(ca, W, H, yf, .34, .6); cc = bac(lum(cc), .42, .9); im = man(im, (cc * bac(Y, mep, mep + .1) * .34)[..., None] * hx('#8ff5ff'))
    im = man(im, quang(W, H, .30, -.05, W * .95, H * .85, '#4fd8e8', .34, 1.6)); im = may(im, W, H, yf - .01, .06, '#2a93ac', .55)
    return hoan(im, W, H, .34, .40)
def lua(W, H):
    b, r, yh, P = khung_bien(W, H); X, Y = luoi(W, H); l = lum(b); doc_ = H > W
    nuoc = bac(Y, yh - .004, yh + .01); n = nhieu(W, H, min(W, H) * .5, 6, 2.2)
    troi = dai((.20 + .62 * Y / yh * .8 + (n - .5) * .55).clip(0, 1), [(0, '#0d0206'), (.3, '#3a0708'), (.55, '#8c1d08'), (.8, '#e8590c'), (1, '#ffc45a')])
    im = man(troi, dai((l * 1.25).clip(0, 1), [(0, '#000000'), (.35, '#5a1404'), (.7, '#ff7a1c'), (1, '#ffe7a0')]) * (1 - nuoc)[..., None])
    sx, sy = .5, .30 if doc_ else .30; im = trang(im, W, H, sx, sy, min(W, H) * (.17 if doc_ else .155), '#ffb03a', '#ff6a10'); im = may(im, W, H, sy + .05, .03, '#4a0c08', .9, 150, (.4, .7), 4)
    # hai lop nui lua xa
    for cao, hat, gi, c0, c1 in ((.19, 3, .9, '#5a1408', '#c2410c'), (.10, 8, 0., '#1c0505', '#6e1a08')):
        M, sau = nui_xa(W, H, yh, cao, hat, gi); im = tron(im, dai(((Y - yh + cao) / cao).clip(0, 1) * .9 + (nhieu(W, H, 40, 4) - .5) * .35, [(0, c0), (1, c1)]), M); im = man(im, (M * bac(sau, .010, .0))[..., None] * hx('#ff7a20') * .55)
    im = man(im, quang(W, H, .5, yh, W * .8, H * .09, '#ff8a24', .95, 1.6))
    # ho dung nham: mang den nut nang phoi canh + song nuoc that doi mau
    nut = doc('canhd/lop/bangcuc_nenngang.webp')[60:1290, 60:2190]; nl = lum(nut); nl = (nl - mo(nl, 30)) * 3.2; vet = phep(np.repeat(nl[..., None].clip(0, 1), 3, 2), W, H, yh, .3, .85 if doc_ else .55)[..., 0]
    xa = bac(Y, 1.02, yh); lav = (l * 1.5 * .9 + bac(vet, .22, .8) * .95 + bac(nhieu(W, H, 60, 5, 3.5), .55, .85) * .55 + xa * .30).clip(0, 1)
    ho = dai(lav, [(0, '#120204'), (.22, '#3d0805'), (.45, '#a82405'), (.68, '#ff7410'), (.88, '#ffc64a'), (1, '#fff3c0')]); im = tron(im, ho, nuoc * (1 - 0 * r))
    im = tron(im, nang_da(r, (l * 1.35).clip(0, 1), [(0, '#0b0203'), (.25, '#2c0806'), (.5, '#7a1c08'), (.8, '#e8641a'), (1, '#ffd890')], '#ff8a2a'), r)
    im = man(im, (bac(Y, yh + .17, yh + .02) * bac(Y, yh - .22, yh) * r * (.15 + 2.2 * l).clip(0, 1))[..., None] * hx('#ff5a10') * .8)
    for x, k in ((P(0, 0)[0] + .0, 1.), (1.02, .9)): im = khoi_cot(im, W, H, .06 if k == 1. else .95, yh + .02, .55, .16, '#2b0a0a', '#ff6a14', .6)
    im = dan_fx(im, 'boss/hieu-ung-no-lua-01.webp', (4, 2), (3, 0), W, H, .5, yh - .185, min(W, H) * .36, .9)
    return hoan(im, W, H, .22, .44)
def tran(W, H):
    b, r, yh, P = khung_bien(W, H); X, Y = luoi(W, H); l = lum(b); doc_ = H > W; n = nhieu(W, H, min(W, H) * .55, 7, 2.4)
    im = dai((.14 + .66 * (Y / yh) ** 1.7 + (n - .5) * .62).clip(0, 1), [(0, '#0b1018'), (.3, '#232b36'), (.52, '#574a47'), (.74, '#c06a2c'), (1, '#ffd28a')])
    im = man(im, dai((l * 1.1).clip(0, 1), [(0, '#000000'), (.4, '#2b3b4a'), (.8, '#9fb8c8'), (1, '#ffffff')]) * (bac(Y, yh, yh - .06))[..., None] * .8)
    im = man(im, quang(W, H, .58, yh - .01, W * .75, H * .34, '#ff8a30', 1., 1.5))
    # nui xa + cac cot khoi chay
    for cao, hat, c0, c1 in ((.15, 21, '#3a3436', '#c2672c'), (.07, 5, '#151417', '#5a3424')):
        M, sau = nui_xa(W, H, yh, cao, hat); im = tron(im, dai(((Y - yh + cao) / cao).clip(0, 1), [(0, c0), (1, c1)]), M * .96)
    for x, c, w in ((.24, .46, .11), (.73, .55, .13), (.47, .26, .05)): im = khoi_cot(im, W, H, x, yh + .004, c, w, '#17171c', '#ff7a20', .88)
    for x, k, o in ((.24, .30, (3, 0)), (.73, .36, (0, 1)), (.47, .15, (3, 0))): im = dan_fx(im, 'boss/hieu-ung-no-lua-01.webp', (4, 2), o, W, H, x, yh - .015, min(W, H) * k, .95)
    for x0, g0 in ((.10, .30), (.90, -.34), (.36, -.16)):                 # den roi quet troi
        u = (yh - Y).clip(0, 1); d = np.abs(X - x0 - g0 * u * 1.5) * W / (min(W, H) * (.014 + .16 * u)); im = man(im, (np.exp(-d ** 2 * 1.6) * bac(u, yh * 1.02, .05) * (Y < yh) * .5)[..., None] * hx('#ffe2b0'))
    # mat dat: phao dai thiet giap phoi canh, am do boi lua
    nen = doc('thietgiap/lop/nenngang.webp')[150:1000, 230:1690]; g = phep(nen, W, H, yh, .32, .80 if doc_ else .50, .0, 1.); gl = lum(g); g = g * np.array([.62, .55, .52], np.float32) * (.55 + .9 * (gl[..., None])) ; g = man(g, (bac(Y, yh + .20, yh) * .55)[..., None] * hx('#b8551c') * (.4 + gl[..., None]))
    vung = bac(nhieu(W, H, 130, 4, 3.2), .60, .72) * bac(Y, yh + .03, yh + .12); g = tron(g, man(dai((Y * .2).clip(0, 1), [(0, '#1a1210'), (1, '#2a1a14')]), troi_nguoc(im, yh) * .75), vung * .8)   # vung nuoc mua phan chieu troi lua
    im = tron(im, g, bac(Y, yh - .002, yh + .006))
    im = tron(im, nang_da(r, (l * 1.25).clip(0, 1), [(0, '#07080b'), (.3, '#1e1e22'), (.55, '#55453c'), (.85, '#c08a5a'), (1, '#ffe0b0')], '#ff9a4a'), r * bac(Y, yh + .22, yh + .14))
    im = may(im, W, H, yh + .01, .035, '#7a4a34', .75, 120); im = may(im, W, H, yh + .17, .05, '#1c1a1e', .6, 160)
    return hoan(im, W, H, .20, .40)
def troi_nguoc(im, yh):
    H = im.shape[0]; k = int(yh * H); ng = im[:k][::-1]; r = np.zeros_like(im); n = min(H - k, k); r[k:k+n] = ng[:n]; return mo(r, 5)
def tuyet(W, H):
    b, r, yh, P = khung_bien(W, H); X, Y = luoi(W, H); l = lum(b); doc_ = H > W
    im = dai((.1 + .8 * (Y / yh) ** 1.6).clip(0, 1), [(0, '#030817'), (.35, '#0a2350'), (.7, '#1f6a9c'), (1, '#a8e4f4')]); im = man(im, dai((l * 1.05).clip(0, 1), [(0, '#000000'), (.4, '#123a66'), (.8, '#7cc8ee'), (1, '#ffffff')]) * bac(Y, yh, yh - .05)[..., None] * .75)
    sao = (rng.random((H, W)) > .9992).astype(np.float32) * bac(Y, yh - .1, .1); im = man(im, (mo(sao, 1.1) * 7).clip(0, 1)[..., None] * hx('#dff4ff'))
    for i, (yc, mau, a) in enumerate([(.17, '#35ffb0', .62), (.25, '#3fc0ff', .5), (.11, '#a06aff', .46)]):      # cuc quang: man ru soc doc
        y1 = yc + .045 * np.sin(X * (5 + i * 1.7) + i * 2) + .02 * np.sin(X * 17 + i); d = (Y - y1); soc = cv2.resize(nhieu(W, 8, 26, 4)[:1], (W, H)); man_ = np.where(d < 0, np.exp(d / .085), np.exp(-d / .012)) * (.35 + .9 * soc); im = man(im, (man_ * a)[..., None] * hx(mau))
    im = trang(im, W, H, .5, .27 if doc_ else .25, min(W, H) * (.125 if doc_ else .11), '#f4fbff', '#8fd8ff')
    # nui tuyet: dinh trang, suon xanh
    for cao, hat, gi, c0, c1, th in ((.25, 14, .5, '#3f7fb0', '#a8dcf0', .085), (.13, 31, 0., '#123a66', '#5fa4cc', .05)):
        M, sau = nui_xa(W, H, yh, cao, hat, gi); vn = nhieu(W, H, 40, 5, .6); ben = cv2.Sobel(mo((1 - M), 3), cv2.CV_32F, 1, 0, ksize=3); vet = (.5 + .5 * np.sin((X * W - (sau * H) * .55 + vn * 60) / 15)) * .5 + vn * .5
        d_ = dai(((Y - yh + cao) / cao).clip(0, 1), [(0, c0), (1, c1)]) * (.55 + .7 * vet)[..., None]; tr = bac(sau, th * (.35 + 1.5 * vn), .004); im = tron(im, tron(d_, hx('#f2fbff') * (.72 + .3 * vet)[..., None], tr), M)
    im = may(im, W, H, yh - .01, .03, '#cfeefb', .9, 120)
    nut = doc('canhd/lop/bangcuc_nenngang.webp')[40:1310, 40:2210]; g = phep(nut, W, H, yh, .32, .80 if doc_ else .50); gl = lum(g); gl = ((gl - mo(gl, 26)) * 1.9 + .40 + .18 * (1 - Y)).clip(0, 1)
    g = dai(gl, [(0, '#041a36'), (.35, '#0f4f80'), (.62, '#4aa6cc'), (.85, '#c6f2fc'), (1, '#ffffff')]); g = tron(g, man(g * .7, troi_nguoc(im, yh) * .8), bac(nhieu(W, H, 160, 4, 2.6), .35, .7) * .7); tu = bac(nhieu(W, H, 150, 5, 3), .56, .68) * bac(Y, yh + .02, yh + .08); g = tron(g, dai(nhieu(W, H, 30, 4), [(0, '#7fb8d8'), (1, '#f4fcff')]), tu * .85); im = tron(im, g, bac(Y, yh - .002, yh + .008))
    t = cv2.Sobel(mo(l, 1.6), cv2.CV_32F, 0, 1, ksize=5); da = dai((l * 1.5).clip(0, 1), [(0, '#06203e'), (.3, '#1a5a8a'), (.6, '#62b4da'), (1, '#f2fdff')]); tu = (bac(mo(r, 1) - cv2.warpAffine(r, np.float32([[1, 0, 0], [0, 1, H * .016]]), (W, H)), .05, .5) * .95 + bac(mo(t, 1.5), .5, 1.6) * .22).clip(0, 1); im = tron(im, tron(da, np.broadcast_to(hx('#f4fcff'), da.shape), tu), r * bac(Y, yh + .22, yh + .15))
    im = may(im, W, H, yh + .15, .035, '#d8f2fc', .55, 110)
    return hoan(im, W, H, .38, .42, .55)
def vang(W, H):
    X, Y = luoi(W, H); doc_ = H > W; d = doc('giaodien/lop/dau.webp'); h, w = d.shape[:2]; yh = .645
    if doc_: s = H * .60 / (h * .80); k = d
    else: s = W / (w * .93); k = d
    kw, kh = int(w * s), int(h * s); k = cv2.resize(k, (kw, kh), interpolation=cv2.INTER_LANCZOS4).clip(0, 1); k = (k + (k - mo(k, 2.2)) * .9).clip(0, 1)
    cx = int(.5 * kw - W / 2); im = np.zeros((H, W, 3), np.float32); y0 = int(H * (yh + .09) - kh * (.80 if doc_ else .86)) ; nen = co(mo(d, 24), W, H); im[:] = nen * .45
    f = k[:, cx:cx+W]; ya = max(0, y0); yb = min(H, y0 + kh); P = f[ya-y0:yb-y0]; im[ya:yb] = tron(im[ya:yb], P, np.broadcast_to(bac(np.arange(ya, yb, dtype=np.float32)[:, None], ya + .0, ya + (H * .10 if y0 > 0 else .1)), P.shape[:2]).copy())
    l = lum(im); im = dai((l * 1.25).clip(0, 1), [(0, '#0f0402'), (.16, '#3d1305'), (.36, '#8f420a'), (.58, '#dd8d1c'), (.8, '#ffd766'), (1, '#fffbe0')]) * .78 + im * .3
    im = man(im, quang(W, H, .5, .36, W * (.95 if doc_ else .6), H * .5, '#ffb52e', .42, 1.7))
    # tia hao quang toa tu tam mat troi
    g = np.arctan2((Y - .36) * H, (X - .5) * W); tia = (.5 + .5 * np.cos(g * 18)) ** 3 * .6 + (.5 + .5 * np.cos(g * 7 + 1)) ** 4 * .5; R = np.sqrt(((X - .5) * W) ** 2 + ((Y - .36) * H) ** 2) / max(W, H); im = man(im, (tia * bac(R, .52, .10) * bac(R, .04, .16) * .34)[..., None] * hx('#ffd978'))
    # san vang phan chieu + nui xu
    xu = doc('chuga/dot2/chim/chim-13.webp')[590:752, 345:995]                    # dong xu vang that o chan khung
    san_ = troi_nguoc(im, yh + .09); o = bac(nhieu(W, H, 40, 5, 4), .35, .8); q = bac(Y, yh + .085, yh + .10); im = tron(im, man(dai(o * .55, [(0, '#1a0702'), (.5, '#8a4408'), (1, '#ffcf50')]), san_ * .55), q)
    def dong(im, x, y, c, lat):
        t = co(xu[:, ::lat], c, c * xu.shape[0] / xu.shape[1]); m = bac(lum(t), .10, .26); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15))); ty = np.linspace(0, 1, t.shape[0], dtype=np.float32)[:, None]; tx = np.abs(np.linspace(-1, 1, t.shape[1], dtype=np.float32))[None]; m = m * bac(ty + .10 * nhieu(t.shape[1], t.shape[0], 30, 3), .06, .30) * bac(tx, 1., .9); hh, ww = t.shape[:2]; cx_, cy_ = int(x*W-ww/2), int(y*H-hh); ya, xa, yb, xb = max(0, cy_), max(0, cx_), min(H, cy_+hh), min(W, cx_+ww)
        t = (t * 1.25).clip(0, 1); K = (slice(ya, yb), slice(xa, xb)); S = (slice(ya-cy_, yb-cy_), slice(xa-cx_, xb-cx_)); im[K] = tron(im[K], t[S], mo(m, 1.2)[S]); return im
    c = min(W, H)
    for x, y, k, t in ((.10, .865, .62, 1), (.90, .865, .62, -1), (.04, .945, .85, -1), (.96, .945, .85, 1), (.30, 1.01, .8, 1), (.74, 1.02, .8, -1), (.02, 1.03, .9, 1), (1.0, 1.04, .9, -1)): im = dong(im, x, y, c * k, t)
    s2 = doc('xathan/suong.webp')[:470, :860]; im = man(im, co(s2, W, H) * hx('#ffe0a0') * .55)
    return hoan(im, W, H, .60, .38, .6)

def ghi(ten, im, q=82): p = f'{RA}/{ten}.webp'; cv2.imwrite(p, (im[:, :, ::-1] * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(p, im.shape[1], im.shape[0], os.path.getsize(p) // 1024, 'KB')
if __name__ == '__main__':
    os.makedirs(RA, exist_ok=True); chon = os.environ.get('CHON', 'bien,lua,tran,tuyet,vang').split(',')
    for t in chon:
        for h, (W, H) in CO.items(): rng = np.random.default_rng(11); ghi(f'nen-{t}-{h}', {'bien': bien, 'lua': lua, 'tran': tran, 'tuyet': tuyet, 'vang': vang}[t](W, H))
    # lop chuyen dong: suong.webp 1024x256 trong suot trang, lien mep ngang; tia.webp chum sang nen den (cong sang)
    rng = np.random.default_rng(5); n = bac(nhieu(1024, 256, 150, 6, 2, True), .42, .86); Y = np.linspace(0, 1, 256, dtype=np.float32)[:, None]; a = n * np.sin(np.pi * Y).clip(0, 1) ** 1.4; cv2.imwrite(f'{RA}/suong.webp', np.dstack([np.full((256, 1024, 3), 255, np.uint8), (a * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 80])
    X, Y = luoi(512, 512); u = X - .5 - (Y * .0); t = np.zeros((512, 512), np.float32)
    for g, w, k in ((-.34, .05, .8), (-.16, .09, 1), (.05, .05, .7), (.2, .1, .9), (.37, .04, .6)): t += k * np.exp(-((X - .5 - g * (.25 + Y)) / (w * (.3 + Y))) ** 2)
    ghi('tia', (t * (1 - Y) ** 1.3 * bac(Y, 0, .04))[..., None].clip(0, 1) * np.ones(3, np.float32))
