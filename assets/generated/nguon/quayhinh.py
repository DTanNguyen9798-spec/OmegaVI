# Dung chung cho bon tro quay (caoboi, movang, rongbien, xuongkeo).
# Chay: bl/bin/python caoboi.py <thu muc ra> <ten hinh, cach nhau dau phay | het>. Moi hinh la mot ham gan @hinh; xuong hinh don sach roi moi dung hinh ke.
import os,sys
_D=os.path.dirname(os.path.abspath(__file__)); RA,CAN=sys.argv[1],sys.argv[2]; sys.argv=[sys.argv[0],'256',RA+'/','tinh']
exec(open(_D+'/lib.py').read()); exec(open(_D+'/khoi.py').read())
from mathutils import Quaternion
HINH={}
def hinh(ten,kieu='bt',**k):
    def f(g): HINH[ten]=(g,kieu,k); return g
    return f
def sang(t,c,e): return mat(t,c,0,.3,Emission_Color=(*c,1),Emission_Strength=e)[0]
def men(t,c,r=.12,m=0,**k): return mat(t,c,m,r,Coat_Weight=1,Coat_Roughness=.04,**k)[0]          # son bong
def thach(t,c,e=.25,d=.35): return mat(t,c,0,.06,Coat_Weight=1,Coat_Roughness=.02,Transmission_Weight=.35,IOR=1.4,Subsurface_Weight=.5,Subsurface_Scale=d,Emission_Color=(*c,1),Emission_Strength=e)[0]  # thach, keo trong
def vang_(t='v',c=(1,.60,.10),r=.16,e=.24): return mat(t,c,.92,r,Coat_Weight=.6,Coat_Roughness=.05,Emission_Color=(c[0],c[1]*.7,c[2]*.5,1),Emission_Strength=e)[0]
# --- the gioi: dai sang nhu studio de kim loai co cai ma phan chieu
def studio(tren=(1,.93,.85),giua=(.42,.34,.5),duoi=(.10,.05,.14),k=1):
    wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=next(n for n in nt.nodes if n.type=='BACKGROUND')
    tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); mp=nt.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value=-1; r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    e[0].position=0; e[0].color=(*duoi,1); e[1].position=1; e[1].color=(*tren,1); e.new(.42).color=(*duoi,1); e.new(.52).color=(*giua,1); e.new(.66).color=(*giua,1); e.new(.76).color=(*tren,1)
    nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],mp.inputs[0]); nt.links.new(mp.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=k
def den_bt(v1=(1,.75,.45),v2=(.45,.7,1)):  # den cho bieu tuong: chinh, phu, hai den vien sau lung
    area((-3,-6,5),(0,0,0),3,420,(1,.97,.93)); area((4,-6,.5),(0,0,0),4,110,(1,.9,.95)); area((-4,3.2,2.2),(0,0,0),1.6,420,v1); area((4,3.2,2.6),(0,0,0),1.6,420,v2); area((0,-3,-5),(0,0,0),3,50,(1,.8,.7))
def cam_bt(s=2.55,cao=.0):
    cd.type='ORTHO'; cd.ortho_scale=s; cd.dof.use_dof=False; cam.location=(0,-10,cao+1.5); cam.rotation_euler=(Vector((0,0,cao*.0))-cam.location).to_track_quat('-Z','Y').to_euler()
def cam_nv(nhin=(0,0,1.95),lui=11,cao=2.3,lens=74):
    cd.type='PERSP'; cd.lens=lens; cd.dof.use_dof=False; cam.location=(0,-lui,cao); cam.rotation_euler=(Vector(nhin)-cam.location).to_track_quat('-Z','Y').to_euler()
def don():
    for o in list(S.objects):
        if o is not cam: bpy.data.objects.remove(o)
def xuat(ten,w,h,trong,mau):
    S.render.resolution_x=w; S.render.resolution_y=h; S.render.film_transparent=trong; S.render.image_settings.color_mode='RGBA' if trong else 'RGB'; S.render.image_settings.color_depth='8'; S.cycles.samples=mau; cd.sensor_fit='AUTO'
    S.render.filepath=f'{RA}/{ten}.png'; bpy.ops.render.render(write_still=True); print('XONG',ten,flush=True)
def chay():
    os.makedirs(RA,exist_ok=True); nhanh=float(os.environ.get('NHANH','1'))
    for ten in (list(HINH) if CAN=='het' else CAN.split(',')):
        g,kieu,k=HINH[ten]; don(); random.seed(7); studio(); 
        if kieu=='bt': cam_bt(k.get('s',2.55)); den_bt(); g(); xuat(ten,int(k.get('w',256)*nhanh),int(k.get('h',256)*nhanh),True,int(56*nhanh**.5))
        elif kieu in('nv','lop'): cam_nv(); den_nv(); g(); xuat(ten,int(640*nhanh),int(640*nhanh),True,int(56*nhanh**.5))
        else: cam_nv(); g(); xuat(ten,int(960*nhanh),int(960*nhanh),False,int(72*nhanh**.5))
def den_nv(v1=(1,.62,.3),v2=(.5,.7,1)):
    area((-3.5,-8,7),(0,0,1.8),3.5,900,(1,.96,.9)); area((5,-7,2),(0,0,1.6),4,230,(1,.88,.9)); area((-4.5,3.5,4),(0,0,1.8),1.8,900,v1); area((4.5,3.5,4.5),(0,0,1.8),1.8,900,v2); area((0,-4,-3),(0,0,1.5),3,70,(1,.8,.7))
# --- khoi dung chung
def ong(ten,pts,rs,m,N=14):  # nhu ong trong khoi.py nhung khung truot song song, khong bi xoan gay khuc
    P=[Vector(p) for p in pts]; P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; ds=[]; rr=[]
    for i in range(1,len(P)-2):
        for k in range(14): t=k/14; a,b,c,d=P[i-1],P[i],P[i+1],P[i+2]; ds.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)); rr.append(rs[i-1]*(1-t)+rs[i]*t)
    ds.append(P[-2]); rr.append(rs[-1]); v=[]; f=[]; tc=None
    for i,(p,r) in enumerate(zip(ds,rr)):
        tg=(ds[min(i+1,len(ds)-1)]-ds[max(i-1,0)]).normalized(); q=tg.to_track_quat('Z','Y') if tc is None else tc.rotation_difference(tg)@q; tc=tg
        v+=[p+q@Vector((math.cos(j*2*math.pi/N)*r,math.sin(j*2*math.pi/N)*r,0)) for j in range(N)]
    f=[(i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j) for i in range(len(ds)-1) for j in range(N)]+[tuple(range(N))[::-1],tuple(range((len(ds)-1)*N,len(ds)*N))]
    me=bpy.data.meshes.new(ten); me.from_pydata(v,[],f); o=add(ten,me,m); smooth(o); return o
def sau(f):  # chay f, tra ve cac vat moi them
    t=set(C.objects); f(); return [o for o in C.objects if o not in t]
def dat_(ds,loc=(0,0,0),rot=(0,0,0),k=1):
    bpy.context.view_layer.update(); M=Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*((k,)*3 if not hasattr(k,'__len__') else k),1))
    for o in ds: o.matrix_world=M@o.matrix_world
    bpy.context.view_layer.update(); return ds
def nhom(f,loc=(0,0,0),rot=(0,0,0),k=1): return dat_(sau(f),loc,rot,k)
def day_(pts,m,day=.2,b=.05,loc=(0,0,0),rot=(math.pi/2,0,0),sm=False,s=4):  # hinh phang (x,z) day len theo y, vat canh
    bm=bmesh.new(); f=bm.faces.new([bm.verts.new((x,y,-day/2)) for x,y in pts]); r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,day),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new('day'); bm.to_mesh(me); o=add('day',me,m,loc,rot)
    if b: bev(o,b,s)
    smooth(o); w=o.modifiers.new('n','WEIGHTED_NORMAL') if b else None
    if w: w.keep_sharp=False
    return o
def sao_(n,R1,R2,a0=math.pi/2): return [((R1 if i%2==0 else R2)*math.cos(a0+i*math.pi/n),(R1 if i%2==0 else R2)*math.sin(a0+i*math.pi/n)) for i in range(2*n)]
PHONG=next((p for p in('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',) if os.path.exists(p)),None); PHONG2='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def chu(t,m,co=2,day=.16,b=.04,off=0,loc=(0,0,0),font=PHONG,rot=(math.pi/2,0,0)):
    cu=bpy.data.curves.new('chu','FONT'); cu.body=t; cu.size=co; cu.extrude=day; cu.bevel_depth=b; cu.bevel_resolution=4; cu.offset=off; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.resolution_u=12
    if font: cu.font=bpy.data.fonts.load(font,check_existing=True)
    cu.materials.append(m); o=bpy.data.objects.new('chu',cu); C.objects.link(o); o.rotation_euler=rot; o.location=loc; bpy.context.view_layer.update()
    # canh giua theo khung that
    bb=[o.matrix_world@Vector(v) for v in o.bound_box]; o.location=Vector(loc)-(Vector([min(v[i] for v in bb) for i in range(3)])+Vector([max(v[i] for v in bb) for i in range(3)]))/2+Vector(loc); return o
def tru(r1,r2,h,loc,m,rot=(0,0,0),b=.03,N=64): bpy.ops.mesh.primitive_cone_add(vertices=N,radius1=r1,radius2=r2,depth=h,location=loc,rotation=rot); o=last(m,'tru'); bev(o,b); o.modifiers.new('n','WEIGHTED_NORMAL'); return o
def mat_to(c,r,mau,nhin=(0,0),ho=1,mi=None):  # mat to long lanh, nhin ve phia -y
    x,y,z=c; dx,dz=nhin; T='mt'+str(round(x,2))
    ball(r,c,men(T+'t',(.97,.96,.94),.05),sc=(1,.72,1.08))
    q=lambda k,s,dy,m,sc=(1,.35,1):ball(r*s,(x+dx*r*k,y-r*dy,z+dz*r*k),m,sc=sc,seg=32)
    q(.30,.66,.50,men(T+'v',tuple(a*.25 for a in mau),.05)); q(.30,.58,.56,men(T+'m',mau,.05,Emission_Color=(*mau,1),Emission_Strength=.35)); q(.32,.36,.66,men(T+'n',(.004,.003,.004),.03))
    s=sang(T+'s',(1,1,1),3); ball(r*.17,(x+dx*r*.3-r*.20,y-r*.86,z+dz*r*.3+r*.24),s,seg=16); ball(r*.08,(x+dx*r*.3+r*.2,y-r*.84,z+dz*r*.3-r*.18),s,seg=12)
    if mi:  # mi tren: vom cau om nua mat
        o=ball(r*1.09,c,mi,sc=(1,.80,1.10),seg=48); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<r*1.09*ho],context='VERTS'); bm.to_mesh(o.data)
def long_(o,n,dai,mau_goc=None,rx=.02,lech=.35,r=.012,con=40):  # phu long theo mau dinh cua vat
    me=o.data; vc=me.color_attributes['mau']; bc=me.color_attributes.new('mauc','BYTE_COLOR','CORNER')
    for i,l in enumerate(me.loops): bc.data[i].color=vc.data[l.vertex_index].color
    me.color_attributes.active_color=bc
    m,b,nt=mat('long',(1,1,1),0,.5,Sheen_Weight=.3); a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='mauc'; nt.links.new(a.outputs['Color'],b.inputs['Base Color']); me.materials.append(m)
    bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    o.modifiers.new('long','PARTICLE_SYSTEM'); st=o.particle_systems[-1].settings; st.type='HAIR'; st.count=n; st.hair_length=dai; st.hair_step=4; st.render_type='PATH'; st.material=len(me.materials); st.child_type='SIMPLE'; st.rendered_child_count=con; st.child_radius=.09; st.child_roundness=.6; st.roughness_1=rx; st.roughness_endpoint=.02; st.use_modifier_stack=False
    st.normal_factor=.02; st.object_align_factor=(0,-.004,-.012); st.radius_scale=r; st.root_radius=1; st.tip_radius=.1; st.render_step=3; st.length_random=.4; return o

def mau_m(ten,rough=.28,metal=.1,e=.12,vay=None):  # vat lieu lay mau dinh 'mau'
    m,b,nt=mat(ten,(1,1,1),metal,rough,Coat_Weight=.7,Coat_Roughness=.08); a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='mau'; nt.links.new(a.outputs['Color'],b.inputs['Base Color']); nt.links.new(a.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=e
    if vay:
        tc=nt.nodes.new('ShaderNodeTexCoord'); vo=nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=vay; nt.links.new(tc.outputs['Object'],vo.inputs[0]); bu=nt.nodes.new('ShaderNodeBump'); bu.invert=True; bu.inputs['Strength'].default_value=.7; bu.inputs['Distance'].default_value=.03; nt.links.new(vo.outputs['Distance'],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    return m
def canh_(L,W,m,c1,c2,cup=.25,nhon=1.0,loc=(0,0,0),rot=(0,0,0),day=.03,cong=.3):  # canh hoa / la: goc o z=0, ngon o z=L
    v=[];f=[];M,N=20,12
    for i in range(M+1):
        t=i/M; w=W*(math.sin(math.pi*min(1,t**.75*.97+.03))**(.8*nhon))
        for j in range(N+1): u=j/N*2-1; v.append((u*w,-cup*(1-u*u)*w*1.2+cong*t*t*L*.5,t*L))
    for i in range(M):
        for j in range(N): q=i*(N+1)+j; f.append((q,q+1,q+N+2,q+N+1))
    me=bpy.data.meshes.new('canh'); me.from_pydata(v,[],f); at=me.color_attributes.new('mau','FLOAT_COLOR','POINT')
    for q in range(len(v)): i=q//(N+1); at.data[q].color=(*tron(c1,c2,(i/M)**1.3),1)
    o=add('canh',me,m,loc,rot); smooth(o); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=day; return o
def da_(c,r,m,k=(1,1,1),n=26,b=.05):  # tang da canh goc
    bm=bmesh.new()
    for _ in range(n): d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()*R(.86,1.05); bm.verts.new((d.x*r*k[0],d.y*r*k[1],d.z*r*k[2]))
    h=bmesh.ops.convex_hull(bm,input=bm.verts); me=bpy.data.meshes.new('da'); bm.to_mesh(me); return bev(add('da',me,m,c),b*r)
def tinhthe(c,h,r,m,rot): 
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=r,depth=h,location=(0,0,h/2)); a=last(m,'tt',False); bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=r,radius2=0,depth=h*.4,location=(0,0,h*1.2)); b=last(m,'tt',False); dat_([a,b],c,rot)
def vien_keo(cs,n,r=(.05,.09),mau=((.95,.08,.2),(1,.6,.04),(.2,.75,.2),(.2,.45,1),(.75,.2,.95))):
    ms=[men('vk'+str(i),c,.1) for i,c in enumerate(mau)]
    for _ in range(n): ball(R(*r),tuple(R(*q) for q in cs),random.choice(ms),seg=20)
def troi(c0,c1,y=26,z0=-4,z1=16,k=1,w=60):  # phong troi chuyen mau theo chieu cao
    m,b,nt=mat('troi',(0,0,0),0,1); tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=(*c0[0],1); e[1].color=(*c1,1)
    for i,c in enumerate(c0[1:]): e.new((i+1)/len(c0)).color=(*c,1)
    nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[1],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=k
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=1,y_subdivisions=1,size=1,location=(0,y,(z0+z1)/2),rotation=(math.pi/2,0,0)); o=last(m,'troi',False); o.scale=(w,z1-z0,1)
def dom_(n,col,box,sz=(.015,.04),k=14):
    m=sang('dom'+str(col),col,k); me=ball(1,(0,0,-90),m,seg=10).data
    for _ in range(n): add('dom',me,None,tuple(R(*q) for q in box),(0,0,0),R(*sz))
def may_(cs,mau=(1,1,1),e=.25,vx=.06,ten='may'):  # dam may xop, cs: [(x,y,z,r)]
    return khoi(ten,[((x,y,z),(r,r*.8,r*.82),(0,0,0)) for x,y,z,r in cs],lambda p:tron(tuple(a*.55 for a in mau),mau,.5+p[2]*.35),.9,vx)

@hinh('xu','lop')
def _():  # xu vang roi o sanh: rai deu ca khung de lap lai khong thay moi noi
    v=vang_('xur',(1,.60,.07),.14,.34)
    for x,z,k in((-2.0,3.9,.27),(1.9,3.5,.32),(-1.25,2.9,.20),(2.15,2.2,.22),(-2.05,1.9,.34),(1.3,1.1,.20),(-1.6,.6,.24),(2.0,.4,.30),(.3,4.0,.18)):
        def f():
            lathe([(0,.10),(.62,.10),(.66,.05),(.76,.05),(.80,.15),(.94,.15),(1.0,.08),(1.0,-.08),(.94,-.15),(.80,-.15),(.76,-.05),(.62,-.10),(0,-.10)],v,(0,0,0),(math.pi/2,0,0)); [day_(sao_(5,.40,.17),v,.08,.02,(0,s*.12,0)) for s in(-1,1)]
        nhom(f,(x,-.8,z),(R(-.7,.7),R(-.6,.6),R(-1.0,1.0)),k)
