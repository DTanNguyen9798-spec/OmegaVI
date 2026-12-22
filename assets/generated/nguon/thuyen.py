import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
w=go((.32,.1,.03),'vo'); v=[];f=[]; N,M_=28,12   # than thuyen
for i in range(N+1):
    u=i/N*2-1; W_=.78*(1-abs(u)**2.6)**.7+.02; H0=.95+.75*abs(u)**2.6; 
    for j in range(M_+1): a=math.pi*j/M_; v.append((2.15*u*(1+.10*(H0-.9)),W_*math.cos(a)*(1.0),H0-(H0+.1)*math.sin(a)**.8*(1-.25*abs(u)**3)))
for i in range(N):
    for j in range(M_): a=i*(M_+1)+j; f.append((a,a+1,a+M_+2,a+M_+1))
me=bpy.data.meshes.new('thuyen'); me.from_pydata(v,[],f); T0=Vector((0,-.4,.2)); o=add('thuyen',me,w,T0); smooth(o); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.1
for s_ in(-1,1):
    for i in range(N): u=(i+.5)/N*2-1; W_=.80*(1-abs(u)**2.6)**.7+.03; ball(.075,T0+Vector((2.15*u*1.03,s_*W_,.97+.75*abs(u)**2.6)),gold,'thuyen',(1.7,1,1),16)
hop((3.2,1.1,.08),T0+Vector((0,0,.75)),w,name='thuyen'); hop((.95,.8,.6),T0+Vector((1.05,0,1.1)),w,name='thuyen'); hop((1.15,1.0,.1),T0+Vector((1.05,0,1.45)),gold,name='thuyen')
def buom(cx,z0,h,wd,col,y):
    m=mat('bm'+str(cx),col,0,.6,Subsurface_Weight=.2,Sheen_Weight=.4,Emission_Color=(*col,1),Emission_Strength=.12)[0]; v=[];f=[]; A,B=24,24
    for i in range(A+1):
        t=i/A; l=-wd*(.55+.25*math.sin(t*math.pi)); r=wd*(.75-.45*t**2)
        for j in range(B+1): q=j/B; v.append((cx+l+(r-l)*q+.15*t,y-.45*math.sin(math.pi*q)*(.6+.4*math.sin(math.pi*t))-.07*abs(math.sin(t*math.pi*6)),z0+h*t+.28*q*t))
    for i in range(A):
        for j in range(B): a=i*(B+1)+j; f.append((a,a+1,a+B+2,a+B+1))
    me=bpy.data.meshes.new('thuyen'); me.from_pydata(v,[],f); smooth(add('thuyen',me,m))
    for k in range(7):
        t=k/6; l=-wd*(.55+.25*math.sin(t*math.pi)); r=wd*(.75-.45*t**2)
        for j in range(18): q=j/17; ball(.035,(cx+l+(r-l)*q+.15*t,y-.45*math.sin(math.pi*q)*(.6+.4*math.sin(math.pi*t))-.05,z0+h*t+.28*q*t),gold,'thuyen',(2.6,1,1),10)
    bpy.ops.mesh.primitive_cylinder_add(radius=.06,depth=h+1.4,location=(cx+.05,y+.1,z0+h/2)); last(w,'thuyen')
buom(.05,1.75,3.0,1.35,(.85,.03,.015),-.35); buom(-1.45,1.6,2.0,.8,(1,.34,.03),-.4); buom(1.5,2.0,1.6,.62,(1,.34,.03),-.3)
lantern((2.35,-.5,2.0),.2,(1,.35,.05),'thuyen'); lantern((-2.35,-.5,2.05),.2,(1,.35,.05),'thuyen')
# song cuon: 3 lop
def song(name,y,z,amp,ph,col):
    m=mat(name,col,0,.06,Coat_Weight=1,Transmission_Weight=.25,IOR=1.33)[0]; bot=mat('bot'+name,(.95,.98,1),0,.6,Emission_Color=(.8,.95,1,1),Emission_Strength=.15)[0]; v=[];f=[]; A,B=140,14; top=[]
    for i in range(A+1):
        x=-6+12*i/A; h=amp*(.55+.45*math.sin(x*1.7+ph))+.12*math.sin(x*5+ph*2)
        for j in range(B+1): t=j/B; cu=max(0,t-.6)/.4; v.append((x+.35*cu*cu,y+.5*(1-t)**2*-1.6-.45*cu**2,z-1+(1+h)*math.sin(t*math.pi/2)-.10*cu**3))
        top.append(v[-1])
    for i in range(A):
        for j in range(B): a=i*(B+1)+j; f.append((a,a+1,a+B+2,a+B+1))
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); smooth(add(name,me,m))
    o=ball(1,(0,0,-50),bot,name,seg=12); bm_=o.data; bpy.data.objects.remove(o)
    for p in top:
        for _ in range(16): q=abs(random.gauss(0,.11)); add(name,bm_,None,(p[0]+R(-.06,.06),p[1]-q*.8+.03,p[2]-q*1.2+R(-.01,.05)),(0,0,0),R(.010,.042))
song('song1',-1.5,.15,.75,.4,(.0,.16,.5)); song('song2',-3.0,-.15,.6,2.6,(.0,.26,.62)); nuoc((.0,.05,.16),.6,30)
trang((0,7,4.0),2.9,(1,.28,.06),(1,.9,.45),1.35); cm=coinmesh(); bay([cm],sc=.95); hat('bui',60,(1,.85,.6)); tuong((.32,.07,.22),.6); den((1,.35,.2),(1,.6,.3),wall=(1,.2,.35)); the_gioi((.07,.03,.09),.9); render(['thuyen'],['song1','song2','bay','bui'])
