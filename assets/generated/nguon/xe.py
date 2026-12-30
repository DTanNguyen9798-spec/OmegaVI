# Muc tieu cua hai tro ban may bay (khongchien) va xe tang (thietgiap): dung 3D tu ma, nhin tu tren xuong, mui quay sang phai.
# Hinh va ten tu lam, khong phu hieu nuoc nao, khong chep mau cua hang hay tro khac, khong co nguoi.
#   nice python3 xe.py <thu muc tam> [muc|sung|o|het] [id,id...]     can bpy, numpy, pillow. LUONG=2 MAU=20 mac dinh
# muc: <vung>/lop/<id>.webp (dai khung xich, banh lan: 8 khung, 4 cot), <id>b.webp (bong), <id>t.webp (thap phao, ve xoay luc choi); ghi xe.json
# sung: bansung(nho)/lop/<vung>_s0-7, _b0-1, _d0-7      o: hinh o sanh
# Canh quat, khoi, lua dong co, bui xich khong nam trong anh: g/luoi.js ve luc choi (luXeVe) cho quay nhanh that.
import bpy, bmesh, math, os, sys, json, random
from mathutils import Vector
from PIL import Image, ImageFilter

N = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(N)
T = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else '/tmp/xe'
VIEC = sys.argv[2] if len(sys.argv) > 2 else 'het'
CHON = sys.argv[3].split(',') if len(sys.argv) > 3 else None
LUONG, MAU = int(os.environ.get('LUONG', 2)), int(os.environ.get('MAU', 20))
KHUNG_XE, COT = 8, 4
PI = math.pi

def canh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = MAU; S.cycles.use_denoising = True
    S.render.threads_mode = 'FIXED'; S.render.threads = LUONG; S.render.film_transparent = True
    S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .35
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.30, .38, .55, 1); bg.inputs[1].default_value = .75
    def den(ten, goc, manh, mau, mem):
        l = bpy.data.lights.new(ten, 'SUN'); l.energy = manh; l.color = mau; l.angle = mem
        o = bpy.data.objects.new(ten, l); S.collection.objects.link(o); o.rotation_euler = goc
    den('nang', (math.radians(-38), math.radians(26), 0), 4.4, (1, .93, .82), .12)
    den('vien', (math.radians(52), math.radians(-30), 0), 2.4, (.55, .72, 1), .3)
    den('dinh', (0, math.radians(-12), 0), .9, (1, 1, 1), 1.2)
    M.clear()
    return S

# ---------- vat lieu ----------
M = {}
def lin(h):
    return tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4))
def vl(mau, metal=.55, rough=.42, tam=0, ban=.35, sang=0):
    k = (mau, metal, rough, tam, ban, sang)
    if k in M: return M[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; L = nt.links.new
    b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); c = lin(mau)
    b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    b.inputs['Base Color'].default_value = (*c, 1)
    if sang:
        b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = sang
    elif ban:
        pos = nt.nodes.new('ShaderNodeNewGeometry').outputs['Position']
        no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 7; no.inputs['Detail'].default_value = 9; L(pos, no.inputs['Vector'])
        rp = nt.nodes.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements
        e[0].position = .36; e[0].color = (*[v * (1 - ban) for v in c], 1); e[1].position = .68; e[1].color = (*[min(1, v * (1 + ban * .7)) for v in c], 1)
        L(no.outputs[0], rp.inputs[0]); ra = rp.outputs[0]
        if tam:  # duong ghep tam vo: ke chim toi theo toa do the gioi
            br = nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = tam * .34; br.inputs['Mortar Size'].default_value = .004; br.inputs['Brick Width'].default_value = .83; br.inputs['Row Height'].default_value = .41
            br.inputs['Color1'].default_value = (1, 1, 1, 1); br.inputs['Color2'].default_value = (.9, .9, .9, 1); br.inputs['Mortar'].default_value = (.5, .5, .5, 1)
            L(pos, br.inputs['Vector'])
            mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
            L(ra, mx.inputs[6]); L(br.outputs['Color'], mx.inputs[7]); ra = mx.outputs[2]
        L(ra, b.inputs['Base Color'])
        r2 = nt.nodes.new('ShaderNodeMapRange'); r2.inputs[3].default_value = rough * .7; r2.inputs[4].default_value = min(1, rough * 1.5)
        L(no.outputs[0], r2.inputs[0]); L(r2.outputs[0], b.inputs['Roughness'])
    M[k] = m; return m

THEP = lambda: vl('7d8894', .9, .3, 0, .25)
DEN = lambda: vl('181b1f', .4, .55)
KINH = lambda: vl('103048', .9, .08, 0, 0)
CAOSU = lambda: vl('121213', 0, .75)
DONG = lambda: vl('c89a36', 1, .3)
DO = lambda: vl('ff2a10', 0, .4, 0, 0, 3)
XANH = lambda: vl('28ff90', 0, .4, 0, 0, 2.5)
CAM = lambda: vl('ffb030', 0, .4, 0, 0, 2.5)

# ---------- khoi co ban ----------
def moi(me, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=0):
    o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    me.materials.append(m)
    if bev:
        x = o.modifiers.new('b', 'BEVEL'); x.width = bev; x.segments = 2; x.limit_method = 'ANGLE'
    return o
def tu_bm(bm, m, smooth=False, **k):
    me = bpy.data.meshes.new('me'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return moi(me, m, **k)
def hop(x, y, z, sx, sy, sz, m, bev=.008, rz=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    return tu_bm(bm, m, loc=(x, y, z), rot=(0, 0, rz), bev=min(bev, min(sx, sy, sz) * .4))
def tru(x, y, z, r, h, m, truc='z', n=24, bev=.005, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
    rot = {'z': (0, 0, 0), 'x': (0, PI / 2, 0), 'y': (PI / 2, 0, 0)}[truc]
    return tu_bm(bm, m, loc=(x, y, z), rot=rot, bev=min(bev, r * .3, h * .3))
def cau(x, y, z, sx, sy, sz, m):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1); bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    return tu_bm(bm, m, True, loc=(x, y, z))
def than(sec, m, n=24, y=0):  # sec: [(x, ry, rz, z)] tu duoi toi mui
    bm = bmesh.new(); vong = []
    for x, ry, rz, z in sec:
        vong.append([bm.verts.new((x, y + math.cos(i * 2 * PI / n) * ry, z + math.sin(i * 2 * PI / n) * rz)) for i in range(n)])
    for a, b in zip(vong, vong[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(vong[0]); bm.faces.new(vong[-1])
    return tu_bm(bm, m, True)
def tam(pts, z, day, m, bev=.01, guong=False, dh=0):  # da giac day; guong: them ban doi xung qua truc x; dh: do nghieng dihedral theo |y|
    for dau in ((1, -1) if guong else (1,)):
        bm = bmesh.new()
        duoi = [bm.verts.new((x, y * dau, z - day / 2 + abs(y) * dh)) for x, y in pts]
        tren = [bm.verts.new((x, y * dau, z + day / 2 + abs(y) * dh)) for x, y in pts]
        n = len(pts)
        bm.faces.new(duoi); bm.faces.new(tren)
        for i in range(n): bm.faces.new((duoi[i], duoi[(i + 1) % n], tren[(i + 1) % n], tren[i]))
        tu_bm(bm, m, bev=min(bev, day * .45))
def dinh(x0, y0, x1, y1, z, n, m=None, r=.006):
    for i in range(n):
        t = i / max(1, n - 1); cau(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z, r, r, r * .7, m or THEP())
def ong(x, y, z, dai, r, m, mieng=True):  # nong sung nam doc truc x, mieng o phia +x
    tru(x + dai / 2, y, z, r, dai, m, 'x', 16)
    if mieng:
        tru(x + dai - r, y, z, r * 1.55, r * 2.6, DEN(), 'x', 16); tru(x + dai + r * .35, y, z, r * .7, r * .2, vl('000000', 0, 1, 0, 0), 'x', 12)

# ---------- may bay ----------
def dong_co(x, y, z, r, dai, m):  # oc dong co canh quat, mui o +x
    than([(x - dai, r * .5, r * .5, z), (x - dai * .6, r * .92, r * .92, z), (x - r * .2, r, r, z), (x, r * .86, r * .86, z)], m, 20, y)
    tru(x + r * .1, y, z, r * .88, r * .25, DEN(), 'x', 20); than([(x, r * .4, r * .4, z), (x + r * .7, r * .1, r * .1, z)], THEP(), 16, y)
    tru(x - r * .55, y, z, r * 1.03, r * .12, DONG(), 'x', 20)
def phan_luc(x, y, z, r, dai, m):  # dong co phan luc, mieng xa o phia -x
    than([(x - dai, r * .8, r * .8, z), (x - dai * .55, r, r, z), (x, r * .9, r * .9, z)], m, 20, y)
    tru(x + r * .05, y, z, r * .66, r * .2, DEN(), 'x', 18); tru(x - dai - r * .1, y, z, r * .7, r * .3, vl('4a3624', 1, .35), 'x', 18)
    tru(x - dai - r * .26, y, z, r * .48, r * .05, CAM(), 'x', 16)
def buong_lai(x, z, sx, sy, sz, m_khung):
    cau(x, 0, z, sx, sy, sz, KINH())
    for k in (-.45, .15, .6): tru(x + sx * k, 0, z, sy * math.sqrt(1 - k * k) * 1.04, sx * .06, m_khung, 'x', 20)
def den_canh(x, y, z, r=.012):
    cau(x, y, z, r, r, r, DO()); cau(x, -y, z, r, r, r, XANH())

def mb_bdrone():  # khong nguoi lai canh bay
    s = vl('77818c', .7, .34, 9); v = vl('e07a20', .5, .4)
    tam([(.42, 0), (.06, .17), (-.2, .56), (-.36, .6), (-.26, .22), (-.42, .08), (-.36, 0)], 0, .05, s, .016, True)
    than([(-.42, .05, .04, .02), (-.2, .1, .07, .03), (.2, .09, .065, .02), (.48, .012, .012, 0)], s)
    cau(.3, 0, .075, .085, .045, .035, KINH()); cau(.44, 0, -.03, .05, .05, .05, DEN()); cau(.475, 0, -.03, .022, .022, .022, DO())
    tam([(-.14, .25), (-.24, .5), (-.3, .5), (-.24, .25)], .033, .008, v, .002, True)
    for y in (-.2, .2): tam([(-.22, y - .006), (-.4, y - .006), (-.4, y + .006), (-.3, y + .006)], .09, .12, s, .004)
    tru(-.45, 0, .02, .035, .05, THEP(), 'x'); den_canh(-.29, .58, .04)
    return {'q': [[-49, 0, 17, 2]]}
def mb_btuan():  # tuan tra canh quat mot dong co, canh thang
    s = vl('d8d0bc', .45, .34, 8); v = vl('24508a', .5, .32, 8)
    than([(-.48, .02, .025, .03), (-.3, .05, .06, .02), (0, .095, .1, 0), (.25, .105, .105, 0), (.4, .09, .09, 0)], s)
    dong_co(.45, 0, 0, .085, .12, v)
    tam([(.2, 0), (.17, .66), (.11, .72), (.01, .7), (-.02, .1), (-.04, 0)], .06, .035, s, .012, True)
    tam([(.19, .44), (.17, .66), (.11, .72), (.01, .7), (.0, .44)], .062, .037, v, .008, True)
    tam([(-.34, 0), (-.37, .26), (-.46, .27), (-.47, 0)], .03, .022, s, .007, True)
    tam([(-.3, -.008), (-.47, -.008), (-.49, .008), (-.38, .008)], .11, .13, v, .004)
    buong_lai(.08, .09, .15, .065, .06, THEP()); den_canh(.07, .71, .08)
    for y in (-.3, .3): ong(.14, y, .05, .12, .008, DEN(), False)
    return {'q': [[53, 0, 24, 3]]}
def mb_btruc():  # truc thang nhe, than tron, duoi ong
    s = vl('a82c1c', .55, .28, 7); x = vl('e0d8c0', .5, .32)
    than([(-.1, .06, .06, .02), (.0, .14, .14, 0), (.22, .17, .16, 0), (.38, .13, .125, -.01), (.47, .04, .045, -.02)], s)
    cau(.3, 0, .06, .16, .125, .11, KINH())
    for y in (-.06, .06): tam([(.2, y - .006), (.45, y * .3 - .006), (.45, y * .3 + .006), (.2, y + .006)], .165, .012, x, .003)
    than([(-.52, .016, .016, .06), (-.08, .045, .045, .04)], x)
    tam([(-.4, 0), (-.44, .13), (-.5, .13), (-.5, 0)], .06, .016, s, .005, True)
    tam([(-.46, -.008), (-.54, -.008), (-.56, .008), (-.5, .008)], .11, .11, s, .004)
    for y in (-.2, .2):
        tru(.1, y, -.14, .016, .52, THEP(), 'x')
        for xx in (-.02, .22): tam([(xx - .012, y * .4), (xx + .012, y * .4), (xx + .012, y), (xx - .012, y)], -.11, .016, THEP())
    tru(.07, 0, .19, .045, .06, DEN()); tru(.07, 0, .23, .022, .05, THEP()); den_canh(-.44, .13, .07)
    return {'q': [[7, 0, 56, 3], [-52, 6, 11, 2]]}
def mb_bcanh():  # tiem kich canh quat
    s = vl('56724a', .6, .32, 9); v = vl('ecb82c', .7, .28); d = vl('a8c0ca', .6, .33, 9)
    than([(-.49, .012, .02, .03), (-.3, .055, .065, .02), (-.05, .09, .1, 0), (.22, .095, .095, 0), (.36, .085, .085, 0)], s)
    dong_co(.45, 0, 0, .09, .16, v)
    tam([(.24, .05), (.12, .36), (.02, .6), (-.07, .63), (-.1, .5), (-.09, .05)], .0, .04, s, .014, True, .06)
    tam([(.1, .4), (.02, .6), (-.07, .63), (-.1, .5), (-.09, .4)], .001, .042, v, .008, True, .06)
    tam([(-.3, 0), (-.37, .24), (-.45, .26), (-.46, 0)], .03, .022, s, .008, True)
    tam([(-.27, -.009), (-.48, -.009), (-.5, .009), (-.4, .009)], .11, .13, s, .004)
    buong_lai(.03, .085, .15, .058, .065, s)
    tam([(.26, -.03), (.36, -.03), (.36, .03), (.26, .03)], .095, .01, d, .002)
    for y in (.19, .27, .35): ong(.08, y, .02, .16, .009, DEN(), False); ong(.08, -y, .02, .16, .009, DEN(), False)
    den_canh(-.05, .62, .045)
    return {'q': [[55, 0, 27, 4]]}
def mb_bthuy():  # thuy phi co thuyen bay hai dong co
    s = vl('e8e4d4', .5, .3, 7); x = vl('187a86', .6, .3, 7); v = vl('cc3422', .5, .33)
    than([(-.5, .012, .03, .06), (-.3, .055, .065, .02), (-.05, .1, .1, -.02), (.25, .12, .11, -.02), (.42, .085, .08, 0), (.52, .012, .02, .02)], s)
    tam([(.44, 0), (.25, .075), (-.15, .06), (-.3, 0)], .082, .012, x, .004, True)
    tam([(.14, 0), (.1, .7), (.05, .78), (-.06, .76), (-.1, 0)], .15, .04, s, .014, True)
    tam([(.105, .6), (.1, .7), (.05, .78), (-.06, .76), (-.062, .6)], .152, .042, v, .008, True)
    for y in (-.24, .24): dong_co(.24, y, .16, .06, .24, x)
    for y in (-.56, .56):
        than([(-.1, .012, .012, .02), (.0, .04, .035, .02), (.1, .006, .006, .025)], x, 16, y)
        tru(.02, y, .085, .01, .13, THEP())
    tam([(-.34, 0), (-.39, .25), (-.47, .26), (-.49, 0)], .12, .022, s, .008, True)
    tam([(-.3, -.01), (-.48, -.01), (-.52, .01), (-.4, .01)], .14, .16, x, .004)
    buong_lai(.3, .075, .1, .07, .055, s); tru(.0, 0, .12, .04, .06, s); den_canh(-.01, .775, .17)
    return {'q': [[30, 24, 17, 3], [30, -24, 17, 3]]}
def mb_bphan():  # tiem kich phan luc canh tam giac, hai duoi
    s = vl('6c8096', .85, .25, 10); d = vl('3a4654', .8, .28, 12); v = vl('de4422', .6, .3)
    than([(-.44, .055, .045, 0), (-.15, .085, .07, 0), (.15, .065, .065, .005), (.34, .045, .048, .005), (.55, .004, .004, 0)], s)
    tam([(.2, .05), (-.06, .17), (-.3, .44), (-.42, .45), (-.36, .14), (-.42, .08), (-.4, 0), (.2, 0)], -.005, .032, s, .012, True)
    tam([(.34, .025), (.24, .14), (.18, .15), (.17, .03)], .015, .016, d, .005, True)
    tam([(-.22, .28), (-.33, .43), (-.39, .44), (-.32, .28)], .016, .006, v, .002, True)
    for y in (-.1, .1):
        phan_luc(.05, y, -.005, .052, .48, d)
        tam([(-.24, y - .008), (-.46, y * 1.3 - .008), (-.5, y * 1.3 + .008), (-.38, y + .008)], .09, .13, s, .004)
    buong_lai(.24, .06, .12, .042, .045, d)
    for y in (-.3, .3):
        than([(-.34, .008, .008, -.05), (-.3, .022, .022, -.05), (-.08, .022, .022, -.05), (-.03, .003, .003, -.05)], THEP(), 12, y)
    den_canh(-.36, .445, .02)
    return {'l': [[-57, 10, 5], [-57, -10, 5]]}
def mb_bvutrang():  # truc thang vu trang hai cum hoa tien
    s = vl('526238', .6, .33, 9); d = vl('2f3628', .6, .38); v = vl('e0ac24', .7, .28)
    than([(-.14, .06, .065, .03), (0, .12, .13, 0), (.22, .11, .12, 0), (.4, .075, .085, -.01), (.5, .02, .03, -.02)], s)
    for xx, zz in ((.34, .085), (.17, .125)): buong_lai(xx, zz, .11, .062, .055, d)
    than([(-.52, .018, .02, .07), (-.12, .055, .055, .04)], s)
    for y in (-.1, .1): phan_luc(.08, y, .1, .045, .24, d)
    tam([(.1, .08), (.07, .4), (-.04, .4), (-.06, .08)], .0, .03, s, .01, True)
    for y in (-.34, -.22, .22, .34):
        tru(.04, y, -.04, .045, .22, d, 'x', 16); tru(.155, y, -.04, .032, .012, v, 'x', 16)
        for i in range(6): tru(.165, y + math.cos(i * 1.047) * .022, -.04 + math.sin(i * 1.047) * .022, .008, .008, DEN(), 'x', 8)
    ong(.42, 0, -.11, .16, .012, DEN()); cau(.44, 0, -.09, .04, .04, .035, d)
    tam([(-.36, 0), (-.42, .17), (-.49, .17), (-.48, 0)], .07, .018, s, .006, True)
    tam([(-.44, -.009), (-.54, -.009), (-.58, .009), (-.5, .009)], .14, .15, v, .004)
    tru(.02, 0, .17, .045, .07, d); tru(.02, 0, .22, .022, .05, THEP()); cau(.02, 0, .25, .03, .03, .022, v); den_canh(.0, .405, .01)
    return {'q': [[2, 0, 62, 5], [-55, 7, 13, 3]]}
def mb_bvantai():  # van tai bon dong co
    s = vl('8c929a', .7, .32, 7); d = vl('585f68', .7, .34, 9); v = vl('e8b42c', .7, .28)
    than([(-.5, .015, .03, .07), (-.34, .05, .065, .04), (-.14, .1, .11, 0), (.3, .1, .11, 0), (.43, .075, .085, -.01), (.5, .02, .025, -.02)], s)
    tam([(.14, 0), (.07, .42), (-.01, .72), (-.09, .72), (-.11, .4), (-.12, 0)], .11, .042, s, .014, True)
    tam([(.0, .66), (-.01, .72), (-.09, .72), (-.092, .66)], .112, .044, v, .006, True)
    q = []
    for y in (-.47, -.25, .25, .47):
        xx = .19 - abs(y) * .17; dong_co(xx, y, .08, .048, .22, d); q.append([round((xx + .05) * 100), round(y * 100), 13, 4])
    tam([(-.32, 0), (-.4, .32), (-.48, .33), (-.49, 0)], .09, .025, s, .008, True)
    tam([(-.24, -.012), (-.47, -.012), (-.52, .012), (-.4, .012)], .18, .2, s, .004)
    buong_lai(.37, .065, .07, .068, .045, s)
    for i in range(7): cau(.24 - i * .055, .092, .055, .012, .008, .012, KINH()); cau(.24 - i * .055, -.092, .055, .012, .008, .012, KINH())
    hop(.02, 0, .12, .24, .05, .015, d); dinh(-.1, .03, .14, .03, .13, 9); dinh(-.1, -.03, .14, -.03, .13, 9); den_canh(-.05, .72, .12)
    return {'q': q}
def mb_bkhicau():  # khi cau boc thep
    s = vl('a07a44', .85, .3, 6); d = vl('3a2e20', .7, .42); v = vl('f4c850', 1, .23)
    R = .2
    than([(-.5, .02, .02, 0), (-.4, R * .5, R * .5, 0), (-.22, R * .86, R * .86, 0), (.02, R, R, 0), (.24, R * .93, R * .93, 0), (.4, R * .65, R * .65, 0), (.5, .03, .03, 0)], s, 36)
    for xx, k in ((-.4, .5), (-.22, .86), (.02, 1), (.24, .93), (.4, .65)): tru(xx, 0, 0, R * k * 1.015, .014, v, 'x', 36, .003)
    for a in (-1.1, -.45, .45, 1.1):
        for i in range(30):
            x = -.42 + i * .03; k = math.sqrt(max(0, 1 - (x / .52) ** 2)); cau(x, math.sin(a) * R * k * 1.01, math.cos(a) * R * k * 1.01, .006, .006, .006, DONG())
    tam([(-.28, .1), (-.4, .34), (-.5, .34), (-.46, .08)], 0, .02, d, .006, True)
    tam([(-.26, -.01), (-.48, -.01), (-.52, .01), (-.4, .01)], .2, .18, d, .004)
    hop(.04, 0, .21, .3, .05, .03, d); tru(.14, 0, .235, .035, .035, v); ong(.14, 0, .25, .15, .01, DEN()); tru(-.06, 0, .235, .028, .03, d)
    for y in (-.3, .3):
        hop(.0, y * .72, -.02, .06, .16, .02, d); dong_co(.05, y, -.02, .045, .16, d)
    den_canh(-.45, .33, .01)
    return {'q': [[10, 30, 13, 3], [10, -30, 13, 3]], 's': [[-30, 0]]}
def mb_btang():  # phan luc tang hinh mui ten
    s = vl('384050', .85, .26, 7, .4); d = vl('1c2028', .8, .32, 11); v = vl('9a4af0', .8, .28, 0, .2)
    tam([(.5, 0), (.02, .26), (-.24, .62), (-.34, .6), (-.26, .34), (-.42, .24), (-.33, .12), (-.46, 0)], 0, .055, s, .03, True)
    tam([(.44, 0), (.0, .11), (-.34, .07), (-.4, 0)], .045, .045, s, .03, True)
    tam([(.0, .24), (-.22, .57), (-.29, .57), (-.06, .24)], .03, .004, v, .001, True)
    buong_lai(.19, .065, .12, .042, .032, d)
    for y in (-.095, .095):
        hop(-.02, y, .06, .15, .07, .035, d, .015); hop(.06, y, .065, .012, .06, .03, DEN())
        hop(-.34, y * 1.5, .02, .07, .07, .03, d); hop(-.38, y * 1.5, .03, .012, .06, .014, vl('ff6a20', 0, .4, 0, 0, 3))
    den_canh(-.3, .6, .03)
    return {'l': [[-40, 14, 6], [-40, -14, 6]]}
def mb_boanhtac():  # oanh tac co hang nang sau dong co
    s = vl('6a6250', .7, .33, 7); d = vl('3c3a32', .7, .37, 10); v = vl('d43a22', .55, .32)
    than([(-.5, .02, .03, .04), (-.34, .055, .065, .02), (-.1, .09, .1, 0), (.28, .095, .105, 0), (.42, .07, .08, 0), (.5, .02, .025, 0)], s)
    cau(.45, 0, .03, .055, .05, .045, KINH())
    tam([(.18, 0), (.05, .42), (-.1, .8), (-.19, .8), (-.14, .4), (-.14, 0)], .03, .05, s, .018, True)
    tam([(-.085, .73), (-.1, .8), (-.19, .8), (-.175, .73)], .032, .052, v, .008, True)
    q = []
    for y in (-.6, -.4, -.2, .2, .4, .6):
        xx = .2 - abs(y) * .34; dong_co(xx, y, .02, .045, .22, d); q.append([round((xx + .045) * 100), round(y * 100), 11, 4])
    tam([(-.33, 0), (-.42, .34), (-.5, .35), (-.49, 0)], .05, .026, s, .008, True)
    for y in (-.34, .34): tam([(-.37, y - .012), (-.5, y - .012), (-.53, y + .012), (-.43, y + .012)], .07, .15, v, .004)
    for xx in (.26, -.04, -.3):
        tru(xx, 0, .11 if xx > -.2 else .08, .038, .03, d); cau(xx, 0, .13 if xx > -.2 else .1, .028, .028, .022, KINH())
        for y in (-.012, .012): ong(xx - (.11 if xx < 0 else -.02), y, .125 if xx > -.2 else .095, .09, .005, DEN(), False)
    buong_lai(.34, .09, .07, .05, .04, s); den_canh(-.14, .8, .045)
    return {'q': q}
def mb_bphaodai():  # trum: phao dai bay hai than
    s = vl('59606c', .85, .27, 7); d = vl('323742', .8, .33, 10); v = vl('f0bc34', 1, .24); r = vl('b02a18', .6, .3, 7)
    for y in (-.24, .24):
        than([(-.5, .02, .03, .04), (-.32, .055, .065, .02), (-.05, .085, .095, 0), (.27, .085, .095, 0), (.4, .06, .065, 0), (.47, .02, .02, 0)], s, 22, y)
        cau(.41, y, .045, .05, .045, .038, KINH()); tru(.2, y, .1, .048, .03, v); cau(.2, y, .125, .034, .034, .028, d)
        for dy in (-.014, .014): ong(.22, y + dy, .12, .13, .006, DEN(), False)
        tam([(-.3, -.012 + y), (-.48, -.012 + y), (-.53, .012 + y), (-.42, .012 + y)], .14, .17, r, .004)
    tam([(.26, 0), (.14, .34), (-.06, .78), (-.17, .78), (-.14, .4), (-.17, 0)], .01, .058, s, .02, True)
    tam([(-.02, .7), (-.06, .78), (-.17, .78), (-.162, .7)], .012, .06, r, .008, True)
    tam([(.2, .06), (.13, .26), (.1, .26), (.17, .06)], .045, .008, v, .002, True)
    tam([(-.36, 0), (-.38, .3), (-.47, .3), (-.47, 0)], .06, .03, s, .008, True)
    than([(-.22, .03, .03, .06), (-.02, .11, .1, .05), (.18, .1, .095, .05), (.3, .03, .03, .04)], s, 24)
    cau(.22, 0, .12, .07, .055, .035, KINH()); tru(.0, 0, .155, .085, .035, v); cau(.0, 0, .175, .06, .06, .045, d)
    for dy in (-.025, .025): ong(.04, dy, .19, .2, .011, THEP())
    q = []
    for y in (-.62, -.46, -.1, .1, .46, .62):
        xx = .26 - abs(y) * .36; dong_co(xx, y, .03, .048, .2, d); q.append([round((xx + .05) * 100), round(y * 100), 11, 4])
    for y in (-.56, -.38, .38, .56):
        for i in range(2): than([(-.1, .006, .006, -.05), (-.07, .018, .018, -.05), (.1, .018, .018, -.05), (.14, .003, .003, -.05)], r, 10, y + i * .045)
    for y in (-.3, 0, .3): dinh(-.1, y - .05, -.1, y + .05, .05, 7)
    den_canh(-.12, .78, .03); cau(-.5, .24, .05, .012, .012, .012, CAM()); cau(-.5, -.24, .05, .012, .012, .012, CAM())
    return {'q': q}

# ---------- xe chien dau ----------
# pha: 0..1 la mot buoc mat xich (xich), mot gai lop (banh), mot khoang ta vet (tau): 8 khung noi vong lien mach
BUOC = .052
def xich(y, x0, x1, w, pha, z=.0):  # dai xich nhin tu tren: cac mat xich troi theo pha, hai dau cuon xuong
    d = BUOC; m = vl('3a3834', .85, .4)
    hop((x0 + x1) / 2, y, z + .03, x1 - x0, w * .92, .1, DEN())
    n = int((x1 - x0) / d) + 2
    for i in range(-1, n):
        x = x0 + (i + pha) * d
        if x < x0 - d * .4 or x > x1 + d * .4: continue
        cuon = max(0, (x0 + .04 - x), (x - (x1 - .04))) * 1.2
        hop(x, y, z + .09 - cuon, d * .68, w, .03, m, .006); hop(x, y, z + .11 - cuon, d * .2, w * .7, .012, THEP(), .002)
    for xx in (x0 + .03, x1 - .03):
        tru(xx, y, z + .01, .065, w * .96, m, 'y'); tru(xx, y + math.copysign(w * .5, y), z + .01, .035, .02, THEP(), 'y')
def banh(x, y, r, w, pha):  # banh lop co gai lan theo pha
    tru(x, y, r - .02, r, w, CAOSU(), 'y', 32, .016)
    for i in range(14):
        a = PI - (i + pha) * 2 * PI / 14
        if math.sin(a) < -.2: continue
        o = hop(x + math.cos(a) * r, y, r - .02 + math.sin(a) * r, .022, w * .9, .022, vl('232325', 0, .7)); o.rotation_euler = (0, -a, 0)
    k = math.copysign(1, y)
    tru(x, y + k * w * .51, r - .02, r * .55, .012, THEP(), 'y'); tru(x, y + k * w * .53, r - .02, r * .2, .02, DONG(), 'y')
def den_pha(x, y, z):
    for s in (-1, 1):
        tru(x, s * y, z, .022, .025, THEP(), 'x'); tru(x + .014, s * y, z, .016, .006, vl('fff2c0', 0, .3, 0, 0, 3), 'x')
def thung(x, y, z, sx, sy, sz, m, d):
    hop(x, y, z, sx, sy, sz, m, .012)
    for k in (-.3, .3): hop(x + sx * k, y, z + sz / 2, sx * .08, sy * 1.02, .012, d, .002)
def cua(x, y, z, r, m):
    tru(x, y, z, r, .022, m); tru(x, y, z + .014, r * .6, .012, DEN()); hop(x - r * .5, y, z + .025, r * .5, r * .12, .012, THEP())
    for i in range(8): cau(x + math.cos(i * .785) * r * .82, y + math.sin(i * .785) * r * .82, z + .012, .007, .007, .006, THEP())
def khe(x, y, z, sx, sy, n):
    hop(x, y, z, sx, sy, .012, DEN())
    for i in range(n): hop(x - sx / 2 + (i + .5) * sx / n, y, z + .012, sx / n * .45, sy * .92, .012, THEP(), .002)

def xe_btrinhsat(pha):  # xe trinh sat bon banh khung ong
    s = vl('b08a48', .6, .36, 9); d = vl('4c4030', .6, .42)
    for x in (-.3, .3):
        for y in (-.25, .25): banh(x, y, .15, .12, pha); hop(x, y * .6, .12, .06, .22, .04, d)
    tam([(.46, .09), (.3, .14), (-.36, .15), (-.46, .1), (-.46, -.1), (-.36, -.15), (.3, -.14), (.46, -.09)], .17, .09, s, .03)
    hop(-.08, 0, .23, .26, .22, .05, DEN())
    for y in (-.12, .12):
        tru(-.08, y, .33, .016, .44, THEP(), 'x'); tru(.14, y, .28, .016, .12, THEP()); tru(-.3, y, .28, .016, .12, THEP())
    for x in (.12, -.28): tru(x, 0, .33, .016, .26, THEP(), 'y')
    khe(-.34, 0, .23, .14, .16, 5); khe(.27, 0, .22, .14, .14, 4); den_pha(.45, .07, .2)
    cau(-.02, 0, .34, .05, .05, .025, d); ong(.0, 0, .37, .28, .012, DEN()); tru(-.42, .12, .38, .006, .3, THEP())
    return {'s': [[-48, 8]], 'bui': [[-44, 25], [-44, -25]]}
def xe_bjeep(pha):
    s = vl('66743c', .55, .38, 9); d = vl('3c442c', .5, .46); v = vl('8a7650', .2, .65)
    for x in (-.29, .31):
        for y in (-.24, .24): banh(x, y, .135, .11, pha)
        for y in (-.235, .235): hop(x, y, .27, .26, .14, .025, s, .02)
    hop(-.04, 0, .17, .86, .32, .12, s, .035); hop(.3, 0, .24, .28, .28, .05, s, .03); khe(.45, 0, .25, .03, .22, 5)
    hop(.13, 0, .3, .025, .34, .1, d); hop(.145, 0, .31, .01, .29, .07, KINH())
    hop(-.13, 0, .235, .46, .27, .012, d)
    for x, y in ((0, .08), (0, -.08), (-.22, .08), (-.22, -.08)): hop(x, y, .26, .11, .1, .04, v, .02); hop(x - .06, y, .29, .03, .1, .08, v, .012)
    tru(-.47, .08, .24, .09, .05, CAOSU(), 'x'); thung(-.4, -.1, .28, .08, .08, .08, s, d)
    tru(-.1, 0, .34, .016, .2, THEP()); ong(-.12, 0, .45, .34, .014, DEN()); hop(-.11, 0, .45, .09, .06, .04, DEN())
    den_pha(.46, .12, .2); tru(-.4, .17, .42, .005, .36, THEP())
    return {'s': [[-49, -10]], 'bui': [[-42, 24], [-42, -24]]}
def xe_btai(pha):  # xe tai quan nhu phu bat
    s = vl('72804a', .5, .42, 9); b = vl('988a64', .1, .8, 0, .45); d = vl('3a4228', .5, .46)
    for x in (-.34, -.12, .34):
        for y in (-.2, .2): banh(x, y, .11, .1, pha)
    hop(-.02, 0, .15, .96, .22, .08, d)
    hop(.33, 0, .3, .26, .36, .2, s, .06); hop(.465, 0, .34, .014, .3, .08, KINH()); hop(.3, 0, .41, .15, .28, .02, s); cua(.3, .07, .425, .05, s)
    hop(.48, 0, .2, .06, .38, .06, d, .02); den_pha(.5, .15, .24)
    than([(-.5, .17, .11, .33), (-.45, .2, .14, .33), (.13, .2, .14, .33), (.17, .17, .11, .33)], b, 24)
    for i in range(6):
        x = -.45 + i * .115; than([(x, .207, .145, .33), (x + .02, .207, .145, .33)], vl('6a5e42', .1, .75), 24)
    for y in (-.215, .215): thung(.12, y, .2, .12, .06, .08, s, d)
    return {'s': [[18, -22]], 'bui': [[-46, 20], [-46, -20]]}
def xe_bbanxich(pha):  # xe ban xich keo, mui banh lop duoi xich
    s = vl('c4a268', .55, .4, 8); d = vl('645240', .5, .45)
    for y in (-.21, .21): xich(y, -.46, .1, .13, pha); banh(.33, y, .12, .1, pha)
    hop(-.19, 0, .15, .54, .3, .1, s, .02); hop(.27, 0, .18, .34, .22, .11, s, .05); khe(.36, 0, .24, .1, .15, 5); den_pha(.45, .09, .19)
    hop(.07, 0, .25, .14, .3, .09, s, .03); hop(.145, 0, .28, .012, .24, .03, DEN())
    for y in (-.14, .14): hop(-.24, y, .24, .42, .025, .09, s)
    hop(-.45, 0, .24, .025, .3, .09, s); hop(-.22, 0, .21, .4, .26, .02, d)
    for i in range(4): thung(-.37 + i * .1, (-.06 if i % 2 else .05), .25, .08, .11, .07, d, THEP())
    tru(.0, 0, .34, .06, .04, d); ong(.0, 0, .38, .3, .013, DEN()); hop(.07, 0, .39, .015, .15, .08, s)
    return {'s': [[-48, 12]], 'bui': [[-46, 21], [-46, -21]]}
def xe_bbocthep(pha):  # boc thep tam banh
    s = vl('587052', .65, .36, 7); d = vl('343e30', .6, .42)
    for x in (-.34, -.12, .12, .34):
        for y in (-.235, .235): banh(x, y, .115, .11, pha)
    tam([(.52, .1), (.36, .2), (-.42, .2), (-.5, .15), (-.5, -.15), (-.42, -.2), (.36, -.2), (.52, -.1)], .24, .13, s, .05)
    tam([(.4, .08), (.28, .15), (-.4, .15), (-.4, -.15), (.28, -.15), (.4, -.08)], .32, .05, s, .025)
    for x in (.26, -.3): cua(x, .08, .35, .05, s); cua(x, -.08, .35, .05, s)
    khe(-.43, 0, .32, .1, .2, 6); den_pha(.5, .09, .27); dinh(-.4, .185, .3, .185, .31, 14); dinh(-.4, -.185, .3, -.185, .31, 14)
    for y in (-.19, .19): thung(-.05, y, .33, .2, .05, .05, d, THEP())
    return {'s': [[-50, -12]], 'bui': [[-45, 24], [-45, -24]], 't': [[2, 0]]}
def thap_bbocthep():
    s = vl('587052', .65, .36, 7)
    tam([(.14, .06), (.08, .12), (-.1, .12), (-.14, .06), (-.14, -.06), (-.1, -.12), (.08, -.12), (.14, -.06)], .4, .09, s, .03)
    cua(-.04, .04, .455, .045, s); ong(.12, -.02, .41, .34, .018, DEN()); ong(.1, .055, .42, .18, .008, DEN(), False); cau(.09, -.08, .45, .02, .02, .02, KINH())
def than_tang(pha, s, d, rong, dai_x=.5, giap=False):
    for y in (-rong, rong):
        xich(y, -dai_x, dai_x - .02, .15, pha)
        hop(-.02, y * .76, .145, dai_x * 1.82, .05, .022, s, .006)
        for x in (-dai_x * .9, dai_x * .84): hop(x, y, .175, .11, .16, .016, s, .006)
        if giap:
            for i in range(6): hop(-.33 + i * .132, y * 1.34, .12, .115, .028, .09, s, .008)
    tam([(dai_x - .01, rong * .62), (dai_x - .14, rong * .78), (-dai_x + .03, rong * .78), (-dai_x, rong * .55), (-dai_x, -rong * .55), (-dai_x + .03, -rong * .78), (dai_x - .14, -rong * .78), (dai_x - .01, -rong * .62)], .17, .11, s, .035)
    khe(-dai_x + .14, rong * .34, .235, .17, rong * .5, 6); khe(-dai_x + .14, -rong * .34, .235, .17, rong * .5, 6)
    den_pha(dai_x - .03, rong * .5, .22); cua(dai_x - .2, rong * .3, .235, .05, s)
    for y in (-rong * .68, rong * .68): dinh(-dai_x + .28, y, dai_x - .16, y, .228, 11)
    for y in (-rong * .4, rong * .4): tru(-dai_x - .01, y, .17, .028, .07, vl('4a3424', .9, .45), 'x')
def thap_tang(s, d, to, nong, dai, doi=False, z=.29):
    tam([(.2 * to, .07 * to), (.11 * to, .17 * to), (-.14 * to, .17 * to), (-.22 * to, .1 * to), (-.22 * to, -.1 * to), (-.14 * to, -.17 * to), (.11 * to, -.17 * to), (.2 * to, -.07 * to)], z, .11 * to, s, .04 * to)
    hop(.18 * to, 0, z, .09 * to, .1 * to, .08 * to, d, .02)
    for y in ((-.035 * to, .035 * to) if doi else (0,)):
        ong(.2 * to, y, z + .005, dai, nong, THEP()); tru(.2 * to + dai * .55, y, z + .005, nong * 1.4, dai * .14, s, 'x')
    cua(-.05 * to, .075 * to, z + .065 * to, .052 * to, s); cua(-.05 * to, -.08 * to, z + .065 * to, .042 * to, s)
    hop(-.24 * to, 0, z, .07 * to, .2 * to, .07 * to, d, .015)
    ong(-.02 * to, .12 * to, z + .1 * to, .16 * to, .007, DEN(), False); cau(.08 * to, -.09 * to, z + .065 * to, .02, .02, .02, KINH())
    for y in (-.15 * to, .15 * to):
        for i in range(3): tru(.05 * to - i * .045, y, z + .06 * to, .014, .05, d)
    tru(-.18 * to, -.12 * to, z + .2, .004, .3, THEP())
def xe_btangnhe(pha):
    s = vl('a0925c', .65, .36, 8); d = vl('585034', .65, .4)
    than_tang(pha, s, d, .22, .47)
    return {'s': [[-50, 9]], 'bui': [[-46, 23], [-46, -23]], 't': [[0, 0]]}
def thap_btangnhe(): thap_tang(vl('a0925c', .65, .36, 8), vl('585034', .65, .4), .82, .021, .36)
def xe_btangchu(pha):
    s = vl('68804a', .7, .33, 8); d = vl('3a4a2e', .7, .38)
    than_tang(pha, s, d, .235, .5, True)
    for y in (-.2, .2): thung(-.1, y, .25, .22, .06, .05, d, THEP())
    return {'s': [[-52, 10]], 'bui': [[-49, 25], [-49, -25]], 't': [[2, 0]]}
def thap_btangchu(): thap_tang(vl('68804a', .7, .33, 8), vl('3a4a2e', .7, .38), 1.0, .025, .46)
def xe_bphaotu(pha):  # phao tu hanh nong dai, than hop
    s = vl('8c6c44', .65, .38, 8); d = vl('4c3a28', .65, .42)
    than_tang(pha, s, d, .22, .48)
    for y in (-.19, .19):
        hop(-.45, y, .2, .16, .04, .04, d); tru(-.54, y, .18, .04, .04, THEP())
    return {'s': [[-50, -9]], 'bui': [[-47, 23], [-47, -23]], 't': [[-12, 0]]}
def thap_bphaotu():
    s = vl('8c6c44', .65, .38, 8); d = vl('4c3a28', .65, .42)
    hop(-.02, 0, .32, .42, .36, .16, s, .05); hop(.22, 0, .32, .1, .14, .11, d, .03)
    ong(.24, 0, .33, .6, .03, THEP()); tru(.5, 0, .33, .042, .1, d, 'x'); cua(-.08, .09, .41, .06, s); cua(-.1, -.09, .41, .045, s)
    khe(-.17, 0, .41, .08, .24, 4); dinh(-.2, .16, .16, .16, .41, 10); dinh(-.2, -.16, .16, -.16, .41, 10)
def xe_btenlua(pha):  # xe phong ten lua sau banh
    s = vl('727e56', .6, .38, 8); d = vl('3a402f', .6, .42)
    for x in (-.34, -.13, .33):
        for y in (-.22, .22): banh(x, y, .12, .11, pha)
    hop(-.03, 0, .17, .96, .26, .1, d, .02)
    hop(.34, 0, .3, .24, .38, .17, s, .06); hop(.465, 0, .33, .014, .32, .07, KINH()); khe(.3, 0, .39, .1, .2, 4); den_pha(.49, .15, .23)
    for y in (-.19, .19): thung(.12, y, .23, .1, .07, .09, s, d)
    return {'s': [[20, -18]], 'bui': [[-46, 22], [-46, -22]], 't': [[-20, 0]]}
def thap_btenlua():
    s = vl('727e56', .6, .38, 8); d = vl('3a402f', .6, .42); v = vl('e4b838', .7, .28)
    tru(0, 0, .26, .1, .08, d)
    hop(0, 0, .35, .42, .34, .11, s, .02)
    for y in (-.12, -.04, .04, .12):
        tru(.215, y, .36, .033, .012, DEN(), 'x'); than([(.2, .025, .025, .36), (.25, .022, .022, .36), (.31, .002, .002, .36)], vl('d83c22', .5, .32), 14, y)
        hop(0, y, .41, .4, .05, .02, d, .006)
    for x in (-.14, .08): hop(x, 0, .425, .025, .35, .012, v, .002)
def xe_btangnang(pha):
    s = vl('5c636e', .8, .3, 8); d = vl('343842', .8, .36)
    than_tang(pha, s, d, .26, .5, True)
    for x in (.22, .3):
        for y in (-.12, 0, .12): hop(x, y, .24, .065, .1, .03, d, .012)
    return {'s': [[-52, 11], [-52, -11]], 'bui': [[-49, 28], [-49, -28]], 't': [[-3, 0]]}
def thap_btangnang():
    s = vl('5c636e', .8, .3, 8); d = vl('343842', .8, .36)
    thap_tang(s, d, 1.18, .029, .5, True, .31)
    for y in (-.1, .1): tru(.02, y, .39, .008, .24, DONG(), 'x')
def xe_btauhoa(pha):  # tau hoa boc thep: dau keo va hai toa, co ray duoi
    s = vl('484e58', .85, .3, 9); d = vl('2a2d33', .8, .36); r = vl('963222', .6, .36, 9); v = vl('e0ac3a', 1, .25)
    for y in (-.075, .075): hop(0, y, -.07, 1.08, .016, .02, THEP(), .003)
    for i in range(28):
        x = -.54 + (i - pha) * .04
        if -.55 < x < .55: hop(x, 0, -.095, .018, .21, .018, vl('5a3c24', .1, .8))
    def toa(x0, x1, m):
        hop((x0 + x1) / 2, 0, .03, x1 - x0, .17, .07, d, .012)
        for x in (x0 + .045, x1 - .045):
            for y in (-.08, .08): tru(x, y, .0, .042, .03, THEP(), 'y')
        tam([(x1 - .012, .06), (x1 - .035, .09), (x0 + .035, .09), (x0 + .012, .06), (x0 + .012, -.06), (x0 + .035, -.09), (x1 - .035, -.09), (x1 - .012, -.06)], .1, .08, m, .025)
        dinh(x0 + .04, .075, x1 - .04, .075, .142, 9, None, .004); dinh(x0 + .04, -.075, x1 - .04, -.075, .142, 9, None, .004)
    toa(-.52, -.2, s); toa(-.185, .135, r)
    hop(.33, 0, .03, .36, .17, .07, d, .012)
    for x in (.2, .28, .36, .44):
        for y in (-.085, .085): tru(x, y, .0, .045, .03, THEP(), 'y')
    than([(.24, .06, .06, .12), (.46, .06, .06, .12), (.49, .045, .045, .12)], s, 24)
    for x in (.27, .34, .41): tru(x, 0, .12, .064, .012, v, 'x', 24)
    tru(.43, 0, .2, .025, .09, d, r2=.035); tru(.43, 0, .247, .026, .006, DEN())
    cau(.33, 0, .18, .028, .028, .02, v)
    hop(.19, 0, .14, .09, .16, .11, r, .02); hop(.19, 0, .2, .1, .17, .015, d)
    tam([(.54, 0), (.49, .09), (.48, 0)], .02, .06, v, .008, True)
    for x in (-.36, -.025): tru(x, 0, .16, .062, .03, d)
    khe(.085, 0, .145, .07, .1, 4); khe(-.245, 0, .145, .06, .1, 3)
    return {'s': [[43, 0]], 't': [[-36, 0], [-2.5, 0]]}
def thap_btauhoa():
    s = vl('5c636e', .8, .3, 8); d = vl('343842', .8, .36)
    cau(0, 0, .18, .056, .056, .045, s); tru(0, 0, .17, .06, .02, d)
    ong(.03, -.018, .2, .12, .01, THEP()); ong(.03, .018, .2, .12, .01, THEP()); cua(-.015, 0, .22, .022, s)
def xe_bphaoxich(pha):  # trum: phao dai xich bon dai, hai thap
    s = vl('4a525c', .85, .28, 7); d = vl('2e323a', .8, .36); r = vl('b02c1a', .6, .3, 7); v = vl('eab63a', 1, .24)
    for y in (-.33, -.17, .17, .33): xich(y, -.5, .46, .14, pha, -.01)
    for y in (-.25, .25):
        hop(-.02, y, .16, .9, .06, .022, d, .008)
        for i in range(7): hop(-.39 + i * .128, y * 1.66, .11, .115, .03, .11, s, .012); hop(-.39 + i * .128, y * 1.72, .12, .08, .012, .025, v, .004)
    tam([(.52, .09), (.38, .27), (-.42, .27), (-.5, .18), (-.5, -.18), (-.42, -.27), (.38, -.27), (.52, -.09)], .21, .12, s, .045)
    tam([(.5, .06), (.42, .2), (.36, .2), (.44, .06)], .275, .012, r, .004, True)
    khe(-.41, .11, .28, .14, .15, 6); khe(-.41, -.11, .28, .14, .15, 6); den_pha(.49, .13, .26)
    for y in (-.24, .24):
        dinh(-.36, y, .34, y, .275, 18)
        for x in (.28, -.14): tru(x, y * .86, .3, .045, .06, d); ong(x, y * .86, .34, .17, .01, DEN())
    for y in (-.2, -.08, .08, .2): tru(-.52, y, .2, .032, .08, vl('4a3424', .9, .45), 'x')
    hop(.02, 0, .3, .32, .34, .07, d, .03)
    tru(.37, 0, .28, .09, .04, v)
    return {'s': [[-54, 15], [-54, -15]], 'bui': [[-50, 33], [-50, 17], [-50, -17], [-50, -33]], 't': [[1, 0], [37, 0, .48]]}
def thap_bphaoxich():
    s = vl('4a525c', .85, .28, 7); d = vl('2e323a', .8, .36); v = vl('eab63a', 1, .24)
    tru(0, 0, .34, .17, .04, v)
    thap_tang(s, d, 1.3, .033, .5, True, .42)
    cau(-.06, 0, .52, .05, .05, .04, v)

# (id, chieu dai tren man o ti le 1, ham dung). Chieu dai phai khop bang loai trong g/luoi.js
MAYBAY = [('bdrone', 70, mb_bdrone), ('btuan', 76, mb_btuan), ('btruc', 90, mb_btruc), ('bcanh', 96, mb_bcanh), ('bthuy', 106, mb_bthuy), ('bphan', 126, mb_bphan),
          ('bvutrang', 160, mb_bvutrang), ('bvantai', 165, mb_bvantai), ('bkhicau', 200, mb_bkhicau), ('btang', 195, mb_btang), ('boanhtac', 215, mb_boanhtac), ('bphaodai', 260, mb_bphaodai)]
XE = [('btrinhsat', 68, xe_btrinhsat), ('bjeep', 76, xe_bjeep), ('btai', 98, xe_btai), ('bbanxich', 102, xe_bbanxich), ('bbocthep', 118, xe_bbocthep), ('btangnhe', 130, xe_btangnhe),
      ('btangchu', 165, xe_btangchu), ('bphaotu', 165, xe_bphaotu), ('btenlua', 178, xe_btenlua), ('btangnang', 215, xe_btangnang), ('btauhoa', 330, xe_btauhoa), ('bphaoxich', 280, xe_bphaoxich)]
THAP = {k[5:]: v for k, v in globals().items() if k.startswith('thap_b')}

# ---------- chup ----------
def khung():
    bpy.context.view_layer.update()
    xs, ys = [], []
    for o in bpy.context.scene.objects:
        if o.type == 'MESH':
            for c in o.bound_box:
                p = o.matrix_world @ Vector(c); xs.append(p.x); ys.append(p.y)
    return min(xs), max(xs), min(ys), max(ys)
def may_anh(x0, x1, y0, y1, ppu, ra, nghieng=0):
    S = bpy.context.scene
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; o = bpy.data.objects.new('c', cam); S.collection.objects.link(o); S.camera = o
    W, H = max(8, round((x1 - x0) * ppu)), max(8, round((y1 - y0) * ppu))
    cam.ortho_scale = max(W, H) / ppu; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    o.location = (cx, cy - math.sin(nghieng) * 10, math.cos(nghieng) * 10); o.rotation_euler = (nghieng, 0, 0)
    S.render.resolution_x, S.render.resolution_y = W, H; S.render.filepath = ra
    bpy.ops.render.render(write_still=True)
    return Image.open(ra).convert('RGBA')

def ghi(im, f, q=86):
    os.makedirs(os.path.dirname(f), exist_ok=True); im.save(f, 'WEBP', quality=q, alpha_quality=90, method=6)

# diem anh tren mot don vi man o ti le 1: man may tinh s toi 1,45, man day diem toi 2 => 2,3 la net; con to thi 1,9
def do_net(dai): return dai * (1.9 if dai > 200 else 2.3)

def muc(vung, ten, dai, ham, xe):
    ppu = do_net(dai); so = KHUNG_XE if xe else 1; cot = min(COT, so); hang = (so + cot - 1) // cot
    khungs = []; info = {}; hop_ = None
    for k in range(so):
        canh(); random.seed(1)
        info = (ham(k / so) if xe else ham()) or {}
        if hop_ is None:
            x0, x1, y0, y1 = khung(); le = .03
            hop_ = (x0 - le, x1 + le, y0 - le, y1 + le)
        khungs.append(may_anh(*hop_, ppu, f'{T}/{ten}_{k}.png'))
    W, H = khungs[0].size; S = Image.new('RGBA', (W * cot, H * hang))
    for i, im in enumerate(khungs): S.paste(im, (i % cot * W, i // cot * H))
    ghi(S, f'{A}/{vung}/lop/{ten}.webp')
    # bong: bong mem, thu nho mot nua cho nhe, cung luoi khung
    w2, h2 = W // 2, H // 2
    a = khungs[0].getchannel('A').resize((w2, h2), Image.LANCZOS).filter(ImageFilter.GaussianBlur(max(1.5, W / 220)))
    b = Image.new('RGBA', a.size, (2, 4, 10, 0)); b.putalpha(a)
    B = Image.new('RGBA', (w2 * cot, h2 * hang))
    for i in range(so): B.paste(b, (i % cot * w2, i // cot * h2))
    ghi(B, f'{A}/{vung}/lop/{ten}b.webp', 60)
    hx0, hx1, hy0, hy1 = hop_
    info['anh'] = [so, cot, round(hx0 * 100, 2), round(-hy1 * 100, 2), round((hx1 - hx0) * 100, 2), round((hy1 - hy0) * 100, 2)]
    if ten in THAP:
        canh(); random.seed(2); THAP[ten]()
        x0, x1, y0, y1 = khung(); r = max(abs(x0), abs(x1), abs(y0), abs(y1)) + .02
        ghi(may_anh(-r, r, -r, r, ppu, f'{T}/{ten}_t.png'), f'{A}/{vung}/lop/{ten}t.webp')
        info['tr'] = round(r * 100, 2)
    print('xong', ten, S.size, os.path.getsize(f'{A}/{vung}/lop/{ten}.webp') // 1024, 'KB', flush=True)
    return info

# ---------- sung, de, dan ----------
MAUBAC = ['5f8ab0', 'e0762a', '12d86a', '18c8ff', '7a5aff', 'ffb000', 'ff4a14', 'ff1e8a']
def sung(vung, bac):  # don vi: 1 = 100 don vi cua o 440; sung chi len +y
    q = bac // 2; mb = vung == 'khongchien'
    s = vl('667486' if mb else '6c7848', .85, .28, 4); d = vl('2a303a' if mb else '363c28', .8, .35, 6)
    k = vl(['a4b0be', 'c8862e', 'e8b41e', 'c03420'][q], 1, .22); g = vl(MAUBAC[bac], 0, .3, 0, 0, 2.6)
    tru(0, 0, 0, .62 + q * .07, .2, d, n=10, bev=.04); tru(0, 0, .14, .5 + q * .05, .14, s, n=10, bev=.03)
    nong = [[0], [-.2, .2], [-.24, 0, .24], [-.4, -.14, .14, .4]][q]
    r = [.11, .095, .085, .08][q] * (1.12 if bac % 2 else 1)
    dai = [1.25, 1.38, 1.5, 1.58][q] + (bac % 2) * .07
    for x in nong:
        ngan = .18 if (q == 2 and x == 0) else 0
        L = dai + ngan - (.12 if q == 3 and abs(x) > .2 else 0)
        tru(x, L / 2, .3, r, L, vl('b0bece', 1, .18) if mb else THEP(), 'y', 24)
        for t in (.45, .68): tru(x, L * t, .3, r * 1.22, .08, k, 'y', 24)
        tru(x, L - .06, .3, r * 1.45, .18, d, 'y', 24); tru(x, L + .035, .3, r * .75, .02, g, 'y', 16)
        hop(x, .32, .3, r * 2.5, .34, r * 2.4, d, .03)
        if mb:
            for j in range(5): tru(x, .52 + j * .07, .3, r * 1.3, .022, d, 'y', 20)
    w = .46 + q * .09
    tam([(w * .55, .42), (w, .12), (w, -.3), (w * .6, -.5), (-w * .6, -.5), (-w, -.3), (-w, .12), (-w * .55, .42)], .36, .24, s, .07)
    for z in (-1, 1):
        hop(z * w * .72, -.06, .5, w * .34, .5, .08, k, .03)
        if bac >= 2: tru(z * (w + .1), -.12, .3, .13, .5, d, 'y', 18); tru(z * (w + .1), .15, .3, .09, .04, g, 'y', 18)
        if bac >= 5:
            tam([(z * w, .05), (z * (w + .46), -.35), (z * (w + .42), -.55), (z * w * .9, -.4)], .24, .09, k, .02)
            tru(z * (w + .3), -.22, .34, .055, .4, THEP(), 'y', 12)
    cau(0, -.16, .48, .16 + q * .02, .16 + q * .02, .12, g); tru(0, -.16, .5, .22 + q * .02, .06, k)
    for i in range(10 + q * 4):
        a = i * 2 * PI / (10 + q * 4); cau(math.cos(a) * (.55 + q * .06), math.sin(a) * (.55 + q * .06), .23, .028, .028, .02, THEP())
    if bac >= 4: hop(0, -.58, .34, .5 + q * .08, .18, .2, k, .04)
    if bac >= 6:
        for z in (-1, 1): hop(z * .3, .5, .46, .07, .5, .05, g, .01)
def de(vung, tron):
    mb = vung == 'khongchien'; s = vl('525e6c' if mb else '5a643e', .85, .3, 4); d = vl('1c2029' if mb else '242818', .8, .42)
    v = THEP() if tron else vl('d4a434', 1, .24)
    R = .92 if tron else 1.26
    tru(0, 0, -.1, R, .14, v, n=12, bev=.05); tru(0, 0, -.02, R * .87, .12, s, n=12, bev=.04); tru(0, 0, .04, R * .68, .06, d, n=48)
    for i in range(12):
        a = i * PI / 6; cau(math.cos(a) * R * .78, math.sin(a) * R * .78, .05, .045, .045, .03, THEP())
        if not tron and i % 3 == 0: tru(math.cos(a) * R * .93, math.sin(a) * R * .93, .02, .06, .06, vl('40c0ff' if mb else 'ff5a20', 0, .3, 0, 0, 2.5))
    hop(0, -.92, .08, 1.06 if not tron else 1.2, .54, .1, v, .08); hop(0, -.92, .14, (1.06 if not tron else 1.2) - .1, .44, .04, vl('07080e', .3, .4), .05)
def dan(vung, bac):  # o 240x120 (don vi/100), tam vien o (168, 60); mui sang +x
    q = bac // 2; mb = vung == 'khongchien'; g = vl(MAUBAC[bac], 0, .3, 0, 0, 3); th = vl('c4d0dc', 1, .18)
    vo = th if mb else vl('e0ac40', 1, .22); mui = vl('b83020', .7, .28) if mb else vl('a84428', 1, .22); duoi = vl('2a2f38', .8, .38)
    r = .09 + q * .022; L = .36 + q * .07
    def vien(y, k):
        than([(-L * k, r * .8 * k, r * .8 * k, 0), (L * .1 * k, r * k, r * k, 0)], vo, 20, y)
        than([(L * .1 * k, r * k, r * k, 0), (L * .42 * k, r * .78 * k, r * .78 * k, 0), (L * .68 * k, .004, .004, 0)], mui, 20, y)
        tru(-L * .4 * k, y, 0, r * 1.08 * k, .045, g, 'x', 20); tru(-L * k, y, 0, r * .9 * k, .05, duoi, 'x', 20)
    if bac % 2 and q < 3: vien(r * 1.25, .85); vien(-r * 1.25, .85)
    else:
        vien(0, 1.15 if bac >= 6 else 1)
        if mb: tam([(-L * .95, r), (-L * .55, r), (-L, r * 2.5)], 0, .02, th, .004, True)

def chup_sung(vung):
    for bac in range(8):
        canh(); sung(vung, bac)
        im = may_anh(-1.85, 1.85, -1.85, 1.85, 880 / 3.7, f'{T}/s.png')
        ghi(im, f'{A}/bansung/lop/{vung}_s{bac}.webp', 82); ghi(im.resize((440, 440), Image.LANCZOS), f'{A}/bansungnho/lop/{vung}_s{bac}.webp', 82)
        canh(); dan(vung, bac)
        im = may_anh(-1.68, .72, -.6, .6, 200, f'{T}/d.png')
        vet = Image.new('RGBA', im.size); px = vet.load(); c = tuple(int(MAUBAC[bac][i:i + 2], 16) for i in (0, 2, 4))
        for x in range(0, 340):  # vet lua dan vach dang sau
            t = x / 340; h = 2 + 15 * t * (1 + bac * .09)
            for y in range(int(120 - h), int(120 + h) + 1):
                k = 1 - abs(y - 120) / (h + 1)
                if k > 0: px[x, y] = (int(c[0] + (255 - c[0]) * k * t), int(c[1] + (255 - c[1]) * k * t), int(c[2] + (255 - c[2]) * k * t), int(235 * t ** 1.6 * k))
        im = Image.alpha_composite(vet, im)
        ghi(im, f'{A}/bansung/lop/{vung}_d{bac}.webp', 82); ghi(im.resize((240, 120), Image.LANCZOS), f'{A}/bansungnho/lop/{vung}_d{bac}.webp', 82)
        print('sung', vung, bac, flush=True)
    for i, tron in ((0, True), (1, False)):
        canh(); de(vung, tron)
        im = may_anh(-1.5, 1.5, -1.5, 1.5, 200, f'{T}/b.png')
        ghi(im, f'{A}/bansung/lop/{vung}_b{i}.webp', 82); ghi(im.resize((300, 300), Image.LANCZOS), f'{A}/bansungnho/lop/{vung}_b{i}.webp', 82)

# ---------- hinh o sanh: trum nhin cheo, nen tia ----------
def o_sanh(vung, ten, ham, xe, mau):
    import numpy as np
    canh(); info = ham(.0) if xe else ham()
    if ten in THAP:
        truoc = set(bpy.context.scene.objects); THAP[ten]()
        moi_ = [o for o in bpy.context.scene.objects if o not in truoc]
        t = info['t'][0]
        for o in moi_: o.location.x += t[0] / 100; o.location.y -= t[1] / 100
    e = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(e)
    for o in list(bpy.context.scene.objects):
        if o.type == 'MESH': o.parent = e
    e.rotation_euler = (0, 0, math.radians(-132 if xe else -62))
    x0, x1, y0, y1 = khung(); n = math.radians(46 if xe else 34)
    r = max(x1 - x0, y1 - y0) / 2 * (1.0 if xe else .9)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2 + .03
    chu = may_anh(cx - r, cx + r, cy - r, cy + r, 480 / (2 * r), f'{T}/o.png', n).resize((480, 480), Image.LANCZOS)
    ghi(chu, f'{A}/{vung}/lop/o_chu.webp', 84)
    yy, xx = np.mgrid[0:480, 0:480]; dx, dy = xx - 240, yy - 190; rr = np.hypot(dx, dy) / 340
    tia = (np.sin(np.arctan2(dy, dx) * 18) > .2) * np.clip(1 - rr, 0, 1)
    sang = np.clip(1 - rr * 1.1, 0, 1) ** 1.6
    ng = random.Random(5); hat = np.zeros((480, 480))
    for _ in range(46):
        a, b, c = ng.randrange(480), ng.randrange(480), ng.choice((2, 3, 4, 7)); hat += np.clip(1 - np.hypot(xx - a, yy - b) / c, 0, 1) * ng.uniform(.3, .9)
    toi, giua, ngoai = [np.array(v, float) for v in mau]
    im = ngoai + (giua - ngoai) * sang[..., None] + tia[..., None] * giua * .28 + hat[..., None] * toi * .5
    nen = Image.fromarray(np.clip(im, 0, 255).astype('uint8'), 'RGB')
    ghi(nen, f'{A}/{vung}/lop/o_canh.webp', 70)
    ghi(Image.eval(nen, lambda v: v * 55 // 100).resize((640, 640)), f'{A}/{vung}/lop/nen.webp', 60)
    hai = nen.convert('RGBA'); hai.alpha_composite(chu)
    ghi(hai.convert('RGB').resize((360, 360), Image.LANCZOS), f'{A}/sanh/lop/o_{vung}.webp', 76)

VUNG = {'khongchien': (MAYBAY, False), 'thietgiap': (XE, True)}
if __name__ == '__main__':
    os.makedirs(T, exist_ok=True)
    if VIEC in ('muc', 'het'):
        f = os.path.join(N, 'xe.json')
        J = json.load(open(f)) if os.path.exists(f) else {}
        for vung, (ds, xe) in VUNG.items():
            for ten, dai, ham in ds:
                if CHON and ten not in CHON: continue
                J[ten] = muc(vung, ten, dai, ham, xe)
                json.dump(J, open(f, 'w'), separators=(',', ':'))
    if VIEC in ('sung', 'het'):
        for vung in VUNG: chup_sung(vung)
    if VIEC in ('o', 'het'):
        o_sanh('khongchien', 'bphaodai', mb_bphaodai, False, ((255, 236, 190), (70, 150, 230), (4, 14, 42)))
        o_sanh('thietgiap', 'btangnang', xe_btangnang, True, ((255, 226, 150), (226, 120, 30), (30, 10, 4)))
    print('HET', flush=True)
