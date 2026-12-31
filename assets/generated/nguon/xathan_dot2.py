# Hinh dot 2 cua chu du an (chuga/dot2/) cho tro Xa Than, chi DEV. Ra assets/generated/xathan/ va bang kich thuoc dev/xathan-anh.js.
#   c-<tam>.webp   dai vo canh 5/8/10 khung -> 30 hoac 32 khung (noi suy dong quang DIS), nen trong suot
#   no.webp        10 dai no theo mau (luoi 5x10), nen den, ve cong sang
#   dan.webp       dai dan chim-08, chim-11 va ban doi mau (5x6), nen den
#   tran.webp      vong tran phap chim-06, 07, 10 (5x3), nen den
#   sung1..7.webp  7 nong sung; huy-*.webp huy hieu; khung-*.webp khung; tam.webp tam ngam; icon.webp 12 chim dung
#   troi.webp      nen troi chim-19; suong.webp vet sang ca-22
# chuga/dot3/: xu.webp, chum-xu.webp, cot.webp, khung-vang.webp. Dau sao o goc moi tam deu duoc xoa. Can numpy, pillow, opencv. Chay: python3 xathan_dot2.py
import os, json
import cv2, numpy as np
from PIL import Image

A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D, RA = os.path.join(A, 'chuga', 'dot2'), os.path.join(A, 'xathan')
os.makedirs(RA, exist_ok=True)

def va_sao(a, x=1288, y=700, r=46):
    """che dau sao tren nen may: lay mang cung cum may ngay ben trai, mem mep"""
    yy, xx = np.mgrid[-r:r, -r:r]; al = np.clip((r - np.hypot(xx, yy)) / 14, 0, 1)[..., None]
    nguon = a[y - r - 8:y + r - 8, x - r - 84:x + r - 84].astype(np.float32)
    a = a.copy(); o = a[y - r:y + r, x - r:x + r]
    o[:] = (o * (1 - al) + nguon * al).astype(np.uint8)
    return a

def mo(ten):
    """doc tam va xoa dau sao (xam, o goc duoi phai)"""
    a = np.array(Image.open(os.path.join(D, 'ca' if ten.startswith('ca') else 'chim', ten + '.webp')).convert('RGB'))
    h, w = a.shape[:2]; m = np.zeros((h, w), np.uint8)
    y0, x0 = h - 92, w - 92
    o = a[y0:h - 20, x0:w - 20].astype(int)
    if ten == 'chim-19': return va_sao(a)
    if ten == 'ca-22': sao = np.ones(o.shape[:2], bool); sao[:14] = sao[-14:] = False; sao[:, :14] = sao[:, -14:] = False
    else: sao = (o.max(2) - o.min(2) < 28) & (o.max(2) > 12)  # con vat co mau, dau sao thi xam
    m[y0:h - 20, x0:w - 20] = sao * 255
    return cv2.inpaint(a, cv2.dilate(m, np.ones((5, 5), np.uint8)), 4, cv2.INPAINT_TELEA)

def luu(a, ten, q=82):
    im = a if isinstance(a, Image.Image) else Image.fromarray(a)
    im.save(os.path.join(RA, ten + '.webp'), quality=q, method=5)

def tach(f, lo=150):
    """nen den -> trong suot: nen la vung toi noi voi mep tam, trong do quang sang ban trong; phan con lai dac"""
    f = f.astype(np.float32); m = f.max(2)
    toi = (m < 34).astype(np.uint8)
    n, nhan = cv2.connectedComponents(toi, connectivity=4)
    mep = np.unique(np.concatenate([nhan[0], nhan[-1], nhan[:, 0], nhan[:, -1]]))
    to = np.nonzero(np.bincount(nhan.ravel(), minlength=n) > lo)[0]  # khe lon kin giua canh va than cung la nen
    nen = (np.isin(nhan, mep) | np.isin(nhan, to)) & (toi > 0)
    nen = cv2.dilate(nen.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    a = np.where(nen, np.clip((m - 8) / 70, 0, 1), np.clip((m - 8) / 45, 0, 1))
    dac = cv2.erode((~nen).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
    a = np.maximum(a, cv2.GaussianBlur(dac, (3, 3), 0))
    mau = np.clip(f / np.maximum(a, .3)[..., None], 0, 255)
    return np.dstack([mau, a * 255]).round().astype(np.uint8)

def cat(a, n):
    """cat dai ngang n hinh: ranh o cot toi nhat gan moi moc i/n"""
    w = a.shape[1]; cot = (a.max(2) > 40).sum(0).astype(float)
    ranh = [0]
    for i in range(1, n):
        x = i * w // n; r = w // (n * 4); ds = np.arange(x - r, x + r)
        ranh.append(int(ds[np.argmin(cot[ds] + np.abs(ds - x) * .01)]))
    return [a[:, ranh[i]:(ranh + [w])[i + 1]] for i in range(n)]

def tach_chim(f):
    """nhu phuong_dai.py: quang mo quanh chim thanh trong dan, than (vung sang) giu dac; khe toi giua canh va than khong bi to den"""
    f = f.astype(np.float32); m = f.max(2); a = np.clip((m - 16) / 100, 0, 1)
    dac = cv2.morphologyEx((m > 62).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    a = np.maximum(a, cv2.GaussianBlur(cv2.erode(dac, np.ones((3, 3), np.uint8)).astype(np.float32), (3, 3), 0))
    return np.dstack([np.clip(f / np.maximum(a, .3)[..., None], 0, 255), a * 255]).round().astype(np.uint8)

# ---------- Dai vo canh ----------
def can(khung):
    """dat moi tu the vao cung mot o, can theo than (khop mau vung giap nguc cua tu the giua)"""
    W = max(k.shape[1] for k in khung) + 120; H = khung[0].shape[0] + 120
    def dat(k, dx=0, dy=0):
        o = np.zeros((H, W, 3), np.uint8)
        m = (k.max(2) > 40).astype(np.uint8); ys, xs = np.nonzero(m)
        cx = (np.percentile(xs, 2) + np.percentile(xs, 98)) / 2
        x0, y0 = int(round(W / 2 - cx)) + dx, 60 + dy
        M = np.float32([[1, 0, x0], [0, 1, y0]])
        return cv2.warpAffine(k, M, (W, H))
    ds = [dat(k) for k in khung]
    goc = ds[len(ds) // 2]
    ys, xs = np.nonzero(goc.max(2) > 40); cy, hh = int(np.median(ys)), ys.max() - ys.min()
    y1, y2, x1, x2 = cy - hh // 5, cy + hh // 5, W // 2 - hh // 7, W // 2 + hh // 7
    mau = cv2.cvtColor(goc[y1:y2, x1:x2], cv2.COLOR_RGB2GRAY)
    ra = []
    for f in ds:
        k = cv2.matchTemplate(cv2.cvtColor(f[y1 - 30:y2 + 30, x1 - 22:x2 + 22], cv2.COLOR_RGB2GRAY), mau, cv2.TM_CCOEFF_NORMED)
        _, diem, _, (mx, my) = cv2.minMaxLoc(k)
        dx, dy = (22 - mx, 30 - my) if diem > .35 else (0, 0)
        ra.append(cv2.warpAffine(f, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H)).astype(np.float32))
    return ra

dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(0)
def giua(p, q, t):
    gp, gq = (cv2.cvtColor(v.astype(np.uint8), cv2.COLOR_RGB2GRAY) for v in (p, q))
    pq, qp = dis.calc(gp, gq, None), dis.calc(gq, gp, None)
    yy, xx = np.mgrid[0:p.shape[0], 0:p.shape[1]].astype(np.float32)
    keo = lambda v, f, s: cv2.remap(v, xx - f[..., 0] * s, yy - f[..., 1] * s, cv2.INTER_LINEAR)
    a, b = keo(p, pq, t), keo(q, qp, 1 - t)
    lech = np.clip((cv2.GaussianBlur(np.abs(a - b).mean(2), (0, 0), 5) - 18) / 30, 0, 1)[..., None]
    return (a * (1 - t) + b * t) * (1 - lech) + (a if t <= .5 else b) * lech

DAI = {}
def dai(ten, khung, cot, fps, chiem=(.9, .86), cao_toi_da=232):
    al = np.maximum.reduce([k[..., 3] for k in khung])
    ys, xs = np.nonzero(al > 24); cx = khung[0].shape[1] / 2
    nx = max(cx - xs.min(), xs.max() - cx) + 3
    hop = (int(max(0, cx - nx)), max(0, ys.min() - 3), int(cx + nx), ys.max() + 4)
    ims = [Image.fromarray(k).crop(hop) for k in khung]
    ti = min(1, cao_toi_da / ims[0].height); w, h = round(ims[0].width * ti), round(ims[0].height * ti)
    to = Image.new('RGBA', (w * cot, h * ((len(ims) + cot - 1) // cot)))
    for i, f in enumerate(ims): to.paste(f.resize((w, h), Image.LANCZOS), (i % cot * w, i // cot * h))
    luu(to, ten, 80); DAI[ten] = [cot, len(ims), fps, w, h, *chiem]

def vo_canh(ten, tu, buoc, cot):
    tu = can(tu); n = len(tu)
    ra = [tach_chim(giua(tu[i], tu[(i + 1) % n], j / buoc) if j else tu[i]) for i in range(n) for j in range(buoc)]
    dai('c-' + ten, ra, cot, 26 if n == 5 else 24)

def bang_ngang(ten):
    a = mo(ten); m = a.max(2) > 40; ys = np.nonzero(m[:, :-100].any(1))[0]
    return a[max(0, ys.min() - 4):ys.max() + 5]

for t in ('01', '02', '04', '05', '20', '21', '41', '43', '44', '45'): vo_canh(t, cat(bang_ngang('chim-' + t), 5), 6, 6)
for t in ('46', '47', '48', '49', '50', '51'): vo_canh(t, cat(bang_ngang('chim-' + t), 8), 4, 8)
a = mo('ca-12'); h = a.shape[0] // 2
vo_canh('ca12', cat(a[:h], 5) + cat(a[h:], 5), 3, 6)

# ---------- 12 chim dung (chim-18, chim-22): lam anh bang thuong; vet (22/3) va dai bang (22/6) them dong tac vo canh ----------
def o_luoi(a, cot, hang):
    h, w = a.shape[0] // hang, a.shape[1] // cot
    return [a[j * h:(j + 1) * h, i * w:(i + 1) * w] for j in range(hang) for i in range(cot)]
dung = o_luoi(mo('chim-18'), 3, 2) + o_luoi(mo('chim-22'), 3, 2)
def vuong(rgba, co, le=4):
    im = Image.fromarray(rgba); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    im.thumbnail((co - le, co - le), Image.LANCZOS); o = Image.new('RGBA', (co, co)); o.paste(im, ((co - im.width) // 2, (co - im.height) // 2)); return o
icon = Image.new('RGBA', (96 * 6, 96 * 2))
for i, f in enumerate(dung): icon.paste(vuong(tach_chim(f), 96), (i % 6 * 96, i // 6 * 96))
luu(icon, 'icon', 84)

def vay(anh, n=30):
    """vo canh tu mot tu the dang xoe: canh cang xa than cang nang ha, va thu vao khi vung"""
    a = np.array(anh).astype(np.float32); a[..., :3] *= a[..., 3:] / 255
    le = 34; a = cv2.copyMakeBorder(a, le, le, le, le, cv2.BORDER_CONSTANT)
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    u = np.clip((np.abs(xx - W / 2) / (anh.width / 2) - .12) / .88, 0, 1.15)
    ra = []
    for k in range(n):
        t = 2 * np.pi * k / n; s = np.sin(t)
        dy = -(u ** 1.4) * anh.height * .2 * s + np.sin(t + 1.2) * anh.height * .012
        co = 1 - .16 * u * abs(s)
        r = cv2.remap(a, (W / 2 + (xx - W / 2) / co).astype(np.float32), (yy - dy).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        al = r[..., 3:]; r[..., :3] = np.clip(r[..., :3] * 255 / np.maximum(al, 1), 0, 255)
        ra.append(r.round().astype(np.uint8))
    return ra
for ten, i in (('vet', 8), ('daibang', 11)):
    im = Image.fromarray(tach_chim(dung[i])); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    dai('c-' + ten, vay(im), 6, 24, (.86, .7))

# ---------- Dai nen den: giu nguyen nen, trinh duyet ve cong sang ----------
def o_sang(a, co_w, co_h, canh):
    """cat vuong/chu nhat quanh trong tam sang, ha muc den ve 0 va lam mo mep"""
    g = a.max(2).astype(np.float32); g[g < 30] = 0; ys, xs = np.nonzero(g)
    cx = (np.percentile(xs, 1) + np.percentile(xs, 99)) / 2; cy = (np.percentile(ys, 1) + np.percentile(ys, 99)) / 2
    w, h = canh, canh * co_h / co_w
    M = np.float32([[co_w / w, 0, co_w / 2 - cx * co_w / w], [0, co_h / h, co_h / 2 - cy * co_h / h]])
    o = cv2.warpAffine(a, M, (co_w, co_h), flags=cv2.INTER_LINEAR).astype(np.float32)
    o = np.clip((o - 7) * 255 / 248, 0, 255)
    yy, xx = np.mgrid[0:co_h, 0:co_w].astype(np.float32)
    mep = np.clip((1 - np.maximum(np.abs(xx / co_w - .5), np.abs(yy / co_h - .5)) * 2) / .12, 0, 1)
    return (o * mep[..., None]).astype(np.uint8)

NO = ['00', '03', '15', '24', '31', '32', '33', '34', '35', '36']
no = np.zeros((192 * len(NO), 192 * 5, 3), np.uint8)
for j, t in enumerate(NO):
    for i, f in enumerate(cat(mo('chim-' + t), 5)): no[j * 192:(j + 1) * 192, i * 192:(i + 1) * 192] = o_sang(f, 192, 192, 268)
luu(no, 'no', 80)

dan = []
for t in ('08', '11'): dan.append(np.hstack([o_sang(f, 176, 128, 262) for f in cat(mo('chim-' + t), 5)]))
def doi_mau(a, do):
    h = cv2.cvtColor(a, cv2.COLOR_RGB2HSV); h[..., 0] = do // 2; return cv2.cvtColor(h, cv2.COLOR_HSV2RGB)
dan += [doi_mau(dan[1], 280), doi_mau(dan[1], 140), doi_mau(dan[1], 46)]  # tim, luc, vang
ng = cv2.cvtColor(dan[1], cv2.COLOR_RGB2HSV); ng[..., 0] = (np.arange(ng.shape[0])[:, None] * 180 // ng.shape[0]).astype(np.uint8); dan.append(cv2.cvtColor(ng, cv2.COLOR_HSV2RGB))
luu(np.vstack(dan), 'dan', 82)

tran = np.vstack([np.hstack([o_sang(f, 240, 240, 262) for f in cat(mo('chim-' + t), 5)]) for t in ('06', '07', '10')])
luu(tran, 'tran', 78)

# ---------- Hinh don: sung, huy hieu, khung, tam ngam ----------
for i, t in enumerate(('14', '25', '26', '27', '28', '29', '30')): luu(vuong(tach(mo('chim-' + t), 3000), 340), f'sung{i + 1}', 86)
for i, f in enumerate(o_luoi(mo('chim-37'), 2, 2)): luu(vuong(tach(f), 128), ('huy-lua', 'huy-bang', 'huy-gio', 'huy-dich')[i], 86)
for t, ten in (('38', 'huy-ngam'), ('39', 'huy-tuyet'), ('40', 'huy-canh')): luu(vuong(tach(mo('chim-' + t)), 160), ten, 86)
a = mo('chim-12'); luu(vuong(tach(a[:, :672]), 180), 'huy-phuong', 86); luu(vuong(tach(a[:, 672:]), 200), 'tam', 86)
for t, ten, w in (('09', 'khung-ngang', 820), ('13', 'khung-tron', 620)):
    im = Image.fromarray((tach_chim if t == '13' else tach)(mo('chim-' + t))); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    im.thumbnail((w, w), Image.LANCZOS); luu(im, ten, 86)

# ---------- May cat tu hai nen thien dinh (vien ve tay), khoi suong dung bang nhieu lap duoc ----------
def may(a, goc, ti, diem):
    """diem: vien cum may, toa do tren anh phong to ti lan cua vung bat dau tai goc"""
    p = np.array(diem, np.float32) / ti + goc
    x0, y0 = np.floor(p.min(0)).astype(int); x1, y1 = np.ceil(p.max(0)).astype(int)
    x0, y0, x1, y1 = max(0, x0 - 6), max(0, y0 - 6), min(a.shape[1], x1 + 6), min(a.shape[0], y1 + 6)
    al = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(al, [np.round((p - (x0, y0)) * 4).astype(np.int32)], 255, cv2.LINE_AA, 2)
    al = cv2.GaussianBlur(al, (0, 0), 2.4).astype(np.float32)
    h, w = al.shape; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    mep = np.clip(np.minimum.reduce([xx, w - 1 - xx, yy, h - 1 - yy]) / 9, 0, 1)  # mem o canh cat thang
    return Image.fromarray(np.dstack([a[y0:y1, x0:x1], (al * mep).astype(np.uint8)]))

N19 = mo('chim-19')
N23 = np.array(Image.open(os.path.join(D, 'ca', 'ca-23.webp')).convert('RGB'))
N23 = va_sao(N23)
MAY = [
    (N23, (355, 50), 3, [(45,185),(60,155),(110,140),(120,110),(160,92),(230,95),(280,120),(300,150),(350,170),(380,200),(450,200),(540,185),(480,215),(400,235),(330,250),(290,270),(220,268),(180,245),(110,240),(60,215)]),
    (N23, (355, 50), 3, [(320,70),(360,55),(380,25),(440,18),(480,35),(500,60),(560,70),(600,92),(540,100),(500,95),(440,105),(390,95),(370,80)]),
    (N23, (0, 150), 2, [(0,45),(60,60),(120,110),(200,100),(270,115),(320,110),(340,135),(405,166),(330,158),(290,175),(220,170),(180,150),(110,140),(60,110),(0,100)]),
    (N23, (0, 570), 1.875, [(0,150),(40,140),(110,180),(170,190),(200,230),(250,260),(330,300),(380,270),(420,245),(480,260),(520,290),(600,310),(600,348),(0,348)]),
    (N19, (1180, 0), 2.737, [(100,0),(448,0),(448,300),(400,330),(370,300),(380,380),(300,430),(230,440),(330,360),(310,300),(250,300),(200,250),(190,190),(120,140),(95,60)]),
    (N19, (150, 640), 2.5, [(0,262),(50,215),(60,175),(90,145),(160,150),(230,175),(250,130),(290,105),(370,120),(400,160),(470,170),(500,200),(560,230),(600,235),(600,290),(0,290)]),
    (N19, (0, 520), 2.203, [(0,230),(60,245),(110,300),(170,330),(190,390),(260,400),(330,420),(380,470),(430,520),(0,520)]),
    (N23, (1040, 600), 1.974, [(0,290),(60,270),(120,240),(180,250),(260,230),(300,200),(320,150),(370,100),(420,90),(470,30),(520,0),(600,0),(600,307),(0,307)]),
]
for i, (a, goc, ti, diem) in enumerate(MAY): luu(may(a, goc, ti, diem), f'may{i + 1}', 84)

def khoi(seed, mau, W=1024, H=256):
    r = np.random.default_rng(seed); n = np.zeros((H, W), np.float32)
    for o, k in ((4, 1.), (8, .55), (16, .3), (32, .15)):
        g = r.random((max(2, H * o // W * 2), o)).astype(np.float32)
        n += k * cv2.resize(np.hstack([g, g, g]), (W * 3, H), interpolation=cv2.INTER_CUBIC)[:, W:2 * W]
    n = np.clip((n - np.percentile(n, 38)) / (np.percentile(n, 99) - np.percentile(n, 38)), 0, 1)
    n *= np.sin(np.linspace(0, np.pi, H))[:, None] ** 1.6
    return Image.fromarray(np.dstack([np.full((H, W, 3), mau, np.uint8), (n * 255).astype(np.uint8)]))
luu(khoi(3, (196, 186, 255)), 'khoi1', 70); luu(khoi(11, (255, 214, 236)), 'khoi2', 70)
yy, xx = np.mgrid[0:128, 0:128].astype(np.float32)
lom = cv2.resize(np.random.default_rng(5).random((9, 9)).astype(np.float32), (128, 128), interpolation=cv2.INTER_CUBIC)
al = np.clip(1 - np.hypot(xx - 64, yy - 64) / 62, 0, 1) ** 1.3 * (.45 + lom * .8)
luu(Image.fromarray(np.dstack([np.full((128, 128, 3), (232, 224, 250), np.uint8), (np.clip(al, 0, 1) * 235).astype(np.uint8)])), 'bui', 80)

# ---------- Dot 3 (chuga/dot3/): moi-03 cot sang ha trum, moi-04 chum xu no, moi-05 dong xu xoay 6 khung, moi-06 khung thang lon ----------
def mo3(n):
    """doc tam dot 3, xoa dau sao xam (o dot nay nam quanh diem 1223, 635)"""
    a = np.array(Image.open(os.path.join(A, 'chuga', 'dot3', f'moi-{n}.webp')).convert('RGB'))
    o = a[590:682, 1178:1270].astype(int); m = np.zeros(a.shape[:2], np.uint8)
    yy, xx = np.mgrid[-46:46, -46:46]
    m[590:682, 1178:1270] = (((o.max(2) - o.min(2) < 30) & (o.max(2) > 14) & (np.abs(xx) + np.abs(yy) < 52)) * 255).astype(np.uint8)
    return cv2.inpaint(a, cv2.dilate(m, np.ones((5, 5), np.uint8)), 4, cv2.INPAINT_TELEA)

def den(o): return np.clip((o.astype(np.float32) - 10) * 255 / 245, 0, 255)

a = tach(mo3('05')); al = a[..., 3] > 60
cot = al.sum(0) > 4; bien = np.flatnonzero(np.diff(np.r_[0, cot.astype(np.int8), 0])).reshape(-1, 2)
bien = sorted(sorted(bien.tolist(), key=lambda d: d[0] - d[1])[:6])
ys = np.nonzero(al[:, bien[0][0]:bien[0][1]].any(1))[0]; cy, r = (ys.min() + ys.max()) // 2, (ys.max() - ys.min()) // 2 + 4
dong = Image.new('RGBA', (96 * 6, 96))
for i, (x0, x1) in enumerate(bien):
    cx = (x0 + x1) // 2; o = a[cy - r:cy + r, max(0, cx - r):cx + r].copy()
    o[..., 3][:, :max(0, x0 - 3 - (cx - r))] = 0; o[..., 3][:, x1 + 3 - (cx - r):] = 0  # khong lay lan dong ben canh
    dong.paste(Image.fromarray(o).resize((96, 96), Image.LANCZOS), (i * 96, 0))
luu(dong, 'xu', 90)

def trong(o):
    """nen den -> trong suot (do sang lam alpha), de ve de len nen troi sang ma van giu mau vang, khong chay trang"""
    o = np.clip(o.astype(np.float32), 0, 255); al = o.max(2, keepdims=True)
    return np.dstack([np.clip(o * 255 / np.maximum(al, 1), 0, 255), np.clip(al * 1.25, 0, 255)]).astype(np.uint8)

luu(trong(np.hstack([o_sang(f, 208, 208, 176) for f in cat(mo3('04'), 8)])), 'chum-xu', 80)

a = mo3('03'); cot = []
for i in range(5):
    f = den(a[:, i * a.shape[1] // 5:(i + 1) * a.shape[1] // 5]); w = f.shape[1]
    mep = np.clip((1 - np.abs(np.linspace(-1, 1, w))) / .14, 0, 1)
    cot.append(cv2.resize((f * mep[None, :, None]).astype(np.uint8), (192, 544), interpolation=cv2.INTER_AREA))
luu(trong(np.hstack(cot)), 'cot', 80)

im = Image.fromarray(tach(mo3('06'), 3000)); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
im.thumbnail((760, 760), Image.LANCZOS); luu(im, 'khung-vang', 86)

# ---------- Nen troi va vet sang ----------
im = Image.fromarray(mo('chim-19')); luu(im, 'troi', 84); luu(Image.fromarray(N23), 'troi2', 82)
s = np.clip((mo('ca-22').astype(np.float32) - 6) * 1.02, 0, 255).astype(np.uint8)
luu(Image.fromarray(s).resize((896, 504), Image.LANCZOS), 'suong', 74)

with open(os.path.join(os.path.dirname(os.path.dirname(A)), 'dev', 'xathan-anh.js'), 'w') as f:
    f.write('// Chi ban DEV. Tep sinh boi assets/generated/nguon/xathan_dot2.py: [so cot, so khung, khung/giay, o rong, o cao, phan o ma con vat chiem]\n')
    f.write('window.XATHAN_DAI = ' + json.dumps(DAI, separators=(',', ':')) + ';\n')
print(len(DAI), 'dai;', sum(os.path.getsize(os.path.join(RA, f)) for f in os.listdir(RA)) // 1024, 'KB;', 'giai ma ~', sum(c * w * h * ((n + c - 1) // c) * 4 for c, n, _, w, h, *_ in DAI.values()) >> 20, 'MB')
