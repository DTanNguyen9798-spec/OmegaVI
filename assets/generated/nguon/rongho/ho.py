# Ho: luoi da tu SDF, khung xuong (than, co, dau, ham, bon chan 3 doan, duoi 6 doan), skinning, long to, soc ve tren tu the nghi.
# Toa do nghi: mat huong +x, chan dat z=0. Cuoi moi khung lat guong theo x de ho quay mat sang trai.
from chung import *
H, Mi, C, N, D = V(-.72, 0, .98), V(-.10, 0, .99), V(.50, 0, 1.02), V(.84, 0, 1.22), V(1.10, 0, 1.36)
BAN_LE = D + V(.04, 0, -.07)
def chan_truoc(s): return V(.56, .23 * s, 1.00), V(.44, .27 * s, .60), V(.60, .27 * s, .22), V(.76, .27 * s, .075)
def chan_sau(s): return V(-.76, .22 * s, .98), V(-.50, .29 * s, .60), V(-.94, .27 * s, .32), V(-.76, .27 * s, .075)
DUOI = [V(-1.02, 0, 1.08), V(-1.30, 0, 1.00), V(-1.55, 0, .89), V(-1.78, 0, .87), V(-1.98, 0, .97), V(-2.07, 0, 1.17), V(-2.01, 0, 1.38)]

# ---- SDF theo tung nhom xuong ----
def g_hong(p):  # hong
    pa = p.copy(); pa[:, 1] = np.abs(pa[:, 1])
    d = sd_el(p, H + V(-.02, 0, -.02), (.37, .27, .31)); d = smin(d, sd_ong(p, [H, Mi], [.26, .23]), .15)
    return smin(d, sd_el(pa, V(-.66, .18, 1.02), (.25, .13, .22), quay_y(-.5)), .04)        # mong
def g_giua(p):
    return smin(sd_ong(p, [H + V(.1, 0, 0), Mi, C], [.24, .235, .33]), sd_el(p, V(.14, 0, .91), (.42, .235, .245)), .12)
def g_nguc(p):
    pa = p.copy(); pa[:, 1] = np.abs(pa[:, 1])
    d = sd_el(p, C + V(-.02, 0, -.06), (.34, .28, .42)); d = smin(d, sd_el(p, V(.45, 0, 1.24), (.28, .2, .18)), .14)
    d = smin(d, sd_el(pa, V(.52, .20, 1.13), (.15, .11, .25), quay_y(.45)), .05)           # xuong ba vai noi
    return smin(d, sd_el(pa, V(.76, .11, .86), (.14, .13, .19)), .06)                      # co uc
def g_co(p): return sd_ong(p, [C + V(.02, 0, .04), N, D + V(-.08, 0, -.03)], [.27, .205, .185])
def g_dau(p):
    q = p - D; qa = q.copy(); qa[:, 1] = np.abs(qa[:, 1])
    d = sd_el(q, V(.0, 0, .03), (.21, .225, .19))                                        # so
    d = smin(d, sd_el(qa, V(.02, .14, -.07), (.15, .12, .14), quay_z(-.3)), .07)          # go ma (long bo)
    d = smin(d, sd_ong(q, [V(.06, 0, .11), V(.20, 0, .055), V(.272, 0, .035)], [.095, .075, .058]), .045)   # song mui rong
    d = smin(d, sd_el(qa, V(.245, .068, -.048), (.12, .10, .085)), .028)                     # hai mem ria day
    d = smin(d, sd_el(q, V(.302, 0, .022), (.04, .07, .038)), .03)                         # mui phang
    d = smin(d, sd_el(qa, V(-.055, .17, .205), (.035, .08, .08), quay_x(-.5)), .03)          # tai
    d = np.maximum(d, -sd_el(qa, V(-.02, .176, .212), (.03, .048, .054), quay_x(-.5)))
    d = smin(d, sd_ong(qa, [V(.06, .035, .165), V(.18, .07, .118), V(.155, .17, .112)], [.036, .046, .03]), .022)  # go may cau
    d = np.maximum(d, -sd_el(qa, V(.182, .092, .068), (.045, .042, .028), quay_z(.35)))     # hoc mat
    d = np.maximum(d, -sd_el(q, V(.19, 0, -.155), (.215, .16, .062), quay_y(-.05)))         # hoc mieng
    return d
def g_ham(p):
    q = p - D; qa = q.copy(); qa[:, 1] = np.abs(qa[:, 1])
    d = sd_ong(q, [V(.05, 0, -.14), V(.17, 0, -.152), V(.255, 0, -.14)], [.095, .072, .056])
    d = smin(d, sd_ong(qa, [V(.01, .12, -.10), V(.14, .085, -.135), V(.25, .045, -.128)], [.05, .032, .025]), .035)
    return np.maximum(d, -sd_el(q, V(.2, 0, -.075), (.19, .07, .042)))
def g_tren(s): S, E, W, P = chan_truoc(s); return lambda p: smin(sd_ong(p, [S, E], [.19, .118]), sd_el(p, S + V(-.03, -.0 * s, -.02), (.21, .13, .30), quay_y(.28)), .05)
def g_cang(s): S, E, W, P = chan_truoc(s); return lambda p: sd_ong(p, [E, E + (W - E) * .3, W], [.115, .122, .078])
def g_ban(P, W):
    def f(p):
        d = smin(sd_ong(p, [W, P + V(-.01, 0, .015)], [.08, .09]), sd_el(p, P + V(.03, 0, .005), (.145, .125, .082)), .05)
        for k in (-1.5, -.5, .5, 1.5): d = smin(d, sd_el(p, P + V(.125 - .014 * abs(k), .048 * k, -.022), (.068, .032, .052)), .01)
        return d
    return f
def g_dui(s): J, K, A, Q = chan_sau(s); return lambda p: smin(sd_el(p, J * .55 + K * .45, (.22, .125, .34), quay_y(-.55)), sd_ong(p, [J, K], [.17, .105]), .08)
def g_ong(s): J, K, A, Q = chan_sau(s); return lambda p: sd_ong(p, [K, A], [.108, .058])
def g_duoi(i):
    r = [.105, .082, .07, .063, .058, .055, .05]
    return lambda p: sd_ong(p, [DUOI[i], DUOI[i + 1]], [r[i], r[i + 1]])

NHOM = {'hong': g_hong, 'giua': g_giua, 'nguc': g_nguc, 'co': g_co, 'dau': g_dau}
for s, k in ((1, 'x'), (-1, 'g')):
    S, E, W, P = chan_truoc(s); J, K_, A, Q = chan_sau(s)
    NHOM.update({f'tren{k}': g_tren(s), f'cang{k}': g_cang(s), f'bant{k}': g_ban(P, W), f'dui{k}': g_dui(s), f'ong{k}': g_ong(s), f'bans{k}': g_ban(Q, A)})
for i in range(6): NHOM[f'duoi{i}'] = g_duoi(i)
TEN = list(NHOM)

def than_sdf(p):
    d = None
    for t in TEN:
        e = NHOM[t](p)
        k = .022 if t.startswith('ban') or t.startswith('duoi') else .075
        d = e if d is None else smin(d, e, k)
    return d

# ---- Mau long: cam, trang bung, soc den (tinh tren tu the nghi) ----
CAM = V(.50, .145, .012); CAM_SAM = V(.22, .045, .006); KEM = V(.78, .72, .60); DEN = V(.012, .007, .005); HONG = V(.10, .03, .028)
def doan(p, P):
    d = np.full(len(p), 9.); tt = np.zeros(len(p)); n = len(P) - 1
    for i in range(n):
        a = np.array(P[i], float); b = np.array(P[i + 1], float) - a; t = np.clip((p - a) @ b / (b @ b), 0, 1)
        e = np.linalg.norm(p - a - t[:, None] * b, axis=1); m = e < d; d = np.where(m, e, d); tt = np.where(m, (i + t) / n, tt)
    return d, tt
def net(q, P, w):
    d, t = doan(q, P); wd = w * np.clip(np.minimum(t / .2 + .25, (1 - t) / .6 + .1), 0, 1)
    return 1 - mem(d, wd * .65, wd + .006)
# soc tren dau, toa do so voi D, nua ben y>0 (lat guong). Diem chieu tren mat dau
SOC_DAU = [([(.19, .005, .17), (.17, .055, .18), (.16, .085, .175)], .013), ([(.135, .0, .20), (.12, .06, .21), (.14, .125, .16)], .016), ([(.075, .0, .225), (.05, .07, .22), (.07, .14, .18)], .017),
    ([(.01, .0, .23), (-.02, .08, .215), (.02, .17, .16)], .019), ([(-.09, .03, .21), (-.10, .12, .175)], .018),
    ([(.16, .17, .04), (.08, .22, .045), (-.04, .23, .08)], .019), ([(.12, .20, -.02), (.03, .24, -.035), (-.09, .24, -.01)], .023), ([(.12, .18, -.075), (.02, .23, -.11), (-.08, .23, -.10)], .022),
    ([(.09, .15, -.13), (.0, .19, -.165), (-.08, .19, -.17)], .018), ([(.185, .11, .11), (.13, .17, .125), (.07, .20, .14)], .012), ([(.17, .15, .02), (.21, .13, -.015)], .008)]
TAM_DAU = V(-.02, 0, 0)
def tren_mat(q):
    d = q - TAM_DAU; return d / (np.linalg.norm(d, axis=1, keepdims=True) + 1e-9) * .24
def mau_ho(p, n):
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; ay = np.abs(y)
    q = p - D; qa = q.copy(); qa[:, 1] = np.abs(qa[:, 1])
    dau = mem(np.linalg.norm(q / (.36, .30, .28), axis=1), 1.15, .9)
    chan = mem(z, .72, .56) * (1 - dau)
    duoi = mem(x, -1.04, -1.14)
    w1 = on_nhieu(p, 7, 3); w2 = on_nhieu(p, 17, 8)
    lung = mem(z, 1.10, 1.32) * (1 - dau)
    c = CAM * (1 - lung[:, None] * .8) + CAM_SAM * lung[:, None] * .8
    c = c * (1 + .14 * on_nhieu(p, 11, 5))[:, None]
    # trang: bung, nguc duoi, mat trong chan, co duoi
    bung = mem(n[:, 2], -.25, -.7) * (1 - chan) * (1 - dau) * mem(z, 1.15, .95)
    trong = mem(-n[:, 1] * np.sign(y + 1e-9), .35, .75) * chan * mem(z, .12, .3)
    nguc = mem(x, .62, .8) * mem(z, 1.12, .95) * mem(n[:, 2], .3, -.1) * (1 - dau)
    # mat: mom, cam, ma duoi, vet tren mat
    mom = 1 - mem(np.linalg.norm((qa - V(.30, .065, -.085)) / (.11, .11, .07), axis=1), .85, 1.15)
    cam = mem(q[:, 2], -.085, -.125) * dau * mem(q[:, 0], -.02, .08)
    ma = mem(qa[:, 1], .11, .18) * mem(q[:, 2], -.02, -.09) * dau
    may = 1 - mem(np.linalg.norm((qa - V(.16, .095, .128)) / (.05, .048, .026), axis=1), .8, 1.3)
    quang = 1 - mem(np.linalg.norm((qa - V(.175, .095, .035)) / (.05, .045, .03), axis=1), .8, 1.25)
    trang = np.clip(bung + trong + nguc + mom + cam + ma + may + quang, 0, 1) * (1 - duoi * mem(n[:, 2], .1, -.5) * 0)
    c = c * (1 - trang[:, None]) + KEM * trang[:, None]
    # soc than: dai doc theo truc x, meo theo nhieu, thu nhon ve phia bung
    u = x + .05 * w1 + .018 * w2 + .10 * (z - 1.0) * np.sin(x * 3.1) - .14 * np.abs(z - 1.02) * np.sin(x * 2.3 + 1.0) * 0 + .09 * (z - 1.0) ** 2
    pha = u / .205 + .3 * on_nhieu(p, 3.3, 9)
    cach = np.abs(pha - np.round(pha)) * .205
    rong = .046 * np.clip(.62 + .55 * on_nhieu(p, 6.1, 11) + .5 * (z - 1.02), .12, 1.15)
    soc = (1 - mem(cach, rong * .6, rong)) * (1 - chan) * (1 - dau) * (1 - duoi) * mem(n[:, 2], -.75, -.35)
    # chan: khoanh ngang dut doan
    phc = (z + .045 * w1 + .05 * x) / .14
    cc = np.abs(phc - np.round(phc)) * .14
    soc_chan = (1 - mem(cc, .014, .030)) * chan * mem(z, .2, .36) * mem(on_nhieu(p, 8, 21), -.35, .0) * mem(-n[:, 1] * np.sign(y + 1e-9), .6, .2)
    # duoi: khoanh
    phd = (x + .02 * w1) / .17; cd = np.abs(phd - np.round(phd)) * .17
    soc_duoi = (1 - mem(cd, .032, .05)) * duoi
    soc_duoi = np.maximum(soc_duoi, mem(x, -2.2, -2.27))
    s_dau = np.zeros(len(p))
    m = dau > .01
    if m.any():
        qq = qa[m] + .007 * np.stack([on_nhieu(p[m], 40, 1), on_nhieu(p[m], 40, 2), on_nhieu(p[m], 40, 4)], 1)
        qs = tren_mat(qq)
        for P, w in SOC_DAU: s_dau[m] = np.maximum(s_dau[m], net(qs, list(tren_mat(np.array(P, float))), w * 1.2))
    den = np.clip(soc + soc_chan + soc_duoi + s_dau * dau, 0, 1)
    # tai: lung tai den co dom trang, trong tai kem
    tai = 1 - mem(np.linalg.norm((qa - V(-.055, .172, .21)) / (.07, .1, .11), axis=1), .8, 1.05)
    sau = tai * mem(n[:, 0], .0, -.4); den = np.maximum(den, sau)
    dom = 1 - mem(np.linalg.norm(qa - V(-.085, .175, .23), axis=1), .025, .045)
    tt = tai * mem(n[:, 0], .2, .55) * (1 - mem(np.linalg.norm((qa - V(-.03, .172, .205)) / (.075, .068, .072), axis=1), .7, 1.05) * 0)
    trg = tt * (1 - mem(np.linalg.norm(qa[:, 1:] - V(.175, .205), axis=1), .03, .055))
    den2 = tt - trg
    c = c * (1 - den2[:, None]) + CAM_SAM * .4 * den2[:, None]
    c = c * (1 - trg[:, None]) + KEM * .55 * trg[:, None]
    c = c * (1 - den[:, None]) + DEN * den[:, None]
    c = c * (1 - (dom * sau)[:, None]) + KEM * (dom * sau)[:, None]
    # mui hong, vien mat va mieng den
    mui = 1 - mem(np.linalg.norm((q - V(.35, 0, .035)) / (.04, .058, .03), axis=1), .8, 1.1)
    c = c * (1 - mui[:, None]) + HONG * mui[:, None]
    vm = 1 - mem(np.linalg.norm((qa - V(.185, .092, .064)) / (.055, .056, .038), axis=1), .85, 1.1)
    moi = dau * mem(np.abs(q[:, 2] + .1), .028, .008) * mem(q[:, 0], .06, .12) * mem(n[:, 2], .1, -.4)
    k = np.clip(vm + moi, 0, 1)
    c = c * (1 - k[:, None]) + DEN * k[:, None]
    for i in range(3):
        for j in range(5):
            k_ = 1 - mem(np.linalg.norm(qa - V(.33 - .022 * j - .004 * i * i, .072 + .011 * j + .006 * i, -.035 - .02 * i), axis=1), .006, .011)
            c = c * (1 - (k_ * .75)[:, None]) + DEN * (k_ * .75)[:, None]
    # trong mieng
    mieng = (1 - mem(np.linalg.norm((q - V(.19, 0, -.12)) / (.22, .13, .075), axis=1), .9, 1.1)) * mem(q[:, 0], .0, .06) * np.clip(mem(ay, .12, .09), 0, 1)
    c = c * (1 - mieng[:, None]) + V(.12, .008, .01) * mieng[:, None]
    mm = 1 - mem(np.linalg.norm((q - V(.345, 0, .03)) / (.055, .07, .042), axis=1), .9, 1.15)
    return c, np.clip(mui + mm * (q[:, 0] > .33) + k + mieng, 0, 1)

def dai_long(p):
    q = p - D; qa = q.copy(); qa[:, 1] = np.abs(qa[:, 1])
    dau = mem(np.linalg.norm(q / (.36, .30, .28), axis=1), 1.15, .9)
    l = .075 + .03 * mem(p[:, 2], .95, .7)
    l = l * (1 - .55 * mem(p[:, 2], .7, .4))
    l = l * (1 - .5 * mem(p[:, 2], .24, .12))
    l = l * (1 - dau) + .032 * dau
    ruf = mem(qa[:, 1], .11, .2) * mem(q[:, 2], .05, -.08) * mem(q[:, 0], .12, .0) * mem(np.linalg.norm(q, axis=1), .42, .3)
    l = l * (1 - ruf) + .14 * ruf
    l = l * (1 - .45 * (1 - mem(np.linalg.norm((qa - V(.17, .09, .09)) / (.11, .11, .09), axis=1), .7, 1.2)))
    mt = mem(np.linalg.norm((q - V(.25, 0, -.03)) / (.2, .2, .14), axis=1), 1.2, .8)
    l = l * (1 - mt) + .012 * mt
    tai = 1 - mem(np.linalg.norm((qa - V(-.055, .172, .21)) / (.08, .12, .12), axis=1), .9, 1.2)
    l = l * (1 - tai) + .022 * tai
    l = l + .03 * mem(p[:, 0], -1.05, -1.2) * 0
    return l

class Ho:
    def __init__(s, mat_da, mat_long, mat_tron, mat_mat, mat_dong, so_long=150000):
        s.mat_da, s.mat_long, s.mat_tron, s.mat_mat, s.mat_dong = mat_da, mat_long, mat_tron, mat_mat, mat_dong
        s.luoi = {}
        for ten, f, lo, hi, b in (('than', than_sdf, (-2.45, -.55, -.08), (1.65, .55, 1.75), .014), ('ham', g_ham, (1.05, -.22, 1.05), (1.45, .22, 1.35), .007)):
            v, fc = luoi_sdf(f, lo, hi, b)
            if ten == 'than':   # phan dau min hon: dung luoi rieng roi bo tam giac trung
                tam = v[fc].mean(1); fc = fc[~((tam[:, 0] > D[0] - .14) & (tam[:, 2] > D[2] - .25))]
                vh, fh = luoi_sdf(than_sdf, (D[0] - .15, -.34, D[2] - .27), (D[0] + .42, .34, D[2] + .36), .0062)
                tam = vh[fh].mean(1); fh = fh[(tam[:, 0] > D[0] - .14) & (tam[:, 2] > D[2] - .25)]
                v, fc = gop((v, fc), (vh, fh))
                dung = np.zeros(len(v), bool); dung[fc] = True; idx = np.cumsum(dung) - 1; v = v[dung]; fc = idx[fc].astype(np.int32)
                dist = np.stack([NHOM[t](v) for t in TEN], 1)
                w = np.exp(-(dist - dist.min(1, keepdims=True)) / .045); w[w < .01] = 0; w /= w.sum(1, keepdims=True)
            else:
                w = None
            n = phap(v, fc); c, trui = mau_ho(v, n)
            if ten == 'ham': c = np.where((n[:, 2] > .35)[:, None], V(.14, .01, .012), KEM * .9); trui = (n[:, 2] > .35) * 1.
            s.luoi[ten] = dict(v=v, f=fc, w=w, n=n, c=c, trui=trui)
        s.long = {t: s.tao_long(t, so_long if t == 'than' else 2500) for t in ('than', 'ham')}
    def tao_long(s, ten, so):
        L = s.luoi[ten]; v, f, n = L['v'], L['f'], L['n']
        tri, w = rai(v, f, so, 5 if ten == 'than' else 6)
        g = lambda a: (a[tri] * w[..., None]).sum(1)
        p = g(v); nn = chuan(g(n)); c, trui = mau_ho(p, nn)
        if ten == 'ham': c = np.tile(KEM, (len(p), 1)); trui = (nn[:, 2] > .25) * 1.
        q = p - D
        flow = np.tile(V(-1, 0, -.28), (len(p), 1))
        chan = mem(p[:, 2], .75, .5)[:, None]; flow = flow * (1 - chan) + V(-.25, 0, -1) * chan
        dau = mem(np.linalg.norm(q / (.36, .30, .28), axis=1), 1.15, .9)[:, None]
        toa = chuan(p - (D + V(.36, 0, .02))) + V(-.35, 0, -.1); flow = flow * (1 - dau) + toa * dau
        t = chuan(flow - nn * (flow * nn).sum(1)[:, None])
        rng = np.random.default_rng(9)
        l = dai_long(p) * .82 * (.65 + .6 * rng.random(len(p))) * (trui < .5)
        d = chuan(t + nn * .42 + rng.normal(0, .14, (len(p), 3)))
        K = 4; ts = np.linspace(0, 1, K)
        P = p[:, None] + d[:, None] * (l[:, None] * ts)[..., None]
        P += nn[:, None] * ((ts - ts * ts) * .25)[None, :, None] * l[:, None, None] + V(0, 0, -1) * (ts ** 2 * .22)[None, :, None] * l[:, None, None]
        r = np.where(trui[:, None] > .5, 0, .0022 * (1 - .85 * ts)[None, :])
        keep = l > 0
        P, r, c, pp = P[keep], r[keep], c[keep], p[keep]
        from scipy.spatial import cKDTree
        chu = rng.choice(len(P), max(len(P) // 16, 1), replace=False)
        _, j = cKDTree(pp[chu]).query(pp); g_ = chu[j]
        P = P + (P[g_] - P) * (ts ** 1.3 * .72)[None, :, None] * (np.linalg.norm(P[:, -1] - P[g_, -1], axis=1) < .12)[:, None, None]
        c = c * (.55 + 1.0 * rng.random(len(P)))[g_, None] * (.8 + .4 * rng.random(len(P)))[:, None]
        wk = None if L['w'] is None else (L['w'][tri] * w[..., None]).sum(1)[keep]
        return dict(P=P, r=r, c=c, w=wk)

    # ---- Tu the ----
    def bien(s, q):
        B = M(quay_y(q['nghieng']), V(0, 0, -q['khom'])) 
        tam = V(0, 0, .95); B = M(t=tam) @ B @ M(t=-tam)
        T = {}
        h, mi, c = tai(B, H), tai(B, Mi + V(0, 0, q['cong'])), tai(B, C)
        up = B[:3, :3] @ V(0, 1, 0)
        T['hong'] = bien_xuong(H, Mi, h, mi); T['giua'] = bien_xuong(Mi, C, mi, c)
        T['nguc'] = bien_xuong(Mi, C, mi, c)
        Rc = B[:3, :3] @ quay_z(q['co_ngang'] * .5) @ quay_y(q['co'])
        n = c + Rc @ (N - C)
        T['co'] = bien_xuong(C, N, c, n)
        Rd = B[:3, :3] @ quay_z(q['co_ngang']) @ quay_y(q['dau']) @ quay_x(q.get('dau_lac', 0))
        T['dau'] = M(Rd, n + Rc @ (D - N) - Rd @ D)
        T['dau'] = T['dau'] @ M(t=D) @ M(np.eye(3) * 1.28) @ M(t=-D)
        T['ham'] = T['dau'] @ M(t=BAN_LE) @ M(quay_y(-q['ham'])) @ M(t=-BAN_LE)
        s.khop = {}
        for sd, k in ((1, 'x'), (-1, 'g')):
            S, E, W, P = chan_truoc(sd); px, py, pz, pg = q['t' + k]
            s2 = tai(B, S); p2 = P + V(px, py * sd, pz); w2 = p2 + quay_y(pg) @ (W - P)
            e2, w2n = ik(s2, w2, np.linalg.norm(E - S), np.linalg.norm(W - E), V(-1, 0, -.1)); p2 = p2 + (w2n - w2)
            T['tren' + k] = bien_xuong(S, E, s2, e2); T['cang' + k] = bien_xuong(E, W, e2, w2n); T['bant' + k] = bien_xuong(W, P, w2n, p2, gian=False)
            J, K_, A, Q = chan_sau(sd); qx, qy, qz, qg = q['s' + k]
            j2 = tai(B, J); q2 = Q + V(qx, qy * sd, qz); a2 = q2 + quay_y(qg) @ (A - Q)
            k2, a2n = ik(j2, a2, np.linalg.norm(K_ - J), np.linalg.norm(A - K_), V(1, 0, 0)); q2 = q2 + (a2n - a2)
            T['dui' + k] = bien_xuong(J, K_, j2, k2); T['ong' + k] = bien_xuong(K_, A, k2, a2n); T['bans' + k] = bien_xuong(A, Q, a2n, q2, gian=False)
        # duoi: goc tung dot cong don, song chay tu goc ra ngon
        a = B[:3, :3]; p0 = tai(B, DUOI[0])
        for i in range(6):
            a = a @ quay_z(q['duoi_z'][i]) @ quay_y(q['duoi_y'][i])
            p1 = p0 + a @ (DUOI[i + 1] - DUOI[i]); T[f'duoi{i}'] = bien_xuong(DUOI[i], DUOI[i + 1], p0, p1); p0 = p1
        return T

    def dat(s, q, ra):
        """ra: ma tran 4x4 tu toa do nghi cua ho sang canh (co lat guong)."""
        T = s.bien(q)
        lat = np.linalg.det(ra[:3, :3]) < 0
        Ms = np.stack([ra @ T[t] for t in TEN])
        def da(w, p):  # LBS
            m = np.einsum('nb,bij->nij', w, Ms[:, :3, :])
            return np.einsum('nij,nj->ni', m[:, :, :3], p) + m[:, :, 3], m
        for ten in ('than', 'ham'):
            L = s.luoi[ten]; G = s.long[ten]
            if ten == 'than':
                v2, _ = da(L['w'], L['v'])
                _, m = da(G['w'], G['P'][:, 0])
                P2 = np.einsum('nij,nkj->nki', m[:, :, :3], G['P']) + m[:, None, :, 3]
            else:
                m = ra @ T['ham']; v2 = tai(m, L['v']); P2 = tai(m, G['P'].reshape(-1, 3)).reshape(G['P'].shape)
            doi_luoi('ho_' + ten, v2, L['f'][:, ::-1] if lat else L['f'], s.mat_da, L['c'] * np.where(L["trui"] > .5, 1.0, .55)[:, None], {'nghi': L['v']})
            doi_long('ho_long_' + ten, P2, G['r'], G['c'], s.mat_long)
        s.phu(q, ra, T)
        s.T = T

    def phu(s, q, ra, T):
        lat = np.linalg.det(ra[:3, :3]) < 0
        def dua(ten, x, m, mat, mau):
            v, f = x; mt = ra @ m
            doi_luoi(ten, tai(mt, v), f[:, ::-1] if lat else f, mat, np.tile(mau, (len(v), 1)) if np.ndim(mau) == 1 else mau)
        nga = V(.82, .72, .52)
        def rang(goc, huong, dai, r, cong=V(0, 0, 0)):
            t = np.linspace(0, 1, 7)[:, None]
            P = goc + huong * dai * t + cong * dai * t * t
            return ong(P, r * (1 - t[:, 0]) ** .8 + .0006, 8)
        tren, duoi = [], []
        for y in (-1, 1):
            tren.append(rang(D + V(.30, .062 * y, -.078), V(0, .06 * y, -1), .10, .021, V(-.25, 0, 0)))
            duoi.append(rang(D + V(.245, .042 * y, -.135), V(.05, 0, 1), .075, .016, V(-.2, 0, 0)))
            for i in range(4):
                tren.append(rang(D + V(.21 - .04 * i, (.082 + .012 * i) * y, -.084), V(0, 0, -1), .03 + .008 * (i % 2), .011))
                duoi.append(rang(D + V(.19 - .035 * i, (.058 + .012 * i) * y, -.128), V(0, 0, 1), .028, .01))
        for i in range(-2, 3):
            tren.append(rang(D + V(.335 - .004 * i * i, .016 * i, -.092), V(0, 0, -1), .022, .008)); duoi.append(rang(D + V(.262 - .003 * i * i, .012 * i, -.122), V(0, 0, 1), .018, .007))
        dua('ho_rang', gop(*tren), T['dau'], s.mat_tron, nga); dua('ho_rangd', gop(*duoi), T['ham'], s.mat_tron, nga)
        luoi = spline([D + V(.04, 0, -.12), D + V(.14, 0, -.10), D + V(.23, 0, -.113), D + V(.285 + .03 * q['ham'], 0, -.135)], 14)
        dua('ho_luoi', ong(luoi, np.interp(np.linspace(0, 1, 14), [0, .5, .85, 1], [.05, .056, .038, .006]), 12, .35, V(0, 1, 0)), T['ham'], s.mat_tron, V(.45, .06, .08))
        # mat: trong vang ho phach, con nguoi
        def cau(tam, r):
            u = np.linspace(-1, 1, 11); P = tam + np.stack([u * r, 0 * u, 0 * u], 1); return ong(P, r * np.sqrt(np.clip(1 - u * u, 1e-4, 1)), 14, len0=V(0, 0, 1))
        dua('ho_mat', gop(cau(D + V(.16, .087, .062), .024), cau(D + V(.16, -.087, .062), .024)), T['dau'], s.mat_mat, V(1, .55, .05))
        dua('ho_ngoi', gop(cau(D + V(.1785, .0915, .061), .0105), cau(D + V(.1785, -.0915, .061), .0105)), T['dau'], s.mat_tron, V(.002, .001, .001))
        mi = []
        for y in (-1, 1):
            P = spline([D + V(.192, .046 * y, .052), D + V(.19, .085 * y, .085), D + V(.165, .134 * y, .092)], 12)
            mi.append(ong(P, np.array([.006, .009, .011, .012, .012, .012, .011, .01, .009, .008, .006, .004]), 8))
        dua('ho_mi', gop(*mi), T['dau'], s.mat_tron, V(.01, .006, .004))
        def khoi_mui(p):
            qa_ = p.copy(); qa_[:, 1] = np.abs(qa_[:, 1])
            d = smin(sd_ong(qa_, [V(.352, 0, .03), V(.342, .048, .056)], [.019, .017]), sd_ong(p, [V(.352, 0, .045), V(.358, 0, .0)], [.02, .011]), .02)
            d = smin(d, sd_ong(p, [V(.325, 0, .058), V(.35, 0, .04)], [.028, .024]), .02)
            return np.maximum(d, -sd_el(qa_, V(.362, .037, .032), (.018, .015, .009), quay_x(.5)))
        if not hasattr(s, 'mui'): s.mui = luoi_sdf(khoi_mui, (.27, -.09, -.04), (.40, .09, .11), .003)
        dua('ho_mui', ((s.mui[0] - V(.35, 0, .03)) * .88 + D + V(.353, 0, .031), s.mui[1]), T['dau'], s.mat_da, V(.075, .026, .024))
        dua('ho_ranh', ong(spline([D + V(.362, 0, .006), D + V(.362, 0, -.022), D + V(.352, 0, -.05)], 8), np.full(8, .0045), 6), T['dau'], s.mat_tron, V(.012, .004, .003))
        # ria mep va long may dai
        rng = np.random.default_rng(3); P, c = [], []
        for y in (-1, 1):
            for i in range(14):
                g = D + V(.30 - .02 * (i % 5) + rng.normal(0, .004), (.095 + .006 * (i % 5)) * y, -.045 - .018 * (i // 5))
                d = V(.05 - .25 * rng.random(), y, rng.normal(-.05, .25)); t = np.linspace(0, 1, 5)[:, None]; l = .2 + .14 * rng.random()
                P.append(g + d * l * t + V(-.35, 0, -.3) * l * t * t)
            for i in range(7):
                g = D + V(.17, (.07 + .01 * i) * y, .11); t = np.linspace(0, 1, 5)[:, None]
                P.append(g + V(.02, .5 * y, .6) * (.08 + .004 * i) * t + V(-.6, .2 * y, 0) * .1 * t * t)
        P = np.stack(P); m = ra @ T['dau']
        doi_long('ho_ria', tai(m, P.reshape(-1, 3)).reshape(P.shape), np.tile(.0022 * (1 - .85 * np.linspace(0, 1, 5)), (len(P), 1)), np.tile(V(.9, .86, .75), (len(P), 1)), s.mat_long)
        # vuot
        for sd, k in ((1, 'x'), (-1, 'g')):
            for ten, G, xoe in (('bant', chan_truoc(sd), q['vuot' + k]), ('bans', chan_sau(sd), .15)):
                P_ = G[3]; ds = []
                for j in (-1.5, -.5, .5, 1.5):
                    g = P_ + V(.175 - .014 * abs(j), .05 * j, -.012)
                    ds.append(rang(g, V(1, .14 * j, .55 * xoe), .04 + .12 * xoe, .009 + .009 * xoe, V(-.2, 0, -.85)))
                dua(f'ho_vuot_{ten}{k}', gop(*ds), T[ten + k], s.mat_tron, V(.75, .68, .55))
    def diem(s, ten, p, ra): return tai(ra @ s.T[ten], p)
