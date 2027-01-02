#!/usr/bin/env python3
# Dung khung tam boss tu anh net chu du an gui (rig: boss_net_hinh.py), CHI DEV. Chay: python3 boss_net.py lu|boss|xathan [ten...]
#   lu:     g/luoi.js (cadev/lop: boi 48, trung don 24, ha 30, bong; cadevn/lop: ban net), in so LU_ANH
#   boss:   Boss Lon (boss/dai-<ten>-{di,dau,ha}.webp ban nhe, dain-* ban net), in bang DAI_NET cua dev/bosslon.js
#   xathan: Xa Than (xathan/ va xathan/nhe/: ldphuong, phuong), ghi dev/xathan-anh.js
import os, sys, math, json
import numpy as np, cv2
from PIL import Image
from boss_lib import TAU, A, chia, chong, dom
import boss_dai as D
import boss_net_hinh as N

def vong(f, n=48, toc=1): return [f((i * toc / n) % 1, 0) for i in range(n)]

def nhuom(a, mau, k):
    q = a.copy(); q[..., :3] = a[..., :3] * (1 - k) + np.array(mau, np.float32) * a[..., 3:] / 255 * k; return q

def trung(f, mau, n, k, seed=5):
    """trung don: giat lui, xoay, loe trang roi do, vong xung kich va tia lua; cu dong rieng cua tung phan manh len theo h"""
    ra = []; R = np.random.default_rng(seed); goc = R.uniform(0, TAU, 26); vt = R.uniform(.5, 1.4, 26); cx = None
    for i in range(n):
        u = i / (n - 1); h = math.sin(math.pi * min(1, u ** .6)) * (1 - u * .35); e = math.exp(-3 * u)
        a = f((i * 2 / 48) % 1, max(h, .25 * (1 - u))); H_, W_ = a.shape[:2]
        if cx is None: ys, xs = np.nonzero(a[..., 3] > 100); cx, cy, L = float(xs.mean()), float(ys.mean()), float(xs.max() - xs.min())
        M = cv2.getRotationMatrix2D((cx, cy), 5 * e * math.sin(u * 19) + 3 * h, 1 + .05 * e * math.cos(u * 23)); M[0, 2] -= L * .04 * h; M[1, 2] += L * .012 * e * math.sin(u * 31)
        a = cv2.warpAffine(a, M, (W_, H_), flags=cv2.INTER_LINEAR)
        if i < 7: a = nhuom(a, (255, 250, 235) if i in (0, 1, 4) else (255, 60, 30), (.8, .6, .45, .3, .55, .3, .15)[i])
        if u < .8:
            v = u / .8; yy, xx = np.mgrid[0:H_, 0:W_].astype(np.float32); hx, hy = cx + L * .12, cy
            vanh = np.exp(-((np.hypot(xx - hx, yy - hy) - L * (.05 + .4 * v)) / (L * .014)) ** 2) * (1 - v) ** 1.5
            al = a[..., 3] / 255; s = (vanh * al)[..., None]; a = a.copy(); a[..., :3] = np.minimum(a[..., :3] + s * np.array(mau, np.float32), a[..., 3:])
            m = np.zeros((H_, W_, 4), np.float32)
            for g, s_ in zip(goc, vt):
                d0 = L * .34 * s_ * (1 - (1 - v) ** 2.4); d1 = d0 + L * .09 * s_ * (1 - v); c = float(1 - v * v)
                cv2.line(m, (int(hx + math.cos(g) * d0), int(hy + math.sin(g) * d0)), (int(hx + math.cos(g) * d1), int(hy + math.sin(g) * d1)), (255 * c, 225 * c, 150 * c, 255 * c), max(1, int(L * .007 * (1 - v)) + 1), cv2.LINE_AA)
            a = chong(a, m)
        ra.append(a.astype(np.float32))
    return ra

def ha(f, mau, seed=7):
    """bi ha, 30 khung: quan quai, nut sang roi vo manh, chay va tan (boss_dai.ha_)"""
    return D.ha_(f, mau, [], f(0, 0), seed)

# ---------- xuat dai ----------
def hop(ds, nguong=12, le=3):
    al = np.max([d[..., 3] for d in ds], 0) > nguong; ys, xs = np.nonzero(al)
    return max(0, xs.min() - le), max(0, ys.min() - le), min(al.shape[1], xs.max() + 1 + le), min(al.shape[0], ys.max() + 1 + le)

def cat(f, bb):
    """cat khung theo bb, bb co the vuot ra ngoai hinh"""
    x0, y0, x1, y1 = bb; o = np.zeros((y1 - y0, x1 - x0, 4), np.float32); H_, W_ = f.shape[:2]
    sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(W_, x1), min(H_, y1)
    o[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = f[sy0:sy1, sx0:sx1]; return o

def dai(tep, ds, cot, bb, w, h, tran, q0=82, bong=False, net=.35):
    """ghi dai WebP; ha chat luong cho toi khi <= tran KB"""
    S = Image.new('RGBA', (w * cot, h * math.ceil(len(ds) / cot)))
    for i, f in enumerate(ds):
        g = cat(f, bb); g = cv2.resize(g, (w, h), interpolation=cv2.INTER_AREA if w < g.shape[1] else cv2.INTER_CUBIC)
        if net and not bong: g = g + (g - cv2.GaussianBlur(g, (0, 0), .9)) * net
        g[..., 3] = np.clip(g[..., 3], 0, 255); g[..., :3] = np.clip(g[..., :3], 0, g[..., 3:])
        if bong: g = np.dstack([np.zeros((h, w, 3), np.float32), cv2.GaussianBlur(g[..., 3], (0, 0), 3)])
        g[g[..., 3] < 5] = 0
        S.paste(Image.fromarray(chia(g).round().astype(np.uint8)), (i % cot * w, i // cot * h))
    for q in range(q0, 20, -6):
        S.save(tep, 'WEBP', quality=q, alpha_quality=max(45, min(80, q + 5)), method=5)
        if os.path.getsize(tep) <= tran * 1000: break
    print('   ', os.path.relpath(tep, A), len(ds), 'khung', (w, h), 'q', q, os.path.getsize(tep) // 1000, 'KB', flush=True)

def chan(v): return max(2, int(round(v / 2)) * 2)

# ---------- g/luoi.js ----------
# hinh bong cua ban cu trong don vi LU: (rong, cao, tam x, tam y): ban moi giu dung co va tam do tren man
CU = dict(rong=(282.5, 214.4, 1.7, 1.5), quy=(131.8, 106.7, 7.5, -5.1), thuyquai=(130.5, 98.2, 10.5, -12.6), badau=(143.4, 113.3, -7.5, -12.1), lunggu=(115.0, 50.3, -6.0, 5.3), crongthan=(277.3, 162.0, 9.4, -25.6),
          ldbachtuoc=(88.6, 73.4, -4.4, 6.1), ldxetang=(86.9, 67.6, .6, 12.4))
LU_MOI = ('rong', 'quy', 'thuyquai', 'badau', 'lunggu', 'crongthan')   # dai chinh la dai boi <id>v
VONG = [(68, -57, 23), (56, 23, 23), (-64, 23, 23), (12, 19, 23), (-12, -25, 23), (76, -17, 21), (-52, -17, 19), (-100, 27, 15)]   # = LU_VONG
RIG_LU = dict(rong='haclong', ldbachtuoc='bachtuoc', ldxetang='xetang')
NET = dict(rong=720, quy=620, thuyquai=620, badau=600, lunggu=660, crongthan=720, ldbachtuoc=520, ldxetang=480)   # rong o ban net (1366x768 DPR 1: ~1 diem nguon / diem man tro len)
NHE = dict(rong=380, quy=350, thuyquai=336, badau=336, lunggu=350, crongthan=380, ldbachtuoc=300, ldxetang=300)

def boi_lao(f):
    def g(i, n):
        a = f((i * 2 / n) % 1, .15); H_, W_ = a.shape[:2]; u = math.sin(TAU * i / n)
        M = cv2.getRotationMatrix2D((W_ / 2, H_ / 2), -20 - 4 * u, 1); M2 = np.vstack([M, [0, 0, 1]])
        S = np.array([[1.08 + .05 * u, 0, -W_ / 2 * (.08 + .05 * u)], [0, .9 - .05 * u, H_ / 2 * (.1 + .05 * u)], [0, 0, 1]])
        return cv2.warpAffine(a, (S @ M2)[:2].astype(np.float32), (W_, H_))
    return [g(i, 24) for i in range(24)]

def hu_hong(v, Hr):
    """xe bi ban nang: sam lai, chay xem, lua liem va khoi den; cung luoi voi dai chinh"""
    R = np.random.default_rng(9); H_, W_ = v[0].shape[:2]; on = D.on(H_, W_, 4, W_ / 14)
    ys, xs = np.nonzero(v[0][..., 3] > 200); cho = [(xs[i], ys[i]) for i in R.choice(len(xs), 400)]; cho = [c for c in cho if c[1] < np.percentile(ys, 62)][:7]
    ra = []
    for i, a in enumerate(v):
        t = i / len(v); q = a.copy(); al = a[..., 3:] / 255
        q[..., :3] *= (.72 - .34 * np.clip((on - .52) * 5, 0, 1))[..., None]
        nut = np.exp(-((on - .52) / .018) ** 2)[..., None] * (.6 + .4 * math.sin(TAU * 3 * t)); q[..., :3] = np.minimum(q[..., :3] + nut * al * np.array([255, 120, 20], np.float32), q[..., 3:])
        for j, (x, y) in enumerate(cho):
            q = chong(q, D.khoi(H_, W_, (2 * t + j / 7) % 1, (x, y - W_ * .02), 4, (-W_ * .05, -H_ * .2), (W_ * .012, W_ * .045), mau=(46, 42, 40), a=.5, hat=j + 2)) if j % 2 == 0 else q
            for k in range(3):
                p = (t * 6 + j / 7 + k / 3) % 1; r = W_ * .022 * (1 - p * .7)
                q = np.maximum(q, dom(H_, W_, x + math.sin(TAU * (p + k / 3)) * r, y - p * W_ * .05, r, (255, 200 - 130 * p, 40), .9 * (1 - p)))
        ra.append(q.astype(np.float32))
    return ra

def lu(ten):
    Hr, f, mau = N.RIG[RIG_LU.get(ten, ten)]()
    if ten == 'ldxetang':      # xe LU quay mui sang trai
        goc = f; f = lambda t, h: goc(t, h)[:, ::-1].copy()
    v = vong(f)
    ys, xs = np.nonzero(v[0][..., 3] > 128); ow, oh, ox, oy = CU[ten]
    upp = math.sqrt(ow * oh / ((xs.max() - xs.min() + 1) * (ys.max() - ys.min() + 1))); cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
    if ten in ('crongthan', 'rong'):     # vung trung dan cua rong la chuoi vong LU_VONG (giu nguyen): giu co hinh, doi cho de than phu nhieu vong nhat
        m = v[0][..., 3] > 90; diem = np.random.default_rng(1).uniform(-1, 1, (900, 2)); diem = diem[(diem ** 2).sum(1) < 1]
        q = np.concatenate([np.array([x, y], float) + diem * r for x, y, r in VONG])
        def phu(dx, dy):
            X = ((q[:, 0] - ox - dx) / upp + cx).astype(int); Y = ((q[:, 1] - oy - dy) / upp + cy).astype(int)
            ok = (X >= 0) & (Y >= 0) & (X < m.shape[1]) & (Y < m.shape[0]); return m[Y[ok], X[ok]].sum() / len(q)
        tot = max((phu(dx, dy), dx, dy) for dx in range(-40, 41, 3) for dy in range(-40, 41, 3))
        ox += tot[1]; oy += tot[2]; print(ten, 'phu vong trung dan %.0f%%, doi' % (tot[0] * 100), tot[1:], flush=True)
    so_, nhe, net = {}, os.path.join(A, 'cadev', 'lop'), os.path.join(A, 'cadevn', 'lop')
    def ghi(duoi, ds, cot, le=0, wn=NET[ten], wl=NHE[ten], tran=(700, 1450)):
        bb = hop(ds); w0, h0 = bb[2] - bb[0], bb[3] - bb[1]
        k = wl / w0 if duoi in ('', 'n', 'v') else wl / (hv[2] - hv[0]); w = chan(w0 * k); h = chan(w * h0 / w0)
        dai(os.path.join(nhe, ten + duoi + '.webp'), ds, cot, bb, w, h, tran[0])
        kn = wn / wl * (1 if duoi in ('', 'n', 'v') else .8); wb = chan(w0 * k * max(1.65, kn)); hb = chan(wb * h / w)
        dai(os.path.join(net, ten + duoi + '.webp'), ds, cot, bb, wb, hb, tran[1])
        so_[ten + duoi] = [len(ds), cot, round((bb[0] - le - cx) * upp + ox, 2), round((bb[1] - le - cy) * upp + oy, 2), round(w0 * upp, 2), round(h0 * upp, 2)]
    hv = hop(v)
    ghi('v' if ten in LU_MOI else '', v, 8)
    dai(os.path.join(nhe, ten + 'b.webp'), v, 8, hv, 100, chan(100 * (hv[3] - hv[1]) / (hv[2] - hv[0])), 120, bong=True)
    if ten == 'ldxetang':
        bb = hv; hh = hu_hong(v, Hr); w = NHE[ten]; h = chan(w * (bb[3] - bb[1]) / (bb[2] - bb[0]))
        # trung don: cung luoi, cung o voi dai chinh
        dai(os.path.join(nhe, ten + 'h.webp'), hh, 8, bb, w, h, 700); wb = chan(w * 1.65); dai(os.path.join(net, ten + 'h.webp'), hh, 8, bb, wb, chan(wb * h / w), 1450); so_[ten + 'h'] = so_[ten]
    else:
        ghi('h', trung(f, mau, 24, upp), 6)
    if ten == 'ldbachtuoc': ghi('n', boi_lao(f), 6)
    ghi('z', ha(f, mau), 6, le=D.LE_HA)
    print('SO', ', '.join('%s: [%s]' % (k, ', '.join(map(str, x))) for k, x in so_.items()), flush=True)
    return so_

# ---------- Boss Lon ----------
# khung ve "D" = khung cu cua boss (ti le cao/rong cua luoi cu, vung trung tinh theo D): hinh moi vua trong D
TI = dict(rongbien=705 / 1213, bachtuoc=786 / 940, phuong=897 / 803, xetang=620 / 772)
RONG_NET = dict(rongbien=600, rong=720, bachtuoc=600, phuong=520, xetang=520); RONG_NHE = dict(rongbien=340, rong=380, bachtuoc=312, phuong=300, xetang=320)

def boss(ten):
    Hr, f, mau = N.RIG[dict(phuong='phuonglua', rongbien='haclong').get(ten, ten)]()
    if ten != 'bachtuoc':      # dai Boss Lon quay mat sang trai
        goc = f; f = lambda t, h: goc(t, h)[:, ::-1].copy()
    di = vong(f)
    ys, xs = np.nonzero(di[0][..., 3] > 128); bw, bh = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1; cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
    Dw = max(bw / .84, bh / .92 / TI[ten])
    bang = {}; ho = dict(di=(di, 8, 0), dau=(trung(f, mau, 20, 1), 5, 0), ha=(ha(f, mau), 6, D.LE_HA))
    for k, (ds, cot, le) in ho.items():
        bb = hop(ds); w0, h0 = bb[2] - bb[0], bb[3] - bb[1]; rs = w0 / Dw
        lx, ly = ((bb[0] + bb[2]) / 2 - le - cx) / Dw, ((bb[1] + bb[3]) / 2 - le - cy) / Dw
        for duoi, W_, tran, q in (('', RONG_NHE[ten], dict(di=560, dau=240, ha=300)[k], 70), ('n', RONG_NET[ten] * (1 if k == 'di' else .72), 1500, 82)):
            w = chan(W_ * rs); h = chan(w * h0 / w0)
            dai(os.path.join(A, 'boss', f'dai{duoi}-{ten}-{k}.webp'), ds, cot, bb, w, h, tran, q)
            bang.setdefault(duoi, {})[k] = [cot, len(ds), w, h, round(float(rs), 4), round(float(lx), 4), round(float(ly), 4)]
    print('BOSS', ten, json.dumps(bang, separators=(', ', ': ')), 'ti', round(TI[ten], 4), flush=True)

# ---------- Xa Than ----------
def xathan(ten):
    """ldphuong: hinh Phuong hoang lua; phuong: Phuong Hoang Chua. Quay mat sang trai. O giu ti le va phan chiem de vung trung khong doi"""
    Hr, f0, mau = N.RIG['phuonglua' if ten == 'ldphuong' else 'phuongchua']()
    f = lambda t, h: f0(t, h)[:, ::-1].copy()
    bay = vong(f, 72); don = trung(f, mau, 35, 1); roi = ha(f, mau, 11)
    roi = [cv2.copyMakeBorder(a, 0, 0, 0, 0, cv2.BORDER_CONSTANT) for a in roi]
    ys, xs = np.nonzero(bay[0][..., 3] > 128); bw, bh = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1; cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
    # o goc (don vi cu): ldphuong 276x311 (hinh cu 217x254), phuong 310x340 (hinh cu 192x302): giu dien tich hinh tren man
    cw, ch, dt, phong_, cao_goc = (276, 311, 217 * 254, 1.4, 1) if ten == 'ldphuong' else (310, 340, 192 * 302, 1.5, 1)
    k = math.sqrt(dt / (bw * bh)); k = min(k, cw * .96 / bw)            # don vi o / diem lam viec
    # canh vo khong duoc cham mep o: noi rong o quanh tam (giu co tren man), may ve nhan lai he so nay (XATHAN_LE)
    X = [np.nonzero((z[..., 3] > 128).any(0))[0] for z in bay + don]; x0, x1 = min(v[0] for v in X), max(v[-1] for v in X) + 1
    m = round(max(1.0, 2.03 * max(cx - x0, x1 - cx) / (cw / k)), 3)
    Dw, Dh = cw / k * m, ch / k * m; ow, oh = round(cw * phong_ * m), round(ch * phong_ * m)
    for duoi, ds, cot, le in (('', bay, 9, 0), ('h', don, 7, 0), ('x', roi, 6, D.LE_HA)):
        # moi dai cung mot o, cung tam (may ve dung o cua tung dai vao cung mot khung w x h)
        bb = (int(round(cx + le - Dw / 2)), int(round(cy + le - Dh / 2)), int(round(cx + le + Dw / 2)), int(round(cy + le + Dh / 2)))
        for thu, w, h, tran in (('', ow, oh, 1450), ('nhe', round(ow * .65), round(oh * .65), 700)):
            dai(os.path.join(A, 'xathan', thu, f'{ten}{duoi}.webp'), ds, cot, bb, w, h, tran)
    bang = os.path.join(A, '..', '..', 'dev', 'xathan-anh.js'); s = open(bang).read(); s, _, le = s.partition('window.XATHAN_LE = '); d = json.loads(s[s.index('= {') + 2:s.rindex(';')])
    le = json.loads(le.strip().rstrip(';')) if le else {}; le[ten] = m
    fx, fy = ((.9, .7) if ten == 'ldphuong' else (round(.53 * 285 / 310, 3), .62))
    d.update({ten: [9, 72, 45, ow, oh, fx, fy], ten + 'h': [7, 35, 45, ow, oh], ten + 'x': [6, 30, 30 if ten == 'ldphuong' else 45, ow, oh]})
    open(bang, 'w').write(s[:s.index('= {') + 2] + json.dumps(d, separators=(',', ':')) + ';\nwindow.XATHAN_LE = ' + json.dumps(le, separators=(',', ':')) + ';\n')
    print('XATHAN', ten, d[ten], 'le', m, flush=True)

if __name__ == '__main__':
    viec, ds = sys.argv[1], sys.argv[2:]
    for t in ds or dict(lu=list(CU), boss=list(TI), xathan=['ldphuong', 'phuong'])[viec]: dict(lu=lu, boss=boss, xathan=xathan)[viec](t)
