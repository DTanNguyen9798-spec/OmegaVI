import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
xoe((('9h',20),('Ks',2)),(-1.25,.1,.45),.8); xoe((('8h',-2),('Qs',-22)),(1.2,-.55,.05),.86)
san((.006,.012,.06),(.75,.55,.25)); dia(2.9,2.95,2.5,(.01,.02,.12)); g=gemmesh((.15,.45,1),'xl',.4); add('gem',g,None,(0,.1,4.75),(.1,.1,.35),.72)
for i in range(18): a=i*math.pi/9; add('nenvat',g,None,(3.08*math.cos(a),2.3,2.95+3.08*math.sin(a)),(math.pi/2,0,a),.13)
CH=[chipmesh((.01,.1,.55),'l'),chipmesh((.6,.42,.1),'v'),chipmesh((.012,.012,.02),'d')]
for x,y,h,c in((-3.1,.3,13,0),(-3.75,1.1,19,1),(-2.7,-1.6,5,2),(3.1,.3,12,2),(3.75,1.1,20,0),(2.8,-1.6,4,1)):
    for i in range(h): add('nenvat',CH[c],None,(x+R(-.03,.03),y,.08+.152*i),(0,0,R(0,6)))
bay(CH); hat('bui',80,(.6,.8,1)); tuong((.01,.05,.34),.5); den((.2,.5,1),(1,.7,.35),wall=(.05,.25,1)); the_gioi((.012,.025,.07),.7); render(['9h','Ks','8h','Qs'],['gem','bay','bui'])
