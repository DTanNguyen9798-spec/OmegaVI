# Lop vien mem cua ca map, dung chung cho camap_xuat.py va hd.py
import numpy as np
from PIL import Image, ImageFilter
def nang(a, bh, tp):  # bao hoa, tuong phan
    y = (a @ np.array([.3, .59, .11], np.float32))[..., None]; a = np.clip(y + (a - y) * bh, 0, 1); return a * (1 - tp) + a * a * (3 - 2 * a) * tp
def vien(im, mau, r, manh, chinh):  # lop vien mem sau vat
    a = np.asarray(im, np.float32) / 255; al = a[..., 3]; c = nang(a[..., :3], *chinh)
    b = np.clip(np.asarray(im.getchannel('A').filter(ImageFilter.GaussianBlur(r)), np.float32) / 255 * manh[0], 0, 1) * manh[1] * (1 - al)
    t = al + b; c = (c * al[..., None] + np.array(mau, np.float32) / 255 * b[..., None]) / np.maximum(t, 1e-4)[..., None]
    return Image.fromarray((np.clip(np.dstack([c, t]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
