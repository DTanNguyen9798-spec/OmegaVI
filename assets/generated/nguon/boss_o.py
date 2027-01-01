# O sanh dong cua tro Boss Lon: 12 khung 320x400, rong vang vo cot sang, be sung vang khai hoa. Dung sau boss_dai.py va boss_sung.py.
import os
import numpy as np
from PIL import Image
B = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'boss')
mo = lambda n: Image.open(os.path.join(B, n)).convert('RGBA')
W, H, N = 320, 400, 12
di, sung, xu, fx, cot = mo('dai-hoanglong-di.webp'), mo('sung.webp'), mo('xu.webp'), mo('fx.webp'), mo('cot.webp')
cw, ch = di.width // 8, di.height // 6
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def cong(nen, lop, x, y, a=1.):
    """cong sang (hinh nen den)"""
    L = Image.new('RGB', (W, H)); L.paste(lop.convert('RGB'), (int(x), int(y)))
    return Image.fromarray(np.clip(np.array(nen.convert('RGB'), np.float32) + np.array(L, np.float32) * a, 0, 255).astype(np.uint8)).convert('RGBA')

ra = []
for i in range(N):
    t = i / N
    d = np.hypot(xx - 160, (yy - 150) * .85); g = np.arctan2(yy - 150, xx - 160)
    tia = (.5 + .5 * np.cos(g * 12 + t * 2 * np.pi)) ** 6 * np.clip(d / 90, 0, 1) * np.clip(1 - d / 330, 0, 1)
    k = np.clip(1 - d / 250, 0, 1)[..., None]
    nen = np.array([30, 6, 4]) + k ** 1.5 * np.array([170, 82, 6]) + tia[..., None] * np.array([150, 100, 20])
    nen[..., :] *= (1 - .6 * np.clip((yy - 300) / 100, 0, 1))[..., None]
    im = Image.fromarray(nen.clip(0, 255).astype(np.uint8)).convert('RGBA')
    im = cong(im, cot.crop((200, 0, 400, 600)).resize((170, 400)), 75 + 3 * np.sin(2 * np.pi * t), -70, .55)
    k4 = i * 4; o = di.crop((k4 % 8 * cw, k4 // 8 * ch, k4 % 8 * cw + cw, k4 // 8 * ch + ch)); rong = 340; o = o.resize((rong, int(rong * ch / cw)), Image.LANCZOS)
    im.alpha_composite(o, (-10, 20))
    b = sung.crop((720, 0, 1080, 520)).resize((200, 289), Image.LANCZOS); lui = 6 if i % 4 == 0 else 2 if i % 4 == 1 else 0
    im.alpha_composite(b, (60, 225 + lui))
    m = fx.crop((i % 4 * 200, 600, i % 4 * 200 + 200, 800)).rotate(-90).resize((130, 130)); im = cong(im, m, 95, 185, .85)
    for j in range(7):
        u = (t + j / 7) % 1; x = 160 + np.sin(j * 2.4) * (40 + 110 * np.sin(np.pi * u)); y = 120 + 230 * u * u - 60 * np.sin(np.pi * u)
        f = (i + j) % 6; c = xu.crop((f * 96, 0, f * 96 + 96, 96)).resize((30 + j % 3 * 6,) * 2, Image.LANCZOS); im.alpha_composite(c, (int(x) - 16, int(y)))
    ra.append(im.convert('RGB'))
ra[0].save(os.path.join(B, 'o-bosslon.webp'), save_all=True, append_images=ra[1:], duration=90, loop=0, quality=72, method=4)
print(os.path.getsize(os.path.join(B, 'o-bosslon.webp')) // 1024, 'KB')
