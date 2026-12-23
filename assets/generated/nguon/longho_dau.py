# Hai phu dieu dau thu cho ban Rong Ho: rong vang ngoc (dung lai c_rong da duyet) va ho bac soc den men, cung den, cung chat.
# python longho_dau.py <thu muc ra> <rong,ho,rongmat,homat | het>     NHANH=.5 dung thu nho; LUONG=8 gioi han so luong CPU.
# rongmat, homat: chi anh sang cua mat (nen den), cung khung voi rong/ho, dat chong len bang mix-blend-mode:screen de mat bung sang.
import os,sys
_D=os.path.dirname(os.path.abspath(__file__)); CAN_=sys.argv[2]; sys.argv[2]=''
exec(open(_D+'/rongbien.py',encoding='utf8').read().split('\nNEN={}')[0])
def xoay_het(yaw,ngua=0):  # hinh dung huong +x: quay mat ve may anh roi quay ngang (do), ngua len (do)
    bpy.context.view_layer.update(); M=Matrix.Rotation(math.radians(-90+yaw),4,'Z')@Matrix.Rotation(math.radians(-ngua),4,'Y')
    for x in list(C.objects):
        if x.type=='MESH': x.data.transform(x.matrix_world); x.matrix_world=Matrix(); x.data.transform(M)
BAC=np.array((.80,.83,.88)); MUN=np.array((.020,.022,.028))
def nh(p,f,d=(0,0,0)): return np.array([noise.noise(Vector(v)*f+Vector(d)) for v in p.tolist()])
# net soc tren mat: (duong gay (x,y,z) nua mat, nua be rong tinh bang radian). Do theo goc nhin tu tam so TAM nen net luon nam tren mat khoi
TAM=np.array((.05,0,.10))
SOC=[([(.42,0,.62),(.22,0,.80),(-.10,0,.86)],.052),
 ([(.50,.03,.56),(.45,.16,.62),(.36,.30,.66)],.058),([(.34,.03,.70),(.29,.18,.74),(.17,.36,.70)],.064),([(.14,.03,.80),(.08,.22,.80),(-.06,.40,.72)],.066),
 ([(.50,.42,.44),(.36,.52,.50),(.18,.58,.52)],.050),
 ([(.50,.46,.20),(.26,.60,.27),(-.06,.64,.34)],.066),([(.46,.50,.03),(.20,.66,.05),(-.10,.70,.10)],.076),([(.44,.50,-.14),(.16,.66,-.16),(-.12,.70,-.14)],.074),([(.30,.50,-.32),(.06,.60,-.40),(-.14,.62,-.40)],.066),
 ([(.40,.52,.33),(.22,.60,.38),(.0,.62,.44)],.036),([(.40,.54,-.05),(.22,.64,-.06),(.02,.68,-.03)],.034),([(.36,.53,-.24),(.16,.62,-.28),(-.06,.66,-.27)],.036),
 ([(.62,.30,.13),(.50,.41,.12),(.38,.50,.14)],.030)]
def soc_ho(p):
    q=np.stack([p[:,0],np.abs(p[:,1]),p[:,2]],1)-TAM; q/=np.linalg.norm(q,axis=1)[:,None]+1e-6; w=np.stack([nh(p,4.5),nh(p,4.5,(9,0,0)),nh(p,4.5,(0,9,0))],1)*.085+np.stack([nh(p,17),nh(p,17,(9,0,0)),nh(p,17,(0,9,0))],1)*.022; q=q+w; r=np.zeros(len(p))
    for P_,w0 in SOC:
        Q=np.array([spl(P_,t) for t in np.linspace(0,1,13)])-TAM; Q/=np.linalg.norm(Q,axis=1)[:,None]; d=np.full(len(p),9.); tt=np.zeros(len(p))
        for i,(a,b) in enumerate(zip(Q[:-1],Q[1:])):
            b=b-a; t=np.clip((q-a)@b/(b@b),0,1); dd=np.linalg.norm(q-a-t[:,None]*b,axis=1); m=dd<d; d=np.where(m,dd,d); tt=np.where(m,(i+t)/12,tt)
        wd=1.3*w0*np.clip(np.minimum(tt/.12,(1-tt)/.5),.03,1)**.6; r=np.maximum(r,1-mem(d,wd*.80,wd))
    return r
def dau_ho():
    G=Nan((-.85,-.005,-1.15),(1.2,.95,1.15),.0072)
    # so dai, tran det, go luong quyen
    G.el((-.12,0,.24),(.58,.52,.56)); G.el((.22,0,.40),(.34,.36,.26),k=.12); G.el((.16,.36,.02),(.32,.26,.30),k=.12); G.el((-.15,.34,-.18),(.34,.32,.42),k=.12)
    # song mui rong va dai, doc xuong
    G.ong([(.36,0,.50),(.62,0,.36),(.92,0,.22)],[.15,.135,.115],k=.07); G.ong([(.40,.07,.47),(.66,.09,.32),(.92,.08,.18)],[.08,.085,.075],k=.05)
    # mep tren phong, vat len khi gam
    G.el((.84,.155,.02),(.235,.165,.165),(0,.12,0),k=.06); G.el((.98,.08,.0),(.12,.11,.13),k=.05); G.ong([(.80,.24,.02),(.58,.33,-.02),(.38,.38,-.10)],[.11,.08,.05],k=.06)
    # go may nang, cup vao giua
    G.el((.555,.265,.325),(.12,.115,.072),(.36,0,-.5),k=.03,tru=True)                                       # hoc mat
    G.ong([(.70,.075,.345),(.625,.20,.400),(.515,.345,.490),(.30,.48,.54)],[.045,.078,.078,.025],k=.022)
    G.ong([(.66,.14,.24),(.60,.27,.215),(.47,.38,.26)],[.03,.045,.03],k=.03)                                  # mi duoi
    for i in range(4): x=.70+.062*i; G.ong([(x-.02,.03,.415-.045*i),(x+.015,.11,.355-.05*i),(x+.02,.185,.25-.05*i)],[.012,.02,.008],k=.012)  # nep nhan mui
    for i in range(3): G.ong([(.70-.05*i,.02,.445+.03*i),(.70-.05*i,.055,.47+.035*i),(.66-.05*i,.085,.50+.04*i)],[.010,.014,.006],k=.012,tru=True)
    # mui: guong mui tam giac, hai lo
    G.el((1.045,0,.125),(.075,.125,.065),(0,.25,0),k=.03,vang=True); G.el((1.065,0,.06),(.05,.06,.06),k=.025,vang=True); G.el((1.095,.07,.10),(.045,.034,.026),(0,0,.5),k=.012,tru=True)
    G.ong([(1.10,0,.05),(1.10,0,-.03),(1.05,0,-.12)],[.012,.014,.014],k=.01,tru=True)                         # ranh nhan trung
    # hoc mieng va ham duoi ha rong
    G.el((.66,0,-.34),(.46,.25,.25),(0,.42,0),k=.05,tru=True)
    G.ong([(-.02,.36,-.30),(.18,.31,-.62),(.46,.20,-.80),(.66,.10,-.84)],[.16,.115,.095,.09],k=.06); G.el((.60,0,-.86),(.17,.15,.10),k=.06); G.el((.30,0,-.86),(.30,.22,.08),k=.05)
    G.el((.52,0,-.70),(.30,.135,.085),(0,.12,0),k=.03,tru=True)
    # tai tron nho, ap ra sau
    G.el((-.14,.45,.80),(.10,.185,.20),(-.55,.0,-.35),k=.05); G.el((-.045,.465,.82),(.07,.115,.13),(-.55,0,-.35),k=.025,tru=True)
    mem_={}
    def lop(p):
        if 'k' in mem_ and len(mem_['k'])==len(p): return mem_['k']
        x,y,z=p[:,0],p[:,1],p[:,2]; ay=np.abs(y); s=np.sqrt((x-1.02)**2+(ay*.85)**2+((z-.12)*.9)**2); th=np.arctan2(z-.10,ay+.02)
        lo=nh(p,2.2); u=s*3.1+lo*.4; v=th*8.5+lo*.35+.9*nh(p,1.1,(4,4,4))
        # chum long xep lop: moi chum nhon ve sau, ben trong co soi
        r=np.floor(v*2.2); a=u+(r%2)*.5+np.modf(np.abs(np.sin(r*311.7))*43758.5)[0]*.5; fa=a-np.floor(a); fb=v*2.2-r-.5; chum=np.clip(1-np.abs(fb)*2/(1.02-.75*fa**1.6),0,1)**.55*(1-.55*fa)
        soi=.5+.5*np.sin(v*30+2*np.sin(u*1.6)+lo*3); vung=mem(s,.34,.62)*mem(ay+np.maximum(z-.35,0)*.6-np.maximum(x-.4,0)*.5,.02,.22)*(1-.85*(1-mem(np.linalg.norm(np.stack([x,ay,z],1)-np.array((-.09,.46,.85)),axis=1),.17,.25)))*(1-.75*mem(x,.30,.42)*mem(-z,.55,.66))
        tr=((z<-.16)&(x>.22)&(ay<.235)&(z>-.82)&(n_['n'][:,0]*0+1>0)); so=soc_ho(p); mem_['k']=(chum,soi,vung,so,s,tr); return mem_['k']
    n_={'n':None}
    def mau(p,n,va):
        n_['n']=n; ch,soi,vung,so,s,_=lop(p); x,y,z=p[:,0],p[:,1],p[:,2]; ay=np.abs(y)
        c=BAC*(.62+.38*(1-vung)+vung*(.26*ch+.14*soi))[:,None]; kim=np.ones(len(p))
        to=nh(p,3.)[:,None]*.10; c=c*(1+to)
        mui=mem(va,.012,.0); c=c*(1-mui[:,None])+np.array((.022,.005,.006))*mui[:,None]; kim=kim*(1-mui)
        c=c*(1-so[:,None])+MUN*so[:,None]; kim=np.maximum(kim,mem(so,.2,.6))  # men den lam bang kim loai den: khong hat sang xam
        # trong mieng: huong phap tuyen quay vao tam hoc
        tam=np.stack([.60-x,-y,-.45-z],1); tam/=np.linalg.norm(tam,axis=1)[:,None]+1e-6; trong=mem((n*tam).sum(1),.15,.5)*(x>.10)*(x<.93)*(ay<.27)*(z<-.10)*(z>-.80); trong=trong*(1-mem(ay,.22,.27))
        c=c*(1-trong[:,None])+np.array((.13,.006,.008))*trong[:,None]; kim=kim*(1-trong)
        tai=mem(np.linalg.norm((np.stack([x,ay,z],1)-np.array((-.02,.47,.83)))/np.array((.11,.105,.12)),axis=1),1.0,.8)*(n[:,0]>.1); c=c*(1-.8*tai[:,None])+np.array((.02,.02,.03))*.8*tai[:,None]
        return np.concatenate([c,kim[:,None]],1)
    def cham(p,n,va):
        ch,soi,vung,so,s,_=lop(p); x,ay,z=p[:,0],np.abs(p[:,1]),p[:,2]; kh=1-mem(va,.03,.0)
        r=vung*(.016*ch+.0036*soi)*kh+(1-vung)*.0018*soi*kh*mem(s,.12,.3); r=r*(1-.85*so)-.010*so+.004*nh(p,26)*mem(va,.03,.0)
        for i in range(3):   # hang chan rau tren mep
            for j in range(4): r=r-.012*np.exp(-(((x-(.98-.075*j))/.014)**2+((z-(.055-.05*i+.012*j))/.014)**2))*(ay>.08)
        return r
    da=vl('bacho',rough=.33,sau=.075,mu=2.,gi=(.010,.011,.016),canh_=.0,thuoc=True); b=next(q for q in da.node_tree.nodes if q.type=='BSDF_PRINCIPLED'); b.inputs['Coat Weight'].default_value=.08; b.inputs["Coat Roughness"].default_value=.08
    G.luoi('ho',da,cham,mau)
    ng=nga(); den_m=mat('menden',(.008,.009,.012),.0,.16,Coat_Weight=1)[0]; bac=kl('bacb',BAC*.92,.24,gi=(.012,.013,.02),sau=.07,mu=1.9,canh_=0.); bacden=kl('bacden',(.10,.11,.13),.26,gi=(.002,.002,.004),canh_=0.); vg=kl('vangb',VG,.2)
    luoi_=mat('luoiho',(.42,.02,.025),0,.28,Coat_Weight=.8,Subsurface_Weight=.15,Subsurface_Scale=.04)[0]
    luaa('luoi',[(.12,0,-.55),(.38,0,-.58),(.62,0,-.62),(.80,0,-.72),(.84,0,-.80)],.15,luoi_,.30,2,(0,1,0),mui=.5)
    ball(.2,(.18,0,-.36),mat('hongden',(.018,.001,.002),0,.6)[0],'hong',sc=(.7,1.1,1.15))
    for s in(-1,1):
        # moi den vien quanh mieng
        ong('moi',[(1.03,s*.015,-.13),(.98,s*.12,-.155),(.84,s*.225,-.155),(.62,s*.29,-.14),(.40,s*.33,-.24),(.24,s*.33,-.46),(.32,s*.27,-.64),(.52,s*.185,-.745),(.68,s*.09,-.765),(.71,0,-.765)],[.018,.026,.03,.03,.035,.04,.03,.026,.024,.022],den_m,12)
        # rang: nanh dai cong, cua nho, ham
        ong('nanh',[(.90,s*.150,-.10),(.945,s*.160,-.27),(.915,s*.155,-.42),(.865,s*.148,-.53)],[.062,.052,.032,.003],ng,18)
        ong('nanh',[(.635,s*.125,-.77),(.70,s*.135,-.62),(.685,s*.13,-.49),(.655,s*.125,-.42)],[.050,.040,.022,.003],ng,16)
        for i,(y,l) in enumerate(((.022,.07),(.062,.075),(.100,.085))): ong('rang',[(.985-.012*i,s*y,-.13),(1.0-.012*i,s*y,-.17),(.985-.012*i,s*y,-.13-l)],[.022,.020,.006],ng,10); ong('rang',[(.70-.008*i,s*y*.85,-.77),(.715-.008*i,s*y*.85,-.73),(.71-.008*i,s*y*.85,-.70)],[.018,.016,.005],ng,10)
        for i,(x,l) in enumerate(((.74,.10),(.62,.15),(.49,.12))): ong('rang',[(x,s*(.205+.035*i),-.13-.015*i),(x+.01,s*(.205+.035*i),-.13-.015*i-l*.6),(x-.01,s*(.20+.035*i),-.13-.015*i-l)],[.040,.032,.004],ng,10)
        for i,(x,z,l) in enumerate(((.50,-.74,.09),(.40,-.70,.13),(.31,-.62,.11))): ong('rang',[(x,s*(.175+.035*i),z),(x+.02,s*(.175+.035*i),z+l*.6),(x,s*(.17+.035*i),z+l)],[.034,.026,.004],ng,10)
        for i in range(8): t=i/7; q=Vector(spl([(.62,.12,-.90),(.46,.24,-.88),(.22,.36,-.70),(.06,.44,-.44)],t)); q.y*=s; luaa('longham',[q+Vector((.03,-s*.02,.05)),q+Vector((-.05,s*.05,-.05)),q+Vector((-.17,s*(.07+.05*t),-.10+.02*(i%2))),q+Vector((-.27,s*(.08+.08*t),-.09))],.062+.02*t,bacden if i%4==2 else bac,.45,6,(1,0,0),N=28)
        # mat nho sau, lanh
        mat_that((.560,s*.258,.305),(.90,s*.40,.0),.080,('#e8fbff','#38b8ff','#06305c'),1.,.36,2.2,ten='mt%d'%s,vanh=mat('vm%d'%s,(.006,.006,.008),0,.25,Coat_Weight=1)[0])
        ong('kemat',[(.70,s*.115,.235),(.655,s*.185,.262),(.60,s*.29,.245),(.49,s*.39,.30),(.38,s*.455,.37)],[.010,.018,.018,.016,.003],den_m,10)
        # long ma: ba lop chum lon, vuot ra sau
        random.seed(5)
        for lp,(n,x0,dl,wd) in enumerate(((11,-.34,.66,.135),(10,-.16,.52,.120),(9,.02,.36,.095))):
            for i in range(n):
                a=math.radians(58-150*i/(n-1)+R(-4,4)); ca,sa=math.cos(a),math.sin(a); L_=dl*(1+.22*math.sin(i*2.3+lp))*(1.12 if a<-.6 else 1); r0=.56-.03*lp; o=Vector((0,s*ca,sa)); g=Vector((x0,s*r0*ca*1.02,-.02+r0*sa*1.05)); c=.07*(-1)**i
                m=bacden if (i+lp)%3==1 else bac; luaa('longma',[g,g+o*L_*.34+Vector((-.10,0,c*.4)),g+o*L_*.70+Vector((-.27,0,-c*.5)),g+o*L_*.98+Vector((-.42,0,c+.05))],wd*(1+.15*math.sin(i*1.9)),m,.40,8,(1,0,0))
        for i in range(4): luaa('rauham',[(.34-.12*i,s*(.14+.055*i),-.88+.02*i),(.30-.14*i,s*(.18+.08*i),-1.06-.02*(i%2)),(.16-.16*i,s*(.20+.10*i),-1.22+.04*i)],.085,bacden if i==1 else bac,.45,6,(1,0,0))
        for i in range(4): luaa('longtai',[(-.02-.02*i,s*(.37+.035*i),.70+.03*i),(.02,s*(.40+.03*i),.84+.03*i),(-.02,s*(.42+.035*i),.95+.02*i)],.030,bac,.5,4,(1,0,0),N=20)
        # rau dai bang thep manh
        for i in range(4): ong('rauho',[(.93-.05*i,s*.26,.05-.05*i),(1.0-.08*i,s*.62,.13-.11*i),(.82-.10*i,s*1.02,.10-.20*i)],[.0085,.0065,.0012],bac,8)
    luaa('rauham',[(.50,0,-.93),(.46,0,-1.10),(.34,0,-1.28)],.085,bac,.5,6,(1,0,0))
_tg3=the_gioi3
def the_gioi3(am=True):
    _tg3(AM[0])
    if not AM[0]:
        i=next(n for n in S.world.node_tree.nodes if n.type=='TEX_ENVIRONMENT').image; a=np.empty(len(i.pixels),np.float32); i.pixels.foreach_get(a); a=a.reshape(-1,4); y=a[:,:3].mean(1)[:,None]; a[:,:3]=y+(a[:,:3]-y)*.35; i.pixels.foreach_set(a.ravel()); i.update()  # rong: phong am; ho: phong lanh de bac khong nga hong
AM=[True]
K_=dict(goc=5,le=.02,mau=72)
@hinh('rong',640,640,**K_)
def _(): AM[0]=True; dau_rong((0,0,0),1.,37,4,16)
@hinh('ho',640,640,**K_)
def _(): AM[0]=False; dau_ho(); xoay_het(-27,3)
def chi_mat(ten):  # giu mat phat sang, moi thu khac den tuyet doi nhung van che khuat; cung khung hinh
    g,w,h,o=HINH[ten]; don(); random.seed(7); rs.seed(5); g(); nuong([x for x in S.objects if x.type=='MESH' and 'goc' not in x.data.attributes]); w=int(w*NHANH); h=int(h*NHANH); khung_hinh(o['goc'],w,h,o['le'])
    den=bpy.data.materials.new('denh'); den.use_nodes=True; nt=den.node_tree; nt.nodes.clear(); e=nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(0,0,0,1); u=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0],u.inputs[0])
    for x in S.objects:
        if x.type!='MESH' or (x.data.materials and x.data.materials[0].name.startswith('mt')): continue
        x.data.materials.clear(); x.data.materials.append(den)
    wd=bpy.data.worlds.new('wd'); S.world=wd; wd.use_nodes=True; wd.node_tree.nodes.clear(); S.render.film_transparent=False; S.render.image_settings.color_mode='RGB'; S.view_settings.view_transform='Standard'; S.render.resolution_x=w; S.render.resolution_y=h; S.cycles.samples=16
    if os.environ.get('LUONG'): S.render.threads_mode='FIXED'; S.render.threads=int(os.environ['LUONG'])
    S.render.filepath=f'{RA}/{ten}mat.png'; bpy.ops.render.render(write_still=True); print('XONG',ten+'mat',flush=True)
for ten in ('rong,ho,rongmat,homat' if CAN_=='het' else CAN_).split(','):
    chi_mat(ten[:-3]) if ten.endswith('mat') else dung(ten)
