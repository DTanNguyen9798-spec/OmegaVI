# May bay, xe cua hai tro Bau Troi Lua (khongchien) va Chien Truong Thep (thietgiap), CHI DEV. Chay lai: python3 xe30.py  (can numpy, scipy, pillow, opencv)
# Luat khung hinh 01/01/2027: moi loai it nhat 24 trang thai that moi vong, boss it nhat 48. Khong nhet vao dai dai (nang may): hinh chu du an gui duoc THAO ROI thanh tung lop
# (than, thap phao, nong, chan nhen, chao ra-da, xich, lo lua...), game rap lai va cho tung lop cu dong rieng theo khung man hinh (g/luoi.js luXeVe). Vao:
#   than <id>.webp (da khoet phan dong, va lai vo may ben duoi), bong <id>b.webp, cac mon roi <id>m.webp, mat xich <id>x.webp; so lieu xe30.json -> doan so lieu trong g/luoi.js.
# Toa do trong tep nay la diem anh tren bang luoi xem truoc (ham R); so lieu xuat ra la 1/100 chieu dai than, goc o tam than.
#   q canh quat [x, y, ban kinh, so la]   l lua phut [x, y, co, mau, goc]   s khoi [x, y]   bui [x, y]   den den nhay [x, y, mau]   pha den pha [x, y]   loi loi nang luong [x, y, r, mau]
#   dia dia quay tai cho [x, y, rx, ry, toc]   ta canh ta [da giac y xuong]   nap tam nap...   (truc y huong LEN)
#   mon [x0, y0, rong, cao trong tep m, truc x, truc y (diem anh), x, y tren than (y XUONG), kieu, bien do, pha, lat, nong]: kieu 0 thap phao, 1 chan buoc, 2 chao ra-da xoay, 3 chi giat lui, 4 dua nhe
#   mui mieng nong [mon, x, y, co]: khoang cach toi truc cua mon
import os, json, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
N = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, N)
import xedot2 as X
import chuga as CG
A, G, D = X.A, X.G, X.D
BAY, XE = 'khongchien', 'thietgiap'; J = {}

# ---------- doc hinh ----------
def o_(ten, i, nguong=34):
    """o thu i cua bang 3 x 2 nen den, mui sang phai: RGBA sach (bo quang, khoi loang quanh than)"""
    o, _ = X.o_luoi(ten, 3, 2)[i]; return np.rot90(o, -1).copy(), nguong

def sach(rgb, nguong=34, xoa=(), giu=None, lo=500):
    """do duc: khoi than dac; xoa: hinh chu nhat (lua, khoi in san) bo di truoc; giu: chi giu trong cac o nay; lo: lo den lon hon so nay la nen"""
    a = rgb.astype(float).copy()
    for x0, y0, x1, y1 in xoa: a[max(0, int(y0)):int(y1), max(0, int(x0)):int(x1)] = 0
    m = nd.binary_closing(np.pad(a.max(2) > nguong, 3), iterations=2)[3:-3, 3:-3]
    day = nd.binary_fill_holes(m); ho = day & ~m; l, n = nd.label(ho); s = np.bincount(l.ravel()); day &= ~((l > 0) & (s[l] > lo))
    if giu is not None:
        g = np.zeros(day.shape, bool)
        for x0, y0, x1, y1 in giu: g[int(y0):int(y1), int(x0):int(x1)] = True
        day &= g
    l, n = nd.label(nd.binary_dilation(day, iterations=2)); s = np.bincount(l.ravel()); s[0] = 0; day &= s[l] > s.max() * .03
    al = nd.gaussian_filter(nd.binary_dilation(day).astype(float), .75); al = np.clip(al * 1.25 - .12, 0, 1)
    v = a.copy(); ngoai = ~day  # mau vien: lay mau than gan nhat, khong lem nen den
    id_ = nd.distance_transform_edt(ngoai, return_distances=False, return_indices=True); v = v[id_[0], id_[1]]
    return np.dstack([v, al * 255])

def da_giac(ds, co):
    S = 4; m = Image.new('L', (co[1] * S, co[0] * S), 0); d = ImageDraw.Draw(m)
    for p in ds: d.polygon([(x * S, y * S) for x, y in p], fill=255)
    return np.array(m.resize((co[1], co[0]), Image.BOX)).astype(float) / 255

def im(a): return Image.fromarray(a.round().clip(0, 255).astype(np.uint8), 'RGBA')
def co(i, w, h): return i.convert('RGBa').resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS).convert('RGBA')
def net(i, k): return i.filter(ImageFilter.UnsharpMask(1.2, 60, 2)) if k > 1.15 else i

class R:
    """toa do doc tren bang xem truoc -> diem anh cua hinh: (x - ox) / k"""
    def __init__(s, ox, oy, k): s.ox, s.oy, s.k = ox, oy, k
    def p(s, x, y): return ((x - s.ox) / s.k, (y - s.oy) / s.k)
    def ds(s, l): return [s.p(*q) for q in l]
    def o(s, x0, y0, x1, y1): return (*s.p(x0, y0), *s.p(x1, y1))

def nhuom(a, mau, dam=.75, sat=70):
    """doi mau son: giu sang toi, chi nhung diem khong qua ruc (bo qua den, loi sang)"""
    c = a[..., :3]; g = c.mean(2, keepdims=True); m = np.array(mau, float); bao = c.max(2, keepdims=True) - c.min(2, keepdims=True)
    k = dam * (1 - np.clip((c.max(2, keepdims=True) - 205) / 40, 0, 1) * np.clip((bao - sat) / 60, 0, 1))
    moi = np.clip(g / 128 * m, 0, 255) * .85 + .15 * g; r = a.copy(); r[..., :3] = c * (1 - k) + moi * k; return r

# ---------- thao va ghi ----------
def rap(tro, id_, dai, a, mon=(), xich=(), mau=None, den_x=None, tam=None, be=None, cao=None, xich_toc=None, nho=0, toi=.66, net_=2.05, **xe):
    """a: RGBA diem anh. mon: dict(p da giac, truc, kieu, bien, pha, lat, nong, ve (da co hinh rieng: (RGBA, truc, vi tri, ti le)), sau (x: qua day la ngoai than))
    xich: [x0, y0, x1, y1, hang]; mau: [RGBA, moi hang (x0, y0, x1, y1) gom dung n mat] ; tam, be: tam than va be dai than (mac dinh theo hinh)"""
    H, W = a.shape[:2]; al = a[..., 3]; ys, xs = np.where(al > 120)
    x0, x1 = (xs.min(), xs.max() + 1) if be is None else be; cy = tam if tam is not None else (ys.min() + ys.max() + 1) / 2; cx = (x0 + x1) / 2
    u = float(104 / (x1 - x0)); k = dai * net_ / 100 * u; cx, cy = float(cx), float(cy)
    r2 = lambda v: round(float(v), 2); P = lambda x, y: [r2((x - cx) * u), r2((cy - y) * u)]
    cat = []; than = a.copy()
    for q in mon:
        if 've' in q: continue
        m = da_giac(q['p'], (H, W)); cat.append((q, np.dstack([a[..., :3], al * m]), m))
    for q, _, m in cat:
        if q.get('kieu') == 3 and q.get('de'): continue
        ma = nd.binary_dilation(m > .05, iterations=2); ngoai = ma & (np.arange(W)[None] > q.get('sau', W)); trong = ma & ~ngoai
        if q.get('roi'): than[..., 3] = np.where(ma, 0, than[..., 3]); continue
        v = cv2.inpaint(than[..., :3].clip(0, 255).astype(np.uint8), (trong | (than[..., 3] < 40)).astype(np.uint8) * 255 & (trong * 255).astype(np.uint8), 7, cv2.INPAINT_TELEA).astype(float)
        hat = np.random.default_rng(3).normal(0, 5, (H, W, 1)); mem = nd.gaussian_filter(trong.astype(float), 2.2)[..., None]  # duoi chan thap: toi lai, lam nham cho giong go thep
        than[..., :3] = np.where(trong[..., None], v + hat, than[..., :3]) * (1 - (1 - toi) * mem)
        than[..., 3] = np.where(ngoai, 0, np.where(trong, np.maximum(than[..., 3], 255 * (al > 30)), than[..., 3]))
    # xich: khoet than, toi dan hai dau
    xi = None
    if xich:
        goc, cac, n = mau; hs = []
        day = [im(goc[int(y0):int(y1), :][:, :]).crop((0, 0, goc.shape[1], int(y1) - int(y0))) for _, y0, _, y1 in cac]
        rong = (cac[0][2] - cac[0][0]) * k; caoh = max(4, round((xich[0][3] - xich[0][1]) * k)); S = Image.new('RGBA', (max(4, round(rong)), caoh * len(cac)))
        for j, (mx0, my0, mx1, my1) in enumerate(cac): S.paste(im(goc).convert('RGBa').resize((S.width, caoh), Image.LANCZOS, (mx0, my0, mx1, my1)).convert('RGBA'), (0, j * caoh))
        S.putalpha(255); S.save(os.path.join(A, tro, 'lop', id_ + 'x.webp'), quality=88, method=6)
        lo = np.zeros((H, W)); bo = np.zeros((H, W)); w = np.arange(W)
        for q in xich:
            m = da_giac([[(q[0], q[1]), (q[2], q[1]), (q[2], q[3]), (q[0], q[3])]], (H, W)); d = np.minimum(w - q[0], q[2] - w); lo = np.maximum(lo, m)
            bo = np.maximum(bo, m * np.clip(1 - d / max(3, (q[2] - q[0]) * .28), 0, 1) * .7)
        a0 = than[..., 3] / 255; al2 = a0 * (1 - lo) + bo * a0; than[..., :3] *= (a0 * (1 - lo) / np.maximum(al2, 1e-6))[..., None]; than[..., 3] = al2 * 255
        buoc = (cac[0][2] - cac[0][0]) / n; xi = [r2(buoc * u), n, [[r2((q[0] - cx) * u), r2((q[1] - cy) * u), r2((q[2] - q[0]) * u), r2((q[3] - q[1]) * u), q[4] if len(q) > 4 else 0] for q in xich]]
    ys, xs = np.where(al > 8); hx = max(cx - xs.min(), xs.max() + 1 - cx) + 3; hy = max(cy - ys.min(), ys.max() + 1 - cy) + 3
    hop = (round(cx - hx), round(cy - hy), round(cx + hx), round(cy + hy)); d = os.path.join(A, tro, 'lop')
    kq = im(than).crop(hop); w2, h2 = round(kq.width * k), round(kq.height * k); net(co(kq, w2, h2), k).save(os.path.join(d, id_ + '.webp'), quality=86, alpha_quality=90, method=6)
    al_ = np.maximum(a[..., 3], 0); b = Image.new('RGBA', (W, H), (3, 4, 11, 0)); b.putalpha(Image.fromarray(al_.astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))); b = b.crop(hop); co(b, w2 // 3, h2 // 3).save(os.path.join(d, id_ + 'b.webp'), quality=50, method=6)
    so = {'anh': [1, 1, r2((hop[0] - cx) * u), r2((hop[1] - cy) * u), r2(kq.width * u), r2(kq.height * u)], 'len': dai}
    # mon roi: xep mot hang
    if mon:
        tam_ = []; i = 0
        for q in mon:
            if 've' in q: p, (tx, ty), (vx, vy), ti = q['ve']
            else:
                _, p, m = next(z for z in cat if z[0] is q); tx, ty = q['truc']; vx, vy = tx, ty; ti = 1
            yy, xx = np.where(p[..., 3] > 10); bx0, by0, bx1, by1 = xx.min() - 2, yy.min() - 2, xx.max() + 3, yy.max() + 3
            pi = im(p).crop((bx0, by0, bx1, by1)); kk = k * ti; f = net(co(pi, pi.width * kk, pi.height * kk), kk)
            if q.get('kieu', 0) in (0, 3):  # bong sat chan thap
                le = round(5 * kk) + 2; to = Image.new('RGBA', (f.width + 2 * le, f.height + 2 * le)); am = Image.new('L', to.size); am.paste(f.getchannel('A'), (le, le + round(2 * kk))); am = am.filter(ImageFilter.GaussianBlur(3.2 * kk)).point(lambda v: v * 6 // 10)
                n_ = Image.new('RGBA', to.size, (5, 5, 6, 0)); n_.putalpha(am); n_.alpha_composite(f, (le, le)); f = n_
            else: le = 0
            tam_.append((f, (tx - bx0) * kk + le, (ty - by0) * kk + le, vx, vy, q, kk))
        W2 = sum(t[0].width + 2 for t in tam_); H2 = max(t[0].height for t in tam_); S = Image.new('RGBA', (W2, H2)); x = 0; ra = []; mui = []
        for j, (f, px, py, vx, vy, q, kk) in enumerate(tam_):
            S.paste(f, (x, 0)); nong = round((q['nong'] - q.get('ve', (0, q.get('truc')))[1][0]) * kk + px) if 'nong' in q else 0
            for lat in ([1, -1] if 'doi' in q else [1]):
                yv = vy if lat == 1 else 2 * q['doi'] - vy
                for (mx, my, mc) in q.get('mui', ()):
                    t_ = q['ve'][1] if 've' in q else q['truc']; ti = q['ve'][3] if 've' in q else 1
                    mui.append([len(ra), r2((mx - t_[0]) * u * ti), r2((my - t_[1]) * u * ti * lat), mc])
                ra.append([x, 0, f.width, f.height, round(px, 1), round(py, 1), r2((vx - cx) * u), r2((yv - cy) * u), q.get('kieu', 0), q.get('bien', .5), q.get('pha', j * 1.7) + (0 if lat == 1 else q.get('lech', 0)), lat, nong])
            x += f.width + 2
        S.save(os.path.join(d, id_ + 'm.webp'), quality=88, alpha_quality=90, method=6); so['mon'] = ra; so['mk'] = round(u / k, 5)
        if mui: so['mui'] = mui
    if xi: so['xi'] = xi
    for t, ds in xe.items():
        if t in ('q', 'l', 'loi'): so[t] = [[*P(z[0], z[1]), r2(z[2] * u), *z[3:]] for z in ds]
        elif t == 'gai': so[t] = [[r2((x0 - cx) * u), r2((y0 - cy) * u), r2((x1 - x0) * u), r2((y1 - y0) * u)] for x0, y0, x1, y1 in ds]
        elif t == 'mui0': so[t] = [P(*z) for z in ds]
        elif t in ('s', 'bui', 'den', 'pha'): so[t] = [[*P(z[0], z[1]), *z[2:]] for z in ds]
        elif t == 'dia': so[t] = [[*P(z[0], z[1]), r2(z[2] * u), r2(z[3] * u), z[4]] for z in ds]
        elif t == 'ta': so[t] = [[r2(v) for x_, y_ in z for v in ((x_ - cx) * u, (y_ - cy) * u)] for z in ds]
        elif t == 'bang': so[t] = [[r2(v) for x_, y_ in z[0] for v in ((x_ - cx) * u, (y_ - cy) * u)] + [] for z in ds]; so['bangr'] = r2(ds[0][1] * u)
        else: so[t] = ds
    than_ = al > 120; ys, xs = np.where(than_); cao_ = (ys.max() + 1 - ys.min()) * u
    so['than'] = [0, 0, -52, r2(-cao_ / 2), 104, r2(cao_)]; so['cao'] = cao or round(min(cao_ * .36, 60)); so['tro'] = tro
    J[id_] = so; print(id_, (w2, h2), 'k', round(k, 2), {t: (len(v) if isinstance(v, list) else v) for t, v in so.items() if t not in ('anh', 'than')})

def doi(ds, cy): return list(ds) + [[x, 2 * cy - y, *r] for x, y, *r in ds]
def doi_o(ds, cy): return list(ds) + [(x0, 2 * cy - y1, x1, 2 * cy - y0) for x0, y0, x1, y1 in ds]
def doi_g(ds, cy): return list(ds) + [[(x, 2 * cy - y) for x, y in p] for p in ds]

# ---------- may bay ----------
CAM, LAM, TIM, LUC = 0, 1, 2, 3
DO_, XANH_, TRANG = '#ff3a2a', '#3aff7a', '#ffffff'
def den2(x, cy, h): return [[x, cy - h, DO_], [x, cy + h, XANH_]]

def may_bay():
    # goc-35: o vang soc, bang, lua, cuong kich luc, dia bay, soai ham
    a, n = o_('goc-35', 0); cy = 131.5
    rap(BAY, 'bdrone', 78, sach(a, 40, doi_o([(0, 80, 85, 131.5)], cy)), l=[[86, 106, 9, CAM], [86, 156, 9, CAM]], den=den2(125, cy, 112), loi=[[159, 97, 15, '#ffb020'], [159, 165, 15, '#ffb020']], ta=doi_g([[(128, 88), (152, 84), (146, 62), (120, 38)]], cy), mui0=[[249, 98], [249, 164]])
    r = R(0, 0, 1.875); a, n = o_('goc-14', 0); cy = 154.5  # may bay do hai canh quat: bo canh quat in san
    t = sach(a, 34, lo=90); canh = doi_g([[(171, 42), (206, 42), (206, 79), (180, 79), (178, 74), (171, 74)], [(171, 130), (206, 130), (206, 93), (180, 93), (178, 98), (171, 98)], [(192, 78), (206, 78), (206, 95), (192, 95)]], cy)
    t[..., 3] *= 1 - da_giac(canh, t.shape[:2]); t[..., 3] *= nd.binary_dilation(nd.binary_opening(t[..., 3] > 128, iterations=1), iterations=2)
    rap(BAY, 'btuan', 84, t, q=[[191, 86, 40, 3], [191, 221, 40, 3]], den=den2(146, cy, 134), s=[[112, 86], [112, 221]], ta=doi_g([[(121, 72), (140, 72), (146, 34), (131, 30)]], cy))
    # truc thang: bo canh quat in san, va lai vo duoi la canh
    for id_, dai, mau in (('btruc', 104, None), ('bvutrang', 160, (150, 62, 44))):
        r = R(0, 868, 1.875); a, n = o_('goc-14', 3); hx, hy = r.p(447, 1098)
        giu = [r.o(0, 980, 345, 1230), r.o(345, 915, 466, 1030), r.o(308, 1014, 560, 1066), r.o(300, 1040, 660, 1160), r.o(308, 1128, 560, 1180), r.o(345, 1165, 466, 1285)]
        giu[0] = r.o(0, 1005, 250, 1195); giu.append(r.o(248, 1060, 345, 1140))
        t = sach(a, 36, giu=giu, lo=200); S = Image.new('L', (t.shape[1] * 4, t.shape[0] * 4), 0); g = ImageDraw.Draw(S)
        for s1 in (1, -1): g.line([((hx - 118) * 4, (hy - s1 * 118) * 4), ((hx + 118) * 4, (hy + s1 * 118) * 4)], fill=255, width=68)
        g.ellipse([(hx - 15) * 4, (hy - 15) * 4, (hx + 15) * 4, (hy + 15) * 4], fill=0); la = np.array(S.resize((t.shape[1], t.shape[0]), Image.BOX)) > 60
        t[..., :3] = cv2.inpaint(t[..., :3].clip(0, 255).astype(np.uint8), (la & (t[..., 3] > 20)).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
        # la canh tho ra ngoai canh phu: cat theo than that
        ngoai = la & ~(da_giac([r.ds(p) for p in ([(352, 930), (372, 922), (424, 924), (440, 985), (462, 985), (462, 1012), (436, 1012), (436, 1030), (352, 1030)], [(310, 1018), (454, 1018), (460, 1040), (600, 1050), (615, 1098), (600, 1146), (460, 1158), (454, 1178), (310, 1178), (250, 1130), (250, 1066)], [(352, 1266), (372, 1274), (424, 1272), (440, 1211), (462, 1211), (462, 1184), (436, 1184), (436, 1166), (352, 1166)])], t.shape[:2]) > .5)
        t[..., 3][ngoai & (np.hypot(np.arange(t.shape[1])[None] - hx, np.arange(t.shape[0])[:, None] - hy) < 125)] = 0
        if mau: t = nhuom(t, mau, .72)
        rap(BAY, id_, dai, t, tam=hy, q=[[hx, hy, 104, 4], [44, hy + 9, 17, 2]], den=[[78, hy - 44, DO_], [78, hy + 44, XANH_]], s=[[168, hy - 30], [168, hy + 30]], mui0=[[338, hy + 19], [242, hy - 52], [242, hy + 52]], be=(18, 340))
    a, n = o_('goc-14', 1); cy = 134  # phan luc lam dien va ban dem do den
    f = lambda: sach(a, 34, [(0, 100, 79, 169)])
    jet = dict(l=[[80, 116, 11, LAM], [80, 152, 11, LAM]], den=den2(137, cy, 110), ta=doi_g([[(122, 86), (143, 84), (139, 36), (124, 34)], [(66, 92), (82, 98), (84, 74), (66, 66)]], cy), mui0=[[203, 50], [203, 218]])
    rap(BAY, 'bphan', 132, f(), tam=cy, **jet)
    a, n = o_('goc-14', 2); cy = 145
    rap(BAY, 'bcanh', 102, sach(a, 34, [(0, 104, 78, 186)]), tam=cy, l=[[79, 126, 11, CAM], [79, 164, 11, CAM]], den=den2(127, cy, 122), ta=doi_g([[(127, 92), (146, 94), (146, 46), (127, 34)], [(64, 96), (84, 104), (84, 78), (64, 70)]], cy), mui0=[[192, 53], [192, 237]])
    a, n = o_('goc-36', 0); cy = 130
    rap(BAY, 'bthuy', 108, sach(a, 46, doi_o([(0, 46, 62, 108)], cy)), tam=cy, l=[[63, 81, 13, LAM], [63, 178, 13, LAM]], loi=[[144, 81, 11, '#40e8ff'], [144, 178, 11, '#40e8ff'], [245, 130, 20, '#40d8ff']], den=den2(74, cy, 112), ta=doi_g([[(72, 54), (88, 56), (84, 20), (72, 18)]], cy), mui0=[[302, 82], [302, 178]])
    a, n = o_('goc-35', 1); cy = 159.5
    rap(BAY, 'kbang', 134, sach(a, 62, doi_o([(0, 108, 98, 159.5), (0, 20, 112, 66), (0, 66, 84, 110)], cy)), tam=cy, l=[[99, 136, 13, LAM], [99, 183, 13, LAM]], loi=[[198, 131, 14, '#50f0ff'], [198, 188, 14, '#50f0ff']], den=den2(118, cy, 138), ta=doi_g([[(140, 94), (160, 104), (150, 60), (128, 40)]], cy), mui0=[[215, 54], [215, 265]])
    a, n = o_('goc-35', 2); cy = 183.5
    rap(BAY, 'khoa', 106, sach(a, 52, [(0, 120, 104, 246), *doi_o([(266, 104, 330, 148)], cy)]), tam=cy, l=[[105, 157, 13, CAM], [105, 207, 13, CAM], *doi([[128, 62, 5, CAM, .5], [138, 88, 5, CAM, .4], [146, 110, 5, CAM, .3]], cy)[:3], *[[x, 2 * cy - y, r_, CAM, -g_] for x, y, r_, _, g_ in [[128, 62, 5, CAM, .5], [138, 88, 5, CAM, .4], [146, 110, 5, CAM, .3]]]], den=den2(120, cy, 152), loi=[[197, 149, 15, '#ff8020'], [197, 218, 15, '#ff8020']], mui0=[[268, 126], [268, 241]])
    a, n = o_('goc-35', 3); cy = 191
    rap(BAY, 'bvantai', 166, sach(a, 40, doi_o([(0, 24, 149, 98), (86, 98, 149, 114), (68, 96, 100, 104)], cy)), tam=cy, l=doi([[150, 54, 11, LUC], [150, 93, 11, LUC]], cy), s=[[150, 54], [150, 328]], den=den2(185, cy, 170), ta=doi_g([[(174, 84), (192, 84), (188, 36), (172, 36)], [(44, 160), (60, 160), (60, 128), (44, 128)]], cy), mui0=[[250, 54], [250, 328], [338, 169], [338, 212]])
    a, n = o_('goc-35', 4); cx, cy = 174.5, 172
    rap(BAY, 'bkhicau', 200, sach(a, 58, lo=3000), tam=cy, be=(cx - 136, cx + 136), xoay=.7, loi=[[cx, cy, 36, '#d040ff'], *[[cx + 126 * np.cos(i * np.pi / 4), cy + 126 * np.sin(i * np.pi / 4), 20, '#d040ff'] for i in range(8)]])
    a, n = o_('goc-35', 5); cy = 206
    rap(BAY, 'kbach', 280, sach(a, 58, doi_o([(0, 88, 58, 206), (0, 40, 127, 93), (0, 93, 72, 135)], cy)), tam=cy, l=doi([[128, 71, 12, CAM], [60, 157, 17, CAM]], cy) + [[76, 122, 10, CAM, -.5], [76, 290, 10, CAM, .5]], loi=[[177, 206, 30, '#fff0b0'], *doi([[162, 71, 12, '#60d0ff'], [177, 126, 12, '#60d0ff'], [275, 138, 16, '#40d8ff']], cy)], den=den2(140, cy, 178), mui0=doi([[246, 67], [276, 107], [276, 117], [246, 78]], cy), ta=doi_g([[(150, 128), (164, 140), (150, 98), (136, 92)]], cy))
    a, n = o_('goc-14', 4, 18); cy = 231.5
    rap(BAY, 'btang', 196, sach(a, 21, doi_o([(0, 168, 79, 214)], cy)), tam=cy, l=[[80, 190, 14, TIM], [80, 273, 14, TIM]], den=[[98, 36, '#d070ff'], [98, 427, '#d070ff']], loi=[[245, 222, 14, '#a050ff'], [245, 241, 14, '#a050ff'], [158, 190, 9, '#a050ff'], [158, 273, 9, '#a050ff']], ta=doi_g([[(66, 48), (80, 32), (112, 98), (108, 112)]], cy))
    a, n = o_('goc-14', 5); cy = 216  # kim ung: lua sau ong phut
    ong = [[123, 89, 12], [147, 142, 12], [72, 177, 13]]
    t = sach(a, 50, doi_o([(50, 64, 120, 116), (78, 118, 145, 166), (0, 156, 70, 200)], cy))
    rap(BAY, 'bphaodai', 264, t, tam=cy, l=[[x, y, g, CAM] for x, y, g in ong] + [[x, 2 * cy - y, g, CAM] for x, y, g in ong], loi=[[203, 216, 22, '#ff3020']], den=den2(180, cy, 188), ta=doi_g([[(127, 42), (142, 42), (168, 104), (152, 110)]], cy), mui0=doi([[250, 78], [254, 96], [318, 182]], cy))
    # oanh tac co nem bom cua chu du an: bo dia canh quat in san (game ve canh quay), thap sung tren lung xoay
    a = np.array(Image.open(os.path.join(G, 'xe', 'mb-nem-bom.webp')).convert('RGBA')).astype(float); a[560:, 1100:] = 0
    canh = [(811, 102), (873, 177), (931, 254), (931, 507), (873, 585), (811, 660)]
    for x, y in canh:
        for y0, y1 in ((y - 50, y - 9), (y + 9, y + 50)): a[max(0, y0):y1, x - 9:x + 9, 3] = 0
    thap = [dict(p=[[(x - 30, 350), (x + 5, 344), (x + 70, 362), (x + 70, 402), (x + 5, 416), (x - 30, 408)]], truc=(x - 4, 380), kieu=0, bien=.5, pha=i * 2.1, mui=[(x + 70, 372, 22), (x + 70, 392, 22)]) for i, x in enumerate((513, 853, 983))]
    rap(BAY, 'boanhtac', 218, a, mon=thap, tam=381, q=[[x, y, 46, 3] for x, y in canh], l=[[545, 103, 20, CAM], [566, 180, 20, CAM], [566, 582, 20, CAM], [545, 659, 20, CAM]], s=[[545, 180], [545, 582]], den=[[630, 30, DO_], [630, 732, XANH_], [175, 383, TRANG]])

# ---------- xe ----------
def rgba(p, bo=(850, 840)):
    a = np.array(Image.open(p).convert('RGBA')).astype(float); a[bo[1]:, bo[0]:] = 0; return a

def thap(n, truc, vi, ti, mui, nong, **k):
    a = rgba(os.path.join(G, 'xe', 'xe%d-thap.webp' % n))
    return dict(ve=(a, truc, vi, ti), truc=truc, kieu=0, bien=.55, nong=nong, mui=[(x, y, 60) for x, y in mui], **k)

THAP = {1: ((392, 512), .85, [(920, 512)], 672), 2: ((300, 512), .82, [(1012, 512)], 530), 3: ((353, 511), .85, [(982, 511)], 620),
        4: ((334, 512), .85, [(975, 467), (975, 559)], 602), 5: ((457, 510), .8, [(968, 421), (968, 512), (968, 604)], 731)}
def thap_(n, vi, ti=1.0, **k):
    truc, s, mui, nong = THAP[n]; return thap(n, truc, vi, s * ti, mui, nong, **k)

def mau_xich(a, rects, den=34, tu=10):
    """mau mat xich lay ngay tren anh: moi dai mot hang, n mat"""
    g = a[..., :3].mean(2); n = 4
    P = float(np.mean([CG.buoc(g, int(x0), int(x1), int(y0), int(y1), tu, den) if x1 - x0 > 80 else 9.0 for x0, y0, x1, y1, *_ in rects[:2]]))
    n = max(1, min(6, int((rects[0][2] - rects[0][0]) / P) - 1))
    return [a, [((x0 + x1) / 2 - P * n / 2, y0, (x0 + x1) / 2 + P * n / 2, y1) for x0, y0, x1, y1, *_ in rects], n]

def xich_xe(a, rects, **k):
    r = [[*q, i] for i, q in enumerate(rects)]; return dict(xich=r, mau=mau_xich(a, r, **k))

def xe_tang(id_, n, dai, rects, den_, s, bui):
    a = rgba(os.path.join(G, 'xe', 'xe%d-than.webp' % n))
    rap(XE, id_, dai, a, mon=[thap_(n, (512, 511))], tam=512, s=s, bui=bui, den=den_, **xich_xe(a, rects))

def xe_goc(id_, ten, i, dai, nguong=34, xoa=(), mon=(), nhuom_=None, banh=(), s=(), bui=(), den=(), loi=()):
    a, _ = o_(ten, i); t = sach(a, nguong, xoa=xoa)
    if nhuom_: t = nhuom(t, nhuom_, .8)
    extra = dict(gai=[[x0, y0, x1, y1] for x0, y0, x1, y1 in banh])
    H, W = t.shape[:2]; cy = H / 2
    rap(XE, id_, dai, t, mon=mon, s=list(s), bui=list(bui), den=list(den), loi=list(loi), **extra)

def xe_may():
    nau = [[-1, 0, 0]]
    # ba xe nhe, hai xe giap: hinh nhin tu tren chu du an gui (dot 2)
    banh = [(30, 20, 84, 40), (182, 20, 234, 40), (30, 163, 84, 184), (182, 20 + 143, 234, 184)]
    sung = lambda: dict(p=[[(108, 84), (134, 78), (150, 92), (222, 95), (222, 108), (150, 112), (134, 122), (108, 118)]], truc=(124, 100), kieu=0, bien=.8, mui=[(220, 101, 16)])
    nhe = dict(banh=banh, s=[[14, 128]], bui=[[24, 30], [24, 172]])
    xe_goc('bjeep', 'goc-16', 0, 78, mon=[sung()], den=[[264, 60, '#fff0c0'], [264, 142, '#fff0c0'], [22, 101, DO_]], **nhe)
    xe_goc('btrinhsat', 'goc-16', 0, 72, mon=[sung()], nhuom_=(96, 118, 100), den=[[264, 60, '#c0e8ff'], [264, 142, '#c0e8ff']], **nhe)
    gian = [dict(p=[[(58, 56), (172, 56), (172, 110), (58, 110)]], truc=(100, 84), kieu=3, bien=1, pha=0, mui=[(170, 84, 22)]), dict(p=[[(58, 119), (172, 119), (172, 173), (58, 173)]], truc=(100, 146), kieu=3, bien=1, pha=1.3, mui=[(170, 146, 22)])]
    xe_goc('btai', 'goc-16', 3, 100, mon=gian, banh=[(22, 34, 38, 66), (266, 34, 290, 66), (22, 170, 38, 204), (266, 170, 290, 204)], s=[[22, 96], [22, 134]], bui=[[26, 46], [26, 188]], den=[[272, 60, '#c0e8ff'], [272, 170, '#c0e8ff'], [30, 115, DO_]])
    nong = dict(p=[[(94, 92), (180, 92), (216, 118), (318, 118), (318, 192), (216, 192), (180, 214), (94, 214)]], truc=(152, 155), kieu=0, bien=.3, mui=[(316, 131, 22), (316, 180, 22)])
    xe_goc('bbanxich', 'goc-36', 1, 106, 40, xoa=[(312, 104, 374, 208)], mon=[nong], banh=[(24, 52, 66, 86), (256, 52, 290, 86), (24, 226, 66, 260), (256, 226, 290, 260)], s=[[30, 118], [30, 192]], bui=[[30, 60], [30, 252]], den=[[70, 155, '#ff9a2a']], loi=[[134, 66, 16, '#ff7a20'], [134, 244, 16, '#ff7a20']])
    be = lambda y0, y1, ph: dict(p=[[(124, y0), (178, y0), (236, y0 + 2), (238, y1 - 26), (186, y1), (124, y1)]] if y0 < 100 else [[(124, y0), (186, y0), (238, y0 + 26), (236, y1 - 2), (178, y1), (124, y1)]], truc=(158, (y0 + y1) / 2), kieu=0, bien=.9, pha=ph, mui=[(232, y0 + 8 if y0 < 100 else y1 - 8, 18)])
    chinh = dict(p=[[(218, 158), (336, 158), (346, 186), (336, 212), (218, 212)]], truc=(230, 185), kieu=3, bien=1, mui=[(344, 185, 30)])
    xe_goc('bbocthep', 'goc-36', 5, 122, 40, mon=[be(16, 92, 0), be(272, 352, 2.4), chinh], banh=[(208, 50, 300, 90), (24, 50, 100, 90), (208, 280, 300, 320), (24, 280, 100, 320)], s=[[30, 130], [30, 232]], bui=[[34, 66], [34, 300]], loi=[[160, 184, 34, '#ff2020'], [300, 185, 26, '#ff3030']])
    # nam xe tang than / thap rieng cua chu du an: xich cuon duoi than, thap quet va giat nong
    xe_tang('btangnhe', 1, 132, [(116, 300, 906, 320), (116, 707, 906, 727)], [[98, 360, DO_], [98, 662, DO_], [905, 400, '#fff0c0']], [[80, 470]], [[100, 320], [100, 708]])
    xe_tang('btangchu', 3, 166, [(402, 281, 850, 298), (402, 726, 850, 743)], [[60, 400, DO_], [900, 420, '#fff0c0'], [900, 604, '#fff0c0']], [[50, 450], [50, 570]], [[100, 310], [100, 714]])
    xe_tang('bphaotu', 2, 168, [(90, 260, 968, 293), (90, 732, 968, 765)], [[90, 390, DO_], [90, 630, DO_], [968, 400, '#fff0c0']], [[60, 500]], [[92, 276], [92, 748]])
    xe_tang('btenlua', 4, 180, [(86, 259, 966, 300), (86, 720, 966, 766)], [[905, 390, '#fff0c0'], [905, 640, '#fff0c0'], [90, 512, DO_]], [[50, 458], [50, 566]], [[90, 290], [90, 735]])
    xe_tang('btangnang', 5, 216, [(54, 268, 134, 346), (890, 268, 968, 346), (54, 678, 134, 756), (890, 678, 968, 756)], [[240, 215, DO_], [240, 815, DO_], [930, 400, '#fff0c0'], [930, 624, '#fff0c0']], [[45, 425], [45, 590]], [[55, 300], [55, 724]])
    tau_hoa(); phao_dai_xich()

def tau_hoa():
    """tau hoa boc thep: ba toa ghep tu than xe cua chu du an, moi toa mot thap phao rieng, khoi dau may"""
    W, H = 2760, 1024; S = Image.new('RGBA', (W, H)); rects = []; tru = []
    for j, (n, x0) in enumerate(((4, 0), (4, 930), (5, 1860))):
        a = rgba(os.path.join(G, 'xe', 'xe%d-than.webp' % n)); S.alpha_composite(im(a).crop((0, 0, 1024, 1024)), (x0 - 40 if j else 0, 0))
    a = np.array(S).astype(float); d = ImageDraw.Draw(S)
    noi = Image.new('RGBA', (W, H)); g = ImageDraw.Draw(noi)
    for x in (880, 1800):
        for y in (440, 560): g.rounded_rectangle([x, y, x + 150, y + 34], 12, fill=(58, 56, 54, 255), outline=(16, 14, 12, 255), width=6)
    noi.alpha_composite(S); a = np.array(noi).astype(float)
    rects = [(x + 86, 259, x + 870, 300) for x in (0, 890)] + [(x + 86, 720, x + 870, 766) for x in (0, 890)]
    rap(XE, 'btauhoa', 332, a, mon=[thap_(4, (512, 512), .9, pha=0), thap_(2, (1402, 512), .9, pha=2), thap_(5, (2332, 510), .95, pha=4)], net_=1.9, tam=512,
        s=[[1990, 440], [1990, 590], [1930, 512]], bui=[[100, 290], [100, 735]], den=[[2750, 420, '#fff0c0'], [2750, 600, '#fff0c0'], [60, 512, DO_], [950, 300, '#ffb020'], [950, 724, '#ffb020']], **xich_xe(a, rects))

def phao_dai_xich():
    """trum phao dai xich: than gai + thap phao hai nong trong bang thao roi cua chu du an, them hai thap con"""
    b = Image.open(os.path.join(G, 'xe', 'bang-01.webp')).convert('RGBA').crop((0, 0, 672, 440)).resize((1344, 880), Image.LANCZOS); a = np.array(b).astype(float)
    than_ = a.copy(); than_[462:] = 0; than_[:, 940:] = 0
    tp = a.copy(); tp[:470] = 0; tp[:, 830:] = 0; tp[765:] = 0
    chinh = dict(ve=(tp, (300, 622), (425, 205), .86), truc=(300, 622), kieu=0, bien=.5, nong=500, mui=[(795, 597, 60), (795, 647, 60)])
    con = [dict(ve=(tp, (300, 622), v, .34), truc=(300, 622), kieu=0, bien=1.1, pha=ph, nong=500, mui=[(795, 622, 40)]) for v, ph in (((205, 128), 1.5), ((205, 322), 3.6), ((665, 128), 5.1), ((665, 322), .4))]
    rap(XE, 'bphaoxich', 282, than_, mon=[chinh, *con], s=[[96, 190], [96, 285]], bui=[[130, 90], [130, 420]], den=[[140, 105, '#ff7a20'], [140, 395, '#ff7a20'], [880, 150, DO_], [880, 360, DO_]], loi=[[225, 90, 40, '#ff5a20'], [225, 320, 40, '#ff5a20'], [690, 190, 34, '#ff6a20'], [690, 275, 34, '#ff6a20']], **xich_xe(than_, [(200, 420, 720, 448), (200, 66, 720, 86)], den=40))

def xem_mon(id_, tro, to=3, nen=(90, 80, 110)):
    a = Image.open(os.path.join(A, tro, 'lop', id_ + '.webp')).convert('RGBA'); p = os.path.join(A, tro, 'lop', id_ + 'm.webp')
    ds = [a] + ([Image.open(p).convert('RGBA')] if 'mon' in J.get(id_, {}) else []); W = max(i.width for i in ds); H = sum(i.height for i in ds)
    S = Image.new('RGB', (W, H), nen); y = 0
    for i in ds: S.paste(i, (0, y), i); y += i.height
    return S

if __name__ == '__main__':
    may_bay(); xe_may()
    json.dump(J, open(os.path.join(N, 'xe30.json'), 'w'), separators=(',', ':'), default=lambda v: round(float(v), 2))
    gon = lambda o: json.dumps(o, separators=(', ', ': '), default=lambda v: round(float(v), 2))
    doan = '// xe30:dau (nguon/xe30.py ghi, dung sua tay)\nObject.assign(LU_ANH, ' + gon({k: v['anh'] for k, v in J.items()}) + ');\nObject.assign(LU_XE, {\n' + ''.join('  %s: %s,\n' % (k, gon({a: b for a, b in v.items() if a not in ('anh', 'len', 'tro', 'cao') and b != []})) for k, v in J.items()) + '});\n// xe30:cuoi\n'
    js = os.path.join(N, '..', '..', '..', 'g', 'luoi.js'); t = open(js, encoding='utf-8').read()
    if '// xe30:dau' in t: t = t[:t.index('// xe30:dau')] + doan + t[t.index('// xe30:cuoi\n') + 13:]
    else: m = '// Khung dang ve: khai hoa moi 2,6 giay'; t = t.replace(m, doan + m)
    open(js, 'w', encoding='utf-8').write(t)
    print('tong byte', sum(os.path.getsize(os.path.join(A, v['tro'], 'lop', k + u + '.webp')) for k, v in J.items() for u in ('', 'b', 'm', 'x') if os.path.exists(os.path.join(A, v['tro'], 'lop', k + u + '.webp'))))
