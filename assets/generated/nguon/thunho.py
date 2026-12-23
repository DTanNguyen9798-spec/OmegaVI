# thunho.py <thu muc lop> <tro> <cotam.json> [q]: thu tung o trong dai ca ve dung co hien thi lon nhat (cotam.js do), nen lai. Khong phong to, khong doi so khung
import sys,json,os,re
from PIL import Image
L,v,J=sys.argv[1:4]; Q=int(sys.argv[4]) if len(sys.argv)>4 else 46; C=json.load(open(J))[v]; B=eval('{'+re.sub(r'(\w+):',r'"\1":',open(L+'/bang.txt').read())+'}'); t0=t1=0
for g,w in C.items():
    f=f'{L}/{g}.webp'; s=os.path.getsize(f); im=Image.open(f).convert('RGBA'); n,c=B[g][:2]; r=-(-n//c); a,b=im.width//c,im.height//r; k=min(1,w/a); t0+=s
    if k>.96: k=1
    a2,b2=round(a*k),round(b*k); S=Image.new('RGBA',(a2*c,b2*r))
    for i in range(n): x,y=i%c,i//c; S.paste(im.crop((x*a,y*b,x*a+a,y*b+b)).convert('RGBa').resize((a2,b2),Image.LANCZOS).convert('RGBA'),(x*a2,y*b2))
    S.save(f,quality=Q,alpha_quality=22,method=6); t1+=os.path.getsize(f); print(g,a,'->',a2,s//1024,'->',os.path.getsize(f)//1024,'KB')
print(v,t0//1024,'->',t1//1024,'KB')
