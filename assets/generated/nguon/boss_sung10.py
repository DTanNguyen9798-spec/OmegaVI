# Muoi sung Boss Lon (nam moi sanh) dung tu ba nong sung.webp: doi sac, ghep nong doi, nong ba, vanh phu. Ra: boss/sung10.webp (5 cot x 2 hang, o 220x300)
import os, numpy as np
from PIL import Image, ImageEnhance
G = os.path.join(os.path.dirname(__file__), '..', 'boss')
S = Image.open(os.path.join(G, 'sung.webp')).convert('RGBA')
F = [S.crop((i * 360, 0, i * 360 + 360, 520)) for i in range(3)]
W, H = 220, 300

def sac(im, xoay, bao=1.0, sang=1.0):
    a = im.getchannel('A')
    h, s, v = im.convert('RGB').convert('HSV').split()
    h = h.point(lambda x: (x + xoay) % 256)
    s = s.point(lambda x: min(255, int(x * bao)))
    v = v.point(lambda x: min(255, int(x * sang)))
    r = Image.merge('HSV', (h, s, v)).convert('RGB').convert('RGBA'); r.putalpha(a); return r

def dat(o, im, tile, dx=0, dy=0, quay=0):
    w = int(W * tile); t = im.resize((w, int(w * 520 / 360)), Image.LANCZOS)
    if quay: t = t.rotate(quay, Image.BICUBIC, expand=True)
    lop = Image.new('RGBA', (W, H)); lop.paste(t, (int((W - t.width) / 2 + dx), int((H - t.height) / 2 + dy)))
    o.alpha_composite(lop)

def o1(im):  # mot nong
    o = Image.new('RGBA', (W, H)); dat(o, im, .92); return o
def o2(im, sau):  # nong doi: hai nong phu hai ben sau, nong chinh truoc
    o = Image.new('RGBA', (W, H)); dat(o, sau, .6, -48, 18); dat(o, sau, .6, 48, 18); dat(o, im, .82, 0, 0); return o
def o3(im, sau):  # xoe ba huong
    o = Image.new('RGBA', (W, H)); dat(o, sau, .66, -40, 8, 26); dat(o, sau, .66, 40, 8, -26); dat(o, im, .86); return o

tim, luc, vang = F
ds = [
    # Sanh Thuong: lanh (dien, bang): moi khau mot mau rieng
    o1(sac(tim, -45, 1.1, 1.15)),                         # lam dien
    o1(luc),                                              # luc bao
    o2(sac(tim, 14, 1.15, 1.2), sac(luc, 100)),           # doi tim set
    o2(sac(luc, 55, 1.2, 1.1), sac(tim, -70, 1.2)),       # doi bang lam
    o3(sac(vang, 128, 1.15, 1.1), sac(tim, -45, 1.1)),    # ba tia sam
    # Sanh Lon: nong (lua, khoi)
    o1(sac(tim, 62, 1.2, 1.1)),                           # hong hoa
    o1(sac(luc, -80, 1.3, 1.1)),                          # hoa cam
    o2(sac(vang, -10, 1.15, 1.05), sac(tim, 60, 1.2)),    # doi dung nham
    o3(sac(luc, -92, 1.3, 1.1), sac(vang, -14, 1.2)),     # ba long
    o3(vang, sac(vang, -12, 1.3, .95)),                   # hoang kim toi thuong
]
A = Image.new('RGBA', (W * 5, H * 2))
for i, o in enumerate(ds): A.paste(o, ((i % 5) * W, (i // 5) * H))
A.save(os.path.join(G, 'sung10.webp'), quality=84, method=6)
print(os.path.getsize(os.path.join(G, 'sung10.webp')))
