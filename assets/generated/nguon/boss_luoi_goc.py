# Anh goc lam viec cua cac boss sinh vat (dung chung cho boss_luoi_cu.py va boss_luoi_moi.py): cat khung dep nhat tu hinh chu du an gui,
# tach nen, xoa dau sao, LAT cho quay sang TRAI (quy uoc cua boss-gl.js), phong net. Toa do khop o hai tep kia tinh tren anh nay.
import os
import cv2, numpy as np
from PIL import Image
from boss_lib import A, doc, o, nhan, chia, phong
from boss_dai import khung_rong, tach_hong, lon_nhat

def rgb(f): return np.array(Image.open(os.path.join(A, f)).convert('RGB')).astype(np.float32)
def got(im, le=24):
    """cat sat phan co hinh roi them le trong suot"""
    ys, xs = np.where(im[..., 3] > 8); return np.pad(im[ys.min():ys.max() + 1, xs.min():xs.max() + 1], ((le, le), (le, le), (0, 0)))
def to(im, k, net=.5): return chia(phong(nhan(im), k, net)).astype(np.float32)
def lat(im): return im[:, ::-1].copy()

def nen_den(im):
    """nen den co quang -> trong suot theo do sang; than dac o cho sang, chi lap lo nho ben trong (khong lap nen giua canh va duoi)"""
    mx = cv2.GaussianBlur(im.max(2), (0, 0), .6); a = np.clip((mx - 34) / 110, 0, 1); dac = (mx > 92).astype(np.uint8)
    n, nh, tk, _ = cv2.connectedComponentsWithStats(1 - dac, connectivity=4); nho = np.isin(nh, [i for i in range(1, n) if tk[i, 4] < 60]); dac = np.maximum(dac, nho.astype(np.uint8))
    n, nh, tk, _ = cv2.connectedComponentsWithStats(cv2.dilate(dac, np.ones((3, 3), np.uint8))); lon = nh == 1 + tk[1:, 4].argmax()
    a = np.maximum(a, (dac & lon) * 1.0); a *= np.clip(cv2.GaussianBlur(cv2.dilate(lon.astype(np.float32), np.ones((21, 21), np.uint8)), (0, 0), 5) * 1.2, 0, 1)
    c = np.clip(im / np.maximum(a, .3)[..., None], 0, 255); c = c * (1 - (dac & lon)[..., None]) + im * (dac & lon)[..., None]
    return np.dstack([c, a * 255]).astype(np.float32)

def bachtuoc_goc():
    return to(got(lon_nhat(o(doc('boss/bach-tuoc-01.webp'), 4, 2, 5)[40:340])), 2.7, .6)
def phuong_goc():
    return to(got(lon_nhat(o(doc('boss/phuong-hoang-01.webp'), 4, 2, 0)[20:350])), 2.6, .6)
def rongbien_goc():
    return to(got(lat(chia(khung_rong(1)[0])), 16), 1.6, .4)
def huyenquy_goc():
    return to(got(doc('chuga/linh/huyen-quy.webp')), .9, .25)
def cocvang_goc():
    im = tach_hong(rgb('nguon/coc-vang-goc.webp'))
    return to(got(lat(im)), .85, .2)
def hoanglong_goc():
    return to(got(lat(tach_hong(rgb('nguon/hoang-long-goc.webp')))), .85, .2)
def trephale_goc():
    return to(got(doc('chuga/ca/tre-pha-le-to.webp')), .95, .2)
def _chim(f, i):
    s = rgb(f); w = s.shape[1] / 5; return to(got(nen_den(s[150:620, int(i * w):int((i + 1) * w)]), 14), 2.15, .45)
def xoa_sao_hong(im, cx=1224, cy=636, r=52):
    """dau sao mo (phu trang ban trong suot) de len nen hong va mep long duoi: nua DUOI nam tron tren nen hong nen do duoc do phu s, doi xung len
    nua tren roi go phu ra (goc = (thay - s*255)/(1-s)), khong khoet vao long"""
    q = im.copy(); o = q[cy - r:cy + r + 1, cx - r:cx + r + 1]; g = o[r:, :, 1]
    s = np.clip((g - 4) / 251, 0, .5); s[s < .012] = 0; s[g > 150] = 0; s = np.vstack([s[::-1], s[1:]])[..., None]
    q[cy - r:cy + r + 1, cx - r:cx + r + 1] = np.clip((o - s * 255) / (1 - s), 0, 255); return q
def kimphuong_goc():
    """hinh Kim Phuong moi cua chu du an (nguon/kimphuong-moi.webp, nen hong, quay trai)"""
    im = tach_nen_hong(xoa_sao_hong(rgb('nguon/kimphuong-moi.webp'))); n, nh, tk, _ = cv2.connectedComponentsWithStats((im[..., 3] > 20).astype(np.uint8))
    im[..., 3] *= np.isin(nh, [i for i in range(1, n) if tk[i, 4] > 60])
    return to(got(im, 20), .86, .3)
def tach_nen_hong(im):
    """nhu boss_dai.tach_hong nhung khong khoet dia o goc phai duoi; long duoi mo tron voi hong duoc go mau thanh vang ban trong, khong am hong"""
    r, g, b = im[..., 0], im[..., 1], im[..., 2]; nen = np.median(np.concatenate([im[:30].reshape(-1, 3), im[:, :60].reshape(-1, 3)]), 0)
    am = np.minimum(r, b) - g; a = np.clip(1 - (am - 14) / (min(nen[0], nen[2]) - nen[1] - 34), 0, 1); a[a < .07] = 0
    mau = np.clip((im - (1 - a[..., None]) * nen) / np.maximum(a, .12)[..., None], 0, 255)
    bien = cv2.erode((a > .95).astype(np.uint8), np.ones((5, 5), np.uint8)) == 0
    du = np.clip(np.minimum(mau[..., 0], mau[..., 2]) - mau[..., 1], 0, None); du = np.where(bien, du, du * .5)
    mau[..., 0] -= du; mau[..., 2] -= du
    mau[..., 2] = np.where(bien, np.minimum(mau[..., 2], mau[..., 1] * .72 + 6), mau[..., 2])  # mep khong con sac tim/hong
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; a[(np.hypot(xx - 1224, yy - 636) < 52) & (a < .35)] = 0  # tan du dau sao
    return np.dstack([mau.clip(0, 255), a * 255]).astype(np.float32)
def bangphuong_goc(): return _chim('chuga/dot2/chim/chim-02.webp', 3)

# ===== Chi nhieu khop (xuc tu, duoi, chan, rau): moi chi mot lop rieng, n khop noi tiep nhu duoi Ngan Ho =====
from boss_lib import duong, gan
import boss_luoi as L
def muot(v): v = np.clip(v, 0, 1); return v * v * (3 - 2 * v)
def da_giac(h, w, ds, mo=0): return L.mem(h, w, ds, mo)

class Chi:
    """ds: duong xuong tu goc toi ngon (px), r: ban kinh (so hoac [goc .. ngon]); s: 0 o goc, 1 o ngon; d: khoang cach chia ban kinh"""
    def __init__(s, h, w, ten, ds, r, n=3, tu=.06, den=.8):
        C, dai = duong(ds, 64); S, _, d = gan(C, h, w); s.s = (S / 63).astype(np.float32); r = [r, r] if np.isscalar(r) else r
        s.d = d / np.interp(s.s * (len(r) - 1), np.arange(len(r)), r).astype(np.float32); s.C, s.ten, s.n, s.tu, s.den = C, ten, n, tu, den
    def khop(s, mo=None):
        """[(ten<k>, tam, trong so)] tu NGON ve GOC (thu tu ap dung: ngon truoc, goc sau = xuong noi tiep dung)"""
        u = np.linspace(s.tu, s.den, s.n); buoc = (s.den - s.tu) / max(1, s.n - 1) if s.n > 1 else .4; ra = []
        for k in range(s.n - 1, -1, -1):
            w = muot((s.s - u[k] + buoc * .4) / (buoc * .8)) if k else muot((s.s - .01) / max(.04, u[0] + buoc * .4 - .01))
            tam = s.C[int(round(u[k] * 63))]; ra.append((f'{s.ten}{k}', (float(tam[0]), float(tam[1])), w.astype(np.float32) if mo is None else (w * mo).astype(np.float32)))
        return ra

def tach_chi(im, than, chi, goc=.16):
    """than: da giac phan than dung yen; moi diem anh NGOAI than thuoc ve chi gan nhat (khong sot manh nao), chi thua them phan goc nam trong than.
    Tra ve (hinh than, [hinh tung chi])"""
    h, w = im.shape[:2]; trong = da_giac(h, w, than, 0) > .5; D = np.stack([c.d for c in chi]); gn = D.argmin(0); ra = []; bo = np.zeros((h, w), np.float32)
    for i, c in enumerate(chi):
        cua = (gn == i) & ~trong; m = cua | (trong & (c.d < .8) & (c.s < goc))
        m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .7); m = np.maximum(m, ((cua) & (im[..., 3] > 0)).astype(np.float32))
        q = im.copy(); q[..., 3] *= np.clip(m, 0, 1); ra.append(q); bo = np.maximum(bo, (cua & (c.s > goc)).astype(np.float32))
    t = im.copy(); t[..., 3] *= 1 - cv2.GaussianBlur(bo, (0, 0), .7); return t, ra
