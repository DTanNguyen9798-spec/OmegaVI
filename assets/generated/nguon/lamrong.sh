#!/bin/bash
# lamca.sh loai...: dung 12 khung roi ghep thanh mot dai webp
cd "$(dirname "$0")"; OUT=/home/user/OmegaVI/assets/generated/ca/lop; mkdir -p $OUT
for g in "$@"; do rm -rf C/$g; mkdir -p C/$g; bl/bin/python carong.py 1 $PWD/C/$g $g 2>&1 | grep -E "Error|line [0-9]+, in <mod"
bl/bin/python - $g $OUT <<'P'
import sys,glob
from PIL import Image
g,out=sys.argv[1:]; f=[Image.open(x).convert('RGBA') for x in sorted(glob.glob(f'C/{g}/*.png'))]; h=f[0].height
c=Image.new('RGBA',(h*len(f),h))
for i,im in enumerate(f): c.paste(im,(i*h,0))
c.save(f'{out}/{g}.webp',quality=82,method=4); print('XONG',g,len(f),flush=True)
P
done
