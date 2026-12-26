# Nguoi chia bai cua Casino Live: lay anh san co (dealer/lop/nguoi.webp) roi ve ao kin co dung, tay dai len phan vai va canh tay, moi ban mot mau ao.
# Chay: python3 nguoi.py  -> ../lop/<ban>_nguoi.webp
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); G = f'{D}/../..'
goc = Image.open(f'{G}/dealer/lop/nguoi.webp').convert('RGBA'); W, H = goc.size
A = np.asarray(goc, np.float32); al = A[..., 3:] / 255; rgb = A[..., :3].copy()
R, Gr, B = np.moveaxis(rgb, 2, 0); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); K = 4
muot = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mo = lambda m, r: np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
def ve(f): # ve o co gap bon roi thu nho cho min
    l = Image.new('L', (W * K, H * K), 0); f(ImageDraw.Draw(l)); return np.asarray(l.resize((W, H), Image.LANCZOS), np.float32) / 255
P = lambda *d: [(x * K, y * K) for x, y in d]
def cong(d, n=24): # duong cong muot qua cac diem
    d = [d[0], *d, d[-1]]; r = []
    for i in range(1, len(d) - 2):
        a, b, c, e = map(np.array, d[i - 1:i + 3])
        r += [tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3)) for t in np.linspace(0, 1, n, endpoint=False)]
    return r + [d[-1]]

toc = (1 - muot(R, 42, 82)) * (((xx > 335) & (yy < 418)) | ((xx < 254) & (yy < 264))) # toc phu len ao
VIEN = cong([(126, 305), (175, 323), (227, 343), (255, 359), (300, 396), (333, 367), (377, 343)]) + cong([(427, 324), (473, 308)])
nguc = ve(lambda d: d.polygon(P((90, 235), (246, 235), (352, 235), (500, 235), (500, 300), *VIEN[::-1], (110, 300)), fill=255))
tayT = ve(lambda d: d.polygon(P((80, 356), (113, 357), (174, 373), (179, 402), (182, 470), (178, 520), (199, 543), (166, 584), (80, 600)), fill=255))
tayP = ve(lambda d: d.polygon(P((436, 373), (482, 361), (560, 361), (560, 520), (529, 535), (492, 570), (430, 570), (426, 405)), fill=255))
da = muot(Gr / np.maximum(R, 1), .36, .48) * muot(R, 40, 75)
nguc *= np.maximum(da, (xx > 256) & (xx < 336)); tay = np.maximum(tayT, tayP) * muot(Gr / np.maximum(R, 1), .28, .42) * muot(R, 12, 32) # lay ca phan tay trong bong toi
cotren = [(247, 232), (262, 240), (282, 246), (304, 248), (328, 246), (352, 238)]; coduoi = [(243, 250), (262, 262), (284, 270), (304, 273), (328, 271), (356, 262)]
co = ve(lambda d: d.polygon(P(*cong(cotren), *cong(coduoi)[::-1]), fill=255))
mat = np.clip(np.maximum(np.maximum(nguc, tay), co) * (1 - toc), 0, 1)

# Do bong: giu khoi sang toi cua vai va tay, lam phang nguc, them nep lua
L = R / 255; mem = lambda m, r: mo(L * m, r) / np.maximum(mo(m, r), .02)
sn = mem((nguc > .5) * 1., 20) * .55 + .33; st = mem((tay > .5) * 1., 3.2)
rng = np.random.default_rng(7)
def nep(a, b, goc_, s): # nhieu keo dai theo mot huong
    n = Image.fromarray((rng.random((b, a)) * 255).astype(np.uint8)).resize((1200, 1200), Image.BICUBIC).rotate(goc_, Image.BICUBIC).crop((300, 280, 900, 920))
    return (np.asarray(n, np.float32) / 255 - .5) * s
t = np.where(tay > nguc, np.clip((st - .3) / .68, 0, 1) ** 1.6 + nep(4, 40, 16, .55) * (xx < 300) + nep(4, 40, -22, .55) * (xx >= 300), np.clip((sn - .36) / .58, 0, 1) ** 1.5 + nep(5, 30, 24, .2) * (xx < 300) + nep(5, 30, -24, .2) * (xx >= 300))
t = t - .3 * mo(ve(lambda d: d.line(P(*VIEN), fill=255, width=9 * K)), 5) - .35 * mo(co, 7) * (1 - co)
tco = .6 - .5 * np.abs((xx - 296) / 62) ** 2 - .35 * muot(246 - yy, -8, 8); t = np.where(co > .5, tco, t)
moc = [0, .3, .58, .82, 1]; mau = np.array([(34, 0, 6), (92, 5, 19), (146, 14, 33), (186, 34, 52), (216, 84, 94)], np.float32)
vai = np.stack([np.interp(np.clip(t, 0, 1), moc, mau[:, i]) for i in range(3)], -1)
rgb = rgb * (1 - mat[..., None]) + vai * mat[..., None]

# Vien chi vang: co ao, duong nguc, cua tay, ba nut that
vang = np.maximum.reduce([ve(lambda d, x=x, w=w: d.line(P(*x), fill=255, width=round(w * K), joint='curve')) for x, w in
    [(cong(cotren), 2.4), (cong(coduoi), 1.8), (VIEN[:-26], 2), (VIEN[-25:], 2), ([(199, 541), (166, 582)], 3), ([(529, 534), (492, 569)], 3)]])
nut = ve(lambda d: [d.ellipse(P((x - r, y - r), (x + r, y + r))[0] + P((x - r, y - r), (x + r, y + r))[1], fill=255) for x, y, r in ((304, 262, 3.6), (302, 292, 3.6), (301, 322, 3.6), (300, 352, 3.6))])
vang = np.maximum(vang, nut) * (1 - toc)
cv = np.array((206, 158, 84), np.float32) * (.72 + .5 * mo(rng.random((H, W)), .8)[..., None]); cv = cv + 50 * (nut * (((xx * .7 + yy) % 7) < 3))[..., None]
bong = np.clip(mo(vang, 1.6) - vang, 0, 1)[..., None] * .5 * mat[..., None]
rgb = rgb * (1 - bong); rgb = rgb * (1 - vang[..., None]) + cv * vang[..., None]
# Ria toc con am do cua phong nen cu
ria = (((yy < 262) & ((xx > 372) | (xx < 226))) | ((yy > 290) & (yy < 418) & (xx > 345) & (xx < 450) & (R < 75) & (mat < .5))) * (1 - muot(Gr / np.maximum(R, 1), .4, .52)); xam = rgb.mean(-1, keepdims=True) * np.array((.75, .62, .58))
rgb = rgb * (1 - ria[..., None]) + xam * ria[..., None]
rgb = np.clip(rgb, 0, 255)

# Doi mau lua do sang mau ban; chi vang, da, toc giu nguyen
r, g, b = np.moveaxis(rgb, 2, 0); lua = np.where(yy > 226, 1 - muot(g / np.maximum(r, 1), .4, .52), 0) * muot(r, 4, 14) * np.where(mat > .5, 1, (1 - toc) * (yy > 290) * (yy < 552) * (xx > 100) * (1 - (tayT + tayP) * (yy > 545)))
sang = np.clip((r * .8 + g * .2) / 200, 0, 1.15)
MAU = {'longho': None, 'baccarat': (118, 44, 168), 'roulette': (8, 122, 78), 'sicbo': (58, 54, 66), 'xocdia': (20, 84, 158)}
for ten, m in MAU.items():
    o = rgb
    if m:
        m = np.array(m, np.float32); l = sang[..., None]; ao = m * l * 1.25 + 90 * np.clip(l - .72, 0, 1); o = rgb * (1 - lua[..., None]) + ao * lua[..., None]
    im = Image.fromarray(np.dstack([np.clip(o, 0, 255), al * 255]).round().astype(np.uint8), 'RGBA')
    im.resize((450, 480), Image.LANCZOS).save(f'{D}/../lop/{ten}_nguoi.webp', quality=84, alpha_quality=88, method=6)
