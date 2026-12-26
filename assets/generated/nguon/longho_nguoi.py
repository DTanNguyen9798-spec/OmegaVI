"""J Q K hinh nguoi cho bo bai OmegaVI: hoang tu, hoang hau, vua theo le phuc Viet, phu dieu khac noi (tu ve bang cong thuc).

  python longho_nguoi.py <thu muc ra> [jdo,jden,qdo,qden,kdo,kden | het] [xuat]
    ra PNG 512 nen trong; them "xuat" thi nen webp 224 vao longho/lop (cung ten, cung co nhu cu).
  NHANH=.5 dung thu nho; LUONG=8 so luong CPU (mac dinh chua 2 nhan).
Dung lai luoi, net ve, den va may anh cua baucua_xx.py (khong sua tep do).
"""
import os, sys
sys.exit('KHONG CHAY NUA: la bai khong dung hinh nguoi (docs/bo-hinh-nguoi-la-bai.md). J Q K dung longho_bai.py.')
_D = os.path.dirname(os.path.abspath(__file__))
_CAN = sys.argv[2] if len(sys.argv) > 2 else 'het'
_XUAT = 'xuat' in sys.argv[3:]
_av = sys.argv[:]; sys.argv = [_av[0], _av[1], _CAN]
_s = open(_D + '/baucua_xx.py', encoding='utf8').read()
exec(_s[:_s.index('\nCON = {')])                                   # luoi va net ve
exec(_s[_s.index('em = lambda'):_s.index('\ndef tam(')])            # moi, lieu, ghi
exec(_s[_s.index('\ndef den('):_s.index('\ndef den_mat')])          # den
exec(_s[_s.index('\ndef chup('):_s.index('\ndef den_mat')])         # may anh

C = lambda *v: np.array(v, np.float32)
VANG_ = C(1., .66, .24); VANGD = C(.55, .30, .06)
DA = C(.72, .43, .27); DA_NU = C(.80, .53, .38); MOI = C(.42, .012, .02); TOC = C(.006, .004, .004); TRANG = C(.82, .80, .74); NGOCB = C(.02, .30, .17)


class Tr:
    """Chong lop: lop sau de len lop truoc, moi lop co do cao, mau, chat (kim, nham, bong)."""
    def __init__(s):
        s.z = np.zeros((N, N), np.float32); s.mau = np.zeros((N, N, 3), np.float32); s.chat = np.zeros((N, N, 3), np.float32); s.phu = np.full((N, N), 9., np.float32)

    def lop(s, d, mau, z, vom=.05, R=.12, kim=0., nham=.22, bong=.8, vien=.017, bd=.45):
        t = d < 0
        if bd: s.mau *= (1 - bd * np.exp(-np.clip(d, 0, 1) / .022) * (~t))[..., None]     # bong do len lop duoi
        q = np.clip(-d / R, 0, 1); h = z + vom * np.sqrt(np.clip(q * (2 - q), 0, 1))
        s.z = np.where(t, h, s.z); s.mau[t] = mau; s.chat[t] = (kim, nham, bong); s.phu = np.minimum(s.phu, d)
        if vien:
            r = t & (d > -vien); k = np.clip(-d / vien, 0, 1)
            s.z = np.where(r, h + .016 * np.sin(k * math.pi), s.z); s.mau[r] = VANG_; s.chat[r] = (1, .22, 0)

    def vang(s, d, z=None, cao=.022, r=.012, mau=None):
        """Day vang / hat vang noi tren be mat dang co."""
        t = d < 0; q = np.clip(-d / r, 0, 1)
        nen = s.z if z is None else z
        s.z = np.where(t, nen + cao * np.sqrt(np.clip(q * (2 - q), 0, 1)), s.z); s.mau[t] = VANG_ if mau is None else mau; s.chat[t] = (1, .22, 0); s.phu = np.minimum(s.phu, d)

    def son(s, d, mau, mem_=.008, chat=None):
        """To mau mem len be mat (moi, ma hong, long may), khong doi do cao."""
        k = (1 - em(d, -mem_, mem_))[..., None] * (s.phu < 0)[..., None]
        s.mau = s.mau * (1 - k) + mau * k
        if chat is not None: s.chat = s.chat * (1 - k) + np.array(chat, np.float32) * k

    def noi(s, d, cao, r):
        """Dap them khoi (song mui, go may, moi) len be mat dang co."""
        s.z = s.z + cao * (1 - em(d, -r, r))


def tron(x, y, r): return np.hypot(X - x, Y - y) - r
def chuoi(P, r, buoc=1):
    """Chuoi hat doc theo duong cong."""
    Q = cong(P, 24); L = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; d = np.full(X.shape, 9., np.float32)
    for t in np.arange(0, L[-1] + 1e-6, 2.15 * r * buoc):
        d = np.minimum(d, tron(np.interp(t, L, Q[:, 0]), np.interp(t, L, Q[:, 1]), r))
    return d
def soi(P): return [(-x, y) for x, y in P]


def mat_nguoi(t, cy, a, b, da, nu=False, tre=False, z=.20):
    """Khuon mat nhin thang: trai xoan, mat la dam, song mui, moi."""
    P = [(0, cy + b), (a * .72, cy + b * .80), (a, cy + b * .22), (a * .93, cy - b * .30), (a * (.58 if nu else .70), cy - b * .76), (0, cy - b * (1.0 if not tre else .95))]
    P = P + soi(P[1:-1])[::-1]
    m = hinh(P)
    for s in (-1, 1):                                                                # tai
        t.lop(bau_duc(s * a * 1.0, cy - b * .08, .045, .085), da * .9, z - .03, .04, .05, nham=.45, bong=.2, vien=0)
    t.lop(m, da, z, .17, a * 1.05, nham=.46, bong=.18, vien=0, bd=.5)
    ey = cy + b * .02; ex = a * .45
    for s in (-1, 1):
        t.noi(bau_duc(s * ex, ey + .012, .10, .055), -.020, .05)                      # hoc mat
        t.son(bau_duc(s * ex, ey + .03, .095, .042), da * C(.80, .68, .66), .035)     # bong mi
        mi = hinh([(s * (ex - .078), ey - .006), (s * (ex - .028), ey + .030), (s * (ex + .032), ey + .030), (s * (ex + .088), ey + .016), (s * (ex + .030), ey - .022), (s * (ex - .030), ey - .024)])
        t.noi(mi, .016, .012); t.son(mi, TRANG, .004, (0, .12, 1))
        nguoi = np.maximum(tron(s * (ex + .002), ey + .003, .034), mi); t.son(nguoi, C(.045, .016, .006), .004, (0, .05, 1)); t.son(np.maximum(tron(s * (ex + .002), ey + .003, .017), mi), TOC, .003)
        t.son(tron(s * (ex + .002) - .012, ey + .018, .0085), C(1, 1, 1), .003)
        t.son(net([(s * (ex - .084), ey - .008), (s * (ex - .028), ey + .034), (s * (ex + .036), ey + .034), (s * (ex + .108 if nu else ex + .096), ey + (.028 if nu else .014))], [.007, .016 if nu else .013, .016 if nu else .012, .002]), TOC, .004)
        may = [(s * (ex - .095), ey + .080), (s * (ex - .002), ey + (.110 if nu else .102)), (s * (ex + .110), ey + (.092 if nu else .098))]
        t.son(net(may, [.008, .009, .002] if nu else [.013, .012, .003] if tre else [.018, .017, .004]), TOC * 3, .008)
        t.noi(net(may, [.03, .03, .02]), .012, .03)
    my = cy - b * .34
    t.noi(net([(0, ey + .03), (0, my + .02)], [.012, .030]), .045, .035); t.noi(bau_duc(0, my, .048, .032), .038, .030)
    for s in (-1, 1):
        t.noi(bau_duc(s * .044, my - .006, .028, .022), .022, .018)
        t.son(bau_duc(s * .030, my - .026, .015, .007, s * 15), da * C(.30, .20, .20), .006)
    t.son(net([(.022, ey), (.034, my + .045)], [.002, .009]), da * C(.80, .70, .68), .018)
    ly = cy - b * .58; rong_ = a * (.34 if nu else .38)
    tr_ = hinh([(-rong_, ly), (-rong_ * .45, ly + .030), (0, ly + .016), (rong_ * .45, ly + .030), (rong_, ly), (rong_ * .4, ly + .002), (0, ly - .004), (-rong_ * .4, ly + .002)])
    du = hinh([(-rong_, ly), (-rong_ * .4, ly - .003), (0, ly - .008), (rong_ * .4, ly - .003), (rong_, ly), (rong_ * .5, ly - .036), (0, ly - .048), (-rong_ * .5, ly - .036)])
    moi_ = MOI if nu else da * C(.78, .42, .42)
    t.noi(tr_, .018, .014); t.noi(du, .026, .018); t.son(tr_, moi_ * .8, .005, (0, .2, 1)); t.son(du, moi_, .005, (0, .14, 1))
    t.son(net([(-rong_, ly), (0, ly - .006), (rong_, ly)], [.003, .006, .003]), da * C(.28, .10, .10), .003)
    for s in (-1, 1): t.son(bau_duc(s * a * .58, my + .01, .065, .040), da * C(1.02, .66, .66), .065)
    return m


def vai(t, ao, z=-.02):
    """Than ao: hai vai xuoi, cham day khung."""
    P = [(0, -.18), (.26, -.24), (.55, -.40), (.78, -.55), (.90, -.80), (.93, -.985)]
    P = P + [(0, -.985)] + soi(P[1:])[::-1]
    d = hinh(P, tron=False); t.lop(d, ao, z, .12, .30, nham=.20, bong=1., vien=.026)
    return d


def co_cao(t, da, y, w=.115):
    t.lop(np.maximum(np.abs(X) - w - .10 * em(-Y, -y, -y + .16), np.maximum(Y - y - .08, y - .30 - Y)), da * .80, .09, .08, w, nham=.5, bong=.1, vien=0, bd=0)


def may_van(t, x, y, k=1.):
    """Cum may va ngoc theu vang tren ao."""
    for dx, dy, r in ((0, 0, .055), (-.062, -.022, .040), (.062, -.022, .040)):
        t.vang(np.abs(tron(x + dx * k, y + dy * k, r * k)) - .0075, cao=.014, r=.0075)
    t.vang(net([(x - .11 * k, y - .055 * k), (x, y - .048 * k), (x + .11 * k, y - .055 * k)], [.004, .009, .004]), cao=.012, r=.008)


def ngoc(t, x, y, r, mau, z=None, sx=1.):
    d = bau_duc(x, y, r * sx, r); nen = t.z.copy() if z is None else z
    t.vang(bau_duc(x, y, r * sx + .020, r + .020), nen, .035, .03)
    t.lop(d, mau, float(t.z[d < 0].max()) - .005, .05, r, nham=.04, bong=1, vien=0, bd=.3)
    t.son(tron(x - r * .35, y + r * .35, r * .16), C(1, 1, 1), .006)


def thuy_ba(t, d, mau2):
    """Song nuoc o gau ao."""
    for j, y0 in enumerate((-.80, -.88, -.96)):
        for i in range(-9, 10):
            x = i * .17 + (.085 if j % 2 else 0)
            vg = np.maximum(np.maximum(np.abs(tron(x, y0 - .03, .085)) - .008, y0 - .03 - Y), d + .035)
            t.vang(vg, cao=.012, r=.008)
            t.son(np.maximum(np.maximum(tron(x, y0 - .03, .045), y0 - .03 - Y), d + .035), mau2, .006)


# ---------- ba nhan vat ----------
def vua(m):
    do = m == 'do'
    ao = C(.42, .003, .012) if do else C(.006, .010, .040); nhan = C(.004, .10, .075) if do else C(.30, .004, .012); da_q = C(.62, .002, .012) if do else C(.004, .09, .55)
    t = Tr()
    for s in (-1, 1):                                                                # hai canh chuon sau mu
        P = [(s * .26, .52), (s * .52, .66), (s * .80, .70), (s * .90, .58), (s * .72, .46), (s * .48, .45), (s * .27, .40)]
        d = hinh(P); t.lop(d, ao, .02, .05, .08, vien=.028); t.vang(net([(s * .34, .49), (s * .56, .55), (s * .76, .60)], [.010, .012, .004]), cao=.018)
        t.vang(chuoi([(s * .82, .52), (s * .84, .30), (s * .80, .06)], .019), np.full(X.shape, .02, np.float32), .035, .019)
        t.lop(bau_duc(s * .80, -.02, .032, .066), da_q, .04, .04, .04, nham=.05, bong=1, vien=.012)
    d = vai(t, ao)
    thuy_ba(t, d, nhan)
    for s in (-1, 1): may_van(t, s * .60, -.64, 1.05)
    co_cao(t, DA, -.22)
    for s in (-1, 1): t.lop(hinh([(s * .34, -.20), (s * .23, -.46), (0, -.56), (0, -.46), (s * .14, -.40), (s * .20, -.18)], tron=False), VANG_ * .9, .13, .04, .05, kim=1, vien=0)
    t.vang(chuoi([(-.30, -.28), (-.20, -.47), (0, -.55), (.20, -.47), (.30, -.28)], .020, 1.05), cao=.03, r=.02)
    # toc mai va khuon mat
    for s in (-1, 1): t.lop(hinh([(s * .18, .44), (s * .34, .36), (s * .33, .02), (s * .27, -.04), (s * .25, .20)]), TOC, .14, .05, .06, nham=.3, vien=0)
    mat_nguoi(t, .12, .285, .375, DA)
    # rau ba chom va ria
    def rau(P, R, zz=.40):
        d = net(P, R, 14); t.lop(d, TOC * 1.6, zz, .045, .035, nham=.28, bong=.5, vien=0, bd=.35)
        for k in (-.45, .45):
            Q = cong(P, 6); T_ = np.gradient(Q, axis=0); T_ /= np.linalg.norm(T_, axis=1)[:, None]; rr = np.interp(np.linspace(0, 1, len(Q)), np.linspace(0, 1, len(R)), R)
            Q2 = Q + np.c_[-T_[:, 1], T_[:, 0]] * (rr * k)[:, None]
            t.son(np.maximum(net(Q2[::6], [.003, .006, .001]), d), C(.075, .055, .045), .004)
    rau([(0, -.19), (.005, -.34), (0, -.56)], [.050, .075, .006], .38)
    for s in (-1, 1):
        rau([(s * .06, -.20), (s * .13, -.31), (s * .14, -.46)], [.030, .038, .004], .36)
        rau([(s * .008, -.066), (s * .10, -.072), (s * .175, -.14), (s * .20, -.27)], [.020, .028, .018, .002], .41)
    # mu mien: than mu cao, bang tran, ngu long, ngoc
    than = hinh([(-.33, .50), (-.35, .68), (-.27, .84), (-.12, .93), (0, .955), (.12, .93), (.27, .84), (.35, .68), (.33, .50)])
    t.lop(than, ao, .28, .14, .30, vien=.028)
    for s in (-1, 1):
        rong_ = [(s * .06, .60), (s * .20, .58), (s * .28, .66), (s * .22, .74), (s * .14, .71), (s * .17, .66)]
        t.vang(net(rong_, [.030, .030, .028, .022, .014, .006]), cao=.035, r=.024)
        for a_, b_ in (((.20, .58), (.25, .535)), ((.28, .67), (.34, .66)), ((.22, .75), (.25, .83)), ((.08, .60), (.05, .68))): t.vang(net([(s * a_[0], a_[1]), (s * b_[0], b_[1])], [.014, .002]), cao=.02, r=.012)
        t.vang(np.maximum(net([(s * .02, .93), (s * .10, .84), (s * .17, .88)], [.010, .012, .004]), than), cao=.022)
        ngoc(t, s * .17, .815, .032, TRANG)
    ngoc(t, 0, .755, .068, da_q, sx=.85)
    for i, (x, h) in enumerate(((-.20, .09), (-.11, .12), (0, .15), (.11, .12), (.20, .09))):
        t.lop(hinh([(x - .045, .90), (x, .90 + h * .55), (x + .045, .90), (x, .86)], tron=False), VANG_, .34 + .004 * i, .05, .05, kim=1, vien=0)
    ngoc(t, 0, .945, .034, da_q)
    bang = hinh([(-.36, .40), (-.355, .53), (-.18, .565), (0, .575), (.18, .565), (.355, .53), (.36, .40), (.18, .445), (0, .457), (-.18, .445)])
    t.lop(bang, VANG_, .40, .07, .07, kim=1, vien=0)
    t.son(np.maximum(net([(-.34, .475), (0, .515), (.34, .475)], [.034, .038, .034]), bang), nhan, .005, (0, .1, 1))
    for i, x in enumerate((-.24, -.12, .12, .24)): ngoc(t, x, .495 + .022 * (abs(x) < .2), .030, da_q if i % 3 == 0 else TRANG)
    ngoc(t, 0, .522, .046, da_q)
    for i in range(-6, 7): t.lop(tron(i * .052, .405 + .048 * (1 - (i / 7.) ** 2), .016), TRANG, .47, .025, .016, nham=.12, bong=1, vien=0, bd=.25)
    # ngoc khue
    k = hinh([(-.075, -.95), (-.070, -.70), (0, -.62), (.070, -.70), (.075, -.95)], tron=False); t.lop(k, NGOCB, .34, .08, .07, nham=.06, bong=1, vien=.02)
    for y in (-.74, -.81, -.88): t.vang(tron(0, y, .017), cao=.018, r=.015)
    for s in (-1, 1):
        t.lop(bau_duc(s * .125, -.93, .085, .055, s * 25), DA, .38, .07, .05, nham=.48, bong=.15, vien=0)
        for i in range(3): t.lop(net([(s * .12, -.90 - .028 * i), (s * .035, -.89 - .033 * i)], [.017, .015]), DA, .42, .03, .016, nham=.48, bong=.1, vien=0, bd=.4)
    return t


def hau(m):
    do = m == 'do'
    ao = C(.50, .003, .016) if do else C(.008, .012, .055); vanh = C(.78, .36, .012) if do else C(.012, .09, .42); phu_ = C(.004, .10, .08) if do else C(.34, .004, .016); da_q = C(.62, .002, .012) if do else C(.004, .09, .55)
    t = Tr()
    # duoi phuong xoe sau khan vanh
    for s in (-1, 1):
        for x1, y1, r in ((.60, .93, .040), (.82, .76, .046), (.90, .53, .042)):
            P = [(s * .18, .62), (s * (x1 * .62), y1 * .99), (s * x1, y1)]
            t.vang(net(P, [.030, .018, .008]), np.full(X.shape, .03, np.float32), .03, .018)
            t.lop(bau_duc(s * x1, y1, r * 1.35, r, s * 40 * (y1 - .6)), VANG_, .04, .03, .04, kim=1, vien=0); ngoc(t, s * x1, y1, r * .55, da_q)
    d = vai(t, ao)
    thuy_ba(t, d, phu_)
    for s in (-1, 1): may_van(t, s * .63, -.62, 1.0)
    # khan vanh: nhieu vong quan quanh dau
    vy = .36
    ring = bau_duc(0, vy, .62, .585)
    t.lop(ring, vanh, .03, .16, .17, nham=.30, bong=.5, vien=.022)
    for k_, r in enumerate((.565, .515, .465, .415)):
        e = np.abs(bau_duc(0, vy - .006 * k_, r, r * .945)) - .0065
        t.son(np.maximum(e, ring + .02), vanh * .36, .005); t.noi(np.maximum(e, ring + .02), -.016, .012)
    t.son(np.maximum(np.abs(bau_duc(0, vy, .54, .51)) - .006, ring + .02), VANG_ * .8, .004, (1, .25, 0))
    # co, ao nhat binh, kieng vang
    co_cao(t, DA_NU, -.20, .095)
    nb = hinh([(-.30, -.24), (-.13, -.30), (-.10, -.42), (0, -.50), (.10, -.42), (.13, -.30), (.30, -.24), (.33, -.985), (-.33, -.985)], tron=False)
    t.lop(nb, phu_, .12, .05, .08, vien=.030)
    for s in (-1, 1): t.vang(np.abs(X - s * .235) - .012 + 9 * ((Y > -.34) | (Y < -.97)), cao=.018)
    for y in (-.66, -.90): may_van(t, 0, y, .95)
    ngoc(t, 0, -.775, .052, da_q)
    for r_, y0, w in ((.205, -.30, .022), (.255, -.33, .016)):
        t.vang(net([(-.13, -.21), (-r_ * .75, y0 - .05), (0, y0 - r_ * .80), (r_ * .75, y0 - .05), (.13, -.21)], [w * .6, w, w * 1.25, w, w * .6]), cao=.04, r=w)
    ngoc(t, 0, -.555, .038, NGOCB)
    # toc, mat
    toc = hinh([(0, .62), (.21, .56), (.33, .38), (.315, .06), (.25, -.04), (.22, .24), (0, .40), (-.22, .24), (-.25, -.04), (-.315, .06), (-.33, .38), (-.21, .56)])
    mat_nguoi(t, .14, .265, .365, DA_NU, nu=True)
    t.lop(toc, TOC, .39, .06, .09, nham=.20, bong=.9, vien=0, bd=.4)
    for s in (-1, 1):
        for k_ in (0, 1, 2): t.son(np.maximum(net([(s * .012, .585 - .045 * k_), (s * (.17 + .02 * k_), .52 - .06 * k_), (s * (.275 + .008 * k_), .34 - .05 * k_)], [.001, .005, .001]), toc), C(.07, .05, .045), .003)
    for s in (-1, 1):                                                                 # hoa tai
        t.lop(tron(s * .292, -.005, .030), TRANG, .30, .04, .03, nham=.1, bong=1, vien=0)
        t.vang(net([(s * .295, -.03), (s * .30, -.10)], [.006, .006]), np.full(X.shape, .29, np.float32), .02, .006)
        t.lop(bau_duc(s * .30, -.145, .030, .055), da_q, .28, .04, .03, nham=.05, bong=1, vien=.010)
    # phuong vang tren dinh khan
    for s in (-1, 1):
        for P, R in (([(s * .03, .72), (s * .16, .86), (s * .30, .84)], [.050, .042, .006]), ([(s * .04, .70), (s * .22, .76), (s * .36, .70)], [.045, .034, .005]), ([(s * .02, .74), (s * .08, .90), (s * .17, .95)], [.040, .030, .004])):
            d_ = net(P, R); t.lop(d_, VANG_, .30, .05, .04, kim=1, vien=0, bd=.5); t.son(net(P, [r * .22 for r in R]), phu_ * 1.3, .004, (0, .1, 1))
        t.vang(net([(s * .26, .66), (s * .40, .60), (s * .43, .50)], [.008, .008, .004]), np.full(X.shape, .26, np.float32), .03, .008)
        ngoc(t, s * .43, .465, .032, TRANG)
    than = hop(bau_duc(0, .71, .075, .095), net([(0, .74), (0, .86), (.045, .91)], [.040, .026, .024]), k=.03); t.lop(than, VANG_, .37, .07, .06, kim=1, vien=0, bd=.5)
    t.vang(net([(.055, .915), (.115, .89)], [.018, .002]), cao=.01); t.vang(net([(.02, .925), (-.04, .975), (-.09, .965)], [.014, .010, .003]), np.full(X.shape, .36, np.float32), .025, .012)
    t.son(tron(.048, .918, .009), TOC, .003); ngoc(t, 0, .705, .046, da_q)
    for i in range(-5, 6): t.lop(tron(i * .057, .585 + .075 * (1 - (i / 6.) ** 2), .020), TRANG if i % 2 == 0 else VANG_, .46, .028, .020, kim=0 if i % 2 == 0 else 1, nham=.14, bong=1, vien=0, bd=.3)
    ngoc(t, 0, .645, .030, da_q)
    return t


def hoang_tu(m):
    do = m == 'do'
    ao = C(.46, .004, .014) if do else C(.007, .012, .050); trong = C(.75, .70, .58); khan = C(.33, .002, .012) if do else C(.008, .030, .20); phu_ = C(.004, .11, .085) if do else C(.32, .004, .016); da_q = C(.62, .002, .012) if do else C(.004, .09, .55)
    thep = C(.62, .66, .72)
    t = Tr()
    # kiem deo lung: chuoi nho len sau vai phai
    t.lop(net([(.50, -.42), (.77, .52)], [.050, .050]), TOC * 2, .0, .05, .05, nham=.3, vien=.016)
    for i in range(6): u = i / 6; t.vang(net([(.615 + .17 * u - .04, .03 + .50 * u + .016), (.615 + .17 * u + .04, .03 + .50 * u - .004)], [.012, .012]), np.full(X.shape, .03, np.float32), .03, .012)
    t.lop(net([(.46, .06), (.62, -.015), (.80, -.005)], [.022, .046, .022]), VANG_, .07, .05, .045, kim=1, vien=0)
    ngoc(t, .625, -.015, .036, da_q)
    t.lop(tron(.795, .60, .062), VANG_, .05, .08, .06, kim=1, vien=0); ngoc(t, .795, .60, .030, da_q)
    t.vang(net([(.82, .57), (.88, .44), (.86, .28)], [.012, .010, .004]), np.full(X.shape, .02, np.float32), .03, .012)
    for dx in (-.02, .025, .07): t.lop(net([(.86, .30), (.84 + dx, .14)], [.014, .022]), da_q, .03, .02, .02, vien=0)
    d = vai(t, ao)
    thuy_ba(t, d, phu_)
    for s in (-1, 1): may_van(t, s * .56, -.64, 1.1)
    co_cao(t, DA, -.19, .105)
    # ao giao linh: co trang trong, nep cheo ngoai
    for s in (1, -1):
        g = lambda P: [(s * x, y) for x, y in P]
        t.lop(hinh(g([(.11, -.16), (.23, -.23), (-.02, -.60), (-.09, -.51)]), tron=False), trong, .13 + .03 * (s < 0), .03, .04, nham=.5, bong=.1, vien=.010)
    for s in (1, -1):
        g = lambda P: [(s * x, y) for x, y in P]
        nep = hinh(g([(.20, -.19), (.37, -.29), (-.10, -.93), (-.26, -.90)]), tron=False); t.lop(nep, phu_, .17 + .03 * (s < 0), .03, .05, vien=.022)
        for u in (.16, .34, .52): t.vang(np.abs(tron(s * (.262 - .40 * u), -.265 - .60 * u, .030)) - .007, cao=.014)
    # dai lung
    dai = np.maximum(np.abs(Y + .855 + .10 * X * X) - .060, np.abs(X) - .50); t.lop(dai, VANG_, .24, .05, .06, kim=1, vien=0)
    ngoc(t, 0, -.855, .052, da_q)
    for s in (-1, 1): ngoc(t, s * .24, -.862, .034, TRANG)
    # toc mai, mat
    for s in (-1, 1): t.lop(hinh([(s * .18, .46), (s * .33, .38), (s * .32, .04), (s * .27, -.06), (s * .25, .22)]), TOC, .14, .05, .06, nham=.3, vien=0)
    for s in (-1, 1): t.lop(net([(s * .28, .30), (s * .34, .0), (s * .31, -.20), (s * .35, -.34)], [.038, .030, .018, .002]), TOC * 1.4, .06, .03, .025, nham=.3, vien=0, bd=.3)
    mat_nguoi(t, .12, .275, .360, DA, tre=True)
    # khan van nhieu lop, lech nep kieu khan dong
    kh = hinh([(-.34, .36), (-.415, .52), (-.39, .70), (-.22, .80), (0, .825), (.22, .80), (.39, .70), (.415, .52), (.34, .36), (.17, .46), (0, .43), (-.17, .46)])
    t.lop(kh, khan, .30, .14, .22, nham=.34, bong=.4, vien=.020)
    for k_ in range(4):
        y = .475 + .078 * k_
        for s in (-1, 1):
            e = net([(s * .415, y + .035 - .008 * k_), (s * .19, y + .015), (-s * .05, y - .05)], [.006, .008, .003])
            t.son(np.maximum(e, kh + .02), khan * .35, .005); t.noi(np.maximum(e, kh + .02), -.018, .014)
    t.vang(net([(-.35, .385), (-.17, .475), (0, .45), (.17, .475), (.35, .385)], [.022, .024, .026, .024, .022]), np.full(X.shape, .42, np.float32), .04, .022)
    # huy hieu va long chim tri
    for P, R, mau_ in (([(-.02, .66), (-.12, .86), (-.34, .97), (-.56, .93)], [.020, .066, .048, .004], VANG_), ([(.0, .66), (-.01, .86), (-.13, .975)], [.018, .040, .004], da_q)):
        t.lop(net(P, R, 14), mau_, .26, .04, .05, kim=1 if mau_ is VANG_ else 0, nham=.25, vien=0 if mau_ is VANG_ else .012, bd=.4)
        t.son(net(P, [.004, .009, .006, .001][:len(R)], 14), TOC * 3, .003)
        Q = cong(P, 5)
        for i in range(2, len(Q) - 1):
            v = Q[i + 1] - Q[i]; v /= np.linalg.norm(v) + 1e-9; w = np.array((-v[1], v[0])); r = np.interp(i / (len(Q) - 1), np.linspace(0, 1, len(R)), R)
            for s in (-1, 1): t.son(net([Q[i], Q[i] + s * w * r * .9 + v * .04], [.003, .001]), khan * .7, .003)
    for a in range(8):
        g = a * math.pi / 4 + math.pi / 2; t.vang(net([(0, .625), (.125 * math.cos(g), .625 + .125 * math.sin(g))], [.030, .002]), np.full(X.shape, .44, np.float32), .03, .025)
    ngoc(t, 0, .625, .062, da_q)
    return t


NHAN = {'j': hoang_tu, 'q': hau, 'k': vua}


def ve(ten):
    t = NHAN[ten[0]](ten[1:]); d = t.phu; rong = .5
    I = np.arange(N * N).reshape(N, N); F = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1)
    F = F[(d[:-1, :-1] < 0) & (d[1:, 1:] < 0) & (d[1:, :-1] < 0) & (d[:-1, 1:] < 0)].reshape(-1, 4)
    V = np.stack([X * rong, Y * rong, t.z * rong], -1).reshape(-1, 3)
    co = np.zeros(N * N, bool); co[F.ravel()] = True; doi = np.cumsum(co) - 1; F = doi[F]
    s = moi(); me = bpy.data.meshes.new(ten); V = V[co]
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype(np.int32))
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); me.update(calc_edges=True); me.validate()
    ghi(me, t.mau.reshape(-1, 3)[co], t.chat.reshape(-1, 3)[co]); m = lieu()
    next(n for n in m.node_tree.nodes if n.type == 'BUMP').inputs['Strength'].default_value = .08
    me.materials.append(m); o = bpy.data.objects.new(ten, me); s.collection.objects.link(o)
    s.world.node_tree.nodes['Background'].inputs[1].default_value = .62
    den(1.6, 40, (1, .93, .83), (-1.5, 1.5, 2.4)); den(2.5, 12, (.66, .76, 1), (2.2, -.8, 1.4)); den(.35, 4, (1, 1, 1), (-.6, .8, 1.8))
    chup(ten, 1.0, 512)


os.makedirs(RA, exist_ok=True)
DS = [a + b for a in 'jqk' for b in ('do', 'den')]
ds = DS if CAN == 'het' else CAN.split(',')
for ten in ds: ve(ten)
if _XUAT:
    from PIL import Image
    L = os.path.join(_D, '..', 'longho', 'lop')
    for ten in ds:
        f = os.path.join(L, ten + '.webp')
        Image.open(os.path.join(RA, ten + '.png')).convert('RGBA').resize((224, 224), Image.LANCZOS).save(f, quality=86, method=6)
        print('XUAT', ten, os.path.getsize(f) // 1024, 'KB')
