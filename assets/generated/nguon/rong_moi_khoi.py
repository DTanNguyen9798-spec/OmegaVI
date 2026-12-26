# Khoi dung chung cho rong_moi.py (exec): duong cong, da lien khoi, vay gop mot luoi, lon lua, tam bung, vat lieu, anh sang.
TAU=2*math.pi
def V(*a): return np.array(a,float)
def dv(v): v=np.asarray(v,float); return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def muot(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)
def catmull(P,n):  # P: m x k (them cot ban kinh, goc xoay cung duoc), n mau cach deu theo chieu dai xyz
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); t=np.linspace(0,1,24,endpoint=False)[:,None]; out=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]; out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    out=np.vstack(out+[P[-1:]]); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(out[:,:3],axis=0),axis=1))]; u=np.linspace(0,s[-1],n)
    return np.stack([np.interp(u,s,out[:,k]) for k in range(out.shape[1])],1),s[-1]
# ===== gop luoi: moi thu tren than vao chung vai luoi lon, mau/kim loai/do nham theo dinh =====
class Gop:
    def __init__(s): s.v=[];s.f=[];s.c=[];s.k=[];s.g=[];s.n=0
    def them(s,Vt,F,mau,kim,nham,goc=None):
        Vt=np.asarray(Vt,np.float32).reshape(-1,3); m=len(Vt); s.v.append(Vt); s.f.append(np.asarray(F,np.int64).reshape(-1,4)+s.n); s.c.append(np.broadcast_to(np.asarray(mau,np.float32),(m,3)))
        s.k.append(np.stack([np.broadcast_to(np.asarray(kim,np.float32),(m,)),np.broadcast_to(np.asarray(nham,np.float32),(m,))],1)); s.g.append(Vt if goc is None else np.asarray(goc,np.float32).reshape(-1,3)); s.n+=m
    def ra(s,ten,m):
        Vt=np.concatenate(s.v); F=np.concatenate(s.f).astype(np.int32); me=bpy.data.meshes.new(ten)
        me.vertices.add(len(Vt)); me.vertices.foreach_set('co',Vt.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype=np.int32)); me.update(calc_edges=True)
        a=me.color_attributes.new('mau','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([np.concatenate(s.c),np.ones((len(Vt),1),np.float32)],1).astype(np.float32).ravel())
        k=np.concatenate(s.k).astype(np.float32)
        for i,t in enumerate(('kim','nham')): a=me.attributes.new(t,'FLOAT','POINT'); a.data.foreach_set('value',k[:,i].copy())
        a=me.attributes.new('goc','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',np.concatenate(s.g).astype(np.float32).ravel())
        me.materials.append(m); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); o=bpy.data.objects.new(ten,me); C.objects.link(o); return o
def o_luoi(A,B,vong=False):
    i=np.arange(A-1)[:,None]; j=np.arange(B if vong else B-1)[None,:]; k=(j+1)%B; return np.stack([i*B+j,i*B+k,(i+1)*B+k,(i+1)*B+j],-1).reshape(-1,4)
# ===== da lien khoi =====
class Da:
    def __init__(s,lo,hi,vx): s.lo=np.array(lo,np.float32); s.vx=vx; s.D=np.full([int((b-a)/vx)+1 for a,b in zip(lo,hi)],.6,np.float32); s.S=None
    def khuc(s,a,b,ra,rb,k=.08):
        a=np.asarray(a,np.float32); b=np.asarray(b,np.float32); m=max(ra,rb)+k+.25
        i=np.maximum(0,((np.minimum(a,b)-m-s.lo)/s.vx).astype(int)); j=np.minimum(s.D.shape,((np.maximum(a,b)+m-s.lo)/s.vx).astype(int)+2)
        if np.any(j<=i): return
        sl=tuple(slice(p,q) for p,q in zip(i,j)); g=[(s.lo[t]+np.arange(i[t],j[t])*s.vx).astype(np.float32) for t in range(3)]
        P=np.stack(np.meshgrid(*g,indexing='ij'),-1)-a; d=b-a; t=np.clip(P@d/(d@d+1e-9),0,1); r=np.linalg.norm(P-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t); o=s.D[sl]; h=np.clip(.5+.5*(o-r)/k,0,1); s.D[sl]=o*(1-h)+r*h-k*h*(1-h)
    def chuoi(s,P,R,k=.08):
        for i in range(len(P)-1): s.khuc(P[i],P[i+1],R[i],R[i+1],k)
    def xong(s): s.S=gaussian_filter(s.D,1.)
    def do(s,p): return map_coordinates(s.S,((np.asarray(p)-s.lo)/s.vx).T,order=1,mode='nearest')
    def phap(s,p): e=s.vx; return dv(np.stack([s.do(p+np.eye(3)[k]*e)-s.do(p-np.eye(3)[k]*e) for k in range(3)],1))
    def ap(s,p,lan=6):  # keo diem ve dung mat da
        p=np.array(p,float)
        for _ in range(lan): p=p-s.phap(p)*(s.do(p)*.9)[:,None]
        return p,s.phap(p)
    def luoi(s,ten,m,mau):
        Vt,F,_,_=marching_cubes(s.S,0); W=Vt.astype(np.float32)*s.vx+s.lo; me=bpy.data.meshes.new(ten); me.from_pydata(W.tolist(),[],F[:,::-1].tolist()); me.materials.append(m); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
        a=me.color_attributes.new('mau','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.tile(np.array((*mau,1),np.float32),len(W)))
        for t,v in(('kim',.4),('nham',.5)): a=me.attributes.new(t,'FLOAT','POINT'); a.data.foreach_set('value',np.full(len(W),v,np.float32))
        o=bpy.data.objects.new(ten,me); C.objects.link(o); return o
# ===== vay =====
def mau_vay_(kieu):  # luoi mau mot vay: +x la mep tu do, z ra ngoai; tra ve dinh, o, do vien
    A,B=(13,9) if kieu=='lua' else (11,9); X=np.r_[np.linspace(0,.8,A-5),.88,.94,1.,1.,.97][:A]; U=np.array((-1,-.9,-.74,-.4,0,.4,.74,.9,1)); Vt=np.zeros((A,B,3)); ria=np.zeros((A,B))
    for i,t in enumerate(X):
        cuoi=i>=A-1
        for j,u in enumerate(U):
            if kieu=='lua': w=.5*(math.sin(math.pi*min(1,.22+t*.62))**.8)*(1-t**2.6)**.8+.012; x=t+.0*u; z=.30*t**2.0+.10*(1-u*u)*(1-t*.5)+.05*math.exp(-(u/.16)**2)*(1-t)
            else: w=.5*min(1,.72+.6*t)*(1-.55*muot(.55,1.04,t)**1.5); x=t-.20*t*u*u; z=.13*(1-u*u)*(1-.4*t)+.17*t+.05*math.exp(-(u/.2)**2)*(1-t)
            if cuoi: z-=.14
            if abs(u)==1: z-=.06
            Vt[i,j]=(x,u*w,z); ria[i,j]=max(muot(.70,.88,abs(u)),muot(.80,.93,t)) if kieu!='lua' else max(muot(.62,.9,abs(u)),muot(.72,.95,t))
    return Vt.reshape(-1,3),o_luoi(A,B),ria.ravel()
VAY_={k:mau_vay_(k) for k in('tron','lua')}
def rai_vay(G,kieu,goc,truc,ngoai,dai,rong,cao,mau,vien,rnd,kim=.72,om=None):  # rai n vay cung luc; om: da de vay uon om theo mat khoi
    goc=np.asarray(goc,float); n=len(goc)
    if not n: return
    Vt,F,ria=VAY_[kieu]; z=dv(ngoai); x=np.asarray(truc,float); x=dv(x-z*np.sum(x*z,1)[:,None]); y=np.cross(z,x); f=lambda a:np.broadcast_to(np.asarray(a,float),(n,))[:,None,None]
    P=goc[:,None]+x[:,None]*Vt[None,:,0:1]*f(dai)+y[:,None]*Vt[None,:,1:2]*f(rong); m=len(Vt)
    if om is not None: K=P.reshape(-1,3); d=np.clip(om.do(K),-.12,.3); K=K-om.phap(K)*(d*.88)[:,None]; P=K.reshape(P.shape)
    P=P+z[:,None]*Vt[None,:,2:3]*f(cao)
    mau=np.broadcast_to(np.asarray(mau,float),(n,3)); vien=np.broadcast_to(np.asarray(vien,float),(n,3)); r=ria[None,:,None]; t=Vt[None,:,0:1]
    c=mau[:,None]*(.32+.95*t)*(.7+.6*rnd[:,None,None]); c=c*(1-r)+vien[:,None]*r; g=np.stack([np.arange(n)[:,None]*.37+Vt[None,:,0]*.15,rnd[:,None]*9+Vt[None,:,1]*.15,np.zeros((n,m))],-1)
    G.them(P,(F[None]+np.arange(n)[:,None,None]*m).reshape(-1,4),c.reshape(-1,3),(kim*(1-ria)+ria)[None].repeat(n,0).ravel(),np.tile(.24+.06*(1-ria),n),g)
# ===== lon day nhu ngon lua (bom, chum duoi, chum khuyu, gai lung, sung) =====
LUA=[(0,(.028,.001,.002),.2),(.25,(.13,.002,.004),.3),(.48,(.46,.022,.005),.4),(.68,(.86,.16,.014),.55),(.84,(1.,.42,.07),.85),(1,(1.,.66,.22),1.)]
KIM_=[(0,(.24,.09,.012),.9),(.3,(.62,.32,.06),1.),(.7,(.95,.56,.13),1.),(1,(1.,.72,.26),1.)]
def lon(G,P,w,det=.4,mat_=(0,-1,0),mau=LUA,ran=5,N=30,M=36,nhon=.8,goc_=.55,xoan=0.,rn=0.,sau=.34):
    # P: diem dieu khien; w: nua be rong; mat_: huong mat det nhin ra; tiet dien det co ranh doc sau
    Q,L=catmull(P,M); t=np.linspace(0,1,M); T=dv(np.gradient(Q,axis=0)); z=np.broadcast_to(np.asarray(mat_,float),(M,3)); a=dv(np.cross(z,T)); b=np.cross(T,a)
    if xoan: g=(xoan*t)[:,None]; a,b=a*np.cos(g)+b*np.sin(g),b*np.cos(g)-a*np.sin(g)
    r=w*(goc_+(1-goc_)*muot(0,.28,t))*(1-t**1.7)**nhon+w*.012; q=np.linspace(0,TAU,N,endpoint=False)[None,:]
    ranh=np.abs(np.sin(q*ran/2+t[:,None]*1.3+rn))**.7; k=1-sau*(1-ranh)
    Vt=Q[:,None]+a[:,None]*(np.cos(q)*r[:,None]*k)[...,None]+b[:,None]*(np.sin(q)*r[:,None]*k*det)[...,None]
    tt=np.clip(t+(rn%1-.5)*.12,0,1); xs=[m[0] for m in mau]; c=np.stack([np.interp(tt,xs,[m[1][j] for m in mau]) for j in range(3)],1)[:,None]*(.35+.65*ranh)[...,None]*(.85+.3*(rn%1)); kim=np.interp(tt,xs,[m[2] for m in mau])
    go=np.stack([np.broadcast_to(t[:,None]*L,(M,N)),np.broadcast_to(q*.1,(M,N)),np.full((M,N),rn)],-1)
    G.them(Vt,o_luoi(M,N,True),c.reshape(-1,3),np.repeat(kim,N),.36,go)
DO_=[(0,(.02,.0,.001),.2),(.3,(.10,.001,.004),.3),(.62,(.34,.010,.006),.4),(.86,(.72,.09,.012),.6),(1,(1.,.42,.08),.95)]
CAM_=[(0,(.10,.012,.002),.6),(.3,(.42,.10,.010),.8),(.6,(.86,.36,.05),.95),(1,(1.,.72,.28),1.)]
DONG=[False]
def day_lua(p0,d,L,cong=(0,0,0),lech=(0,0,1),song=.12,pha=0.,ph=0.,n=6,vong=1.05):  # diem dieu khien cua mot lon: thang o goc, cong dan, dap dan theo pha
    t=np.linspace(0,1,n)[:,None]; d=dv(d); P=np.asarray(p0,float)+d*L*t+np.asarray(cong,float)*L*t**2+dv(lech)*L*song*np.sin(TAU*(t*vong-pha)+ph)*t**1.1
    return P+V(0,0,1)*L*.06*t**2*np.sin(TAU*(pha-.25*t)) if DONG[0] else P  # nhun tre them khi co chuyen dong
def ong_(G,P,R,mau,kim=1.,nham=.24,N=12,M=60):  # ong tron tron tru: rau, mong
    Q,L=catmull(np.c_[np.asarray(P,float),R],M); r=np.maximum(Q[:,3],.002); Q=Q[:,:3]; T=dv(np.gradient(Q,axis=0)); a=np.zeros_like(Q); v=dv(np.cross(T[0],(.13,.9,.4)))
    for i in range(M): v=dv(v-T[i]*(v@T[i])); a[i]=v
    b=np.cross(T,a); q=np.linspace(0,TAU,N,endpoint=False)[None,:]; Vt=Q[:,None]+(a[:,None]*np.cos(q)[...,None]+b[:,None]*np.sin(q)[...,None])*r[:,None,None]
    mau=np.asarray(mau,float); c=np.broadcast_to(mau,(M,3)) if mau.ndim==1 else np.stack([np.interp(np.linspace(0,1,M),np.linspace(0,1,len(mau)),mau[:,j]) for j in range(3)],1); G.them(Vt,o_luoi(M,N,True),np.repeat(c,N,0),kim,nham)
# ===== vat lieu: mau theo dinh, ke toi theo do khuat, canh loi mon sang =====
def vl_(ten,sau=.10,mu=1.6,toi=(.004,.004,.004),canh=.35,coat=.25,hat=.35,sang=0.):
    m=bpy.data.materials.new(ten); m.use_nodes=True; nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.12
    def at(t): a=N('ShaderNodeAttribute'); a.attribute_name=t; return a
    def tr(f,x,y,kieu='MIX'):
        n=N('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=kieu; L(f,n.inputs[0])
        for i,v in((6,x),(7,y)):
            if isinstance(v,tuple): n.inputs[i].default_value=(*v,1)
            else: L(v,n.inputs[i])
        return n.outputs[2]
    ao=N('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=sau; ao.samples=4; pw=N('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=mu; L(ao.outputs['AO'],pw.inputs[0]); c=tr(pw.outputs[0],toi,at('mau').outputs['Color'])
    ge=N('ShaderNodeNewGeometry'); mr=N('ShaderNodeMapRange'); mr.inputs[1].default_value=.52; mr.inputs[2].default_value=.62; mr.inputs[4].default_value=canh; L(ge.outputs['Pointiness'],mr.inputs[0]); c=tr(mr.outputs[0],c,(1.,.74,.32)); L(c,b.inputs['Base Color']); L(at('kim').outputs['Fac'],b.inputs['Metallic'])
    no=N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=14; no.inputs['Detail'].default_value=5; L(at('goc').outputs['Vector'],no.inputs['Vector']); r=N('ShaderNodeMapRange'); r.inputs[1].default_value=.3; r.inputs[2].default_value=.7; r.inputs[3].default_value=1-hat; r.inputs[4].default_value=1+hat*1.4; L(no.outputs['Fac'],r.inputs[0]); x=N('ShaderNodeMath'); x.operation='MULTIPLY'; L(r.outputs[0],x.inputs[0]); L(at('nham').outputs['Fac'],x.inputs[1]); L(x.outputs[0],b.inputs['Roughness'])
    if sang: L(c,b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=sang
    return m
# ===== may anh, anh sang =====
def canh_(goc,ngua,hop,px,mau,cat=None):
    a,e=math.radians(goc),math.radians(ngua); f=V(-math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),-math.sin(e)); ph=V(math.cos(a),math.sin(a),0); tr=np.cross(ph,f); u0,u1,v0,v1=cat or hop; c=ph*(u0+u1)/2+tr*(v0+v1)/2
    cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); C.objects.link(cam); S.camera=cam; cd.type='ORTHO'; cd.sensor_fit='HORIZONTAL'; cd.ortho_scale=u1-u0; cd.clip_end=100; cam.location=Vector(c-f*30); cam.rotation_euler=Matrix((ph,tr,-f)).transposed().to_euler()
    R=S.render; S.render.engine='CYCLES'; S.cycles.device='CPU'; R.threads_mode='FIXED'; R.threads=8; S.cycles.samples=mau; S.cycles.use_denoising=True; S.cycles.max_bounces=4; S.cycles.adaptive_threshold=.02; S.cycles.sample_clamp_indirect=5
    R.resolution_x=px; R.resolution_y=int(round(px*(v1-v0)/(u1-u0))); R.film_transparent=True; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.look='None'; S.view_settings.exposure=0
    wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; W,H=512,256; t,p=np.meshgrid(np.linspace(0,1,W),np.linspace(-1,1,H)); h=np.zeros((H,W,3),np.float32)+np.array((.035,.04,.055),np.float32)
    g0=(.75+(goc)/360)%1  # huong ve may anh trong ban do moi truong
    def vet(u,v,du,dv_,c_,k): d=np.abs((t-(g0+u)+.5)%1-.5); h[...]+=(np.exp(-(d/du)**4-((p-v)/dv_)**4)*k)[...,None]*np.array(c_,np.float32)
    for x in ANH_MT: vet(*x)
    im=bpy.data.images.new('hdr',W,H,float_buffer=True); im.pixels.foreach_set(np.concatenate([h,np.ones((H,W,1),np.float32)],-1).astype(np.float32).ravel()); im.update(); nt=wd.node_tree; en=nt.nodes.new('ShaderNodeTexEnvironment'); en.image=im; bg=next(n for n in nt.nodes if n.type=='BACKGROUND'); nt.links.new(en.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=1
    tam=ph*(hop[0]+hop[1])/2+tr*(hop[2]+hop[3])/2
    for (x,y,z),kich,cong,mu in DEN:  # x: phai anh, y: len, z: ve may anh
        L=bpy.data.lights.new('l','AREA'); L.size=kich; L.energy=cong; L.color=mu; o=bpy.data.objects.new('l',L); C.objects.link(o); p_=tam+ph*x+tr*y-f*z; o.location=p_; o.rotation_euler=Vector(tam-p_).to_track_quat('-Z','Y').to_euler()
    return ph,tr
# vet sang moi truong: (lech ngang quanh huong may anh, cao, rong, cao, mau, do manh)
ANH_MT=[(.10,.45,.05,.22,(1,.93,.8),5),(-.13,.30,.03,.35,(1,.88,.68),3.2),(.26,.15,.03,.45,(1,.7,.4),2.6),(-.30,.1,.035,.45,(.5,.75,1),2.6),(.5,.6,.35,.18,(.8,.9,1),1.6),(0,-.65,.3,.14,(1,.45,.16),.55),(0,.95,.6,.10,(1,1,1),2.4)]
DEN=[((4.5,7,8),3.,1500,(1,.93,.82)),((-8,2,6),5.,320,(.75,.85,1)),((-5,6,-7),3.,850,(.55,.78,1)),((7,3,-6),2.5,1300,(1,.66,.32)),((0,-7,3),5.,160,(1,.5,.22))]
