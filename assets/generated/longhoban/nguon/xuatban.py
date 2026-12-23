# Nen webp. xuatban.py <thu muc png> <thu muc ra>. Anh ban cat sat vien de dat khit khung trong ban.css
import sys
from PIL import Image
V,R=sys.argv[1:3]
for h in('ngang','doc'):
    Image.open(f'{V}/phong-{h}.png').convert('RGB').save(f'{R}/phong{h}.webp',quality=78,method=6)
    for m in('xanh','tim'):
        a=Image.open(f'{V}/ban-{h}-{m}.png').convert('RGBA'); a.crop(a.getchannel('A').point(lambda v:255*(v>24)).getbbox()).save(f'{R}/ban{m}{h}.webp',quality=86,method=6)
