import os, bpy, math, random, sys, bmesh
from mathutils import Vector, Euler
RES,OUT,MODE=int(sys.argv[1]),sys.argv[2],sys.argv[3]; random.seed(7); R=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection
def mat(n,col=(1,1,1),metal=0,rough=.4,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,b,m.node_tree
def img(nt,f,data=False,vec=None):
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'r',f)); 
    if data: t.image.colorspace_settings.name='Non-Color'
    if vec: nt.links.new(vec,t.inputs[0])
    return t
def worn(nt,b,lo,hi,scale=6):  # do bong khong deu nhu do that
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=8
    r=nt.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value=lo; r.inputs[4].default_value=hi
    nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Roughness']); return n
def add(n,me,m,loc=(0,0,0),rot=(0,0,0),sc=1):
    o=bpy.data.objects.new(n,me); C.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=(sc,)*3 if not hasattr(sc,'__len__') else sc
    if m and not me.materials: me.materials.append(m)
    return o
def smooth(o): 
    for p in o.data.polygons: p.use_smooth=True
def bev(o,w,s=3): 
    x=o.modifiers.new('b','BEVEL'); x.width=w; x.segments=s; x.limit_method='ANGLE'; return o
gold,gb,gn=mat('gold',(1.0,.62,.17),1,.2); worn(gn,gb,.12,.32)
# ---- la bai: luoi cong nhe, bo goc, co do day
W,H,RAD=2.0,2.8,.15
def cardmesh(n,bend):
    nx,ny=24,36; ys=sorted({-H/2+H*j/ny for j in range(ny+1)}|{s*(H/2-RAD+RAD*math.sin(a*math.pi/16)) for a in range(9) for s in(-1,1)})
    v,f,uv=[],[],[]
    for y in ys:
        q=abs(y)-(H/2-RAD); hw=W/2-(RAD-math.sqrt(max(0,RAD**2-q*q)) if q>0 else 0)
        for i in range(nx+1): x=-hw+2*hw*i/nx; v.append((x,y,bend*(x*x*.5+y*y*.22))); uv.append((x/W+.5,y/H+.5))
    for j in range(len(ys)-1):
        for i in range(nx): a=j*(nx+1)+i; f.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); u=me.uv_layers.new()
    for l in me.loops: u.data[l.index].uv=uv[l.vertex_index]
    return me
def card(n,loc,rot,bend=-.035):
    m,b,nt=mat(n,rough=.42,Coat_Weight=.25,Coat_Roughness=.2); t=img(nt,n+'.png'); k=img(nt,n+'_m.png',True)
    nt.links.new(t.outputs[0],b.inputs['Base Color']); nt.links.new(k.outputs[0],b.inputs['Metallic'])
    w=nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=60
    bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.25; bu.inputs['Distance'].default_value=.01; nt.links.new(k.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    o=add(n,cardmesh(n,bend),m,loc,rot); smooth(o); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.035; o.data.materials.append(gold); s.material_offset_rim=1; bev(o,.008,2); return o
def coinmesh():
    bm=bmesh.new(); N=48
    def ring(r,z,sq=False):
        o=[]
        for i in range(N):
            a=i*2*math.pi/N
            if sq: k=r/max(abs(math.cos(a)),abs(math.sin(a))); o.append(bm.verts.new((k*math.cos(a),k*math.sin(a),z)))
            else: o.append(bm.verts.new((r*math.cos(a),r*math.sin(a),z)))
        return o
    prof=[(.09,.028,1),(.13,.028,1),(.135,.012,1),(.34,.012,0),(.35,.03,0),(.395,.03,0),(.41,.018,0)]
    rs=[ring(*p) for p in prof]+[ring(r,-z,s) for r,z,s in prof[::-1]]
    for a,b in zip(rs,rs[1:]+rs[:1]):
        for i in range(N): bm.faces.new((a[i],b[i],b[(i+1)%N],a[(i+1)%N]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('coin'); bm.to_mesh(me); me.materials.append(gold); return me
def area(loc,to,size,e,col):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); C.objects.link(cam); S.camera=cam; cam.location=(0,-10.9,2.35); cam.rotation_euler=(Vector((0,0,2.1))-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=54
cd.dof.use_dof=True; cd.dof.focus_distance=10; cd.dof.aperture_fstop=1.1
S.render.engine='CYCLES'; S.cycles.samples=40; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03; S.cycles.use_denoising=True; S.cycles.max_bounces=8; S.cycles.sample_clamp_indirect=6
S.render.resolution_x=S.render.resolution_y=RES; S.view_settings.view_transform='Khronos PBR Neutral'
try: pass
except Exception as e: print(e)
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_depth='16'; 
def the_gioi(col,k):
    wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; bg=next(n for n in wd.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(*col,1); bg.inputs[1].default_value=k
def render(cards,parts):
    # MODE 'tinh': mot anh; ten cac lop cach nhau dau phay: tung lop nen trong suot
    lay=lambda o:(lambda n:n if n in cards+parts else 'nen')(o.name.split('.')[0])
    if MODE=='tinh': S.render.image_settings.color_mode='RGB'; S.render.filepath=OUT; bpy.ops.render.render(write_still=True); return
    for L in (['nen']+cards+parts if MODE=='het' else MODE.split(',')):
        for o in S.objects:
            if o.type=='MESH': o.visible_camera=lay(o)==L; o.hide_render=lay(o) in cards and lay(o)!=L
        S.render.film_transparent=L!='nen'; S.render.image_settings.color_mode='RGB' if L=='nen' else 'RGBA'; S.cycles.samples=64 if L=='nen' else 32
        S.render.filepath=OUT+L+'.png'; bpy.ops.render.render(write_still=True); print('LOP',L,flush=True)
# ---- bo do dung chung
RATIO=float(os.environ.get('TILE','1')); S.render.resolution_x=int(RES*RATIO); cd.sensor_fit='VERTICAL'; cd.sensor_height=36; S.render.resolution_y=RES
def di(name,o): o.name=name; return o
def last(m,name='nenvat',sm=True,b=0):
    o=bpy.context.object; o.data.materials.append(m); o.name=name
    if sm: smooth(o)
    if b: bev(o,b)
    return o
def ball(r,loc,m,name='nenvat',sc=None,seg=48): bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r,location=loc); o=last(m,name); o.scale=sc or(1,1,1); return o
def tor(R_,w,loc,m,rot=(math.pi/2,0,0),name='nenvat'): bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=w,major_segments=128,minor_segments=20,location=loc,rotation=rot); return last(m,name)
def lathe(prof,m,loc=(0,0,0),rot=(0,0,0),name='nenvat',N=96,sc=1):  # tien tron theo bien dang (r,z)
    v=[(r*math.cos(i*2*math.pi/N),r*math.sin(i*2*math.pi/N),z) for r,z in prof for i in range(N)]
    f=[(q*N+i,q*N+(i+1)%N,(q+1)*N+(i+1)%N,(q+1)*N+i) for q in range(len(prof)-1) for i in range(N)]
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me)
    o=add(name,me,m,loc,rot,sc); smooth(o); return o
def diemesh(col,pip,nm,rough=.12,**k):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1.0); bmesh.ops.bevel(bm,geom=bm.edges[:]+bm.verts[:],offset=.13,segments=6,profile=.7,affect='EDGES'); cu=set(bm.faces)
    P={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}
    from mathutils import Matrix
    for v,rot in((1,(0,0,0)),(6,(math.pi,0,0)),(2,(math.pi/2,0,0)),(5,(-math.pi/2,0,0)),(3,(0,math.pi/2,0)),(4,(0,-math.pi/2,0))):
        M=Euler(rot).to_matrix().to_4x4()
        for x,y in P[v]: bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=12,radius=(.15 if v==1 else .095),matrix=M@Matrix.Translation((x*.25,y*.25,.5))@Matrix.Diagonal((1,1,.16,1)))
    for f in bm.faces: f.material_index=0 if f in cu else 1
    for f in bm.faces: f.smooth=True
    me=bpy.data.meshes.new(nm); bm.to_mesh(me); me.materials.append(mat(nm,col,0,rough,Coat_Weight=1,**k)[0]); me.materials.append(pip); return me
def texdie(faces,nm):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1.0); uv=bm.loops.layers.uv.new(); bm.faces.ensure_lookup_table()
    for i,f in enumerate(bm.faces):
        f.material_index=i; n=f.normal; u=Vector((0,0,1)) if abs(n.z)<.5 else Vector((0,1,0)); r_=u.cross(n)
        for l in f.loops: l[uv].uv=(l.vert.co.dot(r_)+.5,l.vert.co.dot(u)+.5)
    me=bpy.data.meshes.new(nm); bm.to_mesh(me)
    for q in faces:
        m,b,nt=mat('bc'+q,rough=.22,Coat_Weight=.8,Coat_Roughness=.06); t=img(nt,f'bc_{q}.png'); k=img(nt,f'bc_{q}_m.png',True); nt.links.new(t.outputs[0],b.inputs['Base Color']); nt.links.new(k.outputs[0],b.inputs['Metallic'])
        bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.6; bu.inputs['Distance'].default_value=.03; nt.links.new(k.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal']); me.materials.append(m)
    return me
def tdie(me,name,loc,rot,sc): return bev(add(name,me,None,loc,rot,sc),.1*1,6)
def chipmesh(col,nm):
    N=72; bm=bmesh.new(); prof=[(0,.075),(.3,.075),(.32,.09),(.36,.09),(.38,.075),(.55,.075),(.58,.055),(.58,-.055),(.55,-.075),(0,-.075)]; rs=[]
    for r_,z in prof: rs.append([bm.verts.new((0,0,z))] if r_==0 else [bm.verts.new((r_*math.cos(i*2*math.pi/N),r_*math.sin(i*2*math.pi/N),z)) for i in range(N)])
    for q,(a,b) in enumerate(zip(rs,rs[1:])):
        for i in range(N):
            j=(i+1)%N; vs=(a[0],b[i],b[j]) if len(a)==1 else (a[i],b[0],a[j]) if len(b)==1 else (a[i],b[i],b[j],a[j]); f=bm.faces.new(vs)
            f.material_index=2 if q in(1,2,3) else 1 if q in(4,5,6,7) and (i%12)<5 else 0
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(nm); bm.to_mesh(me); me.materials.append(mat(nm,col,0,.3,Coat_Weight=.6)[0]); me.materials.append(mat('tr'+nm,(.85,.8,.72),0,.35,Coat_Weight=.6)[0]); me.materials.append(gold); return me
def gemmesh(col,nm,e=.3):
    kc=mat(nm,col,0,0,Transmission_Weight=1,IOR=1.9,Emission_Color=(*col,1),Emission_Strength=e)[0]
    bm=bmesh.new(); N=8
    for r_,z,h in((.55,.45,0),(1.02,.08,.5),(.84,.27,0),(.5,-.45,0)): [bm.verts.new((r_*math.cos((i+h)*math.pi/4),r_*math.sin((i+h)*math.pi/4),z)) for i in range(N)]
    bm.verts.new((0,0,-.95)); bmesh.ops.convex_hull(bm,input=bm.verts); me=bpy.data.meshes.new(nm); bm.to_mesh(me); me.materials.append(kc); return me
def san(col,vein,drum=False):
    m,b,nt=mat('san',col,0,.08,Coat_Weight=1,Coat_Roughness=.03); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.1; n.inputs['Detail'].default_value=12; n.inputs['Distortion'].default_value=2.2
    r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.47; e[0].color=(*col,1); e[1].position=.53; e[1].color=(*col,1); e.new(.5).color=(*vein,1)
    tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],n.inputs[0]); nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); bpy.ops.mesh.primitive_plane_add(size=80); last(m,'nenvat',False)
def tuong(col,k=.45,y=16): bpy.ops.mesh.primitive_plane_add(size=90,location=(0,y,10),rotation=(math.pi/2,0,0)); last(mat('tuong',tuple(c*.5 for c in col),0,.8,Emission_Color=(*col,1),Emission_Strength=k)[0],'nenvat',False)
def tia(n,r,z,y=2.3,m=None,L=(.9,.5),w=.1):
    for i in range(n): a=i*2*math.pi/n; bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=w,depth=L[i%2],location=(r*math.cos(a),y,z+r*math.sin(a)),rotation=(0,math.pi/2-a,0)); last(m or gold,'nenvat',False)
def dia(r,z,y,col,line=(1,.62,.18)):   # dia cham hoa tiet vang
    m,b,nt=mat('dia',col,1,.3); k=img(nt,'drum.png',True); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*col,1); mx.inputs[7].default_value=(*line,1)
    nt.links.new(k.outputs[0],mx.inputs[0]); nt.links.new(mx.outputs[2],b.inputs['Base Color']); worn(nt,b,.18,.4,5); bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=1; bu.inputs['Distance'].default_value=.09; nt.links.new(k.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    bm=bmesh.new(); fc=bm.faces.new([bm.verts.new((r*math.cos(i*math.pi/64),r*math.sin(i*math.pi/64),0)) for i in range(128)]); u=bm.loops.layers.uv.new()
    for l in fc.loops: l[u].uv=(l.vert.co.x/r/2+.5,l.vert.co.y/r/2+.5)
    me=bpy.data.meshes.new('dia'); bm.to_mesh(me); add('nenvat',me,m,(0,y,z),(math.pi/2,0,0)); tor(r+.05,.12,(0,y-.02,z),gold); tor(r+.36,.045,(0,y-.02,z),gold)
def dongtien(cm,s=1,n=140,x0=2.75,y0=.35,h0=.95,sp=.75):
    for _ in range(n): r=abs(random.gauss(0,sp)); a=R(0,6.28); h=max(.04,h0*math.exp(-r*r/sp)); add('nenvat',cm,None,(s*x0+r*math.cos(a),y0+r*.8*math.sin(a),R(max(.03,h-.22),h)),(R(-.55,.55),R(-.55,.55),R(0,6)))
def hat(name,n,col,k=24,box=((-3.4,3.4),(-3,2),(.3,5.6)),sz=(.007,.024)):
    m=mat(name,col,0,.5,Emission_Color=(*col,1),Emission_Strength=k)[0]; o=ball(1,(0,0,-50),m,name,seg=10); me=o.data; bpy.data.objects.remove(o)
    for _ in range(n): add(name,me,None,tuple(R(*q) for q in box),(0,0,0),R(*sz))
def tialua(name,n,at,col=(1,.42,.08)):
    m=mat(name,col,0,.5,Emission_Color=(*col,1),Emission_Strength=28)[0]; o=ball(1,(0,0,-50),m,name,seg=8); me=o.data; bpy.data.objects.remove(o)
    for _ in range(n):
        a=R(0,6.283); el=R(.05,1.3); d=Vector((math.cos(a)*math.cos(el),math.sin(a)*math.cos(el)*.8,math.sin(el))); q=R(1.1,4.2)*R(.6,1); p=Vector(at)+d*q-Vector((0,0,.05*q*q))
        if p.z<.03 or p.y<-3.6: continue
        o=add(name,me,None,p); o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); g=R(.35,1); o.scale=(.009*g,.009*g,.08*g*R(.4,1.5))
def den(c1,c2,key=330,top=(1,.78,.5),wall=None):
    area((-2.6,-7.5,8.2),(0,-.3,2),3,key,(1,.95,.88)); area((4.5,-4.5,3),(0,0,1.8),2,60,c2); area((-4.2,1.6,3.4),(0,-.3,2.2),1.2,330,c1); area((4.2,1.6,4.6),(0,-.3,2.2),1.2,330,c2); area((0,-1.2,7.5),(0,2,2.8),2.5,260,top)
    if wall: area((0,9,3),(0,14,5),6,380,wall)
FLY=[(-2.75,-1.6,3.5),(2.8,-1.5,3.7),(-1.95,-.5,5.0),(2.05,-.6,5.05),(-2.7,-2.5,1.5),(2.65,-2.5,1.6),(-3.3,0,4.5),(3.3,.1,4.75)]
def bay(meshes,name='bay',pts=FLY,sc=.95):
    for p in pts: add(name,meshes[random.randrange(len(meshes))],None,p,(R(.5,2.4),R(-.9,.9),R(0,6)),sc*R(.88,1.1))
def xoe(ds,piv=(0,-.35,0),sc=.9,rad=2.2,T=81):
    for i,(n,a) in enumerate(ds): a=math.radians(a); off=Vector((-math.sin(a)*rad,0,math.cos(a)*rad))*sc; o=card(n,Vector(piv)+off+Vector((0,-.10*i,0)),(Euler((math.radians(T),0,0)).to_matrix()@Euler((0,0,a)).to_matrix()).to_euler()); o.scale=(sc,)*3
# ---- canh bien, ruong, long den
def nuoc(col,k=.35,scale=45,emi=None):
    m,b,nt=mat('nuoc',col,0,.05,Coat_Weight=1); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=4; tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['UV'],n.inputs[0]); bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=k; bu.inputs['Distance'].default_value=.3; nt.links.new(n.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal']); bpy.ops.mesh.primitive_plane_add(size=80); last(m,'nenvat',False)
def trang(loc,r,c1,c2,k=1.2,vong=True):
    m,b,nt=mat('trang',(1,1,1),0,.6,Emission_Strength=k); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.3; n.inputs['Detail'].default_value=9; r_=nt.nodes.new('ShaderNodeValToRGB'); e=r_.color_ramp.elements; e[0].position=.36; e[0].color=(*c1,1); e[1].position=.66; e[1].color=(*c2,1); nt.links.new(n.outputs[0],r_.inputs[0]); nt.links.new(r_.outputs[0],b.inputs['Emission Color']); o=ball(r,loc,m,seg=96); o.scale.y=.3
    if vong: tor(r+.35,.1,(loc[0],loc[1]-.6,loc[2]),gold); tor(r+.65,.04,(loc[0],loc[1]-.6,loc[2]),gold)
def go(col,nm='go'):
    m,b,nt=mat(nm,col,0,.38,Coat_Weight=.5); w=nt.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=3; w.inputs['Detail'].default_value=8; tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs[3].default_value=(.4,5,5); nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],w.inputs[0]); r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.35; e[0].color=(*[c*.35 for c in col],1); e[1].position=.65; e[1].color=(*col,1); nt.links.new(w.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.3; bu.inputs['Distance'].default_value=.05; nt.links.new(w.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal']); return m
def hop(size,loc,m,rot=(0,0,0),name='nenvat',b=.03): bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=last(m,name,False); o.scale=size; bpy.context.view_layer.update(); o.data.transform(__import__('mathutils').Matrix.Diagonal((*size,1))); o.scale=(1,1,1); return bev(o,b)
def ruong(loc,rz,sc,name='ruong',mo=True):
    gold=mat('goldm',(1,.52,.09),.55,.3,Coat_Weight=.6,Emission_Color=(1,.4,.05,1),Emission_Strength=.07)[0]
    from mathutils import Matrix
    w=go((.34,.10,.025),'gor'+name); M=Matrix.Translation(loc)@Euler((0,0,rz)).to_matrix().to_4x4()@Matrix.Diagonal((sc,sc,sc,1)); ds=[]
    L_,D_,H_=3.0,1.8,1.25
    ds+= [hop((L_,.12,H_),(0,-D_/2,H_/2),w,name=name),hop((L_,.12,H_),(0,D_/2,H_/2),w,name=name),hop((.12,D_,H_),(-L_/2,0,H_/2),w,name=name),hop((.12,D_,H_),(L_/2,0,H_/2),w,name=name),hop((L_,D_,.1),(0,0,.05),w,name=name)]
    for z in(.1,H_-.04): ds.append(hop((L_+.14,.2,.16),(0,-D_/2,z),gold,name=name)); [ds.append(hop((.2,D_+.14,.16),(s*L_/2,0,z),gold,name=name)) for s in(-1,1)]
    for x in(-L_/2,-.85,.85,L_/2): ds.append(hop((.2,.2,H_),(x,-D_/2,H_/2),gold,name=name))
    ds.append(hop((.5,.24,.6),(0,-D_/2-.02,H_-.22),gold,name=name)); ds.append(ball(.09,(0,-D_/2-.16,H_-.2),mat('lo',(.02,.01,.01),0,.4)[0],name))
    # nap: nua ong
    lid=Matrix.Translation((0,D_/2,H_))@Euler((math.radians(-68 if mo else 0),0,0)).to_matrix().to_4x4()@Matrix.Translation((0,-D_/2,0)); N=24; r=D_/2+.03
    def shell(r1,r2,x0,x1,m):
        v=[];f=[]
        for i in range(N+1):
            a=math.pi*i/N
            for x in(x0,x1):
                for q in(r1,r2): v.append((x,q*math.cos(a),q*math.sin(a)*.72))
        for i in range(N):
            a,b=i*4,(i+1)*4; f+=[(a+1,b+1,b+3,a+3),(a,a+2,b+2,b),(a,b,b+1,a+1),(a+2,a+3,b+3,b+2)]
        me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); o=add(name,me,m); o.matrix_world=lid; ds.append(o); return o
    shell(r-.1,r,-L_/2,L_/2,w)
    for x in(-L_/2,-.85,.85,L_/2): shell(r-.12,r+.06,x-.1,x+.1,gold)
    for x in(-L_/2,L_/2):
        v=[(x,(r-.05)*math.cos(math.pi*i/N),(r-.05)*math.sin(math.pi*i/N)*.72) for i in range(N+1)]; me=bpy.data.meshes.new(name); me.from_pydata(v,[],[tuple(range(N+1))]); o=add(name,me,w); o.matrix_world=lid; ds.append(o)
    bpy.context.view_layer.update()
    for o in ds: o.matrix_world=M@o.matrix_world
def lantern(loc,k,col,name='nenvat',dep=.82,e=.75):
    x,y,z=loc; silk=mat('lua'+name+str(random.random()),tuple(c*.8 for c in col),0,.55,Emission_Color=(*col,1),Emission_Strength=e)[0]
    o=ball(1,loc,silk,name,(k,k,k*dep),64)
    for v in o.data.vertices: a=math.atan2(v.co.y,v.co.x); f=1+.04*abs(math.sin(a*8)); v.co.x*=f; v.co.y*=f
    for dz in(-dep*.97,dep*.97): bpy.ops.mesh.primitive_cylinder_add(radius=.38*k,depth=.18*k,location=(x,y,z+dz*k)); bev(last(gold,name,False),.03*k)
    for i in range(20): a=i*.314; bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.018*k,depth=.9*k,location=(x+.13*k*math.cos(a),y+.13*k*math.sin(a),z-(dep+.55)*k)); last(silk,name,False)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.02*k,depth=3,location=(x,y,z+dep*k+1.5)); last(gold,name,False)
