import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
xoe((('Ks',17),),(-.35,-.2,-.1),.98); xoe((('As',0),),(0,0,-50),.1)
o=card('9d',(1.15,-.75,1.75),(Euler((math.radians(81),0,0)).to_matrix()@Euler((0,0,-.24)).to_matrix()).to_euler())
def mui(name,m,x,z,up):
    p=[(0,1.25),(1,.1),(.45,.1),(.45,-1.2),(-.45,-1.2),(-.45,.1),(-1,.1)]; bm=bmesh.new(); f=bm.faces.new([bm.verts.new((a,0,b*up)) for a,b in p]); e=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,.42,0),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(name); bm.to_mesh(me); g=bev(add(name,me,gold,(x,-.12,z),(0,0,.25*(-1 if x>0 else 1)),1.2),.12,5); return bev(add(name,me.copy(),None,(x,-.3,z),(0,0,.25*(-1 if x>0 else 1)),1.0),.1,5).data.materials.__setitem__(0,m)
mui('len',mat('ngocx',(.01,.6,.2),.75,.16,Coat_Weight=1,Emission_Color=(0,1,.3,1),Emission_Strength=.12)[0],-3.15,2.75,1); mui('xuong',mat('ngocd',(.85,.01,.05),.75,.16,Coat_Weight=1,Emission_Color=(1,0,.08,1),Emission_Strength=.12)[0],3.2,2.55,-1)
san((.008,.012,.06),(.3,.45,1)); dia(2.75,2.8,2.4,(.015,.02,.13)); tia(32,3.6,2.8); CH=[chipmesh((.02,.08,.6),'lam'),chipmesh((.5,.01,.05),'do'),chipmesh((.2,.01,.5),'tim')]
for x,y,h,c in((-4.6,.6,13,0),(-5.6,1.4,20,1),(4.7,.6,12,2),(5.7,1.4,21,0),(-1.9,-1.9,4,2),(2.1,-2.0,3,1),(-6.6,.6,9,2),(6.7,.6,10,1)):
    for i in range(h): add('nenvat',CH[c],None,(x+R(-.03,.03),y+R(-.03,.03),.08+.152*i),(0,0,R(0,6)))
bay(CH,pts=[(-5,-1.4,4.2),(5,-1.4,4.4),(-1.9,-.8,5),(2.2,-.8,5.1),(-5.4,-2,1.7),(5.4,-2,1.8),(-6.3,0,3.4),(6.3,0,3.4)]); hat('bui',90,(.6,.8,1),box=((-7,7),(-3,2),(.3,5.6)))
tuong((.02,.04,.32),.5); den((.25,.45,1),(.6,.25,1),wall=(.1,.2,1)); the_gioi((.012,.02,.07),.7); render(['Ks','9d'],['len','xuong','bay','bui'])
