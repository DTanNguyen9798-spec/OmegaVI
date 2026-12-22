import os, bpy, math, random, sys, bmesh
from mathutils import Vector, Euler
RES,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; random.seed(7); R=random.uniform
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
# quat: xoay quanh chan bai
piv=Vector((0,-.35,.0)); T=math.radians(80)
for i,(n,a) in enumerate((('2s',39),('2c',13),('2d',-13),('2h',-39))):
    a=math.radians(a); off=Vector((-math.sin(a)*2.15,0,math.cos(a)*2.15))
    e=Euler((T,0,0)).to_matrix()@Euler((0,0,a)).to_matrix()
    card(n,piv+off+Vector((0,-.11*i,.12)),e.to_euler())
# ---- ban son mai, hoa tiet vang chim
m,b,nt=mat('lac',(.045,.004,.006),0,.1,Coat_Weight=1,Coat_Roughness=.03)
tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs[2].default_value=(0,0,.11); nt.links.new(tc.outputs['UV'],mp.inputs[0])
k=img(nt,'drum.png',True,tc.outputs['UV']); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.05,.004,.007,1); mx.inputs[7].default_value=(1,.5,.1,1)
nt.links.new(k.outputs[0],mx.inputs[0]); nt.links.new(mx.outputs[2],b.inputs['Base Color']); nt.links.new(k.outputs[0],b.inputs['Metallic']); worn(nt,b,.07,.2,3)
bpy.ops.mesh.primitive_plane_add(size=9,location=(0,-.4,0)); t=bpy.context.object; t.data.materials.append(m)
m2,_,_=mat('floor',(.03,.003,.005),0,.12,Coat_Weight=1); bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,-.01)); bpy.context.object.data.materials.append(m2)
# ---- dia dong sau lung
m,b,nt=mat('drum',(1,.5,.12),1,.25); k=img(nt,'drum.png',True); 
mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.11,.022,.008,1); mx.inputs[7].default_value=(1,.62,.18,1); nt.links.new(k.outputs[0],mx.inputs[0]); nt.links.new(mx.outputs[2],b.inputs['Base Color']); worn(nt,b,.2,.42,5)
bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=1; bu.inputs['Distance'].default_value=.09; nt.links.new(k.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
bpy.ops.mesh.primitive_plane_add(size=6.6,location=(0,2.1,2.75),rotation=(math.pi/2,0,0)); o=bpy.context.object
bm=bmesh.new(); vs=[bm.verts.new((3.28*math.cos(i*math.pi/64),3.28*math.sin(i*math.pi/64),0)) for i in range(128)]; fc=bm.faces.new(vs); u=bm.loops.layers.uv.new()
for l in fc.loops: l[u].uv=(l.vert.co.x/6.6+.5,l.vert.co.y/6.6+.5)
bm.to_mesh(o.data); o.data.materials.append(m)
for r,w in((3.32,.13),(3.62,.05)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=w,major_segments=128,minor_segments=20,location=(0,2.08,2.75),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(gold); smooth(bpy.context.object)
gem,_,_=mat('ruby',(.75,.0,.02),0,.03,Transmission_Weight=.75,IOR=1.75,Emission_Color=(1,.01,.02,1),Emission_Strength=.25)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1); gm=bpy.context.object.data; bpy.data.objects.remove(bpy.context.object); gm.materials.append(gem)
for i in range(20): a=i*math.pi/10; add('gem',gm,None,(3.47*math.cos(a),1.96,2.75+3.47*math.sin(a)),(a,a,0),.115)
# ---- tien vang co lo vuong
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
cm=coinmesh()
for s in(-1,1):                 # dong tien hai ben
    for _ in range(150):
        r=abs(random.gauss(0,.75)); a=R(0,6.28); x=s*2.75+r*math.cos(a); y=.35+r*.8*math.sin(a); h=max(.04,.95*math.exp(-r*r/.75)); add('c',cm,None,(x,y,R(max(.03,h-.22),h)),(R(-.55,.55),R(-.55,.55),R(0,6)))
for _ in range(34):             # vuong vai tren ban
    x,y=R(-3.4,3.4),R(-2.9,-.7); add('c',cm,None,(x,y,.035),(R(-.03,.03),R(-.03,.03),R(0,6)))
fly=[(-3.0,-1.2,2.9),(2.95,-1.2,3.0),(-2.2,-.6,4.4),(2.0,-.5,4.75),(-2.3,-3.0,.75),(2.25,-3.0,.8),(3.0,0,4.2),(-3.1,0,3.6),(.9,-.3,5.35),(-.9,-.2,5.2),(2.8,-2.0,1.7),(-2.85,-2.2,1.55)]
for p in fly: add('fly',cm,None,p,(R(.4,2.6),R(-1,1),R(0,6)),R(.85,1.15))
# ---- den long lua do
silk,sb,sn=mat('silk',(.8,.02,.015),0,.55,Emission_Color=(1,.03,.006,1),Emission_Strength=.75)
def lantern(x,y,z,k):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,location=(x,y,z)); o=bpy.context.object; o.scale=(k,k,k*.82); o.data.materials.append(silk); smooth(o)
    for v in o.data.vertices: a=math.atan2(v.co.y,v.co.x); f=1+.035*abs(math.sin(a*8)); v.co.x*=f; v.co.y*=f
    for dz in(-.8,.8):
        bpy.ops.mesh.primitive_cylinder_add(radius=.36*k,depth=.18*k,location=(x,y,z+dz*k)); bpy.context.object.data.materials.append(gold); bev(bpy.context.object,.03*k)
    for i in range(22):
        a=i*.2856; bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.018*k,depth=1.1*k,location=(x+.13*k*math.cos(a),y+.13*k*math.sin(a),z-1.4*k)); bpy.context.object.data.materials.append(silk2)
silk2,_,_=mat('tas',(.7,.02,.02),0,.6)
for l in((-3.35,1.0,5.0,.72),(3.35,1.0,5.0,.72),(-4.9,4.6,4.2,.8),(4.9,4.6,4.3,.8),(-3.2,7.5,7.6,.8),(3.4,7.5,7.7,.8),(-7.5,9,6,.9),(7.5,9,6.2,.9)):
    old=set(bpy.data.objects); lantern(*l)
    if l[1]==1.0:
        for o in set(bpy.data.objects)-old: o.name=('lanL' if l[0]<0 else 'lanR')
# ---- tia lua tu diem dap
sp,_,_=mat('spark',(1,.6,.2),0,.5,Emission_Color=(1,.42,.08,1),Emission_Strength=28)
bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=6,radius=1); sm=bpy.context.object.data; bpy.data.objects.remove(bpy.context.object); sm.materials.append(sp)
for _ in range(330):
    a=R(0,math.pi*2); el=R(.05,1.25); d=Vector((math.cos(a)*math.cos(el),math.sin(a)*math.cos(el)*.8,math.sin(el))); q=R(1.1,4.2)*R(.6,1); p=Vector((0,-.6,.1))+d*q-Vector((0,0,.05*q*q)); 
    if p.z<.03 or (p.y<-3.6): continue
    o=add('tia',sm,None,p); o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); g=R(.35,1); o.scale=(.009*g,.009*g,.075*g*R(.4,1.5))
# ---- anh sang
def area(loc,to,size,e,col):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-2.6,-7.5,8.2),(0,-.3,2),3,330,(1,.93,.84)); area((4.5,-4.5,3.0),(0,0,1.8),2,60,(1,.55,.3))
area((-4.2,1.6,3.4),(0,-.3,2.2),1.2,300,(1,.36,.1)); area((4.2,1.6,4.6),(0,-.3,2.2),1.2,300,(1,.45,.13))
area((0,-1.2,7.5),(0,2,2.8),2.5,210,(1,.72,.38)); area((0,-1.4,.12),(0,-1,3),.8,22,(1,.45,.1)); area((0,9,3),(0,14,5),6,160,(1,.06,.03))
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,16,10),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(mat('wall',(.14,.008,.016),0,.7)[0])
wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; bg=next(n for n in wd.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.05,.012,.02,1); bg.inputs[1].default_value=.6
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); C.objects.link(cam); S.camera=cam; cam.location=(0,-10.9,2.35); cam.rotation_euler=(Vector((0,0,2.1))-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=54
cd.dof.use_dof=True; cd.dof.focus_distance=10; cd.dof.aperture_fstop=1.1
S.render.engine='CYCLES'; S.cycles.samples=SPP; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03; S.cycles.use_denoising=True; S.cycles.max_bounces=8; S.cycles.sample_clamp_indirect=6
S.render.resolution_x=S.render.resolution_y=RES; S.view_settings.view_transform='Khronos PBR Neutral'
try: pass
except Exception as e: print(e)
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_depth='16'; S.render.filepath=OUT

def lay(o):
    n=o.name.split('.')[0]; return n if n in('2s','2c','2d','2h','fly','tia','lanL','lanR') else 'bg'
import time
for L,spp in (('2s',40),('2c',40),('2d',40),('2h',40)):
    t=time.time()
    for o in S.objects:
        if o.type=='MESH': o.visible_camera=lay(o)==L; o.hide_render=lay(o) in('2s','2c','2d','2h') and lay(o)!=L
    S.render.film_transparent=L!='bg'; S.render.image_settings.color_mode='RGB' if L=='bg' else 'RGBA'; S.cycles.samples=spp
    S.render.filepath=OUT+L+'.png'; bpy.ops.render.render(write_still=True); print('LOP',L,round(time.time()-t),flush=True)
