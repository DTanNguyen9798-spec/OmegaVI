# Ghep hinh khu Casino Live: nen mau rieng tung ban (live/lop/<ban>_nen.webp) va cum vat chu de cat sat (<ban>_vat.webp).
# Nguoi chia (<ban>_nguoi.webp): nguoi.py
# Chay: python3 vat.py <tam> && python3 ghep.py <tam>. Rong Ho ghep tu dau rong, dau ho co san: hai dau quay lung nhau, khong huc nhau.
import sys, os, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageOps

TAM = sys.argv[1]; G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); RA = f'{G}/live/lop'
W, H = 600, 860
MAU = {'longho': ('#b0121e', '#1747b8', '#ffc24a'), 'baccarat': ('#7a1fc4', '#2a0a55', '#ff9df2'), 'roulette': ('#0f9e5c', '#04331f', '#d8ff9a'),
       'sicbo': ('#e8590c', '#6a0a12', '#ffe07a'), 'xocdia': ('#0a93b8', '#062a52', '#9ffcff')}
rgb = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5))

def toa(g, tam, r, m, a):
    l = Image.new('L', g.size, 0); ImageDraw.Draw(l).ellipse((tam[0] - r, tam[1] - r, tam[0] + r, tam[1] + r), fill=a)
    g.paste(Image.new('RGB', g.size, rgb(m)), (0, 0), l.filter(ImageFilter.GaussianBlur(r * .5)))

def nen(ten):
    a, b, s = MAU[ten]; random.seed(ten)
    if ten == 'longho': # chia cheo: do ben rong, xanh ben ho
        g = Image.new('RGB', (W, H), rgb(a)); ImageDraw.Draw(g).polygon([(W, 90), (W, H), (0, H), (0, 640)], fill=rgb(b))
        g = g.filter(ImageFilter.GaussianBlur(6)); toa(g, (120, 200), 260, '#ff5a2a', 210); toa(g, (480, 560), 260, '#3aa0ff', 210)
        ImageDraw.Draw(g).line([(-10, 645), (610, 85)], fill=rgb(s), width=10)
    else:
        g = Image.composite(Image.new('RGB', (W, H), rgb(b)), Image.new('RGB', (W, H), rgb(a)), Image.linear_gradient('L').resize((W, H)))
        toa(g, (W / 2, 300), 330, a, 255); toa(g, (W / 2, 330), 190, s, 120)
    tia = Image.new('L', (W * 2, H * 2), 0); d = ImageDraw.Draw(tia) # tia sang toa tu sau nguoi
    for i in range(18):
        x = i * math.pi / 9; d.polygon([(W, 560)] + [(W + 2000 * math.cos(x + e), 560 + 2000 * math.sin(x + e)) for e in (0, .11)], fill=38)
    g.paste(Image.new('RGB', (W, H), rgb(s)), (0, 0), tia.resize((W, H)))
    hat = Image.new('L', (W, H), 0); d = ImageDraw.Draw(hat)
    for _ in range(130):
        x, y, r = random.uniform(0, W), random.uniform(0, H * .8), random.choice((1.5, 2, 2.5, 3, 5, 9))
        d.ellipse((x - r, y - r, x + r, y + r), fill=random.randint(70, 220) if r < 5 else 60)
    g.paste(Image.new('RGB', (W, H), rgb(s)), (0, 0), hat.filter(ImageFilter.GaussianBlur(1.2)))
    g.save(f'{RA}/{ten}_nen.webp', quality=80, method=6)

def quang(im, m, r=14, a=.85): # vien sang quanh vat de noi khoi nen
    nen_ = Image.new('RGBA', (im.width + r * 4, im.height + r * 4), (0, 0, 0, 0)); nen_.alpha_composite(im, (r * 2, r * 2))
    l = nen_.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * a))
    q = Image.new('RGBA', nen_.size, rgb(m) + (0,)); q.putalpha(l); q.alpha_composite(nen_); return q

def luu(ten, im, rong=440):
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    if im.width > rong: im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)
    im.save(f'{RA}/{ten}_vat.webp', quality=80, alpha_quality=80, method=6)

def rong_ho():
    mo = lambda f: Image.open(f'{G}/longho/lop/{f}.webp').convert('RGBA')
    r = ImageOps.mirror(mo('daurong')); h = ImageOps.mirror(mo('dauho'))
    im = Image.new('RGBA', (780, 620), (0, 0, 0, 0))
    im.alpha_composite(quang(r.resize((440, round(440 * r.height / r.width)), Image.LANCZOS), '#ffb02a'), (0, 0))
    im.alpha_composite(quang(h.resize((440, round(440 * h.height / h.width)), Image.LANCZOS), '#6fd0ff'), (270, 130))
    luu('longho', im, 500)

for t in MAU: nen(t)
rong_ho()
for t in ('baccarat', 'roulette', 'sicbo', 'xocdia'): luu(t, quang(Image.open(f'{TAM}/{t}.png').convert('RGBA'), MAU[t][2], 16, .55))
