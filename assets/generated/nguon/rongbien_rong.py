# Than co vay, dau rong (c_rong cua cathuc.py), chan, ngoc va ba hinh rong lon (rongbien.py exec tep nay).
# ===== vat lieu =====
NGOC=np.array(RM[0]); VG=np.array(VANG); DO=np.array(RM[2]); DEN=np.array((.008,.006,.008))
def kl(t,c,r=.22,m=1,**k): k.setdefault('sau',.1); k.setdefault('mu',1.8); k.setdefault('gi',tuple(x*.06 for x in c)); k.setdefault('canh_',.45); return vl(t,tuple(c),m,r,**k)
def nga(): return mat('nga',(.86,.76,.54),0,.2,Coat_Weight=1)[0]
def sang(t,c,e): return mat(t,c,0,.3,Emission_Color=(*c,1),Emission_Strength=e)[0]
def da_mau(): return vl('darong',rough=.24,sau=.1,mu=1.8,gi=(.006,.004,.006),canh_=.45,thuoc=True)
def luoi_mau(ten,V,F_,C,m):  # luoi co mau dinh 'mau' va do kim loai 'kim' (C: n x 4)
    V=np.asarray(V,np.float32); C=np.asarray(C,np.float32); me=bpy.data.meshes.new(ten); me.from_pydata(V.tolist(),[],F_)
    a=me.color_attributes.new('mau','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([C[:,:3],np.ones((len(C),1))],1).astype(np.float32).ravel())
    b=me.attributes.new('kim','FLOAT','POINT'); b.data.foreach_set('value',C[:,3].astype(np.float32)); o=add(ten,me,m); smooth(o); return o
def mat_luoi(A,B,vong=True): return [(i*B+j,i*B+(j+1)%B,(i+1)*B+(j+1)%B,(i+1)*B+j) for i in range(A-1) for j in range(B if vong else B-1)]
# ===== than co vay that =====
def duong(pts,n):
    Q=np.array([spl(pts,t) for t in np.linspace(0,1,n)]); s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]); return Q,s
def than_vay(pts,rs,m,ten='than',vay_n=24,bung=62.,nen_=NGOC,vien=VG,bung_mau=VG,kim_nen=.72,B=176,det=1.):
    # ong theo duong cong; goc 0 quay ve may anh, bung lech 'bung' do, vay xep lop that
    Q0,s0=duong(pts,400); r_=lambda t:np.interp(t*(len(rs)-1),range(len(rs)),rs); A=int(max(60,s0[-1]/(2*math.pi*max(rs)/B)*.9)); s=np.linspace(0,s0[-1],A)
    Q=np.stack([np.interp(s,s0,Q0[:,k]) for k in range(3)],1); r=r_(s/s0[-1]); T=np.gradient(Q,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]
    N=np.zeros_like(Q); n=np.array((0,-1.,0))
    for i in range(A):
        n=n-T[i]*(n@T[i]); n=n+(np.array((0,-1.,0))-T[i]*(-T[i][1]))*.08; n/=np.linalg.norm(n)+1e-9; N[i]=n
    Bn=np.cross(T,N); th=np.linspace(0,2*np.pi,B,endpoint=False); O=N[:,None,:]*np.cos(th)[None,:,None]+Bn[:,None,:]*np.sin(th)[None,:,None]
    ds=np.diff(s,prepend=0); u=np.cumsum(ds/(2*math.pi*r/vay_n*1.15))[:,None]*np.ones((1,B)); v=np.ones((A,1))*(th/(2*np.pi)*vay_n)[None,:]
    hang=np.floor(v); a=u+(hang%2)*.5; fa=a-np.floor(a); fb=v-hang-.5; h=np.clip(1-np.hypot((fa-.42)*1.15,fb*1.12)*1.55,0,1)**.45
    rn=np.modf(np.abs(np.sin(np.floor(a)*127.1+hang*311.7))*43758.5)[0]
    C=np.zeros((A,B,4)); rim=(1-mem(h,.12,.5))[...,None]; C[...,:3]=nen_*(.55+.9*rn+.6*mem(h,.5,.95))[...,None]; C[...,3]=kim_nen
    C[...,:3]=C[...,:3]*(1-rim)+vien*rim*.85; C[...,3]=C[...,3]*(1-rim[...,0])+rim[...,0]
    d=h*(.55+.6*fa)*.085
    if bung is not None:
        dg=np.abs(((th-math.radians(bung)+np.pi)%(2*np.pi))-np.pi)[None,:]*np.ones((A,1)); bm_=1-mem(dg,.82,1.0); p=(u*1.25)%1; ran=mem(p,.0,.09)*(1-mem(p,.93,1.))
        cb=bung_mau*(.5+.75*p)[...,None]*(.25+.75*ran)[...,None]; C[...,:3]=C[...,:3]*(1-bm_[...,None])+cb*bm_[...,None]; C[...,3]=C[...,3]*(1-bm_)+bm_
        d=d*(1-bm_)+bm_*(p*.075*ran)
        vg_=np.exp(-((dg-.98)/.07)**2)[...,None]; C[...,:3]=C[...,:3]*(1-vg_)+VG*vg_; d=d+vg_[...,0]*.07
    V=Q[:,None,:]+O*((1+d)*r[:,None])[...,None]*np.stack([np.ones(B)]*1,1)[None]
    V=V.reshape(-1,3); F_=mat_luoi(A,B)
    dau_=len(V); V=np.concatenate([V,Q[:1],Q[-1:]]); C=C.reshape(-1,4); C=np.concatenate([C,C[:1],C[-1:]])
    F_+=[(dau_,(j+1)%B,j) for j in range(B)]+[(dau_+1,(A-1)*B+j,(A-1)*B+(j+1)%B) for j in range(B)]
    o=luoi_mau(ten,V,F_,C,m); return dict(Q=Q,r=r,T=T,N=N,B=Bn,s=s,o=o)
def bom_lung(t,bung,cach=.42,tu=.04,den_=.93,cao=1.55):  # ky lua do cam doc song lung, got vien vang
    do=kl('doson',DO,.26,.5,e=.12,coat=.5,canh_=.9); cam_=kl('cam',RM[3],.24,.7,e=.1,canh_=.9); v=kl('vangb',VG,.2)
    g=math.radians(bung+180); s=t['s']; i=0; x=s[-1]*tu
    while x<s[-1]*den_:
        k=int(np.searchsorted(s,x)); r=t['r'][k]; q=t['Q'][k]; o=t['N'][k]*math.cos(g)+t['B'][k]*math.sin(g); tg=t['T'][k]
        if o[1]>.55: o=o*np.array((1,.2,1)); o/=np.linalg.norm(o)
        h=r*cao*(1.15 if i%2 else .85); truc=np.cross(tg,o)
        luaa('ky',[q+o*r*.7,q+o*(r+h*.55)+tg*h*.25,q+o*(r+h*.8)+tg*h*.75,q+o*(r+h*.72)+tg*h*1.35],r*.55,do if i%2 else cam_,.26,5,tuple(truc))
        luaa('ky',[q+o*r*.85,q+o*(r+h*.35)-tg*h*.02,q+o*(r+h*.45)+tg*h*.35],r*.2,v,.4,3,tuple(truc),N=24)
        x+=max(.08,r*cach*2.1); i+=1
def vuot_(p,huong,len_,r,m):  # mot mong cong
    p=Vector(p); d=Vector(huong).normalized(); xuong=Vector((0,0,-1)); ong('vuot',[p,p+d*len_*.55+xuong*len_*.08,p+d*len_*.85+xuong*len_*.45,p+d*len_*.82+xuong*len_*.85],[r,r*.75,r*.35,.002],m,10)
def chan(vai,khuyu,co,r,huong,m,xoe=1.):  # chan bon mong: canh tay co vay, khop vang, ngon gan guoc
    than_vay([vai,tuple((np.array(vai)+khuyu)/2),khuyu],[r*1.25,r,r*.82],m,'chan',16,None,B=72)
    than_vay([khuyu,tuple((np.array(khuyu)+co)/2),co],[r*.86,r*.66,r*.55],m,'chan',14,None,B=64)
    v=kl('vangc',VG,.2); ng_=nga(); do=kl('doson',DO,.26,.5,e=.12,coat=.5,canh_=.9)
    k=Vector(khuyu); d0=(k-Vector(vai)).normalized()
    for i,(dz) in enumerate((.35,0,-.3)): luaa('khuyu',[k,k+d0*r*2.2+Vector((0,.05,dz*r*3)),k+d0*r*3.6+Vector((0,.1,dz*r*7))],r*.55,do,.3,4,(0,1,0),N=28)
    c=Vector(co); d=Vector(huong).normalized(); ngang=d.cross(Vector((0,0,1))).normalized(); tren=ngang.cross(d).normalized()
    than_vay([tuple(c-d*r*.3),tuple(c+d*r*.7)],[r*.62,r*.7],m,'ban',12,None,B=48)
    for g,nga_ in((-.95,0),(-.32,0),(.32,0),(1.25,1)):
        a=g*xoe; u=(d*math.cos(a)+ngang*math.sin(a)); goc=c+d*r*(.45 if not nga_ else 0); gi=goc+u*r*1.3+tren*r*(.55 if not nga_ else -.1); ng=goc+u*r*2.2-tren*r*.15
        ong('ngon',[goc,gi,ng],[r*.34,r*.3,r*.2],v,12); ball(r*.33,tuple(gi),v,'ngon',seg=20); vuot_(ng,u,r*1.5,r*.2,ng_)
def mat_ngoc(t='ngocr',goc=(.004,.045,.07),tia=(.2,.75,1.),k=2.6):  # ngoc den sau, tia dien ben trong
    m,b,nt=mat(t,goc,0,.04,Coat_Weight=1,Coat_Roughness=.02); L=nt.links.new; N=nt.nodes.new; tc=N('ShaderNodeTexCoord')
    def vet(sc,rong,meo):
        n=N('ShaderNodeTexNoise'); L(tc.outputs['Object'],n.inputs[0]); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=5; n.inputs['Distortion'].default_value=meo
        s=N('ShaderNodeMath'); s.operation='SUBTRACT'; s.inputs[1].default_value=.5; L(n.outputs[0],s.inputs[0]); a=N('ShaderNodeMath'); a.operation='ABSOLUTE'; L(s.outputs[0],a.inputs[0])
        r=N('ShaderNodeMapRange'); r.inputs[1].default_value=rong; r.inputs[2].default_value=0; L(a.outputs[0],r.inputs[0]); return r.outputs[0]
    x=N('ShaderNodeMath'); x.operation='MAXIMUM'; L(vet(1.7,.024,1.6),x.inputs[0]); L(vet(4.6,.012,.8),x.inputs[1]); p=N('ShaderNodeMath'); p.operation='POWER'; p.inputs[1].default_value=2.2; L(x.outputs[0],p.inputs[0])
    lw=N('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*[c*.6 for c in goc],1); mx.inputs[7].default_value=(.02,.42,.55,1); L(lw.outputs['Facing'],mx.inputs[0])
    m2=N('ShaderNodeMix'); m2.data_type='RGBA'; m2.blend_type='ADD'; m2.inputs[0].default_value=1; L(mx.outputs[2],m2.inputs[6]); vm=N('ShaderNodeVectorMath'); vm.operation='SCALE'; vm.inputs[0].default_value=tia; e=N('ShaderNodeMath'); e.operation='MULTIPLY'; e.inputs[1].default_value=k; L(p.outputs[0],e.inputs[0]); L(e.outputs[0],vm.inputs['Scale']); L(vm.outputs[0],m2.inputs[7])
    L(m2.outputs[2],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1; return m
def ngoc(c,r,lua=True,mong=False):
    c=Vector(c); o=ball(r,tuple(c),mat_ngoc(),'ngoc',seg=96)
    if lua:
        cam_=kl('cam',RM[3],.24,.7,e=.35,canh_=.9); v=kl('vangb',VG,.2,e=.12)
        for i in range(7):
            a=i*2*math.pi/7+.35; P=lambda k,t:c+Vector((r*k*math.cos(a+t),.12*r,r*k*math.sin(a+t)))
            luaa('luan',[P(.86,-.2),P(1.2,.12),P(1.42,.55),P(1.78,.8)],r*.3*(1 if i%2 else .75),v if i%2 else cam_,.25,4,(0,1,0),N=28)
# ===== dau rong =====
def dau_rong(vi_tri,k,xoay,cui=0.,ha=17.,bo=()):
    cu=set(C.objects); ham=c_rong(); ds=[o for o in C.objects if o not in cu and o.type=='MESH']; nuong(ds)
    a=math.radians(ha); M=Matrix.Translation(vi_tri)@Matrix.Rotation(math.radians(xoay),4,'Z')@Matrix.Rotation(math.radians(cui),4,'X')@Matrix.Scale(k,4)@Matrix.Translation((0,.35,-.35))
    for o in ds:
        if o.name.split('.')[0] in bo: bpy.data.objects.remove(o); continue
        if o in ham: o.data.transform(Matrix.Translation((0,.15,-.2))@Matrix.Rotation(a,4,'X')@Matrix.Translation((0,-.15,.2)))
        o.data.transform(M)
    return lambda p: M@Vector(p)
def rong_cuon(gam):
    da=da_mau()
    if not gam:
        dau_rong((-.35,-.55,3.05),.56,-42,6,9)
        pts=[(.02,.1,3.05),(.75,.35,3.0),(1.15,.3,2.4),(.55,.15,1.85),(-.55,.05,1.7),(-1.3,.1,1.2),(-1.1,.2,.55),(-.1,-.25,.35),(1.0,-.1,.45),(1.45,.3,1.05),(1.25,.45,1.75),(1.7,.3,2.25),(2.0,.2,2.0)]
    else:
        dau_rong((-.35,-.55,3.15),.57,-36,-13,27)
        pts=[(.02,.1,3.1),(.7,.35,2.85),(1.1,.3,2.25),(.45,.15,1.8),(-.6,.05,1.75),(-1.35,.1,1.25),(-1.1,.2,.55),(-.1,-.25,.35),(1.0,-.1,.45),(1.5,.3,1.1),(1.3,.45,1.85),(1.75,.3,2.45),(2.1,.15,2.35)]
    t=than_vay(pts,[.34,.38,.41,.42,.42,.4,.37,.33,.27,.21,.15,.09,.035],da,bung=58)
    bom_lung(t,58,tu=.05)
    q=t['Q'][-1]; tg=t['T'][-1]; do=kl('doson',DO,.26,.5,e=.12,coat=.5,canh_=.9); cam_=kl('cam',RM[3],.24,.7,e=.1,canh_=.9)
    for i,a in enumerate((-1.0,-.5,0,.5,1.0)):
        d=Matrix.Rotation(a,3,'Y')@Vector(tg); luaa('duoi',[q-tg*.08,q+d*.34,q+d*.6+Vector((0,0,.12)),q+d*.8+Vector((0,0,.34))],.11*(1-.2*abs(a)),do if i%2 else cam_,.25,4,(0,1,0))
    if not gam:
        chan((-.55,-.05,1.7),(-1.05,-.6,1.62),(-.72,-.98,1.98),.15,(.75,-.3,.5),da,1.0); ngoc((-.2,-1.12,1.93),.3)
        chan((.85,-.15,.5),(1.35,-.6,.85),(1.05,-.95,.5),.13,(-.35,-.6,-.35),da)
    else:
        chan((-.55,-.05,1.75),(-1.3,-.55,1.55),(-1.55,-.85,2.15),.15,(-.15,-.35,.9),da,1.05); ngoc((-1.62,-1.02,2.66),.32)
        chan((.6,-.1,1.85),(.95,-.75,1.45),(.45,-1.15,1.2),.13,(-.75,-.5,-.15),da)
# ===== cac hinh lon =====
@hinh('nv1',640,640,goc=6,le=.02)
def _(): rong_cuon(False)
@hinh('nv2',640,640,goc=6,le=.02)
def _(): rong_cuon(True)
@hinh('rongdoc',448,1344,goc=2,le=.01,mau=48)
def _():
    da=da_mau(); dau_rong((-.12,-.55,3.05),.55,-24,20,23,('rongrau',))
    pts=[(.05,.15,3.05),(.5,.3,2.45),(.45,.2,1.7),(-.35,0,1.05),(-.55,0,.3),(.15,0,-.35),(.6,.05,-1.0),(.2,0,-1.7),(-.45,-.02,-2.15),(-.4,0,-2.75),(.05,0,-3.05)]
    t=than_vay(pts,[.34,.4,.43,.43,.41,.37,.32,.26,.19,.11,.04],da,bung=55); bom_lung(t,55,tu=.06)
    q=t['Q'][-1]; tg=t['T'][-1]; do=kl('doson',DO,.26,.5,e=.12,coat=.5,canh_=.9); cam_=kl('cam',RM[3],.24,.7,e=.1,canh_=.9)
    for i,a in enumerate((-.8,-.4,0,.4,.8)):
        d=Matrix.Rotation(a,3,'Y')@Vector(tg); luaa('duoi',[q-tg*.08,q+d*.3,q+d*.55+Vector((0,0,.1)),q+d*.75+Vector((0,0,.3))],.1,do if i%2 else cam_,.25,4,(0,1,0))
    chan((-.45,-.1,.55),(-.95,-.65,.35),(-.45,-.95,.6),.15,(.5,-.4,.45),da); ngoc((-.02,-1.02,.72),.27)
    chan((.5,-.1,-1.1),(.95,-.65,-1.35),(.55,-.95,-1.55),.13,(-.55,-.5,-.25),da)
@hinh('swild',goc=6,le=.02)
def _():
    dau_rong((0,0,0),1.,-34,4,16)
