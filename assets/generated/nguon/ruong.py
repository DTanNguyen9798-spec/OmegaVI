import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
ruong((0,-.3,.0),.0,1.35,'ruong'); cm=coinmesh(); cl=[(1,.03,.1),(.05,1,.4),(.2,.45,1),(1,.6,.1)]; G=[gemmesh(c,f'g{i}',.45) for i,c in enumerate(cl)]
for _ in range(230): x=R(-1.75,1.75); y=R(-1.25,.7); h=1.45+.55*max(0,1-(x/1.8)**2)*max(0,1-((y+.2)/1.1)**2); add('ruong',cm,None,(x,y,h+R(-.15,.05)),(R(-.6,.6),R(-.6,.6),R(0,6)),.8)
for i in range(16): add('ruong',G[i%4],None,(R(-1.5,1.5),R(-1.2,-.2),2.0+R(-.1,.25)),(R(-.8,.8),R(-.8,.8),R(0,6)),R(.16,.3))
for i,(x,y,z,k) in enumerate(((-2.35,-1.4,3.7,.42),(2.4,-1.4,3.5,.45),(-1.3,-1.7,4.75,.34),(1.35,-1.7,4.8,.36),(0,-1.8,4.1,.5))): add(f'da',G[i%4],None,(x,y,z),(R(-.4,.4),R(-.4,.4),R(0,3)),k)
nuoc((.0,.07,.12)); trang((0,6,4.0),3.0,(.05,.45,.6),(.75,1,1),1.0)
da=mat('dav',(.02,.10,.13),0,.75)[0]
for x,y,s in((-5.4,6,4.6),(-4.0,4.4,2.6),(5.2,6,5.2),(4.1,4.2,2.9),(-7,9,6),(7.2,9,5)): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1,location=(x,y,0)); o=last(da); o.scale=(1,.8,s); [setattr(v,'co',v.co*(1+.12*math.sin(v.co.x*9+v.co.z*13)*math.cos(v.co.y*8+v.co.z*5))) for v in o.data.vertices]
cat=mat('cat',(.75,.5,.24),0,.8)[0]; o=ball(1,(0,-.4,-.32),cat); o.scale=(4.0,2.6,.42); [dongtien(cm,s,70,2.7,-.9,.45,.6) for s in(-1,1)]; bay([cm],sc=1.05); hat('bui',90,(1,.9,.5)); tuong((.01,.16,.3),.5); den((.1,.8,1),(1,.65,.25),wall=(.02,.45,.9)); the_gioi((.02,.07,.1),.8); render(['ruong'],['da','bay','bui'])
