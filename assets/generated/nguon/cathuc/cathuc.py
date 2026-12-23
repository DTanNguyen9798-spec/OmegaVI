# Huong moi: ca ta thuc, kich tinh, cho nguoi lon. Than nan bang truong khoang cach (SDF), cham noi that, kim loai co gi toi trong khe.
# python cathuc.py 1 <thu muc ra> <loai: com|map|rongdau> [so khung] [px] [khung le]
import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cabien.py'),encoding='utf8').read().split('\nif TEN in F: chay(')[0])
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates,gaussian_filter
from mathutils import noise
# ===== nan khoi =====
class Nan:  # luoi nua ben (truc doi xung y, y>=0), don vi cung hinh
    def __init__(s,lo,hi,vx): s.lo=np.array(lo,np.float32); s.vx=vx; s.n=[int((b-a)/vx)+1 for a,b in zip(lo,hi)]; s.D=np.full(s.n,9.,np.float32); s.V=np.full(s.n,9.,np.float32)
    def hop(s,a,b,m):
        i=[max(0,int((a[k]-m-s.lo[k])/s.vx)) for k in range(3)]; j=[min(s.n[k],int((b[k]+m-s.lo[k])/s.vx)+2) for k in range(3)]; sl=tuple(slice(p,q) for p,q in zip(i,j))
        return sl,np.meshgrid(*[(s.lo[k]+np.arange(i[k],j[k])*s.vx).astype(np.float32) for k in range(3)],indexing='ij')
    def gop(s,sl,d,k,vang=False,tru=False):
        a=s.D[sl]
        if tru: h=np.clip(.5-.5*(d+a)/k,0,1); s.D[sl]=a*(1-h)-d*h+k*h*(1-h)
        else:
            h=np.clip(.5+.5*(a-d)/k,0,1); s.D[sl]=a*(1-h)+d*h-k*h*(1-h)
            if vang: s.V[sl]=np.minimum(s.V[sl],d)
    def el(s,c,r,rot=(0,0,0),k=.08,**o):
        R=np.array(Euler(rot).to_matrix()); m=max(r); sl,(X,Y,Z)=s.hop([v-m for v in c],[v+m for v in c],k+.12); P=np.stack([X-c[0],Y-c[1],Z-c[2]],-1)@R.astype(np.float32); r=np.array(r,np.float32); k0=np.linalg.norm(P/r,axis=-1); k1=np.linalg.norm(P/r**2,axis=-1)+1e-6; s.gop(sl,k0*(k0-1)/k1,k,**o)
    def ong(s,pts,rs,k=.05,det=1,**o):
        n=(len(pts)-1)*5; T=np.linspace(0,1,n+1); Q=np.array([spl(pts,t) for t in T]); R=np.interp(T*(len(rs)-1),range(len(rs)),rs); m=max(rs); sl,(X,Y,Z)=s.hop(Q.min(0)-m,Q.max(0)+m,k+.08); P=np.stack([X,Y,Z],-1); d=np.full(X.shape,9.,np.float32)
        for i in range(n):
            a,b=Q[i].astype(np.float32),(Q[i+1]-Q[i]).astype(np.float32); t=np.clip((P-a)@b/(b@b+1e-9),0,1); d=np.minimum(d,np.linalg.norm(P-a-t[...,None]*b,axis=-1)-(R[i]+(R[i+1]-R[i])*t))
        s.gop(sl,d,k,**o)
    def luoi(s,ten,m,cham=None,mau=None):  # cham(P,N)->do noi; mau(P,N,vang)->mau tuyen tinh
        D=np.concatenate([s.D[:,:0:-1],s.D],1); lo=s.lo.copy(); lo[1]=-(s.n[1]-1)*s.vx+s.lo[1]
        V,F_,_,_=marching_cubes(gaussian_filter(D,.7),0); V=V.astype(np.float32); W=V*s.vx+lo
        tri=W[F_]; fn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]); N=np.zeros_like(W)
        for q in range(3): np.add.at(N,F_[:,q],fn)
        N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
        if (N*(W-W.mean(0))).sum()<0: N=-N; F_=F_[:,::-1]
        I=np.stack([V[:,0],np.abs(W[:,1]-s.lo[1])/s.vx,V[:,2]]); va=map_coordinates(s.V,I,order=1,mode='nearest')
        C=mau(W,N,va) if mau else None
        if cham is not None: W=W+N*cham(W,N,va)[:,None]
        me=bpy.data.meshes.new(ten); me.vertices.add(len(W)); me.vertices.foreach_set('co',W.astype(np.float32).ravel()); me.loops.add(len(F_)*3); me.loops.foreach_set('vertex_index',F_.astype(np.int32).ravel()); me.polygons.add(len(F_)); me.polygons.foreach_set('loop_start',np.arange(0,len(F_)*3,3,dtype=np.int32)); me.update(calc_edges=True)
        if C is not None: a=me.color_attributes.new('mau','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([C[:,:3],np.ones((len(C),1))],1).astype(np.float32).ravel())
        if C is not None and C.shape[1]>3: b=me.attributes.new('kim','FLOAT','POINT'); b.data.foreach_set('value',C[:,3].astype(np.float32))
        o=add(ten,me,m); smooth(o); return o
def nuong(objs,_n=nuong):  # ghi vi tri goc de van da bam theo than khi uon
    _n(objs)
    for o in objs: a=o.data.attributes.new('goc','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',toa(o).ravel())
def vl(ten,mau=None,metal=1,rough=.25,gi=(.02,.006,.002),sau=.1,mu=1.6,canh_=.5,coat=.0,thuoc=False,e=0,bump=None,da=0):
    # vat lieu cham: khe toi theo do khuat (AO), canh loi sang mon, do bong khong deu
    m,b,nt=mat(ten,mau or(1,1,1),metal,rough,Coat_Weight=coat,Coat_Roughness=.08); L=nt.links.new; N=nt.nodes.new
    ao=N('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=sau; ao.samples=6; pw=N('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=mu; L(ao.outputs['AO'],pw.inputs[0])
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*gi,1); L(pw.outputs[0],mx.inputs[0]); src=None
    if thuoc: a=N('ShaderNodeAttribute'); a.attribute_name='mau'; src=a.outputs['Color']; k=N('ShaderNodeAttribute'); k.attribute_name='kim'; L(k.outputs['Fac'],b.inputs['Metallic'])
    if src: L(src,mx.inputs[7])
    else: mx.inputs[7].default_value=(*(mau or(1,1,1)),1)
    ge=N('ShaderNodeNewGeometry'); mr=N('ShaderNodeMapRange'); mr.inputs[1].default_value=.51; mr.inputs[2].default_value=.6; mr.inputs[4].default_value=canh_; L(ge.outputs['Pointiness'],mr.inputs[0])
    m2=N('ShaderNodeMix'); m2.data_type='RGBA'; m2.inputs[7].default_value=(1,.86,.5,1); L(mr.outputs[0],m2.inputs[0]); L(mx.outputs[2],m2.inputs[6]); L(m2.outputs[2],b.inputs['Base Color'])
    gc=N('ShaderNodeAttribute'); gc.attribute_name='goc'; gc=gc.outputs['Vector']
    n=N('ShaderNodeTexNoise'); L(gc,n.inputs[0]); n.inputs['Scale'].default_value=22; n.inputs['Detail'].default_value=6; r=N('ShaderNodeMapRange'); r.inputs[3].default_value=rough*.65; r.inputs[4].default_value=rough*1.5; L(n.outputs[0],r.inputs[0]); L(r.outputs[0],b.inputs['Roughness'])
    if bump: bu=N('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.006; n2=N('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=55; n2.inputs['Detail'].default_value=5; L(gc,n2.inputs[0]); L(n2.outputs[0],bu.inputs['Height']); L(bu.outputs[0],b.inputs['Normal'])
    if da:  # da that: dom loang dam nhat va hat san nho theo vi tri goc
        n3=N('ShaderNodeTexNoise'); L(gc,n3.inputs[0]); n3.inputs['Scale'].default_value=26; n3.inputs['Detail'].default_value=7; n3.inputs['Roughness'].default_value=.65; r3=N('ShaderNodeMapRange'); r3.inputs[1].default_value=.36; r3.inputs[2].default_value=.66; r3.inputs[3].default_value=.22; r3.inputs[4].default_value=1.25; L(n3.outputs[0],r3.inputs[0])
        mu_=N('ShaderNodeVectorMath'); mu_.operation='SCALE'; L(m2.outputs[2],mu_.inputs[0]); L(r3.outputs[0],mu_.inputs['Scale']); L(mu_.outputs[0],b.inputs['Base Color'])
        v=N('ShaderNodeTexVoronoi'); L(gc,v.inputs[0]); v.inputs['Scale'].default_value=da; bu=N('ShaderNodeBump'); bu.invert=True; bu.inputs['Strength'].default_value=.75; bu.inputs['Distance'].default_value=.006; L(v.outputs['Distance'],bu.inputs['Height']); L(bu.outputs[0],b.inputs['Normal'])
    if e: L(m2.outputs[2],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=e
    return m
VANG=(1.0,.60,.14)
def mat_that(p,nhin,r,mong,khe=.35,con=.38,sangmat=.5,ten='mat',vanh=None,sau=.0):  # mat that: nho, det, mong co tia, con nguoi khe dung hoac tron
    q=Vector(nhin).normalized(); d=q.to_track_quat('Z','Y').to_matrix(); A,B=80,96; V=[];uv=[]
    for i in range(A):
        g=math.pi*i/(A-1)*.62
        for j in range(B): a=2*math.pi*j/B; V.append(Vector(p)+d@Vector((math.sin(g)*math.cos(a),math.sin(g)*math.sin(a),math.cos(g)*.6-.25-sau))*r); uv.append((j/B,i/(A-1)))
    T,G=np.meshgrid(np.linspace(0,2*np.pi,512),np.linspace(0,1,256)); tia=.55+.45*np.sin(T*37+np.sin(T*11)*2)*np.sin(T*23+1); rr=np.sin(G*np.pi*.62); xx,yy=rr*np.cos(T),rr*np.sin(T)
    c=nen([(0,mong[0]),(.5,mong[1]),(.8,mong[2]),(1,'#050204')],np.clip(rr/.9,0,1))*(.55+.6*tia)[...,None]; dp=np.hypot(xx/khe,yy)/con; c=c*mem(dp,.9,1.12)[...,None]; c=c*(1-mem(rr,.8,.93))[...,None]
    o=luoi2(ten,V,uv,A,B,chat('mt'+str(rs.randint(1e6)),c,rough=.05,e=sangmat,coat=1,vien=0,net=False),True)
    if vanh: pts=[Vector(p)+d@Vector((math.cos(a)*r*.98,math.sin(a)*r*.98,-r*.12)) for a in np.linspace(0,2*np.pi,25)]; ong(ten,pts,[r*.16]*25,vanh,10)
def mau_vay(X,Q,co,w=1.):  # vay xep lop dang ngoi: cao o mep sau, moi vay lech sang rieng
    a=X*co; b=Q*co*.32*w; r=np.floor(b); a=a+(r%2)*.5; fa=a-np.floor(a); fb=b-r-.5; cung=np.clip(1-(fa-.0)-(2*fb)**2*.35,0,1); h=np.clip(1-np.hypot((fa-.42)*1.0,fb*1.05)*1.75,0,1)**.5; rn=np.modf(np.abs(np.sin(np.floor(a)*127.1+r*311.7))*43758.5)[0]; return h,rn
def the_gioi3(am=True):  # phong chup: toi, vai dai den gat de kim loai co vet choi
    wd=bpy.data.worlds.new('w3'); S.world=wd; wd.use_nodes=True; W,H=512,256; t,p=np.meshgrid(np.linspace(0,1,W),np.linspace(-1,1,H)); a=np.zeros((H,W,3),np.float32)+np.array([.02,.03,.07] if not am else [.05,.025,.02])
    def den(u,v,du,dv,c,k): a[...]+= (np.exp(-(np.minimum(np.abs(t-u),1-np.abs(t-u))/du)**4-((p-v)/dv)**4)*k)[...,None]*np.array(c)
    for q in range(6): den(q/6+.05,.52,.05,.09,(1,.95,.85),5)
    den(.5,.93,.6,.12,(1,1,1),3.2); den(.2,.12,.03,.35,(1,.7,.35) if am else (.4,.8,1),3); den(.7,.12,.04,.35,(1,.75,.4) if am else(.5,.85,1),3); den(.45,-.55,.3,.12,(.9,.25,.05) if am else(.1,.3,.8),.9)
    i=bpy.data.images.new('hdr',W,H,float_buffer=True); i.pixels.foreach_set(np.concatenate([a,np.ones((H,W,1))],-1).astype(np.float32).ravel()); i.update(); nt=wd.node_tree; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=i; bg=next(n for n in nt.nodes if n.type=='BACKGROUND'); nt.links.new(e.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=1
def canh3(goc,px,rong,cao,am,ven,mau=40):
    canh(goc,px,rong,cao,am,ven,mau)
    for o in list(C.objects):
        if o.type=='LIGHT': bpy.data.objects.remove(o)
    the_gioi3(am); area((-.3,-2.6,3.2),(0,0,0),1.0,75,(1,.95,.86)); area((-1.8,2.2,1.6),(0,0,.05),.7,170,ven); area((2.0,2.2,1.2),(0,0,.05),.7,150,ven); area((.2,.4,-2.6),(0,0,0),1.2,30,ven); S.cycles.max_bounces=5
W_=lambda X:X.shape[1]
H_=lambda X:X.shape[0]
# ===== 1. ca nho: ca trich bac, lung xanh den van song =====
def c_com():
    P=[(-.36,.018,-.022,.012),(-.28,.036,-.042,.022),(-.12,.078,-.092,.045),(.06,.1,-.125,.06),(.2,.094,-.118,.06),(.31,.07,-.09,.05),(.39,.042,-.06,.036),(.44,.018,-.036,.02),(.455,.0,-.022,.008)]
    def ve(X,Q,Z,S):
        g=mang(X,Q,.225,.055); dau=mem(g,-.004,.012); h,rn=mau_vay(X,Q,52,1.1); c=nen([(-1,'#e9eef2'),(-.5,'#c9d6de'),(-.05,'#8fb0c2'),(.2,'#46b4de'),(.34,'#0d62a4'),(1,'#072a5e')],S+.02*np.sin(X*40))
        k=(1-dau); c=c*(1-k*.0)[...,None]*(1+k*(rn-.5)*.55*(S<.35))[...,None]; c=c*(1-k*.45*(1-mem(h,.0,.5)))[...,None]
        s=np.sin(X*78+4.5*np.sin(Q*7+X*9)+2*np.sin(X*23)); c=pha(c,hx('#021018'),.85*mem(s,.1,.5)*mem(S,.3,.5)); c=pha(c,hx('#38e0c8'),.55*np.exp(-((S-.3)/.05)**2)*(.6+.4*rn))
        for i in range(7): c=pha(c,hx('#050b14'),k*.8*np.exp(-((X-.17+i*.062)/.010)**2-((S-.12)/.075)**2))
        tia_=.5+.5*np.sin(np.arctan2(Z+.01,X-.33)*46+np.sin(X*90)); nap=dau*mem(-X,-.315,-.27)*mem(-np.abs(Q+.1),-.75,-.45); c=pha(c,c*.55,nap*tia_*.6); c=pha(c,hx('#ffd98a'),nap*.35*(1-tia_)); dm=nhieu2(W_(X),H_(X),160,70,8); c=c*(1-dau*.35*mem(dm,.55,.75))[...,None]
        c=pha(c,hx('#041018'),.95*np.exp(-(g/.0045)**2)*mem(Q,-.85,-.6)*(1-mem(Q,.45,.7))); g2=mang(X,Q,.262,.03); c=pha(c,c*.35,.7*np.exp(-(g2/.003)**2)*mem(Q,-.75,-.5)*(1-mem(Q,.1,.35)))
        c=pha(c,c*.4,dau*.5*np.exp(-((Q+.28-.5*(X-.33))/.03)**2)*mem(X,.27,.3)); kim=np.where(S<.32,.92,.5); return dict(mau=np.clip(c,0,1),cao=h*(1-dau)+dau*(.75+.2*np.exp(-((g-.02)/.014)**2)-.35*np.exp(-(g2/.006)**2)*mem(Q,-.75,-.5)*(1-mem(Q,.1,.35))-.12*nap*tia_),kim=kim,net=False)
    than('than',P,ve,2000,760,220,110,rough=.24,bump=1.0,e=.03,coat=.35,vien=.35)
    cs=[(0,'#1a5a86'),(.45,'#3aa0c8'),(.8,'#e8c860'),(1,'#fff0a8')]; k=dict(day=.004,rang=.02,mau_tia=.3,e=.22)
    mo=np.linspace(.92,.45,64)[:,None]*np.ones((1,8)); k['mo']=mo
    vay('duoi',[(-.345,0,.018),(-.35,0,-.02)],[(-.56,0,.155),(-.5,0,.085),(-.415,0,0),(-.5,0,-.09),(-.57,0,-.165)],cs,22,rung=(0,.05,0),**k); vay('lung',[(-.06,0,.082),(.09,0,.1)],[(-.13,0,.115),(-.05,0,.155),(.05,0,.185)],cs,11,rung=(0,.02,0),**k); vay('bung',[(-.24,0,-.06),(-.09,0,-.1)],[(-.29,0,-.095),(-.2,0,-.125),(-.12,0,-.145)],cs,9,rung=(0,.02,0),**k)
    hai(lambda s:vay('nguc',[(.19,s*.05,-.07),(.185,s*.046,-.092)],[(.02,s*.115,-.11),(.03,s*.11,-.145),(.09,s*.09,-.15)],cs,8,rung=(0,s*.03,.03),tre=.8,**k))
    for s in(-1,1): mat_that((.348,s*.0425,.004),(.18,s*1,.12),.021,('#fff4c8','#e8c45a','#7a5a18'),1,.5,.12,vanh=mat('vm',(.55,.62,.66),1,.25)[0])
    ong('moi',[(.375,-.034,-.05),(.425,-.018,-.03),(.452,0,-.016),(.425,.018,-.03),(.375,.034,-.05)],[.002,.005,.006,.005,.002],mat('mm',(.25,.3,.34),1,.3)[0],10)
# ===== 2. ca lon: ca map vang cham noi =====
def c_map():
    P=[(-.45,.02,-.018,.016),(-.36,.032,-.03,.03),(-.22,.07,-.065,.058),(-.04,.128,-.12,.1),(.12,.148,-.135,.118),(.26,.132,-.112,.112),(.37,.102,-.075,.092),(.46,.066,-.03,.064),(.53,.034,-.002,.036),(.565,.014,.008,.012)]
    G=Nan((-.52,-.004,-.24),(.6,.2,.24),.0026); X=G.lo[0]+np.arange(G.n[0])*G.vx; T=np.array([cr(P,min(max(x,-.45),.565)) for x in X],np.float32); Y,Z=np.meshgrid(G.lo[1]+np.arange(G.n[1])*G.vx,G.lo[2]+np.arange(G.n[2])*G.vx,indexing='ij')
    for i,x in enumerate(X):
        t,d,w=T[i]; c,h=(t+d)/2,max(.003,(t-d)/2); w=max(.003,w); zz=Z-c; k0=(np.abs(Y/w)**2.15+np.abs(zz/h)**2.15)**(1/2.15); G.D[i]=(k0-1)*min(w,h)+max(0,x-.565,-.45-x)
    # go may, ham, hoc mat, khe mang, mieng ha
    G.ong([(.3,.1,.07),(.385,.088,.06),(.46,.06,.045),(.52,.028,.03)],[.004,.016,.014,.004],.02,vang=True)
    G.ong([(.17,.07,-.12),(.27,.085,-.115),(.36,.07,-.1),(.42,.03,-.088),(.435,-.02,-.086)],[.02,.034,.03,.022,.02],.02)
    M_=[(.455,-.02,-.052),(.44,.035,-.055),(.39,.068,-.063),(.32,.09,-.068),(.255,.108,-.05)]
    G.ong([(.47,-.02,-.05),(.44,.02,-.055),(.38,.045,-.066),(.31,.06,-.07),(.26,.09,-.055)],[.014,.024,.03,.024,.006],.008,tru=True); G.el((.36,0,-.068),(.115,.08,.036),k=.01,tru=True); G.el((.4,.088,.03),(.021,.014,.015),k=.008,tru=True); G.el((.5,.045,.016),(.012,.012,.006),(0,0,-.6),k=.006,tru=True)
    G.ong([(M_[0][0]+.006,-.01,-.034),(.445,.04,-.037),(.39,.075,-.041),(.32,.098,-.042),(.25,.114,-.036)],[.008,.009,.01,.009,.004],.01,vang=True)
    for i in range(5): x=.225-i*.026; q=.06-.003*i; G.ong([(x+.012,cr(P,x)[2]*.86+.003,q),(x-.004,cr(P,x)[2]*1.0+.003,.0),(x+.006,cr(P,x)[2]*.86+.003,-.06)],[.002,.0052,.002],.005,tru=True)
    # hoa van: may cuon va giap mieng, cham sau
    W,H=2400,900
    def hoa(net,xoan):
        for x,y,R0,ch,g in((.47,.53,.075,1,.3),(.345,.5,.055,-1,2.8),(.245,.5,.036,1,.3)):
            xoan(x,y,R0,g,ch,1.45,.0095*(R0/.07)**.6); xoan(x+R0*.9,y+.2,R0*.42,g+2,-ch,1.1,.006); xoan(x-R0*.8,y-.2,R0*.42,g+4,-ch,1.1,.006)
            for u in(-1,1): net([(x-R0*1.5,y+u*.08),(x-R0*.8,y+u*.27),(x+R0*.4,y+u*.31),(x+R0*1.35,y+u*.12)],.007,.0015); net([(x-R0*1.2,y+u*.3),(x-R0*.2,y+u*.4),(x+R0*1.1,y+u*.32)],.005,.001)
        for x in(.55,.565): net([(x,.02),(x+.02,.3),(x+.012,.5),(x+.02,.7),(x,.98)],.004)
        for x in(.205,.195): net([(x,.02),(x-.012,.5),(x,.98)],.003)
        for i in range(7): x=.02+i*.026; net([(x,.02),(x+.018,.5),(x,.98)],.0035)
        for u in(-1,1): net([(.70,.5+u*.42),(.80,.5+u*.33),(.88,.5+u*.36)],.006,.001); net([(.76,.5+u*.45),(.84,.5+u*.42),(.95,.5+u*.38)],.005,.001)
    hh=ve_hoa(W,H,hoa); hh=mo_(hh,7); hh=mem(hh,.12,.8); quanh=mo_(hh,18)
    vx_,_r=mau_vay(np.linspace(-.45,.565,W)[None]*np.ones((H,1)),np.linspace(-1,1,H)[:,None]*np.ones((1,W)),30,1.2)
    def lay(a,P_):
        t=np.array([np.interp(P_[:,0],X,T[:,k]) for k in range(3)]); q=np.arctan2(P_[:,2]-(t[0]+t[1])/2,np.abs(P_[:,1])*(t[0]-t[1])/2/np.maximum(t[2],1e-3))/np.pi*2; return map_coordinates(a,[np.clip((q+1)/2,0,1)*(H-1),np.clip((P_[:,0]+.45)/1.015,0,1)*(W-1)],order=1),q
    def cham(p,n,va): h,q=lay(hh,p); r,_=lay(quanh,p); vv,_=lay(vx_,p); b=np.array([noise.noise(Vector(v)*34) for v in p.tolist()]) if False else np.sin(p[:,0]*310)*np.sin(p[:,2]*290+p[:,1]*200)*.12; return .0065*h-.0045*np.clip(r*1.6,0,1)*(1-h)+.0035*vv*(1-h)*mem(np.abs(q),.66,.5)*mem(p[:,0],-.2,-.16)*(1-mem(p[:,0],.1,.115))+.0005*b
    def mau(p,n,va):
        h,q=lay(hh,p); c=np.array(VANG)*np.ones((len(p),1)); d=mem(p[:,2],-.02,-.09)[:,None]; c=c*(1-.0*d); lo=mem(np.abs(p[:,1]),.074,.06)*(p[:,2]<-.045)*(p[:,2]>-.095)*(p[:,0]>.26)*(p[:,0]<.45); c=np.where(lo[:,None]>.3,np.array([.09,.002,.004]),c); xa=((1-h)*mem(np.abs(q),.62,.3)*mem(p[:,0],-.2,-.16)*(1-mem(p[:,0],.1,.115)))[:,None]; c=c*(1-xa)+np.array([.30,.055,.012])*xa; return np.concatenate([c,np.where(lo>.3,0,1)[:,None]],1)
    G.luoi('than',vl('vangm',rough=.2,sau=.035,mu=1.7,gi=(.10,.022,.004),canh_=.55,thuoc=True),cham,mau)
    ong('hong',[(.24,0,-.07),(.3,0,-.074),(.37,0,-.076),(.425,0,-.074)],[.03,.05,.044,.02],mat('hongm',(.10,.001,.004),0,.45,Coat_Weight=.4)[0],24)
    ng=mat('nga',(.86,.82,.7),0,.16,Coat_Weight=1)[0]
    for u in(-1,1):
        for i in range(11):
            t=(i+1.0)/11.6; a=spl(M_,t); L=(.046-.02*t)*(1 if i%2 else .72)
            for z0,dz,kk in((-.04,-1,1.05),(-.093,1,.6)): b=Vector((a[0]-.004-(0 if dz<0 else .009),u*(max(a[1],.004)*.93),z0)); ong('rang' if dz<0 else 'rang2',[b,b+Vector((.002,u*.002,dz*L*.55*kk)),b+Vector((-.007,-u*.004,dz*L*kk))],[.0088-.003*t,.0058-.002*t,.0004],ng,8)
        mat_that((.402,u*.0835,.031),(.25,u*1,.12),.0165,('#ffdf6a','#ff7a10','#7a1200'),.32,.5,.9,vanh=vl('vm',(.3,.1,.02),1,.3,sau=.02))
    kv=vl('vangv',VANG,rough=.22,sau=.03,mu=1.8,gi=(.10,.022,.004),canh_=.5)
    def vaykl(ten,goc,vien,day,rung=(0,0,0),tre=0,N=60,M=200,gan=9):  # vay kim loai day kieu canh ga, cham gan noi va vien
        V=[];uv=[];at=[]; K=2*N
        for i in range(M+1):
            t=i/M; a,b=spl(goc,t),spl(vien,t); a2,b2=spl(goc,min(1,t+.02)),spl(vien,min(1,t+.02)); a1,b1=spl(goc,max(0,t-.02)),spl(vien,max(0,t-.02)); n=np.cross(b-a,(a2-a1)+(b2-b1)); n=n/(np.linalg.norm(n)+1e-9)
            for j in range(K):
                s=j/N if j<=N else 2-j/N; m=1 if j<=N else -1; mep=min(1,max(0,math.sin(math.pi*min(.999,max(.001,t))))/.35)**.5; d=day*(1-.8*s)*mep
                g=(t*gan+.35*math.sin(s*5))%1; r=math.exp(-((g-.5)/.17)**2); vi=mem(s,.86,.9)-mem(s,.97,1); r2=(r*(1-mem(s,.76,.82))*mem(s,.12,.2)*.0045+vi*.0045)*min(1,mep*1.5); V.append(a+(b-a)*s+n*m*(d*math.sqrt(max(0,1-s**6))+r2*(s<.999))); uv.append((t,s)); at.append(s)
        o=luoi2(ten,V,uv,M+1,K,kv,True,{'fs':at}); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); o['rung']=rung; o['tre']=tre
    vaykl('duoi',[(-.4,0,.03),(-.44,0,0),(-.4,0,-.028)],[(-.63,0,.31),(-.5,0,.12),(-.47,0,.0),(-.51,0,-.1),(-.585,0,-.215)],.016,(0,.03,0),gan=12)
    vaykl('lung',[(.0,0,.13),(.15,0,.148)],[(-.105,0,.34),(-.07,0,.355),(-.03,0,.325)],.017,gan=7); vaykl('lung2',[(-.27,0,.05),(-.21,0,.066)],[(-.315,0,.1),(-.3,0,.108),(-.28,0,.1)],.008,gan=3); vaykl('hau',[(-.29,0,-.045),(-.22,0,-.06)],[(-.335,0,-.1),(-.32,0,-.108),(-.295,0,-.1)],.008,gan=3)
    for u in(-1,1): vaykl('nguc',[(.03,u*.09,-.085),(.15,u*.095,-.09)],[(-.14,u*.31,-.24),(-.115,u*.325,-.255),(-.06,u*.3,-.24)],.016,(0,u*.0,.03),.8,gan=7)
# ===== 3. trum: dau rong cham, mieng hung =====
def luaa(ten,pts,w,m,det=.42,ran=4,xoay=(0,0,1),N=40,mui=.03):  # lon bom chay nhu lua, tiet dien det co ranh doc nhu go cham
    P=np.array([spl(pts,t) for t in np.linspace(0,1,44)]); V=[];uv=[]
    for i,p in enumerate(P):
        t=i/43; tg=P[min(i+1,43)]-P[max(i-1,0)]; tg/=np.linalg.norm(tg)+1e-9; a=np.cross(tg,np.array(xoay,float)); a/=np.linalg.norm(a)+1e-9; b=np.cross(a,tg); r=w*(mui+(1-t)**.75*(1-math.exp(-t*9)*.35))*(1+.25*math.sin(math.pi*min(1,t*1.4)))
        for j in range(N): q=2*math.pi*j/N; g=1-.27*(1-abs(math.sin(q*ran/2+t*1.5)))**2.2; V.append(p+a*math.cos(q)*r*g+b*math.sin(q)*r*det*g); uv.append((t,j/N))
    return luoi2(ten,V,uv,44,N,m,True)
RM=[(.006,.13,.115),(.03,.16,.06),(.95,.028,.012),(1,.33,.02),VANG]  # da, anh vay, bom trong, bom giua
def c_rong():
    class T:  # chuyen (x,y,z) cu -> luoi (y,x,z)
        def __getattr__(s,k):
            f=getattr(G2,k)
            if k=='el': return lambda c,r,rot=(0,0,0),**o: f((c[1],c[0],c[2]),(r[1],r[0],r[2]),(rot[1],rot[0],-rot[2]) if any(rot) else rot,**o)
            return lambda p,r,**o: f([(q[1],q[0],q[2]) for q in p],r,**o)
    global G2; G2=Nan((-2.1,-.02,-.8),(.95,1.05,1.35),.0145); g=T()
    g.el((0,.2,.3),(.5,.62,.5)); g.el((0,-.7,.24),(.3,.95,.24),k=.15); g.el((.17,-.95,.13),(.2,.8,.17),k=.1); g.el((.13,-1.62,.3),(.2,.24,.2),k=.08); g.el((0,-1.78,.2),(.15,.14,.13),k=.06)
    g.el((.42,.05,.02),(.3,.42,.36),k=.12); g.ong([(.0,.3,.2),(0,.9,.1)],[.55,.5],k=.2)
    # hoc mat sau, xuong may, go ma, song mui, canh mui
    g.ong([(.16,-.5,.44),(.34,-.6,.4),(.5,-.38,.33),(.58,-.1,.36)],[.05,.075,.08,.05],k=.05); g.el((.41,-.36,.51),(.17,.2,.13),(0,0,.5),k=.05,tru=True)
    g.ong([(.07,-.88,.46),(.2,-.74,.6),(.4,-.55,.68),(.57,-.25,.74),(.7,.1,.9),(.74,.4,1.12)],[.05,.1,.13,.12,.08,.015],k=.035,vang=True); g.ong([(.1,-.72,.62),(.28,-.55,.78),(.46,-.25,.9),(.5,.1,1.08)],[.03,.06,.06,.01],k=.03,vang=True)
    for i in range(6): y=-.78-.125*i; g.ong([(-.02,y-.03,.5-.022*i),(.14,y-.02,.485-.022*i),(.27,y+.05,.36-.015*i),(.34,y+.12,.22)],[.032,.036,.03,.01],k=.022)
    g.ong([(.33,-1.52,.36),(.3,-1.74,.42),(.17,-1.86,.4),(.08,-1.8,.3),(.17,-1.8,.24),(.3,-1.7,.26)],[.05,.06,.055,.045,.04,.03],k=.03,vang=True); g.el((.22,-1.75,.33),(.085,.12,.06),k=.03,tru=True); g.ong([(.33,-1.55,.4),(.44,-1.35,.46),(.5,-1.15,.62)],[.05,.045,.005],k=.03,vang=True)
    g.ong([(.36,-1.0,.16),(.5,-.6,.18),(.62,-.2,.2),(.76,.15,.36),(.84,.4,.6)],[.03,.07,.08,.06,.008],k=.035,vang=True)
    # moi tren vien vang, nhech lo rang nanh
    g.ong([(-.02,-1.88,.1),(.16,-1.84,.07),(.29,-1.68,.1),(.32,-1.45,.02),(.35,-1.2,.1),(.38,-.9,.03),(.44,-.6,.0),(.56,-.3,-.04),(.68,-.02,.06),(.74,.2,.22)],[.05,.055,.06,.05,.06,.055,.06,.06,.045,.008],k=.03,vang=True)
    g.el((0,-.85,-.16),(.25,.95,.2),k=.05,tru=True)
    # vay ma, vanh gai sau ham
    for i in range(4): a=i*.34; g.ong([(.5,.1+.1*i,-.2+.13*i),(.74,.25+.1*i,-.3+.2*i),(.92-.03*i,.5+.08*i,-.28+.27*i)],[.09,.07,.006],k=.04,vang=i%2==0)
    def cham(P,n,va):  # P (y,x,z)
        y,x,z=P[:,0],P[:,1],P[:,2]; q=np.arctan2(z-.1,np.abs(x)+.02)/np.pi*2; h,_=mau_vay(y*-1,q*1.5,8.5,2.6); da=mem(va,.0,.06)*mem(y,-.75,-.45); r=.03*h*da; nh=np.sin(x*61+np.sin(y*30))*np.sin(y*57)*np.sin(z*63); r+=.006*nh*mem(va,.0,.05)*(1-mem(y,-.75,-.45)); go=np.sin(y*70+x*25+z*40)*np.sin(z*30+x*50); return r+.0028*go*(1-mem(va,.0,.03))
    def mau(P,n,va):
        y,x,z=P[:,0],P[:,1],P[:,2]; q=np.arctan2(z-.1,np.abs(x)+.02)/np.pi*2; h,rn=mau_vay(y*-1,q*1.5,8.5,2.6); v=mem(va,.045,.005)[:,None]; k=(mem(h,.45,.9)*mem(y,-.75,-.45))[:,None]
        c=np.array(RM[0])*(1+.9*k)+np.array(RM[1])*k*rn[:,None]; c=c+np.array([.25,.13,.02])*mem(z,.42,.62)[:,None]*.35; tr=((n[:,2]<.3)&(z<.02)&(np.abs(x)<.26)&(y<-.1)&(va>.03)); c=np.where(tr[:,None],np.array([.10,.002,.004]),c); c=c*(1-v)+np.array(RM[4])*v; return np.concatenate([c,np.maximum(v[:,0],.75*(~tr))[:,None]],1)
    def ra(G_,ten,m,ch,ma):
        o=G_.luoi(ten,m,ch,ma); co=toa(o); o.data.vertices.foreach_set('co',co[:,[1,0,2]].ravel()); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.reverse_faces(bm,faces=bm.faces); bm.to_mesh(o.data); smooth(o); return o
    da=vl('darong',rough=.24,sau=.13,mu=1.9,gi=(.006,.004,.006),canh_=.45,thuoc=True); ra(G2,'rong',da,cham,mau)
    vg=vl('vangr',RM[4],rough=.2,sau=.1,mu=1.9,gi=(.09,.018,.003),canh_=.55); do=vl('doson',RM[2],.55,.24,sau=.12,mu=1.8,gi=(.05,.0,.006),canh_=.85,e=.10,coat=.4); cam_=vl('cam',RM[3],.7,.22,sau=.12,mu=1.8,gi=(.12,.008,.0),canh_=.85,e=.10,coat=.4)
    ng=mat('nga',(.9,.82,.62),0,.18,Coat_Weight=1)[0]; sung=vl('sung',(.62,.36,.12),.6,.34,sau=.1,mu=2,gi=(.05,.012,.004),canh_=.8)
    ds=[]
    for s in(-1,1):
        mat_that((s*.415,-.4,.5),(s*1,-.55,.05),.125,('#fff27a','#ff9a08','#a81400'),.22,.62,1.3,vanh=mat('hm'+str(s),(.02,.0,.0),0,.4)[0])
        # gac nai nhieu nhanh, co ranh
        luaa('sung',[(s*.26,.1,.72),(s*.4,.45,1.25),(s*.42,.95,1.6),(s*.62,1.45,2.05)],.115,sung,.9,7); luaa('sung',[(s*.4,.5,1.27),(s*.58,.35,1.6),(s*.55,.4,1.98)],.07,sung,.9,6); luaa('sung',[(s*.43,.9,1.56),(s*.68,1.1,1.6),(s*.92,1.45,1.78)],.06,sung,.9,6); luaa('sung',[(s*.5,1.15,1.78),(s*.4,1.1,2.1),(s*.45,1.2,2.35)],.05,sung,.9,6)
        # rang: nanh cong lon, rang cua nho dan
        for i in range(9):
            t=i/8; y=-1.74+t*1.35; x=.2+.16*min(1,t*2.2); L=.44 if i==1 else .30 if i==4 else .15+.05*(i%2); r=.075 if i==1 else .055 if i==4 else .042; ong('rong',[(s*x,y,.06),(s*(x+.02),y-.05,.06-L*.55),(s*(x-.01),y+.03,.06-L)],[r,r*.66,.003],ng,12)
        # bom: ba lop lua, trong do son, ngoai vang
        for lop,(m,n,dl,wd,x0) in enumerate(((do,11,1.05,.25,.42),(cam_,10,.84,.2,.5),(vg,9,.6,.15,.57))):
            for i in range(n):
                a=-1.0+2.35*i/(n-1)+.12*lop; ca,sa=math.cos(a),math.sin(a); L=dl*(1.25+.3*math.sin(i*2.4+lop)); y0=.38-.12*lop; z0=.2+.5*sa; c=.10*(-1)**i+.04*math.sin(i*1.7); luaa('bom',[(s*x0*(.75+.3*ca),y0,z0),(s*(x0+.16*ca+.1),y0+L*.33,z0+L*.22*sa+c*.7),(s*(x0+.3*ca+.08),y0+L*.7,z0+L*.45*sa-c*.8),(s*(x0+.36*ca+.12),y0+L*1.02,z0+L*.62*sa+c*1.3)],wd*(1+.18*math.sin(i*2.1)),m,.42,7,(1,.1,0))
        # rau dai
        luaa('rongrau',[(s*.3,-1.66,.34),(s*.72,-1.95,.62),(s*1.05,-1.55,.7),(s*1.2,-.95,.25),(s*1.35,-.3,.02),(s*1.5,.35,.3)],.06,vg,.8,4,mui=.05)
    for i in range(7): y=-.2+.2*i; luaa('song',[(0,y,.72-.01*i*i),(0,y+.12,1.0+.03*(i%2)-.02*i*i),(0,y+.42,1.12+.06*(i%2)-.03*i*i)],.13,do if i%2 else cam_,.3,4,(1,0,0))
    for i in range(6): y=-1.42+.13*i; luaa('song',[(0,y,.44+.012*i),(0,y+.05,.56+.012*i),(0,y+.17,.6+.015*i)],.05,vg,.5,3,(1,0,0))
    # ham duoi
    truoc=set(C.objects); G2=Nan((-1.9,-.02,-1.0),(.6,.8,.05),.0135)
    g.el((0,-.95,-.42),(.23,.68,.12)); g.el((.24,-.25,-.36),(.2,.55,.17),k=.1); g.el((0,-1.45,-.4),(.18,.2,.15),k=.06); g.el((0,-.8,-.28),(.17,.75,.1),k=.04,tru=True)
    g.ong([(-.02,-1.62,-.34),(.14,-1.57,-.33),(.24,-1.35,-.33),(.29,-.95,-.32),(.38,-.5,-.28),(.5,-.1,-.2)],[.045,.05,.05,.05,.055,.02],k=.03,vang=True)
    for i in range(3): g.ong([(.3,-.75+.3*i,-.5),(.46,-.5+.3*i,-.66),(.56,-.2+.3*i,-.8)],[.09,.06,.005],k=.04,vang=True)
    for i in range(6): g.ong([(-.02,-1.3+.2*i,-.545),(.12,-1.29+.2*i,-.53),(.22,-1.25+.2*i,-.46)],[.035,.035,.01],k=.025,vang=True)
    ra(G2,'ronghq',da,cham,mau)
    luaa('ronghq',[(0,-.2,-.3),(0,-.8,-.18),(0,-1.25,-.2),(0,-1.62,-.02),(0,-1.74,-.2)],.15,mat('luoir',(.5,.01,.015),0,.22,Coat_Weight=.8)[0],.35,2,(1,0,0))
    for s in(-1,1):
        for i in range(8): t=i/7; y=-1.5+t*1.1; x=.17+.15*min(1,t*1.8); L=.36 if i==0 else .13+.05*(i%2); r=.065 if i==0 else .036; ong('ronghq',[(s*x,y,-.33),(s*(x+.02),y-.05,-.33+L*.55),(s*(x-.01),y+.02,-.33+L)],[r,r*.66,.003],ng,12)
        for i in range(4): luaa('ronghq',[(s*(.06+.06*i),-1.38+.14*i,-.5),(s*(.1+.08*i),-1.25+.16*i,-.85-.05*(i%2)),(s*(.12+.1*i),-.95+.18*i,-1.1),(s*(.1+.1*i),-.85+.2*i,-1.32+.08*i)],.085,(vg,do,cam_,do)[i],.45,4,(1,0,0))
    return set(C.objects)-truoc

# ===== lop chuyen: dung lai hinh cua cabien/caloai theo kieu that (mat nho sau, da co vay va dom loang, mau tram, kim loai co gi) =====
VAY_CO={'he':34,'buom':40,'xanh':44,'neon':46,'cavang':32,'koi':38,'tien':42,'tuyet':44,'cobang':46,'dailua':44,'mamlua':38,'denlong':40,'carong':22,'nghe':26,'caloc':34}
KIM={'kiem':.55,'carong':.95,'nghe':.75,'quy':.7,'kiemvang':1,'taungam':1,'neon':.6,'xanh':.45,'cobang':.6,'tuyet':.75,'dailua':.7,'koi':.35,'cavang':.5,'tien':.4,'buom':.4,'he':.3,'cua':.4,'cuatuyet':.45,'ruapha':.5,'rua':.3,'bachtuoc':.12,'muc':.15,'muclua':.2,'mamlua':.45,'denlong':.4,'thuyquai':.45}
THUB=('haicau','kylanbien','voitrang','satthu','lunggu','canhcut')  # thu bien: da tron, vay day khong tia, mat nho
SAC={'taungam':(.75,(.95,.82,.62)),'kiemvang':(1.05,(1.45,1.25,1.0)),'thuyquai':(.8,(.9,.85,1)),'suaden':(.85,(.9,.9,1)),'ruapha':(.75,(.95,.95,1)),'haicau':(.6,(1.05,.95,.8)),'kylanbien':(.5,(.85,.85,1.0)),'voitrang':(.45,(1.05,1.05,1.05)),'satthu':(.95,(.9,.95,1.05)),'lunggu':(.95,(.95,1,1)),'canhcut':(.7,(.8,.85,.95)),'krill':(.85,(1.05,.8,.75)),'tuyet':(.85,(1,1,1.05)),'cuatuyet':(.75,(.9,1,1.1)),'rua':(.42,(1.12,.9,.6)),'noc':(.42,(1.12,.95,.62)),'muc':(.8,(1.05,.85,.8)),'duoi':(.85,(.8,.9,1.0)),'rongthan':(.7,(.95,.85,.6)),'bachtuoc':(.9,(1.,.8,.7)),'koi':(.9,(1,.95,.9)),'haima':(.6,(1.1,.9,.6)),'ocanh':(.75,(1,.85,.7)),'carong':(1.05,(1.35,1.15,.9)),'quy':(.6,(.95,.9,.75)),'cua':(.9,(.95,.8,.7))}  # do ruc va am mau rieng tung loai
_o=dict(chat=chat,don=don,than=than,vay=vay,mat_=mat_)
def tong(c,k=1.45,m=True):
    c=np.clip(np.asarray(c,np.float32),0,1); y=(c@np.array([.3,.59,.11],np.float32))[...,None]; sd,sm=SAC.get(TEN,(1.,(1,1,1))); c=np.clip((y+(c-y)*1.12*sd)*np.array(sm,np.float32),0,1)**k*.95
    if m and c.shape[0]>150 and c.shape[1]>150: h,w=c.shape[:2]; n=nhieu2(w,h,60,36,21)*.55+nhieu2(w,h,190,90,22)*.45; c=c*((.86+.24*mem(n,.2,.8)) if TEN in THUB else (.62+.72*mem(n,.2,.8)))[...,None]
    return np.clip(c,0,1)
def that():
    km=KIM.get(TEN,.18)
    def chat2(ten,mau,cao=None,kim=None,rough=.52,metal=0,e=.26,coat=.12,bump=.6,sang=None,mo=None,vien=.72,net=True):
        if ten.startswith('mt'): return _o['chat'](ten,mau,cao,kim,rough,metal,e,coat,bump,sang,mo,vien,False)
        if sang is not None: sang=np.asarray(sang,np.float32); sang=np.clip((sang-np.median(sang))*(1.6 if TEN in('denlong','muclua','suaden','canden','thuyquai','mamlua','dailua') else .55),0,1)+.02
        m=_o['chat'](ten,tong(mau),cao,kim,max(.2,rough*.62),max(metal,km if kim is None else 0),.025,max(coat,.3),max(bump,.9)*(.4 if TEN in THUB else 1.1),sang,mo,max(vien,.5),False)
        nt=m.node_tree; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'); l=b.inputs['Base Color'].links[0].from_socket; ao=nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.05; ao.samples=6; pw=nt.nodes.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=1.7; nt.links.new(ao.outputs['AO'],pw.inputs[0]); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.008,.005,.012,1); nt.links.new(pw.outputs[0],mx.inputs[0]); nt.links.new(l,mx.inputs[7]); nt.links.new(mx.outputs[2],b.inputs['Base Color']); return m
    def don2(c,**k):
        q=lin(tong(hx(c)[None,None],1.35,False)[0,0]); return vl('don'+str(rs.randint(1e6)),tuple(q),metal=max(.15,km),rough=max(.2,k.get('rough',.4)*.75),sau=.05,mu=2.0,canh_=.22,coat=.3,e=.0,da=75)
    def than2(ten,P,ve,W=1400,H=520,M=170,K=88,mu=1.0,**kw):
        co=VAY_CO.get(TEN) if ten=='than' else None
        def ve2(X,Q,Z,S):
            r=ve(X,Q,Z,S); r=dict(r) if isinstance(r,dict) else {'mau':r}
            if co:
                h,rn=mau_vay(X,Q,co,1.1); k=(1-mem(X,.15,.2))*(1-.0*Q); c=r['mau']; c=c*(1-k*.55*(1-mem(h,.0,.5)))[...,None]*(1+k*(rn-.5)*.4)[...,None]; r['mau']=c; r['cao']=np.where(k>.5,h,r.get('cao',.6*np.ones_like(h))); g=mang(X,Q,.175,.05); r['mau']=pha(np.clip(c,0,1),np.zeros(3)+.01,.85*np.exp(-(g/.006)**2)*mem(Q,-.85,-.6)*(1-mem(Q,.45,.7)))
            elif 'cao' not in r: n=nhieu2(X.shape[1],X.shape[0],240,110,9); r['cao']=n*.35
            return r
        return _o['than'](ten,P,ve2,max(W,1600) if ten=='than' else W,max(H,600) if ten=='than' else H,M,K,mu,**kw)
    def vay2(ten,goc,vien,cs,tia=12,day=.012,**k):
        k['mau_tia']=min(.3,k.get('mau_tia',.55)); k['rang']=max(.045,k.get('rang',.05))
        if TEN in THUB: k.update(mau_tia=1,rang=0); tia=1; day=.05
        return _o['vay'](ten,goc,vien,cs,int(tia*1.5),day*.6,**k)
    def mat3(p,r,nhin,mong='#ffb020',mi=None,nghieng=.35,sup=.3,ten='m',trang='#ffffff',con=.5,rong=False):
        q=Vector(nhin).normalized(); m0=hx(mong); du=TEN in('map','kiem','nghe','carong','casau','ran','canden','thuyquai','satthu','quy','bachtuoc','muc','muclua','kiemvang','baba')
        mat_that(Vector(p)+q*r*(.3 if du else .62 if TEN in THUB else .42),q,r*(.5 if TEN=='noc' else .42 if TEN in THUB else .62),(tuple(np.clip(m0*1.1+.12,0,1)),tuple(m0),tuple(m0*.35)) if False else (_hex(np.clip(m0*1.05+.15,0,1)),mong,_hex(m0*.3)),.34 if du else .9,.5,.5 if du else .15,vanh=don2(mi or '#20242c'))
        if du:  # xuong may sup, lam mat du
            s=np.sign(p[1]) or -1; ong('mat',[Vector(p)+Vector((-.8*r,s*.1*r,.45*r)),Vector(p)+Vector((0,s*.5*r,.52*r)),Vector(p)+Vector((.85*r,s*.3*r,.2*r))],[r*.08,r*.24,r*.1],don2(mi or '#20242c'),12)
    globals().update(chat=chat2,don=don2,than=than2,vay=vay2,mat_=mat3,phao=lambda *a,**k:None)
def gan_dau(cat,x0,y0,k,z0,mau=None,ten=None,gac=1):  # thay dau tron cu bang dau rong cham
    global RM
    if mau: RM=mau
    bpy.context.view_layer.update()
    for o in [o for o in S.objects if o.type=='MESH']:
        co=toa(o)@np.array(o.matrix_world.to_3x3()).T+np.array(o.matrix_world.translation)
        if co[:,0].mean()>cat: bpy.data.objects.remove(o)
    cu=set(S.objects); c_rong()
    for o in set(S.objects)-cu:
        if o.type!='MESH': continue
        o.data.transform(o.matrix_world); o.matrix_world=Matrix(); c=toa(o); q=np.stack([x0-(c[:,1]-y0)*k,c[:,0]*k,(c[:,2]-.15)*k+z0],1).astype(np.float32); o.data.vertices.foreach_set('co',q.ravel()); o.data.update()
        if ten: o.name=ten
def c_nghe(): F['nghe'][0](); gan_dau(.2,.12,.35,.2,.02,[(.008,.035,.22),(.02,.10,.30),(.95,.028,.012),(1,.33,.02),VANG])
def c_quy(): F['quy'][0](); gan_dau(.33,.36,.35,.155,.03,[(.006,.13,.09),(.05,.18,.06),(.02,.30,.16),(.75,.42,.05),VANG],'dau')
def c_thuyquai():  # thuy quai vuc sau: dau quai long giap thep, khong bom khong gac, sung vuot nguoc
    F['thuyquai'][0](); cu=set(S.objects); gan_dau(.37,.42,.35,.165,.36,[(.035,.006,.09),(.10,.02,.22),(.2,.02,.4),(.1,.3,.5),(.30,.52,.66)])
    for o in [o for o in S.objects if o.type=='MESH' and o not in cu]:
        if o.name.split('.')[0] in('bom','sung','rongrau'): bpy.data.objects.remove(o)
        else: o.name='dau'
    m=vl('sungv',(.20,.16,.24),.7,.3,sau=.05,mu=1.8,canh_=.8)
    for s in(-1,1): luaa('dau',[(.46,s*.07,.46),(.34,s*.13,.58),(.18,s*.17,.6),(.04,s*.2,.52)],.036,m,.9,7); luaa('dau',[(.44,s*.09,.42),(.34,s*.17,.46),(.24,s*.21,.42)],.024,m,.9,6)
def _hex(c): return '#%02x%02x%02x'%tuple(int(v*255) for v in c)
F3=dict(com=(c_com,14,16,1,.09,420,.62,False,(.55,.85,1)),map=(c_map,14,24,1,.095,900,.75,True,(1,.72,.3)))
AM=('map','kiemvang','taungam','carong','casau','quy','nghe')
if TEN in F and TEN not in F3: that(); _f=F[TEN]; F3[TEN]=({'nghe':c_nghe,'quy':c_quy,'thuyquai':c_thuyquai}.get(TEN,_f[0]),_f[1],_f[2],_f[3],_f[4],_f[5],1.08 if TEN in TREN else CAO,TEN in AM,(1,.72,.3) if TEN in AM else (.45,.8,1))
if TEN in F3:
    fn,goc,yaw,kieu,A,p0,cao,am,ven=F3[TEN];fn()
    for m_ in bpy.data.materials:  # den va kinh sang phang: ha xuong cho con khoi
        if m_.use_nodes and TEN in('taungam','canden'):
            b_=next((x for x in m_.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
            if b_ and b_.inputs['Emission Strength'].default_value>.8 and m_.name[:2]!='mt': b_.inputs['Emission Strength'].default_value=.35; b_.inputs['Emission Color'].default_value=(1,.42,.08,1); b_.inputs['Base Color'].default_value=(.5,.2,.03,1); b_.inputs['Roughness'].default_value=.12
    objs=[o for o in S.objects if o.type=='MESH']; nuong(objs); g=[]
    for o in objs:
        fs=None
        if 'fs' in o.data.attributes: fs=np.empty(len(o.data.vertices),np.float32); o.data.attributes['fs'].data.foreach_get('value',fs)
        g.append((o,o.name.split('.')[0],toa(o),fs,tuple(o.get('rung',(0,0,0))),o.get('tre',0)))
    canh3(goc,int(sys.argv[5]) if len(sys.argv)>5 else p0,RONG,cao,am,ven); w=math.radians(-yaw)
    for k in ([int(v) for v in sys.argv[6].split(',')] if len(sys.argv)>6 else range(NF)):
        ph=k/NF*2*math.pi
        for o,n,c0,fs,ru,tr in g: p=boi(kieu,A,ph,n,c0,fs,ru,tr); q=np.stack([p[:,0]*math.cos(w)-p[:,1]*math.sin(w),p[:,0]*math.sin(w)+p[:,1]*math.cos(w),p[:,2]],1).astype(np.float32); o.data.vertices.foreach_set('co',q.ravel()); o.data.update()
        S.render.filepath=f'{OUT}/{k:02d}.png'; bpy.ops.render.render(write_still=True)
elif TEN=='rongdau':
    ham=c_rong(); ds=[o for o in S.objects if o.type=='MESH']; nuong(ds); g=[(o,toa(o),o in ham,o.name.split('.')[0]) for o in ds]; NK=int(sys.argv[4]) if len(sys.argv)>4 else 40; canh3(16,int(sys.argv[5]) if len(sys.argv)>5 else 480,1.6,.95,True,(1,.62,.25)); area((1.6,-1.2,.2),(.3,0,0),.6,30,(.3,1,.85))
    for k in ([int(v) for v in sys.argv[6].split(',')] if len(sys.argv)>6 else range(NK)):
        ph=k/NK*2*math.pi
        for o,c0,laham,ten in g:
            p=c0.copy()
            if laham: a=math.radians(17+9*math.sin(ph)); y=p[:,1]-.15; z=p[:,2]+.2; p[:,1]=.15+y*math.cos(a)-z*math.sin(a); p[:,2]=-.2+y*math.sin(a)+z*math.cos(a)
            if ten=='rongrau': t=np.clip((p[:,1]+1.7)/1.2,0,1.6); p[:,2]+=.2*t*np.sin(p[:,1]*3.2-ph); p[:,0]+=.1*t*np.cos(p[:,1]*3.2-ph)
            elif ten=='bom': t=np.clip((p[:,1]-.4)/1.3,0,1.2)**1.3; p[:,2]+=.13*t*np.sin(ph-p[:,1]*3.0); p[:,0]+=.08*t*np.cos(ph-p[:,1]*3.0)
            q=np.stack([-(p[:,1]+.16)*.305,p[:,0]*.305,(p[:,2]-.42)*.305],1); w=math.radians(-30); q=np.stack([q[:,0]*math.cos(w)-q[:,1]*math.sin(w),q[:,0]*math.sin(w)+q[:,1]*math.cos(w),q[:,2]],1).astype(np.float32)
            o.data.vertices.foreach_set('co',q.ravel()); o.data.update()
        S.render.filepath=f'{OUT}/{k:02d}.png'; bpy.ops.render.render(write_still=True)
elif TEN=='rongthan':
    that(); exec('def than_dai'+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'carong.py'),encoding='utf8').read().split('def than_dai')[1].split('LOAI=')[0]); KIM['rongthan']=.75
    than_dai(); nuong([o for o in S.objects if o.type=='MESH']); canh3(20,int(sys.argv[5]) if len(sys.argv)>5 else 1700,4.0,.32,True,(1,.62,.25)); S.render.filepath=f'{OUT}/00.png'; bpy.ops.render.render(write_still=True)
