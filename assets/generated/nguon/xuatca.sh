#!/bin/bash
# xuatca.sh: ghep lai tat ca khung trong C/, sung S/, nen vao du an va cap nhat bang LU_ANH trong g/luoi.js
cd "$(dirname "$0")"; OUT=${OUT:-/home/user/OmegaVI/assets/generated/ca/lop}; : > bang.txt; export QL=${QL:-50}
for g in com neon he xanh buom noc duoi rua muc kiem map rongdau rongthan; do bl/bin/python ghep.py $g C/$g $OUT/$g.webp | tee -a bang.txt; done
OUT=$OUT bl/bin/python - <<'P'
import re,os
from PIL import Image
O=os.environ['OUT']; F='/home/user/OmegaVI/g/luoi.js'; s=open(F).read(); b=''.join(l[:l.index('],')+2]+'\n' for l in open('bang.txt') if '],' in l)
s=re.sub(r"(const LU_ANH = \{\n).*?(\n\};)",lambda m:m.group(1)+b.rstrip()+m.group(2),s,flags=re.S); open(F,'w').write(s)
for g in('sung1','sung2','sung3','sung4'): Image.open(f'S/{g}.png').save(f'{O}/{g}.webp',quality=78,method=6)
Image.open('S/de.png').save(f'{O}/desung.webp',quality=78,method=6)
X=Image.new('RGBA',(16*72,144))
for r,t in enumerate('vb'):
    for k in range(16): X.paste(Image.open(f'S/xu/{t}{k:02d}.png').resize((72,72),Image.LANCZOS),(k*72,r*72))
X.save(f'{O}/xu.webp',quality=70,method=6)
for h in('doc','ngang'): Image.open(f'S/luoi-{h}.png').convert('RGB').save(f'{O}/nen{h}.webp',quality=60,method=6)
P
du -ch $OUT/*.webp | tail -1
