# Hinh o sanh sau tro (vuontrai, caothe, leothap, vongquay, pokerdoi, baicao) va 8 hinh trai cay, ong vang trong Vuon Trai Ngot.
# python sauo.py <thu muc ra png> <thu muc anh la bai (sauo_la.js)> [ten,ten | het]   NHANH=.5 dung thu nho; LUONG=3 so luong CPU.
# Ten: trai/<k> (k theo VT_SYM) va <tro>/<lop>. Xuat webp vao du an: sauo_xuat.py. Trai cay dung mot lan, dung cho ca o sanh lan trong tro.
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Euler, Matrix
from mathutils import noise as mnoise
OUT, LA = sys.argv[1], sys.argv[2]; CHON = sys.argv[3] if len(sys.argv) > 3 else 'het'
NHANH = float(os.environ.get('NHANH', '1')); LUONG = int(os.environ.get('LUONG', '3'))
R = random.uniform; PI = math.pi
S = C = None

# ---------- canh, may quay, den: khung 6.4 x 6.4 (1 don vi = 100 px cua anh 640) tren mat XZ, may nhin theo +Y ----------
def moi(px=640, rong=6.4, trong=True, mau_troi=(.02, .015, .02), sang_troi=.6, mau=48):
    global S, C
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); C.objects.link(cam); S.camera = cam
    cd.lens = 100; cd.sensor_width = 36; cam.location = (0, -rong * 100 / 36, 0); cam.rotation_euler = (PI / 2, 0, 0)
    S.render.engine = 'CYCLES'; c = S.cycles; c.samples = mau; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True
    c.max_bounces = 8; c.sample_clamp_indirect = 6
    S.render.threads_mode = 'FIXED'; S.render.threads = LUONG
    S.render.resolution_x = S.render.resolution_y = int(px * NHANH)
    S.render.film_transparent = trong; S.view_settings.view_transform = 'Khronos PBR Neutral'
    S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA' if trong else 'RGB'
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (*mau_troi, 1); bg.inputs[1].default_value = sang_troi

def area(loc, e, size, col, to=(0, 0, 0)):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = e; l.color = col
    o = bpy.data.objects.new('l', l); C.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def den_studio(k=1.0, vien=(.45, .65, 1.0)):  # mot den chinh am tren trai, vien lanh phia sau, bu nhe phai
    area((-4.5, -5.5, 5), 520 * k, 2.2, (1, .93, .82))
    area((4.8, 2.5, 3), 420 * k, 1.4, vien)
    area((-5, 2.0, -.5), 130 * k, 1.5, (1, .55, .25))
    area((4, -6, -1.5), 90 * k, 4, (.95, .97, 1))
    area((0, -3, 6), 80 * k, .8, (1, .9, .7))

# ---------- vat lieu ----------
def mat(ten, col=(1, 1, 1), metal=0, rough=.4, **k):
    m = bpy.data.materials.new(ten); m.use_nodes = True; nt = m.node_tree
    b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    for a, v in k.items():
        b.inputs[a.replace('_', ' ')].default_value = v
    return m, b, nt

def M(col, metal=0, rough=.4, **k):
    return mat('m', col, metal, rough, **k)[0]

def phat(col, k):
    return mat('e', col, 0, .5, Emission_Color=(*col, 1), Emission_Strength=k)[0]

def nhieu(nt, scale, detail=6, vec='Object', keo=(1, 1, 1), meo=0.0):
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = keo
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Distortion'].default_value = meo
    nt.links.new(tc.outputs[vec], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]

def dai(nt, vao, stops):
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position, e[0].color = stops[0][0], (*stops[0][1], 1); e[1].position, e[1].color = stops[-1][0], (*stops[-1][1], 1)
    for p, c in stops[1:-1]:
        x = e.new(p); x.color = (*c, 1)
    nt.links.new(vao, r.inputs[0]); return r.outputs[0]

def go_noi(nt, b, h, manh=.3, sau=.05):
    bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = manh; bu.inputs['Distance'].default_value = sau
    nt.links.new(h, bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])

def vo(col_a, col_b, col_c=None, scale=1.6, rough=.22, hat=38, hat_noi=.25, keo=(1, 1, 1), sss=.0, coat=.6, meo=.4):
    # vo trai: loang hai ba mau, lo chan long nho, lop sap bong
    m, b, nt = mat('vo', col_a, 0, rough, Coat_Weight=coat, Coat_Roughness=.08)
    stops = [(.34, col_a), (.52, col_b), (.70, col_c or col_b)]
    nt.links.new(dai(nt, nhieu(nt, scale, 9, keo=keo, meo=meo), stops), b.inputs['Base Color'])
    go_noi(nt, b, nhieu(nt, hat, 2), hat_noi, .03)
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Scale'].default_value = .12
    return m

def vang(rough=.2, col=(.85, .52, .14), xin=True):  # vang co: go sang, khe toi
    m, b, nt = mat('vang', col, 1, rough)
    if xin:
        nt.links.new(dai(nt, nhieu(nt, 2.2, 10), [(.30, tuple(c * .38 for c in col)), (.62, col)]), b.inputs['Base Color'])
        go_noi(nt, b, nhieu(nt, 14, 4), .12, .03)
    return m

def son(col, rough=.16):  # son mai
    return M(col, 0, rough, Coat_Weight=1, Coat_Roughness=.04)

def go(col=(.16, .06, .02), rough=.35):
    m, b, nt = mat('go', col, 0, rough, Coat_Weight=.6, Coat_Roughness=.12)
    n = nhieu(nt, 3, 9, keo=(.35, 4, 4), meo=.8)
    nt.links.new(dai(nt, n, [(.38, tuple(c * .3 for c in col)), (.62, col)]), b.inputs['Base Color']); go_noi(nt, b, n, .3, .04); return m

def da(col, scale=2.5):
    m, b, nt = mat('da', col, 0, .75)
    n = nhieu(nt, scale, 12, meo=.3)
    nt.links.new(dai(nt, n, [(.34, tuple(c * .35 for c in col)), (.66, col)]), b.inputs['Base Color']); go_noi(nt, b, n, .9, .14); return m

# ---------- khoi ----------
def them(me, m=None, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), cha=None, ten='o'):
    o = bpy.data.objects.new(ten, me); C.objects.link(o); o.location = loc; o.rotation_euler = rot
    o.scale = (sc, sc, sc) if not hasattr(sc, '__len__') else sc
    if m and not me.materials:
        me.materials.append(m)
    if cha:
        o.parent = cha
    return o

def nhom(loc=(0, 0, 0), rot=(0, 0, 0), sc=1.0):
    o = bpy.data.objects.new('g', None); C.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = (sc,) * 3; return o

def luoi_me(v, f, muot=True):
    me = bpy.data.meshes.new('me'); me.from_pydata([tuple(p) for p in v], [], f)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if muot:
        for p in me.polygons:
            p.use_smooth = True
    return me

def mat_xoay(ham, nu=96, nv=64):  # mat kin tham so: ham(u 0..2pi, v 0..1) -> (x, y, z)
    v = [ham(2 * PI * i / nu, j / nv) for j in range(nv + 1) for i in range(nu)]
    f = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv) for i in range(nu)]
    return luoi_me(v, f)

def tien(prof, nu=96):  # tien tron theo bien dang [(r, z)]
    n = len(prof) - 1
    return mat_xoay(lambda u, t: (prof[round(t * n)][0] * math.cos(u), prof[round(t * n)][0] * math.sin(u), prof[round(t * n)][1]), nu, n)

def ong(pts, rad, m, cha=None, doan=10):  # ong theo duong diem, ban kinh tung diem
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 5; cu.use_fill_caps = True; cu.resolution_u = doan
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for p, q, r in zip(sp.bezier_points, pts, rad):
        p.co = q; p.radius = r; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('c', cu); C.objects.link(o); cu.materials.append(m)
    if cha:
        o.parent = cha
    return o

def cau(r, loc, m, sc=(1, 1, 1), cha=None, seg=48, rot=(0, 0, 0)):
    me = mat_xoay(lambda u, t: (r * math.sin(PI * t) * math.cos(u), r * math.sin(PI * t) * math.sin(u), -r * math.cos(PI * t)), seg, seg // 2)
    return them(me, m, loc, rot, sc, cha)

def vat_canh(o, w, s=3):
    x = o.modifiers.new('b', 'BEVEL'); x.width = w; x.segments = s; x.limit_method = 'ANGLE'; x.angle_limit = .6; return o

def hop(size, loc, m, rot=(0, 0, 0), b=.04, cha=None):
    sx, sy, sz = (s / 2 for s in size)
    v = [(x, y, z) for x in (-sx, sx) for y in (-sy, sy) for z in (-sz, sz)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return vat_canh(them(luoi_me(v, f, False), m, loc, rot, cha=cha), b)

def tam(P, day, m, loc=(0, 0, 0), rot=(0, 0, 0), vat=.04, cha=None):  # tam phang trong mat XZ theo duong vien P, day theo Y
    n = len(P)
    v = [(x, -day / 2, z) for x, z in P] + [(x, day / 2, z) for x, z in P]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    o = them(luoi_me(v, f, False), m, loc, rot, cha=cha)
    return vat_canh(o, vat) if vat else o

def xuyen(R_, r, m, loc=(0, 0, 0), rot=(PI / 2, 0, 0), cha=None):
    me = mat_xoay(lambda u, t: ((R_ + r * math.cos(2 * PI * t)) * math.cos(u), (R_ + r * math.cos(2 * PI * t)) * math.sin(u), r * math.sin(2 * PI * t)), 160, 20)
    return them(me, m, loc, rot, cha=cha)

def chu(txt, size, m, loc, dun=.05, font='C:/Windows/Fonts/timesbd.ttf', cha=None):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = txt; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = dun; cu.bevel_depth = size * .016
    if not os.path.exists(font):  # may Linux: Liberation cung be rong chu voi Arial, Times
        font = '/usr/share/fonts/truetype/liberation/Liberation' + ('Sans' if 'arial' in font else 'Serif') + '-Bold.ttf'
    if os.path.exists(font):
        cu.font = bpy.data.fonts.load(font)
    o = bpy.data.objects.new('t', cu); C.objects.link(o); o.location = loc; o.rotation_euler = (PI / 2, 0, 0); cu.materials.append(m)
    if cha:
        o.parent = cha
    return o

def la_cay(goc, dai_, rong_, m, rot, cha=None, cong=.25, gan=True):  # la: phien hinh giao, gap doc gan, cong nhe
    def p(s, t):  # s doc la 0..1, t ngang -1..1
        w = rong_ * math.sin(PI * min(1, s ** .8)) ** .85 * (1 - .25 * s)
        return (s * dai_, -abs(t) * w * .35 + math.sin(s * 9 + t * 3) * .012 * abs(t), t * w - cong * dai_ * s * s * .5)
    n, k = 28, 8
    v = [p(i / n, j / k) for i in range(n + 1) for j in range(-k, k + 1)]
    q = 2 * k + 1
    f = [(i * q + j, (i + 1) * q + j, (i + 1) * q + j + 1, i * q + j + 1) for i in range(n) for j in range(q - 1)]
    o = them(luoi_me(v, f), m, goc, rot, cha=cha)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02; s.offset = 0
    if gan:
        g = ong([p(i / 8, 0) for i in range(9)], [.022 * (1 - i / 9) + .004 for i in range(9)], M((.16, .24, .04), 0, .35), cha=None)
        g.parent = o; g.location = (0, -.015, 0)
    return o

def mat_la(col=(.012, .12, .02)):
    return vo(tuple(c * .5 for c in col), col, (col[0] * 5, col[1] * 2.2, col[2]), scale=1.8, rough=.3, hat=14, hat_noi=.5, coat=.35)

# ====================== TRAI CAY (ban kinh khoang 1, tam o goc) ======================
def t_man(g):  # man do (roi): hinh chuong bong, day loe co num
    prof = [(0, -.80), (.20, -.74), (.34, -.84), (.62, -.96), (.86, -.82), (.93, -.52), (.84, -.14), (.62, .22), (.50, .52), (.40, .78), (.22, .92), (0, .96)]
    def ham(u, t):
        x = t * (len(prof) - 1); i = min(int(x), len(prof) - 2); a = x - i
        p0, p1, p2, p3 = (Vector(prof[max(0, min(len(prof) - 1, i + d))]) for d in (-1, 0, 1, 2))
        r, z = .5 * ((2 * p1) + (-p0 + p2) * a + (2 * p0 - 5 * p1 + 4 * p2 - p3) * a * a + (-p0 + 3 * p1 - 3 * p2 + p3) * a ** 3)
        r = max(0, r) * (1 + .035 * math.cos(4 * u) * max(0, -z))
        return (r * math.cos(u), r * math.sin(u), z)
    them(mat_xoay(ham, 96, 88), vo((.16, .002, .006), (.55, .008, .015), (.85, .09, .05), scale=1.3, rough=.13, hat=55, hat_noi=.08, keo=(3, 3, .5), sss=.2, coat=1), cha=g)
    la = M((.10, .13, .02), 0, .5)
    for i in range(4):
        a = i * PI / 2 + .7
        ong([(0, 0, -.80), (.14 * math.cos(a), .14 * math.sin(a), -.90), (.20 * math.cos(a), .20 * math.sin(a), -1.02)], [.07, .055, .012], la, cha=g)
    ong([(0, 0, .92), (.03, 0, 1.08), (.14, -.02, 1.20)], [.055, .045, .04], go((.22, .12, .03), .6), cha=g)
    la_cay((.06, 0, 1.08), .95, .30, mat_la(), (0, -.18, 0), cha=g)

def t_chom(g):  # chom chom: qua do, rau mem cong dau xanh
    random.seed(11)
    cau(.66, (0, 0, 0), vo((.25, .004, .003), (.55, .015, .008), (.72, .10, .02), scale=2.2, rough=.4, hat=9, hat_noi=1), sc=(1, 1, 1.05), cha=g)
    goc_m, ngon = M((.62, .03, .012), 0, .35, Coat_Weight=.4), vo((.30, .42, .02), (.55, .55, .03), (.72, .30, .02), scale=3, rough=.35, hat=20, coat=.4)
    n = 190
    for i in range(n):
        z = 1 - 2 * (i + .5) / n; a = i * 2.39996; r = math.sqrt(1 - z * z)
        d = Vector((r * math.cos(a), r * math.sin(a), z)); ngang = d.orthogonal().normalized(); ngang.rotate(Matrix.Rotation(R(0, 6.3), 3, d))
        dai_ = R(.34, .50); p0 = d * .63; p1 = d * (.63 + dai_ * .55) + ngang * dai_ * .18; p2 = d * (.63 + dai_ * .85) + ngang * dai_ * .55
        ong([p0, p1], [.055, .026], goc_m, cha=g, doan=5); ong([p1, p2, p2 + (ngang * .08 - d * .02)], [.026, .017, .006], ngon, cha=g, doan=5)

def t_khe(g):  # khe vang: lat khe cat ngang hinh sao, long trong, phia sau la nua qua
    def sao(k, ngoai=1.08, trong_=.46, n=120):
        P = []
        for i in range(n):
            a = 2 * PI * i / n + PI / 2
            t = abs(((i / n * 5) % 1) - 0) ; t = min(t, 1 - t) * 2  # 0 o dinh canh, 1 o ke
            r = trong_ + (ngoai - trong_) * (1 - t) ** 1.55
            if t < .12: r = ngoai - (t / .12) ** 2 * (ngoai - (trong_ + (ngoai - trong_) * .88 ** 1.55))
            P.append((k * r * math.cos(a), k * r * math.sin(a)))
        return P
    vo_ = vo((.55, .30, .006), (.85, .55, .01), (.95, .72, .03), scale=1.6, rough=.16, hat=40, hat_noi=.15, sss=.3, coat=1)
    thit = vo((.90, .62, .03), (.95, .76, .08), (1, .86, .22), scale=5, rough=.12, hat=16, hat_noi=.5, sss=.4, coat=1)
    nhot = M((.97, .88, .35), 0, .1, Coat_Weight=1, Emission_Color=(.9, .65, .05, 1), Emission_Strength=.12)
    tam(sao(1.0), .34, vo_, rot=(0, 0, 0), vat=.09, cha=g)
    tam(sao(.90), .05, thit, loc=(0, -.175, 0), vat=.02, cha=g)
    for i in range(5):
        a = 2 * PI * i / 5 + PI / 2; d = Vector((math.cos(a), 0, math.sin(a)))
        ong([d * .06 + Vector((0, -.215, 0)), d * .52 + Vector((0, -.205, 0)), d * .93 + Vector((0, -.19, 0))], [.042, .030, .004], nhot, cha=g)
        b = a + PI / 5; e = Vector((math.cos(b), 0, math.sin(b)))
        cau(.075, e * .22 + Vector((0, -.20, 0)), son((.20, .09, .015), .1), sc=(1.6, .5, .7), cha=g, rot=(0, -b, 0))
    cau(.11, (0, -.20, 0), nhot, sc=(1, .4, 1), cha=g)

def t_mang(g):  # mang cut: tim sam, bon dai day, cuong
    vo_ = vo((.020, .002, .030), (.085, .006, .085), (.22, .02, .09), scale=1.9, rough=.22, hat=24, hat_noi=.35, coat=.8)
    them(mat_xoay(lambda u, t: (.90 * math.sin(PI * t) ** .92 * math.cos(u), .90 * math.sin(PI * t) ** .92 * math.sin(u), -.80 * math.cos(PI * t)), 96, 56), vo_, (0, 0, -.12), cha=g)
    dai_m = vo((.035, .09, .008), (.12, .22, .02), (.30, .22, .04), scale=3, rough=.42, hat=18, hat_noi=.5, coat=.3)
    for i in range(4):
        a = i * PI / 2 + PI / 4; c, s = math.cos(a), math.sin(a)
        def ham(u, t, c=c, s=s):
            ban = .05 + .48 * math.sin(PI * min(1, t * .80 + .10)) ** .8 * (1 - t ** 5)
            r = .06 + t * .78; z = .66 + .10 * math.sin(PI * t * .9) - .20 * t * t
            ngang = ban * math.cos(u); cao = .075 * math.sin(u) * (1 - .5 * t) + .14 * (ngang / .5) ** 2
            return (c * r - s * ngang, s * r + c * ngang, z + cao)
        them(mat_xoay(ham, 40, 30), dai_m, cha=g)
    ong([(0, 0, .70), (-.02, 0, .95), (.08, 0, 1.14)], [.16, .09, .10], go((.20, .15, .04), .65), cha=g)

def t_thanh(g):  # thanh long: than hong, tai cong dau xanh
    them(mat_xoay(lambda u, t: (.68 * math.sin(PI * t) ** .9 * math.cos(u), .68 * math.sin(PI * t) ** .9 * math.sin(u), -.95 * math.cos(PI * t)), 96, 64),
         vo((.45, .004, .09), (.75, .012, .17), (.85, .08, .25), scale=2, rough=.24, hat=30, hat_noi=.2, sss=.15, coat=.8), cha=g)
    tai = mat('tai', (.6, .02, .15), 0, .28, Coat_Weight=.7)
    m, b, nt = tai
    tc = nt.nodes.new('ShaderNodeTexCoord'); tach = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['UV'], tach.inputs[0])
    nt.links.new(dai(nt, tach.outputs[0], [(.30, (.68, .008, .14)), (.55, (.55, .20, .05)), (.80, (.12, .38, .015))]), b.inputs['Base Color'])
    random.seed(5)
    for hang, (t, so) in enumerate(((.16, 5), (.34, 6), (.52, 6), (.70, 5), (.85, 4), (.95, 3))):
        for i in range(so):
            u = 2 * PI * i / so + hang * .55 + R(-.12, .12)
            r = .68 * math.sin(PI * t) ** .9; z = -.95 * math.cos(PI * t)
            p0 = Vector((r * math.cos(u), r * math.sin(u), z)); ra = Vector((math.cos(u), math.sin(u), 0)); ngang = Vector((-math.sin(u), math.cos(u), 0))
            L = R(.42, .60) * (1.25 if t > .8 else 1); bw = .25 * (.7 if t > .9 else 1)
            P = lambda s: p0 + ra * (-.03 + L * (.45 * s + .25 * s * s * s)) + Vector((0, 0, L * (.95 * s - .10 * s * s)))
            n, k = 18, 6
            v = [P(j / n) + ngang * (w / k) * bw * (1 - (j / n) ** 1.6) + ra * (abs(w / k) * .07 * (1 - j / n) - .02) for j in range(n + 1) for w in range(-k, k + 1)]
            q = 2 * k + 1
            me = luoi_me(v, [(j * q + w, (j + 1) * q + w, (j + 1) * q + w + 1, j * q + w + 1) for j in range(n) for w in range(q - 1)])
            uv = me.uv_layers.new()
            for lp in me.loops:
                co = me.vertices[lp.vertex_index].co; uv.data[lp.index].uv = (min(1, max(0, (co - p0).length / (L * 1.05))), 0)
            o = them(me, m, cha=g); so_ = o.modifiers.new('s', 'SOLIDIFY'); so_.thickness = .035; so_.offset = 0
    for i in range(5):
        a = i * 1.26
        ong([(0, 0, .9), (.07 * math.cos(a), .07 * math.sin(a), 1.12), (.20 * math.cos(a), .20 * math.sin(a), 1.30)], [.06, .035, .006], M((.20, .30, .02), 0, .4), cha=g)

def t_xoai(g):  # xoai chin: hinh than cong, ma ung do
    def ham(u, t):
        z = -math.cos(PI * t); k = math.sin(PI * t) ** .92
        rx = .80 * k * (1 + .14 * z); ry = .58 * k
        x = rx * math.cos(u) + .24 * (z * z - .45) * -1 + .10 * z
        duoi = max(0, -z - .55)
        return (x - .35 * duoi ** 2, ry * math.sin(u), z * .98)
    them(mat_xoay(ham, 112, 80), vo((.95, .42, .008), (1, .58, .012), (.72, .08, .006), scale=1.1, rough=.24, hat=42, hat_noi=.12, sss=.2, coat=.6, meo=.2), cha=g)
    ong([(.04, 0, .94), (.07, 0, 1.10), (.17, -.02, 1.20)], [.075, .06, .055], go((.24, .14, .03), .6), cha=g)
    la_cay((.10, .02, 1.10), 1.05, .30, mat_la(), (0, -.05, .25), cha=g, cong=.55)

def t_dua(g):  # dua hau: mot mieng tam giac ruot do, vo soc
    def cung(r, n=48, a0=-145, a1=-35, tam_=(0, .78)):
        return [(tam_[0] + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), tam_[1] + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    ruot = vo((.55, .003, .008), (.80, .012, .018), (.90, .06, .05), scale=6, rough=.3, hat=16, hat_noi=.9, sss=.2, coat=.7)
    vo_xanh = vo((.004, .035, .004), (.02, .14, .01), (.16, .34, .03), scale=2.2, rough=.2, hat=30, keo=(5, 1, .6), coat=.8, meo=1.5)
    trang_ = vo((.62, .74, .32), (.86, .86, .58), (.95, .90, .70), scale=4, rough=.35, hat=22)
    tam([(0, .80)] + cung(1.50), .55, ruot, vat=.03, cha=g)
    tam(cung(1.66) + cung(1.50)[::-1], .57, trang_, vat=.015, cha=g)
    tam(cung(1.86) + cung(1.66)[::-1], .60, vo_xanh, vat=.05, cha=g)
    hat = son((.012, .004, .003), .08)
    for x, z in ((-.50, -.28), (-.17, -.40), (.18, -.40), (.51, -.28), (-.27, .05), (.08, -.02), (.34, .12), (-.05, .36)):
        cau(.078, (x, -.29, z), hat, sc=(.72, .4, 1.25), cha=g, rot=(0, math.atan2(x, .9 - z) * -1, 0))

def t_ong(g, the=True):  # ong vang: tuong ong bang vang va men den, canh pha le, mat nho
    vg = vang(.18, (.95, .60, .12)); men = son((.010, .007, .006), .12)
    def bung(u, t):
        z = -math.cos(PI * t); k = math.sin(PI * t) ** .85
        r = .52 * k * (1 + .06 * abs(math.sin(z * 9)))
        return (r * math.cos(u), r * math.sin(u), z * .72)
    than = nhom((0, 0, -.22), (0, math.radians(14), 0)); than.parent = g
    them(mat_xoay(bung, 96, 72), vg, cha=than)
    for z, r in ((-.34, .485), (-.02, .545), (.30, .515)):
        xuyen(r, .085, men, (0, 0, z), (0, 0, 0), cha=than)
    ong([(0, 0, -.68), (0, 0, -.88), (.03, 0, -1.04)], [.07, .035, .004], men, cha=than)
    cau(.43, (0, 0, .80), vg, sc=(1.05, .95, .9), cha=than)      # nguc
    cau(.32, (0, -.05, 1.24), men, sc=(1.08, .92, .88), cha=than)  # dau
    for s in (-1, 1):
        cau(.115, (s * .25, -.27, 1.26), M((.09, .015, .002), .6, .05, Coat_Weight=1), sc=(.8, .7, 1.2), cha=than, rot=(0, s * -.4, 0))
        ong([(s * .12, -.1, 1.45), (s * .34, -.14, 1.74), (s * .62, -.2, 1.76)], [.028, .024, .022], vg, cha=than)
        cau(.055, (s * .63, -.2, 1.76), vg, cha=than)
        for k, z in enumerate((.72, .40, .08)):
            ong([(s * .40, -.12, z), (s * (.74 + .06 * k), -.18, z - .04 - .06 * k), (s * (.80 + .09 * k), -.16, z - .34 - .08 * k)], [.042, .030, .010], vg, cha=than)
    thuy = mat('canh', (.75, .90, 1), 0, .04, Alpha=.55, Coat_Weight=1, Emission_Color=(.35, .60, .85, 1), Emission_Strength=.22)[0]
    for s in (-1, 1):
        for L, w, goc, z in ((1.42, .40, 34, .86), (1.00, .27, -8, .66)):
            a = math.radians(goc); vien = []
            for i in range(48):
                t = 2 * PI * i / 48; x = L / 2 * (1 - math.cos(t)); y = w * math.sin(t) * (.55 + .45 * (x / L))
                vien.append((s * (.18 + x * math.cos(a) - y * math.sin(a)), z + x * math.sin(a) + y * math.cos(a)))
            tam(vien, .015, thuy, loc=(0, .22, 0), vat=0, cha=g)
            ong([(x, .21, zz) for x, zz in vien + vien[:1]], [.018] * 49, vg, cha=g)
            for lech in (-.25, .1, .45):
                p = [vien[0], ((vien[0][0] + vien[24][0]) / 2 + s * .02, (vien[0][1] + vien[24][1]) / 2 + lech * w), (vien[24][0] * .93 + vien[0][0] * .07, vien[24][1] * .93 + vien[0][1] * .07 + lech * w * .35)]
                ong([(x, .205, zz) for x, zz in p], [.012, .009, .004], vg, cha=g)

def the_thay(g, z=-1.04, w=1.9):
    tam(bo(w / 2, .27, .12), .16, son((.36, .004, .03)), loc=(0, -.72, z), vat=.04, cha=g)
    vien = [(x, -.815, zz + z) for x, zz in bo(w / 2 - .02, .25, .11)]
    ong(vien + vien[:1], [.032] * (len(vien) + 1), vang(.22), cha=g, doan=2)
    chu('THAY', .42, vang(.2, (1, .72, .24), False), (0, -.83, z - .01), .03, cha=g)

def bo(w, h, r, n=8):
    return [(sx * (w - r) + r * math.cos(a), sz * (h - r) + r * math.sin(a)) for sx, sz, q in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270))
            for a in (math.radians(q + 90 * i / n) for i in range(n + 1))]

# ten: (ham, goc nghieng (x,y,z) do, ti le, lech z)
TRAI = {'man': (t_man, (8, 14, 0), 1.08, -.08), 'chom': (t_chom, (14, 10, 0), 1.08, 0), 'khe': (t_khe, (-10, 8, 18), 1.22, 0),
        'mang': (t_mang, (24, -8, 10), 1.20, -.10), 'thanh': (t_thanh, (10, 26, 0), 1.05, -.12), 'xoai': (t_xoai, (6, 22, -12), 1.10, -.10),
        'dua': (t_dua, (10, -10, -16), 1.20, -.02), 'ong': (t_ong, (0, 0, 0), .80, .14)}

def trai(k, loc=(0, 0, 0), s=1.0, xoay=0.0, the=False):
    ham, goc, tl, dz = TRAI[k]
    g = nhom(loc, (math.radians(goc[0]), math.radians(goc[1] + xoay), math.radians(goc[2])), s * tl)
    g.location.z += dz * s
    ham(g)
    if the:
        t = nhom(loc, sc=s); the_thay(t)
    return g

def v_trai(k):
    moi(576, 3.28, mau=64); den_studio(1.0); trai(k, the=(k == 'ong'))

# ====================== LA BAI (bo dang dung: bnLa, lung va J Q K cua longho_bai.py) ======================
def anh_nut(nt, f, b):
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f); t.extension = 'EXTEND'
    nt.links.new(t.outputs[0], b.inputs['Base Color']); nt.links.new(t.outputs[0], b.inputs['Emission Color']); return t

def la_bai(ten, loc, s=1.0, rot=(0, 0, 0), cong=.05, vien=None):  # la 63x88, cao 2.8*s
    W, H, RD = 2.0, 2.8, .14
    m, b, nt = mat('la', rough=.38, Coat_Weight=.3, Coat_Roughness=.15, Emission_Strength=.14); anh_nut(nt, os.path.join(LA, ten + '.png'), b)
    g = nhom(loc, rot, s)
    ys = sorted({-H / 2 + H * j / 24 for j in range(25)} | {k * (H / 2 - RD + RD * math.sin(a * PI / 16)) for a in range(9) for k in (-1, 1)})
    v, uv, f = [], [], []; nx = 24
    for y in ys:
        q = abs(y) - (H / 2 - RD); hw = W / 2 - (RD - math.sqrt(max(0, RD ** 2 - q * q)) if q > 0 else 0)
        for i in range(nx + 1):
            x = -hw + 2 * hw * i / nx; v.append((x, -cong * (x * x * .5 + y * y * .22) * 1.0, y)); uv.append((x / W + .5, y / H + .5))
    for j in range(len(ys) - 1):
        for i in range(nx):
            a = j * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1))
    me = bpy.data.meshes.new('la'); me.from_pydata(v, [], f); u = me.uv_layers.new()
    for lp in me.loops:
        u.data[lp.index].uv = uv[lp.vertex_index]
    for p in me.polygons:
        p.use_smooth = True
    o = them(me, m, cha=g)
    so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .06; so.offset = 0
    o.data.materials.append(vang(.25, (.80, .62, .28), False)); so.material_offset_rim = 1
    if vien:
        P = [(x, -cong * (x * x * .5 + z * z * .22) - .03, z) for x, z in bo(W / 2 + .015, H / 2 + .015, RD)]
        ong(P + P[:1], [.04] * (len(P) + 1), phat(vien, 3.5), cha=g, doan=2)
    return g

def den_bai():
    area((-4, -6, 4.5), 330, 2.5, (1, .95, .86)); area((4.5, -1, 2), 160, 1.5, (.55, .7, 1)); area((-4.5, 1.5, -1), 120, 1.5, (1, .6, .3)); area((2, -7, -2), 60, 5, (1, 1, 1))

def px(x, y, d=0.0):  # toa do anh 640 -> the gioi
    return Vector(((x - 320) / 100, d, (320 - y) / 100))

def v_la(ten, x, y, cao, goc, nghieng=14, vien=None, d=0.0):
    moi(mau=48); den_bai()
    la_bai(ten, px(x, y, d), cao / 280, (math.radians(-5), math.radians(goc), math.radians(nghieng)), vien=vien)

# ====================== DO VAT CUA CAC O ======================
def dong_xu(loc, r, rot, vg=None):
    vg = vg or vang(.2)
    g = nhom(loc, rot, r)
    them(tien([(0, -.11), (.80, -.11), (.84, -.15), (.99, -.15), (1.0, -.11), (1.0, .11), (.99, .15), (.84, .15), (.80, .11), (0, .11)], 72), vg, cha=g).data.polygons.foreach_set('use_smooth', [False] * 648)
    for z in (-.13, .13):
        P = [(0, z)]
        xuyen(.60, .045, vg, (0, 0, z * .92), (0, 0, 0), cha=g)
        hop((.34, .34, .06), (0, 0, z * .9), vg, b=.015, cha=g)
        for i in range(24):
            a = i * PI / 12; cau(.035, (.71 * math.cos(a), .71 * math.sin(a), z * .85), vg, cha=g, seg=10)
    return g

def vuong_mien(loc, s, vg, ngoc):
    g = nhom(loc, sc=s)
    P = [(-1, -.45), (-1.18, .55), (-.60, .10), (-.34, .78), (0, .18), (.34, .78), (.60, .10), (1.18, .55), (1, -.45)]
    tam(P, .22, vg, vat=.05, cha=g)
    hop((2.15, .34, .28), (0, 0, -.55), vg, b=.07, cha=g)
    for x, z in ((-1.18, .62), (-.34, .86), (.34, .86), (1.18, .62)):
        cau(.13, (x, 0, z), vg, cha=g, seg=24)
    cau(.19, (0, -.14, -.05), ngoc, sc=(.85, .5, 1.2), cha=g, seg=16)
    for x in (-.62, 0, .62):
        cau(.10, (x, -.18, -.55), ngoc, cha=g, seg=12)
    return g

def ngoc_m(col):
    return M(col, 0, .02, Coat_Weight=1, IOR=2.2, Emission_Color=(*col, 1), Emission_Strength=.35)

def v_the():
    moi(mau=56); den_studio(.9)
    g = nhom(px(320, 290), (math.radians(-8), math.radians(-9), math.radians(14)))
    vg = vang(.2)
    tam(bo(1.90, 2.05, .28), .24, son((.030, .004, .05)), cha=g, vat=.08)
    P = [(x, -.14, z) for x, z in bo(1.86, 2.01, .26)]; ong(P + P[:1], [.11] * (len(P) + 1), vg, cha=g, doan=2)
    P = [(x, -.14, z) for x, z in bo(1.62, 1.77, .16)]; ong(P + P[:1], [.035] * (len(P) + 1), vg, cha=g, doan=2)
    chu('OMEGA', .46, M((1, .78, .32), .4, .3, Emission_Color=(1, .68, .2, 1), Emission_Strength=.6), (0, -.16, 1.42), .03, cha=g)
    ng = ngoc_m((.60, .004, .02))
    for x in (-1.0, 0, 1.0):
        vuong_mien((x, -.20, .60), .40, vg, ng).parent = g
    # o cao: khung vang, ruot kem vang co da quy, phu bac in chu CAO, mot vet cao zic zac va dong xu dang cao
    zg = -1.02
    tam(bo(1.46, .72, .12), .06, M((1, .70, .20), .7, .3, Emission_Color=(1, .62, .12, 1), Emission_Strength=.45), loc=(0, -.13, zg), vat=.015, cha=g)
    do_ = ngoc_m((.75, .004, .03))
    for i in range(5):
        cau(.20, (-1.04 + i * .52, -.17, zg - (.20 if i % 2 else -.10)), do_, sc=(.85, .35, 1.15), cha=g, seg=6)
    m, b, nt = mat('bac', (.6, .62, .68), 1, .36)
    go_noi(nt, b, nhieu(nt, 22, 4), .35, .02)
    nt.links.new(dai(nt, nhieu(nt, 2.0, 8), [(.35, (.48, .49, .55)), (.65, (.86, .87, .92))]), b.inputs['Base Color'])
    vet = [(1.20, .50), (-.05, .24), (1.10, .02), (.02, -.30), (.78, -.40)]   # (x, z so voi tam o)
    def cach(x, z):
        d = 9
        for (x0, z0), (x1, z1) in zip(vet, vet[1:]):
            vx, vz = x1 - x0, z1 - z0; t = max(0, min(1, ((x - x0) * vx + (z - z0) * vz) / (vx * vx + vz * vz)))
            d = min(d, math.hypot(x - x0 - t * vx, z - z0 - t * vz))
        return d
    nx, nz, w, h = 220, 108, 2.84, 1.36
    v = [(-w / 2 + w * i / nx, 0, -h / 2 + h * j / nz) for j in range(nz + 1) for i in range(nx + 1)]
    f = []
    for j in range(nz):
        for i in range(nx):
            x, z = -w / 2 + w * (i + .5) / nx, -h / 2 + h * (j + .5) / nz
            if cach(x, z) > .185 + .07 * mnoise.noise(Vector((x * 9, z * 9, 0))):
                k = j * (nx + 1) + i; f.append((k, k + 1, k + nx + 2, k + nx + 1))
    o = them(luoi_me(v, f), m, (0, -.235, zg), cha=g); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .045; so.offset = 0
    chu('CÀO', .62, son((.06, .004, .09), .25), (-.78, -.27, zg), .012, font='C:/Windows/Fonts/arialbd.ttf', cha=g)
    P = [(x, -.20, z + zg) for x, z in bo(1.46, .72, .12)]; ong(P + P[:1], [.055] * (len(P) + 1), vg, cha=g, doan=2)
    bot = M((.9, .92, .98), .6, .3, Emission_Color=(.75, .78, .85, 1), Emission_Strength=.25); random.seed(3)
    for i in range(110):
        x0, z0 = vet[-1]
        x, z = x0 + R(-.8, .4), z0 + R(-.3, .1) + zg
        cau(R(.014, .048), (x, -.30 - R(0, .12), z), bot, sc=(1.4, .5, .7), cha=g, seg=6, rot=(0, R(0, PI), 0))
    dong_xu((vet[-1][0] - .02, -.62, zg + vet[-1][1] - .16), .50, (math.radians(62), math.radians(12), math.radians(-24)), vang(.2, (.95, .66, .18))).parent = g

def v_xu():
    moi(mau=48); den_studio(1.0); vg = vang(.18)
    for x, y, r, rot in ((104, 440, .62, (62, 0, 28)), (548, 410, .50, (70, 0, -36)), (522, 140, .40, (55, 30, 15))):
        dong_xu(px(x, y, -.3), r, tuple(math.radians(a) for a in rot), vg)

def v_cay():  # canh cay vat ngang tren dinh, la day va vai bong hoa nho
    moi(mau=40); den_studio(1.1, (.6, 1, .7)); random.seed(8)
    vo_ = da((.16, .08, .03), 6)
    canh = [px(-40, 62), px(110, 36, -.1), px(260, 70), px(420, 38, .1), px(560, 66), px(690, 30)]
    ong(canh, [.20, .17, .14, .12, .10, .08], vo_)
    ms = [mat_la((.010, .10, .018)), mat_la((.03, .17, .02)), mat_la((.008, .07, .025))]
    for x, y, goc in ((40, 66, -96), (86, 46, -40), (150, 46, -118), (214, 62, -62), (268, 70, -100), (330, 52, -20), (382, 46, -112), (452, 46, -72), (520, 62, -126), (566, 64, -56), (622, 50, -100),
                      (60, 40, 55), (230, 52, 62), (360, 44, 120), (486, 40, 48), (600, 40, 130)):
        a = math.radians(goc + R(-9, 9)); d = R(-.45, .15)
        o = la_cay(px(x, y, d), R(1.05, 1.5) if goc < 0 else R(.6, .85), R(.30, .42), random.choice(ms), (0, -a, 0), cong=R(.05, .3))
        o.rotation_mode = 'XYZ'; o.rotation_euler = (Euler((0, -a, 0)).to_matrix() @ Euler((math.radians(R(-35, 35)), 0, 0)).to_matrix()).to_euler()

def v_cum():  # cum trai cho o sanh, dung chung mo hinh voi trong tro
    moi(mau=48); den_studio(1.15)
    trai('thanh', px(165, 300, .6), 1.02, -34)
    trai('dua', px(465, 380, .5), .95, 6)
    trai('xoai', px(322, 262, 0), 1.36, -4)
    trai('mang', px(478, 468, -.9), .66, 0)
    trai('chom', px(150, 452, -.9), .72, 0)
    trai('man', px(292, 448, -1.1), .60, -30)

def v_bee():
    moi(mau=56); den_studio(2.0); trai('ong', px(488, 160), .68, -18)

def v_thap():
    moi(mau=48); den_studio(.8, (.35, .5, 1)); area((3.5, -3, -1), 120, 1.0, (1, .45, .12))
    g = nhom(px(320, 320), (0, 0, 0))
    da_ = [da((.30, .21, .15), 3.0), da((.24, .17, .13), 3.6), da((.36, .24, .15), 2.6)]
    vg = vang(.25); toi = M((.01, .006, .004), 0, .8); lua = phat((1, .42, .06), 7)
    random.seed(12)
    z0, z1, n, sau = -2.75, 1.55, 12, 22.5
    ban = lambda z: 1.52 - (z - z0) / (z1 - z0) * .60
    cao = (z1 - z0) / n
    for h in range(n):
        z = z0 + h * cao; r = ban(z + cao / 2); so = 8
        for i in range(so):
            a = 2 * PI * (i + .5 * (h % 2) + .5) / so
            hop((2 * r * math.tan(PI / so) - .025, .34, cao - .025), ((r - .17) * math.sin(a), -(r - .17) * math.cos(a), z + cao / 2), random.choice(da_), rot=(0, 0, a), b=.035, cha=g)
    for h in (0, 4, 8, 12):
        z = z0 + h * cao; r = ban(z) / math.cos(PI / 8) + .02
        ong([(r * math.sin(2 * PI * i / 32), -r * math.cos(2 * PI * i / 32), z) for i in range(33)], [.055] * 33, vg, cha=g, doan=2)
    for k, (h, a) in enumerate(((1, -12), (3, 26), (5, -28), (7, 14), (9, -10), (10, 34))):
        z = z0 + h * cao + cao * .75; a = math.radians(a); r = ban(z) + .01
        w = nhom((r * math.sin(a), -r * math.cos(a), z), (0, 0, a)); w.parent = g
        vom = [(-.15, -.28), (-.15, .08)] + [(.15 * math.cos(PI - PI * i / 8), .08 + .17 * math.sin(PI * i / 8)) for i in range(9)] + [(.15, -.28)]
        tam(vom, .06, toi, vat=.01, cha=w)
        tam([(x * .62, z_ * .74 - .03) for x, z_ in vom], .08, lua, vat=0, cha=w)
        ong([(x * 1.18, -.05, z_ * 1.12) for x, z_ in vom], [.035] * len(vom), vg, cha=w, doan=2)
    r = ban(z1)
    them(tien([(0, z1), (r + .05, z1), (r + .30, z1 + .22), (r + .30, z1 + .38), (0, z1 + .38)], 8), da_[0], cha=g, rot=(0, 0, PI / 8)).data.polygons.foreach_set('use_smooth', [False] * 32)
    for i in range(10):
        a = 2 * PI * (i + .5) / 10
        hop((.34, .26, .40), ((r + .17) * math.sin(a), -(r + .17) * math.cos(a), z1 + .56), da_[i % 3], rot=(0, 0, a), b=.04, cha=g)
    ong([(0, 0, z1 + .38), (0, 0, z1 + 1.52)], [.05, .035], vg, cha=g)
    cau(.09, (0, 0, z1 + 1.56), vg, cha=g)
    co = [(.03, z1 + 1.46), (.40, z1 + 1.42), (.66, z1 + 1.36), (1.05, z1 + 1.30), (.72, z1 + 1.16), (.95, z1 + .96), (.50, z1 + 1.05), (.03, z1 + .98)]
    tam(co, .05, M((.45, .004, .012), 0, .45, Coat_Weight=.3), loc=(0, -.02, 0), vat=.01, cha=g)
    g.scale = (.98,) * 3; g.location.z = -.05

def v_nguoi():  # do nghe nguoi leo: mu tho mo son vang co den, cuoc cheo sau mu, ca hai mui cuoc lo ra tren nen troi
    moi(mau=64); den_studio(1.0); area((-1.5, -7, 2), 170, 2.6, (1, .95, .86), px(478, 400))
    g = nhom(px(482, 430, -1.6), (math.radians(14), 0, math.radians(-24)), .86)
    vo_mu = son((.95, .42, .015), .2); vg = vang(.2, (1, .70, .24), False); nau = M((.10, .035, .012), 0, .5)
    P = [(0, .90), (.28, .87), (.52, .75), (.68, .54), (.76, .28), (.79, .0)]
    them(tien(P, 128), vo_mu, cha=g)
    them(tien([(.74, .03), (.80, .05), (.96, -.03), (1.05, -.10), (1.06, -.14), (1.03, -.16), (.92, -.11), (.74, -.06)], 128), vo_mu, cha=g)
    xuyen(1.045, .035, vg, (0, 0, -.13), (0, 0, 0), cha=g)
    xuyen(.785, .05, nau, (0, 0, .09), (0, 0, 0), cha=g)
    for x in (-.24, 0, .24):  # ba gan noi doc mu
        ong([(x, -math.cos(t) * .80 * math.sqrt(1 - (x / .82) ** 2), .08 + math.sin(t) * .82 * math.sqrt(1 - (x / .82) ** 2)) for t in (PI * i / 12 for i in range(13))], [.05 if x else .075] * 13, vo_mu if x else vg, cha=g, doan=4)
    them(tien([(0, -.16), (.29, -.16), (.36, -.02), (.37, .12), (.33, .17), (.27, .13), (.25, .06), (0, .04)], 64), vg, (0, -.84, .34), (PI / 2, 0, 0), cha=g)
    cau(.25, (0, -.92, .34), phat((1, .84, .5), 7), sc=(1, .35, 1), cha=g)
    # cuoc: khung rieng nam trong mat anh, can thang, dau thep cong hai mui nhon
    c = nhom(px(486, 405, .1), (0, math.radians(43), 0), .92)
    ong([(0, 0, -1.72), (0, 0, -.6), (0, 0, 1.30)], [.105, .085, .08], go((.50, .24, .075), .4), cha=c)
    for z in (-1.62, -1.40): xuyen(.10, .03, vg, (0, 0, z), (0, 0, 0), cha=c)
    thep = M((.62, .66, .74), 1, .3); n = 24; tren, duoi = [], []
    for i in range(n + 1):
        t = i / n * 2 - 1; a = t * .92; w = .15 * (1 - abs(t) ** 1.7) + .008; R0 = 1.12
        for ds, r in ((tren, R0 + w), (duoi, R0 - w)): ds.append((r * math.sin(a), r * math.cos(a)))
    tam(tren + duoi[::-1], .15, thep, loc=(0, 0, .02), vat=.035, cha=c)
    hop((.30, .27, .40), (0, 0, 1.13), vg, b=.05, cha=c)

def v_vong():  # banh xe: nhin thang vi quay trong o; o son mai, vanh dong, den vanh
    moi(mau=56); den_studio(.45); area((0, -7, 2.5), 60, 4, (1, .94, .86))
    g = nhom(px(320, 333))
    vg = vang(.2)
    # 12 o theo chieu kim dong ho tu duoi kim: he so va mau theo VQ_GOC / VQ_MAU trong g/vongquay.js, mot nua la o 0
    nhan = ['x8', '0', 'x2', '0', 'x1,5', '0', 'x3', '0', 'x1', '0', 'x0,5', '0']; n = len(nhan)
    lin = lambda h: tuple((int(h[k:k + 2], 16) / 255) ** 2.2 for k in (0, 2, 4))
    mau = {'x8': 'ffc51c', 'x3': 'e8701a', 'x2': 'c4221e', 'x1,5': '6b30b8', 'x1': '117a4c', 'x0,5': '17608f', '0': '2e0d18'}
    cac = {k: M(lin(c), 0, .5, Specular_IOR_Level=.15, Emission_Color=(*lin(c), 1), Emission_Strength=.28) for k, c in mau.items()}
    trang = M((1, .93, .80), 0, .4, Emission_Color=(1, .91, .74, 1), Emission_Strength=.9)
    chu_mau = {'x8': M(lin('3a0c00'), 0, .5), '0': M(lin('c9a0a8'), 0, .5, Emission_Color=(*lin('c9a0a8'), 1), Emission_Strength=.5)}
    r = 2.02
    them(tien([(0, -.30), (2.20, -.30), (2.20, -.02), (0, -.02)], 96), son((.10, .004, .012)), (0, .02, 0), (PI / 2, 0, 0), cha=g)
    for i in range(n):
        am = 2 * PI * i / n; a0, a1 = am - PI / n, am + PI / n  # o x8 nam ngay duoi kim
        P = [(0, 0)] + [(r * math.sin(a0 + (a1 - a0) * j / 10), r * math.cos(a0 + (a1 - a0) * j / 10)) for j in range(11)]
        tam(P, .14, cac[nhan[i]], loc=(0, -.02, 0), vat=.012, cha=g)
        ong([(0, -.11, 0), (r * math.sin(a0), -.11, r * math.cos(a0))], [.026, .026], vg, cha=g, doan=2)
        # chu chay doc ban kinh cho to (nua trai lat lai); o duoi kim va o day viet thang, x8 ha thap tranh kim
        cuoi = len(nhan[i]); co = .46 if cuoi == 1 else .60 if cuoi == 2 else .52
        dung = i in (0, n // 2); rc = 1.22 if i == 0 else 1.45 if dung else 1.40
        if dung: co = .52
        t = chu(nhan[i], co, chu_mau.get(nhan[i], trang), (rc * math.sin(am), -.12, rc * math.cos(am)), .02, font='C:/Windows/Fonts/arialbd.ttf', cha=g)
        t.data.offset = co * .004; t.data.space_character = 1.06
        q = 0 if dung else am - PI / 2 if am < PI else am + PI / 2
        t.rotation_euler = (Euler((0, q, 0)).to_matrix() @ Euler((PI / 2, 0, 0)).to_matrix()).to_euler()
    xuyen(2.04, .055, vg, (0, -.10, 0), cha=g)
    them(tien([(2.06, -.06), (2.10, .14), (2.20, .20), (2.33, .16), (2.40, .02), (2.40, -.20), (2.06, -.20)], 128), vg, (0, 0, 0), (PI / 2, 0, 0), cha=g)
    den = phat((1, .80, .42), 6)
    for i in range(24):
        a = 2 * PI * i / 24
        cau(.085, (2.22 * math.sin(a), -.22, 2.22 * math.cos(a)), den, cha=g, seg=16)
        xuyen(.095, .022, vg, (2.22 * math.sin(a), -.21, 2.22 * math.cos(a)), cha=g)
    them(tien([(0, .0), (.74, .0), (.74, .14), (.66, .20), (.58, .16), (.52, .22), (0, .34)], 96), vg, (0, -.08, 0), (PI / 2, 0, 0), cha=g)
    them(tien([(0, 0), (.62, 0), (.59, .07), (0, .11)], 96), M((.62, .006, .02), 0, .5, Specular_IOR_Level=.2, Emission_Color=(.62, .006, .02, 1), Emission_Strength=.35), (0, -.36, 0), (PI / 2, 0, 0), cha=g)
    xuyen(.625, .035, M((1, .72, .28), 1, .25, Emission_Color=(1, .55, .12, 1), Emission_Strength=.25), (0, -.36, 0), cha=g)
    # chu to, mau nga sang tren nen do tuoi, co lop chan sam phia sau de tach net o co o sanh
    for y, m, day in ((-.50, M((.09, .0, .004), 0, .8), .045), (-.56, M((1, .93, .72), 0, .5, Emission_Color=(1, .90, .62, 1), Emission_Strength=1.1), .004)):
        l = chu('Lộc', .68, m, (0, y, .0), .02, font='C:/Windows/Fonts/arialbd.ttf', cha=g); l.data.bevel_depth = day

def v_kim():
    moi(mau=56); den_studio(1.0)
    g = nhom(px(320, 92, -1.0))
    vg = vang(.16, (.95, .66, .18))
    P = [(0, -.82), (-.30, -.05), (-.46, .28), (-.34, .56), (0, .68), (.34, .56), (.46, .28), (.30, -.05)]
    tam(P, .30, vg, vat=.10, cha=g)
    cau(.24, (0, -.17, .26), ngoc_m((.70, .004, .02)), sc=(1, .6, 1), cha=g, seg=20)
    xuyen(.26, .05, vg, (0, -.18, .26), cha=g)

def v_giu():
    moi(mau=56); den_studio(.9)
    g = nhom(px(243, 466, -1.2), (math.radians(-10), 0, math.radians(8)))
    tam(bo(1.10, .46, .44), .26, son((.30, .004, .02)), cha=g, vat=.08)
    P = [(x, -.15, z) for x, z in bo(1.06, .42, .41)]; ong(P + P[:1], [.075] * (len(P) + 1), vang(.2), cha=g, doan=2)
    chu('GIỮ', .56, M((1, .80, .34), .5, .25, Emission_Color=(1, .70, .20, 1), Emission_Strength=.9), (0, -.24, -.04), .04, font='C:/Windows/Fonts/arialbd.ttf', cha=g)

def v_moi():  # la moi dang lat vao: vien vang phat sang, mui ten doi
    moi(mau=48); den_bai()
    la_bai('ah', px(452, 278, -.5), .99, (math.radians(-6), math.radians(17), math.radians(-16)), vien=(1, .62, .08))
    pts = [px(400, 96, -1.0), px(470, 82, -1.1), px(532, 108, -1.1), px(562, 160, -1.0)]
    vg = vang(.18, (1, .70, .2), False)
    ong(pts, [.035, .085, .105, .11], vg)
    d = (pts[-1] - pts[-2]).normalized()
    goc = d.to_track_quat('Z', 'Y').to_euler()
    them(tien([(0, -.08), (.30, -.08), (0, .46)], 4), vg, pts[-1], goc).data.polygons.foreach_set('use_smooth', [False] * 8)

def v_chin():
    moi(mau=56); den_studio(.9)
    g = nhom(px(320, 466, -1.6), (math.radians(-8), math.radians(-6), 0), .9)
    vg = vang(.18)
    them(tien([(0, -.16), (.78, -.16), (.88, -.06), (.90, .10), (.80, .18), (.70, .10), (.62, .08), (0, .08)], 96), vg, (0, 0, 0), (PI / 2, 0, 0), cha=g)
    them(tien([(0, 0), (.62, 0), (.56, .06), (0, .09)], 96), son((.035, .004, .012)), (0, -.07, 0), (PI / 2, 0, 0), cha=g)
    for i in range(32):
        a = i * PI / 16; cau(.045, (.79 * math.sin(a), -.17, .79 * math.cos(a)), vg, cha=g, seg=10)
    chu('9', 1.05, M((1, .82, .40), .5, .25, Emission_Color=(1, .72, .24, 1), Emission_Strength=.9), (0, -.20, -.02), .05, cha=g)

# ====================== NEN (mo, co chieu sau) ======================
def phong_nen(troi, tuong, sang, san_mau, fstop=.5, san=True, hat=None, nhat=1.0):
    moi(mau=40, trong=False, mau_troi=troi, sang_troi=1.0)
    cam = S.camera; cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 17.8; cam.data.dof.aperture_fstop = fstop * .1
    hop((60, .5, 60), (0, 7, 0), M(tuong, 0, .6))
    area((0, 1.5, 3.2), 650 * nhat, 5, sang, to=(0, 7, .8)); area((-6, -4, 5), 260, 2.5, (1, .88, .72)); area((6, 1, 2), 220, 1.5, sang)
    if san:
        hop((60, 30, .4), (0, -3, -2.55), M(san_mau, .35, .16, Coat_Weight=1, Coat_Roughness=.05), b=0)
    if hat:
        col, n = hat; m = phat(col, 14)
        for _ in range(n):
            cau(R(.025, .075), (R(-5, 5), R(2.5, 6), R(-1.2, 4)), m, seg=8)

def v_nen_vuontrai():
    random.seed(21); phong_nen((.004, .02, .008), (.004, .035, .012), (.45, 1, .40), (.05, .025, .008), hat=((1, .72, .22), 60))
    ms = [mat_la((.008, .07, .012)), mat_la((.02, .13, .016))]
    for _ in range(150):
        x = R(-4.6, 4.6); z = R(-1.0, 4.0)
        if abs(x) < 2.0 and z < 2.2:
            continue
        o = la_cay((x, R(2.5, 5), z), R(.9, 1.7), R(.3, .5), random.choice(ms), (R(-.6, .6), R(0, 6.3), R(-.5, .5)), gan=False)
    ban = go((.20, .08, .022), .3)
    for i in range(9):
        hop((1.55, 6, .22), (-6.4 + i * 1.6, -.2, -2.28), ban, b=.04)

def quat_tia(col_r, y, z, n=24, r0=1.4, r1=5.2):
    vg = vang(.3, col_r, False)
    for i in range(n):
        a = 2 * PI * i / n; L = r1 if i % 2 == 0 else r1 * .72
        P = [(r0 * math.sin(a - .035), r0 * math.cos(a - .035)), (L * math.sin(a - .012), L * math.cos(a - .012)), (L * math.sin(a + .012), L * math.cos(a + .012)), (r0 * math.sin(a + .035), r0 * math.cos(a + .035))]
        tam(P, .08, vg, loc=(0, y, z), vat=.01)
    for r, w in ((r0 - .12, .07), (r0 + .22, .035), (2.75, .055), (2.95, .025)):
        xuyen(r, w, vg, (0, y, z))

def v_nen_caothe():
    random.seed(22); phong_nen((.02, .004, .035), (.035, .004, .07), (.75, .30, 1), (.025, .006, .045), fstop=1.2, hat=((1, .70, .30), 45), nhat=.8)
    quat_tia((.55, .30, .07), 4.2, .7)
    vg = vang(.25)
    for _ in range(60):
        dong_xu((R(1.6, 3.6) * random.choice((-1, 1)), R(-1.0, 1.6), -2.35 + R(0, .22)), R(.22, .32), (R(-.3, .3), R(-.3, .3), 0), vg)

def v_nen_vongquay():
    random.seed(23); phong_nen((.03, .004, .006), (.085, .004, .010), (1, .30, .16), (.04, .004, .008), fstop=1.4, hat=((1, .78, .32), 55), nhat=.8)
    quat_tia((.75, .46, .10), 4.0, -.1, 32, 2.5, 5.6)
    vg = vang(.25)
    for s in (-1, 1):
        for k in range(9):
            dong_xu((s * R(2.3, 2.9), .2, -2.3 + k * .14), .36, (R(-.05, .05), R(-.05, .05), 0), vg)
            if k < 5:
                dong_xu((s * R(3.0, 3.2), -.6, -2.3 + k * .14), .34, (0, 0, 0), vg)

def v_nen_leothap():
    random.seed(24); phong_nen((.012, .010, .05), (.010, .008, .05), (.35, .35, 1), (.02, .010, .012), fstop=.9, san=False)
    area((0, 4, -1.0), 260, 7, (1, .30, .06), to=(0, 7, -1.2))
    cau(.72, (2.15, 5.0, 2.25), phat((1, .80, .48), 2.6), seg=48)
    for _ in range(90):
        cau(R(.008, .024), (R(-5, 5), 6, R(.6, 4.2)), phat((.8, .86, 1), 5), seg=6)
    def nui(x, y, r, h, m):
        def ham(u, t):
            d = Vector((math.cos(u) * 2.1, math.sin(u) * 2.1, t * 3.1 + x))
            k = 1 + .34 * mnoise.fractal(d, 1, 2, 4)
            return (r * (1 - t) ** 1.15 * k * math.cos(u), r * (1 - t) ** 1.15 * k * math.sin(u) * .5, h * t + .18 * mnoise.noise(d * 2.3) * (1 - t))
        them(mat_xoay(ham, 72, 36), m, (x, y, -2.7))
    xa, gan = da((.09, .040, .055), 2), da((.055, .030, .022), 2.5)
    for x, r, h in ((-3.0, 2.2, 3.5), (-.6, 2.0, 2.6), (2.9, 2.4, 3.2)):
        nui(x, 4.4, r, h, xa)
    for x, r, h in ((-3.3, 2.0, 1.8), (3.4, 2.2, 1.6), (0, 4.0, .9)):
        nui(x, 2.2, r, h, gan)
    lua = phat((1, .35, .03), 16)
    for _ in range(36):
        cau(R(.012, .035), (R(-4, 4), R(-1, 2), R(-2.6, -.4)), lua, seg=6)

def v_nen_ban(troi, tuong, sang):
    random.seed(25); phong_nen(troi, tuong, sang, tuple(c * .5 for c in tuong), fstop=.55, hat=((1, .72, .30), 40))
    quat_tia((.40, .23, .06), 5.0, 1.0, 28, 1.6, 4.6)

def v_nen_pokerdoi(): v_nen_ban((.003, .010, .03), (.004, .026, .085), (.20, .50, 1))
def v_nen_baicao(): v_nen_ban((.03, .003, .006), (.075, .004, .012), (1, .22, .16))

def v_bobai():  # chong bai up (lung dang dung) dat tren ban cua hai o bai
    moi(mau=40); den_bai()
    vg = M((.75, .68, .55), 0, .5)
    for i in range(6):
        la_bai('lung', px(92 - i * 1.5, 392 - i * 5.5, -i * .02), .36, (math.radians(-64), 0, math.radians(-24)), cong=0)

# ====================== DANH SACH ======================
VIEC = {f'trai/{k}': (lambda k=k: v_trai(k)) for k in TRAI}
VIEC.update({
    'vuontrai/nen': v_nen_vuontrai, 'vuontrai/cay': v_cay, 'vuontrai/trai': v_cum, 'vuontrai/ong': v_bee,
    'caothe/nen': v_nen_caothe, 'caothe/the': v_the, 'caothe/xu': v_xu,
    'leothap/nen': v_nen_leothap, 'leothap/thap': v_thap, 'leothap/nguoi': v_nguoi,
    'vongquay/nen': v_nen_vongquay, 'vongquay/vong': v_vong, 'vongquay/kim': v_kim,
    'pokerdoi/nen': v_nen_pokerdoi, 'pokerdoi/l1': lambda: v_la('as', 176, 290, 268, -15),
    'pokerdoi/l2': lambda: v_la('kd', 326, 262, 258, 2, 8, d=.3), 'pokerdoi/moi': v_moi, 'pokerdoi/giu': v_giu,
    'baicao/nen': v_nen_baicao, 'baicao/j': lambda: v_la('js', 166, 296, 288, -21, 10, d=.4),
    'baicao/q': lambda: v_la('qh', 320, 270, 292, 0, 4), 'baicao/k': lambda: v_la('kd', 472, 296, 288, 21, -10, d=-.4),
    'baicao/chin': v_chin, 'bo/bai': v_bobai,
})
for ten in (VIEC if CHON == 'het' else CHON.split(',')):
    VIEC[ten]()
    S.render.filepath = os.path.join(OUT, ten.replace('/', '-') + '.png')
    bpy.ops.render.render(write_still=True); print('XONG', ten, flush=True)
