# dungbo.py <chu de> <thu muc ra> [so tien trinh song song] [so luong moi tien trinh]
# Dung ca bo hinh cua mot tro ban ca roi ghep thanh webp + bang.txt (dong LU_ANH). Chay lai thi bo qua hinh da xong.
import sys,os,subprocess,glob,threading
from concurrent.futures import ThreadPoolExecutor
D=os.path.dirname(os.path.abspath(__file__)); cd=sys.argv[1]; OUT=os.path.abspath(sys.argv[2]); SO=int(sys.argv[3]) if len(sys.argv)>3 else 1; LG=sys.argv[4] if len(sys.argv)>4 else '4'
BO={'luoi':{'com':24,'neon':24,'he':36,'xanh':36,'buom':36,'noc':44,'duoi':60,'rua':60,'muc':60,'kiem':36,'map':48,'rongdau':40,'rongthan':1},
 'longcung':{'cavang':36,'koi':36,'tien':36,'haima':36,'cua':36,'ocanh':40,'bachtuoc':48,'carong':36,'nghe':40,'quy':48},
 'bangcuc':{'tuyet':36,'krill':36,'cobang':36,'canhcut':36,'haicau':40,'cuatuyet':36,'kylanbien':40,'voitrang':48,'satthu':44,'lunggu':48},
 'mientay':{'ocbuou':36,'ech':36,'tomcang':36,'cuadong':36,'caloc':36,'raica':36,'trau':40,'ran':40,'baba':40,'casau':48},
 'vucsau':{'denlong':36,'dailua':36,'mamlua':36,'suaden':44,'canden':40,'ruapha':44,'muclua':48,'kiemvang':40,'taungam':40,'thuyquai':48}}
if os.environ.get('THU'): BO[cd]={g:(1 if g=='rongthan' else 2) for g in list(BO[cd])[-2:]}  # chay thu 2 loai, 2 khung
if os.environ.get('CHI'): BO[cd]={g:n for g,n in BO[cd].items() if g in os.environ['CHI'].split(',')}  # chi dung vai loai
E=dict(os.environ,OMP_NUM_THREADS=LG,LUONG=LG,QL='50',PYTHONUTF8='1'); lop=os.path.join(OUT,'lop'); os.makedirs(lop,exist_ok=True); khoa=threading.Lock()
def chay(*a):
    r=subprocess.run([sys.executable,*map(str,a)],env=E,capture_output=True,text=True,encoding='utf8',errors='replace'); 
    if r.returncode or 'Traceback' in r.stderr: print('LOI',a[1:],r.stderr[-900:],flush=True)
    return r.stdout
def loai(x):
    g,n=x; o=os.path.join(OUT,'khung',g); w=os.path.join(lop,g+'.webp'); b=os.path.join(lop,g+'.txt')
    if os.path.exists(b): return print('bo qua',g,flush=True)
    os.makedirs(o,exist_ok=True); chay(os.path.join(D,'cathuc.py'),1,o,g,n); k=len(glob.glob(o+'/*.png'))
    if k!=n: return print('LOI thieu khung',g,k,n,flush=True)
    t=chay(os.path.join(D,'ghep.py'),g,o,w); dong=[l for l in t.splitlines() if '],' in l]
    if dong: open(b,'w').write(dong[0][:dong[0].index('],')+2]+'\n')
    print('xong',g,t.strip().splitlines()[-1] if t.strip() else '',flush=True)
def nen(h):
    if os.path.exists(os.path.join(lop,f'nen{h}.webp')): return print('bo qua nen',h,flush=True)
    from PIL import Image
    p=os.path.join(OUT,f'nen{h}.png'); chay(os.path.join(D,'bansung.py'),1500 if h=='ngang' else 860,p,f'{cd}-{h}')
    if os.path.exists(p): Image.open(p).convert('RGB').save(os.path.join(lop,f'nen{h}.webp'),quality=60,method=6); print('xong nen',h,flush=True)
with ThreadPoolExecutor(SO) as ex: list(ex.map(lambda v:nen(v[1]) if v[0]=='nen' else loai(v),([('nen','ngang'),('nen','doc')] if cd not in('luoi','longcung') else [])+sorted(BO[cd].items(),key=lambda v:-v[1])))
open(os.path.join(lop,'bang.txt'),'w').write(''.join(open(f).read() for f in sorted(glob.glob(lop+'/*.txt')) if os.path.basename(f)!='bang.txt')); print('HET',flush=True)
