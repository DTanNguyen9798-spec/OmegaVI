# python3 tach.py <isnet-general-use.onnx>: tach nen 4 khung sach (01,10,20,30; cac khung kia chong mo) roi ghep ../lop/nguoi.webp
# Model: github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx
import os,sys,numpy as np, onnxruntime as ort
from PIL import Image,ImageDraw
D=os.path.dirname(os.path.abspath(__file__))
s=ort.InferenceSession(sys.argv[1],providers=['CPUExecutionProvider'])
MEP=740  # mep sau ban trong anh goc; lop game dat mep nay o 87% chieu cao (xem .bn-cho trong g/ban.css)
def khung(n):
    c=Image.open(f'{D}/{n:02d}.webp').convert('RGB').crop((330,0,1210,864))
    x=np.asarray(c.resize((1024,1024),Image.LANCZOS),np.float32)/255-.5
    y=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0]
    y=(y-y.min())/(y.max()-y.min())
    a=np.asarray(Image.fromarray((y*255).astype(np.uint8)).resize(c.size,Image.LANCZOS),np.float32)/255
    a=np.clip((a-.35)/.55,0,1)  # bo bong bai, ban mo
    r,g,b=np.moveaxis(np.asarray(c,np.int16),2,0); yy=np.arange(c.height)[:,None]
    a[(yy>MEP-30)&(g>r+4)]=0    # ni xanh con sot
    a[(np.arange(c.width)[None,:]>640)&(yy>300)&(yy<430)&(a<.9)]=0  # go ghe sau vai
    a[(yy>MEP+25)&(a<.9)]=0  # la bai tren ban con mo
    m=Image.fromarray(((a>.3)*255).astype(np.uint8)).copy(); ImageDraw.floodfill(m,(440,520),128)  # chi giu khoi lien voi nguoi
    a*=np.asarray(m)==128
    o=c.copy(); o.putalpha(Image.fromarray((a*255).astype(np.uint8)))
    return o.crop((65,48,810,842)).resize((600,640),Image.LANCZOS)
K={n:khung(n) for n in (1,10,20,30)}
F=[];T=[]
vong=[1,10,20,30]
for i,n in enumerate(vong):
    sau=vong[(i+1)%4]; F.append(K[n]); T.append(900 if n!=30 else 1300)
    for t in (.33,.67):
        p=np.asarray(K[n],np.float32); q=np.asarray(K[sau],np.float32)
        pa,qa=p[...,3:]/255,q[...,3:]/255; al=pa*(1-t)+qa*t
        rgb=(p[...,:3]*pa*(1-t)+q[...,:3]*qa*t)/np.maximum(al,1e-4)
        F.append(Image.fromarray(np.dstack([rgb,al*255]).round().astype(np.uint8),'RGBA')); T.append(50)
os.makedirs(f'{D}/../lop',exist_ok=True)
F[0].save(f'{D}/../lop/nguoi.webp',save_all=True,append_images=F[1:],duration=T,loop=0,quality=82,method=6)
