import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
def banh(loc,rz,sc,name,tilt=0):
    m,b,nt=mat('bt'+name,(.62,.23,.05),0,.38,Coat_Weight=.5,Subsurface_Weight=.15); k=img(nt,'drum.png',True); r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=(.75,.33,.08,1); e[1].color=(.36,.10,.015,1); nt.links.new(k.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=1; bu.inputs['Distance'].default_value=.12; nt.links.new(k.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    side,_,_=mat('ts'+name,(.6,.22,.045),0,.4,Coat_Weight=.4); N=144; prof=[(0,0),(.9,0),(1.0,.08),(1.04,.3),(1.0,.52),(.93,.6)]; v=[];f=[]
    for q,(r_,z) in enumerate(prof[1:]):
        for i in range(N): a=i*2*math.pi/N; g=1+.055*abs(math.sin(a*6)); v.append((r_*g*math.cos(a),r_*g*math.sin(a),z))
    for q in range(4): f+=[(q*N+i,q*N+(i+1)%N,(q+1)*N+(i+1)%N,(q+1)*N+i) for i in range(N)]
    f.append(tuple(4*N+i for i in range(N))); me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); u=me.uv_layers.new()
    for l in me.loops: c=me.vertices[l.vertex_index].co; u.data[l.index].uv=(c.x/1.98+.5,c.y/1.98+.5)
    me.materials.append(side); me.materials.append(m); me.polygons[-1].material_index=1; o=add(name,me,None,loc,(tilt,0,rz),sc); [setattr(p,'use_smooth',True) for p in me.polygons[:-1]]
banh((0,-1.0,1.15),0,1.45,'banh1',math.radians(62)); banh((-1.75,-1.5,.12),.4,.78,'banh2',math.radians(18)); banh((1.75,-1.5,.12),.9,.78,'banh3',math.radians(18))
lathe([(0,.0),(2.7,.0),(3.1,.2),(3.2,.22),(3.1,.08),(2.6,-.1),(0,-.1)],mat('khay',(.4,.01,.02),0,.1,Coat_Weight=1)[0],(0,-1.0,.08)); tor(3.17,.05,(0,-1.0,.3),gold,(0,0,0))
trang((0,4.5,3.6),2.95,(1,.55,.12),(1,.95,.6),1.35)
def sao(x,y,z,k,name):
    from mathutils import Matrix
    pts=[((1 if i%2==0 else .42)*math.cos(i*math.pi/5+math.pi/2),(1 if i%2==0 else .42)*math.sin(i*math.pi/5+math.pi/2)) for i in range(10)]
    v=[(a*k,0,b*k) for a,b in pts]+[(0,-.3*k,0),(0,.3*k,0)]; f=[(i,(i+1)%10,10) for i in range(10)]+[((i+1)%10,i,11) for i in range(10)]; me=bpy.data.meshes.new(name); me.from_pydata(v,[],f)
    a_=mat('s1'+name,(.95,.02,.03),0,.3,Emission_Color=(1,.03,.02,1),Emission_Strength=.8)[0]; b_=mat('s2'+name,(1,.55,.03),0,.3,Emission_Color=(1,.45,.03,1),Emission_Strength=.8)[0]; me.materials.append(a_); me.materials.append(b_)
    for i,p in enumerate(me.polygons): p.material_index=i%2
    add(name,me,None,(x,y,z)); tor(1.08*k,.05*k,(x,y,z),gold,name=name)
    for i in range(10): a,b=Vector((pts[i][0]*k,0,pts[i][1]*k)),Vector((pts[(i+1)%10][0]*k,0,pts[(i+1)%10][1]*k)); d=b-a; bpy.ops.mesh.primitive_cylinder_add(radius=.03*k,depth=d.length,location=Vector((x,y,z))+(a+b)/2); o=last(gold,name); o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y')
    bpy.ops.mesh.primitive_cylinder_add(radius=.015,depth=3,location=(x,y,z+k*1.05+1.5)); last(gold,name)
    for q in(-.12,0,.12): bpy.ops.mesh.primitive_cylinder_add(radius=.02,depth=.9*k,location=(x+q,y,z-1.5*k)); last(a_,name)
sao(-2.35,-.6,3.75,.85,'sao1'); sao(2.35,-.6,3.75,.85,'sao2')
lantern((-3.6,3,5.0),.5,(1,.3,.03)); lantern((3.7,3,5.1),.5,(1,.3,.03)); san((.05,.012,.05),(1,.5,.25)); cm=coinmesh(); bay([cm],pts=[(-2.7,-2.4,1.6),(2.7,-2.4,1.7),(-1.2,-.8,5.1),(1.3,-.8,5.15)])
hat('bui',90,(1,.8,.35)); tuong((.2,.02,.2),.55); den((1,.45,.12),(1,.55,.25),wall=(.8,.12,.5)); the_gioi((.06,.02,.06),.8); render(['banh1'],['banh2','banh3','sao1','sao2','bay','bui'])
