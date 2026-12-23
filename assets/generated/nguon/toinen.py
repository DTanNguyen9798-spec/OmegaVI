# toinen.py <goc> <ra>: cham lai nen Me Luoi Day: day bien xanh tham, san ho bot mau do choi
import sys,numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)/255
l=a@[.3,.59,.11]; g=l[...,None]
moc=np.array([[.004,.012,.035],[.012,.07,.13],[.05,.23,.32],[.30,.58,.62]]); x=[0,.22,.55,1]
d=np.stack([np.interp(l*.95,x,moc[:,i]) for i in range(3)],-1)
bh=(a.max(-1)-a.min(-1))[...,None]; m=np.clip((bh-.45)/.3,0,1)   # vat mau rực: giu mot phan sac do
d=d*1.9; o=d*(1-m*.4)+(g*.5+a*.5)*m*.4*.8
rng=np.random.default_rng(3); o+=rng.normal(0,.006,l.shape)[...,None]
Image.fromarray((np.clip(o,0,1)*255).astype('uint8')).save(sys.argv[2],quality=62,method=6)
