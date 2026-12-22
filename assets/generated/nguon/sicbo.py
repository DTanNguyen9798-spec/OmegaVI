import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
p=mat('nut',(1,.82,.4),1,.15)[0]; d=diemesh((.28,.012,.62),p,'xt'); w=diemesh((.9,.86,.8),mat('nt',(.35,.01,.6),0,.15,Coat_Weight=1)[0],'xw')
add('x1',w,None,(-.72,-.2,1.75),(.5,.3,.4),1.02); add('x2',d,None,(.7,-.25,1.7),(.35,-.3,-.45),1.02); add('x3',d,None,(0,-.35,2.75),(.6,.25,.8),1.02)
kinh=mat('kinh',(.95,.9,1),0,0,Transmission_Weight=1,IOR=1.12,Alpha=.35)[0]
lathe([(1.75,1.0),(1.78,1.6),(1.78,2.6),(1.55,3.4),(1.0,3.95),(.4,4.2),(0,4.25)],kinh,(0,-.2,0),name='nenvat')
lathe([(0,.0),(2.35,0),(2.4,.2),(2.15,.34),(2.1,.55),(1.95,.7),(1.95,.95),(1.8,1.06),(0,1.06)],gold,(0,-.2,0)); tor(2.12,.07,(0,-.2,.45),mat('tim',(.22,.01,.5),0,.1,Coat_Weight=1)[0],(0,0,0))
lathe([(0,0),(.3,0),(.35,.15),(.12,.25),(.2,.5),(.1,.7),(0,.75)],gold,(0,-.2,4.2)); g=gemmesh((.6,.1,1),'gm',.5)
for i in range(16): a=i*math.pi/8; add('nenvat',g,None,(2.38*math.cos(a),-.2+2.38*math.sin(a),.2),(math.pi/2,0,a+math.pi/2),.12)
san((.02,.006,.05),(.7,.35,.9)); dia(2.95,2.95,2.5,(.05,.01,.13)); tia(36,3.8,2.95); CH=[chipmesh((.2,.01,.5),'tm'),chipmesh((.55,.01,.05),'dd')]; bay(CH); cm=coinmesh(); [dongtien(cm,s,100,3.1) for s in(-1,1)]
hat('bui',80,(1,.7,1)); tuong((.12,.01,.36),.5); den((.6,.2,1),(1,.3,.8),wall=(.45,.06,1)); the_gioi((.035,.012,.07),.7); render(['x1','x2','x3'],['bay','bui'])
