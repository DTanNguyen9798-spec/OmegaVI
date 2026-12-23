# Lung la bai va bieu tuong J Q K cho bo bai OmegaVI (dung chung moi tro bai). Hoa van tu nghi: mat trong dong, vuong mien, sen, kiem bat cheo.
# python longho_bai.py <thu muc ra> <lung,jdo,jden,qdo,qden,kdo,kden | het>     NHANH=.5 dung thu nho; LUONG=8 gioi han so luong CPU.
# lung: 63x88 doi xung xoay 180 do (khong lo chieu la). j/q/k: o vuong nen trong, dat vao cho hinh chat to cua bnLa (g/ban.js).
import os,sys
_D=os.path.dirname(os.path.abspath(__file__)); CAN_=sys.argv[2]; sys.argv[2]=''
exec(open(_D+'/rongbien.py',encoding='utf8').read().split('\nNEN={}')[0])
def phang(ten,P,y,day,m,vat=.01,lo=()):  # tam phang trong mat XZ: duong vien P (va cac lo), mat truoc o y, day ra sau, vat canh
    bm=bmesh.new(); E_=[]
    for Q in (P,*lo): v=[bm.verts.new((a,y+day,b)) for a,b in Q]; E_+=[bm.edges.new((v[i],v[(i+1)%len(v)])) for i in range(len(v))]
    if lo: bmesh.ops.triangle_fill(bm,use_beauty=True,use_dissolve=False,edges=E_)
    else: bm.faces.new([e.verts[0] for e in E_])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    x=bmesh.ops.extrude_face_region(bm,geom=bm.faces[:]); bmesh.ops.translate(bm,verts=[v for v in x['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,-day,0)); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new(ten); bm.to_mesh(me); bm.free(); o=add(ten,me,m)
    if vat: q=o.modifiers.new('b','BEVEL'); q.width=vat; q.segments=3; q.limit_method='ANGLE'; q.angle_limit=.6; m2=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=m2
    return o
def tr(r,n=96,c=(0,0),a0=0): return [(c[0]+r*math.cos(a0+2*math.pi*i/n),c[1]+r*math.sin(a0+2*math.pi*i/n)) for i in range(n)]
def bo(w,h,r,n=10): return [(sx*(w-r)+r*math.cos(a),sz*(h-r)+r*math.sin(a)) for sx,sz,g in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)) for a in np.radians(np.linspace(g,g+90,n))]
def vong(ten,r,w,y,day,m,vat=.004,c=(0,0),n=128): return phang(ten,tr(r+w/2,n,c),y,day,m,vat,(tr(r-w/2,n,c),))
def quanh(P,a,d=0): c,s=math.cos(a),math.sin(a); return [((x+d)*c-z*s,(x+d)*s+z*c) for x,z in P]
def giay(): m,b,nt=mat('giay',(.86,.82,.73),0,.55); return m
def lam_tron(P,n=3):  # bo tron goc duong gay kin (Chaikin)
    P=[np.array(p,float) for p in P]
    for _ in range(n): P=[q for i in range(len(P)) for q in (P[i]*.75+P[(i+1)%len(P)]*.25,P[i]*.25+P[(i+1)%len(P)]*.75)]
    return [tuple(p) for p in P]
def soi(P): return [(-x,z) for x,z in P[::-1]]
# ===== lung bai =====
@hinh('lung',504,704,goc=0,le=0,mau=72)
def _():
    v=kl('nhu',(1.,.62,.20),.30,sau=.03,mu=1.4,canh_=.2); do=mat('do',(.165,.006,.012),0,.42,Coat_Weight=.35,Coat_Roughness=.25)[0]; dam=mat('dam',(.060,.002,.005),0,.5)[0]
    phang('giay',bo(.63,.88,.055),0,.02,giay(),.004); phang('do',bo(.575,.825,.03),-.004,.004,do,0)
    F=lambda w,h,r,t,y=-.010: phang('khung',bo(w,h,r),y,.006,v,.0015,(bo(w-t,h-t,max(.004,r-t)),))
    F(.555,.805,.022,.007); F(.535,.785,.016,.003)
    # nen luoi vay rong mo giua khung va trong
    for i in range(-9,10):
        for j in range(-14,15):
            x,z=i*.062+(.031 if j%2 else 0),j*.054
            if abs(x)<.505 and abs(z)<.755 and math.hypot(x,z)>.475: phang('vay',[(x+.022*math.cos(a),z+.026*math.sin(a)) for a in np.radians([0,90,180,270])],-.006,.003,dam,0); phang('hat',tr(.0045,10,(x,z)),-.009,.005,v,0)
    # mat trong dong: sao 14 canh, vanh rang, vanh chim, vanh vong tron tiep tuyen
    phang('mat',tr(.455,160),-.010,.008,dam,.002)
    for r,w in((.450,.010),(.432,.003),(.372,.004),(.362,.003),(.262,.004),(.252,.003),(.198,.005)): vong('v',r,w,-.018,.008,v,.0012)
    n=14; phang('sao',[((.178 if i%2==0 else .062)*math.cos(i*math.pi/n+math.pi/2),(.178 if i%2==0 else .062)*math.sin(i*math.pi/n+math.pi/2)) for i in range(2*n)],-.022,.012,v,.003)
    for i in range(n): a=2*math.pi*(i+.5)/n+math.pi/2; phang('ke',quanh([(.095,0),(.165,.013),(.172,0),(.165,-.013)],a),-.018,.008,v,.0015)
    ball(.030,(0,-.018,0),mat('hongngoc',(.55,.004,.012),0,.06,Coat_Weight=1)[0],'ngoc',sc=(1,.6,1),seg=48); vong('ovngoc',.036,.010,-.030,.012,v,.003)
    for i in range(56): a=2*math.pi*i/56; phang('rang',quanh([(.205,-.0085),(.245,0),(.205,.0085)],a),-.016,.006,v,.001)
    for i in range(48): a=2*math.pi*i/48; c=(.402*math.cos(a),.402*math.sin(a)); vong('tt',.0175,.0045,-.016,.006,v,.001,c,28); phang('tam',tr(.006,14,c),-.018,.008,v,0)
    # chim lac bay nguoc chieu kim dong ho, 10 con
    chim=[(-.050,.006),(-.016,.010),(-.010,.040),(.006,.012),(.018,.012),(.026,.020),(.034,.014),(.062,.006),(.034,.004),(.020,-.004),(.004,-.006),(-.006,-.030),(-.018,-.006)]
    for i in range(10): a=2*math.pi*i/10; phang('chim',[((.308+z)*math.cos(a)-x*math.sin(a),(.308+z)*math.sin(a)+x*math.cos(a)) for x,z in chim],-.018,.008,v,.0012)
    # bon goc: quat tia, va hai hoa hoi van tren duoi
    for sx in(-1,1):
        for sz in(-1,1):
            C_=np.array((sx*.522,sz*.772))
            for r,w in((.150,.005),(.138,.003),(.070,.004)): Q=[(C_[0]-sx*(r+w/2)*math.cos(t),C_[1]-sz*(r+w/2)*math.sin(t)) for t in np.linspace(0,math.pi/2,24)]+[(C_[0]-sx*(r-w/2)*math.cos(t),C_[1]-sz*(r-w/2)*math.sin(t)) for t in np.linspace(math.pi/2,0,24)]; phang('goc',Q,-.016,.008,v,.001)
            nen_=[tuple(C_)]+[(C_[0]-sx*.150*math.cos(t),C_[1]-sz*.150*math.sin(t)) for t in np.linspace(0,math.pi/2,24)]; phang('gocn',nen_,-.008,.004,dam,0)
            for k in range(5): t=math.radians(9+18*k); u=np.array((-sx*math.cos(t),-sz*math.sin(t))); w=np.array((-u[1],u[0])); phang('tia',[tuple(C_+u*.078),tuple(C_+u*.10+w*.010),tuple(C_+u*.133),tuple(C_+u*.10-w*.010)],-.016,.008,v,.0015)
# ===== J Q K =====
def bo_mau(m): return kl('nhu',(1.,.60,.17),.22,sau=.06,mu=1.5,canh_=.35),mat('men',{'do':(.50,.006,.016),'den':(.012,.013,.022)}[m],0,.12,Coat_Weight=1,Coat_Roughness=.03)[0],mat('da',{'do':(.62,.004,.016),'den':(.010,.10,.34)}[m],0,.05,Coat_Weight=1,Emission_Color=(*{'do':(.6,.0,.01),'den':(.01,.10,.4)}[m],1),Emission_Strength=.25)[0]
def da_quy(c,r,v,d,sc=(1,1)): ball(r,(c[0],-.09,c[1]),d,'da',sc=(sc[0],.55,sc[1]),seg=48); ong('ov',[(c[0]+r*1.08*sc[0]*math.cos(a),-.085,c[1]+r*1.08*sc[1]*math.sin(a)) for a in np.linspace(0,2*math.pi,33)],[r*.17]*33,v,10)
def vua(m):
    v,men,d=bo_mau(m)
    than=[(-.60,-.38),(-.78,.34),(-.42,.02),(-.27,.52),(0,.10),(.27,.52),(.42,.02),(.78,.34),(.60,-.38)]; giua=[(-.17,-.3),(-.20,.30),(0,.74),(.20,.30),(.17,-.3)]
    phang('than',than,-.03,.10,v,.022); phang('men',[(-.53,-.33),(-.67,.16),(-.40,-.07),(-.27,.36),(-.02,-.02),(.02,-.02),(.27,.36),(.40,-.07),(.67,.16),(.53,-.33)],-.042,.05,men,.008)
    phang('giua',giua,-.075,.12,v,.022); phang('men',[(-.11,-.3),(-.13,.27),(0,.56),(.13,.27),(.11,-.3)],-.086,.05,men,.008)
    for x,z,r in((-.775,.365,.066),(-.27,.55,.070),(.27,.55,.070),(.775,.365,.066)): ball(r,(x,-.05,z),v,'cau',seg=40)
    ball(.080,(0,-.09,.785),v,'cau',seg=40); da_quy((0,.20),.085,v,d,(.8,1.25))
    for z,h in((-.36,.045),(-.60,.045)): phang('dai',bo(.66,h,.04)and[(a,b+z) for a,b in bo(.66,h,.04)],-.10,.15,v,.016)
    phang('dai',[(a,b-.48) for a,b in bo(.62,.09,.02)],-.07,.12,men,.01)
    for x in(-.46,-.23,0,.23,.46): da_quy((x,-.48),.052,v,d,(1.25,1) if x==0 else (1,1))
    for i in range(23): ball(.017,((i-11)*.055,-.115,-.36),v,'hat',seg=14); ball(.017,((i-11)*.055,-.115,-.60),v,'hat',seg=14)
def hau(m):
    v,men,d=bo_mau(m)
    def canh(a,L,w,y,goc=(0,-.34)):  # mot canh sen: vien vang, long men, gan giua
        P=lam_tron([(0,-w*.45),(L*.30,-w*1.05),(L*.68,-w*.92),(L*.92,-w*.25),(L*1.06,0),(L*.92,w*.25),(L*.68,w*.92),(L*.30,w*1.05),(0,w*.45)]); g=np.array(goc)
        phang('canh',[tuple(np.array(p)+g) for p in quanh(P,a)],y,.05,v,.012); k=.80; phang('long',[tuple(np.array(p)+g) for p in quanh([(x*k+L*.10,z*k) for x,z in P],a)],y-.008,.03,men,.006)
        for t in(-.36,0,.36): u=[(L*.16,t*w*.7),(L*.5,t*w*1.15),(L*(.86-.1*abs(t)),t*w*.35)]; ong('gan',[(x+g[0],y-.010,z+g[1]) for x,z in quanh(u,a)],[.006,.008,.002],v,8)
    for a,L,w in((8,.80,.15),(172,.80,.15),(32,.90,.17),(148,.90,.17),(61,.96,.18),(119,.96,.18)): canh(math.radians(a),L,w,.02)
    for a,L,w in((20,.60,.15),(160,.60,.15),(47,.72,.16),(133,.72,.16)): canh(math.radians(a),L,w,-.05)
    for a,L,w in((72,.74,.155),(108,.74,.155)): canh(math.radians(a),L,w,-.09)
    canh(math.radians(90),.70,.18,-.135)
    b=ball(.095,(0,-.22,-.10),d,'da',sc=(1,.6,1),seg=48); ong('ov',[(.102*math.cos(a),-.215,-.10+.102*math.sin(a)) for a in np.linspace(0,2*math.pi,33)],[.018]*33,v,10)
    phang('lot',lam_tron([(-.42,-.34),(-.30,-.02),(0,.10),(.30,-.02),(.42,-.34),(0,-.46)],2),.03,.04,men,.0)  # lot kin khe giua cac canh
    # de: hai song nuoc va hat ngoc
    for s in(-1,1): ong('song',[(0,-.10,-.42),(s*.30,-.12,-.52),(s*.62,-.10,-.44),(s*.84,-.08,-.30),(s*.80,-.08,-.18),(s*.70,-.08,-.24)],[.050,.048,.040,.030,.020,.012],v,16); ong('song',[(0,-.10,-.60),(s*.24,-.10,-.66),(s*.48,-.09,-.62),(s*.60,-.08,-.54)],[.036,.034,.024,.008],v,14)
    phang('nut',lam_tron([(-.13,-.44),(0,-.30),(.13,-.44),(0,-.74)],2),-.13,.10,v,.02); da_quy((0,-.47),.048,v,d); 
    for i in range(3): ball(.030-.006*i,(0,-.10,-.735-.050*i),v,'hat',seg=24)
def bao(m):  # J: khien tron mat trong, hai kiem bat cheo
    v,men,d=bo_mau(m); thep=kl('thep',(.78,.81,.86),.18,sau=.05,canh_=.2)
    for s in(-1,1):
        a=math.radians(90-s*43); X=lambda P:[(x,z-.02) for x,z in quanh(P,a)]
        phang('luoi',X([(-.52,-.060),(.86,-.052),(1.04,0),(-.52,0)]),.0 if s>0 else .06,.05,thep,.006); phang('luoi',X([(-.52,0),(1.04,0),(.86,.052),(-.52,.060)]),.004 if s>0 else .064,.05,thep,.006)
        phang('ranh',X([(-.40,-.012),(.74,-.008),(.80,0),(.74,.008),(-.40,.012)]),-.004 if s>0 else .056,.03,v,.002)
        phang('chan',X(lam_tron([(-.60,-.21),(-.50,-.23),(-.53,-.06),(-.47,0),(-.53,.06),(-.50,.23),(-.60,.21),(-.60,.06),(-.60,-.06)],2)),-.05,.12,v,.014); phang('can',X([(-.86,-.042),(-.58,-.036),(-.58,.036),(-.86,.042)]),-.03,.10,men,.014)
        for k in range(5): phang('day',X([(-.845+.055*k,-.047),(-.825+.055*k,-.047),(-.825+.055*k,.047),(-.845+.055*k,.047)]),-.038,.11,v,.005)
        q=X([(-.92,0)])[0]; ball(.072,(q[0],0,q[1]),v,'chuoi',seg=36)
    phang('khien',tr(.47,128,(0,.06)),-.09,.10,v,.03); vong('men',.375,.115,-.098,.03,men,.006,(0,.06)); phang('long',tr(.285,96,(0,.06)),-.105,.05,men,.008)
    for i in range(16): t=2*math.pi*i/16; ball(.021,(.375*math.cos(t),-.100,.06+.375*math.sin(t)),v,'dinh',seg=20)
    n=8; phang('sao',[((.262 if i%2==0 else .105)*math.cos(i*math.pi/n+math.pi/2),.06+(.262 if i%2==0 else .105)*math.sin(i*math.pi/n+math.pi/2)) for i in range(2*n)],-.125,.05,v,.012); da_quy((0,.06),.072,v,d); 
    for o in S.objects:
        if o.name.split('.')[0]=='da': o.location.y-=.05
for _t,_g in(('j',bao),('q',hau),('k',vua)):
    for _m in('do','den'): hinh(_t+_m,400,400,goc=0,le=.03,mau=64)(lambda g=_g,m=_m:g(m))
for ten in (list(x for x in HINH if x=='lung' or x[0] in 'jqk' and x[1:] in('do','den')) if CAN_=='het' else CAN_.split(',')): dung(ten)
