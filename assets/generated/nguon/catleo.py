# Hinh ben trong tro Cao The (h0..h6, khung, phu) va Leo Thap (cua, den, bay, leo, da, tuong).
# python catleo.py <thu muc png> het          dung moi hinh; thay het bang ten cach nhau dau phay (caothe/h0,leothap/cua)
# python catleo.py <thu muc png> xuat [ten]   nen webp vao ../<tro>/lop
# Can bpy, pillow. NHANH=.5 dung thu nho, LUONG so luong CPU (nhu sauo.py). Vat lieu, den, khoi lay tu sauo.py.
import sys, os
OUT, VIEC_ = sys.argv[1], sys.argv[2]
DAY = os.path.dirname(os.path.abspath(__file__))
# ten: (co anh xuat, chat luong webp)
XUAT = {**{f'caothe/h{k}': (200, 90) for k in range(7)}, 'caothe/khung': (720, 86), 'caothe/phu': (600, 84),
        'leothap/cua': (180, 90), 'leothap/den': (180, 90), 'leothap/bay': (180, 90), 'leothap/leo': (180, 90), 'leothap/da': (200, 90), 'leothap/tuong': (760, 78)}
if VIEC_ == 'xuat':
    from PIL import Image
    for t in (sys.argv[3].split(',') if len(sys.argv) > 3 else XUAT):
        n, q = XUAT[t]; tro, ten = t.split('/'); im = Image.open(os.path.join(OUT, t.replace('/', '-') + '.png')).convert('RGBA')
        im = im.resize((n, round(n * im.height / im.width)), Image.LANCZOS)
        im.putalpha(im.getchannel('A').point(lambda a: 0 if a < 3 else a))
        if im.getextrema()[3][0] == 255: im = im.convert('RGB')
        p = os.path.join(DAY, '..', tro, 'lop', ten + '.webp'); im.save(p, quality=q, method=6); print(t, im.size, os.path.getsize(p) // 1024, 'KB')
    sys.exit()
# sauo.py dung hinh ngay khi nap: chi lay phan truoc danh sach viec
sys.argv = ['sauo.py', OUT, OUT]
exec(compile(open(os.path.join(DAY, 'sauo.py'), encoding='utf8').read().split('# ====================== DANH SACH')[0], 'sauo.py', 'exec'))

def canh(px, rong, cao=None, trong=True, mau=64):  # khung vuong goc, khong phoi canh: canh hinh khop o CSS
    moi(px, rong, trong, (.50, .42, .36), .75 if trong else .1, mau); c = S.camera.data; c.type = 'ORTHO'; c.ortho_scale = max(rong, cao or rong)
    if cao: S.render.resolution_y = int(px * NHANH * cao / rong)

def nghieng(x=0, y=0, z=0, s=1.0, loc=(0, 0, 0)): return nhom(loc, tuple(math.radians(a) for a in (x, y, z)), s)

def phang(o):
    for p in o.data.polygons: p.use_smooth = False
    return o

def vong(P, r, m, y=0.0, cha=None): return ong([(x, y, z) for x, z in P + P[:1]], [r] * (len(P) + 1), m, cha=cha, doan=2)

def den_hinh(k=1.0): den_studio(k); area((0, -8, 1), 110 * k, 5, (1, .97, .92))

# ====================== CAO THE: bay hinh ======================
VANG = (1, .62, .13)
def h_vuongmien():
    canh(400, 2.9); den_hinh(1.1); g = nghieng(17, 0, 0, 1, (0, 0, -.12)); vg = vang(.2, VANG, False); do_ = ngoc_m((.80, .004, .03)); lam = ngoc_m((.02, .22, .85))
    n, nv = 200, 10; dinh = 5
    def ham(u, t):
        x = (u * dinh / (2 * PI) + .25 * dinh + .5) % 1; nhon = 1 - abs(2 * x - 1)
        cao = .42 + .70 * nhon ** 1.3; r = .93 + .20 * t * cao
        return (r * math.cos(u), r * math.sin(u), -.45 + t * cao)
    v = [ham(2 * PI * i / n, j / nv) for j in range(nv + 1) for i in range(n)]
    o = them(luoi_me(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(nv) for i in range(n)]), vg, cha=g)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .07; s.offset = 0
    them(tien([(0, .42), (.35, .40), (.66, .26), (.80, 0), (.80, -.45)], 72), vo((.20, .002, .02), (.55, .006, .04), scale=3, rough=.6, hat=40, coat=.1), cha=g)
    for z, r in ((-.72, .075), (-.40, .06)): xuyen(.97, r, vg, (0, 0, z), (0, 0, 0), cha=g)
    them(tien([(.93, -.72), (.99, -.66), (.99, -.46), (.93, -.40)], 96), vg, cha=g)
    for i in range(dinh):
        u = 2 * PI * i / dinh - PI / 2; cau(.115, (1.14 * math.cos(u), 1.14 * math.sin(u), .70), do_ if i % 2 == 0 else lam, cha=g, seg=24); xuyen(.085, .03, vg, (1.13 * math.cos(u), 1.13 * math.sin(u), .60), (0, 0, 0), cha=g)
        cau(.15, (1.0 * math.cos(u), 1.0 * math.sin(u), -.10), do_, sc=(1, 1, 1.35), cha=g, seg=20)
    for i in range(15):
        u = 2 * PI * i / 15 - PI / 2; cau(.085, (1.0 * math.cos(u), 1.0 * math.sin(u), -.56), (lam, do_, M((.95, .93, .88), 0, .15, Coat_Weight=1))[i % 3], cha=g, seg=16)

def h_ngoc():  # giac cuc: tung mat mot sac xanh nen ro giac o co nho
    canh(400, 2.9); den_hinh(1.0); g = nghieng(16, 0, 0, 1.06, (0, 0, .04)); random.seed(4); n = 8
    vong_ = lambda r, z, lech: [(r * math.cos(2 * PI * (i + lech) / n), r * math.sin(2 * PI * (i + lech) / n), z) for i in range(n)]
    A, B, D, E = vong_(.66, .62, .5), vong_(1.0, .40, 0), vong_(1.2, .12, .5), vong_(.62, -.52, 0); day = (0, 0, -1.18)
    F = [A[::-1]]
    for i in range(n):
        j = (i + 1) % n; h = (i - 1) % n
        F += [(A[h], B[i], A[i]), (A[i], B[i], D[i]), (A[i], D[i], B[j]), (B[i], D[h], D[i]), (D[h], E[i], D[i]), (D[i], E[i], E[j]), (E[i], day, E[j])]
    sac = [(.01, .16, .62), (.02, .32, .85), (.05, .52, .95), (.30, .78, 1), (.70, .93, 1), (.01, .22, .75)]
    for k, f in enumerate(F):
        c = sac[4] if k == 0 else random.choice(sac)
        me = bpy.data.meshes.new('f'); me.from_pydata(f, [], [tuple(range(len(f)))])
        them(me, M(c, .1, .06, Coat_Weight=1, Emission_Color=(*c, 1), Emission_Strength=.42), cha=g)
    canh_ = M((.75, .95, 1), 0, .1, Emission_Color=(.7, .93, 1, 1), Emission_Strength=.7)
    for V in (A, D): ong(V + V[:1], [.018] * (n + 1), canh_, cha=g, doan=1)

def h_chuong():
    canh(400, 2.9); den_hinh(1.05); g = nghieng(9, 9, 0, 1, (0, 0, -.06)); vg = vang(.17, (1, .60, .10), False)
    them(tien([(0, .95), (.22, .93), (.42, .82), (.54, .58), (.60, .25), (.68, -.10), (.82, -.42), (1.06, -.70), (1.12, -.80), (1.08, -.88), (.92, -.84), (.70, -.50), (.0, -.40)], 128), vg, cha=g)
    for r, z, w in ((.625, .16, .04), (.665, .02, .03), (1.10, -.79, .075)): xuyen(r, w, vg, (0, 0, z), (0, 0, 0), cha=g)
    cau(.25, (0, -.05, -.95), vang(.25, (.85, .38, .05), False), cha=g)
    do_ = son((.80, .010, .02), .2); xuyen(.15, .05, vg, (0, 0, 1.08), cha=g)
    for s in (-1, 1):  # no lua do
        cau(.36, (s * .36, -.34, .98), do_, sc=(1.0, .42, .62), cha=g, rot=(0, s * .35, 0)); cau(.12, (s * .34, -.47, .97), M((.32, .002, .01), 0, .5), sc=(1.4, .4, .6), cha=g, rot=(0, s * .35, 0))
        tam([(0, 0), (s * .16, .03), (s * .42, -.52), (s * .27, -.47), (s * .17, -.60)], .05, do_, loc=(0, -.50, .92), vat=.015, cha=g)
    cau(.17, (0, -.46, .97), do_, sc=(1, .7, 1), cha=g)

def h_long(than=(.80, .006, .012), sang=(1, .03, .01), manh=.12, vg=None, tua=(.80, .01, .02)):
    g = nghieng(6, 0, 0, 1, (0, 0, .10)); vg = vg or vang(.2, VANG, False)
    m = mat('lua', than, 0, .32, Coat_Weight=.6, Emission_Color=(*sang, 1), Emission_Strength=manh)[0]
    them(mat_xoay(lambda u, t: ((1 + .055 * abs(math.cos(6 * u)) ** .7) * (.20 + .88 * math.sin(PI * t) ** .72) * math.cos(u), (1 + .055 * abs(math.cos(6 * u)) ** .7) * (.20 + .88 * math.sin(PI * t) ** .72) * math.sin(u), -.74 * math.cos(PI * t)), 144, 48), m, cha=g)
    for k in range(12):
        u = PI * k / 6; ong([((.20 + .88 * math.sin(PI * t) ** .72 + .012) * math.cos(u), (.20 + .88 * math.sin(PI * t) ** .72 + .012) * math.sin(u), -.74 * math.cos(PI * t)) for t in (i / 14 for i in range(15))], [.022] * 15, vg, cha=g, doan=3)
    for s in (-1, 1): them(tien([(0, s * .66), (.50, s * .66), (.56, s * .72), (.54, s * .82), (.42, s * .90), (0, s * .92)][::s], 72), vg, cha=g)
    xuyen(.12, .035, vg, (0, 0, 1.03), cha=g)
    for i in range(9):
        a = 2 * PI * i / 9; ong([(.15 * math.cos(a), .15 * math.sin(a), -.90), (.19 * math.cos(a), .19 * math.sin(a), -1.42)], [.05, .035], M(tua, 0, .5), cha=g)
    xuyen(.17, .05, vg, (0, 0, -.98), (0, 0, 0), cha=g)

def h_denlong(): canh(400, 2.9); den_hinh(1.05); h_long()

def h_sao():
    canh(400, 2.9); den_hinh(1.0); g = nghieng(-6, 0, 0, 1.0, (0, 0, -.08)); P = [((1.22 if i % 2 == 0 else .60) * math.sin(PI * i / 5), (1.22 if i % 2 == 0 else .60) * math.cos(PI * i / 5)) for i in range(10)]
    vg = vang(.2, VANG, False); tam(P, .22, vg, loc=(0, .08, 0), vat=.05, cha=g)
    for i in range(10):  # mat vat sang toi xen nhau
        a, b = P[i], P[(i + 1) % 10]; c = (.62, .10, 1) if i % 2 else (.30, .02, .72); me = bpy.data.meshes.new('f')
        me.from_pydata([(0, -.62, 0), (a[0] * .88, -.05, a[1] * .88), (b[0] * .88, -.05, b[1] * .88)], [], [(0, 1, 2)])
        them(me, M(c, .05, .14, Coat_Weight=1, Emission_Color=(*c, 1), Emission_Strength=.22), cha=g)
    vong(P, .06, vg, -.06, cha=g)

def h_co():
    canh(400, 2.9); den_hinh(1.05); g = nghieng(-6, 0, 8, .98, (0, 0, .14)); la = vo((.006, .20, .02), (.02, .42, .05), (.10, .62, .08), scale=1.5, rough=.2, hat=30, hat_noi=.12, coat=1); gan = M((.35, .85, .25), 0, .35)
    ong([(0, .1, 0), (.12, .08, -.75), (.50, .02, -1.38)], [.075, .07, .085], M((.03, .30, .04), 0, .35, Coat_Weight=.5), cha=g)
    for k in range(4):  # la hinh tim phong, day khuyet
        h = nghieng(0, 45 + 90 * k, 0); h.parent = g
        def ham(u, t):
            x = 16 * math.sin(u) ** 3 / 16; z = (13 * math.cos(u) - 5 * math.cos(2 * u) - 2 * math.cos(3 * u) - math.cos(4 * u)) / 16
            s = math.sin(PI * t); return (.62 * x * s, -.20 * math.cos(PI * t) * -1, .60 + (.52 * z + .02) * s)
        them(mat_xoay(ham, 72, 28), la, cha=h)
        ong([(0, -.17, .12), (0, -.235, .45), (0, -.225, .80)], [.030, .024, .006], gan, cha=h)
    cau(.13, (0, -.16, 0), gan, cha=g)

def h_xu():
    canh(400, 2.9); den_hinh(1.0); g = nghieng(6, 0, 20, 1.17); vg = vang(.2, VANG, False); sam = M((.50, .20, .03), 1, .35); ngang = (PI / 2, 0, 0)
    them(tien([(0, -.12), (.95, -.12), (1.0, -.06), (1.0, .10), (.95, .17), (.84, .17), (.80, .10), (0, .10)], 128), vg, (0, 0, 0), ngang, cha=g)
    them(tien([(.40, 0), (.78, 0), (.78, .02), (.40, .02)], 128), sam, (0, -.10, 0), ngang, cha=g)
    vong(bo(.27, .27, .05), .07, vg, -.13, cha=g); tam(bo(.26, .26, .03), .02, M((.03, .008, .02), 0, .6), loc=(0, -.12, 0), vat=0, cha=g)
    for i in range(4):  # bon canh hoa noi
        a = i * PI / 2; cau(.15, (.57 * math.sin(a), -.13, .57 * math.cos(a)), vg, sc=(1.25, .5, .75), cha=g, rot=(0, a, 0))
        b = a + PI / 4; cau(.085, (.60 * math.sin(b), -.13, .60 * math.cos(b)), vg, sc=(1, .6, 1), cha=g)

# ====================== CAO THE: khung, lop phu ======================
O, LE, KHE = 28.8, 4.8, 2.0  # % be rong khung: o, le, khe. CSS .ct-khung dung dung ba so nay
def v_khung():
    canh(960, 10, mau=56); den_studio(1.7); area((0, -9, 0), 330, 9, (1, .93, .86)); vg = vang(.24, (1, .58, .15), False)
    tam(bo(4.92, 4.92, .55), .5, son((.09, .008, .14), .3), loc=(0, .1, 0), vat=.1)
    tam(bo(4.62, 4.62, .36), .1, vo((.045, .004, .09), (.09, .010, .16), scale=2, rough=.6, hat=60, coat=.1), loc=(0, -.17, 0), vat=0)
    vong(bo(4.72, 4.72, .46), .20, vg, -.20); vong(bo(4.55, 4.55, .34), .045, vg, -.36)
    ngoc = ngoc_m((.80, .004, .03)); nen = M((.030, .004, .065), 0, .5, Emission_Color=(.10, .012, .20, 1), Emission_Strength=.35)
    for sx in (-1, 1):
        for sz in (-1, 1): cau(.21, (sx * 4.62, -.40, sz * 4.62), vg, sc=(1, .6, 1)); cau(.13, (sx * 4.62, -.52, sz * 4.62), ngoc, seg=16)
    for i in range(3):
        for j in range(3):
            x, z = ((-50 + LE + O / 2 + i * (O + KHE)) / 10, (50 - LE - O / 2 - j * (O + KHE)) / 10); P = [(x + a, z + b) for a, b in bo(O / 20, O / 20, .24)]
            tam(P, .02, nen, loc=(0, -.23, 0), vat=0); vong([(x + a, z + b) for a, b in bo(O / 20 - .02, O / 20 - .02, .24)], .06, vg, -.25)

def v_phu():  # la nhom bac dap noi hoa van xu va qua tram
    canh(800, 8, trong=False, mau=48); area((-6, -5, 6), 900, 3, (1, .97, .92)); area((6, -4, -4), 260, 4, (.72, .80, 1)); area((0, -9, 1), 260, 8, (1, 1, 1))
    m, b, nt = mat('bac', (.6, .62, .68), .85, .38); go_noi(nt, b, nhieu(nt, 30, 5, keo=(1, 1, 5)), .16, .02)
    nt.links.new(dai(nt, nhieu(nt, .7, 6, meo=.6), [(.34, (.52, .53, .60)), (.52, (.80, .81, .86)), (.68, (.95, .94, .93))]), b.inputs['Base Color'])
    hop((9, .2, 9), (0, .1, 0), m, b=0)
    for i in range(-3, 4):
        for j in range(-3, 4):
            x, z = i * 1.3, j * 1.3
            if (i + j) % 2 == 0:
                xuyen(.34, .045, m, (x, 0, z)); xuyen(.24, .022, m, (x, 0, z)); hop((.17, .12, .17), (x, 0, z), m, (0, PI / 4, 0), b=.02)
            else: tam([(x, z + .30), (x + .22, z), (x, z - .30), (x - .22, z)], .12, m, vat=.05)
            for s in (-1, 1): ong([(x + .42, 0, z + s * .42), (x + .88, 0, z + s * .88)], [.018, .018], m)

# ====================== LEO THAP (cua, den, bay: 4 x 3) ======================
def vom(w, h, n=14): return [(-w, -h), (-w, h - w)] + [(w * math.cos(PI - PI * i / n), h - w + w * math.sin(PI * i / n)) for i in range(1, n)] + [(w, h - w), (w, -h)]

def v_cua():
    canh(400, 4, 3); den_hinh(1.15); vg = vang(.2, VANG, False); da_ = da((.95, .80, .58), 3.5); g_ = go((.62, .15, .03), .4)
    tam(vom(1.02, 1.22), .30, M((.02, .008, .006), 0, .8), loc=(0, .15, -.18), vat=0)
    for s in (-1, 1):  # hai canh go, nep dong
        for k in range(3): hop((.31, .16, 2.3 - .20 * (k == 2)), (s * (.17 + .32 * k), -.02, -.30 - .10 * (k == 2)), g_, b=.03)
        for z in (-.85, .05): hop((.92, .10, .15), (s * .50, -.13, z), vg, b=.03)
        cau(.05, (s * .85, -.19, -.85), vg, seg=12)
    n = 9  # da vom
    for i in range(n):
        a = PI * (i + .5) / n; hop((.42, .52, .30), (1.17 * math.cos(PI - a), -.02, .02 + 1.17 * math.sin(a)), da_, (0, a - PI / 2, 0), b=.06)
    for s in (-1, 1):
        for z in (-.30, -.72, -1.14): hop((.36, .52, .39), (s * 1.18, -.02, z), da_, b=.06)
    tam([(0, .46), (.34, 0), (0, -.46), (-.34, 0)], .20, vg, loc=(0, -.26, -.34), vat=.05); tam([(0, .27), (.20, 0), (0, -.27), (-.20, 0)], .12, ngoc_m((1, .32, .02)), loc=(0, -.36, -.34), vat=.05)

def v_den():
    canh(400, 4, 3); den_hinh(1.1); h_long((.008, .46, .17), (.01, .8, .25), .25, tua=(1, .55, .10)); g = S.collection.objects['g']; g.scale = (1.14, 1.14, 1.14); g.location.z = .16

def v_bay():
    canh(400, 4, 3); den_hinh(1.35); thep = M((.80, .84, .92), 1, .24); do_ = M((.85, .02, .015), .2, .25, Coat_Weight=1, Emission_Color=(1, .03, .01, 1), Emission_Strength=.35); sat = M((.20, .06, .05), .8, .4)
    hop((3.5, 1.1, .42), (0, 0, -1.18), sat, b=.10); hop((3.3, 1.16, .10), (0, 0, -1.02), do_, b=.03)
    for hang, (y, ds) in enumerate(((.25, ((-1.0, 1.9), (0, 2.35), (1.0, 1.9))), (-.30, ((-1.42, 1.25), (-.52, 1.75), (.52, 1.75), (1.42, 1.25))))):
        for x, h in ds:
            r = .30; z = lambda t: -1.05 + h * t
            phang(them(tien([(r, z(0)), (r * .46, z(.54)), (0, z(1))], 6), thep, (x, y, 0), (0, x * .06, .3)))
            phang(them(tien([(r * .48, z(.53)), (.001, z(1.01))], 6), do_, (x, y - .005, 0), (0, x * .06, .3)))
            xuyen(r + .02, .05, sat, (x, y, -1.0), (0, 0, 0))

def v_leo():  # nguoi leo thap: mu vang co den, khan do, ao xanh; dau to cho ro o co 34 px
    canh(400, 3.2); den_hinh(1.1); da_n = M((.88, .52, .32), 0, .45, Subsurface_Weight=.25, Subsurface_Scale=.1, Coat_Weight=.15); ao = M((.03, .17, .72), 0, .5); vg = vang(.2, VANG, False); vm = son((1, .52, .02), .2); den = son((.012, .006, .006), .08); do_ = M((.80, .012, .02), 0, .45)
    cau(.62, (0, 0, -1.10), ao, sc=(1.05, .8, .95)); g = nghieng(4, 0, -9, 1, (0, 0, .12))
    for s in (-1, 1):
        ong([(s * .48, -.05, -.88), (s * .84, -.22, -1.02), (s * .90, -.45, -.62)], [.19, .17, .15], ao); cau(.20, (s * .90, -.50, -.50), M((.35, .14, .04), 0, .6))
        cau(.20, (s * .86, .02, -.18), da_n, sc=(.6, .6, 1), cha=g)
        cau(.125, (s * .31, -.77, -.27), den, sc=(.85, .5, 1.25), cha=g); cau(.040, (s * .31 - .035, -.86, -.19), phat((1, 1, 1), 2), cha=g, seg=12)
        cau(.13, (s * .53, -.65, -.52), M((.95, .30, .22), 0, .5), sc=(1, .4, .65), cha=g)
    cau(.88, (0, 0, -.18), da_n, sc=(1, .9, .88), cha=g); cau(.09, (0, -.86, -.40), da_n, cha=g)
    ong([(-.16, -.80, -.56), (0, -.82, -.63), (.16, -.80, -.56)], [.03, .04, .03], M((.30, .03, .02), 0, .5), cha=g)
    xuyen(.56, .17, do_, (0, -.02, -.80), (0, 0, 0)); tam([(-.05, 0), (.28, .02), (.42, -.52), (.10, -.50)], .10, do_, loc=(.16, -.62, -.84), vat=.03)
    them(tien([(0, 1.0), (.36, .96), (.66, .80), (.87, .50), (.94, .14), (1.20, .02), (1.24, -.04), (1.18, -.08), (.90, .02)], 128), vm, (0, 0, .15), (.05, 0, 0), cha=g)
    xuyen(.955, .055, M((.16, .05, .015), 0, .5), (0, 0, .33), (.05, 0, 0), cha=g)
    ong([(0, -.93 * math.cos(t), .15 + .97 * math.sin(t)) for t in (PI * i / 14 for i in range(1, 14))], [.075] * 13, vg, cha=g, doan=4)
    them(tien([(0, -.16), (.27, -.16), (.34, -.02), (.35, .12), (.30, .17), (.25, .10), (0, .06)], 64), vg, (0, -.93, .60), (PI / 2, 0, 0), cha=g); cau(.24, (0, -1.04, .60), phat((1, .90, .58), 5), sc=(1, .4, 1), cha=g)

def v_da():  # mot khoi da vat canh, chia 9 lat bang border-image
    canh(480, 4.0, 2.4); den_studio(1.2); area((0, -8, 3), 260, 5, (1, .92, .82)); m = da((.25, .235, .29), 1.8)
    hop((3.94, .7, 2.34), (0, 0, 0), m, b=.20)

def v_tuong():  # mat tuong thap xep da, toi hon o cua
    canh(960, 10, 9.4, trong=False, mau=40); random.seed(6); area((-6, -5, 7), 1100, 3, (1, .84, .62)); area((7, -3, -2), 420, 3, (.35, .45, 1)); area((0, -8, 0), 160, 8, (1, .85, .7))
    ms = [da(c, s) for c, s in (((.20, .125, .080), 2.2), ((.155, .100, .070), 3.0), ((.25, .155, .095), 2.6), ((.13, .095, .085), 2.4))]
    hop((12, .2, 12), (0, .5, 0), M((.015, .009, .008), 0, .9), b=0); cao = 9.4 / 13
    for h in range(13):
        x = -5.6 + R(-.5, .3)
        while x < 5.6:
            w = R(1.1, 1.9); hop((w - .07, .6, cao - .07), (x + w / 2, R(-.05, .06), -4.7 + (h + .5) * cao), random.choice(ms), b=.07); x += w

VIEC = {'caothe/h0': h_vuongmien, 'caothe/h1': h_ngoc, 'caothe/h2': h_chuong, 'caothe/h3': h_denlong, 'caothe/h4': h_sao, 'caothe/h5': h_co, 'caothe/h6': h_xu, 'caothe/khung': v_khung, 'caothe/phu': v_phu,
        'leothap/cua': v_cua, 'leothap/den': v_den, 'leothap/bay': v_bay, 'leothap/leo': v_leo, 'leothap/da': v_da, 'leothap/tuong': v_tuong}
for ten in (VIEC if VIEC_ == 'het' else VIEC_.split(',')):
    VIEC[ten](); S.render.filepath = os.path.join(OUT, ten.replace('/', '-') + '.png'); bpy.ops.render.render(write_still=True); print('XONG', ten, flush=True)
