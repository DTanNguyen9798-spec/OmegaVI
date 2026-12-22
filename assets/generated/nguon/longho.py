import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'khoi.py')).read())
def den_(t,c,r=.4,**k): return mat(t,c,0,r,**k)[0]
def sang(t,c,e): return mat(t,c,0,.3,Emission_Color=(*c,1),Emission_Strength=e)[0]
nanh=den_('nanh',(.98,.93,.74),.1,Coat_Weight=1); hong=den_('hong',(.13,.001,.003),.35); luoi=den_('luoi',(.85,.03,.05),.2,Coat_Weight=.8)
def rang(lop,p,h,r,cong=-.04): p=Vector(p); ong(lop,[p,p+Vector((0,cong,h*.55)),p+Vector((0,0,h))],[r,r*.6,.003],nanh,10)
def mat_du(lop,c,r,mau,doc):
    x,y,z=c
    ball(r,c,den_('lt'+lop+str(x),(1,.93,.7),.06,Coat_Weight=1),lop,seg=40)
    ball(r*.66,(x,y-r*.6,z),sang('tm'+lop+str(x),mau,1.3),lop,seg=40)
    ball(r*.34,(x,y-r*1.1,z),den_('cn'+lop+str(x),(.003,0,0),.03,Coat_Weight=1),lop,sc=(doc,.5,1),seg=24)
    ball(r*.11,(x-r*.25,y-r*1.33,z+r*.28),sang('sg'+lop+str(x),(1,1,1),3),lop,seg=12)
def moi_(lop,m,pts,rs): ong(lop,pts,rs,m,14)
# ----- RONG: mom dai, gac huou, bom lua, rau dai
NGOC=(.003,.45,.32); TOI=(.001,.09,.12); VANG=(1,.55,.06)
def mau_rong(p):
    x,y,z=p; n=noise.noise(Vector((x*2.4,y*2.4,z*2.4))); return tron(TOI,NGOC,.62+n*1.3+z*.35)
def rong():
    vay=(12,.85,.09)
    khoi('rong',[((0,.25,.32),(.74,.7,.62),(0,0,0)),((0,-.5,.14),(.5,.75,.3),(-.05,0,0)),((0,-1.05,.14),(.43,.5,.25),(0,0,0)),((0,-1.55,.3),(.38,.28,.27),(0,0,0))]
         +[((s*.42,-.3,.72),(.36,.3,.15),(0,s*-.55,0)) for s in(-1,1)]+[((s*.23,-1.7,.42),(.17,.17,.15),(0,0,0)) for s in(-1,1)]+[((s*.55,.15,-.05),(.34,.5,.36),(0,0,0)) for s in(-1,1)],mau_rong,.25,.03,vay,.4)
    ball(.55,(0,-.25,-.14),hong,'rong',sc=(.85,1.5,.3))
    for s in(-1,1):
        mat_du('rong',(s*.42,-.42,.46),.22,(1,.55,.0),.34)
        ong('rong',[(s*.08,-.72,.5),(s*.42,-.68,.73),(s*.72,-.4,.92),(s*.9,-.05,1.2),(s*.75,.15,1.3)],[.07,.14,.1,.05,.006],gold)      # may lua giu
        ball(.085,(s*.24,-1.83,.42),den_('lomui'+str(s),(.02,0,0),.6),'rong',seg=16)
        ong('rong',[(s*.34,.25,.75),(s*.58,.55,1.3),(s*.72,.9,1.75),(s*.95,1.3,1.95)],[.16,.11,.07,.01],gold)                        # gac
        ong('rong',[(s*.6,.6,1.36),(s*.55,.45,1.8),(s*.62,.45,2.2)],[.085,.05,.006],gold); ong('rong',[(s*.72,.92,1.76),(s*.95,.85,2.1),(s*1.15,.85,2.15)],[.055,.035,.005],gold)
        moi_('rong',gold,[(s*.02,-1.82,.12),(s*.33,-1.62,.02),(s*.45,-1.05,-.05),(s*.52,-.45,-.1),(s*.62,.05,-.02)],[.045,.055,.06,.055,.03])   # vien moi
        for i in range(8): y=-1.6+i*.19; rang('rong',(s*(.28+.028*i),y,-.02),-(.42 if i==1 else .2 if i%2 else .15),.085 if i==1 else .045)
        for i,(z,L,y) in enumerate(((.85,1.35,.35),(.55,1.6,.45),(.2,1.55,.5),(-.15,1.35,.45),(-.45,1.0,.35),(1.05,.95,.6))):
            c=(1,.16+.14*(i%3),.004); ong('rong',[(s*.45,y-.1,z),(s*(.55+L*.45),y+.35,z+.05),(s*(.55+L*.75),y+.7,z+.42),(s*(.55+L),y+1.0,z+.3+.1*(i%2))],[.24,.17,.08,.004],mat(f'bom{i}{s}',c,.55,.25,Emission_Color=(*c,1),Emission_Strength=.35)[0],10)
        # rau dai bay (lop rieng)
        ong('rongrau',[(s*.3,-1.72,.3),(s*.95,-1.95,.62),(s*1.6,-1.5,.4),(s*1.75,-1.1,-.25),(s*2.25,-.9,-.3),(s*2.45,-.8,.2)],[.085,.065,.05,.038,.022,.004],sang('rau'+str(s),(1,.68,.08),.45),10)
        ong('rongrau',[(s*.55,-.55,-.02),(s*1.15,-.75,-.3),(s*1.5,-.4,-.05),(s*2.0,-.2,-.25)],[.05,.035,.02,.004],sang('rau2'+str(s),(1,.68,.08),.45),8)
    for i in range(6):
        y=-.05+i*.24; ong('rong',[(0,y,.88-.02*i*i),(0,y+.2,1.28-.04*i),(0,y+.5,1.36-.12*i)],[.14,.08,.004],gold,8)
    for i in range(5): ong('rong',[(0,-1.3+i*.2,.42-.02*i),(0,-1.24+i*.2,.55+.01*i),(0,-1.12+i*.2,.56+.02*i)],[.055,.035,.004],gold,8)
    ball(.13,(0,-.45,.82),mat('ngoc',(1,.02,.05),0,0,Transmission_Weight=1,IOR=1.7,Emission_Color=(1,.04,.08,1),Emission_Strength=1.6)[0],'rong')
    # ham duoi (quay quanh khop de ha mieng)
    truoc=set(C.objects)
    khoi('ronghq',[((0,-.45,-.42),(.46,.72,.17),(0,0,0)),((0,-1.0,-.42),(.33,.45,.14),(0,0,0)),((0,.1,-.4),(.55,.45,.3),(0,0,0)),((0,-1.38,-.4),(.22,.2,.16),(0,0,0))],lambda p:tron(TOI,NGOC,.45+p[2]),.25,.03,vay,.4)
    ball(.45,(0,-.55,-.31),hong,'ronghq',sc=(.8,1.6,.22))
    ong('ronghq',[(0,-.05,-.28),(0,-.7,-.2),(0,-1.2,-.24),(0,-1.45,-.05),(0,-1.35,.14)],[.2,.17,.11,.06,.01],luoi)
    for s in(-1,1):
        moi_('ronghq',gold,[(s*.02,-1.55,-.36),(s*.27,-1.35,-.3),(s*.38,-.8,-.3),(s*.47,-.15,-.3)],[.04,.05,.05,.03])
        for i in range(7): rang('ronghq',(s*(.22+.035*i),-1.42+i*.2,-.29),.36 if i==0 else .18 if i%2 else .12,.075 if i==0 else .042,.04)
        for i in range(3): ong('ronghq',[(s*.3,-.3+.22*i,-.52),(s*.55,.05+.2*i,-.9),(s*.7,.45+.2*i,-.95-.05*i)],[.13,.07,.004],gold,8)
    ong('ronghq',[(0,-1.3,-.52),(0,-1.25,-.9),(0,-.95,-1.2),(0,-.75,-1.15)],[.13,.1,.05,.004],gold,10)
    return set(C.objects)-truoc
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

def ho():
    ds=[((0,.1,.22),(1.0,.82,.82),(0,0,0)),((0,-.35,.6),(.8,.56,.42),(0,0,0))]
    for s in(-1,1):
        ds+=[((s*.74,-.12,-.08),(.56,.52,.5),(0,s*.25,0)),((s*.29,-.92,-.04),(.38,.36,.27),(0,s*-.1,0)),((s*.43,-.72,.62),(.42,.26,.16),(0,s*-.5,0)),((s*.82,.28,.95),(.32,.16,.34),(-.35,s*.7,0))]
        for i in range(6): ds.append(((s*(1.14-.035*i),.06+.03*i,.1-i*.17),(.42,.14,.09),(0,s*(.2+i*.2),0)))
    ds+=[((0,-.94,.2),(.22,.33,.3),(0,0,0))]
    khoi('ho',ds,lambda p:mau_ho(p),.55,.035,(42,.2,.03))
    ball(.5,(0,-.55,-.34),hong,'ho',sc=(1,1.1,.38))
    for s in(-1,1):
        ball(.17,(s*.8,.16,.98),den_('tai'+str(s),(.6,.12,.1),.6),'ho',sc=(1,.3,1.15))
        mat_du('ho',(s*.4,-.8,.33),.17,(1,.62,.0),.42)
        ong('ho',[(s*.1,-1.02,.3),(s*.36,-1.02,.54),(s*.68,-.84,.68),(s*.92,-.55,.74)],[.075,.11,.085,.01],den_('mi'+str(s),DEN,.35))       # may chau
        ong('ho',[(s*.2,-1.0,.22),(s*.42,-.98,.16),(s*.62,-.84,.34)],[.02,.035,.012],den_('md'+str(s),DEN,.3))
        for i in range(3): ong('ho',[(s*.06,-1.24,.14+.1*i),(s*.2,-1.23,.18+.12*i),(s*.34,-1.12,.14+.13*i)],[.012,.022,.004],den_('nhan',(.3,.04,.002),.5),8)   # nhan mui
        moi_('ho',den_('moih'+str(s),(.04,.006,.004),.3),[(s*.02,-1.24,-.2),(s*.28,-1.22,-.27),(s*.55,-.98,-.24),(s*.66,-.6,-.2)],[.04,.05,.045,.02])
        rang('ho',(s*.3,-1.13,-.24),-.6,.11,-.1)
        for i in range(3): rang('ho',(s*(.06+.065*i),-1.21,-.25),-.11,.032,0)
        for i in range(3): rang('ho',(s*(.47+.05*i),-.95+i*.14,-.24),-.17,.048,0)
        for i in range(5): ball(.026,(s*(.14+.1*i),-1.275+.015*abs(i-2)+.02*i,-.02-.07*(i%2)),den_('cham',DEN),'ho',seg=8)
        for i,(a,b,c) in enumerate((((.95,-1.4,.2),(1.6,-1.0,.4),(2.0,-.6,.15)),((1.0,-1.38,-.12),(1.65,-1.0,-.2),(2.05,-.6,-.6)))):
            ong('horau',[(s*.3,-1.22,-.05-.04*i),(s*a[0],a[1],a[2]),(s*b[0],b[1],b[2]),(s*c[0],c[1],c[2])],[.024,.017,.009,.002],sang('rauh',(1,.93,.8),.5),8)
    khoi('ho',[((0,-1.2,.24),(.23,.13,.11),(0,0,0)),((0,-1.21,.14),(.11,.11,.12),(0,0,0))],lambda p:(.2,.015,.015),.18,.015)
    truoc=set(C.objects)
    khoi('hoham',[((0,-.7,-.62),(.5,.5,.2),(0,0,0)),((0,-.25,-.52),(.66,.5,.32),(0,0,0))]+[((s*.5,-.2,-.6),(.34,.35,.26),(0,0,0)) for s in(-1,1)],lambda p:tron(TRANG,CAM,(abs(p[0])-.45)*2.4),.55,.035,(42,.2,.03))
    ball(.42,(0,-.62,-.46),hong,'hoham',sc=(1,1.15,.2))
    ong('hoham',[(0,-.2,-.45),(0,-.75,-.36),(0,-1.1,-.42),(0,-1.24,-.62)],[.24,.21,.15,.03],luoi)
    for s in(-1,1):
        rang('hoham',(s*.32,-1.04,-.48),.42,.085,.08)
        for i in range(3): rang('hoham',(s*(.06+.07*i),-1.15,-.5),.09,.028,0)
        moi_('hoham',den_('moid'+str(s),(.04,.006,.004),.3),[(s*.02,-1.2,-.5),(s*.3,-1.12,-.46),(s*.5,-.75,-.45),(s*.55,-.4,-.4)],[.035,.045,.04,.02])
        for i in range(4): ong('hoham',[(s*(.15+.14*i),-.75+i*.1,-.75),(s*(.22+.17*i),-.65+i*.1,-1.0),(s*(.26+.19*i),-.55+i*.1,-1.12)],[.1,.05,.004],den_('ria',TRANG,.6),8)
    return set(C.objects)-truoc
def dat_(ds,ham,khop,mo,loc,rz,k):
    bpy.context.view_layer.update(); P=Vector(khop); H=Matrix.Translation(P)@Euler((math.radians(mo),0,0)).to_matrix().to_4x4()@Matrix.Translation(-P)
    for o in ham: o.matrix_world=H@o.matrix_world
    dat(ds,loc,rz,k)
def dung(f,khop,mo,loc,rz,k):
    truoc=set(C.objects); ham=f(); dat_(list(set(C.objects)-truoc),ham,khop,mo,loc,rz,k)
# +mo = ha ham xuong (mom huong -y)
dung(rong,(0,.15,-.3),24,(-1.7,0,2.05),math.radians(52),1.12)
dung(ho,(0,0,-.3),26,(1.7,0,1.95),math.radians(-27),1.25)
tialua("tia",170,(0,-1.2,2.0),(1,.75,.2))
bpy.ops.mesh.primitive_uv_sphere_add(radius=.5,location=(0,3,2.0)); last(sang('loi',(1,.85,.4),14))
m=sang('set',(.1,.9,1),6); mm=sang('lua',(1,.28,.01),3.5)
for k in range(4):
    for sx,mt_ in((-1,m),(1,mm)):
        a=-1.0+k*.66+R(-.15,.15); p=[Vector((0,3.2,2.0))]
        for i in range(1,11): r=i*.62; q=R(-.5,.5); p.append(Vector((sx*(math.cos(a)*r-math.sin(a)*q),3.2,2.0+math.sin(a)*r+math.cos(a)*q)))
        ong('nenvat',p,[.07-.0062*i for i in range(11)],mt_,6)
tuong((.02,.02,.05),.5,12); area((-6,10,3),(-7,12,3),6,900,(.02,.7,.8)); area((6,10,3),(7,12,3),6,900,(1,.25,.02))
area((-2,-7.5,7),(0,0,2),3,330,(1,.95,.88)); area((0,-6,-1),(0,0,2),2,60,(1,.6,.3)); area((-5,1,3.5),(-1.5,0,2.4),1.5,420,(.1,.9,1)); area((5,1,3.5),(1.5,0,2.4),1.5,420,(1,.35,.03)); area((0,2,6.5),(0,0,3),2,250,(1,.8,.5))
the_gioi((.05,.025,.05),.8); render(['rong','ronghq','rongrau','ho','hoham','horau'],['tia'])
