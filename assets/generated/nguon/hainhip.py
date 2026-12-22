import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
a=diemesh((.0,.16,.75),mat('na',(1,.85,.45),1,.15)[0],'xl'); b=diemesh((.36,.01,.7),mat('nb',(1,.85,.45),1,.15)[0],'xm')
for i,(x,z,r) in enumerate(((-2.0,1.0,(.4,.2,.5)),(-1.0,1.95,(.6,-.3,.8)),(-.75,.72,(.3,.4,-.3)))): add(f'x{i+1}',a,None,(x,-.8-.2*i,z),r,1.12)
for i,(x,z,r) in enumerate(((2.05,1.0,(.4,-.2,-.5)),(1.05,2.0,(.6,.3,-.8)),(.72,.72,(.3,-.4,.3)))): add(f'x{i+4}',b,None,(x,-.85-.2*i,z),r,1.12)
c1=mat('v1',(.0,.35,1),0,.3,Emission_Color=(.0,.4,1,1),Emission_Strength=5)[0]; c2=mat('v2',(.6,.02,1),0,.3,Emission_Color=(.75,.03,1,1),Emission_Strength=5)[0]
for x,c in((-1.25,c1),(1.25,c2)): tor(1.75,.06,(x,2.1,3.0),c,name='nenvat'); tor(1.95,.1,(x,2.15,3.0),gold); tor(1.5,.03,(x,2.1,3.0),c)
bm=bmesh.new(); pts=[(.35,1.5),(-.55,-.1),(-.02,-.1),(-.35,-1.5),(.6,.25),(.05,.25)]; f=bm.faces.new([bm.verts.new((x,0,z)) for x,z in pts]); e=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,.3,0),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('set'); bm.to_mesh(me); bev(add('set',me,gold,(0,.2,3.7),(0,0,.12),1.0),.05,4)
san((.008,.01,.05),(.35,.6,1)); CH=[chipmesh((.0,.12,.6),'l'),chipmesh((.3,.01,.55),'t')]
for x,y,h,c in((-3.1,.3,11,0),(-3.7,1.2,17,1),(3.1,.3,12,1),(3.7,1.2,16,0)):
    for i in range(h): add('nenvat',CH[c],None,(x+R(-.03,.03),y,.08+.152*i),(0,0,R(0,6)))
bay(CH); tialua('tia',300,(0,-.8,.4),(.4,.6,1)); tuong((.03,.03,.34),.5); den((.1,.45,1),(.8,.15,1),wall=(.2,.15,1)); the_gioi((.015,.02,.07),.7); render([f'x{i}' for i in range(1,7)],['set','bay','tia'])
