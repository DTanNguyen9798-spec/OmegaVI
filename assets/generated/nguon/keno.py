import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
P=[(-1.35,-.9,1.0,.92,0),(1.4,-.9,1.0,.92,2),(0,-1.2,2.0,1.05,1),(-1.75,-.2,2.65,.78,3),(1.8,-.2,2.7,.78,4),(0,-.1,3.75,.75,5)]
for i,(x,y,z,r,k) in enumerate(P):
    m,b,nt=mat(f'k{k}',rough=.08,Coat_Weight=1,Coat_Roughness=.02); t=img(nt,f'so{k}.png'); nt.links.new(t.outputs[0],b.inputs['Base Color']); o=ball(r,(x,y,z),m,f'b{i+1}',seg=64); o.rotation_euler=(R(-.2,.05),R(-.25,.25),math.pi+R(-.2,.2)+0)
for i,(x,y,z,r) in enumerate(((-3.1,.9,1.1,.8),(3.1,.9,1.1,.8),(-2.4,-2.2,.45,.45),(2.5,-2.2,.45,.45),(-3.4,1.6,2.9,.6),(3.4,1.6,2.9,.6))):
    k=6+i; m,b,nt=mat(f'k{k}',rough=.08,Coat_Weight=1); t=img(nt,f'so{k}.png'); nt.links.new(t.outputs[0],b.inputs['Base Color']); ball(r,(x,y,z),m,seg=64).rotation_euler=(R(-.3,.1),R(-.3,.3),math.pi+R(-.4,.4))
san((.002,.03,.05),(.2,.9,.9)); dia(2.9,2.95,2.6,(.005,.07,.1)); tia(36,3.75,2.95)
cm=coinmesh(); [dongtien(cm,s,90,3.2) for s in(-1,1)]; bay([cm],sc=1.1); hat('bui',90,(.6,1,1)); tuong((.0,.16,.26),.5); den((.1,.9,1),(1,.7,.3),wall=(.02,.6,.9)); the_gioi((.01,.05,.07),.7); render([f'b{i}' for i in range(1,7)],['bay','bui'])
