# quayxuat.py <thu muc L> <tro>: tang do ruc, them vien toi va bong mem cho bieu tuong, nen webp vao ../<tro>/lop
import sys,os,glob
from PIL import Image,ImageFilter,ImageEnhance,ImageChops
import subprocess
L,g=sys.argv[1],sys.argv[2]; D=f'{os.path.dirname(os.path.abspath(__file__))}/../{g}/lop/'; os.makedirs(D,exist_ok=True); t=0
def ruc(im,s=1.28,c=1.10):
    a=im.getchannel('A') if im.mode=='RGBA' else None; r=ImageEnhance.Contrast(ImageEnhance.Color(im.convert('RGB')).enhance(s)).enhance(c)
    if a: r.putalpha(a)
    return r
def vien(im,w,mo=150):  # vien toi mong + bong lech xuong
    a=im.getchannel('A'); d=a.filter(ImageFilter.MaxFilter(w*2+1)).filter(ImageFilter.GaussianBlur(w*.6)).point(lambda v:v*mo//255); b=ImageChops.offset(a.filter(ImageFilter.GaussianBlur(w*2.2)),0,w*2).point(lambda v:v*120//255)
    n=Image.new('RGBA',im.size,(40,8,30,0)); n.putalpha(ImageChops.lighter(d,b)); n.alpha_composite(im); return n
for f in sorted(glob.glob(f'{L}/{g}/*.png')):
    n=os.path.basename(f)[:-4]; q=84
    if n=='nen2': continue
    if n=='nen':
        subprocess.run([sys.executable,os.path.dirname(os.path.abspath(__file__))+'/post.py',f,f[:-4]+'2.png'],check=True); im=ruc(Image.open(f[:-4]+'2.png').convert('RGB'),1.15,1.04); q=72
    else:
        im=ruc(Image.open(f).convert('RGBA'))
        if n[0]=='s' or n=='rongdoc':
            W,H=(256,256) if n!='rongdoc' else (224,672); im=im.crop(im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox()); k=min((W-12)/im.width,(H-14)/im.height); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
            c=Image.new('RGBA',(W,H)); c.paste(im,((W-im.width)//2,(H-im.height)//2-1)); im=vien(c,2)
        elif n.startswith('nv'): im=vien(im,2,120); q=80
        else: q=74
    aq=80
    if g=='rongbien':  # hinh ta thuc nhieu chi tiet: nen manh hon cho ca tro duoi 400 KB
        aq=60; q=62 if n.startswith('nv') else 74 if n[0]=='s' else 68 if n=='nen' else 55
        if n.startswith('nv'): im=im.resize((576,576),Image.LANCZOS)
    o=D+n+'.webp'; im.save(o,quality=q,method=6,alpha_quality=aq); t+=os.path.getsize(o)
print('XUAT',g,t//1024,'KB')
