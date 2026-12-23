# Dau rong, dau ho phu dieu su trang men vang nhin thang. dausu.py <px> <spp> <ra.png> rong|ho [idle|joy|tear]
import os,sys
A=sys.argv[:]; PX,SPP,RA,CON=int(A[1]),int(A[2]),A[3],A[4]
NG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../nguon'); sys.argv=[A[0],str(PX),RA,'tinh']
exec(open(NG+'/lib.py').read()); exec(open(NG+'/khoi.py').read())
import numpy as np
SU=(.86,.84,.80); VG=(1,.56,.13)
su=mat('su',SU,0,.22,Coat_Weight=.8,Coat_Roughness=.08,Subsurface_Weight=.12,Subsurface_Scale=.05)[0]
vang=mat('vangsang',VG,1,.2)[0]
def xanhsu(t): return tron(SU,(.10,.27,.50),t)
def khoi2(ten,ds,mau,noi=None,vx=.03,rough=.24,lam=5):   # mau(p,n)->(mau,kimloai); noi(p,n)->do cao cham khac
    bm=bmesh.new()
    for c,r,rot in ds: bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1,matrix=Matrix.Translation(c)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*r,1)))
    me=bpy.data.meshes.new(ten); bm.to_mesh(me); bm.free(); o=add(ten,me,None)
    q=o.modifiers.new('r','REMESH'); q.mode='VOXEL'; q.voxel_size=vx; q=o.modifiers.new('s','SMOOTH'); q.iterations=lam; q.factor=.6
    m2=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=m2
    nn=[v.normal.copy() for v in m2.vertices]; P=[v.co.copy() for v in m2.vertices]
    a=m2.color_attributes.new('mau','FLOAT_COLOR','POINT'); k=m2.attributes.new('kl','FLOAT','POINT')
    for i,(p,n) in enumerate(zip(P,nn)):
        c,g=mau(p,n); a.data[i].color=(*c,1); k.data[i].value=g
        if noi: m2.vertices[i].co=p+n*noi(p,n)
    m,b,nt=mat('m'+ten,(1,1,1),0,rough,Coat_Weight=.8,Coat_Roughness=.08); x=nt.nodes.new('ShaderNodeAttribute'); x.attribute_name='mau'; nt.links.new(x.outputs[0],b.inputs['Base Color']); y=nt.nodes.new('ShaderNodeAttribute'); y.attribute_name='kl'; nt.links.new(y.outputs['Fac'],b.inputs['Metallic'])
    # khe sau am mau hon: nhin ra net cham
    ao=nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.28; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.15; cr.color_ramp.elements[0].color=(*KHE,1); cr.color_ramp.elements[1].position=.8
    nt.links.new(ao.outputs['AO'],cr.inputs[0]); nt.links.new(x.outputs[0],mx.inputs[6]); nt.links.new(cr.outputs[0],mx.inputs[7]); nt.links.new(mx.outputs[2],b.inputs['Base Color'])
    m2.materials.clear(); m2.materials.append(m); smooth(o); return o
def men(t,c,c2,r=.24):   # men doi mau theo chieu cao vat, khe toi
    m,b,nt=mat(t,c,0,r,Coat_Weight=.8,Coat_Roughness=.08); ao=nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.25; cr=nt.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.12; e[0].color=(*c2,1); e[1].position=.85; e[1].color=(*c,1); nt.links.new(ao.outputs['AO'],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color']); return m
def mat2(c,r,ngang=1,doc=.42,mau_=(1,.42,.01)):
    x,y,z=c; ball(r,c,den_('lt'+str(x),(.9,.82,.6),.06,Coat_Weight=1),'m',seg=40)
    ball(r*.70,(x,y-r*.52,z),mat('tm'+str(x),mau_,0,.05,Coat_Weight=1,Emission_Color=(*mau_,1),Emission_Strength=.45)[0],'m',seg=40)
    ball(r*.34,(x,y-r*1.06,z),den_('cn'+str(x),(.004,.001,0),.03,Coat_Weight=1),'m',sc=(doc,.5,1),seg=24)
    ball(r*.12,(x-r*.24,y-r*1.28,z+r*.3),mat('sg'+str(x),(1,1,1),0,.1,Emission_Color=(1,1,1,1),Emission_Strength=3)[0],'m',seg=12)
def bom(goc,dau,r,m,cong=.25,lech=0): # mot lon long: goc phinh, dau nhon, uon chu S
    g,d=Vector(goc),Vector(dau); v=d-g; n=Vector((-v.z,0,v.x)).normalized()*v.length*cong
    return ong('long',[g,g+v*.35+n*.5+Vector((0,-.10,0)),g+v*.72+n*.35+Vector((0,-.05,0)),d+Vector((0,lech,0))],[r*.75,r,r*.62,.006],m,12)
nanh=den_('nanh',(.97,.93,.80),.12,Coat_Weight=1)
if CON=='ho':
    KHE=(.40,.24,.16)
    def soc_(p):
        x,y,z=p; ax=abs(x); n=noise.noise(Vector((x*2.2,y*2.2,z*2.2)))
        if ax<.075+.03*n and .62<z<1.05: return 1
        for z0,w in((.70,.27),(.84,.36),(.98,.30)):
            if abs(z-z0-ax*ax*.9-.02)<.030*(1-(ax/w)**2)+.004 and ax<w and y<.2: return 1
        if .38<ax<.75 and z>.62 and abs(math.sin((z*.8+ax*1.5)*8.5+n))>.90: return 1
        if ax>.62+.1*n and -.62<z<.55:
            q=math.sin((z+ax*.30+n*.10)*11.5)
            if q>.80-.25*min(1,(ax-.62)*2.5): return 1
        return 0
    def mau(p,n):
        s=soc_(p); h=max(0,1-((abs(p.x)/.5)**2+((p.z+.32)/.3)**2))
        return ((VG if s else tron(SU,(.90,.72,.62),h*.5)),1.0 if s else 0.0)
    def noi(p,n):
        x,y,z=p; ax=abs(x); a=math.atan2(z+.15,ax+.001); r=math.hypot(ax,z+.15)
        f=.016*math.sin(a*44+3.5*noise.noise(Vector((x*3,y*3,z*3)))*2+r*5)*max(0,min(1,(r-.45)*2.2))
        return f+(-.020 if soc_(p) else 0)
    ds=[((0,.1,.12),(1.0,.85,.98),(0,0,0)),((0,-.30,.55),(.80,.60,.46),(0,0,0)),((0,-.25,-.55),(.60,.60,.42),(0,0,0))]
    for s in(-1,1): ds+=[((s*.72,-.12,-.22),(.55,.52,.56),(0,s*.3,0)),((s*.255,-.98,-.34),(.335,.36,.27),(0,s*-.12,0)),((s*.40,-.76,.43),(.36,.26,.15),(0,s*-.36,0)),((s*.78,.05,.92),(.33,.16,.34),(0,s*.55,0)),((s*.20,-.86,.12),(.15,.32,.30),(0,s*.12,0))]
    ds+=[((0,-.98,.02),(.20,.34,.40),(.12,0,0)),((0,-.86,-.80),(.32,.34,.19),(0,0,0))]
    khoi2('ho',ds,mau,noi,.018,lam=8)
    khoi2('muiho',[((0,-1.36,-.07),(.20,.12,.08),(0,0,0)),((s_*.12,-1.33,-.09),(.10,.12,.075),(0,0,0)) if False else ((0,-1.37,-.15),(.10,.10,.11),(0,0,0))]+[((s*.13,-1.32,-.085),(.095,.11,.07),(0,0,0)) for s in(-1,1)],lambda p,n:((.45,.055,.05),0),None,.015,.18)
    dm_=men('longho',(.88,.86,.82),(.50,.34,.24)); random.seed(3)
    for s in(-1,1):
        ball(.19,(s*.79,-.10,.93),den_('tai'+str(s),(.70,.30,.24),.5),'tai',sc=(.85,.3,1.05)).rotation_euler=(0,s*.55,0)
        for i in range(5): bom((s*(.70+.02*i),-.14,.80+.02*i),(s*(.66+.07*i),-.26,1.06+.02*abs(2-i)),.045,dm_,.1*s)
        mat2((s*.385,-.86,.20),.165,1,.75)
        ong('mv',[(s*.13,-1.06,.10),(s*.26,-1.10,.30),(s*.45,-1.09,.375),(s*.66,-.93,.36)],[.012,.045,.05,.008],vang)     # mi tren vang
        ong('mv',[(s*.13,-1.07,.09),(s*.30,-1.09,.05),(s*.48,-1.05,.08),(s*.62,-.93,.30)],[.012,.026,.028,.008],vang)
        ong('may',[(s*.10,-1.10,.36),(s*.32,-1.06,.56),(s*.62,-.90,.68),(s*.88,-.60,.66)],[.05,.095,.08,.01],su)
        # vanh long ma: ba lop, xoe ra va xuong
        for lop,(r0,r1,n_,rr) in enumerate(((.98,1.55,11,.15),(.88,1.30,10,.135),(.76,1.06,9,.115))):
            for i in range(n_):
                a=math.radians(34-118*i/(n_-1))+R(-.04,.04); k=R(.92,1.06)*(1+.12*math.sin(i*2.1)); y=.12-.20*lop
                bom((s*r0*.80*math.cos(a),y,-.06+r0*.80*math.sin(a)),(s*r1*k*math.cos(a-.16),y+.12,-.10+r1*k*math.sin(a-.16)*1.02),rr,vang if (i*2+lop)%7==3 else dm_,-s*.13)
        for i in range(3): ong('rau',[(s*.30,-1.28,-.30-.09*i),(s*.85,-1.42,-.26-.15*i),(s*1.45,-1.15,-.36-.25*i)],[.018,.013,.003],vang,8)
        for i in range(6): ball(.022,(s*(.15+.085*(i%3)),-1.325+.02*(i%3),-.27-.085*(i//3)),den_('cham'+str(s*i),(.25,.12,.05),.4),'ch',seg=10)
        ong('moi',[(0,-1.30,-.22),(s*.05,-1.31,-.40),(s*.24,-1.24,-.55),(s*.46,-1.0,-.50)],[.018,.022,.026,.012],den_('khe'+str(s),(.20,.03,.03),.4),10)
        ong('nanh',[(s*.215,-1.13,-.50),(s*.225,-1.20,-.68),(s*.20,-1.16,-.88)],[.075,.052,.004],nanh,14)
        ong('nanh',[(s*.15,-1.06,-.80),(s*.155,-1.13,-.70),(s*.145,-1.13,-.58)],[.045,.03,.003],nanh,12)
    ball(.30,(0,-.90,-.62),den_('hong',(.20,.012,.012),.4),'hong',sc=(.95,.7,.55)); ball(.15,(0,-1.06,-.70),den_('luoi',(.70,.10,.10),.25,Coat_Weight=.6),'luoi',sc=(1.1,.7,.45))
    for i in range(7): x=(i-3)*.13; bom((x,-.80,-.86),(x*1.35,-.74,-1.30-.12*(1-abs(i-3)/3)),.095,dm_,.10*(1 if x>0 else -1))
    for i in range(-2,3): ong('tn',[(i*.05,-1.18,-.505),(i*.05,-1.19,-.56)],[.022,.008],nanh,8)
    LK=(0,-13,1.0); TA=(0,0,-.13); CAO=3.45
else:
    KHE=(.10,.20,.34); random.seed(11)
    def vay_(p):   # vay ca so le theo mat
        u=math.atan2(p.x,-p.y+1.2)*13; v=(p.z*.9+p.y*.75)*7.5; r=math.floor(v); f=v-r; u2=u+.5*(r%2); g=u2-math.floor(u2)-.5; d=math.hypot(g*1.1,f-.15); return d
    def mau(p,n):
        h=max(0,min(1,(.35-p.z)*.5+.25+.35*noise.noise(p*1.7))); d=vay_(p); e=1 if .80<d<.90 and abs(p.x)>.22 and p.z>-.2 else 0
        return (tron(SU,(.22,.42,.62),h*.95+.35*max(0,min(1,(d-.45)*2.5))),0.0)
    def noi(p,n):
        d=vay_(p); return .045*(1-min(1,d))*(1 if p.y>-1.45 else max(0,(p.y+1.75)/.3))
    ds=[((0,.15,.30),(.80,.72,.66),(0,0,0)),((0,-.45,.05),(.56,.72,.40),(.12,0,0)),((0,-1.0,-.12),(.44,.55,.31),(.1,0,0)),((0,-1.42,-.12),(.42,.30,.25),(0,0,0))]
    for s in(-1,1): ds+=[((s*.44,-.42,.52),(.38,.32,.16),(0,s*-.42,0)),((s*.25,-1.58,.0),(.20,.19,.17),(0,0,0)),((s*.62,-.05,-.10),(.40,.46,.40),(0,0,0)),((s*.36,-1.25,-.26),(.17,.42,.15),(0,0,s*.12))]
    ds+=[((0,-.75,.33),(.16,.62,.14),(.42,0,0))]
    khoi2('rong',ds,mau,noi,.018,lam=8)
    l1=men('b1',(.86,.88,.90),(.16,.30,.48)); l2=men('b2',(.42,.60,.78),(.05,.13,.30)); l3=men('b3',(.12,.30,.56),(.02,.06,.18))
    hg=den_('hong',(.16,.006,.01),.35)
    khoi2('ham',[((0,-.85,-.78),(.40,.62,.15),(-.12,0,0)),((0,-1.28,-.80),(.28,.25,.13),(0,0,0)),((0,-.2,-.62),(.58,.5,.3),(0,0,0))],lambda p,n:(tron(SU,(.25,.45,.65),.35),0.0),None,.026)
    ball(.42,(0,-.75,-.52),hg,'hong',sc=(.95,1.45,.55)); ong('luoi',[(0,-.4,-.62),(0,-1.0,-.60),(0,-1.42,-.62),(0,-1.60,-.74)],[.20,.17,.12,.02],den_('luoi',(.72,.07,.09),.22,Coat_Weight=.8))
    for s in(-1,1):
        mat2((s*.40,-.66,.33),.185,1,.36)
        ong('mv',[(s*.13,-.98,.22),(s*.28,-.96,.43),(s*.50,-.88,.52),(s*.72,-.62,.56)],[.012,.045,.05,.01],vang); ong('mv',[(s*.16,-.96,.20),(s*.34,-.92,.14),(s*.54,-.84,.19),(s*.68,-.64,.46)],[.012,.026,.028,.01],vang)
        # may lua
        for i,(a,b,r) in enumerate((((.16,-.95,.44),(.62,-.55,1.02),.11),((.36,-.88,.55),(.92,-.45,.98),.11),((.55,-.75,.58),(1.12,-.35,.82),.10))): bom((s*a[0],a[1],a[2]),(s*b[0],b[1],b[2]),r,l1 if i%2==0 else vang,-s*.22)
        # sung gac
        ong('sung',[(s*.30,.0,.80),(s*.46,.10,1.22),(s*.78,.22,1.62),(s*.98,.25,2.02),(s*.90,.20,2.32)],[.15,.125,.10,.065,.006],vang,18)
        ong('sung',[(s*.60,.14,1.42),(s*.95,.05,1.52),(s*1.28,.05,1.78)],[.085,.06,.005],vang,14); ong('sung',[(s*.86,.22,1.75),(s*.66,.16,2.0),(s*.62,.14,2.22)],[.06,.04,.004],vang,14)
        for i in range(5): tor(.128-.012*i,.016,(s*(.335+.05*i),.03+.03*i,.93+.10*i),vang,(0,s*.40,0),'van')
        # tai
        bom((s*.72,-.02,.42),(s*1.42,.10,.74),.17,l2,-s*.12); bom((s*.74,-.10,.42),(s*1.26,-.02,.62),.085,den_('taitrong'+str(s),(.75,.45,.40),.4),-s*.12)
        # lo mui, moi
        ball(.085,(s*.24,-1.735,.02),den_('lm'+str(s),(.03,.01,.015),.5),'lm',sc=(1.1,.55,.8),seg=20); ong('vm',[(s*.10,-1.72,-.02),(s*.17,-1.76,.12),(s*.31,-1.74,.13),(s*.40,-1.62,.02)],[.02,.034,.034,.012],vang,10)
        ong('moi',[(0,-1.70,-.22),(s*.26,-1.62,-.30),(s*.46,-1.28,-.36),(s*.58,-.75,-.30),(s*.70,-.30,-.12)],[.032,.045,.045,.04,.012],vang)
        ong('moi',[(0,-1.53,-.80),(s*.24,-1.42,-.72),(s*.38,-1.05,-.66),(s*.52,-.55,-.55)],[.028,.036,.036,.02],vang)
        ong('nanh',[(s*.30,-1.52,-.28),(s*.33,-1.60,-.52),(s*.30,-1.55,-.78)],[.075,.05,.004],nanh,14); ong('nanh',[(s*.22,-1.40,-.76),(s*.235,-1.47,-.60),(s*.215,-1.44,-.42)],[.055,.036,.004],nanh,12)
        for i in range(5): x,y=.10+.055*i if i<2 else .40+.03*(i-2),-1.62 if i<2 else -1.36+.18*(i-2); rr=.030; ong('r',[(s*x,y,-.27),(s*x,y,-.38)],[rr,.004],nanh,8)
        # rau dai vang uon
        ong('rau',[(s*.36,-1.58,-.10),(s*.78,-1.75,.08),(s*1.18,-1.55,-.14),(s*1.38,-1.3,-.62),(s*1.70,-1.1,-.70),(s*1.86,-1.05,-.42)],[.058,.05,.042,.034,.02,.004],vang,12)
        # bom hai ben, nhieu lop
        for lop,(r0,r1,n_,rr) in enumerate(((.92,1.78,9,.17),(.84,1.50,9,.155),(.72,1.22,8,.13))):
            for i in range(n_):
                a=math.radians(34-108*i/(n_-1)); k=R(.93,1.07)*(1+.10*math.sin(i*2.4+lop)); y=.42-.26*lop
                bom((s*r0*.80*math.cos(a),y,.02+r0*.72*math.sin(a)),(s*r1*k*math.cos(a+.10),y+.15,.02+r1*k*math.sin(a+.10)*.98),rr,(l1,l2,l1,l3,vang if lop==1 and i%4==1 else l1)[(i+lop*2)%5],s*.24*(1 if (i+lop)%2 else -1))
        for i in range(3): bom((s*(.10+.12*i),-1.32+.16*i,-.86),(s*(.14+.24*i),-1.12+.1*i,-1.36+.10*i),.10-.012*i,l1 if i%2==0 else l2,-s*.16)
    bom((0,-1.36,-.86),(0,-1.20,-1.46),.11,vang,.08)
    # dau gai giua tran, ngoc
    for i in range(4): y=-.30+i*.2; ong('gai',[(0,y-.08,.80+.05*i),(0,y,1.10+.12*i),(0,y+.12,1.32+.16*i)],[.13-.01*i,.075,.004],l1 if i%2 else vang,12)
    tor(.165,.03,(0,-.70,.70),vang,(math.pi/2-.35,0,0)); ball(.135,(0,-.70,.70),mat('ngoc',(.9,.02,.04),0,.02,Coat_Weight=1,Emission_Color=(1,.02,.04,1),Emission_Strength=.5)[0],'ngoc')
    for i in range(4): ong('song',[(s_*.10,-1.02-.15*i,.32-.10*i) if False else (-.11,-1.02-.14*i,.27-.075*i),(0,-1.06-.14*i,.345-.085*i),(.11,-1.02-.14*i,.27-.075*i)],[.012,.034,.012],vang,10)
    LK=(0,-13,2.6); TA=(0,0,.36); CAO=4.25
cd.dof.use_dof=False; cam.location=LK; cam.rotation_euler=(Vector(TA)-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=36*(Vector(TA)-cam.location).length/CAO
z=TA[2]
area((-3.2,-6,z+5),(0,-.5,z),1.6,330,(1,.96,.90)); area((4.5,-4,z+.5),(0,-.5,z),2,90,(1,.78,.5)); area((-4,3,z+2),(0,0,z),1.5,260,(.5,.8,1)); area((4,3,z+2.5),(0,0,z),1.5,260,(1,.7,.35)); area((0,-3,z-4),(0,-.5,z),2,40,(.6,1,.8))
wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=nt.nodes['Background']; bg.inputs[1].default_value=.42
g=nt.nodes.new('ShaderNodeTexGradient'); tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs[2].default_value=(0,math.pi/2,0); nt.links.new(tc.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],g.inputs[0]); cr=nt.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].color=(.02,.03,.05,1); e[1].color=(1,.9,.75,1); e.new(.45).color=(.10,.09,.10,1); e.new(.6).color=(.8,.72,.6,1); nt.links.new(g.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],bg.inputs[0])
S.render.resolution_x=S.render.resolution_y=PX; S.cycles.samples=SPP; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.15
S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; S.render.filepath=RA; bpy.ops.render.render(write_still=True); print('XONG')
