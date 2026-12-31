# sungphu.py <thu muc goc> <thu muc ra> [ten,ten... | het]: dung sung va vien dan ban ca thanh phu dieu kim loai cham noi (Blender Cycles)
# Goc la hinh ve san cua g/luoi.js (node chupsung.js <dia chi may chu> <thu muc goc>): <vung>_s<bac>.png (880x880), <vung>_d<bac>.png (480x240).
# Giu nguyen dang tung khau cua tung vung; them khoi: vom than, vat canh tung mang, ranh theo net muc, hoa van cuon cham chim, vang thanh kim loai vang that.
# Phan quang mo (hao quang, duoi dan) giu nguyen cua hinh goc. Xong: python sungphu.py --xuat <thu muc ra> ghi webp vao ../bansung/lop (net) va ../bansungnho/lop (nhe).
import os, sys, math, glob, json, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd
G = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(G)

def cao_do(a):  # a: RGBA 0..1 vuong. Tra ve (mau lan ra mep, do cao, mat na khoi dac, do vang)
    W = a.shape[0]; k = W / 880; al = a[..., 3]; rgb = a[..., :3]
    dac = nd.binary_opening(al > .86, iterations=1)
    sang = rgb @ (.3, .59, .11)
    gx = sum(np.hypot(nd.sobel(rgb[..., i], 0), nd.sobel(rgb[..., i], 1)) for i in range(3))
    net = dac & ((sang < .16) | (gx > 1.5))  # net muc va ranh mau: ranh giua cac mang
    trong = nd.distance_transform_edt(dac)
    vom = np.minimum(trong / (70 * k), 1); vom = np.sqrt(np.clip(1 - (1 - vom) ** 2, 0, 1))
    d = np.minimum(nd.distance_transform_edt(dac & ~net) / (13 * k), 1); vat = np.sqrt(np.clip(1 - (1 - d) ** 2, 0, 1))  # vat tron canh tung mang
    # hoa van cuon: hai lop song xoan doi xung, chi o long mang rong
    y, x = np.mgrid[0:W, 0:W].astype(np.float32) / k; u = np.abs(x - 440); v = y
    s = np.sin(u / 7.5 + 2.4 * np.sin(v / 17)) * np.sin(v / 7.5 + 2.4 * np.sin(u / 17))
    hoa = np.clip(1 - np.abs(s) * 4, 0, 1) * np.clip((nd.distance_transform_edt(dac & ~net) / k - 7) / 6, 0, 1)
    h = vom * .10 + vat * .035 + hoa * .0048 + (sang - .5) * .006
    h = nd.gaussian_filter(h * dac, 1.2 * k)
    mx, mn = rgb.max(-1), rgb.min(-1); bao = (mx - mn) / (mx + 1e-6)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    vang = np.clip((r - b - .18) * 4, 0, 1) * np.clip((g - b - .08) * 5, 0, 1) * (g < r * 1.05) * np.clip((bao - .3) * 4, 0, 1)
    ix = nd.distance_transform_edt(~(al > .95), return_distances=False, return_indices=True)
    return rgb[ix[0], ix[1]], h, dac, vang

def dung(goc, ra, ten):
    import bpy
    from mathutils import Vector
    im = Image.open(f'{goc}/{ten}.png').convert('RGBA'); w, h_ = im.size; W = max(w, h_)
    vuong = Image.new('RGBA', (W, W)); oy = (W - h_) // 2; vuong.paste(im, (0, oy))
    a = np.asarray(vuong, np.float32) / 255
    rgb, H, dac, vang = cao_do(a)
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = int(os.environ.get('MAU', 20)); c.use_denoising = True; c.max_bounces = 4
    sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = W
    sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.render.image_settings.color_mode = 'RGBA'
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.0; cam.location = (0, 0, 5); sc.collection.objects.link(cam); sc.camera = cam
    def den(loc, size, e, col):
        l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new('l', l); o.location = loc; sc.collection.objects.link(o)
        o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    # den doi xung trai phai la chinh: sung xoay trong game nen anh sang khong duoc lech han mot ben
    den((-1.7, 1.6, 2.4), 1.0, 55, (1, .95, .86)); den((1.9, .4, 1.8), 1.0, 32, (1, .78, .5)); den((0, -2.4, 1.4), 1.4, 20, (.6, .75, 1))
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; nt = wd.node_tree
    tc = nt.nodes.new('ShaderNodeTexCoord'); wv = nt.nodes.new('ShaderNodeTexWave'); wv.bands_direction = 'X'; wv.inputs['Scale'].default_value = .9; wv.inputs['Distortion'].default_value = 3
    rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (.16, .13, .14, 1); rp.color_ramp.elements[1].color = (1, .93, .8, 1)
    bg = nt.nodes['Background']; nt.links.new(tc.outputs['Generated'], wv.inputs[0]); nt.links.new(wv.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .85
    N = min(W, 520); q = np.linspace(0, W - 1, N).astype(int); Hn = H[np.ix_(q, q)]; T = nd.binary_dilation(dac, iterations=2)[np.ix_(q, q)]
    X, Y = np.meshgrid(np.linspace(-1, 1, N), np.linspace(1, -1, N)); ve = np.stack([X.ravel(), Y.ravel(), Hn.ravel()], 1)
    i = np.arange(N * N).reshape(N, N); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1); f = f[T[:-1, :-1] & T[1:, :-1] & T[1:, 1:] & T[:-1, 1:]]
    me = bpy.data.meshes.new(ten); me.from_pydata(ve.tolist(), [], f.tolist()); uv = me.uv_layers.new(); vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi)
    uv.data.foreach_set('uv', np.stack([(ve[:, 0] + 1) / 2, (ve[:, 1] + 1) / 2], 1)[vi].ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    sc.collection.objects.link(bpy.data.objects.new(ten, me))
    mt = bpy.data.materials.new(ten); mt.use_nodes = True; n = mt.node_tree; b = n.nodes['Principled BSDF']; L = n.links.new
    def anh(arr, cs):
        img = bpy.data.images.new('i', W, W); img.colorspace_settings.name = cs; r = np.ones((W, W, 4), np.float32); r[..., :3] = arr if arr.ndim == 3 else arr[..., None]
        img.pixels.foreach_set(r[::-1].ravel()); img.update(); t = n.nodes.new('ShaderNodeTexImage'); t.image = img; return t.outputs[0]
    vg = np.clip(vang, 0, 1)[..., None]; vang_that = np.array((1.0, .76, .33), np.float32) * (.45 + .6 * (rgb @ (.3, .59, .11))[..., None])
    mau = rgb * (1 - vg * .7) + vang_that * vg * .7
    L(anh(mau.astype(np.float32), 'sRGB'), b.inputs['Base Color'])
    b.inputs['Metallic'].default_value = .82; b.inputs['Roughness'].default_value = .26
    b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .05
    L(anh(mau.astype(np.float32), 'sRGB'), b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .10
    me.materials.append(mt); sc.render.filepath = f'{ra}/{ten}.tam.png'; bpy.ops.render.render(write_still=True)
    # ghep: khoi dac lay hinh dung, hao quang va duoi dan giu hinh goc
    r = np.asarray(Image.open(sc.render.filepath).convert('RGBA'), np.float32) / 255; os.remove(sc.render.filepath)
    m = nd.gaussian_filter(dac.astype(np.float32), .7) * r[..., 3]
    mo = a[..., 3] * (1 - nd.binary_erosion(dac, iterations=1))  # phan con lai cua hinh goc
    al = m + mo * (1 - m); c_ = (r[..., :3] * m[..., None] + a[..., :3] * (mo * (1 - m))[..., None]) / np.maximum(al, 1e-4)[..., None]
    kq = Image.fromarray((np.clip(np.dstack([c_, al]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').crop((0, oy, w, oy + h_))
    kq.save(f'{ra}/{ten}.png'); print('XONG', ten, flush=True)

def xuat(ra):  # net: dung co hinh goc; nhe: thu mot nua
    for thu, k in (('bansung', 1), ('bansungnho', 2)):
        os.makedirs(f'{A}/{thu}/lop', exist_ok=True)
        for p in sorted(glob.glob(ra + '/*.png')):
            if os.path.basename(p).startswith(('khongchien_s', 'khongchien_d', 'thietgiap_s', 'thietgiap_d')): continue  # hai tro nay dung hinh chu du an (xedot2.py)
            im = Image.open(p).convert('RGBA')
            if k > 1: im = im.convert('RGBa').resize((im.width // k, im.height // k), Image.LANCZOS).convert('RGBA')
            im.save(f'{A}/{thu}/lop/{os.path.basename(p)[:-4]}.webp', 'WEBP', quality=68, alpha_quality=60, method=6)

def bam():  # ma bam doan ve sung, de, dan trong g/luoi.js de test biet khi nao phai dung lai
    js = open(os.path.join(A, '..', '..', 'g', 'luoi.js'), encoding='utf8').read()
    doan = js[js.index('const LU_MUC ='):js.index('// Phu dieu kim loai cham noi')] + js[js.index('const luSungVe ='):js.index('function luDanVe(')]
    return hashlib.sha256(doan.encode()).hexdigest()[:12]

if __name__ == '__main__':
    if sys.argv[1] == '--xuat': xuat(sys.argv[2])
    elif sys.argv[1] == '--bam': json.dump({'ve': bam()}, open(os.path.join(G, 'bansung.json'), 'w'), separators=(',', ':'))
    else:
        goc, ra = sys.argv[1:3]; chon = sys.argv[3] if len(sys.argv) > 3 else 'het'; os.makedirs(ra, exist_ok=True)
        ds = sorted(os.path.basename(p)[:-4] for p in glob.glob(goc + '/*.png')) if chon == 'het' else chon.split(',')
        for t in ds:
            if not os.path.exists(f'{ra}/{t}.png'): dung(goc, ra, t)
