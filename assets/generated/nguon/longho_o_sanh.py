# Hinh chon sanh Long Ho (assets/generated/chuga/ban/longho-*.webp, longhoni-*.webp, chi DEV): dung tu rong, ho chu du an gui (dev/rongho/rong.webp, ho.webp),
# thay dau rong, dau ho lam hoi dau. Moi dai 6 cot x 6 hang, o 216 diem: 22 khung vong dung yen + 14 khung dien khi bam (dev/phongcuoc-web.js).
# Moi khung la mot bien dang that: dau gat, ham mo khep, vuot/duoi vay, lua cuon theo vong khep kin, mat loe.
# Chay tu thu muc goc: python3 assets/generated/nguon/longho_o_sanh.py
import math, os
import cv2
import numpy as np
from PIL import Image

GOC = os.path.join(os.path.dirname(__file__), '..', '..', '..')
N, O = 384, 216  # dung o N diem roi thu ve O cho net ma dai van duoi 400 KB
YEN, DIEN = 22, 14
# toa do theo dev/rongho.js (CAU, DUOI)
CAU = {'rong': dict(dau=(.30, .40, .30), co=(.60, .56), ham=(.23, .60, .13), banle=(.37, .46), duoi=(.42, .78, .27), goc=(.64, .70), mat=(.302, .373), chieu=-1),
       'ho': dict(dau=(.72, .36, .27), co=(.50, .54), ham=(.78, .57, .12), banle=(.66, .43), duoi=(.14, .50, .23), goc=(.36, .56), mat=(.726, .277), chieu=1)}
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N


def doc(ten):
    a = np.array(Image.open(os.path.join(GOC, 'dev', 'rongho', ten + '.webp')).convert('RGBA').resize((N, N), Image.LANCZOS), np.float32) / 255
    a[..., :3] *= a[..., 3:]  # nhan san alpha: noi suy khong vien den
    return a


def mem(x, y, cx, cy, r):
    d = np.clip(1.25 - np.hypot(x - cx, y - cy) / r, 0, 1)
    return d * d * (3 - 2 * d) if r else d


def quay(x, y, tam, goc, nang):  # toa do lay mau: quay nguoc goc quanh tam, theo trong so
    c, s = np.cos(-goc * nang), np.sin(-goc * nang)
    dx, dy = x - tam[0], y - tam[1]
    return tam[0] + c * dx - s * dy, tam[1] + s * dx + c * dy


def khung(anh, k, t, mo, lao):
    """t: pha 0..1 cua vong khep kin; mo: ham mo 0..1; lao: do vuon toi 0..1"""
    c, w = CAU[k], 2 * math.pi * t
    ch = c['chieu']
    x, y = xx.copy(), yy.copy()
    # lua, rau cuon: nhieu song chay theo pha, tru phan dau
    ngoai = 1 - .85 * mem(xx, yy, c['dau'][0], c['dau'][1], c['dau'][2] * .8)
    x += ngoai * (.011 * np.sin(17 * yy + w * 2) + .007 * np.sin(29 * (xx + yy) - w * 3))
    y += ngoai * (.013 * np.sin(15 * xx - w * 2) + .006 * np.sin(31 * (xx - yy) + w * 3))
    # vuot (ho), khuc duoi (rong) vay
    x, y = quay(x, y, c['goc'], .16 * math.sin(w + 1.3) + .22 * lao, mem(xx, yy, *c['duoi']))
    # dau gat quanh co, vuon toi
    nd = mem(xx, yy, c['dau'][0], c['dau'][1], c['dau'][2] * 1.25)
    x, y = quay(x, y, c['co'], ch * (.085 * math.sin(w) - .06 * lao), nd)
    x -= nd * ch * (.012 * math.sin(w) + .05 * lao)
    y -= nd * (.010 * math.sin(2 * w) + .015 * lao)
    # ham duoi quay quanh ban le
    x, y = quay(x, y, c['banle'], ch * (.34 * mo - .07), mem(xx, yy, *c['ham']))
    ra = cv2.remap(anh, (x * N).astype(np.float32), (y * N).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
    ra = np.clip(ra, 0, 1)
    # mat loe (di theo dau)
    mx, my = c['mat']
    g = ch * (.085 * math.sin(w) - .06 * lao)
    dx, dy = mx - c['co'][0], my - c['co'][1]
    mx = c['co'][0] + math.cos(g) * dx - math.sin(g) * dy + ch * (.012 * math.sin(w) + .05 * lao)
    my = c['co'][1] + math.sin(g) * dx + math.cos(g) * dy + .010 * math.sin(2 * w) + .015 * lao
    sang = (.35 + .35 * math.sin(2 * w) + .6 * lao)
    q = np.exp(-((xx - mx) ** 2 + (yy - my) ** 2) / .00045) + .6 * np.exp(-((xx - mx) ** 2 / .004 + (yy - my) ** 2 / .00004))
    ra[..., :3] = np.clip(ra[..., :3] + (q * sang * ra[..., 3])[..., None] * np.array([1, .95, .8], np.float32), 0, 1)
    return ra


def to_mau(a, dh):  # doi sac do (Thanh Long: rong vang -> xanh ngoc)
    al = a[..., 3:]
    rgb = np.where(al > 0, a[..., :3] / np.maximum(al, 1e-4), 0).astype(np.float32)
    h = cv2.cvtColor(np.clip(rgb, 0, 1), cv2.COLOR_RGB2HSV)
    h[..., 0] = (h[..., 0] + dh) % 360
    return np.dstack([cv2.cvtColor(h, cv2.COLOR_HSV2RGB) * al, al[..., 0]])


def dat(nen, a, cx, cy, ty):  # dan anh (nhan san alpha) tam (cx, cy), co ty
    M = np.float32([[ty, 0, cx * N - ty * N / 2], [0, ty, cy * N - ty * N / 2]])
    b = cv2.warpAffine(a, M, (N, N), flags=cv2.INTER_AREA if ty < 1 else cv2.INTER_CUBIC)
    b = np.clip(b, 0, 1)
    return b + nen * (1 - b[..., 3:])


def quang(nen, mau, t, manh, hat):  # vong khi xoay va tan lua bay len, cong sang
    r = np.hypot(xx - .5, yy - .5)
    goc = np.arctan2(yy - .5, xx - .5)
    v = np.exp(-((r - .37) / .045) ** 2) * (.5 + .5 * np.sin(3 * goc - 2 * math.pi * t)) ** 2 * .55 + np.exp(-(r / .30) ** 2) * .22
    rd = np.random.RandomState(hat)
    for _ in range(26):
        px, p0, co = rd.uniform(.12, .88), rd.uniform(), rd.uniform(.005, .011)
        p = (p0 + t) % 1
        py = .94 - .86 * p
        v = v + np.exp(-(((xx - px - .02 * math.sin(6 * p + px * 9)) ** 2) + (yy - py) ** 2) / co ** 2) * math.sin(math.pi * p)
    v = np.clip(v * manh * .85, 0, 1) * np.clip((.5 - r) / .08, 0, 1)
    anh = np.dstack([v * mau[0], v * mau[1], v * mau[2], v * .9]).astype(np.float32)
    return nen + anh * (1 - nen[..., 3:])


def kiem(nen, t, lao):  # Song Kiem: hai vet chem sang cheo nhau
    for dau, tre in ((1, 0), (-1, .5)):
        p = (t + tre) % 1
        d = (yy - .74) + dau * (xx - .5) * .62
        v = np.exp(-(d / .007) ** 2) * np.exp(-((xx - (.5 + dau * (p - .5) * .8)) / (.16 + .2 * lao)) ** 2) * (.18 + .82 * lao)
        v = v.astype(np.float32)
        v = v * np.clip((.44 - np.hypot(xx - .5, yy - .62)) / .12, 0, 1).astype(np.float32)  # khong de vet chay ra mep o
        nen = np.dstack([v, v * .93, v * .75, v]) + nen * (1 - v[..., None])
    return np.clip(nen, 0, 1).astype(np.float32)


def xuat(ten, mau, ds, hat, them=None):
    """ds: (anh, khoa, cx, cy, co, tre pha)"""
    to = Image.new('RGBA', (O * 6, O * 6))
    for i in range(YEN + DIEN):
        if i < YEN:
            t, lao = i / YEN, 0.0
            mo = .5 - .5 * math.cos(2 * math.pi * t)
        else:
            u = (i - YEN) / (DIEN - 1)
            t, lao = u, math.sin(math.pi * u) ** .7  # dau va cuoi trung khung 0 cua vong
            mo = max(lao, 0)
        khung_ra = quang(np.zeros((N, N, 4), np.float32), mau, t, 1 + lao * .9, hat)
        for anh, k, cx, cy, co, tre in ds:
            p = (t + tre) % 1
            m = max(lao, .5 - .5 * math.cos(2 * math.pi * p))
            khung_ra = dat(khung_ra, khung(anh, k, p, m if i >= YEN else .5 - .5 * math.cos(2 * math.pi * p), lao), cx, cy, co * (1 + .09 * lao))
        if them:
            khung_ra = them(khung_ra, t, lao)
        a = khung_ra[..., 3:]
        rgb = np.where(a > 0, khung_ra[..., :3] / np.maximum(a, 1e-4), 0)
        im = Image.fromarray((np.clip(np.dstack([rgb, a]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').resize((O, O), Image.LANCZOS)
        to.paste(im, (i % 6 * O, i // 6 * O))
    ra = os.path.join(GOC, 'assets', 'generated', 'chuga', 'ban', ten + '.webp')
    for q in (80, 70, 60, 50, 42, 34, 28):
        to.save(ra, quality=q, method=6, alpha_quality=40)
        if os.path.getsize(ra) < 400_000:
            break
    print(ten, q, os.path.getsize(ra))


rong, ho = doc('rong'), doc('ho')
thanh, tim = to_mau(rong, 125), ho
kim = rong
VANG, DO, TIM, XANH, HONG = (1, .72, .2), (1, .36, .12), (.66, .3, 1), (.2, .85, .9), (1, .3, .65)


def doi(r, h):  # ho ben trai (anh goc nhin phai), rong ben phai (nhin trai): hai con chau dau vao nhau, khong de len mat
    return [(h, 'ho', .30, .60, .62, .5), (r, 'rong', .70, .40, .62, 0)]


xuat('longho-1', VANG, [(kim, 'rong', .5, .5, .98, 0)], 1)
xuat('longho-2', TIM, [(ho, 'ho', .5, .5, .98, 0)], 2)
xuat('longho-3', DO, doi(kim, ho), 3, kiem)
xuat('longho-4', VANG, doi(kim, ho), 4)
xuat('longhoni-1', XANH, [(thanh, 'rong', .5, .5, .98, 0)], 5)
xuat('longhoni-2', TIM, [(to_mau(ho, -25), 'ho', .5, .5, .98, .25)], 6)
xuat('longhoni-3', VANG, doi(kim, ho), 7)
xuat('longhoni-4', HONG, doi(thanh, ho), 8, kiem)
