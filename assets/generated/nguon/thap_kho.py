#!/usr/bin/env python3
# Leo Thap va Dao Kho Bau (chi DEV), tu tam khung chu du an gui: nguon/leothap-khung/, nguon/khobau-khung/ (4 x 3, nen hong).
# Ra: hinh 4 phong (qua phong_chude.py: python3 phong_chude.py leothap khobau) va cadev/lop/{ltcua,ltbay,kbruong}.webp cho tro
# (python3 thap_kho.py). O thu 12 co dau sao mo: khong dung. Khung xen bang dong dich / luoi, khong hoa mo.
import math, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
import mientay_khung as M

G, K, TAU = M.G, M.K, math.tau
def S1(t, ph=0.0): return math.sin(TAU * (t + ph))

def tach(a):
    """nhu M.tach, them: anh sang / khoi am hong noi voi nen duoc coi la lop sang am (do trong theo kenh xanh la)"""
    ra = M.tach(a); R, Gr, B = a[..., 0], a[..., 1], a[..., 2]
    sang = (R > 222) & (B - Gr > 18) & (Gr > 10); nen = ra[..., 3] < 1
    n, nhan = cv2.connectedComponents((nen | sang).astype(np.uint8)); giu = np.zeros(n, bool); giu[np.unique(nhan[nen])] = True
    m = sang & giu[nhan]
    al = np.clip((Gr - 8) / 225, 0, 1)
    ra[m] = np.stack([255 * al, 232 * al, 170 * al, 255 * al], -1)[m]
    ria = cv2.erode((ra[..., 3] > 235).astype(np.float32), np.ones((9, 9))) < .5      # sat vien: bo het am hong (xanh lam vuot xanh la)
    du = np.maximum(0, ra[..., 2] - ra[..., 1]) * ria
    ra[..., 0] -= du; ra[..., 2] -= du
    du = np.maximum(0, ra[..., 2] - ra[..., 1] * .62) * (ria & (ra[..., 0] > ra[..., 1] * 1.22))   # hoa van rong ruot o goc mai: tim hong tron voi vang
    ra[..., 0] -= du; ra[..., 2] -= du
    return ra

def nap(bo, ten, neo, so=11):
    a = np.asarray(Image.open(os.path.join(G, f'nguon/{bo}-khung/{ten}-12.webp')).convert('RGB')).astype(np.float32)
    ds = []
    for i in range(so):
        x, y = i % 4 * 288, i // 4 * 288
        f = np.zeros((K, K, 4), np.float32); f[48:336, 48:336] = tach(a[y:y + 288, x:x + 288]); ds.append(f)
    if neo: M.NEO[ten] = neo; ds = M.can(ds, ten, 20)
    return ds

def cat(khung):
    """danh sach khung nhan truoc -> anh PIL cat cung mot hop"""
    hc = M.hop_chung(khung); return [M.thuong(f).crop(hc) for f in khung]
def vong(ds, ids, n): return M.chuoi(ds, ids, n)

def canh_dai(yen, bam, rong=.86, y=.53, them=None):
    """canh phong tu hai day khung (dung yen / khi bam)"""
    def c(T, t, v, p):
        d = yen if v is None else bam
        sp = d[int(round((t if v is None else v) * len(d))) % len(d)]
        w = rong * min(1, sp.width / sp.height)
        if them: them(T, t, v, p, 'duoi')
        T.dat(sp, .5, y - .025 * p, w * (1 + .05 * p))
        if them: them(T, t, v, p, 'tren')
    return c

# ====================== LEO THAP ======================
def nguoi_leo():
    ds = nap('leothap', 'nguoi-leo', (0.0, .2, 0.0, 1.0))
    h = M.hop(ds[0]); thu = M.vong_ngan(ds, list(range(11)))
    def lam(n):
        ra = []
        for j, f in enumerate(M.chuoi(ds, thu, n)):
            t = j / n; s = S1(t * 2)
            # nhich nguoi len, co chan phai, duoi chan trai: chi vung quanh nguoi, tuong dung yen
            f = M.uon(f, phan=[M.bp(h, .47, .40, .17, .22, .47, .40, 2.0 * S1(t * 2, .25), 0, -7 * max(0, s)),
                               M.bp(h, .60, .68, .11, .12, .52, .58, 9 * max(0, s), 0, -8 * max(0, s)),
                               M.bp(h, .33, .82, .09, .15, .40, .56, -7 * max(0, -s), 0, -9 * max(0, -s))])
            ra.append(f)
        return cat(ra)
    return lam(22), lam(14)

def dinh_thap():
    """than thap = trung vi 11 khung (tia sang quet nen bi loai); tia sang, khoi, chuong do ma dung"""
    a = np.asarray(Image.open(os.path.join(G, 'nguon/leothap-khung/dinh-thap-12.webp')).convert('RGB')).astype(np.float32)
    o = [a[i // 4 * 288:i // 4 * 288 + 288, i % 4 * 288:i % 4 * 288 + 288] for i in range(11)]
    M.NEO['thapgoc'] = (0.25, .75, .5, 1.0)
    ds = M.can([_dat(tach(x)) for x in o], 'thapgoc', 12)
    goc = np.median(np.stack(ds), 0).astype(np.float32)
    h = M.hop(goc, 120); tam = (h[0] + (h[2] - h[0]) * .5, h[1] + (h[3] - h[1]) * .36)
    def lam(n):
        ra = []
        for j in range(n):
            t = j / n
            f = M.uon(goc, phan=[M.bp(h, x, y, .05, .07, x, y - .05, 11 * S1(t * 2, i * .23)) for i, (x, y) in
                                 enumerate(((.05, .36), (.95, .36), (.22, .62), (.78, .62)))])
            im = M.thuong(f)
            # tia sang: hinh quat am, cong sang
            lop = Image.new('L', (K, K), 0); d = ImageDraw.Draw(lop); goc_ = math.radians(90 + 78 * S1(t))
            d.polygon([tam] + [(tam[0] + 175 * math.cos(goc_ + e), tam[1] + 175 * math.sin(goc_ + e)) for e in (-.14, .14)], fill=170)
            d.ellipse([tam[0] - 9, tam[1] - 9, tam[0] + 9, tam[1] + 9], fill=255)
            lop = lop.filter(ImageFilter.GaussianBlur(5))
            r = np.hypot(M.XX - tam[0], M.YY - tam[1]); sang = np.asarray(lop, np.float32) / 255 * np.clip(1 - (r - 55) / 90, 0, 1)
            q = np.asarray(im, np.float32).copy()
            q[..., :3] += (255 - q[..., :3]) * sang[..., None] * np.array([.95, .8, .45])
            nen = q[..., 3] / 255; al = nen + sang * .8 * (1 - nen)
            q[..., :3] = (q[..., :3] * nen[..., None] + np.array([255, 226, 150]) * (sang * .8 * (1 - nen))[..., None]) / np.maximum(al, 1e-3)[..., None]
            q[..., 3] = al * 255
            im = Image.fromarray(np.clip(q, 0, 255).astype(np.uint8))
            # khoi huong hai ben
            khoi = Image.new('RGBA', (K, K), (0, 0, 0, 0)); d = ImageDraw.Draw(khoi)
            for bx in (.14, .84):
                for i in range(4):
                    u = (t * 2 + i / 4) % 1; x = h[0] + (h[2] - h[0]) * bx + 7 * S1(u, i * .3); y = h[1] + (h[3] - h[1]) * .70 - 46 * u; rr = 3 + 7 * u
                    d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(225, 220, 215, int(110 * math.sin(math.pi * u))))
            im.alpha_composite(khoi.filter(ImageFilter.GaussianBlur(3)))
            ra.append(im)
        hc = (min(h[0] - 36, K), h[1] - 6, h[2] + 36, h[3])
        mep = np.clip((h[3] - M.YY) / 26, 0, 1)                                   # chan thap cat ngang: cho tan dan
        def tan(im):
            q = np.asarray(im).copy(); q[..., 3] = (q[..., 3] * mep).astype(np.uint8); return Image.fromarray(q).crop(hc)
        return [tan(im) for im in ra]
    return lam(22), lam(14)
def _dat(o):
    f = np.zeros((K, K, 4), np.float32); f[48:336, 48:336] = o; return f

def phong_thap():
    cua = nap('leothap', 'cong-da', (0.0, 1.0, .82, 1.0)); bay = nap('leothap', 'bay-chong', (0.0, 1.0, .75, 1.0))
    ids = list(range(11))
    return [canh_dai(cat(vong(cua, ids, 22)), cat(vong(cua, ids, 14)), .9),
            canh_dai(cat(vong(bay, ids, 22)), cat(vong(bay, ids, 14)), .92),
            canh_dai(*nguoi_leo(), .92),
            canh_dai(*dinh_thap(), .92, .52)]

# ====================== DAO KHO BAU ======================
def bai_vang():
    ds = nap('khobau', 'bai-vang', (0.0, .35, .6, 1.0), 8)                          # o 9..12 gan nhu dung yen: khong dung
    h = M.hop(ds[0])
    def lam(n):
        ra = []
        for j, f in enumerate(M.chuoi(ds, list(range(8)), n)):
            t = j / n
            w = np.clip(1.4 - np.hypot((M.XX - h[0] - (h[2] - h[0]) * .76) / ((h[2] - h[0]) * .2), (M.YY - h[1] - (h[3] - h[1]) * .38) / ((h[3] - h[1]) * .13)), 0, 1)
            f = cv2.remap(f, M.XX, (M.YY - 5 * w * np.sin(TAU * t * 3 + (M.XX - h[0]) / 13)).astype(np.float32), cv2.INTER_LINEAR, borderValue=0)   # ban do phat
            ra.append(f)
        return cat(ra)
    return lam(22), lam(14)

def canh_kho(xu):
    ds = nap('khobau', 'kho-lon', None, 1)                                          # mot khung: ngoc tren vuong mien giu nguyen mau
    h = M.hop(ds[0]); rong = .94; sp0 = None
    def khung(t):
        f = M.uon(ds[0], phan=[M.bp(h, .5, .16, .17, .16, .5, .3, 2.2 * S1(t), 0, -3 * max(0, S1(t * 2)))])
        return M.thuong(f).crop((h[0], h[1] - 6, h[2], h[3]))
    nho = {}
    def c(T, t, v, p):
        tt = t if v is None else v * 2
        k = int(round(tt * 44)) % 44
        if k not in nho: nho[k] = khung(k / 44)
        sp = nho[k]; T.dat(sp, .5, .55 - .02 * p, rong * (1 + .05 * p))
        for i in range(7 if v is None else 13):                                     # xu truot tu dinh dong xuong chan
            u = (tt * 2 + i * .618) % 1; ben = -1 if i % 2 else 1
            x = .5 + ben * (.05 + (.06 + .04 * (i % 3)) * u * 2.2); y = .44 + .33 * u * u + .05 * u
            T.dat(xu, x, y, .075, goc=300 * u * ben, sy=.35 + .65 * abs(math.cos(TAU * (u * 2 + i / 5))))
        for i, (x, y) in enumerate(((.32, .6), (.62, .5), (.5, .23), (.74, .68), (.4, .74))):
            a = max(0, S1(tt * 2, i / 5)) ** 4
            if a > .02: T.quang(x, y, .05, (255, 246, 210), .9 * a)
    return c

def phong_kho(xu):
    chim = nap('khobau', 'ruong-chim', (0.0, 1.0, .7, 1.0)); vang = nap('khobau', 'ruong-vang', (0.0, 1.0, .7, 1.0))
    ids = list(range(11))
    return [canh_dai(*bai_vang(), .94),
            canh_dai(cat(vong(chim, ids, 22)), cat(vong(chim, ids, 14)), .9),
            canh_dai(cat(vong(vang, ids, 22)), cat(vong(vang, ids, 14)), .9),
            canh_kho(xu)]

# ====================== dai cho tro ======================
def xuat_dai(ten, khung, w, h):
    """dai ngang, moi o w x h, vat dat giua sat day"""
    o = Image.new('RGBA', (w * len(khung), h), (0, 0, 0, 0))
    for i, sp in enumerate(khung):
        k = min(w / sp.width, h / sp.height); s = sp.resize((round(sp.width * k), round(sp.height * k)), Image.LANCZOS)
        o.paste(s, (i * w + (w - s.width) // 2, h - s.height))
    p = os.path.join(G, f'cadev/lop/{ten}.webp'); o.save(p, 'WEBP', quality=78, alpha_quality=70, method=5)
    print(f'{ten} {len(khung)} khung {os.path.getsize(p) // 1000} KB')

if __name__ == '__main__':
    cua = nap('leothap', 'cong-da', (0.0, 1.0, .82, 1.0)); bay = nap('leothap', 'bay-chong', (0.0, 1.0, .75, 1.0))
    xuat_dai('ltcua', cat([cua[0]]), 128, 96)
    xuat_dai('ltbay', cat(M.chuoi(bay, [0, 1, 2, 3, 4, 5], 13)[:11]), 128, 96)      # gai troi len roi dung o khung cao nhat
    vang = nap('khobau', 'ruong-vang', (0.0, 1.0, .7, 1.0))
    xuat_dai('kbruong', cat(M.chuoi(vang, [0, 1, 2, 3, 4, 5], 13)[:11]), 128, 128)   # nap mo dan roi dung o khung mo to nhat
