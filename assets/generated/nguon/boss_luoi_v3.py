# Luoi ban v3 (chuyen dong lien tuc, xem mythuat/boss2/CHUYEN-DONG.md) cho 5 boss sinh vat: bachtuoc phuong trephale canhatang nganho.
# Dung lai hinh va cach cat cua boss_luoi_cu.py, boss_luoi_moi.py, boss_luoi.py; chi doi khop: chuoi khop -> MOT dai D, canh -> phep V. Chuyen dong: dev/boss-v3-muot.js
# Chay: python3 boss_luoi_v3.py [ten...]. Chay lai tep cu cho 5 con nay se mat khop moi.
import os, sys, heapq
import cv2, numpy as np
import boss_luoi as L, boss_luoi_goc as G, boss_luoi_cu as CU, boss_luoi_moi as MOI
L.RA = os.environ.get('RA', os.path.join(L.A, 'boss'))
_xuat, _Chi = L.xuat, G.Chi
# duong xuong ve lai cho dung song hinh: (boss, chi) -> (diem, bo mat na cu)
DUONG = {('trephale', 'd'): ([(335, 300), (430, 275), (540, 252), (650, 270), (745, 325), (785, 410), (745, 485), (680, 520), (610, 550), (530, 610)], True),
         ('phuong', 'c'): ([(390, 605), (418, 650), (430, 715), (465, 762), (515, 782), (545, 830)], False)}
ten_ = ''
def dai(ten, ds, h, w, tu=0.):
    """khop D tren ca tam: s = vi tri gan nhat tren duong xuong, lam mem de khong co nep"""
    c = _Chi(h, w, ten, ds, 60, 2); s = cv2.GaussianBlur(c.s, (0, 0), 14); return (ten, c.C[0], np.clip(s, 0, 1), c.C[np.linspace(0, 63, 22).round().astype(int)])
class Chi(_Chi):
    def __init__(s, h, w, ten, ds, *a, **k):
        s.bo = False
        if (ten_, ten) in DUONG: ds, s.bo = DUONG[ten_, ten]
        super().__init__(h, w, ten, ds, *a, **k)
    def khop(s, mo=None):
        q = np.clip(s.s, 0, 1)
        if s.bo: q = cv2.GaussianBlur(q, (0, 0), 10)
        elif mo is not None: q = q * mo
        return [(s.ten, s.C[0], q.astype(np.float32), s.C[np.linspace(0, 63, 22).round().astype(int)])]
def theo_hinh(q, khop, k=3):
    """s tinh theo duong di BEN TRONG hinh (khong nhay qua ke ho giua vong cuon va than xuc tu): lan tu song ra moi diem anh, ngoai hinh lay cua diem gan nhat"""
    ten, goc, s, C = khop; h, w = s.shape; m = cv2.resize(q[..., 3], (w // k, h // k), interpolation=cv2.INTER_AREA) > 60; hh, ww = m.shape; D = np.full((hh, ww), 1e9); S = np.zeros((hh, ww), np.float32); hang = []
    u = np.linspace(0, len(C) - 1, 260); X = np.interp(u, np.arange(len(C)), C[:, 0]) / k; Y = np.interp(u, np.arange(len(C)), C[:, 1]) / k
    for a, x, y in zip(u / (len(C) - 1), X, Y):
        i, j = min(hh - 1, max(0, int(y))), min(ww - 1, max(0, int(x)))
        if D[i, j] > 0: D[i, j] = 0; S[i, j] = a; hang.append((0., i, j))
    heapq.heapify(hang)
    while hang:
        d_, i, j = heapq.heappop(hang)
        if d_ > D[i, j]: continue
        for a, b, c in ((1, 0, 1), (-1, 0, 1), (0, 1, 1), (0, -1, 1), (1, 1, 1.414), (1, -1, 1.414), (-1, 1, 1.414), (-1, -1, 1.414)):
            y, x = i + a, j + b
            if 0 <= y < hh and 0 <= x < ww and (n := d_ + c * (1 if m[y, x] else 12)) < D[y, x]: D[y, x] = n; S[y, x] = S[i, j]; heapq.heappush(hang, (n, y, x))
    mm = m.astype(np.float32) + 1e-3; S = cv2.GaussianBlur(S * mm, (0, 0), 2) / cv2.GaussianBlur(mm, (0, 0), 2); return ten, goc, cv2.resize(S, (w, h)).astype(np.float32), C
def loc(q, it=260):
    """bo vun nho bay rieng"""
    n, nh, tk, _ = cv2.connectedComponentsWithStats((q[..., 3] > 16).astype(np.uint8)); lon = [i for i in range(1, n) if tk[i, 4] > it]
    if not lon: return q
    q = q.copy(); q[..., 3] *= cv2.dilate(np.isin(nh, lon).astype(np.uint8), np.ones((3, 3), np.uint8)); return q
def do_canh(ten, im, vai, X, A_, B_, nghi):
    """in tham so dai, giua cho canh3()"""
    ys, xs = np.where(im[..., 3] > 90); q = np.radians(nghi); D = np.array(A_) * np.sin(q) + np.array(B_) * np.cos(q); e, f = np.linalg.inv(np.array([X, D]).T) @ (np.stack([xs, ys]) - np.array(vai)[:, None])
    dai_ = np.percentile(f, 99.8); v, c, r = [], [], []
    for a in np.arange(.05, .9, .1):
        m = np.abs(f / dai_ - a) < .05
        if m.sum() > 50: lo, hi = np.percentile(e[m], [2, 98]); v.append(a); c.append((lo + hi) / 2); r.append((hi - lo) / 2)
    k = np.polyfit(v, c, 1); print(f'  {ten}: dai {dai_:.0f} giua [{k[1]:.0f}, {k[0]:.0f}, {max(r) * 1.1:.0f}]')
def xuat(ten, lop, chat=86, **k):
    h, w = lop[0][1].shape[:2]; ra = []
    for t, im, khop in lop:
        khop = list(khop)
        if ten == 'phuong' and t in ('xa', 'gan'):
            khop = [('x' if t == 'xa' else 'g', khop[-2][1], 1.)] + khop[-1:]
            do_canh(t, im, *(((285, 425), (.93, .15), (.12, -1), (-.92, .2), 58) if t == 'xa' else ((325, 478), (.93, .37), (.1, -1), (.3, .42), 66)))
            if t == 'xa':  # canh xa keo dai ra sau lung va dau (lay van long ngay tren do) de khong ho ke khi vay
                v1 = cv2.warpAffine(im, np.float32([[1, 0, 8], [0, 1, 42]]), (w, h)); v2 = cv2.warpAffine(im, np.float32([[1, 0, 16], [0, 1, 84]]), (w, h)); v1 = np.where(v1[..., 3:] > 200, v1, v2); v1[..., :3] *= .88
                v1[..., 3] *= L.mem(h, w, [(175, 370), (305, 385), (335, 425), (335, 480), (225, 480), (185, 440)], 1); a_, b_ = im[..., 3:] / 255, v1[..., 3:] / 255; c_ = a_ + b_ * (1 - a_)
                im = np.dstack([(im[..., :3] * a_ + v1[..., :3] * b_ * (1 - a_)) / np.maximum(c_, 1e-3), c_ * 255]).astype(np.float32)
        if ten == 'bachtuoc' and len(khop[0]) > 3: khop[0] = theo_hinh(loc(im), khop[0])
        if ten == 'trephale':
            khop = [x for x in khop if x[0] != 'song']
            if t == 'than': d = khop.pop(0); i = [x[0] for x in khop].index('dau'); khop.insert(i, d)
        if ten == 'canhatang':
            sg = dai('song', [(330, 385), (600, 385), (850, 355), (1000, 290), (1100, 220), (1225, 145)], h, w); khop = [x for x in khop if x[0] not in ('than', 'duoi')]
            if t == 'vay': khop = [dai('vay', [(545, 470), (600, 545), (670, 600), (765, 645)], h, w)] + khop[1:]
            khop.insert(len(khop) - 1, sg)
        if ten == 'nganho' and t == 'duoi': khop = [dai('duoi', [(x + 70, y + 40) for x, y in [(200, 712), (140, 722), (80, 712), (46, 670), (40, 620), (66, 568), (92, 530), (90, 485)]], h, w)]
        ra.append((t, loc(im) if ten in ('bachtuoc', 'phuong') else im, khop))
    _xuat(ten, ra, chat, buoc=14 if ten == 'bachtuoc' else 20)
L.xuat = xuat
for m in (CU, MOI): m.Chi = Chi
if __name__ == '__main__':
    for ten_ in sys.argv[1:] or ['bachtuoc', 'phuong', 'trephale', 'canhatang', 'nganho']: {**vars(L), **vars(CU), **{k: v for k, v in vars(MOI).items() if k == 'trephale'}}[ten_]()
