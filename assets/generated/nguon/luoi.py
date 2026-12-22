import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
from mathutils import Matrix
def ca(name,loc,rot,k,col,bung):
    M=Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((k,k,k,1)); ds=[]
    m,b,nt=mat('ca'+name,col,.35,.2,Coat_Weight=1); t=img(nt,'vay.png',True); r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.1; e[0].color=(*bung,1); e[1].position=.7; e[1].color=(*col,1); nt.links.new(t.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.7; bu.inputs['Distance'].default_value=.05; nt.links.new(t.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    o=ball(1,(0,0,0),m,name,seg=64)
    for v in o.data.vertices: x=v.co.x; tp=(1-.55*max(0,x)**1.5); v.co=(x*1.25,v.co.y*.42*tp,v.co.z*.72*tp)
    ds.append(o); vm=mat('vm'+name,bung,.1,.3,Coat_Weight=.8,Subsurface_Weight=.2,Emission_Color=(*bung,1),Emission_Strength=.12)[0]
    def fin(pts,y=0,ry=0):
        N=10; v=[];f=[]; a,b,c,d=[Vector((p[0],y,p[1])) for p in pts]
        for i in range(N+1):
            for j in range(N+1): s,t_=i/N,j/N; p=(a*(1-s)+b*s)*(1-t_)+(d*(1-s)+c*s)*t_; v.append((p.x,p.y+ry*t_+.035*math.sin(s*28)*t_,p.z+.05*math.sin(s*9)*t_))
        for i in range(N):
            for j in range(N): q=i*(N+1)+j; f.append((q,q+1,q+N+2,q+N+1))
        me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); o=add(name,me,vm); smooth(o); s_=o.modifiers.new('s','SOLIDIFY'); s_.thickness=.03; ds.append(o)
    fin(((1.02,.18),(1.02,-.02),(1.95,.05),(2.05,.95))); fin(((1.02,.02),(1.02,-.18),(2.0,-.9),(1.95,-.05))); fin(((-.55,.55),(.75,.4),(1.0,.95),(.05,1.25))); fin(((-.2,-.55),(.4,-.45),(.65,-1.0),(.2,-1.1))); fin(((-.35,-.05),(-.3,-.25),(.4,-.6),(.35,-.1)),-.4,-.3)
    for s in(-1,1): ds.append(ball(.17,(-.78,s*.24,.16),mat('mt',(.97,.97,.95),0,.08,Coat_Weight=1)[0],name,seg=24)); ds.append(ball(.10,(-.83,s*.35,.17),mat('cn',(.01,.01,.02),0,.05,Coat_Weight=1)[0],name,seg=24))
    ds.append(tor(.17,.03,(-.78,-.29,.16),gold,(math.radians(80),0,.25),name))
    bpy.context.view_layer.update()
    for o in ds: o.matrix_world=M@o.matrix_world
ca('ca1',(0,-1.0,2.9),(.05,.18,.25),1.25,(1,.42,.03),(1,.75,.2)); ca('ca2',(-1.95,-.2,1.45),(0,-.2,-.35),.72,(.9,.02,.06),(1,.45,.3)); ca('ca3',(1.95,-.3,1.4),(0,-.15,math.pi+.35),.72,(.05,.25,.95),(.4,.85,1)); ca('ca4',(-1.7,1.2,4.75),(0,.15,math.pi-.3),.5,(.6,.05,.85),(1,.6,1)); ca('ca5',(2.1,1.0,4.6),(0,.1,.3),.5,(.03,.6,.4),(.7,1,.5))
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
