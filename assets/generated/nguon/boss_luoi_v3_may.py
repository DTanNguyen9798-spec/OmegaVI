# Luoi ban 3 cho Ca Map May (mapmay), Tau Xanh chien ham (tauxanh) va Chien ham than do (tauxanh2) tu hinh MOI chu du an gui (nen hong, quay trai). Chi DEV.
# Chuyen dong o dev/boss-v3-may.js (ten khop phai trung). Chay: python3 boss_luoi_v3_may.py [mapmay tauxanh tauxanh2]
#   -> assets/generated/boss/luoi-<ten>.{webp,json} va anh tinh tinh-<ten>.webp (ghi de ban cu cung khoa)
# Toa do trong tep la px HINH GOC (assets/generated/boss/moi/<ten>.webp, 1344x756).
import os, sys
sys.dont_write_bytecode = True
import cv2, numpy as np
from PIL import Image
import boss_luoi as L
from boss_luoi_may import G, phu, bo, hoa, khoi, chop, lua3, KH

RA = L.RA
TRAN = 4.7e6   # byte giai ma toi da cua mot tam (BOSS2.md: 3,2 toi 4,8 MB)

def nen(ten):
    """tach nen hong, bo dau sao, khu am hong o vien; tra ve RGBA float"""
    im = np.array(Image.open(os.path.join(L.A, 'boss', 'moi', f'{ten}.webp')).convert('RGB')).astype(np.float32); h, w = im.shape[:2]
    B = np.median(np.concatenate([im[:20].reshape(-1, 3), im[-20:].reshape(-1, 3)]), 0)
    # dau sao Gemini (nam tren nen, ngoai than): to lai bang mau nen truoc khi tach
    sao = np.zeros((h, w), np.uint8); cv2.fillPoly(sao, [np.int32([(1224, 598), (1240, 622), (1266, 637), (1240, 652), (1224, 678), (1208, 652), (1182, 637), (1208, 622)])], 1)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]; hong = (r > 215) & (b > 215) & (g < 135); im[(sao > 0) & hong] = B
    d = np.sqrt(((im - B) ** 2).sum(-1)); loi = (d < 62).astype(np.uint8)                    # loi nen: ca cac o kin giua day, lan can
    n, nh, st, _ = cv2.connectedComponentsWithStats(loi, connectivity=4)
    loi = np.isin(nh, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= 3]).astype(np.uint8)
    gan = cv2.dilate(loi, np.ones((7, 7), np.uint8)) > 0
    ra = im.copy(); a = (1 - loi).astype(np.float32)
    mg = np.clip((np.minimum(im[..., 0], im[..., 2]) - im[..., 1]) / 250, 0, 1)                # do hong: 0 = mau vat, 1 = nen
    if ten == 'tauxanh':   # chien ham khong co mau hong nao: khu toan hinh, giu duoc day ang-ten mong
        k = np.clip((mg - .04) / .93, 0, 1); a = np.minimum(a, 1 - k)
        ra = (im - k[..., None] * B) / np.maximum(1 - k[..., None], .12)
        thua = np.clip(np.minimum(ra[..., 0], ra[..., 2]) - ra[..., 1] - 6, 0, None); ra[..., 0] -= thua; ra[..., 2] -= thua
        vien = (cv2.dilate(loi, np.ones((11, 11), np.uint8)) > 0) | (mg > .02)   # vien quanh nen (webp lem mau): dong/thep khong co anh tim
        g_ = np.maximum(ra[..., 1], 0); ra[..., 2] = np.where(vien, np.minimum(ra[..., 2], g_), ra[..., 2]); ra[..., 0] = np.where(vien, np.minimum(ra[..., 0], g_ * 1.28 + 3), ra[..., 0])
    elif ten == 'tauxanh2':   # than do nau: am hong = them bang nhau vao do va lam, tru dung phan lam du nen mau do khong mat
        k = np.clip((mg - .04) / .93, 0, 1); a = np.minimum(a, 1 - k)
        ra = (im - k[..., None] * B) / np.maximum(1 - k[..., None], .12)
        vien = (cv2.dilate(loi, np.ones((11, 11), np.uint8)) > 0) | (mg > .02)
        du = np.clip(ra[..., 2] - ra[..., 1] - 6, 0, None) * vien; ra[..., 2] -= du; ra[..., 0] -= du
    else:                  # ca map: neon hong phai con, chi tach o vien, so voi mau ben trong gan nhat
        trong = (~gan).astype(np.uint8)
        _, nhan_ = cv2.distanceTransformWithLabels(1 - trong, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        bang = np.zeros((nhan_.max() + 1, 3), np.float32); bang[nhan_[trong > 0]] = im[trong > 0]; F = bang[nhan_]
        e = F - B; al = np.clip(((im - B) * e).sum(-1) / np.maximum((e * e).sum(-1), 1), 0, 1)
        vien = gan & (loi == 0); a[vien] = al[vien]
        # mau vien: bo phan nen pha vao (F' = (C - (1-a)B) / a), diem qua mong thi lay mau ben trong
        u = (im - (1 - al[..., None]) * B) / np.maximum(al[..., None], .25); t = np.clip((al - .25) / .45, 0, 1)[..., None]
        sua = u * t + F * (1 - t); ra[vien] = sua[vien]
        # am hong con sot tren kim loai xam (khong phai den neon): keo R, B ve gan G
        pinkF = np.clip((np.minimum(F[..., 0], F[..., 2]) - F[..., 1]) / 40, 0, 1)
        thua = np.clip(np.minimum(ra[..., 0], ra[..., 2]) - ra[..., 1] - 12, 0, None) * (1 - pinkF) * vien
        ra[..., 0] -= thua; ra[..., 2] -= thua
    a[(sao > 0) & hong] = 0
    # bo mang vun roi rac
    n, nh, st, _ = cv2.connectedComponentsWithStats((a > .15).astype(np.uint8), connectivity=8)
    a *= np.isin(nh, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= 60]).astype(np.float32) * (a > .04)
    return np.dstack([ra.clip(0, 255), a * 255]).astype(np.float32)

def khung(im, le=14):
    ys, xs = np.where(im[..., 3] > 20)
    return G(im, (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1), 1., le=le)

def doan_doc(s, y0, y1):
    """thang 0..1 theo doc, toa do hinh goc"""
    return L.doan(s.h, s.w, s.p(0, y0)[1], s.p(0, y1)[1], 1)

def quang(s, x, y, r, mau=(255, 150, 60)):
    """dom sang tron mem (long dong co, cua so, den bao): khong tia, de khong giong dau sao"""
    cx, cy = s.p(x, y); yy, xx = np.mgrid[0:s.h, 0:s.w].astype(np.float32); d = np.hypot(xx - cx, yy - cy) / r
    a = np.clip(1 - d, 0, 1) ** 1.6; w = (np.clip(1 - d * 2, 0, 1) * .6)[..., None]
    return np.dstack([np.float32(mau) * (1 - w) + 255 * w, a * 235]).astype(np.float32)

def xuat(ten, lop):
    L.xuat(ten, lop, chat=88)
    f = os.path.join(RA, f'luoi-{ten}.webp'); q = Image.open(f).convert('RGBA'); k = (TRAN / (q.width * q.height * 4)) ** .5
    if k < 1:  # thu nho anh, uv tinh theo ti le nen giu nguyen json
        q = q.convert('RGBa').resize((int(q.width * k), int(q.height * k)), Image.LANCZOS).convert('RGBA'); q.save(f, quality=86, method=6, alpha_quality=92)
    print(f'{ten}: tam {q.width}x{q.height} = {q.width * q.height * 4 / 1e6:.2f} MB, webp {os.path.getsize(f) // 1024} KB')

def tinh(ten, s):
    q = Image.fromarray(s.im.clip(0, 255).round().astype(np.uint8)).convert('RGBa'); k = 420 / max(q.size)
    q = q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS).convert('RGBA'); f = os.path.join(RA, f'tinh-{ten}.webp'); q.save(f, quality=86, method=6, alpha_quality=92)
    print(f'tinh-{ten}', q.size, os.path.getsize(f) // 1024, 'KB')

def va(im, m, r=5):
    """va lo trong than (khong toi di): dung khi manh cat nam tron tren than"""
    lo = (cv2.dilate((m > .15).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & (im[..., 3] > 100)
    q = im.copy(); q[..., :3] = cv2.inpaint(im[..., :3].clip(0, 255).astype(np.uint8), lo.astype(np.uint8), r, cv2.INPAINT_NS).astype(np.float32); return q

def den(s, im, toi_da, nho=130):
    """cac dai neon (mau no, sang) trong than: moi dai mot lop nho chep y nguyen diem anh, may nguoi choi lam sang/toi lan luot"""
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    m = (((g > 165) & (b > 190) & (r < 185) & (b - r > 60)) | ((r > 165) & (b > 190) & (g < 190) & (b - g > 60))) & (im[..., 3] > 250)
    m &= cv2.erode((im[..., 3] > 200).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    m = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8))
    n, nh, st, tam = cv2.connectedComponentsWithStats(m, connectivity=8)
    ds = sorted((i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= nho), key=lambda i: -st[i, cv2.CC_STAT_AREA])[:toi_da]
    ra = []
    for i in ds:
        k = cv2.GaussianBlur((nh == i).astype(np.float32), (0, 0), 1.1); ra.append((phu(im, k), tam[i]))
    return ra

def chuyen(im):  # lop trong suot hoan toan thi bo
    return im[..., 3].max() > 8

# ===================================================================== Ca Map May
def mapmay():
    s = khung(nen('mapmay')); im = s.im; tinh('mapmay', s); h, w = s.h, s.w; p = s.p; M = s.m
    X = lambda x: x - s.x0 + s.le
    duoi = M([(1072, 345), (1125, 255), (1190, 175), (1285, 118), (1325, 130), (1300, 220), (1240, 285), (1222, 340), (1222, 410), (1245, 480), (1290, 590), (1200, 590), (1125, 500), (1072, 415)], 11)
    than = L.doan(h, w, X(430), X(1150))
    dau = 1 - L.doan(h, w, X(250), X(560))
    chung = [('duoi', p(1095, 378), duoi), ('than', p(700, 400), than), ('dau', p(520, 410), dau), KH(s)]
    # ham duoi: chi phan truoc khop xoay (phan sau dung yen nen khong lo duong cat)
    dham = [(176, 492), (190, 478), (206, 474), (224, 490), (246, 490), (266, 483), (290, 470), (312, 456), (334, 444), (352, 452), (380, 470), (425, 488), (425, 545), (370, 556), (320, 552), (255, 546), (210, 535), (188, 520)]
    nham = M(dham, 1.) * (im[..., 3] > 0)
    ham = phu(im, np.minimum(1, M(dham, 1.)))
    xoa = np.minimum(1, cv2.dilate(M(dham, 1.), np.ones((7, 7), np.uint8)) * 1.6) * (1 - L.doan(h, w, X(325), X(385)))
    than_im = bo(im, xoa)
    # hong mieng phia sau ham: mau toi do, lo ra khi ham mo them
    hong_ = M([(236, 472), (290, 452), (345, 445), (385, 478), (330, 500), (262, 502)], 2.5)
    mau = np.dstack([np.full((h, w, 3), (52, 16, 20), np.float32), hong_ * 255]).astype(np.float32)
    duoi_mieng = mau.copy()
    trongw = L.doan(h, w, X(420), X(330))   # 1 o mui ham, 0 o khop
    # sung: than sung xoay quanh be, hai nong la mot cum 3 ong quay (gatling), giat theo truc
    dsung = [(533, 290), (548, 286), (640, 287), (656, 283), (668, 270), (692, 266), (704, 273), (720, 267), (746, 266), (752, 284), (768, 293), (779, 300), (779, 338), (766, 347), (750, 352), (703, 354), (690, 346), (650, 347), (625, 342), (600, 340), (548, 342), (532, 337)]
    sung = phu(than_im, M(dsung, .9))
    nong_ = M([(533, 289), (548, 286), (624, 288), (624, 342), (548, 342), (532, 337)], .8)
    sung = bo(sung, nong_)
    dong = M([(533, 290), (545, 287), (580, 288), (592, 291), (626, 293), (626, 317), (592, 318), (578, 320), (545, 319), (533, 314)], .7)
    ong = phu(im, dong)
    dai_ = M([(699, 345), (734, 345), (738, 360), (732, 378), (718, 398), (700, 414), (683, 408), (692, 388), (700, 368)], 1.2)
    dan = phu(than_im, dai_)
    than_im = va(than_im, np.maximum(M(dsung, .9), M([(699, 345), (734, 345), (738, 360), (732, 378), (718, 398), (700, 414), (683, 408), (692, 388), (700, 368)], 1.)), 7)
    BE = p(722, 318); sk = [('sung', BE, 1.)]
    trong_dan = 1 - L.doan(h, w, p(0, 345)[1], p(0, 408)[1], 1)
    lop_dan = ('dan', dan, [('sung', BE, trong_dan)] + chung)
    lop_ong = [(f'o{i}', ong, [(f'o{i}', p(580, 304), 1.)] + sk + chung) for i in range(3)]
    chp = ('c0', chop(s, 524, 314, 40, (255, 170, 70)), [('c0', p(536, 314), 1.)] + sk + chung)
    # vay
    dnguc = [(496, 520), (505, 500), (530, 488), (562, 486), (602, 486), (640, 492), (692, 503), (716, 538), (742, 572), (774, 600), (816, 636), (858, 672), (840, 679), (820, 681), (770, 671), (683, 636), (632, 608), (582, 576), (531, 538), (505, 535)]
    than_im, vay = L.tach(than_im, s.P(dnguc), 1.1, day=s.P([(492, 480), (560, 465), (700, 480), (735, 510), (705, 545), (640, 562), (560, 568), (500, 555)]))
    nvay = M(dnguc, 1.)
    GOC_VAY = p(545, 515)
    vay_xa = M([(378, 548), (440, 552), (500, 578), (530, 600), (520, 635), (480, 660), (420, 668), (385, 620)], 7)
    lung = M([(580, 232), (636, 150), (690, 78), (735, 66), (738, 150), (742, 215), (765, 250), (690, 246), (620, 240)], 9)
    sau1 = M([(925, 302), (965, 272), (1008, 258), (1000, 300), (990, 322)], 5)
    sau2 = M([(825, 462), (870, 462), (915, 478), (932, 535), (885, 528), (845, 500)], 5)
    sau3 = M([(972, 428), (1000, 422), (1035, 430), (1018, 475), (990, 455)], 5)
    phu_ = [('vayxa', p(470, 570), vay_xa), ('lung', p(660, 240), lung), ('s1', p(955, 315), sau1), ('s2', p(850, 468), sau2), ('s3', p(985, 432), sau3)]
    # den neon chay: tren than va tren vay nguc
    XUNG = [('xa', p(700, 400), 1.)] * 6 + [('xb', p(700, 400), 1.)] * 3
    dl = den(s, than_im * np.dstack([np.ones((h, w, 3)), 1 - np.maximum(nvay, 0)]).astype(np.float32), 16)
    lop_den = [(f'n{i}', d, phu_ + chung + XUNG) for i, (d, t) in enumerate(dl)]
    dv = den(s, vay, 5)
    lop_den_v = [(f'v{i}', d, [('vay', GOC_VAY, 1.)] + chung + XUNG) for i, (d, t) in enumerate(dv)]
    mat = ('mat', phu(than_im, s.e(256, 352, 24, 20, 1.5)), [('mat', p(256, 352), 1.)] + chung + [('xa', p(256, 352), 1.)] * 4)
    xuat('mapmay', [('hong', duoi_mieng, chung), ('than', than_im, phu_ + chung), ('ham', ham, [('ham', p(392, 462), trongw)] + chung)] + lop_den + [mat, lop_dan] + lop_ong +
         [('sung', sung, sk + chung), chp, ('vay', vay, [('vay', GOC_VAY, 1.)] + chung)] + lop_den_v)

# ===================================================================== Tau Xanh chien ham
def tauxanh():
    s = khung(nen('tauxanh'), 40); im = s.im; tinh('tauxanh', s); h, w = s.h, s.w; p = s.p; M = s.m
    goc = im.copy()
    # nong phao: (da giac, khop xoay, dau nong, huong)
    nong = [([(268, 374), (276, 370), (295, 370), (304, 374), (394, 399), (385, 417), (358, 411), (270, 386)], (392, 404), (273, 379), -1),
            ([(409, 335), (418, 332), (437, 332), (446, 336), (527, 354), (519, 379), (490, 373), (410, 346)], (522, 366), (413, 341), -1),
            ([(548, 295), (557, 292), (576, 292), (586, 296), (662, 315), (654, 340), (630, 334), (550, 308)], (658, 327), (553, 301), -1),
            ([(1108, 357), (1141, 342), (1146, 343), (1166, 339), (1175, 342), (1173, 350), (1128, 370), (1118, 368)], (1120, 365), (1170, 345), 1),
            ([(1179, 388), (1210, 372), (1216, 375), (1237, 371), (1243, 374), (1241, 382), (1201, 402), (1191, 399)], (1192, 397), (1238, 377), 1),
            ([(1036, 315), (1056, 306), (1070, 306), (1074, 313), (1046, 327), (1038, 325)], (1038, 321), (1068, 310), 1)]
    nl = []
    for i, (da, c, dau, huong) in enumerate(nong):
        m = M(da, .7); nl.append((f'g{i}', phu(im, m), [(f'g{i}', p(*c), 1.), KH(s)]))
        im = bo(im, M(da, .9))
    chp = [(f'c{i}', chop(s, dau[0] + huong * 12, dau[1] - (3 if i < 3 else 4), 26 if i < 3 else 20), [(f'c{i}', p(*dau), 1.), (f'g{i}', p(*c), 1.), KH(s)]) for i, (da, c, dau, huong) in enumerate(nong) if i < 5]
    # quat ong dong: ca dia canh quay that (keo thanh tron, quay, ep lai)
    quat = phu(im, s.e(1015, 522.5, 38, 55.5, .8))
    # chan vit duoi: tach khoi banh lai xam (chan vit mau dong), phan sau no la nen trong
    r_, b_ = goc[..., 0], goc[..., 2]
    vung = M([(1196, 522), (1214, 522), (1222, 545), (1240, 540), (1247, 556), (1230, 570), (1242, 590), (1232, 600), (1215, 590), (1205, 598), (1188, 590), (1192, 572), (1205, 562), (1204, 545), (1194, 532)], .6)
    dong_ = cv2.GaussianBlur(((r_ - b_ > 10) & (goc[..., 3] > 100)).astype(np.float32), (0, 0), .8)
    dong_ = cv2.morphologyEx((dong_ > .45).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(np.float32)
    mv = vung * cv2.GaussianBlur(dong_, (0, 0), .6)
    vit = phu(im, mv); im = bo(im, mv)
    # ra-da: dia parabol va thanh ang-ten tren cot
    rada = []
    for ten, da, c in [('r0', [(749, 180), (762, 176), (773, 176), (787, 187), (792, 206), (789, 226), (775, 230), (762, 222), (752, 208), (748, 194)], (775, 206)), ('r1', [(800, 145), (846, 142), (847, 154), (801, 158)], (824, 151))]:
        m = M(da, .7); rada.append((ten, phu(im, m), [(ten, p(*c), 1.), KH(s)])); im = bo(im, m)
    # lua day: hai ong phut truoc (mieng ong quay ra truoc-duoi), hai ong duoi-sau; mau cam-vang
    ong = [(453, 634, 112, 62, 17), (553, 630, 112, 62, 17), (1012, 624, 96, 52, 16), (1118, 628, 80, 55, 17)]
    lua = [(f'f{i}', hoa(s, x, y, gc, d, r), lua3(f'f{i}', p(x, y)) + [KH(s)]) for i, (x, y, gc, d, r) in enumerate(ong)]
    sang = [(f'l{i}', quang(s, x, y, 19, (255, 150, 60)), [(f'l{i}', p(x, y), 1.), KH(s)]) for i, (x, y) in enumerate([(455, 628), (556, 624)])]
    # khoi ong khoi
    kh = [(f'k{i}', khoi(s, 918, 240, 24, i + 3, (96, 92, 92), .6), [(f'k{i}', p(918, 240), 1.), KH(s)]) for i in range(4)]
    # cua so thap chi huy va ham tau: nhap nhay
    cs = [(f'w{i}', quang(s, x, y, 6, (255, 190, 90)), [(f'w{i}', p(x, y), 1.), KH(s)]) for i, (x, y) in enumerate([(739, 261), (757, 262), (794, 261), (812, 260), (708, 415), (738, 415), (768, 415), (798, 415)])]
    xuat('tauxanh', kh + lua[2:] + [('than', im, [KH(s)])] + rada + lua[:2] + sang + [('quat', quat, [('qa', p(1015, 522.5), 1.), ('qb', p(1015, 522.5), 1.), KH(s)]),
         ('vit', vit, [('va', p(1216, 562), 1.), ('vb', p(1216, 562), 1.), KH(s)])] + cs + nl + chp)

# ===================================================================== Chien ham than do
def tauxanh2():
    s = khung(nen('tauxanh2'), 44); im = s.im; tinh('tauxanh2', s); p = s.p; M = s.m
    # nong phao: (da giac, khop o be nong, dau nong, huong)
    nong = [([(347, 343), (354, 342), (419, 365), (411, 384), (404, 382), (341, 363), (341, 355), (346, 353)], (414, 373), (346, 353), -1),
            ([(482, 315), (489, 313), (553, 334), (546, 354), (539, 353), (478, 336), (478, 326), (485, 323)], (548, 344), (481, 323), -1),
            ([(1098, 346), (1160, 322), (1167, 324), (1166, 330), (1173, 332), (1172, 339), (1108, 364), (1099, 357)], (1102, 353), (1168, 330), 1),
            ([(1223, 362), (1271, 344), (1283, 343), (1286, 351), (1233, 373), (1227, 371)], (1228, 368), (1283, 347), 1)]
    nl = []
    for i, (da, c, dau, h_) in enumerate(nong):
        nl.append((f'g{i}', phu(im, M(da, .7)), [(f'g{i}', p(*c), 1.), KH(s)])); im = bo(im, M(da, .9))
    chp = [(f'c{i}', chop(s, dau[0] + h_ * 13, dau[1] - 5, 26 if i < 3 else 20), [(f'c{i}', p(*dau), 1.), (f'g{i}', p(*c), 1.), KH(s)]) for i, (da, c, dau, h_) in enumerate(nong)]
    # phao phu trong ba o giua than: chop lua
    phu_ = [(f'c{i + 4}', chop(s, x, y, 12), [(f'c{i + 4}', p(x, y), 1.), KH(s)]) for i, (x, y) in enumerate([(750, 380), (832, 380), (915, 381)])]
    # chan vit sau: dia canh nhin gan nghieng, quay that; chop nhon truc de yen phia tren
    mv = s.e(1160, 522, 12.5, 27, .6) * (im[..., 3] > 30)
    truc = phu(im, M([(1160, 515), (1170, 517), (1177, 522), (1170, 527), (1160, 529)], .6))
    vit = phu(im, mv); im = bo(im, s.e(1160.5, 522, 12.5, 27, .6))
    # banh lai duoi, canh on dinh duoi day
    mr = M([(1184, 484), (1250, 485), (1240, 553), (1192, 553)], .8); lai = phu(im, mr); im = bo(im, mr)
    mc = M([(871, 567), (935, 560), (972, 622), (970, 628), (925, 628), (880, 575)], .8); canh = phu(im, mc); im = bo(im, mc * (1 - doan_doc(s, 576, 564)))
    # ra-da bau duc tren dinh thap, ang-ten canh no
    mrd = M([(737, 184), (739, 170), (747, 163), (757, 160), (767, 165), (773, 173), (771, 182), (762, 186), (746, 186)], .7); rada = phu(im, mrd); im = bo(im, mrd)
    mat = M([(783, 130), (801, 130), (801, 176), (783, 176)], .6); mat_ = phu(im, mat); im = bo(im, mat)
    # lua day: dong co ben man, ong duoi chan vit, khoang may duoi bung; mau cam-vang
    ong = [(1123, 453, 2, 70, 15), (1116, 551, 4, 78, 15), (829, 588, 6, 66, 12), (668, 600, 100, 44, 12)]
    lua = [(f'f{i}', hoa(s, x, y, gc, d, r), lua3(f'f{i}', p(x, y)) + [KH(s)]) for i, (x, y, gc, d, r) in enumerate(ong)]
    sang = [(f'l{i}', quang(s, x, y, 12, (255, 150, 60)), [(f'l{i}', p(x, y), 1.), KH(s)]) for i, (x, y) in enumerate([(1116, 452), (1110, 550)])]
    # khoi ong khoi nghieng
    kh = [(f'k{i}', khoi(s, 895, 236, 27, i + 5, (92, 88, 88), .66), [(f'k{i}', p(895, 236), 1.), KH(s)]) for i in range(5)]
    # den bao tren cot, cua so thap chi huy
    cs = [(f'w{i}', quang(s, x, y, r, m), [(f'w{i}', p(x, y), 1.), KH(s)]) for i, (x, y, r, m) in enumerate(
        [(793, 134, 7, (255, 60, 50)), (973, 185, 7, (255, 60, 50)), (697, 281, 5, (255, 190, 90)), (712, 281, 5, (255, 190, 90))])]
    xuat('tauxanh2', kh + lua[:3] + [('canh', canh, [('canh', p(893, 568), 1.), KH(s)]), ('than', im, [KH(s)]), ('rada', rada, [('r0', p(755, 184), 1.), KH(s)]), ('mat', mat_, [('r1', p(791, 175), 1.), KH(s)]),
         ('lai', lai, [('lai', p(1212, 486), 1.), KH(s)]), ('vit', vit, [('va', p(1160, 522), 1.), ('vb', p(1160, 522), 1.), KH(s)]), ('truc', truc, [KH(s)])] + lua[3:] + sang + cs + nl + chp + phu_)

if __name__ == '__main__':
    for t in sys.argv[1:] or ['mapmay', 'tauxanh', 'tauxanh2']: globals()[t]()
