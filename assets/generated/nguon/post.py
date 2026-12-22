
import sys,numpy as np
from PIL import Image,ImageFilter
import bpy
i=bpy.data.images.load(sys.argv[1]); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.array(i.pixels[:]).reshape(h,w,4)[::-1,:,:3]
l=a**2.2; hi=np.clip(l-.8,0,None)*1.6; b=np.zeros_like(l)
for r,k in((.006,.5),(.02,.35),(.06,.3)):
    f=np.exp(-2*(np.pi*r*w)**2*(np.fft.fftfreq(2*h)[:,None]**2+np.fft.rfftfreq(2*w)[None]**2)); c=np.stack([np.fft.irfft2(np.fft.rfft2(hi[...,j],(2*h,2*w))*f,(2*h,2*w))[:h,:w] for j in range(3)],-1); b+=c*k*np.array([1,.8,.58])
l=l+b; y,x=np.mgrid[0:h,0:w]/w-.5; l*=(1-.75*np.clip(np.hypot(x,y)-.38,0,1)*1.6)[...,None]; l*=(1-.45*np.clip((y-.24)/.26,0,1))[...,None]
o=np.clip(l,0,1)**(1/2.2); o=np.clip(o+.10*(o-.5)*(1-abs(2*o-1)),0,1); m=o.mean(-1,keepdims=True); o=np.clip(m+(o-m)*1.08,0,1)
Image.fromarray((o*255+np.random.default_rng(1).random(o.shape)).clip(0,255).astype('uint8')).save(sys.argv[2])
