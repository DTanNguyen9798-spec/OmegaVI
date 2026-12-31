# Hinh dot 2 chu du an gui (chuga/dot2/goc, dot2/ca, bang-* trong chuga/xe) -> hinh cho hai tro ban may bay, xe tang. CHI DEV.
# Chay lai: python3 xedot2.py   (can numpy, scipy, pillow). Ghi:
#   khongchien|thietgiap/lop/<id>.webp + <id>b.webp : loai moi (dai khung that: khai hoa, nghieng canh, lua day, chan buoc...)
#   <tro>/lop/no.webp, noto.webp (dai no), manh.webp (manh vo), the.webp (dai the trum), nen*.webp, o_canh, o_chu
#   bansung(nho)/lop/<tro>_s<bac>, _d<bac> : thap phao va vien dan cua nguoi choi
#   nguon/bienthe.json (gop them) + in ra LU_ANH, LU_XE, LU_DANG cua loai moi: chep vao g/luoi.js; test/xedot2.test.js so hai noi
# Dot 3 (chuga/dot3/moi-00,01,02,10,11,12): ba thap phao bac 5-7, dan dien / ten lua va dai no rieng, chop nong (chop.webp),
#   the dong xe radar chay (radar.webp) va xe boc chay (chay.webp).
# Khong sua anh goc. Dau sao nho o goc anh: go bang cach tru lop phu trang (khong con trong hinh xuat ra).
import os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

N = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(N); G = os.path.join(A, 'chuga'); D = os.path.join(G, 'dot2')
XE, BAY = 'thietgiap', 'khongchien'

def rgb(p): return np.array(Image.open(p).convert('RGB')).astype(float)

# ---------- dau sao: lop phu trang mo, hai cho dat (A: tam 1288,664; B: tam 1224,616); do do mo tu anh nen den roi tru ra ----------
SAO = {}
def _sao(mau, cx, cy):
    v = rgb(os.path.join(D, 'goc', mau + '.webp'))[cy - 30:cy + 30, cx - 30:cx + 30].mean(2)
    return np.where(v > 10, v / 255, 0)

def goc(ten):
    """anh goc dot 2 (goc-xx hoac ca-xx), da go dau sao"""
    a = rgb(os.path.join(D, ten.split('-')[0], ten + '.webp'))
    if a.shape[:2] != (756, 1344): return a
    if not SAO: SAO['A'] = _sao('goc-18', 1288, 664); SAO['B'] = _sao('goc-28', 1224, 616)
    n = int(ten.split('-')[1]); o = (1224, 616) if ten.startswith('goc') and n >= 28 else (1288, 664); al = SAO['B' if o[0] == 1224 else 'A']
    s = a[o[1] - 30:o[1] + 30, o[0] - 30:o[0] + 30]; al = al[..., None]
    r = np.clip((s - 255 * al) / (1 - al), 0, 255)
    vien = nd.binary_dilation(al[..., 0] > .03, iterations=2) & ~nd.binary_erosion(al[..., 0] > .12, iterations=2)  # mep con quang: lam muot
    m = np.stack([nd.median_filter(r[..., i], 5) for i in range(3)], -1); r[vien] = m[vien]
    a[o[1] - 30:o[1] + 30, o[0] - 30:o[0] + 30] = r
    return a

# ---------- dot 3: dau sao lon hon, do do mo tu goc duoi moi-01 (nen den tuyen) ----------
def moi(n):
    a = rgb(os.path.join(G, 'dot3', 'moi-%02d.webp' % n)); o = (1032, 744) if a.shape[1] == 1152 else (1224, 636)
    al = rgb(os.path.join(G, 'dot3', 'moi-01.webp'))[606:666, 1194:1254].mean(2); al = np.where(al > 10, al / 255, 0)[..., None]
    vung = a[o[1] - 30:o[1] + 30, o[0] - 30:o[0] + 30]; r = np.clip((vung - 255 * al) / (1 - al), 0, 255)
    vien = nd.binary_dilation(al[..., 0] > .03, iterations=2) & ~nd.binary_erosion(al[..., 0] > .15, iterations=2)
    med = np.stack([nd.median_filter(r[..., i], 5) for i in range(3)], -1); r[vien] = med[vien]
    a[o[1] - 30:o[1] + 30, o[0] - 30:o[0] + 30] = r
    return a

# ---------- tach nen den ----------
def khoet(day, a):
    """lo den lon nam giua hai than may bay la nen, khong phai than"""
    lo, _ = nd.label(day & (a.max(2) < 14)); s = np.bincount(lo.ravel()); return day & ~((lo > 0) & (s[lo] > 150))

def than(a, nguong=26):
    """mat na khoi dac (khong tinh quang sang): vung sang hon nen, lap lo, mang lon nhat"""
    m = nd.binary_closing(a.max(2) > nguong, iterations=2, structure=np.ones((3, 3)))
    m = khoet(nd.binary_fill_holes(m), a); l, n = nd.label(m)
    if not n: return m
    s = nd.sum(m, l, range(1, n + 1)); return nd.binary_opening(l == 1 + int(np.argmax(s)))

def tach(a, dac):
    """RGBA: khoi dac duc han, con lai (lua, khoi, quang) lay do duc theo do sang (nen den)"""
    sang = np.clip((a.max(2) - 7) / 120, 0, 1)
    al = np.maximum(sang, nd.gaussian_filter(dac.astype(float), .7))
    c = np.where(dac[..., None], a, np.clip(a / np.maximum(al, 1e-3)[..., None], 0, 255))
    return Image.fromarray(np.dstack([c, al * 255]).round().astype(np.uint8), 'RGBA')

def co(im, w, h):
    return im.convert('RGBa').resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS).convert('RGBA')

def hop(m):
    ys, xs = np.where(m); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

# ---------- ghi mot loai: khung da quay dau sang phai, tam than o giua khung ----------
J = {}
def loai(tro, id_, dai, khung, rong_than, dang_cao=None, **xe):
    """khung: danh sach RGBA cung co, tam xoay o giua; rong_than: be dai than (diem anh) ung voi 104 don vi"""
    w, h = khung[0].size; u = 104 / rong_than  # don vi (1/100 chieu dai) moi diem anh
    n = len(khung)
    k = min(dai * 1.95 / 100 * u, 1.35, (300 if n > 12 and w * h > 90000 else 440) / w); fw, fh = round(w * k), round(h * k)
    x0, y0, x1, y1 = hop(np.array(khung[0].getchannel('A')) > 200)  # hop than that: va cham khong tinh ria lua, khoi
    cot = min(n, 4 if n <= 16 else 6); hang = -(-n // cot)
    S = Image.new('RGBA', (fw * cot, fh * hang)); B = Image.new('RGBA', (fw // 2 * cot, fh // 2 * hang))
    a = khung[0].getchannel('A').resize((fw // 2, fh // 2)).filter(ImageFilter.GaussianBlur(2.5)).point(lambda v: 0 if v < 40 else v)
    b = Image.new('RGBA', a.size, (3, 4, 11, 0)); b.putalpha(a)
    for i, f in enumerate(khung):
        S.paste(co(f, fw, fh), (i % cot * fw, i // cot * fh)); B.paste(b, (i % cot * (fw // 2), i // cot * (fh // 2)))
    d = os.path.join(A, tro, 'lop'); S.save(os.path.join(d, id_ + '.webp'), quality=80, alpha_quality=85, method=5)
    B.save(os.path.join(d, id_ + 'b.webp'), quality=50, method=5)
    r = lambda v: round(float(v), 2)
    xe['than'] = [0, 0, r(-min(x1 - x0, rong_than) * u / 2), r(-(y1 - y0) * u / 2), r(min(x1 - x0, rong_than) * u), r((y1 - y0) * u)]
    J[id_] = {'tro': tro, 'anh': [n, cot, r(-w * u / 2), r(-h * u / 2), r(w * u), r(h * u)], 'xe': xe, 'cao': dang_cao or round(min(h * u * .36, 60))}

def quay_phai(im):  # hinh nguon quay mui len tren
    return im.transpose(Image.ROTATE_270)

def giua(ds, cx, cy, le=4):
    """cat moi khung cung mot o doi xung quanh tam (cx, cy), du cho moi diem co hinh"""
    m = np.max([np.array(f.getchannel('A')) for f in ds], axis=0) > 24
    x0, y0, x1, y1 = hop(m); hx = int(max(cx - x0, x1 - cx)) + le; hy = int(max(cy - y0, y1 - cy)) + le
    return [f.crop((round(cx) - hx, round(cy) - hy, round(cx) + hx, round(cy) + hy)) for f in ds]

# ---------- dai khung mot hang ----------
def cat_hang(ten, n):
    """chia dai n khung cach deu: buoc khung tu tu tuong quan cua cot, moi khung can theo khung dau"""
    a = goc(ten); r = nd.binary_closing((a.max(2) > 60).sum(1) > 6, iterations=12); l, k = nd.label(r)  # chi giu dai hang co hinh (bo vet sot o goc)
    s = max(range(1, k + 1), key=lambda i: (l == i).sum()); y = np.where(l == s)[0]; a[:max(0, y[0] - 14)] = 0; a[y[-1] + 15:] = 0
    m = a.max(2) > 26; x = np.where(m.sum(0) > 2)[0]; x0, x1 = x[0], x[-1] + 1
    buoc = (x1 - x0) / n; cot = m.sum(0).astype(float)
    # tim lai buoc va le trai sao cho cac duong cat roi vao cho thua nhat
    tot = min(((sum(cot[min(1343, max(0, int(l + k * p)))] for k in range(n + 1)), p, l) for p in np.arange(buoc * .94, buoc * 1.07, .5) for l in np.arange(x0 - 14, x0 + 15, 1.0)), key=lambda z: z[0])
    _, p, l = tot; w = int(round(p)); ds = []
    for i in range(n):
        s = int(round(l + i * p)); o = np.zeros((756, w, 3)); s0, s1 = max(0, s), min(1344, s + w); o[:, s0 - s:s1 - s] = a[:, s0:s1]; ds.append(o)
    return ds

def can(ds):
    """dich tung khung cho than trung khung dau (tu tuong quan pha tren mat na khoi dac)"""
    goc0 = than(ds[0]).astype(float); F = np.fft.rfft2(goc0); ra = [ds[0]]
    for a in ds[1:]:
        c = np.fft.irfft2(F * np.conj(np.fft.rfft2(than(a).astype(float))), goc0.shape)
        H, W = goc0.shape; vung = np.full(c.shape, -1e18)
        for dy in range(-10, 11):
            for dx in range(-18, 19): vung[dy % H, dx % W] = c[dy % H, dx % W]
        dy, dx = np.unravel_index(np.argmax(vung), c.shape); dy = dy - H if dy > H // 2 else dy; dx = dx - W if dx > W // 2 else dx
        ra.append(nd.shift(a, (dy, dx, 0), order=0))
    return ra

def dai_xe(id_, ten, n, dai, sau_than=None):
    """dai xe khai hoa: than lay theo khung dau (yen), lua khoi bui la phan sang them"""
    ds = can(cat_hang(ten, n)); d0 = than(ds[0], 20)
    l, k = nd.label(nd.binary_opening(d0, iterations=5)); s = np.bincount(l.ravel())[1:]; d0 &= nd.binary_dilation(l == 1 + int(np.argmax(s)), iterations=6)  # cat manh cua khung ben dinh theo
    x0, y0, x1, y1 = hop(d0); H, W = d0.shape
    if sau_than: d0[int(y0 + (x1 - x0) * sau_than) + 4:] = False  # bui sau duoi xe: ve mo theo do sang, khong boi den
    khung = [quay_phai(tach(a, d0 & nd.binary_fill_holes(nd.binary_closing(a.max(2) > 16, iterations=3)))) for a in ds]
    # tam xoay = tam than (bui duoi banh khong tinh: than dai toi da sau_than lan be ngang)
    if sau_than: y1 = min(y1, int(y0 + (x1 - x0) * sau_than))
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    loai(XE, id_, dai, giua(khung, H - cy, cx), y1 - y0, **xe_chay(), ban=1)

def dai_bay(id_, ten, n, dai, fps, nguong=26, **them):
    ds = can(cat_hang(ten, n)); d = [than(a, nguong) for a in ds]
    khung = [quay_phai(tach(a, m)) for a, m in zip(ds, d)]
    x0, y0, x1, y1 = hop(d[0]); H = d[0].shape[0]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    loai(BAY, id_, dai, giua(khung, H - cy, cx), max(y1 - y0, x1 - x0) , lap=fps, **them)

def xe_chay(): return {'bui': [[-46, 24], [-46, -24]], 's': [[-50, 0]]}

# ---------- anh sau hinh / chin thap mot tam ----------
def o_luoi(ten, cot, hang):
    """cat tam chia o: khoi dac lon nhat cua tung o"""
    a = goc(ten); H, W = a.shape[:2]; m = nd.binary_fill_holes(nd.binary_closing(a.max(2) > 24, iterations=3))
    l, n = nd.label(nd.binary_dilation(m, iterations=2)); ra = [None] * (cot * hang); lon = {}
    for i, s in enumerate(nd.find_objects(l)):
        k = int((s[1].start + s[1].stop) / 2 / W * cot) + cot * int((s[0].start + s[0].stop) / 2 / H * hang)
        dt = (l[s] == i + 1).sum()
        if dt > lon.get(k, 0): lon[k] = dt; ra[k] = (i + 1, s)
    kq = []
    for i, s in ra:
        y0, y1, x0, x1 = max(0, s[0].start - 14), min(H, s[0].stop + 14), max(0, s[1].start - 14), min(W, s[1].stop + 14)
        o = a[y0:y1, x0:x1].copy(); khac = (l[y0:y1, x0:x1] != i) & (l[y0:y1, x0:x1] != 0); o[khac] = 0
        dac = nd.binary_fill_holes(nd.binary_closing(o.max(2) > 24, iterations=2)) & (l[y0:y1, x0:x1] == i); dac = khoet(dac, o)
        kq.append((o, dac))
    return kq

def dung(o, dac):  # anh tinh mui len -> (RGBA quay phai, tam x, tam y, be dai than)
    im = quay_phai(tach(o, dac)); m = np.rot90(dac, -1); x0, y0, x1, y1 = hop(m)
    return im, (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0

def nhip_sang(im, n, mau=1.0, nguong=150):
    """den, tia dien, loi nang luong sang toi theo nhip: chi nhung diem ruc mau"""
    a = np.array(im).astype(float); c = a[..., :3]; bao = c.max(2) - c.min(2)
    m = nd.gaussian_filter(np.clip((bao - 70) / 80, 0, 1) * np.clip((c.max(2) - nguong) / 70, 0, 1), 1.2)
    quang = np.stack([nd.gaussian_filter(c[..., i] * m, 5) for i in range(3)], -1)
    ra = []
    for i in range(n):
        p = np.sin(i / n * 2 * np.pi) * mau
        r = a.copy(); r[..., :3] = np.clip(c * (1 + .35 * p * m[..., None]) + quang * max(0, p) * 1.3, 0, 255)
        ra.append(Image.fromarray(r.round().astype(np.uint8), 'RGBA'))
    return ra

def nan(im, dx, dy):
    a = np.array(im.convert('RGBa')).astype(float); H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
    r = np.stack([nd.map_coordinates(a[..., i], [yy + dy, xx + dx], order=1) for i in range(4)], -1)
    return Image.fromarray(r.round().clip(0, 255).astype(np.uint8), 'RGBa').convert('RGBA')

def nhen(im, cx, cy, ban, n=8):
    """chan nhen buoc: ngoai vong than, moi phia va moi cap chan lech pha, quet toi lui"""
    W, H = im.size; yy, xx = np.mgrid[0:H, 0:W]
    k = np.clip((np.abs(yy - cy) - ban * .55) / (ban * .5), 0, 1); ra = []
    for i in range(n):
        p = i / n * 2 * np.pi; pha = p + np.where(yy > cy, np.pi, 0) + np.where(xx > cx, np.pi, 0)
        ra.append(nan(im, ban * .16 * k * np.sin(pha), ban * .04 * k * np.cos(pha)))
    return ra

def quay_dia(im, cx, cy, goc_, n):
    return [im.rotate(-goc_ * i / n, Image.BICUBIC, center=(cx, cy)) for i in range(n)]

def tinh(tro, id_, dai, o, hieu=None, rong=None, **xe):
    im, cx, cy, d = dung(*o)
    ds = hieu(im, cx, cy, d) if hieu else [im]
    loai(tro, id_, dai, giua(ds, cx, cy), rong or d, **xe)
    return d

def vet_lua(o, don):
    """mieng lua san trong hinh: cac diem sang cam/xanh sat duoi than -> toa do LU_XE l"""
    im, cx, cy, d = dung(*o); a = np.array(im).astype(float); c = a[..., :3]
    m = (a[..., 3] > 200) & (c.max(2) > 235) & (c.min(2) > 110); m[:, int(cx - d * .18):] = False
    l, n = nd.label(nd.binary_opening(m)); ds = sorted(((nd.sum(m, l, i), nd.center_of_mass(m, l, i)) for i in range(1, n + 1)), reverse=True)[:4]
    u = 104 / d
    return [[round(float((x - cx) * u), 2), round(float((cy - y) * u), 2), round(float(min(8, max(3, s ** .5 * u * .45))), 2)] for s, (y, x) in ds if s > 20] or don

# ---------- may bay ----------
def may_bay():
    dai_bay('kdo', 'goc-18', 6, 84, 9)
    dai_bay('klam', 'goc-19', 6, 124, 10)
    dai_bay('kluc', 'goc-20', 6, 100, 10)
    dai_bay('ktruc', 'goc-21', 6, 108, 18)
    dai_bay('kvang', 'goc-22', 8, 250, 12)
    dai_bay('ktim', 'goc-28', 6, 190, 5, nguong=48, muot=1)
    t = o_luoi('goc-35', 3, 2)
    for id_, i, dai in (('kong', 0, 72), ('kbang', 1, 130), ('khoa', 2, 112), ('knem', 3, 180)):
        tinh(BAY, id_, dai, t[i], l=vet_lua(t[i], [[-48, 0, 6]]))
    tinh(BAY, 'kdia', 176, t[4], lambda im, cx, cy, d: quay_dia(im, cx, cy, 90, 16), lap=14, muot=1)  # dia bay xoay (doi xung bon phia)
    tinh(BAY, 'kbach', 280, t[5], l=vet_lua(t[5], [[-48, 12, 6], [-48, -12, 6]]))
    u = o_luoi('goc-36', 3, 2)
    tinh(BAY, 'kluot', 108, u[0], lambda im, *_: nhip_sang(im, 8), lap=12, l=vet_lua(u[0], [[-48, 12, 5], [-48, -12, 5]]))
    # goc-14: sau phi co dung yen -> doi hinh bay ho tong tren man bao trum (dai the)
    return [tach(*o) for o in o_luoi('goc-14', 3, 2)]

# ---------- xe: dai khai hoa, xe tinh, xe 3D, bang khung ----------
def xe_dai():
    dai_xe('tbuggy', 'goc-29', 6, 80, 1.75)
    dai_xe('tluc', 'goc-30', 6, 128, 1.9)
    dai_xe('tdo', 'goc-31', 6, 160, 2.0)
    dai_xe('txanh', 'goc-32', 6, 168, 1.9)
    dai_xe('ttim', 'goc-33', 6, 182, 1.8)
    dai_xe('tvang', 'goc-34', 8, 224, 1.6)

def xe_tinh():
    u = o_luoi('goc-36', 3, 2)
    tinh(XE, 'tlua', 176, u[1], lambda im, *_: nhip_sang(im, 8), lap=10, **xe_chay())
    tinh(XE, 'tbang', 134, u[2], lambda im, *_: nhip_sang(im, 8, .6, 190), lap=6, muot=1, **xe_chay())
    tinh(XE, 'tdien', 126, u[3], lambda im, *_: nhip_sang(im, 8, 1.2), lap=14, **xe_chay())
    tinh(XE, 'tnhen', 112, u[4], lambda im, cx, cy, d: nhen(im, cx, cy, d * .5), lap=14, s=[[-48, 0]])
    tinh(XE, 'ttrum', 300, u[5], lambda im, *_: nhip_sang(im, 10), lap=7, muot=1, **xe_chay())
    return [tach(*o) for o in o_luoi('goc-16', 3, 2)]  # sau xe dung yen -> doi hinh ho tong tren man bao trum

def nen_trang(a, nguong=232):
    """RGBA tu hinh nen trang: loang tu mep"""
    m = a.min(2) > nguong; l, _ = nd.label(m); mep = np.unique(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]]))
    nen = np.isin(l, mep[mep > 0]); al = nd.gaussian_filter((~nd.binary_dilation(nen)).astype(float), .8)
    return Image.fromarray(np.dstack([a, al * 255]).round().astype(np.uint8), 'RGBA')

def xe_xanh():
    """goc-03: 32 goc than va 32 goc thap dung 3D. Than huong dong + thap quet qua lai (nam goc) thanh mot dai khung"""
    im = nen_trang(np.array(Image.open(os.path.join(D, 'goc', 'goc-03.webp')).convert('RGB')).astype(float))
    def manh(o):
        c = np.array(im.crop(o)); l, n = nd.label(c[..., 3] > 60); s = nd.sum(np.ones_like(l), l, range(1, n + 1))
        c[..., 3][l != 1 + int(np.argmax(s))] = 0; return Image.fromarray(c)
    than_ = manh((0, 104, 170, 225)); q = np.array(than_); c = q[..., :3].astype(int)
    xam = (c.max(2) - c.min(2) < 28) & (c.max(2) > 45); q[..., 3][nd.binary_dilation(xam, iterations=1) & (c[..., 1] - c[..., 0] < 35)] = 0  # bo bong do in san
    than_ = Image.fromarray(q); a = q.astype(float)
    x0, y0, x1, y1 = hop(a[..., 3] > 120); tx, ty = (x0 + x1) / 2 - 8, (y0 + y1) / 2 - 8  # tru thap: tam dia tron tren than
    thap = []  # theo goc tang dan quanh huong dong: -22, -11, 0, 11, 22
    for o in ((810, 668, 978, 745), (978, 668, 1150, 745), (0, 765, 172, 860), (160, 765, 335, 860), (325, 765, 495, 860)):
        p = manh(o); q = np.array(p).astype(float); gm = (q[..., 1] - q[..., 0] > 40) & (q[..., 3] > 200); yy, xx = np.nonzero(gm)
        thap.append((p, xx.mean(), yy.mean()))
    ds = []
    for i in (2, 3, 4, 3, 2, 1, 0, 1):
        p, px, py = thap[i]; f = Image.new('RGBA', (240, 200)); f.alpha_composite(than_, (35, 40)); f.alpha_composite(p, (round(35 + tx - px), round(40 + ty - py))); ds.append(f)
    loai(XE, 'tkep', 140, giua(ds, 35 + (x0 + x1) / 2 - 6, 40 + (y0 + y1) / 2 - 6), (x1 - x0) * 1.04, lap=5, **xe_chay())

def xe_xam():
    """goc-06: xe bon nong nhin tu tren (nen den), nhuom thep xanh, go noi vang dong cho noi tren cat"""
    a = np.array(Image.open(os.path.join(D, 'goc', 'goc-06.webp')).convert('RGB')).astype(float)
    dac = nd.binary_fill_holes(nd.binary_closing(a.max(2) > 30, iterations=2)); l, n = nd.label(dac); s = nd.sum(dac, l, range(1, n + 1)); dac = l == 1 + int(np.argmax(s))
    sang = a.mean(2, keepdims=True) / 255
    moc = np.array([[10, 12, 18], [58, 72, 92], [128, 142, 160], [214, 214, 206], [255, 248, 230]], float)
    c = np.stack([np.interp(sang[..., 0], np.linspace(0, 1, 5), moc[:, i]) for i in range(3)], -1)
    x0, y0, x1, y1 = hop(dac)
    go = np.clip((a.mean(2) - 150) / 60, 0, 1)[..., None]; c = c * (1 - go) + c * np.array([1.18, 1.0, .68]) * go  # go noi an vang dong
    im = Image.fromarray(np.dstack([np.clip(c, 0, 255), nd.gaussian_filter(dac.astype(float), .7) * 255]).round().astype(np.uint8), 'RGBA')
    im = im.filter(ImageFilter.UnsharpMask(1.5, 90, 2))
    loai(XE, 'tbon', 250, giua([im], (x0 + x1) / 2, (y0 + y1) / 2), (x1 - x0), **xe_chay())

def bang(ten):
    im = Image.open(os.path.join(G, 'xe', ten + '.webp')).convert('RGBA'); a = np.array(im).astype(float)
    if a[..., 3].min() < 40: return a  # da trong san
    return np.array(nen_trang(a[..., :3])).astype(float)

def khoi_bang(ten, y0=0, y1=756, nho=2500, gop=6):
    """cac khoi hinh roi trong mot dai ngang cua bang: [(hop, RGBA)], xep trai sang phai, tren xuong duoi"""
    a = bang(ten)
    m = a[y0:y1, :, 3] > 60; l, n = nd.label(nd.binary_dilation(m, iterations=gop)); ra = []
    for i, s in enumerate(nd.find_objects(l)):
        if (m[s] & (l[s] == i + 1)).sum() < nho: continue
        o = a[y0:y1][s].copy(); o[..., 3] *= (l[s] == i + 1)
        ra.append(((s[1].start, s[0].start + y0, s[1].stop, s[0].stop + y0), Image.fromarray(o.astype(np.uint8), 'RGBA')))
    return sorted(ra, key=lambda z: ((z[0][1] + z[0][3]) // 2 // 90, z[0][0]))

def than_xich(im):
    """tam va be dai than xe trong mot khung cua bang (xich toi mau, bo khoi lua nhat)"""
    a = np.array(im).astype(float); c = a[..., :3]
    m = (a[..., 3] > 200) & (c.mean(2) < 110); m = nd.binary_opening(m, iterations=2); l, n = nd.label(nd.binary_closing(m, iterations=4))
    s = nd.sum(np.ones_like(l), l, range(1, n + 1)); return hop(l == 1 + int(np.argmax(s)))

def xe_bang(id_, dai, khung_, fps):
    """ghep cac khung roi (mui sang phai san) thanh dai khung, can theo than"""
    hs = [than_xich(f) for f in khung_]; W = H = 0
    for f, (x0, y0, x1, y1) in zip(khung_, hs):
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; W = max(W, cx, f.width - cx); H = max(H, cy, f.height - cy)
    ds = []
    for f, (x0, y0, x1, y1) in zip(khung_, hs):
        o = Image.new('RGBA', (int(W * 2) + 4, int(H * 2) + 4)); o.alpha_composite(f, (round(W + 2 - (x0 + x1) / 2), round(H + 2 - (y0 + y1) / 2))); ds.append(o)
    loai(XE, id_, dai, giua(ds, W + 2, H + 2), float(np.median([h[2] - h[0] for h in hs])), lap=fps, **xe_chay())

def hang_bang(ten, y0, y1):
    """mot hang bon khung cua bang: cat o cot thua nhat quanh moi phan tu"""
    a = bang(ten)[y0:y1]; W = a.shape[1]; cot = (a[..., 3] > 60).sum(0); w = W // 4
    cat = [0] + [k * w - 60 + int(np.argmin(cot[k * w - 60:k * w + 60])) for k in (1, 2, 3)] + [W]; ds = []
    for i in range(4):
        o = a[:, cat[i]:cat[i + 1]].copy(); m = o[..., 3] > 60
        l, n = nd.label(nd.binary_dilation(m, iterations=5)); sz = nd.sum(m, l, range(1, n + 1)); o[..., 3] *= (l == 1 + int(np.argmax(sz)))
        im = Image.fromarray(o.astype(np.uint8), 'RGBA'); ds.append(im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()))
    return ds

def xe_tu_bang():
    ref = float(np.median([than_xich(f)[2] - than_xich(f)[0] for f in hang_bang('bang-07', 380, 562)]))
    def deu(ds):  # cac bang ve khac co: dua ve cung be ngang than
        w = float(np.median([than_xich(f)[2] - than_xich(f)[0] for f in ds])); return [co(f, f.width * ref / w, f.height * ref / w) for f in ds]
    h = {t: deu(hang_bang('bang-%02d' % t, 530, 756)) for t in (2, 3, 4, 5, 6)}
    h[1] = deu(hang_bang('bang-01', 405, 575)) + deu(hang_bang('bang-01', 580, 756)); h[10] = deu(hang_bang('bang-10', 660, 864))
    xe_bang('tgai1', 130, h[2] + h[3], 7)
    xe_bang('tgai2', 170, h[5] + h[6], 7)
    xe_bang('tgai3', 205, h[4] + h[10] + h[1], 7)
    xe_bang('tgai4', 165, deu(sum((hang_bang('bang-07', y, z) for y, z in ((0, 190), (190, 375), (375, 560), (560, 756))), [])), 9)
    xe_bang('tgai5', 280, deu(hang_bang('bang-09', 0, 378) + hang_bang('bang-09', 378, 756)), 6)

def manh_vo():
    """cac bo phan thao roi (bang-08 va nua tren bang-02..06) -> dai manh vo van ra khi xe no"""
    ds = [im for _, im in khoi_bang('bang-08', 0, 756, 1500, 1)]
    for t in range(2, 7): ds += [im for h, im in khoi_bang('bang-%02d' % t, 0, 500, 1500, 1)]
    ds = [d for d in ds if d.width < 300]
    C = 64; cot = 12; S = Image.new('RGBA', (C * cot, C * -(-len(ds) // cot)))
    for i, d in enumerate(ds):
        k = (C - 2) / max(d.size); f = co(d, d.width * k, d.height * k); S.paste(f, (i % cot * C + (C - f.width) // 2, i // cot * C + (C - f.height) // 2))
    S.save(os.path.join(A, XE, 'lop', 'manh.webp'), quality=78, method=6); print('manh vo', len(ds))

# ---------- no, dan ----------
def dai_no(tro, ten_tep, ds, o=192):
    """ds: cac khung RGB (nen den, tam o giua) -> mot hang o vuong, ve de len (khong cong sang)"""
    S = Image.new('RGBA', (o * len(ds), o))
    for i, a in enumerate(ds):
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; tron = np.clip((1 - np.hypot(xx / a.shape[1] - .5, yy / a.shape[0] - .5) * 2) / .22, 0, 1)  # mep o mo dan: khong lo khung vuong
        a = np.clip(a - 5, 0, 255) * tron[..., None]
        S.paste(co(tach(a, np.zeros(a.shape[:2], bool)), o, o), (i * o, 0))
    S.save(os.path.join(A, tro, 'lop', ten_tep + '.webp'), quality=82, method=6)

def cot_khoi(ten):
    """cac vat roi nhau theo cot cua dai dan no: [(x0, x1)]"""
    a = goc(ten); c = (a.max(2) > 22).sum(0) > 1; l, n = nd.label(nd.binary_closing(c, iterations=4))
    return a, [(s[0].start, s[0].stop) for s in nd.find_objects(l) if s[0].stop - s[0].start > 40]

def o_vuong(a, cx, cy, r):
    o = np.zeros((2 * r, 2 * r, 3)); y0, y1, x0, x1 = max(0, cy - r), min(a.shape[0], cy + r), max(0, cx - r), min(a.shape[1], cx + r)
    o[y0 - cy + r:y1 - cy + r, x0 - cx + r:x1 - cx + r] = a[y0:y1, x0:x1]; return o

def no_va_dan():
    lon = cat_hang('goc-37', 8); cao = []
    ys = np.where(np.max([a.max(2) for a in lon], axis=(0, 2)) > 40)[0]; cy = int((ys[0] + ys[-1]) / 2)
    for tro in (XE, BAY): dai_no(tro, 'noto', [o_vuong(a, a.shape[1] // 2, cy, 100) for a in lon])
    for tro, ten in ((BAY, 'ca-26'), (XE, 'ca-28')):
        a, cot = cot_khoi(ten); tong = (a.max(2) > 22).sum(0)
        for i, (x0, x1) in reversed(list(enumerate(cot))):  # hai vu no dinh nhau: cat o cot thua nhat o giua
            if x1 - x0 > 400: c = (x0 + x1) // 2 - 80; c += int(np.argmin(tong[c:c + 160])); cot[i:i + 1] = [(x0, c), (c, x1)]
        print(ten, 'cot', cot)
        dan, no = cot[0], cot[1:]
        ys = np.where(a[:, no[0][0]:no[-1][1]].max((1, 2)) > 60)[0]; cy = int(np.median(ys))
        dai_no(tro, 'no', [o_vuong(a, (x0 + x1) // 2, cy, 110) for x0, x1 in no])
        o = a[:, dan[0]:dan[1]]; m = o.max(2) > 30; y = np.where(m.any(1))[0]; o = o[y[0]:y[-1] + 1]
        im = tach(o, than(o, 70))
        if ten == 'ca-26': im = quay_phai(im)
        ve_dan(tro, im)

MAUBAC = ['#9fd0ff', '#dff0ff', '#6affb0', '#40e0ff', '#c890ff', '#ff7ae0', '#ffc23a', '#ff4a2a']
def ve_dan(tro, im, cac=range(8)):
    """vien dan moi bac: ten lua / dan phao cua chu du an, to dan theo bac, quang mau cua bac; tam (168, 60) tren o 240x120"""
    for bac in cac:
        S = Image.new('RGBA', (480, 240)); dai = 170 + bac * 18; k = min(dai / im.width, (60 + bac * 9) / im.height); f = co(im, im.width * k, im.height * k)
        mau = tuple(int(MAUBAC[bac][i:i + 2], 16) for i in (1, 3, 5))
        q = Image.new('L', S.size, 0); ImageDraw.Draw(q).ellipse([336 - 60 - bac * 4, 120 - 22 - bac * 3, 336 + 30 + bac * 2, 120 + 22 + bac * 3], fill=90 + bac * 14)
        h = Image.new('RGBA', S.size, mau + (0,)); h.putalpha(q.filter(ImageFilter.GaussianBlur(14))); S.alpha_composite(h)
        x = min(480 - f.width, 390 + bac * 8 - f.width)
        for dy in ([0] if bac < 4 else [-24, 24] if bac < 6 else [-36, 0, 36]):
            if x >= 0: S.alpha_composite(f, (x - (0 if dy == 0 else 30), max(0, 120 + dy - f.height // 2)))
        S.save(os.path.join(A, 'bansung', 'lop', f'{tro}_d{bac}.webp'), quality=72, alpha_quality=70, method=6)
        co(S, 240, 120).save(os.path.join(A, 'bansungnho', 'lop', f'{tro}_d{bac}.webp'), quality=72, alpha_quality=70, method=6)

# ---------- thap phao cua nguoi choi ----------
def sung():
    t = {}
    for ten in ('goc-15', 'goc-17', 'goc-38'):
        a = goc(ten); w = a.shape[1] // 3
        for i in range(3):
            o = a[:, i * w:(i + 1) * w]; dac = than(o, 24); im = tach(o, dac); x0, y0, x1, y1 = hop(dac)
            t[f'{ten[-2:]}{i}'] = (im.crop((x0 - 8, y0 - 8, x1 + 8, y1 + 8)), x1 - x0)
    a = moi(0); w = a.shape[1] // 3
    for i in range(3):
        o = np.pad(a[:, i * w:(i + 1) * w], ((40, 40), (40, 40), (0, 0))); dac = than(o, 40); im = tach(o, dac); x0, y0, x1, y1 = hop(dac)
        c = np.array(im.crop((x0 - 16, y0 - 16, x1 + 16, y1 + 16))).astype(float); H, W = c.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]  # quang quanh thap mo dan: khong lo vien o cat
        mo_ = np.clip(np.minimum(np.minimum(xx, W - 1 - xx), np.minimum(yy, H - 1 - yy)) / 30, 0, 1) * np.clip((c[..., 3] - 26) / 60, 0, 1); d_ = dac[y0 - 16:y1 + 16, x0 - 16:x1 + 16]
        c[..., 3] = np.where(d_, c[..., 3], c[..., 3] * mo_); t[f'm{i}'] = (Image.fromarray(c.astype(np.uint8), 'RGBA'), x1 - x0)
    # bac 0..7: nho gon -> to, ruc. Ba bac cao nhat: hai nong dien tim, pha le luc, bay nong vang (dot 3)
    bo = {XE: ['170', '150', '380', '152', '382', 'm0', 'm1', 'm2'], BAY: ['151', '171', '381', '172', '382', 'm0', 'm1', 'm2']}
    for tro, ds in bo.items():
        for bac, k_ in enumerate(ds):
            im, w = t[k_]; h = im.height
            cy = h - w / 2 - 8  # tam de tron = tam xoay
            k = min((220 - [74, 62, 50, 40, 32, 24, 16, 8][bac]) * 2 / (cy - 8), 105 * 2 / max(1, h - cy), 420 * 2 / im.width) * (1 if bac > 1 else .92)
            S = Image.new('RGBA', (880, 880)); f = co(im, im.width * k, im.height * k); x, y = round(440 - f.width / 2), round(452 - cy * k)
            S.paste(f, (x, y))
            S.save(os.path.join(A, 'bansung', 'lop', f'{tro}_s{bac}.webp'), quality=76, alpha_quality=75, method=6)
            co(S, 440, 440).save(os.path.join(A, 'bansungnho', 'lop', f'{tro}_s{bac}.webp'), quality=76, alpha_quality=75, method=6)

# ---------- nen, o sanh, the trum ----------
def nen():
    for tro, ten in ((BAY, 'ca-21'), (XE, 'ca-27')):
        im = Image.fromarray(goc(ten).round().astype(np.uint8)); d = os.path.join(A, tro, 'lop')
        def phu(src, w, h):
            k = max(w / src.width, h / src.height); s = src.resize((round(src.width * k), round(src.height * k)), Image.LANCZOS)
            return s.crop(((s.width - w) // 2, (s.height - h) // 2, (s.width - w) // 2 + w, (s.height - h) // 2 + h))
        phu(im, 1920, 1152).filter(ImageFilter.UnsharpMask(2, 60, 2)).save(os.path.join(d, 'nenngang.webp'), quality=72, method=6)
        phu(im.transpose(Image.ROTATE_90), 1080, 2260).filter(ImageFilter.UnsharpMask(2, 50, 2)).save(os.path.join(d, 'nendoc.webp'), quality=70, method=6)
        phu(im, 640, 640).save(os.path.join(d, 'nen.webp'), quality=80, method=6)
        phu(im, 480, 480).save(os.path.join(d, 'o_canh.webp'), quality=80, method=6)

def o_sanh():
    def ghep(tro, chu):
        d = os.path.join(A, tro, 'lop'); c = Image.new('RGBA', (480, 480)); k = 452 / max(chu.size); f = co(chu, chu.width * k, chu.height * k)
        b = Image.new('RGBA', (480, 480), (0, 0, 0, 0)); bm = Image.new('RGBA', f.size, (0, 0, 0, 0)); bm.putalpha(f.getchannel('A').point(lambda v: v * 6 // 10))
        b.paste(bm, ((480 - f.width) // 2 + 12, (480 - f.height) // 2 + 2)); c.alpha_composite(b.filter(ImageFilter.GaussianBlur(9)))
        c.alpha_composite(f, ((480 - f.width) // 2, max(0, (480 - f.height) // 2 - 22)))
        c.save(os.path.join(d, 'o_chu.webp'), quality=84, method=6)
        n = Image.open(os.path.join(d, 'o_canh.webp')).convert('RGBA'); n.alpha_composite(c)
        n.convert('RGB').resize((360, 360), Image.LANCZOS).save(os.path.join(A, 'sanh', 'lop', f'o_{tro}.webp'), quality=82, method=6)
    # xe: xe trum nhin cheo cua chu du an (goc-01, nen xanh trong anh cu da tach san o chuga/xe/trum-xe-den)
    den = np.array(Image.open(os.path.join(G, 'xe', 'trum-xe-den.webp')).convert('RGBA')); den[874:934, 874:934, 3] = 0
    im = Image.fromarray(den); ghep(XE, im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()))
    t = o_luoi('goc-35', 3, 2); v = tach(*t[5]).rotate(-18, Image.BICUBIC, expand=True)
    ghep(BAY, v.crop(v.getchannel('A').point(lambda z: 255 if z > 30 else 0).getbbox()))

THE_W, THE_H = 480, 320
def the_trum(them_xe, them_bay):
    """dai the gioi thieu trum: hinh nhin cheo, chinh dien (khong hop goc nhin tu tren) cua chu du an"""
    def mo(p): return np.array(Image.open(p).convert('RGB'))
    def the(im, tach_trang=False):
        nen_ = Image.new('RGBA', (THE_W, THE_H), (16, 12, 14, 255))
        y, x = np.mgrid[0:THE_H, 0:THE_W]; r = np.clip(1 - np.hypot((x - 240) / 300, (y - 190) / 190), 0, 1)[..., None]
        nen_ = Image.fromarray((np.array([14, 10, 12]) + r * np.array([120, 66, 26])).astype(np.uint8)).convert('RGBA')
        if tach_trang:
            k = min((THE_W - 20) / im.width, (THE_H - 14) / im.height); f = co(im, im.width * k, im.height * k); nen_.alpha_composite(f, ((THE_W - f.width) // 2, (THE_H - f.height) // 2))
        else:
            k = max(THE_W / im.width, THE_H / im.height); f = im.convert('RGB').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            nen_.paste(f, ((THE_W - f.width) // 2, (THE_H - f.height) // 2))
        return nen_
    def cat(a, m):
        x0, y0, x1, y1 = hop(m); return Image.fromarray(np.dstack([a, nd.gaussian_filter(m.astype(float), .7) * 255]).astype(np.uint8)[y0:y1, x0:x1], 'RGBA')
    def trang(ten, nguong=236, o=None):
        a = mo(os.path.join(D, 'goc', ten + '.webp'))
        if o: a = a[o[1]:o[3], o[0]:o[2]]
        im = np.array(nen_trang(a.astype(float), nguong)); im[..., 3][-70:, -70:] = im[..., 3][-70:, -70:] if ten != 'goc-00' else 0
        x0, y0, x1, y1 = hop(im[..., 3] > 60); return Image.fromarray(im[y0:y1, x0:x1])
    def san(ten):  # anh da tach nen san trong chuga/xe (cung goc nhin voi goc-00, goc-01)
        q = np.array(Image.open(os.path.join(G, 'xe', ten + '.webp')).convert('RGBA')); q[874:934, 874:934, 3] = 0
        x0, y0, x1, y1 = hop(q[..., 3] > 30); return Image.fromarray(q[y0:y1, x0:x1])
    anh = lambda ten, o=None: Image.fromarray(mo(os.path.join(D, 'goc', ten + '.webp'))).crop(o) if o else Image.fromarray(mo(os.path.join(D, 'goc', ten + '.webp')))
    xe = [the(trang('goc-00', 214), True), the(san('trum-xe-den'), True), the(anh('goc-02', (870, 505, 1870, 1060))), the(anh('goc-02', (860, 0, 1780, 500))),
          the(trang('goc-04', 244, (0, 0, 1200, 600)), True), the(trang('goc-05', 205, (0, 0, 1588, 1000)), True), the(anh('goc-07')), the(anh('goc-08')),
          the(trang('goc-09'), True), the(anh('goc-10', (0, 90, 1024, 880))), the(anh('goc-11', (0, 0, 960, 960))), the(anh('goc-12', (0, 80, 1024, 900))),
          the(anh('goc-13')), the(san('trum-xe-do'), True)]
    # goc-04 co ba goc nhin: hai goc truoc sau thanh mot the rieng
    xe.append(the(trang('goc-04', 244, (0, 600, 1200, 1150)), True))
    def doi_hinh(ds):  # doi hinh ho tong: sau khi tai dung yen
        o = Image.new('RGBA', (THE_W, THE_H))
        nen_ = the(Image.new('RGBA', (4, 4)), True)
        for i, im in enumerate(ds):
            k = min(130 / im.width, 140 / im.height); f = co(im, im.width * k, im.height * k); nen_.alpha_composite(f, (30 + i % 3 * 150 + (130 - f.width) // 2, 14 + i // 3 * 150 + (140 - f.height) // 2))
        return nen_
    xe.append(doi_hinh(them_xe))
    t = o_luoi('goc-35', 3, 2); tiem = np.array(Image.open(os.path.join(G, 'xe', 'mb-tiem-kich.webp')).convert('RGBA')); tiem[874:934, 874:934, 3] = 0
    tiem = Image.fromarray(tiem); tiem = tiem.crop(tiem.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox())
    bay = [doi_hinh(them_bay), the(tach(*t[5]), True), the(tiem, True)]
    for tro, ds in ((XE, xe), (BAY, bay)):
        S = Image.new('RGB', (THE_W * min(4, len(ds)), THE_H * -(-len(ds) // 4)))
        for i, f in enumerate(ds): S.paste(f.convert('RGB'), (i % 4 * THE_W, i // 4 * THE_H))
        S.save(os.path.join(A, tro, 'lop', 'the.webp'), quality=76, method=6); J['_the_' + tro] = len(ds)

# ---------- dot 3: dan dien, ten lua do, dai no rieng, chop nong, the dong ----------
def dot3():
    for n, bac, ten in ((1, 7, 'nocam'), (2, 5, 'nodien')):
        a = moi(n); c = (a.max(2) > 30).sum(0) > 1; dan = np.where(c[:230])[0]; dan = (dan[0], dan[-1] + 1)
        tam = (394, 672, 943, 1192) if n == 1 else (346, 606, 878, 1170); cy = 378  # bon vu no sat nhau: tam dat san
        o = a[:, dan[0]:dan[1]]; y = np.where((o.max(2) > 40).any(1))[0]; o = o[y[0]:y[-1] + 1]
        for tro in (XE, BAY):
            dai_no(tro, ten, [o_vuong(a, x, cy, 134) for x in tam])
            ve_dan(tro, quay_phai(tach(o, than(o, 110 if n == 1 else 150))), [bac])
    a = moi(11); a[:, :] = np.clip(a - 4, 0, 255); ds = []  # chop nong: luoi 4 x 2, tam chop o (215, 190) moi o; xoay cho lua huong len
    for i in range(8):
        o = a[i // 4 * 378:i // 4 * 378 + 378, i % 4 * 336:i % 4 * 336 + 336]
        ds.append(np.rot90(o_vuong(o, (220, 222, 178, 172)[i % 4], 190, 210), -1))
    for tro in (XE, BAY): dai_no(tro, 'chop', ds, 224)
    for n, ten in ((10, 'radar'), (12, 'chay')):  # xe nhin cheo: the dong luc trum ra / ha muc tieu lon
        a = moi(n); ds = []
        for i in range(8):
            o = a[i // 4 * 432:i // 4 * 432 + 432, i % 4 * 288:i % 4 * 288 + 288]
            nho = o.min(2); m = nd.binary_opening(nd.binary_fill_holes(nho < 190), iterations=1)
            al = np.where(m, 1, np.clip((248 - nho) / 130, 0, 1)); al = np.maximum(al, nd.gaussian_filter(m.astype(float), .6))
            al = al * np.where(m, 1, np.clip(np.minimum(np.arange(288), 287 - np.arange(288)) / 16, 0, 1))  # khoi cham mep o: mo dan
            c = np.where(m[..., None], o, np.clip((o - 255 * (1 - al[..., None])) / np.maximum(al, 1e-3)[..., None], 0, 255))
            ds.append(Image.fromarray(np.dstack([c, al * 255]).round().astype(np.uint8), 'RGBA'))
        x0, y0, x1, y1 = hop(np.max([np.array(f)[..., 3] for f in ds], axis=0) > 40)
        S = Image.new('RGB', (THE_W * 4, THE_H * 2)); y, x = np.mgrid[0:THE_H, 0:THE_W]; r = np.clip(1 - np.hypot((x - 240) / 300, (y - 190) / 190), 0, 1)[..., None]
        nen_ = Image.fromarray((np.array([14, 10, 12]) + r * np.array([120, 66, 26])).astype(np.uint8)).convert('RGBA')
        for i, f in enumerate(ds):
            f = f.crop((x0, y0, x1, y1)); k = min((THE_W - 30) / f.width, (THE_H - 16) / f.height); f = co(f, f.width * k, f.height * k)
            the = nen_.copy(); the.alpha_composite(f, ((THE_W - f.width) // 2, (THE_H - f.height) // 2)); S.paste(the.convert('RGB'), (i % 4 * THE_W, i // 4 * THE_H))
        S.save(os.path.join(A, XE, 'lop', ten + '.webp'), quality=72, method=6)

def chinh():
    bay_ = may_bay(); xe_dai(); xe_ = xe_tinh(); xe_xanh(); xe_xam(); xe_tu_bang(); manh_vo()
    no_va_dan(); sung(); nen(); o_sanh(); the_trum(xe_, bay_); dot3()
    p = os.path.join(N, 'bienthe.json'); d = json.load(open(p)); ds = {i: v for i, v in J.items() if i[0] != '_'}
    d.update({i: {**v['xe'], 'anh': v['anh']} for i, v in ds.items()}); json.dump(d, open(p, 'w'), separators=(',', ':'))
    g = lambda x: json.dumps(x, separators=(', ', ': ')).replace('"', '')  # doan so lieu chep vao g/luoi.js
    print('Object.assign(LU_ANH, {'); [print(f"  {i}: {g(v['anh'])},") for i, v in ds.items()]; print('});')
    print('Object.assign(LU_XE, {'); [print(f"  {i}: {g(v['xe'])},") for i, v in ds.items()]; print('});')
    print('Object.assign(LU_DANG, {' + ', '.join(f"{i}: {{ cao: {v['cao']}, nhip: 1, tren: 1, uon: 0 }}" for i, v in ds.items()) + ' });')
    print('// the trum', {k: v for k, v in J.items() if k[0] == '_'})

if __name__ == '__main__': chinh()
