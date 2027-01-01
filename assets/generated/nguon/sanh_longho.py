# Rong, ho o bang quang cao va o Rong Ho tren sanh DEV: 24 khung chuyen dong that tu CHINH hinh chu du an gui.
# Chay o thu muc goc: python3 assets/generated/nguon/sanh_longho.py   (can PIL, numpy, cv2)
# Cach lam: moi bo phan (ham, dau, rau, bom, tai, duoi, nguc, rua) co mat na mem rieng va chuyen dong rieng quanh khop cua no;
# cong truong dich chuyen lai roi lay mau nguoc mot lan. Moi ham la ham tuan hoan cua pha nen khung cuoi noi lien khung dau.
import numpy as np, cv2, os
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '../../..'); N = 24; COT = 6
RA = os.path.join(R, 'assets/generated/chuga/sanh'); os.makedirs(RA, exist_ok=True)
TAU = 2 * np.pi
Y, X = np.mgrid[0:1024, 0:1024].astype(np.float32)

def nap(f):
    a = np.asarray(Image.open(os.path.join(R, f)).convert('RGBA').resize((1024, 1024), Image.LANCZOS)).astype(np.float32) / 255
    a[..., :3] *= a[..., 3:]; return a  # nhan san alpha de khong lo vien
def da(pts, mem):  # mat na da giac, mep mem
    m = np.zeros((1024, 1024), np.float32); cv2.fillPoly(m, [np.array(pts, np.int32)], 1.); return cv2.GaussianBlur(m, (0, 0), mem)
def bau(x, y, rx, ry, mu=2):  # mat na bau duc
    return np.exp(-(((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2) ** (mu / 2))
def buoc(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
class T:  # truong dich chuyen cong don
    def __init__(s): s.x = np.zeros_like(X); s.y = np.zeros_like(X)
    def xoay(s, m, cx, cy, do):
        g = np.radians(do) * m; c, n = np.cos(g), np.sin(g); u, v = X - cx, Y - cy
        s.x += u * c - v * n - u; s.y += u * n + v * c - v
    def doi(s, m, dx, dy): s.x += m * dx; s.y += m * dy
    def co(s, m, cx, cy, k): s.x += m * (X - cx) * k; s.y += m * (Y - cy) * k
    def ve(s, a):  # lay mau nguoc: giai p = q + d(p) bang lap, de chuyen dong lon khong meo
        px, py = X - s.x, Y - s.y
        for _ in range(4): px, py = X - cv2.remap(s.x, px, py, 1), Y - cv2.remap(s.y, px, py, 1)
        return cv2.remap(a, px, py, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
def sang(a, m, k): a[..., :3] = a[..., :3] * (1 + m[..., None] * k)
def mat(a, x, y, r, mau, k):  # mat phat sang, chi sang tren than con thu
    g = np.exp(-((X - x) ** 2 + (Y - y) ** 2) / (2 * r * r)) * k
    for i in range(3): a[..., i] += g * mau[i] * np.clip(a[..., 3], 0, 1)

def rong_lua(a, p):  # rong lua nghieng (dev/rongho/rong.webp), mieng o ben trai
    t = T(); s = np.sin
    gam = .5 - .5 * np.cos(p)  # mot nhip: ham khep, ham mo het roi khep
    rau = da([(0, 200), (350, 200), (360, 285), (250, 300), (150, 330), (110, 372), (96, 430), (0, 430)], 9)
    di = np.hypot(X - 95, Y - 405); xa = buoc(di, 10, 300)
    t.doi(rau * xa, 20 * s(p - di * .012), 34 * s(p - di * .016 + .6))
    ham = da([(118, 560), (200, 560), (300, 470), (345, 430), (420, 520), (330, 610), (280, 740), (130, 720)], 20)
    t.xoay(ham, 372, 470, 5 - 15 * (1 - gam))
    mui = da([(40, 360), (200, 350), (290, 430), (260, 470), (60, 560)], 30); t.xoay(mui, 360, 430, 3.2 * gam)
    bom = buoc(X, 430, 800) * (1 - .8 * bau(590, 560, 130, 190)); b2 = buoc(Y, 330, 130) * buoc(X, 300, 460)
    t.doi(bom, 13 * s(p - X * .013 + Y * .006), 24 * s(p - X * .014))
    t.doi(b2, 13 * s(p - Y * .016 + 1), 7 * s(p - X * .01))
    day = buoc(Y, 640, 800); t.doi(day, 16 * s(p - X * .012), 11 * s(2 * p - X * .016))
    gay = da([(290, 560), (480, 500), (560, 620), (420, 640)], 25); t.doi(gay, 0, 12 * s(p + 1.5))
    t.xoay(1 - buoc(np.hypot(X - 600, Y - 640), 120, 480) * 0, 600, 700, 2.2 * s(p - .5))
    r = t.ve(a); lua = np.clip(.5 + .5 * s(p * 2 - X * .02 + Y * .013), 0, 1) ** 3 * buoc(X, 380, 640)
    sang(r, lua, .3); return r, (305, 372, 15, (1, .25, .1), .4 + .8 * gam)
def ho_bang(a, p):  # Ngan Ho (linh/ngan-ho.webp), mieng o ben trai
    t = T(); s = np.sin; gam = .5 - .5 * np.cos(p)
    dau = bau(430, 260, 300, 270, 4)
    ham = da([(262, 335), (318, 322), (392, 262), (412, 300), (404, 400), (330, 500), (255, 470)], 15)
    t.xoay(ham, 404, 300, 5 - 15 * (1 - gam))
    mui = da([(225, 130), (330, 110), (392, 200), (372, 232), (258, 292)], 24); t.xoay(mui, 420, 250, 4 * gam)
    t.xoay(dau, 600, 400, 3.4 * s(p - .9))
    vay = max(0, s(p * 2 + .4)) ** 3; tai = bau(655, 148, 62, 62, 4); t.xoay(tai, 590, 175, -20 * vay)
    duoi = da([(0, 440), (135, 440), (150, 600), (190, 690), (160, 770), (0, 740)], 16); cao = buoc(Y, 740, 440)
    t.xoay(duoi * (.25 + .75 * cao), 150, 715, 12 * s(p - 1.5 * cao))
    nguc = bau(690, 560, 260, 230); t.co(nguc, 690, 700, .028 * s(p + .5))
    bom = bau(600, 330, 190, 210) * (1 - dau * .3); t.doi(bom, 9 * s(p - X * .02 + Y * .02), 7 * s(p - Y * .024))
    rau = da([(262, 400), (420, 400), (500, 520), (330, 500), (280, 520)], 14); t.doi(rau, 8 * s(p - Y * .03), 3 * s(p))
    vai = bau(880, 560, 110, 380); t.doi(vai, 7 * s(p - Y * .012), 0)
    r = t.ve(a); xanh = np.clip((r[..., 2] - r[..., 0]) * 2.2 - .5, 0, 1) * buoc(X + .0 * Y, 690, 860) # net set quanh than: sang chop
    sang(r, xanh, .55 * max(0, s(p * 3)) ** 2 + .2)
    return r, (396, 145, 26, (.35, .95, 1), .35 + .75 * gam)
def rong_vang(a, p):  # Hoang Long (linh/hoang-long.webp), nhin thang
    t = T(); s = np.sin; gam = .5 - .5 * np.cos(p)
    dau = np.maximum(bau(487, 400, 190, 300, 4), da([(300, 20), (370, 20), (487, 200), (670, 20), (730, 20), (690, 260), (290, 260)], 24))
    bom = np.clip(bau(487, 300, 370, 270, 4) - bau(487, 390, 150, 230, 4), 0, 1)
    huong = np.sign(X - 487) * buoc(abs(X - 487), 60, 330)
    t.doi(bom, 10 * s(p - Y * .016), 24 * huong * s(p - abs(X - 487) * .014 + (X > 487) * .7))
    lua = bau(500, 150, 90, 130); t.doi(lua, 18 * s(p - Y * .02), 6 * s(p * 2 - Y * .02))
    ham = bau(487, 645, 120, 88, 4); t.doi(ham, 0, 26 * gam - 5)
    rau = bau(487, 690, 95, 80); t.doi(rau, 20 * s(p - Y * .02), 0)
    rt = da([(10, 400), (80, 400), (200, 500), (400, 470), (400, 540), (150, 560), (20, 500)], 10); t.doi(rt * buoc(X, 400, 60), 0, 34 * s(p + X * .012))
    rp = da([(600, 490), (700, 520), (950, 650), (950, 700), (800, 690), (600, 560)], 10); t.doi(rp * buoc(X, 600, 930), 0, 34 * s(p - X * .012 + 1))
    t.xoay(dau, 487, 760, 3 * s(p)); t.doi(dau, 0, -9 * s(p * 1 + 1.2))
    than = buoc(np.hypot((X - 487) / 1.05, (Y - 690)), 250, 330); g = np.arctan2(Y - 690, X - 487)
    t.co(than, 487, 800, .016 * s(p + .5))
    r = t.ve(a); chay = np.clip(s(g * 3 - p), 0, 1) ** 6 * than * buoc(Y, 430, 560); sang(r, chay, .75)
    mat(r, 421, 384, 20, (1, .85, .45), .2 + .8 * gam)
    return r, (594, 384, 20, (1, .85, .45), .2 + .8 * gam)

def xuat(ten, goc, ham, hop, cao, q, sua=None, lat=False):
    a = nap(goc)
    if sua: a = sua(a)
    x0, y0, x1, y1 = hop; k = cao / (y1 - y0); w, h = round((x1 - x0) * k), cao
    S = Image.new('RGBA', (w * COT, h * (N // COT)))
    for i in range(N):
        r, m = ham(a.copy(), TAU * i / N); mat(r, *m); r = np.clip(r, 0, 1); al = np.maximum(r[..., 3:], 1e-4)
        r[..., :3] = np.clip(r[..., :3] / al, 0, 1); im = Image.fromarray((r * 255).astype(np.uint8), 'RGBA').crop(hop).resize((w, h), Image.LANCZOS)
        if lat: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        S.paste(im, (i % COT * w, i // COT * h))
    f = f'{RA}/{ten}.webp'; S.save(f, quality=q, method=6, alpha_quality=80); print(ten, (w, h), S.size, os.path.getsize(f) // 1024, 'KB')
def bo_sao(a):  # Hoang Long: bo dau sao lap lanh bon canh ben trai
    m = np.zeros((1024, 1024), np.uint8); cv2.circle(m, (150, 418), 40, 255, -1); b = cv2.GaussianBlur(a, (0, 0), 30)
    u = cv2.GaussianBlur((m / 255).astype(np.float32), (0, 0), 5)[..., None]; v = a.copy()
    for k in range(4): v[..., k] = cv2.inpaint((a[..., k] * 255).astype(np.uint8), m, 9, cv2.INPAINT_TELEA) / 255
    return a * (1 - u) + v * u
if __name__ == '__main__':
    xuat('sanh-rong', 'dev/rongho/rong.webp', rong_lua, (0, 110, 1024, 910), 300, 74, lat=True)  # lat: nhin sang phai, doi dau voi ho
    xuat('sanh-ho', 'assets/generated/chuga/linh/ngan-ho.webp', ho_bang, (0, 50, 1000, 990), 340, 74)
    xuat('sanh-hoanglong', 'assets/generated/chuga/linh/hoang-long.webp', rong_vang, (0, 0, 1024, 1010), 360, 72, bo_sao)
