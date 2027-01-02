# Luoi v3 cho 6 boss sinh vat tu hinh moi cua chu du an (nguon/v3-<ten>.webp, 1344x756, nen hong, quay trai): bangphuong, rongbien, huyenquy,
# cocvang, hoanglong, longden. Thay luoi cu, giu khoa. Chuyen dong o dev/boss-v3-sv.js (ten khop phai trung).
# Chay: python3 boss_luoi_v3_sv.py [ten...]   (RA=<thu muc> de ghi noi khac, SOI=<thu muc> de xuat hinh tach nen soi)
import os, sys, json, base64
import cv2, numpy as np
from PIL import Image

G = os.path.dirname(os.path.abspath(__file__))
RA = os.environ.get('RA', os.path.join(os.path.dirname(G), 'boss'))
TEN = ['bangphuong', 'rongbien', 'huyenquy', 'cocvang', 'hoanglong', 'longden']

# ===== Tach nen =====
def doc(ten): return np.array(Image.open(os.path.join(G, f'v3-{ten}.webp')).convert('RGB')).astype(np.float32)
def sao_mo():
    """do phu cua dau sao mo (trang ban trong suot, cung cho tren ca 6 hinh): do tren hinh co nen hong tron quanh sao"""
    o = doc('huyenquy')[578:699, 1164:1285, 1]; s = np.clip((o - np.median(o)) / (255 - np.median(o)), 0, .5)
    s[s < .02] = 0; return s[..., None]
def tach_nen(ten):
    q = doc(ten); s = sao_mo(); o = q[578:699, 1164:1285]; q[578:699, 1164:1285] = np.clip((o - s * 255) / (1 - s), 0, 255)
    nen = np.median(np.concatenate([q[:12].reshape(-1, 3), q[-12:].reshape(-1, 3)]), 0).astype(np.float32)
    d = np.linalg.norm(q - nen, axis=2)
    am = np.minimum(q[..., 0], q[..., 2]) - q[..., 1]                        # do "hong" cua diem anh
    # loi chac: xa mau nen, khong am hong qua; mep: tinh do phu theo mau loi gan nhat
    loi = cv2.erode(((d > 110) & (am < 150)).astype(np.uint8), np.ones((3, 3), np.uint8))
    _, nh = cv2.distanceTransformWithLabels(1 - loi, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(loi > 0); bang = np.zeros((nh.max() + 1, 3), np.float32); bang[nh[ys, xs]] = q[ys, xs]; F = bang[nh]
    xa = cv2.distanceTransform(1 - loi, cv2.DIST_L2, 5)
    v = F - nen; a_mau = np.clip(((q - nen) * v).sum(2) / np.maximum((v * v).sum(2), 1), 0, 1)
    a_khoa = np.clip(1 - (am - 20) / (min(nen[0], nen[2]) - nen[1] - 40), 0, 1)   # khoa mau: cho net manh (rau, dau long) xa loi
    a = np.where(xa <= 4, a_mau, a_khoa); a = np.where(d < 22, 0, a); a = np.where(loi > 0, 1, a); a[a < .06] = 0
    # ben trong than co mau tim/hong (vay, mang): khong duc lo, chi vung noi voi nen that moi duoc trong
    nen_that = (d < 40).astype(np.uint8); n, lb, tk, _ = cv2.connectedComponentsWithStats(nen_that, 4); that = np.isin(lb, [i for i in range(1, n) if tk[i, 4] > 12])
    gan_nen = cv2.distanceTransform((~that).astype(np.uint8), cv2.DIST_L2, 5) <= 6
    a = np.where(gan_nen, a, 1.0).astype(np.float32)
    if ten == 'bangphuong': a = np.minimum(a, np.where(am > 30, a_khoa, 1)).astype(np.float32); a[a < .06] = 0  # khe long bang con am nen
    mau = np.clip((q - (1 - a[..., None]) * nen) / np.maximum(a, .18)[..., None], 0, 255)
    mau = np.where((a[..., None] < .45) & (xa[..., None] <= 5), F, mau)       # diem qua trong: lay mau loi, khong de nhieu
    # khu am hong o mep (7 px tinh tu nen): keo do va lam ve gan kenh luc
    mep = np.clip((8 - cv2.distanceTransform((~that).astype(np.uint8), cv2.DIST_L2, 5)) / 3, 0, 1)
    r, g, b = mau[..., 0].copy(), mau[..., 1].copy(), mau[..., 2].copy(); du = np.clip(np.minimum(r, b) - g - 6, 0, None) * mep
    if ten != 'longden': du = np.maximum(du, np.clip(np.minimum(r, b) - g - (6 if ten != 'cocvang' else 60), 0, None))  # ke ca khe hep sau trong than
    mau[..., 0] = r - du; mau[..., 2] = b - du
    if ten in ('bangphuong', 'rongbien', 'huyenquy', 'cocvang', 'hoanglong', 'kimlong'):  # hinh khong co mau tim that: mep khong duoc am hong chut nao
        mau[..., 2] = np.where(mep > .5, np.minimum(mau[..., 2], np.maximum(mau[..., 1] * 1.04, mau[..., 2] - np.clip(mau[..., 0] - mau[..., 1], 0, None))), mau[..., 2])
    if ten == 'bangphuong':  # long bang la mau luc lam: do khong bao gio vuot luc, mep cang ha them de khong am tim
        mau[..., 0] = np.minimum(mau[..., 0], mau[..., 1] * (1 - .14 * mep))
        mau[..., 2] = np.minimum(mau[..., 2], mau[..., 1] * (1 - mep) + np.minimum(mau[..., 2], mau[..., 1] * 1.16 + 6) * mep + (mau[..., 2]) * (1 - mep))
    if ten == 'bangphuong': mau[..., 2] = np.minimum(mau[..., 2], mau[..., 1] * 1.3 + 14)
    if ten == 'longden': a = np.where(am > 125, np.minimum(a, a_khoa), a)  # khe ho giua hai vay con sot nen
    n, lb, tk, _ = cv2.connectedComponentsWithStats((a > .08).astype(np.uint8)); a = a * np.isin(lb, [i for i in range(1, n) if tk[i, 4] > 80])
    return np.dstack([mau, a * 255]).astype(np.float32)

# ===== Luoi =====
import boss_luoi as L
from boss_luoi_goc import Chi, muot
from boss_lib import duong, gan

def xuat(ten, lop, chat=86, buoc=17, tran=4.7e6):
    """nhu boss_luoi.xuat nhung: cat sat con vat (le 24 px), khop co them duong xuong (phep D cua boss-gl.js), o luoi min hon.
    lop: [(ten, hinh, [(khop, tam, trong so | so[, duong xuong])])] theo thu tu ve; toa do tren hinh goc 1344x756"""
    os.makedirs(RA, exist_ok=True); H, W = lop[0][1].shape[:2]
    gop = np.max(np.stack([l[1][..., 3] for l in lop]), 0); ys, xs = np.where(gop > 20); x0, y0 = xs.min() - 24, ys.min() - 24; W2, H2 = xs.max() + 25 - x0, ys.max() + 25 - y0
    def cat(q):
        r = np.zeros((H2, W2) + q.shape[2:], np.float32); ax, ay, bx, by = max(0, x0), max(0, y0), min(W, x0 + W2), min(H, y0 + H2); r[ay - y0:by - y0, ax - x0:bx - x0] = q[ay:by, ax:bx]; return r
    doi = lambda p: [round(float(p[0] - x0), 1), round(float(p[1] - y0), 1)]
    lop = [(t, cat(im), [(k[0], doi(k[1]), k[2] if np.isscalar(k[2]) else cat(k[2].astype(np.float32)), *[[doi(p) for p in c] for c in k[3:]]) for k in kh]) for t, im, kh in lop]
    hop = []
    for _, im, _ in lop:
        ys, xs = np.where(im[..., 3] > 8); hop.append((max(0, xs.min() - 4), max(0, ys.min() - 4), min(W2, xs.max() + 5), min(H2, ys.max() + 5)))
    # xep cac lop vao mot tam, lop cao truoc
    thu = sorted(range(len(lop)), key=lambda i: -(hop[i][3] - hop[i][1])); rong = max(1500, max(c - a for a, _, c, _ in hop)); x = y = hang = 0; cho = [None] * len(lop); rmax = 0
    for i in thu:
        a, b, c, d = hop[i]
        if x and x + c - a > rong: x = 0; y += hang + 4; hang = 0
        cho[i] = (x, y); hang = max(hang, d - b); rmax = max(rmax, x + c - a); x += c - a + 4
    T = np.zeros((int(y + hang), int(rmax), 4), np.float32); ra = dict(ten=ten, w=int(W2), h=int(H2), lop=[])
    for (ten_l, im, khop), (a, b, c, d), (x, y) in zip(lop, hop, cho):
        T[y:y + d - b, x:x + c - a] = im[b:d, a:c]
        nx, ny = max(1, round((c - a) / buoc)), max(1, round((d - b) / buoc)); X, Y = np.linspace(a, c, nx + 1), np.linspace(b, d, ny + 1)
        co = cv2.dilate((im[..., 3] > 6).astype(np.uint8), np.ones((5, 5), np.uint8)); so = -np.ones((ny + 1, nx + 1), int); dinh = []; tg = []
        for j in range(ny):
            for i in range(nx):
                if not co[int(Y[j]):int(Y[j + 1]) + 1, int(X[i]):int(X[i + 1]) + 1].any(): continue
                for v, u in ((j, i), (j, i + 1), (j + 1, i), (j + 1, i + 1)):
                    if so[v, u] < 0: so[v, u] = len(dinh); dinh.append((X[u], Y[v]))
                tg += [so[j, i], so[j, i + 1], so[j + 1, i], so[j, i + 1], so[j + 1, i + 1], so[j + 1, i]]
        D = np.array(dinh); ix, iy = D[:, 0].clip(0, W2 - 1).astype(int), D[:, 1].clip(0, H2 - 1).astype(int); K = []
        for k, tam, m, *xuong in khop:
            w = np.full(len(D), m * 255.) if np.isscalar(m) else m[iy, ix] * 255; chon = np.where(w > 1.5)[0]
            if len(chon): K.append(dict(k=k, tam=tam, i=base64.b64encode(chon.astype('<u2').tobytes()).decode(), w=base64.b64encode(w[chon].round().clip(0, 255).astype(np.uint8).tobytes()).decode(), **(dict(c=xuong[0]) if xuong else {})))
        ra['lop'].append(dict(ten=ten_l, lech=[int(x - a), int(y - b)], d=base64.b64encode((D.clip(0) * 8).round().astype('<u2').tobytes()).decode(), t=base64.b64encode(np.array(tg, '<u2').tobytes()).decode(), khop=K))
    nd = sum(len(base64.b64decode(l['d'])) // 4 for l in ra['lop']); assert nd < 65535
    ra['tw'], ra['th'] = T.shape[1], T.shape[0]
    anh = Image.fromarray(T.clip(0, 255).round().astype(np.uint8)); k = min(1, (tran / (anh.width * anh.height * 4)) ** .5)
    if k < 1: anh = anh.convert('RGBa').resize((int(anh.width * k), int(anh.height * k)), Image.LANCZOS).convert('RGBA')  # uv tinh theo ti le tw, th nen giu nguyen json
    anh.save(f'{RA}/luoi-{ten}.webp', quality=chat, method=6, alpha_quality=92); json.dump(ra, open(f'{RA}/luoi-{ten}.json', 'w'), separators=(',', ':'))
    # anh tinh du phong: ghep cac lop, canh dai 420
    t = np.zeros((H2, W2, 4), np.float32)
    for _, im, _ in lop:
        a = im[..., 3:] / 255; t[..., :3] = im[..., :3] * a + t[..., :3] * (1 - a); t[..., 3:] = a * 255 + t[..., 3:] * (1 - a)
    t[..., :3] /= np.maximum(t[..., 3:] / 255, 1e-3); q = Image.fromarray(t.clip(0, 255).astype(np.uint8)).convert('RGBa'); k2 = 420 / max(q.size)
    q.resize((round(q.width * k2), round(q.height * k2)), Image.LANCZOS).convert('RGBA').save(f'{RA}/tinh-{ten}.webp', quality=86, method=6, alpha_quality=90)
    print(f"{ten}: lech ({x0},{y0}) co {W2}x{H2}, tam {anh.width}x{anh.height} = {anh.width * anh.height * 4 / 1e6:.1f} MB, webp {os.path.getsize(f'{RA}/luoi-{ten}.webp') // 1024} KB, json {os.path.getsize(f'{RA}/luoi-{ten}.json') // 1024} KB, {nd} dinh, {len(lop)} lop")

class Hinh:
    """mot con: im la lop than con lai; cat() boc dan tung bo phan ra lop rieng"""
    def __init__(s, ten):
        s.im = tach_nen(ten); s.goc = s.im.copy(); s.h, s.w = s.im.shape[:2]; s.yy, s.xx = np.mgrid[0:s.h, 0:s.w].astype(np.float32)
    def M(s, ds, mo=0): return L.mem(s.h, s.w, ds, mo)
    def r(s, p): return np.hypot(s.xx - p[0], s.yy - p[1])
    def dia(s, p, r1, r2): return muot((r2 - s.r(p)) / max(1, r2 - r1)).astype(np.float32)          # dia mem: 1 trong r1, 0 ngoai r2
    def bau(s, x, y, rx, ry): return muot((1.15 - np.hypot((s.xx - x) / rx, (s.yy - y) / ry)) / .45).astype(np.float32)
    def doc_(s, a, b, x=False): return muot(((s.xx if x else s.yy) - a) / (b - a)).astype(np.float32)  # doc 0..1 tu a toi b
    def cat(s, ds, duoi=None, giu=None, mo=.8, toi=.82, them=None):
        """boc da giac ds thanh lop rieng. duoi: phan than khuat duoi manh (va bang inpaint, toi di); giu: (tam, r) goc khop than giu nguyen ban goc;
        them: phan manh khuat sau cac bo phan gan hon (manh duoc ve them vao do). Mep giap than chong 2 px de khong ho khe"""
        truoc = s.im; a0 = truoc[..., 3]; m = s.M(ds, mo); manh = truoc.copy(); manh[..., 3] *= m
        con = ((a0 > 128) & (m < .5)).astype(np.uint8); gan_than = cv2.distanceTransform(1 - con, cv2.DIST_L2, 5) <= 2.5
        bo = np.where(gan_than, m * .0, m)
        if giu is not None: bo = bo * (1 - s.dia(giu[0], giu[1] * .7, giu[1]))
        day = s.M(duoi, 1.2) if duoi is not None else np.zeros_like(a0)
        than = truoc.copy(); than[..., 3] = a0 * (1 - bo * (1 - day))
        va = (bo > .02) & (day > .02)
        if va.any():
            che = cv2.dilate(((m > .05) | (a0 < 230)).astype(np.uint8), np.ones((5, 5), np.uint8))
            rgb = cv2.inpaint(truoc[..., :3].clip(0, 255).astype(np.uint8), che, 6, cv2.INPAINT_TELEA).astype(np.float32) * toi
            k = (bo * day)[..., None]; than[..., :3] = than[..., :3] * (1 - k) + rgb * k
        if them is not None:
            t = s.M(them, 1.5) * muot((a0 - 150) / 80) * (manh[..., 3] < 128)
            rgb = cv2.inpaint(truoc[..., :3].clip(0, 255).astype(np.uint8), (manh[..., 3] < 200).astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32) * .8
            g = (t > manh[..., 3] / 255); manh[..., :3] = np.where(g[..., None], rgb, manh[..., :3]); manh[..., 3] = np.maximum(manh[..., 3], t * 255)
        # soi manh con sot ben mep manh da boc (dai hep < 11 px): bo
        mo_ = cv2.morphologyEx((than[..., 3] > 60).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(2, (11, 11)))
        vun = (cv2.dilate((m > .5).astype(np.uint8), np.ones((15, 15), np.uint8)) > 0) & (cv2.dilate(mo_, np.ones((5, 5), np.uint8)) == 0)
        than[..., 3] = np.where(vun, 0, than[..., 3])
        s.im = than.astype(np.float32); return manh.astype(np.float32)
    def sach(s, q, nho=120):
        """bo vun roi trong mot lop"""
        n, nh, tk, _ = cv2.connectedComponentsWithStats((q[..., 3] > 16).astype(np.uint8)); q = q.copy(); q[..., 3] *= cv2.dilate(np.isin(nh, [i for i in range(1, n) if tk[i, 4] > nho]).astype(np.uint8), np.ones((3, 3), np.uint8)); return q
    def dai(s, ten, ds, mo=None, mu=1.):
        """khop D: trong so = vi tri doc duong xuong ds (0 goc, 1 ngon)"""
        C, _ = duong(ds, 64); S, _, _d = gan(C, s.h, s.w); w = (S / 63).astype(np.float32) ** mu
        return (ten, C[0], np.maximum(w, .004) if mo is None else np.maximum(w * mo, 0).astype(np.float32), C[np.linspace(0, 63, 22).round().astype(int)])
    def rau(s, ds, r):
        """net manh (rau, tua): boc rieng theo duong xuong ban kinh r, than va lai bang inpaint nho"""
        c = Chi(s.h, s.w, 'x', ds, r, 3); m = cv2.GaussianBlur(((c.d < 1) & (c.s > .004)).astype(np.float32), (0, 0), .7)
        q = s.im.copy(); q[..., 3] *= m
        lo = cv2.dilate((m > .3).astype(np.uint8), np.ones((3, 3), np.uint8)); hep = cv2.morphologyEx(((s.im[..., 3] > 200) & (lo == 0)).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(2, (int(r if np.isscalar(r) else max(r)) * 2 + 9,) * 2))
        rgb = cv2.inpaint(s.im[..., :3].clip(0, 255).astype(np.uint8), cv2.dilate(((lo > 0) | (s.im[..., 3] < 200)).astype(np.uint8), np.ones((3, 3), np.uint8)), 5, cv2.INPAINT_TELEA).astype(np.float32)
        than = s.im.copy(); tr = (lo > 0) & (hep > 0); than[..., :3] = np.where(tr[..., None], rgb, than[..., :3]); than[..., 3] = np.where((lo > 0) & (hep == 0), than[..., 3] * (1 - m), than[..., 3]); s.im = than.astype(np.float32); return q

def so(v): return np.asarray(v, np.float32)

def bangphuong():
    """cung dang Kim Phuong (bay ngang): canh xa, canh gan, co + dau + mo + mao, hai chan vuot, nam long duoi cong"""
    k = Hinh('bangphuong'); M = k.M
    than_dg = [(430, 390), (500, 372), (545, 378), (590, 380), (640, 420), (700, 470), (760, 490), (735, 540), (700, 555), (670, 580), (600, 595), (545, 590), (500, 555), (440, 515), (420, 450)]
    gan_ = k.cat([(548, 447), (528, 425), (545, 392), (590, 362), (628, 332), (650, 285), (655, 235), (700, 205), (745, 170), (800, 155), (860, 108), (975, 20), (990, 40), (960, 95), (1085, 30), (1060, 105), (1115, 118), (1060, 165), (1075, 210), (1000, 240), (1025, 262),
                  (955, 295), (960, 335), (900, 335), (880, 355), (850, 395), (815, 400), (810, 445), (770, 440), (755, 468), (700, 478), (655, 470), (600, 460)], duoi=than_dg, giu=((570, 425), 55))
    xa = k.cat([(215, 95), (255, 48), (305, 75), (350, 105), (392, 140), (430, 180), (495, 245), (535, 290), (590, 360), (570, 375), (540, 372), (500, 378), (455, 378), (430, 350), (400, 325), (355, 295), (300, 248), (255, 190)], duoi=[(455, 372), (500, 378), (580, 372), (560, 420), (470, 420)], giu=((505, 380), 34))
    chan_g = k.cat([(590, 598), (675, 590), (672, 618), (645, 622), (635, 640), (642, 680), (625, 682), (615, 665), (615, 712), (590, 720), (575, 700), (552, 705), (550, 665), (570, 645), (600, 625)], duoi=than_dg, giu=((628, 598), 46))
    chan_x = k.cat([(520, 585), (585, 585), (575, 605), (550, 612), (535, 628), (545, 660), (520, 650), (505, 655), (500, 680), (462, 680), (462, 640), (490, 610), (520, 600)], duoi=than_dg, giu=((552, 588), 44))
    # nam chiec long duoi: moi chiec mot lop, mot dai lien tuc
    goc = [('da', [(715, 500), (780, 505), (850, 500), (900, 470), (965, 430)], [20, 24, 24, 20, 8]),
           ('db', [(715, 515), (790, 530), (870, 535), (950, 505), (1030, 465), (1090, 445), (1165, 452)], [22, 28, 30, 34, 38, 40, 14]),
           ('dc', [(705, 535), (790, 555), (880, 575), (980, 560), (1070, 545), (1140, 560), (1230, 595)], [24, 30, 32, 32, 45, 50, 14]),
           ('dd', [(695, 555), (760, 585), (850, 625), (950, 640), (1030, 640), (1090, 665), (1160, 720)], [22, 28, 30, 38, 45, 48, 14]),
           ('de', [(675, 570), (720, 605), (780, 640), (850, 660), (900, 690), (948, 720)], [18, 24, 28, 30, 34, 10])]
    vung = (k.doc_(665, 690, True) * k.doc_(462, 478) + k.doc_(790, 805, True) * k.doc_(405, 420)).clip(0, 1) * (1 - M(than_dg, .6)) * (1 - M([(590, 360), (780, 380), (790, 470), (700, 485), (640, 470)], 1))
    duoi = k.im.copy(); duoi[..., 3] *= vung; than = k.im.copy(); than[..., 3] *= 1 - vung
    chi = [Chi(k.h, k.w, t, ds, r, 5) for t, ds, r in goc]; gn = np.stack([c.d for c in chi]).argmin(0)
    chung = [('than', (560, 470), 1.)]; lop_duoi = []
    for i, ((t, ds, r), c) in enumerate(zip(goc, chi)):
        q = duoi.copy(); m = (gn == i).astype(np.float32); q[..., 3] *= np.maximum(m, cv2.GaussianBlur(m, (0, 0), .8))
        # phan goc khuat duoi than: dai hep quanh song long de khi uon khong ho
        goc_ = than[..., 3] * M(than_dg, 1) * muot((.55 - c.d) / .2) * muot((k.xx - 650) / 30) * muot((.18 - c.s) / .1)
        giu = goc_ > q[..., 3]; q[..., :3] = np.where(giu[..., None], than[..., :3], q[..., :3]); q[..., 3] = np.maximum(q[..., 3], goc_)
        lop_duoi.append((t, k.sach(q, 200), [k.dai(t, ds)] + chung))
    co = (1 - k.doc_(430, 540, True)) * muot(1 - (k.yy - 530) / 35) * k.doc_(310, 335); co = so(co * (1 - M([(440, 300), (620, 300), (620, 400), (470, 415), (440, 380)], 8)))
    dau = so((1 - k.doc_(395, 465, True)) * M([(285, 305), (440, 310), (470, 400), (450, 470), (390, 500), (285, 500)], 7))
    k_than = [('mao', (405, 405), M([(300, 305), (430, 310), (440, 385), (370, 395), (330, 390)], 7)), ('ham', (355, 452), M([(298, 456), (325, 452), (358, 455), (352, 470), (318, 478), (303, 492), (295, 480)], 3)),
              ('dau', (440, 445), dau), ('co', (510, 470), co), ('nguc', (540, 500), k.bau(545, 505, 75, 65)), ('lung', (660, 510), k.bau(670, 500, 90, 60))] + chung
    chan = lambda t, hong, co_: [(t + 'v', co_, so(muot((k.r(hong) - np.hypot(co_[0] - hong[0], co_[1] - hong[1]) + 16) / 30))), (t, hong, k.doc_(hong[1] + 4, hong[1] + 40))] + chung
    # canh: mot dai cong (phep D) theo song canh: quay ca mang nen khong bao gio dep thanh soi; them phep co nhe quanh vai
    canh = lambda t, xuong: [k.dai(t, xuong), (t + 'c', xuong[0], 1.)] + chung
    xuat('bangphuong', [('xa', k.sach(xa, 300), canh('x', [(505, 390), (450, 325), (385, 245), (325, 165), (250, 60)]))] + lop_duoi + [('c2', chan_x, chan('m', (552, 588), (520, 630))), ('than', k.sach(than, 2500), k_than), ('c1', chan_g, chan('n', (636, 598), (598, 655))),
                        ('gan', k.sach(gan_, 300), canh('g', [(570, 430), (640, 345), (735, 270), (880, 190), (1070, 95)]))])

def _rong_chan(k, t, ds, hong, co_, duoi):
    q = k.cat(ds, duoi=duoi, giu=(hong, 52))
    d = np.hypot(co_[0] - hong[0], co_[1] - hong[1])
    return q, [(t + 'v', co_, so(muot((k.r(hong) - d + 26) / 44))), (t, hong, so(muot((k.r(hong) - 14) / 70)))]

def rongbien():
    k = Hinh('rongbien'); M = k.M
    rau1 = k.rau([(176, 250), (215, 252), (250, 280), (290, 310), (335, 320), (390, 296), (440, 240), (480, 215), (515, 213), (546, 230)], 6)
    rau2 = k.rau([(168, 268), (152, 282), (156, 300), (175, 310), (193, 308)], 7)
    # ham duoi
    ham = k.cat([(165, 320), (182, 315), (210, 310), (245, 285), (262, 268), (275, 290), (262, 325), (240, 355), (238, 385), (210, 398), (182, 380), (170, 345)], duoi=[(240, 270), (280, 280), (265, 330), (245, 350), (235, 300)])
    # chan: gan truoc, xa truoc, gan sau, xa sau
    than_ = [(300, 420), (420, 440), (520, 480), (500, 560), (380, 560), (300, 500)]
    c1, k1 = _rong_chan(k, 'a', [(420, 492), (475, 498), (512, 515), (530, 535), (585, 510), (578, 590), (515, 605), (470, 625), (440, 655), (436, 705), (405, 715), (360, 712), (328, 672), (338, 635), (385, 615), (425, 590), (455, 550), (448, 520)], (470, 505), (425, 625), than_)
    c2, k2 = _rong_chan(k, 'b', [(300, 492), (335, 530), (352, 565), (300, 578), (262, 590), (260, 610), (255, 640), (215, 652), (180, 660), (150, 648), (148, 598), (185, 575), (230, 550), (268, 525), (285, 500)], (320, 515), (230, 580), than_)
    c3, k3 = _rong_chan(k, 'c', [(792, 462), (830, 440), (872, 452), (915, 475), (920, 505), (942, 545), (970, 570), (950, 604), (900, 602), (885, 560), (872, 520), (850, 500), (815, 492)], (820, 440), (900, 505), [(760, 370), (860, 380), (880, 465), (790, 470)])
    c4, k4 = _rong_chan(k, 'd', [(690, 398), (725, 392), (722, 440), (750, 455), (795, 465), (792, 520), (795, 545), (790, 590), (755, 590), (730, 560), (738, 525), (752, 500), (720, 485), (690, 470), (682, 440)], (715, 400), (765, 500), [(680, 360), (760, 370), (760, 420), (700, 420)])
    song = so(k.doc_(330, 640, True))                                     # song than: nguc dung vung, cang ve sau cang uon
    duoi_ = k.dai('duoi', [(830, 400), (900, 425), (970, 400), (1030, 345), (1090, 305), (1170, 290), (1260, 265)], mo=k.doc_(850, 880, True), mu=1.) 
    duoi_ = (duoi_[0], duoi_[1], so(np.clip((duoi_[2]) , 0, 1) * k.doc_(830, 870, True)), duoi_[3])
    chung = [('song', (600, 380), song), ('than', (420, 430), 1.)]
    dau = so((1 - k.doc_(340, 470, True)) * (1 - k.doc_(340, 430)) + (1 - k.doc_(290, 340, True)) * k.doc_(340, 380) * (1 - k.doc_(400, 440)))
    dau = so(np.clip(dau, 0, 1)); co = so((1 - k.doc_(380, 560, True)) * (1 - k.doc_(420, 540)))
    k_dau = [('dau', (385, 270), dau), ('co', (380, 460), co)] + chung
    k_than = [('bom', (370, 230), M([(290, 60), (480, 60), (510, 340), (440, 400), (420, 280), (300, 190)], 10)), ('vaylung', (640, 300), M([(460, 370), (520, 300), (580, 220), (700, 190), (800, 250), (860, 360), (780, 320), (690, 268), (600, 290), (520, 370)], 9)),
              ('quat', (1060, 320), M([(1040, 240), (1210, 200), (1290, 245), (1250, 360), (1150, 390), (1090, 345)], 14)), ('nguc', (400, 470), k.bau(390, 470, 90, 85)), duoi_] + k_dau
    ham_k = [('ham', (262, 282), 1.)] + k_dau
    xuat('rongbien', [('d', c4, k4 + chung), ('b', c2, k2 + chung), ('ham', ham, ham_k), ('than', k.sach(k.im, 2500), k_than), ('c', c3, k3 + chung), ('a', c1, k1 + chung),
                      ('rau2', rau2, [k.dai('r2', [(168, 268), (152, 282), (156, 300), (175, 310), (193, 308)])] + k_dau), ('rau1', rau1, [k.dai('r1', [(176, 250), (215, 252), (250, 280), (290, 310), (335, 320), (390, 296), (440, 240), (480, 215), (515, 213), (546, 230)])] + k_dau)])

def hoanglong():
    k = Hinh('hoanglong'); M = k.M
    rau1 = k.rau([(245, 302), (300, 325), (345, 352), (390, 356), (430, 335), (465, 290), (505, 265), (545, 266), (585, 282), (630, 292)], 6)
    rau2 = k.rau([(172, 304), (140, 330), (106, 328), (102, 305), (122, 282), (142, 262), (138, 238), (108, 230)], 7)
    ham = k.cat([(205, 348), (225, 340), (252, 332), (268, 312), (290, 320), (285, 355), (288, 395), (262, 428), (240, 420), (222, 400), (208, 375)], duoi=[(250, 300), (300, 310), (295, 360), (270, 370), (255, 335)])
    c1, k1 = _rong_chan(k, 'a', [(455, 585), (500, 565), (545, 548), (590, 565), (560, 590), (545, 610), (500, 625), (455, 645), (445, 665), (425, 722), (395, 715), (360, 712), (352, 685), (332, 680), (340, 635), (375, 625), (430, 615)], (510, 580), (420, 645), [(440, 540), (560, 540), (550, 610), (470, 625)])
    c2, k2 = _rong_chan(k, 'b', [(112, 420), (180, 415), (205, 450), (210, 480), (240, 505), (285, 525), (310, 545), (305, 620), (268, 605), (235, 570), (205, 530), (185, 545), (145, 545), (148, 515), (115, 500)], (285, 550), (195, 490), [(270, 510), (320, 520), (320, 580), (270, 570)])
    c3, k3 = _rong_chan(k, 'c', [(893, 545), (915, 520), (945, 500), (975, 535), (985, 585), (1010, 615), (1040, 632), (1015, 650), (1020, 672), (965, 675), (950, 640), (945, 595), (915, 580), (893, 580)], (900, 550), (965, 600), [(850, 500), (930, 500), (920, 580), (860, 590)])
    c4, k4 = _rong_chan(k, 'd', [(775, 558), (815, 555), (815, 590), (790, 605), (775, 625), (765, 660), (730, 660), (718, 625), (740, 605), (765, 590)], (795, 560), (745, 625), [(760, 540), (820, 540), (810, 575), (765, 580)])
    ds_duoi = [(890, 500), (960, 530), (1040, 535), (1120, 490), (1150, 420), (1120, 355), (1050, 310), (1010, 260), (1020, 200), (1090, 150), (1190, 118)]
    d_ = k.dai('duoi', ds_duoi); d_ = (d_[0], d_[1], so(d_[2] * k.doc_(885, 945, True)), d_[3])
    song = so(k.doc_(320, 700, True))
    chung = [('song', (700, 430), song), ('than', (420, 470), 1.)]
    dau = so(np.clip((1 - k.doc_(420, 540, True)) * (1 - k.doc_(340, 430)) + (1 - k.doc_(290, 340, True)) * k.doc_(340, 390) * (1 - k.doc_(430, 470)), 0, 1))
    co = so((1 - k.doc_(420, 640, True)) * (1 - k.doc_(440, 580)))
    k_dau = [('dau', (390, 300), dau), ('co', (400, 490), co)] + chung
    k_than = [('bom', (330, 220), M([(270, 40), (470, 60), (560, 220), (540, 300), (480, 330), (400, 300), (330, 180), (270, 140)], 12)), ('vong', (720, 340), k.bau(715, 320, 200, 190)),
              ('ria', (620, 480), M([(470, 420), (520, 470), (640, 470), (720, 420), (800, 380), (850, 250), (830, 200), (720, 150), (650, 160), (560, 240), (600, 190), (720, 190), (800, 240), (800, 340), (720, 420), (600, 480), (500, 500)], 8)),
              ('nguc', (390, 490), k.bau(385, 490, 95, 95)), d_] + k_dau
    xuat('hoanglong', [('d', c4, k4 + chung), ('b', c2, k2 + chung), ('ham', ham, [('ham', (272, 318), 1.)] + k_dau), ('than', k.sach(k.im, 2500), k_than), ('c', c3, k3 + chung), ('a', c1, k1 + chung),
                       ('rau2', rau2, [k.dai('r2', [(172, 304), (140, 330), (106, 328), (102, 305), (122, 282), (142, 262), (138, 238), (108, 230)])] + k_dau),
                       ('rau1', rau1, [k.dai('r1', [(245, 302), (300, 325), (345, 352), (390, 356), (430, 335), (465, 290), (505, 265), (545, 266), (585, 282), (630, 292)])] + k_dau)])

def huyenquy():
    k = Hinh('huyenquy'); M = k.M
    # ran: dau + co nhu mot dai, goc khuat sau mai; ham duoi va luoi rieng
    ham_r = k.cat([(372, 150), (398, 160), (425, 148), (448, 120), (462, 128), (450, 160), (425, 190), (405, 206), (420, 214), (405, 216), (385, 208), (368, 196), (362, 225), (338, 228), (345, 200), (370, 178)], duoi=[(395, 150), (470, 100), (465, 140), (420, 195), (390, 185)], toi=.45)
    ran_dg = [(325, 105), (355, 80), (420, 55), (470, 35), (530, 35), (590, 60), (620, 110), (625, 160), (600, 220), (550, 270), (505, 305), (480, 345), (478, 372), (430, 385), (405, 370), (405, 320), (425, 280), (470, 235), (530, 185), (550, 140), (530, 110), (490, 105), (470, 125), (440, 150), (400, 150), (350, 160), (325, 140)]
    ran = k.cat(ran_dg, duoi=[(400, 340), (500, 300), (500, 400), (400, 400)], giu=((445, 365), 34))
    # duoi ran
    duoi_dg = [(1012, 478), (1065, 485), (1100, 495), (1130, 490), (1140, 460), (1125, 420), (1095, 390), (1088, 355), (1100, 325), (1140, 305), (1190, 315), (1222, 335), (1185, 333), (1150, 330), (1125, 345), (1122, 370), (1150, 400), (1185, 445), (1192, 500), (1170, 540), (1120, 568), (1060, 570), (1015, 552)]
    duoi = k.cat(duoi_dg, duoi=[(990, 480), (1040, 490), (1040, 550), (990, 560)], giu=((1030, 515), 36))
    # dau rua + co
    dau_dg = [(162, 320), (180, 315), (210, 335), (265, 310), (320, 270), (322, 295), (408, 265), (395, 300), (350, 340), (390, 365), (440, 385), (500, 405), (530, 440), (520, 500), (480, 530), (420, 520), (370, 490), (330, 470), (280, 475), (255, 500), (232, 512), (195, 470), (195, 450), (215, 430), (170, 415), (160, 380)]
    ham_q = k.cat([(196, 452), (215, 452), (245, 440), (265, 415), (285, 418), (300, 430), (295, 462), (262, 492), (245, 512), (228, 505), (202, 478)], duoi=[(225, 425), (300, 400), (300, 455), (255, 462), (220, 452)], toi=.45)
    dau = k.cat(dau_dg, duoi=[(420, 390), (540, 390), (560, 500), (430, 540), (390, 470)], giu=((480, 470), 55))
    # bon chan: a gan truoc, b xa truoc, c gan sau, d xa sau
    a = k.cat([(520, 520), (545, 488), (590, 478), (628, 500), (625, 545), (655, 590), (680, 640), (668, 700), (650, 718), (620, 735), (560, 732), (510, 725), (510, 700), (548, 672), (550, 625), (522, 580)], duoi=[(500, 480), (700, 480), (700, 590), (600, 600), (520, 560)], giu=((575, 520), 52))
    c = k.cat([(922, 528), (950, 505), (1000, 500), (1022, 540), (1045, 590), (1085, 640), (1097, 698), (1060, 702), (995, 702), (958, 692), (968, 650), (945, 615), (920, 570)], duoi=[(880, 470), (1020, 470), (1020, 545), (900, 570)], giu=((970, 530), 48))
    b = k.cat([(312, 520), (345, 500), (410, 512), (425, 540), (400, 580), (398, 640), (390, 690), (330, 698), (260, 698), (234, 690), (245, 660), (292, 630), (300, 580)], giu=((375, 520), 45), them=[(320, 440), (440, 450), (450, 545), (330, 545)])
    d = k.cat([(725, 662), (728, 640), (760, 625), (775, 600), (856, 602), (860, 640), (848, 665), (800, 668), (760, 668)], them=[(760, 560), (870, 560), (865, 620), (770, 620)])
    chung = [('than', (650, 600), 1.)]
    chan = lambda t, hong, co_: [(t + 'v', co_, so(muot((k.yy - co_[1] + 45) / 70))), (t, hong, so(muot((k.yy - hong[1]) / 80)))] + chung
    d_ran = k.dai('ran', [(455, 390), (440, 340), (460, 280), (520, 220), (575, 165), (590, 105), (540, 65), (480, 65), (420, 90), (370, 110), (328, 125)])
    d_duoi = k.dai('duoi', [(1005, 520), (1060, 530), (1120, 535), (1165, 500), (1170, 450), (1135, 400), (1105, 365), (1110, 330), (1150, 315), (1215, 335)])
    k_ran = [('daur', (465, 85), so((1 - k.doc_(440, 520, True)) * (1 - k.doc_(160, 220)))), d_ran] + chung
    k_ham_r = [('hamr', (452, 122), 1.)] + k_ran
    k_dau = [('dau', (400, 420), so(1 - k.doc_(300, 440, True))), ('co', (500, 465), so(1 - k.doc_(340, 540, True)))] + chung
    mai = k.bau(730, 360, 260, 170)
    k_than = [('mai', (720, 470), mai), ('ranmai', (790, 400), M([(665, 235), (730, 195), (800, 178), (870, 215), (905, 300), (885, 400), (830, 470), (800, 560), (720, 620), (690, 570), (735, 520), (760, 450), (800, 380), (820, 300), (790, 240), (720, 240)], 5))] + chung
    xuat('huyenquy', [('xa', d, chan('d', (815, 600), (780, 640))), ('xt', b, chan('b', (365, 515), (330, 640))), ('ran', ran, k_ran), ('hamr', ham_r, k_ham_r), ('duoi', duoi, [d_duoi] + chung),
                      ('than', k.sach(k.im, 2500), k_than), ('gs', c, chan('c', (970, 530), (1010, 640))), ('hamq', ham_q, [('ham', (292, 422), 1.)] + k_dau), ('dau', dau, k_dau), ('gt', a, chan('a', (575, 520), (600, 660)))])

def cocvang():
    k = Hinh('cocvang'); M = k.M
    xu = k.cat([(234, 355), (245, 332), (272, 318), (315, 308), (360, 308), (398, 320), (414, 342), (410, 366), (385, 388), (340, 405), (290, 410), (255, 398), (236, 378)], duoi=[(300, 290), (430, 300), (470, 360), (400, 400), (330, 420), (290, 350)], toi=.9)
    tua = []
    for t, ds, dg in (('u1', [(418, 508), (418, 535), (430, 575)], [(400, 520), (438, 520), (448, 575), (410, 578), (405, 545)]), ('u2', [(508, 485), (515, 505), (532, 525)], [(498, 482), (522, 480), (540, 520), (522, 532), (505, 522)]),
                      ('u3', [(368, 466), (366, 488), (372, 515)], [(355, 470), (382, 466), (380, 520), (362, 520), (356, 490)])):
        tua.append((t, k.cat(dg, duoi=dg, toi=.95, mo=.5), ds))
    # chan: a gan truoc, b xa truoc, c gan sau, d xa sau
    a = k.cat([(590, 470), (650, 435), (720, 445), (752, 495), (745, 540), (705, 570), (650, 600), (620, 635), (585, 650), (545, 665), (535, 700), (512, 718), (498, 690), (470, 665), (420, 685), (412, 660), (435, 635), (408, 620), (415, 600), (470, 585), (530, 570), (570, 530)],
              duoi=[(540, 420), (760, 420), (775, 590), (650, 620), (530, 580)], giu=((680, 470), 72), toi=.95)
    b = k.cat([(140, 530), (155, 505), (185, 495), (230, 480), (275, 445), (335, 412), (350, 440), (352, 520), (320, 545), (305, 560), (305, 605), (285, 608), (262, 570), (215, 560), (175, 585), (142, 602), (142, 570), (165, 540)], giu=((345, 470), 55), them=[(300, 370), (420, 400), (430, 500), (330, 540)])
    c = k.cat([(850, 470), (870, 430), (905, 415), (960, 440), (990, 500), (1050, 492), (1100, 525), (1130, 575), (1190, 598), (1232, 610), (1195, 622), (1160, 625), (1175, 655), (1198, 690), (1150, 672), (1130, 660), (1105, 690), (1080, 682), (1070, 640), (1050, 600), (1000, 600), (940, 600), (870, 560), (850, 520)],
              duoi=[(830, 420), (930, 400), (1000, 520), (900, 600), (820, 540)], giu=((900, 465), 72), toi=.95)
    d = k.cat([(680, 615), (720, 608), (790, 575), (850, 580), (880, 640), (912, 672), (885, 682), (880, 712), (850, 705), (825, 680), (815, 700), (800, 690), (800, 650), (760, 645), (705, 645)], giu=((775, 605), 52), them=[(660, 560), (850, 540), (860, 610), (680, 660)])
    chung = [('than', (620, 500), 1.)]
    chan = lambda t, hong, co_: [(t + 'v', co_, so(muot((k.r(hong) - np.hypot(co_[0] - hong[0], co_[1] - hong[1]) + 30) / 55))), (t, hong, so(muot((k.r(hong) - 15) / 85)))] + chung
    dau = so((1 - k.doc_(520, 660, True)) * (1 - k.doc_(300, 400)))
    ham = M([(330, 352), (420, 350), (500, 335), (552, 315), (575, 350), (560, 395), (520, 430), (440, 455), (370, 440), (335, 400)], 10)
    k_dau = [('dau', (590, 330), dau)] + chung
    k_than = [('mien', (480, 180), M([(360, 40), (630, 40), (630, 180), (590, 200), (470, 165), (375, 180)], 5)), ('hong', (470, 420), k.bau(450, 415, 130, 75)), ('ham', (570, 330), ham), ('mat', (470, 230), k.bau(485, 230, 45, 35)),
              ('xuchuoi', (700, 330), M([(695, 310), (740, 305), (880, 370), (885, 420), (830, 425), (700, 370)], 5)), ('bung', (720, 540), k.bau(700, 540, 170, 90)), ('lung', (780, 330), k.bau(760, 320, 180, 110))] + k_dau
    xuat('cocvang', [('xs', d, chan('d', (790, 590), (820, 660))), ('xt', b, chan('b', (350, 450), (235, 530))), ('than', k.sach(k.im, 2500), k_than), ('gs', c, chan('c', (900, 465), (1060, 590))), ('gt', a, chan('a', (680, 475), (570, 615)))]
                    + [(t, q, [k.dai(t, ds)] + k_than[-1:] + k_dau) for t, q, ds in tua] + [('xu', xu, [('xu', (330, 360), 1.)] + k_dau)])

def longden():
    k = Hinh('longden'); M = k.M
    can_dg = [(195, 190), (232, 160), (250, 165), (262, 130), (290, 85), (340, 62), (390, 62), (445, 90), (495, 140), (525, 195), (552, 235), (550, 262), (505, 262), (498, 215), (470, 150), (420, 95), (370, 76), (320, 88), (285, 118), (262, 168), (295, 215), (300, 300), (292, 340), (248, 382), (200, 335), (195, 260)]
    can = k.cat(can_dg, duoi=[(490, 230), (560, 220), (560, 280), (500, 280)], giu=((528, 248), 30))
    nguc = k.cat([(812, 470), (850, 450), (900, 425), (945, 398), (958, 430), (990, 440), (968, 465), (995, 495), (940, 505), (952, 540), (960, 552), (935, 580), (900, 565), (860, 545), (840, 510), (815, 505)], duoi=[(780, 430), (900, 420), (900, 560), (780, 560)], giu=((825, 490), 34))
    vay2 = k.cat([(862, 545), (900, 568), (940, 578), (1015, 562), (1000, 590), (1025, 605), (985, 612), (1000, 645), (955, 632), (955, 660), (915, 630), (870, 600), (850, 570)], duoi=[(830, 520), (900, 550), (880, 610), (820, 600)], giu=((865, 568), 30))
    ham = k.cat([(322, 540), (335, 525), (335, 440), (352, 438), (368, 485), (400, 520), (470, 470), (482, 530), (560, 520), (610, 545), (640, 540), (668, 515), (690, 540), (688, 580), (660, 620), (580, 640), (480, 625), (400, 605), (350, 580)], duoi=[(335, 450), (480, 470), (660, 500), (690, 560), (620, 578), (480, 572), (360, 548)], giu=((668, 550), 45), toi=.35)
    chung = [('than', (640, 430), 1.)]
    den = k.dai('can', [(530, 260), (515, 200), (480, 140), (430, 90), (370, 68), (310, 80), (272, 120), (248, 170), (246, 270), (246, 375)])
    ngoc = so(np.maximum(k.doc_(148, 178) * (k.xx < 305), 0))
    k_can = [('ngoc', (248, 168), ngoc), den] + chung
    dua = M([(590, 215), (650, 70), (700, 25), (815, 55), (880, 110), (920, 160), (992, 192), (1025, 245), (1015, 295), (930, 270), (850, 230), (740, 190), (640, 190)], 6)
    goc_dua = so(muot((k.r((760, 300)) - 120) / 90))
    duoi = so(k.doc_(1000, 1180, True))
    k_than = [('ria', (780, 190), so(dua * goc_dua)), ('duoiq', (1010, 380), M([(990, 310), (1090, 250), (1240, 220), (1250, 520), (1150, 520), (1050, 460), (990, 430)], 12)), ('duoim', (1150, 380), so(duoi * k.bau(1160, 375, 150, 180))),
              ('moi', (640, 330), M([(378, 355), (430, 335), (520, 360), (600, 440), (650, 520), (600, 540), (560, 460), (500, 400), (440, 372), (385, 390)], 7)), ('tho', (640, 500), k.bau(620, 530, 220, 160)), ('mang', (760, 420), k.bau(740, 420, 90, 120))] + chung
    xuat('longden', [('than', k.sach(k.im, 2500), k_than), ('ham', ham, [('ham', (668, 545), 1.), ('tho', (640, 500), k.bau(620, 530, 220, 160))] + chung), ('vay2', vay2, [('vay2', (865, 568), 1.)] + chung), ('nguc', nguc, [('nguc', (825, 490), 1.)] + chung), ('can', can, k_can)])

if __name__ == '__main__':
    if os.environ.get('SOI'):
        for t in sys.argv[1:] or TEN:
            im = tach_nen(t); a = im[..., 3:] / 255
            for m, c in (('toi', (14, 18, 30)), ('sang', (215, 230, 240))):
                Image.fromarray((im[..., :3] * a + np.float32(c) * (1 - a)).astype(np.uint8)).save(f"{os.environ['SOI']}/{t}-{m}.png")
    else:
        for t in sys.argv[1:] or TEN: globals()[t]()
