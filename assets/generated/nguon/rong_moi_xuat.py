# Dong 40 khung cua rong_moi.py thanh anh trong tro (thay phan rong cua linhthuxuat.py, linhthuanh.py). Xong thi chay sanhnho.py.
# python rong_moi_xuat.py <thu muc khung rong_00..39.png> <anh tinh lon rong2.png>
import sys,os
from PIL import Image,ImageFilter
D,TINH=sys.argv[1:3]; G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
F=[Image.open(f'{D}/rong_{k:02d}.png').convert('RGBA') for k in range(40)]
bbox=lambda f:f.getchannel('A').point(lambda a:255 if a>10 else 0).getbbox()
B=[bbox(f) for f in F]; x0,y0,x1,y1=min(b[0] for b in B),min(b[1] for b in B),max(b[2] for b in B),max(b[3] for b in B)
thu=lambda im,s,**k:im.convert('RGBa').resize(s,Image.LANCZOS,**k).convert('RGBA')  # nhan alpha truoc khi thu: vien khong co quang toi
def luu(im,t,q,qa): p=f'{G}/{t}.webp'; im.save(p,quality=q,alpha_quality=qa,method=6); print(t,im.size,os.path.getsize(p)//1024,'KB')
w=460; h=round(w*(y1-y0)/(x1-x0)); S=Image.new('RGBA',(w*5,h*8)); bw,bh=w//5,h//5; T=Image.new('RGBA',(bw*5,bh*8))
for i,f in enumerate(F):
    a=thu(f.crop((x0,y0,x1,y1)),(w,h)); S.paste(a,(i%5*w,i//5*h))
    m=a.getchannel('A').resize((bw,bh),Image.BOX).filter(ImageFilter.GaussianBlur(1.6)); T.paste(Image.merge('RGBA',[Image.new('L',m.size,v) for v in(2,8,30)]+[m]),(i%5*bw,i//5*bh))
luu(S,'ca/lop/rong',27,20)  # 27: duoi 1 MB; duoi 20 thi vay lung bet mau
luu(T,'ca/lop/rongb',30,30)
# dien tich gan bang con cu (305,8 x 199,5) nen co ca gan nhu cu. Vung trung dan la LU_VONG trong g/luoi.js: doi dang rong thi dat lai
W=288; H=W*h/w; print('LU_ANH rong: [40, 5, %.2f, %.2f, %.2f, %.2f]'%(-W/2,-H/2,W,H))
# tro Rong Bien May
def vao(a,w,h):
    a=a.crop(bbox(a)); k=min(w/a.width,h/a.height); a=thu(a,(round(a.width*k),round(a.height*k))); b=Image.new('RGBA',(w,h)); b.paste(a,((w-a.width)//2,(h-a.height)//2)); return b
L=Image.open(TINH).convert('RGBA'); luu(vao(L,576,576),'rongbien/lop/nv1',80,70); luu(vao(F[20],576,576),'rongbien/lop/nv2',80,70)
luu(vao(L.rotate(90,expand=True),224,672),'rongbien/lop/rongdoc',80,70)
u=L.width; luu(thu(L.crop((round(.555*u),0,round(.985*u),round(.43*u))),(256,256)),'rongbien/lop/swild',82,75)
