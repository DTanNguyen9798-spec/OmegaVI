#!/usr/bin/env python3
# Hinh dai dien phong theo chu de TUNG TRO (chi DEV): assets/generated/chuga/ban/<tro>-<1..4>.webp, cung dang voi ban_linh.py:
# 36 khung luoi 6x6 (0..21 dung yen, vong kin; 22..35 dien khi bam). Dung hinh san co cua chinh tro do (assets/generated/<tro>/lop,
# cadev/lop, xathan), moi bo phan cu dong rieng (xuc xac lan, den lung lay, buom phong, banh xe quay, bi roi...). Khong goi dich vu nao.
# Chay tu dau cung duoc: python3 phong_chude.py [tro ...]    (can pillow, numpy)
import json, math, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops

G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
S, RA = 400, 200            # dung tren khung lon roi thu nho
YEN, DIEN = 22, 14
TAU = math.tau
MAU = [(224, 151, 92), (53, 217, 160), (255, 197, 61), (255, 79, 139)]  # mau bon hang, nhu --m trong phongcuoc-web.js
KG = dict(resample=Image.BICUBIC)

# ---------- nap hinh ----------
def mo_anh(p): return Image.open(os.path.join(G, p)).convert('RGBA')
def gon(im):
    bb = im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()
    return im.crop(bb) if bb else im
def anh(p): return gon(mo_anh(p))
def luoi_khung(p, n, cot, moi=None):
    """cat dai khung, cat chung mot hop (hop cua moi khung) de khong giat"""
    im = mo_anh(p); hang = (n + cot - 1) // cot; w, h = im.width // cot, im.height // hang
    ds = [im.crop((i % cot * w, i // cot * h, i % cot * w + w, i // cot * h + h)) for i in range(n)]
    hop = None
    for f in ds:
        b = f.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()
        if b: hop = b if not hop else (min(hop[0], b[0]), min(hop[1], b[1]), max(hop[2], b[2]), max(hop[3], b[3]))
    return [f.crop(hop) for f in ds]

def LU():
    s = open(os.path.join(G, '../../g/luoi.js'), encoding='utf-8').read()
    return {m[1]: (int(m[2]), int(m[3])) for m in re.finditer(r'\b([a-z]+\d?)"?: \[(\d+), (\d+), -', s)}
LUA = LU()
def ca(tro, ten, diu=1.0):
    n, cot = LUA[ten]; d = 'cadev' if tro == 'cadev' else tro
    p = f'{d}/lop/{ten}.webp'
    if tro != 'cadev' and os.path.exists(os.path.join(G, f'canhd/lop/{ten}.webp')):  # dai net hon cua cung loai
        a = mo_anh(p); b = mo_anh(f'canhd/lop/{ten}.webp')
        if b.width > a.width * 1.2: p = f'canhd/lop/{ten}.webp'; cot = round(b.width / (b.width / cot)) and cot
    ds = luoi_khung(f'{d}/lop/{ten}.webp', n, LUA[ten][1])
    if diu != 1: ds = [diu_mau(f, diu) for f in ds]
    return ds
def diu_mau(im, k):
    a = im.getchannel('A'); r = ImageEnhance.Color(im.convert('RGB')).enhance(k); r = ImageEnhance.Contrast(r).enhance(1.06)
    r = r.convert('RGBA'); r.putalpha(a); return r
def doi_mau(im, do):
    """xoay sac do (0..1) giu do sang va alpha"""
    a = im.getchannel('A'); h, s, v = im.convert('RGB').convert('HSV').split()
    h = h.point(lambda x: (x + int(do * 256)) % 256)
    r = Image.merge('HSV', (h, s, v)).convert('RGBA'); r.putalpha(a); return r
def chim(ten):
    s = open(os.path.join(G, '../../dev/xathan-anh.js'), encoding='utf-8').read()
    d = json.loads(s[s.index('=', s.index('XATHAN_DAI')) + 1:].strip().split('\n')[0].rstrip(';'))
    cot, n = d[ten][0], d[ten][1]
    return luoi_khung(f'xathan/{ten}.webp', n, cot)

# ---------- ve ----------
class Tam:
    def __init__(s): s.im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    def dat(s, sp, x, y, rong, goc=0, sx=1.0, sy=1.0, a=1.0, cong=False, cao=None):
        """x, y: tam (0..1); rong: be ngang (0..1) hoac cao: be cao; goc: do, chieu kim dong ho"""
        k = (rong * S / sp.width) if cao is None else (cao * S / sp.height)
        w, h = int(round(sp.width * k * abs(sx))), int(round(sp.height * k * abs(sy)))
        if w < 1 or h < 1 or a <= .01: return
        im = sp.resize((w, h), Image.LANCZOS)
        if sx < 0: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        if goc: im = im.rotate(-goc, expand=True, **KG)
        if a < 1: im.putalpha(im.getchannel('A').point(lambda v: int(v * a)))
        lop = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        lop.paste(im, (int(round(x * S - im.width / 2)), int(round(y * S - im.height / 2))))
        if cong: s.cong(lop)
        else: s.im = Image.alpha_composite(s.im, lop)
    def cong(s, lop):
        """cong sang (anh sang, hat): mau cong don, alpha cong don"""
        a = np.asarray(s.im).astype(np.float32) / 255; b = np.asarray(lop).astype(np.float32) / 255
        pa = a[..., :3] * a[..., 3:] + b[..., :3] * b[..., 3:]; al = np.clip(a[..., 3] + b[..., 3] * (1 - a[..., 3]), 0, 1)
        rgb = np.where(al[..., None] > 1e-4, pa / np.maximum(al[..., None], 1e-4), 0)
        s.im = Image.fromarray((np.dstack([np.clip(rgb, 0, 1), al]) * 255).astype(np.uint8))
    def treo(s, sp, x, y, rong, goc, day=True):
        """treo tu diem (x, y), lac goc do; co day"""
        k = rong * S / sp.width; h = sp.height * k / S; r = math.radians(goc)
        if day:
            d = ImageDraw.Draw(s.im); d.line([(x * S, y * S - 40), (x * S, y * S)], fill=(232, 194, 106, 190), width=3)
        s.dat(sp, x - math.sin(r) * h / 2, y + math.cos(r) * h / 2, rong, goc=goc)
    # --- hieu ung ---
    def quang(s, x, y, r, mau, a):
        yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
        m = np.clip(1 - np.hypot(xx - x * S, yy - y * S) / (r * S), 0, 1) ** 1.8 * a
        lop = np.zeros((S, S, 4), np.uint8); lop[..., :3] = mau; lop[..., 3] = (np.clip(m, 0, 1) * 255).astype(np.uint8)
        s.cong(Image.fromarray(lop))
    def tia(s, x, y, r, mau, t, so=10, a=.35):
        lop = Image.new('L', (S, S), 0); d = ImageDraw.Draw(lop)
        for i in range(so):
            g = TAU * (i + t) / so
            d.polygon([(x * S, y * S), (x * S + math.cos(g - .09) * r * S, y * S + math.sin(g - .09) * r * S), (x * S + math.cos(g + .09) * r * S, y * S + math.sin(g + .09) * r * S)], fill=int(255 * a))
        yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
        m = np.asarray(lop.filter(ImageFilter.GaussianBlur(3)), np.float32) * np.clip(1 - np.hypot(xx - x * S, yy - y * S) / (r * S), 0, 1)
        o = np.zeros((S, S, 4), np.uint8); o[..., :3] = mau; o[..., 3] = m.astype(np.uint8); s.cong(Image.fromarray(o))
    def lap(s, diem, t, mau=(255, 246, 214), r=.045):
        lop = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(lop)
        for i, (x, y) in enumerate(diem):
            k = max(0, math.sin(TAU * (t + i * .37))) ** 5
            if k < .03: continue
            l = r * S * k; c = (x * S, y * S); m = mau + (int(255 * k),)
            d.line([(c[0] - l, c[1]), (c[0] + l, c[1])], fill=m, width=2); d.line([(c[0], c[1] - l), (c[0], c[1] + l)], fill=m, width=2)
            d.ellipse([c[0] - 4, c[1] - 4, c[0] + 4, c[1] + 4], fill=m)
        s.cong(Image.alpha_composite(lop.filter(ImageFilter.GaussianBlur(5)), lop))
    def hat(s, t, n, mau, huong=-1, hat=1, r=4, x0=.1, x1=.9, y0=.1, y1=.9, a=.9):
        """hat bay len (huong -1) hay roi (1), vong kin theo t"""
        R = np.random.default_rng(hat); lop = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(lop)
        for i in range(n):
            px, ph, v = R.random(), R.random(), 1 + int(R.random() * 2)
            u = (ph + t * v) % 1
            y = y0 + (y1 - y0) * (u if huong > 0 else 1 - u); x = x0 + (x1 - x0) * px + .02 * math.sin(TAU * (u * 2 + ph))
            k = math.sin(math.pi * u); q = r * (.5 + R.random())
            d.ellipse([x * S - q, y * S - q, x * S + q, y * S + q], fill=mau + (int(255 * a * k),))
        s.cong(Image.alpha_composite(lop.filter(ImageFilter.GaussianBlur(3)), lop))
    def vong(s, x, y, r, mau, a, day=10):
        if a <= .01: return
        lop = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        ImageDraw.Draw(lop).ellipse([x * S - r * S, y * S - r * S, x * S + r * S, y * S + r * S], outline=mau + (int(255 * a),), width=max(1, int(day)))
        s.cong(Image.alpha_composite(lop.filter(ImageFilter.GaussianBlur(5)), lop))
    def no(s, x, y, v, mau, n=22, hat=5):
        """tia lua bung ra khi bam, v 0..1"""
        if v <= 0 or v >= 1: return
        R = np.random.default_rng(hat); lop = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(lop)
        for i in range(n):
            g = TAU * (i + R.random() * .6) / n; l = (.22 + R.random() * .26) * (1 - (1 - v) ** 2.2)
            p = (x * S + math.cos(g) * l * S, y * S + math.sin(g) * l * S + v * v * .08 * S)
            q = (p[0] - math.cos(g) * .07 * S * (1 - v), p[1] - math.sin(g) * .07 * S * (1 - v))
            m = mau + (int(255 * (1 - v)),); d.line([q, p], fill=m, width=4); d.ellipse([p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4], fill=m)
        s.cong(Image.alpha_composite(lop.filter(ImageFilter.GaussianBlur(5)), lop))

def gon_song(sp, t, bien=.05, buoc=1.2, doc=False, neo=0.0):
    """uon song mot bo phan (buom, duoi dieu, co): lech tang dan tu mep neo"""
    a = np.asarray(sp).copy()
    if doc: a = a.transpose(1, 0, 2)
    h, w = a.shape[:2]; pad = int(w * bien) + 2; ra = np.zeros((h, w + 2 * pad, 4), np.uint8)
    for y in range(h):
        u = y / h; k = abs(u - neo)
        d = int(round(math.sin(TAU * (t - u * buoc)) * bien * w * min(1, k * 2)))
        ra[y, pad + d:pad + d + w] = a[y]
    if doc: ra = ra.transpose(1, 0, 2)
    return Image.fromarray(np.ascontiguousarray(ra))
def xoay_dia(sp, goc):
    return sp.rotate(-goc, **KG)
def vuong(sp):
    m = max(sp.size); o = Image.new('RGBA', (m, m), (0, 0, 0, 0)); o.paste(sp, ((m - sp.width) // 2, (m - sp.height) // 2)); return o

# ---------- khung chung ----------
def _mep():
    u = np.clip(np.minimum(np.arange(RA) + .5, RA - .5 - np.arange(RA)) / (RA * .09), 0, 1); u = u * u * (3 - 2 * u)
    return Image.fromarray((np.minimum(u[None, :], u[:, None]) * 255).astype(np.uint8))
MEP = _mep()

def xuat(ten, hang, canh, mau=None, q=46):
    """canh(T, t, v, p): t pha 0..1 (vong kin), v: tien do khi bam (None: dung yen), p = sin(pi v)"""
    mau = mau or MAU[hang]; khung = []
    for i in range(YEN + DIEN):
        if i < YEN: t, v = i / YEN, None
        else: v = (i - YEN) / (DIEN - 1); t = v
        p = math.sin(math.pi * v) if v is not None else 0.0
        T = Tam()
        T.quang(.5, .55, .5, mau, .30 + .08 * math.sin(TAU * t) + .35 * p)
        if hang >= 2 or v is not None: T.tia(.5, .52, .5, mau, t, 12, (.22 if hang >= 2 else 0) + .3 * p)
        canh(T, t, v, p)
        T.hat(t, 8 + 5 * hang, mau, -1, hat=hang + 11, r=2.6, a=.7)
        if v is not None:
            T.vong(.5, .54, .14 + .34 * v, mau, (1 - v) ** .7 * .95, 14 * (1 - v) + 2)
            T.no(.5, .52, min(.999, v * .96 + .02), (255, 236, 190), 16 + 6 * hang, hat=hang + 2)
            if i == YEN + 3: T.quang(.5, .52, .42, (255, 250, 230), .55)
        f = T.im.resize((RA, RA), Image.LANCZOS)
        f.putalpha(ImageChops.multiply(f.getchannel('A'), MEP))   # mep khung tan dan: khong co vet cat vuong
        khung.append(f)
    o = Image.new('RGBA', (RA * 6, RA * 6), (0, 0, 0, 0))
    for i, f in enumerate(khung): o.paste(f, (i % 6 * RA, i // 6 * RA))
    os.makedirs(os.path.join(G, 'chuga/ban'), exist_ok=True)
    o.save(os.path.join(G, f'chuga/ban/{ten}.webp'), 'WEBP', quality=q, alpha_quality=40, method=5)

def nhay(v): return math.sin(math.pi * v) if v is not None else 0.0
def S1(t, ph=0): return math.sin(TAU * (t + ph))

# ---------- cac khuon canh ----------
def xoc_nhom(sps, vt, lon=.04):
    """nhieu vat nhun rieng tung cai; bam thi tung len, xoay mot vong"""
    def c(T, t, v, p):
        for j, (sp, (x, y, w)) in enumerate(zip(sps, vt)):
            ph = j * .29
            goc = 7 * S1(t, ph) + (360 * (1 - math.cos(math.pi * v)) / 2 if v is not None else 0) * (1 if j % 2 == 0 else -1)
            nh = 1 - .09 * max(0, S1(t, ph + .25)) ** 3
            T.dat(sp, x + (x - .5) * .22 * p, y - lon * S1(t, ph) - .17 * p + (y - .55) * .2 * p, w * (1 + .10 * p), goc=goc, sx=1 / nh ** .5, sy=nh)
        T.lap([(x + w * .25, y - w * .3) for x, y, w in vt], t)
    return c
def xuc_xac(sps, vt):
    """vien xuc xac lan: xoay kem bop canh theo hai truc, moi vien mot pha"""
    def c(T, t, v, p):
        for j, (sp, (x, y, w)) in enumerate(zip(sps, vt)):
            ph = j * .33
            lat = math.cos(math.pi * 2 * v) if v is not None else 1
            goc = 12 * S1(t, ph) + (720 * v * (1 if j % 2 == 0 else -1) if v is not None else 0)
            sx = (abs(lat) * .7 + .3) * (1 - .06 * abs(S1(t, ph + .2)))
            T.dat(sp, x, y - .05 * abs(S1(t, ph)) - (.2 + .03 * j) * p, w, goc=goc, sx=sx, sy=1 - .05 * max(0, S1(t, ph + .6)))
            T.quang(x, y + w * .45, w * .55, (0, 0, 0), .0)
        T.lap([(x - w * .2, y - w * .35) for x, y, w in vt], t + .3)
    return c
def bat_dia(dia, nap, duoi=(), mo=.2):
    """bat up tren dia: rung nhe roi mo ra, thay vat ben trong"""
    def c(T, t, v, p):
        T.dat(dia, .5, .66, .74)
        for j, (sp, (x, y, w)) in enumerate(duoi): T.dat(sp, x + .012 * S1(t, j * .21), y, w, goc=8 * S1(t, j * .4))
        len_ = .16 * max(0, S1(t)) ** 2 if v is None else .36 * p
        rung = .02 * S1(t * 4) * (1 if S1(t) < 0 else 0)
        T.dat(nap, .5 + rung + .14 * p, .54 - len_, .52, goc=rung * 250 + 24 * p)
        T.lap([(.38, .46 - len_), (.64, .68), (.34, .70)], t)
    return c
def quay_tron(vanh, mat, truc=None, kim=None, vong_=1 / 12, bi=None, nen=None):
    """banh xe quay (mat), vanh va kim dung yen; bam thi quay nhanh"""
    def c(T, t, v, p):
        goc = t * 360 * vong_ if v is None else 360 * (1 - (1 - v) ** 2.4) * 1.5
        if vanh is not None: T.dat(vanh, .5, .54, .80)
        T.dat(xoay_dia(mat, goc), .5, .54, .72 * (1 + .05 * p))
        if truc is not None: T.dat(xoay_dia(truc, -goc), .5, .54, .24)
        if kim is not None: T.dat(kim, .5, .17, .15, goc=(10 * S1(t * 6) if v is None else 26 * S1(v * 9) * (1 - v)))
        if bi is not None:
            g = TAU * (-t if v is None else -v * 3)
            r = .29 - .06 * p
            for k in (2, 1, 0): T.dat(bi, .5 + r * math.cos(g + k * .16), .54 + r * math.sin(g + k * .16), .085, a=1 - k * .33)
        for i in range(12):
            g = TAU * i / 12
            if (int(t * 12 + i) % 3) == 0: T.quang(.5 + .40 * math.cos(g), .54 + .40 * math.sin(g), .05, (255, 220, 130), .8)
    return c
def den_long(sps, vt):
    def c(T, t, v, p):
        for j, (sp, (x, y, w)) in enumerate(zip(sps, vt)):
            goc = 11 * S1(t, j * .23) + 24 * S1((v or 0) * 2, j * .15) * p
            T.treo(sp, x, y - .04 * p, w, goc)
            r = math.radians(goc); h = sp.height * w / sp.width
            T.quang(x - math.sin(r) * h * .5, y + h * .5, w * .75, (255, 170, 90), .34 + .22 * S1(t * 2, j * .31) + .4 * p)
    return c
def ruong(sp, ngoc, y=.62, w=.66, phu=()):
    """ruong kho bau: ngoc/xu phun len tu mieng ruong, anh sang nhip; bam thi bung"""
    def c(T, t, v, p):
        for j, (s_, (x, yy, ww)) in enumerate(phu): T.treo(s_, x, yy - .0, ww, 5 * S1(t, j * .5), day=False)
        T.quang(.5, y - .16, .36, (255, 214, 110), .5 + .18 * S1(t * 2) + .4 * p)
        T.dat(sp, .5, y + .012 * S1(t) , w * (1 + .07 * p), goc=3.5 * S1(v * 3) * p if v is not None else 0, sy=1 - .03 * max(0, S1(t)) )
        for i in range(9):
            u = (t + i / 9) % 1 if v is None else min(.999, v * 1.05 + (i % 3) * .05)
            vx = ((i * 37 % 100) / 100 - .5) * (.62 + .4 * p)
            cao = (.30 + (i * 53 % 100) / 500 + .18 * p)
            x = .5 + vx * u; yy = y - .14 - cao * math.sin(math.pi * u * .82)
            T.dat(ngoc[i % len(ngoc)], x, yy, .10, goc=360 * u + i * 40, sx=.35 + .65 * abs(math.cos(TAU * (u + i * .1))), a=min(1, math.sin(math.pi * u) * 2.2))
        T.lap([(.32, y - .18), (.66, y - .05), (.52, y - .28)], t)
    return c
def xoe_bai(bai, sau=None, phu=None):
    """quat bai: tung la lat, xoe ra xep lai"""
    def c(T, t, v, p):
        if phu is not None: T.dat(phu, .5, .80, .56, a=.95)
        n = len(bai)
        for j, la in enumerate(bai):
            u = j - (n - 1) / 2
            goc = u * (15 + 5 * S1(t) + 14 * p)
            x = .5 + u * (.16 + .02 * S1(t) + .05 * p); y = .52 + abs(u) ** 2 * .030 - .025 * S1(t, j * .17) - .07 * p
            f = 1.0; mat = la
            if v is not None:
                q = min(1, max(0, v * 1.7 - j * .18)); f = math.cos(TAU * q)
                if f < 0 and sau is not None: mat = sau
            T.dat(mat, x, y, .30, goc=goc, sx=max(.06, abs(f)))
        T.lap([(.3, .36), (.7, .42), (.5, .30)], t + .2)
    return c
def bi_nay(sps, vt, day=.80):
    """bong so nay tren san, bop khi cham"""
    def c(T, t, v, p):
        for j, (sp, (x, y, w)) in enumerate(zip(sps, vt)):
            ph = j * .21
            cao = abs(math.sin(math.pi * (t + ph))) if v is None else abs(math.sin(math.pi * (v * 2 + ph * (1 - v))))
            bop = max(0, 1 - cao * 7) * .16
            yy = y - cao * .10 - .14 * p
            T.dat(sp, x + .14 * (x - .5) * p, yy + bop * w * .4, w, goc=(22 * S1(t, ph) + (360 * v if v is not None else 0)), sx=1 + bop, sy=1 - bop)
        T.lap([(x - w * .18, y - w * .3 - .05) for x, y, w in vt], t)
    return c
def vat_chinh(sp, w=.74, y=.54, sheen=True, xoayk=0, phu=()):
    """mot vat lon, cac vat phu bay quanh; vet sang quet qua than"""
    def c(T, t, v, p):
        for j, (s_, r, ww) in enumerate(phu):
            g = TAU * (t / len(phu) * 1 + j / len(phu)) if v is None else TAU * (v + j / len(phu))
            if math.sin(g) < 0: T.dat(s_, .5 + r * math.cos(g), y + r * .45 * math.sin(g), ww * .8, goc=14 * S1(t, j * .3))
        sp_ = sp
        if sheen:
            a = np.asarray(sp).astype(np.float32); h, wd = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:wd]
            m = np.exp(-((((xx + yy * .6) / (wd + h * .6) - ((t * 1.0) % 1) * 1.6 + .3)) / .07) ** 2) * (.55 + .3 * p)
            a[..., :3] = a[..., :3] + (255 - a[..., :3]) * m[..., None]; sp_ = Image.fromarray(a.astype(np.uint8))
        tho = 1 + .025 * S1(t)
        lat = math.cos(TAU * v) if (v is not None and xoayk) else 1
        T.dat(sp_, .5, y - .022 * S1(t, .25) - .09 * p, w * (1 + .10 * p), goc=3.5 * S1(t) + 9 * S1(v or 0) * p, sx=tho * (max(.08, abs(lat))), sy=2 - tho)
        for j, (s_, r, ww) in enumerate(phu):
            g = TAU * (t / len(phu) + j / len(phu)) if v is None else TAU * (v + j / len(phu))
            if math.sin(g) >= 0: T.dat(s_, .5 + r * math.cos(g), y + r * .45 * math.sin(g), ww, goc=14 * S1(t, j * .3))
        T.lap([(.28, y - .20), (.72, y - .10), (.62, y + .18), (.36, y + .14)], t)
    return c
def sinh_vat(ds, w=.88, y=.53, lat=False, bong=True, vong_=1, cao=.70):
    """con vat / xe co dai khung that: chay ca vong dung yen; bam thi lao toi, vay nhanh gap doi"""
    n = len(ds)
    def c(T, t, v, p):
        i = int(t * n * vong_) % n if v is None else int(v * n * 2) % n
        f = ds[i]
        k = min(w / f.width, cao / f.height) * f.width
        if lat: f = f.transpose(Image.FLIP_LEFT_RIGHT)
        T.dat(f, .5 + .02 * S1(t, .2) + (.05 * S1(v * 1.5) * p if v is not None else 0), y - .025 * S1(t) - .03 * p, k * (1 + .18 * p), goc=2.5 * S1(t, .1) - 8 * p)
        if bong: T.hat(t, 10, (170, 225, 255), -1, hat=3, r=3.4, a=.75)
    return c

# ---------- ve them nhung thu chua co hinh ----------
def qua_bi(mau):
    im = Image.new('RGBA', (160, 160), (0, 0, 0, 0)); yy, xx = np.mgrid[0:160, 0:160].astype(np.float32)
    r = np.hypot(xx - 80, yy - 80); sang = np.clip(1.15 - np.hypot(xx - 56, yy - 50) / 120, .18, 1.1)
    a = np.zeros((160, 160, 4), np.float32); a[..., :3] = np.array(mau, np.float32) * sang[..., None]
    loe = np.exp(-((np.hypot(xx - 54, yy - 48) / 17) ** 2)) * 230; a[..., :3] += loe[..., None]
    vien = np.clip((r - 60) / 18, 0, 1) * np.clip((yy - 80) / 60, 0, 1) * 90; a[..., :3] += vien[..., None]
    a[..., 3] = np.clip(79 - r, 0, 1) * 255
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def tha_bi(bi, so):
    """bang chot: bi roi, nay qua tung hang chot, ve khay"""
    def c(T, t, v, p):
        d = ImageDraw.Draw(T.im)
        d.rounded_rectangle([.10 * S, .10 * S, .90 * S, .93 * S], 26, fill=(14, 10, 34, 205), outline=(232, 194, 106, 255), width=4)
        chot = []
        for h in range(5):
            for i in range(h + 2):
                x, y = .5 + (i - (h + 1) / 2) * .125, .24 + h * .115
                chot.append((x, y))
        for i in range(6):
            x = .5 + (i - 2.5) * .125
            d.rounded_rectangle([(x - .055) * S, .80 * S, (x + .055) * S, .90 * S], 8, fill=[(190, 40, 60, 255), (214, 140, 30, 255), (40, 70, 130, 255)][min(i, 5 - i)])
        bi_ds = []
        for b in range(so if v is None else so + 2):
            u = (t + b / so) % 1 if v is None else min(.999, max(0, v * 1.5 - b * .12))
            if v is not None and u <= 0: continue
            R = np.random.default_rng(b * 7 + 1); x = .5; buoc = u * 6; h = min(5, int(buoc)); du = buoc - int(buoc)
            lech = [(.0625 if R.random() > .5 else -.0625) for _ in range(7)]
            for k in range(h): x += lech[k]
            x += lech[h] * du if h < 6 else 0
            y = .14 + buoc * .115 - .045 * math.sin(math.pi * du) * (1 if h else 0)
            bi_ds.append((min(.82, max(.18, x)), min(.82, y)))
        for x, y in chot:
            gan = min([math.hypot(x - a, y - b) for a, b in bi_ds] + [1])
            r = 6 if gan > .08 else 10
            d.ellipse([x * S - r, y * S - r, x * S + r, y * S + r], fill=(225, 240, 255, 255) if gan > .08 else (255, 236, 150, 255))
        for x, y in bi_ds: T.quang(x, y, .09, (180, 220, 255), .45); T.dat(bi, x, y, .095)
    return c

def dieu_ve(mau, mau2, kieu):
    """than dieu (khong kem duoi): 0 thoi, 1 buom, 2 chim canh cung, 3 bat giac"""
    K = 512; im = Image.new('RGBA', (K, K), (0, 0, 0, 0)); d = ImageDraw.Draw(im); v = (246, 214, 130, 255); den = (40, 18, 24, 255)
    def P(*a): return [(x * K, y * K) for x, y in a]
    def mang(ds, m):
        d.polygon(P(*ds), fill=m, outline=v, width=7)
    if kieu == 0:
        mang([(.5, .04), (.9, .38), (.5, .96), (.1, .38)], mau); mang([(.5, .04), (.9, .38), (.5, .38)], mau2); mang([(.5, .38), (.5, .96), (.1, .38)], mau2)
    elif kieu == 1:
        for s in (-1, 1):
            mang([(.5, .34), (.5 + s * .47, .08), (.5 + s * .44, .46), (.5 + s * .1, .55)], mau)
            mang([(.5, .52), (.5 + s * .36, .62), (.5 + s * .24, .92), (.5 + s * .04, .68)], mau2)
            d.ellipse([(.5 + s * .27 - .07) * K, .20 * K, (.5 + s * .27 + .07) * K, .34 * K], fill=mau2, outline=v, width=5)
    elif kieu == 2:
        mang([(.5, .22), (.70, .30), (.98, .18), (.86, .50), (.60, .50), (.5, .70), (.40, .50), (.14, .50), (.02, .18), (.30, .30)], mau)
        mang([(.5, .10), (.60, .36), (.5, .82), (.40, .36)], mau2)
    else:
        ds = [(.5 + .44 * math.cos(TAU * i / 8 - math.pi / 2), .5 + .44 * math.sin(TAU * i / 8 - math.pi / 2)) for i in range(8)]
        mang(ds, mau)
        for i in range(8): mang([(.5, .5), ds[i], ((ds[i][0] + ds[(i + 1) % 8][0]) / 2, (ds[i][1] + ds[(i + 1) % 8][1]) / 2)], mau2)
        d.ellipse([.36 * K, .36 * K, .64 * K, .64 * K], fill=mau, outline=v, width=8)
    d.line(P((.5, .06), (.5, .92)), fill=den, width=6); d.arc([.12 * K, .30 * K, .88 * K, .66 * K], 200, 340, fill=den, width=6)
    d.ellipse([.45 * K, .33 * K, .55 * K, .43 * K], fill=v, outline=den, width=4)
    # khoi sang toi va tho giay: dieu that, khong phang mot mau
    a = np.asarray(im).astype(np.float32); yy, xx = np.mgrid[0:K, 0:K].astype(np.float32)
    sang = 1.28 - .62 * np.clip((xx * .6 + yy) / (K * 1.45), 0, 1) - .22 * np.clip(np.hypot(xx - K * .42, yy - K * .34) / (K * .7), 0, 1)
    tho = np.random.default_rng(kieu).normal(0, 7, (K, K)); goc = np.arctan2(yy - K * .38, xx - K * .5)
    gan = 14 * np.sin(goc * 22) * np.clip(np.hypot(xx - K * .5, yy - K * .38) / (K * .4), 0, 1)
    a[..., :3] = np.clip(a[..., :3] * sang[..., None] + (tho + gan)[..., None], 0, 255)
    return Image.fromarray(a.astype(np.uint8))
def dieu_canh(than, mau, may, trang):
    def c(T, t, v, p):
        T.dat(trang, .78, .22, .30, a=.85)
        x = .5 + .05 * S1(t) + (.10 * S1(v) if v is not None else 0); y = .38 - .03 * S1(t, .25) - .10 * p
        goc = 9 * S1(t, .1) + (360 * (1 - math.cos(math.pi * v)) / 2 if v is not None else 0)
        d = ImageDraw.Draw(T.im)
        d.line([(x * S, (y + .03) * S), ((.24 + x * .2) * S, .74 * S), (.16 * S, .99 * S)], fill=(240, 230, 210, 190), width=2)
        for k, lech in enumerate((-.09, 0, .09)):
            ds = []
            for i in range(20):
                u = i / 19
                ds.append(((x + lech * (1 - u * .4) + .09 * u * S1(t * 2 - u * 1.4, k * .2) + .10 * u * u) * S, (y + .22 + u * (.36 if k == 1 else .28)) * S))
            d.line(ds, fill=mau + (255,), width=7, joint='curve')
            for i in range(4, 20, 5):
                a, b = ds[i]; w = 13 * (1 + .4 * S1(t * 2, i * .1))
                d.polygon([(a - w, b - 8), (a + w, b + 8), (a + w, b - 8), (a - w, b + 8)], fill=(246, 214, 130, 255))
        T.dat(gon_song(than, t, .025, 1.0, doc=True, neo=.5), x, y, .58 * (1 + .06 * p), goc=goc, sx=1 - .10 * abs(S1(t, .35)))
        T.dat(may, .2 + .05 * S1(t, .5), .87, .52, a=.9); T.dat(may, .82 - .05 * S1(t), .93, .46, a=.8)
    return c

def thuyen_bien(thuyen, song1, song2, trang, n=1, mau_buom=0.0):
    sp = doi_mau(thuyen, mau_buom) if mau_buom else thuyen
    h = sp.height; buom, than = sp.crop((0, 0, sp.width, int(h * .66))), sp
    def tau(t, j):
        o = than.copy(); b = gon_song(buom, t + j * .3, .028, 1.1, neo=0)
        dx = (b.width - buom.width) // 2
        o.paste((0, 0, 0, 0), (0, 0, o.width, buom.height)); o.paste(b.crop((dx, 0, dx + o.width, buom.height)), (0, 0))
        return o
    def c(T, t, v, p):
        T.dat(trang, .5, .36, .48, a=.75)
        if n > 1:
            for j, (x, y, w) in enumerate([(.18, .52, .30), (.83, .55, .28)][:n - 1]):
                T.dat(tau(t, j + 1), x + .02 * S1(t, j * .4), y - .02 * S1(t, .3 + j * .3), w, goc=4 * S1(t, j * .35))
        lac = 6 * S1(t) + (14 * S1(v * 1.5) * p if v is not None else 0)
        T.dat(tau(t, 0), .5 + .02 * S1(t, .25), .50 - .03 * S1(t, .15) - .15 * p, .70 * (1 + .06 * p), goc=lac)
        rong = song1.width
        def cuon(s, u):
            d = int(u * rong) % rong; o = Image.new('RGBA', s.size, (0, 0, 0, 0)); o.paste(s, (d, 0)); o.paste(s, (d - rong, 0)); return o
        T.dat(cuon(song2, t), .5, .775 + .012 * S1(t, .2), .96)
        T.dat(cuon(song1, -t), .5, .845 + .018 * S1(t, .6), 1.0)
        if v is not None: T.no(.5, .76, min(.99, v), (200, 235, 255), 20, hat=9)
    return c

def the_cao(khung, bac, kihieu, xu):
    """the cao: lop bac bi cao dan lo bieu tuong, mat vun bac"""
    def c(T, t, v, p):
        T.dat(khung, .5, .48, .70 * (1 + .05 * p), goc=2.5 * S1(t) - 7 * p)
        T.dat(kihieu, .5, .48, .44 * (1 + .12 * p + .03 * S1(t * 2)), goc=6 * S1(t) * (1 if v is None else 1 + v))
        u = t if v is None else v
        tien = min(1, u * 1.5) if u < .82 else max(0, 1 - (u - .82) / .18)   # cao ra roi phu lai cho khep vong
        m = Image.new('L', (S, S), 0); d = ImageDraw.Draw(m)
        d.rounded_rectangle([.22 * S, .22 * S, .78 * S, .74 * S], 24, fill=255)
        diem = [(.24 + .52 * ((i * .5) % 1 if (i // 2) % 2 == 0 else 1 - (i * .5) % 1), .24 + .50 * i / 12) for i in range(13)]
        diem = [(.22, .30), (.78, .26), (.24, .46), (.78, .40), (.22, .62), (.80, .54), (.26, .74), (.78, .70)]
        k = tien * (len(diem) - 1); i0 = int(k)
        ve = diem[:i0 + 1]
        if i0 < len(diem) - 1:
            a, b = diem[i0], diem[i0 + 1]; ve.append((a[0] + (b[0] - a[0]) * (k - i0), a[1] + (b[1] - a[1]) * (k - i0)))
        d.line([(x * S, y * S) for x, y in ve], fill=0, width=int(.17 * S), joint='curve')
        lop = bac.resize((S, S)).copy(); lop.putalpha(ImageChops.multiply(lop.getchannel('A'), m))
        T.im = Image.alpha_composite(T.im, lop)
        x, y = ve[-1]
        if 0 < tien < 1:
            T.dat(xu, x, y, .17, sx=.75 + .25 * abs(S1(t * 3)), goc=20 * S1(t * 4))
            T.hat(t * 3, 12, (225, 228, 235), 1, hat=21, r=3, x0=max(0, x - .12), x1=min(1, x + .12), y0=y, y1=min(1, y + .24))
        T.lap([(.28, .28), (.74, .66), (.70, .30)], t)
    return c

def thap(thap_, treo_=None, may=None, trang=True, co=(200, 40, 60), nguoi=None, cong=None, chong=None, den=None):
    def c(T, t, v, p):
        if trang: T.quang(.76, .22, .16, (255, 240, 200), .8)
        if thap_ is not None:
            T.dat(thap_, .5, .56 - .02 * p, None or .46 * (1 + .06 * p), goc=1.2 * S1(t) * p)
        if cong is not None:
            mo = (.5 - .5 * math.cos(TAU * t)) * .35 if v is None else p
            T.quang(.5, .58, .34, (255, 190, 80), .25 + .75 * mo)
            T.dat(cong, .5 - .17 * mo, .58, .62, sx=max(.12, 1 - .75 * mo))
        if chong is not None:
            for i, x in enumerate((.26, .5, .74)):
                u = max(0, S1(t, i * .33)) ** .5 if v is None else nhay(min(1, max(0, v * 1.5 - i * .15)))
                T.dat(chong, x + (x - .5) * .16, .80 - .26 * u, .34)
        if den is not None:
            for j, x in enumerate((.16, .84)):
                T.treo(den, x, .20, .17, 12 * S1(t, j * .4) + 20 * p * (1 if j else -1))
                T.quang(x, .31, .14, (120, 255, 190), .35 + .25 * S1(t * 2, j * .3))
        # co tren dinh thap
        d = ImageDraw.Draw(T.im)
        goc_x, goc_y = .5, .15 if thap_ is not None else .16
        d.line([(goc_x * S, goc_y * S), (goc_x * S, (goc_y + .11) * S)], fill=(232, 194, 106, 255), width=4)
        ds = [(goc_x + .19 * i / 10, goc_y + .02 * S1(t * 2 - i / 10 * 1.2) * i / 10) for i in range(11)]
        d.polygon([(x * S, y * S) for x, y in ds] + [(x * S, (y + .075 * (1 - (x - goc_x) / .3)) * S) for x, y in reversed(ds)], fill=co + (255,))
        if nguoi is not None:
            T.dat(nguoi, .78 + .015 * S1(t * 2), .62 - .30 * (t if v is None else v) * .0 - .16 * p - .02 * abs(S1(t * 2)), .27, goc=14 * S1(t * 2))
        T.lap([(.34, .40), (.64, .30), (.58, .72)], t)
    return c

def co_dua(mau, t):
    K = 300; im = Image.new('RGBA', (K, K), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.line([(30, 20), (30, 296)], fill=(232, 194, 106, 255), width=12)
    o = 34
    for i in range(7):
        for j in range(5):
            def Q(a, b): return (38 + a * o, 30 + b * o + 14 * math.sin(TAU * (t - a / 7 * 1.2)) * (a / 7))
            d.polygon([Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)], fill=(246, 246, 240, 255) if (i + j) % 2 == 0 else mau + (255,))
    return im
def duong_dua(vat, mau):
    """cup / dau ngua giua hai co dich phat phoi, vach duong chay"""
    def c(T, t, v, p):
        T.dat(co_dua(mau, t), .24, .45, .50, goc=-14 - 8 * p)
        T.dat(co_dua(mau, t + .35), .76, .45, .50, goc=14 + 8 * p, sx=-1)
        T.dat(vat, .5, .58 - .03 * abs(S1(t * 2)) - .14 * p, .56 * (1 + .1 * p), goc=5 * S1(t) + (12 * S1(v * 2) * p if v is not None else 0))
        d = ImageDraw.Draw(T.im)
        for i in range(-1, 9):
            x = (i + ((t * 2) % 1 if v is None else (v * 5) % 1) * 2) * .12
            d.polygon([(x * S, .88 * S), ((x + .07) * S, .88 * S), ((x + .03) * S, .94 * S), ((x - .04) * S, .94 * S)], fill=(246, 214, 130, 210))
        T.lap([(.5, .34), (.36, .62), (.66, .66)], t)
    return c

def dao(nen_ruong, dua1, dua2, xu, may_, so_dua=2, ruong_w=.0, xeng=False):
    def c(T, t, v, p):
        d = ImageDraw.Draw(T.im)
        d.ellipse([.08 * S, .70 * S, .92 * S, .94 * S], fill=(214, 168, 96, 255))
        d.ellipse([.16 * S, .72 * S, .84 * S, .86 * S], fill=(240, 204, 132, 255))
        for k in range(3):
            u = (t + k / 3) % 1
            d.arc([(.04 - .02 * u) * S, (.72 + .10 * u) * S, (.96 + .02 * u) * S, (.90 + .10 * u) * S], 20, 160, fill=(190, 235, 255, int(220 * math.sin(math.pi * u))), width=5)
        for j, (cay, x) in enumerate([(dua1, .24), (dua2, .78)][:so_dua]):
            goc = 6 * S1(t, j * .4) + 13 * p * (1 if j else -1); r = math.radians(goc); h = .58
            T.dat(gon_song(cay, t + j * .3, .035, .8, neo=1), x + math.sin(r) * h / 2, .80 - math.cos(r) * h / 2, None or h * cay.width / cay.height * 1.12, goc=goc)
        if nen_ruong is not None:
            T.quang(.5, .66, .28, (255, 214, 110), .45 + .2 * S1(t * 2) + .4 * p)
            T.dat(nen_ruong, .5, .72 - .17 * p, ruong_w * (1 + .1 * p), goc=7 * S1(v * 3) * p if v is not None else 2 * S1(t))
        for i in range(6 if nen_ruong is not None else 3):
            u = (t + i / 6) % 1 if v is None else min(.999, v * 1.1 + i % 3 * .04)
            vx = ((i * 41 % 100) / 100 - .5) * .7
            T.dat(xu, .5 + vx * u, .66 - (.34 + .2 * p) * math.sin(math.pi * u * .85), .09, sx=.25 + .75 * abs(math.cos(TAU * (u * 2 + i * .13))), a=min(1, math.sin(math.pi * u) * 2.4))
        T.lap([(.4, .64), (.62, .74), (.3, .8)], t)
    return c

# ---------- Song Nuoc Mien Tay: hinh ta thuc chu du an gui (nguon/mientay-4con.webp, 2x2 nen hong) ----------
def tach_hong(im):
    """bo nen hong ke ca phan lot qua tia nuoc trong: lay alpha theo do hong, tru mau nen, khu am hong"""
    a = np.asarray(im.convert('RGB')).astype(np.float32); nen = np.median(a[:12, :12].reshape(-1, 3), 0)
    hong = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; dinh = min(nen[0], nen[2]) - nen[1]
    al = 1 - np.clip((hong - 34) / (dinh - 34 - 14), 0, 1)          # mieng, luoi do hong (< 34) giu dac
    rgb = np.clip((a - (1 - al)[..., None] * nen) / np.maximum(al, .06)[..., None], 0, 255)
    # am hong con sot o nuoc: chi khu diem do ~ lam (hong canh sen), khong dung mau thit trong mieng (do > lam)
    nang = np.clip((55 - (rgb[..., 0] - rgb[..., 2])) / 30, 0, 1)
    du = np.maximum(0, np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] - 4) * nang
    rgb[..., 0] -= du; rgb[..., 2] -= du
    # vung nuoc, bun o nua duoi (khong co mieng): bun am hong thi R va B cung cao hon G -> keo ve nau
    thap_ = np.clip((np.arange(a.shape[0]) - 300) / 25, 0, 1)[:, None]
    du = np.clip(np.minimum(rgb[..., 0] - rgb[..., 1], rgb[..., 2] - rgb[..., 1] + 14), 0, None) * thap_
    rgb[..., 0] -= du; rgb[..., 2] -= du
    al[al < .07] = 0
    return Image.fromarray(np.dstack([rgb, al * 255]).astype(np.uint8))

def uon(a, phan):
    """roi xoay tung bo phan: a la mang RGBA nhan truoc alpha; phan = (tam x, y, ban kinh x, y, truc x, y, goc do, dich x, y)"""
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); sx, sy = xx.copy(), yy.copy()
    for cx, cy, rx, ry, px, py, goc, dx, dy in phan:
        w = np.clip((1.45 - np.hypot((xx - cx) / rx, (yy - cy) / ry)) / .9, 0, 1); w = w * w * (3 - 2 * w)
        g = -math.radians(goc) * w; co, si = np.cos(g), np.sin(g); u, v = sx - px, sy - py
        sx, sy = px + u * co - v * si - dx * w, py + u * si + v * co - dy * w
    sx = np.clip(sx, 0, W - 1.001); sy = np.clip(sy, 0, H - 1.001); x0, y0 = sx.astype(int), sy.astype(int)
    fx, fy = (sx - x0)[..., None], (sy - y0)[..., None]
    o = (a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx) * (1 - fy) + (a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx) * fy
    al = o[..., 3:]; o[..., :3] = np.where(al > .5, o[..., :3] * 255 / np.maximum(al, .5), 0)
    return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))

# bo phan cua tung con (toa do trong o 512x512): dao(t, k) tra ve cac phan cho uon(); k = do manh khi bam
def _ca_loc(t, k):
    return [(285, 365, 75, 60, 190, 340, (9 + 12 * k) * S1(t * (1 + k)), 0, 0),     # duoi quat
            (400, 160, 95, 80, 250, 230, (4 + 6 * k) * S1(t, .2), 0, 0),           # dau gat
            (420, 205, 55, 28, 355, 190, 7 * max(0, S1(t * 2)) + 9 * k, 0, 0),     # ham duoi dop
            (210, 245, 45, 40, 230, 215, 14 * S1(t * 2, .3), 0, 0),                # vay nguc
            (115, 160, 70, 70, 200, 250, 4 * S1(t, .55), 0, 0)]                    # vay lung
def _ran(t, k):
    return [(272, 170, 110, 135, 262, 345, (6 + 5 * k) * S1(t), 0, 0),             # co lac
            (300, 112, 72, 55, 262, 170, 8 * S1(t * 2, .15) + 14 * k, 10 * k, 12 * k),  # dau mo
            (340, 165, 22, 30, 328, 130, 22 * S1(t * 5), 0, 0)]                    # luoi thut
def _trau(t, k):
    return [(355, 150, 120, 95, 285, 150, (5 + 4 * k) * S1(t, .1) + 11 * k, 0, 7 * S1(t * 2) + 16 * k),  # dau huc
            (62, 262, 45, 62, 105, 218, 22 * S1(t * 2, .2), 0, 0),                 # duoi vay
            (295, 370, 48, 70, 275, 285, -(13 * max(0, S1(t)) + 14 * k), 0, -10 * max(0, S1(t))),  # chan truoc giam
            (180, 355, 48, 72, 185, 275, 9 * max(0, S1(t, .5)) + 10 * k, 0, 0)]    # chan sau
def _ca_sau(t, k):
    ha = max(0, S1(t)) ** 2 * .7 + k                                               # do ha mieng
    return [(385, 205, 85, 38, 290, 250, -9 * ha + 2, 0, 0),                       # ham tren
            (375, 292, 80, 30, 285, 265, 8 * ha - 1, 0, 0),                        # ham duoi
            (250, 108, 95, 48, 105, 175, (6 + 7 * k) * S1(t * (1 + k), .3), 0, 0),  # duoi quat
            (215, 375, 45, 38, 235, 335, 9 * S1(t, .5), 0, 0)]                     # chan truoc

def mien_tay():
    to = mo_anh('nguon/mientay-4con.webp')
    o = [np.asarray(tach_hong(to.crop((i % 2 * 512, i // 2 * 512, i % 2 * 512 + 512, i // 2 * 512 + 512)))).astype(np.float32) for i in range(4)]
    for a in o: a[..., :3] *= a[..., 3:] / 255
    def canh(a, dao, rong):
        al = a[..., 3] > 30; ys, xs = np.nonzero(al); hop = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        def c(T, t, v, p):
            sp = uon(a, dao(t, p)).crop(hop)
            k = rong * min(1, .84 * sp.width / sp.height)
            tho = 1 + .018 * S1(t)
            T.dat(sp, .5 + .012 * S1(t, .2), .545 - .016 * S1(t, .25) - .075 * p, k * (1 + .13 * p), goc=1.6 * S1(t, .1) - 5 * p, sx=2 - tho, sy=tho)
            T.hat(t, 12, (200, 235, 255), -1, hat=7, r=2.8, x0=.14, x1=.86, y0=.55, y1=.93, a=.8)   # giot nuoc ban len
            if v is not None: T.no(.5, .80, min(.99, v * .95 + .02), (215, 240, 255), 26, hat=13)
        return c
    return [canh(a, d, w) for a, d, w in zip(o, (_ca_loc, _ran, _trau, _ca_sau), (.88, .86, .88, .90))]

# ---------- bang tro ----------
def L(tro, ten): return anh(f'{tro}/lop/{ten}.webp')
def lay(tro, ten): return mo_anh(f'{tro}/lop/{ten}.webp')
def khung_dau(p, cot, hang): im = mo_anh(p); return gon(im.crop((0, 0, im.width // cot, im.height // hang)))

def canh_tro(tro):
    """tra ve 4 canh (hang 0..3) cua tro"""
    if tro == 'taixiu':
        d = [L(tro, f'o_x{i}') for i in (1, 2, 3)]; bat = L(tro, 'bat'); dia = L(tro, 'dia')
        return [xuc_xac([d[1]], [(.5, .58, .52)]), xuc_xac([d[0], d[2]], [(.34, .56, .42), (.68, .62, .42)]),
                xuc_xac(d, [(.29, .64, .37), (.71, .66, .37), (.50, .38, .39)]), bat_dia(dia, bat, [(d[0], (.34, .70, .24)), (d[1], (.52, .74, .24)), (d[2], (.68, .68, .24))])]
    if tro == 'baucua':
        return [vat_chinh(L(tro, x), .66) for x in ('conbau', 'concua')] + [
            vat_chinh(L(tro, 'conga'), .58, phu=[(L(tro, 'matca'), .36, .18), (L(tro, 'mattom'), .36, .18)]),
            vat_chinh(L(tro, 'connai'), .64, phu=[(L(tro, 'matbau'), .38, .18), (L(tro, 'matcua'), .38, .18), (L(tro, 'matga'), .38, .18)])]
    if tro == 'xocdia':
        do, trang = L(tro, 'quando'), L(tro, 'quantrang'); bat = L(tro, 'o_bat'); dia = L(tro, 'o_dia'); nap = L(tro, 'bat')
        return [xoc_nhom([trang, do], [(.34, .60, .42), (.68, .52, .42)], .06), xoc_nhom([do, trang, do, trang], [(.30, .40, .34), (.70, .40, .34), (.30, .72, .34), (.70, .72, .34)], .05),
                bat_dia(dia, bat, mo=.3), bat_dia(dia, nap, [(do, (.36, .70, .2)), (trang, (.54, .75, .2)), (do, (.68, .68, .2))])]
    if tro == 'sicbo':
        d = [L(tro, f'x{i}') for i in (1, 2, 3)]; vang = [diu_mau(doi_mau(x, .33), .65) for x in d]
        return [xuc_xac([d[0]], [(.5, .56, .52)]), xuc_xac([d[1], d[2]], [(.34, .56, .42), (.68, .60, .42)]), xuc_xac(d, [(.29, .66, .37), (.71, .66, .37), (.50, .38, .39)]), xuc_xac(vang, [(.5, .36, .40), (.28, .66, .38), (.72, .66, .38)])]
    if tro == 'hainhip':
        d = [L(tro, f'x{i}') for i in range(1, 7)]; tia_ = L(tro, 'set')
        def co_set(c, k):
            def f(T, t, v, p):
                T.dat(tia_, .5, .48, None or .34, a=.35 + .65 * max(0, S1(t * k)) ** 2 + p, sx=1 + .25 * p)
                c(T, t, v, p)
            return f
        return [co_set(xuc_xac([d[0]], [(.5, .58, .46)]), 1), co_set(xuc_xac([d[3], d[4]], [(.30, .56, .40), (.70, .60, .40)]), 2),
                co_set(xuc_xac([d[1], d[2], d[5]], [(.27, .64, .36), (.73, .66, .36), (.50, .36, .36)]), 3), co_set(xuc_xac(d[:4], [(.30, .40, .33), (.70, .38, .33), (.30, .70, .33), (.70, .70, .33)]), 4)]
    if tro == 'vongquay':
        mat, vanh, truc, kim = [vuong(mo_anh(f'vongquay/lop/{x}.webp')) for x in ('mat', 'vanh', 'truc', 'chi')]
        k = gon(mo_anh('vongquay/lop/chi.webp'))
        return [quay_tron(gon(doi_mau(vanh, do)), gon(doi_mau(mat, do)), gon(truc), k, 1 / 12) for do in (0, .36, .10, .86)]
    if tro == 'roulette':
        banh = gon(mo_anh('roulette/lop/banh.webp')); bi = qua_bi((235, 235, 240)); v = qua_bi((255, 205, 80))
        vanh = anh('vongquay/lop/vanh.webp')
        return [quay_tron(None, banh, bi=bi, vong_=1 / 2), quay_tron(None, diu_mau(doi_mau(banh, .36), .6), bi=v, vong_=1 / 2), quay_tron(vanh, banh, bi=v, vong_=1), quay_tron(vanh, diu_mau(doi_mau(banh, .70), .65), bi=bi, vong_=1)]
    if tro == 'loto':
        to = L(tro, 'to'); bi = L(tro, 'bi')
        def qua(cx, cy, r):  # cat tung qua theo hinh tron: lop goc ve ba qua chong mep nhau
            o = bi.crop((cx - r, cy - r, cx + r, cy + r)); m = Image.new('L', o.size, 0); ImageDraw.Draw(m).ellipse([1, 1, 2 * r - 2, 2 * r - 2], fill=255)
            o.putalpha(ImageChops.multiply(o.getchannel('A'), m)); return o
        w, h = bi.size; b = [qua(*q) for q in BI_LOTO]
        k = [L('keno', f'b{i}') for i in (1, 2, 3)]
        return [vat_chinh(to, .76), bi_nay(b, [(.24, .66, .30), (.52, .54, .44), (.79, .66, .30)]),
                vat_chinh(to, .70, y=.62, phu=[(b[0], .38, .22), (b[2], .38, .22)]), vat_chinh(bi, .70, y=.50, phu=[(doi_mau(to, .1), .34, .34), (to, .34, .34)])]
    if tro == 'keno':
        b = [L(tro, f'b{i}') for i in range(1, 7)]
        return [bi_nay([b[0], b[1]], [(.33, .66, .42), (.68, .62, .42)]), bi_nay(b[1:4], [(.24, .68, .36), (.52, .54, .40), (.78, .68, .36)]),
                bi_nay(b[:5], [(.22, .72, .30), (.50, .74, .30), (.78, .72, .30), (.35, .46, .32), (.66, .46, .32)]),
                bi_nay(b, [(.20, .74, .29), (.50, .76, .29), (.80, .74, .29), (.33, .52, .29), (.66, .52, .29), (.50, .28, .31)])]
    if tro == 'baccarat':
        a = [L(tro, x) for x in ('8h', '9h', 'ks', 'qs')]; sau = anh('longho/lop/lung.webp')
        xu_p, xu_b = L(tro, 'diem_p'), L(tro, 'diem_b')
        return [xoe_bai(a[:2], sau, xu_p), xoe_bai(a[2:], sau, xu_b), xoe_bai([a[0], a[2], a[1]], sau, L(tro, 'bien_t')), xoe_bai([a[2], a[0], a[1], a[3]], sau, L(tro, 'gem'))]
    if tro == 'longho':
        rong, ho = L(tro, 'daurong'), L(tro, 'dauho')
        def mat(sp, dong, w):
            ds = luoi_khung(f'longho/lop/{dong}.webp', 8, 4)
            return sinh_vat(ds, w, .54, bong=False, vong_=1, cao=w)
        def kiem(a, b, giua):
            def c(T, t, v, p):
                g = 12 * S1(t) + 40 * p
                T.dat(a, .34 - .05 * p + .03 * S1(t), .55, .50, goc=-g); T.dat(b, .66 + .05 * p - .03 * S1(t), .55, .50, goc=g)
                T.dat(giua, .5, .42 - .04 * abs(S1(t)) - .12 * p, .44 * (1 + .1 * p), goc=6 * S1(t, .2))
                T.lap([(.34, .40), (.66, .40), (.5, .26), (.5, .7)], t)
            return c
        return [mat(rong, 'rongdong', .80), mat(ho, 'hodong', .76), kiem(L(tro, 'jdo'), L(tro, 'jden'), L(tro, 'qdo')), kiem(L(tro, 'jden'), L(tro, 'jdo'), L(tro, 'kdo'))]
    if tro == 'longhoni':
        rong = [anh('longho/lop/daurong.webp')]
        dr, dh = luoi_khung('longho/lop/rongdong.webp', 8, 4), luoi_khung('longho/lop/hodong.webp', 8, 4)
        def doi(a, b, ka=.56, kb=.52):
            def c(T, t, v, p):
                i = int(t * 8) % 8 if v is None else int(v * 16) % 8
                T.dat(a[i], .30 + .07 * p + .015 * S1(t), .42 - .02 * S1(t), ka, goc=5 * S1(t) + 10 * p)
                T.dat(b[i], .70 - .07 * p - .015 * S1(t), .64 + .02 * S1(t), kb, goc=-5 * S1(t) - 10 * p)
                T.hat(t, 10, (255, 200, 90), -1, hat=31, r=3)
            return c
        tim = [diu_mau(doi_mau(x, .70), .7) for x in dh]; lam = [diu_mau(doi_mau(x, .47), .7) for x in dr]
        return [doi(lam, dh), doi(dr, tim), doi(dr, dh, .60, .56), doi(lam, tim, .62, .58)]
    if tro == 'duathu':
        cup = L(tro, 'o_chu'); ngua = L('caoboi', 'sngua')
        tr = Image.new('RGBA', cup.size, (0, 0, 0, 0))
        return [duong_dua(ngua, (40, 30, 40)), duong_dua(diu_mau(doi_mau(ngua, .55), .45), (30, 70, 160)), duong_dua(cup, (40, 30, 40)), duong_dua(cup, (170, 30, 60))]
    if tro == 'thuyen':
        th = L(tro, 'thuyen'); s1, s2 = lay(tro, 'song1'), lay(tro, 'song2')
        s1, s2 = s1.crop(s1.getbbox()), s2.crop(s2.getbbox()); tr = anh('dieu/lop/dv_trang.webp')
        return [thuyen_bien(th, s1, s2, tr, 1, .55), thuyen_bien(th, s1, s2, tr, 1), thuyen_bien(th, s1, s2, tr, 2, .93), thuyen_bien(th, s1, s2, tr, 3)]
    if tro == 'dieu':
        may = L(tro, 'dv_may1'); tr = anh('dieu/lop/dv_trang.webp')
        K = [((200, 52, 40, 255), (245, 150, 40, 255), 0), ((30, 150, 130, 255), (110, 60, 170, 255), 1), ((40, 90, 190, 255), (230, 180, 60, 255), 2), ((170, 24, 60, 255), (60, 20, 70, 255), 3)]
        return [dieu_canh(dieu_ve(a, b, k), a[:3], may, tr) for a, b, k in K]
    if tro == 'thabi':
        return [tha_bi(qua_bi(m), n) for m, n in (((205, 120, 70), 1), ((60, 205, 160), 2), ((250, 190, 50), 3), ((245, 60, 120), 5))]
    if tro == 'caothe':
        khung = L(tro, 'the'); bac = lay(tro, 'phu'); m = Image.new('L', bac.size, 0)
        ImageDraw.Draw(m).rounded_rectangle([bac.width * .22, bac.height * .22, bac.width * .78, bac.height * .74], 30, fill=255); bac = bac.copy(); bac.putalpha(m)
        bg = L(tro, 'khung'); o = bg.crop((0, 0, bg.width // 3, bg.height // 3))
        o = o.resize((360, 360)); nen = Image.new('RGBA', (360, 360), (0, 0, 0, 0)); ImageDraw.Draw(nen).rounded_rectangle([4, 4, 355, 355], 40, fill=(58, 22, 92, 245), outline=(232, 194, 106, 255), width=12)
        xu = L(tro, 'h6')
        return [the_cao(nen, bac, L(tro, h), xu) for h in ('h6', 'h2', 'h1', 'h0')]
    if tro == 'leothap':
        th = L(tro, 'thap'); cua = L(tro, 'cua'); chong = L(tro, 'bay'); den = L(tro, 'den'); cuoc = L('movang', 'scuoc'); mu = L('movang', 'smu')
        return [thap(None, cong=cua, co=(210, 120, 60)), thap(None, chong=chong, co=(30, 150, 110)), thap(th, nguoi=cuoc), thap(th, den=den, nguoi=mu, co=(220, 40, 90))]
    if tro == 'khobau':
        r = anh('khobau/lop/ruong.webp'); d1, d2 = L(tro, 'dua1'), L(tro, 'dua2'); xu = L('caothe', 'h6'); kl = anh('ruong/lop/ruong.webp')
        xeng = L('movang', 'scuoc')
        return [dao(None, d1, d2, xu, None, 2), dao(r, d1, d2, xu, None, 1, .40), dao(r, d1, d2, xu, None, 2, .46), dao(kl, d1, d2, xu, None, 2, .58)]
    if tro == 'ruong':
        r = anh('ruong/lop/ruong.webp'); da = lay(tro, 'da')
        ng = [anh(f'khongoc/lop/{x}.webp') for x in ('s_do', 's_lam', 's_luc')]; xu = L('caothe', 'h6'); kc = L('caothe', 'h1')
        return [ruong(diu_mau(doi_mau(r, .22), .45), [xu], .64, .62), ruong(diu_mau(r, .2), [kc, xu], .64, .64), ruong(r, ng, .64, .66), ruong(diu_mau(doi_mau(r, .90), .75), ng + [kc, xu], .64, .72)]
    if tro == 'denlong':
        d = [L(tro, f'den{i}') for i in range(1, 6)]
        def bo_day(x):  # bo soi day in san trong lop: chi giu tu hang dau tien cua than den
            rong = (np.asarray(x)[..., 3] > 60).sum(1); y0 = int(np.argmax(rong > rong.max() * .18))
            return gon(x.crop((0, max(0, y0 - 2), x.width, x.height)))
        d = [bo_day(x) for x in d]
        return [den_long([d[0]], [(.5, .22, .42)]), den_long([d[1], d[3]], [(.30, .20, .34), (.70, .30, .34)]), den_long([d[4], d[2], d[1]], [(.22, .22, .27), (.52, .36, .30), (.80, .18, .27)]),
                den_long([d[3], d[0], d[4], d[2]], [(.18, .16, .24), (.38, .44, .27), (.64, .14, .25), (.82, .40, .25)])]
    if tro == 'trungthu':
        b = [L(tro, f'banh{i}') for i in (1, 2, 3)]; sao = L(tro, 'sao1'); tr = anh('dieu/lop/dv_trang.webp')
        def co_trang(c):
            def f(T, t, v, p): T.dat(tr, .5, .45, .80 * (1 + .06 * p + .02 * S1(t)), a=.9); c(T, t, v, p)
            return f
        return [co_trang(vat_chinh(b[0], .58, y=.60)), den_long([sao, sao], [(.28, .18, .42), (.72, .24, .42)]),
                co_trang(xoc_nhom([b[1], b[0], b[2]], [(.26, .68, .38), (.52, .50, .46), (.76, .70, .38)], .03)), co_trang(vat_chinh(b[0], .52, y=.64, phu=[(sao, .38, .28), (sao, .38, .28)]))]
    if tro == 'caoboi':
        a, b, c_, d = [L(tro, x) for x in ('sung', 'sngua', 'schon', 'snoi')]
        return [vat_chinh(a, .62), vat_chinh(b, .66), vat_chinh(c_, .74, phu=[(L('caothe', 'h6'), .38, .15)] * 2), vat_chinh(d, .68, phu=[(L('caothe', 'h6'), .38, .16)] * 3)]
    if tro == 'movang':
        xu = L(tro, 'svang')
        return [vat_chinh(L(tro, 'sden'), .56), vat_chinh(L(tro, 'scuoc'), .74, phu=[(xu, .34, .22)]), vat_chinh(L(tro, 'sda'), .68, phu=[(xu, .36, .2), (L(tro, 'smu'), .36, .24)]),
                ruong(L(tro, 'sxe'), [xu, L('caothe', 'h1')], .64, .70)]
    if tro == 'rongbien':
        xu = L('caothe', 'h6'); ng = L(tro, 'sngoc')
        def bay(p_, w):
            sp = L(tro, p_)
            def c(T, t, v, p):
                s_ = gon_song(sp, t, .035, 1.2, neo=.35)
                T.dat(s_, .5 + .02 * S1(t), .53 - .035 * S1(t, .25) - .08 * p, w * (1 + .14 * p), goc=5 * S1(t, .1) - 10 * p)
                T.hat(t, 12, (120, 220, 255), -1, hat=41, r=3)
                T.lap([(.3, .3), (.72, .44), (.45, .74)], t)
            return c
        return [bay('scacanh', .74), bay('sphuong', .78), vat_chinh(ng, .62, phu=[(xu, .38, .16)] * 3), bay('swild', .82)]
    if tro == 'xuongkeo':
        keo = lambda x: L(tro, x)
        return [vat_chinh(keo('sdau'), .58, phu=[(keo('schanh'), .38, .22)]), vat_chinh(keo('stao'), .60, phu=[(keo('stim'), .38, .2), (keo('snho'), .38, .22)]),
                xoc_nhom([keo('scam'), keo('ssao'), keo('sdua')], [(.28, .64, .40), (.53, .40, .42), (.76, .66, .36)], .05), vat_chinh(keo('o_chu'), .82, phu=[(keo('stim'), .40, .16), (keo('schanh'), .40, .18)])]
    if tro == 'vuontrai':
        s_ = lambda x: L(tro, 's_' + x)
        return [xoc_nhom([s_('chom'), s_('man')], [(.34, .60, .46), (.70, .54, .42)], .05), vat_chinh(s_('thanh'), .58, phu=[(s_('khe'), .38, .22), (s_('mang'), .38, .22)]),
                vat_chinh(s_('xoai'), .60, phu=[(s_('ong'), .38, .24), (s_('dua'), .38, .26)]), vat_chinh(L(tro, 'trai'), .84, phu=[(s_('thanh'), .42, .16), (s_('chom'), .42, .16), (s_('khe'), .42, .16)])]
    if tro == 'thantai':
        s_ = lambda x: L(tro, 's_' + x)
        return [vat_chinh(s_('tien'), .58, xoayk=1), vat_chinh(s_('holo'), .58, phu=[(s_('tien'), .38, .18)] * 2), vat_chinh(s_('coc'), .70, phu=[(s_('tien'), .40, .17)] * 3),
                vat_chinh(s_('than'), .66, phu=[(s_('nen'), .40, .24), (s_('tien'), .40, .18), (s_('nen'), .40, .24)])]
    if tro == 'khongoc':
        s_ = lambda x: L(tro, 's_' + x)
        return [vat_chinh(s_('lam'), .64, phu=[(s_('bi'), .38, .2)]), vat_chinh(s_('do'), .60, xoayk=1, phu=[(s_('luc'), .38, .17), (s_('lam'), .38, .18)]),
                vat_chinh(s_('binh'), .68, phu=[(s_('do'), .40, .18), (s_('luc'), .40, .16), (s_('lam'), .40, .18)]), vat_chinh(s_('ma'), .68, phu=[(s_('do'), .40, .18), (s_('luc'), .40, .16), (s_('lam'), .40, .18)])]
    # ---------- cac tro ban ----------
    if tro == 'mientay':
        return mien_tay()
    if tro == 'vucsau':
        return [None, sinh_vat(ca('cadev', 'chonma')), sinh_vat(ca('cadev', 'cdungnham')), sinh_vat(ca(tro, 'thuyquai', .75))]
    if tro == 'sanquai':
        return [None, sinh_vat(ca('cadev', 'culinh')), sinh_vat(ca('cadev', 'cgiapngoc')), sinh_vat(ca(tro, 'badau', .75))]
    if tro == 'longcung':
        return [None, sinh_vat(ca(tro, 'quy', .70)), sinh_vat(ca(tro, 'carong', .75)), sinh_vat(ca(tro, 'nghe', .75))]
    if tro == 'bangcuc':
        return [None, sinh_vat(ca('cadev', 'cphale')), sinh_vat(ca('cadev', 'cmattroi')), sinh_vat(ca(tro, 'voitrang', .6))]
    if tro == 'khongchien':
        return [None, None, sinh_vat(ca(tro, 'vcanhbao'), .80, vong_=1, cao=.80, bong=False), sinh_vat(ca(tro, 'kdo'), .80, vong_=3, cao=.80, bong=False)]
    if tro == 'thietgiap':
        return [None, None, sinh_vat(ca(tro, 'vrada'), .86, bong=False), sinh_vat(ca(tro, 'ttrum'), .74, vong_=2, cao=.74, bong=False)]
    if tro == 'xathan':
        return [None] + [sinh_vat(chim(x), .90, vong_=1, cao=.84, bong=False) for x in ('c-kimphuong', 'c-phuonglam', 'c-loiphuong')]
    raise KeyError(tro)

BI_LOTO = ((66, 168, 66), (254, 112, 112), (432, 186, 54))  # tam va ban kinh ba qua trong loto/lop/bi.webp (da cat sat)
TRO = ['taixiu', 'baucua', 'xocdia', 'hainhip', 'sicbo', 'denlong', 'trungthu', 'caoboi', 'movang', 'rongbien', 'xuongkeo', 'ruong', 'vuontrai', 'thantai', 'khongoc',
       'loto', 'duathu', 'vongquay', 'roulette', 'baccarat', 'longho', 'longhoni', 'keno', 'dieu', 'thabi', 'thuyen', 'leothap', 'caothe', 'khobau',
       'mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc', 'khongchien', 'thietgiap', 'xathan']

if __name__ == '__main__':
    for tro in sys.argv[1:] or TRO:
        tong = 0
        for i, c in enumerate(canh_tro(tro)):
            if c is None: continue  # hang nay dung hinh chu du an gui san co (xem PHONG trong dev/phongcuoc-luat.js)
            xuat(f'{tro}-{i + 1}', i, c)
            tong += os.path.getsize(os.path.join(G, f'chuga/ban/{tro}-{i + 1}.webp'))
        print(tro, tong // 1024, 'KB', flush=True)
