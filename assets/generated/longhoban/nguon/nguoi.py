# Nguoi chia bai. nguoi.py <px> <spp> <ra.png> [mat|than]
# Luoi nguoi goc: MakeHuman base mesh + target (CC0) trong MPFB2 src/mpfb/data; dang, mat, toc, ao dai, ghe dung o day.
import bpy,sys,os,json,gzip,math,random,numpy as np
from mathutils import Vector,Matrix,Euler,noise
from mathutils.bvhtree import BVHTree
RES,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; KIEU=sys.argv[4] if len(sys.argv)>4 else 'than'
D=os.environ['MPFB']+'/'
random.seed(5); np.random.seed(5); R=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection
# ---- doc luoi
V=[];VT=[];F=[];FT=[];FG=[];g=''
for l in open(D+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt': VT.append([float(x) for x in p[1:3]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f': q=[x.split('/') for x in p[1:]]; F.append([int(x[0])-1 for x in q]); FT.append([int(x[1])-1 for x in q]); FG.append(g)
V=np.array(V); VT=np.array(VT)
def tg(f,k):
    for l in gzip.open(D+'targets/'+f+'.target.gz','rt'):
        p=l.split()
        if len(p)==4 and p[0][0]!='#': V[int(p[0])]+=k*np.array([float(x) for x in p[1:]])
def hai(f,k): tg(f.replace('*','l'),k); tg(f.replace('*','r'),k)
tg('macrodetails/asian-female-young',.75); tg('macrodetails/caucasian-female-young',.25)
tg('macrodetails/universal-female-young-averagemuscle-averageweight',.45); tg('macrodetails/universal-female-young-averagemuscle-minweight',.55)
tg('macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions',.6)
# khuon mat: trai xoan, cam thon, mat to hon, mui nho, moi day, hoi cuoi
for f,k in json.loads(os.environ.get('MAT','null')) or [('head/head-oval',.6),('head/head-scale-horiz-decr',.35),('chin/chin-width-decr',.55),('chin/chin-height-decr',.15),('nose/nose-scale-horiz-decr',.6),('nose/nose-point-width-decr',.3),('nose/nose-nostrils-width-decr',.5),('nose/nose-hump-decr',.2),('mouth/mouth-scale-horiz-decr',.15),('mouth/mouth-upperlip-volume-incr',.12),('mouth/mouth-lowerlip-volume-incr',.05),('mouth/mouth-cupidsbow-incr',.3),('mouth/mouth-angles-up',.45),('expression/units/asian/mouth-corner-puller',.30),('eyebrows/eyebrows-trans-up',.1),('forehead/forehead-scale-vert-decr',.8),('nose/nose-scale-vert-decr',.15)]: tg(f,k)
tg('arms/measure-upperarm-circ-decr',.4)
for f,k in [('eyes/*-eye-scale-incr',1.75),('eyes/*-eye-height2-incr',.30),('eyes/*-eye-height1-incr',.1),('eyes/*-eye-height3-incr',.15),('eyes/*-eye-corner2-up',.5),('eyes/*-eye-bag-decr',.6),('cheek/*-cheek-volume-decr',.35),('cheek/*-cheek-bones-incr',.2),('arms/*-upperarm-shoulder-muscle-decr',.6),('arms/*-upperarm-fat-decr',.4)]: hai(f,k)
V=np.stack([V[:,0],-V[:,2],V[:,1]],1)   # z len, mat huong -y, don vi dm
VG=json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json')); idx=lambda n:np.concatenate([np.arange(a,b+1) for a,b in VG[n]])
RG=json.load(open(D+'rigs/standard/rig.game_engine.json')); W=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
def diem(s): return V[idx(s['cube_name'])].mean(0) if s['strategy']=='CUBE' else V[s['vertex_indices']].mean(0)
HD={b:Vector(diem(r['head'])) for b,r in RG.items()}; TL={b:Vector(diem(r['tail'])) for b,r in RG.items()}
# ---- dang ngoi: tay dat len ban, hai ban tay chong nhau
WR={'':Matrix.Identity(4)}; huong={}; xoay={}
def huongtay(s,k):
    huong['upperarm_'+s]=Vector((k*.16,-.40,-1)); huong['lowerarm_'+s]=Vector((-k*.62,-1.0,-.05)); huong['hand_'+s]=Vector((-k*.75,-1.0,-.10))
    xoay['lowerarm_'+s]=k*float(os.environ.get('XL','.0')); xoay['hand_'+s]=k*float(os.environ.get('XH','.0'))
    for i,n in enumerate(('index','middle','ring','pinky')):
        for j in(1,2,3): huong[f'{n}_0{j}_{s}']=Vector((-k*(.72+.10*i),-1.0,-.02-.10*j))
huongtay('l',1); huongtay('r',-1)
xoaytudo={'head':Euler((math.radians(4),math.radians(0),math.radians(0))),'neck_01':Euler((math.radians(-2),0,0))}
def xuong(b):
    if b in WR: return WR[b]
    P=xuong(RG[b]['parent']); h=HD[b]; Rm=Matrix.Identity(3)
    if b in huong:
        cur=(P.to_3x3()@(TL[b]-h)).normalized(); d=huong[b].normalized(); Rm=cur.rotation_difference(d).to_matrix()
        if b in xoay: Rm=Matrix.Rotation(xoay[b],3,d)@Rm
        h2=P@h; M=Matrix.Translation(h2)@Rm.to_4x4()@Matrix.Translation(-h2)@P
    elif b in xoaytudo: h2=P@h; M=Matrix.Translation(h2)@xoaytudo[b].to_matrix().to_4x4()@Matrix.Translation(-h2)@P
    else: M=P
    WR[b]=M; return M
def tay(b):   # trong so cua ca nhanh tay, ban tay
    a=np.zeros(len(V)); 
    for i,w in W.get(b,[]): a[i]=w
    return a
TW=np.zeros(len(V)); MM=np.zeros((len(V),4,4)); WB={}
for b in RG:
    if b not in W: continue
    a=tay(b); WB[b]=a; TW+=a; MM+=a[:,None,None]*np.array(xuong(b))
bad=TW<1e-6; MM[bad]=np.eye(4); TW[bad]=1; MM/=TW[:,None,None]
V0=V.copy(); V=np.einsum('nij,nj->ni',MM,np.c_[V,np.ones(len(V))])[:,:3]
J=lambda b:xuong(b)@HD[b]
print('dau',J('head'),TL['head'],'vai',J('upperarm_l'),'khuyu',J('lowerarm_l'),'cotay',J('hand_l'),flush=True)
# ---- vat lieu
def mat(n,col=(1,1,1),metal=0,rough=.4,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,b,m.node_tree
def luoi(n,fs,m,uv=True,sub=2,day=0,verts=None):
    P=V if verts is None else verts; us=sorted({v for i in fs for v in F[i]}); mp={v:k for k,v in enumerate(us)}
    me=bpy.data.meshes.new(n); me.from_pydata(P[us].tolist(),[],[[mp[v] for v in F[i]] for i in fs])
    if uv:
        u=me.uv_layers.new(); k=0
        for i in fs:
            for t in FT[i]: u.data[k].uv=VT[t]; k+=1
    o=bpy.data.objects.new(n,me); C.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    if day: s=o.modifiers.new('d','SOLIDIFY'); s.thickness=day; s.offset=1
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    o['us']=us; return o
def mau(o,f,ten='mau'):
    a=o.data.color_attributes.new(ten,'FLOAT_COLOR','POINT')
    for i,v in enumerate(o.data.vertices): a.data[i].color=(*f(v.co,i),1)
FC=np.array([V[f].mean(0) for f in F]); FG=np.array(FG)
wt=lambda *bs:sum(WB[b] for b in bs); fw=lambda a:np.array([a[f].mean() for f in F])
ngon=[b for b in WB if any(b.startswith(x) for x in('index','middle','ring','pinky','thumb'))]
# ---- da
dm,db,dn=mat('da',(.80,.50,.38),0,.42,Subsurface_Weight=.22,Subsurface_Scale=.12,Coat_Weight=.06,Coat_Roughness=.35); db.inputs['Subsurface Radius'].default_value=(1,.32,.18); L=dn.links.new
def tex(f):
    t=dn.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(D+'textures/'+f); t.image.colorspace_settings.name='Non-Color'; return t.outputs[0]
def tron(a,b,k,he=1):
    m=dn.nodes.new('ShaderNodeMix'); m.data_type='RGBA'; h=dn.nodes.new('ShaderNodeMath'); h.operation='MULTIPLY'; h.inputs[1].default_value=he; L(k,h.inputs[0]); L(h.outputs[0],m.inputs[0]); L(a,m.inputs[6]); m.inputs[7].default_value=(*b,1); return m.outputs[2]
at=dn.nodes.new('ShaderNodeAttribute'); at.attribute_name='mau'; c=at.outputs[0]
c=tron(c,(.42,.15,.10),tex('mpfb_eyelids.jpg'),.45); lip=tex('mpfb_lips.jpg'); c=tron(c,(.50,.055,.075),lip,.88); c=tron(c,(.85,.42,.38),tex('mpfb_fingernails.jpg'),.7); L(c,db.inputs['Base Color'])
rr=dn.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value=.45; rr.inputs[4].default_value=.36; L(lip,rr.inputs[0]); L(rr.outputs[0],db.inputs['Roughness'])
no=dn.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=22; no.inputs['Detail'].default_value=6; bu=dn.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.05; bu.inputs['Distance'].default_value=.02; L(no.outputs[0],bu.inputs['Height']); L(bu.outputs[0],db.inputs['Normal'])
isb=FG=='body'; hw=fw(wt('head','neck_01')); hand=fw(wt('hand_l','hand_r','lowerarm_l','lowerarm_r',*ngon)); up=fw(wt('spine_03','clavicle_l','clavicle_r'))
eye={s:V[idx(f'helper-{s}-eye')] for s in 'lr'}; EC={s:Vector((e.max(0)+e.min(0))/2) for s,e in eye.items()}; ER=float(np.ptp(eye['l'][:,0]))/2
mieng=V[idx('joint-mouth')].mean(0); ez=EC['l'].z; ex=abs(EC['l'].x); fy=float(V[idx('body')][:,1][np.abs(V[idx('body')][:,2]-ez)<.3].min()); print('mat',EC,ER,'mieng',mieng,fy,flush=True)
def mauda(p,i):
    n=noise.noise(p*1.3)*.03; c=[.76+n,.40+n,.255+n]
    # ma hong, mui, tai, cam am mau hon
    k=.30*math.exp(-(((abs(p.x)-ex*1.25)/.26)**2+((p.z-(ez-.40))/.20)**2)) if p.y<fy+1.1 else 0
    k+=.12*math.exp(-((p.x/.14)**2+((p.z-(ez-.42))/.13)**2)) if p.y<fy+.4 else 0
    return tuple(a+(b-a)*k for a,b in zip(c,(.70,.18,.13)))
da=luoi('da',[i for i in np.where(isb&((hw>.02)|(up>.3)))[0]],dm); mau(da,mauda)
dt=luoi('tay',[i for i in np.where(isb&(hand>.5))[0]],dm); mau(dt,lambda p,i:(.76,.40,.255))
# ---- mat
em,eb,en=mat('mat',(1,1,1),0,.04,Coat_Weight=1,Coat_Roughness=.0); gt=en.nodes.new('ShaderNodeTexCoord'); vl=en.nodes.new('ShaderNodeVectorMath'); vl.operation='LENGTH'
sp=en.nodes.new('ShaderNodeSeparateXYZ'); cb=en.nodes.new('ShaderNodeCombineXYZ'); en.links.new(gt.outputs['Object'],sp.inputs[0]); en.links.new(sp.outputs[0],cb.inputs[0]); en.links.new(sp.outputs[2],cb.inputs[1]); en.links.new(cb.outputs[0],vl.inputs[0])
cr=en.nodes.new('ShaderNodeValToRGB'); E=cr.color_ramp.elements; E[0].position=0; E[0].color=(.003,.002,.002,1); E[1].position=1; E[1].color=(.86,.80,.77,1)
for p,cc in((.24,(.003,.002,.002)),(.265,(.10,.038,.012)),(.42,(.040,.015,.006)),(.55,(.008,.004,.003)),(.60,(.78,.71,.67))): E.new(p).color=(*cc,1)
en.links.new(vl.outputs['Value'],cr.inputs[0]); en.links.new(cr.outputs[0],eb.inputs['Base Color'])
for s in 'lr':
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=1,location=EC[s]); o=bpy.context.object; o.scale=(ER*.985,)*3; o.data.materials.append(em); o.name='matcau'
    for p in o.data.polygons: p.use_smooth=True
    o.rotation_euler=(math.radians(-4),0,math.radians(3 if s=='l' else -3))
# ---- toc: soi cong that
bv=BVHTree.FromPolygons([Vector(v) for v in V],[F[i] for i in np.where(isb)[0]])
hm=bpy.data.materials.new('toc'); hm.use_nodes=True; nt=hm.node_tree; nt.nodes.clear(); ho=nt.nodes.new('ShaderNodeOutputMaterial'); hb=nt.nodes.new('ShaderNodeBsdfHairPrincipled'); hb.parametrization='COLOR'; hb.inputs['Color'].default_value=(.010,.006,.005,1); hb.inputs['Roughness'].default_value=.22; hb.inputs['Radial Roughness'].default_value=.35; hb.inputs['Random Roughness'].default_value=.2; nt.links.new(hb.outputs[0],ho.inputs[0])
mm=mat('mi',(.008,.004,.003),0,.5)[0]
def soi(ten,ds,r0,r1,m):   # ds: list cac duong diem
    h=bpy.data.hair_curves.new(ten); h.add_curves([len(d) for d in ds]); P=np.concatenate([np.array(d,float) for d in ds]).astype('f4'); h.points.foreach_set('position',P.ravel())
    rd=np.concatenate([r0+(r1-r0)*np.linspace(0,1,len(d))**2 for d in ds]).astype('f4'); h.points.foreach_set('radius',rd); o=bpy.data.objects.new(ten,h); C.objects.link(o); h.materials.append(m); return o
ys=V[idx('body')]; hx=wt('head')[:len(ys)]>.9; HB=ys[hx]; HC=Vector((0,(HB[:,1].min()+HB[:,1].max())/2+.05,ez+.35)); top=HB[:,2].max(); print('tam dau',HC,top,flush=True)
def beMat(d,them): 
    d=d.normalized(); h=bv.ray_cast(HC+d*4,-d,4)
    return HC+d*((h[0]-HC).length if h[0] else 1.0)+d*them
def huongv(az,el): return Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)))   # az 0 = truoc mat
def slerp3(a,b,c,t): q=a.lerp(b,t).lerp(b.lerp(c,t),t); return q
def cr_(P,n):
    P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; o=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n): t=k/n; o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return o+[P[-2]]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'nguoi2.py')).read())
