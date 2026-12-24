# python sauo_xuat.py <thu muc png cua sauo.py> [anh xem thu] : nen webp vao du an (giu ten, co anh), ghep ban cua hai o bai
import sys, os
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LOP = {'vuontrai': ['nen', 'cay', 'trai', 'ong'], 'caothe': ['nen', 'the', 'xu'], 'leothap': ['nen', 'thap', 'nguoi'],
       'vongquay': ['nen', 'vong', 'kim'], 'pokerdoi': ['nen', 'l1', 'l2', 'moi', 'giu'], 'baicao': ['nen', 'j', 'q', 'k', 'chin']}
mo = lambda t, n=640: Image.open(os.path.join(D, t + '.png')).convert('RGBA').resize((n, n), Image.LANCZOS)

def ban(nen):  # ban cua bo da co (tienlen/o_ban), ep phoi canh, co bong, chong bai up
    b = Image.open(os.path.join(G, 'tienlen/lop/o_ban.webp')).convert('RGBA'); b = b.crop(b.getbbox())
    b = b.resize((690, 420), Image.LANCZOS); x, y = (640 - b.width) // 2, 248
    bong = Image.new('RGBA', (640, 640)); bong.paste((0, 0, 0, 190), (x, y + 22), b.getchannel('A')); bong = bong.filter(ImageFilter.GaussianBlur(16))
    nen.alpha_composite(bong); lop = Image.new('RGBA', (640, 640)); lop.paste(b, (x, y)); nen.alpha_composite(lop)
    # den roi giua mat ban
    s = Image.new('L', (640, 640), 0); ImageDraw.Draw(s).ellipse((150, 300, 490, 520), fill=46); s = s.filter(ImageFilter.GaussianBlur(50))
    nen.paste((255, 226, 170), (0, 0), s)
    xep = mo('bo-bai'); v = Image.new('RGBA', (640, 640)); v.paste((0, 0, 0, 150), (7, 12), xep.getchannel('A')); nen.alpha_composite(v.filter(ImageFilter.GaussianBlur(7))); nen.alpha_composite(xep)
    return nen

xem, tong = [], 0
def luu(im, f, q=82):
    global tong
    p = os.path.join(G, f); im.save(p, quality=q, method=6); tong += os.path.getsize(p)

for tro, ds in LOP.items():
    o = Image.new('RGBA', (640, 640))
    for n in ds:
        im = mo(f'{tro}-{n}')
        if n == 'nen':
            if tro in ('pokerdoi', 'baicao'):
                im = ban(im)
            luu(im.convert('RGB'), f'{tro}/lop/nen.webp', 80)
        else:
            im.putalpha(im.getchannel('A').point(lambda a: 0 if a < 3 else a)); luu(im, f'{tro}/lop/{n}.webp')
        o.alpha_composite(im)
    xem.append(o)
for k in ['man', 'chom', 'khe', 'mang', 'thanh', 'xoai', 'dua', 'ong']:
    luu(mo('trai-' + k, 240), f'vuontrai/lop/s_{k}.webp', 86)
print('tong', tong // 1024, 'KB')
if len(sys.argv) > 2:
    s = Image.new('RGB', (1290, 860), (20, 10, 30))
    for i, o in enumerate(xem):
        toi = Image.new('RGBA', (640, 640)); d = ImageDraw.Draw(toi)
        for y in range(int(640 * .74), 640):
            d.line((0, y, 640, y), fill=(11, 0, 16, int(208 * (y - 640 * .74) / (640 * .26))))
        o.alpha_composite(toi); s.paste(o.convert('RGB').resize((420, 420), Image.LANCZOS), (i % 3 * 430, i // 3 * 430))
    s.save(sys.argv[2])
