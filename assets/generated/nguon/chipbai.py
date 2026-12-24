"""Chip dat nung, bon chat bai, lung bai, mat ni dung chung (../trong/lop) va o sanh Dem La (../demla/lop).

  python chipbai.py <thu muc png> [ten,...|het]   dung hinh: chip chat ban nen la so
  python chipbai.py <thu muc png> xuat            nen webp vao ../trong/lop, ../demla/lop (can du PNG)
Can bpy, pillow, numpy, scikit-image. LUONG=4 so luong CPU, NHANH=1 dung thu.
Giu nguyen ten tep, co anh va cho dat hinh trong khung vi nhieu tro dung chung.
"""
import math, os, re, sys

G = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1])
TEN = sys.argv[2] if len(sys.argv) > 2 else 'het'
NHANH = bool(os.environ.get('NHANH'))
TAU = math.tau
os.makedirs(OUT, exist_ok=True)

MAU = {'do': (190, 14, 30), 'xanh': (18, 74, 186), 'luc': (10, 124, 66), 'tim': (118, 24, 168), 'cam': (222, 104, 14)}
DEN, DO = (21, 21, 28), (210, 20, 31)      # cung mau voi bnLa trong g/ban.js
# Duong net bon chat: BN_CHAT trong g/ban.js, khung 24x24
CHAT = {
    's': 'M12 1C18 7.5 22.5 10.5 22.5 15 22.5 18 20.3 19.8 17.8 19.8 15.8 19.8 14 18.8 13.2 17.2 13.4 19.6 14.2 21.6 16 23H8C9.8 21.6 10.6 19.6 10.8 17.2 10 18.8 8.2 19.8 6.2 19.8 3.7 19.8 1.5 18 1.5 15 1.5 10.5 6 7.5 12 1Z',
    'c': 'M12 1A5.3 5.3 0 0 1 16.3 9.4 5.4 5.4 0 1 1 13.3 16.9C13.5 19.5 14.3 21.6 16 23H8C9.7 21.6 10.5 19.5 10.7 16.9A5.4 5.4 0 1 1 7.7 9.4 5.3 5.3 0 0 1 12 1Z',
    'd': 'M12 .5 20.5 12 12 23.5 3.5 12Z',
    'h': 'M12 22C5 16 1 12.3 1 7.7 1 4.4 3.5 2 6.4 2 8.8 2 11 3.4 12 5.8 13 3.4 15.2 2 17.6 2 20.5 2 23 4.4 23 7.7 23 12.3 19 16 12 22Z'}
LA = [('l1', '3', 's', -24), ('l2', '2', 'c', -8), ('l3', '2', 'd', 8), ('l4', '2', 'h', 24)]   # goc khop g/anh.js


def cung(p, r, lon, chieu, q, n=28):       # cung tron cua SVG, r bang nhau hai chieu
    (x1, y1), (x2, y2) = p, q
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    d = math.hypot(dx, dy)
    r = max(r, d)
    k = math.sqrt(max(0, r * r / (d * d) - 1)) * (-1 if lon == chieu else 1)
    cx, cy = k * dy + (x1 + x2) / 2, -k * dx + (y1 + y2) / 2
    a, b = math.atan2(y1 - cy, x1 - cx), math.atan2(y2 - cy, x2 - cx)
    if chieu and b < a:
        b += TAU
    if not chieu and b > a:
        b -= TAU
    return [(cx + r * math.cos(a + (b - a) * i / n), cy + r * math.sin(a + (b - a) * i / n)) for i in range(1, n + 1)]


def net(d, n=16):                          # duong SVG (M C L A H Z, toa do tuyet doi) thanh day diem
    t = re.findall(r'[A-Z]|-?\d*\.?\d+', d)
    P, i, lenh = [], 0, 'M'
    so = lambda k: [float(x) for x in t[i:i + k]]
    while i < len(t):
        if t[i].isalpha():
            lenh = t[i]
            i += 1
            if lenh == 'Z':
                break
        if lenh in 'ML':
            P.append(tuple(so(2)))
            i += 2
            lenh = 'L'
        elif lenh == 'H':
            P.append((so(1)[0], P[-1][1]))
            i += 1
        elif lenh == 'C':
            a, (x1, y1, x2, y2, x3, y3) = P[-1], so(6)
            i += 6
            for k in range(1, n + 1):
                u = k / n
                v = 1 - u
                P.append(tuple(v**3 * a[j] + 3 * v * v * u * (x1, y1)[j] + 3 * v * u * u * (x2, y2)[j] + u**3 * (x3, y3)[j] for j in (0, 1)))
        elif lenh == 'A':
            r, _, _, lon, chieu, x, y = so(7)
            i += 7
            P += cung(P[-1], r, int(lon), int(chieu), (x, y))
    if math.dist(P[0], P[-1]) < 1e-6:
        P.pop()
    return P


def font(co):
    from PIL import ImageFont
    f = ImageFont.truetype(f'{G}/../../phong/baloo2-5.3.1-latin.woff2', co)
    f.set_variation_by_name('ExtraBold')
    return f


def mat_la(so, chat, k=16):                # mau, so va chat cua bnLa; chat nho nam duoi so de la bi che van doc duoc chat
    from PIL import Image, ImageDraw
    a = Image.new('RGB', (63 * k, 88 * k), (250, 247, 240))
    d = ImageDraw.Draw(a)
    mau = DO if chat in 'dh' else DEN
    d.text((4 * k, 34 * k), so, font=font(38 * k), fill=mau, anchor='ls')
    for x, y, s in ((5.5, 38, .66), (24, 47, 1.45)):
        d.polygon([((x + px * s) * k, (y + py * s) * k) for px, py in net(CHAT[chat])], fill=mau)
    return a.resize((63 * 8, 88 * 8), Image.LANCZOS)


# ------------------------------------------------------------ nen webp
def xuat():
    from PIL import Image, ImageEnhance, ImageFilter
    mo = lambda n: Image.open(f'{OUT}/{n}.png')
    tong = [0, 0]

    def ghi(a, f, q):
        f = f'{G}/../{f}.webp'
        tong[0] += os.path.getsize(f)
        a.save(f, quality=q, method=6)
        tong[1] += os.path.getsize(f)
        print(os.path.relpath(f, G + '/..'), a.size, os.path.getsize(f))

    def vua(a, W, hop, net_=60):           # cat sat roi dat vua khit hop (trai, tren, phai, duoi) trong khung W
        a = a.convert('RGBA')
        a = a.crop(a.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
        w, h = hop[2] - hop[0], hop[3] - hop[1]
        k = min(w / a.width, h / a.height)
        a = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, net_, 2))
        r = Image.new('RGBA', (W, W))
        r.paste(a, (hop[0] + (w - a.width) // 2, hop[1] + (h - a.height) // 2))
        return r

    def bong(a, mo_=9, dy=7, dam=.6):      # bong mem nam trong cung lop, de la nay noi len la kia
        al = a.getchannel('A')
        m = Image.new('L', a.size)
        m.paste(al.filter(ImageFilter.GaussianBlur(mo_)).point(lambda v: int(v * dam)), (0, dy))
        r = Image.new('RGBA', a.size, (14, 2, 6, 0))
        r.putalpha(m)
        r.alpha_composite(a)
        return r

    for m in MAU:
        ghi(ImageEnhance.Color(vua(mo('chip_' + m), 160, (4, 4, 156, 156))).enhance(1.18), 'trong/lop/chip' + m, 90)
    for c, hop in (('c', (25, 17, 231, 239)), ('d', (26, 13, 229, 243)), ('h', (17, 21, 239, 234)), ('s', (22, 17, 234, 239))):
        ghi(vua(mo('chat_' + c), 256, hop), 'trong/lop/chat' + c, 88)
    # Lung bai: lay dung lung cua bo bai dang dung de moi noi mot kieu, dat vao cho cua lung cu
    lung = Image.open(f'{G}/../longho/lop/lung.webp').convert('RGBA').resize((164, 231), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.8, 50, 2))
    a = Image.new('RGBA', (256, 256))
    a.paste(lung, (46, 13))
    ghi(a, 'trong/lop/lalung', 88)
    ghi(mo('ban').convert('RGB').resize((630, 420), Image.LANCZOS), 'trong/lop/ban', 88)
    ghi(mo('nen').convert('RGB').resize((640, 640), Image.LANCZOS), 'demla/lop/nen', 78)
    for t in [x[0] for x in LA] + ['so']:
        ghi(bong(mo(t).convert('RGBA').resize((640, 640), Image.LANCZOS)), 'demla/lop/' + t, 86)
    print('truoc', tong[0], 'sau', tong[1])


if TEN == 'xuat':
    xuat()
    sys.exit()

# ------------------------------------------------------------ dung hinh
import bpy
import bmesh                               # phai sau bpy
from mathutils import Vector


def tt(c):                                 # sRGB 0..255 sang tuyen tinh
    return tuple((v / 255 / 12.92) if v / 255 <= .04045 else ((v / 255 + .055) / 1.055)**2.4 for v in c)


def moi(W, H, rong, trong=True, mau=48):
    global S, C
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    C = S.collection
    S.render.engine = 'CYCLES'
    S.cycles.samples = 20 if NHANH else mau
    S.cycles.use_denoising = True
    S.cycles.max_bounces = 5
    S.render.threads_mode = 'FIXED'
    S.render.threads = int(os.environ.get('LUONG', '4'))
    S.render.resolution_x, S.render.resolution_y = W, H
    S.render.film_transparent = trong
    S.render.image_settings.color_mode = 'RGBA' if trong else 'RGB'
    S.view_settings.view_transform = 'Standard'
    cd = bpy.data.cameras.new('c')
    cd.type = 'ORTHO'
    cd.ortho_scale = rong
    cam = bpy.data.objects.new('c', cd)
    C.objects.link(cam)
    cam.location = (0, 0, 9)
    S.camera = cam
    w = bpy.data.worlds.new('w')
    S.world = w
    w.use_nodes = True
    nt = w.node_tree                       # troi co dai sang toi de vien dong co do bong
    tc, gr, rp = (nt.nodes.new('ShaderNode' + n) for n in ('TexCoord', 'SeparateXYZ', 'ValToRGB'))
    e = rp.color_ramp.elements
    e[0].color, e[1].color = (.10, .07, .06, 1), (.75, .68, .58, 1)
    e[0].position, e[1].position = .3, .8
    nt.links.new(tc.outputs['Generated'], gr.inputs[0])
    nt.links.new(gr.outputs[1], rp.inputs[0])
    nt.links.new(rp.outputs[0], nt.nodes['Background'].inputs[0])
    nt.nodes['Background'].inputs[1].default_value = .55


def den(loc, size, e, col=(1, .95, .87)):
    d = bpy.data.lights.new('l', 'AREA')
    d.size, d.energy, d.color = size, e, col
    o = bpy.data.objects.new('l', d)
    C.objects.link(o)
    o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


def vat(ten, mau, kim=0, nham=.5, van=0, ti=30, dom=.12, xuoc=0, **k):
    """Vat lieu: van = do go ghe, ti = co hat, dom = do loang mau, xuoc = vet xuoc sang mau."""
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    nt = m.node_tree
    b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Metallic'].default_value, b.inputs['Roughness'].default_value = kim, nham
    for a, v in k.items():
        b.inputs[a.replace('_', ' ')].default_value = v
    N, L = nt.nodes.new, nt.links.new
    toa = N('ShaderNodeTexCoord').outputs['Object']

    def nhieu(s, chi_tiet=4, vec=toa):
        n = N('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = s, chi_tiet
        L(vec, n.inputs[0])
        return n.outputs[0]

    def doc(v, a, z, ra, rb):
        r = N('ShaderNodeMapRange')
        for i, x in enumerate((a, z, ra, rb)):
            r.inputs[i + 1].default_value = x
        L(v, r.inputs[0])
        return r.outputs[0]

    def tron(f, a, c, kieu='MIX'):
        x = N('ShaderNodeMix')
        x.data_type, x.blend_type = 'RGBA', kieu
        for i, v in ((0, f), (6, a), (7, c)):
            if hasattr(v, 'links'):
                L(v, x.inputs[i])
            else:
                x.inputs[i].default_value = v
        return x.outputs[2]

    c = tuple(mau)
    t = tron(doc(nhieu(ti * .16, 6), .3, .7, 0, 1), (*(v * (1 - dom) for v in c), 1), (*(min(1, v * (1 + dom)) for v in c), 1))
    t = tron(doc(nhieu(ti * 1.3, 2), .56, .72, 0, dom * 1.6), t, (*(v * .35 for v in c), 1))     # hat dat sam
    if xuoc:
        for goc, s in ((.5, 1), (-.8, 1.3), (1.9, .8)):
            xo, mp = N('ShaderNodeMapping'), N('ShaderNodeMapping')     # xoay truoc roi moi keo dai
            xo.inputs['Rotation'].default_value = (0, 0, goc)
            mp.inputs['Scale'].default_value = (1.1 * s, 34 * s, 1)
            mp.inputs['Location'].default_value = (goc * 7, goc * 3, 0)
            L(toa, xo.inputs[0])
            L(xo.outputs[0], mp.inputs[0])
            t = tron(doc(nhieu(2.2, 2, mp.outputs[0]), .70, .77, 0, xuoc), t, (*(v * .5 + .42 for v in c), 1))
    L(t, b.inputs['Base Color'])
    if van:
        bu = N('ShaderNodeBump')
        bu.inputs['Strength'].default_value, bu.inputs['Distance'].default_value = van, .012
        L(nhieu(ti, 5), bu.inputs['Height'])
        L(bu.outputs[0], b.inputs['Normal'])
    L(doc(nhieu(ti * .3), .3, .7, max(.04, nham - .08), min(1, nham + .1)), b.inputs['Roughness'])
    return m


dong = lambda t='dong', c=(.86, .56, .20), r=.26: vat(t, c, 1, r, .12, 40, .1)


def them(me, m, loc=(0, 0, 0), min_=True):
    o = bpy.data.objects.new(me.name, me)
    C.objects.link(o)
    o.location = loc
    for x in (m if isinstance(m, list) else [m]):
        me.materials.append(x)
    if min_:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o


def tien(bien, m, N=180, sc=(1, 1), chon=None, loc=(0, 0, 0)):
    """Tien tron theo bien dang (r, z); chon(q, i) tra so vat lieu cua mat thu i, vanh thu q."""
    v = [(r * math.cos(i * TAU / N) * sc[0], r * math.sin(i * TAU / N) * sc[1], z) for r, z in bien for i in range(N)]
    f = [(q * N + i, (q + 1) * N + i, (q + 1) * N + (i + 1) % N, q * N + (i + 1) % N) for q in range(len(bien) - 1) for i in range(N)]
    me = bpy.data.meshes.new('t')
    me.from_pydata(v, [], f)
    if chon:
        me.polygons.foreach_set('material_index', [chon(q, i) for q in range(len(bien) - 1) for i in range(N)])
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    return them(me, m, loc)


def hat(r, x, y, z, m, det=.6):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=16, ring_count=8)
    o = bpy.context.object
    o.scale.z = det
    o.data.materials.append(m)
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))


def tam(P, day, vat_, m, z=0, loc=(0, 0), goc=0):    # tam phang theo duong bien, mep vat
    cu = bpy.data.curves.new('p', 'CURVE')
    cu.dimensions, cu.fill_mode = '2D', 'BOTH'
    s = cu.splines.new('POLY')
    s.points.add(len(P) - 1)
    for a, (x, y) in zip(s.points, P):
        a.co = (x, y, 0, 1)
    s.use_cyclic_u = True
    cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.offset = day, vat_, 5, -vat_
    cu.materials.append(m)
    o = bpy.data.objects.new('p', cu)
    C.objects.link(o)
    o.location, o.rotation_euler = (*loc, z), (0, 0, goc)
    return o


def chup(ten):
    S.render.filepath = f'{OUT}/{ten}.png'
    bpy.ops.render.render(write_still=True)
    print('HINH', ten, flush=True)


def chip(ten):
    """Chip dat nung nhin thang: sau nem nga kham vao vanh, chi dong mong, long phang mo de dat so."""
    moi(640, 640, 2.08)
    mau = tt(MAU[ten])
    than = vat('than', mau, 0, .58, .55, 34, .16, .5, Specular_IOR_Level=.35)
    nga = vat('nga', tt((232, 219, 194)), 0, .6, .5, 34, .1, .15, Specular_IOR_Level=.35)
    long_ = vat('long', tuple(v * .86 for v in mau), 0, .62, .3, 60, .08, .22, Specular_IOR_Level=.3)
    ranh = vat('ranh', tuple(v * .22 for v in mau), 0, .8)
    kim = dong()
    N = 720

    def loai(q, i):                        # nem nga rong 26 do, ke chi mau o giua; ranh toi hai mep nem
        a = (i + .5) * 360 / N % 60 - 30
        if q > 7:
            return 0
        if abs(abs(a) - 13) < .75:
            return 2
        return 1 if abs(a) < 13 and not 3.6 < abs(a) < 6 else 0
    bien = [(1.0, -.1), (1.0, .0), (.994, .035), (.975, .058), (.94, .07), (.88, .073), (.80, .073), (.745, .07), (.725, .05), (.70, .046), (.66, .046)]
    tien(bien, [than, nga, ranh], N, chon=loai)
    tien([(.668, .03), (.664, .066), (.648, .078), (.628, .078), (.612, .066), (.606, .03)], kim)
    tien([(.61, .044), (.3, .044), (0, .044)], long_)
    for i in range(36):                    # hang hat nho ep quanh long chip
        a = i * TAU / 36
        hat(.011, .695 * math.cos(a), .695 * math.sin(a), .046, kim, .7)
    den((-2.2, 2.8, 3.4), 1.5, 185)
    den((2.8, -1.8, 2.2), 1.6, 34, (1, .8, .6))
    den((0, 0, 6), 3, 70, (1, .97, .92))
    chup('chip_' + ten)


def chat(ten):
    """Chat bai: mieng son khum nhe, mep vat gon; mau dung bang chat tren la. Dung tu truong do cao de mep nhon khong bi xoan."""
    import numpy as np
    from PIL import Image, ImageDraw
    from scipy.ndimage import distance_transform_edt as xa, gaussian_filter as mo
    moi(720, 720, 2.3)
    K, n = 1840, 460                       # anh mat na, luoi dinh
    a = Image.new('L', (K, K))
    ImageDraw.Draw(a).polygon([(((x - 12) / 11.5 / 2.3 + .5) * K, ((y - 12) / 11.5 / 2.3 + .5) * K) for x, y in net(CHAT[ten], 24)], fill=255)
    trong = np.asarray(a) > 127
    e = xa(trong) * 2.3 / K                # cach mep bao xa
    h = .055 * np.sqrt(1 - (1 - np.clip(e / .07, 0, 1))**2) + .10 * np.sqrt(1 - (1 - np.clip(e / .55, 0, 1))**2)
    h = mo(h, 7)[2::4, 2::4][::-1]
    t = (np.arange(n) * 4 + 2.5) / K * 2.3 - 1.15
    X, Y = np.meshgrid(t, t)
    q = np.arange(n * n).reshape(n, n)
    me = bpy.data.meshes.new('c')
    me.from_pydata(np.stack([X.ravel(), Y.ravel(), h.ravel()], 1).tolist(), [], np.stack([q[:-1, :-1], q[:-1, 1:], q[1:, 1:], q[1:, :-1]], -1).reshape(-1, 4).tolist())
    son = vat('son', tt(DO if ten in 'dh' else (26, 26, 36)), 0, .3, 0, 20, .05, Coat_Weight=.6, Coat_Roughness=.1)
    nt = son.node_tree
    f = f'{OUT}/ma_{ten}.png'
    a.save(f)
    i, tc, mp = (nt.nodes.new('ShaderNode' + x) for x in ('TexImage', 'TexCoord', 'Mapping'))
    i.image = bpy.data.images.load(f)
    i.image.colorspace_settings.name = 'Non-Color'
    mp.inputs['Location'].default_value, mp.inputs['Scale'].default_value = (.5, .5, 0), (1 / 2.3, 1 / 2.3, 1)
    nt.links.new(tc.outputs['Object'], mp.inputs[0])
    nt.links.new(mp.outputs[0], i.inputs[0])
    nt.links.new(i.outputs[0], next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Alpha'])
    them(me, son)
    den((-2.6, 3.2, 2.6), 1.0, 150)
    den((3.0, -2.6, 2.2), 1.6, 45, (1, .85, .7))
    chup('chat_' + ten)


def soi(ten, mau, ti, dom=.1):             # ni det: soi ngang doc rat min
    return vat(ten, mau, 0, .95, .8, ti, dom, Sheen_Weight=.25, Sheen_Roughness=.5, Specular_IOR_Level=.1)


def ban():
    """Mat ni dung chung 3:2, nhieu tro cat lay phan giua: hoa van theu chim, khong tranh voi chu dat len."""
    moi(1260, 840, 6, False, 64)
    nen_ = tt((20, 98, 68))
    ni, chi = soi('ni', nen_, 46), vat('chi', tt((92, 134, 78)), 0, .8, .3, 60)
    bpy.ops.mesh.primitive_plane_add(size=20)
    bpy.context.object.data.materials.append(ni)

    def vong(r, w):
        tien([(r - w, 0), (r - w * .5, .008), (r + w * .5, .008), (r + w, 0)], chi)
    for r, w in ((1.24, .010), (1.17, .005), (.52, .006)):
        vong(r, w)
    for i in range(16):                    # canh hoa trong dong
        a = i * TAU / 16
        q = [(.60, 0), (.80, .045), (1.04, 0), (.80, -.045)]
        tam([(x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)) for x, y in q], .004, .003, chi)
    den((-.3, .6, 4.2), 2.2, 175, (1, .93, .80))
    den((3.5, -3, 4), 4, 70, (.8, .95, 1))
    chup('ban')


def nen():
    """Nen o Dem La: ban bau duc ni do ruou, vanh son den, hai chi dong."""
    moi(1280, 1280, 6.4, False, 80)
    phong = vat('phong', (.060, .006, .022), 0, .85, .2, 5, .5, Specular_IOR_Level=.1)
    bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, -.4))
    bpy.context.object.data.materials.append(phong)
    sc = (1, .83)
    ni = soi('ni', tt((120, 24, 46)), 46)
    go = vat('go', (.050, .010, .008), 0, .34, .1, 6, .4, Coat_Weight=.35, Coat_Roughness=.2)
    d, d2 = dong(), dong('dong2', (.62, .38, .14), .4)
    tien([(2.75, 0), (1.4, 0), (0, 0)], ni, sc=sc)
    tien([(2.72, 0), (2.73, .10), (2.80, .20), (2.92, .24), (3.03, .19), (3.09, .06), (3.10, -.3)], go, sc=sc)
    for r, w, z in ((2.72, .022, .03), (3.05, .016, .17)):
        tien([(r + w * math.cos(a), z + w * math.sin(a)) for a in [k * TAU / 12 for k in range(13)]], d, sc=sc)
    for r, w in ((2.44, .010), (2.37, .005)):
        tien([(r - w, 0), (r, .008), (r + w, 0)], d2, sc=sc)
    for i in range(72):                    # dinh dong tren vanh
        a = i * TAU / 72
        hat(.026, 2.92 * math.cos(a), 2.92 * math.sin(a) * sc[1], .24, d)
    den((-.4, 1.6, 4.0), 1.6, 210, (1, .86, .66))
    den((3.5, -2.5, 3), 2.5, 70, (.75, .7, 1))
    den((-3.2, 3.2, 1.6), 1, 60, (1, .75, .5))
    chup('nen')


def la(ten, so, c, goc):
    """La bai day that, xoe quanh diem (50%, 85%) cua khung; mat la theo bo bai trong ban."""
    moi(1280, 1280, 6.4)
    f = f'{OUT}/mat_{ten}.png'
    mat_la(so, c).save(f)
    m = vat('giay', (1, 1, 1), 0, .6, .05, 60, 0, Specular_IOR_Level=.2)
    nt = m.node_tree
    b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(f)
    t.extension = 'EXTEND'
    mp = nt.nodes.new('ShaderNodeMapping')
    W, H, R = 2.02, 2.82, .15
    mp.inputs['Location'].default_value = (.5, .5, 0)
    mp.inputs['Scale'].default_value = (1 / W, 1 / H, 1)
    nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'], mp.inputs[0])
    nt.links.new(mp.outputs[0], t.inputs[0])
    nt.links.new(t.outputs[0], b.inputs['Base Color'])
    P = [(sx * (W / 2 - R) + R * math.cos(k + i * math.pi / 24), sy * (H / 2 - R) + R * math.sin(k + i * math.pi / 24))
         for sx, sy, k in ((1, 1, 0), (-1, 1, math.pi / 2), (-1, -1, math.pi), (1, -1, math.pi * 1.5)) for i in range(13)]
    g = math.radians(goc)
    tam(P, .02, .018, m, 0, (2.94 * math.sin(g), -2.24 + 2.94 * math.cos(g)), -g)
    den((-4.5, 6.5, 5.5), 2, 900)          # den xien de mat son khong hat trang vao may
    den((6, -5, 5), 2.5, 480, (1, .93, .86))
    chup(ten)


def so():
    """Huy hieu 13: son den, vanh dong ket hat, so dong noi."""
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
    from skimage.measure import find_contours
    moi(1280, 1280, 6.4)
    y0 = -1.025
    k, day = dong(), dong('sam', (.42, .24, .08), .4)
    den_ = vat('sonden', (.018, .004, .007), 0, .16, 0, 8, .2, Coat_Weight=1, Coat_Roughness=.05)
    loc = (0, y0, 0)
    tien([(.62, .05), (.4, .075), (.15, .085), (0, .086)], den_, loc=loc)
    tien([(.79, -.05), (.79, .06), (.765, .11), (.72, .13), (.655, .125), (.625, .095), (.61, .04)], k, loc=loc)
    for i in range(40):
        a = i * TAU / 40
        hat(.026, .69 * math.cos(a), y0 + .69 * math.sin(a), .128, day, .9)
    a = Image.new('L', (900, 900))         # so lay tu phong cua trang, do duong vien roi dun noi
    ImageDraw.Draw(a).text((450, 450), '13', font=font(560), fill=255, anchor='mm')
    a = a.filter(ImageFilter.GaussianBlur(1.5))
    x0, t0, x1, t1 = a.getbbox()
    vs = vat('vangso', (1, .80, .42), .35, .4, 0, 20, .04, Emission_Color=(1, .62, .2, 1), Emission_Strength=.22)
    for q in find_contours(np.pad(np.asarray(a, float), 2), 128):
        if len(q) > 60:
            tam([((x - (x0 + x1) / 2) / 640, (-y + (t0 + t1) / 2) / 640) for y, x in q[:-1:3]], .04, .014, vs, .10, (0, y0))
    den((-3, 3, 3), 1.2, 300)
    den((3.4, -4.2, 3), 1.4, 90, (1, .8, .6))
    chup('so')


LAM = {'chip': lambda: [chip(m) for m in MAU], 'chat': lambda: [chat(c) for c in CHAT], 'ban': ban, 'nen': nen, 'la': lambda: [la(*x) for x in LA], 'so': so}
for t in (LAM if TEN == 'het' else TEN.split(',')):
    LAM[t]()
