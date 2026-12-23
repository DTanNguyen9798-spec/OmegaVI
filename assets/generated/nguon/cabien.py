# Ca 3D lien than, 12 khung boi cho Me Luoi Day. python cabien.py 1 <thu muc ra> <loai> [so khung] [px]
import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'khoi.py')).read())
TEN=MODE; NF=int(sys.argv[4]) if len(sys.argv)>4 else 12
def cr(P,x):  # noi suy Catmull-Rom theo x: P=[(x,a,b,c)]
    i=0
    while i<len(P)-2 and x>P[i+1][0]: i+=1
    p0,p1,p2,p3=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]; t=(x-p1[0])/(p2[0]-p1[0])
    return [.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t**3) for k in (1,2,3)]
def da(ten,mau,rough=.28,metal=.15,vay=None,e=.05):
    m,b,nt=mat(ten,(1,1,1),metal,rough,Coat_Weight=.6,Coat_Roughness=.12); a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='mau'
    nt.links.new(a.outputs['Color'],b.inputs['Base Color']); nt.links.new(a.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=e
    if vay:
        tc=nt.nodes.new('ShaderNodeTexCoord'); vo=nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=vay; nt.links.new(tc.outputs['Object'],vo.inputs[0])
        bu=nt.nodes.new('ShaderNodeBump'); bu.invert=True; bu.inputs['Strength'].default_value=.6; bu.inputs['Distance'].default_value=.02; nt.links.new(vo.outputs['Distance'],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    return m
def luoi_(ten,v,f,cols,m):
    me=bpy.data.meshes.new(ten); me.from_pydata(v,[],f); at=me.color_attributes.new('mau','FLOAT_COLOR','POINT')
    for i,c in enumerate(cols): at.data[i].color=(*c,1)
    o=add(ten,me,m); smooth(o); return o
def than(P,mau,m,M=70,K=48):
    v=[];f=[];cols=[]; x0,x1=P[0][0],P[-1][0]
    for i in range(M+1):
        x=x0+(x1-x0)*i/M; top,bot,w=cr(P,x); c=(top+bot)/2; h=max(.003,(top-bot)/2); w=max(.003,w)
        for j in range(K):
            a=j*2*math.pi/K; y=w*math.cos(a); z=c+h*math.sin(a); v.append((x,y,z)); cols.append(mau(x,math.sin(a),y,z))
    for i in range(M):
        for j in range(K): f.append((i*K+j,i*K+(j+1)%K,(i+1)*K+(j+1)%K,(i+1)*K+j))
    f+=[tuple(range(K))[::-1],tuple(range(M*K,(M+1)*K))]
    return luoi_('than',v,f,cols,m)
def quat(goc,vien,c1,c2,m,N=12,day=.006,tia=True):  # vay: tu duong goc ra duong vien, co tia vay
    def duong(P,t):
        P=[Vector(p) for p in P]
        if len(P)==1: return P[0]
        t*=len(P)-1; k=min(int(t),len(P)-2); u=t-k; a,b,c,d=P[max(k-1,0)],P[k],P[k+1],P[min(k+2,len(P)-1)]
        return .5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3)
    M=36;v=[];f=[];cols=[]
    for i in range(M+1):
        t=i/M; a=duong(goc,t); b=duong(vien,t); r=1 if i%4 else .0
        for j in range(N+1):
            s=j/N; p=a.lerp(b,s*(1 if (not tia or i%4==0) else .965)); p.y+=(.008 if i%4==0 else -.004)*s if tia else 0; v.append(p)
            c=tron(c1,c2,s**1.6); cols.append(c if i%4 else tuple(q*.6 for q in c))
    for i in range(M):
        for j in range(N): q=i*(N+1)+j; f.append((q,q+1,q+N+2,q+N+1))
    o=luoi_('vay',v,f,cols,m); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=day; return o
def mat_(x,y,z,r,iris,du=False):
    for s in(-1,1):
        ball(r,(x,s*y,z),mat('lt',(.92,.9,.82),0,.08,Coat_Weight=1)[0],'mat',seg=32)
        ball(r*.82,(x+r*.12,s*(y+r*.52),z),mat('mm'+str(s),iris,0,.05,Coat_Weight=1,Emission_Color=(*iris,1),Emission_Strength=.5)[0],'mat',seg=32)
        ball(r*.5,(x+r*.2,s*(y+r*.95),z),mat('cn',(.002,.002,.003),0,.02,Coat_Weight=1)[0],'mat',seg=24,sc=(.6 if du else 1,.6,1))
        ball(r*.13,(x+r*.42,s*(y+r*1.16),z+r*.32),mat('sg',(1,1,1),0,.1,Emission_Color=(1,1,1,1),Emission_Strength=3)[0],'mat',seg=10)
def nhieu(x,y,z,k): return noise.noise(Vector((x*k,y*k,z*k)))
def ho_tro(c,v,lo,hi): return max(0,min(1,(v-lo)/(hi-lo)))
WH=(.85,.9,.95); DEN=(.006,.008,.014)
def thanh(lung,bung,soc=None):
    def f(x,s,y,z):
        c=tron(bung,lung,(s+.28)*1.6); n=nhieu(x,y,z,14); c=tuple(q*(1+.18*n) for q in c)
        return soc(x,s,y,z,c) if soc else c
    return f
def doi(fn):  # ve vay hai ben
    for s in(-1,1): fn(s)
def ca_com():
    B=(.008,.09,.3); than([(-.4,.015,-.015,.008),(-.28,.045,-.04,.022),(-.05,.085,-.08,.045),(.2,.09,-.08,.05),(.38,.055,-.052,.032),(.47,.01,-.012,.006)],thanh(B,(.75,.82,.88),lambda x,s,y,z,c:tron(c,(.1,.75,.9),1-abs(s-.18)*7)),da('d',None,.18,.55,60))
    v=da('v',None,.3,.1,e=.12); K=(.35,.6,.75); C=(.85,.95,1)
    quat([(-.38,0,.012),(-.38,0,-.012)],[(-.52,0,.11),(-.45,0,0),(-.52,0,-.11)],K,C,v)
    quat([(-.02,0,.075),(.14,0,.085)],[(-.08,0,.16),(.06,0,.14)],K,C,v); quat([(-.2,0,-.055),(-.04,0,-.07)],[(-.25,0,-.12),(-.12,0,-.11)],K,C,v)
    doi(lambda s:quat([(.2,s*.047,-.02),(.18,s*.045,-.045)],[(.06,s*.1,-.03),(.08,s*.08,-.09)],K,C,v)); mat_(.32,.032,.012,.028,(.6,.65,.7))
def ca_he():
    O=(.95,.17,.002)
    def soc(x,s,y,z,c):
        for x0,w,cong in((.2,.035,.3),(-.04,.045,-.35),(-.28,.028,.1)):
            d=abs(x-x0-cong*z*z*4+nhieu(x,y,z,9)*.012)
            if d<w: return WH
            if d<w+.022: return DEN
        return c
    than([(-.36,.055,-.055,.02),(-.25,.11,-.105,.045),(-.03,.215,-.19,.095),(.18,.205,-.175,.1),(.35,.12,-.12,.07),(.45,.03,-.055,.025)],thanh((.6,.07,.0),O,soc),da('d',None,.25,.1,34,.07))
    v=da('v',None,.3,.05,e=.12)
    quat([(-.34,0,.05),(-.34,0,-.05)],[(-.46,0,.16),(-.55,0,.08),(-.56,0,-.08),(-.46,0,-.16)],O,DEN,v)
    quat([(-.25,0,.1),(0,0,.2),(.2,0,.18)],[(-.34,0,.24),(-.12,0,.32),(0,0,.26),(.12,0,.31),(.22,0,.2)],O,DEN,v); quat([(-.25,0,-.1),(-.02,0,-.18)],[(-.3,0,-.25),(-.1,0,-.3),(.02,0,-.2)],O,DEN,v)
    doi(lambda s:quat([(.15,s*.095,.0),(.12,s*.095,-.08)],[(-.02,s*.2,.07),(-.07,s*.21,-.08),(.04,s*.17,-.17)],O,DEN,v)); mat_(.29,.07,.035,.048,(.9,.35,.0))
def ca_buom():
    Y=(1,.62,.006)
    def soc(x,s,y,z,c):
        if abs(x-.25+z*.18)<.035: return DEN
        if abs(x-.25+z*.18)<.06: return WH
        if x<-.2: c=tron(c,DEN,(-x-.2)*14) if abs(x+.27)<.045 else c
        if abs(math.sin((x*1.3+z)*34))>.93 and -.17<x<.17: c=tron(c,(.9,.25,0),.8)
        return c
    than([(-.3,.04,-.04,.014),(-.2,.14,-.14,.035),(-.02,.29,-.27,.062),(.17,.24,-.23,.062),(.3,.11,-.11,.042),(.4,.025,-.05,.02),(.47,-.005,-.035,.009)],thanh((.95,.45,.0),(1,.86,.35),soc),da('d',None,.25,.1,30,.07))
    v=da('v',None,.3,.05,e=.12)
    quat([(-.29,0,.038),(-.29,0,-.038)],[(-.43,0,.14),(-.45,0,0),(-.43,0,-.14)],Y,(1,.95,.7),v)
    quat([(-.22,0,.14),(-.03,0,.27),(.14,0,.23)],[(-.45,0,.24),(-.3,0,.46),(-.05,0,.4),(.14,0,.29)],Y,DEN,v); quat([(-.22,0,-.14),(-.03,0,-.25),(.12,0,-.21)],[(-.42,0,-.22),(-.26,0,-.4),(-.03,0,-.36),(.14,0,-.27)],Y,(.1,.04,.0),v)
    doi(lambda s:quat([(.1,s*.065,-.02),(.08,s*.065,-.09)],[(-.04,s*.16,.0),(-.07,s*.14,-.14)],Y,WH,v)); mat_(.255,.045,.045,.042,(.5,.2,.0))
def ca_noc():
    T=(.55,.3,.02)
    def mau(x,s,y,z):
        c=tron((.95,.85,.6),T,(s+.05)*2.4); 
        if s>-.1 and nhieu(x,y,z,11)>.16: c=(.09,.035,.004)
        return c
    P=[(-.34,.035,-.035,.018),(-.24,.1,-.11,.07),(-.05,.26,-.27,.23),(.17,.27,-.28,.24),(.33,.19,-.2,.17),(.43,.05,-.07,.04)]
    than(P,mau,da('d',None,.4,.05,40,.04))
    gai=mat('gai',(.95,.8,.45),.3,.3)[0]
    for i in range(130):
        x=R(-.2,.3); a=R(0,6.283); top,bot,w=cr(P,x); c=(top+bot)/2; p=Vector((x,w*math.cos(a),c+(top-bot)/2*math.sin(a)))
        if x>.22 and abs(a-1.57)>1.4: continue
        d=(p-Vector((.04,0,c))).normalized(); ong('gai',[p-d*.012,p+d*.03,p+d*.055],[.016,.008,.001],gai,8)
    v=da('v',None,.3,.05,e=.12); A=(.85,.5,.05)
    quat([(-.33,0,.025),(-.33,0,-.025)],[(-.49,0,.13),(-.5,0,0),(-.49,0,-.13)],T,A,v)
    quat([(-.2,0,.13),(-.08,0,.22)],[(-.32,0,.27),(-.15,0,.34)],T,A,v); quat([(-.2,0,-.14),(-.08,0,-.23)],[(-.3,0,-.27),(-.15,0,-.32)],T,A,v)
    doi(lambda s:quat([(.1,s*.23,.0),(.08,s*.23,-.09)],[(-.05,s*.36,.07),(-.08,s*.36,-.1)],T,A,v)); mat_(.27,.165,.09,.065,(.05,.5,.35))
    tor(.035,.017,(.44,0,-.02),mat('moi',(.5,.1,.04),0,.3,Coat_Weight=1)[0],(0,math.radians(90),0),'moi')
def ca_kiem():
    B=(.004,.03,.18)
    than([(-.36,.018,-.018,.012),(-.22,.05,-.048,.028),(0,.11,-.105,.065),(.18,.11,-.1,.062),(.27,.07,-.065,.042),(.32,.028,-.032,.02),(.4,.008,-.01,.008),(.62,.001,-.002,.001)],thanh(B,(.8,.86,.92),lambda x,s,y,z,c:tron(c,(.03,.5,.8),(.6-abs(s-.15)*4)*(1 if abs(math.sin(x*55))>.6 else .3)) if x<.2 else c),da('d',None,.16,.55,55))
    v=da('v',None,.25,.2,e=.1); L=(.02,.2,.62)
    quat([(-.35,0,.016),(-.35,0,-.016)],[(-.56,0,.24),(-.46,0,.08),(-.43,0,0),(-.46,0,-.08),(-.56,0,-.24)],B,L,v)
    quat([(-.12,0,.07),(.05,0,.105),(.2,0,.098)],[(-.2,0,.14),(-.08,0,.33),(.1,0,.34),(.22,0,.22)],L,B,v); quat([(-.2,0,-.045),(-.08,0,-.08)],[(-.28,0,-.14),(-.17,0,-.15)],B,L,v)
    doi(lambda s:quat([(.16,s*.06,-.04),(.1,s*.06,-.06)],[(-.03,s*.17,-.12),(-.08,s*.15,-.17)],B,L,v)); mat_(.245,.035,.022,.028,(.9,.6,.05))
def ca_map():
    G=(.85,.42,.01)
    than([(-.38,.022,-.022,.016),(-.25,.062,-.058,.038),(-.04,.145,-.125,.09),(.17,.15,-.14,.1),(.33,.1,-.115,.075),(.43,.048,-.075,.04),(.49,.012,-.035,.01)],thanh(G,(1,.86,.45),lambda x,s,y,z,c:(.35,.03,.0) if (.12<x<.23 and abs(math.sin((x+z*.3)*150))>.9 and -.5<s<.35) or abs(z-.045-.035*math.sin(x*22))<.012 and -.3<x<.1 else c),da('d',None,.22,.75,60,.09))
    v=da('v',None,.25,.6,e=.12); T=(1,.2,.004)
    quat([(-.37,0,.02),(-.37,0,-.02)],[(-.58,0,.27),(-.49,0,.09),(-.45,0,-.01),(-.47,0,-.06),(-.52,0,-.14)],G,T,v,day=.016,tia=False)
    quat([(-.06,0,.135),(.06,0,.15),(.13,0,.148)],[(-.1,0,.19),(-.06,0,.36),(.03,0,.27),(.14,0,.15)],G,T,v,day=.02,tia=False); quat([(-.26,0,.052),(-.18,0,.072)],[(-.3,0,.12),(-.21,0,.09)],G,T,v,day=.01,tia=False)
    doi(lambda s:quat([(.17,s*.085,-.075),(.04,s*.085,-.09)],[(.07,s*.2,-.16),(-.07,s*.27,-.3),(-.04,s*.19,-.19)],G,T,v,day=.014,tia=False))
    loi=mat('hong',(.09,.001,.003),0,.35)[0]; ball(.07,(.34,0,-.078),loi,'mieng',(1.55,1.02,.5))
    nanh=mat('nanh',(.98,.95,.85),0,.12,Coat_Weight=1)[0]
    for s in(-1,1):
        for i in range(8):
            t=i/8; x=.25+.2*t; y=s*(.082-.062*t*t); ong('rang',[(x,y,-.05-.012*t),(x+.004,y*1.02,-.082-.012*t)],[.012,.001],nanh,8); ong('rang',[(x-.01,y*.96,-.112+.01*t),(x-.006,y,-.084+.008*t)],[.01,.001],nanh,8)
        ong('may',[(.29,s*.062,.072),(.34,s*.068,.052),(.39,s*.05,.026)],[.016,.02,.008],mat('may',G,0,.4)[0],10)
    mat_(.34,.058,.028,.026,(1,.55,.0),True)
def ca_duoi():
    B=(.008,.05,.16); A=(.15,.7,.95)
    def mau(x,s,y,z):
        c=B if s>-.15 else (.7,.78,.85)
        if s>.3 and nhieu(x,y,z,15)>.3: c=A
        return c
    # canh: moi lat cat dai theo y
    M,N=48,60; v=[];f=[];cols=[]
    def vien(u):  # u: 0 giua than .. 1 dau canh
        dau=.26-.34*u**1.25; duoi=-.2+.12*math.sin(u*math.pi)*-.5+.12*u**2
        return dau,duoi
    for mat2 in(1,-1):
        base=len(v)
        for j in range(N+1):
            y=(j/N*2-1); u=abs(y); a,b=vien(u); b=min(b,a-.006)
            for i in range(M+1):
                t=i/M; x=b+(a-b)*t; th=.075*(1-u)**1.6*math.sin(math.pi*min(.98,max(.02,t)))**.7+.006
                z=mat2*th; v.append((x,y*.5,z)); cols.append(mau(x,mat2,y*.5,z))
        for j in range(N):
            for i in range(M): q=base+j*(M+1)+i; f.append((q,q+M+1,q+M+2,q+1) if mat2>0 else (q,q+1,q+M+2,q+M+1))
    luoi_('than',v,f,cols,da('d',None,.55,.05,45,.1))
    than([(-.2,.04,-.03,.05),(0,.1,-.05,.085),(.17,.085,-.05,.08),(.28,.03,-.03,.045)],mau,da('d2',None,.25,.25,45,.08),30,32)
    ong('duoi_roi',[(-.17,0,0),(-.3,0,.005),(-.45,0,.0),(-.66,0,.005)],[.026,.014,.008,.001],mat('r',B,.2,.3)[0],10)
    for s in(-1,1): ong('sung',[(.26,s*.055,.0),(.33,s*.075,.0),(.36,s*.05,-.01)],[.024,.015,.004],mat('sg2',B,.2,.3)[0],10)
    for s in(-1,1):
        ball(.028,(.21,s*.07,.06),mat('mm',(1,.75,.1),0,.05,Coat_Weight=1,Emission_Color=(1,.7,.1,1),Emission_Strength=1)[0],'mat',seg=20); ball(.015,(.222,s*.075,.083),mat('cn',(.002,0,0),0,.02)[0],'mat',seg=16)
def rua():
    vo,dv=(.09,.19,.02),(.55,.3,.03)
    m,b,nt=mat('mai',(1,1,1),.2,.22,Coat_Weight=.8); tc=nt.nodes.new('ShaderNodeTexCoord'); vr=nt.nodes.new('ShaderNodeTexVoronoi'); vr.feature='DISTANCE_TO_EDGE'; vr.inputs['Scale'].default_value=8; nt.links.new(tc.outputs['Object'],vr.inputs[0])
    rp=nt.nodes.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].position=.03; e[0].color=(.03,.015,0,1); e[1].position=.12; e[1].color=(*dv,1); e.new(.45).color=(*vo,1); nt.links.new(vr.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],b.inputs['Base Color'])
    bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Distance'].default_value=.05; nt.links.new(vr.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    ball(.27,(-.04,0,.02),m,'mai',(1.12,.92,.48),96); tor(.27,.022,(-.04,0,.0),mat('vv',(.35,.18,.02),.4,.25)[0],(0,0,0),'mai').scale=(1.12,.92,1)
    G=(.18,.36,.07); sk=da('s',None,.4,.05,26,.04)
    def mau(x,s,y,z): return tron((.85,.78,.4),tron(G,(.04,.1,.015),ho_tro(0,nhieu(x,y,z,18),-.05,.25)),(s+.5)*2)
    than([(.2,.04,-.05,.05),(.31,.07,-.055,.07),(.41,.075,-.05,.082),(.49,.04,-.03,.05),(.52,.01,-.015,.012)],mau,sk,30,32)
    mat_(.42,.07,.025,.028,(.35,.2,.0))
    for s in(-1,1):
        quat([(.2,s*.17,-.02),(.08,s*.21,-.02)],[(.3,s*.36,-.02),(.14,s*.56,-.04),(-.06,s*.57,-.05),(.0,s*.4,-.03),(.02,s*.26,-.02)],G,(.03,.08,.01),sk,day=.03,tia=False).name='chan_t'
        quat([(-.23,s*.15,-.02),(-.3,s*.08,-.02)],[(-.36,s*.28,-.03),(-.5,s*.26,-.04),(-.45,s*.11,-.03)],G,(.03,.08,.01),sk,day=.025,tia=False).name='chan_s'
    ong('duoi_r',[(-.33,0,0),(-.4,0,0),(-.44,0,0)],[.035,.018,.002],mat('dr',G,0,.4)[0],10)
def muc():
    H=(.75,.04,.28); L=(1,.5,.7)
    def mau(x,s,y,z):
        c=tron((1,.72,.8),H,(s+.3)*1.5)
        if s>-.2 and nhieu(x,y,z,22)>.2: c=(.35,.0,.18)
        return c
    than([(-.04,.075,-.075,.075),(.08,.1,-.1,.095),(.27,.085,-.085,.082),(.42,.042,-.042,.04),(.52,.004,-.004,.004)],mau,da('d',None,.2,.15,40,.12))
    than([(-.17,.05,-.05,.05),(-.11,.075,-.075,.075),(-.04,.062,-.062,.062),(.0,.04,-.04,.04)],mau,da('d2',None,.2,.15,40,.12),24,32)
    v=da('v',None,.25,.1,e=.18)
    for s in(-1,1): quat([(.25,s*.07,0),(.48,s*.015,0)],[(.2,s*.14,0),(.29,s*.24,0),(.5,s*.02,0)],H,L,v,day=.012,tia=False)
    tua=mat('tua',(.85,.12,.38),.15,.22,Coat_Weight=1,Emission_Color=(.8,.05,.3,1),Emission_Strength=.12)[0]
    for k in range(8):
        a=k*math.pi/4+.39; y,z=math.cos(a)*.035,math.sin(a)*.035; q=(-1)**k
        ong('tua',[(-.15,y,z),(-.27,y*2.4+.02*q,z*2.2),(-.38,y*2.2-.03*q,z*2+.02*q),(-.5,y*3,z*2.6-.01*q)],[.026,.019,.012,.002],tua,10)
    for s in(-1,1): ong('tua',[(-.15,s*.02,-.02),(-.33,s*.1,-.05),(-.5,s*.06,-.02),(-.66,s*.12,-.03)],[.016,.01,.008,.004],tua,10); ball(.022,(-.66,s*.12,-.03),tua,'tua',(2,.6,1),16)
    mat_(-.095,.062,.012,.04,(.9,.7,.1))
F={'com':(ca_com,30,1,.055,192),'he':(ca_he,28,1,.06,256),'buom':(ca_buom,26,1,.05,256),'noc':(ca_noc,26,1,.035,256),'kiem':(ca_kiem,30,1,.065,512),'map':(ca_map,30,1,.06,512),'duoi':(ca_duoi,72,2,.11,384),'rua':(rua,68,3,.1,384),'muc':(muc,42,4,.04,384)}
def chay(fn,goc,kieu,A,px,khung=None,rong=1.56,out=None,cao=None):
    fn(); bpy.context.view_layer.update()
    objs=[o for o in S.objects if o.type=='MESH']
    dg=bpy.context.evaluated_depsgraph_get(); goc_v=[]
    for o in objs:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); o.modifiers.clear(); o.data=me; o.matrix_world=__import__('mathutils').Matrix()
        co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); goc_v.append(co.reshape(-1,3).copy())
    cd.type='ORTHO'; cd.ortho_scale=rong; cd.dof.use_dof=False; cd.sensor_fit='AUTO'; e=math.radians(goc); cam.location=(0,-6*math.cos(e),6*math.sin(e)); cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler()
    area((-1,-2.5,3.2),(0,0,0),1.6,110,(1,.97,.9)); area((2.4,-1.6,.2),(0,0,0),1.2,22,(.6,.85,1)); area((-2.2,1.8,1.2),(0,0,0),1,90,(.2,.85,1)); area((1.6,1.4,-1.6),(0,0,0),1,45,(.1,.5,.9)); the_gioi((.09,.28,.45),.75)
    S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='8'; S.cycles.samples=24; S.cycles.max_bounces=4; S.render.resolution_x=S.render.resolution_y=px; S.view_settings.view_transform='Khronos PBR Neutral'
    for k in (khung or range(NF)):
        ph=k/NF*2*math.pi
        for o,c0 in zip(objs,goc_v):
            x,y,z=c0[:,0].copy(),c0[:,1].copy(),c0[:,2].copy()
            if kieu==1:  # quay duoi: bien do tang dan ve sau, song chay tu dau toi duoi
                a=A*np.clip((.35-x)/.85,0,1.2)**1.6+A*.1
                y+=a*np.sin(x*6.5+ph)
            elif kieu==2:  # vo canh
                u=np.clip(np.abs(y)/.5,0,1); z+=A*1.5*u**1.5*np.sin(ph-u*2.0+x*2); 
                duoi=np.clip((-.17-x)/.5,0,1); y+=A*.6*duoi*np.sin(ph+x*7)
            elif kieu==3:  # cheo chan
                if o.name.startswith('chan'):
                    d=np.clip(np.abs(y)-.14,0,1); bd=1 if o.name.startswith('chan_t') else -.6
                    x+=bd*d*.55*np.sin(ph); z+=d*A*3*np.cos(ph)*(1 if bd>0 else -1)
                else: z+=.008*np.sin(ph)
            else:  # muc co bop, tua uon
                t=np.clip((-.12-x)/.5,0,1); y+=A*1.6*t*np.sin(x*11+ph); z+=A*1.2*t*np.cos(x*11+ph)
                m_=np.clip((x+.02)/.2,0,1); q=1+.09*np.sin(ph)*m_; y*=q; z*=q
            o.data.vertices.foreach_set('co',np.stack([x,y,z],1).ravel()); o.data.update()
        S.render.filepath=f'{out or OUT}/{k:02d}.png'; bpy.ops.render.render(write_still=True)
import numpy as np
if TEN in F:
    fn,goc,kieu,A,px=F[TEN]; chay(fn,goc,kieu,A,int(sys.argv[5]) if len(sys.argv)>5 else px)
