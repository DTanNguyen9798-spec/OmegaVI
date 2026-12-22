import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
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
# ----- HO
CAM=(1,.27,.006); TRANG=(.92,.82,.66); DEN=(.012,.004,.002); DOM=(.55,.09,.002)
def mau_ho(p):
    x,y,z=p; ax=abs(x); n=noise.noise(Vector((x*3.1,y*3.1,z*3.1)))
    c=tron(CAM,DOM,(z-.15)*1.1)
    # vang trang: mom, cam, ma, may
    w=max(1-((ax/.62)**2+((z+.45)/.42)**2)if y<-.55 else 0, 1-(((ax-.32)/.27)**2+((z-.5)/.14)**2) if y<-.6 else 0, (ax-.72)*2.2 if z<-.12 else 0, (-.55-z)*3)
    c=tron(c,TRANG,w*4)
    soc=False
    a=math.atan2(z-.0,ax)
    if ax>.66-.1*n and -.65<z<.65 and abs(math.sin((z+n*.09)*9.5+ax*2.2))>.84: soc=True
    if z>.55 and y<.2 and ax<.6 and abs(math.sin((x+n*.05)*13))>.8 and z<1.05: soc=True   # soc tran
    if y<-.7 and ax<.34 and (abs(z-.78)<.045 or abs(z-.95)<.045): soc=True             # chu vuong
    if y<-.7 and ax<.05 and .7<z<1.02: soc=True
    if y>.1 and abs(math.sin(x*7+n*.6))>.82: soc=True
    return DEN if soc else c
def ho_dau():
    ds=[((0,0,.05),(1.08,.92,1.0),(0,0,0)),((0,-.3,.45),(.85,.62,.55),(0,0,0)),((0,-.25,-.55),(.62,.6,.42),(0,0,0))]
    for s in(-1,1):
        ds+=[((s*.72,-.15,-.28),(.62,.55,.56),(0,s*.3,0)),((s*.27,-.9,-.32),(.36,.34,.29),(0,0,0)),((s*.42,-.72,.42),(.36,.24,.17),(0,s*.28,0)),((s*.76,.02,.86),(.36,.18,.38),(0,s*.45,0))]
        for i in range(5): a=-.15-i*.19; ds.append(((s*(1.12-.04*i),.0+.02*i,a),(.34,.14,.1),(0,s*(.25+i*.22),0)))   # long ma
    ds+=[((0,-.95,-.03),(.2,.3,.4),(0,0,0)),((0,.55,-1.0),(.8,.6,.8),(0,0,0))]
    o=[khoi('ho',ds,mau_ho,.55,.04,(38,.18,.03))]
    for s in(-1,1):
        o.append(ball(.21,(s*.79,-.14,.9),den_('tai'+str(s),(.75,.2,.14),.6),'ho',sc=(1,.3,1.1)))
        mat_('ho',o,(s*.4,-.82,.19),.175,False,(1,.55,.01),True)
        o.append(ong('ho',[(s*.15,-.98,.3),(s*.4,-1.04,.42),(s*.68,-.86,.34)],[.035,.06,.02],den_('mi'+str(s),DEN,.3)))
        o.append(ong('ho',[(s*.2,-.99,.13),(s*.4,-1.0,.03),(s*.6,-.88,.14)],[.02,.035,.015],den_('md'+str(s),DEN,.3)))
        for i in range(3):
            o.append(ong('ho',[(s*.3,-1.2,-.3-i*.09),(s*.9,-1.28,-.28-i*.16),(s*1.55,-1.05,-.38-i*.27)],[.014,.01,.002],mat('rau',(1,.95,.85),0,.3,Emission_Color=(1,.95,.85,1),Emission_Strength=.35)[0],6))
            o.append(ball(.028,(s*(.16+.1*i),-1.235+.02*i,-.26-.04*(i%2)),den_('cham',DEN),'ho',seg=8))
        o.append(ong('ho',[(s*.24,-1.08,-.5),(s*.25,-1.13,-.7),(s*.2,-1.08,-.88)],[.075,.045,.004],den_('nanh',(.95,.9,.75),.15,Coat_Weight=1),12))
        o.append(ong('ho',[(s*.17,-.96,-.82),(s*.17,-1.01,-.68),(s*.15,-.98,-.56)],[.05,.03,.003],den_('nanh2',(.95,.9,.75),.15,Coat_Weight=1),10))
    o.append(ball(.36,(0,-.82,-.68),den_('hong',(.16,.004,.004),.3),'ho',sc=(1,.6,.62)))
    o.append(ball(.19,(0,-1.03,-.78),den_('luoi',(.75,.05,.07),.25,Coat_Weight=.6),'ho',sc=(1.1,.8,.45)))
    o.append(khoi('ho',[((0,-.78,-.98),(.38,.34,.16),(0,0,0))],lambda p:TRANG,.55,.04))
    o.append(khoi('ho',[((0,-1.18,-.06),(.2,.12,.085),(0,0,0)),((0,-1.19,-.14),(.1,.1,.11),(0,0,0))],lambda p:(.32,.03,.025),.18,.02))
    return o
# ----- RONG
DO=(.004,.5,.36); DOD=(.001,.11,.14); VANG=(1,.55,.07)
def mau_rong(p):
    x,y,z=p; n=noise.noise(Vector((x*2.6,y*2.6,z*2.6))); c=tron(DOD,DO,.6+n+z*.5)
    if z<-.3 and y<-.7: c=tron(c,VANG,(-z-.3)*5)
    return c
def rong_dau():
    ds=[((0,.1,.15),(.82,.82,.78),(0,0,0)),((0,-.55,.0),(.56,.72,.42),(0,0,0)),((0,-1.12,-.02),(.5,.34,.33),(0,0,0))]
    for s in(-1,1): ds+=[((s*.45,-.42,.55),(.34,.36,.2),(0,s*-.3,0)),((s*.26,-1.3,.2),(.19,.19,.17),(0,0,0)),((s*.55,-.1,-.2),(.4,.55,.34),(0,0,0))]
    o=[khoi('rong',ds,mau_rong,.28,.032,(13,.7,.07),.35)]
    o.append(khoi('rong',[((0,-.5,-.78),(.46,.72,.17),(.22,0,0)),((0,.0,-.62),(.55,.45,.3),(0,0,0)),((0,-1.02,-.9),(.26,.24,.15),(0,0,0))],lambda p:tron(DOD,DO,.5+p[2]),.28,.03,(13,.7,.07),.35))
    o.append(ball(.42,(0,-.55,-.52),den_('hong_r',(.12,.002,.004),.35),'rong',sc=(1,1.35,.5)))
    o.append(ong('rong',[(0,-.4,-.6),(0,-.95,-.62),(0,-1.25,-.52),(0,-1.45,-.34)],[.16,.14,.09,.02],den_('luoi_r',(.9,.04,.08),.22,Coat_Weight=.8)))
    nanh=den_('nanh_r',(.98,.93,.76),.12,Coat_Weight=1)
    for s in(-1,1):
        o.append(ball(.07,(s*.28,-1.47,.22),den_('lomui',(.02,0,0),.5),'rong',seg=16))
        mat_('rong',o,(s*.42,-.68,.34),.2,False,(1,.75,.0),False)
        o.append(ong('rong',[(s*.1,-.93,.46),(s*.48,-.86,.66),(s*.88,-.5,.7),(s*1.25,-.1,.98)],[.07,.14,.09,.008],gold))  # may lua
        o.append(ong('rong',[(s*.38,.15,.72),(s*.62,.45,1.3),(s*.95,.75,1.62),(s*1.45,.85,1.72)],[.17,.12,.07,.008],gold))  # sung
        o.append(ong('rong',[(s*.64,.48,1.32),(s*.6,.35,1.72),(s*.7,.3,2.05)],[.075,.045,.006],gold))
        o.append(ong('rong',[(s*.3,-1.38,.05),(s*.95,-1.45,.15),(s*1.45,-1.05,-.3),(s*1.5,-.9,-.95),(s*1.9,-.8,-1.1)],[.065,.05,.035,.022,.004],gold,8))  # rau rong
        for x_,h in((.36,.3),(.17,.18)): o.append(ong('rong',[(s*x_,-1.3,-.2),(s*x_*1.04,-1.36,-.2-h*.6),(s*x_,-1.33,-.2-h)],[.065,.04,.003],nanh,10))
        o.append(ong('rong',[(s*.28,-1.1,-.86),(s*.3,-1.16,-.68),(s*.28,-1.14,-.52)],[.055,.032,.003],nanh,10))
        for i,(z_,L) in enumerate(((.55,.95),(.2,1.15),(-.15,1.05),(-.48,.8))):  # bom lua
            o.append(ong('rong',[(s*.6,.15,z_),(s*(.6+L*.6),.35,z_+.08-.05*i),(s*(.7+L),.5,z_+.45-.1*i)],[.2,.12,.004],mat(f'bom{i}{s}',(1,.3+.1*(i%2),.01),.6,.25,Emission_Color=(1,.25,.0,1),Emission_Strength=.25)[0],8))
        o.append(ong('rong',[(s*.12,-.72,-.98),(s*.2,-.55,-1.4),(s*.05,-.35,-1.75)],[.09,.06,.004],gold,8))  # rau cam
    for i in range(5):  # vay lung
        y_=-.35+i*.26; o.append(ong('rong',[(0,y_,.85-.06*i*i*.4),(0,y_+.22,1.22-.05*i),(0,y_+.5,1.34-.14*i)],[.13,.08,.004],gold,8))
    o.append(ball(.13,(0,-.62,.66),mat('ngoc',(.05,.9,.75),0,0,Transmission_Weight=1,IOR=1.7,Emission_Color=(.05,.9,.75,1),Emission_Strength=1.2)[0],'rong'))
    # than uon
    than=[(0,.3,-.35),(-.25,.7,-1.05),(-1.0,.9,-1.25),(-1.45,1.1,-.45),(-1.05,1.35,.45),(-1.3,1.6,1.15)]
    t=ong('rong',than,[.62,.56,.46,.36,.24,.04],None,40); m,b,nt=mat('than',DO,.5,.25,Coat_Weight=.4); tc=nt.nodes.new('ShaderNodeTexCoord'); vo=nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=8; nt.links.new(tc.outputs['Object'],vo.inputs[0]); bu=nt.nodes.new('ShaderNodeBump'); bu.invert=True; bu.inputs['Distance'].default_value=.12; nt.links.new(vo.outputs['Distance'],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal']); t.data.materials.append(m); o.append(t)
    return o
dat(rong_dau(),(-1.5,-.5,2.45),.42,1.02); dat(ho_dau(),(1.55,-.5,2.3),-.34,1.1)
for x in(-1.55,1.55): lathe([(0,0),(1.2,0),(1.25,.18),(.95,.42),(.85,.62),(1.0,.8),(0,.8)],gold,(x,-.1,0),name='nenvat')
san((.05,.006,.006),(1,.5,.12)); dia(2.9,3.0,2.6,(.12,.012,.01)); tia(36,3.8,3.0); cm=coinmesh(); [dongtien(cm,s,100,3.2) for s in(-1,1)]; bay([cm],sc=1.1)
# lua hai ben
for s,c in((-1,(1,.06,.02)),(1,(1,.42,.02))):
    m=mat('lua'+str(s),c,0,.4,Emission_Color=(*c,1),Emission_Strength=3)[0]
    for i in range(16): h=R(.7,2.2); bpy.ops.mesh.primitive_cone_add(vertices=16,radius1=R(.12,.3),depth=h,location=(s*R(2.6,4.2),R(1.2,2.2),h/2+R(0,.5)),rotation=(R(-.15,.15),R(-.2,.2),0)); last(m)
bpy.ops.mesh.primitive_cylinder_add(radius=.012,depth=.01,location=(0,0,-9)); last(gold)
tialua("tia",110,(0,.9,1.6),(1,.45,.08)); tuong((.32,.035,.012),.5); den((.02,.9,.8),(1,.5,.08),wall=(1,.12,.03)); the_gioi((.07,.018,.012),.6); render(['rong','ho'],['bay','tia'])
