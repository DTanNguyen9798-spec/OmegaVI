# Do dung chung de dung hinh dai dien ban (chuga/ban/), CHI DEV. Can numpy, pillow, opencv.
# Anh lam viec: float32 nhan san alpha (RGBA 0..1). Moi dai 36 khung, luoi 6x6: khung 0..21 dung yen (vong kin), 22..35 doan dien khi bam.
import os
import cv2, numpy as np
from PIL import Image

A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = os.path.join(A, 'chuga'); RA = os.path.join(G, 'ban')
YEN, DIEN, COT, O = 22, 14, 6, 360  # o 360px (truoc 240, ban 1200/1440px: mo khi ve to 260-300px)
TAU = 2 * np.pi

def doc(p, W=None, khung=None):
    im = Image.open(p if os.path.isabs(p) else os.path.join(A, p)); im = im.convert('RGBA')
    if khung: im = im.crop(khung)
    a = np.asarray(im).astype(np.float32) / 255; a[..., :3] *= a[..., 3:]
    if W and W != a.shape[1]: a = cv2.resize(a, (W, round(a.shape[0] * W / a.shape[1])), interpolation=cv2.INTER_AREA if W < a.shape[1] else cv2.INTER_CUBIC)
    return np.clip(a, 0, 1)

def den(p, khung=None, nguong=.05):
    """hinh nen den -> nhan san alpha, alpha = do sang (hieu ung phat sang)"""
    im = Image.open(p if os.path.isabs(p) else os.path.join(A, p)).convert('RGB')
    if khung: im = im.crop(khung)
    a = np.clip(np.asarray(im).astype(np.float32) / 255 - nguong, 0, 1) / (1 - nguong)
    return np.dstack([a, a.max(2)])

def bo_sao(a, x, y, r, mo=10):
    """xoa dau sao trang tri nam tren nen trong"""
    yy, xx = luoi(a); a *= np.clip((np.hypot(xx - x, yy - y) - r) / mo, 0, 1)[..., None]; return a

def luoi(a):
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); return y, x

def vung(a, diem, mo):
    """mat na mem cua mot phan (da giac)"""
    m = np.zeros(a.shape[:2], np.float32); cv2.fillPoly(m, [np.int32(np.round(diem))], 1)
    return cv2.GaussianBlur(m, (0, 0), mo) if mo else m

class Truong:
    """truong doi cho (tu dich ve nguon), cong don tung phan: moi phan mot chuyen dong rieng"""
    def __init__(s, a): s.y, s.x = luoi(a); s.dx = np.zeros_like(s.x); s.dy = np.zeros_like(s.x)
    def xoay(s, m, tam, do, co=1.):
        t = np.deg2rad(do); c, n = np.cos(t) / co, np.sin(t) / co; u, v = s.x - tam[0], s.y - tam[1]
        s.dx += m * (c * u + n * v - u); s.dy += m * (-n * u + c * v - v); return s
    def doi(s, m, dx, dy): s.dx -= m * dx; s.dy -= m * dy; return s
    def soi(s, diem, rong, bien, pha, song=4., mu=1.4, goc=0., mat=1.):
        """soi dai (rau, duoi, than ran): lan song tu goc ra ngon, bien do lon dan"""
        d2, sc, nx, ny = soi_toa_do(s.x, s.y, diem, rong)
        b = bien * (goc + (1 - goc) * sc ** mu) * np.sin(pha - song * sc) * d2 * mat
        s.dx -= b * nx; s.dy -= b * ny; return s
    def ap(s, a): return cv2.remap(a.astype(np.float32), (s.x + s.dx).astype(np.float32), (s.y + s.dy).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)

_nho = {}
def soi_toa_do(x, y, diem, rong):
    k = (x.shape, tuple(map(tuple, diem)), rong)
    if k in _nho: return _nho[k]
    p = cong_muot(diem, 60); d = np.stack([np.hypot(x - u, y - v) for u, v in p]); i = d.argmin(0); gan = d.min(0)
    t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-6
    sc = cv2.GaussianBlur((i / (len(p) - 1)).astype(np.float32), (0, 0), rong * .35)
    nx = cv2.GaussianBlur((-t[i, 1]).astype(np.float32), (0, 0), rong * .4); ny = cv2.GaussianBlur(t[i, 0].astype(np.float32), (0, 0), rong * .4)
    m = np.clip(1.5 - gan / rong, 0, 1).astype(np.float32); m = m * m * (3 - 2 * m)
    _nho[k] = (m, sc, nx, ny); return _nho[k]

def cong_muot(d, n):
    """duong Catmull-Rom qua cac diem"""
    d = np.asarray(d, float); e = np.vstack([2 * d[0] - d[1], d, 2 * d[-1] - d[-2]]); ra = []
    for t in np.linspace(0, len(d) - 1, n):
        i = min(int(t), len(d) - 2); u = t - i; a, b, c, f = e[i:i + 4]
        ra.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - f) * u * u + (3 * b - a - 3 * c + f) * u ** 3))
    return np.array(ra, np.float32)

def phu(duoi, tren, do=1.): return tren * do + duoi * (1 - tren[..., 3:] * do)
def cong(a, sang, do=1.):
    """cong anh sang: sang la RGBA nhan san; alpha tang theo de con thay tren nen trong"""
    s = sang * do; rgb = a[..., :3] + s[..., :3] * (1 - a[..., :3] * .35); al = np.maximum(a[..., 3:], np.clip(np.maximum(s[..., :3].max(2, keepdims=True), a[..., 3:] + s[..., 3:] * .6 * (1 - a[..., 3:])), 0, 1))
    return np.clip(np.dstack([rgb, al]), 0, 1)
def mau(m, rgb):
    """cuong do m -> anh sang mau rgb, loi trang dan"""
    m = np.maximum(m, 0)[..., None]; c = np.asarray(rgb, np.float32); s = np.clip(m * c + np.clip(m - 1, 0, 2) * (1 - c) * .8, 0, 1); return np.dstack([s, np.clip(m, 0, 1)]).astype(np.float32)
def dom(a, x, y, r, bet=1.):
    yy, xx = luoi(a); return np.exp(-(((xx - x) / r) ** 2 + ((yy - y) / (r * bet)) ** 2))

def nhieu(n=512, mu=1.7, hat=1, thap=2):
    """nhieu lat kin (FFT): cuon tron mot vong thi khep"""
    r = np.random.default_rng(hat); f = np.fft.fft2(r.standard_normal((n, n))); k = np.hypot(*np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n)); k[0, 0] = 1
    f *= np.where(k < thap, 0, k ** -mu); z = np.fft.ifft2(f).real; z = (z - z.mean()) / z.std(); return np.clip(z * .22 + .5, 0, 1).astype(np.float32)
NH = [nhieu(hat=i) for i in range(4)]
def lay(n, u, v): return cv2.remap(NH[n], (u % 512).astype(np.float32), (v % 512).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
LUA = [(0, (0, 0, 0)), (.25, (.45, .05, 0)), (.5, (.95, .28, .02)), (.75, (1, .68, .12)), (1, (1, .97, .75))]
BANG = [(0, (0, 0, 0)), (.25, (.02, .12, .4)), (.5, (.08, .45, .95)), (.75, (.4, .85, 1)), (1, (.95, 1, 1))]
VANG = [(0, (0, 0, 0)), (.25, (.35, .14, 0)), (.5, (.9, .5, .05)), (.75, (1, .82, .25)), (1, (1, .99, .8))]
def bang_mau(v, b):
    v = np.clip(v, 0, 1); k = [x[0] for x in b]; rgb = np.dstack([np.interp(v, k, [x[1][i] for x in b]) for i in range(3)]).astype(np.float32)
    return np.dstack([rgb, np.clip(v * 2.2, 0, 1).astype(np.float32)])
def lua(a, hinh, t, b=LUA, to=1., vong=1, hat=0, gat=1.3):
    """ngon lua trong vung hinh (0..1, cuong do); t 0..1 la mot vong kin: nhieu cuon len tron chu ky"""
    y, x = luoi(a); k = 1.1 * to; w = lay(1, x * k * .6 + hat * 97, y * k * .5 + 512 * t * vong)
    n = lay(0, x * k + (w - .5) * 90 + hat * 53, y * k * .75 + 512 * t * vong); n = .65 * n + .35 * lay(2, x * k * 2.1, y * k * 1.5 + 1024 * t * vong)
    return bang_mau(np.clip(hinh * (.35 + gat * n) - (1 - hinh) * .35 * n - .12, 0, 1.1), b)
def phun(a, goc, huong, mo_, dai, t, b=LUA, hat=0):
    """luong lua phun tu mieng: goc (x, y), huong (do, 0 = phai, 90 = xuong), mo_ nua goc mo (do), dai (diem anh)"""
    y, x = luoi(a); u, v = x - goc[0], y - goc[1]; h = np.deg2rad(huong); d = u * np.cos(h) + v * np.sin(h); n = -u * np.sin(h) + v * np.cos(h)
    r = np.maximum(d, 1); ban = 7 + r * np.tan(np.deg2rad(mo_)); q = n / ban; v_ = 90 * np.log(r / 12 + 1)
    nh = lay(0, q * 60 + hat * 71 + 20 * np.sin(v_ / 40), v_ * 1.5 - 512 * t * 2.2) * .6 + lay(2, q * 120 + 200, v_ * 3 - 512 * t * 3.1) * .4
    bao = np.clip(1.15 - np.abs(q) ** 1.7, 0, 1) * np.clip(1.15 - (d / max(dai, 1)) ** 2, 0, 1) * (d > -4)
    return bang_mau(bao * (.3 + 1.25 * nh) * 1.05 - .1, b)
def set_(a, diem, hat, rong=1., lech=16):
    """tia set gap khuc qua cac diem"""
    r = np.random.default_rng(hat); p = [np.asarray(diem[0], float)]
    for u, v in zip(diem, diem[1:]):
        u, v = np.asarray(u, float), np.asarray(v, float); k = max(2, int(np.linalg.norm(v - u) / 22)); n = np.array([-(v - u)[1], (v - u)[0]]) / (np.linalg.norm(v - u) + 1e-6)
        for i in range(1, k + 1): p.append(u + (v - u) * i / k + (n * r.uniform(-lech, lech) if i < k else 0))
    m = np.zeros(a.shape[:2], np.float32); P = np.round(np.array(p) * 8).astype(np.int32)
    for i in range(len(P) - 1): cv2.line(m, tuple(map(int, P[i])), tuple(map(int, P[i + 1])), 1., max(1, round(rong * (2.6 - 1.6 * i / len(P)))), cv2.LINE_AA, 3)
    return 1.3 * cv2.GaussianBlur(m, (0, 0), .7) + 1.1 * cv2.GaussianBlur(m, (0, 0), 4) + 1.2 * cv2.GaussianBlur(m, (0, 0), 12)
def hat_bay(a, t, n, hat, vungx, tu, den_, r=(1, 2.6), ngang=18, dai=1.):
    """hat sang bay (tan lua, tia nuoc): moi hat mot vong kin, khong nhay"""
    R = np.random.default_rng(hat); m = np.zeros(a.shape[:2], np.float32)
    for _ in range(n):
        x0, p0, rr, l, vg = R.uniform(*vungx), R.random(), R.uniform(*r), R.uniform(-ngang, ngang), R.integers(1, 3); k = (p0 + t * vg) % 1
        y = tu + (den_ - tu) * k; x = x0 + l * np.sin(TAU * (k + p0)) ; s = np.sin(np.pi * k) ** .7
        cv2.ellipse(m, (int(x * 8), int(y * 8)), (int(rr * 8), int(rr * 8 * dai)), 0, 0, 360, float(s), -1, cv2.LINE_AA, 3)
    return m * 1.1 + cv2.GaussianBlur(m, (0, 0), 4) * 1.6
def no(a, x, y, r, t, tia=22, hat=0):
    """vong no va tia toe: t 0..1"""
    yy, xx = luoi(a); d = np.hypot(xx - x, yy - y); g = np.arctan2(yy - y, xx - x); R = np.random.default_rng(hat); h = np.interp((g + np.pi) / TAU * tia, np.arange(tia + 1), np.r_[(z := R.random(tia)), z[0]])
    v = np.exp(-((d - r * t) / (r * .07 + 3)) ** 2) * (1 - t); s = np.clip(1 - d / (r * (.35 + t) * (.5 + .7 * h)), 0, 1) ** 1.5 * (h ** 2 * 1.6) * (1 - t) ** .7
    return (v * .9 + s * 1.2).astype(np.float32)

def dat(a, O_=O, co=.86, dx=0, dy=0, day=False):
    """dat anh lam viec vao o vuong: can giua, chua le de khi dien khong bi cat"""
    h, w = a.shape[:2]; k = O_ * co / max(h, w); M = np.float32([[k, 0, (O_ - w * k) / 2 + dx], [0, k, (O_ - h * k) / 2 + dy]])
    b = cv2.GaussianBlur(a, (0, 0), max(.01, .36 / k)) if k < .8 else a
    return cv2.warpAffine(b, M, (O_, O_), flags=cv2.INTER_LINEAR)
def bien_hinh(a, k=1., goc=0., tam=None, dx=0., dy=0., bep=1.):
    h, w = a.shape[:2]; tam = tam or (w / 2, h / 2); M = cv2.getRotationMatrix2D(tam, goc, k); M[:, 1] *= 1; M[0, 2] += dx; M[1, 2] += dy
    if bep != 1: M = (np.array([[1, 0, 0], [0, bep, tam[1] * (1 - bep)], [0, 0, 1]]) @ np.vstack([M, [0, 0, 1]]))[:2]
    return cv2.warpAffine(a, M, (w, h), flags=cv2.INTER_LINEAR)
def em(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def nhoe(a, k): """loe sang toan than"""; r = a.copy(); r[..., :3] = np.minimum(a[..., 3:], a[..., :3] * (1 + k) + a[..., 3:] * k * .25); return r
def mep(a, le=14):
    """mo dan o mep o: hieu ung tran ra khong bi cat thang"""
    h, w = a.shape[:2]; y, x = luoi(a); m = np.clip(np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / le, 0, 1); return a * m[..., None]

def xuat(ten, khung, q=72):
    assert len(khung) == YEN + DIEN, (ten, len(khung))
    o = khung[0].shape[0]; S = Image.new('RGBA', (COT * o, -(-len(khung) // COT) * o))
    for i, f in enumerate(khung):
        f = np.clip(mep(f), 0, 1); al = f[..., 3:]; al = np.where(al < .012, 0, al); rgb = np.clip(f[..., :3] / np.maximum(al, 1e-3), 0, 1) * (al > 0)
        S.paste(Image.fromarray((np.dstack([rgb, al]) * 255).round().astype(np.uint8)), (i % COT * o, i // COT * o))
    os.makedirs(RA, exist_ok=True); p = os.path.join(RA, ten + '.webp'); S.save(p, quality=min(q, 50), alpha_quality=60, method=5)
    # do lech trung binh giua hai khung ke nhau: phat hien khung lap hay giat
    d = [float(np.abs(khung[i] - khung[(i + 1) % YEN if i < YEN else min(i + 1, len(khung) - 1)]).mean() * 255) for i in range(len(khung) - 1)]
    print(f'{ten}: {len(khung)} khung, {os.path.getsize(p) // 1024} KB, lech yen {min(d[:YEN]):.2f}..{max(d[:YEN]):.2f} (khep vong {d[YEN - 1]:.2f}), dien {min(d[YEN:]):.2f}..{max(d[YEN:]):.2f}')
    xem = os.environ.get('XEM')
    if xem: n = Image.new('RGBA', S.size, (26, 18, 36, 255)); n.alpha_composite(S); n.convert('RGB').resize((S.width, S.height)).save(os.path.join(xem, ten + '.jpg'), quality=88)
