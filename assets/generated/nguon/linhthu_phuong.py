# Phuong hoang nguyen con (linhthu.py exec tep nay): than lien khoi, long phu xep lop, hai canh co xuong vai - khuyu - co tay
# voi long bay, long thu cap, long phu; duoi nam dai long co soi; dau chim san moi, mo quap, mao lua. Mat quay sang phai.
HOP_PHUONG=(-4.55,4.55,-4.65,4.6)
def phuong_vat():
    def lv(ten,goc,ngon,vien,sang=.05):
        m=vl(ten,goc,metal=.55,rough=.3,vien=vien,coat=.3)
        nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED')
        tc=N('ShaderNodeTexCoord'); sx=N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],sx.inputs[0])
        mr=N('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs[1].default_value=.2; mr.inputs[2].default_value=.95; L(sx.outputs['X'],mr.inputs[0])
        mx=next(n for n in nt.nodes if n.type=='MIX' and n.data_type=='RGBA')  # tron mau goc voi mep
        g=N('ShaderNodeMix'); g.data_type='RGBA'; g.inputs[6].default_value=(*goc,1); g.inputs[7].default_value=(*ngon,1); L(mr.outputs[0],g.inputs[0]); L(g.outputs[2],mx.inputs[6])
        # soi long: song cheo tu gan ra mep
        av=N('ShaderNodeMath'); av.operation='ABSOLUTE'; L(sx.outputs['Z'],av.inputs[0]); mu=N('ShaderNodeMath'); mu.operation='MULTIPLY_ADD'; mu.inputs[1].default_value=-1.6; L(av.outputs[0],mu.inputs[0]); L(sx.outputs['X'],mu.inputs[2])
        si=N('ShaderNodeMath'); si.operation='SINE'; m2=N('ShaderNodeMath'); m2.operation='MULTIPLY'; m2.inputs[1].default_value=120; L(mu.outputs[0],m2.inputs[0]); L(m2.outputs[0],si.inputs[0])
        bu=N('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.012; L(si.outputs[0],bu.inputs['Height']); L(bu.outputs[0],b.inputs['Normal'])
        sv=N('ShaderNodeMix'); sv.data_type='RGBA'; sv.blend_type='MULTIPLY'; sv.inputs[7].default_value=(.45,.32,.3,1)
        vm=N('ShaderNodeMapRange'); vm.inputs[1].default_value=-1; vm.inputs[2].default_value=.2; vm.inputs[3].default_value=.85; vm.inputs[4].default_value=0; L(si.outputs[0],vm.inputs[0]); L(vm.outputs[0],sv.inputs[0]); L(mx.outputs[2],sv.inputs[6])
        L(sv.outputs[2],b.inputs['Base Color']); L(sv.outputs[2],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=sang*.75
        return m
    g=dict(so=lv('so',(.03,.0,.004),(.42,.008,.001),(1,.45,.04),.07), thu=lv('thu',(.09,.0,.002),(.72,.05,.001),(1,.55,.07),.07), phu=lv('phu',(.22,.004,.001),(.95,.24,.005),(1,.72,.2),.08),
           than=lv('thanl',(.09,.0,.003),(.55,.025,.001),(1,.5,.06),.05), vang=lv('vangl',(.55,.16,.004),(1,.6,.08),(1,.82,.35),.1),
           da=vl('pda',(.16,.006,.004),metal=.45,rough=.4), mo=vl('mo',(.72,.42,.08),metal=.9,rough=.2,coat=.6), chan=vl('pchan',(.5,.28,.05),metal=.9,rough=.32),
           vuot=vl('pvuot',(.03,.015,.008),rough=.14,coat=.8), soi=vl('psoi',(.6,.1,.0),rough=.3,thuoc=True,sang=.3), mat=vl('pmat',(.5,.09,.0),rough=.04,coat=1,sang=1.3,sang_mau=(1,.22,.0)),
           con=vl('pcon',(.002,.0,.0),rough=.03,coat=1), ngoc=vl('pngoc',(.001,.04,.055),metal=.6,rough=.04,coat=1,sang=.45,sang_mau=(.01,.3,.36)))
    for t in('so','thu','phu','than','vang'): g['l_'+t]=me_long('l_'+t,g[t],nhon=1.)
    g['l_soxe']=me_long('l_soxe',g['so'],tach=((.62,True),(.8,True)))
    g['l_to']=me_long('l_to',g['than'],nhon=.8,rong=1.15,N=16,M=7)
    g['l_nhon']=me_long('l_nhon',g['vang'],nhon=1.,rong=.8,N=16,M=7)
    return g
def phuong(pha,g):
    rs=np.random.RandomState(4); w=TAU*pha; p=w+.5*math.sin(w)  # dap xuong nhanh, keo len cham
    nang=.14*math.cos(p-.6)
    O=V(0,0,nang)
    def long_(ten,goc,huong,dai,rong,mat=V(0,-1,0)):  # mot long: truc x theo huong, mat phang quay ve may anh
        x=don_vi(np.asarray(huong,float)); m=np.asarray(mat,float); y=don_vi(-(m-x*(m@x))); z=np.cross(x,y)
        ban(g['l_'+ten],Matrix(((x[0]*dai,y[0]*dai,z[0]*rong,goc[0]),(x[1]*dai,y[1]*dai,z[1]*rong,goc[1]),(x[2]*dai,y[2]*dai,z[2]*rong,goc[2]),(0,0,0,1))))
    # ----- than, co, dau: mot khoi da lien -----
    nguc=O+V(.05,-.05,-.05); vai_=O+V(.05,0,.38); hong=O+V(-.28,.08,-.78)
    quay=math.sin(w+.8)
    D=O+V(.78+.1*quay,-.22,1.72+.09*math.sin(w+2.1))
    co,_=catmull([vai_,O+V(-.2,-.06,.82),O+V(.02,-.14,1.3),O+V(.42,-.2,1.66),D],40)
    da=Da(tuple(np.minimum(hong,O)-V(1.0,1.0,.8)),tuple(D+V(1.0,.9,.7)),.028)
    da.khuc(hong,nguc,.2,.47,.2); da.khuc(nguc,vai_,.47,.33,.16); da.khuc(vai_,co[8],.3,.17,.12)
    da.chuoi(co[8::4].tolist()+[D],np.linspace(.17,.135,len(co[8::4])+1).tolist(),.06)
    ngang=math.radians(10*math.sin(w+1)); h=V(math.cos(ngang),-.1-.5*max(0,math.sin(w-.2))**1.5,math.sin(ngang)); h=don_vi(h); tr=don_vi(V(0,0,1)-h*h[2]); ng=np.cross(h,tr)
    def DP(a,b,c=0): return D+(h*a+tr*b+ng*c)*1.35
    da.khuc(DP(-.02,.03),DP(.17,.02),.25,.2,.07); da.khuc(DP(.12,.0),DP(.36,-.03),.17,.095,.06)
    da.ra('dap',g['da'])
    # mo quap tren va mo duoi (ha khi keu)
    ha=max(0,math.sin(w-1.0))**2
    Pm,_=catmull([DP(.3,.02),DP(.52,.035),DP(.7,-.005),DP(.79,-.09),DP(.78,-.19)],24); u=np.linspace(0,1,24)
    ong('mo',Pm,.13*(1-u**1.5)+.005,g['mo'],14,det=.8)
    goc_=DP(.24,-.07); a=math.radians(6+24*ha); hd=h*math.cos(a)-tr*math.sin(a)
    Pm2,_=catmull([goc_,goc_+hd*.2-tr*.01,goc_+hd*.37,goc_+hd*.46+tr*.025],16); ong('mo2',Pm2,np.linspace(.078,.008,16),g['mo'],10,det=.8)
    if ha>.15: ong('luoi',[goc_+hd*.05+tr*.01,goc_+hd*.22+tr*.02,goc_+hd*.34+tr*.03],[.022,.016,.003],g['ngoc'],8)
    for sb in(-1,1):
        c=DP(.2,.055,0)+V(0,-1,0)*.205 if sb<0 else DP(.2,.055,0)+V(0,1,0)*.2
        for ten,rr,vt,m_ in(('mat',.07,0,g['mat']),('con',.04,.048,g['con'])):
            bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=rr); me=bpy.data.meshes.new(ten); bm.to_mesh(me); bm.free(); me.materials.append(m_)
            for q in me.polygons: q.use_smooth=True
            ban(me,Matrix.Translation(Vector(c+V(0,sb*vt,0)+h*(.008 if ten=='con' else 0)))@Matrix.Diagonal((1,1,1 if ten=='mat' else 1.35,1)),ten)
        # vien mat va may
        cc=c+V(0,sb*.02,0); ong('may',[cc+h*-.11+tr*.0,cc+h*-.04+tr*.075,cc+h*.06+tr*.072,cc+h*.13+tr*.02],[.016,.032,.028,.005],g['mo'],8)
    # long nho tren dau, co: xep lop doc theo co
    Tco=don_vi(np.gradient(co,axis=0))
    for i in range(6,39,1):
        t=Tco[i]; n1=don_vi(np.cross(t,V(0,-1,0))); n2=np.cross(t,n1); rr=.17-.035*muot(8,30,i)+.12*(1-muot(5,14,i))
        for j in range(12):
            th=(j+.5*(i%2))*TAU/12+rs.rand()*.2; ra_=n1*math.cos(th)+n2*math.sin(th)
            if ra_[1]>.5: continue
            long_('nhon' if (i>24 and j%3==0) else 'to',co[i]+ra_*rr*.93,-t+ra_*.22,.3+.22*(1-i/40),.16+.05*(1-i/40),ra_)
    for i in range(70):  # long ma va gay
        a=rs.rand()*TAU; b=rs.rand()
        ra_=don_vi(tr*math.sin(a)+ng*math.cos(a)); goc=DP(.14-.2*b,0)+ra_*.16
        if ra_[1]>.5 or (b<.3 and abs(ra_@tr)<.6): continue
        long_('nhon' if i%3 else 'to',goc,-h+ra_*.3,.2+.2*b,.09,ra_)
    for i in range(260):  # long to li ti phu dau, chi chua quanh mat va goc mo
        a=rs.rand()*TAU; x=.26-.34*rs.rand(); ra_=don_vi(tr*math.sin(a)+ng*math.cos(a)); rr=.25 if x<.1 else .25-(x-.1)*.45
        goc=DP(x/1.0,.01)+ra_*rr*.99
        if ra_[1]>.3 or (x>.1 and abs(ra_@tr)<.55): continue
        long_('nhon' if i%5==0 else 'to',goc,-h+ra_*.12,.14+.08*rs.rand(),.075,ra_)
    for k,(dz,L_) in enumerate(((.05,.62),(-.0,.8),(-.05,.55))):  # dai long vang sau mat
        long_('nhon',DP(.13,.055+dz*.6)+V(0,-1,0)*.275,-h+tr*(.28+dz*3),L_,.085)
    # long phu than: vong quanh khoi than, mui xuong duoi
    truc,_=catmull([vai_+V(.02,0,.06),nguc,hong+V(-.08,.03,-.12)],16)
    Tt=don_vi(np.gradient(truc,axis=0))
    for i in range(16):
        t=Tt[i]; n1=don_vi(np.cross(t,V(0,-1,0))); n2=np.cross(t,n1); rr=np.interp(i,[0,3,7,11,15],[.4,.56,.58,.4,.24]); so=int(9+rr*26)
        for j in range(so):
            th=(j+.5*(i%2))*TAU/so; ra_=n1*math.cos(th)+n2*math.sin(th)
            if ra_[1]>.45: continue
            truoc_=ra_[1]<-.6 and ra_[0]>-.3
            long_('vang' if truoc_ and i>2 else 'to',truc[i]+ra_*rr*.94,t+ra_*.2,.3+.18*muot(5,15,i),.17,ra_)
    # ----- mao -----
    goc_=[];hu=[];dl=[]
    for i,(a,L_) in enumerate(((.15,1.25),(.45,1.45),(.75,1.15),(1.05,.85),(-.15,.9))):
        goc=DP(.12-.04*i,.15-.01*i); huong=don_vi(-h*math.cos(a)+tr*math.sin(a))
        P,_=catmull([goc,goc+huong*L_*.4+tr*.12,goc+huong*L_*.72+tr*(.08+.05*math.sin(w*1+i)),goc+huong*L_+tr*(.2+.1*math.sin(w+i*1.3))],20)
        ong('mao',P,np.linspace(.022,.002,20),g['chan'],6)
        for k in range(10,20,3): long_('nhon',P[k-4],P[k]-P[k-4],.34,.14)
        for k in range(46):
            q=rs.randint(2,19); goc_.append(P[q]); hu.append(don_vi(don_vi(P[min(19,q+1)]-P[q-1])+(rs.rand(3)-.5)*.55)); dl.append(.12+.25*rs.rand())
    soi('maosoi',goc_,hu,dl,.0075,(.55,.02,.001),(1,.62,.05),g['soi'],pha,.16,seed=5)
    # ----- canh -----
    for s in(-1,1):  # s=1 canh phia phai man hinh (ca hai deu thay mat truoc)
        a1=.53+.4*math.sin(p); a2=a1+.3+.3*math.sin(p-.9); a3=a2-.72+.36*math.sin(p-1.7)
        lech=.9 if s>0 else 1.0; sau=.16 if s>0 else .02
        d=lambda a,L_,y: V(s*math.cos(a)*L_*lech,y,math.sin(a)*L_)
        vai=O+V(s*.24+.02,sau+.02,.36); khuyu=vai+d(a1,.95,.12); co_=khuyu+d(a2,1.1,.05); ngon=co_+d(a3,.55,.03)
        P,_=catmull([vai,khuyu,co_,ngon],50); ong('xuongcanh',P,np.interp(np.linspace(0,1,50),[0,.35,.7,1],[.13,.08,.055,.025]),g['da'],12)
        mf=lambda f,A_,B_: A_+(B_-A_)*f
        def huong(a): return V(s*math.cos(a)*lech,0,math.sin(a))
        xoe=1.08-.3*max(0,math.cos(p-.6))
        # long bay so cap (tu co tay ra ngon)
        for i in range(12):
            f=i/11; goc=mf(f,co_,ngon)+V(0,.05+.012*i,-.02); goc_a=a3+.12-(1-f)*1.75*xoe+.13*math.sin(p-2.1-f*.9)
            long_('soxe' if i>5 else 'so',goc,huong(goc_a),1.35+.95*math.sin(f*2.2),.33-.1*f)
        for i in range(17):  # long thu cap doc canh tay
            f=i/16; goc=(mf(f/.45,vai,khuyu) if f<.45 else mf((f-.45)/.55,khuyu,co_))+V(0,.04+.006*(16-i),-.03); a_=a1 if f<.45 else a2
            xuong=a_-1.72+.34*f+.12*math.sin(p-1.4-f*1.5)
            long_('so' if i%2 else 'thu',goc,huong(xuong),.82+.72*f,.3)
        for lop,(ten,n,dai,rong,y,dy) in enumerate((('thu',22,.66,.26,-.035,0),('phu',24,.44,.2,-.1,.02),('vang',22,.27,.14,-.16,.045))):
            for i in range(n):
                f=(i+.5*(lop%2))/n; goc=(mf(f/.45,vai,khuyu) if f<.45 else mf((f-.45)/.55,khuyu,co_) ) if f<=.93 else mf((f-.93)/.07,co_,ngon)
                a_=a1 if f<.45 else a2
                xuong=a_-1.55+.85*muot(.45,1,f)+.1*math.sin(p-1.1-f)+(rs.rand()-.5)*.09
                long_(ten,goc+V(0,y-.004*i,dy),huong(xuong),dai*(.8+.35*f)*(.92+.16*rs.rand()),rong)
        for i in range(64):  # mep truoc canh: hai hang long nho phu kin xuong
            f=(i//2)/31; q=int(f*45); goc=P[q]+V(0,-.19,.07 if i%2 else -.03); t_=don_vi(P[min(49,q+3)]-P[q])
            long_('nhon' if i%2 else 'to',goc,t_+V(0,0,-.42),.3,.17)
    # ----- duoi: chin dai long uon, co soi va mat ngoc -----
    goc_=[];hu=[];dl=[]; gocd=hong+V(.0,.14,-.06)
    for i,(x1,z1,x2,z2,x3,z3,x4,z4,ten,L_) in enumerate((
        (-.55,-.6,-1.5,-.7,-2.35,-.4,-3.0,.35,'thu',0),(-.4,-.8,-1.2,-1.45,-2.3,-1.55,-3.15,-.95,'so',1),(-.25,-1.0,-.8,-2.0,-1.75,-2.55,-2.95,-2.35,'phu',1),
        (-.05,-1.1,-.3,-2.3,-.9,-3.15,-2.0,-3.35,'thu',1),(.12,-1.1,.35,-2.35,.15,-3.3,-.6,-3.85,'so',1),(.28,-1.0,.95,-1.9,1.35,-2.9,1.0,-3.65,'phu',1),(.4,-.85,1.15,-1.2,2.05,-1.8,2.3,-2.8,'thu',0))):
        x1,z1,x2,z2,x3,z3,x4,z4=(q*.86 for q in(x1,z1,x2,z2,x3,z3,x4,z4))
        pts=[gocd,gocd+V(x1,.05,z1),gocd+V(x2,.04+.04*(i%3),z2),gocd+V(x3,0,z3),gocd+V(x4,-.02,z4)]
        P,_=catmull(pts,44); u=np.linspace(0,1,44)
        nn=don_vi(np.cross(don_vi(np.gradient(P,axis=0)),V(0,1,0)))
        P=P+nn*(np.sin(w-u*5+i*.9)*.2*u**1.4)[:,None]+V(0,0,1)*(nang*u)[:,None]*-1
        ong('gan',P,.035*(1-u)+.008,g['chan'],8)
        T=don_vi(np.gradient(P,axis=0)); E=don_vi(np.cross(T,V(0,1,0)))
        for k in range(3,40,3):  # phien long hai ben gan
            for side in(-1,1):
                long_(ten,P[k]+V(0,.012,0),T[k]*.95+E[k]*side*.44,.46+.42*math.sin(math.pi*u[k]**.8),.13)
        # ngon: long mat
        for side in(-.34,0,.34): long_('than' if side else 'vang',P[40],don_vi(T[40]+E[40]*side),.82 if side==0 else .66,.34)
        for rr,m_,y in((.115,g['chan'],-.05),(.076,g['ngoc'],-.09)):
            bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=rr); me=bpy.data.meshes.new('mn'); bm.to_mesh(me); bm.free(); me.materials.append(m_)
            for q in me.polygons: q.use_smooth=True
            ban(me,khung(P[42]+V(0,y,0),T[42],V(0,-1,0),(1.35,1,.45)),'matduoi')
        for k in range(190):
            q=rs.randint(4,43); side=1 if k%2 else -1; goc_.append(P[q]); hu.append(don_vi(T[q]*.8+E[q]*side*.6+(rs.rand(3)-.5)*.3)); dl.append(.25+.6*rs.rand())
    soi('duoisoi',goc_,hu,dl,.0065,(.4,.008,.001),(1,.5,.02),g['soi'],pha,.18,seed=9)
    # ----- chan co vuot -----
    for s in(-1,1):
        a=hong+V(.16+s*.16,-.14+s*.04,-.02); b=a+V(.12+s*.05,-.06,-.42+.05*math.sin(w+s)); c=b+V(-.16+.08*math.sin(w+s),-.04,-.34)
        ong('dui',[a,(a+b)/2+V(.04,0,0),b],[.14,.085,.052],g['da'],14); ong('ongchan',[b,c],[.05,.04],g['chan'],12)
        for k in range(16):
            q=a+(b-a)*(k/22)+V(rs.rand()*.16-.08,-.08,0); long_('to',q,b-a+V(rs.rand()*.3-.15,-.1,0),.3,.15)
        for i,(dx,dz,dy) in enumerate(((.3,-.1,-.04),(.24,-.22,-.1),(.08,-.28,0),(-.2,-.14,.04))):
            e=c+V(dx,dy,dz); m_=c+V(dx*.55,dy*.5,dz*.3)
            ong('ngon',[c,m_,e],[.042,.033,.026],g['chan'],10); ong('vuot',[e,e+V(dx*.2,0,dz*.3-.04),e+V(dx*.18,0,dz*.3-.13)],[.025,.016,.002],g['vuot'],10)
    # tan lua quanh canh
    goc_=[];hu=[];dl=[]
    for i in range(140):
        x=rs.rand()*6-3.4; z=rs.rand()*5-3.2; ph=(pha+rs.rand())%1
        goc_.append(V(x,.5,z+ph*.9)); hu.append(V(rs.rand()-.5,0,1)); dl.append(.015+.03*rs.rand()*math.sin(math.pi*ph))
    soi('tanlua',goc_,hu,dl,.008,(1,.55,.05),(1,.2,.01),g['soi'],pha,.1,M=4,seed=31)
