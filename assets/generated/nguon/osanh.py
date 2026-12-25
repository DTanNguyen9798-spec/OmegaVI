# Hinh o sanh: moi tro mot vat chu de to (Tai Xiu, Bau Cua, Xoc Dia, nam bai ban ca, Bui Do, Mo Vang, Xuong Keo, Dua Thu, Than Tai).
# python3 osanh.py <thu muc tam ngoai repo> [ten,ten | het]        NHANH=.5 dung thu nho
# python3 osanh.py <thu muc tam> xuat [ten,ten]                    nen webp vao ../<tro>/lop (o_canh = nen mau, o_*.webp = vat)
# xuat ten 'dau': o Rong Ho va hinh o ho cua Rong Bien May, ghep tu longho/lop/daurong, dauho (longho_dau.py).
# xuat ten 'bt': bieu tuong tren cuon cua Bui Do, Mo Vang, Vuon Trai, Than Tai.
# Canh song ve cac lop nay: ssVat trong g/sanhsong.js. Xong chay lai sanhnho.py. Can bpy, numpy, pillow, scipy, scikit-image.
import os, sys, math, random
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
PI = math.pi
NHANH = float(os.environ.get('NHANH', '1'))

# ten tep lop -> tro
LOP = {
    'taixiu': ['x1', 'x2', 'x3'], 'baucua': ['bau', 'cua'], 'xocdia': ['dia', 'bat'],
    'luoi': ['chu'], 'longcung': ['chu'], 'mientay': ['chu'], 'vucsau': ['chu'], 'bangcuc': ['chu'], 'sanquai': ['chu'],
    'caoboi': ['chu'], 'movang': ['chu'], 'xuongkeo': ['chu'],
    'duathu': ['chu'], 'thantai': ['chu'],
}
# bieu tuong: (tro, ten tep, hinh da dung, canh). Hu vang Than Tai lay lai hinh o sanh
BT = [('caoboi', 'schon', 'bt-sung', 256), ('movang', 'schui', 'bt-thuocno', 256), ('vuontrai', 's_ong', 'bt-humat', 240), ('thantai', 's_than', 'thantai-chu', 256)]
# nen: mau tam, mau ria, mau tia, tam sang (ti le)
NEN = {
    'taixiu': ('#ff3a24', '#3a0006', '#ffd257', .40), 'baucua': ('#1fc96a', '#012a18', '#e9ff7a', .40), 'xocdia': ('#7b4dff', '#0d0438', '#63e8ff', .40),
    'luoi': ('#ff9a2a', '#041a5c', '#fff0a8', .42), 'longcung': ('#22e0c0', '#022c3c', '#fff6b0', .42), 'mientay': ('#ffd02a', '#0c3a12', '#fff7a0', .40),
    'sanquai': ('#e8381f', '#12040c', '#ffb070', .42), 'vucsau': ('#b02cff', '#05010f', '#ff66e0', .42), 'bangcuc': ('#bff6ff', '#063a78', '#ffffff', .42),
    'caoboi': ('#ffb038', '#4a0d04', '#ffe9a0', .42), 'movang': ('#ffcf3a', '#1d0c02', '#fff2b0', .44), 'xuongkeo': ('#ff62c0', '#3c0650', '#ffd9f2', .42),
    'duathu': ('#3f9cff', '#04123e', '#d8f0ff', .42), 'thantai': ('#ff5a2a', '#4a0010', '#ffd66a', .42),
}


def hx(s):
    return np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)])


# ---------------- xuat ----------------
def nen_mau(tro, n=640):
    from PIL import Image, ImageDraw, ImageFilter
    tam, ria, tia, cy = NEN[tro]
    y, x = np.mgrid[0:n, 0:n] / n
    dx, dy = x - .5, y - cy
    r = np.sqrt(dx * dx + dy * dy)
    t = np.clip(r / .72, 0, 1)[..., None] ** .85
    c = hx(tam) * (1 - t) + hx(ria) * t
    goc = np.arctan2(dy, dx)
    vet = np.clip(np.sin(goc * 14) * 1.6, 0, 1) * np.clip(1 - r / .75, 0, 1) * np.clip(r / .12, 0, 1)
    c = c + (hx(tia) - c) * (vet * .42)[..., None]
    loi = np.exp(-(r / .2) ** 2)
    c = c + (hx(tia) - c) * (loi * .55)[..., None]
    c *= (1 - .45 * np.clip((y - .68) / .32, 0, 1))[..., None]
    im = Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8), 'RGB')
    dom = Image.new('L', (n, n))
    d = ImageDraw.Draw(dom)
    rd = random.Random(len(tro) * 31)
    for _ in range(46):
        px, py, rr = rd.uniform(0, n), rd.uniform(0, n), rd.uniform(1.5, 9)
        d.ellipse((px - rr, py - rr, px + rr, py + rr), fill=int(rd.uniform(40, 150)))
    im.paste(tuple(int(v * 255) for v in hx(tia)), (0, 0), dom.filter(ImageFilter.GaussianBlur(2.2)))
    return im


# cho dat tung lop trong khung vuong cua o: (tam x, tam y, co), theo ti le khung; khop SS_VAT trong g/sanhsong.js
CHO = {
    'taixiu': {'x1': (.27, .29, .46), 'x3': (.73, .27, .43), 'x2': (.50, .46, .52)},
    'baucua': {'bau': (.33, .32, .64), 'cua': (.63, .48, .60)},
    'xocdia': {'dia': (.50, .50, .92), 'bat': (.56, .23, .60)},
    'luoi': {'chu': (.50, .41, .97)}, 'longcung': {'chu': (.50, .40, .95)}, 'mientay': {'chu': (.50, .41, .92)},
    'vucsau': {'chu': (.50, .41, .95)}, 'bangcuc': {'chu': (.50, .41, .97)}, 'sanquai': {'chu': (.50, .50, 1.0)},
    'caoboi': {'chu': (.50, .40, .84)}, 'movang': {'chu': (.50, .41, .90)}, 'xuongkeo': {'chu': (.50, .41, .90)},
    'duathu': {'chu': (.50, .40, .84)}, 'thantai': {'chu': (.50, .41, .88)},
}
KHUNG = 480


def vien_toi(im):  # vien toi mong quanh vat cho noi tren nen ruc
    from PIL import Image, ImageFilter
    a = im.getchannel('A')
    v = Image.new('RGBA', im.size, (14, 3, 8, 0))
    v.putalpha(a.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2.4)).point(lambda p: int(p * .85)))
    v.alpha_composite(im)
    v.putalpha(v.getchannel('A').point(lambda p: 0 if p < 4 else p))
    return v


def dat(im, cx, cy, co):  # dat anh vuong vao khung
    from PIL import Image
    px = round(KHUNG * co)
    o = Image.new('RGBA', (KHUNG, KHUNG))
    o.paste(im.resize((px, px), Image.LANCZOS), (round(KHUNG * cx - px / 2), round(KHUNG * cy - px / 2)))
    return o


def luu(im, f, q=76):
    im.save(f, quality=q, alpha_quality=80, method=6)
    print(f, os.path.getsize(f) // 1024, 'KB')


# mat rong, mat ho trong longho/lop/dau*.webp (ti le anh); phat sang dac, khong con nguoi
MAT = {'rong': ('daurong', 'matrong', [(.470, .509, .050)], '#ffb020'), 'ho': ('dauho', 'matho', [(.458, .346, .052), (.278, .338, .030)], '#38d8ff')}


def dau_thu(loai):
    from PIL import Image, ImageDraw, ImageFilter, ImageChops
    dau, mat_, mats, mau = MAT[loai]
    L = os.path.join(HERE, '..', 'longho', 'lop')
    im = Image.open(os.path.join(L, dau + '.webp')).convert('RGBA')
    w, h = im.size
    m = Image.open(os.path.join(L, mat_ + '.webp')).convert('RGB')
    sang = Image.new('RGB', im.size)
    d = ImageDraw.Draw(sang)
    loi = Image.new('L', im.size)
    dl = ImageDraw.Draw(loi)
    c = tuple(int(v * 255) for v in hx(mau))
    for x, y, r in mats:
        R = r * w
        d.ellipse((x * w - R, y * h - R * .62, x * w + R, y * h + R * .62), fill=c)
        dl.ellipse((x * w - R * .5, y * h - R * .34, x * w + R * .5, y * h + R * .34), fill=255)
    sang = ImageChops.screen(sang.filter(ImageFilter.GaussianBlur(w * .012)), sang.filter(ImageFilter.GaussianBlur(1.2)))
    rgb = ImageChops.screen(ImageChops.screen(im.convert('RGB'), m), sang)
    rgb.paste((255, 250, 224), (0, 0), loi.filter(ImageFilter.GaussianBlur(1.4)))
    rgb.putalpha(im.getchannel('A'))
    return rgb


def xuat_dau():  # o Rong Ho: hai dau quay lung vao nhau, lech cheo; va o ho trong Rong Bien May
    from PIL import Image
    A = os.path.join(HERE, '..')
    for ten, loai, cx, cy in (('o_rong', 'rong', .31, .26), ('o_ho', 'ho', .69, .50)):
        im = dau_thu(loai).transpose(Image.FLIP_LEFT_RIGHT)
        v = Image.new('RGBA', (max(im.size),) * 2)
        v.paste(im, ((v.width - im.width) // 2, (v.height - im.height) // 2))
        luu(dat(v, cx, cy, .64), os.path.join(A, 'longho', 'lop', ten + '.webp'))
    im = dau_thu('ho')
    k = 248 / max(im.size)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    v = Image.new('RGBA', (256, 256))
    v.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2))
    luu(v, os.path.join(A, 'rongbien', 'lop', 'sho.webp'), 82)


def xuat_bt():  # bieu tuong tren cuon
    from PIL import Image
    for tro, ten, hinh, px in BT:
        im = Image.open(os.path.join(OUT, hinh + '.png')).convert('RGBA').resize((px, px), Image.LANCZOS)
        luu(vien_toi(im), os.path.join(HERE, '..', tro, 'lop', ten + '.webp'), 80)


def xuat(ds):
    from PIL import Image
    A = os.path.join(HERE, '..')
    for tro in ds:
        if tro == 'dau':
            xuat_dau()
            continue
        if tro == 'bt':
            xuat_bt()
            continue
        lop = os.path.join(A, tro, 'lop')
        luu(nen_mau(tro, KHUNG), os.path.join(lop, 'o_canh.webp'), 70)
        for ten in LOP[tro]:
            im = Image.open(os.path.join(OUT, f'{tro}-{ten}.png')).convert('RGBA')
            luu(dat(vien_toi(im), *CHO[tro][ten]), os.path.join(lop, f'o_{ten}.webp'))


if len(sys.argv) > 2 and sys.argv[2] == 'xuat':
    xuat(sys.argv[3].split(',') if len(sys.argv) > 3 else list(LOP) + ['dau', 'bt'])
    sys.exit()

# ---------------- dung hinh (Blender) ----------------
import bpy, bmesh
from mathutils import Vector, Matrix, Euler
from mathutils import noise as mnoise
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter

S = C = None


def moi(px=640, rong=6.4, mau=40):
    global S, C
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    C = S.collection
    cd = bpy.data.cameras.new('c')
    cam = bpy.data.objects.new('c', cd)
    C.objects.link(cam)
    S.camera = cam
    cd.lens = 100
    cd.sensor_width = 36
    cam.location = (0, -rong * 100 / 36, 0)
    cam.rotation_euler = (PI / 2, 0, 0)
    S.render.engine = 'CYCLES'
    c = S.cycles
    c.samples = mau
    c.use_adaptive_sampling = True
    c.adaptive_threshold = .03
    c.use_denoising = True
    c.max_bounces = 6
    c.sample_clamp_indirect = 6
    S.render.resolution_x = S.render.resolution_y = int(px * NHANH)
    S.render.film_transparent = True
    S.view_settings.view_transform = 'Khronos PBR Neutral'
    S.render.image_settings.file_format = 'PNG'
    S.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w')
    S.world = w
    w.use_nodes = True
    # troi nhieu vet sang cho kim loai va men bong co cho phan chieu
    nt = w.node_tree
    bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 2.3
    nz.inputs['Detail'].default_value = 1
    r = nt.nodes.new('ShaderNodeValToRGB')
    e = r.color_ramp.elements
    e[0].position, e[0].color = .42, (.05, .035, .06, 1)
    e[1].position, e[1].color = .72, (1.3, 1.15, .95, 1)
    nt.links.new(tc.outputs['Generated'], nz.inputs['Vector'])
    nt.links.new(nz.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = .75


def area(loc, e, size, col, to=(0, 0, 0)):
    l = bpy.data.lights.new('l', 'AREA')
    l.size = size
    l.energy = e
    l.color = col
    o = bpy.data.objects.new('l', l)
    C.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


def den(vien=(.4, .65, 1.0), vien2=(1, .45, .15), k=1.0):
    area((-4.5, -6, 4.5), 620 * k, 2.4, (1, .93, .82))
    area((4.8, 2.0, 2.5), 700 * k, 1.2, vien)
    area((-4.8, 2.2, -.8), 380 * k, 1.3, vien2)
    area((4, -6, -1.5), 130 * k, 3.5, (.95, .97, 1))


def mat(col=(1, 1, 1), metal=0, rough=.35, **k):
    m = bpy.data.materials.new('m')
    m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    for a, v in k.items():
        b.inputs[a.replace('_', ' ')].default_value = v
    return m


def lin(c):
    c = np.asarray(c, float)
    return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def col(s):
    return tuple(lin(hx(s)))


def men(s, rough=.18, coat=1.0, **k):
    return mat(col(s), 0, rough, Coat_Weight=coat, Coat_Roughness=.05, **k)


def kim(s, rough=.22):
    return mat(col(s), 1, rough)


def phat(s, k=4.0):
    return mat(col(s), 0, .4, Emission_Color=(*col(s), 1), Emission_Strength=k)


def obj(me, m=None, ten='o', loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), muot=True):
    o = bpy.data.objects.new(ten, me)
    C.objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    o.scale = sc if hasattr(sc, '__len__') else (sc,) * 3
    if m:
        me.materials.append(m)
    if muot:
        for p in me.polygons:
            p.use_smooth = True
    return o


def tu_bm(bm, m, **k):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('o')
    bm.to_mesh(me)
    bm.free()
    return obj(me, m, **k)


def cau(r, loc, m, sc=(1, 1, 1), rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=r)
    return tu_bm(bm, m, loc=loc, sc=sc, rot=rot)


def hop(size, loc, m, rot=(0, 0, 0), bev=.04):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bev:
        bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=min(bev, min(size) * .45), segments=3, affect='EDGES')
    return tu_bm(bm, m, loc=loc, rot=rot, muot=False)


def lathe(prof, m, N=80, **k):
    v = [(r * math.cos(i * 2 * PI / N), r * math.sin(i * 2 * PI / N), z) for r, z in prof for i in range(N)]
    f = [(q * N + i, q * N + (i + 1) % N, (q + 1) * N + (i + 1) % N, (q + 1) * N + i) for q in range(len(prof) - 1) for i in range(N)]
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in v]
    for q in f:
        bm.faces.new([vs[i] for i in q])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    return tu_bm(bm, m, **k)


def cr(P, t):  # duong cong qua cac diem
    n = len(P) - 1
    i = min(int(t * n), n - 1)
    u = t * n - i
    p0, p1, p2, p3 = (np.array(P[max(0, min(n, j))], float) for j in (i - 1, i, i + 1, i + 2))
    return .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - 3 * p2 + p3 - p0) * u ** 3)


def ong(pts, rs, m, N=16, M=28, det=1.0):  # ong thuon
    Q = [Vector(cr(pts, i / M)) for i in range(M + 1)]
    R = [float(np.interp(i / M * (len(rs) - 1), range(len(rs)), rs)) for i in range(M + 1)]
    bm = bmesh.new()
    rings = []
    u = None
    for i, q in enumerate(Q):
        t = (Q[min(i + 1, M)] - Q[max(i - 1, 0)]).normalized()
        u = t.orthogonal().normalized() if u is None else (u - t * u.dot(t)).normalized()
        w = t.cross(u)
        rings.append([bm.verts.new(q + (u * math.cos(a) + w * math.sin(a) * det) * R[i]) for a in (j * 2 * PI / N for j in range(N))])
    for a, b in zip(rings, rings[1:]):
        for j in range(N):
            bm.faces.new((a[j], a[(j + 1) % N], b[(j + 1) % N], b[j]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    return tu_bm(bm, m)


def non(goc, ngon, r, m, det=1.0, N=12):  # rang: non nhon tu goc toi ngon
    g, n = Vector(goc), Vector(ngon)
    t = (n - g).normalized()
    u = t.cross(Vector((1, 0, 0)) if abs(t.x) < .9 else Vector((0, 1, 0))).normalized()
    w = t.cross(u)
    bm = bmesh.new()
    a = [bm.verts.new(g + (u * math.cos(j * 2 * PI / N) + w * math.sin(j * 2 * PI / N) * det) * r) for j in range(N)]
    p = bm.verts.new(n)
    for j in range(N):
        bm.faces.new((a[j], a[(j + 1) % N], p))
    bm.faces.new(a[::-1])
    return tu_bm(bm, m, muot=False)


# ---------------- khoi lien (SDF) ----------------
class Khoi:
    def __init__(s, lo, hi, vx=.028):
        s.lo = np.array(lo, float)
        s.vx = vx
        s.ax = [np.arange(a, b + vx, vx) for a, b in zip(lo, hi)]
        s.P = np.stack(np.meshgrid(*s.ax, indexing='ij'), -1).astype(np.float32)
        s.D = np.full(s.P.shape[:3], 9., np.float32)

    def gop(s, d, k, tru=False):
        a = s.D
        if tru:
            h = np.clip(.5 - .5 * (d + a) / k, 0, 1)
            s.D = a * (1 - h) - d * h + k * h * (1 - h)
        else:
            h = np.clip(.5 + .5 * (a - d) / k, 0, 1)
            s.D = a * (1 - h) + d * h - k * h * (1 - h)

    def el(s, c, r, rot=(0, 0, 0), k=.1, tru=False):
        R = np.array(Euler(rot).to_matrix(), np.float32)
        P = (s.P - np.array(c, np.float32)) @ R
        r = np.array(r, np.float32)
        k0 = np.linalg.norm(P / r, axis=-1)
        k1 = np.linalg.norm(P / r ** 2, axis=-1) + 1e-6
        s.gop(k0 * (k0 - 1) / k1, k, tru)

    def ong(s, pts, rs, k=.08, tru=False, n=18):
        Q = np.array([cr(pts, i / n) for i in range(n + 1)], np.float32)
        R = np.interp(np.linspace(0, 1, n + 1) * (len(rs) - 1), range(len(rs)), rs)
        d = np.full(s.D.shape, 9., np.float32)
        for i in range(n):
            a, b = Q[i], Q[i + 1] - Q[i]
            t = np.clip((s.P - a) @ b / (b @ b + 1e-9), 0, 1)
            d = np.minimum(d, np.linalg.norm(s.P - a - t[..., None] * b, axis=-1) - (R[i] + (R[i + 1] - R[i]) * t))
        s.gop(d, k, tru)

    def luoi(s, mau, rough=.24, coat=1.0, go=0.0, sc_go=14, metal=0.0):
        V, F, _, _ = marching_cubes(gaussian_filter(s.D, .8), 0)
        W = V * s.vx + s.lo
        tri = W[F]
        fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
        N = np.zeros_like(W)
        for q in range(3):
            np.add.at(N, F[:, q], fn)
        N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
        # huong phap tuyen: nguoc gradient truong khoang cach
        g = np.stack(np.gradient(s.D), -1)
        I = np.clip(np.rint(V).astype(int), 0, np.array(s.D.shape) - 1)
        if (N * g[I[:, 0], I[:, 1], I[:, 2]]).sum() < 0:
            N = -N
            F = F[:, ::-1]
        Cc = mau(W, N)
        me = bpy.data.meshes.new('da')
        me.from_pydata(W.tolist(), [], F.tolist())
        a = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT')
        a.data.foreach_set('color', np.concatenate([lin(np.clip(Cc, 0, 1)), np.ones((len(W), 1))], 1).astype(np.float32).ravel())
        m = mat((1, 1, 1), metal, rough, Coat_Weight=coat, Coat_Roughness=.07)
        nt = m.node_tree
        b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
        at = nt.nodes.new('ShaderNodeAttribute')
        at.attribute_name = 'mau'
        nt.links.new(at.outputs['Color'], b.inputs['Base Color'])
        if go:
            tc = nt.nodes.new('ShaderNodeTexCoord')
            vo = nt.nodes.new('ShaderNodeTexVoronoi')
            vo.inputs['Scale'].default_value = sc_go
            bu = nt.nodes.new('ShaderNodeBump')
            bu.inputs['Strength'].default_value = go
            bu.inputs['Distance'].default_value = .06
            bu.invert = True
            nt.links.new(tc.outputs['Object'], vo.inputs['Vector'])
            nt.links.new(vo.outputs['Distance'], bu.inputs['Height'])
            nt.links.new(bu.outputs[0], b.inputs['Normal'])
        return obj(me, m)


def mem(v, a, b):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def tron(c, c2, t):
    return c * (1 - t[:, None]) + np.asarray(c2)[None] * t[:, None] if np.ndim(c2) == 1 else c * (1 - t[:, None]) + c2 * t[:, None]


def nhieu(P, f):
    return np.array([mnoise.noise(Vector(p) * f) for p in P.tolist()])


def trong_hoc(P, c, r):  # 1 ben trong (hoac sat) ellipsoid khoet mieng
    d = np.linalg.norm((P - np.array(c)) / np.array(r), axis=1)
    return 1 - mem(d, 1.02, 1.14)


def xoay(yaw, ngua=0, nghieng=0, doi=(0, 0, 0), sc=1.0):  # hinh dung huong +x: quay mat ve may anh roi quay ngang, ngua
    bpy.context.view_layer.update()
    M = Matrix.Translation(doi) @ Matrix.Rotation(math.radians(nghieng), 4, 'Y') @ Matrix.Scale(sc, 4) @ Matrix.Rotation(math.radians(-90 + yaw), 4, 'Z') @ Matrix.Rotation(math.radians(-ngua), 4, 'Y')
    bpy.context.view_layer.update()
    for o in C.objects:
        if o.type == 'MESH':
            o.data.transform(o.matrix_world)
            o.matrix_world = Matrix()
            o.data.transform(M)


def vua_khung(rong=6.4, le=.06):  # phong va dat vat cho vua khung
    bpy.context.view_layer.update()
    pts = []
    cam = S.camera.location
    obs = [o for o in C.objects if o.type == 'MESH']
    for o in obs:
        n = len(o.data.vertices)
        co = np.empty(n * 3, np.float32)
        o.data.vertices.foreach_get('co', co)
        M = np.array(o.matrix_world)
        pts.append(co.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3])
    P = np.concatenate(pts)
    for _ in range(6):
        d = P[:, 1] - cam.y
        u, v = P[:, 0] / d, (P[:, 2]) / d
        half = 18 / 100
        k = 2 * half * (1 - le) / max(u.max() - u.min(), v.max() - v.min())
        cu, cv = (u.max() + u.min()) / 2, (v.max() + v.min()) / 2
        dm = d.mean()
        dx, dz = -cu * dm, -cv * dm
        T = Matrix.Translation((0, 0, 0))
        P = (P + [dx, 0, dz])
        P = P * k
        M = Matrix.Scale(float(k), 4) @ Matrix.Translation((float(dx), 0, float(dz)))
        for o in obs:
            o.data.transform(o.matrix_world)
            o.matrix_world = Matrix()
            o.data.transform(M)


def chup(ten):
    S.render.filepath = os.path.join(OUT, ten + '.png')
    bpy.ops.render.render(write_still=True)
    print('XONG', ten, flush=True)


def mat_dua(p, r, mau, k=3.5):  # mat phat sang, khong con nguoi
    cau(r, p, phat(mau, k))
    cau(r * .5, (p[0] + r * .62, p[1], p[2]), phat('#fffbe8', 6))


# ================= TAI XIU: ba xuc xac vang =================
def xuc_xac(mau_thu, rot):
    moi(400, 3.4)
    den((1, .5, .35), (1, .75, .3))
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2.0)
    bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=.3, segments=7, profile=.6, affect='EDGES')
    than = tu_bm(bm, mat(col('#ffc338'), 1, .2))
    chinh = [than]
    P = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)],
         5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}
    cham, do = men('#1a0306', .08), men('#e00a24', .08)
    for v, r in ((1, (0, 0, 0)), (6, (PI, 0, 0)), (2, (PI / 2, 0, 0)), (5, (-PI / 2, 0, 0)), (3, (0, PI / 2, 0)), (4, (0, -PI / 2, 0))):
        M = Euler(r).to_matrix().to_4x4()
        for x, y in P[v]:
            o = cau(.34 if v == 1 else .2, (0, 0, 0), do if v in (1, 4) else cham)
            o.data.transform(M @ Matrix.Translation((x * .5, y * .5, .992)) @ Matrix.Diagonal((1, 1, .2, 1)))
            chinh.append(o)
    R = Euler(rot).to_matrix().to_4x4()
    for o in chinh:
        o.data.transform(R)
    vua_khung(3.4)


# ================= BAU CUA: bau ngoc vang va cua do =================
def bau():
    moi()
    den((.5, 1, .7), (1, .7, .2))
    vo = men('#12a85a', .08)
    nt = vo.node_tree
    b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 1.6
    nz.inputs['Detail'].default_value = 8
    nz.inputs['Distortion'].default_value = 1.5
    rp = nt.nodes.new('ShaderNodeValToRGB')
    e = rp.color_ramp.elements
    e[0].position, e[0].color = .38, (*col('#05572c'), 1)
    e[1].position, e[1].color = .66, (*col('#8cf23c'), 1)
    e2 = e.new(.52)
    e2.color = (*col('#12b45c'), 1)
    nt.links.new(nz.outputs[0], rp.inputs[0])
    nt.links.new(rp.outputs[0], b.inputs['Base Color'])
    prof = [(0, -2.6), (.9, -2.52), (1.62, -2.0), (1.86, -1.2), (1.62, -.42), (1.0, .08), (.68, .42), (.74, .78), (1.08, 1.2), (1.14, 1.62), (.92, 2.05), (.45, 2.34), (.18, 2.5), (.14, 2.7)]
    lathe([tuple(cr([(r, z) for r, z in prof], i / 90)) for i in range(91)], vo)
    vang = kim('#ffc23a', .18)
    for z, r in ((.36, .72), (.5, .72)):
        lathe([(r + .09 * math.sin(a), z + .09 * math.cos(a)) for a in np.linspace(0, 2 * PI, 17)], vang)
    cau(.2, (0, -.8, .42), vang, (1, .7, 1))
    ong([(0, 0, 2.6), (.1, 0, 3.0), (.55, -.1, 3.12), (.85, -.2, 2.9)], [.16, .12, .08, .05], vang)
    la = men('#2fae2a', .25)
    ong([(.1, -.2, 2.8), (.75, -.5, 3.05), (1.5, -.5, 2.8), (2.05, -.4, 2.35)], [.03, .42, .34, .01], la, det=.16)
    ong([(.1, -.3, 2.82), (.75, -.62, 3.07), (1.5, -.62, 2.82), (2.0, -.52, 2.39)], [.02, .03, .025, .005], vang)
    vua_khung()


def cua():
    moi()
    den((1, .8, .4), (.4, 1, .6))
    K = Khoi((-1.7, -1.0, -.9), (1.7, 1.0, 1.0), .025)
    K.el((0, 0, 0), (1.45, .7, .72), k=.1)
    K.el((0, 0, .18), (1.05, .72, .66), k=.2)
    for i in range(7):
        a = -1.25 + i * 2.5 / 6
        K.el((1.36 * math.sin(a), -.1, .66 * math.cos(a) * .9 + .05), (.12, .12, .16), (0, a, 0), k=.06)
    for s in (-1, 1):
        K.el((s * .34, -.66, -.12), (.3, .12, .07), (0, s * -.35, 0), k=.05, tru=True)
    K.ong([(-.55, -.66, -.34), (0, -.74, -.42), (.55, -.66, -.34)], [.02, .05, .02], k=.04, tru=True)

    def mau(P, N):
        c = tron(np.tile(hx('#ff3a14'), (len(P), 1)), hx('#8a0608'), mem(P[:, 2], .45, -.55))
        c = tron(c, hx('#ffb02a'), mem(nhieu(P, 3.2), .12, .5) * .8)
        return c
    K.luoi(mau, rough=.16, go=.35, sc_go=9)
    do, dam, trang = men('#ee2410', .14), men('#8c0a0a', .2), men('#ffe9c8', .2)
    for s in (-1, 1):
        ong([(s * 1.15, 0, .0), (s * 2.0, -.1, .25), (s * 2.25, -.35, .95)], [.3, .26, .24], do)
        cau(.3, (s * 2.25, -.35, .98), do)
        cang = Khoi((-1.0, -.6, -.9), (1.0, .6, 1.5), .028)
        cang.el((0, 0, 0), (.62, .34, .68), k=.1)
        cang.ong([(-.2, 0, .3), (-.52, 0, .9), (-.12, 0, 1.36)], [.32, .2, .02], k=.12)
        cang.ong([(.28, 0, .35), (.6, 0, .82), (.2, 0, 1.16)], [.24, .14, .015], k=.1)
        o = cang.luoi(lambda P, N: tron(tron(np.tile(hx('#ff3414'), (len(P), 1)), hx('#a00a0c'), mem(P[:, 2], .1, -.6)), hx('#fff0d0'), mem(P[:, 2], .85, 1.2)), rough=.14, go=.25, sc_go=8)
        o.data.transform(Matrix.Translation((s * 2.15, -.55, 1.5)) @ Matrix.Rotation(s * .2, 4, 'Y') @ Matrix.Diagonal((-s, 1, 1, 1)))
        if s > 0:
            o.data.flip_normals()
        for i, (a, z) in enumerate(((1.0, -.15), (.9, -.4), (.62, -.55), (.35, -.62))):
            x = s * (1.25 - i * .16)
            ong([(x, .05 + i * .03, z), (s * (2.25 - i * .22), -.2, z - .12 - i * .1), (s * (2.45 - i * .36), -.45, z - .8 - i * .22)], [.17, .13, .015], do if i % 2 else dam)
        ong([(s * .32, -.5, .5), (s * .42, -.7, .95), (s * .46, -.76, 1.18)], [.09, .075, .07], dam)
        cau(.2, (s * .47, -.79, 1.25), men('#14060a', .03))
        cau(.06, (s * .47 - .07, -.97, 1.32), phat('#ffffff', 3))
    for i in range(-4, 5):
        non((i * .12, -.71 + .01 * i * i, -.3 - .004 * i * i), (i * .12, -.72 + .01 * i * i, -.45), .05, trang)
    vua_khung()


# ================= XOC DIA: dia bon quan vi va bat su men lam =================
def dia():
    moi()
    den((.45, .8, 1), (.85, .4, 1))
    su = men('#f4f8ff', .07)
    lam = men('#123ab8', .08)
    vang = kim('#ffc23a', .2)
    lathe([(0, -.2), (2.5, -.2), (2.95, .05), (3.05, .18), (2.9, .2), (2.55, 0), (0, -.02)], su)
    for r, m, t in ((2.97, vang, .075), (2.62, lam, .09), (2.34, lam, .03)):
        lathe([(r + t * math.sin(a), (.17 if r > 2.9 else .02 if r > 2.5 else 0) + t * .5 * math.cos(a)) for a in np.linspace(0, 2 * PI, 13)], m, N=120)
    for i in range(36):
        a = i * PI / 18
        cau(.06, (2.77 * math.cos(a), 2.77 * math.sin(a), .1), lam, (1, 1, .4))
    for x, y, do_ in ((-1.05, -.35, 1), (.35, -1.1, 0), (1.2, .3, 1), (-.2, .95, 0)):
        m, m2 = (men('#e10d20', .1), men('#fff3d8', .15)) if do_ else (men('#fffdf4', .1), men('#e10d20', .1))
        lathe([(0, 0), (.62, 0), (.74, .1), (.74, .26), (.64, .37), (0, .4)], m, loc=(x, y, .02))
        lathe([(.4, .385), (.45, .43), (.5, .38)], vang, loc=(x, y, .02))
        cau(.2, (x, y, .43), m2, (1, 1, .25))
    bpy.context.view_layer.update()
    for o in C.objects:
        if o.type == 'MESH':
            o.data.transform(o.matrix_world)
            o.matrix_world = Matrix()
            o.data.transform(Matrix.Rotation(math.radians(40), 4, 'X'))
    vua_khung(le=.02)


def bat():
    moi()
    den((.45, .8, 1), (.85, .4, 1))
    su = men('#eef4ff', .06)
    lam = men('#0f2f9e', .07)
    vang = kim('#ffc23a', .2)
    prof = [(2.3, 0), (2.22, .5), (1.95, 1.1), (1.45, 1.6), (.95, 1.85), (.9, 2.15), (.78, 2.18), (.72, 1.95), (0, 1.93)]
    lathe(prof, su, N=120)
    for r, z, t, m in ((2.3, .03, .085, vang), (.9, 2.17, .06, vang), (2.21, .46, .05, lam), (1.6, 1.47, .045, lam)):
        lathe([(r + t * math.sin(a), z + t * math.cos(a)) for a in np.linspace(0, 2 * PI, 13)], m, N=120)

    def mat_bat(z):
        return float(np.interp(z, [0, .5, 1.1, 1.6, 1.85], [2.3, 2.22, 1.95, 1.45, .95]))
    for i in range(8):  # hoa sen men lam quanh than
        a0 = i * PI / 4
        for k, (da, z1, r_) in enumerate(((0, 1.3, .16), (-.17, 1.12, .12), (.17, 1.12, .12))):
            pts = []
            for j in range(6):
                u = j / 5
                z = .58 + (z1 - .58) * u
                a = a0 + da * u
                r = mat_bat(z) + .02
                pts.append((r * math.cos(a), r * math.sin(a), z))
            ong(pts, [.03, r_, r_ * .7, .01], lam, det=.25)
    for i in range(24):
        a = i * PI / 12
        r = mat_bat(.27) + .01
        cau(.085, (r * math.cos(a), r * math.sin(a), .27), lam, (.6, .6, 1))
    cau(.3, (0, 0, 2.02), vang, (1, 1, .5))
    bpy.context.view_layer.update()
    for o in C.objects:
        if o.type == 'MESH':
            o.data.transform(o.matrix_world)
            o.matrix_world = Matrix()
            o.data.transform(Matrix.Rotation(math.radians(20), 4, 'X') @ Matrix.Rotation(.2, 4, 'Z'))
    vua_khung(le=.02)


# ================= CA MAP trang lao thang ra =================
def ca_map():
    moi()
    den((.35, .7, 1), (1, .55, .12), 1.1)
    hoc, hr = (1.25, 0, -.34), (.92, .55, .5)
    K = Khoi((-2.3, -1.9, -1.55), (2.1, 1.9, 1.9), .026)
    K.ong([(-2.2, 0, .05), (-1.2, 0, .02), (0, 0, 0), (.7, 0, .05)], [.14, .55, .86, .7], k=.1)
    K.ong([(.2, 0, .25), (1.0, 0, .34), (1.85, 0, .2)], [.62, .44, .09], k=.2)      # mom tren nhon
    K.ong([(-.1, 0, -.45), (.65, 0, -.78), (1.42, 0, -.86)], [.52, .34, .12], k=.14)  # ham duoi
    for s in (-1, 1):
        K.el((.2, s * .48, -.18), (.55, .34, .48), k=.18)
    K.el(hoc, hr, (0, .22, 0), k=.06, tru=True)
    for s in (-1, 1):
        for i in range(4):
            x = -.3 - .2 * i
            K.ong([(x + .06, s * .86, .24), (x - .05, s * .9, -.08), (x + .02, s * .8, -.4)], [.012, .045, .012], k=.03, tru=True)
        K.ong([(.62, s * .5, .46), (.95, s * .5, .5), (1.3, s * .36, .4)], [.03, .11, .03], k=.05)  # go may cup
        K.el((1.02, s * .55, .3), (.2, .13, .11), (0, .2, s * .35), k=.03, tru=True)
        K.el((1.66, s * .12, .3), (.07, .05, .025), k=.02, tru=True)

    def mau(P, N):
        x, y, z = P.T
        n = nhieu(P, 2.4)
        lung = mem(z + .06 * n + .12 * np.clip(x - .6, 0, 1), -.12, .04)
        c = np.tile(hx('#f2f6fb'), (len(P), 1))
        c = tron(c, tron(np.tile(hx('#4f86b8'), (len(P), 1)), hx('#12294f'), mem(z, .15, .8)), lung)
        t = trong_hoc(P, hoc, (hr[0] * 1.02, hr[1] * 1.0, hr[2] * 1.02))
        sau = mem(np.linalg.norm((P - np.array(hoc)) / np.array(hr), axis=1), .55, 1.0)
        c = tron(c, tron(np.tile(hx('#14020a'), (len(P), 1)), hx('#d8203c'), sau), t)
        return c
    K.luoi(mau, rough=.22, go=.08, sc_go=30)
    vay = men('#1d3f6c', .24)
    ong([(-.1, 0, .6), (-.45, 0, 1.35), (-1.0, 0, 1.85)], [.52, .26, .012], vay, det=.16)
    for s in (-1, 1):
        ong([(0, s * .6, -.45), (-.45, s * 1.3, -.85), (-1.2, s * 1.85, -1.2)], [.36, .24, .012], vay, det=.18)
    ong([(-2.0, 0, .05), (-2.3, 0, .7), (-2.6, 0, 1.25)], [.2, .12, .01], vay, det=.2)
    rang = men('#fffdf0', .12)
    # ham rang theo vien mieng: tren hinh cung, duoi hinh cung nho hon
    for hang, lui in ((0, 0), (1, .13)):
        for i in range(-8, 9):
            u = i / 8.6
            x, y, z = 1.8 - .78 * u * u - lui, .5 * u * (1 - lui), -.0 - .12 * u * u + .03 * hang
            d = (.3 - .12 * abs(u)) * (1 if not hang else .65)
            non((x, y, z + .06), (x + .03, y * .96, z - d), .082 if not hang else .055, rang, det=.45)
    for i in range(-7, 8):
        u = i / 7.6
        x, y, z = 1.42 - .62 * u * u, .42 * u, -.74 + .14 * u * u
        non((x, y, z - .06), (x + .02, y * .96, z + .26 - .1 * abs(u)), .07, rang, det=.45)
    for s in (-1, 1):
        mat_dua((1.03, s * .5, .3), .1, '#ffb400', 4)
    xoay(-24, -4, -4)
    vua_khung(le=.01)


# ================= CA SAU =================
def ca_sau():
    moi()
    den((.7, 1, .3), (1, .6, .1), 1.15)
    K = Khoi((-1.9, -1.25, -1.55), (2.55, 1.25, 1.5), .025)
    K.ong([(-1.8, 0, .0), (-.8, 0, .05), (-.1, 0, .12)], [.72, .8, .66], k=.15)
    K.el((-.15, 0, .2), (.72, .72, .5), k=.2)
    K.ong([(0, 0, .26), (.9, 0, .42), (1.75, 0, .66), (2.2, 0, .78)], [.55, .32, .25, .24], k=.16)      # mom tren vat len
    K.ong([(-.3, 0, -.4), (.6, 0, -.74), (1.6, 0, -1.02), (2.05, 0, -1.06)], [.55, .3, .2, .17], k=.14)  # ham duoi ha xuong
    for s in (-1, 1):
        K.el((.02, s * .42, .7), (.3, .24, .24), k=.1)                       # u mat
        K.el((-.1, s * .5, -.2), (.6, .4, .5), k=.2)
        K.el((2.18, s * .14, .97), (.15, .13, .11), k=.07)                   # u mui
        K.el((2.24, s * .14, 1.07), (.06, .055, .05), k=.02, tru=True)
        K.el((.24, s * .56, .7), (.17, .14, .11), (0, .1, s * .5), k=.03, tru=True)
    K.ong([(-.3, 0, -.1), (.6, 0, -.14), (2.6, 0, -.06)], [.2, .34, .36], k=.08, tru=True)

    def mau(P, N):
        x, y, z = P.T
        n = nhieu(P, 3.4)
        c = tron(np.tile(hx('#4d8a1e'), (len(P), 1)), hx('#132d0a'), mem(n, -.05, .45))
        c = tron(c, hx('#d9d36a'), mem(-z, .55, 1.0) * mem(-N[:, 2], -.2, .5))
        trong = ((N[:, 2] < -.25) & (z < .62) & (z > -.35) & (x > -.1) & (np.abs(y) < .42)) | ((N[:, 2] > .35) & (z < -.3) & (x > -.1) & (np.abs(y) < .3) & (z > -1.0))
        t = gaussian_filter(trong.astype(float), 0)
        c = tron(c, tron(np.tile(hx('#d8404c'), (len(P), 1)), hx('#4a0612'), mem(x, 1.2, -.1)), t)
        return c
    K.luoi(mau, rough=.3, coat=.7, go=.85, sc_go=8.5)
    gai = men('#2f5a10', .3)
    for i in range(6):
        for s in (-1, 1):
            x = -.15 - i * .3
            z = .66 + .04 * (i < 1)
            non((x, s * .26, z), (x - .26, s * .34, z + .42 - .03 * i), .14, gai, det=.45)
    for i in range(5):
        x = .55 + i * .3
        for s in (-1, 1):
            cau(.085, (x, s * .17, .66 + .075 * i), gai, (1.2, .9, .8))
    rang = men('#fff2cc', .14)
    for i in range(12):
        x = .12 + i * .185
        to = 1.5 if i in (3, 8, 11) else 1.0 if i % 2 else .78
        w = float(np.interp(x, [0, .9, 1.75, 2.3], [.46, .3, .23, .2]))
        zt = float(np.interp(x, [0, .9, 1.75, 2.3], [-.02, .14, .38, .52]))
        zd = float(np.interp(x, [0, .6, 1.6, 2.3], [-.3, -.5, -.82, -.86]))
        for s in (-1, 1):
            non((x, s * w, zt + .08), (x + .03, s * (w + .04), zt - .2 * to), .068 * to ** .6, rang)
            if i < 11:
                non((x + .09, s * w * .88, zd - .1), (x + .1, s * (w * .9 + .03), zd + .18 * to), .062 * to ** .6, rang)
    for k_ in (-1, 0, 1):
        non((2.33, k_ * .13, .6), (2.4, k_ * .14, .24), .07, rang)
        non((2.16, k_ * .11, -.93), (2.22, k_ * .12, -.62), .06, rang)
    for s in (-1, 1):
        mat_dua((.24, s * .52, .72), .11, '#ffd21c', 4)
        ong([(.55, s * .5, .8), (.22, s * .6, .93), (-.2, s * .52, .86)], [.03, .1, .03], gai)
    xoay(-34, -6, -6)
    vua_khung(le=.01)


# ================= BACH TUOC Long Cung om ngoc trai =================
def bach_tuoc():
    moi()
    den((.3, 1, .9), (1, .75, .2), 1.1)
    K = Khoi((-1.6, -1.4, -.9), (1.6, 1.3, 2.5), .028)
    K.el((0, .2, 1.3), (1.12, .95, 1.1), k=.2)
    K.el((0, -.05, .55), (1.0, .85, .7), k=.3)
    for s in (-1, 1):
        K.el((s * .48, -.72, .62), (.33, .24, .26), k=.12)
        K.el((s * .46, -.95, .6), (.24, .16, .14), (0, s * -.3, 0), k=.03, tru=True)
        K.ong([(s * .12, -.9, .74), (s * .45, -.98, .86), (s * .84, -.78, 1.02)], [.07, .13, .05], k=.05)

    def mau(P, N):
        x, y, z = P.T
        c = tron(np.tile(hx('#e0186a'), (len(P), 1)), hx('#5a0a72'), mem(z, .7, 2.2))
        c = tron(c, hx('#ffb83a'), mem(nhieu(P, 3.6), .18, .42))
        return c
    K.luoi(mau, rough=.16, go=.4, sc_go=7)
    da, hut = men('#d4145e', .15), kim('#ffd27a', .25)
    tay = [  # duong di cua tung xuc tu (ben phai); ben trai doi xung lech chut
        [(.65, -.35, .15), (1.6, -.55, .15), (2.45, -.6, .8), (2.5, -.65, 1.75), (1.95, -.7, 1.95), (1.82, -.75, 1.55)],
        [(.55, -.55, -.05), (1.35, -1.0, -.55), (2.3, -1.0, -.7), (2.85, -.8, -.2), (2.6, -.8, .25), (2.3, -.85, .08)],
        [(.3, -.7, -.15), (.55, -1.25, -.95), (1.05, -1.4, -1.55), (1.8, -1.2, -1.65), (2.05, -1.2, -1.25), (1.75, -1.25, -1.08)],
        [(.12, -.75, -.1), (.1, -1.35, -.8), (.28, -1.7, -1.35), (.75, -1.8, -1.5), (.92, -1.8, -1.2), (.7, -1.82, -1.08)],
    ]
    for s in (-1, 1):
        for i, P in enumerate(tay):
            pts = [(s * x * (1.04 if s < 0 else 1), y, z + (.12 if s < 0 and i < 2 else 0)) for x, y, z in P]
            rs = [.36, .3, .22, .15, .09, .03]
            ong(pts, rs, da, M=44)
            for j in range(2, 22):
                t = j / 24
                q = cr(pts, t)
                r = float(np.interp(t * 5, range(6), rs))
                cau(r * .42, (q[0], q[1] - r * .86, q[2] - r * .25), hut, (1, .5, 1))
    ngoc = mat(col('#f4fbff'), .55, .06, Coat_Weight=1, Emission_Color=(*col('#8ff4ff'), 1), Emission_Strength=.35)
    cau(.62, (0, -1.5, -.42), ngoc)
    vang = kim('#ffc23a', .2)
    for s in (-1, 1):
        mat_dua((s * .46, -.9, .61), .15, '#ffd21c', 3.4)
        cau(.11, (s * .92, -.55, .2), vang)
    vua_khung(le=.01)


# ================= CA LONG DEN vuc sau =================
def long_den():
    moi()
    area((-4.5, -6, 4.5), 300, 2.4, (.7, .6, 1))
    area((4.8, 2.0, 2.5), 900, 1.2, (1, .2, .85))
    area((-4.8, 2.2, -.8), 700, 1.3, (.1, .8, 1))
    area((3, -5, -2), 90, 3, (.8, .85, 1))
    hoc, hr = (1.05, 0, -.28), (1.0, .92, .66)
    K = Khoi((-2.1, -1.55, -1.7), (1.9, 1.55, 1.65), .027)
    K.el((-.15, 0, .15), (1.35, 1.18, 1.22), k=.2)
    K.el((.55, 0, -.82), (1.0, .92, .42), (0, -.18, 0), k=.16)
    K.ong([(-1.1, 0, .05), (-1.85, 0, .1)], [.55, .14], k=.2)
    K.el(hoc, hr, (0, .1, 0), k=.08, tru=True)
    for s in (-1, 1):
        K.el((.82, s * .62, .66), (.34, .28, .28), k=.1)
        K.el((1.1, s * .66, .66), (.2, .17, .14), (0, 0, s * .5), k=.03, tru=True)

    def mau(P, N):
        x, y, z = P.T
        c = tron(np.tile(hx('#2a2150'), (len(P), 1)), hx('#7a1f7e'), mem(nhieu(P, 2.6), -.05, .4))
        c = tron(c, hx('#12a8b8'), mem(nhieu(P + 7, 5.5), .34, .52))
        t = trong_hoc(P, hoc, hr)
        sau = mem(np.linalg.norm((P - np.array(hoc)) / np.array(hr), axis=1), .5, 1.0)
        return tron(c, tron(np.tile(hx('#08000c'), (len(P), 1)), hx('#b0104c'), sau), t)
    K.luoi(mau, rough=.24, go=.55, sc_go=6)
    rang = mat(col('#eaf6ff'), 0, .08, Coat_Weight=1, Emission_Color=(*col('#9fe8ff'), 1), Emission_Strength=.25)
    rd = random.Random(5)
    for i in range(-8, 9):
        u = i / 8.4
        y = .86 * u
        x = .55 + 1.05 * math.sqrt(1 - u * u * .8)
        zt, zd = .3 - .28 * u * u, -.86 + .3 * u * u
        l = (.5 if i % 2 == 0 else .28) * rd.uniform(.85, 1.15)
        non((x, y, zt + .08), (x + .14, y * .95, zt - l), .065, rang)
        non((x - .05, y * .95, zd - .06), (x + .12, y * .9, zd + l * 1.15), .065, rang)
    day = men('#4a2a78', .2)
    ong([(.2, 0, 1.25), (.55, 0, 2.05), (1.35, 0, 2.3), (1.9, 0, 1.85), (1.95, 0, 1.55)], [.13, .08, .06, .05, .04], day, M=40)
    cau(.3, (1.97, 0, 1.3), phat('#7dfff0', 5))
    for i in range(7):
        a = i * PI / 3.5
        ong([(1.97, 0, 1.3), (1.97 + .3 * math.cos(a), .1, 1.3 + .3 * math.sin(a)), (1.97 + .58 * math.cos(a + .3), .1, 1.3 + .58 * math.sin(a + .3))], [.035, .02, .004], phat('#5ae8ff', 2.5))
    vay = men('#8a1a86', .22)
    for s in (-1, 1):
        ong([(-.2, s * 1.05, -.2), (-.6, s * 1.75, -.35), (-1.25, s * 2.0, -.95)], [.3, .28, .02], vay, det=.12)
        for i in range(3):
            ong([(-.25, s * 1.1, -.2), (-.75, s * (1.75 + .06 * i), -.1 - .3 * i), (-1.35, s * (2.0 - .1 * i), -.55 - .35 * i)], [.04, .025, .005], phat('#d050ff', .8))
    for i in range(5):
        x = -.1 - i * .3
        non((x, 0, 1.27 - .06 * i * i * .5), (x - .35, 0, 1.75 - .1 * i), .13, vay, det=.3)
    for i in range(9):  # cham phat quang hai ben
        for s in (-1, 1):
            cau(.05, (.35 - i * .2, s * (1.16 - .012 * i * i), .02 - .02 * i + .1 * math.sin(i)), phat('#3affd8', 4))
    for s in (-1, 1):
        mat_dua((1.0, s * .63, .66), .14, '#c8ff2a', 3.6)
    xoay(-22, -3, -3)
    vua_khung(le=.01)


# ================= CA VOI SAT THU =================
def sat_thu():
    moi()
    den((.55, .9, 1), (.2, .45, 1), 1.1)
    hoc, hr = (1.3, 0, -.36), (.85, .5, .44)
    K = Khoi((-2.3, -1.3, -1.5), (2.2, 1.3, 1.45), .026)
    K.ong([(-2.2, 0, -.15), (-1.2, 0, -.03), (0, 0, .04), (.65, 0, .06)], [.16, .7, .98, .8], k=.1)
    K.el((.85, 0, .26), (.95, .66, .52), k=.2)
    K.ong([(0, 0, -.5), (.7, 0, -.82), (1.5, 0, -.88)], [.6, .38, .18], k=.14)
    K.el(hoc, hr, (0, .2, 0), k=.07, tru=True)
    for s in (-1, 1):
        K.el((.86, s * .6, .2), (.09, .06, .06), k=.03, tru=True)

    def mau(P, N):
        x, y, z = P.T
        ay = np.abs(y)
        c = np.tile(hx('#070b16'), (len(P), 1))
        bung = mem(-(z + .42 - .28 * mem(x, .2, 1.6) + .1 * np.sin(x * 3)), -.03, .03)
        c = tron(c, hx('#f6fbff'), bung)
        dom = np.sqrt((((x - .42) - (z - .5) * .5) / .42) ** 2 + ((z - .46 - (x - .42) * .25) / .2) ** 2)
        c = tron(c, hx('#ffffff'), (1 - mem(dom, .92, 1.04)) * mem(ay, .4, .5))
        t = trong_hoc(P, hoc, hr)
        sau = mem(np.linalg.norm((P - np.array(hoc)) / np.array(hr), axis=1), .55, 1.0)
        return tron(c, tron(np.tile(hx('#12020a'), (len(P), 1)), hx('#e4466a'), sau), t)
    K.luoi(mau, rough=.1)
    den_ = men('#070b16', .1)
    ong([(-.45, 0, .75), (-.7, 0, 1.75), (-1.35, 0, 2.55)], [.5, .3, .02], den_, det=.15)
    for s in (-1, 1):
        ong([(.05, s * .75, -.55), (-.3, s * 1.5, -.95), (-1.05, s * 1.95, -1.3)], [.36, .34, .03], den_, det=.17)
    ong([(-2.05, 0, -.15), (-2.45, 0, .4), (-2.75, 0, .85)], [.2, .16, .02], den_, det=.2)
    rang = men('#fffdf2', .1)
    for i in range(-7, 8):
        u = i / 7.6
        x, y = 1.72 - .72 * u * u, .48 * u
        z = -.04 - .14 * u * u
        non((x, y, z + .07), (x + .08, y * .93, z - .24 + .07 * abs(u)), .072, rang)
        x2 = 1.52 - .66 * u * u
        non((x2, y * .86, -.76 + .14 * u * u), (x2 + .07, y * .82, -.52 + .1 * u * u), .065, rang)
    for s in (-1, 1):
        mat_dua((.87, s * .59, .2), .075, '#5ae8ff', 5)
    xoay(-30, -6, -5)
    vua_khung(le=.01)


# ================= BUI DO: sao canh sat vang va hai khau sung o quay =================
def sung(s):  # mot khau: nong huong len, lech sang s
    thep = mat(col('#c9d2e0'), 1, .2)
    toi = mat(col('#4a5264'), 1, .3)
    go = men('#8a3a10', .2)
    vang = kim('#ffc23a', .2)
    ds = []
    ds.append(ong([(0, 0, .2), (0, 0, 2.9)], [.21, .19], thep, N=8, M=2))
    ds.append(ong([(0, 0, .25), (0, 0, 2.55)], [.1, .1], toi, N=10, M=2))
    ds[-1].data.transform(Matrix.Translation((.24 * s, 0, 0)))
    ds.append(hop((.07, .1, .2), (-.2 * s, 0, 2.78), toi))
    ds.append(lathe([(0, -.5), (.34, -.5), (.4, -.42), (.4, .42), (.34, .5), (0, .5)], thep, N=40, loc=(0, 0, -.25)))
    for i in range(6):
        a = i * PI / 3 + .3
        ds.append(ong([(.4 * math.cos(a), .4 * math.sin(a), -.6), (.4 * math.cos(a), .4 * math.sin(a), .1)], [.085, .085], toi, N=10, M=2))
    ds.append(hop((.5, .36, .34), (0, 0, -.85), thep))
    ds.append(hop((.16, .2, .5), (-.3 * s, 0, -.85), toi, (0, -.6 * s, 0)))
    bm = [(0, 0, -.95), (-.12 * s, 0, -1.35), (-.5 * s, 0, -1.85), (-.62 * s, 0, -2.35)]
    ds.append(ong(bm, [.3, .26, .31, .34], go, N=20, det=.55))
    ds.append(ong([(.12 * s, 0, -.95), (.42 * s, 0, -1.25), (.2 * s, 0, -1.55), (-.14 * s, 0, -1.42)], [.05, .05, .05, .05], vang, N=8))
    ds.append(cau(.1, (-.3 * s, -.2, -1.7), vang, (1, .4, 1)))
    ds.append(lathe([(0, -.04), (.36, -.04), (.38, .04), (0, .04)], vang, N=40, loc=(-.63 * s, 0, -2.37), rot=(0, .25 * s, 0)))
    bpy.context.view_layer.update()
    M = Matrix.Translation((0, -.45 - .3 * (s > 0), -.2)) @ Matrix.Rotation(s * math.radians(43), 4, 'Y') @ Matrix.Translation((0, 0, 1.0))
    for o in ds:
        o.data.transform(o.matrix_world)
        o.matrix_world = Matrix()
        o.data.transform(M)


def sao_vien(r1, r2, day, m, n=5, y=0):
    bm = bmesh.new()
    a = [bm.verts.new(((r1 if i % 2 == 0 else r2) * math.sin(i * PI / n), y, (r1 if i % 2 == 0 else r2) * math.cos(i * PI / n))) for i in range(2 * n)]
    f = bm.faces.new(a)
    ra = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, verts=[v for v in ra['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, day, 0))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.06, segments=3, affect='EDGES')
    return tu_bm(bm, m, muot=False)


def bui_do():
    moi()
    den((1, .5, .2), (.4, .7, 1))
    sung(-1)
    sung(1)
    vang = kim('#ffb828', .2)
    dam = kim('#b06a10', .32)
    sao_vien(2.15, .98, .35, vang, y=.45)
    sao_vien(1.65, .76, .12, dam, y=.34)
    sao_vien(1.35, .62, .1, vang, y=.26)
    for i in range(5):
        a = i * 2 * PI / 5
        cau(.24, (2.2 * math.sin(a), .6, 2.2 * math.cos(a)), vang)
    vua_khung(le=.01)


# ================= MO VANG: xe goong day vang va cuoc chim =================
def cuc_vang(p, r, m, seed):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
    for v in bm.verts:
        v.co *= 1 + .38 * mnoise.noise(v.co * 2.6 / r * .5 + Vector((seed, 0, 0)))
    tu_bm(bm, m, loc=p, rot=(seed, seed * 1.7, seed * .6), muot=False)


def mo_vang():
    moi()
    den((1, .7, .25), (.5, .6, 1), 1.05)
    vang = kim('#ffc12a', .18)
    vang2 = kim('#ffdf6a', .12)
    sat = mat(col('#5a5f6e'), 1, .38)
    go = men('#7a3c12', .35, coat=.4)
    # than xe: thang nguoc bang go bo dai sat
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        k = 1.0 if v.co.z > 0 else .72
        v.co.x *= 3.6 * k
        v.co.y *= 2.0 * k
        v.co.z *= 1.6
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.07, segments=3, affect='EDGES')
    tu_bm(bm, go, loc=(0, 0, -.55), muot=False)
    for z, k in ((.22, 1.0), (-1.32, .74)):
        for y in (-1, 1):
            hop((3.75 * k, .12, .18), (0, y * k, z), sat)
        for x in (-1, 1):
            hop((.18, 2.05 * k, .18), (x * 1.82 * k, 0, z), sat)
    for x in (-1, 0, 1):
        ong([(x * 1.68, -1.02, .25), (x * 1.24, -.75, -1.32)], [.09, .09], sat, N=8, M=2)
        for t in (.1, .5, .9):
            cau(.085, (x * (1.68 - .44 * t), -1.02 + .27 * t - .09, .25 - 1.57 * t), vang)
    for x in (-1.05, 1.05):
        for y in (-.85, .85):
            lathe([(0, -.14), (.52, -.14), (.6, -.06), (.6, .06), (.52, .14), (0, .14)], sat, N=40, loc=(x, y, -1.75), rot=(PI / 2, 0, 0))
            lathe([(0, -.18), (.18, -.18), (.18, .18), (0, .18)], vang, N=24, loc=(x, y, -1.75), rot=(PI / 2, 0, 0))
    rd = random.Random(11)
    for i in range(130):
        x, y = rd.uniform(-1.6, 1.6), rd.uniform(-.85, .85)
        top = 1.45 * max(0, 1 - (x / 1.85) ** 2 - (y / 1.2) ** 2) + .2
        cuc_vang((x, y, rd.uniform(top - .28, top)), rd.uniform(.2, .36), vang if i % 3 else vang2, i)
    for x, y, z, c in ((-.5, -.75, 1.0, '#ff1a4a'), (.75, -.65, .85, '#14b8ff'), (.1, -.5, 1.5, '#20e070')):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.3)
        tu_bm(bm, mat(col(c), .35, .04, Coat_Weight=1, Emission_Color=(*col(c), 1), Emission_Strength=.5), loc=(x, y, z), rot=(1, 2, 3), muot=False)
    ong([(-2.2, .5, -1.0), (1.75, .5, 2.35)], [.15, .13], men('#a35a1c', .3), M=4)
    ong([(.55, .5, 2.95), (1.3, .5, 2.75), (1.8, .5, 2.4), (2.1, .5, 1.85), (2.25, .5, 1.05)], [.015, .15, .24, .15, .015], mat(col('#dfe8f4'), 1, .16), det=.6)
    hop((.42, .34, .42), (1.73, .5, 2.34), sat, (0, -.7, 0))
    bpy.context.view_layer.update()
    for o in C.objects:
        if o.type == 'MESH':
            o.data.transform(o.matrix_world)
            o.matrix_world = Matrix()
            o.data.transform(Matrix.Rotation(math.radians(13), 4, 'X') @ Matrix.Rotation(math.radians(20), 4, 'Z'))
    for i in range(16):
        x, z = rd.uniform(-2.3, 2.3), rd.uniform(-2.55, -2.3)
        cuc_vang((x, rd.uniform(-1.6, -.9), z), rd.uniform(.14, .26), vang, i + 200)
    vua_khung(le=.01)


# ================= XUONG KEO: keo mut xoay khong lo, keo goi, keo deo =================
def keo_mut(tam, R, c1, c2, c3):
    n = 720
    mau3 = [men(c1, .08), men(c2, .08), men(c3, .08)]
    for k in range(3):
        pts = []
        for i in range(160):
            t = i / 159
            a = t * 2 * PI * 2.6 + k * 2 * PI / 3
            r = t * R
            pts.append((tam[0] + r * math.cos(a), tam[1] - .12 * (1 - t), tam[2] + r * math.sin(a)))
        ong(pts, [.05] + [t * R / 10.8 * 1.02 + .05 for t in np.linspace(.15, 1, 8)], mau3[k], N=14, M=150)
    lathe([(0, -.12), (R * 1.02, -.12), (R * 1.08, 0), (R * 1.02, .12), (0, .12)], men('#fff2f8', .1), loc=(tam[0], tam[1] + .14, tam[2]), rot=(PI / 2, 0, 0))


def keo_goi(p, goc, c, k=1.0):
    m = men(c, .07)
    M = Matrix.Translation(p) @ Matrix.Rotation(goc, 4, 'Y') @ Matrix.Scale(k, 4)
    ds = [cau(.5, (0, 0, 0), m, (1, .7, .72))]
    for s in (-1, 1):
        ds.append(ong([(s * .42, 0, 0), (s * .7, 0, 0), (s * 1.0, 0, 0)], [.07, .2, .34], m, det=.3, N=12, M=6))
        ds.append(ong([(s * .5, 0, 0), (s * .54, 0, 0)], [.12, .12], kim('#ffd27a', .2), M=2))
    for i in (-1, 0, 1):
        ds.append(lathe([(.44 * math.sqrt(1 - (i * .24 / .5) ** 2) + .02 + .035 * math.sin(a), .035 * math.cos(a)) for a in np.linspace(0, 2 * PI, 9)], men('#fff6fb', .1), loc=(i * .24, 0, 0), rot=(0, PI / 2, 0)))
        ds[-1].scale = (.73, .71, 1)
    bpy.context.view_layer.update()
    for o in ds:
        o.data.transform(o.matrix_world)
        o.matrix_world = Matrix()
        o.data.transform(M)


def xuong_keo():
    moi()
    den((1, .45, .85), (.3, .85, 1))
    ong([(-.1, .25, .4), (-.75, .25, -3.2)], [.17, .17], men('#fff8ee', .2), M=4)
    keo_mut((.15, 0, 1.1), 2.05, '#ff1060', '#ffc814', '#19c8f0')
    ong([(-.55, -.05, -1.15), (-1.35, -.1, -.7), (-1.55, -.15, -1.35), (-.5, -.2, -1.35)], [.05, .2, .2, .08], men('#8a1ae0', .15), det=.35)
    ong([(-.5, -.05, -1.2), (.4, -.1, -.75), (.55, -.15, -1.45), (-.45, -.2, -1.4)], [.08, .2, .2, .05], men('#8a1ae0', .15), det=.35)
    cau(.24, (-.5, -.15, -1.28), men('#b040ff', .1))
    keo_goi((-1.7, -.6, -2.0), .45, '#19d860', 1.1)
    keo_goi((1.35, -.7, -1.55), -.5, '#ff8a10', 1.2)
    keo_goi((2.15, -.3, .1), 1.0, '#c01ad8', .75)
    deo = lambda c: mat(col(c), 0, .12, Transmission_Weight=.55, Coat_Weight=1, Emission_Color=(*col(c), 1), Emission_Strength=.22)
    for p, r, c in (((.35, -.9, -2.35), .46, '#ff1838'), ((1.25, -.6, -2.55), .34, '#ffd414'), ((-.55, -.9, -2.55), .32, '#19c8f0'), ((2.2, -.7, -2.4), .4, '#20d858')):
        cau(r, p, deo(c), (1, .8, .85))
        d = random.Random(int(r * 100))
        for _ in range(14):
            a, b = d.uniform(0, PI), d.uniform(.2, 1.3)
            cau(.03, (p[0] + r * .95 * math.cos(a), p[1] - r * .8 * math.sin(a) * math.cos(b), p[2] + r * .85 * math.sin(a) * math.sin(b)), men('#ffffff', .1))
    vua_khung(le=.01)


# ================= DUA THU: cup vang trong mong ngua, hai co ca ro =================
def co_ca_ro(s):
    den_, trang = men('#0c0e16', .3), men('#f6f4ee', .3)
    go = kim('#ffc23a', .2)
    M = Matrix.Rotation(s * math.radians(34), 4, 'Y')
    ds = [ong([(0, .9, -3.0), (0, .9, 3.1)], [.075, .075], go, N=12, M=2), cau(.16, (0, .9, 3.15), go)]
    cot, hang, w, h = 6, 5, 2.1, 1.75
    f = lambda u, v: (s * (.05 + u * w), .9 + .16 * math.sin(u * 7) * (.3 + u), 2.9 - v * h - .1 * math.sin(u * 6))
    for m, le in ((den_, 0), (trang, 1)):
        bm = bmesh.new()
        n = 4
        for i in range(cot):
            for j in range(hang):
                if (i + j) % 2 != le:
                    continue
                for a in range(n):
                    q = [bm.verts.new(f((i + x / n) / cot, (j + y) / hang)) for x, y in ((a, 0), (a + 1, 0), (a + 1, 1), (a, 1))]
                    bm.faces.new(q)
        ds.append(tu_bm(bm, m))
    for o in ds:
        o.data.transform(o.matrix_world)
        o.matrix_world = Matrix()
        o.data.transform(M)


def dua_thu():
    moi()
    den((.5, .75, 1), (1, .5, .15))
    vang, sang, thep = kim('#ffb82a', .17), kim('#ffe08a', .12), mat(col('#aeb9cc'), 1, .2)
    co_ca_ro(-1)
    co_ca_ro(1)
    # mong ngua: thanh det uon cong ho phia tren
    bm = bmesh.new()
    vong = []
    for i in range(61):
        a = math.radians(-228 + 276 * i / 60)
        r = 1.95
        x, z = r * .93 * math.cos(a), r * 1.08 * math.sin(a) - .1
        nx, nz = math.cos(a), math.sin(a)
        b = .46 - .1 * abs(i - 30) / 30
        vong.append([bm.verts.new((x + nx * b * u, .35 + v, z + nz * b * u)) for u, v in ((-1, .16), (-1, -.1), (-.8, -.2), (.8, -.2), (1, -.1), (1, .16))])
    for p, q in zip(vong, vong[1:]):
        for j in range(6):
            bm.faces.new((p[j], p[(j + 1) % 6], q[(j + 1) % 6], q[j]))
    bm.faces.new(vong[0])
    bm.faces.new(vong[-1][::-1])
    tu_bm(bm, thep, muot=False)
    for i in (5, 12, 19, 41, 48, 55):
        a = math.radians(-228 + 276 * i / 60)
        cau(.13, (1.95 * .93 * math.cos(a), .14, 1.95 * 1.08 * math.sin(a) - .1), vang, (1, .5, 1))
    # cup
    prof = [(0, -2.3), (.95, -2.3), (1.0, -2.18), (.95, -2.02), (.62, -1.9), (.3, -1.62), (.2, -1.25), (.34, -1.08), (.2, -.92), (.42, -.7), (.95, -.3), (1.2, .35), (1.3, 1.15), (1.42, 1.32), (1.34, 1.38), (1.2, 1.2), (1.05, .4), (0, -.2)]
    lathe(prof, vang, loc=(0, -.9, 0))
    for z, r in ((.95, 1.27), (.1, 1.12)):
        lathe([(r + .055 * math.sin(a), z + .055 * math.cos(a)) for a in np.linspace(0, 2 * PI, 13)], sang, loc=(0, -.9, 0))
    for s in (-1, 1):
        ong([(s * 1.22, -.9, 1.0), (s * 1.95, -.9, 1.05), (s * 1.95, -.9, .3), (s * 1.35, -.9, -.12), (s * .8, -.9, -.38)], [.1, .13, .13, .11, .07], sang)
    lathe([(0, -2.75), (1.2, -2.75), (1.25, -2.65), (1.12, -2.3), (0, -2.3)], men('#5a0c14', .12), loc=(0, -.9, 0))
    sao = sao_vien(.52, .22, .12, mat(col('#ff2a2a'), .35, .08, Coat_Weight=1, Emission_Color=(*col('#ff1a1a'), 1), Emission_Strength=.5))
    sao.location = (0, -2.16, .5)
    vua_khung(le=.01)


# ================= THAN TAI: hu do vien vang day thoi vang, xu lo vuong =================
def thoi(p, k, rot, m, m2):  # thoi vang: long thuyen, hai dau cong, giua go tron
    bm = bmesh.new()
    n, q = 32, 14
    v = []
    for i in range(n + 1):
        t = -1 + 2 * i / n
        h, r = .5 * abs(t) ** 2.2, .66 * math.sqrt(max(0, 1 - .93 * abs(t) ** 3.2))
        v.append([bm.verts.new((1.35 * t, r * math.cos(a), h + (.14 if math.sin(a) > 0 else .66 * (1 - .62 * t * t)) * math.sin(a))) for a in (j * 2 * PI / q for j in range(q))])
    for a, b in zip(v, v[1:]):
        for j in range(q):
            bm.faces.new((a[j], a[(j + 1) % q], b[(j + 1) % q], b[j]))
    bm.faces.new(v[0])
    bm.faces.new(v[-1])
    M = Matrix.Translation(p) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Scale(k, 4)
    for o in (tu_bm(bm, m), cau(.52, (0, 0, .2), m2, (1.05, .85, .82))):
        o.data.transform(M @ o.matrix_world)
        o.matrix_world = Matrix()


def xu_vuong(p, r, rot, m):  # dong xu lo vuong, vien noi
    bm = bmesh.new()
    n = 48
    lop = [(.27, -.05, 1), (.27, .05, 1), (.36, .09, 1), (.4, .05, 0), (.82, .05, 0), (.86, .1, 0), (1, .1, 0), (1, -.1, 0), (.86, -.1, 0), (.82, -.05, 0), (.4, -.05, 0), (.36, -.09, 1)]
    vs = []
    for d, y, vuong in lop:
        g = []
        for i in range(n):
            a = (i + .5) * 2 * PI / n
            k = 1 / max(abs(math.cos(a)), abs(math.sin(a))) * .8 if vuong else 1
            g.append(bm.verts.new((d * k * math.cos(a), y, d * k * math.sin(a))))
        vs.append(g)
    for a, b in zip(vs, vs[1:] + vs[:1]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    o = tu_bm(bm, m, muot=False)
    o.data.transform(Matrix.Translation(p) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Scale(r, 4))


def than_tai():
    moi()
    den((1, .5, .3), (1, .7, .25), 1.05)
    vang, sang = kim('#ffb526', .2), kim('#ffd968', .13)
    do = men('#c4061a', .08)
    prof = [(0, -2.5), (1.1, -2.5), (1.25, -2.35), (1.75, -1.7), (1.95, -.95), (1.75, -.25), (1.35, .15), (1.4, .4), (1.2, .4), (1.2, .1), (0, .1)]
    lathe(prof, do)
    for z, r, d in ((.4, 1.42, .13), (.1, 1.38, .07), (-2.42, 1.22, .12), (-1.95, 1.62, .05)):
        lathe([(r + d * math.sin(a), z + d * math.cos(a)) for a in np.linspace(0, 2 * PI, 17)], vang)
    xu_vuong((0, -2.02, -.95), .92, (-.3, 0, 0), kim('#ffc94a', .36))
    area((0, -7, 3.5), 90, 3, (1, .9, .7), (0, -2, -.9))
    for s in (-1, 1):
        ong([(s * 1.55, -.3, -.05), (s * 2.2, -.3, .1), (s * 2.35, -.3, -.55), (s * 1.93, -.3, -.95)], [.1, .13, .13, .09], vang)
    rd = random.Random(5)
    for i in range(26):  # xu lap mieng hu
        a, r = rd.uniform(0, 2 * PI), rd.uniform(.1, 1.0)
        xu_vuong((r * math.cos(a), r * math.sin(a), .55 + rd.uniform(0, .3)), .42, (rd.uniform(.9, 2.2), rd.uniform(0, 3), rd.uniform(-.6, .6)), vang if i % 2 else sang)
    thoi((-.78, -.35, 1.0), .82, (.25, .42, .1), vang, sang)
    thoi((.8, -.3, 1.0), .82, (.25, -.42, -.1), vang, sang)
    thoi((0, -.65, 1.75), 1.12, (.3, 0, 0), vang, sang)
    thoi((-1.75, -1.5, -2.35), .72, (.25, 0, .3), vang, sang)
    thoi((1.75, -1.5, -2.35), .72, (.25, 0, -.3), vang, sang)
    for x, z, r, g in ((-2.45, 1.2, .5, .5), (2.4, 1.45, .55, -.6), (-1.75, 2.65, .38, -.5), (1.85, 2.75, .34, .5)):
        xu_vuong((x, -.4, z), r, (.25, g * .4, g), sang)
    vua_khung(le=.01)


# ================= BIEU TUONG TREN CUON thay cho nhan vat cu (256px): cap sung luc, bo thuoc no, hu mat =================
def bt_sung():
    moi(512)
    den((1, .5, .2), (.4, .7, 1), 1.1)
    sung(-1)
    sung(1)
    vang, dong = kim('#ffc23a', .18), kim('#d0662a', .22)
    for i in (-1, 0, 1):  # ba vien dan
        x, z = i * .62, 2.35 - .28 * abs(i)
        lathe([(0, -.55), (.24, -.55), (.24, -.47), (.19, -.44), (.21, -.4), (.21, .2), (.19, .26), (0, .26)], vang, N=32, loc=(x, -.5, z), rot=(0, i * .22, 0))
        lathe([(.185, .24), (.17, .42), (.11, .6), (0, .7)], dong, N=32, loc=(x, -.5, z), rot=(0, i * .22, 0))
    vua_khung(le=.02)


def bt_thuoc_no():
    moi(512)
    den((1, .6, .25), (.5, .6, 1), 1.1)
    do, giay, vang = men('#d4141c', .28, coat=.6), men('#f0d9a8', .5, coat=.1), kim('#ffc23a', .2)
    for x, y, h in ((-.95, .25, 0), (.95, .25, 0), (0, .75, .28), (0, -.35, -.12)):
        lathe([(0, -2.0), (.46, -2.0), (.52, -1.92), (.52, 1.72), (.46, 1.8), (0, 1.8)], do, N=48, loc=(x, y, h - .35))
        lathe([(0, 1.79), (.43, 1.79), (.43, 1.84), (0, 1.86)], giay, N=40, loc=(x, y, h - .35))
    for z in (-1.35, .55):  # dai buoc
        ong([(1.58 * math.cos(a), .2 + 1.12 * math.sin(a), z) for a in np.linspace(0, 2 * PI, 25)], [.13, .13], vang, N=10, M=72)
        ong([(1.58 * math.cos(a), .2 + 1.12 * math.sin(a), z + .2) for a in np.linspace(0, 2 * PI, 25)], [.07, .07], vang, N=10, M=72)
    lathe([(0, -.16), (.55, -.16), (.6, -.08), (.6, .08), (.55, .16), (0, .16)], vang, N=48, loc=(0, -1.12, -.4), rot=(PI / 2, 0, 0))
    lathe([(0, -.2), (.42, -.2), (.42, .2), (0, .2)], men('#1a0a08', .15), N=48, loc=(0, -1.14, -.4), rot=(PI / 2, 0, 0))
    sao_vien(.34, .15, .1, vang, y=-1.45).location = (0, 0, -.4)
    day = [(0, -.35, 1.3), (.1, -.4, 1.9), (.6, -.4, 2.25), (1.15, -.4, 2.0), (1.6, -.4, 2.35)]
    ong(day, [.085, .085], giay, N=10, M=40)
    cau(.17, day[-1], phat('#fff2b0', 9))
    rd = random.Random(3)
    for i in range(11):
        a, r = i * 2 * PI / 11, rd.uniform(.45, .8)
        non((day[-1][0], -.4, day[-1][2]), (day[-1][0] + r * math.cos(a), -.45, day[-1][2] + r * math.sin(a)), .085, phat('#ffb020', 5))
    bpy.context.view_layer.update()
    for o in C.objects:
        if o.type == 'MESH':
            o.data.transform(o.matrix_world)
            o.matrix_world = Matrix()
            o.data.transform(Matrix.Rotation(math.radians(12), 4, 'X') @ Matrix.Rotation(math.radians(-7), 4, 'Y'))
    vua_khung(le=.02)


def bt_hu_mat():
    moi(512)
    den((1, .75, .3), (1, .6, .15), 1.05)
    mat_ong = mat(col('#e87a00'), 0, .08, Coat_Weight=1, Emission_Color=(*col('#ff7a00'), 1), Emission_Strength=.07)
    vang, go = kim('#ffcf4a', .16), men('#a8602a', .35, coat=.4)
    P = [(1.2, -2.2), (1.6, -2.05), (1.85, -1.4), (1.85, -.3), (1.6, .45), (1.3, .75), (1.3, 1.0)]
    lathe([(0, -2.2)] + [tuple(cr(P, i / 60)) for i in range(61)] + [(0, 1.0)], mat_ong, N=120)
    for z, r, d in ((1.02, 1.36, .16), (.72, 1.36, .07), (-2.12, 1.52, .11)):
        lathe([(r + d * math.sin(a), z + d * math.cos(a)) for a in np.linspace(0, 2 * PI, 17)], vang)
    for x, l in ((-1.05, 1.5), (-.62, .75), (.95, 1.1)):  # mat chay tran
        y = -math.sqrt(1.42 ** 2 - x * x)
        ong([(x, y * .95, 1.12), (x * 1.08, y * 1.12, .7), (x * 1.22, y * 1.26, .1), (x * 1.24, y * 1.28, 1.0 - l)], [.17, .15, .15, .2], mat_ong, N=16)
    lathe([(0, .98), (1.25, .98), (1.1, 1.12), (0, 1.18)], mat_ong)
    for q, (dx, dz) in enumerate([(0, 0)] + [(math.cos(i * PI / 3 + PI / 6), math.sin(i * PI / 3 + PI / 6)) for i in range(6)]):  # to ong vang noi mat hu
        lathe([(.2, -.07), (.3, -.07), (.32, 0), (.3, .07), (.2, .07), (.2, -.07)], vang, N=6, loc=(dx * .56, -1.93, -.85 + dz * .56), rot=(PI / 2, 0, 0), muot=False)
    # que mat
    ds = [ong([(0, 0, 0), (0, 0, 1.7)], [.13, .15], go, N=16, M=3), cau(.24, (0, 0, 1.75), go)]
    for i in range(5):
        ds.append(lathe([(0, -.11), (.42 - .05 * abs(i - 2), -.08), (.46 - .05 * abs(i - 2), 0), (.42 - .05 * abs(i - 2), .08), (0, .11)], go, N=40, loc=(0, 0, -.1 - i * .22)))
    bpy.context.view_layer.update()
    for o in ds:
        o.data.transform(o.matrix_world)
        o.matrix_world = Matrix()
        o.data.transform(Matrix.Translation((.2, -.1, 1.35)) @ Matrix.Rotation(math.radians(30), 4, 'Y'))
    vua_khung(le=.02)


VE = {
    'taixiu-x1': lambda: xuc_xac(1, (-.55, .42, -.62)), 'taixiu-x2': lambda: xuc_xac(2, (.45, -.5, .72)), 'taixiu-x3': lambda: xuc_xac(3, (-.3, -.66, .3)),
    'baucua-bau': bau, 'baucua-cua': cua, 'xocdia-dia': dia, 'xocdia-bat': bat,
    'luoi-chu': ca_map, 'mientay-chu': ca_sau, 'longcung-chu': bach_tuoc, 'vucsau-chu': long_den, 'bangcuc-chu': sat_thu,
    'caoboi-chu': bui_do, 'movang-chu': mo_vang, 'xuongkeo-chu': xuong_keo,
    'duathu-chu': dua_thu, 'thantai-chu': than_tai,
    'bt-sung': bt_sung, 'bt-thuocno': bt_thuoc_no, 'bt-humat': bt_hu_mat,
}

if __name__ == '__main__':
    chon = sys.argv[2] if len(sys.argv) > 2 else 'het'
    for ten, f in VE.items():
        if chon == 'het' or ten in chon.split(',') or ten.split('-')[0] in chon.split(','):
            random.seed(7)
            f()
            chup(ten)
