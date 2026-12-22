import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
from mathutils import Matrix
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'khoi.py')).read())
def vay_ca(ten,goc,dau,cuoi,mau1,mau2,m,cong=.12,N=14):  # vay lua: quat tu goc ra duong vien
    G=Vector(goc); D=[Vector(p) for p in dau]; v=[]; f=[]; M=28
    for i in range(M+1):
        t=i/M*(len(D)-1); k=min(int(t),len(D)-2); u=t-k; a,b,c,d=D[max(k-1,0)],D[k],D[k+1],D[min(k+2,len(D)-1)]
        e=.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3); e=G+(e-G)*(1-.07*abs(math.sin(i*math.pi/3.5)))
        for j in range(N+1): s_=j/N; p=G.lerp(e,s_); p.y+=math.sin(i*1.5)*cong*s_**1.5; v.append(p)
    for i in range(M):
        for j in range(N): q=i*(N+1)+j; f.append((q,q+1,q+N+2,q+N+1))
    me=bpy.data.meshes.new(ten); me.from_pydata(v,[],f); at=me.color_attributes.new('mau','FLOAT_COLOR','POINT')
    for q in range(len(v)): i,j=divmod(q,N+1); at.data[q].color=(*tron(mau1,mau2,(j/N)**1.4+(.35 if i%4==0 else 0)),1)
    o=add(ten,me,m); smooth(o); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.012; return o
def ca(name,loc,rot,k,col,bung,dom=None):
    nhat=tron(col,bung,.8); toi=tuple(x*.45 for x in col)
    def mau(p):
        x,y,z=p; n=noise.noise(Vector((x*1.7,y*1.7,z*1.7+len(name)*3)))
        c=tron(col,bung,(-z+.05)*2.2); c=tron(c,toi,(z-.45)*2.5)
        if dom and n>.12 and x>-.55: c=tron(c,dom,(n-.12)*9)
        return c
    ds=[khoi(name,[((-.45,0,.02),(.7,.46,.62),(0,0,0)),((.1,0,.02),(.82,.42,.66),(0,0,0)),((.72,0,0),(.5,.24,.36),(0,0,0)),((1.08,0,0),(.3,.12,.22),(0,0,0)),((-.92,0,-.08),(.33,.3,.3),(0,0,0))],mau,.22,.028,(9,.55,.07),.25)]
    mv,b,nt=mat('vay'+name,(1,1,1),.1,.22,Coat_Weight=.6,Transmission_Weight=.25,IOR=1.2); a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='mau'; nt.links.new(a.outputs['Color'],b.inputs['Base Color']); nt.links.new(a.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.18
    ds.append(vay_ca(name,(1.15,0,0),[(1.45,.1,.5),(2.15,.2,1.05),(2.05,.1,.45),(1.65,0,.05),(2.0,-.05,-.4),(2.2,-.1,-1.0),(1.4,0,-.5)],None,col,nhat,mv,.14))
    ds.append(vay_ca(name,(.0,0,.45),[(-.5,0,.66),(-.2,0,1.25),(.45,.05,1.38),(.85,.1,1.1),(.62,0,.55)],None,col,nhat,mv,.09))
    ds.append(vay_ca(name,(.2,0,-.45),[(-.25,0,-.6),(.05,-.05,-1.05),(.7,0,-1.15),(.55,0,-.5)],None,col,nhat,mv,.08))
    for s in(-1,1):
        ds.append(vay_ca(name,(-.35,s*.42,-.15),[(-.2,s*.62,.02),(.3,s*.86,-.12),(.45,s*.82,-.55),(-.05,s*.6,-.45)],None,col,nhat,mv,.05))
        ds.append(ball(.21,(-.84,s*.25,.14),mat('mt'+name,(.96,.95,.9),0,.08,Coat_Weight=1)[0],name,seg=32))
        ds.append(ball(.135,(-.9,s*.4,.14),mat('tm'+name,(.02,.16,.3),0,.05,Coat_Weight=1)[0],name,seg=24))
        ds.append(ball(.082,(-.94,s*.49,.14),mat('cn'+name,(.002,.002,.004),0,.03,Coat_Weight=1)[0],name,seg=24))
        ds.append(ball(.035,(-.99,s*.56,.22),mat('sg'+name,(1,1,1),0,.1,Emission_Color=(1,1,1,1),Emission_Strength=2)[0],name,seg=10))
        ds.append(tor(.215,.028,(-.84,s*.28,.14),gold,(math.radians(90),0,-s*.22),name))
        ds.append(ong(name,[(-.45,s*.4,.36),(-.33,s*.47,.0),(-.47,s*.4,-.34)],[.012,.026,.01],mat('mg'+name,toi,0,.3)[0],10))
    ds.append(tor(.085,.04,(-1.2,0,-.1),mat('moi'+name,(.85,.16,.16),0,.25,Coat_Weight=1)[0],(0,math.radians(78),0),name))
    bpy.context.view_layer.update(); M=Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((k,k,k,1))
    for o in ds: o.matrix_world=M@o.matrix_world
ca('ca1',(0,-1.0,2.85),(.0,.16,.42),1.2,(1,.24,.003),(1,.72,.16),(.9,.012,.004)); ca('ca2',(-1.95,-.2,1.4),(0,-.2,-.45),.72,(.85,.008,.02),(1,.55,.3),(1,.85,.7)); ca('ca3',(1.95,-.3,1.35),(0,-.15,math.pi+.45),.72,(.01,.12,.85),(.3,.85,1),(1,.55,.02)); ca('ca4',(-1.7,1.2,4.7),(0,.15,math.pi-.4),.52,(.4,.02,.75),(1,.55,1)); ca('ca5',(2.1,1.0,4.55),(0,.1,.4),.52,(.0,.45,.3),(.65,1,.45),(1,.8,.05))
# luoi vang cong sau dan ca
N=26; pt=lambda i,j:Vector(((i/N-.5)*7.4,1.9+1.0*math.cos((i/N-.5)*3)-.9*(j/N-.5)**2*3,.0+6.0*j/N+.5*math.cos((i/N-.5)*6)))
cu=bpy.data.curves.new('luoi','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.022
for q in range(-N,N+1,2):
    for d in(1,-1):
        P=[pt(i,(d*i+q)%(2*N) if False else d*i+q) for i in range(N+1) if 0<=d*i+q+(N if d<0 else 0)<=N] if d>0 else [pt(i,-i+q+N) for i in range(N+1) if 0<=-i+q+N<=N]
        if len(P)>1: s=cu.splines.new('POLY'); s.points.add(len(P)-1); [setattr(s.points[k],'co',(*p,1)) for k,p in enumerate(P)]
cu.materials.append(gold); lo=bpy.data.objects.new('luoi',cu); C.objects.link(lo); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(lo.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(lo); add('nenluoi',me,None)
# san ho, day bien, bong bong
o=ball(1,(0,1,-.7),mat('catb',(.35,.42,.4),0,.85)[0],seg=64); o.scale=(9,5,1.0)
for i in range(26):
    s=random.choice((-1,1)); x,y=s*R(2.0,4.4),R(-1.6,2.2); c=random.choice([(1,.1,.25),(1,.35,.05),(.7,.08,.9),(1,.6,.1)]); m=mat(f'sh{i}',c,0,.5,Subsurface_Weight=.3,Emission_Color=(*c,1),Emission_Strength=.15)[0]
    for k in range(6): h=R(.5,1.5); a=R(-.6,.6); bpy.ops.mesh.primitive_cone_add(vertices=14,radius1=.1,radius2=.05,depth=h,location=(x+.5*h*math.sin(a),y,.2+.5*h*math.cos(a)),rotation=(R(-.2,.2),a,0)); last(m); ball(.09,(x+h*math.sin(a),y,.2+h*math.cos(a)),m,seg=12)
bb=mat('bb',(.8,1,1),0,0,Transmission_Weight=1,IOR=1.05,Coat_Weight=1,Emission_Color=(.5,.9,1,1),Emission_Strength=.15)[0]
for _ in range(46): ball(R(.03,.13),(R(-3.2,3.2),R(-2.5,1.5),R(.4,5.6)),bb,'bong',seg=20)
cm=coinmesh(); bay([cm],pts=[(-2.8,-1.6,3.2),(2.8,-1.6,3.3),(-.9,-1.8,.85),(1.0,-1.8,.8),(0,-.5,5.1)]); [dongtien(cm,s,60,2.4,-1.5,.5,.5) for s in(-1,1)]
tuong((.005,.17,.42),.8); den((.1,.8,1),(.5,.8,1),380,(.7,.95,1),wall=(.03,.5,1)); area((0,2,9),(0,0,2),2,500,(.5,.95,1)); the_gioi((.02,.12,.22),.9); render(['ca1'],['ca2','ca3','ca4','ca5','bong','bay'])
