# Luoi bien dang cho 3 boss sinh vat moi (chi ban DEV, BOSS2.md): trephale, kimphuong, bangphuong; va anh tinh du phong tinh-<ten>.webp cho ca 9 boss moi.
# Chuyen dong o dev/boss-cu-3.js (ten khop phai trung). Chay: python3 boss_luoi_moi.py [trephale kimphuong bangphuong tinh]
import os, sys
import cv2, numpy as np
from PIL import Image
import boss_luoi as L
from boss_luoi_goc import *
from boss_dai import va
from boss_lib import doc
from boss_luoi_cu import bau, roi, tach_mem, doan

L.RA = os.environ.get('RA', os.path.join(A, 'boss'))

def thu_tam(ten, tran=4.7e6):
    """tam hinh vuot muc bo nho thiet ke thi thu nho anh (uv tinh theo ti le nen giu nguyen json)"""
    f = os.path.join(L.RA, f'luoi-{ten}.webp'); im = Image.open(f).convert('RGBA'); k = (tran / (im.width * im.height * 4)) ** .5
    if k < 1:
        im = im.convert('RGBa').resize((int(im.width * k), int(im.height * k)), Image.LANCZOS).convert('RGBA'); im.save(f, quality=86, method=6, alpha_quality=92)
        print(f'{ten}: thu tam con {im.width}x{im.height} = {im.width * im.height * 4 / 1e6:.1f} MB')

def soi_manh(h, w, ten, ds, r=7, n=3):
    """rau / dai manh: lop rieng theo duong xuong; tra ve (mat na, Chi)"""
    c = Chi(h, w, ten, ds, r, n, .12, .78); m = cv2.GaussianBlur(((c.d < 1) & (c.s > .02)).astype(np.float32), (0, 0), .7); return m, c

def trephale():
    im = trephale_goc(); h, w = im.shape[:2]; M = lambda ds, mo: L.mem(h, w, ds, mo)
    bong = [('b0', bau(621, 132, 25), 1), ('b1', bau(663, 101, 10), .8), ('b2', bau(829, 366, 13), .8), ('b3', bau(482, 405, 13), .8), ('b4', bau(463, 429, 10), .8), ('b5', bau(714, 594, 12), .8)]
    than, bongs = roi(im, bong)
    # quang rat mo quanh ca: bo, neu khong khi vay/duoi xe di se lo mang toi trong quang
    than = than.copy(); than[..., 3] *= muot((than[..., 3] - 30) / 80)
    # rau: tach thanh lop rieng de vung
    ds_rau = [('r', [(100, 415), (120, 470), (165, 535), (240, 562), (320, 540), (380, 528), (442, 542)], 7), ('s', [(122, 425), (160, 490), (215, 560), (290, 598), (345, 603), (397, 585)], 8),
              ('t', [(72, 418), (75, 465), (88, 500), (118, 528)], 8), ('u', [(108, 430), (140, 480), (185, 505), (240, 522)], 7)]
    raus = []; het = np.zeros((h, w), np.float32)
    for ten, ds, r in ds_rau:
        m, c = soi_manh(h, w, ten, ds, r); m = m * (1 - M([(38, 365), (100, 370), (200, 420), (225, 445), (100, 432), (45, 395)], 1.5)) ; raus.append((ten, m, c)); het = np.maximum(het, m)
    goc = than
    mk = cv2.dilate((het > .3).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32); than = chia(va(nhan(goc), mk)).astype(np.float32)
    than[..., 3] *= 1 - mk * (1 - M([(40, 375), (110, 395), (230, 425), (215, 455), (110, 440), (55, 420)], 1))  # rau ngoai than: de trong, khong keo nhoe
    # vay nguc: lop rieng
    nguc = [(298, 388), (340, 392), (400, 398), (432, 418), (445, 425), (425, 440), (462, 478), (420, 485), (375, 465), (330, 430)]
    than, vn = tach_mem(than, nguc, [(230, 300), (420, 340), (420, 410), (300, 450), (230, 420)])
    duoi = Chi(h, w, 'd', [(520, 240), (650, 250), (745, 320), (778, 410), (740, 485), (680, 525), (610, 545), (540, 620)], 300, 5, .08, .82)
    mien = np.maximum(doan(h, w, 500, 640), doan(h, w, 440, 520, 1) * doan(h, w, 440, 500)).astype(np.float32)
    chung = [('than', (420, 300), 1.)]
    song = (.25 + .75 * doan(h, w, 120, 420)).astype(np.float32)
    k_than = duoi.khop(mien) + [
        ('lung', (390, 235), M([(255, 235), (300, 130), (410, 20), (470, 75), (505, 110), (600, 172), (580, 200), (420, 215)], 10)),
        ('vay', (700, 245), M([(655, 220), (720, 190), (860, 180), (850, 215), (800, 260), (800, 315), (745, 300)], 8)),
        ('vay3', (550, 325), M([(535, 325), (590, 335), (640, 362), (620, 418), (560, 395)], 7)),
        ('vay4', (265, 435), M([(245, 435), (300, 440), (300, 505), (262, 495)], 5)),
        ('ham', (215, 425), M([(38, 388), (110, 410), (195, 425), (230, 440), (200, 462), (110, 445), (50, 408)], 7)),
        ('mang', (235, 340), M([(175, 300), (280, 300), (310, 370), (280, 435), (200, 440), (230, 370)], 14)),
        ('ngu', (130, 300), M([(55, 325), (70, 250), (150, 230), (215, 185), (225, 210), (180, 260), (180, 300), (110, 305)], 8)),
        ('dau', (300, 350), M([(35, 350), (90, 285), (200, 240), (290, 280), (310, 380), (260, 450), (110, 455), (40, 410)], 22)),
        ('song', (420, 300), song)] + chung
    k_dau = [('ham', (215, 425), M([(38, 388), (230, 420), (230, 470), (50, 430)], 7)), ('dau', (300, 350), 1.), ('song', (420, 300), song)] + chung
    lop_rau = []
    for i, (ten, m, c) in enumerate(raus):
        q = goc.copy(); q[..., 3] *= m; lop_rau.append((ten, q, c.khop(np.ones((h, w), np.float32)) + k_dau))
    ds = [(t, q, [(t, c, 1.)]) for t, q, c in bongs]
    L.xuat('trephale', [('than', than, k_than), ('nguc', vn, [('nguc', (322, 405), 1.), ('song', (420, 300), song)] + chung)] + lop_rau + ds, chat=84)

def _chim(ten, im, vai_t, vai_p, canh_t, canh_p, dau, than_duoi, duoi, nguong=(40, 120), quang=(255, 190, 80), dam=.5):
    """chim nhin truoc mat: hai canh (hai khuc), duoi nhieu long (chuoi khop), dau, nguc, chan"""
    h, w = im.shape[:2]; M = lambda ds, mo: L.mem(h, w, ds, mo)
    # quang mo ve san trong hinh se bi cat ngang khi canh vay (bong ma): bo het, ve lai mot vung sang tron sau lung
    im = im.copy(); im[..., 3] *= muot((im[..., 3] - nguong[0]) / (nguong[1] - nguong[0]))
    goc = im
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); sang = 1.
    chung = [('than', (300, 330), 1.)]; canhs = []; than = goc.copy()
    for t, ds, vai in (('t', canh_t, vai_t), ('p', canh_p, vai_p)):
        m = M(ds, 2.0) * sang; q = goc.copy(); q[..., 3] *= m
        gan_vai = muot(1 - (np.hypot(xx - vai[0], yy - vai[1]) - 25) / 45)  # goc canh giu ca o lop than de khong ho khi vay
        than[..., 3] *= 1 - m * (1 - gan_vai)
        r = np.hypot(xx - vai[0], yy - vai[1]); k = muot(r / 70).astype(np.float32); ngoai = muot((r - 95) / 80).astype(np.float32); mut = muot((r - 165) / 70).astype(np.float32); duoi_canh = muot((yy - vai[1] - 20) / 60).astype(np.float32)
        xa = vai[0] + (-1 if t == 'p' else 1) * -1
        canhs.append((t, q, [(t + 'l', (vai[0], vai[1] + 110), duoi_canh), (t + '2', (vai[0] + (-110 if t == 't' else 110), vai[1] - 45), mut), (t + '1', (vai[0] + (-70 if t == 't' else 70), vai[1] - 20), ngoai), (t, vai, k)] + chung))
    # duoi
    trong = M(than_duoi, 0) > .5
    chis = [Chi(h, w, n, ds, r, k, .1, .8) for n, ds, r, k in duoi]
    duoi_img = than.copy(); duoi_img[..., 3] *= ~trong
    _, lop = tach_chi(than, than_duoi, chis, .1)
    bo = cv2.GaussianBlur((~trong).astype(np.float32), (0, 0), .7); than = than.copy(); than[..., 3] *= 1 - bo
    ds_duoi = [(c.ten, q, c.khop() + chung) for c, q in zip(chis, lop)]
    k_than = [('mao', (dau[0], dau[1] - 45), M([(dau[0] - 55, dau[1] - 135), (dau[0] + 55, dau[1] - 135), (dau[0] + 40, dau[1] - 50), (dau[0] - 40, dau[1] - 50)], 9)),
              ('dau', dau, M([(dau[0] - 55, dau[1] - 140), (dau[0] + 55, dau[1] - 140), (dau[0] + 38, dau[1] - 10), (dau[0] + 18, dau[1] + 12), (dau[0] - 18, dau[1] + 12), (dau[0] - 38, dau[1] - 10)], 10)),
              ('nguc', (dau[0], dau[1] + 70), M(bau(dau[0], dau[1] + 80, 55, 75), 20)),
              ('chan', (dau[0], dau[1] + 120), M(bau(dau[0], dau[1] + 155, 65, 35), 12))] + chung
    r = np.hypot((xx - w / 2) / (w * .36), (yy - dau[1] - 95) / (h * .27)); q = np.zeros_like(im); q[..., :3] = quang; q[..., 3] = 255 * dam * muot(1 - r) ** 1.4
    L.xuat(ten, [('quang', q, [('tho', (w / 2, dau[1] + 95), 1.), ('than', (300, 330), 1.)])] + canhs + ds_duoi + [('than', than, k_than)])

def kimphuong():
    """Kim Phuong moi (hinh bay ngang cua chu du an): canh xa, canh gan (vai, khuyu, co tay), co + dau + mo, hai chan co vuot, bay long duoi tung chiec"""
    im = kimphuong_goc(); h, w = im.shape[:2]; M = lambda ds, mo: L.mem(h, w, ds, mo)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); r_ = lambda p: np.hypot(xx - p[0], yy - p[1])
    canh_gan = [(386, 300), (418, 272), (448, 212), (500, 165), (548, 128), (575, 140), (650, 70), (725, 18), (760, 22), (822, 8), (885, 45), (870, 80), (895, 112), (850, 140), (868, 178), (805, 190), (815, 218), (755, 235),
                (775, 250), (715, 262), (700, 292), (660, 318), (645, 350), (590, 368), (570, 390), (515, 398), (470, 386), (445, 392), (415, 368), (392, 345)]
    canh_xa = [(0, 70), (36, 22), (78, 40), (135, 62), (176, 96), (240, 160), (290, 192), (350, 236), (378, 284), (370, 291.5), (358, 298), (348, 301.5), (330, 297), (318, 292.5), (311, 294), (299, 282.5), (287, 272.5), (281, 285), (277, 297), (262, 300), (257, 299),
               (260, 291), (254, 293), (257, 276), (251, 281), (254, 268), (253, 258), (249, 250), (247.5, 265), (243, 279), (237, 289), (225, 276), (205, 262), (190, 255), (145, 250), (90, 208), (42, 145)]  # vien duoi theo sat mao, co va giap vai
    chan_gan = [(398, 500), (440, 503), (448, 522), (418, 535), (402, 552), (414, 578), (402, 586), (384, 570), (386, 610), (345, 608), (340, 585), (322, 578), (326, 555), (352, 538), (385, 520)]
    chan_xa = [(298, 492), (350, 488), (350, 502), (325, 515), (328, 552), (308, 556), (298, 535), (276, 545), (268, 568), (248, 562), (248, 528), (268, 510), (292, 505)]
    than_dg = [(140, 250), (300, 250), (400, 265), (420, 340), (470, 380), (494, 392), (532, 409), (590, 416), (571, 428), (601, 443), (580, 449), (587, 463), (548, 458), (540, 470), (500, 478), (474, 476), (470, 528), (420, 530), (380, 500), (300, 500), (250, 420), (140, 415)]  # gom ca lop long phu goc duoi
    # canh: goc canh giu ca o than de khi vay khong ho
    than, gan_ = tach_mem(im, canh_gan, [(320, 345), (395, 345), (420, 372), (470, 398), (520, 402), (560, 425), (505, 450), (470, 472), (380, 455)])
    than = than.copy(); giu = muot(1 - (r_((400, 335)) - 34) / 16) * M(canh_gan, .8) * M(than_dg, 2)  # chi trong dang than: khong lo cui canh; than = (than * (1 - giu[..., None]) + im * giu[..., None]).astype(np.float32)
    mx = M(canh_xa, .7); xa = than.copy(); xa[..., 3] *= mx; than[..., 3] *= 1 - mx  # goc canh xa nam khuat sau than, khong can giu manh nao tren than
    than, c1 = tach_mem(than, chan_gan, than_dg); than, c2 = tach_mem(than, chan_xa, than_dg)
    # bo manh vun (vien canh con sot o lop than): chi giu mang lien lon nhat
    def lon(q):
        n, nh, tk, _ = cv2.connectedComponentsWithStats((q[..., 3] > 16).astype(np.uint8)); q = q.copy(); q[..., 3] *= cv2.dilate((nh == 1 + tk[1:, 4].argmax()).astype(np.uint8), np.ones((3, 3), np.uint8)); return q
    than, xa = lon(than), lon(xa)
    # mep lung duoi goc canh gan bi rang cua: lam tron
    min_ = np.clip((cv2.GaussianBlur(than[..., 3], (0, 0), 1.6) - 110) * 2, 0, 255); kv = np.clip(cv2.dilate(M(canh_gan, 0), np.ones((9, 9), np.uint8)) * (xx > 402), 0, 1); than[..., 3] = than[..., 3] * (1 - kv) + np.minimum(than[..., 3], min_) * kv
    # goc canh xa ve them phan khuat sau dau (lay van long ngay canh do), de canh vay khong ho khe giua mao va canh
    them = M([(212, 240), (262, 250), (345, 262), (385, 300), (370, 330), (300, 335), (262, 310), (225, 275)], 1.5) * (cv2.dilate((than[..., 3] > 120).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)
    van = cv2.warpAffine(xa, np.float32([[1, 0, 22], [0, 1, 34]]), (w, h)); van2 = cv2.warpAffine(xa, np.float32([[1, 0, 44], [0, 1, 66]]), (w, h))
    van = np.where(van[..., 3:] > 200, van, van2); k = (them * (van[..., 3] > 200))[..., None].astype(np.float32); van[..., :3] *= .9
    ax = xa[..., 3:] / 255 * (1 - k * (xa[..., 3:] < 250) * .5); xa = np.dstack([xa[..., :3] * ax + van[..., :3] * (1 - ax) * (k > 0) + xa[..., :3] * (1 - ax) * (k == 0), np.maximum(xa[..., 3], van[..., 3] * k[..., 0])]).astype(np.float32)  # va nam DUOI canh that, khong ho ke
    # bay long duoi: moi chiec mot lop, xuong 5 khop
    duoi = muot((xx - 462) / 10) * muot((yy - 340) / 8) * (1 - M(than_dg, .7)) * (1 - M(canh_gan, 1.5)); duoi = np.clip(duoi, 0, 1)
    # chiec long keo them vao duoi than (bi than che luc dung yen) de khi uon khong ho khe o goc
    rong = cv2.dilate((duoi > .5).astype(np.uint8), np.ones((27, 27), np.uint8)) * (xx > 438)
    d_img = than.copy(); d_img[..., 3] *= np.maximum(duoi, rong); than = than.copy(); than[..., 3] *= 1 - duoi
    C = lambda *a: Chi(h, w, *a)
    # duong xuong do dung song long tren hinh (soi phong to 3 lan); ban kinh theo be ngang long tung doan
    chi = [C('f', [(497, 474), (510, 495), (528, 519), (552, 548), (575, 568), (600, 588)], [13, 14, 16, 18, 20, 16], 3),
           C('g', [(476, 468), (484, 488), (495, 511), (505, 528), (523, 553)], [11, 11, 13, 14, 12], 3),
           C('e', [(520, 470), (550, 497), (580, 520), (633, 553), (677, 571), (727, 588)], [16, 17, 20, 24, 26, 18], 4),
           C('d', [(535, 463), (570, 489), (607, 510), (667, 530), (733, 531), (797, 553), (852, 605)], [20, 22, 25, 30, 34, 38, 20], 5),
           C('a', [(525, 424), (560, 433), (597, 435), (637, 423), (668, 405), (715, 384)], [9, 10, 12, 17, 20, 12], 4),
           C('b', [(535, 440), (570, 450), (633, 457), (680, 450), (747, 417), (813, 392), (903, 400)], [14, 16, 22, 26, 32, 34, 18], 5),
           C('c', [(530, 458), (587, 470), (647, 488), (713, 483), (797, 467), (877, 485), (943, 538)], [18, 22, 30, 34, 38, 40, 20], 5)]
    _, lop = tach_chi(d_img, [(0, 0), (436, 0), (436, h), (0, h)], chi, .08)
    chung = [('than', (400, 400), 1.)]
    D_ = np.stack([c.d for c in chi])
    for i, (c, q) in enumerate(zip(chi, lop)):  # phan goc khuat duoi than chi giu dai hep quanh song long; soi long cua chiec ben canh lot sang (manh, sat ranh) thi bo
        q[..., 3] *= 1 - M(than_dg, 1) * muot((c.d - .55) / .2); khac = np.delete(D_, i, 0).min(0); ranh = (c.d > .62) & (khac < 1.35)
        mo_ = cv2.morphologyEx((q[..., 3] > 90).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(2, (7, 7))).astype(np.float32); q[..., 3] *= np.where(ranh, cv2.GaussianBlur(cv2.dilate(mo_, np.ones((3, 3), np.uint8)), (0, 0), .8), 1)
    for q in lop:  # vun long lac sang chi khac se bay rieng thanh dom: bo
        n, nh, tk, _ = cv2.connectedComponentsWithStats((q[..., 3] > 16).astype(np.uint8)); q[..., 3] *= cv2.dilate(np.isin(nh, [i for i in range(1, n) if tk[i, 4] > 220]).astype(np.uint8), np.ones((3, 3), np.uint8))
    # moi long la MOT dai lien tuc theo duong xuong (phep D): khong con khop noi nen khong gay khuc
    ds = [('d' + c.ten, q, [('d' + c.ten, c.C[0], np.clip(c.s, 0, 1), c.C[np.linspace(0, 63, 22).round().astype(int)])] + chung) for c, q in zip(chi, lop)]
    canh = lambda t, vai: [(t, vai, 1.)] + chung  # canh: phep V, canh3() trong boss-gl.js tu tinh doc theo sai canh
    co = np.clip(1 - muot((xx - 270) / 75), 0, 1) * muot(1 - (yy - 425) / 35) * muot((yy - 235) / 25); co = co.astype(np.float32)
    dau = (np.clip(1 - muot((xx - 235) / 55), 0, 1) * M([(135, 250), (300, 250), (305, 330), (270, 400), (210, 420), (135, 415)], 8)).astype(np.float32)
    k_than = [('mao', (235, 320), M([(140, 250), (255, 248), (270, 300), (200, 320), (150, 340)], 7)), ('ham', (205, 382), M([(140, 381), (170, 380), (205, 384), (200, 400), (165, 412), (140, 405)], 3)),
              ('dau', (275, 355), dau), ('co', (350, 385), co), ('nguc', (370, 420), M(bau(365, 420, 55, 60), 20)), ('lung', (470, 420), M([(445, 385), (600, 410), (590, 460), (470, 470)], 16))] + chung
    chan = lambda t, hong, co_: [(t + 'v', co_, muot((r_(hong) - np.hypot(co_[0] - hong[0], co_[1] - hong[1]) + 14) / 26).astype(np.float32)), (t, hong, muot((yy - hong[1] - 8) / 40).astype(np.float32))] + chung
    L.xuat('kimphuong', [('xa', xa, canh('x', (345, 292)))] + ds + [('c2', c2, chan('m', (340, 478), (305, 515))), ('than', than, k_than), ('c1', c1, chan('n', (428, 488), (385, 538))),
                         ('gan', gan_, canh('g', (400, 335)))], chat=84, buoc=16)
    thu_tam('kimphuong')

def bangphuong():
    im = bangphuong_goc()
    trai = [(45, 18), (105, 30), (135, 75), (195, 132), (212, 190), (250, 250), (260, 330), (210, 345), (185, 400), (180, 455), (150, 430), (110, 390), (55, 330), (38, 250), (40, 150)]
    phai = [(580 - x, y) for x, y in trai]
    _chim('bangphuong', im, (255, 268), (325, 268), trai, phai, (290, 232), [(0, 0), (580, 0), (580, 410), (355, 415), (315, 465), (268, 465), (222, 415), (0, 410)],
          [('a', [(268, 410), (230, 462), (190, 500), (162, 530), (165, 565)], 30, 3), ('b', [(272, 425), (232, 490), (200, 550), (185, 600), (195, 640)], 40, 4), ('c', [(288, 440), (282, 530), (280, 610), (295, 660), (312, 710)], 45, 4),
           ('d', [(300, 430), (312, 500), (350, 580), (385, 615), (412, 640)], 40, 4), ('e', [(312, 415), (345, 450), (375, 470), (392, 510), (392, 560)], 28, 3)], nguong=(45, 130), quang=(70, 170, 255), dam=.38)

def tinh():
    """anh tinh du phong (may khong co WebGL2 thi nhap nho): quay sang TRAI nhu luoi, bo dau sao, canh dai toi da 420 px"""
    def nguon(f, quay=False):
        im = doc(f)
        if im.shape[0] == 1024: im[850:960, 850:960, 3] = 0  # dau sao Gemini
        return lat(im) if quay else im
    ds = dict(trephale=trephale_goc(), longden=nguon('chuga/ca/long-den-to.webp'), tiemkich=nguon('chuga/xe/mb-tiem-kich.webp', True), bangphuong=bangphuong_goc(), phaodai=nguon('chuga/phao-dai-bay.webp', True),
              mapmay=nguon('chuga/ca/map-may-to.webp'), kimphuong=kimphuong_goc(), xeden=nguon('chuga/xe/trum-xe-den.webp', True), xedo=nguon('chuga/xe/trum-xe-do.webp'))
    for ten, im in ds.items():
        im = got(im, 4); k = min(1, 420 / max(im.shape[:2])); q = Image.fromarray(to(im, k, .25).clip(0, 255).round().astype(np.uint8)); f = os.path.join(L.RA, f'tinh-{ten}.webp')
        q.save(f, quality=84, method=6, alpha_quality=90); print(ten, q.size, os.path.getsize(f) // 1024, 'KB')

if __name__ == '__main__':
    for t in sys.argv[1:] or ['trephale', 'kimphuong', 'bangphuong', 'tinh']: globals()[t]()
