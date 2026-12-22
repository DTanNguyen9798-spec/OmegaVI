import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
nh=mat('bang',(.05,.008,.2),.2,.25,Coat_Weight=1)[0]; hop((5.6,.2,5.4),(0,1.3,3.0),nh,b=.15)
for x in(-2.85,2.85): hop((.22,.7,5.7),(x,1.05,3.0),gold,b=.08)
hop((5.9,.7,.22),(0,1.05,5.75),gold,b=.08)
pin=mat('pin',(1,.75,1),.6,.1,Emission_Color=(1,.3,1,1),Emission_Strength=.5)[0]
for r in range(6):
    for c in range(r+3): ball(.1,((c-(r+2)/2)*.72,.75,5.0-r*.56),pin,seg=20); tor(.15,.018,((c-(r+2)/2)*.72,1.15,5.0-r*.56),gold)
for i,c in enumerate(((1,.05,.2),(1,.35,.03),(1,.75,.08),(1,.35,.03),(1,.05,.2))): m=mat(f'o{i}',c,0,.15,Coat_Weight=1,Emission_Color=(*c,1),Emission_Strength=.6)[0]; hop((.86,.75,.65),((i-2)*1.0,.55,.95),m,b=.14); hop((.94,.8,.12),((i-2)*1.0,.55,1.26),gold,b=.04)
vb=mat('vb',(1,.55,.1),1,.08)[0]
for i,(x,z,r) in enumerate(((-.95,3.6,.42),(.85,2.7,.52),(-.35,1.9,.36),(1.7,4.1,.34),(-1.8,2.5,.4))): ball(r,(x,-.35-.15*i,z),vb,f'b{i+1}',seg=64)
san((.03,.006,.07),(.8,.35,1)); tia(28,3.7,3.0,2.4); cm=coinmesh(); [dongtien(cm,s,130,3.1,-.4) for s in(-1,1)]; bay([cm],sc=1.0); hat('bui',90,(1,.6,1)); tuong((.16,.01,.34),.5); den((.8,.2,1),(1,.4,.6),wall=(.6,.05,1)); the_gioi((.045,.012,.075),.8); render([f'b{i}' for i in range(1,6)],['bay','bui'])
