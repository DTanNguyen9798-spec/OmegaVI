# Nen webp cho ban casino. xuatban.py <thu muc png> <thu muc ra>
import sys,numpy as np
from PIL import Image,ImageEnhance
from scipy import ndimage as nd
V,R=sys.argv[1:3]
def ghi(im,n,rong,q=86): im.resize((rong,round(im.height*rong/im.width)),Image.LANCZOS).save(f'{R}/{n}.webp',quality=q,method=6)
def anh(f): return Image.open(f'{V}/{f}.png').convert('RGBA')
for f,n,r in(('B1','banngang',1300),('B2','bandoc',860)):
    im=anh(f); a=im.getchannel('A'); im=ImageEnhance.Color(ImageEnhance.Brightness(im.convert('RGB')).enhance(.86)).enhance(1.18); im.putalpha(a); ghi(im,n,r)
for f,n in(('h4','ho'),('r4','rong')): ghi(anh(f),n,520)
def bong(f):   # bong do cua nguoi: chi giu quanh tay va than, mo dan ra ngoai
    a=np.asarray(anh(f)).astype(float); H,W=a.shape[:2]; y,x=np.mgrid[:H,:W]; xa=nd.distance_transform_edt(a[...,3]<240); s=(nd.distance_transform_edt(a[...,3]<240)>4)&(a[...,:3].max(-1)<40)
    e=np.sqrt(((x/W-.5)/.40)**2+((y/H-.86)/.13)**2); k=np.clip((1-e)/.45,0,1); k=k*k*(3-2*k); a[...,3]=np.where(s,a[...,3]*k,a[...,3]); a[(y/H>.74)&(y/H<.80)&(abs(x/W-.5)>.225)&(a[...,:3].max(-1)<45),3]=0; return Image.fromarray(a.round().astype('uint8'))
ghi(bong('N1'),'nguoi',860,88); ghi(anh('G1'),'ghe',560,80)
