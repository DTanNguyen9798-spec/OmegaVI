# Hoa tiet tu ve: mat bau cua, ong ho van, vay rong, so keno
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import math
S=1024; F='/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'
def nen(c): 
    im=Image.new('RGB',(S,S),(248,240,222)); m=Image.new('L',(S,S),0); d=ImageDraw.Draw(im); dm=ImageDraw.Draw(m)
    d.ellipse((90,90,934,934),fill=c); dm.ellipse((90,90,934,934),outline=255,width=34); d.ellipse((90,90,934,934),outline=(230,165,50),width=34); return im,m
def ve(n,c,f):
    im,m=nen(c); s=Image.new('L',(S,S),0); f(ImageDraw.Draw(s)); im.paste((255,226,140),(0,0),s); im.save(f'r/bc_{n}.png'); m.save(f'r/bc_{n}_m.png')
def bau(d):
    d.ellipse((375,250,649,520),fill=255); d.ellipse((300,430,724,830),fill=255); d.polygon([(495,270),(480,180),(560,150),(575,185),(530,205),(535,270)],fill=255); d.line([(345,505),(680,505)],fill=0,width=22); d.arc((380,500,900,900),120,200,fill=0,width=14)
def ca(d):
    d.ellipse((210,360,700,680),fill=255); d.polygon([(640,520),(840,340),(800,520),(840,700)],fill=255); d.polygon([(380,390),(470,250),(590,390)],fill=255); d.polygon([(420,660),(480,760),(560,650)],fill=255); d.ellipse((290,450,340,500),fill=0); d.arc((330,370,470,670),-70,70,fill=0,width=16)
    for x in(480,550): d.arc((x-60,420,x+30,620),-60,60,fill=0,width=12)
def cua(d):
    d.ellipse((300,430,724,740),fill=255)
    for s in(-1,1):
        X=lambda x:512+s*x
        for i,(y,z) in enumerate(((560,500),(620,640),(680,770))): d.line([(X(180),y),(X(310),z-30),(X(345),z+50)],fill=255,width=30,joint='curve')
        d.line([(X(150),480),(X(260),380),(X(230),300)],fill=255,width=42,joint='curve'); d.pieslice((X(225)-95,170,X(225)+95,360),-60 if s>0 else -80,260 if s>0 else 240,fill=255); d.line([(X(60),440),(X(70),380)],fill=255,width=18); d.ellipse((X(70)-24,350,X(70)+24,398),fill=255)
    d.arc((400,480,624,680),20,160,fill=0,width=14)
def tom(d):
    for i in range(9):
        a=math.radians(200+i*27); r=205; x,y=520+r*math.cos(a),520+r*math.sin(a); k=105-i*7; d.ellipse((x-k,y-k,x+k,y+k),fill=255); d.arc((x-k,y-k,x+k,y+k),0,360,fill=0,width=8)
    a=math.radians(200+9*27); x,y=520+205*math.cos(a),520+205*math.sin(a); d.polygon([(x,y),(x-150,y-10),(x-120,y+90)],fill=255)
    d.line([(320,440),(230,300),(330,200)],fill=255,width=14); d.line([(330,420),(300,270),(430,190)],fill=255,width=14); d.ellipse((300,420,335,455),fill=0)
ve('bau',(16,120,60),bau); ve('ca',(20,70,170),ca); ve('cua',(190,20,24),cua); ve('tom',(196,84,12),tom)
# ho van va vay rong (2048x1024, boc quanh qua cau)
import random; random.seed(4)
W,H=2048,1024; im=Image.new('RGB',(W,H),(240,120,14)); d=ImageDraw.Draw(im)
for row in range(9):
    for c in range(10):
        x=c*205+(row%2)*102+random.randint(-20,20); y=60+row*112; w=random.randint(75,105); p=[]
        for i in range(13): t=i/12; p.append((x-w+2*w*t,y+26*math.sin(t*math.pi*1.5)-(24+random.random()*8)*math.sin(t*math.pi)))
        for i in range(13): t=1-i/12; p.append((x-w+2*w*t,y+26*math.sin(t*math.pi*1.5)+(18+random.random()*8)*math.sin(t*math.pi)))
        d.polygon(p,fill=(14,6,4))
im.filter(ImageFilter.GaussianBlur(2)).save('r/ho.png')
h=Image.new('L',(W,H),0); d=ImageDraw.Draw(h); r=64
for row in range(22,-3,-1):
    for c in range(-1,18):
        x=c*128+(row%2)*64; y=row*50
        for k in range(16): q=r-k*2; d.ellipse((x-q,y-q,x+q,y+q),fill=70+k*11)
h.filter(ImageFilter.GaussianBlur(1.5)).save('r/vay.png')
C=[(200,20,30),(240,170,20),(20,110,210),(20,150,80),(130,40,190),(235,100,20)]
for i,n in enumerate((8,3,27,40,12,38,7,36,21,19,32,5)):
    im=Image.new('RGB',(W,H),C[i%6]); d=ImageDraw.Draw(im); f=ImageFont.truetype(F,240)
    for cx in(512,1536): d.ellipse((cx-190,512-190,cx+190,512+190),fill=(250,245,232)); d.text((cx,512),str(n),font=f,fill=(24,14,30),anchor='mm')
    im.save(f'r/so{i}.png')
