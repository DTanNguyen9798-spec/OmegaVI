# Xich Phuong tu dai tu the chu du an gui (chuga/linh/phuong-dai.jpg, nen den) -> WebP dong 36 khung nen trong suot. Chi DEV.
# Can numpy, pillow, opencv. Chay: python3 phuong_dai.py
# Dung 9 tu the dau (tu the 10 gan trung tu the 9 va dinh dau sao o goc anh). Khung giua hai tu the noi suy theo dong quang (DIS).
import os
import cv2, numpy as np
from PIL import Image

A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = os.path.join(A, 'chuga', 'linh')
anh = np.array(Image.open(os.path.join(G, 'phuong-dai.jpg')).convert('RGB'))
O = [(x, 0) for x in (135, 405, 668, 938, 1205)] + [(x, 378) for x in (135, 405, 672, 940)]  # tam ngang, mep tren cua o
R, C = 270, 372
nen = cv2.copyMakeBorder(anh, 40, 60, 60, 60, cv2.BORDER_CONSTANT)
def o(x, y): return nen[y + 40:y + 40 + C, x + 60 - R // 2:x + 60 + R // 2]
# can cac tu the theo giap nguc (phan it doi nhat)
mau = cv2.cvtColor(o(*O[0]), cv2.COLOR_RGB2GRAY)[95:165, 105:165]
khung = []
for x, y in O:
    k = cv2.matchTemplate(cv2.cvtColor(o(x, y), cv2.COLOR_RGB2GRAY), mau, cv2.TM_CCOEFF_NORMED)
    _, diem, _, (mx, my) = cv2.minMaxLoc(k[60:135, 75:135]); mx += 75; my += 60
    khung.append(o(x + mx - 105, y + my - 95).astype(np.float32))

def tach(f):
    """nen den -> trong suot; than (vung sang kin) giu dac"""
    m = f.max(2); a = np.clip((m - 14) / 80, 0, 1)
    dac = cv2.morphologyEx((m > 70).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    a = np.maximum(a, cv2.GaussianBlur(cv2.erode(dac, np.ones((3, 3), np.uint8)).astype(np.float32), (3, 3), 0))
    mau_ = np.clip(f / np.maximum(a, .25)[..., None], 0, 255)
    return Image.fromarray(np.dstack([mau_, a * 255]).round().astype(np.uint8))

dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(0)
def giua(p, q, t):
    gp, gq = (cv2.cvtColor(v.astype(np.uint8), cv2.COLOR_RGB2GRAY) for v in (p, q))
    pq, qp = dis.calc(gp, gq, None), dis.calc(gq, gp, None)
    yy, xx = np.mgrid[0:C, 0:R].astype(np.float32)
    keo = lambda v, f, s: cv2.remap(v, xx - f[..., 0] * s, yy - f[..., 1] * s, cv2.INTER_LINEAR)
    A_, B_ = keo(p, pq, t), keo(q, qp, 1 - t)
    # canh vung manh thi hai ben lech nhau -> tron se ra bong doi: cho do lay han ben gan hon
    lech = np.clip((cv2.GaussianBlur(np.abs(A_ - B_).mean(2), (0, 0), 5) - 18) / 30, 0, 1)[..., None]
    return (A_ * (1 - t) + B_ * t) * (1 - lech) + (A_ if t <= .5 else B_) * lech

ra = [tach(giua(khung[i], khung[(i + 1) % len(khung)], j / 4) if j else khung[i]) for i in range(len(khung)) for j in range(4)]
ra[0].save(os.path.join(G, 'phuong-bay.webp'), save_all=True, append_images=ra[1:], duration=45, loop=0, quality=82, method=4)
ra[0].save(os.path.join(G, 'phuong-dung.webp'), quality=90, method=6)
ghep = Image.new('RGBA', (R * 9, C * 4), (40, 20, 50, 255))
for i, f in enumerate(ra): ghep.alpha_composite(f, (i % 9 * R, i // 9 * C))
ghep.convert('RGB').resize((R * 9 // 2, C * 2)).save('/tmp/phuong-xem.jpg')
print(len(ra), 'khung', os.path.getsize(os.path.join(G, 'phuong-bay.webp')) // 1024, 'KB')
