# sanquai.py 1 <thu muc ra> <loai> [so khung] [px] [khung le]     dung 10 con cua tro San Thuy Quai (cung cach goi voi cathuc.py)
# sanquai.py het <thu muc tam> [so tien trinh] [so luong] [loai,..]  dung du khung, ghep webp vao ../sanquai/lop, ghi dong LU_ANH vao g/luoi.js; chay lai thi bo qua khung da co
# Dung may cua cathuc.py (khoi SDF, da, mat, song boi); hinh deu tu nan o day. Mau cuoi: mauca.py <thu muc giu anh goc> sanquai. Sau do canho.py.
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
LOAI = {'quyrang': (28, 320), 'luondien': (28, 420), 'maoquy': (28, 360), 'bogiap': (28, 380), 'mapbua': (32, 520), 'ruagai': (32, 480), 'mucma': (32, 560), 'langbien': (32, 600), 'giapco': (40, 600), 'badau': (44, 680)}
if len(sys.argv) > 2 and sys.argv[1] == 'het':
    import glob, re, subprocess
    from concurrent.futures import ThreadPoolExecutor
    T = os.path.abspath(sys.argv[2]); SO = int(sys.argv[3]) if len(sys.argv) > 3 else 1; LG = sys.argv[4] if len(sys.argv) > 4 else '4'; chon = sys.argv[5].split(',') if len(sys.argv) > 5 else list(LOAI)[::-1]
    lop = os.path.join(HERE, '..', 'sanquai', 'lop'); os.makedirs(lop, exist_ok=True); E = dict(os.environ, OMP_NUM_THREADS=LG, LUONG=LG, PYTHONUTF8='1', PHAT='0', QL='80', MAU=os.environ.get('MAU', '9'))
    def lam(g):
        n, px = LOAI[g]; o = f'{T}/{g}'; os.makedirs(o, exist_ok=True); thieu = [k for k in range(n) if not os.path.exists(f'{o}/{k:02d}.png')]
        if thieu:
            r = subprocess.run(['nice', sys.executable, __file__, '1', o, g, str(n), str(px), ','.join(map(str, thieu))], env=E, capture_output=True, text=True)
            if len(glob.glob(o + '/*.png')) != n: return print('LOI', g, r.stderr[-900:], flush=True)
        r = subprocess.run([sys.executable, HERE + '/ghep.py', g, o, f'{lop}/{g}.webp'], env=E, capture_output=True, text=True); dong = next((l for l in r.stdout.splitlines() if '],' in l), None)
        if not dong: return print('LOI ghep', g, r.stderr[-600:], flush=True)
        open(f'{T}/{g}.txt', 'w').write(dong[:dong.index('],') + 2] + '\n'); print('xong', r.stdout.strip().splitlines()[-1], flush=True)
    with ThreadPoolExecutor(SO) as ex: list(ex.map(lam, chon))
    js = os.path.join(HERE, '..', '..', '..', 'g', 'luoi.js'); s = open(js, encoding='utf8').read()
    for f in sorted(glob.glob(T + '/*.txt')):
        d = open(f).read(); g = d.split(':')[0].strip()
        if g not in LOAI: continue
        s2, k = re.subn(rf'^  {g}: \[[-\d., ]+\],\n', lambda m: d, s, flags=re.M); s = s2 if k else s.replace('\n};\n// Dien thoai hay do hoa thap', '\n' + d + '};\n// Dien thoai hay do hoa thap', 1)
    open(js, 'w', encoding='utf8').write(s); print('HET', flush=True); sys.exit()
_s = open(HERE + '/cathuc.py', encoding='utf8').read().split("\nMT={'caloc'"); _s[1] = "MT={'caloc'" + _s[1]; _p = _s[1].split('\nif TEN in F3:', 1)
exec(_s[0])  # phan dung chung

# ---------------- dung cu ----------------
def boi(kieu, A, ph, ten, c0, fs, rung, tre, _b=boi):
    if kieu == 21:  # bo giap: tung dot luon nhe, chan bo so le, rau quet
        x, y, z = c0.T.copy()
        if ten == 'chan': d = np.clip((np.abs(y) - .12) / .25, 0, 1); x += .05 * d * np.sin(ph * 2 + x * 16 + (y > 0) * math.pi); z += .02 * d * np.cos(ph * 2 + x * 16)
        elif ten == 'rau': d = np.clip((x - .3) / .35, 0, 1.2); y += .06 * d * np.sin(ph + d * 2); z += .03 * d * np.cos(ph)
        t = np.clip((.15 - x) / .6, 0, 1.2); y += .06 * t ** 1.4 * np.sin(ph - t * 2.6); z += .006 * np.sin(ph)
        return np.stack([x, y, z], 1)
    if kieu != 20: return _b(kieu, A, ph, ten, c0, fs, rung, tre)
    x, y, z = c0.T.copy(); i = int(ten[-1]) if ten[-1:].isdigit() else -1
    if i >= 0:  # ba co: co dua cong dan len dau, dau gat rieng nhip, ham ngap
        g, d_, D = CO3[i]; f = ph + (0, 2.2, 4.3)[i]; ten = ten[:-1]
        t = np.clip(np.hypot(x - g[0], z - g[1]) / D, 0, 1) ** 1.6 if ten == 'co' else 1.
        if ten != 'co':
            a = .13 * math.sin(f + .7); dx, dz = x - d_[0], z - d_[1]
            if ten == 'ham': e = -(.10 + .13 * math.sin(f * 1 + 1.9)); x2, z2 = dx * math.cos(e) - dz * math.sin(e), dx * math.sin(e) + dz * math.cos(e); dx, dz = x2, z2
            x, z = d_[0] + dx * math.cos(a) - dz * math.sin(a), d_[1] + dx * math.sin(a) + dz * math.cos(a)
        x += t * .045 * math.sin(f); z += t * .03 * math.cos(f); y += t * .05 * math.sin(f + 1)
    else:
        if fs is not None: q = fs ** 1.5 * np.sin(ph - fs * 1.2 - tre); x += rung[0] * q; y += rung[1] * q; z += rung[2] * q
        d = np.clip((-.16 - x) / .5, 0, 1.3); z += .07 * d ** 1.3 * np.sin(ph - d * 3); y += .05 * d * np.cos(ph - d * 3)
    z += .012 * math.sin(ph)
    return np.stack([x, y, z], 1)
def da(ten, rough=.3, gi=(.006, .004, .008), da_=55, canh_=.3, coat=.5, sau=.06, bump=None): return vl(ten, rough=rough, sau=sau, mu=1.8, gi=gi, canh_=canh_, coat=coat, thuoc=True, da=da_, bump=bump)
ngaq = lambda: mat('ngaq', (.92, .86, .68), 0, .16, Coat_Weight=1)[0]
def rang_(ten, p, d, L, r, m, cong=(0, 0, 0)): p, d, c = Vector(p), Vector(d).normalized(), Vector(cong); ong(ten, [p - d * L * .15, p + d * L * .5 + c * .3, p + d * L + c], [r, r * .7, r * .05], m, 9)
def du(ten, p, nhin, r, mau=('#fff6a0', '#ff8a10', '#8a0800'), khe=.34, e=1.6): mat_that(p, nhin, r, mau, khe, .42, e, ten=ten, vanh=mat('vdq%s%d' % (ten, int(p[1] * 1e3)), (.012, .005, .008), 0, .28)[0])
def tron3(a, b, t): t = np.asarray(t)[:, None]; return a * (1 - t) + (L3(b) if isinstance(b, str) else b) * t
def nen3(p, m): return np.ones((len(p), 1)) * L3(m)
def van(p, f, s=0, a=.4, b=.65): return mem(loang(p, f, s), a, b)

# ---------------- 1. ca quy rang ----------------
def q_quyrang():
    P = [(-.4, .03, -.03, .018), (-.28, .075, -.07, .04), (-.08, .17, -.16, .085), (.1, .215, -.21, .115), (.24, .2, -.2, .12), (.34, .14, -.13, .1), (.4, .08, -.05, .07)]
    G = nan_than(P, (-.45, -.004, -.42), (.62, .3, .34), .0046)
    G.ong([(.1, 0, -.12), (.26, 0, -.24), (.42, 0, -.25), (.5, 0, -.2)], [.12, .075, .055, .035], k=.06); G.ong([(.18, .09, -.12), (.33, .085, -.2), (.47, .03, -.19)], [.05, .04, .03], k=.03, vang=True)
    G.ong([(.2, 0, .1), (.36, 0, .06), (.46, 0, .02)], [.12, .08, .035], k=.05); G.ong([(.18, .1, .14), (.3, .095, .13), (.4, .05, .07)], [.02, .035, .015], k=.02, vang=True)
    G.el((.37, 0, -.09), (.2, .085, .1), k=.03, tru=True); G.el((.285, .115, .06), (.035, .03, .032), k=.015, tru=True)
    for i in range(4): G.ong([(.1 - .035 * i, .125, .05), (.085 - .035 * i, .13, -.04), (.11 - .035 * i, .11, -.12)], [.003, .009, .003], k=.01, tru=True)
    def cham(p, n, va): h, _ = mau_vay(-p[:, 0], goc_q(P, p) * 1.4, 20, 1.6); return .007 * h * mem(p[:, 0], .08, .0)
    def mau(p, n, va):
        h, r = mau_vay(-p[:, 0], goc_q(P, p) * 1.4, 20, 1.6); c = nen3(p, '#5a1a86') * (.6 + .9 * r * mem(p[:, 0], .12, .0))[:, None]; c = tron3(c, '#ff7a1a', mem(p[:, 2], -.05, -.16)); c = tron3(c, '#ff2a6a', .7 * mem(h, .5, .9) * mem(p[:, 0], .05, -.05)); c = tron3(c, '#ffb42a', mem(va, .016, .0))
        t = np.linalg.norm((p - np.array([.37, 0, -.09])) / np.array([.21, .088, .105]), axis=1); return tron3(c, '#7a0014', (1 - mem(t, 1.0, 1.12)))
    da_sdf(G, 'than', da('daqr', gi=(.02, .004, .02)), mau, cham); ng = ngaq()
    for s in (-1, 1):
        for i in range(7):
            t = i / 6; x = .27 + .185 * t; y = s * .085 * (1 - .75 * t ** 2); L = (.13, .09, .15, .08, .12, .07, .11)[i]
            rang_('than', (x, y, .0 - .02 * t), (.12, 0, -1), L, .0135, ng); rang_('than', (x + .015, y * .85, -.2 + .015 * t), (.1, 0, 1), (.09, .15, .08, .17, .09, .13, .06)[i], .0135, ng)
        du('mat', (.285, s * .108, .06), (.3, s, .1), .034, ('#f0ffb0', '#8aff1a', '#0a5a00'), .8, 1.4)
        vay('nguc', [(.1, s * .115, -.06), (.08, s * .11, -.13)], [(-.1, s * .25, -.05), (-.14, s * .26, -.16), (-.04, s * .2, -.26)], [(0, '#5a1a86'), (.6, '#ff2a6a'), (1, '#ffb42a')], 9, rung=(.02, s * .04, .06), tre=.8, rang=.16)
    cs = [(0, '#4a1470'), (.55, '#e0206a'), (1, '#ffb42a')]
    vay('duoi', [(-.38, 0, .026), (-.39, 0, -.026)], [(-.6, 0, .2), (-.55, 0, .08), (-.53, 0, 0), (-.55, 0, -.08), (-.6, 0, -.2)], cs, 11, rung=(0, .06, 0), rang=.14); vay('lung', [(-.24, 0, .08), (-.04, 0, .175), (.12, 0, .2)], [(-.36, 0, .2), (-.2, 0, .34), (-.02, 0, .37), (.08, 0, .3)], cs, 13, rung=(0, .04, 0), rang=.22); vay('bung', [(-.26, 0, -.07), (-.08, 0, -.155)], [(-.36, 0, -.2), (-.22, 0, -.28), (-.1, 0, -.25)], cs, 8, rung=(0, .04, 0), rang=.2)

# ---------------- 2. luon dien ----------------
def q_luondien():
    P = [(-.78, .01, -.01, .006), (-.6, .035, -.03, .018), (-.3, .058, -.055, .038), (.1, .075, -.07, .055), (.34, .078, -.07, .06), (.46, .07, -.055, .058), (.56, .045, -.035, .045), (.63, .015, -.012, .02)]
    G = nan_than(P, (-.82, -.004, -.16), (.7, .12, .16), .0046); G.ong([(.42, .045, .05), (.5, .04, .052), (.57, .022, .03)], [.008, .016, .006], k=.012, vang=True); G.ong([(.64, .0, -.012), (.57, .035, -.018), (.46, .056, -.012)], [.006, .007, .002], k=.006, tru=True); G.el((.36, .06, -.01), (.022, .012, .03), k=.01, tru=True)
    def soc(p): q = goc_q(P, p); return mem(np.abs(((p[:, 0] * 7.5 - np.abs(q) * .35 + .05 * np.sin(q * 8)) % 1) - .5), .2, .12) * (1 - mem(p[:, 0], .38, .44)) * mem(q, -.75, -.5)
    def mau(p, n, va): c = nen3(p, '#0a2a9a') * (.6 + .7 * loang(p, 14))[:, None]; c = tron3(c, '#8ad0ff', mem(goc_q(P, p), -.45, -.8)); c = tron3(c, '#ffe21a', soc(p)); return tron3(c, '#ffe21a', mem(va, .012, .0))
    m = da('dald', .22, coat=.8); da_sdf(G, 'than', m, mau); phat_sang(m, 'phat', (1, .8, .05), .9)
    for o in S.objects:
        if o.type == 'MESH' and o.name.split('.')[0] == 'than': a = o.data.attributes.new('phat', 'FLOAT', 'POINT'); a.data.foreach_set('value', soc(toa(o)).astype(np.float32))
    cs = [(0, '#0a2a9a'), (.5, '#18a0ff'), (1, '#fff04a')]
    vay('lung', [(-.76, 0, .008), (-.3, 0, .055), (.26, 0, .076)], [(-.86, 0, .06), (-.6, 0, .13), (-.3, 0, .165), (.0, 0, .175), (.2, 0, .14)], cs, 34, rung=(0, .06, 0), rang=.12); vay('bung', [(-.76, 0, -.008), (-.3, 0, -.052), (.0, 0, -.066)], [(-.86, 0, -.05), (-.55, 0, -.12), (-.25, 0, -.14), (-.05, 0, -.1)], cs, 26, rung=(0, .06, 0), rang=.12); ng = ngaq()
    for s in (-1, 1):
        du('mat', (.505, s * .05, .02), (.4, s, .3), .017, ('#ffffff', '#ff4a1a', '#7a0000'), .5, 1.6); vay('nguc', [(.31, s * .058, .0), (.29, s * .056, -.03)], [(.2, s * .15, .02), (.17, s * .15, -.05), (.23, s * .12, -.08)], cs, 7, rung=(0, s * .02, .04), tre=.8, rang=.1)
        for i in range(6): rang_('than', (.62 - .025 * i, s * (.008 + .0085 * i), -.004), (.1, 0, -1), .022 + .01 * (i % 2), .004, ng)
        for i in range(2): ong('than', [(.6, s * .015, .01 - .02 * i), (.68, s * .06, .03 - .05 * i), (.72, s * .1, .0 - .07 * i)], [.006, .004, .001], don('#ffe21a'), 8)

# ---------------- 3. ca mao quy ----------------
def q_maoquy():
    P = [(-.34, .035, -.035, .02), (-.22, .07, -.07, .042), (-.02, .125, -.13, .08), (.16, .13, -.135, .095), (.28, .1, -.11, .085), (.37, .055, -.07, .058), (.42, .02, -.04, .03)]
    G = nan_than(P, (-.4, -.004, -.2), (.5, .2, .2), .0042); G.ong([(.14, .08, .09), (.26, .075, .09), (.35, .04, .06)], [.012, .026, .01], k=.02, vang=True); G.ong([(.43, 0, -.035), (.38, .04, -.05), (.3, .075, -.06)], [.007, .009, .003], k=.007, tru=True)
    for a, b in ((.2, .09), (.3, .05)): G.ong([(a, b, -.08), (a + .03, b + .03, -.13)], [.012, .002], k=.012, vang=True)
    def mau(p, n, va): q = goc_q(P, p); k = mem(np.sin(p[:, 0] * 46 + 2.2 * np.sin(q * 4) + 1.2 * np.sin(p[:, 0] * 17)), -.1, .25); c = tron3(nen3(p, '#c8102a'), '#fff2d8', k * .9); c = tron3(c, '#ff8a4a', .5 * mem(q, -.5, -.9)); return tron3(c, '#ffb01a', mem(va, .012, .0) * .8)
    da_sdf(G, 'than', da('damq', gi=(.05, .004, .01)), mau)
    def soc(T, s, c): k = mem(np.sin(s * 34 + 2 * np.sin(T * 40)), -.05, .3); c = pha(c, hx('#fff0d0'), k * .75); return pha(c, hx('#ffb01a'), mem(s, .9, .97))
    cs = [(0, '#a00820'), (.6, '#e01a34'), (1, '#ff5a2a')]; gai = don('#ffe0b0', rough=.25)
    for i in range(12):  # gai lung cao, mang noi ngan
        x = .2 - .037 * i; z = cr(P, x)[0]; L = .3 * math.sin(math.pi * min(1, (i + 2.2) / 14)) ** .6; a = 1.35 + .075 * i; e = (x + L * math.cos(a), 0, z + L * math.sin(a)); ong('lung', [(x, 0, z - .02), (x + L * .5 * math.cos(a - .06), 0, z + L * .5 * math.sin(a - .06)), e], [.0095, .007, .0012], gai, 8)
    vay('lung', [(-.22, 0, .068), (0, 0, .125), (.19, 0, .125)], [(-.37, 0, .15), (-.24, 0, .25), (-.04, 0, .3), (.12, 0, .3), (.2, 0, .24)], cs, 11, anhve=soc, rung=(0, .015, 0), rang=.45)
    vay('duoi', [(-.33, 0, .03), (-.34, 0, -.03)], [(-.5, 0, .17), (-.6, 0, .08), (-.61, 0, -.06), (-.5, 0, -.16)], cs, 11, anhve=soc, rung=(0, .07, 0), rang=.12); vay('bung', [(-.22, 0, -.068), (-.06, 0, -.125)], [(-.36, 0, -.2), (-.24, 0, -.26), (-.1, 0, -.24)], cs, 8, anhve=soc, rung=(0, .04, 0), rang=.3)
    for s in (-1, 1):
        vay('nguc', [(.14, s * .085, .03), (.1, s * .09, -.1)], [(.14, s * .34, .2), (-.04, s * .42, .16), (-.18, s * .44, .02), (-.18, s * .38, -.16), (-.04, s * .28, -.26)], cs, 13, anhve=soc, rung=(.02, s * .04, .09), tre=.8, rang=.5)
        for i in range(9): t = i / 8; a = 1.35 - 2.5 * t; g = Vector((.13 - .03 * t, s * .088, .03 - .12 * t)); d = Vector((-.62 + .5 * abs(t - .4), s * .85, .75 * math.sin(a))).normalized(); ong('nguc', [g, g + d * .22, g + d * (.43 - .1 * abs(2 * t - 1))], [.008, .006, .001], gai, 8)
        du('mat', (.3, s * .078, .03), (.35, s, .25), .026, ('#fff6a0', '#ffc21a', '#8a3a00'), .9, 1.2); ong('than', [(.33, s * .05, .07), (.37, s * .09, .14), (.35, s * .12, .2)], [.011, .007, .002], don('#ff5a2a'), 8)

# ---------------- 4. bo giap bien (nhin tu tren) ----------------
def q_bogiap():
    G = Nan((-.8, -.005, -.12), (.66, .5, .3), .005); G.el((.27, 0, .02), (.21, .3, .09)); G.el((.27, 0, .08), (.12, .1, .09), k=.05, vang=True)
    for i in range(9):  # chin dot giap xep lop
        x = .1 - .066 * i; w = .27 * (1 - .012 * i * i * .72); G.el((x, 0, .035), (.052, w, .062), (0, -.32, 0), k=.012); G.el((x, 0, .07), (.05, .085 * (1 - .045 * i), .07 - .003 * i), (0, -.3, 0), k=.02, vang=True)
        G.ong([(x, w * .88, .03), (x - .05, w * 1.12 + .02, .02), (x - .13, w * 1.2 + .035, .01)], [.026, .017, .002], k=.02, vang=True); G.ong([(x, 0, .12), (x - .035, 0, .18 - .004 * i)], [.018, .002], k=.02, vang=True)
    G.ong([(.22, .27, .02), (.06, .34, .01), (-.12, .4, .0)], [.03, .02, .002], k=.03, vang=True); G.ong([(.44, .1, .02), (.52, .15, .03), (.6, .14, .02)], [.03, .02, .002], k=.03, vang=True); G.el((.31, .15, .1), (.055, .04, .035), k=.03, vang=True)
    for y in (0, .035): G.ong([(-.48, y, .04), (-.6, y * 2.2, .03), (-.72, y * 3.4, .02)], [.022, .012, .001], k=.02, vang=True)
    def mau(p, n, va): c = nen3(p, '#06506a') * (.55 + .8 * loang(p, 13))[:, None]; c = tron3(c, '#14b0b8', van(p, 24, 1, .5, .68) * .8); c = tron3(c, '#ff9a1a', mem(va, .02, .002)); return tron3(c, '#ffe08a', .6 * mem(p[:, 2], .13, .18))
    da_sdf(G, 'than', da('dabg', .22, da_=42, canh_=.6, coat=.7), mau); ch = don('#b83a1a')
    for s in (-1, 1):
        for i in range(8): x = .2 - .075 * i; ong('chan', [(x, s * .2, -.03), (x + .01, s * (.32 - .012 * i), -.035), (x - .05, s * (.42 - .016 * i), -.05)], [.016, .012, .002], ch, 8)
        ong('rau', [(.42, s * .06, .03), (.58, s * .16, .05), (.7, s * .32, .03), (.62, s * .46, .02)], [.013, .009, .006, .001], ch, 10); du('mat', (.335, s * .165, .118), (.5, s * .6, .8), .03, ('#eaffd0', '#7aff2a', '#0a5a10'), .9, 1.7)

# ---------------- 5. ca map bua ----------------
def q_mapbua():
    P = [(-.5, .02, -.018, .014), (-.38, .036, -.034, .028), (-.2, .078, -.07, .062), (.0, .13, -.115, .105), (.18, .13, -.12, .115), (.32, .09, -.09, .095), (.42, .055, -.06, .08), (.48, .03, -.035, .05)]
    G = nan_than(P, (-.56, -.004, -.2), (.62, .4, .2), .0042); G.ong([(.42, 0, .0), (.455, .14, .004), (.42, .27, .0)], [.055, .044, .034], k=.05); G.ong([(.49, 0, .0), (.515, .14, .004), (.475, .27, .0)], [.03, .026, .024], k=.05); G.el((.45, .285, .0), (.05, .03, .034), k=.025, vang=True)
    G.ong([(.42, -.01, -.075), (.36, .06, -.072), (.28, .075, -.07)], [.02, .022, .006], k=.01, tru=True)
    for i in range(5): G.ong([(.24 - .028 * i, .106, .05), (.225 - .028 * i, .125, -.01), (.24 - .028 * i, .105, -.06)], [.002, .007, .002], k=.008, tru=True)
    V_ = ba_vet(-.12, .5, .16, -.5, 3, .008, -1) + ba_vet(.02, .4, .15, .6, 3, .008, 1)
    def mau(p, n, va): q = goc_q(P, p); a = van(p * np.array([.6, 1, 1]), 11); c = tron3(nen3(p, '#0a3a78'), '#1a86d8', a); c = tron3(c, '#ff6a10', .92 * mem(np.sin(p[:, 0] * 30 + 1.6 * np.sin(q * 3)), .3, .6) * mem(q, .05, .3) * (1 - mem(p[:, 0], .22, .3))); c = tron3(c, '#ffe0c0', mem(p[:, 2], -.02, -.06)); c = tron3(c, '#c82a2a', .8 * vet(P, p, V_)); c = tron3(c, '#ffb42a', mem(va, .01, .0)); return tron3(c, '#6a0010', ((p[:, 2] < -.05) & (p[:, 0] > .29) & (p[:, 0] < .43) & (np.abs(p[:, 1]) < .062)) * .8)
    da_sdf(G, 'than', da('damb', .26, da_=80, canh_=.2), mau, lambda p, n, va: -.004 * vet(P, p, V_)); ng = ngaq(); cs = [(0, '#0a3a78'), (.6, '#1a86d8'), (.85, '#ff6a10'), (1, '#ffd08a')]; k = dict(rang=.0)
    vay('duoi', [(-.45, 0, .03), (-.48, 0, 0), (-.45, 0, -.028)], [(-.72, 0, .36), (-.6, 0, .17), (-.55, 0, .02), (-.58, 0, -.08), (-.64, 0, -.2)], cs, 9, .03, rung=(0, .03, 0), **k); vay('lung', [(-.08, 0, .11), (.1, 0, .135)], [(-.2, 0, .36), (-.15, 0, .4), (-.06, 0, .32)], cs, 7, .03, rung=(0, .015, 0), **k); vay('lung2', [(-.34, 0, .04), (-.26, 0, .06)], [(-.4, 0, .13), (-.32, 0, .12)], cs, 4, .012, rung=(0, .01, 0), **k)
    for s in (-1, 1):
        vay('nguc', [(.12, s * .1, -.05), (-.02, s * .1, -.06)], [(.02, s * .3, -.13), (-.14, s * .42, -.18), (-.12, s * .26, -.12)], cs, 7, .03, rung=(0, s * .01, .05), tre=.7, **k); du('mat', (.452, s * .305, .006), (.25, s, .35), .023, ('#fff6a0', '#ff5a10', '#6a0000'), .5, 1.7)
        for i in range(6): x = .43 - .022 * i; rang_('than', (x, s * (.012 + .012 * i), -.052), (.05, 0, -1), .03, .006, ng)

# ---------------- 6. rua gai quy (nhin tu tren) ----------------
def q_ruagai():
    G = Nan((-.6, -.005, -.16), (.72, .46, .36), .0056); G.el((-.08, 0, .0), (.36, .3, .06)); G.el((-.08, 0, .04), (.31, .245, .13), k=.06)
    for j, y in enumerate((0, .135)):  # ba song gai cao
        for i in range(5 - j): x = .13 - .105 * i - .03 * j; h = (.17 if not j else .11) * (1 - .06 * i); z = .15 if not j else .1; G.el((x, y, z - .02), (.055, .055, .05), k=.03, vang=True); G.ong([(x, y, z), (x - .03, y * 1.1, z + h * .6), (x - .085, y * 1.18, z + h)], [.045, .026, .002], k=.03, vang=True)
    for i in range(11):
        a = -2.75 + i * .52; ca, sa = math.cos(a), math.sin(a)
        if sa > -.05: G.ong([(-.08 + .33 * ca, .27 * sa, .01), (-.09 + .42 * ca, .35 * sa, .01), (-.13 + .47 * ca, .39 * sa, .0)], [.035, .024, .002], k=.03, vang=True)
    G.ong([(.2, 0, .02), (.32, 0, .035)], [.12, .11], k=.05); G.el((.42, 0, .05), (.14, .125, .085), k=.05); G.ong([(.5, 0, .06), (.6, 0, .05), (.655, 0, -.01)], [.07, .045, .006], k=.03, vang=True); G.ong([(.34, .085, .11), (.44, .085, .13), (.53, .04, .1)], [.015, .034, .01], k=.02, vang=True)
    for i in range(3): G.ong([(.34 - .05 * i, .1, .06), (.3 - .05 * i, .16 + .01 * i, .06)], [.02, .002], k=.015, vang=True)
    def mau(p, n, va): r = np.hypot((p[:, 0] + .08) / .33, p[:, 1] / .27); c = tron3(nen3(p, '#2a3a10'), '#7aa01a', van(p, 14)); g = np.abs(np.sin(np.arctan2(p[:, 1], p[:, 0] + .08) * 9)); c = tron3(c, '#050a02', .75 * (r < 1) * mem(g, .22, .05) * mem(r, .35, .6)); c = tron3(c, '#ff5a1a', (r >= 1.02) * .0 + mem(va, .022, .002)); return tron3(c, '#ffd84a', .85 * mem(p[:, 2], .2, .3))
    da_sdf(G, 'than', da('darg', .28, da_=36, canh_=.55), mau); dc = vl('chrg', (.10, .17, .02), .0, .3, sau=.05, mu=1.8, gi=(.01, .015, .002), canh_=.4, coat=.5, da=38); vu = ngaq()
    for s in (-1, 1):
        du('mat', (.465, s * .098, .1), (.45, s * .8, .55), .028, ('#fff6a0', '#ff2a10', '#5a0000'), .34, 1.9)
        for ten, a, g0 in ((f'cht{s}', [(.12, s * .2, -.03), (.21, s * .32, -.035), (.25, s * .41, -.045)], .8), (f'chs{s}', [(-.28, s * .18, -.03), (-.38, s * .29, -.035), (-.44, s * .35, -.045)], 2.45)):
            ong(ten, a, [.085, .066, .05], dc, 18); e = Vector(a[-1])
            for q in range(5): b = spl(a, .2 + .17 * q); ong(ten, [(b[0], b[1], b[2] + .03), (b[0] - .012, b[1] + s * .006, b[2] + .1), (b[0] - .04, b[1], b[2] + .125)], [.026, .016, .002], don('#ff5a1a'), 9)
            for j in (-.7, -.25, .2, .65): d = Vector((math.cos(s * g0 + j), math.sin(s * g0 + j), 0)); ong(ten, [e, e + d * .07], [.032, .022], dc, 10); ong(ten, [e + d * .06, e + d * .12 + Vector((0, 0, .01)), e + d * .165 - Vector((0, 0, .01))], [.018, .011, .001], vu, 9)
        ong('duoi', [(-.36, 0, .0), (-.5, .02, .0), (-.62, .05, .0), (-.7, .02, .0)], [.055, .035, .018, .002], dc, 12)

# ---------------- 7. muc ma ----------------
def q_mucma():
    G = Nan((-.24, -.005, -.17), (.66, .36, .17), .0046); G.ong([(-.06, 0, .0), (.12, 0, .0), (.36, 0, .0), (.6, 0, .0)], [.12, .125, .1, .012], k=.05); G.ong([(.34, .06, .0), (.4, .2, .0), (.32, .3, .0)], [.03, .024, .004], k=.05, vang=True); G.ong([(.5, .02, .0), (.42, .14, .0), (.33, .24, .0)], [.03, .026, .012], k=.04)
    def ga(p): return np.clip(1 - np.abs(np.abs(p[:, 1]) - .05 - .02 * np.sin(p[:, 0] * 22)) / .013, 0, 1) * mem(p[:, 0], -.04, .04) * (1 - mem(p[:, 0], .42, .5)) * (p[:, 2] > 0)
    def mau(p, n, va): c = tron3(nen3(p, '#3a0a6a'), '#c81a9a', mem(p[:, 0], .55, .0) * .8); c = tron3(c, '#ff5ab0', van(p, 20, 2, .55, .68)); c = tron3(c, '#2afff0', ga(p)); return tron3(c, '#2ad8ff', mem(va, .02, .0))
    def sang(ten, m):
        phat_sang(m, 'phat', (.1, 1, .9), 1.4)
        for o in S.objects:
            if o.type == 'MESH' and o.name.split('.')[0] == ten and 'phat' not in o.data.attributes: a = o.data.attributes.new('phat', 'FLOAT', 'POINT'); a.data.foreach_set('value', ga(toa(o)).astype(np.float32))
    m = da('damm', .2, gi=(.02, .002, .03), coat=.8); da_sdf(G, 'ao', m, mau); sang('ao', m)
    D = Nan((-.4, -.005, -.15), (.02, .22, .15), .0046); D.el((-.17, 0, .0), (.13, .115, .1)); D.el((-.15, .1, .03), (.05, .035, .045), k=.03, vang=True); D.ong([(-.21, .06, .06), (-.13, .105, .075), (-.06, .08, .05)], [.012, .024, .01], k=.02, vang=True); da_sdf(D, 'dau', da('dadm', .2, gi=(.02, .002, .03), coat=.8), mau)
    tay = vl('taym', (.42, .03, .36), .1, .22, sau=.04, mu=1.8, gi=(.03, .0, .04), canh_=.4, coat=.8, da=60); hut = mat('hutm', (.2, .95, .95), 0, .2, Emission_Color=(.1, .9, .9, 1), Emission_Strength=.5)[0]
    for i in range(8):
        u = (i - 3.5) / 3.5; z0 = .045 * (-1) ** i; pts = [(-.22, u * .085, z0), (-.4, u * .17, z0 * 1.3), (-.58, u * .27, z0), (-.73, u * .24 + .04 * (-1) ** i, z0 * .5), (-.78, u * .16, 0)]; ong('tay', pts, [.036, .032, .024, .014, .002], tay, 14)
        for j in range(9): t = .12 + .085 * j; q = spl(pts, t); r = float(np.interp(t * 4, range(5), [.036, .032, .024, .014, .002])); ball(r * .4, (q[0], q[1] + (.55 if u > 0 else -.55) * r, q[2] + r * .75), hut, 'tay', (1, 1, .5), 10)
    for s in (-1, 1):
        pts = [(-.2, s * .03, .05), (-.45, s * .1, .07), (-.75, s * .3, .05), (-.95, s * .36, .03)]; ong('tay', pts, [.02, .015, .014, .02], tay, 12); luaa('tay', [(-.92, s * .355, .03), (-1.0, s * .37, .03), (-1.08, s * .33, .02)], .04, tay, .5, 3, N=16)
        du('mat', (-.15, s * .118, .05), (.15, s * .85, .55), .042, ('#fffbd0', '#ffd21a', '#c81a00'), .3, 2.0)

# ---------------- 8. than lan bien ----------------
def q_langbien():
    P = [(-.62, .02, -.02, .014), (-.45, .045, -.045, .032), (-.26, .085, -.09, .068), (-.05, .125, -.14, .11), (.12, .115, -.125, .105), (.24, .08, -.08, .075), (.32, .075, -.06, .072), (.4, .07, -.03, .072), (.5, .045, -.01, .05), (.62, .026, .0, .03), (.68, .012, .006, .014)]
    G = nan_than(P, (-.68, -.004, -.24), (.76, .22, .24), .0045); G.ong([(.32, .058, .06), (.4, .06, .072), (.5, .034, .046)], [.01, .022, .006], k=.016, vang=True); G.el((.42, .064, .042), (.02, .014, .015), k=.008, tru=True)
    for i in range(16): x = .3 - .054 * i; z = cr(P, x)[0]; h = .07 * math.sin(math.pi * min(1, (i + 2) / 17)) + .01; G.ong([(x, 0, z - .01), (x - .02, 0, z + h * .7), (x - .055, 0, z + h)], [.02, .012, .0015], k=.015, vang=True)
    def cham(p, n, va): h, _ = mau_vay(-p[:, 0], goc_q(P, p) * 1.5, 26, 1.6); return .005 * h * mem(goc_q(P, p), -.5, -.25)
    def mau(p, n, va): q = goc_q(P, p); c = tron3(nen3(p, '#063a3a'), '#12a878', van(p, 12)); s_ = mem(np.sin(p[:, 0] * 34 + 2 * np.sin(q * 3 + p[:, 0] * 9)), .35, .65) * mem(q, -.2, .1); c = tron3(c, '#020c14', .85 * s_); c = tron3(c, '#ffb04a', mem(q, -.3, -.6)); return tron3(c, '#ff3a1a', mem(va, .014, .0))
    da_sdf(G, 'than', da('dalb', .28, da_=60, canh_=.35), mau, cham)
    H = Nan((.18, -.005, -.24), (.76, .14, .06), .0042); H.ong([(.26, .058, -.05), (.42, .05, -.095), (.58, .026, -.125), (.68, -.005, -.135)], [.036, .026, .02, .014], k=.02); H.ong([(.3, .0, -.07), (.5, .0, -.115), (.66, 0, -.138)], [.035, .02, .012], k=.03)
    da_sdf(H, 'ham', da('dalh', .28), lambda p, n, va: tron3(tron3(nen3(p, '#0a5a4a'), '#ffb04a', mem(n[:, 2], .1, -.4)), '#8a0a1a', mem(n[:, 2], .3, .7) * (np.abs(p[:, 1]) < .05)))
    ong('ham', [(.28, 0, -.045), (.42, 0, -.075), (.55, 0, -.09)], [.03, .024, .006], mat('luoiq', (.6, .02, .05), 0, .25, Coat_Weight=.8)[0], 14); ong('than', [(.3, 0, .0), (.45, 0, .012), (.6, 0, .014)], [.04, .035, .014], mat('vomq', (.3, .0, .02), 0, .4)[0], 14); ng = ngaq()
    for s in (-1, 1):
        for i in range(12): t = i / 11; x = .35 + .32 * t; a = cr(P, x); rang_('than', (x, s * a[2] * .86, a[1] + .012), (.05, 0, -1), (.052 if i in (4, 9) else .036) * (1 - .25 * t), .0085 - .003 * t, ng, (-.008, 0, 0))
        for i in range(11): t = i / 10; q = spl([(.34, .052, -.05), (.48, .042, -.09), (.6, .024, -.112), (.675, .006, -.122)], t); rang_('ham', (q[0], s * q[1], q[2]), (.05, 0, 1), .038 * (1 - .2 * t), .0075 - .0025 * t, ng, (-.006, 0, 0))
        du('mat', (.425, s * .066, .044), (.35, s, .25), .02, ('#fff6a0', '#ffb01a', '#a82a00'), .3, 1.9); cs = [(0, '#063a3a'), (.6, '#12a878'), (.88, '#ff6a1a'), (1, '#ffd08a')]
        vay('nguc', [(.12, s * .09, -.08), (.0, s * .1, -.1)], [(.0, s * .3, -.24), (-.17, s * .42, -.31), (-.16, s * .24, -.2)], cs, 8, .04, rung=(.02, s * .02, .09), tre=.7, rang=.03); vay('hau', [(-.26, s * .06, -.06), (-.35, s * .05, -.055)], [(-.36, s * .19, -.16), (-.48, s * .26, -.2), (-.45, s * .15, -.12)], cs, 6, .03, rung=(.02, s * .02, .07), tre=1.4, rang=.03)
    vay('duoi', [(-.48, 0, .04), (-.62, 0, .0), (-.5, 0, -.04)], [(-.62, 0, .2), (-.8, 0, .22), (-.76, 0, .04), (-.86, 0, -.2), (-.66, 0, -.12)], [(0, '#063a3a'), (.6, '#12a878'), (.88, '#ff6a1a'), (1, '#ffd08a')], 12, .025, rung=(0, .05, 0), rang=.05)

# ---------------- 9. ca giap co ----------------
def q_giapco():
    P = [(-.6, .018, -.018, .012), (-.42, .06, -.055, .04), (-.2, .13, -.115, .09), (.0, .185, -.16, .135), (.16, .2, -.17, .155), (.32, .185, -.11, .15), (.44, .14, -.03, .118), (.52, .08, .005, .07), (.555, .045, .02, .03)]
    G = nan_than(P, (-.66, -.004, -.32), (.64, .3, .32), .0046)
    def ranh(ps, r=.006): G.ong(ps, [r, r * 1.5, r], k=.008, tru=True)
    for x in (.02, .17, .315): ranh([(x, 0, .24), (x - .02, .15, .1), (x + .02, .13, -.14)], .0065)  # khe giua cac tam giap
    ranh([(.0, .155, .06), (.2, .175, .07), (.4, .13, .06)]); ranh([(.02, .13, -.07), (.17, .15, -.07), (.31, .14, -.05)])
    G.ong([(.27, .13, .12), (.38, .125, .12), (.48, .07, .075)], [.018, .036, .012], k=.025, vang=True); G.el((.4, .13, .07), (.036, .03, .032), k=.014, tru=True)
    for i, x in enumerate((.24, .13, .02)): G.ong([(x, 0, .19), (x - .04, 0, .25), (x - .11, 0, .275)], [.04, .024, .002], k=.03, vang=True)
    for x, y, z in ((.08, .16, .0), (.24, .165, -.01), (.09, .13, .11), (.24, .13, .12)): G.el((x, y, z), (.022, .018, .022), k=.012, vang=True)
    giap = lambda p: mem(p[:, 0], -.03, .0)
    def cham(p, n, va): q = goc_q(P, p); h, _ = mau_vay(-p[:, 0], q * 1.5, 24, 1.5); g = giap(p); tia_ = .5 + .5 * np.sin(np.hypot((p[:, 0] % .148) - .074, p[:, 2] * .8) * 330); return .005 * h * (1 - g) + g * (.0026 * tia_ + .003 * (loang(p, 45) - .5))
    def mau(p, n, va):
        q = goc_q(P, p); g = giap(p); c0 = tron3(nen3(p, '#8a1a0a'), '#ff5a1a', van(p, 13)); c0 = tron3(c0, '#1a0408', .85 * mem(np.sin(p[:, 0] * 40 + 1.5 * np.sin(q * 4)), .3, .6) * mem(q, .0, .3)); c0 = tron3(c0, '#ffd08a', mem(q, -.4, -.75)); c1 = tron3(nen3(p, '#a8782a'), '#ffe0a0', van(p, 17, 3)); c1 = tron3(c1, '#4a2408', van(p, 30, 5, .58, .7) * .7)
        c = c0 * (1 - g)[:, None] + c1 * g[:, None]; c = tron3(c, '#ff3a1a', .0 * g); return tron3(c, '#fff0c0', mem(va, .012, .0) * .8)
    m = da('dagc', .24, da_=50, canh_=.6, sau=.05, gi=(.03, .008, .002)); da_sdf(G, 'than', m, mau, cham)
    H = Nan((.1, -.005, -.36), (.62, .2, .06), .0044); H.ong([(.2, .115, -.1), (.32, .1, -.19), (.44, .055, -.21), (.51, -.005, -.2)], [.05, .05, .042, .034], k=.03); H.ong([(.22, 0, -.13), (.36, 0, -.21)], [.06, .05], k=.05); H.ong([(.47, .02, -.18), (.525, .018, -.12), (.545, .012, -.055)], [.036, .024, .002], k=.02, vang=True)
    da_sdf(H, 'ham', da('dagh', .24, da_=50, canh_=.6, gi=(.03, .008, .002)), lambda p, n, va: tron3(tron3(nen3(p, '#a8782a'), '#ffe0a0', van(p, 17, 3)), '#6a0010', mem(n[:, 2], .35, .7) * (np.abs(p[:, 1]) < .085) * mem(va, .01, .03)))
    ng = vl('luoid', (.95, .86, .6), .3, .2, sau=.03, canh_=.6, coat=.8); ong('than', [(.2, 0, -.06), (.36, 0, -.05), (.48, 0, .0)], [.09, .085, .03], mat('vomg', (.35, .0, .02), 0, .4)[0], 18)
    for s in (-1, 1):  # luoi xuong sac thay rang
        luaa('than', [(.525, s * .03, .06), (.53, s * .03, -.03), (.515, s * .026, -.12)], .042, ng, .4, 2, N=16, mui=.02); luaa('than', [(.45, s * .085, .02), (.45, s * .082, -.05), (.435, s * .078, -.1)], .04, ng, .35, 2, N=16, mui=.02); luaa('ham', [(.4, s * .062, -.18), (.42, s * .062, -.1), (.42, s * .058, -.045)], .036, ng, .35, 2, N=16, mui=.02)
        du('mat', (.402, s * .142, .072), (.4, s, .2), .037, ('#ffffb0', '#ff3a08', '#5a0000'), .3, 2.2); cs = [(0, '#6a1208'), (.6, '#ff5a1a'), (1, '#ffd08a')]
        vay('nguc', [(.04, s * .135, -.07), (-.1, s * .11, -.08)], [(-.04, s * .32, -.2), (-.2, s * .42, -.26), (-.22, s * .26, -.18)], cs, 9, .035, rung=(.02, s * .02, .08), tre=.7, rang=.06)
    vay('duoi', [(-.54, 0, .03), (-.6, 0, 0), (-.54, 0, -.028)], [(-.8, 0, .34), (-.7, 0, .16), (-.66, 0, .02), (-.7, 0, -.1), (-.76, 0, -.22)], cs, 13, .03, rung=(0, .04, 0), rang=.07); vay('lung', [(-.38, 0, .07), (-.12, 0, .15)], [(-.5, 0, .17), (-.36, 0, .27), (-.2, 0, .24)], cs, 8, .03, rung=(0, .03, 0), rang=.1); vay('bung', [(-.42, 0, -.055), (-.28, 0, -.09)], [(-.52, 0, -.16), (-.42, 0, -.2), (-.33, 0, -.17)], cs, 6, .02, rung=(0, .03, 0), rang=.1)

# ---------------- 10. ran bien ba dau ----------------
CO3 = [((-.02, .02), (.42, .10), .46), ((-.04, .06), (.25, .44), .5), ((-.12, .06), (-.10, .60), .56)]  # goc co, goc dau, do dai co
DUONG = [[(-.06, .0), (.1, .0), (.26, .09), (.36, .14), (.44, .10)], [(-.08, .02), (.05, .15), (.05, .3), (.12, .43), (.27, .44)], [(-.14, .02), (-.17, .2), (-.27, .37), (-.24, .56), (-.08, .60)]]
MAUQ = dict(lung='#0a4a6a', lung2='#18b0b0', bung='#ffd890', gai='#ff3a2a', vom='#8a0014')
def dau_ran(k=1.0, vx=.0125):  # dau dai 1, goc co o (0,0,0), mui ve +x; tra ve (cac vat dau, cac vat ham)
    cu = set(C.objects); G = Nan((-.2, -.01, -.3), (1.12, .42, .5), vx); G.el((.2, 0, .06), (.3, .25, .2)); G.el((.02, 0, .0), (.18, .19, .18), k=.08); G.ong([(.3, 0, .12), (.6, 0, .09), (.86, 0, .06), (1.0, 0, .02)], [.19, .145, .115, .07], k=.08); G.el((.3, .16, -.04), (.2, .1, .13), k=.08)
    G.ong([(.18, .2, .2), (.38, .2, .235), (.58, .13, .17)], [.03, .07, .02], k=.03, vang=True); G.el((.42, .205, .13), (.075, .055, .05), (0, .2, 0), k=.02, tru=True); G.el((.96, .06, .1), (.04, .03, .02), k=.015, tru=True); G.ong([(.86, .075, .15), (.95, .085, .13), (1.0, .05, .09)], [.015, .03, .012], k=.02, vang=True)
    G.ong([(1.03, -.01, -.03), (.92, .1, -.035), (.7, .15, -.02), (.42, .215, -.05), (.22, .24, -.1)], [.03, .034, .036, .034, .01], k=.02, vang=True); G.el((.62, 0, -.1), (.46, .13, .11), k=.03, tru=True)
    for i in range(6): G.ong([(.62 - .11 * i, 0, .2), (.57 - .11 * i, 0, .27 + .012 * i), (.47 - .11 * i, 0, .3 + .02 * i)], [.035, .024, .002], k=.025, vang=True)
    M = MAUQ
    def cham(p, n, va): h, _ = mau_vay(-p[:, 0], np.arctan2(p[:, 2], np.abs(p[:, 1]) + .02), 11, 3.); return .014 * h * mem(p[:, 0], .75, .3) * mem(p[:, 2], -.06, .0)
    def mau(p, n, va): h, r = mau_vay(-p[:, 0], np.arctan2(p[:, 2], np.abs(p[:, 1]) + .02), 11, 3.); c = tron3(nen3(p, M['lung']), M['lung2'], .25 + .6 * r * mem(h, .2, .8)); c = tron3(c, M['bung'], mem(p[:, 2], -.03, -.14) * (np.abs(p[:, 1]) > .1)); c = tron3(c, M['gai'], mem(va, .035, .0)); return tron3(c, M['vom'], ((n[:, 2] < -.1) & (p[:, 0] > .15) & (np.abs(p[:, 1]) < .145) & (p[:, 2] < .04)) * 1.)
    da_sdf(G, 'dau', da('dadr', .24, da_=14, canh_=.4, sau=.1, coat=.7), mau, cham); ng = ngaq(); sg = vl('sungq', (.75, .55, .3), .25, .28, sau=.08, mu=1.9, gi=(.06, .012, .004), canh_=.7, coat=.5)
    for s in (-1, 1):
        for i in range(9): t = i / 8; q = spl([(1.0, .035, -.05), (.92, .1, -.06), (.7, .145, -.045), (.45, .195, -.07)], t); L = (.13, .3, .12, .15, .11, .14, .2, .12, .1)[i]; rang_('dau', (q[0], s * q[1], q[2]), (.08, 0, -1), L, .03 if L > .18 else .02, ng, (-.05 * (L > .18), 0, 0))
        du('dau', (.43, s * .2, .13), (.4, s, .25), .066, ('#ffffb0', '#ffb010', '#c81a00'), .24, 2.6)
        luaa('dau', [(.14, s * .17, .17), (-.06, s * .27, .34), (-.3, s * .3, .42), (-.5, s * .24, .58)], .085, sg, .9, 7, N=28); luaa('dau', [(.1, s * .22, .06), (-.1, s * .34, .12), (-.3, s * .38, .1)], .06, sg, .9, 6, N=24)
        vay('dau', [(.16, s * .2, .1), (.1, s * .21, -.02), (.14, s * .18, -.13)], [(-.1, s * .42, .3), (-.26, s * .5, .06), (-.2, s * .44, -.16), (-.0, s * .3, -.28)], [(0, M['lung']), (.55, M['gai']), (1, '#ffc04a')], 7, .03, rung=(0, 0, 0), rang=.24)
    tren = set(C.objects) - cu; cu = set(C.objects)
    H = Nan((-.06, -.01, -.42), (1.0, .32, .04), vx); H.ong([(.1, .17, -.1), (.35, .17, -.18), (.66, .11, -.235), (.9, -.01, -.24)], [.08, .06, .05, .045], k=.03, vang=True); H.ong([(.1, 0, -.15), (.45, 0, -.25), (.82, 0, -.265)], [.12, .075, .045], k=.05)
    for i in range(3): H.ong([(.8 - .2 * i, .02, -.29), (.74 - .2 * i, .03, -.37), (.64 - .2 * i, .03, -.4)], [.03, .02, .002], k=.02, vang=True)
    da_sdf(H, 'ham', da('dahr', .26, da_=14, canh_=.4, sau=.1, coat=.7), lambda p, n, va: tron3(tron3(nen3(p, M['bung']), M['lung2'], mem(p[:, 2], -.24, -.12) * .8), M['vom'], mem(n[:, 2], .3, .6) * (np.abs(p[:, 1]) < .13)))
    for s in (-1, 1):
        for i in range(8): t = i / 7; q = spl([(.89, .03, -.21), (.74, .085, -.195), (.5, .135, -.16), (.34, .16, -.13)], t); L = (.1, .24, .1, .12, .09, .12, .1, .08)[i]; rang_('ham', (q[0], s * q[1], q[2]), (.06, 0, 1), L, .026 if L > .18 else .018, ng, (-.04 * (L > .18), 0, 0))
    lm = mat('luoir', (.75, .02, .1), 0, .2, Coat_Weight=1)[0]; ong('ham', [(.2, 0, -.13), (.5, 0, -.17), (.8, 0, -.12), (.95, 0, -.08)], [.05, .04, .026, .018], lm, 14)
    for s in (-1, 1): ong('ham', [(.94, 0, -.08), (1.04, s * .04, -.05), (1.14, s * .08, -.09)], [.016, .011, .002], lm, 10)
    return tren, set(C.objects) - cu
def dat_dau(ds, ten, goc_, xoay_, k, y=0):
    M = Matrix.Translation((goc_[0], y, goc_[1])) @ Matrix.Rotation(-xoay_, 4, 'Y') @ Matrix.Scale(k, 4)
    for o in ds:
        q = o.copy(); q.data = o.data.copy(); C.objects.link(q); q.data.transform(M @ o.matrix_world); q.matrix_world = Matrix(); q.name = ten
def mau_co(p, q_, r=1.):  # van vay co va than ran: q_ -1 bung .. 1 lung
    M = MAUQ; c = tron3(nen3(p, M['lung']), M['lung2'], van(p, 11) * .8); c = tron3(c, '#021420', .7 * mem(np.sin(p[:, 0] * 20 + p[:, 2] * 34 + q_ * 1.5), .45, .75) * mem(q_, .0, .3)); b = mem(q_, -.25, -.5); return tron3(tron3(c, M['bung'], b), '#7a3a10', .7 * b * mem(np.sin((p[:, 2] + p[:, 0] * .6) * 170), .3, .8))
def co_ran(ten, D, rs, y, vx=.0062, gai=9, km=.018):
    lo = np.min(D, 0); hi = np.max(D, 0); m = max(rs) + .06; G = Nan((lo[0] - m, -.005, lo[1] - m), (hi[0] + m, m, hi[1] + m), vx); pts = [(x, 0, z) for x, z in D]; G.ong(pts, rs, k=.02)
    T = np.array([spl(pts, t) for t in np.linspace(0, 1, 120)]); tg = np.gradient(T, axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]; nl = np.stack([-tg[:, 2], 0 * tg[:, 0], tg[:, 0]], 1)
    for i in range(gai): k = int((i + .6) / gai * 112); r = float(np.interp(k / 119 * (len(rs) - 1), range(len(rs)), rs)); a = T[k] + nl[k] * r * .85; G.ong([tuple(a), tuple(a + nl[k] * .04 - tg[k] * .01), tuple(a + nl[k] * .062 - tg[k] * .042)], [km, km * .65, .001], k=.012, vang=True)
    def q_(p): d = np.linalg.norm(p[:, None, [0, 2]] - T[None, :, [0, 2]], axis=2); j = d.argmin(1); return np.clip(((p - T[j]) * nl[j]).sum(1) / np.maximum(np.interp(j / 119 * (len(rs) - 1), range(len(rs)), rs), .01), -1, 1), j
    def cham(p, n, va): q, j = q_(p); h, _ = mau_vay(-j / 119. * 1.0, np.arcsin(q), 26, 3.6); return .0045 * h * mem(q, -.4, -.2)
    def mau(p, n, va): q, j = q_(p); return tron3(mau_co(p, q), MAUQ['gai'], mem(va, .014, .0))
    da_sdf(G, ten, da('da' + ten, .24, da_=50, canh_=.35, coat=.7), mau, cham)
    for o in C.objects:
        if o.name.split('.')[0] == ten: o.location.y = y
def q_badau():
    P = [(-.42, .09, -.1, .085), (-.28, .13, -.13, .12), (-.1, .15, -.16, .15), (.06, .12, -.15, .13), (.16, .05, -.1, .07), (.2, .0, -.06, .02)]
    G = nan_than(P, (-.86, -.004, -.34), (.3, .26, .34), .0056); D_ = [(-.36, 0, -.0), (-.52, 0, -.05), (-.66, 0, -.02), (-.74, 0, .1), (-.68, 0, .2)]; G.ong(D_, [.095, .068, .044, .022, .004], k=.05)
    for i in range(12):
        x = .06 - .052 * i; z = cr(P, x)[0] if x > -.38 else .055 - (x + .38) * .3; h = .085 - .003 * i; G.ong([(x, 0, z - .015), (x - .015, 0, z + h * .6), (x - .05, 0, z + h)], [.026, .017, .002], k=.02, vang=True)
    q_ = lambda p: np.clip((p[:, 2] + .01) / .13, -1, 1)
    def cham(p, n, va): h, _ = mau_vay(-p[:, 0], np.arcsin(q_(p)), 24, 2.4); return .006 * h * mem(q_(p), -.4, -.2)
    da_sdf(G, 'than', da('dabd', .24, da_=50, canh_=.35, coat=.7), lambda p, n, va: tron3(mau_co(p, q_(p)), MAUQ['gai'], mem(va, .016, .0)), cham)
    for i, y in ((0, -.1), (1, 0), (2, .09)): co_ran('co%d' % i, DUONG[i], [.1, .078, .066, .06, .058], y)
    tr, ha = dau_ran()
    for i, (y, xo, k) in enumerate(((-.1, -.16, .33), (0, .04, .35), (.09, .2, .33))): dat_dau(tr, 'dau%d' % i, CO3[i][1], xo, k, y); dat_dau(ha, 'ham%d' % i, CO3[i][1], xo - .06, k, y)
    for o in tr | ha: bpy.data.objects.remove(o)
    cs = [(0, MAUQ['lung']), (.55, MAUQ['lung2']), (.85, MAUQ['gai']), (1, '#ffc04a')]
    for s in (-1, 1): vay('nguc', [(.02, s * .12, -.09), (-.14, s * .13, -.11)], [(.02, s * .3, -.28), (-.14, s * .42, -.36), (-.32, s * .4, -.32), (-.28, s * .24, -.2)], cs, 8, .04, rung=(.05, s * .02, .08), tre=.6, rang=.14); vay('hau', [(-.36, s * .08, -.08), (-.46, s * .06, -.08)], [(-.42, s * .22, -.24), (-.56, s * .3, -.28), (-.58, s * .18, -.18)], cs, 6, .03, rung=(.05, s * .02, .06), tre=1.5, rang=.14)
    vay('duoi', [(-.72, 0, .06), (-.74, 0, .12), (-.69, 0, .19)], [(-.86, 0, .04), (-.92, 0, .18), (-.84, 0, .32), (-.68, 0, .34)], cs, 9, .02, rung=(0, .04, .03), rang=.2)

exec(_p[0])
QUAI = dict(quyrang=(q_quyrang, 16, 18, 1, .085, 320, .9, False, (1, .5, .2)), luondien=(q_luondien, 30, 16, 1, .12, 420, .75, False, (.4, .8, 1)), maoquy=(q_maoquy, 22, 18, 1, .07, 360, 1.0, False, (1, .5, .3)), bogiap=(q_bogiap, 60, 0, 21, .05, 380, 1.0, False, (.3, .9, 1)),
    mapbua=(q_mapbua, 42, 10, 1, .085, 520, 1.08, False, (.4, .8, 1)), ruagai=(q_ruagai, 58, 0, 3, .06, 480, 1.08, False, (1, .6, .3)), mucma=(q_mucma, 56, 0, 4, .05, 560, .9, False, (.4, .9, 1)), langbien=(q_langbien, 24, 18, 1, .085, 660, .9, False, (1, .6, .3)),
    giapco=(q_giapco, 18, 22, 1, .075, 660, .95, True, (1, .6, .25)), badau=(q_badau, 14, 14, 20, 0, 760, 1.1, False, (1, .45, .25)))
if TEN in QUAI: F3[TEN] = QUAI[TEN]
RONG = 2.1 if TEN == 'mucma' else 1.85 if TEN == 'badau' else 1.8 if TEN == 'luondien' else 1.95 if TEN == 'langbien' else 1.75 if TEN in ('giapco', 'bogiap', 'ruagai') else 1.6

# ---------------- nen: nghia dia thuy quai (nhin tu tren) ----------------
def san_nen(huong):  # python sanquai.py 1 <thu muc> nenngang | nendoc
    ng = huong == 'nenngang'; W, H = (10, 6) if ng else (10 * 860 / 1806 * 1.26, 12.6); px = tuple(round(v * float(os.environ.get('NEN_K', '1'))) for v in ((1500, 900) if ng else (860, 1806))); rs2 = np.random.RandomState(8)
    w, h = int(W * 130), int(H * 130); X, Y = np.meshgrid(np.linspace(-W / 2, W / 2, w), np.linspace(-H / 2, H / 2, h)); n1 = nhieu2(w, h, 5, int(5 * H / W) + 1, 1) * .5 + nhieu2(w, h, 16, int(16 * H / W) + 1, 2) * .3 + nhieu2(w, h, 70, int(70 * H / W), 3) * .2
    mep = np.minimum(W / 2 - np.abs(X), H / 2 - np.abs(Y)); c = nen([(.2, '#0a1c20'), (.5, '#1c4444'), (.82, '#3c6e64')], n1); gon = .5 + .5 * np.sin((X * .6 + Y + nhieu2(w, h, 4, 5, 9) * 3) * 11); c = c * (.86 + .2 * gon)[..., None]
    P = np.stack([rs2.uniform(-W / 2, W / 2, 34), rs2.uniform(-H / 2, H / 2, 34)], 1); u = X + n1 * .6 + .1 * np.sin(Y * 7); v = Y + n1 * .5 + .1 * np.sin(X * 8); d = np.sort(np.stack([np.hypot(u - a, v - b) for a, b in P]), 0); ke = (1 - mem(d[1] - d[0], .0, .06)) * (1 - mem(mep, .5, 1.5)) * mem(nhieu2(w, h, 6, 6, 12), .35, .6)
    c = pha(c, hx('#ff5a18'), ke); c = pha(c, hx('#7a1a08'), .5 * np.exp(-((d[1] - d[0]) / .16) ** 2) * (1 - mem(mep, .4, 1.4)) * mem(nhieu2(w, h, 6, 6, 12), .35, .6))
    m = _o['chat']('san', np.clip(c, 0, 1).astype(np.float32), cao=np.clip(n1 * .6 + gon * .12 - ke * .3, 0, 1), rough=.85, e=.0, coat=0, bump=.8, vien=0, net=False, sang=np.clip(ke * 1.6, 0, 1)); bpy.ops.mesh.primitive_plane_add(size=1); p = bpy.context.object; p.scale = (W, H, 1); p.data.materials.append(m)
    xuong = vl('xuong', (.26, .25, .19), 0, .5, sau=.25, mu=1.6, gi=(.05, .05, .035), canh_=.35, bump=.5); da_ = [vl('dan%d' % i, q, 0, .8, sau=.3, mu=1.5, gi=(.004, .01, .012), canh_=.1, bump=.8) for i, q in enumerate([(.03, .07, .075), (.05, .10, .095), (.02, .04, .05)])]; go = vl('gon', (.13, .07, .035), 0, .7, sau=.2, mu=1.6, gi=(.01, .01, .01), canh_=.2, bump=.8)
    # bo xuong khong lo: song lung uon theo mep, suon cong vao trong, so o cuoi
    D = [(-4.4, -2.9), (-4.15, -1.5), (-3.9, 0.), (-3.3, 1.4), (-2.0, 2.3), (-.4, 2.5)] if ng else [(-2.5, -3.2), (-2.35, -1.2), (-2.2, .8), (-2.0, 2.8), (-1.4, 4.3), (-.2, 5.1)]
    T = np.array([spl([(a, b, 0) for a, b in D], t) for t in np.linspace(0, 1, 60)]); tg = np.gradient(T, axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]
    for k in range(0, 60, 3):
        q, t = Vector(T[k]), Vector(tg[k]); n = Vector((-t.y, t.x, 0)); r = .17 * (.55 + .45 * math.sin(math.pi * min(1, k / 50 + .15))); ball(r, q + Vector((0, 0, .12)), xuong, 'xg', (1, 1, .9), 20)
        for s in (-1, 1): L = (.95 if s < 0 else .5) * (.5 + .6 * math.sin(math.pi * min(1, k / 55 + .1))) * rs2.uniform(.85, 1.08); ong('xg', [q + Vector((0, 0, .14)), q + n * s * L * .5 + Vector((0, 0, .42)) - t * .06, q + n * s * L - t * .25 + Vector((0, 0, .02))], [.075, .06, .02], xuong, 10)
    e, t = Vector(T[-1]), Vector(tg[-1]); n = Vector((-t.y, t.x, 0)); cu = set(C.objects); G = Nan((-.5, -.01, -.4), (1.5, .8, .7), .022); G.el((.05, 0, .12), (.42, .42, .32)); G.ong([(.3, 0, .1), (.8, 0, .08), (1.3, 0, .02)], [.3, .2, .08], k=.15); G.el((.32, .24, .28), (.15, .11, .22), k=.05, tru=True); G.el((1.0, .06, .22), (.13, .04, .12), k=.03, tru=True); G.ong([(-.1, .3, .1), (-.35, .5, .1), (-.42, .72, .05)], [.12, .08, .01], k=.06); G.ong([(.1, .36, .02), (.5, .32, -.05), (1.1, .16, -.05)], [.06, .07, .03], k=.03)
    G.luoi('so', xuong, None, None)
    for i in range(6):
        for s in (-1, 1): ong('so', [(1.25 - .16 * i, s * (.08 + .045 * i), .0), (1.3 - .16 * i, s * (.16 + .05 * i), -.02), (1.34 - .16 * i, s * (.22 + .05 * i), .02)], [.035, .025, .002], xuong, 8)
    M = Matrix.Translation(e + t * .35) @ Matrix.Rotation(math.atan2(t.y, t.x), 4, 'Z') @ Matrix.Scale(.9, 4)
    for o in set(C.objects) - cu: o.data.transform(M @ o.matrix_world); o.matrix_world = Matrix()
    # xac tau: suon go va van o goc doi dien
    x0, y0, g0 = (3.7, -2.0, 2.5) if ng else (1.75, -4.9, 2.0); ca, sa = math.cos(g0), math.sin(g0)
    f = lambda a, b, z: (x0 + a * ca - b * sa, y0 + a * sa + b * ca, z)
    for i in range(9): a = -1.7 + .42 * i; w_ = .85 * (1 - (a / 2.1) ** 2) ** .5; ong('tau', [f(a, -w_, .5), f(a, -w_ * .7, .16), f(a, 0, .05), f(a, w_ * .7, .16), f(a, w_, .5 - .3 * (i % 3 == 1))], [.055] * 5, go, 8)
    ong('tau', [f(-2.1, 0, .3), f(-1.4, 0, .1), f(1.4, 0, .1), f(2.3, 0, .55)], [.08, .09, .09, .06], go, 10)
    for s in (-1, 1):
        for z, k in ((.5, 1), (.3, .86)): ong('tau', [f(-2., s * .1, z), f(-1.2, s * .72 * k, z), f(0, s * .86 * k, z), f(1.2 - .5 * (s > 0), s * .7 * k, z)], [.05] * 4, go, 8)
    def bo(lui): a = rs2.uniform(0, 2 * (W + H)); return (rs2.uniform(-W / 2, W / 2), (H / 2 - rs2.uniform(-.2, lui)) * rs2.choice([-1, 1])) if a < 2 * W else ((W / 2 - rs2.uniform(-.2, lui)) * rs2.choice([-1, 1]), rs2.uniform(-H / 2, H / 2))
    for i in range(34 if ng else 44):
        x, y = bo(.35); s = rs2.uniform(.2, .55); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=s, location=(x, y, s * .1)); o = bpy.context.object; sd = rs2.uniform(0, 99)
        for q in o.data.vertices: q.co *= 1 + .4 * noise.noise(q.co * (1.5 / s) + Vector((sd, 0, 0))) + .13 * noise.noise(q.co * (4.5 / s) + Vector((sd, 1, 0)))
        o.scale = (rs2.uniform(.9, 1.4), rs2.uniform(.8, 1.2), .8); o.rotation_euler[2] = rs2.uniform(0, 6); o.data.materials.append(da_[i % 3]); o.name = 'da'; smooth(o)
    san_ = [mat('sh%d' % i, lin(hx(q)), 0, .5, Emission_Color=(*lin(hx(q)), 1), Emission_Strength=.12)[0] for i, q in enumerate(('#c8281a', '#ff7a1a', '#0fa898'))]
    for i in range(13):
        x, y = bo(.5); m = san_[i % 3]; s = rs2.uniform(.3, .55)
        for k in range(8): a = k * .785 + rs2.uniform(-.2, .2); L = s * rs2.uniform(.6, 1.1); ong('sh', [(x, y, .05), (x + math.cos(a) * L * .5, y + math.sin(a) * L * .5, .3 * s + .1), (x + math.cos(a + .3) * L, y + math.sin(a + .3) * L, .2)], [s * .12, s * .08, s * .02], m, 7)
    cd.type = 'ORTHO'; cd.sensor_fit = 'HORIZONTAL'; cd.ortho_scale = W; cd.dof.use_dof = False; cam.location = (0, 0, 9); cam.rotation_euler = (0, 0, 0); wd = bpy.data.worlds.new('wn'); S.world = wd; wd.use_nodes = True; b = next(n for n in wd.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = (.3, .6, .65, 1); b.inputs[1].default_value = .3
    for o in list(C.objects):
        if o.type == 'LIGHT': bpy.data.objects.remove(o)
    area((-W * .5, H * .6, 8), (0, 0, 0), 3, 1300 if ng else 1700, (.8, 1, .92)); area((W * .5, -H * .4, 4), (0, 0, 0), 2.5, 260, (1, .5, .25))
    S.render.film_transparent = False; S.render.resolution_x, S.render.resolution_y = px; S.cycles.samples = 40; S.view_settings.view_transform = 'Khronos PBR Neutral'
    S.render.filepath = f'{OUT}/{huong}.png'; bpy.ops.render.render(write_still=True)

# ---------------- o sanh: ba dau quai ngoi len ----------------
def o_chu():  # python sanquai.py 1 <thu muc> ochu
    tr, ha = dau_ran(vx=.0095); m0 = Matrix.Rotation(math.radians(-90), 4, 'Z')  # mui ve may anh
    for i, (x, y, z, quay, ngua, k) in enumerate(((-.04, -.4, -.24, -22, 7, 1.0), (-.44, .35, .27, -44, 10, .72), (.42, .35, .34, 30, 10, .72))):
        M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(quay), 4, 'Z') @ m0 @ Matrix.Rotation(math.radians(ngua), 4, 'Y') @ Matrix.Scale(k, 4)
        for o in tr | ha:
            mo_ = Matrix.Rotation(math.radians(9), 4, 'Y') if o in ha else Matrix()
            q = o.copy(); q.data = o.data.copy(); C.objects.link(q); q.data.transform(M @ mo_ @ o.matrix_world); q.matrix_world = Matrix(); q.name = 'q%d' % i
        cu = set(C.objects); K = .33 / k  # co ran trong mat phang rieng roi dat vao sau dau
        co_ran('cc%d' % i, [(-.62, -.62), (-.5, -.36), (-.26, -.16), (.02, .0)], [.17, .15, .125, .1], 0, .009, 6, .03)
        for o in set(C.objects) - cu: o.data.transform(M @ Matrix.Scale(1.75, 4)); o.matrix_world = Matrix()
    for o in tr | ha: bpy.data.objects.remove(o)
    objs = [o for o in S.objects if o.type == 'MESH']; nuong(objs)
    canh3(8, 1000, 2.38, 1, False, (1, .35, .15), 48); S.cycles.samples = 48; S.render.filepath = f'{OUT}/ochu.png'; bpy.ops.render.render(write_still=True)
    i = Image.open(f'{OUT}/ochu.png').convert('RGBA'); a = np.asarray(i).copy(); a[..., 3] = a[..., 3] * np.clip((1000 - np.arange(1000)) / 70, 0, 1)[:, None]; Image.fromarray(a).save(f'{OUT}/sanquai-chu.png')  # co tan dan o mep duoi; dat ten nhu osanh.py xuat can

if __name__ == '__main__':
    if TEN.startswith('nen'): san_nen(TEN)
    elif TEN == 'ochu': o_chu()
    else: exec('if TEN in F3:' + _p[1])
