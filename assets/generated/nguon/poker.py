import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
piv=Vector((0,-.3,-.35)); ds=(('10s',44),('Js',22),('Qs',0),('Ks',-22),('As',-44))
for i,(n,a) in enumerate(ds):
    a=math.radians(a); off=Vector((-math.sin(a)*2.55,0,math.cos(a)*2.55))*.86; o=card(n,piv+off+Vector((0,-.10*i,0)),(Euler((math.radians(81),0,0)).to_matrix()@Euler((0,0,a)).to_matrix()).to_euler()); o.scale=(.86,)*3
# mat da cam thach den van tim vang
m,b,nt=mat('da',(.02,.01,.04),0,.08,Coat_Weight=1,Coat_Roughness=.02); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.1; n.inputs['Detail'].default_value=12; n.inputs['Distortion'].default_value=2.2
r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.46; e[0].color=(.018,.006,.045,1); e[1].position=.54; e[1].color=(.018,.006,.045,1); q=e.new(.5); q.color=(.75,.42,.2,1); q=e.new(.485); q.color=(.09,.02,.2,1)
tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],n.inputs[0]); nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(m)
# chip: than + 6 khia trang + vanh vang
def chipmesh(col,nm):
    N=72; bm=bmesh.new(); prof=[(0,.075),(.3,.075),(.32,.09),(.36,.09),(.38,.075),(.55,.075),(.58,.055),(.58,-.055),(.55,-.075),(0,-.075)]; rs=[]
    for r_,z in prof: rs.append([bm.verts.new((0,0,z))] if r_==0 else [bm.verts.new((r_*math.cos(i*2*math.pi/N),r_*math.sin(i*2*math.pi/N),z)) for i in range(N)])
    for q,(a,b) in enumerate(zip(rs,rs[1:])):
        for i in range(N):
            j=(i+1)%N; vs=(a[0],b[i],b[j]) if len(a)==1 else (a[i],b[0],a[j]) if len(b)==1 else (a[i],b[i],b[j],a[j]); f=bm.faces.new(vs)
            f.material_index=2 if q in(1,2,3) else 1 if q in(4,5,6,7) and (i%12)<5 else 0
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(nm); bm.to_mesh(me); me.materials.append(mat(nm,col,0,.3,Coat_Weight=.6)[0]); me.materials.append(trang); me.materials.append(gold); return me
trang,_,_=mat('trangchip',(.85,.8,.72),0,.35,Coat_Weight=.6)
CH=[chipmesh(c,n) for c,n in(((.22,.015,.55),'tim'),((.55,.01,.04),'do'),((.012,.012,.02),'den'),((.01,.16,.5),'lam'))]
for x,y,h,c in((-3.0,-.6,9,0),(-2.35,.5,14,2),(-3.55,.6,18,1),(-1.9,-1.45,4,3),(3.0,-.6,10,1),(2.35,.5,13,0),(3.55,.6,19,2),(1.95,-1.45,5,2),(-3.6,-1.7,3,1),(3.65,-1.75,4,0),(-4.6,2,12,3),(4.6,2,14,3)):
    for i in range(h): add('chip',CH[c],None,(x+R(-.03,.03),y+R(-.03,.03),.08+.152*i),(0,0,R(0,6)))
for _ in range(13): add('chip',CH[random.randrange(4)],None,(R(-2.6,2.6),R(-3.0,-1.7),.08),(0,0,R(0,6)))
for p in((-2.75,-1.6,3.5),(2.8,-1.5,3.7),(-1.95,-.5,5.0),(2.05,-.6,5.05),(-2.7,-2.5,1.5),(2.65,-2.5,1.6),(-3.3,0,4.5),(3.3,.1,4.75)): add('bay',CH[random.randrange(4)],None,p,(R(.5,2.4),R(-.9,.9),R(0,6)),.92)
# vien kim cuong lon sau bai + vong vang
kc,_,_=mat('kc',(.72,.5,1),0,.0,Transmission_Weight=1,IOR=1.9,Emission_Color=(.45,.1,1,1),Emission_Strength=.28)
def gemmesh():
    bm=bmesh.new(); N=8; R1=[(.55,.42,0),(1,.1,.5),(1,.02,0)]; top=[bm.verts.new((.55*math.cos(i*math.pi/4),.55*math.sin(i*math.pi/4),.45)) for i in range(N)]
    mid=[bm.verts.new((math.cos((i+.5)*math.pi/4)*1.02,math.sin((i+.5)*math.pi/4)*1.02,.08)) for i in range(N)]; up=[bm.verts.new((.84*math.cos(i*math.pi/4),.84*math.sin(i*math.pi/4),.27)) for i in range(N)]; bot=bm.verts.new((0,0,-.95)); lo=[bm.verts.new((.5*math.cos(i*math.pi/4),.5*math.sin(i*math.pi/4),-.45)) for i in range(N)]
    bmesh.ops.convex_hull(bm,input=bm.verts); me=bpy.data.meshes.new('kc'); bm.to_mesh(me); me.materials.append(kc); return me
gm=gemmesh(); add('gem',gm,None,(0,.9,4.55),(.12,.1,.35),.98)
for x,z,k in((-1.75,4.35,.3),(1.75,4.45,.3),(-2.75,2.75,.24),(2.8,2.85,.24)): add('gem',gm,None,(x,.6,z),(R(-.4,.4),R(-.4,.4),R(0,3)),k)
for R_,w in((2.75,.11),(3.08,.045),(2.42,.035)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=w,major_segments=128,minor_segments=20,location=(0,2.2,2.9),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.data.materials.append(gold); smooth(o)
for i in range(32):
    a=i*math.pi/16; bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.1,depth=.5 if i%2 else .85,location=(3.45*math.cos(a),2.25,2.9+3.45*math.sin(a)),rotation=(0,math.pi/2-a,0)); bpy.context.object.data.materials.append(gold)
# mang tinh the hai ben va cot sang
tt,_,_=mat('tt',(.45,.2,1),0,.05,Transmission_Weight=.8,IOR=1.6,Emission_Color=(.28,.03,1,1),Emission_Strength=.5)
for s in(-1,1):
    for _ in range(13):
        h=R(1.2,4.6); bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=R(.16,.42),depth=h,location=(s*R(3.4,6.2),R(2.6,5.5),h*.42),rotation=(R(-.2,.2),s*R(.0,.42),R(0,1))); o=bpy.context.object; o.data.materials.append(tt); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.scale(bm,vec=(.02,.02,1),verts=[v for v in bm.verts if v.co.z>h*.49]) ; bm.to_mesh(o.data)
sp,_,_=mat('sao',(1,.8,1),0,.5,Emission_Color=(1,.72,1,1),Emission_Strength=26); bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=8,radius=1); sm=bpy.context.object.data; bpy.data.objects.remove(bpy.context.object); sm.materials.append(sp)
for _ in range(70): add('bui',sm,None,(R(-3.4,3.4),R(-3,2),R(.3,5.6)),(0,0,0),R(.007,.022))
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,16,10),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(mat('tuong',(.05,.01,.16),0,.8,Emission_Color=(.09,.006,.26,1),Emission_Strength=.45)[0])
area((-2.6,-7.5,8.2),(0,-.3,2),3,330,(1,.95,.92)); area((4.5,-4.5,3),(0,0,1.8),2,60,(.9,.6,1)); area((-4.2,1.6,3.4),(0,-.3,2.2),1.2,330,(.65,.2,1)); area((4.2,1.6,4.6),(0,-.3,2.2),1.2,330,(.9,.25,1)); area((0,-1.2,7.5),(0,2,2.8),2.5,260,(1,.8,.6)); area((0,9,3),(0,14,5),6,380,(.45,.06,1)); area((0,3.6,1.2),(0,.9,4.5),1.5,160,(.8,.4,1))
the_gioi((.03,.012,.07),.7)
render('10s Js Qs Ks As'.split(),['bay','bui','gem'])
