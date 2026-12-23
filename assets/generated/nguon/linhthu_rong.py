# Rong nguyen con (linhthu.py exec tep nay). Mat quay sang phai. Dau lay khoi dac c_rong cua cathuc/cathuc.py, doi chat lieu;
# than, chan, vay, bung, gai, bom, rau dung o day theo xuong.
HOP_RONG=(-5.75,5.75,-2.55,4.4)
# xuong song tu chop duoi den gay
_XUONG=[(-4.95,.15,1.75),(-5.45,.1,.95),(-5.0,0,.12),(-4.05,-.2,.05),(-3.25,0,.85),(-2.45,.3,1.4),(-1.6,.3,1.0),(-1.05,0,.1),(-.2,-.3,-.3),(.75,-.3,-.12),(1.2,-.1,.62),(.95,.1,1.45),(1.15,0,2.15),(1.8,-.15,2.38)]
_BK=[(0,.025),(.07,.075),(.18,.17),(.33,.31),(.52,.42),(.68,.47),(.8,.40),(.9,.31),(1,.29)]
def rong_vat():
    g=dict(vay=vl('vay',(.004,.035,.03),metal=.8,rough=.24,ngau=(.012,.115,.07),vien=(.72,.40,.09),coat=.5),
           da=vl('da',(.006,.022,.02),metal=.5,rough=.42),
           bung=vl('bung',(.5,.26,.055),metal=.75,rough=.36,thuoc=True),
           gai=vl('gai',(.6,.4,.2),metal=.35,rough=.3,thuoc=True,coat=.4),
           bom=vl('bom',(.5,.05,.01),rough=.3,thuoc=True,sang=.07),
           rau=vl('rau',(.85,.55,.16),metal=.85,rough=.26,sang=.06),
           vuot=vl('vuot',(.02,.012,.008),metal=.1,rough=.16,thuoc=True,coat=.8),
           chi=vl('chi',(.62,.36,.08),metal=1,rough=.28))
    g['me_vay']=me_vay('mv',g['vay'],nhon=.5)
    nt=g['da'].node_tree; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'); ge=nt.nodes.new('ShaderNodeNewGeometry'); vo=nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=17; nt.links.new(ge.outputs['Position'],vo.inputs['Vector'])
    bu=nt.nodes.new('ShaderNodeBump'); bu.invert=True; bu.inputs['Distance'].default_value=.05; bu.inputs['Strength'].default_value=1; nt.links.new(vo.outputs['Distance'],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    # ----- dau -----
    src=open(_D+'/cathuc/cathuc.py',encoding='utf8').read()
    # chi lay phan nan khoi va c_rong
    ns={'__file__':_D+'/cathuc/cathuc.py'}; cu=sys.argv; sys.argv=[cu[0],'1',A.ra+'/x','-']
    nguon=src.split('\n# ===== lop chuyen')[0].replace('bpy.ops.wm.read_factory_settings(use_empty=True)','pass')
    cabien=open(_D+'/cathuc/cabien.py',encoding='utf8').read().split('\nif TEN in F: chay(')[0]
    lib=open(_D+'/cathuc/lib.py',encoding='utf8').read().replace('bpy.ops.wm.read_factory_settings(use_empty=True)','pass')
    khoi_=open(_D+'/cathuc/khoi.py',encoding='utf8').read()
    nguon=nguon.replace("exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cabien.py'),encoding='utf8').read().split('\\nif TEN in F: chay(')[0])",'')
    cabien=cabien.replace("exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py'),encoding='utf8').read())",'').replace("exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'khoi.py'),encoding='utf8').read())",'')
    exec(lib+'\n'+khoi_+'\n'+cabien+'\n'+nguon,ns); sys.argv=cu
    ns['RM']=[(.004,.032,.028),(.02,.10,.06),(.16,.004,.004),(.55,.12,.01),(.62,.34,.07)]
    truoc=set(C.objects); ham=ns['c_rong'](); dau=[o for o in C.objects if o not in truoc and o.type=='MESH']; ns['nuong'](dau)
    bo={'bom','rongrau','song'}; giu=[]
    for o in dau:
        ten=o.name.split('.')[0]; mn=o.data.materials[0].name.split('.')[0] if o.data.materials else ''
        if ten in bo or (o in ham and ten=='ronghq' and mn in('doson','cam')) or (o in ham and mn=='vangr' and len(o.data.vertices)<4000): ham.discard(o); bpy.data.objects.remove(o); continue
        if mn=='nga': o.data.materials[0]=vl('rangd',(.72,.62,.42),rough=.22,coat=.7)
        if mn=='sung': o.data.materials[0]=vl('sungd',(.36,.22,.09),metal=.45,rough=.3,coat=.5)
        o['dau']=1; o['ham']=1 if o in ham else 0; o.data.use_fake_user=True; giu.append(o)
    g['dau']=[(o,o.matrix_world.copy(),o in ham) for o in giu]
    for o in giu: C.objects.unlink(o)
    return g
def ngoc_vl():  # ngoc xanh sau, tia dien sang ben trong
    m=vl('ngocm',(.002,.03,.09),rough=.04,coat=1); nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED')
    ge=N('ShaderNodeNewGeometry'); no=N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=5; no.inputs['Detail'].default_value=6; no.inputs['Distortion'].default_value=2.2; L(ge.outputs['Position'],no.inputs['Vector'])
    mr=N('ShaderNodeMapRange'); mr.inputs[1].default_value=.0; mr.inputs[2].default_value=.06; mr.inputs[3].default_value=1; mr.inputs[4].default_value=0
    su=N('ShaderNodeMath'); su.operation='SUBTRACT'; su.inputs[1].default_value=.5; L(no.outputs['Fac'],su.inputs[0]); ab=N('ShaderNodeMath'); ab.operation='ABSOLUTE'; L(su.outputs[0],ab.inputs[0]); L(ab.outputs[0],mr.inputs[0])
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.004,.07,.22,1); mx.inputs[7].default_value=(.55,.95,1,1); L(mr.outputs[0],mx.inputs[0]); L(mx.outputs[2],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=2.4; return m
def _xuong(pha):
    Q,dai=catmull(_XUONG,220); s=np.linspace(0,1,len(Q))
    env=(1-.8*muot(.72,1,s))*muot(0,.08,s)+.25*(1-muot(0,.08,s))
    Q[:,2]+=.2*np.sin(TAU*(s*1.6-pha))*env; Q[:,1]+=.1*np.cos(TAU*(s*1.6-pha))*env
    Q[:,0]+=.07*np.sin(TAU*(s*1.1-pha))*env
    nhip=muot(.75,1,s); Q[:,2]+=.1*np.sin(TAU*pha)*nhip; Q[:,0]+=.08*np.sin(TAU*pha+1.2)*nhip
    r=np.interp(s,[a for a,_ in _BK],[b for _,b in _BK])
    T=don_vi(np.gradient(Q,axis=0)); N=don_vi(np.stack([-T[:,2],np.zeros(len(T)),T[:,0]],1)); Sd=np.cross(T,N)
    return Q,r,T,N,Sd,s,dai
PHA_CHAN=(0,math.pi*.95,math.pi*1.25,math.pi*.3)
def rong(pha,g):
    Q,r,T,N,Sd,s,dai=_xuong(pha); n=len(Q); L=np.linspace(0,dai,n)
    def tai(l): return tuple(np.array([np.interp(l,L,a[:,k]) for k in range(3)]) for a in (Q,T,N,Sd))+(np.interp(l,L,r),)
    da=Da((-5.9,-1.9,-2.3),(3.2,1.7,3.0),.036)
    da.chuoi(Q[::4].tolist()+[Q[-1]],(np.r_[r[::4],r[-1]]*.93).tolist(),.05)
    # ----- chan -----
    w=math.sin(TAU*pha); w2=math.sin(TAU*pha+2.0)
    CHAN=[ # (vi tri tren song, lech ngang, khuyu, co tay, ban, huong ngon, gan hay xa)
        (.66,-.34,(-.25,-.42,-.55),(.5,-.72,-.62+.14*w),(.86,-.82,-.55+.18*w),(1,-.25,-.12),.0),
        (.69,.32,(.3,.3,-.75),(.25+.12*w2,.45,-1.35),(.55+.14*w2,.45,-1.5),(1,0,-.35),1),
        (.37,-.3,(.42,-.42,-.62),(-.28+.1*w2,-.55,-1.0),(-.02+.12*w2,-.6,-1.38),(1,-.1,-.45),0),
        (.40,.3,(.55,.32,-.45),(.05+.1*w,.42,-.92),(.35+.12*w,.45,-1.18),(1,0,-.3),1)]
    vuot_=[]; chi_chan=[]
    for ci,(si,ly,khuyu,co,ban_,huong,xa) in enumerate(CHAN):
        ph=TAU*pha+PHA_CHAN[ci]; grip=(.5+.5*math.sin(ph-1.6))**1.3
        i=int(si*(n-1)); goc=Q[i]-N[i]*r[i]*.45+V(0,ly,0); E=Q[i]+V(*khuyu)+V(math.sin(ph),0,math.cos(ph))*.09
        W_=Q[i]+V(*co)+V(math.sin(ph-.4),0,math.cos(ph-.4)*.8)*.22; P_=Q[i]+V(*ban_)+V(math.sin(ph-.8),0,math.cos(ph-.8)*.8)*.34; h=don_vi(V(*huong)+V(0,0,.35*math.cos(ph-1.2)))
        da.khuc(Q[i]-N[i]*r[i]*.3+V(0,ly*.6,0),goc+(E-goc)*.55,.3,.21,.14); da.chuoi([goc+(E-goc)*.4,E],[.27,.18],.07)
        da.chuoi([E,E+(W_-E)*.35,W_],[.18,.21,.12],.05); da.chuoi([W_,P_],[.13,.17],.05)
        ngang=don_vi(np.cross(h,V(0,0,1))); tren=np.cross(ngang,h)
        for a0,dl,cao in((-.95,.85,0),(-.33,1,0),(.3,.95,0),(2.4,.7,.02)):
            u=h*math.cos(a0*(1.2-.5*grip))+ngang*math.sin(a0*(1.2-.5*grip))
            k1=P_+u*.2*dl+tren*(.09-.05*grip); k2=k1+u*(.18-.04*grip)*dl+tren*(.02-.11*grip); k3=k2+u*(.13-.08*grip)*dl-tren*(.02+.14*grip)
            da.chuoi([P_,k1,k2,k3],[.12,.088,.07,.056],.035)
            vuot_.append(([k3-u*.02,k3+u*.11-tren*.01,k3+u*.17-tren*.09,k3+u*.16-tren*.19],[.064,.046,.022,.002]))
        chi_chan+=[(goc-(E-goc)*.18,goc+(E-goc)*.35,.3,.3),(goc+(E-goc)*.35,E,.28,.18),(E,W_,.19,.12),(W_,P_,.13,.15)]
    da.ra('dat',g['da'])
    for P,R in vuot_:  # khop ngon boc vang
        u=don_vi(P[1]-P[0]); ong('dot',[P[0]-u*.07,P[0]+u*.03],[.066,.05],g['chi'],12)
    for P,R in vuot_:
        Pc,_=catmull(P,10); ong('vuot',Pc,np.interp(np.linspace(0,1,10),np.linspace(0,1,4),R),g['vuot'],10,mau=[(.02,.012,.008) if t<.55 else (.55,.45,.28) for t in np.linspace(0,1,10)])
    # ----- vay than: tam that, xep lop, mep vang -----
    NQ=24; l=.25; hang=0
    while l<dai-.12:
        c,t,nn,sd,rr=tai(l); dl=max(.028,rr*.56); wd=TAU*rr/NQ*1.6
        for k in range(NQ):
            th=(k+.5*(hang%2))*TAU/NQ
            d=math.degrees(th)
            if 112<d<272: continue
            ra_=nn*math.cos(th)+sd*math.sin(th); goc=c+ra_*(rr*.955)+t*dl*.3
            ban(g['me_vay'],khung(goc,-t+ra_*.2,ra_,(dl*1.75,wd,dl*1.1)))
        l+=dl*.62; hang+=1
    # ----- vay chan -----
    for a,b,ra0,ra1 in chi_chan:
        d=b-a; ln=np.linalg.norm(d); d/=ln; e=don_vi(np.cross(d,V(0,-1,0))); f=np.cross(d,e); x=0; hang=0
        while x<ln:
            rr=ra0+(ra1-ra0)*x/ln; dl=rr*.55; so=13
            for k in range(so):
                th=(k+.5*(hang%2))*TAU/so; ra_=e*math.cos(th)+f*math.sin(th)
                if ra_[1]>.45: continue
                ban(g['me_vay'],khung(a+d*x+ra_*rr*.93,d*(1) +ra_*.2,ra_,(dl*1.5,TAU*rr/so*1.55,dl)))
            x+=dl*.62; hang+=1
    # ----- bung: tam giap vang xep lop -----
    Vt=[];F=[];mau=[]; l=.35; J=18
    while l<dai-.05:
        c,t,nn,sd,rr=tai(l); dl=max(.03,rr*.27); goc_=len(Vt)
        for i,(dx,nang) in enumerate(((0,.94),(dl*.25,1.05),(dl*.8,1.075),(dl*1.1,1.03),(dl*1.2,.95))):
            c2,t2,n2,s2,r2=tai(min(dai,l+dx))
            for j in range(J):
                u=j/(J-1); th=math.radians(112+112*u); ra_=n2*math.cos(th)+s2*math.sin(th)
                Vt.append(c2+ra_*r2*nang*(1-.05*(abs(u-.5)*2)**4)); toi=(.25 if i in(0,4) else 1.0)*(1-.35*(abs(u-.5)*2)**2)
                mau.append((.55*toi,.36*toi,.13*toi))
        F+=[(goc_+i*J+j,goc_+i*J+j+1,goc_+(i+1)*J+j+1,goc_+(i+1)*J+j) for i in range(4) for j in range(J-1)]
        l+=dl
    luoi('bung',Vt,F,g['bung'],{'mau':mau},min_=False)
    # ----- gai lung cong nhu luoi liem va bom doc song -----
    l=.55; i=0; goc_b=[];huong_b=[];dai_b=[]
    rs=np.random.RandomState(7)
    while l<dai-.1:
        c,t,nn,sd,rr=tai(l); h=rr*(1.45 if i%2==0 else 1.0)+.07; goc=c+nn*rr*.86
        P,_=catmull([goc+t*h*.22,goc+nn*h*.55-t*h*.08,goc+nn*h*.92-t*h*.55,goc+nn*h*.92-t*h*1.15],12)
        bk=np.linspace(1,0,12)**.8*rr*.36+.004
        ong('gai',P,bk,g['gai'],8,mau=[tuple(np.array((.35,.16,.03))*(1-muot(.25,.9,u))+np.array((.3,.008,.004))*muot(.25,.9,u)) for u in np.linspace(0,1,12)],det=.22,truc=-t)
        for _ in range(int(9+14*muot(.55,.8,l/dai))):
            goc_b.append(c+nn*rr*.92+sd*(rs.rand()-.5)*rr*.5+t*(rs.rand()-.5)*.14); huong_b.append(don_vi(nn*.7-t*.85+sd*(rs.rand()-.5)*.4)); dai_b.append((rr*.8+.06)*(.6+.9*rs.rand())*(1+.7*muot(.68,.88,l/dai)))
        l+=max(.085,rr*.5); i+=1
    soi('bomlung',goc_b,huong_b,dai_b,.011,(.07,0,.001),(.62,.05,.003),g['bom'],pha,.13,cong=(-.25,0,-.05))
    # chop duoi: chum long lua
    c,t,nn,sd,rr=tai(.12); m=420; goc_=c+(rs.rand(m,3)-.5)*.1
    hu=don_vi(-t[None,:]+(rs.rand(m,3)-.5)*V(.9,.7,.9)); soi('duoi',goc_,hu,.55+rs.rand(m)*.85,.012,(.09,0,.001),(.9,.2,.005),g['bom'],pha,.2,cong=(0,0,.18),M=18,seed=3)
    # chum long khuyu chan
    for si,ly,khuyu,co,ban_,huong,xa in CHAN:
        i=int(si*(n-1)); E=Q[i]+V(*khuyu); m=110
        h0=Q[i]-N[i]*r[i]*.45+V(0,ly*1.25,0); mm=90; hu=don_vi(V(-1,0,.1)+(rs.rand(mm,3)-.5)*V(.5,.5,.8))
        if ly<0: soi('vai',h0+(rs.rand(mm,3)-.5)*V(.3,.12,.3),hu,.3+rs.rand(mm)*.55,.01,(.09,0,.001),(.8,.12,.004),g['bom'],pha+.4,.14,cong=(-.1,-.05,.14),seed=int(si*200))
        hu=don_vi(V(-1,0,.35)+(rs.rand(m,3)-.5)*V(.5,.6,.7)); soi('khuyu',E+(rs.rand(m,3)-.5)*.16,hu,.35+rs.rand(m)*.6,.0095,(.09,0,.001),(.8,.12,.004),g['bom'],pha+.2,.15,cong=(-.15,0,.1),seed=int(si*100))
    # ----- dau -----
    k=.98; CO=Vector((0,.35,.15))
    ngang=math.radians(5-11*math.sin(TAU*pha+.5)); gam=max(0,math.sin(TAU*pha-1.2))**2; quay=(.5-.5*math.cos(TAU*pha+.7))
    dinh=Q[-1]+V(.12+.16*gam,-.05,.04)
    M=Matrix.Translation(Vector(dinh))@Matrix.Rotation(ngang-.12*gam,4,'Y')@Matrix.Rotation(math.radians(90-20-24*quay),4,'Z')@Matrix.Scale(k,4)@Matrix.Translation(-CO)
    a=math.radians(5+27*gam+5*quay); J=Matrix.Translation((0,.15,-.2))@Matrix.Rotation(a,4,'X')@Matrix.Translation((0,-.15,.2))
    for o,goc0,la_ham in g['dau']:
        C.objects.link(o); o.matrix_world=M@(J if la_ham else Matrix())@goc0
    Mn=np.array(M); P3=lambda p: Mn[:3,:3]@np.array(p,float)+Mn[:3,3]; D3=lambda d: don_vi(Mn[:3,:3]@np.array(d,float))
    Jn=np.array(M@J); Pj=lambda p: Jn[:3,:3]@np.array(p,float)+Jn[:3,3]
    sau=D3((0,1,0)); len_=D3((0,0,1))
    # bom gay: vong soi quanh sau dau
    goc_=[];hu=[];dl=[]
    for i in range(1500):
        q=rs.rand()*TAU
        if math.sin(q)<-.8 and rs.rand()<.6: continue
        R=.4+.18*rs.rand(); y=.12+.4*rs.rand(); p=(R*math.cos(q),y,.18+R*math.sin(q))
        goc_.append(P3(p)); hu.append(don_vi(sau*.95+D3((math.cos(q),0,math.sin(q)))*(.35+.3*rs.rand())+len_*.08)); dl.append((.55+rs.rand()*1.05)*(1.15 if math.sin(q)>0 else .9))
    soi('bomdau',goc_,hu,dl,.0125,(.09,0,.001),(.75,.085,.003),g['bom'],pha,.12,cong=(-.1,0,-.14),M=18,seed=11)
    # long may va rau cam
    goc_=[];hu=[];dl=[]
    for i in range(130):
        sx=1 if i%2 else -1; u=rs.rand(); goc_.append(P3((sx*(.34+.2*u),-.66+.45*u,.72+.04*u))); hu.append(don_vi(sau+len_*(.45+.3*rs.rand())+D3((sx*.3,0,0)))); dl.append(.25+rs.rand()*.55)
    soi('may',goc_,hu,dl,.0085,(.35,.09,.005),(.95,.55,.1),g['bom'],pha+.3,.13,seed=12)
    goc_=[];hu=[];dl=[]
    for i in range(330):
        u=rs.rand(); sx=(rs.rand()*2-1); goc_.append(Pj((sx*(.12+.22*u),-1.35+1.0*u,-.52))); hu.append(don_vi(sau*.75-len_*(.55+.4*rs.rand())+D3((sx*.25,0,0)))); dl.append(.2+rs.rand()*.55*(1-u*.3))
    soi('cam',goc_,hu,dl,.0085,(.1,0,.001),(.85,.16,.005),g['bom'],pha+.5,.15,seed=13)
    # hai rau dai: rau gan luon xuong duoi cam ra sau, rau xa luon len tren gac
    for sx,y_,duong_ in((-1,-.6,[(.04,-.42),(-.42,-.8),(-1.05,-.94),(-1.75,-.74),(-2.4,-.96),(-2.95,-.74)]),(1,.35,[(.34,.08),(.42,.42),(.02,.66),(-.62,.62),(-1.2,.42),(-1.85,.6)])):
        g0=min((P3((t*.3,-1.62,.3)) for t in(-1,1)),key=lambda p:p[1]*(-sx))
        Pc,_=catmull([g0]+[g0+V(dx,y_*min(1,.35+i*.2),dz) for i,(dx,dz) in enumerate(duong_)],70); u=np.linspace(0,1,70)
        Pc[:,2]+=.16*np.sin(TAU*(u*1.2-pha)+sx)*u; Pc[:,0]+=.06*np.cos(TAU*(u*1.2-pha))*u
        ong('rau',Pc,.033*(1-u**1.1)+.0025,g['rau'],8)
    # ngoc truoc mom
    ngoc=P3((0,-2.55,-.45))+V(.05,-.3,.06*math.sin(TAU*pha*2))
    bpy.data.meshes.new('n')
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=5,radius=.24); me=bpy.data.meshes.new('ngoc'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=True
    me.materials.append(bpy.data.materials.get('ngocm') or ngoc_vl()); o=ban(me,Matrix.Translation(Vector(ngoc)),'ngoc')
    goc_=ngoc+don_vi(rs.rand(90,3)-.5)*.2; soi('luangoc',goc_,don_vi(V(-.7,0,.7)+(rs.rand(90,3)-.5)*1.1),.2+rs.rand(90)*.4,.008,(1,.5,.05),(1,.12,.01),g['bom'],pha*2,.22,seed=21)
