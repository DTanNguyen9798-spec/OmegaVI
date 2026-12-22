import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
# chipban.py <px> <ra> chip-<mau> | ban : chip nhin tu tren, mat ban ni
K=sys.argv[3]
cd.dof.use_dof=False
if K.startswith('chip'):
    col={'do':(.72,.006,.03),'xanh':(.012,.13,.75),'luc':(.006,.36,.12),'tim':(.27,.02,.66),'cam':(.85,.24,.01)}[K[5:]]
    cam.location=(0,-.9,9); cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=36/2/(.625/9.05)/1
    o=add('q',chipmesh(col,'x'),None,(0,0,0),(0,0,.1)); tor(.47,.012,(0,0,.078),gold,(0,0,0))
    for i in range(12): a=i*math.pi/6; ball(.017,(.43*math.cos(a),.43*math.sin(a),.078),gold,seg=12)
else:
    cam.location=(0,-2.6,9); cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=60
    m,b,nt=mat('ni',(.004,.16,.075),0,.95,Sheen_Weight=1,Sheen_Roughness=.4); b.inputs['Sheen Tint'].default_value=(.3,1,.6,1)
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=420; n.inputs['Detail'].default_value=2; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.5; bu.inputs['Distance'].default_value=.02; nt.links.new(n.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    bpy.ops.mesh.primitive_plane_add(size=30); last(m,sm=False)
    chi=mat('chi',(.9,.5,.08),.6,.4)[0]
    for r,w in((1.55,.016),(1.42,.007),(.62,.009)): tor(r,w,(0,0,.0),chi,(0,0,0))
    for i in range(16):
        a=i*math.pi/8; bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.07,depth=.03,location=(1.02*math.cos(a),1.02*math.sin(a),0),rotation=(0,0,a)); o=last(chi,sm=False); o.scale=(3.2,.8,1)
def L(loc,size,e,c):
    l=bpy.data.lights.new('k','AREA'); l.size=size; l.energy=e; l.color=c; o=bpy.data.objects.new('k',l); o.location=loc; S.collection.objects.link(o); o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
if K=='ban': L((0,1.5,5),1.2,420,(1,.9,.7)); L((-6,2,3),2,120,(.5,1,.8))
else: L((-2,2.6,3.5),1.6,150,(1,.95,.88)); L((2.6,-1.4,2),1.4,60,(1,.75,.5)); L((0,3.5,.9),1,50,(.8,.85,1))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.4,.45,1); w.node_tree.nodes['Background'].inputs[1].default_value=.0 if K=='ban' else .5
S.render.film_transparent=K!='ban'; S.render.image_settings.color_mode='RGBA' if K!='ban' else 'RGB'; S.cycles.samples=48; S.render.filepath=OUT; bpy.ops.render.render(write_still=True)
