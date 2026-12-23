# Rong va phuong nguyen con: da lien khoi (truong khoang cach quanh bo xuong), vay va long vu la tung tam that,
# bom, rau, duoi la soi; anh sang dien anh. Moi khung dung lai toan than theo dang xuong (ham cua pha 0..1, lap kin).
# python linhthu.py <rong|phuong> <thu muc ra> [--px 1200] [--mau 64] [--khung 0 | --dai 48]
import os,sys,math,random,argparse
import numpy as np, bpy, bmesh
from mathutils import Vector,Matrix,Euler,noise
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
_D=os.path.dirname(os.path.abspath(__file__))
ap=argparse.ArgumentParser(); ap.add_argument('loai'); ap.add_argument('ra'); ap.add_argument('--px',type=int,default=1200); ap.add_argument('--mau',type=int,default=64)
ap.add_argument('--khung',default='0'); ap.add_argument('--dai',type=int,default=0); ap.add_argument('--goc',default='')
A=ap.parse_args(); os.makedirs(A.ra,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection
TAU=2*math.pi
def V(*a): return np.array(a,float)
def don_vi(v): return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def muot(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def catmull(P,n):  # duong cong qua cac diem, n mau cach deu theo chieu dai
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); out=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1],Q[i],Q[i+1],Q[i+2]; t=np.linspace(0,1,24,endpoint=False)[:,None]
        out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    out=np.vstack(out+[P[-1:]]); s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(out,axis=0),axis=1))])
    t=np.linspace(0,s[-1],n); return np.stack([np.interp(t,s,out[:,k]) for k in range(3)],1),s[-1]
# ===== vat lieu =====
def vl(ten,mau,metal=0.,rough=.4,thuoc=False,ngau=None,sang=0.,sang_mau=None,coat=0.,vien=None,soi=0,**k):
    # thuoc: mau theo thuoc tinh dinh 'mau'; ngau: (mau2) tron ngau nhien theo tung vat; vien: mau mep theo thuoc tinh 'ria'
    m=bpy.data.materials.new(ten); m.use_nodes=True; nt=m.node_tree; L=nt.links.new; N=nt.nodes.new
    b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.12
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    def tron(x,y,f,kieu='MIX'):
        n=N('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=kieu
        for i,v in((6,x),(7,y)):
            if isinstance(v,(tuple,list)): n.inputs[i].default_value=(*v,1)
            else: L(v,n.inputs[i])
        if isinstance(f,(int,float)): n.inputs[0].default_value=f
        else: L(f,n.inputs[0])
        return n.outputs[2]
    def tt(t,ra='Color'): a=N('ShaderNodeAttribute'); a.attribute_name=t; return a.outputs[ra]
    c=tt('mau') if thuoc else mau
    if ngau is not None: c=tron(c,ngau,N('ShaderNodeObjectInfo').outputs['Random'])
    if vien is not None:
        f=tt('ria','Fac'); c=tron(c,vien,f)
        mr=N('ShaderNodeMapRange'); mr.inputs[3].default_value=metal; mr.inputs[4].default_value=1; L(f,mr.inputs[0]); L(mr.outputs[0],b.inputs['Metallic'])
    # hat va dom loang rat nhe de khong bong nhua
    no=N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=9; no.inputs['Detail'].default_value=6; tc=N('ShaderNodeNewGeometry'); L(tc.outputs['Position'],no.inputs['Vector'])
    mr=N('ShaderNodeMapRange'); mr.inputs[1].default_value=.3; mr.inputs[2].default_value=.7; mr.inputs[3].default_value=rough*.75; mr.inputs[4].default_value=min(1,rough*1.5); L(no.outputs['Fac'],mr.inputs[0]); L(mr.outputs[0],b.inputs['Roughness'])
    if isinstance(c,(tuple,list)): b.inputs['Base Color'].default_value=(*c,1)
    else: L(c,b.inputs['Base Color'])
    if sang:
        if sang_mau is None and not isinstance(c,(tuple,list)): L(c,b.inputs['Emission Color'])
        else: b.inputs['Emission Color'].default_value=(*(sang_mau or c),1)
        b.inputs['Emission Strength'].default_value=sang
    return m
def luoi(ten,Vt,F,m,thuoc=None,min_=True):
    me=bpy.data.meshes.new(ten); me.from_pydata(np.asarray(Vt,np.float32).tolist(),[],F)
    for t,a in (thuoc or {}).items():
        a=np.asarray(a,np.float32)
        if a.ndim==2: at=me.attributes.new(t,'FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.concatenate([a,np.ones((len(a),1))],1).astype(np.float32).ravel())
        else: at=me.attributes.new(t,'FLOAT','POINT'); at.data.foreach_set('value',a)
    if m: me.materials.append(m)
    if min_:
        for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new(ten,me); C.objects.link(o); return o
def ban(me,M,ten='v'):  # mot ban the cua luoi chung
    o=bpy.data.objects.new(ten,me); C.objects.link(o); o.matrix_world=M; return o
def khung(goc,truc_x,truc_z,sc=(1,1,1)):
    x=don_vi(truc_x); z=don_vi(truc_z-x*(truc_z@x)); y=np.cross(z,x)
    return Matrix(((x[0]*sc[0],y[0]*sc[1],z[0]*sc[2],goc[0]),(x[1]*sc[0],y[1]*sc[1],z[1]*sc[2],goc[1]),(x[2]*sc[0],y[2]*sc[1],z[2]*sc[2],goc[2]),(0,0,0,1)))
# ===== da lien khoi: hop muot cac khuc non quanh xuong =====
class Da:
    def __init__(s,lo,hi,vx):
        s.lo=np.array(lo,np.float32); s.vx=vx; s.n=[int((b-a)/vx)+1 for a,b in zip(lo,hi)]; s.D=np.full(s.n,1.,np.float32)
    def khuc(s,a,b,ra,rb,k=.08):
        a=np.asarray(a,np.float32); b=np.asarray(b,np.float32); m=max(ra,rb)+k+s.vx*2
        i=np.maximum(0,((np.minimum(a,b)-m-s.lo)/s.vx).astype(int)); j=np.minimum(s.n,((np.maximum(a,b)+m-s.lo)/s.vx).astype(int)+2)
        if np.any(j<=i): return
        sl=tuple(slice(p,q) for p,q in zip(i,j)); g=[(s.lo[t]+np.arange(i[t],j[t])*s.vx).astype(np.float32) for t in range(3)]
        X,Y,Z=np.meshgrid(*g,indexing='ij'); P=np.stack([X,Y,Z],-1)-a; d=b-a; t=np.clip(P@d/(d@d+1e-9),0,1)
        r=np.linalg.norm(P-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t); o=s.D[sl]; h=np.clip(.5+.5*(o-r)/k,0,1); s.D[sl]=o*(1-h)+r*h-k*h*(1-h)
    def chuoi(s,P,R,k=.08):
        for i in range(len(P)-1): s.khuc(P[i],P[i+1],R[i],R[i+1],k)
    def ra(s,ten,m,mau=None):
        Vt,F,_,_=marching_cubes(gaussian_filter(s.D,.8),0); W=Vt.astype(np.float32)*s.vx+s.lo
        return luoi(ten,W,F[:,::-1].tolist(),m,{'mau':mau(W)} if mau else None)
def ong(ten,P,R,m,N=10,mau=None,det=1.,truc=None):  # ong thuon theo day diem
    P=np.asarray(P,float); n=len(P); R=np.asarray(R,float)*np.ones(n); T=don_vi(np.gradient(P,axis=0))
    ref=np.tile(V(0,-1,0) if truc is None else truc,(n,1)); U=don_vi(ref-T*np.sum(ref*T,1)[:,None]); W=np.cross(T,U)
    th=np.linspace(0,TAU,N,endpoint=False)
    Vt=P[:,None,:]+(U[:,None,:]*np.cos(th)[None,:,None]*det+W[:,None,:]*np.sin(th)[None,:,None])*R[:,None,None]
    F=[(i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j) for i in range(n-1) for j in range(N)]+[tuple(range(N))[::-1],tuple(range((n-1)*N,n*N))]
    return luoi(ten,Vt.reshape(-1,3),F,m,None if mau is None else {'mau':np.repeat(np.asarray(mau),N,0)})
def soi(ten,goc,huong,dai,r,mau0,mau1,m,pha,song=.12,cong=None,M=14,seed=1,nhieu=1.):
    # bom/rau/long to: N soi thuon, moi soi uon song lech pha, mau doi tu goc ra ngon
    rs=np.random.RandomState(seed); n=len(goc); s=np.linspace(0,1,M)
    goc=np.asarray(goc,float); H=don_vi(np.asarray(huong,float)); dai=np.asarray(dai,float)*np.ones(n); cong=np.zeros((n,3)) if cong is None else np.asarray(cong,float)*np.ones((n,3))
    ref=np.tile(V(0,0,1),(n,1)); U=don_vi(ref-H*np.sum(ref*H,1)[:,None]+1e-6); W=np.cross(H,U)
    ph=rs.rand(n)*1.4*nhieu; bu=rs.rand(n,2)*2-1
    P=goc[:,None,:]+H[:,None,:]*(dai[:,None]*s[None,:])[:,:,None]+cong[:,None,:]*(dai[:,None]*s[None,:]**2)[:,:,None]
    a=TAU*(pha)-s[None,:]*5.2+ph[:,None]
    P=P+U[:,None,:]*(np.sin(a)*song*s[None,:]**1.2*dai[:,None])[:,:,None]+W[:,None,:]*(np.cos(a*1.0+1.3)*song*.45*s[None,:]**1.2*dai[:,None])[:,:,None]
    P=P+(U*bu[:,0:1]+W*bu[:,1:2])[:,None,:]*(s[None,:]**1.6*dai[:,None]*.09*nhieu)[:,:,None]
    rad=r*(1-s**1.7)*.96+r*.04
    T=don_vi(np.gradient(P,axis=1)); E=don_vi(np.cross(T,V(0,-1,.01))); G=np.cross(T,E)
    th=np.array((0,TAU/3,2*TAU/3))
    Vt=P[:,:,None,:]+(E[:,:,None,:]*np.cos(th)[None,None,:,None]+G[:,:,None,:]*np.sin(th)[None,None,:,None])*(rad[None,:,None,None]*(.6+.8*rs.rand(n))[:,None,None,None])
    base=np.arange(n)[:,None,None]*M*3; i=np.arange(M-1)[None,:,None]*3; j=np.arange(3)[None,None,:]
    F=np.stack([base+i+j,base+i+(j+1)%3,base+i+3+(j+1)%3,base+i+3+j],-1).reshape(-1,4).tolist()
    tt=np.clip(s[None,:]*1.15+(rs.rand(n)[:,None]-.5)*.45,0,1); mau=np.asarray(mau0)+(np.asarray(mau1)-np.asarray(mau0))*tt[:,:,None]
    return luoi(ten,Vt.reshape(-1,3),F,m,{'mau':np.repeat(mau,3,1).reshape(-1,3)})
# ===== tam vay / long vu =====
def me_vay(ten,m,nhon=.0,phong=.16,N=11,M=9):  # tam vay: goc tai (0,0,0), duoi ve +x, mat ngoai +z; dai 1, rong 1
    Vt=[];ria=[]
    for i in range(N):
        t=i/(N-1); w=math.sin(math.pi*min(1,t*.62+.19))**.7*(1-muot(.62,1,t)**2*(.82+.18*nhon))
        for j in range(M):
            u=j/(M-1)*2-1; x=t-(u*u)*.16*t; z=phong*(1-u*u)*math.sin(math.pi*min(1,t*.85+.05))+.07*math.exp(-(u/.13)**2)*(1-t)+t*.17
            Vt.append((x,u*w*.5,z)); ria.append(float(max(muot(.66,.93,abs(u)),muot(.72,.96,t))))
    F=[(i*M+j,(i+1)*M+j,(i+1)*M+j+1,i*M+j+1) for i in range(N-1) for j in range(M-1)]
    o=luoi(ten,Vt,F,m,{'ria':ria}); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.045; so.offset=-1
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); me.use_fake_user=True; return me
def me_long(ten,m,tach=(),rong=1.,N=40,M=13,nhon=1.):  # long vu: goc (0,0,0), truc +x dai 1, phien trong mat xz (mat truoc -y)
    Vt=[];mau=[];ria=[]
    for i in range(N):
        t=i/(N-1); w=.5*rong*muot(0,.16,t)*math.sqrt(max(.02,1-muot(.68,1,t)**2.2*.97*nhon))
        for t0,s0 in tach:  # ke long tach ra
            if 0<=t-t0<.07: w*=.35+.65*((t-t0)/.07) if s0 else 1
        cong=.06*t*t
        if t>.3: w*=1-.09*((i*7919)%5)/4
        for j in range(M):
            u=j/(M-1)*2-1; lech=1.25 if u<0 else .75
            x=t+abs(u)*w*.12; z=u*w*lech+cong*3*(1-.3*abs(u)); y=.018*math.sin(t*math.pi)*(u*u)-.012*math.exp(-(u/.1)**2)*(1-t*.7)+(.0022*((j%2)*2-1) if 0<j<M-1 else 0)
            Vt.append((x,y,z)); ria.append(float(math.exp(-(u/.085)**2)*(1-muot(.6,.98,t))*.85+muot(.8,1,abs(u))*.3))
    F=[(i*M+j,(i+1)*M+j,(i+1)*M+j+1,i*M+j+1) for i in range(N-1) for j in range(M-1)]
    o=luoi(ten,Vt,F,m,{'ria':ria},min_=False); me=o.data; bpy.data.objects.remove(o); me.use_fake_user=True; return me
# ===== canh =====
def canh_sang(hop,px,lo=()):
    x0,x1,z0,z1=hop; w=px; h=int(round(px*(z1-z0)/(x1-x0)))
    S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=A.mau; S.cycles.use_denoising=True; S.cycles.max_bounces=4; S.cycles.adaptive_threshold=.025; S.cycles.sample_clamp_indirect=4
    S.render.resolution_x=w; S.render.resolution_y=h; S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'
    S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.35
    S.render.use_persistent_data=False
    cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); C.objects.link(cam); S.camera=cam
    cd.lens=200; cd.sensor_width=36; cd.sensor_fit='HORIZONTAL'; kc=(x1-x0)*200/36
    cam.location=((x0+x1)/2,-kc,(z0+z1)/2); cam.rotation_euler=(math.pi/2,0,0); cd.clip_end=500
    wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True
    W,H=512,256; t,p=np.meshgrid(np.linspace(0,1,W),np.linspace(-1,1,H)); a=np.zeros((H,W,3),np.float32)+np.array([.014,.016,.03],np.float32)
    def vet(u,v,du,dv,c,k): d=np.minimum(np.abs(t-u),1-np.abs(t-u)); a[...]+=(np.exp(-(d/du)**4-((p-v)/dv)**4)*k)[...,None]*np.array(c,np.float32)
    vet(.75,.55,.09,.3,(1,.86,.66),3.6); vet(.62,.05,.02,.4,(1,.78,.5),2.2); vet(.9,.1,.025,.45,(.5,.75,1),2.0); vet(.25,.35,.14,.22,(.35,.6,1),1.6); vet(.5,.95,.7,.14,(.9,.93,1),1.5); vet(.75,-.7,.3,.14,(1,.36,.08),.9)
    im=bpy.data.images.new('hdr',W,H,float_buffer=True); im.pixels.foreach_set(np.concatenate([a,np.ones((H,W,1),np.float32)],-1).astype(np.float32).ravel()); im.update()
    nt=wd.node_tree; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=im; bg=next(n for n in nt.nodes if n.type=='BACKGROUND'); nt.links.new(e.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.75
    tam=Vector(((x0+x1)/2,0,(z0+z1)/2))
    for vt,kich,cong_,mau in (((4.5,-8,5.5),3.5,900,(1,.9,.74)),((-7,-6,.5),6,160,(.55,.68,1)),((-5,5,4),2.5,1100,(.28,.62,1)),((6,4,2),2,800,(1,.62,.25)),((1,1,-6),4,260,(1,.34,.08))):
        L=bpy.data.lights.new('l','AREA'); L.size=kich; L.energy=cong_; L.color=mau; o=bpy.data.objects.new('l',L); C.objects.link(o); o.location=tam+Vector(vt); o.rotation_euler=(tam-o.location).to_track_quat('-Z','Y').to_euler()
def xoa_hinh():
    for o in list(S.objects):
        if o.type!='MESH': continue
        if o.get('dau'): C.objects.unlink(o)  # khoi dau dung lai giua cac khung
        else: bpy.data.objects.remove(o)
    for me in list(bpy.data.meshes):
        if me.users==0: bpy.data.meshes.remove(me)
exec(open(_D+'/linhthu_rong.py',encoding='utf8').read())
exec(open(_D+'/linhthu_phuong.py',encoding='utf8').read())
dung,HOP,chuan_bi={'rong':(rong,HOP_RONG,rong_vat),'phuong':(phuong,HOP_PHUONG,phuong_vat)}[A.loai]
VAT=chuan_bi()
for o in list(S.objects): bpy.data.objects.remove(o)
canh_sang(HOP,A.px)
ds=[(k,k/A.dai) for k in range(A.dai)] if A.dai else [(int(k),int(k)/48) for k in A.khung.split(',')]
for k,pha in ds:
    ra=f'{A.ra}/{A.loai}_{k:02d}.png'
    if A.dai and os.path.exists(ra): continue
    xoa_hinh(); random.seed(3); dung(pha,VAT)
    S.render.filepath=ra; bpy.ops.render.render(write_still=True); print('XONG',ra,flush=True)
