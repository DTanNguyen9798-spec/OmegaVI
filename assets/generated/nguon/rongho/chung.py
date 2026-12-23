# Cong cu chung cho canh Rong dau Ho: luoi tu SDF, khung xuong, vat lieu, long to (hair curves), ong va vay.
import math, numpy as np, bpy
from skimage.measure import marching_cubes
from scipy.interpolate import PchipInterpolator
V = lambda *a: np.array(a, float)
def chuan(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def mem(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ---- Chuyen dong: khoa (t, gia tri) lap kin vong 0..1 ----
def vong(khoa):
    t = [k[0] for k in khoa]; v = np.array([k[1] for k in khoa], float)
    T = np.array([x - 1 for x in t] + t + [x + 1 for x in t]); W = np.concatenate([v, v, v])
    f = PchipInterpolator(T, W, axis=0); return lambda u: f(u % 1.0)

# ---- SDF ----
def sd_el(p, c, r, rot=None):
    q = p - c
    if rot is not None: q = q @ rot
    r = np.array(r, float); k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1)
    return k0 * (k0 - 1) / (k1 + 1e-9)
def sd_ong(p, P, R):  # chuoi doan thang ban kinh thay doi
    d = np.full(len(p), 9.0)
    for i in range(len(P) - 1):
        a = np.array(P[i], float); b = np.array(P[i + 1], float) - a; t = np.clip((p - a) @ b / (b @ b + 1e-12), 0, 1)
        d = np.minimum(d, np.linalg.norm(p - a - t[:, None] * b, axis=1) - (R[i] + (R[i + 1] - R[i]) * t))
    return d
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)

def luoi_sdf(f, lo, hi, b):
    xs = [np.arange(lo[i], hi[i] + b, b) for i in range(3)]; sh = [len(x) for x in xs]
    g = np.stack(np.meshgrid(*xs, indexing='ij'), -1).reshape(-1, 3)
    val = np.concatenate([f(g[i:i + 250000]) for i in range(0, len(g), 250000)]).reshape(sh)
    v, fc, _, _ = marching_cubes(val, 0, spacing=(b, b, b))
    return v + np.array(lo), fc.astype(np.int32)

def phap(v, f):
    n = np.zeros_like(v); e = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for i in range(3): np.add.at(n, f[:, i], e)
    return chuan(n)

def rai(v, f, n, seed=1):  # lay n diem deu theo dien tich
    rng = np.random.default_rng(seed)
    s = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1)
    i = rng.choice(len(f), n, p=s / s.sum()); a = np.sqrt(rng.random(n)); b = rng.random(n)
    w = np.stack([1 - a, a * (1 - b), a * b], 1)
    return f[i], w

def on_nhieu(p, f, seed=0):  # nhieu muot re tien: tong cac song sin theo huong ngau nhien
    rng = np.random.default_rng(seed); s = 0
    for i in range(5):
        d = chuan(rng.normal(size=3)); s = s + np.sin(p @ d * f * (1 + .37 * i) + rng.random() * 6.3)
    return s / 5

# ---- Blender ----
def doi_luoi(ten, v, f, mat, mau=None, them=None, muot=True):
    """Tao hoac cap nhat doi tuong luoi; f la mang (n,k)."""
    o = bpy.data.objects.get(ten)
    if o is None:
        me = bpy.data.meshes.new(ten); o = bpy.data.objects.new(ten, me); bpy.context.scene.collection.objects.link(o)
    me = o.data
    me.clear_geometry(); me.materials.clear()
    f = np.asarray(f, np.int32); k = f.shape[1]
    me.vertices.add(len(v)); me.vertices.foreach_set('co', np.asarray(v, np.float32).ravel())
    me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, k, dtype=np.int32))
    me.update(calc_edges=True)
    if muot: me.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
    for ten_, val in [('mau', mau)] + list((them or {}).items()):
        if val is None: continue
        a = me.attributes.new(ten_, 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.asarray(val, np.float32).ravel())
    me.materials.append(mat); me.update()
    return o

def doi_long(ten, P, r, mau, mat):
    """P: (soi, diem, 3); r: (soi, diem); mau: (soi, 3)."""
    n, m, _ = P.shape
    o = bpy.data.objects.get(ten)
    if o is None:
        cu = bpy.data.hair_curves.new(ten); o = bpy.data.objects.new(ten, cu); bpy.context.scene.collection.objects.link(o)
        cu.add_curves([m] * n); cu.materials.append(mat)
        cu.attributes.new('radius', 'FLOAT', 'POINT'); cu.attributes.new('mau', 'FLOAT_VECTOR', 'CURVE')
        cu.attributes['mau'].data.foreach_set('vector', np.asarray(mau, np.float32).ravel())
    cu = o.data
    cu.attributes['position'].data.foreach_set('vector', np.asarray(P, np.float32).ravel())
    cu.attributes['radius'].data.foreach_set('value', np.asarray(r, np.float32).ravel())
    cu.update_tag()
    return o

def vat(ten, mau=(1, 1, 1), rough=.5, metal=0., thuoc=True, phat=None, sang=0., coat=0., vay=0., vay_manh=.6, spec=.5):
    """thuoc: lay mau tu thuoc tinh 'mau'; vay: tan so van vay (voronoi tren toa do nghi 'nghi')."""
    m = bpy.data.materials.new(ten); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = next(x for x in N if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*mau, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .15; b.inputs['Specular IOR Level'].default_value = spec
    if thuoc:
        a = N.new('ShaderNodeAttribute'); a.attribute_name = 'mau'; L.new(a.outputs['Color'], b.inputs['Base Color'])
    if phat is not None:
        b.inputs['Emission Color'].default_value = (*phat, 1); b.inputs['Emission Strength'].default_value = sang
    if vay:
        a = N.new('ShaderNodeAttribute'); a.attribute_name = 'nghi'; vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = vay
        L.new(a.outputs['Vector'], vo.inputs['Vector'])
        bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = vay_manh; bu.inputs['Distance'].default_value = .03; bu.invert = True
        L.new(vo.outputs['Distance'], bu.inputs['Height']); L.new(bu.outputs['Normal'], b.inputs['Normal'])
    return m

# ---- Ong theo duong cong (sung, rau, mong, rang, thit chan) ----
def khung_ong(P, len0=None):
    T = chuan(np.gradient(P, axis=0)); U = np.zeros_like(P)
    u = V(0, 0, 1) if len0 is None else len0
    for i in range(len(P)):
        u = u - T[i] * (u @ T[i]); n = np.linalg.norm(u)
        if n < 1e-4: u = np.cross(T[i], V(0, 1, 0)); n = np.linalg.norm(u)
        u = u / n; U[i] = u
    return T, U, np.cross(T, U)
def ong(P, R, k=10, dep=1.0, len0=None):
    P = np.asarray(P, float); R = np.asarray(R, float); n = len(P)
    T, U, S = khung_ong(P, len0); g = np.arange(k) / k * 2 * math.pi
    v = (P[:, None] + R[:, None, None] * (np.cos(g)[None, :, None] * U[:, None] + dep * np.sin(g)[None, :, None] * S[:, None])).reshape(-1, 3)
    i = np.arange(n - 1)[:, None] * k; j = np.arange(k); j1 = (j + 1) % k
    f = np.stack([i + j, i + j1, i + k + j1, i + k + j], -1).reshape(-1, 4)
    return v, f.astype(np.int32)
def gop(*ds):
    v, f, n = [], [], 0
    for x in ds: v.append(x[0]); f.append(x[1] + n); n += len(x[0])
    return np.concatenate(v), np.concatenate(f)
def spline(P, n):  # catmull-rom qua cac diem
    P = np.asarray(P, float); Q = np.concatenate([2 * P[:1] - P[1:2], P, 2 * P[-1:] - P[-2:-1]])
    t = np.linspace(0, len(P) - 1 - 1e-6, n); i = t.astype(int); u = (t - i)[:, None]
    a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
    return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)
def ik(a, c, l1, l2, huong):  # khop giua cua chuoi hai doan a -> c, gap ve phia 'huong'
    d = c - a; n = np.linalg.norm(d); e = d / (n + 1e-9); m = min(n, (l1 + l2) * .995)
    x = (l1 * l1 - l2 * l2 + m * m) / (2 * m); h = math.sqrt(max(l1 * l1 - x * x, 0))
    p = huong - e * (huong @ e); p = p / (np.linalg.norm(p) + 1e-9)
    return a + e * x + p * h, a + e * m

# ---- Phep bien doi ----
def quay_y(g):  # g > 0: ngoc len (huong +x nhin len +z)
    c, s = math.cos(g), math.sin(g); return np.array(((c, 0, -s), (0, 1, 0), (s, 0, c)))
def quay_z(g):
    c, s = math.cos(g), math.sin(g); return np.array(((c, -s, 0), (s, c, 0), (0, 0, 1)))
def quay_x(g):
    c, s = math.cos(g), math.sin(g); return np.array(((1, 0, 0), (0, c, -s), (0, s, c)))
def M(R=None, t=(0, 0, 0)):
    m = np.eye(4)
    if R is not None: m[:3, :3] = R
    m[:3, 3] = t; return m
def tai(m, p): return p @ m[:3, :3].T + m[:3, 3]
def khung_xuong(a, b, ngang):
    x = chuan(b - a); y = ngang - x * (ngang @ x); y = chuan(y); return np.stack([x, y, np.cross(x, y)], 1)
def bien_xuong(a, b, a2, b2, ngang=V(0, 1, 0), ngang2=V(0, 1, 0), gian=True):
    """Phep dua xuong (a,b) luc nghi toi (a2,b2); gian theo chieu xuong neu doi dai."""
    A = khung_xuong(a, b, ngang); B = khung_xuong(a2, b2, ngang2)
    s = np.eye(3)
    if gian: s[0, 0] = np.linalg.norm(b2 - a2) / np.linalg.norm(b - a)
    R = B @ s @ A.T
    return M(R, a2 - R @ a)
