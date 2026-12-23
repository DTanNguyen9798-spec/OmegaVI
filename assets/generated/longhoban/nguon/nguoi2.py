import bmesh
bvd=BVHTree.FromObject(da,bpy.context.evaluated_depsgraph_get())   # mat da da lam min, khop voi hinh dung
# ---- long may, mi
def len_da(p,them=.012):
    h=bvd.ray_cast(Vector((p[0],-9,p[2])),Vector((0,1,0)),20); return Vector((p[0],h[0].y-them,p[2]))
may=[]; mmay=mat('may',(.055,.027,.016),0,.7)[0]
for s in(-1,1):
    for i in range(420):
        t=R(0,1); x=ex-.15+t*.36; z=ez+.225+.055*math.sin(min(1,t*1.25)*math.pi*.62)-.055*max(0,t-.55)*2; d=(1-t)**.7*.026+.005; z+=R(-d,d)
        l=R(.03,.055); a=math.radians(58-62*t)+R(-.12,.12); may.append([len_da((s*(x+l*q*math.cos(a)),0,z+l*q*math.sin(a)),.006+.012*q) for q in(0,.35,.7,1)])
soi('may',may,.0018,.0005,mmay)
# vien mi: do tu luoi, diem mi tren la bien giua da va mat
mis=[];vien=[]
for s in 'lr':
    k=1 if s=='l' else -1; e=EC[s]; tren=[];duoi=[]
    for i in range(41):
        x=e.x+k*(-.30+i*.6/40)*ER/.30*.98 ; col=[]
        for j in range(81):
            z=e.z-.16+j*.32/80; h=bvd.ray_cast(Vector((x,-9,z)),Vector((0,1,0)),20)
            r2=(x-e.x)**2+(z-e.z)**2; ys_=e.y-math.sqrt(max(0,(ER*.985)**2-r2)) if r2<ER*ER else 99
            col.append((z,h[0].y if h[0] else 9,ys_))
        ho_=[c for c in col if c[2]<c[1]-.0005]
        j0=min(range(81),key=lambda j:abs(col[j][0]-e.z)); tot=lambda j:0<=j<81 and col[j][2]<col[j][1]-.0005
        g=[j for j in range(81) if tot(j)]
        if g:   # chi lay khe mat lien nhau quanh con nguoi
            j0=min(g,key=lambda j:abs(j-j0)); a=b=j0
            while tot(a-1): a-=1
            while tot(b+1): b+=1
            ho_=col[a:b+1]; tr,du=col[min(80,b+2)],col[max(0,a-2)]   # mep mi day, nho ra truoc nhan cau
        if len(ho_)>1: tren.append(Vector((x,tr[1]-.004,tr[0]-.004))); duoi.append(Vector((x,du[1]-.002,du[0]+.002)))
    print('mi',s,len(tren),flush=True)
    if len(tren)<6: continue
    vien.append([tuple(p) for p in tren])
    for i in range(110):
        t=(i+R(0,1))/110; q=t*(len(tren)-1); a=int(min(q,len(tren)-2)); p=tren[a].lerp(tren[a+1],q-a); u=t if k>0 else 1-t   # u=1 duoi mat
        u=(p.x*k-(ex-ER))/(2*ER); n=.035+.05*max(0,min(1,u)); dx=k*(u-.42)*.95+R(-.12,.12)
        mis.append([tuple(p+Vector((dx*n*w,-n*(.95*w-.25*w*w),n*(-.05*w+.55*w*w)))) for w in(0,.25,.5,.75,1)])
    for i in range(24):
        t=(i+R(0,1))/24; q=t*(len(duoi)-1); a=int(min(q,len(duoi)-2)); p=duoi[a].lerp(duoi[a+1],q-a); u=(p.x*k-(ex-ER))/(2*ER)
        if u<.3: continue
        mis.append([tuple(p+Vector((k*(u-.4)*.05*w,-.028*w,-.022*w))) for w in(0,.5,1)])
if mis: soi('mi',mis,.0030,.0005,mm); soi('vien',vien,.0115,.0115,mm)
VAI=J('upperarm_l'); Dg=math.radians
# ---- ao dai lua
am,ab,an=mat('ao',(.33,.004,.018),0,.50,Sheen_Weight=.5,Sheen_Roughness=.35); ab.inputs['Sheen Tint'].default_value=(1,.35,.3,1)
vang=mat('vang',(1,.56,.13),1,.24)[0]
ZB=J('lowerarm_l').z-.42; print('mat ban',ZB,flush=True)
tights=FG=='helper-tights'; AF=[i for i in np.where(tights)[0] if FC[i][2]>ZB-.6 and fw(wt('thigh_l','thigh_r'))[i]<.2] if False else None
tw=fw(wt('thigh_l','thigh_r','calf_l','calf_r')); AF=[i for i in np.where(tights&(tw<.05))[0] if FC[i][2]>ZB-.3]
ao=luoi('ao',AF,am,True,2)
# phong ao ra khoi nguoi, nep vai
wl=wt('lowerarm_l','lowerarm_r'); us=list(ao['us']); me=ao.data; nn=[v.normal.copy() for v in me.vertices]
for i,v in enumerate(me.vertices): v.co+=nn[i]*(.045+.07*wl[us[i]])
tx=bpy.data.textures.new('nep','CLOUDS'); tx.noise_scale=.55; tx.noise_depth=2; dp=ao.modifiers.new('n','DISPLACE'); dp.texture=tx; dp.strength=.09; dp.mid_level=.5
s_=ao.modifiers.new('s2','SUBSURF'); s_.levels=s_.render_levels=1; so=ao.modifiers.new('d','SOLIDIFY'); so.thickness=.02; so.show_viewport=False
# hoa tiet kim tuyen: hoa tron nho so le
tc=an.nodes.new('ShaderNodeTexCoord'); vo=an.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=4.2; vo.inputs['Randomness'].default_value=.0; an.links.new(tc.outputs['Object'],vo.inputs[0])
rp=an.nodes.new('ShaderNodeValToRGB'); q=rp.color_ramp.elements; q[0].position=0; q[0].color=(0,0,0,1); q[1].position=1; q[1].color=(0,0,0,1); q.new(.10).color=(1,1,1,1); q.new(.16).color=(0,0,0,1); q.new(.24).color=(0,0,0,1); q.new(.28).color=(.8,.8,.8,1); q.new(.34).color=(0,0,0,1)
an.links.new(vo.outputs['Distance'],rp.inputs[0]); mx=an.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; an.links.new(rp.outputs[0],mx.inputs[0]); mx.inputs[6].default_value=(.33,.004,.018,1); mx.inputs[7].default_value=(.33,.004,.018,1); an.links.new(mx.outputs[2],ab.inputs['Base Color'])
# co ao dung, vien vang
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); bva=BVHTree.FromObject(ao,dg); so.show_viewport=True
NK=J('neck_01'); HE=J('head'); ax=(HE-NK)
def quanhco(t,them):
    c=NK+ax*t; o=[]
    for i in range(64):
        a=i*math.pi/32; d=Vector((math.sin(a),-math.cos(a),0)); h=bv.ray_cast(c+d*3,-d,4); o.append((h[0]-c).length+them)
    for _ in range(6): o=[(o[i-1]+2*o[i]+o[(i+1)%64])/4 for i in range(64)]
    return [c+Vector((math.sin(i*math.pi/32),-math.cos(i*math.pi/32),0))*q for i,q in enumerate(o)]
def dai(ten,rs,m,day=.03):
    n=len(rs[0]); me=bpy.data.meshes.new(ten); me.from_pydata([tuple(p) for r in rs for p in r],[],[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rs)-1) for i in range(n)]); o=bpy.data.objects.new(ten,me); C.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    x=o.modifiers.new('d','SOLIDIFY'); x.thickness=day; x=o.modifiers.new('s','SUBSURF'); x.levels=x.render_levels=1; return o
def ongd(ten,P,r,m,kin=False):
    cu=bpy.data.curves.new(ten,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=4; s=cu.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u=kin
    for q,p in zip(s.points,P): q.co=(*p,1)
    o=bpy.data.objects.new(ten,cu); C.objects.link(o); cu.materials.append(m); return o
CO=[quanhco(t,e) for t,e in((-.17,.03),(-.05,.05),(.10,.05),(.24,.05),(.38,.055))]
for r in CO:
    for p in r: p.z-=.10*math.exp(-(p.x/.25)**2)*(p.y<NK.y)
dai('co',CO,am,.035); ongd('vco',CO[-1],.018,vang,True)
# ta ao: vien vang cheo tu co qua vai phai xuong nach, khuy
tp=[]
for i in range(25):
    t=i/24; x=-.02-1.18*t**1.25; z=CO[0][0].z+.02-.10*t-.95*t**2.6; h=bva.ray_cast(Vector((x,-9,z)),Vector((0,1,0)),20)
    if h[0]: tp.append(h[0]+Vector((0,-.012,0)))
ongd('ta',tp,.018,vang)
for i in(2,9,15):
    if i<len(tp): bpy.ops.mesh.primitive_uv_sphere_add(radius=.045,location=tp[i]+Vector((0,-.02,0))); bpy.context.object.data.materials.append(vang); bpy.ops.object.shade_smooth()
# bong tai ngoc
for s in(-1,1):
    p=beMat(huongv(s*Dg(86),Dg(-37)),.02); bpy.ops.mesh.primitive_uv_sphere_add(radius=.05,location=p); bpy.context.object.data.materials.append(mat('ngoctrai',(.9,.86,.8),0,.15,Coat_Weight=1)[0]); bpy.ops.object.shade_smooth()
# ---- toc ro ngoi giua lech, buoi thap sau gay hoac tha
def dirt(th,ph): th=math.radians(th); return Vector((math.sin(ph),-math.cos(th)*math.cos(ph),math.sin(th)*math.cos(ph)))
Dg=math.radians; ds=[]
NG=.10; HWX=float(np.abs(HB[:,0]).max()); MZ=ez-.75
def sosoi(k,u,r):
    a=dirt(35+103*u,k*.015+NG); b=huongv(k*Dg(43+82*u),Dg(17+32*u)); c=huongv(k*Dg(68+66*u),Dg(-6+23*u)); P=[]; n=14
    A=[a,b,c,(c*2-b)]
    for i in range(n+1):
        t=i/n*2; q=int(min(t,1)); t-=q; p0=A[max(q-1,0)];p1=A[q];p2=A[q+1];p3=A[q+2]
        v=.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)
        w=i/n; P.append(beMat(v,.025+(.05+.17*r)*min(1,w*2.6)**.8))
    f=R(0,1); y0=-.62+1.25*u; q=min(1,u*1.5); s_=lambda x,y,z:Vector((k*x,HC.y+y,z))
    # tha qua tai, om co roi do ra truoc vai (u nho) hoac sau lung
    Q=[P[-1],s_(HWX+.10+.17*r-.10*q,.10+.55*u,ez-.42),s_(HWX+.06+.20*r-.18*q,.12+.55*u+.35*(k<0),MZ-.25),s_(HWX+.10+.26*r-.15*q,(.02 if u<.55 and k>0 else .5)+.2*f,VAI.z+.45)+Vector((0,.45*(k<0),0))]
    if u<.55 and k>0: Q+=[s_(HWX+.10+.34*r,-.35-.15*f,VAI.z-.15),s_(HWX+.02+.36*r,-.62-.1*f,VAI.z-.65),s_(HWX-.08+.34*f,-.75,VAI.z-1.1-.45*R(0,1))]
    else: Q+=[s_(HWX*.8+.4*r,.75,VAI.z-.4),s_(HWX*.6+.5*r,.8,VAI.z-1.4)]
    P=P[:-1]+cr_(Q,5)
    for i,p in enumerate(P):   # khong cho toc xuyen ao
        if p.z<VAI.z+.8 and k>0 and u<.55:
            h=bva.find_nearest(p)
            if h[0] is not None:
                e=(p-h[0]).dot(h[1]); c_=.05+.16*r
                if e<c_ and (p-h[0]).length<.9: P[i]=h[0]+h[1]*c_
    return P
for k in(-1,1):
    for i in range(int(os.environ.get('TOC','3800'))):
        u=R(0,1)**1.15 if R(0,1)>.03 else 0; r=R(0,1); P=sosoi(k,u,r)
        j=Vector((R(-1,1),R(-1,1),R(-1,1)))*.035; lon=.05*math.sin(u*31+k)+.03*math.sin(u*77)
        ds.append([tuple(p+j*min(1,q/8)+Vector((k*lon,-lon*.6,0))*min(1,q/10)*(1 if q<30 else .5)) for q,p in enumerate(P)])
soi('toc',ds,.0075,.0035,hm)
# lot da dau toi duoi toc: mu mong
capf=[i for i in np.where(isb)[0] if (WB['head'][F[i]].mean()>.6)]
def duoitoc(p): d=(Vector(p)-HC).normalized(); az=abs(math.atan2(d.x,-d.y)); el=math.asin(d.z); return el>Dg(49)-max(0,az-Dg(18))*.72 if az<Dg(95) else el>Dg(-25)
capf=[i for i in capf if duoitoc(FC[i])]
cap=luoi('mu',capf,mat('mu',(.012,.007,.005),0,.6)[0],False,2,.035)
# ---- ghe da
gm,gb,gn=mat('ghe',(.012,.018,.055),0,.32,Coat_Weight=.35,Coat_Roughness=.25); GY=NK.y+2.1; GZ=NK.z-1.6
def ghe():
    nx,nz=90,110; w,h=3.0,4.3; v=[];f=[]; nut=[(x*.95+(.475 if j%2 else 0),GZ-1.2+j*.8) for j in range(7) for x in range(-3,4)]
    for j in range(nz+1):
        for i in range(nx+1):
            a=i/nx*2-1; b=j/nz*2-1; x=a*w*(1-max(0,(b-.30)/.70)**3*.97)**(1/3); z=GZ+b*h; q=max(abs(a),abs(b)); y=GY-.55*(1-q**6)-.35*abs(a)**3*(1-q**12)
            m=min(math.hypot(x-p[0],z-p[1]) for p in nut); y+=.26*math.exp(-(m/.2)**2) if q<.86 else 0
            v.append((x,y,z))
    for j in range(nz):
        for i in range(nx): q=j*(nx+1)+i; f.append((q,q+1,q+nx+2,q+nx+1))
    me=bpy.data.meshes.new('ghe'); me.from_pydata(v,[],f); o=bpy.data.objects.new('ghe',me); C.objects.link(o); me.materials.append(gm); [setattr(p,'use_smooth',True) for p in me.polygons]; s=o.modifiers.new('d','SOLIDIFY'); s.thickness=.5
    e=[Vector(v[nz*0+j*(nx+1)]) for j in range(nz+1)]+[Vector(v[nz*(nx+1)+i]) for i in range(1,nx+1)]+[Vector(v[j*(nx+1)+nx]) for j in range(nz-1,-1,-1)]
    ongd('vghe',[p+Vector((0,-.03,0)) for p in e],.055,vang)
    for x,z in nut:
        if abs(x)<w*.8 and z<GZ+h*.72: bpy.ops.mesh.primitive_uv_sphere_add(radius=.06,location=(x,GY-.38,z)); bpy.context.object.data.materials.append(vang); bpy.ops.object.shade_smooth()
if KIEU=='than': ghe()
# cat phan duoi mat ban
if KIEU=='than':
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,ZB)); bpy.context.object.is_shadow_catcher=True
    for o in list(S.objects):
        if o.name in('ao','ghe','vghe','toc'):
            if o.type=='CURVES': continue
            bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,ZB),plane_no=(0,0,1),clear_inner=True); bm.to_mesh(me); n_=o.name; bpy.data.objects.remove(o); o=bpy.data.objects.new(n_,me); C.objects.link(o)
# ---- den, may anh
def den(loc,to,size,e,col):
    l=bpy.data.lights.new('l','AREA'); l.shape='DISK'; l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
T=Vector((0,fy,ez-.4)); den(T+Vector((-3.5,-7,4)),T,4,400,(1,.93,.85)); den(T+Vector((5,-6,0)),T,4,130,(1,.80,.68)); den(T+Vector((-4.5,4,2.5)),T,2,420,(.55,.72,1)); den(T+Vector((4.5,4,3)),T,2,460,(1,.72,.42)); den(T+Vector((0,-5,-4)),T,3,70,(.75,1,.85)); den(T+Vector((0,1,6)),T,2,150,(1,.9,.75))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.36,.5,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); C.objects.link(cam); S.camera=cam; cd.sensor_fit='VERTICAL'; cd.sensor_height=36
if KIEU=='mat': at_=Vector((0,0,ez-.35)); cam.location=at_+Vector((0,-28,1.2)); cao=3.0
else: at_=Vector((0,0,(ZB+ez+2.2)/2-.55)); cam.location=at_+Vector((0,-34,6.5)); cao=ez+2.6-ZB+1.5
cam.rotation_euler=(at_-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=36*(at_-cam.location).length/cao
S.render.engine='CYCLES'; S.cycles.samples=SPP; S.cycles.use_denoising=True; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.02; S.cycles.max_bounces=10; S.cycles.sample_clamp_indirect=4
S.render.resolution_x=int(RES*(1.05 if KIEU=='than' else 1)); S.render.resolution_y=RES; S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=float(os.environ.get('EV','.42'))
if os.environ.get('LOP'):  # tach ghe / nguoi
    for o in S.objects:
        if o.type in('MESH','CURVE','CURVES'): o.visible_camera=(o.name.startswith(('ghe','vghe')) or o.location.y>NK.y+1)==(os.environ['LOP']=='ghe')
S.render.filepath=OUT; bpy.ops.render.render(write_still=True); print('XONG',flush=True)
