# Rong phuong Dong: than chay theo duong cong co chieu dai co dinh, phu vay rieng tung cai, tam bung vang, gai lung,
# bon chan co khuyu (IK), ngon xoe nam, dau co ham rieng, sung nhanh, bom va rau dong.
from chung import *
NGOC = V(.004, .075, .085); NGOC_SAM = V(.002, .018, .03); VANG = V(.75, .43, .07); DO = V(.45, .025, .008); CAM = V(.85, .22, .01)
CHIEU = 8.6  # chieu dai than

# ---- Dau (toa do rieng: +x la mom, goc o khop co) ----
def dau_sdf(p):
    qa = p.copy(); qa[:, 1] = np.abs(qa[:, 1])
    d = sd_el(p, V(.14, 0, .05), (.25, .21, .19))
    d = smin(d, sd_ong(p, [V(.24, 0, .10), V(.52, 0, .065), V(.80, 0, .075)], [.15, .085, .082]), .07)
    d = smin(d, sd_el(qa, V(.83, .055, .115), (.09, .068, .062)), .03)                                   # canh mui
    d = smin(d, sd_ong(qa, [V(.22, .175, -.015), V(.50, .12, -.02), V(.72, .085, -.025), V(.88, .06, .01)], [.062, .048, .042, .032]), .03)  # moi tren
    d = smin(d, sd_ong(qa, [V(.52, .035, .16), V(.38, .11, .245), V(.20, .21, .255), V(.0, .26, .31)], [.03, .068, .055, .018]), .03)   # go may
    d = smin(d, sd_el(qa, V(.09, .17, -.02), (.16, .09, .13), quay_y(-.2)), .05)
    for i in range(4): d = smin(d, sd_ong(p, [V(.50 + .08 * i, -.075, .13 - .006 * i), V(.52 + .08 * i, 0, .165 - .006 * i), V(.50 + .08 * i, .075, .13 - .006 * i)], [.008, .018, .008]), .014)  # nep song mui
    d = np.maximum(d, -sd_el(qa, V(.37, .178, .165), (.075, .06, .046), quay_z(.3) ))                       # hoc mat
    d = np.maximum(d, -sd_el(qa, V(.89, .06, .14), (.04, .03, .028)))                                     # lo mui
    d = np.maximum(d, -sd_el(p, V(.57, 0, -.14), (.46, .125, .125), quay_y(-.02)))                        # vom mieng
    return d
def ham_sdf(p):
    qa = p.copy(); qa[:, 1] = np.abs(qa[:, 1])
    d = sd_ong(p, [V(.06, 0, -.12), V(.40, 0, -.19), V(.68, 0, -.17), V(.77, 0, -.13)], [.12, .065, .046, .03])
    d = smin(d, sd_ong(qa, [V(.05, .15, -.07), V(.32, .11, -.15), V(.62, .075, -.14), V(.76, .035, -.12)], [.07, .042, .033, .022]), .035)
    return np.maximum(d, -sd_el(p, V(.5, 0, -.08), (.4, .08, .065), quay_y(-.03)))
def mau_dau(v, n, ham=False):
    qa = v.copy(); qa[:, 1] = np.abs(qa[:, 1])
    w = on_nhieu(v, 13, 4)
    c = NGOC * (1 + .5 * w)[:, None]
    tren = mem(n[:, 2], .3, .85)[:, None]; c = c * (1 - .65 * tren) + NGOC_SAM * .65 * tren
    bung = mem(n[:, 2], -.3, -.75)[:, None]; c = c * (1 - bung) + VANG * .55 * bung
    if not ham:
        may = (1 - mem(sd_ong(qa, [V(.52, .035, .16), V(.38, .11, .245), V(.20, .21, .255), V(.0, .26, .31)], [.03, .068, .055, .018]), .0, .022))[:, None]
        song = mem(n[:, 2], .6, .95)[:, None] * mem(np.abs(v[:, 1]), .055, .02)[:, None]
        moi = (1 - mem(sd_ong(qa, [V(.22, .175, -.015), V(.50, .12, -.02), V(.72, .085, -.025), V(.88, .06, .01)], [.062, .048, .042, .032]), .004, .014))[:, None] * mem(n[:, 2], .35, -.1)[:, None]
        k = np.clip(may * mem(n[:, 2], -.1, .4)[:, None] + song * .7 + moi, 0, 1)
        c = c * (1 - k) + VANG * k
        trong = (1 - mem(np.linalg.norm((v - V(.57, 0, -.13)) / (.48, .14, .15), axis=1), .95, 1.08))[:, None] * mem(n[:, 2], -.3, -.6)[:, None]
    else:
        trong = (mem(n[:, 2], .35, .7) * mem(np.abs(v[:, 1]), .11, .07))[:, None]
    c = c * (1 - trong) + V(.2, .01, .012) * trong
    return c

def vay_mau():  # mot vay: (a doc than ve duoi, b vong quanh, n ra ngoai), tong kich thuoc 1
    P = [(-.45, -.36, .0), (-.45, .36, .0), (.05, -.54, .09), (.05, 0, .17), (.05, .54, .09), (.48, -.34, .17), (.56, 0, .30), (.48, .34, .17), (.80, 0, .27)]
    F = [(0, 2, 3, 0), (0, 3, 1, 1), (1, 3, 4, 1), (2, 5, 6, 3), (3, 6, 7, 4), (5, 8, 6, 6), (6, 8, 7, 7)]
    tris = [(0, 2, 3), (0, 3, 1), (1, 3, 4), (2, 5, 3), (3, 5, 6), (3, 6, 7), (3, 7, 4), (5, 8, 6), (6, 8, 7)]
    kim = np.array([0, 0, .12, .0, .12, .8, .35, .8, 1.0])  # do vang o mep
    return np.array(P, float), np.array(tris, np.int32), kim
VM, VF, VK = vay_mau()

def trai_vay(P, T, U, S, R, th, dai, rong, seed=0, nang=1.0, sam=0):
    """P,T,U,S,R: theo hang (tu dau ve duoi); th: cac goc cot (0 = lung). Tra ve luoi va mau."""
    nh, nc = len(P), len(th)
    ang = th[None, :] + (np.arange(nh) % 2)[:, None] * (th[1] - th[0]) * .5
    ca, sa = np.cos(ang)[..., None], np.sin(ang)[..., None]
    Nn = ca * U[:, None] + sa * S[:, None]; Cc = -sa * U[:, None] + ca * S[:, None]
    goc = P[:, None] + Nn * R[:, None, None]
    rng = np.random.default_rng(seed); j = 1 + rng.normal(0, .07, (nh, nc))
    la = (dai * R / R.max())[:, None] * j; lb = (rong * R / R.max())[:, None] * j
    v = goc[:, :, None] + (VM[:, 0] * la[..., None])[..., None] * T[:, None, None] + (VM[:, 1] * lb[..., None])[..., None] * Cc[:, :, None] + (VM[:, 2] * la[..., None] * .5 * nang)[..., None] * Nn[:, :, None]
    lung = mem(np.cos(ang), .45, 1.0)[..., None]
    c0 = NGOC * (1 - lung) + NGOC_SAM * lung
    if sam: c0 = c0 * .8
    c = c0[:, :, None] * (1 - VK[None, None, :, None] ** 1.5) + VANG * VK[None, None, :, None] ** 1.5
    c = c * (1 + rng.normal(0, .12, (nh, nc))[:, :, None, None])
    n = nh * nc
    f = (VF[None] + (np.arange(n) * len(VM))[:, None, None]).reshape(-1, 3)
    return v.reshape(-1, 3), f.astype(np.int32), np.clip(c, 0, 1).reshape(-1, 3)

def khung_than(P):
    T = chuan(np.gradient(P, axis=0))                       # tu dau ve duoi
    U = np.stack([T[:, 2], 0 * T[:, 0], -T[:, 0]], 1)       # lung: vuong goc trong mat phang man hinh
    U = chuan(U); S = chuan(np.cross(T, U))
    return T, U, S

def keo_dai(C, L, n):
    """Lay mau deu theo chieu dai cung, dung dung L (thieu thi noi thang theo huong cuoi)."""
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    if d[-1] < L:
        e = chuan(C[-1] - C[-12]); C = np.concatenate([C, C[-1] + e * (L - d[-1] + .01) * np.linspace(.05, 1, 30)[:, None]])
        d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    u = np.linspace(0, L, n)
    return np.stack([np.interp(u, d, C[:, k]) for k in range(3)], 1), u

def ban_kinh(u): return np.interp(u, [0, .5, 1.3, 2.6, 4.5, 6.0, 7.4, CHIEU], [.185, .175, .255, .265, .215, .155, .085, .012])

class Rong:
    def __init__(s, mat_da, mat_vay, mat_vang, mat_long, mat_tron, mat_mat):
        s.mat_da, s.mat_vay, s.mat_vang, s.mat_long, s.mat_tron, s.mat_mat = mat_da, mat_vay, mat_vang, mat_long, mat_tron, mat_mat
        s.luoi = {}
        for ten, f, lo, hi, ham in (('dau', dau_sdf, (-.2, -.36, -.22), (1.0, .36, .46), False), ('ham', ham_sdf, (-.12, -.25, -.30), (.84, .25, -.02), True)):
            v, fc = luoi_sdf(f, lo, hi, .0075); n = phap(v, fc); s.luoi[ten] = (v, fc, mau_dau(v, n, ham))

    def than(s, C, pha):
        Pm, u = keo_dai(C, CHIEU, 500)
        T, U, S = khung_than(Pm)
        # nghieng de thay bung vang: xoay khung quanh truc than
        g = .42 + .18 * np.sin(u * 1.1 - pha)
        cg, sg = np.cos(g)[:, None], np.sin(g)[:, None]
        sg = sg * np.sign((S[:, 1:2]) + 1e-9)              # S.y > 0 la phia xa
        U, S = U * cg + S * sg, S * cg - U * sg
        R = ban_kinh(u)
        s.P, s.u, s.T, s.U, s.S, s.R = Pm, u, T, U, S, R
        k = 28; th = np.arange(k) / k * 2 * math.pi
        v = (Pm[:, None] + (R[:, None] * .96)[:, None] * (np.cos(th)[None, :, None] * U[:, None] + np.sin(th)[None, :, None] * S[:, None])).reshape(-1, 3)
        i = np.arange(len(Pm) - 1)[:, None] * k; j = np.arange(k); j1 = (j + 1) % k
        f = np.stack([i + j, i + j1, i + k + j1, i + k + j], -1).reshape(-1, 4)
        nghi = np.stack([np.repeat(u, k), np.tile(np.cos(th), len(u)) * .22, np.tile(np.sin(th), len(u)) * .22], 1)
        doi_luoi('r_than', v, f, s.mat_da, np.tile(NGOC_SAM, (len(v), 1)), {'nghi': nghi})
        # vay
        uh = np.arange(.12, CHIEU - .25, .082)
        at = lambda A: np.stack([np.interp(uh, u, A[:, i]) for i in range(3)], 1)
        cot = np.radians(np.arange(-135, 136, 19.3))
        vv = trai_vay(at(Pm), chuan(at(T)), chuan(at(U)), chuan(at(S)), ban_kinh(uh), cot, .165, .105, 2)
        doi_luoi('r_vay', vv[0], vv[1], s.mat_vay, vv[2], muot=False)
        # tam bung: dai cong vat ngang bung, xep chong
        ub = np.arange(.08, CHIEU - .5, .105); ds = []; mau = []
        goc = np.radians(np.linspace(128, 232, 9))
        for n_, u0 in enumerate(ub):
            vs = []
            for du, he in ((0, 1.0), (.055, 1.085), (.128, 1.055)):
                cp = np.array([np.interp(u0 + du, u, Pm[:, i]) for i in range(3)])
                uu = chuan(np.array([np.interp(u0 + du, u, U[:, i]) for i in range(3)])); ss = chuan(np.array([np.interp(u0 + du, u, S[:, i]) for i in range(3)]))
                rr = ban_kinh(u0 + du)
                vs.append(cp + rr * he * (np.cos(goc)[:, None] * uu + np.sin(goc)[:, None] * ss))
            vs = np.concatenate(vs); i = np.arange(2)[:, None] * 9; j = np.arange(8)
            ds.append((vs, np.stack([i + j, i + j + 1, i + 9 + j + 1, i + 9 + j], -1).reshape(-1, 4).astype(np.int32)))
            mau.append(np.concatenate([np.tile(VANG * .45, (9, 1)), np.tile(VANG * 1.05, (9, 1)), np.tile(VANG * .8, (9, 1))]))
        v, f = gop(*ds); doi_luoi('r_bung', v, f, s.mat_vang, np.concatenate(mau), muot=False)
        # gai lung hinh ngon lua
        uf = np.arange(.3, CHIEU - .4, .155); ds = []; mau = []
        for n_, u0 in enumerate(uf):
            cp = lambda A, x: np.array([np.interp(x, u, A[:, i]) for i in range(3)])
            rr = ban_kinh(u0); h = rr * (.95 + .28 * (n_ % 2)); t = np.linspace(0, 1, 9)
            lac = math.sin(pha * 2 - u0 * 3) * .14
            goc_ = cp(Pm, u0) + cp(U, u0) * rr * .95
            P = goc_ + cp(U, u0) * h * np.sin(t * 1.5)[:, None] + cp(T, u0) * h * ((1.35 + lac) * t ** 1.6)[:, None]
            v, f = ong(P, rr * .36 * (1 - t) ** .9 + .001, 8, .18, cp(T, u0))
            ds.append((v, f)); mau.append((DO + (CAM - DO) * np.repeat(t, 8)[:, None] ** 1.3))
        v, f = gop(*ds); doi_luoi('r_gai', v, f, s.mat_tron, np.concatenate(mau))
        # chum duoi
        rng = np.random.default_rng(4); n = 900
        u0 = CHIEU - rng.random(n) * .55
        g0 = np.stack([np.interp(u0, u, Pm[:, i]) for i in range(3)], 1)
        s._long('r_duoi', g0, T[-1], rng.normal(0, 1, (n, 3)) * .3, .35 + .6 * rng.random(n), pha, DO, CAM, .006)

    def _long(s, ten, goc, huong, toa, dai, pha, c0, c1, r, k=9, song=.12, seed=7):
        rng = np.random.default_rng(seed); n = len(goc); t = np.linspace(0, 1, k)
        d = chuan(huong + toa)
        P = goc[:, None] + d[:, None] * (dai[:, None] * t)[..., None]
        P += huong * (dai[:, None] * t * t * .35)[..., None]
        ph = rng.random(n) * .9
        lac = np.sin(t[None] * 6.5 - pha * 2 + ph[:, None] + goc[:, None, 1] * 5) * t[None] * dai[:, None] * song
        ngang = chuan(np.cross(huong, V(0, 1, 0)))
        P += ngang * lac[..., None]
        mau = c0 + (c1 - c0) * rng.random(n)[:, None] ** 1.4
        doi_long(ten, P, r * (1 - .9 * t)[None, :] * (.6 + .8 * rng.random(n))[:, None], mau, s.mat_long)

    def chan(s, ten, u0, ben, dich, huong_ban, xoe, khuyu):
        """Chan bam vao than tai u0, ben = -1 gan may, 1 xa; dich: co tay (toa do canh)."""
        cp = lambda A: np.array([np.interp(u0, s.u, A[:, i]) for i in range(3)])
        P0, U, S, T, R = cp(s.P), cp(s.U), cp(s.S), cp(s.T), ban_kinh(u0)
        ngang = V(0, ben, 0)
        goc = P0 + ngang * R * .72 - U * R * .25
        w = P0 + dich + ngang * .12
        giua, w = ik(goc, w, .50, .46, khuyu)
        giua = giua + ngang * .10
        duong = spline([P0 + ngang * R * .3, goc + ngang * .06, giua, w], 40)
        t = np.linspace(0, 1, 40); rr = np.interp(t, [0, .18, .45, .62, .8, 1], [.13, .165, .09, .11, .08, .062])
        v, f = ong(duong, rr * .94, 14)
        doi_luoi(ten + 'da', v, f, s.mat_da, np.tile(NGOC_SAM, (len(v), 1)), {'nghi': v - P0})
        Tl, Ul, Sl = khung_ong(duong, V(0, ben, 0))
        i = np.arange(3, 40, 2)
        vv = trai_vay(duong[i], Tl[i], Ul[i], Sl[i], rr[i], np.radians(np.arange(0, 360, 36.)), .12, .085, 5)
        doi_luoi(ten + 'vay', vv[0], vv[1], s.mat_vay, vv[2], muot=False)
        # ban chan va vuot
        h = chuan(huong_ban); a = chuan(np.cross(h, V(0, 1, 0)))           # a: phia "duoi" ban
        if a[2] > 0: a = -a
        ds, mong = [], []
        for k, lech in enumerate((-1, 0, 1)):
            d = chuan(h + a * lech * (.28 + .5 * xoe) + V(0, ben * lech * .45, 0))
            p1 = w + d * .17 - a * .05 * xoe
            p2 = p1 + chuan(d + a * (.75 - .55 * xoe)) * .14
            q = spline([w, p1, p2], 14); ds.append(ong(q, np.interp(np.linspace(0, 1, 14), [0, .4, .5, 1], [.055, .045, .052, .03]), 10))
            tt = np.linspace(0, 1, 9)[:, None]
            m = p2 + chuan(d + a * (.5 - .5 * xoe)) * .15 * tt + a * .13 * tt * tt
            mong.append(ong(m, .033 * (1 - tt[:, 0]) ** .85 + .001, 9))
        d = chuan(-h * .5 + a * .8); p1 = w + d * .13; q = spline([w, p1, p1 + chuan(d + h) * .08], 10)
        ds.append(ong(q, np.linspace(.05, .028, 10), 10)); tt = np.linspace(0, 1, 9)[:, None]
        mong.append(ong(q[-1] + chuan(d + h) * .11 * tt + h * .09 * tt * tt, .028 * (1 - tt[:, 0]) + .001, 9))
        v, f = gop(*ds); doi_luoi(ten + 'ngon', v, f, s.mat_da, np.tile(NGOC * 1.2, (len(v), 1)), {'nghi': v - w})
        v, f = gop(*mong); doi_luoi(ten + 'mong', v, f, s.mat_tron, np.tile(V(.85, .72, .45), (len(v), 1)))
        # tui long khuyu
        rng = np.random.default_rng(int(u0 * 10) + ben + 3); n = 260
        g0 = giua + rng.normal(0, .035, (n, 3))
        s._long(ten + 'long', g0, chuan(T * .8 - h * .2 + V(0, 0, .1)), rng.normal(0, .25, (n, 3)), .2 + .3 * rng.random(n), s.pha, DO, CAM, .005, seed=3)
        return w

    def dau(s, goc, huong, ha, pha, mat_sang=1.0):
        """goc: khop co; huong: goc ngoc (rad) trong mat phang xz; ha: goc ha mieng."""
        s.pha = pha
        K = M(quay_y(huong) @ quay_z(-.30) , goc) @ M(np.eye(3) * 1.28)     # hoi quay mat ve may anh
        Kh = K @ M(t=V(.08, 0, -.07)) @ M(quay_y(-ha)) @ M(t=-V(.08, 0, -.07))
        s.K = K
        v, f, c = s.luoi['dau']; doi_luoi('r_dau', tai(K, v), f, s.mat_da, c, {'nghi': v})
        v, f, c = s.luoi['ham']; doi_luoi('r_ham', tai(Kh, v), f, s.mat_da, c, {'nghi': v})
        def dua(ten, x, m, mat, mau):
            v, f = x; doi_luoi(ten, tai(m, v), f, mat, np.tile(mau, (len(v), 1)) if np.ndim(mau) == 1 else mau)
        def rang(g, h, dai, r, cong):
            t = np.linspace(0, 1, 7)[:, None]; return ong(g + h * dai * t + cong * dai * t * t, r * (1 - t[:, 0]) ** .85 + .0006, 8)
        tren, duoi = [], []
        for y in (-1, 1):
            tren.append(rang(V(.77, .072 * y, -.02), V(0, .12 * y, -1), .17, .027, V(-.3, 0, 0)))
            duoi.append(rang(V(.68, .058 * y, -.165), V(.1, .06 * y, 1), .12, .022, V(-.35, 0, 0)))
            for i in range(7):
                x = .68 - .068 * i
                tren.append(rang(V(x, (.082 + .013 * i) * y, -.04), V(0, 0, -1), .045 + .02 * (i % 2), .014, V(-.2, 0, 0)))
                duoi.append(rang(V(x - .04, (.063 + .012 * i) * y, -.16), V(0, 0, 1), .035 + .015 * (i % 2), .012, V(-.2, 0, 0)))
        nga = V(.85, .76, .55)
        dua('r_rang', gop(*tren), K, s.mat_tron, nga); dua('r_rangd', gop(*duoi), Kh, s.mat_tron, nga)
        lv = ha * .10
        lq = spline([V(.12, 0, -.12), V(.42, 0, -.14 + lv), V(.66, 0, -.14 - lv * .3), V(.86, 0, -.11 + lv * .8)], 22)
        dua('r_luoi', ong(lq, np.interp(np.linspace(0, 1, 22), [0, .6, .9, 1], [.062, .045, .028, .006]), 12, .4, V(0, 1, 0)), Kh, s.mat_tron, V(.55, .03, .03))
        def cau(tam, r):
            t = np.linspace(-1, 1, 11); return ong(tam + np.stack([t * r, 0 * t, 0 * t], 1), r * np.sqrt(np.clip(1 - t * t, 1e-4, 1)), 14)
        dua('r_mat', gop(cau(V(.355, .166, .158), .036), cau(V(.355, -.166, .158), .036)), K, s.mat_mat, V(1, .38, .02))
        ng = []
        for y in (-1, 1):
            t = np.linspace(-1, 1, 9); P = V(.386, .194 * y, .156) + np.stack([0 * t, 0 * t, t * .034], 1); ng.append(ong(P, .011 * np.sqrt(np.clip(1 - t * t, 1e-3, 1)), 8, len0=V(1, 0, 0)))
        dua('r_ngoi', gop(*ng), K, s.mat_tron, V(.001, .001, .001))
        mi = []
        for y in (-1, 1):
            P = spline([V(.43, .125 * y, .158), V(.385, .19 * y, .192), V(.32, .205 * y, .196), V(.27, .20 * y, .185)], 16)
            mi.append(ong(P, .020 * np.sin(np.linspace(.12, 1, 16) * math.pi) + .007, 9))
        dua('r_mi', gop(*mi), K, s.mat_da, NGOC_SAM * 1.6)
        # sung nhanh
        ds = []
        for y in (-1, 1):
            chinh = spline([V(.16, .11 * y, .19), V(-.02, .17 * y, .40), V(-.28, .23 * y, .52), V(-.55, .27 * y, .55), V(-.80, .29 * y, .68)], 30)
            ds.append(ong(chinh, np.linspace(.088, .008, 30) * (1 + .07 * np.sin(np.arange(30) * 1.9)), 11))
            for i0, dai, hg in ((9, .30, V(-.15, .1 * y, 1)), (18, .25, V(-.35, .12 * y, .9))):
                q = spline([chinh[i0], chinh[i0] + chuan(hg) * dai * .55, chinh[i0] + chuan(hg + V(-.35, 0, 0)) * dai], 12)
                ds.append(ong(q, np.linspace(.048, .005, 12), 9))
        dua('r_sung', gop(*ds), K, s.mat_vang, VANG * 1.05)
        # vay tai, gai ma, gai cam
        ds, mau = [], []
        for y in (-1, 1):
            for goc0, huong_, dai, r in (((.04, .20, .09), (-1, .7, .35), .40, .075), ((.05, .21, -.02), (-1, .75, -.05), .34, .06), ((.09, .19, -.10), (-.9, .65, -.45), .26, .05)):
                t = np.linspace(0, 1, 9)[:, None]; g = V(goc0[0], goc0[1] * y, goc0[2]); h = chuan(V(huong_[0], huong_[1] * y, huong_[2]))
                P = g + h * dai * t + V(-.3, 0, .18) * dai * t * t
                v, f = ong(P, r * np.sin(np.clip(t[:, 0] * .85 + .15, 0, 1) * math.pi) + .002, 8, .16, V(1, 0, 0)); ds.append((v, f)); mau.append(DO + (CAM - DO) * np.repeat(t, 8)[:, None])
        v, f = gop(*ds); dua('r_tai', (v, f), K, s.mat_tron, np.concatenate(mau))
        # bom lua quanh gay, long may, rau cam
        rng = np.random.default_rng(12); n = 2600
        a = rng.uniform(-math.pi * .95, math.pi * .95, n)        # 0 = dinh dau
        x0 = .02 - rng.random(n) * .10
        g0 = np.stack([x0 + .08 * np.cos(a * .5) - .04, .20 * np.sin(a), .03 + .19 * np.cos(a)], 1)
        hh = K[:3, :3] @ chuan(V(-1, 0, .02))
        toa = np.stack([0 * a, np.sin(a) * .55, np.cos(a) * .5], 1) + rng.normal(0, .12, (n, 3))
        s._long('r_bom', tai(K, g0), chuan(hh), toa @ (K[:3, :3] / 1.28).T, (.22 + .45 * rng.random(n)) * (1 - .2 * np.cos(a) ** 8), pha, DO, CAM, .0065, song=.10, seed=12)
        n = 420; y = np.sign(rng.random(n) - .5); t = rng.random(n)
        g0 = np.stack([.42 - .3 * t, y * (.09 + .15 * t), .25 + .05 * t], 1)
        s._long('r_may', tai(K, g0), chuan(K[:3, :3] @ V(-1, 0, .35)), rng.normal(0, .12, (n, 3)) + np.stack([0 * t, y * .25, .15 + 0 * t], 1), .13 + .2 * rng.random(n), pha, CAM, VANG, .004, song=.07, seed=2)
        n = 700; t = rng.random(n); y = rng.uniform(-1, 1, n)
        g0 = np.stack([.62 - .55 * t, y * (.05 + .10 * t), -.21 + .03 * t], 1)
        s._long('r_ria', tai(Kh, g0), chuan(K[:3, :3] @ V(-.8, 0, -.45)), rng.normal(0, .14, (n, 3)), .12 + .3 * rng.random(n) * t + .06, pha, DO, CAM, .005, song=.09, seed=5)
        # hai rau dai uon
        ds = []
        for y in (-1, 1):
            t = np.linspace(0, 1, 60)
            q = spline([V(.83, .08 * y, .07), V(.88, .22 * y, .03), V(.68, .34 * y, -.12), V(.38, .42 * y, -.30), V(.02, .48 * y, -.36), V(-.34, .52 * y, -.30)], 60)
            q = tai(K, q)
            q = q + np.stack([0 * t, 0 * t, np.sin(t * 9 - pha * 2 + y) * .16 * t ** 1.2], 1)
            ds.append(ong(q, .028 * (1 - t) ** .9 + .002, 9))
        v, f = gop(*ds); doi_luoi('r_raudai', v, f, s.mat_vang, np.tile(VANG, (len(v), 1)))
