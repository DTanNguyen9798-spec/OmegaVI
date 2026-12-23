# Canh nen va cac lop o sanh cua Rong Bien May (rongbien.py exec tep nay): bien dem, may muc tau, sam chop, da nhon.
def fbm(W,H,sx,sy,seed,n=6):
    a=np.zeros((H,W),np.float32); k=.5
    for i in range(n): a+=nhieu2(W,H,sx*2**i,sy*2**i,seed+i)*k; k*=.52
    return a
def troi_(W=2048,H=1024):
    x,y=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H))  # y 0 = chan troi (hang 0 cua anh Blender la duoi)
    c=nen([(0,'#2a5a66'),(.07,'#173844'),(.2,'#0b1a2a'),(.5,'#060a16'),(1,'#02030a')],y).astype(np.float32)
    # trang: dia nga co vet
    mx,my,r=.5,.33,.058; d=np.hypot((x-mx)*W,(y-my)*H)/(r*W*.55); vet=fbm(W,H,60,30,5)
    c+=np.exp(-d*.9)[...,None]*np.array((.16,.2,.22))*.9
    tr=1-mem(d,.97,1.02); mt=np.array((.96,.93,.82))*(.72+.5*mem(vet,.35,.7))[...,None]; c=c*(1-tr[...,None])+mt*tr[...,None]
    # may muc: khoi den, vien sang lanh
    wx=fbm(W,H,6,5,11)-.5; wy=fbm(W,H,7,6,23)-.5
    def lay(sx,sy,seed,y0,rong,dam,vien):
        nonlocal c
        n=fbm(W,H,sx,sy,seed); X=np.clip((x+wx*.12),0,1); Y=np.clip(y+wy*.14,0,1); I=((Y*(H-1)).astype(int),(X*(W-1)).astype(int)); n=n[I]
        dai=np.exp(-((y-y0)/rong)**2); m=mem(n*.75+dai*.45,.66,.86)*np.clip(dai*1.6,0,1); ria=np.clip(m-np.roll(m,-14,0),0,1)
        c=c*(1-(m*dam)[...,None])+np.array((.008,.011,.02))*(m*dam)[...,None]; c=c+(ria*vien)[...,None]*np.array((.28,.55,.66))*(.35+1.4*np.exp(-((x-mx)/.22)**2))[...,None]
    lay(9,14,31,.6,.2,.92,.45); lay(12,22,41,.37,.085,.85,.8); lay(16,30,51,.2,.06,.7,.55)
    # sam chop
    S_=2; im=Image.new('L',(W*S_,H*S_),0); dr=ImageDraw.Draw(im); r_=np.random.RandomState(17)
    def set_(p,q,w,sau_=6):
        pts=[np.array(p,float),np.array(q,float)]
        for k in range(sau_):
            moi=[pts[0]]
            for a,b in zip(pts[:-1],pts[1:]): v=b-a; moi+=[(a+b)/2+np.array((-v[1],v[0]))*r_.uniform(-.22,.22),b]
            pts=moi
        for i,(a,b) in enumerate(zip(pts[:-1],pts[1:])): dr.line([tuple(a),tuple(b)],fill=255,width=max(1,int(w*(1-.6*i/len(pts)))))
        return pts
    for x0,y0,x1,y1,w in((.22,.66,.3,.05,9),(.81,.6,.73,.03,8),(.9,.5,.99,.18,5)):
        p=set_((x0*W*S_,y0*H*S_),(x1*W*S_,y1*H*S_),w)
        for i in(14,28,40): a=p[i]; set_(a,a+np.array((r_.uniform(-.06,.06)*W*S_,-r_.uniform(.05,.13)*H*S_)),w*.45,5)
    im=im.resize((W,H),Image.LANCZOS); loi=np.asarray(im,np.float32)/255; q1=np.asarray(im.filter(ImageFilter.GaussianBlur(7)),np.float32)/255; q2=np.asarray(im.filter(ImageFilter.GaussianBlur(45)),np.float32)/255
    c+=loi[...,None]*np.array((.85,.97,1.))+np.minimum(q1*2.4,1)[...,None]*np.array((.2,.5,.75))+np.minimum(q2*7,1)[...,None]*np.array((.07,.16,.28))
    # sao thua
    s=r_.rand(H,W); c+=((s>.9993)&(y>.3))[...,None]*.5
    return np.clip(c,0,1)
def nen_bien():
    W=int(960*NHANH)
    m,b,nt=mat('troi',(0,0,0),0,1); t=nt.nodes.new('ShaderNodeTexImage'); t.image=anh('troi',troi_()); nt.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1
    # phong troi: mat phang dung o xa, uv phu kin khung
    cd.type='PERSP'; cd.lens=44; cd.sensor_fit='VERTICAL'; cd.sensor_height=36; cd.dof.use_dof=False; cd.clip_end=400; cam.location=(0,-11,3.0); cam.rotation_euler=(Vector((0,0,2.9))-cam.location).to_track_quat('-Z','Y').to_euler()
    V=[(-60,70,-2),(60,70,-2),(60,70,62),(-60,70,62)]; me=bpy.data.meshes.new('troi'); me.from_pydata(V,[],[(0,1,2,3)]); u=me.uv_layers.new()
    for i,l in enumerate(me.loops): u.data[i].uv=[(0,0),(1,0),(1,1),(0,1)][i]
    add('nenvat',me,m)
    # bien: luoi song nhieu huong, nuoc den boc guong
    NX,NY=700,900; gx=np.linspace(-1,1,NX); ty=np.linspace(0,1,NY); Y=-12+83*ty**2.2; X=gx[None,:]*(8+Y[:,None]*.75); Y=Y[:,None]*np.ones((1,NX)); Z=np.zeros_like(X); r_=np.random.RandomState(3)
    for i in range(34):
        L=r_.uniform(.35,4.5); a=r_.uniform(-.9,.9)+math.pi/2; kx,ky=math.cos(a)*2*math.pi/L,math.sin(a)*2*math.pi/L; ph=r_.uniform(0,6.28); s=np.sin(X*kx+Y*ky+ph); Z+=(1-np.abs(s))**1.6*.014*L**.85
    Z-=Z.mean(); Z*=1.15
    V=np.stack([X,Y,Z-.55],-1).reshape(-1,3); me=bpy.data.meshes.new('bien'); me.from_pydata(V.tolist(),[],mat_luoi(NY,NX,False))
    o=add('nenvat',me,mat('bienm',(.003,.018,.026),0,.2,Specular_IOR_Level=.6)[0]); smooth(o)
    # da nhon hai ben
    da=vl('danen',(.014,.02,.028),0,.55,gi=(.002,.003,.005),sau=.4,canh_=.12,bump=1.)
    def nui(x,y,cao,r,seed):
        A,B=160,200; V=[]; r_=np.random.RandomState(seed); lech=r_.uniform(-.12,.12)
        for i in range(A):
            t=i/(A-1); bk=r*(1-t)**.55*(1+.25*math.sin(t*19+seed))+.02
            for j in range(B):
                a=2*math.pi*j/B; p=Vector((math.cos(a)*1.7+seed,math.sin(a)*1.7,t*cao*.9)); n=noise.fractal(p,.7,2.,6); g=abs(noise.noise(Vector((a*5,seed,t*2.5)))); q=max(.01,bk*(1+.42*n-.3*(g<.12)*(1-g/.12)))
                V.append((x+lech*cao*t*t+math.cos(a)*q,y+math.sin(a)*q*.8,-.8+t*cao+.08*n))
        me=bpy.data.meshes.new('nui'); me.from_pydata(V,[],mat_luoi(A,B)); o=add('nenvat',me,da)
    for x,y,cao,r,s in((-4.7,6,6.6,1.25,2),(-3.4,8,3.3,.9,5),(-6.3,13,8.5,2.1,9),(5.0,8,7.6,1.45,4),(3.9,12,3.6,1.1,8),(7.6,18,8,2.4,12),(-9,28,7,3,6),(10,34,9,3.5,3),(-2.0,40,2.6,2.0,7)): nui(x,y,cao,r,s)
    wd=bpy.data.worlds.new('wn'); S.world=wd; wd.use_nodes=True; bg=next(n for n in wd.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.008,.018,.034,1); bg.inputs[1].default_value=1
    area((-9,8,9),(-4,7,2),3,900,(.35,.65,1)); area((11,10,8),(5,9,2),3,1200,(.35,.65,1)); area((-7,3,1.4),(-4,8,1),2,160,(1,.45,.14)); area((8,4,1.6),(5,9,2),2,180,(1,.45,.14))
    S.render.resolution_x=S.render.resolution_y=W; S.render.film_transparent=False; S.render.image_settings.color_mode='RGB'; S.render.image_settings.color_depth='8'; S.view_settings.view_transform='Standard'; S.cycles.samples=max(12,int(72*NHANH)); S.cycles.max_bounces=4
    if os.environ.get('LUONG'): S.render.threads_mode='FIXED'; S.render.threads=int(os.environ['LUONG'])
    S.render.filepath=f'{RA}/nen.png'; bpy.ops.render.render(write_still=True); print('XONG nen',flush=True)
NEN['nen']=nen_bien
def suong(ten,y0,day,dam,mau,seed):  # dai suong muc lop mong
    W=640; x,y=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,W)); n=fbm(W,W,6,14,seed); song=(fbm(W,W,5,1,seed+9)-.5)*.14
    m=np.exp(-((y-y0-song)/day)**2)*mem(n,.34,.72); ria=np.clip(m-np.roll(m,8,0),0,1)
    c=np.array(mau)[None,None]*(.55+.9*n)[...,None]+ria[...,None]*np.array((.3,.45,.55))
    Image.fromarray((np.dstack([np.clip(c,0,1),np.clip(m*dam,0,1)])*255).astype(np.uint8),'RGBA').save(f'{RA}/{ten}.png'); print('XONG',ten,flush=True)
NEN['may1']=lambda: suong('may1',.7,.06,.95,(.13,.22,.33),61)
NEN['may2']=lambda: suong('may2',.95,.075,.92,(.04,.075,.12),71)
def bui():  # tan lua vang bay
    W=640; im=Image.new('RGBA',(W,W),(0,0,0,0)); d=ImageDraw.Draw(im); r_=np.random.RandomState(21)
    for i in range(70):
        x,y=r_.uniform(8,W-8),r_.uniform(8,W-8); r=r_.uniform(.8,2.6); dx=r_.uniform(-6,6); col=(255,int(r_.uniform(130,215)),60)
        d.line([(x,y),(x+dx,y+r*r_.uniform(2,6))],fill=(*col,110),width=max(1,int(r))); d.ellipse([x-r,y-r,x+r,y+r],fill=(*col,235))
    q=im.filter(ImageFilter.GaussianBlur(4)); q.alpha_composite(im); q.save(f'{RA}/bui.png'); print('XONG bui',flush=True)
NEN['bui']=bui
def xu():  # dong tien vang co roi o sanh
    r_=random.Random(5)
    for x,z,k in((-2.0,3.9,.27),(1.9,3.5,.32),(-1.25,2.9,.20),(2.15,2.2,.22),(-2.05,1.9,.34),(1.3,1.1,.20),(-1.6,.6,.24),(2.0,.4,.30),(.3,4.0,.18)):
        o=dong_tien((x,0,z),k,r_.uniform(-1,1),r_.uniform(-.7,.7),(.9,.55,.12),(.2,.1,.02)); o.data.transform(Matrix.Translation((x,0,z))@Matrix.Rotation(r_.uniform(-.8,.8),4,'Z')@Matrix.Translation((-x,0,-z)))
    nuong([o for o in S.objects if o.type=='MESH']); W=int(640*NHANH)
    cd.type='ORTHO'; cd.sensor_fit='HORIZONTAL'; cd.ortho_scale=4.9; cd.dof.use_dof=False; cam.location=(0,-20,2.1); cam.rotation_euler=(math.pi/2,0,0); cd.clip_end=100
    the_gioi3(True); den_(Vector((0,0,2.1)),5.)
    S.render.resolution_x=S.render.resolution_y=W; S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Khronos PBR Neutral'; S.cycles.samples=32
    if os.environ.get('LUONG'): S.render.threads_mode='FIXED'; S.render.threads=int(os.environ['LUONG'])
    S.render.filepath=f'{RA}/xu.png'; bpy.ops.render.render(write_still=True); print('XONG xu',flush=True)
NEN['xu']=xu
