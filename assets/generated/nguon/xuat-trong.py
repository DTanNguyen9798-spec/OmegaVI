import glob,os
from PIL import Image
D='../trong/lop/'; os.makedirs(D,exist_ok=True); t=0
for f in glob.glob('ph/*.png'):
    n=os.path.basename(f)[:-4]; out=D+n.replace('-','')+'.webp'
    if os.path.exists(out) and os.path.getmtime(out)>os.path.getmtime(f): continue
    im=Image.open(f)
    im.convert('RGB' if n=='ban' else 'RGBA').save(out,quality=84,method=6); t+=os.path.getsize(out)
print(len(glob.glob('ph/*.png')),t//1024,'KB')
