# Luoi xuong cho boss may moc (2 chien ham, xe tang, Hac Long, Tiem Kich, Phao Dai Bay) tu hinh chu du an gui. Chi DEV.
# Chuyen dong o dev/boss-cu-2.js. Chay: python3 boss_luoi_may.py [ten...] -> assets/generated/boss/luoi-<ten>.{webp,json}
# Toa do trong tung ham la px HINH GOC (chua lat). Hinh quay mat sang TRAI (boss-gl.js lat khi boss di sang phai), G lo viec lat.
import os, sys
sys.dont_write_bytecode = True
import cv2, numpy as np
import boss_luoi as L
from boss_lib import khu_trang, phong, chia, nhan, o
L.RA = os.environ.get('RA', os.path.join(L.A, 'boss'))
doc, xuat, mem, tach = L.doc, L.xuat, L.mem, L.tach

class G:
    """khung lam viec: cat (x0, y0, x1, y1) tu hinh goc, lat ngang neu lat=1, phong K, them le. p(x, y) doi toa do goc -> lam viec"""
    def __init__(s, im, cat=None, K=1., lat=0, le=40, net=.4):
        x0, y0, x1, y1 = cat or (0, 0, im.shape[1], im.shape[0]); im = im[y0:y1, x0:x1]
        if lat: im = im[:, ::-1]
        im = np.ascontiguousarray(im)
        if K != 1: im = chia(phong(nhan(im), K, net))
        s.im = np.pad(im, ((le, le), (le, le), (0, 0))).astype(np.float32); s.h, s.w = s.im.shape[:2]
        s.x0, s.y0, s.K, s.lat, s.le, s.cw = x0, y0, K, lat, le, x1 - x0
    def p(s, x, y): u = x - s.x0; return ((s.cw - 1 - u if s.lat else u) * s.K + s.le, (y - s.y0) * s.K + s.le)
    def P(s, ds): return [s.p(x, y) for x, y in ds]
    def m(s, ds, mo=1.2): return mem(s.h, s.w, s.P(ds), mo)
    def e(s, x, y, rx, ry, mo=.8):
        """mat na e-lip"""
        cx, cy = s.p(x, y); yy, xx = np.mgrid[0:s.h, 0:s.w].astype(np.float32); d = np.hypot((xx - cx) / (rx * s.K), (yy - cy) / (ry * s.K))
        return np.clip((1 - d) * min(rx, ry) * s.K / (mo * 2) + .5, 0, 1).astype(np.float32)
    def dai(s, ds, r, mo=1.6):
        """mat na dai rong 2r doc duong ds"""
        m = np.zeros((s.h, s.w), np.uint8); cv2.polylines(m, [np.int32(s.P(ds))], False, 255, max(1, int(2 * r * s.K))); return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), mo)

def phu(im, m):
    """manh sao chep (ben duoi van giu nguyen): banh quay, xich lan"""
    q = im.copy(); q[..., 3] *= m; return q
def bo(im, m):
    """xoa han (phan nho ra ngoai nen trong)"""
    q = im.copy(); q[..., 3] *= 1 - np.clip(m * 1.6, 0, 1); return q

def hoa(s, x, y, goc, dai_, r, mau=((255, 110, 30), (255, 200, 90), (255, 250, 225)), kim=True):
    """ngon lua phan luc ve san: goc (do, 0 = sang phai, 90 = xuong) theo HINH LAM VIEC; dai_, r theo px goc"""
    cx, cy = s.p(x, y); g = np.radians(goc); yy, xx = np.mgrid[0:s.h, 0:s.w].astype(np.float32); dx, dy = xx - cx, yy - cy
    u = (dx * np.cos(g) + dy * np.sin(g)) / (dai_ * s.K); v = (-dx * np.sin(g) + dy * np.cos(g)) / (r * s.K)
    rong = np.where(u < 0, np.sqrt(np.clip(1 - (u * dai_ / (r * .8)) ** 2, 0, 1)), np.clip(1 - u, 0, 1) ** .65 * (1 + .18 * np.sin(u * 19) * np.clip(u * 3, 0, 1)))
    t = np.clip(1 - np.abs(v) / np.maximum(rong, 1e-3), 0, 1); a = np.clip(t * 2.1, 0, 1) * np.clip(1.15 - u, 0, 1) * (rong > .02)
    nong = np.clip(t * 1.5 - u * .9, 0, 1)
    if kim: nong = np.clip(nong + np.maximum(0, np.cos(u * 26)) ** 6 * t * np.clip(.8 - u, 0, 1), 0, 1)   # hinh thoi kim cuong
    A, B, C = (np.float32(c) for c in mau); rgb = np.where(nong[..., None] < .5, A + (B - A) * (nong * 2)[..., None], B + (C - B) * (nong * 2 - 1)[..., None])
    return np.dstack([rgb, a * 235]).astype(np.float32)

def khoi(s, x, y, r, hat, mau=(150, 145, 140), dam=.72):
    cx, cy = s.p(x, y); R = r * s.K; yy, xx = np.mgrid[0:s.h, 0:s.w].astype(np.float32); rng = np.random.default_rng(hat)
    n = cv2.GaussianBlur(rng.random((s.h, s.w)).astype(np.float32), (0, 0), R * .16); n = (n - n.mean()) / (n.std() + 1e-6)
    d = np.hypot(xx - cx, yy - cy) / R; a = np.clip((1 - d + n * .16) * 1.6, 0, 1) * dam; sang = np.clip(1 - np.hypot(xx - cx + R * .3, yy - cy + R * .35) / R, 0, 1)
    rgb = np.float32(mau) * (.7 + .5 * sang[..., None] + .07 * n[..., None]); return np.dstack([rgb.clip(0, 255), a * 255]).astype(np.float32)

def chop(s, x, y, r, mau=(255, 190, 90)):
    """chop lua dau nong"""
    cx, cy = s.p(x, y); R = r * s.K; yy, xx = np.mgrid[0:s.h, 0:s.w].astype(np.float32); d = np.hypot(xx - cx, yy - cy) / R; g = np.arctan2(yy - cy, xx - cx)
    v = .55 + .45 * np.abs(np.cos(g * 3.5)) ** 8; a = np.clip((v - d) * 2.2, 0, 1); w = np.clip(1 - d * 2.2, 0, 1)[..., None]
    return np.dstack([np.float32(mau) * (1 - w) + 255 * w, a * 255]).astype(np.float32)

def lua3(ten, tam): return [(ten + c, tam, 1.) for c in 'abc']   # lua: xoay ve truc ngang, keo dai, xoay lai
KH = lambda s: ('khung', (s.w / 2, s.h / 2), 1.)                # ca than nhap nho

# ---------- chien ham ----------
def _tau(tep):
    im = khu_trang(o(doc(tep), 2, 4, 0), 4); return G(im, (0, 0, 576, 216), 1.55, le=46)

def _nong(s, im, ds):
    """ds: [(da giac, goc khau, huong)] -> (than da bo nong, cac lop nong)"""
    lop = []
    for i, (da, goc, _) in enumerate(ds):
        m = s.m(da, .8); lop.append((f'g{i}', phu(im, m), [(f'g{i}', s.p(*goc), 1.), KH(s)])); im = bo(im, m)
    return im, lop

def _dau_nong(s, ds, mau):
    ra = []
    for i, (da, goc, huong) in enumerate(ds):
        x = (min if huong < 0 else max)(q[0] for q in da); ys = [q[1] for q in da if abs(q[0] - x) < 6]; y = sum(ys) / len(ys)
        ra.append((f'c{i}', chop(s, x + huong * 5, y, 12, mau), [(f'c{i}', s.p(x, y), 1.), (f'g{i}', s.p(*goc), 1.), KH(s)]))
    return ra

def tauxanh():
    s = _tau('boss/tau-xanh-01.webp'); im = s.im; lua = []
    for i, (da, c) in enumerate([([(164, 181), (194, 181), (192, 214), (166, 214)], (179, 182)), ([(205, 181), (235, 181), (233, 214), (207, 214)], (219, 182)), ([(405, 187), (434, 187), (432, 212), (407, 212)], (420, 187)), ([(452, 188), (481, 186), (481, 216), (456, 216)], (466, 188))]):
        # lua ve lai: lua goc bi khu nen trang khoet thung long
        lua.append((f'f{i}', hoa(s, c[0], c[1] + 2, 90, 36, 11.5, ((40, 150, 255), (110, 225, 255), (238, 255, 255))), [(f'f{i}', s.p(*c), 1.), KH(s)])); im = bo(im, s.m(da, 1.2))
    nong = [([(140, 94), (180, 103), (180, 115), (140, 105)], (179, 111), -1), ([(188, 86), (229, 98), (229, 109), (188, 97)], (227, 104), -1), ([(242, 74), (292, 86), (292, 100), (242, 86)], (290, 95), -1), ([(465, 86), (490, 73), (493, 85), (466, 98)], (466, 92), 1), ([(515, 96), (539, 87), (541, 99), (515, 107)], (516, 102), 1)]
    im, ln = _nong(s, im, nong)
    quat = phu(im, s.e(427, 147, 15.5, 20.5))
    ra_ = []
    for i, (da, c) in enumerate([([(376, 22), (392, 22), (392, 39), (376, 39)], (385, 38)), ([(340, 46), (364, 46), (364, 62), (340, 62)], (354, 62))]):
        m = s.m(da, .8); ra_.append((f'r{i}', phu(im, m), [(f'r{i}', s.p(*c), 1.), KH(s)])); im = bo(im, m)
    duoi = hoa(s, 497, 136, 4, 62, 13, ((40, 150, 255), (110, 225, 255), (235, 255, 255)))
    xuat('tauxanh', lua + [('than', im, [KH(s)])] + ra_ + [('quat', quat, [('qa', s.p(427, 147), 1.), ('qb', s.p(427, 147), 1.), KH(s)]), ('duoi', duoi, lua3('h', s.p(497, 136)) + [KH(s)])] + ln + _dau_nong(s, nong, (140, 235, 255)))

def tauxanh2():
    s = _tau('boss/tau-xanh-02.webp'); im = s.im; manh = {}
    for ten, da, c in [('vay', [(362, 172), (402, 168), (409, 198), (380, 197)], (384, 173)), ('lai', [(479, 142), (505, 140), (505, 171), (478, 169)], (480, 156)), ('ra', [(313, 23), (335, 23), (335, 38), (313, 38)], (324, 37))]:
        m = s.m(da, .8); manh[ten] = (ten, phu(im, m), [(ten, s.p(*c), 1.), KH(s)]); im = bo(im, m)
    nong = [([(166, 88), (204, 97), (204, 110), (166, 101)], (202, 105), -1), ([(217, 79), (253, 88), (253, 101), (217, 91)], (251, 96), -1), ([(448, 88), (476, 79), (479, 92), (448, 102)], (448, 97), 1), ([(496, 94), (516, 87), (519, 98), (497, 104)], (497, 101), 1)]
    im, ln = _nong(s, im, nong)
    lua = hoa(s, 470, 156, 6, 70, 11, kim=True)
    kh = [(f'k{i}', khoi(s, 374, 52, 17, i + 3, (120, 116, 116)), [(f'k{i}', s.p(374, 52), 1.), KH(s)]) for i in range(4)]
    xuat('tauxanh2', kh + [manh['vay'], ('than', im, [KH(s)]), manh['lai'], manh['ra'], ('lua', lua, lua3('h', s.p(470, 156)) + [KH(s)])] + ln + _dau_nong(s, nong, (255, 190, 90)))

# ---------- xe tang ----------
def _xich(s, im, ten, ds, r, tam=None):
    """mot doan dai xich: tam = tam cung tron (lan bang xoay quanh tam), khong co thi doan thang (lan bang tinh tien theo day cung)"""
    a, b = np.float32(s.p(*ds[0])), np.float32(s.p(*ds[-1])); return (ten, phu(im, s.dai(ds, r)), [(ten, s.p(*tam) if tam else tuple((a + b) / 2), 1.), KH(s)])

def xetang():
    s = G(o(doc('boss/xe-tang-sheet.webp'), 4, 2, 0)[100:360], None, 2., le=50, net=.6); im = s.im
    im = bo(im, s.m([(226, -40), (380, -40), (380, 77), (277, 75), (267, 70), (247, 66), (226, 66)], .8))   # khoi ve san: thay bang khoi dong
    dia = []
    for i, (da, c) in enumerate([([(122, 33), (134, 20), (152, 14), (167, 22), (169, 40), (160, 58), (142, 68), (128, 62)], (149, 66)), ([(176, 33), (188, 17), (205, 13), (221, 24), (222, 40), (212, 60), (194, 69), (181, 62)], (201, 66))]):
        m = s.m(da, .8); chan = s.m([(c[0] - 12, 56), (c[0] + 8, 56), (c[0] + 8, 76), (c[0] - 12, 76)], .8); dia.append((f'd{i}', phu(im, np.maximum(m, chan)), [(f'd{i}', s.p(*c), 1.), ('thap', s.p(170, 128), 1.), KH(s)])); im = bo(im, m)
    mn = s.m([(30, 82), (122, 85), (122, 122), (30, 114)], .8); nong = phu(im, mn); than = bo(im, mn * (1 - s.m([(104, 80), (160, 80), (160, 125), (104, 125)], .8)))
    than, thap = tach(than, s.P([(100, 70), (236, 70), (251, 84), (251, 124), (226, 131), (110, 131), (98, 126)]), 1., day=s.P([(106, 112), (244, 112), (244, 135), (106, 135)]))
    banh = [(148, 200, 15, 18), (290, 200, 13.5, 18), (172, 222, 9, 10), (195, 225, 8.5, 9), (219, 224, 8.5, 9), (243, 223, 8.5, 9), (265, 222, 9, 10), (195, 189, 8, 8), (253, 188, 7, 7)]
    lb = [(f'w{i}', phu(than, s.e(x, y, rx, ry)), [(f'w{i}a', s.p(x, y), 1.), (f'w{i}b', s.p(x, y), 1.), KH(s)]) for i, (x, y, rx, ry) in enumerate(banh)]
    xich = [_xich(s, than, 'x0', [(121, 196), (123, 214), (134, 229), (150, 237)], 8, (149, 208)), _xich(s, than, 'x1', [(152, 240), (180, 242), (230, 239), (278, 236)], 5), _xich(s, than, 'x2', [(278, 236), (298, 224), (309, 204), (310, 186)], 6, (283, 207)),
            _xich(s, than, 'x3', [(38, 196), (45, 218), (59, 232), (78, 236)], 7, (66, 208))]
    kh = [(f'k{i}', khoi(s, 243, 62, 15, i + 1), [(f'k{i}', s.p(243, 62), 1.), KH(s)]) for i in range(3)] + [(f'k{i}', khoi(s, 274, 68, 16, i + 11, (120, 112, 108)), [(f'k{i}', s.p(274, 68), 1.), KH(s)]) for i in range(3, 6)]
    xuat('xetang', kh + [('than', than, [KH(s)])] + lb + xich + [('thap', thap, [('thap', s.p(170, 128), 1.), KH(s)])] + dia +
         [('nong', nong, [('g0', s.p(124, 104), 1.), ('thap', s.p(170, 128), 1.), KH(s)]), ('c0', chop(s, 22, 97, 30), [('c0', s.p(34, 98), 1.), ('g0', s.p(124, 104), 1.), ('thap', s.p(170, 128), 1.), KH(s)])])

# ---------- Hac Long Chien Xa ----------
def xeden():
    im = doc('chuga/xe/trum-xe-den.webp'); im[860:950, 850:960, 3] = 0   # dau sao Gemini
    s = G(im, (30, 125, 985, 885), .86, lat=1, le=44)
    im = s.im
    banh = [(146, 557, 17, 22), (195, 595, 17, 21), (248, 632, 17, 21), (309, 675, 15, 19), (410, 737, 20, 25), (471, 781, 18, 22), (541, 826, 20, 23), (601, 832, 15, 19)]
    xich = [_xich(s, im, 'x0', [(390, 737), (428, 800), (478, 838), (527, 860), (590, 866)], 7), _xich(s, im, 'x1', [(590, 866), (636, 857), (669, 828), (684, 790)], 13, (605, 800)),
            _xich(s, im, 'x2', [(608, 758), (636, 744), (668, 760), (690, 798)], 15, (622, 815)), _xich(s, im, 'x3', [(68, 462), (86, 525), (134, 580), (196, 636), (252, 675), (312, 705)], 7),
            _xich(s, im, 'x4', [(893, 566), (938, 572), (962, 604), (958, 640), (930, 668), (890, 690)], 14, (905, 625))]
    lb = [(f'w{i}', phu(im, s.e(x, y, rx, ry, 1.2)), [(f'w{i}a', s.p(x, y), 1.), (f'w{i}b', s.p(x, y), 1.), KH(s)]) for i, (x, y, rx, ry) in enumerate(banh)]
    # ham rong (ham duoi) va bon sung
    than, ham = tach(im, s.P([(684, 716), (722, 724), (770, 742), (830, 730), (866, 772), (836, 792), (780, 768), (722, 756), (690, 740)]), 1.)
    than, chinh = tach(than, s.P([(566, 398), (626, 400), (680, 436), (780, 500), (830, 506), (878, 540), (874, 566), (842, 592), (800, 584), (768, 545), (700, 520), (600, 470), (560, 425)]), 1.)
    than, s1 = tach(than, s.P([(322, 408), (352, 402), (392, 432), (442, 466), (436, 496), (410, 494), (370, 468), (326, 448)]), 1.)
    than, s2 = tach(than, s.P([(574, 274), (636, 296), (690, 326), (686, 356), (662, 352), (630, 334), (578, 300)]), 1.)
    than, s3 = tach(than, s.P([(300, 608), (344, 606), (372, 642), (424, 678), (418, 700), (394, 698), (350, 672), (300, 658)]), 1.)
    thap = s.m([(300, 330), (380, 290), (470, 262), (590, 290), (690, 370), (700, 440), (640, 500), (560, 512), (420, 500), (310, 420)], 14)
    gun = [('g0', chinh, (600, 420), (868, 568), 40), ('g1', s1, (350, 428), (436, 484), 20), ('g2', s2, (590, 292), (686, 345), 20), ('g3', s3, (326, 632), (418, 690), 20)]
    sung = [(t, m, [(t, s.p(*g), 1.)] + ([('thap', s.p(480, 420), 1.)] if t != 'g3' else []) + [KH(s)]) for t, m, g, *_ in gun]
    chp = [(f'c{i}', chop(s, dau[0] + 6, dau[1] + 5, r, (120, 190, 255)), [(f'c{i}', s.p(*dau), 1.), (t, s.p(*g), 1.)] + ([('thap', s.p(480, 420), 1.)] if t != 'g3' else []) + [KH(s)]) for i, (t, _, g, dau, r) in enumerate(gun)]
    kh = [(f'k{i}', khoi(s, x, y, 30, i + 21, (112, 104, 104), .6), [(f'k{i}', s.p(x, y), 1.), KH(s)]) for i, (x, y) in enumerate([(110, 262), (110, 262), (110, 262), (404, 160), (404, 160), (404, 160)])]
    xuat('xeden', [('than', than, [('thap', s.p(480, 420), thap), KH(s)])] + lb + xich + [('ham', ham, [('ham', s.p(690, 722), 1.), KH(s)])] + sung + kh + chp)

# ---------- Tiem Kich Bao Lua ----------
def tiemkich():
    im = doc('chuga/xe/mb-tiem-kich.webp'); im[855:955, 855:955, 3] = 0
    s = G(im, (50, 155, 915, 925), .86, lat=1, le=80)
    im = s.im; goc = 40   # huong phut sau khi lat: xuong-phai
    ong = [(158, 672, 125, 24), (300, 782, 135, 26), (572, 692, 100, 19), (292, 468, 80, 13)]
    nho = [(166, 393, 60, 10), (226, 424, 60, 10), (652, 752, 70, 12), (708, 814, 70, 12)]   # ong phu duoi canh
    lua = [(f'f{i}', hoa(s, x, y, goc, d, r), lua3(f'f{i}', s.p(x, y)) + [KH(s)]) for i, (x, y, d, r) in enumerate(ong)]
    lua2 = [(f'f{i + 4}', hoa(s, x, y, goc, d, r, ((60, 140, 255), (140, 215, 255), (240, 252, 255))), lua3(f'f{i + 4}', s.p(x, y)) + [KH(s)]) for i, (x, y, d, r) in enumerate(nho)]
    # canh xa, canh gan, duoi ngang va duoi dung la cac mat dieu khien
    canhxa = s.m([(40, 300), (175, 240), (330, 280), (340, 420), (200, 445), (60, 345)], 18); canhgan = s.m([(620, 660), (770, 540), (870, 700), (915, 800), (820, 930), (730, 830)], 18)
    duoi1 = s.m([(40, 590), (60, 545), (180, 535), (200, 620), (100, 625)], 8); duoi2 = s.m([(380, 800), (420, 720), (490, 730), (505, 870), (445, 905)], 8)
    dung1 = s.m([(135, 465), (200, 432), (305, 495), (270, 540), (190, 585)], 5); dung2 = s.m([(362, 715), (390, 640), (440, 605), (490, 630), (440, 690)], 5)
    khop = [('canh1', s.p(330, 380), canhxa), ('canh2', s.p(680, 570), canhgan), ('e1', s.p(190, 600), duoi1), ('e2', s.p(440, 730), duoi2), ('v1', s.p(240, 545), dung1), ('v2', s.p(420, 665), dung2), KH(s)]
    sung = [(730, 212, 706, 222), (876, 292, 850, 312), (848, 393, 820, 412), (352, 250, 320, 274), (884, 640, 858, 668)]
    chp = [(f'c{i}', chop(s, x + 6, y - 5, 19), [(f'c{i}', s.p(x, y), 1.), KH(s)]) for i, (x, y, _, _) in enumerate(sung)]
    den = [(f'n{i}', chop(s, x, y, r, m), [(f'n{i}', s.p(x, y), 1.), ('canh1' if i == 0 else 'canh2', s.p(330, 380) if i == 0 else s.p(680, 570), 1.), KH(s)]) for i, (x, y, r, m) in enumerate([(82, 318, 17, (255, 70, 60)), (862, 858, 19, (70, 255, 140))])]
    xuat('tiemkich', [('than', im, khop)] + lua2 + lua + chp + den)

# ---------- Phao Dai Bay ----------
def phaodai():
    s = G(doc('chuga/phao-dai-bay.webp'), None, 1.2, lat=1, le=50)
    im = s.im
    cq = [(431, 72, 45), (471, 137, 53), (511, 233, 52), (511, 463, 52), (470, 561, 49), (431, 628, 35)]   # (x tam, y tam, ban kinh canh)
    la = []
    for x, y, r in cq:
        m = np.maximum(s.m([(x - 10, y - r - 3), (x + 9, y - r - 3), (x + 9, y - 7), (x - 10, y - 7)], .8), s.m([(x - 10, y + 7), (x + 9, y + 7), (x + 9, y + r + 3), (x - 10, y + r + 3)], .8))
        la.append(phu(im, s.m([(x - 10, y - r - 3), (x + 9, y - r - 3), (x + 9, y - 5), (x - 10, y - 5)], .8))); im = bo(im, m)
    la = [la[i] for i in range(len(cq))]
    # ba la lech pha 120 do, moi la la nua tren cua canh quat goc: co theo cos(goc) la quay that quanh truc dong co.
    # Moi canh mot lop rieng (hop nho) de tam hinh khong phinh
    q3 = [(f'q{i}{j}', la[i], [(f'p{i}{j}', s.p(x, y), 1.), KH(s)]) for i, (x, y, r) in enumerate(cq) for j in range(3)]
    mo_ = []
    for i, (x, y, r) in enumerate(cq):
        e = s.e(x, y, 8, r, 2.5); mo_.append((f'mo{i}', np.dstack([np.full((s.h, s.w, 3), 205, np.float32), e * 62]), [KH(s)]))
    # thap sung: ong nong (chua lat: chia ra phia trai hoac phai)
    thap = [((275, 347), [(208, 332), (262, 332), (262, 363), (208, 363)]), ((325, 348), [(313, 338), (347, 338), (347, 359), (313, 359)]), ((461, 349), [(466, 336), (504, 336), (504, 362), (466, 362)]), ((524, 348), [(525, 334), (562, 334), (562, 362), (525, 362)])]
    nho = [((184, 306), [(164, 283), (180, 281), (196, 303), (184, 310)]), ((247, 299), [(221, 276), (238, 271), (258, 295), (244, 303)]), ((184, 390), [(166, 413), (182, 416), (197, 392), (184, 385)]), ((245, 396), [(226, 420), (240, 428), (259, 401), (246, 392)]),
           ((562, 303), [(558, 298), (570, 282), (585, 286), (570, 308)]), ((562, 393), [(558, 397), (571, 390), (585, 408), (570, 414)])]
    lt = []
    for i, (c, da) in enumerate(thap + nho):
        m = s.m(da, .8); lt.append((f't{i}', phu(im, m), [(f't{i}', s.p(*c), 1.), KH(s)]))
        if i < 4: im, _ = tach(im, s.P(da), .8)
        else: im = bo(im, m)
    ong = [(274, 136), (279, 235), (279, 462), (274, 560)]   # dau sau vo dong co
    lua = [(f'f{i}', hoa(s, x + 3, y, 0, 62, 8.5), lua3(f'f{i}', s.p(x + 3, y)) + [KH(s)]) for i, (x, y) in enumerate(ong)]
    # hinh da lat nen "ra phia sau" la sang phai: goc 0
    ta = s.m([(30, 220), (105, 215), (125, 330), (35, 335)], 6); tb = s.m([(30, 362), (125, 366), (105, 478), (30, 478)], 6)
    ca = s.m([(270, -10), (400, -10), (470, 270), (300, 285)], 40); cb = s.m([(300, 410), (470, 425), (400, 710), (270, 710)], 40)
    khop = [('e1', s.p(80, 325), ta), ('e2', s.p(80, 372), tb), ('canh1', s.p(360, 300), ca), ('canh2', s.p(360, 400), cb), KH(s)]
    chp = [(f'c{i}', chop(s, x, y, 15), [(f'c{i}', s.p(x, y), 1.), (f't{i}', s.p(*thap[i][0]), 1.), KH(s)]) for i, (x, y) in enumerate([(205, 348), (349, 348), (507, 348), (565, 348)])]
    xuat('phaodai', [('than', im, khop)] + lua + mo_ + q3 + lt + chp)

if __name__ == '__main__':
    for t in sys.argv[1:] or ['tauxanh', 'tauxanh2', 'xetang', 'xeden', 'tiemkich', 'phaodai']: globals()[t]()
