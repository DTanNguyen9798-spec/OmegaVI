# Baccarat: bien ket qua (men xanh/do/luc vien vang, ngoc hai dau) va huy hieu diem Con/Cai.
# Chay tu thu muc goc: python assets/generated/nguon/baccarat_bien.py   (can bpy va Pillow)
# Ra assets/generated/baccarat/lop/{bien_p,bien_b,bien_t,diem_p,diem_b}.webp
import bpy, math, os, tempfile
from PIL import Image

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
RA = os.path.join(GOC, 'assets/generated/baccarat/lop')
MEN = {'p': (.008, .09, .42), 'b': (.42, .006, .012), 't': (.004, .22, .07)}


def mat(ten, mau, kim=0., nham=.3, phat=0.):
    m = bpy.data.materials.new(ten); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*mau, 1)
    b.inputs['Metallic'].default_value = kim
    b.inputs['Roughness'].default_value = nham
    if not kim:
        b.inputs['Coat Weight'].default_value = 1
        b.inputs['Coat Roughness'].default_value = .04
    if phat:
        b.inputs['Emission Color'].default_value = (*mau, 1)
        b.inputs['Emission Strength'].default_value = phat
    return m


def tam(diem, z, day, vat, m):
    """Tam dac tu duong vien 2D, bo canh vat."""
    n = len(diem)
    v = [(x, y, z) for x, y in diem] + [(x, y, z + day) for x, y in diem]
    f = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    f += [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f)
    o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(m)
    b = o.modifiers.new('v', 'BEVEL'); b.width = vat; b.segments = 4; b.limit_method = 'ANGLE'
    for p in me.polygons: p.use_smooth = True
    return o


def luc_giac(w, h, mui):
    # hai dau nhon hoi cong vao, giong bien ten song bai
    return [(-w, 0), (-w + mui * .55, h * .42), (-w + mui, h), (w - mui, h), (w - mui * .55, h * .42), (w, 0),
            (w - mui * .55, -h * .42), (w - mui, -h), (-w + mui, -h), (-w + mui * .55, -h * .42)]


def tron(r, n=72):
    return [(r * math.cos(i * 2 * math.pi / n), r * math.sin(i * 2 * math.pi / n)) for i in range(n)]


def ngoc(x, y, r, m, vang):
    tam([(x + px, y + py) for px, py in tron(r * 1.35, 4)], .3, .14, .04, vang)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r * .72, location=(x, y, .46))
    o = bpy.context.object; o.scale.z = .6; o.data.materials.append(m)


def canh(rong, cao, px):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.samples = 64; s.cycles.use_denoising = True
    s.render.film_transparent = True
    s.render.threads_mode = 'FIXED'; s.render.threads = max(1, (os.cpu_count() or 4) - 2)
    s.render.resolution_x, s.render.resolution_y = px
    s.view_settings.view_transform = 'Standard'
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = rong
    c = bpy.data.objects.new('c', cam); s.collection.objects.link(c); c.location = (0, 0, 10); s.camera = c
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.16, .11, .07, 1)
    for vt, nang, co, mau in (((-4, 4, 4), 380, 2.5, (1, .92, .78)), ((5, 1, 3), 170, 1.2, (1, .75, .45)), ((0, -4, 2.5), 90, 3, (.7, .75, 1))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = nang; l.size = co; l.color = mau
        o = bpy.data.objects.new('l', l); s.collection.objects.link(o); o.location = vt
        o.rotation_euler = (-o.location).to_track_quat('-Z', 'Y').to_euler()
    return s


def xuat(ten, q=88):
    tmp = os.path.join(tempfile.gettempdir(), ten + '.png')
    bpy.context.scene.render.filepath = tmp
    bpy.ops.render.render(write_still=True)
    p = os.path.join(RA, ten + '.webp')
    Image.open(tmp).save(p, 'WEBP', quality=q, method=6)
    os.remove(tmp)
    print(ten, os.path.getsize(p))


for k, mau in MEN.items():
    canh(10.3, 2.1, (720, 147))
    vang = mat('vang', (1, .66, .24), 1, .24)
    sang = mat('sang', (1, .82, .45), 1, .12)
    tam(luc_giac(4.95, .93, 1.1), 0, .2, .09, vang)
    tam(luc_giac(4.66, .77, 1.0), .18, .08, .03, mat('toi', (.035, .012, .006), .6, .35))
    tam(luc_giac(4.52, .69, .95), .22, .12, .025, sang)
    tam(luc_giac(4.4, .61, .9), .3, .08, .03, mat('men', mau, 0, .22))
    for d in (-1, 1):
        ngoc(d * 4.3, 0, .2, mat('ngoc' + str(d), tuple(min(1, c * 2.2 + .03) for c in mau), 0, .03, .25), sang)
    xuat('bien_' + k)

for k in ('p', 'b'):
    canh(2.1, 2.1, (160, 160))
    vang = mat('vang', (1, .66, .24), 1, .22)
    tam(tron(1), 0, .2, .09, vang)
    tam(tron(.84), .18, .08, .03, mat('toi', (.035, .012, .006), .6, .35))
    tam(tron(.77), .22, .1, .025, mat('sang', (1, .82, .45), 1, .12))
    tam(tron(.69), .28, .08, .03, mat('men', MEN[k], 0, .22))
    for i in range(16):
        a = i * math.pi / 8
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.045, location=(.915 * math.cos(a), .915 * math.sin(a), .21))
        bpy.context.object.data.materials.append(vang)
    xuat('diem_' + k)
