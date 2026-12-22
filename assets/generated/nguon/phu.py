# Phu dieu men vien vang tu hinh tu ve. phu.py <px> <spp> <thu muc ra> <ten...>
import bpy,sys,os,math,numpy as np
from PIL import Image
from scipy import ndimage as nd
RES,SPP,RA=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; G=os.path.dirname(os.path.abspath(__file__))+'/'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
sc.render.engine='CYCLES'; c=sc.cycles; c.samples=SPP; c.use_denoising=True; c.max_bounces=5; sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=RES
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - High Contrast'; sc.view_settings.exposure=.12; sc.render.image_settings.color_mode='RGBA'
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); cam.data.type='ORTHO'; cam.data.ortho_scale=2.0; cam.location=(0,0,5); sc.collection.objects.link(cam); sc.camera=cam
def den(loc,size,e,col):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); o.location=loc; sc.collection.objects.link(o)
    from mathutils import Vector
    o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
den((-1.8,2.2,3),1.2,120,(1,.95,.85)); den((2.6,.6,1.6),1,45,(1,.6,.35)); den((-2.6,-1.6,1.4),1,35,(.6,.55,1)); den((0,-2.6,2),1.5,25,(1,.5,.7))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree
# troi phan chieu: dai sang toi xen nhau de vang co do bong
tc=nt.nodes.new('ShaderNodeTexCoord'); wv=nt.nodes.new('ShaderNodeTexWave'); wv.bands_direction='Y'; wv.inputs['Scale'].default_value=.7; wv.inputs['Distortion'].default_value=2
rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color=(.05,.02,.04,1); rp.color_ramp.elements[1].color=(1,.8,.5,1); nt.links.new(tc.outputs['Generated'],wv.inputs[0]); nt.links.new(wv.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=.55
N=300
for ten in sys.argv[4:]:
    a=np.asarray(Image.open(G+f'sy/{ten}.png').convert('RGBA'))/255.; m=np.asarray(Image.open(G+f'sy/{ten}_m.png').convert('RGBA'))/255.
    al=a[...,3]; v=m[...,0]*m[...,3]; trong=al>.5
    o=(v<.45)&trong; d=np.minimum(nd.distance_transform_edt(o),40); go=40*np.sqrt(1-(1-d/40)**2)
    ngoai=nd.distance_transform_edt(trong); vom=np.minimum(ngoai,110)/110; vom=np.sqrt(1-(1-vom)**2)
    day=nd.distance_transform_edt(v>.45); gan=np.sqrt(np.minimum(day,7)/7)*13
    h=nd.gaussian_filter(np.where(o,go*.75,gan),1.6)*.0032+vom*.16
    h=nd.gaussian_filter(h,1)
    q=np.linspace(0,511,N).astype(int); H=h[np.ix_(q,q)]; T=nd.binary_dilation(trong,iterations=5)[np.ix_(q,q)]
    X,Y=np.meshgrid(np.linspace(-1,1,N),np.linspace(1,-1,N)); ve=np.stack([X.ravel(),Y.ravel(),H.ravel()],1)
    i=np.arange(N*N).reshape(N,N); f=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1); gi=T[:-1,:-1]&T[1:,:-1]&T[1:,1:]&T[:-1,1:]; f=f[gi]
    me=bpy.data.meshes.new(ten); me.from_pydata(ve.tolist(),[],f.tolist()); uv=me.uv_layers.new(); vi=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',vi)
    U=np.stack([(ve[:,0]+1)/2,(ve[:,1]+1)/2],1)[vi]; uv.data.foreach_set('uv',U.ravel()); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    ob=bpy.data.objects.new(ten,me); sc.collection.objects.link(ob)
    # lan mau ra ngoai bien de mep khong den
    ix=nd.distance_transform_edt(~(al>.95),return_distances=False,return_indices=True); rgb=a[...,:3][ix[0],ix[1]]
    def anh(arr,cs):
        im=bpy.data.images.new('i',512,512,float_buffer=False); im.colorspace_settings.name=cs; r=np.ones((512,512,4)); r[...,:3]=arr if arr.ndim==3 else arr[...,None]; im.pixels.foreach_set(r[::-1].astype('f4').ravel()); im.update(); return im
    mt=bpy.data.materials.new(ten); mt.use_nodes=True; n=mt.node_tree; b=n.nodes['Principled BSDF']; L=n.links.new
    tx=n.nodes.new('ShaderNodeTexImage'); tx.image=anh(rgb,'sRGB'); ms=n.nodes.new('ShaderNodeTexImage'); ms.image=anh(np.maximum(v,0),'Non-Color'); 
    hs=n.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=1.55; hs.inputs['Value'].default_value=.8; L(tx.outputs[0],hs.inputs['Color'])
    mx=n.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; L(ms.outputs[0],mx.inputs[0]); L(hs.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(1,.55,.12,1); L(mx.outputs[2],b.inputs['Base Color']); L(ms.outputs[0],b.inputs['Metallic'])
    b.inputs['Roughness'].default_value=.24; b.inputs['Coat Weight'].default_value=.8; b.inputs['Coat Roughness'].default_value=.06
    at=n.nodes.new('ShaderNodeTexImage'); at.image=anh(al,'Non-Color'); L(at.outputs[0],b.inputs['Alpha'])
    me.materials.append(mt); sc.render.filepath=f'{RA}/{ten}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(ob)
print('PHU XONG')
