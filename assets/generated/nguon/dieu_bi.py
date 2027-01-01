#!/usr/bin/env python3
# Dieu Gap Gio va Tha Bi (chi DEV), tu tam khung chu du an gui:
#   nguon/dieu-khung/<ten>-12.webp (4 x 3, nen hong) -> hinh 4 phong (qua phong_chude.py) va cadev/lop/dieu<1..4>.webp cho tro
#     (cung bo cuc dieu/lop/dv_dieu.webp: 48 khung 384 x 288, 0..23 phap phoi, 24..47 nhao lon khi dut day)
#   nguon/thabi-khung/{bi-dong,bi-ngoc,bi-vang}-12.webp: lay MOT khung lam van, quay that bang ma; mua-bi-12.webp: cat cai pheu va ba vien bi
# O thu 12 co dau sao mo: khong dung. Khong hoa mo hai khung. Chay: python3 dieu_bi.py (xuat dai dieu cho tro);
# hinh phong: python3 phong_chude.py dieu thabi
import math, os
import numpy as np, cv2
from PIL import Image, ImageDraw
import mientay_khung as M

G, K, TAU = M.G, M.K, math.tau
def S1(t, ph=0.0): return math.sin(TAU * (t + ph))
def mo(p): return np.asarray(Image.open(os.path.join(G, 'nguon', p)).convert('RGB')).astype(np.float32)
def o_khung(a, i):
    o = M.tach(a[i // 4 * 288:i // 4 * 288 + 288, i % 4 * 288:i % 4 * 288 + 288]); f = np.zeros((K, K, 4), np.float32); f[48:336, 48:336] = o
    return f

# ====================== DIEU ======================
DIEU = ['thoi', 'buom', 'ung', 'batgiac']
NEO = {'thoi': (.2, .8, 0.0, .55), 'buom': (.3, .7, .2, .6), 'ung': (.35, .75, .3, .7), 'batgiac': (0.0, 1.0, 0.0, .5)}

def canh_cup(f, d, tam, nua):
    """cup canh bang luoi: keo dau canh xuong theo parabol, d = do cup (px o dau canh, am: nang len)"""
    u = np.clip((np.abs(M.XX - tam) - nua * .12) / (nua * .88), 0, 1)
    return cv2.remap(f, M.XX, (M.YY - d * u * u).astype(np.float32), cv2.INTER_LINEAR, borderValue=0)

def boi_dieu(ten, n=48):
    a = mo(f'dieu-khung/dieu-{ten}-12.webp'); M.NEO[ten] = NEO[ten]
    ds = M.can([o_khung(a, i) for i in range(11)], ten)
    h = M.hop(ds[0]); tam = (h[0] + h[2]) / 2; nua = (h[2] - h[0]) / 2
    if ten == 'thoi':
        # o 7..9 canh cup dot ngot: thay vi nhay khung thi uon canh dan, doi khung goc dung luc hai dang trung nhau
        cao = [0, 1, 2, 3, 4, 5, 9, 10]; thap = [6, 7, 8]
        dau = lambda f: float(np.mean([np.nonzero(f[:, x0:x0 + 14, 3] > 60)[0].mean() for x0 in (int(h[0]) + 4, int(h[2]) - 18)]))
        lech = float(np.mean([dau(ds[i]) for i in thap]) - np.mean([dau(ds[i]) for i in cao]))
        ra = []
        for j in range(n):
            t = j / n; d = (1 - math.cos(TAU * t)) / 2
            if d < .5: ra.append(canh_cup(ds[cao[int(t * len(cao) * 2) % len(cao)]], d * lech, tam, nua))
            else: ra.append(canh_cup(ds[thap[int(t * 12) % 3]], -(1 - d) * lech, tam, nua))
    else:
        ra = M.chuoi(ds, M.vong_ngan(ds, list(range(11))), n)
    khung = []
    for j, f in enumerate(ra):
        t = j / n
        if ten == 'batgiac':                                        # chi co dai lua dong: them lac than, uon duoi
            f = M.uon(f, phan=[M.bp(h, .5, .88, .6, .22, .5, .6, 7 * S1(t * 2, .1), 5 * S1(t * 2))])
            f = M.bien(f, goc=7 * S1(t), sx=1 - .07 * abs(S1(t, .2)), dx=6 * S1(t, .25), dy=4 * S1(t * 2), tam=(tam, h[1] + (h[3] - h[1]) * .35))
        elif ten == 'buom':
            f = M.bien(f, goc=3 * S1(t), sx=1 - .10 * max(0, S1(t * 2)), dy=-7 * S1(t * 2, .2), tam=(tam, (h[1] + h[3]) / 2))
        else:
            f = M.bien(f, goc=3.5 * S1(t, .1), dy=-6 * S1(t, .3), tam=(tam, (h[1] + h[3]) / 2))
        khung.append(f)
    return khung

def xuat_dai_dieu(so, ten):
    """dai cho tro: than dieu dat quanh (192, 132) cua o 384 x 288; cho buoc day o (192, 181)"""
    boi = boi_dieu(ten, 24); hc = M.hop_chung(boi); w, h = hc[2] - hc[0], hc[3] - hc[1]
    k = min(320 / w, 250 / h); cx, cy = (hc[0] + hc[2]) / 2, hc[1] + h * .45
    def dat(f, goc=0.0, sx=1.0, toi=0.0, co=1.0):
        f = M.bien(f, goc=goc, sx=sx, tam=(cx, cy))
        if toi: f = M.nhuom(f, (40, 14, 30), toi)
        im = M.thuong(f); im = im.resize((round(K * k * co), round(K * k * co)), Image.LANCZOS)
        o = Image.new('RGBA', (384, 288), (0, 0, 0, 0)); o.paste(im, (round(192 - cx * k * co), round(132 - cy * k * co))); return o
    ds = [dat(f) for f in boi]
    for i in range(24):                                            # dut day: xoay nhao, lat than, toi dan roi sang lai cho khep vong
        u = i / 24; lat = math.cos(TAU * u * 2); ds.append(dat(boi[(i * 2) % 24], goc=360 * u, sx=math.copysign(max(.28, abs(lat)), lat), toi=.28 * math.sin(math.pi * u), co=.86))
    o = Image.new('RGBA', (384 * 8, 288 * 6), (0, 0, 0, 0))
    for i, f in enumerate(ds): o.paste(f, (i % 8 * 384, i // 8 * 288))
    p = os.path.join(G, f'cadev/lop/dieu{so}.webp'); o.save(p, 'WEBP', quality=74, alpha_quality=60, method=5)
    print(f'dieu{so} ({ten}) {os.path.getsize(p) // 1000} KB', flush=True)

def phong_dieu():
    def canh(ten):
        boi = boi_dieu(ten, 44); hc = M.hop_chung(boi)
        def c(T, t, v, p):
            f = boi[int(round((t if v is None else v * 2) * len(boi))) % len(boi)]
            sp = M.thuong(f).crop(hc)
            lon = 360 * (1 - math.cos(math.pi * v)) / 2 if v is not None else 0
            T.dat(sp, .5 + (.035 * S1(t) if v is None else 0), .52 - .03 * S1(t, .25) - .06 * p, .86 * min(1, .9 * sp.width / sp.height) * (1 - .06 * p), goc=lon)
            T.hat(t, 10, (255, 226, 160), 1, hat=5, r=2.4, x0=.1, x1=.5, y0=.6, y1=.92, a=.7)     # bui gio
        return c
    return [canh(t) for t in DIEU]

# ====================== BI ======================
def qua_cau(ten, i=0):
    """tach mot qua cau tu o i, tra ve anh vuong 240 x 240 (RGB float)"""
    a = mo(f'thabi-khung/{ten}-12.webp')[i // 4 * 288:i // 4 * 288 + 288, i % 4 * 288:i % 4 * 288 + 288]
    al = M.tach(a)[..., 3]; ys, xs = np.nonzero(al > 200); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    r = ((xs.max() - xs.min()) + (ys.max() - ys.min())) / 4 - 1.5; N = 240
    M2 = np.float32([[N / 2 / r, 0, N / 2 - cx * N / 2 / r], [0, N / 2 / r, N / 2 - cy * N / 2 / r]])
    q = cv2.warpAffine(a, M2, (N, N), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    gx, gy, _, _ = luoi_cau(N); k = np.minimum(1, .965 / np.maximum(np.sqrt(gx * gx + gy * gy), 1e-6))   # keo diem ngoai ria vao: bo nen hong khoi vien
    return cv2.remap(q, ((gx * k + 1) * N / 2 - .5).astype(np.float32), ((gy * k + 1) * N / 2 - .5).astype(np.float32), cv2.INTER_LINEAR)

def luoi_cau(N=240):
    u = (np.arange(N) + .5) / (N / 2) - 1; x, y = np.meshgrid(u, u); rr = x * x + y * y
    return x.astype(np.float32), y.astype(np.float32), np.sqrt(np.clip(1 - rr, 0, 1)).astype(np.float32), np.clip((1 - np.sqrt(rr)) * N / 2, 0, 1)
def ra_anh(rgb, al): return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8))

def quay_van(src, goc):
    """van cua mot khung chieu len mat cau roi quay goc (radian) quanh truc nghieng; anh sang va diem loe dung yen"""
    N = src.shape[0]; x, y, z, al = luoi_cau(N)
    mau = src.reshape(-1, 3)[(x * x + y * y < .8).ravel()].mean(0)
    sang = cv2.GaussianBlur(src, (0, 0), 17)                               # khoi sang toi cua anh goc (dung yen theo man hinh)
    van = np.clip(src / np.maximum(cv2.GaussianBlur(src, (0, 0), 9), 8), .25, 2.2).astype(np.float32)
    def Rx(a): return np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]])
    def Rz(a): return np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])
    def Ry(a): return np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
    T = Rz(.24) @ Rx(.38); R = Ry(-goc) @ T.T                              # truc quay nghieng
    p = np.stack([x, y, z], -1) @ R.T
    kinh = np.arctan2(p[..., 0], p[..., 2]); vi = np.arcsin(np.clip(p[..., 1], -1, 1))
    gap = np.arcsin(np.sin(2 * kinh)) / 2                                    # gap kinh do ve -45..45: lien tuc, lap lai moi 180 do
    tx = np.cos(vi) * np.sin(gap) * .98; ty = np.sin(vi) * .84
    mx = ((tx + 1) * N / 2 - .5).astype(np.float32); my = ((ty + 1) * N / 2 - .5).astype(np.float32)
    v = cv2.remap(van, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    rgb = sang * v
    den = np.array([-.45, -.55, .70]); den /= np.linalg.norm(den); n = np.stack([x, y, z], -1)
    loe = np.clip(n @ den, 0, 1) ** 40; rgb = rgb * (.62 + .46 * np.clip(n @ den, 0, 1))[..., None] * 1.06 + loe[..., None] * np.array([255, 244, 220]) * .75
    rgb += (np.clip(.28 - z, 0, 1) / .28 * np.clip(y, 0, 1))[..., None] * mau * .45    # vien phan quang phia duoi
    return ra_anh(rgb, al)

def bi_ngoc():
    """xoay xoay vang ben trong mot vong 360 do, vo thuy tinh va diem loe dung yen"""
    src = qua_cau('bi-ngoc'); N = src.shape[0]; x, y, z, al = luoi_cau(N); rr = np.sqrt(x * x + y * y)
    u8 = np.clip(src, 0, 255).astype(np.uint8)
    vang = ((src[..., 0] - src[..., 2] > 25) & (src[..., 0] > 110) & (rr < .78)).astype(np.uint8)
    mat = cv2.dilate(vang, np.ones((5, 5), np.uint8))
    nen = cv2.inpaint(u8, mat * 255, 7, cv2.INPAINT_TELEA).astype(np.float32)
    nen = np.where(mat[..., None] > 0, cv2.GaussianBlur(nen, (0, 0), 5), src)
    do = cv2.GaussianBlur(np.clip((src[..., 0] - nen[..., 0]) / 90, 0, 1).astype(np.float32) * (rr < .8), (0, 0), .6)
    lop = (src * do[..., None]).astype(np.float32); lop = np.dstack([lop, do * 255]).astype(np.float32)
    ys, xs = np.nonzero(do > .35); c = (float(np.average(xs, weights=do[ys, xs])), float(np.average(ys, weights=do[ys, xs])))
    def khung(goc):
        Mx = cv2.getRotationMatrix2D(c, -math.degrees(goc), 1); q = cv2.warpAffine(lop, Mx, (N, N), flags=cv2.INTER_CUBIC)
        a = np.clip(q[..., 3:] / 255, 0, 1); rgb = nen * (1 - a) + q[..., :3]
        return ra_anh(rgb, al)
    return khung

def canh_bi(ve):
    """ve(goc) -> anh qua cau; qua cau xoay tai cho, nay nhe; bam thi tung len, quay nhanh hai vong"""
    nho = {}
    def lay(g):
        k = int(round(g / TAU * 72)) % 72
        if k not in nho: nho[k] = ve(TAU * k / 72)
        return nho[k]
    def c(T, t, v, p):
        sp = lay(TAU * (t if v is None else 2 * v))
        nay = max(0, S1(t * 2)) * .035 if v is None else .17 * p
        bop = max(0, -S1(t * 2)) * .03 if v is None else 0
        d = ImageDraw.Draw(T.im); w = .22 * (1 - nay * 2.5)
        d.ellipse([(.5 - w) * 400, .845 * 400, (.5 + w) * 400, .895 * 400], fill=(0, 0, 0, 120))
        T.dat(sp, .5, .53 - nay + bop * .35, .68, sx=1 + bop, sy=1 - bop)
    return c

def nguyen_lieu_mua():
    a = mo('thabi-khung/mua-bi-12.webp')
    o = lambda i: M.tach(a[i // 4 * 288:i // 4 * 288 + 288, i % 4 * 288:i % 4 * 288 + 288])
    def sp(f, bb):
        f = f[bb[1]:bb[3], bb[0]:bb[2]]; al = f[..., 3:]; rgb = np.where(al > .5, f[..., :3] * 255 / np.maximum(al, .5), 0)
        return ra_anh(rgb, al[..., 0] / 255)
    # pheu: o dau, chi giu manh lon nhat va cat o duoi mieng rot (bo bi dang roi)
    f = o(0); f[int(a.shape[0] / 3 * .61):] = 0
    n, nhan, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > 100).astype(np.uint8))
    lon = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); x, y, w, h = st[lon, :4]; f = f * cv2.dilate((nhan == lon).astype(np.uint8), np.ones((3, 3)))[..., None]
    pheu = sp(f, (x - 1, y - 1, x + w + 1, y + h + 1))
    # ba vien bi: manh tron, dung rieng, to nhat theo tung mau
    bi = {}
    for i in range(11):
        f = o(i); n, nhan, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > 160).astype(np.uint8))
        for j in range(1, n):
            x, y, w, h, dt = st[j]
            if not (12 <= w <= 24 and abs(w - h) <= 1 and dt > .68 * w * h and y > 150 and y + h < 286): continue
            m = (nhan[y:y + h, x:x + w] == j); r, g, b = (f[y:y + h, x:x + w, :3][m]).mean(0)
            mau = 'xanh' if b > r else 'vang' if g > r * .5 else 'do'
            if mau not in bi or dt > bi[mau][0]: bi[mau] = (dt, sp(f * cv2.dilate((nhan == j).astype(np.uint8), np.ones((3, 3)))[..., None], (x - 1, y - 1, x + w + 1, y + h + 1)))
    return pheu, [bi[k][1] for k in ('vang', 'do', 'xanh')]

def canh_mua():
    pheu, bi = nguyen_lieu_mua()
    rong = .56; cao = rong * pheu.height / pheu.width
    tren = .07; mieng = tren + cao - .012
    al = np.asarray(pheu)[..., 3]; xs = np.nonzero(al[-8] > 128)[0]; x0 = .52 - rong / 2 + rong * float(xs.mean()) / pheu.width   # tam mieng rot
    NB, san = 30, .855
    R = np.random.default_rng(8); hat = [(R.uniform(-1, 1), R.uniform(.7, 1.15), int(R.integers(3)), R.uniform(-.012, .012)) for _ in range(NB)]
    def vi_tri(u, vx, nh, lech):
        """u 0..1 doi vien bi: roi tu mieng pheu, nay nhe o day o roi chui vao o"""
        if u < .62: return x0 + lech + vx * .27 * u / .62, mieng + (san - mieng) * (u / .62) ** 2
        w = (u - .62) / .30
        if w < 1: return x0 + lech + vx * (.27 + .07 * w), san - .10 * nh * 4 * w * (1 - w)
        return x0 + lech + vx * .34, san + .06 * min(1, (u - .92) / .08)        # lun xuong sau thanh khay
    def c(T, t, v, p):
        tt = t if v is None else v * 2
        ds = [((tt + i / NB) % 1, i) for i in range(NB)]
        if v is not None: ds += [((tt + (i + .5) / NB) % 1, i) for i in range(0, NB, 2)]
        d = ImageDraw.Draw(T.im)
        d.rounded_rectangle([.08 * 400, .84 * 400, .92 * 400, .95 * 400], 14, fill=(30, 12, 8, 235), outline=(214, 170, 80, 255), width=3)
        for u, i in ds:
            vx, nh, m, lech = hat[i]; x, y = vi_tri(u, vx, nh, lech)
            T.dat(bi[m], x, y, .062, goc=360 * u * (1 if vx > 0 else -1))
        d = ImageDraw.Draw(T.im)
        d.rounded_rectangle([.08 * 400, .875 * 400, .92 * 400, .95 * 400], 12, fill=(62, 26, 14, 255), outline=(232, 194, 106, 255), width=3)
        for k in range(7):
            X = (.08 + k * .14) * 400; d.line([(X, .84 * 400), (X, .95 * 400)], fill=(232, 194, 106, 255), width=4)
        T.dat(pheu, .52, tren + cao / 2 - .004 * S1(tt * 3), rong, goc=.8 * S1(tt * 3, .25) + (4 * S1(v * 4) * p if v is not None else 0))
    return c

def phong_bi():
    dong, vang = qua_cau('bi-dong'), qua_cau('bi-vang')
    return [canh_bi(lambda g: quay_van(dong, g)), canh_bi(bi_ngoc()), canh_bi(lambda g: quay_van(vang, g)), canh_mua()]

if __name__ == '__main__':
    for i, ten in enumerate(DIEU): xuat_dai_dieu(i + 1, ten)
