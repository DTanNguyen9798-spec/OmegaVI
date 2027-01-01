# Dai khung chim cua tro Xa Than (chi DEV). Moi loai lay MOT tu the xoe canh dep nhat trong hinh chu du an gui (chuga/dot2/chim/) lam goc, tach thanh
# canh trai, canh phai va than (dau, co, than, duoi, chan), roi dung xuong: canh gap o vai va co tay, rut ngan khi lat canh, duoi luon song tre, co va chan dua rieng.
#   c-<ten>.webp   48 khung vo canh, vong khep kin         c-<ten>h.webp   25 khung trung don
#   phuong.webp    trum Phuong Hoang Chua: 72 khung bay    phuongh 35 khung trung don    phuongx 30 khung ha
# Moi dai co them ban nhe trong xathan/nhe/ (65% kich thuoc, du khung) cho dien thoai va may yeu
# Phuong Hoang Lua (ldphuong, hinh nghieng) nam o xathan_ld.py. Bang so khung ghi vao dev/xathan-anh.js. Can numpy, pillow, opencv.
# Chay: python3 xathan_chim.py [ten ...]   (khong ghi ten: lam het)
import os, sys, json, re, fcntl
import cv2, numpy as np
from PIL import Image

A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D, RA = os.path.join(A, 'chuga', 'dot2', 'chim'), os.path.join(A, 'xathan')
BANG = os.path.join(os.path.dirname(os.path.dirname(A)), 'dev', 'xathan-anh.js')
PI = np.pi

def mo(ten):
    a = np.array(Image.open(os.path.join(D, ten + '.webp')).convert('RGB')); h, w = a.shape[:2]
    a[h - 95:h - 20, w - 95:w - 20] = 0  # dau sao o goc: khong tam nao duoi day co chim o do
    return a

def cat(a, n):
    """cat dai ngang n hinh: ranh o cot toi nhat gan moi moc i/n"""
    w = a.shape[1]; cot = (a.max(2) > 40).sum(0).astype(float); ranh = [0]
    for i in range(1, n):
        x = i * w // n; r = w // (n * 4); ds = np.arange(x - r, x + r); ranh.append(int(ds[np.argmin(cot[ds] + np.abs(ds - x) * .01)]))
    return [a[:, ranh[i]:(ranh + [w])[i + 1]] for i in range(n)]

def o_luoi(a, cot, hang):
    h, w = a.shape[0] // hang, a.shape[1] // cot
    return [a[j * h:(j + 1) * h, i * w:(i + 1) * w] for j in range(hang) for i in range(cot)]

def hop(o, p=14):
    """cat sat con vat (manh sang lon nhat)"""
    n, _, st, _ = cv2.connectedComponentsWithStats((o.max(2) > 45).astype(np.uint8)); x, y, w, h = st[1 + np.argmax(st[1:, 4])][:4]
    return o[max(0, y - p):y + h + p, max(0, x - p):x + w + p]

def tach(f, san=16, doc=100):
    """nen den -> trong suot, bo hat bui roi; tra ve RGBA float da nhan truoc alpha"""
    f = f.astype(np.float32); m = f.max(2); a = np.clip((m - san) / doc, 0, 1)
    dac = cv2.morphologyEx((m > san + 46).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    a = np.maximum(a, cv2.GaussianBlur(cv2.erode(dac, np.ones((3, 3), np.uint8)).astype(np.float32), (3, 3), 0))
    n, nhan, st, _ = cv2.connectedComponentsWithStats((m > 44).astype(np.uint8)); giu = np.isin(nhan, 1 + np.flatnonzero(st[1:, 4] > 160)).astype(np.uint8)
    a *= cv2.GaussianBlur(cv2.dilate(giu, np.ones((9, 9), np.uint8)).astype(np.float32), (7, 7), 0)
    mau = np.clip(f / np.maximum(a, .3)[..., None], 0, 255)
    return np.dstack([mau * a[..., None], a * 255])

muot = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

class Chim:
    """cx: truc than. vai: (nua rong than, y vai). dau: nua rong dau, mao (canh bat dau ngoai do). duoi_canh: duong day canh, cac diem (cach truc, y). chan: cac diem (cach truc, y)"""
    Z = 2  # anh goc phong len truoc khi uon cho net
    def __init__(s, anh, cx, vai, dau, day, yduoi, chan=(), le=46, san=16, doc=100, **k):
        Z = s.Z; g = tach(anh, san, doc); g = cv2.resize(g, None, fx=Z, fy=Z, interpolation=cv2.INTER_CUBIC); g[..., 3] = np.clip(g[..., 3], 0, 255); g[..., :3] = np.clip(g[..., :3], 0, g[..., 3:])
        L = le * Z; s.a = cv2.copyMakeBorder(g, L, L, L, L, cv2.BORDER_CONSTANT); s.H, s.W = s.a.shape[:2]
        s.cx = cx * Z + L; s.y = lambda v: v * Z + L; bw, vy = vai[0] * Z, s.y(vai[1]); s.bw, s.vy = bw, vy; s.yduoi = s.y(yduoi)
        s.yy, s.xx = np.mgrid[0:s.H, 0:s.W].astype(np.float32); dx = np.abs(s.xx - s.cx)
        trong_ = np.interp(s.yy, [s.y(0), vy - 14 * Z, vy, s.H], [dau * Z, max(dau * Z * .9, bw), bw, bw])  # mep trong cua vung canh
        px, py = zip(*day); ydc = np.interp(dx, [p * Z for p in px], [s.y(p) for p in py])
        vung = lambda lui, xuong: np.clip((dx - trong_ + lui) / 4 + .5, 0, 1) * np.clip((ydc + xuong - s.yy) / 4 + .5, 0, 1)
        w = vung(0, 0); s.than = s.a * (1 - w)[..., None]; lui = 9 * Z * np.clip((s.yy - vy + 2 * Z) / (4 * Z), 0, 1) * np.clip((vy + 30 * Z - s.yy) / (14 * Z), 0, 1); s.canh = s.a * vung(lui, 0)[..., None]  # o khop vai canh an vao duoi than de khong ho khe khi xoay
        trai = np.clip((s.cx - s.xx) + .5, 0, 1)[..., None]
        s.ben = [s.canh * trai, s.canh * (1 - trai)]
        s.chan = [(d * Z, s.y(y)) for d, y in chan]
        # truc canh: tu vai toi cac diem xa nhat
        s.khop = []
        for i, hs in enumerate((-1, 1)):
            al = s.ben[i][..., 3] > 90; ys, xs = np.nonzero(al); sx = s.cx + hs * (bw - 3 * Z); r = np.hypot(xs - sx, ys - vy); xa = r > np.percentile(r, 97)
            goc = np.arctan2(-(ys[xa].mean() - vy), (xs[xa].mean() - sx) * hs); L_ = r.max() * .97
            s.khop.append((sx, vy, goc, L_, hs, (xs.min(), ys.min(), xs.max(), ys.max())))
    def ve_canh(s, ra, i, goc, lat, gap, sang=1.):
        """goc: goc truc canh (radian, duong la huong ve dau). lat: goc lat len xuong (rut ngan, phong to). gap: co tay gap ve sau"""
        sx, sy, g0, L, hs, (x0, y0, x1, y1) = s.khop[i]; b = 7 * s.Z
        gx, gy = np.meshgrid(np.arange(x0 - 4, x1 + b + 4, b, np.float32), np.arange(y0 - 4, y1 + b + 4, b, np.float32))
        ux, uy = np.cos(g0), np.sin(g0); px, py = (gx - sx) * hs, -(gy - sy)
        sd, nd = px * ux + py * uy, px * uy - py * ux  # doc truc; nd duong la phia duoi (mep sau canh)
        # duong truc moi: tich phan theo tung doan
        t = np.linspace(-.3, 1.15, 120); tt = t * L; uu = np.clip(t, 0, 1)
        th = g0 + (goc - g0) * (.5 + .5 * muot(uu, 0, .26)) - gap * muot(uu, .28, .8);  # goc canh dinh vao than nen chi theo mot nua
        be = lat * (.75 + .45 * uu)  # ngon canh lat tre va manh hon
        co = np.cos(be); ds = np.diff(tt, prepend=tt[0]); dz = np.cumsum(ds * np.sin(be))
        cx_, cy_ = np.cumsum(ds * co * np.cos(th)), np.cumsum(ds * co * np.sin(th)); k0 = np.searchsorted(t, 0); cx_ -= cx_[k0]; cy_ -= cy_[k0]; dz -= dz[k0]
        nt = np.interp(sd, tt, th - gap * .12); X = np.interp(sd, tt, cx_) + np.sin(nt) * nd * (1 - .1 * np.abs(np.sin(lat))); Y = np.interp(sd, tt, cy_) - np.cos(nt) * nd * (1 - .1 * np.abs(np.sin(lat)))
        ph = 1 + np.interp(sd, tt, dz) / (L * 7.5)  # gan mat nguoi nhin thi to hon
        DX, DY = sx + hs * X * ph, sy - Y * ph
        mx, my = np.full((s.H, s.W), -9, np.float32), np.full((s.H, s.W), -9, np.float32)
        luoi_ve(mx, my, DX, DY, gx, gy)
        o = cv2.remap(s.ben[i], mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        o[..., :3] = np.minimum(o[..., :3] * (sang * (1 + .2 * np.sin(lat))), o[..., 3:])
        chong(ra, o)
    def ve_than(s, ra, t, duoi=1., dau=0., nhip=0., xoe=0., giat=0.):
        """duoi: bien do song duoi; dau: dau lac (px); nhip: than nhun; xoe: xoe duoi"""
        Z = s.Z; x, y = s.xx, s.yy; d = np.clip((y - s.yduoi) / (s.H - s.y(0) - s.yduoi + 1e-3 + 0), 0, 1); d = np.clip((y - s.yduoi) / max(1, s.H - s.yduoi - 40 * Z), 0, 1.1)
        u = (x - s.cx) / (40 * Z)
        dx = duoi * Z * (13 * d ** 1.3 * np.sin(t - 3.4 * d - .55 * u) + 4 * d * np.sin(2 * t - 6 * d + 1.7 * u))
        dx += (x - s.cx) * d * (.09 * np.sin(t + 1.1) * min(1, duoi) + xoe)
        dy = duoi * Z * 5 * d * np.sin(t - .8 + 1.1 * u)
        h = muot((s.vy - y) / Z, 0, 60) ; dx += h * (dau * Z); dy += h * (nhip * Z * 3.2) + giat * Z * h
        for cd, cy in s.chan:
            for hs in ((-1, 1) if cd else (1,)):
                w = np.exp(-(((x - s.cx - hs * cd) ** 2 + (y - cy) ** 2) / (13 * Z) ** 2) ** 1.5); dx += w * Z * 3.2 * np.sin(t + .9 * hs + .6); dy += w * Z * 3.6 * np.sin(t * 1 + 2.2 + hs * .7)
        o = cv2.remap(s.than, (x - dx).astype(np.float32), (y - dy).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); chong(ra, o)
    def trong(s): return np.zeros((s.H, s.W, 4), np.float32)
    def bay(s, n, bien=1.):
        ra = []
        for k in range(n):
            t = 2 * PI * k / n; f = s.trong()
            # dap xuong nhanh, nang len cham va gap co tay; canh quet ve truoc khi dap, ve sau khi nang
            p = t + .35 * np.sin(t); lat = (.2 + .72 * np.cos(p)) * bien; goc = np.radians(6 + 27 * np.cos(p - .55)) * (.35 + .65 * bien); gap = np.radians(10 + 32 * np.clip(-np.sin(p - .25), 0, 1) ** 1.2 + 10 * np.cos(p + 2.6)) * bien
            for i in (0, 1): s.ve_canh(f, i, goc, lat, gap)
            s.ve_than(f, t, 1, 2.1 * np.sin(t + .5), np.sin(t - .9))
            ra.append(f)
        return ra
    def don(s, n):
        """trung don: loe sang, dau giat bat, canh xoe banh, long vu bung ra, roi run va vo lay da; khung cuoi khop lai voi vong bay"""
        ra = []
        for k in range(n):
            u = k / (n - 1); e = (1 - u) ** 1.5 * min(1, (k + 1) / 3); w = np.sin(u * PI * 9) * (1 - u); t = 2 * PI * u * u * (2 - u) ; f = s.trong()
            p = t + .35 * np.sin(t); lat = .2 + .72 * np.cos(p); goc = np.radians(6 + 27 * np.cos(p - .55)); gap = np.radians(10 + 32 * np.clip(-np.sin(p - .25), 0, 1) ** 1.2 + 10 * np.cos(p + 2.6))
            xo = min(1, e * 1.5)  # muc xoe banh
            for i in (0, 1):
                l = 1 if i else -1
                s.ve_canh(f, i, goc * (1 - xo) + np.radians(40 + 11 * l * w) * xo, lat * (1 - xo) + (-.12 + .55 * l * w) * xo, gap * (1 - xo) + np.radians(3 + 22 * abs(w)) * xo, 1 + .2 * e)
            s.ve_than(f, t + 2.5 * e, 1 + 1.3 * e, 2.1 * np.sin(t + .5) * (1 - e) + 12 * w * min(1, e * 2) + 5 * e, np.sin(t - .9) * (1 - e), .3 * e, 13 * e)
            ra.append(f)
        return hieu_trung(ra, (s.cx, s.vy), s.Z)
    def ha(s, n, hat=1):
        """trum bi ha: gong canh, guc xuong, than chay thanh than hong roi tan theo nhieu tu ngon canh, ngon duoi vao nguc"""
        r = np.random.default_rng(hat); nh = sum(cv2.resize(r.random((q, q)).astype(np.float32), (s.W, s.H), interpolation=cv2.INTER_CUBIC) * v for q, v in ((9, .5), (26, .3), (70, .2)))
        xa = np.hypot((s.xx - s.cx) / s.W * 2, (s.yy - s.vy) / s.H * 1.7); xa /= xa.max(); moc = .55 * (1 - xa) + .6 * nh; moc = (moc - moc.min()) / np.ptp(moc)
        bui = [(r.random(), r.random(), r.uniform(-1, 1), r.uniform(.3, 1), r.uniform(1.5, 4)) for _ in range(150)]; co = np.argwhere(s.a[..., 3] > 150); cho = co[r.integers(0, len(co), 150)]
        ra = []
        for k in range(n):
            u = k / (n - 1); f = s.trong(); t = u * 9; q = muot(u, 0, .22); g = muot(u, .2, .8)
            for i in (0, 1):
                l = 1 if i else -1; s.ve_canh(f, i, np.radians(30 * q - 78 * g + 7 * np.sin(t * 3 + l) * (1 - g)), .3 - .5 * q + .7 * g, np.radians(10 + 30 * g + 12 * l * np.sin(t * 2.3)), 1)
            s.ve_than(f, t, 1 + .6 * q, 5 * np.sin(t * 2.2) * (1 - g), 0, .2 * q - .32 * g, 6 * q)
            chay = muot(u, .25, 1) * 1.14; m = np.clip((moc - chay + .07) / .05, 0, 1)  # con lai
            vien = np.clip(1 - np.abs(moc - chay - .02) / .075, 0, 1) * (chay > .01)  # mep dang chay
            al = f[..., 3:4].copy(); toi = 1 - .5 * muot(u, .1, .7)
            f[..., :3] *= toi; f[..., :3] = np.maximum(f[..., :3], al * vien[..., None] * np.float32([1, .78, .28])); f *= m[..., None]
            if u < .3: f[..., :3] = np.minimum(f[..., :3] * (1 + 1.1 * np.sin(u / .3 * PI)), f[..., 3:])
            for (a_, b_, vx, vy, r_), (y, x) in zip(bui, cho):
                sinh = moc[y, x] * .75 + .22; v = u - sinh
                if v <= 0 or v > .32: continue
                c = (1 - v / .32); px, py = x + vx * v * 150 * s.Z / 2, y + (v * v * 260 - vy * v * 190) * s.Z / 2
                lop = np.zeros_like(f); cv2.circle(lop, (int(px * 8), int(py * 8)), int(r_ * s.Z * (.5 + c * .5) * 8), tuple(float(v_ * c) for v_ in (255, 210 if a_ > .4 else 120, 110 if a_ > .7 else 30, 255)), -1, cv2.LINE_AA, 3); chong(f, lop)
            ra.append(f)
        return ra

def chong(ra, o): ra *= (1 - o[..., 3:] / 255); ra += o

def hieu_trung(ra, tam, Z, hat=7, so=34):
    """them vao dai trung don: chop trang vai khung dau, tia sang no tai nguc, long vu (mau lay tu chinh con chim) bung ra roi roi xoay"""
    r = np.random.default_rng(hat); n = len(ra); H, W = ra[0].shape[:2]
    al0 = ra[-1][..., 3]; ys, xs = np.nonzero(al0 > 120); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); R = max(x1 - x0, y1 - y0) / 2
    cx, cy = tam[0], tam[1] + (y1 - y0) * .04
    long_ = []
    for i in range(so):
        j = r.integers(len(xs)); x, y = xs[j] * .55 + cx * .45, ys[j] * .55 + cy * .45
        c = ra[-1][ys[j], xs[j]]; mau = tuple(float(min(255, v * 255 / max(c[3], 1) * 1.15 + 35)) for v in c[:3])
        g = np.arctan2(y - cy, x - cx) + r.uniform(-.6, .6); v = r.uniform(.25, .7) * R
        long_.append((x, y, np.cos(g) * v, np.sin(g) * v - .25 * R, mau, r.uniform(.05, .095) * R, r.uniform(0, 7), r.uniform(-11, 11), int(r.integers(1, max(2, n // 5)))))
    for k, f in enumerate(ra):
        fl = [.62, .8, .55, .36, .22, .12, .05]
        if k < len(fl): f[..., :3] = f[..., :3] + (f[..., 3:] - f[..., :3]) * fl[k] * np.float32([1, .93, .75])
        if k < 8:  # tia sang sao tai cho trung
            lop = np.zeros((H, W), np.float32); a = 1 - k / 8; L = R * (.25 + .5 * min(1, k / 3))
            for m in range(8):
                g = m * PI / 4 + .25 + .06 * k; d = L * (1 if m % 2 == 0 else .55); w_ = R * .028 * a
                cv2.fillConvexPoly(lop, np.int32([[cx + np.cos(g) * d, cy + np.sin(g) * d], [cx - np.sin(g) * w_, cy + np.cos(g) * w_], [cx + np.sin(g) * w_, cy - np.cos(g) * w_]]), 1.0, cv2.LINE_AA)
            cv2.circle(lop, (int(cx), int(cy)), max(1, int(R * .09 * (1 + k * .25))), 1.0, -1, cv2.LINE_AA)
            lop = np.clip(cv2.GaussianBlur(lop, (0, 0), R * .012 + .5) + cv2.GaussianBlur(lop, (0, 0), R * .06) * .9, 0, 1) * a * (f[..., 3] / 255 * .55 + .45)
            f[:] = np.clip(f + lop[..., None] * np.float32([255, 232, 160, 255]) * (1 - f / 255), 0, 255)
        for x, y, vx, vy, mau, L, g0, xoay, sinh in long_:
            if k < sinh: continue
            tg = (k - sinh) / (n - 1); song_ = 1 - tg / .85
            if song_ <= 0: continue
            px = x + vx * (1 - np.exp(-4 * tg)) / 1.4; py = y + vy * (1 - np.exp(-4 * tg)) / 1.4 + R * 1.1 * tg * tg
            if not (x0 + L < px < x1 - L and y0 + L < py < y1 - L): continue
            g = g0 + xoay * tg; lop = np.zeros_like(f); a = float(min(1, song_ * 1.8))
            u_ = np.array([np.cos(g), np.sin(g)]); v_ = np.array([-u_[1], u_[0]]) * L * .24 * (abs(np.cos(g * 1.7)) * .75 + .25); o_ = np.array([px, py])
            canh_ = [o_ + u_ * L * t_ + v_ * w_ for t_, w_ in ((-1, 0), (-.5, .8), (.1, 1), (.65, .6), (1.1, 0), (.55, -.35), (0, -.65), (-.55, -.4))]  # long vu thuon, dau nhon
            cv2.fillPoly(lop, [np.int32(np.array(canh_) * 8)], (mau[0] * a, mau[1] * a, mau[2] * a, 255 * a), cv2.LINE_AA, 3)
            cv2.line(lop, tuple(int(q_) for q_ in o_ - u_ * L * 1.25), tuple(int(q_) for q_ in o_ + u_ * L * .8), (255 * a, 240 * a, 210 * a, 255 * a), max(1, int(Z * .6)), cv2.LINE_AA)
            chong(f, lop)
    return ra

def luoi_ve(mx, my, DX, DY, gx, gy, al=None):
    """ve luoi o vuong da doi cho: moi tam giac ghi lai toa do nguon vao ban do remap"""
    H, W = mx.shape; h, w = DX.shape
    P = np.dstack([DX, DY, gx, gy])
    for j in range(h - 1):
        for i in range(w - 1):
            a, b, c, d = P[j, i], P[j, i + 1], P[j + 1, i], P[j + 1, i + 1]
            for p, q, r in ((a, b, c), (b, d, c)):
                x0, x1 = max(0, int(min(p[0], q[0], r[0]))), min(W - 1, int(max(p[0], q[0], r[0])) + 1); y0, y1 = max(0, int(min(p[1], q[1], r[1]))), min(H - 1, int(max(p[1], q[1], r[1])) + 1)
                if x1 < x0 or y1 < y0: continue
                det = (q[1] - r[1]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[1] - r[1])
                if abs(det) < 1e-4: continue
                X, Y = LX[y0:y1 + 1, x0:x1 + 1], LY[y0:y1 + 1, x0:x1 + 1]
                l1 = ((q[1] - r[1]) * (X - r[0]) + (r[0] - q[0]) * (Y - r[1])) / det; l2 = ((r[1] - p[1]) * (X - r[0]) + (p[0] - r[0]) * (Y - r[1])) / det; l3 = 1 - l1 - l2
                t = (l1 >= -.002) & (l2 >= -.002) & (l3 >= -.002)
                sx, sy = l1 * p[2] + l2 * q[2] + l3 * r[2], l1 * p[3] + l2 * q[3] + l3 * r[3]
                if al is not None: t = t & al[np.clip(sy, 0, al.shape[0] - 1).astype(int), np.clip(sx, 0, al.shape[1] - 1).astype(int)]  # cho gap: diem trong khong de len phan co hinh
                mx[y0:y1 + 1, x0:x1 + 1][t] = sx[t]; my[y0:y1 + 1, x0:x1 + 1][t] = sy[t]
LY, LX = np.mgrid[0:1400, 0:1400].astype(np.float32)

def thuong(f):
    """bo nhan truoc alpha -> RGBA 8 bit"""
    al = f[..., 3:]; return np.dstack([np.clip(f[..., :3] * 255 / np.maximum(al, 1), 0, 255), np.clip(al, 0, 255)]).round().astype(np.uint8)

NHE = .65
def luu(to, ten, cot, so, w, h, q, aq):
    """luu ban thuong va ban nhe (cung so cot, so khung)"""
    p = os.path.join(RA, ten + '.webp'); to.save(p, quality=q, method=6, alpha_quality=aq)
    os.makedirs(os.path.join(RA, 'nhe'), exist_ok=True); w2, h2 = round(w * NHE), round(h * NHE); n = Image.new('RGBA', (w2 * cot, h2 * ((so + cot - 1) // cot)))
    for i in range(so): n.paste(to.crop((i % cot * w, i // cot * h, (i % cot + 1) * w, (i // cot + 1) * h)).resize((w2, h2), Image.LANCZOS), (i % cot * w2, i // cot * h2))
    p2 = os.path.join(RA, 'nhe', ten + '.webp'); n.save(p2, quality=q, method=6, alpha_quality=aq)
    print(ten, so, 'khung', (w, h), os.path.getsize(p) // 1024, 'KB, nhe', os.path.getsize(p2) // 1024, 'KB', flush=True)

def dai(ten, nhom, cao, fps, tam=None, q=None, fps_h=None):
    q = q or (38 if cao >= 250 else 44 if cao >= 210 else 58)  # dai to thi nen manh hon cho nhe
    """nhom: {duoi ten: (khung, cot)}. Ca nhom chung mot o va mot tam nen doi dai khong bi giat cho. cao: chieu cao o. Tra ve muc ghi vao XATHAN_DAI"""
    tat = [f for ks, _ in nhom.values() for f in ks]; goc = nhom[''][0]
    al = np.maximum.reduce([f[..., 3] for f in tat]); ys, xs = np.nonzero(al > 26); cx = tam if tam is not None else al.shape[1] / 2
    nx = min(max(cx - xs.min(), xs.max() - cx) + 3, cx, al.shape[1] - cx); x0, x1, y0, y1 = int(cx - nx), int(cx + nx), max(0, ys.min() - 3), min(al.shape[0], ys.max() + 4)
    ti = cao / (y1 - y0); w, h = round((x1 - x0) * ti), cao; muc = {}
    for d, (ks, cot) in nhom.items():
        to = Image.new('RGBA', (w * cot, h * ((len(ks) + cot - 1) // cot)))
        for i, f in enumerate(ks):
            g = cv2.resize(f[y0:y1, x0:x1], (w, h), interpolation=cv2.INTER_AREA); net = g + .35 * (g - cv2.GaussianBlur(g, (0, 0), 1.1)); net[..., 3] = g[..., 3]; net[..., :3] = np.clip(net[..., :3], 0, np.maximum(net[..., 3:], 0))
            to.paste(Image.fromarray(thuong(net)), (i % cot * w, i // cot * h))
        muc[d] = [cot, len(ks)]; luu(to, ten + d, cot, len(ks), w, h, q, 60)
    # phan o ma con vat chiem: trung binh ca vong bay
    tb = np.mean([f[y0:y1, x0:x1, 3] > 90 for f in goc], 0); cxs, cys = tb.sum(0), tb.sum(1)
    chiem = lambda v: (lambda c: round(float(np.searchsorted(c, c[-1] * .93) - np.searchsorted(c, c[-1] * .07)) / len(v), 2))(np.cumsum(v))
    return {ten: [*muc[''], fps, w, h, chiem(cxs), chiem(cys)], **{ten + d: [*m, fps_h if d == 'h' and fps_h else fps, w, h] for d, m in muc.items() if d}}

def ghi(them):
    """gop muc moi vao dev/xathan-anh.js"""
    khoa = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '.xathan.lock'), 'w'); fcntl.flock(khoa, fcntl.LOCK_EX)
    cu = json.loads(re.search(r'= (\{.*\});', open(BANG).read()).group(1)) if os.path.exists(BANG) else {}
    cu.update(them); cu = {k: v for k, v in sorted(cu.items()) if os.path.exists(os.path.join(RA, k + '.webp')) and k not in CU_BO}
    with open(BANG, 'w') as f:
        f.write('// Chi ban DEV. Tep sinh boi assets/generated/nguon/xathan_chim.py va xathan_ld.py: [so cot, so khung, khung/giay, o rong, o cao, phan o ma con vat chiem]. Duoi h: trung don, x: ha\n')
        f.write('window.XATHAN_DAI = ' + json.dumps(cu, separators=(',', ':')) + ';\n')
CU_BO = {'c-' + t for t in '01 02 04 05 20 21 41 43 44 45 46 47 48 49 50 51 ca12'.split()}

# ten: (tam, so o ngang, hang, o thu, cao o, khung/giay, thong so xuong theo toa do trong hop())
B = lambda *a, **k: (a, k)
LOAI = {
    'se': ('chim-41', 5, 1, 2, 150, 34, B(135, (20, 62), 27, [(20, 123), (135, 123)], 128)),
    'hoangyen': ('chim-18', 3, 2, 2, 160, 32, B(197, (24, 80), 19, [(24, 161), (200, 161)], 165)),
    'en': ('chim-18', 3, 2, 0, 160, 36, B(187, (23, 65), 22, [(23, 128), (190, 128)], 140)),
    'gokien': ('chim-22', 3, 2, 1, 165, 32, B(161, (24, 92), 21, [(24, 158), (165, 158)], 178, [(13, 160)])),
    'boica': ('chim-18', 3, 2, 1, 165, 34, B(176.5, (23, 100), 22, [(23, 180), (180, 180)], 190)),
    'vet': ('chim-22', 3, 2, 2, 180, 30, B(183, (25, 93), 23, [(25, 163), (185, 163)], 178, [(13, 172)])),
    'cu': ('chim-22', 3, 2, 3, 175, 27, B(186, (30, 113), 37, [(30, 175), (188, 175)], 190, [(17, 192)])),
    'hac': ('chim-18', 3, 2, 3, 200, 28, B(204, (22, 130), 15, [(22, 200), (206, 200)], 205, [(8, 215)])),
    'thiennga': ('chim-22', 3, 2, 4, 200, 26, B(208, (31, 146), 17, [(31, 222), (210, 222)], 245, [(16, 255)])),
    'phuonglam': ('chim-02', 5, 1, 3, 220, 25, B(135, (20, 118), 20, [(20, 160), (65, 188), (130, 230)], 185, [(10, 192)])),
    'loiphuong': ('chim-03', 5, 1, 0, 210, 27, B(130, (17, 95), 25, [(17, 124), (30, 130), (130, 200)], 160, [(31, 150)])),
    'khongtuoc': ('chim-18', 3, 2, 4, 220, 24, B(214, (24, 108), 35, [(24, 181), (215, 181)], 190)),
    'congngoc': ('chim-21', 5, 1, 1, 230, 25, B(131, (11, 70), 20, [(11, 117), (40, 123), (131, 160)], 125)),
    'thanhloan': ('chim-32', 5, 1, 0, 220, 27, B(116, (13, 61), 15, [(13, 106), (55, 113), (60, 120), (64, 210), (116, 210)], 125)),
    'phuongo': ('chim-18', 3, 2, 5, 230, 25, B(208, (28, 112), 23, [(28, 187), (215, 187)], 235, [(50, 207), (0, 228)])),
    'daibang': ('chim-22', 3, 2, 5, 220, 24, B(207, (26, 132), 23, [(26, 207), (210, 207)], 225, [(25, 246)])),
    'hoaphuong': ('chim-00', 5, 1, 0, 240, 25, B(128, (17, 95), 25, [(17, 124), (30, 130), (130, 200)], 160, [(31, 150)])),
    'nguson': ('chim-33', 5, 1, 0, 250, 25, B(129, (14, 88), 21, [(14, 121), (44, 125), (47, 205), (132, 205)], 140)),
    'phuongvang': ('chim-01', 5, 1, 0, 270, 22, B(135, (22, 119), 24, [(22, 161), (135, 168)], 200, [(17, 172)], san=64, doc=80)),
    'kimphuong': ('chim-05', 5, 1, 3, 270, 23, B(134, (17, 120), 19, [(17, 162), (35, 174), (44, 205), (135, 205)], 195)),
}
def lay(tam, cot, hang, o): a = mo(tam); return hop((cat(a, cot) if hang == 1 else o_luoi(a, cot, hang))[o])

def trum():
    a = np.array(Image.open(os.path.join(A, 'chuga', 'linh', 'phuong-dai.jpg')).convert('RGB')); o = hop(a[0:376, 0:268])
    c = Chim(o, 134 - TRUM_LECH, (20, 100), 27, [(20, 150), (60, 160), (136, 175)], 172, [(13, 163)])
    return dai('phuong', {'': (c.bay(72), 9), 'h': (c.don(35), 7), 'x': (c.ha(30), 6)}, 340, 45, c.cx, 40, 45)
TRUM_LECH = 0

if __name__ == '__main__':
    for t in sys.argv[1:] or [*LOAI, 'phuong']:
        if t == 'phuong': ghi(trum()); continue
        tam, cot, hang, o, cao, fps, (a, k) = LOAI[t]; c = Chim(lay(tam, cot, hang, o), *a, **k)
        ghi(dai('c-' + t, {'': (c.bay(48), 8), 'h': (c.don(25), 5)}, min(cao, 230), min(56, round(fps * 1.6)), c.cx, fps_h=40))
