# Dai nguoi chia bai chu du an gui (chiabai-goc.webp, luoi 6x4 = 24 khung, nen xanh la) -> assets/generated/chuga/chia-bai.webp (luoi 6x4, nen trong).
# Chi DEV (dev/chuga.js). Chay lai: python3 chiabai.py [thu muc anh soi]   (can numpy, opencv, scipy, pillow)
# Khung goc lech nhau vai diem anh, dau va ghe lech khac nhau: khop tung moc (ghe, dau, vai, mep ban) ve khung 13 roi uon min (thin plate),
# nen ghe va dau dung yen, tay va bai van cu dong theo hinh goc. Tach nen xanh, khu am xanh o vien, cat phan ni xanh duoi mep ban go.
import os, sys
import cv2, numpy as np
from PIL import Image
from scipy.interpolate import RBFInterpolator

N = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(N)
S = 3  # lam viec o co phong 3 lan
goc = cv2.imread(os.path.join(N, 'chiabai-goc.webp')); H, W = goc.shape[:2]
to = cv2.resize(goc, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
LE, C = 36, 999  # le quanh o de uon khong thieu diem anh
def o(i):
    x, y = round(i % 6 * W / 6 * S), round(i // 6 * H / 4 * S)
    p = cv2.copyMakeBorder(to, LE, LE, LE, LE, cv2.BORDER_REPLICATE)
    return p[y:y + C + 2 * LE, x:x + C + 2 * LE].copy()
khung = [o(i) for i in range(24)]
GOC = 12
# moc (toa do trong o phong 3 lan cua khung GOC): ghe, dau, than, mep ban
MOC = [(285, 345), (808, 350), (140, 480), (918, 480), (215, 505), (862, 505), (150, 620), (915, 640), (100, 910),
       (550, 62), (470, 150), (640, 160), (555, 330), (555, 470), (350, 475), (760, 475), (572, 700),
       (350, 950), (900, 945)]
g = [cv2.cvtColor(k, cv2.COLOR_BGR2GRAY) for k in khung]
R, TIM = 42, 40

def dinh(r, x, y):
    def le(v, k):
        if 0 < k < len(v) - 1:
            d = v[k - 1] - 2 * v[k] + v[k + 1]
            return k + (.5 * (v[k - 1] - v[k + 1]) / d if d else 0)
        return k
    return le(r[y], x), le(r[:, x], y)

def khop(i):
    p, q = [], []
    for mx, my in MOC:
        x, y = mx + LE, my + LE
        t = g[GOC][y - R:y + R, x - R:x + R]
        x0, y0 = max(0, x - R - TIM), max(0, y - R - TIM)
        r = cv2.matchTemplate(g[i][y0:y + R + TIM, x0:x + R + TIM], t, cv2.TM_CCOEFF_NORMED)
        _, v, _, (px, py) = cv2.minMaxLoc(r)
        if v < .62: continue
        fx, fy = dinh(r, px, py)
        d = (fx + x0 - (x - R), fy + y0 - (y - R))
        p.append((x, y)); q.append(d)
    p, q = np.array(p, float), np.array(q, float)
    # bo moc lech xa han hang xom (khop nham vao tay, la bai)
    for _ in range(3):
        f = RBFInterpolator(p, q, kernel='thin_plate_spline', smoothing=3000, degree=1)
        sai = np.linalg.norm(f(p) - q, axis=1)
        giu = sai < max(7.5, np.percentile(sai, 60))
        p, q = p[giu], q[giu]
    return p, q

def uon(i):
    if i == GOC: return khung[i], len(MOC)
    p, q = khop(i)
    f = RBFInterpolator(p, q, kernel='thin_plate_spline', smoothing=20, degree=1)
    n = C + 2 * LE
    xs = np.linspace(0, n - 1, 70); gx, gy = np.meshgrid(xs, xs)
    d = f(np.c_[gx.ravel(), gy.ravel()]).reshape(70, 70, 2).astype(np.float32)
    d = cv2.resize(d, (n, n), interpolation=cv2.INTER_CUBIC)
    mx, my = np.meshgrid(np.arange(n, dtype=np.float32), np.arange(n, dtype=np.float32))
    return cv2.remap(khung[i], mx + d[..., 0], my + d[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), len(p)

def tach(k):
    t = k[LE:LE + C, LE:LE + C].astype(np.float32)
    b, gr, r = t[..., 0], t[..., 1], t[..., 2]
    xanh = gr - np.maximum(r, b)
    a = np.clip((125 - xanh) / 100, 0, 1)
    a[(xanh > 60) & (gr > 150)] = 0
    # mep ban: giu vien go va bai, bo phan ni xanh toi ben duoi
    ni = ((gr > r + 6) & (gr > b + 2) & (gr < 150) & (np.indices(a.shape)[0] > 900)).astype(np.uint8)
    ni = cv2.morphologyEx(ni, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    a[ni > 0] = 0
    # lo nho ben trong la bai do loc ni: lap lai
    dac = (a > .5).astype(np.uint8); dong = cv2.morphologyEx(dac, cv2.MORPH_CLOSE, np.ones((11, 11), np.uint8))
    a[(dong > 0) & (dac == 0) & (xanh < 40) & (np.indices(a.shape)[0] > 900)] = 1
    m = (a > .5).astype(np.uint8)
    # manh vun va manh cua o ben canh
    so, nhan, tk, _ = cv2.connectedComponentsWithStats(m)
    lon = 1 + np.argmax(tk[1:, cv2.CC_STAT_AREA])
    bo = np.zeros(a.shape, np.uint8)
    for j in range(1, so):
        if j != lon and (tk[j, cv2.CC_STAT_AREA] < 1500 or tk[j, cv2.CC_STAT_LEFT] < 4 or tk[j, cv2.CC_STAT_LEFT] + tk[j, cv2.CC_STAT_WIDTH] > C - 4): bo[nhan == j] = 1
    a[cv2.dilate(bo, np.ones((9, 9), np.uint8)) > 0] = 0
    # co vien 1 diem anh goc, lam mem
    a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), np.uint8)), (0, 0), 1)
    a = np.clip((a - .08) / .84, 0, 1)
    # mau o vien lay tu diem trong han (khong con am xanh, khong vien sang)
    trong = cv2.erode((a > .98).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32)
    lan = cv2.GaussianBlur(t * trong[..., None], (0, 0), 5) / np.maximum(cv2.GaussianBlur(trong, (0, 0), 5), 1e-4)[..., None]
    vien = (trong == 0) & (cv2.GaussianBlur(trong, (0, 0), 5) > .03)
    w = np.where(vien, np.clip((1 - a) * 1.2 + .25, 0, 1), 0)[..., None]
    t = t * (1 - w) + lan * w
    gan = cv2.dilate((a < .5).astype(np.uint8), np.ones((15, 15), np.uint8)) > 0
    t[..., 1] = np.where(gan, np.minimum(t[..., 1], np.maximum(t[..., 0], t[..., 2]) + 4), t[..., 1])
    am = np.maximum(t[..., 0], t[..., 2]) * .25 + t[..., 2] * .62  # vien am (vang go, toc): bot anh o-liu
    t[..., 1] = np.where(gan & (t[..., 2] > t[..., 0] + 25), np.minimum(t[..., 1], am + 8), t[..., 1])
    a[975:] = 0  # duoi mep ban: chi con vet nhoe
    x = np.arange(C)  # hai dau mep ban mo dan: khong lo canh cat, khong dinh manh o ben
    a[860:] *= np.clip(np.minimum(x - 14, C - 14 - x) / 36, 0, 1)
    return np.dstack([t, a * 255]).clip(0, 255).astype(np.uint8)

ra, so = [], []
for i in range(24):
    k, n = uon(i); ra.append(tach(k)); so.append(n)
print('so moc giu lai moi khung', so)
hop = np.max([r[..., 3] for r in ra], 0) > 20
ys, xs = np.where(hop)
x0, x1 = max(0, xs.min() - 4), min(C, xs.max() + 5)
y0, y1 = max(0, ys.min() - 4), min(C, ys.max() + 1)
# giua theo tam ghe
rong, cao = (x1 - x0 + S // 2) // S + 1, (y1 - y0) // S
dai = Image.new('RGBA', (rong * 6, cao * 4))
for i, r in enumerate(ra):
    m = r[y0:y0 + cao * S, x0:x0 + rong * S].astype(np.float32)
    m = np.pad(m, ((0, cao * S - m.shape[0]), (0, rong * S - m.shape[1]), (0, 0)))
    al = m[..., 3:] / 255
    n = cv2.resize(np.dstack([m[..., :3] * al, al]), (rong, cao), interpolation=cv2.INTER_AREA)
    na = n[..., 3:]
    n = np.dstack([n[..., 2::-1] / np.maximum(na, 1e-4), na * 255]).clip(0, 255).round().astype(np.uint8)
    dai.paste(Image.fromarray(n), (i % 6 * rong, i // 6 * cao))
noi = os.path.join(A, 'chuga', 'chia-bai.webp')
dai.save(noi, quality=80, alpha_quality=90, method=6)
print('khung', rong, cao, 'dai', dai.size, os.path.getsize(noi), 'byte')
if len(sys.argv) > 1:  # bang soi tren nen toi va nen sang
    for ten, mau in (('toi', (20, 30, 26)), ('sang', (235, 235, 235))):
        s = Image.new('RGBA', dai.size, mau + (255,)); s.alpha_composite(dai); s.convert('RGB').save(os.path.join(sys.argv[1], f'bang-{ten}.png'))
