import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'khoi.py')).read())
# dieu phuong hoang: canh long lua, than vang, duoi dai ruc sang, troi hoang hon
def mau_m(n):
    m,b,nt=mat(n,(1,1,1),.35,.25,Coat_Weight=.7); a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='mau'; nt.links.new(a.outputs['Color'],b.inputs['Base Color']); nt.links.new(a.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.18; return m
DO=(.75,.004,.008); CAM=(1,.2,.002); V=(1,.62,.03)
mv=mau_m('long'); C0=Vector((0,-.6,2.75))
def P(x,z,y=0): return (C0.x+x,C0.y+y,C0.z+z)
for s in(-1,1):
    for k,(a,L,c1,c2,y) in enumerate(((62,3.0,DO,V,.12),(40,3.3,DO,CAM,.08),(18,3.1,CAM,V,.04),(-4,2.6,DO,V,0),(-25,2.0,CAM,V,-.04))):
        a=math.radians(a); u=Vector((s*math.cos(a),0,math.sin(a))); w=Vector((-s*math.sin(a),0,math.cos(a))); G=Vector(P(s*.25,.1-k*.1,y))
        vien=[G+u*L*.45+w*.3,G+u*L*.8+w*.34,G+u*L*1.02+w*.16,G+u*L*.78-w*.12,G+u*L*.42-w*.2]
        vay_ca('dieu',G,[tuple(p) for p in vien],None,c1,c2,mv,.08)
        ong('dieu',[G,G+u*L*.5+w*.16+Vector((0,-.05,0)),G+u*L*.98+w*.15],[.06,.035,.006],gold,8)
ong('dieu',[P(0,-.95,-.1),P(0,-.35,-.25),P(0,.35,-.25),P(.06,.95,-.3),P(.24,1.3,-.4)],[.14,.45,.34,.17,.24],mat('than',(.9,.3,.005),.7,.22,Coat_Weight=1)[0],24)
for i in range(16): x=((i%4)-1.5)*.18+(.09 if (i//4)%2 else 0); z=.3-(i//4)*.24; ball(.09*(1-.12*(i//4)),P(x*(1-.13*(i//4)),z,-.62+abs(x)*.4),gold,'dieu',sc=(1,.45,1.25),seg=16)
ong('dieu',[P(.25,1.33,-.55),P(.55,1.22,-.7),P(.78,1.02,-.7)],[.14,.075,.004],gold,12)
ball(.08,P(.34,1.4,-.66),mat('matp',(1,1,1),0,.1,Emission_Color=(.4,1,1,1),Emission_Strength=5)[0],'dieu',seg=16)
for k,(dx,dz) in enumerate(((-.15,2.25),(.3,2.3),(.7,2.05))):
    ong('dieu',[P(.1,1.45,-.4),P((dx+.1)*.6,dz-.25,-.35),P(dx,dz,-.3)],[.05,.03,.006],gold,8); ball(.1,P(dx,dz,-.3),mat('ng'+str(k),(1,.03,.08),.2,.05,Emission_Color=(1,.05,.1,1),Emission_Strength=2)[0],'dieu',seg=16)
ball(.19,P(0,.18,-.7),mat('ngoc',(.02,.8,.9),0,0,Transmission_Weight=1,IOR=1.8,Emission_Color=(.02,.8,.9,1),Emission_Strength=1.6)[0],'dieu')
for k,(x1,x2,c) in enumerate(((-.2,-1.7,DO),(0,-.5,V),(.15,1.0,CAM),(.3,1.9,DO),(-.35,-2.6,CAM))):
    pts=[P(x1*.4,-.8,.1),P(x2*.45+.35*(-1)**k,-1.55,.05),P(x2*.8-.25*(-1)**k,-2.1,-.1),P(x2,-2.65-.1*(k%2),-.2)]
    ong('duoi',pts,[.07,.075,.05,.012],mat(f'd{k}',c,.4,.25,Emission_Color=(*c,1),Emission_Strength=.9)[0],10)
    e=Vector(pts[-1]); vay_ca('duoi',e,[tuple(e+Vector(q)) for q in ((-.28,0,.05),(-.2,0,-.3),(0,0,-.62),(.2,0,-.3),(.28,0,.05))],None,c,V,mv,.03)
may=mat('may',(.55,.16,.2),0,.9,Subsurface_Weight=.4,Subsurface_Scale=.6,Emission_Color=(.45,.05,.22,1),Emission_Strength=.22)[0]
def cum(x,y,z,k,name='nenvat',n=26):
    for _ in range(n): a=R(-1,1); r_=k*R(.28,.62)*(1-.55*abs(a)); ball(r_,(x+a*k*1.7,y+R(-.4,.4)*k,z+R(-.05,.5)*k*(1-abs(a))),may,name,seg=32)
cum(-3.3,2.0,.4,1.3); cum(3.5,2.2,.6,1.4); cum(0,5,-.6,2.6); cum(-4.8,7,4.0,1.1); cum(4.9,7,4.6,1.0); cum(-3.0,-2.4,-.1,.85,'may1'); cum(3.0,-2.6,-.15,.9,'may2'); cum(0,-2.4,-.9,.9,'may1')
bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=1.7,location=(0,9,3.0)); last(mat('nang',(1,.8,.3),0,.5,Emission_Color=(1,.62,.14,1),Emission_Strength=5)[0])
tia(28,3.4,2.9,y=8,m=mat('tiasang',(1,.6,.1),0,.5,Emission_Color=(1,.55,.08,1),Emission_Strength=2)[0],L=(4.2,2.4),w=.2)
cm=coinmesh(); bay([cm],sc=1.15); [dongtien(cm,s,45,3.0,-1.2,.55,.5) for s in(-1,1)]; tialua('bui',130,(0,.3,2.6),(1,.55,.1)); tuong((.16,.008,.14),.8,20); den((1,.2,.1),(1,.62,.15),430,wall=(1,.16,.04)); the_gioi((.14,.02,.1),.7); render(['dieu'],['duoi','may1','may2','bay','bui'])
