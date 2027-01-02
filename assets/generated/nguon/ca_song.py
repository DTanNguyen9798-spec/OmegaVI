# Ca va bien tu hinh chu du an (chuga/ca, chuga/dot2, chuga/dot3, boss/bach-tuoc-*), CHI DEV. Thay loai_moi() cua chuga_ca.py, phan ca trong bien_the() cua chuga.py, rong() cua chuga_dot3.py.
# Chay lai: python3 ca_song.py [ten loai...] (khong ten: tat ca)   can numpy, scipy, pillow, opencv-python-headless. So lieu ghi vao bienthe.json; python3 ca_song.py js: in dong LU_ANH de chep vao g/luoi.js
#
# Moi tu the chu du an ve duoc gan mot XUONG SONG (diem vai, huong, ba he so cong, ti le), tim bang cach khop tu dong voi tu the goc.
#   1. Duoi thang moi tu the theo xuong: cac tu the chong khit len nhau, duoi cuon len hay cuon xuong deu ve mot cho, nen noi giua hai tu the khong bong ma
#      (dong chay quang hoc cho phan con lai, vien noi bang khoang cach co dau nen luon sac).
#   2. Vay, rau, gai, xuc tu: tu tach bang phep mo hinh thai (phan mong nho ra ngoai than), moi diem quat quanh goc vay gan nhat voi pha rieng. Long den, banh rang, chuong sua: khai bao rieng.
#   3. Uon xuong: song chay tu vai ra duoi, dau lac nguoc nhe. Trung don: bat dau o tu the cuon that cua chu du an roi bung ve dang boi.
#   4. Danh bong: tuong phan, net, vien sang, van nuoc chay tren lung, phan phat sang dap nhip va toa quang.
import os, sys, json
import numpy as np, cv2
from PIL import Image
from scipy.optimize import minimize
import chuga as C
import chuga_ca as K
import chuga_dot3 as D3

LOP = K.LOP; TAU = 2 * np.pi
SO, SO_N, SO_H = 30, 24, 24; BOSS = 48

# ---------- xuong ----------
VAI = .3; S_ = np.linspace(-.35, 1.35, 120); DS = S_[1] - S_[0]
U_ = np.clip((S_ - VAI) / (1 - VAI), 0, 1.3)

def xuong(q, L, song=None, co=None):
    """q = [x vai, y vai, huong, cong 1, 2, 3, ti le]; tra ve diem va huong doc theo than (s = 0 mom, 1 duoi)"""
    x, y, a, c1, c2, c3, k = q; th = a + c1 * U_ + c2 * U_ ** 2 + c3 * U_ ** 3
    if song is not None: th = th + song
    b = L * k * DS * (1 if co is None else co); dx, dy = -np.cos(th) * b, np.sin(th) * b
    X = np.cumsum(dx) - dx / 2; Y = np.cumsum(dy) - dy / 2; i = np.searchsorted(S_, VAI)
    return X - X[i] + x, Y - Y[i] + y, th, k

def ban_do(ra, tu, W, H, b=3):
    """voi moi diem anh ra: chieu len xuong 'ra', lay cung vi tri tren xuong 'tu'"""
    X, Y, T, k = ra; X2, Y2, T2, k2 = tu; n = len(X); nho = (W // b + 2, H // b + 2)
    gx, gy = np.meshgrid(np.arange(nho[0], dtype=np.float32) * b, np.arange(nho[1], dtype=np.float32) * b); qx, qy = gx.ravel(), gy.ravel()
    i = ((qx[:, None] - X[None]) ** 2 + (qy[:, None] - Y[None]) ** 2).argmin(1)
    ex, ey = qx - X[i], qy - Y[i]; c, s = np.cos(T[i]), np.sin(T[i]); doc = -ex * c + ey * s; ngang = ex * s + ey * c
    d1, d2 = np.hypot(np.gradient(X), np.gradient(Y))[i], np.hypot(np.gradient(X2), np.gradient(Y2))[i]
    f = doc / d1; f = np.where((i > 0) & (i < n - 1), np.clip(f, -.5, .5), f); v = np.clip(i + f, 0, n - 1); thua = i + f - v; j = np.arange(n, dtype=float); t2 = np.interp(v, j, T2)
    sx = np.interp(v, j, X2) - thua * d2 * np.cos(t2) + ngang * k2 / k * np.sin(t2); sy = np.interp(v, j, Y2) + thua * d2 * np.sin(t2) + ngang * k2 / k * np.cos(t2)
    M = np.float32([[1 / b, 0, 0], [0, 1 / b, 0]])
    return [cv2.warpAffine(cv2.GaussianBlur(m.reshape(gx.shape).astype(np.float32), (0, 0), .8), M, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP) for m in (sx, sy)]

def lay(a, mx, my, noi=cv2.INTER_CUBIC): return np.clip(cv2.remap(a, mx.astype(np.float32), my.astype(np.float32), noi, borderMode=cv2.BORDER_CONSTANT), 0, 255)

def khoi_lon(a):  # chi giu manh lon nhat (than), bo bot va tia quanh ca khi khop xuong
    n, l, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 110).astype(np.uint8))
    return a * (l == 1 + st[1:, 4].argmax())[..., None].astype(np.float32)

def truc(a):
    ys, xs = np.nonzero(khoi_lon(a)[..., 3] > 110); cx, cy = xs.mean(), ys.mean(); w, v = np.linalg.eigh(np.cov(xs - cx, ys - cy)); d = v[:, 1]; d = -d if d[0] > 0 else d
    t = (xs - cx) * d[0] + (ys - cy) * d[1]; L = t.max() - t.min(); k = VAI * L + t.min()
    return [cx + d[0] * k, cy + d[1] * k, np.arctan2(d[1], -d[0]), 0, 0, 0, 1], L

def nho_lai(a, f): return cv2.GaussianBlur(cv2.resize(a, None, fx=f, fy=f, interpolation=cv2.INTER_AREA), (0, 0), 1.6)

def khop(goc, qg, L, b, cuon=1.6):
    """tim xuong cua tu the b sao cho duoi thang no thi trung tu the goc"""
    f = 90 / L; A, B = nho_lai(khoi_lon(goc), f), nho_lai(khoi_lon(b), f); W, H = int(L * f * 1.5), int(L * f * 1.1)
    chuan = xuong([W * .5 + .2 * L * f, H / 2, 0, 0, 0, 0, 1], L * f); co = lambda q: xuong([q[0] * f, q[1] * f, *q[2:]], L * f)
    T = lay(A, *ban_do(chuan, co(qg), W, H), cv2.INTER_LINEAR); gx = np.linspace(.6, 1.6, W)[None]
    def q_(v): return [v[0] * 40, v[1] * 40, v[2], v[3], v[4], v[5], 1 + v[6] * .2]
    def sai(v): return float((np.abs(lay(B, *ban_do(chuan, co(q_(v)), W, H), cv2.INTER_LINEAR) - T).mean(2) * gx).mean()) + 3 * max(0, abs(v[6]) - .6) + .02 * abs(v[5]) + .02 * abs(v[4])
    lan = lambda v, d, n: minimize(sai, v, method='Nelder-Mead', options={'maxfev': n, 'initial_simplex': np.vstack([v, v + np.diag(d)])})
    ys, xs = np.nonzero(khoi_lon(b)[..., 3] > 110); hx, hy = np.percentile(xs, 82), ys[xs > np.percentile(xs, 62)].mean(); tot = None
    for a in (-.5, 0, .5):
        for c in (-cuon, 0, cuon):
            r = lan(np.array([(hx - .1 * L) / 40, hy / 40, a, c, 0, 0, 0]), [.5, .5, .25, .5, .4, .4, .3], 130)
            if tot is None or r.fun < tot.fun: tot = r
    r = lan(tot.x, [.12, .12, .1, .2, .2, .2, .1], 500); return q_(r.x), r.fun

# ---------- noi hai tu the da duoi thang ----------
def sd(a): m = (a > 110).astype(np.uint8); return cv2.distanceTransform(m, cv2.DIST_L2, 3) - cv2.distanceTransform(1 - m, cv2.DIST_L2, 3)

def noi(a, b, t, ab, ba):
    if t <= 0: return a
    s = np.clip((t - .2) / .6, 0, 1); s = s * s * (3 - 2 * s); A, B = K.keo(a, ab, t), K.keo(b, ba, 1 - t); dA, dB = sd(A[..., 3]), sd(B[..., 3]); aA, aB = A[..., 3], B[..., 3]
    cung = np.clip(cv2.GaussianBlur(((1 - s) * dA + s * dB).astype(np.float32), (0, 0), .7) + .5, 0, 1); wA, wB = (1 - s) * np.clip(aA / 60, 0, 1) + 1e-4, s * np.clip(aB / 60, 0, 1) + 1e-4
    phu = (aA * wA + aB * wB) / (wA + wB); mau = (A[..., :3] * wA[..., None] + B[..., :3] * wB[..., None]) / np.maximum(1, aA * wA + aB * wB)[..., None]
    quang = aA * (1 - s) * (dA < -2.5) + aB * s * (dB < -2.5); al = cung * phu + (1 - cung) * quang
    return np.dstack([np.clip(mau, 0, 1) * al[..., None], al]).astype(np.float32)

class Vong:
    """day tu the da duoi thang; khep: quay lai tu the dau"""
    def __init__(s, ds, khep):
        s.ds = ds; s.cap = [] if len(ds) < 2 else list(zip(ds, ds[1:] + ds[:1])) if khep else list(zip(ds, ds[1:])); s.fl = [(K.dong(a, b), K.dong(b, a)) for a, b in s.cap]
    def __call__(s, u):  # u 0..1
        if not s.cap: return s.ds[0]
        if u >= 1: return s.cap[-1][1]
        p = u * len(s.cap); k = int(p); return noi(*s.cap[k], p - k, *s.fl[k])

# ---------- vay ----------
def mat_vay(a, r):
    """phan mong nho ra ngoai than: do xa goc vay (px) va huong tu goc vay ra"""
    m = (a[..., 3] > 90).astype(np.uint8); than = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
    n, l, st, _ = cv2.connectedComponentsWithStats(than)
    if n > 1: than = (l == 1 + st[1:, 4].argmax()).astype(np.uint8)
    d, nh = cv2.distanceTransformWithLabels(1 - than, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.nonzero(than); tra = np.zeros((nh.max() + 1, 2), np.float32); tra[nh[ys, xs]] = np.stack([xs, ys], 1)
    H, W = d.shape; gy, gx = np.mgrid[0:H, 0:W].astype(np.float32); g = tra[nh]; lam = lambda z, k=5: cv2.GaussianBlur(z.astype(np.float32), (0, 0), k)
    return lam(d, 3), lam(gx - g[..., 0]), lam(gy - g[..., 1]), lam(g[..., 0], 9), lam(g[..., 1], 9), than

def phan(gx, gy, vung, tam, goc):
    """quay mem mot vung bau duc (x, y, rx, ry) quanh tam mot goc: tra do lech lay mau"""
    x, y, rx, ry = vung; w = np.clip(1.5 - np.hypot((gx - x) / rx, (gy - y) / ry), 0, .5) * 2; w = w * w * (3 - 2 * w); c, s = np.cos(goc * w), np.sin(goc * w); X, Y = gx - tam[0], gy - tam[1]
    return X * c + Y * s - X, -X * s + Y * c - Y

# ---------- danh bong ----------
def danh_bong(f, p, o, gx, gy):
    a = f[..., 3:] / 255; c = f[..., :3] / np.maximum(f[..., 3:], 1); he = o.get('he', 1); gx, gy = gx / he, gy / he  # he: do net gap may lan bo thuong (ca_trum_net.py)
    c = c + (c - cv2.GaussianBlur(c, (0, 0), 1.1 * he)) * o.get('net', .55)  # net
    lon = cv2.GaussianBlur(c * a, (0, 0), 14 * he) / np.maximum(cv2.GaussianBlur(a[..., 0], (0, 0), 14 * he)[..., None], .05); c = np.clip(c + (c - lon) * .16 * (a > .5), 0, 1)  # khoi ro hon
    c = c + (c * c * (3 - 2 * c) - c) * o.get('tuong', .5); xam = c.mean(2, keepdims=True); c = xam + (c - xam) * o.get('dam', 1.14)
    al = a[..., 0]; d = cv2.GaussianBlur(al, (0, 0), 2.2 * he); tren = np.clip(al - np.roll(d, round(3 * he), 0), 0, 1) * al; duoi_ = np.clip(al - np.roll(d, -round(4 * he), 0), 0, 1) * al  # vien sang phia tren, toi phia duoi
    m = np.array(o.get('vien', (190, 235, 255))) / 255.
    van = np.sin(gx * .052 + 1.3 * np.sin(gy * .045 + p) + p) + np.sin(gx * .031 - gy * .06 - 1.1 * np.sin(gx * .03 - p) - p); van = np.clip(1 - np.abs(van) * 1.5, 0, 1) ** 2  # van nuoc nang chay tren lung
    ys = np.nonzero(al > .5)[0]; y0, y1 = (np.percentile(ys, 5), np.percentile(ys, 95)) if len(ys) else (0, 1); lung = np.clip(1.1 - 1.7 * (gy - y0) / max(1, y1 - y0), 0, 1)
    c = c * (1 - .38 * duoi_[..., None]) + m * (tren[..., None] * o.get('ria', .6) + (van * lung * o.get('van', .2))[..., None] * (.3 + c.mean(2, keepdims=True)))
    al2 = np.zeros_like(al); mau2 = np.zeros_like(c)
    if 'quang' in o: al2 = cv2.GaussianBlur(al, (0, 0), 9 * he) * (.4 + .12 * np.sin(p)); mau2 = al2[..., None] * np.array(o['quang']) / 255.  # quang mem om than
    if 'phat' in o:  # phan phat sang: theo mau (do tong mau, do rong), dap nhip chay tu dau ra duoi
        h, rg, mm = o['phat']; x = cv2.cvtColor((np.clip(c, 0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32); dh = np.abs((x[..., 0] * 2 - h + 180) % 360 - 180); mm = np.array(mm) / 255.
        e = np.clip(1.3 * (1 - dh / rg), 0, 1) * np.clip((x[..., 1] - 60) / 90, 0, 1) * np.clip((x[..., 2] - 130) / 90, 0, 1) * al; e = e * (.62 + .5 * np.sin(p * 2 - gx * .03))
        q = cv2.GaussianBlur(e, (0, 0), 5) * .9 + cv2.GaussianBlur(e, (0, 0), 13); c = c + mm * (e * .4 + q * .4)[..., None]; q = np.clip(q * .75, 0, .75); al2 = np.maximum(al2, q); mau2 = np.maximum(mau2, q[..., None] * mm)
    n = (1 - al)[..., None]; return np.dstack([np.clip(c, 0, 1) * al[..., None] + np.minimum(mau2, al2[..., None]) * n, al + al2 * (1 - al)]).astype(np.float32) * 255

# ---------- xuat ----------
def luu_dai(ten, ds, cot, tran=400, q0=80):
    h, w = ds[0].shape[:2]; S = np.zeros((h * -(-len(ds) // cot), w * cot, 4), np.uint8)
    for i, f in enumerate(ds): S[i // cot * h:(i // cot + 1) * h, i % cot * w:(i % cot + 1) * w] = np.array(Image.fromarray(np.clip(f, 0, 255).round().astype(np.uint8), 'RGBa').convert('RGBA'))
    im = Image.fromarray(S); p = os.path.join(LOP, ten + '.webp')
    for q in range(q0, 40, -7):
        im.save(p, quality=q, alpha_quality=80, method=4)
        if os.path.getsize(p) <= tran * 1000: break
    return os.path.getsize(p) // 1000

def bong(ten, ds, cot):
    B = []
    for x in ds:
        h, w = x.shape[:2]; a = cv2.GaussianBlur(cv2.resize(x[..., 3], (w // 2, h // 2), interpolation=cv2.INTER_AREA), (0, 0), 2.5); B.append(np.dstack([a * 2 / 255, a * 8 / 255, a * 30 / 255, a]))
    luu_dai(ten + 'b', B, cot, 90, 50)

def xuat(ten, ra, px, c, cx, cy, cot=6, tran=400):
    """ra: hau to -> khung; px: diem anh xuat moi diem anh dung; c: don vi (1/100 chieu dai) moi diem anh dung; (cx, cy): goc toa do"""
    for hau, ds in ra.items():
        H, W = ds[0].shape[:2]; al = np.max([x[..., 3] for x in ds], 0) > 10; yy, xx = np.nonzero(al); x0, x1, y0, y1 = max(0, xx.min() - 3), min(W, xx.max() + 4), max(0, yy.min() - 3), min(H, yy.max() + 4)
        w, h = round((x1 - x0) * px / 2) * 2, round((y1 - y0) * px / 2) * 2; ds = [cv2.resize(x[y0:y1, x0:x1], (w, h), interpolation=cv2.INTER_AREA) for x in ds]; so = lambda v: round(float(v), 2)
        kb = luu_dai(ten + hau, ds, cot, tran); C.ghi_bt(ten + hau, {'anh': [len(ds), cot, so((x0 - cx) * c), so((y0 - cy) * c), so((x1 - x0) * c), so((y1 - y0) * c)]}); print('   ', hau or 'boi', kb, 'KB', (w, h), flush=True)
        if not hau: bong(ten, ds, cot)

def dung(ten, dai, poses, boi, don=(), nhanh=(), **o):
    """poses: PIL, dau ben PHAI. boi, nhanh, don: chi so tu the. goc: tu the thang nhat lam chuan"""
    A = [K.nhan(m) for m in poses]; g = o.get('goc', boi[0]); qg, L = truc(A[g]); can = sorted({g, *boi, *don, *nhanh}); Q = {g: qg}; sl = {}
    if 'nghieng' in o: qg[2] = o['nghieng']
    for i in can:
        if i != g: Q[i], sl[i] = khop(A[g], qg, L, A[i])
    z = 1.25; W, H = int(L * z * 1.5), int(L * z * o.get('khungcao', 1.5)); vx, vy = W / 2 + .2 * L * z, H / 2; chuan = [vx, vy, 0, 0, 0, 0, z]
    CH = {i: lay(A[i], *ban_do(xuong(chuan, L), xuong(Q[i], L), W, H)) for i in can}  # da duoi thang, phong 1,25 lan cho net
    gy, gx = np.mgrid[0:H, 0:W].astype(np.float32); M = CH[g]; d, hx, hy, rx, ry, than = mat_vay(M, max(3, int(L * z * o.get('than', .07)))); ys, xs = np.nonzero(M[..., 3] > 110); X = lambda u: xs.min() + u * (xs.max() - xs.min()); Y = lambda v: ys.min() + v * (ys.max() - ys.min())
    def khung_(tex, p, bien=1., thang=None, rung=0., bo_song=1.):
        """tex: anh da duoi thang; p: pha; thang: xuong muc tieu (mac dinh dang boi)"""
        k = np.clip(d / (L * z * .25), 0, 1); goc = o.get('vay', .2) * bien * k ** .7 * (np.sin(p + rx * .021 + ry * .03 - d * .03) + .45 * np.sin(2 * p - rx * .035 + ry * .02 - d * .05))  # moi vay mot pha theo goc vay
        dx, dy = hy * goc, -hx * goc
        for vung, tam, bd, ph, nh in o.get('phan', ()):
            ax, ay = phan(gx, gy, (X(vung[0]), Y(vung[1]), vung[2] * L * z, vung[3] * L * z), (X(tam[0]), Y(tam[1])), bd * bien * np.sin(p * nh + ph)); dx, dy = dx + ax, dy + ay
        if 'banh' in o:
            bx, by, br = X(o['banh'][0]), Y(o['banh'][1]), o['banh'][2] * L * z; w = (np.hypot(gx - bx, gy - by) < br).astype(np.float32); c, s = np.cos(p), np.sin(p); dx = dx * (1 - w) + w * ((gx - bx) * c + (gy - by) * s + bx - gx); dy = dy * (1 - w) + w * (-(gx - bx) * s + (gy - by) * c + by - gy)
        if 'chuong' in o:  # sua: chuong bop phong
            w = np.clip((gx - X(o['chuong'])) / (L * z * .12), 0, 1); dy = dy + (gy - vy) * .2 * w * np.sin(p); dx = dx + .03 * L * z * w * np.sin(p)
        f = lay(tex, gx + dx, gy + dy); am = o.get('song', .8) * bien * bo_song
        song = am * U_ ** .9 * np.sin(p - o.get('chay', 2.3) * U_) - .09 * am * np.sin(p - .5); co = 1 - .12 * min(1, am) * np.clip(U_ - .45, 0, 1) * (1 + np.cos(2 * p - 3))
        q = list(thang or chuan); q[2] += rung; return danh_bong(lay(f, *ban_do(xuong(q, L, song, co), xuong(chuan, L), W, H)), p, o, gx, gy)
    so = o.get('so', SO); ra = {}; V = Vong([CH[i] for i in boi], True); ra[''] = [khung_(V(i / so), i / so * TAU) for i in range(so)]
    if nhanh: V = Vong([CH[i] for i in nhanh], True); ra['n'] = [khung_(V(i / SO_N), i / SO_N * TAU, 1.35) for i in range(SO_N)]
    # trung don: tu tu the cuon that (xuong that, bot nghieng) bung ve khung boi dau tien
    dd = list(don) or [boi[len(boi) // 2]]; V = Vong([CH[i] for i in dd] + [CH[boi[0]]], False)
    Qd = [[vx, vy, np.clip(Q[i][2], -.6, .6), *Q[i][3:6], z] for i in dd] if don else [[vx, vy, .2, -1.1, 0, 0, z]]; Qd.append(chuan); f = []
    for i in range(SO_H):
        u = i / (SO_H - 1); t = u ** .85 * (len(Qd) - 1); k = min(int(t), len(Qd) - 2); e = t - k; e = e * e * (3 - 2 * e); q = [a * (1 - e) + b * e for a, b in zip(Qd[k], Qd[k + 1])]
        giat = (1 - u) ** 1.5; q[0] += L * z * .03 * giat * np.sin(i * 2.1); f.append(khung_(V(t / (len(Qd) - 1)), u * TAU, 1 + .8 * giat, q, .1 * giat * np.sin(i * 1.7), u ** 2))
    ra['h'] = f; rong = min(o.get('rong', 340), round(dai * 1.65)); xuat(ten, ra, rong / (L * z * 1.08), 92 / (L * z), vx - .2 * L * z, vy, o.get('cot', 6)); print(ten, 'khop', {i: round(v, 2) for i, v in sl.items()}, flush=True); return CH

# ---------- cac loai ----------
def mot(t, lat=True): p = K.tach('ca/' + t, 1)[0]; return K.lat(p) if lat else p
CAM, LAM, LUC, HONG = (255, 120, 30), (70, 220, 255), (70, 255, 170), (255, 90, 230)
VANG = (255, 226, 140)
LOAI = {}
def dk(ten, dai, lay_, *a, **o): LOAI[ten] = (dai, lay_, a, o)
def goc(tep): return lambda: sum((K.lat(h) for h in K.tach('goc/' + tep, 3)), [])
def hang5(i, lat=False): return lambda: (lambda p: K.lat(p) if lat else p)(K.tach('ca/ca-32', 5)[i])

dk('cduoiquat', 108, lambda: mot('ca-00', False), (1, 2, 0), song=.55, vay=.34, than=.06, quang=(110, 220, 255))
dk('cmapmay', 270, lambda: mot('ca-01', False), (1, 2, 3), (0,), song=.75, vay=.12, than=.05, phat=(185, 40, LAM))
dk('clongden', 188, lambda: mot('ca-02'), (3, 2, 1), (0,), goc=3, song=.6, vay=.2, than=.11, phat=(155, 35, LUC), phan=[((.93, .3, .13, .2), (.75, .05), .22, 0, 1)])
dk('ctre', 128, lambda: mot('ca-03'), (1,), (0, 3), song=.95, vay=.3, than=.045, quang=(190, 220, 255))
dk('csutu', 112, lambda: mot('ca-04'), (1, 2, 0), song=.55, vay=.3, than=.08, vien=VANG)
dk('cnganha', 180, lambda: mot('ca-05'), (0, 2, 3), song=.4, vay=.3, than=.06, phat=(285, 50, HONG), quang=(120, 90, 255))
dk('crongvang', 240, lambda: mot('ca-06'), (1,), (3, 0, 2), song=.85, vay=.28, than=.06, vien=VANG, phat=(45, 14, (255, 190, 60)))
dk('csua', 150, lambda: [m.transpose(Image.FLIP_LEFT_RIGHT).rotate(-90, expand=True) for m in mot('ca-07')], (0, 1, 3), goc=0, song=.5, vay=.22, than=.1, chuong=.8, phat=(290, 40, HONG), quang=(130, 120, 255))
dk('choinuoc', 148, lambda: mot('ca-13'), (1, 2), goc=1, song=.3, vay=.22, than=.1, vien=VANG, banh=(.42, .5, .125), phat=(140, 40, LUC))
dk('cphale', 84, lambda: mot('ca-14'), (1, 3), (0, 2), song=.6, vay=.2, than=.07, quang=(200, 230, 255))
dk('chonma', 134, lambda: mot('ca-15'), (1, 3), (0, 2), song=.8, vay=.45, than=.06, quang=(70, 240, 230))
dk('cdungnham', 112, lambda: mot('ca-16'), (1, 3), (0, 2), song=.7, vay=.2, than=.06, vien=(255, 170, 90), phat=(18, 22, CAM))
dk('ctrang', 112, lambda: mot('ca-17'), (1, 3), (0, 2), song=.5, vay=.24, than=.12, quang=(190, 190, 255))
dk('cneon', 280, lambda: mot('ca-18'), (3,), (0, 2), nhanh=(1,), song=.7, vay=.14, than=.035, phat=(300, 40, HONG))
dk('cmattroi', 170, lambda: mot('ca-19'), (1, 2, 0), song=.35, vay=.26, than=.14, nghieng=0, vien=VANG, quang=(255, 200, 80))
dk('cgiapngoc', 290, lambda: mot('ca-20'), (3, 1), (0, 2), song=.75, vay=.2, than=.055, phat=(140, 35, LUC))
dk('culinh', 230, lambda: mot('ca-30'), (3, 1), (0, 2), song=.75, vay=.25, than=.05, phat=(180, 30, LAM), quang=(40, 200, 220))
dk('ckimlong', 240, lambda: mot('ca-29') + sum((K.lat(h) for h in K.tach('ca/ca-31', 2)), []), (3, 1), (4, 5, 6), nhanh=(9, 10), goc=3, song=.85, vay=.3, than=.05, vien=VANG, phat=(42, 12, (255, 200, 70)))
dk('cconga', 108, lambda: K.lat(K.tach(K.trang('chim/chim-42'), 1)[0]), (0, 1, 2, 3), goc=3, song=.4, vay=.16, than=.07, nghieng=0, quang=(60, 230, 180))
dk('cgiapda', 280, lambda: K.lat(K.tach('chim/chim-52', 1)[0]), (3, 1), (0, 2), song=.7, vay=.16, than=.055, phat=(200, 30, LAM))
dk('cbtuoc', 190, goc('goc-23'), (3, 0, 2), (8, 9, 10), (7, 5, 6), goc=2, song=.35, vay=.3, than=.06)
dk('crua', 176, goc('goc-24'), (0, 1, 2), (8, 9, 10), (7, 5, 6), goc=1, song=.12, vay=.3, than=.1)
dk('cheo', 180, goc('goc-25'), (3,), (8, 9, 10), (7, 5, 6), goc=3, song=.85, vay=.16, than=.05)
dk('csam', 290, goc('goc-26'), (3, 1, 2), (8, 9, 10), (7, 5, 6), goc=3, song=.75, vay=.14, than=.05, phat=(195, 25, LAM))
dk('ctom', 104, goc('goc-27'), (0, 1, 2, 3), (8, 9, 10), (7, 5, 6), goc=0, song=.25, vay=.2, than=.045, vien=(255, 190, 120))
dk('cbtcon', 104, hang5(0, True), (0, 1, 2, 3), goc=2, song=.35, vay=.32, than=.06)
dk('cruacon', 130, hang5(1), (1, 2, 0), goc=1, song=.12, vay=.3, than=.1)
dk('cheocon', 128, hang5(2), (3,), (0, 1, 2), song=.85, vay=.16, than=.05)
dk('csamcon', 108, hang5(3), (2, 1), (0,), song=.75, vay=.14, than=.05, phat=(195, 25, LAM))
dk('ctomcon', 92, hang5(4), (0, 1, 2), song=.25, vay=.2, than=.045, vien=(255, 190, 120))

if __name__ == '__main__':
    for ten in sys.argv[1:] or LOAI:
        if ten in LOAI: dai, l, a, o = LOAI[ten]; dung(ten, dai, l(), *a, **o)
        elif ten in globals(): globals()[ten]()
    if os.path.exists(os.path.join(LOP, '_tam.webp')): os.remove(os.path.join(LOP, '_tam.webp'))
