# pdk.py <vung>: dang ky vung vao game: dong LU_ANH, config, anh.js, so tro trong test
import sys,re
id=sys.argv[1]; R='/home/user/OmegaVI/'
TT={'longcung':("Long Cung","#2ad8a0,#04363a"),'bangcuc':("Biển Băng","#8ae0ff,#1c4a78"),'mientay':("Sông Nước Miền Tây","#5ad83a,#0a5aa0"),'vucsau':("Vực Sâu","#a84aff,#0c0a3c")}[id]
def sua(f,a,b):
    s=open(R+f).read()
    if b in s: return
    assert s.count(a)==1,(f,s.count(a)); open(R+f,'w').write(s.replace(a,b))
g=open(f'{R}assets/generated/{id}/lop/bang.txt').read().rstrip('\n')+'\n'; s=open(R+'g/luoi.js').read()
if g not in s: a="  rongthan: [1, 1, -200.0, -47.2, 368.0, 110.67],\n"; assert s.count(a)==1; open(R+'g/luoi.js','w').write(s.replace(a,a+g))
truoc={'longcung':'luoi','bangcuc':'longcung','mientay':'bangcuc','vucsau':'mientay'}[id]
c=open(R+'config.js').read(); l=[x for x in c.split('\n') if x.startswith("  { id: '%s',"%truoc)] or [x for x in c.split('\n') if x.startswith("  { id: 'luoi',")]
sua('config.js',l[0]+'\n',l[0]+"\n  { id: '%s', name: '%s', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '%s' },\n"%(id,*TT))
if '\n  %s: ['%id not in open(R+'g/anh.js').read(): sua('g/anh.js',"\n  caoboi: [","\n  %s: [['nen', 'nen'], ['ca4', 'boi'], ['ca5', 'boi'], ['ca2', 'boi'], ['ca3', 'boi'], ['ca1', 'luon', '50%% 40%%'], ['bong', 'lap'], ['bay', 'noi']],\n  caoboi: ["%id)
n=len(re.findall(r"{ id: '\w+', name: '[^']+', cat:",open(R+'config.js').read())); t=open(R+'test/anh.test.js').read(); open(R+'test/anh.test.js','w').write(re.sub(r"IDS\.length, \d+","IDS.length, %d"%n,t))
print(id,n)
