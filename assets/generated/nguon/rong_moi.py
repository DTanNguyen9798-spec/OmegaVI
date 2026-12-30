# Rong nguyen con ban moi (thu dang 25/12/2026, thay linhthu_rong.py khi duoc duyet). Mat quay phai, khung 1,5:1, nen trong suot.
# python rong_moi.py <thu muc ra> [--px 640] [--mau 24] [--pha 0] [--ten rong] [--cat u0,u1,v0,v1: chi dung mot vung de soi]
# Dau: khoi c_rong cua cathuc.py (cung dau rong Rong Ho), bom/rau/sung dung lai o day. Than, chan, vay: rong_moi_khoi.py.
# Chuyen dong: python rong_moi.py <thu muc ra> --dai 40 [--px 900] [--buoc 4]: ra rong_00.png..rong_39.png, lap kin, khung da co thi bo qua.
# Da, vay, bung, mong dung MOT lan o the nghi roi uon theo xuong (Buoc, keo) nen vay khong truot, khong nhay; bom, rau, gai dung lai moi khung tu hat co dinh.
import os,sys,math,argparse,time
_D=os.path.dirname(os.path.abspath(__file__))
ap=argparse.ArgumentParser(); ap.add_argument('ra'); ap.add_argument('--px',type=int,default=640); ap.add_argument('--mau',type=int,default=24); ap.add_argument('--pha',default='tinh'); ap.add_argument('--ten',default='rong'); ap.add_argument('--cat',default=''); ap.add_argument('--dai',type=int,default=0); ap.add_argument('--buoc',type=int,default=1)
A_=ap.parse_args(); os.makedirs(A_.ra,exist_ok=True); T0=time.time()
NS={'__file__':_D+'/cathuc.py','__name__':'dau'}; sys.argv=['x','1',A_.ra+'/tam','-']
exec(open(_D+'/cathuc.py',encoding='utf8').read().split('\n# ===== lop chuyen')[0],NS)
import numpy as np,bpy
from mathutils import Vector,Matrix
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter,map_coordinates
from scipy.spatial import cKDTree
S=bpy.context.scene; C=S.collection
exec(open(_D+'/rong_moi_khoi.py',encoding='utf8').read())
GOC,NGUA=24,5                       # may anh lech ve phia truoc 24 do, nhin xuong 5 do
HOP=(-5.88,6.02,-4.15,4.32) if A_.dai else (-5.62,5.70,-3.36,4.19)  # khung hinh theo don vi mo hinh: ban dong (chung cho moi khung) rong hon ban tinh
NGOC=V(.003,.060,.044); NGOC2=V(.008,.120,.062); VG=V(1.,.60,.15); NGA=V(.74,.58,.37)
# xuong song tu chop duoi den gay: x,y,z,ban kinh,goc lat bung ve may anh (do)
XUONG=[(-4.78,.0,1.72,.05,-20),(-4.64,.0,1.25,.10,-24),(-5.0,.0,.70,.155,-28),(-5.32,.0,.08,.21,-32),(-5.05,.05,-.60,.27,-36),(-4.3,.1,-1.02,.33,-38),(-3.4,.1,-1.10,.41,-34),(-2.62,.05,-.70,.50,-30),(-2.12,.0,.05,.54,-30),(-1.55,.0,.88,.55,-32),(-.72,.0,1.24,.55,-34),(.05,.0,.76,.56,-32),(.62,.0,-.18,.59,-24),(1.3,.0,-.82,.66,-14),(2.12,.0,-.80,.75,-8),(2.72,.0,-.12,.72,-6),(2.72,.0,.66,.57,-6),(2.50,.0,1.3,.47,-6),(2.70,.0,1.86,.43,-6),(3.12,.0,2.14,.40,-6)]
def _xuong(pha,n=260):  # pha None: the nghi (anh tinh da duyet); tra ve diem, ban kinh, tiep tuyen, huong lung, huong hong, chieu dai
    Q,dai=catmull(XUONG,n); s=np.linspace(0,1,n); r=Q[:,3]*(1+.07*np.sin(np.pi*s)); g=np.radians(Q[:,4]); Q=Q[:,:3].copy()
    if pha is not None:  # song chay tu co ve duoi, bien do lon dan ve duoi
        T=dv(np.gradient(Q,axis=0)); N0=dv(np.stack([-T[:,2],np.zeros(n),T[:,0]],1)); a=.045+.120*(1-muot(.12,.9,s)); Q+=N0*(a*np.sin(TAU*(s*1.3+pha)))[:,None]; Q[:,1]+=a*.6*np.sin(TAU*(s*1.1+pha)+1)
        duoi=(1-muot(.02,.30,s))**1.5; Q+=N0*(.30*duoi*np.sin(TAU*(pha+s*2.6)+2.2))[:,None]; Q[:,0]+=.16*duoi*np.cos(TAU*(pha+s*1.5)+.6)  # duoi quat rieng, lech nhip voi than
    T=dv(np.gradient(Q,axis=0)); N0=dv(np.stack([-T[:,2],np.zeros(n),T[:,0]],1)); Sd=np.cross(T,N0); N=N0*np.cos(g)[:,None]+Sd*np.sin(g)[:,None]; return Q,r,T,N,np.cross(T,N),dai
# chan: vai, khuyu, co, ban, huong ngon, ban kinh vai/khuyu/co, xoe, co phai chan truoc
CHAN=[dict(v=(1.95,-.52,-.55),k=(1.12,-.98,-1.2),c=(1.70,-1.02,-2.08),b=(1.98,-1.05,-2.42),h=(1,-.25,-.05),r=(.50,.33,.215),truoc=1,gan=1),
      dict(v=(2.35,.5,-.6),k=(2.75,.95,-1.42),c=(3.62,.92,-1.22),b=(3.98,.86,-1.08),h=(1,-.3,.10),r=(.53,.40,.255),truoc=1,gan=0),
      dict(v=(-2.42,-.42,-.55),k=(-1.80,-.86,-1.36),c=(-2.84,-.98,-1.96),b=(-2.68,-1.04,-2.42),h=(1,-.3,-.05),r=(.56,.35,.205),truoc=0,gan=1),
      dict(v=(-2.3,.42,-.6),k=(-1.26,.8,-1.15),c=(-1.66,.9,-1.96),b=(-1.42,.88,-2.3),h=(1,-.2,-.05),r=(.52,.32,.2),truoc=0,gan=0)]
def cach(p,ds):  # khoang cach toi cac khuc non (a,b,ra,rb)
    d=np.full(len(p),9.)
    for a,b,ra,rb in ds: a,b=np.asarray(a,float),np.asarray(b,float); e=b-a; t=np.clip((p-a)@e/(e@e+1e-9),0,1); d=np.minimum(d,np.linalg.norm(p-a-t[:,None]*e,axis=1)-(ra+(rb-ra)*t))
    return d
class Buoc:  # gan dinh cua the nghi vao xuong song va chan; keo(pha) dua dinh sang the moi
    def __init__(s,Vt,X,chan=None,khuc=None):  # chan None: tron theo khoang cach (da); -1: chi theo than; 0..3: chi theo chan do; khuc 0 bap tren, 1 cang, 2 ban, 3 cang va ban: khong nhay khuc o hom khuyu
        Q,r,T,N,Sd,dai=X['x0']; n=len(Q); s.V=Vt=np.asarray(Vt,float).reshape(-1,3); d,i=cKDTree(Q).query(Vt); h=dai/(n-1); s.i=np.clip(i+np.clip(np.sum((Vt-Q[i])*T[i],1)/h,-1,1),0,n-1); dt=d-r[i]
        tot=np.full(len(Vt),9.); s.ch=np.zeros(len(Vt),int); s.tau=np.zeros(len(Vt)); s.ng=np.zeros(len(Vt))
        for k,(v,kk,c,b,u,hh,*_) in enumerate(X['chi']):
            if chan is not None and chan!=k: continue
            rr=CHAN[k]['r']; R=(rr[0],rr[1],rr[2],rr[2]*1.15); P=(v,kk,c,b)
            mw=np.zeros(len(Vt)); mt=np.zeros(len(Vt))
            for q in range(3):
                if khuc is not None and khuc!=q and not(khuc==3 and q>0): continue
                e=P[q+1]-P[q]; t_=np.clip((Vt-P[q])@e/(e@e),0,1); dd=np.linalg.norm(Vt-P[q]-t_[:,None]*e,axis=1)-(R[q]+(R[q+1]-R[q])*t_); m=dd<tot; tot[m]=dd[m]; s.ch[m]=k; s.tau[m]=q+t_[m]; e=np.exp(-np.clip(dd,-.6,3)/.07); mw+=e; mt+=e*(q+t_)
                if q==2: s.ng[m]=np.linalg.norm(Vt[m]-b,axis=1)
            for e,R2 in((hh*1.25,.34),(-hh*.85,.30))[:1 if k==1 else 2] if khuc in(None,2,3) else ():  # ngon va mong di theo ban chan, khong bat nham sang cang chan khac
                t_=np.clip((Vt-b)@e/(e@e),0,1); dd=np.linalg.norm(Vt-b-t_[:,None]*e,axis=1)-R2; m=dd<tot; tot[m]=dd[m]; s.ch[m]=k; s.tau[m]=3; s.ng[m]=np.linalg.norm(Vt[m]-b,axis=1)
            if khuc in(None,3): m=(s.ch==k)&(s.tau<2.6); s.tau[m]=mt[m]/mw[m]  # da: chuyen khuc muot, khong rach o hom khuyu
        s.w=muot(-.10,.24,dt-tot) if chan is None else np.full(len(Vt),float(chan>=0))
    def song(s,V_,i,X):  # dua diem theo khung xuong song tai chi so i (thuc)
        A,B=X['x0'],X['x']; j=np.minimum(i.astype(int),len(A[0])-2); f=(i-j)[:,None]; g=lambda a:a[j]*(1-f)+a[j+1]*f; e=V_-g(A[0]); return g(B[0])+sum(g(B[k])*np.sum(e*g(A[k]),1)[:,None] for k in(2,3,4))
    def keo(s,X):
        if X['pha'] is None: return s.V
        ra=s.song(s.V,s.i,X)
        for k,(v,kk,c,b,*_) in enumerate(X['chi']):
            m=np.nonzero((s.w>0)&(s.ch==k))[0]
            if not len(m): continue
            P=s.V[m]; ta=s.tau[m]
            for tam,go,we in zip((b,c,kk,v),X['goc'][k][::-1],(muot(.12,.60,s.ng[m])*(ta>2.),muot(1.70,2.15,ta),muot(.75,1.30,ta),muot(.15,.95,ta))):
                a=go*we; ca,sa=np.cos(a),np.sin(a); e=P-tam; P=tam+np.stack([e[:,0]*ca+e[:,2]*sa,e[:,1],-e[:,0]*sa+e[:,2]*ca],1)
            P=s.song(P,np.full(len(m),X['neo'][k]),X); w=s.w[m][:,None]; ra[m]=ra[m]*(1-w)+P*w
        return ra
def goc_chan(pha):  # goc xoay (rad) vai, khuyu, co, ngon cua tung chan: boi trong may, khop sau tre hon khop truoc
    f=lambda A,lech,k:math.radians(A)*math.sin(TAU*(pha-lech)+(0,2.6,3.4,.7)[k]); g=lambda k:math.radians(22)*math.sin(TAU*(2*pha-.3)+(0,2.6,3.4,.7)[k])  # vuot bam mo rieng, nhanh gap doi nhip chan
    return [(f((8,7,8,6)[k],0,k),f((12,11,13,9)[k],.10,k),f(14,.20,k),f(8,.28,k)+g(k)) for k in range(4)]
def vat_():
    g=dict(vay=vl_('vay',.09,1.7,(.002,.006,.005),.25),bung=vl_('bung',.10,1.5,(.05,.018,.006),.2,.35,.3),lua=vl_('lua',.13,1.7,(.014,.0,.001),.22,.12,.25,.02),vang=vl_('vang',.10,1.6,(.05,.014,.002),.4,.1,.22),da=vl_('da',.12,1.5,(.002,.004,.004),0.))
    NS['RM'][0]=tuple(NGOC*1.05); NS['RM'][1]=tuple(NGOC2); cu=set(C.objects); ham=NS['c_rong'](); ds=[o for o in C.objects if o not in cu and o.type=='MESH']; NS['nuong'](ds); giu=[]
    for o in ds:
        ten=o.name.split('.')[0]; vm=o.data.materials[0].name.split('.')[0] if o.data.materials else ''
        if ten in('bom','rongrau','song','sung') or vm in('doson','cam') or (o in ham and vm=='vangr'): bpy.data.objects.remove(o); continue
        giu.append((o,o in ham))
    m=bpy.data.materials.get('luoir'); b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(.16,.003,.006,1)
    g['dau']=[(o,h) for o,h in giu]; [C.objects.unlink(o) for o,_ in giu]; [C.objects.unlink(o) for o in list(C.objects)]; return g
def tinh_(g):  # dung mot lan o the nghi: da, vay, bung, vien, mong
    rs=np.random.RandomState(7); X0=_xuong(None); Q,r,T,N,Sd,dai=X0; n=len(Q); lay=lay_(X0)
    moi_da=lambda:Da((-5.5,-1.7,-2.9),(4.9,1.6,3.1),.035); da=moi_da(); rieng=[moi_da()]; rieng[0].chuoi(Q[::4],r[::4]*.95,.06)  # da: lien khoi de ap vay; rieng: than va tung chan tach roi de hien, khong co mang noi bi keo rach
    da.chuoi(Q[::4],r[::4]*.95,.06); GV,GB,GK=Gop(),Gop(),Gop(); than_=[(Q[i],Q[min(n-1,i+4)],r[i],r[min(n-1,i+4)]) for i in range(0,n-1,4)]
    # ----- chan -----
    chi=[]
    for ci,ch in enumerate(CHAN):
        dt_,dd_=moi_da(),moi_da(); rieng+=[dt_,dd_]
        def chuoi2(P,R,k,vao=dd_): da.chuoi(P,R,k); vao.chuoi(P,R,k)
        v,k,c,b=(V(*ch[x]) for x in'vkcb'); h=dv(ch['h']); r0,r1,r2=ch['r']; u=dv(k-v); giua=v+(k-v)*.5; bap=c+(k-c)*.68+dv(np.cross(np.cross(c-k,h),c-k))*.0
        chuoi2([v-u*.12,giua,k],[r0,r0*.86,r1*.95],.16,dt_); chuoi2([k,bap,c+(k-c)*.3,c],[r1*.92,r1*1.0,r2*1.0,r2*.92],.10); chuoi2([c,b],[r2,r2*1.15],.08)
        ng=dv(np.cross(h,(0,0,1))); up=np.cross(ng,h); ngon=[]
        for goc,dl,lui in((-.62,.95,0),(-.05,1.08,0),(.52,.95,0),(2.75,.72,.0)):
            if goc>2 and ci==1: continue  # tay vuon toi: ngon cai nam ngua tren cang chan, khuat trong anh tinh nhung dam xuyen khi cu dong
            d=h*math.cos(goc)+ng*math.sin(goc); g0=b+d*r2*.6; k1=b+d*(r2+.24*dl)+up*.15; k2=k1+d*.25*dl-up*.03; k3=k2+d*.17*dl-up*.15; chuoi2([b,g0,k1,k2,k3],[r2*.95,.165,.150,.128,.100],.04); ngon.append((g0,k1,k2,k3,d,dl))
        chi.append((v,k,c,b,u,h,up,ng,ngon,[(v-u*.1,k,r0,r1),(k,c,r1,r2),(c,b,r2,r2*1.15)]))
    da.xong(); [x.xong() for x in rieng]; ds=[x.luoi('da',g['da'],NGOC*.35) for x in rieng]
    # ----- vay lung: hang cach deu theo do lon than -----
    l=.10; hang=0; go=[];tr=[];ra_=[];ko=[];ma=[]
    while l<dai-.06:
        c,t,nn,sd,rr=lay(l); NQ=11 if rr<.19 else 15 if rr<.31 else 19; w=TAU*rr/NQ
        for k in range(-NQ//2,NQ//2+1):
            th=(k+.5*(hang%2))*TAU/NQ; d=abs(math.degrees(th))
            if d>121: continue
            o=nn*math.cos(th)+sd*math.sin(th); go.append(c+o*rr*.98); tr.append(-t); ra_.append(o); ko.append(w); ma.append(d)
        l+=max(.026,w*.62); hang+=1
    go,tr,ra_,ko,ma=map(np.array,(go,tr,ra_,ko,ma)); rn=rs.rand(len(go)); cd=np.min([cach(go,x[9][:2]) for x in chi],0); giu=cd>-.05; go,tr,ra_,ko,ma,rn=(x[giu] for x in(go,tr,ra_,ko,ma,rn)); P,nm=da.ap(go,3); u=muot(20,115,ma)[:,None]
    rai_vay(GV,'tron',P-nm*.015,tr,nm,ko*1.55,ko*1.22,ko*.95,(NGOC*(1-u)+NGOC2*u),VG*(.62+.3*u),rn,om=da)
    # ----- bung: tam ngang nga, mep vang, xep lop ve phia duoi -----
    J=25; uu=np.linspace(-1,1,J); th=np.pi+uu*math.radians(63); l=.12
    while l<dai-.05:
        rr=lay(l)[4]; dl=max(.045,rr*.40); hg=((1.22,.93),(.95,1.02),(.6,1.075),(.25,1.105),(.07,1.115),(.0,1.10),(.0,1.03)); Vt=[];ma=[];ki=[]
        for i,(a,nang) in enumerate(hg):
            c,t,nn,sd,r_=lay(np.clip(l+dl*(a-.30*(1-uu**2)),0,dai)); Vt.append(c+(nn*np.cos(th)[:,None]+sd*np.sin(th)[:,None])*(r_*(nang-.05*np.abs(uu)**5))[:,None])
            vi=np.maximum(1. if i>=4 else 0.,muot(.90,.97,np.abs(uu)))[:,None]; to=(.30,.62,.92,1.05,1,1,.5)[i]; ma.append(NGA*to*(1-.35*np.abs(uu)[:,None]**3)*(1-vi)+VG*.85*vi); ki.append(vi[:,0])
        GB.them(np.array(Vt),o_luoi(len(hg),J),np.array(ma).reshape(-1,3),np.array(ki).ravel(),.33,np.stack(np.broadcast_arrays(np.arange(len(hg))[:,None]*.05+l,uu[None]*rr,0.),-1)); l+=dl
    # vien vang chay doc hai ben tam bung
    for sg in(-1,1):
        l=np.arange(.12,dai-.05,.055); c,t,nn,sd,r_=lay(l); a=math.pi+sg*math.radians(61); o=nn*math.cos(a)+sd*math.sin(a); rai_vay(GK,'tron',c+o*r_[:,None]*1.0,-t,o,.03+r_*.26,.02+r_*.24,.02+r_*.22,VG*.8,VG,rs.rand(len(l)),1.)
    # ----- vay chan -----
    ds+=[GV.ra('vay',g['vay']),GB.ra('bung',g['bung']),GK.ra('vien',g['vang'])]; gan=[-1]+[(k,q) for k in range(4) for q in(0,3)]+[-1,-1,-1]
    for ci,((v,k,c,b,u,h,up,ng,ngon,khuc),ch) in enumerate(zip(chi,CHAN)):
        GK=Gop(); GC=[Gop(),Gop(),Gop()]
        for GV,a,e,ra0,ra1,kieu,so in((GC[0],v-u*ch['r'][0]*.92,k,ch['r'][0],ch['r'][1],'lua',12),(GC[1],k-(c-k)*.12,c,ch['r'][1]*.95,ch['r'][2],'tron',11),(GC[2],c,b+h*.1,ch['r'][2],ch['r'][2]*1.2,'tron',11)):
            d=e-a; ln=np.linalg.norm(d); d/=ln; x1=dv(np.cross(d,(0,0,1))); x2=np.cross(d,x1); x=0; hang=0; go=[];tr=[];ko=[];hg_=[];x_=[]
            while x<ln:
                rr=ra0+(ra1-ra0)*x/ln; w=TAU*rr/so; rr=rr*math.sqrt(max(.02,1-max(0,1-x/ra0)**2)) if kieu=='lua' else rr
                for q in range(so): t_=(q+.5*(hang%2))*TAU/so; o=x1*math.cos(t_)+x2*math.sin(t_); go.append(a+d*x+o*rr); hg_.append(o); tr.append(d+(V(-.45,0,.25)*(1-x/ln) if kieu=='lua' else 0)); ko.append(w); x_.append(x/ln)
                x+=w*(.62 if kieu=='lua' else .62); hang+=1
            go,tr,ko,hg_,x_=map(np.array,(go,tr,ko,hg_,x_)); rn=rs.rand(len(go)); m=cach(go,than_)>-.03
            if kieu=='lua': m&=cach(go,khuc[1:])>-.03
            go,tr,ko,hg_,rn,x_=go[m],tr[m],ko[m],hg_[m],rn[m],x_[m]; P,nm=da.ap(go,6); m=(np.linalg.norm(P-go,axis=1)<.26)&(np.sum(nm*hg_,1)>-.1)&(np.abs(da.do(P))<.03); P,nm,tr,ko,rn,x_=P[m],nm[m],tr[m],ko[m],rn[m],x_[m]
            if kieu=='lua': f=muot(.25,.95,x_); rai_vay(GV,'lua',P-nm*.02,tr,nm,ko*(2.25-.65*f),ko*(1.28+.04*f),ko*(1.20-.62*f),(NGOC2*.9)*(1-f[:,None])+NGOC*1.4*f[:,None],VG*np.interp(f,(0,1),(.95,.7))[:,None],rn,om=da)
            else: rai_vay(GV,'tron',P-nm*.012,tr,nm,ko*1.55,ko*1.25,ko*.95,NGOC*1.3,VG*.6,rn,om=da)
        # ngon: tam vay ngang tren mu ngon, mong vang dai cong
        for g0,k1,k2,k3,d,dl in ngon:
            D,_=catmull([g0,k1,k2,k3],8); t_=dv(np.gradient(D,axis=0)); sid=dv(np.cross(t_,up))
            for j,lech in enumerate((-.9,0,.9)): o=dv(np.cross(sid,t_)*math.cos(lech)+sid*math.sin(lech)); P,nm=da.ap(D+o*.1,5); rai_vay(GV,'tron',P-nm*.01,t_,nm,.15,.17 if j==1 else .12,.12,NGOC*1.2,VG*.9,rs.rand(len(P)),om=da)
            dau_=dv(k3-k2); ong_(GK,[k3-dau_*.08,k3+dau_*.08+d*.05,k3+d*.30*dl-up*.02,k3+d*.50*dl-up*.20,k3+d*.52*dl-up*.46],[.105,.122,.094,.052,.003],[(.55,.28,.05),(.95,.56,.14),(1,.68,.24),(1,.8,.42)],nham=.2,N=16)
        ds+=[x.ra('vaychan',g['vay']) for x in GC]+[GK.ra('mong',g['vang'])]; gan+=[(ci,0),(ci,1),(ci,2),(ci,2)]
    return dict(x0=X0,chi=chi,ds=ds,gan=gan)
def lay_(X):
    Q,r,T,N,Sd,dai=X; L=np.linspace(0,dai,len(Q)); return lambda l:[np.stack([np.interp(l,L,a[:,k]) for k in range(3)],-1) for a in(Q,T,N,Sd)]+[np.interp(l,L,r)]
def buoc_tinh(X):  # nho vi tri nghi va gan xuong cho moi luoi tinh
    X['neo']=[float(np.argmin(np.linalg.norm(X['x0'][0]-c[0],axis=1))) for c in X['chi']]; X['bu']=[Buoc(NS['toa'](o),X,*(k if isinstance(k,tuple) else (k,))) for o,k in zip(X['ds'],X['gan'])]
def rong(pha,g,X):
    X['x']=_xuong(pha); X['pha']=pha; X['goc']=None if pha is None else goc_chan(pha); DONG[0]=pha is not None; Q,r,T,N,Sd,dai=X['x']; lay=lay_(X['x']); lay0=lay_(X['x0']); GL,GK=Gop(),Gop(); pm=0. if pha is None else pha
    for o,b in zip(X['ds'],X['bu']): C.objects.link(o); o.data.vertices.foreach_set('co',b.keo(X).astype(np.float32).ravel()); o.data.update()
    def theo(p,d): K=Buoc(np.array([p,p+dv(d)*.06]),X,so).keo(X); return K[0],dv(K[1]-K[0])
    for so,((v,k,c,b,u,h,up,ng,ngon,khuc),ch) in enumerate(zip(X['chi'],CHAN)):
        nhin=-1 if ch['gan'] else 1
        # chum khuyu va chum vai
        def chum(goc,huong,m_,dai_,w,rai,sd_):
            r_=np.random.RandomState(sd_)
            for i in range(m_):
                e=(i+.5)/m_*2-1; d=dv(dv(huong)+V(0,.15*r_.randn()+nhin*.25,0)+dv(np.cross(huong,(0,1,0)))*e*rai); p_,d=theo(goc+V(0,nhin*.05*r_.rand(),0)+dv(np.cross(huong,(0,1,0)))*e*w*1.2,d); lon(GL,day_lua(p_,d,dai_*(1-.35*e*e)*(.85+.3*r_.rand()),(0,0,.25-.2*e),np.cross(d,(0,1,0)),.15,pm-.10,r_.rand()*2+i*.9-TAU*.10),w*(.8+.4*r_.rand()),.42,(.3,-1,.1),rn=r_.rand())
        ci=int(abs(v[0])*10); chum(k-u*.02,(-1,0,.35) if ch['truoc'] else (-1,0,.1),7,.95,.10,.55,ci); chum(c+(k-c)*.12,(-1,0,.15),4,.5,.065,.5,ci+1)
        if ch['truoc'] and ch['gan']: chum(v+V(-.38,-.25,.12),(-1,-.1,.42),8,1.35,.125,.42,ci+2)
        if not ch['truoc'] and ch['gan']: chum(v+V(-.38,-.25,.05),(-1,-.1,.15),6,.85,.10,.5,ci+2)
    # ----- gai lung -----
    Q0=X['x0'][0]; dg=np.linspace(0,dai,len(Q0)); gi=(np.abs(Q0[:,0]+.65)<.8)&(Q0[:,2]>0); ld=dg[gi][np.argmax(Q0[gi][:,2])]; lc=dg[np.argmin(np.linalg.norm(Q0-V(.42,0,.20),axis=1))]; l=.80; i=0
    while l<lc:  # to nhat o dinh lung (ld), nho dan ve hai dau, dung truoc hom vai
        rr=lay0(l)[4]; e=.40+.60*math.sin(math.pi/2*(l/ld))**1.6 if l<ld else .34+.66*math.cos(math.pi/2*(l-ld)/(lc+.1-ld))**.9; to=(.24+rr*1.0)*e*(1. if i%2==0 else .72); c,t,nn,sd,_=lay(l); g0=c+nn*rr*.86
        lon(GK,[g0+t*to*.14,g0+nn*to*.38+t*to*.02,g0+nn*to*.74-t*to*.18,g0+nn*to*.96-t*to*.50,g0+nn*to*1.06-t*to*.88],to*.23,.24,sd,KIM_,5,nhon=1.05,goc_=1.15,rn=i*.37,sau=.34)
        l+=.13+rr*.34; i+=1
    # ----- chum duoi: moc quanh doan chop, lon cuoi noi thang xuong song -----
    r_=np.random.RandomState(4)
    for i in range(30):
        e=i/29; l=.02+.95*(1-e)**1.3; c,t,nn,sd,rr=lay(l); q=i*2.4; o=nn*math.cos(q)+sd*math.sin(q)*.5; d=-t*(1.0+.5*e)+o*(.75-.5*e); lon(GL,day_lua(c+t*.05,d,(.60+.90*e)*(.8+.4*r_.rand()),V(.42,0,.18)+o*.12,np.cross(d,(0,1,0)),.20,pm-.12,r_.rand()*1.6+i*.35-TAU*.12,vong=.95),(.085+.05*e)*(.75+.5*r_.rand()),.45,(.3,-1,.1),(LUA,DO_,LUA,LUA,CAM_)[i%5],rn=r_.rand())
    dau_rong(pha,g,Q,lay,dai,GL,GK); GL.ra('lua',g['lua']); GK.ra('vang',g['vang'])
def dau_rong(pha,g,Q,lay,dai,GL,GK):
    k=.95; nghi=pha is None; w=0. if nghi else math.sin(TAU*(pha-.05)); ngam=0. if nghi else .5-.5*math.cos(TAU*pha); pha=0. if nghi else pha; M=Matrix.Translation(Vector(Q[-1]+V(.10,0,.06)))@Matrix.Rotation(math.radians(4+7.5*w),4,'Y')@Matrix.Rotation(math.radians(90-12+(0. if nghi else 9*math.sin(TAU*(pha+.2)))),4,'Z')@Matrix.Scale(k,4)@Matrix.Translation((0,-.24,-.12)); J=M@Matrix.Translation((0,.15,-.2))@Matrix.Rotation(math.radians(21-17*ngam),4,'X')@Matrix.Translation((0,-.15,.2))
    for o,h in g['dau']: C.objects.link(o); o.matrix_world=J if h else M
    def bien(X): X=np.array(X); return (lambda p:np.asarray(p,float)@X[:3,:3].T+X[:3,3]),(lambda d:dv(np.asarray(d,float)@X[:3,:3].T))
    P,D=bien(M); PJ,DJ=bien(J); r_=np.random.RandomState(9); mat=V(.35,-1,.1)
    # sung nhanh vuot ra sau
    for s in(-1,1):
        q=lambda *a:P([(s*x,y,z) for x,y,z in a]); lon(GK,q((.26,-.05,.62),(.38,.28,1.08),(.52,.86,1.38),(.68,1.52,1.56),(.64,2.02,2.02)),.185*k,.92,mat,KIM_,6,nhon=.62,goc_=1,sau=.14,M=44)
        for pp,ww in((((.41,.38,1.16),(.46,.42,1.52),(.42,.72,1.86)),.115),(((.55,.96,1.41),(.82,1.24,1.36),(1.02,1.70,1.52)),.105),(((.63,1.30,1.50),(.54,1.36,1.84),(.50,1.64,2.16)),.095)): lon(GK,q(*pp),ww*k,.92,mat,KIM_,5,nhon=.7,goc_=1,sau=.14)
    # bom: ba lop vong quanh sau dau
    for lop,(m,L_,w_,R_,y0) in enumerate(((15,2.0,.17,.46,.42),(14,1.55,.15,.60,.22),(12,1.05,.12,.68,.0))):
        for i in range(m):
            for s in(-1,1):
                a=math.radians(-62+148*i/(m-1)+r_.uniform(-4,4)); ca,sa=math.cos(a),math.sin(a); p=P((s*R_*ca*.95,y0+r_.uniform(-.08,.08),.18+R_*sa)); d=D((s*ca*.42,1,.42*sa+.05)); L2=L_*(.78+.4*r_.rand())*(.72 if sa<-.3 else 1-.45*muot(.45,.9,sa))*k; lon(GL,day_lua(p,d,L2,V(-.05,0,.10+.12*sa),np.cross(d,(0,1,0)),.13,pha,r_.rand()*2.2+i*.55),w_*k*(.8+.4*r_.rand()),.42,mat,(LUA,DO_,DO_)[i%3] if sa>.5 else (LUA,LUA,DO_,LUA,CAM_)[(i*2+lop+(s>0))%5],rn=r_.rand())
    # bom doc gay
    for i in range(22):
        l=dai-.15-2.0*(i/21); c,t,nn,sd,rr=lay(l); q=(-.55,.1,.65)[i%3]; o=nn*math.cos(q)+sd*math.sin(q); d=o*.75-t*.75+V(-.35,0,0); lon(GL,day_lua(c+o*rr*.8,d,(1.25-.45*i/21)*(.8+.4*r_.rand()),(-.1,0,.12),np.cross(d,(0,1,0)),.14,pha,r_.rand()*2+i*.6),.115,.42,mat,(LUA,DO_,LUA,CAM_)[i%4],rn=r_.rand())
    # long may, ma, song mui, cam
    for s in(-1,1):
        for i in range(6): u=i/5; d=D((s*(.35+.2*u),.75,.75-.25*u)); lon(GL,day_lua(P((s*(.2+.42*u),-.72+.6*u,.66+.14*u)),d,(.38+.22*u)*k,(-.1,0,.1),np.cross(d,(0,1,0)),.12,pha,i),.075*k,.45,mat,rn=r_.rand())
        for i in range(6): u=i/5; d=DJ((s*.4,.85,-.55+.25*u)); lon(GL,day_lua(PJ((s*(.20+.26*u),-1.05+.95*u,-.47)),d,(.55+.35*u)*k,(-.1,0,-.05),np.cross(d,(0,1,0)),.14,pha,i*.8),.095*k,.42,mat,rn=r_.rand())
    for i in range(9): u=i/8; x=(i%3-1)*.10; d=DJ((x,.42+.3*u,-1)); lon(GL,day_lua(PJ((x,-1.45+.55*u,-.50)),d,(.55+.35*math.sin(math.pi*u))*k,(-.22,0,.02),np.cross(d,(0,1,0)),.13,pha,i*.7),.085*k,.45,mat,rn=r_.rand())
    # rau dai: goc o canh mui, cong mot nhip lon
    for s,duong in((-1,((-.28,-1.66,.32),(-.56,-2.12,.24),(-.80,-2.44,-.14),(-.88,-2.42,-.66),(-.92,-2.10,-1.12),(-.98,-1.82,-1.48),(-1.05,-1.84,-1.88),(-1.1,-2.16,-2.14),(-1.12,-2.54,-2.05))),(1,((.28,-1.66,.34),(.50,-2.12,.52),(.66,-2.22,1.02),(.74,-1.80,1.46),(.80,-1.20,1.56),(.86,-.66,1.72),(.92,-.42,2.12)))):
        X=P(catmull(duong,16)[0]); u=np.linspace(0,1,16)
        if not nghi: a=u**1.4; X=X+np.outer(.20*a*np.sin(TAU*(u*.75-pha+.08)+s),(.35,0,1))+np.outer(.14*a*np.sin(TAU*(u*.75-pha-.12)+s),(1,.5,0))
        ong_(GK,X,.056*(1-u)**.75+.0075,[(.8,.42,.08),(1,.64,.18),(1,.78,.36)],nham=.22,M=130)
VAT=vat_(); X_=tinh_(VAT); buoc_tinh(X_); print('CHUAN BI %.0fs'%(time.time()-T0),flush=True)
viec=[(k/A_.dai,'%s_%02d'%(A_.ten,k)) for k in range(0,A_.dai,A_.buoc)] if A_.dai else [(None if x=='tinh' else float(x),A_.ten+('_%d'%i if i else '')) for i,x in enumerate(A_.pha.split(','))]
for ph,ten in viec:
    tep=f'{A_.ra}/{ten}.png'
    if A_.dai and os.path.exists(tep): continue
    for o in list(C.objects):
        C.objects.unlink(o)
        if o not in X_['ds'] and all(o is not q for q,_ in VAT['dau']): bpy.data.objects.remove(o)
    for kho in(bpy.data.meshes,bpy.data.images,bpy.data.worlds,bpy.data.lights,bpy.data.cameras):
        for x in list(kho):
            if x.users==0 or (kho is bpy.data.worlds and x.name.startswith('w')): kho.remove(x)
    t1=time.time(); rong(ph,VAT,X_); a,b=canh_(GOC,NGUA,HOP,A_.px,A_.mau,tuple(map(float,A_.cat.split(','))) if A_.cat else None); bpy.context.view_layer.update()
    K=np.concatenate([NS['toa'](o)@np.array(o.matrix_world.to_3x3()).T+np.array(o.matrix_world.translation) for o in C.objects if o.type=='MESH']); print(ten,'HOP THAT %.2f %.2f %.2f %.2f'%((K@a).min(),(K@a).max(),(K@b).min(),(K@b).max()))
    if not A_.mau: continue  # --mau 0: chi do hop
    t2=time.time(); S.render.filepath=tep+'.tam.png'; bpy.ops.render.render(write_still=True); os.replace(tep+'.tam.png',tep); print('XONG',ten,'hinh %.0fs, dung anh %.0fs'%(t2-t1,time.time()-t2),flush=True)
