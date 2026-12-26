# Hinh trong tro Vong Quay Loc: mat banh 24 o (quay), vanh dong va den, truc, kim. So tren o do g/vongquay.js viet (quan tri doi duoc he so).
# python vongthat.py <thu muc ra png> <mat,vanh,den,truc,kim|het>    NHANH=1 dung thu nhanh, LUONG so luong CPU
# python vongthat.py <thu muc ra png> xuat                           nen webp vao ../vongquay/lop (can du PNG)
# python vongthat.py . kiem                                         doi chieu 24 o cua mat.webp voi VQ_GOC, VQ_MAU trong g/vongquay.js
# Don vi: 1 = ban kinh banh (100 trong viewBox cua vqSvg). Nhin thang tu +Z, +Y la phia tren, o 0 nam giua phia tren, dem theo chieu kim dong ho.
import os, sys, math, re
G = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1]); TEN = sys.argv[2] if len(sys.argv) > 2 else 'het'
CAC = 'mat vanh den truc kim'.split()
R_MAT, R_TRONG, R_DEN, R_TRUC = .86, .835, .9, .245   # mat banh, mep trong vanh, vong den, truc
K_RONG, K_TREN, K_DUOI = .34, 1.09, .75               # khung anh kim: rong, mep tren, mep duoi (khop .vq-kim trong g/vongquay.css)

MA = lambda h: [int(h[k:k + 2], 16) for k in (1, 3, 5)]
LIN = lambda h: tuple((int(h[k:k + 2], 16) / 255) ** 2.2 for k in (1, 3, 5))
def doc_js(doi=LIN):   # thu tu o va mau nen lay thang tu g/vongquay.js de hinh khong lech luat
    s = open(f'{G}/../../../g/vongquay.js', encoding='utf-8').read()
    goc = [float(x) for x in re.search(r'VQ_GOC = \[(.*?)\]', s)[1].split(',')]
    return goc, {float(k): doi(v) for k, v in re.findall(r"([\d.]+): \['(#\w{6})'", re.search(r'VQ_MAU = \{(.*?)\};', s)[1])}

def xuat():
    import numpy as np
    from PIL import Image, ImageFilter
    tong = {}
    def ghi(a, ten, q):
        f = f'{G}/../vongquay/lop/{ten}.webp'; a.save(f, quality=q, method=6, alpha_quality=90); tong[ten] = os.path.getsize(f)
    mo = lambda n, w, h=None: Image.open(f'{OUT}/{n}.png').convert('RGBA').resize((w, h or w), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.0, 50, 2))
    ghi(mo('mat', 720), 'mat', 88); ghi(mo('vanh', 720), 'vanh', 88); ghi(mo('truc', 240), 'truc', 90)
    ghi(Image.open(f'{OUT}/den.png').convert('RGBA').resize((720, 720), Image.LANCZOS), 'den', 80)
    k = mo('kim', 204); al = k.getchannel('A'); ra = Image.new('RGBA', k.size)
    b = Image.new('L', k.size); b.paste(al.filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(v * .62)), (4, 7)); ra.putalpha(b); ra.alpha_composite(k); ghi(ra, 'chi', 90)
    # anh sang dung yen phu len mat dang quay: vet bong lang cua son, bong do cua vanh va truc (den chinh o tren ben trai)
    W = 480; v = (np.arange(W) + .5) / W * 2 - 1; X, Y = np.meshgrid(v, v); r = np.hypot(X, Y); a = np.degrees(np.arctan2(X, -Y))
    muot = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    thuy = lambda g, w: np.exp(-(((a - g + 180) % 360 - 180) / w) ** 2)
    sang = (.22 * thuy(-42, 16) + .08 * thuy(-16, 6) + .12 * thuy(140, 19)) * muot(r, .2, .6) * (1 - .35 * muot(r, .62, .84))
    toi = .58 * (1 - muot(R_TRONG - np.hypot(X - .028, Y - .042), 0, .085)) + .6 * (1 - muot(np.hypot(X - .03, Y - .045), R_TRUC - .02, R_TRUC + .085)) + .22 * muot(X * .6 + Y * .8, .1, .9)
    toi = np.clip(toi, 0, .8); A = 1 - (1 - toi) * (1 - sang); A[r > R_MAT] = 0
    mau = np.clip(np.array([255, 240, 214])[None, None] * (sang / np.maximum(A, 1e-4))[..., None] + np.array([14, 2, 6])[None, None] * (1 - sang / np.maximum(A, 1e-4))[..., None], 0, 255)
    ghi(Image.fromarray(np.dstack([mau, A * 255]).astype('uint8'), 'RGBA'), 'bong', 82)
    print('XUAT', sum(tong.values()), tong)

def kiem():   # banh dung o goc nao thi mau duoi mui kim cung phai la mau cua o do trong g/vongquay.js
    from PIL import Image
    goc, mau = doc_js(MA); a = Image.open(f'{G}/../vongquay/lop/mat.webp').convert('RGB'); W = a.width; sai = []
    for i, he in enumerate(goc):
        b = a.rotate(-(360 - i * 360 / len(goc)), Image.BICUBIC); x, y = W // 2, round(W / 2 * (1 - .74))   # CSS quay thuan chieu, PIL quay nguoc
        p = b.crop((x - 6, y - 6, x + 7, y + 7)).resize((1, 1), Image.BOX).getpixel((0, 0)); g = min(mau, key=lambda k: sum((u - v) ** 2 for u, v in zip(p, mau[k])))
        if g != he: sai.append((i, he, g, p))
    print('KIEM', len(goc) - len(sai), '/', len(goc), sai); sys.exit(bool(sai))

if TEN == 'xuat': xuat(); sys.exit()
if TEN == 'kiem': kiem()
# phan dau cua slhinh.py: vat lieu (kim loai, son), khoi (lathe, tube, ball...)
exec(compile(open(f'{G}/slhinh.py', encoding='utf-8').read().split('\nos.makedirs(OUT')[0], 'slhinh.py', 'exec'))
import numpy as np
GOC, MAU = doc_js(); N = len(GOC)
cuc = lambda r, a: (r * math.sin(a), r * math.cos(a))   # goc a theo chieu kim dong ho tu dinh

def canh_tren(rong, cy=0.0, px=960, deu=False):
    """nhin thang tu tren xuong. deu=True: anh sang doi xung quanh truc, de mat banh quay ma vet sang khong chay theo"""
    canh(); [bpy.data.objects.remove(o) for o in list(C.objects) if o.type == 'LIGHT']
    S.cycles.samples = 32 if NHANH else 64; S.render.resolution_x = S.render.resolution_y = px // (2 if NHANH else 1)
    c = S.camera; c.data.ortho_scale = rong; c.location = (0, cy, 6); c.rotation_euler = (0, 0, 0)
    nt = S.world.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sx.inputs[0])
    if deu:
        nt.links.new(ramp(nt, sx.outputs[2], [(.0, (.12, .09, .08)), (.30, (.35, .27, .22)), (.45, (2.1, 1.75, 1.35)), (.62, (.9, .78, .68)), (.86, (.62, .56, .54)), (1, (.8, .74, .7))]), bg.inputs[0]); bg.inputs[1].default_value = 1.0
    else:   # phong toi co dai sang: go dong an sang, khe dong tham
        nt.links.new(ramp(nt, sx.outputs[2], [(.0, (.03, .015, .012)), (.35, (.16, .08, .05)), (.60, (.85, .58, .34)), (.85, (.34, .22, .15)), (1, (.5, .36, .26))]), bg.inputs[0]); bg.inputs[1].default_value = .9
        for loc, size, e, col in (((-3, 3.6, 4), 1.6, 470, (1, .90, .74)), ((3.4, -2.6, 2.6), 1.6, 80, (1, .60, .36)), ((3.4, 2.8, 1.6), 1.0, 60, (.62, .76, 1)), ((-1.2, -3.8, 1.8), 1.0, 45, (1, .75, .55))):
            l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new('l', l); C.objects.link(o)
            o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def tuoi(m, c, e):   # them chut tu sang de kim loai khong bi den o co nho
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value = rgba(c); b.inputs['Emission Strength'].default_value = e; return m
vg = lambda: kim((1.0, .70, .26), (.20, .075, .012), .17, 'vang_vq')
def men(ten, rough=.3, kim_=0.0):   # men mau theo dinh (thuoc tinh 'mau')
    m, b, nt = nen(ten, Roughness=rough, Metallic=kim_, Coat_Weight=.5, Coat_Roughness=.12); a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'mau'
    nt.links.new(a.outputs['Color'], b.inputs['Base Color']); nt.links.new(a.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .22; return m

def h_mat():
    canh_tren(2, deu=True); g = vg(); O = TAU / N; cao = lambda r: .10 * (1 - r)   # mat hoi vong len ve phia truc
    phang = men('men'); la = men('lavang', .3, .3); nr, na = (60, 14) if NHANH else (150, 30)
    for i, he in enumerate(GOC):
        c = np.array(MAU[he]); V, F, M_ = [], [], []
        for p in range(nr + 1):
            r = .16 + (R_MAT - .16) * p / nr
            for q in range(na + 1):
                t = q / na * 2 - 1; a = (i + t / 2) * O; d = (1 - abs(t)) * r * O / 2   # d: khoang cach toi gan vang
                h = cao(r) + .016 * (1 - math.exp(-d / .012)) ; V.append((*cuc(r, a), h))
                k = .50 + .62 * min(1, max(0, (r - .24) / .5)); k *= .78 + .22 * min(1, d / .03)   # sam dan ve phia truc va sat gan
                e = math.exp(-((d - .0185) / .0032) ** 2) * min(1, max(0, (r - .40) / .06))   # chi manh chay trong o
                M_.append((*np.clip(c * k * (1 + .9 * e) + .05 * e, 0, 1), 1))
        w = na + 1; F = [(p * w + q, (p + 1) * w + q, (p + 1) * w + q + 1, p * w + q + 1) for p in range(nr) for q in range(na)]
        me = bpy.data.meshes.new('o'); me.from_pydata(V, [], F); at = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', [x for m in M_ for x in m])
        o = add(me, la if he == max(GOC) else phang)
        if o.data.polygons[0].normal.z < 0: o.data.flip_normals()
        # gan vang giua hai o, chot vang o dau gan: kim dung lot giua hai chot
        a = (i + .5) * O; tube([(*cuc(r, a), cao(r) + .010) for r in (.15, .5, R_MAT)], .0095, g, lambda t: .62 + .5 * t, smooth=False)
        x, y = cuc(.795, a); lathe([(.019, 0), (.019, .012), (.0135, .026), (.0135, .036), (.0105, .043), (0, .045)], g, (x, y, cao(.8)), 24)
        # hoa tiet khac: hat vang hinh la o goc trong moi o
        a = i * O; x, y = cuc(.375, a); ball((x, y, cao(.375) + .014), .021, g, (.62, 1.5, .5), (0, 0, -a), 24)
        x, y = cuc(.425, a); ball((x, y, cao(.425) + .014), .0085, g, (1, 1, .7), seg=16)
    vong((0, 0, cao(.30) + .012), .305, .0075, g, ngang=True)

def h_vanh():
    canh_tren(2); g = vg(); do = son((.36, .008, .016), rough=.2)
    lathe(muot([(R_TRONG, -.03), (R_TRONG, .045), (.842, .062), (.852, .062), (.862, .045), (.864, .02)], 5), g, N=256)
    lathe([(.862, .022), (.936, .022)], do, N=256)
    lathe(muot([(.934, .02), (.937, .058), (.946, .080), (.957, .080), (.963, .062), (.967, .062), (.974, .070), (.984, .058), (.990, .02), (.990, -.06)], 5), g, N=256)
    for i in range(N):   # de den dong, bong den mo; giua hai den la dinh dong hinh thoi
        x, y = cuc(R_DEN, (i + .5) * TAU / N); lathe(muot([(.031, .02), (.031, .034), (.0265, .042), (.0225, .034), (.0225, .026)], 4), g, (x, y, 0), 40)
        m, b, _ = nen('bong', Roughness=.12, Coat_Weight=1.0); b.inputs['Base Color'].default_value = (.62, .34, .12, 1); b.inputs['Emission Color'].default_value = (1, .5, .14, 1); b.inputs['Emission Strength'].default_value = .16
        ball((x, y, .026), .022, m, (1, 1, 1.05), seg=32)
        if i: x, y = cuc(R_DEN, i * TAU / N); lathe([(.017, .02), (.012, .032), (0, .037)], g, (x, y, 0), 4, phang=True, rot=(0, 0, -i * TAU / N))

def h_den():   # 12 bong sang xen ke (o le xoay them 15 do bang CSS), kem quang
    from PIL import Image
    W = 960; v = (np.arange(W) + .5) / W * 2 - 1; X, Y = np.meshgrid(v, -v); A = np.zeros((W, W)); L = np.zeros((W, W))
    for i in range(0, N, 2):
        x, y = cuc(R_DEN, (i + .5) * TAU / N); d = np.hypot(X - x, Y - y)
        loi = 1 / (1 + np.exp(np.minimum((d - .0215) / .0016, 60))); q = .62 * np.exp(-(d / .036) ** 2) + .16 * np.exp(-(d / .075) ** 2)
        A = np.maximum(A, np.maximum(loi, q)); L = np.maximum(L, np.exp(-(d / .017) ** 2))
    A[A < .004] = 0; ra = np.dstack([np.full((W, W), 255.), 190 + 62 * L, 84 + 140 * L, A * 255]); Image.fromarray(ra.astype('uint8'), 'RGBA').save(f'{OUT}/den.png'); return True

def h_truc():
    canh_tren(.56, px=640); g = vg(); do = son((.42, .008, .018), rough=.2)
    lathe(muot([(R_TRUC, 0), (R_TRUC, .03), (.236, .044), (.222, .046), (.212, .036)], 5), g, N=192)
    for i in range(N):   # vong canh sen
        a = i * TAU / N; x, y = cuc(.211, a); ball((x, y, .034), .0225, g, (.92, 1.12, .75), (0, 0, -a), 28)
    lathe(muot([(.203, .03), (.202, .066), (.194, .078), (.184, .074), (.178, .058)], 5), g, N=192)
    lathe(muot([(.180, .056), (.165, .062), (.10, .088), (0, .098)], 8), do, N=192)
    vong((0, 0, .067), .158, .0035, g, ngang=True)

def h_kim():   # giot dong kep hong ngoc, mui tro xuong; khung anh K_RONG x (K_TREN - K_DUOI)
    canh_tren(K_RONG, (K_TREN + K_DUOI) / 2, 680); g = tuoi(kim((1.0, .74, .30), (.30, .12, .02), .24, 'vang_kim'), (1, .5, .08), .10); cy = .985
    P = [(0, .795), (.013, .800), (.060, .905), (.084, .962), (.088, 1.0), (.066, 1.046), (.030, 1.064), (0, 1.066)]; P = P[:1] + muot(P[1:], 4); P = P + [(-x, y) for x, y in P[-2:0:-1]]
    n = len(P); do = son((.46, .006, .02), rough=.2)
    def ban(tang, m, w):   # khoi nhieu tang (ty le thu, cao) quanh tam (0, cy); tang cuoi thu ve song doc giua kim: hai mat vat sang toi khac nhau
        v = [(x * k * (0 if k < .1 else 1), cy + (y - cy) * (k if k > .1 else .72), z) for k, z in tang for x, y in P]
        f = [(q * n + i, q * n + (i + 1) % n, (q + 1) * n + (i + 1) % n, (q + 1) * n + i) for q in range(len(tang) - 1) for i in range(n)]
        o = add(mesh(v, f), m, smooth=False); return bev(o, w, 3) if w else o
    ban([(1, .08), (1, .125), (.95, .136), (.85, .144), (.79, .144), (.76, .132)], g, .004)      # gong ngoai
    ban([(.80, .124), (.78, .134), (.60, .136)], do, 0)                              # ranh son do
    ban([(.69, .125), (.67, .141), (.04, .163)], g, 0)                               # luoi kim co song giua
    lathe(muot([(.049, .130), (.049, .184), (.042, .197), (.035, .190), (.033, .170)], 5), g, (0, cy, 0), 64)
    m, b, _ = nen('hongngoc', Roughness=.06, Coat_Weight=1.0, IOR=1.76); b.inputs['Base Color'].default_value = (.70, .004, .03, 1); b.inputs['Emission Color'].default_value = (.9, .01, .04, 1); b.inputs['Emission Strength'].default_value = .3
    ball((0, cy, .178), .035, m, (1, 1, .75))
    for s in (-1, 1): ball((s * .094, 1.012, .125), .015, g, seg=24)

os.makedirs(OUT, exist_ok=True)
for ten in (CAC if TEN == 'het' else TEN.split(',')):
    if globals()['h_' + ten](): print('HINH', ten); continue
    S.render.filepath = f'{OUT}/{ten}.png'; bpy.ops.render.render(write_still=True); print('HINH', ten, flush=True)
