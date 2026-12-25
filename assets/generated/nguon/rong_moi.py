# Rong nguyen con ban moi (thu dang 25/12/2026, thay linhthu_rong.py khi duoc duyet). Mat quay phai, khung 1,5:1, nen trong suot.
# python rong_moi.py <thu muc ra> [--px 640] [--mau 24] [--pha 0] [--ten rong] [--cat u0,u1,v0,v1: chi dung mot vung de soi]
# Dau: khoi c_rong cua cathuc.py (cung dau rong Rong Ho), bom/rau/sung dung lai o day. Than, chan, vay: rong_moi_khoi.py.
# Moi thu tinh tu _xuong(pha) va cac ham theo pha 0..1 (lap kin); them chuyen dong chi can cho pha chay.
import os,sys,math,argparse,time
_D=os.path.dirname(os.path.abspath(__file__))
ap=argparse.ArgumentParser(); ap.add_argument('ra'); ap.add_argument('--px',type=int,default=640); ap.add_argument('--mau',type=int,default=24); ap.add_argument('--pha',default='0'); ap.add_argument('--ten',default='rong'); ap.add_argument('--cat',default='')
A_=ap.parse_args(); os.makedirs(A_.ra,exist_ok=True); T0=time.time()
NS={'__file__':_D+'/cathuc.py','__name__':'dau'}; sys.argv=['x','1',A_.ra+'/tam','-']
exec(open(_D+'/cathuc.py',encoding='utf8').read().split('\n# ===== lop chuyen')[0],NS)
import numpy as np,bpy
from mathutils import Vector,Matrix
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter,map_coordinates
S=bpy.context.scene; C=S.collection
exec(open(_D+'/rong_moi_khoi.py',encoding='utf8').read())
GOC,NGUA=24,5                       # may anh lech ve phia truoc 24 do, nhin xuong 5 do
HOP=(-5.62,5.70,-3.36,4.19)            # khung hinh theo don vi mo hinh
NGOC=V(.002,.046,.036); NGOC2=V(.006,.095,.050); VG=V(1.,.60,.15); NGA=V(.74,.58,.37)
# xuong song tu chop duoi den gay: x,y,z,ban kinh,goc lat bung ve may anh (do)
XUONG=[(-4.78,.0,1.72,.05,-20),(-4.64,.0,1.25,.10,-24),(-5.0,.0,.70,.155,-28),(-5.32,.0,.08,.21,-32),(-5.05,.05,-.60,.27,-36),(-4.3,.1,-1.02,.33,-38),(-3.4,.1,-1.10,.41,-34),(-2.62,.05,-.70,.50,-30),(-2.12,.0,.05,.54,-30),(-1.55,.0,.88,.55,-32),(-.72,.0,1.24,.55,-34),(.05,.0,.76,.56,-32),(.62,.0,-.18,.59,-24),(1.3,.0,-.82,.66,-14),(2.12,.0,-.80,.75,-8),(2.72,.0,-.12,.72,-6),(2.72,.0,.66,.57,-6),(2.50,.0,1.3,.47,-6),(2.70,.0,1.86,.43,-6),(3.12,.0,2.14,.40,-6)]
def _xuong(pha,n=260):  # tra ve diem, ban kinh, tiep tuyen, huong lung, huong hong, chieu dai
    Q,dai=catmull(XUONG,n); s=np.linspace(0,1,n); r=Q[:,3]*(1+.07*np.sin(np.pi*s)); g=np.radians(Q[:,4]); Q=Q[:,:3].copy()
    env=(1-.85*muot(.62,.95,s))*(.35+.65*muot(0,.12,s)); w=math.sin(TAU*pha); Q[:,2]+=(.16*np.sin(TAU*(s*1.5-pha))-.16*np.sin(TAU*s*1.5))*env; Q[:,0]+=(.07*np.sin(TAU*(s*1.1-pha))-.07*np.sin(TAU*s*1.1))*env; Q[:,2]+=.07*w*muot(.75,1,s)
    T=dv(np.gradient(Q,axis=0)); N0=dv(np.stack([-T[:,2],np.zeros(n),T[:,0]],1)); Sd=np.cross(T,N0); N=N0*np.cos(g)[:,None]+Sd*np.sin(g)[:,None]; return Q,r,T,N,np.cross(T,N),dai
# chan: vai, khuyu, co, ban, huong ngon, ban kinh vai/khuyu/co, xoe, co phai chan truoc
CHAN=[dict(v=(1.95,-.52,-.55),k=(1.12,-.98,-1.2),c=(1.70,-1.02,-2.08),b=(1.98,-1.05,-2.42),h=(1,-.25,-.05),r=(.50,.33,.215),truoc=1,gan=1),
      dict(v=(2.35,.5,-.6),k=(2.75,.95,-1.42),c=(3.62,.92,-1.22),b=(3.98,.86,-1.08),h=(1,-.3,.10),r=(.46,.31,.205),truoc=1,gan=0),
      dict(v=(-2.42,-.42,-.55),k=(-1.80,-.86,-1.36),c=(-2.84,-.98,-1.96),b=(-2.68,-1.04,-2.42),h=(1,-.3,-.05),r=(.56,.35,.205),truoc=0,gan=1),
      dict(v=(-2.3,.42,-.6),k=(-1.26,.8,-1.15),c=(-1.66,.9,-1.96),b=(-1.42,.88,-2.3),h=(1,-.2,-.05),r=(.52,.32,.2),truoc=0,gan=0)]
def cach(p,ds):  # khoang cach toi cac khuc non (a,b,ra,rb)
    d=np.full(len(p),9.)
    for a,b,ra,rb in ds: a,b=np.asarray(a,float),np.asarray(b,float); e=b-a; t=np.clip((p-a)@e/(e@e+1e-9),0,1); d=np.minimum(d,np.linalg.norm(p-a-t[:,None]*e,axis=1)-(ra+(rb-ra)*t))
    return d
def vat_():
    g=dict(vay=vl_('vay',.09,1.7,(.002,.006,.005),.25),bung=vl_('bung',.10,1.5,(.05,.018,.006),.2,.35,.3),lua=vl_('lua',.13,1.7,(.014,.0,.001),.22,.12,.25,.02),vang=vl_('vang',.10,1.6,(.05,.014,.002),.4,.1,.22),da=vl_('da',.12,1.5,(.002,.004,.004),0.))
    NS['RM'][0]=tuple(NGOC*1.05); NS['RM'][1]=tuple(NGOC2); cu=set(C.objects); ham=NS['c_rong'](); ds=[o for o in C.objects if o not in cu and o.type=='MESH']; NS['nuong'](ds); giu=[]
    for o in ds:
        ten=o.name.split('.')[0]; vm=o.data.materials[0].name.split('.')[0] if o.data.materials else ''
        if ten in('bom','rongrau','song','sung') or vm in('doson','cam') or (o in ham and vm=='vangr'): bpy.data.objects.remove(o); continue
        giu.append((o,o in ham))
    m=bpy.data.materials.get('luoir'); b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(.16,.003,.006,1)
    g['dau']=[(o,h) for o,h in giu]; [C.objects.unlink(o) for o,_ in giu]; [C.objects.unlink(o) for o in list(C.objects)]; return g
def rong(pha,g):
    rs=np.random.RandomState(7); Q,r,T,N,Sd,dai=_xuong(pha); n=len(Q); L=np.linspace(0,dai,n); lay=lambda l:[np.stack([np.interp(l,L,a[:,k]) for k in range(3)],-1) for a in(Q,T,N,Sd)]+[np.interp(l,L,r)]
    da=Da((-5.5,-1.7,-2.9),(4.9,1.6,3.1),.035); da.chuoi(Q[::4],r[::4]*.95,.06); GV,GB,GL,GK=Gop(),Gop(),Gop(),Gop(); than_=[(Q[i],Q[min(n-1,i+4)],r[i],r[min(n-1,i+4)]) for i in range(0,n-1,4)]
    # ----- chan -----
    chi=[]
    for ci,ch in enumerate(CHAN):
        v,k,c,b=(V(*ch[x]) for x in'vkcb'); h=dv(ch['h']); r0,r1,r2=ch['r']; u=dv(k-v); giua=v+(k-v)*.5; bap=c+(k-c)*.68+dv(np.cross(np.cross(c-k,h),c-k))*.0
        da.chuoi([v-u*.12,giua,k],[r0,r0*.86,r1*.95],.16); da.chuoi([k,bap,c+(k-c)*.3,c],[r1*.92,r1*1.0,r2*1.0,r2*.92],.10); da.chuoi([c,b],[r2,r2*1.15],.08)
        ng=dv(np.cross(h,(0,0,1))); up=np.cross(ng,h); ngon=[]
        for goc,dl,lui in((-.62,.95,0),(-.05,1.08,0),(.52,.95,0),(2.75,.72,.0)):
            d=h*math.cos(goc)+ng*math.sin(goc); g0=b+d*r2*.6; k1=b+d*(r2+.24*dl)+up*.15; k2=k1+d*.25*dl-up*.03; k3=k2+d*.17*dl-up*.15; da.chuoi([b,g0,k1,k2,k3],[r2*.95,.165,.150,.128,.100],.04); ngon.append((g0,k1,k2,k3,d,dl))
        chi.append((v,k,c,b,u,h,up,ng,ngon,[(v-u*.1,k,r0,r1),(k,c,r1,r2),(c,b,r2,r2*1.15)]))
    da.xong(); da.luoi('da',g['da'],NGOC*.35)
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
    for (v,k,c,b,u,h,up,ng,ngon,khuc),ch in zip(chi,CHAN):
        nhin=-1 if ch['gan'] else 1
        for a,e,ra0,ra1,kieu,so in((v-u*ch['r'][0]*.92,k,ch['r'][0],ch['r'][1],'lua',12),(k-(c-k)*.12,c,ch['r'][1]*.95,ch['r'][2],'tron',11),(c,b+h*.1,ch['r'][2],ch['r'][2]*1.2,'tron',11)):
            d=e-a; ln=np.linalg.norm(d); d/=ln; x1=dv(np.cross(d,(0,0,1))); x2=np.cross(d,x1); x=0; hang=0; go=[];tr=[];ko=[];hg_=[]
            while x<ln:
                rr=ra0+(ra1-ra0)*x/ln; w=TAU*rr/so; rr=rr*math.sqrt(max(.02,1-max(0,1-x/ra0)**2)) if kieu=='lua' else rr
                for q in range(so): t_=(q+.5*(hang%2))*TAU/so; o=x1*math.cos(t_)+x2*math.sin(t_); go.append(a+d*x+o*rr); hg_.append(o); tr.append(d+(V(-.45,0,.25) if kieu=='lua' else 0)); ko.append(w)
                x+=w*(.62 if kieu=='lua' else .62); hang+=1
            go,tr,ko,hg_=map(np.array,(go,tr,ko,hg_)); rn=rs.rand(len(go)); m=cach(go,than_)>-.03
            if kieu=='lua': m&=cach(go,khuc[1:])>-.03
            go,tr,ko,hg_,rn=go[m],tr[m],ko[m],hg_[m],rn[m]; P,nm=da.ap(go,6); m=(np.linalg.norm(P-go,axis=1)<.26)&(np.sum(nm*hg_,1)>-.1)&(np.abs(da.do(P))<.03); P,nm,tr,ko,rn=P[m],nm[m],tr[m],ko[m],rn[m]
            if kieu=='lua': rai_vay(GV,'lua',P-nm*.02,tr,nm,ko*2.35,ko*1.28,ko*1.45,NGOC2*.9,VG*.95,rn,om=da)
            else: rai_vay(GV,'tron',P-nm*.012,tr,nm,ko*1.55,ko*1.25,ko*.95,NGOC*1.3,VG*.6,rn,om=da)
        # ngon: tam vay ngang tren mu ngon, mong vang dai cong
        for g0,k1,k2,k3,d,dl in ngon:
            D,_=catmull([g0,k1,k2,k3],8); t_=dv(np.gradient(D,axis=0)); sid=dv(np.cross(t_,up))
            for j,lech in enumerate((-.9,0,.9)): o=dv(np.cross(sid,t_)*math.cos(lech)+sid*math.sin(lech)); P,nm=da.ap(D+o*.1,5); rai_vay(GV,'tron',P-nm*.01,t_,nm,.15,.17 if j==1 else .12,.12,NGOC*1.2,VG*.9,rs.rand(len(P)),om=da)
            dau_=dv(k3-k2); ong_(GK,[k3-dau_*.08,k3+dau_*.08+d*.05,k3+d*.30*dl-up*.02,k3+d*.50*dl-up*.20,k3+d*.52*dl-up*.46],[.105,.122,.094,.052,.003],[(.55,.28,.05),(.95,.56,.14),(1,.68,.24),(1,.8,.42)],nham=.2,N=16)
        # chum khuyu va chum vai
        def chum(goc,huong,m_,dai_,w,rai,sd_):
            r_=np.random.RandomState(sd_)
            for i in range(m_):
                e=(i+.5)/m_*2-1; d=dv(dv(huong)+V(0,.15*r_.randn()+nhin*.25,0)+dv(np.cross(huong,(0,1,0)))*e*rai); lon(GL,day_lua(goc+V(0,nhin*.05*r_.rand(),0)+dv(np.cross(huong,(0,1,0)))*e*w*1.2,d,dai_*(1-.35*e*e)*(.85+.3*r_.rand()),(0,0,.25-.2*e),np.cross(d,(0,1,0)),.15,pha,r_.rand()*2+i*.9),w*(.8+.4*r_.rand()),.42,(.3,-1,.1),rn=r_.rand())
        ci=int(abs(v[0])*10); chum(k-u*.02,(-1,0,.35) if ch['truoc'] else (-1,0,.1),7,.95,.10,.55,ci); chum(c+(k-c)*.12,(-1,0,.15),4,.5,.065,.5,ci+1)
        if ch['truoc'] and ch['gan']: chum(v+V(-.38,-.25,.12),(-1,-.1,.42),8,1.35,.125,.42,ci+2)
        if not ch['truoc'] and ch['gan']: chum(v+V(-.38,-.25,.05),(-1,-.1,.15),6,.85,.10,.5,ci+2)
    # ----- gai lung -----
    l=.75; i=0
    while l<dai-2.2:
        c,t,nn,sd,rr=lay(l); t2=lay(l+.25)[1]; lom=float((t2-lay(l-.25)[1])@nn); to=(.30+rr*1.0)*(1. if i%2==0 else .58)*(1-.35*muot(.86,.96,l/dai))*(1-.70*muot(.0,.35,lom)); g0=c+nn*rr*.84
        if lom>.30: l+=.15+rr*.30; i+=1; continue
        lon(GK,[g0+t*to*.16,g0+nn*to*.38+t*to*.04,g0+nn*to*.78-t*to*.16,g0+nn*to*1.02-t*to*.55,g0+nn*to*1.18-t*to*1.05],to*.23,.24,sd,KIM_,5,nhon=1.05,goc_=1.15,rn=i*.37,sau=.34)
        if i%2==0: lon(GK,[g0+nn*to*.30-t*to*.05,g0+nn*to*.50-t*to*.34,g0+nn*to*.55-t*to*.72],to*.12,.3,sd,KIM_,3,nhon=1.,rn=i*.7)
        l+=.15+rr*.30; i+=1
    # ----- chum duoi: moc quanh doan chop, lon cuoi noi thang xuong song -----
    r_=np.random.RandomState(4)
    for i in range(30):
        e=i/29; l=.02+.95*(1-e)**1.3; c,t,nn,sd,rr=lay(l); q=i*2.4; o=nn*math.cos(q)+sd*math.sin(q)*.5; d=-t*(1.0+.5*e)+o*(.75-.5*e); lon(GL,day_lua(c+t*.05,d,(.60+.90*e)*(.8+.4*r_.rand()),V(.42,0,.18)+o*.12,np.cross(d,(0,1,0)),.20,pha,r_.rand()*1.6+i*.35,vong=.95),(.085+.05*e)*(.75+.5*r_.rand()),.45,(.3,-1,.1),(LUA,DO_,LUA,LUA,CAM_)[i%5],rn=r_.rand())
    dau_rong(pha,g,Q,r,T,N,Sd,lay,dai,GL,GK,rs)
    GV.ra('vay',g['vay']); GB.ra('bung',g['bung']); GL.ra('lua',g['lua']); GK.ra('vang',g['vang'])
def dau_rong(pha,g,Q,r,T,N,Sd,lay,dai,GL,GK,rs):
    k=.95; w=math.sin(TAU*pha); M=Matrix.Translation(Vector(Q[-1]+V(.10,0,.06)))@Matrix.Rotation(math.radians(4+3*w),4,'Y')@Matrix.Rotation(math.radians(90-12),4,'Z')@Matrix.Scale(k,4)@Matrix.Translation((0,-.24,-.12)); J=M@Matrix.Translation((0,.15,-.2))@Matrix.Rotation(math.radians(20+4*w),4,'X')@Matrix.Translation((0,-.15,.2))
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
    for s,duong in((-1,((-.28,-1.66,.32),(-.50,-2.08,.24),(-.76,-2.48,-.08),(-.90,-2.52,-.62),(-.92,-2.16,-1.08),(-.96,-1.92,-1.52),(-1.05,-2.12,-1.98),(-1.1,-2.55,-2.12))),(1,((.28,-1.66,.34),(.50,-2.12,.52),(.66,-2.22,1.02),(.74,-1.80,1.46),(.80,-1.20,1.56),(.86,-.66,1.72),(.92,-.42,2.12)))):
        X=P(duong); u=np.linspace(0,1,len(X)); X=X+np.outer(.10*u*(np.sin(TAU*(u-pha))-np.sin(TAU*u)),(0,0,1)); ong_(GK,X,.056*(1-u**1.4)+.011,[(.8,.42,.08),(1,.64,.18),(1,.78,.36)],nham=.22,M=110)
VAT=vat_(); print('CHUAN BI %.0fs'%(time.time()-T0),flush=True)
for i,ph in enumerate(A_.pha.split(',')):
    for o in list(C.objects): C.objects.unlink(o)
    t1=time.time(); rong(float(ph),VAT); a,b=canh_(GOC,NGUA,HOP,A_.px,A_.mau,tuple(map(float,A_.cat.split(','))) if A_.cat else None); bpy.context.view_layer.update()
    X=np.concatenate([np.array([o.matrix_world@Vector(c) for c in o.bound_box]) if o.data.name[:3]=='x' else NS['toa'](o)@np.array(o.matrix_world.to_3x3()).T+np.array(o.matrix_world.translation) for o in C.objects if o.type=='MESH']); print('HOP THAT %.2f %.2f %.2f %.2f'%((X@a).min(),(X@a).max(),(X@b).min(),(X@b).max()),'dinh',len(X))
    t2=time.time(); S.render.filepath=f"{A_.ra}/{A_.ten}{'' if i==0 else '_%d'%i}.png"; bpy.ops.render.render(write_still=True); print('XONG hinh %.0fs, dung anh %.0fs'%(t2-t1,time.time()-t2),flush=True)
