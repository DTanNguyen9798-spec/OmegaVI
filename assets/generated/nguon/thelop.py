# thelop.py <thu muc lop cua vung>: ghep the sanh (nen, ca1..ca5, bong, bay) 640x640 tu khung dau cua cac dai ca va nen doc
import sys,os,random
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
L=sys.argv[1]; import glob
open(L+'/bang.txt','w').write(''.join(open(f).read() for f in sorted(glob.glob(L+'/*.txt')) if os.path.basename(f)!='bang.txt'))
B=eval('{'+__import__('re').sub(r'(\w+):',r'"\1":',open(L+'/bang.txt').read())+'}'); N=640
CD=os.path.basename(os.path.dirname(os.path.abspath(L)))
RA=L if CD!='ca' else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(L))),'luoi','lop')  # Me Luoi Day: ca o thu muc ca, the sanh o thu muc luoi
BO={'ca':(['rongdau',430,330,265,-6],['map',330,455,505,10],['kiem',290,165,495,-14],['he',150,105,110,12],['com',160,545,105,-10]),
 'longcung':(['quy',560,320,250,-14],['carong',300,170,480,8],['nghe',300,470,500,-10],['koi',190,120,90,20],['cavang',150,540,90,-12]),
 'bangcuc':(['lunggu',600,320,260,-8],['canhcut',230,140,490,-35],['haicau',280,470,520,-8],['cobang',190,120,95,10],['krill',170,535,90,-8]),
 'mientay':(['casau',620,320,300,-6],['raica',250,140,490,0],['trau',270,480,480,0],['ech',190,140,130,0],['tomcang',220,510,130,0]),
 'vucsau':(['thuyquai',600,320,260,-4],['kiemvang',360,190,510,12],['canden',230,490,500,-6],['denlong',160,110,100,10],['suaden',190,545,95,50])}[CD]
def o(ten):
    im=Image.open(f'{L}/{ten}.webp').convert('RGBA'); n,c=B[ten][:2]; r=-(-n//c); return im.crop((0,0,im.width//c,im.height//r))
def luu(im,ten,q=70): im.save(f'{RA}/{ten}.webp',quality=q,method=6)
bg=Image.open(L+'/nendoc.webp').convert('RGB'); w=bg.width; y=int(bg.height*(.02 if CD=='mientay' else .28)); y=min(y,bg.height-w); bg=ImageEnhance.Color(bg.crop((0,y,w,y+w)).resize((N,N),1)).enhance(1.0); bg=ImageEnhance.Brightness(bg).enhance(.62)
v=Image.new('L',(N,N),0); d=ImageDraw.Draw(v); d.ellipse((-40,-60,N+40,N+20),fill=255); v=v.filter(ImageFilter.GaussianBlur(90)); luu(Image.composite(bg,ImageEnhance.Brightness(bg).enhance(.3),v),'nen',66)
for i,(ten,rong,x,y,g) in enumerate(BO):
    s=o(ten); s=s.crop(s.getbbox()); k=rong/s.width; s=s.resize((rong,int(s.height*k)),1).rotate(g,3,True); bx=s.getchannel('A').filter(ImageFilter.GaussianBlur(9)); t=Image.new('RGBA',(N,N)); X,Y=x-s.width//2,y-s.height//2
    t.paste((2,8,24,150),(X+10,Y+20),bx.point(lambda a:a*.55)); t.alpha_composite(s,(max(0,X),max(0,Y)),(max(0,-X),max(0,-Y))); luu(t,f'ca{i+1}',72)
random.seed(4)
for ten,n,r0,r1 in(('bong',26,5,22),('bay',12,8,30)):
    t=Image.new('RGBA',(N*2,N*2)); d=ImageDraw.Draw(t)
    for _ in range(n):
        x,y,r=random.uniform(0,2*N),random.uniform(0,2*N),random.uniform(r0,r1)*1.6
        if CD=='vucsau': c=random.choice(((255,190,80),(210,110,255),(80,240,255))); [d.ellipse((x-r*k,y-r*k,x+r*k,y+r*k),fill=(*c,a)) for k,a in((1,40),(.6,90),(.3,235))]
        else: d.ellipse((x-r,y-r,x+r,y+r),fill=(220,250,255,40),outline=(240,255,255,190),width=3); d.ellipse((x-r*.5,y-r*.6,x-r*.1,y-r*.2),fill=(255,255,255,220))
    luu(t.resize((N,N),1),ten,60)
print(CD,sum(os.path.getsize(f'{RA}/{f}.webp') for f in('nen','ca1','ca2','ca3','ca4','ca5','bong','bay'))//1024,'KB')
