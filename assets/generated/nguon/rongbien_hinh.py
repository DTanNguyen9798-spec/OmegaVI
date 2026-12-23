# Cac bieu tuong: ngoc, ho da, phuong dong, ca chep vang, dong tien co, sen ngoc, quat son mai (rongbien.py exec tep nay).
@hinh('sngoc',goc=8,le=.03)
def _():
    ngoc((0,0,0),.72,False); v=kl('vangb',VG,.2,e=.04); ng_=nga(); da=da_mau()
    # mong rong vang om ngoc tu duoi len, may lua quanh
    than_vay([(.25,.35,-1.5),(.05,.2,-1.15),(0,.05,-.9)],[.26,.3,.36],da,'chan',18,None,B=96)
    for a,y in((200,-.45),(238,-.72),(302,-.72),(340,-.45),(150,.25),(30,.25)):
        a=math.radians(a); P=lambda R_,da_,yy:Vector((R_*math.cos(a+da_),yy,R_*math.sin(a+da_)))
        g=Vector((0,0,-.85)); A_=P(.95,0,y*.7); B_=P(.84,-.1 if math.cos(a)>0 else .1,y)
        if math.sin(a)>0: A_=P(.92,0,y); B_=P(.82,.2 if math.cos(a)<0 else -.2,y*1.4)
        ong('ngon',[g,(g+A_)/2+Vector((math.cos(a)*.22,y*.4,-.05)),A_],[.15,.11,.085],v,16); ball(.095,tuple(A_),v,'ngon'); ong('vuot',[A_,(A_+B_)/2+P(.12,0,0),B_,B_*.9],[.07,.05,.022,.002],ng_,12)
    cam_=kl('cam',RM[3],.24,.7,e=.3,canh_=.9); do=kl('doson',DO,.26,.5,e=.2,coat=.5,canh_=.9)
    for i,a in enumerate((25,70,110,155)):
        a=math.radians(a); P=lambda k,t:Vector((k*math.cos(a+t),.45,k*math.sin(a+t)))
        luaa('luan',[P(.62,-.3),P(1.0,0),P(1.18,.4),P(1.45,.62)],.22,cam_ if i%2 else v,.25,5,(0,1,0))
        luaa('luan',[P(.6,.1),P(.92,.35),P(1.02,.7)],.14,do,.25,4,(0,1,0))
# ----- ho da -----
def mem_(v,a,b): return mem(v,a,b)
@hinh('sho',goc=4,le=.02)
def _():
    G=Nan((-.75,-.005,-1.02),(.95,1.0,1.0),.0085)
    G.el((-.08,0,.08),(.55,.6,.55)); G.el((.16,0,.28),(.38,.5,.26),k=.1)                                 # so, tran
    G.el((.12,.42,-.18),(.3,.3,.3),k=.12)                                                                 # ma
    G.ong([(.3,0,.34),(.55,0,.14),(.72,0,-.06)],[.17,.14,.13],k=.07)                                      # song mui
    G.el((.58,.19,-.22),(.23,.23,.17),k=.06)                                                              # mep
    G.ong([(.58,.04,.2),(.55,.2,.33),(.43,.38,.37),(.24,.52,.27)],[.055,.1,.085,.03],k=.05)               # go may
    G.el((.55,.25,.17),(.13,.14,.075),(.42,0,0),k=.025,tru=True)                                          # hoc mat
    G.ong([(.62,.02,.05),(.58,.1,.2)],[.018,.022],k=.02,tru=True)                                          # nep nhan
    G.el((.76,0,-.05),(.085,.13,.075),k=.025); G.el((.83,.075,-.07),(.04,.04,.03),k=.015,tru=True)        # mui
    G.el((.3,0,-.66),(.34,.3,.13),k=.06); G.el((.6,0,-.66),(.14,.2,.1),k=.04)                             # ham duoi
    G.ong([(.0,.4,-.35),(.25,.34,-.62),(.4,.25,-.68)],[.16,.12,.09],k=.07)
    G.el((.62,0,-.43),(.36,.27,.12),k=.03,tru=True)                                                       # mieng ha
    G.el((-.1,.5,.58),(.11,.19,.2),(-.5,0,0),k=.05); G.el((.01,.52,.6),(.07,.11,.12),(-.5,0,0),k=.03,tru=True)  # tai
    for y0,z0,y1,z1,y2,z2,r in((.5,-.05,.78,-.12,.94,-.02,.13),(.48,-.25,.76,-.42,.9,-.36,.13),(.4,-.42,.6,-.66,.72,-.68,.11),(.52,.15,.74,.2,.86,.36,.1),(.2,-.62,.33,-.85,.42,-.93,.09)):
        G.ong([(-.02,y0,z0),(-.03,y1,z1),(-.02,y2,z2)],[r,r*.6,.008],k=.04,det=1)                         # bom da got nhon
    def nut(p):  # duong nut: dang hai lop nhieu cat khong
        a=np.array([noise.noise(Vector(v)*2.1+Vector((3.1,1.7,9.))) for v in p.tolist()]); b=np.array([noise.noise(Vector(v)*5.5) for v in p.tolist()])
        g=np.array([noise.noise(Vector(v)*1.3+Vector((7.,0,0))) for v in p.tolist()]); return np.maximum((1-mem(np.abs(a+b*.22),.004,.028))*mem(g,-.15,.1),0)
    def soc(p):
        x,y,z=p[:,0],np.abs(p[:,1]),p[:,2]; w=np.array([noise.noise(Vector(v)*3.3) for v in p.tolist()])*.06; r=np.zeros(len(p))
        def vach(P_,w0):
            d=np.full(len(p),9.); q=np.stack([y+w*.4,z+w],1)
            for a,b in zip(P_[:-1],P_[1:]):
                a=np.array(a);b=np.array(b)-a; t=np.clip((q-a)@b/(b@b),0,1); dd=np.linalg.norm(q-a-t[:,None]*b,axis=1); d=np.minimum(d,dd)
            e=np.minimum(np.linalg.norm(q-np.array(P_[0]),axis=1),np.linalg.norm(q-np.array(P_[-1]),axis=1)); wd=w0*np.clip(e/.1+.2,0,1); return 1-mem(d,wd*.6,wd)
        for P_,w0 in(([(.0,.42),(.0,.66)],.035),([(.0,.62),(.2,.66)],.035),([(.0,.52),(.15,.54)],.03),([(.0,.43),(.11,.44)],.028),([(.2,.47),(.36,.6),(.34,.74)],.04),([(.36,.45),(.54,.46)],.035),([(.52,.06),(.8,.12)],.045),([(.5,-.08),(.72,-.14),(.86,-.08)],.045),([(.44,-.24),(.66,-.4),(.84,-.38)],.04),([(.46,.24),(.62,.34)],.035)):
            r=np.maximum(r,vach(P_,w0))
        return r*mem(x,-.2,.0)
    cache={}
    def lay(p):
        if 'n' not in cache: cache['n']=nut(p); cache['s']=soc(p)
        return cache['n'],cache['s']
    def cham(p,n,va):
        nu,so=lay(p); h=np.array([noise.fractal(Vector(v)*7,1.,2.,4) for v in p.tolist()]); return -.028*nu-.022*so+.006*h
    def mau(p,n,va):
        nu,so=lay(p); a=np.array([noise.fractal(Vector(v)*4.5,.8,2.,5) for v in p.tolist()]); d=np.array([noise.noise(Vector(v)*48) for v in p.tolist()])
        c=np.array((.125,.155,.16))*(1+.7*mem(a,-.6,.8)[:,None])*(1+.55*d)[:,None]; re=mem(a,.35,.8)[:,None]; c=c*(1-.6*re)+np.array((.035,.075,.05))*.6*re
        c=c*(1-so[:,None])+np.array((.55,.3,.055))*so[:,None]; c=c*(1-.93*nu[:,None]); mo=((p[:,0]>.3)&(p[:,2]<-.33)&(p[:,2]>-.54)&(np.abs(p[:,1])<.24)&(va>9))[:,None]
        return np.concatenate([c,(so*(1-nu))[:,None]],1)
    da=vl('dada',rough=.46,sau=.09,mu=2.,gi=(.004,.005,.007),canh_=.14,thuoc=True,coat=.15,bump=.9); o=G.luoi('ho',da,cham,mau)
    ball(.2,(.36,0,-.43),mat('hong',(.028,.001,.002),0,.5)[0],'ho',sc=(1.1,1.15,.55))
    ng_=mat('ngad',(.62,.55,.4),0,.32,Coat_Weight=.6)[0]
    for s in(-1,1):
        ong('nanh',[(.7,s*.17,-.3),(.75,s*.18,-.45),(.71,s*.17,-.6)],[.048,.03,.002],ng_,14)
        ong('nanh',[(.69,s*.14,-.58),(.73,s*.145,-.48),(.7,s*.14,-.36)],[.038,.025,.002],ng_,14)
        for i,y in enumerate((.04,.095)): ong('rang',[(.76,s*y,-.32),(.775,s*y,-.385)],[.022,.006],ng_,10); ong('rang',[(.72,s*y,-.555),(.735,s*y,-.5)],[.018,.005],ng_,10)
        mat_that((.475,s*.255,.165),(.9,s*.45,0),.105,('#fff6b0','#ffac10','#8a2200'),.24,.55,3.2,ten='mt%d'%s,vanh=mat('vm%d'%s,(.008,.008,.01),0,.35)[0])
    # xoay mat ve may anh
    bpy.context.view_layer.update(); M=Matrix.Rotation(math.radians(-90),4,'Z'); M=Matrix.Rotation(math.radians(-7),4,'Z')@M
    for x in list(C.objects):
        if x.type=='MESH': x.data.transform(x.matrix_world); x.matrix_world=Matrix(); x.data.transform(M)
# ----- phuong dong -----
@hinh('sphuong',goc=4,le=.02)
def _():
    dg=kl('dongv',(.95,.48,.1),.2,e=.02,canh_=.6); do=kl('dodong',(.55,.012,.01),.24,.75,e=.06,coat=.5,canh_=.9); cam_=kl('camd',(.9,.2,.012),.22,.85,e=.04,canh_=.8); xanh=kl('xanhdong',(.01,.2,.17),.28,.8,coat=.5,canh_=.8)
    Y=(0,1,0)
    for s in(-1,1):  # canh gio cao: ba lop long kim loai
        xuong=[(s*.16,.05,.05),(s*.55,.08,.5),(s*.95,.1,.78),(s*1.22,.1,1.12)]
        ong('gancanh',xuong,[.11,.085,.06,.02],dg,16)
        for lop,(m,n,dai,rong,y) in enumerate(((do,9,1.02,.13,.2),(cam_,8,.66,.11,.08),(dg,9,.36,.082,-.04))):
            for i in range(n):
                t=.04+.96*i/(n-1); g=np.array(spl(xuong,t)); a=math.radians(-74+112*t**1.3); d=np.array((s*math.cos(a),0,math.sin(a))); L=dai*(.72+.5*t)
                if a<-.35: L*=.85
                g=g+np.array((0,y+.004*i,0)); luaa('long',[g,g+d*L*.4+(0,0,-.07*L),g+d*L*.75+(0,0,-.05*L),g+d*L*1.02+(0,0,.08*L)],rong,m,.2,3,Y,N=28,mui=.02)
                if lop<2: ong('songlong',[g+(0,-.03,0),g+d*L*.45+(0,-.04,-.055*L),g+d*L*.8+(0,-.03,-.03*L)],[.016,.011,.003],dg,8)
    # duoi: nam dai long dai uon, dau co mat ngoc
    for i,(x1,z1,x2,z2,x3,z3,m) in enumerate(((-.38,-.75,-.92,-1.05,-1.08,-1.62,xanh),(-.12,-.9,-.3,-1.4,-.62,-1.86,cam_),(.04,-1.0,.14,-1.55,-.02,-2.05,do),(.24,-.9,.5,-1.35,.42,-1.86,cam_),(.44,-.72,.98,-.98,1.12,-1.55,xanh))):
        p=[(0,.04,-.42),(x1,.08,z1),(x2,.06,z2),(x3,0,z3)]; luaa('duoi',p,.14,m,.22,5,Y,mui=.05)
        ong('gan',[(a,b-.05,c) for a,b,c in p],[.028,.022,.014,.008],dg,10)
        for t in(.45,.68):
            q=Vector(spl(p,t)); tg=Vector(spl(p,t+.04))-q; tg.normalize(); ng=tg.cross(Vector(Y)).normalized()
            for k in(-1,1): luaa('duoi',[q,q+ng*k*.16+tg*.1,q+ng*k*.22+tg*.34],.06,m,.25,3,Y,N=20)
        e=Vector(p[-1]); tor(.085,.024,tuple(e+Vector((0,-.03,0))),dg,name='duoi'); ball(.066,tuple(e+Vector((0,-.04,0))),mat('ngd',(.0,.16,.2),.3,.05,Coat_Weight=1,Emission_Color=(.02,.5,.6,1),Emission_Strength=.5)[0],'duoi',(1,.6,1))
    # than va co chu S, co vay long
    da=da_mau(); than_vay([(.02,.02,-.55),(.0,-.06,-.2),(-.04,-.14,.16),(.1,-.16,.45),(.12,-.18,.74),(-.04,-.24,.92)],[.12,.27,.24,.115,.09,.095],da,'than',18,None,nen_=np.array((.5,.02,.008)),kim_nen=.85,B=128)
    # dau, mo quap, mao, mat du
    G=Nan((-.3,-.005,-.2),(.45,.2,.2),.0045); G.el((0,0,.0),(.14,.1,.11)); G.ong([(.06,0,.02),(.18,0,-.005)],[.08,.045],k=.04); G.ong([(.02,.06,.07),(.09,.085,.075),(.16,.045,.045)],[.012,.022,.008],k=.02); G.el((.075,.096,.035),(.035,.03,.024),k=.008,tru=True)
    M=Matrix.Translation((-.08,-.26,.98))@Matrix.Rotation(math.radians(200),4,'Z')@Matrix.Rotation(math.radians(12),4,'Y')
    ds=[G.luoi('dau',kl('vangdau',(.9,.45,.08),.22,sau=.04))]
    for s in(-1,1): ds.append(ball(.03,(.078,s*.082,.036),sang('mp%d'%s,(1,.45,.02),1.6),'dau')); ds.append(ball(.013,(.086,s*.11,.036),mat('cn',(.003,.0,.0),0,.05)[0],'dau',(.6,.5,1.5)))
    mo=kl('mop',(.5,.24,.06),.15,sau=.03)
    n0=len(C.objects)
    ong('mo',[(.15,0,.025),(.28,0,.015),(.36,0,-.04),(.355,0,-.1)],[.056,.036,.018,.001],mo,16); ong('mo',[(.14,0,-.045),(.24,0,-.065),(.3,0,-.07)],[.03,.018,.002],mo,12)
    for i,(z,L) in enumerate(((.1,.55),(.07,.48),(.03,.38))): luaa('mao',[(-.02,0,z),(-.2,0,z+.14),(-.38,0,z+.12+.05*i),(-L,0,z+.3-.06*i)],.05,(do,cam_,dg)[i],.3,3,(0,1,0),N=24)
    for s in(-1,1): ong('rau',[(.12,s*.05,-.06),(.1,s*.09,-.2),(-.02,s*.1,-.28),(-.14,s*.09,-.26)],[.012,.008,.005,.001],dg,8)
    bpy.context.view_layer.update()
    for o in list(C.objects)[-(len(C.objects)-n0):]+ds:
        if o.type=='MESH': o.data.transform(o.matrix_world); o.matrix_world=Matrix(); o.data.transform(M)
# ----- ca chep vang -----
def quat_(ten,goc,vien,m,tia=9,day=.012,M=60,N=30):  # vay quat: tu goc den vien, co gan noi
    V=[]
    for i in range(M+1):
        t=i/M; a,b=spl(goc,t),spl(vien,t); d=b-a; n=np.cross(d,np.array(spl(goc,min(1,t+.05)))-np.array(spl(goc,max(0,t-.05)))+np.array(spl(vien,min(1,t+.05)))-np.array(spl(vien,max(0,t-.05)))); n/=np.linalg.norm(n)+1e-9
        for j in range(N+1): s=j/N; g=abs(math.sin(math.pi*t*tia)); V.append(a+d*s*(.9+.1*g**.4)+n*((g**3)*day*(1-.5*s)+math.sin(t*tia*math.pi*2)*.004))
    o=add(ten,bpy.data.meshes.new(ten),None); o.data.from_pydata([tuple(v) for v in V],[],mat_luoi(M+1,N+1,False)); o.data.materials.append(m); smooth(o); w=o.modifiers.new('s','SOLIDIFY'); w.thickness=.012; return o
@hinh('scacanh',goc=6,le=.02)
def _():
    da=da_mau(); pts=[(-.92,0,-.12),(-.62,0,.12),(-.2,0,.2),(.28,0,.06),(.62,0,-.26),(.82,0,-.66),(.86,0,-.88)]
    than_vay(pts,[.085,.27,.36,.32,.2,.1,.07],da,'than',26,None,nen_=np.array((.62,.045,.006)),vien=VG,kim_nen=.9,B=200)
    v=kl('vangc',VG,.18); v2=kl('vayca',(.95,.3,.015),.24,.85,e=.05,canh_=.7)
    for s in(-1,1):
        ball(.085,(-.74,s*.19,.08),mat('tm%d'%s,(.9,.6,.2),1,.2)[0],'dau'); mat_that((-.75,s*.23,.08),(-.25,s,0),.075,('#fff0a0','#f0a010','#5a1a00'),1,.55,.7,vanh=v)
        ong('mang',[(-.56,s*.2,.3),(-.46,s*.3,.12),(-.48,s*.29,-.08),(-.62,s*.2,-.16)],[.01,.028,.028,.008],v,10)
        ong('rau',[(-.9,s*.07,-.16),(-1.05,s*.13,-.3),(-.98,s*.16,-.48),(-.86,s*.15,-.52)],[.022,.016,.01,.002],v,10)
        quat_('nguc',[(-.42,s*.27,-.04),(-.34,s*.27,-.12)],[(-.22,s*.5,.0),(.0,s*.52,-.2),(-.12,s*.46,-.44),(-.36,s*.36,-.4)],v2,7)
    ong('moi',[(-.93,-.05,-.08),(-.99,0,-.14),(-.93,.05,-.08),(-.9,0,-.2),(-.93,-.05,-.08)],[.026]*5,v,10)
    quat_('lung',[(-.5,0,.34),(-.1,0,.54),(.36,0,.3)],[(-.34,0,.9),(.12,0,.92),(.46,0,.66),(.72,0,.34)],v2,13)
    quat_('bung',[(.15,0,-.2),(.42,0,-.34)],[(-.02,0,-.6),(.2,0,-.7),(.34,0,-.66)],v2,6)
    quat_('duoi',[(.82,0,-.76),(.9,0,-.9)],[(1.46,0,-.3),(1.2,0,-.7),(1.24,0,-1.0),(1.1,0,-1.42),(.62,0,-1.5)],v2,17)
# ----- dong tien co -----
def dong_tien(c,R_,rz,rx,dong_,gi_):
    B=360; A=90; th=np.linspace(0,2*np.pi,B,endpoint=False); r0=.3*R_/np.maximum(np.abs(np.cos(th)),np.abs(np.sin(th))); day=.085*R_
    def h(x,y):
        r=np.hypot(x,y)/R_; q=np.maximum(np.abs(x),np.abs(y))/R_
        z=.55+.45*(mem(r,.84,.87))+.45*((1-mem(q,.38,.41))*mem(q,.29,.31))
        def vach(x0,y0,x1,y1,w=.028):
            a=np.array((x0,y0))*R_; b=np.array((x1,y1))*R_-a; p=np.stack([x,y],-1)-a; t=np.clip(p@b/(b@b),0,1); return 1-mem(np.linalg.norm(p-t[...,None]*b,axis=-1),w*R_*.6,w*R_)
        g=np.zeros(x.shape)
        for k in range(4):
            a=k*math.pi/2; ca,sa=math.cos(a),math.sin(a)
            for x0,y0,x1,y1 in((-.14,.73,.14,.73),(-.17,.62,.17,.62),(0,.79,0,.5),(-.13,.52,-.02,.6),(.13,.5,.04,.6),(-.11,.44,.11,.44)) if k%2==0 else ((-.12,.76,-.12,.48),(.12,.76,.12,.48),(-.12,.76,.12,.76),(-.12,.62,.12,.62),(-.17,.47,.17,.47)):
                g=np.maximum(g,vach(x0*ca-y0*sa,x0*sa+y0*ca,x1*ca-y1*sa,x1*sa+y1*ca))
        return z+.5*g,np.maximum(g,(z>.8)*1.)
    def mat_(dau):
        V=[];C_=[]
        for i in range(A+1):
            t=i/A; r=r0+(R_-r0)*t; x=r*np.cos(th); y=r*np.sin(th); z,noi=h(x,y); P=np.stack([x,y,dau*day*(z if 0<i<A else np.full(B,.5))],1); V.append(P)
            n1=np.array([noise.fractal(Vector((p[0]*3/R_,p[1]*3/R_,dau*2.+c[0]*7)),.9,2.,5) for p in P.tolist()]); d=np.array([noise.noise(Vector((p[0]*30/R_,p[1]*30/R_,dau))) for p in P.tolist()])
            xanh=np.clip(mem(n1,-.05,.45)*(1-.85*noi)+.25*(1-noi)*mem(d,.0,.5),0,1)
            col=np.array(dong_)*(.45+.6*noi+.25*d)[:,None]*(1-xanh[:,None])+np.array(gi_)*(1+.5*d)[:,None]*xanh[:,None]
            C_.append(np.concatenate([col,(.95*(1-xanh*.8))[:,None]],1))
        return np.concatenate(V),np.concatenate(C_)
    V1,C1=mat_(1); V2,C2=mat_(-1); n=len(V1); F1=mat_luoi(A+1,B); F_=F1+[tuple(n+i for i in f[::-1]) for f in F1]
    for i in(0,A):
        for j in range(B): a,b=i*B+j,i*B+(j+1)%B; F_.append((a,a+n,b+n,b) if i else (a,b,b+n,a+n))
    m=vl('tienm',rough=.34,sau=.04*R_,mu=2.2,gi=(.01,.012,.006),canh_=.55,thuoc=True,bump=.8)
    o=luoi_mau('tien',np.concatenate([V1,V2]),F_,np.concatenate([C1,C2]),m); o.data.transform(Matrix.Translation(c)@Euler((math.pi/2+rx,0,0)).to_matrix().to_4x4()@Matrix.Rotation(rz,4,'Z')); return o
@hinh('stien',goc=6,le=.02)
def _():
    dong_tien((-.28,.14,.26),.92,.12,-.06,(.36,.19,.055),(.015,.16,.11)); dong_tien((.46,-.2,-.42),.7,-.28,.1,(.52,.32,.08),(.02,.13,.075))
    d=mat('chid',(.33,.004,.006),0,.36,Coat_Weight=.6,Coat_Roughness=.2)[0]; v=kl('vangc',VG,.2,sau=.04)
    for k in(-1,1): ong('chi',[(-.26+k*.03,.0,.5),(-.3+k*.1,-.05,1.16),(-.26,.14,1.34),(-.2+k*.02,.3,1.1)],[.032]*4,d,10)
    ong('chi',[(-.26,-.0,.14),(.0,-.2,.0),(.28,-.3,-.16),(.46,-.3,-.26)],[.032]*4,d,10); ball(.1,(-.29,-.0,1.14),d,'chi',(1,.7,1.15)); tor(.07,.018,(-.29,0,1.03),v,(0,0,0),'chi')
    ong('tua',[(.46,-.26,-1.06),(.48,-.27,-1.2)],[.07,.08],v,16)
    for i in range(34): a=i*2.4; q=.015+.05*((i*7)%11)/11; x=.48+q*math.cos(a); y=-.27+q*math.sin(a); ong('tua',[(x,y,-1.17),(x+q*.5*math.cos(a),y,-1.42),(x+q*1.1*math.cos(a),y,-1.66-.02*(i%3))],[.012,.01,.003],d,6)
# ----- sen ngoc -----
def canh_sen(L,W,M_,day=.035,cup=.35,cong=.1,c1=(.72,.86,.72),c2=(.012,.21,.15)):  # canh ngoc: goc trang sua, ngon luc dam, got vien vang
    A,B=60,40; V=[];C_=[]
    for i in range(A+1):
        t=i/A; w=W*math.sin(math.pi*min(1,t**.8*.95+.035))**.75*(1-.25*mem(t,.85,1.))
        for j in range(B+1):
            u=j/B*2-1; z=cong*t*t*L-cup*(u*u)*W*(1-.4*t); V.append((u*w,-z,t*L))
            n=noise.fractal(Vector((u*w*5,t*L*5,L)),.8,2.,4); gan=abs(math.sin(u*9+n*2.5)); mm=np.clip((t-.25)*1.25+n*.35,0,1)
            c=np.array(c1)*(1-mm)+np.array(c2)*mm; c=c*(1-.18*(1-gan)**6); rim=max(float(mem(abs(u),.84,.95)),float(mem(t,.93,.98)))
            C_.append((*(c*(1-rim)+VG*rim),rim))
    F_=mat_luoi(A+1,B+1,False); o=luoi_mau('sen',V,F_,C_,vl('ngocsen',rough=.12,sau=.09,mu=1.7,gi=(.008,.03,.02),canh_=.2,coat=1,thuoc=True,e=.04))
    w_=o.modifiers.new('s','SOLIDIFY'); w_.thickness=day; w_.offset=0; o.data.transform(M_); return o
@hinh('ssen',goc=17,le=.02)
def _():
    for n,L,W,nghieng,z,xoay,cong in((9,1.2,.34,68,-.3,0,.3),(8,1.12,.32,46,-.24,22,.16),(6,.96,.29,27,-.16,0,.02),(4,.74,.23,12,-.08,45,-.1)):
        for i in range(n):
            a=math.radians(i*360/n+xoay); canh_sen(L,W,Matrix.Translation((0,0,z))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(math.radians(nghieng),4,'X')@Matrix.Translation((0,0,.08)),cong=cong)
    v=kl('vangc',VG,.2,sau=.04); tru_ = lambda r1,r2,h,z: (bpy.ops.mesh.primitive_cone_add(vertices=64,radius1=r1,radius2=r2,depth=h,location=(0,0,z)),last(v,'dai',True,.02))
    tru_(.15,.25,.36,-.02)
    for i in range(9): a=i*.7; q=0 if i==0 else (.09 if i<4 else .175); ball(.042,(q*math.cos(a),q*math.sin(a),.18),sang('hat',(1,.55,.06),1.6),'hat',seg=20); tor(.048,.012,(q*math.cos(a),q*math.sin(a),.165),v,(0,0,0),'hat')
    for i in range(26): a=i*2*math.pi/26; ong('nhi',[(.2*math.cos(a),.2*math.sin(a),-.05),(.34*math.cos(a),.34*math.sin(a),.12),(.36*math.cos(a),.36*math.sin(a),.3)],[.012,.009,.004],v,8); ball(.022,(.36*math.cos(a),.36*math.sin(a),.31),v,'nhi',(1,1,1.6),10)
    # la sen dong gi xanh
    B_,A_=240,40; V=[];C_=[]
    for i in range(A_+1):
        t=i/A_
        for j in range(B_):
            a=j*2*math.pi/B_; khe=1-.6*math.exp(-((((a-4.2+math.pi)%(2*math.pi))-math.pi)/.14)**2); R_=1.42*(1+.03*math.sin(a*9))*khe; gan=math.exp(-((math.sin(a*9)/.13)**2))*mem(t,.05,.2)
            V.append((R_*t*math.cos(a),R_*t*math.sin(a),-.5+.16*t**3+.02*float(gan)+.012*math.sin(a*18)*t))
            n=noise.fractal(Vector((t*math.cos(a)*3,t*math.sin(a)*3,0)),.9,2.,4); x=float(mem(n,-.2,.4)); c=np.array((.012,.11,.07))*(1-x)+np.array((.16,.1,.03))*x; vg_=max(float(gan),float(mem(t,.955,.99))); C_.append((*(c*(1-vg_)+VG*vg_),.55+.45*vg_))
    luoi_mau('la',V,mat_luoi(A_+1,B_),C_,vl('lasen',rough=.34,sau=.1,mu=1.8,gi=(.006,.012,.008),canh_=.3,thuoc=True))
# ----- quat son mai -----
@hinh('squat',goc=3,le=.02)
def _():
    G=Vector((0,0,-.78)); n=14; A=n*16; B=90; V=[];C_=[]
    for i in range(A+1):
        t=i/A; a=math.radians(170-160*t); gap=abs((t*n)%2-1); y=.075*(gap*2-1)
        for j in range(B+1):
            q=j/B; r=.62+1.28*q; x=r*math.cos(a); z=r*math.sin(a); V.append((G.x+x,y*q**.5,G.z+z))
            # tranh ve vang tren son den: trang do, nui, song
            c=np.array((.006,.004,.006)); m=.0; 
            nui=.62+.34*math.exp(-((x+.55)/.28)**2)+.48*math.exp(-((x+.12)/.22)**2)+.2*math.exp(-((x-.95)/.2)**2)+.06*noise.noise(Vector((x*7,0,0)))
            v_=0.
            if z<nui and z>.3: v_=max(float(1-mem(nui-z,.012,.03)),.55*float(mem(noise.noise(Vector((x*16,z*5,2))),.15,.4))*float(1-mem(nui-z,.1,.34)))
            if z<.52: v_=max(v_,float(1-mem(abs(((z*13+math.sin(x*11)*.5)%1)-.5),.08,.2))*.85)
            trang=math.hypot(x-.62,z-1.3)
            if trang<.25: c=np.array((.46,.012,.008)); m=.35; v_=max(v_,float(mem(trang,.215,.235)))
            may=abs(math.sin(x*5+math.sin(z*9)*1.6))
            if 1.12<z<1.5 and x<.2 and abs(z-1.3-.07*math.sin(x*6))<.035*may: v_=.9
            vien=max(float(mem(q,.93,.95)),float(1-mem(abs(q-.87),.004,.012)),float(1-mem(q,.015,.04)))
            v_=max(v_,vien)
            C_.append((*(c*(1-v_)+VG*v_*.95),max(m,v_)))
    luoi_mau('giay',V,mat_luoi(A+1,B+1,False),C_,vl('sonm',rough=.17,sau=.06,mu=1.6,gi=(.004,.002,.003),canh_=.12,coat=1,thuoc=True))
    v=kl('vangc',VG,.2,sau=.04); go_=kl('trac',(.09,.012,.008),.25,0,coat=1,gi=(.01,.002,.001))
    for i in range(n+1):
        a=math.radians(170-160*i/n); d=Vector((math.cos(a),0,math.sin(a))); ong('nan',[G-d*.1+Vector((0,-.05,0)),G+d*.35+Vector((0,-.085,0)),G+d*.66+Vector((0,-.06,0))],[.032,.038,.016],go_,10); ong('nanv',[G+d*.05+Vector((0,-.1,0)),G+d*.5+Vector((0,-.11,0))],[.008,.006],v,8)
    for a in(170,10):
        a=math.radians(a); d=Vector((math.cos(a),0,math.sin(a))); ong('nancai',[G-d*.14+Vector((0,-.1,0)),G+d*.7+Vector((0,-.13,0)),G+d*1.93+Vector((0,-.085,0))],[.072,.058,.05],v,20)
    ball(.1,(0,-.17,G.z),v,'chot'); ball(.055,(0,-.25,G.z),mat('hn',(.3,.0,.01),.2,.05,Coat_Weight=1,Emission_Color=(.8,.0,.02,1),Emission_Strength=.3)[0],'chot')
    d=mat('tuad',(.33,.004,.006),0,.36,Coat_Weight=.6)[0]; ong('chi',[(0,-.2,G.z),(.14,-.22,G.z-.18),(.22,-.22,G.z-.34)],[.022]*3,d,8); ball(.075,(.23,-.22,G.z-.4),v,'chi')
    for i in range(30): q=.008+.05*((i*7)%11)/11; a=i*2.4; x=.23+q*math.cos(a); y=-.22+q*math.sin(a); ong('tua',[(x,y,G.z-.44),(x+q*.8*math.cos(a),y,G.z-.66),(x+q*1.6*math.cos(a),y,G.z-.88-.02*(i%3))],[.012,.01,.003],d,6)
