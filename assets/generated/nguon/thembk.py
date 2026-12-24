# thembk.py <thu muc tam> [so tien trinh] [so luong moi tien trinh] [loai,loai...]
# Them THEM khung boi cho moi loai ca: dung lai bang cathuc.py / baicat.py, ghep, ghi lai dong LU_ANH trong g/luoi.js.
# O anh thu nho theo can bac hai cua ti le khung (khong duoi .8) de dung luong va bo nho anh gan nhu cu.
# Loai to, boi nhanh xep truoc. Chay lai thi bo qua loai da xong, khung da dung khong dung lai.
import sys,os,re,json,math,glob,subprocess,threading,time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); GOC=os.path.abspath(D+'/../../..'); T=os.path.abspath(sys.argv[1])
SO=int(sys.argv[2]) if len(sys.argv)>2 else 1; LG=sys.argv[3] if len(sys.argv)>3 else '4'; THEM=20
UUTIEN='kiem map carong voitrang ran kiemvang muc bachtuoc kylanbien trau muclua quy lunggu casau thuyquai nghe satthu baba taungam duoi cua haicau caloc canden com neon cavang tuyet denlong he xanh koi krill ech dailua buom tien cobang tomcang mamlua noc haima canhcut cuadong suaden rua ocanh cuatuyet raica ruapha ocbuou'.split()
THU={'luoi':'ca','longcung':'longcung','bangcuc':'bangcuc','mientay':'mientay','vucsau':'vucsau'}
BAICAT={'duoi':('bcduoi',520),'rua':('bcrua',500),'cua':('bcghe',500),'muc':('bcmuc',520),'cuadong':('bccua',500)}
QL=os.environ.get('QL','24')
os.makedirs(T,exist_ok=True); JS=GOC+'/g/luoi.js'; khoa=threading.Lock()
def bang():
    return {m[1]:[float(x) for x in m[2].split(',')] for m in re.finditer(r"^  (\w+): \[([-\d., ]+)\],$",open(JS,encoding='utf8').read(),re.M)}
def noi(g): return next(d for d in THU.values() if os.path.exists(f'{GOC}/assets/generated/{d}/lop/{g}.webp'))
if not os.path.exists(T+'/goc.json'):  # thong so luc chua them khung
    G={}
    for g,m in bang().items():
        if g in('rongdau','rongthan'): continue
        d=noi(g); im=Image.open(f'{GOC}/assets/generated/{d}/lop/{g}.webp'); G[g]={'n':int(m[0]),'d':d,'o':im.width/int(m[1])*160/m[4]}
    json.dump(G,open(T+'/goc.json','w'))
G=json.load(open(T+'/goc.json'))
def loai(g):
    if os.path.exists(f'{T}/{g}.xong'): return
    q=G[g]; n=q['n']+THEM; px=round(q['o']*max(.8,math.sqrt(q['n']/n))); t0=time.time()
    E=dict(os.environ,OMP_NUM_THREADS=LG,LUONG=LG,QL=QL,PHAT='0',PYTHONUTF8='1')
    bc=BAICAT.get(g); o=f'{T}/{bc[0]}' if bc else f'{T}/{g}'; os.makedirs(o,exist_ok=True)
    thieu=[k for k in range(n) if not os.path.exists(f'{o}/{k:02d}.png') or os.path.getsize(f'{o}/{k:02d}.png')<200]
    def chay(*a):
        r=subprocess.run(['nice',sys.executable,*map(str,a)],env=E,capture_output=True,text=True)
        if r.returncode or 'Traceback' in r.stderr: print('LOI',g,r.stderr[-900:],flush=True)
        return r.stdout
    if thieu:
        le=','.join(map(str,thieu))
        if bc: E['NHANH']=str(px/bc[1]); chay(D+'/baicat.py',T,bc[0],n,le)
        else: chay(D+'/cathuc.py',1,o,g,n,px,le)
    if len(glob.glob(o+'/*.png'))!=n: return print('LOI thieu khung',g,flush=True)
    ra=f'{GOC}/assets/generated/{q["d"]}/lop/{g}.webp'
    s=chay(D+('/cathuc/ghep.py' if g=='muc' else '/ghep.py'),g,o,ra); dong=next((l for l in s.splitlines() if '],' in l),None)
    if not dong: return
    dong=dong[:dong.index('],')+2]
    with khoa:
        js=open(JS,encoding='utf8').read(); js,k=re.subn(rf"^  {g}: \[[-\d., ]+\],$",lambda m:dong,js,flags=re.M); assert k==1,g; open(JS,'w',encoding='utf8').write(js)
    open(f'{T}/{g}.xong','w').write(dong); print(f'xong {g} {q["n"]}->{n} khung, o {px}px, {time.time()-t0:.0f}s, {os.path.getsize(ra)//1024}KB',flush=True)
ds=sys.argv[4].split(',') if len(sys.argv)>4 else [g for g in UUTIEN if g in G]+[g for g in G if g not in UUTIEN]
with ThreadPoolExecutor(SO) as ex: list(ex.map(loai,ds))
print('HET',flush=True)
