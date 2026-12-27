# Bau Cua bo "men ngoc, vien vang": sau con vat dang trang suc noi (dung lai net ve va khoi cua baucua_xx.py),
# mat xuc xac, bat dia ba vien xuc xac, nen o sanh. Thay hinh cua baucua_xx.py / baucua_that.py cho tro Bau Cua.
#   python baucua_ngoc.py <thu muc tam> <con|mat|san|nen|het>   dung PNG
#   python baucua_ngoc.py <thu muc tam> xuat                    nen webp vao du an (xong chay sanhnho.py)
import os, sys, math
_D = os.path.dirname(os.path.abspath(__file__))
_s = open(_D + '/baucua_xx.py', encoding='utf8').read()
exec(_s.split('\nos.makedirs(RA')[0])

VANG = np.array((1., .66, .24), np.float32)
VIEN = .034   # vien vang ngoai cung
# mau men rieng tung con: sang va trong hon bo cu, nai doi sang ho phach cho khoi toi
MAUS = dict(DO=(.62, .006, .030), CAM=(1.0, .20, .008), LAM=(.006, .13, .72), NGOC=(.006, .36, .15), NAU=(.36, .10, .016), HO=(1.0, .42, .018), LUC=(.004, .19, .17), DEN=(.008, .006, .012))
globals().update(MAUS)


def lieu_ngoc():
    """Mot vat lieu: mau, chat (kim loai, nham, bong) va do tu sang cua men (gia do trong cua ngoc)."""
    m = bpy.data.materials.new('ngoc'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    def att(t): a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = t; return a
    r = nt.nodes.new('ShaderNodeSeparateColor'); L(att('chat').outputs['Color'], r.inputs[0])
    L(att('mau').outputs['Color'], b.inputs['Base Color']); L(att('phat').outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1
    L(r.outputs[0], b.inputs['Metallic']); L(r.outputs[1], b.inputs['Roughness']); L(r.outputs[2], b.inputs['Coat Weight']); b.inputs['Coat Roughness'].default_value = .03
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; n.inputs['Detail'].default_value = 6; c = nt.nodes.new('ShaderNodeTexCoord'); L(c.outputs['Object'], n.inputs['Vector'])
    u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .10; u.inputs['Distance'].default_value = .015; L(n.outputs['Fac'], u.inputs['Height']); L(u.outputs['Normal'], b.inputs['Normal'])
    return m


def tam(con, m, rong, nga=True):
    """Trang suc noi: than phong, men vom sang giua, chi vang, vien vang day va thanh ben (nga=True: kham vao mat nga)."""
    t = CON[con](); men, px = t.men, 2 / N
    vo = t.vo - VIEN                                                  # mep ngoai cua vien vang
    k = em(men, -px, px)[..., None]
    than = np.sqrt(np.clip(-vo / .26, 0, 1)) * (.05 if nga else .12)  # phong ca khoi
    o = np.clip(-men, 0, .12) / .12
    z_men = -.012 + .060 * np.sqrt(np.clip(o * (2 - o), 0, 1))         # moi o men la mot giot ngoc
    gan = np.minimum(np.clip(men, 0, .022), np.clip(-vo, 0, .022)) / .022
    z_chi = .010 + .018 * np.sqrt(np.clip(gan, 0, 1))
    z = than + z_men * (1 - k[..., 0]) + z_chi * k[..., 0]
    loi = em(o, .0, .95)[..., None]; van = may_mau()[..., None]
    mau = np.clip(t.mau * (.30 + 1.0 * loi + .5 * (van - .5)), 0, 1)
    phat = t.mau * (.30 * em(o, .25, 1)[..., None] * (.4 + 1.2 * van)) * (1 - k)   # long ngoc sang
    mau = mau * (1 - k) + VANG * k
    chat = np.array((0, .10, 1.)) * (1 - k) + np.array((1, .23, 0.)) * k
    trong = vo < 0
    if nga:
        ng = (~trong)[..., None]; ran = np.exp(-np.clip(vo, 0, 1) / .020)[..., None]
        z = np.where(trong, z, -.012 * ran[..., 0]); mau = np.where(ng, NGA * (1 - .6 * ran), mau); phat = np.where(ng, 0, phat); chat = np.where(ng, np.array((0, .22, .7)), chat)
        z = z * (1 - em(np.maximum(np.abs(X), np.abs(Y)), .985, .999))
    I = np.arange(N * N).reshape(N, N); F = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1)
    if not nga: F = F[trong[:-1, :-1] & trong[1:, 1:] & trong[1:, :-1] & trong[:-1, 1:]]
    F = F.reshape(-1, 4); V = np.stack([X, Y, z], -1).reshape(-1, 3).astype(np.float32)
    mau = mau.reshape(-1, 3); phat = phat.reshape(-1, 3); chat = chat.reshape(-1, 3)
    if not nga:
        d = np.zeros(N * N, bool); d[F.ravel()] = True; doi = np.cumsum(d) - 1; F = doi[F]; V, mau, phat, chat = V[d], mau[d], phat[d], chat[d]
        # thanh ben bang vang: canh chi thuoc mot mat la mep ngoai, keo xuong
        E = np.stack([F, np.roll(F, -1, 1)], -1).reshape(-1, 2); n = len(V)
        _, idx, dem = np.unique(np.sort(E, 1) @ np.array((n, 1), np.int64), return_index=True, return_counts=True)
        B = E[idx[dem == 1]]; ds = np.unique(B); so = np.full(n, -1); so[ds] = n + np.arange(len(ds))
        duoi = V[ds].copy(); duoi[:, 2] = -.085
        V = np.vstack([V, duoi]); F = np.vstack([F, np.c_[B[:, 1], B[:, 0], so[B[:, 0]], so[B[:, 1]]]])
        for a in ('mau', 'phat', 'chat'):
            v = {'mau': mau, 'phat': phat, 'chat': chat}[a]; them = np.tile({'mau': VANG * .8, 'phat': (0, 0, 0), 'chat': (1, .3, 0)}[a], (len(ds), 1))
            v = np.vstack([v, them])
            if a == 'mau': mau = v
            elif a == 'phat': phat = v
            else: chat = v
    V = V * rong
    me = bpy.data.meshes.new(con); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); me.update(calc_edges=True); me.validate()
    ghi(me, mau, chat); me.attributes.new('phat', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[phat, np.ones(len(phat))].astype(np.float32).ravel())
    me.materials.append(m); ob = bpy.data.objects.new(con, me); bpy.context.scene.collection.objects.link(ob); return ob


def den_ngoc():
    """Den phong kim hoan: nhieu tam sang nho cho vang va men loe manh."""
    den(1.1, 48, (1, .93, .82), (-1.8, 1.9, 2.3))
    den(2.6, 16, (.55, .70, 1), (2.4, -1.4, 1.3))
    den(.35, 7, (1, 1, 1), (-.6, .8, 1.7))
    den(1.6, 34, (1, .62, .22), (1.6, 2.0, .9))
    den(3.0, 22, (1, .80, .52), (.3, -2.6, 1.8))


def con_(con):
    moi(); tam(con, lieu_ngoc(), .5, False); den_ngoc(); chup('con_' + con, 1.02, 512, (0, -2.4, 10))


def mat_(con): moi(); vien({'tren': con}, lieu_ngoc()); den_mat(); chup('mat_' + con, .985, 512)


# ---------- bat dia xuc xac ----------
def mau_don(mau, kl=0., nham=.2, bong=1.):
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*mau, 1); b.inputs['Metallic'].default_value = kl; b.inputs['Roughness'].default_value = nham
    b.inputs['Coat Weight'].default_value = bong; b.inputs['Coat Roughness'].default_value = .04
    return m


def tien(profile, mats, chon, ten):
    """Vat tron xoay: profile [(r, z)], chon(i) -> so vat lieu cua dai i."""
    n = 160; V = [(r * math.cos(a), r * math.sin(a), z) for r, z in profile for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(profile) - 1) for j in range(n)]
    me = bpy.data.meshes.new(ten); me.from_pydata(V, [], F); me.update()
    for m in mats: me.materials.append(m)
    for p in me.polygons: p.use_smooth = True; p.material_index = chon(p.index // n)
    o = bpy.data.objects.new(ten, me); bpy.context.scene.collection.objects.link(o); return o


def vong(r, day, z, m):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=day, major_segments=200, minor_segments=20, location=(0, 0, z)); o = bpy.context.object; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o


def san():
    """Dia son mai vien vang, ba vien xuc xac, nap bat mo nghieng phia sau."""
    global N, X, Y
    N = 300; X, Y = [a.astype(np.float32) for a in np.meshgrid(np.linspace(-1, 1, N), np.linspace(-1, 1, N), indexing='ij')]   # chin mat xuc xac nho: luoi thua cho du bo nho
    moi(); s = bpy.context.scene; s.cycles.samples = 128
    vang = mau_don((1., .62, .20), 1, .2, 0); den_ = mau_don((.022, .004, .004), 0, .12); do = mau_don((.33, .004, .008), 0, .14)
    tien([(0, .02), (1.62, .02), (1.66, .03), (1.90, .24), (2.02, .28), (2.08, .22), (1.86, -.04), (1.55, -.16), (1.45, -.30), (0, -.30)], [den_, vang, do], lambda i: {0: 0, 1: 0, 2: 2, 3: 1, 4: 1, 5: 2, 6: 2, 7: 1, 8: 1}[i], 'dia')
    for r, d, z in ((2.03, .045, .265), (1.66, .022, .04), (1.45, .030, -.28), (1.20, .010, .022), (1.12, .006, .022)): vong(r, d, z, vang)
    xx = lieu_ngoc()
    for con3, cho, goc, co in ((('bau', 'ga', 'nai'), (-.62, -.30), 24, .92), (('cua', 'tom', 'ca'), (.64, -.22), -28, .92), (('ga', 'nai', 'bau'), (.04, .62), 8, .86)):
        o = vien(dict(zip(('tren', 'truoc', 'phai'), con3)), xx); o.scale = (co,) * 3; o.location = (*cho, .02 + co / 2); o.rotation_euler = (0, 0, math.radians(goc))
    # nap bat: nua vo cau, dai vang, num ngoc
    R = 1.28; P = [(R * math.cos(a), R * .82 * math.sin(a)) for a in np.linspace(0, math.pi / 2 - .12, 24)] + [(.14, R * .82), (.0, R * .82)]
    nap = [tien(P, [do, vang], lambda i: 1 if i in (0, 1, 5) else 0, 'bat'), vong(R, .06, 0, vang), vong(R * math.cos(.30), .022, R * .82 * math.sin(.30), vang), vong(.30, .045, R * .80, vang)]
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.22, segments=48, ring_count=24, location=(0, 0, R * .82 + .14)); q = bpy.context.object; q.data.materials.append(mau_don((.004, .30, .13), 0, .06)); nap.append(q)
    for p in q.data.polygons: p.use_smooth = True
    goc = bpy.data.objects.new('nap', None); s.collection.objects.link(goc)
    for o in nap: o.parent = goc
    goc.location = (.25, 1.95, .92); goc.rotation_euler = (math.radians(-46), math.radians(-14), 0); goc.scale = (.98,) * 3
    for co, w, mau, cho in ((2.5, 260, (1, .90, .74), (-4, -3.5, 5)), (4, 90, (.55, .68, 1), (5, -2, 2)), (2, 260, (1, .50, .16), (-3.5, 4, 2.4)), (1.4, 180, (1, .72, .35), (4, 4, 2)), (.8, 40, (1, 1, 1), (.5, -1, 5))):
        den(co, w, mau, cho)
    cd = bpy.data.cameras.new('c'); cd.lens = 85; c = bpy.data.objects.new('c', cd); s.collection.objects.link(c); s.camera = c
    el = math.radians(36); dich = Vector((0, .42, .55)); c.location = dich + Vector((0, -math.cos(el), math.sin(el))) * 12.2; c.rotation_euler = (dich - c.location).to_track_quat('-Z', 'Y').to_euler()
    s.render.resolution_x = s.render.resolution_y = max(48, int(960 * NHANH)); s.render.filepath = f'{RA}/san.png'; bpy.ops.render.render(write_still=True); print('XONG san', flush=True)


def nen():
    """Nen o sanh: nhung do sam, den am roi giua, hoa tiet vong vang mo, bui vang."""
    from PIL import Image, ImageDraw, ImageFilter
    n = 640; y, x = np.mgrid[0:n, 0:n] / n; dx, dy = x - .5, y - .41; r = np.hypot(dx, dy)
    hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    t = np.clip(r / .62, 0, 1)[..., None]
    c = hx('#8a1f16') * (1 - t) + hx('#14030a') * t
    c += np.exp(-(r / .21) ** 2)[..., None] * (hx('#ffb44a') - c) * .55
    # vong son mai va nan hoa rat mo
    goc = np.arctan2(dy, dx)
    hoa = np.maximum(np.clip(1 - np.abs(np.sin(r * 74)) * 7, 0, 1) * np.clip((r - .22) * 6, 0, 1), np.clip(np.sin(goc * 24) * 3 - 2.2, 0, 1) * np.clip((r - .2) * 5, 0, 1)) * np.clip(1 - r / .66, 0, 1)
    c += hoa[..., None] * (hx('#ffd27a') - c) * .42
    im = Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8), 'RGB').convert('RGBA')
    rs = np.random.RandomState(11)
    for so, co, mo, sang in ((26, (8, 22), 5, 46), (60, (2, 6), 1.4, 130), (90, (.6, 1.8), .4, 220)):
        l = Image.new('RGBA', (n, n), (255, 190, 90, 0)); a = Image.new('L', (n, n)); d = ImageDraw.Draw(a)
        for _ in range(so):
            px, py, q = rs.uniform(0, n), rs.uniform(0, n), rs.uniform(*co); d.ellipse((px - q, py - q, px + q, py + q), fill=int(rs.uniform(.35, 1) * sang))
        l.putalpha(a.filter(ImageFilter.GaussianBlur(mo))); im.alpha_composite(l)
    im.convert('RGB').save(f'{RA}/canh.png'); print('XONG nen')


# ---------- xuat vao du an ----------
def xuat():
    from PIL import Image, ImageDraw, ImageFilter
    G = os.path.join(_D, '..')

    def luu(im, f, q=84):
        im.save(os.path.join(G, f), quality=q, alpha_quality=90, method=6); print(f, im.size, os.path.getsize(os.path.join(G, f)) // 1024, 'KB')

    def mo(t): return Image.open(os.path.join(RA, t + '.png')).convert('RGBA')

    def thu(im, px): return im.convert('RGBa').resize((px, px), Image.LANCZOS).convert('RGBA')

    def bong(im, mau=(20, 0, 6), mo_=.022, lech=.018, dam=.75):   # bong do mem duoi vat
        w = im.width; a = im.getchannel('A')
        b = Image.new('RGBA', im.size, (*mau, 0)); n_ = Image.new('L', im.size); n_.paste(a, (0, round(w * lech)))
        b.putalpha(n_.filter(ImageFilter.GaussianBlur(w * mo_)).point(lambda v: int(v * dam))); b.alpha_composite(im); return b

    cs = {}
    for c in 'nai bau ga ca cua tom'.split():
        im = mo('con_' + c); cs[c] = im
        luu(thu(im, 192), f'baucua/lop/con{c}.webp', 88)
        luu(thu(bong(im), 288), f'trong/lop/bc{c}.webp', 86)
        luu(thu(mo('mat_' + c), 256).convert('RGBA'), f'baucua/lop/mat{c}.webp', 86)

    def dat(khung, im, cx, cy, co):
        px = round(khung.width * co); khung.alpha_composite(thu(im, px), (round(khung.width * cx - px / 2), round(khung.height * cy - px / 2)))

    canh = Image.open(os.path.join(RA, 'canh.png')).convert('RGB'); luu(canh, 'baucua/lop/o_canh.webp', 78)
    s = mo('san'); s = s.crop(s.getbbox()); v = round(max(s.size) * 1.14); v_ = Image.new('RGBA', (v, v)); v_.alpha_composite(s, ((v - s.width) // 2, (v - s.height) // 2))
    san_ = Image.new('RGBA', (640, 640)); dat(san_, bong(v_, mo_=.026, lech=.024), .5, .41, .79); luu(san_, 'baucua/lop/o_bau.webp', 82)
    ring = Image.new('RGBA', (640, 640))
    for c, cx, cy, co in CHO_O: dat(ring, bong(cs[c]), cx, cy, co)
    luu(ring, 'baucua/lop/o_cua.webp', 82)


# cho sau con quanh bat dia trong khung vuong cua o; khop BC_QUANH trong g/sanhsong.js
CHO_O = (('nai', .235, .16, .23), ('ga', .765, .16, .23), ('ca', .12, .39, .215), ('tom', .88, .39, .215), ('bau', .215, .62, .25), ('cua', .785, .62, .26))

os.makedirs(RA, exist_ok=True)
if CAN == 'xuat': xuat()
else:
    for c in CAN.split(','):
        if c in ('con', 'het'): [con_(x) for x in CON]
        if c in ('mat', 'het'): [mat_(x) for x in CON]
        if c in ('san', 'het'): san()
        if c in ('nen', 'het'): nen()
        if c.startswith('con_'): con_(c[4:])
