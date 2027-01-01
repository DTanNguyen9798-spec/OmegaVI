# Thu vien dung khung boss (dev/bosslon.js) tu hinh chu du an gui. Can numpy, pillow, opencv. Dung boi boss_dai.py.
# Hai cach cu dong tung phan: Dai cat mot chi (xuc tu, duoi, ria) thanh dai theo duong xuong roi dat lai theo duong xuong moi, khong keo lem;
# Truong tron nhieu phan (xoay, day, song) thanh mot truong dich chuyen mem roi lay nguoc.
import os
import cv2, numpy as np
from PIL import Image

A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAU = 2 * np.pi
sin = lambda x: float(np.sin(TAU * x))

def doc(f): return np.array(Image.open(os.path.join(A, f)).convert('RGBA')).astype(np.float32)
def o(im, cot, hang, k):
    w, h = im.shape[1] // cot, im.shape[0] // hang
    return im[k // cot * h:k // cot * h + h, k % cot * w:k % cot * w + w].copy()

def khu_trang(im, nho=6, giu=()):
    """nen trang dac -> trong suot, bo ca trang lot giua cot buom; vien khong am trang; giu: cac o [x0, y0, x1, y1] co trang that (rang, mat)"""
    mn = im[..., :3].min(2); trang = (mn >= 244).astype(np.uint8)
    for x0, y0, x1, y1 in giu: trang[y0:y1, x0:x1] = 0
    n, nhan_, tk, _ = cv2.connectedComponentsWithStats(trang, connectivity=4)
    bien = set(nhan_[0]) | set(nhan_[-1]) | set(nhan_[:, 0]) | set(nhan_[:, -1])
    nen = np.isin(nhan_, [i for i in range(1, n) if i in bien or tk[i, 4] >= nho]).astype(np.uint8)
    gan_ = cv2.dilate(nen, np.ones((5, 5), np.uint8)) > 0
    a = np.where(nen > 0, 0, np.where(gan_, np.clip((250 - mn) / 110, 0, 1), 1)).astype(np.float32)
    rgb = np.clip((im[..., :3] - 255 * (1 - a[..., None])) / np.maximum(a, .2)[..., None], 0, 255)
    return np.dstack([rgb, a * 255]).astype(np.float32)

def nhan(im):
    p = im.copy(); p[..., :3] *= p[..., 3:] / 255; return p          # nhan alpha
def chia(p):
    a = p[..., 3:]; q = p.copy(); q[..., :3] = np.clip(p[..., :3] * 255 / np.maximum(a, 1), 0, 255); return np.clip(q, 0, 255)
def chong(duoi, tren): return tren + duoi * (1 - tren[..., 3:] / 255)

def phong(im, k, net=.55):
    """phong anh (da nhan alpha) k lan, lam net lai net ve"""
    p = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC if k > 1 else cv2.INTER_AREA)
    m = cv2.GaussianBlur(p, (0, 0), 1.1 * max(1, k)); p = p + (p - m) * net
    p[..., 3] = np.clip(p[..., 3], 0, 255); p[..., :3] = np.clip(p[..., :3], 0, p[..., 3:]); return p

def duong(ds, n=48):
    """duong xuong tron qua cac diem (Catmull-Rom), chia deu theo do dai"""
    P = np.array(ds, np.float32); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); ra = []
    for i in range(1, len(Q) - 2):
        for u in np.linspace(0, 1, 16, endpoint=False):
            a, b, c, d = Q[i - 1:i + 3]; ra.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    ra = np.array(ra + [P[-1]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(ra, axis=0), axis=1))]
    s = np.linspace(0, L[-1], n); return np.stack([np.interp(s, L, ra[:, 0]), np.interp(s, L, ra[:, 1])], 1), L[-1]
def phap(C):
    t = np.gradient(C, axis=0); t /= np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-6); return np.stack([-t[:, 1], t[:, 0]], 1)
def gan(C, h, w):
    """moi diem anh: vi tri s (0..n-1) va khoang cach co dau toi duong C"""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); A_, B_ = C[:-1], C[1:]; tot = np.full((h, w), 1e9, np.float32); S = np.zeros((h, w), np.float32); D = S.copy()
    for i in range(len(A_)):
        e = B_[i] - A_[i]; l2 = max(float(e @ e), 1e-6); px, py = xx - A_[i][0], yy - A_[i][1]
        u = (px * e[0] + py * e[1]) / l2; uc = np.clip(u, 0, 1); dx, dy = px - uc * e[0], py - uc * e[1]; d = dx * dx + dy * dy; m = d < tot
        tot[m] = d[m]; S[m] = (i + uc)[m]; D[m] = (np.sign(-e[1] * px + e[0] * py + 1e-9) * np.sqrt(d))[m]
    return S, D, np.sqrt(tot)
def lay(C, S): return np.stack([np.interp(S, np.arange(len(C)), C[:, 0]), np.interp(S, np.arange(len(C)), C[:, 1])], -1).astype(np.float32)

class Dai:
    """mot chi: pts duong xuong, r ban kinh tu goc toi ngon (1 so hoac danh sach chia deu), dinh: ti le doan goc dung yen cung than"""
    def __init__(s, im, pts, r, dinh=.12, n=48):
        h, w = im.shape[:2]; s.C, s.L = duong(pts, n); s.N = phap(s.C); s.n = n; s.dinh = dinh
        S, D, d = gan(s.C, h, w); r = [r, r] if np.isscalar(r) else r; s.r = np.interp(np.linspace(0, len(r) - 1, n), np.arange(len(r)), r); R = np.interp(S, np.arange(n), s.r)
        t0 = s.C[1] - s.C[0]; t0 /= np.linalg.norm(t0); yy, xx = np.mgrid[0:h, 0:w]; truoc = ((xx - s.C[0][0]) * t0[0] + (yy - s.C[0][1]) * t0[1] > 0) | (S > 3)  # chi cat phia sau goc, khong cat duoi cuon vong lai
        s.mat = (np.clip(R - d + .5, 0, 1) * truoc).astype(np.float32); s.anh = im * s.mat[..., None]; s.xoa = s.mat * (S / (n - 1) > dinh * .6)
    def ve(s, C2):
        h, w = s.anh.shape[:2]; S, D, d = gan(C2, h, w); g = lay(s.C, S) + lay(s.N, S) * D[..., None]
        R = np.interp(S, np.arange(s.n), s.r); qua = S >= s.n - 1.001
        if qua.any():  # qua ngon: theo huong tiep tuyen cua ngon cu
            t1 = C2[-1] - C2[-2]; t1 /= np.linalg.norm(t1); n1 = np.array([-t1[1], t1[0]]); yy, xx = np.mgrid[0:h, 0:w]; px, py = xx - C2[-1][0], yy - C2[-1][1]
            a, b = px * t1[0] + py * t1[1], px * n1[0] + py * n1[1]; T = s.C[-1] - s.C[-2]; T = T / np.linalg.norm(T); N = np.array([-T[1], T[0]])
            for k in (0, 1): g[..., k] = np.where(qua, s.C[-1][k] + a * T[k] + b * N[k], g[..., k])
        ra = cv2.remap(s.anh, g[..., 0].astype(np.float32), g[..., 1].astype(np.float32), cv2.INTER_LINEAR, borderValue=0)
        return ra * np.clip(R - d + 1.5, 0, 1)[..., None].astype(np.float32)
    def song(s, bien, pha, buoc=1., mu=1.6, cong=0.):
        """xuong moi: goc lech theo chieu dai, goc giu nguyen, ngon vung manh nhat; bien, cong: do (radian) o ngon"""
        d = np.diff(s.C, axis=0); u = np.linspace(0, 1, len(d)); u2 = np.clip((u - s.dinh) / (1 - s.dinh), 0, 1)
        g = u2 ** mu * bien * np.sin(TAU * (pha - buoc * u)) + cong * u2
        c, k = np.cos(g), np.sin(g); d2 = np.stack([d[:, 0] * c - d[:, 1] * k, d[:, 0] * k + d[:, 1] * c], 1)
        return np.vstack([s.C[:1], s.C[0] + np.cumsum(d2, 0)]).astype(np.float32)

def mem(h, w, pts, mo):
    """mat na da giac, canh mo `mo` px"""
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 255)
    return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), mo) if mo else m.astype(np.float32) / 255

class Truong:
    """truong dich chuyen: them cac phan, roi lay nguoc bang lap diem bat dong"""
    def __init__(s, im): s.im = im; s.h, s.w = im.shape[:2]; s.yy, s.xx = np.mgrid[0:s.h, 0:s.w].astype(np.float32); s.moi()
    def moi(s): s.dx = np.zeros((s.h, s.w), np.float32); s.dy = s.dx.copy(); return s
    def xoay(s, m, tam, do, kx=1., ky=1., tx=0., ty=0.):
        g = np.radians(do); c, k = np.cos(g), np.sin(g); x, y = s.xx + s.dx - tam[0], s.yy + s.dy - tam[1]
        nx, ny = (x * c - y * k) * kx, (x * k + y * c) * ky; s.dx = s.dx + m * (nx - x + tx); s.dy = s.dy + m * (ny - y + ty); return s
    def song(s, m, bien, huong, buoc, pha):
        """song chay: bien (px), huong day (radian), buoc: (kx, ky) chu ky tren px"""
        v = np.sin(TAU * (pha - s.xx * buoc[0] - s.yy * buoc[1])); s.dx = s.dx + m * bien * np.cos(huong) * v; s.dy = s.dy + m * bien * np.sin(huong) * v; return s
    def ve(s, im=None):
        gx, gy = s.xx.copy(), s.yy.copy(); dx, dy = s.dx.astype(np.float32), s.dy.astype(np.float32)
        for _ in range(9):
            a, b = cv2.remap(dx, gx, gy, 1, borderMode=cv2.BORDER_REPLICATE), cv2.remap(dy, gx, gy, 1, borderMode=cv2.BORDER_REPLICATE)
            gx, gy = s.xx - a, s.yy - b
        return cv2.remap(s.im if im is None else im, gx, gy, cv2.INTER_LINEAR, borderValue=0)

def dat(im, tam, tam2, do=0., kx=1., ky=1., hw=None):
    """dat mot lop (da nhan alpha): co theo truc cua lop roi xoay quanh tam, dua tam ve tam2"""
    g = np.radians(do); c, k = np.cos(g), np.sin(g); M = np.array([[c * kx, -k * ky, 0], [k * kx, c * ky, 0]], np.float32)
    M[:, 2] = np.array(tam2) - M[:, :2] @ np.array(tam); h, w = hw or im.shape[:2]; return cv2.warpAffine(im, M, (w, h), flags=cv2.INTER_LINEAR)

def dom(h, w, x, y, r, mau, a=1.):
    """dom sang mem, tra ve lop nhan alpha"""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); g = np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (2 * r * r)) * a
    return np.dstack([g * mau[0], g * mau[1], g * mau[2], g * 255]).astype(np.float32)

def khoi(h, w, t, goc, n=7, dai=(60, -50), r=(5, 17), mau=(150, 148, 145), a=.55, hat=1):
    """cot khoi cuon tu goc, lap khep kin theo t"""
    L = np.zeros((h, w, 4), np.float32); R = np.random.default_rng(hat); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    for i in range(n):
        u = (t + i / n) % 1; j = R.uniform(-1, 1, 3); rr = r[0] + (r[1] - r[0]) * u; x = goc[0] + dai[0] * u ** 1.1 + j[0] * rr * .5 + np.sin(TAU * (u + j[2])) * 3; y = goc[1] + dai[1] * u ** .85 + j[1] * rr * .3
        d = np.sqrt((xx - x) ** 2 + (yy - y) ** 2) / rr; g = np.clip(1.25 - d, 0, 1) ** 1.2 * a * max(0, np.sin(np.pi * min(1, u * 1.02 + .03))) ** .7
        s = .82 + .3 * np.clip((x - xx + y - yy) / rr * .5 + .3, -.5, .6); L = chong(L, np.dstack([g * mau[0] * s, g * mau[1] * s, g * mau[2] * s, g * 255]).clip(0, 255).astype(np.float32))
    return L
