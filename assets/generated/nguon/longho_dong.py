# Hai dau rong, ho CU DONG cho ban va bang quang cao Rong Ho: ham ha dan, mom nhan, rau bom bay; mat phat sang thuan (khong con nguoi).
# Ho nhin chinh dien, mat du: khoi SDF + hang tram nghin soi long that (hair curves), van den ve theo mat truoc, ria long nhon.
# python longho_dong.py <thu muc tam> <rong|ho> [khung: 0,9 | het]     NHANH=.5 dung thu nho; LUONG=4 so luong CPU
# python longho_dong.py <thu muc tam> xuat    -> longho/lop/{rong,ho}dong.webp (4 cot x 2 hang), dau*.webp, mat*.webp, in toa do mat/mom
import os,sys,json
_D=os.path.dirname(os.path.abspath(__file__)); RA_=sys.argv[1]; VIEC=sys.argv[2]; KH=sys.argv[3] if len(sys.argv)>3 else 'het'
SO=8; COT=4; CO=440
L_=os.path.join(_D,'..','longho','lop')

def xuat():
    from PIL import Image, ImageDraw, ImageFilter
    import numpy as np
    toado={}
    for ten in ('rong','ho'):
        fr=[Image.open(f'{RA_}/{ten}{i}.png').convert('RGBA') for i in range(SO)]; w,h=fr[0].size
        to=Image.new('RGBA',(w*COT,h*((SO+COT-1)//COT)))
        for i,a in enumerate(fr): to.paste(a,(i%COT*w,i//COT*h))
        to.save(os.path.join(L_,ten+'dong.webp'),quality=76 if ten=='ho' else 82,method=6) # long ho soi min, nen manh hon cho khoi phinh
        td=[json.load(open(f'{RA_}/{ten}{i}.json')) for i in range(SO)]; toado[ten]=td
        # anh tinh (o sanh, luc chua tai xong dai khung): khung gam vua, kem lop mat rieng chong khit
        k=5; fr[k].resize((440,440),Image.LANCZOS).save(os.path.join(L_,'dau'+ten+'.webp'),quality=82 if ten=='ho' else 86,method=6)
        m=np.zeros((440,440,3)); yy,xx=np.mgrid[0:440,0:440]
        mau=np.array((255,120,30) if ten=='rong' else (70,200,255),float)
        for ex,ey,er in td[k]['mat']:
            d=np.hypot(xx-ex*440,yy-ey*440)/(er*440)
            m+=np.exp(-(d/1.1)**2)[...,None]*mau+np.exp(-(d/.5)**2)[...,None]*np.array((255,250,220),float)
        Image.fromarray(np.clip(m,0,255).astype(np.uint8)).save(os.path.join(L_,'mat'+ten+'.webp'),quality=84,method=6)
        print(ten,os.path.getsize(os.path.join(L_,ten+'dong.webp'))//1024,'KB')
    r3=lambda v:[round(x,3) for x in v]
    print('LH_DIEM',json.dumps({t:{'mat':[[r3(e) for e in f['mat']] for f in v],'mom':[r3(f['mom']) for f in v]} for t,v in toado.items()},separators=(',',':')))
if VIEC=='xuat': xuat(); sys.exit()

# ---- nap bo dung cu dung hinh (longho_dau.py, bo vong dung cuoi tep) ----
s_=open(_D+'/longho_dau.py',encoding='utf8').read().split("\nfor ten in ('rong,ho,rongmat,homat'")[0]
sys.argv=[sys.argv[0],RA_,'-']; __file__=_D+'/longho_dau.py'
exec(s_)
from bpy_extras.object_utils import world_to_camera_view
MAT_=[]; MOM=[Vector((0,0,0))]
def sang_(t,c,e):
    m=bpy.data.materials.new(t); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); em=nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=(*c,1); em.inputs[1].default_value=e
    o=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0],o.inputs[0]); return m

# ================= RONG =================
def mat_rong(p,nhin,r,mong,khe=.35,con=.38,sangmat=.5,ten='mat',vanh=None,sau=.0):  # mat lua: chi anh sang, khong con nguoi
    q=Vector(nhin).normalized(); c=Vector(p)+q*r*.55; rot=q.to_track_quat('Z','Y').to_euler()
    for rr,day,col,e,day_ in((1.0,.0,(.75,.03,.0),1.4,.55),(.70,.24,(1.,.30,.0),2.2,.5),(.36,.48,(1.,.92,.55),7.0,.45)):
        o=ball(r*rr*1.12,tuple(c+q*r*day),sang_(f'mtr{ten}{rr}',col,e),'matsang',sc=(1.18,.72,day_)); o.rotation_euler=rot
def rong_(t):
    globals()['mat_that']=mat_rong
    ha=2+32*t; cui=4-9*t; ph=t*3.6
    lay=dau_rong((0,0,0),1.,37,cui,ha)
    bpy.context.view_layer.update()
    ds=[o for o in C.objects if o.type=='MESH']
    # them bom lua dai, sang, bay nguoc ra sau (nhieu lop)
    lua=(sang_('lua1',(1.,.20,.005),1.15),sang_('lua2',(1.,.46,.02),1.25),sang_('lua3',(1.,.74,.16),1.3))
    cu=set(C.objects); random.seed(11)
    for s in(-1,1):
        for i in range(9):
            a=-1.05+2.5*i/8; ca,sa=math.cos(a),math.sin(a); L=1.15+.45*random.random(); z0=.22+.52*sa; x0=.46*(.75+.3*ca); c=.13*(-1)**i
            luaa('bomlua',[(s*x0,.5,z0),(s*(x0+.2*ca+.12),.5+L*.4,z0+L*.25*sa+c),(s*(x0+.26*ca+.1),.5+L*.75,z0+L*.5*sa-c*.6),(s*(x0+.4*ca+.16),.5+L*1.12,z0+L*.75*sa+c*1.4+.12)],.085+.04*random.random(),lua[i%3],.28,5,(1,.1,0),mui=.004)
    moi=[o for o in C.objects if o not in cu]; nuong(moi)
    M=Matrix.Rotation(math.radians(37),4,'Z')@Matrix.Rotation(math.radians(cui),4,'X')@Matrix.Translation((0,.35,-.35))
    for o in moi: o.data.transform(M)
    # bom va rau phat phoi theo pha
    for o in C.objects:
        if o.type!='MESH' or o.name.split('.')[0] not in('bom','bomlua','rongrau','song'): continue
        p=toa(o); d=np.clip((p[:,1]+.1)/1.2,0,1.8) if o.name.split('.')[0]!='rongrau' else np.clip((np.abs(p[:,0])+np.abs(p[:,1]+1.5))/1.6,0,1.4)
        kk=.20 if o.name.split('.')[0]=='rongrau' else .11
        p[:,2]+=kk*d*np.sin(p[:,1]*3.4+p[:,0]*1.7-ph*1.5); p[:,0]+=kk*.5*d*np.cos(p[:,1]*2.6+p[:,2]*2-ph*1.5); o.data.vertices.foreach_set('co',p.astype(np.float32).ravel()); o.data.update()
    MAT_[:]=[(lay((-.475,-.455,.505)),.135)]  # chi mot mat thay duoc
    MOM[0]=lay((0,-1.45,-.12-.3*t))

# ================= HO =================
# Dau ho nhin chinh dien, gam du: mau va van ve theo mat phang truoc (a=|y|, z) nen nhin thang la doi xung, net ro.
def lin(*c): return np.array([((v/255+.055)/1.055)**2.4 if v>10 else v/3295 for v in c])
CAM_=lin(244,154,0); NAU=lin(166,90,0); TRANG=lin(250,240,222); DENL=lin(12,8,7); VANGK=lin(252,172,10); HONGM=lin(120,12,22)
def nh_(p,f,d=(0,0,0)): return np.array([noise.noise(Vector(v)*f+Vector(d)) for v in p.tolist()])
def doan(a,z,P,W):  # khoang cach co dau (am = trong) toi net co be rong thay doi; P diem (a,z), W nua be rong tung diem
    d=np.full(len(a),9.)
    for (a0,z0),(a1,z1),w0,w1 in zip(P[:-1],P[1:],W[:-1],W[1:]):
        ba,bz=a1-a0,z1-z0; t=np.clip(((a-a0)*ba+(z-z0)*bz)/(ba*ba+bz*bz+1e-9),0,1); d=np.minimum(d,np.hypot(a-a0-t*ba,z-z0-t*bz)-(w0+(w1-w0)*t))
    return d
def net(a,z,P,W,mm=.006): return 1-mem(doan(a,z,P,W),-mm,mm)
def da_giac(a,z,P):  # 1 ben trong da giac (a,z)
    trong=np.zeros(len(a),bool); d=np.full(len(a),9.)
    for (a0,z0),(a1,z1) in zip(P,P[1:]+P[:1]):
        cat=((z0>z)!=(z1>z)); trong^=cat&(a<a0+(z-z0)*(a1-a0)/(z1-z0+1e-9))
        d=np.minimum(d,doan(a,z,[(a0,z0),(a1,z1)],[0,0]))
    return 1-mem(np.where(trong,-d,d),-.012,.012)
TRANG_=[ # mang trang
 [(.085,.385),(.15,.50),(.24,.585),(.36,.60),(.33,.545),(.47,.55),(.43,.50),(.55,.45),(.42,.42),(.30,.41),(.18,.37)],   # tren mat: sac nhu lua
 [(.13,.19),(.22,.195),(.33,.23),(.44,.31),(.50,.27),(.46,.21),(.52,.16),(.40,.13),(.30,.145),(.19,.15)],                # duoi mat
 [(.00,-.075),(.05,-.085),(.13,-.015),(.24,-.015),(.34,-.075),(.40,-.17),(.37,-.27),(.25,-.30),(.10,-.29),(.00,-.26)],   # dem rau
 [(.34,-.20),(.47,-.06),(.54,-.15),(.63,-.08),(.64,-.20),(.80,-.22),(.66,-.29),(.80,-.40),(.60,-.40),(.66,-.56),(.48,-.48),(.46,-.62),(.34,-.45),(.30,-.30)]]  # ria ma
VAN_=[ # (diem (a,z), nua be rong)
 # tran: song giua + ba cap van chu V
 ([(.0,.83),(.0,.68),(.0,.56),(.0,.40)],[.030,.022,.028,.004]),
 ([(.0,.745),(.085,.775),(.18,.775),(.29,.71)],[.034,.040,.028,.002]),
 ([(.0,.615),(.07,.645),(.15,.655),(.24,.625),(.30,.57)],[.030,.042,.032,.020,.002]),
 ([(.0,.49),(.05,.50),(.11,.54),(.17,.515),(.20,.47)],[.026,.034,.030,.018,.002]),
 ([(.055,.40),(.09,.455),(.075,.50)],[.020,.016,.002]),
 # tren chan may, chay ra thai duong
 ([(.16,.74),(.30,.66),(.42,.64),(.50,.68)],[.004,.026,.024,.002]),
 ([(.33,.60),(.45,.55),(.56,.56),(.64,.62)],[.004,.032,.026,.002]),
 ([(.52,.44),(.58,.42),(.70,.46)],[.004,.026,.002]),
 # may cau chu V: day o ngoai, cam xuong goc trong
 ([(.075,.285),(.17,.375),(.30,.425),(.43,.455),(.54,.52)],[.010,.040,.038,.026,.002]),
 # vet le tu khoe mat trong chay xuong canh mui
 ([(.115,.235),(.11,.17),(.15,.09),(.23,.05),(.33,.06),(.43,.02)],[.026,.028,.028,.024,.018,.002]),
 # duoi mat keo ve thai duong
 ([(.38,.345),(.46,.35),(.54,.33),(.66,.38)],[.026,.030,.028,.002]),
 # ma: bon van nhon dam vao trong
 ([(.76,.30),(.64,.22),(.52,.20),(.40,.135)],[.060,.048,.024,.002]),
 ([(.82,.08),(.68,.04),(.54,.05),(.43,-.03),(.38,-.10)],[.070,.052,.036,.018,.002]),
 ([(.84,-.14),(.68,-.15),(.54,-.11),(.45,-.17),(.40,-.27)],[.068,.048,.030,.016,.002]),
 ([(.74,-.36),(.60,-.31),(.48,-.29),(.37,-.36)],[.052,.040,.024,.002]),
 ([(.62,-.52),(.50,-.44),(.40,-.45),(.34,-.52)],[.040,.030,.016,.002]),
 ([(.66,.52),(.56,.30),(.60,.27)],[.004,.022,.002])]
MAT_VIEN=[(.085,.205),(.20,.285),(.33,.340),(.425,.365),(.385,.285),(.30,.215),(.20,.180),(.13,.182)]  # hinh mat (a,z): mi tren thang, xech
def mau_ho(p,ham=False):
    x,a,z=p[:,0],np.abs(p[:,1]),p[:,2]
    w1=nh_(p,11); a2=a+.014*w1+.008*nh_(p,37,(3,0,0)); z2=z+.014*nh_(p,11,(0,7,0))+.008*nh_(p,37,(0,0,5))
    c=np.tile(CAM_,(len(p),1))
    top=(mem(z,.30,.75)*(1-mem(a,.15,.55)))[:,None]; c=c*(1-top*.35)+NAU*top*.35
    vg=(1-mem(np.hypot(a/.13,(z-.14)/.22),.5,1.2))[:,None]; c=c*(1-vg*.5)+VANGK*vg*.5            # song mui sang
    ria=mem(np.hypot(a,(z-.05)*.9),.55,.80)[:,None]; c=c*(1-ria*.45)+NAU*ria*.45
    w=np.zeros(len(p))
    for P_ in TRANG_: w=np.maximum(w,da_giac(a2,z2,P_))
    if ham: w=np.ones(len(p))*(1-mem(a,.30,.40))
    w=w*mem(x,-.12,.05); c=c*(1-w[:,None])+TRANG*w[:,None]
    so=np.zeros(len(p))
    for P_,W_ in VAN_: so=np.maximum(so,net(a2,z2,P_,[v*1.08 for v in W_]))
    if ham: so=so*mem(a,.20,.30)
    so=np.maximum(so,net(a,z,MAT_VIEN+MAT_VIEN[:1],[.020]*9))                                      # vien mat den day
    so=np.maximum(so,da_giac(a,z,MAT_VIEN))
    if not ham:
        for i in range(3):   # vet goc rau
            so=np.maximum(so,net(a2,z2,[(.085,-.095-.048*i),(.18+.012*i,-.085-.052*i),(.30+.01*i,-.115-.06*i)],[.003,.010,.003],.004))
        so=np.maximum(so,net(a,z,[(.0,-.04),(.0,-.14),(.0,-.21)],[.016,.012,.02]))                 # ranh nhan trung
        for zz,w_,rg in((.228,.017,.095),(.158,.022,.13),(.084,.025,.155)):                         # nep nhan song mui
            so=np.maximum(so,net(a2,z2,[(.0,zz-.035),(rg*.5,zz-.004),(rg,zz+.035)],[w_,w_*.85,.002],.008))
    so=so*mem(x,-.2,0)
    lung=mem(x,-1,-.99)*0
    c=c*(1-so[:,None])+DENL*so[:,None]
    tai=(1-mem(doan(a,z,[(.50,.66),(.585,.775)],[.075,.03]),-.02,.02))*mem(x,.0,.06)
    c=c*(1-tai[:,None])+lin(214,196,176)*tai[:,None]
    vtai=(1-mem(doan(a,z,[(.50,.66),(.60,.80)],[.135,.06]),-.02,.02))*(1-tai)*mem(z,.58,.66); c=c*(1-vtai[:,None])+DENL*vtai[:,None]
    return np.clip(c,0,1)
def dai_long(p):
    x,a,z=p[:,0],np.abs(p[:,1]),p[:,2]
    r=np.hypot(a,(z-.08)*.85)
    L=.030+.030*mem(r,.20,.45)
    L+=.095*mem(r,.50,.68)*(1-mem(z,.30,.55))        # ria ma, cam: dai
    L+=.02*mem(r,.55,.70)
    L*=1-.55*(1-mem(np.hypot((a-.26)/.20,(z-.27)/.13),.7,1.2))
    return L
def long_that(o,n,ham,ten='long',hat=1):  # moc long tren luoi o (he mo hinh), tra ve (P,R,C)
    me=o.data; me.calc_loop_triangles(); V=toa(o).astype(float); T=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',T); T=T.reshape(-1,3)
    a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]]; fn=np.cross(b-a,c-a); S_=np.linalg.norm(fn,axis=1); g=np.random.default_rng(hat); i=g.choice(len(T),n,p=S_/S_.sum()); u=np.sqrt(g.random(n))[:,None]; v=g.random(n)[:,None]
    p=a[i]*(1-u)+b[i]*u*(1-v)+c[i]*u*v
    VN=np.zeros_like(V)
    for k in range(3): np.add.at(VN,T[:,k],fn)
    VN/=np.linalg.norm(VN,axis=1)[:,None]+1e-9
    if (VN*(V-V.mean(0))).sum()<0: VN=-VN
    nr=VN[T[i,0]]*(1-u)+VN[T[i,1]]*u*(1-v)+VN[T[i,2]]*u*v; nr/=np.linalg.norm(nr,axis=1)[:,None]+1e-9
    C_=mau_ho(p,ham); Ld=dai_long(p)*(.55+.9*g.random(n))
    # huong long: tu mui toa ra ngoai va ra sau
    fl=p-np.array((1.05,0,.04)); fl/=np.linalg.norm(fl,axis=1)[:,None]+1e-9
    tg=fl-nr*(fl*nr).sum(1)[:,None]; tg/=np.linalg.norm(tg,axis=1)[:,None]+1e-9
    tg+=np.stack([nh_(p,13),nh_(p,13,(5,0,0)),nh_(p,13,(0,5,0))],1)*.30; tg/=np.linalg.norm(tg,axis=1)[:,None]
    d=tg+nr*(.22+.14*g.random(n))[:,None]; d/=np.linalg.norm(d,axis=1)[:,None]
    ru=np.array((0,0,-1.))*(Ld*.18)[:,None]
    P=np.stack([p-nr*.004, p+d*(Ld*.40)[:,None], p+d*(Ld*.74)[:,None]+ru*.35, p+d*Ld[:,None]+tg*(Ld*.12)[:,None]+ru],1)
    # vuot thanh chum nhon: cac soi dai chum dau ve soi dan dau cua o luoi
    o_=np.floor(p/.05).astype(np.int64); key=(o_[:,0]*73856093)^(o_[:,1]*19349663)^(o_[:,2]*83492791); _,dau,nhom=np.unique(key,return_index=True,return_inverse=True)
    # long mem: chum rat nhe, ngon moi soi toe mot kieu
    lech=g.normal(0,1,(n,3))*(Ld*.10)[:,None]; P[:,2]+=lech*.45; P[:,3]+=lech
    chum=(mem(Ld,.07,.15)*.22)[:,None]; P[:,3]+=(P[dau[nhom],3]-P[:,3])*chum; P[:,2]+=(P[dau[nhom],2]-P[:,2])*chum*.6
    r0=(.0018+.0004*np.clip(Ld/.2,0,1))[:,None]; R=r0*np.array((1.,.75,.42,.04))[None,:]
    C_=np.clip(C_*(.80+.40*g.random(n))[:,None],0,1)
    return P,R,C_
def soi(ten,P,R,C_,M,rough=.45,sang=.16):
    n,k=P.shape[:2]; h=bpy.data.hair_curves.new(ten); h.add_curves([k]*n); W=P.reshape(-1,3)@np.array(M.to_3x3()).T+np.array(M.translation)
    h.attributes['position'].data.foreach_set('vector',W.astype(np.float32).ravel())
    ra_=h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT'); ra_.data.foreach_set('value',R.astype(np.float32).ravel())
    at=h.attributes.new('mau','FLOAT_COLOR','CURVE'); at.data.foreach_set('color',np.concatenate([C_,np.ones((n,1))],1).astype(np.float32).ravel())
    m=bpy.data.materials.new('m'+ten); m.use_nodes=True; nt=m.node_tree; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'); a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='mau'; nt.links.new(a.outputs['Color'],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=.10
    nt.links.new(a.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=sang
    h.materials.append(m); o=bpy.data.objects.new(ten,h); C.objects.link(o); return o
def da_ho():
    m=bpy.data.materials.new('daho'); m.use_nodes=True; nt=m.node_tree; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'); a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='mau'; nt.links.new(a.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.6; b.inputs['Specular IOR Level'].default_value=.12
    nt.links.new(a.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.12; return m
def mat_ho(s):  # mat: chi anh sang, hinh hanh nhan xech co mi tren de xuong, khong con nguoi
    vien=[spl(MAT_VIEN+MAT_VIEN[:1],u) for u in np.linspace(0,1,49)[:-1]] if False else []
    P_=MAT_VIEN; n=len(P_); vien=[]
    for i in range(n):
        for u in np.linspace(0,1,5)[:-1]: vien.append((P_[i][0]*(1-u)+P_[(i+1)%n][0]*u,P_[i][1]*(1-u)+P_[(i+1)%n][1]*u))
    ca,cz=.262,.262; m_=len(vien); V=[]; F=[]; col=[]
    vong=((1.0,(4,40,150)),(.86,(8,90,230)),(.66,(30,170,255)),(.44,(140,232,255)),(.24,(240,255,255)),(.0,(255,255,255)))
    for k,(rr,c_) in enumerate(vong):
        for va,vz in vien:
            aa,zz=ca+(va-ca)*rr,cz+(vz-cz)*rr; V.append((.72-.20*(aa-.08)**2/.12+.035*(1-rr*rr),s*aa,zz)); col.append((*lin(*c_),1))
    for k in range(len(vong)-1):
        for j in range(m_):
            q=(k*m_+j,k*m_+(j+1)%m_,(k+1)*m_+(j+1)%m_,(k+1)*m_+j); F.append(q if s>0 else q[::-1])
    me=bpy.data.meshes.new('matm'); me.from_pydata(V,[],F); me.update(); a=me.color_attributes.new('mau','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.array(col,np.float32).ravel())
    m=bpy.data.materials.new('mt_ho'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='mau'; em=nt.nodes.new('ShaderNodeEmission'); nt.links.new(at.outputs['Color'],em.inputs[0]); em.inputs[1].default_value=1.35
    u=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0],u.inputs[0]); o=add('matsang%d'%s,me,m); return o
def ho_(t):
    G=Nan((-.8,-.005,-.75),(1.2,.95,1.05),.0085)
    # so rong, tran det
    G.el((-.10,0,.24),(.56,.55,.50)); G.el((.18,0,.40),(.36,.38,.28),k=.12); G.el((.12,.36,.06),(.34,.30,.30),k=.13)
    # ma, gay
    G.el((-.12,.38,-.10),(.34,.32,.36),k=.14); G.el((-.38,0,-.02),(.36,.50,.50),k=.2)
    # khoi mat (nen quanh mat) va song mui rong
    G.el((.40,.25,.22),(.27,.26,.19),k=.08)
    G.ong([(.52,0,.33),(.72,0,.16),(.90,0,.05)],[.12,.115,.095],k=.06); G.ong([(.52,.09,.24),(.72,.11,.08),(.84,.13,-.04)],[.09,.085,.07],k=.05)
    # nep nhan mui: ba go noi
    for zz,xx,rg in((.225,.70,.075),(.155,.765,.105),(.085,.83,.13)): G.ong([(xx,0,zz-.02),(xx-.01,rg*.55,zz+.012),(xx-.08,rg+.02,zz+.045)],[.030,.034,.010],k=.008)
    lip=.035*t
    # dem rau nhech len
    G.el((.80,.185,-.12+lip),(.20,.215,.150),(0,.08,0),k=.05); G.el((.93,.075,-.085+lip),(.09,.10,.085),k=.04)
    G.ong([(.76,.28,-.12+lip),(.50,.38,-.16+lip*.5),(.22,.44,-.22)],[.12,.11,.09],k=.07)
    # hoc mat
    G.el((.73,.262,.262),(.17,.175,.085),(.42,0,0),k=.02,tru=True)
    # go may de xuong mat: V sau
    br=.012+.022*t
    G.ong([(.79,.045,.265-br),(.735,.16,.375-br),(.66,.30,.418-br*.6),(.54,.43,.455),(.36,.54,.49)],[.050,.070,.068,.050,.02],k=.022)
    G.ong([(.70,.10,.185),(.655,.24,.165),(.57,.36,.23),(.48,.44,.31)],[.028,.036,.03,.02],k=.03)     # mi duoi
    # tai nho, cup ra hai ben
    G.ong([(-.06,.42,.52),(-.08,.52,.68),(-.14,.61,.81)],[.17,.12,.012],k=.05)
    G.el((.075,.51,.68),(.09,.06,.09),(-.5,0,0),k=.02,tru=True)
    # bo long ma: khoi mem lien nhau, mui chi nhu nhe (nhon qua thi long xep tang nhu long vu)
    for (y0,z0),(y1,z1),r in(((.42,.40),(.66,.52),.09),((.46,.26),(.75,.34),.10),((.48,.13),(.83,.13),.11),((.50,.0),(.86,-.08),.115),((.48,-.12),(.79,-.27),.11),((.44,-.22),(.68,-.45),.11),((.38,-.28),(.54,-.59),.095),((.30,-.30),(.38,-.63),.075)):
        G.ong([(-.12,y0-.08,z0),(-.06,(y0+y1)/2,(z0+z1)/2+.01),(-.11,y1-(y1-y0)*.22,z1-(z1-z0)*.22)],[r*1.08,r*.85,.040],k=.14)
    G.el((-.14,.40,.16),(.26,.26,.34),k=.12)
    # vom mieng: khoet duoi mom
    G.el((.66,0,-.50),(.52,.30,.27+lip*.0),(0,0,0),k=.035,tru=True)
    G.ong([(1.04,0,-.19+lip),(.60,0,-.25)],[.012,.02],k=.02,tru=True)
    def cham(p,n,va): return .0045*nh_(p,9)+.002*nh_(p,31)
    def mau(p,n,va):
        c=mau_ho(p)
        trong=((p[:,2]<-.19+lip)&(n[:,2]<-.2)&(p[:,0]>.15)&(np.abs(p[:,1])<.31))[:,None]
        c=np.where(trong,lin(52,4,8),c)
        return np.concatenate([c,np.zeros((len(p),1))],1)
    dv=da_ho(); o=G.luoi('ho',dv,cham,mau)
    # ---- ham duoi (quay quanh ban le) ----
    H=Nan((-.35,-.005,-.80),(1.05,.55,-.12),.0085)
    H.el((.64,0,-.40),(.21,.225,.11),k=.06); H.el((.40,0,-.42),(.34,.29,.13),k=.09); H.el((.08,0,-.38),(.30,.34,.16),k=.12)
    H.ong([(-.05,.34,-.24),(.20,.30,-.37),(.50,.21,-.37),(.72,.11,-.36)],[.11,.09,.075,.065],k=.06)
    H.el((.58,0,-.255),(.42,.20,.095),(0,0,0),k=.025,tru=True)
    for y1,z1 in((.05,-.66),(.17,-.62)): H.ong([(.42,y1*.7,-.44),(.50,y1,z1)],[.08,.006],k=.03)          # rau cam nhon
    def mau2(p,n,va):
        c=mau_ho(p,True)
        trong=((n[:,2]>.3)&(p[:,2]>-.44)&(p[:,0]>.1)&(np.abs(p[:,1])<.27))[:,None]; c=np.where(trong,lin(70,6,12),c)
        return np.concatenate([c,np.zeros((len(p),1))],1)
    oh=H.luoi('ham',dv,cham,mau2)
    P,R,C_=long_that(o,340000,False,hat=1)
    n_=P[:,0]; aa=np.abs(n_[:,1]); m=~(((n_[:,2]<-.19+lip)&(n_[:,0]>.2)&(aa<.31))|((n_[:,0]>.88)&(n_[:,2]>-.07)&(aa<.15))|((da_giac(aa,n_[:,2],MAT_VIEN)>.5)&(n_[:,0]>.3))|(net(aa,n_[:,2],MAT_VIEN+MAT_VIEN[:1],[.016]*9)>.5)&(n_[:,0]>.3)); P,R,C_=P[m],R[m],C_[m]
    Ph,Rh,Ch=long_that(oh,36000,True,hat=2)
    n_=Ph[:,0]; m=~((n_[:,2]>-.43)&(n_[:,0]>.1)&(np.abs(n_[:,1])<.26)); Ph,Rh,Ch=Ph[m],Rh[m],Ch[m]
    # ---- mieng, rang, luoi, mui ----
    ng=mat('ngaho',lin(255,247,222),0,.2,Coat_Weight=1)[0]
    b_=next(x for x in ng.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b_.inputs['Emission Color'].default_value=(*lin(250,235,200),1); b_.inputs['Emission Strength'].default_value=.22
    loi=mat('loi',lin(140,20,35),0,.3,Coat_Weight=.6)[0]
    luoi_=mat('luoiho',lin(178,42,62),0,.42,Coat_Weight=.4,Subsurface_Weight=.2,Subsurface_Scale=.04)[0]
    b_=next(x for x in luoi_.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b_.inputs['Emission Color'].default_value=(*lin(170,35,55),1); b_.inputs['Emission Strength'].default_value=.06
    moi_=mat('moiho',lin(14,7,6),0,.32,Coat_Weight=.5)[0]; hong=mat('hongho',lin(34,2,6),0,.7)[0]
    goc_h=Vector((0,0,-.14)); ang=math.radians(11+25*t)
    J=Matrix.Translation(goc_h)@Matrix.Rotation(ang,4,'Y')@Matrix.Translation(-goc_h)
    def Jp(p): return tuple(J@Vector(p))
    ball(.3,(.06,0,-.36),hong,'hong',sc=(.55,1.15,1.15))
    ball(.2,(.30,0,-.34),hong,'ham_hong',sc=(1.2,1.05,.55))
    T_=Nan((-.05,-.005,-.52),(1.0,.3,-.16),.0065)
    T_.ong([(.08,0,-.36),(.36,0,-.315),(.62,0,-.325),(.80,0,-.335)],[.10,.085,.07,.05],k=.04)
    T_.ong([(.14,.085,-.36),(.45,.11,-.335),(.68,.105,-.34),(.79,.06,-.35)],[.085,.075,.062,.042],k=.05)
    T_.el((.83,0,-.355),(.09,.135,.045),k=.05)
    T_.ong([(.20,0,-.20),(.50,0,-.22),(.74,0,-.265),(.90,0,-.30)],[.02,.022,.018,.012],k=.025,tru=True)
    T_.luoi('ham_luoi',luoi_,cham=lambda p,n,va: .003*nh_(p,45))
    for s in(-1,1):
        # moi tren cong nhech, loi
        ong('moi',[(1.015,s*.006,-.185+lip),(.99,s*.09,-.215+lip),(.90,s*.185,-.165+lip*1.3),(.76,s*.27,-.185+lip),(.55,s*.33,-.245+lip*.5),(.32,s*.36,-.33)],[.018,.024,.030,.030,.028,.022],moi_,14)
        ong('loi',[(.96,s*.02,-.21+lip),(.90,s*.13,-.20+lip),(.75,s*.23,-.215+lip*.8),(.50,s*.27,-.25+lip*.4)],[.028,.034,.030,.025],loi,10)
        # thanh ben mieng noi moi tren voi ham duoi
        ong('ma',[(.30,s*.35,-.30),Jp((.22,s*.31,-.34))],[.095,.095],hong,10)
        ong('mep',[(.50,s*.335,-.25+lip*.5),(.30,s*.37,-.40-.06*t),Jp((.40,s*.25,-.33))],[.026,.024,.022],moi_,10)
        # nanh tren dai, cong
        ong('nanh',[(.90,s*.215,-.14+lip),(.945,s*.232,-.28+lip),(.945,s*.220,-.40+lip),(.915,s*.188,-.52+lip*.8)],[.054,.042,.024,.0015],ng,20)
        for i,(y,l) in enumerate(((.025,.052),(.074,.058),(.125,.070))):
            ong('rang',[(.985-.014*i,s*y,-.195+lip),(.99-.014*i,s*y,-.23+lip),(.975-.014*i,s*y,-.195-l+lip)],[.020,.019,.007],ng,10)
            ong('ham_rang',[(.845-.010*i,s*y*.62,-.355),(.855-.010*i,s*y*.62,-.315),(.852-.010*i,s*y*.62,-.29+.004*i)],[.018,.016,.006],ng,10)
        for i,(x,l) in enumerate(((.70,.09),(.58,.12),(.46,.08))): ong('rang',[(x,s*(.245+.020*i),-.215+lip*.6),(x+.008,s*(.245+.020*i),-.215-l*.6+lip*.5),(x-.012,s*(.238+.020*i),-.215-l+lip*.5)],[.032,.025,.003],ng,10)
        ong('ham_nanh',[(.80,s*.142,-.38),(.875,s*.150,-.24),(.88,s*.148,-.14),(.855,s*.136,-.07)],[.050,.040,.023,.0015],ng,18)
        for i,(x,l) in enumerate(((.58,.07),(.47,.09))): ong('ham_rang',[(x,s*(.19+.025*i),-.36),(x+.012,s*(.19+.025*i),-.36+l*.6),(x-.006,s*(.185+.025*i),-.36+l)],[.028,.020,.003],ng,10)
        ong('ham_moi',[(.875,s*.012,-.325),(.845,s*.11,-.325),(.66,s*.20,-.32),(.40,s*.27,-.31),(.22,s*.32,-.29)],[.022,.024,.022,.02,.018],moi_,12)
        mat_ho(s)
        # mi tren den, day, de xuong mat
        def mx(a_): return .745-.20*(a_-.08)**2/.12
        ong('mi',[(mx(a_),s*a_,z_) for a_,z_ in((.075,.195),(.20,.292),(.33,.350),(.435,.374))],[.012,.024,.022,.004],moi_,16)
    # mui da: rong, bet
    mui_=mat('muiho',lin(92,36,40),0,.36,Coat_Weight=.5)[0]
    N_=Nan((.82,-.005,-.20),(1.12,.2,.12),.0055)
    N_.el((.975,0,.022+lip*.6),(.078,.158,.050),(0,.25,0),k=.02); N_.el((.995,0,-.028+lip*.6),(.052,.07,.058),k=.035); N_.ong([(1.03,.11,.045+lip*.6),(1.05,0,.028+lip*.6)],[.016,.022],k=.02)
    N_.el((1.05,.09,.0+lip*.6),(.048,.042,.024),(-.45,0,.4),k=.01,tru=True)
    N_.ong([(1.05,0,-.02+lip*.6),(1.05,0,-.09+lip*.6)],[.005,.005],k=.008,tru=True)
    N_.luoi('mui',mui_)
    ong('nhantrung',[(1.005,0,-.065+lip*.6),(1.02,0,-.13+lip),(1.01,0,-.19+lip)],[.010,.011,.014],moi_,8)
    # rau mep
    rau=[]; g=np.random.default_rng(9)
    for s in(-1,1):
        for i in range(4):
            for j in range(2):
                p0=np.array((.965-.09*j,s*(.17+.085*j),-.095-.048*i+lip)); a_=.20-.20*i+.07*j
                L=.44+.18*g.random()+.08*j
                p1=p0+np.array((.04,s*L*.40,L*(a_*.5+.05))); p2=p0+np.array((-.06,s*L*.75,L*(a_*.7)-.02)); p3=p0+np.array((-.20,s*L,L*(a_*.6)-.15-.02*i))
                rau.append(np.array([(1-u)**3*p0+3*(1-u)**2*u*p1+3*(1-u)*u*u*p2+u**3*p3 for u in np.linspace(0,1,10)]))
    rau=np.array(rau); Rr=np.linspace(.0048,.0006,10)[None,:]*np.ones((len(rau),1))
    # ---- quay ham, dua ve may anh (chinh dien) ----
    M=Matrix.Rotation(math.radians(-90),4,'Z')@Matrix.Rotation(math.radians(1+4*t),4,'Y')
    bpy.context.view_layer.update()
    for x in list(C.objects):
        if x.type!='MESH': continue
        x.data.transform(x.matrix_world); x.matrix_world=Matrix()
        if x.name.startswith('ham'): x.data.transform(J)
        x.data.transform(M)
    Ph=Ph@np.array(J.to_3x3()).T+np.array(J.translation)
    soi('long',P,R,C_,M); soi('longham',Ph,Rh,Ch,M)
    soi('rau',rau,Rr,np.tile(lin(255,252,244),(len(rau),1)),M,.3,.35)
    MAT_[:]=[(M@Vector((.72,s*.262,.262)),.085) for s in(-1,1)]
    MOM[0]=M@Vector((.80,0,-.34-.12*t))
def den_ho(c,L):  # den chinh tu tren (may do bong xuong mat), den bu yeu, hai den vien nong va lanh tach khoi nen xanh dam
    k=(L/2.6)**2; d=L/2.6
    for vt,sz,e,col in(((-.6,-2.6,2.9),1.1,105,(1,.95,.86)),((2.4,-2.6,.6),2.0,20,(.92,.94,1)),((-.1,-2.8,-1.6),1.8,9,(1,.75,.55)),((-2.5,1.2,.9),.7,150,(1,.50,.14)),((2.5,1.2,.9),.7,130,(1,.72,.4)),((0,1.4,2.6),.9,40,(1,.8,.5))):
        area(tuple(c+Vector(vt)*d),tuple(c),sz*d,e*k,col)

# ================= dung tung khung =================
DUNG={'rong':rong_,'ho':ho_}
def mat_bang():  # nhac: chup cung mot khung hinh cho ca day
    return None
KHUNG={}
def dat_khung(ten,w):
    bpy.context.view_layer.update()
    pts=[]
    for o in S.objects:
        if o.type=='MESH': pts.append(toa(o)@np.array(o.matrix_world.to_3x3()).T+np.array(o.matrix_world.translation))
        elif o.type=='CURVES':
            a=np.empty(len(o.data.points)*3,np.float32); o.data.attributes['position'].data.foreach_get('vector',a); pts.append(a.reshape(-1,3))
    P=np.concatenate(pts); e=math.radians(5); f=np.array((0,math.cos(e),-math.sin(e))); ph=np.array((1.,0,0)); len_=np.cross(ph,f); x=P@ph; y=P@len_
    return np.array((x.min(),x.max(),y.min(),y.max()))
def may_anh(b):
    e=math.radians(5); f=np.array((0,math.cos(e),-math.sin(e))); ph=np.array((1.,0,0)); len_=np.cross(ph,f)
    rong=max(b[1]-b[0],b[3]-b[2])*1.03; c=ph*(b[0]+b[1])/2+len_*(b[2]+b[3])/2
    cd.type='ORTHO'; cd.sensor_fit='HORIZONTAL'; cd.ortho_scale=rong; cd.dof.use_dof=False; cd.clip_end=100; cam.location=Vector(c-f*30); cam.rotation_euler=Vector(f).to_track_quat('-Z','Y').to_euler(); return Vector(c),rong
def dung_khung(ten,i):
    don()
    for a in (bpy.data.hair_curves,):
        for x in list(a):
            if x.users==0: a.remove(x)
    random.seed(7); rs.seed(5); DUNG[ten](i/(SO-1))
    nuong([x for x in S.objects if x.type=='MESH' and 'goc' not in x.data.attributes])
NHANH=float(os.environ.get('NHANH','1'))
# khung may anh chung: hop bao cua khung khep va khung ha het
bf=f'{RA_}/{VIEC}khung.json'
if VIEC=='ho': B=np.array((-1.0419,1.0452,-.9943,.8960)) # khung co dinh: doi bo long khong lam lech toa do mat, mom (LH_DIEM)
elif os.path.exists(bf): B=np.array(json.load(open(bf)))
else:
    dung_khung(VIEC,0); b0=dat_khung(VIEC,0); dung_khung(VIEC,SO-1); b1=dat_khung(VIEC,0)
    B=np.array((min(b0[0],b1[0]),max(b0[1],b1[1]),min(b0[2],b1[2]),max(b0[3],b1[3]))); json.dump(B.tolist(),open(bf,'w'))
for i in (range(SO) if KH=='het' else [int(v) for v in KH.split(',')]):
    dung_khung(VIEC,i); c,L=may_anh(B)
    the_gioi3(True); (den_ho if VIEC=='ho' else den_)(c,L*.92)
    w=int(CO*NHANH); S.render.resolution_x=w; S.render.resolution_y=w; S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='8'; S.view_settings.view_transform='Standard' if VIEC=='ho' else 'Khronos PBR Neutral'
    if VIEC=='ho': S.view_settings.exposure=-.14
    S.cycles.samples=32 if NHANH>=1 else 16; S.cycles.max_bounces=4; S.cycles.adaptive_threshold=.03; S.cycles_curves.shape='RIBBONS'
    if os.environ.get('LUONG'): S.render.threads_mode='FIXED'; S.render.threads=int(os.environ['LUONG'])
    S.render.filepath=f'{RA_}/{VIEC}{i}.png'; bpy.ops.render.render(write_still=True)
    bpy.context.view_layer.update()
    def chieu(p): v=world_to_camera_view(S,cam,p); return (v.x,1-v.y)
    json.dump({'mat':[[*chieu(p),r/L] for p,r in MAT_],'mom':list(chieu(MOM[0]))},open(f'{RA_}/{VIEC}{i}.json','w'))
    print('XONG',VIEC,i,flush=True)
