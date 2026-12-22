import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
lantern((0,-.6,2.75),1.15,(1,.04,.01),'den1',.82,1.0); lantern((-1.95,.0,3.6),.72,(1,.5,.03),'den2',.95,.9); lantern((1.95,.0,3.6),.72,(.05,.55,1),'den3',.95,.8); lantern((-2.1,-.9,1.85),.5,(.9,.08,.5),'den4',.82,.9); lantern((2.1,-.9,1.85),.5,(.15,.9,.3),'den5',.82,.7)
o=[]; 
for i in range(5):
    a=i*2*math.pi/5+math.pi/2; o=ball(.2,(.28*math.cos(a),-1.76,2.75+.28*math.sin(a)),gold,'den1',(1,.25,1),24)
ball(.13,(0,-1.8,2.75),gold,'den1',(1,.4,1),24)
tg=mat('tuongv',(.75,.42,.08),0,.8)[0]; ng=mat('ngoi',(.16,.03,.015),0,.6)[0]; g_=go((.2,.07,.02),'gon'); sg=mat('cuaso',(1,.6,.2),0,.5,Emission_Color=(1,.5,.12,1),Emission_Strength=4)[0]
for s in(-1,1):   # hai day nha pho co
    for i in range(4):
        y=1.5+i*2.7; x=s*(4.3-i*.28); h=3.3+.4*(i%2); hop((2.2,2.5,h),(x+s*.6,y,h/2),tg,b=.03)
        for z in(.95,2.4): hop((.1,.8,.95),(x-s*.5,y-.45,z),sg,b=.01); hop((.12,.1,1.1),(x-s*.54,y-.9,z),g_,b=.01); hop((.12,.1,1.1),(x-s*.54,y+.0,z),g_,b=.01); hop((.14,1.0,.09),(x-s*.54,y-.45,z+.52),g_,b=.01)
        for k in range(9): t=k/8; hop((.38,2.7,.12),(x-s*(.85-1.5*t),y,h+.05+.95*t),ng,(0,-s*.5,0),b=.05)
        hop((1.0,.06,.9),(x+s*.2,y-1.27,1.3),sg,b=.01)
        for z in(1.8,): lantern((x-s*.95,y-.4,2.75),.24,random.choice([(1,.05,.02),(1,.45,.04),(.9,.08,.5)]))
nuoc((.01,.02,.05),.3,40); lt=mat('hoadang',(1,.4,.5),0,.5,Emission_Color=(1,.35,.15,1),Emission_Strength=2)[0]
for x,y in((-1.6,-2.6),(1.5,-2.9),(-.3,-1.9),(2.4,-1.8),(-2.6,-1.6),(.7,.2),(-1.0,1.2)): 
    for i in range(7): a=i*2*math.pi/7; ball(.13,(x+.15*math.cos(a),y+.15*math.sin(a),.09),lt,sc=(1,1,.8),seg=16)
    ball(.07,(x,y,.2),sg,seg=12)
trang((0,14,5.6),2.2,(1,.7,.3),(1,.95,.7),1.2,False); cm=coinmesh(); bay([cm],pts=[(-2.9,-2.2,.95),(2.9,-2.2,1.0),(-1.1,-1.4,4.7),(1.15,-1.4,4.75)]); hat('bui',90,(1,.75,.3)); tuong((.04,.03,.24),.6,20); den((1,.35,.12),(1,.5,.25),260,wall=(.15,.1,.8)); the_gioi((.035,.03,.09),.9); render(['den1'],['den2','den3','den4','den5','bay','bui'])
