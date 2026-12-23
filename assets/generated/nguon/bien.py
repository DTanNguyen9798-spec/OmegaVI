# Nen day bien (doc / ngang) va sung cho Me Luoi Day. python bien.py <rong_px> <out.png> doc|ngang|sungN
import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'khoi.py')).read())
import numpy as np
LOAI=MODE; random.seed(7)
def m_(n,c,metal=0,rough=.4,e=0,**k):
    return mat(n,c,metal,rough,Emission_Color=(*c,1),Emission_Strength=e,**k)[0]
def may(rx,ry,scale,loc,look):
    cd.type='ORTHO'; cd.sensor_fit='AUTO'; cd.ortho_scale=scale; cd.dof.use_dof=False; cam.location=loc; cam.rotation_euler=(Vector(look)-cam.location).to_track_quat('-Z','Y').to_euler()
    S.render.resolution_x=rx; S.render.resolution_y=ry; S.cycles.samples=28; S.cycles.max_bounces=4
if LOAI in('doc','ngang'):
    W,H=(6,12.6) if LOAI=='doc' else (14,8.4)
    may(int(sys.argv[1]),int(int(sys.argv[1])*H/W),max(W,H),(0,-20,H/2),(0,0,H/2))
    # troi nuoc: tam phang phat sang chuyen mau
    m,b,nt=mat('nuocxa',(0,0,0),0,1); tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'],sp.inputs[0])
    rp=nt.nodes.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].position=.05; e[0].color=(.002,.014,.04,1); e[1].position=.5; e[1].color=(.002,.05,.14,1); e.new(.8).color=(.004,.17,.33,1); e.new(1).color=(.08,.55,.72,1)
    nt.links.new(sp.outputs['Y'],rp.inputs[0]); em=nt.nodes.new('ShaderNodeEmission'); nt.links.new(rp.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,4,H/2),rotation=(math.radians(90),0,0)); p=bpy.context.object; p.scale=(W*1.1,H*1.05,1); p.data.materials.append(m)
    cat=da_=m_('cat',(.35,.22,.07),0,.8,.03)
    for i in range(46):
        x=R(-W/2,W/2); ball(R(.5,1.3),(x,R(-.2,2.2),R(-.75,-.25)),cat,'cat',seg=32,sc=(1.3,1,.45))
    xa=m_('xa',(.004,.05,.11),0,.9,.6); xa2=m_('xa2',(.003,.03,.08),0,.9,.6)
    for i in range(16): ball(R(.6,1.6),(R(-W/2,W/2),3.4,R(-.2,.7)),random.choice((xa,xa2)),'nui',seg=24,sc=(.8,.3,R(1,1.9)))
    da=m_('da',(.02,.035,.07),0,.75)
    for s in(-1,1):
        for i in range(9):
            x=s*(W/2-R(-.1,1.0)); ball(R(.35,.8),(x,R(.3,1.6),R(.0,1.0)),da,'da',seg=24,sc=(1,.8,.8))
    mau=[m_('sh%d'%i,c,0,.35,e) for i,(c,e) in enumerate((((.9,.03,.12),.18),((1,.28,.01),.16),((.45,.02,.6),.2),((.95,.55,.02),.12),((.02,.55,.45),.18),((1,.12,.35),.18)))]
    def nhanh(p,d,r,sau,m):
        q=p+d*R(.35,.6); ong('san',[p,(p+q)/2+Vector((R(-.1,.1),0,0)),q],[r,r*.85,r*.65],m,10); ball(r*.66,q,m,'san',seg=10)
        if sau>0:
            for _ in range(2): nhanh(q,(d+Vector((R(-.8,.8),R(-.3,.3),R(-.1,.5)))).normalized(),r*.66,sau-1,m)
    for s in(-1,1):
        for i in range(5):
            x=s*(W/2-R(.15,1.5 if LOAI=='doc' else 3.2)); nhanh(Vector((x,R(-.5,1),R(.0,.5))),Vector((-s*R(0,.3),0,1)).normalized(),R(.09,.16),3,mau[(i+(s>0)*3)%6])
        for i in range(3):  # hai quy
            c=Vector((s*(W/2-R(.4,1.8)),-.8,R(.05,.35))); m=random.choice(mau)
            for k in range(24): a=k*.262; ong('hq',[c,c+Vector((math.cos(a)*.22,R(-.1,.1),.18+abs(math.sin(a))*.2)),c+Vector((math.cos(a)*.42,R(-.15,.15),.22+R(0,.25)))],[.045,.035,.02],m,8)
    rong=m_('rong',(.01,.3,.1),0,.5,.2)
    for i in range(34):
        s=random.choice((-1,1)); x=s*(W/2-R(0,W*.22)); h=R(1,3.6 if LOAI=='doc' else 3); ph=R(0,6)
        ong('rg',[(x+.16*math.sin(ph+t*5)*t,R(.8,2.5) if t==0 else 1.6,t*h) for t in [j/6 for j in range(7)]],[.07,.08,.075,.065,.05,.03,.006],rong,8)
    # ruong vang va xu
    vang=m_('vg',(1,.6,.08),1,.22,.06); go_=m_('go',(.13,.035,.008),0,.45)
    cx=-W*.27 if LOAI=='ngang' else -W*.2
    def hop(sz,loc,m,rot=(0,0,0)):
        bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=sz; bv=o.modifiers.new('b','BEVEL'); bv.width=.05; bv.segments=3; o.data.materials.append(m); return o
    hop((1.4,.8,.7),(cx,-.9,.35),go_); 
    for dx in(-.55,0,.55): hop((.12,.86,.76),(cx+dx,-.9,.35),vang)
    hop((1.4,.16,.75),(cx,-.45,1.0),go_,(math.radians(-18),0,0))
    for i in range(260):
        r=abs(R(-1,1)); x=cx+R(-1,1)*(.65 if i<150 else 1.7); z=(.72+R(0,.18)*(1-r)) if i<150 else R(.02,.16); y=-.9+R(-.3,.3) if i<150 else R(-1.6,-.6)
        bpy.ops.mesh.primitive_cylinder_add(radius=.11,depth=.04,vertices=20,location=(x,y,z),rotation=(R(-.9,.9),R(-.9,.9),0)); bpy.context.object.data.materials.append(vang)
    for i,c in enumerate(((.9,.02,.05),(.02,.5,.9),(.02,.8,.2),(.6,.05,.9))): ball(.12,(cx-.45+i*.3,-1.2,.92),m_('ng%d'%i,c,.2,.05,.5),'ngoc',seg=8,sc=(1,1,.85))
    cot=m_('cot',(.05,.16,.2),0,.7,.12)
    for dx,h in((W*.3,3.4),(W*.4,2.1)):
        bpy.ops.mesh.primitive_cylinder_add(radius=.32,depth=h,vertices=14,location=(dx,2.6,h/2),rotation=(0,math.radians(7),0)); bpy.context.object.data.materials.append(cot); hop((.9,.8,.22),(dx+h*.06,2.6,h+.1),cot,(0,math.radians(7),0))
    area((-2,-6,H),(0,0,0),5,500,(.55,.85,1)); area((W/2,-4,3),(cx,0,0),2,150,(1,.75,.4)); area((cx,-3,2.4),(cx,-.9,.5),1,60,(1,.7,.25)); the_gioi((.03,.14,.25),.9)
else:  # sung: nhin thang tu tren, nong huong len
    lv=int(LOAI[4:]); c={1:(.0,.45,.9),2:(.02,.6,.2),3:(.9,.35,.0),4:(.75,.01,.04)}[lv]
    may(int(sys.argv[1]),int(sys.argv[1]),3,(0,-8,2.6),(0,0,0))
    cd.ortho_scale=3
    vang=m_('vg',(1,.62,.1),1,.18,.05); men=m_('men',c,.35,.15,.12); toi=m_('toi',(.015,.01,.04),.6,.3); sang=m_('sang',c,0,.1,2.5)
    def tru(r,z0,z1,m,x=0,y=0,r2=None):
        bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=z1-z0,vertices=40,location=(x,y,(z0+z1)/2)); o=bpy.context.object; bv=o.modifiers.new('b','BEVEL'); bv.width=.03; bv.segments=3; o.data.materials.append(m); smooth(o)
    kim=m_('kim',(.35,.45,.55),1,.22,.03); kinh=m_('kinh',c,.1,.04,1.4)
    def hop(sz,loc,m,ry=0):
        bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=(0,ry,0)); o=bpy.context.object; o.scale=sz; bv=o.modifiers.new('b','BEVEL'); bv.width=.035; bv.segments=3; o.data.materials.append(m); return o
    def banh(x,z,r,y=.25):  # banh rang hai ben
        tor(r,r*.16,(x,y,z),vang,(math.radians(90),0,0),'br'); tor(r*.55,r*.09,(x,y-.05,z),kim,(math.radians(90),0,0),'br'); ball(r*.2,(x,y-.1,z),sang,'br')
        for k in range(12): a=k*.524; hop((r*.22,r*.2,r*.22),(x+math.cos(a)*r*1.14,y,z+math.sin(a)*r*1.14),vang,-a)
        for k in range(4): a=k*.785; hop((r*1.5,r*.1,r*.1),(x,y,z),kim,a)
    for s_ in(-1,1):
        banh(s_*(.72+.08*(lv>2)),-.12,.2+.035*lv)
        hop((.34,.3,.24),(s_*.46,.05,-.05),kim); hop((.2,.34,.1),(s_*.46,0,.12),vang)
        ong('ong',[(s_*.5,-.2,-.15),(s_*.62,-.25,.25),(s_*.34,-.25,.55),(s_*.2,-.2,.62)],[.05,.05,.045,.04],kim,10); ball(.065,(s_*.62,-.26,.25),sang,'ong')
        if lv>=2:  # dan dan rocket
            for k in range(min(lv,3)):
                x=s_*(.5+k*.12); tru(.05,.2,.55-.05*k,m_('rk',(.8,.02,.02),.4,.2,.15),x,.1); tru(.05,.55-.05*k,.72-.05*k,vang,x,.1,r2=.003)
    nong={1:[0],2:[-.17,.17],3:[-.27,0,.27],4:[0]}[lv]
    for x in nong:
        w={1:.2,2:.14,3:.12,4:.25}[lv]; top=1.18+(.16 if x==0 and lv==3 else 0)
        tru(w*.8,0,top-.2,kim,x); tru(w,.3,top-.45,kinh,x)
        for z in(.3,.5,.7,top-.45): tru(w*1.14,z-.035,z+.035,vang,x)
        for d in(-1,1): hop((.035,.06,top-.6),(x+d*w*1.1,-.05,(top-.15)/2+.1),vang)
        tru(w*1.15,top-.3,top-.14,men,x); tru(w*1.3,top-.14,top,vang,x,r2=w*1.5); tru(w*.85,top-.02,top+.012,sang,x)
    ball(.46,(0,0,-.02),men,'de',sc=(1.05,.75,.85)); tor(.46,.075,(0,0,-.02),vang,(0,0,0),'de'); tor(.29,.06,(0,-.38,.02),vang,(math.radians(80),0,0),'de'); ball(.22,(0,-.36,.02),sang,'loi')
    tor(.6,.09,(0,0,-.42),vang,(0,0,0),'de'); tor(.6,.05,(0,0,-.5),kim,(0,0,0),'de')
    for k in range(9): a=math.pi+k*math.pi/8; ball(.05,(math.cos(a)*.6,math.sin(a)*.6,-.42),sang,'de')
    for s_ in(-1,1):
        if lv>=3: ong('canh',[(s_*.45,.1,.2),(s_*.9,.1,.35),(s_*1.1,.1,.75),(s_*.95,.1,1.05)],[.12,.1,.055,.004],vang,12); ong('canh3',[(s_*.6,.12,.28),(s_*1.2,.12,.3),(s_*1.36,.12,.62)],[.07,.05,.004],vang,10)
    if lv==4:  # dau rong om nong
        for s_ in(-1,1):
            ong('sung',[(s_*.2,-.2,1.02),(s_*.55,-.2,1.14),(s_*.62,-.2,1.5)],[.085,.05,.004],vang,10); ong('rau',[(s_*.2,-.3,.85),(s_*.55,-.3,.75),(s_*.62,-.3,.45),(s_*.82,-.3,.5)],[.035,.03,.02,.005],vang,8)
            ball(.085,(s_*.15,-.27,.9),m_('mat',(1,.8,.05),0,.05,3),'mat'); ong('may',[(s_*.05,-.32,.98),(s_*.2,-.32,1.04),(s_*.36,-.3,1.0)],[.04,.055,.015],vang,10)
            for k in range(3): ong('nanh',[(s_*(.05+k*.07),-.34,.72),(s_*(.06+k*.07),-.36,.6)],[.028,.002],m_('ng',(1,.95,.85),0,.15,.2),8)
    area((-3,-4,4),(0,0,0),2,220,(1,.97,.9)); area((3,-2,1),(0,0,0),1.5,80,(.4,.8,1)); area((0,3,2),(0,0,0),2,150,(1,.6,.9)); the_gioi((.1,.25,.4),.9)
    S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'
S.view_settings.view_transform='Khronos PBR Neutral'; S.render.filepath=OUT; bpy.ops.render.render(write_still=True)
