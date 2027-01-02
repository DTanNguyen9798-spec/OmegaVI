"""Sung, dan, hao quang cua khau 500-900 va 5.000 (hinh chu du an gui, goc o nguon/sungphong/).
Xoa dau sao goc phai duoi, tach nen magenta (sung) hoac nen den (dan, quang), cat sat va thu ve co ve.
Chay: python3 assets/generated/nguon/sungphong.py"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

GOC = Path(__file__).parent / 'sungphong'
RA = Path(__file__).parent.parent / 'sungphong'
SAO = (884, 902, 48)  # tam va ban kinh dau sao tren tam 1024


def mo(ten, nen):
    a = np.array(Image.open(GOC / f'{ten}.webp').convert('RGB')).astype(np.float32)
    x, y, r = SAO
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
    a[(xx - x) ** 2 + (yy - y) ** 2 < r * r] = nen
    return a


def rgba(mau, al):
    return Image.fromarray(np.dstack([np.clip(mau, 0, 255), np.clip(al * 255, 0, 255)]).astype(np.uint8), 'RGBA')


def sung(muc):
    a = mo(f'sung-{muc}', (249, 4, 248))
    d = np.sqrt(((a - (249, 4, 248)) ** 2).sum(2))
    al = np.clip((d - 45) / 65, 0, 1)  # theo mau: ke ho giua cac nong cung duoc tach
    # vien giap nen: bo phan am hong lan vao
    vien = ndimage.binary_dilation(al < .5, iterations=4)
    du = np.clip(np.minimum(a[..., 0], a[..., 2]) - a[..., 1], 0, None) * vien
    a[..., 0] -= du
    a[..., 2] -= du
    al = np.minimum(al, ndimage.grey_erosion(al, size=3))
    # chi giu khoi lon (bo vun con sot)
    nhan, n = ndimage.label(al > .1)
    co = ndimage.sum(np.ones_like(al), nhan, range(1, n + 1))
    al *= np.isin(nhan, 1 + np.flatnonzero(co > 400))
    im = rgba(a, al)
    x0, y0, x1, y1 = im.getbbox()
    # O 440 don vi, tam xoay (220, 220) o tam de sung (~60% tu dinh xuong); dinh nong cach tam 190
    cx, cy = (x0 + x1) / 2, y0 + (y1 - y0) * .6
    k = 190 / (cy - y0)
    k = min(k, 216 / max(cx - x0, x1 - cx), 216 / (y1 - cy))
    co_ = 640
    t = co_ / 440
    nho = im.resize((round(1024 * k * t), round(1024 * k * t)), Image.LANCZOS)
    ra = Image.new('RGBA', (co_, co_))
    ra.paste(nho, (round(co_ / 2 - cx * k * t), round(co_ / 2 - cy * k * t)))
    return ra


def sang(ten, san, tran):
    """Nen den -> trong suot theo do sang; than dac (kin lo ben trong) thi giu duc."""
    a = mo(ten, (0, 0, 0))
    v = a.max(2)
    al = np.clip((v - san) / (tran - san), 0, 1)
    return a, v, al


def dan(muc):
    a, v, al = sang(f'dan-{muc}', 10, 90)
    than = ndimage.binary_opening(v > 70, iterations=3)
    than = ndimage.binary_fill_holes(ndimage.binary_closing(than, iterations=3))
    al = np.maximum(al, than * 1.0)
    mau = np.where(than[..., None], a, a / np.maximum(al, .05)[..., None])
    im = rgba(mau, al).crop(rgba(mau, np.where(al > .06, al, 0)).getbbox()).rotate(-90, expand=True)  # mui huong phai
    # O 240x120 don vi (tam dan o 168,60), ve gap doi
    k = min(226 / im.width, 116 / im.height) * 2
    nho = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    ra = Image.new('RGBA', (480, 240))
    ra.paste(nho, (466 - nho.width, 120 - nho.height // 2))
    return ra


def quang(muc):
    a, v, al = sang(f'quang-{muc}', 8, 120)
    mau = a / np.maximum(al, .05)[..., None]
    return rgba(mau, al).resize((480, 480), Image.LANCZOS)


RA.mkdir(exist_ok=True)
for m in (500, 600, 700, 800, 900, 5000):
    for ten, ham in (('s', sung), ('d', dan), ('q', quang)):
        ham(m).save(RA / f'{ten}{m}.webp', quality=86, method=6, alpha_quality=90)
