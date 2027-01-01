# Phuong Hoang Lua (ldphuong, boss he so 300) cua tro Xa Than, chi DEV. Dung tu hai tam chu du an gui trong boss/:
#   phuong-hoang-01.webp          vong bay that (tu the canh nang, ngang, ha) -> xathan/ldphuong.webp   72 khung
#   phuong-hoang-khung-hinh.webp  tu the trung don, lon nguoc, roi          -> ldphuongh.webp 35 khung, ldphuongx.webp 30 khung
# Khung giua hai tu the noi suy theo dong quang (DIS). O co dau sao (o thu 8 cua ca hai tam) khong dung. Chay: python3 xathan_ld.py
import os
import cv2, numpy as np
from PIL import Image
from xathan_chim import A, RA, ghi, muot, chong, luoi_ve, luu, hieu_trung

def o_(ten):
    a = np.array(Image.open(os.path.join(A, 'boss', ten)).convert('RGBA')).astype(np.float32); h, w = a.shape[0] // 2, a.shape[1] // 4
    a[..., :3] *= a[..., 3:] / 255  # nhan truoc alpha de tron khong ra vien toi
    return [cv2.copyMakeBorder(a[j * h:(j + 1) * h, i * w:(i + 1) * w], 24, 24, 24, 24, cv2.BORDER_CONSTANT) for j in range(2) for i in range(4)]

bay, don_ = o_('phuong-hoang-01.webp'), o_('phuong-hoang-khung-hinh.webp')
H, W = bay[0].shape[:2]
xam = lambda f: np.clip(f[..., :3].mean(2) * .6 + f[..., 3] * .4, 0, 255).astype(np.uint8)
# can moi tu the theo cai dau (mo vang) cua tu the dau tien
def dau(f):
    n, nhan, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > 200).astype(np.uint8)); to = nhan == 1 + np.argmax(st[1:, 4]); xs = np.nonzero(to.any(0))[0]
    return to, xs
mau = None
def can(f, moc):
    """doi f cho khop dau con chim voi moc"""
    global mau
    x, y = moc
    k = cv2.matchTemplate(xam(f), mau, cv2.TM_CCOEFF_NORMED); _, _, _, (mx, my) = cv2.minMaxLoc(k)
    return cv2.warpAffine(f, np.float32([[1, 0, x - mx], [0, 1, y - my]]), (W, H)), (mx, my)
hx, hy = 52, 150  # goc o dau trong o dau tien (da dem 24)
mau = xam(bay[0])[hy:hy + 70, hx:hx + 80]
bay = [can(f, (hx, hy))[0] for f in bay[:7]]
don_ = don_[:7]

dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(0); dis.setVariationalRefinementIterations(20)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def giua(p, q, t):
    if t <= 0: return p.copy()
    gp, gq = xam(p), xam(q)
    pq, qp = (cv2.GaussianBlur(dis.calc(a, b, None), (0, 0), 3) for a, b in ((gp, gq), (gq, gp)))
    keo = lambda v, f, s: cv2.remap(v, xx - f[..., 0] * s, yy - f[..., 1] * s, cv2.INTER_LINEAR)
    X, Y = keo(p, pq, t), keo(q, qp, 1 - t)
    lech = muot(cv2.GaussianBlur(np.abs(X - Y).mean(2), (0, 0), 4), 22, 60)[..., None]  # cho lech nhieu thi lay han ben gan hon, khong de bong doi
    w = muot(t, .2, .8)
    return (X * (1 - w) + Y * w) * (1 - lech) + (X if t < .5 else Y) * lech

def noi(khoa, n, vong=True):
    """n khung di qua cac tu the khoa, chia deu"""
    m = len(khoa) if vong else len(khoa) - 1; ra = []
    for k in range(n):
        u = k * m / (n if vong else n - 1); i = min(int(u), m - 1 + (0 if vong else 0)); t = u - int(u)
        if not vong and k == n - 1: ra.append(khoa[-1].copy()); continue
        ra.append(giua(khoa[i], khoa[(i + 1) % len(khoa)], t))
    return ra

def song(f, ph, b=1.):
    """duoi lua song, than nhun: moi khung mot khac"""
    d = muot(xx, W * .55, W - 20)
    dy = b * (9 * d * np.sin(ph - d * 5) + 2.5 * np.sin(ph + .6)); dx = b * 3 * d * np.sin(ph * 2 - d * 7)
    return cv2.remap(f, (xx - dx).astype(np.float32), (yy - dy).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)

# Vong bay: tach hai canh khoi than cua tu the canh nang (o dau tien) roi dap that quanh khop vai: ngon canh di sau goc canh, canh sau ve sau than
def mat_na(diem):
    m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.int32([(x + 24, y + 24) for x, y in diem])], 1, cv2.LINE_AA); return cv2.GaussianBlur(m, (0, 0), .8)[..., None]
GAN = [(126, 196), (140, 178), (160, 150), (178, 108), (196, 96), (226, 40), (262, 36), (290, 62), (310, 78), (306, 118), (286, 142), (276, 162), (252, 184), (222, 204), (188, 220), (164, 214), (142, 206)]
XA = [(44, 50), (112, 40), (134, 78), (146, 106), (140, 128), (156, 166), (156, 180), (142, 188), (126, 184), (112, 170), (104, 162), (88, 156), (72, 126), (52, 94)]
def canh(a, px, py, ph, nghieng, toi=.15):
    """px, py: khop vai; ph: pha vo; nghieng: be rong canh khi nam ngang"""
    b = 8; ys, xs = np.nonzero(a[..., 3] > 8)
    gx, gy = np.meshgrid(np.arange(xs.min() - 2, xs.max() + b + 2, b, np.float32), np.arange(ys.min() - 2, ys.max() + b + 2, b, np.float32))
    h = py - gy; d = np.clip(h / 150, 0, 1.2); p = ph  # ngon canh tre pha
    c = np.cos(p - .28 * np.sin(p)); s = .14 + .88 * np.tanh(1.1 * c) / np.tanh(1.1)  # gan nhu hinh sin: khong dung lai o dinh hay day, khong nhay qua tu the nam ngang
    # khong dung lai o tu the canh nam ngang (mong nhu la): di qua that nhanh
    s = 1 - (1 - s) * muot(h, -4, 30); det = 1 - np.abs(np.clip(s, -1, 1))
    DX = gx + h * det * .3 - h * toi * np.clip(-s, 0, 1); DY = py - h * s + (gx - px - .75 * h) * nghieng * det * muot(h, 0, 40)
    mx, my = np.full((H, W), -9, np.float32), np.full((H, W), -9, np.float32); luoi_ve(mx, my, DX, DY, gx, gy, a[..., 3] > 8)
    return cv2.remap(a, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)

def vong_bay():
    goc = bay[0]; mg, mx_ = mat_na(GAN), mat_na(XA) ; mx_ = mx_ * (1 - mg)
    gan, xa, than = goc * mg, goc * mx_, goc * (1 - mg) * (1 - mx_)
    goc_vai = lambda x, y, r: (1 - muot(np.hypot((xx - x) / 1.5, yy - y), r * .6, r))[..., None]  # goc canh van o lai tren than: canh ha xuong khong ho vet cat
    than = than + gan * goc_vai(184, 228, 30) + xa * goc_vai(160, 198, 20) * (1 - gan[..., 3:] / 255)
    ra = []
    for k in range(72):
        ph = 2 * np.pi * k / 72 * 2  # 72 khung = hai nhip vo, nhip sau lua va chan khac nhip truoc
        f = np.zeros_like(goc)
        o = canh(xa, 158, 198, ph - .2, .5, .05); o[..., :3] *= .92; chong(f, o)
        chong(f, song(than, ph + .8 + np.pi * k / 72, 1))
        chong(f, canh(gan, 174, 228, ph, .75))
        M = np.float32([[1, 0, 0], [0, 1, 7 * np.sin(ph - .5) + 2 * np.sin(2 * np.pi * k / 72)]])
        ra.append(cv2.warpAffine(f, M, (W, H)))
    return ra

def trung():
    d = don_
    ra = noi([bay[0], d[0], d[4], d[5], d[6], bay[5], bay[0]], 35, False)
    for k, f in enumerate(ra):
        u = k / 34; e = (1 - u) * min(1, (k + 1) / 3)
        M = cv2.getRotationMatrix2D((W * .4, H * .5), -15 * e * np.sin(u * 17), 1 + .04 * e * np.cos(u * 23)); M[0, 2] += 14 * e; M[1, 2] += 5 * e * np.sin(u * 29)
        ra[k] = cv2.warpAffine(song(f, u * 12, e), M, (W, H))
    return hieu_trung(ra, (W * .45, H * .47), 1.4)

def xoay(f, goc, dy=0, co=1.):
    M = cv2.getRotationMatrix2D((W * .48, H * .5), goc, co); M[1, 2] += dy
    return cv2.warpAffine(f, M, (W, H))

def ha():
    d = don_; ra = []
    khoa = [bay[0], d[0], d[1], d[2], d[3]]  # trung -> ngua -> lon nguoc -> chui dau roi
    r = np.random.default_rng(3)
    nh = sum(cv2.resize(r.random((q, q)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) * v for q, v in ((8, .5), (24, .3), (64, .2)))
    moc = (nh - nh.min()) / np.ptp(nh)
    hat = [(r.uniform(.15, .85) * W, r.uniform(.25, .75) * H, r.uniform(-90, 90), r.uniform(-120, 30), r.uniform(1.4, 3.6), r.uniform(.3, .75)) for _ in range(180)]
    for k in range(30):
        u = k / 29
        s = min(u / .6, 1) * (len(khoa) - 1); i = min(int(s), len(khoa) - 2); t = s - i; w = muot(t, .15, .85)
        # giua hai tu the khac han huong: vua xoay vua tan vao nhau
        f = xoay(khoa[i], -38 * t, 0) * (1 - w) + xoay(khoa[i + 1], 38 * (1 - t), 0) * w
        f = xoay(f, -24 * muot(u, .6, 1), 34 * muot(u, .35, 1), 1 - .16 * muot(u, .5, 1))
        chay = muot(u, .45, 1) * 1.14; con = np.clip((moc - chay + .07) / .05, 0, 1); vien = np.clip(1 - np.abs(moc - chay - .02) / .075, 0, 1) * (chay > .01)
        al = f[..., 3:].copy(); f[..., :3] *= 1 - .45 * muot(u, .45, .8); f[..., :3] = np.maximum(f[..., :3], al * vien[..., None] * np.float32([1, .78, .28])); f *= con[..., None]
        if .1 < u < .3: f[..., :3] = np.minimum(f[..., :3] * (1 + .9 * np.sin((u - .1) / .2 * np.pi)), f[..., 3:])
        for x, y, vx, vy, cor, s0 in hat:
            v = u - s0
            if v <= 0 or v > .3: continue
            c = float(1 - v / .3); lop = np.zeros_like(f)
            cv2.circle(lop, (int((x + vx * v * 2) * 8), int((y + vy * v * 2 + 420 * v * v) * 8)), int(cor * (.5 + c * .5) * 8), (255 * c, 170 * c, 40 * c, 255 * c), -1, cv2.LINE_AA, 3); chong(f, lop)
        ra.append(f)
    return ra

def dai(ten, ks, cot, ow, oh, q):
    to = Image.new('RGBA', (ow * cot, oh * ((len(ks) + cot - 1) // cot)))
    for i, f in enumerate(ks):
        g = cv2.resize(f[24:-24, 24:-24], (ow, oh), interpolation=cv2.INTER_AREA); al = np.clip(g[..., 3:], 0, 255)
        to.paste(Image.fromarray(np.dstack([np.clip(g[..., :3] * 255 / np.maximum(al, 1), 0, 255), al]).round().astype(np.uint8)), (i % cot * ow, i // cot * oh))
    luu(to, ten, cot, len(ks), ow, oh, q, 55)

OW, OH = 276, 311  # cung ti le o 336 x 378 cua hinh goc (bang LU_ANH trong g/luoi.js khong phai doi kich thuoc)
dai('ldphuong', vong_bay(), 9, OW, OH, 42)
dai('ldphuongh', trung(), 7, OW, OH, 46)
dai('ldphuongx', ha(), 6, OW, OH, 48)
ghi({'ldphuong': [9, 72, 45, OW, OH, .9, .7], 'ldphuongh': [7, 35, 45, OW, OH], 'ldphuongx': [6, 30, 30, OW, OH]})
