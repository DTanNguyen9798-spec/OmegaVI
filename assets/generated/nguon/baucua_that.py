# Sau hinh Bau Cua ta thuc. python baucua_that.py 1 <thu muc ra> <bau|cua|tom|ca|ga|nai> - [px]
import os,sys
__file__=os.path.join(os.environ.get('GOI',os.path.dirname(os.path.abspath(__file__))),'cathuc.py')
TEN_=sys.argv[3]; PX=int(sys.argv[5]) if len(sys.argv)>5 else 576; sys.argv=[sys.argv[0],sys.argv[1],sys.argv[2],'bc'+TEN_]
exec(open(__file__,encoding='utf8').read().split('\nif TEN in F3:')[0])
KIM.update(bccua=.35,bctom=.35,bcca=.85); VAY_CO['bcca']=22
SAC.update(bccua=(1.0,(.66,.26,.2)),bctom=(1.0,(.98,.56,.3)),bcca=(1.0,(.75,1.0,1.25),(2,1,0)))
that()
def bau():
    m,b,nt=mat('bau',(.05,.16,.05),.35,.2,Coat_Weight=.7,Coat_Roughness=.06); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=7; n.inputs['Detail'].default_value=9; n.inputs['Distortion'].default_value=1.2
    r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.36; e[0].color=(.008,.045,.018,1); e[1].position=.66; e[1].color=(.30,.36,.08,1); e.new(.5).color=(.04,.15,.045,1); nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
    P=[(0,-.5),(.12,-.495),(.25,-.44),(.325,-.33),(.34,-.21),(.3,-.08),(.2,.03),(.125,.1),(.115,.14),(.15,.2),(.19,.28),(.185,.36),(.135,.44),(.07,.5),(.045,.54),(0,.55)]
    Q=[spl([(a,0,z) for a,z in P],t) for t in np.linspace(0,1,120)]; lathe([(max(0,q[0]),q[2]) for q in Q],m,name='than')
    v=mat('vang',VANG,1,.2)[0]; tor(.125,.022,(0,0,.115),v,(0,0,0),'day'); tor(.128,.013,(0,0,.15),v,(0,0,0),'day'); tor(.133,.013,(0,0,.082),v,(0,0,0),'day')
    d=don('#5a4a20'); ong('cuong',[(0,0,.53),(.01,0,.61),(.06,0,.67),(.14,-.02,.68)],[.035,.024,.02,.026],d,14)
    do_=mat('tua',(.35,.008,.01),0,.45)[0]; ong('tua',[(.06,-.12,.11),(.12,-.24,.02),(.13,-.33,-.12)],[.012,.011,.011],do_,10); ball(.032,(.13,-.335,-.13),v,'tua')
    for i in range(16): a=i*math.pi/8; ong('tua',[(.13+.015*math.cos(a),-.335+.015*math.sin(a),-.15),(.13+.04*math.cos(a),-.345+.03*math.sin(a),-.24),(.13+.045*math.cos(a),-.345+.03*math.sin(a),-.33)],[.007,.006,.004],do_,6)
    cs=[(0,'#1c3414'),(.6,'#4a6a24'),(1,'#a89a44')]; vay('la',[(.08,-.01,.67),(.05,-.01,.66)],[(.34,-.03,.62),(.36,-.05,.5),(.2,-.06,.45)],cs,9,.012,rung=(0,0,0)); vay('la',[(0,-.01,.62),(.0,-.01,.6)],[(-.2,-.03,.7),(-.31,-.05,.58),(-.18,-.06,.47)],cs,9,.012,rung=(0,0,0))
def ga():  # ga choi
    G=Nan((-.5,-.005,-.35),(.62,.3,.62),.0055); G.el((-.03,0,.0),(.27,.15,.17),(0,-.35,0)); G.el((.12,0,.06),(.17,.14,.18),k=.08); G.ong([(.14,0,.14),(.22,0,.3),(.25,0,.43)],[.13,.085,.066],k=.08); G.el((.27,0,.46),(.085,.066,.07),k=.04); G.el((-.24,0,.1),(.12,.09,.09),k=.09)
    for s in(1,): G.el((-.02,.09,-.13),(.1,.075,.13),k=.05)
    def mau(p,n,va): a=mem(loang(p,16),.35,.7)[:,None]; c=L3('#0a0a10')*(1-a)+L3('#2a1410')*a; d=mem(p[:,2],.39,.44)[:,None]; return c*(1-d)+L3('#8a1410')*d
    da_sdf(G,'than',vl('daga',rough=.3,sau=.05,mu=1.6,gi=(.006,.004,.004),canh_=.15,coat=.35,thuoc=True,da=60),mau)
    co=[vl('lc%d'%i,c,.55,.26,sau=.04,mu=1.7,canh_=.55,coat=.3) for i,c in enumerate([(.55,.13,.015),(.75,.27,.03),(.34,.045,.01)])]; den=[vl('ld%d'%i,c,.6,.2,sau=.04,mu=1.6,canh_=.3,coat=.6) for i,c in enumerate([(.01,.055,.05),(.012,.03,.07),(.02,.05,.02)])]; do_=vl('mao',(.55,.012,.008),.1,.32,sau=.03,mu=1.5,canh_=.12,coat=.5,da=70)
    rs_=np.random.RandomState(3)
    for h in range(6):
        t=h/5; z=.4-.2*t; x=.25-.09*t; r=.062+.065*t; n=13+3*h
        for i in range(n): a=2*math.pi*(i+.5*(h%2))/n; ca,sa=math.cos(a),math.sin(a); L=.13+.05*t; luaa('co',[(x+r*ca,r*.95*sa,z),(x+(r+.03)*ca-.015,(r+.028)*sa,z-L*.5),(x+(r+.03)*ca-.05,(r+.03)*sa,z-L)],.017,co[rs_.randint(3)],.35,2,xoay=(ca,sa,.1),N=12)
    for s in(-1,1):
        for h in range(4):
            for i in range(9-h): x=.1-.045*i-.02*h; z=.1-.05*h; y=s*(.15+.012*h-.004*i); luaa('canh',[(x,y,z),(x-.09,y+s*.022,z-.03),(x-.19-.03*h,y+s*.012,z-.06)],.026,(co if h<1 else den)[rs_.randint(3)],.3,2,xoay=(0,s,.2),N=12)
        for i in range(12): x=-.12-.016*i; luaa('yen',[(x,s*(.04+.004*(i%4)),.17),(x-.09,s*(.09+.01*(i%3)),.13),(x-.15,s*.13,.02)],.015,co[rs_.randint(3)],.35,2,xoay=(0,s,.2),N=12)
        d=vl('chan%d'%s,(.5,.3,.06),.35,.3,sau=.03,mu=1.8,canh_=.4,coat=.3,da=90); fx=.02+.1*(s<0); ong('chan',[(-.02,s*.09,-.2),(.02+.06*(s<0),s*.095,-.33),(fx,s*.1,-.47)],[.045,.027,.022],d,14)
        for g,l in((-.5,.14),(0,.17),(.5,.14),(3.1,.08)): e=(fx+l*math.cos(g),s*.1+l*math.sin(g),-.505); ong('chan',[(fx,s*.1,-.475),(fx+l*.55*math.cos(g),s*.1+l*.55*math.sin(g),-.48),e],[.021,.017,.008],d,10); ong('mong',[e,(e[0]+.035*math.cos(g),e[1]+.035*math.sin(g),-.53)],[.01,.001],mat('mg%d%d'%(s,g*10),(.05,.04,.03),0,.2)[0],8)
        ong('cua',[(fx-.01,s*.095,-.4),(fx-.06,s*.09,-.39),(fx-.11,s*.085,-.34)],[.015,.01,.001],vl('cg%d'%s,(.8,.68,.4),.7,.2),10)
        luaa('tich',[(.315,s*.022,.415),(.325,s*.03,.36),(.31,s*.03,.29)],.035,do_,.5,2,N=18); mat_that((.3,s*.064,.468),(.3,s*.95,.08),.036,('#fff08a','#ff9a10','#8a1a02'),.45,.48,1.1,vanh=mat('vg%d'%s,(.008,.004,.004),0,.25)[0])
        ong('may',[(.245,s*.07,.523),(.3,s*.088,.512),(.352,s*.056,.484)],[.007,.012,.005],vl('mg_%d'%s,(.16,.008,.008),.1,.35,sau=.03,mu=1.7,canh_=.2),14)
    for i,(x,h) in enumerate(((.35,.07),(.32,.11),(.28,.135),(.235,.12),(.195,.085))): luaa('mao',[(x,0,.51),(x-.005,0,.52+h*.55),(x-.035,0,.52+h)],.038,do_,.4,2,N=18)
    ong('mo',[(.33,0,.465),(.39,0,.465),(.435,0,.425)],[.035,.024,.002],vl('mo',(.6,.36,.07),.4,.22,coat=.5),14); ong('mo',[(.33,0,.44),(.38,0,.432),(.41,0,.42)],[.024,.015,.002],vl('mo2',(.42,.22,.04),.4,.25),12)
    for i in range(15): t=i/14; s=(-1)**i; H=.5-.42*t; L=.52-.1*abs(t-.4); y=s*.05*(1+t); luaa('duoi',[(-.27,y*.5,.13-.04*t),(-.4,y,.2+H*.72),(-.27-L*.62,y*1.5,.2+H*.8),(-.3-L*.85,y*2,-.05+H*.55)],.045,den[i%3],.25,3,xoay=(0,1,.1),N=18)
def nai():  # dau nai duc nhin nghieng
    G=Nan((-.5,-.005,-.6),(.62,.4,.35),.0055); G.ong([(-.2,0,-.55),(-.12,0,-.32),(-.02,0,-.12),(.06,0,.02)],[.24,.18,.125,.1],k=.08); G.el((.1,0,.05),(.15,.105,.115),k=.06); G.ong([(.14,0,.03),(.32,0,-.05),(.43,0,-.1)],[.09,.062,.054],k=.05); G.el((.45,0,-.1),(.05,.055,.05),k=.03); G.ong([(.12,.075,.1),(.19,.085,.085),(.25,.06,.05)],[.02,.03,.012],k=.025); G.ong([(.1,.07,-.03),(.24,.055,-.09)],[.03,.012],k=.04)
    G.el((.485,.028,-.085),(.018,.012,.012),k=.01,tru=True); G.ong([(.5,-.01,-.13),(.43,.05,-.128),(.36,.058,-.11)],[.004,.006,.002],k=.006,tru=True)
    def mau(p,n,va):
        a=loang(p*np.array([1,1,.35]),28)[:,None]; c=L3('#3a1c0c')*(1-a)+L3('#9a5a2a')*a; g=mem(p[:,0]-p[:,2]*.2,.2,.0)[:,None]*mem(-p[:,2],.12,.4)[:,None]; c=c*(1-.6*g)+L3('#20100a')*.6*g; l=(mem(-p[:,2]+.0*p[:,0],.1,.15)*mem(p[:,0],.2,.3))[:,None]; c=c*(1-.6*l)+L3('#c8a87a')*.6*l; mo=mem(p[:,0],.445,.475)[:,None]; return c*(1-mo)+L3('#0c0809')*mo
    da_sdf(G,'than',vl('danai',rough=.42,sau=.05,mu=1.6,gi=(.01,.005,.003),canh_=.12,coat=.15,thuoc=True,da=130),mau)
    lg=[vl('lg%d'%i,c,.15,.42,sau=.04,mu=1.7,canh_=.3) for i,c in enumerate([(.12,.045,.015),(.2,.085,.03),(.06,.022,.01)])]; rs_=np.random.RandomState(4)
    for h in range(9):
        for i in range(26): a=2*math.pi*(i+.5*(h%2)+.35*rs_.rand())/26; ca,sa=math.cos(a),math.sin(a); z=-.13-.047*h; x=-.03-.023*h; r=.118+.0147*h; luaa('bom',[(x+r*ca,r*sa,z),(x+(r+.03)*ca,(r+.03)*sa,z-.09),(x+(r+.015)*ca+.01,(r+.015)*sa,z-.17)],.015,lg[rs_.randint(3)],.4,3,xoay=(ca,sa,.1),N=12)
    su=vl('sung',(.50,.31,.11),.45,.28,gi=(.03,.012,.004),sau=.035,mu=1.8,canh_=.8,coat=.3,bump=.8)
    for s in(-1,1):
        luaa('tai',[(.0,s*.085,.1),(-.05,s*.2,.15),(-.12,s*.31,.14)],.062,lg[1],.35,2,xoay=(1,0,.5),N=20); mat_that((.2,s*.103,.06),(.5,s*.86,.12),.034,('#fff08a','#ff9a10','#8a1a02'),.42,.5,1.1,vanh=mat('vn%d'%s,(.006,.004,.004),0,.25)[0])
        may=vl('may%d'%s,(.10,.04,.014),.1,.4,sau=.03,mu=1.7,canh_=.3); ong('may',[(.12,s*.1,.115),(.19,s*.128,.098),(.262,s*.092,.048)],[.014,.024,.01],may,14); ong('may',[(.15,s*.112,.03),(.2,s*.122,.022),(.25,s*.095,.028)],[.005,.009,.004],may,10)
        T_=[(.06,s*.05,.13),(.0,s*.15,.26),(-.08,s*.29,.42),(-.06,s*.38,.62),(.02,s*.36,.8)]; ong('sung',T_,[.036,.031,.028,.022,.004],su,16); tor(.036,.012,(.055,s*.055,.145),su,(s*-.5,-.3,0),'sung')
        for a,b,c in(((.03,s*.1,.19),(.13,s*.14,.26),(.22,s*.13,.38)),((-.04,s*.22,.34),(.06,s*.24,.42),(.13,s*.22,.54)),((-.08,s*.34,.52),(.0,s*.29,.62),(.04,s*.23,.73)),((-.065,s*.375,.6),(-.12,s*.46,.7),(-.12,s*.47,.82))): ong('sung',[a,b,c],[.024,.018,.002],su,12)
def cua_():
    F2['cua'][0](); v=vl('gai',(.75,.42,.12),.8,.22,sau=.03,mu=1.6,canh_=.6)
    for i in range(11): a=-1.9+i*.38; ong('mai',[(.2*math.cos(a)-.02,.215*math.sin(a),.05),(.265*math.cos(a)-.02,.285*math.sin(a),.065)],[.02,.001],v,10)
def tom_():  # tom hum cong minh, rau dai
    c_tomcang(); bpy.context.view_layer.update(); d=don('#ffb040')
    for s_ in(-1,1): ong('rau',[(.3,s_*.03,.03),(.46,s_*.1,.2),(.36,s_*.16,.42),(.08,s_*.2,.5)],[.01,.007,.005,.002],d,8)
L={'bau':(bau,8,0),'cua':(cua_,58,90),'tom':(tom_,20,24),'ca':(lambda:F2['carong'][0](),14,22),'ga':(ga,10,20),'nai':(nai,8,38)}
fn,goc,yaw=L[TEN_]; fn(); objs=[o for o in S.objects if o.type=='MESH']; nuong(objs); lan=math.radians({'tom':-14,'ca':-24}.get(TEN_,0)); w=math.radians(yaw if TEN_=='cua' else -yaw); A=[]
for o in objs:
    p=toa(o)
    if TEN_=='tom': th=np.clip(.12-p[:,0],0,None)/.27; k_=th>0; x_=.12-(.27+p[:,2])*np.sin(th); z_=-.27+(.27+p[:,2])*np.cos(th); p[:,0]=np.where(k_,x_,p[:,0]); p[:,2]=np.where(k_,z_,p[:,2])
    if TEN_=='ca': t_=np.clip(-p[:,0]-.05,0,None); p[:,1]+=.5*t_**2
    q=np.stack([p[:,0]*math.cos(w)-p[:,1]*math.sin(w),p[:,0]*math.sin(w)+p[:,1]*math.cos(w),p[:,2]],1).astype(np.float32); o.data.vertices.foreach_set('co',q.ravel()); o.data.update(); A.append(q)
A=np.concatenate(A); e=math.radians(goc); u=A[:,0]; v=A[:,2]*math.cos(e)+A[:,1]*math.sin(e); k=max(np.ptp(u),np.ptp(v))*1.05; du=(u.min()+u.max())/2; dv=(v.min()+v.max())/2
u,v=u*math.cos(lan)+v*math.sin(lan),-u*math.sin(lan)+v*math.cos(lan); k=max(np.ptp(u),np.ptp(v))*1.05; a_,b_=(u.min()+u.max())/2,(v.min()+v.max())/2; du=a_*math.cos(lan)-b_*math.sin(lan); dv=a_*math.sin(lan)+b_*math.cos(lan)
canh3(goc,PX,k,1,True,(1,.72,.34)); cam.location=cam.location+Vector((du,dv*math.sin(e),dv*math.cos(e))); cam.rotation_euler=(cam.rotation_euler.to_matrix()@Euler((0,0,lan)).to_matrix()).to_euler(); S.render.filepath=f'{OUT}/{TEN_}.png'; bpy.ops.render.render(write_still=True)
