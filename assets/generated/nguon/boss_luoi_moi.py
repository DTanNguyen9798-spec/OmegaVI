# Luoi bien dang cho 3 boss sinh vat moi (chi ban DEV, BOSS2.md): trephale, kimphuong, bangphuong; va anh tinh du phong tinh-<ten>.webp cho ca 9 boss moi.
# Chuyen dong o dev/boss-cu-3.js (ten khop phai trung). Chay: python3 boss_luoi_moi.py [trephale kimphuong bangphuong tinh]
import os, sys
import cv2, numpy as np
from PIL import Image
import boss_luoi as L
from boss_luoi_goc import *
from boss_dai import va
from boss_lib import chong, doc
from boss_luoi_cu import bau, roi, tach_mem, doan

L.RA = os.environ.get('RA', os.path.join(A, 'boss'))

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

def _chim(ten, im, vai_t, vai_p, canh_t, canh_p, dau, than_duoi, duoi, vong=None, nguong=(40, 120), quang=(255, 190, 80), dam=.5, bu=None):
    """chim nhin truoc mat: hai canh (hai khuc), duoi nhieu long (chuoi khop), dau, nguc, chan"""
    h, w = im.shape[:2]; M = lambda ds, mo: L.mem(h, w, ds, mo)
    # quang mo ve san trong hinh se bi cat ngang khi canh vay (bong ma): bo het, ve lai mot vung sang tron sau lung
    im = im.copy(); im[..., 3] *= muot((im[..., 3] - nguong[0]) / (nguong[1] - nguong[0]))
    goc = im; ds_vong = []
    if vong is not None:
        rm = cv2.GaussianBlur(((Chi(h, w, 'o', vong, 15, 1).d < 1)).astype(np.float32), (0, 0), 1.5)
        q = im.copy(); q[..., 3] *= rm; goc = chia(va(nhan(im), (rm > .25).astype(np.float32))).astype(np.float32); ds_vong = [('vong', q, [('vong', (305, 530), 1.), ('than', (300, 330), 1.)])]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); sang = 1.
    chung = [('than', (300, 330), 1.)]; canhs = []; than = goc.copy()
    for t, ds, vai in (('t', canh_t, vai_t), ('p', canh_p, vai_p)):
        m = M(ds, 2.0) * sang; q = goc.copy(); q[..., 3] *= m
        gan_vai = muot(1 - (np.hypot(xx - vai[0], yy - vai[1]) - 25) / 45)  # goc canh giu ca o lop than de khong ho khi vay
        than[..., 3] *= 1 - m * (1 - gan_vai)
        r = np.hypot(xx - vai[0], yy - vai[1]); k = muot(r / 70).astype(np.float32); ngoai = muot((r - 95) / 80).astype(np.float32); mut = muot((r - 165) / 70).astype(np.float32); duoi_canh = muot((yy - vai[1] - 20) / 60).astype(np.float32)
        xa = vai[0] + (-1 if t == 'p' else 1) * -1
        canhs.append((t, q, [(t + 'l', (vai[0], vai[1] + 110), duoi_canh), (t + '2', (vai[0] + (-110 if t == 't' else 110), vai[1] - 45), mut), (t + '1', (vai[0] + (-70 if t == 't' else 70), vai[1] - 20), ngoai), (t, vai, k)] + chung))
    sau = None
    if bu:  # tia sang sau than nam duoi canh: noi lai trong mot dia quanh than, de canh nang len khong lo khoang toi
        cx, cy, R = bu; mk = np.clip(M(canh_t, 0) + M(canh_p, 0), 0, 1); nen = chia(va(nhan(goc), cv2.dilate(mk, np.ones((5, 5), np.uint8)))).astype(np.float32)
        d = muot((R - np.hypot(xx - cx, yy - cy)) / 45) * muot((yy - cy + 95) / 40) * mk
        nen[..., :3] = cv2.GaussianBlur(nen[..., :3], (0, 0), 3); nen[..., 3] = cv2.GaussianBlur(nen[..., 3], (0, 0), 4) * d; sau = nen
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
    if sau is not None: q = chia(chong(nhan(q), nhan(sau))).astype(np.float32)
    L.xuat(ten, [('quang', q, [('tho', (w / 2, dau[1] + 95), 1.), ('than', (300, 330), 1.)])] + canhs + ds_duoi + [('than', than, k_than)] + ds_vong)

def kimphuong():
    im = kimphuong_goc()
    trai = [(25, 30), (150, 45), (160, 110), (205, 155), (232, 235), (278, 262), (272, 330), (248, 362), (180, 362), (105, 330), (60, 260), (25, 180)]
    phai = [(610 - x, y) for x, y in trai]
    _chim('kimphuong', im, (262, 275), (348, 275), trai, phai, (305, 245), [(0, 0), (611, 0), (611, 495), (450, 490), (375, 428), (335, 478), (278, 478), (235, 428), (165, 490), (0, 495)],
          [('a', [(285, 420), (245, 500), (180, 540), (140, 600), (132, 665)], 45, 4), ('b', [(292, 440), (255, 530), (215, 610), (200, 690), (215, 765)], 45, 4), ('c', [(305, 450), (305, 540), (292, 640), (300, 740), (325, 830)], 55, 4),
           ('d', [(318, 440), (355, 520), (345, 600), (352, 665), (338, 690)], 28, 3), ('e', [(325, 430), (370, 520), (405, 610), (405, 700), (388, 780)], 45, 4), ('f', [(335, 420), (390, 490), (445, 550), (470, 625), (478, 690)], 40, 4)],
          vong=[(255, 622), (330, 612), (405, 594), (460, 568), (495, 540), (498, 510), (478, 500)], nguong=(105, 200), quang=(255, 192, 70), dam=.55, bu=(305, 360, 190))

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
