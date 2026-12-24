"""Ban bai Tien Len va Xi Dach (nhin thang tu tren), den long, vanh ghe.

  python banbai.py [tl_ngang,tl_doc,xd_ngang,xd_doc,den,vanh]
  ghi webp vao ../tienlen/lop va ../xidach/lop (ban_*, den, vanh). NHANH=.5 dung thu; LUONG=8 so luong CPU
"""
import math, os, sys
import taixiu_ban as tb
from taixiu_ban import moi, mat, van, hat, den, chup, tien, muot
from caothap_ban import bo, tam, khung_may, dong

GEN = os.path.join(tb.HERE, '..')


def ra(tro):
    tb.OUT = os.path.join(GEN, tro, 'lop')


def ban(tro, ten, W, H, r, px, ni, da_mau, go_mau, nhan):
    """Ban nua rong W, nua cao H, bo goc r: vanh go son bong, goi da, hai chi dong, ni det soi."""
    moi()
    ra(tro)
    go = van(mat('go', go_mau, 0, .22, Coat_Weight=.9, Coat_Roughness=.06), 3, .15, .02)
    da = van(mat('da', da_mau, 0, .42, Coat_Weight=.15, Coat_Roughness=.3), 38, .55, .012)
    nm = van(mat('ni', ni, 0, .93, Sheen_Weight=.3, Sheen_Roughness=.45), 85, .9, .012)
    d, d2 = dong(), dong('dong2', (.40, .27, .10), .45)

    def P(k):  # duong vien thu vao k don vi
        return bo(W - k, H - k, max(.05, r - k))

    tam(P(.3), -.2, 0, nm, vat_=0)
    tam(P(0), -.2, .2, go, (P(.16),), .07)
    tam(P(.155), -.1, .17, d, (P(.19),), .012)
    tam(P(.185), -.1, .34, da, (P(.46),), .13)          # goi tay boc da
    tam(P(.455), -.1, .1, go, (P(.54),), .03)
    tam(P(.535), 0, .045, d, (P(.57),), .012)
    tam(P(.76), 0, .006, d2, (P(.775),), 0)             # chi trang tri tren ni
    if nhan:                                            # dinh tan tren goi da, deu nhau
        Q = P(.322)
        dai = sum(math.dist(Q[i], Q[i - 1]) for i in range(len(Q)))
        n, buoc, di = int(dai / .34), 0, 0
        buoc = dai / n
        for i in range(len(Q)):
            (x0, y0), (x1, y1) = Q[i - 1], Q[i]
            s = math.dist(Q[i - 1], Q[i])
            while di < s:
                t = di / s
                hat(.022, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, .335, d, .5)
                di += buoc
            di -= s
    khung_may(max(W, H) * 2 + .04, px, int(px * (H + .02) / (W + .02)))
    k = max(W, H)
    den(k * .7, 12 * k * k, (1, .84, .60), (-k * .2, k * .22, k * .72))   # den long am tren giua ban
    den(k * 1.6, 5 * k * k, (.55, .68, 1), (k * .9, -k * .8, k * .9))      # sang dem hat lai
    den(k * .35, 5 * k * k, (1, .9, .72), (-k * .8, k * .7, k * .55))
    chup(ten, 86)


def denlong():
    """Den long lua do, vanh dong, tua vang; nhin ngang."""
    moi()
    ra('tienlen')
    lua = van(mat('lua', (.30, .006, .004), 0, .45, Emission_Color=(1, .07, .01, 1), Emission_Strength=.28), 26, .4, .01)
    d = dong()
    tua = mat('tua', (.65, .33, .03), .3, .4)
    than = [(.30 + .62 * math.sin(math.pi * i / 24) ** .8, .72 - 1.44 * i / 24) for i in range(25)]
    muot(tien(than, lua))
    for i in range(12):                                   # nan den
        a = i * math.pi / 6
        for z_r in than[1:-1]:
            hat(.016, (z_r[0] + .004) * math.cos(a), (z_r[0] + .004) * math.sin(a), z_r[1], d, 1.9)
    for z, s in ((.72, 1), (-.72, -1)):
        tien([(0, z), (.36, z), (.36, z + s * .13), (.24, z + s * .2), (0, z + s * .2)], d)
    tien([(0, 1.5), (.018, 1.5), (.018, .9)], d, 12)
    for i in range(26):                                   # tua
        a = i * 2 * math.pi / 26
        x, y = .15 * math.cos(a), .15 * math.sin(a)
        tien_tua = [(0, -.92), (.012, -.92), (.016, -1.5 - .05 * (i % 3)), (0, -1.52)]
        o = tien(tien_tua, tua, 8)
        o.location = (x, y, 0)
    hat(.09, 0, 0, -.98, d)
    import bpy
    khung_may(3.2, 300, 450)
    cam = bpy.context.scene.camera
    cam.location, cam.rotation_euler = (0, -8, 0), (math.radians(90), 0, 0)
    den(1.4, 60, (1, .85, .65), (-2.2, -2.6, 1.8))
    den(1.5, 40, (.6, .7, 1), (2.6, -1.0, -.6))
    chup('den', 86)


def vanh():
    """Vanh ghe: vong dong chan, long son den (chu va so do HTML ve de len)."""
    moi()
    ra('tienlen')
    d, d2 = dong(), dong('dong2', (.30, .19, .07), .4)
    son = mat('son', (.012, .006, .006), 0, .15, Coat_Weight=1, Coat_Roughness=.05)
    tien([(0, .04), (.80, .04), (.80, 0), (0, 0)], son)
    muot(tien([(.79, 0), (.80, .10), (.86, .15), (.93, .14), (.99, .07), (1.0, 0)], d))
    muot(tien([(.72, .04), (.74, .065), (.76, .04)], d2))
    for i in range(36):
        a = i * math.pi / 18
        hat(.022, .865 * math.cos(a), .865 * math.sin(a), .15, d2)
    khung_may(2.04, 220, 220)
    den(1.6, 45, (1, .9, .7), (-1.6, 1.6, 2.0))
    den(3.0, 14, (.7, .8, 1), (2.0, -1.8, 1.6))
    den(.5, 8, (1, 1, 1), (1.0, 1.2, 1.6))
    chup('vanh', 90)


NGOC, TOI = (.002, .062, .040), (.001, .038, .031)
LAM = {
    'tl_ngang': lambda: ban('tienlen', 'ban_ngang', 5.6, 2.1, 1.9, 1400, NGOC, (.085, .004, .008), (.030, .008, .003), True),
    'tl_doc': lambda: ban('tienlen', 'ban_doc', 3.1, 2.7, 1.25, 800, NGOC, (.085, .004, .008), (.030, .008, .003), True),
    'xd_ngang': lambda: ban('xidach', 'ban_ngang', 4.6, 2.65, 2.3, 1300, TOI, (.006, .004, .004), (.055, .020, .006), False),
    'xd_doc': lambda: ban('xidach', 'ban_doc', 3.0, 3.35, 1.7, 780, TOI, (.006, .004, .004), (.055, .020, .006), False),
    'den': denlong,
    'vanh': vanh,
}
if __name__ == '__main__':
    for t in (sys.argv[1].split(',') if len(sys.argv) > 1 else LAM):
        LAM[t]()
