# Rong bien: dau (8 khung, ham va rau cu dong), dot than, duoi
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

LOAI=os.path.basename(OUT)
def nuong(ds):  # ap bien doi vao dinh
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    for o in ds:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); o.modifiers.clear(); o.data=me; o.matrix_world=Matrix()
def toa(o):
    co=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('co',co); return co.reshape(-1,3).copy()
def may(px,goc):
    cd.type='ORTHO'; cd.ortho_scale=1.56; cd.dof.use_dof=False; cd.sensor_fit='AUTO'; e=math.radians(goc); cam.location=(0,-6*math.cos(e),6*math.sin(e)); cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
    area((-1,-2.5,3.2),(0,0,0),1.6,110,(1,.97,.9)); area((2.4,-1.6,.2),(0,0,0),1.2,30,(1,.7,.3)); area((-2.2,1.8,1.2),(0,0,0),1,100,(.2,.85,1)); area((1.6,1.4,-1.6),(0,0,0),1,45,(1,.5,.1)); the_gioi((.12,.28,.4),.8)
    S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='8'; S.cycles.samples=24; S.cycles.max_bounces=4; S.render.resolution_x=S.render.resolution_y=px; S.view_settings.view_transform='Khronos PBR Neutral'
if LOAI=='rongdau':
    truoc=set(C.objects); ham=rong(); ds=[o for o in set(C.objects)-truoc if o.type=='MESH']; nuong(ds)
    T=Matrix.Rotation(math.radians(90),4,'Z'); g=[(o,toa(o),o in ham,o.name.startswith('rongrau')) for o in ds]
    may(384,24)
    for k in range(8):
        ph=k/8*2*math.pi
        for o,c0,laham,larau in g:
            p=c0.copy()
            if laham:
                a=math.radians(17+11*math.sin(ph)); y=p[:,1]-.15; z=p[:,2]+.3; p[:,1]=.15+y*math.cos(a)-z*math.sin(a); p[:,2]=-.3+y*math.sin(a)+z*math.cos(a)
            if larau:
                t=np.clip((p[:,1]+1.7)/1.2,0,1.6); p[:,2]+=.22*t*np.sin(p[:,1]*3.2-ph); p[:,0]+=.12*t*np.cos(p[:,1]*3.2-ph)
            # (x,y) -> (-y,x): dau quay ve +x, thu nho va dua giua khung
            q=np.stack([-(p[:,1]+.25)*.33,p[:,0]*.33,(p[:,2]-.3)*.33],1).astype(np.float32)
            o.data.vertices.foreach_set('co',q.ravel()); o.data.update()
        S.render.filepath=f'{OUT}/{k:02d}.png'; bpy.ops.render.render(write_still=True)
else:
    m=da('than',None,.25,.45,13,.1)
    def mau(x,s,y,z): return tron((1,.55,.05),tron((.001,.09,.12),(.003,.45,.32),.6+s),(s+.72)*3.5)
    if LOAI=='rongthan':
        than([(-.25,.1,-.1,.1),(-.15,.19,-.19,.19),(0,.22,-.22,.22),(.15,.19,-.19,.19),(.25,.1,-.1,.1)],mau,m,30,40)
        quat([(-.12,0,.18),(.1,0,.2)],[(-.27,0,.34),(-.1,0,.3),(.02,0,.24)],(1,.45,.02),(1,.8,.2),da('v',None,.25,.5,e=.3),day=.02)
        may(192,24)
    else:
        than([(-.12,.02,-.02,.02),(0,.09,-.09,.09),(.15,.15,-.15,.15),(.26,.1,-.1,.1)],mau,m,30,40)
        v=da('v',None,.25,.5,e=.4)
        for i,(x,z) in enumerate(((-.55,.3),(-.66,.08),(-.6,-.16),(-.45,.42),(-.44,-.3))): quat([(-.04,0,.04),(-.06,0,-.04)],[(-.3,0,z*.45),(x,0,z)],(1,.3,.004),(1,.85,.2),v,day=.012)
        may(256,24)
    nuong([o for o in S.objects if o.type=='MESH']); S.render.filepath=f'{OUT}/00.png'; bpy.ops.render.render(write_still=True)
