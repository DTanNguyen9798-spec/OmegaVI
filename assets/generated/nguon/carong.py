# Rong bien: dau (40 khung, ham rau bom cu dong) va ca than dai mot anh (rongthan), game uon theo duong boi
# python carong.py 1 <thu muc ra, ten cuoi la rongdau|rongthan> - [so khung] [px] [khung le]
import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cabien.py')).read())
import numpy as np
from mathutils import Matrix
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
NGOC=(.0,.62,.36); TOI=(.0,.2,.26); VANG=(1,.55,.06)
def mau_rong(p):
    x,y,z=p; n=noise.noise(Vector((x*2.4,y*2.4,z*2.4))); return tron(TOI,NGOC,.62+n*1.3+z*.35)
def rong():
    vay=(12,.85,.09)
    khoi('rong',[((0,.25,.32),(.74,.7,.62),(0,0,0)),((0,-.5,.14),(.5,.75,.3),(-.05,0,0)),((0,-1.05,.14),(.43,.5,.25),(0,0,0)),((0,-1.55,.3),(.38,.28,.27),(0,0,0))]
         +[((s*.42,-.3,.72),(.36,.3,.15),(0,s*-.55,0)) for s in(-1,1)]+[((s*.23,-1.7,.42),(.17,.17,.15),(0,0,0)) for s in(-1,1)]+[((s*.55,.15,-.05),(.34,.5,.36),(0,0,0)) for s in(-1,1)],mau_rong,.25,.03,vay,.4)
    ball(.55,(0,-.25,-.14),hong,'rong',sc=(.85,1.5,.3))
    for s in(-1,1):
        mat_((s*.44,-.46,.47),.27,(s*1,-.42,.1),'#ffc400',mi='#ff9a10',sup=.3,nghieng=.8,con=.42,rong=True)
        ong('rong',[(s*.08,-.72,.5),(s*.42,-.68,.73),(s*.72,-.4,.92),(s*.9,-.05,1.2),(s*.75,.15,1.3)],[.07,.14,.1,.05,.006],gold)      # may lua giu
        ball(.085,(s*.24,-1.83,.42),den_('lomui'+str(s),(.02,0,0),.6),'rong',seg=16)
        ong('rong',[(s*.34,.25,.75),(s*.58,.55,1.3),(s*.72,.9,1.75),(s*.95,1.3,1.95)],[.16,.11,.07,.01],gold)                        # gac
        ong('rong',[(s*.6,.6,1.36),(s*.55,.45,1.8),(s*.62,.45,2.2)],[.085,.05,.006],gold); ong('rong',[(s*.72,.92,1.76),(s*.95,.85,2.1),(s*1.15,.85,2.15)],[.055,.035,.005],gold)
        moi_('rong',gold,[(s*.02,-1.82,.12),(s*.33,-1.62,.02),(s*.45,-1.05,-.05),(s*.52,-.45,-.1),(s*.62,.05,-.02)],[.045,.055,.06,.055,.03])   # vien moi
        for i in range(8): y=-1.6+i*.19; rang('rong',(s*(.28+.028*i),y,-.02),-(.42 if i==1 else .2 if i%2 else .15),.085 if i==1 else .045)
        for i,(z,L,y) in enumerate(((.85,1.35,.35),(.55,1.6,.45),(.2,1.55,.5),(-.15,1.35,.45),(-.45,1.0,.35),(1.05,.95,.6))):
            c=(1,.16+.14*(i%3),.004); ong('rong',[(s*.45,y-.1,z),(s*(.55+L*.45),y+.35,z+.05),(s*(.55+L*.75),y+.7,z+.42),(s*(.55+L),y+1.0,z+.3+.1*(i%2))],[.24,.17,.08,.004],mat(f'bom{i}{s}',c,.55,.25,Emission_Color=(*c,1),Emission_Strength=.35)[0],10)
        # rau dai bay (lop rieng)
        ong('rongrau',[(s*.3,-1.72,.3),(s*.75,-1.85,.5),(s*1.15,-1.5,.42),(s*1.35,-.9,.05),(s*1.5,-.2,.12),(s*1.7,.5,-.15),(s*1.75,1.1,.1)],[.075,.062,.052,.044,.034,.022,.003],sang('rau'+str(s),(1,.68,.08),.45),10)
        ong('rongrau',[(s*.55,-.55,-.02),(s*1.15,-.75,-.3),(s*1.5,-.4,-.05),(s*2.0,-.2,-.25)],[.05,.035,.02,.004],sang('rau2'+str(s),(1,.68,.08),.45),8)
    for i in range(6):
        y=-.05+i*.24; ong('rong',[(0,y,.88-.02*i*i),(0,y+.2,1.28-.04*i),(0,y+.5,1.36-.12*i)],[.14,.08,.004],gold,8)
    for i in range(5): ong('rong',[(0,-1.3+i*.2,.42-.02*i),(0,-1.24+i*.2,.55+.01*i),(0,-1.12+i*.2,.56+.02*i)],[.055,.035,.004],gold,8)
    ball(.13,(0,-.45,.82),mat('ngoc',(.8,.0,.02),0,.05,Coat_Weight=1,Emission_Color=(1,.0,.02,1),Emission_Strength=.25)[0],'rong')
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


def may(goc,px,cao,rong=RONG): canh(goc,px,rong,cao,False,(1,.72,.3),28)
def than_dai():
    P=[(-1.62,.02,-.02,.02),(-1.3,.055,-.055,.05),(-.7,.115,-.115,.105),(0,.17,-.17,.155),(.7,.2,-.2,.185),(1.3,.21,-.21,.19),(1.62,.2,-.2,.18)]
    def ve(X,Q,Z,S):
        v=vay_ca_(X,Q,17,1.25); c=nen([(-1,'#16b88a'),(-.2,'#12d89a'),(.35,'#08a888'),(1,'#056a86')],S); c=pha(c*.5,c,mem(v,.05,.45)); c=pha(c,hx('#b8ffd0'),.55*mem(v,.72,.98)); c=pha(c,hx('#ffd23a'),.9*np.exp(-((v-.13)/.075)**2))
        b=mem(-Q,.30,.36); t=(X*13+Q*.5)%1; d=nen([(0,'#a84400'),(.14,'#ff9a10'),(.6,'#ffd84a'),(1,'#fff3a8')],t); c=pha(c,d,b); c=pha(c,hx('#7a2c00'),.8*np.exp(-((Q+.33)/.025)**2)); return dict(mau=c,cao=np.where(b>.5,t,v))
    than('than',P,ve,3000,460,260,80,rough=.26,bump=.9,e=.2)
    do=[(0,'#e81a10'),(.4,'#ff6a08'),(.75,'#ffb81a'),(1,'#fff08a')]; do2=dict(rang=0,mau_tia=.75,e=.5)
    n=21
    for i in range(n):
        x=-1.5+3.06*i/(n-1); r=cr(P,x)[0]; h=(.10+.62*r)*(1.12 if i%2 else .85); vay('bom',[(x-.075,0,r*.9),(x+.085,0,r*.94)],[(x-.17-h*.55,0,r+h*.72),(x-.12-h*.25,0,r+h*.98),(x-.03,0,r+h*.42)],do,4,.02,**do2)
    for z,x,L in((.0,-2.02,1),(.13,-1.93,1),(-.12,-1.93,1),(.24,-1.8,1),(-.2,-1.8,1)): vay('duoi',[(-1.58,0,.03+z*.1),(-1.58,0,-.03+z*.1)],[(x+.1,0,z*1.25+.07),(x,0,z*1.5),(x+.12,0,z*1.1-.06)],do,3,.02,**do2)
    da_=don('#0fc48e',rough=.28,e=.2); va=don('#ffd23a',rough=.2,e=.25)
    for x in(.95,-.55):
        k=1.0 if x>0 else .82; r=cr(P,x)
        for s in(-1,1):
            q=0 if s<0 else .22; a=[(x+q,s*r[2]*.8,-.05*k),(x+q-.14*k,s*(r[2]+.12*k),-.19*k),(x+q-.05*k,s*(r[2]+.17*k),-.31*k),(x+q+.04*k,s*(r[2]+.18*k),-.36*k)]; ong('chan',a,[.1*k,.075*k,.05*k,.05*k],da_,16)
            e=a[3]
            for j,g in enumerate((-.5,-.1,.35,.8)): dx,dy=math.cos(g)*k,math.sin(g)*s*k; ong('chan',[e,(e[0]+.07*dx,e[1]+.07*dy,e[2]+.012),(e[0]+.13*dx,e[1]+.13*dy,e[2]-.03*k)],[.032*k,.026*k,.02*k],da_,10); ong('vuot',[(e[0]+.115*dx,e[1]+.115*dy,e[2]-.02*k),(e[0]+.17*dx,e[1]+.17*dy,e[2]-.045*k),(e[0]+.2*dx,e[1]+.2*dy,e[2]-.1*k)],[.022*k,.015*k,.001],va,8)
            vay('khuyu',[(a[1][0],a[1][1],a[1][2]+.05*k),(a[1][0],a[1][1],a[1][2]-.05*k)],[(a[1][0]-.2*k,a[1][1]+s*.02,a[1][2]+.13*k),(a[1][0]-.25*k,a[1][1]+s*.03,a[1][2]+.01),(a[1][0]-.14*k,a[1][1],a[1][2]-.07*k)],do,3,.015,**do2)
LOAI=os.path.basename(OUT.rstrip('/')); N_=int(sys.argv[4]) if len(sys.argv)>4 else 40
if LOAI=='rongdau':
    truoc=set(C.objects); ham=rong(); ds=[o for o in set(C.objects)-truoc if o.type=='MESH']; nuong(ds); g=[(o,toa(o),o in ham,o.name.split('.')[0]) for o in ds]; may(20,int(sys.argv[5]) if len(sys.argv)>5 else 480,.95)
    for k in ([int(v) for v in sys.argv[6].split(',')] if len(sys.argv)>6 else range(N_)):
        ph=k/N_*2*math.pi
        for o,c0,laham,ten in g:
            p=c0.copy()
            if laham: a=math.radians(15+11*math.sin(ph)); y=p[:,1]-.15; z=p[:,2]+.3; p[:,1]=.15+y*math.cos(a)-z*math.sin(a); p[:,2]=-.3+y*math.sin(a)+z*math.cos(a)
            if ten=='rongrau': t=np.clip((p[:,1]+1.7)/1.2,0,1.6); p[:,2]+=.22*t*np.sin(p[:,1]*3.2-ph); p[:,0]+=.12*t*np.cos(p[:,1]*3.2-ph)
            else: t=np.clip((np.maximum(np.abs(p[:,0])-.55,0)*.7+np.maximum(p[:,1]-.55,0))/1.4,0,1); t=t*(p[:,2]<1.12); p[:,2]+=.2*t*np.sin(ph-p[:,1]*3.4-np.abs(p[:,0])*1.5); p[:,0]+=.1*t*np.cos(ph-p[:,1]*3.4)
            q=np.stack([-(p[:,1]+.25)*.31,p[:,0]*.31,(p[:,2]-.3)*.31],1); w=math.radians(-20); q=np.stack([q[:,0]*math.cos(w)-q[:,1]*math.sin(w),q[:,0]*math.sin(w)+q[:,1]*math.cos(w),q[:,2]],1).astype(np.float32)
            o.data.vertices.foreach_set('co',q.ravel()); o.data.update()
        S.render.filepath=f'{OUT}/{k:02d}.png'; bpy.ops.render.render(write_still=True)
elif LOAI=='rongthan':
    than_dai(); nuong([o for o in S.objects if o.type=='MESH']); may(20,int(sys.argv[5]) if len(sys.argv)>5 else 1700,.32,4.0); S.render.filepath=f'{OUT}/00.png'; bpy.ops.render.render(write_still=True)
