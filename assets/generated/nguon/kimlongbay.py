# Rong Kim Long bay (boss thuong moi o Me Luoi va Long Cung, bien the cua 'rong', he so khong doi). CHI DEV.
# Khung that chup tu bo xuong luoi cua chu du an gui (v3-kimlong: boss/luoi-kimlong.* + dev/boss-v3-sv.js: CU.kimlong) bang Chromium khong dau:
# cadev/lop/ckimlongbay.webp (48 khung boi 6x8), ckimlongbayn (30 khung lao 6x5), ckimlongbayh (24 khung trung don 6x4), ckimlongbayz (30 khung ha: quan, nut sang, tan thanh tan lua),
# ckimlongbayb (bong).
# In ra LU_ANH de chep vao g/luoi.js. Chay: python3 kimlongbay.py   (can node + playwright, numpy, pillow)
import os, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(N); RA = os.path.join(A, 'cadev', 'lop')
BO = {'': (48, 6), 'n': (30, 6), 'h': (24, 6), 'z': (30, 6)}
W, H, DAI, O = 1400, 1000, 1000, 640   # san ve, be ngang rong tren san, be ngang than trong o

def chup():  # kimlongbay_chup.js ghi tung cap khung (nen den, nen trang) vao thu muc tam
    ra = {}
    with tempfile.TemporaryDirectory() as tam:
        subprocess.run(['node', os.path.join(N, 'kimlongbay_chup.js'), tam, str(W), str(H), str(DAI)] + [f'{bo or "m"}:{n}' for bo, (n, _) in BO.items()], check=True)
        for bo, (n, _) in BO.items():
            ds = []
            for i in range(n):
                d, t = (np.asarray(Image.open(os.path.join(tam, f'{bo or "m"}{i}{c}.png')).convert('RGB')).astype(np.float32) / 255 for c in 'dt')
                a = np.clip(1 - (t - d).mean(2), 0, 1); ds.append(np.dstack([d, a]))   # nen den va nen trang -> alpha; mau da nhan san alpha
            ra[bo] = ds
    return ra

def tan(ds):  # ha: than tan dan tu duoi toi dau, mep tan chay sang, tan lua bay len; khung cuoi tat han
    h, w = ds[0].shape[:2]; rng = np.random.default_rng(5)
    on = np.asarray(Image.fromarray((rng.random((h // 24, w // 24)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255
    on = .75 * on + .25 * np.linspace(0, 1, w)[None, :]
    ys, xs = np.nonzero(ds[0][..., 3] > .5); chon = rng.choice(len(ys), 260); n = len(ds); ra = []
    for i, d in enumerate(ds):
        u = i / (n - 1); nguong = -.08 + 1.2 * np.clip((u - .25) / .7, 0, 1)
        con = np.clip((on - nguong) * 14, 0, 1)[..., None]; mep = (np.clip(1 - np.abs(on - nguong - .04) * 18, 0, 1) * (u > .25))[..., None]
        f = d * con; f[..., :3] = np.clip(f[..., :3] + mep * f[..., 3:] * np.array((1, .65, .15)), 0, 1)
        if u > .25:
            L = Image.new('RGBA', (w, h)); ve = ImageDraw.Draw(L)
            for k, j in enumerate(chon):
                t = (u - .25 - (k % 13) * .03) / .45
                if 0 < t < 1:
                    x, y, r = xs[j] + (k % 7 - 3) * 22 * t, ys[j] - (60 + k % 90) * t, 5 * (1 - t) + 1
                    ve.ellipse((x - r, y - r, x + r, y + r), fill=(255, 150 + k % 90, 40, int(255 * (1 - t))))
            e = np.asarray(L).astype(np.float32) / 255; ea = e[..., 3:]
            f[..., :3] = np.clip(e[..., :3] * ea + f[..., :3] * (1 - ea), 0, 1); f[..., 3:] = ea + f[..., 3:] * (1 - ea)
        ra.append(f * (1 - np.clip((u - .9) / .1, 0, 1)))
    return ra

def hop(ds):
    m = np.max([d[..., 3] for d in ds], 0) > .03; ys, xs = np.nonzero(m)
    return xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3

if __name__ == '__main__':
    ra = chup(); ra['z'] = tan(ra['z']); x0, y0, x1, y1 = hop(ra['']); than = x1 - x0; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; k = O / than
    for bo, (n, cot) in BO.items():
        a0, b0, a1, b1 = hop(ra[bo]); w, h = round((a1 - a0) * k), round((b1 - b0) * k); S = Image.new('RGBA', (cot * w, -(-n // cot) * h)); B = []
        for i, d in enumerate(ra[bo]):
            f = d[b0:b1, a0:a1]; u = Image.fromarray((f * 255).round().astype(np.uint8), 'RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
            u = u.filter(ImageFilter.UnsharpMask(1, 60, 2)); S.paste(u, (i % cot * w, i // cot * h)); B.append(u)
        p = os.path.join(RA, f'ckimlongbay{bo}.webp'); S.save(p, quality=68, alpha_quality=70, method=6)
        print(f"ckimlongbay{bo}: [{n}, {cot}, {(a0 - cx) / than * 100:.2f}, {(b0 - cy) / than * 100:.2f}, {(a1 - a0) / than * 100:.2f}, {(b1 - b0) / than * 100:.2f}],  o {w}x{h} {os.path.getsize(p) // 1024} KB")
        if not bo:
            bw, bh = round(w * 103 / w), round(h * 103 / w); T = Image.new('RGBA', (cot * bw, -(-n // cot) * bh))
            for i, u in enumerate(B):
                al = u.getchannel('A').resize((bw, bh), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2)); o = Image.new('RGBA', (bw, bh), (2, 8, 26, 0)); o.putalpha(al); T.paste(o, (i % cot * bw, i // cot * bh))
            T.save(os.path.join(RA, 'ckimlongbayb.webp'), quality=60, alpha_quality=60, method=6)
