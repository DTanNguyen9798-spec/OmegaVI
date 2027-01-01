# Hai nguoi chia bai ban Long Ho Dai Chien (anh chu du an gui, goc-rongho, moi tam luoi 5x2; o cuoi moi tam co dau sao mo nen bo).
# Co thu nhat: tay-*.jpg (cu chi tay) + chia1-*.jpg (bieu cam). Co thu hai: chia2-*.jpg. Hai nguoi khong tron khung voi nhau. Bo chia-*.webp dau tien khong dung.
# Bo duong ke, tach nen theo mau nen, can than trung khung goc, can mau da; chia2 cat thap hon 9 diem cho mep ban trung cua co thu nhat.
# Chay: python3 assets/generated/nguon/rongho_chia.py  ->  dev/rongho/chia.webp (32 khung tay), chia_mat.webp (45 bieu cam), chia2.webp (45 khung)
import os, numpy as np, cv2
GOC = os.path.dirname(os.path.abspath(__file__))
W, H, COT = 260, 364, 8
def khung(tam, n, tep='tay', dy=4):  # n = 1..10
    im = cv2.imread(os.path.join(GOC, 'goc-rongho', f'{tep}-{tam}.jpg'))
    i = n - 1; x = round(i % 5 * 268.8) + 4; y = i // 5 * 378 + dy
    return im[y:y + H, x:x + W].astype(np.float32)
base = goc = khung('nghi', 9)
nen = lambda f: np.median(f[30:230, 3:22].reshape(-1, 3), 0)
BG = nen(base)
def dich(im, vung, base=None):  # tinh tien cho vung cua im trung vung cua khung goc
    x0, y0, x1, y1 = vung
    base = goc if base is None else base
    xam = lambda f: cv2.cvtColor(f[y0:y1, x0:x1].astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
    M = np.eye(2, 3, dtype=np.float32)
    _, M = cv2.findTransformECC(xam(base), xam(im), M, cv2.MOTION_TRANSLATION, (cv2.TERM_CRITERIA_COUNT | cv2.TERM_CRITERIA_EPS, 100, 1e-5), None, 5)
    return np.clip(cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE), 0, 255)
def lay(tam, n, tep='tay', dy=4, base=goc):
    im = dich(khung(tam, n, tep, dy), (60, 40, 200, 300), base)  # dau, vai, than
    ngau = lambda f: np.median(f[170:200, 112:158].reshape(-1, 3), 0)  # can mau theo da nguc (khong bi tay che khi vay)
    he = np.clip(ngau(base) / np.maximum(ngau(im), 1), .88, 1.12)
    return np.clip(im * he, 0, 255)
def dan(tam, n, elip):  # chi lay vung mat (elip) cua khung khac dan vao khung goc
    im = lay(tam, n)
    mat = np.zeros((H, W), np.float32); cv2.ellipse(mat, elip[:2], elip[2:], 0, 0, 360, 1, -1); mat = cv2.GaussianBlur(mat, (0, 0), 3)
    im = dich(im, (elip[0] - 40, elip[1] - 45, elip[0] + 40, elip[1] + 45))
    vung = mat > .6
    im = np.clip(im * np.clip(np.median(base[vung], 0) / np.maximum(np.median(im[vung], 0), 1), .85, 1.18), 0, 255)
    m = mat[..., None]
    return base * (1 - m) + im * m
MAT = (133, 120, 27, 37)  # tam, ban kinh vung mat o khung goc
nham = dan('nghi', 5, MAT)
ds = [base, dan('nghi', 6, MAT), nham, dan('nghi', 7, MAT),
      # vay tay: gio len (4..8), vay (9..15), ha xuong (16..19)
      *[lay('vay-1', n) for n in range(2, 10)], *[lay('vay-2', n) for n in range(1, 9)],
      # vo tay (20..27), moi (28..31)
      *[lay('vo', n) for n in range(2, 10)], *[lay('moi', n) for n in range(1, 5)]]
def nen_cong(f):  # nen co bong do (sang giua, toi mep): khop mat bac hai theo hai dai ben va mep tren
    y, x = np.mgrid[0:H, 0:W]
    A = np.stack([np.ones_like(x), x / W, y / H, (x / W) ** 2, (y / H) ** 2, x * y / W / H], 2).astype(np.float32)
    v = np.zeros((H, W), bool); v[2:290, 2:16] = v[2:290, -16:-2] = True; v[2:12, 2:-2] = True
    he = np.linalg.lstsq(A[v], f[v], rcond=None)[0]
    return A @ he
def alpha(f, ke=False):  # diem cach mau nen du xa la nguoi; lap lo ben trong; tu mep ban tro xuong giu nguyen
    d = np.linalg.norm(cv2.GaussianBlur(f, (0, 0), .8) - nen_cong(f), axis=2)
    a = (d > 17).astype(np.uint8)
    a[int(H * .86):] = 1
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, nhan, st, _ = cv2.connectedComponentsWithStats(a)
    a = (nhan == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    n, nhan, st, _ = cv2.connectedComponentsWithStats(1 - a)  # lo nho trong nguoi (toc, vay toi) lap lai; lo lon giua tay va than giu trong
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 220: a[nhan == i] = 1
    b, g, r = cv2.split(cv2.GaussianBlur(f, (0, 0), .8))  # ke hong giua toc, tay, than con do man: bo theo sac do
    if ke:  # chi co thu hai (nen do sang giua); chua khuon mat ra vi moi cung do
        do = (r > 3.2 * g) & (r > 45); do[int(H * .84):] = False; do[60:150, 92:170] = False
        a[do] = 0
    a = cv2.GaussianBlur(cv2.erode(a * 255, np.ones((2, 2), np.uint8)), (0, 0), .7)
    a[:, :3] = np.minimum(a[:, :3], 90); a[:, -3:] = np.minimum(a[:, -3:], 90)
    return a
def ghi(ten, ds, ke=False):
    ds = list(ds)
    hang = (len(ds) + COT - 1) // COT
    to = np.zeros((H * hang, W * COT, 4), np.uint8)
    for i, f in enumerate(ds):
        y, x = i // COT * H, i % COT * W
        a = alpha(f, ke)
        to[y:y + H, x:x + W] = np.dstack([f.astype(np.uint8), a])
        to[y:y + H, x:x + W][a == 0] = 0
    ra = os.path.join(GOC, '..', '..', '..', 'dev', 'rongho', ten)
    cv2.imwrite(ra, to, [cv2.IMWRITE_WEBP_QUALITY, 72])
    print(ten, len(ds), 'khung', os.path.getsize(ra), 'byte')
ghi('chia.webp', ds)
bo = lambda tep, tam, dy, b: [lay(t, n, tep, dy, b) for t in tam for n in range(1, 10)]
ghi('chia_mat.webp', bo('chia1', ['cho', 'cuoi', 'cuoi-to', 'buon', 'buon-2'], 4, goc))
goc2 = khung('cho', 1, 'chia2', 13)
def day(f):  # 7 hang cuoi cham duong ke cua luoi: keo hang tren xuong
    f[-8:] = f[-9]; return f
ghi('chia2.webp', map(day, bo('chia2', ['cho', 'cuoi', 'cuoi-to', 'buon', 'buon-cuoi'], 13, goc2)), ke=True)
