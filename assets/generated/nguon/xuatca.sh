#!/bin/bash
# xuatca.sh: ghep lai tat ca khung trong C/ vao du an va cap nhat bang LU_ANH trong g/luoi.js
cd "$(dirname "$0")"; OUT=${OUT:-/home/user/OmegaVI/assets/generated/ca/lop}; : > bang.txt
for g in com he buom noc duoi rua muc kiem map rongdau rongthan; do bl/bin/python ghep.py $g C/$g $OUT/$g.webp | tee -a bang.txt; done
bl/bin/python - <<'P'
import re
F='/home/user/OmegaVI/g/luoi.js'; s=open(F).read(); b=''.join(l[:l.index('],')+2]+'\n' for l in open('bang.txt') if '],' in l)
s=re.sub(r"(const LU_ANH = \{\n).*?(\n\};)",lambda m:m.group(1)+b.rstrip()+m.group(2),s,flags=re.S); open(F,'w').write(s)
P
du -ch $OUT/*.webp | tail -1
