import os; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'quayhinh.py')).read())
# ----- Tho keo Ong Vang -----
VG=(1,.64,.02); SOC=(.055,.022,.018); KEM=(1,.90,.72)
def dau_ong(vui=False):
    def mau(p):
        x,y,z=p; return tron((1,.90,.70),VG,(math.hypot(x/.74,(z+.12)/.58)-.92)/.16) if y<-.1 else VG
    o=khoi('do',[((0,0,0),(1.0,.86,.92),(0,0,0)),((.45,-.25,-.25),(.48,.50,.42),(0,0,0)),((-.45,-.25,-.25),(.48,.50,.42),(0,0,0))],mau,.5,.035); long_(o,2600,.022)
    for s in(-1,1):
        mat_to((s*.36,-.68,.10),.30,(.10,.45,.10),(-s*.10,.0),.86,men('mio',(.95,.55,.10),.3)); [ong('mio',[(s*(.44+.09*i),-.82+.05*i,.34),(s*(.52+.13*i),-.93+.04*i,.46-.03*i)],[.022,.004],den_('mio2',(.02,.01,.01),.3),8) for i in range(3)]
        ball(.15,(s*.66,-.72,-.22),den_('mahong',(1,.32,.30),.5),sc=(1,.35,.7)); ong('rau',[(s*.26,-.1,.80),(s*.36,-.15,1.15),(s*.58,-.25,1.36)],[.04,.034,.03],men('raud',SOC,.25),10); ball(.13,(s*.60,-.26,1.40),men('raub',(1,.10,.32),.1))
        ong('mayo',[(s*.22,-.88,.50),(s*.40,-.86,.56),(s*.58,-.76,.50)],[.018,.034,.01],den_('mayo',(.10,.04,.02),.4),10)
    ball(.075,(0,-.93,-.10),men('muio',(1,.42,.20),.2),sc=(1.2,.8,.9))
    if vui: ball(.24,(0,-.84,-.37),den_('mgo',(.10,.004,.012),.45),sc=(1.15,.36,.80)); ball(.14,(0,-.895,-.45),men('lgo',(1,.22,.28),.3),sc=(1.15,.36,.55))
    else: ong('cgo',[(-.24,-.84,-.28),(-.12,-.91,-.37),(0,-.92,-.40),(.12,-.91,-.37),(.24,-.84,-.28)],[.012,.026,.03,.026,.012],den_('cgo',(.16,.02,.02),.4))
    def mu():  # mu dau bep hong soc
        t=men('mut',(1,.95,.96),.35); h=men('muh',(1,.16,.40),.25); khoi('mub',[((.34*math.cos(a),.34*math.sin(a),.46),(.30,.30,.30),(0,0,0)) for a in[i*1.047 for i in range(6)]]+[((0,0,.55),(.36,.36,.32),(0,0,0))],lambda p:(1,.95,.96),.4,.035); lathe([(.40,.0),(.44,.02),(.44,.30),(.40,.32)],h); [hop((.09,.03,.27),(.445*math.sin(a),-.445*math.cos(a),.16),t,(0,0,a),b=.01) for a in(-1.2,-.6,0,.6,1.2)]; ball(.13,(0,-.44,.17),men('nutd',(1,.65,.05),.1),sc=(1,.5,1)).name='nut'
    nhom(mu,(0,.0,.72),(-.10,.12,0),1.05)
def canh_ong(xoe):
    m=mat('canho',(.75,.93,1),0,.05,Transmission_Weight=.55,IOR=1.2,Coat_Weight=1,Alpha=.62,Emission_Color=(.55,.85,1,1),Emission_Strength=.45)[0]; g=vang_('ganh')
    for s in(-1,1):
        for a,L,W in((62,1.55,.62),(12,1.10,.46)):
            a=math.radians(a+(14 if xoe else -4)); u=Vector((s*math.cos(a),0,math.sin(a))); G=Vector((s*.40,.55,1.50)); w=Vector((-s*math.sin(a),0,math.cos(a))); P=[G+u*L*(.5-.5*math.cos(t))+w*W*.62*math.sin(t)*(1+.25*math.cos(t+2.6)) for t in[i*2*math.pi/40 for i in range(40)]]
            me=bpy.data.meshes.new('cnh'); me.from_pydata([tuple(q) for q in P],[],[tuple(range(40))]); o=add('cnh',me,m); o.modifiers.new('s','SOLIDIFY').thickness=.03; ong('vienc',[tuple(q) for q in P[::4]]+[tuple(P[0])],[.022]*11,g,8); [ong('ganc',[G+u*.1,G+u*L*.45+w*W*k*.5,G+u*L*.8+w*W*k],[.014,.010,.004],g,6) for k in(-.3,0,.3)]
def than_ong(gio):
    A=[(.60,-.10,1.52,.17),(.82,-.22,1.40,.155),(.96,-.40,1.32,.15)]; B=[(.60,-.05,1.60,.17),(.86,-.12,1.78,.155),(1.04,-.20,2.02,.15),(1.16,-.28,2.26,.15)]
    def mau(p):
        x,y,z=p
        if abs(x)>.66 and z>1.2: return VG
        return SOC if int((z+.08)*3.1)%2 else VG
    o=khoi('to',[((0,0,1.05),(.74,.64,.72),(0,0,0)),((0,.02,.62),(.70,.62,.55),(0,0,0)),((0,.10,.30),(.42,.40,.34),(0,0,0))]+[((-x,y,z),(r,)*3,(0,0,0)) for x,y,z,r in A]+[((x,y,z),(r,)*3,(0,0,0)) for x,y,z,r in(B if gio else A)],mau,.5,.04); long_(o,2600,.05); ong('ngoi',[(0,.2,.12),(0,.25,-.12)],[.12,.005],men('ngoi',SOC,.2),12)
    t=men('tapde',(1,.94,.96),.4); h=men('tapdeh',(1,.14,.38),.3)   # tap de
    khoi('tapde',[((0,-.10,.78),(.60,.62,.46),(0,0,0)),((0,-.12,1.14),(.44,.58,.30),(0,0,0))],lambda p:(1,.94,.96) if abs(math.sin(p[0]*9))>.42 else (1,.45,.62),.5,.035)
    q=tor(.66,.055,(0,-.02,1.02),h,(0,0,0)); q.scale=(1.05,1.03,1); hop((.40,.08,.26),(0,-.76,.70),h,b=.06); day_([(.09*(16*math.sin(a)**3)/10,.09*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/10) for a in[i*math.pi/20 for i in range(40)]],men('timt',(1,.92,.6),.2),.05,.015,(0,-.82,.71))
    no=men('no',(1,.10,.32),.25); [ball(.19,(s*.20,-.62,1.66),no,sc=(1.15,.5,.8)) for s in(-1,1)]; ball(.10,(0,-.70,1.66),vang_('nov'))
    for s in(-1,1): ong('chano',[(s*.26,-.05,.28),(s*.34,-.18,.0),(s*.32,-.24,-.18)],[.11,.09,.09],men('chano',SOC,.3)); ball(.17,(s*.32,-.32,-.22),men('giay',(1,.12,.34),.12),sc=(1,1.4,.75)); ball(.15,(-s*1.04 if s==1 else (1.22 if gio else 1.04),-.54 if (s==1 or not gio) else -.32,1.30 if (s==1 or not gio) else 2.42),men('gang',(1,.95,.96),.35))
def keo_mut(r=.5):
    n=150; v=[]
    ball(r,(0,.02,0),men('kmn',(1,.94,.94),.08),sc=(1,.26,1),seg=64)
    for k,c in enumerate(((1,.06,.22),(1,.62,.04),(.15,.75,.95))): p=[(r*.94*(i/14)*math.cos(i*.52+k*2.09),-.24*r*math.sqrt(max(0,1-(.90*i/14)**2))-.012,r*.94*(i/14)*math.sin(i*.52+k*2.09)) for i in range(15)]; ong('xoan',p,[r*.05+r*.05*i/14 for i in range(15)],men('xo'+str(k),c,.06),12)
    tor(r*.98,r*.07,(0,.02,0),men('kmv',(1,.94,.94),.08)); ong('que',[(0,.03,-r*.9),(0,.03,-r*3.0)],[.055,.055],men('quek',(1,.96,.92),.3),12)
@hinh('nv1','nv')
def _(): canh_ong(False); than_ong(False); nhom(lambda:dau_ong(False),(0,-.08,2.42),(0,0,-.08),1.0); nhom(lambda:keo_mut(.52),(1.14,-.72,2.02),(0,.18,-.1),.86)
@hinh('nv2','nv')
def _(): canh_ong(True); than_ong(True); nhom(lambda:dau_ong(True),(0,-.08,2.42),(0,-.08,.10),1.0); nhom(lambda:keo_mut(.52),(1.42,-.42,3.35),(0,.22,-.1),.86)
# ----- Bieu tuong -----
def duong_hat(n,f,m=None):
    m=m or mat('duong',(1,1,1),0,.15,Coat_Weight=1,Emission_Color=(1,1,1,1),Emission_Strength=.35)[0]
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,-90)); me=last(m,'dh',False).data
    for _ in range(n): add('dh',me,None,f(),(R(0,3),R(0,3),R(0,3)),R(.018,.036))
@hinh('schanh')
def _():   # keo goi giay vang, hai dau xoan
    def f():
        m=thach('ch',(1,.72,.01),.35); g=mat('giayb',(1,.86,.18),.25,.16,Coat_Weight=1,Emission_Color=(1,.75,.05,1),Emission_Strength=.2)[0]; o=ball(.66,(0,0,0),g,sc=(1.12,.80,.90),seg=64)
        w=men('socc',(1,.99,.90),.12); [ong('soc',[(x*.55+.10,-.10,.56),(x*.9+.06,-.50,.30),(x-.02,-.60,-.02),(x*.9-.10,-.48,-.32),(x*.55-.14,-.10,-.55)],[.02,.06,.075,.06,.02],w,12) for x in(-.36,.02,.40)]
        for s in(-1,1):
            tor(.13,.06,(s*.74,0,0),men('dayb',(.20,.70,.10),.15),(0,math.pi/2,0)); n=36; v=[(s*.74,0,0)]; fa=[]
            for i in range(n+1): a=i*2*math.pi/n; k=1+.16*math.sin(a*6); v.append((s*(1.20+.05*math.cos(a*6)),.26*math.sin(a)*k,.50*math.cos(a)*k))
            fa=[(0,i+1,i+2) for i in range(n)]; me=bpy.data.meshes.new('xoe'); me.from_pydata(v,[],fa); q=add('xoe',me,g); q.modifiers.new('s','SOLIDIFY').thickness=.03; smooth(q)
    nhom(f,(0,0,0),(0,-.42,.0),.98)
@hinh('snho')
def _():
    def f():
        m=thach('nh',(.40,.03,.88),.40); m2=thach('nh2',(.55,.08,.98),.42); H=[(.40,-.60),(.40,-.20),(.40,.20),(.40,.60),(.06,-.40),(.06,0),(.06,.40),(-.28,-.20),(-.28,.20),(-.62,0)]
        for i,(z,x) in enumerate(H): ball(.265,(x*1.08,-.06*(i%3),z),m if i%2 else m2)
        for z,x in((.22,-.4),(.22,0),(.22,.4),(-.12,-.2),(-.12,.2),(-.46,0)): ball(.25,(x*1.08,-.26,z-.02),m2 if x else m)
        ong('cn',[(0,0,.55),(.02,0,.80),(.14,0,1.05)],[.055,.05,.06],men('cn',(.35,.20,.05),.3)); l=mau_m('lan',.2,0,.15); canh_(.66,.27,l,(.03,.40,.05),(.25,.80,.12),.3,.8,(.02,-.05,.68),(.2,1.15,0)); canh_(.62,.25,l,(.03,.40,.05),(.25,.80,.12),.3,.8,(0,-.05,.68),(.2,-1.2,0))
    nhom(f,(0,0,-.06),(0,.08,0),1.10)
@hinh('sdau')
def _():
    def f():
        m=thach('da',(.95,.02,.06),.35); o=ball(1,(0,0,0),m,seg=72)
        for v in o.data.vertices: z=v.co.z; k=.80*(1-.42*max(0,-z)**1.3)*(1-.12*max(0,z)**3); v.co.x*=k; v.co.y*=k*.80; v.co.z=z*.92-.10
        h=men('hd',(1,.80,.20),.2); 
        for r in range(6):
            for i in range(9): a=-math.pi*.92+(i+.5*(r%2))*math.pi/9*1.0; z=.56-.26*r; zz=(z+.10)/.92; q=math.sqrt(max(0,1-zz*zz)); k=.80*(1-.42*max(0,-zz)**1.3)*(1-.12*max(0,zz)**3); a=-math.pi+(i+.5*(r%2))*math.pi/8; ball(.042,(q*k*1.0*math.cos(a),q*k*.80*math.sin(a)-.005,z),h,sc=(.75,.6,1.35),seg=12)
        l=mau_m('lad',.22,0,.15); [canh_(.62,.18,l,(.03,.42,.06),(.28,.85,.14),.3,.9,(0,0,.74),(.0,1.35,a),cong=-.35) for a in[i*math.pi/4 for i in range(8)]]; ong('cd',[(0,0,.72),(.03,0,.95),(.14,-.02,1.10)],[.06,.05,.06],men('cd',(.30,.65,.12),.2))
    nhom(f,(0,0,-.03),(.10,.16,0),1.08)
@hinh('scam')
def _():
    def f():
        v=men('vo',(1,.30,.01),.10); tr=men('trg',(1,.90,.66),.25); th=thach('mui',(1,.36,.01),.55); o=lathe([(0,.24),(.92,.24),(1.02,.16),(1.05,0),(1.02,-.16),(.92,-.24),(0,-.24)],v,(0,0,0),(math.pi/2,0,0)); lathe([(0,.27),(.86,.27),(.92,.24)],tr,(0,0,0),(math.pi/2,0,0))
        for i in range(8):
            a=i*math.pi/4+.39; pts=[]; 
            for r,da in((.14,0),(.52,-.33),(.76,-.315),(.80,-.16),(.81,0),(.80,.16),(.76,.315),(.52,.33)): pts.append((r*math.cos(a+da),r*math.sin(a+da)))
            day_(pts,th,.14,.05,(0,-.28,0))
        duong_hat(170,lambda:(lambda a:(1.0*math.cos(a),R(-.22,.0),1.0*math.sin(a)))(R(0,6.28)))
        ball(.10,(-.30,-.38,.34),sang('lap',(1,1,.9),1.2),sc=(1.6,.2,.6)).rotation_euler=(0,-.7,0)
    nhom(f,(0,0,0),(.04,0,.30),1.02)
@hinh('sdua')
def _():
    def f():
        m=thach('du',(1,.60,.01),.30); m2=thach('du2',(1,.42,.005),.30); ball(1,(0,0,-.32),m2,sc=(.62,.54,.76))
        for r in range(8):
            z=-1.0+r*.195; q=math.sqrt(max(.02,1-((z+.32)/.80)**2))
            for i in range(10): a=(i+.5*(r%2))*2*math.pi/10; p=(.62*q*math.cos(a),.54*q*math.sin(a),z); o=ball(.155*(.55+.45*q),p,m if (i+r)%2 else m2,sc=(1,1,.92),seg=20); [ball(.028,(p[0]*1.22,p[1]*1.26,z),men('mat',(.55,.20,.02),.3),seg=8)]
        l=mau_m('ladu',.2,0,.15); 
        for t,(n,L,x) in enumerate(((7,.66,1.05),(6,.80,.65),(5,.92,.30))): [canh_(L*.88,.14,l,(.02,.38,.10),(.30,.88,.20),.4,1.0,(.06*math.cos(a),.06*math.sin(a),.34),(0,x,a),cong=.45) for a in[i*2*math.pi/n+t*.4 for i in range(n)]]
    nhom(f,(0,0,.02),(.06,.12,0),1.03)
@hinh('stao')
def _():
    def f():
        m=mat('tao',(.72,.0,.015),0,.05,Coat_Weight=1,Coat_Roughness=.01,Subsurface_Weight=.2,Emission_Color=(.8,0,.02,1),Emission_Strength=.22)[0]; o=ball(1,(0,0,0),m,seg=72)
        for v in o.data.vertices: x,y,z=v.co; r=math.hypot(x,y); v.co.z=z*.86-.30*math.exp(-(r/.26)**2)*(z>0)+.16*math.exp(-(r/.25)**2)*(z<0); k=.92*(1-.10*max(0,-z)); v.co.x*=k; v.co.y*=k
        khoi('car',[((0,0,.40),(.56,.54,.26),(0,0,0))]+[((.62*math.cos(a),.60*math.sin(a),.30-d*.5),(.15,.13,.20+d*.5),(0,0,0)) for a,d in((-2.7,.18),(-2.1,.42),(-1.5,.22),(-.9,.52),(-.35,.20),(.4,.3),(1.2,.3),(2.0,.3),(2.7,.2))],lambda p:(.95,.40,.03),.08,.028).data.materials[0]=thach('cara',(1,.36,.02),.28)
        vien_keo(((-.42,.42),(-.52,-.30),(.52,.62)),26,(.030,.050)); g=go((.92,.68,.36),'que'); ong('que',[(0,0,.35),(.03,0,.85),(.05,0,1.40)],[.085,.085,.085],g,14)
    nhom(f,(0,0,-.22),(.10,.14,0),.96)
@hinh('stim')
def _():
    def f():
        P=[(.066*16*math.sin(a)**3,.066*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))+.12) for a in[i*2*math.pi/90 for i in range(90)]]
        o=day_(P,thach('tim',(1,.03,.26),.50,.5),.62,.24,s=8); day_([(x*.70,z*.70+.01) for x,z in P],thach('tim2',(1,.22,.42),.75),.10,.05,(0,-.31,0)); duong_hat(120,lambda:(lambda q:(q[0]*.93,R(-.28,.0),q[1]*.93))(random.choice(P))); ong('lapt',[(-.74,-.36,.30),(-.70,-.38,.56),(-.46,-.38,.70)],[.03,.06,.02],sang('lapt',(1,.9,.95),1.4),10)
        vang=vang_('vtim'); ong('dait',[(-.98,-.14,-.02),(-.4,-.44,-.12),(.3,-.44,.02),(.98,-.10,.22)],[.055]*4,vang,12) if False else None
    nhom(f,(0,0,.0),(.03,0,.22),1.02)
@hinh('ssao',s=2.62)
def _():
    def f():
        P=sao_(5,1.12,.66); day_(P,vang_('sk',(1,.62,.06),.12,.35),.34,.13,(0,.02,0),s=6); day_([(x*.80,z*.80) for x,z in P],thach('sk2',(1,.80,.10),.65),.16,.07,(0,-.17,0),s=6); [ball(.10,(1.10*math.cos(math.pi/2+i*1.2566),-.05,1.10*math.sin(math.pi/2+i*1.2566)),men('nsk'+str(i),((1,.1,.3),(.1,.6,1),(.2,.8,.2),(.8,.2,1),(1,.35,.02))[i],.06)) for i in range(5)]; duong_hat(60,lambda:(lambda q:(q[0]*R(.86,.98),-.16,q[1]*R(.86,.98)))(random.choice(P)))
    nhom(f,(0,0,-.06),(0,0,.12),1.02)
# ----- Lop o sanh -----
@hinh('lo','lop')
def _():
    def lo(mau,seed):
        random.seed(seed); lathe([(0,0),(.60,0),(.66,.06),(.68,.9),(.60,1.16),(.44,1.26)],mat('kl',(.92,.97,1),0,.02,Transmission_Weight=.9,IOR=1.1,Alpha=.30,Coat_Weight=1)[0]); lathe([(0,1.54),(.10,1.52),(.14,1.44),(.10,1.38),(.40,1.34),(.52,1.28),(.52,1.18),(0,1.18)],men('nap',mau,.12)); ms=[thach('kk'+str(i),c,.4) for i,c in enumerate(((1,.05,.2),(1,.62,.02),(.2,.75,.12),(.2,.5,1),(.65,.12,.95)))]
        [ball(.135,(r*math.cos(a),r*math.sin(a),R(.14,.98)),random.choice(ms),seg=20) for r,a in[(.50*R(.2,1)**.5,R(0,6.28)) for _ in range(75)]]
    nhom(lambda:lo((1,.12,.36),1),(-1.85,-.7,-.18),(0,0,0),.92); nhom(lambda:lo((.10,.55,.95),2),(1.95,-.7,-.18),(0,0,0),.80)
def lap(ten,loc,rot,k): t=sau(HINH[ten][0]); dat_([o for o in t if o.type!='LIGHT'],loc,rot,k)
@hinh('keo1','lop')
def _(): lap('schanh',(-1.80,-.9,3.25),(0,.3,0),.46); lap('stim',(1.95,-.9,1.95),(0,.25,0),.42)
@hinh('keo2','lop')
def _(): lap('sdau',(-1.95,-.9,1.85),(0,-.3,0),.44); lap('scam',(1.05,.8,3.95),(0,0,0),.40)
@hinh('bui','lop')
def _(): dom_(60,(1,.80,.90),((-2.6,2.6),(-2,1),(-.3,4.4)),(.012,.034),8); dom_(40,(1,.85,.35),((-2.6,2.6),(-2,1),(-.3,4.4)),(.012,.034),9)
# ----- Canh nen: xuong keo -----
@hinh('nen','nen')
def _():
    troi([(1,.34,.52),(.86,.16,.50),(.42,.08,.48)],(.20,.04,.36),z0=-1,z1=13,y=20,k=.8); m,b,nt=mat('sank',(1,.55,.70),0,.10,Coat_Weight=1); ck=nt.nodes.new('ShaderNodeTexChecker'); ck.inputs[1].default_value=(1,.80,.86,1); ck.inputs[2].default_value=(.90,.14,.36,1); ck.inputs[3].default_value=44; tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['UV'],ck.inputs[0]); nt.links.new(ck.outputs[0],b.inputs['Base Color']); bpy.ops.mesh.primitive_plane_add(size=50,location=(0,10,-.25)); last(m,'san',False)
    kinh=mat('okinh',(.85,.95,1),0,.02,Transmission_Weight=.85,IOR=1.1,Alpha=.32,Coat_Weight=1)[0]; v=vang_('dong'); h=men('hongd',(1,.10,.34),.12); x=men('xanhd',(.05,.60,.80),.12); t=men('trgd',(1,.94,.96),.15)
    keo=[thach('kn'+str(i),c,.6) for i,c in enumerate(((1,.05,.2),(1,.62,.02),(.2,.80,.12),(.2,.5,1),(.65,.12,.95)))]; bi=ball(1,(0,0,-90),keo[0],seg=16).data; ds=[]
    for k in keo: q=bi.copy(); q.materials.clear(); q.materials.append(k); ds.append(q)
    def ongk(pts,r,n=70):
        ong('okk',pts,[r]*len(pts),kinh,24); P=[Vector(p) for p in pts]
        for _ in range(n): i=random.randrange(len(P)-1); q=P[i].lerp(P[i+1],R(0,1)); add('bi',random.choice(ds),None,(q.x+R(-.5,.5)*r,q.y+R(-.5,.5)*r,q.z+R(-.5,.5)*r),(0,0,0),r*R(.34,.46))
        for p in pts[::1]: tor(r*1.08,r*.16,p,v,(0,0,0) if abs(p[0]-pts[0][0])<.1 else (0,math.pi/2,0))
    ongk([(-3.0,3,.8),(-3.0,3,2.5),(-2.9,3,4.2),(-2.2,3.2,5.0),(-.6,3.6,5.1),(1.0,4,5.0)],.34,90); ongk([(3.1,5,-.2),(3.1,5,1.6),(3.1,5,3.4),(3.0,5,5.2)],.42,70); ongk([(-1.7,9,.8),(-1.7,9,3.0),(-1.6,9,5.6)],.45,60)
    def bon(c,k,y,x0,z):  # bon nau keo
        def f(): lathe([(0,0),(.9,0),(1.05,.15),(1.10,1.0),(.95,1.5),(.5,1.85),(.32,1.95),(0,1.98)],c); [tor(1.09,.06,(0,0,q),v,(0,0,0)) for q in(.22,1.02)]; tor(.30,.07,(0,-1.05,.65),v); ball(.27,(0,-1.02,.65),sang('dh',(1,.86,.5),2.5),sc=(1,.3,1)); [ball(.06,(a,-1.02,1.22),v,seg=12) for a in(-.4,-.2,0,.2,.4)]
        nhom(f,(x0,y,z),(0,0,0),k)
    bon(h,1.15,7,-3.4,-.25); bon(x,1.25,9.5,2.9,-.25); bon(t,1.0,13,.6,-.25)
    def rang(c,r,p,m,n=12): day_([((r*(1.0 if (i%4)<2 else .82))*math.cos(i*2*math.pi/(n*4)),(r*(1.0 if (i%4)<2 else .82))*math.sin(i*2*math.pi/(n*4))) for i in range(n*4)],m,.3,.05,p); tor(r*.45,.09,(p[0],p[1]-.18,p[2]),t); ball(r*.16,(p[0],p[1]-.2,p[2]),v)
    rang(0,1.25,(2.5,14,6.2),h,14); rang(0,.85,(.65,14.2,7.3),v,10); rang(0,1.0,(-3.4,13,6.6),x,12)
    hop((9,1.2,.30),(0,2.1,.25),h,b=.08); hop((9,1.0,.10),(0,2.1,.44),den_('bang',(.10,.04,.12),.4),b=.03); [tru(.16,.16,1.3,(-3.6+.6*i,2.1,.22),v,(math.pi/2,0,0),.03,24) for i in range(13)]   # bang chuyen
    for i in range(11): x0=-3.5+.7*i+R(-.1,.1); q=i%4; (ball(.24,(x0,2.0,.70),keo[i%5]) if q==0 else hop((.40,.40,.34),(x0,2.0,.66),keo[(i+1)%5],(0,0,R(-.4,.4)),b=.08) if q==1 else tor(.17,.09,(x0,2.0,.60),keo[(i+2)%5],(0,0,0)) if q==2 else day_(sao_(5,.26,.15),keo[(i+3)%5],.14,.05,(x0,1.95,.72)))
    for s in(-1,1): 
        for i in range(9): ball(R(.16,.34),(s*R(1.7,2.7),R(-.7,.5),R(-.15,.1)),keo[i%5])
    khoi('kem',[((x0,3.0,8.0+.2*math.sin(x0*2)),(.5,.5,.6+.5*abs(math.sin(x0*1.7))),(0,0,0)) for x0 in[-6+.6*i for i in range(21)]],lambda p:(1,.86,.92),.12,.07)
    area((-4,-6,8),(0,4,1),5,1000,(1,.92,.88)); area((4,2,8),(0,7,1),4,900,(1,.7,.85)); area((0,16,8),(0,8,1),5,900,(1,.72,.5)); the_gioi((.75,.42,.62),.42)
chay()
