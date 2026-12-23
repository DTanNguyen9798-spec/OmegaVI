# noi.py <vung> <thu muc lop da dung>: chep dai ca vao game, cap nhat dong LU_ANH, ghep the sanh
import sys,re,os,glob,shutil,subprocess
v,vao=sys.argv[1:3]; R='/home/user/OmegaVI/'; L=f"{R}assets/generated/{'ca' if v=='luoi' else v}/lop"; os.makedirs(L,exist_ok=True)
T=[f for f in glob.glob(vao+'/*.txt') if os.path.basename(f)!='bang.txt']
for f in glob.glob(vao+'/*.webp')+T: shutil.copy(f,L)
s=open(R+'g/luoi.js').read(); them=''
for f in sorted(T):
    d=open(f).read().strip(); g=d.split(':')[0]; d='  '+d; s,n=re.subn(r'^  %s: \[\d+, \d+, -?[\d.]+, .*\],$'%g,lambda m:d,s,flags=re.M)
    if not n: them+=d+'\n'
    assert n<2,g
if them: i=s.index('};',s.index('const LU_ANH = {')); s=s[:i]+them+s[i:]
open(R+'g/luoi.js','w').write(s); print(len(T),'loai, them moi:',them.count('\n')); print(subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'thelop.py'),L],capture_output=True,text=True))
