import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
# icon.py <kich thuoc> <tep ra> <ten bieu tuong>: mot vat the 3D nen trong suot
cam.location=(0,-12,3.4); cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=78; cd.dof.use_dof=False
gold=mat('goldi',(1,.5,.08),.72,.2,Coat_Weight=1,Emission_Color=(1,.35,.03,1),Emission_Strength=.08)[0]
do=mat('do',(.8,.008,.03),0,.14,Coat_Weight=1)[0]; tim=mat('tim',(.25,.02,.6),0,.14,Coat_Weight=1)[0]; tr=mat('tr',(.95,.9,.8),0,.25,Coat_Weight=.7)[0]; xanh=mat('xanh',(.01,.45,.16),0,.14,Coat_Weight=1)[0]
def no(z,s=1,m=gold):   # no qua
    for a in range(6): o=tor(.42*s,.12*s,(.42*s*math.cos(a*math.pi/3),.42*s*math.sin(a*math.pi/3),z+.22*s),m,(math.pi/2,0,a*math.pi/3)); o.scale=(1,.75,1.6)
    ball(.2*s,(0,0,z+.25*s),m)
def qua():
    hop((2.5,2.5,1.9),(0,0,-.55),do,(0,0,.6),b=.12); hop((2.8,2.8,.55),(0,0,.6),do,(0,0,.6),b=.12)
    for r in(.6,.6+math.pi/2): hop((.5,2.56,1.92),(0,0,-.55),gold,(0,0,r),b=.05); hop((.52,2.87,.58),(0,0,.6),gold,(0,0,r),b=.08)
    no(.85,1.25)
def banh():
    N=12; cs=[do,tr,tim,gold,xanh,tr]
    for i in range(N):
        v=[(0,-.2,0)]+[(1.85*math.cos((i+k/8)*math.pi/6),-.2,1.85*math.sin((i+k/8)*math.pi/6)) for k in range(9)]; me=bpy.data.meshes.new('m'); me.from_pydata(v,[],[(0,k+2,k+1) for k in range(8)]); add('q',me,cs[i%6])
        a=i*math.pi/6; ball(.09,(2.02*math.cos(a),-.22,2.02*math.sin(a)),mat(f'den{i}',(1,.95,.7),0,.3,Emission_Color=(1,.9,.5,1),Emission_Strength=2)[0],seg=16)
    tor(2.02,.2,(0,0,0),gold); ball(.42,(0,-.2,0),gold,sc=(1,.5,1)); ball(.2,(0,-.45,0),do); bpy.ops.mesh.primitive_cone_add(radius1=.36,depth=.8,location=(0,-.5,1.95),rotation=(math.pi,0,0)); last(do,b=.05)
def chip():
    CH=[chipmesh((.75,.01,.04),'a'),chipmesh((.02,.12,.7),'b'),chipmesh((.25,.02,.6),'c')]
    for x,y,h,c in((-1.0,.3,6,0),(1.0,.3,8,1),(0,-.8,4,2)):
        for i in range(h): add('q',CH[c],None,(x+R(-.04,.04),y,-1.65+.255*i),(0,0,R(0,6)),1.65)
    add('q',CH[0],None,(.1,-1.3,1.0),(1.1,.35,0),1.6)
def rang():
    N=8; bm=bmesh.new(); P=[]
    for i in range(N):
        for da,r in((-.27,1.45),(-.19,2.0),(.19,2.0),(.27,1.45)): a=i*2*math.pi/N+da; P.append((r*math.cos(a),r*math.sin(a)))
    v=[(x,-.3,z) for x,z in P]+[(x,.3,z) for x,z in P]+[(.7*x/math.hypot(x,z),-.3,.7*z/math.hypot(x,z)) for x,z in P]+[(.7*x/math.hypot(x,z),.3,.7*z/math.hypot(x,z)) for x,z in P]; n=len(P); f=[]
    for i in range(n): j=(i+1)%n; f+=[(i,j,n+j,n+i),(i,2*n+i,2*n+j,j),(n+i,n+j,3*n+j,3*n+i),(2*n+i,3*n+i,3*n+j,2*n+j)]
    me=bpy.data.meshes.new('r'); me.from_pydata(v,[],f); o=add('q',me,gold,(0,0,0),(0,0,.45)); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bev(o,.09,4); tor(1.05,.09,(0,-.32,0),tim,(math.pi/2,0,.45)); tor(.68,.1,(-.05,-.25,0),do,(math.pi/2,0,.45))
def lich():
    hop((3.0,.5,2.9),(0,0,-.2),tr,(0,0,.35),b=.15); hop((3.1,.6,.85),(0,-.02,1.1),do,(0,0,.35),b=.15)
    M=Euler((0,0,.35)).to_matrix()
    for x in(-.8,.8): p=M@Vector((x,-.1,1.6)); tor(.3,.08,p,gold,(0,math.pi/2,.35))
    for r in range(3):
        for c in range(4): p=M@Vector((-1.05+c*.7,-.3,.3-r*.62)); hop((.46,.14,.42),p,xanh if r*4+c<6 else gold,(0,0,.35),b=.05)
def ve():
    for k,(m,a,y) in enumerate(((tim,.35,.3),(do,-.12,-.2))):
        o=hop((3.6,.16,1.9),(0,y,0),m,(0,-a,.2),b=.08)
        for x in(-1.55,1.55): bpy.ops.mesh.primitive_torus_add(major_radius=.0,minor_radius=.0) if False else None
        M=Euler((0,-a,.2)).to_matrix(); hop((3.2,.2,.07),Vector((0,y,0))+M@Vector((0,0,.72)),gold,(0,-a,.2),b=.02); hop((3.2,.2,.07),Vector((0,y,0))+M@Vector((0,0,-.72)),gold,(0,-a,.2),b=.02)
    M=Euler((0,.12,.2)).to_matrix(); pts=[((.62 if i%2==0 else .27)*math.cos(i*math.pi/5+math.pi/2),(.62 if i%2==0 else .27)*math.sin(i*math.pi/5+math.pi/2)) for i in range(10)]; v=[(a,-.32,b) for a,b in pts]+[(0,-.55,0),(0,-.3,0)]; me=bpy.data.meshes.new('s'); me.from_pydata(v,[],[(i,(i+1)%10,10) for i in range(10)]); add('q',me,gold,(0,0,0),(0,.12,.2))
def cup():
    lathe([(0,-1.9),(1.0,-1.9),(1.05,-1.6),(.45,-1.4),(.2,-1.0),(.22,-.6),(.75,-.3),(1.2,.4),(1.35,1.5),(1.42,1.55),(1.3,1.6),(1.1,.5),(0,.0)],gold)
    for s in(-1,1): o=tor(.55,.1,(s*1.45,0,.75),gold); o.scale=(1,1,1.2)
    lathe([(0,-2.15),(1.2,-2.15),(1.2,-1.88),(0,-1.88)],do); g=gemmesh((1,.03,.1),'g',.5); add('q',g,None,(0,-1.22,.75),(math.pi/2+.2,0,.0),.42)
def so():
    hop((2.9,2.1,.35),(0,0,-1.2),do,(.0,0,.4),b=.1); 
    for k,m in enumerate((tim,xanh)): hop((2.7,2.0,.35),(0,0,-.75+k*.45),m,(0,0,.2-.4*k),b=.1)

    ball(1,(0,-.35,1.0),tr,sc=(1.02,.9,1.02)); tor(1.05,.15,(0,-.9,1.0),gold); hop((.1,.1,.75),(0,-1.32,1.3),do,b=.02); hop((.1,.1,.55),(.22,-1.32,.95),do,(0,1.2,0),b=.02)
def xu():
    cm=coinmesh()
    for i in range(150): r=abs(random.gauss(0,.85)); a=R(0,6.28); h=2.0*math.exp(-r*r/1.1); add('q',cm,None,(r*math.cos(a),r*math.sin(a)*.8,-1.7+R(max(0,h-.3),h)),(R(-.6,.6),R(-.6,.6),R(0,6)),1.25)
    add('q',cm,None,(0,-1.0,.95),(1.25,.2,.3),2.6)
def vanh():   # vanh vong quay lon: nhin thang, chua lo giua
    cam.location=(0,-12,0); cam.rotation_euler=(math.pi/2,0,0); cd.lens=84
    tor(2.18,.17,(0,0,0),gold); tor(2.36,.05,(0,-.1,0),do); tor(1.99,.04,(0,-.15,0),gold)
    for i in range(24): a=i*math.pi/12; ball(.075,(2.18*math.cos(a),-.17,2.18*math.sin(a)),mat(f'den{i}',(1,.95,.7),0,.3,Emission_Color=(1,.9,.55,1) if i%2 else (1,.25,.3,1),Emission_Strength=2.2)[0],seg=16)
    g=gemmesh((1,.02,.08),'g',.6); add('q',g,None,(0,-.45,2.12),(0,0,.39),.36); ball(.42,(0,-.3,0),gold,sc=(1,.5,1)); add('q',g,None,(0,-.6,0),(math.pi/2,0,0),.2)
globals()[sys.argv[3]]()
area((-4,-7,7),(0,0,0),3.5,520,(1,.96,.9)); area((5,-5,2),(0,0,0),2.5,160,(1,.7,.5)); area((-3,5,4),(0,0,.5),2,420,(1,.5,.8)); area((4,5,4),(0,0,.5),2,420,(1,.75,.35)); area((0,-8,-2),(0,0,0),4,90,(1,.8,.6))
the_gioi((.25,.2,.25),.8); S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; S.cycles.samples=48; S.render.filepath=OUT; bpy.ops.render.render(write_still=True)
