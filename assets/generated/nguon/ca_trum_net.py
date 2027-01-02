# Ban NET cua trum ca (cadevn/lop), CHI DEV: cung bo cuc khung va cung o LU_ANH voi cadev/lop (ca_trum.py), chi to hon,
# de trum khong bi phong 3-6 lan khi ve (02/01/2027). g/luoi.js: luTrumSrc (may yeu van dung ban cadev).
# 3D (rong, quy, lunggu, thuyquai, badau): dung lai tu dai to canhd40 / canhd. casau (khung chu du an 288px) va crongthan
# (340px) khong co hinh goc lon hon: chi phong Lanczos va lam sac. Chay: python3 ca_trum_net.py [ten...]
import os, sys, json
import numpy as np, cv2
from PIL import Image, ImageFilter
import ca_trum as T
import ca_song as S
import chuga_ca as K

F = 1.4  # dung khung lam viec to gap F so voi ca_trum.py
RONG = {'v': 800, 'h': 560, 'z': 560}  # be ngang toi da mot o
RA = os.path.join(T.G, 'cadevn', 'lop'); TRAN = {'v': 2400, 'h': 900, 'z': 1100}  # KB
BOX = json.load(open(T.JB))

def ghi(ten, ds, cot, hau, q=72):
    h, w = ds[0].shape[:2]; Sh = np.zeros((h * -(-len(ds) // cot), w * cot, 4), np.uint8)
    for i, f in enumerate(ds): Sh[i // cot * h:(i // cot + 1) * h, i % cot * w:(i % cot + 1) * w] = f
    os.makedirs(RA, exist_ok=True); p = os.path.join(RA, ten + '.webp')
    for q in range(q, 40, -8):
        Image.fromarray(Sh).save(p, quality=q, alpha_quality=70, method=4)
        if os.path.getsize(p) <= TRAN[hau] * 1000: break
    print(ten, (w, h), os.path.getsize(p) // 1000, 'KB', flush=True)

def xuat(ten, hau, ds, upp, goc, cot):
    """cat dung hop don vi da ghi o ca_trum.json (hop cua ban thuong)"""
    n, _, bx, by, bw, bh = BOX[ten + hau]; assert n == len(ds)
    x0, y0, x1, y1 = (bx - goc[0]) / upp, (by - goc[1]) / upp, (bx + bw - goc[0]) / upp, (by + bh - goc[1]) / upp
    w = min(RONG[hau], round(x1 - x0)) // 2 * 2; h = round(w * bh / bw / 2) * 2
    M = np.float32([[w / (x1 - x0), 0, -x0 * w / (x1 - x0)], [0, h / (y1 - y0), -y0 * h / (y1 - y0)]])
    ra = [np.array(Image.fromarray(np.clip(cv2.warpAffine(f, M, (w, h), flags=cv2.INTER_LINEAR), 0, 255).round().astype(np.uint8), 'RGBa').convert('RGBA')) for f in ds]
    ghi(ten + hau, ra, cot, hau)

_dong = K.dong
def dong(a, b):  # dong chay tinh o co cua ca_trum.py roi phong len: chuyen dong giong het ban thuong
    H, W = a.shape[:2]; nho = (round(W / F), round(H / F))
    return cv2.resize(_dong(cv2.resize(a, nho, interpolation=cv2.INTER_AREA), cv2.resize(b, nho, interpolation=cv2.INTER_AREA)), (W, H)) * F

def ca(ten):
    tep, mau, manh = T.CA[ten]; n, cot, (bx, by, bw, bh) = T.lu_anh(ten)
    if ten == 'rong': tep, n = 'canhd/lop/rong.webp', 20  # dai to cua rong chi giu 20 khung
    elif ten != 'rong': tep = 'canhd40/lop/%s.webp' % ten; n = (n + 1) // 2
    ds = T.dai(tep, n, cot); h, w = ds[0].shape[:2]; k = min(1, 420 * F / w)
    ds = [cv2.resize(a, (round(w * k), round(h * k)), interpolation=cv2.INTER_AREA) for a in ds]; h, w = ds[0].shape[:2]; upp = bw / w
    p = round(w * .3); ds = T.dem(ds, p); goc = (bx - p * upp, by - p * upp); gx, gy = T.luoi_toa(ds[0])
    K.dong = dong; boi = T.vong(ds, T.NV); K.dong = _dong; than = T.Than(boi[0], manh)
    v = [T.hat_quanh(S.danh_bong(a, i / T.NV * T.TAU, dict(he=F, net=.6, tuong=.28, dam=1.1, ria=.5, van=.16, vien=tuple(min(255, c + 110) for c in mau), quang=mau), gx, gy), i, T.NV, mau) for i, a in enumerate(boi)]
    xuat(ten, 'v', v, upp, goc, 8)
    xuat(ten, 'h', T.khung_trung(v, than, mau), upp, goc, 6)
    xuat(ten, 'z', T.khung_chet(v, than, mau), upp, goc, 6)

def phong(ten, he, ra=None):
    """khong co hinh goc lon hon: phong tung o roi lam sac"""

    im = Image.open(os.path.join(T.LOP, ten + '.webp')).convert('RGBA'); n, cot = ra; hang = -(-n // cot); cw, ch = im.width // cot, im.height // hang; w, h = round(cw * he), round(ch * he); ds = []
    for i in range(n):
        o = im.crop((i % cot * cw, i // cot * ch, (i % cot + 1) * cw, (i // cot + 1) * ch)).convert('RGBa').resize((w, h), Image.LANCZOS)
        o = o.filter(ImageFilter.UnsharpMask(radius=1.4, percent=90, threshold=1)).convert('RGBA'); ds.append(np.array(o))
    ghi(ten, ds, cot, 'v' if ten.endswith('v') or n >= 48 else 'h' if n == 24 else 'z')

PHONG = {'casau': (48, 8), 'casauh': (24, 6), 'casauz': (30, 6), 'crongthanv': (48, 8), 'crongthanh': (24, 6), 'crongthanz': (30, 6)}
if __name__ == '__main__':
    for t in sys.argv[1:] or ['thuyquai', 'badau', 'lunggu', 'quy', 'rong', 'casau', 'crongthan']:
        if t in T.CA and t != 'crongthan': ca(t)
        else:
            for ten, x in PHONG.items():
                if ten.startswith(t): phong(ten, 1.7, x)
