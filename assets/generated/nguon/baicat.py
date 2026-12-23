# Bai Cat Trong (ban ca nhin thang xuong day cat): sinh vat gia tri cao, ta thuc, dung moi hoan toan.
#   bcduoi: ca duoi o sao   bcrua: doi moi mai ho phach   bcghe: ghe xanh   bcmuc: muc ong co dom sang   bccua: cua dong
# python baicat.py <thu muc ra> <ten, cach nhau dau phay | het> [so khung mot vong boi] [khung le, vd 0,6]
#   ra <thu muc ra>/<ten>/NN.png, roi: python ghep.py <ten> <thu muc ra>/<ten> <ten>.webp
# NHANH=.5 dung thu nho; LUONG=8 gioi han so luong CPU; MAU=24 so mau tia.
import os,sys
_D=os.path.dirname(os.path.abspath(__file__)); RA,CAN=os.path.abspath(sys.argv[1]),sys.argv[2]; SOK=int(sys.argv[3]) if len(sys.argv)>3 else 0; LE=[int(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 else None
sys.argv=[sys.argv[0],'1',RA,'baicat']
exec(open(_D+'/cathuc.py',encoding='utf8').read().split('\nif TEN in F and TEN not in F3')[0])
from scipy.spatial import cKDTree
NHANH=float(os.environ.get('NHANH','1')); CON={}
def con(ten,**k):
    def f(g): CON[ten]=(g,k); return g
    return f
# ===== do dung them =====
def _k(v): return np.asarray(v)[:,None]
def tron_(c,m,t): return c*(1-_k(t))+m*_k(t)
def nh3(p,f,s=0): return np.stack([loang(p,f,s),loang(p,f,s+1),loang(p,f,s+2)],1)-.5
def ban(G,pts,rs,f=3.,k=.03,**o):  # nhu Nan.ong nhung det theo z (f lan): vay cheo, ban choi
    n=(len(pts)-1)*6; T=np.linspace(0,1,n+1); Q=np.array([spl(pts,t) for t in T],np.float32); R=np.interp(T*(len(rs)-1),range(len(rs)),rs).astype(np.float32); m=max(rs); sl,(X,Y,Z)=G.hop(Q.min(0)-m,Q.max(0)+m,k+.05); P=np.stack([X,Y,Z],-1); d=np.full(X.shape,9.,np.float32); s=np.array([1,1,f],np.float32)
    for i in range(n): a=Q[i]; b=Q[i+1]-a; t=np.clip(((P-a)@b)/(b@b+1e-9),0,1); d=np.minimum(d,np.linalg.norm((P-a-t[...,None]*b)*s,axis=-1)-(R[i]+(R[i+1]-R[i])*t))
    G.gop(sl,d/(1+(f-1)*.5),k,**o)
def tam(G,mep,day,rong,k=.03,cao=None):  # tam mong: mep(y)->(x truoc, x sau), day(y,t)->nua be day, cao(x,y)->do cao giua tam
    X,Y,Z=np.meshgrid(*[(G.lo[q]+np.arange(G.n[q])*G.vx).astype(np.float32) for q in range(3)],indexing='ij'); u=np.clip(Y/rong,0,1); a,b=mep(u); w=np.maximum(a-b,.004); t=np.clip((X-b)/w,0,1); zc=cao(X,Y) if cao else 0
    G.gop((slice(None),)*3,np.maximum(np.maximum(np.abs(Z-zc)-day(u,t),.75*np.maximum(b-X,X-a)),Y-rong),k)
def o_vay(p,buoc,seed,box,w=.0):  # manh vay da giac khong deu: tra (khoang cach toi ranh, so ngau nhien tung manh)
    r=np.random.RandomState(seed); x=np.arange(box[0],box[1],buoc); y=np.arange(box[2],box[3],buoc*.87); X,Y=np.meshgrid(x,y); X=X+(np.arange(len(y))%2)[:,None]*buoc*.5; S_=np.stack([X.ravel(),Y.ravel()],1)+r.uniform(-.27,.27,(X.size,2))*buoc; q=p[:,:2]+(nh3(p,14,seed)[:,:2]*w if w else 0)
    d,i=cKDTree(S_).query(q,k=2); return (d[:,1]-d[:,0])/buoc,r.rand(len(S_))[i[:,0]]
def them(ten_,gia,ob):  # ghi thuoc tinh cua dinh
    a=ob.data.attributes.new(ten_,'FLOAT','POINT'); a.data.foreach_set('value',np.asarray(gia,np.float32))
def xoay2(p,tam_,goc):  # xoay quanh tam trong mat phang xy, goc co the khac nhau tung dinh
    d=p[:,:2]-np.asarray(tam_)[:2]; c,s=np.cos(goc),np.sin(goc); q=p.copy(); q[:,0]=tam_[0]+d[:,0]*c-d[:,1]*s; q[:,1]=tam_[1]+d[:,0]*s+d[:,1]*c; return q
def hai_ben(p,f):  # f lam tren nua y>=0; nua kia lat guong
    s=np.where(p[:,1]>=0,1.,-1.); q=p.copy(); q[:,1]*=s; q=f(q,s); q[:,1]*=s; return q
def den_bong(ten='denb'): return mat(ten,(.004,.004,.006),0,.12,Coat_Weight=1)[0]
def mat_nho(p,nhin,r,mong,mi,ten,khe=.45,sang=.5,tren=None):  # mat nho sau, vanh den, mi tren sup nang
    s=1 if p[1]>=0 else -1
    if tren:  # dat mat dung tren mat da cua khoi 'tren', do theo huong nhin
        o=next(o for o in S.objects if o.name==tren); n=Vector(nhin).normalized(); ok,h_,_n,_f=o.ray_cast(Vector(p)+n*.25,-n); p=tuple(h_+n*r*.12) if ok else p
    mat_that(p,nhin,r,mong,khe,.5,sang,ten=ten,vanh=mat('vn%s%d'%(ten,s),(.005,.004,.005),0,.3)[0])
    n=Vector(nhin).normalized(); P_=Vector(p); d=Vector((1,0,0)); t=(d-n*d.dot(n)).normalized(); up=n.cross(t)*(-s); up=up if up.z>0 or abs(n.z)>.9 else -up
    ong(ten,[P_-t*r*1.6+up*r*.15,P_-t*r*.7+up*r*.78+n*r*.22,P_+t*r*.45+up*r*.66+n*r*.28,P_+t*r*1.5+up*r*.05],[r*.12,r*.42,r*.36,r*.1],mi,12)
# ===== 1. ca duoi o sao: canh nhon vuot sau, dau go, dom va vong trang vo =====
RD=.60
def mep_duoi(u): v=.045*u**5; return .245-.03*u-.275*u**2.1-v,-.255+.165*(1-(1-u)**2.2)-.02*np.sin(np.pi*u)-v*.6
@con('bcduoi',n=48,goc=76,am=False,px=520,kieu='duoi',dx=.08)
def _():
    G=Nan((-.42,-.004,-.14),(.46,.62,.16),.0034)
    tam(G,mep_duoi,lambda u,t:(.060*(1-u)**1.5+.0065*(1-u)+.0055)*np.sin(np.pi*np.clip(t,.02,.98)**.8)**.55+.001,RD,.02)
    G.el((.03,0,.018),(.29,.105,.074),k=.09); G.el((.0,0,.055),(.21,.045,.04),k=.05); G.el((.285,0,.012),(.10,.076,.052),k=.05); G.ong([(.34,0,-.004),(.40,0,-.012)],[.042,.026],k=.04); G.ong([(.375,.0,-.01),(.385,.045,-.012),(.35,.07,-.01)],[.018,.017,.012],k=.025)
    G.ong([(.225,.066,.05),(.285,.078,.05),(.335,.066,.028)],[.014,.026,.012],k=.022); G.el((.222,.074,.058),(.026,.012,.022),(0,0,.25),k=.012,tru=True)
    ban(G,[(-.22,.028,.0),(-.30,.055,-.004),(-.36,.085,-.006)],[.036,.034,.010],3.,.03); G.ong([(-.2,0,.03),(-.30,0,.018),(-.40,0,.012)],[.036,.022,.015],k=.04); G.ong([(-.235,0,.04),(-.285,0,.066),(-.305,0,.052)],[.012,.010,.004],k=.016)
    r=np.random.RandomState(31); D=[]; tr=0
    while len(D)<330 and tr<40000:
        tr+=1; y=r.uniform(-.58,.58); u=abs(y)/RD; a,b=mep_duoi(u); x=r.uniform(-.36,.40); sau=np.clip((.16-x)/.4,0,1); k=r.uniform(.0030,.0062)+.0185*sau**1.1*r.rand()**1.5*(1-.6*u)
        if (x>a-.014-k or x<b+.012+k) and abs(y)>.09: continue
        if abs(y)<.09 and not -.24<x<.36: continue
        if r.rand()>.10+.9*sau+.22*u or any((x-p)**2+(y-q)**2<(k+z+.0055+.016*(1-sau))**2 for p,q,z in D): continue
        D.append((x,y,k))
    D=np.array(D); cay=cKDTree(D[:,:2])
    def dom(p):
        q=p[:,:2]+nh3(p,42,3)[:,:2]*.011+nh3(p,120,8)[:,:2]*.004; d,i=cay.query(q,k=4); e=(d-D[i,2])/D[i,2]; j=np.argmin(e,1); e=e[np.arange(len(p)),j]; R_=D[i[np.arange(len(p)),j],2]
        trang=1-mem(e*R_,-.0012,.0022); rong=(R_>.0105)*(1-mem(e,-.62,-.42)); return trang*(1-.93*rong),np.exp(-np.maximum(e*R_,0)/.007)
    giua=lambda p:np.exp(-(p[:,1]/.020)**2)*mem(p[:,0],-.36,-.26)*(1-mem(p[:,0],.2,.3))
    def cham(p,n,va):
        y=np.abs(p[:,1]); g=np.arctan2(y,p[:,0]+.55); co=np.sin(g*88+4*loang(p,7))*mem(y,.09,.2)*(1-mem(y,.42,.56)); t,_=dom(p); nang=mem(n[:,2],-.1,.3)
        return nang*(.0011*co+.0016*(loang(p,46)-.5)+.0011*(loang(p,130)-.5)+.0010*t+.0028*giua(p)*np.maximum(0,np.sin(p[:,0]*150)))
    def mau(p,n,va):
        y=np.abs(p[:,1]); u=np.clip(y/RD,0,1); a,b=mep_duoi(u); mp=np.minimum(a-p[:,0],p[:,0]-b)*np.where(y>.1,1,9)
        v=mem(loang(p*np.array([1,.7,1]),6,2),.3,.7); c=tron_(L3('#050d1c')+np.zeros_like(p),L3('#123a5c'),v); c=tron_(c,L3('#1b7f8e'),.50*mem(loang(p,3.4,5),.46,.72)*mem(u,.12,.4)); c=c*_k(.72+.56*loang(p,60)); g=np.arctan2(y,p[:,0]+.55); c=c*_k(1-.20*(.5+.5*np.sin(g*88+4*loang(p,7)))*mem(y,.1,.2))
        t,qu=dom(p); c=c*_k(1-.45*qu*(1-t)); c=tron_(c,L3('#b4ccc8')*_k(.62+.6*loang(p,75,4)),t*.92); c=tron_(c,L3('#8fc8cc'),.75*(1-mem(mp,.0015,.008))*(y>.1)); bu=mem(n[:,2],.02,-.3); return np.concatenate([tron_(c,L3('#c8d4d2'),bu),_k(.16*(1-t))],1)
    G.luoi('than',vl('dabc',rough=.36,sau=.05,mu=1.5,gi=(.002,.004,.010),canh_=.10,coat=.55,thuoc=True),cham,mau)
    dt=vl('roibc',(.006,.014,.028),.0,.5,sau=.03,canh_=.12,coat=.15); ong('roi',[(-.37,0,.012),(-.50,0,.012),(-.64,0,.010),(-.785,0,.008)],[.0165,.0105,.0065,.0018],dt,14); luaa('roi',[(-.36,.0,.026),(-.42,.004,.034),(-.485,.008,.030)],.0085,vl('gaid',(.62,.56,.44),0,.35,sau=.02,coat=.4),.5,4,N=16)
    mi=vl('midb',(.012,.03,.055),.1,.3,sau=.02,mu=1.7,canh_=.3,coat=.5)
    for s in(-1,1): mat_nho((.292,s*.088,.060),(.25,s*.75,.85),.0165,('#ffe9a0','#c8921e','#3a2004'),mi,'mat',.55,.5,'than')
def boi_duoi(ph,ten,p):
    y=np.abs(p[:,1]); w=np.clip(y/RD,0,1.05); pha_=ph-1.35*w-(.10-p[:,0])*1.6; g=.16*w**1.55; q=p.copy()
    if ten=='roi' or True: l=np.clip((-p[:,0]-.26)/.5,0,1.1); q[:,1]+=.050*l**1.4*np.sin(ph-2.6*l)
    q[:,2]+=g*np.sin(pha_)+.012*np.sin(ph); q[:,1]=np.sign(p[:,1])*(np.abs(q[:,1])*(1-.10*w*(.5+.5*np.sin(pha_-.3)))) if ten!='roi' else q[:,1]; q[:,0]+=-.030*w**2*np.cos(ph-1.0*w)+.006*np.sin(ph+1); return q
# ===== 2. doi moi: mai ho phach xep lop, chi vay da giac =====
GIUA_=[(.235,0),(.115,0),(-.02,0),(-.155,0),(-.275,0)]; BEN_=[(.165,.155),(.035,.185),(-.105,.170),(-.235,.115)]
@con('bcrua',n=48,goc=78,am=True,px=500,kieu='rua')
def _():
    G=Nan((-.44,-.004,-.12),(.36,.33,.18),.0032); G.el((.02,0,.0),(.285,.262,.128),k=.03); G.el((-.15,0,-.01),(.225,.195,.105),k=.10); ban(G,[(.18,0,-.022),(.0,0,-.028),(-.19,0,-.026),(-.33,0,-.02)],[.165,.288,.232,.09],4.5,.03); G.ong([(.22,0,.098),(.0,0,.128),(-.2,0,.092),(-.34,0,.03)],[.012,.018,.018,.012],k=.035)
    S_=np.array([(x,0) for x,_ in GIUA_]+[(x,s*y) for x,y in BEN_ for s in(1,-1)]); cay=cKDTree(S_); tx=np.array([-.03,0])
    def vien_(p): d=p[:,:2]-tx; g=np.arctan2(d[:,1],d[:,0]); R_=np.array([.325,.284]); r=np.hypot(d[:,0]/np.where(d[:,0]>0,.29,.372),d[:,1]/.288); return r,g
    def lop(p):
        q=p[:,:2]+nh3(p,12,2)[:,:2]*.018; d,i=cay.query(q*np.array([1,.86]) if False else q,k=2); e=d[:,1]-d[:,0]; r,g=vien_(p); o=np.floor((g/np.pi*12.5)+.5); f=g/np.pi*12.5+.5-o; bien=r>.845; ev=np.minimum(np.minimum(f,1-f)*.075,np.abs(r-.845)*.29); e=np.where(bien,ev,np.minimum(e*.5,np.abs(r-.845)*.29)); t=S_[i[:,0]]; ra=q-t-np.array([.075,0]); ra[:,1]-=np.sign(t[:,1])*(-.03)
        goc_=np.where(bien,f*2.2+o*3.1,np.arctan2(ra[:,1],-ra[:,0])); kc=np.where(bien,(r-.845)*.3,np.hypot(*ra.T)); lui=np.where(bien,(r-.845)/.155*.6,np.clip((t[:,0]-q[:,0])/.13+.5,0,1)); ma=np.where(bien,o+40,i[:,0]); return e,goc_,kc,lui,ma,r
    def cham(p,n,va):
        e,g,k,lui,ma,r=lop(p); tr=mem(n[:,2],-.05,.25); ranh=1-mem(e,.0,.0065); rang=mem(-p[:,0],.02,.30)*mem(r,.93,1.)*(1-mem(np.abs(n[:,2]),.55,.85)); f=vien_(p)[1]/np.pi*12.5+.5; f=np.abs((f-np.floor(f))-.5)*2
        return tr*(.0105*lui-.0075*ranh+.0003*np.sin(k*430)*mem(e,.004,.012)+.0014*(loang(p,55)-.5))+rang*.020*(.6-f)
    def mau(p,n,va):
        e,g,k,lui,ma,r=lop(p); q=np.stack([np.cos(g*1.)*2.6+ma*3.7,np.sin(g*1.)*2.6,k*2.2],1); s=np.array([noise.noise(Vector(v)*2.6) for v in q.tolist()])*.6+np.array([noise.noise(Vector((v[0]*7.5,v[1]*7.5,v[2]*3+4))) for v in q.tolist()])*.55
        a=mem(s+.34*(loang(p,24)-.5)*2+.16*(loang(p,70,2)-.5)*2,-.10,.42); c=tron_(L3('#1a0903')+np.zeros_like(p),L3('#7a3408'),mem(a,.15,.6)); c=tron_(c,L3('#d08a2c'),mem(a,.62,1.)*.85); c=c*_k(.62+.5*mem(lui,0,.8)); c=c*_k(.80+.4*loang(p,80)); c=tron_(c,L3('#080402'),.92*(1-mem(e,.0012,.0062))); reu=.42*mem(loang(p,8,6),.60,.76)*mem(n[:,2],.3,.7); c=tron_(c,L3('#3c4a22')*_k(.6+.7*loang(p,60)),reu)
        return np.concatenate([tron_(c,L3('#c8b478'),mem(n[:,2],-.1,-.4)),_k(.18*np.ones(len(p)))],1)
    G.luoi('mai',vl('maibc',rough=.22,sau=.045,mu=1.5,gi=(.012,.005,.002),canh_=.18,coat=.85,thuoc=True),cham,mau)
    def da(p,buoc,seed,box,to=.0):
        e,rn=o_vay(p,buoc,seed,box,.012); return mem(e,.03,.13),rn
    dam,nhat,ke=L3('#0a0d07'),L3('#33351a'),L3('#a8945a')
    def ve_da(buoc,seed,box,sang):
        def m(p,n,va): v,rn=da(p,buoc,seed,box); c=tron_(dam+np.zeros_like(p),nhat,rn**1.5*.8+.2*loang(p,40)); c=c*_k(.7+.6*loang(p,90)); c=tron_(ke*_k(.62+.5*loang(p,30)),c,v); c=tron_(c,ke,.55*sang(p)); return np.concatenate([tron_(c,L3('#d8cc9c'),mem(n[:,2],.0,-.35)),_k(np.zeros(len(p)))],1)
        def ch(p,n,va): v,rn=da(p,buoc,seed,box); return mem(n[:,2],-.2,.2)*(.0034*v*(.7+.5*rn)+.0009*(loang(p,110)-.5))
        return ch,m
    dl=vl('dabr',rough=.46,sau=.035,mu=1.6,gi=(.012,.010,.005),canh_=.06,coat=.2,thuoc=True)
    T1=[(.13,.15,-.030),(.245,.285,-.030),(.265,.43,-.034),(.165,.585,-.040),(.02,.715,-.046)]; G=Nan((-.06,-.004,-.10),(.40,.75,.05),.0032); ban(G,T1,[.05,.066,.066,.050,.010],3.4,.02); G.ong([(.17,.17,-.028),(.292,.30,-.026),(.318,.42,-.03),(.212,.585,-.038),(.05,.71,-.046)],[.022,.022,.018,.013,.005],k=.03)
    G.luoi('chitruoc',dl,*ve_da(.034,4,(-.1,.45,-.8,.8),lambda p:1-mem(p[:,0]+.72*np.abs(p[:,1]),.44,.50)*1.0 if False else np.zeros(len(p))))
    T2=[(-.24,.10,-.03),(-.345,.19,-.034),(-.43,.255,-.038),(-.505,.27,-.042)]; G=Nan((-.58,-.004,-.09),(-.16,.36,.03),.0032); ban(G,T2,[.045,.052,.052,.022],3.4,.02); G.luoi('chisau',dl,*ve_da(.030,7,(-.6,-.1,-.4,.4),lambda p:np.zeros(len(p)))); G=Nan((-.47,-.004,-.06),(-.3,.05,.03),.003); G.ong([(-.32,0,-.02),(-.40,0,-.022),(-.445,0,-.024)],[.034,.020,.005]); G.luoi('duoi',dl,*ve_da(.022,8,(-.5,-.25,-.1,.1),lambda p:np.zeros(len(p))))
    G=Nan((.17,-.004,-.10),(.58,.13,.11),.0028); G.ong([(.20,0,-.012),(.31,0,-.008),(.39,0,.0)],[.082,.062,.058],k=.03); G.el((.425,0,.004),(.092,.070,.060),k=.05); G.el((.478,0,-.002),(.058,.047,.043),k=.04); G.ong([(.505,0,.012),(.538,0,-.006),(.545,0,-.034)],[.026,.018,.006],k=.03); G.ong([(.42,.058,.036),(.455,.056,.040),(.488,.043,.032)],[.014,.018,.010],k=.018); G.el((.527,.013,.014),(.006,.005,.005),k=.004,tru=True); G.ong([(.548,0,-.022),(.52,.034,-.018),(.47,.056,-.022),(.43,.066,-.026)],[.005,.005,.005,.002],k=.005,tru=True)
    ch,m=ve_da(.036,11,(.1,.62,-.2,.2),lambda p:np.zeros(len(p)))
    def m2(p,n,va): c=m(p,n,va); t=_k(mem(p[:,0],.492,.512)); c[:,:3]=c[:,:3]*(1-t)+(L3('#6a4a1e')*(1-mem(loang(p,34),.42,.62)[:,None]*.75))*t; g=_k(1-mem(p[:,0],.30,.36)); c[:,:3]=c[:,:3]*(1-g*.35); return c
    G.luoi('dau',dl,lambda p,n,va:ch(p,n,va)*(1-mem(p[:,0],.488,.51))-.0035*(1-mem(p[:,0],.30,.37))*np.maximum(0,np.sin(p[:,0]*170+5*loang(p,9)))**2,m2)
    mi=vl('mirb',(.05,.045,.02),0,.36,sau=.02,mu=1.7,canh_=.3,coat=.4)
    for s in(-1,1): mat_nho((.462,s*.058,.022),(.30,s*.80,.70),.0165,('#ffd890','#a06a1c','#1c0c02'),mi,'dau',.85,.4,'dau')
    r=np.random.RandomState(3); vo=vl('hab',(.46,.42,.33),0,.55,sau=.015,mu=1.8,gi=(.05,.035,.02),canh_=.4); lo=mat('lob',(.012,.008,.006),0,.6)[0]
    for x0,y0,n in((-.20,-.15,6),(-.27,.10,4),(.12,.19,4)):
        for _i in range(n):
            x,y=x0+r.uniform(-.032,.032),y0+r.uniform(-.032,.032); o=next(o for o in S.objects if o.name=='mai'); ok,vt,nn,_f=o.ray_cast(Vector((x,y,1)),Vector((0,0,-1))); k=r.uniform(.0055,.0105)
            if ok: ong('mai',[vt-nn*k*.6,vt+nn*k*.6,vt+nn*k*1.1],[k*1.35,k,k*.7],vo,10); ball(k*.6,vt+nn*k*.85,lo,'mai',seg=10)
def boi_rua(ph,ten,p):
    q=p.copy()
    if ten=='chitruoc':
        def f(a,s): d=np.hypot(a[:,0]-.13,a[:,1]-.15); w=mem(d,.02,.16); b=xoay2(a,(.13,.15),w*(.10+.30*np.sin(ph-1.1*d))); b[:,2]+=.20*np.clip(d/.6,0,1.1)**1.4*np.sin(ph+1.35-1.5*d); b[:,1]-=.10*np.clip(d/.6,0,1)**2*np.abs(np.sin(ph+1.35)); return b
        q=hai_ben(p,f)
    elif ten=='chisau': q=hai_ben(p,lambda a,s:xoay2(a,(-.24,.10),.16*np.sin(ph+2.2+s*.5)*mem(np.hypot(a[:,0]+.24,a[:,1]-.1),.0,.12)))
    elif ten=='dau': w=mem(p[:,0],.2,.45); q=xoay2(p,(.22,0),.055*np.sin(ph)*w); q[:,0]+=.008*np.sin(ph+.6)*w
    elif ten=='duoi': q[:,1]+=.012*np.sin(ph+1)*mem(-p[:,0],.33,.45)
    q[:,0]+=.010*np.sin(ph+.5); return q
# ===== 3. ghe xanh: mai gai ngang, cang dai, chan boi mai cheo =====
CHAN=[[(-.005,.225,-.012),(.060,.375,.040),(.075,.505,.004),(.030,.625,-.055)],[(-.045,.225,-.012),(-.045,.395,.042),(-.085,.535,.004),(-.155,.640,-.055)],[(-.090,.200,-.012),(-.155,.345,.040),(-.230,.465,.002),(-.320,.545,-.055)]]
BOI_=[(-.120,.150,-.012),(-.225,.235,.020),(-.315,.270,.010)]
CANG=(.085,.175,-.01)
def gan_nhat(p,D):  # chi so duong gay gan nhat (xy)
    ds=[]
    for P_ in D:
        Q=np.array([spl(P_,t) for t in np.linspace(0,1,25)]); ds.append(cKDTree(Q[:,:2]).query(p[:,:2])[0])
    return np.argmin(np.stack(ds,1),1)
@con('bcghe',n=36,goc=76,am=False,px=500,kieu='ghe')
def _():
    G=Nan((-.22,-.004,-.11),(.23,.47,.13),.003); G.el((-.01,0,.0),(.158,.292,.072),k=.03); G.el((.045,0,.004),(.128,.235,.070),k=.05); G.el((-.075,0,-.004),(.095,.18,.062),k=.05); G.ong([(.005,.24,.0),(-.006,.33,.004),(-.018,.435,.008)],[.045,.022,.0015],k=.03)
    for i in range(8): t=i/7.; g=math.radians(28+54*t); x,y=.024+.150*math.cos(g)**.9,.292*math.sin(g)**.93; G.ong([(x-.016,y-.012,.0),(x+.006,y+.006,.002),(x+.026-.006*t,y+.014+.012*t,.004)],[.020,.0135,.0015],k=.010)
    for y,l in((.016,.024),(.045,.030)): G.ong([(.158,y,.004),(.178,y,.004),(.180+l*.6,y*1.05,.003)],[.014,.009,.0015],k=.010)
    G.el((.150,.088,.014),(.030,.026,.026),k=.012,tru=True)
    G.el((.062,0,.060),(.055,.055,.020),k=.03); G.el((.055,.098,.056),(.045,.045,.018),k=.03); G.el((-.03,.165,.046),(.07,.075,.024),k=.03); G.el((-.062,0,.056),(.045,.042,.020),k=.025)
    for L_,w in(([(.105,.055,.09),(.045,.060,.088),(.0,.040,.088),(-.02,0,.086)],.010),([(-.01,.075,.084),(-.05,.088,.080),(-.09,.078,.07)],.006),([(.045,.062,.086),(.03,.13,.076),(.045,.21,.05)],.009)): G.ong(L_,[w*.6,w,w,w*.6],k=.012,tru=True)
    G.ong([(-.012,.40,.012),(-.022,.20,.062),(-.020,.09,.078)],[.002,.006,.003],k=.010)
    def van(p,f=17,s=2):  # van cam thach loang: day trang ngoan ngoeo tren nen lam
        q=p+nh3(p,8,s)*.10+nh3(p,26,s+4)*.045; a=1-np.abs(loang(q,f,s)-.5)*2; b=loang(q,f*2.3,s+9); return mem(a,.90,.975)*mem(b,.42,.62)
    hat=lambda p:np.clip(1-cKDTree(HAT).query(p)[0]/.0052,0,1)
    r=np.random.RandomState(6); HAT=np.stack([r.uniform(-.2,.2,5200),r.uniform(-.34,.34,5200),np.zeros(5200)],1); HAT[:,2]=.066*np.sqrt(np.clip(1-(HAT[:,0]/.165)**2-(HAT[:,1]/.30)**2,0,1))+.008
    lam,tham,sang,trang=L3('#0c3a7c'),L3('#030b18'),L3('#1a6ea6'),L3('#b9c6bc')
    def mau(p,n,va):
        c=tron_(tham+np.zeros_like(p),lam,mem(loang(p,8,1)+.25*(np.abs(p[:,1])/.3-.4),.30,.74)); c=tron_(c,L3('#2b4a3a'),.55*np.exp(-((p[:,0]-.0)/.12)**2-(p[:,1]/.14)**2)); c=tron_(c,sang,.55*mem(loang(p,17,5),.56,.8)); c=c*_k(.72+.55*loang(p,70)); v=van(p); c=tron_(c,trang*_k(.7+.45*loang(p,50)),.90*v); h=hat(p); c=tron_(c,L3('#9cc0c0'),.35*h); g=mem(np.abs(p[:,1]),.31,.40); c=tron_(c,L3('#b8562a'),.7*g); return np.concatenate([tron_(c,L3('#c8d0c8'),mem(n[:,2],-.1,-.5)),_k(.20*(1-v))],1)
    vo_=vl('voghe',rough=.40,sau=.040,mu=1.7,gi=(.003,.005,.010),canh_=.12,coat=.30,thuoc=True); G.luoi('mai',vo_,lambda p,n,va:mem(n[:,2],-.1,.3)*(.0042*hat(p)+.0016*(loang(p,45)-.5)),mau)
    # chan bo va mai cheo
    G=Nan((-.52,-.004,-.10),(.13,.67,.09),.003)
    for P_ in CHAN:
        a,b,c_,d=[Vector(v) for v in P_]; m=a.lerp(b,.5)+Vector((0,0,.008)); G.ong([a,m,b],[.021,.0255,.017],k=.004); G.ong([b+(c_-b)*.06,b.lerp(c_,.5)+Vector((.004,0,.004)),c_],[.0165,.0195,.0135],k=.004); G.ong([c_+(d-c_)*.05,c_.lerp(d,.45),d],[.0135,.0115,.0018],k=.004)
    a,b,c_=[Vector(v) for v in BOI_]; G.ong([a,a.lerp(b,.5),b],[.026,.030,.021],k=.004); G.ong([b+(c_-b)*.08,b.lerp(c_,.6),c_],[.021,.026,.018],k=.004); ban(G,[(-.330,.276,.006),(-.390,.300,.004),(-.445,.326,.002),(-.480,.340,.0)],[.022,.045,.040,.016],4.2,.004)
    def m_chan(p,n,va): d=np.abs(p[:,1])-.2; c=tron_(L3('#071a34')+np.zeros_like(p),lam,mem(loang(p,16,3),.3,.7)); c=tron_(c,L3('#3a9ad0'),.6*mem(d,.12,.36)); c=c*_k(.75+.5*loang(p,80)); v=van(p,20,6)*.7; c=tron_(c,trang,v*(1-.5*mem(d,.2,.4))); mc=np.where(p[:,0]<-.33,mem(-p[:,0],.43,.49)*mem(np.abs(p[:,1]),.2,.28),mem(d,.33,.42)); c=tron_(c,L3('#a83c22'),.8*mc); return np.concatenate([c,_k(.15*(1-v))],1)
    G.luoi('chan',vo_,lambda p,n,va:.0018*(loang(p*np.array([1,.5,1]),60)-.5)+.0010*np.sin(p[:,0]*330)*mem(-p[:,0],.35,.38)*mem(np.abs(n[:,2]),.5,.8),m_chan)
    # cang
    G=Nan((.03,-.004,-.10),(.72,.48,.11),.003); G.ong([(.085,.175,-.01),(.165,.285,.006),(.245,.385,.008)],[.030,.041,.037],k=.006); G.el((.283,.402,.010),(.046,.042,.040),(0,0,.5),k=.008); G.ong([(.315,.392,.010),(.395,.345,.014),(.470,.290,.012)],[.036,.053,.045],k=.006)
    G.ong([(.462,.278,.006),(.545,.212,.004),(.612,.150,.002),(.642,.098,.0)],[.036,.024,.015,.002],k=.022); G.ong([(.480,.318,.014),(.565,.285,.018),(.640,.218,.012),(.672,.140,.004)],[.026,.0235,.016,.002],k=.005)
    for x,y in((.150,.225),(.190,.285),(.228,.335)): G.ong([(x,y+.02,.008),(x+.026,y-.004,.010),(x+.045,y-.018,.010)],[.016,.010,.0015],k=.008)
    G.ong([(.29,.375,.02),(.318,.350,.024),(.330,.332,.022)],[.014,.009,.0015],k=.008); G.ong([(.30,.428,.02),(.33,.448,.022),(.352,.452,.02)],[.014,.009,.0015],k=.008); G.ong([(.455,.312,.050),(.485,.300,.056),(.505,.290,.050)],[.012,.008,.0015],k=.010)
    N1,N2=[(.462,.278,.006),(.545,.212,.004),(.612,.150,.002),(.642,.098,.0)],[(.480,.318,.014),(.565,.285,.018),(.640,.218,.012),(.672,.140,.004)]
    for i in range(7):  # rang nghien moc tu mat trong hai ngon
        t=.30+.09*i; A_,B_=np.array(spl(N1,t)),np.array(spl(N2,t)); h_=(B_-A_)/np.linalg.norm(B_-A_); k=.0088-.0040*t; G.el(tuple(A_+h_*np.interp(t*3,range(4),(.036,.024,.015,.002))),(k,k,k),k=.004,vang=True); G.el(tuple(B_-h_*np.interp(t*3,range(4),(.026,.0235,.016,.002))),(k,k,k),k=.004,vang=True)
    go=lambda p:sum(np.exp(-((( np.abs(p[:,1])-.345+(p[:,0]-.395)*.62)-o)/.0062)**2) for o in(-.026,-.004,.018))*mem(p[:,0],.33,.37)*(1-mem(p[:,0],.47,.52))*mem(p[:,2],.02,.045)
    def m_cang(p,n,va):
        c=tron_(L3('#051832')+np.zeros_like(p),L3('#0f4890'),mem(loang(p,10,3)+.12*mem(p[:,0],.3,.5),.30,.70)); c=tron_(c,L3('#38b0dc'),.45*go(p)); c=c*_k(.75+.5*loang(p,75)); v=van(p,17,12)*.75*(1-mem(p[:,0],.47,.56)); c=tron_(c,trang,v); d=mem(p[:,0],.50,.60); c=tron_(c,L3('#5a1c5e'),.75*d); c=tron_(c,L3('#c0402a'),.85*mem(p[:,0],.605,.655)); r_=mem(va,.004,-.001); c=tron_(c,L3('#efe6cc'),r_); return np.concatenate([c,_k(.2*(1-v)*(1-r_))],1)
    G.luoi('cang',vo_,lambda p,n,va:.0060*go(p)+.0024*mem(loang(p,120,3),.6,.8)*(1-mem(p[:,0],.5,.56))+.0014*(loang(p,50)-.5),m_cang)
    cu=vl('cuong',(.05,.16,.28),.1,.3,sau=.02,canh_=.3,coat=.5)
    for s in(-1,1):
        ong('matg',[(.132,s*.082,.012),(.158,s*.098,.026),(.176,s*.112,.036)],[.012,.0105,.012],cu,12); ball(.0185,(.186,s*.119,.041),mat('mg%d'%s,(.035,.012,.006),.35,.10,Coat_Weight=1)[0],'matg',(1.15,.9,.9),28); ong('rau',[(.165,s*.036,.004),(.205,s*.052,.012),(.255,s*.098,.018)],[.0065,.0035,.0008],cu,8); ong('rau',[(.165,s*.022,.004),(.200,s*.020,.006),(.222,s*.028,.002)],[.006,.004,.0012],cu,8)
def boi_ghe(ph,ten,p):
    q=p.copy()
    if ten=='chan':
        _c=globals().setdefault('_CH',{}); a0=np.stack([p[:,0],np.abs(p[:,1]),p[:,2]],1)
        if len(p) not in _c: _c[len(p)]=gan_nhat(a0,CHAN+[BOI_+[(-.40,.305,.004),(-.48,.34,0)]])
        k=_c[len(p)]
        def f(a,s):
            b=a.copy()
            for i,H_c in enumerate([c[0] for c in CHAN]+[BOI_[0]]):
                m=k==i
                if not m.any(): continue
                t=a[m]; pi_=ph+i*2.1+(s[m]<0)*math.pi; d=np.hypot(t[:,0]-H_c[0],t[:,1]-H_c[1])
                if i<3: g=.13*np.sin(pi_)*mem(d,.0,.08)+.10*np.sin(pi_-.8)*mem(d,.16,.30); t=xoay2(t,H_c,g); t[:,2]+=.030*np.maximum(0,np.cos(pi_))*mem(d,.05,.3)
                else: pi_=2*ph+(s[m]<0)*.7; t=xoay2(t,H_c,.20*np.sin(pi_)*mem(d,0,.1)+.26*np.sin(pi_-.9)*mem(d,.16,.30)); t[:,2]+=.05*np.cos(pi_-.5)*mem(d,.15,.4)
                b[m]=t
            return b
        q=hai_ben(p,f)
    elif ten=='cang':
        def f(a,s):
            k=np.where(s<0,.90,1.); b=a.copy(); b[:,0]=CANG[0]+(a[:,0]-CANG[0])*k; b[:,1]=CANG[1]+(a[:,1]-CANG[1])*k; b[:,2]*=k; tren_=(b[:,0]+b[:,1]*.75>(.482*k+CANG[0]*(1-k))+(.30*k+CANG[1]*(1-k))*.75)*(a[:,1]>.318-(a[:,0]-.480)*.80-.018)*(a[:,0]>.475)
            kh=.09*(.5+.5*np.sin(ph+(s<0)*2.2)); H_=(CANG[0]+(.475-CANG[0])*k[0],0); d=xoay2(b,(.472,.300),np.where(tren_,kh,0)); return xoay2(d,CANG,-.02+.055*np.sin(ph+(s<0)*1.7))
        q=hai_ben(p,f)
    elif ten in('matg','rau'): q[:,1]+=.008*np.sin(2*ph+(p[:,1]>0)*1.5)*mem(p[:,0],.14,.24)
    q[:,1]+=.012*np.sin(ph); return q
# ===== 4. muc ong: ao dai do ruou, te bao sac to, day dom sang =====
PM=[(-.105,.070,-.068,.076),(-.085,.080,-.076,.088),(.02,.090,-.086,.100),(.16,.090,-.086,.099),(.30,.068,-.066,.075),(.42,.038,-.038,.042),(.51,.014,-.014,.015),(.545,.004,-.004,.004)]
TAY=[([(-.255,.012,.026),(-.36,.020,.034),(-.48,.030,.026),(-.585,.012,.018)],[.021,.017,.011,.002]),([(-.25,.034,.020),(-.37,.072,.028),(-.50,.082,.020),(-.625,.112,.012)],[.023,.019,.012,.002]),([(-.245,.050,.004),(-.35,.115,.006),(-.47,.150,.0),(-.58,.205,.0)],[.023,.018,.011,.002]),([(-.235,.056,-.014),(-.32,.140,-.014),(-.42,.200,-.016),(-.50,.275,-.012)],[.020,.015,.009,.002])]
@con('bcmuc',n=48,goc=74,am=False,px=520,kieu='muc',dx=.10)
def _():
    r=np.random.RandomState(9)
    def sac(p,day,co,s):  # te bao sac to: cham tron nho to khong deu; day: 0..1 mat do tung dinh
        q=np.random.RandomState(s); m=5200; D=np.stack([q.uniform(-.65,.56,m),q.uniform(-.32,.32,m)],1); R_=co*(.35+q.rand(m)**2.2*1.1); d,i=cKDTree(D).query(p[:,:2]+nh3(p,90,s)[:,:2]*.003,k=3); hl=q.rand(m)[i]<day[:,None]; return ((1-mem(d,R_[i]*.75,R_[i]*1.15))*hl).max(1)
    nen_,do_,tham=L3('#b06a4c'),L3('#5c0a16'),L3('#160208')
    def to_(p,n,lung,s,vien=None):
        a=mem(loang(p*np.array([.6,1,1]),9,s),.25,.75); c=tron_(nen_+np.zeros_like(p),L3('#8a2424'),.40+.4*a); c=tron_(c,do_,.85*lung); c=tron_(c,tham,.72*lung**2*mem(loang(p,13,s+3),.25,.65)); k=sac(p,.42+.5*lung,.0056,s); c=tron_(c,L3('#1c0208'),.88*k); g=mem(loang(p,20,s+5),.56,.76)*(1-lung)*.40; c=tron_(c,L3('#4ab8a8'),g); return c*_k(.80+.4*loang(p,85))
    dm=vl('damuc',rough=.24,sau=.045,mu=1.5,gi=(.020,.002,.006),canh_=.10,coat=.75,thuoc=True); b=next(x for x in dm.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Subsurface Weight'].default_value=.10; b.inputs['Subsurface Scale'].default_value=.03; phat_sang(dm,'phat',(.10,.80,1.),2.6)
    # ao
    G=nan_than(PM,(-.13,-.004,-.11),(.57,.125,.115),.003); G.ong([(-.108,0,.066),(-.125,0,.072)],[.018,.006],k=.02)
    DOM=[(x,q,k) for q,k0 in((.28,.0052),) for x,k in zip(np.linspace(-.07,.43,15),np.linspace(k0,k0*.6,15))]
    def diem(p):
        q=goc_q(PM,p); v=np.zeros(len(p))
        for x,q0,k in DOM: v=np.maximum(v,1-mem(np.hypot(p[:,0]-x,(q-q0)*.12),k*.7,k*1.35))
        return v
    def mau(p,n,va): q=goc_q(PM,p); l=mem(q,.18,.92)*(1-.35*mem(p[:,0],.35,.54)); c=to_(p,n,l,3); v=diem(p); vq=np.zeros(len(p)); mp=1-mem(p[:,0],-.104,-.092); c=tron_(c,L3('#e8b090'),.5*mp); return np.concatenate([tron_(c,L3('#9af4ff'),v),_k(.12*(1-v))],1)
    G.luoi('ao',dm,lambda p,n,va:.0016*(loang(p*np.array([.4,1,1]),40)-.5)+.0010*(loang(p,120)-.5)+.0022*diem(p)+.0020*np.exp(-((goc_q(PM,p)-1)/.05)**2),mau); o=next(o for o in S.objects if o.name=='ao'); them('phat',diem(toa(o)),o)
    # vay thoi o duoi ao
    def mepv(u): return .505-.20*u-.115*u**3,.150+.030*u+.09*u**3+.05*np.sin(np.pi*u)*.3
    G=Nan((.10,-.004,-.03),(.56,.27,.05),.003); tam(G,mepv,lambda u,t:(.011*(1-u)+.0042)*np.sin(np.pi*np.clip(t,.03,.97))**.5+.001,.25,.01,lambda X,Y:.012+0*X)
    def mv(p,n,va): y=np.abs(p[:,1]); u=np.clip(y/.25,0,1); a,b_=mepv(u); m=np.minimum(a-p[:,0],p[:,0]-b_); m=np.minimum(m,.25-y); c=to_(p,n,.62*(1-mem(y,.05,.2)),5); s=.5+.5*np.sin((p[:,0]-.1*y)*230+3*loang(p,8)); c=c*_k(1-.22*s*mem(y,.08,.12)); return np.concatenate([tron_(c,L3('#ffd0a8'),.65*(1-mem(m,.001,.010))),_k(np.zeros(len(p)))],1)
    G.luoi('vaym',dm,lambda p,n,va:.0010*np.sin((p[:,0]-.1*np.abs(p[:,1]))*230+3*loang(p,8)),mv)
    # dau va tay
    G=Nan((-.30,-.004,-.09),(-.06,.13,.09),.0028); G.ong([(-.08,0,.0),(-.15,0,.0),(-.20,0,.0),(-.27,0,.004)],[.064,.066,.070,.050],k=.02); G.el((-.178,.060,.010),(.046,.034,.040),k=.025); G.el((-.178,.094,.012),(.021,.015,.021),k=.008,tru=True); G.ong([(-.215,.075,.034),(-.178,.090,.040),(-.138,.076,.032)],[.008,.013,.007],k=.014)
    G.luoi('dau',dm,lambda p,n,va:.0018*(loang(p,46)-.5)+.0010*(loang(p,130)-.5),lambda p,n,va:np.concatenate([tron_(to_(p,n,.80*mem(p[:,2],.015,.06),7),L3('#3aa898'),.45*np.exp(-((np.hypot(p[:,0]+.178,np.abs(p[:,1])-.092)-.030)/.010)**2)),_k(.15*np.ones(len(p)))],1))
    G=Nan((-.65,-.004,-.05),(-.21,.30,.07),.0027)
    for P_,R_ in TAY: G.ong(P_,R_,k=.004)
    def mt_(p,n,va): return np.concatenate([tron_(to_(p,n,.75*mem(n[:,2],.1,.8),11),L3('#e8a888'),.5*mem(-p[:,0],.45,.62)),_k(.08*np.ones(len(p)))],1)
    G.luoi('tay',dm,lambda p,n,va:.0012*np.sin(p[:,0]*260)*mem(n[:,2],.2,-.2)+.0014*(loang(p,60)-.5),mt_)
    G=Nan((-.80,-.004,-.05),(-.21,.22,.05),.0028); X2=[(-.24,.044,-.006),(-.38,.050,-.010),(-.52,.135,-.006),(-.64,.120,-.002),(-.71,.142,.0)]; G.ong(X2,[.012,.0085,.0075,.0075,.010],k=.004); ban(G,[(-.690,.136,.0),(-.735,.150,.002),(-.785,.142,.004)],[.013,.0225,.003],1.8,.012)
    G.luoi('xuctu',dm,lambda p,n,va:.0030*np.maximum(0,np.sin(p[:,0]*300)*np.sin((np.abs(p[:,1])-.14)*330))*mem(-p[:,0],.68,.71),lambda p,n,va:np.concatenate([tron_(to_(p,n,.55*mem(n[:,2],0,.8),13),L3('#ffd8a8'),.6*mem(-p[:,0],.68,.72)*mem(np.sin(p[:,0]*300)*np.sin((np.abs(p[:,1])-.14)*330),.1,.5)),_k(np.zeros(len(p)))],1))
    mi=vl('mimb',(.16,.02,.03),0,.3,sau=.02,mu=1.6,canh_=.2,coat=.6)
    for s in(-1,1): mat_nho((-.178,s*.090,.030),(-.04,s*.75,.85),.0255,('#fff0b8','#d8a428','#4a2606'),mi,'dau',.8,.7,'dau')
def boi_muc(ph,ten,p):
    q=p.copy(); co_=np.sin(ph)
    if ten in('ao','vaym'):
        w=mem(p[:,0],-.12,.1)*(1-mem(p[:,0],.3,.5)); k=1+.055*co_*w; q[:,1]*=k; q[:,2]*=k; q[:,0]+=.012*co_*mem(p[:,0],0,.5)
        if ten=='vaym': y=np.clip((np.abs(p[:,1])-.045)/.2,0,1); q[:,2]+=.060*y**1.2*np.sin(ph*2-(p[:,0]-.3)*15); q[:,1]=np.sign(q[:,1])*np.abs(q[:,1])*(1-.05*y*(1+np.sin(ph*2-(p[:,0]-.3)*15)))
    elif ten in('tay','xuctu'):
        d=np.clip((-p[:,0]-.23)/.4,0,1.4); y=np.abs(p[:,1]); s=np.where(p[:,1]>=0,1.,-1.); q[:,1]=s*(y*(1-.20*co_*d)); q[:,1]+=.042*d**1.35*np.sin(ph-3.2*d+y*9*s+(0 if ten=='tay' else 1.3)); q[:,2]+=.024*d**1.3*np.cos(ph-2.8*d+y*14); q[:,0]-=.020*co_*d
    q[:,0]+=.016*np.sin(ph+.8); return q
# ===== 5. cua dong: mai nhan vong cao nau o liu, tam chan nhon, mot cang to mot cang nho =====
CHAND=[[(.035,.205,-.012),(.070,.345,.046),(.082,.445,.010),(.050,.540,-.055)],[(-.010,.215,-.012),(-.020,.370,.050),(-.045,.480,.010),(-.105,.560,-.055)],[(-.060,.200,-.012),(-.118,.340,.048),(-.172,.440,.010),(-.250,.505,-.055)],[(-.105,.165,-.012),(-.200,.268,.040),(-.275,.340,.006),(-.360,.380,-.055)]]
CANGD=(.100,.170,-.01); KHOPD=(.428,.292,.012); NHOD=.64
@con('bccua',n=56,goc=76,am=True,px=500,kieu='cua',dx=-.05)
def _():
    G=Nan((-.24,-.004,-.12),(.25,.32,.14),.0029); G.el((-.005,0,.004),(.178,.238,.092),k=.03); G.el((.066,0,.004),(.118,.262,.078),k=.05); G.el((-.105,0,-.006),(.095,.140,.064),k=.06); ban(G,[(.150,.0,-.004),(.156,.045,-.004),(.150,.085,-.006)],[.030,.030,.022],1.6,.025)
    for x,y in((.142,.186),(.110,.228),(.066,.254)): G.ong([(x-.014,y-.016,.0),(x+.008,y+.004,.002),(x+.024,y+.012,.003)],[.020,.012,.002],k=.012)
    G.el((.168,.098,.014),(.026,.024,.024),k=.012,tru=True)
    G.ong([(.035,.080,.108),(-.005,.060,.111),(-.045,.058,.106),(-.085,.080,.088)],[.002,.0050,.0050,.002],k=.022,tru=True); G.ong([(-.030,0,.110),(-.030,.050,.107)],[.0035,.0035],k=.022,tru=True)
    ol,na,tham,vang_=L3('#47441a'),L3('#54300f'),L3('#120e05'),L3('#8e6226')
    ranh=lambda p:np.exp(-((np.abs(p[:,1])-.058-5*(p[:,0]+.025)**2)/.012)**2)*mem(p[:,0],-.10,-.06)*(1-mem(p[:,0],.02,.05))
    def mau(p,n,va):
        a=mem(loang(p,6,1),.28,.74); c=tron_(ol+np.zeros_like(p),na,.75*a); r=np.hypot((p[:,0]-.01)/.19,p[:,1]/.26); c=tron_(c,tham,.60*np.exp(-(r/.55)**2)*mem(loang(p,10,4),.2,.7)); c=tron_(c,vang_,.50*mem(r,.84,1.04)); c=c*_k(.78+.44*loang(p,62)); c=tron_(c,tham,.55*mem(loang(p,95,8),.62,.74)*(1-.6*mem(r,.7,1.))); c=tron_(c,tham,.45*ranh(p)*mem(n[:,2],.3,.8)); return np.concatenate([tron_(c,L3('#d8c89a'),mem(n[:,2],-.1,-.5)),_k(.22*np.ones(len(p)))],1)
    vo_=vl('vocd',rough=.33,sau=.040,mu=1.6,gi=(.006,.004,.001),canh_=.10,coat=.45,thuoc=True); G.luoi('mai',vo_,lambda p,n,va:mem(n[:,2],-.1,.3)*(.0007*(loang(p,40)-.5)+.0003*(loang(p,130)-.5)),mau)
    G=Nan((-.40,-.004,-.10),(.13,.60,.09),.0029)
    for P_ in CHAND:
        a,b,c_,d=[Vector(v) for v in P_]; m=a.lerp(b,.5)+Vector((0,0,.008)); G.ong([a,m,b],[.022,.028,.019],k=.004); G.ong([b+(c_-b)*.06,b.lerp(c_,.5)+Vector((.003,0,.004)),c_],[.018,.0215,.0145],k=.004); G.ong([c_+(d-c_)*.05,c_.lerp(d,.45),d],[.0145,.0115,.0018],k=.004)
    def khop(p,i): D=cKDTree(np.array([q[i][:2] for q in CHAND])); return D.query(np.stack([p[:,0],np.abs(p[:,1])],1))[0]
    def m_chan(p,n,va): c=tron_(L3('#40360f')+np.zeros_like(p),L3('#5c3410'),mem(loang(p,13,3),.3,.7)); c=c*_k(.75+.5*loang(p,80)); c=tron_(c,tham,.5*mem(loang(p,42,5),.60,.76)); c=tron_(c,L3('#a8702a'),.55*(1-mem(np.minimum(khop(p,1),khop(p,2)),.010,.034))); c=tron_(c,L3('#2a1608'),.85*(1-mem(khop(p,3),.012,.055))); return np.concatenate([c,_k(.15*np.ones(len(p)))],1)
    G.luoi('chan',vo_,lambda p,n,va:.0012*(loang(p*np.array([1,.5,1]),60)-.5),m_chan)
    G=Nan((.05,-.004,-.11),(.60,.45,.12),.0029); G.ong([(.100,.170,-.01),(.165,.262,.004),(.212,.330,.008)],[.030,.043,.038],k=.006); G.el((.242,.350,.012),(.050,.045,.043),(0,0,.4),k=.007); G.ong([(.275,.350,.012),(.345,.325,.018),(.420,.262,.014)],[.044,.074,.058],k=.006); G.ong([(.250,.318,.02),(.268,.300,.022),(.278,.284,.020)],[.013,.009,.0015],k=.010)
    N1,N2=[(.408,.232,.008),(.468,.176,.006),(.510,.116,.004),(.518,.064,.002)],[(.432,.288,.014),(.522,.240,.018),(.568,.160,.012),(.560,.086,.004)]; R1,R2=(.036,.027,.018,.003),(.032,.029,.019,.003)
    G.ong(N1,R1,k=.022); G2=Nan((.36,-.004,-.06),(.62,.36,.09),.0027); G2.ong(N2,R2,k=.005)
    for i in range(6):
        t=.26+.105*i; A_,B_=np.array(spl(N1,t)),np.array(spl(N2,t)); h_=(B_-A_)/np.linalg.norm(B_-A_); k=(.0125 if i==1 else .0085)-.0035*t; G.el(tuple(A_+h_*np.interp(t*3,range(4),R1)),(k,k,k),k=.005,vang=True); G2.el(tuple(B_-h_*np.interp(t*3,range(4),R2)),(k,k,k),k=.005,vang=True)
    def m_cang(p,n,va):
        y=np.abs(p[:,1]); c=tron_(L3('#4a3410')+np.zeros_like(p),L3('#7c4014'),mem(loang(p,9,3)+.25*mem(p[:,0],.28,.42),.35,.80)); c=c*_k(.75+.5*loang(p,70)); c=tron_(c,tham,.50*mem(loang(p,48,7),.60,.76)*(1-mem(p[:,0],.40,.48))); c=tron_(c,L3('#d8a04c'),.45*np.exp(-((p[:,0]-.262-.4*(y-.33))/.016)**2)); d=mem(p[:,0]+.55*(.30-y),.44,.54); c=tron_(c,L3('#d0a050')*_k(.8+.3*loang(p,60)),.80*d); c=tron_(c,L3('#6a3a18'),.75*(1-mem(y,.075,.125))*mem(p[:,0],.45,.5)); r_=mem(va,.004,-.001); c=tron_(c,L3('#f2e8cc'),r_); return np.concatenate([c,_k(.2*(1-r_))],1)
    ch=lambda p,n,va:.0011*(loang(p,50)-.5)+.0012*mem(loang(p,110,3),.62,.8)*(1-mem(p[:,0],.42,.5)); G.luoi('cang',vo_,ch,m_cang); G2.luoi('ngon',vo_,ch,m_cang)
    cu=vl('cuongd',(.20,.13,.05),.1,.3,sau=.02,canh_=.3,coat=.5)
    for s in(-1,1):
        ong('matg',[(.146,s*.084,.012),(.166,s*.096,.026),(.180,s*.104,.034)],[.013,.0115,.012],cu,12); ball(.0185,(.187,s*.108,.038),mat('md%d'%s,(.010,.007,.005),.2,.08,Coat_Weight=1)[0],'matg',(1.1,.95,.95),28); ong('rau',[(.172,s*.040,.0),(.200,s*.046,.006),(.226,s*.060,.004)],[.0055,.0032,.0008],cu,8)
def boi_cua(ph,ten,p):
    q=p.copy()
    if ten=='chan':
        _c=globals().setdefault('_CH',{})
        if len(p) not in _c: _c[len(p)]=gan_nhat(np.stack([p[:,0],np.abs(p[:,1]),p[:,2]],1),CHAND)
        k=_c[len(p)]
        def f(a,s):
            b=a.copy()
            for i,c in enumerate(CHAND):
                m=k==i; H_c=c[0]; t=a[m]; pi_=ph+i*math.pi*.9+(s[m]<0)*math.pi; d=np.hypot(t[:,0]-H_c[0],t[:,1]-H_c[1]); t=xoay2(t,H_c,.13*np.sin(pi_)*mem(d,0,.08)+.08*np.sin(pi_-.8)*mem(d,.15,.28)); t[:,2]+=.030*np.maximum(0,np.cos(pi_))*mem(d,.05,.3); b[m]=t
            return b
        q=hai_ben(p,f)
    elif ten in('cang','ngon'):
        def f(a,s):  # ben s>0 la cang nho: thu ca cang quanh khop vai
            if ten=='ngon': a=xoay2(a,KHOPD,.12*(.5+.5*np.sin(ph+(s>0)*2.2)))
            k=_k(np.where(s>0,NHOD,1.)); b=np.array(CANGD)+(a-np.array(CANGD))*k; return xoay2(b,CANGD,-.02+.05*np.sin(ph+(s>0)*1.7))
        q=hai_ben(p,f)
    elif ten in('matg','rau'): q[:,1]+=.006*np.sin(2*ph+(p[:,1]>0)*1.5)*mem(p[:,0],.15,.24)
    q[:,1]+=.010*np.sin(ph); return q
BOI={'duoi':boi_duoi,'rua':boi_rua,'ghe':boi_ghe,'muc':boi_muc,'cua':boi_cua}
# ===== quay =====
def xoa():
    for o in list(S.objects):
        if o is not cam: bpy.data.objects.remove(o)
    for a in(bpy.data.meshes,bpy.data.materials,bpy.data.images,bpy.data.lights,bpy.data.worlds):
        for x in list(a):
            if x.users==0: a.remove(x)
    globals().pop('_CH',None)
def quay(ten):
    g,o=CON[ten]; xoa(); random.seed(7); rs.seed(5); g(); D=[x for x in S.objects if x.type=='MESH']; nuong(D); D=[(x,x.name.split('.')[0],toa(x)) for x in D]
    canh3(o['goc'],int(o['px']*NHANH),1.6,1.08,o['am'],(1,.80,.52) if o['am'] else (.55,.85,1),24)
    for x in list(C.objects):
        if x.type=='LIGHT': bpy.data.objects.remove(x)
    # den chinh cao tren trai; ven thap hai ben de vien hinh noi tren cat sang, xoay huong nao cung con khoi
    ve_=(1,.80,.52) if o['am'] else (.55,.85,1); area((-1.3,1.25,2.9),(0,0,0),.8,105,(1,.95,.86)); area((1.9,-1.7,1.2),(0,0,0),.8,60,ve_); area((-2.3,-.9,.9),(0,0,0),.7,42,ve_); area((1.2,2.4,.9),(0,0,0),.7,46,ve_)
    S.cycles.samples=int(os.environ.get('MAU',24)); os.makedirs(f'{RA}/{ten}',exist_ok=True); n=SOK or o['n']
    for k in (LE or range(n)):
        ph=k/n*2*math.pi
        for ob,t,c0 in D: ob.data.vertices.foreach_set('co',(BOI[o['kieu']](ph,t,c0.astype(np.float64))+np.array([o.get('dx',0),0,0])).astype(np.float32).ravel()); ob.data.update()
        S.render.filepath=f'{RA}/{ten}/{k:02d}.png'; bpy.ops.render.render(write_still=True)
    print('XONG',ten,n,flush=True)
for ten in (list(CON) if CAN=='het' else CAN.split(',')): quay(ten)
