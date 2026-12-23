# Con cua lon trong o cuoc: y het baucua_that.py, chi noi lai hai mat (ban cu: mat roi khoi cuong). python baucua_cua.py <thu muc ra> [px]  -> cua.png
import os,sys
_D=os.path.dirname(os.path.abspath(__file__)); __file__=os.path.join(_D,'baucua_that.py'); sys.argv=[sys.argv[0],'1',os.path.abspath(sys.argv[1]),'cua','-',sys.argv[2] if len(sys.argv)>2 else '576']
S_=open(__file__,encoding='utf8').read(); A_="F2['cua'][0]();"; assert S_.count(A_)==1
exec(compile(S_.replace(A_,A_+""" [bpy.data.objects.remove(o) for o in list(S.objects) if o.name.split('.')[0] in('mat','mc') or o.name.startswith(('mc','mat'))]; dm=mat('matden',(.006,.004,.005),0,.3,Coat_Weight=.5,Coat_Roughness=.15)[0]; cg=don('#ff7a2a')
    for s in(-1,1): ong('mat',[(.12,s*.08,.05),(.19,s*.093,.12),(.225,s*.1,.165)],[.024,.019,.025],cg,14); ball(.029,(.230,s*.101,.172),dm,'mc',seg=32)
   """),__file__,'exec'))
