import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
th=go((.36,.2,.09),'than'); lam,_,_=mat('ladua',(.02,.32,.05),0,.35,Coat_Weight=.6,Subsurface_Weight=.2)
def dua(x,y,h,lean,nm):
    p=None
    for i in range(15): t=i/14; q=(x+lean*t*t,y,.3+h*t); ball(.24-.09*t+(.03 if i%2 else 0),q,th,nm,(1,1,.95 if h<4.2 else 1.15),24); p=q
    for k in range(11):
        a=k*2*math.pi/11; v=[];f=[]; N=14
        for i in range(N+1):
            u=i/N; r=2.0*u; z=.55*math.sin(u*2.1)-1.25*u*u; w=.33*math.sin(math.pi*min(1,u*.93+.07))**.7*(1 if i%2 else .62)
            for s_ in(-1,0,1): v.append((r*math.cos(a)-s_*w*math.sin(a),r*math.sin(a)+s_*w*math.cos(a),z-.13*abs(s_)))
        for i in range(N): b=i*3; f+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
        me=bpy.data.meshes.new(nm); me.from_pydata(v,[],f); add(nm,me,lam,(p[0],p[1],p[2]+.1))
    for a in(0,2,4): ball(.19,(p[0]+.22*math.cos(a),p[1]+.22*math.sin(a)-.1,p[2]-.12),th,nm,seg=24)
from mathutils import noise
# vinh: nuoc xanh, nui da, dua, kho bau mo nap phun vang; tong do vang
nuoc((.0,.2,.42),.35,70)
def nui(x,y,w,h,m,nm='nenvat'):
    o=ball(1,(x,y,0),m,nm,seg=96)
    for v in o.data.vertices:
        c=v.co.copy(); n=noise.noise(c*2.3+Vector((x,y,0))); q=noise.noise(c*6+Vector((x,0,0))); f=1+.35*n+.14*q; v.co=Vector((c.x*w*f,c.y*w*f,max(c.z,-.05)*h*f))
da=mat('da',(.05,.16,.09),0,.85)[0]; da2=mat('da2',(.22,.05,.08),0,.9,Emission_Color=(.5,.08,.1,1),Emission_Strength=.12)[0]
for x,y,w,h,m in((-12,9,2.0,4.2,da),(-8.6,13,1.6,3.4,da2),(-4,14,1.3,2.4,da2),(10.5,8,2.2,4.8,da),(13.5,11,2.4,3.8,da2),(1,15,1.1,2.0,da2)): nui(x,y,w,h,m)
cat=mat('cat',(.85,.55,.2),0,.8)[0]; o=ball(1,(5.2,.2,-.45),cat,seg=64); o.scale=(4.6,2.6,.8); o=ball(1,(-11,0,-.55),cat,seg=64); o.scale=(3,2,.8)
dua(8.6,.9,3.9,-1.0,'nenvat'); dua(1.6,1.6,3.6,-.9,'nenvat'); dua(-11.2,.8,3.6,1.0,'nenvat')
C0=(5.2,-.6,.3); ruong(C0,-.18,1.3,'ruong'); cm=coinmesh(); G=[gemmesh(c,f'g{i}',.55) for i,c in enumerate(((1,.02,.08),(.03,1,.35),(.15,.4,1),(1,.55,.02)))]
for _ in range(230): x=R(-1.6,1.6); y=R(-.9,.6); add('ruong',cm,None,(C0[0]+x,C0[1]+y,1.75+.75*max(0,1-(x/1.7)**2)+R(-.2,.05)),(R(-.6,.6),R(-.6,.6),R(0,6)),.8)
for i in range(16): add('ruong',G[i%4],None,(C0[0]+R(-1.4,1.4),C0[1]-.8+R(-.3,.2),2.0+R(0,.7)),(R(-.8,.8),R(-.8,.8),R(0,6)),R(.18,.32))
for _ in range(320): x=R(-3.4,3.6); add('nenvat',cm,None,(C0[0]+x,C0[1]-1.4+R(-.6,.6),max(.1,.55-.04*x*x)+R(-.1,.15)),(R(-.5,.5),R(-.5,.5),R(0,6)),.75)
# vang ngoc phun len
for i in range(110):
    a=R(.25,2.9); r=R(1.2,4.4); p=(C0[0]+r*math.cos(a)*1.35,C0[1]+R(-1,.5),2.1+r*math.sin(a)*.62); add('bay',cm if i%6 else G[(i//6)%4],None,p,(R(.4,2.5),R(-.9,.9),R(0,6)),R(.45,.95) if i%6 else R(.2,.34))
trang((10,9,2.8),2.4,(1,.3,.02),(1,.85,.3),3.2,False)
mt=mat('tiasang',(1,.6,.1),0,.5,Emission_Color=(1,.55,.08,1),Emission_Strength=1.6)[0]
for i in range(26): a=i*2*math.pi/26; bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.24,depth=(5,2.8)[i%2],location=(10+3.6*math.cos(a),9.2,2.8+3.6*math.sin(a)),rotation=(0,math.pi/2-a,0)); last(mt,'nenvat',False)
tialua('tia',420,(5.2,-.6,2.2),(1,.6,.08)); tuong((.5,.02,.015),.75,16); den((1,.25,.05),(1,.65,.12),650,wall=(1,.3,.03)); area((-9,-5,6),(-6,0,1),4,350,(1,.7,.4)); area((10,-5,5),(6,0,1),3,200,(1,.8,.4)); the_gioi((.2,.035,.02),.9); render(['ruong'],['bay','tia'])
