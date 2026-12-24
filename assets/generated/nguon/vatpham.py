# Vat pham ta thuc trong tro: 5 hinh Ruong Vinh Biec, 3 huy hieu Phom, thuyen go, vien ngoc Kho Bau.
# python vatpham.py <thu muc tam> [ten,ten...|het]   (NHANH=.5 dung thu nho; LUONG so luong, mac dinh 3)
# Ghi PNG vao thu muc tam, cat vao dung khung cu roi nen webp vao ../trong/lop
import bpy, bmesh, math, os, sys, random
import numpy as np
from mathutils import Vector
from skimage.measure import marching_cubes
from PIL import Image, ImageDraw, ImageFilter

G = os.path.dirname(os.path.abspath(__file__)); RA = sys.argv[1]; os.makedirs(RA, exist_ok=True)
NHANH = float(os.environ.get('NHANH', '1')); LUONG = int(os.environ.get('LUONG', '3'))
# khung cu cua tung hinh (co anh, hop bao) - giu nguyen de vi tri trong game khong doi
KHUNG = {'rvoc': (288, (30, 34, 262, 262)), 'rvtrai': (288, (27, 24, 261, 261)), 'rvsanho': (288, (27, 27, 261, 269)),
         'rvsao': (288, (22, 24, 266, 267)), 'rvsong': (288, (24, 27, 264, 255)),
         'mameo': (288, (30, 44, 258, 272)), 'macu': (288, (30, 44, 258, 272)), 'makhi': (288, (30, 44, 258, 272)),
         'ththuyen': (300, (26, 32, 274, 276)), 'kbngoc': (288, (32, 26, 256, 256))}
TAU = math.tau

# ------------------------------------------------------------------ canh
def canh(res):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
    S.render.engine = 'CYCLES'; c = S.cycles; c.samples = int(80 * max(.4, NHANH)); c.use_denoising = True; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.max_bounces = 10; c.transmission_bounces = 10; c.sample_clamp_indirect = 8
    S.render.threads_mode = 'FIXED'; S.render.threads = LUONG
    S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = res
    S.view_settings.view_transform = 'Khronos PBR Neutral'; S.render.image_settings.color_mode = 'RGBA'
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 3.2; cam.location = (0, 0, 9); S.collection.objects.link(cam); S.camera = cam
    def den(loc, size, e, col):
        l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new('l', l); o.location = loc; S.collection.objects.link(o)
        o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    den((-3, 3, 4), 1.6, 230, (1, .9, .74))        # den chinh am tu tren trai
    den((3.4, 1.2, .6), .8, 120, (.45, .72, 1))    # vien lanh
    den((2.2, -2.6, 2.5), 2.5, 45, (1, .62, .4))
    den((1.2, 2.4, 3), .35, 40, (1, .97, .9))      # diem sang gat
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; L = nt.links.new
    tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 2.1; no.inputs['Detail'].default_value = 1
    rp = nt.nodes.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = .42; e[0].color = (.012, .01, .016, 1); e[1].position = .68; e[1].color = (1.1, .84, .56, 1)
    L(tc.outputs['Generated'], no.inputs[0]); L(no.outputs[0], rp.inputs[0]); bg = next(n for n in nt.nodes if n.type == 'BACKGROUND'); L(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .8
    return S

def mat(ten, col, metal=0, rough=.35, toi=None, ao=.14, nham=0, scale=14, **k):
    m = bpy.data.materials.new(ten); m.use_nodes = True; nt = m.node_tree; L = nt.links.new
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    if toi is not None:  # khe sau xin den nhu kim loai co
        an = nt.nodes.new('ShaderNodeAmbientOcclusion'); an.inputs['Distance'].default_value = ao; an.samples = 8
        pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.2; L(an.outputs['AO'], pw.inputs[0])
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L(pw.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (*toi, 1); mx.inputs[7].default_value = (*col, 1); L(mx.outputs[2], b.inputs['Base Color'])
    if nham:
        tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 6; L(tc.outputs['Object'], no.inputs[0])
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = nham; bu.inputs['Distance'].default_value = .04; L(no.outputs[0], bu.inputs['Height']); L(bu.outputs[0], b.inputs['Normal'])
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = rough * .65; mr.inputs[4].default_value = rough * 1.5; L(no.outputs[0], mr.inputs[0]); L(mr.outputs[0], b.inputs['Roughness'])
    return m

def mau_dinh(m, ten='mau'):  # mau lay tu thuoc tinh dinh
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = ten; nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    return m

def vat(ten, v, f, m, loc=(0, 0, 0), min_=True, mau=None):
    me = bpy.data.meshes.new(ten); me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, q)) for q in f]); me.update()
    if min_: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if mau is not None:
        a = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[mau, np.ones(len(mau))].astype('f4').ravel())
    o = bpy.data.objects.new(ten, me); bpy.context.scene.collection.objects.link(o); o.location = loc
    if m: me.materials.append(m)
    return o

def cau(c, r, m, sc=(1, 1, 1), seg=24):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r)
    for q in bm.faces: q.smooth = True
    me = bpy.data.meshes.new('cau'); bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('cau', me); bpy.context.scene.collection.objects.link(o); o.location = c; o.scale = sc; return o

def bezier(P, n):  # Catmull-Rom qua cac diem
    P = np.array(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for i, t in enumerate(np.linspace(0, len(P) - 1, n)):
        k = min(int(t), len(P) - 2); u = t - k; a, b, c, d = Q[k:k + 4]
        out.append(.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u ** 3))
    return np.array(out)

def ong(P, r, m, N=14, kin=True):  # ong quet doc duong P, ban kinh r (so hoac day)
    P = np.asarray(P, float); n = len(P); r = np.full(n, r) if np.isscalar(r) else np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(r)), r)
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    a = np.cross(T[0], (0, 0, 1))
    if np.linalg.norm(a) < 1e-3: a = np.cross(T[0], (0, 1, 0))
    v = []
    for i in range(n):
        a = a - T[i] * a.dot(T[i]); a /= np.linalg.norm(a) + 1e-9; b = np.cross(T[i], a)
        for j in range(N): q = TAU * j / N; v.append(P[i] + r[i] * (math.cos(q) * a + math.sin(q) * b))
    f = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(n - 1) for j in range(N)]
    if kin: f += [tuple(range(N))[::-1], tuple((n - 1) * N + j for j in range(N))]
    return vat('ong', v, f, m)

def luoi_tham_so(fn, nu, nv, m, mau=None, day=0, min_=True):  # mat tham so u,v trong [0,1]
    u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); P = np.stack(fn(u, v), -1).reshape(-1, 3)
    i = np.arange(nu * nv).reshape(nu, nv); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    o = vat('mat', P, f, m, mau=None if mau is None else mau(u, v).reshape(-1, 3), min_=min_)
    if day: s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = day; s.offset = 0
    return o

# ------------------------------------------------------------------ khoi SDF
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def elip(X, Y, Z, c, r, goc=0):
    x, y, z = X - c[0], Y - c[1], Z - c[2]
    if goc: co, si = math.cos(goc), math.sin(goc); x, y = x * co + y * si, -x * si + y * co
    k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2); k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2) + 1e-9
    return k0 * (k0 - 1) / k1
def nang(X, Y, Z, a, b, ra, rb):  # vien nang thon dan
    ax, ay, az = a; dx, dy, dz = b[0] - ax, b[1] - ay, b[2] - az
    t = np.clip(((X - ax) * dx + (Y - ay) * dy + (Z - az) * dz) / (dx * dx + dy * dy + dz * dz + 1e-9), 0, 1)
    return np.sqrt((X - ax - t * dx) ** 2 + (Y - ay - t * dy) ** 2 + (Z - az - t * dz) ** 2) - (ra + (rb - ra) * t)
def sdf(fn, lo, hi, vx, m, mau=None):
    vx = vx / max(.6, NHANH) if NHANH < 1 else vx
    xs, ys, zs = [np.arange(lo[i], hi[i] + vx, vx, dtype=np.float32) for i in range(3)]
    D = np.empty((len(xs), len(ys), len(zs)), np.float32)
    for i in range(0, len(xs), 40):
        X, Y, Z = np.meshgrid(xs[i:i + 40], ys, zs, indexing='ij'); D[i:i + 40] = fn(X, Y, Z)
    V, F, _, _ = marching_cubes(D, 0, spacing=(vx, vx, vx)); V = V + np.array(lo)
    o = vat('sdf', V, F[:, ::-1], m, mau=None if mau is None else mau(V))
    o.data.update()
    return o, V
def phap(o):
    n = np.empty(len(o.data.vertices) * 3, 'f4'); o.data.vertex_normals.foreach_get('vector', n); return n.reshape(-1, 3)

def soi(V, N, n, huong, dai, rong, m, loc=None, nhac=.35):  # soi long / net cham khac noi tren be mat
    ix = np.arange(len(V))[(N[:, 2] > .18) & (V[:, 2] > -.02)]
    if loc is not None: ix = ix[loc(V[ix])]
    if not len(ix): return
    ix = np.random.choice(ix, min(n, len(ix)), replace=False); v = []; f = []
    for i in ix:
        p, nr = V[i], N[i]; d = huong(p); d = d - nr * d.dot(nr); d /= np.linalg.norm(d) + 1e-9; s = np.cross(nr, d)
        L = dai * random.uniform(.6, 1.35); w = rong * random.uniform(.7, 1.2); k = len(v)
        p0 = p - nr * .004; p1 = p + d * L * .45 + nr * L * nhac * .55; p2 = p + d * L + nr * L * nhac * .35
        v += [p0 - s * w, p0 + nr * w * 1.3, p0 + s * w, p1 - s * w * .7, p1 + nr * w, p1 + s * w * .7, p2]
        f += [(k, k + 3, k + 4, k + 1), (k + 1, k + 4, k + 5, k + 2), (k + 3, k + 6, k + 4), (k + 4, k + 6, k + 5)]
    vat('long', v, f, m, min_=False)

# ------------------------------------------------------------------ chat lieu chung
def vang(): return mat('vang', (.85, .52, .15), 1, .24, toi=(.07, .025, .004), nham=.18, scale=9)
def vang_sang(): return mat('vangs', (1, .66, .24), 1, .16, toi=(.2, .08, .01))
def bac(): return mat('bac', (.62, .66, .72), 1, .22, toi=(.015, .02, .035), nham=.12)

# ------------------------------------------------------------------ Ruong Vinh Biec
def rvoc():
    # oc anh vu xa cu: ong xoan loga, van lua nau do, gan vang
    A = math.log(3.1) / TAU; T = TAU * 2.55
    def R_(t): return 1.28 * np.exp(A * (t - T))
    th0 = math.radians(-58) - T
    def fn(u, v):
        t = u * T; R = R_(t); th = t + th0; q = v * TAU
        sq = 1 + .016 * np.sin(t * 34) * (u > .2) + .03 * np.clip((u - .965) / .035, 0, 1)
        rr = R * .62 * sq * .72; rc = R * .62
        x = (rc + rr * np.cos(q)) * np.cos(th); y = (rc + rr * np.cos(q)) * np.sin(th); z = R * .40 * np.sin(q) * sq
        return x, y, z
    def mau(u, v):
        t = u * T; q = v * TAU
        s = np.sin(t * 7.5 + 2.2 * np.cos(q) + .9 * np.sin(q * 3 + t * 2))
        xa = np.stack([.62 + .2 * np.sin(q * 2 + t), .66 + .18 * np.sin(q * 3 + t * 1.7 + 2), .76 + .16 * np.sin(t * 2.3 + q + 4)], -1)
        do = np.array((.23, .018, .075)); k = (np.clip((s - .15) * 3.2, 0, 1) * np.clip(np.cos(q) * .9 + .72, 0, 1))[..., None]
        return xa * (1 - k) + do * k
    m = mau_dinh(mat('xacu', (1, 1, 1), .42, .13, Coat_Weight=1.0, Coat_Roughness=.03, Thin_Film_Thickness=480))
    luoi_tham_so(fn, 640, 80, m, mau)
    g = vang()
    t = np.linspace(.6, T, 500); R = R_(t); th = t + th0
    def duong(k, z): return np.stack([R * .62 * (1 + .72 * k) * np.cos(th), R * .62 * (1 + .72 * k) * np.sin(th), R * z], -1)
    ong(duong(1.0, 0), R * .045, g)
    ong(duong(-.97, .05), R * .035, g)
    ong(duong(.45, .37), R * .014, g)
    for u in (T - .02, T - TAU * .16, T - TAU * .34, T - TAU * .55):
        q = np.linspace(0, TAU, 90); R1 = R_(u); r = R1 * .62 * .725; c = R1 * .62 + r * np.cos(q); th1 = u + th0
        ong(np.stack([c * math.cos(th1), c * math.sin(th1), R1 * .405 * np.sin(q)], -1), .042 if u > T - .1 else .018, g)
    # long mieng oc: xa cu hong sau dan
    R1 = R_(T); r = R1 * .62 * .7; th1 = T + th0 - .015
    def trong(u, v):
        q = v * TAU; s = 1 - u * .999; c = R1 * .62 + r * s * np.cos(q); a = th1 - .28 * u
        return c * np.cos(a), c * np.sin(a), R1 * .39 * s * np.sin(q)
    luoi_tham_so(trong, 20, 72, mat('long', (.9, .42, .46), .55, .14, toi=(.12, .01, .06), ao=.5, Coat_Weight=1, Thin_Film_Thickness=390))
    cau((0, 0, R_(0) * .5), .07, g)

def rvtrai():
    # trai ngoc: hai manh vo quat co gan, long xa cu, ngoc den khac Omega vang
    xacu = mat('xacu', (.82, .72, .78), .6, .15, toi=(.1, .03, .09), ao=.45, Coat_Weight=1, Thin_Film_Thickness=430, nham=.06, scale=5)
    vo = mat('vo', (.16, .022, .09), .35, .32, toi=(.02, .002, .012), Coat_Weight=.8, nham=.5, scale=11)
    g = vang()
    def manh(a0, a1, R, goc, cup, nghieng, len_):  # goc: ban le; nghieng: do nga theo z
        def P(u, v, lui=0.):
            a = a0 + (a1 - a0) * v; k = np.abs(np.sin((v * 9) * math.pi)) ; rr = R * (1 - .06 * (1 - k) * u ** 3)
            rr = rr * (1 - .12 * np.abs(2 * v - 1) ** 2.4)
            x = goc[0] + rr * u * np.cos(a); y = goc[1] + rr * u * np.sin(a) * len_
            z = goc[2] + nghieng * u + cup * (u * u - u * .35) + .085 * k * np.sqrt(u) - lui
            return x, y, z
        luoi_tham_so(lambda u, v: P(u, v), 60, 181, xacu)
        luoi_tham_so(lambda u, v: P(u, v, .07 + .1 * u * (1 - u)), 60, 181, vo)
        v = np.linspace(0, 1, 260); ong(np.stack(P(np.ones_like(v), v, .03), -1), .05, g)
        for e in (0, 1):
            u = np.linspace(0, 1, 60); ong(np.stack(P(u, np.full_like(u, e), .035), -1), .046, g)
        for i in range(1, 9):
            u = np.linspace(.12, .97, 50); ong(np.stack(P(u, np.full_like(u, i / 9), -.004), -1), [.004, .011, .006], g)
    manh(math.radians(14), math.radians(166), 1.45, (0, -.3, -.5), .35, .1, 1.0)      # nap dung phia sau
    manh(math.radians(194), math.radians(346), 1.45, (0, -.22, -.3), -.1, .72, .62)   # long duoi nga ra truoc
    for s in (-1, 1): ong(bezier([(0, -.3, -.35), (s * .3, -.34, -.3), (s * .42, -.22, -.34)], 30), [.12, .07, .03], g)
    # ngoc den
    ng = mat('ngocden', (.018, .022, .04), .65, .09, Coat_Weight=1, Coat_Roughness=.02, Thin_Film_Thickness=520)
    C = np.array((0, -.25, .42)); r = .56
    cau(tuple(C), r, ng, seg=96)
    og = vang_sang()
    def tren(x, y): return (C[0] + x, C[1] + y, C[2] + math.sqrt(max(0, r * r - x * x - y * y)) + .012)
    a = np.linspace(math.radians(-58), math.radians(238), 90); cung = [tren(.215 * math.cos(q), .04 + .235 * math.sin(q)) for q in a]
    ong(cung, [.036, .05, .062, .05, .036], og)
    for p, s in ((cung[0], 1), (cung[-1], -1)):
        x0, y0 = p[0] - C[0], p[1] - C[1]
        ong([tren(x0 + (x, 0)[0] * 0, y0 + (-.02 - y0 - .2) * 0 + (y0 * (1 - k) + (-.205) * k - y0)) for k, x in zip(np.linspace(0, 1, 8), range(8))], .034, og)
        ong([tren(x0 + s * .14 * k, -.205) for k in np.linspace(0, 1, 12)], .036, og)
    for i in range(11): q = math.radians(205 + i * 13); cau((C[0] + .66 * math.cos(q), C[1] + .1 + .5 * math.sin(q), .12), .048, og)

def rvsanho():
    random.seed(11); doan = []
    def nhanh(p, goc, dai, r, cap):
        q = p + np.array((math.sin(goc) * dai, math.cos(goc) * dai, random.uniform(-.14, .16)))
        mid = (p + q) / 2 + np.array((math.cos(goc), -math.sin(goc), 0)) * random.uniform(-.1, .1)
        doan.append((p, mid, r, r * .88)); doan.append((mid, q, r * .88, r * .74))
        if cap <= 0: doan.append((q, q + np.array((0, .02, 0)), r * .82, r * .82)); return
        for s in (-1, 1): nhanh(q, goc * .55 + s * random.uniform(.34, .7), dai * random.uniform(.7, .88), r * .74, cap - 1)
        if cap >= 2 and random.random() < .9: nhanh(mid, goc + random.choice((-1, 1)) * random.uniform(.9, 1.25), dai * .48, r * .5, 0)
    goc0 = np.array((0, -.98, 0.))
    nhanh(goc0, 0, .55, .2, 2); nhanh(goc0 + (0, .12, -.05), -.62, .5, .15, 2); nhanh(goc0 + (0, .15, .05), .68, .48, .145, 2)
    V = np.array([d[0] for d in doan] + [d[1] for d in doan]); lo = V.min(0) - .3; hi = V.max(0) + .3
    def fn(X, Y, Z):
        D = np.full(X.shape, 9., np.float32)
        for a, b, ra, rb in doan: D = smin(D, nang(X, Y, Z, a, b, ra, rb), .055)
        D += .011 * np.sin(X * 37 + 2 * np.sin(Y * 11)) * np.sin(Y * 33 + Z * 19) * np.sin(Z * 41 + X * 13)
        return D
    do = mat('sanho', (.62, .012, .008), .12, .17, toi=(.05, 0, .004), ao=.22, Coat_Weight=1, Coat_Roughness=.04, nham=.3, scale=22)
    o, V = sdf(fn, lo, hi, .014, do)
    g = vang()
    for a, b, ra, rb in doan:
        if np.allclose(b - a, (0, .02, 0)): cau(tuple(b), rb * 1.04, g)
    # de dong vang: da ran va vanh tron
    da = mat('dadong', (.045, .085, .075), .85, .3, toi=(.003, .004, .004), nham=.9, scale=9)
    sdf(lambda X, Y, Z: smin(smin(elip(X, Y, Z, (0, -1.17, 0), (.6, .2, .4)), elip(X, Y, Z, (-.26, -1.09, .1), (.24, .19, .26)), .1),
                               elip(X, Y, Z, (.29, -1.11, .05), (.23, .17, .26)), .1) + .035 * np.sin(X * 17) * np.sin(Y * 23 + X * 5) * np.sin(Z * 19),
        (-.85, -1.48, -.55), (.85, -.8, .55), .016, da)
    for y, r, t in ((-1.33, .62, .075), (-1.02, .3, .045), (-.93, .25, .026)):
        q = np.linspace(0, TAU, 120); ong(np.stack([r * np.cos(q), np.full_like(q, y), r * .64 * np.sin(q)], -1), t, g, kin=False)
    ng = mat('ngoctrai', (.85, .8, .76), .35, .12, Coat_Weight=1, Thin_Film_Thickness=420)
    for x, y in ((-.52, -1.12), (.5, -1.14), (0, -1.24)): cau((x, y, .42), .085 if x == 0 else .06, ng)

def rvsao():
    random.seed(5); C = np.array((0, -.06, 0.)); tay = []
    for i in range(5):
        a = math.radians(92 + i * 72); uon = (.13, -.1, .15, .12, -.14)[i]
        P = [C + np.array((math.cos(a + uon * k * k) * 1.42 * k, math.sin(a + uon * k * k) * 1.42 * k, .06 * (1 - k) + (.1 * k ** 3))) for k in np.linspace(0, 1, 9)]
        tay.append(np.array(P))
    rk = lambda k: .36 * (1 - k) ** 1.15 + .075
    def fn(X, Y, Z):
        D = np.full(X.shape, 9., np.float32); Zs = Z * 1.55
        for P in tay:
            d = np.full(X.shape, 9., np.float32)
            for j in range(8): d = np.minimum(d, nang(X, Y, Zs, P[j] * (1, 1, 1.55), P[j + 1] * (1, 1, 1.55), rk(j / 8), rk((j + 1) / 8)))
            D = smin(D, d, .2)
        return D / 1.3
    g = mat('vangsao', (.82, .47, .1), 1, .27, toi=(.09, .03, .004), ao=.18, nham=.85, scale=17)
    o, V = sdf(fn, (-1.7, -1.65, -.4), (1.7, 1.65, .55), .015, g)
    og = vang_sang(); do = mat('hongngoc', (.55, .004, .02), .25, .05, Coat_Weight=1, Emission_Color=(.5, 0, .02, 1), Emission_Strength=.12)
    lam = mat('lam', (.004, .26, .3), .3, .06, Coat_Weight=1, Emission_Color=(0, .2, .25, 1), Emission_Strength=.1)
    def mat_tren(P): return (rk(P) / 1.55)
    for P in tay:
        Q = bezier(P, 40); k = np.linspace(0, 1, 40); top = Q + np.c_[np.zeros(40), np.zeros(40), mat_tren(k)]
        T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; S = np.c_[-T[:, 1], T[:, 0], np.zeros(40)]
        for s in (-1, 1):
            vien = Q + S * (s * rk(k) * .56)[:, None] + np.c_[np.zeros((40, 2)), rk(k) * .55]
            ong(vien[5:-2], [.022, .017, .01], og)
            for j in range(8, 36, 4): cau(tuple(Q[j] + S[j] * s * rk(j / 39) * .8 + (0, 0, rk(j / 39) * .4)), .03 * (1.25 - j / 39), og, seg=12)
        for j, m in zip((10, 18, 26, 33), (do, lam, do, lam)):
            r = .11 * (1 - j / 39) + .033; cau(tuple(top[j] + (0, 0, .002)), r, m, (1, 1, .7))
            q = np.linspace(0, TAU, 40); ong(top[j] + np.c_[np.cos(q) * r * 1.12, np.sin(q) * r * 1.12, np.zeros(40) + .006], .017, og, N=8, kin=False)
        cau(tuple(Q[-1] + (0, 0, .03)), .06, og)
    cau((0, -.06, .27), .22, do, (1, 1, .66), 48)
    for r, t in ((.245, .035), (.36, .022)):
        q = np.linspace(0, TAU, 90); ong(np.c_[r * np.cos(q), r * np.sin(q) - .06, np.zeros(90) + .3], t, og, kin=False)
    for i in range(20): a = TAU * i / 20; cau((.302 * math.cos(a), .302 * math.sin(a) - .06, .3), .032, og, seg=10)

def rvsong():
    # song bac cham: than men lam, gan bac uon theo dau song, bot thanh moc cau
    bc = bac(); g = vang()
    lam = mat('menlam', (.006, .07, .25), .35, .1, toi=(0, .006, .03), ao=.25, Coat_Weight=1, nham=.1, scale=4)
    lam2 = mat('menlam2', (.004, .2, .32), .35, .1, Coat_Weight=1)
    ngoai = [(-1.38, -.95), (-1.2, -.25), (-.9, .42), (-.45, .93), (.12, 1.12), (.68, .98), (1.05, .62), (1.16, .2), (.98, -.08), (.7, -.04), (.62, .17)]
    trong = [(1.38, -.95), (.75, -.86), (.2, -.66), (-.13, -.3), (-.18, .12), (0, .42), (.25, .55), (.5, .56), (.68, .45), (.72, .29), (.62, .17)]
    A = bezier(ngoai, 120); B = bezier(trong, 120)
    def than(u, v):
        ku = u[:, 0]; a = A[np.arange(120)]; b = B
        P = a[:, None, :] * (1 - v[..., None]) + b[:, None, :] * v[..., None]
        z = .34 * np.sqrt(np.clip(np.sin(v * math.pi), 0, 1)) * np.clip(np.linalg.norm(a - b, axis=1)[:, None] / 1.2, 0, 1)
        return P[..., 0], P[..., 1], z
    luoi_tham_so(than, 120, 48, lam)
    for k, t in ((0, .09), (.17, .032), (.31, .05), (.47, .022), (.63, .042), (.8, .024), (1.0, .06)):
        d = np.linalg.norm(A - B, axis=1); z = .34 * math.sqrt(max(0, math.sin(k * math.pi))) * np.clip(d / 1.2, 0, 1)
        P = np.c_[A * (1 - k) + B * k, z + .012]
        ong(P, [t * .5, t, t * 1.1, t, t * .45], bc if k != .47 else g)
    for k in (.09, .39, .55, .72, .9):
        d = np.linalg.norm(A - B, axis=1); z = .34 * math.sqrt(math.sin(k * math.pi)) * np.clip(d / 1.2, 0, 1)
        ong(np.c_[A * (1 - k) + B * k, z][8:100], [.004, .014, .005], lam2)
    def moc(x, y, goc, r, t, chieu=-1, z=.12):  # moc bot song xoan
        s = np.linspace(0, 1, 60); a = goc + chieu * s * 4.6; rr = r * (1 - .72 * s)
        cx = x - r * math.cos(goc); cy = y - r * math.sin(goc)
        ong(np.c_[cx + rr * np.cos(a), cy + rr * np.sin(a), np.full(60, z) + .08 * s], [t, t * .85, t * .25], bc)
        cau((cx + rr[-1] * math.cos(a[-1]), cy + rr[-1] * math.sin(a[-1]), z + .08), t * .72, bc)
    moc(.55, 1.2, 1.9, .2, .085); moc(.93, 1.0, 1.35, .22, .09); moc(1.25, .68, .8, .21, .085); moc(1.36, .27, .3, .18, .072); moc(1.13, -.09, -.2, .16, .058)
    moc(.14, 1.25, 2.1, .14, .058); moc(.86, .5, .6, .14, .05, z=.34); moc(.55, .8, 1.3, .15, .05, z=.34)
    ng = mat('ngoctrai', (.82, .84, .86), .5, .1, Coat_Weight=1, Thin_Film_Thickness=410)
    for x, y, r in ((1.45, .92, .075), (1.2, 1.17, .048), (1.47, -.18, .055), (.3, 1.42, .04), (1.0, -.38, .09)): cau((x, y, .2), r, ng)
    # chan song: ba lop
    for y0, z, t, m in ((-.88, .34, .075, bc), (-1.04, .42, .05, g), (-1.17, .3, .09, bc)):
        x = np.linspace(-1.42, 1.42, 200); ong(np.c_[x, y0 + .085 * np.abs(np.sin(x * 4.4 + y0 * 9)) ** .7, np.full(200, z)], [t * .45, t, t, t * .45], m)
    for i in range(6): moc(-1.0 + i * .42, -.66 - .05 * (i % 2), 1.6, .12, .034, z=.4)

# ------------------------------------------------------------------ huy hieu Phom
def huy_hieu(nen, nen_toi):
    g = vang(); og = vang_sang(); R = 1.5
    q = np.linspace(0, TAU, 200)
    def vong(r, t, z, m): ong(np.c_[r * np.cos(q), r * np.sin(q), np.full(200, z)], t, m, N=20, kin=False)
    men = mat('nen', nen, .45, .16, toi=nen_toi, ao=.5, Coat_Weight=1)
    def dia(u, v):
        r = u * 1.36; a = v * TAU; z = -.36 + .025 * np.sin(a * 36) * np.clip((u - .35) * 3, 0, 1) - .06 * (1 - u)
        return r * np.cos(a), r * np.sin(a), z
    luoi_tham_so(dia, 60, 721, men)
    vong(1.42, .1, -.26, g); vong(1.52, .045, -.34, og); vong(1.29, .028, -.3, og); vong(1.33, .014, -.28, og)
    for i in range(52): a = TAU * i / 52; cau((1.42 * math.cos(a), 1.42 * math.sin(a), -.17), .043, og, seg=14)

def mat_thu(x, y, z, rx, ry, iris, doc=True, goc=0):  # mat ho phach, mi nang
    s = mat('trongmat', iris, .35, .06, Coat_Weight=1, Emission_Color=(*iris, 1), Emission_Strength=.45)
    den_ = mat('dongtu', (.004, .002, .001), 0, .03, Coat_Weight=1)
    o = cau((x, y, z), 1, s, (rx, ry, ry * .75), 40); o.rotation_euler.z = goc
    cau((x, y - ry * .05, z + ry * .66), 1, den_, (rx * (.16 if doc else .4), ry * (.86 if doc else .6), ry * .14), 24)
    cau((x - rx * .25, y + ry * .25, z + ry * .82), ry * .11, mat('loe', (1, 1, 1), 0, .5, Emission_Color=(1, 1, 1, 1), Emission_Strength=3), seg=10)

def vien_mat(m, x, y, z, rx, ry, goc, tren=.042):
    co, si = math.cos(goc), math.sin(goc)
    for a0, a1, t, h in ((15, 165, tren, .82), (195, 345, .022, 1.0)):
        a = np.radians(np.linspace(a0 - 15, a1 + 15, 40)); u = rx * 1.08 * np.cos(a); v = ry * h * np.sin(a)
        ong(np.c_[x + u * co - v * si, y + u * si + v * co, np.full(40, z + ry * .55)], [t * .3, t, t * .3], m)

def mameo():
    huy_hieu((.3, .004, .012), (.035, 0, .004))
    def fn(X, Y, Z):
        ax = np.abs(X)
        d = elip(X, Y, Z, (0, .02, -.08), (.76, .68, .52))
        d = smin(d, elip(ax, Y, Z, (.42, -.2, -.02), (.46, .38, .42), -.25), .16)
        for dy, dx in ((-.3, .82), (-.45, .7)): d = smin(d, nang(ax, Y, Z, (.45, -.2, -.08), (dx, dy, -.14), .2, .012), .08)
        tai = nang(ax, Y, Z * 1.9, (.46, .42, -.2), (.82, 1.12, -.2), .34, .015) / 1.5
        hoc = nang(ax, Y, Z * 1.6, (.5, .5, .3), (.77, 1.0, .12), .19, .01) / 1.4
        d = smin(d, smax(tai, -hoc, .04), .09)
        d = smin(d, elip(X, Y, Z, (0, .02, .3), (.16, .52, .2)), .13)
        d = smin(d, elip(ax, Y, Z, (.17, -.33, .34), (.23, .18, .2)), .07)
        d = smin(d, elip(X, Y, Z, (0, -.52, .24), (.2, .13, .17)), .06)
        d = smin(d, elip(ax, Y, Z, (.3, .24, .34), (.3, .11, .14), -.28), .09)    # go may
        d = smax(d, -elip(ax, Y, Z, (.33, .06, .5), (.22, .125, .16), .24), .05)   # hoc mat
        d = smin(d, elip(X, Y, Z, (0, -.86, -.22), (.74, .42, .3)), .14)
        ranh = nang(ax, Y, Z, (.04, .36, .5), (.13, .78, .34), .028, .006)
        ranh = np.minimum(ranh, nang(ax, Y, Z, (.19, .38, .48), (.38, .66, .3), .025, .005))
        d = smax(d, -ranh, .025)
        d = smax(d, -nang(X, Y, Z, (0, -.3, .57), (0, -.45, .48), .012, .012), .02)
        return d
    bm = mat('meobac', (.17, .19, .25), 1, .27, toi=(.004, .004, .012), ao=.2, nham=.3, scale=18)
    o, V = sdf(fn, (-1.12, -1.32, -.55), (1.12, 1.3, .72), .012, bm)
    s = mat('soibac', (.35, .39, .48), 1, .2, toi=(.02, .022, .04), ao=.08)
    def huong(p): d = np.array((p[0], p[1] + .28, -.12)); return d
    soi(V, phap(o), 5200, huong, .1, .0085, s, loc=lambda P: ~((np.abs(np.abs(P[:, 0]) - .33) < .24) & (np.abs(P[:, 1] - .06) < .17)) & ~((np.abs(P[:, 0]) < .34) & (np.abs(P[:, 1] + .36) < .2)))
    g = vang_sang()
    for sx in (-1, 1):
        mat_thu(sx * .325, .055, .36, .19, .1, (.95, .52, .02), goc=sx * .24)
        vien_mat(g, sx * .325, .055, .39, .19, .11, sx * .24, .05)
        for j, (dy, ey) in enumerate(((.04, .12), (-.03, -.05), (-.1, -.22))):
            ong(bezier([(sx * .22, -.33 + dy, .52), (sx * .65, -.3 + dy * 1.6, .55), (sx * 1.14, -.33 + ey * 1.4, .36)], 40), [.015, .009, .002], g, N=8)
        for dx, dy in ((.1, -.3), (.19, -.28), (.14, -.37), (.23, -.36)): cau((sx * dx, dy, .525), .015, bm, seg=8)
    mui = mat('mui', (.55, .3, .1), 1, .2, toi=(.05, .02, .005))
    sdf(lambda X, Y, Z: smax(elip(X, Y, Z, (0, -.2, .55), (.14, .1, .1)), -(Y + .25) * .9 - np.abs(X) * .8 + .0, .03), (-.18, -.34, .42), (.18, -.06, .68), .006, mui)
    ong([(0, -.25, .62), (0, -.36, .55)], .012, mui)
    for sx in (-1, 1): ong(bezier([(0, -.36, .55), (sx * .1, -.43, .52), (sx * .23, -.39, .47)], 24), [.018, .014, .003], mat('mieng', (.02, .01, .01), .8, .4))
    # vong co vang, ngoc
    ong(bezier([(-.66, -.72, .0), (-.34, -.93, .14), (0, -1.0, .18), (.34, -.93, .14), (.66, -.72, 0)], 60), .075, vang())
    cau((0, -1.06, .24), .12, mat('ngoc', (.0, .3, .16), .3, .05, Coat_Weight=1, Emission_Color=(0, .25, .12, 1), Emission_Strength=.15), (1, 1, .7))
    q = np.linspace(0, TAU, 60); ong(np.c_[.135 * np.cos(q), .135 * np.sin(q) - 1.06, np.full(60, .25)], .028, g, kin=False)

def long_vu(pts, m, gan):  # mot lop long vu hinh la: (goc x,y,z, huong, dai, rong)
    for x, y, z, a, L, w in pts:
        def fn(u, v, x=x, y=y, z=z, a=a, L=L, w=w):
            s = v * 2 - 1; ww = w * np.sqrt(np.clip(1 - (u * 1.02 - .28) ** 2 / .56, 0, 1))
            lx = u * L; ly = s * ww; lz = .055 * (1 - s * s) + .06 * u - .022 * (np.abs(s) < .12)
            return x + lx * math.cos(a) - ly * math.sin(a), y + lx * math.sin(a) + ly * math.cos(a), z + lz
        luoi_tham_so(fn, 12, 11, m)
        ong([(x, y, z + .05), (x + math.cos(a) * L * .82, y + math.sin(a) * L * .82, z + .105)], [.012, .003], gan, N=6)

def macu():
    huy_hieu((.008, .028, .17), (0, .003, .022))
    def fn(X, Y, Z):
        ax = np.abs(X)
        d = elip(X, Y, Z, (0, .12, -.14), (.8, .72, .44))
        d = smin(d, elip(X, Y, Z, (0, -.62, -.2), (.82, .62, .36)), .2)
        d = smin(d, nang(ax, Y, Z * 1.8, (.4, .5, -.14), (.92, 1.12, -.1), .26, .008) / 1.4, .1)
        d = smax(d, -elip(ax, Y, Z, (.33, .1, .42), (.37, .37, .2)), .05)         # dia mat lom
        return d
    br = mat('cudong', (.5, .27, .075), 1, .3, toi=(.025, .009, .002), ao=.2, nham=.35, scale=16)
    o, V = sdf(fn, (-1.12, -1.3, -.62), (1.12, 1.26, .45), .013, br)
    sang = mat('cusang', (.86, .58, .22), 1, .23, toi=(.08, .03, .005), ao=.09)
    xin = mat('cuxin', (.26, .12, .035), 1, .3, toi=(.015, .005, .001), ao=.09)
    g = vang_sang()
    # dia mat: tia long toa quanh mat
    for sx in (-1, 1):
        cx, cy = sx * .33, .1
        for lop, (r0, L, n, w, m) in enumerate(((.2, .2, 38, .026, sang), (.14, .14, 26, .024, xin))):
            pts = []
            for i in range(n):
                a = TAU * (i + .5 * lop) / n; pts.append((cx + r0 * math.cos(a), cy + r0 * math.sin(a), .2 + .05 * lop, a, L * random.uniform(.9, 1.15), w))
            long_vu(pts, m, g)
        a = np.radians(np.linspace(100, 320, 80) if sx < 0 else np.linspace(80, -140, 80))
        ong(np.c_[cx + .43 * np.cos(a), cy + .43 * np.sin(a), np.full(80, .27)], [.02, .045, .02], g)
    # long nguc va tran
    pts = []
    for hang, y in enumerate(np.arange(-.46, -1.08, -.13)):
        for i in range(-4, 5):
            x = (i + .5 * (hang % 2)) * .17
            if x * x / .56 + (y + .6) ** 2 / .34 < 1: pts.append((x, y + .06, .1 + .1 * math.cos(x * 2) - (y + .5) ** 2 * .2 - x * x * .28 - .01 * hang, -math.pi / 2 + x * .45, .22, .082))
    long_vu(pts, br, g)
    pts = []
    for hang, (y, n) in enumerate(((.52, 9), (.64, 7), (.74, 5))):
        for i in range(n):
            x = (i - (n - 1) / 2) * .13; pts.append((x, y - .06, .27 - x * x * .35 - hang * .06, math.pi / 2 - x * .9, .18, .055))
    long_vu(pts, sang, g)
    for sx in (-1, 1):
        for k, (dx, dy, L) in enumerate(((.4, .56, .7), (.52, .5, .66), (.63, .43, .55))):
            a = math.atan2(.62 - k * .09, .42 + k * .1) if sx > 0 else math.pi - math.atan2(.62 - k * .09, .42 + k * .1)
            long_vu([(sx * dx, dy, .2 - k * .06, a, L, .07)], sang if k == 1 else xin, g)
        mat_thu(sx * .33, .1, .24, .185, .165, (1.0, .48, .015), doc=False)
        vien_mat(g, sx * .33, .1, .29, .19, .17, sx * .12, .03)
        ong(bezier([(sx * .03, .2, .45), (sx * .25, .31, .47), (sx * .52, .36, .42), (sx * .8, .55, .3)], 50), [.05, .095, .06, .008], g)   # may chu V
    # mo khoam
    mo = mat('mo', (.06, .045, .04), .9, .17, toi=(.004, .003, .003), Coat_Weight=1)
    sdf(lambda X, Y, Z: smin(nang(X, Y, Z, (0, .08, .4), (0, -.14, .56), .115, .085), nang(X, Y, Z, (0, -.14, .56), (0, -.36, .44), .085, .008), .05) + .0 * X, (-.18, -.42, .26), (.18, .22, .7), .006, mo)
    ong(bezier([(0, .17, .5), (0, -.05, .65), (0, -.2, .63), (0, -.33, .5)], 30), [.02, .017, .004], g)

def makhi():
    huy_hieu((.004, .14, .085), (0, .012, .008))
    mp = lambda ax, Y: None
    def fn(X, Y, Z):
        ax = np.abs(X)
        d = elip(X, Y, Z, (0, .1, -.14), (.72, .74, .46))
        tai = elip(ax, Y, Z, (.87, .02, -.12), (.27, .34, .15))
        d = smin(d, smax(tai, -elip(ax, Y, Z, (.9, .02, .06), (.16, .22, .13)), .04), .07)
        d = smin(d, elip(ax, Y, Z, (.28, .15, .2), (.31, .3, .22)), .1)          # quanh mat
        d = smin(d, elip(X, Y, Z, (0, -.39, .2), (.49, .36, .34)), .12)           # mom
        d = smin(d, elip(ax, Y, Z, (.3, .32, .35), (.34, .115, .17), .2), .07)    # go may day
        d = smin(d, elip(X, Y, Z, (0, -.68, .12), (.31, .16, .24)), .07)
        d = smax(d, -elip(ax, Y, Z, (.27, .14, .47), (.19, .12, .13), .14), .045)
        d = smin(d, elip(X, Y, Z, (0, -.08, .42), (.105, .27, .14)), .08)
        d = smin(d, elip(ax, Y, Z, (.085, -.22, .5), (.1, .085, .09)), .04)
        d = smax(d, -elip(ax, Y, Z, (.085, -.25, .6), (.05, .034, .08), .5), .015)
        d = smax(d, -nang(ax, Y, Z, (0, -.47, .57), (.3, -.52, .42), .022, .012), .02)
        d = smax(d, -nang(X, Y, Z, (0, -.29, .57), (0, -.42, .56), .014, .012), .015)
        d = smax(d, -nang(ax, Y, Z, (.14, -.19, .52), (.37, -.42, .38), .018, .006), .02)
        d = smin(d, elip(X, Y, Z, (0, -.96, -.26), (.66, .38, .28)), .14)
        return d
    V0 = None
    def mau(V):
        x, y = np.abs(V[:, 0]), V[:, 1]
        k = np.minimum(np.minimum(np.hypot((x - .27) / .32, (y - .17) / .29), np.hypot(x / .5, (y + .42) / .38)), np.hypot((x - .9) / .17, (y - .02) / .24))
        k = np.clip((1.06 - k) * 9, 0, 1)[:, None]
        z = np.where((V[:, 2] > -.0)[:, None], k, 0)
        return np.array((.4, .13, .05)) * (1 - z) + np.array((.95, .66, .36)) * z
    br = mau_dinh(mat('khidong', (1, 1, 1), 1, .27, nham=.3, scale=16))
    o, V = sdf(fn, (-1.18, -1.36, -.62), (1.18, .95, .72), .012, br, mau)
    s = mat('soikhi', (.55, .2, .065), 1, .24, toi=(.05, .012, .003), ao=.08)
    N = phap(o)
    def huong(p): return np.array((p[0] * 1.2, p[1] - .05, -.2))
    def ngoai_mat(P):
        x, y = np.abs(P[:, 0]), P[:, 1]
        return (np.hypot((x - .27) / .35, (y - .17) / .32) > 1) & (np.hypot(x / .53, (y + .42) / .42) > 1) & (np.hypot((x - .89) / .24, (y - .02) / .31) > 1)
    soi(V, N, 3800, huong, .13, .0095, s, loc=ngoai_mat)
    # bom long quanh mat va dinh dau
    v = []; f = []
    for i in range(520):
        a = random.uniform(-.55, math.pi + .55) if i % 4 else random.uniform(0, TAU)
        r = random.uniform(.58, .72); p = np.array((r * math.cos(a) * .98, .1 + r * math.sin(a), random.uniform(-.14, .14)))
        if abs(p[0]) > .6 and abs(p[1]) < .34: continue
        L = random.uniform(.16, .34) * (1.2 if p[1] > .5 else 1); d = np.array((math.cos(a), math.sin(a), random.uniform(-.1, .3)))
        if p[1] < -.35: continue
        ong([p, p + d * L * .55, p + d * L + (0, -.04, .02)], [.028, .019, .002], s, N=5)
    g = vang_sang()
    for sx in (-1, 1):
        mat_thu(sx * .27, .15, .33, .14, .085, (.9, .42, .01), doc=False, goc=sx * .14)
        vien_mat(g, sx * .27, .15, .36, .145, .095, sx * .14, .048)
        ong(bezier([(sx * .04, .25, .55), (sx * .27, .36, .55), (sx * .56, .36, .4)], 40), [.03, .065, .012], s)
        q = np.linspace(-2.3, 2.3, 40); ong(np.c_[sx * (.9 + .2 * np.cos(q)), .02 + .27 * np.sin(q), np.full(40, .02)], .025, g)
    ong(bezier([(-.33, -.54, .42), (-.16, -.49, .54), (0, -.475, .57), (.16, -.49, .54), (.33, -.54, .42)], 40), [.006, .013, .013, .013, .006], mat('mieng', (.025, .008, .004), .8, .35))
    # khuyen tai va vong co
    for sx in (-1, 1):
        q = np.linspace(0, TAU, 50); ong(np.c_[sx * .93 + .1 * np.cos(q), -.36 + .12 * np.sin(q), .03 + .03 * np.sin(q)], .027, g, kin=False)
    ong(bezier([(-.62, -.82, -.02), (-.3, -1.03, .14), (0, -1.09, .17), (.3, -1.03, .14), (.62, -.82, -.02)], 60), .06, vang())
    for i in range(9):
        x = -.48 + i * .12; cau((x, -1.1 + .52 * x * x, .23 - .2 * x * x), .05 + .02 * (i == 4), mat('hong', (.45, .004, .02), .25, .05, Coat_Weight=1))

# ------------------------------------------------------------------ thuyen go (cung dang voi o sanh)
def ththuyen():
    random.seed(3)
    go_ = mat('go', (.3, .09, .02), .15, .28, toi=(.03, .008, .002), Coat_Weight=.7, nham=.45, scale=5)
    go2 = mat('gotoi', (.075, .02, .006), .1, .35, Coat_Weight=.6, nham=.4, scale=7)
    g = vang(); og = vang_sang(); nodes = []
    def W_(u): return .62 * (1 - abs(u) ** 2.6) ** .7 + .02
    def H0(u): return .95 + .75 * abs(u) ** 2.6
    def than(a, b):
        u = a * 2 - 1; au = np.abs(u); w = .62 * (1 - au ** 2.6) ** .7 + .02; h = .95 + .75 * au ** 2.6; q = b * math.pi
        return 2.15 * u * (1 + .1 * (h - .9)), w * np.cos(q), h - (h + .1) * np.abs(np.sin(q)) ** .8 * (1 - .25 * au ** 3)
    def van(u, v):  # van go: tam dam nhat xen ke, mach ghep den
        t = v * 18; tam = np.floor(t); ke = np.clip((np.abs(t - np.round(t)) - .04) * 12, 0, 1)
        d = .78 + .36 * ((tam * 7) % 5) / 4 + .14 * np.sin(u * 61 + tam * 5) * np.sin(u * 23 + v * 140)
        noi = np.abs(((u * 7 + tam * .37) % 1) - .5) > .488  # cho noi tam
        return np.array((.25, .068, .014)) * (d * (.18 + .82 * ke) * np.where(noi, .35, 1))[..., None]
    luoi_tham_so(than, 281, 289, mau_dinh(mat('govan', (1, 1, 1), .15, .26, Coat_Weight=.8, nham=.45, scale=5)), van)
    for b, t, m in ((.69, .034, g), (.56, .05, go2)):  # dai dong va song day noi tren man truoc
        a = np.linspace(.04, .96, 90); ong(np.stack(than(a, np.full(90, b)), -1) - (0, .02, 0), [t * .5, t, t, t * .5], m)
    for a in np.linspace(.14, .86, 9):  # dinh tan tren dai dong
        cau(tuple(np.array(than(np.float64(a), np.float64(.69))) - (0, .06, 0)), .04, og, seg=12)
    def X(u): return 2.15 * u * (1 + .1 * (H0(u) - .9))
    U = np.linspace(-1, 1, 120)
    for s in (-1, 1): ong([(X(u), s * W_(u), H0(u) + .03) for u in U], .075, g)
    for dz, t, m in ((.24, .03, go2), (.46, .03, go2), (.14, .024, og)):
        ong([(X(u) * .985, -W_(u) * (1.0 - dz * dz * .45) - .012, H0(u) - dz) for u in np.linspace(-.93, .93, 90)], t, m)
    for i in range(23):
        u = -.9 + i * 1.8 / 22; cau((X(u), -W_(u) - .035, H0(u) - .12), .036, og, seg=12)
    ong([(-.0 + X(u), W_(u) * .0, H0(u) - .02) for u in np.linspace(-.97, .97, 60)], .02, go2)
    def hop(c, s, m, v=.03):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=bm.verts); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=v, segments=3, affect='EDGES')
        me = bpy.data.meshes.new('hop'); bm.to_mesh(me); me.materials.append(m); o = bpy.data.objects.new('hop', me); bpy.context.scene.collection.objects.link(o); o.location = c
    hop((0, 0, .9), (3.3, .95, .08), go2)
    hop((1.2, 0, 1.2), (.85, .7, .55), go_); hop((1.2, 0, 1.53), (1.05, .9, .1), g); hop((1.2, 0, 1.63), (.7, .6, .1), go2)
    for x in (.98, 1.2, 1.42): hop((x, -.37, 1.22), (.11, .03, .18), mat('cua', (1, .55, .12), 0, .4, Emission_Color=(1, .5, .1, 1), Emission_Strength=3), .01)
    def buom(cx, z0, h, wd, m, y, nan_):
        def P(a, b, lui=0.):
            t = a; l = -wd * (.55 + .25 * np.sin(t * math.pi)); r = wd * (.75 - .45 * t ** 2)
            return (cx + l + (r - l) * b + .15 * t, y - .4 * np.sin(math.pi * b) * (.6 + .4 * np.sin(math.pi * t)) - .07 * np.abs(np.sin(t * math.pi * nan_)) - lui,
                    z0 + h * t + .28 * b * t)
        luoi_tham_so(P, 100, 50, m, day=.02)
        b = np.linspace(0, 1, 40)
        for k in range(nan_ + 1):
            ong(np.stack(P(np.full(40, k / nan_), b, .025), -1), .033 if k in (0, nan_) else .025, g)
        a = np.linspace(0, 1, 60)
        for e in (0, 1): ong(np.stack(P(a, np.full(60, e), .02), -1), .02, go2)
        ong([(cx + .05, y + .1, .85), (cx + .08, y + .1, z0 + h + .42)], [.065, .045], go2)
        cau((cx + .08, y + .1, z0 + h + .48), .09, og)
    def vai(col, toi): return mat('vai', col, 0, .5, toi=toi, ao=.2, nham=.35, scale=30, Sheen_Weight=.5, Emission_Color=(*col, 1), Emission_Strength=.14)
    buom(.0, 1.7, 2.75, 1.22, vai((.62, .012, .008), (.14, 0, .002)), -.28, 7)
    buom(-1.46, 1.55, 1.95, .72, vai((.85, .24, .012), (.2, .03, .002)), -.32, 5)
    buom(1.42, 1.98, 1.55, .58, vai((.85, .24, .012), (.2, .03, .002)), -.24, 4)
    # co hieu
    def co(u, v): return (.08 + .95 * u, -.18 + .1 * np.sin(u * 7), 4.86 - .42 * v * (1 - u * .9) - .12 * u * u + .06 * np.sin(u * 8))
    luoi_tham_so(co, 30, 8, vai((.55, .01, .01), (.1, 0, 0)), day=.015)
    # den long hai dau
    for x, z in ((-2.3, 2.02), (2.3, 2.02)):
        ong([(x * .97, -.05, 1.6), (x * 1.01, -.1, 2.28), (x * 1.1, -.12, 2.24)], .03, go2)
        cau((x * 1.1, -.12, z), .16, mat('den', (1, .3, .04), 0, .5, Emission_Color=(1, .34, .05, 1), Emission_Strength=3.2), (1, 1, 1.12))
        for dz in (.18, -.18): cau((x * 1.1, -.12, z + dz), .075, g, (1, 1, .4))
    # banh lai va mui rong cach dieu
    ong(bezier([(2.3, 0, 1.45), (2.72, 0, 1.85), (2.74, 0, 2.3), (2.55, 0, 2.38), (2.5, 0, 2.2)], 60), [.11, .09, .055, .03], g)
    ong(bezier([(-2.3, 0, 1.45), (-2.62, 0, 1.7), (-2.66, 0, 1.96)], 30), [.11, .07, .03], g)
    # dung thang: z len thanh y man anh, quay nhe cho thay khoi
    goc = bpy.data.objects.new('goc', None); bpy.context.scene.collection.objects.link(goc)
    for o in list(bpy.context.scene.collection.objects):
        if o.type == 'MESH': o.parent = goc
    goc.rotation_euler = (math.radians(-86), math.radians(-7), 0); goc.scale = (.52,) * 3; goc.location = (0, -1.25, 0)

# ------------------------------------------------------------------ vien ngoc Kho Bau
def kbngoc():
    ng = mat('ngoc', (.04, .85, .76), 0, .0, Transmission_Weight=1, IOR=2.1, Emission_Color=(0, .5, .45, 1), Emission_Strength=.22)
    lop = mat('lop', (.03, .66, .62), .85, .06)
    def da(n, r, z, y, lech=0): return [(r * math.cos(TAU * (i + lech) / n + math.pi / 2), y, r * z * math.sin(TAU * (i + lech) / n + math.pi / 2)) for i in range(n)]
    # truc y: dung; mat ban o tren
    pts = da(8, .66, .72, .98) + da(8, 1.08, .72, .8, .5) + da(16, 1.34, .72, .46) + da(16, 1.34, .72, .34) + da(8, .8, .72, -.5, .5) + [(0, -1.22, 0)]
    def khoi(pts, m, sc):
        bm = bmesh.new()
        for p in pts: bm.verts.new(p)
        r = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new('ngoc'); bm.to_mesh(me); me.materials.append(m)
        for k in m if isinstance(m, list) else []: pass
        o = bpy.data.objects.new('ngoc', me); bpy.context.scene.collection.objects.link(o); o.scale = (sc,) * 3; o.rotation_euler = (math.radians(22), math.radians(9), 0); return o, me
    o, me = khoi(pts, ng, 1.0)
    # xen ke mat phan chieu de giac ngoc lap lanh ro o co nho
    me.materials.append(lop)
    random.seed(8)
    for i, p in enumerate(me.polygons): p.material_index = 1 if random.random() < .45 else 0
    g = vang_sang()
    bpy.context.view_layer.update(); M = o.matrix_world
    E = set()
    for p in me.polygons:
        for a, b in p.edge_keys: E.add((a, b))
    fn = {}
    for p in me.polygons:
        for k in p.edge_keys: fn.setdefault(k, []).append(p.normal.copy())
    canh_ = mat('gocanh', (.7, 1, .95), 1, .08)
    for (a, b), ns in fn.items():  # canh giac sang manh (bo canh dong phang)
        if len(ns) == 2 and ns[0].angle(ns[1]) > .12: ong([M @ me.vertices[a].co, M @ me.vertices[b].co], .0085, canh_, N=6)
    # vau vang kep vao dung dinh vanh ngoc
    vanh = [M @ v.co for v in me.vertices if abs(v.co.y - .46) < .02]; tam = sum(vanh, Vector()) / len(vanh)
    day_ = M @ Vector((0, -1.22, 0))
    for q in (8, 172, 232, 308):  # chau: moi vau chay tu de len, om qua vanh ngoc
        a = math.radians(q); p = max(vanh, key=lambda v: (v.x - tam.x) * math.cos(a) + (v.y - tam.y) * math.sin(a) / .7)
        ra_ = Vector((p.x - tam.x, p.y - tam.y, 0)).normalized()
        P = [day_ - Vector((0, .1, 0)), day_.lerp(p, .34) + ra_ * .09, day_.lerp(p, .7) + ra_ * .1, p + ra_ * .07, p + Vector((0, 0, .11)) - ra_ * .03]
        ong(bezier(P, 40), [.06, .034, .032, .052, .016], g)
        cau(tuple(p + ra_ * .09), .05, g, seg=14)
    for k, r_, t in ((.1, .2, .045), (.3, .46, .026)):  # hai vong de
        c = day_.lerp(tam, k); w = np.linspace(0, TAU, 80); ong(np.c_[c.x + r_ * np.cos(w), c.y + r_ * .35 * np.sin(w), c.z + r_ * .9 * np.sin(w)], t, g, kin=False)
    cau(tuple(day_ - Vector((0, .16, 0))), .11, g)

def loe_sang(im, diem):  # tia lap lanh 4 canh
    W = im.width; lop = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lop)
    for x, y, r in diem:
        x, y, r = x * W, y * W, r * W
        d.polygon([(x - r, y), (x - r * .1, y - r * .1), (x, y - r), (x + r * .1, y - r * .1), (x + r, y), (x + r * .1, y + r * .1), (x, y + r), (x - r * .1, y + r * .1)], fill=(255, 255, 255, 235))
    q = lop.filter(ImageFilter.GaussianBlur(W * .012))
    im.alpha_composite(q); im.alpha_composite(lop); return im

VE = {f.__name__: f for f in (rvoc, rvtrai, rvsanho, rvsao, rvsong, mameo, macu, makhi, ththuyen, kbngoc)}
LOE = {'kbngoc': [(.32, .3, .09), (.72, .47, .05)], 'rvtrai': [(.41, .5, .045)], 'rvsong': [(.8, .2, .05)], 'rvsao': [(.3, .36, .05)]}

def xuat(ten, p):
    co, (x0, y0, x1, y1) = KHUNG[ten]
    im = Image.open(p).convert('RGBA'); bb = im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox(); im = im.crop(bb)
    k = min((x1 - x0) / im.width, (y1 - y0) / im.height); w, h = round(im.width * k), round(im.height * k)
    im = im.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.9, 60, 2))
    ra = Image.new('RGBA', (co, co), (0, 0, 0, 0))
    ra.alpha_composite(im, ((x0 + x1 - w) // 2, y1 - h if ten == 'ththuyen' else (y0 + y1 - h) // 2))
    if ten in LOE: ra = loe_sang(ra, LOE[ten])
    ra.save(os.path.join(G, '../trong/lop', ten + '.webp'), quality=90, method=6)

chon = sys.argv[2] if len(sys.argv) > 2 else 'het'
for ten in (VE if chon == 'het' else chon.split(',')):
    p = os.path.join(RA, ten + '.png')
    if os.environ.get('CHIXUAT') != '1':
        random.seed(7); np.random.seed(7); S = canh(int(640 * NHANH)); VE[ten](); S.render.filepath = p; bpy.ops.render.render(write_still=True)
    xuat(ten, p); print('XONG', ten, flush=True)
