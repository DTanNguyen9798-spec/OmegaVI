# Boss va trum ca (he so >= 100), CHI DEV: boi 48 khung (<id>v), trung don 24 khung (<id>h), chet 30 khung (<id>z). Dung tu dai khung san co (rong, quy, lunggu, casau, thuyquai, badau, crongthan)
# va hai tam boss/bach-tuoc-* cua chu du an (ldbachtuoc: boi 48, lao 24 <id>n, trung 24, chet 30). Khong ghi de tep LIVE. Chay: python3 ca_trum.py [ten...]; so lieu LU_ANH ghi vao ca_trum.json
import os, sys, json, re
import numpy as np, cv2
from PIL import Image
import chuga_ca as K
import ca_song as S

G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); LOP = os.path.join(G, 'cadev', 'lop'); JB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ca_trum.json'); TAU = 2 * np.pi
NV, NH, NZ = 48, 24, 30

# ---------- nguon ----------
def anh_lop(p): return np.array(Image.open(os.path.join(G, p)).convert('RGBA').convert('RGBa')).astype(np.float32)
def dai(p, n, cot):
    a = anh_lop(p); h, w = a.shape[0] // -(-n // cot), a.shape[1] // cot
    return [a[i // cot * h:(i // cot + 1) * h, i % cot * w:(i % cot + 1) * w] for i in range(n)]

def vong(ds, so):
    """chu ky khep kin 'so' khung di qua lan luot cac khung goc, noi bang dong chay quang hoc"""
    n = len(ds); fl = {}; ra = []
    for i in range(so):
        p = i * n / so; k = int(p) % n; t = p - int(p); a, b = ds[k], ds[(k + 1) % n]
        if k not in fl: fl[k] = (K.dong(a, b), K.dong(b, a))
        ra.append(a if t < .02 else S.noi(a, b, t, *fl[k]))
    return ra

def chuoi(ds, so):
    """day khong khep: tu tu the dau den tu the cuoi"""
    fl = [(K.dong(a, b), K.dong(b, a)) for a, b in zip(ds, ds[1:])]; ra = []
    for i in range(so):
        p = i / (so - 1) * (len(ds) - 1); k = min(int(p), len(ds) - 2); t = p - k; ra.append(S.noi(ds[k], ds[k + 1], t, *fl[k]) if t < .999 else ds[k + 1])
    return ra

def dem(ds, p): return [cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_CONSTANT) for a in ds]

# ---------- hieu ung ----------
def luoi_toa(a):
    H, W = a.shape[:2]; gy, gx = np.mgrid[0:H, 0:W].astype(np.float32); return gx, gy

def them_sang(a, m, mau):
    """cong anh sang (screen) ca ngoai than: m 0..1 do manh, mau RGB"""
    m = np.clip(m, 0, 1)[..., None]; c = np.array(mau, np.float32)[None, None] * m; al = a[..., 3:] / 255
    rgb = a[..., :3] + c * (1 - a[..., :3] / 255); al2 = al + m * (1 - al) * .9
    return np.dstack([np.minimum(rgb, al2 * 255), al2[..., 0] * 255]).astype(np.float32)

def nhuom(a, mau, t):
    al = a[..., 3:] / 255; out = a.copy(); out[..., :3] = a[..., :3] * (1 - t) + np.array(mau, np.float32) * al * t; return out

def cham(H, W, pts):
    """pts: (x, y, r, do sang): dom sang mem"""
    m = np.zeros((H, W), np.float32)
    for x, y, r, s in pts:
        R = int(r * 3) + 1; x0, x1, y0, y1 = max(0, int(x) - R), min(W, int(x) + R), max(0, int(y) - R), min(H, int(y) + R)
        if x1 > x0 and y1 > y0:
            yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); d = ((xx - x) ** 2 + (yy - y) ** 2) / (r * r)
            m[y0:y1, x0:x1] += s * (np.exp(-d * 2) + .25 * np.exp(-d * .35))
    return m

def hat_quanh(a, i, so, mau, n=22, seed=3):
    """hat phat sang bay quanh than, chu ky khep kin"""
    H, W = a.shape[:2]; rng = np.random.RandomState(seed); pts = []; u = i / so
    for k in range(n):
        g = rng.rand() * TAU; rx, ry = W * (.28 + .16 * rng.rand()), H * (.24 + .18 * rng.rand()); v = rng.rand(); q = (u + v) % 1
        pts.append((W / 2 + np.cos(g + .6 * np.sin(TAU * u + g)) * rx - W * .06 * q, H / 2 + np.sin(g) * ry - H * .1 * q, W * (.004 + .006 * rng.rand()), np.sin(np.pi * q) ** 2))
    return them_sang(a, cham(H, W, pts), mau)

def tia(H, W, x, y, R, u, seed, n=26):
    """tia lua ban ra tu diem trung"""
    rng = np.random.RandomState(seed); m = np.zeros((H, W), np.float32)
    for k in range(n):
        g = rng.rand() * TAU; v = .45 + rng.rand(); d0 = R * v * (1 - (1 - u) ** 2.4); d1 = d0 + R * .3 * v * (1 - u)
        p0 = (int(x + np.cos(g) * d0), int(y + np.sin(g) * d0)); p1 = (int(x + np.cos(g) * d1), int(y + np.sin(g) * d1))
        cv2.line(m, p0, p1, float(1 - u * u), max(1, int(R * .022 * (1 - u) + 1)), cv2.LINE_AA)
    return np.clip(m + cv2.GaussianBlur(m, (0, 0), R * .03) * 1.8, 0, 1)

def vanh(gx, gy, x, y, r, day): return np.exp(-((np.hypot(gx - x, gy - y) - r) / day) ** 2)

class Than:
    """xuong chinh cua than de uon khi trung don, chet"""
    def __init__(s, a, manh):
        s.q, s.L = S.truc(a); s.manh = manh
    def uon(s, a, c1, c2=0, xoay=0, lui=0):
        H, W = a.shape[:2]; goc = s.q; q = [goc[0] - lui, goc[1], goc[2] + xoay * s.manh, c1 * s.manh, c2 * s.manh, 0, 1]
        return S.lay(a, *S.ban_do(S.xuong(q, s.L), S.xuong(goc, s.L), W, H), cv2.INTER_LINEAR).astype(np.float32)

# ---------- trung don ----------
def khung_trung(nen, than, mau, seed=5):
    H, W = nen[0].shape[:2]; gx, gy = luoi_toa(nen[0]); x, y, L = than.q[0], than.q[1], than.L; hx = min(W * .72, x + L * .12); ra = []
    for i in range(NH):
        u = i / (NH - 1); e = np.exp(-2.6 * u); r = np.sin(u * 15)
        a = than.uon(nen[(i * 2) % len(nen)], .85 * e * r - .35 * np.exp(-9 * u), .35 * e * np.sin(u * 22), .16 * e * np.sin(u * 19), L * .075 * e * (1 - np.exp(-14 * u)))
        k = 1 + .09 * e * np.cos(u * 17); M = np.float32([[1 / k, 0, x - x / k], [0, k, y - y * k]]); a = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR)
        if i < 9: a = nhuom(a, (255, 255, 255) if i in (0, 1, 4) else (255, 60, 30), (.85, .7, .55, .45, .6, .35, .25, .15, .08)[i])
        if u < .75:
            uu = u / .75; a = them_sang(a, tia(H, W, hx, y, L * .42, uu, seed), (255, 235, 180))
            a = them_sang(a, vanh(gx, gy, hx, y, L * (.06 + .42 * uu), L * .018) * (1 - uu) ** 1.4 + cham(H, W, [(hx, y, L * .11 * (1 - uu) + 1, (1 - uu) ** 3 * 1.3)]), mau)
        ra.append(a)
    return ra

# ---------- chet ----------
def manh_vo(a, x, y, L, n=34, seed=11):
    """chia than thanh manh Voronoi (mep lom chom)"""
    H, W = a.shape[:2]; rng = np.random.RandomState(seed); ys, xs = np.nonzero(a[..., 3] > 30); i = rng.choice(len(xs), n, replace=False); P = np.stack([xs[i], ys[i]], 1).astype(np.float32)
    gx, gy = luoi_toa(a); nx = cv2.resize(rng.rand(H // 12 + 2, W // 12 + 2).astype(np.float32), (W, H)) * L * .07; ny = cv2.resize(rng.rand(H // 12 + 2, W // 12 + 2).astype(np.float32), (W, H)) * L * .07
    d = np.stack([(gx + nx - px) ** 2 + (gy + ny - py) ** 2 for px, py in P]); idx = d.argmin(0); two = np.partition(d, 1, 0); khe = np.sqrt(two[1]) - np.sqrt(two[0])
    v = [((px - x) * (1.1 + rng.rand()) + (rng.rand() - .5) * L * .2, (py - y) * (1.3 + 1.2 * rng.rand()) - L * .1 * rng.rand(), (rng.rand() - .5) * 220, rng.rand()) for px, py in P]
    return idx, khe, P, v

def khung_chet(nen, than, mau, seed=11, uon=True):
    H, W = nen[0].shape[:2]; gx, gy = luoi_toa(nen[0]); x, y, L = than.q[0], than.q[1], than.L; ra = []; NO = 12
    base = than.uon(nen[NO % len(nen)], -.3, .15, .1) if uon else nen[NO % len(nen)]; idx, khe, P, V = manh_vo(base, x, y, L, seed=seed); rng = np.random.RandomState(seed + 1)
    on = cv2.GaussianBlur(cv2.resize(rng.rand(H // 9 + 2, W // 9 + 2).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 1)
    for i in range(NZ):
        if i < NO:  # quan quai, nut sang dan tu trong ra
            u = i / NO; e = 1 - .4 * u
            a = than.uon(nen[(i * 3) % len(nen)], (.95 * np.sin(i * 1.35)) * e - .3 * u, .45 * np.sin(i * 2.1) * e + .15 * u, .2 * np.sin(i * 1.7) * e + .1 * u, -L * .012 * np.sin(i * 2.9)) if uon else cv2.warpAffine(nen[i % len(nen)], cv2.getRotationMatrix2D((float(x), float(y)), 13 * e * np.sin(i * 1.6), 1 + .07 * np.sin(i * 2.4)), (W, H))
            if i < 3: a = nhuom(a, (255, 255, 255), (.85, .55, .25)[i])
            nut = (1 if uon else .45) * np.clip(1 - khe / (L * .004 + L * (.014 if uon else .006) * u), 0, 1) * (a[..., 3] / 255) * np.clip((u * 1.5 - np.hypot(gx - x, gy - y) / L), 0, 1)
            a = nhuom(a, (60, 30, 30), .3 * u); a = them_sang(a, nut + cv2.GaussianBlur(nut, (0, 0), L * .018) * 1.6, mau)
            a = them_sang(a, cham(H, W, [(x, y, L * .2 * u + 1, u ** 2 * .8)]), mau)
        else:       # no: manh vo vang ra, xoay, roi, chay do mep roi tan thanh tro
            u = (i - NO) / (NZ - 1 - NO); bay = 1 - (1 - u) ** 2.2; a = np.zeros((H, W, 4), np.float32); chay = np.clip(u * 1.25 - .2, 0, 1)
            for k, (vx, vy, xoay, tre) in enumerate(V):
                ys, xs = np.nonzero((idx == k) & (base[..., 3] > 4))
                if not len(xs): continue
                x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; m = base[y0:y1, x0:x1] * (idx[y0:y1, x0:x1] == k)[..., None]
                mep = np.clip(1 - khe[y0:y1, x0:x1] / (L * .022), 0, 1) * (m[..., 3] / 255); m = them_sang(m, mep * (1 - u * .6), mau); m = nhuom(m, (40, 24, 30), .55 * chay)
                con = np.clip((on[y0:y1, x0:x1] - (chay * 1.15 - .1 - .25 * tre)) * 5, 0, 1); vien = np.clip(1 - np.abs(on[y0:y1, x0:x1] - (chay * 1.15 - .1 - .25 * tre) - .1) * 9, 0, 1) * (m[..., 3] / 255) * (chay > 0); m = them_sang(m * con[..., None], vien * con, (255, 170, 70))
                sc = 1 - .3 * u; M = cv2.getRotationMatrix2D((float(P[k, 0] - x0), float(P[k, 1] - y0)), xoay * bay, sc); M[0, 2] += x0 + vx * bay * .42; M[1, 2] += y0 + vy * bay * .42 + L * .16 * u * u
                w = cv2.warpAffine(m, M, (W, H), flags=cv2.INTER_LINEAR); al = w[..., 3:] / 255; a = w + a * (1 - al)
            a *= min(1, (1 - u) * 2.6 + .04)
            a = them_sang(a, cham(H, W, [(x, y, L * (.16 + .34 * u), (1 - u) ** 3 * 1.5)]), (255, 250, 230) if u < .15 else mau)
            a = them_sang(a, vanh(gx, gy, x, y, L * (.08 + .5 * bay), L * (.012 + .02 * u)) * (1 - u) ** 1.2, mau)
            a = them_sang(a, tia(H, W, x, y, L * .62, min(1, u * 1.15), seed + 2, 60), (255, 225, 150))
        ra.append(a)
    return ra

# ---------- xuat ----------
def ghi(ten, so):
    d = json.load(open(JB)) if os.path.exists(JB) else {}; d[ten] = so; json.dump(d, open(JB, 'w'), separators=(',', ':'), sort_keys=True); print(ten, so, flush=True)

def xuat(ten, ds, upp, goc, rong, cot, tran, q0=80):
    """upp: don vi (1/100 chieu dai) moi diem anh; goc: (x, y) don vi cua goc tren trai khung"""
    H, W = ds[0].shape[:2]; al = np.max([x[..., 3] for x in ds], 0) > 14; yy, xx = np.nonzero(al); x0, x1, y0, y1 = max(0, xx.min() - 2), min(W, xx.max() + 3), max(0, yy.min() - 2), min(H, yy.max() + 3)
    k = min(1, rong / (x1 - x0)); w, h = round((x1 - x0) * k / 2) * 2, round((y1 - y0) * k / 2) * 2
    ds = [cv2.resize(x[y0:y1, x0:x1], (w, h), interpolation=cv2.INTER_AREA) for x in ds]; r = lambda v: round(float(v), 2)
    p = os.path.join(LOP, ten + '.webp'); hang = -(-len(ds) // cot); Sh = np.zeros((h * hang, w * cot, 4), np.uint8)
    for i, f in enumerate(ds): Sh[i // cot * h:(i // cot + 1) * h, i % cot * w:(i % cot + 1) * w] = np.array(Image.fromarray(np.clip(f, 0, 255).round().astype(np.uint8), 'RGBa').convert('RGBA'))
    for q in range(q0, 30, -7):
        Image.fromarray(Sh).save(p, quality=q, alpha_quality=70, method=5)
        if os.path.getsize(p) <= tran * 1000: break
    if ten == 'ldbachtuoc': S.bong(ten, ds, cot)
    ghi(ten, [len(ds), cot, r(goc[0] + x0 * upp), r(goc[1] + y0 * upp), r((x1 - x0) * upp), r((y1 - y0) * upp)]); print('   ', os.path.getsize(p) // 1000, 'KB', (w, h), flush=True)

def lu_anh(ten):
    src = open(os.path.join(G, '..', '..', 'g', 'luoi.js')).read(); m = re.search(r'\b%s: \[([-\d., ]+)\]' % ten, src); v = [float(t) for t in m.group(1).split(',')]; return int(v[0]), int(v[1]), v[2:]

# ---------- ca trum tu dai san co ----------
# (casau khong con o day: dung tu khung chu du an gui, xem mientay_khung.py)
#          tep goc,                   quang / tia,      do mem than
CA = {'rong': ('ca/lop/rong.webp', (255, 170, 60), .4), 'crongthan': ('cadev/lop/crongthan.webp', (80, 200, 255), .4), 'quy': ('canhd40/lop/quy.webp', (255, 215, 90), .35),
      'lunggu': ('canhd40/lop/lunggu.webp', (110, 220, 255), .8), 'thuyquai': ('canhd40/lop/thuyquai.webp', (255, 80, 200), .6), 'badau': ('canhd40/lop/badau.webp', (80, 210, 255), .45)}

def ca(ten):
    tep, mau, manh = CA[ten]; n, cot, (bx, by, bw, bh) = lu_anh(ten); ds = dai(tep, n, cot); h, w = ds[0].shape[:2]
    k = min(1, 420 / w); ds = [cv2.resize(a, (round(w * k), round(h * k)), interpolation=cv2.INTER_AREA) for a in ds]; h, w = ds[0].shape[:2]; upp = bw / w
    p = round(w * .3); ds = dem(ds, p); goc = (bx - p * upp, by - p * upp); H, W = ds[0].shape[:2]; gx, gy = luoi_toa(ds[0])
    boi = vong(ds, NV); than = Than(boi[0], manh)
    v = [hat_quanh(S.danh_bong(a, i / NV * TAU, dict(net=.5, tuong=.28, dam=1.1, ria=.5, van=.16, vien=tuple(min(255, c + 110) for c in mau), quang=mau), gx, gy), i, NV, mau) for i, a in enumerate(boi)]
    xuat(ten + 'v', v, upp, goc, 336, 8, 800, 76)
    xuat(ten + 'h', khung_trung(v, than, mau), upp, goc, 300, 6, 450, 76)
    xuat(ten + 'z', khung_chet(v, than, mau), upp, goc, 300, 6, 450, 74)

# ---------- bach tuoc khong lo (hai tam cua chu du an) ----------
def o_boss(ten):
    """tach 8 tu the trong bang 4 x 2, moi manh gan theo tam"""
    a = anh_lop('boss/' + ten + '.webp'); H, W = a.shape[:2]; n, l, st, cen = cv2.connectedComponentsWithStats((a[..., 3] > 8).astype(np.uint8)); ra = []
    for i in range(8):
        cx0, cy0 = i % 4 * W / 4, i // 4 * H / 2; ids = [k for k in range(1, n) if cx0 <= cen[k, 0] < cx0 + W / 4 and cy0 <= cen[k, 1] < cy0 + H / 2]
        m = np.isin(l, ids); o = np.zeros((460, 460, 4), np.float32); ys, xs = np.nonzero(m & (a[..., 3] > 60)); b = a * m[..., None]
        top = ys < ys.min() + (ys.max() - ys.min()) * .45; ax, ay = np.median(xs[top]), np.median(ys[top])  # canh theo dau
        o = cv2.warpAffine(b, np.float32([[1, 0, 230 - ax], [0, 1, 175 - ay]]), (460, 460)); ra.append(o)
    return ra

def xuc_tu(a, p, manh=1., dau=(230, 190)):
    """tua quat thanh song tu goc ra ngon, ao dau phap phong"""
    gx, gy = luoi_toa(a); x0, y0 = dau; dx, dy = gx - x0, gy - y0; r = np.hypot(dx, dy); g = np.arctan2(dy, dx)
    w = np.clip((r - 45) / 150, 0, 1) * np.clip(dy / 60 + .7, 0, 1)
    quay = manh * .17 * w * (np.sin(p - r * .034 + 2.6 * np.cos(g * 3)) + .35 * np.sin(2 * p - r * .05 + g * 5))
    co = 1 + manh * .06 * w * np.sin(p - r * .02)
    X = x0 + (dx * np.cos(quay) - dy * np.sin(quay)) * co; Y = y0 + (dx * np.sin(quay) + dy * np.cos(quay)) * co
    dau_ = np.clip(1 - np.hypot(dx / 120, (gy - y0 + 70) / 110), 0, 1); ph = manh * .11 * dau_ * np.sin(p + .8)
    X = X - (gx - x0) * ph; Y = Y + (gy - y0) * ph * .8
    return S.lay(a, X, Y, cv2.INTER_LINEAR).astype(np.float32)

def ldbachtuoc(ten='ldbachtuoc'):
    A, B = o_boss('bach-tuoc-01'), o_boss('bach-tuoc-khung-hinh'); mau = (190, 110, 255)
    upp = 100 / 340; goc = (-230 * upp, -215 * upp)
    P = 70; goc = (goc[0] - P * upp, goc[1] - P * upp); A, B = dem(A, P), dem(B, P); dau = (230 + P, 190 + P); H, W = A[0].shape[:2]; gx, gy = luoi_toa(A[0])
    bong = lambda a, p: S.danh_bong(a, p, dict(net=.5, tuong=.25, dam=1.12, ria=.45, van=.14, vien=(210, 190, 255), quang=mau, phat=(285, 45, (210, 120, 255))), gx, gy)
    # boi: mot tu the chinh dien sach (noi dong chay giua cac tu the lam xuc tu mo nhoe), tua quat thanh song, ao dau phap phong; tu the 8 co dau sao Gemini: bo
    v = [hat_quanh(bong(xuc_tu(A[0], i / NV * TAU, 1.45, dau), i / NV * TAU), i, NV, mau) for i in range(NV)]
    xuat(ten, v, upp, goc, 320, 8, 750, 76)
    # lao: bon tu the duoi thang (than di truoc, sang trai)
    xuat(ten + 'n', [hat_quanh(bong(xuc_tu(A[1], i / NH * TAU, 1.2, (dau[0] - 20, dau[1] + 30)), i / NH * TAU), i, NH, mau, 14) for i in range(NH)], upp, goc, 320, 6, 420, 76)
    # trung don: choc loa, set, muc (3 tu the cua chu du an) roi ve dang boi
    H_ = chuoi([B[0], B[1], B[2], B[5], v[0]], NH); h = []
    for i, a in enumerate(H_):
        u = i / (NH - 1); e = np.exp(-2.4 * u); a = xuc_tu(a, u * 16, 1.6 * e, dau)
        M = cv2.getRotationMatrix2D(dau, 9 * e * np.sin(u * 17), 1 - .06 * e * np.cos(u * 21)); M[0, 2] += 26 * e * np.sin(u * 12); a = cv2.warpAffine(a, M, (W, H))
        if i < 5: a = nhuom(a, (255, 255, 255) if i in (0, 3) else (255, 60, 60), (.6, .45, .25, .4, .15)[i])
        if u < .7: a = them_sang(a, tia(H, W, dau[0] - 20, dau[1], 170, u / .7, 7) + vanh(gx, gy, dau[0], dau[1], 30 + 190 * u / .7, 6) * (1 - u / .7), (225, 190, 255))
        h.append(a)
    xuat(ten + 'h', h, upp, goc, 320, 6, 520, 76)
    # chet: giay giua, hoa muc, nhat dan roi vo thanh manh
    than = Than(B[3], .3); than.q = [dau[0], dau[1], 0, 0, 0, 0, 1]; than.L = 340
    nenz = [xuc_tu(B[2] if i < 5 else B[3] if i < 9 else B[4], i * .9, 1.8 * (1 - i / NH) + .4, dau) for i in range(NH)]  # bi thuong roi guc: ba tu the that cua chu du an
    z = khung_chet(nenz, than, mau, 23, False); xuat(ten + 'z', z, upp, goc, 320, 6, 500, 74)

# ---------- hai hinh gui truoc: bach tuoc dam tau, ca nha tang ----------
def cbachtuoc(ten='cbachtuoc', so=36):
    a = anh_lop('chuga/bach-tuoc.webp'); al = a[..., 3]; ys, xs = np.nonzero(al > 60); k = 380 / (xs.max() - xs.min()); a = cv2.resize(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    a = dem([a], 40)[0]; H, W = a.shape[:2]; gx, gy = luoi_toa(a); hsv = cv2.cvtColor(np.clip(a[..., :3] / np.maximum(a[..., 3:] / 255, .05), 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV)
    do = (((hsv[..., 0] < 9) | (hsv[..., 0] > 160)) & (hsv[..., 1] > 80) & (a[..., 3] > 100)).astype(np.uint8); yy, xx = np.nonzero(do); cx, cy = np.percentile(xx, 68), np.percentile(yy, 25)
    m = np.clip(cv2.GaussianBlur(cv2.dilate(do, np.ones((15, 15), np.uint8)).astype(np.float32), (0, 0), 7) * 1.15, 0, 1); dx, dy = gx - cx, gy - cy; r = np.hypot(dx, dy); g = np.arctan2(dy, dx); w = np.clip((r - 40) / 130, 0, 1) * m; ds = []
    nuoc = np.clip((gy - H * .72) / (H * .16), 0, 1)
    for i in range(so):
        p = i / so * TAU; quay = .13 * w * (np.sin(p - r * .04 + 2.5 * np.cos(g * 3)) + .35 * np.sin(2 * p - r * .06 + g * 5)); co = 1 + .06 * w * np.sin(p - r * .025)
        X = cx + (dx * np.cos(quay) - dy * np.sin(quay)) * co; Y = cy + (dx * np.sin(quay) + dy * np.cos(quay)) * co
        d = np.clip(1 - np.hypot((gx - cx) / 70, (gy - cy) / 60), 0, 1) * .14 * np.sin(p + .8); X -= (gx - cx) * d; Y += (gy - cy) * d * .8  # dau phap phong
        X += nuoc * (1 - m) * 6 * np.sin(p + gy * .07 + gx * .025); Y += nuoc * (1 - m) * 3 * np.sin(2 * p - gx * .05)  # song vo quanh xac tau
        f = S.lay(a, X, Y, cv2.INTER_LINEAR).astype(np.float32)
        ds.append(hat_quanh(S.danh_bong(f, p, dict(net=.5, tuong=.25, dam=1.1, ria=.4, van=.14, vien=(255, 190, 170), quang=(90, 220, 230)), gx, gy), i, so, (255, 214, 120), 18))
    upp = 100 / 380; xuat(ten, ds, upp, (-W / 2 * upp, -H / 2 * upp), 270, 6, 600, 76); S.bong(ten, [cv2.resize(x, None, fx=.6, fy=.6) for x in ds], 6)

def cnhatang():
    im = Image.open(os.path.join(G, 'chuga', 'ca-nha-tang.webp')).convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()).transpose(Image.FLIP_LEFT_RIGHT)  # dau sang phai
    S.dung('cnhatang', 290, [im], (0,), song=.85, vay=.3, than=.06, rong=320, phat=(185, 40, S.LAM), quang=(60, 190, 220))

if __name__ == '__main__':
    for t in sys.argv[1:] or list(CA) + ['ldbachtuoc', 'cbachtuoc', 'cnhatang']:
        ca(t) if t in CA else globals()[t]()
