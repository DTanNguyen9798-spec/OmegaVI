# Dong dai khung rong / phuong (tu linhthu.py --dai 40) thanh anh trong tro + anh tinh. python linhthuxuat.py <thu muc khung>
import sys,os
from PIL import Image,ImageFilter
D=sys.argv[1]; G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
def nap(ten): return [Image.open(f'{D}/{ten}_{k:02d}.png').convert('RGBA') for k in range(40)]
def hop(F):  # khung cat chung cho moi khung
    bb=[f.getchannel('A').point(lambda a:255 if a>10 else 0).getbbox() for f in F]
    return (min(b[0] for b in bb),min(b[1] for b in bb),max(b[2] for b in bb),max(b[3] for b in bb))
def dai(F,rong,cot,ra,q):
    x0,y0,x1,y1=hop(F); w=rong; h=round(rong*(y1-y0)/(x1-x0)); hang=(len(F)+cot-1)//cot
    S=Image.new('RGBA',(w*cot,h*hang))
    for i,f in enumerate(F): S.paste(f.crop((x0,y0,x1,y1)).resize((w,h),Image.LANCZOS),(i%cot*w,i//cot*h))
    S.save(ra,quality=q,alpha_quality=60,method=6); print(ra,S.size,os.path.getsize(ra)//1024,'KB; khung',w,h,'cat',(x0,y0,x1,y1),'cua',F[0].size)
    return (x0,y0,x1,y1),(w,h)
R=nap('rong'); P=nap('phuong')
(x0,y0,x1,y1),(w,h)=dai(R,500,5,f'{G}/ca/lop/rong.webp',54)
# bong do cho tro ban ca
B=Image.new('RGBA',(w//5*5,h//5*8))
for i,f in enumerate(R):
    a=f.getchannel('A').crop((x0,y0,x1,y1)).resize((w//5,h//5),Image.BOX).filter(ImageFilter.GaussianBlur(1.6))
    B.paste(Image.merge('RGBA',[Image.new('L',a.size,v) for v in(2,8,30)]+[a]),(i%5*(w//5),i//5*(h//5)))
B.save(f'{G}/ca/lop/rongb.webp',quality=30,alpha_quality=30,method=6)
# vi tri khung quanh tam ca (don vi 1/100 chieu dai than): canh 11.5 don vi mo hinh = 330
W,H=R[0].size; k=330/W
print('LU_ANH rong: [40, 5, %.2f, %.2f, %.2f, %.2f]'%((x0-W/2)*k,(y0-H/2)*k,(x1-x0)*k,(y1-y0)*k))
dai(P,370,8,f'{G}/linhthu/lop/phuong.webp',52)
