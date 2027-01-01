# Dai no cua hai tro ban may bay, xe tang: noi suy luong quang giua cac khung chu du an gui (xedot2.py da cat san) thanh 32 khung. Chay lai: python3 xe_no.py
# (chi chay khi dai chua noi suy: dai da du 32 khung thi bo qua)
import os
import numpy as np, cv2
from PIL import Image

A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SO = 32

def giua(a, b, t):
    xam = lambda v: cv2.cvtColor((v[..., :3] * v[..., 3:] / 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)
    def luong(x, y): return cv2.calcOpticalFlowFarneback(xam(x), xam(y), None, .5, 4, 25, 4, 7, 1.5, 0)
    H, W = a.shape[:2]; gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    def keo(v, f, k):
        p = v.astype(np.float32).copy(); p[..., :3] *= p[..., 3:] / 255
        return cv2.remap(p, gx - f[..., 0] * k, gy - f[..., 1] * k, cv2.INTER_LINEAR)
    p = keo(a, luong(a, b), t) * (1 - t) + keo(b, luong(b, a), 1 - t) * t
    al = p[..., 3:]; p[..., :3] = p[..., :3] * 255 / np.maximum(al, 1)
    return p.clip(0, 255).astype(np.uint8)

for tro in ('khongchien', 'thietgiap'):
    for ten in ('no', 'noto', 'nodien', 'nocam'):
        noi = os.path.join(A, tro, 'lop', ten + '.webp'); im = np.array(Image.open(noi).convert('RGBA')); o = im.shape[0]; n = im.shape[1] // o
        if n >= SO: continue
        ds = [im[:, i * o:(i + 1) * o] for i in range(n)]; ra = []
        for j in range(SO):
            u = j * (n - 1) / (SO - 1); i = min(n - 2, int(u)); k = giua(ds[i], ds[i + 1], u - i)
            if j >= SO - 4: k = k.copy(); k[..., 3] = (k[..., 3] * (SO - j) / 5).astype(np.uint8)  # bon khung cuoi tan dan
            ra.append(k)
        Image.fromarray(np.concatenate(ra, 1)).save(noi, quality=50, alpha_quality=55, method=6)
        print(tro, ten, n, '->', SO, os.path.getsize(noi))
