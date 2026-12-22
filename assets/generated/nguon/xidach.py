import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
xoe((('As',17),('Kh',-13)),(0,-.4,-.1),.95)
san((.004,.045,.028),(.8,.55,.15)); dia(2.9,2.85,2.4,(.008,.09,.05)); tia(36,3.75,2.85)
vm=gold; g1=gemmesh((1,.03,.1),'hn',.5); g2=gemmesh((.05,1,.4),'lb',.4)
import math as M_
N=60; v=[];f=[]   # vuong mien
for i in range(N): a=i*2*math.pi/N; h=.75+.55*max(0,math.cos(a*6))**2; v+=[(.95*math.cos(a),.95*math.sin(a),0),(1.12*math.cos(a),1.12*math.sin(a),h)]
f=[(2*i,2*((i+1)%N),2*((i+1)%N)+1,2*i+1) for i in range(N)]; me=bpy.data.meshes.new('vm'); me.from_pydata(v,[],f); o=add('vuong',me,gold,(0,-.1,4.0),(.12,.0,.1),.8); smooth(o); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.09; bev(o,.02)
tor(.96,.11,(0,-.1,4.0),gold,(.12,0,0),'vuong').scale=(.8,)*3
for i in range(12): a=i*math.pi/6; add('vuong',(g1,g2)[i%2],None,(-.0+.86*math.cos(a),-.1+.86*math.sin(a),4.1+(.1 if i%2 else .0)),(math.pi/2,0,a+math.pi/2),.13)
CH=[chipmesh((.01,.3,.12),'xanh'),chipmesh((.012,.012,.02),'den'),chipmesh((.5,.01,.03),'do')]
for x,y,h,c in((-2.75,.2,12,0),(-3.45,.9,18,1),(-2.4,-1.3,5,2),(2.8,.2,11,2),(3.5,.9,17,0),(2.5,-1.3,6,1)):
    for i in range(h): add('nenvat',CH[c],None,(x+R(-.03,.03),y+R(-.03,.03),.08+.152*i),(0,0,R(0,6)))
for _ in range(9): add('nenvat',CH[random.randrange(3)],None,(R(-1.7,1.7),R(-3,-2),.08),(0,0,R(0,6)))
bay(CH); hat('bui',70,(1,.85,.4)); tuong((.005,.13,.07),.5); den((.2,1,.5),(1,.7,.25),wall=(.05,.8,.35)); the_gioi((.012,.05,.03),.7); render(['As','Kh'],['vuong','bay','bui'])
