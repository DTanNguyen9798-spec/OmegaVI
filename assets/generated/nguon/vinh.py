import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
# vinh dem: nen sanh
cam.location=(0,-14,2.6); cam.rotation_euler=(Vector((0,4,4.2))-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=38; cd.dof.use_dof=False
nuoc((.012,.012,.07),.35,70)
m,b,nt=mat('nuida',(.10,.05,.24),0,.85); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.2; n.inputs['Detail'].default_value=10; tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],n.inputs[0]); r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.4; e[0].color=(.05,.025,.15,1); e[1].position=.62; e[1].color=(.05,.17,.16,1); nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.8; bu.inputs['Distance'].default_value=.3; nt.links.new(n.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
for x,y,s,w in((-13,16,7.5,2.4),(-9.4,12,5.2,1.9),(-16.5,12,5.6,2.6),(-5.6,20,4.4,1.7),(12.6,15,7.8,2.3),(9,19,4.8,1.9),(16.5,12,5.2,2.4),(5,24,3.6,1.8),(-20,22,8,3),(21,22,8.4,3),(0,30,3.2,2.2)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6,radius=1,location=(x,y,0)); o=last(m); ph=R(0,6)
    for v in o.data.vertices: c=v.co; k=1+.16*math.sin(c.x*5+c.z*7+ph)*math.cos(c.y*6+c.z*4)+.07*math.sin(c.x*13+c.z*19+ph); v.co=(c.x*k*w,c.y*k*w*.8,(abs(c.z)**.62 if c.z>0 else c.z)*k*s)
trang((5.6,34,14.5),3.3,(1,.55,.25),(1,.95,.72),1.6,False)
for i,(x,y,z,k,c) in enumerate(((-10.5,3,8.7,.62,(1,.06,.02)),(-8.6,6,6.6,.5,(1,.4,.04)),(-12.2,7,6.0,.55,(.9,.08,.5)),(10.6,3,8.4,.62,(1,.4,.04)),(8.8,6,6.4,.5,(1,.06,.02)),(12.4,7,5.8,.55,(.1,.5,1)))): lantern((x,y,z),k,c,e=1.6)
tl=mat('thalo',(1,.5,.1),0,.5,Emission_Color=(1,.42,.08,1),Emission_Strength=5)[0]
for _ in range(34): x=R(-15,15); y=R(2,24); bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=.17,depth=.4,location=(x,y,R(4,16))); last(tl,b=.05)
hd=mat('hoadang',(1,.35,.4),0,.5,Emission_Color=(1,.3,.12,1),Emission_Strength=3)[0]
for _ in range(38):
    x,y=R(-11,11),R(-6,14)
    for i in range(6): a=i*math.pi/3; ball(.15,(x+.17*math.cos(a),y+.17*math.sin(a),.1),hd,sc=(1,1,.8),seg=10)
hat('nenvat',160,(.9,.9,1),14,((-26,26),(28,34),(6,26)),(.02,.06))
m,b,nt=mat('troi',(0,0,0),0,1,Emission_Strength=1.0); tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.36; e[0].color=(.75,.10,.30,1); e[1].position=.60; e[1].color=(.012,.008,.07,1); e.new(.45).color=(.20,.03,.30,1); nt.links.new(tc.outputs['UV'],sx.inputs[0]); nt.links.new(sx.outputs[1],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Emission Color']); bpy.ops.mesh.primitive_plane_add(size=170,location=(0,40,25),rotation=(math.pi/2,0,0)); last(m,'nenvat',False)
area((-12,-4,14),(0,14,2),8,2600,(.55,.5,1)); area((14,26,12),(0,8,3),6,3200,(1,.5,.3)); area((-14,26,10),(0,8,3),6,2200,(1,.25,.55))
the_gioi((.09,.05,.16),.8); render([],[])
