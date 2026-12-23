"""Ban Tai Xiu: 6 mat xuc xac nga, dia son mai, bat up, hai the cua. Nhin thang tu tren.

  python taixiu_ban.py [ten,ten...]      ghi thang webp vao ../taixiu/lop
  NHANH=.5 dung thu nho; LUONG=8 so luong CPU (mac dinh chua 2 nhan)
"""
import os, sys, math, tempfile, bpy, bmesh
from mathutils import Vector
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'taixiu', 'lop')
NHANH = float(os.environ.get('NHANH', '1'))
LUONG = int(os.environ.get('LUONG', str(max(1, (os.cpu_count() or 4) - 2))))


def moi():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = 96
    s.cycles.use_adaptive_sampling = True
    s.cycles.use_denoising = True
    s.render.threads_mode = 'FIXED'
    s.render.threads = LUONG
    s.render.film_transparent = True
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs[0].default_value = (.32, .25, .22, 1)
    bg.inputs[1].default_value = .6


def mat(ten, mau, kim=0, nham=.3, **them):
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*mau, 1)
    b.inputs['Metallic'].default_value = kim
    b.inputs['Roughness'].default_value = nham
    for k, v in them.items():
        b.inputs[k.replace('_', ' ')].default_value = v
    return m


def van(m, co=4.0, manh=.3, cao=.02):
    """San nhe tren be mat de khong bong nhu nhua."""
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = co
    n.inputs['Detail'].default_value = 9
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    bu = nt.nodes.new('ShaderNodeBump')
    bu.inputs['Strength'].default_value = manh
    bu.inputs['Distance'].default_value = cao
    nt.links.new(n.outputs['Fac'], bu.inputs['Height'])
    nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
    return m


def vat(ten, me, m=None):
    o = bpy.data.objects.new(ten, me)
    bpy.context.scene.collection.objects.link(o)
    if m:
        me.materials.append(m)
    return o


def muot(o):
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def tien(dang, m, n=160):
    """Tien tron theo bien dang [(r, z)]."""
    v = [(r * math.cos(i * 2 * math.pi / n), r * math.sin(i * 2 * math.pi / n), z) for r, z in dang for i in range(n)]
    f = [(q * n + i, q * n + (i + 1) % n, (q + 1) * n + (i + 1) % n, (q + 1) * n + i) for q in range(len(dang) - 1) for i in range(n)]
    me = bpy.data.meshes.new('t')
    me.from_pydata(v, [], f)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = muot(vat('t', me, m))
    sua = o.modifiers.new('e', 'EDGE_SPLIT')
    sua.split_angle = math.radians(40)
    return o


def vong(r, day, z, m):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=day, major_segments=192, minor_segments=16, location=(0, 0, z))
    o = bpy.context.object
    o.data.materials.append(m)
    return muot(o)


def hat(r, x, y, z, m, det=1.0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=(x, y, z))
    o = bpy.context.object
    o.scale.z = det
    o.data.materials.append(m)
    return muot(o)


def den(co, cong, mau, cho):
    l = bpy.data.lights.new('l', 'AREA')
    l.shape, l.size, l.energy, l.color = 'DISK', co, cong, mau
    o = bpy.data.objects.new('l', l)
    bpy.context.scene.collection.objects.link(o)
    o.location = cho
    o.rotation_euler = (-Vector(cho)).to_track_quat('-Z', 'Y').to_euler()


def may(rong, px):
    cd = bpy.data.cameras.new('c')
    cd.type, cd.ortho_scale = 'ORTHO', rong
    c = bpy.data.objects.new('c', cd)
    bpy.context.scene.collection.objects.link(c)
    c.location = (0, 0, 10)
    s = bpy.context.scene
    s.camera = c
    s.render.resolution_x = s.render.resolution_y = max(32, int(px * NHANH))


def chup(ten, chat=88):
    s = bpy.context.scene
    tam = os.path.join(tempfile.gettempdir(), f'tx_{ten}.png')
    s.render.filepath = tam
    bpy.ops.render.render(write_still=True)
    os.makedirs(OUT, exist_ok=True)
    Image.open(tam).convert('RGBA').save(os.path.join(OUT, ten + '.webp'), quality=chat, method=6)
    os.remove(tam)
    print('XONG', ten, os.path.getsize(os.path.join(OUT, ten + '.webp')) // 1024, 'KB', flush=True)


# ---------- mat xuc xac ----------
NUT = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)],
       5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}


def mat_xx(so):
    moi()
    nga = van(mat('nga', (.86, .80, .66), 0, .24, Coat_Weight=.7, Coat_Roughness=.06), 3.5, .25, .02)
    do = mat('do', (.42, .004, .008), 0, .16, Coat_Weight=1)
    dencc = mat('den', (.006, .005, .007), 0, .14, Coat_Weight=1)
    son = do if so in (1, 4) else dencc
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=.11, segments=10, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new('xx')
    bm.to_mesh(me)
    bm.free()
    khoi = muot(vat('xx', me, nga))
    for f in me.polygons:
        if f.area > .3:
            f.use_smooth = False  # mat phang giu phap tuyen thang sau khi khoet lo
    me.materials.append(son)
    # khoet lo: hop cau roi tru mot lan
    r = .2 if so == 1 else .11
    lom = bmesh.new()
    for x, y in NUT[so]:
        g = bmesh.ops.create_uvsphere(lom, u_segments=48, v_segments=24, radius=r)
        bmesh.ops.scale(lom, verts=g['verts'], vec=(1, 1, .62))
        bmesh.ops.translate(lom, verts=g['verts'], vec=(x * .235, y * .235, .5 + r * .13))
    for f in lom.faces:
        f.smooth = True
    lme = bpy.data.meshes.new('lo')
    lom.to_mesh(lme)
    lom.free()
    lme.materials.append(son)
    lo = vat('lo', lme)
    lo.hide_render = True
    b = khoi.modifiers.new('b', 'BOOLEAN')
    b.operation, b.object, b.solver, b.material_mode = 'DIFFERENCE', lo, 'EXACT', 'TRANSFER'
    may(.985, 256)
    den(1.0, 30, (1, .93, .82), (-1.7, 1.8, 2.2))
    den(2.5, 6, (.65, .76, 1), (2.2, -1.6, 1.4))
    den(.3, 4, (1, 1, 1), (-.7, .9, 1.6))
    chup(f'mat{so}', 90)


# ---------- dia ----------
def dia():
    moi()
    son = mat('son', (.006, .004, .005), 0, .2, Coat_Weight=.6, Coat_Roughness=.05)
    dong = van(mat('dong', (.62, .37, .13), 1, .28), 14, .5, .02)
    toi = van(mat('toi', (.16, .08, .025), 1, .42), 9, .6, .03)
    do = mat('do', (.1, .004, .008), 0, .18, Coat_Weight=1)
    # long dia lom, vanh dong hai gay
    tien([(0, 0), (1.2, 0), (2.2, .03), (2.52, .12), (2.62, .24)], son)
    tien([(2.62, .24), (2.66, .36), (2.74, .40), (2.82, .34), (2.85, .22)], dong)
    tien([(2.85, .22), (2.88, .16), (3.02, .18), (3.08, .12)], do)
    tien([(3.08, .12), (3.11, .28), (3.19, .32), (3.27, .24), (3.3, .05), (3.24, -.1), (0, -.1)], dong)
    # hoa tiet chim sau duoi long dia: vong mong, rang cua, tia giua (hinh trong dong tu ve)
    for r, d in ((2.42, .012), (2.2, .008), (1.55, .007), (.92, .01), (.8, .006)):
        vong(r, d, .045 if r > 2 else .012, toi)
    for i in range(72):
        a = i * math.pi / 36
        hat(.028, 2.31 * math.cos(a), 2.31 * math.sin(a), .045, toi, .5)
    for i in range(14):
        a = i * math.pi / 7
        me = bpy.data.meshes.new('tia')
        p = lambda r, g: (r * math.cos(a + g), r * math.sin(a + g), .008)
        me.from_pydata([p(.16, -.2), p(.74, 0), p(.16, .2)], [], [(0, 1, 2)])
        vat('tia', me, toi)
    for i in range(48):
        a = i * math.pi / 24
        hat(.04, 2.955 * math.cos(a), 2.955 * math.sin(a), .19, dong, .7)
    may(6.7, 720)
    den(3, 260, (1, .88, .68), (-4.2, 4.4, 5))
    den(5, 110, (.62, .74, 1), (5, -3.8, 2.8))
    den(.8, 60, (1, .96, .9), (-2.0, 3.0, 3.2))
    chup('dia')


# ---------- bat up (nhin tu tren) ----------
def bat():
    moi()
    men = van(mat('men', (.085, .002, .006), 0, .16, Coat_Weight=1, Coat_Roughness=.03), 5, .12, .02)
    dong = van(mat('dong', (.66, .40, .14), 1, .26), 14, .4, .02)
    than = [(0, 1.62), (.55, 1.6), (1.1, 1.5), (1.75, 1.26), (2.25, .92), (2.6, .5), (2.78, .1), (2.9, 0)]
    tien(than, men)
    tien([(2.86, .06), (2.99, .1), (3.06, .02), (3.0, -.08), (2.84, -.04)], dong)
    for r, z, d in ((2.55, .58, .028), (2.43, .73, .012), (1.12, 1.5, .022), (.98, 1.535, .01)):
        vong(r, d, z, dong)
    # cham dong quanh vai bat va hoa sen noi quanh num
    for i in range(40):
        a = i * math.pi / 20
        hat(.038, 2.49 * math.cos(a), 2.49 * math.sin(a), .66, dong, .7)
    for i in range(12):
        a = i * math.pi / 6
        o = hat(1, .74 * math.cos(a), .74 * math.sin(a), 1.575, dong)
        o.scale = (.2, .07, .03)
        o.rotation_euler = (0, math.radians(8), a)
    tien([(0, 2.2), (.18, 2.18), (.33, 2.06), (.36, 1.92), (.27, 1.8), (.2, 1.74), (.4, 1.66), (.48, 1.6), (.5, 1.52)], dong)
    may(6.2, 640)
    den(2.5, 300, (1, .88, .68), (-4.0, 4.2, 5.2))
    den(4, 190, (.55, .7, 1), (5, -3.6, 2.4))
    den(.6, 70, (1, .96, .9), (-1.6, 2.6, 4.2))
    chup('bat')


# ---------- the cua: tam son mai vat goc, vien kim loai ----------
def tam_vat(nua, goc, z0, z1, m, bev=.03):
    p = [(-nua + goc, -nua), (nua - goc, -nua), (nua, -nua + goc), (nua, nua - goc), (nua - goc, nua), (-nua + goc, nua), (-nua, nua - goc), (-nua, -nua + goc)]
    v = [(x, y, z) for z in (z0, z1) for x, y in p]
    f = [tuple(range(7, -1, -1)), tuple(range(8, 16))] + [(i, (i + 1) % 8, (i + 1) % 8 + 8, i + 8) for i in range(8)]
    me = bpy.data.meshes.new('p')
    me.from_pydata(v, [], f)
    o = vat('p', me, m)
    b = o.modifiers.new('b', 'BEVEL')
    b.width, b.segments = bev, 4
    return o


def the_cua(ten, son_mau, kl_mau, nham):
    moi()
    kl = van(mat('kl', kl_mau, 1, nham), 16, .4, .015)
    son = van(mat('son', son_mau, 0, .3, Coat_Weight=.35, Coat_Roughness=.12), 2.5, .15, .03)
    khe = mat('khe', (.004, .002, .002), 0, .5)
    tam_vat(1.0, .24, 0, .08, kl, .035)
    tam_vat(.925, .215, .08, .095, khe, .006)
    tam_vat(.895, .205, .095, .125, kl, .012)
    tam_vat(.868, .195, .125, .14, son, .008)
    for x in (-1, 1):
        for y in (-1, 1):
            hat(.035, x * .775, y * .775, .14, kl, .6)
    may(2.02, 360)
    den(1.5, 26, (1, .9, .72), (-1.8, 2.0, 2.0))
    den(2.5, 9, (.65, .76, 1), (2.2, -1.8, 1.4))
    chup(ten)


VIEC = {**{f'mat{i}': (lambda i=i: mat_xx(i)) for i in range(1, 7)}, 'dia': dia, 'bat': bat,
        'cuatai': lambda: the_cua('cuatai', (.075, .003, .006), (.70, .43, .15), .28),
        'cuaxiu': lambda: the_cua('cuaxiu', (.004, .012, .028), (.58, .62, .68), .24)}
if __name__ == '__main__':
    for ten in (sys.argv[1].split(',') if len(sys.argv) > 1 else VIEC):
        VIEC[ten]()
