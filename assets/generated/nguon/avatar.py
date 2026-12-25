"""Bo anh dai dien nguoi choi chon duoc (../avatar/lop, ma anh nhu ANH_DD o quantri.js va g/sanhqt.js).

  python avatar.py <thu muc png> [ten,...|het]        dung hinh; NHANH=1 dung thu, LUONG=3 so luong CPU
  python avatar.py <thu muc png> xuat [ten,...]       ghep nen, nen webp 176x176 (can du PNG)
Can bpy, pillow. Canh, den, vat lieu va khoi co ban lay tu slhinh.py. Anh ho la hinh san co (../trong/lop/avaho.webp).
"""
import math, os, random, sys

OUT = os.path.abspath(sys.argv[1])
TEN = sys.argv[2] if len(sys.argv) > 2 else 'het'
G = os.path.dirname(os.path.abspath(__file__))
# ten: mau nen giua, mau nen mep
NEN = {'trau': ((250, 196, 92), (150, 62, 20)), 'meo': ((94, 214, 206), (12, 74, 104)), 'cho': ((120, 196, 255), (24, 62, 150)), 'tho': ((236, 130, 190), (112, 22, 96)),
       'heo': ((150, 226, 140), (18, 98, 62)), 'ga': ((255, 226, 130), (176, 98, 14)), 'vit': ((96, 200, 250), (14, 78, 150)), 'ech': ((255, 178, 120), (172, 44, 40)),
       'voi': ((255, 150, 130), (140, 24, 52)), 'khi': ((150, 220, 120), (24, 92, 40)), 'cu': ((140, 132, 240), (28, 20, 92)), 'rua': ((255, 214, 120), (180, 84, 24)),
       'sen': ((120, 214, 180), (10, 82, 82)), 'den': ((112, 104, 214), (20, 14, 72))}
W = 176


def xuat(ds):
    from PIL import Image, ImageFilter
    os.makedirs(f'{G}/../avatar/lop', exist_ok=True)
    tong = 0
    for n in ds:
        a = Image.open(f'{OUT}/{n}.png').convert('RGBA').resize((W * 2, W * 2), Image.LANCZOS)
        t = Image.radial_gradient('L').resize((W * 3, W * 3)).crop((W // 2, W // 2 + 30, W // 2 + W * 2, W // 2 + 30 + W * 2))   # tam sang hoi cao hon giua
        t = t.point(lambda v: min(255, int(v * 1.35)))
        nen = Image.composite(Image.new('RGB', a.size, NEN[n][1]), Image.new('RGB', a.size, NEN[n][0]), t).convert('RGBA')
        al = a.getchannel('A')
        for mo, dam, dy in ((16, .55, 12), (3, .5, 3)):   # bong mem, vien sam mong: tach hinh khoi nen
            m = Image.new('L', a.size)
            m.paste(al.filter(ImageFilter.GaussianBlur(mo)).point(lambda v: int(v * dam)), (0, dy))
            b = Image.new('RGBA', a.size, (22, 6, 20, 0))
            b.putalpha(m)
            nen.alpha_composite(b)
        nen.alpha_composite(a)
        f = f'{G}/../avatar/lop/{n}.webp'
        nen.convert('RGB').resize((W, W), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.8, 60, 2)).save(f, quality=88, method=6)
        tong += os.path.getsize(f)
        print(n, os.path.getsize(f))
    print('TONG', tong)


if TEN == 'xuat':
    xuat(sys.argv[3].split(',') if len(sys.argv) > 3 else NEN)
    sys.exit()

ma = open(f'{G}/slhinh.py', encoding='utf-8').read()
for tu, den_ in (('import bpy, bmesh', '# ------------------------------------------------------------ 17 hinh'), ('def quanden(', 'def h_xanh('), ('def la_(', 'def h_banh(')):
    exec(ma[ma.index(tu):ma.index(den_)])


# ------------------------------------------------------------ khoi dau thu
def tron(a, b, t):
    t = max(0, min(1, t))
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def trong(p, c, r, mem=5):                 # 1 o trong hinh elip c, r; mep mem
    return max(0, min(1, (1 - sum(((p[i] - c[i]) / r[i]) ** 2 for i in range(3))) * mem))


def da(rough=.42, sheen=.25, lan=.12, scale=26):
    """da, long ngan: mau theo dinh, khe toi (AO), gon nhe"""
    m, b, nt = nen('da', Roughness=rough, Coat_Weight=.3, Coat_Roughness=.22, Sheen_Weight=sheen, Subsurface_Weight=.08, Subsurface_Scale=.05)
    at = nt.nodes.new('ShaderNodeAttribute')
    at.attribute_name = 'mau'
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion')
    ao.inputs['Distance'].default_value = .22
    ao.samples = 6
    nt.links.new(at.outputs['Color'], ao.inputs['Color'])
    nt.links.new(tron_mau(nt, ramp(nt, ao.outputs['AO'], [(.2, (.25, .25, .25)), (.85, (1, 1, 1))]), (.03, .012, .01), at.outputs['Color']), b.inputs['Base Color'])
    bump(nt, b, nhieu(nt, scale, 5), lan, .03)
    return m


def khoi(parts, mau, voxel=.02, muot=5, **k):
    o = lien(parts + ([CO] if THAN in parts else []), da(**k), voxel, muot)
    at = o.data.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(o.data.vertices):
        p = v.co
        n = noise.noise(p * 6) * .5 + noise.noise(p * 15) * .3
        at.data[i].color = (*(max(0, c * (1 + .22 * n)) for c in (mau(p) if callable(mau) else mau)), 1)
    return o


def be(o, x, z, dy=0):                     # diem tren mat truoc cua khoi o
    ok, p, _, _ = o.ray_cast((x, -5, z), (0, 1, 0))
    return (x, (p.y if ok else -.4) + dy, z)


def doi(parts):                            # them ban doi xung qua mat phang giua
    return parts + [((-c[0], *c[1:]), r, *((q[0], -q[1], -q[2]) for q in kh)) for c, r, *kh in parts]


NUOC = (.35, .13, .02)
def mat2(o, x, z, r, tron_den=(.25, .1, .02), vien_=(.03, .012, .008), long_trang=(.93, .9, .82), mi=None, nhin=0):
    """hai mat: long trang, trong mau, con nguoi, dom sang, vien toi"""
    lt = nen('lt', Base_Color=rgba(long_trang), Roughness=.08, Coat_Weight=1.0)[0]
    tr = nen('tr', Base_Color=rgba(tron_den), Roughness=.05, Coat_Weight=1.0, Emission_Color=rgba(tron_den), Emission_Strength=.25)[0]
    cn = nen('cn', Base_Color=(.004, .002, .003, 1), Roughness=.03, Coat_Weight=1.0)[0]
    vi = nen('vi', Base_Color=rgba(vien_), Roughness=.35)[0]
    for s in (-1, 1):
        X = s * x
        c = be(o, X, z)[1] + r * .32
        ball((X, c, z), r, lt)
        xi = X - s * r * .1 + nhin * r
        ball((xi, c - r * .70, z), r * .74, tr, (1, .46, 1))
        ball((xi, c - r * .86, z), r * .48, cn, (1, .5, 1))
        ball((xi - r * .24, c - r * 1.08, z + r * .28), r * .15, phat((1, 1, 1), 4), seg=16)
        ball((xi + r * .2, c - r * 1.07, z - r * .24), r * .07, phat((1, 1, 1), 2), seg=16)
        vong((X, c - r * .12, z), r * 1.0, r * .1, vi)
        if mi:                             # mi tren
            tube([(X - s * r * 1.05, c - r * .45, z + r * .55), (X, c - r * .75, z + r * 1.0), (X + s * r * 1.1, c - r * .3, z + r * .5)], r * .26, nen('mi', Base_Color=rgba(mi), Roughness=.45)[0], lambda t: .5 + .6 * math.sin(math.pi * t))


def net(o, pts, r, col, dy=-.004, nhon=True):    # net ve (mieng, may) bam theo mat khoi
    m = nen('net', Base_Color=rgba(col), Roughness=.35)[0]
    return tube([be(o, x, z, dy) for x, z in pts], r, m, (lambda t: .45 + .65 * math.sin(math.pi * t)) if nhon else None)


def bong_(c, r, col, sc=(1, 1, 1), rot=(0, 0, 0), rough=.16):
    return ball(c, r, nen('bong', Base_Color=rgba(col), Roughness=rough, Coat_Weight=1.0, Coat_Roughness=.05)[0], sc, rot)


def rau(o, col=(.95, .92, .85), x=.2, z=-.2, dai=.62):
    m = nen('rau', Base_Color=rgba(col), Roughness=.4)[0]
    for s in (-1, 1):
        for k in (-1, 0, 1):
            a = be(o, s * x, z + k * .06)
            tube([a, (s * (x + dai * .5), a[1] - .1, z + k * .12 + .02), (s * (x + dai), a[1] + .02, z + k * .2 - .03)], .011, m, lambda t: 1 - .85 * t)


def ma_hong(o, x, z, r, col):              # ma hong: dia det bam mat
    for s in (-1, 1):
        p = be(o, s * x, z, .035)
        ball(p, r, nen('ma', Base_Color=rgba(col), Roughness=.5)[0], (1.25, .38, .85), (0, 0, s * rad(28)))


def vongco(z=-.78, r=.52, col=(.5, .004, .012), y=.05):
    vong((0, y, z), r, .06, son(col), 1, .85, True)
    for d in (.05, -.05):
        vong((0, y, z + d), r * 1.02, .014, vang(), 1, .85, True)
    ball((0, y - r * .85 - .07, z - .07), .1, vang())
    tube([(-.075, y - r * .85 - .165, z - .09), (.075, y - r * .85 - .165, z - .09)], .013, son((.02, .01, .005)))


THAN, CO = ((0, .28, -1.17), (.82, .5, .5)), ((0, .14, -.74), (.45, .4, .36))   # vai, co


# ------------------------------------------------------------ 14 hinh
def h_trau():
    xam, sang = (.075, .085, .11), (.30, .29, .31)
    o = khoi([((0, .1, .12), (.56, .5, .56)), ((0, -.22, -.38), (.42, .42, .36)), ((0, -.1, -.12), (.44, .44, .4)), THAN] + doi([((.62, .12, .1), (.32, .1, .15), (0, rad(14), 0)), ((.3, -.18, .28), (.2, .16, .13))]),
             lambda p: tron(xam, sang, max(trong(p, (0, -.5, -.46), (.5, .5, .34)), trong(p, (.68, 0, .08), (.2, .1, .09), 2), trong(p, (-.68, 0, .08), (.2, .1, .09), 2))))
    sung = nen('sung', Roughness=.28, Coat_Weight=.6)
    nt = sung[2]
    tc = nt.nodes.new('ShaderNodeTexCoord')
    w_ = nt.nodes.new('ShaderNodeTexWave')
    w_.inputs['Scale'].default_value = 4
    w_.inputs['Distortion'].default_value = 2
    nt.links.new(tc.outputs['Object'], w_.inputs[0])
    nt.links.new(ramp(nt, w_.outputs[0], [(.2, (.13, .08, .05)), (.8, (.42, .30, .19))]), sung[1].inputs['Base Color'])
    bump(nt, sung[1], w_.outputs[0], .5, .03)
    for s in (-1, 1):
        tube([(s * .3, .05, .5), (s * .72, .05, .5), (s * 1.02, 0, .78), (s * .9, -.05, 1.1), (s * .66, -.08, 1.2)], .165, sung[0], lambda t: 1.05 - .93 * t)
        bong_(be(o, s * .17, -.4, .03), .075, (.015, .01, .012), (1, .6, .75), (0, s * rad(25), 0), .3)
    mat2(o, .3, .1, .135, (.22, .09, .02))
    net(o, [(-.26, -.55), (-.1, -.62), (0, -.6), (.1, -.62), (.26, -.55)], .018, (.02, .012, .012))
    for x, z, a in ((-.1, .66, -20), (0, .7, 0), (.1, .66, 20)):   # chom toc
        tube([(x * .6, -.2, .6), (x, -.32, .62), (x * 1.6, -.42, .46)], .06, nen('toc', Base_Color=(.02, .014, .016, 1), Roughness=.5)[0], lambda t: 1 - .85 * t)
    vong(tuple(be(o, 0, -.44, -.03)), .1, .022, vang(), 1, 1)


def h_meo():
    kem, cam_, den_ = (.93, .84, .70), (.83, .33, .06), (.05, .035, .035)
    def mau(p):
        c = kem
        if p.z > -.02:
            n = noise.noise(p * 3) * .12
            c = tron(c, cam_, trong(p, (-.5, .1, .55), (.52, .9, .62), 6) if p.x < -.06 + n else 0)
            c = tron(c, den_, trong(p, (.5, .1, .55), (.5, .9, .6), 6) if p.x > .1 + n else 0)
        return c
    o = khoi([((0, .1, .05), (.68, .56, .58)), ((0, -.32, -.16), (.24, .2, .17)), THAN] + doi([((.13, -.38, -.2), (.17, .15, .13)), ((.42, -.02, -.14), (.32, .36, .3)), ((.43, .1, .58), (.22, .1, .34), (0, rad(20), 0)), ((.48, .1, .78), (.11, .07, .2), (0, rad(18), 0))]), mau)
    for s in (-1, 1):
        ball((s * .455, .01, .62), .13, nen('taih', Base_Color=(.85, .33, .30, 1), Roughness=.5)[0], (.72, .32, 1.5), (0, s * rad(18), 0))
    mat2(o, .27, .1, .165, (.10, .42, .10))
    p = be(o, 0, -.08)
    bong_(p, .065, (.75, .2, .2), (1.25, .8, .8))
    net(o, [(-.19, -.24), (-.1, -.3), (0, -.2), (.1, -.3), (.19, -.24)], .016, (.10, .03, .03))
    rau(o, x=.22, z=-.17)
    vongco()


def h_cho():
    vang_, kem, nau = (.72, .36, .10), (.95, .82, .60), (.20, .075, .025)
    o = khoi([((0, .1, .12), (.6, .54, .55)), ((0, -.35, -.2), (.3, .34, .25)), THAN] + doi([((.36, -.02, -.1), (.3, .34, .3)), ((.13, -.42, -.27), (.17, .24, .15))]),
             lambda p: tron(vang_, kem, max(trong(p, (0, -.5, -.3), (.42, .5, .34)), trong(p, (0, -.42, .35), (.1, .4, .42), 3), trong(p, (0, -.1, -1.15), (.4, .6, .45)))))
    for s in (-1, 1):
        t = khoi([((s * .62, .02, .32), (.16, .12, .2), (0, s * rad(-30), 0)), ((s * .74, -.03, .02), (.17, .1, .36), (0, s * rad(-8), 0)), ((s * .75, -.05, -.18), (.18, .1, .22))], nau, .016)
    bong_(be(o, 0, -.41, .02), .085, (.86, .16, .18), (.95, .7, 1))
    mat2(o, .25, .16, .14, (.24, .10, .02))
    p = be(o, 0, -.1)
    bong_((0, p[1] + .02, -.1), .12, (.018, .010, .010), (1.2, .8, .85))
    net(o, [(-.24, -.28), (-.12, -.37), (0, -.27), (.12, -.37), (.24, -.28)], .018, (.05, .018, .01))
    for s in (-1, 1):
        net(o, [(s * .15, .39), (s * .25, .44), (s * .35, .4)], .03, nau)
    vongco(col=(.01, .12, .42))


def h_tho():
    trang, hong = (.93, .90, .90), (.92, .45, .52)
    o = khoi([((0, .1, -.12), (.6, .52, .54)), ((0, -.32, -.28), (.2, .18, .15)), THAN] + doi([((.12, -.36, -.3), (.16, .15, .13)), ((.38, -.05, -.28), (.28, .32, .26)), ((.27, .14, .62), (.17, .1, .52), (0, rad(10), 0))]), trang)
    for s in (-1, 1):
        ball((s * .275, .05, .64), .1, nen('taih', Base_Color=(*hong, 1), Roughness=.5)[0], (1, .34, 3.7), (0, s * rad(10), 0))
    mat2(o, .25, -.02, .15, (.50, .03, .06))
    bong_(be(o, 0, -.2), .055, (.86, .25, .32), (1.3, .8, .8))
    net(o, [(-.17, -.33), (-.09, -.385), (0, -.3), (.09, -.385), (.17, -.33)], .015, (.35, .08, .1))
    rg = nen('rang', Base_Color=(.97, .95, .88, 1), Roughness=.15, Coat_Weight=1)[0]
    y = be(o, 0, -.4)[1]
    for s in (-1, 1):
        bev(tam([(s * .004, -.38), (s * .062, -.38), (s * .058, -.49), (s * .008, -.49)], .04, rg, y - .035, 0), .012)
    ma_hong(o, .42, -.2, .085, (.95, .42, .5))
    rau(o, x=.2, z=-.3, dai=.5)
    vongco(-.8, .5, (.02, .2, .12))


def h_heo():
    h, dam = (.92, .47, .47), (.80, .27, .30)
    o = khoi([((0, .1, 0), (.68, .55, .6)), THAN] + doi([((.38, -.05, -.2), (.33, .36, .3))]), h)
    m = khoi([((0, -.5, -.12), (.25, .18, .19)), ((0, -.6, -.12), (.23, .1, .175))], tron(h, dam, .45), .014)
    for s in (-1, 1):
        bong_(be(m, s * .085, -.11, .02), .05, (.24, .03, .05), (.7, .6, 1.15), rough=.4)
        khoi([((s * .5, .0, .56), (.23, .09, .22), (rad(-25), s * rad(40), 0)), ((s * .62, -.14, .5), (.13, .06, .16), (rad(-40), s * rad(60), 0))], lambda p: tron(h, dam, .6), .014)
    mat2(o, .3, .14, .125, (.12, .06, .03))
    net(o, [(-.22, -.38), (-.1, -.45), (0, -.465), (.1, -.45), (.22, -.38)], .02, (.35, .05, .07))
    ma_hong(o, .47, -.1, .1, (.96, .28, .32))
    vongco(-.82, .55, (.55, .3, .01))


def h_ga():
    do = (.70, .008, .012)
    def mau(p):
        n = noise.noise(p * 5) * .1
        return tron((.86, .36, .05), tron((.93, .62, .12), (.10, .17, .13), (-.95 + n - p.z) * 6), (-.12 + n - p.z) * 2.2)
    o = khoi([((0, .1, .08), (.46, .46, .47)), ((0, .12, -.4), (.46, .42, .5)), ((0, .2, -1.1), (.85, .5, .55))], mau)
    rd = random.Random(3)                  # long co: tung sau vay chong nhau
    for h in range(6):
        z = -.36 - h * .13
        for i in range(-6 - h // 2, 7 + h // 2):
            x = (i + .5 * (h % 2)) * .115
            ok, p, n_, _ = o.ray_cast((x, -5, z), (0, 1, 0))
            if not ok or n_.y > -.2:
                continue
            c = tron((.95, .60, .10), (.75, .16, .02), rd.random() * .8 + h * .05)
            q = Vector((x * .22, -.02, -1)).normalized()
            la = [Vector(p) + q * t + Vector((0, -.02 - .05 * t, 0)) for t in (-.08, .06, .2)]
            tube([tuple(v) for v in la], .062, nen('long', Base_Color=rgba(c), Roughness=.3, Coat_Weight=.5)[0], lambda t: .75 + .4 * math.sin(math.pi * t) - .8 * t * t, res=5)
    khoi([((0, .1 - k * .0, .56 + .2 * math.sin(math.pi * (k + .6) / 5)), (.075, .12, .2), (rad(0), rad(-46 + 23 * k), 0)) for k in range(5)] + [((math.sin(rad(-46 + 23 * k)) * .3, .08, .5 + .33 * math.cos(rad(-46 + 23 * k))), (.1, .11, .14), (0, rad(-46 + 23 * k), 0)) for k in range(5)] + [((0, .0, .5), (.3, .2, .12))], do, .014, rough=.3)
    mo = nen('mo', Base_Color=(.95, .52, .06, 1), Roughness=.2, Coat_Weight=.8)[0]
    y = be(o, 0, .0)[1]
    lathe([(.001, -.4), (.05, -.33), (.115, -.16), (.15, .03), (.12, .1), (0, .1)], mo, (0, y - .02, .02), 48, sc=(1.1, .85, 1), rot=(rad(-68), 0, 0))
    lathe([(.001, -.24), (.05, -.18), (.11, 0), (0, .05)], mo, (0, y, -.06), 48, sc=(1, .6, 1), rot=(rad(-55), 0, 0))
    for s in (-1, 1):
        khoi([((s * .1, y - .04, -.3), (.1, .08, .17)), ((s * .11, y - .05, -.4), (.115, .09, .12))], do, .012, rough=.3)
        ball(be(o, s * .22, .12, .06), .17, nen('ma', Base_Color=rgba(do), Roughness=.42)[0], (1, .5, 1.05))
    mat2(o, .235, .15, .115, (.85, .36, .02))


def h_vit():
    o = khoi([((0, .08, .02), (.6, .54, .56)), ((0, .1, -.62), (.4, .38, .3)), THAN] + doi([((.32, -.08, -.16), (.3, .34, .28))]), (.96, .66, .08))
    c = (.95, .36, .03)
    m = khoi([((0, -.56, -.13), (.32, .26, .075)), ((0, -.52, -.08), (.17, .24, .1)), ((0, -.76, -.13), (.27, .13, .05))], c, .012, rough=.25)
    khoi([((0, -.5, -.25), (.24, .22, .05))], (.75, .2, .02), .012)
    for s in (-1, 1):
        bong_(be(m, s * .07, -.045, .012), .02, (.25, .05, .01), (1, .6, 1.4))
    mat2(o, .28, .15, .135, (.05, .10, .30))
    ma_hong(o, .44, -.1, .085, (.98, .40, .12))
    # non la: vanh tre va quai
    nl = kim((.93, .74, .42), (.30, .15, .04), .5, 'non')
    for x in [n for n in nl.node_tree.nodes if n.type == 'BSDF_PRINCIPLED']:
        x.inputs['Metallic'].default_value = 0
    lathe([(0, .62), (.05, .575), (.9, -.02), (.9, -.05), (.84, -.04), (0, .4)], nl, (0, .1, .5), 96, rot=(rad(8), rad(-7), 0))
    for t in (.12, .26, .4, .54, .68, .82, .985):
        q = vong((0, 0, .6 - .62 * t), .03 + .88 * t, .011 if t < .9 else .026, go_((.45, .22, .06)), ngang=True)
        q.location = (0, .1, .5)
        q.rotation_euler = (rad(8), rad(-7), 0)
    lua_ = son((.55, .005, .03), rough=.3)
    for s in (-1, 1):
        tube([(s * .62, -.08, .42), (s * .6, -.2, 0), (s * .4, -.32, -.42), (0, -.42, -.6)], .032, lua_)
    ball((0, -.44, -.62), .06, lua_)


def h_ech():
    x_, kem = (.12, .46, .06), (.86, .86, .48)
    o = khoi([((0, .1, -.12), (.76, .54, .46)), ((0, -.1, -.3), (.62, .44, .28)), THAN] + doi([((.38, .02, .3), (.24, .24, .24))]),
             lambda p: tron(tron(x_, (.03, .20, .03), max(trong(p, (-.1, 0, .22), (.12, .9, .1)), trong(p, (.62, 0, .0), (.12, .9, .1)), trong(p, (-.64, 0, -.04), (.1, .9, .13)), trong(p, (.14, 0, .1), (.07, .9, .06)))), kem, (-.33 - p.z - .12 * abs(p.x)) * 9), rough=.22, sheen=0)
    mat2(o, .38, .34, .195, (.90, .55, .04))
    net(o, [(-.6, -.18), (-.42, -.29), (-.2, -.345), (0, -.36), (.2, -.345), (.42, -.29), (.6, -.18)], .022, (.02, .09, .02))
    for s in (-1, 1):
        bong_(be(o, s * .08, -.06, .012), .024, (.02, .08, .02), (.8, .6, 1.2))
    ma_hong(o, .56, -.1, .08, (.92, .42, .14))
    la_((-.02, -.02, .4), (.5, -.12, .42), .2, ngoc((.02, .24, .08), (.12, .5, .2), 3, .05, .2), vang(), .06)   # la sen non tren dau


def h_voi():
    xam, hong = (.30, .36, .45), (.80, .42, .42)
    tai = lambda s: khoi([((s * .78, .22, .1), (.42, .08, .52), (0, 0, s * rad(-14))), ((s * .68, .2, -.24), (.26, .08, .3))], lambda p: tron(xam, hong, trong(p, (s * .8, .1, .06), (.29, .25, .38), 3) if p.y < .25 else 0), .018)
    tai(1), tai(-1)
    o = khoi([((0, .1, .16), (.54, .52, .56)), ((0, -.2, -.1), (.36, .36, .34)), THAN] + doi([((.2, -.04, .48), (.28, .32, .24))]), xam)
    v = [(0, -.42, -.06), (0, -.62, -.32), (0, -.66, -.6), (.1, -.72, -.82), (.3, -.8, -.84), (.36, -.82, -.68)]
    voi_ = nen('voi', Base_Color=(*xam, 1), Roughness=.45, Coat_Weight=.3)[0]
    tube(v, .2, voi_, lambda t: 1.08 - .5 * t)
    toi = nen('voit', Base_Color=(.16, .19, .25, 1), Roughness=.5)[0]
    for k in range(7):                     # ngan voi
        t = .18 + k * .075
        i = t * 5
        a, b = Vector(v[int(i)]), Vector(v[int(i) + 1])
        p = a.lerp(b, i - int(i))
        r = .2 * (1.08 - .5 * t)
        tube([(p.x - r * .85, p.y - r * .5, p.z + .03), (p.x, p.y - r * 1.02, p.z), (p.x + r * .85, p.y - r * .5, p.z + .03)], .014, toi)
    nga = ngoc((.86, .78, .6), (.96, .91, .78), 5, .05, .12)
    for s in (-1, 1):
        tube([(s * .27, -.36, -.3), (s * .36, -.6, -.52), (s * .42, -.78, -.46)], .085, nga, lambda t: 1.05 - .8 * t)
        vong((s * .29, -.45, -.37), .09, .02, vang(), 1, 1, True)
    mat2(o, .3, .16, .115, (.20, .09, .03))
    # bang tran do vang
    p = be(o, 0, .5)
    tam([(.17 * math.cos(i * TAU / 4) * 1, .5 + .22 * math.sin(i * TAU / 4)) for i in range(4)], .06, son((.5, .004, .012)), p[1] - .05, .02)
    vien([(.17 * math.cos(i * TAU / 4), .5 + .22 * math.sin(i * TAU / 4)) for i in range(4)], .022, vang(), p[1] - .055)
    ball((0, p[1] - .07, .5), .055, ngoc((.0, .25, .12), (.1, .6, .3), 7, .2), (1, .6, 1))


def h_khi():
    nau, da_ = (.26, .10, .035), (.93, .62, .38)
    o = khoi([((0, .1, .08), (.62, .54, .58)), ((0, -.3, -.24), (.34, .26, .26)), THAN] + doi([((.68, .12, .02), (.2, .09, .23)), ((.2, -.28, .16), (.22, .18, .2))]),
             lambda p: tron(nau, da_, max(trong(p, (.21, -.35, .14), (.27, .5, .27), 7), trong(p, (-.21, -.35, .14), (.27, .5, .27), 7), trong(p, (0, -.4, -.25), (.42, .5, .3), 7), trong(p, (.7, 0, .02), (.13, .16, .15), 4), trong(p, (-.7, 0, .02), (.13, .16, .15), 4))))
    mat2(o, .2, .13, .13, (.22, .09, .02))
    for s in (-1, 1):
        bong_(be(o, s * .05, -.1, .008), .022, (.12, .03, .015), (1, .6, .75))
        net(o, [(s * .1, .33), (s * .2, .37), (s * .32, .33)], .026, (.12, .04, .015))
    net(o, [(-.26, -.24), (-.14, -.345), (0, -.375), (.14, -.345), (.26, -.24)], .02, (.28, .05, .03))
    for a in (-24, 0, 24):                 # chom long dinh dau
        tube([(math.sin(rad(a)) * .1, 0, .6), (math.sin(rad(a)) * .28, -.06, .82), (math.sin(rad(a)) * .5, -.12, .86)], .075, nen('l', Base_Color=(*nau, 1), Roughness=.5)[0], lambda t: 1 - .9 * t)
    vong((0, .06, .4), .575, .035, vang(), 1, .95, True)   # vong kim co
    ball((0, -.5, .42), .06, ngoc((.45, .0, .02), (.95, .06, .08), 7, .3))
    vongco(-.8, .52, (.5, .26, .01))


def h_cu():
    nau, kem = (.24, .12, .055), (.93, .78, .55)
    o = khoi([((0, .1, .02), (.72, .54, .62)), ((0, .2, -.75), (.78, .48, .6))] + doi([((.5, .06, .56), (.15, .1, .3), (0, rad(28), 0)), ((.28, -.2, .12), (.33, .24, .33))]),
             lambda p: tron(nau, kem, max(trong(p, (.27, -.35, .12), (.33, .6, .34), 7), trong(p, (-.27, -.35, .12), (.33, .6, .34), 7))))
    rd = random.Random(5)
    for h in range(5):                     # long nguc xep vay
        z = -.42 - h * .15
        for i in range(-5, 6):
            x = (i + .5 * (h % 2)) * .155
            ok, p, n_, _ = o.ray_cast((x, -5, z), (0, 1, 0))
            if ok and n_.y < -.25:
                ball(tuple(p), .1, nen('vay', Base_Color=rgba(tron(kem, (.55, .28, .10), .25 + .5 * rd.random() if abs(i) < 3 else .8)), Roughness=.45)[0], (.8, .35, 1.15), (rad(-14), 0, 0), 20)
    for s in (-1, 1):
        for k in range(20):                # tia long quanh mat
            a = k * TAU / 20
            tube([be(o, s * .27 + r * math.cos(a), .12 + r * math.sin(a), -.004) for r in (.21, .3)], .016, nen('tia', Base_Color=(.62, .33, .12, 1), Roughness=.5)[0], lambda t: 1 - .7 * t, res=3)
        tube([be(o, s * .04, .3, -.02), be(o, s * .28, .47, -.03), be(o, s * .55, .62, -.02), (s * .68, -.02, .86)], .07, nen('may', Base_Color=(.12, .05, .025, 1), Roughness=.5)[0], lambda t: 1 - .7 * t)
    mat2(o, .27, .12, .205, (.98, .52, .02))
    mo = nen('mo', Base_Color=(.80, .42, .05, 1), Roughness=.2, Coat_Weight=.8)[0]
    y = be(o, 0, .02)[1]
    tube([(0, y + .04, .08), (0, y - .12, -.02), (0, y - .1, -.17)], .085, mo, lambda t: 1.05 - .85 * t)


def h_rua():
    x_, vg = (.20, .42, .14), (.80, .78, .36)
    mai = lathe(muot([(0, .5), (.35, .46), (.7, .28), (.92, .0), (.98, -.14), (.9, -.2), (0, -.2)], 6), da(rough=.25, sheen=0), (0, .42, -.1), 96, rot=(rad(62), 0, 0), sc=(1, 1, 1))
    at = mai.data.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(mai.data.vertices):
        at.data[i].color = (*tron((.30, .15, .04), (.10, .05, .02), noise.noise(v.co * 4) + .3), 1)
    def tren(x, z, d=0):
        ok, p, _, _ = mai.ray_cast(mai.matrix_world.inverted() @ Vector((x, -5, z)), mai.matrix_world.inverted().to_3x3() @ Vector((0, 1, 0)))
        q = mai.matrix_world @ p if ok else Vector((x, .3, z))
        return (q.x, q.y + d, q.z)
    bpy.context.view_layer.update()
    g = vang()
    for k in range(10):                    # o mai vien vang
        a = rad(18 + k * 36)
        tube([tren(.52 * math.cos(a), .0 + .52 * math.sin(a), -.01), tren(.72 * math.cos(a), .72 * math.sin(a), -.01), tren(.9 * math.cos(a), .88 * math.sin(a), -.01)], .022, g)
    for r in (.55, .9):
        tube([tren(r * math.cos(rad(a)), r * .98 * math.sin(rad(a)), -.01) for a in range(0, 361, 10)], .022, g)
    o = khoi([((0, -.35, .05), (.46, .44, .42)), ((0, -.42, -.16), (.4, .4, .26)), ((0, -.1, -.6), (.28, .3, .5))] + doi([((.24, -.55, .16), (.19, .16, .19)), ((.7, -.1, -.78), (.3, .24, .2), (0, rad(35), 0))]),
             lambda p: tron(x_, vg, max((-.17 - p.z) * 7 if p.y < -.3 and p.z > -.42 else 0, .9 * max(0, noise.noise(p * 7) - .25) * 3)), .018, rough=.28, sheen=0)
    mat2(o, .23, .16, .14, (.30, .16, .02))
    net(o, [(-.3, -.1), (-.16, -.18), (0, -.205), (.16, -.18), (.3, -.1)], .019, (.05, .10, .03))
    for s in (-1, 1):
        bong_(be(o, s * .045, .0, .008), .018, (.03, .07, .02), (.8, .6, 1.2))
    ma_hong(o, .35, -.03, .06, (.95, .45, .2))


def h_sen():
    def canh_(a, nga, L, rong, c0, c1, z0, cong):
        """canh sen long mang: huong a quanh truc, nga ra nga do"""
        N, M = 22, 12
        d = Vector((math.cos(a), math.sin(a), 0))
        n = Vector((-math.sin(a), math.cos(a), 0))
        v, ms = [], []
        for i in range(N + 1):
            t = i / N
            w = rong * math.sin(math.pi * min(1, t * .93 + .05) ** .82) ** .75
            g = nga * (1 - cong * (1 - t) ** 1.5)
            c = d * (.13 + L * t * math.sin(g)) + Vector((0, 0, z0 + L * t * math.cos(g)))
            for j in range(M + 1):
                s = j / M * 2 - 1
                v.append(c + n * w * s - d * (.55 * w * s * s) + Vector((0, 0, .25 * w * s * s)))
                ms.append(tron(tron(c0, c1, (t - .25) * 1.35), c1, abs(s) ** 3 * .5))
        f = [(i * (M + 1) + j, i * (M + 1) + j + 1, (i + 1) * (M + 1) + j + 1, (i + 1) * (M + 1) + j) for i in range(N) for j in range(M)]
        me = bpy.data.meshes.new('c')
        me.from_pydata([tuple(p) for p in v], [], f)
        o = add(me, m)
        at = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(ms):
            at.data[i].color = (*c, 1)
        s = o.modifiers.new('s', 'SOLIDIFY')
        s.thickness = .02
    m = da(rough=.35, sheen=.4, lan=.04)
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Subsurface Weight'].default_value = .35
    trg, hg, dam = (.98, .80, .78), (.93, .25, .42), (.80, .06, .24)
    la_s = ngoc((.01, .16, .07), (.05, .34, .16), 3, .04, .22)
    ball((0, .2, -.84), 1, la_s, (1.12, .8, .3))
    for k in range(9):
        a = rad(200 + k * 17.5)
        tube([(0, -.3, -.6), (.98 * math.cos(a), .2 + .7 * math.sin(a), -.72)], .014, vang(), lambda t: 1 - .6 * t)
    for sl, nga, L, rong, z0, ph, c1 in ((8, 72, .98, .38, -.52, 0, hg), (8, 52, 1.06, .38, -.5, .39, hg), (7, 33, 1.12, .37, -.46, 0, hg), (5, 16, 1.06, .33, -.42, .4, dam)):
        for i in range(sl):
            canh_(ph + i * TAU / sl - math.pi / 2, rad(nga), L, rong, trg, c1, z0, .45)
    lathe([(0, .2), (.18, .2), (.2, .16), (.13, -.1), (0, -.1)], ngoc((.55, .5, .1), (.85, .78, .25), 4, .1, .3), (0, 0, -.2), 48)


def h_den():
    ran = lambda a, z: 1 - .035 * (1 - abs(math.sin(a * 7)) ** .35)
    P = muot([(.34, -.6), (.62, -.5), (.86, -.24), (.94, .05), (.86, .34), (.62, .58), (.34, .68)], 5)
    lathe(P, lua((.55, .008, .004), (1.0, .32, .06), 1.1), gan=ran, N=192)
    g = vang()
    for k in range(14):
        a = k * TAU / 14
        tube([(r * math.cos(a) * .972, r * math.sin(a) * .972, z) for r, z in P], .016, g, smooth=False)
    quanden(-.6, .68, .36, go_((.1, .03, .012)))
    # dia giua: hoa mai vang
    c = (0, -1.0, .04)
    tam([(.36 * math.cos(i * TAU / 64), .04 + .36 * math.sin(i * TAU / 64)) for i in range(64)], .1, son((.30, .0, .01)), -.99, .02)
    vong((0, -1.0, .04), .36, .04, g)
    canhm = nen('mai', Base_Color=(1, .72, .05, 1), Roughness=.25, Coat_Weight=.8, Emission_Color=(1, .6, .02, 1), Emission_Strength=.35)[0]
    for k in range(5):
        a = math.pi / 2 + k * TAU / 5
        ball((.165 * math.cos(a), -1.02, .04 + .165 * math.sin(a)), .125, canhm, (1, .35, .92), (0, -a, 0))
    ball((0, -1.07, .04), .055, son((.5, .06, .01)))
    for k in range(10):
        a = k * TAU / 10
        ball((.09 * math.cos(a), -1.085, .04 + .09 * math.sin(a)), .016, g, seg=12)
    tube([(0, 0, .8), (0, 0, 1.3)], .03, g)
    for s in (-1, 0, 1):
        tua(s * .2, -.15, -.76, .4, n=40)


os.makedirs(OUT, exist_ok=True)
for ten in (NEN if TEN == 'het' else TEN.split(',')):
    canh()
    S.render.resolution_x = S.render.resolution_y = 256 if NHANH else 528
    S.camera.data.ortho_scale = {'trau': 2.95, 'tho': 2.8, 'vit': 2.72, 'voi': 2.72, 'rua': 2.6, 'sen': 2.6, 'den': 2.6, 'cu': 2.6}.get(ten, 2.42)   # anh cat tron: chua cho cho sung, tai
    S.camera.location = (0, -8, 1.0)
    S.camera.rotation_euler = (Vector((0, 0, -.02)) - S.camera.location).to_track_quat('-Z', 'Y').to_euler()
    S.camera.location.z += .08
    den_ = bpy.data.lights.new('mat', 'AREA')          # den mem truoc mat: anh nho van ro net mat
    den_.size, den_.energy, den_.color = 3, 120, (1, .95, .9)
    d = bpy.data.objects.new('mat', den_)
    C.objects.link(d)
    d.location = (.6, -6, 2)
    d.rotation_euler = (-d.location).to_track_quat('-Z', 'Y').to_euler()
    random.seed(sum(map(ord, ten)))
    globals()['h_' + ten]()
    S.render.filepath = f'{OUT}/{ten}.png'
    bpy.ops.render.render(write_still=True)
    print('HINH', ten, flush=True)
