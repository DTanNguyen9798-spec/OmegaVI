import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
cat=mat('cat',(.8,.55,.26),0,.8)[0]; o=ball(1,(0,.4,-.5),cat,seg=64); o.scale=(4.6,3.2,1.1); nuoc((.0,.13,.13),.4)
ruong((.25,-.7,.45),-.28,.92,'ruong'); cm=coinmesh(); cl=[(1,.03,.1),(.05,1,.4),(.2,.45,1)]; G=[gemmesh(c,f'g{i}',.45) for i,c in enumerate(cl)]
for _ in range(150): x=R(-1.2,1.2); y=R(-.7,.5); add('ruong',cm,None,(.25+x-.2*y,-.75+y+.28*-x,1.5+.35*(1-(x/1.25)**2)+R(-.1,.05)),(R(-.6,.6),R(-.6,.6),R(0,6)),.7)
for i in range(9): add('ruong',G[i%3],None,(.25+R(-1,1),-1.1+R(-.2,.2),1.85+R(0,.15)),(R(-.8,.8),R(-.8,.8),R(0,6)),R(.14,.24))
th=go((.36,.2,.09),'than'); lam,_,_=mat('ladua',(.02,.32,.05),0,.35,Coat_Weight=.6,Subsurface_Weight=.2)
def dua(x,y,h,lean,nm):
    p=[]; 
    for i in range(15): t=i/14; q=(x+lean*t*t,y,.3+h*t); ball(.24-.09*t+(.03 if i%2 else 0),q,th,nm,(1,1,.95 if h<4.2 else 1.15),24); p=q
    for k in range(11):
        a=k*2*math.pi/11; v=[];f=[]; N=14
        for i in range(N+1):
            u=i/N; r=2.0*u; z=.55*math.sin(u*2.1)-1.25*u*u; w=.33*math.sin(math.pi*min(1,u*.93+.07))**.7*(1 if i%2 else .62)
            for s_ in(-1,0,1): v.append((r*math.cos(a)-s_*w*math.sin(a),r*math.sin(a)+s_*w*math.cos(a),z-.13*abs(s_)))
        for i in range(N): b=i*3; f+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
        me=bpy.data.meshes.new(nm); me.from_pydata(v,[],f); add(nm,me,lam,(p[0],p[1],p[2]+.1))
    for a in(0,2,4): ball(.19,(p[0]+.22*math.cos(a),p[1]+.22*math.sin(a)-.1,p[2]-.12),th,nm,seg=24)
dua(-2.75,.9,4.0,.9,'dua1'); dua(3.0,1.3,3.5,-.6,'dua2')
# xeng, la ban, cot moc
hop((.13,.13,2.0),(-1.75,-1.3,1.35),th,(0,.32,0)); ball(1,(-2.1,-1.3,.35),mat('thep',(.6,.62,.68),1,.25)[0],sc=(.34,.07,.5)); tor(.42,.09,(2.25,-2.0,.62),gold,(math.radians(62),0,-.2)); 
o=ball(.42,(2.25,-1.98,.62),mat('mat',(.95,.9,.78),0,.2,Coat_Weight=1)[0]); o.scale=(1,1,.12); o.rotation_euler=(math.radians(62),0,-.2)
trang((.2,8,4.6),2.2,(1,.45,.08),(1,.95,.55),1.4,False); bay([cm]+G[:0],sc=1.0); hat('bui',60,(1,.9,.5)); tialua('tia',200,(.2,-1,1.7)); tuong((.02,.32,.36),.8); den((.2,1,.7),(1,.65,.25),420,wall=(.1,.8,.8)); the_gioi((.06,.16,.17),.9); render(['ruong'],['dua1','dua2','bay','bui','tia'])
