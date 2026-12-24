# Dieu sao (canh trang khuyet, khung tre, ba ong sao): 24 khung phap phoi + 24 khung nhao lon cho tro Dieu Gap Gio.
# Chay: python dieu_sao.py <thu muc tam> [thu]   ("thu" = chi dung khung 0 va 30 de xem)
import os, sys, math, bpy
import numpy as np
from PIL import Image
from mathutils import Vector, Matrix

OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
THU = len(sys.argv) > 2 and sys.argv[2] == 'thu'
DICH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dieu', 'lop')
FW, FH, SO = 384, 288, 24

# ---------- hoa van lua ve tren canh: son do sang ho phach, mat troi trong dong, vay long vu dat vang
def ve_lua(W=2048, H=640):
    u = np.linspace(-1, 1, W)[None, :].repeat(H, 0); v = np.linspace(0, 1, H)[:, None].repeat(W, 1)
    au = np.abs(u)
    def tron(a, b, t): t = np.clip(t, 0, 1)[..., None]; return a * (1 - t) + b * t
    c = lambda *k: np.array(k, float)
    img = tron(c(196, 14, 28), c(92, 2, 26), au * 1.25 - .05)
    img = tron(img, c(255, 150, 30), (.62 - au * 1.6) * 1.1)
    # vay long vu: cac cung vang xep lop ra hai dau canh
    q = au * 11 + np.abs(v - .45) * 3.2
    line = np.clip(1 - np.abs((q % 1) - .5) / .06, 0, 1) * np.clip((au - .2) * 6, 0, 1)
    img = tron(img, c(255, 206, 96), line)
    img = tron(img, c(40, 0, 20), np.clip(((q % 1) - .55) * 2.2, 0, 1) * .45 * (au > .24))
    # mat troi trong dong: toa 14 canh va cac vong tron
    x, y = u * W / 2, (v - .48) * H
    r = np.hypot(x, y); g = np.arctan2(y, x)
    tia = r < 62 + 118 * np.clip(1 - np.abs(((g * 14 / (2 * math.pi)) % 1) - .5) * 2.4, 0, 1)
    img = tron(img, c(255, 228, 140), tia.astype(float))
    img = tron(img, c(130, 8, 24), (r < 44).astype(float))
    img = tron(img, c(255, 236, 170), ((r < 24) | (np.abs(r - 36) < 4)).astype(float))
    for rr, day in ((196, 7), (222, 3), (262, 9)):
        img = tron(img, c(255, 214, 112), (np.abs(r - rr) < day).astype(float))
    cham = (np.abs(r - 242) < 9) & (((g * 60 / (2 * math.pi)) % 1) < .45)
    img = tron(img, c(255, 232, 160), cham.astype(float))
    # vien: dai vang o mep tren, rang cua o mep duoi
    img = tron(img, c(255, 205, 90), (v < .07).astype(float))
    rang = v > .9 - .07 * np.abs(((u * 26) % 1) - .5) * 2
    img = tron(img, c(58, 2, 30), rang.astype(float))
    img = tron(img, c(255, 205, 90), (v > .955).astype(float))
    # soi lua
    rng = np.random.default_rng(5)
    img *= (1 + rng.normal(0, .05, (1, W)) + rng.normal(0, .035, (H, 1)))[..., None]
    p = os.path.join(OUT, 'lua.png'); Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(p); return p

bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection

def mat(n, col=(1, 1, 1), metal=0., rough=.4, emit=0., coat=0.):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree
    b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m
lua = mat('lua', rough=.34, coat=.35)
nt = lua.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(ve_lua()); t.extension = 'EXTEND'
nt.links.new(t.outputs['Color'], b.inputs['Base Color']); nt.links.new(t.outputs['Color'], b.inputs['Emission Color'])
b.inputs['Emission Strength'].default_value = .46
vang = mat('vang', (1, .6, .14), 1, .22)
tre = mat('tre', (.42, .2, .045), 0, .3, coat=.6)
son = mat('son', (.3, .03, .012), .25, .16, emit=.14, coat=1)
ngoc = mat('ngoc', (.02, .85, .8), 0, .05, emit=2.4, coat=1)
den = mat('den', (.012, .004, .002), 0, .5)

kite = bpy.data.objects.new('dieu', None); C.objects.link(kite)
def add(ob, m):
    C.objects.link(ob); ob.parent = kite
    if m: ob.data.materials.append(m)
    return ob

pha = 0.
def diem(u, v):
    au = abs(u)
    day = 1.42 * max(0, 1 - au ** 2.1) + .05
    x = 3.05 * u
    z = 1.25 * au ** 2.4 - .25 + day * (.5 - v)
    y = .9 * u * u - .42 * math.sin(math.pi * v) * (1 - u * u)          # canh cong ve sau, lua cang phong
    y += .2 * math.sin(pha - au * 3.4 + (0 if u > 0 else .9)) * au ** 1.4 + .07 * math.sin(pha * 2 + u * 9) * v
    z += .11 * math.sin(pha + .6) * au ** 2
    return Vector((x, y, z))

def ong(pts, r, m, ten='o'):
    cu = bpy.data.curves.new(ten, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 4; cu.use_fill_caps = True
    s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        s.points[i].co = (*p, 1); s.points[i].radius = r[i] if isinstance(r, list) else r
    return add(bpy.data.objects.new(ten, cu), m)

def cau(p, r, m, sc=(1, 1, 1)):
    import bmesh
    me = bpy.data.meshes.new('c'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=r); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    o = add(bpy.data.objects.new('c', me), m); o.location = p; o.scale = sc; return o

def dung():
    for o in list(kite.children): bpy.data.objects.remove(o, do_unlink=True)
    nu, nv = 96, 24
    vs = [diem(-1 + 2 * i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    fs = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    me = bpy.data.meshes.new('canh'); me.from_pydata(vs, [], fs); uv = me.uv_layers.new()
    for l in me.loops:
        j, i = divmod(l.vertex_index, nu + 1); uv.data[l.index].uv = (i / nu, 1 - j / nv)
    for f in me.polygons: f.use_smooth = True
    add(bpy.data.objects.new('canh', me), lua)
    truoc = Vector((0, -.035, 0))
    us = [-1 + i / 40 for i in range(81)]
    ong([diem(u, 0) + truoc for u in us], [.022 + .042 * (1 - u * u) for u in us], tre)
    ong([diem(u, 1) + truoc for u in us], .022, vang)
    for k in (-.78, -.52, -.26, 0, .26, .52, .78):
        ong([diem(k, j / 12) + truoc * 1.3 for j in range(13)], .017 if k else .034, tre if k else vang)
    for s in (-1, 1):                                                   # dau canh: moc vang va ngoc
        p = diem(s, .5); ong([p, p + Vector((s * .16, 0, .14)), p + Vector((s * .2, 0, .34))], [.05, .03, .005], vang)
        cau(p + Vector((0, -.06, 0)), .09, ngoc)
    # ba ong sao tren lung dieu, gan bang tru tre
    goc = diem(0, 0) + Vector((0, -.12, 0))
    ong([goc + Vector((0, 0, -.35)), goc + Vector((0, 0, 1.2))], [.05, .026], tre)
    for k, (dai, r, h) in enumerate(((1.9, .15, .24), (1.3, .115, .66), (.8, .085, 1.0))):
        tam = goc + Vector((0, -.04, h + .02 * math.sin(pha + k)))
        a, z = tam + Vector((-dai / 2, 0, 0)), tam + Vector((dai / 2, 0, 0))
        ong([a, z], r, son)
        for s, p in ((-1, a), (1, z)):
            ong([p, p + Vector((s * .13, 0, 0))], [r * 1.16, r * 1.3], vang)
            ong([p + Vector((s * .131, 0, 0)), p + Vector((s * .136, 0, 0))], r * .8, den)
        for q in (-.3, .3):
            ong([tam + Vector((q * dai - .03, 0, 0)), tam + Vector((q * dai + .03, 0, 0))], r * 1.12, vang)
    cau(goc + Vector((0, 0, 1.28)), .08, ngoc)
    cau(diem(0, .48) + Vector((0, -.09, 0)), .1, ngoc, (1, .45, 1))

cam = bpy.data.cameras.new('c'); cam.type = 'PERSP'; cam.lens = 135
co = bpy.data.objects.new('c', cam); C.objects.link(co); S.camera = co
tam = Vector((0, 0, .5)); xa = 6.9 / (36 / cam.lens)
co.location = tam + Vector((0, -1, -.16)).normalized() * xa
co.rotation_euler = (tam - co.location).to_track_quat('-Z', 'Y').to_euler()
def den_mt(h, e, mau):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = mau; l.angle = .2
    o = bpy.data.objects.new('s', l); C.objects.link(o); o.rotation_euler = Vector(h).to_track_quat('Z', 'Y').to_euler()
den_mt((.55, -.6, -.6), 3.2, (1, .62, .28))     # nang chieu tu duoi
den_mt((-.7, -.35, .7), 1.6, (.5, .6, 1))       # troi lanh tren cao
den_mt((.8, .7, .25), 6, (1, .46, .16))         # vien sang nguoc
den_mt((-.9, .55, -.1), 3.5, (1, .24, .35))
wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True
bg = wd.node_tree.nodes['Background']; bg.inputs[0].default_value = (.12, .05, .14, 1); bg.inputs[1].default_value = .9

S.render.engine = 'CYCLES'; S.cycles.samples = 48; S.cycles.use_denoising = True; S.cycles.max_bounces = 5
S.render.film_transparent = True; S.render.resolution_x, S.render.resolution_y = FW, FH
S.render.threads_mode = 'FIXED'; S.render.threads = max(1, (os.cpu_count() or 4) - 2)
S.view_settings.view_transform = 'Standard'

def khung(i):
    global pha
    k = i % SO; a = 2 * math.pi * k / SO; pha = a * (1 if i < SO else 2)
    dung()
    if i < SO: M = Matrix.Rotation(math.radians(5) * math.sin(a), 4, 'Y') @ Matrix.Rotation(math.radians(9) * math.sin(a + 1), 4, 'X')
    else: M = Matrix.Rotation(a, 4, Vector((.35, .25, 1)).normalized()) @ Matrix.Rotation(math.sin(a) * .9, 4, 'X')
    kite.matrix_world = Matrix.Translation(tam) @ M @ Matrix.Translation(-tam)
    S.render.filepath = os.path.join(OUT, f'k{i:02d}.png'); bpy.ops.render.render(write_still=True)

ds = [0, SO + 7] if THU else range(2 * SO)
for i in ds: khung(i)
if not THU:
    os.makedirs(DICH, exist_ok=True)
    tam_anh = Image.new('RGBA', (FW * 8, FH * 6))
    for i in range(2 * SO): tam_anh.paste(Image.open(os.path.join(OUT, f'k{i:02d}.png')), (i % 8 * FW, i // 8 * FH))
    tam_anh.save(os.path.join(DICH, 'dv_dieu.webp'), quality=82, method=6, alpha_quality=90)
