"""Bau Cua, bo hinh co nho: con vat phap lam (men mau, chi vang) kham vao xuc xac nga. Net tu ve bang cong thuc trong tep nay.

  python baucua_xx.py <thu muc ra> <ten,ten... | het>
    mat_<con>  mat xuc xac nhin thang, vuong 512 (nen con 256), dan vao .cube i nhu Tai Xiu
    con_<con>  rieng con vat, nen trong, 384 (nen con 192): lich su, thong ke, nhan x2 x3
    nam1..3    vien xuc xac nam nghieng thay ba mat, nen trong, 384: o sanh
  <con>: nai bau ga ca cua tom.  NHANH=.5 dung thu nho; LUONG=8 so luong CPU (mac dinh chua 2 nhan)
"""
import os, sys, math
import numpy as np, bpy, bmesh
from mathutils import Vector, Euler

RA, CAN = os.path.abspath(sys.argv[1]), sys.argv[2]
NHANH = float(os.environ.get('NHANH', '1'))
LUONG = int(os.environ.get('LUONG', str(max(1, (os.cpu_count() or 4) - 2))))
N = 760                 # luoi noi
CHI = .026              # nua be rong chi vang (mat xuc xac rong 2)
X, Y = np.meshgrid(np.linspace(-1, 1, N), np.linspace(-1, 1, N), indexing='ij')
X, Y = X.astype(np.float32), Y.astype(np.float32)

# ---------- net ve: khoang cach co dau, am la ben trong ----------
def cong(P, n=10):
    """Duong cong Catmull-Rom qua cac diem."""
    P = np.array(P, float)
    if len(P) < 3: return np.array([P[0] + (P[-1] - P[0]) * t for t in np.linspace(0, 1, n + 1)])
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); ra = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]
        for t in np.linspace(0, 1, n, endpoint=False):
            ra.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(ra + [P[-1]])


def net(P, R, n=10):
    """Net but co do day thay doi R doc theo duong cong P."""
    Q = cong(P, n); r = np.interp(np.linspace(0, 1, len(Q)), np.linspace(0, 1, len(R)), R); d = np.full(X.shape, 9., np.float32)
    for i in range(len(Q) - 1):
        a, b = Q[i], Q[i + 1] - Q[i]; t = np.clip(((X - a[0]) * b[0] + (Y - a[1]) * b[1]) / (b @ b + 1e-9), 0, 1)
        d = np.minimum(d, np.hypot(X - a[0] - t * b[0], Y - a[1] - t * b[1]) - (r[i] + (r[i + 1] - r[i]) * t))
    return d


def bau_duc(x, y, a, b, g=0):
    c, s = math.cos(math.radians(g)), math.sin(math.radians(g)); u, v = (X - x) * c + (Y - y) * s, -(X - x) * s + (Y - y) * c
    k = np.hypot(u / a, v / b); return (k - 1) * k / np.maximum(np.hypot(u / a ** 2, v / b ** 2), 1e-6)


def hinh(P, n=8, tron=True):
    """Da giac kin, canh cong."""
    P = np.array(P, float)
    if tron: m = len(P); P = cong(np.vstack([P[-2:], P, P[:3]]), n)[2 * n:(2 + m) * n]
    d = np.full(X.shape, 9., np.float32); trong = np.zeros(X.shape, bool)
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]; e = b - a; t = np.clip(((X - a[0]) * e[0] + (Y - a[1]) * e[1]) / (e @ e + 1e-12), 0, 1)
        d = np.minimum(d, np.hypot(X - a[0] - t * e[0], Y - a[1] - t * e[1]))
        q = (a[1] > Y) != (b[1] > Y); trong ^= q & (X < (b[0] - a[0]) * (Y - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
    return np.where(trong, -d, d)


def hop(*D, k=.05):
    d = D[0]
    for e in D[1:]: h = np.clip(.5 + .5 * (e - d) / k, 0, 1); d = e * (1 - h) + d * h - k * h * (1 - h)
    return d


def guong(P): return [(-x, y) for x, y in P]


class To:
    """Chong tung manh men: manh sau de len manh truoc, quanh moi manh co chi vang."""
    def __init__(s): s.mau = np.zeros((N, N, 3), np.float32); s.men = np.full((N, N), 9., np.float32); s.vo = np.full((N, N), 9., np.float32)
    def men_(s, d, c, chi=CHI):
        t = d < -chi; s.mau[t] = c; s.men = np.where(d < 0, d + chi, np.maximum(s.men, -d)) if chi else np.where(d < 0, d, s.men); s.vo = np.minimum(s.vo, d)
    def chi(s, d): s.men = np.maximum(s.men, -d); s.vo = np.minimum(s.vo, d)      # day vang chay tren men
    def day(s, d, trong=None):                                                    # day vang chi hien trong mot manh
        s.men = np.maximum(s.men, -d if trong is None else np.where(trong < -CHI, -d, -9))


DO, CAM, LAM, NGOC, NAU, HO, LUC, DEN = (.50, .004, .022), (.90, .15, .006), (.004, .085, .50), (.004, .22, .080), (.17, .045, .012), (.80, .27, .012), (.004, .11, .10), (.006, .005, .008)

def cua():
    t = To()
    for s in (-1, 1):
        g = lambda P: [(s * x, y) for x, y in P]
        for P in ([(.40, -.02), (.68, .10), (.88, -.10)], [(.42, -.16), (.70, -.12), (.84, -.38)], [(.38, -.30), (.60, -.34), (.68, -.62)], [(.26, -.40), (.40, -.52), (.42, -.78)]):
            t.men_(net(g(P), [.085, .075, .022]), DO)
        t.men_(net(g([(.36, .10), (.60, .26), (.56, .46)]), [.09, .09, .10]), DO)
        t.men_(hop(net(g([(.54, .44), (.72, .60), (.64, .84), (.44, .90)]), [.12, .14, .10, .02]), net(g([(.52, .46), (.40, .58), (.40, .70)]), [.10, .075, .015]), k=.04), DO)
        t.men_(net(g([(.13, .20), (.16, .42)]), [.045, .045]), DO); t.men_(bau_duc(s * .165, .47, .085, .085), DEN)
    m = hinh([(0, .28), (.30, .25), (.54, .06), (.50, -.20), (.28, -.42), (0, -.47), (-.28, -.42), (-.50, -.20), (-.54, .06), (-.30, .25)]); t.men_(m, DO)
    for s in (-1, 1):                                                              # ranh mai doc hai ben; khong ve duong ngang (de thanh mieng cuoi)
        t.day(net([(s * .10, .26), (s * .20, .08), (s * .13, -.10), (s * .22, -.38)], [.010, .020, .020, .008]), m)
        t.day(net([(s * .47, .04), (s * .36, -.06), (s * .34, -.20)], [.008, .018, .006]), m)
    return t


def ca():
    t = To(); xg = [(.70, .10), (.42, .26), (.05, .16), (-.28, -.14), (-.46, -.40)]
    t.men_(hinh([(-.40, -.30), (-.64, -.24), (-.93, -.36), (-.80, -.48), (-.74, -.62), (-.70, -.86), (-.52, -.78), (-.38, -.60), (-.36, -.42)]), LAM)
    for P in ([(-.48, -.40), (-.64, -.42), (-.78, -.40)], [(-.46, -.44), (-.56, -.56), (-.62, -.72)]): t.day(net(P, [.02, .016, .006]))
    vl = hinh([(.36, .40), (.20, .66), (-.10, .74), (-.36, .58), (-.30, .40), (-.34, .18), (-.20, .02), (.10, .22)]); t.men_(vl, LAM)
    for a, b in (((.16, .36), (.08, .62)), ((.00, .28), (-.12, .60)), ((-.14, .16), (-.27, .46))): t.day(net([a, b], [.018, .008]), vl)
    t.men_(hinh([(-.02, -.10), (.10, -.36), (-.02, -.56), (-.20, -.50), (-.24, -.26)]), LAM)
    th = net(xg, [.10, .27, .29, .19, .085], 14); t.men_(th, (.006, .15, .62))
    v = np.full((N, N), 9., np.float32)                                            # vay: cung tron so le doc than
    Q = cong(xg, 14); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    for j, i in enumerate(range(18, 52, 6)):
        for k in range(-2, 3):
            q = Q[i] + np.array((-T[i, 1], T[i, 0])) * (k + .5 * (j % 2)) * .155; u = (X - q[0]) * T[i, 0] + (Y - q[1]) * T[i, 1]
            v = np.minimum(v, np.where(u > -.02, np.abs(np.hypot(X - q[0], Y - q[1]) - .088) - .011, 9))
    t.day(v, th)
    t.day(net([(.40, .50), (.30, .26), (.42, .02)], [.022, .022, .022]), th)
    t.men_(hinh([(.24, .10), (.20, -.12), (.04, -.30), (-.04, -.16), (.06, .04)]), LAM)
    t.men_(bau_duc(.535, .26, .078, .078), DEN)
    t.chi(net([(.74, .04), (.86, -.04), (.88, -.20)], [.028, .022, .010])); t.chi(net([(.66, .00), (.70, -.14), (.64, -.26)], [.026, .020, .010]))
    return t


def tom():
    t = To(); xg = [(.40, .36), (.02, .44), (-.36, .24), (-.48, -.14), (-.28, -.46), (.06, -.56)]
    t.chi(net([(.50, .42), (.74, .62), (.62, .88), (.20, .92)], [.026, .024, .020, .010])); t.chi(net([(.52, .38), (.84, .44), (.92, .16), (.80, -.10)], [.026, .024, .020, .010]))
    for a, b, c in (((.34, .22), (.40, .02), (.28, -.10)), ((.18, .20), (.22, -.02), (.10, -.12)), ((.02, .20), (.04, .0), (-.06, -.10))): t.men_(net([a, b, c], [.055, .045, .018]), CAM, .018)
    for P in ([(.04, -.54), (.28, -.40), (.50, -.34), (.46, -.50), (.24, -.60)], [(.04, -.58), (.30, -.56), (.58, -.62), (.46, -.78), (.20, -.70)], [(.0, -.60), (.18, -.70), (.36, -.90), (.16, -.92), (-.02, -.76)]): t.men_(hinh(P), CAM)
    th = net(xg, [.20, .25, .25, .22, .17, .09], 14); dau = hop(net([(.10, .42), (.40, .36), (.60, .30)], [.25, .19, .05]), net([(.40, .48), (.62, .54), (.82, .62)], [.09, .05, .012]), k=.06)
    t.men_(th, CAM); Q = cong(xg, 14); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    for i in (24, 33, 42, 51, 60):
        n = np.array((-T[i, 1], T[i, 0])); a, b, c = Q[i] + n * .3, Q[i] + T[i] * .07, Q[i] - n * .3; t.day(net([a, b, c], [.021, .021, .021]), th)
    t.men_(dau, CAM); t.day(net([(.14, .28), (.30, .24), (.46, .26)], [.006, .018, .006]), dau); t.men_(bau_duc(.40, .42, .078, .078), DEN)
    return t


def ga():
    t = To()
    for P, R in (([(-.24, .02), (-.52, .34), (-.80, .20), (-.90, -.16)], [.10, .10, .085, .012]), ([(-.24, .06), (-.44, .52), (-.76, .54), (-.93, .24)], [.10, .11, .09, .012]), ([(-.18, .10), (-.30, .66), (-.58, .82), (-.82, .66)], [.10, .11, .09, .012]), ([(-.22, -.06), (-.48, .10), (-.66, -.06), (-.70, -.34)], [.10, .09, .075, .012])): t.men_(net(P, R), LUC)
    for x, d in ((-.06, 0), (.14, .04)):
        t.men_(net([(x, -.36), (x + .05, -.56), (x + .01, -.84)], [.10, .05, .036]), HO, .02)
        for e in ((x + .22, -.88), (x + .10, -.93), (x - .13, -.90)): t.chi(net([(x + .01, -.82), e], [.036, .014]))
    for x, y, h, g in ((.36, .76, .16, 20), (.47, .82, .18, 4), (.58, .78, .15, -14)): t.men_(bau_duc(x, y, .078, h, g), DO, .02)
    t.men_(bau_duc(.60, .40, .075, .13, 8), DO, .02)
    t.men_(hinh([(.62, .66), (.86, .55), (.66, .50)], tron=False) - .02, (.75, .40, .06), .02)
    than = hop(bau_duc(-.02, -.10, .40, .33, -14), net([(.16, .0), (.36, .26), (.46, .58)], [.27, .19, .155]), k=.10); t.men_(than, HO)
    for a, b in (((.20, .42), (.10, .12)), ((.32, .34), (.24, .02)), ((.44, .34), (.38, .04))): t.day(net([a, b], [.008, .018]), than)
    t.men_(hinh([(.14, .02), (.02, .12), (-.22, .10), (-.52, -.10), (-.34, -.14), (-.44, -.26), (-.22, -.26), (-.24, -.36), (.02, -.30), (.16, -.14)]), DO)
    for a, b in (((.02, .00), (-.26, -.05)), ((.04, -.12), (-.18, -.18))): t.chi(net([a, b], [.022, .012]))
    t.men_(bau_duc(.50, .61, .058, .058), DEN, .018)
    return t


def nai():
    t = To()
    for s in (-1, 1):
        g = lambda P: [(s * x, y) for x, y in P]
        t.men_(hop(net(g([(.12, .14), (.24, .34), (.52, .52), (.56, .92)]), [.066, .064, .058, .020]), net(g([(.30, .39), (.24, .58), (.26, .78)]), [.055, .046, .016]), net(g([(.50, .49), (.74, .54), (.84, .74)]), [.05, .044, .016]), net(g([(.16, .22), (.06, .36), (.07, .50)]), [.046, .040, .014]), k=.03), HO, .022)
        t.men_(hinh(g([(.20, .06), (.42, .20), (.74, .16), (.60, -.02), (.36, -.10), (.22, -.08)])), NAU); t.day(net(g([(.32, .04), (.46, .08), (.60, .10)]), [.018, .024, .006]))
    m = hinh([(0, .20), (.20, .16), (.30, -.02), (.25, -.30), (.17, -.56), (.17, -.76), (.08, -.88), (0, -.90), (-.08, -.88), (-.17, -.76), (-.17, -.56), (-.25, -.30), (-.30, -.02), (-.20, .16)]); t.men_(m, NAU)
    t.men_(hinh([(0, .10), (.085, -.06), (.05, -.34), (0, -.52), (-.05, -.34), (-.085, -.06)]), HO, .02)
    for s in (-1, 1): t.men_(bau_duc(s * .175, -.13, .072, .046, s * -28), DEN, .018)
    t.men_(hinh([(-.12, -.64), (0, -.61), (.12, -.64), (.07, -.76), (0, -.80), (-.07, -.76)]), DEN, .02)
    return t


def bau():
    t = To()
    t.men_(net([(0, .66), (.02, .80), (.14, .93)], [.065, .05, .055]), NAU, .02)
    la = hinh([(.08, .76), (.26, .90), (.56, .88), (.74, .66), (.50, .58), (.26, .62)]); t.men_(la, LUC); t.day(net([(.12, .75), (.38, .76), (.64, .70)], [.018, .016, .006]), la)
    t.chi(net([(-.02, .78), (-.22, .92), (-.40, .80), (-.30, .66), (-.22, .76)], [.024, .022, .020, .018, .010]))
    th = hop(bau_duc(0, -.38, .56, .52), bau_duc(0, .40, .335, .32), k=.16); t.men_(th, NGOC)
    for s in (-1, 1): t.day(net([(s * .14, .0), (s * .33, -.36), (s * .17, -.86)], [.006, .016, .006]), th)
    t.men_(np.maximum(np.abs(Y - .10 + X * X * .22) - .078, np.abs(X) - .315) - .01, DO, .022)
    t.men_(bau_duc(0, .085, .10, .10), HO, .022)
    for s in (-1, 1): t.men_(net([(s * .03, .0), (s * .09, -.18), (s * .06, -.36)], [.03, .04, .055]), DO, .018)
    return t


CON = {'nai': nai, 'bau': bau, 'ga': ga, 'ca': ca, 'cua': cua, 'tom': tom}
# ---------- dung khoi ----------
em = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
NGA = np.array((.84, .775, .63), np.float32); VANG = np.array((1., .67, .27), np.float32)

def moi():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = max(24, int(96 * NHANH)); s.cycles.use_adaptive_sampling = True; s.cycles.use_denoising = True
    s.render.threads_mode = 'FIXED'; s.render.threads = LUONG; s.render.film_transparent = True; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (.40, .34, .30, 1); b.inputs[1].default_value = .75
    return s


def lieu():
    """Mot vat lieu cho nga, men, vang: doc thuoc tinh tung dinh."""
    m = bpy.data.materials.new('xx'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'mau'; q = nt.nodes.new('ShaderNodeAttribute'); q.attribute_name = 'chat'; r = nt.nodes.new('ShaderNodeSeparateColor'); L(q.outputs['Color'], r.inputs[0])
    L(a.outputs['Color'], b.inputs['Base Color']); L(r.outputs[0], b.inputs['Metallic']); L(r.outputs[1], b.inputs['Roughness']); L(r.outputs[2], b.inputs['Coat Weight']); b.inputs['Coat Roughness'].default_value = .05
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 6; n.inputs['Detail'].default_value = 8; c = nt.nodes.new('ShaderNodeTexCoord'); L(c.outputs['Object'], n.inputs['Vector'])
    u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .16; u.inputs['Distance'].default_value = .015; L(n.outputs['Fac'], u.inputs['Height']); L(u.outputs['Normal'], b.inputs['Normal'])
    return m


def ghi(me, mau, chat):
    for ten, v in (('mau', mau), ('chat', chat)): me.attributes.new(ten, 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[v, np.ones(len(v))].astype(np.float32).ravel())


def may_mau():
    """Van dam nhat cua men nung, 0..1."""
    r = np.random.RandomState(4); z = np.zeros((N, N)); u, v = (X + 1) / 2, (Y + 1) / 2
    for n, a in ((9, .5), (21, .3), (47, .2)):
        g = r.rand(n + 2, n + 2); i, j = (u * n).astype(int), (v * n).astype(int); f, h = em(u * n - i, 0, 1), em(v * n - j, 0, 1)
        z += a * ((g[i, j] * (1 - f) + g[i + 1, j] * f) * (1 - h) + (g[i, j + 1] * (1 - f) + g[i + 1, j + 1] * f) * h)
    return z


def tam(con, m, rong, nga=True):
    """Tam noi: men lom nhe giua hai chi vang. nga=False thi bo phan ngoai con vat."""
    t = CON[con](); men, vo = t.men, t.vo; px = 2 / N
    k = em(men, -px, px)[..., None]; ng = em(vo, -px, px)[..., None] if nga else np.zeros((N, N, 1))    # k=1: chi vang
    vom = np.clip(-men, 0, .11) / .11; z_men = -.036 + .034 * np.sin(vom * math.pi / 2)
    ria = np.minimum(np.clip(men, 0, .03), np.clip(-vo, 0, .03)) / .03; z_chi = .004 + .020 * np.sqrt(np.clip(ria, 0, 1))
    z = z_men * (1 - k[..., 0]) + z_chi * k[..., 0]
    sau = (.42 + .78 * em(vom, 0, .85) + .22 * (may_mau() - .5))[..., None]; mau = np.clip(t.mau * sau + .05 * t.mau.max(-1, keepdims=True) * em(vom, .5, 1)[..., None], 0, 1) * (1 - k) + VANG * k   # men dong sam sat chi, sang o giua
    chat = np.array((0, .16, 1.)) * (1 - k) + np.array((1, .24, 0.)) * k
    if nga:
        ran = np.exp(-np.clip(vo, 0, 1) / .018)[..., None]; g = NGA * (1 - .55 * ran); z = z * (1 - ng[..., 0]) - .010 * ran[..., 0] * ng[..., 0]; mau = mau * (1 - ng) + g * ng; chat = chat * (1 - ng) + np.array((0, .26, .6)) * ng
        vien_ = np.maximum(np.abs(X), np.abs(Y)); z *= 1 - em(vien_, .985, .999)
    I = np.arange(N * N).reshape(N, N); F = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1)
    if not nga: F = F[(vo[:-1, :-1] < 0) & (vo[1:, 1:] < 0) & (vo[1:, :-1] < 0) & (vo[:-1, 1:] < 0)]
    F = F.reshape(-1, 4); V = np.stack([X * rong, Y * rong, z * rong], -1).reshape(-1, 3); mau = mau.reshape(-1, 3); chat = chat.reshape(-1, 3)
    if not nga: d = np.zeros(N * N, bool); d[F.ravel()] = True; doi = np.cumsum(d) - 1; F = doi[F]; V, mau, chat = V[d], mau[d], chat[d]
    me = bpy.data.meshes.new(con); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); me.update(calc_edges=True); me.validate()
    ghi(me, mau, chat); me.materials.append(m); o = bpy.data.objects.new(con, me); bpy.context.scene.collection.objects.link(o); return o


BO = .078
HUONG = {'tren': (0, 0, 0), 'truoc': (math.pi / 2, 0, 0), 'phai': (math.pi / 2, 0, math.pi / 2)}

def vien(con3, m):
    """Xuc xac canh 1, bo canh BO; con3: {huong: con}. Mat co hinh thi cat bo mat phang va lap tam noi vao."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.); bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=BO, segments=12, profile=.5, affect='EDGES')
    R = {h: Euler(HUONG[h]).to_matrix() for h in con3}
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_area() > .3 and any(f.normal.dot(R[h] @ Vector((0, 0, 1))) > .9 for h in R)], context='FACES_ONLY')
    for f in bm.faces: f.smooth = f.calc_area() < .3
    me = bpy.data.meshes.new('khoi'); bm.to_mesh(me); bm.free(); n = len(me.vertices); ghi(me, np.tile(NGA, (n, 1)), np.tile((0, .26, .6), (n, 1))); me.materials.append(m)
    goc = bpy.data.objects.new('goc', None); k = bpy.data.objects.new('khoi', me)
    for o in (goc, k): bpy.context.scene.collection.objects.link(o)
    k.parent = goc
    for h, con in con3.items(): o = tam(con, m, .5 - BO); o.rotation_euler = HUONG[h]; o.location = R[h] @ Vector((0, 0, .5)); o.parent = goc
    return goc


def den(co, cong_, mau, cho):
    l = bpy.data.lights.new('l', 'AREA'); l.shape, l.size, l.energy, l.color = 'DISK', co, cong_, mau; o = bpy.data.objects.new('l', l); bpy.context.scene.collection.objects.link(o); o.location = cho; o.rotation_euler = (-Vector(cho)).to_track_quat('-Z', 'Y').to_euler()


def chup(ten, rong, px, vt=(0, 0, 10)):
    s = bpy.context.scene; cd = bpy.data.cameras.new('c'); cd.type, cd.ortho_scale = 'ORTHO', rong; c = bpy.data.objects.new('c', cd); s.collection.objects.link(c); c.location = vt; c.rotation_euler = (-Vector(vt)).to_track_quat('-Z', 'Y').to_euler() if vt[1] else (0, 0, 0); s.camera = c
    s.render.resolution_x = s.render.resolution_y = max(48, int(px * NHANH)); s.render.filepath = f'{RA}/{ten}.png'; bpy.ops.render.render(write_still=True); print('XONG', ten, flush=True)


def den_mat():
    den(1.0, 44, (1, .93, .82), (-1.7, 1.8, 2.2)); den(2.5, 13, (.65, .76, 1), (2.2, -1.6, 1.4)); den(.3, 4, (1, 1, 1), (-.7, .9, 1.6))

def mat_(con): moi(); vien({'tren': con}, lieu()); den_mat(); chup('mat_' + con, .985, 512)
def con_(con): moi(); tam(con, lieu(), .5, False); den_mat(); den(4, 60, (1, .86, .66), (.6, -2.4, 3.2)); chup('con_' + con, 1.0, 384)

NAM = {1: (('cua', 'bau', 'ca'), 24), 2: (('ga', 'tom', 'nai'), -20), 3: (('ca', 'nai', 'bau'), 38)}
def nam(i):
    moi(); c, g = NAM[i]; o = vien(dict(zip(('tren', 'truoc', 'phai'), c)), lieu()); o.rotation_euler = (0, 0, math.radians(-g if i != 2 else -62))
    den(2.0, 150, (1, .90, .74), (-3, -3, 4.2)); den(3, 60, (.55, .7, 1), (4, -2.4, 1.6)); den(1.2, 70, (1, .45, .14), (-2.6, 3, 1.4)); chup(f'nam{i}', 1.75, 384, (0, -7.2, 6.0))


os.makedirs(RA, exist_ok=True)
VIEC = {**{'mat_' + c: (lambda c=c: mat_(c)) for c in CON}, **{'con_' + c: (lambda c=c: con_(c)) for c in CON}, **{f'nam{i}': (lambda i=i: nam(i)) for i in NAM}}
for ten in (VIEC if CAN == 'het' else CAN.split(',')): VIEC[ten]()
