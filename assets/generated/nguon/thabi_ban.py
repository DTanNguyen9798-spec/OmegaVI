"""Tha Bi "dai quan sat dem": bang xanh than, khung thep xanh, dinh la vi sao, bi thuy tinh sang, o thuong bon mau.

  python thabi_ban.py [bang,chot,chotsang,bi,o]      ghi webp vao ../thabi/lop
  NHANH=.5 dung thu nho; LUONG=8 so luong CPU (mac dinh chua 2 nhan)

Toa do trong game: viewBox 280 x 226 (mini.js). O day 1 don vi Blender = 20 don vi viewBox, tam (140,113).
"""
import math, os, random, sys, bpy
import taixiu_ban as tb
from taixiu_ban import moi, mat, van, vat, hat, den, may, chup, muot, tien
from caothap_ban import bo, tam, khung_may

tb.OUT = os.path.join(tb.HERE, '..', 'thabi', 'lop')
V = lambda x, y: ((x - 140) / 20, (113 - y) / 20)


def sang(ten, mau, cuong):
    return mat(ten, (0, 0, 0), 0, .5, Emission_Color=(*mau, 1), Emission_Strength=cuong)


def bang():
    moi()
    thep = van(mat('thep', (.10, .17, .27), 1, .3), 18, .3, .012)
    son = mat('son', (.003, .006, .014), 0, .18, Coat_Weight=.8, Coat_Roughness=.05)
    bac = van(mat('bac', (.42, .52, .66), 1, .24), 24, .3, .01)
    nen = mat('nen', (.002, .009, .030), 0, .9, Specular_IOR_Level=.1)
    W, H = 7.0, 5.65
    tam(bo(W - .06, H - .06, .5), -.25, 0, nen, vat_=0)
    tam(bo(W, H, .55), -.1, .42, thep, (bo(W - .2, H - .2, .4),), .09)
    tam(bo(W - .195, H - .195, .41), 0, .2, son, (bo(W - .31, H - .31, .33),), .05)
    tam(bo(W - .305, H - .305, .335), 0, .1, bac, (bo(W - .345, H - .345, .31),), .018)
    # bui sao va chom sao mo tren nen
    R = random.Random(7)
    mau = [sang('s1', (.45, .65, 1), 1.1), sang('s2', (1, .93, .8), .8), sang('s3', (.2, .9, .95), .7)]
    for _ in range(420):
        r = R.choice((.006, .008, .011, .016)) if R.random() < .97 else .03
        hat(r, R.uniform(-W + .5, W - .5), R.uniform(-H + .5, H - .5), 0, R.choice(mau), .4)
    day = sang('day', (.2, .45, 1), .16)
    for chom in ([(-6.0, 3.9), (-5.2, 4.5), (-4.4, 3.6), (-3.5, 4.1), (-3.1, 3.2)], [(3.4, 4.4), (4.3, 3.7), (5.5, 4.2), (6.1, 3.0), (4.9, 2.3)],
                 [(-6.2, .9), (-5.3, -.2), (-5.9, -1.4)], [(6.1, .4), (5.2, -.9), (6.0, -2.0)]):
        for (x0, y0), (x1, y1) in zip(chom, chom[1:]):
            d, g = math.hypot(x1 - x0, y1 - y0), math.atan2(y1 - y0, x1 - x0)
            o = tam(bo(d / 2, .008, .007, n=2), .001, .006, day, vat_=0)
            o.location, o.rotation_euler = ((x0 + x1) / 2, (y0 + y1) / 2, 0), (0, 0, g)
        for x, y in chom:
            hat(.045, x, y, .01, mau[0], .5)
    # hai duong ray hop theo hinh tam giac chot
    for sx in (-1, 1):
        a, b = V(140 + sx * 22, 8), V(140 + sx * 134, 180)
        d, g = math.hypot(b[0] - a[0], b[1] - a[1]), math.atan2(b[1] - a[1], b[0] - a[0])
        o = tam(bo(d / 2, .055, .05, n=4), .05, .22, thep, vat_=.03)
        o.location, o.rotation_euler = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0), (0, 0, g)
        for p in (a, b):
            hat(.11, p[0], p[1], .2, bac, .7)
    # mieng tha bi
    for sx in (-1, 1):
        x, y = V(140 + sx * 13.5, 6)
        tam(bo(.09, .3, .08, x, y), 0, .35, bac, vat_=.04)
    # vach ngan chin o thuong
    for k in range(10):
        x, y = V(140 + (k - 4.5) * 30, 209)
        tam(bo(.045, .6, .04, x, y), 0, .3, bac, vat_=.02)
    x, y = V(140, 222.6)
    tam(bo(6.8, .06, .05, 0, y), 0, .24, bac, vat_=.02)
    khung_may(14.02, 1120, 904)
    den(5.0, 420, (.80, .88, 1), (-3.0, 5.0, 6.0))
    den(12.0, 220, (.35, .5, 1), (7.0, -5.0, 6.0))
    den(2.0, 60, (1, .9, .75), (5.0, 3.5, 3.0))
    chup('bang', 86)


def chot(ten, sang_manh, mau_loi):
    """Dinh: hat bac tren de tron, tam la sao bon canh."""
    moi()
    bac = mat('bac', (.62, .72, .85), 1, .18)
    tien([(0, 0), (.36, 0), (.37, .06), (.3, .11), (.22, .12), (0, .12)], mat('de', (.07, .12, .22), 1, .3), 64)
    hat(.21, 0, 0, .2, sang('loi', mau_loi, sang_manh) if sang_manh > 2 else bac, .9)
    loi = sang('tia', mau_loi, sang_manh)
    for g, dai in ((0, .62), (90, .62), (45, .34), (135, .34)):
        P = [(dai, 0), (0, .035), (-dai, 0), (0, -.035)]
        o = tam(P, .38, .40, loi, vat_=0)
        o.rotation_euler = (0, 0, math.radians(g))
    may(1.3, 96)
    den(.8, 14, (1, .97, .92), (-1.2, 1.4, 1.8))
    den(1.5, 5, (.5, .7, 1), (1.5, -1.2, 1.4))
    chup(ten, 90)


def bi():
    """Bi thuy tinh: vo trong, loi phat sang mau ngoc, vet xoay ben trong."""
    moi()
    kinh = mat('kinh', (.55, .85, 1), 0, .03, Transmission_Weight=1, IOR=1.45, Coat_Weight=1)
    hat(1.0, 0, 0, 0, kinh)
    loi = sang('loi', (.12, .7, 1), 1.6)
    hat(.34, .05, -.05, 0, loi)
    trang = sang('trang', (1, .98, .9), 3)
    for i in range(46):
        t = i / 46
        g = t * 9
        r = .2 + .55 * t
        hat(.075 * (1 - t) + .014, r * math.cos(g), r * math.sin(g), .2 * math.sin(g * .7), trang if i % 4 == 0 else loi)
    may(2.04, 160)
    den(1.0, 60, (1, 1, 1), (-1.8, 2.0, 2.6))
    den(2.5, 30, (.5, .65, 1), (2.4, -2.0, 1.6))
    den(.3, 16, (1, 1, 1), (-.9, 1.1, 2.0))
    chup('bi', 92)


def o_thuong():
    """O thuong 28 x 22: men bon mau theo he so (lam = lo, vang, cam, do)."""
    for ten, men, kl in (('o_lam', (.045, .085, .17), (.30, .42, .60)), ('o_vang', (.55, .27, .006), (.85, .62, .22)),
                         ('o_cam', (.60, .10, .002), (.88, .56, .22)), ('o_do', (.38, .004, .025), (.92, .66, .28))):
        moi()
        m = mat('men', men, 0, .14, Coat_Weight=1, Coat_Roughness=.04)
        k = mat('vien', kl, 1, .26)
        tam(bo(1.34, 1.04, .26), 0, .16, m, vat_=.1)
        tam(bo(1.38, 1.08, .29), -.05, .2, k, (bo(1.27, .97, .2),), .045)
        khung_may(2.8, 112, 88)
        den(2.0, 55, (1, .92, .8), (-1.2, 1.8, 2.4))
        den(3.0, 16, (.7, .8, 1), (2.0, -1.8, 2.0))
        chup(ten, 90)


LAM = {'bang': bang, 'chot': lambda: chot('chot', 1.2, (.55, .75, 1)), 'chotsang': lambda: chot('chotsang', 6, (1, .78, .35)),
       'bi': bi, 'o': o_thuong}
if __name__ == '__main__':
    for t in (sys.argv[1].split(',') if len(sys.argv) > 1 else LAM):
        LAM[t]()
