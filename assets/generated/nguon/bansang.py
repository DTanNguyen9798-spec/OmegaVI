# Dung bo hinh ban bai tu anh chu du an gui (mau-ban-bai/): cat bo le trong suot, xoa dau sao goc duoi phai cua anh nen, nen webp.
# Chay: python3 bansang.py <thu muc anh goc> <assets/generated/bansang>
import sys
import numpy as np, cv2
from PIL import Image
goc, ra = sys.argv[1], sys.argv[2]

def nen(ten, cx, cy, r, nguon):
    a = cv2.cvtColor(np.array(Image.open(f'{goc}/{ten}.webp').convert('RGB')), cv2.COLOR_RGB2BGR)
    # dau sao: chep de mot mang sach (anh ban doi xung: lat mep trai; tham lap: lay mang ben canh), vien mo dan
    y0, y1, x0, x1 = cy - r, cy + r, cx - r, cx + r
    va = a[y0:y1, a.shape[1] - x1:a.shape[1] - x0][:, ::-1] if nguon == 'lat' else a[y0:y1, x0 - nguon:x1 - nguon]
    yy, xx = np.mgrid[-r:r, -r:r]
    m = np.clip((r - np.hypot(xx, yy)) / (r * .35), 0, 1)[..., None]
    a[y0:y1, x0:x1] = (va * m + a[y0:y1, x0:x1] * (1 - m)).astype(np.uint8)
    Image.fromarray(cv2.cvtColor(a, cv2.COLOR_BGR2RGB)).save(f'{ra}/{ten}.webp', quality=82, method=6)

def khung(ten, rong):
    im = Image.open(f'{goc}/{ten}.webp').convert('RGBA')
    p = np.array(im)
    p[p[..., 3] < 24] = 0  # bui trang gan trong suot quanh vien
    # chi giu khoi lon nhat (bo dau sao roi ben ngoai khung)
    _, nh, tk, _ = cv2.connectedComponentsWithStats((p[..., 3] > 0).astype(np.uint8))
    p[nh != 1 + np.argmax(tk[1:, cv2.CC_STAT_AREA])] = 0
    im = Image.fromarray(p)
    im = im.crop(im.getbbox())
    im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)
    im.save(f'{ra}/{ten}.webp', quality=88, method=6, exact=False)
    return im

nen('nen-bau-duc', 1290, 584, 62, 'lat')
nen('nen-maubinh', 1222, 634, 42, 100)
for ten, rong in (('bang-no-hu', 640), ('thanh-chip-dohoa', 520), ('khung-ten', 300), ('khung-avatar', 220)):
    im = khung(ten, rong)
    a = np.array(im)[..., 3]
    print(ten, im.size)
    if ten == 'khung-avatar':  # lo tron giua: tam va duong kinh, dung cho CSS
        _, nh = cv2.connectedComponents((a < 40).astype(np.uint8))
        ys, xs = np.where(nh == nh[a.shape[0] // 2, a.shape[1] // 2])
        print('lo', (xs.min() + xs.max()) / 2 / im.width, (ys.min() + ys.max()) / 2 / im.height, (xs.max() - xs.min()) / im.width, (ys.max() - ys.min()) / im.height)

# ----- Man doc: phong doc (cat tu nen Mau Binh), ban bau duc dung (nan lai vien ban ngang), tam ni chu nhat cua Mau Binh -----
mb = np.array(Image.open(f'{ra}/nen-maubinh.webp').convert('RGB'))
phong = Image.fromarray(mb[0:756, 832:1190]).resize((716, 1512), Image.LANCZOS)
phong.save(f'{ra}/nen-phong-doc.webp', quality=78, method=6)
# tam ni: cat sat vien, goc ngoai trong suot
x0, y0, x1, y1 = 110, 141, 813, 687
tam = Image.fromarray(np.dstack([mb[y0:y1, x0:x1], np.zeros((y1 - y0, x1 - x0), np.uint8)]))
from PIL import ImageDraw
al = Image.new('L', ((x1 - x0) * 4, (y1 - y0) * 4), 0)
ImageDraw.Draw(al).rounded_rectangle([4, 4, al.width - 5, al.height - 5], radius=76 * 4, fill=255)
tam.putalpha(al.resize(tam.size, Image.LANCZOS))
tam.save(f'{ra}/tam-maubinh.webp', quality=86, method=6)


def vien(x0, y0, x1, y1, rx, ry, n=720):
    # chu vi hinh chu nhat bo goc elip, n diem cach deu theo goc: tu dinh giua, theo chieu kim dong ho
    pts = []
    for cx, cy, a0 in ((x1 - rx, y0 + ry, -90), (x1 - rx, y1 - ry, 0), (x0 + rx, y1 - ry, 90), (x0 + rx, y0 + ry, 180)):
        t = np.radians(np.linspace(a0, a0 + 90, n // 8))
        pts += list(zip(cx + rx * np.cos(t), cy + ry * np.sin(t)))
    return np.float32(pts)


def xoay(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def nan(anh, dich, nguon_ngoai, nguon_trong, ngoai, trong):
    # moi dai tam giac giua vien ngoai va vien trong cua ban ngang -> dai tuong ung cua ban dung
    for a, b in ((nguon_ngoai, ngoai), (nguon_trong, trong)):
        assert len(a) == len(b)
    n = len(ngoai)
    for i in range(n):
        j = (i + 1) % n
        for s3, d3 in (((nguon_ngoai[i], nguon_ngoai[j], nguon_trong[i]), (ngoai[i], ngoai[j], trong[i])),
                       ((nguon_ngoai[j], nguon_trong[j], nguon_trong[i]), (ngoai[j], trong[j], trong[i]))):
            s3, d3 = np.float32(s3), np.float32(d3)
            if abs(xoay(*d3)) < .5 or abs(xoay(*s3)) < .5:
                continue
            bx, by, bw, bh = cv2.boundingRect(d3)
            bx, by, bw, bh = bx - 1, by - 1, bw + 2, bh + 2
            m = cv2.getAffineTransform(s3, d3 - np.float32([bx, by]))
            manh = cv2.warpAffine(anh, m, (bw, bh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            mat = np.zeros((bh, bw), np.uint8)
            cv2.fillConvexPoly(mat, np.int32(np.round((d3 - [bx, by]) * 8)), 255, cv2.LINE_8, 3)
            mat = cv2.dilate(mat, np.ones((2, 2), np.uint8))
            o = dich[by:by + bh, bx:bx + bw]
            o[mat[:o.shape[0], :o.shape[1]] > 0] = manh[mat > 0]


bd = np.array(Image.open(f'{ra}/nen-bau-duc.webp').convert('RGB'))
NG, TR = (80, 94, 1328, 674, 350, 296), (180, 137, 1228, 575, 220, 218)  # vien ngoai va mep ni cua ban trong anh ngang
W, H = 716, 1512
ng, tr = (18, 150, 698, 1494, 300, 320), (80, 214, 636, 1424, 235, 250)
dung = np.zeros((H, W, 3), np.uint8)
nan(bd, dung, vien(*NG), vien(*TR), vien(*ng), vien(*tr))
# mat ni: lay ni tron cua ban ngang (khong hoa tiet mep), dat hoa tiet giua khong bi meo
ni = cv2.resize(bd[300:420, 250:420], (W, H), interpolation=cv2.INTER_CUBIC)
ni = cv2.GaussianBlur(ni, (0, 0), 25)
yy, xx = np.mgrid[0:H, 0:W]
sang = 1.16 - .34 * np.clip(np.hypot((xx - W / 2) / (W * .55), (yy - H * .52) / (H * .42)), 0, 1)
ni = np.clip(ni * sang[..., None], 0, 255).astype(np.uint8)
hoa = bd[225:520, 478:930].astype(np.float32)
nenhoa = cv2.GaussianBlur(hoa, (0, 0), 12)
noi = cv2.resize(np.clip(hoa - nenhoa, -40, 60), (430, 281))
cy = int(H * .52)
khu = ni[cy - 140:cy + 141, W // 2 - 215:W // 2 + 215].astype(np.float32)
ni[cy - 140:cy + 141, W // 2 - 215:W // 2 + 215] = np.clip(khu + noi, 0, 255).astype(np.uint8)
mtr = np.zeros((H, W), np.uint8)
cv2.fillPoly(mtr, [np.int32(vien(*tr))], 255)
dung[mtr > 0] = ni[mtr > 0]
cv2.polylines(dung, [np.int32(vien(tr[0] + 26, tr[1] + 26, tr[2] - 26, tr[3] - 26, 210, 225))], True, (74, 150, 104), 2, cv2.LINE_AA)
# phu len phong doc, co bong do
mng = np.zeros((H * 2, W * 2), np.uint8)
cv2.fillPoly(mng, [np.int32(vien(*ng) * 2)], 255)
mng = cv2.resize(mng, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255
bong = cv2.GaussianBlur(mng[..., 0], (0, 0), 16)
bong = np.roll(bong, 14, 0)[..., None]
kq = np.array(phong).astype(np.float32) * (1 - .6 * bong)
kq = kq * (1 - mng) + dung * mng
Image.fromarray(kq.astype(np.uint8)).save(f'{ra}/nen-bau-duc-doc.webp', quality=80, method=6)

# ----- Dong chip goc (cat tu nen Mau Binh, tach nen bang grabCut) va lung la den/xanh vien vang -----
bgr = cv2.cvtColor(mb[596:756, 0:236], cv2.COLOR_RGB2BGR)
m = np.full(bgr.shape[:2], cv2.GC_PR_BGD, np.uint8)
for x0, y0, x1, y1 in ((0, 30, 66, 160), (60, 70, 130, 160), (36, 104, 112, 160), (136, 128, 212, 160)):
    m[y0:y1, x0:x1] = cv2.GC_PR_FGD
    m[y0 + 14:y1, x0 + 10:x1 - 10] = cv2.GC_FGD
bgm, fgm = np.zeros((1, 65)), np.zeros((1, 65))
cv2.grabCut(bgr, m, None, bgm, fgm, 6, cv2.GC_INIT_WITH_MASK)
al = cv2.GaussianBlur(np.where(m % 2 == 1, 255, 0).astype(np.uint8), (3, 3), 0)
chip = Image.fromarray(np.dstack([cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB), al]))
chip.crop(chip.getbbox()).save(f'{ra}/chip-goc.webp', quality=86, method=6)

for ten, nenla, dam in (('den', '#14100c', '#241c12'), ('xanh', '#0f4a35', '#1a6349')):
    o = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 63 88" preserveAspectRatio="none"><rect width="63" height="88" rx="5" fill="#d9b266"/><rect x="2" y="2" width="59" height="84" rx="4" fill="{nenla}"/><rect x="5" y="5" width="53" height="78" rx="3" fill="{dam}" stroke="#e8c87c" stroke-width="1"/>'
    o += '<g fill="none" stroke="#c99a4e" stroke-width=".9"><path d="M31.5 14 52 44 31.5 74 11 44Z"/><path d="M31.5 22 46 44 31.5 66 17 44Z"/><circle cx="31.5" cy="44" r="10"/><path d="M8 8q10 0 8 9q-8 2-8-9M55 8q-10 0-8 9q8 2 8-9M8 80q10 0 8-9q-8-2-8 9M55 80q-10 0-8-9q8-2 8 9"/></g>'
    o += '<path d="M31.5 35 34 41.5 40.5 44 34 46.5 31.5 53 29 46.5 22.5 44 29 41.5Z" fill="#f0d189"/></svg>'
    open(f'{ra}/lung-{ten}.svg', 'w').write(o)
