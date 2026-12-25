# Hai dau rong, ho CU DONG cho ban va bang quang cao Rong Ho: ham ha dan, mom nhan, rau bom bay; mat phat sang thuan (khong con nguoi).
# Ho dung lai tu dau: khoi SDF + hang chuc nghin soi long that (hair curves), cam van den, mom va ruc trang.
# python longho_dong.py <thu muc tam> <rong|ho> [khung: 0,9 | het]     NHANH=.5 dung thu nho; LUONG=4 so luong CPU
# python longho_dong.py <thu muc tam> xuat    -> longho/lop/{rong,ho}dong.webp (4 cot x 2 hang), dau*.webp, mat*.webp, in toa do mat/mom
import os,sys,json
_D=os.path.dirname(os.path.abspath(__file__)); RA_=sys.argv[1]; VIEC=sys.argv[2]; KH=sys.argv[3] if len(sys.argv)>3 else 'het'
SO=8; COT=4; CO=440
L_=os.path.join(_D,'..','longho','lop')

def mat_sang(a,ds,ten):  # mat phat sang thuan: to chuyen mau loi trang -> vien mau tren dung vung mat (khong con nguoi)
    from PIL import Image
    import numpy as np
    p=np.array(a).astype(float); h,w=p.shape[:2]; yy,xx=np.mgrid[0:h,0:w]
    r_,g_,b_=p[...,0],p[...,1],p[...,2]
    mau_=(np.clip((b_-r_-40)/50,0,1) if ten=='ho' else np.zeros((h,w)))
    if ten!='ho': return a
    for ex,ey,er in ds:
        d=np.hypot(xx-ex*w,(yy-ey*h)*1.5)/(er*w)
        k=(mau_*(d<2.2))[...,None]
        c=np.array((245,255,255.))+(np.array((60,205,255.))-(245,255,255))*np.clip(d/.55,0,1)[...,None]+(np.array((8,70,200.))-(60,205,255))*np.clip((d-.55)/.6,0,1)[...,None]
        p[...,:3]=p[...,:3]*(1-k)+c*k
    return Image.fromarray(np.clip(p,0,255).astype(np.uint8),'RGBA')

def xuat():
    from PIL import Image, ImageDraw, ImageFilter
    import numpy as np
    toado={}
    for ten in ('rong','ho'):
        fr=[Image.open(f'{RA_}/{ten}{i}.png').convert('RGBA') for i in range(SO)]; w,h=fr[0].size
        fr=[mat_sang(a,json.load(open(f'{RA_}/{ten}{i}.json'))['mat'],ten) for i,a in enumerate(fr)]
        to=Image.new('RGBA',(w*COT,h*((SO+COT-1)//COT)))
        for i,a in enumerate(fr): to.paste(a,(i%COT*w,i//COT*h))
        to.save(os.path.join(L_,ten+'dong.webp'),quality=82,method=6)
        td=[json.load(open(f'{RA_}/{ten}{i}.json')) for i in range(SO)]; toado[ten]=td
        # anh tinh (o sanh, luc chua tai xong dai khung): khung gam vua, kem lop mat rieng chong khit
        k=5; fr[k].resize((440,440),Image.LANCZOS).save(os.path.join(L_,'dau'+ten+'.webp'),quality=86,method=6)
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
CAM_=np.array((.80,.235,.006)); NAU=np.array((.33,.065,.001)); TRANG=np.array((.82,.76,.66)); DENL=np.array((.006,.004,.004)); VANGK=np.array((.92,.43,.04))
def nh_(p,f,d=(0,0,0)): return np.array([noise.noise(Vector(v)*f+Vector(d)) for v in p.tolist()])
TAM_=np.array((.05,0,.02))
VAN=[ # van den: duong gay tren nua mat (x,y,z), nua be rong (radian nhin tu tam so)
 # tran: cac van ngang chu vuong dac trung va van doc giua
 ([(.56,.0,.52),(.50,.11,.56),(.44,.20,.55)],.034),([(.42,.0,.64),(.34,.15,.66),(.28,.30,.60)],.046),([(.24,.0,.72),(.14,.20,.72),(.08,.38,.62)],.052),([(.46,.015,.60),(.28,.02,.70),(.16,.03,.74)],.026),
 ([(.02,.0,.74),(-.16,.14,.72),(-.30,.26,.62)],.055),([(.10,.34,.68),(-.06,.46,.60),(-.2,.52,.48)],.05),
 ([(.60,.04,.45),(.58,.10,.47),(.55,.15,.46)],.024),([(.36,.16,.62),(.40,.26,.56),(.42,.34,.52)],.034),([(.10,.0,.76),(.04,.10,.76),(-.02,.16,.74)],.032),
 # may va thai duong
 ([(.50,.36,.50),(.34,.48,.50),(.14,.56,.46)],.04),
 # tu duoi mat keo ra sau ma
 ([(.60,.36,.16),(.40,.50,.18),(.16,.62,.24),(-.10,.66,.30)],.046),([(.46,.46,.03),(.24,.60,.02),(.02,.68,.06),(-.2,.70,.14)],.062),
 ([(.34,.50,-.13),(.12,.64,-.16),(-.08,.70,-.12),(-.28,.66,-.02)],.064),([(.22,.48,-.28),(.02,.60,-.34),(-.18,.66,-.30)],.056),([(.10,.42,-.44),(-.08,.52,-.52),(-.24,.56,-.50)],.05),
 ([(-.14,.56,.30),(-.34,.56,.14),(-.44,.50,-.06)],.07),([(-.20,.40,.56),(-.40,.40,.40),(-.52,.34,.20)],.065),([(-.36,.16,.60),(-.52,.18,.36),(-.56,.10,.12)],.06)]
def van_(p,n=None):
    q=np.stack([p[:,0],np.abs(p[:,1]),p[:,2]],1)-TAM_; q/=np.linalg.norm(q,axis=1)[:,None]+1e-6
    q=q+np.stack([nh_(p,5.5),nh_(p,5.5,(9,0,0)),nh_(p,5.5,(0,9,0))],1)*.07+np.stack([nh_(p,19),nh_(p,19,(9,0,0)),nh_(p,19,(0,9,0))],1)*.02
    r=np.zeros(len(p))
    for P_,w0 in VAN:
        Q=np.array([spl(P_,t) for t in np.linspace(0,1,13)])-TAM_; Q/=np.linalg.norm(Q,axis=1)[:,None]; d=np.full(len(p),9.); tt=np.zeros(len(p))
        for i,(a,b) in enumerate(zip(Q[:-1],Q[1:])):
            b=b-a; t=np.clip((q-a)@b/(b@b),0,1); dd=np.linalg.norm(q-a-t[:,None]*b,axis=1); m=dd<d; d=np.where(m,dd,d); tt=np.where(m,(i+t)/12,tt)
        wd=1.42*w0*np.clip(np.minimum(tt/.16+.25,(1-tt)/.55),.03,1)**.7; r=np.maximum(r,1-mem(d,wd*.72,wd*1.02))
    return r*(1-mem(p[:,0],.80,.90))
def quanh(p,c,r): # 1 ben trong elip (c,r) doi xung y, mem o bien
    q=np.stack([p[:,0],np.abs(p[:,1]),p[:,2]],1); d=np.linalg.norm((q-np.array(c))/np.array(r),axis=1); return 1-mem(d,.72,1.12)
def mau_ho(p,ham=False):
    x,y,z=p[:,0],np.abs(p[:,1]),p[:,2]; p2=p+np.stack([nh_(p,9),nh_(p,9,(3,0,0)),nh_(p,9,(0,3,0))],1)*.035
    c=np.tile(CAM_,(len(p),1))
    top=np.clip(mem(z,.25,.75),0,1)[:,None]; c=c*(1-top*.55)+NAU*top*.55
    song=(1-mem(y,.04,.16))*mem(x,.45,.6); c=c*(1-song[:,None]*.6)+NAU*song[:,None]*.6
    c=c*(1-mem(-z,-.05,.25)[:,None]*.25)+VANGK*mem(-z,-.05,.25)[:,None]*.25
    w=quanh(p2,(.82,.17,-.07),(.27,.23,.17))                       # hai dem rau
    w=np.maximum(w,quanh(p2,(.55,.27,.41),(.17,.15,.085)))         # dom trang tren mat
    w=np.maximum(w,quanh(p2,(.56,.29,.14),(.15,.13,.07)))          # duoi mat
    w=np.maximum(w,quanh(p2,(.28,.42,-.30),(.34,.24,.24)))         # ma duoi
    w=np.maximum(w,quanh(p2,(-.06,.56,-.34),(.34,.26,.30)))        # ruc ma
    w=np.maximum(w,quanh(p2,(-.04,.47,.79),(.09,.11,.13)))         # long trong tai
    if ham: w=np.maximum(w,1-mem(z+.0*x,-.30,-.20)*(1-mem(x,.0,.2)))
    c=c*(1-w[:,None])+TRANG*w[:,None]
    so=van_(p2); c=c*(1-so[:,None])+DENL*so[:,None]
    lung=mem(np.linalg.norm((np.stack([x,y,z],1)-np.array((-.22,.45,.81)))/np.array((.13,.17,.18)),axis=1),1.15,.9)*(1-mem(x,-.14,-.06))  # lung tai den
    c=c*(1-lung[:,None])+DENL*lung[:,None]
    vien=quanh(p,(.575,.262,.285),(.115,.135,.082)); c=c*(1-vien[:,None])+DENL*vien[:,None]  # vien mat den
    le=np.exp(-((z-(.20-(x-.56)*.55))/.028)**2)*mem(x,.52,.6)*(1-mem(x,.80,.86))*np.exp(-((y-.17)/.04)**2); c=c*(1-le[:,None])+DENL*le[:,None]  # vet le duoi mat
    if not ham:
        for i in range(4):    # cham goc rau tren dem
            for j in range(4):
                d=np.sqrt((x-(.99-.062*j-.008*i))**2+(z-(.035-.048*i+.006*j))**2); m=(1-mem(d,.010,.019))*mem(y,.07,.1); c=c*(1-m[:,None])+DENL*m[:,None]
    moi=quanh(p,(1.04,0,.10),(.12,.16,.10)); c=c*(1-moi[:,None])+TRANG*moi[:,None]*.6+CAM_*moi[:,None]*.4
    return np.clip(c,0,1)
def dai_long(p):
    x,y,z=p[:,0],np.abs(p[:,1]),p[:,2]
    L=np.full(len(p),.060)
    L*=1-.62*mem(x,.45,.8)                                                                  # mat ngan
    L+=.20*(1-mem(x,-.05,.34))*(1-mem(z,-.05,.30))*mem(y,.25,.45)                          # ruc ma dai
    L+=.07*(1-mem(x,-.3,.0))                                                                # gay
    L+=.06*(1-mem(z,-.62,-.42))*(1-mem(x,.6,.8))                                           # rau cam
    L*=1-.72*quanh(p,(.575,.262,.29),(.17,.19,.13))
    return L
def long_that(o,n,ham,goc_mom,ten='long',hat=1):  # moc long tren luoi o (he mo hinh), tra ve (P,R,C)
    me=o.data; me.calc_loop_triangles(); V=toa(o).astype(float); T=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',T); T=T.reshape(-1,3)
    a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]]; fn=np.cross(b-a,c-a); S_=np.linalg.norm(fn,axis=1); g=np.random.default_rng(hat); i=g.choice(len(T),n,p=S_/S_.sum()); u=np.sqrt(g.random(n))[:,None]; v=g.random(n)[:,None]
    p=a[i]*(1-u)+b[i]*u*(1-v)+c[i]*u*v
    VN=np.zeros_like(V)
    for k in range(3): np.add.at(VN,T[:,k],fn)
    VN/=np.linalg.norm(VN,axis=1)[:,None]+1e-9
    if (VN*(V-V.mean(0))).sum()<0: VN=-VN
    nr=VN[T[i,0]]*(1-u)+VN[T[i,1]]*u*(1-v)+VN[T[i,2]]*u*v; nr/=np.linalg.norm(nr,axis=1)[:,None]+1e-9
    C_=mau_ho(p,ham); Ld=dai_long(p)*(.7+.6*g.random(n))
    # huong long: tu mui toa ra sau, ma ruc xoe ra va ru xuong
    fl=p-np.array(goc_mom); fl/=np.linalg.norm(fl,axis=1)[:,None]+1e-9
    ruc=((1-mem(p[:,0],-.05,.34))*mem(np.abs(p[:,1]),.2,.45)*(1-mem(p[:,2],.0,.35)))[:,None]
    fl=fl+ruc*np.stack([-.5*np.ones(n),np.sign(p[:,1])*.55,-.45*np.ones(n)],1)
    tg=fl-nr*(fl*nr).sum(1)[:,None]; tg/=np.linalg.norm(tg,axis=1)[:,None]+1e-9
    tg+=np.stack([nh_(p,13),nh_(p,13,(5,0,0)),nh_(p,13,(0,5,0))],1)*.55; tg/=np.linalg.norm(tg,axis=1)[:,None]
    lift=(.32+.2*g.random(n))[:,None]
    d=tg+nr*lift; d/=np.linalg.norm(d,axis=1)[:,None]
    ru=np.array((0,0,-1.))*(Ld*.35)[:,None]
    P=np.stack([p-nr*.004, p+d*(Ld*.38)[:,None], p+d*(Ld*.72)[:,None]+tg*(Ld*.06)[:,None]+ru*.35, p+d*(Ld*.93)[:,None]+tg*(Ld*.14)[:,None]+ru],1)
    r0=(.0021+.0016*np.clip(Ld/.2,0,1))[:,None]; R=r0*np.array((1.,.8,.5,.06))[None,:]
    C_=np.clip(C_*(.72+.56*g.random(n))[:,None],0,1)
    return P,R,C_
def soi(ten,P,R,C_,M,rough=.42):
    n,k=P.shape[:2]; h=bpy.data.hair_curves.new(ten); h.add_curves([k]*n); W=P.reshape(-1,3)@np.array(M.to_3x3()).T+np.array(M.translation)
    h.attributes['position'].data.foreach_set('vector',W.astype(np.float32).ravel())
    ra_=h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT'); ra_.data.foreach_set('value',R.astype(np.float32).ravel())
    at=h.attributes.new('mau','FLOAT_COLOR','CURVE'); at.data.foreach_set('color',np.concatenate([C_,np.ones((n,1))],1).astype(np.float32).ravel())
    m=bpy.data.materials.new('m'+ten); m.use_nodes=True; nt=m.node_tree; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'); a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='mau'; nt.links.new(a.outputs['Color'],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=.22
    nt.links.new(a.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.07
    h.materials.append(m); o=bpy.data.objects.new(ten,h); C.objects.link(o); return o
def da_ho():
    m=bpy.data.materials.new('daho'); m.use_nodes=True; nt=m.node_tree; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'); a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='mau'; nt.links.new(a.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.6; b.inputs['Specular IOR Level'].default_value=.2; return m
def ho_(t):
    G=Nan((-.8,-.005,-.95),(1.25,.95,1.1),.0085)
    # so, tran det, go ma, ruc
    G.el((-.10,0,.20),(.56,.54,.52)); G.el((.20,0,.38),(.36,.36,.25),k=.12); G.el((.18,.36,.0),(.32,.27,.28),k=.13); G.el((-.14,.36,-.20),(.30,.32,.40),k=.14)
    # co, ngan
    G.el((-.40,0,-.10),(.34,.42,.46),k=.2)
    # song mui rong
    G.ong([(.34,0,.44),(.62,0,.29+.015*t),(.93,0,.16+.035*t)],[.165,.135,.12],k=.07); G.ong([(.40,.09,.40),(.66,.105,.24),(.90,.10,.12+.02*t)],[.10,.095,.085],k=.06)
    # dem rau (nhech len khi gam)
    lip=.075*t
    G.el((.82,.165,-.055+lip),(.235,.19,.165),(0,.10,0),k=.055); G.el((.99,.085,-.045+lip),(.11,.115,.12),k=.045)
    G.ong([(.80,.26,-.05+lip),(.56,.34,-.08+lip*.6),(.30,.40,-.14)],[.115,.09,.06],k=.07)
    # hoc mat, go may (sup xuong khi gam), mi duoi
    G.el((.585,.262,.285),(.115,.135,.080),(.30,0,-.45),k=.028,tru=True)
    br=.020+.040*t
    G.ong([(.73,.085,.385-br),(.645,.205,.405-br*.6),(.53,.35,.445),(.34,.47,.45)],[.05,.078,.07,.03],k=.028)
    G.ong([(.66,.13,.19),(.60,.27,.165),(.47,.38,.21)],[.03,.046,.03],k=.035)
    for i in range(3): x=.72+.07*i; G.ong([(x-.02,.0,.36-.05*i+.03*t),(x+.01,.11,.31-.05*i+.04*t),(x,.18,.22-.05*i+.03*t)],[.008,.017*(.35+t),.006],k=.014)  # nep nhan mui
    # tai tron
    bat=t*.14
    G.el((-.13-bat,.44,.72-bat*.4),(.095,.175,.205),(-.42-bat,0,-.30),k=.06); G.el((-.035-bat,.452,.735-bat*.4),(.075,.11,.135),(-.42-bat,0,-.30),k=.02,tru=True)
    # vom mieng: khoet duoi mom
    G.el((.62,0,-.34),(.50,.245,.155),(0,.06,0),k=.04,tru=True)
    G.el((1.085,0,.085+lip*.5),(.055,.085,.05),k=.02,tru=True)
    def cham(p,n,va): return .006*nh_(p,9)+.0025*nh_(p,31)
    def mau(p,n,va):
        c=mau_ho(p)
        ham_=((p[:,2]<-.10+lip*.5)&(n[:,2]<-.25)&(p[:,0]>.2)&(np.abs(p[:,1])<.30))[:,None]
        c=np.where(ham_,np.array((.11,.006,.010)),c)
        return np.concatenate([c,np.zeros((len(p),1))],1)
    dv=da_ho(); o=G.luoi('ho',dv,cham,mau)
    # ---- ham duoi (quay quanh ban le) ----
    H=Nan((-.45,-.005,-.85),(1.15,.55,-.05),.0085)
    H.el((.62,0,-.375),(.27,.19,.095),k=.06); H.el((.38,0,-.415),(.36,.27,.12),k=.09); H.el((.04,0,-.38),(.30,.36,.17),k=.12)
    H.ong([(-.05,.33,-.22),(.20,.31,-.37),(.55,.19,-.37),(.78,.09,-.35)],[.11,.10,.08,.065],k=.06)
    H.el((.55,0,-.25),(.40,.165,.085),(0,.03,0),k=.025,tru=True)
    def mau2(p,n,va):
        c=mau_ho(p,True); c=np.where(((p[:,0]<.45)&(p[:,2]<-.3))[:,None],c,c)
        trong=((n[:,2]>.35)&(p[:,2]>-.42)&(p[:,0]>.15)&(np.abs(p[:,1])<.24))[:,None]; c=np.where(trong,np.array((.11,.006,.010)),c)
        return np.concatenate([c,np.zeros((len(p),1))],1)
    oh=H.luoi('ham',dv,cham,mau2)
    goc=(1.08,0,.10)
    P,R,C_=long_that(o,130000,False,goc,hat=1)
    n_=P[:,0]; m=~(((n_[:,2]<-.09+lip*.5)&(n_[:,0]>.22)&(np.abs(n_[:,1])<.27))|((n_[:,0]>1.0)&(n_[:,2]>.04))|(quanh(n_,(.585,.262,.285),(.10,.12,.066))>.5)); P,R,C_=P[m],R[m],C_[m]
    Ph,Rh,Ch=long_that(oh,32000,True,goc,hat=2)
    n_=Ph[:,0]; m=~((n_[:,2]>-.40)&(n_[:,0]>.12)&(np.abs(n_[:,1])<.25)); Ph,Rh,Ch=Ph[m],Rh[m],Ch[m]
    # ---- mieng, rang, luoi, mui ----
    ng=mat('ngaho',(.86,.75,.52),0,.22,Coat_Weight=1)[0]; loi=mat('loi',(.20,.012,.02),0,.3,Coat_Weight=.6)[0]; luoi_=mat('luoiho',(.50,.045,.07),0,.42,Coat_Weight=.4,Subsurface_Weight=.2,Subsurface_Scale=.04)[0]
    moi_=mat('moiho',(.010,.005,.005),0,.3,Coat_Weight=.7)[0]; hong=mat('hongho',(.022,.001,.003),0,.6)[0]
    do_=[]
    def ham_o(x): do_.append(x); return x
    ball(.22,(.16,0,-.26),hong,'hong',sc=(.75,1.15,1.0))
    ball(.2,(.30,0,-.33),hong,'ham_hong',sc=(1.1,1.0,.55))
    luaa('ham_luoi',[(.14,0,-.33),(.40,0,-.30),(.64,0,-.33),(.80,0,-.31+.02*t)],.115,luoi_,.34,2,(0,1,0),mui=.55)
    for s in(-1,1):
        ong('moi',[(1.04,s*.012,-.115+lip),(.97,s*.13,-.155+lip),(.82,s*.245,-.17+lip*.9),(.60,s*.31,-.17+lip*.6),(.38,s*.34,-.19+lip*.3),(.20,s*.34,-.25)],[.017,.026,.028,.028,.028,.02],moi_,12)
        ong('loi',[(.96,s*.03,-.14+lip),(.88,s*.16,-.165+lip),(.68,s*.23,-.185+lip*.7),(.42,s*.26,-.21+lip*.3)],[.03,.032,.032,.025],loi,10)
        ong('nanh',[(.875,s*.160,-.12+lip),(.925,s*.172,-.27+lip),(.905,s*.165,-.37+lip*.7),(.855,s*.154,-.455+lip*.6)],[.060,.050,.030,.002],ng,18)
        for i,(y,l) in enumerate(((.022,.055),(.064,.06),(.107,.072))):
            ong('rang',[(.99-.012*i,s*y,-.13+lip),(1.0-.012*i,s*y,-.17+lip),(.985-.012*i,s*y,-.13-l+lip)],[.019,.018,.005],ng,10)
            ong('ham_rang',[(.865-.008*i,s*y*.82,-.345),(.878-.008*i,s*y*.82,-.31),(.872-.008*i,s*y*.82,-.285+.004*i)],[.016,.014,.004],ng,10)
        for i,(x,l) in enumerate(((.66,.085),(.54,.14),(.42,.10))): ong('rang',[(x,s*(.222+.022*i),-.17+lip*.6),(x+.008,s*(.222+.022*i),-.17-l*.6+lip*.5),(x-.012,s*(.215+.022*i),-.17-l+lip*.5)],[.036,.028,.003],ng,10)
        ong('ham_nanh',[(.775,s*.118,-.37),(.815,s*.128,-.24),(.800,s*.128,-.14),(.765,s*.124,-.085)],[.047,.038,.022,.002],ng,16)
        for i,(x,l) in enumerate(((.60,.075),(.49,.10),(.38,.085))): ong('ham_rang',[(x,s*(.17+.025*i),-.36),(x+.012,s*(.17+.025*i),-.36+l*.6),(x-.006,s*(.165+.025*i),-.36+l)],[.030,.022,.003],ng,10)
        ong('ham_moi',[(.875,s*.015,-.33),(.83,s*.12,-.325),(.62,s*.215,-.315),(.38,s*.285,-.30),(.18,s*.33,-.265)],[.020,.024,.022,.02,.018],moi_,12)
        # mat: chi anh sang, hinh hanh nhan xech, khong con nguoi
        for rr,day,col,e in((1.0,.0,(.0,.07,.55),1.0),(.74,.016,(.0,.42,1.),1.3),(.46,.031,(.45,.95,1.),3.0),(.22,.042,(1.,1.,1.),7.0)):
            q=Vector((.88,s*.47,.02)).normalized(); o_=ball(.082*rr,tuple(Vector((.548,s*.250,.287))+q*day),sang_(f'mh{s}{rr}',col,e),'matsang',sc=(1.0,1.30,.66))
            o_.rotation_euler=(s*.46,0,s*.49)
        ong('mi',[(.69,s*.135,.305-br),(.655,s*.215,.355-br*.7),(.575,s*.32,.362),(.49,s*.39,.352)],[.012,.026,.022,.004],moi_,10)
        ong('mi2',[(.69,s*.135,.29-br*.5),(.62,s*.25,.228),(.52,s*.355,.262),(.45,s*.42,.33)],[.006,.012,.012,.003],moi_,8)
    ong('hammoi',[(.875,0,-.33),(.88,0,-.33)],[.02,.02],moi_,8)
    # mui da bong
    mui_=mat('muiho',(.10,.020,.022),0,.34,Coat_Weight=.5)[0]
    N_=Nan((.9,-.005,-.06),(1.22,.2,.28),.0055)
    N_.el((1.045,0,.125+lip*.4),(.072,.115,.064),(0,.25,0),k=.02); N_.el((1.068,0,.065+lip*.4),(.048,.045,.06),k=.03); N_.el((1.108,.068,.108+lip*.4),(.04,.03,.022),(0,0,.55),k=.012,tru=True)
    N_.ong([(1.11,0,.06+lip*.4),(1.12,0,.0+lip*.4)],[.006,.006],k=.008,tru=True)
    N_.luoi('mui',mui_)
    ong('nhantrung',[(1.075,0,.04+lip*.5),(1.09,0,-.04+lip),(1.045,0,-.12+lip)],[.012,.012,.012],moi_,8)
    # rau mep
    rau=[]; g=np.random.default_rng(9)
    for s in(-1,1):
        for i in range(4):
            for j in range(3):
                p0=np.array((.985-.07*j,s*(.17+.055*j),.02-.047*i+lip)); a=.12-.11*i+.05*(j%2)+.12*t
                L=.50+.22*g.random()+.08*j
                p1=p0+np.array((.02,s*L*.45,L*(.10+a*.4))); p2=p0+np.array((-.14,s*L*.80,L*(a*.5)-.05)); p3=p0+np.array((-.34,s*L*.98,L*(a*.3)-.22-.03*i))
                q=np.array([(1-u)**3*p0+3*(1-u)**2*u*p1+3*(1-u)*u*u*p2+u**3*p3 for u in np.linspace(0,1,10)]); rau.append(q)
        for i in range(6):
            p0=np.array((.66-.02*i,s*(.16+.04*i),.43+.004*i)); d=np.array((.05-.04*i,s*(.10+.04*i),.20-.01*i)); q=np.array([p0+d*u+np.array((-.10,0,-.07))*u*u for u in np.linspace(0,1,10)]); rau.append(q)
    rau=np.array(rau); Rr=np.linspace(.0052,.0003,10)[None,:]*np.ones((len(rau),1))
    # ---- quay ham, dua ve may anh ----
    goc_h=Vector((-.02,0,-.24)); ang=math.radians(1+31*t)
    J=Matrix.Translation(goc_h)@Matrix.Rotation(ang,4,'Y')@Matrix.Translation(-goc_h)
    M=Matrix.Rotation(math.radians(-90-25),4,'Z')@Matrix.Rotation(math.radians(-5+9*t),4,'Y')
    bpy.context.view_layer.update()
    for x in list(C.objects):
        if x.type!='MESH': continue
        x.data.transform(x.matrix_world); x.matrix_world=Matrix()
        if x.name.startswith('ham'): x.data.transform(J)
        x.data.transform(M)
    Ph=Ph@np.array(J.to_3x3()).T+np.array(J.translation)
    soi('long',P,R,C_,M); soi('longham',Ph,Rh,Ch,M)
    soi('rau',rau,Rr,np.tile((.85,.83,.78),(len(rau),1)),M,.25)
    MAT_[:]=[(M@Vector((.62,s*.27,.29)),.085) for s in(-1,1)]
    MOM[0]=M@(J@Vector((.80,0,-.30)))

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
if os.path.exists(bf): B=np.array(json.load(open(bf)))
else:
    dung_khung(VIEC,0); b0=dat_khung(VIEC,0); dung_khung(VIEC,SO-1); b1=dat_khung(VIEC,0)
    B=np.array((min(b0[0],b1[0]),max(b0[1],b1[1]),min(b0[2],b1[2]),max(b0[3],b1[3]))); json.dump(B.tolist(),open(bf,'w'))
for i in (range(SO) if KH=='het' else [int(v) for v in KH.split(',')]):
    dung_khung(VIEC,i); c,L=may_anh(B)
    the_gioi3(True); den_(c,L*.92)
    w=int(CO*NHANH); S.render.resolution_x=w; S.render.resolution_y=w; S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='8'; S.view_settings.view_transform='Khronos PBR Neutral'
    S.cycles.samples=32 if NHANH>=1 else 16; S.cycles.max_bounces=4; S.cycles.adaptive_threshold=.03; S.cycles_curves.shape='RIBBONS'
    if os.environ.get('LUONG'): S.render.threads_mode='FIXED'; S.render.threads=int(os.environ['LUONG'])
    S.render.filepath=f'{RA_}/{VIEC}{i}.png'; bpy.ops.render.render(write_still=True)
    bpy.context.view_layer.update()
    def chieu(p): v=world_to_camera_view(S,cam,p); return (v.x,1-v.y)
    json.dump({'mat':[[*chieu(p),r/L] for p,r in MAT_],'mom':list(chieu(MOM[0]))},open(f'{RA_}/{VIEC}{i}.json','w'))
    print('XONG',VIEC,i,flush=True)
