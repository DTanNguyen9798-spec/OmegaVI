# Ca 3D cho Me Luoi Day: than tien lien khoi co anh ve theo UV, vay mong co tia, mat to, than uon theo song boi.
# python cabien.py 1 <thu muc ra> <loai> [so khung] [px ngang] [khung le, vd 0,6]
import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py'),encoding='utf8').read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'khoi.py'),encoding='utf8').read())
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from mathutils import Matrix
TEN=os.path.basename(OUT.rstrip('/')) if MODE=='-' else MODE; NF=int(sys.argv[4]) if len(sys.argv)>4 else 24
rs=np.random.RandomState(5)
# ===== mau va anh ve (gia tri sRGB) =====
def hx(s): return np.array([int(s[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def lin(c): c=np.asarray(c,float); return tuple(np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4))
def mem(v,a,b): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
def pha(a,b,t): t=np.asarray(t)[...,None]; return a+(b-a)*t
def nen(cs,t):  # dai mau nhieu nac [(vi tri, '#mau')]
    out=np.zeros(t.shape+(3,),np.float32); ps=[p for p,_ in cs]
    for k in range(3): out[...,k]=np.interp(t,ps,[hx(c)[k] for _,c in cs])
    return out
def nhieu2(W,H,sx,sy,seed=1):  # nhieu mem
    r=np.random.RandomState(seed); im=Image.fromarray((r.rand(sy+3,sx+3)*255).astype(np.uint8)).resize((W,H),Image.BICUBIC); return np.asarray(im,np.float32)/255
def anh(ten,a,mau=True):
    h,w=a.shape[:2]; px=np.ones((h,w,4),np.float32); px[...,:3]=a if a.ndim==3 else a[...,None]
    i=bpy.data.images.new(ten,w,h); i.colorspace_settings.name='sRGB' if mau else 'Non-Color'; i.pixels.foreach_set(np.clip(px,0,1).ravel()); i.update(); i.pack(); return i
def net_co(c):  # vet co to mau: soi dai doc than, sang am toi lanh, cho bot ve nhua bong
    h,w=c.shape[:2]; a=nhieu2(w,h,14,90,3)*.6+nhieu2(w,h,40,220,4)*.4-.5; v=np.clip(a*2.2,-1,1)[...,None]
    sang=np.clip(c*1.16+np.array([.05,.035,.0]),0,1); toi=np.clip(c**1.5*np.array([.9,.86,1.0]),0,1); return np.where(v>0,c+(sang-c)*v,c+(toi-c)*-v*.8)
def vien_toi(nt,b,mau,k=.72,a=.5):
    lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; mr=nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs[1].default_value=a; mr.inputs[2].default_value=.97; mr.inputs[3].default_value=0; mr.inputs[4].default_value=k; nt.links.new(lw.outputs['Facing'],mr.inputs[0])
    mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[7].default_value=(.012,.006,.045,1); nt.links.new(mr.outputs[0],mx.inputs[0])
    if isinstance(mau,tuple): mx.inputs[6].default_value=(*mau,1)
    else: nt.links.new(mau,mx.inputs[6])
    nt.links.new(mx.outputs[2],b.inputs['Base Color']); nt.links.new(mx.outputs[2],b.inputs['Emission Color'])
def chat(ten,mau,cao=None,kim=None,rough=.52,metal=0,e=.26,coat=.12,bump=.6,sang=None,mo=None,vien=.72,net=True):
    if net and mau.shape[1]>200 and mau.shape[0]>200: mau=net_co(mau)
    m,b,nt=mat(ten,(1,1,1),metal,rough,Coat_Weight=coat,Coat_Roughness=.3,Specular_IOR_Level=.35)
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=anh(ten,mau); t.interpolation='Cubic'; vien_toi(nt,b,t.outputs[0],vien); b.inputs['Emission Strength'].default_value=e
    def phu(a,k):
        q=nt.nodes.new('ShaderNodeTexImage'); q.image=anh(ten+k,a,False); return q.outputs[0]
    if cao is not None:
        bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.02; nt.links.new(phu(cao,'c'),bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    if kim is not None: nt.links.new(phu(kim,'k'),b.inputs['Metallic'])
    if sang is not None: nt.links.new(phu(sang,'s'),b.inputs['Emission Strength'])
    if mo is not None: nt.links.new(phu(mo,'a'),b.inputs['Alpha'])
    return m
# ===== hinh =====
def cr(P,x):
    i=0
    while i<len(P)-2 and x>P[i+1][0]: i+=1
    p0,p1,p2,p3=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]; h=p2[0]-p1[0]; t=max(0,min(1,(x-p1[0])/h)); o=[]
    for k in range(1,len(P[0])):  # Hermite, doc tiep tuyen theo x that nen khong gon song
        m1=(p2[k]-p0[k])/max(1e-6,p2[0]-p0[0])*h; m2=(p3[k]-p1[k])/max(1e-6,p3[0]-p1[0])*h
        o.append((2*t**3-3*t*t+1)*p1[k]+(t**3-2*t*t+t)*m1+(-2*t**3+3*t*t)*p2[k]+(t**3-t*t)*m2)
    return o
def luoi2(ten,V,uv,A,B,m,vong=False,thuoc=None,lat=False):  # luoi A x B dinh, uv theo dinh
    f=[]
    for i in range(A-1):
        for j in range(B if vong else B-1):
            q=(i*B+j,i*B+(j+1)%B,(i+1)*B+(j+1)%B,(i+1)*B+j); f.append(q[::-1] if lat else q)
    me=bpy.data.meshes.new(ten); me.from_pydata([tuple(p) for p in V],[],f); u=me.uv_layers.new()
    ids=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',ids); u.data.foreach_set('uv',np.asarray(uv,np.float32)[ids].ravel())
    o=add(ten,me,m); smooth(o)
    for k,v in (thuoc or {}).items(): at=me.attributes.new(k,'FLOAT','POINT'); at.data.foreach_set('value',np.asarray(v,np.float32))
    return o
def than(ten,P,ve,W=1400,H=520,M=170,K=88,mu=1.0,**kw):
    # P: (x,tren,duoi,rong). ve(X,Q,Z,S): anh theo x va goc Q (-1 bung .. 1 lung), dung chung hai ben
    x0,x1=P[0][0],P[-1][0]; X,Q=np.meshgrid(np.linspace(x0,x1,W),np.linspace(-1,1,H)); T=np.array([cr(P,x) for x in np.linspace(x0,x1,W)]); S_=np.sin(Q*np.pi/2)
    Z=(T[:,0]+T[:,1])/2+(T[:,0]-T[:,1])/2*S_; r=ve(X,Q,Z,S_); r=r if isinstance(r,dict) else {'mau':r}; m=chat(ten,**{**r,**kw})
    V=[];uv=[]
    for i in range(M+1):
        t=i/M; t=.5-.5*math.cos(math.pi*t)*(.35)+(t-.5)*.65+0 if False else t; x=x0+(x1-x0)*t; top,bot,w=cr(P,x); c=(top+bot)/2; h=max(.0008,(top-bot)/2); w=max(.0008,w)
        for j in range(K):
            a=j*2*math.pi/K; ca,sa=math.cos(a),math.sin(a); V.append((x,w*math.copysign(abs(ca)**mu,ca),c+h*sa)); uv.append((t,.5+math.asin(max(-1,min(1,sa)))/math.pi))
    return luoi2(ten,V,uv,M+1,K,m,True)
def spl(P,t):
    P=[np.array(p,float) for p in P]
    if len(P)==1: return P[0]
    t=min(max(t,0),1)*(len(P)-1); k=min(int(t),len(P)-2); u=t-k; a,b,c,d=P[max(k-1,0)],P[k],P[k+1],P[min(k+2,len(P)-1)]
    return .5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3)
def vay(ten,goc,vien,cs,tia=12,day=.012,cong=(0,0,0),rung=(0,.05,0),tre=0,rang=.05,anhve=None,mau_tia=.55,N=22,M=72,e=.38,**kw):
    # cs: dai mau tu goc ra mep. rung: huong va bien do phe phay. rang: do luon song mep
    W,H=512,384; T,Sg=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H)); c=nen(cs,Sg); f=np.abs((T*tia)%1-.5); g=np.exp(-(((.5-f))/.075)**2)
    soi=.5+.5*np.sin(T*tia*2*np.pi*5+np.sin(Sg*9)*.6); c=pha(c,c**1.5,.35*soi*mem(Sg,.1,.5)); c=pha(c,c**(1+3*(1-mau_tia))*.92,g*(1-.45*Sg)); c=pha(c**1.9*.9,c,.25+.75*mem(Sg,0,.3)); c=pha(c,np.minimum(1,c*1.25+.06),mem(f,.22,.5)*mem(Sg,.15,.7)*(.5))
    if anhve: c=anhve(T,Sg,c)
    m=chat(ten,c,cao=g*.8+.1*soi,rough=.6,e=e,coat=.05,vien=0,**kw); cg=np.array(cong,float)
    for mat2 in(1,-1):
        V=[];uv=[];at=[]
        for i in range(M+1):
            t=i/M; a=spl(goc,t); b=spl(vien,t); k=1-rang*(1-abs(math.sin(math.pi*t*tia)))**1.5; du=b-a
            n=np.cross(du,spl(goc,min(1,t+.05))-spl(goc,max(0,t-.05))+spl(vien,min(1,t+.05))-spl(vien,max(0,t-.05))); n=n/(np.linalg.norm(n)+1e-9)
            for j in range(N+1):
                s=j/N; d=day*(1-s)**.7*(max(0,math.sin(math.pi*t))**.4); p=a+du*s*k+cg*4*s*(1-s)*.5+cg*s*s*.5+n*(mat2*(d/2+.0006)); V.append(p); uv.append((t,s)); at.append(s)
        o=luoi2(ten,V,uv,M+1,N+1,m,False,{'fs':at},mat2<0); o['rung']=rung; o['tre']=tre; o['vay']=1
def mat_(p,r,nhin,mong='#ffb020',mi=None,nghieng=.35,sup=.3,ten='m',trang='#ffffff',con=.5,rong=False):
    # mot con mat: cau trang, mong mau, con nguoi to, dom sang, vong mi va mi tren
    doi=lambda v:Vector((v[1],-v[0],v[2])) if rong else Vector(v)
    q=Vector(nhin).normalized(); d=q.to_track_quat('Z','Y').to_matrix(); A,B=90,64; V=[];uv=[]
    for i in range(A):
        g=math.pi*i/(A-1)
        for j in range(B): a=2*math.pi*j/B; V.append(Vector(p)+d@Vector((math.sin(g)*math.cos(a),math.sin(g)*math.sin(a),math.cos(g)))*r); uv.append((j/B,i/(A-1)))
    _,G=np.meshgrid(np.zeros(8),np.linspace(0,180,720)); R1=con*62
    c=nen([(0,trang),(72,trang),(120,'#9fb4d0'),(180,'#9fb4d0')],G); ir=nen([(0,mong),(1,mong)],G*0)*(.42+.9*mem(G,R1,62))[...,None]; c=pha(ir,c,mem(G,60,63)); c=pha(np.zeros(3)+.02,c,mem(G,R1,R1+3)); c=c*(1-.75*np.exp(-((G-61)/3.2)**2))[...,None]
    luoi2('mat',V,uv,A,B,chat(ten+str(rs.randint(1e6)),c,rough=.06,e=.32,coat=1,vien=.25),True)
    # dom sang luon nam phia tren, hoi ve phia may anh
    for g,k,sz in((Vector((.10,-.75,.62)),1.0,.24),(Vector((-.32,-.9,-.18)),1.0,.1)):
        h=(q*1.1+doi(g)*.62).normalized(); ball(r*sz,Vector(p)+h*r*.97,mat('sg',(1,1,1),0,.1,Emission_Color=(1,1,1,1),Emission_Strength=3.2)[0],'mat',seg=16)
    if mi:
        s=np.sign(p[0 if rong else 1]) or -1; up=doi((nghieng,s*.25,1)).normalized()  # mi: chom cau hoi to hon, cat boi mat phang nghieng
        V=[];uv=[]; dd=up.to_track_quat('Z','X').to_matrix(); gm=math.acos(max(-.9,min(.95,1-sup*2)))
        for i in range(24):
            g=gm*i/23; rr=r*(1.12 if i<22 else 1.0)
            for j in range(B): a=2*math.pi*j/B; V.append(Vector(p)+dd@Vector((math.sin(g)*math.cos(a),math.sin(g)*math.sin(a),math.cos(g)))*rr); uv.append((j/B,i/23))
        v=np.linspace(1,0,96)[:,None]*np.ones((1,8)); c=pha(pha(hx(mi)*.62+0*v[...,None],hx(mi)*1.0,mem(v,.15,.7)),np.zeros(3)+.02,mem(v,.86,.9)); luoi2('mat',V,uv,24,B,chat('mi'+str(rs.randint(1e6)),c[::-1],vien=.6),True)
def mat2(x,y,z,r,mong,**k):
    for s in(-1,1): mat_((x,s*y,z),r,(.34,s*1,.16),mong,**k)
def hai(fn):
    for s in(-1,1): fn(s)
def don(c,**k):
    c=lin(hx(c)); m,b,nt=mat('don',c,0,k.pop('rough',.5),Coat_Weight=.12,Specular_IOR_Level=.35,Emission_Strength=k.pop('e',.2),**k); vien_toi(nt,b,tuple(c)); return m
def vay_ca_(X,Q,co=46,w=1.0):  # van vay ca xep lop, tra ve do cao 0..1
    a=X*co; b=Q*co*.32*w; r=np.floor(b); a=a+(r%2)*.5; fa=a-np.floor(a)-.5; fb=b-r-.5; d1=np.hypot(fa+.32,fb*1.0); return np.clip(1.05-d1*1.15,0,1)
def mang(X,Q,x0,r=.10,cao=.62):  # duong nap mang: vong cung phia sau dau
    return X-(x0-r*(Q/cao)**2)
# ===== tung loai =====
def ca_com():
    P=[(-.36,.022,-.024,.012),(-.24,.06,-.062,.03),(-.03,.122,-.135,.062),(.17,.128,-.135,.072),(.31,.098,-.1,.06),(.41,.05,-.058,.04),(.455,.012,-.03,.018)]
    def ve(X,Q,Z,S):
        c=nen([(-1,'#ffffff'),(-.35,'#e8fbff'),(-.05,'#6fe6ff'),(.18,'#0aa0ff'),(.6,'#0a4ff0'),(1,'#1a2cc0')],S+.04*np.sin(X*16)); v=vay_ca_(X,Q,40)
        c=pha(c,hx('#fff27a'),.95*np.exp(-((Q-.02-.04*np.sin(X*9))/.055)**2)*mem(X,-.4,-.2)*(1-mem(X,.1,.19))); c=c*(1-.16*(1-v)*(1-mem(X,.12,.18)))[...,None]
        g=mang(X,Q,.19,.06); c=pha(c,c*.45,np.exp(-(g/.008)**2)*mem(Q,-.8,-.5)*(1-mem(Q,.5,.75))); return dict(mau=c,cao=v*(1-mem(X,.12,.18)))
    than('than',P,ve,900,360,bump=.35)
    cs=[(0,'#ff9a10'),(.5,'#ffc81e'),(1,'#fff08a')]
    vay('duoi',[(-.34,0,.02),(-.35,0,-.02)],[(-.6,0,.2),(-.53,0,.09),(-.45,0,0),(-.53,0,-.09),(-.59,0,-.19)],cs,14,rung=(0,.05,0)); vay('lung',[(-.1,0,.1),(.1,0,.12)],[(-.22,0,.25),(-.08,0,.22),(.06,0,.17)],cs,8,rung=(0,.035,0)); vay('bung',[(-.2,0,-.075),(-.02,0,-.125)],[(-.3,0,-.19),(-.2,0,-.2),(-.09,0,-.19)],cs,7,rung=(0,.03,0))
    hai(lambda s:vay('nguc',[(.15,s*.066,-.03),(.13,s*.062,-.075)],[(-.02,s*.17,-.05),(-.03,s*.17,-.12),(.03,s*.13,-.16)],cs,6,rung=(0,s*.03,.05),tre=.8)); mat2(.3,.044,.026,.052,'#ff8a00',mi='#0a4ff0',sup=.2)
    ong('moi',[(.4,-.036,-.035),(.44,-.02,-.026),(.458,0,-.018),(.44,.02,-.026),(.4,.036,-.035)],[.006,.009,.01,.009,.006],don('#0a55c8'),10)
def ca_he():
    P=[(-.34,.05,-.05,.022),(-.24,.1,-.1,.05),(-.04,.2,-.19,.105),(.16,.215,-.2,.125),(.31,.155,-.155,.105),(.405,.075,-.095,.065),(.45,.02,-.05,.03)]
    def ve(X,Q,Z,S):
        c=nen([(-1,'#ffc21a'),(-.45,'#ff9410'),(.1,'#ff6a00'),(.7,'#f53b00'),(1,'#d92400')],S); v=vay_ca_(X,Q,34); c=c*(1-.13*(1-v)*(1-mem(X,.16,.24)))[...,None]
        for x0,w,cg in((.19,.04,-.05),(-.05,.05,-.045),(-.265,.028,-.01)):
            d=np.abs(X-x0-cg*(1-Q**2)*1.0+.006*np.sin(Q*11)); w2=w*(1+.25*np.abs(Q)); c=pha(hx('#1a0f2a')*np.ones_like(c),c,mem(d,w2+.012,w2+.018)); t=pha(hx('#ffffff')*np.ones_like(c),hx('#bfe0ff'),mem(-S,.0,.9)); c=pha(t,c,mem(d,w2-.004,w2+.002))
        c=pha(c,hx('#ff5a6a'),.55*np.exp(-(((X-.33)/.03)**2+((Q+.38)/.14)**2))); return dict(mau=c,cao=v*(1-mem(X,.2,.26)))
    than('than',P,ve,1200,460,bump=.3)
    def vien(T,s,c): c=pha(c,hx('#1a0f2a'),mem(s,.8,.84)); return pha(c,hx('#ffffff'),mem(s,.94,.96))
    cs=[(0,'#f03a00'),(.5,'#ff7a10'),(.8,'#ffa520'),(1,'#ffa520')]
    vay('duoi',[(-.32,0,.048),(-.33,0,0),(-.32,0,-.048)],[(-.47,0,.2),(-.6,0,.12),(-.62,0,0),(-.6,0,-.12),(-.47,0,-.19)],cs,12,anhve=vien,rung=(0,.07,0))
    vay('lung',[(-.26,0,.09),(-.05,0,.19),(.17,0,.205)],[(-.42,0,.25),(-.27,0,.35),(-.13,0,.31),(-.02,0,.35),(.12,0,.345),(.2,0,.24)],cs,16,anhve=vien,rung=(0,.04,0)); vay('bung',[(-.25,0,-.09),(-.02,0,-.185)],[(-.4,0,-.24),(-.25,0,-.34),(-.08,0,-.31)],cs,10,anhve=vien,rung=(0,.04,0))
    hai(lambda s:vay('nguc',[(.13,s*.118,.0),(.1,s*.118,-.095)],[(-.05,s*.27,.09),(-.13,s*.29,-.02),(-.09,s*.27,-.14),(.03,s*.22,-.19)],cs,9,anhve=vien,rung=(0,s*.05,.07),tre=.9)); mat2(.285,.082,.055,.067,'#ffb300',mi='#e03000',sup=.2,nghieng=.2)
    ong('moi',[(.37,-.066,-.055),(.42,-.042,-.05),(.452,0,-.042),(.42,.042,-.05),(.37,.066,-.055)],[.008,.014,.015,.014,.008],don('#c82a00'),10)
def ca_buom():
    P=[(-.3,.05,-.05,.018),(-.2,.15,-.14,.044),(-.03,.27,-.26,.078),(.14,.25,-.24,.086),(.26,.14,-.145,.072),(.345,.06,-.08,.045),(.43,.018,-.045,.024),(.49,.004,-.034,.014)]
    def ve(X,Q,Z,S):
        c=nen([(-1,'#fffbd8'),(-.4,'#fff06a'),(.2,'#ffd400'),(1,'#ffa000')],S); v=vay_ca_(X,Q,38); c=c*(1-.12*(1-v)*(1-mem(X,.1,.2)))[...,None]
        for x0,w,cg,k in((.245,.034,-.05,1),(.045,.045,-.06,1),(-.115,.036,-.04,1),(-.255,.018,0,1)):
            d=np.abs(X-x0-cg*(1-Q**2)+.02*S); w2=w*(1+.35*Q); g=pha(hx('#7a1cff')*np.ones_like(c),hx('#2a0a9a'),mem(S,-.2,.9)); c=pha(np.ones(3)*np.ones_like(c),c,mem(d,w2+.012,w2+.017)); c=pha(g,c,mem(d,w2-.003,w2+.002)); c=pha(c,hx('#ff4fd8'),.75*np.exp(-((d-w2*.0)/(w2*.28))**2))
        return dict(mau=c,cao=v*(1-mem(X,.12,.2)))
    than('than',P,ve,1200,520,bump=.3)
    def vien(T,s,c): c=pha(c,hx('#ff3fc8'),mem(s,.74,.9)); return pha(c,hx('#4a10d0'),mem(s,.93,.96))
    cs=[(0,'#ff8c00'),(.4,'#ffc80a'),(1,'#ffe94a')]
    vay('duoi',[(-.29,0,.045),(-.29,0,-.045)],[(-.5,0,.19),(-.48,0,.07),(-.46,0,0),(-.48,0,-.07),(-.5,0,-.18)],cs,12,anhve=vien,rung=(0,.06,0))
    vay('lung',[(-.24,0,.1),(-.06,0,.25),(.12,0,.255)],[(-.4,0,.2),(-.55,0,.44),(-.36,0,.44),(-.13,0,.44),(.08,0,.35)],cs,16,anhve=vien,rung=(0,.06,0)); vay('bung',[(-.24,0,-.1),(-.06,0,-.24),(.08,0,-.25)],[(-.4,0,-.18),(-.52,0,-.4),(-.33,0,-.42),(-.12,0,-.42),(.06,0,-.33)],cs,16,anhve=vien,rung=(0,.06,0))
    hai(lambda s:vay('nguc',[(.12,s*.085,-.01),(.1,s*.085,-.08)],[(-.05,s*.2,.03),(-.1,s*.21,-.06),(-.03,s*.17,-.16)],cs,7,rung=(0,s*.05,.06),tre=.9)); mat2(.262,.062,.035,.058,'#19c8ff',mi='#3a10b0',sup=.18,nghieng=.15)
    ong('moi',[(.44,-.018,-.02),(.485,-.01,-.017),(.495,0,-.015),(.485,.01,-.017),(.44,.018,-.02)],[.005,.009,.011,.009,.005],don('#ff7a00'),10)
def ca_noc():
    P=[(-.34,.045,-.04,.025),(-.25,.12,-.1,.085),(-.08,.25,-.24,.225),(.12,.28,-.28,.265),(.28,.215,-.225,.215),(.39,.1,-.13,.12),(.44,.03,-.07,.05)]
    def ve(X,Q,Z,S):
        c=nen([(-1,'#fffdf0'),(-.35,'#fff0d0'),(-.12,'#ffb8e0'),(.12,'#b84dff'),(.6,'#7a22e8'),(1,'#5010b8')],S+.05*np.sin(X*15)); r=np.random.RandomState(3)
        for i in range(34):
            a,b,k=r.uniform(-.3,.34),r.uniform(.12,.95),r.uniform(.016,.034); d=np.hypot(X-a,(Q-b)*.4*np.clip(np.interp(X,[-.34,.1,.44],[.3,1,.4]),0,1)); c=pha(c,hx('#3a0a90'),1-mem(d,k,k+.007)); c=pha(c,hx('#35f0ff'),1-mem(d,k*.58,k*.58+.006))
        c=pha(c,hx('#ff6a9a'),.6*np.exp(-(((X-.3)/.035)**2+((Q+.28)/.13)**2))); return c
    than('than',P,ve,1100,560)
    g=don('#fff4c0',rough=.2)
    for i in range(9):
        for j in range(14):
            x=-.22+.45*(i+.5*(j%2)+R(-.15,.15))/9; a=2*math.pi*(j+.3+R(-.12,.12))/14; top,bot,w=cr(P,x); c=(top+bot)/2; q=Vector((x,w*math.cos(a),c+(top-bot)/2*math.sin(a)))
            if x>.2 and abs(math.sin(a))<.75: continue
            d=(q-Vector((.03,0,c))).normalized()+Vector((-.35,0,0)); d.normalize(); ong('gai',[q-d*.012,q+d*.028,q+d*.062],[.0165,.0105,.001],g,10)
    cs=[(0,'#7a22e8'),(.45,'#e03fff'),(1,'#ffb0f4')]
    vay('duoi',[(-.33,0,.035),(-.33,0,-.035)],[(-.5,0,.17),(-.58,0,.07),(-.58,0,-.06),(-.5,0,-.16)],cs,9,rung=(0,.09,0)); vay('lung',[(-.26,0,.12),(-.13,0,.22)],[(-.46,0,.27),(-.38,0,.36),(-.24,0,.35)],cs,8,rung=(0,.07,0)); vay('bung',[(-.26,0,-.1),(-.14,0,-.2)],[(-.44,0,-.24),(-.36,0,-.33),(-.24,0,-.32)],cs,8,rung=(0,.07,0))
    hai(lambda s:vay('nguc',[(.08,s*.262,.05),(.06,s*.265,-.07)],[(-.1,s*.42,.16),(-.18,s*.45,.02),(-.12,s*.42,-.12)],cs,8,rung=(.05,s*.03,.12),tre=.9)); mat2(.275,.165,.085,.1,'#22d890',mi='#6a18d0',sup=.2,nghieng=.1)
    o=tor(.036,.019,(.447,0,-.022),don('#ff5a8a'),(0,math.radians(90),0),'moi'); o.scale=(1.05,1.5,1); ball(.03,(.436,0,-.022),don('#4a0818'),'moi',(.5,1.4,1),24)
def nap(X,x,w): return np.exp(-((X-x)/w)**2)
def ve_hoa(W,H,fn):  # ve net trang tren nen den, khung x 0..1 (duoi->dau), y 0..1 (bung->lung)
    k=2; im=Image.new('L',(W*k,H*k),0); d=ImageDraw.Draw(im)
    def net(P,r0,r1=None,n=160):
        r1=r0 if r1 is None else r1; pr=None
        for i in range(n+1):
            t=i/n; p=spl(P,t); x,y=p[0]*W*k,p[1]*H*k; r=(r0+(r1-r0)*t)*W*k; d.ellipse((x-r,y-r,x+r,y+r),fill=255)
    def xoan(cx,cy,R0,goc,chieu,vong=1.5,r0=.006,duoi=None):  # van may xoan oc, ty le y theo khung
        P=[]; n=int(20*vong)
        for i in range(n+1): t=i/n; a=goc+chieu*vong*2*math.pi*t; q=R0*(1-t)**.85+R0*.1; P.append((cx+math.cos(a)*q,cy+math.sin(a)*q*W/H))
        if duoi: P=duoi+P
        net(P,r0,r0*.7,400)
    fn(net,xoan); return np.asarray(im.resize((W,H),Image.LANCZOS),np.float32)/255
def mo_(a,r): return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)),np.float32)/255
def ca_kiem():
    P=[(-.37,.02,-.02,.014),(-.24,.062,-.06,.036),(-.02,.135,-.13,.08),(.15,.142,-.128,.086),(.25,.1,-.09,.066),(.32,.046,-.05,.038),(.38,.018,-.02,.018),(.5,.008,-.008,.009),(.72,.001,-.001,.001)]
    def ve(X,Q,Z,S):
        H,W=X.shape; c=nen([(-1,'#f4fbff'),(-.5,'#c8ecff'),(-.2,'#4ac8ff'),(.05,'#0a6cff'),(.5,'#1230d8'),(1,'#1a0f90')],S+.06*np.sin(X*13)); v=vay_ca_(X,Q,60,1.2); c=c*(1-.1*(1-v)*(1-mem(X,.12,.2)))[...,None]
        def hoa(net,xoan):  # lua uon doc than
            for x,y,k,ch in((.52,.55,1,1),(.38,.52,.85,1),(.255,.52,.65,1),(.155,.5,.45,1)):
                net([(x+.05*k,y-.03),(x-.01*k,y+.12*k),(x-.08*k,y+.05*k),(x-.13*k,y+.2*k)],.0085*k,.001); net([(x+.045*k,y-.05),(x-.02*k,y-.14*k),(x-.07*k,y-.04*k),(x-.13*k,y-.16*k)],.0065*k,.001); xoan(x+.012*k,y,.02*k,0,1,1.2,.0035*k)
        h=ve_hoa(W,H,hoa); gl=mo_(h,9); c=pha(c,hx('#28f0ff'),np.clip(gl*1.1,0,.7)); c=pha(c,hx('#e8ffff'),h); c=pha(c,nen([(-1,'#fff0c0'),(1,'#ffb020')],S),mem(X,.335,.375)); g=mang(X,Q,.175,.045); c=pha(c,c*.35,np.exp(-(g/.006)**2)*mem(Q,-.8,-.5)*(1-mem(Q,.5,.75)))
        return dict(mau=c,cao=np.clip(v*.4*(1-mem(X,.12,.2))+h*.7,0,1),sang=.16+.5*h+.25*gl)
    than('than',P,ve,1800,440,bump=.4)
    cs=[(0,'#1230d8'),(.35,'#7a2cff'),(.7,'#ff3fa8'),(1,'#ffb84a')]; cd_=[(0,'#1230d8'),(.5,'#2a8cff'),(1,'#7af4ff')]
    def dom(T,s,c):
        for i in range(26): a,b=rs.uniform(.05,.95),rs.uniform(.2,.85); c=pha(c,hx('#18066a'),.8*(1-mem(np.hypot((T-a)*2.1,s-b),.028,.042)))
        return c
    vay('duoi',[(-.355,0,.02),(-.36,0,-.02)],[(-.64,0,.33),(-.52,0,.17),(-.45,0,.04),(-.45,0,-.04),(-.52,0,-.16),(-.63,0,-.31)],cd_,14,.02,rang=.0,rung=(0,.03,0))
    vay('lung',[(-.2,0,.055),(0,0,.112),(.2,0,.105)],[(-.33,0,.2),(-.22,0,.36),(-.08,0,.44),(.07,0,.42),(.19,0,.26),(.23,0,.12)],cs,22,anhve=dom,rang=.035,rung=(0,.05,0)); vay('bung',[(-.25,0,-.045),(-.13,0,-.08)],[(-.37,0,-.18),(-.28,0,-.17),(-.17,0,-.14)],cd_,7,rung=(0,.02,0))
    hai(lambda s:vay('nguc',[(.15,s*.062,-.045),(.07,s*.062,-.07)],[(.03,s*.2,-.16),(-.1,s*.28,-.24),(-.05,s*.2,-.17)],cd_,8,.018,rang=0,rung=(0,s*.02,.07),tre=.7)); mat2(.262,.05,.03,.047,'#ffc400',mi='#1a1fa8',sup=.3,nghieng=.5)
def ca_map():
    P=[(-.42,.03,-.028,.022),(-.28,.076,-.07,.054),(-.06,.165,-.15,.122),(.13,.183,-.15,.143),(.27,.15,-.08,.13),(.38,.107,-.022,.102),(.46,.07,.0,.074),(.52,.036,.012,.042),(.54,.024,.018,.018)]
    def ve(X,Q,Z,S):
        H,W=X.shape
        def hoa(net,xoan):
            net([(.03,.6),(.2,.7),(.42,.82),(.62,.84),(.71,.76)],.0065); net([(.03,.4),(.2,.3),(.42,.18),(.6,.16),(.7,.24)],.0065)
            for x,y,R0,ch,g in((.55,.5,.072,1,.3),(.375,.5,.058,-1,2.8),(.235,.5,.042,1,.3),(.13,.5,.027,-1,2.8)):
                xoan(x,y,R0,g,ch,1.35,.0105*(R0/.07)**.6); net([(x-R0*1.25,y+.16),(x-R0*.7,y+.22*R0/.06),(x+R0*.5,y+.24*R0/.06),(x+R0*1.2,y+.1)],.0065*(R0/.07)**.5,.0015); net([(x-R0*1.25,y-.16),(x-R0*.7,y-.22*R0/.06),(x+R0*.5,y-.24*R0/.06),(x+R0*1.2,y-.1)],.0065*(R0/.07)**.5,.0015)
            net([(.745,.24),(.7,.5),(.745,.8)],.011); net([(.78,.36),(.745,.52),(.775,.7)],.005)
            xoan(.835,.84,.034,2.6,-1,1.2,.007); net([(.79,.6),(.85,.63),(.93,.55)],.006,.002)
        h=ve_hoa(W,H,hoa); g=mo_(h,8); rong=mo_(h,26); c=nen([(-1,'#fff6d8'),(-.4,'#ffeaa0'),(.0,'#ffdc68'),(.55,'#ffd050'),(1,'#ffb42a')],S); c=pha(c,hx('#6a2400'),np.clip(g*3*(1-h),0,.95)); c=pha(c,hx('#c86400'),.8*np.clip(rong*1.7-h,0,1)*(1-h)); c=pha(c,hx('#fff8d8'),h)
        trong=mem(np.minimum(np.abs(X-.02),1),0,1); k=((X>-.36)&(X<.2)&(np.abs(Q)<.62)); 
        return dict(mau=c,cao=mo_(h,3),kim=np.full(X.shape,.85),sang=.05+.16*h)
    than('than',P,ve,2000,760,bump=1.0,rough=.3,coat=.2)
    do_=mat('ngoc',(.75,.0,.02),0,.05,Coat_Weight=1,Emission_Color=(1,.0,.01,1),Emission_Strength=.12)[0]
    for tx,r in((.55,.026),(.375,.021),(.235,.015)):
        x=-.42+tx*.96; a=cr(P,x)
        for s in(-1,1): ball(r,(x,s*(a[2]-r*.15),(a[0]+a[1])/2),do_,'ngoc',(1,.55,1),24)
    ball(.024,(.36,0,.117),do_,'ngoc',(1.5,.8,.5),24)
    J=[(.12,-.05,-.145,.105),(.23,-.088,-.155,.11),(.31,-.1,-.15,.096),(.38,-.104,-.136,.066),(.415,-.114,-.128,.03)]
    def veh(X,Q,Z,S): return dict(mau=nen([(-1,'#fff2c8'),(.2,'#ffd04a'),(.8,'#d87808'),(1,'#8a2a00')],S),kim=np.full(X.shape,.8))
    than('ham',J,veh,400,200,60,56,rough=.22); ball(.09,(.24,0,-.085),don('#8a0418',e=.35),'hong',(1.9,1.15,.5),32); ball(.05,(.3,0,-.098),don('#ff3a58',e=.35),'ham',(1.6,.95,.3),24)
    ng=don('#fffdf0',rough=.12,e=.3)
    for s in(-1,1):
        for i in range(7):
            t=i/6; x=.245+.2*t; a=cr(P,x); y=s*a[2]*(.8 if t<.95 else .45); b=cr(J,min(x-.015,.41)); L=.054 if i==5 else .038; ong('rang',[(x,y,a[1]+.022),(x+.002,y,a[1]-.004),(x-.004,y*.98,a[1]-L)],[.0185,.0145,.001],ng,10)
            if t<.8: y2=s*b[2]*.8; ong('ham',[(x-.004,y2,b[0]-.018),(x-.004,y2,b[0]+.005),(x-.009,y2*.97,b[0]+(.042 if i==4 else .028))],[.0155,.0115,.001],ng,8)
    do=[(0,'#ffb82e'),(.35,'#ffe68a'),(.62,'#ffc22e'),(.8,'#ff7a10'),(1,'#e8201a')]
    def hoav(T,s,c): h=np.exp(-((s-.9)/.04)**2)+np.exp(-((s-.66-.05*np.cos(T*22))/.035)**2); g=np.exp(-((s-.8)/.04)**2); c=pha(c,hx('#7a1c00'),.6*g); return pha(c,hx('#fff2b8'),np.clip(h,0,.95))
    k=dict(anhve=hoav,rang=0,kim=np.full((8,8),.6),mau_tia=.7)
    vay('duoi',[(-.37,0,.036),(-.4,0,0),(-.37,0,-.034)],[(-.66,0,.44),(-.62,0,.24),(-.53,0,.04),(-.57,0,-.12),(-.62,0,-.32)],do,12,.03,rung=(0,.02,0),**k); vay('lung',[(-.12,0,.15),(.06,0,.19),(.16,0,.19)],[(-.24,0,.22),(-.27,0,.47),(-.12,0,.38),(.09,0,.23)],do,9,.045,rung=(0,.015,0),**k); vay('lung2',[(-.31,0,.065),(-.21,0,.105)],[(-.42,0,.19),(-.27,0,.16)],do,4,.015,rung=(0,.01,0),**k); vay('bung',[(-.31,0,-.06),(-.2,0,-.1)],[(-.43,0,-.2),(-.26,0,-.18)],do,4,.015,rung=(0,.01,0),**k)
    hai(lambda s:vay('nguc',[(.17,s*.128,-.09),(.0,s*.125,-.1)],[(.12,s*.26,-.15),(-.03,s*.42,-.25),(-.24,s*.52,-.31),(-.1,s*.33,-.2),(-.05,s*.2,-.13)],do,9,.04,rung=(0,s*.015,.05),tre=.6,**k)); mat2(.315,.106,.062,.042,'#ff3a00',mi='#c86a00',sup=.3,nghieng=.8,con=.4,trang='#fff3c0')
def ca_duoi():
    # than va canh la mot tam lien, day o giua, mong dan ra mui canh
    A,N=120,200; W,H=1100,1400
    def bien(u): # u 0..1: mep truoc, mep sau
        a=.30-.44*u**1.45+.05*np.exp(-(u/.1)**2); b=-.27+.05*np.exp(-((u-.22)/.12)**2)+.13*u**2.0; return a,np.minimum(b,a-.004)
    U,T=np.meshgrid(np.linspace(-1,1,W),np.linspace(0,1,H)); u=np.abs(U); a,b=bien(u); X=b+(a-b)*T
    c=nen([(0,'#0a1f9a'),(.45,'#0a4fe8'),(.8,'#12a0ff'),(1,'#5ae8ff')],np.clip(np.hypot(u*1.05,(X-.02)*.8)+.05*np.sin(X*22+u*9),0,1)); r=np.random.RandomState(12); h=np.zeros_like(X)
    ds=[]
    while len(ds)<30:
        x0,y0=r.uniform(-.24,.27),r.uniform(.1,.9); aa,bb=bien(np.array(y0)); k=.008+.02*(1-y0)*r.uniform(.5,1.1)
        if x0>aa-.05 or x0<bb+.05 or any(math.hypot(x0-p,(y0-q)*.56)<k+z+.024 for p,q,z in ds): continue
        ds.append((x0,y0,k))
    for x0,y0,k in ds: d=np.hypot(X-x0,(u-y0)*.56); h=np.maximum(h,1-mem(d,k,k+.006)); c=pha(c,hx('#08127a'),.8*(1-mem(d,k*1.5,k*1.5+.008)))
    gl=mo_(h,8); c=pha(c,hx('#30ffe0'),np.clip(gl*.8,0,.6)); c=pha(c,hx('#8affea'),h); c=pha(c,hx('#08127a'),.45*mem(np.sin(u*46+X*10),.55,1)*mem(u,.15,.4))
    m1=mem(T,.0,.05)*(1-mem(T,.955,.985)); d=np.minimum(T,1-T)*(a-b); c=pha(hx('#b8fbff')*np.ones_like(c),c,mem(d,.006,.012)); c=pha(c,hx('#08127a'),.55*np.exp(-((d-.022)/.006)**2))
    mt=chat('tren',c,cao=np.clip(h*.6,0,1),rough=.5,coat=.12,e=.2,sang=.17+.5*h+.2*gl,bump=.3); mb=chat('duoi_',nen([(0,'#eafcff'),(1,'#a8e4ff')],u[::4,::4]),rough=.4,e=.2)
    for dau in(1,-1):
        V=[];uv=[]
        for i in range(N+1):
            y=i/N*2-1; q=abs(y); aa,bb=[float(v) for v in bien(np.array(q))]
            for j in range(A+1):
                t=j/A; th=.082*(1-q)**1.35*max(0,math.sin(math.pi*t))**.62+.02*math.exp(-(q/.2)**2)*max(0,math.sin(math.pi*t))+.02*(1-q)*max(0,math.sin(math.pi*t))**.5; V.append((bb+(aa-bb)*t,y*.56,th*(dau if dau>0 else -.55))); uv.append((i/N,t))
        luoi2('canh',V,uv,N+1,A+1,mt if dau>0 else mb,False,None,dau>0)
    P=[(-.24,.04,-.02,.04),(-.05,.115,-.05,.085),(.12,.125,-.06,.1),(.25,.075,-.05,.085),(.335,.01,-.03,.04)]
    def ve(X,Q,Z,S): 
        H,W=X.shape
        def hoa(net,xoan): net([(.1,.93),(.35,.8),(.6,.88),(.8,.74)],.008,.003); xoan(.56,.72,.05,0,1,1.4,.007)
        hh=ve_hoa(W,H,hoa); c=nen([(-1,'#0a4fe8'),(.2,'#0a4fe8'),(1,'#0a1f9a')],S); c=pha(c,hx('#30ffe0'),np.clip(mo_(hh,8),0,.6)); return dict(mau=pha(c,hx('#e4fff8'),hh),sang=.17+.5*hh)
    than('than',P,ve,700,400,80,64,rough=.28)
    ong('roi',[(-.23,0,.01),(-.36,0,.015),(-.52,0,.01),(-.74,0,.01)],[.03,.017,.01,.0015],don('#0a3fd0'),12); vay('roi',[(-.3,0,.02),(-.36,0,.02)],[(-.44,0,.1),(-.42,0,.05)],[(0,'#0a4fe8'),(1,'#5ae8ff')],4,rung=(0,0,0))
    for s in(-1,1): ong('sung',[(.29,s*.075,.0),(.375,s*.1,.0),(.42,s*.075,-.01),(.425,s*.05,-.015)],[.034,.026,.014,.004],don('#0a6cff'),14)
    for s in(-1,1): mat_((.215,s*.1,.06),.042,(.35,s*.55,.8),'#ffd000',ten='md',mi='#0a2fb0',sup=.16,nghieng=.3)
def rua():
    # mai: vom elip, van mai ngu giac dat san, vien mai vang
    A,B=70,160; W=H=1100; YY,XX=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H)); gx,gy=XX*.35,YY*.3
    tam=[(x,0) for x in(.27,.135,0,-.135,-.27)]+[(x,s*.165) for x in(.2,.068,-.068,-.2) for s in(-1,1)]+[(math.cos(a)*.335,math.sin(a)*.29) for a in np.linspace(0,2*math.pi,25)[:-1]]
    D=np.stack([np.hypot(gx-a,(gy-b)*(1.0)) for a,b in tam]); k=np.argsort(D,0)[:2]; d1=np.take_along_axis(D,k[:1],0)[0]; d2=np.take_along_axis(D,k[1:2],0)[0]; e=d2-d1; vien=k[0]>=13
    c=nen([(0,'#4a1c00'),(.1,'#a84a00'),(.28,'#ff9a10'),(.6,'#ffd23a'),(1,'#fff3a0')],np.clip(e/.13,0,1)); c2=nen([(0,'#4a1c00'),(.15,'#0a7a4a'),(.45,'#12c878'),(1,'#a0ffc0')],np.clip(e/.09,0,1)); c=np.where(vien[...,None],c2,c); vong=.5+.5*np.cos(d1*190); c=pha(c,c*.72,.55*vong*mem(e,.02,.05)*(~vien))
    m=chat('mai',c,cao=mem(e,0,.03)*.75+.12*vong,rough=.42,e=.2,coat=.25,bump=1.0); V=[];uv=[]
    for i in range(A):
        g=i/(A-1)*math.pi/2; 
        for j in range(B): a=2*math.pi*j/B; r=math.sin(g)**.92; V.append((-.03+r*math.cos(a)*.33*(1+.05*math.cos(a)),r*math.sin(a)*.275,.0+.19*math.cos(g)**.85)); uv.append((.5+r*math.sin(a)*.5,.5+r*math.cos(a)*.5))
    luoi2('mai',V,uv,A,B,m,True); o=tor(.27,.03,(-.03,0,.0),don('#0fae68',rough=.25),(0,0,0),'mai'); o.scale=(1.2,1.0,.9); ball(.25,(-.03,0,-.0),don('#fff0b0'),'mai',(1.25,1.02,.3),48)
    def da(X,Q,n=9,w=1.0):
        r=np.random.RandomState(4); p=np.stack([r.uniform(X.min(),X.max(),150),r.uniform(-1,1,150)*w],1); D=np.full(X.shape,9.);D2=D.copy()
        kx=n/(X.max()-X.min())
        for a,b in p: d=np.hypot((X-a)*kx,(Q*w-b)*n*.4); D2=np.where(d<D,D,np.minimum(D2,d)); D=np.minimum(D,d)
        return mem(D2-D,.05,.22)
    def ve(X,Q,Z,S): v=da(X,Q); c=nen([(-1,'#f8ffc0'),(-.3,'#c8f560'),(.2,'#4ad848'),(1,'#0a9048')],S); return dict(mau=pha(hx('#e8ffa0')*np.ones_like(c),c*(.82+.18*v)[...,None],.45+.55*v),cao=v)
    than('dau',[(.2,.05,-.05,.055),(.3,.075,-.06,.072),(.4,.1,-.065,.098),(.48,.085,-.06,.088),(.535,.03,-.04,.045),(.55,.0,-.022,.012)],ve,600,360,70,60,bump=.4)
    mat2(.462,.076,.035,.042,'#ff9a00',mi='#0a9048',sup=.25,nghieng=.2); ong('dau',[(.47,-.079,-.02),(.52,-.05,-.022),(.545,0,-.02),(.52,.05,-.022),(.47,.079,-.02)],[.004,.007,.008,.007,.004],don('#0a7038'),8)
    def dv(T,s,c): v=da(T,s*2-1,8); c=pha(c,hx('#066a34'),.75*v*(1-mem(s,.55,1))*mem(s,0,.1)); return pha(hx('#a8f060')*np.ones_like(c),c,.25+.75*v)
    cs=[(0,'#067a3c'),(.6,'#0ea044'),(1,'#3cc830')]
    for s in(-1,1):
        vay(f'cht{s}',[(.23,s*.15,-.0),(.05,s*.2,-.0)],[(.33,s*.27,.0),(.34,s*.44,.0),(.2,s*.62,-.01),(-.04,s*.72,-.02),(-.09,s*.68,-.02),(.0,s*.5,-.02),(.05,s*.3,-.01)],cs,9,.06,rang=0,anhve=dv,mau_tia=.97,e=.16,rung=(0,0,0)); vay(f'chs{s}',[(-.22,s*.15,-.01),(-.31,s*.07,-.01)],[(-.28,s*.26,-.01),(-.42,s*.34,-.02),(-.55,s*.3,-.02),(-.52,s*.2,-.02),(-.4,s*.1,-.01)],cs,6,.045,rang=0,anhve=dv,mau_tia=.97,e=.16,rung=(0,0,0))
    ong('dau_',[(-.34,0,0),(-.42,0,0),(-.48,0,0)],[.04,.022,.002],don('#2cc84c'),12)
def muc():
    P=[(-.09,.09,-.085,.09),(.0,.115,-.11,.115),(.15,.13,-.125,.13),(.32,.1,-.1,.1),(.45,.045,-.045,.045),(.54,.004,-.004,.004)]
    def ve(X,Q,Z,S):
        c=nen([(-1,'#ffe0c8'),(-.4,'#ff9ac0'),(.0,'#ff3fa0'),(.5,'#e00a90'),(1,'#9a0aa8')],S+.06*np.sin(X*18)); r=np.random.RandomState(8)
        for i in range(46): a,b,k=r.uniform(-.08,.48),r.uniform(-.3,1),r.uniform(.008,.022); d=np.hypot(X-a,(Q-b)*.2); c=pha(c,hx('#7a0890'),.85*(1-mem(d,k,k+.006))); c=pha(c,hx('#ffd84a'),1-mem(d,k*.5,k*.5+.005))
        c=pha(c,hx('#ffd84a'),nap(X,-.075,.012)); return c
    than('ao',P,ve,900,420,rough=.42,e=.26)
    def vd(X,Q,Z,S): return nen([(-1,'#ffd0d8'),(-.2,'#ff6ab0'),(1,'#c80a98')],S)
    than('dau',[(-.27,.05,-.05,.055),(-.21,.08,-.078,.088),(-.13,.075,-.07,.08),(-.06,.055,-.055,.055)],vd,300,200,40,48,rough=.42,e=.26)
    cs=[(0,'#c80a98'),(.5,'#ff4fb0'),(1,'#ffd84a')]
    for s in(-1,1): vay('canhm',[(.18,s*.11,.03),(.35,s*.07,.03),(.5,s*.012,.0)],[(.12,s*.22,.03),(.2,s*.33,.03),(.36,s*.33,.03),(.5,s*.17,.0),(.545,s*.01,0)],cs,16,rung=(0,0,.07),rang=.03)
    tu=don('#f0208a',rough=.2,e=.2); tv=don('#ffc030',e=.25)
    for k in range(8):
        a=k*math.pi/4+.39; y,z=math.cos(a),math.sin(a); q=(-1)**k; L=.95+.12*q; T=[(-.24,y*.04,z*.035),(-.24-.13*L,y*.095,z*.07),(-.24-.26*L,y*.085+.025*q,z*.05+.01),(-.24-.38*L,y*.14,z*.09-.01*q),(-.24-.46*L,y*.13+.04*q,z*.1+.03)]; ong('tua',T,[.03,.024,.017,.01,.002],tu,14)
        for i in range(9): t=.1+.8*i/9; p=spl(T,t); ball(.0085*(1-.6*t),(p[0],p[1]-.0,p[2]+.02*(1-t)+.002),tv,'tua',seg=10)
    for s in(-1,1): ong('tua',[(-.24,s*.025,-.01),(-.42,s*.14,-.02),(-.6,s*.12,.0),(-.72,s*.17,.0)],[.018,.012,.009,.006],tu,12); ball(.022,(-.73,s*.172,.0),tv,'tua',(2.1,.8,.7),20)
    mat2(-.175,.078,.03,.062,'#ffd000',mi='#a80a98',sup=.2,nghieng=-.25)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'caloai.py'),encoding='utf8').read())
# loai: (ham, goc nhin xuong, xoay dau ve phia may, kieu boi, bien do, px)
F={'com':(ca_com,24,16,1,.1,256),'he':(ca_he,24,20,1,.1,320),'buom':(ca_buom,20,16,1,.075,352),'noc':(ca_noc,22,26,1,.065,352),'kiem':(ca_kiem,28,14,1,.11,600),'map':(ca_map,26,20,1,.105,680),'duoi':(ca_duoi,74,0,2,.15,448),'rua':(rua,72,0,3,.09,448),'muc':(muc,46,0,4,.045,448)}
F.update(F2)
def boi(kieu,A,ph,ten,c0,fs,rung,tre):
    if kieu==10: return boi(1,A,ph,'x'+ten,c0[:,[0,2,1]],fs,(rung[0],rung[2],rung[1]),tre)[:,[0,2,1]]  # thu bien: quat duoi len xuong
    x,y,z=c0[:,0].copy(),c0[:,1].copy(),c0[:,2].copy()
    if fs is not None and kieu in(1,4,6,7):  # mep vay phe phay, tre pha so voi than
        q=fs**1.6*np.sin(ph+x*5.5-1.15-fs*1.1-tre); x+=rung[0]*q; y+=rung[1]*q; z+=rung[2]*q
    if ten.startswith('ham') and kieu==1: z+=-np.clip(x-.14,0,1)*(.06+.07*math.sin(ph))
    if kieu==1:  # song chay tu dau ve duoi, giu do dai song lung
        G=np.linspace(.8,-.8,400); B=A*(.14+.95*np.clip((.33-G)/.85,0,1.25)**1.55)+A*.16*np.clip((G-.2)/.3,0,1); Y=B*np.sin(G*5.2+ph); th=np.arctan(np.gradient(Y,G)); dx=np.diff(G)*np.cos((th[1:]+th[:-1])/2); Xs=np.concatenate([[0],np.cumsum(dx)]); Xs+=.2-np.interp(-.2,-G,Xs)
        o=np.argsort(G); yy=np.interp(x,G[o],Y[o]); tt=np.interp(x,G[o],th[o]); xx=np.interp(x,G[o],Xs[o]); x=xx-y*np.sin(tt); y0=y; y=yy+y*np.cos(tt)
        y=y-yy; r=float((.26 if TEN in('map','kiem') else .1)*math.sin(ph+.6)); y,z=yy+y*math.cos(r)-z*math.sin(r),z*math.cos(r)+y*math.sin(r)  # lan nguoi quanh truc than
    elif kieu==2:  # canh vo nhu song lan ra mui va ra sau
        u=np.clip(np.abs(y)/.56,0,1); z+=A*(1.25*u**1.5*np.sin(ph-u*1.9+x*2.2)-.22*np.sin(ph)); y*=1-.07*u*np.cos(ph-1.0)*np.sin(ph-1)-.05*u*u; d=np.clip((-.22-x)/.5,0,1.1); y+=.13*d**1.3*np.sin(ph+x*6); z+=.05*d*np.cos(ph+x*6)
    elif kieu==3:  # cheo chan truoc manh, chan sau nhe nguoc pha
        z+=.012*np.sin(ph+1)
        if ten.startswith('ch'):
            tr=ten.startswith('cht'); s=np.sign(y); g=np.array([.13,.17]) if tr else np.array([-.27,.1]); dx=x-g[0]; dy=np.abs(y)-g[1]; d=np.clip(np.hypot(dx,dy)/.45,0,1); a=((.42*np.sin(ph)-.12) if tr else -.3*np.sin(ph+.5))*(.45+.55*d)-(.35*d*np.cos(ph-.6) if tr else 0)*.5; x=g[0]+dx*np.cos(a)-dy*np.sin(a); y=s*(g[1]+dx*np.sin(a)+dy*np.cos(a)); z+=(.2 if tr else .07)*d**1.3*np.cos(ph-d*.7)
        if ten in('dau','mat','moi'): z+=.008*np.sin(ph); y+=.012*np.sin(ph)*np.clip((x-.2)/.3,0,1)
    elif kieu==4:  # muc: ao co bop, tua uon luon
        t=np.clip((-.2-x)/.45,0,1.2); y+=A*2.0*t**1.2*np.sin(x*9+ph); z+=A*1.3*t**1.2*np.cos(x*9+ph); y*=1+.22*t*np.sin(ph+.8); m_=np.clip((x+.08)/.2,0,1); q=1+.075*np.sin(ph)*m_; 
        if ten=='ao': y*=q; z*=q
        x+=.07+.02*np.sin(ph+1.4)*np.where(x>-.1,1,.3)
    elif kieu==5:  # cua: chan buoc so le, cang vay nhe, minh nhun
        if ten.startswith('ch'): i=int(ten[2]); s=1 if ten[3]=='a' else -1; q=ph+i*math.pi+(0 if s>0 else math.pi*.5); d=np.clip((np.abs(y)-.24)/.3,0,1.2); x+=.075*d*np.sin(q); z+=.05*d*max(0,math.cos(q))
        elif ten.startswith('cg'): s=1 if ten[2]=='a' else -1; a=s*(.1*math.sin(ph+(0 if s>0 else 1.6))-.03); dx,dy=x-.09,y-s*.2; x=.09+dx*math.cos(a)-dy*math.sin(a); y=s*.2+dx*math.sin(a)+dy*math.cos(a)
        else: y+=.008*np.sin(ph); z+=.006*np.sin(ph*2)
    elif kieu==6:  # sua: du bop roi xoe, tua keo theo cham pha
        b=math.sin(ph); tr=np.clip((.02-x)/.7,0,1.2); q=np.where(x>-.09,1-.17*b*np.clip((.42-x)/.36,0,1)**1.2,1-.17*np.sin(ph-1.0+(x+.09)*3.5)*(1-.4*tr)); y*=q; z*=q; x+=.045*math.sin(ph+.9)+.05*tr*np.sin(ph-1.2); y+=A*1.8*tr*np.sin(ph+x*9); z+=A*1.8*tr*np.cos(ph+x*8+.7)
    elif kieu==7:  # hai ma: nhun, duoi cuon ra cuon vao, dau gat nhe
        d=np.clip(-.12-z,0,.5); a=.55*np.sin(ph)*d*1.6; dx,dz=x-.0,z+.12; x=np.where(d>0,dx*np.cos(a)-dz*np.sin(a),x); z=np.where(d>0,-.12+dx*np.sin(a)+dz*np.cos(a),z); u=np.clip(z-.14,0,.3); x+=.12*u*np.sin(ph+1.2); z+=.022*np.sin(ph+.6); y+=.03*np.sin(ph+z*5)
    elif kieu==8:  # nhun nhu troi, xuc tu phia truoc luon
        z+=.02*np.sin(ph); x+=.02*np.sin(ph+1.3)
        if ten=='tay': d=np.clip((x-.24)/.25,0,1.2); y+=A*d*np.sin(ph*1+x*9+y*20); z+=A*1.1*d*np.cos(ph+x*8+z*24); x-=.05*d*(1+np.sin(ph+1))
    elif kieu==11:  # ngoi phao: bap benh, dau gat gu, hai tay vay so le
        if ten[:3] in('tay',) : s=1 if ten.endswith('a') else -1; d=np.clip((np.abs(y)-.14)/.2,0,1.2); z+=.075*d*np.sin(ph*2+(0 if s>0 else 2.2))
        if ten in('dau','mat','rau','mieng','sung','tai','toc','luoi','rang','mang'): z+=.014*np.sin(ph*2+.7); y+=.02*np.sin(ph+.5); x+=.012*np.sin(ph*2)
        if ten=='duoi': d=np.clip((-.18-x)/.3,0,1.2); y+=.09*d*np.sin(ph*2); z+=.03*d*np.cos(ph*2)
        if ten!='phao': g=1+.028*np.sin(ph*2); z=(z+.2)*g-.2
        a=.085*math.sin(ph); b=.07*math.cos(ph); x,z=x*math.cos(a)-z*math.sin(a),x*math.sin(a)+z*math.cos(a); y,z=y*math.cos(b)-z*math.sin(b),y*math.sin(b)+z*math.cos(b); z+=.03*math.sin(ph+1)
    elif kieu==13:  # tau ngam: chong chanh, chan vit quay
        if ten=='canhquat': a=ph*3; y,z=y*math.cos(a)-z*math.sin(a),y*math.sin(a)+z*math.cos(a)
        a=.05*math.sin(ph); b=.06*math.cos(ph); x,z=x*math.cos(a)-z*math.sin(a),x*math.sin(a)+z*math.cos(a); y,z=y*math.cos(b)-z*math.sin(b),y*math.sin(b)+z*math.cos(b)
    elif kieu==14:  # thuy quai co dai: than uon, co va dau dua, ham ngap
        q=boi(1,A,ph,'x' if ten!='nguc' else ten,np.stack([x,y,z],1),fs,rung,tre); x,y,z=q[:,0],q[:,1],q[:,2]; h=np.clip((c0[:,2]-.05)/.3,0,1.3)*np.clip((c0[:,0]-.15)/.15,0,1)*(ten in('co','dau','ham','mat')); y+=.05*h*np.sin(ph+.6); x+=.03*h*np.sin(ph*2)
        if ten=='ham': z-=np.clip(c0[:,0]-.42,0,1)*(.12+.12*math.sin(ph*2)); 
    elif kieu==12:  # ca sau: quat duoi ngang, chan cheo, ham ngap
        q=boi(1,A,ph,'x',np.stack([x,y,z],1),None,rung,tre); x,y,z=q[:,0],q[:,1],q[:,2]
        if ten[:2]=='ch': d=np.clip((np.abs(c0[:,1])-.12)/.2,0,1); x+=.07*d*np.sin(ph*1+(0 if ten=='cht' else 2)+(c0[:,1]>0)*math.pi)
        if ten=='ham': z-=np.clip(c0[:,0]-.2,0,1)*(.10+.09*math.sin(ph*2))
    return np.stack([x,y,z],1)
def the_gioi2(kim):  # troi sang tren, xanh giua, am duoi: cho phan chieu tren vay va vang
    wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=next(n for n in nt.nodes if n.type=='BACKGROUND'); g=nt.nodes.new('ShaderNodeTexCoord'); se=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeValToRGB'); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; nt.links.new(g.outputs['Generated'],se.inputs[0]); nt.links.new(se.outputs[2],mr.inputs[0]); nt.links.new(mr.outputs[0],r.inputs[0]); e=r.color_ramp.elements
    st=[(0,(.9,.5,.16)),(.3,(1.0,.62,.25)),(.42,(.42,.15,.02)),(.5,(.26,.08,.01)),(.6,(.9,.6,.25)),(.7,(1.9,1.6,1.1)),(.8,(.9,.7,.4)),(1,(2.2,2.1,1.9))] if kim else [(0,(.12,.2,.5)),(.45,(.2,.32,.6)),(.6,(.45,.6,.85)),(.8,(1,1.05,1.1)),(1,(1.3,1.3,1.3))]
    e[0].position,e[0].color=st[0][0],(*st[0][1],1); e[1].position,e[1].color=st[-1][0],(*st[-1][1],1)
    for p,c in st[1:-1]: e.new(p).color=(*c,1)
    nt.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.75
def canh(goc,px,rong,cao,kim=False,ven=(.3,.85,1),mau=28):
    cd.type='ORTHO'; cd.ortho_scale=rong; cd.dof.use_dof=False; cd.sensor_fit='HORIZONTAL'; e=math.radians(goc); cam.location=(0,-6*math.cos(e),6*math.sin(e)); cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
    area((-.6,-3,3.4),(0,0,0),2.2,95,(1,.97,.92)); area((2.6,-1.6,.6),(0,0,0),1.4,20,(1,.9,.8)); area((-1.6,2.4,1.9),(0,0,0),1.1,130,ven); area((2.0,2.2,1.0),(0,0,0),1,80,ven); area((.3,.6,-2.6),(0,0,0),1.6,28,(1,.5,.85) if not kim else (1,.55,.1)); the_gioi2(kim)
    S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='8'; S.cycles.samples=mau; S.cycles.max_bounces=4; S.render.resolution_x=px; S.render.resolution_y=int(px*cao); S.view_settings.view_transform='Khronos PBR Neutral'; S.render.use_persistent_data=True
    if os.environ.get('LUONG'): S.render.threads_mode='FIXED'; S.render.threads=int(os.environ['LUONG'])
def nuong(objs):
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    for o in objs:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); o.modifiers.clear(); o.data=me; o.matrix_world=Matrix()
def toa(o): co=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('co',co); return co.reshape(-1,3).copy()
RONG=1.6; CAO=.75; TREN=['duoi','rua','cua','quy','koi','bachtuoc','tien','haima','mamlua','suaden','canden','ruapha','muclua','kiemvang','taungam','thuyquai','casau','ocbuou','ech','tomcang','cuadong','caloc','raica','trau','ran','baba','canhcut','haicau','cuatuyet','kylanbien','voitrang','satthu','lunggu','cobang']
def chay(ten,px=None,khung=None):
    fn,goc,yaw,kieu,A,p0=F[ten]; fn(); objs=[o for o in S.objects if o.type=='MESH']; nuong(objs); g=[]
    for o in objs:
        fs=None
        if 'fs' in o.data.attributes: fs=np.empty(len(o.data.vertices),np.float32); o.data.attributes['fs'].data.foreach_get('value',fs)
        g.append((o,o.name.split('.')[0],toa(o),fs,tuple(o.get('rung',(0,0,0))),o.get('tre',0)))
    canh(goc,px or p0,RONG,1.08 if ten in TREN else CAO,ten=='map',(1,.75,.35) if ten=='map' else (.35,.85,1)); w=math.radians(-yaw)
    for k in (khung if khung is not None else range(NF)):
        ph=k/NF*2*math.pi
        for o,n,c0,fs,ru,tr in g:
            p=boi(kieu,A,ph,n,c0,fs,ru,tr); q=np.stack([p[:,0]*math.cos(w)-p[:,1]*math.sin(w),p[:,0]*math.sin(w)+p[:,1]*math.cos(w),p[:,2]],1).astype(np.float32); o.data.vertices.foreach_set('co',q.ravel()); o.data.update()
        S.render.filepath=f'{OUT}/{k:02d}.png'; bpy.ops.render.render(write_still=True)
if TEN in F: chay(TEN,int(sys.argv[5]) if len(sys.argv)>5 else None,[int(v) for v in sys.argv[6].split(',')] if len(sys.argv)>6 else None)
