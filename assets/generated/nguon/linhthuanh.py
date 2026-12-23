# Anh tinh cua tro Rong Bien May tu khung dung lon cua linhthu.py. python linhthuanh.py <thu muc khung>
import sys,os
from PIL import Image
D=sys.argv[1]; G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','rongbien','lop')
def nap(t):
    a=Image.open(f'{D}/{t}.png').convert('RGBA'); return a
def cat(a): return a.crop(a.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox())
def vao(a,w,h,day=False):
    k=min(w/a.width,h/a.height); a=a.resize((round(a.width*k),round(a.height*k)),Image.LANCZOS)
    b=Image.new('RGBA',(w,h)); b.paste(a,((w-a.width)//2,h-a.height if day else (h-a.height)//2)); return b
def luu(a,t,q=80): a.save(f'{G}/{t}.webp',quality=q,alpha_quality=70,method=6); print(t,os.path.getsize(f'{G}/{t}.webp')//1024,'KB')
luu(vao(cat(nap('rong_00')),576,576),'nv1')
luu(vao(cat(nap('rong_21')),576,576),'nv2')
luu(vao(cat(nap('rong_00')).rotate(90,expand=True),224,672),'rongdoc')
a=nap('rong_00'); W,H=a.size
px=lambda X,Z:((X+5.75)/11.5*W,(4.4-Z)/6.95*H)  # HOP_RONG
x0,y0=px(1.25,4.35); x1,y1=px(4.75,.85)
luu(vao(a.crop((int(x0),int(y0),int(x1),int(y1))),256,256),'swild')
luu(vao(cat(nap('phuong_00')),256,256),'sphuong')
