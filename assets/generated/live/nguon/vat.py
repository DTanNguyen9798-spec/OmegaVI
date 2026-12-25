# Dung vat chu de bon ban Casino Live (nen trong suot). Chay: python3 vat.py <thu-muc-ra> [ban...]
# Sau do ghep.py dat vat len nen mau rieng cua tung ban. Rong Ho dung lai dau rong, dau ho co san, khong dung o day.
import bpy, math, random, sys
from mathutils import Vector, Euler
from PIL import Image, ImageDraw, ImageFont

RA = sys.argv[1]; random.seed(7)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'

def mau(h):
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x < .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (1,)

def chat(ten, m, kim=0, nham=.35, phu=0, anh=None):
    M = bpy.data.materials.new(ten); M.use_nodes = True
    b = M.node_tree.nodes['Principled BSDF']; i = b.inputs
    i['Base Color'].default_value = mau(m); i['Metallic'].default_value = kim; i['Roughness'].default_value = nham; i['Coat Weight'].default_value = phu
    if anh:
        t = M.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(anh)
        M.node_tree.links.new(t.outputs['Color'], i['Base Color'])
    return M

def vat(o, M=None, bo=0, muot=True):
    if M: o.data.materials.clear(); o.data.materials.append(M)
    if bo:
        d = o.modifiers.new('bo', 'BEVEL'); d.width = bo; d.segments = 5; d.limit_method = 'ANGLE'
    if muot and o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
        o.data.set_sharp_from_angle(angle=math.radians(38))
    return o

def tru(r, h, vt, M, bo=.02, n=96, xoay=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=h, location=vt, rotation=xoay)
    return vat(bpy.context.object, M, bo)

def cau(r, vt, M, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=vt)
    o = bpy.context.object; o.scale = sc; return vat(o, M)

def vanh(R, r, vt, M, xoay=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=128, minor_segments=24, location=vt, rotation=xoay)
    return vat(bpy.context.object, M)

def luoi(ten, v, f, M, muot=False):
    me = bpy.data.meshes.new(ten); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new(ten, me); bpy.context.collection.objects.link(o); return vat(o, M, muot=muot)

def tien(ten, prof, M, n=128):
    """Khoi tron xoay: prof la danh sach (ban kinh, cao)."""
    v = []; f = []; k = len(prof)
    for i in range(n):
        a = 2 * math.pi * i / n
        v += [(r * math.cos(a), r * math.sin(a), z) for r, z in prof]
    for i in range(n):
        j = (i + 1) % n
        for p in range(k - 1): f.append((i * k + p, j * k + p, j * k + p + 1, i * k + p + 1))
    return luoi(ten, v, f, M, True)

def den(vt, cong, m, co=3):
    l = bpy.data.lights.new('d', 'AREA'); l.energy = cong; l.size = co; l.color = mau(m)[:3]
    o = bpy.data.objects.new('d', l); bpy.context.collection.objects.link(o); o.location = vt
    o.rotation_euler = (-Vector(vt)).to_track_quat('-Z', 'Y').to_euler()

def may_anh(cao, xa, tam, ong):
    c = bpy.data.cameras.new('c'); c.lens = ong
    o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    a = math.radians(cao); o.location = Vector(tam) + Vector((0, -math.cos(a) * xa, math.sin(a) * xa))
    o.rotation_euler = (Vector(tam) - o.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o

def moi_canh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 56; s.cycles.use_denoising = True
    s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = 900
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .3
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = mau('6a6272'); bg.inputs['Strength'].default_value = .85

def chu(t, co, vt, M, xoay=(0, 0, 0), day=.004):
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = co; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    c.font = bpy.data.fonts.load(FONT, check_existing=True); c.extrude = day
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); o.location = vt; o.rotation_euler = xoay
    c.materials.append(M); return o

# ---------- Roulette: banh xe mot so 0 nhin nghieng ----------
SO = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
def roulette():
    go = chat('go', '7a3014', nham=.18, phu=1); vang = chat('vang', 'f3c25a', kim=1, nham=.16)
    do = chat('do', 'd8101c', nham=.22, phu=.6); den_ = chat('den', '0c0c0f', nham=.22, phu=.6); la = chat('la', '10b05a', nham=.22, phu=.6)
    trang = chat('trang', 'fff4dc', nham=.3); nga = chat('nga', 'fffdf4', nham=.12, phu=1)
    tien('bau', [(2.62, -.1), (3.34, -.1), (3.42, .12), (3.38, .46), (3.2, .56), (2.98, .5), (2.66, .2), (2.55, .02)], go)
    vanh(3.37, .05, (0, 0, .48), vang); vanh(3.0, .045, (0, 0, .5), vang); vanh(2.6, .05, (0, 0, .1), vang)
    for i in range(8):
        a = i * math.pi / 4 + .2
        o = cau(.09, (2.83 * math.cos(a), 2.83 * math.sin(a), .38), vang, (.7, 1.6, .7)); o.rotation_euler.z = a
    def o_quat(i, r0, r1, z0, z1, M):
        d = 2 * math.pi / 37; a0 = -math.pi / 2 + (i - .5) * d; a1 = a0 + d * .97
        v = [(r * math.cos(a), r * math.sin(a), z) for r, z in ((r0, z0), (r1, z1)) for a in (a0, (a0 + a1) / 2, a1)]
        luoi('q', v, [(0, 3, 4, 1), (1, 4, 5, 2)], M)
    for i, n in enumerate(SO):
        M = la if n == 0 else (do if i % 2 else den_)
        o_quat(i, 1.95, 2.55, .24, .12, M); o_quat(i, 1.55, 1.95, .1, .14, M)
        a = -math.pi / 2 + i * 2 * math.pi / 37
        chu(str(n), .21, (2.27 * math.cos(a), 2.27 * math.sin(a), .21), trang, (0, 0, a + math.pi / 2))
        s = a - math.pi / 37
        luoi('ng', [(r * math.cos(s + e), r * math.sin(s + e), z) for r in (1.55, 1.95) for e, z in ((-.008, .1), (-.008, .24), (.008, .24), (.008, .1))],
             [(0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3)], vang)
    vanh(2.57, .025, (0, 0, .13), vang); vanh(1.95, .028, (0, 0, .24), vang); vanh(1.54, .045, (0, 0, .2), vang)
    tien('non', [(1.53, .16), (1.2, .34), (.7, .5), (.42, .56), (0, .58)], go)
    tien('tru', [(.5, .5), (.34, .66), (.16, .74), (.13, 1.15), (.24, 1.25), (.1, 1.38), (0, 1.4)], vang)
    cau(.14, (0, 0, 1.45), vang)
    for k in range(4):
        a = k * math.pi / 2 + .55
        tru(.055, 1.05, (.6 * math.cos(a), .6 * math.sin(a), 1.1), vang, xoay=(0, math.pi / 2, a))
        cau(.14, (1.14 * math.cos(a), 1.14 * math.sin(a), 1.1), vang)
    a = -1.02; cau(.18, (1.78 * math.cos(a), 1.78 * math.sin(a), .33), nga)
    den((-5, -4, 7), 950, 'fff1d6', 4); den((6, 1, 4), 600, '9dffd0', 3); den((0, 6, 3), 700, 'ffd08a', 3); den((2, -6, 2), 160, 'ffffff', 5)
    may_anh(40, 13.4, (0, 0, .25), 62)

# ---------- Baccarat: ba la bai xoe, huy hieu vang so 9, chong chip ----------
def anh_bai(so, chat_, do):
    W, H = 630, 880; im = Image.new('RGB', (W, H), '#fdf9f0'); d = ImageDraw.Draw(im)
    m = '#cc101c' if do else '#111118'
    d.rounded_rectangle((20, 20, W - 21, H - 21), 34, outline='#c9a552', width=8)
    d.text((100, 112), so, font=ImageFont.truetype(FONT, 150), fill=m, anchor='mm')
    d.text((100, 250), chat_, font=ImageFont.truetype(FONT, 128), fill=m, anchor='mm')
    d.text((W / 2 + 20, H / 2 - 20), chat_, font=ImageFont.truetype(FONT, 420), fill=m, anchor='mm')
    f = f'{RA}/_bai_{so}{ord(chat_)}.png'; im.save(f); return f

def la_bai(anh, vt, nghieng):
    w, h, r, t = 2.1, 2.94, .16, .035
    v = []
    for cx, cy, a0 in ((w/2 - r, h/2 - r, 0), (-w/2 + r, h/2 - r, 90), (-w/2 + r, -h/2 + r, 180), (w/2 - r, -h/2 + r, 270)):
        for i in range(9):
            a = math.radians(a0 + i * 90 / 8); v.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    n = len(v); P = [(x, y, t) for x, y in v] + [(x, y, 0) for x, y in v]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    o = luoi('la', P, f, chat('mep', 'f4ead2', nham=.4))
    o.data.materials.append(chat('matbai', 'ffffff', nham=.3, phu=.2, anh=anh))
    uv = o.data.uv_layers.new()
    for p in o.data.polygons:
        if p.index == 0: p.material_index = 1
        for li in p.loop_indices:
            co = o.data.vertices[o.data.loops[li].vertex_index].co; uv.data[li].uv = (co.x / w + .5, co.y / h + .5)
    o.location = vt; o.rotation_euler = (math.radians(90), math.radians(nghieng), 0)

def chip(x, y, z, m, lech=0):
    than = chat('c' + m, m, nham=.24, phu=.7); trang = chat('ct', 'f5efe0', nham=.3); vang = chat('cv', 'f3c25a', kim=1, nham=.18)
    tru(.66, .17, (x, y, z), than, .035)
    for k in range(6):
        a = lech + k * math.pi / 3
        luoi('k', [(r * math.cos(a + e) + x, r * math.sin(a + e) + y, z + h) for r in (.43, .667) for e, h in ((-.17, -.06), (-.17, .089), (.17, .089), (.17, -.06))],
             [(1, 5, 6, 2), (4, 5, 6, 7)], trang)
    vanh(.33, .016, (x, y, z + .09), vang)

def baccarat():
    ds = [('A', '♠', False, (-1.3, .3, 1.75), -21), ('8', '♦', True, (.0, .0, 2.1), -2), ('9', '♣', False, (1.3, -.3, 1.85), 18)]
    for so, c, do, vt, g in ds: la_bai(anh_bai(so, c, do), vt, g)
    vang = chat('hv', 'f5c04e', kim=1, nham=.2); tim = chat('tim', '43107a', nham=.15, phu=1); sang = chat('sang', 'ffe08a', kim=1, nham=.1)
    q = (math.pi / 2, 0, 0)
    tru(1.22, .24, (0, -1.0, .35), vang, .07, xoay=q); tru(.95, .06, (0, -1.13, .35), tim, .02, xoay=q)
    vanh(.97, .06, (0, -1.15, .35), sang, q); vanh(1.19, .045, (0, -1.12, .35), sang, q)
    for k in range(20):
        a = k * math.pi / 10; cau(.045, (1.085 * math.cos(a), -1.14, .35 + 1.085 * math.sin(a)), sang)
    chu('9', 1.35, (0, -1.19, .37), sang, q, .06)
    for x, y, m, n in ((-1.95, -.9, 'd8981f', 7), (-1.25, -1.7, 'b5122a', 3), (1.95, -1.0, '14121c', 6), (1.3, -1.8, '1a55c8', 2)):
        for i in range(n): chip(x + random.uniform(-.05, .05), y + random.uniform(-.05, .05), -1.0 + i * .178, m, random.random())
    den((-5, -6, 5), 750, 'fff3da', 4); den((6, -2, 4), 650, 'c77fff', 3); den((0, 4, 5), 800, 'ffe0a0', 3); den((0, -7, 0), 110, 'ffffff', 6)
    may_anh(14, 13.8, (0, -.5, 1.25), 66)

# ---------- Sicbo: ba xuc xac hong ngoc bay ----------
CHAM = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, -1), (-1, 1), (1, -1), (1, 1)], 5: [(-1, -1), (-1, 1), (1, -1), (1, 1), (0, 0)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}
def xuc_xac(vt, a, goc):
    ruby = chat('ruby', 'd4061e', nham=.08, phu=1); nga = chat('cham', 'fff4d0', nham=.2, phu=1); vang = chat('vx', 'ffcf66', kim=1, nham=.14)
    bpy.ops.mesh.primitive_cube_add(size=a); o = vat(bpy.context.object, ruby, a * .17); o.location = vt; o.rotation_euler = goc
    R = Euler(goc).to_matrix()
    for n, u, v, w in ((1, (1,0,0), (0,1,0), (0,0,1)), (2, (1,0,0), (0,0,1), (0,-1,0)), (3, (0,1,0), (0,0,1), (1,0,0)), (4, (0,-1,0), (0,0,1), (-1,0,0)), (5, (-1,0,0), (0,0,1), (0,1,0)), (6, (1,0,0), (0,-1,0), (0,0,-1))):
        u, v, w = Vector(u), Vector(v), Vector(w); qx = (R @ w.to_track_quat('Z', 'Y').to_matrix()).to_euler()
        for i, j in CHAM[n]:
            p = R @ (w * a * .5 + (u * i + v * j) * a * .235); r = a * (.15 if n == 1 else .085)
            d = cau(r, Vector(vt) + p - R @ w * r * .2, nga, (1, 1, .32)); d.rotation_euler = qx
            h = vanh(r, a * .014, Vector(vt) + p + R @ w * .004, vang); h.rotation_euler = qx

def sicbo():
    r = math.radians
    xuc_xac((-1.3, .6, .65), 1.95, (r(18), r(-20), r(32)))
    xuc_xac((1.4, .8, .25), 1.8, (r(-12), r(24), r(-38)))
    xuc_xac((.1, -.9, -1.05), 2.05, (r(8), r(12), r(24)))
    vang = chat('xu', 'ffc54a', kim=1, nham=.2)
    for x, y, z in ((-2.6, 0, -1.2), (2.55, -.5, 1.9), (-.3, 1, 2.45), (2.7, 0, -1.55), (-2.55, .8, 2.05), (-1.8, -1, -2.3), (1.9, 0, -2.4), (.9, 2, 1.8)):
        rot = (random.uniform(.5, 2.4), random.uniform(-.9, .9), 0)
        tru(.34, .09, (x, y, z), vang, .03, xoay=rot); vanh(.22, .025, (x, y, z), vang, rot)
    den((-5, -5, 5), 850, 'fff0e0', 3); den((6, -1, 0), 800, 'ff8a2a', 3); den((0, 5, 4), 900, 'ffd24a', 3); den((-4, -4, -4), 300, 'ff5a8a', 3)
    may_anh(20, 13, (0, 0, 0), 66)

# ---------- Xoc Dia: dia su, bon dong vi, bat son mai nhac len ----------
def xocdia():
    su = chat('su', 'fbf6ea', nham=.08, phu=1); lam = chat('lam', '1440b0', nham=.1, phu=1); vang = chat('vang', 'f3c25a', kim=1, nham=.16)
    do = chat('do', 'de121c', nham=.2, phu=.8); trang = chat('tr', 'fffaf0', nham=.2, phu=.8); son = chat('son', 'a80c18', nham=.08, phu=1)
    tien('dia', [(0, 0), (2.3, 0), (2.9, .28), (3.15, .46), (3.12, .55), (2.9, .46), (2.35, .18), (0, .18)], su)
    vanh(3.13, .045, (0, 0, .52), vang); vanh(2.62, .05, (0, 0, .34), lam); vanh(2.42, .02, (0, 0, .24), lam)
    for i in range(40):
        a = i * math.pi / 20
        o = cau(.1, (2.78 * math.cos(a), 2.78 * math.sin(a), .4), lam, (.45, 1, .25)); o.rotation_euler = (0, math.radians(-28), a)
    for x, y, M in ((-1.3, -.55, do), (.05, -1.5, trang), (1.35, -.6, do), (.15, .15, trang)):
        tru(.6, .22, (x, y, .31), M, .07); vanh(.43, .032, (x, y, .42), vang)
        bpy.ops.mesh.primitive_cube_add(size=.2, location=(x, y, .41), rotation=(0, 0, .6)); vat(bpy.context.object, vang, .02)
    goc = bpy.data.objects.new('goc', None); bpy.context.collection.objects.link(goc)
    cu = set(bpy.context.scene.objects)
    tien('bat', [(2.05, 0), (2.02, .5), (1.75, 1.05), (1.2, 1.45), (.62, 1.58), (.6, 1.84), (.45, 1.88), (.42, 1.66), (0, 1.68)], son)
    tien('long', [(2.0, .01), (1.9, .55), (1.3, 1.25), (0, 1.5)], chat('lg', '3a0508', nham=.3))
    for R, z in ((2.04, .04), (2.01, .42), (1.73, 1.08), (.61, 1.83)): vanh(R, .06, (0, 0, z), vang)
    for i in range(16):
        a = i * math.pi / 8
        o = cau(.13, (1.93 * math.cos(a), 1.93 * math.sin(a), .73), vang, (.35, .9, 1.25)); o.rotation_euler = (0, math.radians(-25), a)
    for o in set(bpy.context.scene.objects) - cu: o.parent = goc
    goc.location = (.55, 2.0, 1.95); goc.rotation_euler = (math.radians(-30), math.radians(13), 0); goc.scale = (.93,) * 3
    den((-5, -5, 7), 900, 'fff4de', 4); den((6, 0, 3), 550, '6fe8ff', 3); den((0, 6, 5), 800, 'ffd08a', 3); den((0, -6, 1), 140, 'ffffff', 5)
    may_anh(27, 16.5, (.1, .35, 1.45), 68)

for ten in sys.argv[2:] or ('roulette', 'baccarat', 'sicbo', 'xocdia'):
    moi_canh(); globals()[ten](); bpy.context.scene.render.filepath = f'{RA}/{ten}.png'
    bpy.ops.render.render(write_still=True); print('XONG', ten, flush=True)
