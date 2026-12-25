# Hinh cua Than Tai 3x3 va Kho Ngoc Co: bieu tuong trong o, khung may, mat o, nen va cac lop o sanh. Dung chung vat lieu, khoi cua slhinh.py.
# python taingoc.py <thu muc ra png> <ten,...|het>       NHANH=1 dung thu nhanh, LUONG so luong CPU
# python taingoc.py <thu muc ra png> xuat                cat, vien toi, nen webp vao ../thantai/lop va ../khongoc/lop (can du PNG)
import os, sys, math, random
G = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1]); TEN = sys.argv[2] if len(sys.argv) > 2 else 'het'
TT = 'than nen coc holo tien quat'.split(); KN = 'bi trong binh kiem do lam luc ma laban'.split()
PHU = 'mat khung_tt khung_kn o_tt o_kn nen_tt nen_kn xu hat'.split()
CO = 256   # canh cua hinh trong o

def xuat():
    from PIL import Image, ImageFilter
    def cat(n, k):   # cat sat hinh, thu cho canh dai bang k
        a = Image.open(f'{OUT}/{n}.png').convert('RGBA'); a = a.crop(a.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
        k /= max(a.size); return a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.0, 60, 2))
    def dat(W, cho, mau=(10, 4, 4), bong=6):   # dat cac hinh len khung vuong W kem vien toi mong va bong mem
        lop = Image.new('RGBA', (W, W))
        for a, x, y in cho: lop.alpha_composite(a, (max(0, round(x - a.width / 2)), max(0, round(y - a.height / 2))))
        al = lop.getchannel('A'); ra = Image.new('RGBA', (W, W))
        for m, dy in ((al.filter(ImageFilter.GaussianBlur(bong)).point(lambda v: int(v * .6)), bong * .8), (al.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7)).point(lambda v: int(v * .8)), 0)):
            t = Image.new('RGBA', (W, W), (*mau, 0)); mm = Image.new('L', (W, W)); mm.paste(m, (0, round(dy))); t.putalpha(mm); ra.alpha_composite(t)
        ra.alpha_composite(lop); return ra
    tong = {}
    def ghi(a, tro, ten, q=88):
        f = f'{G}/../{tro}/lop/{ten}.webp'; a.save(f, quality=q, method=6); tong.setdefault(tro, {})[ten] = os.path.getsize(f)
    for tro, ds in (('thantai', TT), ('khongoc', KN)):
        for n in ds: ghi(dat(CO, [(cat(n, CO - 16), CO / 2, CO / 2 - 2)], bong=5), tro, 's_' + n)
    for tro, d in (('thantai', 'tt'), ('khongoc', 'kn')):
        ghi(Image.open(f'{OUT}/khung_{d}.png').convert('RGBA').resize((480, 480), Image.LANCZOS), tro, 'khung', 84)
        ghi(Image.open(f'{OUT}/o_{d}.png').convert('RGB').resize((192, 192), Image.LANCZOS), tro, 'o', 82)
        ghi(Image.open(f'{OUT}/nen_{d}.png').convert('RGB').resize((640, 640), Image.LANCZOS), tro, 'nen', 80)
    W = 640
    ghi(dat(W, [(cat('than', 372), 320, 232)], bong=9), 'thantai', 'tuong', 86)
    ghi(dat(W, [(cat('nen', 236), 136, 444)], bong=8), 'thantai', 'vang', 86)
    ghi(dat(W, [(cat('coc', 222), 510, 440)], bong=8), 'thantai', 'coc', 86)
    ghi(dat(W, [(cat('mat', 364), 320, 222)], bong=9), 'khongoc', 'mat', 86)
    ghi(dat(W, [(cat('do', 206).rotate(10, Image.BICUBIC, True), 132, 420)], bong=8), 'khongoc', 'do', 86)
    ghi(dat(W, [(cat('lam', 214).rotate(-8, Image.BICUBIC, True), 512, 426)], bong=8), 'khongoc', 'lam', 86)
    for n, tro in (('xu', 'thantai'), ('hat', 'khongoc')): ghi(Image.open(f'{OUT}/{n}.png').convert('RGBA').resize((W, W), Image.LANCZOS), tro, n, 84)
    for t, d in tong.items(): print(t, sum(d.values()), d)

if TEN == 'xuat': xuat(); sys.exit()
# phan dau cua slhinh.py: canh, vat lieu (vang, dong, son, ngoc...), khoi (lathe, tube, tam, lien...)
exec(compile(open(f'{G}/slhinh.py', encoding='utf-8').read().split('\nos.makedirs(OUT')[0], 'slhinh.py', 'exec'))
import numpy as np
from skimage.measure import marching_cubes
PHONG = os.environ.get('PHONG', '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc')   # phong co chu Han cho dong tien

# ------------------------------------------------------------ khoi dieu khac bang truong khoang cach
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def el(P, c, r):
    x, y, z = (P[i] - c[i] for i in range(3)); a = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2)
    return a * (a - 1) / (np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2) + 1e-9)
def vien_nang(P, a, b, ra, rb):
    d = np.subtract(b, a); q = [P[i] - a[i] for i in range(3)]; t = np.clip(sum(q[i] * d[i] for i in range(3)) / (d @ d + 1e-9), 0, 1)
    return np.sqrt(sum((q[i] - t * d[i]) ** 2 for i in range(3))) - (ra + (rb - ra) * t)
def nan(fn, lo, hi, m, vx=.016):
    vx *= 1.6 if NHANH else 1
    g = np.meshgrid(*[np.arange(lo[i], hi[i] + vx, vx, dtype=np.float32) for i in range(3)], indexing='ij')
    V, F, _, _ = marching_cubes(fn(g), 0, spacing=(vx,) * 3); V = V + np.array(lo)
    me = bpy.data.meshes.new('n'); me.from_pydata(V.tolist(), [], F[:, ::-1].tolist()); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return add(me, m)
def nhom(moi, loc=(0, 0, 0), rot=(0, 0, 0), k=1):   # gom cac vat vua tao vao mot truc de xoay, dich
    e = bpy.data.objects.new('g', None); C.objects.link(e); e.location = loc; e.rotation_euler = rot; e.scale = (k,) * 3
    for o in moi:
        if not o.parent: o.parent = e
    return e
class Nhom:   # with Nhom(rot=...): moi vat tao ben trong duoc xoay chung
    def __init__(s, **k): s.k = k
    def __enter__(s): s.cu = set(C.objects)
    def __exit__(s, *_): nhom([o for o in C.objects if o not in s.cu], **s.k)
def da_nguoi(c=(.86, .47, .25)):
    m, b, nt = nen('da', Roughness=.36, Coat_Weight=.35, Coat_Roughness=.12); b.inputs['Base Color'].default_value = rgba(c)
    b.inputs['Subsurface Weight'].default_value = .3; b.inputs['Subsurface Scale'].default_value = .08; b.inputs['Emission Color'].default_value = rgba(c); b.inputs['Emission Strength'].default_value = .1; return m
def den_tron(loc, e, col, size=.6):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new('l', l); C.objects.link(o); o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def chu_han(t, c, size, m, day=.02):
    cu = bpy.data.curves.new('f', 'FONT'); cu.body = t; cu.align_x = cu.align_y = 'CENTER'; cu.size = size; cu.extrude = day; cu.bevel_depth = .009; cu.bevel_resolution = 2; cu.offset = .006
    if os.path.exists(PHONG): cu.font = bpy.data.fonts.load(PHONG)
    cu.materials.append(m); o = bpy.data.objects.new('f', cu); C.objects.link(o); o.location = c; o.rotation_euler = (rad(90), 0, 0); return o
def tuoi(m, c, e):   # them chut tu sang de kim loai khong bi den o co nho
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value = rgba(c); b.inputs['Emission Strength'].default_value = e; return m
sang = lambda: tuoi(kim((1.0, .76, .30), (.30, .12, .015), .19, 'vangsang'), (1, .5, .06), .13)
vang = lambda: tuoi(kim((1.0, .68, .23), (.16, .065, .01), .2), (1, .45, .05), .09)

# ------------------------------------------------------------ Than Tai 3x3
def h_than():   # tuong ban than: mu quan hai canh, rau bac, tay nang thoi vang
    g = sang(); do = son((.62, .008, .012), rough=.2); den_ = son((.028, .008, .012), rough=.16); da_ = da_nguoi()
    rau = nen('rau', Base_Color=(.86, .82, .74, 1), Roughness=.42, Sheen_Weight=.4, Emission_Color=(.9, .84, .74, 1), Emission_Strength=.12)[0]
    # ao
    lien([((0, .08, -.95), (.98, .5, .42)), ((-.62, .02, -.78), (.4, .36, .3)), ((.62, .02, -.78), (.4, .36, .3)), ((0, .05, -.6), (.42, .32, .25))], do, .02, 5)
    for s in (-1, 1):
        tube([(s * .5, -.3, -.55), (s * .74, -.36, -.85), (s * .8, -.35, -1.2)], .035, g)
        for k in range(3): vong((s * (.62 + .0 * k), -.37, -.78 - .16 * k), .05, .012, g)
    # dau
    def dau(P):
        X, Y, Z = P; x = np.abs(X); Q = (x, Y, Z)
        d = el(P, (0, 0, .02), (.5, .44, .5)); d = smin(d, el(P, (0, -.06, -.18), (.47, .4, .34)), .1)
        d = smin(d, el(Q, (.27, -.31, -.05), (.19, .16, .15)), .07)                 # ma phung
        d = smin(d, vien_nang(P, (0, -.4, .14), (0, -.5, -.04), .045, .08), .06)       # mui
        d = smin(d, el(Q, (.075, -.44, -.055), (.06, .06, .05)), .035)
        d = smin(d, el(Q, (.2, -.36, .24), (.18, .09, .05)), .06)                    # go may
        d = smin(d, el(Q, (.52, .0, .0), (.07, .1, .2)), .04); d = smin(d, el(Q, (.52, -.03, -.2), (.06, .07, .1)), .04)   # tai dai
        return d
    nan(dau, (-.65, -.7, -.6), (.65, .5, .56), da_, .014)
    muc = son((.05, .012, .006), rough=.2)
    for s in (-1, 1):   # mat cuoi, long may bac
        tube([(s * .33, -.385, .1), (s * .27, -.43, .145), (s * .2, -.455, .155), (s * .13, -.45, .1)], .021, muc, lambda t: .55 + .7 * math.sin(math.pi * t))
        for k in range(7): tube([(s * (.09 + .015 * k), -.47 + .004 * k, .24 + .006 * k), (s * (.25 + .018 * k), -.48, .31 - .008 * k), (s * (.42 + .02 * k), -.4, .24 - .035 * k)], .02, rau, lambda t: 1.1 - .85 * t)
    ball((0, -.44, -.205), .075, son((.5, .02, .02), rough=.25), (1.25, .5, .55))
    # rau: khoi nen va tung lon
    lien([((0, -.3, -.42), (.36, .17, .26)), ((0, -.33, -.7), (.24, .13, .3)), ((-.3, -.2, -.28), (.14, .16, .22)), ((.3, -.2, -.28), (.14, .16, .22))], rau, .015, 5)
    for i in range(46):
        u = (i + .5) / 46 * 2 - 1; w = .42 * u; z0 = -.27 + .19 * abs(u) ** 1.6; L = .78 * (1 - .62 * abs(u) ** 1.4)
        tube([(w, -.44 + .22 * u * u, z0), (w * .95 + R(-.02, .02), -.49 + .16 * u * u, z0 - L * .5), (w * .45 + R(-.03, .03), -.45 + .08 * u * u, z0 - L)], .026, rau, lambda t: .75 + .5 * math.sin(math.pi * t) - .55 * t)
    for s in (-1, 1):
        for k in range(6): tube([(s * .03, -.52, -.13 - .008 * k), (s * (.2 + .01 * k), -.52, -.16 - .014 * k), (s * (.36 + .012 * k), -.42, -.27 - .035 * k)], .025, rau, lambda t: 1.1 - .8 * t)
    # mu
    lathe(muot([(.505, .27), (.52, .34), (.5, .46), (.44, .62), (.3, .72), (0, .76)], 6), do, sc=(1, .9, 1), N=96)
    lathe(muot([(.0, .62), (.33, .62), (.34, .8), (.3, .95), (.17, 1.04), (0, 1.06)], 6), do, (0, .08, 0), sc=(1, .8, 1))
    for z, r, w in ((.29, .525, .045), (.4, .52, .022)): vong((0, 0, z), r, w, g, 1, .9, True)
    vong((0, .08, .7), .345, .028, g, 1, .8, True)
    tam([(.17 * math.cos(a) * (1 + .12 * math.cos(6 * a)), .5 + .19 * math.sin(a) * (1 + .12 * math.cos(6 * a))) for a in [i * TAU / 72 for i in range(72)]], .08, g, -.56, .02)
    ball((0, -.57, .5), .085, ngoc((.0, .26, .12), (.12, .68, .36), 7, .25), (1, .6, 1.1)); vong((0, -.565, .5), .1, .018, g)
    for s in (-1, 1):   # canh chuon
        P = [(s * .46, .36), (s * .62, .5), (s * .86, .56), (s * 1.08, .5), (s * 1.17, .38), (s * 1.08, .27), (s * .86, .23), (s * .62, .26)]
        Q = [P[i] for i in range(8)]; pts = []
        for i in range(8):
            a, b, c, d = (Vector(Q[(i + j) % 8]) for j in (-1, 0, 1, 2))
            pts += [tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)) for t in (0, .25, .5, .75)]
        tam(pts, .06, do, -.05, .02); vien(pts, .03, g, -.05)
        tube([(s * (.95 - .13 * (1 - t / 24) * math.cos(t * .5)), -.09, .395 + .1 * (1 - t / 24) * math.sin(t * .5)) for t in range(22)], .016, g)
        tube([(s * .42, -.3, .42), (s * .58, -.2, .4)], .035, g)
    # thoi vang tren tay ao
    with Nhom(loc=(0, -.62, -.9), k=.46): _thoi(g)
    for s in (-1, 1): lien([((s * .42, -.6, -1.02), (.17, .17, .13)), ((s * .3, -.68, -1.05), (.12, .12, .1))], da_, .014, 4); lathe([(.2, -.02), (.25, .12), (.24, .2)], g, (s * .5, -.52, -1.0), 48, rot=(0, rad(s * 55), 0))

def _thoi(g):   # thoi vang: long thuyen vat hai mui, giua noi u tron
    N = 128; v = []; f = []
    def diem(a, t):   # t 0..1 tu day len mep, 1..2 mep vao long
        c, s = math.cos(a), math.sin(a); mui = abs(c) ** 2.4
        if t <= 1: q = .5 + .5 * math.sin(t * math.pi / 2) ** .85; z = -.52 + t ** 1.25 * (.62 + .5 * mui)
        else: q = 1 - .24 * (t - 1) ** .7 * 1.2; z = .10 + .5 * mui - .17 * math.sin((t - 1) * math.pi / 2)
        return (1.16 * q * c, .66 * q * s, z)
    T = [0, .1, .2, .32, .45, .58, .7, .8, .88, .94, 1, 1.03, 1.08, 1.16, 1.3, 1.5, 1.75, 2]
    for t in T: v += [diem(i * TAU / N, t) for i in range(N)]
    f = [(q * N + i, q * N + (i + 1) % N, (q + 1) * N + (i + 1) % N, (q + 1) * N + i) for q in range(len(T) - 1) for i in range(N)] + [tuple(range(N)), tuple(range((len(T) - 1) * N, len(T) * N))]
    bev(add(mesh(v, f), g), .02, 2)
    ball((0, 0, .1), .56, g, (1, .74, .74), seg=64)
    tube([diem(i * TAU / 96, 1) for i in range(96)], .03, g, cyc=True, smooth=False)

def h_nen():
    g = sang()
    with Nhom(rot=(rad(16), 0, rad(-10)), loc=(0, 0, .08)):
        _thoi(g)
        # huy hieu son do o long thuyen
        for a in (rad(-90),):
            x, y = 0, -.62; vong((x, y - .035, -.18), .17, .026, g); ball((x, y + .0, -.18), .16, ngoc((.5, .0, .015), (.95, .07, .06), 6, .16), (1, .45, 1))
        for s in (-1, 1):
            tube([(s * (.36 + .16 * (1 - t / 20) * math.cos(t * .45)), -.6 + .045 * abs(s * .36) - .02, -.13 + .13 * (1 - t / 20) * math.sin(t * .45)) for t in range(18)], .022, g)
    random.seed(4)
    for x, y, r in ((-.86, -.42, 14), (.82, -.5, -18), (.3, -.75, 8), (-.36, -.78, -6)): 
        dongxu((x, y, -.5), .21, (rad(16), rad(r), rad(r * 3)))

def h_coc():   # coc ba chan ngam tien, ngoi tren dong xu
    ng = ngoc((.004, .17, .07), (.03, .52, .24), 2.6, .06, .12); g = sang(); bung = ngoc((.25, .48, .2), (.62, .8, .42), 3, .05, .16)
    def than(P):
        X, Y, Z = P; Q = (np.abs(X), Y, Z)
        d = el(P, (0, .2, -.2), (.78, .72, .56)); d = smin(d, el(P, (0, -.18, .12), (.66, .5, .38)), .16)
        d = smin(d, el(Q, (.66, .1, -.42), (.36, .46, .34)), .1)                       # dui
        d = smin(d, vien_nang(Q, (.52, -.38, -.2), (.7, -.62, -.72), .19, .12), .08)     # chan truoc
        for k in (-1, 0, 1): d = smin(d, vien_nang(Q, (.7, -.62, -.76), (.72 + .15 * k, -.9, -.8), .085, .06), .04); d = smin(d, el(Q, (.72 + .16 * k, -.93, -.8), (.07, .07, .055)), .02)
        d = smin(d, el(Q, (.36, -.28, .46), (.21, .22, .22)), .07)                      # o mat
        m = np.sqrt((X / .56) ** 2 + ((Z - (.0 + .26 * X * X)) / .035) ** 2) - 1             # mieng rong
        d = smax(d, -np.maximum(m * .03, Y + .42), .03)
        d = smin(d, el(Q, (.07, -.67, .2), (.035, .03, .025)), .02)
        return d
    nan(than, (-1.2, -1.1, -.95), (1.2, 1, .8), ng, .018)
    ball((0, -.4, -.36), .4, bung, (1.05, .62, .95))
    for s in (-1, 1):
        o = (s * .37, -.41, .5); ball(o, .155, nen('mat', Base_Color=(1, .6, .06, 1), Roughness=.06, Coat_Weight=1, Emission_Color=(1, .5, .03, 1), Emission_Strength=.35)[0], (1, .8, 1))
        ball((o[0], o[1] - .1, o[2]), .085, son((.004, .002, .002), rough=.05), (.45, .5, 1.35)); ball((o[0] - .045, o[1] - .15, o[2] + .06), .026, phat((1, 1, 1), 3))
        vong((o[0], o[1] - .02, o[2]), .165, .026, g)
    random.seed(3)
    for x, y, z, r in ((0, -.36, .5, .06), (-.14, -.3, .52, .04), (.15, -.28, .53, .045), (.0, -.12, .52, .05), (.7, -.26, -.12, .06), (.86, -.2, -.26, .07), (-.72, -.26, -.1, .06), (-.88, -.2, -.28, .07), (.74, -.35, -.3, .045), (-.76, -.34, -.32, .045), (.55, -.5, .12, .035), (-.55, -.5, .12, .035)): ball((x, y, z), r, ngoc((.02, .36, .14), (.12, .75, .35), 5, .12, .12), seg=20)
    dongxu((0, -.82, -.1), .33, (rad(80), 0, 0))
    for i in range(20):
        a = i * TAU / 20; r = .95 + .07 * (i % 2); dongxu((r * math.cos(a), r * .72 * math.sin(a) - .12, -.88 + .03 * (i % 3)), .22, (rad(R(-16, 16)), rad(R(-16, 16)), a))

def h_holo():   # ho lo ngoc trang xanh, day lua do that eo
    j = ngoc((.09, .46, .42), (.42, .84, .74), 1.7, .1, .07); g = sang(); do = son((.72, .008, .015), rough=.22)
    with Nhom(rot=(0, rad(9), 0), loc=(.02, 0, .0)):
        lathe(muot([(0, -1.02), (.3, -1.02), (.62, -.86), (.75, -.52), (.62, -.16), (.33, .06), (.26, .16), (.36, .3), (.45, .5), (.36, .72), (.17, .86), (.12, .98), (0, .99)], 8), j, N=128)
        vong((0, 0, .965), .115, .035, g, ngang=True); lathe([(0, .96), (.1, .97), (.085, 1.1), (0, 1.12)], g, N=48)
        tube([(0, 0, 1.08), (.03, -.02, 1.22), (.16, -.04, 1.28)], .035, go_((.3, .13, .04)), lambda t: 1 - .4 * t)
        for z in (.1, .17): vong((0, 0, z), .295, .05, do, ngang=True)
        for s in (-1, 1):   # no va hai dai
            p = [(0, -.34, .13), (s * .2, -.42, .33), (s * .42, -.4, .3), (s * .4, -.42, .08), (s * .16, -.4, .08)]
            tube(p, .052, do, lambda t: .7 + .6 * math.sin(math.pi * t)); tube([(s * .02, -.36, .1), (s * .13, -.56, -.12), (s * .1, -.72, -.4), (s * .27, -.74, -.66)], .05, do, lambda t: .7 + .5 * t)
            ball((s * .27, -.74, -.7), .055, g, seg=20)
        ball((0, -.42, .13), .1, do, (1, .8, .9)); vong((0, -.43, .13), .1, .018, g)
        # hoa van vang noi: day leo hai ben
        for s in (-1, 1):
            for cx, cz, k in ((s * .44, -.42, .17), (s * .4, -.72, .11)):
                P = []
                for t in range(24):
                    a = t * .4; q = k * (1 - t / 27); x = cx + s * q * math.cos(a); z = cz + q * math.sin(a); r2 = max(.02, (.75 ** 2 - x * x) if abs(z + .5) < .5 else .1); P.append((x, -math.sqrt(r2) * .98 * math.sqrt(max(.2, 1 - ((z + .5) / .72) ** 2)), z))
                tube(P, .017, g)

def h_tien():   # dong tien co lo vuong, day lua do xo qua va that nut
    m = tuoi(kim((.98, .56, .18), (.09, .05, .012), .27, 'tienco'), (1, .4, .05), .07); g = sang(); do = son((.72, .008, .015), rough=.24)
    with Nhom(rot=(0, 0, rad(14)), loc=(0, 0, -.02)):
        s = .235; N = 128
        def vg(a): return s / max(abs(math.cos(a)), abs(math.sin(a)))
        prof = [(None, -.07, 1), (None, .085, 1), (None, .085, 1.24), (None, .03, 1.3), (.80, .03, 0), (.84, .09, 0), (.96, .09, 0), (1.0, .05, 0), (1.0, -.05, 0), (.96, -.07, 0)]
        v = [((r or vg(i * TAU / N) * k) * math.cos(i * TAU / N), -y, (r or vg(i * TAU / N) * k) * math.sin(i * TAU / N)) for r, y, k in prof for i in range(N)]; q = len(prof)
        bev(add(mesh(v, [(a * N + i, a * N + (i + 1) % N, (a + 1) % q * N + (i + 1) % N, (a + 1) % q * N + i) for a in range(q) for i in range(N)]), m), .012, 2)
        for t, x, z in (('招', 0, .55), ('寶', 0, -.55), ('財', -.55, 0), ('進', .55, 0)): chu_han(t, (x, -.05, z), .36, g, .025)
        for i in range(48): a = i * TAU / 48; ball((.9 * math.cos(a), -.09, .9 * math.sin(a)), .018, g, seg=10)
        for x in (-.05, .05): tube([(x, .1, -.02), (x, -.1, .0), (x * 1.1, -.17, .4), (x, -.17, .9), (x * .6, -.05, 1.1)], .038, do)
    ball((0, -.1, 1.12), .1, do, (1.1, .8, .9)); vong((0, -.12, 1.12), .1, .02, g)
    for s in (-1, 1): tube([(0, -.12, 1.12), (s * .18, -.16, 1.28), (s * .36, -.15, 1.24), (s * .32, -.16, 1.08), (0, -.14, 1.1)], .034, do)

def h_quat():   # quat go tram: nan go cham thung, dai lua do, dinh vang, tua
    O = Vector((0, 0, -.72)); g = sang(); go = go_((.62, .27, .08)); go2 = go_((.44, .165, .045)); do = son((.55, .006, .012), vay=.05); N = 13; A0, A1 = rad(27), rad(153); R1 = 1.62
    den_ = son((.02, .006, .004))
    for i in range(N):
        a = A0 + (A1 - A0) * i / (N - 1); d = Vector((math.cos(a), 0, math.sin(a))); n = Vector((-math.sin(a), 0, math.cos(a))); y = -.012 * i
        def P(r, w): q = O + d * r + n * w; return (q.x, q.z)
        w1 = (A1 - A0) / (N - 1) * 1.0
        W = lambda r: .5 * w1 * r * 1.08 if r > .5 else .035 + .06 * r
        tam([P(r, W(r)) for r in (0, .3, .5, .9, 1.22)] + [P(r, -W(r)) for r in (1.22, .9, .5, .3, 0)], .03, go if i % 2 else go2, y, .008)
        tam([P(1.2, W(1.2))] + [P(1.5, W(1.5)), P(1.6, W(1.3) * .55), P(R1, 0), P(1.6, -W(1.3) * .55), P(1.5, -W(1.5)), P(1.2, -W(1.2))], .03, do, y - .004, .008)
        for r, h, w in ((.66, .1, .3), (.88, .08, .32), (1.08, .075, .3)): 
            tam([P(r + h * math.cos(t), W(r) * 2 * w * math.sin(t)) for t in [k * TAU / 16 for k in range(16)]], .01, den_, y - .012, 0); tube([(P(r + h * math.cos(t), W(r) * 2 * w * math.sin(t))[0], y - .016, P(r + h * math.cos(t), W(r) * 2 * w * math.sin(t))[1]) for t in [k * TAU / 16 for k in range(16)]], .009, g, cyc=True, smooth=False)
        c = O + d * 1.38; ball((c.x, y - .02, c.z), .055, g, (1, .4, 1), seg=20)
    pt = lambda r, y0: [((O + Vector((math.cos(a), 0, math.sin(a))) * r).x, y0 - .15 * k / 60, (O + Vector((math.cos(a), 0, math.sin(a))) * r).z) for k, a in ((k, A0 - .03 + (A1 - A0 + .06) * k / 60) for k in range(61))]
    for r, t in ((1.21, .028), (1.54, .02)): tube(pt(r, -.03), t, g, smooth=False)
    ball((0, -.2, O.z), .11, g, (1, .5, 1)); ball((0, -.25, O.z), .055, ngoc((.0, .26, .12), (.12, .68, .36), 7, .25))
    tua(0, -.2, -.88, .32, (.7, .006, .012), 60, .09)

# ------------------------------------------------------------ Kho Ngoc Co
def da_quy(vanh, mau, dam, rot=(0, 0, 0), loc=(0, 0, 0), vau=(), hat=5, o_manh=3.2):
    """ngoc cat giac: vanh = cac vong diem (x,z,y) tu mat ban ra sau; hai lop: vo trong khuc xa va mat phan chieu xen ke"""
    def vl(k, em):   # k do sang cua mat; ben trong hien cac manh phan chieu cua mat day (o voronoi)
        m, b, nt = nen('dq', Roughness=.03, IOR=1.7, Coat_Weight=1, Coat_Roughness=.01)
        tc = nt.nodes.new('ShaderNodeTexCoord'); v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = o_manh; nt.links.new(tc.outputs['Object'], v.inputs[0])
        sep = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(v.outputs['Color'], sep.inputs[0])
        t = lambda q: tuple(min(1, max(0, x + (y - x) * q)) for x, y in zip(dam, mau)); sg = tuple(min(1, c * .7 + .3) for c in mau)
        c = ramp(nt, sep.outputs[0], [(0, t(k - .45)), (.4, t(k - .1)), (.75, t(k + .2)), (.97, sg if k > .5 else t(k + .5))])
        nt.links.new(c, b.inputs['Base Color']); nt.links.new(c, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = em; return m
    ms = [vl(.12, .1), vl(.35, .16), vl(.55, .22), vl(.78, .3), vl(1.0, .42)]
    bm = bmesh.new()
    for x, z, y in vanh: bm.verts.new((x, y, z))
    bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.dissolve_limit(bm, angle_limit=rad(2), verts=bm.verts, edges=bm.edges); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('dq'); bm.to_mesh(me); bm.free()
    for m in ms: me.materials.append(m)
    o = add(me, None, loc, rot, smooth=False); random.seed(hat); M = Euler_(rot)
    L = Vector((-.55, -.55, .63)).normalized()
    for p in me.polygons:   # mat huong ve den thi sang, xen ke mot chut de lap lanh
        q = (M @ p.normal).dot(L); p.material_index = max(0, min(4, round(1.0 + 2.9 * q + R(-.75, .75))))
    canh_ = nen('gc', Base_Color=rgba(tuple(min(1, c * .6 + .4) for c in mau)), Roughness=.08, Metallic=.6, Emission_Color=rgba(tuple(min(1, c * .5 + .5) for c in mau)), Emission_Strength=.25)[0]
    T = Matrix.Translation(loc) @ M.to_4x4(); fn = {}
    for p in me.polygons:
        for k in p.edge_keys: fn.setdefault(k, []).append(p.normal)
    for (a, b), ns in fn.items():
        if len(ns) == 2 and ns[0].angle(ns[1]) > .1 and (M @ (ns[0] + ns[1])).y < .2: tube([tuple(T @ me.vertices[a].co), tuple(T @ me.vertices[b].co)], .0065, canh_, smooth=False)
    return T
def Euler_(r):
    from mathutils import Euler
    return Euler(r).to_matrix()
def dg(n, r, y, sx=1, sz=1, lech=0): return [(r * sx * math.cos(TAU * (i + lech) / n), r * sz * math.sin(TAU * (i + lech) / n), y) for i in range(n)]
def vau_vang(ds, T, g):   # vau vang om mep da
    for x, z in ds:
        v = Vector((x, 0, z)); n = v.normalized(); q = [v * .9 + Vector((0, -.26, 0)), v * 1.02 + Vector((0, -.15, 0)), v * 1.07 + Vector((0, .1, 0)), v * .9 + Vector((0, .3, 0))]
        tube([tuple(T @ p) for p in q], .05, g, lambda t: .7 + .5 * t); ball(tuple(T @ (v * .9 + Vector((0, -.27, 0)))), .055, g, seg=20)

def h_do():   # hong ngoc: luc giac cat bac
    s = dict(sx=.92, sz=1.06, lech=.5); V = dg(6, .52, -.42, **s) + dg(6, .8, -.3, **s) + dg(6, 1.06, -.06, **s) + dg(6, 1.06, .04, **s) + dg(6, .5, .6, **s)
    T = da_quy(V, (1.0, .05, .1), (.2, .0, .012), (rad(-6), 0, rad(8)), hat=2); vau_vang([(1.06 * .92 * math.cos(a), 1.06 * 1.06 * math.sin(a)) for a in [TAU * (i + .5) / 6 for i in range(6)]], T, sang())
def h_lam():   # lam ngoc: kim cuong nhin nghieng tu canh, day nhon
    T = Matrix.Identity(4); V = []
    def vz(n, r, z, lech=0): return [(r * math.cos(TAU * (i + lech) / n), z, r * math.sin(TAU * (i + lech) / n)) for i in range(n)]
    V = vz(8, .66, .62) + vz(8, .93, .5, .5) + vz(16, 1.14, .27) + vz(16, 1.14, .19) + vz(8, .62, -.4, .5) + [(0, -.98, 0)]
    da_quy(V, (.05, .38, 1.0), (.003, .03, .3), (rad(24), rad(4), rad(8)), hat=8)
def h_luc():   # luc bao: bat giac chu nhat cat bac
    def bg(a, b, c, y): return [(a - c, b, y), (a, b - c, y), (a, -b + c, y), (a - c, -b, y), (-a + c, -b, y), (-a, -b + c, y), (-a, b - c, y), (-a + c, b, y)]
    V = bg(.44, .62, .16, -.42) + bg(.62, .8, .21, -.32) + bg(.78, .96, .26, -.18) + bg(.88, 1.06, .3, -.02) + bg(.88, 1.06, .3, .06) + bg(.3, .5, .1, .6)
    T = da_quy(V, (.06, .95, .42), (.0, .15, .055), (rad(-5), 0, rad(-9)), hat=3); vau_vang([(s * .73, t * .91) for s in (-1, 1) for t in (-1, 1)], T, sang())

def dongxanh(ten='dx', moi=(.78, .47, .19), xanh=(.05, .34, .27), khe=.14):   # dong co: go dong sang, khe ri xanh
    if ten in _M: return _M[ten]
    m, b, nt = nen(ten, Metallic=1.0)
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = khe; ao.samples = 8
    f = ramp(nt, ao.outputs['AO'], [(.45, (0, 0, 0)), (.85, (1, 1, 1))]); ri = ramp(nt, nhieu(nt, 3.2, 9, .6), [(.42, (0, 0, 0)), (.62, (1, 1, 1))])
    c = tron_mau(nt, ri, xanh, moi); c = tron_mau(nt, f, tuple(v * .55 for v in xanh), c); nt.links.new(c, b.inputs['Base Color'])
    nt.links.new(ramp(nt, f, [(0, (.35,) * 3), (1, (1,) * 3)]), b.inputs['Metallic']); b.inputs['Roughness'].default_value = .3; bump(nt, b, nhieu(nt, 22, 6), .22, .02); _M[ten] = m; return m

def h_kiem():   # kiem co: luoi thep song giua, chan kiem vang, chuoi quan da, ngoc luc
    g = sang(); th = nen('thep', Base_Color=(.72, .82, .95, 1), Metallic=1.0, Roughness=.13, Emission_Color=(.5, .65, .9, 1), Emission_Strength=.1)[0]; da_ = son((.2, .02, .02), rough=.35); do = son((.7, .008, .015), rough=.25)
    with Nhom(rot=(0, rad(40), 0), loc=(-.06, 0, -.06)):
        L = [(-.6, .235), (.0, .225), (.7, .215), (.95, .2), (1.34, .0)]; v = []; f = []
        for z, w in L: v += [(-w, 0, z), (-.035 * min(1, w * 8), -.075, z), (.035 * min(1, w * 8), -.075, z), (w, 0, z), (.03 * min(1, w * 8), .075, z), (-.03 * min(1, w * 8), .075, z)]
        f = [(q * 6 + i, q * 6 + (i + 1) % 6, q * 6 + 6 + (i + 1) % 6, q * 6 + 6 + i) for q in range(len(L) - 1) for i in range(6)]
        add(mesh(v, f), th, smooth=False)
        for z in (-.3, -.12, .06, .24): tube([(-.065, -.09, z), (0, -.095, z + .085), (.065, -.09, z), (0, -.095, z - .085)], .018, g, cyc=True, smooth=False)
        lien([((0, 0, -.62), (.3, .14, .1)), ((-.32, 0, -.56), (.16, .1, .075)), ((.32, 0, -.56), (.16, .1, .075)), ((-.45, 0, -.47), (.075, .07, .1)), ((.45, 0, -.47), (.075, .07, .1)), ((0, -.02, -.5), (.13, .12, .12))], g, .012, 4)
        ball((0, -.13, -.6), .085, ngoc((.0, .3, .14), (.1, .75, .4), 6, .3), (1, .6, 1)); vong((0, -.14, -.6), .09, .016, g)
        lathe([(.085, -.7), (.1, -.85), (.085, -1.08), (.085, -1.1)], da_, N=32)
        for k in range(6): vong((0, 0, -.73 - .065 * k), .097, .017, g if k % 2 else da_, ngang=True)
        ball((0, 0, -1.19), .15, g, (1, .85, .85)); ball((0, -.1, -1.19), .085, ngoc((.0, .3, .14), (.1, .75, .4), 6, .3)); vong((0, -.12, -1.19), .09, .015, g)
    tua(-.86, -.05, -.88, .2, (.7, .006, .012), 40, .07)

def h_binh():   # dinh dong ba chan hai quai
    m = dongxanh('binh', (.86, .5, .2)); g = kim((1, .68, .26), (.16, .07, .015), .22, 'binhv'); 
    with Nhom(rot=(rad(7), 0, 0), loc=(0, 0, .08)):
        lathe(muot([(0, -.6), (.36, -.56), (.66, -.36), (.8, -.05), (.78, .24), (.8, .33)], 6) + [(.92, .35), (.93, .46), (.8, .47), (.76, .4), (.72, .1), (.4, -.3), (0, -.4)], m, N=128)
        for z, r, w in ((.405, .925, .035), (.26, .79, .024), (-.12, .795, .024)): vong((0, 0, z), r, w, g, ngang=True)
        for s in (-1, 1): tube([(s * .5, -.05, .42), (s * .56, -.05, .74), (s * .72, -.05, .82), (s * .87, -.05, .74), (s * .8, -.05, .42)], .075, m); tube([(s * .5, -.13, .46), (s * .57, -.13, .74), (s * .72, -.13, .81), (s * .86, -.13, .74), (s * .8, -.13, .46)], .02, g)
        for a in (rad(-140), rad(-40), rad(90)):
            c, s = math.cos(a), math.sin(a); d = Vector((c, s, 0)); mm = rad(0)
            nhom([lathe(muot([(0, .2), (.2, .16), (.23, 0), (.15, -.22), (.125, -.5), (.16, -.66), (.21, -.72), (.21, -.8), (0, -.8)], 5), m, N=48), vong((0, 0, -.1), .205, .024, g, ngang=True), vong((0, 0, -.62), .165, .024, g, ngang=True), vong((0, 0, -.76), .21, .024, g, ngang=True)], loc=(.55 * c, .55 * s, -.38), rot=(-s * .1, c * -.1, 0))
            ball((.7 * c, .7 * s, -.36), .08, g, seg=24)
        def mat_(x, z): return -math.sqrt(max(.01, .8 ** 2 - x * x)) - .012   # diem tren than dinh
        for s in (-1, 1):   # mat thu: mat tron, xoan
            vong((s * .27, mat_(.27, 0) + .0, .08), .1, .026, g); ball((s * .27, mat_(.27, 0) - .01, .08), .06, ngoc((.0, .34, .2), (.2, .85, .55), 6, .5))
            tube([(s * (.27 + .3 * (t / 26)) + s * .02, mat_(.27 + .3 * t / 26, 0), .19 - .27 * (t / 26) + .035 * math.sin(t * .7)) for t in range(27)], .02, g)
            tube([(s * .09, mat_(.09, 0), .0), (s * .13, mat_(.13, 0), -.06), (s * .28, mat_(.28, 0), -.06), (s * .34, mat_(.34, 0), -.02)], .022, g)
        tube([(0, mat_(0, 0) - .02, .2), (0, mat_(0, 0) - .05, .06), (0, mat_(0, 0) - .02, -.07)], .04, g)
        for i in range(24): a = i * TAU / 24; ball((.7 * math.cos(a), .7 * math.sin(a), -.27), .035, g, seg=14)

def h_trong():   # trong dong: mat trong ngoi sao, tang phinh, quai
    m = dongxanh('trong', (.82, .47, .18), (.05, .36, .28)); g = kim((1, .72, .3), (.18, .08, .015), .24, 'trongv')
    with Nhom(rot=(rad(40), 0, 0), loc=(0, .1, .12)):
        lathe(muot([(1.0, .32), (1.05, .28), (1.08, .1), (.98, -.1), (.78, -.24), (.74, -.5), (.84, -.8), (.96, -1.0)], 6) + [(.9, -1.0), (0, -.9)], m, N=128)
        lathe([(0, .31), (.98, .31), (1.03, .35), (1.09, .34), (1.09, .27), (1.0, .25)], m, N=128)
        for z, r in ((.2, 1.075), (.02, 1.055), (-.2, .84), (-.62, .765), (-.98, .95)): vong((0, 0, z), r, .026, g, ngang=True)
        for r, w in ((1.05, .035), (.84, .018), (.66, .018), (.46, .022)): vong((0, 0, .335), r, w, g, ngang=True)
        pts = [((.43 if i % 2 == 0 else .17) * math.cos(i * TAU / 24), (.43 if i % 2 == 0 else .17) * math.sin(i * TAU / 24)) for i in range(24)]
        n = 24; v = [(x, y, .31) for x, y in pts] + [(0, 0, .40)] ; add(mesh(v, [(i, (i + 1) % n, n) for i in range(n)]), nen('sao', Base_Color=(1, .74, .3, 1), Metallic=.8, Roughness=.3, Emission_Color=(1, .6, .16, 1), Emission_Strength=.35)[0], smooth=False); ball((0, 0, .36), .11, g, (1, 1, .55)); den_tron((0, -1.6, 3.4), 60, (1, .9, .7), 1.2)
        for i in range(40): a = i * TAU / 40; ball((.945 * math.cos(a), .945 * math.sin(a), .32), .03, g, (1, 1, .7), seg=12)
        for i in range(10):   # chim bay cach dieu
            a = i * TAU / 10; b = a + .2; q = lambda r, t: (r * math.cos(t), r * math.sin(t), .335)
            tube([q(.75, a), q(.77, a + .12), q(.74, a + .26), q(.72, a + .38)], .026, g, lambda t: .35 + 1.0 * math.sin(math.pi * min(1, t + .15))); tube([q(.76, a + .16), q(.82, a + .1)], .02, g, lambda t: 1 - .7 * t); tube([q(.76, a + .16), q(.69, a + .08)], .02, g, lambda t: 1 - .7 * t)
        for i in range(30): a = i * TAU / 30; ball((.56 * math.cos(a), .56 * math.sin(a), .325), .032, g, (1, 1, .6), seg=12)
        for s in (-1, 1): tube([(s * 1.0, -.1, .12), (s * 1.2, -.1, .04), (s * 1.18, -.1, -.22), (s * .84, -.1, -.3)], .055, g)

def h_bi():   # ngoc bich: dia ngoc lo tron, hat ngu coc, long vang chay quanh
    j = ngoc((.015, .3, .17), (.16, .66, .42), 1.8, .07, .08); g = sang()
    with Nhom(rot=(rad(-3), 0, rad(16)), loc=(0, 0, 0)):
        lathe([(.36, -.1), (.40, -.14), (.9, -.14), (1.06, -.1), (1.09, 0), (1.06, .1), (.9, .14), (.4, .14), (.36, .1), (.36, -.1)], j, rot=(rad(90), 0, 0), N=128)
        for r, w in ((.36, .055), (.47, .018), (.95, .02), (1.09, .035)): vong((0, -.145 if r < 1 and r > .4 else (-.11 if r < .4 else 0), 0), r, w, g)
        j2 = ngoc((.2, .72, .48), (.6, 1.0, .78), 4, .16, .08)
        for k, (r, n) in enumerate(((.58, 14), (.71, 18), (.84, 22))):
            for i in range(n): a = (i + .5 * k) * TAU / n; ball((r * math.cos(a), -.14, r * math.sin(a)), .046, j2, (1, .75, 1), seg=16)
        for i in range(4):   # bon may vang om mep
            a = i * TAU / 4 + TAU / 8; ball((1.09 * math.cos(a), -.03, 1.09 * math.sin(a)), .11, g, (1, 1, 1), seg=24); ball((1.09 * math.cos(a), -.13, 1.09 * math.sin(a)), .06, ngoc((.6, .0, .03), (1, .1, .1), 6, .3), seg=20)

def h_mat(bien=False):   # mat na ngoc: guong mat cham, mu vang tia, mat phat sang; bien: them bang ten o duoi
    j = ngoc((.0, .22, .11), (.06, .62, .34), 2.0, .06, .1); g = sang(); toi = son((.004, .015, .01)); lua_ = phat((1, .68, .12), 2.6)
    def mn(P):
        X, Y, Z = P; x = np.abs(X); Q = (x, Y, Z)
        d = el(P, (0, .16, .0), (.8, .56, .96)); d = smin(d, el(P, (0, .02, -.52), (.46, .44, .36)), .15)
        d = smin(d, el(Q, (.42, -.2, -.12), (.24, .17, .17)), .1)                                   # go ma
        d = smin(d, vien_nang(Q, (.1, -.4, .3), (.58, -.2, .42), .085, .07), .07)                      # may
        d = smax(d, -el(Q, (.32, -.46, .15), (.21, .2, .1)), .04)                                    # hoc mat
        d = smin(d, vien_nang(P, (0, -.4, .3), (0, -.56, -.12), .06, .105), .05); d = smin(d, el(Q, (.12, -.44, -.14), (.09, .09, .07)), .04)
        d = smin(d, el(P, (0, -.36, -.46), (.34, .16, .18)), .06); d = smax(d, -el(P, (0, -.5, -.46), (.27, .2, .085)), .03)   # moi, mieng
        d = smin(d, el(P, (0, -.3, -.8), (.18, .14, .11)), .07)
        return smax(d, Y - .3, .04)
    nan(mn, (-1, -.8, -1.1), (1, .4, 1.1), j, .017)
    for s in (-1, 1):
        ball((s * .32, -.27, .15), .16, toi, (1.15, .5, .62)); ball((s * .32, -.345, .15), .062, lua_, (1, .6, 1.05))
        tube([(s * .54, -.27, .17), (s * .42, -.36, .235), (s * .24, -.385, .22), (s * .12, -.38, .1), (s * .24, -.38, .06), (s * .42, -.35, .07)], .022, g, cyc=True)
        # xoan vang tren ma, hoa tai
        tube([(s * (.5 + .12 * (1 - t / 22) * math.cos(t * .5)), -.3 + .16 * max(0, (.5 + .12 * math.cos(t * .5)) - .45) * 2, -.2 + .12 * (1 - t / 22) * math.sin(t * .5)) for t in range(20)], .02, g)
        lathe([(0, -.08), (.17, -.08), (.2, 0), (.17, .08), (0, .1)], g, (s * .84, -.08, -.08), 48, rot=(rad(90), 0, 0)); ball((s * .84, -.19, -.08), .1, ngoc((.55, .0, .03), (1, .08, .1), 6, .3), (1, .6, 1))
        tube([(s * .84, -.1, -.26), (s * .84, -.1, -.4)], .03, g); ball((s * .84, -.1, -.48), .075, j, (1, 1, 1.4))
    ball((0, -.34, -.46), .2, toi, (1.3, .5, .4))
    for i in range(6): x = -.2 + .08 * i; hang = nen('rang', Base_Color=(.95, .92, .8, 1), Roughness=.2, Coat_Weight=1)[0]; bev(tam([(x - .034, -.455), (x + .034, -.455), (x + .028, -.375), (x - .028, -.375)], .06, hang, -.47 + x * x * .8, .012), .01)
    tube([(-.28, -.44, -.44), (-.16, -.51, -.35), (0, -.53, -.37), (.16, -.51, -.35), (.28, -.44, -.44), (.15, -.5, -.565), (0, -.52, -.58), (-.15, -.5, -.565)], .024, g, cyc=True)
    # mu vang: dai tran va bay tam tia
    pts = [(.78 * math.sin(a), -.42 * math.cos(a) + .02, .57 + .1 * math.cos(a)) for a in [rad(-88 + 8 * i) for i in range(23)]]
    tube(pts, .075, g); tube([(x, y - .05, z + .1) for x, y, z in pts], .03, g); tube([(x, y - .03, z - .1) for x, y, z in pts], .026, g)
    for i, a in enumerate((-60, -40, -20, 0, 20, 40, 60)):
        h = (.3, .4, .5, .62, .5, .4, .3)[i]; c = Vector((.72 * math.sin(rad(a)), -.32 * math.cos(rad(a)), .66 + .08 * math.cos(rad(a)))); t = Vector((math.sin(rad(a * .62)), 0, math.cos(rad(a * .62)))); n = Vector((t.z, 0, -t.x))
        q = [c - n * .085, c + t * h * .7 - n * .115, c + t * h, c + t * h * .7 + n * .115, c + n * .085]
        with Nhom(): tam([(p.x, p.z) for p in q], .06, j if i % 2 else ngoc((.55, .0, .03), (.95, .06, .08), 5, .1), c.y, .015); vien([(p.x, p.z) for p in q], .024, g, c.y - .01)
    for a in (-50, -25, 25, 50): ball((.8 * math.sin(rad(a)), -.45 * math.cos(rad(a)) - .04, .57 + .1 * math.cos(rad(a))), .05, j, seg=20)
    ball((0, -.5, .67), .11, ngoc((.6, .0, .03), (1, .1, .12), 6, .4), (1, .6, 1.15)); vong((0, -.5, .67), .12, .024, g, 1, 1.12)
    if bien:   # bang ten trong, chu do trang ghi len
        BT = [(-.84, -1.3), (.84, -1.3), (.93, -1.08), (.84, -.86), (-.84, -.86), (-.93, -1.08)]
        tam(BT, .16, son((.3, .004, .014)), -.72, .03); vien(BT, .038, g, -.73)
def h_ma(): h_mat(True)

def h_laban():   # la ban co: hop dong, vanh khac que, mat men toi, kim do bac
    m = tuoi(kim((1.0, .64, .22), (.14, .06, .01), .22, 'lb'), (1, .45, .06), .08); g = sang(); toi = son((.012, .075, .14), rough=.08); do = son((.8, .01, .015), rough=.12); bac_ = kim((.92, .95, 1), (.2, .22, .28), .14, 'bac')
    with Nhom(rot=(rad(-14), 0, 0)):
        lathe(muot([(0, -.24), (.9, -.24), (1.08, -.12), (1.12, .02)], 4) + [(1.12, .1), (1.05, .15), (.8, .15), (.76, .11), (.74, .02), (0, .02)], m, rot=(rad(90), 0, 0), N=128)
        lathe([(0, .03), (.74, .03)], toi, rot=(rad(90), 0, 0), N=96)
        for r, w, y in ((1.09, .03, -.13), (.78, .035, -.15), (.6, .012, -.035), (.24, .012, -.035)): vong((0, y, 0), r, w, g)
        for i in range(8):   # tam que: ba vach lien hoac dut
            a = i * TAU / 8 + TAU / 16
            for k in range(3):
                r = .86 + .062 * k
                for x0, x1 in (((-.11, -.02), (.02, .11)) if (i >> k) & 1 else ((-.11, .11),)):
                    p = lambda x: (r * math.cos(a) - x * math.sin(a), -.165, r * math.sin(a) + x * math.cos(a)); tube([p(x0), p(x1)], .017, son((.03, .008, .004)), smooth=False)
        for i in range(32): a = i * TAU / 32; q = .6 if i % 4 else .52; tube([(q * math.cos(a), -.04, q * math.sin(a)), (.69 * math.cos(a), -.04, .69 * math.sin(a))], .012 if i % 4 else .024, g, smooth=False)
        with Nhom(rot=(0, rad(28), 0)):
            for s, mm in ((1, do), (-1, bac_)):
                v = [(-.115, -.08, 0), (0, -.15, 0), (.115, -.08, 0), (0, -.07, s * .66)]; add(mesh(v, [(0, 1, 3), (1, 2, 3), (0, 2, 3)]), mm, smooth=False)
        ball((0, -.14, 0), .1, g, (1, .7, 1)); ball((0, -.2, 0), .045, do)
        vong((0, -.02, 1.24), .13, .04, m); lathe([(.09, -.1), (.12, 0), (.07, .1)], m, (0, 0, 1.12), 32)

# ------------------------------------------------------------ khung, o, nen
def khung_canh(px, rong=2.0, cao=None):   # may anh nhin thang
    cam = S.camera; cam.location = (0, -8, 0); cam.rotation_euler = (rad(90), 0, 0); cam.data.ortho_scale = rong
    S.render.resolution_x = px; S.render.resolution_y = cao or px
def _khung(chinh, goc, g):   # khung vuong 2x2, canh day .3, long trong suot
    def o_(r, bo, n=10):   # duong vuong bo goc
        P = []
        for k in range(4):
            cx, cz = ((1, 1), (-1, 1), (-1, -1), (1, -1))[k]
            P += [(cx * (r - bo) + bo * math.cos(k * TAU / 4 + i * TAU / 4 / n), cz * (r - bo) + bo * math.sin(k * TAU / 4 + i * TAU / 4 / n)) for i in range(n + 1)]
        return P
    lop = [(.985, .17, .05), (.985, .17, -.06), (.965, .16, -.09), (.92, .14, -.09), (.9, .13, -.03), (.79, .09, -.0), (.77, .08, -.05), (.74, .07, -.05), (.725, .065, .0), (.725, .065, .08)]
    v = [(x, y, z) for r, b, y in lop for x, z in o_(r, b)]; n = 44; mats = (g, g, g, g, chinh, g, g, g, g)
    for q in range(len(lop) - 1):
        a = v[q * n:(q + 2) * n]; add(mesh(a, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]), mats[q])
    for rr, b, w in ((.945, .15, .036), (.752, .078, .026), (.9, .13, .01)): P = o_(rr, b); tube([(x, -.07, z) for x, z in P], w, g, cyc=True, smooth=False)   # gan tron cho vang an sang
    den_tron((-1.5, -4, 3), 160, (1, .9, .7), 2.5)
    for s in (-1, 1):   # goc: hoa may om vien ngoc
        for t in (-1, 1):
            c = Vector((s * .855, 0, t * .855)); ball((c.x, -.06, c.z), .062, goc, (1, .75, 1)); vong((c.x, -.07, c.z), .072, .017, g)
            for ux, uz in ((-s, 0), (0, -t)):
                ox, oz = (0, -t) if ux else (-s, 0)
                P = [(c.x + ux * (.05 + .1 * k / 5) + ox * .035 * math.sin(k * 1.1), -.07, c.z + uz * (.05 + .1 * k / 5) + oz * .035 * math.sin(k * 1.1)) for k in range(6)]; tube(P, .022, g, lambda q: 1.2 - .9 * q); ball(P[-1], .016, g, seg=12)
def h_khung_tt(): khung_canh(640); _khung(son((.42, .003, .008), vay=.04), ngoc((.0, .3, .14), (.1, .75, .4), 6, .3), sang())
def h_khung_kn(): khung_canh(640); _khung(ngoc((.004, .11, .075), (.02, .3, .2), 3, .03, .12), ngoc((.6, .0, .03), (1, .1, .12), 6, .4), kim((.92, .6, .24), (.05, .05, .02), .24, 'khungkn'))
def _o(m, g):   # o lom: canh vat bat sang, long toi
    khung_canh(384); S.render.film_transparent = False
    f = lambda r, y: [(-r, y, -r), (r, y, -r), (r, y, r), (-r, y, r)]
    lop = [f(1.02, -.02), f(.965, -.05), f(.93, -.05), f(.86, .09), f(.82, .11)]; v = sum(lop, [])
    for q in range(4): o = add(mesh(lop[q] + lop[q + 1], [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)]), g if q == 1 else m, smooth=False)
    N = 48; w = [(-.82 + 1.64 * i / N, .11 + .1 * (1 - ((i / N * 2 - 1) ** 2 + (j_ / N * 2 - 1) ** 2) / 2), -.82 + 1.64 * j_ / N) for j_ in range(N + 1) for i in range(N + 1)]
    add(mesh(w, [(q * (N + 1) + i, q * (N + 1) + i + 1, (q + 1) * (N + 1) + i + 1, (q + 1) * (N + 1) + i) for q in range(N) for i in range(N)]), m)
def h_o_tt(): _o(son((.055, .008, .012), rough=.3), kim((.7, .4, .12), (.1, .04, .01), .3, 'ott'))
def h_o_kn(): _o(son((.012, .055, .045), rough=.3), kim((.5, .36, .16), (.05, .04, .015), .32, 'okn'))

def _phoi(goc=8, cao=1.5, lens=34, y=-7.5, nhin=1.4):   # may anh phoi canh cho nen
    S.render.film_transparent = False; cam = S.camera; cam.data.type = 'PERSP'; cam.data.lens = lens; cam.location = (0, y, cao); cam.rotation_euler = (Vector((0, 0, nhin)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); S.render.resolution_x = S.render.resolution_y = 400 if NHANH else 800
    for o in list(C.objects):
        if o.type == 'LIGHT': bpy.data.objects.remove(o)
def _den(loc, to, size, e, col):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new('l', l); C.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_glossy = loc[1] < -2
def h_nen_tt():   # dien tho: tuong son do, vang mat troi vang, cot, rem lua, an thu
    _phoi(); g = sang(); do = son((.34, .004, .01), rough=.3)
    tam([(-6, -2), (6, -2), (6, 7), (-6, 7)], .1, do, 2.2, 0)
    c = (0, 2.0, 2.3)
    for r, w in ((1.55, .07), (1.72, .025), (2.55, .05)): vong(c, r, w, g)
    for i in range(32):
        a = i * TAU / 32; L = 2.45 if i % 2 else 2.2; n = .07
        tam([(c[0] + 1.75 * math.cos(a - n * .55), c[2] + 1.75 * math.sin(a - n * .55)), (c[0] + L * math.cos(a), c[2] + L * math.sin(a)), (c[0] + 1.75 * math.cos(a + n * .55), c[2] + 1.75 * math.sin(a + n * .55))], .05, g, 2.0, .01)
    lathe([(0, .02), (1.5, .02)], son((.5, .01, .015), vay=.05), (0, 2.1, 2.3), rot=(rad(90), 0, 0))
    for s in (-1, 1):
        lathe([(.34, -1), (.34, 6)], son((.5, .005, .01)), (s * 2.95, .9, 0), 48)
        for z in (.1, .3, 4.0, 4.2): vong((s * 2.95, .9, z), .36, .05, g, ngang=True)
        tube([(s * (2.95 + .37 * math.cos(t * .35)), .9 - .37 * abs(math.sin(t * .35)) - .02, .4 + t * .1) for t in range(36)], .05, g)
        for k in range(9): x = s * (3.3 - .17 * k); tube([(x, .2 + .1 * (k % 2), 5.2), (x + s * .1, .2 + .1 * (k % 2), 4.0 + .1 * k), (s * (3.5 - .04 * k), .2 + .1 * (k % 2), 2.6)], .13, son((.62, .006, .012), rough=.4))
        lathe(muot([(0, .5), (.32, .42), (.44, .1), (.32, -.22), (0, -.3)], 5), lua((.8, .02, .01), (1, .5, .12), 1.6), (s * 1.95, .2, 3.95), 48, gan=lambda a, z: 1 - .05 * abs(math.sin(a * 6))); tube([(s * 1.95, .2, 4.4), (s * 1.95, .2, 6)], .02, g); tua(s * 1.95, .2, 3.62, .35, n=30)
    tam([(-6, -.6), (6, -.6), (6, .02), (-6, .02)], .3, son((.4, .004, .01), rough=.2), -1.6, .03); add(mesh([(-6, -1.7, .02), (6, -1.7, .02), (6, 2.2, .02), (-6, 2.2, .02)], [(0, 1, 2, 3)]), son((.4, .006, .012), rough=.16), smooth=False)
    tam([(-6, -4), (6, -4), (6, -.6), (-6, -.6)], .2, son((.2, .003, .008), rough=.3), -1.5, 0)   # khan phu xuong day anh
    for z in (-.05, -.42): tube([(-6, -1.66, z), (6, -1.66, z)], .035, g, smooth=False)
    for k in range(-3, 4): tube([(k * 1.2 + .6 * math.cos(math.pi * i / 16), -1.6, -.62 - .42 * math.sin(math.pi * i / 16)) for i in range(17)], .03, g, smooth=False)
    for i in range(90): x = R(-2.8, 2.8); y = R(-1.2, 1.4); dongxu((x, y + .2 * abs(x), .06 + max(0, abs(x) - 1.1) * R(0, .55)), .17, (rad(R(-30, 30)), rad(R(-30, 30)), R(0, 6)))
    _den((-3, -5, 6), (0, 1, 1.5), 2.5, 620, (1, .82, .6)); _den((0, .6, .4), (0, 2.2, 2.3), 1.5, 170, (1, .62, .25)); _den((3, -4, 3), (0, 1, 2), 3, 130, (1, .5, .4))
def h_nen_kn():   # ham ngoc: vom da, cot, cua tron phat sang luc, dong vang va ngoc
    _phoi(); g = kim((.92, .6, .24), (.05, .05, .02), .28, 'nkn')
    m, b, nt = nen('da', Roughness=.62); nt.links.new(ramp(nt, nhieu(nt, 1.6, 9), [(.3, (.012, .05, .042)), (.7, (.05, .16, .13))]), b.inputs['Base Color']); bump(nt, b, nhieu(nt, 4, 9), .5, .12)
    san = son((.012, .06, .05), rough=.14)
    add(mesh([(-7, -8, 0), (7, -8, 0), (7, 5, 0), (-7, 5, 0)], [(0, 1, 2, 3)]), san, smooth=False)
    random.seed(9)
    for r in range(15):   # tuong gach da
        for k in range(-6, 7):
            x = k * 1.15 + (.57 if r % 2 else 0); z = r * .52
            if math.hypot(x, z - 2.3) > 1.5: bev(tam([(x - .55, z + .02), (x + .55, z + .02), (x + .55, z + .5), (x - .55, z + .5)], .5, m, 2.4 + R(-.06, .06), 0), .05, 2)
    lathe([(0, .02), (1.75, .02)], phat((.05, .62, .4), .5), (0, 2.3, 2.3), rot=(rad(90), 0, 0))
    for r, w in ((1.72, .12), (1.5, .04), (1.95, .05)): vong((0, 2.15, 2.3), r, w, g)
    for i in range(24): a = i * TAU / 24; ball((1.84 * math.cos(a), 2.05, 2.3 + 1.84 * math.sin(a)), .06, ngoc((.0, .34, .2), (.2, .9, .6), 6, .7), seg=16)
    for i in range(8): a = i * TAU / 8; tube([(.55 * math.cos(a), 2.18, 2.3 + .55 * math.sin(a)), (1.5 * math.cos(a), 2.18, 2.3 + 1.5 * math.sin(a))], .035, g, smooth=False)
    vong((0, 2.18, 2.3), .55, .05, g)
    for s in (-1, 1):
        lathe([(.46, 0), (.46, .3), (.36, .4), (.33, 3.7), (.44, 3.85), (.5, 4.1), (.5, 4.3)], m, (s * 2.75, .7, 0), 10, phang=True)
        for z in (.36, 3.76, 1.95, 2.1): vong((s * 2.75, .7, z), .37, .04, g, ngang=True)
        ball((s * 2.75, .3, 2.03), .1, ngoc((.6, .0, .03), (1, .1, .12), 6, .6))
        lathe(muot([(0, 0), (.25, .05), (.42, .3), (.44, .36)], 4), g, (s * 1.8, .9, .55), 48); lathe([(.06, 0), (.05, .5), (.2, .55)], g, (s * 1.8, .9, 0), 32); ball((s * 1.8, .9, 1.05), .16, phat((1, .55, .12), 9), (1, 1, 1.7)); _den((s * 1.8, .4, 1.6), (s * 2.6, 1.6, 1.8), .5, 34, (1, .55, .2))
    tube([(-3.2, .6, 4.1)] + [(3.1 * math.cos(math.pi - math.pi * i / 16), .6, 4.1 + 1.0 * math.sin(math.pi * i / 16)) for i in range(17)] + [(3.2, .6, 4.1)], .28, m)
    for i in range(130): s = random.choice((-1, 1)); q = abs(random.gauss(0, .55)); dongxu((s * (2.9 - q), R(-1.8, .4), .06 + max(0, .7 - q) * R(0, .9)), .16, (rad(R(-35, 35)), rad(R(-35, 35)), R(0, 6)))
    _den((-3, -5, 6), (0, 1, 1), 2.5, 330, (.75, 1, .85)); _den((0, 2.0, 2.4), (0, -4, .6), 1.6, 130, (.25, 1, .65)); _den((3, -4, 2), (1, 1, 1), 2, 70, (1, .8, .5))
def _rai(ds): 
    khung_canh(640, 2.0)
    for f, x, z, r, rot in ds: f((x * 2 - 1, 0, 1 - z * 2), r * 2, tuple(rad(q) for q in rot))
def h_xu(): _rai([(dongxu, x, z, r, rot) for x, z, r, rot in ((.08, .2, .05, (70, 25, 10)), (.91, .15, .055, (60, -30, 0)), (.12, .56, .03, (110, 20, 0)), (.9, .52, .036, (75, 35, 0)), (.25, .075, .028, (50, 15, 0)), (.76, .06, .026, (120, -25, 0)), (.05, .4, .02, (80, 40, 0)), (.95, .34, .022, (60, -40, 0)))])
def h_hat():
    def vien_(m1, m2): return lambda c, r, rot: da_quy([(x * r, z * r, y * r) for x, z, y in dg(6, .6, -.55) + dg(6, 1, 0, lech=.5) + dg(6, .5, .6)], m1, m2, rot, c, hat=int(c[0] * 99) & 7)
    d, l, x = vien_((1, .05, .1), (.2, 0, .012)), vien_((.1, .45, 1), (.003, .03, .26)), vien_((.06, .95, .42), (0, .15, .055))
    _rai([(x, .09, .18, .035, (0, 20, 30)), (d, .9, .2, .04, (10, 40, 10)), (l, .07, .52, .026, (0, 0, 20)), (x, .94, .5, .032, (20, 60, 0)), (l, .27, .07, .024, (0, 30, 10)), (dongxu, .76, .08, .03, (70, 20, 0)), (dongxu, .04, .35, .022, (60, -30, 0)), (d, .97, .36, .018, (0, 15, 0))])

os.makedirs(OUT, exist_ok=True)
for ten in (TT + KN + PHU if TEN == 'het' else TEN.split(',')):
    canh(); S.camera.data.ortho_scale = 3.3 if ten in TT + KN + ['mat'] else 2.7; random.seed(sum(map(ord, ten))); globals()['h_' + ten]()
    S.render.filepath = f'{OUT}/{ten}.png'; bpy.ops.render.render(write_still=True); print('HINH', ten, flush=True)
