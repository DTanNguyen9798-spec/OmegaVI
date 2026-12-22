import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
def vai(nm,col,e=.12): return mat(nm,col,0,.55,Sheen_Weight=.5,Emission_Color=(*col,1),Emission_Strength=e)[0]
cs=[vai('d1',(.85,.02,.03)),vai('d2',(1,.42,.02)),vai('d3',(1,.72,.08)),vai('d4',(.02,.22,.75))]
from mathutils import Matrix
K=Matrix.Translation((0,-.6,3.1))@Euler((math.radians(4),math.radians(14),math.radians(-10))).to_matrix().to_4x4()
def tam(pts,m,name='dieu',y=0,th=.05,cong=.25):   # mat vai cong phong
    N=16; v=[];f=[]; c=Vector((sum(p[0] for p in pts)/len(pts),0,sum(p[1] for p in pts)/len(pts)))
    P=[]
    for a,b in zip(pts,pts[1:]+pts[:1]): P+=[(a[0]+(b[0]-a[0])*i/N,a[1]+(b[1]-a[1])*i/N) for i in range(N)]
    n=len(P); R_=8; v=[(c.x,y-cong,c.z)]+[(c.x+(x-c.x)*k/R_,y-cong*(1-(k/R_)**2),c.z+(z-c.z)*k/R_) for k in range(1,R_+1) for x,z in P]
    f=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+k*n+i,1+(k+1)*n+i,1+(k+1)*n+(i+1)%n,1+k*n+(i+1)%n) for k in range(R_-1) for i in range(n)]
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); o=add(name,me,m); smooth(o); o.matrix_world=K; s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; return o
def que(a,b,m=gold,w=.045,name='dieu'):
    a,b=Vector((a[0],-.02,a[1])),Vector((b[0],-.02,b[1])); d=b-a; bpy.ops.mesh.primitive_cylinder_add(radius=w,depth=d.length); o=last(m,name); o.matrix_world=K@Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4()
T_,L_,R2,B_=(0,1.9),(-1.65,.45),(1.65,.45),(0,-1.9); O_=(0,.45)
for p,m in(((T_,L_,O_),cs[0]),((T_,O_,R2),cs[1]),((L_,B_,O_),cs[2]),((O_,B_,R2),cs[3])): tam(list(p),m,cong=.14)
for a,b in((T_,L_),(L_,B_),(B_,R2),(R2,T_),(T_,B_),(L_,R2)): que(a,b)
for p in(T_,L_,R2,B_,O_): o=ball(.12,K@Vector((p[0],-.08,p[1])),gold,'dieu',seg=24)
sg=gemmesh((1,.05,.1),'gd',.5); add('dieu',sg,None,K@Vector((0,-.25,.45)),(math.pi/2,0,0),.3)
p0=K@Vector((0,0,-1.95))   # duoi dieu
for i in range(60): t=i/59; p=Vector((p0.x+.75*math.sin(t*6.5)*t**.6,p0.y-.4*t,p0.z-2.0*t+.1*math.sin(t*9)));  ball(.03,p,gold,'duoi',seg=10)
for i in range(6):
    t=(i+.6)/6.2; p=Vector((p0.x+.75*math.sin(t*6.5)*t**.6,p0.y-.4*t,p0.z-2.0*t+.1*math.sin(t*9)))
    for s_ in(-1,1): bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=.17,radius2=.02,depth=.36,location=p+Vector((s_*.17,0,0)),rotation=(0,s_*-math.pi/2,0)); o=last(cs[i%4],'duoi'); o.scale=(1,.35,1)
may=mat('may',(1,1,1),0,.9,Subsurface_Weight=.4,Subsurface_Scale=.6,Emission_Color=(.75,.88,1,1),Emission_Strength=.12)[0]
def cum(x,y,z,k,name='nenvat',n=26):
    for _ in range(n): a=R(-1,1); r_=k*R(.28,.62)*(1-.55*abs(a)); ball(r_,(x+a*k*1.7,y+R(-.4,.4)*k,z+R(-.05,.5)*k*(1-abs(a))),may,name,seg=32)
cum(-3.0,2.0,1.0,1.4); cum(3.2,2.2,1.4,1.5); cum(0,4,-.2,2.6); cum(-4.4,6,4.4,1.3); cum(4.4,6,4.9,1.2); cum(-2.9,-2.4,.0,.95,'may1'); cum(2.9,-2.6,-.05,1.0,'may2'); cum(0,-2.4,-.75,1.0,'may1')
bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=1.5,location=(1.9,9,6.2)); last(mat('nang',(1,.8,.3),0,.5,Emission_Color=(1,.72,.25,1),Emission_Strength=3)[0])
cm=coinmesh(); bay([cm],sc=.95); hat('bui',50,(1,.95,.7)); tuong((.03,.3,.85),.85,20); den((.5,.8,1),(1,.7,.35),480,wall=(.3,.6,1)); the_gioi((.25,.45,.75),.8); render(['dieu'],['duoi','may1','may2','bay','bui'])
