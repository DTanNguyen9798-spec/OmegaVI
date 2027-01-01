# Dung "luoi xuong" cho boss WebGL: moi boss MOT tam hinh (webp) + mot tep json (luoi tam giac, trong so tung khop).
# May nguoi choi bien dang luoi o dung nhip man hinh, nen so khung khong gioi han va khong ton bo nho cho dai khung.
# Chay: GOC=<kho>/assets/generated python3 boss_luoi.py [ten...]   -> luoi/luoi-<ten>.webp, luoi/luoi-<ten>.json
# Toa do cac da giac la toa do tren HINH GOC (px). xem() ve trong so chong len hinh de soi.
import os, sys, json, base64
import cv2, numpy as np
from PIL import Image
A = os.environ.get('GOC', os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RA = os.environ.get('RA', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'luoi'))
BUOC = 24  # canh o luoi, px hinh goc

def doc(f): return np.array(Image.open(os.path.join(A, f)).convert('RGBA')).astype(np.float32)
def mem(h, w, ds, mo):
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32(ds)], 255); m = m.astype(np.float32) / 255
    return cv2.GaussianBlur(m, (0, 0), mo) if mo else m
def doan(h, w, a, b, doc_=0):
    """thang 0..1 tu a toi b theo ngang (doc_=1: theo doc)"""
    g = np.clip((np.arange(h if doc_ else w, dtype=np.float32) - a) / (b - a), 0, 1); g = g * g * (3 - 2 * g)
    return np.repeat(g[:, None], w, 1) if doc_ else np.repeat(g[None], h, 0)
def theo_duong(h, w, ds, r, mu=1.):
    """trong so tang dan doc mot duong xuong (can den, duoi cuon): 0 o goc, 1 o ngon, chi trong ban kinh r"""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); P = np.float32(ds); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; tot = np.full((h, w), 1e9, np.float32); S = np.zeros((h, w), np.float32)
    for i in range(len(P) - 1):
        e = P[i + 1] - P[i]; u = np.clip(((xx - P[i][0]) * e[0] + (yy - P[i][1]) * e[1]) / (e @ e), 0, 1); d = np.hypot(xx - P[i][0] - u * e[0], yy - P[i][1] - u * e[1]); m = d < tot; tot[m] = d[m]; S[m] = (L[i] + u * L[i + 1] - u * L[i])[m]
    return (S / L[-1]) ** mu * np.clip((r - tot) / (r * .35), 0, 1)

def tach(im, ds, mo=1.2, bu=5, day=None):
    """cat mot manh ra lop rieng; than: hinh con lai da va lo (inpaint) de khi manh xoay khong ho nen. day: da giac phan than that nam duoi manh (vd duong bung ca)"""
    h, w = im.shape[:2]; m = mem(h, w, ds, mo); manh = im.copy(); manh[..., 3] *= m
    lo = cv2.dilate((m > .3).astype(np.uint8), np.ones((3, 3), np.uint8)); trong = cv2.morphologyEx(((im[..., 3] > 120) & (lo == 0)).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(2, (61, 61)))
    if day is not None:
        nen = mem(h, w, day, 0) > 0; lo = np.where(nen, lo, cv2.dilate(lo, np.ones((17, 17), np.uint8)) * (cv2.dilate(nen.astype(np.uint8), np.ones((5, 5), np.uint8)) == 0)).astype(np.uint8); trong = nen & (lo > 0)
    than = im.copy(); k = 4; biet = ((im[..., 3] > 200) & (lo == 0)).astype(np.uint8); nho = cv2.resize(im[..., :3].clip(0, 255).astype(np.uint8), (w // k, h // k), interpolation=cv2.INTER_AREA); bn = cv2.erode(cv2.resize(biet, (w // k, h // k), interpolation=cv2.INTER_NEAREST), np.ones((3, 3), np.uint8))
    rgb = cv2.resize(cv2.inpaint(nho, (1 - bn).astype(np.uint8), 8, cv2.INPAINT_TELEA), (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    than[..., :3] = np.where(lo[..., None] > 0, rgb * .62, than[..., :3]); than[..., 3] = np.where(lo > 0, cv2.GaussianBlur(trong.astype(np.float32), (0, 0), 2) * 255, than[..., 3])
    return than, manh

def xuat(ten, lop, chat=86, sao=None, buoc=None):
    """lop: [(ten, hinh, [(khop, tam, trong so | so[, duong xuong cho phep D])])] theo thu tu ve. Moi khop la mot phep: xoay quanh tam hoac song; luong chuyen dong nam o boss-gl.js (CU[ten])"""
    os.makedirs(RA, exist_ok=True); H, W = lop[0][1].shape[:2]; hop = []
    for _, im, _ in lop:
        ys, xs = np.where(im[..., 3] > 8); hop.append((max(0, xs.min() - 6), max(0, ys.min() - 6), min(W, xs.max() + 7), min(H, ys.max() + 7)))
    # xep cac lop vao mot tam: lop than tren cung, cac manh xep hang o duoi
    x = y = hang = 0; cho = []; rong = max(c - a for a, _, c, _ in hop)
    for i, (a, b, c, d) in enumerate(hop):
        if i and x + c - a > rong: x = 0; y += hang + 4; hang = 0
        cho.append((x, y)); hang = max(hang, d - b); x += c - a + 4
    T = np.zeros((int(y + hang), int(rong), 4), np.float32); ra = dict(ten=ten, w=W, h=H, lop=[])
    for (ten_l, im, khop), (a, b, c, d), (x, y) in zip(lop, hop, cho):
        T[y:y + d - b, x:x + c - a] = im[b:d, a:c]
        nx, ny = max(1, round((c - a) / (buoc or BUOC))), max(1, round((d - b) / (buoc or BUOC))); X, Y = np.linspace(a, c, nx + 1), np.linspace(b, d, ny + 1)
        co = cv2.dilate((im[..., 3] > 6).astype(np.uint8), np.ones((5, 5), np.uint8)); so = -np.ones((ny + 1, nx + 1), int); dinh = []; tg = []
        for j in range(ny):
            for i in range(nx):
                if not co[int(Y[j]):int(Y[j + 1]) + 1, int(X[i]):int(X[i + 1]) + 1].any(): continue
                for v, u in ((j, i), (j, i + 1), (j + 1, i), (j + 1, i + 1)):
                    if so[v, u] < 0: so[v, u] = len(dinh); dinh.append((X[u], Y[v]))
                tg += [so[j, i], so[j, i + 1], so[j + 1, i], so[j, i + 1], so[j + 1, i + 1], so[j + 1, i]]
        D = np.array(dinh); ix, iy = D[:, 0].clip(0, W - 1).astype(int), D[:, 1].clip(0, H - 1).astype(int); K = []
        for k, tam, m, *xuong in khop:
            w = np.full(len(D), m * 255.) if np.isscalar(m) else m[iy, ix] * 255; chon = np.where(w > 2)[0]
            if len(chon): K.append(dict(k=k, tam=[round(float(v), 1) for v in tam], i=base64.b64encode(chon.astype('<u2').tobytes()).decode(), w=base64.b64encode(w[chon].round().clip(0, 255).astype(np.uint8).tobytes()).decode(), **(dict(c=[[round(float(v), 1) for v in p] for p in xuong[0]]) if xuong else {})))
        ra['lop'].append(dict(ten=ten_l, lech=[int(x - a), int(y - b)], d=base64.b64encode((D * 8).round().astype('<u2').tobytes()).decode(), t=base64.b64encode(np.array(tg, '<u2').tobytes()).decode(), khop=K))
    ra['tw'], ra['th'] = T.shape[1], T.shape[0]
    Image.fromarray(T.clip(0, 255).round().astype(np.uint8)).save(f'{RA}/luoi-{ten}.webp', quality=chat, method=6, alpha_quality=92); json.dump(ra, open(f'{RA}/luoi-{ten}.json', 'w'), separators=(',', ':'))
    nd = sum(len(base64.b64decode(l['d'])) // 4 for l in ra['lop']); print(f"{ten}: tam {ra['tw']}x{ra['th']} = {ra['tw'] * ra['th'] * 4 / 1e6:.1f} MB giai ma, webp {os.path.getsize(f'{RA}/luoi-{ten}.webp') // 1024} KB, json {os.path.getsize(f'{RA}/luoi-{ten}.json') // 1024} KB, {nd} dinh, {len(ra['lop'])} lop")

def xoa_sao(im):  # dau sao Gemini goc phai duoi
    im = im.copy(); im[860:950, 860:950, 3] = 0; return im

def canhatang():
    im = doc('chuga/ca-nha-tang.webp'); im = np.pad(im, ((70, 90), (30, 40), (0, 0))); h, w = im.shape[:2]; P = lambda ds: [(x + 30, y + 70) for x, y in ds]; p = lambda x, y: (x + 30, y + 70); M = lambda ds, mo: mem(h, w, P(ds), mo)
    than = doan(h, w, 420, 1200); dau = 1 - doan(h, w, 250, 620)
    thanim, vay = tach(im, P([(497, 408), (540, 396), (600, 425), (660, 470), (745, 560), (742, 587), (660, 585), (600, 562), (555, 520), (520, 465)]), 1.5, day=P([(480, 400), (640, 400), (700, 474), (600, 490), (490, 486)]))
    chung = [('duoi', p(985, 215), M([(975, 205), (890, 10), (1240, 10), (1240, 260), (1040, 225)], 16)), ('than', p(600, 300), than), ('dau', p(560, 320), dau)]
    xuat('canhatang', [('than', thanim, [('lua', p(600, 150), M([(520, 30), (870, 20), (870, 180), (700, 165), (600, 175)], 14)), ('nuoc', p(980, 350), M([(880, 330), (1100, 230), (1130, 300), (980, 410), (860, 420)], 14)), ('vay2', p(420, 480), M([(362, 476), (470, 480), (490, 600), (360, 590)], 7)), ('ham', p(400, 388), M([(60, 372), (360, 384), (430, 420), (380, 460), (220, 440), (80, 412)], 9))] + chung),
        ('vay', vay, [('vay', p(545, 420), doan(h, w, 470, 600, 1) * .25 + .75)] + chung)])
def nganho():
    im = doc('chuga/linh/ngan-ho.webp'); im = np.pad(im, ((40, 20), (70, 50), (0, 0))); h, w = im.shape[:2]; P = lambda ds: [(x + 70, y + 40) for x, y in ds]; p = lambda x, y: (x + 70, y + 40); M = lambda ds, mo: mem(h, w, P(ds), mo)
    xuong = [(200, 712), (140, 722), (80, 712), (46, 670), (40, 620), (66, 568), (92, 530), (90, 485)]
    thanim, duoi = tach(im, P([(0, 440), (140, 440), (150, 560), (100, 640), (100, 680), (170, 690), (178, 760), (60, 770), (0, 700)]), 2); D = lambda mu: theo_duong(h, w, P(xuong), 70, mu)
    dau = M([(170, 40), (530, 40), (725, 90), (710, 330), (580, 430), (470, 520), (230, 520)], 34); vai = M([(560, 560), (760, 480), (920, 480), (900, 720), (650, 680)], 40)
    chung = [('vai', p(740, 620), vai)]
    xuat('nganho', [('duoi', duoi, [('d3', p(66, 568), (D(1) > .62) * D(3)), ('d2', p(46, 670), D(2)), ('d1', p(190, 715), D(.7))]), ('than', thanim, [('tai', p(630, 165), M([(590, 95), (725, 100), (725, 190), (640, 185)], 9)), ('ham', p(430, 318), M([(245, 325), (330, 330), (390, 285), (430, 340), (430, 415), (370, 440), (350, 500), (240, 500)], 9)), ('long', p(620, 300), M([(560, 170), (760, 190), (800, 420), (700, 520), (480, 540), (460, 440), (580, 360)], 24)),
        ('c1', p(620, 680), M([(470, 740), (600, 640), (720, 680), (790, 890), (790, 1010), (580, 1010), (480, 880)], 26)), ('c2', p(820, 720), M([(745, 760), (890, 680), (930, 880), (900, 930), (735, 930)], 20)), ('c3', p(270, 715), M([(90, 760), (210, 690), (330, 720), (340, 850), (210, 940), (80, 970)], 24)), ('set', p(900, 600), M([(860, 250), (1000, 300), (1000, 900), (880, 860), (920, 520)], 16)), ('dau', p(650, 330), dau)] + chung)])
def mapmay():
    im = doc('chuga/ca/map-may-to.webp')[150:870, 20:]; h, w = im.shape[:2]; P = lambda ds: [(x - 20, y - 150) for x, y in ds]; p = lambda x, y: (x - 20, y - 150); M = lambda ds, mo: mem(h, w, P(ds), mo)
    thanim, vay = tach(im, P([(470, 655), (500, 618), (570, 615), (632, 640), (752, 790), (735, 800), (640, 780), (540, 720)]), 1.3, day=P([(440, 600), (620, 600), (632, 640), (560, 672), (490, 698), (440, 700)]))
    chung = [('duoi', p(835, 498), M([(800, 470), (900, 230), (1020, 230), (1000, 700), (900, 700), (800, 540)], 14)), ('than', p(560, 480), doan(h, w, 380, 860)), ('dau', p(470, 500), 1 - doan(h, w, 220, 520))]
    xuat('mapmay', [('than', thanim, [('vay2', p(300, 700), M([(240, 698), (370, 700), (330, 820), (230, 830)], 7)), ('lung', p(510, 350), M([(400, 352), (500, 190), (630, 180), (600, 372)], 9)), ('ham', p(395, 590), M([(165, 606), (300, 618), (400, 560), (470, 640), (430, 710), (260, 712), (160, 665)], 12))] + chung), ('vay', vay, [('vay', p(505, 628), 1.)] + chung)])
def longden():
    im = doc('chuga/ca/long-den-to.webp')[130:880, 20:]; h, w = im.shape[:2]; P = lambda ds: [(x - 20, y - 130) for x, y in ds]; p = lambda x, y: (x - 20, y - 130); M = lambda ds, mo: mem(h, w, P(ds), mo)
    thanim, vay = tach(im, P([(598, 600), (640, 575), (745, 515), (775, 545), (785, 610), (740, 690), (700, 690), (640, 640), (612, 640)]), 1.3, day=P([(580, 560), (745, 500), (745, 590), (700, 690), (640, 730), (590, 700)]))
    chung = [('duoi', p(775, 530), M([(770, 470), (900, 340), (1000, 360), (1000, 640), (900, 640), (770, 580)], 14)), ('than', p(560, 520), doan(h, w, 480, 940)), ('tho', p(480, 600), M([(330, 340), (700, 360), (760, 560), (640, 760), (440, 830), (260, 760), (300, 500)], 50))]
    den = theo_duong(h, w, P([(385, 380), (372, 330), (345, 265), (300, 218), (250, 200), (200, 215), (165, 260), (157, 300), (155, 480)]), 75, 1.3); den *= 1 - M([(300, 390), (440, 340), (470, 420), (300, 480)], 4)
    xuat('longden', [('than', thanim, [('ngoc', p(157, 292), M([(60, 288), (250, 288), (250, 540), (60, 540)], 5)), ('can', p(385, 372), den), ('lung', p(620, 330), M([(440, 322), (500, 150), (700, 220), (830, 330), (800, 430), (640, 340)], 12)), ('vay2', p(690, 690), M([(690, 660), (800, 640), (830, 780), (760, 790), (670, 710)], 8)), ('ham', p(500, 640), M([(195, 540), (262, 560), (280, 640), (440, 640), (520, 690), (560, 740), (440, 830), (250, 770), (190, 680)], 12))] + chung), ('vay', vay, [('vay', p(620, 605), 1.)] + chung)])
def xedo():
    im = xoa_sao(doc('chuga/xe/trum-xe-do.webp'))[190:880, 30:]; h, w = im.shape[:2]; P = lambda ds: [(x - 30, y - 190) for x, y in ds]; p = lambda x, y: (x - 30, y - 190); M = lambda ds, mo: mem(h, w, P(ds), mo)
    xe = P([(72, 560), (110, 515), (215, 430), (400, 370), (520, 430), (500, 560), (330, 640), (190, 640)])
    a, n1 = tach(im, P([(125, 515), (215, 480), (300, 430), (385, 398), (405, 440), (300, 490), (240, 530), (160, 572), (125, 555)]), 1., day=xe); a, n2 = tach(a, P([(205, 570), (300, 520), (400, 485), (470, 455), (492, 486), (400, 540), (310, 575), (240, 622), (208, 612)]), 1., day=xe)
    thap = M([(300, 420), (400, 300), (470, 240), (600, 260), (760, 330), (760, 420), (700, 510), (480, 525), (390, 480)], 5)
    xich = np.maximum(M([(340, 740), (400, 780), (560, 790), (760, 690), (965, 520), (965, 420), (985, 440), (970, 560), (560, 850), (420, 860), (340, 800)], 6), M([(50, 580), (180, 620), (210, 690), (60, 680)], 6))
    than = [('khung', p(520, 620), 1.)]
    xuat('xedo', [('than', a, [('xich', p(600, 750), xich), ('thap', p(560, 440), thap)] + than), ('n1', n1, [('n1', p(390, 420), 1.), ('thap', p(560, 440), 1.)] + than), ('n2', n2, [('n2', p(480, 470), 1.), ('thap', p(560, 440), 1.)] + than)])

if __name__ == '__main__':
    for t in sys.argv[1:] or ['canhatang', 'nganho', 'mapmay', 'longden', 'xedo']: globals()[t]()
