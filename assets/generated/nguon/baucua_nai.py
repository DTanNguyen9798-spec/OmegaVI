# Nai Bau Cua ban dam cho co nho: gac go mun day, mat nau sam, mom mau kem. Dung lai baucua_xx.py (khong sua tep do),
# chi thay ham nai(). Dung mat_nai, con_nai va hai vien o sanh co nai (nam2, nam3 -> x2, x3).
# LUONG=8 python baucua_nai.py <thu muc tam> [xuat]    (xuat: nen webp vao baucua/lop, dung ten va co cu)
import os, sys
_D = os.path.dirname(os.path.abspath(__file__)); _XUAT = 'xuat' in sys.argv[2:]
sys.argv = [sys.argv[0], sys.argv[1], '']
_s = open(_D + '/baucua_xx.py', encoding='utf8').read()
exec(_s[:_s.index('\nos.makedirs(RA')])

SUNG, DAM, KEM = (.050, .011, .003), (.090, .020, .004), (.86, .62, .34)

def nai():
    t = To()
    for s in (-1, 1):
        g = lambda P: [(s * x, y) for x, y in P]
        t.men_(hop(net(g([(.12, .14), (.24, .36), (.54, .52), (.58, .92)]), [.095, .092, .084, .036]), net(g([(.30, .40), (.22, .60), (.24, .84)]), [.080, .068, .032]), net(g([(.52, .50), (.76, .54), (.90, .76)]), [.076, .066, .030]), k=.03), SUNG, .014)
        t.men_(hinh(g([(.20, .06), (.42, .22), (.80, .20), (.64, -.04), (.36, -.13), (.22, -.10)])), DAM, .020)
        t.men_(hinh(g([(.34, .06), (.50, .14), (.68, .15), (.56, .02), (.40, -.04)])), KEM, .012)
    m = hinh([(0, .23), (.23, .18), (.34, -.02), (.28, -.31), (.20, -.55), (.20, -.77), (.10, -.91), (0, -.94), (-.10, -.91), (-.20, -.77), (-.20, -.55), (-.28, -.31), (-.34, -.02), (-.23, .18)]); t.men_(m, DAM, .022)
    t.men_(hinh([(0, .13), (.085, -.04), (.05, -.32), (0, -.48), (-.05, -.32), (-.085, -.04)]), (.55, .20, .02), .016)
    for s in (-1, 1): t.men_(bau_duc(s * .19, -.12, .100, .070, s * -28), KEM, .012); t.men_(bau_duc(s * .19, -.125, .060, .044, s * -28), DEN, .008)
    t.men_(hinh([(-.10, -.80), (0, -.77), (.10, -.80), (.06, -.90), (0, -.93), (-.06, -.90)]), KEM, .012)          # cham cam
    t.men_(hinh([(-.165, -.60), (0, -.555), (.165, -.60), (.11, -.74), (0, -.80), (-.11, -.74)]), DEN, .016)       # mui
    return t

CON['nai'] = nai
os.makedirs(RA, exist_ok=True)
VIEC = [lambda: mat_('nai'), lambda: con_('nai'), lambda: nam(2), lambda: nam(3)]
for v in VIEC: v()
if _XUAT:
    from PIL import Image
    L = os.path.join(_D, '..', 'baucua', 'lop')
    for ten, ra, px in (('mat_nai', 'matnai', 256), ('con_nai', 'connai', 192)):
        Image.open(os.path.join(RA, ten + '.png')).convert('RGBA').resize((px, px), Image.LANCZOS).save(os.path.join(L, ra + '.webp'), quality=84, method=6)
    dac = lambda im: im.getchannel('A').point(lambda a: 255 if a > 128 else 0).getbbox()
    for i, k in ((2, (344, 298, 572, 522)), (3, (200, 166, 448, 392))):
        a = Image.open(os.path.join(RA, f'nam{i}.png')).convert('RGBA'); a = a.crop(dac(a)); w, h = k[2] - k[0], k[3] - k[1]; r = min(w / a.width, h / a.height)
        a = a.resize((round(a.width * r), round(a.height * r)), Image.LANCZOS); im = Image.new('RGBA', (640, 640)); im.alpha_composite(a, (k[0] + (w - a.width) // 2, k[1] + (h - a.height) // 2))
        im.save(os.path.join(L, f'x{i}.webp'), quality=80, method=6)
    print('XUAT nai')
