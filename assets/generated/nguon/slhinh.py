# 17 hinh cua Pho Den Long va Dem Trung Thu (trong/lop/sl*.webp): son mai, lua, ngoc, dong co.
# python slhinh.py <thu muc ra png> [ten,...|het]      NHANH=1 dung thu nhanh
# python slhinh.py <thu muc ra png> xuat [ten,...]     cat, can giua 288x288, vien toi, ghi ../trong/lop/sl*.webp
import os, sys, math, random
OUT = os.path.abspath(sys.argv[1]); TEN = sys.argv[2] if len(sys.argv) > 2 else 'het'
G = os.path.dirname(os.path.abspath(__file__))
DS = 'xanh tim quat banh trong meo lan wild lixi buoi ca sao banhtt tho cuoi hang trang'.split()

def xuat():
    from PIL import Image, ImageFilter
    for n in (sys.argv[3].split(',') if len(sys.argv) > 3 else DS):
        a = Image.open(f'{OUT}/{n}.png').convert('RGBA')
        a = a.crop(a.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
        k = 270 / max(a.size); a = a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.LANCZOS)
        a = a.filter(ImageFilter.UnsharpMask(1.0, 70, 2))
        lop = Image.new('RGBA', (288, 288)); lop.paste(a, ((288 - a.width) // 2, (288 - a.height) // 2))
        # vien toi mong + bong mem de tach khoi nen o nhieu mau
        al = lop.getchannel('A')
        vien = al.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.7)).point(lambda v: int(v * .82))
        bong = al.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v * .55))
        ra = Image.new('RGBA', (288, 288))
        for m, dy in ((bong, 4), (vien, 0)):
            t = Image.new('RGBA', (288, 288), (16, 5, 8, 0)); mm = Image.new('L', (288, 288)); mm.paste(m, (0, dy)); t.putalpha(mm); ra.alpha_composite(t)
        ra.alpha_composite(lop)
        ra.save(f'{G}/../trong/lop/sl{n}.webp', quality=90, method=6)
    print('XUAT XONG')

if TEN == 'xuat':
    xuat(); sys.exit()

import bpy, bmesh
from mathutils import Vector, Matrix, noise
NHANH = os.environ.get('NHANH')
R = random.uniform; TAU = math.pi * 2; rad = math.radians

# ------------------------------------------------------------ canh
def canh():
    global S, C
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection; _M.clear()
    S.render.engine = 'CYCLES'; S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ.get('LUONG', '3'))
    c = S.cycles; c.samples = 24 if NHANH else 72; c.use_denoising = True; c.max_bounces = 7; c.sample_clamp_indirect = 6
    S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = 320 if NHANH else 640
    S.view_settings.view_transform = 'Khronos PBR Neutral'; S.render.image_settings.color_mode = 'RGBA'
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.7
    cam.location = (0, -8, 1.4); cam.rotation_euler = (-cam.location).to_track_quat('-Z', 'Y').to_euler(); C.objects.link(cam); S.camera = cam
    def den(loc, size, e, col):
        l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new('l', l); C.objects.link(o)
        o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    den((-2.6, -3.0, 2.8), 1.1, 190, (1, .86, .66))     # den chinh am tu tren trai
    den((3.2, -2.6, -.2), 2.5, 28, (1, .72, .55))        # do bong
    den((2.6, 2.0, 1.6), 1.0, 230, (.45, .68, 1))        # vien lanh phia sau
    den((-2.8, 1.8, -.6), 1.0, 70, (.75, .5, 1))
    den((0, -1.0, 3.6), .6, 55, (1, .93, .8))
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.6; n.inputs['Detail'].default_value = 2
    rp = nt.nodes.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = .42; e[0].color = (.02, .012, .016, 1); e[1].position = .72; e[1].color = (1.1, .78, .48, 1)
    nt.links.new(tc.outputs['Generated'], n.inputs[0]); nt.links.new(n.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .6

# ------------------------------------------------------------ vat lieu
_M = {}
def nen(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m, b, m.node_tree
def rgba(c): return (*c, 1)
def ramp(nt, src, stops):
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for el, (p, c) in zip(e, stops): el.position = p; el.color = rgba(c)
    nt.links.new(src, r.inputs[0]); return r.outputs[0]
def nhieu(nt, scale, detail=6, dist=0.0):
    tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Distortion'].default_value = dist
    nt.links.new(tc.outputs['Object'], n.inputs[0]); return n.outputs[0]
def bump(nt, b, h, k=.3, d=.02):
    bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = k; bu.inputs['Distance'].default_value = d
    nt.links.new(h, bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
def tron_mau(nt, fac, a, b_):
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; nt.links.new(fac, mx.inputs[0])
    for i, v in ((6, a), (7, b_)):
        if isinstance(v, tuple): mx.inputs[i].default_value = rgba(v)
        else: nt.links.new(v, mx.inputs[i])
    return mx.outputs[2]

def kim(col, toi, rough=.24, key=None):
    """kim loai co: go sang, khe den (AO), do nham khong deu"""
    key = key or ('k', col, toi, rough)
    if key in _M: return _M[key]
    m, b, nt = nen('kim', Metallic=1.0)
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .12; ao.samples = 6
    f = ramp(nt, ao.outputs['AO'], [(.35, (0, 0, 0)), (.9, (1, 1, 1))])
    sang = ramp(nt, nhieu(nt, 4, 8), [(.35, tuple(c * .62 for c in col)), (.66, col)])
    nt.links.new(tron_mau(nt, f, toi, sang), b.inputs['Base Color'])
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value = rough * .7; r.inputs[4].default_value = rough * 1.7
    nt.links.new(nhieu(nt, 7, 8), r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Roughness'])
    bump(nt, b, nhieu(nt, 38, 3), .12, .02)
    _M[key] = m; return m
vang = lambda: kim((1.0, .66, .22), (.10, .042, .008), .2)
dong = lambda: kim((.72, .40, .16), (.035, .016, .006), .3)
dongden = lambda: kim((.42, .25, .11), (.012, .008, .005), .34)

def son(col, vay=0.0, rough=.14, vaymau=(1, .62, .18)):
    """son mai: lop bong sau, co the rac vay vang"""
    key = ('s', col, vay, rough)
    if key in _M: return _M[key]
    m, b, nt = nen('son', Roughness=rough, Coat_Weight=1.0, Coat_Roughness=.03)
    base = ramp(nt, nhieu(nt, 2.2, 5), [(.35, tuple(c * .45 for c in col)), (.65, col)])
    if vay:
        v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 26
        tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], v.inputs[0])
        sep = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(v.outputs['Color'], sep.inputs[0])
        gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'LESS_THAN'; gt.inputs[1].default_value = vay; nt.links.new(sep.outputs[0], gt.inputs[0])
        base = tron_mau(nt, gt.outputs[0], base, vaymau); nt.links.new(gt.outputs[0], b.inputs['Metallic'])
    nt.links.new(base, b.inputs['Base Color']); _M[key] = m; return m

def ngoc(c1, c2, scale=2.4, phat=.07, rough=.1):
    key = ('n', c1, c2, scale, phat)
    if key in _M: return _M[key]
    m, b, nt = nen('ngoc', Roughness=rough, Coat_Weight=1.0, Coat_Roughness=.03, IOR=1.62)
    vein = ramp(nt, nhieu(nt, scale, 9, 1.8), [(.34, c1), (.5, c2), (.53, tuple(min(1, c * 1.5) for c in c2)), (.68, c1)])
    nt.links.new(vein, b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value = .55; b.inputs['Subsurface Scale'].default_value = .12
    nt.links.new(vein, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = phat
    _M[key] = m; return m

def lua(col, sang, e=1.0, soi=62):
    """lua / giay kinh co lua ben trong: giua sang, mep sam, thay soi det"""
    m, b, nt = nen('lua', Roughness=.5, Sheen_Weight=.35, Coat_Weight=.2)
    b.inputs['Base Color'].default_value = rgba(tuple(c * .55 for c in col))
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5
    mau = ramp(nt, lw.outputs['Facing'], [(.02, sang), (.3, col), (.85, tuple(c * .18 for c in col))])
    mau = tron_mau(nt, ramp(nt, nhieu(nt, 3.2, 5), [(.3, (0, 0, 0)), (.75, (1, 1, 1))]), tuple(c * .5 for c in col), mau)
    nt.links.new(mau, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = e
    tc = nt.nodes.new('ShaderNodeTexCoord'); hs = []
    for d in ('X', 'Z'):
        w = nt.nodes.new('ShaderNodeTexWave'); w.bands_direction = d; w.inputs['Scale'].default_value = soi / 6
        nt.links.new(tc.outputs['Object'], w.inputs[0]); hs.append(w.outputs[0])
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; nt.links.new(hs[0], ad.inputs[0]); nt.links.new(hs[1], ad.inputs[1])
    bump(nt, b, ad.outputs[0], .2, .02); return m

def go_(col=(.16, .055, .02)):
    m, b, nt = nen('go', Roughness=.3, Coat_Weight=.6)
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs[3].default_value = (9, 9, .9)
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.6; n.inputs['Detail'].default_value = 9
    nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs[0])
    nt.links.new(ramp(nt, n.outputs[0], [(.38, tuple(c * .3 for c in col)), (.66, col)]), b.inputs['Base Color'])
    bump(nt, b, n.outputs[0], .25, .02); return m
def phat(col, e=2.0):
    m, b, nt = nen('phat', Roughness=.3); b.inputs['Base Color'].default_value = rgba(col)
    b.inputs['Emission Color'].default_value = rgba(col); b.inputs['Emission Strength'].default_value = e; return m

# ------------------------------------------------------------ khoi
def add(me, m, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), smooth=True):
    o = bpy.data.objects.new('o', me); C.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = sc
    if m and not me.materials: me.materials.append(m)
    if smooth and me.polygons: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def bev(o, w, s=3):
    x = o.modifiers.new('b', 'BEVEL'); x.width = w; x.segments = s; x.limit_method = 'ANGLE'; x.angle_limit = rad(35); return o
def mesh(v, f, name='m'):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return me
def lathe(prof, m, loc=(0, 0, 0), N=96, gan=None, sc=(1, 1, 1), rot=(0, 0, 0), phang=False):
    v = []
    for r, z in prof:
        for i in range(N):
            a = i * TAU / N; k = gan(a, z) if gan else 1; v.append((r * k * math.cos(a), r * k * math.sin(a), z))
    f = [(q * N + i, q * N + (i + 1) % N, (q + 1) * N + (i + 1) % N, (q + 1) * N + i) for q in range(len(prof) - 1) for i in range(N)]
    return add(mesh(v, f), m, loc, rot, sc, not phang)
def muot(P, k=10):
    """bien dang tien cong deu qua cac diem (Catmull-Rom): vien ngoai khong gay goc"""
    f = lambda a, b, c, d, t: .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
    Q = [P[0], *P, P[-1]]
    return [(max(0, f(*(q[0] for q in Q[n:n + 4]), i / k)), f(*(q[1] for q in Q[n:n + 4]), i / k)) for n in range(len(P) - 1) for i in range(k)] + [P[-1]]
def ball(c, r, m, sc=(1, 1, 1), rot=(0, 0, 0), seg=48):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free()
    return add(me, m, c, rot, sc)
def tube(pts, r, m, taper=None, cyc=False, smooth=True, res=8):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True; cu.resolution_u = res
    if smooth:
        sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
        for i, (p, q) in enumerate(zip(sp.bezier_points, pts)):
            p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'; p.radius = taper(i / max(1, len(pts) - 1)) if taper else 1
    else:
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for i, (p, q) in enumerate(zip(sp.points, pts)):
            p.co = (*q, 1); p.radius = taper(i / max(1, len(pts) - 1)) if taper else 1
    sp.use_cyclic_u = cyc; cu.materials.append(m)
    o = bpy.data.objects.new('t', cu); C.objects.link(o); return o
def vong(c, R_, r, m, sx=1.0, sz=1.0, ngang=False, n=96):
    x, y, z = c
    if ngang: p = [(x + R_ * sx * math.cos(i * TAU / n), y + R_ * sz * math.sin(i * TAU / n), z) for i in range(n)]
    else: p = [(x + R_ * sx * math.cos(i * TAU / n), y, z + R_ * sz * math.sin(i * TAU / n)) for i in range(n)]
    return tube(p, r, m, cyc=True, smooth=False)
def tam(pts, day, m, y=0.0, b=.02):
    """tam phang co do day tu duong vien (x,z), mat truoc o y"""
    n = len(pts); v = [(x, y, z) for x, z in pts] + [(x, y + day, z) for x, z in pts]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    o = add(mesh(v, f), m, smooth=False)
    if b: bev(o, b)
    return o
def vien(pts, r, m, y=0.0, cyc=True): return tube([(x, y, z) for x, z in pts], r, m, cyc=cyc, smooth=False)
def lien(parts, m, voxel=.022, muot=6):
    """gop nhieu khoi elip thanh mot khoi tac lien mach"""
    bm = bmesh.new()
    for p in parts:
        c, r = p[0], p[1]; rot = p[2] if len(p) > 2 else (0, 0, 0)
        M = Matrix.Translation(c) @ Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X') @ Matrix.Diagonal((*r, 1))
        bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1.0, matrix=M)
    me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); o = add(me, None)
    x = o.modifiers.new('r', 'REMESH'); x.mode = 'VOXEL'; x.voxel_size = voxel
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .6; s.iterations = muot
    dg = bpy.context.evaluated_depsgraph_get(); me2 = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    return add(me2, m)
def chu(text, c, size, m, day=.05, font='timesbd.ttf', bam=.008):
    cu = bpy.data.curves.new('f', 'FONT'); cu.body = text; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.size = size
    cu.extrude = day; cu.bevel_depth = bam; cu.bevel_resolution = 2
    f = 'C:/Windows/Fonts/' + font
    if os.path.exists(f): cu.font = bpy.data.fonts.load(f)
    cu.materials.append(m); o = bpy.data.objects.new('f', cu); C.objects.link(o); o.location = c; o.rotation_euler = (rad(90), 0, 0); return o
def tua(x, y, z, dai, col=(.55, .006, .01), n=46, r=.075):
    """tua lua: nut ngoc, co vang, chum soi"""
    ball((x, y, z), .055, ngoc((.02, .22, .11), (.12, .5, .28), 6))
    lathe([(0, 0), (.05, 0), (.062, -.02), (.05, -.09), (.066, -.11), (.0, -.11)], vang(), (x, y, z - .05), 32)
    m = son(col, rough=.35)
    for i in range(n):
        a = R(0, TAU); q = math.sqrt(R(0, 1))
        x0, y0 = x + .045 * q * math.cos(a), y + .045 * q * math.sin(a); x1, y1 = x + r * q * math.cos(a) * 1.2, y + r * q * math.sin(a)
        tube([(x0, y0, z - .15), ((x0 + x1) / 2, (y0 + y1) / 2, z - .15 - dai * .55), (x1 + R(-.015, .015), y1, z - .15 - dai + R(-.03, .02))], .008, m, res=4)
def dongxu(c, r, rot=(rad(90), 0, 0)):
    """xu co lo vuong"""
    g = bpy.data.objects.new('g', None); C.objects.link(g); g.location = c; g.rotation_euler = rot
    o = lathe([(.001, .03), (r * .8, .03), (r * .84, .055), (r, .055), (r, -.055), (.001, -.055)], vang(), N=64)
    ds = [o]; s = r * .28
    lo = [(-s, -s), (s, -s), (s, s), (-s, s)]
    ds.append(tube([(x, y, .045) for x, y in lo], r * .07, vang(), cyc=True, smooth=False))
    ds.append(add(mesh([(x * .85, y * .85, .034) for x, y in lo], [(0, 1, 2, 3)]), son((.05, .015, .005)), smooth=False))
    for k in range(4):
        a = k * TAU / 4; ds.append(ball((r * .58 * math.cos(a), r * .58 * math.sin(a), .032), r * .1, vang(), (1, 1, .5), seg=16))
    for q in ds: q.parent = g
    return g
def bang(text, z, w, h, size, y=-.55):
    """bien chu: go son do, vien vang, chu vang noi"""
    hw, hh = w / 2, h / 2
    pts = [(-hw - .13, z - hh - .01), (hw + .13, z - hh - .01), (hw + .04, z), (hw + .13, z + hh + .01), (-hw - .13, z + hh + .01), (-hw - .04, z)]
    tam(pts, .14, son((.26, .0, .012)), y, .025); vien(pts, .03, vang(), y - .005)
    inn = [(-hw, z - hh + .055), (hw, z - hh + .055), (hw, z + hh - .055), (-hw, z + hh - .055)]
    vien(inn, .009, vang(), y - .012)
    mc, mb, _ = nen('chu', Roughness=.3, Metallic=.35); mb.inputs['Base Color'].default_value = (1.0, .82, .36, 1)
    mb.inputs['Emission Color'].default_value = (1.0, .74, .3, 1); mb.inputs['Emission Strength'].default_value = .75
    chu(text, (0, y - .05, z), size, mc, .035, bam=.011)

# ------------------------------------------------------------ 17 hinh
def quanden(z0, z1, r, m_go):
    for z, s in ((z1, 1), (z0, -1)):
        lathe([(0, z), (r * .9, z), (r, z + s * .04), (r * .96, z + s * .11), (r * .7, z + s * .14), (0, z + s * .15)], m_go, N=64)
        vong((0, 0, z + s * .035), r * 1.01, .022, vang(), ngang=True)
        vong((0, 0, z + s * .115), r * .9, .016, vang(), ngang=True)

def h_xanh():
    ran = lambda a, z: 1 - .035 * (1 - abs(math.sin(a * 8)) ** .35)
    P = [(.34, -.55), (.56, -.47), (.74, -.3), (.83, -.05), (.82, .15), (.72, .38), (.54, .53), (.34, .6)]
    lathe(P, lua((.0, .2, .26), (.18, .85, .78), 1.15), gan=ran, N=192)
    for k in range(16):
        a = k * TAU / 16
        tube([(r * math.cos(a) * .972, r * math.sin(a) * .972, z) for r, z in P], .014, vang())
    quanden(-.55, .6, .36, go_((.1, .03, .012)))
    for i in range(14):   # hoa van dai day
        a = i * TAU / 14; ball((.37 * math.cos(a), .37 * math.sin(a), -.63), .024, vang(), seg=16)
    tube([(0, 0, .74), (0, 0, .86)], .03, vang()); vong((0, 0, .93), .085, .026, dong())
    tua(0, 0, -.72, .34)

def h_tim():
    def sau(prof, m, N=6, ph=0):
        v = [(r * math.cos(i * TAU / N + ph), r * math.sin(i * TAU / N + ph), z) for r, z in prof for i in range(N)]
        f = [(q * N + i, q * N + (i + 1) % N, (q + 1) * N + (i + 1) % N, (q + 1) * N + i) for q in range(len(prof) - 1) for i in range(N)]
        f += [tuple(range(N)), tuple(range((len(prof) - 1) * N, len(prof) * N))]
        return bev(add(mesh(v, f), m, smooth=False), .014, 2)
    ph = rad(-90)   # mot mat quay thang ve may anh
    ph = rad(-120); P = [(.48, -.52), (.8, -.2), (.8, .26), (.48, .58)]
    sau(P, lua((.16, .0, .3), (.82, .42, 1.0), 1.05), ph=ph)
    g = vang()
    for i in range(6):
        a = i * TAU / 6 + ph; tube([(r * math.cos(a), r * math.sin(a), z) for r, z in P], .032, g, smooth=False)
    for r, z in P: tube([(r * math.cos(i * TAU / 6 + ph), r * math.sin(i * TAU / 6 + ph), z) for i in range(6)], .03, g, cyc=True, smooth=False)
    yf = -.8 * math.cos(rad(30)) - .035
    vong((0, yf, .03), .2, .03, g); vong((0, yf, .03), .24, .012, g)
    for k in range(8):
        a = k * TAU / 8; ball((.1 * math.cos(a), yf, .03 + .1 * math.sin(a)), .075, g, (1, .25, .4), (0, -a, 0), 24)
    ball((0, yf - .03, .03), .05, ngoc((.3, .0, .05), (.8, .05, .12), 5))
    quanden(-.55, .61, .46, go_((.08, .022, .012)))
    for i in range(6):   # sung cong o sau goc
        a = i * TAU / 6 + ph; c_, s_ = math.cos(a), math.sin(a)
        tube([(.47 * c_, .47 * s_, .68), (.72 * c_, .72 * s_, .7), (.86 * c_, .86 * s_, .8), (.8 * c_, .8 * s_, .87)], .03, g, lambda t: 1 - .55 * t)
        tua_x, tua_y = .5 * c_, .5 * s_
        if s_ < .3 and abs(c_) > .5: tua(tua_x * 1.25, tua_y, -.6, .24, n=24, r=.05)
    tube([(0, 0, .76), (0, 0, .9)], .03, g); vong((0, 0, .97), .085, .026, dong())
    tua(0, -.05, -.71, .34, (.5, .004, .02))

def h_quat():
    O = Vector((0, 0, -.62)); R0, R1 = .5, 1.55; A0, A1 = rad(14), rad(166); N = 18
    P = lambda a, r, y: (O.x + r * math.cos(a), y, O.z + r * math.sin(a))
    la = son((.42, .004, .008), vay=.09)
    M = N * 4
    for y0 in (0.0,):
        v = []; f = []
        for i in range(M + 1):
            a = A0 + (A1 - A0) * i / M; yy = .045 * (1 - 2 * abs(((i / 4) % 1) - .5)) * (1 if (i // 4) % 2 == 0 else 1)
            for r in (R0 + .14, R1): v.append(P(a, r, yy))
        f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(M)]
        add(mesh(v, f), la, smooth=False)
    g = vang()
    for r, t in ((R1, .03), (R1 - .09, .012), (R0 + .14, .024)):
        tube([P(A0 + (A1 - A0) * i / 60, r, -.02) for i in range(61)], t, g, smooth=False)
    nga = ngoc((.72, .56, .34), (.9, .78, .55), 3, .03, .2)
    for i in range(N // 2 + 1):   # nan nga lo duoi la quat
        a = A0 + (A1 - A0) * i / (N // 2); w = .032
        d = Vector((math.cos(a), 0, math.sin(a))); n = Vector((-math.sin(a), 0, math.cos(a)))
        pts = [O + n * w * .5, O + d * (R0 + .17) + n * w * 1.7, O + d * (R0 + .17) - n * w * 1.7, O - n * w * .5]
        tam([(p.x, p.z) for p in pts], .03, nga, -.04 - i * .001, .008)
        tube([P(a, R0 + .17, -.02), P(a, R1, -.02)], .009, g)
    for s in (A0, A1):   # hai nan cai bang go mun
        d = Vector((math.cos(s), 0, math.sin(s))); n = Vector((-math.sin(s), 0, math.cos(s)))
        pts = [O - d * .1 + n * .045, O + d * (R1 + .03) + n * .07, O + d * (R1 + .03) - n * .07, O - d * .1 - n * .045]
        o = tam([(p.x, p.z) for p in pts], .07, go_((.09, .025, .01)), -.09, .025)
        tube([P(s, .2, -.1), P(s, R1 - .06, -.1)], .013, g)
    # dia tho vang giua la quat
    c = (0, -.05, O.z + 1.13)
    vong(c, .24, .025, g); vong(c, .19, .01, g)
    tam([(c[0] + .235 * math.cos(i * TAU / 48), c[2] + .235 * math.sin(i * TAU / 48)) for i in range(48)], .03, son((.02, .008, .006)), -.035, .006)
    chu('壽', (0, -.075, c[2]), .29, g, .016, 'msjhbd.ttc', .003)
    ball((0, -.13, O.z), .09, g, (1, .6, 1)); ball((0, -.18, O.z), .042, ngoc((.02, .25, .12), (.15, .55, .3), 6))
    tua(0, -.12, O.z - .1, .3)

def la_(c, d, rong, m, gan_m, cong=.12):
    """la: goc c, huong d"""
    c = Vector(c); d = Vector(d); L = d.length; d /= L; n = d.cross(Vector((0, 1, 0))).normalized(); N = 24
    v = []; f = []
    for i in range(N + 1):
        t = i / N; w = rong * math.sin(math.pi * t ** .8) * (1 - .25 * t); p = c + d * L * t + Vector((0, -cong * math.sin(math.pi * t), 0))
        v += [p - n * w + Vector((0, .05, 0)), p, p + n * w + Vector((0, .05, 0))]
    f = [(3 * i + k, 3 * i + k + 1, 3 * i + k + 4, 3 * i + k + 3) for i in range(N) for k in (0, 1)]
    o = add(mesh(v, f), m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .035; s.offset = 0
    mid = [tuple(c + d * L * (i / 10) + Vector((0, -cong * math.sin(math.pi * i / 10) - .03, 0))) for i in range(11)]
    tube(mid, .017, gan_m, lambda t: 1 - .8 * t)
    for i in (2, 4, 6):
        for s_ in (-1, 1):
            p0 = Vector(mid[i]); p1 = Vector(mid[i + 2]) + n * s_ * rong * .62 * math.sin(math.pi * ((i + 2) / 10) ** .8) + Vector((0, .02, 0))
            tube([tuple(p0), tuple((p0 + p1) / 2 + Vector((0, -.012, 0))), tuple(p1)], .007, gan_m, lambda t: 1 - .8 * t)

def h_banh():   # dao tien bang ngoc hong, la ngoc bich, de dong
    N = 128
    def gan(a, z):
        d = math.atan2(math.sin(a + math.pi / 2 + .12), math.cos(a + math.pi / 2 + .12))
        return 1 - .14 * math.exp(-(d / .16) ** 2)
    P = [(0, -.55), (.3, -.53), (.55, -.42), (.74, -.2), (.82, .07), (.77, .33), (.62, .52), (.4, .68), (.2, .82), (.09, .94), (0, 1.02)]
    m, b, nt = nen('dao', Roughness=.11, Coat_Weight=1, Coat_Roughness=.03, Subsurface_Weight=.45, Subsurface_Scale=.12)
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sp.inputs[0])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.5; mr.inputs[2].default_value = 1.0; nt.links.new(sp.outputs['Z'], mr.inputs[0])
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .7; ad.inputs[2].default_value = -.35; nt.links.new(nhieu(nt, 3, 8, 1.4), ad.inputs[0])
    s2 = nt.nodes.new('ShaderNodeMath'); s2.operation = 'ADD'; nt.links.new(mr.outputs[0], s2.inputs[0]); nt.links.new(ad.outputs[0], s2.inputs[1])
    col = ramp(nt, s2.outputs[0], [(.08, (.85, .74, .5)), (.45, (.88, .42, .3)), (.72, (.68, .04, .09)), (.98, (.3, .0, .035))])
    nt.links.new(col, b.inputs['Base Color']); nt.links.new(col, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .06
    lathe(muot(P), m, gan=gan, N=N, loc=(0, 0, .02))
    la_g = ngoc((.008, .13, .055), (.06, .34, .15), 3, .04, .16)
    la_((-.05, -.72, -.5), (-1.02, .0, .32), .27, la_g, vang(), .16)
    la_((.05, -.72, -.5), (1.02, .0, .28), .27, la_g, vang(), .16)
    la_((-.02, -.2, -.5), (-.55, -.3, -.1), .15, la_g, vang(), .08)
    lathe([(0, -.55), (.42, -.56), (.5, -.62), (.36, -.66), (.34, -.72), (.56, -.82), (.56, -.87), (0, -.87)], dong(), N=96)
    vong((0, 0, -.62), .5, .022, vang(), ngang=True); vong((0, 0, -.84), .565, .02, vang(), ngang=True)
    for i in range(18):
        a = i * TAU / 18; ball((.5 * math.cos(a), .5 * math.sin(a), -.77), .035, vang(), seg=16)

def h_trong():
    r = lambda z: .7 + .14 * math.cos(z / .48 * 1.25)
    P = [(r(z / 20 * .48), z / 20 * .48) for z in range(-20, 21)]
    lathe(P, son((.4, .004, .006), vay=.05), N=128)
    da = ngoc((.55, .34, .14), (.72, .52, .27), 4, 0, .5)
    z1 = .48; r1 = r(z1)
    lathe([(0, z1 + .07), (r1 * .9, z1 + .065), (r1 * .99, z1 + .035), (r1 * 1.03, z1 - .02), (r1 * 1.0, z1 - .09)], da, N=128)
    g = vang()
    for z, s in ((z1 - .1, 1), (-z1, -1)):
        lathe([(r(z) - .03, z - .09), (r(z) + .045, z - .07), (r(z) + .05, z + .03), (r(z) - .01, z + .06)], dong(), N=128)
        for i in range(34):
            a = i * TAU / 34; ball(((r(z) + .055) * math.cos(a), (r(z) + .055) * math.sin(a), z - .018), .042, g, seg=20)
    vong((0, 0, z1 + .069), r1 * .66, .016, g, ngang=True)
    vong((0, 0, z1 + .075), r1 * .34, .012, son((.3, .0, .01)), ngang=True)
    # phu dieu giua than: mat troi trong dong
    yf = -r(0) - .02; c = (0, yf, -.04)
    tam([(.27 * math.cos(i * TAU / 48), -.04 + .27 * math.sin(i * TAU / 48)) for i in range(48)], .08, son((.015, .006, .005)), yf - .02, .015)
    vong((0, yf - .02, -.04), .27, .028, g); vong((0, yf - .025, -.04), .21, .009, g)
    st = [((.19 if i % 2 == 0 else .065) * math.cos(i * TAU / 24), -.04 + (.19 if i % 2 == 0 else .065) * math.sin(i * TAU / 24)) for i in range(24)]
    tam(st, .03, g, yf - .045, .006); ball((0, yf - .06, -.04), .045, g, (1, .5, 1))
    # hai dui
    for s in (-1, 1):
        p0 = Vector((s * .86, -.35, 1.14)); p1 = Vector((-s * .1, -.3, z1 + .14))
        tube([tuple(p0), tuple(p1)], .048, go_((.42, .2, .07)), lambda t: 1 - .2 * t, smooth=False)
        ball(tuple(p1), .105, son((.5, .005, .01)), (1, 1, .85)); vong((p0.x * .93, -.36, p0.z * .97), .055, .018, g)
        ball(tuple(p0), .062, g)

def h_meo():   # tuong meo son den khang vang, mat nham, ngoc bich
    den = son((.018, .012, .014), vay=.025, rough=.08)
    g = vang()
    lien([((0, .02, -.38), (.5, .42, .52)), ((0, -.04, -.05), (.34, .3, .34)), ((-.34, -.12, -.6), (.24, .3, .24)), ((.34, -.12, -.6), (.24, .3, .24)),
          ((-.14, -.35, -.62), (.12, .14, .22)), ((-.14, -.4, -.79), (.14, .17, .09)),
          ((-.14, -.3, -.3), (.11, .13, .26))], den)
    lien([((0, -.02, .39), (.46, .38, .37)), ((-.2, -.18, .27), (.22, .2, .19)), ((.2, -.18, .27), (.22, .2, .19)), ((0, -.3, .25), (.15, .12, .11))], den, .018, 4)
    for s in (-1, 1):   # tai
        def tri(k, y, m, dz=0):
            pts = [(s * (.4 - .03 * k), .52 + .04 * k + dz), (s * (.43 - .09 * k), .98 - .12 * k + dz), (s * (.1 + .06 * k), .7 + .0 * k + dz)]
            return tam(pts, .1, m, y, .04)
        tri(0, -.12, den); tri(1, -.145, g)
        vien([(s * .41, .52), (s * .43, .985), (s * .1, .71)], .016, g, -.12, False)
    for s in (-1, 1):   # mat nham, may vang
        tube([(s * .31, -.34, .47), (s * .2, -.405, .415), (s * .08, -.385, .43)], .019, g, lambda t: .5 + .7 * math.sin(t * math.pi))
        tube([(s * .33, -.31, .55), (s * .21, -.375, .555), (s * .09, -.37, .52)], .009, g)
        for k, dz in enumerate((.02, -.06)):
            tube([(s * .17, -.41, .26 + dz * .4), (s * .42, -.38, .28 + dz), (s * .6, -.24, .27 + dz * 1.6)], .006, g, lambda t: 1 - .7 * t)
    ball((0, -.428, .31), .045, ngoc((.35, .02, .03), (.75, .12, .1), 6), (1.2, .7, .8))
    tube([(-.09, -.405, .2), (-.03, -.425, .225), (0, -.428, .27), (.03, -.425, .225), (.09, -.405, .2)], .008, g)
    vong((0, -.05, .64), .075, .012, g); ball((0, -.36, .66), .035, ngoc((.3, .0, .03), (.8, .05, .08), 7), (1, .5, 1.4))
    # vong co do + luc lac
    vong((0, -.03, .045), .35, .06, son((.45, .004, .01)), 1.0, .92, True)
    vong((0, -.03, .1), .35, .012, g, 1.0, .92, True); vong((0, -.03, -.01), .35, .012, g, 1.0, .92, True)
    ball((0, -.39, -.04), .09, g); tube([(-.07, -.475, -.06), (.07, -.475, -.06)], .012, son((.02, .01, .005)))
    # tay gio
    lien([((.4, -.1, -.14), (.14, .14, .2), (0, rad(35), 0)), ((.55, -.14, .06), (.13, .13, .24), (0, rad(20), 0)), ((.6, -.2, .34), (.15, .14, .17))], den, .016, 4)
    for dx in (-.07, 0, .07): tube([(.6 + dx, -.335, .46), (.6 + dx * 1.1, -.355, .36)], .008, g)
    ball((.6, -.335, .29), .065, g, (1, .4, .85))
    vong((.55, -.15, .1), .125, .018, g, 1, .9, True)
    # tay om dong tien
    dongxu((.02, -.5, -.42), .24)
    for s in (-1, 1):   # hoa van kham
        c = (s * .42, -.36, -.47)
        for R_ in (.11, .065):
            tube([(c[0] + R_ * math.cos(t), c[1] - .045 - (.11 - R_) * .2, c[2] + R_ * math.sin(t)) for t in [i * .35 for i in range(15)]], .009, g)
    lathe([(0, -.86), (.62, -.86), (.66, -.89), (.6, -.93), (.64, -.99), (0, -.99)], son((.3, .0, .01)), N=64, sc=(1, .75, 1))
    vong((0, 0, -.875), .645, .02, g, 1, .75, True); vong((0, 0, -.98), .635, .02, g, 1, .75, True)

def h_lan():
    do = son((.5, .006, .004), vay=.04); g = vang(); d2 = dong()
    # bom vang hai lop quanh dau
    for k, (R_, rr, y, m) in enumerate(((.82, .17, .2, d2), (.69, .14, .08, g))):
        n = 17 - k * 2
        for i in range(n):
            a = rad(-62) + i * rad(304) / (n - 1)
            x, z = R_ * math.cos(a), .04 + R_ * .9 * math.sin(a)
            d = Vector((math.cos(a), 0, math.sin(a))); t = Vector((-d.z, 0, d.x)) * (1 if x < 0 else -1)
            p0 = Vector((x, y, z)) - d * .18
            tube([tuple(p0), tuple(p0 + d * .2 + t * .03), tuple(p0 + d * .34 + t * .14 + Vector((0, -.03, 0))), tuple(p0 + d * .27 + t * .2 + Vector((0, -.05, 0))), tuple(p0 + d * .23 + t * .13 + Vector((0, -.06, 0)))], rr * .55, m, lambda q: 1 - .86 * q)
    # hop so
    lien([((0, .05, .14), (.62, .46, .52)), ((-.33, -.18, .27), (.3, .28, .22)), ((.33, -.18, .27), (.3, .28, .22)), ((0, -.22, .46), (.34, .26, .24)),
          ((-.42, -.15, -.05), (.26, .25, .26)), ((.42, -.15, -.05), (.26, .25, .26)), ((0, -.45, .0), (.34, .24, .18))], do, .02, 5)
    # ham duoi va hong mieng
    lien([((0, -.14, -.62), (.5, .4, .17)), ((-.4, -.02, -.46), (.17, .24, .2)), ((.4, -.02, -.46), (.17, .24, .2)), ((0, -.42, -.66), (.26, .18, .12))], do, .02, 5)
    ball((0, .02, -.34), .46, son((.035, .0, .002)), (1, .5, .62))
    tube([(0, -.1, -.54), (0, -.4, -.5), (0, -.55, -.42)], .09, son((.55, .02, .06), rough=.2), lambda t: 1 - .45 * t)
    nga = ngoc((.8, .7, .5), (.95, .9, .76), 5, .05, .12)
    for s in (-1, 1):
        # vien moi vang
        tube([(0, -.69, -.12), (s * .22, -.63, -.15), (s * .44, -.45, -.2), (s * .6, -.2, -.12)], .045, g, lambda t: 1 - .4 * t)
        tube([(0, -.6, -.57), (s * .25, -.53, -.55), (s * .45, -.34, -.48), (s * .6, -.14, -.36)], .042, g, lambda t: 1 - .4 * t)
        for x, z, L, r in ((.29, -.19, -.21, .058), (.16, -.17, -.1, .038), (.055, -.16, -.09, .036), (.42, -.21, -.12, .036)):
            y = -.62 + x * x * .7; tube([(s * x, y, z), (s * x * 1.04, y - .03, z + L * .6), (s * x * .98, y - .02, z + L)], r, nga, lambda t: 1 - .92 * t)
        for x, z, L, r in ((.3, -.53, .2, .052), (.15, -.56, .09, .034), (.05, -.565, .085, .034)):
            y = -.56 + x * x * .6; tube([(s * x, y, z), (s * x * 1.03, y - .025, z + L * .6), (s * x * .98, y - .02, z + L)], r, nga, lambda t: 1 - .92 * t)
        # hoc mat + mat ngoc ho phach con nguoi doc
        ball((s * .29, -.42, .23), .16, son((.015, .004, .004)), (1.05, .5, .72), (0, s * rad(14), 0))
        ball((s * .29, -.47, .22), .1, phat((1.0, .42, .0), 1.1), (1.1, .6, .68), (0, s * rad(14), 0))
        ball((s * .28, -.535, .22), .05, son((.004, .002, .002)), (.34, .4, 1.05))
        ball((s * .255, -.555, .25), .012, phat((1, 1, 1), 3))
        # mi nang va may lua
        tube([(s * .1, -.56, .22), (s * .25, -.585, .34), (s * .46, -.48, .4), (s * .58, -.3, .43)], .058, g, lambda t: .75 + .5 * math.sin(t * math.pi))
        for k in range(4):
            x = .17 + k * .11; p = Vector((s * x, -.56 + k * .06, .37 + k * .028))
            tube([tuple(p), tuple(p + Vector((s * .03, -.03, .1))), tuple(p + Vector((s * .12, -.02, .16))), tuple(p + Vector((s * .15, -.01, .11)))], .034, g, lambda t: 1 - .88 * t)
        # xoay ma
        c = Vector((s * .47, -.4, -.02))
        tube([(c.x + s * (.135 - .11 * i / 30) * math.cos(i * .42), c.y - .03 - i * .0016, c.z + (.135 - .11 * i / 30) * math.sin(i * .42)) for i in range(31)], .022, g, lambda t: 1 - .5 * t)
        # tai
        la_((s * .55, .06, .4), (s * .42, -.1, .3), .16, do, g, .08)
        # rau dai trang nga
        for k in range(3):
            x = .3 + k * .11
            tube([(s * x * .8, -.45 + k * .1, -.68), (s * x, -.42 + k * .1, -.85), (s * (x + .1), -.4 + k * .1, -.93), (s * (x + .18), -.4 + k * .1, -.87)], .052 - k * .006, nga, lambda t: 1 - .9 * t)
        # lo mui
        ball((s * .11, -.69, .03), .048, son((.02, .004, .004)), (1.2, .6, .85))
    for k in range(5):
        x = (k - 2) * .085
        tube([(x * .7, -.45, -.74), (x, -.5, -.88 - .06 * (2 - abs(k - 2))), (x * 1.3, -.47, -.97 - .03 * (2 - abs(k - 2)))], .044, nga, lambda t: 1 - .9 * t)
    # mui vang
    lien([((0, -.6, .07), (.2, .15, .11)), ((-.11, -.61, .03), (.12, .12, .1)), ((.11, -.61, .03), (.12, .12, .1)), ((0, -.55, .18), (.09, .1, .12))], g, .012, 3)
    # guong tran va sung
    vong((0, -.52, .5), .145, .034, g)
    ball((0, -.5, .5), .13, kim((.75, .83, .9), (.2, .25, .3), .04, 'guong'), (1, .35, 1))
    for k in range(10):
        a = k * TAU / 10; ball((.19 * math.cos(a), -.47, .5 + .19 * math.sin(a)), .028, g, seg=16)
    tube([(0, -.3, .68), (0, -.33, .9), (0, -.24, 1.07), (0, -.12, 1.13)], .085, g, lambda t: 1 - .92 * t)
    for z, r in ((.76, .085), (.86, .07), (.95, .054)): vong((0, -.33 + (z - .86) * .2, z), r, .015, do, 1, 1, True)

def h_wild():
    ran = lambda a, z: 1 - .03 * (1 - abs(math.sin(a * 6)) ** .35)
    P = [(.36, -.36), (.62, -.27), (.82, -.07), (.87, .14), (.8, .36), (.6, .53), (.36, .62)]
    lathe(P, lua((.38, .004, .0), (1.0, .42, .05), 1.1), gan=ran, N=192, loc=(0, 0, .02))
    g = vang()
    for k in range(12):
        a = k * TAU / 12 + rad(15)
        tube([(r * math.cos(a) * .975, r * math.sin(a) * .975, z + .02) for r, z in P], .022, g)
    quanden(-.34, .64, .38, son((.02, .008, .008)))
    # medallion Omega
    c = (0, -.9, .17)
    tam([(.31 * math.cos(i * TAU / 64), .17 + .31 * math.sin(i * TAU / 64)) for i in range(64)], .09, son((.012, .004, .004)), -.9, .02)
    vong((0, -.905, .17), .31, .042, g); vong((0, -.91, .17), .245, .011, g)
    chu('Ω', (0, -.93, .17), .48, g, .03, 'timesbd.ttf', .012)
    for k in range(16):
        a = k * TAU / 16; ball((.355 * math.cos(a), -.875, .17 + .355 * math.sin(a)), .028, g, seg=16)
    # vuong mien
    lathe([(.3, .78), (.34, .79), (.34, .86), (.3, .87)], g, N=64)
    for k in range(8):
        a = k * TAU / 8 - math.pi / 2; h = .34 if k % 2 == 0 else .2; c_, s_ = math.cos(a), math.sin(a)
        tube([(.31 * c_, .31 * s_, .85), (.37 * c_, .37 * s_, .85 + h * .6), (.42 * c_, .42 * s_, .85 + h)], .062, g, lambda t: 1 - .82 * t)
        ball((.43 * c_, .43 * s_, .85 + h + .02), .038, g, seg=16)
    ball((0, -.34, .83), .065, ngoc((.45, .0, .02), (.95, .06, .08), 7, .3), (1, .6, 1.2))
    for s in (-1, 1):
        ball((s * .22, -.27, .83), .042, ngoc((.0, .25, .12), (.1, .6, .3), 7, .2), (1, .6, 1.1))
        tube([(s * .3, -.2, .64), (s * .7, -.3, .72), (s * .96, -.3, .57), (s * .9, -.3, .46), (s * .82, -.3, .53)], .035, g, lambda t: 1 - .6 * t)
        tua(s * .92, -.3, .4, .42, n=34, r=.06)
    bang('THAY', -.66, 1.62, .54, .47, -.8)

def h_lixi():
    do = son((.44, .002, .012), vay=.035); g = vang()
    def nghieng(o): return o
    W, z0, z1 = .6, -.5, .95
    pts = [(-W, z0), (W, z0), (W, z1), (-W, z1)]
    tam(pts, .16, do, -.02, .07)
    vien([(-W + .07, z0 + .07), (W - .07, z0 + .07), (W - .07, z1 - .07), (-W + .07, z1 - .07)], .018, g, -.035)
    vien([(-W + .12, z0 + .12), (W - .12, z0 + .12), (W - .12, z1 - .12), (-W + .12, z1 - .12)], .006, g, -.035)
    nap = [(-W, z1)] + [(-W + 2 * W * i / 24, .93 - .5 * math.sin(math.pi * i / 24) ** .8) for i in range(25)] + [(W, z1)]
    tam(nap, .06, son((.62, .02, .008), vay=.05), -.1, .02)
    vien(nap, .022, g, -.11)
    # bien PHUC: nen son den, chu vang sang, rong gan bang bao de doc duoc o co nho
    hw, hh, cz = .54, .215, .3
    kh = [(sx * (hw - (.09 if k else 0)), cz + sz * (hh - (0 if k else .09))) for sx, sz, ks in ((-1, -1, (0, 1)), (1, -1, (1, 0)), (1, 1, (0, 1)), (-1, 1, (1, 0))) for k in ks]
    tam(kh, .08, son((.03, .003, .005)), -.2, .015); vien(kh, .03, g, -.205)
    mc, mb, _ = nen('phuc', Roughness=.3, Metallic=.3); mb.inputs['Base Color'].default_value = (1.0, .8, .32, 1)
    mb.inputs['Emission Color'].default_value = (1.0, .7, .24, 1); mb.inputs['Emission Strength'].default_value = .8
    chu('PHÚC', (0, -.235, cz - .025), .35, mc, .02, 'timesbd.ttf', .009)
    for sx in (-1, 1):
        for zz, s_ in ((z0 + .2, 1), (z1 - .2, -1)):
            tube([(sx * .46, -.04, zz + s_ * .14), (sx * .45, -.04, zz), (sx * .33, -.04, zz - s_ * .07), (sx * .3, -.04, zz + s_ * .02)], .014, g, lambda t: 1 - .6 * t)
    dongxu((-.66, -.3, -.28), .25, (rad(82), rad(-18), rad(14)))
    dongxu((.68, -.3, -.2), .22, (rad(96), rad(22), rad(-18)))
    dongxu((.62, -.2, .93), .19, (rad(70), rad(30), rad(-10)))
    bang('MIỄN PHÍ', -.6, 1.82, .52, .345, -.55)

def h_buoi():
    m, b, nt = nen('buoi', Roughness=.3, Coat_Weight=.7, Coat_Roughness=.1, Subsurface_Weight=.4, Subsurface_Scale=.1)
    col = ramp(nt, nhieu(nt, 2.6, 9, 1.6), [(.32, (.025, .17, .03)), (.5, (.2, .42, .06)), (.56, (.55, .66, .2)), (.7, (.08, .28, .045))])
    nt.links.new(col, b.inputs['Base Color']); nt.links.new(col, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .05
    v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 19; tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], v.inputs[0])
    bump(nt, b, ramp(nt, v.outputs['Distance'], [(.0, (0, 0, 0)), (.55, (1, 1, 1))]), .28, .035)
    P = [(0, -.82), (.4, -.79), (.7, -.62), (.86, -.33), (.86, -.04), (.73, .22), (.5, .4), (.31, .55), (.23, .72), (.12, .82), (0, .84)]
    lathe(muot(P), m, N=128, gan=lambda a, z: 1 + .018 * math.sin(a * 5 + z * 2))
    tube([(0, 0, .8), (-.02, -.02, .98), (.08, -.04, 1.1)], .06, dong(), lambda t: 1 - .35 * t)
    vong((0, 0, .82), .1, .03, dong(), ngang=True)
    la_g = ngoc((.005, .1, .045), (.04, .27, .13), 3, .03, .14)
    la_((.02, -.1, .9), (.95, -.25, .08), .29, la_g, vang(), .16)
    la_((-.02, 0, .9), (-.72, -.15, .28), .2, la_g, vang(), .1)
    tube([(.02, -.05, .92), (-.2, -.2, 1.06), (-.36, -.25, .99), (-.28, -.27, .93)], .018, vang(), lambda t: 1 - .7 * t)
    lathe([(0, -.82), (.5, -.82), (.56, -.88), (.46, -.93), (.54, -1.0), (0, -1.0)], son((.02, .008, .006)), N=64)
    vong((0, 0, -.87), .55, .022, vang(), ngang=True); vong((0, 0, -.99), .535, .02, vang(), ngang=True)

def h_ca():
    def vc(pts, n=10):   # lam muot duong vien kin
        out = []; L = len(pts)
        for i in range(L):
            p0, p1, p2, p3 = (Vector(pts[(i + k - 1) % L]) for k in range(4))
            for j in range(n):
                t = j / n
                out.append(tuple(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)))
        return out
    g = vang()
    than = vc([(-1.04, -.02), (-.84, .28), (-.46, .47), (.04, .47), (.42, .26), (.58, .08), (.58, -.06), (.4, -.26), (0, -.46), (-.46, -.45), (-.84, -.27)], 8)
    def phong(pts, c, m, day, y=0):   # than long den phong hai mat
        K = 14; n = len(pts); v = []
        for k in range(K + 1):
            t = -math.pi / 2 + math.pi * k / K; s = math.cos(t)
            for x, z in pts: v.append((c[0] + (x - c[0]) * s, y + day * math.sin(t), c[1] + (z - c[1]) * s))
        f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(K) for i in range(n)]
        return add(mesh(v, f), m)
    phong(than, (-.2, 0), lua((.5, .018, .0), (1.0, .55, .08), 1.1), .3)
    vien(than, .034, g, 0.0)
    duoi = vc([(.52, .06), (.72, .36), (1.06, .6), (.96, .24), (.82, .0), (.98, -.25), (1.08, -.58), (.72, -.36), (.52, -.06)], 7)
    vay = vc([(-.46, .42), (-.26, .72), (.1, .84), (.44, .7), (.3, .58), (.36, .42), (.04, .46)], 7)
    bung = vc([(-.34, -.42), (-.22, -.72), (.16, -.82), (.1, -.62), (.2, -.42)], 7)
    mf = lua((.62, .08, .0), (1.0, .72, .12), 1.05)
    for pts, c in ((duoi, (.6, 0)), (vay, (-.1, .42)), (bung, (-.1, -.42))):
        tam(pts, .06, mf, -.03, .012); vien(pts, .022, g, -.035)
        for k in range(1, len(pts), 7):
            tube([(c[0], -.045, c[1]), ((c[0] + pts[k][0]) / 2 + .01, -.048, (c[1] + pts[k][1]) / 2), (pts[k][0], -.04, pts[k][1])], .009, g)
    yy = lambda x, z: -.3 * max(.08, 1 - (((x + .2) / .82) ** 2 + (z / .47) ** 2)) ** .5 - .012
    for i, x0 in enumerate((-.32, -.13, .06, .25)):   # vay cung bang dong
        cot = 3 if i < 3 else 2
        for j in range(-cot + 1, cot):
            z0 = j * .14 + (.07 if i % 2 else 0)
            if abs(z0) > .34 - max(0, i - 1) * .06: continue
            p = [(x0 + .1 * math.cos(a), z0 + .095 * math.sin(a)) for a in [rad(-80 + 20 * k) for k in range(9)]]
            tube([(x, yy(x, z), z) for x, z in p], .014, g, lambda t: .4 + .8 * math.sin(math.pi * t))
    mang = [(-.54 + .13 * math.cos(a), .02 + .36 * math.sin(a)) for a in [rad(-72 + 12 * k) for k in range(13)]]
    tube([(x, yy(x, z), z) for x, z in mang], .028, g)
    ball((-.72, -.245, .1), .09, son((.015, .004, .004)), (1, .45, 1))
    vong((-.72, -.285, .1), .092, .02, g)
    ball((-.72, -.28, .1), .066, ngoc((.3, .06, .0), (.75, .25, .02), 6, .15), (1, .5, 1)); ball((-.725, -.312, .1), .036, son((.003, .001, .001)), (1, .4, 1))
    tube([(-1.03, -.06, -.03), (-.93, -.17, -.07), (-.84, -.235, -.14)], .018, g, lambda t: 1 - .5 * t)
    tube([(-.96, -.14, -.1), (-1.02, -.18, -.24), (-.95, -.2, -.38), (-.99, -.2, -.5)], .024, g, lambda t: 1 - .8 * t)
    tube([(-.88, -.2, -.17), (-.88, -.22, -.3), (-.8, -.22, -.4), (-.82, -.22, -.5)], .02, g, lambda t: 1 - .8 * t)
    tube([(-.1, 0, .5), (-.12, 0, .82), (-.14, 0, 1.06)], .012, g)
    vong((-.14, 0, 1.12), .075, .024, dong())
    tube([(-.3, -.05, -.44), (-.3, -.05, -.62)], .009, g); tua(-.3, -.08, -.62, .3, n=30, r=.055)

def h_sao():
    g = vang(); c = Vector((0, 0, .12))
    pts = []
    for i in range(10):
        a = math.pi / 2 + i * math.pi / 5; r = .92 if i % 2 == 0 else .385; pts.append(Vector((r * math.cos(a), 0, r * math.sin(a) + c.z)))
    do = lua((.55, .004, .006), (1.0, .12, .03), 1.0); vg = lua((.75, .3, .0), (1.0, .82, .14), 1.15)
    for i in range(10):
        a, b_ = pts[i], pts[(i + 1) % 10]; top = c + Vector((0, -.27, 0))
        for front, k in ((top, 0), (c + Vector((0, .2, 0)), 1)):
            add(mesh([a, b_, front], [(0, 1, 2)]), do if i % 2 == 0 else vg, smooth=False)
        tube([tuple(c + Vector((0, -.27, 0))), tuple(a)], .022, g, smooth=False)
    tube([tuple(p) for p in pts], .038, g, cyc=True, smooth=False)
    for i in range(0, 10, 2): ball(tuple(pts[i]), .06, g)
    tre = go_((.62, .36, .1))
    vong((0, .03, c.z), .94, .048, tre)
    for k in range(20):
        a = k * TAU / 20 + .15
        if k % 2 == 0: tube([(math.cos(a + t) * .94, .03, c.z + math.sin(a + t) * .94) for t in (-.07, 0, .07)], .066, son((.015, .17, .08)), smooth=False)
        else: ball((math.cos(a) * .94, -.02, c.z + math.sin(a) * .94), .04, g, seg=16)
    ball((0, -.29, c.z), .15, g, (1, .45, 1)); vong((0, -.34, c.z), .1, .016, dongden())
    ball((0, -.36, c.z), .068, ngoc((.45, .0, .015), (.9, .05, .06), 7, .2), (1, .6, 1))
    tube([(0, .1, c.z - .9), (0, .1, -1.32)], .048, tre, smooth=False)
    for z in (-1.02, -1.3): vong((0, .1, z), .06, .018, g, ngang=True)
    for s in (-1, 1):
        tua(s * .74, -.06, c.z - .62, .36, (.6, .004, .03), 30, .055)

def h_banhtt():
    m, b, nt = nen('vo', Coat_Weight=.55, Coat_Roughness=.14, Subsurface_Weight=.1)
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .1
    f = ramp(nt, ao.outputs['AO'], [(.45, (0, 0, 0)), (.95, (1, 1, 1))])
    vo = ramp(nt, nhieu(nt, 3.2, 10), [(.34, (.2, .045, .006)), (.5, (.5, .17, .018)), (.68, (.78, .39, .06))])
    nt.links.new(tron_mau(nt, f, (.09, .018, .003), vo), b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .34; bump(nt, b, nhieu(nt, 17, 6), .45, .035)
    g_ = bpy.data.objects.new('g', None); C.objects.link(g_)
    ds = []
    mui = lambda a, z: 1 + .06 * abs(math.sin(a * 6))
    ds.append(lathe([(0, -.3), (.86, -.3), (.93, -.24), (.95, .06), (.91, .2), (.83, .27), (.7, .29), (0, .29)], m, N=192, gan=mui))
    def noi(p, r, cyc=False):
        ds.append(tube([(x, y, .29) for x, y in p], r, m, cyc=cyc, smooth=False))
    noi([(.68 * math.cos(i * TAU / 96), .68 * math.sin(i * TAU / 96)) for i in range(96)], .05, True)
    for k in range(12):
        a = k * TAU / 12
        noi([(math.cos(a) * r + math.cos(a + math.pi / 2) * w, math.sin(a) * r + math.sin(a + math.pi / 2) * w) for r, w in ((.73, -.09), (.82, -.06), (.85, 0), (.82, .06), (.73, .09))], .032)
    for k in range(8):
        a = k * TAU / 8
        d = Vector((math.cos(a), math.sin(a), 0)); n = Vector((-d.y, d.x, 0))
        noi([tuple((d * r + n * w))[:2] for r, w in ((.2, 0), (.32, .11), (.46, .13), (.6, 0), (.46, -.13), (.32, -.11))], .038, True)
        noi([tuple(d * r)[:2] for r in (.27, .48)], .025)
        ds.append(ball((math.cos(a + TAU / 16) * .53, math.sin(a + TAU / 16) * .53, .29), .05, m, (1, 1, .8), seg=16))
    noi([(.19 * math.cos(i * TAU / 48), .19 * math.sin(i * TAU / 48)) for i in range(48)], .045, True)
    ds.append(ball((0, 0, .29), .11, m, (1, 1, .6)))
    for o in ds: o.parent = g_
    g_.rotation_euler = (rad(62), 0, rad(-6)); g_.location = (0, 0, .12)
    # khay son mai
    khay = bpy.data.objects.new('k', None); C.objects.link(khay)
    a1 = lathe([(0, -.1), (1.0, -.1), (1.14, -.03), (1.17, -.08), (1.03, -.17), (0, -.17)], son((.32, .002, .008), vay=.06), N=128)
    a2 = vong((0, 0, -.035), 1.155, .024, vang(), ngang=True)
    for o in (a1, a2): o.parent = khay
    khay.location = (0, .1, -.62); khay.rotation_euler = (rad(8), 0, 0); khay.scale = (1, .55, 1)

def h_tho():
    j = ngoc((.55, .82, .68), (.86, .96, .88), 2.2, .06, .08); g = vang()
    lien([((.2, .05, -.38), (.55, .44, .46)), ((.45, .0, -.55), (.33, .36, .3)), ((-.12, -.05, -.2), (.34, .32, .42), (0, rad(-22), 0)), ((.12, -.3, -.74), (.3, .14, .1)),
          ((-.26, -.28, -.55), (.09, .11, .28), (0, rad(18), 0)), ((-.34, -.3, -.78), (.15, .15, .08)), ((.78, .1, -.45), (.15, .15, .15))], j, .018, 5)
    lien([((-.27, -.08, .22), (.34, .3, .3)), ((-.47, -.15, .12), (.23, .21, .19)), ((-.13, -.08, .1), (.25, .25, .23))], j, .015, 4)
    for dx, ang, y in ((-.12, -8, -.14), (.1, 27, .05)):
        a = rad(ang); d = Vector((math.sin(a), 0, math.cos(a))); b0 = Vector((-.22 + dx, y, .42))
        lien([(tuple(b0 + d * .34), (.125, .07, .42), (0, a, 0))], j, .012, 3)
        tube([tuple(b0 + d * t + Vector((0, -.075 - (.008 if .2 < t < .5 else 0), 0))) for t in (.1, .28, .45, .62)], .026, ngoc((.6, .22, .2), (.85, .45, .38), 5, .08), lambda t: .4 + math.sin(math.pi * (t * .8 + .1)))
        tube([tuple(b0 + d * t + Vector((math.cos(a) * w, -.05, -math.sin(a) * w))) for t, w in ((.05, -.09), (.35, -.115), (.66, -.07), (.77, 0), (.66, .07), (.35, .115), (.05, .09))], .012, g)
    mat_do = ngoc((.22, .0, .012), (.5, .015, .035), 7, .12)
    ball((-.44, -.35, .25), .056, son((.05, .02, .012)), (1.2, .55, .85), (0, rad(-14), 0))
    ball((-.442, -.372, .25), .043, mat_do, (1.2, .55, .85), (0, rad(-14), 0))
    tube([(-.53, -.315, .25), (-.49, -.35, .29), (-.43, -.378, .302), (-.37, -.365, .28), (-.34, -.345, .235)], .011, g)
    ball((-.685, -.2, .13), .026, ngoc((.5, .16, .16), (.75, .35, .32), 7, .05), (.8, 1, .8))
    tube([(-.665, -.24, .09), (-.62, -.295, .05), (-.55, -.33, .045)], .007, g, lambda t: 1 - .6 * t)
    vong((-.19, -.07, -.01), .27, .028, g, 1, 1, True)
    ball((-.27, -.34, -.05), .06, ngoc((.0, .2, .1), (.1, .55, .3), 8, .2))
    for R_, c_ in ((.24, (.34, -.385, -.42)), (.15, (.34, -.405, -.42))):   # van may tren dui
        tube([(c_[0] + (R_ - i * .0045) * math.cos(i * .36 + 1), c_[1] - i * .0012, c_[2] + (R_ - i * .0045) * math.sin(i * .36 + 1)) for i in range(17)], .012, g, lambda t: 1 - .5 * t)
    # coi dong va chay
    X, Y = -.7, -.26
    lathe([(0, -.83), (.2, -.83), (.21, -.78), (.14, -.73), (.29, -.6), (.33, -.34), (.36, -.31), (.3, -.29), (.25, -.36), (0, -.44)], dong(), (X, Y, 0), 72)
    for z, r in ((-.32, .35), (-.55, .305), (-.8, .21)): vong((X, Y, z), r, .022, g, ngang=True)
    for i in range(14):
        a = i * TAU / 14; ball((X + .32 * math.cos(a), Y + .32 * math.sin(a), -.44), .03, g, (1, 1, 1.6), seg=16)
    tube([(X + .03, Y, -.42), (X - .19, Y - .06, .2)], .06, go_((.45, .22, .07)), lambda t: 1.3 - .5 * t, smooth=False)
    ball((X - .195, Y - .06, .22), .068, g); vong((X - .14, Y - .045, .04), .058, .016, g, ngang=True)
    lathe([(0, -.83), (.98, -.83), (1.02, -.88), (.94, -.92), (.98, -.98), (0, -.98)], son((.02, .06, .045), vay=.05), N=96, sc=(1, .55, 1))
    vong((0, 0, -.85), 1.015, .022, g, 1, .55, True)

def dauTuong(c, r, m, may=.18, mieng=-.45, net=None):   # may, mieng: do cao dau trong long may va giua mieng (net mat hien); net: mau may, mat, mieng
    net = net or m
    x, y, z = c
    lien([((x, y, z), (r, r * .9, r * 1.12)), ((x, y - r * .1, z - r * .55), (r * .6, r * .7, r * .55))], m, .008, 4)
    for s in (-1, 1):
        tube([(x + s * r * .66, y - r * .88, z + r * .02), (x + s * r * .38, y - r * .98, z - r * .06), (x + s * r * .12, y - r * .95, z + r * .02)], r * .045, net)
        tube([(x + s * r * .72, y - r * .84, z + r * .3), (x + s * r * .38, y - r * .97, z + r * .34), (x + s * r * .08, y - r * .95, z + r * may)], r * .05, net)
    tube([(x, y - r * .93, z + r * .2), (x, y - r * 1.12, z - r * .2)], r * .085, m, lambda t: .6 + .6 * t)
    tube([(x - r * .2, y - r * .93, z - r * .48), (x, y - r * .98, z + r * mieng), (x + r * .2, y - r * .93, z - r * .48)], r * .05, net)

def h_cuoi():   # phap lam: chu Cuoi ao son do thoi sao, khoi lon it chi tiet de con doc duoc o 64 px
    g = vang(); da_ = nen('da', Base_Color=(.86, .44, .20, 1), Roughness=.3, Coat_Weight=.6, Coat_Roughness=.08, Emission_Color=(.86, .40, .17, 1), Emission_Strength=.09)[0]
    ao = son((.62, .02, .02), rough=.2); quan = son((.02, .11, .36), rough=.22)
    # cay da: mot goc, tan la la ba dam ngoc lon phu la nho cung tong
    than = kim((.42, .22, .085), (.03, .015, .008), .42, 'than')
    for p, r in ((((.74, .36, -.86), (.7, .36, -.35), (.78, .36, .1), (.6, .36, .55)), .19), (((.74, .36, .0), (.45, .36, .34), (.1, .36, .56)), .1), (((.62, .3, -.8), (.45, .12, -.86)), .1), (((.8, .3, -.76), (.86, .1, -.88)), .1)):
        tube(p, r, than, lambda t: 1.15 - .4 * t)
    la_m = [ngoc((.012, .17, .075), (.05, .33, .15), 3, .05, .2), ngoc((.02, .23, .08), (.09, .42, .17), 3, .05, .2)]
    random.seed(5)
    for cx, cz, rx, rz in ((-.46, .66, .48, .26), (.74, .56, .42, .28), (.18, .82, .58, .31)):
        ball((cx, .38, cz), 1, la_m[0], (rx * .9, .24, rz * .88))
        ds = []
        for h in range(5):          # la xep vay tu ngoai vao, dau la huong ra mep va xuong
            q = 1 - h * .22; sl = max(1, round(15 * q))
            for i in range(sl):
                a = (i + .5 * (h % 2)) * TAU / sl; x, z = q * math.cos(a), q * math.sin(a)
                ds.append((x, z, h))
        for x, z, h in ds:
            d = Vector((x * .8, 0, z * .8 - .35)).normalized() * .2
            la_((cx + x * rx * .84, .16 - .055 * h, cz + z * rz * .8), (d.x, -.03, d.z), .085, la_m[h % 2], la_m[1], .03)
    # nguoi: dung o co nho roi phong to quanh chan
    dau = set(C.objects)
    tube([(-.02, -.1, -.66), (-.3, -.3, -.7), (-.52, -.36, -.7)], .14, quan, lambda t: 1 - .15 * t)      # dui trai xep
    tube([(-.52, -.36, -.71), (-.26, -.52, -.74), (.02, -.54, -.75)], .11, quan, lambda t: 1 - .25 * t)
    ball((.1, -.56, -.76), .08, da_, (1.5, .9, .7))
    tube([(.0, -.1, -.64), (.2, -.34, -.42), (.32, -.44, -.27)], .14, quan, lambda t: 1 - .15 * t)        # goi phai dung
    tube([(.32, -.44, -.28), (.33, -.44, -.52), (.32, -.42, -.70)], .115, quan, lambda t: 1 - .2 * t)
    ball((.33, -.5, -.77), .08, da_, (.95, 1.5, .7))
    lien([((-.08, -.1, -.42), (.25, .19, .3)), ((-.08, -.12, -.12), (.28, .17, .16)), ((-.3, -.12, -.09), (.13, .13, .12)), ((.14, -.12, -.09), (.13, .13, .12)), ((-.08, -.1, -.60), (.31, .23, .14))], ao, .012, 5)
    tube([(-.2, -.25, .03), (-.1, -.31, -.1), (-.07, -.31, -.38)], .022, g); tube([(.04, -.25, .03), (-.04, -.31, -.1), (-.07, -.31, -.2)], .022, g)
    vong((-.08, -.1, -.43), .235, .04, g, 1, .8, True)
    for p in (((-.36, -.13, -.1), (-.58, -.3, -.24), (-.46, -.44, -.14)), ((.2, -.13, -.1), (.43, -.32, -.2), (.36, -.46, -.06))):
        tube(p, .098, ao, lambda t: 1 - .1 * t)
    for p in (((-.47, -.43, -.15), (-.36, -.52, -.075)), ((.365, -.45, -.07), (.27, -.52, .04))):
        tube(p, .062, da_); ball(p[1], .078, da_, (1.15, .9, .9)); q = Vector(p[0]); ball(tuple(q), .1, g, (.8, .8, .8), seg=24)
    ball((-.08, -.14, .08), .085, da_, (1, 1, 1.3))
    dauTuong((-.08, -.2, .235), .2, da_, .3, -.54, son((.10, .025, .012), rough=.3))
    nl = kim((1.0, .74, .34), (.30, .13, .03), .3, 'non'); non = (-.08, -.2, .405); ng = (rad(-6), rad(-7), 0)
    lathe(muot([(0, .33), (.03, .315), (.22, .15), (.45, -.03), (.455, -.05), (.41, -.03), (0, .1)], 4), nl, non, 96, rot=ng)
    for t, r in ((.5, .009), (1, .026)):
        q = vong((0, 0, .32 - .36 * t), .03 + .425 * t, r, g, ngang=True); q.location = non; q.rotation_euler = ng
    p0 = Vector((-.56, -.56, -.15)); p1 = Vector((.70, -.56, .15))      # sao truc
    truc = kim((1.0, .80, .40), (.28, .13, .04), .28, 'truc')
    tube([tuple(p0), tuple(p1)], .05, truc, smooth=False)
    for t in (0, .5, 1): ball(tuple(p0.lerp(p1, t)), .066, dong(), (.55, 1, 1), (0, rad(-13.4), 0))
    for t in (.6, .67, .74): q = p0.lerp(p1, t); ball((q.x, q.y - .046, q.z + .009), .017, son((.02, .008, .004)))
    e = bpy.data.objects.new('nguoi', None); C.objects.link(e); k = 1.2; e.scale = (k,) * 3; e.location = (-.17, -.02, .84 * (k - 1))
    for o in set(C.objects) - dau - {e}: o.parent = e
    lathe([(0, -.82), (1.0, -.82), (1.06, -.87), (.96, -.91), (1.04, -1.0), (0, -1.0)], son((.02, .012, .01)), N=128, sc=(1, .72, 1))
    vong((0, 0, -.85), 1.05, .03, g, 1, .72, True); vong((0, 0, -.985), 1.03, .024, g, 1, .72, True)

def h_hang():   # tuong ngoc trang: tien nu cung trang khuyet vang
    j = ngoc((.66, .82, .76), (.92, .97, .93), 2.4, .1, .09); j2 = ngoc((.16, .5, .4), (.48, .78, .64), 3, .08, .09); g = vang()
    # trang khuyet sau lung
    n = 70; ng = []; tr = []
    for i in range(n + 1):
        a = rad(62) + i * rad(276) / n; t = i / n
        ng.append((.96 * math.cos(a), .12 + .96 * math.sin(a)))
        w = .24 * math.sin(math.pi * t) ** .8
        tr.append(((.96 - w) * math.cos(a), .12 + (.96 - w) * math.sin(a)))
    tam(ng + tr[::-1][1:-1], .12, kim((1.0, .7, .28), (.24, .11, .02), .22, 'trangk'), .34, .03)
    vien(ng, .022, g, .33, False)
    # vay
    def nep(a, z): return 1 + .075 * math.sin(a * 11 + z * 5) * max(0, min(1, (.05 - z) * 1.5))
    lathe([(0, -.82), (.56, -.82), (.53, -.74), (.38, -.6), (.26, -.38), (.17, -.14), (.13, .0), (.0, .0)], j, N=176, gan=nep, sc=(1, .72, 1))
    vong((0, 0, -.775), .545, .022, g, 1, .72, True)
    lien([((0, 0, .1), (.165, .13, .2)), ((0, -.01, .2), (.2, .12, .11))], j, .01, 4)
    vong((0, 0, .0), .145, .034, g, 1, .78, True)
    for s in (-1, 1):   # hai dai lung lua ngoc buong theo nep vay
        tube([(s * .02, -.15, -.01), (s * .05, -.25, -.28), (s * .035, -.33, -.48), (s * .09, -.415, -.68)], .03, j2, lambda t: .7 + .6 * t)
        ball((s * .09, -.42, -.7), .034, g, seg=16)
    # co ao
    for s in (-1, 1):
        tube([(s * .14, -.07, .27), (s * .05, -.14, .14), (-s * .04, -.14, .06)], .02, g)
        # tay ao rong, hai tay dang chieu ngoc
        tube([(s * .17, 0, .22), (s * .32, -.08, .02), (s * .22, -.2, -.04), (s * .07, -.26, .04)], .075, j, lambda t: 1 + .5 * math.sin(math.pi * t) - .4 * t)
        lathe([(.045, 0), (.14, -.34), (.11, -.36), (.0, -.3)], j2, (s * .29, -.11, .03), 48, sc=(1, .55, 1), rot=(0, rad(-s * 12), 0))
    ball((0, -.3, .06), .085, ngoc((.0, .24, .12), (.15, .65, .35), 7, .4))
    vong((0, -.32, .06), .095, .012, g)
    # dau, toc, tram
    tube([(0, -.02, .26), (0, -.03, .36)], .048, j, smooth=False)
    dauTuong((0, -.05, .47), .14, j)
    toc = ngoc((.015, .07, .06), (.05, .18, .15), 4, .02, .12)
    lien([((0, .03, .53), (.17, .15, .145)), ((0, .06, .42), (.15, .11, .18)), ((0, 0, .7), (.1, .09, .09)), ((-.14, .02, .66), (.09, .08, .08)), ((.14, .02, .66), (.09, .08, .08))], toc, .009, 3)
    vong((0, -.07, .575), .12, .016, g, 1.1, .85, True)
    for s in (-1, 1):
        tube([(s * .05, -.06, .7), (s * .26, -.08, .8)], .012, g, smooth=False)
        ball((s * .27, -.08, .81), .04, ngoc((.45, .0, .03), (.9, .08, .1), 7, .3))
        tube([(s * .27, -.09, .78), (s * .29, -.1, .66)], .006, g)
        ball((s * .29, -.1, .64), .022, g)
    ball((0, -.13, .625), .038, g, (1.3, .6, .9))
    # dai lua bay
    def dai(pts, w):
        o = tube(pts, w, ngoc((.5, .07, .16), (.85, .3, .36), 3, .2, .15), lambda t: .25 + .95 * math.sin(math.pi * t) ** .6, res=16)
        o.data.bevel_resolution = 6; o.data.twist_mode = 'MINIMUM'
    dai([(-.2, -.3, -.05), (-.55, -.25, .02), (-.66, -.05, .42), (-.34, .2, .8), (0, .24, .9), (.36, .2, .8), (.68, -.05, .4), (.54, -.25, .0), (.3, -.3, -.12), (.42, -.3, -.4), (.72, -.2, -.45), (.86, -.15, -.26)], .042)
    dai([(-.16, -.3, -.02), (-.4, -.35, -.2), (-.66, -.25, -.4), (-.62, -.2, -.62), (-.82, -.15, -.7)], .034)
    # de sen
    for k, (r, z, hh, m) in enumerate(((.66, -.82, .17, ngoc((.6, .18, .24), (.88, .5, .5), 4, .08, .12)), (.6, -.87, .1, j2))):
        for i in range(14):
            a = i * TAU / 14 + k * TAU / 28; c_, s_ = math.cos(a), math.sin(a)
            tube([(c_ * r * .66, s_ * r * .5, z - .08), (c_ * r, s_ * r * .72, z - .05), (c_ * r * 1.08, s_ * r * .79, z + hh * .55)], .1, m, lambda t: math.sin(math.pi * (t * .72 + .18)) * (1 - t * .55))
    lathe([(0, -.9), (.56, -.9), (.62, -.97), (0, -1.0)], dong(), N=64, sc=(1, .75, 1))
    vong((0, 0, -.95), .615, .022, g, 1, .75, True)

def h_trang():
    m, b, nt = nen('nguyet', Roughness=.55, Coat_Weight=.3)
    col = ramp(nt, nhieu(nt, 2.0, 10, .5), [(.36, (.34, .19, .08)), (.47, (.62, .4, .17)), (.54, (.92, .72, .38)), (.7, (1.0, .92, .66))])
    nt.links.new(col, b.inputs['Base Color'])
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5
    em = tron_mau(nt, ramp(nt, lw.outputs['Facing'], [(.55, (0, 0, 0)), (.95, (1, 1, 1))]), col, (1.0, .5, .12))
    nt.links.new(em, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .38
    bump(nt, b, nhieu(nt, 8, 8), .45, .035)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=7, radius=.86)
    random.seed(11); ho = []
    while len(ho) < 34:
        v = Vector((R(-1, 1), R(-1, .4), R(-1, 1)))
        if .2 < v.length < 1: ho.append((v.normalized() * .86, R(.05, .2) if len(ho) > 3 else R(.22, .3)))
    for v in bm.verts:
        d = 0
        for c, r in ho:
            q = (v.co - c).length / r
            if q < 1.35: d += r * (-.2 * max(0, 1 - q * q) + .075 * math.exp(-((q - 1) / .14) ** 2))
        d += .006 * noise.fractal(v.co * 3.5, 1, 2, 5)
        v.co *= 1 + d
    me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); add(me, m, (0, .1, .12))
    g = vang(); may = ngoc((.07, .12, .28), (.3, .42, .66), 3, .12, .12)
    def cuon(cx, cz, R_, s, y):
        p = [(cx + s * (R_ - R_ * .8 * i / 34) * math.cos(rad(90) - i * .27), y - i * .001, cz + (R_ - R_ * .8 * i / 34) * math.sin(rad(90) - i * .27)) for i in range(35)]
        tube(p, .034, g, lambda t: 1 - .55 * t)
    # hai dam may ngoc lam vien vang
    for cum in (((-.86, -.62, .26), (-.55, -.5, .33), (-.18, -.66, .27), (-.52, -.72, .3), (-1.02, -.72, .17), (.08, -.74, .16)),
                ((.62, -.58, .24), (.88, -.68, .2), (.4, -.72, .19), (1.06, -.76, .12))):
        lien([((x, -.82, z), (r, r * .55, r * .72)) for x, z, r in cum], may, .016, 3)
        for x, z, r in cum[:3]: cuon(x, z, r * .68, 1 if x > 0 else -1, -.82 - r * .57)
    tube([(-1.18, -.93, -.82), (-.6, -.96, -.9), (0, -.95, -.86), (.6, -.96, -.91), (1.18, -.93, -.84)], .028, g, lambda t: .3 + math.sin(math.pi * t))
    for x, z, r in ((-.92, .78, .12), (.95, .86, .09), (1.02, .1, .06)):
        pts = [(x + (r if i % 2 == 0 else r * .17) * math.cos(i * math.pi / 4 + math.pi / 2), z + (r if i % 2 == 0 else r * .17) * math.sin(i * math.pi / 4 + math.pi / 2)) for i in range(8)]
        tam(pts, .03, phat((1, .86, .5), 1.6), -.3, 0)

os.makedirs(OUT, exist_ok=True)
for ten in (DS if TEN == 'het' else TEN.split(',')):
    canh(); random.seed(sum(map(ord, ten))); globals()['h_' + ten]()
    S.render.filepath = f'{OUT}/{ten}.png'; bpy.ops.render.render(write_still=True); print('HINH', ten, flush=True)
