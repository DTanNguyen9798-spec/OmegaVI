# Ca map trum cua Me Luoi Day: map gon, mat to, cuoi nhech, mot rang vang, vay lung sut mieng deo khoen vang.
#   python camap.py <thu muc tam> tinh [px] [mau]          -> <tam>/tinh.png (o sanh, bang quang cao)
#   python camap.py <thu muc tam> khung [px] [mau] [0,17]  -> <tam>/khung/00..67.png (dai boi trong tro, khung da co thi bo qua)
# Ghep vao game: camap_xuat.py. LUONG=5 gioi han so luong CPU, VX=.014 do min cua luoi. Can bpy, numpy, scipy, scikit-image.
import os, sys, math
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")  # do ton bo nho
import numpy as np
import bpy
from mathutils import Vector
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes

OUT, KIEU = os.path.abspath(sys.argv[1]), sys.argv[2]
TINH = KIEU == 'tinh'
PX = int(sys.argv[3]) if len(sys.argv) > 3 else (960 if TINH else 700)
MAU = int(sys.argv[4]) if len(sys.argv) > 4 else 64
VX = float(os.environ.get('VX', '.014'))
NF = 68
BN = 1 if TINH else -1  # ben quay ve may anh: mep nhech, rang vang, may nhuong nam ben nay
PI = math.pi
os.makedirs(OUT, exist_ok=True)


def V(*a): return np.array(a, float)
def dv(v): return np.asarray(v, float) / np.linalg.norm(v)
def mem(v, a, b):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
def hx(s): return np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def lin(c):
    c = np.clip(np.asarray(c, float), 0, 1)
    return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def pha(c, m, t): return c + (np.asarray(m) - c) * np.asarray(t)[..., None]


def cong(P, n, kin=False):  # duong cong qua cac diem
    P = np.array(P, float)
    m = len(P)
    ra = []
    for i in range(m if kin else m - 1):
        a, b, c, d = (P[(i + j) % m] if kin else P[min(max(i + j, 0), m - 1)] for j in (-1, 0, 1, 2))
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        ra.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(ra + ([] if kin else [P[-1:]]))


# ---------------- khoi lien ----------------
LO, HI = V(-2.0, -1.45, -1.3), V(1.6, 1.45, 1.35)
AX = [np.arange(a, b, VX) for a, b in zip(LO, HI)]
X, Y, Z = np.meshgrid(*[a.astype(np.float32) for a in AX], indexing='ij')
D = np.full(X.shape, 9., np.float32)


def gop(d, k):
    global D
    h = np.clip(.5 + .5 * (D - d) / k, 0, 1)
    D = D * (1 - h) + d * h - k * h * (1 - h)


def cat(d, k):
    global D
    h = np.clip(.5 - .5 * (d + D) / k, 0, 1)
    D = D * (1 - h) - d * h + k * h * (1 - h)


def el(c, r):
    x, y, z = X - c[0], Y - c[1], Z - c[2]
    k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2)
    k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2) + 1e-6
    return k0 * (k0 - 1) / k1


def ong(P, R, n=7, dep=1.0):  # chuoi khuc tron noi lien; dep: be ngang (y) so voi chieu cao
    Q = cong(np.c_[P, R], n).astype(np.float32)
    d = np.full(X.shape, 9., np.float32)
    for a, b in zip(Q[:-1], Q[1:]):
        u = b[:3] - a[:3]
        x, y, z = X - a[0], (Y - a[1]) / dep, Z - a[2]
        t = np.clip((x * u[0] + y * u[1] + z * u[2]) / (u @ u + 1e-9), 0, 1)
        d = np.minimum(d, np.sqrt((x - t * u[0]) ** 2 + (y - t * u[1]) ** 2 + (z - t * u[2]) ** 2) - (a[3] + (b[3] - a[3]) * t))
    return d * min(1, dep)


VAY = {}


def vay(ten, O, u, v, vien, day, k=.1, doc=.3):  # vay det: duong vien kin tren mat phang (u, v)
    O, u = V(*O), dv(u)
    v = np.array(v, float); v = dv(v - u * (v @ u)); n = np.cross(u, v)
    B = cong(vien, 14, True)
    lo, hi, h = B.min(0) - .5, B.max(0) + .5, .01
    gx, gy = np.arange(lo[0], hi[0], h), np.arange(lo[1], hi[1], h)
    U, W = np.meshgrid(gx, gy, indexing='ij')
    d, trong = np.full(U.shape, 9.), np.zeros(U.shape, bool)
    for a, b in zip(B, np.roll(B, -1, 0)):
        e = b - a
        t = np.clip(((U - a[0]) * e[0] + (W - a[1]) * e[1]) / (e @ e + 1e-12), 0, 1)
        d = np.minimum(d, np.hypot(U - a[0] - t * e[0], W - a[1] - t * e[1]))
        if a[1] != b[1]:
            trong ^= ((a[1] > W) != (b[1] > W)) & (U < e[0] * (W - a[1]) / e[1] + a[0])
    d = np.where(trong, -d, d)

    def tim(x, y, z):
        p = [x - x.dtype.type(O[0]), y - y.dtype.type(O[1]), z - z.dtype.type(O[2])]
        a, b, c = (p[0] * float(q[0]) + p[1] * float(q[1]) + p[2] * float(q[2]) for q in (u, v, n))
        return map_coordinates(d.astype(np.float32), [(a - lo[0]) / h, (b - lo[1]) / h], order=1, mode='nearest', output=np.float32), a, b, c
    d2, _, _, c = tim(X, Y, Z)
    VAY[ten] = tim
    gop((np.where(d2 < 0, np.abs(c) - np.minimum(day, -d2 * doc), np.hypot(d2, c)) - .008).astype(np.float32), k)  # .008: mep vay tron, khoi rang cua


# than
gop(ong([(-1.42, 0, .14), (-1.05, 0, .06), (-.6, 0, 0), (-.1, 0, -.02), (.38, 0, 0)], [.075, .17, .38, .58, .64], dep=.95), .01)
gop(ong([(.42, 0, .2), (.80, 0, .22), (1.08, 0, .23), (1.24, 0, .22)], [.5, .40, .27, .16], dep=1.1), .16)  # mom tren
gop(ong([(.4, 0, -.20), (.72, 0, -.27), (.90, 0, -.27)], [.45, .34, .27], dep=1.14), .1)  # ham duoi
for s in (-1, 1):
    gop(el((.42, s * .44, -.06), (.34, .25, .28)), .16)  # ma phinh
    gop(ong([(-1.5, s * .03, .13), (-1.15, s * .15, .09), (-.8, s * .24, .06)], [.01, .035, .01]), .08)  # go cuong duoi

# mat to, mi tren xech; ben phai (s=-1) nhuong may
MAT = {}
for s in (-1, 1):
    E, r = V(.64, s * .335, .47), .24
    nhin = dv((.80, s * .52, .10))
    len_ = dv(V(0, 0, 1) - nhin * nhin[2]); ben = np.cross(len_, nhin)  # ben: huong ngang tren mat
    if ben[1] * s < 0: ben = -ben  # luon chi ra phia ngoai
    MAT[s] = (E, r, nhin, len_, ben)
    x, y, z = X - E[0], Y - E[1], Z - E[2]
    cau = np.sqrt(x * x + y * y + z * z)
    xech, ho = (.50, .34) if s == BN else (.34, .52)
    n = dv(len_ * math.cos(xech) - ben * math.sin(xech))
    mp = x * n[0] + y * n[1] + z * n[2]
    # phia trong (gan mui) mi ha thap: phap tuyen nghieng ra ngoai lam phia trong nam duoi mat cat
    gop(np.maximum(cau - r * 1.2, ho * r - mp).astype(np.float32), .035)
    m2 = dv(len_ * -1 + nhin * .1)
    gop(np.maximum(cau - r * 1.13, .74 * r - (x * m2[0] + y * m2[1] + z * m2[2])).astype(np.float32), .04)

# vay
vay('lung', (-.1, 0, .42), (-1, 0, 0), (0, 0, 1), [(-.34, -.05), (-.2, .26), (.08, .56), (.42, .72), (.40, .5), (.33, .40), (.41, .33), (.36, .16), (.42, -.08), (.05, -.2)], .07)
vay('lung2', (-.95, 0, .16), (-1, 0, 0), (0, 0, 1), [(-.12, -.04), (.02, .16), (.2, .24), (.16, .08), (.14, -.06)], .03, .05)
vay('duoi', (-1.4, 0, .14), (-1, 0, 0), (0, 0, 1), [(-.12, 0), (.02, .16), (.18, .44), (.44, .74), (.43, .46), (.31, .2), (.27, .02), (.33, -.16), (.42, -.44), (.17, -.32), (0, -.13)], .05, .07)
vay('bung', (-.8, 0, -.2), (-1, 0, 0), (0, 0, -1), [(-.14, -.06), (.02, .15), (.2, .24), (.17, .08), (.16, -.08)], .035, .05)
for s in (-1, 1):
    vay('nguc%d' % s, (.02, s * .46, -.3), (-.42, s * .74, -.42), (1, 0, 0), [(-.12, .2), (.18, .235), (.5, .13), (.86, -.17), (.92, -.29), (.62, -.24), (.34, -.2), (.1, -.17), (-.12, -.2)], .06, .1)

# khe mang: ba ranh cong, chi khoet lop da mong
for i in range(3):
    x0 = -.03 - .14 * i
    cat(np.where(np.abs(D) < .1, np.hypot(X - (x0 - .05 * np.cos((Z - .05) * 5)), np.maximum(0, np.abs(Z - .05) - .17 + .02 * i)) - .018, 9.).astype(np.float32), .03)

# mieng cuoi: dai cong om quanh mom, mep trai cua ca nhech cao
CX, PM = .28, 1.28
GOC = gaussian_filter(D, .8)


def mep(ph):  # tam va nua be cao mieng theo goc
    q = np.clip(np.abs(ph) / PM, 0, 1)
    zm = -.185 + .185 * ph * ph + .04 * ph * BN
    return zm, .125 * np.sqrt(np.clip(1 - q ** 2.6, 0, 1)) * (1 + .12 * ph * BN)


PH = np.arctan2(Y, X - CX)
zm, hm = mep(PH)
trong_ = np.where((np.abs(PH) < PM) & (X > CX), np.maximum(np.abs(Z - zm) - hm, -(D + .15)), 9.).astype(np.float32)
for s in (-1, 1):  # nep ma o hai mep
    a = s * (PM + .02)
    z0 = float(mep(np.array(a))[0])
    rr = np.linspace(.2, 1.2, 200)
    dd = map_coordinates(GOC, [(CX + rr * math.cos(a) - LO[0]) / VX, (rr * math.sin(a) - LO[1]) / VX, np.full(200, (z0 - LO[2]) / VX)], order=1)
    R0 = rr[np.argmax(dd > 0)]
    p = V(CX + R0 * math.cos(a), R0 * math.sin(a), z0)
    lui = V(-.09, s * .0, 0)
    gop(ong([p + lui + V(.03, 0, .13), p + lui, p + lui + V(.05, 0, -.13)], [.012, .045, .012]), .05)
cat(trong_, .022)
for s in (-1, 1):  # hoc mat, lo mui, seo
    E, r = MAT[s][:2]
    cat((np.sqrt((X - E[0]) ** 2 + (Y - E[1]) ** 2 + (Z - E[2]) ** 2) - r * 1.01).astype(np.float32), .012)
    cat(el((1.13, s * .16, .375), (.045, .022, .026)), .02)


# ---------------- luoi va mau da ----------------
def da():
    v, f, _, _ = marching_cubes(gaussian_filter(D, .75), 0)
    P = v * VX + LO
    x, y, z = P.T
    g0 = map_coordinates(GOC, v.T, order=1)
    rs = np.random.RandomState(3)
    nh = lambda sc: sum(np.sin(P @ rs.normal(0, sc, 3) + rs.uniform(0, 6)) for _ in range(9)) / 4.2
    n1, n2 = nh(5), nh(14)
    # ranh lung va bung: mom trang tu duoi mui, vong len ma, roi luon ve duoi
    ranh = np.interp(x, [-1.6, -1.0, -.5, 0, .3, .6, .9, 1.2, 1.45], [.05, -.04, -.16, -.16, .0, .13, .16, .20, .2]) + .012 * n1
    c = np.zeros_like(P) + hx('#1a70e0')
    c = pha(c, hx('#0a349e'), mem(z + .05 * n1, .20, .60))
    c = pha(c, hx('#38b4ff'), .75 * (1 - mem(z - ranh, .02, .24)))
    # vet van dam hai ben lung
    q = x + .22 * np.abs(z - .3) + .03 * n1
    for x0, rong in ((.16, .05), (-.12, .055), (-.38, .06), (-.63, .055), (-.86, .045), (-1.07, .035)):
        c = pha(c, hx('#062a86'), .85 * np.exp(-((q - x0) / rong) ** 4) * mem(z - ranh, .08, .2))
    for px, pz, pr in ((.34, .24, .034), (.25, .32, .026), (.36, .34, .02), (.22, .22, .02), (.29, .41, .016)):  # tan nhang sau mat
        c = pha(c, hx('#7fe0ff'), .85 * (1 - mem(np.hypot(x - px, z - pz), pr * .7, pr * 1.2)) * (np.abs(y) > .25))
    c = pha(c, hx('#0a3cae'), .45 * mem(n2, .25, .75) * mem(z - ranh, .06, .2))  # da loang nhe
    trang = pha(np.zeros_like(P) + hx('#ffffff'), hx('#cfe2f6'), mem(-z, .25, .75))
    bung = 1 - mem(z - ranh, -.018, .02)
    # quanh vay: vay giu mau rieng
    laV = np.zeros(len(P))
    fs = np.zeros(len(P))
    for ten, tim in VAY.items():
        d2, a, b, t = tim(x, y, z)
        o = (d2 < .03) & (np.abs(t) < .13)
        goc = {'duoi': .05, 'lung': 9, 'lung2': 9, 'bung': 9}.get(ten, .10)
        if ten.startswith('nguc'):
            w = o * mem(a, .1, .24)
            fs = np.maximum(fs, o * np.clip((a - .05) / .85, 0, 1))
            m = pha(np.zeros_like(P) + hx('#1e78e6'), hx('#0a2f98'), mem(a, .3, .85))
            m = pha(m, hx('#eaf4ff'), mem(-z * 0 + t * (1 if ten.endswith('-1') else -1), .0, .02) * .0)
        elif ten == 'duoi':
            w = o * mem(a, -.02, .1); m = pha(np.zeros_like(P) + hx('#1a68da'), hx('#08288c'), mem(np.abs(b), .15, .65))
        else:
            cao = {'lung': .72, 'lung2': .24, 'bung': .24}[ten]
            w = o * mem(b, .05 if ten != 'lung' else .1, .12 if ten != 'lung' else .22)
            m = pha(np.zeros_like(P) + hx('#1a68da'), hx('#08288c'), mem(b / cao, .3, 1))
        tia = .5 + .5 * np.sin((np.arctan2(b, a + .4) if ten in ('duoi',) or ten.startswith('nguc') else np.arctan2(a + .5, b + .3)) * 46)
        m = pha(m, hx('#46c4ff'), .22 * tia * mem(-d2, .015, .06))
        m = pha(m, hx('#6fe0ff'), .6 * (1 - mem(-d2, .0, .03)))
        c = pha(c, m, w); laV = np.maximum(laV, w)
    c = pha(c, trang, bung * (1 - laV))
    ph = np.arctan2(y, x - CX)
    zz, hh = mep(ph)
    gan = np.where((np.abs(ph) < PM + .1) & (x > CX), np.abs(z - zz) - hh, 9)
    c = pha(c, hx('#ff9fb0'), .30 * np.exp(-((np.hypot(x - .42, (z - .02) * 1.2)) / .13) ** 2) * (np.abs(y) > .45))  # ma hong nhe
    c = pha(c, hx('#8fa9cc'), .55 * (1 - mem(np.abs(gan), .0, .035)))  # moi
    tr = (gan < .012) & (g0 < -.012)
    c = pha(c, pha(np.zeros_like(P) + hx('#b01838'), hx('#2a0212'), mem(-g0, .05, .13)), tr * 1.)
    for s in (-1, 1):  # mi mat dam, vien hoc mat
        E, r, nhin, len_, ben = MAT[s]
        d = np.linalg.norm(P - E, axis=1) / r
        h = (P - E) @ len_
        c = pha(c, hx('#0b3aa8'), mem(h, -.2 * r, .3 * r) * (1 - mem(d, 1.18, 1.42)))
        c = pha(c, hx('#03103c'), 1 - mem(d, 1.03, 1.10))
    c = pha(c, hx('#0a1c60'), .8 * (1 - mem(np.sqrt((x - 1.13) ** 2 + (np.abs(y) - .16) ** 2 + (z - .375) ** 2), .025, .05)))
    me = bpy.data.meshes.new('da')
    f = f[:, ::-1]
    me.vertices.add(len(P)); me.vertices.foreach_set('co', P.astype(np.float32).ravel())
    me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.astype(np.int32).ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype=np.int32))
    me.update(calc_edges=True)
    A = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT')
    A.data.foreach_set('color', np.c_[lin(c), np.where(tr, 0, 1.)].astype(np.float32).ravel())
    return me, P, fs


bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
C = S.collection
VAT = []  # (vat, toa do nghi, trong so vay nguc)


def mat(ten, col=None, rough=.35, kim=0, bump=0, vien=0, **k):
    m = bpy.data.materials.new(ten); m.use_nodes = True
    nt = m.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = kim
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    if col is None:
        at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'mau'; nt.links.new(at.outputs['Color'], b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*lin(hx(col)), 1)
    if bump:  # da nham li ti nhu da ca map that
        at2 = nt.nodes.new('ShaderNodeAttribute'); at2.attribute_name = 'nghi'
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 70; n.inputs['Detail'].default_value = 3
        n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 9; n2.inputs['Detail'].default_value = 4
        nt.links.new(at2.outputs['Vector'], n.inputs['Vector']); nt.links.new(at2.outputs['Vector'], n2.inputs['Vector'])
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .012
        nt.links.new(n.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = rough - .1; mr.inputs[4].default_value = rough + .14
        nt.links.new(n2.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    if vien:  # vien sang men theo bo hinh
        lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .28
        pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.2; nt.links.new(lw.outputs['Facing'], pw.inputs[0])
        mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = vien; nt.links.new(pw.outputs[0], mu.inputs[0]); m3 = nt.nodes.new('ShaderNodeMath'); m3.operation = 'MULTIPLY'; nt.links.new(mu.outputs[0], m3.inputs[0]); nt.links.new(at.outputs['Alpha'], m3.inputs[1])  # trong mieng khong phat vien
        b.inputs['Emission Color'].default_value = (.08, .55, 1, 1); nt.links.new(m3.outputs[0], b.inputs['Emission Strength'])
    return m


def them(me, m, P, fs=None):
    o = bpy.data.objects.new(me.name, me); C.objects.link(o); me.materials.append(m)
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    at = me.attributes.new('nghi', 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', P.astype(np.float32).ravel())
    VAT.append((o, P.copy(), fs)); return o


def luoi(ten, P, nu, nv, m, mau=None):  # luoi o vuong nu x nv, khep vong theo v
    F = [(i * nv + j, i * nv + (j + 1) % nv, (i + 1) * nv + (j + 1) % nv, (i + 1) * nv + j) for i in range(nu - 1) for j in range(nv)]
    me = bpy.data.meshes.new(ten); me.from_pydata(P.tolist(), [], F); me.update()
    if mau is not None: A = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); A.data.foreach_set('color', np.c_[lin(mau), np.ones(len(P))].astype(np.float32).ravel())
    return them(me, m, P)


def cauve(ten, E, r, truc, m, mau=None, det=1.0, nu=70, nv=96):  # cau, cuc huong theo truc; mau(goc, quanh)
    t = dv(truc); u = dv(np.cross((0, 0, 1), t)); w = np.cross(t, u)
    a = np.linspace(1e-3, PI, nu)[:, None]; b = np.linspace(0, 2 * PI, nv, endpoint=False)[None]
    a, b = (np.broadcast_to(q, (nu, nv)).ravel() for q in (a, b))
    P = np.asarray(E) + r * (np.cos(a)[:, None] * t * det + np.sin(a)[:, None] * (np.cos(b)[:, None] * u + np.sin(b)[:, None] * w))
    return luoi(ten, P, nu, nv, m, None if mau is None else mau(a, b))


me, P0, fs0 = da()
DA = mat('da', rough=.36, bump=.34, vien=.9, Coat_Weight=.35, Coat_Roughness=.16, Subsurface_Weight=.08, Subsurface_Scale=.05)
them(me, DA, P0, fs0)

# trong mat: mong ho phach, con nguoi to, hai dom sang
MM = mat('mat', rough=.12, Coat_Weight=1, Coat_Roughness=.02)
SANG = mat('dom', '#ffffff', .3, Emission_Color=(1, 1, 1, 1), Emission_Strength=1.6)


def trong_mat(a, b):
    c = np.zeros((len(a), 3)) + hx('#fbfdff')
    c = pha(c, hx('#b9cbe6'), mem(a, .95, 1.5))
    I, N = .78, .47
    tia = .5 + .5 * np.sin(b * 23 + 2 * np.sin(b * 5))
    m = pha(np.zeros((len(a), 3)) + hx('#ffd23a'), hx('#ff7a0a'), mem(a, N + .08, I))
    m = pha(m, hx('#fff3a0'), .55 * tia * np.exp(-((a - N - .12) / .1) ** 2))
    m = pha(m, hx('#ffef9a'), .5 * mem(-np.sin(b), .1, 1) * mem(a, N, N + .1))
    m = pha(m, hx('#4a1400'), mem(a, I - .09, I))
    m = pha(m, hx('#0a0410'), 1 - mem(a, N - .02, N + .03))
    return pha(c, m, 1 - mem(a, I - .01, I + .03))


for s in (-1, 1):
    E, r, nhin, len_, ben = MAT[s]
    # huong mat: ca hai liec ve phia may anh
    huong = dv(nhin + (V(.12, -.10, -.02) if s < 0 else V(.12, -.42, -.02)) if not TINH else V(.80, .42 if s > 0 else .10, -.12))
    cauve('mat', E, r, huong, MM, trong_mat)
    u = dv(np.cross((0, 0, 1), huong)); w = np.cross(huong, u)
    for du, dw, rr in ((-.24 * BN, .25, .047), (.22 * BN, -.26, .022)):
        k = dv(huong + u * du + w * dw)
        cauve('dom', E + k * r * .985, rr, k, SANG, det=.28, nu=14, nv=24)


# rang: ngoi bo tron, mot cai vang
def matngoai(ph, z):
    rr = np.linspace(.15, 1.3, 300)
    d = map_coordinates(GOC, [(CX + rr * math.cos(ph) - LO[0]) / VX, (rr * math.sin(ph) - LO[1]) / VX, np.full(300, (z - LO[2]) / VX)], order=1)
    i = np.nonzero(d < 0)[0]
    return rr[i[-1]] if len(i) else .3


NGA = mat('rang', '#fffaf0', .18, Coat_Weight=.6, Coat_Roughness=.06, Subsurface_Weight=.15, Subsurface_Scale=.04, Emission_Color=(1, .97, .9, 1), Emission_Strength=.10)
VANG = mat('vang', '#ffb51e', .16, 1)


def rang(ph, tren, rong, dai, m):
    z, h = (float(q) for q in mep(np.array(ph)))
    za = z + (h + .035) * (1 if tren else -1); zb = za - dai * (1 if tren else -1)
    ra, rb = matngoai(ph, za) - .062, matngoai(ph, zb) - .050
    n, k = 16, 20
    t = np.linspace(0, 1, n)
    be = np.r_[rong * (1 - t[:-1] ** 1.7) ** .85, .001]
    dy = np.r_[.045 * (1 - t[:-1] ** 1.8) ** .8, .001]
    tt, rt = V(-math.sin(ph), math.cos(ph), 0), V(math.cos(ph), math.sin(ph), 0)
    P = []
    for i in range(n):
        o = V(CX, 0, za + (zb - za) * t[i]) + rt * (ra + (rb - ra) * t[i] + .012 * math.sin(PI * t[i]))
        for j in range(k): P.append(o + tt * be[i] * math.cos(j * 2 * PI / k) + rt * dy[i] * math.sin(j * 2 * PI / k))
    luoi('rang', np.array(P), n, k, m)


Ut = np.linspace(-1.10, 1.10, 12)
for i, a in enumerate(Ut):
    h = float(mep(np.array(a))[1])
    rang(a, True, .078 - .024 * abs(a), .06 + h * 1.35, VANG if i == (8 if BN > 0 else 3) else NGA)
for a in (Ut[1:] + Ut[:-1]) / 2:
    h = float(mep(np.array(a))[1])
    rang(a, False, .070 - .022 * abs(a), .05 + h * 1.0, NGA)


def khoen(O, R, r, truc, m, u0=(0, 0, 1)):
    t = dv(truc); u = dv(np.array(u0, float) - t * (np.array(u0) @ t)); w = np.cross(t, u)
    a, b = np.linspace(0, 2 * PI, 49), np.linspace(0, 2 * PI, 16, endpoint=False)
    P = np.array([np.asarray(O) + (u * math.cos(i) + w * math.sin(i)) * (R + r * math.cos(j)) + t * r * math.sin(j) for i in a for j in b])
    luoi('khoen', P, 49, 16, m)


khoen((-.445, 0, .905), .085, .021, (.35, 1, 0), VANG)   # khoen vang o vet sut vay lung
khoen((-.468, 0, .75), .06, .017, (.3, 1, .1), VANG)


del X, Y, Z, D, GOC, PH, zm, hm, trong_  # tra bo nho truoc khi dung hinh


# ---------------- uon than ----------------
G = np.linspace(-2.1, 1.7, 500)


def boi(P, fs, ph, tu_the):
    x, y, z = P.T.copy()
    if fs is not None:  # vay nguc vo, dau vay tre pha
        s = np.sign(y)
        a = fs ** 1.3 * (.30 * np.sin(ph - fs * 1.2) + .04) if not TINH else fs ** 1.2 * np.where(s > 0, .62, .10)
        z = z + a * .85; y = y - s * np.abs(a) * .25 * fs
        x = x + fs * (.05 * np.cos(ph - fs) if not TINH else np.where(s > 0, .16, .05))
    d = np.clip((.25 - G) / 1.9, 0, 1.2)
    if TINH: th, tv = -1.0 * d ** 1.1, -.50 * d ** 1.2       # duoi quat ngang va hat len
    else: th, tv = (.10 * mem(G, .2, .7) * math.sin(ph + 2.4) + .95 * d ** 1.15 * np.sin(ph + (G - .25) * 1.75)), .05 * d * math.sin(ph + 1)
    h = G[1] - G[0]; goc = np.argmin(np.abs(G - .25))
    cx, cy, cz = (np.cumsum(q) * h for q in (np.cos(th) * np.cos(tv) * np.ones_like(G), np.sin(th) * np.ones_like(G), np.sin(tv) * np.ones_like(G)))
    cx, cy, cz = cx - cx[goc] + .25, cy - cy[goc], cz - cz[goc]
    T, Tv = np.interp(x, G, th * np.ones_like(G)), np.interp(x, G, tv * np.ones_like(G))
    X_, Y_, Z_ = np.interp(x, G, cx), np.interp(x, G, cy), np.interp(x, G, cz)
    # he truc tai moi khuc: ngang (-sinT, cosT, 0), dung (-sinTv cosT, -sinTv sinT, cosTv)
    q = np.c_[X_ - y * np.sin(T) - z * np.sin(Tv) * np.cos(T), Y_ + y * np.cos(T) - z * np.sin(Tv) * np.sin(T), Z_ + z * np.cos(Tv)]
    lan = .10 * math.sin(ph + .6) if not TINH else 0
    q = np.c_[q[:, 0], q[:, 1] * math.cos(lan) - q[:, 2] * math.sin(lan), q[:, 1] * math.sin(lan) + q[:, 2] * math.cos(lan)]
    if not TINH: q[:, 2] += .018 * math.sin(ph + 1.2)
    return q @ tu_the.T


def quay(yaw, ngua, lac=0):
    a, b, c = (math.radians(q) for q in (yaw, ngua, lac))
    Rz = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])
    Ry = np.array([[math.cos(b), 0, -math.sin(b)], [0, 1, 0], [math.sin(b), 0, math.cos(b)]])
    Rx = np.array([[1, 0, 0], [0, math.cos(c), -math.sin(c)], [0, math.sin(c), math.cos(c)]])
    return Rz @ Ry @ Rx


# ---------------- may anh, den ----------------
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); C.objects.link(cam); S.camera = cam
S.render.engine = 'CYCLES'; cy = S.cycles; cy.samples = MAU; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True; cy.max_bounces = 5; cy.sample_clamp_indirect = 5
S.render.film_transparent = True; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.use_persistent_data = True
S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ.get('LUONG', '5'))


def den(loc, e, size, col, to=(0, 0, 0)):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'DISK'; l.size = size; l.energy = e; l.color = col
    o = bpy.data.objects.new('l', l); C.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True; nt = wd.node_tree
bg = next(n for n in nt.nodes if n.type == 'BACKGROUND'); tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1
rp = nt.nodes.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].color = (.05, .12, .35, 1); e[1].color = (1.1, 1.15, 1.2, 1); e.new(.5).color = (.42, .52, .7, 1) if TINH else (.22, .38, .7, 1)
nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .7


def dat(ph, tu_the, lech=(0, 0, 0)):
    for o, P, fs in VAT:
        q = boi(P, fs, ph, tu_the) + lech
        o.data.vertices.foreach_set('co', q.astype(np.float32).ravel()); o.data.update()


if TINH:
    # lao cheo ra truoc, mom huong trai duoi, duoi hat len phia sau
    TT = quay(-114, -3, -6)
    cd.lens = 62; cd.sensor_width = 36; kc = 7.2
    cam.location = (0, -kc, .5); cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    den((-3.4, -4.2, 5), 400, 2.0, (1, .95, .88)); den((3.6, 2.6, 2.6), 620, 1.3, (.25, .7, 1)); den((-3.6, 2.4, 1.2), 420, 1.2, (1, .62, .22)); den((1.5, -6, -.8), 170, 3, (1, .97, .94)); den((0, -2, -4), 25, 2.5, (.3, .7, 1))
    dat(0, TT)
    # phong vua khung: tinh hop hinh qua may anh
    bpy.context.view_layer.update()
    M = np.array(cam.matrix_world.inverted())
    A = np.concatenate([boi(P, fs, 0, TT) for _, P, fs in VAT]) @ M[:3, :3].T + M[:3, 3]
    u, v = A[:, 0] / -A[:, 2], A[:, 1] / -A[:, 2]
    cu, cv, w = (u.max() + u.min()) / 2, (v.max() + v.min()) / 2, max(np.ptp(u), np.ptp(v)) * 1.02
    cd.lens = 36 / w; cd.shift_x = cu / w; cd.shift_y = cv / w
    print('hop', np.ptp(u) / w, np.ptp(v) / w)
    S.render.resolution_x = S.render.resolution_y = PX
    S.render.filepath = OUT + '/tinh.png'; bpy.ops.render.render(write_still=True)
else:
    # khung hinh giu dung LU_ANH.map trong g/luoi.js: [68, 7, -64.9, -43.33, 125.84, 88.09], o 350x245
    x0, y0, rong, cao = -64.9, -43.33, 125.84, 88.09
    DAI = float(os.environ.get('DAI', '2.58'))  # so don vi dung hinh ung voi 100 don vi chieu dai than trong tro
    TT = quay(-30, 0)
    cd.type = 'ORTHO'; cd.sensor_fit = 'HORIZONTAL'; cd.ortho_scale = rong / 100 * DAI
    g = math.radians(6); cam.location = (0, -6 * math.cos(g), 6 * math.sin(g)); cam.rotation_euler = (-cam.location).to_track_quat('-Z', 'Y').to_euler()
    cd.shift_x = (x0 + rong / 2) / rong; cd.shift_y = -(y0 + cao / 2) / rong
    den((-.8, -4, 4.4), 330, 2.4, (1, .96, .9)); den((3.6, -2.2, .8), 70, 1.6, (1, .92, .8)); den((-2.4, 3.2, 2.6), 330, 1.4, (.3, .8, 1)); den((3.0, 2.8, 1.8), 260, 1.2, (1, .75, .35)); den((.3, -.4, -4), 70, 2, (.25, .7, 1))
    S.render.resolution_x = PX; S.render.resolution_y = round(PX * 245 / 350)
    LE = (float(os.environ.get('LX', '.10')), 0, float(os.environ.get('LZ', '-.10')))
    os.makedirs(OUT + '/khung', exist_ok=True)
    for k in ([int(v) for v in sys.argv[5].split(',')] if len(sys.argv) > 5 else range(NF)):
        f = f'{OUT}/khung/{k:02d}.png'
        if os.path.exists(f) and len(sys.argv) <= 5: continue
        dat(k / NF * 2 * PI, TT, LE)
        S.render.filepath = f; bpy.ops.render.render(write_still=True)
