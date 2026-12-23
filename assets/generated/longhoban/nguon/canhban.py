# Hai lop hinh cua ban chia bai: phong (nen mo) va ban oval nen trong suot.
#   canhban.py <px rong> <spp> <ra.png> phong ngang|doc
#   canhban.py <px rong> <spp> <ra.png> ban ngang|doc xanh|tim
# Don vi: 1 = 10 cm. x phai, y ra xa nguoi xem, z len; mat ni z=0
import os,sys
A=sys.argv[:]; PX,SPP,RA,LOP,HG=int(A[1]),int(A[2]),A[3],A[4],A[5]; MAU=A[6] if len(A)>6 else 'xanh'
NG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../nguon'); sys.argv=[A[0],str(PX),RA,'tinh']
exec(open(NG+'/lib.py').read()); exec(open(NG+'/khoi.py').read())
PHONG,NGANG=LOP=='phong',HG=='ngang'
def hx(h): return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (0,2,4)))
def lien(nt,a,b): nt.links.new(a,b)
# ---- go: van tho doc theo truc dai
def vango(ten,toi_,sang,truc=(1,9,9),rough=.3,coat=.6):
    m,b,nt=mat(ten,sang,0,rough,Coat_Weight=coat,Coat_Roughness=.12); tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs[3].default_value=truc; n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.1; n.inputs['Detail'].default_value=9; n.inputs['Distortion'].default_value=.6
    r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.36; e[0].color=(*toi_,1); e[1].position=.64; e[1].color=(*sang,1); lien(nt,tc.outputs['Object'],mp.inputs[0]); lien(nt,mp.outputs[0],n.inputs[0]); lien(nt,n.outputs[0],r.inputs[0]); lien(nt,r.outputs[0],b.inputs['Base Color'])
    bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.12; bu.inputs['Distance'].default_value=.02; lien(nt,n.outputs[0],bu.inputs['Height']); lien(nt,bu.outputs[0],b.inputs['Normal']); return m
goban=vango('goban',hx('3a120e'),hx('7a3126'),(.8,.8,6),.24,.9); gotuong=vango('gotuong',hx('24130c'),hx('4d2c1a'),(6,6,.8),.38,.35)
dong=mat('dong',hx('c08a3e'),1,.28)[0]
if not PHONG:
    # ---- ban oval: vien da den, hai duong chi vang manh, ni tron mau chuyen sac
    RX,RY,MU,T=(8.0,4.55,2.35,.50) if NGANG else (4.3,6.9,3.7,.34)
    def dv(t): a=math.pi/2-t*2*math.pi; c,q=math.cos(a),math.sin(a); return Vector((RX*math.copysign(abs(c)**(2/MU),c),RY*math.copysign(abs(q)**(2/MU),q),0))
    P=[dv(i/6000) for i in range(6000)]; L=[0]
    for a,b in zip(P,P[1:]+P[:1]): L.append(L[-1]+(b-a).length)
    N=480; D=[]; j=0
    for i in range(N):
        while L[j+1]<L[-1]*i/N: j+=1
        D.append(P[j].lerp(P[(j+1)%6000],(L[-1]*i/N-L[j])/(L[j+1]-L[j])))
    def phap(i): t=(D[(i+1)%N]-D[i-1]).normalized(); n=Vector((-t.y,t.x,0)); return n if n.dot(D[i])>0 else -n
    def quet(ten,prof,m):
        M=len(prof); v=[p+phap(i)*q+Vector((0,0,z)) for i,p in enumerate(D) for q,z in prof]; f=[(i*M+k,i*M+k+1,((i+1)%N)*M+k+1,((i+1)%N)*M+k) for i in range(N) for k in range(M-1)]
        me=bpy.data.meshes.new(ten); me.from_pydata(v,[],f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); o=add(ten,me,m); smooth(o); return o
    da,db,dn=mat('da',(.010,.010,.012),0,.34,Coat_Weight=.35,Coat_Roughness=.25); vo=dn.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=60; bu=dn.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.22; bu.inputs['Distance'].default_value=.02; lien(dn,vo.outputs[0],bu.inputs['Height']); lien(dn,bu.outputs[0],db.inputs['Normal'])
    cung=lambda r0,r1,z0,rz,n=10:[(r0+(r1-r0)*(1-math.cos(k*math.pi/n))/2,z0+rz*math.sin(k*math.pi/n)) for k in range(n+1)]
    quet('nenvat',[(0,-.05)]+[(T*(1-math.cos(k*math.pi/18))/2,.04+.26*math.sin(k*math.pi/18)**.75) for k in range(19)]+[(T+.01,-.3),(T-.12,-.9),(T-.5,-1.5)],da)
    quet('nenvat',cung(-.03,.025,.03,.04),dong); quet('nenvat',cung(T-.10,T-.065,.15,.035),dong)                    # chi vang trong va ngoai
    quet('nenvat',[(-.24,.004),(-.215,.004)],dong)
    giua,ria=(('2c7a57','0b3d2b') if MAU=='xanh' else ('6c1a84','340b3a')); m,b,nt=mat('ni',(1,1,1),0,1); b.inputs['Specular IOR Level'].default_value=.1
    tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs[1].default_value=(0,-RY*.12/(RY*1.12),0); mp.inputs[3].default_value=(1/(RX*1.02),1/(RY*1.12),1); gr=nt.nodes.new('ShaderNodeTexGradient'); gr.gradient_type='SPHERICAL'; r_=nt.nodes.new('ShaderNodeValToRGB'); r_.color_ramp.interpolation='EASE'; e=r_.color_ramp.elements; e[0].position=.0; e[0].color=(*hx(ria),1); e[1].position=.85; e[1].color=(*hx(giua),1)
    lien(nt,tc.outputs['Object'],mp.inputs[0]); lien(nt,mp.outputs[0],gr.inputs[0]); lien(nt,gr.outputs[0],r_.inputs[0]); lien(nt,r_.outputs[0],b.inputs['Base Color'])
    me=bpy.data.meshes.new('nenvat'); me.from_pydata([tuple(p) for p in D],[],[tuple(range(N))]); o=add('nenvat',me,m)
    if o.data.polygons[0].normal.z<0: o.data.flip_normals()
# ---- hop chia bai nhua trong
nhua=mat('nhua',(.93,.97,.96),0,.03,Transmission_Weight=1,IOR=1.45)[0]; den=mat('den',(.012,.012,.014),0,.25,Coat_Weight=.6)[0]
giay,gb_,gn_=mat('giay',(.82,.8,.75),0,.6); w_=gn_.nodes.new('ShaderNodeTexWave'); w_.bands_direction='Y'; w_.inputs['Scale'].default_value=9; w_.inputs['Distortion'].default_value=.4; tc_=gn_.nodes.new('ShaderNodeTexCoord'); r_=gn_.nodes.new('ShaderNodeValToRGB'); r_.color_ramp.elements[0].color=(.42,.40,.37,1); r_.color_ramp.elements[1].color=(.86,.84,.79,1); lien(gn_,tc_.outputs['Object'],w_.inputs[0]); lien(gn_,w_.outputs[0],r_.inputs[0]); lien(gn_,r_.outputs[0],gb_.inputs['Base Color'])
lung=mat('lung',hx('8c1420'),0,.4,Coat_Weight=.4)[0]
def hinhben(ten,pts,x0,x1,m_,b_=.03):   # day hinh (y,z) theo x
    n=len(pts); v=[(x0,y,z) for y,z in pts]+[(x1,y,z) for y,z in pts]; f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]
    me=bpy.data.meshes.new(ten); me.from_pydata(v,[],f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); return bev(add(ten,me,m_),b_,2)
def hopchia(x,y,rz,k):    # mieng bai huong -y
    ds=[]; B=[(-1.35,.06),(1.35,.06),(1.35,1.05),(-.45,1.05),(-1.35,.30)]
    for s in(-1,1): ds.append(hinhben('nenvat',B,s*.62-.035,s*.62+.035,nhua))
    ds+=[hop((1.32,2.75,.07),(0,0,.035),den,b=.02),hop((1.17,.06,1.0),(0,1.33,.56),nhua,b=.02),hop((1.3,1.80,.06),(0,.45,1.08),nhua,b=.02)]
    ds.append(hinhben('nenvat',[(-1.0,.09),(.62,.09),(.86,.94),(-.36,.94)],-.44,.44,giay,.012))                     # xap bai nghieng
    ds.append(hinhben('nenvat',[(.64,.09),(1.12,.09),(1.22,.5),(.80,.7)],-.44,.44,den,.03))                         # con day
    g=math.atan2(.85,.64); ds.append(hop((.88,1.05,.02),(0,-.70,.52),lung,(g,0,0),b=.004)); ds.append(hop((1.16,.05,.26),(0,-1.30,.2),den,b=.02)); ds.append(hop((.88,.62,.012),(0,-1.52,.05),lung,(.05,0,0),b=.003))
    dat(ds,(x,y,0),rz,k)
def hopbo(x,y,rz,k):
    ds=[hop((1.15,1.5,.06),(0,0,.03),den,b=.02)]+[hop((.05,1.5,.72),(s*.55,0,.40),nhua,b=.02) for s in(-1,1)]+[hop((1.1,.05,.72),(0,s*.73,.40),nhua,b=.02) for s in(-1,1)]
    random.seed(5); z=.07
    for i in range(16): z+=.017; ds.append(hop((.63*1.35,.88*1.35,.014),(R(-.05,.05),R(-.05,.05),z),lung if i%3 else giay,(0,0,R(-.09,.09)),b=.004))
    dat(ds,(x,y,0),rz,k)
if not PHONG:
    if NGANG: hopchia(5.75,1.7,-.75,.66); hopbo(-5.6,1.8,.6,.68)
# ---- phong
TY,BK=13.5,2.35
if PHONG:
    hop((60,.4,30),(0,TY+.5,2),gotuong); hop((60,60,.2),(0,10,-8),mat('tham',hx('2a0f10'),0,.95)[0])
    for i in range(-4,5):   # o van go
        if abs(i)<1: continue
        x=i*3.3+(.55 if i>0 else -.55)
        for z,h in((3.6,6.2),(-3.4,6.2)):
            hop((2.7,.16,h),(x,TY+.22,z),gotuong,b=.05); hop((2.15,.16,h-.6),(x,TY+.12,z),vango('gt%d%d'%(i,z*10),hx('1c0e09'),hx('3c2115'),(5,5,.7),.4,.3),b=.08)
    hop((60,.35,.3),(0,TY+.1,.2),gotuong,b=.08)
    # cua so tron giua phong, song go, sang am phia sau
    tor(BK,.2,(0,TY+.05,2.6),goban); tor(BK-.25,.04,(0,TY-.1,2.6),dong)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=BK-.05,depth=.1,location=(0,TY+.24,2.6),rotation=(math.pi/2,0,0)); last(mat('giayam',hx('e0a058'),0,.8,Emission_Color=(1,.55,.2,1),Emission_Strength=.36)[0],'nenvat',False)
    for i in range(-4,5):
        x=i*BK*.2; h=math.sqrt((BK-.1)**2-x*x); hop((.07,.12,2*h),(x,TY+.12,2.6),goban,b=.01); hop((2*h,.12,.07),(0,TY+.10,2.6+x),goban,b=.01)
    # rem do sam
    RM=5.6 if NGANG else 4.3
    rem=mat('rem',hx('5e0f16'),0,.7,Sheen_Weight=.5,Sheen_Roughness=.4)[0]
    for s in(-1,1):
        vs=[];fs=[];N=150
        for j in range(9):
            for i in range(N+1): t=i/N; z=12-20*j/8; vs.append((s*(RM+8.5*t)+s*.35*(j/8-.5)**2,TY-1.0+.30*math.sin(t*68+.5*math.sin(t*9))*(1+.2*j/8)+.12*math.sin(t*23),z))
        for j in range(8):
            for i in range(N): a=j*(N+1)+i; fs.append((a,a+1,a+N+2,a+N+1))
        me=bpy.data.meshes.new('nenvat'); me.from_pydata(vs,[],fs); smooth(add('nenvat',me,rem))
    # den tuong vang
    for x in((-4.1,4.1) if NGANG else (-3.35,3.35)):
        lathe([(.0,-1.0),(.10,-.95),(.14,-.8),(.30,-.72),(.34,-.66),(.30,-.60)],dong,(x,TY-.55,3.3)); hop((.34,.12,1.6),(x,TY-.05,2.9),dong,b=.05); hop((.1,.6,.1),(x,TY-.3,2.6),dong,b=.03)
        lathe([(.30,-.6),(.42,-.1),(.46,.5),(.40,.95),(.34,1.0)],mat('chao',hx('f3c06a'),0,.5,Emission_Color=(1,.66,.25,1),Emission_Strength=3.2)[0],(x,TY-.55,3.3)); area((x,TY-1.5,3.6),(x*.9,TY+1,3.2),.8,260,(1,.66,.3)); area((x,TY-.9,4.9),(x,TY,8),.4,120,(1,.66,.3))
# ---- den va may quay
S.render.resolution_x=PX; cd.sensor_fit='HORIZONTAL'; cd.sensor_width=36; cd.dof.use_dof=PHONG
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.2
if PHONG:
    area((0,6,10),(0,TY,2.5),5,900,(1,.80,.58)); area((-9,7,8),(-12,TY,2),3,420,(1,.75,.6)); area((9,7,8),(12,TY,2),3,420,(1,.75,.6)); the_gioi((.35,.33,.36),.16)
    # nhin ngang, cua so tron nam sau dau nguoi chia: tam o 14% (ngang), 11% (doc) chieu cao
    KC=24.0; RONG,AR,O=(19.5,16/9,.14) if NGANG else (10.5,.58,.115); CAO=RONG/AR; cam.location=(0,TY-KC,2.6-(.5-O)*CAO); cam.rotation_euler=(math.pi/2,0,0); cd.lens=36*KC/RONG; cd.dof.focus_distance=KC*.55; cd.dof.aperture_fstop=cd.lens/1000/.30
    S.render.resolution_y=round(PX/AR); S.render.image_settings.color_mode='RGB'
else:
    area((0,.5,12),(0,0,0),7,1500,(1,.96,.9)); area((0,9,4),(0,4,0),3,220,(1,.85,.65)); area((-10,-3,6),(-5,0,0),3,160,(1,.9,.8)); area((10,-3,6),(5,0,0),3,160,(1,.9,.8)); the_gioi((.4,.4,.42),.35)
    cam.location=(0,-17,21) if NGANG else (0,-13,25); cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=36*cam.location.length/(2*(RX+T)+2.6)
    S.render.resolution_y=round(PX/(1.75 if NGANG else .62)); S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'
S.cycles.samples=SPP; S.render.filepath=RA; bpy.ops.render.render(write_still=True); print('XONG',LOP,HG)
