# Ban ni oval thanh da, vien vang. bancasino.py <px rong> <spp> <ra.png> ngang|doc
import os,sys
A=sys.argv[:]; PX,SPP,RA,K=int(A[1]),int(A[2]),A[3],A[4]; NG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../nguon'); sys.argv=[A[0],str(PX),RA,'tinh']
exec(open(NG+'/lib.py').read()); exec(open(NG+'/khoi.py').read())
import numpy as np
NGANG=K=='ngang'
RX,RY,MU=(8.0,4.75,2.9) if NGANG else (4.25,6.3,3.3)      # nua rong, nua sau, do vuong cua sieu elip
KHUYET=(1.95 if NGANG else 1.75)                         # nua be rong cho nguoi chia ngoi
N=400
def dv(t,k=0):   # duong vien ban; t=0 la giua phia sau
    a=math.pi/2-t*2*math.pi; c,s=math.cos(a),math.sin(a); return Vector((RX*math.copysign(abs(c)**(2/MU),c),RY*math.copysign(abs(s)**(2/MU),s),0))
P=[dv(i/2000) for i in range(2001)]; L=[0]
for a,b in zip(P,P[1:]): L.append(L[-1]+(b-a).length)
def deu(n): 
    o=[];j=0
    for i in range(n):
        d=L[-1]*i/n
        while L[j+1]<d: j+=1
        o.append(P[j].lerp(P[j+1],(d-L[j])/(L[j+1]-L[j])))
    return o
D=deu(N); D=[p for p in D if not (p.y>0 and abs(p.x)<KHUYET)]; k=max(range(len(D)),key=lambda i:(D[i]-D[i-1]).length); D=D[k:]+D[:k]   # ho o giua phia sau
def phap(i): a,b=D[max(i-1,0)],D[min(i+1,len(D)-1)]; t=(b-a).normalized(); n=Vector((t.y,-t.x,0)); return n if n.dot(D[i])>0 else -n
def vanh(ten,prof,m,sm=True):   # quet bien dang (ra ngoai, cao)
    v=[];f=[];M=len(prof)
    for i,p in enumerate(D):
        n=phap(i)
        for r,z in prof: v.append(p+n*r+Vector((0,0,z)))
    for i in range(len(D)-1):
        for j in range(M-1): a=i*M+j; f.append((a,a+1,a+M+1,a+M))
    me=bpy.data.meshes.new(ten); me.from_pydata(v,[],f); o=add(ten,me,m); smooth(o); return o
da,db,dn=mat('da',(.012,.020,.060),0,.30,Coat_Weight=.5,Coat_Roughness=.18); vo=dn.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=95; bu=dn.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.25; bu.inputs['Distance'].default_value=.02; dn.links.new(vo.outputs[0],bu.inputs['Height']); dn.links.new(bu.outputs[0],db.inputs['Normal'])
toi=mat('toi',(.006,.009,.028),0,.35,Coat_Weight=.6)[0]
T=.86 if NGANG else .56   # be day thanh
arc=lambda r0,r1,h,n=18:[(r0+(r1-r0)*(1-math.cos(i*math.pi/n))/2,h*math.sin(i*math.pi/n)**.8+.10) for i in range(n+1)]
vanh('damem',arc(.10,.10+T,.42),da)                                       # dem da tron
vanh('vang1',[(.10+.075*math.cos(a*math.pi/6),.12+.09*math.sin(a*math.pi/6)) for a in range(13)],gold)          # chi vang trong
vanh('vang2',[(.13+T+.06*math.cos(a*math.pi/6),.10+.07*math.sin(a*math.pi/6)) for a in range(13)],gold)
vanh('than',[(.13+T,.08),(.18+T,-.05),(.16+T,-.55),(.05+T,-1.0),(-.1+T,-1.25)],toi)                      # than ban
vanh('vang3',[(.17+T+.045*math.cos(a*math.pi/6),-.55+.05*math.sin(a*math.pi/6)) for a in range(13)],gold)
# hoa vang dau thanh, hai ben cho nguoi chia
for s,i in((-1,0),(1,len(D)-1)):
    p=D[i]; s=1 if p.x>0 else -1; q=lambda x,y,z:(p.x+s*x,p.y+y,z)
    n_=phap(i); c0=p+n_*(.10+T/2)   # dau thanh: chum vang tron, vanh va ngoc
    lathe([(0,.50),(.12,.50),(.17,.44),(.30,.40),(.36,.34),(.47,.30),(.52,.20),(.50,.05),(.52,-.05),(.50,-.6),(.40,-1.2)],gold,(c0.x,c0.y,.06)); tor(.40,.03,(c0.x,c0.y,.40),toi,(0,0,0),'v')
    ball(.17,(c0.x,c0.y,.56),mat('hongngoc'+str(s),(.5,.0,.02),0,.03,Coat_Weight=1,Emission_Color=(.8,0,.03,1),Emission_Strength=.4)[0],'ngoc'); tor(.19,.035,(c0.x,c0.y,.55),gold,(0,0,0))
# mat ni
m,b,nt=mat('ni',(.003,.17,.062),0,.92,Sheen_Weight=.22,Sheen_Roughness=.45); b.inputs['Sheen Tint'].default_value=(.35,1,.6,1)
n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=160; n.inputs['Detail'].default_value=3; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.45; bu.inputs['Distance'].default_value=.02; nt.links.new(n.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
bm=bmesh.new(); bm.faces.new([bm.verts.new(p+phap(i)*.12) for i,p in enumerate(D)]); me=bpy.data.meshes.new('ni'); bm.to_mesh(me); o=add('ni',me,m); 
if o.data.polygons[0].normal.z<0: o.data.flip_normals()
chi=mat('chi',(.95,.55,.12),.8,.35)[0]
vanh('chi',[(-.30,.004),(-.255,.004)],chi); vanh('chi2',[(-.37,.004),(-.355,.004)],chi)
# hop chia bai
def hopbai(x,y,rz,k=1):
    ds=[hop((1.0,1.35,.5),(0,0,.25),toi,b=.06),hop((1.06,.10,.56),(0,-.70,.28),gold,b=.03),hop((.8,.9,.04),(0,.05,.515),gold,b=.01)]
    ds.append(hop((.72,.82,.05),(0,.05,.53),den_('lab',(.35,.01,.02),.3,Coat_Weight=.5),b=.01)); ds.append(hop((.70,.95,.30),(0,-1.05,.13),den_('giay',(.86,.84,.78),.5),rot=(.12,0,0),b=.02)); ds.append(hop((.66,.88,.012),(0,-1.07,.288),den_('lung',(.42,.006,.02),.35,Coat_Weight=.4),rot=(.12,0,0),b=.0)); 
    for r in(.20,.12): ds.append(tor(r,.012,(0,-1.07,.297),gold,(.12,0,0)))
    dat(ds,(x,y,0),rz,k)
if NGANG: hopbai(-4.7,3.0,.42,.95); hopbai(4.7,3.0,-.42,.95)
CAO_=17.5 if NGANG else 16.5
cam.location=(0,-CAO_*.80,CAO_*.80) if NGANG else (0,-CAO_*.42,CAO_*1.05); ta=Vector((0,-.35 if NGANG else -.2,-.1)); cam.rotation_euler=(ta-cam.location).to_track_quat('-Z','Y').to_euler(); cd.dof.use_dof=False; cd.sensor_fit='HORIZONTAL'; cd.sensor_width=36
AR=2.12 if NGANG else .775
S.render.resolution_x=PX; S.render.resolution_y=int(PX/AR); cd.lens=36*(cam.location-ta).length/((2*(RX+T)+2.1) if NGANG else (2*(RX+T)+.95))
area((0,1.5,11),(0,-.3,0),2.6,1500,(1,.95,.86)); area((-11,4,5),(-5,0,0),3,700,(.45,.60,1)); area((11,4,5),(5,0,0),3,700,(1,.66,.35)); area((0,-12,5),(0,-4,0),4,500,(1,.85,.6)); area((0,9,3.5),(0,4,0),3,260,(1,.85,.6))
the_gioi((.22,.26,.42),.5)
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.25
S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; S.cycles.samples=SPP; S.render.filepath=RA; bpy.ops.render.render(write_still=True); print('XONG')
