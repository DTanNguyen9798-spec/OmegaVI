# Canh nen va lop o sanh cua Bui Do, Mo Vang, Xuong Keo, cung chat lieu voi quaythat.py (dung lai khoi, vat lieu cua tep do).
# python nenthat.py <thu muc png> <caoboi,movang,xuongkeo,xu,lo|het>   dung canh nen, xu roi, lo keo.  NHANH=1 dung nho; LUONG=4 so CPU
# python nenthat.py <thu muc png> xuat [caoboi,...]                   ghep va nen webp vao ../<tro>/lop (can san PNG cua quaythat.py trong cung thu muc)
import os, sys
_N = os.path.dirname(os.path.abspath(__file__))

def xuat_nen():
    import subprocess, numpy as np
    from PIL import Image, ImageFilter, ImageChops, ImageEnhance
    T = os.path.abspath(sys.argv[1]); chon = sys.argv[3].split(',') if len(sys.argv) > 3 else ['caoboi', 'movang', 'xuongkeo']
    def hinh(n, sang=1.0):
        a = Image.open(f'{T}/{n}.png').convert('RGBA'); a = a.crop(a.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()); al = a.getchannel('A'); a = ImageEnhance.Brightness(a.convert('RGB')).enhance(sang); a.putalpha(al); return a
    def bong(lop, mo=.6):   # vien toi manh va bong mem
        al = lop.getchannel('A'); r = Image.new('RGBA', lop.size)
        for m, dy in ((al.filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(v * mo * .7)), 4), (al.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8)).point(lambda v: int(v * mo)), 0)):
            x = Image.new('RGBA', lop.size, (18, 6, 10, 0)); mm = Image.new('L', lop.size); mm.paste(m, (0, dy)); x.putalpha(mm); r.alpha_composite(x)
        r.alpha_composite(lop); return r
    def ghep(ds):   # ds: (ten, tam x, tam y, canh lon, goc, sang)
        c = Image.new('RGBA', (640, 640))
        for n, x, y, k, g, s in ds:
            a = hinh(n, s).rotate(g, Image.BICUBIC, expand=True); a = a.crop(a.getbbox()); q = k / max(a.size); a = a.resize((round(a.width * q), round(a.height * q)), Image.LANCZOS)
            t = Image.new('RGBA', c.size); t.paste(a, (round(x - a.width / 2), round(y - a.height / 2))); c.alpha_composite(t)
        return bong(c)
    def bui(mau, seed, n=95, sao=False):   # bui sang: loi trang, quang mau; sao: them tia
        g = np.random.default_rng(seed); A = np.zeros((640, 640, 4), np.float32); y, x = np.mgrid[0:640, 0:640]
        for i in range(n):
            cx, cy = g.uniform(14, 626, 2); r = g.uniform(1.1, 3.0); d2 = (x - cx) ** 2 + (y - cy) ** 2; q = np.exp(-d2 / (r * r)) + .33 * np.exp(-d2 / (r * r * 9))
            if sao and i % 6 == 0: q = np.maximum(q, .8 * np.maximum(np.exp(-np.abs(x - cx) / .8 - np.abs(y - cy) / 6), np.exp(-np.abs(y - cy) / .8 - np.abs(x - cx) / 6)))
            q = np.clip(q, 0, 1); m = np.array(mau[i % len(mau)], np.float32); l = np.clip((q - .5) * 1.6, 0, 1)[..., None]; k = q > A[..., 3]; A[k] = np.concatenate([m * (1 - l) + 255 * l, q[..., None]], -1)[k]
        A[..., 3] *= 255; return Image.fromarray(A.clip(0, 255).astype('uint8'), 'RGBA')
    def ghi(g, n, im, q=72, aq=45): f = f'{_N}/../{g}/lop/{n}.webp'; im.save(f, quality=q, alpha_quality=aq, method=6); print(g, n, os.path.getsize(f) // 1024, 'KB')
    LOP = {
        'caoboi': lambda: ghi('caoboi', 'huy', ghep([('w2', 92, 192, 168, 14, 1.15), ('w3', 548, 416, 182, -10, 1.15)])),
        'movang': lambda: ghi('movang', 'xe', ghep([('xe', 112, 515, 222, 0, 1.12), ('vang', 552, 566, 150, 0, 1.24), ('vang', 484, 586, 92, 70, 1.15), ('vang', 604, 598, 74, 160, 1.2)])),
        'xuongkeo': lambda: (ghi('xuongkeo', 'keo1', ghep([('chanh', 84, 154, 160, 8, 1.05), ('tim', 566, 318, 126, -14, 1.05)])), ghi('xuongkeo', 'keo2', ghep([('dau', 64, 332, 128, 12, 1.05), ('cam', 430, 92, 98, 0, 1.05)])), ghi('xuongkeo', 'lo', bong(Image.open(f'{T}/lo.png').convert('RGBA').resize((640, 640), Image.LANCZOS)))),
    }
    BUI = {'caoboi': ([(255, 150, 50), (255, 110, 30), (255, 200, 110)], 3, 95, False), 'movang': ([(255, 200, 70), (255, 170, 40)], 5, 95, False), 'xuongkeo': ([(255, 190, 225), (255, 225, 150), (190, 225, 255)], 7, 95, True)}
    for g in chon:
        LOP[g](); ghi(g, 'bui', bui(*BUI[g]), 35, 12)
        if g != 'xuongkeo': ghi(g, 'xu', bong(Image.open(f'{T}/xu.png').convert('RGBA').resize((640, 640), Image.LANCZOS)))
        subprocess.run([sys.executable, _N + '/post.py', f'{T}/{g}.png', f'{T}/{g}2.png'], check=True)
        ghi(g, 'nen', ImageEnhance.Brightness(Image.open(f'{T}/{g}2.png').convert('RGB').resize((1024, 1024), Image.LANCZOS)).enhance({'caoboi': 1.28, 'movang': 1.14}.get(g, 1)), {'caoboi': 52, 'movang': 66, 'xuongkeo': 64}[g])   # ca tro phai duoi 400 KB (test/quay.test.js)

if len(sys.argv) > 2 and sys.argv[2] == 'xuat':
    xuat_nen(); sys.exit()
_G = _N; _q = open(_N + '/quaythat.py', encoding='utf8').read(); exec(_q[_q.index('_s = open(_G'):_q.index('os.makedirs(OUT, exist_ok=True)')])

# ============================================================ may anh, den, khung
def canh_nen(mau=(.3, .2, .3), k=.35):
    canh()
    for o in list(C.objects):
        if o.type == 'LIGHT': bpy.data.objects.remove(o)
    c = S.camera; c.data.type = 'PERSP'; c.data.lens = 74; c.location = (0, -11, 2.3); c.rotation_euler = (Vector((0, 0, 1.95)) - c.location).to_track_quat('-Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = rgba(mau); b.inputs[1].default_value = k
    S.render.film_transparent = False; S.render.resolution_x = S.render.resolution_y = 480 if NHANH else 1024; S.cycles.samples = 24 if NHANH else 56; S.cycles.sample_clamp_direct = 12; S.cycles.transparent_max_bounces = 24
def dien(loc, toi, size, e, col):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new('l', l); C.objects.link(o); o.location = loc; o.rotation_euler = (Vector(toi) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
def nang(huong, e, col, goc=.03):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = col; l.angle = goc; o = bpy.data.objects.new('s', l); C.objects.link(o); o.rotation_euler = Vector(huong).to_track_quat('-Z', 'Y').to_euler()
def tranh(a, x0, x1, z0, z1, y, k=1):   # tam phong ve bang mang mau (hang 0 o tren)
    H, W_ = a.shape[:2]; im = bpy.data.images.new('t', W_, H, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'; im.pixels.foreach_set(np.concatenate([a[::-1], np.ones((H, W_, 1))], -1).astype(np.float32).ravel())
    m, b, nt = nen('troi', Roughness=1); b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Specular IOR Level'].default_value = 0; t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; nt.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = k
    me = bpy.data.meshes.new('t'); me.from_pydata([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new()
    for l, q in zip(u.data, ((0, 0), (1, 0), (1, 1), (0, 1))): l.uv = q
    return add(me, m, smooth=False)
def suong(y, z0, z1, c, dac, k=1):   # man suong: dam o duoi, tan dan len tren
    m, b, nt = nen('suong', Roughness=1); b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Specular IOR Level'].default_value = 0; b.inputs['Emission Color'].default_value = rgba(c); b.inputs['Emission Strength'].default_value = k
    tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sx.inputs[0]); r = nt.nodes.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs[1].default_value = 1; r.inputs[2].default_value = 0; r.inputs[4].default_value = dac; nt.links.new(sx.outputs[2], r.inputs[0])
    n = ramp(nt, nhieu(nt, .35, 4), [(.25, (.5, .5, .5)), (.7, (1, 1, 1))]); mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; nt.links.new(r.outputs[0], mu.inputs[0]); nt.links.new(n, mu.inputs[1]); nt.links.new(mu.outputs[0], b.inputs['Alpha'])
    o = add(mesh([(-40, y, z0), (40, y, z0), (40, y, z1), (-40, y, z1)], [(0, 1, 2, 3)]), m, smooth=False); o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False; return o
def luoi_(V, co, m):   # V: [hang, cot, 3]
    A, B = V.shape[:2]; i = (np.arange(A - 1)[:, None] * B + np.arange(B - 1)[None]).ravel(); me = bpy.data.meshes.new('l'); me.from_pydata(V.reshape(-1, 3).tolist(), [], np.stack([i, i + 1, i + B + 1, i + B], -1).tolist()); to_mau(me, co.reshape(-1, co.shape[-1])); return add(me, m)
class Thung:   # gom nhieu tam go / khoi hop thanh mot luoi, moi tam mot sac do
    def __init__(s): s.v, s.f, s.c = [], [], []
    def hop(s, c, k, mau, rot=(0, 0, 0)):
        M = Euler(rot).to_matrix(); n = len(s.v); q = R(.68, 1.18); u = R(-.03, .03)
        s.v += [tuple(Vector(c) + M @ Vector((x * k[0] / 2, y * k[1] / 2, z * k[2] / 2))) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; s.f += [tuple(n + i for i in t) for t in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]; s.c += [(max(0, mau[0] * q + u * .4), max(0, mau[1] * q + u * .3), max(0, mau[2] * q + u * .2), 0)] * 8
    def ra(s, m, b=.008):
        me = bpy.data.meshes.new('th'); me.from_pydata(s.v, [], s.f); to_mau(me, s.c); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = add(me, m, smooth=False); bev(o, b, 2); return o
def vantho(rough=.72, soi=(1.4, 9, 9), mon=.3):   # van go phoi nang: mau dinh nhan voi tho, vet nut, bac mau
    m, b, nt = nen('van', Roughness=rough); a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'mau'; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs[3].default_value = soi
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 11; n.inputs['Distortion'].default_value = .4; nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; nt.links.new(a.outputs['Color'], mx.inputs[6]); nt.links.new(ramp(nt, n.outputs[0], [(.32, (.18, .16, .15)), (.47, (.8, .8, .8)), (.7, (1.35, 1.3, 1.25))]), mx.inputs[7])
    c = tron_mau(nt, ramp(nt, nhieu(nt, 1.3, 9), [(.52, (0, 0, 0)), (.72, (mon, mon, mon))]), mx.outputs[2], (.42, .33, .27)); ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .25; ao.samples = 5
    nt.links.new(tron_mau(nt, ramp(nt, ao.outputs['AO'], [(.2, (0, 0, 0)), (.85, (1, 1, 1))]), (.012, .007, .005), c), b.inputs['Base Color']); bump(nt, b, n.outputs[0], .55, .03); return m
def dam(p0, p1, w, h, m, seed=0):   # cay da deo tho: tiet dien vuong meo, tho doc than
    p0, p1 = Vector(p0), Vector(p1); L = (p1 - p0).length; K, N = 46, 28; v = np.zeros((K + 1, N, 3))
    for i in range(K + 1):
        for j in range(N): a = j * TAU / N; q = 1 / max(abs(math.cos(a)), abs(math.sin(a))) ** .86; v[i, j] = (math.cos(a) * q * w / 2, math.sin(a) * q * h / 2, L * i / K)
    n = fbm(v[..., 0] * 6 + seed, v[..., 1] * 6, v[..., 2] * 1.3, 1, 5, 3) - .5; v[..., :2] *= (1 + n * .34)[..., None]
    f = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(K) for j in range(N)] + [tuple(range(N)), tuple(range(K * N, K * N + N))]
    o = add(mesh(v.reshape(-1, 3), f), m, tuple(p0), smooth=True); o.rotation_euler = (p1 - p0).to_track_quat('Z', 'Y').to_euler(); return o
def hondat(seed, m, mau, s=3):   # vien da: cau lom nhom
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=s, radius=1); me = bpy.data.meshes.new('h'); bm.to_mesh(me); bm.free(); p = np.array([q.co[:] for q in me.vertices]); n = fbm(p[:, 0] + seed * 3.1, p[:, 1], p[:, 2], 1.4, 4, 50); p *= (.62 + .76 * n)[:, None]; me.vertices.foreach_set('co', p.astype(np.float32).ravel()); to_mau(me, lerp(tuple(x * .45 for x in mau), tuple(x * 1.3 for x in mau), n)); me.materials.append(m); return me
def saochep(ds, loc, rot=(0, 0, 0), k=1):   # ban sao chung luoi
    r = []; M = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Scale(k, 4); bpy.context.view_layer.update()
    for o in ds:
        if o.type == 'LIGHT': continue
        q = o.copy(); C.objects.link(q); q.matrix_world = M @ o.matrix_world; r.append(q)
    return r
def fbm2(W_, H, sx, sy, seed, n=6):
    x, y = np.meshgrid(np.linspace(0, sx, W_), np.linspace(0, sy, H)); return fbm(x, y, x * 0 + seed * 1.7, 1, n, seed)
def bang(y, stops):
    P = [p for p, _ in stops]; return np.stack([np.interp(y, P, [c[i] for _, c in stops]) for i in range(3)], -1)

# ============================================================ THI TRAN BUI DO: pho go luc mat troi lan
def h_caoboi():
    canh_nen((.55, .30, .42), .34); W_, H = 1400, 1000; x, y = np.meshgrid(np.linspace(-1, 1, W_), np.linspace(1, 0, H))   # y 0 = chan troi
    a = bang(y, [(0, (1.0, .50, .13)), (.10, (1.0, .33, .075)), (.26, (.80, .15, .10)), (.48, (.40, .06, .16)), (.75, (.13, .03, .15)), (1, (.045, .015, .085))]); sx, sy = .02, .135
    d = np.hypot((x - sx) * 1.17, (y - sy)); a += np.exp(-d * 7)[..., None] * np.array((1.1, .42, .09)) * 1.7; wx = fbm2(W_, H, 5, 4, 9) - .5
    X = np.clip(((x + 1) / 2 + wx * .05) * (W_ - 1), 0, W_ - 1).astype(int); Y = np.clip(((1 - y) + wx * .06) * (H - 1), 0, H - 1).astype(int)
    for s, (fx, fy, c0, day_) in enumerate(((2.4, 6, .53, 1), (4.5, 12, .55, .8), (1.7, 4, .56, .9))):
        n = fbm2(W_, H, fx, fy, 21 + s * 7, 7)[Y, X]; m = bac(c0, c0 + .13, n + .10 * np.exp(-((y - (.34 + s * .17)) / .16) ** 2)) * bac(.02, .12, y) * day_; ria = np.clip(m - np.roll(m, 9, 0), 0, 1)
        a = a * (1 - m[..., None] * .72) + m[..., None] * .72 * bang(y, [(0, (.75, .20, .05)), (.4, (.34, .05, .09)), (1, (.05, .015, .06))]); a += (ria * 1.7 * np.exp(-d * 1.5))[..., None] * np.array((1.4, .60, .22)); a += (m * np.exp(-d * 4.2))[..., None] * np.array((.85, .26, .04))
    dia = 1 - bac(.066, .070, d); a = a * (1 - dia[..., None]) + dia[..., None] * bang(y, [(.05, (5, 2.1, .55)), (.21, (6.5, 4.2, 1.9))]); tranh(a, -21, 21, 0, 19.6, 62)
    # nui ban
    dm = theomau(.9, 0, .1, (6, .5))
    for cx, cy, r, h, sd in ((-10.5, 50, 4.6, 7.0, 1), (-4.6, 56, 2.3, 4.7, 2), (9.6, 52, 5.2, 5.6, 3), (3.9, 57, 1.5, 3.7, 4), (14, 46, 3.4, 8.2, 5)):
        A, B = 150, 260; t, u = np.meshgrid(np.linspace(0, 1, A), np.linspace(0, TAU, B), indexing='ij'); z = t * h; cl = fbm(np.cos(u) * 4, np.sin(u) * 4, t * .5, 1.5, 5, sd * 5); rr = r * (np.interp(t, [0, .35, .42, .93, 1], [1.55, 1.05, .92, .84, .80]) * (.74 + .52 * cl) + .05 * np.sign(np.sin(z * 9)) * .4); rr[-1] = 0
        V = np.stack([cx + rr * np.cos(u), cy + rr * np.sin(u) * .7, z], -1); q = np.sin(z * 7 + cl * 2) * .5 + .5; luoi_(V, lerp((.24, .05, .035), (.52, .16, .075), q), dm)
    # mat dat: vet banh xe, gon cat, soi
    A, B = 520, 520; g = np.linspace(0, 1, A) ** 2.4 * 66 - 6; u = np.linspace(-1, 1, B); Y, X = np.meshgrid(g, u, indexing='ij'); X = X * (3.6 + (Y + 6) * .42); cx = .35 * np.sin(Y * .22); z = .20 * (fbm(X, Y, X * 0, .55, 5, 2) - .5) + .05 * (fbm(X, Y, X * 0, 4, 4, 3) - .5)
    for s in (-1, 1): z -= .075 * np.exp(-((X - cx - s * .62) / .10) ** 2) * (.6 + .8 * nh3(X, Y, X * 0, 1.3, 7)) - .03 * np.exp(-((X - cx - s * .82) / .10) ** 2)
    n = fbm(X, Y, X * 0, 1.7, 5, 13); luoi_(np.stack([X, Y, z - .02], -1), lerp((.27, .105, .045), (.60, .27, .115), bac(.3, .7, n) - .0 + 1.3 * z), theomau(.9, 0, .1, (22, .6)))
    dam_ = theomau(.85, 0, .1, (8, .5)); hs = [hondat(i, dam_, (.36, .16, .09)) for i in range(5)]
    for i in range(260): yy = R(-3.4, 9) if i > 60 else R(-3.4, 1); xx = R(-2.9, 2.9) * (1 + max(0, yy) * .06); k = R(.012, .05) * (1.9 if abs(xx) > 1.9 else 1); add(hs[i % 5], None, (xx, yy, 0), (R(0, 6), R(0, 6), R(0, 6)), (k, k, k * .7))
    # co kho
    v, f, c = [], [], []
    for i in range(70):
        s = random.choice((-1, 1)); bx, by = s * R(1.55, 2.6), R(-3, 9); bx *= 1 + max(0, by) * .05
        for _ in range(34): p = len(v); an = R(0, TAU); L = R(.10, .30); w = .006; dx, dy = math.cos(an) * L * R(.2, .8), math.sin(an) * L * R(.2, .8); q = R(.5, 1.1); v += [(bx - w, by, -.01), (bx + w, by, -.01), (bx + dx * .5 + w, by + dy * .5, L * .7), (bx + dx * .5 - w, by + dy * .5, L * .7), (bx + dx, by + dy, L)]; f += [(p, p + 1, p + 2, p + 3), (p + 3, p + 2, p + 4)]; c += [(.55 * q, .36 * q, .13 * q)] * 5
    me = bpy.data.meshes.new('co'); me.from_pydata(v, [], f); to_mau(me, c); add(me, theomau(.8, 0, .1, None), smooth=False)
    # nha go
    vg = vantho(); vd = vantho(.72, (9, 9, 1.4)); den_ = nen('cua', Roughness=.12, Coat_Weight=1); nt = den_[2]; tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(ramp(nt, nhieu(nt, 1.6, 3), [(.32, (.85, .22, .03)), (.62, (1, .56, .16))]), den_[1].inputs['Emission Color']); den_[1].inputs['Emission Strength'].default_value = 1.35; den_[1].inputs['Base Color'].default_value = (.05, .02, .01, 1)
    sk = kim((.9, .55, .22), (.05, .02, .01), .3)
    def nha(x, y, goc, h, w, mau, kieu, bien):
        def f():
            T, D, K = Thung(), Thung(), Thung(); go = tuple(q * .55 for q in mau); hf = h + (1.15 if kieu else .95)
            z = .12
            while z < hf:   # mat tien: van ngang
                b = R(.15, .20); rong = w if z < h + .55 or not kieu else w * .56
                if not kieu and z > h + .25: rong = w * max(.12, 1 - (z - h - .25) / .82)
                T.hop((R(-.012, .012), R(-.010, .010), z + b / 2), (rong + R(-.03, .03), .05, b - .012), mau); z += b
            for s in (-1, 1):
                yy = .05
                while yy < 2.6: b = R(.14, .19); D.hop((s * w / 2, yy + b / 2, h / 2 + .05), (.05, b - .012, h + .1 + R(-.02, .02)), mau); yy += b
            K.hop((0, 1.3, h + .12), (w + .1, 2.7, .08), go); K.hop((0, -.07, h + .06), (w + .26, .20, .12), go); K.hop((0, -.06, hf + .02), ((w if not kieu else w * .56) * (.2 if not kieu else 1) + .16, .18, .10), go)
            for s in (-1, 1): K.hop((s * w / 2, -.05, hf * .36), (.13, .12, hf * .72 + .2), go); [K.hop((s * w * q, -.15, h - .02), (.09, .22, .16), go) for q in (.12, .34, .48)]
            def cua(cx, z0, cw, ch, o=2):
                add(mesh([(cx + sx * cw / 2, -.035, z0 + sz * ch) for sx, sz in ((-1, 0), (1, 0), (1, 1), (-1, 1))], [(0, 1, 2, 3)]), den_[0], smooth=False)
                for s in (-1, 1): K.hop((cx + s * (cw / 2 + .04), -.05, z0 + ch / 2), (.09, .10, ch + .16), go); K.hop((cx, -.05, z0 + (ch + .04 if s > 0 else -.04)), (cw + .22, .13, .09), go)
                K.hop((cx, -.045, z0 + ch / 2), (.035, .04, ch), go); [K.hop((cx, -.045, z0 + ch * i / (o + 1)), (cw, .04, .03), go) for i in range(1, o + 1)]
            for s in (-1, 1): cua(s * w * .28, h * .60, .46, .74); [K.hop((s * w * .28 + q * .40, -.06, h * .60 + .37), (.24, .04, .82), tuple(e * .8 for e in bien), (0, 0, q * -.25)) for q in (-1, 1)]
            cua(-w * .30, .42, .52, .82); cua(w * .30, .42, .52, .82)
            for s in (-1, 1):   # cua lat quan ruou
                K.hop((s * .19, -.05, .74), (.34, .05, .72), tuple(e * 1.2 for e in go)); [K.hop((s * .19, -.085, .50 + i * .075), (.27, .03, .045), mau, (.5, 0, 0)) for i in range(7)]
            add(mesh([(-.40, -.03, .10), (.40, -.03, .10), (.40, -.03, 1.42), (-.40, -.03, 1.42)], [(0, 1, 2, 3)]), den_[0], smooth=False); [K.hop((s * .45, -.06, .78), (.12, .12, 1.5), go) for s in (-1, 1)]; K.hop((0, -.06, 1.50), (1.02, .14, .12), go)
            hm = h * .50   # hien
            for i in range(int((w + .4) / .16)): K.hop((-w / 2 - .12 + i * .16, -.58, .06), (.145, 1.10, .07), tuple(e * 1.25 for e in go)); T.hop((-w / 2 - .12 + i * .16, -.56, hm + .13 + R(-.01, .01)), (.150, 1.16, .035), tuple(e * .85 for e in mau), (.17, 0, 0))
            K.hop((0, -1.08, hm), (w + .30, .11, .13), go)
            for q in (-1, -.36, .36, 1): K.hop((q * w / 2, -1.06, hm / 2), (.11, .11, hm), go); [K.hop((q * w / 2 + s * .13, -1.06, hm - .16), (.05, .06, .36), go, (0, s * .75, 0)) for s in (-1, 1)]
            for s in (-1, 1): [K.hop((s * w * .34, -1.06, zz), (w * .32, .05, .06), go) for zz in (.30, .56)]; [K.hop((s * w * (.21 + i * .052), -1.06, .33), (.035, .035, .48), go) for i in range(6)]
            zb = h + .34; K.hop((0, -.13, zb), (w * .60, .07, .44), bien); [K.hop((0, -.17, zb + s * .22), (w * .62, .05, .045), go) for s in (-1, 1)]; tam([(q[0] * .15, zb + q[1] * .15) for q in saopt(5, 1, .42)], .04, sk, -.20, .01); [tam([(sg * w * .19 + q[0] * .075, zb + q[1] * .075) for q in saopt(5, 1, .42)], .03, sk, -.19, .006) for sg in (-1, 1)]
            T.ra(vg); D.ra(vd); K.ra(vantho(.68, (3, 3, 3)))
            lathe([(0, .08), (.05, .08), (.09, .03), (.08, -.10), (0, -.12)], phat((1, .62, .2), 7), (.0, -.95, hm - .16), 20)
        dat(moi(f), (x, y, 0), (0, 0, goc)); den_diem(tuple(Vector((x, y, 0)) + Euler((0, 0, goc)).to_matrix() @ Vector((0, -.95, h * .50 - .36))), 26, (1, .50, .16), .1)
    for q in ((-3.42, 1.0, 1.08, 3.0, 2.5, (.44, .17, .075), 1, (.42, .03, .02)), (-3.62, 5.3, 1.12, 3.4, 2.7, (.26, .23, .20), 0, (.03, .20, .22)), (-3.7, 9.9, 1.2, 2.9, 2.5, (.46, .24, .10), 1, (.36, .05, .02)), (3.42, 1.2, -1.08, 3.3, 2.5, (.22, .26, .27), 0, (.45, .16, .03)), (3.62, 5.6, -1.12, 2.9, 2.7, (.45, .19, .08), 1, (.05, .16, .24)), (3.7, 10.2, -1.2, 3.5, 2.5, (.34, .12, .07), 0, (.4, .03, .02))): nha(*q)
    # thap gio
    th = go2((.16, .08, .045), (6, 6, 1), .7, 0); X0, Y0, Z0 = 1.55, 17, 6.1
    for sx in (-1, 1):
        for sy in (-1, 1): tube([(X0 + sx * .75, Y0 + sy * .75, 0), (X0 + sx * .14, Y0 + sy * .14, Z0 - .2)], .055, th, smooth=False)
    for i in range(6): z = .3 + i * .95; k, k2 = .75 - .61 * z / Z0, .75 - .61 * (z + .95) / Z0; tube([(X0 - k, Y0 - k, z), (X0 + k, Y0 - k, z)], .03, th, smooth=False); tube([(X0 - k, Y0 - k, z), (X0 + k2, Y0 - k2, z + .95)], .02, th, smooth=False); tube([(X0 + k, Y0 - k, z), (X0 - k2, Y0 - k2, z + .95)], .02, th, smooth=False)
    cq = tray((.42, .36, .30), (.2, .07, .02), .4, .52, .6)
    for i in range(18): t = i * TAU / 18; c0, s0 = math.cos(t), math.sin(t); add(mesh([(X0 + c0 * r - s0 * w_, Y0 - .35 + dy, Z0 + s0 * r + c0 * w_) for r, w_, dy in ((.24, -.05, 0), (.24, .05, .05), (1.15, .17, .09), (1.15, -.13, -.03))], [(0, 1, 2, 3)]), cq, smooth=False)
    vong((X0, Y0 - .33, Z0), .80, .02, sat()); vong((X0, Y0 - .33, Z0), .36, .02, sat()); ball((X0, Y0 - .38, Z0), .12, sat()); tam([(X0 + .2, Z0 - .04), (X0 + 1.7, Z0 - .04), (X0 + 2.2, Z0 - .4), (X0 + 2.2, Z0 + .4), (X0 + 1.7, Z0 + .04), (X0 + .2, Z0 + .04)], .03, cq, Y0 + .1, 0)
    # xuong rong co gan va gai
    xm = theomau(.55, .2, .3, (30, .3), sss=.1); gai = nen('gai', Roughness=.5)[0]; gai.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.9, .75, .5, 1)
    def than(P, r, G=13):
        P = [Vector(p) for p in net(P, 10)]; N = G * 8; V = np.zeros((len(P), N + 1, 3)); co = np.zeros((len(P), N + 1, 3)); q = None; g_ = []
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); q2 = t.to_track_quat('Z', 'Y') if q is None else tr.rotation_difference(t) @ q; q, tr = q2, t; e = i / (len(P) - 1); rr = r * (1 - max(0, (e - .86) / .14) ** 2.4) ** .5 * (.86 + .14 * min(1, e * 6)) + .002
            for j in range(N + 1):
                aa = j * TAU / N; k = abs(math.cos(aa * G / 2)); V[i, j] = p + q @ Vector((math.cos(aa), math.sin(aa), 0)) * rr * (.80 + .22 * k ** .8); co[i, j] = lerp((.012, .05, .022), (.10, .24, .075), k ** 1.5)
                if j % 8 == 0 and i % 2 == 0 and j < N: g_.append((Vector(V[i, j]), q @ Vector((math.cos(aa), math.sin(aa), 0)), t))
        luoi_(V, co, xm); v, f = [], []
        for p, n, t in g_:
            for _ in range(5): d = (n + Vector((R(-1, 1), R(-1, 1), R(-1, 1))) * .8).normalized() * R(.05, .085); s = d.cross(t).normalized() * .0035; k = len(v); v += [tuple(p - s), tuple(p + s), tuple(p + d)]; f.append((k, k + 1, k + 2))
        me = bpy.data.meshes.new('g'); me.from_pydata(v, [], f); add(me, gai, smooth=False)
    def xr(x, y, k):
        def f(): than([(0, 0, -.05), (.01, 0, .9), (0, 0, 2.15)], .23); than([(.12, 0, .78), (.44, 0, .80), (.56, 0, 1.02), (.56, 0, 1.58)], .135, 10); than([(-.12, 0, 1.0), (-.40, 0, 1.03), (-.52, 0, 1.22), (-.51, 0, 1.92)], .125, 10)
        dat(moi(f), (x, y, 0), (0, 0, R(-.3, .3)), k)
    xr(-1.72, 3.2, .66); xr(1.80, 6.8, .70); xr(-1.35, 12.5, .8)
    # thung ruou, banh xe, bui lan
    def thung(x, y, k):
        P = muot([(.26, 0), (.31, .16), (.335, .35), (.31, .54), (.26, .70)], 6); gt = go2((.30, .125, .045), (7, 7, .8), .55, .15); lathe([(0, .02)] + P + [(.23, .68), (0, .68)], gt, (x, y, 0), 72, gan=lambda a, z: 1 - .03 * (abs(math.sin(a * 9)) < .10), sc=(k,) * 3)
        for z, r in ((.07, .292), (.20, .325), (.50, .325), (.63, .292)): lathe([(r - .01, -.028), (r + .010, -.028), (r + .010, .028), (r - .01, .028)], sat(), (x, y, z * k), 64, sc=(k,) * 3)
    thung(-2.22, -.2, .95); thung(2.38, -.15, .95); thung(2.02, .35, .88)
    def bx():
        g = go2((.33, .15, .06), (3, 3, 3), .6, .1); vong((0, 0, 0), .56, .05, g); lathe([(.60, -.05), (.625, -.05), (.625, .05), (.60, .05)], sat(), N=72, rot=(rad(90), 0, 0)); lathe([(0, -.12), (.10, -.10), (.12, 0), (.10, .10), (0, .12)], g, N=32, rot=(rad(90), 0, 0)); [tube([(0, 0, 0), (.56 * math.cos(i * TAU / 12), 0, .56 * math.sin(i * TAU / 12))], .026, g, smooth=False) for i in range(12)]
    dat(moi(bx), (-1.80, .55, .56), (rad(-14), 0, rad(38)), .95)
    # anh sang: nang nguoc, troi hat, suong bui
    suong(36, -1, 6.5, (1, .27, .085), .38); suong(20, -1, 4.6, (1, .30, .10), .20); suong(9, -1, 3.2, (1, .42, .16), .13)
    nang((-.08, -1, -.19), 4.6, (1, .56, .24), .02); dien((-5, -9, 7), (0, 3, 1), 6, 620, (1, .56, .52)); dien((5, -8, 4), (0, 4, 1), 5, 300, (.62, .50, 1)); dien((0, 14, 9), (0, 2, 0), 7, 700, (1, .5, .2))

# ============================================================ MO VANG: duong ham
def h_movang():
    canh_nen((.10, .08, .16), .30); den0 = moi(h_den); [bpy.data.objects.remove(o) for o in den0 if o.type == 'LIGHT']; den0 = [o for o in C.objects if o.type != 'CAMERA']; lech = lambda y: .75 * math.sin(y * .15)
    # vach da
    A, B = 620, 460; Y, T = np.meshgrid(np.linspace(-5, 34, A), np.linspace(-.42, math.pi + .42, B), indexing='ij'); lx = .75 * np.sin(Y * .15); cx, cz = np.cos(T), np.sin(T); X, Z = cx * 3.25, cz * 3.5 + 1.1; n = fbm(X, Y, Z, .55, 3, 4); n2 = fbm(X, Y, Z, 1.7, 5, 14); n3 = np.abs(fbm(X, Y, Z, 1.1, 4, 24) - .5); d = 1.5 * (n - .5) + .75 * (n2 - .5) - .5 * n3 + .12 * (fbm(X, Y, Z, 6, 3, 34) - .5)
    mv = np.abs(fbm(X, Y * .8, Z, .75, 5, 44) - .5); ma = bac(.020, .010, mv + .05 * np.maximum(0, .52 - fbm(X, Y, Z, .5, 2, 54))) ; d += .05 * ma
    c = lerp((.030, .024, .036), (.20, .135, .125), bac(.34, .66, n2) * .75 + .25 * bac(.4, .6, n)); c = lerp(c, (1.0, .58, .13), ma); k = 1 - d / 3.4; luoi_(np.stack([X * k + lx, Y, Z * k], -1), np.concatenate([c, ma[..., None]], -1), theomau(.62, .25, .3, (9, .7)))
    A, B = 420, 300; Y, X = np.meshgrid(np.linspace(0, 1, A) ** 1.8 * 40 - 5, np.linspace(-3.6, 3.6, B), indexing='ij'); q = np.zeros_like(X); z = .22 * (fbm(X, Y, q, 1.0, 5, 6) - .5) + .10 * (fbm(X, Y, q, 7, 3, 16) - .5) + .10 * bac(1.0, 2.6, np.abs(X)); n = fbm(X, Y, q, 2.2, 5, 26); luoi_(np.stack([X + .75 * np.sin(Y * .15), Y, z - .03], -1), lerp((.045, .028, .024), (.21, .125, .08), n), theomau(.8, .1, .4, (18, .7)))
    dm = theomau(.7, .15, .3, (8, .5)); hs = [hondat(i, dm, (.15, .11, .105)) for i in range(6)]
    for i in range(900): y = -4 + 18 * R(0, 1) ** 1.6; s = R(-1, 1); x = s * 2.4; k = R(.02, .055) if abs(x) < 1.1 else R(.03, .16) * (1 + (abs(x) > 1.7)); add(hs[i % 6], None, (x + lech(y), y, .02), (R(0, 6), R(0, 6), R(0, 6)), (k, k, k * .8))
    # ray, ta vet
    gt = go2((.17, .095, .055), (1.2, 7, 7), .75, .05, .8, None); th = kim((.55, .50, .46), (.06, .028, .015), .34)
    for i in range(44): y = -4.4 + i * .60; dam((lech(y) - .98, y, .07), (lech(y) + .98, y + R(-.04, .04), .07), .13, .25, gt, i)
    for s in (-1, 1):
        P = [(lech(y) + s * .60, y, .16) for y in np.arange(-5, 32, .5)]
        for dz, r, kx in ((0, .055, 1), (.075, .022, 1), (.135, .045, 1)): tube([(x, y, z + dz) for x, y, z in P], r, th)
        for i in range(30): y = -4.4 + i * .60; ball((lech(y) + s * .69, y, .17), .035, sat(), (1, 1, .7), seg=10)
    # khung chong
    gc = [go2(c_, (4.5, 4.5, .55), .6, .12, .9) for c_ in ((.36, .185, .085), (.29, .145, .07), (.42, .23, .11))]; st = tray((.16, .15, .15), (.22, .08, .03), .4, .55, .8)
    for i in range(8):
        y = .5 + i * 3.1; dx = lech(y); m = gc[i % 3]
        for s in (-1, 1):
            dam((dx + s * 2.22, y, -.1), (dx + s * 2.02, y, 3.85), .36, .36, m, i * 3 + s); dam((dx + s * 2.04, y - .02, 2.85), (dx + s * 1.18, y - .02, 3.80), .20, .22, m, i * 5 + s)
            for z in (.55, 3.30): q = dx + s * (2.22 - .2 * (z + .1) / 3.95); o = add(mesh([(sx * .205, sy * .205, sz * .06) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]), st, (q, y, z), smooth=False); bev(o, .015); [ball((q + e * .11, y - .21, z), .032, sat(), seg=12) for e in (-1, 1)]
        dam((dx - 2.75, y, 4.0), (dx + 2.75, y, 4.0), .40, .38, m, i * 7 + 1); dam((dx - 1.5, y + .02, 4.02), (dx - 1.4, y + 3.1, 4.10), .18, .10, gc[(i + 1) % 3], i + 50); dam((dx + 1.1, y + .02, 4.06), (dx + 1.2, y + 3.1, 4.10), .20, .10, gc[(i + 2) % 3], i + 60)
    # den bao treo tren khung
    for i, s in ((0, -1), (1, 1), (2, -1), (3, 1), (4, -1)):
        y = .5 + i * 3.1; x = lech(y) + s * 1.30; z = 2.98; saochep(den0, (x, y - .28, z), (0, 0, s * .3), .30); tube([(x, y - .25, z + .36), (x, y - .2, 3.82)], .012, sat(), smooth=False); den_diem((x, y - .62, z - .05), 85 if i else 60, (1, .52, .17), .12); den_diem((x - s * .1, y + .5, z - .3), 70, (1, .50, .16), .2)
    [bpy.data.objects.remove(o) for o in den0]
    # pha le, dong vang, xe go
    ms = [keo((.24, .03, .62), (.70, .42, 1), .35, 1.1, .05), keo((.01, .28, .55), (.35, .85, 1), .35, 1.1, .05)]
    def tt(c, h, r, rot, m): v = [(r * q * math.cos(i * TAU / 6), r * q * math.sin(i * TAU / 6), z) for q, z in ((.82, -.1), (1, h * .68), (0, h)) for i in range(6)]; bev(add(mesh(v, [(j * 6 + i, j * 6 + (i + 1) % 6, j * 6 + 6 + (i + 1) % 6, j * 6 + 6 + i) for j in (0, 1) for i in range(6)]), m, c, rot, smooth=False), .01, 2)
    for x, y, k, m in ((-1.72, 2.1, 1, 0), (1.80, 1.7, .9, 1), (1.72, 5.2, 1.1, 0), (-1.75, 6.6, 1.1, 1), (-1.7, 10.5, 1.3, 0), (1.7, 9.4, 1.2, 1)):
        for i in range(9): a_ = R(-1, 1); tt((x + lech(y) + a_ * .28 * k, y + R(-.15, .15), 0), k * R(.35, .95) * (1 - .4 * abs(a_)), k * R(.06, .12), (R(-.25, .15), a_ * .65 + R(-.1, .1), R(0, 1)), ms[m])
        den_diem((x + lech(y), y - .5, .5), 9, (.6, .35, 1) if m == 0 else (.3, .75, 1), .1)
    v = vangtho(); goc = [cucvang(v, .05, 60 + i) for i in range(4)]
    for s in (-1, 1):
        for i in range(34): k = R(.10, .22); rr = R(0, 1) ** .6; a_ = R(0, TAU); add(goc[i % 4].data, v, (s * 2.12 + rr * .62 * math.cos(a_), -.75 + rr * .5 * math.sin(a_), .08 + .34 * (1 - rr)), (R(0, 6), R(0, 6), R(0, 6)), (k,) * 3)
    for i in range(26): y = R(-2.5, 7); add(goc[i % 4].data, v, (lech(y) + random.choice((-1, 1)) * R(.85, 1.6), y, .06), (R(0, 6), R(0, 6), R(0, 6)), (R(.03, .07),) * 3)
    [bpy.data.objects.remove(o) for o in goc]
    # cua ham: troi sang xa, tia bui
    x, y = np.meshgrid(np.linspace(-1, 1, 500), np.linspace(-1, 1, 500)); d = np.hypot(x, y * 1.05); a = bang(d, [(0, (3.4, 2.3, 1.1)), (.25, (2.2, 1.15, .36)), (.6, (.8, .28, .07)), (1.2, (.10, .03, .03))]); tranh(a, lech(34) - 4.6, lech(34) + 4.6, -2, 7, 33.5, 1.0)
    dien((lech(34), 32, 2.4), (0, 10, 1), 4, 2600, (1, .60, .26)); suong(24, -1, 6, (1, .46, .15), .30); suong(14, -1, 5, (1, .44, .16), .13); suong(7, -1, 4, (.9, .42, .2), .06); dien((-1, -8.5, 5), (0, 3, 1.4), 5, 330, (.86, .70, 1)); dien((3, -7, 2), (0, 3, 1), 4, 90, (1, .7, .5))

# ============================================================ XUONG KEO: xuong nau keo
def h_xuongkeo():
    canh_nen((.62, .34, .52), .38); K = {}
    for n in ('chanh', 'dau', 'sao', 'tim', 'nho'): random.seed(sum(map(ord, n))); K[n] = moi(globals()['h_' + n])
    goc = [o for ds in K.values() for o in ds]; random.seed(5)
    # tuong gach men, cua so vom
    m, b, nt = nen('gach', Roughness=.16, Coat_Weight=1, Coat_Roughness=.05); br = nt.nodes.new('ShaderNodeTexBrick'); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs[2].default_value = (rad(90), 0, 0); nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], br.inputs[0])
    for i, c in ((1, (.56, .085, .25)), (2, (.40, .045, .20)), (3, (.13, .015, .075))): br.inputs[i].default_value = rgba(c)
    br.inputs['Scale'].default_value = 1.5; br.inputs['Mortar Size'].default_value = .018; br.inputs['Mortar Smooth'].default_value = .4; nt.links.new(br.outputs[0], b.inputs['Base Color']); iv = nt.nodes.new('ShaderNodeInvert'); nt.links.new(br.outputs[1], iv.inputs[1]); bump(nt, b, iv.outputs[0], .5, .04)
    YT = 17; vom = lambda cx, w, z0, z1: [(cx - w, z0), (cx + w, z0)] + [(cx + w * math.cos(t), z1 + w * math.sin(t)) for t in kc(0, math.pi, 28)]
    add(mesh([(-12, YT, -1), (12, YT, -1), (12, YT, 13), (-12, YT, 13)], [(0, 1, 2, 3)]), m, smooth=False); dg = kim((.98, .62, .26), (.10, .04, .012), .2); dn = kim((1.0, .47, .25), (.12, .03, .012), .2); tr = son((.90, .80, .76), rough=.25)
    y, x = np.meshgrid(np.linspace(1, 0, 400), np.linspace(-1, 1, 300), indexing='ij'); may = bac(.48, .66, fbm2(300, 400, 4, 6, 8)); a = bang(y, [(0, (1.7, .95, .60)), (.4, (1.35, .55, .62)), (1, (.62, .28, .80))]) + may[..., None] * np.array((.5, .36, .30))
    for cx in (-3.55, 0.0, 3.55):
        P = vom(cx, 1.30, 1.4, 5.0); o = tranh(a, cx - 1.3, cx + 1.3, 1.4, 6.3, YT - .05, 1.0); bpy.data.objects.remove(o)
        v = [(px, YT - .05, pz) for px, pz in P]; me = bpy.data.meshes.new('cs'); me.from_pydata(v, [], [tuple(range(len(v)))]); u = me.uv_layers.new(); [setattr(l, 'uv', ((v[me.loops[i].vertex_index][0] - cx + 1.3) / 2.6, (v[me.loops[i].vertex_index][2] - 1.4) / 4.9)) for i, l in enumerate(u.data)]; mt = [q for q in bpy.data.materials if q.name.startswith('troi')][-1]; add(me, mt, smooth=False)
        vien(P, .13, tr, YT - .12); vien(P, .045, dg, YT - .26); [tube([(cx + q, YT - .10, 1.4), (cx + q, YT - .10, 5.0 + math.sqrt(1.69 - q * q))], .045, tr, smooth=False) for q in (-.65, 0, .65)]; [tube([(cx - 1.3, YT - .10, z), (cx + 1.3, YT - .10, z)], .045, tr, smooth=False) for z in (2.6, 3.8, 5.0)]
        dien((cx, YT - .6, 4), (cx * .3, 0, 0), 2.2, 620, (1, .72, .62))
    for z, r in ((.95, .10), (1.15, .05), (7.0, .14)): tube([(-12, YT - .1, z), (12, YT - .1, z)], r, dg, smooth=False)
    # san gach bong
    m, b, nt = nen('san', Roughness=.10, Coat_Weight=1, Coat_Roughness=.03); tc = nt.nodes.new('ShaderNodeTexCoord'); ck = nt.nodes.new('ShaderNodeTexChecker'); ck.inputs[3].default_value = 1.15; nt.links.new(tc.outputs['Object'], ck.inputs[0]); van = ramp(nt, nhieu(nt, 1.5, 9, 1.6), [(.40, (.50, .50, .50)), (.5, (1, 1, 1)), (.53, (.72, .72, .72)), (.62, (1, 1, 1))])
    ck.inputs[1].default_value = (.86, .66, .68, 1); ck.inputs[2].default_value = (.50, .045, .17, 1); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .7; nt.links.new(ck.outputs[0], mx.inputs[6]); nt.links.new(van, mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color']); add(mesh([(-14, -8, 0), (14, -8, 0), (14, 18, 0), (-14, 18, 0)], [(0, 1, 2, 3)]), m, (0, 0, -.28), (0, 0, rad(45)), smooth=False)
    # keo vien, ong kinh day keo
    ks = [keo(c, tuple(min(1, q * 1.4 + .25) for q in c), .15, .75, .06) for c in ((.88, .012, .07), (1, .40, .008), (.98, .66, .03), (.16, .62, .07), (.03, .34, .85), (.45, .05, .78), (.95, .16, .42))]; bi = []
    for k in ks: o = ball((0, 0, -90), 1, k, seg=24); bi.append(o.data); bpy.data.objects.remove(o)
    kn = kinh((1, .93, .96), .015)
    def ongk(P, r, n):
        Q = [Vector(p) for p in net(P, 10)]; tube([tuple(q) for q in Q], r, kn, smooth=False); L = [0]
        for a_, b_ in zip(Q, Q[1:]): L.append(L[-1] + (b_ - a_).length)
        def tai(s):
            i = max(1, min(len(Q) - 1, int(np.searchsorted(L, s)))); t = (s - L[i - 1]) / max(1e-6, L[i] - L[i - 1]); return Q[i - 1].lerp(Q[i], t), (Q[i] - Q[i - 1]).normalized()
        cho = []
        for _ in range(n * 14):
            p, d = tai(R(0, L[-1])); k = r * R(.30, .42); u = d.orthogonal().normalized(); w_ = d.cross(u); t = R(0, TAU); e = (r * .95 - k) * R(.2, 1) ** .5; p = p + (u * math.cos(t) + w_ * math.sin(t)) * e
            if all((p - q).length > (k + kq) * .90 for q, kq in cho): cho.append((p, k)); add(random.choice(bi), None, tuple(p), sc=(k,) * 3)
            if len(cho) >= n: break
        for s in np.linspace(0, L[-1], max(2, round(L[-1] / 1.5) + 1)):
            p, d = tai(s); e = d.to_track_quat('Z', 'Y').to_euler(); lathe([(r * .98, -.10), (r * 1.16, -.10), (r * 1.20, -.06), (r * 1.20, .06), (r * 1.16, .10), (r * .98, .10)], dg, tuple(p), 56, rot=e); [ball(tuple(p + Euler(e).to_matrix() @ Vector((r * 1.2 * math.cos(t), r * 1.2 * math.sin(t), 0))), r * .07, dg, seg=10) for t in kc(0, TAU, 8)[:-1]]
    ongk([(-3.05, 3, -.3), (-3.05, 3, 1.6), (-3.05, 3, 3.6), (-2.75, 3, 4.6), (-1.8, 3.1, 4.95), (-.4, 3.3, 5.0), (1.2, 3.6, 5.0), (3.6, 4, 5.0)], .33, 210); ongk([(3.3, 5.5, .6), (3.3, 5.5, 2.4), (3.3, 5.5, 4.6), (3.3, 5.5, 6.6)], .42, 120); ongk([(-1.95, 10, 1.6), (-1.95, 10, 4.0), (-1.95, 10, 8.5)], .42, 110)
    # noi dong nau keo
    def bon(x, y, k, ch, sr):
        def f():
            lathe(muot([(0, 0), (.62, .02), (.98, .30), (1.10, .80), (1.06, 1.24), (.98, 1.42)], 10), dn, N=128); lathe([(.96, 1.40), (1.14, 1.42), (1.16, 1.50), (1.02, 1.54), (.94, 1.50)], dg, N=128)
            for z, r in ((.80, 1.105), (.34, 1.02)): lathe([(r - .02, z - .05), (r + .025, z - .04), (r + .025, z + .04), (r - .02, z + .05)], dg, N=128); [ball(((r + .03) * math.cos(t), (r + .03) * math.sin(t), z), .026, dg, seg=12) for t in kc(0, TAU, 36)[:-1]]
            ball((0, 0, 1.40), .96, keo(*sr, .18, .7, .04, .25), (1, 1, .16)); [ball((R(-.6, .6), R(-.6, .6), 1.53), R(.04, .10), keo(*sr, .2, .8, .04), (1, 1, .5), seg=20) for _ in range(9)]
            if ch: lathe(muot([(1.02, 1.52), (.96, 1.78), (.66, 2.12), (.30, 2.28), (.16, 2.32)], 8) + [(.16, 2.8)], dn, N=128)
            lathe([(0, .0), (.17, 0), (.21, .04), (.20, .09), (.15, .11), (0, .11)], dg, (0, -1.10, .84), 48, rot=(rad(100), 0, 0)); lathe([(0, .0), (.145, 0), (0, .01)], nen('mat', Roughness=.2)[0], (0, -1.225, .86), 40, rot=(rad(100), 0, 0)); tube([(-.02, -1.25, .84), (.07, -1.25, .94)], .010, son((.7, .01, .02)), smooth=False)
            [tube([(.75 * math.cos(t), .75 * math.sin(t), .12), (.95 * math.cos(t), .95 * math.sin(t), -.30)], .07, dg) for t in (rad(-130), rad(-50), rad(60), rad(130))]
        dat(moi(f), (x, y, .02), (0, 0, 0), k)
    bon(-3.15, 7.6, 1.15, 0, ((.70, .015, .12), (1, .35, .50))); bon(2.75, 9.6, 1.25, 1, ((.9, .3, .01), (1, .7, .2))); bon(.35, 12.8, 1.10, 1, ((.9, .3, .01), (1, .7, .2)))
    for x, y, z in ((2.75, 9.6, 3.5), (.35, 12.8, 3.1)): tube([(x, y, z), (x, y, 5.6), (x + .2, y, 6.1), (x + 1.2, y, 6.3), (x + 5, y, 6.3)], .16, dn)
    # banh rang dong
    def rang(x, y, z, r, N, m, g):
        P = [(r * (1 if (i % 4) < 2 else .86) * math.cos((i + .5) * TAU / (N * 4) + g), r * (1 if (i % 4) < 2 else .86) * math.sin((i + .5) * TAU / (N * 4) + g)) for i in range(N * 4)]
        def f(): tam(P, .22, m, 0, .025); vong((0, -.02, 0), r * .72, .035, dg); lathe([(0, .22), (.13, .22), (.17, .12), (.24, .10), (.26, .0), (0, 0)], dg, N=48, rot=(rad(90), 0, 0), sc=(r,) * 3); [ball((r * .5 * math.cos(t), -.03, r * .5 * math.sin(t)), r * .13, sat(), (1, .3, 1), seg=24) for t in kc(0, TAU, 6)[:-1]]
        dat(moi(f), (x, y, z))
    rang(2.2, 14.5, 7.1, 1.15, 16, dn, 0); rang(.45, 14.6, 7.75, .72, 10, dg, .15); rang(-3.7, 14.5, 7.2, 1.0, 14, dn, .1)
    # bang chuyen voi keo that
    bd = son((.06, .012, .035), rough=.35); add(mesh([(-5, 1.55, .42), (5, 1.55, .42), (5, 2.65, .42), (-5, 2.65, .42)], [(0, 1, 2, 3)]), bd, smooth=False)
    for z, r, m in ((.45, .055, dg), (.0, .055, dg)): tube([(-6, 1.52, z), (6, 1.52, z)], r, m, smooth=False)
    tam([(-6, .02), (6, .02), (6, .43), (-6, .43)], .05, dn, 1.56, .01)
    for i in range(13): lathe([(0, .03), (.12, .03), (.145, .0), (.145, -.03)], dg, (-3.6 + .6 * i, 1.53, .22), 32, rot=(rad(90), 0, 0)); ball((-3.6 + .6 * i, 1.49, .22), .035, sat(), seg=12)
    ten = ['chanh', 'sao', 'dau', 'tim', 'nho']
    for i in range(11): n = ten[i % 5]; k = {'chanh': .30, 'dau': .28, 'sao': .27, 'tim': .27, 'nho': .27}[n]; saochep(K[n], (-3.25 + .65 * i + R(-.05, .05), 2.05, .42 + {'chanh': .17, 'dau': .28, 'sao': .26, 'tim': .29, 'nho': .30}[n]), (R(-.15, .05), 0, R(-.35, .35)), k)
    # dong keo hai goc truoc
    for s in (-1, 1):
        cho = []
        for _ in range(500):
            k = R(.09, .19); rr = R(0, 1) ** .6; t = R(0, TAU); p = Vector((s * 2.35 + rr * .75 * math.cos(t), -1.0 + rr * .6 * math.sin(t), -.28 + k + .42 * (1 - rr) * R(0, 1)))
            if all((p - q).length > (k + kq) * .88 for q, kq in cho): cho.append((p, k)); add(random.choice(bi), None, tuple(p), sc=(k,) * 3)
            if len(cho) > 46: break
        saochep(K['chanh' if s < 0 else 'tim'], (s * 1.95, -1.75, .02), (-.35, 0, s * .4), .30)
    [bpy.data.objects.remove(o) for o in goc]
    # den treo
    for x, y in ((-1.1, 6.5), (1.35, 8.5)): lathe(muot([(.06, .34), (.09, .22), (.30, .10), (.42, -.05)], 6), dn, (x, y, 4.3), 64); ball((x, y, 4.27), .13, phat((1, .82, .52), 9), seg=24); tube([(x, y, 4.6), (x, y, 9)], .015, sat(), smooth=False); den_diem((x, y, 4.05), 110, (1, .74, .48), .15)
    suong(15.5, -1, 9, (1, .46, .58), .16); suong(8.5, -1, 5, (1, .46, .56), .05)
    dien((-4, -7, 7.5), (0, 4, 1), 5, 900, (1, .90, .86)); dien((4, 0, 8), (0, 8, 1), 4, 620, (1, .74, .84)); dien((3, -8, 2), (0, 3, 1), 4, 160, (.9, .75, 1))

# ============================================================ lop o sanh
VT = lambda x, z: (x * .505, 0, (z - 1.95) * .505)
def h_xu():
    canh(); v = sangkim(kim((1.0, .72, .24), (.30, .11, .012), .24), (1, .52, .07), .34); xc = lambda: lathe([(0, .09), (.70, .09), (.73, .13), (.78, .15), (.92, .15), (.97, .11), (.97, -.11), (.92, -.15), (.78, -.15), (.73, -.13), (.70, -.09), (0, -.09)], v, N=180, gan=lambda a, z: 1 - .022 * (abs(z) < .12) * (math.sin(a * 60) > 0), rot=(rad(90), 0, 0))
    def f(): xc(); [tam([(q[0] * .42, q[1] * .42) for q in saopt(5, 1, .42)], .05, v, y, .015) for y in (-.13, .08)]; [ball((.61 * math.cos(t), y, .61 * math.sin(t)), .030, v, seg=12) for t in kc(0, TAU, 24)[:-1] for y in (-.09, .09)]
    g = moi(f)
    for x, z, k in ((-2.0, 3.9, .27), (1.9, 3.5, .32), (-1.25, 2.9, .20), (2.15, 2.2, .22), (-2.05, 1.9, .34), (1.3, 1.1, .20), (-1.6, .6, .24), (2.0, .4, .30), (.3, 4.0, .18)): saochep(g, VT(x, z), (R(-.7, .7), R(-.6, .6), R(-1, 1)), k * .56)
    [bpy.data.objects.remove(o) for o in g]
def h_lo():
    canh(); ks = [keo(c, tuple(min(1, q * 1.4 + .25) for q in c), .08, .6, .06) for c in ((.88, .012, .07), (1, .40, .008), (.98, .66, .03), (.16, .62, .07), (.03, .34, .85), (.45, .05, .78), (.95, .16, .42))]
    def lo(nap):
        lathe(muot([(0, .0), (.50, .0), (.62, .05), (.67, .18), (.67, .80), (.62, 1.02), (.47, 1.16), (.45, 1.24)], 8), kinh((1, .96, .97), .07), N=128); lathe([(0, .03), (.55, .035), (.60, .08), (.55, .10), (0, .09)], kinh((1, .96, .97), .16), N=96)
        lathe([(.42, 1.20), (.50, 1.19), (.52, 1.23), (.52, 1.32), (.49, 1.36), (.30, 1.42), (.10, 1.46), (0, 1.46)], nap, N=128); ball((0, 0, 1.54), .12, nap); [vong((0, 0, z), .525, .012, vang(), ngang=True) for z in (1.22, 1.33)]
        cho = []
        for _ in range(9000):
            k = R(.12, .15); rr = (.62 - k) * R(0, 1) ** .5; t = R(0, TAU); p = Vector((rr * math.cos(t), rr * math.sin(t), .10 + k + .82 * R(0, 1)))
            if all((p - q).length > (k + kq) * .86 for q, kq in cho): cho.append((p, k)); ball(tuple(p), k, random.choice(ks), seg=28)
    dat(moi(lo, son((.62, .01, .10), rough=.1)), (-1.85 * .505, 0, -1.08), k=.92 * .505); dat(moi(lo, son((.02, .20, .48), rough=.1)), (1.95 * .505, 0, -1.08), k=.80 * .505)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for ten in ('caoboi movang xuongkeo xu lo'.split() if TEN == 'het' else TEN.split(',')):
        random.seed(sum(map(ord, ten)))
        try: globals()['h_' + ten]()
        except Exception as e: import traceback; traceback.print_exc(); print('LOI', ten, flush=True); continue
        S.render.filepath = f'{OUT}/{ten}.png'; bpy.ops.render.render(write_still=True); print('HINH', ten, flush=True)
