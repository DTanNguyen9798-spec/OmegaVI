import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
from mathutils import Matrix
C0=Vector((0,.2,2.75)); E0=(math.radians(90),0,0); M=Matrix.Translation(C0)@Euler(E0).to_matrix().to_4x4(); w=go((.3,.05,.02))
def rl(prof,m,name): o=lathe(prof,m,C0,E0,name,128); return o
rl([(2.72,-.2),(3.05,-.1),(3.15,.18),(3.05,.36),(2.82,.4),(2.6,.24),(2.4,.08)],w,'nenvat'); rl([(3.05,.36),(3.0,.42),(2.86,.44),(2.82,.4)],gold,'nenvat'); rl([(2.45,.1),(2.4,.16),(2.33,.13),(2.33,.02)],gold,'nenvat')
cols=[mat('odo',(.7,.004,.012),0,.15,Coat_Weight=1)[0],mat('oden',(.008,.008,.012),0,.15,Coat_Weight=1)[0],mat('oxanh',(.005,.4,.08),0,.15,Coat_Weight=1)[0]]
N=37; v=[];f=[];mi=[]
for i in range(N):
    for q in range(4):
        a0,a1=(i+q/4)*2*math.pi/N,(i+(q+1)/4)*2*math.pi/N; b=len(v)
        for r,z in((2.33,.08),(1.75,.0),(1.3,.06)): v+=[(r*math.cos(a0),r*math.sin(a0),z),(r*math.cos(a1),r*math.sin(a1),z)]
        f+=[(b,b+1,b+3,b+2),(b+2,b+3,b+5,b+4)]; k=2 if i==0 else i%2; mi+=[k,k]
me=bpy.data.meshes.new('banh'); me.from_pydata(v,[],f); [me.materials.append(c) for c in cols]
for p,k in zip(me.polygons,mi): p.material_index=k
o=add('banh',me,None); o.matrix_world=M
for i in range(N):
    a=i*2*math.pi/N; o=hop((.62,.03,.12),(0,0,0),gold,name='banh',b=.008); o.matrix_world=M@Euler((0,0,a)).to_matrix().to_4x4()@Matrix.Translation((2.02,0,.09))
rl([(1.32,.05),(1.28,.14),(1.18,.1),(.9,.16),(.5,.3),(.34,.4),(0,.42)],w,'banh'); rl([(1.33,.05),(1.31,.13),(1.25,.13)],gold,'banh'); rl([(.36,.38),(.3,.5),(.14,.6),(.12,.85),(.24,.95),(.2,1.1),(0,1.16)],gold,'banh')
for k in range(4):
    a=k*math.pi/2+.3; o=hop((.8,.09,.09),(0,0,0),gold,name='banh',b=.03); o.matrix_world=M@Euler((0,0,a)).to_matrix().to_4x4()@Matrix.Translation((.5,0,.72)); p=M@Vector((.95*math.cos(a),.95*math.sin(a),.72)); ball(.12,p,gold,'banh')
ball(.17,M@Vector((2.02*math.cos(-1.1),2.02*math.sin(-1.1),.22)),mat('bi',(.95,.95,.95),0,.05,Coat_Weight=1)[0],'bi')
san((.035,.004,.012),(.85,.5,.2)); tor(3.55,.06,(0,2.4,2.6),gold); tia(36,3.95,2.6,2.5); CH=[chipmesh((.55,.01,.03),'d'),chipmesh((.012,.012,.02),'e'),chipmesh((.6,.42,.1),'v')]
for x,y,h,c in((-3.2,-1.2,7,0),(-2.5,-2.0,4,1),(3.2,-1.2,8,2),(2.5,-2.0,4,0)):
    for i in range(h): add('nenvat',CH[c],None,(x+R(-.03,.03),y,.08+.152*i),(0,0,R(0,6)))
bay(CH); hat('bui',80,(1,.8,.5)); tuong((.26,.006,.05),.5); den((1,.15,.12),(1,.6,.2),wall=(1,.04,.12)); the_gioi((.06,.012,.025),.7); render(['banh'],['bi','bay','bui'])
