import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
a=texdie(['cua','ca','bau','tom','bau','cua'],'d1'); 
import itertools
F=['bau','cua','ca','tom']
def x(n,f,loc,rot,sc): tdie(texdie(f,n),n,loc,rot,sc)
x('x1',['ca','tom','cua','bau','bau','ca'],(-1.5,-.7,1.15),(.35,.15,.5),1.65); x('x2',['bau','ca','tom','cua','ca','bau'],(1.55,-.7,1.15),(.35,-.15,-.45),1.65); x('x3',['cua','bau','ca','cua','cua','tom'],(0,-1.0,2.55),(.45,.12,.65),1.6)
for o in [q for q in S.objects if q.name.startswith('d1')]: bpy.data.objects.remove(o)
ngoc=mat('bauxanh',(.02,.4,.1),0,.12,Coat_Weight=1,Subsurface_Weight=.3,Subsurface_Scale=.2)[0]
lathe([(0,0),(.7,.02),(1.15,.35),(1.3,.85),(1.1,1.4),(.62,1.75),(.5,1.9),(.62,2.1),(.78,2.45),(.68,2.85),(.35,3.1),(.14,3.2),(.1,3.45),(0,3.5)],ngoc,(0,1.2,1.4),name='bau',sc=1.05)
tor(.56,.09,(0,1.2,3.4),gold,(0,0,0),'bau'); tor(.56,.05,(0,1.2,3.27),mat('no',(.7,.01,.02),0,.3)[0],(0,0,0),'bau')
san((.06,.012,.004),(.85,.45,.1)); dia(2.9,2.85,2.6,(.2,.03,.006)); tia(36,3.75,2.85); cm=coinmesh(); [dongtien(cm,s) for s in(-1,1)]; bay([cm],sc=1.1)
lathe([(0,.1),(2.5,.12),(2.9,.36),(3.0,.38),(2.95,.26),(2.6,.02),(0,0)],mat('mam',(.5,.02,.015),0,.12,Coat_Weight=1)[0],(0,-.4,0)); tor(2.95,.05,(0,-.4,.37),gold,(0,0,0))
tialua('tia',300,(0,-.6,.6)); tuong((.4,.09,.01),.5); den((1,.4,.08),(1,.55,.12),wall=(1,.25,.04)); the_gioi((.07,.03,.012),.6); render(['x1','x2','x3'],['bau','bay','tia'])
