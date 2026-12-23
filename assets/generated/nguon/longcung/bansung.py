# Sung (nong rieng, de rieng), xu xoay va nen day bien nhin tu tren xuong cho bo tro ban ca
# python bansung.py <px> <out.png> sung1..4 | de | xu (out la thu muc) | <chu de>-doc | <chu de>-ngang
import os,sys; MODE_=sys.argv[3]; sys.argv[3:]=['x']; D_=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(D_,'cabien.py'),encoding='utf8').read().split("if TEN in F: chay(")[0])
PX=int(sys.argv[1]); random.seed(11); R=random.uniform
def m_(n,c,metal=0,rough=.4,e=0,**k): c=tuple(lin(hx(c))); return mat(n,c,metal,rough,Emission_Color=(*c,1),Emission_Strength=e,**k)[0]
def may(rx,ry,scale,nghieng=0,mau=40):
    cd.type='ORTHO'; cd.sensor_fit='HORIZONTAL'; cd.ortho_scale=scale; cd.dof.use_dof=False; a=math.radians(nghieng); cam.location=(0,-12*math.sin(a),12*math.cos(a)); cam.rotation_euler=(a,0,0)
    S.render.resolution_x=rx; S.render.resolution_y=ry; S.cycles.samples=mau; S.cycles.max_bounces=4; S.view_settings.view_transform='Khronos PBR Neutral'
def xuat(p): S.render.filepath=p; bpy.ops.render.render(write_still=True)
def trong(): S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'
def bv(o,w=.03,s=3): b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=s; b.limit_method='ANGLE'; return o
def hop3(sz,loc,m,rz=0,w=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=(0,0,rz)); o=bpy.context.object; o.scale=sz; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m); return bv(o,w)
def tien(prof,m,x=0,z=0,truc='y',N=56,vong=False):  # tien tron: prof [(r, doc truc)]
    V=[];F_=[]
    for r,t in prof:
        for j in range(N): a=2*math.pi*j/N; c,s=math.cos(a)*r,math.sin(a)*r; V.append((x+c,t,z+s) if truc=='y' else (x+c,z+s,t))
    L_=len(prof)
    for i in range(L_ if vong else L_-1):
        for j in range(N): k=(j+1)%N; q=(i+1)%L_; F_.append((i*N+j,i*N+k,q*N+k,q*N+j))
    if not vong: F_+= [tuple(range(N)),tuple(range((len(prof)-1)*N,len(prof)*N))]
    me=bpy.data.meshes.new('t'); me.from_pydata(V,[],F_); me.update(); o=bpy.data.objects.new('t',me); C.objects.link(o) if hasattr(C,'objects') else None; me.materials.append(m); 
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); smooth(o); return bv(o,.018,2)
def ban(pts,z0,z1,m,w=.03,guong=True):  # tam day theo hinh da giac, doi xung hai ben
    for s in((1,-1) if guong else (1,)):
        n=len(pts); V=[(s*x,y,z0) for x,y in pts]+[(s*x,y,z1) for x,y in pts]; F_=[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
        me=bpy.data.meshes.new('b'); me.from_pydata(V,[],F_); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('b',me); C.objects.link(o); me.materials.append(m); bv(o,w)
import bmesh
if MODE_[:4]=='sung' or MODE_=='de':
    may(PX,PX,3,14); trong(); vang=m_('v','#ffb81c',1,.22,.06); vang2=m_('v2','#ff8a10',1,.3,.05); thep=m_('t','#c8d8ec',1,.24,.04); toi=m_('d','#141226',.7,.35); trangm=m_('w','#eef4ff',.1,.3,.12)
    area((-2.4,1.6,4),(0,0,0),1.6,190,(1,.97,.9)); area((2.8,-.6,2.4),(0,0,0),1.2,60,(.45,.8,1)); area((.4,3,1.2),(0,.6,0),1,70,(1,.75,.5)); area((-1,-3,2),(0,0,0),1.2,50,(1,.6,.95)); the_gioi2(False)
if MODE_=='de':
    for r,z,m,h in((1.02,-.42,toi,.1),(.96,-.34,vang,.09),(.84,-.26,toi,.08),(.76,-.2,thep,.1)): tien([(r*.6,z-h),(r,z-h),(r,z+h*.5),(r*.93,z+h),(r*.6,z+h)],m,0,0,'z')
    for k in range(16): a=k*math.pi/8+.2; ball(.045,(math.cos(a)*.905,math.sin(a)*.905,-.22),m_('ng%d'%(k%2),'#35e0ff' if k%2 else '#ff3a7a',0,.1,1.3),'ng',seg=16)
    for s in(-1,1):  # hai tai de om bien so
        ban([(.42,-.62),(1.1,-.5),(1.28,-.78),(1.16,-1.1),(.5,-1.2)],-.3,.02,thep); ban([(.62,-.7),(1.02,-.62),(1.12,-.8),(1.03,-1.0),(.62,-1.06)],-.05,.07,toi); break
    for s in(-1,1): ball(.085,(s*.88,-.83,.09),m_('n3','#ffcf30',0,.1,1.2),'ng',seg=24)
    hop3((1.24,.5,.2),(0,-.9,.12),vang,0,.09); hop3((1.1,.37,.2),(0,-.9,.17),m_('bs','#0c1f78',.2,.3,.25),0,.07); xuat(OUT)
elif MODE_[:4]=='sung':
    lv=int(MODE_[4]); c,c2={1:('#18a8ff','#7af0ff'),2:('#18c850','#c8ff5a'),3:('#ff6a08','#ffe04a'),4:('#8a1cf0','#ff4ad8')}[lv]
    men=m_('men',c,.25,.25,.14); kinh=m_('kinh',c2,0,.12,1.5); loe=m_('loe','#ffffff',0,.2,2.5); men2=m_('men2',c,.5,.4,.02)
    def nong(x,w,y1,z=.12,vong=3):
        tien([(w*.7,.05),(w*.95,.1),(w*.95,y1*.42),(w*.8,y1*.46),(w*.8,y1-.2),(w*.7,y1-.18)],thep,x,z); tien([(w*.86,.36),(w*.99,.4),(w*.99,y1*.42-.1),(w*.86,y1*.42-.06)],kinh,x,z)
        tien([(w*.8,y1-.32),(w*1.12,y1-.28),(w*1.2,y1-.1),(w*1.42,y1),(w*1.42,y1+.05),(w*1.1,y1+.06),(w*.9,y1-.02)],vang,x,z); tien([(w*.2,y1-.02),(w*.98,y1-.02),(w*.98,y1+.03),(w*.2,y1+.03)],loe,x,z)
        for k in range(vong): t=.2+(y1-.55)*k/max(1,vong-1); tien([(w*.9,t-.045),(w*1.2,t-.03),(w*1.2,t+.03),(w*.9,t+.045)],vang if k%2==0 else men,x,z)
    if lv==1:
        nong(0,.21,1.28); ban([(.2,-.2),(.42,-.12),(.46,.3),(.34,.62),(.24,.7)],-.05,.16,men); ban([(.28,.0),(.37,.03),(.37,.3),(.3,.44)],.14,.21,kinh,.015)
    if lv==2:
        for s in(-1,1): nong(s*.2,.16,1.3)
        ban([(.3,-.3),(.62,-.2),(.7,.22),(.52,.74),(.4,.5)],-.06,.16,men); ban([(.44,-.08),(.57,-.04),(.6,.2),(.5,.46)],.14,.22,kinh,.015); ban([(.6,-.24),(.86,-.1),(.78,.3),(.68,.2)],-.12,.06,vang); hop3((.12,.5,.14),(0,.75,.16),toi)
    if lv==3:
        for s in(-1,1): nong(s*.3,.14,1.16,.06)
        nong(0,.2,1.29,.2,4)
        ban([(.34,-.4),(.8,-.34),(1.02,.0),(1.16,.62),(.86,.34),(.62,.3),(.5,.6),(.42,.3)],-.08,.12,men,.035); ban([(.5,-.22),(.74,-.2),(.88,.04),(.94,.26),(.74,.14),(.56,.12)],.1,.19,toi,.02); ban([(.56,-.12),(.72,-.1),(.8,.06),(.6,.04)],.18,.25,kinh,.015); ban([(.84,-.38),(1.2,-.2),(1.34,.34),(1.08,.02)],-.16,.04,vang,.03)
    if lv==4:
        nong(0,.26,1.3,.22,4)
        for s in(-1,1): nong(s*.43,.12,1.0,.06,2)
        ban([(.36,-.46),(.84,-.44),(1.12,-.1),(1.3,.5),(1.36,1.0),(1.08,.62),(.86,.46),(.62,.72),(.52,.3)],-.08,.13,men,.035); ban([(.52,-.3),(.8,-.28),(.98,-.02),(1.1,.4),(.84,.24),(.62,.26)],.11,.2,vang,.02); ban([(.6,-.2),(.76,-.18),(.88,.02),(.94,.2),(.8,.1),(.64,.1)],.19,.26,kinh,.015)
        ban([(.86,-.46),(1.2,-.36),(1.44,.12),(1.46,.62),(1.26,.2)],-.17,.03,vang,.03); ban([(.4,-.5),(.74,-.62),(1.02,-.52),(.8,-.4)],-.14,.06,vang2,.03)
        for s in(-1,1):
            tien([(.1,.12),(.17,.12),(.17,.2),(.1,.2)],toi,s*.74,.42,'z',40); ball(.12,(s*.74,.42,.18),m_('tb','#35e8ff',0,.1,1.8),'l',seg=24)
        ban([(.0,1.0),(.08,1.12),(.05,1.3),(.0,1.36)],.42,.52,vang,.015)
    r={1:.44,2:.5,3:.54,4:.6}[lv]  # vom giua tron nen xoay khong lo
    tien([(r*.5,-.1),(r,-.1),(r,.16),(r*.92,.24),(r*.7,.26)],vang,0,0,'z',56,True); ball(r*.84,(0,0,.12),men,'vom',(1,1,.62),64); tien([(r*.5,.44+.1*r),(r*.62,.44+.1*r),(r*.62,.52+.1*r),(r*.5,.54+.1*r)],vang,0,0,'z',56,True); ball(r*.5,(0,0,.42+.1*r),kinh,'loi',(1,1,.5),40); ball(r*.13,(-r*.17,r*.18,.6+.16*r),loe,'loi',(1.3,1,.4),16)
    for k in range(6): a=k*math.pi/3+.5; o=ball(.05,(math.cos(a)*r*.93,math.sin(a)*r*.93,.23),trangm,'dinh',seg=16)
    xuat(OUT)
elif MODE_=='xu':
    os.makedirs(OUT,exist_ok=True); may(PX,PX,2.3,0,24); trong(); area((-1.6,1.8,3),(0,0,0),1.4,150,(1,.98,.92)); area((2,-1.4,2),(0,0,0),1,50,(1,.8,.5)); the_gioi2(True)
    yy,xx=np.meshgrid(np.linspace(1,-1,600),np.linspace(-1,1,600),indexing='ij'); r=np.hypot(xx,yy); h=mem(r,.78,.82)*(1-mem(r,.95,.99)); a=np.arctan2(yy,xx)
    for k in range(3): h=np.maximum(h,(1-mem(np.abs(yy-.3+.26*k-.07*np.sin(xx*9+k*2)),.045,.075))*(1-mem(np.abs(xx),.5,.56)))  # ba lop song
    h=np.maximum(h,.7*(1-mem(np.abs(np.hypot(r*np.cos((a%(math.pi/12))-math.pi/24),0)-.71),.012,.03)))
    for ten,cs in(('v',('#b85a00','#ffc21a','#fff2a0')),('b',('#4a5a78','#b8c8dc','#ffffff'))):
        c=nen([(0,cs[0]),(.5,cs[1]),(1,cs[2])],.42+.5*h-.1*(yy<0)); m=chat('xu'+ten,c,cao=h,rough=.3,metal=.55,e=.24,coat=.4,bump=.9,vien=.2,net=False); N=64; V=[];uv=[]
        prof=[(0,.085),(.8,.085),(.96,.1),(1,.05),(1,-.05),(.96,-.1),(.8,-.085),(0,-.085)]
        for q,z in prof:
            for j in range(N): t=2*math.pi*j/N; V.append((q*math.cos(t),q*math.sin(t),z)); k=q*.99; uv.append((.5+k*math.cos(t)*.5,.5+k*math.sin(t)*.5))
        o=luoi2('xu',V,uv,len(prof),N,m,True); o.data.shade_smooth() if hasattr(o.data,'shade_smooth') else None; o.rotation_mode='XYZ'
        for k in range(16): o.rotation_euler=(0,2*math.pi*k/16+.02,0); o.rotation_euler[0]=.18; xuat(f'{OUT}/{ten}{k:02d}.png')
        bpy.data.objects.remove(o)
else:
    CD,HU=MODE_.split('-'); W,H=(6,12.6) if HU=='doc' else (14,8.4); may(PX,int(PX*H/W),W,0,36); PM=130
    MAU={'luoi':dict(nen=('#5a4a3a','#a08660','#c8ae80'),da=('#3a4658','#58687c'),san=('#d83a5a','#ff8a3a','#a850d8','#e8b83a','#2ab8a0'),phu='#8a7a62',sang=(1,.9,.72)),
      'longcung':dict(nen=('#052430','#1b4654','#3a6a70'),da=('#3f5c60','#718e8d'),san=('#e8a820','#c83a4a','#2ac8a0','#f0c040'),phu='#5a7c78',sang=(.85,1,.95)),
      'mientay':dict(nen=('#2e2c18','#5a5228','#7a6c38'),da=('#38382c','#58563e'),san=('#4a8a2a','#6aa83a','#3a7030'),phu='#6a5c34',sang=(.95,1,.7)),
      'bangcuc':dict(nen=('#16385a','#2e6a94','#5a9cc0'),da=('#6a9cc0','#a8d0e8'),san=('#8ae0ff','#b8c8ff','#d8f4ff'),phu='#3f7ea6',sang=(.8,.93,1)),
      'vucsau':dict(nen=('#0a0820','#1a1440','#2a2058'),da=('#14122c','#26224a'),san=('#18e8c8','#b03aff','#2a7aff','#ff3aa8'),phu='#2c2460',sang=(.6,.65,1))}[CD]
    w,h=int(W*PM),int(H*PM); X,Y=np.meshgrid(np.linspace(-W/2,W/2,w),np.linspace(H/2,-H/2,h)); hat_=np.clip(.5+2.6*(mo_(np.random.RandomState(3).rand(h,w).astype(np.float32),2.2)-.5)+1.5*(mo_(np.random.RandomState(4).rand(h,w).astype(np.float32),5)-.5)*2,0,1); n1=nhieu2(w,h,5,int(5*H/W)+1,1)*.5+nhieu2(w,h,14,int(14*H/W)+1,2)*.3+hat_*.2
    go_=nhieu2(w,h,3,4,8); gon=.5+.5*np.sin((X*.5+Y*1.0+go_*3.2)*9)  # gon cat
    if CD=='mientay': gon=.5+.5*np.sin((X+go_*2.6)*7)
    c=nen([(.2,MAU['nen'][0]),(.5,MAU['nen'][1]),(.8,MAU['nen'][2])],n1*.75+gon*(.12 if CD=='mientay' else .0)); cao=n1*.55+gon*(.12 if CD=='mientay' else .025)
    if CD in('bangcuc',):  # vet nut bang
        rs2=np.random.RandomState(4); P=np.stack([rs2.uniform(-W/2,W/2,46),rs2.uniform(-H/2,H/2,46)],1); d=np.sort(np.stack([np.hypot(X+n1*.5-p[0],Y+n1*.4-p[1]) for p in P]),0); k=1-mem(d[1]-d[0],.0,.07); c=pha(c,hx('#bfeaff'),k*.55); cao=cao*.5-k*.3
    if CD=='longcung':  # gach lat luc giac
        s=.95; q=np.stack([np.hypot((X+ox)%(s*1.732)-s*.866,(Y+oy)%s-s/2) for ox,oy in((0,0),(s*.866,s/2))]); u=np.abs(q[0]-q[1]); k=1-mem(u,.0,.05); c=pha(c,hx('#02141c'),k*.7); c=pha(c,hx('#58c8a8'),.35*np.exp(-((u-.1)/.03)**2)); cao=cao*.4-k*.5
    # phu dieu da o giua: vong tron, canh song cuon, hoa tam (tu ve)
    R0=2.05 if HU=='doc' else 2.75; y0=.6 if HU=='doc' else .2; r=np.hypot(X,Y-y0)/R0; a=np.arctan2(Y-y0,X); g=lambda x0,w_:np.exp(-((r-x0)/w_)**2); trongv=1-mem(r,.97,1.0)
    f=.9*g(.95,.03)+.8*g(.72,.022)+.8*g(.4,.02); n_={'luoi':12,'longcung':16,'mientay':10,'bangcuc':6,'vucsau':8}[CD]
    song=np.abs(((a/(2*np.pi)*n_+ (r-.72)*3.2*(1 if CD!='bangcuc' else 0))%1)-.5); f=np.maximum(f,(1-mem(song,.10,.17))*mem(r,.755,.78)*(1-mem(r,.88,.91))*.8)
    la=np.abs(np.sin(a*n_/2))**.6*.27+.43; f=np.maximum(f,(1-mem(np.abs(r-la),.012,.03))*.85*(r<.72)); f=np.maximum(f,mem(.5+.5*np.cos(a*n_/2+ (r*9 if CD!='bangcuc' else 0)),.55,.75)*(1-mem(r,.32,.36))*mem(r,.1,.14)*.7); f=np.maximum(f,1-mem(r,.08,.1))
    mon=np.clip(n1*1.6-.25,0,1); f=f*(.5+.5*mon); dac=pha(hx(MAU['phu'])*.52+0*X[...,None],hx(MAU['phu'])*1.12,np.clip(f*.8+n1*.35-.1,0,1)); k=trongv*(.62+.3*mem(n1,.35,.6)); c=pha(c,dac,k); cao=cao*(1-k)+(f*1.3+n1*.2)*k; c=c*(1-.5*np.exp(-((r-1.0)/.035)**2))[...,None]
    m=chat('nen',np.clip(c,0,1).astype(np.float32),cao=np.clip(cao/1.4,0,1),rough=.85,e=.05,coat=0,bump=1.0,vien=0,net=False); bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,0)); p=bpy.context.object; p.scale=(W,H,1); p.data.materials.append(m)
    da=[m_('da%d'%i,x,0,.8) for i,x in enumerate(MAU['da'])]; san=[m_('sa%d'%i,x,0,.5,.9 if CD=='vucsau' else .06) for i,x in enumerate(MAU['san'])]; vang=m_('vg','#e8a010',1,.3,.05)
    def mep(lui=.5):  # mot diem quanh mep khung
        t=R(0,2*W+2*H*1.6); 
        if t<2*W and HU=='doc' or t<W: return (R(-W/2,W/2),(H/2-R(-.2,lui))*random.choice((-1,1)))
        return ((W/2-R(-.25,lui))*random.choice((-1,1)),R(-H/2,H/2))
    def cuc(x,y,s,m):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=s,location=(x,y,s*.12)); o=bpy.context.object; sd=R(0,99); v=np.array([tuple(q.co) for q in o.data.vertices])
        for q in o.data.vertices: q.co*=1+.38*noise.noise(q.co*(1.5/s)+Vector((sd,0,0)))+.12*noise.noise(q.co*(4/s)+Vector((sd,1,0)))
        o.scale=(R(.9,1.4),R(.8,1.2),.7); o.rotation_euler[2]=R(0,6); o.data.materials.append(m); smooth(o)
    for i in range(44 if HU=='ngang' else 40): x,y=mep(.45); cuc(x,y,R(.22,.62),random.choice(da))
    for i in range(34): cuc(R(-W/2,W/2),R(-H/2,H/2),R(.03,.09),random.choice(da))
    def san_ho(x,y,m,s):  # chum san ho nhin tu tren: nhanh toa tron, dau tron
        k0=random.randint(7,11)
        for k in range(k0):
            a=k*2*math.pi/k0+R(-.2,.2); L=s*R(.6,1.1); p=(x,y,.05); q=(x+math.cos(a)*L*.5,y+math.sin(a)*L*.5,.22*s+.1); e=(x+math.cos(a)*L,y+math.sin(a)*L,.2+R(0,.25)*s); ong('sh',[p,q,e],[s*.12,s*.1,s*.075],m,8); ball(s*.095,e,m,'sh',seg=12)
            for d in(-.5,.5): e2=(q[0]+math.cos(a+d)*L*.42,q[1]+math.sin(a+d)*L*.42,.34*s+.1); ong('sh',[q,e2],[s*.085,s*.06],m,8); ball(s*.075,e2,m,'sh',seg=10)
    def ban_(x,y,m,s):  # san ho ban: dia luon
        for j in range(3): r_=s*(1-.27*j); tien([(r_*.2,.05+j*.14),(r_,.12+j*.14),(r_*1.02,.16+j*.14),(r_*.2,.13+j*.14)],m,x+R(-.05,.05),y+R(-.05,.05),'z',44)
    def la_(x,y,m,s,n=9):  # bui la mem
        for k in range(n):
            a=R(0,6.28); L=s*R(.7,1.5); b=a+R(-.7,.7); ong('la',[(x,y,.05),(x+math.cos(a)*L*.5,y+math.sin(a)*L*.5,.35*s),(x+math.cos(a)*L*.5+math.cos(b)*L*.5,y+math.sin(a)*L*.5+math.sin(b)*L*.5,.12)],[.05*s,.09*s,.005],m,6)
    for i in range(26 if HU=='ngang' else 22):
        x,y=mep(.75); m=random.choice(san); s=R(.35,.75)
        if CD=='mientay': la_(x,y,m,s*1.2,14)
        elif CD=='bangcuc':  # cum tinh the bang
            for k in range(7): a=R(0,6.28); o=hop3((s*.16,s*.16,s*R(.6,1.5)),(x+math.cos(a)*s*.35*(k>0),y+math.sin(a)*s*.35*(k>0),.2),m,R(0,3),.03); o.rotation_euler=(R(-.6,.6),R(-.6,.6),R(0,3))
        else: (san_ho if i%3 else ban_)(x,y,m,s) if i%4 else la_(x,y,m,s)
    def sao(x,y,s,m):
        a0=R(0,6)
        for k in range(5): a=a0+k*1.2566; ong('ss',[(x,y,.07),(x+math.cos(a)*s*.5,y+math.sin(a)*s*.5,.07),(x+math.cos(a+.1)*s,y+math.sin(a+.1)*s,.03)],[s*.24,s*.17,s*.05],m,8)
    if CD in('luoi','longcung'):
        for i in range(7): x,y=mep(1.5); sao(x,y,R(.16,.28),random.choice(san))
    if CD in('luoi','longcung','vucsau'):
        for i in range(70 if CD=='longcung' else 44):
            a=R(0,6.28); d=R0*R(.55,1.5)**1; x,y=math.cos(a)*d*(1 if HU=='doc' else 1.6),y0+math.sin(a)*d*(1.9 if HU=='doc' else 1)
            bpy.ops.mesh.primitive_cylinder_add(radius=.07,depth=.02,vertices=18,location=(x,y,.03),rotation=(R(-.4,.4),R(-.4,.4),0)); bpy.context.object.data.materials.append(vang)
    if CD=='mientay':  # xuong ba la chim o goc
        x0,yy0=(-W*.36,H*.3) if HU=='ngang' else (-W*.24,H*.38); go1=m_('go','#4a3018',0,.8); go2=m_('go2','#6a4a28',0,.8); q=.6
        for s in(-1,1): ong('xg',[(x0+math.cos(q)*t+s*b*math.sin(q)*-1,yy0+math.sin(q)*t+s*b*math.cos(q),.18+.1*abs(t)) for t,b in((-1.5,.02),(-.9,.3),(0,.4),(.9,.3),(1.5,.02))],[.05]*5,go1,8)
        for t in(-.9,-.45,0,.45,.9): hop3((.12,.72*(1-.28*abs(t)),.04),(x0+math.cos(q)*t,yy0+math.sin(q)*t,.12),go2,q)
        for t in np.linspace(-1.3,1.3,3): pass
    area((-W*.5,H*.6,9),(0,0,0),3,1500 if HU=='ngang' else 1300,MAU['sang']); area((W*.5,-H*.3,5),(0,0,0),3,260,(.5,.75,1)); wd=bpy.data.worlds.new('w2'); S.world=wd; wd.use_nodes=True; b_=next(n for n in wd.node_tree.nodes if n.type=='BACKGROUND'); b_.inputs[0].default_value=(.35,.5,.75,1); b_.inputs[1].default_value=.35; xuat(OUT)
