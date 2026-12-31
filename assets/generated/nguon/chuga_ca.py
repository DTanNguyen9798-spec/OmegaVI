# Ca va bien tu hinh chu du an gui dot 2 (chuga/dot2/), CHI DEV. Chay lai: python3 chuga_ca.py   (can numpy, pillow, opencv-python-headless)
#   lam_sach(): xoa dau sao o goc hinh ca, hinh sanh da gan tu dot truoc (sua tai cho), roi chuga.bien_the() dung lai dai ca cu.
#   loai_moi(): tach tu the trong tung dai, quay dau sang phai, noi giua cac tu the bang dong chay quang hoc -> dai boi 30 khung (<id>), boi nhanh (<id>n),
#               trung don (<id>h) lay tu khung that neu tam co. nen(): to nen san ngang, doc (nen_<vung>_<huong>). Ghi so lieu vao bienthe.json.
import os, json
import numpy as np, cv2
from PIL import Image
import chuga as C

G = C.G; D = os.path.join(G, 'dot2'); LOP = os.path.join(C.A, 'cadev', 'lop'); R = os.path.dirname(os.path.dirname(C.A))

def doc_anh(p): return Image.open(p).convert('RGBA')

# ---------- dau sao ----------
def xoa_sao(tep):
    """dau sao: manh roi 36..56 diem anh o goc duoi phai"""
    a = np.array(doc_anh(tep)); H, W = a.shape[:2]
    n, l, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 4).astype(np.uint8))
    bo = [i for i in range(1, n) if st[i][0] > .65 * W and st[i][1] > .65 * H and 36 <= st[i][2] <= 56 and 36 <= st[i][3] <= 56]
    if not bo: return
    a[..., 3][cv2.dilate(np.isin(l, bo).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
    Image.fromarray(a).save(tep, quality=92, method=6); print('xoa sao', os.path.relpath(tep, R))

def lam_sach():
    for t in ['bach-tuoc', 'ca-nha-tang', 'chia-aodai', 'chia-do', 'khung-hu', 'logo-me-luoi']: xoa_sao(os.path.join(G, t + '.webp'))
    xoa_sao(os.path.join(R, 'dev', 'chuga', 'khung-hu.webp'))
    for t in os.listdir(os.path.join(G, 'ca')): xoa_sao(os.path.join(G, 'ca', t))
    # coc-vang.webp: dau sao de len dong xu, da go mot lan bang tay (tru lop sao trang theo mat na cua bach-tuoc); khong chay lai

# ---------- tach tu the ----------
def tach(tep, hang):
    """bang hang x 4 tu the, nen trong: bo chu (den), vach chia, dau sao; tra ve [[4 manh cat sat] * hang]"""
    a = np.array(doc_anh(os.path.join(D, tep + '.webp'))); H, W = a.shape[:2]
    n, l, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 12).astype(np.uint8)); vach = []
    sang = np.bincount(l.ravel(), a[..., :3].max(2).ravel(), n) / np.maximum(1, st[:, 4])
    for i in range(1, n):
        x, y, w, h, s = st[i]
        chu = sang[i] < 70 and s < 900 and x < W * .2
        sao = x > .85 * W and y > .75 * H and 36 <= w <= 56 and 36 <= h <= 56
        ke = w > W * .5 and h < 14
        if ke: vach.append(y + h / 2)
        if chu or sao or ke: a[..., 3][l == i] = 0
    moc = [0] + sorted(vach) + [H] if len(vach) == hang - 1 else [H * k / hang for k in range(hang + 1)]
    ra = []
    for k in range(hang):
        o = a[int(moc[k]):int(moc[k + 1])].copy(); cot = (o[..., 3] > 40).sum(0); co = np.where(cot > 0)[0]; x0, x1 = co[0], co[-1] + 1; cat = [x0]
        for j in (1, 2, 3):
            c = int(x0 + (x1 - x0) * j / 4); lo = c - 60; cat.append(lo + int(np.argmin(cot[lo:c + 60])))
        cat.append(x1); manh = []
        for j in range(4):
            m = o[:, cat[j]:cat[j + 1]].copy()
            nn, ll, ss, _ = cv2.connectedComponentsWithStats((m[..., 3] > 12).astype(np.uint8))
            to = 1 + int(np.argmax(ss[1:, 4]))
            for i in range(1, nn):  # mau thua cua tu the ben canh: manh nho dinh mep cat
                x, y, w, h, s = ss[i]
                if i != to and s < ss[to, 4] * .12 and (x == 0 or x + w == m.shape[1]): m[..., 3][ll == i] = 0
            im = Image.fromarray(m); manh.append(im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()))
        ra.append(manh)
    return ra

def trang(tep):
    """dai nen trang (chim-42): loang nen tu mep thanh trong suot"""
    im = Image.open(os.path.join(D, tep + '.webp')).convert('RGB'); a = np.array(im)
    gan = ((a.min(2) > 236) & (a.max(2).astype(int) - a.min(2) < 16)).astype(np.uint8)
    n, l = cv2.connectedComponents(np.pad(gan, 1, constant_values=1), connectivity=4); nen = (l == l[0, 0])[1:-1, 1:-1]
    al = cv2.GaussianBlur(cv2.erode((~nen).astype(np.uint8) * 255, np.ones((3, 3), np.uint8)), (3, 3), 0)
    p = os.path.join(LOP, '_tam'); Image.fromarray(np.dstack([a, al])).save(p + '.webp', lossless=True)
    return p

def dien_tich(m): return float((np.array(m.getchannel('A')) > 128).sum()) ** .5

# ---------- noi tu the ----------
def nhan(im): return np.array(im.convert('RGBa')).astype(np.float32)

def luoi(a):  # anh xam de do dong chay: sang toi cua hinh tron voi mat na
    return np.clip(a[..., :3].mean(2) * .7 + a[..., 3] * .3, 0, 255).astype(np.uint8)

DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)

def dong(a, b): return cv2.GaussianBlur(DIS.calc(luoi(a), luoi(b), None), (0, 0), 5)

def keo(a, f, t):
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    return cv2.remap(a, x - t * f[..., 0], y - t * f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)

def khung_noi(khoa, so, vong):
    """so khung di qua lan luot cac tu the khoa; vong: khep lai thanh chu ky"""
    cap = list(zip(khoa, khoa[1:] + khoa[:1])) if vong else list(zip(khoa, khoa[1:]))
    fl = [(dong(a, b), dong(b, a)) for a, b in cap]; ra = []
    for i in range(so):
        p = i * len(cap) / so if vong else i * len(cap) / max(1, so - 1); k = min(int(p), len(cap) - 1); t = p - k
        (a, b), (ab, ba) = cap[k], fl[k]; s = np.clip((t - .28) / .44, 0, 1); s = s * s * (3 - 2 * s)  # hinh di lien tuc, mau doi nhanh o giua cho do bong ma
        ra.append(keo(a, ab, t) * (1 - s) + keo(b, ba, 1 - t) * s)
    return ra

def uon(a, p, A):
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); u = x / w
    k = np.clip((.72 - u) / .72, 0, 1) ** 1.5
    return cv2.remap(a, x + (.008 * w * k * np.cos(p + u * 5)).astype(np.float32), y + (A * h * k * np.sin(p + u * 5) + .008 * h * np.sin(p)).astype(np.float32), cv2.INTER_LINEAR)

def dai_khung(ten, khung_, rong, cao, cot):
    hang = (len(khung_) + cot - 1) // cot; S = Image.new('RGBA', (rong * cot, cao * hang)); nho = []
    for i, f in enumerate(khung_):
        im = Image.fromarray(np.clip(f, 0, 255).round().astype(np.uint8), 'RGBa').resize((rong, cao), Image.LANCZOS).convert('RGBA'); nho.append(im)
        S.paste(im, (i % cot * rong, i // cot * cao))
    S.save(os.path.join(LOP, ten + '.webp'), quality=78, alpha_quality=86, method=4)
    return nho, hang

def loai(ten, dai, boi, nhanh=(), don=(), song=.025):
    """boi, nhanh, don: cac tu the (dau ben TRAI nhu hinh goc; dat lat=False bang cach lat truoc)"""
    tat = list(boi) + list(nhanh) + list(don)
    def tam(m):  # trong tam phan dac: than khong nhay giua cac tu the
        ys, xs = np.nonzero(np.array(m.getchannel('A')) > 128); return xs.mean(), ys.mean()
    T = [tam(m) for m in tat]
    nx = max(max(x, m.width - x) for m, (x, y) in zip(tat, T)); ny = max(max(y, m.height - y) for m, (x, y) in zip(tat, T))
    W, H = int(2 * nx * 1.08) // 2 * 2, int(2 * ny * 1.14) // 2 * 2
    def dat(i):
        m = tat[i]; x, y = T[i]; to = Image.new('RGBA', (W, H)); to.paste(m, (round(W / 2 - x), round(H / 2 - y))); return nhan(to)
    K = [dat(i) for i in range(len(tat))]; nb, nn = len(boi), len(nhanh)
    rong = min(320, round(dai * 1.65)); cao = round(rong * H / W / 2) * 2; c = 100 / rong; r = lambda z: round(float(z), 2)
    meta = lambda n, cot: [n, cot, -50, r(-cao * c / 2), 100, r(cao * c)]
    f = [uon(a, i / 30 * 2 * np.pi, song) for i, a in enumerate(khung_noi(K[:nb], 30, True))]
    nho, hang = dai_khung(ten, f, rong, cao, 6)
    bw, bh = rong // 2, cao // 2; B = Image.new('RGBA', (bw * 6, bh * hang))
    for i, k in enumerate(nho):
        al = cv2.GaussianBlur(np.array(k.getchannel('A').resize((bw, bh))), (0, 0), 3); m = Image.new('RGBA', (bw, bh), (2, 8, 30, 0)); m.putalpha(Image.fromarray(al)); B.paste(m, (i % 6 * bw, i // 6 * bh))
    B.save(os.path.join(LOP, ten + 'b.webp'), quality=55, method=4)
    C.ghi_bt(ten, {'anh': meta(30, 6)})
    if nn:
        dai_khung(ten + 'n', [uon(a, i / 16 * 2 * np.pi, song * 1.6) for i, a in enumerate(khung_noi(K[nb:nb + nn], 16, True))], rong, cao, 4)
        C.ghi_bt(ten + 'n', {'anh': meta(16, 4)})
    if don:
        dai_khung(ten + 'h', khung_noi(K[nb + nn:] + K[:1], 16, False), rong, cao, 4)  # ve lai dang boi o cuoi
        C.ghi_bt(ten + 'h', {'anh': meta(16, 4)})

def lat(ds): return [m.transpose(Image.FLIP_LEFT_RIGHT) for m in ds]

def loai_moi():
    mot = lambda t: lat(tach('ca/' + t, 1)[0])
    def chia(t, boi, don=()):
        p = mot(t); return [p[i] for i in boi], [p[i] for i in don]
    def ca(ten, dai, tep, boi=(0, 1, 2, 3), don=(), song=.03):
        b, d = chia(tep, boi, don); loai(ten, dai, b, (), d, song)
    # nam loai co du boi thuong, boi nhanh, trung don (goc-23..27). Tu the thu tu hang trung don co dau sao de len: bo
    for ten, dai, tep, song in [('cbtuoc', 190, 'goc-23', .03), ('crua', 176, 'goc-24', .008), ('cheo', 180, 'goc-25', .025), ('csam', 290, 'goc-26', .03), ('ctom', 104, 'goc-27', .012)]:
        b, n, d = tach('goc/' + tep, 3); loai(ten, dai, lat(b), lat(n), lat(d[:3]), song)
    # ca rong vang: boi tu ca-29, boi nhanh va trung don tu ca-31 (co lai cho bang co ca-29)
    a = mot('ca-29'); h = tach('ca/ca-31', 2); tren, duoi_ = lat(h[0]), lat(h[1])
    k = np.median([dien_tich(m) for m in (a[1], a[3])]) / np.median([dien_tich(m) for m in duoi_[1:]])
    co = lambda ds: [m.resize((round(m.width * k), round(m.height * k)), Image.LANCZOS) for m in ds]
    loai('ckimlong', 240, [a[1], a[3], co(duoi_)[3]], co(duoi_)[:3], co(tren)[:3] + [a[2]], .045)
    ca('choinuoc', 146, 'ca-13', song=.012)
    ca('cphale', 80, 'ca-14')
    ca('chonma', 128, 'ca-15', (1, 2, 3), (0,), .06)
    ca('cdungnham', 112, 'ca-16', (1, 3), (0, 2))
    ca('ctrang', 112, 'ca-17', song=.012)
    ca('cneon', 280, 'ca-18', (1, 3), (0, 2))
    ca('cmattroi', 170, 'ca-19', song=.012)
    ca('cgiapngoc', 290, 'ca-20', (1, 3), (0, 2))
    ca('culinh', 230, 'ca-30', (1, 2, 3), (0,), .05)
    q = tach(trang('chim/chim-42'), 1)[0]; loai('cconga', 108, lat(q), (), (), .04)
    p = lat(tach('chim/chim-52', 1)[0]); loai('cgiapda', 280, p[1:], (), p[:1], .03)
    # ca-32: nam loai ban nho (dau da quay sang phai)
    t = tach('ca/ca-32', 5)
    loai('cbtcon', 104, lat(t[0]), song=.035); loai('cruacon', 130, t[1], song=.008); loai('cheocon', 128, t[2], song=.025)
    loai('csamcon', 108, t[3][1:], (), t[3][:1], .035); loai('ctomcon', 92, t[4][:3], song=.012)
    os.remove(os.path.join(LOP, '_tam.webp'))

# ---------- nen san ----------
def nen():
    for vung, tep, xoay in [('luoi', 'ca/ca-25', True), ('longcung', 'chim/chim-16', True), ('vucsau', 'ca/ca-23', True), ('sanquai', 'ca/ca-24', True), ('bangcuc', 'chim/chim-23', False), ('mientay', 'chim/chim-17', True)]:
        a = np.array(Image.open(os.path.join(D, tep + '.webp')).convert('RGB')); m = np.zeros(a.shape[:2], np.uint8)
        d = np.array([(0, -34), (10, -10), (34, 0), (10, 10), (0, 34), (-10, 10), (-34, 0), (-10, -10)]) + (1247, 658)
        cv2.fillPoly(m, [d], 255); im = Image.fromarray(cv2.inpaint(a, cv2.dilate(m, np.ones((5, 5), np.uint8)), 6, cv2.INPAINT_TELEA))
        im.save(os.path.join(LOP, f'nen_{vung}_ngang.webp'), quality=82, method=6)
        doc = im.transpose(Image.ROTATE_90) if xoay else im.crop((459, 0, 885, 756)).resize((756, 1342), Image.LANCZOS)
        doc.save(os.path.join(LOP, f'nen_{vung}_doc.webp'), quality=82, method=6)

def bieu():
    for ten, tep in [('bieu_longcung', 'ca/ca-31')]:
        im = lat(tach(tep, 2)[1])[3]; im.thumbnail((300, 300), Image.LANCZOS); im.save(os.path.join(LOP, ten + '.webp'), quality=88, method=6)

if __name__ == '__main__':
    lam_sach()
    C.xe_gai = lambda *a: None; C.tiem_kich_bon_loa = lambda: None  # xe, may bay do chuga.py lo; o day chi dung lai dai ca cu
    C.bien_the()
    loai_moi(); nen(); bieu()
