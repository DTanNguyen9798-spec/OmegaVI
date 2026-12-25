# ghep.py <loai> <thu muc khung> <anh ra>: chinh mau, them vien/hao quang, cat sat, xep luoi. In thong so cho LU_ANH trong g/luoi.js
import sys,glob,math,os
import numpy as np
from PIL import Image,ImageFilter
g,vao,out=sys.argv[1:4]; F=[Image.open(x).convert('RGBA') for x in sorted(glob.glob(vao+'/*.png'))]; W,H=F[0].size
CO={'badau':620,'com':256,'rongdau':440,'lunggu':620,'satthu':520,'voitrang':440,'kylanbien':380,'cuatuyet':350,'haicau':350,'casau':680,'baba':350,'ran':310,'trau':300,'thuyquai':600,'kiemvang':540,'taungam':470,'muclua':390,'ruapha':350,'canden':320,'quy':600,'nghe':500,'carong':480,'bachtuoc':380,'cua':340,'cuadong':280,'ocanh':330,'map':530,'kiem':520,'rongthan':1500,'rua':352,'duoi':380,'muc':400,'noc':320}.get(g,W)  # be ngang o khi xuat (dung to roi thu cho net)
if CO<W: F=[f.resize((CO,round(H*CO/W)),Image.LANCZOS) for f in F]; W,H=F[0].size
QUANG={'badau':('#ff5a2a',.022,1.3),'giapco':('#ffb84a',.016,1.0),'langbien':('#3affb0',.014,.9),'mapbua':('#3ab8ff',.014,.8),'lunggu':('#4ad8ff',.020,1.2),'satthu':('#ff5a3a',.014,.9),'cuatuyet':('#ff9ad8',.014,.8),'casau':('#ffb01a',.020,1.2),'baba':('#ff8a1a',.014,.9),'ran':('#ff4aa0',.014,.8),'thuyquai':('#c84aff',.024,1.4),'taungam':('#ffb82a',.018,1.1),'kiemvang':('#ff9a1a',.018,1.2),'muclua':('#ff5a2a',.014,.9),'ruapha':('#4affff',.014,.9),'quy':('#3affc0',.022,1.3),'nghe':('#ff8a1a',.018,1.1),'carong':('#ffb01a',.014,.9),'map':('#ff9a00',.028,1.5),'rongdau':('#ff6a00',.022,1.3),'kiem':('#2ad4ff',.016,1.0),'muc':('#4ae0ff',.012,.8)}
def mau(h): return np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)
def xl(im,q_=False):
    a=np.asarray(im,np.float32); al=a[...,3]/255; c=a[...,:3]/255
    y=(c@np.array([.3,.59,.11],np.float32))[...,None]; c=np.clip(y+(c-y)*1.16,0,1); k=.32; c=c*(1-k)+(c*c*(3-2*c))*k; c=np.clip(c*1.03,0,1)*255
    R=W if g!='rongthan' else H*2; A=Image.fromarray((al*255).astype(np.uint8)); m=lambda r,s:np.clip(np.asarray(A.filter(ImageFilter.GaussianBlur(max(.6,r))),np.float32)/255*s,0,1)
    lop=[(c,al)]; phang=lambda h:np.broadcast_to(mau(h),c.shape)
    if q_: h,r,s=QUANG[g]; lop=[(phang(h),np.maximum(m(R*r*.45,1.1)*.8,m(R*r,s)*.75))]
    elif g in QUANG: lop.append((phang('#d0ffff' if g=='kiem' else '#fff2a8'),m(R*.0035,1.5)*.8))
    else: lop.append((phang('#0a0a38'),m(R*.007,1.7)*.85))
    C=np.zeros_like(c); T=np.zeros_like(al)
    for q,b in lop: w=(1-T)*b; C+=q*w[...,None]; T+=w
    C=C/np.maximum(T,1e-4)[...,None]; return Image.fromarray(np.concatenate([np.clip(C,0,255),np.clip(T*255,0,255)[...,None]],2).astype(np.uint8),'RGBA')
G=[xl(f,True) for f in F] if g in QUANG else []; F=[xl(f) for f in F]; bb=[f.getchannel('A').point(lambda v:255*(v>5)).getbbox() for f in (G or F)]; x0,y0=max(0,min(b[0] for b in bb)-1),max(0,min(b[1] for b in bb)-1); x1,y1=min(W,max(b[2] for b in bb)+1),min(H,max(b[3] for b in bb)+1); w,h=(x1-x0+4)//5*5,(y1-y0+4)//5*5; x1,y1=x0+w,y0+h
n=len(F); co=min(range(1,n+1),key=lambda c:max(c*w,math.ceil(n/c)*h)+(0 if n%c==0 else int(os.environ.get('PHAT',9999)))); S=Image.new('RGBA',(co*w,math.ceil(n/co)*h))
for i,f in enumerate(F): S.paste(f.crop((x0,y0,x1,y1)),(i%co*w,i//co*h))
if G:  # hao quang la dai rieng nho bang 1/5, phong len van mem ma nhe
    Q=Image.new('RGBA',(co*w//5,S.height//5),QUANG[g][0]+'00')
    for i,f in enumerate(G): Q.paste(f.crop((x0,y0,x1,y1)).resize((w//5,h//5),Image.BOX),(i%co*w//5,i//co*h//5))
    Q.save(out.replace('.webp','q.webp'),quality=60,alpha_quality=70,method=6); print('   quang',os.path.getsize(out.replace('.webp','q.webp'))//1024,'KB')
# bong do: dai toi mo, nho bang 1/5
B=Image.new('RGBA',(co*w//5,S.height//5),(2,8,30,0))
for i,f in enumerate(F): a=f.getchannel('A').crop((x0,y0,x1,y1)).filter(ImageFilter.GaussianBlur(W*.012)).resize((w//5,h//5),Image.BOX); B.paste(Image.merge('RGBA',[Image.new('L',a.size,v) for v in(2,8,30)]+[a]),(i%co*w//5,i//co*h//5))
B.save(out.replace('.webp','b.webp'),quality=30,alpha_quality=30,method=6)
S.save(out,quality=int(os.environ.get('QL',58)),alpha_quality=22,method=6); q=(400 if g=='rongthan' else 160)/W; print(f"  {g}: [{n}, {co}, {round((x0-W/2)*q,2)}, {round((y0-H/2)*q,2)}, {round(w*q,2)}, {round(h*q,2)}],",S.size,os.path.getsize(out)//1024,'KB',flush=True)
