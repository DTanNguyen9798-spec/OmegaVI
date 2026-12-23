# Canh Rong dau Ho: bien dao mot vong khep kin (t: 0..1), dat hai con, den, may anh, dung tung khung RGBA.
#   python3 canh.py <thu muc ra> [khung|a:b|danh sach 0,10,20]    RONG=1152 CAO=512 SPP=16 KHUNG=72 LONG=150000
import os, sys, math, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chung import *
import ho as HO, rong as RG
from mathutils import Vector

N = int(os.environ.get("KHUNG", 72)); RONG, CAO = int(os.environ.get("RONG", 1152)), int(os.environ.get("CAO", 512))
RC = 10.0; CC = RC * CAO / RONG   # vung nhin o mat phang y=0

# ======== Bien dao ========
# Moc: 0 guom nhau, .16 lay da, .30 lao toi, .40 va cham, .50 vung vuot, .63 bat lui, .78 tiep dat, 1 = 0
def K(*a): return vong(list(a))
# Ho: vi tri than (x cua goc ho trong canh, do cao), nghieng, khom
ho_x = K((0, 1.86), (.16, 2.02), (.30, 1.75), (.40, 1.45), (.50, 1.48), (.63, 1.74), (.78, 1.98), (.90, 1.90))
ho_z = K((0, 0), (.16, 0), (.22, .10), (.30, .66), (.40, .80), (.50, .60), (.63, .16), (.72, 0), (.90, 0))
ho_ng = K((0, .02), (.16, -.14), (.30, .32), (.40, .40), (.50, .12), (.63, .20), (.76, -.10), (.88, .02))
ho_khom = K((0, .08), (.16, .30), (.30, -.04), (.40, -.03), (.50, .02), (.63, .08), (.76, .26), (.88, .10))
ho_cong = K((0, 0), (.16, .07), (.30, -.04), (.40, -.06), (.50, .08), (.63, .02), (.76, .08))
ho_co = K((0, -.22), (.16, -.34), (.30, -.05), (.40, -.18), (.50, -.30), (.63, .05), (.78, -.28))
ho_dau = K((0, -.02), (.10, .08), (.16, -.06), (.30, -.02), (.40, -.12), (.50, -.28), (.63, .10), (.78, -.08), (.86, .20), (.93, .08))
ho_ngang = K((0, -.98), (.16, -.90), (.30, -.62), (.40, -.66), (.50, -.45), (.63, -.92), (.80, -1.0))
ho_ham = K((0, .12), (.07, .50), (.13, .44), (.18, .10), (.27, .55), (.36, .72), (.42, .60), (.52, .30), (.63, .55), (.72, .20), (.80, .25), (.85, .72), (.90, .60), (.95, .25))
# chan truoc: (dx, dy, dz, goc ban) so voi tu the nghi; x = phia truoc ho
ho_tx = K((0, (.10, 0, 0, 0)), (.16, (.02, 0, 0, 0)), (.24, (.30, .02, .50, -.9)), (.33, (.62, .05, .98, .5)), (.41, (.66, .05, .60, -.5)), (.48, (.36, 0, .10, -1.1)), (.58, (.30, .03, .40, -.4)), (.72, (.18, 0, 0, 0)), (.79, (.22, 0, .08, -.2)), (.86, (.40, .02, .48, -.2)), (.93, (.22, 0, .04, -.3)))   # chan gan may
ho_tg = K((0, (-.06, 0, 0, 0)), (.16, (-.08, 0, 0, 0)), (.24, (.12, 0, .30, -1.0)), (.33, (.42, .06, .62, -.6)), (.41, (.60, .10, 1.02, .55)), (.50, (.55, .06, .72, -.6)), (.57, (.36, 0, .20, -1.0)), (.70, (.02, 0, 0, 0)), (.88, (-.06, 0, 0, 0)))
ho_sx = K((0, (0, .02, 0, 0)), (.16, (.10, .02, 0, .1)), (.24, (-.12, .02, .0, -.25)), (.33, (-.52, .02, .22, .75)), (.42, (-.30, .02, .40, .55)), (.52, (.06, .02, .30, -.1)), (.65, (.02, .02, .04, 0)), (.78, (-.04, .02, 0, 0)))
ho_sg = K((0, (.14, 0, 0, 0)), (.16, (.22, 0, 0, .1)), (.24, (.02, 0, 0, -.3)), (.33, (-.34, 0, .12, .8)), (.42, (-.10, 0, .30, .5)), (.52, (.24, 0, .24, -.1)), (.65, (.20, 0, .02, 0)), (.78, (.10, 0, 0, 0)))
ho_vuot = K((0, .15), (.16, .2), (.30, 1.0), (.48, 1.0), (.62, .5), (.80, .15))
quat = K((0, 0), (.45, 0), (.60, 1.0), (.72, -.7), (.86, 0))   # quat duoi manh sau khi bat lui

def tu_the_ho(t):
    w = 2 * math.pi * t
    tx, tg, sx, sg = ho_tx(t), ho_tg(t), ho_sx(t), ho_sg(t)
    q = dict(nghieng=float(ho_ng(t)), khom=float(ho_khom(t)) + .012 * math.sin(3 * w), cong=float(ho_cong(t)), co=float(ho_co(t)), co_ngang=float(ho_ngang(t)),
             dau=float(ho_dau(t)), dau_lac=.10 * math.sin(2 * w) , ham=float(ho_ham(t)), tx=tx, tg=tg, sx=sx, sg=sg, vuotx=float(ho_vuot(t)), vuotg=float(ho_vuot(t - .04)))
    qu = float(quat(t)); qt = float(quat(t - .05))
    q['duoi_z'] = [.20 * math.sin(2 * w - i * .8) + .1 * qu for i in range(6)]
    q['duoi_y'] = [(.10 * math.sin(3 * w - i * .9) + (qu if i < 3 else qt) * .26 + (0 if i < 2 else .05)) for i in range(6)]
    return q
HS = 1.30; DAT = -1.86
def ra_ho(t):  # lat guong: ho quay mat sang trai, hoi xoay de thay mot phan nguc
    R = quay_z(.10) @ np.diag((-HS, HS, HS))
    return M(R, V(float(ho_x(t)), 0, DAT + float(ho_z(t))))

# Rong: khop co, goc dau, ham, cac diem dieu khien than
r_dau = K((0, (-1.90, -.1, .40)), (.16, (-2.50, -.1, .85)), (.30, (-2.20, -.1, .95)), (.40, (-1.45, -.15, .62)), (.50, (-1.55, -.1, .06)), (.63, (-2.28, -.1, .40)), (.78, (-2.18, -.1, .58)), (.84, (-1.74, -.1, .44)), (.92, (-1.90, -.1, .24)))
r_huong = K((0, -.05), (.16, -.10), (.30, -.26), (.40, -.32), (.50, .10), (.63, .34), (.78, -.05), (.90, .05))
r_ham = K((0, .22), (.08, .42), (.16, .18), (.28, .70), (.37, .80), (.43, .16), (.50, .55), (.60, .72), (.72, .24), (.81, .66), (.88, .72), (.94, .30))
# than: cac diem sau khop co (tuyet doi), y>0 la xa may
def diem(*p): return np.array(p, float)
r_than = K(
 (0,   diem((-2.20, .0, .48), (-2.62, .1, -.30), (-2.05, .1, -1.02), (-1.20, .2, -1.18), (-1.55, .45, -1.55), (-2.65, .5, -1.45), (-3.62, .4, -.62), (-3.72, .2, .42), (-3.05, .3, 1.22), (-2.10, .6, 1.42))),
 (.16, diem((-2.92, .0, .70), (-3.20, .1, -.15), (-2.55, .1, -.80), (-1.85, .2, -1.20), (-2.30, .45, -1.55), (-3.20, .5, -1.30), (-4.02, .4, -.45), (-3.98, .2, .60), (-3.25, .3, 1.40), (-2.30, .6, 1.48))),
 (.34, diem((-2.30, .0, 1.20), (-2.95, .0, .72), (-2.60, .1, -.20), (-1.85, .1, -.72), (-1.95, .3, -1.40), (-2.90, .5, -1.48), (-3.78, .4, -.85), (-4.05, .2, .10), (-3.55, .3, .92), (-2.75, .6, 1.02))),
 (.43, diem((-1.62, -.05, .96), (-2.38, .0, 1.02), (-2.72, .1, .28), (-2.20, .0, -.42), (-1.72, .1, -1.12), (-2.45, .35, -1.55), (-3.45, .4, -1.22), (-4.02, .3, -.38), (-3.80, .3, .58), (-3.05, .6, .95))),
 (.62, diem((-2.62, .0, .30), (-3.08, .1, -.45), (-2.45, .1, -1.02), (-1.55, .1, -.98), (-1.40, .4, -1.50), (-2.48, .5, -1.56), (-3.52, .4, -.98), (-3.95, .2, .02), (-3.55, .3, .98), (-2.65, .6, 1.32))),
 (.80, diem((-2.55, .0, .62), (-2.95, .1, -.18), (-2.40, .1, -.95), (-1.45, .2, -1.12), (-1.55, .45, -1.55), (-2.65, .5, -1.48), (-3.65, .4, -.72), (-3.85, .2, .30), (-3.22, .3, 1.20), (-2.30, .6, 1.45))))
# chan: co tay lech so voi diem than, huong ban, do xoe
c1x = K((0, (.55, -.35, -.38)), (.16, (.42, -.30, .02)), (.30, (.68, -.35, .22)), (.40, (.90, -.35, .10)), (.50, (.66, -.35, -.55)), (.63, (.50, -.3, -.20)), (.82, (.55, -.35, -.38)))
c1h = K((0, (1, 0, -.25)), (.16, (.6, 0, .6)), (.30, (.8, 0, .6)), (.40, (1, 0, -.1)), (.50, (.6, 0, -.85)), (.63, (.9, 0, -.2)), (.82, (1, 0, -.25)))
c1e = K((0, .35), (.16, .2), (.30, 1.0), (.42, .8), (.50, .9), (.63, .5), (.82, .35))
c2x = K((0, (.35, .3, -.45)), (.20, (.30, .3, -.20)), (.34, (.40, .3, .0)), (.45, (.85, .3, .0)), (.56, (.55, .3, -.40)), (.80, (.35, .3, -.45)))
c2h = K((0, (.9, 0, -.4)), (.34, (.7, 0, .7)), (.45, (1, 0, .05)), (.56, (.7, 0, -.7)), (.80, (.9, 0, -.4)))
s1x = K((0, (.55, -.3, -.22)), (.16, (.30, -.3, -.30)), (.40, (.66, -.3, -.12)), (.60, (.40, -.3, -.30)), (.80, (.55, -.3, -.22)))
s2x = K((0, (-.20, .3, -.40)), (.30, (-.35, .3, -.35)), (.55, (.10, .3, -.40)), (.80, (-.20, .3, -.40)))

def duong_rong(t):
    w = 2 * math.pi * t
    d = r_dau(t).copy(); h = float(r_huong(t))
    d = d + V(.03 * math.sin(2 * w), 0, .06 * math.sin(3 * w))
    c = r_than(t).copy()
    for i in range(len(c)):   # song lan tu dau toi duoi: 3 nhip moi vong
        a = .10 * min(1, i / 2)
        c[i] = c[i] + V(a * .6 * math.cos(3 * w - i * .9), a * .5 * math.sin(3 * w - i * .9), a * math.sin(3 * w - i * .9))
    lui = d - V(math.cos(h), 0, math.sin(h)) * .42
    ctrl = np.concatenate([(d + V(math.cos(h), 0, math.sin(h)) * .04)[None], lui[None], c])
    return d, h, spline(ctrl, 400)

def dat_rong(rg, t):
    w = 2 * math.pi * t
    d, h, C = duong_rong(t)
    rg.dau(d, h, float(r_ham(t)), 3 * w)
    rg.than(C, 3 * w)
    rg.chan('r_c1', .95, -1, c1x(t), c1h(t), float(c1e(t)), V(-.4, 0, -1))
    rg.chan('r_c2', 1.15, 1, c2x(t), c2h(t), float(c1e(t - .06)), V(-.4, 0, -1))
    rg.chan('r_s1', 4.3, -1, s1x(t), V(.9, 0, -.45), .4 + .3 * math.sin(2 * w), V(-.8, 0, .4))
    rg.chan('r_s2', 4.55, 1, s2x(t), V(.9, 0, -.45), .4 + .3 * math.sin(2 * w + 2), V(-.8, 0, .4))

# ======== Canh Blender ========
def dung_canh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; cy = sc.cycles
    cy.device = 'CPU'; cy.samples = int(os.environ.get("SPP", 16)); cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
    cy.max_bounces = 4; cy.diffuse_bounces = 2; cy.glossy_bounces = 3; cy.transparent_max_bounces = 8; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02
    sc.render.film_transparent = True; sc.render.resolution_x = RONG; sc.render.resolution_y = CAO
    sc.render.use_persistent_data = True
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .25
    sc.cycles_curves.shape = 'RIBBONS'
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
    bg = wd.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.055, .05, .075, 1); bg.inputs['Strength'].default_value = 1
    cam = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', cam); sc.collection.objects.link(o); sc.camera = o
    xa = 24; cam.sensor_width = 36; cam.lens = 36 * xa / RC
    cao = 1.4; o.location = (0, -xa, cao - .2); o.rotation_euler = (math.radians(90) - math.atan2(cao, xa), 0, 0)
    def den(loc, mau, nl, co):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = nl; l.color = mau; l.size = co
        o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = loc
        o.rotation_euler = Vector([-a for a in loc]).to_track_quat('-Z', 'Y').to_euler()
    den((1.0, -7, 4.5), (1, .93, .84), 620, 3.0)        # chinh, am, tren truoc
    den((-7, -5, -.5), (.62, .80, 1), 170, 4.0)         # phu lanh
    den((-5.0, 3.5, 2.8), (.12, .75, 1), 900, 1.6)      # vien xanh phia rong
    den((5.5, 3.2, 1.8), (1, .40, .06), 900, 1.6)       # vien cam phia ho
    den((0, 2.5, -3.5), (1, .55, .2), 220, 3.0)         # hat len
    den((0, 1.5, 4.5), (1, .95, .9), 300, 1.5)          # toc
    return sc

def tao_vat():
    return dict(
        ho_da=vat('ho_da', rough=.75, spec=.2),
        ho_long=vat('ho_long', rough=.55, spec=.25),
        r_da=vat('r_da', rough=.34, metal=.55, vay=19, vay_manh=.8),
        r_vay=vat('r_vay', rough=.27, metal=.72, coat=.3),
        vang=vat('vang', rough=.24, metal=.9),
        r_long=vat('r_long', rough=.45, spec=.35, phat=(.35, .05, .0), sang=.22),
        tron=vat('tron', rough=.3, spec=.5),
        
        mat_ho=vat('mat_ho', rough=.08, phat=(1, .42, .02), sang=1.4),
        mat_rong=vat('mat_rong', rough=.08, phat=(1, .22, .0), sang=2.0),
    )

def chieu(sc, p):  # diem canh -> phan so khung (0..1, goc tren trai)
    from bpy_extras.object_utils import world_to_camera_view
    c = world_to_camera_view(sc, sc.camera, Vector([float(x) for x in p])); return [round(c.x, 4), round(1 - c.y, 4)]

def main():
    ra = os.path.abspath(sys.argv[1]); os.makedirs(ra, exist_ok=True)
    a = sys.argv[2] if len(sys.argv) > 2 else f'0:{N}'
    ds = list(range(*map(int, a.split(':')))) if ':' in a else [int(x) for x in a.split(',')]
    sc = dung_canh(); mv = tao_vat()
    t0 = time.time()
    if os.environ.get('BIEN'):   # dung mot goc khung de soi chi tiet: x0,x1,y0,y1 (0..1, y tu duoi len)
        r = sc.render; r.use_border = True; r.use_crop_to_border = True
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = map(float, os.environ['BIEN'].split(','))
    ho = HO.Ho(mv['ho_da'], mv['ho_long'], mv['tron'], mv['mat_ho'], None, int(os.environ.get('LONG', 150000)))
    rg = RG.Rong(mv['r_da'], mv['r_vay'], mv['vang'], mv['r_long'], mv['tron'], mv['mat_rong'])
    print('dung luoi', time.time() - t0, flush=True)
    for i in ds:
        t = i / N; f = f'{ra}/k{i:03d}.png'
        if os.path.exists(f) and not os.environ.get('LAI'): continue
        t1 = time.time()
        q = tu_the_ho(t); m = ra_ho(t); ho.dat(q, m); dat_rong(rg, t)
        sc.render.filepath = f; bpy.context.view_layer.update()
        bpy.ops.render.render(write_still=True)
        # moc cho ky xao ve tren canvas: mom ho, mom rong, vuot
        moc = dict(homom=chieu(sc, ho.diem('dau', HO.D + V(.3, 0, -.1), m)), rongmom=chieu(sc, tai(rg.K, V(.85, 0, -.08))),
                   hovuot=chieu(sc, ho.diem('bantx', HO.chan_truoc(1)[3] + V(.15, 0, 0), m)), hovuot2=chieu(sc, ho.diem('bantg', HO.chan_truoc(-1)[3] + V(.15, 0, 0), m)),
                   homat=chieu(sc, ho.diem('dau', HO.D + V(.19, .09, .066), m)))
        json.dump(moc, open(f'{ra}/k{i:03d}.json', 'w'))
        print('khung', i, round(time.time() - t1, 1), 's', flush=True)

if __name__ == '__main__': main()
