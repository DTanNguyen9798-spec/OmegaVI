# Hinh o sanh cua Lo To (ve bang Pillow): python3 loto.py  -> assets/generated/loto/lop/{nen,to,bi,bui}.webp
import os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'loto', 'lop')
S = 640
random.seed(7)
def font(n):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf']:
        if os.path.exists(f):
            return ImageFont.truetype(f, n)
def radial(size, trong, ngoai, cx=.5, cy=.5, r=.75):
    m = Image.radial_gradient('L').resize((int(size * r * 2),) * 2)
    mat = Image.new('L', (size, size), 255)
    mat.paste(m, (int(size * cx - m.width / 2), int(size * cy - m.height / 2)))
    return Image.composite(Image.new('RGB', (size, size), ngoai), Image.new('RGB', (size, size), trong), mat)
def luu(im, ten, q=82):
    im.save(os.path.join(D, ten + '.webp'), 'WEBP', quality=q, method=6)

# Nen: son mai do tham, anh den ben tren, tia mo
nen = radial(S, (150, 44, 26), (26, 7, 5), .5, .32)
tia = Image.new('L', (S, S), 0)
d = ImageDraw.Draw(tia)
for a in range(0, 360, 18):
    d.pieslice([-S // 2, -S // 2 - 110, S + S // 2, S + S // 2 - 110], a, a + 6, fill=26)
nen.paste(Image.new('RGB', (S, S), (255, 190, 90)), (0, 0), tia.filter(ImageFilter.GaussianBlur(7)))
luu(nen, 'nen')

# To giay nga, so muc do, ba o da keu
W, H = 500, 250
to = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(to)
d.rounded_rectangle([0, 0, W - 1, H - 1], 20, fill=(240, 226, 190, 255), outline=(122, 26, 20, 255), width=10)
d.rounded_rectangle([17, 17, W - 18, H - 18], 8, outline=(122, 26, 20, 255), width=3)
hang = [[5, 0, 23, 0, 41, 58, 0, 77, 0], [0, 14, 0, 36, 0, 52, 63, 0, 89], [8, 19, 0, 0, 47, 0, 68, 72, 0]]
for r, h in enumerate(hang):
    for c, n in enumerate(h):
        x, y = 24 + c * 50, 25 + r * 68
        if not n:
            d.rectangle([x + 2, y, x + 48, y + 62], fill=(122, 26, 20, 38))
            continue
        keu = n in (23, 41, 52, 68, 58)
        if keu:
            d.ellipse([x + 1, y + 7, x + 49, y + 55], fill=(122, 20, 14, 255), outline=(240, 196, 106, 255), width=4)
        d.text((x + 25, y + 31), str(n), font=font(27), anchor='mm', fill=(255, 233, 176, 255) if keu else (74, 13, 8, 255))
lop = Image.new('RGBA', (S, S), (0, 0, 0, 0))
xoay = to.rotate(7, expand=True, resample=Image.BICUBIC)
bong = Image.new('RGBA', xoay.size, (0, 0, 0, 0))
bong.paste((0, 0, 0, 170), (0, 0), xoay.getchannel('A'))
p = ((S - xoay.width) // 2, 265)
lop.alpha_composite(bong.filter(ImageFilter.GaussianBlur(9)), (p[0] + 6, p[1] + 18))
lop.alpha_composite(xoay, p)
luu(lop, 'to')

# Qua bi nga vien dong
def cau(r, so):
    k = r * 2
    c = radial(k, (255, 253, 242), (140, 112, 66), .36, .28, .8).convert('RGBA')
    d = ImageDraw.Draw(c)
    m = int(r * .42)
    d.ellipse([m, m, k - m, k - m], outline=(138, 26, 18, 255), width=max(4, r // 12))
    d.ellipse([m + r // 9, m + r // 9, k - m - r // 9, k - m - r // 9], outline=(216, 162, 70, 255), width=max(2, r // 30))
    d.text((r, r + 1), so, font=font(int(r * .56)), anchor='mm', fill=(90, 13, 8, 255))
    mat = Image.new('L', (k * 4, k * 4), 0)
    ImageDraw.Draw(mat).ellipse([0, 0, k * 4 - 1, k * 4 - 1], fill=255)
    c.putalpha(mat.resize((k, k), Image.LANCZOS))
    return c
bi = Image.new('RGBA', (S, S), (0, 0, 0, 0))
for r, x, y, so in [(112, 232, 58, '68'), (66, 90, 160, '23'), (54, 468, 190, '41')]:
    c = cau(r, so)
    bong = Image.new('RGBA', c.size, (0, 0, 0, 0))
    bong.paste((0, 0, 0, 150), (0, 0), c.getchannel('A'))
    bi.alpha_composite(bong.filter(ImageFilter.GaussianBlur(8)), (x + 8, y + 14))
    bi.alpha_composite(c, (x, y))
luu(bi, 'bi')

# Bui vang
bui = Image.new('RGBA', (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(bui)
for _ in range(70):
    x, y, r = random.randrange(S), random.randrange(S), random.choice([1, 2, 2, 3])
    d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 214, 130, random.randrange(70, 210)))
luu(bui, 'bui')
