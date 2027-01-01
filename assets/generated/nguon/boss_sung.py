# Be sung, dan, no, xu, o sanh cua tro Boss Lon tu hinh chu du an gui (chuga/dot3, nen den). Chi DEV. Chay: python3 boss_sung.py
import os
import cv2, numpy as np
from PIL import Image
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
mo = lambda n: np.array(Image.open(os.path.join(A, n)).convert('RGB')).astype(np.float32)
doc = lambda n: bo_dau(mo(n))  # moi tam dot3 deu co dau sao o cung cho
ghi = lambda im, n, q=84: Image.fromarray(im.clip(0, 255).round().astype(np.uint8)).save(os.path.join(A, 'boss', n), quality=q, method=6)

def bo_dau(im):
    """bo dau sao goc duoi phai cua hang goc (noi lai nen xung quanh)"""
    m = np.zeros(im.shape[:2], np.uint8); cv2.circle(m, (1226, 638), 40, 255, -1)
    return cv2.inpaint(im.astype(np.uint8), m, 9, cv2.INPAINT_TELEA).astype(np.float32)

def tach(im):
    """than sung duc, quang sang ban trong suot"""
    mx = im.max(2); dac = (mx > 44).astype(np.uint8); dac = cv2.morphologyEx(cv2.morphologyEx(dac, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    ct, _ = cv2.findContours(dac, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); dac[:] = 0; cv2.drawContours(dac, [max(ct, key=cv2.contourArea)], -1, 1, -1)
    dac = cv2.GaussianBlur(cv2.erode(dac, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .8)
    h, w = mx.shape; yy, xx = np.mgrid[0:h, 0:w]; ria = np.clip(np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)) / 40, 0, 1)
    a = np.maximum(dac, np.clip((mx - 16) / 210, 0, 1) * ria); rgb = np.clip(im / np.maximum(a, .12)[..., None], 0, 255)
    return np.dstack([rgb, a * 255]).astype(np.float32)

def sung():
    """3 be sung xep ngang, moi o 360x520; tam xoay o (180, 330)"""
    im = doc('chuga/dot3/moi-00.webp'); S = np.zeros((520, 1080, 4), np.float32)
    for i, (x0, x1, cx, cy) in enumerate([(20, 445, 233, 443), (455, 880, 669, 440), (878, 1340, 1108, 438)]):
        o = tach(im[110:700, x0:x1]); k = .82; p = cv2.resize(o, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        M = np.float32([[1, 0, 180 - (cx - x0) * k], [0, 1, 330 - (cy - 110) * k]]); S[:, i * 360:(i + 1) * 360] = cv2.warpAffine(p, M, (360, 520))
    ghi(S, 'sung.webp', 88)

def o_den(ten, hop, co=200):
    """cat mot khung nen den, dat vao o vuong co x co, lam mo vien"""
    im = doc(ten)[hop[1]:hop[3], hop[0]:hop[2]]; h, w = im.shape[:2]; k = co / max(h, w); p = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    ra = np.zeros((co, co, 3), np.float32); y, x = (co - p.shape[0]) // 2, (co - p.shape[1]) // 2; ra[y:y + p.shape[0], x:x + p.shape[1]] = p
    ra = np.clip((ra - 7) * 1.03, 0, 255); yy, xx = np.mgrid[0:co, 0:co]; vien = np.clip(np.minimum(np.minimum(xx, co - 1 - xx), np.minimum(yy, co - 1 - yy)) / 10, 0, 1)
    return ra * vien[..., None]

def cot_khung(ten, n, y0, y1, hang=1, rong=1344, cao=756):
    """tim n hop bao tren mot hang: chia deu theo khoang trong"""
    im = doc(ten)[y0:y1]; s = (im.max(2) > 30).sum(0) > 1
    doan = []; x = 0
    while x < len(s):
        if s[x]:
            x2 = x
            while x2 < len(s) and s[x2:x2 + 6].any(): x2 += 1
            if x2 - x > 30: doan.append((x, x2))
            x = x2
        x += 1
    return doan

def fx():
    """dai hieu ung nen den (cong sang), o 200x200, 8 cot: hang 0 ten lua + 4 no; 1 qua cau + 4 no; 2 chum no 8; 3 chop nong 8"""
    S = np.zeros((800, 1600, 3), np.float32)
    def dat(hang, i, o): S[hang * 200:(hang + 1) * 200, i * 200:(i + 1) * 200] = o
    for h, ten, hop in [(0, 'chuga/dot3/moi-01.webp', [(62, 215, 208, 665), (235, 215, 560, 545), (550, 230, 800, 540), (808, 215, 1078, 540), (1090, 215, 1344, 540)]),
                        (1, 'chuga/dot3/moi-02.webp', [(40, 260, 200, 545), (225, 228, 472, 540), (475, 228, 740, 540), (740, 225, 1050, 540), (1055, 225, 1300, 540)])]:
        for i, b in enumerate(hop): dat(h, i, o_den(ten, b))
    for i in range(8): dat(2, i, o_den('chuga/dot3/moi-04.webp', (i * 168, 296, i * 168 + 168, 464)))
    for i in range(8): dat(3, i, o_den('chuga/dot3/moi-11.webp', (i % 4 * 336, 50 + i // 4 * 360, i % 4 * 336 + 336, 360 + i // 4 * 360)))
    ghi(S, 'fx.webp', 80)

def xu():
    """6 khung xu quay, nen trong suot, o 96x96 (tam xu giu nguyen ti le)"""
    im = doc('chuga/dot3/moi-05.webp'); S = np.zeros((96, 576, 4), np.float32); r = 122
    for i, (x0, x1) in enumerate([(50, 285), (320, 525), (570, 720), (775, 820), (875, 1028), (1072, 1298)]):
        cx, cy = (x0 + x1) // 2, 378; o = im[cy - r:cy + r, cx - r:cx + r]; m = (o.max(2) > 60).astype(np.uint8); m[:, :max(0, r - (x1 - x0) // 2)] = 0; m[:, r + (x1 - x0) // 2:] = 0
        ct, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); m[:] = 0; cv2.drawContours(m, [max(ct, key=cv2.contourArea)], -1, 1, -1)
        a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8) * 255
        S[:, i * 96:(i + 1) * 96] = cv2.resize(np.dstack([o, a]), (96, 96), interpolation=cv2.INTER_AREA)
    ghi(S, 'xu.webp', 86)

def cot():
    """cot sang vang boss vao tran, nen den: 3 tu the, o 200x600"""
    im = doc('chuga/dot3/moi-03.webp'); S = np.concatenate([cv2.resize(np.clip(im[0:756, x0:x1] - 8, 0, 255), (200, 600), interpolation=cv2.INTER_AREA) for x0, x1 in [(15, 255), (540, 805), (808, 1078)]], 1)
    yy = np.arange(600)[:, None]; S *= np.clip(np.minimum(yy * 2, 599 - yy) / 40, 0, 1)[..., None]; xx = np.arange(600) % 200; S *= np.clip(np.minimum(xx, 199 - xx) / 24, 0, 1)[None, :, None]
    ghi(S, 'cot.webp', 80)

if __name__ == '__main__': sung(); fx(); xu(); cot()
