import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
def cau(name,tex,x,bump):
    m,b,nt=mat(name,(1,.5,.1),0,.2,Coat_Weight=1,Coat_Roughness=.05); t=img(nt,tex,bump); t.image.colorspace_settings.name='Non-Color' if bump else 'sRGB'
    if bump:
        r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.15; e[0].color=(1,.55,.12,1); e[1].position=.6; e[1].color=(.6,.006,.01,1); nt.links.new(t.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Metallic'].default_value=.55
        bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=1; bu.inputs['Distance'].default_value=.12; nt.links.new(t.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    else: nt.links.new(t.outputs[0],b.inputs['Base Color'])
    o=ball(1.28,(x,-.4,2.35),m,name,seg=96); o.rotation_euler=(.3,.25*(1 if x<0 else -1),.6)
    # 3 vuot vang om cau
    for k in range(4):
        a=k*math.pi/2+.4
        for i in range(9): q=-1.25+i*.23; r_=1.33; ball(.15*(1-i*.085),(x+r_*math.cos(q)*math.cos(a),-.4+r_*math.cos(q)*math.sin(a),2.35+r_*math.sin(q)),gold,name,seg=16)
    lathe([(0,0),(1.05,0),(1.1,.15),(.8,.35),(.5,.6),(.6,.85),(.9,1.1),(0,1.1)],gold,(x,-.4,0),name='nenvat')
cau('rong','vay.png',-1.5,True); cau('ho','ho.png',1.5,False)
san((.05,.006,.006),(1,.5,.12)); dia(2.9,3.0,2.6,(.12,.012,.01)); tia(36,3.8,3.0); cm=coinmesh(); [dongtien(cm,s,100,3.2) for s in(-1,1)]; bay([cm],sc=1.1)
# lua hai ben
for s,c in((-1,(1,.06,.02)),(1,(1,.42,.02))):
    m=mat('lua'+str(s),c,0,.4,Emission_Color=(*c,1),Emission_Strength=3)[0]
    for i in range(16): h=R(.7,2.2); bpy.ops.mesh.primitive_cone_add(vertices=16,radius1=R(.12,.3),depth=h,location=(s*R(2.6,4.2),R(1.2,2.2),h/2+R(0,.5)),rotation=(R(-.15,.15),R(-.2,.2),0)); last(m)
bpy.ops.mesh.primitive_cylinder_add(radius=.012,depth=.01,location=(0,0,-9)); last(gold)
tialua("tia",220,(0,-.6,1.4),(1,.45,.08)); tuong((.32,.035,.012),.5); den((1,.12,.05),(1,.5,.08),wall=(1,.12,.03)); the_gioi((.07,.018,.012),.6); render(['rong','ho'],['bay','tia'])
