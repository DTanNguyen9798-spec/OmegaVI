import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
def quat(ds,cx,y,base,tilt,sc,n0):   # mot phom ba la xoe
    for i,(n,a) in enumerate(ds):
        a=math.radians(a+tilt); off=Vector((-math.sin(a)*2.15,0,math.cos(a)*2.15))*sc
        o=card(n,Vector((cx,y,base))+off+Vector((0,-.10*i,0)),(Euler((math.radians(81),0,0)).to_matrix()@Euler((0,0,a)).to_matrix()).to_euler()); o.scale=(sc,)*3
quat((('9s',20),('9c',0),('9d',-20)),-1.12,.25,.75,13,.86,0)
quat((('5h',20),('6h',0),('7h',-20)),1.0,-.75,.1,-9,.92,3)
# nuoc ao dem
m,b,nt=mat('nuoc',(.0,.028,.03),0,.04,Coat_Weight=1); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=60; n.inputs['Detail'].default_value=3
tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['UV'],n.inputs[0]); bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.22; bu.inputs['Distance'].default_value=.12; nt.links.new(n.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(m)
# trang ngoc vien vang
m,b,nt=mat('trang',(.8,.95,.85),0,.6,Emission_Strength=1.15); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.3; n.inputs['Detail'].default_value=9
r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[0].color=(.05,.34,.27,1); r.color_ramp.elements[1].position=.68; r.color_ramp.elements[1].color=(.85,1,.74,1)
nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Emission Color'])
bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=2.75,location=(0,4.2,3.35)); o=bpy.context.object; o.scale.y=.3; o.data.materials.append(m); smooth(o)
for R_,w in((3.1,.1),(3.42,.045)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=w,major_segments=128,minor_segments=20,location=(0,3.6,3.3),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.data.materials.append(gold); smooth(o)
jade,_,_=mat('ngoc',(.02,.42,.24),0,.12,Subsurface_Weight=.5,Subsurface_Scale=.2,Coat_Weight=1)
bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=.12); jm=bpy.context.object.data; smooth(bpy.context.object); bpy.data.objects.remove(bpy.context.object); jm.materials.append(jade)
for i in range(24): a=i*math.pi/12; add('hat',jm,None,(3.27*math.cos(a),3.5,3.3+3.27*math.sin(a)))
# sen
def canh():
    v,f,uv=[],[],[]; N,M=14,8
    for i in range(N+1):
        u=i/N; w=.30*math.sin(math.pi*min(1,u**.75*.97+.03))**.8
        for j in range(M+1): t=j/M*2-1; v.append((u,w*t,.22*u*u+.16*t*t*math.sin(math.pi*u)+.05*u**6)); uv.append((u,j/M))
    for i in range(N):
        for j in range(M): a=i*(M+1)+j; f.append((a,a+M+1,a+M+2,a+1))
    me=bpy.data.meshes.new('canh'); me.from_pydata(v,[],f); q=me.uv_layers.new()
    for l in me.loops: q.data[l.index].uv=uv[l.vertex_index]
    for p in me.polygons: p.use_smooth=True
    return me
pm,b,nt=mat('hong',(1,.3,.5),0,.42,Subsurface_Weight=.35,Subsurface_Scale=.15,Sheen_Weight=.2); tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeValToRGB')
r.color_ramp.elements[0].position=.15; r.color_ramp.elements[0].color=(1,.72,.72,1); r.color_ramp.elements[1].position=.95; r.color_ramp.elements[1].color=(.86,.03,.2,1)
nt.links.new(tc.outputs['UV'],sx.inputs[0]); nt.links.new(sx.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
cme=canh(); cme.materials.append(pm)
def sen(x,y,z,k,ten='sen'):
    for ring,(n,el,l) in enumerate(((10,12,1.0),(9,33,.94),(8,54,.84),(6,70,.66))):
        for i in range(n):
            a=(i+ring*.5)*2*math.pi/n+R(-.06,.06); add(ten,cme,None,(x,y,z),(0,-math.radians(el+R(-4,4)),a),k*l)
    bpy.ops.mesh.primitive_cylinder_add(radius=.17*k,depth=.3*k,location=(x,y,z+.2*k)); o=bpy.context.object; o.name=ten; o.data.materials.append(gold); bev(o,.03*k)
def la(x,y,k,a0):
    N=64; v=[(0,0,0)]; 
    for r_ in(.35,.7,.95,1.0):
        for i in range(N+1): a=a0+.16+(2*math.pi-.32)*i/N; v.append((r_*k*math.cos(a),r_*k*math.sin(a),(.0,.012,.02,.09)[(.35,.7,.95,1.0).index(r_)]*k+.012*k*math.cos(a*12)*r_))
    f=[(0,1+i,2+i) for i in range(N)]+[(1+q*(N+1)+i,1+(q+1)*(N+1)+i,2+(q+1)*(N+1)+i,2+q*(N+1)+i) for q in range(3) for i in range(N)]
    me=bpy.data.meshes.new('la'); me.from_pydata(v,[],f); o=add('la',me,lam,(x,y,.03)); smooth(o)
lam,_,_=mat('lasen',(.012,.17,.07),0,.28,Coat_Weight=.8,Coat_Roughness=.1)
for p in((-2.6,-1.6,1.0,.4),(2.9,-1.5,.95,2.4),(-3.6,.6,1.2,5),(3.8,.9,1.25,3.5),(-.2,-2.7,.7,1.2),(-4.6,3.2,1.3,1),(4.8,3.4,1.2,2),(1.5,-3.0,.45,4),(-1.7,-3.1,.5,3)): la(*p)
for p in((-2.75,-1.55,.1,.88),(2.95,-1.45,.1,.82),(-3.7,1.3,.35,.95),(3.75,1.5,.4,.95),(-4.4,4,.6,.9),(4.6,4.2,.6,.9)): sen(*p)
# dong tien vuong tren nuoc la, dom dom, canh hoa bay
cm=coinmesh()
fly=[(-2.7,-1.2,4.15),(2.75,-1.4,4.35),(-3.0,-.8,2.5),(2.95,-1.0,2.7),(.2,-.6,5.25)]
for p in fly: add('tien',cm,None,p,(R(.6,2.4),R(-1,1),R(0,6)),1.0)
for _ in range(20): x=R(-2.7,2.7); z=R(1.2,5.2); add('canhbay',cme,None,((x+math.copysign(1.0,x)),R(-2.5,.5),z),(R(0,6),R(0,6),R(0,6)),R(.22,.42))
sp,_,_=mat('dom',(1,.8,.3),0,.5,Emission_Color=(.85,1,.3,1),Emission_Strength=20); bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=8,radius=1); sm=bpy.context.object.data; bpy.data.objects.remove(bpy.context.object); sm.materials.append(sp)
for _ in range(46): add('dom',sm,None,(R(-3.3,3.3),R(-3,1.5),R(.3,5.4)),(0,0,0),R(.012,.034))
# may/nui xa
nm,_,_=mat('nui',(.004,.07,.075),0,.9)
for i in range(9): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1,location=(-9+i*2.25,11+(i%3),0)); o=bpy.context.object; o.scale=(R(.8,1.2),1,R(3.2,6.5)); o.data.materials.append(nm); smooth(o)
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,18,10),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(mat('troi',(.004,.05,.07),0,.9,Emission_Color=(.0,.09,.11,1),Emission_Strength=.5)[0])
area((-2.6,-7.5,8.2),(0,-.3,2),3,330,(1,.95,.86)); area((4.5,-4.5,3),(0,0,1.8),2,60,(.5,1,.8)); area((-4.2,1.6,3.4),(0,-.3,2.2),1.2,260,(.2,1,.65)); area((4.2,1.6,4.6),(0,-.3,2.2),1.2,260,(.3,1,.8)); area((0,-1.2,7.5),(0,2,2.8),2.5,200,(1,.85,.5)); area((0,-6,.5),(0,0,1),2,40,(1,.6,.7))
the_gioi((.01,.05,.055),.6)
render('9s 9c 9d 5h 6h 7h'.split(),['tien','canhbay','dom'])
