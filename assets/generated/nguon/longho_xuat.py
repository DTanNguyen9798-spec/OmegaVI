"""Nen hinh cua longho_dau.py va longho_bai.py thanh webp: python longho_xuat.py <thu muc png>"""
import os, sys
from PIL import Image

VAO = sys.argv[1]
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'longho', 'lop')


def luu(anh, ten, rong, chat=84):
    anh = anh.resize((rong, round(anh.height * rong / anh.width)), Image.LANCZOS)
    anh.save(os.path.join(RA, ten + '.webp'), quality=chat, method=6)
    print(ten, anh.size, os.path.getsize(os.path.join(RA, ten + '.webp')) // 1024, 'KB')


# dau va lop mat cat cung mot khung de chong khit
for ten in ('rong', 'ho'):
    dau = Image.open(os.path.join(VAO, ten + '.png')).convert('RGBA')
    khung = dau.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    luu(dau.crop(khung), 'dau' + ten, 440)
    luu(Image.open(os.path.join(VAO, ten + 'mat.png')).convert('RGB').crop(khung), 'mat' + ten, 440, 80)
luu(Image.open(os.path.join(VAO, 'lung.png')).convert('RGBA'), 'lung', 252, 86)
for ten in ('jdo', 'jden', 'qdo', 'qden', 'kdo', 'kden'):
    luu(Image.open(os.path.join(VAO, ten + '.png')).convert('RGBA'), ten, 224, 86)
