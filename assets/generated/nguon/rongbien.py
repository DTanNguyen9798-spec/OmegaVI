# Rong Bien May, phong cach ta thuc: rong vang ngoc (dau rong trum ca trong cathuc.py), ho da nut mat sang, phuong dong, dong co gi xanh, sen ngoc.
# bl/bin/python rongbien.py <thu muc ra> <ten hinh, cach nhau dau phay | het>, roi bl/bin/python quayxuat.py <L> rongbien
# NHANH=.5 dung thu nho; LUONG=8 gioi han so luong CPU.
# rongbien_rong.py: rong va ngoc; rongbien_hinh.py: cac bieu tuong; rongbien_nen.py: canh nen va lop o sanh.
import os,sys
_D=os.path.dirname(os.path.abspath(__file__)); RA,CAN=sys.argv[1],sys.argv[2]; sys.argv=[sys.argv[0],'1',RA+'/rb','-']
exec(open(_D+'/cathuc.py',encoding='utf8').read().split('\n# ===== lop chuyen')[0])
os.makedirs(RA,exist_ok=True)
NHANH=float(os.environ.get('NHANH','1'))
HINH={}
def hinh(ten,w=512,h=512,**k):
    def f(g): HINH[ten]=(g,w,h,k); return g
    return f
for _f in('rongbien_rong.py','rongbien_hinh.py'):
    if os.path.exists(_D+'/'+_f): exec(open(_D+'/'+_f,encoding='utf8').read())
# ===== dung =====
def don():
    for o in list(S.objects):
        if o is not cam: bpy.data.objects.remove(o)
    for a in(bpy.data.meshes,bpy.data.materials,bpy.data.images,bpy.data.lights,bpy.data.worlds):
        for x in list(a):
            if x.users==0: a.remove(x)
def khung_hinh(goc,w,h,le):
    bpy.context.view_layer.update(); P=np.concatenate([toa(o)@np.array(o.matrix_world.to_3x3()).T+np.array(o.matrix_world.translation) for o in S.objects if o.type=='MESH'])
    e=math.radians(goc); f=np.array((0,math.cos(e),-math.sin(e))); ph=np.array((1.,0,0)); len_=np.cross(ph,f); x=P@ph; y=P@len_; cx=(x.max()+x.min())/2; cy=(y.max()+y.min())/2
    rong=max(x.max()-x.min(),(y.max()-y.min())*w/h)*(1+le*2); c=ph*cx+len_*cy
    cd.type='ORTHO'; cd.sensor_fit='HORIZONTAL' if w>=h else 'VERTICAL'; cd.ortho_scale=rong if w>=h else rong*h/w; cd.dof.use_dof=False; cd.clip_end=100; cam.location=Vector(c-f*30); cam.rotation_euler=Vector(f).to_track_quat('-Z','Y').to_euler()
    return Vector(c),max(x.max()-x.min(),y.max()-y.min())
def den_(c,L):  # den chinh am, vien do vang ben trai, vien chop lanh ben phai
    k=(L/2.6)**2; d=L/2.6
    for vt,sz,e,col in(((-1.6,-3.2,2.8),1.6,95,(1,.93,.82)),((2.8,-2.2,.4),1.8,22,(.85,.9,1)),((-2.4,1.8,1.4),.7,150,(1,.42,.12)),((2.4,1.8,1.7),.7,170,(.35,.65,1)),((.2,.3,-2.8),1.4,26,(1,.55,.15))):
        area(tuple(c+Vector(vt)*d),tuple(c),sz*d,e*k,col)
def dung(ten):
    g,w,h,o=HINH[ten]; don(); random.seed(7); rs.seed(5); g(); nuong([x for x in S.objects if x.type=='MESH' and 'goc' not in x.data.attributes])
    w=int(w*NHANH); h=int(h*NHANH); c,L=khung_hinh(o.get('goc',6),w,h,o.get('le',.02)); the_gioi3(True); den_(c,L)
    S.render.resolution_x=w; S.render.resolution_y=h; S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='8'; S.view_settings.view_transform='Khronos PBR Neutral'
    S.cycles.samples=max(12,int(o.get('mau',64)*NHANH)); S.cycles.max_bounces=4; S.cycles.adaptive_threshold=.03
    if os.environ.get('LUONG'): S.render.threads_mode='FIXED'; S.render.threads=int(os.environ['LUONG'])
    S.render.filepath=f'{RA}/{ten}.png'; bpy.ops.render.render(write_still=True); print('XONG',ten,flush=True)
NEN={}
exec(open(_D+'/rongbien_nen.py',encoding='utf8').read())
for ten in (list(HINH)+list(NEN) if CAN=='het' else CAN.split(',')):
    if ten in HINH: dung(ten)
    else: don(); NEN[ten]()
