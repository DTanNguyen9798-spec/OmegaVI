# Dong 40 khung cua rong_moi.py (--dai 40 --px 920) thanh anh trong tro (thay phan rong cua linhthuxuat.py, linhthuanh.py). Xong thi chay sanhnho.py.
# python rong_moi_xuat.py <thu muc khung rong_00..39.png> [anh tinh lon rong2.png: xuat them hinh tro Rong Bien May]
# ../ca/lop/rong.webp (40 khung, moi may), ../ca/lop/rongb.webp (bong), ../canhd/lop/rong.webp (ban net 20 khung cho man day diem). Sau do chay python3 hd.py <tam> json.
import sys,os
from PIL import Image,ImageFilter
D=sys.argv[1]; TINH=sys.argv[2] if len(sys.argv)>2 else None; G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
F=[Image.open(f'{D}/rong_{k:02d}.png').convert('RGBA') for k in range(40)]
bbox=lambda f:f.getchannel('A').point(lambda a:255 if a>10 else 0).getbbox()
B=[bbox(f) for f in F]; x0,y0,x1,y1=min(b[0] for b in B),min(b[1] for b in B),max(b[2] for b in B),max(b[3] for b in B)
thu=lambda im,s,**k:im.convert('RGBa').resize(s,Image.LANCZOS,**k).convert('RGBA')  # nhan alpha truoc khi thu: vien khong co quang toi
def luu(im,t,q,qa): p=f'{G}/{t}.webp'; im.save(p,quality=q,alpha_quality=qa,method=6); print(t,im.size,os.path.getsize(p)//1024,'KB')
# Dat hop vao o LU giu nguyen cho va co than rong cu (vung trung dan LU_VONG khong doi): HOP cua rong_moi.py, k = don vi LU tren mot don vi mo hinh, (CX,CY) = tam ca
HX0,HX1,HY1=-5.88,6.02,4.32; upx=(HX1-HX0)/F[0].width; K=288/10.70; CX,CY=.07,.19
trai=(HX0+x0*upx-CX)*K; tren=(CY-(HY1-y0*upx))*K; W=(x1-x0)*upx*K; H=(y1-y0)*upx*K
w=round(W*460/288); h=round(w*(y1-y0)/(x1-x0)); S=Image.new('RGBA',(w*5,h*8)); bw,bh=w//5,h//5; T=Image.new('RGBA',(bw*5,bh*8))
wn,hn=round(w*1.75),round(h*1.75); N=Image.new('RGBA',(wn*5,hn*4))
for i,f in enumerate(F):
    c=f.crop((x0,y0,x1,y1)); a=thu(c,(w,h)); S.paste(a,(i%5*w,i//5*h))
    if i%2==0: N.paste(thu(c,(wn,hn)),(i//2%5*wn,i//2//5*hn))
    m=a.getchannel('A').resize((bw,bh),Image.BOX).filter(ImageFilter.GaussianBlur(1.6)); T.paste(Image.merge('RGBA',[Image.new('L',m.size,v) for v in(2,8,30)]+[m]),(i%5*bw,i//5*bh))
luu(S,'ca/lop/rong',32,30)
luu(T,'ca/lop/rongb',30,30)
os.makedirs(G+'/canhd/lop',exist_ok=True); luu(N,'canhd/lop/rong',44,40)
print('LU_ANH rong: [40, 5, %.2f, %.2f, %.2f, %.2f]'%(trai,tren,W,H))
if TINH:  # tro Rong Bien May
    def vao(a,w,h):
        a=a.crop(bbox(a)); k=min(w/a.width,h/a.height); a=thu(a,(round(a.width*k),round(a.height*k))); b=Image.new('RGBA',(w,h)); b.paste(a,((w-a.width)//2,(h-a.height)//2)); return b
    L=Image.open(TINH).convert('RGBA'); luu(vao(L,576,576),'rongbien/lop/nv1',80,70); luu(vao(F[20],576,576),'rongbien/lop/nv2',80,70)
    luu(vao(L.rotate(90,expand=True),224,672),'rongbien/lop/rongdoc',80,70)
    u=L.width; luu(thu(L.crop((round(.555*u),0,round(.985*u),round(.43*u))),(256,256)),'rongbien/lop/swild',82,75)
