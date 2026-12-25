# mauca.py <thu muc giu anh goc> [vung ...] [--thu <thu muc ra>] [--loai a,b]
# Hau ky mau cho ca sau tro ban ca: moi loai mot cap mau tuong phan, bao hoa cao, vien toi. Khong dung lai Blender, khong doi dang, khung, co anh.
# Lan dau chep anh goc (mau cu) vao <thu muc giu anh goc>/<vung>/; cac lan sau luon lam tu anh goc nen khong bi chong mau.
# Dung lai mot loai bang Blender (ghep.py, baicat.sh, dungbo.py, thembk.py) thi chay lai tep nay: anh moi duoc nhan ra vi khong co dau DAU, thanh anh goc moi.
import sys,os,re,math,shutil,argparse,colorsys
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageFilter
from scipy import ndimage as nd
D=os.path.dirname(os.path.abspath(__file__)); GEN=os.path.dirname(D); DAU=b'<x>mauca</x>'  # dau ghi trong tep webp: anh da qua hau ky
# Moi loai: a = mau than, b = mau thu hai, c = mau diem (tuy chon). Mat na cua b:
#   mong r : phan mong hon r (phan nghin be ngang o): vay, chan, cang, sung, duoi
#   sac (tu,den) : vung co sac do goc trong khoang (do, 0..360)
#   sang v / toi v : vung goc sang hon / toi hon v (0..1)
#   bung v : phan duoi cua than (0..1 chieu cao than tai khung do)
# giu = phan mau goc (da tang bao hoa) con lai; khong co a thi chi tang bao hoa. bh = he so bao hoa, sg = do sang (gamma <1 la sang len)
VUNG={
 'ca':{
  'com':dict(a='#ffd800',b='#ff2f8a',bung=.5),
  'neon':dict(a='#ff1f9a',b='#18e8ff',sac=(170,262)),
  'he':dict(bh=2,sg=.62),
  'xanh':dict(a='#1a66ff',b='#ffd800',sac=(35,75),giu=.1),
  'buom':dict(a='#ffd000',b='#a01cff',sac=(225,335),giu=.2,sg=.8),
  'noc':dict(a='#ffb800',b='#ff1f7a',mong=260),
  'duoi':dict(a='#8a2cff',b='#ffe23a',sang=.62),
  'rua':dict(a='#18d850',b='#ffc400',mong=230),
  'muc':dict(a='#ff2f9a',b='#ffc81a',mong=70),
  'kiem':dict(a='#0a8cff',b='#ff1f86',sac=(275,20),giu=.12,sg=.85),
  'map':dict(a='#ffb800',b='#ff5a00',mong=95,giu=.12,sg=.85),
  'rong':dict(a='#0ad880',b='#ff5a10',sac=(340,42),giu=.12,sg=.8)},
 'longcung':{
  'cavang':dict(a='#ff5a00',b='#ffd81a',mong=260),
  'koi':dict(bh=2,sg=.66),
  'tien':dict(a='#ffd000',b='#7a2cff',sac=(215,320),giu=.1,sg=.8),
  'haima':dict(a='#ff2f9a',b='#ffd81a',sac=(12,58)),
  'cua':dict(a='#1a86ff',b='#ff6a10',mong=62),
  'ocanh':dict(a='#ff2a4a',b='#ffeca0',sang=.62,giu=.25,sg=.85),
  'bachtuoc':dict(a='#ff2a96',b='#ffc01a',sac=(12,60)),
  'carong':dict(a='#ffbe00',b='#ff2a10',mong=190,giu=.1),
  'nghe':dict(bh=1.6,sg=.75),
  'quy':dict(a='#ffb800',b='#12d860',sac=(68,170),giu=.3,bh=1.6,sg=.72)},
 'bangcuc':{
  'tuyet':dict(a='#ff7a00',b='#ffe640',bung=.5),
  'krill':dict(a='#ff1f8a',b='#ffc8dc',sang=.7),
  'cobang':dict(a='#ffd400',b='#2a4cff',mong=210),
  'canhcut':dict(a='#1a5cff',b='#ffc01a',sang=.56),
  'haicau':dict(a='#ffb400',b='#ff2f6a',mong=150,giu=.1),
  'cuatuyet':dict(a='#ff2a2a',b='#ffc42a',mong=120),
  'kylanbien':dict(a='#a02cff',b='#ffd400',sac=(10,80),mong=55),
  'voitrang':dict(a='#ff5ab4',b='#ffe070',bung=.58),
  'satthu':dict(a='#1a40ff',b='#ffe9b0',sang=.68,giu=.12,sg=.85),
  'lunggu':dict(a='#ffb800',b='#08c4f0',mong=120)},
 'mientay':{
  'ocbuou':dict(a='#ffb400',b='#ff2f96',mong=250),
  'ech':dict(a='#4ae000',b='#ffe01a',mong=105),
  'tomcang':dict(a='#08e0f0',b='#ff5a10',mong=80),
  'cuadong':dict(a='#ff3a10',b='#ffc81a',mong=80),
  'caloc':dict(a='#ffdc00',b='#ff1f7a',mong=130),
  'raica':dict(a='#ff7000',b='#ffe9a8',bung=.6),
  'trau':dict(a='#8a2cff',b='#ffc81a',mong=84,sac=(25,75)),
  'ran':dict(a='#ff1f86',b='#ffe21a',sac=(38,85)),
  'baba':dict(a='#0ad8a0',b='#ff9a08',mong=150,sang=.74),
  'casau':dict(a='#ffbe00',b='#ff2a10',sac=(5,38))},
 'vucsau':{
  'denlong':dict(a='#08d8ff',b='#ffe640',sang=.7),
  'dailua':dict(a='#ff1fa0',b='#ffd81a',sac=(12,72)),
  'mamlua':dict(a='#ff4a00',b='#ffe21a',sac=(36,72),mong=130),
  'suaden':dict(a='#c02cff',b='#1af0d8',mong=140),
  'canden':dict(a='#ff6a08',b='#12e0f0',mong=150),
  'ruapha':dict(a='#ff2fae',b='#18d8ff',mong=230),
  'muclua':dict(bh=1.6,sg=.75),
  'kiemvang':dict(a='#ffc400',b='#ff3a08',mong=70,giu=.12,sg=.85),
  'taungam':dict(a='#ffb800',b='#ff2a2a',mong=150,giu=.12,sg=.85),
  'thuyquai':dict(a='#10d870',b='#ff2fae',mong=80,giu=.08,sg=1.3)},
 'sanquai':{g:dict(bh=1.35,sg=.8) for g in 'quyrang luondien maoquy bogiap mapbua ruagai mucma langbien giapco badau'.split()}}  # mau da pha san luc dung (sanquai.py): chi tang bao hoa, them vien toi
mau=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
smo=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def doc(h):
    """Thang mau 6 nac: phan toi xoay sac (vang ve cam do, luc ve lam, lam ve tim, hong ve tim) va giu bao hoa, nen khong ra nau duc."""
    r,g,b=(float(v) for v in mau(h)); H,S,_=colorsys.rgb_to_hsv(r,g,b); d=H*360
    x=float(np.interp(d,[0,20,45,58,90,130,185,225,275,325,345,360],[-10,-14,-24,-26,22,24,24,18,-14,-24,-18,-10]))
    t=lambda k,s_,v:np.array(colorsys.hsv_to_rgb(((d+x*k)%360)/360,min(1,s_),v)); m=np.array([r,g,b]); sang=lambda q:m+(np.array([1,.98,.86])-m)*q
    return np.stack([t(1.3,1,.07),t(1.15,1,.36),t(.62,max(S,.96),.76),m,sang(.36),sang(.88)]).astype(np.float32)
NAC=np.array([0,.13,.33,.58,.82,1],np.float32)
def to(h,y): t=doc(h); return np.stack([np.interp(y,NAC,t[:,k]) for k in range(3)],-1).astype(np.float32)
def sac(c):
    mx,mn=c.max(-1),c.min(-1); d=np.maximum(mx-mn,1e-5); r,g,b=c[...,0],c[...,1],c[...,2]
    h=np.where(mx==r,(g-b)/d%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    return h,(mx-mn)/np.maximum(mx,1e-4)
def lam1(vao,ra,meta,ct):
    im=np.asarray(Image.open(vao).convert('RGBA'),np.float32)/255; n,cot=meta; H,W=im.shape[:2]; w,h=W//cot,H//math.ceil(n/cot)
    O=[im[i//cot*h:(i//cot+1)*h,i%cot*w:(i%cot+1)*w] for i in range(n)]
    L=np.array([.3,.59,.11],np.float32); mauthu=np.concatenate([(o[...,:3]@L)[o[...,3]>.9][::7] for o in O]); lo,hi=np.percentile(mauthu,[1,99.6])  # chung ca dai: khong nhap nhay
    giua=np.percentile(np.clip((mauthu-lo)/(hi-lo),0,1),50); gam=np.clip(math.log(.5)/math.log(max(giua,.02)),.6,1.25)*ct.get('sg',1)  # do sang giua cua moi loai ve cung muc
    KQ=np.zeros((H,W,4),np.uint8); s=w/1000
    for i,o in enumerate(O):
        c,al=o[...,:3],o[...,3]; y0=np.clip((c@L-lo)/(hi-lo),0,1); hs,st=sac(c); than=nd.binary_erosion(al>.6,iterations=max(1,round(w*.004)))
        # mau goc tang bao hoa
        yy=(c@L)[...,None]; g=np.clip(yy+(c-yy)*ct.get('bh',1.5),0,1)**ct.get('sg',.85)
        if 'a' in ct:
            y=nd.gaussian_filter(y0**gam,.55); m=np.zeros_like(al)
            if ct.get('mong'):
                r=ct['mong']*s/2; k=max(1,int(r//3)); dac=(al>.55)[::k,::k]; dt=nd.distance_transform_edt(np.pad(dac,1))[1:-1,1:-1]; loi=dt>r/k
                day=nd.distance_transform_edt(~loi)<=r/k*1.12 if loi.any() else np.zeros_like(dac); day=np.kron(day,np.ones((k,k)))[:h,:w]; day=np.pad(day,((0,h-day.shape[0]),(0,w-day.shape[1])),mode='edge') if day.shape!=(h,w) else day
                m=np.maximum(m,1-smo(nd.gaussian_filter(day.astype(np.float32),w*.008),.3,.7))
            if 'sac' in ct:
                u,v=ct['sac']; q=((hs-u)%360)<((v-u)%360); m=np.maximum(m,smo(nd.gaussian_filter((q&(st>.28)).astype(np.float32),w*.0035),.3,.7))
            if 'sang' in ct: m=np.maximum(m,smo(y0**gam,ct['sang'],ct['sang']+.16))
            if 'toi' in ct: m=np.maximum(m,1-smo(y0**gam,ct['toi']-.16,ct['toi']))
            if 'bung' in ct:
                co=al>.5; tr=np.where(co.any(0),co.argmax(0),h); du=np.where(co.any(0),h-co[::-1].argmax(0),h); tr,du=[nd.gaussian_filter1d(v.astype(np.float32),w*.02) for v in(tr,du)]
                t=(np.arange(h)[:,None]-tr)/np.maximum(du-tr,4); m=np.maximum(m,smo(t,ct['bung']-.09,ct['bung']+.09))
            q=to(ct['a'],y)*(1-m[...,None])+to(ct['b'],y)*m[...,None]; k=ct.get('giu',.12); g=q*(1-k)+g*k
            trang=((c.min(-1)>.72)&(st<.16)&than).astype(np.float32); trang=nd.gaussian_filter(trang,.7)[...,None]*(0 if 'sang' in ct else .6); g=g*(1-trang)+c*trang  # giu rang, dom sang mat
        # vien toi: mep trong sam lai, ngoai them mot vong muc; mo dan sat mep o de khong bi cat ngang
        r=max(1.,w*.0055); A=(al>.5).astype(np.float32); trong=smo(nd.gaussian_filter(A,r*.9),.5,.86)[...,None]; muc=np.array([.07,.02,.16],np.float32); g=muc*(1-trong)+g*trong
        ng=np.clip(nd.gaussian_filter(nd.grey_dilation(A,size=(3,3)),r)*1.9,0,1)*.92; yy,xx=np.mgrid[:h,:w]; ng*=np.clip(np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy))/2.,0,1)
        al2=np.where(al>.5,al,al*.0); T=al2+ng*(1-al2); C=(g*al2[...,None]+muc*(ng*(1-al2))[...,None])/np.maximum(T,1e-4)[...,None]
        KQ[i//cot*h:(i//cot+1)*h,i%cot*w:(i%cot+1)*w]=(np.clip(np.concatenate([C,T[...,None]],-1),0,1)*255+.5).astype(np.uint8)
    Image.fromarray(KQ,'RGBA').save(ra,'WEBP',quality=int(os.environ.get('QL',52)),alpha_quality=40,method=6,xmp=DAU); return os.path.getsize(ra)
def lam(v,g,ct,goc,thu):
    giu=os.path.join(goc,v); os.makedirs(giu,exist_ok=True); nay=os.path.join(GEN,v,'lop',g+'.webp'); cu=os.path.join(giu,g+'.webp')
    if Image.open(nay).info.get('xmp')!=DAU: shutil.copy2(nay,cu)  # chua qua hau ky: la anh goc (moi)
    elif not os.path.exists(cu): return f'{v} {g} THIEU ANH GOC: lay lai tu git truoc khi chay'
    J=open(os.path.join(GEN,'..','..','g','luoi.js'),encoding='utf8').read(); m=re.search(rf'^  {g}: \[(\d+), (\d+),',J,re.M)
    ra=os.path.join(thu,v,'lop',g+'.webp') if thu else nay; os.makedirs(os.path.dirname(ra),exist_ok=True); n=lam1(cu,ra+'.tam',(int(m[1]),int(m[2])),ct); os.replace(ra+'.tam',ra)
    return f'{v} {g} {os.path.getsize(cu)//1024} -> {n//1024} KB'
if __name__=='__main__':
    p=argparse.ArgumentParser(); p.add_argument('goc'); p.add_argument('vung',nargs='*'); p.add_argument('--thu'); p.add_argument('--loai'); a=p.parse_args(); chon=a.loai and a.loai.split(',')
    viec=[(v,g,ct,a.goc,a.thu) for v in(a.vung or VUNG) for g,ct in VUNG[v].items() if not chon or g in chon]
    with ProcessPoolExecutor(int(os.environ.get('SO',3))) as ex:
        for t in ex.map(lam,*zip(*viec)): print(t,flush=True)
