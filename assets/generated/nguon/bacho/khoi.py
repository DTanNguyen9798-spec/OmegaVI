# ---- dau rong va dau ho dung tu khoi: gop khoi, to mau theo vi tri
from mathutils import Matrix, noise
def khoi(ten,ds,mau,rough=.45,vx=.045,bump=None,metal=0):
    bm=bmesh.new()
    for c,r,rot in ds:
        bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1,matrix=Matrix.Translation(c)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*r,1)))
    me=bpy.data.meshes.new(ten); bm.to_mesh(me); bm.free(); o=add(ten,me,None)
    md=o.modifiers.new('r','REMESH'); md.mode='VOXEL'; md.voxel_size=vx
    sm=o.modifiers.new('s','SMOOTH'); sm.iterations=4; sm.factor=.6
    dg=bpy.context.evaluated_depsgraph_get(); me2=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me2
    at=me2.color_attributes.new('mau','FLOAT_COLOR','POINT')
    for i,v in enumerate(me2.vertices): at.data[i].color=(*mau(v.co),1)
    m,b,nt=mat('m'+ten,(1,1,1),metal,rough,Coat_Weight=.35,Coat_Roughness=.2); a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='mau'; nt.links.new(a.outputs['Color'],b.inputs['Base Color'])
    if bump:
        sc,st,dist=bump; tc=nt.nodes.new('ShaderNodeTexCoord'); vo=nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=sc; nt.links.new(tc.outputs['Object'],vo.inputs[0])
        bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=st; bu.inputs['Distance'].default_value=dist; bu.invert=True; nt.links.new(vo.outputs['Distance'],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    me2.materials.clear(); me2.materials.append(m); smooth(o); return o
def ong(ten,pts,rs,m,N=14):  # ong thuon theo duong cong Catmull-Rom
    P=[Vector(p) for p in pts]; P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; ds=[]; rr=[]
    for i in range(1,len(P)-2):
        for k in range(14):
            t=k/14; a,b,c,d=P[i-1],P[i],P[i+1],P[i+2]
            ds.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)); rr.append(rs[i-1]*(1-t)+rs[i]*t)
    ds.append(P[-2]); rr.append(rs[-1]); v=[]; f=[]
    for i,(p,r) in enumerate(zip(ds,rr)):
        tg=(ds[min(i+1,len(ds)-1)]-ds[max(i-1,0)]).normalized(); q=tg.to_track_quat('Z','Y')
        v+=[p+q@Vector((math.cos(j*2*math.pi/N)*r,math.sin(j*2*math.pi/N)*r,0)) for j in range(N)]
    for i in range(len(ds)-1):
        for j in range(N): f.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j))
    f+=[tuple(range(N))[::-1],tuple(range((len(ds)-1)*N,len(ds)*N))]
    me=bpy.data.meshes.new(ten); me.from_pydata(v,[],f); o=add(ten,me,m); smooth(o); return o
def tron(a,b,t): t=max(0,min(1,t)); return tuple(x+(y-x)*t for x,y in zip(a,b))
def dat(ds,loc,rz,k):
    bpy.context.view_layer.update(); M=Matrix.Translation(loc)@Euler((0,0,rz)).to_matrix().to_4x4()@Matrix.Diagonal((k,k,k,1))
    for o in ds: o.matrix_world=M@o.matrix_world
def den_(t,c,r=.4,**k): return mat(t,c,0,r,**k)[0]
def mat_(ten,ds,c,r,mong,mau_mat,tron_):  # mot con mat: long trang, trong mau, con nguoi, mi
    x,y,z=c
    ds.append(ball(r,c,den_('lt'+ten+str(x),(.95,.9,.75),.08,Coat_Weight=1),ten,seg=32))
    ds.append(ball(r*.62,(x,y-r*.62,z),mat('tm'+ten+str(x),mau_mat,0,.05,Coat_Weight=1,Emission_Color=(*mau_mat,1),Emission_Strength=.5)[0],ten,seg=32))
    ds.append(ball(r*.3,(x,y-r*1.14,z),den_('cn'+ten+str(x),(.004,.002,.002),.03,Coat_Weight=1),ten,sc=(1 if tron_ else .5,.5,1),seg=24))
    ds.append(ball(r*.1,(x-r*.25,y-r*1.3,z+r*.25),mat('sg'+ten+str(x),(1,1,1),0,.1,Emission_Color=(1,1,1,1),Emission_Strength=2)[0],ten,seg=12))
def vay_ca(ten,goc,dau,cuoi,mau1,mau2,m,cong=.12,N=14):  # vay lua: quat tu goc ra duong vien
    G=Vector(goc); D=[Vector(p) for p in dau]; v=[]; f=[]; M=28
    for i in range(M+1):
        t=i/M*(len(D)-1); k=min(int(t),len(D)-2); u=t-k; a,b,c,d=D[max(k-1,0)],D[k],D[k+1],D[min(k+2,len(D)-1)]
        e=.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3); e=G+(e-G)*(1-.07*abs(math.sin(i*math.pi/3.5)))
        for j in range(N+1): s_=j/N; p=G.lerp(e,s_); p.y+=math.sin(i*1.5)*cong*s_**1.5; v.append(p)
    for i in range(M):
        for j in range(N): q=i*(N+1)+j; f.append((q,q+1,q+N+2,q+N+1))
    me=bpy.data.meshes.new(ten); me.from_pydata(v,[],f); at=me.color_attributes.new('mau','FLOAT_COLOR','POINT')
    for q in range(len(v)): i,j=divmod(q,N+1); at.data[q].color=(*tron(mau1,mau2,(j/N)**1.4+(.35 if i%4==0 else 0)),1)
    o=add(ten,me,m); smooth(o); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.012; return o
