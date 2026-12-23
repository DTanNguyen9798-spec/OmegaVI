# sungthuc.py <px> <ra.png> sung1..4|de: sung va de kieu thep den, dong co, loi nang luong; dung lai khoi cua bansung.py voi vat lieu va den cua cathuc.py
import os,sys; D_=os.path.dirname(os.path.abspath(__file__)); a=sys.argv[:]; sys.argv[3:]=['x']
exec(open(os.path.join(D_,'cathuc.py'),encoding='utf8').read().split('\nAM=(')[0]); sys.argv=a
src=open(os.path.join(D_,'bansung.py'),encoding='utf8').read(); src=src.split("PX=int(sys.argv[1])")[1]
MODE_=sys.argv[3]; the_gioi2=lambda k:(the_gioi3(True),setattr(next(n for n in S.world.node_tree.nodes if n.type=='BACKGROUND').inputs[1],'default_value',.55))
PH={'#ffb81c':(.78,.42,.09),'#ff8a10':(.45,.16,.03),'#c8d8ec':(.16,.18,.22),'#141226':(.03,.03,.045),'#eef4ff':(.55,.57,.62),'#18a8ff':(.02,.10,.26),'#18c850':(.02,.16,.08),'#ff6a08':(.32,.035,.01),'#8a1cf0':(.10,.015,.26)}
src='PX=int(sys.argv[1])'+src
i=src.index('def m_('); j=src.index('\n',i)
src=src[:i]+"""def m_(n,c,metal=0,rough=.4,e=0,**k):
    if e>=1: q=tuple(lin(hx(c))); return mat(n,tuple(v*.6 for v in q),0,.12,Emission_Color=(*q,1),Emission_Strength=e*.9,Coat_Weight=1)[0]
    return vl(n,PH.get(c,tuple(lin(tong(hx(c)[None,None],1.6,False)[0,0]))),metal=max(metal,.85),rough=max(.2,rough*.8),sau=.12,mu=1.9,gi=(.006,.005,.008),canh_=.1,bump=.12)"""+src[j:]
src=src.replace("nuong","nuong")
g_=bpy.ops.render.render
def rd(*a,**k):
    nuong([o for o in S.objects if o.type=='MESH']); return g_(*a,**k)
src=src.replace("bpy.ops.render.render(write_still=True)","rd(write_still=True)")
exec(src)
