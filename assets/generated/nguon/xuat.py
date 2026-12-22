import sys,glob,os
from PIL import Image
g=sys.argv[1]; D=f'../{g}/lop/'; os.makedirs(D,exist_ok=True); t=0
for f in sorted(glob.glob(f'L/{g}/*.png')):
    n=os.path.basename(f)[:-4]
    if n=='nen': continue
    out=D+('nen' if n=='nen2' else n.lower())+'.webp'; Image.open(f).convert('RGB' if n=='nen2' else 'RGBA').save(out,quality=82,method=6); t+=os.path.getsize(out)
print('XUAT',g,t//1024,'KB',flush=True)
