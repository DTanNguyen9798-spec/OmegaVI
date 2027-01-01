#!/usr/bin/env python3
# Hoa Rong Ho: tu hinh phuong xanh vang cua chu du an (goc-rongho/hoa.jpg) dung 32 khung that cho dev/rongho.js:
# xoa dau sao goc duoi, tach lop (canh trai, canh phai, huy hieu, vong gio, set, long vu), roi cho canh vo (ngon canh tre nhip),
# vong gio xoay, set giat, ngoc loe, huy hieu nay va loang sang, long vu bay. Nen den thanh alpha. Vong lap khep kin.
# Chay: python3 rongho_hoa.py [tep_ra] -> dev/rongho/hoa_dai.webp (8 cot x 4 hang, moi khung 336x310)
import sys, pathlib
import numpy as np, cv2
from PIL import Image

GOC = pathlib.Path(__file__).resolve().parents[3]
N, KW, KH = 32, 336, 310
CROP = (36, 88, 988, 967)  # vung hinh goc dua vao khung (ti le 336:310)

src = np.array(Image.open(GOC / 'assets/generated/nguon/goc-rongho/hoa.jpg').convert('RGB'), np.float32) / 255
H, W = src.shape[:2]
# 1. dau sao mo goc duoi phai: to lai bang nen quanh do
m = np.zeros((H, W), np.uint8); cv2.circle(m, (967, 967), 40, 255, -1)
src = cv2.inpaint((src * 255).astype(np.uint8), m, 9, cv2.INPAINT_TELEA).astype(np.float32) / 255
# 2. nen den -> alpha (anh phat sang: lay phan sang hon nen)
nen = cv2.GaussianBlur(np.minimum(src, cv2.erode(src, np.ones((61, 61)))), (0, 0), 25)
sang = np.clip(src - nen * .9 - .012, 0, 1)
alpha = np.clip(sang.max(2) * 1.35, 0, 1)
PM = sang  # mau da nhan alpha (ghep cong)

def mat(da_giac, mo=1.2):
    m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.array(da_giac, np.int32)], 1.0, cv2.LINE_AA)
    return cv2.GaussianBlur(m, (0, 0), mo)

CANH_T = [(126,150),(168,190),(215,258),(250,278),(262,300),(300,322),(322,308),(348,350),(402,405),(404,418),(376,424),(362,440),(382,470),(410,505),(415,545),(405,565),
          (412,605),(402,642),(372,634),(350,648),(308,628),(298,604),(262,608),(222,582),(232,552),(182,548),(188,522),(138,498),(158,472),(100,428),(126,418),(74,326),(118,344),(82,228),(148,288),(128,196)]
CANH_P = [(1024 - x, y) for x, y in CANH_T]
HUY = [(512,396),(540,428),(580,452),(622,478),(628,560),(620,600),(602,632),(562,662),(540,692),(512,702),(484,692),(462,662),(422,632),(404,600),(396,560),(400,500),(404,478),(444,450),(484,428)]
LONG = [(338,138,404,232),(434,160,482,198),(556,302,606,334),(90,534,198,626),(84,425,118,478),(136,640,170,706),(896,478,940,540),(860,568,900,614),(664,758,782,892),(530,862,590,900),(296,852,352,902),(780,636,828,704)]

def khit(da_giac):
    # mat na sat vien that: GrabCut quanh da giac ve tay
    tho = mat(da_giac, .1) > .5
    gc = np.full((H, W), cv2.GC_BGD, np.uint8)
    gc[cv2.dilate(tho.astype(np.uint8), np.ones((17, 17))) > 0] = cv2.GC_PR_BGD
    gc[tho] = cv2.GC_PR_FGD
    gc[cv2.erode(tho.astype(np.uint8), np.ones((23, 23))) > 0] = cv2.GC_FGD
    gc[(alpha < .16) & (gc != cv2.GC_FGD)] = cv2.GC_BGD
    bg, fg = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut((src * 255).astype(np.uint8), gc, None, bg, fg, 4, cv2.GC_INIT_WITH_MASK)
    r = ((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD)).astype(np.float32)
    return cv2.GaussianBlur(r, (0, 0), 1.0)

huy = khit(HUY)
canh_t = khit(CANH_T) * (1 - huy)
canh_p = khit(CANH_P) * (1 - huy)
than = np.clip(huy + canh_t + canh_p, 0, 1)
than_no = cv2.GaussianBlur(cv2.dilate((than > .3).astype(np.float32), np.ones((9, 9))), (0, 0), 2)
# vat the dac: alpha = mat na, mau giu nguyen ban goc
def lop_dac(m): return np.dstack([src * m[..., None], m])
# set: vet vang sang, manh, ngoai than
r, g, b = src[..., 0], src[..., 1], src[..., 2]
vang = ((r > .45) & (g > .42) & (r > b + .08) & (r > g * .93)).astype(np.float32)
tophat = cv2.morphologyEx(r, cv2.MORPH_TOPHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
loi = (vang * (tophat > .1) * (1 - than_no) > .5).astype(np.uint8)
set_m = cv2.GaussianBlur(cv2.dilate(loi, np.ones((7, 7))).astype(np.float32), (0, 0), 2.5)
# long vu
longs, long_m = [], np.zeros((H, W), np.float32)
for x0, y0, x1, y1 in LONG:
    o = np.zeros((H, W), np.float32); cv2.ellipse(o, ((x0 + x1) // 2, (y0 + y1) // 2), ((x1 - x0) // 2, (y1 - y0) // 2), 0, 0, 360, 1.0, -1)
    o = cv2.GaussianBlur(o, (0, 0), 3) * (1 - than_no) * (1 - set_m)
    k = np.clip((alpha - .14) * 3, 0, 1) * o
    longs.append((((x0 + x1) / 2, (y0 + y1) / 2), np.dstack([PM * np.clip(k * 1.6, 0, 1)[..., None], k])))
    long_m = np.maximum(long_m, o)
lop_set = np.dstack([PM * set_m[..., None], alpha * set_m])
# vong gio: phan con lai; lo thung (canh, huy hieu, set, long) lap bang chinh vong gio xoay quanh tam
TAM = (512.0, 545.0)
# cat rong hon lop set, long: quang vang va vien long khong duoc con lai trong vong gio (ra vet nau khi set tat)
bo = np.clip(than_no + cv2.GaussianBlur(cv2.dilate(loi, np.ones((21, 21))).astype(np.float32), (0, 0), 5) + cv2.dilate(long_m, np.ones((13, 13))), 0, 1)
vg = np.dstack([PM, alpha]) * (1 - bo)[..., None]
co = 1 - bo
def xoay(a, do, tam=TAM, s=1.0):
    M = cv2.getRotationMatrix2D(tam, do, s)
    return cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR)
tong, dem = np.zeros_like(vg), np.zeros((H, W), np.float32)
for d in (180, 110, 250, 60, 300):
    tong += xoay(vg, d); dem += xoay(co, d)
lap = tong / np.maximum(dem, 1e-3)[..., None] * np.clip(dem, 0, 1)[..., None]
vg = vg + lap * bo[..., None]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
R = np.hypot(xx - TAM[0], yy - TAM[1])
vg *= (np.clip((R - 150) / 90, 0, 1) * np.clip((440 - R) / 60, 0, 1))[..., None]
vg = cv2.GaussianBlur(vg, (0, 0), .8)

def canh_vo(lop, vai, ben, goc):
    # goc: do; ngon canh (xa vai) quay nhieu hon va tre nhip
    dx, dy = xx - vai[0], yy - vai[1]
    d = np.clip(np.hypot(dx, dy) / 340, 0, 1)
    a = np.radians(goc(d)) * np.clip(d * 2.2, 0, 1) * ben
    c, s = np.cos(a), np.sin(a)
    return cv2.remap(lop, vai[0] + c * dx - s * dy, vai[1] + s * dx + c * dy, cv2.INTER_LINEAR)

def tren(duoi, moi): return moi + duoi * (1 - moi[..., 3:4])
def cong(duoi, them): return duoi + them * (1 - duoi * .35)
def nhieu(seed, bien):
    rng = np.random.default_rng(seed)
    f = lambda: cv2.resize((rng.random((24, 24)).astype(np.float32) - .5) * 2 * bien, (W, H), interpolation=cv2.INTER_CUBIC)
    return f(), f()
NH = [nhieu(100 + k, 11) for k in range(N)]
LT, LP, LH = lop_dac(canh_t), lop_dac(canh_p), lop_dac(huy)

def sao(a, x, y, co_, manh, mau):
    dx, dy = xx - x, yy - y
    v = np.exp(-(dx * dx + dy * dy) / (co_ * co_ * .18)) + .8 * np.exp(-np.abs(dy) / 2.2 - np.abs(dx) / co_) + .8 * np.exp(-np.abs(dx) / 2.2 - np.abs(dy) / co_)
    v = np.clip(v * manh, 0, 1)[..., None]
    return cong(a, np.dstack([v * np.array(mau, np.float32), v[..., 0]]).astype(np.float32))

dai = Image.new('RGBA', (KW * 8, KH * 4))
for i in range(N):
    p = i / N
    w = p
    ra = xoay(vg, -i * 4.5) * (1 - w) + xoay(vg, -(i - N) * 4.5) * w
    ra = ra * (.95 + .2 * np.sin(2 * np.pi * p * 2))
    # set giat: be cong theo nhieu moi khung, sang toi; vai khung them set lat guong
    fx, fy = NH[i]
    s = cv2.remap(lop_set, xx + fx, yy + fy, cv2.INTER_LINEAR)
    nhip = [1.5, .35, 1.1, .6, 1.35, .25, .9, 1.6][i % 8]
    ra = cong(ra, np.clip(s * nhip, 0, 1).astype(np.float32))
    if i % 8 in (0, 4, 7):
        ra = cong(ra, np.clip(s[:, ::-1] * .8, 0, 1).astype(np.float32))
    # canh vo: 2 nhip moi vong
    goc = lambda d: 15 * np.sin(2 * np.pi * (2 * p - d * .22)) + 3
    ra = tren(ra, canh_vo(LT, (405.0, 500.0), -1, goc))
    ra = tren(ra, canh_vo(LP, (619.0, 500.0), 1, goc))
    # huy hieu nay nhe, loang sang chay cheo
    k = 1 + .035 * np.sin(2 * np.pi * (2 * p + .15))
    h = xoay(LH, 0, (512.0, 550.0), k)
    v = np.exp(-(((xx - 360) * .8 + (yy - 380) * .6 - (p * 2 % 1) * 420) / 26) ** 2)
    h[..., :3] = np.clip(h[..., :3] + (v * h[..., 3])[..., None] * np.array([.55, .6, .35], np.float32), 0, 1)
    ra = tren(ra, h)
    # ngoc loe, mat phuong loe
    loe = max(0, np.sin(2 * np.pi * (2 * p))) ** 3
    ra = sao(ra, 512, 548 + (k - 1) * 20, 40 + 55 * loe, .25 + .75 * loe, (.75, 1, .85))
    ra = sao(ra, 505, 478, 12 + 14 * loe, .4 + .5 * loe, (1, .95, .6))
    for j, (x, y) in enumerate([(148, 180), (876, 180), (96, 338), (928, 338)]):
        q = max(0, np.sin(2 * np.pi * (2 * p + j * .25))) ** 6
        if q > .05:
            ang = np.radians(15 * np.sin(2 * np.pi * (2 * p - .22)) + 3)
            vai, ben = ((405, 500), -1) if x < 512 else ((619, 500), 1)
            dx, dy = x - vai[0], y - vai[1]; c, s_ = np.cos(-ang * ben), np.sin(-ang * ben)
            ra = sao(ra, vai[0] + c * dx - s_ * dy, vai[1] + s_ * dx + c * dy, 22 * q + 4, q, (1, .97, .75))
    # long vu bay ra, quay, mo dan o hai dau vong
    for j, ((cx, cy), lp) in enumerate(longs):
        for lan, lech in ((0, 0.0), (1, .5)):
            t = (p + j * .137 + lech) % 1
            huong = np.array([cx - TAM[0], cy - TAM[1]]); huong /= np.linalg.norm(huong) + 1e-6
            M = cv2.getRotationMatrix2D((cx, cy), 35 * np.sin(2 * np.pi * (t + j * .3)) - lan * 40 * np.sign(cx - 512), 1 - .25 * lan)
            M[0, 2] += huong[0] * (t - .45) * 120 - huong[1] * lan * 60
            M[1, 2] += huong[1] * (t - .45) * 120 + huong[0] * lan * 60 + 18 * np.sin(2 * np.pi * t)
            ra = tren(ra, cv2.warpAffine(lp, M, (W, H)) * min(1, np.sin(np.pi * t) * 1.8))
    ra = np.clip(ra, 0, 1)
    x0, y0, x1, y1 = CROP
    o = cv2.resize(ra[y0:y1, x0:x1], (KW, KH), interpolation=cv2.INTER_AREA)
    # mo dan sat mep khung
    ex = np.clip(np.minimum(np.arange(KW), np.arange(KW)[::-1]) / 10, 0, 1); ey = np.clip(np.minimum(np.arange(KH), np.arange(KH)[::-1]) / 10, 0, 1)
    o = o * (ex[None, :] * ey[:, None])[..., None]
    a = o[..., 3:4]
    rgb = np.clip(o[..., :3] / np.maximum(a, 1e-3), 0, 1)
    img = np.dstack([rgb, a[..., 0]]); img[a[..., 0] < .012] = 0
    dai.paste(Image.fromarray((img * 255 + .5).astype(np.uint8), 'RGBA'), ((i % 8) * KW, (i // 8) * KH))

ra_tep = sys.argv[1] if len(sys.argv) > 1 else str(GOC / 'dev/rongho/hoa_dai.webp')
dai.save(ra_tep, 'WEBP', quality=52, alpha_quality=50, method=6)
print(ra_tep, dai.size, pathlib.Path(ra_tep).stat().st_size)
