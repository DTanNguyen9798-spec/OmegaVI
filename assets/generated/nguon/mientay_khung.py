#!/usr/bin/env python3
# Bon loai cua Song Nuoc Mien Tay (chi DEV) tu tam khung chu du an gui: nguon/mientay-khung/<ten>-12.webp (4 cot x 3 hang, nen hong).
# Xuat cadev/lop/<id>.webp (boi 48 khung), <id>b (bong do), <id>h (trung don 24), <id>z (ha 30) va in dong so cho g/luoi.js.
# O thu 12 cua moi tam co dau sao mo cua cong cu tao anh: bo ca o do. Khung xen sinh bang dong quang hoc + luoi bien dang,
# moi khung chi lay diem anh tu MOT khung goc (khong hoa mo hai khung). Can pillow, numpy, opencv.
import math, os
import numpy as np, cv2
from PIL import Image

G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TAU = math.tau
K = 384                      # khung lam viec: o goc 288 dat giua
TEN = {'caloc': 'ca-loc', 'ran': 'ran-ho', 'trau': 'trau', 'casau': 'ca-sau'}
NV, NH, NZ = 48, 24, 30

# ---------- tach nen ----------
def tach(a):
    """a: RGB float. Tra ve RGBA nhan truoc alpha"""
    nen = np.median(a[:8, :8].reshape(-1, 3), 0)
    hong = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; dinh = min(nen[0], nen[2]) - nen[1]
    al = 1 - np.clip((hong - 38) / (dinh - 38 - 30), 0, 1)
    al = np.minimum(al, cv2.erode(al, np.ones((3, 3))) * .75 + al * .25)          # got nua diem anh vien
    al[al < .08] = 0
    rgb = np.clip((a - (1 - al)[..., None] * nen) / np.maximum(al, .15)[..., None], 0, 255)
    nang = np.clip((55 - (rgb[..., 0] - rgb[..., 2])) / 30, 0, 1)               # mieng do (do > lam nhieu) giu nguyen
    du = np.maximum(0, np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] - 6) * nang
    vien = (cv2.erode((al > .9).astype(np.float32), np.ones((7, 7))) < .5)      # sat vien: khu am hong manh tay hon
    du = np.where(vien, np.maximum(0, np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]), du)
    rgb[..., 0] -= du; rgb[..., 2] -= du
    rgb[..., 1] = np.where(vien, np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]) * 1.03), rgb[..., 1])   # tru nen qua tay thi vien am xanh: ghim lai
    return np.dstack([rgb * al[..., None], al * 255]).astype(np.float32)

def nap(id_):
    a = np.asarray(Image.open(os.path.join(G, f'nguon/mientay-khung/{TEN[id_]}-12.webp')).convert('RGB')).astype(np.float32)
    ds = []
    for i in range(11):                                                          # o 12 co dau sao: bo
        x, y = i % 4 * 288, i // 4 * 288
        o = tach(a[y:y + 288, x:x + 288]); f = np.zeros((K, K, 4), np.float32); f[48:336, 48:336] = o
        ds.append(f)
    return ds

# ---------- can diem neo ----------
NEO = {'caloc': (.55, 1.0, 0.0, 1.0), 'ran': (0.0, 1.0, .68, 1.0), 'trau': (0.0, 1.0, 0.0, .45), 'casau': (0.0, .55, 0.0, .6)}  # vung dung de khop: x0 x1 y0 y1 (theo hop khung dau)
def hop(f, nguong=30):
    ys, xs = np.nonzero(f[..., 3] > nguong); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
def xam(f): return (f[..., :3].mean(2) * .6 + f[..., 3] * .4).astype(np.float32)
def can(ds, id_, le=28):
    x0, y0, x1, y1 = hop(ds[0]); a, b, c, d = NEO[id_]
    mx0, mx1, my0, my1 = int(x0 + (x1 - x0) * a), int(x0 + (x1 - x0) * b), int(y0 + (y1 - y0) * c), int(y0 + (y1 - y0) * d)
    mau = xam(ds[0])[my0:my1, mx0:mx1]; ra = [ds[0]]
    for f in ds[1:]:
        g = xam(f)[my0 - le:my1 + le, mx0 - le:mx1 + le]
        r = cv2.matchTemplate(g, mau, cv2.TM_SQDIFF_NORMED); _, _, p, _ = cv2.minMaxLoc(r)
        M = np.float32([[1, 0, le - p[0]], [0, 1, le - p[1]]])
        ra.append(cv2.warpAffine(f, M, (K, K), flags=cv2.INTER_LINEAR))
    return ra

# ---------- thu tu vong lap va khung xen ----------
def nho(f): return cv2.resize(f, (96, 96), interpolation=cv2.INTER_AREA)
def khac(a, b): return float(np.abs(nho(a) - nho(b)).mean())
def vong_ngan(ds, ids):
    """thu tu vong kin co tong khac biet nho nhat (quy hoach dong)"""
    n = len(ids); C = [[khac(ds[i], ds[j]) for j in ids] for i in ids]
    D = {(1, 0): (0.0, [0])}
    for m in range(1, 1 << n):
        for j in range(n):
            if (m, j) not in D: continue
            c, p = D[m, j]
            for k in range(n):
                if m >> k & 1: continue
                key = (m | 1 << k, k); v = c + C[j][k] ** 1.5
                if key not in D or v < D[key][0]: D[key] = (v, p + [k])
    full = (1 << n) - 1
    _, p = min((D[full, j][0] + C[j][0] ** 1.5, D[full, j][1]) for j in range(1, n))
    return [ids[i] for i in p]

DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); DIS.setFinestScale(0); DIS.setVariationalRefinementIterations(10)
_F = {}
def dong(a, b):
    """truong dich: voi diem anh cua a, vi tri tuong ung trong b"""
    k = (id(a), id(b))
    if k not in _F:
        g = lambda f: np.clip(f[..., :3].mean(2) + (255 - f[..., 3]) * .5, 0, 255).astype(np.uint8)
        F = DIS.calc(g(a), g(b), None); _F[k] = cv2.GaussianBlur(F, (0, 0), 3.5)
    return _F[k]
YY, XX = np.mgrid[0:K, 0:K].astype(np.float32)
def lay(f, dx, dy): return cv2.remap(f, XX + dx, YY + dy, cv2.INTER_LINEAR, borderValue=0)
def giua(a, b, u):
    """khung o vi tri u giua a va b: keo mot khung goc gan hon theo dong dich"""
    if u <= .001: return a
    if u >= .999: return b
    if u < .5: F = dong(b, a); return lay(a, F[..., 0] * u, F[..., 1] * u)
    F = dong(a, b); return lay(b, F[..., 0] * (1 - u), F[..., 1] * (1 - u))
def chuoi(ds, thu_tu, n):
    """vong kin n khung qua cac khung goc thu_tu; doan khac nhieu duoc nhieu khung hon"""
    m = len(thu_tu); c = [khac(ds[thu_tu[i]], ds[thu_tu[(i + 1) % m]]) ** .8 + .4 for i in range(m)]
    tong = sum(c); moc = [0.0]
    for x in c: moc.append(moc[-1] + x / tong * n)
    ra = []
    for j in range(n):
        i = max(k for k in range(m) if moc[k] <= j + 1e-6); u = (j - moc[i]) / (moc[i + 1] - moc[i])
        ra.append(giua(ds[thu_tu[i]], ds[thu_tu[(i + 1) % m]], u))
    return ra

# ---------- luoi bien dang ----------
def uon(f, phan=(), song=None):
    """phan: (tam x, y, ban kinh x, y, truc x, y, goc do, dich x, y) theo ti le hop than; song: (x0, x1, bien, pha) uon song tu x1 ve x0"""
    sx, sy = XX.copy(), YY.copy()
    for cx, cy, rx, ry, px, py, goc, dx, dy in phan:
        w = np.clip((1.45 - np.hypot((XX - cx) / rx, (YY - cy) / ry)) / .9, 0, 1); w = w * w * (3 - 2 * w)
        g = -math.radians(goc) * w; co, si = np.cos(g), np.sin(g); u, v = sx - px, sy - py
        sx, sy = px + u * co - v * si - dx * w, py + u * si + v * co - dy * w
    if song:
        x0, x1, bien, pha = song; t = np.clip((x1 - XX) / (x1 - x0), 0, 1)
        sy = sy - bien * t * t * np.sin(TAU * pha - t * 3.6)
    return cv2.remap(f, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderValue=0)

def bp(h, ax, ay, rx, ry, qx, qy, goc, dx=0, dy=0):
    """bo phan theo ti le hop than h = (x0, y0, x1, y1)"""
    x0, y0, x1, y1 = h; w, t = x1 - x0, y1 - y0
    return (x0 + ax * w, y0 + ay * t, rx * w, ry * t, x0 + qx * w, y0 + qy * t, goc, dx, dy)

S = lambda t, ph=0.0: math.sin(TAU * (t + ph))
def dong_tac(id_, h, t, k=0.0):
    """cu dong them cho vong boi (k: do manh khi dinh don)"""
    if id_ == 'caloc':
        return [bp(h, .88, .70, .14, .22, .70, .52, 5 * max(0, S(t, .2)) + 8 * k)], (h[0], h[0] + (h[2] - h[0]) * .62, (h[3] - h[1]) * (.085 + .1 * k), t * 2)
    if id_ == 'ran':
        return [bp(h, .50, .28, .34, .34, .52, .78, 5.5 * S(t) + 9 * k), bp(h, .68, .10, .22, .14, .48, .24, 5 * S(t * 2, .1) - 14 * k)], None
    if id_ == 'trau':
        return [bp(h, .80, .38, .24, .30, .60, .38, 2.5 * S(t * 2) + 11 * k, 0, 2 * S(t * 2, .2)), bp(h, .03, .56, .045, .12, .10, .40, 13 * S(t * 2, .3))], None
    return [bp(h, .35, .14, .26, .18, .16, .34, 8 * S(t) + 12 * k),                          # quat duoi
            bp(h, .17, .22, .14, .16, .22, .42, 6 * S(t, -.18)),
            bp(h, .25, .86, .11, .16, .30, .66, 15 * S(t * 2), 6 * S(t * 2, .25), 0),         # chan truoc gan
            bp(h, .07, .66, .09, .17, .14, .50, -13 * S(t * 2, .15), -4 * S(t * 2), 0),       # chan sau
            bp(h, .74, .84, .12, .14, .66, .66, 13 * S(t * 2, .5), 5 * S(t * 2, .75), 0)], None  # chan truoc xa

# ---------- ve ----------
def tren(nen, f):
    return f + nen * (1 - f[..., 3:] / 255)
def bien(f, goc=0.0, sx=1.0, sy=1.0, dx=0.0, dy=0.0, tam=None):
    cx, cy = tam or (K / 2, K / 2); r = math.radians(goc)
    M = np.float32([[math.cos(r) * sx, -math.sin(r) * sy, 0], [math.sin(r) * sx, math.cos(r) * sy, 0]])
    M[:, 2] = (cx + dx, cy + dy) - M[:, :2] @ (cx, cy)
    return cv2.warpAffine(f, M, (K, K), flags=cv2.INTER_LINEAR, borderValue=0)
def nhuom(f, mau, a):
    o = f.copy(); al = f[..., 3:] / 255; o[..., :3] = f[..., :3] * (1 - a) + np.array(mau, np.float32) * al * a; return o
def hat(ds, mau):
    """ds: (x, y, r, alpha): giot nuoc / tia sang"""
    m = np.zeros((K, K), np.float32)
    for x, y, r, a in ds:
        if a > .02 and r > .4: cv2.circle(m, (int(x), int(y)), max(1, int(round(r))), float(a), -1, cv2.LINE_AA)
    m = np.maximum(m, cv2.GaussianBlur(m, (0, 0), 2.4) * .8)
    return np.dstack([m[..., None] * np.array(mau, np.float32), m * 255])
def bung(cx, cy, v, n, seed, r=120, nang=60):
    R = np.random.default_rng(seed); ds = []
    for i in range(n):
        g = TAU * (i + R.random() * .7) / n; l = r * (.25 + .75 * R.random()) * (1 - (1 - v) ** 2)
        ds.append((cx + math.cos(g) * l, cy + math.sin(g) * l * .75 + nang * v * v, (1.2 + 3.2 * R.random()) * (1 - v * .6), (1 - v) ** .8))
    return ds

def boi(id_, ds):
    """48 khung di chuyen"""
    thang = [0, 1, 2, 3, 4, 5, 10] if id_ == 'caloc' else list(range(11))       # ca loc: o 7..10 cong manh, de danh cho trung don
    thu_tu = vong_ngan(ds, thang); khung = chuoi(ds, thu_tu, NV); h = hop(ds[0])
    return [uon(f, *dong_tac(id_, h, i / NV)) for i, f in enumerate(khung)], thu_tu

DON = {'caloc': [0, 6, 9, 7, 8, 6, 0], 'ran': [1, 4, 5, 3, 6, 1], 'trau': [0, 5, 7, 9, 10, 0], 'casau': [8, 5, 0, 2, 9, 8]}  # chuoi khung goc khi dinh don
def tu_the(id_, ds, u):
    p = DON[id_]; x = min(u, .9999) * (len(p) - 1); i = int(x)
    return giua(ds[p[i]], ds[p[i + 1]], x - i)

def trung(id_, ds):
    h = hop(ds[0]); cx, cy = (h[0] + h[2]) / 2, (h[1] + h[3]) / 2; ra = []
    for i in range(NH):
        v = i / (NH - 1); giat = math.exp(-v * 3.2) * math.sin(v * 17); manh = math.sin(math.pi * min(1, v * 1.5)) * (1 - v)
        f = uon(tu_the(id_, ds, v), *dong_tac(id_, h, v, manh))
        f = bien(f, goc=-9 * giat, sx=1 - .10 * manh, sy=1 + .09 * manh, dx=-22 * manh + 7 * giat, dy=5 * giat, tam=(cx, cy))
        f = nhuom(f, (255, 246, 225), .85 * max(0, 1 - v * 5)); f = nhuom(f, (255, 60, 40), .35 * manh)
        if i < NH - 2:
            w = min(1, v * 1.25); f = tren(f, hat(bung(cx + 40, cy, w, 26, 5), (255, 236, 170))); f = tren(f, hat(bung(cx, cy + 30, w, 18, 9, 100, 90), (190, 230, 255)))
        ra.append(f)
    return ra

def ha(id_, ds):
    """vung vay, loe trang, roi vo thanh manh va bot nuoc"""
    h = hop(ds[0]); cx, cy = (h[0] + h[2]) / 2, (h[1] + h[3]) / 2; ra = []
    cuoi = None; R = np.random.default_rng(11); VO = 16
    tam = [(R.uniform(h[0], h[2]), R.uniform(h[1], h[3])) for _ in range(34)]
    nhan = np.argmin(np.stack([(XX - x) ** 2 + (YY - y) ** 2 for x, y in tam]), 0)
    for i in range(NZ):
        if i < VO:
            v = i / VO; s = math.sin(v * TAU * 2.5)
            f = uon(tu_the(id_, ds, (v * 2) % 1), *dong_tac(id_, h, v * 2.5, math.sin(math.pi * v)))
            f = bien(f, goc=13 * s * (1 - v * .3) - 22 * v, sx=1 + .08 * math.sin(math.pi * v), sy=1 + .08 * math.sin(math.pi * v), dy=-14 * math.sin(math.pi * v), tam=(cx, cy))
            f = nhuom(f, (255, 246, 225), max(.75 * max(0, 1 - v * 6), max(0, (v - .75) * 3.6)))
            if i < 10: f = tren(f, hat(bung(cx, cy, i / 10, 28, 3), (255, 226, 150)))
            cuoi = f
        else:
            v = (i - VO) / (NZ - 1 - VO); f = np.zeros((K, K, 4), np.float32)
            for j, (x, y) in enumerate(tam):
                m = cuoi * (nhan == j)[..., None]
                if not m[..., 3].any(): continue
                d = max(1.0, math.hypot(x - cx, y - cy)); bay = 95 * (1 - (1 - v) ** 2)
                m = bien(m, goc=(j % 7 - 3) * 45 * v, sx=1 - .55 * v, sy=1 - .55 * v, dx=(x - cx) / d * bay, dy=(y - cy) / d * bay + 75 * v * v, tam=(x, y))
                f = tren(f, m * max(0, 1 - v) ** 1.1)
            f = tren(f, hat(bung(cx, cy, min(.999, v), 44, 21, 150, 70), (200, 235, 255)))
            if v < .4: f = tren(f, hat([(cx, cy, 52 * (1 - v / .4), .75 * (1 - v / .4))], (255, 250, 230)))
        ra.append(f)
    ra[-1] = np.zeros((K, K, 4), np.float32)
    return ra

# ---------- xuat ----------
def thuong(f):
    al = f[..., 3:]; rgb = np.where(al > .5, f[..., :3] * 255 / np.maximum(al, .5), 0)
    return Image.fromarray(np.clip(np.dstack([rgb, al]), 0, 255).astype(np.uint8))
def hop_chung(ds, le=2):
    u = np.max(np.stack([f[..., 3] for f in ds]), 0); ys, xs = np.nonzero(u > 10)
    return max(0, xs.min() - le), max(0, ys.min() - le), min(K, xs.max() + 1 + le), min(K, ys.max() + 1 + le)
def dai(ten, ds, cot, bb, k=1.0, q=76, aq=70):
    w, h = round((bb[2] - bb[0]) * k), round((bb[3] - bb[1]) * k)
    o = Image.new('RGBA', (w * cot, h * math.ceil(len(ds) / cot)), (0, 0, 0, 0))
    for i, f in enumerate(ds): o.paste(thuong(f[bb[1]:bb[3], bb[0]:bb[2]]).resize((w, h), Image.LANCZOS), (i % cot * w, i // cot * h))
    p = os.path.join(G, f'cadev/lop/{ten}.webp'); o.save(p, 'WEBP', quality=q, alpha_quality=aq, method=5)
    return os.path.getsize(p) // 1000

# don vi cua g/luoi.js: be ngang (hoac cao) than o khung dau, va tam hinh so voi tam con
CO = {'caloc': ('rong', 120, 0), 'ran': ('cao', 88, -8), 'trau': ('rong', 116, -2), 'casau': ('rong', 136, 0)}
def khung_boi(id_):
    ds = can(nap(id_), id_); v, thu_tu = boi(id_, ds); return ds, v, thu_tu

def xuat(id_):
    ds, v, thu_tu = khung_boi(id_)
    h0 = hop(ds[0]); kieu, dv, ty = CO[id_]; upp = dv / ((h0[2] - h0[0]) if kieu == 'rong' else (h0[3] - h0[1]))
    bv = hop_chung(v); cx, cy = (bv[0] + bv[2]) / 2, (bv[1] + bv[3]) / 2
    so = lambda bb: [round(float((bb[0] - cx) * upp), 2), round(float((bb[1] - cy) * upp + ty), 2), round(float((bb[2] - bb[0]) * upp), 2), round(float((bb[3] - bb[1]) * upp), 2)]
    kb = [dai(id_, v, 8, bv)]
    bong = [np.dstack([np.zeros((K, K, 3), np.float32), cv2.GaussianBlur(f[..., 3], (0, 0), 5)]) for f in v]
    kb.append(dai(id_ + 'b', bong, 8, bv, .25, 60, 50))
    t = trung(id_, ds); bt = hop_chung(t); kb.append(dai(id_ + 'h', t, 6, bt, .9, 72, 60))
    z = ha(id_, ds); bz = hop_chung(z); kb.append(dai(id_ + 'z', z, 6, bz, .8, 70, 60))
    print(f'{id_}: [{NV}, 8, {", ".join(map(str, so(bv)))}], {id_}h: [{NH}, 6, {", ".join(map(str, so(bt)))}], {id_}z: [{NZ}, 6, {", ".join(map(str, so(bz)))}],')
    print('   thu tu', thu_tu, 'KB', kb, flush=True)

if __name__ == '__main__':
    for id_ in TEN:
        if id_ != 'casau': xuat(id_)        # ca sau chua: quai2.py (hinh moi cua chu du an)
