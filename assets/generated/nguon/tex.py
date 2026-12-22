from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np, math
F='/usr/share/fonts/truetype/'
def suit(ch,px,col):
    f=ImageFont.truetype(F+'dejavu/DejaVuSans.ttf',px*2); b=f.getbbox(ch)
    im=Image.new('RGBA',(b[2]-b[0]+8,b[3]-b[1]+8)); ImageDraw.Draw(im).text((4-b[0],4-b[1]),ch,font=f,fill=col)
    k=px/im.height; return im.resize((int(im.width*k),px),Image.LANCZOS)
W,H=1000,1400
def card(rank,ch,red,name):
    rs=np.random.default_rng(3); g=rs.normal(0,1,(H,W)); g=np.array(Image.fromarray((g*40+128).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))).astype(float)-128
    base=np.array([250,243,226])+g[...,None]*.35
    im=Image.fromarray(base.clip(0,255).astype('uint8')).convert('RGBA'); d=ImageDraw.Draw(im)
    m=Image.new('L',(W,H),0); dm=ImageDraw.Draw(m)          # vung ma vang
    dm.rounded_rectangle((26,26,W-26,H-26),60,outline=255,width=16); dm.rounded_rectangle((54,54,W-54,H-54),42,outline=255,width=5)
    for cx,cy in ((500,700),):
        for r in (150,): dm.ellipse((cx-r,cy-r,cx+r,cy+r),outline=255,width=6)
        for i in range(24):
            a=i*math.pi/12; dm.polygon([(cx+130*math.cos(a-.07),cy+130*math.sin(a-.07)),(cx+130*math.cos(a+.07),cy+130*math.sin(a+.07)),(cx+100*math.cos(a),cy+100*math.sin(a))],fill=255)
    gold=Image.new('RGBA',(W,H),(214,150,40,255)); im.paste(gold,(0,0),m)
    col=(196,8,28,255) if red else (18,14,24,255)
    f=ImageFont.truetype(F+'liberation/LiberationSerif-Bold.ttf',400)
    half=Image.new('RGBA',(W,H)); h=ImageDraw.Draw(half); h.text((190,250),rank,font=f,fill=col,anchor='mm')
    s=suit(ch,215,col); half.alpha_composite(s,(190-s.width//2,425)); s=suit(ch,330,col); half.alpha_composite(s,(590-s.width//2,190))
    im.alpha_composite(half); im.alpha_composite(half.rotate(180))
    im.convert('RGB').save(f'r/{name}.png'); m.save(f'r/{name}_m.png')
for n,c,r in (('s','♠',0),('c','♣',0),('d','♦',1),('h','♥',1)): card('2',c,r,'2'+n)
# Dia hoa tiet dong tam kieu trong dong: chieu cao
S=2048; m=Image.new('L',(S,S),0); d=ImageDraw.Draw(m); c=S/2
P=lambda r,a:(c+r*math.cos(a),c+r*math.sin(a))
for r,w in ((1010,26),(900,10),(870,6),(700,10),(670,6),(520,12),(490,6),(330,10)): d.ellipse((c-r,c-r,c+r,c+r),outline=255,width=w)
for i in range(14):
    a=i*2*math.pi/14; d.polygon([P(310,a),P(120,a+.224),P(120,a-.224)],fill=255); d.polygon([P(290,a+.224),P(200,a+.31),P(200,a+.14)],outline=200,width=5)
d.ellipse((c-130,c-130,c+130,c+130),fill=255)
for i in range(72):
    a=i*2*math.pi/72; d.polygon([P(980,a),P(918,a+.032),P(918,a-.032)],fill=230)
    x,y=P(595,a) ; 
for i in range(48):
    a=i*2*math.pi/48; x,y=P(410,a); d.ellipse((x-20,y-20,x+20,y+20),outline=255,width=8); d.ellipse((x-5,y-5,x+5,y+5),fill=255)
    d.line([P(505,a),P(505+0,a)],fill=255)
for i in range(16):                                      # chim bay cach dieu
    a=i*2*math.pi/16; B=lambda r,t:P(r,a+t)
    d.polygon([B(785,-.17),B(800,-.06),B(850,-.01),B(812,.03),B(800,.1),B(792,.19),B(782,.1),B(760,.04),B(722,-.02),B(768,-.06)],fill=235)
for i in range(60):
    a=i*2*math.pi/60; d.line([P(535,a),P(655,a+.09)],fill=210,width=9)
m.filter(ImageFilter.GaussianBlur(2.2)).save('r/drum.png')
