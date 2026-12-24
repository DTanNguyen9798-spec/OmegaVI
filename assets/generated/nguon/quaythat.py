# Hinh trong o quay cua Xuong Keo, Bui Do, Mo Vang theo huong ta thuc (thay ban do choi trong xuongkeo.py, caoboi.py, movang.py).
# Khong dung nhan vat: caoboi/schon, movang/schui van la ban cu.
# python quaythat.py <thu muc ra png> <ten,...|xuongkeo|caoboi|movang|het>     NHANH=1 dung thu nho; LUONG=4 so luong CPU
# python quaythat.py <thu muc ra png> xuat [ten,...]                           cat, can giua 320x320, vien toi, ghi ../<tro>/lop/s*.webp
# Can bpy, numpy, pillow, scikit-image. Canh, den, kim loai, son dung lai cua slhinh.py.
import os, sys
_G = os.path.dirname(os.path.abspath(__file__))
TRO = {'xuongkeo': 'chanh nho dau cam dua tao tim sao', 'caoboi': 'a k q ung noi ngua w2 w3 tem', 'movang': 'da den cuoc xe mu wild vang'}
TRO = {k: v.split() for k, v in TRO.items()}
QUANG = {'den': .55, 'mu': .5, 'noi': .4}   # hinh co lua, den: them quang sang luc nen
SANG = {'vang': 1.24, 'noi': 1.18, 'w2': 1.12, 'w3': 1.12, 'ung': 1.1, 'ngua': 1.08}   # nang sang luc nen de khong chim tren o toi

def nen_anh():
    from PIL import Image, ImageFilter, ImageChops, ImageEnhance
    ra_ = os.path.abspath(sys.argv[1]); chon = sys.argv[3].split(',') if len(sys.argv) > 3 else sum(TRO.values(), [])
    W = 320
    for g, ds in TRO.items():
        t = 0
        for n in ds:
            if n not in chon: continue
            a = Image.open(f'{ra_}/{n}.png').convert('RGBA')
            if n in SANG: al = a.getchannel('A'); a = ImageEnhance.Brightness(a.convert('RGB')).enhance(SANG[n]); a.putalpha(al)
            a = a.crop(a.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
            k = (W - 18) / max(a.size); a = a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.1, 60, 2))
            lop = Image.new('RGBA', (W, W)); lop.paste(a, ((W - a.width) // 2, (W - a.height) // 2 - 1)); al = lop.getchannel('A')
            ra = Image.new('RGBA', (W, W))
            for m, dy in ((al.filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v * .5)), 5), (al.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8)).point(lambda v: int(v * .8)), 0)):
                x = Image.new('RGBA', (W, W), (18, 6, 10, 0)); mm = Image.new('L', (W, W)); mm.paste(m, (0, dy)); x.putalpha(mm); ra.alpha_composite(x)
            ra.alpha_composite(lop)
            if n in QUANG:
                rgb = Image.composite(lop.convert('RGB'), Image.new('RGB', (W, W)), al); s = rgb.convert('L').point(lambda v: max(0, v - 205) * 5)
                q = Image.composite(rgb, Image.new('RGB', (W, W)), s); m = ImageChops.add(q.filter(ImageFilter.GaussianBlur(9)), q.filter(ImageFilter.GaussianBlur(24))).point(lambda v: int(v * QUANG[n]))
                a2 = ImageChops.lighter(ra.getchannel('A'), m.convert('L')); c = ImageChops.screen(ra.convert('RGB'), m); c.putalpha(a2); ra = c
            f = f'{_G}/../{g}/lop/s{n}.webp'; ra.save(f, quality=84, alpha_quality=80, method=6); t += os.path.getsize(f)
        if t: print('XUAT', g, t // 1024, 'KB')

if len(sys.argv) > 2 and sys.argv[2] == 'xuat':
    nen_anh(); sys.exit()

_s = open(_G + '/slhinh.py', encoding='utf8').read()
_s = _s[:_s.index("if TEN == 'xuat':")] + _s[_s.index('import bpy, bmesh'):_s.index('# ------------------------------------------------------------ 17 hinh')]
exec(_s)
import numpy as np
from skimage.measure import marching_cubes
from mathutils import Euler, Quaternion

# ============================================================ khoi bang truong khoang cach
def sdf(f, m, lo, hi, h=.02, mau=None):
    """f(X,Y,Z) am o trong; mau(p[n,3]) -> n,4 (alpha = do kim loai)"""
    if NHANH: h *= 1.5
    ax = [np.arange(a, b + h, h, dtype=np.float32) for a, b in zip(lo, hi)]; X, Y, Z = np.meshgrid(*ax, indexing='ij')
    v, t, _, _ = marching_cubes(np.asarray(f(X, Y, Z), np.float32), 0, spacing=(h,) * 3); v += np.array(lo)
    me = bpy.data.meshes.new('sdf'); me.from_pydata(v.tolist(), [], t[:, ::-1].tolist())
    if mau is not None: to_mau(me, mau(v))
    me.validate(); o = add(me, m); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return o
def to_mau(me, c):
    c = np.asarray(c, np.float32)
    if c.shape[1] == 3: c = np.c_[c, np.zeros(len(c), np.float32)]
    me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def cap(P, a, b, ra, rb, sy=1.0):
    X, Y, Z = P; a, b = np.array(a, float), np.array(b, float); d = b - a; L = d @ d
    t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / L, 0, 1)
    return np.sqrt((X - a[0] - t * d[0]) ** 2 + ((Y - a[1] - t * d[1]) / sy) ** 2 + (Z - a[2] - t * d[2]) ** 2) - (ra + (rb - ra) * t)
def ell(P, c, r, ry=0):
    x, y, z = P[0] - c[0], P[1] - c[1], P[2] - c[2]
    if ry: x, z = x * math.cos(ry) + z * math.sin(ry), -x * math.sin(ry) + z * math.cos(ry)
    k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2); k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
_Lat = {}
def nh3(X, Y, Z, fr, seed=0):
    """nhieu tron 0..1 tren luoi ngau nhien lap lai"""
    g = _Lat.setdefault(seed, np.random.default_rng(seed + 11).random((24,) * 3).astype(np.float32)); r = 0
    p = [np.asarray(a) * fr + 100.0 for a in (X, Y, Z)]; i = [np.floor(a).astype(int) for a in p]; f = [a - b for a, b in zip(p, i)]; f = [a * a * (3 - 2 * a) for a in f]
    for q in range(8):
        b = [(q >> k) & 1 for k in range(3)]; w = 1
        for k in range(3): w = w * (f[k] if b[k] else 1 - f[k])
        r = r + w * g[tuple((i[k] + b[k]) % 24 for k in range(3))]
    return r
def fbm(X, Y, Z, fr, n=4, seed=0): return sum(nh3(X, Y, Z, fr * 2 ** k, seed + k) * .5 ** k for k in range(n)) / sum(.5 ** k for k in range(n))
def lerp(a, b, t): t = np.clip(np.asarray(t), 0, 1)[..., None]; return np.asarray(a) * (1 - t) + np.asarray(b) * t
def bac(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def moi(f, *a, **k):
    t = set(C.objects); f(*a, **k); return [o for o in C.objects if o not in t]
def dat(ds, loc=(0, 0, 0), rot=(0, 0, 0), k=1):
    bpy.context.view_layer.update(); M = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*((k,) * 3 if not hasattr(k, '__len__') else k), 1))
    for o in ds:
        if o.parent is None: o.matrix_world = M @ o.matrix_world
    bpy.context.view_layer.update(); return ds
def bam(o, pts, off=.0):
    """chieu diem (x,z) len mat truoc cua vat"""
    bpy.context.view_layer.update(); r = []; Mi = o.matrix_world.inverted(); 
    for x, z in pts:
        ok, p, n, _ = o.ray_cast(Mi @ Vector((x, -5, z)), (Mi.to_3x3() @ Vector((0, 1, 0))).normalized())
        if ok: p = o.matrix_world @ p; n = (o.matrix_world.to_3x3() @ n).normalized(); r.append(tuple(p + n * off))
    return r
def net(P, n=12):
    """duong cong muot qua cac diem 2D"""
    Q = [P[0], *P, P[-1]]; f = lambda a, b, c, d, t: .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
    return [tuple(f(*(q[j] for q in Q[i:i + 4]), k / n) for j in range(len(P[0]))) for i in range(len(P) - 1) for k in range(n)] + [tuple(P[-1])]
def chi(o, pts, r, m, off=.004, dut=0):
    """chi may / day dinh sat mat vat; dut > 0: mui chi rieng"""
    p = bam(o, pts, off)
    if len(p) < 2: return
    if not dut: return tube(p, r, m, smooth=False)
    tich = 0; doan = [p[0]]
    for a, b in zip(p, p[1:]):
        tich += (Vector(a) - Vector(b)).length; doan.append(b)
        if tich > dut:
            if len(doan) > 2: tube(doan[:-1], r, m, smooth=False)
            tich = 0; doan = [b]
def rac(o, n, ham, dk=None):
    """rai ham(vi tri, phap tuyen) deu theo dien tich mat"""
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); me = e.to_mesh(); M = o.matrix_world
    ps = list(me.polygons); w = [p.area for p in ps]; k = 0
    for p in random.choices(ps, w, k=n * 4):
        c, nn = M @ p.center, (M.to_3x3() @ p.normal).normalized()
        if dk and not dk(c, nn): continue
        ham(c, nn); k += 1
        if k >= n: break
    e.to_mesh_clear()

# ============================================================ vat lieu
def kinhmau(nt, e0, e1):   # phia khuat den sang len: anh sang xuyen qua keo
    g = nt.nodes.new('ShaderNodeNewGeometry'); d = nt.nodes.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; d.inputs[1].default_value = Vector((.55, -.18, -.8)).normalized()
    nt.links.new(g.outputs['Normal'], d.inputs[0]); r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = -.5; r.inputs[2].default_value = .95; r.inputs[3].default_value = e0; r.inputs[4].default_value = e1; r.interpolation_type = 'SMOOTHSTEP'
    nt.links.new(d.outputs['Value'], r.inputs[0]); return r.outputs[0]
def keo(c, sang, e0=.04, e1=.75, rough=.07, vet=.0, sss=.5):
    """keo trong / thach: long sang o phia khuat den, mat bong uot, vien sam"""
    m, b, nt = nen('keo', Roughness=rough, Coat_Weight=1, Coat_Roughness=.02, IOR=1.45, Subsurface_Weight=sss, Subsurface_Scale=.15)
    if c is None:
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'mau'; col = a.outputs['Color']; em = col
    else:
        col = ramp(nt, nhieu(nt, 2.4, 4, .6), [(.3, tuple(x * .6 for x in c)), (.7, c)]); lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .45
        em = ramp(nt, lw.outputs['Facing'], [(.05, sang), (.55, c), (.95, tuple(x * .35 for x in c))])
    nt.links.new(col, b.inputs['Base Color']); nt.links.new(em, b.inputs['Emission Color']); nt.links.new(kinhmau(nt, e0, e1), b.inputs['Emission Strength'])
    if vet: bump(nt, b, nhieu(nt, 9, 3), vet, .03)
    return m
def theomau(rough=.4, coat=0, coatr=.1, b1=(40, .2), b2=None, sss=0, e=0, lech=.3):
    """mau dinh 'mau', alpha = kim loai; nhieu nho lam nhap nho va lech do bong"""
    m, b, nt = nen('tm', Coat_Weight=coat, Coat_Roughness=coatr, Subsurface_Weight=sss, Subsurface_Scale=.06)
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'mau'; ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .16; ao.samples = 6
    f = ramp(nt, ao.outputs['AO'], [(.2, (0, 0, 0)), (.8, (1, 1, 1))]); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .8
    nt.links.new(a.outputs['Color'], mx.inputs[6]); nt.links.new(f, mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color']); nt.links.new(a.outputs['Alpha'], b.inputs['Metallic'])
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value = max(.03, rough * (1 - lech)); r.inputs[4].default_value = min(1, rough * (1 + lech)); nt.links.new(nhieu(nt, 8, 7), r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Roughness'])
    if e: nt.links.new(a.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = e
    if b1: bump(nt, b, nhieu(nt, b1[0], 8), b1[1], .02)
    return m
def da_thuoc(c, rough=.36, hat=34):
    """da thuoc: van hat min, cho mon sang, khe toi"""
    m, b, nt = nen('dt', Coat_Weight=.35, Coat_Roughness=.22, Sheen_Weight=.1)
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .1; ao.samples = 6
    f = ramp(nt, ao.outputs['AO'], [(.3, (0, 0, 0)), (.92, (1, 1, 1))])
    s = ramp(nt, nhieu(nt, 3.2, 9, .5), [(.3, tuple(x * .42 for x in c)), (.56, c), (.78, tuple(min(1, x * 1.6 + .02) for x in c))])
    nt.links.new(tron_mau(nt, f, tuple(x * .12 for x in c), s), b.inputs['Base Color'])
    v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = hat; tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], v.inputs[0])
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value = rough * .7; r.inputs[4].default_value = rough * 1.5; nt.links.new(nhieu(nt, 6, 8), r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Roughness'])
    bump(nt, b, v.outputs['Distance'], .22, .012); return m
def go2(c, doc=(1.2, 1.2, 9), rough=.32, coat=.6, k=.25, son_=None, mon=.52):
    """go van doc theo truc; son_: lop son phu mon tray lo go"""
    m, b, nt = nen('go2', Roughness=rough, Coat_Weight=coat, Coat_Roughness=.12); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs[3].default_value = doc
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.5; n.inputs['Detail'].default_value = 10; n.inputs['Distortion'].default_value = .35
    nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs[0])
    col = ramp(nt, n.outputs[0], [(.3, tuple(x * .22 for x in c)), (.46, tuple(x * .7 for x in c)), (.55, c), (.7, tuple(min(1, x * 1.35) for x in c))])
    if son_:
        s = ramp(nt, n.outputs[0], [(.32, tuple(x * .3 for x in son_)), (.5, son_), (.68, tuple(min(1, x * 1.45 + .01) for x in son_))])
        n2 = nhieu(nt, 3.4, 11, .3); ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .55; nt.links.new(n.outputs[0], ad.inputs[0])
        s2 = nt.nodes.new('ShaderNodeMath'); s2.operation = 'MULTIPLY'; s2.inputs[1].default_value = .5; nt.links.new(n2, s2.inputs[0]); nt.links.new(s2.outputs[0], ad.inputs[2])
        col = tron_mau(nt, ramp(nt, ad.outputs[0], [(mon + .07, (0, 0, 0)), (mon + .1, (1, 1, 1))]), s, col)
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .09; ao.samples = 6
    nt.links.new(tron_mau(nt, ramp(nt, ao.outputs['AO'], [(.3, (0, 0, 0)), (.85, (1, 1, 1))]), tuple(x * .08 for x in c), col), b.inputs['Base Color'])
    bump(nt, b, n.outputs[0], k, .03); return m
def tray(c, lo=(.10, .045, .02), rough=.2, muc=.62, metal=0.0):
    """men / son tren sat: tray gi lo cho mon"""
    m, b, nt = nen('tray', Coat_Weight=.8, Coat_Roughness=.06); n = nhieu(nt, 3.4, 12, .4); f = ramp(nt, n, [(muc, (0, 0, 0)), (muc + .025, (1, 1, 1))])
    col = ramp(nt, nhieu(nt, 1.8, 6), [(.3, tuple(x * .55 for x in c)), (.7, c)]); gi = ramp(nt, nhieu(nt, 16, 6), [(.35, tuple(x * .4 for x in lo)), (.7, tuple(min(1, x * 2.2) for x in lo))])
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .1; ao.samples = 6
    nt.links.new(tron_mau(nt, ramp(nt, ao.outputs['AO'], [(.35, (0, 0, 0)), (.85, (1, 1, 1))]), tuple(x * .3 for x in lo), tron_mau(nt, f, col, gi)), b.inputs['Base Color'])
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value = rough; r.inputs[4].default_value = .75; nt.links.new(f, r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Roughness'])
    b.inputs['Metallic'].default_value = metal; iv = nt.nodes.new('ShaderNodeInvert'); nt.links.new(f, iv.inputs[1]); bump(nt, b, iv.outputs[0], .35, .02); return m
def kinh(c=(1, .95, .85), dac=.10):
    """kinh mong: nhin xuyen, mep phan chieu"""
    m, b, nt = nen('kinh', Roughness=.03, Metallic=0, Coat_Weight=1); b.inputs['Base Color'].default_value = rgba(c); lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value = dac; r.inputs[4].default_value = .85; nt.links.new(lw.outputs['Facing'], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Alpha']); return m
def lua_chay():
    """luoi lua: goc vang trang, ngon cam do; mau theo chieu cao the gioi"""
    m, b, nt = nen('lua_', Roughness=1); b.inputs['Base Color'].default_value = (0, 0, 0, 1); g = nt.nodes.new('ShaderNodeNewGeometry'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Position'], sx.inputs[0])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1.12; mr.inputs[2].default_value = -.52; nt.links.new(sx.outputs[2], mr.inputs[0]); lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .4
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .55; nt.links.new(lw.outputs['Facing'], ad.inputs[0]); nt.links.new(mr.outputs[0], ad.inputs[2])
    nt.links.new(ramp(nt, ad.outputs[0], [(.10, (1, .66, .12)), (.42, (1, .30, .012)), (.85, (.80, .055, .0)), (1, (.45, .015, .0))]), b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.25; return m
def sangkim(m, c, e):   # them chut sang nen de kim loai khong chim tren o toi
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value = rgba(c); b.inputs['Emission Strength'].default_value = e; return m
thep = lambda: sangkim(kim((.74, .80, .88), (.04, .05, .065), .26), (.35, .45, .6), .06)
bac_ = lambda: sangkim(kim((.95, .97, 1.0), (.14, .17, .24), .24), (.55, .68, .9), .16)
vangtho = lambda: sangkim(kim((1.0, .62, .13), (.34, .10, .006), .24), (1, .46, .04), .20)
sat = lambda: kim((.13, .13, .14), (.012, .01, .01), .4)
def den_diem(loc, e, c, r=.08):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = e; l.color = c; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); C.objects.link(o); o.location = loc
def kc(v0, v1, n=20): return [v0 + (v1 - v0) * i / n for i in range(n + 1)]
def tron_(r, y=0, n=64, cx=0, cz=0): return [(cx + r * math.cos(i * TAU / n), cz + r * math.sin(i * TAU / n)) for i in range(n)]
FT = '/usr/share/fonts/truetype/'
def chu3(t, c, size, m, day, bam_=.02, off=0, font=FT + 'dejavu/DejaVuSerif-Bold.ttf'):
    """chu noi, can giua theo khung that"""
    cu = bpy.data.curves.new('f', 'FONT'); cu.body = t; cu.size = size; cu.extrude = day; cu.bevel_depth = bam_; cu.bevel_resolution = 4; cu.offset = off; cu.resolution_u = 16
    if os.path.exists(font): cu.font = bpy.data.fonts.load(font, check_existing=True)
    cu.materials.append(m); o = bpy.data.objects.new('f', cu); C.objects.link(o); o.rotation_euler = (rad(90), 0, 0); bpy.context.view_layer.update()
    bb = [o.matrix_world @ Vector(v) for v in o.bound_box]; g = [(min(v[i] for v in bb) + max(v[i] for v in bb)) / 2 for i in range(3)]; o.location = Vector(c) - Vector(g); return o
def la2(c, d, rong, m, c1, c2, cong=.2, up=(0, -1, 0), long_=.35, rang=0, day=.02, M=26, N=10):
    """la: goc c, huong d, long mang, gan giua lom, ngon cong"""
    c, d = Vector(c), Vector(d); L = d.length; d /= L; u = Vector(up); u = (u - d * u.dot(d)).normalized(); s = d.cross(u); v = []; f = []; co = []
    for i in range(M + 1):
        t = i / M; w = rong * (math.sin(math.pi * min(1, t ** .72 * .985 + .015)) ** .85) * (1 + (rang * (1 if i % 4 < 2 else -.6) if 1 < i < M - 1 else 0)); p = c + d * L * t + u * cong * L * (math.sin(t * 2.2) - t * 1.3 if cong > 0 else t * t)
        for j in range(N + 1):
            q = j / N * 2 - 1; v.append(p + s * q * w + u * (long_ * w * abs(q) ** 1.4 + .012 * math.sin(i * 1.6 + abs(q) * 3))); k = abs(q) ** .6 * (.75 + .25 * math.sin(i * 1.6 + abs(q) * 3)); co.append((*lerp(c2, c1, k), 0))
    f = [(i * (N + 1) + j, i * (N + 1) + j + 1, (i + 1) * (N + 1) + j + 1, (i + 1) * (N + 1) + j) for i in range(M) for j in range(N)]
    me = bpy.data.meshes.new('la'); me.from_pydata([tuple(p) for p in v], [], f); to_mau(me, co); o = add(me, m); x = o.modifiers.new('s', 'SOLIDIFY'); x.thickness = day; return o
def duong(o, n, r=(.012, .028), dk=None):
    """tinh the duong bam tren mat"""
    m, b, _ = nen('duong', Roughness=.12, Coat_Weight=1, Subsurface_Weight=.4, Subsurface_Scale=.03); b.inputs['Base Color'].default_value = (1, .96, .9, 1); b.inputs['Emission Color'].default_value = (1, .9, .8, 1); b.inputs['Emission Strength'].default_value = .12
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); me = bpy.data.meshes.new('d'); bm.to_mesh(me); bm.free(); me.materials.append(m)
    def f(c, nn): add(me, m, tuple(c + nn * .004), (R(0, 6), R(0, 6), R(0, 6)), (R(*r), R(*r), R(*r)), False)
    rac(o, n, f, dk)
def xoan(pts, r, hai, so=10, cyc=True, n=14):
    """day keo xoan hai mau / thung ben: hai = ((mau,kl),(mau,kl))"""
    P = [Vector(p) for p in pts]; K = len(P); v = []; co = []; S_ = [0]
    for a, b in zip(P, P[1:] + P[:1]): S_.append(S_[-1] + (b - a).length)
    vg = round(S_[-1] * so) if cyc else S_[-1] * so
    for i, p in enumerate(P):
        t = (P[(i + 1) % K] - P[i - 1]).normalized() if cyc or 0 < i < K - 1 else (P[1] - P[0] if i == 0 else P[-1] - P[-2]).normalized(); u = Vector((0, -1, 0)); u = (u - t * u.dot(t)).normalized(); s = t.cross(u)
        for j in range(n):
            a = j * TAU / n; ph = (a / TAU * 2 + S_[i] / S_[-1] * vg) % 1; k = bac(.44, .5, ph) * (1 - bac(.94, 1, ph)); rr = r * (1 + .12 * math.cos(ph * TAU * 2)); v.append(tuple(p + (u * math.cos(a) + s * math.sin(a)) * rr)); co.append([x * (1 - k) + y * k for x, y in zip(hai[0], hai[1])])
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) % K * n + (j + 1) % n, (i + 1) % K * n + j) for i in range(K if cyc else K - 1) for j in range(n)]
    me = bpy.data.meshes.new('x'); me.from_pydata(v, [], f); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); to_mau(me, co); return add(me, theomau(.12, 1, .03, None))

# ============================================================ XUONG KEO
def h_chanh():   # keo chanh cung vo kinh xoan hai dau
    M_ = keo(None, None, .06, .62, .06); g = theomau(.16, 1, .04, (6, .25), sss=.3, e=.16, lech=.4)
    def vo():
        N, K = 160, 100; v = []; co = []
        for i in range(K + 1):
            t = i / K * 2 - 1; x = t * .66
            for j in range(N):
                a = j * TAU / N; r = .47 * max(0, 1 - abs(t) ** 2.4) ** .62; ph = (a / TAU * 7 + t * .9) % 1; s = bac(.0, .07, ph) * (1 - bac(.36, .43, ph)); r *= 1 + .02 * s + .035 * abs(t) ** 3 * math.sin(a * 22)
                v.append((x, r * math.cos(a), r * math.sin(a))); co.append((*lerp((1, .60, .005), (1, .93, .70), s), 0))
        f = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(K) for j in range(N)]
        me = bpy.data.meshes.new('v'); me.from_pydata(v, [], f); to_mau(me, co); add(me, M_)
        for s in (-1, 1):   # canh giay: xep nep xoe
            v = []; co = []; K2, N2 = 34, 220
            for i in range(K2 + 1):
                t = i / K2; r0 = .085 + .42 * bac(.05, 1, t) ** .9 if t > .12 else .085 + .10 * (1 - t / .12)
                for j in range(N2):
                    a = j * TAU / N2; w = abs(((a / TAU * 13 + .25 * t) % 1) * 2 - 1); r = r0 * (1 - .42 * bac(.05, .5, t) * w); x = s * (.60 + .52 * t + .05 * t * math.sin(a * 3 + s) + .05 * t * (1 - w))
                    v.append((x, r * math.cos(a) * .72, r * math.sin(a))); co.append((*lerp((1, .72, .03), (1, .97, .82), bac(.80, .86, t) * (1 - bac(.92, .96, t)) + .25 * (1 - w) * t), 0))
            f = [(i * N2 + j, i * N2 + (j + 1) % N2, (i + 1) * N2 + (j + 1) % N2, (i + 1) * N2 + j) for i in range(K2) for j in range(N2)]
            me = bpy.data.meshes.new('v'); me.from_pydata(v, [], f); to_mau(me, co); o = add(me, g); x = o.modifiers.new('s', 'SOLIDIFY'); x.thickness = .012
            xoan([(s * .625, .115 * math.cos(q * TAU / 40), .115 * math.sin(q * TAU / 40)) for q in range(40)], .035, ((.25, .62, .02, 0), (.85, 1, .5, 0)), 6)
    dat(moi(vo), rot=(0, rad(-28), rad(12)), k=.98)

def h_nho():
    ms = [keo((.20, .012, .42), (.72, .22, .95), .05, .8, .08), keo((.28, .015, .46), (.85, .30, .95), .05, .85, .08), keo((.13, .012, .36), (.52, .20, .95), .05, .75, .08)]
    ds = []
    for z, n, w, y0 in ((.36, 4, .70, 0), (.05, 5, .66, -.05), (-.28, 4, .50, -.05), (-.60, 3, .30, -.04), (-.93, 1, 0, 0)):
        for l in (1, 0):
            q = n - (0 if l == 0 else 1)
            for i in range(max(q, 1) if l == 0 or n > 1 else 0):
                x = (i - (q - 1) / 2) / max(1, n - 1) * 2 * w; ds.append((x + R(-.03, .03), (.18 if l else -.18) + y0 + abs(x) * .22, z + (.16 if l else 0) + R(-.035, .035) - abs(x) * -.05))
    for p in ds:
        r = R(.232, .262); o = ball(p, r, random.choice(ms), (1, 1, R(1.02, 1.12)), (R(-.2, .2), R(-.3, .3), 0))
    la_m = theomau(.3, .6, .1, (30, .15), sss=.25, e=.05)
    for d, w in (((-.80, -.22, .20), .30), ((.82, -.22, .14), .30), ((.18, -.36, .46), .22)): la2((0, -.1, .62), d, w, la_m, (.05, .30, .025), (.42, .75, .14), .22, long_=.3, rang=.13)
    go = go2((.32, .20, .07), (6, 6, 1)); tube([(.02, .05, .35), (0, 0, .72), (.05, 0, .98), (.16, .02, 1.12)], .05, go, lambda t: 1 - .15 * t)
    tube([(.02, -.05, .72), (-.25, -.12, .95), (-.42, -.16, .86), (-.36, -.18, .72), (-.26, -.18, .80), (-.33, -.19, .87)], .018, go, lambda t: 1 - .6 * t)

def h_dau():
    prof = muot([(0, -.98), (.17, -.93), (.42, -.70), (.66, -.30), (.77, .10), (.72, .40), (.52, .58), (.25, .62), (0, .60)], 14); rz = np.array([(z, r) for r, z in prof]); rz = rz[np.argsort(rz[:, 0])]
    hat = []
    for i in range(150):
        z = -.93 + 1.47 * ((i + .5) / 150); a = i * 2.39996; r = np.interp(z, rz[:, 0], rz[:, 1]); 
        if random.random() < min(1, r / .74): hat.append((r * math.cos(a), r * math.sin(a), z))
    H = np.array(hat); bpy_r = lambda z: np.interp(z, rz[:, 0], rz[:, 1])
    N, K = 300, 230; v = []; co = []
    for i in range(K + 1):
        s = i / K; q = prof[min(len(prof) - 1, int(s * (len(prof) - 1)))]; q2 = prof[min(len(prof) - 1, int(s * (len(prof) - 1)) + 1)]; t = s * (len(prof) - 1) % 1; r, z = q[0] + (q2[0] - q[0]) * t, q[1] + (q2[1] - q[1]) * t
        for j in range(N): a = j * TAU / N; k = 1 + .025 * math.cos(3 * a + .5); v.append((r * k * math.cos(a), r * k * math.sin(a), z))
    v = np.array(v); HK = H * np.c_[1 + .025 * np.cos(3 * np.arctan2(H[:, 1], H[:, 0]) + .5), 1 + .025 * np.cos(3 * np.arctan2(H[:, 1], H[:, 0]) + .5), np.ones(len(H))]
    dd = np.full(len(v), 9.)
    for h in HK: dd = np.minimum(dd, np.linalg.norm(v - h, axis=1))
    lom = np.exp(-(dd / .052) ** 2); n = v * np.array([1, 1, .5]); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-6)[:, None]
    p = v - n * (.05 * lom)[:, None] + n * (.018 * bac(.05, .11, dd))[:, None]
    c = lerp((.80, .008, .018), (1, .28, .10), bac(.30, .64, v[:, 2])); c = c * (1 - .45 * lom)[:, None]
    f = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(K) for j in range(N)]
    me = bpy.data.meshes.new('d'); me.from_pydata(p.tolist(), [], f); to_mau(me, c); add(me, keo(None, None, .05, .55, .07))
    hm = son((.95, .62, .12), rough=.2)
    for h in HK:
        d = Vector((h[0], h[1], h[2] * .5)).normalized(); o = ball(tuple(Vector(h) - d * .022), .03, hm, (.62, .5, 1.05), seg=14); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('-Y', 'Z')
    lm = theomau(.32, .5, .12, (30, .15), sss=.25, e=.05)
    for i in range(11):
        a = i * TAU / 11 + .2; k = R(.62, .8); la2((.05 * math.cos(a), .05 * math.sin(a), .64), (k * math.cos(a), k * math.sin(a), R(.10, .28) if i % 2 else R(-.10, .05)), .15, lm, (.05, .32, .02), (.45, .78, .12), .28, up=(0, 0, 1), long_=.3)
    tube([(0, 0, .6), (.02, 0, .82), (.10, .02, 1.02)], .05, son((.22, .42, .05), rough=.35), lambda t: 1 - .25 * t)

def h_cam():   # lat cam thach tam duong
    def f():
        Rn = 1.0; vo = theomau(.34, .7, .08, (46, .35), sss=.2, e=.06)
        P = [(0, .15), (.90, .15), (.955, .165), (1.02, .13), (1.055, .05), (1.055, -.07), (1.0, -.16), (0, -.17)]
        o = lathe(muot(P, 5), None, N=160); me = o.data; z = np.array([p.co[:] for p in me.vertices]); r = np.hypot(z[:, 0], z[:, 1])
        to_mau(me, lerp((1, .82, .50), (1, .25, .005), bac(.92, .965, r))); me.materials.append(vo)
        tep = keo((1, .27, .004), (1, .62, .10), .10, .62, .08)
        nt = tep.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs[3].default_value = (3.2, 15, 6); vv = nt.nodes.new('ShaderNodeTexVoronoi'); vv.feature = 'SMOOTH_F1'; nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], vv.inputs[0]); vv.inputs['Scale'].default_value = 1.0
        bu = nt.nodes.new('ShaderNodeBump'); bu.invert = True; bu.inputs['Strength'].default_value = 1; bu.inputs['Distance'].default_value = .09; nt.links.new(vv.outputs['Distance'], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
        n = 9; h = math.pi / n
        def mui(X, Y, Z):   # mot mui cam huong theo +x, bo tron
            A = np.abs(np.arctan2(Y, X)); r = np.hypot(X, Y); d2 = smax(np.where(A < 1.5, r * np.sin(np.minimum(A - h, 1.5)), r) + .030, r - .875, .10); d2 = smax(d2, .10 - r, .05); return smax(d2, np.abs(Z) - .22 + np.maximum(0, d2 + .09) * .55, .07)
        o0 = sdf(mui, tep, (.05, -.36, -.3), (.93, .36, .3), .012)
        for i in range(1, n): o = add(o0.data, tep, rot=(0, 0, i * TAU / n + .09))
        o0.rotation_euler = (0, 0, .09)
        t = [x for x in C.objects if x.type == 'MESH']; bpy.context.view_layer.update()
        duong(t[0], 330, (.022, .05), lambda c, nn: math.hypot(c.x, c.y) > .97 and c.z > -.08)
    dat(moi(f), rot=(rad(68), rad(0), rad(0)), k=1.0); dat([o for o in C.objects if o.type == 'MESH'], rot=(0, 0, rad(-24)))

def h_dua():
    n1 = 13; a0, b0 = .60, .80
    def gan(a, t):
        u = (a / TAU * n1 + t * 7.5) % 1; w = (a / TAU * n1 - t * 7.5) % 1; k = min(u, 1 - u, w, 1 - w) * 2; return bac(0, .32, k) * .7 + .3 * k, k
    N, K = 420, 300; v = []; co = []
    for i in range(K + 1):
        t = i / K; th = (t * .97 + .015) * math.pi; r = a0 * math.sin(th) ** .72; z = -b0 * math.cos(th)
        for j in range(N):
            a = j * TAU / N; g, k = gan(a, t * .98); d = .075 * g * min(1, r / .3) + .035 * math.exp(-((1 - k) / .16) ** 2); v.append(((r + d) * math.cos(a), (r + d) * math.sin(a), z)); c = lerp((.45, .10, .004), (1, .52, .012), bac(.02, .35, k)); co.append((*lerp(c, (.62, .26, .02), .85 * math.exp(-((1 - k) / .12) ** 2)), 0))
    f = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(K) for j in range(N)]
    me = bpy.data.meshes.new('d'); me.from_pydata(v, [], f); to_mau(me, co); add(me, keo(None, None, .10, .75, .07), (0, 0, -.42))
    lm = theomau(.28, .7, .1, (24, .15), sss=.25, e=.06)
    for q, (n, dai, nga, w) in enumerate(((9, .62, .95, .13), (9, .80, .62, .13), (8, .95, .34, .12), (5, 1.02, .12, .10))):
        for i in range(n):
            a = i * TAU / n + q * .37; L = dai * R(.88, 1.08); la2((.13 * math.cos(a), .13 * math.sin(a), .30), (L * nga * math.cos(a) * .8, L * nga * math.sin(a) * .8, L * (1.05 - nga * .45)), w, lm, (.02, .24, .03), (.30, .66, .12), -.20, up=(-math.cos(a), -math.sin(a), .3), long_=.5)

def h_tao():   # tao xanh nhung duong thang
    pf = muot([(0, -.62), (.12, -.68), (.30, -.72), (.52, -.60), (.74, -.25), (.80, .10), (.72, .40), (.50, .58), (.28, .58), (.12, .47), (0, .40)], 16)
    lam = np.array(pf); o = lathe(pf, None, N=200, gan=lambda a, z: 1 + .03 * math.cos(5 * a) * max(0, -z)); me = o.data
    p = np.array([q.co[:] for q in me.vertices]); a = np.arctan2(p[:, 1], p[:, 0]); s = fbm(np.cos(a) * 3, np.sin(a) * 3, p[:, 2] * .6, 4, 3, 3); d = fbm(p[:, 0], p[:, 1], p[:, 2], 1.4, 2, 9)
    c = lerp((.20, .48, .012), (.62, .85, .08), bac(.3, .7, s)); c = lerp(c, (.80, .16, .03), .55 * bac(.52, .75, d)); to_mau(me, c); me.materials.append(keo(None, None, .04, .32, .08, sss=.25))
    # vo duong: om nua tren, chay thanh giot
    G = [(R(0, TAU), R(.16, .5), R(.09, .15)) for _ in range(5)] + [(rad(-150), .30, .13), (rad(-118), .62, .14), (rad(-85), .34, .12), (rad(-55), .74, .15), (rad(-22), .42, .13)]
    Pz, Pr = lam[:, 1], lam[:, 0]; seg = np.array([[x, y] for x, y in zip(Pr, Pz)]); day_ = np.concatenate([a + (b - a) * np.linspace(0, 1, 12)[:, None] for a, b in zip(seg, seg[1:])])
    br = np.linalg.norm(np.stack(np.meshgrid(np.arange(0, 1.6, .02), np.arange(-1, 1, .02), indexing='ij'), -1)[:, :, None] - day_[None, None], axis=3).min(2)   # bang khoang cach toi bien dang tao
    def f(X, Y, Z):
        r = np.hypot(X, Y); a = np.arctan2(Y, X); i = np.clip(r / .02, 0, 78.9); j = np.clip((Z + 1) / .02, 0, 98.9); i0, j0 = i.astype(int), j.astype(int); u, v = i - i0, j - j0; d = (br[i0, j0] * (1 - u) + br[i0 + 1, j0] * u) * (1 - v) + (br[i0, j0 + 1] * (1 - u) + br[i0 + 1, j0 + 1] * u) * v
        trong = np.interp(Z, seg[60:128, 1], seg[60:128, 0]) > r; trong &= Z < .57; d = np.where(trong, -d, d)
        z0 = .30 + .04 * np.sin(a * 3)
        for g, L, w in G: da = np.abs((a - g + math.pi) % TAU - math.pi); z0 = z0 - L * np.exp(-(da / w) ** 4)
        dd = np.zeros_like(d)
        for g, L, w in G: da = np.abs((a - g + math.pi) % TAU - math.pi) * .75; dd = np.maximum(dd, .05 * np.exp(-(da ** 2 + (Z - (.26 - L)) ** 2) / .010))
        return smax(d - .055 - dd, z0 - Z, .07)
    dg = keo((.50, .15, .012), (1, .52, .10), .03, .48, .06); od = sdf(f, dg, (-.98, -.98, -.75), (.98, .98, .78), .016); x = od.modifiers.new('s', 'SMOOTH'); x.factor = .6; x.iterations = 12
    hm = go2((.62, .38, .16), (3, 3, 3), .4, .4); 
    def lac(c_, nn): o = ball(tuple(c_), R(.03, .05), hm, (R(.8, 1.3), R(.7, 1), R(.5, .8)), (R(0, 6), R(0, 6), R(0, 6)), 10)
    rac(od, 95, lac, lambda c_, nn: nn.z > .15 and c_.z > .34 and c_.x ** 2 + c_.y ** 2 > .03)
    tube([(0, 0, .3), (.03, 0, .85), (.10, 0, 1.28)], .062, go2((.70, .46, .22), (7, 7, .8), .5, .2), smooth=False); ball((0, 0, .50), .30, dg, (1, 1, .38))
    dat([o for o in C.objects if o.type != 'LIGHT' and o.type != 'CAMERA'], rot=(rad(8), rad(5), 0))

def h_tim():
    def f(X, Y, Z):
        x, y, z = X / .92, Y / .62, Z / .92 + .12; return (((x * x + 2.25 * y * y + z * z - 1) ** 3 - x * x * z ** 3 - .1125 * y * y * z ** 3)) * .15
    o = sdf(f, keo((.86, .008, .13), (1, .30, .50), .05, .72, .05), (-1.25, -.6, -1.15), (1.25, .6, 1.25), .02); s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 8
    # vien ngoc duong quanh mep
    pts = []
    for i in range(240):
        a = i * TAU / 240; d = Vector((math.cos(a), 0, math.sin(a))); lo, hi = 0, 1.5
        for _ in range(24):
            mi = (lo + hi) / 2; lo, hi = (mi, hi) if f(np.float64(d.x * mi), 0., np.float64(d.z * mi)) < 0 else (lo, mi)
        pts.append(tuple(d * lo))
    P = [Vector(p) for p in pts]; T_ = 0; nx = 0; bt = .152; L = sum((a - b).length for a, b in zip(P, P[1:] + P[:1])); so = round(L / bt); bt = L / so
    ng = nen('ngoctrai', Roughness=.14, Coat_Weight=1, Coat_Roughness=.03, Subsurface_Weight=.4, Subsurface_Scale=.05); ng[1].inputs['Base Color'].default_value = (1, .80, .80, 1); ng[1].inputs['Emission Color'].default_value = (1, .72, .76, 1); ng[1].inputs['Emission Strength'].default_value = .32
    for a, b in zip(P, P[1:] + P[:1]):
        l = (a - b).length
        while nx <= T_ + l and nx < L - .001: q = a.lerp(b, (nx - T_) / l); ball(tuple(q * 1.02), .088, ng[0], seg=28); nx += bt
        T_ += l
    # hoa tiet tim nho noi giua
    Q = [(.34 * 16 * math.sin(t) ** 3 / 16, .34 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in kc(0, TAU, 72)[:-1]]
    p = bam(o, [(x * 1.35, z * 1.35 + .08) for x, z in Q], .0); tube(p, .028, keo((1, .32, .50), (1, .75, .82), .2, .7), cyc=True, smooth=False)

def saopt(n, R1, R2, tr=.0, a0=math.pi / 2, k=8):
    p = [((R1 if i % 2 == 0 else R2) * math.cos(a0 + i * math.pi / n), (R1 if i % 2 == 0 else R2) * math.sin(a0 + i * math.pi / n)) for i in range(2 * n)]
    if not tr: return p
    r = []
    for i in range(2 * n):   # bo tron goc bang Bezier bac hai
        a, b, c = Vector(p[i - 1]), Vector(p[i]), Vector(p[(i + 1) % (2 * n)]); u = b + (a - b).normalized() * tr; w = b + (c - b).normalized() * tr
        r += [tuple(u * (1 - t) ** 2 + b * 2 * t * (1 - t) + w * t * t) for t in kc(0, 1, k)]
    return r
def saokeo():   # vang tuoi o giua, ho phach o ria, bui duong lap lanh ben trong
    m = keo((1, .46, .004), (1, .80, .16), .16, .75, .05); nt = m.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); tc = nt.nodes.new('ShaderNodeTexCoord'); l = nt.nodes.new('ShaderNodeVectorMath'); l.operation = 'LENGTH'; nt.links.new(tc.outputs['Object'], l.inputs[0])
    c = ramp(nt, l.outputs['Value'], [(.30, (1, .74, .07)), (.62, (1, .50, .008)), (.95, (.85, .20, .0))]); v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 15; nt.links.new(tc.outputs['Object'], v.inputs[0])
    c = tron_mau(nt, ramp(nt, v.outputs['Distance'], [(.10, (1, 1, 1)), (.17, (0, 0, 0))]), c, (1, .95, .62)); nt.links.new(c, b.inputs['Emission Color']); nt.links.new(c, b.inputs['Base Color']); return m
def h_sao():   # sao keo vang, vien keo gay xoan
    V = saopt(5, 1.12, .66, .20); A = np.array(V); B = np.roll(A, -1, 0)
    def f(X, Y, Z):
        x, z = X[:, 0, :], Z[:, 0, :]; d = np.full(x.shape, 9.); tr = np.zeros(x.shape, bool)
        for a, b in zip(A, B):
            e = b - a; t = np.clip(((x - a[0]) * e[0] + (z - a[1]) * e[1]) / max(1e-9, e @ e), 0, 1); d = np.minimum(d, np.hypot(x - a[0] - t * e[0], z - a[1] - t * e[1]))
            if abs(e[1]) > 1e-9: tr ^= ((a[1] > z) != (b[1] > z)) & (x < e[0] * (z - a[1]) / e[1] + a[0])
        d = np.where(tr, -d, d); H_ = .13 + .20 * np.sqrt(np.clip(-d / .45, 0, 1)); return np.maximum(d[:, None, :], np.abs(Y) - H_[:, None, :])
    o = sdf(f, saokeo(), (-1.2, -.45, -1.1), (1.2, .45, 1.25), .02); s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 14; s.factor = .6
    q = []; K = len(V)
    for i in range(K): a, b = V[i], V[(i + 1) % K]; m = max(1, round(math.dist(a, b) / .03)); q += [(a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m) for j in range(m)]
    xoan([(x * 1.03, -.06, z * 1.03) for x, z in q], .092, ((.86, .008, .05, 0), (1, .93, .86, 0)), 5.2)
    for i in range(5):
        a = math.pi / 2 + i * TAU / 5; c = [((.05, .45, .95), (.4, .85, 1)), ((.95, .06, .35), (1, .5, .7)), ((.25, .75, .06), (.7, 1, .3)), ((.55, .10, .90), (.85, .5, 1)), ((.95, .20, .01), (1, .6, .2))][i]; ball((1.10 * math.cos(a), -.1, 1.10 * math.sin(a)), .165, keo(*c, .1, .8, .05), seg=40)

# ============================================================ THI TRAN BUI DO
def chugo(t, son_, go=(.55, .30, .12)):
    dg = kim((.86, .52, .18), (.05, .022, .008), .3)
    chu3(t, (0, .06, 0), 2.35, dg, .16, .05, .085); chu3(t, (0, -.10, 0), 2.35, sat(), .06, .012, .028)
    o = chu3(t, (0, -.20, 0), 2.35, go2(go, (.9, 4, 7), .42, .35, .7, son_, .535), .10, .045, -.028); return o
def dinh(ds, r=.042, y=-.355):
    for x, z in ds: ball((x, y, z), r, kim((.95, .72, .36), (.06, .03, .01), .22), (1, .6, 1), seg=24); vong((x, y + .02, z), r * 1.15, .012, sat())
def h_a():
    chugo('A', (.62, .012, .012)); dinh([(-.44, -.56), (.45, -.56), (0, .50)]); dat([o for o in C.objects if o.type in ('FONT', 'MESH', 'CURVE')], rot=(rad(-3), 0, rad(-9)))
def h_k():
    chugo('K', (.012, .10, .46)); dinh([(-.44, .49), (-.44, -.53), (.46, -.53), (.38, .49)]); dat([o for o in C.objects if o.type in ('FONT', 'MESH', 'CURVE')], rot=(rad(-3), 0, rad(-9)))
def h_q():
    chugo('Q', (.02, .26, .05)); dinh([(-.45, .08), (.42, .08), (0, .57)]); dat([o for o in C.objects if o.type in ('FONT', 'MESH', 'CURVE')], rot=(rad(-3), 0, rad(-9)))

def h_ung():
    zr = [-1.0, -.55, -.30, 0, .4, .8, 1.3]; rr = [.30, .30, .285, .31, .37, .405, .42]; cx = lambda z: np.interp(z, [-1, -.4, .2, 1.3], [.40, .36, .30, .30])
    xs = [-1.16, -1.05, -.85, -.5, -.1, .3, .62, .72]; wy = [.03, .13, .21, .27, .25, .23, .22, .10]; zt = [-.70, -.62, -.55, -.42, -.18, .0, -.2, -.45]; zb = [-.74, -.80, -.84, -.82, -.72, -.58, -.56, -.50]
    def than(X, Y, Z, no=0):
        r = np.interp(Z, zr, rr) + no; ong = (np.sqrt((X - cx(Z)) ** 2 + (Y / .84) ** 2) - r) * .95
        W, T, B = (np.interp(X, xs, q) for q in (wy, zt, zb)); W = np.maximum(W + no, .02); hz = np.maximum((T - B) / 2 + no, .02)
        chan = (np.sqrt((Y / W) ** 2 + ((Z - (T + B) / 2) / hz) ** 2) - 1) * np.minimum(W, hz); chan = np.maximum(chan, np.maximum(X - .72, -1.17 - X))
        ong = np.maximum(ong, -.62 - Z); return smin(ong, chan, .16)
    def f(X, Y, Z):
        d = than(X, Y, Z); mep = 1.12 - .26 * np.exp(-((X - .30) / .17) ** 2) + .02 * np.abs(X - .3); trong = np.sqrt((X - cx(Z)) ** 2 + (Y / .84) ** 2) - np.interp(Z, zr, rr) + .05
        d = smax(d, Z - mep, .03); d = smax(d, -np.maximum(trong, .1 - Z), .02)
        nhan = .010 * np.sin(Z * 34 + X * 9) * np.exp(-((Z + .28) / .16) ** 2) + .012 * (fbm(X, Y, Z, 3, 3) - .5); mui = .016 * bac(-.02, .02, -.60 - X - .10 * np.cos(Y * 9) + (Z + .6) * .3); return d + nhan - mui
    da = da_thuoc((.30, .062, .018), .32); o = sdf(f, da, (-1.25, -.5, -.95), (.85, .5, 1.25), .016); s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 2
    # de va got
    den_ = da_thuoc((.06, .028, .014), .4, 50); n = 60; ngoai = [(x, (np.interp(x, xs, wy) + .035)) for x in kc(-1.17, .70, n)]; v = []; 
    for lop in (0, 1):
        for x, w_ in ngoai: z = np.interp(x, xs, zb) + (.03 if lop == 0 else -.045); v += [(x, -w_, z), (x, w_, z)]
    m2 = 2 * (n + 1); F = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)] + [(m2 + 2 * i, m2 + 2 * i + 1, m2 + 2 * i + 3, m2 + 2 * i + 2) for i in range(n)] + [(2 * i + s, 2 * i + 2 + s, m2 + 2 * i + 2 + s, m2 + 2 * i + s) for i in range(n) for s in (0, 1)] + [(0, 1, m2 + 1, m2), (2 * n, 2 * n + 1, m2 + 2 * n + 1, m2 + 2 * n)]
    bev(add(mesh(v, F), go2((.34, .17, .07), (2, 2, 9), .4), smooth=False), .015)
    for k in range(5):
        z = -.63 - k * .085; a = 1 - k * .045; bev(add(mesh([(x, y, zz) for zz in (z, z - .078) for x, y in ((.24 + k * .012, -.24 * a), (.70 * a + .02, -.22 * a), (.70 * a + .02, .22 * a), (.24 + k * .012, .24 * a))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]), go2((.22, .10, .04) if k % 2 else (.32, .16, .07), (9, 2, 2), .4) if k < 4 else sat(), smooth=False), .018)
    kem = son((.95, .70, .32), rough=.45); lam = da_thuoc((.012, .26, .27), .3, 40)
    # hoa van khau: lua, kim cuong, vien mieng
    for s in (-1, 1):
        for q in range(3):
            k = q * .055; chi(o, net([(.30 + s * (.02 + k * .2), .72 - k * 1.5), (.30 + s * (.20 - k), .52 - k), (.30 + s * (.07 - k * .3), .30), (.30 + s * (.22 - k), .05 + k), (.31 + s * .02, -.16 + k * 1.6)], 14), .0115, kem, .004, .05)
    tr = [(.30 + a * .30, 1.06 - .26 * math.exp(-(a * .30 / .17) ** 2)) for a in kc(-1.1, 1.1, 40)]; chi(o, tr, .024, lam, .0); chi(o, [(x, z - .06) for x, z in tr], .0105, kem, .003, .05)
    st = bam(o, [(.30 + x * .15, .42 + z * .15) for x, z in saopt(5, 1, .42)], .012); y = min(p[1] for p in st) - .008; tam([(.30 + x * .15, .42 + z * .15) for x, z in saopt(5, 1, .42)], .05, bac_(), y, .012)
    chi(o, net([(-.60, -.30), (-.66, -.44), (-.60, -.56), (-.68, -.70), (-.66, -.80)], 10), .012, kem, .004, .045); chi(o, net([(-.02, -.06), (-.12, -.36), (.10, -.52), (.55, -.42)], 14), .012, kem, .004, .05)
    # dai co chan va cua ngua
    dai = net([(.02, -.17), (.18, -.33), (.42, -.40), (.68, -.38)], 14); chi(o, dai, .042, da_thuoc((.05, .02, .012), .3)); p = bam(o, [(.30, -.375)], .03)[0]; o2 = lathe([(0, .05), (.05, .05), (.09, .02), (.115, .035), (.12, 0), (0, 0)], bac_(), p, 40, rot=(rad(90), 0, 0)); ball((p[0], p[1] - .05, p[2]), .035, keo((.01, .40, .42), (.3, .9, .85), .1, .5), seg=20)
    b = bac_(); tube([(.28, -.27, -.50), (.55, -.27, -.50), (.76, -.14, -.48), (.80, 0, -.48), (.76, .14, -.48), (.5, .27, -.50)], .032, b); tube([(.80, 0, -.48), (.95, 0, -.44), (1.03, 0, -.50)], .034, b); 
    tam([(1.06 + x, -.53 + z) for x, z in saopt(8, .19, .085)], .035, b, -.018, .006); ball((1.06, -.03, -.53), .042, vang(), seg=20)
    dat([o for o in C.objects if o.type not in ('LIGHT', 'CAMERA')], rot=(rad(5), rad(-4), rad(16)))

def h_noi():
    g = tray((.030, .032, .038), (.10, .04, .015), .34, .66, .6); 
    P = muot([(0, -.62), (.30, -.60), (.60, -.46), (.80, -.16), (.80, .14), (.68, .34), (.62, .42), (.70, .50)], 10) + [(.76, .52), (.77, .58), (.70, .60), (.62, .56), (.58, .40)]; o = lathe(P, g, N=140); 
    for z, r in ((.16, .812), (-.02, .835)): vong((0, 0, z), r, .018, g, ngang=True)
    n = 0
    for a in (rad(-120), rad(-60), rad(90)): tube([(.45 * math.cos(a), .45 * math.sin(a), -.48), (.60 * math.cos(a), .60 * math.sin(a), -.70), (.64 * math.cos(a), .64 * math.sin(a), -.92)], .085, g, lambda t: 1 - .3 * t)
    dg = kim((.90, .50, .17), (.06, .025, .01), .26)
    for s in (-1, 1): vong((s * .83, 0, .33), .10, .032, dg); ball((s * .72, 0, .40), .07, g)
    tube([(-.86, .0, .40), (-.90, .10, .74), (-.55, .16, 1.02), (0, .18, 1.12), (.55, .16, 1.02), (.90, .10, .74), (.86, .0, .40)], .034, dg); tube([(-.24, .18, 1.10), (0, .18, 1.12), (.24, .18, 1.10)], .066, go2((.45, .20, .07), (1, 6, 6)))
    # ngoi sao dap noi
    y = -.80; tam([(x * .24, -.13 + z * .24) for x, z in saopt(5, 1, .42)], .08, dg, y - .055, .02)
    # nuoc sot va dau
    sot = keo((.26, .03, .006), (.7, .16, .03), .04, .2, .06); ball((0, 0, .42), .62, sot, (1, 1, .38))
    ms = [keo(c, tuple(min(1, x * 1.8 + .06) for x in c), .03, .3, .10, sss=.2) for c in ((.52, .055, .015), (.42, .035, .012), (.66, .13, .03), (.34, .025, .012))]
    me = []
    def hat_():
        pts = [(math.cos(t) * .1, 0, math.sin(t) * .1) for t in kc(rad(25), rad(155), 6)]; return pts
    for i in range(150):
        r = math.sqrt(R(0, 1)) * .60; a = R(0, TAU); z = .42 + .29 * (1 - (r / .62) ** 2) + R(-.01, .05); d = Euler((R(-.9, .9), R(0, 6), R(0, 6))).to_matrix(); c = Vector((r * math.cos(a), r * math.sin(a), z))
        tube([tuple(c + d @ (Vector(p) * 1.0 - Vector((0, 0, .06)))) for p in hat_()], .062, ms[i % 4], lambda t: .72 + .30 * math.sin(math.pi * t) - (.35 if t in (0, 1) else 0), res=5)
    gg = go2((.58, .33, .13), (6, 6, 1), .4); tube([(.12, -.05, .60), (.42, -.10, 1.02)], .048, gg, smooth=False); ball((.43, -.10, 1.04), .062, gg)
    for i in range(6): a = R(0, TAU); r = R(.1, .45); la2((r * math.cos(a), r * math.sin(a) - .1, .74), (R(-.12, .12), R(-.12, .12), .03), .035, theomau(.35, .5), (.06, .30, .02), (.4, .7, .15), .2, up=(0, 0, 1))
    # lua va cui
    lm = lua_chay(); 
    for i in range(19):
        x = -.86 + 1.72 * i / 18 + R(-.03, .03); y = R(-.42, .30); h = R(.30, .60) * (1 - .35 * abs(x)); u = R(-.10, .10); tube([(x, y, -1.12), (x + u, y, -1.12 + h * .35), (x - u * .8, y, -1.12 + h * .7), (x + u * 1.3, y, -1.12 + h)], .105, lm, lambda t: max(.02, .55 + 1.3 * t * (1 - t) * 1.6 - .55 * t ** 1.2 - .02))
    th = go2((.20, .085, .035), (1.2, 7, 7), .75, 0, .9); den_diem((0, -.55, -.95), 26, (1, .36, .06), .15); den_diem((0, .3, -.8), 14, (1, .4, .08), .2)
    for p0, p1 in (((-.95, -.25, -1.14), (.70, .20, -1.08)), ((.95, -.30, -1.14), (-.72, .20, -1.10)), ((-.5, -.42, -1.17), (.55, -.46, -1.17))): tube([p0, tuple((Vector(p0) + Vector(p1)) / 2 + Vector((0, 0, .02))), p1], .098, th, res=6); [ball(p, .092, go2((.72, .42, .18), (9, 9, 9), .6, 0), (.25, .95, .95), seg=20) for p in (p0, p1)]

def h_ngua():   # dau ngua go cham, day cuong do
    def f(X, Y, Z):
        P = (X, Y, Z); d = cap(P, (.42, 0, -1.02), (.44, 0, -.45), .50, .42, .62); d = smin(d, cap(P, (.44, 0, -.45), (.22, 0, .30), .42, .27, .62), .14)
        d = smin(d, cap(P, (.22, 0, .30), (.02, 0, .62), .27, .21, .74), .12)
        dau = smin(cap(P, (.0, 0, .58), (-.42, 0, .13), .215, .165, .82), ell(P, (-.02, 0, .36), (.27, .19, .26), .7), .09); dau = smin(dau, cap(P, (-.42, 0, .13), (-.70, 0, -.13), .16, .135, .84), .08); dau = smin(dau, ell(P, (-.735, 0, -.135), (.155, .125, .15), .7), .05)
        dau = smin(dau, cap(P, (-.46, 0, -.06), (-.60, 0, -.25), .10, .085, .85), .05); d = smin(d, dau, .07)
        for s in (-1, 1): 
            tai = cap(P, (.06, s * .10, .74), (.11, s * .14, 1.12), .105, .012); tai = smax(tai, -cap(P, (.045, s * .10 - .05, .80), (.08, s * .13 - .04, 1.02), .05, .01), .02); d = smin(d, tai, .05)
            d = smin(d, cap(P, (-.02, s * .165, .615), (-.20, s * .148, .52), .042, .03), .04)   # go may
            d = smax(d, -ell(P, (-.125, s * .20, .475), (.085, .06, .06), .55), .03)   # hoc mat
            d = smax(d, -ell(P, (-.80, s * .115, -.09), (.045, .05, .035), .9), .025)   # mui
            d = smin(d, cap(P, (-.20, s * .155, .27), (-.60, s * .118, -.02), .022, .018), .05)   # xuong go ma
        mom = np.abs((X + .72) * .64 - (Z + .235) * .77) ; d = d + .022 * np.exp(-(mom / .016) ** 2) * bac(-.50, -.58, X); d = d + .02 * np.exp(-((np.hypot(X + .02, Z - .33) - .255) / .035) ** 2) * bac(.30, .40, -(X - .3) ) * (Z < .32)
        d = d - .014 * np.sin((X * .9 + Z * .5) * 11 + 1) * bac(-.1, -.5, Z) * .8; return np.maximum(d, -1.02 - Z)
    g = go2((.62, .30, .085), (3.2, 5, 1.1), .24, .9, .16); o = sdf(f, g, (-1.0, -.45, -1.1), (1.05, .45, 1.15), .014)
    # mat
    for s in (-1, 1): ball((-.125, s * .158, .475), .062, son((.015, .006, .004), rough=.05), seg=28)
    ball((-.145, -.218, .497), .013, phat((1, .95, .9), 2.5), seg=10); tube([(-.215, -.168, .43), (-.165, -.205, .525), (-.09, -.205, .535), (-.03, -.175, .47)], .017, g, lambda t: .5 + math.sin(math.pi * t))
    # bom cham thanh lon
    bm_ = [go2(c, (5, 5, 1.5), .28, .8, .3) for c in ((.085, .032, .014), (.13, .048, .018), (.055, .022, .012))]
    for i in range(30):
        t = i / 29; q = net([(-.02, .84), (.24, .76), (.52, .36), (.74, -.10), (.86, -.55)], 8); a = q[min(len(q) - 1, int(t * (len(q) - 1)))]; s = R(-.10, .07); L = .42 + .34 * math.sin(math.pi * min(1, t + .15)); w = R(-.06, .06)
        tube([(a[0] - .10, s * .5, a[1] - .02), (a[0] + .07, s - .03, a[1] + .06), (a[0] + .18 + w, s - .09, a[1] - L * .35), (a[0] + .12 + w, s - .13, a[1] - L * .72), (a[0] + .22 + w * 2, s - .11, a[1] - L * 1.02)], .072, bm_[i % 3], lambda u: .55 + .6 * math.sin(math.pi * u) - .5 * u * u)
    for i in range(6): tube([(.06, -.02 - i * .02, .86), (-.10 + i * .012, -.08 - i * .016, .84), (-.20 + i * .035, -.13 - i * .014, .68), (-.17 + i * .05, -.16 - i * .012, .56 - i * .012)], .040, bm_[i % 3], lambda u: 1 - .75 * u * u)
    # day cuong
    do = da_thuoc((.50, .012, .012), .3, 50); va = vang()
    d1 = net([(-.44, .30), (-.42, .10), (-.50, -.10), (-.56, -.17)], 12); d2 = net([(-.47, .02), (-.22, .12), (.0, .36), (.10, .62)], 14); d3 = net([(-.02, .80), (.03, .68), (.14, .55), (.22, .30), (.12, .10), (.0, .07)], 12); d4 = net([(-.50, -.08), (-.20, -.26), (.20, -.50), (.52, -.66), (.92, -.70)], 16)
    for d in (d1, d2, d3): chi(o, d, .036, do, .006)
    p = bam(o, d4, .02); tube(p, .034, do, smooth=False)
    for x, z in ((-.47, .02), (.085, .60), (-.525, -.12)): q = bam(o, [(x, z)], .02)[0]; lathe([(0, .055), (.035, .055), (.06, .03), (.082, .042), (.092, .0), (0, 0)], va, q, 36, rot=(rad(90), 0, rad(-6))); 
    for d in (d2, d3):
        for x, z in d[5:-4:7]: q = bam(o, [(x, z)], .040)[0]; ball(q, .018, va, seg=14)
    # de tien
    dg = kim((.90, .56, .20), (.06, .028, .01), .26); gs = go2((.20, .07, .025), (2, 2, 8), .25, .9)
    ds = moi(lathe, [(0, -1.02), (.50, -1.02), (.56, -.99), (.56, -.94), (.50, -.91), (0, -.91)], dg, (0, 0, 0), 96) + moi(lathe, [(0, -1.25), (.68, -1.25), (.70, -1.20), (.66, -1.10), (.56, -1.02), (0, -1.02)], gs, (0, 0, 0), 96); dat(ds, (.42, 0, 0), k=(1.02, .72, 1))
    dat([o for o in C.objects if o.type not in ('LIGHT', 'CAMERA')], rot=(0, 0, rad(-12)))

def huyhieu(n, chu_, men_, R1, R2):
    g = sangkim(kim((1.0, .64, .19), (.14, .052, .008), .24), (1, .5, .08), .09); g2 = sangkim(kim((1.0, .78, .38), (.14, .06, .012), .2), (1, .6, .2), .10)
    P = saopt(n, R1, R2); v = [(x, -.05, z) for x, z in P] + [(x, .12, z) for x, z in P] + [(0, -.42, 0)]; k = len(P)   # sao vat canh, song giua moi canh
    F = [(i, (i + 1) % k, 2 * k) for i in range(k)] + [(i, i + k, (i + 1) % k + k, (i + 1) % k) for i in range(k)] + [tuple(range(k, 2 * k))]; bev(add(mesh(v, F), g, smooth=False), .016, 2)
    vien([(x * 1.0, z * 1.0) for x, z in P], .034, g2, -.06); vien([(x * .84, z * .84) for x, z in P], .012, dongden(), -.115)
    for i in range(n): a = math.pi / 2 + i * TAU / n; ball((R1 * 1.05 * math.cos(a), -.06, R1 * 1.05 * math.sin(a)), .105, g2, seg=32); ball((R1 * .80 * math.cos(a), -.155, R1 * .80 * math.sin(a)), .035, g2, seg=20)
    Rr = .66; lathe([(0, .0), (Rr + .08, .0), (Rr + .10, .10), (Rr + .06, .25), (Rr - .02, .27), (Rr - .05, .20), (0, .20)], g, (0, -.10, 0), 120, rot=(rad(90), 0, 0))
    xoan([(Rr * 1.015 * math.cos(a), -.365, Rr * 1.015 * math.sin(a)) for a in kc(0, TAU, 220)[:-1]], .052, ((1.0, .62, .20, 1), (.55, .26, .06, 1)), 8)
    m, b, nt = nen('men', Roughness=.1, Coat_Weight=1, Coat_Roughness=.02, Metallic=.55); tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeTexGradient'); sp.gradient_type = 'RADIAL'; nt.links.new(tc.outputs['Object'], sp.inputs[0])
    s = nt.nodes.new('ShaderNodeMath'); s.operation = 'MULTIPLY'; s.inputs[1].default_value = TAU * 36; s2 = nt.nodes.new('ShaderNodeMath'); s2.operation = 'SINE'; nt.links.new(sp.outputs[1], s.inputs[0]); nt.links.new(s.outputs[0], s2.inputs[0]); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; nt.links.new(s2.outputs[0], mr.inputs[0])
    nt.links.new(ramp(nt, mr.outputs[0], [(.2, tuple(x * .45 for x in men_)), (.8, men_)]), b.inputs['Base Color']); b.inputs['Emission Color'].default_value = rgba(men_); b.inputs['Emission Strength'].default_value = .12
    lathe([(0, .055), (.3, .045), (.60, .0)], m, (0, -.31, 0), 96, rot=(rad(90), 0, 0))
    F_ = FT + 'dejavu/DejaVuSans-Bold.ttf'; ng = nen('nga', Roughness=.18, Coat_Weight=1); ng[1].inputs['Base Color'].default_value = (1, .90, .70, 1); ng[1].inputs['Emission Color'].default_value = (1, .86, .62, 1); ng[1].inputs['Emission Strength'].default_value = .22
    chu3(chu_, (0, -.39, 0), .90, sat(), .03, .02, .035, F_); chu3(chu_, (0, -.46, 0), .90, ng[0], .05, .022, .004, F_)
def h_w2(): huyhieu(5, 'x2', (.012, .11, .72), 1.18, .70)
def h_w3(): huyhieu(8, 'x3', (.72, .010, .016), 1.18, .82)

def h_tem():
    def giay(c, dom=.5):
        m, b, nt = nen('giay', Roughness=.75, Sheen_Weight=.15); ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .18; ao.samples = 6
        s = ramp(nt, nhieu(nt, 2.1, 10, .5), [(.30, tuple(x * y for x, y in zip(c, (.62, .48, .34)))), (.52, c), (.75, tuple(min(1, x * 1.12) for x in c))]); nt.links.new(tron_mau(nt, ramp(nt, ao.outputs['AO'], [(.2, (0, 0, 0)), (.95, (1, 1, 1))]), tuple(x * .35 for x in c), s), b.inputs['Base Color']); bump(nt, b, nhieu(nt, 26, 8), .25, .02); return m
    def f():
        g = giay((.88, .66, .40)); g2 = giay((.93, .73, .47)); W, H = 1.12, .76
        def mp(P, y, d, m, b=.012): return tam(P, d, m, y, b)
        mp([(-W, -H), (W, -H), (W, H), (-W, H)], .0, .06, g, .02)
        # la to sau hon mat, ba nep gap
        def nep(P, y0, y1, m):   # tam giac nghieng: dinh giua noi len
            n = len(P); c = P[-1]; v = [(x, y0, z) for x, z in P[:-1]] + [(c[0], y1, c[1])]; o = add(mesh(v, [tuple(range(n))]), m, smooth=False); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .022; s.offset = 1; bev(o, .006); return o
        nep([(-W, H - .02), (-W, -H + .02), (-.06, -.02)], -.02, -.055, g); nep([(W, -H + .02), (W, H - .02), (.06, -.02)], -.02, -.055, g); nep([(-W + .01, -H), (W - .01, -H), (0, .10)], -.03, -.085, g2); nep([(W - .005, H), (-W + .005, H), (0, -.16)], -.045, -.135, g2)
        # vien ke do xanh
        do, xa = son((.55, .015, .012), rough=.5), son((.02, .10, .36), rough=.5)
        for i in range(12):
            x = -W + .10 + i * .186
            for z in (H - .055, -H + .055): tam([(x, z - .035), (x + .085, z - .035), (x + .12, z + .035), (x + .035, z + .035)], .008, (do, xa)[i % 2], -.105 if z < 0 else -.075, 0)
        # day gai cheo
        gai = ((.62, .40, .18, 0), (.36, .20, .08, 0))
        for P in ([(x, -.15, -.12) for x in kc(-W, W, 60)], [(-.12 + 0 * z, -.15, z) for z in kc(-H, H, 44)]): xoan(P, .030, gai, 9, False)
        # sap niem phong
        sap = keo((.50, .006, .010), (.95, .08, .06), .02, .28, .16, .12)
        def sp(X, Y, Z):
            a = np.arctan2(Z, X); r = np.hypot(X, Z); mep = .43 + .035 * np.sin(a * 3 + 1) + .025 * np.sin(a * 7) + .012 * np.sin(a * 13 + 2); d = smax(r - mep, np.abs(Y) - .085, .07); return smax(d, -np.maximum(r - .315, Y + .045), .03)
        dat(moi(sdf, sp, sap, (-.55, -.15, -.55), (.55, .15, .55), .014), (-.10, -.24, -.12)); dat(moi(tam, [(x * .25, z * .25) for x, z in saopt(5, 1, .42)], .07, sap, -.05, .02), (-.10, -.265, -.12)); vong((-.10, -.29, -.12), .285, .014, sap)
        # tem: rang cua, canh hoang hon
        rg = []; w, h, r = .36, .43, .036
        for (x0, z0), (x1, z1) in zip([(-w, -h), (w, -h), (w, h), (-w, h)], [(w, -h), (w, h), (-w, h), (-w, -h)]):
            n = round(math.dist((x0, z0), (x1, z1)) / .09); ux, uz = (x1 - x0) / n, (z1 - z0) / n; l = math.hypot(ux, uz); nx, nz = -uz / l, ux / l
            for i in range(n):
                for t in kc(0, 1, 6): s_ = math.sin(math.pi * t); rg.append((x0 + ux * (i + .15 + t * .7) + nx * r * s_, z0 + uz * (i + .15 + t * .7) + nz * r * s_))
        def tem_():
            tam(rg, .03, giay((.97, .90, .76)), -.03, 0)
            ti = nen('ti', Roughness=.45, Coat_Weight=.3); nt = ti[2]; tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sx.inputs[0]); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.34; mr.inputs[2].default_value = .34; nt.links.new(sx.outputs[2], mr.inputs[0])
            nt.links.new(ramp(nt, mr.outputs[0], [(.25, (1, .52, .10)), (.55, (.86, .20, .05)), (1, (.02, .22, .34))]), ti[1].inputs['Base Color']); tam([(-.28, -.35), (.28, -.35), (.28, .35), (-.28, .35)], .01, ti[0], -.042, 0)
            tam(tron_(.13, cx=.05, cz=.02), .01, phat((1, .82, .35), .9), -.050, 0); da2 = son((.30, .05, .02), rough=.5); tam([(-.28, -.35), (.28, -.35), (.28, -.10), (.20, -.09), (.17, .05), (.04, .05), (.01, -.10), (-.08, -.12), (-.10, -.02), (-.2, -.02), (-.22, -.14), (-.28, -.14)], .01, da2, -.058, 0)
            x = son((.02, .16, .07), rough=.5); tube([(-.13, -.07, -.33), (-.13, -.07, .10)], .036, x); tube([(-.13, -.07, -.12), (-.22, -.07, -.10), (-.225, -.07, .0)], .024, x); tube([(-.13, -.07, -.17), (-.04, -.07, -.15), (-.035, -.07, -.04)], .024, x); vien([(-.285, -.355), (.285, -.355), (.285, .355), (-.285, .355)], .008, vang(), -.05)
        dat(moi(tem_), (.80, -.20, .42), (0, rad(9), 0), 1.12)
    dat(moi(f), rot=(rad(-4), rad(-7), rad(-14)))

# ============================================================ MO VANG
def mat_phang(X, Y, Z, k, c, r, seed, n=20, km=.02):   # khoi da nhieu mat vat
    g = np.random.default_rng(seed); x, y, z = (X - c[0]) / k[0], (Y - c[1]) / k[1], (Z - c[2]) / k[2]; d = np.full(X.shape, -9.)
    for _ in range(n): v = g.normal(size=3); v /= np.linalg.norm(v); d = smax(d, x * v[0] + y * v[1] + z * v[2] - r * g.uniform(.80, 1.06), km)
    return d * min(k)
def h_da():
    ks = [((1, .8, 1.05), (-.02, .05, -.10), .80, 5), ((1, .8, .82), (-.62, -.22, -.52), .48, 11), ((1, .8, .8), (.62, -.25, -.55), .46, 17), ((1, .8, .6), (.02, -.52, -.72), .36, 23)]
    def mach(X, Y, Z):   # mach vang: vai mach ngau nhien va hai mach cheo mat truoc
        n = (fbm(X, Y, Z, 2.2, 4, 40) - .5) * .75; a = np.abs(X * .42 + Z * .90 + .02 + n) * .55 + .10 * np.maximum(0, np.abs(X) - .55); b = np.abs(X * .85 - Z * .5 - .42 + n) * .7 + .10 * np.maximum(0, Z - .1); return np.minimum(np.minimum(a, b), np.abs(fbm(X, Y, Z, 1.5, 3, 40) - .5) + .9 * np.maximum(0, .5 - fbm(X, Y, Z, 1.1, 2, 60)))
    def f(X, Y, Z):
        d = np.full(X.shape, 9.)
        for k, c, r, s in ks: d = np.minimum(d, mat_phang(X, Y, Z, k, c, r, s))
        d = d + .10 * (fbm(X, Y, Z, 3.2, 4, 5) - .5) + .05 * np.abs(fbm(X, Y, Z, 6, 3, 25) - .5); return smax(d - .045 * bac(.055, .032, mach(X, Y, Z)), -.98 - Z, .02)
    def mau(p):
        X, Y, Z = p.T; n = fbm(X, Y, Z, 4, 4, 8); c = lerp((.075, .080, .115), (.30, .30, .37), bac(.32, .68, n)); c = lerp(c, (.16, .10, .20), .5 * bac(.5, .7, fbm(X, Y, Z, 1.6, 2, 70))); v = bac(.060, .040, mach(X, Y, Z)); return np.c_[lerp(c, (1.0, .60, .14), v), v]
    o = sdf(f, theomau(.46, .15, .3, (30, .5)), (-1.25, -1.05, -1.05), (1.25, .95, .95), .017, mau)
    ms = [keo((.24, .03, .62), (.75, .45, 1), .12, .75, .05), keo((.36, .04, .70), (.9, .55, 1), .12, .8, .05)]
    def tt(c, h, r, rot, m):
        N = 6; v = [(r * q * math.cos(i * TAU / N), r * q * math.sin(i * TAU / N), z) for q, z in ((.82, -.2), (1, h * .62), (.0, h)) for i in range(N if q else 1)]; F = [tuple(range(N))[::-1]] + [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)] + [(N + i, N + (i + 1) % N, 2 * N) for i in range(N)]; x = add(mesh(v, F), m, c, rot, smooth=False); bev(x, .012, 2)
    for i, (c, h, r, rot) in enumerate((((-.42, .0, .42), .86, .17, (-.12, -.50, .3)), ((-.18, .02, .52), .98, .19, (0, -.10, .1)), ((.14, .06, .50), .72, .15, (0, .26, .5)), ((.36, .0, .38), .52, .12, (-.1, .62, .2)), ((-.60, -.05, .20), .46, .11, (-.1, -.95, .2)), ((.74, -.42, -.28), .50, .13, (.5, .45, .4)), ((.52, -.50, -.30), .36, .10, (.6, -.15, .1)), ((-.80, -.42, -.24), .38, .10, (.5, -.5, .1)))): tt(c, h, r, rot, ms[i % 2])
    dat([o for o in C.objects if o.type == 'MESH'], (0, 0, -.12), k=.9)

def h_den():
    do = tray((.60, .010, .008), (.12, .06, .03), .14, .63); dg = kim((.95, .58, .20), (.07, .03, .008), .22)
    lathe([(0, -1.12), (.60, -1.12), (.64, -1.08), (.64, -1.0), (.58, -.96)], dg, N=96); lathe(muot([(.58, -.97), (.60, -.86), (.52, -.70), (.34, -.60), (.30, -.55)], 8), do, N=96); lathe([(.30, -.56), (.38, -.54), (.40, -.46), (.34, -.42), (.0, -.42)], dg, N=96); vong((0, 0, -.90), .598, .016, dg, ngang=True)
    lathe(muot([(.33, -.44), (.46, -.22), (.50, .02), (.42, .26), (.31, .42)], 10), kinh((1, .82, .55), .06), N=96)
    lathe(muot([(0, -.36), (.085, -.30), (.135, -.14), (.09, .06), (.03, .24), (0, .32)], 8), phat((1, .62, .16), 4.2), N=40); lathe(muot([(0, -.33), (.045, -.27), (.07, -.14), (.03, .02), (0, .08)], 8), phat((1, .93, .7), 9), (0, -.12, 0), N=32); lathe([(0, -.42), (.16, -.42), (.12, -.34), (.05, -.32), (0, -.32)], dg, N=40); den_diem((0, -.05, -.05), 16, (1, .55, .16), .12)
    lathe([(.30, .42), (.42, .42), (.45, .46), (.42, .52), (.36, .53)], dg, N=96); lathe(muot([(.38, .52), (.36, .62), (.25, .74), (.22, .86)], 8), do, N=96)
    for i in range(12): a = i * TAU / 12; ball((.325 * math.cos(a), .325 * math.sin(a), .665), .032, sat(), (1, 1, 1.4), seg=14)
    lathe([(.20, .84), (.34, .85), (.36, .89), (.24, .97), (.12, 1.0), (.0, 1.02)], dg, N=96)
    # hai ong ben va khung day
    for s in (-1, 1): tube([(s * .56, 0, -.95), (s * .70, 0, -.72), (s * .70, 0, .10), (s * .66, 0, .60), (s * .46, 0, .78), (s * .22, 0, .80)], .055, do); [vong((s * .70, 0, z), .062, .018, dg, ngang=True) for z in (-.62, .18)]
    for z, r in ((-.16, .515), (.16, .505)): vong((0, 0, z), r, .013, dg, ngang=True)
    for a in (rad(-122), rad(-58)): tube([(q * math.cos(a), q * math.sin(a), z) for q, z in ((.39, -.46), (.50, -.20), (.525, .02), (.46, .24), (.37, .46))], .013, dg)
    tube([(-.70, 0, .42), (-.84, .06, .80), (-.55, .10, 1.16), (0, .12, 1.28), (.55, .10, 1.16), (.84, .06, .80), (.70, 0, .42)], .034, thep()); tube([(-.18, .115, 1.265), (0, .12, 1.28), (.18, .115, 1.265)], .058, go2((.40, .18, .07), (1, 6, 6)))
    for s in (-1, 1): ball((s * .70, -.03, .42), .05, dg, seg=20)
    dat([o for o in C.objects if o.type != 'CAMERA'], (0, 0, -.06))

def dau_cuoc(m, L=1.0, day=.13):
    """luoi cuoc ren: cung thuon, tiet dien vuong vat canh"""
    v = []; n = 48
    for i in range(n + 1):
        t = i / n * 2 - 1; a = t * 1.02; Rc = 1.28; x = Rc * math.sin(a) * L; z = Rc * math.cos(a) - Rc; w = .155 * (1 - abs(t) ** 1.7) + .012; h = day * (1 - abs(t) ** 2.4) + .012; nx, nz = math.sin(a), math.cos(a)
        for dy, dn in ((-h, -.45 * w), (-h, .45 * w), (-h * .45, w), (h * .45, w), (h, .45 * w), (h, -.45 * w), (h * .45, -w), (-h * .45, -w)): v.append((x + nx * dn, dy, z + nz * dn))
    F = [(i * 8 + j, i * 8 + (j + 1) % 8, (i + 1) * 8 + (j + 1) % 8, (i + 1) * 8 + j) for i in range(n) for j in range(8)] + [tuple(range(8)), tuple(range(n * 8, n * 8 + 8))]; o = add(mesh(v, F), m, smooth=False); bev(o, .008, 2); return o
def cuoc_(mt, mc, md):
    dau_cuoc(mt); bev(add(mesh([(x * .20, y * .20, z * .20) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]), mt, (0, 0, -.02), smooth=False), .035)
    N = 40; P = [(-2.12, .10), (-2.05, .125), (-1.9, .105), (-1.2, .085), (-.5, .095), (.12, .12), (.24, .125)]; o = lathe([(0, P[0][0])] + [(r, z) for z, r in P] + [(0, .25)], mc, N=N, sc=(1, .74, 1))
    for z in (-.20, .19): lathe([(.10, z - .05), (.155, z - .045), (.165, z), (.155, z + .045), (.10, z + .05)], md, N=48, sc=(1, .85, 1))
    for z in (-1, 1): ball((0, -.20, z * .11 - .02), .03, md, seg=14)
def h_cuoc():
    def f():
        cuoc_(sangkim(kim((.60, .70, .86), (.05, .06, .09), .26), (.3, .42, .65), .07), go2((.50, .25, .09), (6, 6, .7), .4, .5, .35), kim((.88, .52, .18), (.06, .025, .01), .28)); da2 = da_thuoc((.20, .05, .02), .4)
        for i in range(9): vong((0, 0, -1.92 + i * .058), .108, .031, da2, 1, .78, True)
    dat(moi(f), (.42, 0, .68), (rad(4), rad(38), rad(-10)), .92); 

def cucvang(m, lo, seed, r=.5):   # cuc vang tho
    g = np.random.default_rng(seed); cs = [(g.uniform(-.6, .6), g.uniform(-.35, .2), g.uniform(-.45, .45), g.uniform(.26, .42)) for _ in range(12)]
    def f(X, Y, Z):
        d = ell((X, Y, Z), (0, 0, 0), (.82, .52, .60))
        for x, y, z, q in cs: d = smin(d, ell((X, Y, Z), (x * 1.15, y, z * 1.1), (q, q * .85, q * .85)), .07)
        n = fbm(X, Y, Z, 2.4, 4, seed); return d + .16 * (n - .5) + .07 * np.abs(fbm(X, Y, Z, 5, 3, seed + 9) - .5) * 2 - .02
    return sdf(f, m, (-1.35, -1.0, -1.1), (1.35, .9, 1.1), lo)
def h_vang():
    m = vangtho(); cucvang(m, .017, 4)

def h_xe():
    def f():
        gi = tray((.17, .058, .026), (.30, .11, .03), .42, .55, .55); s_ = kim((.50, .53, .58), (.03, .03, .035), .34); den_ = sat(); W0, W1, D0, D1, Z0, Z1 = .72, 1.02, .42, .60, -.52, .36
        V = [(sx * (W1 if t else W0), sy * (D1 if t else D0), Z1 if t else Z0) for t in (0, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; bev(add(mesh(V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0)]), gi, smooth=False), .03)
        P = lambda x, z, d=0: (x * (W0 + (W1 - W0) * (z - Z0) / (Z1 - Z0)), -(D0 + (D1 - D0) * (z - Z0) / (Z1 - Z0)) - d, z)
        def nep(a, b, w, m, k=.03):   # nep sat op mat truoc
            (x0, z0), (x1, z1) = a, b; dx, dz = (w, 0) if z0 != z1 else (0, w); q = [(x0 - dx, z0 - dz), (x0 + dx, z0 + dz), (x1 + dx, z1 + dz), (x1 - dx, z1 - dz)]; v = [P(x, z, k) for x, z in q] + [P(x, z, 0) for x, z in q]; bev(add(mesh(v, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]), m, smooth=False), .01)
        for x in (-.93, -.32, .32, .93): nep((x, Z0 + .02), (x, Z1 - .02), .055, s_); [ball(P(x, z, .045), .030, kim((.95, .62, .25), (.06, .03, .01), .25), (1, .7, 1), seg=16) for z in (-.40, -.14, .12)]
        nep((-.98, -.44), (.98, -.44), .045, s_, .026)
        for sg in (-1, 1): tube([(sg * W0 * 1.01, -D0, Z0), (sg * W1 * 1.005, -D1, Z1)], .028, s_)
        M = [(-W1, -D1), (W1, -D1), (W1, D1), (-W1, D1)]; tube([(x * 1.02, y * 1.03, Z1) for x, y in M], .062, kim((.90, .56, .20), (.07, .03, .01), .25), cyc=True, smooth=False)
        # khung gam, banh xe, ray
        for y in (-.36, .36): bev(add(mesh([(x, y + q, z) for x in (-.92, .92) for q in (-.05, .05) for z in (-.66, -.54)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]), den_, smooth=False), .015)
        for sg in (-1, 1): tube([(sg * .92, 0, -.60), (sg * 1.10, 0, -.60)], .06, den_, smooth=False); ball((sg * 1.12, 0, -.60), .09, s_, (.5, 1, 1), seg=20)
        for x in (-.50, .50):
            tube([(x, -.52, -.82), (x, .52, -.82)], .05, den_, smooth=False)
            for y in (-.50, .46):
                lathe([(.205, -.05), (.275, -.05), (.275, .035), (.325, .045), (.325, .075), (.205, .06)], s_, (x, y, -.82), 64, rot=(rad(90), 0, 0)); lathe([(0, .10), (.05, .10), (.08, .06), (.08, -.05), (0, -.05)], s_, (x, y, -.82), 32, rot=(rad(90), 0, 0))
                for q in range(6): a = q * TAU / 6 + .3; tube([(x, y, -.82), (x + .22 * math.cos(a), y, -.82 + .22 * math.sin(a))], .026, s_, smooth=False)
        for y in (-.50, .46): tube([(-1.22, y, -1.145), (1.22, y, -1.145)], .048, s_, smooth=False); 
        gt = go2((.26, .14, .07), (6, 1, 6), .7, 0, .8)
        for x in (-.95, -.32, .32, .95): bev(add(mesh([(x + p, q, z) for p in (-.11, .11) for q in (-.72, .66) for z in (-1.29, -1.17)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]), gt, smooth=False), .02)
        # vang day xe
        v = vangtho(); goc = [cucvang(v, .045, 60 + i) for i in range(4)]; bpy.context.view_layer.update()
        ball((0, 0, .34), .9, v, (1.02, .58, .32))
        for i in range(46): x = R(-.86, .86); y = R(-.46, .44); h = .30 * (1 - (x / 1.0) ** 2); add(goc[i % 4].data, v, (x, y, .42 + h * (1 - (y / .75) ** 2) + R(-.05, .07)), (R(0, 6), R(0, 6), R(0, 6)), (R(.15, .27),) * 3)
        for o in goc: bpy.data.objects.remove(o)
        for c, col in (((-.42, -.34, .72), ((.01, .50, .18), (.35, 1, .55))), ((.36, -.38, .72), ((.70, .008, .05), (1, .35, .4))), ((.05, -.12, .92), ((.02, .22, .75), (.4, .75, 1)))):
            me = lathe([(0, -.15), (.13, -.02), (.13, .02), (.08, .08), (0, .08)], keo(*col, .1, .7, .04), c, 8, phang=True, rot=(rad(50), R(-.4, .4), 0))
    dat(moi(f), (0, 0, .10), rot=(rad(7), 0, rad(-24)), k=.88)

def h_mu():   # mu sat men xanh, den dat dong
    def f():
        men_ = tray((.012, .20, .115), (.12, .055, .025), .13, .635); dg = kim((.98, .62, .22), (.08, .034, .008), .2)
        def mu(X, Y, Z):
            v = np.sqrt((X / .86) ** 2 + (Y / .98) ** 2 + (Z / .80) ** 2); d = (v - 1) * .8; d = d - .055 * np.exp(-(X / .10) ** 2) * bac(.02, .25, Z); d = np.maximum(d, -Z); r = np.sqrt((X / 1.06) ** 2 + (Y / 1.24) ** 2); vanh = np.maximum((r - 1), np.abs(Z + .06 * r ** 3 - .03) - .032); d = smin(d, vanh, .08); return np.maximum(d, -(np.sqrt((X / .78) ** 2 + (Y / .90) ** 2 + (Z / .72) ** 2) - 1) * .7)
        o = sdf(mu, men_, (-1.2, -1.35, -.2), (1.2, 1.35, 1.0), .018)
        for a in kc(0, TAU, 90)[:-1:9]: ball((.875 * math.cos(a), .995 * math.sin(a), .13), .026, dg, seg=14)
        tube([(1.06 * math.cos(a), 1.24 * math.sin(a), -.03) for a in kc(0, TAU, 96)[:-1]], .034, dg, cyc=True, smooth=False); tube([(.87 * math.cos(a), .99 * math.sin(a), .07) for a in kc(0, TAU, 96)[:-1]], .036, da_thuoc((.16, .055, .022), .4), cyc=True, smooth=False)
        def denn():   # den dat: truc -y
            lathe([(0, -.24), (.13, -.24), (.17, -.18), (.17, -.02), (.21, .02), (.34, .16), (.37, .16), (.37, .20), (.33, .21), (.31, .18), (.13, .03), (0, .03)], dg, (0, 0, 0), 80, rot=(rad(90), 0, 0)); ball((0, -.06, 0), .10, phat((1, .92, .68), 12), seg=24)
            m, b, nt = nen('kinhden', Roughness=.05); b.inputs['Base Color'].default_value = (1, .9, .6, 1); lw = nt.nodes.new('ShaderNodeTexCoord'); gr = nt.nodes.new('ShaderNodeVectorMath'); gr.operation = 'LENGTH'; nt.links.new(lw.outputs['Object'], gr.inputs[0]); nt.links.new(ramp(nt, gr.outputs['Value'], [(.0, (1, .97, .86)), (.16, (1, .86, .46)), (.33, (.95, .46, .08))]), b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.7
            lathe([(0, .05), (.15, .04), (.31, .0)], m, (0, -.16, 0), 64, rot=(rad(90), 0, 0)); [tube([(-.31 * math.cos(a), -.215, -.31 * math.sin(a)), (.31 * math.cos(a), -.215, .31 * math.sin(a))], .010, dg) for a in (0, rad(90))]
            lathe(muot([(0, -.34), (.13, -.33), (.155, -.22), (.12, -.12), (0, -.10)], 6), dg, (0, .10, -.12), 48); tube([(.0, .10, .17), (.0, .10, .26)], .035, dg, smooth=False); ball((0, .10, .27), .05, dg, seg=20)
        dat(moi(denn), (0, -1.10, .42), (rad(4), 0, 0), 1.18); bev(add(mesh([(x * .16, y, z) for x in (-1, 1) for y in (-1.02, -.80) for z in (.22, .60)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]), dg, smooth=False), .03)
    dat(moi(f), (0, 0, -.35), (rad(13), 0, rad(38)), 1.0)

def h_wild():
    dg = kim((1.0, .60, .17), (.09, .034, .006), .2); lathe([(0, -.10), (1.08, -.10), (1.16, -.02), (1.16, .08), (1.08, .16), (.98, .16), (.94, .07), (0, .07)], dg, N=140, rot=(rad(90), 0, 0)); xoan([(1.055 * math.cos(a), -.17, 1.055 * math.sin(a)) for a in kc(0, TAU, 260)[:-1]], .055, ((1.0, .66, .22, 1), (.50, .22, .05, 1)), 7)
    m, b, nt = nen('men', Roughness=.1, Coat_Weight=1, Coat_Roughness=.02, Metallic=.5); tc = nt.nodes.new('ShaderNodeTexCoord'); w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'RINGS'; w.rings_direction = 'SPHERICAL'; w.inputs['Scale'].default_value = 5; nt.links.new(tc.outputs['Object'], w.inputs[0]); nt.links.new(ramp(nt, w.outputs[0], [(.2, (.004, .03, .22)), (.8, (.012, .14, .66))]), b.inputs['Base Color']); b.inputs['Emission Color'].default_value = (.01, .10, .6, 1); b.inputs['Emission Strength'].default_value = .16
    lathe([(0, .13), (.5, .125), (.97, .10)], m, N=120, rot=(rad(90), 0, 0))
    for i in range(16): a = i * TAU / 16 + .196; ball((.88 * math.cos(a), -.12, .88 * math.sin(a)), .042, dg, seg=18)
    b_ = bac_(); 
    for s, y in ((-1, -.26), (1, -.40)): dat(moi(cuoc_, b_, kim((.95, .55, .16), (.08, .03, .006), .24), dg), (s * .52, y, .58), (0, s * rad(42), 0), .76)
    k = keo((.01, .42, .80), (.55, .95, 1), .15, .9, .03); lathe([(0, .17), (.13, .15), (.22, .05), (.20, .0), (0, 0)], k, (0, -.56, -.02), 8, phang=True, rot=(rad(90), 0, 0)); lathe([(.19, 0), (.27, 0), (.27, .05), (.23, .08), (.20, .05)], dg, (0, -.55, -.02), 64, rot=(rad(90), 0, 0))

os.makedirs(OUT, exist_ok=True)
for ten in (sum(TRO.values(), []) if TEN == 'het' else TRO.get(TEN) or TEN.split(',')):
    canh(); random.seed(sum(map(ord, ten)))
    try: globals()['h_' + ten]()
    except Exception as e: print('LOI', ten, type(e).__name__, e, 'dong', e.__traceback__.tb_next.tb_lineno, flush=True); continue
    S.render.filepath = f'{OUT}/{ten}.png'; bpy.ops.render.render(write_still=True); print('HINH', ten, flush=True)
