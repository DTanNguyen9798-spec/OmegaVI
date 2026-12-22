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
    f=ImageFont.truetype(F+'liberation/LiberationSerif-Bold.ttf',310 if rank=='10' else 400)
    half=Image.new('RGBA',(W,H)); h=ImageDraw.Draw(half); h.text((190,250),rank,font=f,fill=col,anchor='mm')
    s=suit(ch,215,col); half.alpha_composite(s,(190-s.width//2,425)); s=suit(ch,330,col); half.alpha_composite(s,(590-s.width//2,190))
    im.alpha_composite(half); im.alpha_composite(half.rotate(180))
    im.convert('RGB').save(f'r/{name}.png'); m.save(f'r/{name}_m.png')

C=dict(s=('♠',0),c=('♣',0),d=('♦',1),h=('♥',1))
for n in '9s 9c 9d 5h 6h 7h Kh 8h 9h 10s Js Qs Ks As'.split(): card(n[:-1],*C[n[-1]],n)
