# xuthat.py <thu muc tam>: xu vang va xu bac cham noi cho ban ca (Blender Cycles). 16 khung quay x 2 hang (vang, bac).
# Mat xu: vanh noi, vong chuoi hat, rong cuon om ngoc (ve bang toan, khong chep mau nao), canh xu khia rang.
# Ghi ../ca/lop/xu.webp (o 72px, moi may) va ../bansung/lop/xu.webp (o 144px, man day diem). Xong chay python3 sanhnho.py. Thay che do 'xu' cua bansung.py.
import os, sys, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
G = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(G)

def mat_xu(n=800):  # do cao mat xu, toa do -1..1
    y, x = np.mgrid[1:-1:n * 1j, -1:1:n * 1j]; r = np.hypot(x, y); a = np.arctan2(y, x)
    S = lambda lo, hi, v: np.clip((v - lo) / (hi - lo), 0, 1)
    h = .045 * S(.84, .87, r) * (1 - S(.965, .995, r))  # vanh
    h += .012 * np.exp(-((r - .905) / .012) ** 2) * -1
    hat = (np.hypot((r - .775) / .033, (((a * 44 / (2 * math.pi)) % 1) - .5) / .33) ); h = np.maximum(h, .024 * np.sqrt(np.clip(1 - hat ** 2, 0, 1)))
    def dot(cx, cy, rr, cao):  # them mot chom cau
        nonlocal h
        d = np.hypot(x - cx, y - cy) / rr; m = d < 1; h = np.where(m, np.maximum(h, cao * np.sqrt(np.clip(1 - d * d, 0, 1))), h)
    # than rong: xoan om ngoc, to dan tu duoi toi dau, vay xep lop, gai lung
    N = 420
    for i in range(N):
        t = i / (N - 1); q = -2.3 + t * 5.35; R = .50 + .05 * math.sin(t * 13); w = .022 + .098 * math.sin(math.pi / 2 * min(1, t * 1.15)) ** 1.2
        cx, cy = R * math.cos(q), R * math.sin(q); d = np.hypot(x - cx, y - cy)
        m = d < w
        vay = .010 * (1 - ((t * 46 + np.abs(np.hypot(x, y) - R) / w * .9) % 1))
        h = np.where(m, np.maximum(h, .048 * np.sqrt(np.clip(1 - (d / w) ** 2, 0, 1)) + vay), h)
        if i % 14 == 7 and t < .9:
            for k in range(6): u = k / 5; dot(math.cos(q + u * .05) * (R + w + u * .06), math.sin(q + u * .05) * (R + w + u * .06), .028 * (1 - u * .75), .03)
    # dau: mom, ham, sung, rau, mat
    q = -2.3 + 5.35; hx, hy = .5 * math.cos(q), .5 * math.sin(q); tx, ty = -math.sin(q), math.cos(q); ox, oy = math.cos(q), math.sin(q)
    P = lambda u, v: (hx + tx * u + ox * v, hy + ty * u + oy * v)
    for i in range(60):
        u = i / 59; dot(*P(u * .30, .02 - .03 * u), .12 * (1 - .55 * u), .068 * (1 - .3 * u))
        dot(*P(.06 + u * .22, -.085 - .06 * u), .055 * (1 - .5 * u), .045)  # ham duoi
        dot(*P(-u * .26, .10 + .14 * u ** 1.5), .032 * (1 - .8 * u), .058)  # sung
        dot(*P(.02 - u * .22, .06 + .08 * u + .04 * math.sin(u * 7)), .022 * (1 - .7 * u), .042)  # bom
        dot(*P(.28 + .14 * u, .02 + .15 * math.sin(u * 3.6)), .016 * (1 - .7 * u), .038)  # rau
        dot(*P(-.04 - u * .2, -.07 - .09 * u + .03 * math.sin(u * 6)), .02 * (1 - .7 * u), .04)
    dot(*P(.08, .05), .036, .095); dot(*P(.29, .02), .032, .072)
    for c in (-1.6, .1, 1.7):  # ba bo chan vuot
        bx, by = .36 * math.cos(c), .36 * math.sin(c)
        for i in range(20): u = i / 19; dot(math.cos(c) * (.48 - .16 * u), math.sin(c) * (.48 - .16 * u), .038 * (1 - .4 * u), .038)
        for k in (-1, 0, 1):
            for i in range(12): u = i / 11; dot(bx - math.cos(c + k * .9) * u * .09, by - math.sin(c + k * .9) * u * .09, .018 * (1 - .8 * u), .034)
    # ngoc o giua va lua quanh ngoc
    dot(0, 0, .17, .075)
    for k in range(8):
        g = k * math.pi / 4
        for i in range(24): u = i / 23; b = g + u * .9; l = .17 + u * .11; dot(math.cos(b) * l, math.sin(b) * l, .03 * (1 - .85 * u), .03)
    # nen: tia cham chim
    h += (r < .73) * (h < .004) * .004 * np.clip(np.sin(a * 48), 0, 1)
    return nd.gaussian_filter(h, 1.1)

def dung(T):
    import bpy
    from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = 24; c.use_denoising = True; c.max_bounces = 4
    sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 288
    sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.render.image_settings.color_mode = 'RGBA'
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.08; cam.location = (0, 0, 5); sc.collection.objects.link(cam); sc.camera = cam
    for loc, size, e, col in (((-1.6, 1.8, 2.6), 1.2, 75, (1, .96, .88)), ((2.2, -.6, 1.6), 1.0, 40, (1, .8, .55)), ((.4, -2.2, 1.2), 1.4, 22, (.65, .78, 1))):
        l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new('l', l); o.location = loc; sc.collection.objects.link(o); o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; nt = wd.node_tree
    tc = nt.nodes.new('ShaderNodeTexCoord'); wv = nt.nodes.new('ShaderNodeTexWave'); wv.bands_direction = 'X'; wv.inputs['Scale'].default_value = .8; wv.inputs['Distortion'].default_value = 2.5
    rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (.14, .1, .07, 1); rp.color_ramp.elements[1].color = (1, .94, .82, 1)
    bg = nt.nodes['Background']; nt.links.new(tc.outputs['Generated'], wv.inputs[0]); nt.links.new(wv.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .9
    H = mat_xu(); N = 360; q = np.linspace(0, H.shape[0] - 1, N).astype(int); Hn = H[np.ix_(q, q)]
    def chat(ten, mau, ho):  # ho: do cao -> toi trong long, sang tren noi
        m = bpy.data.materials.new(ten); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; L = n.links.new
        at = n.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'cao'; mr = n.nodes.new('ShaderNodeMapRange'); mr.inputs[2].default_value = .05; L(at.outputs['Fac'], mr.inputs[0])
        rmp = n.nodes.new('ShaderNodeValToRGB'); rmp.color_ramp.elements[0].color = (*ho, 1); rmp.color_ramp.elements[1].color = (*mau, 1); L(mr.outputs[0], rmp.inputs[0]); L(rmp.outputs[0], b.inputs['Base Color'])
        b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = .24
        L(rmp.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .09
        return m
    mats = {'v': chat('v', (1.0, .68, .22), (.42, .19, .025)), 'b': chat('b', (.86, .89, .94), (.22, .25, .32))}
    def xu(m):
        ve = []; f = []; cao = []
        X, Y = np.meshgrid(np.linspace(-1, 1, N), np.linspace(1, -1, N)); R = np.hypot(X, Y)
        k = np.where(R > .985, .985 / np.maximum(R, 1e-6), 1)  # o ngoai vong tron thi ep vao mep
        for dau in (1, -1):
            off = len(ve); z = dau * (.075 + Hn)
            ve += np.stack([(X * k * dau).ravel(), (Y * k).ravel(), z.ravel()], 1).tolist(); cao += Hn.ravel().tolist()
            i = np.arange(N * N).reshape(N, N) + off; q4 = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1)
            giu = (R[:-1, :-1] < .995) | (R[1:, 1:] < .995) | (R[1:, :-1] < .995) | (R[:-1, 1:] < .995); f += q4[giu].tolist()
        off = len(ve); M = 720; t = np.linspace(0, 2 * math.pi, M, endpoint=False); rr = .985 + .018 * (np.sin(t * 90) > 0)  # canh khia rang
        for z in (.085, .055, -.055, -.085):
            rz = rr if abs(z) < .06 else np.full(M, .985)
            ve += np.stack([rz * np.cos(t), rz * np.sin(t), np.full(M, z)], 1).tolist(); cao += [.035] * M
        for lop in range(3):
            for j in range(M): k2 = (j + 1) % M; f.append([off + lop * M + j, off + (lop + 1) * M + j, off + (lop + 1) * M + k2, off + lop * M + k2])
        me = bpy.data.meshes.new('xu'); me.from_pydata(ve, [], f); at = me.attributes.new('cao', 'FLOAT', 'POINT'); at.data.foreach_set('value', np.array(cao, np.float32))
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(m); o = bpy.data.objects.new('xu', me); sc.collection.objects.link(o); return o
    os.makedirs(T, exist_ok=True)
    for ten, m in mats.items():
        o = xu(m)
        for k in range(16):
            o.rotation_euler = (.16, 2 * math.pi * k / 16 + .02, 0); sc.render.filepath = f'{T}/{ten}{k:02d}.png'; bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(o)

def xuat(T):
    for o, ra, q in ((72, f'{A}/ca/lop/xu.webp', 84), (144, f'{A}/bansung/lop/xu.webp', 82)):
        S = Image.new('RGBA', (16 * o, 2 * o))
        for j, t in enumerate('vb'):
            for k in range(16): S.paste(Image.open(f'{T}/{t}{k:02d}.png').convert('RGBA').convert('RGBa').resize((o, o), Image.LANCZOS).convert('RGBA'), (k * o, j * o))
        os.makedirs(os.path.dirname(ra), exist_ok=True); S.save(ra, 'WEBP', quality=q, alpha_quality=70, method=6); print(ra, S.size, os.path.getsize(ra) // 1024, 'KB')

if __name__ == '__main__':
    T = os.path.abspath(sys.argv[1])
    if 'xuat' not in sys.argv[2:]: dung(T)
    xuat(T)
