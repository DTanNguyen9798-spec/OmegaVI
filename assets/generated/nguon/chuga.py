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

if __name__ == '__main__':
    xich('phao-dai-xich.webp', 'thietgiap', 'bphaoxich', 112,
        lo=[[6, 69.5, 145, 124.5, 0], [418, 69.5, 571, 124.5, 0], [6, 323.5, 145, 378.5, 1], [418, 323.5, 571, 378.5, 1]],
        mau=[[430.4, 69, 125], [430.2, 323, 379]],
        che=[[123, 112.5, 8.6], [(124, 103.5), (150, 118), (150, 139), (117, 119)], [103.7, 351.3, 7.8], [(106.5, 345.6), (148, 318.5), (148, 335.6), (108.7, 355.4)]],
        so={'s': [[-54, 15], [-54, -15]], 'bui': [[-50, 29], [-50, -29]]}, cao_than=448)
    bay('phao-dai-bay.webp', 'khongchien', 'bphaodai', 124,
        [[430, 73.5, 36, 4], [469, 136.5, 49, 4], [510, 234.5, 49, 4], [510, 463, 49, 4], [469, 562, 49, 4], [430, 629, 36, 4]])
    khung('khung-hu.webp', os.path.join(os.path.dirname(os.path.dirname(A)), 'dev/chuga/khung-hu.webp'), (236, 172, 762, 292))
