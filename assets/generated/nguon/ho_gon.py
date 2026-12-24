# Dau ho ban Rong Ho, ban gon: dung lai dau_ho() cua longho_dau.py (khong sua tep do) voi net soc lien, bot van long nho
# tren tran va go may, them bo long ngan che vien ham duoi. Ra ho.png + homat.png roi ghi de longho/lop/dauho.webp, matho.webp
# dung co cu (440x427). Chay: LUONG=8 NHANH=1 python ho_gon.py <thu muc tam> [xuat]    (xuat: chi nen lai tu PNG da co)
import os,sys
_D=os.path.dirname(os.path.abspath(__file__)); RA_=sys.argv[1]
def xuat():
    from PIL import Image
    L=os.path.join(_D,'..','longho','lop'); W,H=Image.open(os.path.join(L,'dauho.webp')).size
    a=Image.open(os.path.join(RA_,'ho.png')).convert('RGBA'); x0,y0,x1,y1=a.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
    w,h=x1-x0,y1-y0
    if w/h<W/H: d=round(h*W/H)-w; x0-=d//2; x1+=d-d//2
    else: d=round(w*H/W)-h; y0-=d//2; y1+=d-d//2
    a.crop((x0,y0,x1,y1)).resize((W,H),Image.LANCZOS).save(os.path.join(L,'dauho.webp'),quality=86,method=6)
    Image.open(os.path.join(RA_,'homat.png')).convert('RGB').crop((x0,y0,x1,y1)).resize((W,H),Image.LANCZOS).save(os.path.join(L,'matho.webp'),quality=80,method=6)
    print('XUAT',W,H)
if 'xuat' in sys.argv[2:]: xuat(); sys.exit()
s=open(_D+'/longho_dau.py',encoding='utf8').read()
def doi(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
doi("*.085+np.stack([nh(p,17),nh(p,17,(9,0,0)),nh(p,17,(0,9,0))],1)*.022","*.050+np.stack([nh(p,17),nh(p,17,(9,0,0)),nh(p,17,(0,9,0))],1)*.004")
doi("soi=.5+.5*np.sin(v*30+2*np.sin(u*1.6)+lo*3)","soi=.5+.5*np.sin(v*13+np.sin(u*1.6)+lo*2)")
doi("vung*(.26*ch+.14*soi)","vung*(.34*ch+.06*soi)")
doi("r=vung*(.016*ch+.0036*soi)*kh+(1-vung)*.0018*soi*kh*mem(s,.12,.3)","r=vung*(.013*ch+.0008*soi)*kh*(1-.6*mem(z,.30,.48))")
# bo long ngan xep lop doc vien ham duoi, che khoi tron
doi("    luaa('rauham',[(.50,0,-.93),(.46,0,-1.10),(.34,0,-1.28)],.085,bac,.5,6,(1,0,0))",
"""    for s in(-1,1):
        for i in range(11):
            t=i/10; q=Vector(spl([(.74,.07,-.90),(.56,.17,-.91),(.32,.27,-.78),(.14,.36,-.58),(.02,.43,-.36)],t)); q.y*=s; L_=.20+.14*t+.04*(i%2)
            luaa('longmep',[q+Vector((.01,s*.015,.04)),q+Vector((-.06,s*.05,-L_*.35)),q+Vector((-.17,s*(.06+.05*t),-L_*.70)),q+Vector((-.30,s*(.07+.08*t),-L_*.85))],.050+.022*t,bacden if i%3==2 else bac,.45,6,(1,0,0),N=26)
    luaa('rauham',[(.50,0,-.93),(.46,0,-1.10),(.34,0,-1.28)],.085,bac,.5,6,(1,0,0))""")
sys.argv=[sys.argv[0],RA_,'ho,homat']
g={'__file__':_D+'/longho_dau.py','__name__':'longho_dau'}
exec(compile(s,'longho_dau.py','exec'),g)
xuat()
