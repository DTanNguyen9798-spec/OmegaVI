# Hinh chu du an gui (assets/generated/chuga/, nhin tu tren, mui sang phai) -> hinh trum cua hai tro ban, CHI DEV. Chay lai: python3 chuga.py   (can numpy, pillow)
#   xich(): anh xe tinh -> <id>.webp (than, khoet cho dai xich) + <id>x.webp (n mat xich lap lai lien mach, moi hang mot ben). Game cuon dai xich DUOI than
#           luc ve (g/luoi.js luXich), nen muot theo khung man hinh va khong phai luu 30 khung. Buoc mat xich do bang tu tuong quan.
#   bay():  anh may bay tinh -> xoa canh quat ve san; game ve canh quay (luCanhQuat).   khung(): bien hu -> to nen che con so in san.
# Xe, may bay sau: them mot loi goi voi toa do diem anh cua anh do. So lieu ghi vao xe.json; chep dong LU_ANH, LU_XE in ra vao g/luoi.js (test/xeban.test.js so hai noi).
# Khong dung toi anh goc trong chuga/.
import os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(N); G = os.path.join(A, 'chuga')
J = os.path.join(N, 'xe.json')

def bong(im, noi):
    a = im.getchannel('A').filter(ImageFilter.GaussianBlur(5)); b = Image.new('RGBA', im.size, (3, 4, 11, 0)); b.putalpha(a)
    b.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(noi, quality=60, method=6)

def ghi(ten, so):
    d = json.load(open(J)); d[ten] = so; json.dump(d, open(J, 'w'), separators=(',', ':'))
    print(ten, 'LU_ANH', so['anh'], ' LU_XE', {k: v for k, v in so.items() if k != 'anh'})

def buoc(g, x0, x1, y0, y1, tu=10, den=40):
    """buoc mat xich (diem anh, le): khop chuoi song cuc dai cua tu tuong quan theo boi so"""
    s = g[y0:y1, x0:x1]; s = s - s.mean(1, keepdims=True)
    n = min(x1 - x0 - 8, den * 4); r = np.array([1.0] + [np.mean(s[:, :-d] * s[:, d:]) / np.mean(s * s) for d in range(1, n)])
    diem = lambda p: np.mean([np.interp(p * i, np.arange(n), r) for i in range(1, int((n - 1) / p) + 1)])
    ds = np.arange(tu, den, .05); v = np.array([diem(p) for p in ds]); i = int(np.argmax(v > v.max() * .7)) # hai, ba mat cung khop: lay buoc ngan nhat
    return float(ds[i + int(np.argmax(v[i:i + 40]))])

def xich(tep, vung, ten, rong, lo, mau, so, che=(), mat=7, to=2, cao_than=None):
    """lo: [x0,y0,x1,y1,hang] cho dai xich lo ra; mau: moi hang [x giua khe dau, y0, y1] doan xich sach; che: da giac nam de len xich (can cau) giu lai
    cao_than: than xe chi nam trong chung nay hang tren (duoi do con dau sao nho o goc anh: giu nguyen trong hinh, chi khong tinh vao tam va bong)"""
    im = Image.open(os.path.join(G, tep)).convert('RGBA')
    W, H = im.size; u = rong / W; ct = cao_than or H; t = np.array(im).astype(float); g = t[..., :3].mean(2)
    P = float(np.mean([buoc(g, int(x), int(x + mat * 17), y0, y1) for x, y0, y1 in mau])); print(ten, 'buoc mat xich', round(P, 2))
    cao = mau[0][2] - mau[0][1]; day = Image.new('RGB', (round(P * mat * to), cao * to * len(mau)))
    for j, (x, y0, y1) in enumerate(mau): day.paste(im.convert('RGB').resize((day.width, cao * to), Image.BICUBIC, (x, y0, x + P * mat, y1)), (0, j * cao * to))
    day.save(os.path.join(A, vung, 'lop', ten + 'x.webp'), quality=88, method=6)
    S = 4; m = Image.new('L', (W * S, H * S), 0); d = ImageDraw.Draw(m)
    for x0, y0, x1, y1, _ in lo: d.rectangle([x0 * S, y0 * S, x1 * S, y1 * S], fill=255)
    for c in che:
        if len(c) == 3: d.ellipse([(c[0] - c[2]) * S, (c[1] - c[2]) * S, (c[0] + c[2]) * S, (c[1] + c[2]) * S], fill=0)
        else: d.polygon([(x * S, y * S) for x, y in c], fill=0)
    m = np.array(m.resize((W, H), Image.BOX)).astype(float) / 255
    toi = np.zeros((H, W)); xs = np.arange(W)
    for x0, y0, x1, y1, _ in lo: # hai dau dai xich khuat dan xuong gam
        v = np.clip(1 - np.minimum(xs - x0, x1 - xs) / 16, 0, 1) * .62; toi[int(y0) - 1:int(y1) + 2, int(x0):int(x1) + 1] = v[int(x0):int(x1) + 1]
    a = t[..., 3] / 255 * (1 - m) + toi * m; mau_ = t[..., :3] * ((t[..., 3] / 255 * (1 - m)) / np.maximum(a, 1e-6))[..., None]
    than = Image.fromarray(np.dstack([mau_, a * 255]).round().clip(0, 255).astype(np.uint8))
    than.save(os.path.join(A, vung, 'lop', ten + '.webp'), quality=90, method=6); sm = np.array(im); sm[ct:, :, 3] = 0; bong(Image.fromarray(sm), os.path.join(A, vung, 'lop', ten + 'b.webp'))
    r = lambda v: round(v, 2); X, Y = -rong / 2, -ct * u / 2
    ghi(ten, {**so, 'xi': [r(P * u), mat, [[r(X + x0 * u), r(Y + y0 * u), r((x1 - x0) * u), r((y1 - y0) * u), h] for x0, y0, x1, y1, h in lo]], 'anh': [1, 1, r(X), r(Y), rong, r(H * u)]})

def bay(tep, vung, ten, rong, quat):
    """quat: [x, y tam truc, ban kinh, so canh]; xoa canh ve san quanh truc, giu chop truc"""
    im = Image.open(os.path.join(G, tep)).convert('RGBA'); W, H = im.size; u = rong / W; t = np.array(im)
    for x, y, r, _ in quat:
        for d in (-1, 1):
            y0, y1 = sorted((y + d * 7, y + d * (r + 5))); t[max(0, int(y0)):int(y1) + 1, int(x - 8):int(x + 16), 3] = 0
    im = Image.fromarray(t); im.save(os.path.join(A, vung, 'lop', ten + '.webp'), quality=90, method=6); bong(im, os.path.join(A, vung, 'lop', ten + 'b.webp'))
    r2 = lambda v: round(v, 2); X, Y = -rong / 2, -H * u / 2 # truc y cua LU_XE huong len
    ghi(ten, {'q': [[r2(X + x * u), r2(-(Y + y * u)), r2(r * u), n] for x, y, r, n in quat], 'anh': [1, 1, r2(X), r2(Y), rong, r2(H * u)]})

def khung(tep, ra, o):
    """to nen bien hu len con so in san: noi mau hai mep trai phai cua tung hang diem anh, them hat vai nhe"""
    im = Image.open(os.path.join(G, tep)).convert('RGBA'); t = np.array(im).astype(float); x0, y0, x1, y1 = o
    a = t[y0:y1, x0 - 14:x0, :3].mean(1); b = t[y0:y1, x1:x1 + 14, :3].mean(1); k = np.ones(9) / 9
    a, b = [np.stack([np.convolve(np.pad(v[:, c], 4, 'edge'), k, 'valid') for c in range(3)], 1) for v in (a, b)]
    s = np.linspace(0, 1, x1 - x0)[None, :, None]; hat = np.random.default_rng(1).normal(0, 2.2, (y1 - y0, x1 - x0, 1))
    t[y0:y1, x0:x1, :3] = a[:, None] * (1 - s) + b[:, None] * s + hat
    Image.fromarray(t.round().clip(0, 255).astype(np.uint8)).save(ra, quality=90, method=6)

def xoa_chu(t, o):
    """xoa chu sang trong o [x0,y0,x1,y1]: diem sang hon nen quanh no thi lan mau tu cac diem ben canh vao"""
    x0, y0, x1, y1 = o; l = 12; v = t[y0 - l:y1 + l, x0 - l:x1 + l, :3].copy(); g = v[..., 1]
    nen = np.percentile(g[l:-l, l:-l], 30); m = np.zeros(g.shape, bool); m[l:-l, l:-l] = g[l:-l, l:-l] > nen + 14
    m = np.array(Image.fromarray(m.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(7))) > 0
    m[:l] = m[-l:] = m[:, :l] = m[:, -l:] = False
    v[m] = np.median(v[~m], 0)
    for _ in range(400):
        tb = (np.roll(v, 1, 0) + np.roll(v, -1, 0) + np.roll(v, 1, 1) + np.roll(v, -1, 1)) / 4; v[m] = tb[m]
    t[y0 - l:y1 + l, x0 - l:x1 + l, :3] = v

def linh_tho():
    """hai anh trong chuga/linh co so in san (dau sao o goc da xoa tren anh): khung JACKPOT (game ve so that len), ban ni Den/Do (bo ti le in san, khac luat game)"""
    R = os.path.join(os.path.dirname(os.path.dirname(A)), 'dev/chuga'); ra = os.path.join(R, 'khung-jackpot.webp')
    khung('linh/khung-jackpot.webp', ra, (366, 360, 978, 490))
    Image.open(ra).crop((70, 132, 1278, 592)).save(ra, quality=90, method=6)
    t = np.array(Image.open(os.path.join(G, 'linh/ban-ni.webp')).convert('RGBA')).astype(float)
    for o in [(219, 321, 273, 345), (1081, 321, 1133, 345), (475, 373, 537, 394), (643, 373, 712, 394), (821, 373, 884, 394),
              (419, 500, 503, 526), (562, 500, 646, 526), (719, 500, 793, 526), (862, 500, 938, 526), (704, 497, 726, 517), (848, 497, 868, 517)]:
        xoa_chu(t, o)
    Image.fromarray(t.round().clip(0, 255).astype(np.uint8)).crop((0, 155, 1344, 660)).save(os.path.join(R, 'ban-ni.webp'), quality=90, method=6)

# ---------- hinh chu du an gui 31/12 (chuga/xe/): da tach nen san (kenh alpha), chi cat, co lai; dau sao nho o goc anh giu nguyen ----------
def mo(ten):
    return Image.open(os.path.join(G, 'xe', ten + '.webp')).convert('RGBA')

def co_lai(im, k):  # thu nho theo ti le, nhan san alpha de vien khong lem mau nen
    return im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA')

SAO = (874, 874, 934, 934)  # o chua dau sao o anh vuong 1024

def chu_ky(s, tu, den):
    """buoc mat xich (diem anh): do tre co tu tuong quan cao nhat trong dai [tu, den], noi suy parabol"""
    s = s - s.mean(1, keepdims=True); v = np.mean(s * s)
    r = np.array([np.mean(s[:, :-d] * s[:, d:]) / v if d else 1.0 for d in range(den + 2)])
    d = tu + int(np.argmax(r[tu:den + 1])); a, b, c = r[d - 1], r[d], r[d + 1]
    return d + (.5 * (a - c) / (a - 2 * b + c) if a - 2 * b + c else 0)

def xe(ten, so_xe, dai, xich_, che, thap, khoi, bui, ho=0):
    """xich_: (y0, y1, x0, x1) dai xich moi ben; (mx, mat, tu, den, do_x0, do_x1): mau va do buoc; che: da giac than xe nam de len xich
    thap: (x truc quay trong anh thap, ti le thap so voi than); ho: ban kinh lo vanh thap can lot toi"""
    im = mo(f'xe{so_xe}-than'); W, H = im.size; t = np.array(im)
    if ho:  # anh goc khoet thung o vanh thap: lot mot dia toi phia duoi de khong nhin xuyen qua xe
        n = Image.new('RGBA', im.size); ImageDraw.Draw(n).ellipse([512 - ho, 512 - ho, 512 + ho, 512 + ho], fill=(26, 22, 18, 255)); im = Image.alpha_composite(n, im); t = np.array(im)
    a = t[..., 3].copy(); a[SAO[1]:SAO[3], SAO[0]:SAO[2]] = 0
    ys, xs = np.where(a > 40); cx = (xs.min() + xs.max() + 1) / 2; u = 102 / (xs.max() + 1 - xs.min())  # don vi (1/100 chieu dai) moi diem anh goc
    nua_x = max(cx - xs.min(), SAO[2] - cx) + 8; nua_y = max(512 - ys.min(), SAO[3] - 512) + 8  # tam khung = tam than, du cho ca dau sao
    k = dai * (2.3 if dai <= 200 else 2.0) / 100 * u
    # dai xich: moi ben mot hang, lap lien mach
    mx, mat, tu, den, d0, d1 = xich_[1]; y0, y1 = xich_[0][0][:2]
    xam = np.array(im)[..., :3].mean(2) * (np.array(im)[..., 3] > 40)
    P = float(np.mean([chu_ky(xam[b0:b1, d0:d1], tu, den) for b0, b1, _, _ in xich_[0]])); print(ten, 'buoc mat xich', round(P, 2))
    cao = round((y1 - y0) * k); rong = round(P * mat * k); day = Image.new('RGBA', (rong, cao * 2))
    for j, (b0, b1, _, _) in enumerate(xich_[0][:2]):  # hang 0 ben tren, 1 ben duoi (luXich chi co hai hang)
        day.paste(im.convert('RGBa').resize((rong, cao), Image.LANCZOS, (mx, b0, mx + P * mat, b1)).convert('RGBA'), (0, j * cao))
    day.save(os.path.join(A, 'thietgiap', 'lop', ten + 'x.webp'), quality=88, method=6)
    S = 2; m = Image.new('L', (W * S, H * S), 0); d = ImageDraw.Draw(m)
    for b0, b1, x0, x1 in xich_[0]: d.rectangle([x0 * S, b0 * S, x1 * S - 1, b1 * S - 1], fill=255)
    for c in che: d.polygon([(x * S, y * S) for x, y in c], fill=0)
    m = np.array(m.resize((W, H), Image.BOX)).astype(float) / 255
    toi = np.zeros((H, W)); w = np.arange(W)
    for b0, b1, x0, x1 in xich_[0]: toi[b0:b1, x0:x1] = (np.clip(1 - np.minimum(w - x0, x1 - w) / 26, 0, 1) * .6)[x0:x1]  # hai dau dai xich khuat dan
    a0 = t[..., 3] / 255; al = a0 * (1 - m) + toi * a0 * m
    mau_ = t[..., :3] * (a0 * (1 - m) / np.maximum(al, 1e-6))[..., None]
    than = Image.fromarray(np.dstack([mau_, al * 255]).round().clip(0, 255).astype(np.uint8))
    hop_ = (round(cx - nua_x), round(512 - nua_y), round(cx + nua_x), round(512 + nua_y))
    co_lai(than.crop(hop_), k).save(os.path.join(A, 'thietgiap', 'lop', ten + '.webp'), quality=90, method=6)
    sm = np.array(im); sm[SAO[1]:SAO[3], SAO[0]:SAO[2], 3] = 0; bong(co_lai(Image.fromarray(sm).crop(hop_), k), os.path.join(A, 'thietgiap', 'lop', ten + 'b.webp'))
    # thap phao: cat vuong quanh truc quay (dau sao cua anh thap trung vi tri dau sao anh than, da giu o do), them bong sat chan thap
    px, s = thap; q = np.array(mo(f'xe{so_xe}-thap')); q[SAO[1]:SAO[3], SAO[0]:SAO[2], 3] = 0
    ys, xs = np.where(q[..., 3] > 8); R = int(max(px - xs.min(), xs.max() - px, 512 - ys.min(), ys.max() - 512)) + 22
    q = Image.fromarray(q).crop((px - R, 512 - R, px + R, 512 + R))
    am = q.getchannel('A').filter(ImageFilter.GaussianBlur(11)).point(lambda v: v * 62 // 100); nen = Image.new('RGBA', q.size, (8, 7, 5, 0)); nen.putalpha(am)
    co_lai(Image.alpha_composite(nen, q), k * s).save(os.path.join(A, 'thietgiap', 'lop', ten + 't.webp'), quality=90, method=6)
    r = lambda v: round(float(v), 2); X, Y = -nua_x * u, -nua_y * u
    ghi(ten, {'s': khoi, 'bui': bui, 't': [[r((512 - cx) * u), 0]], 'tr': r(R * u * s),
              'xi': [r(P * u), mat, [[r((x0 - cx) * u), r((b0 - 512) * u), r((x1 - x0) * u), r((b1 - b0) * u), j % 2] for j, (b0, b1, x0, x1) in enumerate(xich_[0])]],
              'anh': [1, 1, r(X), r(Y), r(2 * nua_x * u), r(2 * nua_y * u)]})

def may_bay(tep, ten, dai, sao, goc=0, canh=(), lua=()):
    """sao: o chua dau sao (giu nguyen o goc); goc: xoay anh cho mui sang phai; canh: [x, y tam truc, ban kinh] canh quat in san, xoa di de game ve quay;
    lua: [x, y, co] mieng xa (diem anh sau khi xoay), game ve lua chap chon"""
    im = mo(tep); W, H = im.size; t = np.array(im); x0, y0, x1, y1 = sao
    dau = im.crop(sao); t[y0:y1, x0:x1, 3] = 0
    for x, y, r in canh:
        for d in (-1, 1):
            a, b = sorted((y + d * 13, y + d * (r + 6))); t[max(0, a):b + 1, x - 8:x + 11, 3] = 0
    than = Image.fromarray(t)
    if goc: than = than.convert('RGBa').rotate(goc, Image.BICUBIC).convert('RGBA')
    a = np.array(than.getchannel('A')); ys, xs = np.where(a > 40)
    cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2; u = 106 / (xs.max() + 1 - xs.min())
    nua_x = max(cx - xs.min(), x1 - cx) + 8; nua_y = max(cy - ys.min(), ys.max() - cy, y1 - cy) + 8
    hop_ = (round(cx - nua_x), round(cy - nua_y), round(cx + nua_x), round(cy + nua_y)); k = dai * (2.3 if dai <= 200 else 2.0) / 100 * u
    bong(co_lai(than.crop(hop_), k), os.path.join(A, 'khongchien', 'lop', ten + 'b.webp'))
    than.alpha_composite(dau, (x0, y0))
    co_lai(than.crop(hop_), k).save(os.path.join(A, 'khongchien', 'lop', ten + '.webp'), quality=90, method=6)
    r2 = lambda v: round(float(v), 2)
    so = {'anh': [1, 1, r2(-nua_x * u), r2(-nua_y * u), r2(2 * nua_x * u), r2(2 * nua_y * u)]}
    if canh: so['q'] = [[r2((x - cx) * u), r2((cy - y) * u), r2(r * u), 3] for x, y, r in canh]
    if lua: so['l'] = [[r2((x - cx) * u), r2((cy - y) * u), r2(r * u)] for x, y, r in lua]
    ghi(ten, so)

def o_sanh(tep):  # o sanh Chien Truong Thep: trum nhin cheo cua chu du an dat tren nen san co
    chu = co_lai(mo(tep), 480 / 1024); chu.save(os.path.join(A, 'thietgiap', 'lop', 'o_chu.webp'), quality=86, method=6)
    nen = Image.open(os.path.join(A, 'thietgiap', 'lop', 'o_canh.webp')).convert('RGBA').resize((480, 480), Image.LANCZOS); nen.alpha_composite(chu)
    nen.convert('RGB').resize((360, 360), Image.LANCZOS).save(os.path.join(A, 'sanh', 'lop', 'o_thietgiap.webp'), quality=80, method=6)

def hai_ben(y0, y1, z0, z1, x0, x1): return [(y0, y1, x0, x1), (z0, z1, x0, x1)]

def chu_du_an():
    # xe1 xanh o liu mot nong -> tang hang nhe
    xe('btangnhe', 1, 130, (hai_ben(298, 320, 706, 728, 110, 912), (180, 8, 12, 40, 150, 880)), (), (400, .84),
       [[-50, 9]], [[-46, 24], [-46, -24]])
    # xe3 ran ri xanh -> tang chu luc (xich chi lo nua truoc)
    xe('btangchu', 3, 165, (hai_ben(279, 306, 719, 746, 397, 852), (454, 3, 30, 80, 400, 850)), (), (340, .84),
       [[-52, 10]], [[-48, 23], [-48, -23]], ho=140)
    # xe2 sa mac nong dai -> phao tu hanh
    xe('bphaotu', 2, 165, (hai_ben(255, 292, 732, 769, 86, 970), (270, 8, 12, 40, 200, 860)), (), (285, .88),
       [[-50, -10]], [[-47, 25], [-47, -25]])
    # xe4 sa mac hai nong -> xe btenlua, nay la tang nong doi
    xe('btenlua', 4, 178, (hai_ben(255, 369, 655, 769, 80, 970), (90, 3, 16, 60, 400, 820)),
       [[(168, 305), (857, 305), (857, 372), (168, 372)], [(236, 289), (336, 289), (336, 306), (236, 306)], [(362, 292), (566, 292), (566, 306), (362, 306)], [(592, 297), (781, 297), (781, 306), (592, 306)],
        [(168, 652), (857, 652), (857, 720), (168, 720)], [(236, 719), (336, 719), (336, 733), (236, 733)], [(362, 719), (566, 719), (566, 732), (362, 732)], [(592, 719), (781, 719), (781, 730), (592, 730)]],
       (335, .86), [[-52, 12], [-52, -12]], [[-46, 24], [-46, -24]], ho=140)
    # xe5 xam ba nong, bon cum xich -> tang hang nang
    xe('btangnang', 5, 215, ([(264, 346, 52, 138), (680, 763, 52, 138), (264, 346, 886, 973), (680, 763, 886, 973)], (53, 3, 14, 30, 52, 138)), (), (460, .86),
       [[-52, 11], [-52, -11]], [[-49, 26], [-49, -26]], ho=108)
    may_bay('mb-tiem-kich', 'bphan', 126, SAO, goc=-36, lua=[(135, 438, 36), (186, 616, 36)])
    may_bay('mb-nem-bom', 'boanhtac', 215, (1194, 606, 1254, 666), canh=[(806, 102, 44), (870, 180, 45), (928, 255, 44), (928, 508, 44), (870, 585, 45), (806, 660, 44)],
            lua=[(580, 101, 24), (594, 185, 24), (594, 579, 24), (578, 657, 24)])
    o_sanh('trum-xe-do')

# ---------- loai moi (bien the, CHI DEV) tu hinh chu du an; so lieu ghi vao bienthe.json cung cho voi cac loai dung tu ma (bienthe.py) ----------
JB = os.path.join(N, 'bienthe.json')

def ghi_bt(ten, so):
    d = json.load(open(JB)) if os.path.exists(JB) else {}; d[ten] = so; json.dump(d, open(JB, 'w'), separators=(',', ':')); print(ten, so['anh'])

def nan(im, dx, dy):
    """be anh: diem (x, y) lay mau tai (x + dx, y + dy), noi suy song tuyen tren mau da nhan san alpha"""
    a = np.array(im.convert('RGBa')).astype(float); H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
    x = np.clip(xx + dx, 0, W - 1.001); y = np.clip(yy + dy, 0, H - 1.001); x0, y0 = x.astype(int), y.astype(int); fx, fy = (x - x0)[..., None], (y - y0)[..., None]
    r = (a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx) * (1 - fy) + (a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx) * fy
    return Image.fromarray(r.round().astype(np.uint8), 'RGBa').convert('RGBA')

def anh_ca(ten):
    return Image.open(os.path.join(G, ten + '.webp')).convert('RGBA')

def cat_dai(tep, i):
    """tu the thu i trong dai 4 tu the mot hang (nen da trong): cat o cot thua nhat gan moi phan tu; dau sao o goc tach rieng"""
    im = anh_ca(os.path.join('ca', tep + '-dai')); t = np.array(im); H, W = t.shape[:2]
    sao = (int(W * .875), int(H * .80), int(W * .97), int(H * .91)); dau = im.crop(sao)
    a = t[..., 3].copy(); a[sao[1]:sao[3], sao[0]:sao[2]] = 0; co = np.where(a.sum(0) > 0)[0]; x0, x1 = co[0], co[-1] + 1
    cot = (a > 40).sum(0); cat = [x0]
    for k in (1, 2, 3):
        c = int(x0 + (x1 - x0) * k / 4); l = c - 45; cat.append(l + int(np.argmin(cot[l:c + 45])))
    cat.append(x1); t[..., 3] = a
    o = t[:, cat[i]:cat[i + 1]].copy()
    for m in (o[:, :22], o[:, -22:]): m[..., 3][m[..., 3] < 70] = 0  # quang sang cua tu the ben canh bi cat ngang thi bo
    return Image.fromarray(o), dau

def ca_chu(than, dau, ten, dai, cu_dong, lat=False, goc=0, so=30, cot=6):
    """ca tu tranh cua chu du an: so khung be luoi (duoi, vay, rau, tua) theo pha, dau quay sang phai; dau sao o goc khung, khong be theo"""
    if lat: than = than.transpose(Image.FLIP_LEFT_RIGHT)
    if goc: than = than.rotate(goc, Image.BICUBIC, expand=True)
    than = than.crop(than.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()); le = int(max(than.size) * .13)
    to = Image.new('RGBA', (than.width + 2 * le, than.height + 2 * le)); to.paste(than, (le, le)); w, h = to.size
    rong = min(380, round(dai * 1.8)); cao = round(rong * h / w); yy, xx = np.mgrid[0:h, 0:w]; u = xx / w; v = yy / h
    nho = dau.resize((max(1, round(dau.width * rong / w)), max(1, round(dau.height * rong / w))), Image.LANCZOS) if dau else None
    khung_ = []
    for i in range(so):
        dx, dy = cu_dong(i / so * 2 * np.pi, u, v); f = nan(to, dx * w, dy * h).convert('RGBa').resize((rong, cao), Image.LANCZOS).convert('RGBA')
        if nho: f.alpha_composite(nho, (rong - nho.width, cao - nho.height))
        khung_.append(f)
    hang = (so + cot - 1) // cot; S = Image.new('RGBA', (rong * cot, cao * hang))
    for i, f in enumerate(khung_): S.paste(f, (i % cot * rong, i // cot * cao))
    d = os.path.join(A, 'cadev', 'lop'); os.makedirs(d, exist_ok=True); S.save(os.path.join(d, ten + '.webp'), quality=80, alpha_quality=88, method=4)
    b = khung_[0].getchannel('A').resize((rong // 2, cao // 2)).filter(ImageFilter.GaussianBlur(3)); m = Image.new('RGBA', b.size, (2, 8, 30, 0)); m.putalpha(b)
    B = Image.new('RGBA', (rong // 2 * cot, cao // 2 * hang))
    for i in range(so): B.paste(m, (i % cot * (rong // 2), i // cot * (cao // 2)))
    B.save(os.path.join(d, ten + 'b.webp'), quality=55, method=4)
    r = lambda z: round(float(z), 2); c = 100 / w
    ghi_bt(ten, {'anh': [so, cot, -50, r(-h * c / 2), 100, r(h * c)]})

# cu dong: dau ben phai, u v la toa do 0..1 trong khung; tra ve do lech lay mau (phan cua be rong, be cao)
def C(z): return np.clip(z, 0, 1)
def duoi(p, u, v, A, tu=.75, song=5.0):  # than va duoi (ben trai) uon, song chay tu dau ra duoi
    k = C((tu - u) / tu) ** 1.5
    return .012 * k * np.cos(p + u * song), A * k * np.sin(p + u * song)
def vien(u, v, cx=.55, cy=.5, r0=.2):  # 0 o than, tang dan ra ria: vay, gai, rau
    return C((np.hypot(u - cx, v - cy) - r0) / .25)
def duoi_quat(p, u, v):
    dx, dy = duoi(p, u, v, .065, .7, 7); k = vien(u, v, .62) * C((.8 - u) * 4)
    return dx + .022 * k * np.sin(2 * p + v * 14), dy + .02 * k * np.sin(p + v * 9 + u * 9)
def tre(p, u, v):  # ca tre: luon ca than, rau duoi cam ve vay
    dx, dy = duoi(p, u, v, .085, .8, 7); r = C((v - .62) / .3) * C((u - .45) * 3)
    return dx + .03 * r * np.sin(p + v * 11), dy + .02 * r * np.sin(p + u * 13)
def su_tu(p, u, v):  # gai lung va vay nguc xoe khep
    dx, dy = duoi(p, u, v, .05, .5, 4); k = vien(u, v, .58, .52, .17)
    return dx + .022 * k * np.sin(p + v * 13), dy + .02 * k * np.sin(p + u * 15)
def den(p, u, v):  # long den dung dua, duoi quay, ham nhip
    dx, dy = duoi(p, u, v, .06, .45, 4); l = C((u - .72) * 8) * C((.5 - v) * 6); ham = C((u - .6) * 5) * C((v - .58) * 6)
    return dx - .03 * l * np.sin(p + .6), dy - .045 * l * np.sin(p) - .025 * ham * np.sin(p)
def manta(p, u, v):  # vo hai canh: cang xa song lung cang lech nhieu, mep canh tre pha
    k = C(np.abs(v - .52) / .42) ** 1.4; t, _ = duoi(p, u, v, 0, .35)
    return t + .012 * k * np.cos(p), (v - .52) * .3 * k * np.sin(p - np.abs(u - .55) * 3) + .03 * C((.35 - u) * 3) * np.sin(p + u * 9)
def map_may(p, u, v):
    return duoi(p, u, v, .07, .66, 4)
def rong_v(p, u, v):
    dx, dy = duoi(p, u, v, .08, .66, 6); r = C((v - .66) / .25) * C((u - .5) * 3)
    return dx + .03 * r * np.sin(p + v * 10), dy + .018 * r * np.sin(p + u * 12)
def sua(p, u, v):  # sua (chuong ben phai): chuong bop phong, tua lan song ra sau
    ch = C((u - .62) * 6); k = C((.66 - u) / .66) ** .8
    return .025 * ch * np.sin(p), (v - .5) * .2 * ch * np.sin(p) + .06 * k * np.sin(p + u * 11) + .02 * k * np.sin(2 * p + u * 23 + v * 7)
def bach_tuoc(p, u, v):  # xuc tu uon: cang xa dau (tren phai) cang luon nhieu
    k = np.clip(np.hypot(u - .63, (v - .25) * .85) - .14, 0, .6)
    return .075 * k * np.sin(p - v * 9 + u * 3), .06 * k * np.sin(p + u * 11)
def ca_voi(p, u, v):  # dau ben phai: than va duoi vay len xuong
    k = np.clip((.85 - u) / .85, 0, 1) ** 1.7
    return .006 * k * np.sin(p), .11 * k * np.sin(p + u * 4.5)

def cat_nen_trang(tep, o, nguong=26):
    """cat mot manh trong bang linh kien nen trang: loang tu mep manh qua vung gan trang thanh trong suot, lam mem vien 1px"""
    im = anh_ca(os.path.join('xe', tep)).convert('RGB').crop(o); im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    a = np.array(im).astype(int); gan = ((a.min(2) > 255 - nguong) & (a.max(2) - a.min(2) < 14)).astype(np.uint8) * 255
    m = Image.fromarray(np.pad(gan, 1, constant_values=255)).copy(); ImageDraw.floodfill(m, (0, 0), 128)
    al = np.where(np.array(m)[1:-1, 1:-1] == 128, 0, 255).astype(np.uint8)
    al = Image.fromarray(al).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    r = im.convert('RGBA'); r.putalpha(al); return r

def xe_gai(ten, o_thap, truc, dai, luoi):
    """tang gai: than tu bang-03 (co xich hang duoi cuon), thap phao tu bang-08 quay duoc; luoi: gan them luoi gai truoc mui"""
    than = cat_nen_trang('bang-03', (38, 24, 434, 244)); W, H = than.size
    g = None
    if luoi:
        g = cat_nen_trang('bang-03', (1200, 66, 1316, 236)); g = g.crop(g.getbbox()); g = g.resize((round(g.width * (H - 90) / g.height), H - 90), Image.LANCZOS)
    nen = Image.new('RGBA', (W + (g.width - 40 if g else 0), H)); nen.alpha_composite(than, (0, 0))
    if g: nen.alpha_composite(g, (W - 40, 45))
    u = 102 / nen.width; k = dai * 2.2 / 100 * u; d = os.path.join(A, 'thietgiap', 'lop')
    co_lai(nen, k).save(os.path.join(d, ten + '.webp'), quality=90, method=6); bong(co_lai(nen, k), os.path.join(d, ten + 'b.webp'))
    # xich: hang mat xich lo ra o mep duoi than
    y0, y1, x0, x1 = 408, 424, 140, 660; xam = np.array(than)[y0:y1, 180:620, :3].mean(2); P = chu_ky(xam, 14, 40)
    mau_ = than.crop((220, y0, 220 + round(P * 4), y1)); day = Image.new('RGBA', (round(P * 4 * k), round((y1 - y0) * k) * 2))
    for j in (0, 1): day.paste(mau_.resize((day.width, day.height // 2), Image.LANCZOS), (0, j * day.height // 2))
    day.save(os.path.join(d, ten + 'x.webp'), quality=90, method=6)
    q = cat_nen_trang('bang-08', o_thap); ys, xs = np.where(np.array(q)[..., 3] > 8); px, py = truc
    R = int(max(px - xs.min(), xs.max() - px, py - ys.min(), ys.max() - py)) + 14
    q = q.crop((px - R, py - R, px + R, py + R)); am = q.getchannel('A').filter(ImageFilter.GaussianBlur(8)).point(lambda v: v * 62 // 100); b = Image.new('RGBA', q.size, (8, 7, 5, 0)); b.putalpha(am)
    s = .95; co_lai(Image.alpha_composite(b, q), k * s).save(os.path.join(d, ten + 't.webp'), quality=90, method=6)
    r = lambda v: round(float(v), 2); X, Y = -nen.width * u / 2, -H * u / 2
    ghi_bt(ten, {'s': [[-52, 8], [-52, -12]], 'bui': [[-48, 24], [-48, -24]], 't': [[r((358 - nen.width / 2) * u), r(-(172 - H / 2) * u)]], 'tr': r(R * u * s),
                 'xi': [r(P * u), 4, [[r(X + x0 * u), r(Y + y0 * u), r((x1 - x0) * u), r((y1 - y0) * u), 0]]], 'anh': [1, 1, r(X), r(Y), r(nen.width * u), r(H * u)]})

def tiem_kich_bon_loa():  # phi co bon loa phut tu bang-08 (lua loa game ve chap chon)
    im = cat_nen_trang('bang-08', (668, 532, 840, 728)); im = im.crop(im.getbbox()); W, H = im.size; u = 100 / W; d = os.path.join(A, 'khongchien', 'lop')
    a = co_lai(im, 76 * 2.4 / W); a.save(os.path.join(d, 'vbonloa.webp'), quality=90, method=6); bong(a, os.path.join(d, 'vbonloab.webp'))
    r = lambda v: round(float(v), 2)
    ghi_bt('vbonloa', {'l': [[-47, r(H * u * .34), 7], [-47, r(-H * u * .34), 7], [-50, 0, 8]], 'anh': [1, 1, -50, r(-H * u / 2), 100, r(H * u)]})

def bien_the():
    for tep, tu, ten, dai, ham, lat, goc in [('duoi-quat', 0, 'cduoiquat', 100, duoi_quat, False, 0), ('tre-pha-le', 1, 'ctre', 120, tre, True, 18), ('su-tu', 0, 'csutu', 108, su_tu, True, 0),
            ('sua', 0, 'csua', 150, sua, False, -90), ('long-den', 0, 'clongden', 188, den, True, 0), ('duoi-ngan-ha', 0, 'cnganha', 180, manta, True, 0),
            ('map-may', 1, 'cmapmay', 270, map_may, False, 0), ('rong-vang', 1, 'crongvang', 240, rong_v, True, 14)]:
        than, dau = cat_dai(tep, tu); ca_chu(than, dau, ten, dai, ham, lat, goc)
    # hai hinh ca gui truoc (chuga/): bach tuoc, ca nha tang
    ca_chu(anh_ca('bach-tuoc'), None, 'cbachtuoc', 188, bach_tuoc); ca_chu(anh_ca('ca-nha-tang'), None, 'cnhatang', 250, ca_voi, lat=True)
    # anh lon 1024 lam bieu tuong o sanh (chi DEV), dau sao giu nguyen
    for tep, ten in [('duoi-quat', 'bieu_luoi'), ('long-den', 'bieu_vucsau'), ('map-may', 'bieu_sanquai'), ('tre-pha-le', 'bieu_bangcuc')]:
        im = anh_ca(os.path.join('ca', tep + '-to')); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()); im.thumbnail((300, 300), Image.LANCZOS)
        im.save(os.path.join(A, 'cadev', 'lop', ten + '.webp'), quality=86, method=6)
    xe_gai('vgaiquay', (316, 132, 580, 296), (150, 162), 178, True)
    xe_gai('vgaidoi', (44, 50, 322, 196), (150, 145), 165, False)
    tiem_kich_bon_loa()

if __name__ == '__main__':
    xich('phao-dai-xich.webp', 'thietgiap', 'bphaoxich', 112,
        lo=[[6, 69.5, 145, 124.5, 0], [418, 69.5, 571, 124.5, 0], [6, 323.5, 145, 378.5, 1], [418, 323.5, 571, 378.5, 1]],
        mau=[[430.4, 69, 125], [430.2, 323, 379]],
        che=[[123, 112.5, 8.6], [(124, 103.5), (150, 118), (150, 139), (117, 119)], [103.7, 351.3, 7.8], [(106.5, 345.6), (148, 318.5), (148, 335.6), (108.7, 355.4)]],
        so={'s': [[-54, 15], [-54, -15]], 'bui': [[-50, 29], [-50, -29]]}, cao_than=448)
    bay('phao-dai-bay.webp', 'khongchien', 'bphaodai', 124,
        [[430, 73.5, 36, 4], [469, 136.5, 49, 4], [510, 234.5, 49, 4], [510, 463, 49, 4], [469, 562, 49, 4], [430, 629, 36, 4]])
    khung('khung-hu.webp', os.path.join(os.path.dirname(os.path.dirname(A)), 'dev/chuga/khung-hu.webp'), (236, 172, 762, 292))
    linh_tho()
    chu_du_an()
    bien_the()
